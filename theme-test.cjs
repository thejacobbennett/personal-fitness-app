const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
 try{
 const p=await browser.newPage({viewport:{width:1250,height:1000}})
 p.setDefaultTimeout(10000)
 p.on('pageerror',e=>{throw e})
 await p.goto('http://localhost:3000')
 assert.equal(await p.inputValue('#sex'),'Male')
 await p.getByRole('button',{name:'Diagram',exact:true}).click()
 await p.selectOption('#sex','Female')
 await p.click('.theme')
 for(const side of ['Front','Back']){
  await p.getByRole('button',{name:side,exact:true}).click()
  await p.locator('.map').screenshot({path:'/tmp/'+side+'.png'})
  assert.deepEqual(await p.evaluate(()=>[...document.querySelectorAll('.callout')].filter(g=>{
   const dot=g.querySelector('circle'),pt=new DOMPoint(+dot.getAttribute('cx'),+dot.getAttribute('cy'))
   return ![...document.querySelectorAll('.muscle[data-key="'+g.dataset.key+'"] path')].some(path=>path.isPointInFill(pt.matrixTransform(path.getCTM().inverse().multiply(document.querySelector('#figure').getCTM()))))
  }).map(g=>g.dataset.key)),[],side)
 }
 await p.click('.callout[data-key=gluteal] text')
 assert.equal(await p.innerText('summary'),'Glutes')
 await p.reload()
 await p.waitForSelector('canvas')
 assert.equal(await p.inputValue('#sex'),'Female')
 assert.equal(await p.getAttribute('html','class'),'dark')
 await p.setViewportSize({width:375,height:850})
 await p.screenshot({path:'/tmp/dark-mobile.png'})
 assert.equal(await p.evaluate(()=>document.body.scrollWidth),375)
 await p.click('.theme')
 assert.equal(await p.evaluate(()=>localStorage.formsteadTheme),'light')
 }finally{await browser.close()}
})()
