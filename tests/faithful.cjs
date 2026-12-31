const assert=require('node:assert/strict')
const html=require('node:fs').readFileSync('dist/index.html','utf8')
new Function('assert',html.slice(html.indexOf('function engine'),html.indexOf('const localSession='))+`
let response
global.postMessage=m=>{if(m.percent===undefined)response=m}
engine()
const R=44100
function send(m){response=null;onmessage({data:m});assert.ok(response&&!response.error,response?.error);return response}
function test(seconds,targets,weak=false){
 let n=Math.round(seconds*R)
 let left=Float32Array.from({length:n},(_,i)=>.3*Math.sin(.027*i)*(.25+.75*Math.exp(-(i%22050)/1500)))
 let right=left.map((v,i)=>v*.72+.07*Math.cos(.091*i))
 let src=[left,right],meta=send({src,R})
 for(let target of targets){
  let a=send({mode:'faithful',from:0,to:seconds,tempo:120,target,master:false,weak})
  let N=a.out[0].length
  assert.ok(N>=180*R&&N<=300*R)
  if(target)assert.equal(N,target*R)
  if(!target&&seconds>=180&&seconds<=300)assert.equal(N,n)
  assert.equal(a.jumps.reduce((s,j)=>s+Math.round(j[1]*R),N),n)
  for(let c=0;c<2;c++){
   let output=a.out[c]
   assert.equal(output[0],src[c][0]);assert.equal(output[N-1],src[c][n-1])
   if(!a.jumps.length)assert.deepEqual(output,src[c])
   let k=0,skip=0
   for(let i=0;i<N;i+=71){
    while(k<a.jumps.length&&i>=a.jumps[k][0]*R){skip+=Math.round(a.jumps[k][1]*R);k++}
    assert.ok(Number.isFinite(output[i]))
    if(Math.abs(i-(a.jumps[k-1]?.[0]??-9)*R)>.11*R&&Math.abs(i-(a.jumps[k]?.[0]??-9)*R)>.11*R)
      assert.equal(output[i],src[c][i+skip])
   }
  }
  console.log(seconds,target,N/R,a.jumps.length)
 }
 if(seconds===205){
  let a=send({mode:'faithful',from:0,to:seconds,tempo:120,master:true})
  const gain=10**(a.gainDB/20)
  assert.ok(gain>1&&gain<=10**(3/20))
  for(let c=0;c<2;c++)for(let j=0;j<n;j+=103)assert.ok(Math.abs(a.out[c][j]-src[c][j]*gain)<1e-6)
 }
}
// Repeating transient pattern with an unmetered intro and outro.
let clip=Float32Array.from({length:40*R},(_,i)=>i<5*R||i>35*R?0:.4*Math.sin((i%R)*.044)*Math.exp(-(i%22050)/800))
send({src:[clip],R})
let first=send({mode:'faithful',from:0,to:40,tempo:120,variable:true,master:false})
assert.ok(first.options>1)
assert.ok(first.jumps[0][0]+first.jumps[0][1]>=4&&first.jumps[0][0]<=36)
let second=send({mode:'faithful',from:0,to:40,tempo:120,variable:true,master:false,variant:1})
assert.notEqual(first.jumps[0][1],second.jumps[0][1])
test(.25,[0],true)
test(12,[0,240])
test(174.37,[0,180,300])
test(205,[0,180,240])
test(325.1,[0,300])
`)(assert)
