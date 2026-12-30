import * as T from 'three'
let renderer,model,observer
const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.1,10)
cam.position.z=4
const cache=new Map()
const regions=['','chest','abs','obliques','deltoids','biceps','triceps','forearm','quadriceps','adductors','hamstring','calves','tibialis','gluteal','upper-back','lower-back','trapezius','neck']
function region(x,y,z,arm){
 if(y>6.6||y< -7.1)return 0
 if(y>6.08)return x<.62?17:16
 if(arm>.54||x>1.55&&y>4.7){
  if(y>4.94)return 4
  if(y>3.22)return z>.18?5:6
  return y>.85?7:0
 }
 if(y>1.36){
  if(z<.1)return y>4.25&&x<.35+(y-4.25)*.58?16:y>3.23?14:15
  return y>4.32?1:x<.68?2:3
 }
 if(z<.1&&y>-.5)return 13
 if(y> -3.36)return x<.85-y*.1&&y> -1.8?9:z<.17?10:8
 return z<.19?11:12
}
const vertexShader=`
attribute float arm;
varying vec3 p,n,v;
varying float limb;
void main(){
 p=position;n=normal;v=normalMatrix*normal;limb=arm;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`
const fragmentShader=`
varying vec3 p,n,v;
varying float limb;
uniform bool female;
uniform float maskValues[18];
float oval(vec2 d,vec2 radius){return 1.-smoothstep(.78,1.,length(d/radius));}
void main(){
 float x=abs(p.x),y=p.y,z=p.z;
 vec3 N=normalize(v);
 float fiber=0.,cloth=0.,strength=0.;
 int k=0;
 bool arm=limb>.54||(x>1.55&&y>4.7);
 vec3 shade=vec3(.84,.805,.75);
 float light=dot(N,normalize(vec3(-.48,.81,.62)));
 float lum=.81+.24*light+.09*N.z;
 if(y>6.6){
  float eye=female?8.01:8.03;
  float hairline=8.47-1.48*(1.-smoothstep(-.6,.7,z))-.44*smoothstep(.48,.76,x);
  if(y>hairline)shade=vec3(.22,.205,.19);
  if(z>1.06){
   float u=x-.30;
   shade=mix(shade,vec3(.23,.21,.19),oval(vec2(u,y-eye-.132+1.0*u*u),vec2(.206,.047)));
   shade=mix(shade,vec3(.22,.21,.20),oval(vec2(u,y-eye),vec2(.061,.062)));
   shade=mix(shade,vec3(.63,.48,.43),oval(vec2(x,y-7.48),vec2(.235,.058)));
  }
 }else if(y>6.08){
  k=x<.62?17:16;strength=.19;
 }else if(arm){
  float u=x-(y>3.2?2.4-(y-3.2)*.21:2.4+(3.2-y)*.1);
  if(y>4.94){k=4;strength=oval(vec2(u,y-5.54),vec2(.76,.75));}
  else if(y>3.22){k=z>.18?5:6;strength=oval(vec2(u,y-4.17),vec2(.55,1.02));}
  else if(y>.85){k=7;strength=.5*oval(vec2(u,y-2.29),vec2(.5,1.35));}
  fiber=u*106.+y*7.;
 }else if(y>1.36){
  if(z<.1){
   k=y>4.25&&x<.35+(y-4.25)*.58?16:y>3.23?14:15;
   strength=smoothstep(.02,.42,x)*.73;
   fiber=68.*(y+x*.87);
  }else if(y>4.32){
   k=1;
   strength=(1.-smoothstep(.79,1.,length(pow(abs(vec2((x-.85)/.88,(y-5.1+.12*x)/.84)),vec2(1.55)))))*smoothstep(.01,.13,x);
   fiber=84.*atan(y-5.26,2.14-x);
  }else{
   k=x<.68?2:3;
   float row=mod(y-1.7,.65)-.325;
   float belly=oval(vec2(x-.335,row),vec2(.34,.36));
   lum+=.115*belly-.065*(1.-belly)*(1.-smoothstep(.54,.9,x));
   strength=k==2?.13*belly:.52*oval(vec2(x-1.07,y-3.),vec2(.51,1.5));
   fiber=80.*(y-.93*x);
  }
  if(female&&(y<5.31-.27*cos(2.*x)&&y>3.91||abs(x-1.07)<.165&&y>4.7))cloth=1.;
 }else if(y> -7.1){
  if(z<.1&&y>-.5){k=13;strength=.85;}
  else if(y> -3.36){
   k=x<.85-y*.1&&y> -1.8?9:z<.17?10:8;
   float u=x-1.07+.14*y;
   strength=.94*oval(vec2(u,y+1.18),vec2(.85,1.86))*(.55+.45*smoothstep(.0,.13,abs(u-.15)));
   fiber=95.*u+4.*y*y;
  }else{
   k=z<.19?11:12;
   strength=(k==11?.91:.36)*oval(vec2(x-1.67,y+4.75),vec2(.61,1.55));
   fiber=97.*x+11.*y;
  }
  if(y>-.93+.08*x)cloth=1.;
 }
 if(cloth>.5){
  shade=vec3(.23,.25,.27);
  if(abs(y-1.18)<.033||abs(y+.84-.08*x)<.03||abs(y-4.03)<.03)shade=vec3(.68,.64,.58);
 }
 if(k>0){
  float selected=maskValues[k];
  float a=max(strength*.74*(1.-cloth),selected*(.4+.54*strength)*(.98-.25*cloth));
  shade=mix(shade,mix(vec3(.81,.30,.215),vec3(1.,.32,.12),selected),a);
  lum+=a*.055*sin(fiber);
 }
 float rim=smoothstep(.01,.49,abs(N.z));
 lum*=.72+.28*rim;
 gl_FragColor=vec4(shade*lum,1.);
}`
async function figure(female){
 const data=await fetch(female?'female.bin':'male.bin').then(r=>r.arrayBuffer())
 const count=new Uint32Array(data,0,1)[0],values=new Float32Array(data,4,count*4)
 const pos=[],weights=[]
 for(let i=0;i<values.length;i+=4){
  const [x,y,z,w]=values.subarray(i,i+4)
  pos.push(x*(female?1.09:1),female?(y+.234)*1.088+.465:y,z*(female?1.09:1))
  weights.push(w)
 }
 const geometry=new T.BufferGeometry()
 geometry.setIndex(new T.BufferAttribute(new Uint16Array(data,4+count*16),1))
 geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geometry.setAttribute('arm',new T.Float32BufferAttribute(weights,1))
 geometry.computeVertexNormals()
 const body=new T.Mesh(geometry,new T.ShaderMaterial({vertexShader,fragmentShader,uniforms:{female:{value:female},maskValues:{value:regions.map(()=>0)}}}))
 const root=new T.Group()
 root.add(body);root.body=body
 body.position.set(0,-.53,-.2)
 root.scale.setScalar(.106)
 const hair=new T.MeshStandardMaterial({color:0x332f2d,roughness:.88})
 function lock(x,y,z,a,b,c,r=0){
  const m=new T.Mesh(new T.SphereGeometry(1,32,20),hair)
  m.position.set(x,y,z);m.scale.set(a,b,c);m.rotation.z=r;body.add(m)
 }
 lock(0,8.58,.42,.846,.72,.95)
 lock(0,8.14,-.035,.793,.99,.64)
 if(female)lock(0,8.94,-.48,.55,.55,.56)
 else lock(-.09,8.91,.93,.72,.39,.56,.21)
 return root
}
scene.add(new T.HemisphereLight(0xffffff,0xcbbbad,1.5))
const sun=new T.DirectionalLight(0xfff4df,2);sun.position.set(-3,5,4);scene.add(sun)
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
  const hit=ray.intersectObject(model.body,false)[0];if(!hit)return
  const p=model.body.worldToLocal(hit.point),f=hit.face
  const arm=model.body.geometry.attributes.arm
  const key=regions[region(Math.abs(p.x),p.y,p.z,(arm.getX(f.a)+arm.getX(f.b)+arm.getX(f.c))/3)]
  if(key)selectPart(key)
 }
 function mark(keys){
  model.body.material.uniforms.maskValues.value=regions.map(k=>Number(keys.includes(k)))
  tag.textContent=keys.length===1?anatomy[keys[0]].name:keys.length?'Muscle group':'Tap a muscle'
  draw()
 }
 reset(false);resize()
 return {reset,rotate,scale,pick,mark}
}
