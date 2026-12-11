/* Dedicated worker: no microphone data is sent over the network. */
let recognizer, stream, generation=0;
var Module={};
async function asset(name){
 const cache=await caches.open('wird-quranlab-v31-2');
 let response=await cache.match(name);
 if(!response){response=await fetch(name);if(!response.ok)throw Error('تعذّر تنزيل '+name);await cache.put(name,response.clone());}
 const total=Number(response.headers.get('content-length'))||0;
 if(!response.body)return new Uint8Array(await response.arrayBuffer());
 const reader=response.body.getReader(),chunks=[];let length=0;
 for(;;){const {done,value}=await reader.read();if(done)break;chunks.push(value);length+=value.length;postMessage({type:'progress',name,percent:total?Math.min(100,Math.round(length/total*100)):null});}
 const bytes=new Uint8Array(length);let offset=0;for(const c of chunks){bytes.set(c,offset);offset+=c.length;}return bytes;
}
async function load(){
 const manifest=JSON.parse(new TextDecoder().decode(await asset('model-manifest.json')));
 const model=new Uint8Array(manifest.bytes);let offset=0;
 for(const part of manifest.parts){const bytes=await asset(part.file);if(bytes.length!==part.bytes)throw Error('ملف النموذج غير مكتمل');const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))).map(x=>x.toString(16).padStart(2,'0')).join('');if(hash!==part.sha256)throw Error('فشل التحقق من سلامة النموذج');model.set(bytes,offset);offset+=bytes.length;}
 const [wasm,tokens]=await Promise.all([asset('runtime.wasm'),asset('tokens.txt')]);
 await new Promise((resolve,reject)=>{
  Module={wasmBinary:wasm,onRuntimeInitialized:resolve,onAbort:reason=>reject(Error(String(reason))),print:()=>{},printErr:()=>{}};
  importScripts('runtime.js');
 });
 Module.FS_createDataFile('/','model.onnx',model,true,false,true);
 Module.FS_createDataFile('/','tokens.txt',tokens,true,false,true);
 importScripts('sherpa.js');
 recognizer=createOnlineRecognizer(Module,{featConfig:{sampleRate:16000,featureDim:80},modelConfig:{zipformer2Ctc:{model:'/model.onnx'},tokens:'/tokens.txt',numThreads:1,provider:'cpu',debug:0,modelType:'zipformer2',modelingUnit:'cjkchar'},decodingMethod:'greedy_search',enableEndpoint:0});
 if(!recognizer.handle)throw Error('تعذّر إنشاء محرك التلاوة');
 stream=recognizer.createStream();postMessage({type:'ready',protocol:2});
}
let jobs=Promise.resolve();
onmessage=({data})=>{jobs=jobs.then(async()=>{
 try{
  if(data.type==='load'){await load();return;}
  if(data.type==='flush'){postMessage({type:'flushed',generation:data.generation});return;}
  if(data.type==='reset'){generation=data.generation;stream?.free();stream=recognizer.createStream();return;}
  if(data.type==='audio'&&data.generation===generation){
   stream.acceptWaveform(data.sampleRate,data.samples);
   let decoded=false;while(recognizer.isReady(stream)){recognizer.decode(stream);decoded=true;}
   if(decoded)postMessage({type:'result',generation,text:recognizer.getResult(stream).text||''});
  }
 }catch(e){postMessage({type:'error',message:String(e.message||e)});}
});};
