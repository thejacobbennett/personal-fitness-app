const {chromium}=require('playwright')
;(async()=>{let b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
try{let p=await b.newPage({viewport:{width:1400,height:1100}});p.on('pageerror',e=>{throw e});p.on('console',m=>{if(m.text().includes('Shader Error'))throw Error(m.text())});p.on('console',m=>console.log(m.text().slice(0,700)));await p.goto('http://localhost:3000')
await p.addStyleTag({content:'#viewport{width:430px;height:430px}'})
for(let sex of ['Male','Female']){
await p.selectOption('#sex',sex);await p.waitForSelector('canvas')
if(await p.evaluate(()=>db.figure)!==sex)throw Error('Profile mismatch');for(let i=0;i<4;i++){
await p.evaluate(i=>{if(i===0)magnify(3.36,0,0);if(i===1)viewer.rotate(Math.PI/4);if(i===2){viewer.rotate(-Math.PI/8);selectPart("quadriceps")}if(i===3){viewer.reset(false);viewer.scale(1.94,0,-.8)}},i)
await p.waitForTimeout(320);await p.locator('canvas').screenshot({path:'/tmp/'+sex+i+'.png'})}
}}finally{await b.close()}})()
