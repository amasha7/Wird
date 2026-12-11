# v22: opening-letter ASR experiment

Added an optional on-device Mustanad/whisper-base-ar-quran-onnx (Tarteel whisper-base conversion), q8/WASM only, alongside the existing tiny Quran model and browser service. This is an experiment, not a claim of higher Quran accuracy. Download size is approximately 106 MB per model card. No ElevenLabs or OpenAI credentials were available; no cloud provider was integrated and no personal audio was sent anywhere.

Actual audio experiment: ten complete public EveryAyah clips (Husary and Alafasy; 2:1, 19:1, 42:2, 36:1, 68:1). Both models matched all ten after diacritic normalization. Mean inference on the development Mac: tiny 0.97 s, base 1.99 s; these are not phone timings. The same five Husary clips were also cut at four seconds. Tiny 2:1 then produced “الر تعرقون”; base produced “الم”. Both could predict the whole canonical opening from an incomplete clip. Full results are in tests/asr-opening-benchmark.json. No expected-text prompt was supplied.

Live fixes: known Quran opening positions recognize letter names and joined names, retain progress across final ASR segments, and can accumulate canonical letter fragments. The original Mushaf text is never changed. Unfinished opening predictions from interim results are kept pending. For local capture, a known opening is no longer forcibly finalized at 4 seconds; its maximum is 18 seconds, still ending on a detected pause. These controls reduce premature segmentation but cannot prove that an acoustic model did not hallucinate a final result. Tajweed and makharij are not graded.

Benchmark harness uses Transformers.js 3.8.1 with a test-only explicit WebAssembly backend in Node and official onnxruntime-web files. Production uses the standard unmodified browser runtime. Weights and recordings are outside dist and are not bundled in the deployment.

Sources: https://huggingface.co/Mustanad/whisper-base-ar-quran-onnx and https://everyayah.com/data/ .
