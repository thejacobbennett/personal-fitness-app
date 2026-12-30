const {chromium}=require('playwright'),assert=require('node:assert')
;(async()=>{
const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
try{
const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true})
p.on('pageerror',console.error)
p.on('console',m=>console.log(m.text().slice(0,180)))
await p.goto('http://localhost:3000')
console.log((await p.innerText('body')).slice(0,220))
await p.waitForSelector('canvas',{timeout:10000})
await p.evaluate(()=>scrollTo(0,190))
const session=await p.context().newCDPSession(p)
const gesture=(type,pts)=>session.send("Input.dispatchTouchEvent",{type,touchPoints:pts.map(([x,y],id)=>({x,y,id}))})
for(const mode of ["3D body","Diagram"]){
 if(mode==="Diagram")await p.getByRole("button",{name:mode,exact:true}).click()
 const pos=await p.evaluate(()=>scrollY)
 if(mode==="3D body"){
 const rect=await p.locator("canvas").boundingBox()
 const tapLeg=()=>p.touchscreen.tap(rect.x+rect.width*.431,rect.y+rect.height*.63)
 await tapLeg()
 console.log(await p.innerText(".tag"));assert.equal(await p.innerText("summary"),"Quadriceps")
 await gesture("touchStart",[[100,350]]);await gesture("touchMove",[[226,350]]);await gesture("touchEnd",[])
 await tapLeg();assert.equal(await p.innerText("summary"),"Hamstrings")
 }else await p.locator(".callout[data-key=biceps] text").tap()
 assert.equal(await p.evaluate(()=>scrollY),pos)
 await gesture("touchStart",[[150,355],[240,355]])
 await gesture("touchMove",[[105,355],[285,355]])
 await gesture("touchEnd",[])
 await p.waitForFunction(()=>parseInt(document.querySelector("#scale").textContent)>150)
 console.log(mode,await p.innerText("#scale"));assert.equal(await p.evaluate(()=>scrollY),pos)
}
}finally{await b.close()}
})()
