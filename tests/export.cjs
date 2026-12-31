const fs=require('fs'),assert=require('node:assert/strict')
const html=fs.readFileSync('dist/index.html','utf8')
const lib=html.split('<script id="lame-code" type="text/plain">')[1].split('</script>')[0]
const code=lib+'\n'+html.slice(html.indexOf('function wav('),html.indexOf('const localSession='))+html.slice(html.indexOf('function encoder()'),html.indexOf('let encoding=null'))+'\nencoder()'
new Function(code)()
let m
global.postMessage=x=>m=x
async function main(){
 let left=Float32Array.from({length:44100*2},(_,j)=>Math.sin(j*.036)*.25),right=left.slice()
 if(process.argv[2]){
  const buf=fs.readFileSync(process.argv[2]),raw=new Float32Array(buf.buffer,buf.byteOffset,buf.length/4)
  left=Float32Array.from({length:raw.length/2},(_,j)=>raw[j*2]);right=left.map((_,j)=>raw[j*2+1])
 }
 for(let format of process.argv[2]?['mp3320']:['mp3320','mp3192','16','24']){
  onmessage({data:{left,right,rate:44100,format}})
  assert.ok(m.blob,m.error)
  let bytes=Buffer.from(await m.blob.arrayBuffer())
  if(m.ext==='mp3'){
   assert.equal(bytes[0],255)
   assert.equal(bytes[1]&224,224)
   assert.ok(Math.abs(bytes.length-left.length/44100*125*Number(format.slice(3)))<4000)
  }else assert.equal(bytes.length,44+left.length*format/4)
  if(process.argv[3])fs.writeFileSync(process.argv[3],bytes)
  console.log(format,bytes.length)
 }
}
main().catch(e=>{console.error(e);process.exitCode=1})
