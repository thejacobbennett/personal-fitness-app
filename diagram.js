// Keep female body artwork in its native coordinate system, then center
// both projections in the same label layout as the male diagram.
const femaleChest='M310 332 Q309 322 294 322 C247 318 218 349 215 393 C212 421 254 441 299 431 Q310 428 310 414 Z'
const femalePoints=[
 {neck:[317,277],deltoids:[195,330],biceps:[158,439],forearm:[116,565],quadriceps:[240,832],tibialis:[252,1135],chest:[368,380],abs:[341,509],obliques:[390,542],adductors:[370,754]},
 {trapezius:[1106,359],'upper-back':[1066,418],'lower-back':[1090,565],gluteal:[1069,675],hamstring:[1052,831],calves:[1055,1112],deltoids:[1268,339],triceps:[1303,432],forearm:[1340,561]}
]
function diagramLabels(side){
 if(db.figure!=='Female')return labels[side]
 const cx=side?1137:315
 return Object.fromEntries(Object.entries(labels[side]).map(([key,[dx,y]])=>{
  const [x,t]=femalePoints[side][key]
  return [key,[dx,y,362+.89*(x-cx),76+.89*t]]
 }))
}
function diagramArt(side,keys){
 const female=db.figure==='Female'
 const parts=(female?femaleArt:bodies)[side]
 const cx=side?1137:315
 const transform=female?'translate(362 76) scale(.89) translate(-'+cx+' 0)':'translate('+(-724*side)+' 0)'
 const head=`<g transform="translate(${cx} 0)">
 <path d="M-32 206 L-32 253 Q0 280 32 253 L32 206Z"/>
 <ellipse class="hair" cy="63" rx="37" ry="36"/>
 <path d="M-65 145 Q-70 64 0 57 Q70 64 65 145 Q82 140 65 171 L57 177 Q47 210 17 228 Q0 238 -17 228 Q-47 210 -57 177 L-65 171 Q-82 140 -65 145Z"/>
 <path class="hair" d="M-66 163 C-98 10 98 10 66 163 ${side?'Q56 215 0 218 Q-56 215 -66 163':'Q58 123 0 109 Q-58 123 -66 163'}Z"/>
 ${side?'<circle class="hair" cy="83" r="36"/>':''}</g>`
 const muscles=parts.map(({slug,path})=>{
  if(female&&['hair','head'].includes(slug))return ''
  const paths=female&&slug==='chest'?`<path d="${femaleChest}"/><path transform="translate(630 0) scale(-1 1)" d="${femaleChest}"/>`:Object.values(path).flat().map(d=>'<path d="'+d+'"/>').join('')
  const props=keys?'class="'+(keys.includes(slug)?'muscle on':'muscle')+'"':anatomy[slug]?`class="muscle" data-key="${slug}" onclick="tapDrawing(event,'${slug}')"`:''
  return `<g ${props}>${anatomy[slug]&&!keys?'<title>'+anatomy[slug].name+'</title>':''}${paths}</g>`
 }).join('')
 return `<g transform="${transform}">${female?head:''}${muscles}</g>`
}
