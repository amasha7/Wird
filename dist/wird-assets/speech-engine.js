/* Shared capture lifecycle only. The single recognizer is WirdQuranSpeech (Zipformer). */
(()=>{'use strict';class CaptureLifecycle{
constructor(callbacks={}){this.cb=callbacks;this.session=0;this.active=false;this.ready=false;this.loading=null;this.worker=null;this.stream=null;this.context=null;this.processor=null;this.source=null;this.sink=null;}
release(){cancelAnimationFrame(this.meterFrame);this.meterFrame=null;this.analyser?.disconnect();this.analyser=null;this.cb.level?.(0);this.cb.disconnected?.();this.stream?.getTracks().forEach(t=>t.stop());this.stream=null;if(this.processor){this.processor.onaudioprocess=null;this.processor.disconnect();this.processor=null;}this.source?.disconnect();this.source=null;this.sink?.disconnect();this.sink=null;this.context?.close().catch(()=>{});this.context=null;}
stop(){this.session++;this.active=false;this.release();}
dispose(){this.stop();this.cancelLoad?.();this.cancelLoad=null;if(this.worker){this.worker.onmessage=null;this.worker.onerror=null;this.worker.terminate();}this.worker=null;this.ready=false;this.loading=null;}
}window.WirdLocalSpeech=CaptureLifecycle;})();
