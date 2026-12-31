import * as T from 'three'
let renderer,model,observer
const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.1,10)
cam.position.z=4
const cache=new Map()
const same=(a,b)=>a?.length===b.length&&b.every((k,i)=>a[i]===k)
const W=800,H=1500
const arms=new Set(['deltoids','forearm','biceps','triceps','hands'])

// Keep the original vector paths and a separate, unshaded picking map.
function artwork(parts,back,female,isArm){
 const canvas=document.createElement('canvas')
 canvas.width=W;canvas.height=H
 const ctx=canvas.getContext('2d',{willReadFrequently:true})
 const center=female?(back?1137:315):(back?1086:362)
 const shapes=parts.filter(p=>p.slug!=='hands'&&arms.has(p.slug)===isArm).map(({slug,path})=>({
  slug,paths:Object.values(path).flat().map(d=>new Path2D(d))
 }))
 if(female&&!back&&!isArm){
  // Share the smooth chest boundary between the artwork and hit map.
  const chest=shapes.find(s=>s.slug==='chest')
  const half=new Path2D(femaleChest)
  const other=new Path2D()
  other.addPath(half,new DOMMatrix([-1,0,0,1,630,0]))
  chest.paths=[half,other]
 }
 function paint(keys){
  ctx.resetTransform()
  ctx.clearRect(0,0,W,H)
  if(keys){ctx.fillStyle='#eff0ed';ctx.fillRect(0,0,W,H)}
  ctx.translate(W/2,0)
  ctx.scale(back?-1:1,1)
  ctx.translate(-center,0)
  shapes.forEach(({slug,paths},i)=>{
   ctx.fillStyle=keys?(keys.includes(slug)?'#ff5b32':anatomy[slug]?'#c3c6c2':'#dedfdb'):'rgb('+ (i+1)+',0,0)'
   if(keys&&slug==='abs'&&absBand()){
    const fill=ctx.createLinearGradient(0,539,0,541)
    fill.addColorStop(0,absBand()==='upper'?'#ff5b32':'#c3c6c2')
    fill.addColorStop(1,absBand()==='lower'?'#ff5b32':'#c3c6c2')
    ctx.fillStyle=fill
   }
   ctx.strokeStyle='#fafbf9';ctx.lineWidth=3
   for(const path of paths){ctx.fill(path);if(keys)ctx.stroke(path)}
  })
 }
 paint(null)
 const pixels=ctx.getImageData(0,0,W,H).data
 const texture=new T.CanvasTexture(canvas)
 texture.colorSpace=T.SRGBColorSpace
 texture.anisotropy=4
 const material=new T.MeshLambertMaterial({map:texture,side:T.DoubleSide})
 // Orthographic rim shading separates the arm from the same gray torso
 // throughout rotation, including when a muscle is selected.
 if(isArm)material.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
    float facing = abs(normal.z);
    outgoingLight *= .83 + .17 * facing;
    outgoingLight = mix(outgoingLight, vec3(.98), 1.0-smoothstep(.13,.34,facing));
    #include <opaque_fragment>
  `)
 }
 const rows=[]
 for(let y=0;y<H;y++){
  const spans=[null,null]
  for(let x=0;x<W;x++){
   if(pixels[(y*W+x)*4+3]<128)continue
   const i=Number(x>=W/2)
   if(!spans[i])spans[i]=[x,x]
   spans[i][1]=x
  }
  rows.push(spans)
 }
 return {material,rows,mark(keys){paint(keys);texture.needsUpdate=true},
  pick(uv){
   const i=(Math.floor((1-uv.y)*H)*W+Math.floor(uv.x*W))*4
   return shapes[pixels[i]-1]?.slug
  }}
}

// Side contours in drawing units. Depth is independent of the frontal
// silhouette, which narrows sharply where the original SVG paths meet.
// Each row gives distance down the arm, anterior and posterior radii,
// then the forward offset of the arm axis. The elbow rests behind the wrist.
// Profile is parameterized from shoulder to wrist. A second spline sets
// the centerline and half-width independently of gaps in the drawn muscles.
const armProfile=[
 [0,0,0,0],[.05,37,39,0],[.14,52,54,0],[.26,47,50,-2],
 [.39,44,44,-8],[.49,37,38,-11],[.56,30,32,-13],
 [.67,35,35,-6],[.78,30,29,6],[.92,21,21,20],[1,17,18,27]
]
const armOutline=[
 [0,0,0,108],[.04,28,0,113],[.12,41,0,127],[.21,42,0,137],
 [.31,37,0,145],[.41,34,0,153],[.55,26,0,167],
 [.65,29,0,177],[.77,26,0,191],[.92,18,0,207],[1,15,0,214]
]

// Use the full palm, thumb and finger topology from the existing CC0
// figures. Taper the overlap inside the distal forearm to hide the cut.
async function hands(root,female,center,wrist){
 const data=await fetch(female?'female.bin':'male.bin').then(r=>r.arrayBuffer())
 const count=new Uint32Array(data,0,1)[0]
 const vertices=new Float32Array(data,4,4*count)
 const indices=new Uint16Array(data,4+16*count)
 const [cx,cy,cz,scale]=female?[2.19,.22,.41,66]:[2.66,.59,.56,56]
 const pos=[],idx=[],lookup=new Map()
 for(let i=0;i<count;i++){
  const [x,y,z,arm]=vertices.subarray(4*i,4*i+4)
  if(arm<.98||y>cy+.35)continue
  const side=Math.sign(x),u=Math.abs(x)-cx,v=z-cz,t=cy-y
  const fade=T.MathUtils.smoothstep(t,-.34,.04)
  const width=.38+.62*fade
  const dx=(u*.92+v*.39)*width
  const dz=(v*.92-u*.39)*width
  lookup.set(i,pos.length/3)
  pos.push(side*(214+scale*(dx+.13*t)),center-wrist-scale*t,27+scale*(dz+.07*t))
 }
 for(let i=0;i<indices.length;i+=3){
  const tri=[lookup.get(indices[i]),lookup.get(indices[i+1]),lookup.get(indices[i+2])]
  if(!tri.includes(undefined))idx.push(...tri)
 }
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geometry.setIndex(idx);geometry.computeVertexNormals()
 const mesh=new T.Mesh(geometry,new T.MeshLambertMaterial({color:0xced1cd,side:T.DoubleSide}))
 mesh.pick=()=>null
 root.add(mesh)
}
function section(profile,t,factor=1){
 let i=0
 while(i<profile.length-2&&profile[i+1][0]<t)i++
 const a=profile[Math.max(0,i-1)],b=profile[i],c=profile[i+1]
 const d=profile[Math.min(profile.length-1,i+2)]
 const h=c[0]-b[0],u=(t-b[0])/h
 function sample(k){
  const m0=h*(c[k]-a[k])/(c[0]-a[0]),m1=h*(d[k]-b[k])/(d[0]-b[0])
  return b[k]+(c[k]-b[k])*u*u*(3-2*u)+u*(1-u)*((1-u)*m0-u*m1)
 }

 return {front:factor*sample(1),back:factor*sample(2),offset:sample(3)}
}

// Simplified sagittal envelopes sampled from the adult MakeHuman presets.
// Positive front and rear distances from the body's vertical axis, in SVG units.
// Preserve the drawing's own head shape, and blend both hips into the thighs.
const maleProfile=[
 [270,41,43,0],[330,53,69,0],[385,84,82,0],[420,88,80,0],
 [460,78,77,0],[525,75,67,0],[580,78,55,0],[625,75,68,0],
 [685,68,89,0],[725,64,80,0],[770,66,54,0],[827,72,47,0],
 [900,60,40,0],[957,49,36,0],[990,43,43,0],[1070,25,59,0],
 [1130,19,51,0],[1190,15,33,0],[1235,22,31,0],[1275,56,35,5],
 [1315,99,36,16],[1355,115,28,23]
]
const femaleProfile=[
 [216,42,42,0],[288,61,67,0],[345,91,71,0],[394,106,62,0],
 [437,91,55,0],[510,80,46,0],[555,81,44,0],[608,81,67,0],
 [682,75,107,0],[725,69,99,0],[770,73,69,0],[840,78,51,0],
 [920,70,39,0],[972,59,31,0],[1011,53,37,0],[1088,32,58,0],
 [1160,23,51,0],[1240,18,34,0],[1310,25,30,0],[1355,55,34,4],
 [1402,103,34,17],[1450,117,28,21]
]

// A continuous jaw and scalp avoid the discontinuities in the two hair
// silhouettes. Keep the face unmarked like the original muscle diagram.
function addHead(root,center){
 const skin=new T.MeshLambertMaterial({color:0xd9dcd8})
 const hair=new T.MeshLambertMaterial({color:0xa8afa9,side:T.DoubleSide})
 function surface(material,shape,key=null){
  const geo=new T.SphereGeometry(1,64,48)
  const points=geo.attributes.position
  for(let i=0;i<points.count;i++){
   const [x,y,z]=shape(points.getX(i),points.getY(i),points.getZ(i))
   points.setXYZ(i,x,center-y,z)
  }
  geo.computeVertexNormals()
  const mesh=new T.Mesh(geo,material)
  mesh.pick=()=>key
  root.add(mesh)
 }
 surface(skin,(x,y,z)=>{
  const jaw=T.MathUtils.smoothstep(-y,.16,1)
  return [x*(65-13*jaw),144-90*y,10+z*(80-13*jaw)+jaw*35]
 })
 for(const sign of [-1,1])surface(skin,(x,y,z)=>[sign*62+x*8,159-17*y,3+z*12])
 surface(hair,(x,y,z)=>{
  const angle=Math.atan2(x,z)
  const phi=Math.acos(T.MathUtils.clamp(y,-1,1))*(1.69-.67*Math.cos(angle))/Math.PI
  return [71*Math.sin(phi)*Math.sin(angle),140-96*Math.cos(phi),6+87*Math.sin(phi)*Math.cos(angle)]
 })
 surface(hair,(x,y,z)=>[x*37,66-y*35,-57+z*35])
 const neck=new T.MeshLambertMaterial({color:0xc7cac6})
 surface(neck,(x,y,z)=>[x*36,225-y*72,2+z*41],'neck')
 root.maps.push({mark(keys){neck.color.setHex(keys.includes('neck')?0xff5b32:0xc7cac6)}})
}

// Leg outline in artwork coordinates: height, inner distance, outer
// distance and an unused offset. Never use gaps in the muscle ink as bones.
const maleLeg=[
 [510,0,93,0],[555,0,92,0],[603,0,97,0],[665,0,109,0],
 [728,0,119,0],[755,8,121,0],[805,15,121,0],[865,27,114,0],
 [929,40,101,0],[963,43,99,0],[1005,47,103,0],[1075,40,112,0],
 [1110,42,111,0],[1170,54,102,0],[1235,61,92,0],[1277,60,91,0]
]
const femaleLeg=[
 [510,0,76,0],[550,0,80,0],[600,0,96,0],[660,0,118,0],
 [728,0,129,0],[755,7,130,0],[811,14,126,0],[875,23,115,0],
 [940,32,97,0],[991,36,88,0],[1035,37,86,0],[1100,28,95,0],
 [1140,25,97,0],[1180,27,93,0],[1260,37,75,0],[1325,39,68,0],[1360,38,67,0]
]
function legShape(female,y){
 const curve=female?femaleLeg:maleLeg
 const mix=T.MathUtils.smoothstep(y,510,572)*(1-T.MathUtils.smoothstep(y,curve.at(-2)[0],curve.at(-1)[0]))
 if(!mix)return null
 const {front,back}=section(curve,y)
 return {inner:Math.max(front,0),outer:back,mix}
}

// Use a broad weighted window for the texture, independent of the mesh.
// Both halves share one sampling frame at the pelvis.
function inkBounds(rows,y,half){
 let weight=0,outer=0,inner=0
 for(let d=-40;d<=40;d++){
  const spans=rows[y+d]
  const w=(1-(d/41)**2)**2
  for(const j of [0,1]){
   const span=spans[j]
   if(!span)continue
   outer+=w*Math.abs(span[j]-W/2)
   inner+=w*Math.abs(span[1-j]-W/2)
   weight+=w
  }
 }
 if(!weight)return null
 const out=outer/weight
 const inside=inner/weight*T.MathUtils.smoothstep(y,677,783)
 return [W/2+(half===1?inside:-out),W/2+(half===0?-inside:out)]
}

// Sweep rounded cross sections between the two silhouettes. The texture on
// each half follows its own drawing, even when the two poses differ slightly.
async function figure(female){
 const root=new T.Group(),art=female?femaleArt:bodies
 root.maps=[]
 const center=female?718:723,scale=female?.00130:.00148
 root.scale.setScalar(scale)
 if(female)addHead(root,center)
 for(const isArm of [false,true]){
  const maps=art.map((parts,i)=>artwork(parts,i,female,isArm))
  root.maps.push(...maps)
  const split=female?674:667
  const pieces=isArm?[[0,H,0],[0,H,1]]:[[0,split+1,-1],[split,H,0],[split,H,1]]
  for(const [start,end,half] of pieces){
   const rings=[]
   for(let y=start;y<end;y++){
    if(female&&!isArm&&y<238)continue
    const spans=maps.map(({rows})=>{
     const [l,r]=rows[y]
     return half<0?(l&&r?[l[0],r[1]]:null):rows[y][half]
    })
    const valid=spans.filter(Boolean)
    if(!valid.length){if(!isArm&&legShape(female,y))rings.push({y,spans,left:W/2,right:W/2});continue}
    const mean=i=>valid.reduce((sum,s)=>sum+s[i],0)/valid.length
    rings.push({y,spans,left:mean(0),right:mean(1)})
   }
   if(!rings.length)continue
   if(isArm&&half===1)await hands(root,female,center,rings.at(-1).y)
   const slices=female&&half<0?56:28
   maps.forEach((map,back)=>{
    const pos=[],uv=[],idx=[]
    rings.forEach(({y,spans},i)=>{
     const near=rings.slice(Math.max(0,i-11),i+12)
     const avg=k=>near.reduce((a,r)=>a+r[k],0)/near.length
     let left=avg('left'),right=avg('right')
     if(female&&!isArm&&half<0){
      const shoulder=T.MathUtils.smoothstep(y,246,305)
      const chestBlend=T.MathUtils.smoothstep(y,301,338)*(1-T.MathUtils.smoothstep(y,407,466))
      const smoothChest=93+5*Math.cos((y-383)/45)
      const width=T.MathUtils.lerp(34,T.MathUtils.lerp((right-left)/2,smoothChest,chestBlend),shoulder)
      const fullness=8*Math.exp(-(((y-391)/53)**2))
      left=W/2-width-fullness
      right=W/2+width+fullness
     }
     const leg=!isArm&&legShape(female,y)
     if(leg){
      left=T.MathUtils.lerp(left,W/2+(half===1?leg.inner:-leg.outer),leg.mix)
      right=T.MathUtils.lerp(right,W/2+(half===0?-leg.inner:leg.outer),leg.mix)
     }
     const radius=(right-left)/2
     // Filter discontinuities between adjacent muscle paths.
     const span=near.map(r=>r.spans[back]).filter(Boolean)
     const edge=(k,fallback)=>span.length?span.reduce((s,r)=>s+r[k],0)/span.length:fallback
     let a=edge(0,left),b=edge(1,right)
     if(leg){
      const bounds=inkBounds(map.rows,y,half)
      if(bounds){
       a=T.MathUtils.lerp(a,bounds[0],leg.mix)
       b=T.MathUtils.lerp(b,bounds[1],leg.mix)
      }
     }
     const blend=T.MathUtils.smoothstep(y,split,728)
     // The peaks of the pelvis and thigh ellipses occur at different
     // lateral positions. Normalize their blend to preserve profile depth.
     let profileScale=1
     if(half>=0&&leg&&blend<1){
      let peak=0
      for(let k=0;k<=slices;k++){
       const angle=k*Math.PI/slices
       const lateral=(1-Math.cos(angle))/2
       peak=Math.max(peak,T.MathUtils.lerp(Math.sqrt(1-lateral*lateral),Math.sin(angle),blend))
      }
      profileScale=1/peak
     }
     const profile=female?femaleProfile:maleProfile
     const envelope=section(profile,T.MathUtils.clamp(y,profile[0][0],profile.at(-1)[0]))
     const neck=T.MathUtils.smoothstep(y,profile[0][0],profile[1][0])
     const fraction=(y-rings[0].y)/(rings.at(-1).y-rings[0].y)
     const arm=isArm?section(armProfile,fraction,female?.90:.98):null
     const outline=arm&&section(armOutline,fraction,female?.90:1)
     if(arm){
      // Round the top of the deltoid and taper its inside edge into the torso.
      const cap=Math.sqrt(1-Math.pow(1-Math.min(1,fraction/.12),2))
      const join=1-T.MathUtils.smoothstep(fraction,.09,.31)
      outline.front=cap*(female?39:41)+(outline.front-(female?39:41))*T.MathUtils.smoothstep(fraction,.12,.24)
      outline.offset-=join*(female?14:6)
      arm.front=T.MathUtils.lerp(cap*50,arm.front,1-join)
      arm.back=T.MathUtils.lerp(cap*52,arm.back,1-join)
     }
     const side=back?'back':'front'
     const depth=arm?arm[side]:T.MathUtils.lerp(radius*1.04,envelope[side],neck)
     const offset=arm?arm.offset:envelope.offset
     for(let j=0;j<=slices;j++){
      const t=Math.PI*j/slices,u=(1-Math.cos(t))/2
      const x=arm?W/2+(half?1:-1)*outline.offset+outline.front*(2*u-1):left+radius*2*u
      let thickness=Math.sin(t)*depth
      if(female&&!isArm&&half<0&&!back){
       // Add volume on either side of the sternum, preserving the back.
       const height=(y-388)/54
       const lateral=(Math.abs(x-W/2)-48)/43
       thickness+=33*Math.sin(t)*Math.exp(-height*height-lateral*lateral)
      }
      if(!isArm&&half>=0&&blend<1){
       const pelvis=depth*Math.sqrt(Math.max(0,1-((x-W/2)/Math.max(1,Math.abs(half?right-W/2:left-W/2)))**2))
       thickness=T.MathUtils.lerp(pelvis,thickness,blend)*profileScale
      }
      // The lateral groove curves from the deltoid toward the elbow.
      const groove=arm?Math.sin(Math.PI*T.MathUtils.smoothstep(fraction,.16,.42))*6:0
      const z=offset+groove*Math.cos(t)**2+(back?-1:1)*thickness
      pos.push(x-W/2,center-y,z)
      // Sample inside the path at the lateral seam so the stroke doesn't
      // stretch into a broad white stripe when viewed in profile.
      const inset=arm?Math.min(4,(b-a)*.15):Math.min(3,(b-a)*.09)
      const margin=leg&&half>=0?inset*leg.mix:0
      const lo=a+inset-(half===1?margin:0),hi=b-inset+(half===0?margin:0)
      uv.push((lo+u*Math.max(0,hi-lo))/W,1-(y+.5)/H)
      if(i&&j){
       const d=i*(slices+1)+j,c=d-1,b0=d-slices-1,a0=b0-1
       if(back)idx.push(a0,b0,c,c,b0,d)
       else idx.push(a0,c,b0,c,d,b0)
      }
     }
    })
    const geo=new T.BufferGeometry()
    geo.setIndex(idx);geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals()
    const mesh=new T.Mesh(geo,map.material)
    mesh.pick=uv=>female&&!isArm&&uv.y>1-265/H?'neck':map.pick(uv);root.add(mesh)
   })
  }
 }
 return root
}
scene.add(new T.AmbientLight(0xffffff,2.46))
const sun=new T.DirectionalLight(0xffffff,1.02)
sun.position.set(-3,4,6);scene.add(sun)
window.makeViewer=async function(v){
 if(!renderer)renderer=new T.WebGLRenderer({antialias:true,alpha:true})
 const female=db.figure==="Female";if(!cache.has(female))cache.set(female,figure(female));const next=await cache.get(female)
 if(!v.isConnected)return
 if(model)scene.remove(model);model=next;scene.add(model)
 const canvas=renderer.domElement
 v.replaceChildren(canvas)
 const tag=document.createElement('span')
 tag.className='tag'
 v.append(tag)
 let queued=false
 function draw(){if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;renderer.render(scene,cam)})}}
 function resize(){
  if(!v.clientWidth)return
  renderer.setPixelRatio(Math.min(devicePixelRatio,2))
  renderer.setSize(v.clientWidth,v.clientHeight,false)
  draw()
 }
 observer?.disconnect()
 observer=new ResizeObserver(resize)
 observer.observe(v)
 function reset(back){
  model.rotation.set(0,back?Math.PI:0,0,'YXZ')
  cam.position.set(0,0,4);cam.zoom=1;cam.updateProjectionMatrix()
  draw()
 }
 function scale(z,x=0,y=0,dx=0,dy=0){
  const shift=1/cam.zoom-1/z
  cam.zoom=z
  const limit=1-1/z
  cam.position.x=T.MathUtils.clamp(cam.position.x+x*shift-dx/z,-limit,limit)
  const verticalLimit=Math.max(.28,limit)
  cam.position.y=T.MathUtils.clamp(cam.position.y+y*shift-dy/z,-verticalLimit,verticalLimit)
  cam.updateProjectionMatrix();draw()
 }
 function rotate(x){
  model.rotation.y+=x*4
  draw()
 }
 function regionAt(x,y,tap=false){
  const ray=new T.Raycaster()
  model.updateMatrixWorld(true);cam.updateMatrixWorld(true);ray.setFromCamera({x,y},cam)
  const hit=ray.intersectObjects(model.children,false)[0];if(!hit)return
  const key=hit.object.pick(hit.uv)
  if(tap&&anatomy[key])tapRegion(key,hit.uv?(1-hit.uv.y)*H:250,hit.object.material===model.maps[1].material||hit.object.material===model.maps[3].material)
  return key
 }
 function pick(x,y){
  regionAt(x,y,true)
 }
 function mark(keys){
  if(!same(model.keys,keys)||model.band!==absBand()){model.band=absBand();for(const map of model.maps)map.mark(keys);model.keys=keys.slice()}
  tag.textContent=!q&&emphasis?emphasis[0]:keys.length===1?anatomy[keys[0]].name:keys.length?'Muscle group':'Tap a muscle'
  draw()
 }
 reset(false);resize()
 return {reset,rotate,scale,pick,mark,regionAt}
}
