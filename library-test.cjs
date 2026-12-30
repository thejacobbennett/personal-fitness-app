const fs=require('node:fs'),assert=require('node:assert')
const {anatomy,moves}=new Function('location',['data.js','anatomy.js','library.js'].map(s=>fs.readFileSync(s,'utf8')).join('\n')+';return {anatomy,moves}')({protocol:'http:'})
for(let i=0;i<moves.length;i++){
 const m=moves[i]
 assert.equal(m.id,i)
 assert(m.name&&m.setup&&m.cue&&m.gear)
 if(!m.illustrated)for(let j of [0,1])assert.equal(fs.readFileSync('photos/'+i+j+'.jpg').readUInt16BE(0),0xffd8)
 assert(Object.values(anatomy).some(a=>a.ids.includes(i)))
}
console.log(moves.length,'exercises')
for(const {ids,name} of Object.values(anatomy)){
 assert(ids.every(id=>moves[id]))
 console.log(name,ids.length)
 assert(new Set(ids).size>=6)
}
