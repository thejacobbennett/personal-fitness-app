const {chromium}=require('playwright'),assert=require('node:assert')
;(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']})
 try{
 const p=await b.newPage()
 p.setDefaultTimeout(2500)
 p.on('pageerror',console.error)
 await p.goto('http://localhost:3000')
 for (const width of [1200,375]){
 await p.setViewportSize({width,height:840})
 await p.reload()
 await p.locator('.map').screenshot({path:'/tmp/map'+width+'.png'})
 await p.click('[aria-label="Zoom in"]')
 assert.equal(await p.innerText('#scale'),'150%')
 await p.click('[aria-label="Zoom out"]')
 await p.click('.callout[data-key=biceps] text')
 assert.equal(await p.innerText('summary'),'Biceps')
 await p.click('.open')
 assert.match(await p.getAttribute('.video','href'),/machine-bicep-curl/)
 await p.click('dialog button')
 await p.getByRole('button',{name:'Back',exact:true}).click()
 await p.click('.callout[data-key=hamstring] text')
 assert.equal(await p.innerText('summary'),'Hamstrings')
 await p.selectOption('.map select','Arms')
 assert.equal(await p.locator('summary').count(),3)
 assert.equal(await p.evaluate(()=>document.body.scrollWidth),width)
 }
 }finally{await b.close()}
})()
