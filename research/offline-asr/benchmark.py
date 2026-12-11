"""Decode public recitation fixtures locally. No microphone capture or network requests."""
import argparse,json,pathlib,time,platform,socket,re,unicodedata

def blocked(*args,**kwargs):raise RuntimeError('Network is disabled during this benchmark')
socket.create_connection=blocked
socket.socket.connect=blocked
import numpy as np
import soundfile as sf
import sherpa_onnx

def normalize(text):
 text=re.sub('[أإآٱ]','ا',text)
 text=''.join(c for c in unicodedata.normalize('NFD',text) if not ('\u0610'<=c<='\u061a' or '\u064b'<=c<='\u065f' or '\u06d6'<=c<='\u06ed') and c not in '\u0670\u0640')
 return re.sub(r'[^\u0621-\u063a\u0641-\u064a\s]','',text).replace('ى','ي').strip()
def distance(a,b):
 row=list(range(len(b)+1))
 for i,x in enumerate(a,1):
  new=[i]
  for j,y in enumerate(b,1):new.append(min(new[-1]+1,row[j]+1,row[j-1]+(x!=y)))
  row=new
 return row[-1]
p=argparse.ArgumentParser();p.add_argument('--data',type=pathlib.Path,required=True);p.add_argument('--output',type=pathlib.Path,required=True);args=p.parse_args();root=args.data
start=time.perf_counter()
r=sherpa_onnx.OfflineRecognizer.from_nemo_ctc(model=str(root/'qurankarim-fastconformer-mixed.onnx'),tokens=str(root/'tokens.txt'),num_threads=2,provider='cpu',debug=False)
load=time.perf_counter()-start
refs=json.loads((root/'references.json').read_text())
rows=[]
for code,expected in refs.items():
 samples,sr=sf.read(root/(code+'.mp3'),dtype='float32');samples=samples.mean(axis=1) if samples.ndim>1 else samples
 seconds=len(samples)/sr
 if sr!=16000:samples=np.interp(np.arange(int(seconds*16000))/16000,np.arange(len(samples))/sr,samples).astype('float32')
 samples=np.concatenate([samples,np.zeros(8000,dtype='float32')])
 stream=r.create_stream();stream.accept_waveform(16000,samples)
 started=time.perf_counter();r.decode_stream(stream);elapsed=time.perf_counter()-started
 actual=stream.result.text;expected_norm=normalize(expected).split();actual_norm=normalize(actual).split()
 row={'verse':code,'audio_seconds':round(seconds,3),'decode_seconds':round(elapsed,3),'real_time_factor':round(elapsed/seconds,3),'expected':expected,'recognized':actual,'word_edit_distance':distance(expected_norm,actual_norm),'reference_words':len(expected_norm)}
 rows.append(row);print(json.dumps(row,ensure_ascii=False),flush=True)
report={'date':'2026-11-24','model':'TheGreatQuran/QuranKarim-SpeechToText-onnxModel','revision':'76eab42481554dfe2fd837596802af243482a894','runtime':'sherpa-onnx 2.0.3','platform':platform.platform(),'machine':platform.machine(),'threads':2,'model_bytes':(root/'qurankarim-fastconformer-mixed.onnx').stat().st_size,'load_seconds':round(load,3),'network_disabled_in_python':True,'fixtures':'Public Alafasy recordings from everyayah.com; not user recordings','limitations':['Desktop CPU only, not iPhone/Android measurements','Five clean professional recitation clips; not an accuracy benchmark for ordinary users','Non-streaming CTC model: complete-clip decode time does not measure live partial latency','No tajwid or pronunciation scores are inferred from transcription'],'results':rows}
args.output.write_text(json.dumps(report,ensure_ascii=False,indent=2));print('Saved',args.output,flush=True)
