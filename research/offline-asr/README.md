# Local Quran ASR experiment — 24 November 2026

This is a measured desktop experiment, **not an offline feature shipped in the web app or a built mobile application**. The v48 web release changes recitation setup and report presentation only. Existing speech engines remain unchanged.

The candidate [QuranKarim FastConformer mixed ONNX](https://huggingface.co/TheGreatQuran/QuranKarim-SpeechToText-onnxModel) is pinned to revision `76eab42481554dfe2fd837596802af243482a894`. Model: 86,983,112 bytes, CC BY 4.0 as declared by the author, based on Mohammed's FastConformer Quran model and Tarteel AI's EveryAyah dataset. Runtime: [sherpa-onnx](https://github.com/k2-fsa/sherpa-onnx). The model author's accuracy figures have not been independently adopted here.

`desktop-results.json` records actual decoded output and timings for five public Alafasy recordings from EveryAyah: 2:1, 112:1, 78:1, 9:1 and 36:1. No user's microphone or recording was used. Audio and model files stay outside the repository and deployed archive. `fixtures.json` records source URLs, sizes and hashes. References come from the existing app's Quran word data, excluding separate basmala headers. Diacritics and alef variants are normalized for the reported word edit distances; transcription is not a tajwid score.

On this arm64 Mac, initialization took 0.34 seconds, complete-clip decode took approximately 0.074–0.291 seconds, and the recordings lasted 2.9–15.1 seconds. Four clips matched their normalized word references; the Naba clip repeated the end of يتساءلون. This tiny clean professional sample cannot establish ordinary-user accuracy. It does not measure microphone-to-highlight latency, phone speed or battery/memory cost.

`progressive-results.json` records 1–6 second prefixes. It exposes unstable early outputs for الم. This is a **non-streaming** CTC model, so fast full-clip decoding must not be mistaken for reliable live word emission. Do not reveal unheard Quran words based on these provisional completions.

## Reproduce

Create an isolated Python environment, install `requirements.txt`, then run:

```
python research/offline-asr/download.py --data /absolute/path/outside-checkout/asr-data
python research/offline-asr/benchmark.py --data /absolute/path/outside-checkout/asr-data --output research/offline-asr/desktop-results.json
python research/offline-asr/progressive.py --data /absolute/path/outside-checkout/asr-data --output research/offline-asr/progressive-results.json
```

The benchmark scripts make no HTTP requests and disable Python socket connections during decode. This establishes local inference for the measured files; it is not an airplane-mode test of the mobile app.

## Remaining mobile gate

Before replacing any working engine: integrate an on-device iOS/Android runtime with bundled model/token assets; test real microphone streaming, endpoint detection and stable partials; verify muqattaat, Tawbah, ordinary reading, mistakes, hints, skips and interruption recovery; measure cold start, memory and battery on actual phones; then test the installed app in airplane mode. Ensure ASR uncertainty remains separate from confirmed memory mistakes. Pronunciation and tajwid require separate validated acoustic scoring, not a percentage invented from text.

The current host has Command Line Tools but no full Xcode or iPhone SDK. No iOS binary was compiled, signed or installed. The existing static web deployment has not been relabeled as offline-ready.
