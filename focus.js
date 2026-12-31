// A focus describes a movement bias, not isolation of a muscle segment.
const focuses={
 abs:[
 ['Upper abs',[61,65,66,64,68],'Curl your ribs toward your pelvis. Both ends of the rectus abdominis work together.'],
 ['Lower abs',[62,71,11,72,110],'Practice tilting your pelvis toward your ribs without swinging your legs. These moves train the whole abdominal wall.'],
 ['Deep core',[11,110,63,111],'Breathe steadily as you resist arching or twisting.']],
 chest:[['Upper chest',[21,24,114]],['Mid chest',[0,1,2,3,19,25,4]],['Lower chest',[20,22,23],'A downward pressing or fly angle can bias the lower fibers.']],
 deltoids:[['Front delts',[7,26,21,24,114]],['Side delts',[30,31,7,26]],['Rear delts',[27,29,28,35,8]]],
 gluteal:[['Glute max',[78,79,16,80,81,88,84]],['Outer glutes',[82,83,79,75,84],'Train hip abduction and pelvic stability.']],
 quadriceps:[['Knee extension',[13,77,113]],['Squat pattern',[73,12,76]],['Lunges',[74,75]]],
 hamstring:[['Knee flexion',[14,87,15]],['Hip extension',[88,81,78,79,86]]],
 calves:[['Straight knee',[17,141,18]],['Bent knee',[94,95,98],'Bending the knee shifts emphasis toward the soleus.']],
 tibialis:[['Toe raises',[103,104,105]],['Ankle control',[98,106,107]]],
 adductors:[['Hip adduction',[90,91,92,112,93]],['Compound lifts',[12,73,74,76]]],
 neck:[['Stability',[100,101,109]],['Range of motion',[99,102,108]]]
}
let emphasis=null,lastHit=null
function resolveFocus(key,y,back){
 const choices=focuses[key]
 if(!choices)return null
 if(key==='abs')return choices[y>=540?1:0]
 if(key==='chest')return choices[y<355?0:y<403?1:2]
 if(key==='deltoids')return choices[y<331?1:back?2:0]
 if(key==='gluteal')return choices[y<635?1:0]
 // A surface tap cannot distinguish deep muscles. Offer training choices.
 return choices[0]
}
function tapRegion(key,y,back){
 const now=performance.now()
 const twice=lastHit&&lastHit.key===key&&now-lastHit.time<=500
 if(twice){
  lastHit=null
  selectPart(key,resolveFocus(key,y,back))
 }else{
  selectPart(key)
  lastHit={key,time:performance.now()}
 }
}
function tapDrawing(event,key){
 const local=new DOMPoint(event.clientX,event.clientY).matrixTransform(event.currentTarget.getScreenCTM().inverse())
 tapRegion(key,local.y,side)
}
function focusOptions(){
 if(q||group==='All muscles')return ''
 if(focusKey&&!focuses[focusKey])return ''
 const keys=focusKey?[focusKey]:Object.keys(anatomy).filter(k=>groups[k]===group)
 const button=(label,action,on)=>B(label,action,on?'active':'')
 let html=focusKey?button('All '+anatomy[focusKey].name.toLowerCase(),'selectPart(focusKey)',!emphasis):button('All '+group.toLowerCase(),'choose(group)',true)
 for(const key of keys){
  if(keys.length>1)html+=button(anatomy[key].name,"selectPart('"+key+"')",focusKey===key&&!emphasis)
  for(const [i,f] of (focuses[key]||[]).entries()){
   html+=button(f[0],"selectPart('"+key+"',focuses['"+key+"']["+i+"])",emphasis===f)
  }
 }
 return '<div class="tabs focus-options" aria-label="Training focus">'+html+'</div>'+(emphasis?.[2]?'<p>'+emphasis[2]+'</p>':'')
}
function absBand(){
 if(q||focusKey!=='abs')return ''
 return emphasis===focuses.abs[0]?'upper':emphasis===focuses.abs[1]?'lower':''
}

function muscleChoices(){
 return ['All muscles',...new Set(Object.values(groups)),...Object.keys(anatomy).filter(hasSiblings).map(k=>anatomy[k].name)]
}
function hasSiblings(key){
 return Object.values(groups).filter(g=>g===groups[key]).length>1
}
function selectedMuscle(){
 return focusKey&&hasSiblings(focusKey)?anatomy[focusKey].name:group
}
function chooseMuscle(value){
 const key=Object.keys(anatomy).find(k=>hasSiblings(k)&&anatomy[k].name===value)
 if(key)selectPart(key)
 else choose(value)
}
