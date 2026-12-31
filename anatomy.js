const videos='machine-chest-press dumbbell-bench-press push-up machine-bent-arm-pec-fly chest-stretch-variation-one machine-seated-cable-row machine-pulldown dumbbell-seated-overhead-press shoulders-stretch-variation-one machine-bicep-curl machine-overhead-tricep-extension dead-bug machine-leg-press machine-leg-extension machine-seated-leg-curl hamstring-stretch-seated-single-leg kickbacks machine-45-degree-calf-raise gastrocnemius-stretch-unilateral-on-wall'.split(' ')
function video(id){
 if(id>=19){
  const m=moves[id]
  return m.demo?`<a class="video" target="_blank" rel="noopener noreferrer" href="https://musclewiki.com/exercise/${m.demo}">▶ Related demo on MuscleWiki ${I('arrow-up-right')}</a><small>Setup and equipment may vary.</small>`:`<a class="video" target="_blank" rel="noopener noreferrer" href="https://www.youtube.com/results?search_query=${encodeURIComponent(m.name+' exercise proper form tutorial')}">Find videos on YouTube ${I('arrow-up-right')}</a><small>Opens external search results.</small>`
 }
 const variant={4:'Chest stretch variation',8:'Shoulder stretch variation',10:'Overhead triceps extension variation',15:'Single-leg stretch variation',17:'45° machine variation'}[id]
 return `<a class="video" target="_blank" rel="noopener noreferrer" href="https://musclewiki.com/exercise/${videos[id]}">▶ Watch ${variant?'a variation':'demo'} on MuscleWiki ${I('arrow-up-right')}</a><small>${variant||'Opens in a new tab'}. Equipment and technique may differ.</small>`
}
const anatomy={}
for(const line of `chest|Pectorals|The pectorals move your upper arms across your chest when you hug or push a door. They lie beneath breast tissue. Presses strengthen the muscle, not the breast tissue.|Press with wrists over elbows. Let your shoulders move naturally during push-ups.|Open your elbows gently in a seated chest stretch.|0 1 2 3 4
deltoids|Deltoids|Lift your arms forward, sideways and back to reach a shelf or put on a jacket.|Use light overhead presses and controlled rows.|Try a gentle cross-body reach without shrugging.|7 5 8
biceps|Biceps|Bend your elbow and turn your palm up to carry groceries.|Curl slowly without swinging your shoulder.|Straighten your elbow and slowly turn your palm down.|9 5 6
triceps|Triceps|Straighten your elbow to push yourself out of a chair.|Extend the elbow smoothly without snapping it straight.|If comfortable, bend your elbow overhead and reach toward your upper back.|10 0 2
forearm|Forearms|Control grip, wrist position and turning a doorknob.|Hold a light row handle with wrists straight and a steady grip.|Open your hands, then slowly turn palms up and down.|5 9
abs|Abdominals|Bend your trunk and help keep your back from arching as your limbs move.|During dead bugs, shorten the reach if your ribs lift.|Try small, slow pelvic tilts lying on your back.|11
obliques|Obliques|Rotate and side-bend your trunk, and resist twisting while walking.|Keep your hips level as opposite limbs extend in a dead bug.|Sit tall and turn your ribs gently each way with hips still.|11
trapezius|Trapezius|Guide the shoulder blades as you lift your arms or pull them back.|Use slow rows and allow your shoulder blades to glide.|Slide your hands up a wall within a comfortable range.|5 7
upper-back|Upper back|The lats draw the arms down. Rhomboids help pull the shoulder blades together.|Alternate rows with pulldowns, keeping your neck relaxed.|Reach both hands forward to gently spread your shoulder blades.|5 6 8
lower-back|Lower back|Spinal extensors help you stay upright and control bending.|Practice an unloaded hip hinge toward a wall. Dead bugs train supporting trunk control.|On hands and knees gently round and release your back.|11
gluteal|Glutes|Gluteus maximus extends the hip when you stand. Gluteus medius and minimus help move the leg outward and steady the pelvis when you step.|Push through your feet on the leg press or lift one thigh in a kickback.|Lying down, draw one knee gently toward your chest.|16 12
quadriceps|Quadriceps|Straighten your knees and control your descent into a chair.|Use controlled leg extensions and slow leg presses.|Holding a stable support, gently bend one knee to bring your heel back.|13 12
hamstring|Hamstrings|Bend your knee and assist hip extension when climbing stairs.|Curl your heels back without lifting your hips.|Hinge forward from your hips with soft knees.|14 15
calves|Calves|Point your foot and control forward shin travel during walking and stairs.|Raise and lower your heels slowly with support.|Try a wall stretch with the back heel grounded.|17 18
adductors|Inner thighs|Bring the legs together and steady your hips when changing direction.|Sit and gently squeeze a cushion between the knees. A wide, comfortable leg press also uses these muscles.|Sit tall with soles together and let knees open without pushing.|12
tibialis|Shins|Lift the front of your foot to clear the ground when walking.|Sit with heels planted and slowly lift and lower your toes.|Alternate pointing and flexing your ankles. Calf stretches work the opposite side.|18
neck|Neck|Help you turn and steady your head when looking around.|Sitting tall, gently draw your chin back without tilting your head. Keep your neck relaxed during rows.|Turn slowly to each side without using your hands or forcing range.|5`.split('\n')){
 const [key,name,role,train,mobility,ids]=line.split('|')
 anatomy[key]={name,role,train,mobility,ids:ids.split(' ').map(Number)}
}
Object.assign(groups,{adductors:'Inner thighs',tibialis:'Shins',neck:'Neck'})
const labels=[
 {neck:[-340,170,353,262],deltoids:[-340,320,231,343],biceps:[-340,470,200,445],forearm:[-340,620,150,581],quadriceps:[-340,834,250,815],tibialis:[-340,1100,276,1100],chest:[340,320,413,370],abs:[340,480,391,505],obliques:[340,636,443,548],adductors:[340,780,404,740]},
 {trapezius:[-340,210,323,347],'upper-back':[-340,395,290,430],'lower-back':[-340,560,313,559],gluteal:[-340,710,290,671],hamstring:[-340,885,267,848],calves:[-340,1070,269,1070],deltoids:[340,300,495,351],triceps:[340,460,518,446],forearm:[340,606,570,581]}
]
let side=0,zoom=1,focusKey='chest'
function mapHTML(){
 return `<section class="panel map"><div class=row><h2>Muscle map</h2>${B(I('rotate-ccw')+' Reset',"resetMap()")}</div>
 <div class=row><div class=tabs>${B('3D body','switchMode(true)',threeD?'active':'')}${B('Diagram','switchMode(false)',threeD?'':'active')}</div>${'<select id=sex aria-label="Body map figure" onchange="setFigure(this.value)">'+options(['Male','Female'],db.figure)+'</select>'}</div>
 <div class=row><div class=tabs>${['Front','Back'].map((n,i)=>B(n,'flip('+i+')',!threeD&&side===i?'active':'')).join('')}</div>
 <div class=row>${B('−','magnify(-.5)','outline','Zoom out')}<small id=scale></small>${B('+','magnify(.5)','outline','Zoom in')}</div></div>
 <div id=viewport tabindex=0 aria-label="Interactive muscle map">${threeD?'<p>Loading 3D anatomy…</p>':`<svg id=figure viewBox="-310 50 1344 1344"><defs>${['upper','lower'].map(b=>`<linearGradient gradientUnits="userSpaceOnUse" id="${b}" x1="0" x2="0" y1="539" y2="541"><stop stop-color="${b==='upper'?'#ff5b32':'#c3c6c2'}"/><stop offset="1" stop-color="${b==='lower'?'#ff5b32':'#c3c6c2'}"/></linearGradient>`).join('')}</defs>
 ${diagramArt(side)}
 ${Object.entries(diagramLabels(side)).map(([k,[dx,y,x,t]])=>`<g class="callout" data-key="${k}" onclick="tapRegion('${k}',${t},side)" tabindex="0" role="button" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();this.onclick()}"><path d="M${362+dx} ${y} L${x} ${t}"/><circle cx="${x}" cy="${t}" r="9"/><text x="${362+dx+Math.sign(dx)*14}" y="${y+14}" text-anchor="${dx<0?'end':'start'}">${anatomy[k].name}</text></g>`).join('')}
 </svg>`}</div><small>Tap a muscle to see its exercises. Double-tap for a narrower focus where available.<br>${threeD?'Drag sideways to rotate or vertically to reposition. Pinch to zoom and drag two fingers to pan.<br>Highlights show approximate muscle regions beneath the surface.<br><a href="LICENSES" target="_blank">Diagram credits</a>':'Tap a label or muscle · Pinch to zoom · Drag two fingers to pan'}</small>
 <select aria-label="Muscle group" onchange="chooseMuscle(this.value)">${options(muscleChoices(),selectedMuscle())}</select></section>`
}

let viewer=null,threeD=location.protocol!=='file:'
function resetMap(){choose('All muscles');flip(0)}
function switchMode(mode){
 threeD=mode;side=0;zoom=1
 $('.map').outerHTML=mapHTML()
 mountMap();results()
}
function flip(n){
 side=n;zoom=1
 if(threeD){viewer?.reset(n);magnify(0);return}
 $('.map').outerHTML=mapHTML();mountMap();results()
}
function selectPart(k,f=null){lastHit=null;emphasis=f;focusKey=k;group=groups[k];refreshSelection()}
function refreshSelection(){
 q='';$('input').value='';gear='All equipment';tab=0
 $('.map select[aria-label="Muscle group"]').value=selectedMuscle()
 results()
}
function magnify(delta,x=0,y=0,dx=0,dy=0){
 const v=$('#viewport'),old=zoom
 zoom=Math.min(5,Math.max(1,zoom+delta))
 $('#scale').textContent=Math.round(zoom*100)+'%'
 if(threeD)return viewer?.scale(zoom,x,y,dx,dy)
 const w=v.clientWidth/2,h=v.clientHeight/2
 const a=w*(1+x),b=h*(1-y)
 const left=(v.scrollLeft+a)*zoom/old-a-dx*w,top=(v.scrollTop+b)*zoom/old-b+dy*h
 $('#figure').style.width=zoom*100+'%'
 v.scrollTo(left,top)
}
async function mountMap(){
 const v=$('#viewport')
 viewer=null
 magnify(0)
 const points=new Map()
 let axis,start,moved=false,multi=false,previous=null,span=0
 // Read both fingers from the same touch frame. Separate pointer moves
 // otherwise look like alternating pinch and spread during a parallel drag.
 function syncTouches(e){
  const touches=e.targetTouches
  if(touches.length>=2){multi=true;moved=true}
  if(!multi)return
  if(e.cancelable)e.preventDefault()
  if(touches.length===2){
   const a=point(touches[0]),b=point(touches[1])
   const x=(a.x+b.x)/2,y=(a.y+b.y)/2,d=Math.hypot(a.x-b.x,a.y-b.y)
   if(previous&&span>.001){
    // Ignore tiny changes in finger spacing while panning.
    const pinch=Math.abs(d-span)*v.clientWidth/2>4
    magnify(pinch?zoom*(d/span-1):0,previous.x,previous.y,x-previous.x,y-previous.y)
    if(pinch)span=d
   }else span=d
   previous={x,y}
  }else previous=null
  if(!touches.length){multi=false;points.clear()}
 }
 if('ontouchstart' in window||navigator.maxTouchPoints){
  for(const type of ['touchstart','touchmove','touchend','touchcancel'])
   v.addEventListener(type,syncTouches,{passive:false})
 }
 function pair(){
  const [a,b]=points.values()
  return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.hypot(a.x-b.x,a.y-b.y)}
 }
 function point(e){
  const r=v.getBoundingClientRect()
  return {x:2*(e.clientX-r.left)/r.width-1,y:1-2*(e.clientY-r.top)/r.height}
 }
 v.onpointerdown=e=>{
  if(!points.size){start=point(e);moved=false;axis=null}
  else moved=true
  points.set(e.pointerId,point(e))
  if(threeD)v.setPointerCapture(e.pointerId)
 }
 v.onpointermove=e=>{
  if(multi&&e.pointerType==="touch")return
  const old=points.get(e.pointerId)
  if(!old)return
  const a=points.size===2?pair():null,p=point(e)
  points.set(e.pointerId,p)
  if(Math.hypot(start.x-p.x,start.y-p.y)>.025)moved=true
  if(!moved)return
  lastHit=null
  v.setPointerCapture(e.pointerId)
  if(a){
   const b=pair()
   if(a.d>.001)magnify(zoom*(b.d/a.d-1),a.x,a.y,b.x-a.x,b.y-a.y)
  }else if(points.size===1){
   if(threeD&&!e.shiftKey){
    axis??=Math.abs(p.y-start.y)>Math.abs(p.x-start.x)?'vertical':'horizontal'
    if(axis==='vertical')magnify(0,0,0,0,p.y-old.y)
    else viewer?.rotate(p.x-old.x)
   }
   else magnify(0,0,0,p.x-old.x,p.y-old.y)
  }
 }
 v.onpointerup=e=>{
  if(!points.delete(e.pointerId)||moved)return
  const p=point(e)
  viewer?.pick(p.x,p.y)
 }
 v.onpointercancel=v.onlostpointercapture=e=>{if(e.target===v)points.delete(e.pointerId)}
 v.addEventListener('click',e=>{if(moved&&e.detail)e.stopPropagation()},true)
 v.addEventListener('wheel',e=>{
  if(!e.ctrlKey&&!e.metaKey)return
  e.preventDefault()
  const p=point(e)
  magnify(zoom*(Math.exp(-e.deltaY*.01)-1),p.x,p.y)
 },{passive:false})
 if(threeD){
  try{
   const next=await makeViewer(v)
   if(!v.isConnected)return
   viewer=next;viewer.reset(side);viewer.mark(relevant());magnify(0)
  }catch(err){
   if(!v.isConnected)return
   console.warn(err);switchMode(false)
   $('#viewport').insertAdjacentHTML('afterend','<small>3D unavailable. Showing the interactive diagram.</small>')
  }
 }
}
function info(keys){
 return keys.map(k=>{const a=anatomy[k];return `<details ${keys.length===1?'open':''}><summary>${a.name}</summary><p>${a.role}</p><p><b>Strength</b> · ${a.train}</p><p><b>Mobility</b> · ${a.mobility}</p></details>`}).join('')
}
function relevant(){
 return Object.keys(anatomy).filter(k=>q?[anatomy[k].name,groups[k],k].some(n=>n.toLowerCase().includes(q)):focusKey?k===focusKey:groups[k]===group)
}

function setFigure(value){db.figure=value;save();zoom=1;$('.map').outerHTML=mapHTML();mountMap();results()}
