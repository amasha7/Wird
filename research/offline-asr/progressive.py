"""Inspect provisional output; full-clip speed is not a live-recitation guarantee."""
import argparse,json,pathlib,time,socket
socket.create_connection=lambda *a,**k:(_ for _ in ()).throw(RuntimeError('Network disabled'))
import numpy as np,soundfile as sf,sherpa_onnx
p=argparse.ArgumentParser();p.add_argument('--data',type=pathlib.Path,required=True);p.add_argument('--output',type=pathlib.Path,required=True);args=p.parse_args();root=args.data
r=sherpa_onnx.OfflineRecognizer.from_nemo_ctc(model=str(root/'qurankarim-fastconformer-mixed.onnx'),tokens=str(root/'tokens.txt'),num_threads=2)
rows=[]
for code in ['002001','078001']:
 x,sr=sf.read(root/(code+'.mp3'),dtype='float32');x=x.mean(axis=1) if x.ndim>1 else x;duration=len(x)/sr;x=np.interp(np.arange(int(duration*16000))/16000,np.arange(len(x))/sr,x).astype('float32')
 for seconds in [1,2,3,4,5,6]:
  if seconds>duration:continue
  stream=r.create_stream();stream.accept_waveform(16000,np.concatenate([x[:seconds*16000],np.zeros(8000,dtype='float32')]))
  t=time.perf_counter();r.decode_stream(stream);row={'verse':code,'audio_prefix_seconds':seconds,'decode_seconds':round(time.perf_counter()-t,3),'recognized':stream.result.text};rows.append(row);print(json.dumps(row,ensure_ascii=False),flush=True)
args.output.write_text(json.dumps({'warning':'A prefix transcript is provisional. Do not reveal unspoken words based on predicted completions. Desktop test, not phone latency.','results':rows},ensure_ascii=False,indent=2))
