const html=require('fs').readFileSync('dist/index.html','utf8')
new Function(html.slice(html.indexOf('function engine'),html.indexOf('const localSession='))+html.slice(html.indexOf('const presets'),html.lastIndexOf('let style='))+`
let m;global.postMessage=x=>m=x;engine();let R=44100
let silent=new Float32Array(R*16)
function test(label,src,bpm,key){
 onmessage({data:{src,R}})
 console.log(label,m.bpm,m.key,m.alt,m.weak,m.variable)
 if(m.error||bpm&&Math.abs(m.bpm-bpm)>.4||key&&m.key!==key)throw Error(label)
}
function click(bpm,delay=0){return Float32Array.from(silent,(_,i)=>i/R<delay?0:Math.exp(-48*((i/R-delay)%(60/bpm)))*Math.sin(i*.034))}
test('Silence',[silent],0,'—')
if(!m.silent||!m.weak)throw Error()
for(let bpm of [60,72,83.5,90,110,120,128,140,155,175,195])test('Right only '+bpm,[silent,click(bpm,.33)],bpm,'—')
let v=click(100);v.set(click(135).subarray(0,8*R),8*R);test('Variable',[v])
if(!m.variable||Math.abs(m.segments[1].tempo-135)>.5)throw Error('missed change')
for(let six of [false,true]){
 onmessage({data:{params:presets[0][2],tempo:100,pat:presets[0].slice(3).join(''),shift:0,from:0,to:16,six,follow:true}})
 if(!m.out||!m.out.every(a=>a.every(Number.isFinite)))throw Error('tempo tracking')
}
for(let [label,freq] of [['C maj',[261.63,329.63,392]],['A min',[220,261.63,329.63]]]){
 let a=Float32Array.from(silent,(_,i)=>freq.reduce((v,f)=>v+.12*Math.sin(2*Math.PI*f*i/R),0))
 test('isolated chord',[a],0,label)
if(!m.weak||m.segments.length)throw Error('False tempo')
}
let musicTest=click(126,.19);test('Opposite polarity',[musicTest,musicTest.map(x=>-x)],126)
let profile=m.genre
if(!profile.name||profile.params[0]!==100)throw Error('missing profile')
for(let on of ['0','1']){
 onmessage({data:{adaptive:true,params:[100,44,0,0,0,0,0,0,100,0,0],tempo:126,pat:on.repeat(48),shift:0,from:0,to:4}})
 if(!m.out)throw Error('missing adaptive render')
 if(on==='0')global.autoResult=m.out[0]
 else if(!m.out[0].every((x,i)=>x===global.autoResult[i]))throw Error('pattern overrode input attacks')
}
for(let [label,color,params,...p] of presets){
onmessage({data:{params,tempo:140,pat:p.join(''),shift:0,from:0,to:12}})
let a=m.out[0],peak=a.reduce((x,y)=>Math.max(x,Math.abs(y)),0);if(!(peak>0&&peak<.97&&a.length==Math.floor(12*R/(params[0]/100))))throw Error(label)
for(let b of [16,24]){let blob=wav({sampleRate:R,length:a.length,getChannelData:i=>m.out[i]},b);if(blob.size!==44+a.length*b/4)throw Error()}
console.log(label,a.length,peak)
}`)()
