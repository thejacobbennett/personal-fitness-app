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
 const shapes=parts.filter(p=>arms.has(p.slug)===isArm).map(({slug,path})=>({
  slug,paths:Object.values(path).flat().map(d=>new Path2D(d))
 }))
 function paint(keys){
  ctx.resetTransform()
  ctx.clearRect(0,0,W,H)
  if(keys){ctx.fillStyle='#eff0ed';ctx.fillRect(0,0,W,H)}
  ctx.translate(W/2,0)
  ctx.scale(back?-1:1,1)
  ctx.translate(-center,0)
  shapes.forEach(({slug,paths},i)=>{
   ctx.fillStyle=keys?(keys.includes(slug)?'#ff5b32':anatomy[slug]?'#c3c6c2':'#dedfdb'):'rgb('+ (i+1)+',0,0)'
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

// Sweep rounded cross sections between the two silhouettes. The texture on
// each half follows its own drawing, even when the two poses differ slightly.
function figure(female){
 const root=new T.Group(),art=female?femaleArt:bodies
 root.maps=[]
 const center=female?718:723,scale=female?.00130:.00148
 root.scale.setScalar(scale)
 for(const isArm of [false,true]){
  const maps=art.map((parts,i)=>artwork(parts,i,female,isArm))
  root.maps.push(...maps)
  const split=female?674:667
  const pieces=isArm?[[0,H,0],[0,H,1]]:[[0,split,-1],[split-5,H,0],[split-5,H,1]]
  for(const [start,end,half] of pieces){
   const rings=[]
   for(let y=start;y<end;y++){
    const spans=maps.map(({rows})=>{
     const [l,r]=rows[y]
     return half<0?(l&&r?[l[0],r[1]]:null):rows[y][half]
    })
    const valid=spans.filter(Boolean)
    if(!valid.length)continue
    const mean=i=>valid.reduce((sum,s)=>sum+s[i],0)/valid.length
    rings.push({y,spans,left:mean(0),right:mean(1)})
   }
   if(!rings.length)continue
   const slices=28
   maps.forEach((map,back)=>{
    const pos=[],uv=[],idx=[]
    rings.forEach(({y,spans},i)=>{
     const near=rings.slice(Math.max(0,i-11),i+12)
     const avg=k=>near.reduce((a,r)=>a+r[k],0)/near.length
     const left=avg('left'),right=avg('right'),radius=(right-left)/2
     // Filter discontinuities between adjacent muscle paths.
     const span=near.map(r=>r.spans[back]).filter(Boolean)
     const edge=(k,fallback)=>span.length?span.reduce((s,r)=>s+r[k],0)/span.length:fallback
     const a=edge(0,left),b=edge(1,right)
     const blend=T.MathUtils.smoothstep(y,split,split+90)
     const torso=74+9*Math.cos((y-380)/47)
     const depth=isArm?radius*.94:half<0?Math.min(radius*1.04,torso):radius*1.1
     const foot=Math.max(0,(y-(female?1340:1250))/95)
     const offset=foot*36+(isArm?12:0)
     for(let j=0;j<=slices;j++){
      const t=Math.PI*j/slices,u=(1-Math.cos(t))/2
      const x=left+radius*2*u
      let thickness=Math.sin(t)*(depth+foot*27)
      if(!isArm&&half>=0&&blend<1){
       const pelvis=torso*Math.sqrt(Math.max(0,1-((x-W/2)/Math.max(1,Math.abs(half?right-W/2:left-W/2)))**2))
       thickness=T.MathUtils.lerp(pelvis,thickness,blend)
      }
      const z=offset+(back?-1:1)*thickness
      pos.push(x-W/2,center-y,z)
      uv.push((a+1+u*Math.max(0,b-a-2))/W,1-(y+.5)/H)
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
    mesh.pick=map.pick;root.add(mesh)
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
  cam.position.y=T.MathUtils.clamp(cam.position.y+y*shift-dy/z,-limit,limit)
  cam.updateProjectionMatrix();draw()
 }
 function rotate(x){
  model.rotation.y+=x*4
  draw()
 }
 function pick(x,y){
  const ray=new T.Raycaster()
  model.updateMatrixWorld(true);cam.updateMatrixWorld(true);ray.setFromCamera({x,y},cam)
  const hit=ray.intersectObjects(model.children,false)[0];if(!hit)return
  const key=hit.object.pick(hit.uv)
  if(anatomy[key])selectPart(key)
 }
 function mark(keys){
  if(!same(model.keys,keys)){for(const map of model.maps)map.mark(keys);model.keys=keys.slice()}
  tag.textContent=keys.length===1?anatomy[keys[0]].name:keys.length?'Muscle group':'Tap a muscle'
  draw()
 }
 reset(false);resize()
 return {reset,rotate,scale,pick,mark}
}
