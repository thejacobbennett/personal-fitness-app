const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
try{
 const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true})
 p.setDefaultTimeout(10000)
 p.on('pageerror',e=>{throw e})
 await p.goto('http://localhost:3000')
 await p.waitForSelector('.tag')
 await p.evaluate(()=>scrollTo(0,220))
 const r=await p.locator('canvas').boundingBox()
 const point=(x,y)=>({x:r.x+r.width*(1+x)/2,y:r.y+r.height*(1-y)/2})
 const session=await p.context().newCDPSession(p)
 const fire=(type,pt)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:pt?[pt]:[]})
 const where=await p.evaluate(()=>{
  for(let y=.17;y<.25;y+=.01)if(viewer.regionAt(.04,y)==='abs')return y
 })
 assert(where)
 const spot=point(.04,where)
 await p.evaluate(()=>{
  window.selections=[]
  const original=window.tapRegion
  window.tapRegion=(...args)=>{original(...args);window.selections.push(document.querySelector('#list h2').innerText)}
 })
 await fire('touchStart',spot);await fire('touchEnd')
 await p.waitForTimeout(800)
 await fire('touchStart',spot);await fire('touchEnd')
 const selections=await p.evaluate(()=>window.selections)
 console.log(selections)
 assert.match(selections[0],/^Abdominals/)
 assert.match(selections[1],/^Lower abs/)
 assert.match(await p.locator('.open').first().innerText(),/hip raise/)
 const before=await p.evaluate(()=>scrollY)
 await fire('touchStart',point(0,0));await fire('touchMove',point(.01,.20));await fire('touchEnd')
 assert.equal(await p.evaluate(y=>viewer.regionAt(.04,y+.20),where),'abs')
 assert.equal(await p.evaluate(()=>scrollY),before)
 await p.getByRole('button',{name:'Upper abs',exact:true}).click()
 assert.match(await p.locator('.open').first().innerText(),/Floor crunch/)
 await p.getByRole('button',{name:'Diagram',exact:true}).click()
 await p.selectOption('[aria-label="Muscle group"]','Abdominals')
 await p.locator('.callout[data-key=abs] text').click()
 assert.match(await p.innerText('#list h2'),/Upper abs/)
 console.log('Focus checks passed')
}finally{await browser.close()}
})()
