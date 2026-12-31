const html=require('fs').readFileSync('dist/index.html','utf8')
const assert=require('node:assert/strict')
new Function('assert',html.slice(html.indexOf('function engine'),html.indexOf('const localSession='))+html.slice(html.indexOf('const presets'),html.lastIndexOf('let style='))+`
let result;global.postMessage=m=>{if(m.percent===undefined)result=m};engine()
const R=44100,src=Float32Array.from({length:R*8},(_,i)=>Math.sin(i*.019)*Math.exp(-(i%22050)/550))
function send(m){result=null;onmessage({data:m});if(result.error)throw Error(result.error);return result}
let info=send({src:[src],R})
const p={mode:'song',from:0,to:8,tempo:120,shift:0,style:0,seed:34,key:'—',blend:80,leadLevel:78,pat:presets[0].slice(3).join('')}
function check(seconds,options={}){
 let a=send({...p,seconds,...options})
 assert.ok(a.sections.length>0)
 assert.ok(a.jumps.length>0)
 for(let c of a.out){
  assert.equal(c.length,R*seconds)
  let peak=0
  for(let j=0;j<c.length;j++)peak=Math.max(peak,Math.abs(c[j]))
  assert.ok(peak>.3&&peak<1)
 }
 let [l,r]=a.out
 assert.notDeepEqual(l.slice(R*20,R*21),l.slice(R*28,R*29))
 assert.notDeepEqual(l.slice(R*20,R*21),r.slice(R*20,R*21))
 console.log('render',seconds,'seconds OK')
 return l.slice(R*10,R*11)
}
const clip=check(180);assert.notDeepEqual(clip,check(240,{seed:91}));check(300,{six:true})
let offbeats=src.map((v,i)=>v+(i%44100>16000?.65*Math.exp(-Math.abs(i%44100-17000)/250)*Math.sin(i*.14):0))
send({src:[offbeats],R})
let variant=send({...p,seconds:30})
assert.notDeepEqual(clip,variant.out[0].slice(R*10,R*11))
assert.ok(variant.out[0].every(Number.isFinite))
let ref=Float32Array.from({length:R*3},(_,j)=>.2*Math.sin(2*Math.PI*440*j/R))
send({src:[ref],R})
let tone=send({...p,to:3,seconds:3}).out[0]
let crossings=0
for(let j=R;j<2*R;j++)if(tone[j-1]<=0&&tone[j]>0)crossings++
assert.ok(Math.abs(crossings-440)<2)
let left=Float32Array.from({length:R*3},(_,i)=>.25*Math.sin(2*Math.PI*440*i/R)+.16*Math.sin(2*Math.PI*75*i/R))
let right=left.map((v,i)=>v+.08*Math.sin(2*Math.PI*900*i/R))
send({src:[left,right],R})
let opts={mode:'voice',from:0,to:3}
let clean=send({...opts,strength:0})
for(let i=0;i<left.length;i++)assert.ok(Math.abs(clean.out[0][i]-left[i])<1e-6)
let voice=send({...opts,strength:97})
function mag(a,f){let s=0;for(let i=R;i<2*R;i++)s+=a[i]*Math.sin(i*2*Math.PI*f/R);return 2*s/R}
let center=mag(voice.out[0],440),bass=mag(voice.out[0],75),side=mag(voice.out[1],900)
console.log('voice test',center,bass,side)
assert.ok(center<.025&&bass>.13&&side>.06)
let isolated=send({...opts,strength:97,solo:true})
for(let i=0;i<left.length;i+=100)assert.ok(Math.abs(isolated.out[0][i]+voice.out[0][i]-left[i])<1e-6)
let karaoke=send({...opts,strength:100,karaoke:true})
assert.ok(Math.abs(mag(karaoke.out[0],440))<.005)
send({src:[left,left.map((x,i)=>x+.001*Math.sin(2*Math.PI*900*i/R))],R});assert.ok(!send({...opts,strength:98,karaoke:true}).narrow)
send({src:[left],R});assert.ok(send({...opts,strength:95}).narrow)
`)(assert)
