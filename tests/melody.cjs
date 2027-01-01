const assert=require('node:assert/strict'),fs=require('node:fs')
const html=fs.readFileSync('dist/index.html','utf8')
const trace=new Function(html.slice(html.indexOf('function traceLead('),html.indexOf('function danceScore('))+';return traceLead')()
const frames=[],notes=[],reference=[]
// A repeating accompaniment can be louder than the changing melody.
for(let i=0;i<256;i++){
 const pitch=[72,74,76,79,67,71,73,75][(Math.floor(i/8)+Math.floor(i/64))%8]
 const row=new Float32Array(96)
 row[55+i%4]=1
 row[pitch]=.86
 frames.push(row)
 notes.push({lead:55+i%4,power:1})
 reference.push(pitch)
}
trace(frames,notes,1)
const correct=notes.filter((n,i)=>n.lead===reference[i]).length
console.log('foreground',correct,'/',notes.length)
assert.ok(correct>240)
assert.ok(notes[0].span>=7)
assert.equal(notes[31].lead-notes[32].lead,12)
assert.equal(notes[0].backing,55)
// An isolated change in the strongest partial should not cause an octave jump.
const raw=Array.from({length:12},(_,i)=>{
 const row=new Float32Array(96)
 if(i!==10){row[69]=.8;row[81]=i===4?1:.24}
 return row
})
const short=raw.map((row,i)=>({power:Math.max(...row),lead:i===4?81:69}))
trace(raw,short,1)
assert.equal(short[4].lead,69)
assert.equal(short[0].span,10)
assert.equal(short[10].lead,0)
assert.equal(short[11].span,1)
