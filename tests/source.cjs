const fs=require('node:fs'),assert=require('node:assert/strict')
const html=fs.readFileSync('dist/index.html','utf8')
new Function(html.slice(html.indexOf('function engine'),html.indexOf('const localSession='))+'engine()')()
let result
global.postMessage=m=>{if(m.percent===undefined)result=m}
function run(data){result=null;onmessage({data});assert.ok(result&&!result.error,result?.error);return result}
const R=12000
const left=Float32Array.from({length:R*181},(_,i)=>.2*Math.sin(i*.18)+.2*Math.exp(-30*(i/R%.5))*Math.sin(i*.035))
const right=left.map((x,i)=>.8*x+.06*Math.sin(i*.23))
run({src:[left,right],R})
const p={mode:'song',arrangement:'source',from:0,to:181,tempo:120}
const dry=run({...p,blend:0})
assert.deepEqual(dry.out,[left,right])
const wet=run(p)
assert.deepEqual(wet.jumps,[])
for(const [ch,original] of [left,right].entries()){
 let a=0,b=0,c=0
 assert.equal(original.length,wet.out[ch].length)
 for(let i=0;i<original.length;i++){
  let x=original[i],y=wet.out[ch][i]
  a+=x*x;b+=y*y;c+=x*y
 }
 let score=c/Math.sqrt(a*b)
 console.log('alignment',ch,score)
 assert.ok(score>.93&&score<.99999)
}
let extended=run({...p,to:32,seconds:180})
assert.equal(extended.out[0].length,R*180)
assert.ok(extended.jumps.length&&extended.out.every(ch=>ch.every(Number.isFinite)))
