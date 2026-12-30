import * as T from 'three'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
const regions={
 chest:/pectoralis/,deltoids:/deltoid/,triceps:/triceps brachii/,biceps:/biceps brachii|brachialis/,forearm:/carpi|brachioradialis|pronator|palmaris|digitorum (superficialis|profundus)|extensor digitorum$/,abs:/rectus abdominis/,obliques:/oblique|transversus abdominis/,trapezius:/trapezius/,'upper-back':/latissimus|teres |rhomboid|spinatus|serratus anterior/,'lower-back':/thoracolumbar|longissimus thoracis|iliocostalis|multifidus/,gluteal:/gluteus|tensor fasciae/,quadriceps:/vastus|rectus femoris/,hamstring:/biceps femoris|semitendinosus|semimembranosus/,calves:/gastrocnemius|soleus|calcaneal tendon/,tibialis:/tibialis anterior|fibularis|extensor digitorum longus/,neck:/sternocleido|splenius|scalene|hyoid|levator scapulae/,adductors:/adductor (longus|brevis|magnus)|gracilis|pectineus/
}
let renderer,model,loading,observer
const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.1,10)
cam.position.z=4
scene.add(new T.HemisphereLight(0xfff4ea,0xdce5ff,1.65))
for(const [x,y,z,intensity] of [[3,5,4,2.2],[-4,2,-3,2]]){
 const light=new T.DirectionalLight(0xffffff,intensity)
 light.position.set(x,y,z);scene.add(light)
}
const meshes=[],highlight=new T.MeshStandardMaterial({color:0xff5728,roughness:.62})
async function load(){
 const gltf=await new GLTFLoader().loadAsync('body.glb')
 const root=gltf.scene,bounds=new T.Box3().setFromObject(root)
 root.position.sub(bounds.getCenter(new T.Vector3()))
 model=new T.Group()
 model.add(root)
 model.scale.setScalar(1.9/bounds.getSize(new T.Vector3()).y)
 root.traverse(m=>{
  if(!m.isMesh)return
  const name=m.userData.name||m.name
  m.key=Object.keys(regions).find(k=>regions[k].test(name.toLowerCase()))
  m.base=m.material
  meshes.push(m)
 })
 scene.add(model)
}
window.makeViewer=async function(v){
 if(!renderer)renderer=new T.WebGLRenderer({antialias:true,alpha:true})
 await (loading??=load())
 if(!v.isConnected)return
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
 function rotate(x,y){
  model.rotation.y+=x*4
  model.rotation.x=T.MathUtils.clamp(model.rotation.x+y*2,-1,1)
  draw()
 }
 function pick(x,y){
  const ray=new T.Raycaster()
  model.updateMatrixWorld(true);cam.updateMatrixWorld(true);ray.setFromCamera({x,y},cam)
  const mesh=ray.intersectObjects(meshes,false)[0]?.object
  if(!mesh)return
  if(mesh.key)selectPart(mesh.key)
  tag.textContent=mesh.userData.name||mesh.name
 }
 function mark(keys){
  for(const mesh of meshes)mesh.material=keys.includes(mesh.key)?highlight:mesh.base
  tag.textContent=keys.length===1?anatomy[keys[0]].name:keys.length?'Muscle group':'Tap a muscle'
  draw()
 }
 reset(false);resize()
 return {reset,rotate,scale,pick,mark}
}
