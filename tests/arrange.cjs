const fs=require('node:fs'),assert=require('node:assert/strict')
const html=fs.readFileSync('dist/index.html','utf8')
new Function(html.slice(html.indexOf('function engine'),html.indexOf('const localSession='))+'engine()')()
let m
global.postMessage=msg=>{if(msg.percent===undefined)m=msg}
function send(data){m=null;onmessage({data});assert.ok(m&&!m.error,m?.error);return m}
const R=22050
const a=Float32Array.from({length:R*36},(_,i)=>.12*Math.sin(i*2*Math.PI*440/R)+.2*Math.exp(-30*(i/R%.48))*Math.sin(i*.016))
let info=send({src:[a],R})
assert.ok(Math.abs(info.bpm-125)<1)
for(let arrangement of ['pulse','air']){
 let result=send({mode:'song',arrangement,tempo:info.bpm,from:0,to:36,seconds:180})
 assert.equal(result.out[0].length,R*180)
 assert.equal(result.labels.length,result.sections.length)
 assert.ok(result.sections.every((t,i)=>i===0||t>result.sections[i-1]&&t<180))
 assert.ok(result.out.every(ch=>ch.every(x=>Number.isFinite(x)&&Math.abs(x)<=.96)))
 assert.ok(result.out[0].some((x,i)=>Math.abs(x-result.out[1][i])>.01))
 console.log(arrangement,result.outputBpm,'OK')
}
