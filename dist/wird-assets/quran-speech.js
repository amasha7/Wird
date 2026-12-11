/* On-device streaming capture. Assets only cross the network, never PCM. */
(()=>{'use strict';let referencePromise;
class QuranSpeech extends window.WirdLocalSpeech{
 constructor(callbacks={},options={}){super(callbacks,options);this.generation=0;this.previousRaw='';this.waiters=[];this.options=options;}
 async load(){if(this.ready)return;if(this.loading)return this.loading;
  referencePromise??=fetch('quranlab/ordered_quran_phonemes.json').then(r=>{if(!r.ok)throw Error('reference-unavailable');return r.json();}).then(window.WirdQuranMatch.buildIndex).catch(e=>{referencePromise=null;throw e;});
  this.loading=new Promise((resolve,reject)=>{let finished=false;const worker=new Worker('quranlab/worker.js?v=50');this.worker=worker;
   const fail=e=>{if(finished)return;finished=true;clearTimeout(timer);worker.terminate();if(this.worker===worker){this.worker=null;this.ready=false;this.loading=null;this.cancelLoad=null;}reject(e);};
   const timer=setTimeout(()=>fail(Error('download-timeout')),240000);this.cancelLoad=()=>fail(Error('cancelled'));
   worker.onerror=()=>{if(!this.ready)fail(Error('worker-unavailable'));else{this.ready=false;this.loading=null;worker.terminate();this.worker=null;this.stop();this.cb.error?.(Error('worker-unavailable'));}};
   worker.onmessage=({data})=>{if(this.worker!==worker)return;if(data.type==='progress')this.cb.progress?.({progress:data.percent||0});
    if(data.type==='ready'&&data.protocol!==2){fail(Error('worker-cache-outdated'));return;}
    if(data.type==='ready')referencePromise.then(index=>{if(this.worker!==worker)return;this.index=index;this.ready=true;finished=true;clearTimeout(timer);this.cancelLoad=null;resolve();}).catch(fail);
    if(data.type==='result'&&data.generation===this.generation){const stable=window.WirdQuranMatch.stablePrefix(this.previousRaw,data.text);this.previousRaw=data.text;this.cb.phonemes?.(data.text,stable);}
    if(data.type==='flushed'&&data.generation===this.generation){const waiters=this.waiters.splice(0);waiters.forEach(w=>w.resolve(this.previousRaw));}
    if(data.type==='error'){if(!this.ready)fail(Error(data.message));else{this.waiters.splice(0).forEach(w=>w.reject(Error(data.message)));this.ready=false;this.loading=null;worker.terminate();this.worker=null;this.stop();this.cb.error?.(Error(data.message));}}
   };worker.postMessage({type:'load'});
  });try{return await this.loading;}catch(e){this.loading=null;throw e;}
 }
 resetSegment(){this.generation++;this.previousRaw='';this.worker?.postMessage({type:'reset',generation:this.generation});if(this.active&&this.preRoll&&this.worker){const samples=this.preRoll.slice();this.worker.postMessage({type:'audio',sampleRate:this.context.sampleRate,samples,generation:this.generation},[samples.buffer]);}}
 async start(deviceId=''){
  const ticket=++this.session;const AC=window.AudioContext||window.webkitAudioContext;if(!AC||!navigator.mediaDevices?.getUserMedia)throw Error('microphone-unavailable');
  const ctx=new AC();this.context=ctx;const resumed=ctx.resume();resumed.catch(()=>{});let stream;
  try{stream=await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:true,noiseSuppression:true,...(deviceId?{deviceId:{exact:deviceId}}:{})},video:false});if(ticket!==this.session){stream.getTracks().forEach(t=>t.stop());return;}this.stream=stream;await resumed;if(ctx.state!=='running')throw Error('audio-context-suspended');
   this.source=ctx.createMediaStreamSource(stream);this.analyser=ctx.createAnalyser();this.source.connect(this.analyser);this.processor=ctx.createScriptProcessor(4096,1,1);this.sink=ctx.createGain();this.sink.gain.value=0;this.source.connect(this.processor);this.processor.connect(this.sink);this.sink.connect(ctx.destination);
   this.cb.connected?.(stream.getAudioTracks()[0]?.label||'الميكروفون');const meter=new Float32Array(this.analyser.fftSize);const tick=()=>{if(ticket!==this.session||!this.analyser)return;this.analyser.getFloatTimeDomainData(meter);this.cb.level?.(Math.sqrt(meter.reduce((sum,v)=>sum+v*v,0)/meter.length));this.meterFrame=requestAnimationFrame(tick);};tick();
   this.cb.status?.('نجهّز المحرك القرآني على جهازك…');await this.load();if(ticket!==this.session)return;this.resetSegment();this.active=true;this.cb.started?.();
   this.processor.onaudioprocess=e=>{if(!this.active||ticket!==this.session)return;const samples=new Float32Array(e.inputBuffer.getChannelData(0));this.preRoll=samples.slice();this.worker.postMessage({type:'audio',sampleRate:ctx.sampleRate,samples,generation:this.generation},[samples.buffer]);};stream.getAudioTracks()[0].onended=()=>{if(ticket===this.session){this.stop();this.cb.error?.(Error('microphone-ended'));}};
  }catch(e){if(ticket===this.session)this.release();throw e;}
 }
 async file(file){await this.load();this.resetSegment();const AC=window.AudioContext||window.webkitAudioContext,ctx=new AC();try{const buffer=await ctx.decodeAudioData(await file.arrayBuffer());if(buffer.duration>90)throw Error('file-too-long');const mono=new Float32Array(buffer.length);for(let c=0;c<buffer.numberOfChannels;c++){const ch=buffer.getChannelData(c);for(let i=0;i<mono.length;i++)mono[i]+=ch[i]/buffer.numberOfChannels;}const size=Math.round(buffer.sampleRate*.48);for(let i=0;i<mono.length;i+=size){const samples=mono.slice(i,i+size);this.worker.postMessage({type:'audio',sampleRate:buffer.sampleRate,samples,generation:this.generation},[samples.buffer]);}const samples=new Float32Array(buffer.sampleRate);this.worker.postMessage({type:'audio',sampleRate:buffer.sampleRate,samples,generation:this.generation},[samples.buffer]);return await new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('file-analysis-timeout')),90000);this.waiters.push({resolve:text=>{clearTimeout(timer);resolve(text);},reject:e=>{clearTimeout(timer);reject(e);}});this.worker.postMessage({type:'flush',generation:this.generation});});}finally{await ctx.close();}}
 stop(){this.session++;this.active=false;this.resetSegment();this.preRoll=null;this.release();}
 dispose(){this.waiters.splice(0).forEach(w=>w.reject(Error('cancelled')));super.dispose();}
}
window.WirdQuranSpeech=QuranSpeech;
})();
