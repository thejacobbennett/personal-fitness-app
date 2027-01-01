const {chromium}=require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage()
 p.on('pageerror',e=>{throw e})
 await p.goto('http://localhost:3000')
 for(const sex of ['Male','Female']){
  await p.selectOption('#sex',sex)
  await p.waitForSelector('.tag')
  for(const [side,keys] of [[0,'chest abs obliques deltoids biceps forearm quadriceps adductors tibialis neck'],[1,'triceps trapezius upper-back lower-back gluteal hamstring calves']]){
   // Use a real ray intersection below the deltoid cap on each side.
   const shoulder=await p.evaluate(side=>{
    viewer.reset(side)
    for(const y of [.46,.44,.48,.42,.50]){
     for(const x of [.18,.20,.16,.22]){
      if(viewer.regionAt(x,y)!=='deltoids')continue
      selectPart('deltoids')
      viewer.pick(x,y)
      if(emphasis&&emphasis[0]!=='Side delts')return emphasis[0]
     }
    }
   },side)
   assert.equal(shoulder,side?'Rear delts':'Front delts',sex+' shoulder')
   const hits=await p.evaluate(({side,keys})=>{
    viewer.reset(side)
    const hits={}
    for(const key of keys.split(' ')){
     // Landmarks in normalized screen coordinates, relative to the body center.
     const anchors={
      chest:[-.08,.49],abs:[-.045,.29],obliques:[-.105,.22],
      deltoids:[-.18,.51],biceps:[-.22,.4],forearm:[-.27,.2],
      quadriceps:[-.12,-.15],adductors:[-.056,-.02],tibialis:[-.10,-.56],
      neck:[0,.62],triceps:[-.22,.42],trapezius:[-.04,.5],
      'upper-back':[-.11,.44],'lower-back':[-.06,.21],gluteal:[-.08,.045],
      hamstring:[-.125,-.18],calves:[-.135,-.52]
     }
     const [x,y]=anchors[key]
     for(let r=0;r<.105&&!hits[key];r+=.02){
      for(let j=0;j<8;j++){
       const a=x+r*Math.cos(j*Math.PI/4),c=y+r*Math.sin(j*Math.PI/4)
       if(viewer.regionAt(a,c)===key){
        viewer.pick(a,c)
        hits[key]=[+a.toFixed(2),+c.toFixed(2),focusKey===key];break
       }
      }
     }
    }
    return hits
   },{side,keys})
   console.log(sex,side,hits)
   const missing=keys.split(' ').filter(k=>!hits[k]?.[2])
   assert.deepEqual(missing,[],sex+' missing regions: '+missing.join(', '))
   await p.evaluate(side=>{selectPart(side?'gluteal':'chest');viewer.reset(side)},side)
   for(let i=0;i<2;i++){
    if(i)await p.evaluate(()=>viewer.rotate(Math.PI/8))
    await p.waitForTimeout(200)
    await p.locator('canvas').screenshot({path:'/tmp/check-'+sex+side+i+'.png'})
   }
  }
 }
 }finally{await b.close()}
})()
