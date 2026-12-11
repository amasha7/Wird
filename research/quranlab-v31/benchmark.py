"""Streaming phoneme smoke test. Offline CPU measurements, not mobile accuracy."""
import argparse, json, pathlib, socket, time
def no_network(*args, **kwargs):
    raise RuntimeError('Network disabled during inference')
socket.create_connection = no_network
socket.socket.connect = no_network
import numpy as np
import soundfile as sf
import sherpa_onnx

p = argparse.ArgumentParser()
p.add_argument('--model-dir', type=pathlib.Path, required=True)
p.add_argument('--audio-dir', type=pathlib.Path, required=True)
p.add_argument('--output', type=pathlib.Path, required=True)
a = p.parse_args()
refs = json.loads((a.model_dir / 'ordered_quran_phonemes.json').read_text())
assert len(refs) == 6236, 'Incomplete Quran phoneme reference'
started = time.perf_counter()
r = sherpa_onnx.OnlineRecognizer.from_zipformer2_ctc(
    tokens=str(a.model_dir / 'tokens.txt'),
    model=str(a.model_dir / 'zipformer_p_arabic_v3.1.int8.onnx'),
    num_threads=2, enable_endpoint_detection=False)
load_seconds = time.perf_counter() - started
results = []
for path in sorted(a.audio_dir.glob('*.mp3')):
    samples, sr = sf.read(path, dtype='float32')
    if samples.ndim > 1:
        samples = samples.mean(axis=1)
    seconds = len(samples) / sr
    if sr != 16000:
        samples = np.interp(np.arange(int(seconds*16000))/16000,
                            np.arange(len(samples))/sr, samples).astype('float32')
    stream = r.create_stream()
    partials = []
    start = time.perf_counter()
    for offset in range(0, len(samples), 7680):
        stream.accept_waveform(16000, samples[offset:offset+7680])
        while r.is_ready(stream):
            r.decode_stream(stream)
        text = r.get_result(stream)
        if text and (not partials or partials[-1]['phonemes'] != text):
            partials.append({'audio_seconds': round(min(offset+7680,len(samples))/16000, 2),
                             'phonemes': text})
    stream.accept_waveform(16000, np.zeros(16000, dtype='float32'))
    stream.input_finished()
    while r.is_ready(stream):
        r.decode_stream(stream)
    elapsed = time.perf_counter() - start
    key = str(int(path.stem[:3])) + ':' + str(int(path.stem[3:]))
    row = {'verse': key, 'audio_seconds': round(seconds,3),
           'decode_seconds': round(elapsed,3), 'real_time_factor': round(elapsed/seconds,3),
           'recognized_phonemes': r.get_result(stream),
           'reference_phonemes': refs[key]['aya_phoneme'], 'partials': partials}
    results.append(row)
    print(json.dumps({k:v for k,v in row.items() if k!='partials'},ensure_ascii=False),flush=True)
a.output.write_text(json.dumps({'model':'Quran-Lab Zipformer v3.1 INT8',
    'runtime':'sherpa-onnx', 'load_seconds':round(load_seconds,3),
    'network_disabled':True,'reference_verses':len(refs),
    'limitations':['Desktop CPU, not iPhone or Android','Clean professional recordings only',
                  'Phoneme output is not a word transcript or a tajweed grade'],
    'results':results},ensure_ascii=False,indent=2))
