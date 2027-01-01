const fs=require('node:fs'),assert=require('node:assert/strict')
const html=fs.readFileSync('dist/index.html','utf8')
const nodes={},$=id=>nodes[id]??={value:'0',pause(){}}
const ctx={sampleRate:100,resume(){},decodeAudioData:a=>a,createBuffer:(n,length)=>{
 const channels=[new Float32Array(length),new Float32Array(length)]
 return {length,getChannelData:i=>channels[i]}
}}
const source=true,encoding=null
const file=(v,n=20)=>({arrayBuffer:async()=>({length:n,numberOfChannels:1,getChannelData:()=>new Float32Array(n).fill(v)})})
const code=html.slice(html.indexOf('let imported='),html.indexOf('function engineState()'))
new Function('$','ctx','source','encoding','file','assert',`return (async()=>{
 let output,exportAudio=x=>output=x
 ${code}
 imported=[file(.4),file(.2)]
 $('stemBand').value=100;$('stemVoice').value=50
 await $('saveStems').onclick()
 assert.ok(output.getChannelData(1).every(x=>Math.abs(x-.5)<1e-5))
 imported=[file(.4),file(.2,60)]
 output=null
 await $('saveStems').onclick()
 assert.equal(output,null)
 $('stemVoice').value=0
 await $('saveStems').onclick()
 assert.ok(output.getChannelData(0).every(x=>Math.abs(x-.4)<1e-5))
})()`)($,ctx,source,encoding,file,assert).catch(e=>{console.error(e);process.exitCode=1})
