const $=s=>document.querySelector(s), I=k=>icons[k]||'', B=(label,action,cls='',title='')=>`<button class="${cls}" onclick="${action}" ${title?'aria-label="'+title+'" title="'+title+'"':''}>${label}</button>`,options=(a,v)=>a.map(x=>'<option '+(v===x?'selected':'')+'>'+x+'</option>').join('')
let page=0,group='Chest',tab=0,q='',gear='All equipment',modal=$('dialog'),db=JSON.parse(localStorage.formwise||'{"saved":[],"log":[]}')
db.figure??='Male'
function themeButton(){
 const dark=document.documentElement.classList.contains('dark')
 const path=dark?'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>':'<path d="M20.8 14A9 9 0 0 1 10 3.2 9 9 0 1 0 20.8 14Z"/>'
 return B('<svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none">'+path+'</svg>','toggleTheme()','theme','Switch to '+(dark?'light':'dark')+' mode')
}
function toggleTheme(){
 localStorage.formwiseTheme=document.documentElement.classList.toggle('dark')?'dark':'light'
 $('.theme').outerHTML=themeButton()
 $('.theme').focus({preventScroll:true})
}
function save(){localStorage.formwise=JSON.stringify(db)}
const gentle=()=>db.level==='Gentle'||(db.age==='65+'&&db.level!=='Experienced')
const pages=['Exercise library','My plan','Nutrition','Guides','Saved exercises']
function go(n){page=n;q='';tab=0;gear='All equipment';render();scrollTo(0,0)}
function render(){
$('nav').innerHTML=pages.slice(0,4).map((n,i)=>B(I(['dumbbell','calendar-days','apple','book-open'][i])+n,'go('+i+')',page===i?'active':'')).join('')
$('aside').innerHTML=themeButton()+B(I('bookmark'),'go(4)',page===4?'marked':'','Saved exercises')+B(I('user-round'),'profile()','','Training profile')
$('main').innerHTML='<div class="row intro"><div><h1>'+pages[page]+'</h1><p>'+['Explore muscle groups and learn how to train them.','A balanced week of strength, movement and recovery.','Fuel your training and recovery. General guidance for adults.','Practical answers for your next gym visit.','Your bookmarked exercises and stretches.'][page]+'</p></div>'+(page===0?'<label class="search">'+I('search')+'<input type=search placeholder="Search exercises, muscles, pain…" oninput="q=this.value.trim().toLowerCase();results()"></label>':page===1?B(I('user-round')+' Training profile','profile()','outline'):'')+'</div>'
if(!page){
$('main').insertAdjacentHTML('beforeend','<div class=grid>'+mapHTML()+'<section id=list></section></div>')
mountMap();results()
}else $('main').insertAdjacentHTML('beforeend',page===1?plan():page===4?'<br>'+ (db.saved.map(card).join('')||'Use the bookmark on any exercise to save it here.'):articles(page===2?food:guides))
}
function articles(a){return '<div class=articles>'+a.map(([h,p])=>'<section class=panel><h3>'+h+'</h3><p>'+p+'</p></section>').join('')+'</div>'}
function choose(g){emphasis=null;lastHit=null;focusKey='';group=g;refreshSelection()}
function results(){
const keys=relevant()
const band=absBand()
const svg=$('#figure')
if(svg)svg.dataset.band=band
viewer?.mark(keys);document.querySelectorAll('[data-key]').forEach(x=>x.classList.toggle('on',keys.includes(x.dataset.key)))
let pain=/pain|injur|hurt|sprain|ache|sore/.test(q)||q==='ankle'
let list=moves.filter(m=>(q||!emphasis||emphasis[1].includes(m.id))&&(keys.some(k=>anatomy[k].ids.includes(m.id))||(q?Object.values(m).join(' ').toLowerCase().includes(q):group==='All muscles'||(!focusKey&&m.group.includes(group))))&&(gear==='All equipment'||gear===m.gear)&&(!tab||tab===(m.type==='Stretch'?2:m.type==='Mobility'?3:1)))
if(!q&&focusKey){const order=emphasis?.[1]||anatomy[focusKey].ids;list.sort((a,b)=>order.indexOf(a.id)-order.indexOf(b.id))}
let related=q?[...guides,...food].filter(a=>a.join(' ').toLowerCase().includes(q)):[]
$('#list').innerHTML=pain?articles(/ankle|sprain/.test(q)?guides.slice(-2):guides.slice(-1)):`<div class=row><h2>${q?'Search results':emphasis?emphasis[0]:focusKey?anatomy[focusKey].name:group} <span class=count>${list.length} related</span></h2>${B(I('sliders-horizontal')+(gear==='All equipment'?'Filters':gear),'filterDialog()','outline')}</div>${focusOptions()}<div class=tabs>${['All','Strength','Stretches','Mobility'].map((x,i)=>B(x,'tab='+i+';results()',i===tab?'active':'')).join('')}</div>${info(keys)}<br>${list.map(m=>card(m.id)).join('')||(!related.length?'<p>No matches. Try another term or reset filters.</p>':'')}${articles(related)}`
}
function card(id){let m=moves[id];return '<div class=card>'+B(`${thumb(m)}<span>${m.name}<small>${m.gear} &nbsp;·&nbsp; ${dose(m)}</small><em class="${m.type.toLowerCase()}">${m.type}</em></span>`,'detail('+id+')','open')+B(I('bookmark'),'toggle('+id+')',db.saved.includes(id)?'marked':'',db.saved.includes(id)?'Remove bookmark':'Save exercise')+'</div>'}
function toggle(id){db.saved=db.saved.includes(id)?db.saved.filter(x=>x!==id):[...db.saved,id];save();if(!page)results();else render()}
function show(h,html){modal.innerHTML='<div class=row><h2>'+h+'</h2>'+B(I('x'),'modal.close()','','Close')+'</div>'+html;modal.showModal();modal.scrollTop=0}
function filterDialog(){show('Equipment','<select>'+options(['All equipment','Machine','Cable','Bodyweight','Dumbbells','Barbell','Bands'],gear)+'</select>'+B('Apply filters',"gear=modal.querySelector('select').value;modal.close();results()",'primary'))}
function detail(id){
let m=moves[id]
show(m.name,`<p>${m.group} · ${m.gear} · ${m.type}</p>${m.illustrated?thumb(m):`<div class=pair><img src="photos/${id}0.jpg" alt="Starting position"><img src="photos/${id}1.jpg" alt="Second position"></div>`}${video(id)}<h3>Set up</h3><p>${m.setup}</p><h3>Movement</h3><p>${m.cue}</p><h3>Start here</h3><p>${coaching(m)} Breathe steadily and stop if you feel pain.</p>${m.illustrated?'':'<small>Photos · Free Exercise DB</small>'}`)
}
function profile(){show('Training profile','<p>Personalize the weekly plan. For adults, stored in this browser only.</p>'+[['Body map figure','figure','Male','Female'],['Age range','age','18–34','35–49','50–64','65+','Prefer not to say'],['Training comfort','level','Learning','Gentle','Experienced'],['Main goal','goal','Balanced fitness','Build muscle','Endurance']].map(([h,k,...a])=>'<label>'+h+'<select id='+k+'>'+options(a,db[k])+'</select></label>').join('')+B('Save and view plan','saveProfile()','primary'))}
function saveProfile(){for(let k of ['age','level','goal','figure'])db[k]=$('#'+k).value;save();modal.close();go(1)}
function plan(){
if(!db.age)return '<br><section class=panel><h2>Make this week yours</h2><p>Choose your age range, training comfort and goal to get started.</p><br>'+B('Set up my profile','profile()','primary')+'</section>'
let light=gentle(),minutes=light?10:db.goal==='Endurance'?35:20
let days=[['Full body A',0,5,light?13:12,4],['Easy cardio'],['Recovery',8,15],['Full body B',light?0:7,6,14,light?13:11,8],['Easy cardio'],db.goal==='Build muscle'&&!light&&db.level==='Experienced'?['Full body C',1,5,12,14]:['Active recovery',4,8],['Rest']]
let monday=new Date();monday.setDate(monday.getDate()-(monday.getDay()+6)%7)
return '<br><section class=panel><h2>'+db.goal+' · Week of '+monday.toLocaleDateString()+'</h2><p>Warm up for five minutes at an easy pace. '+(light?'Use supported positions and one easy set of 5–8. Practice balance near a rail with help as needed.':db.goal==='Build muscle'?'Build toward two sets of 8–12. Add a little weight when 12 feels easy with good form.':'Start with one set of 8–12. Add a second as you gain confidence.')+' Rest 1–2 minutes between sets. Skip painful movements.</p></section><div class=articles>'+days.map(([h,...ids],i)=>{
let key=monday.toDateString()+i+ids.join('-'),done=db.log.includes(key)
return '<section class=panel><h3>'+['Mon','Tue','Wed','Thu','Fri','Sat','Sun'][i]+' · '+h+'</h3><br>'+(ids.length?ids.map(j=>B(moves[j].name+I('chevron-right'),'detail('+j+')')).join(''):'<p>'+(i===6?'Take the day off.':minutes+' minutes walking or on the elliptical at a conversational pace.')+'</p>')+'<br>'+B((done?'Completed':'Mark complete')+I('check'),"complete('"+key+"')",done?'done':'outline')+'</section>'}).join('')+'</div>'
}
function complete(k){db.log=db.log.includes(k)?db.log.filter(x=>x!==k):[...db.log,k];save();render()}
render()
