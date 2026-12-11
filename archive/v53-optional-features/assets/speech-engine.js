/* Optional local ASR. Model downloads only after the user chooses this mode.
 * Audio is processed in a worker on the device, never uploaded by this engine.
 * Runtime: Transformers.js (Apache-2.0), model: Sharjeelbaig/whisper-tiny-ar-quran-onnx.
 */
(() => {
const workerCode = `
let transcriber=null;let modelId='Sharjeelbaig/whisper-tiny-ar-quran-onnx';
let jobs=Promise.resolve();
self.onmessage=({data})=>{jobs=jobs.then(async()=>{
 try {
  if(data.type==='load'){
   if(!transcriber){
    modelId=data.model==='Mustanad/whisper-base-ar-quran-onnx'?data.model:'Sharjeelbaig/whisper-tiny-ar-quran-onnx';
    const {pipeline,env}=await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1');
    env.allowLocalModels=false;
    env.backends.onnx.wasm.numThreads=1;
    transcriber=await pipeline('automatic-speech-recognition',modelId,{
     device:'wasm',dtype:modelId.startsWith('Mustanad/')?'q8':{encoder_model:'fp32',decoder_model_merged:'q8'},progress_callback:p=>{
      if(p.status==='progress')self.postMessage({type:'progress',file:p.file,progress:p.progress});
     }
    });
   }
   self.postMessage({type:'ready'});
  } else if(data.type==='transcribe') {
   if(!transcriber)throw Error('Model not ready');
   const result=await transcriber(data.audio,{...(modelId.startsWith('Mustanad/')?{}:{language:'arabic',task:'transcribe'}),return_timestamps:false,chunk_length_s:20,stride_length_s:2,max_new_tokens:96,condition_on_prev_tokens:false});
   self.postMessage({type:'result',id:data.id,text:result.text||''});
  }
 }catch(e){self.postMessage({type:'error',id:data.id,message:String(e.message||e)})}
});};`;
class LocalSpeech {
 constructor(callbacks={},options={}){this.modelId=options.modelId==='Mustanad/whisper-base-ar-quran-onnx'?options.modelId:'Sharjeelbaig/whisper-tiny-ar-quran-onnx';this.segmentSeconds=options.segmentSeconds||(()=>4);this.cb=callbacks;this.worker=null;this.ready=false;this.pending=new Map();this.nextId=0;this.session=0;this.segmentGeneration=0;this.active=false;this.loading=null;this.stream=null;this.context=null;this.processor=null;this.source=null;this.sink=null;}
 async load(){
  if(this.ready)return;
  if(this.loading)return this.loading;
  this.loading=new Promise((resolve,reject)=>{
   let worker,timer,settled=false;
   const fail=e=>{if(settled)return;settled=true;clearTimeout(timer);if(worker){worker.onmessage=null;worker.onerror=null;worker.terminate()}if(this.worker===worker){this.worker=null;this.ready=false;this.loading=null;this.cancelLoad=null}reject(e)};
   try{
    const url=URL.createObjectURL(new Blob([workerCode],{type:'text/javascript'}));
    try{worker=new Worker(url,{type:'module'})}finally{URL.revokeObjectURL(url)}
    this.worker=worker;this.cancelLoad=()=>fail(Error('cancelled'));
    timer=setTimeout(()=>fail(Error('download-timeout')),180000);
    worker.onerror=()=>{if(!this.ready)fail(Error('worker-unavailable'));else if(this.worker===worker){for(const p of this.pending.values())p.reject(Error('worker-unavailable'));this.pending.clear();this.cb.error?.(Error('worker-unavailable'))}};
    worker.onmessage=({data})=>{
     if(this.worker!==worker)return;
     if(data.type==='progress')this.cb.progress?.(data);
     if(data.type==='ready'&&!settled){settled=true;clearTimeout(timer);this.cancelLoad=null;this.ready=true;resolve()}
     if(data.type==='result'){const p=this.pending.get(data.id);if(p){this.pending.delete(data.id);p.resolve(data.text)}}
     if(data.type==='error'){const p=this.pending.get(data.id);if(p){this.pending.delete(data.id);p.reject(Error(data.message))}else if(!this.ready)fail(Error(data.message));else this.cb.error?.(Error(data.message))}
    };
    worker.postMessage({type:'load',model:this.modelId});
   }catch(e){fail(e)}
  });
  try{await this.loading}catch(e){this.loading=null;throw e}
 }
 transcribe(samples){return new Promise((resolve,reject)=>{const id=++this.nextId;this.pending.set(id,{resolve,reject});this.worker.postMessage({type:'transcribe',id,audio:samples},[samples.buffer])})}
 async start(deviceId=''){
  const session=++this.session;
  if(!navigator.mediaDevices?.getUserMedia)throw Error('microphone-unavailable');
  const AC=window.AudioContext||window.webkitAudioContext;
  if(!AC)throw Error('audio-context-unavailable');
  // Create/resume while the start button's user gesture is still active.
  const ctx=new AC();this.context=ctx;
  const resumed=ctx.resume();
  resumed.catch(()=>{});
  const constraints={channelCount:1,echoCancellation:true,noiseSuppression:true,autoGainControl:true};
  if(deviceId)constraints.deviceId={exact:deviceId};
  let stream;
  try{stream=await navigator.mediaDevices.getUserMedia({audio:constraints,video:false})}
  catch(e){if(session===this.session)this.release();throw e}
  if(session!==this.session){stream.getTracks().forEach(t=>t.stop());return}
  this.stream=stream;
  try{
   let resumeTimer;try{await Promise.race([resumed,new Promise((_,reject)=>{resumeTimer=setTimeout(()=>reject(Error('audio-context-suspended')),5000)})])}finally{clearTimeout(resumeTimer)}
   if(session!==this.session)return;
   if(ctx.state!=='running')throw Error('audio-context-suspended');
   this.source=ctx.createMediaStreamSource(stream);
   this.analyser=ctx.createAnalyser();this.analyser.fftSize=1024;
   this.source.connect(this.analyser);
   this.processor=ctx.createScriptProcessor(4096,1,1);
   this.sink=ctx.createGain();this.sink.gain.value=0;
   this.source.connect(this.processor);this.processor.connect(this.sink);this.sink.connect(ctx.destination);
   this.cb.connected?.(stream.getAudioTracks()[0]?.label||'الميكروفون');
   const samples=new Float32Array(this.analyser.fftSize);let lastLevel=0;
   const meter=()=>{
    if(session!==this.session||!this.analyser)return;
    this.analyser.getFloatTimeDomainData(samples);let power=0;for(const x of samples)power+=x*x;
    const rms=Math.sqrt(power/samples.length);
    if(performance.now()-lastLevel>100){lastLevel=performance.now();this.cb.level?.(rms)}
    this.meterFrame=requestAnimationFrame(meter);
   };meter();
   const track=stream.getAudioTracks()[0];
   track.onended=()=>{if(session===this.session){this.stop();this.cb.error?.(Error('microphone-ended'))}};
   this.cb.status?.('الميكروفون متصل · جارٍ تجهيز نموذج التلاوة…');
   await this.load();
   if(session!==this.session)return;
   this.active=true;this.cb.started?.();
   let chunks=[],count=0,busy=false,silence=0,hasSpeech=false,lastDecoded=0;this.resetCapture=()=>{chunks=[];count=0;silence=0;hasSpeech=false;lastDecoded=0};const sampleRate=ctx.sampleRate;
   this.processor.onaudioprocess=async e=>{
    if(!this.active||session!==this.session)return;
    const input=e.inputBuffer.getChannelData(0);chunks.push(new Float32Array(input));count+=input.length;
    let frameEnergy=0;for(const x of input)frameEnergy+=x*x;const voiced=Math.sqrt(frameEnergy/input.length)>=.003;
    if(voiced){hasSpeech=true;silence=0}else silence+=input.length;
    if(!hasSpeech){/* Keep a short lead-in so quiet opening consonants are not clipped. */chunks=chunks.slice(-2);count=chunks.reduce((n,c)=>n+c.length,0);lastDecoded=0;return}const max=sampleRate*20;
    while(count>max&&chunks.length>1){count-=chunks.shift().length}
    const atPause=hasSpeech&&silence>=sampleRate*.35&&count>=sampleRate*.7;
    if(busy||!hasSpeech||count<sampleRate*.7||(!atPause&&count-lastDecoded<sampleRate*.9))return;
    const pcm=new Float32Array(count);let offset=0;chunks.forEach(c=>{pcm.set(c,offset);offset+=c.length});const consumed=count,final=atPause||count>=sampleRate*Math.min(18,Math.max(4,this.segmentSeconds()));lastDecoded=count;
    let energy=0;for(const x of pcm)energy+=x*x;
    if(Math.sqrt(energy/pcm.length)<.002){chunks=[];count=0;lastDecoded=0;hasSpeech=false;this.cb.status?.('لم نلتقط تلاوة واضحة · راقب مؤشر الميكروفون');return}
    const generation=this.segmentGeneration;busy=true;this.cb.status?.('وصل الصوت · نحلّل المقطع على جهازك…');
    try{const text=await this.transcribe(resample(pcm,sampleRate));if(this.active&&session===this.session&&generation===this.segmentGeneration){if(text.trim())this.cb.result?.(text.trim(),final);this.cb.status?.('نستمع على الجهاز · متابعة مقاطع قصيرة')}}catch(err){if(this.active&&session===this.session&&generation===this.segmentGeneration){this.stop();this.cb.error?.(err)}}finally{if(final&&generation===this.segmentGeneration){let remaining=consumed;while(chunks.length&&remaining>=chunks[0].length){remaining-=chunks.shift().length}if(remaining&&chunks.length)chunks[0]=chunks[0].slice(remaining);count=chunks.reduce((n,c)=>n+c.length,0);lastDecoded=0;silence=0;hasSpeech=count>0}busy=false}
   };
  }catch(e){if(session===this.session)this.release();throw e}
 }

 dispose(){this.stop();this.cancelLoad?.();this.cancelLoad=null;if(this.worker){this.worker.onmessage=null;this.worker.onerror=null}this.worker?.terminate();this.worker=null;this.ready=false;this.loading=null;for(const pending of this.pending.values())pending.reject(Error('cancelled'));this.pending.clear()}
 resetSegment(){this.segmentGeneration++;this.resetCapture?.()}
 stop(){this.session++;this.active=false;this.release()}
 release(){this.resetCapture=null;cancelAnimationFrame(this.meterFrame);this.meterFrame=null;this.analyser?.disconnect();this.analyser=null;this.cb.level?.(0);this.cb.disconnected?.();this.stream?.getTracks().forEach(t=>t.stop());this.stream=null;if(this.processor){this.processor.onaudioprocess=null;this.processor.disconnect();this.processor=null}this.source?.disconnect();this.source=null;this.sink?.disconnect();this.sink=null;this.context?.close().catch(()=>{});this.context=null;}
 async file(file){await this.load();const AC=window.AudioContext||window.webkitAudioContext;const ctx=new AC();try{const buffer=await ctx.decodeAudioData(await file.arrayBuffer());if(buffer.duration>90)throw Error('file-too-long');const mono=new Float32Array(buffer.length);for(let c=0;c<buffer.numberOfChannels;c++){const ch=buffer.getChannelData(c);for(let i=0;i<mono.length;i++)mono[i]+=ch[i]/buffer.numberOfChannels}return await this.transcribe(resample(mono,buffer.sampleRate))}finally{await ctx.close()}}
}
function resample(input,rate){if(rate===16000)return input;const ratio=rate/16000,n=Math.floor(input.length/ratio),out=new Float32Array(n);for(let i=0;i<n;i++){const a=i*ratio,b=(i+1)*ratio;let sum=0,weight=0;for(let j=Math.floor(a);j<Math.min(input.length,Math.ceil(b));j++){const w=Math.max(0,Math.min(b,j+1)-Math.max(a,j));sum+=input[j]*w;weight+=w}out[i]=sum/(weight||1)}return out}
window.WirdLocalSpeech=LocalSpeech;
})();
