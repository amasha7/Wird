# Quran-Lab v3.1 experiment

v50 integrates this model as the normal default recitation engine. See
[`V50-NOTES.md`](../../V50-NOTES.md) for the main-app implementation and validation.
The isolated experiment described below is retained for comparison.

The owner supplied the three model/reference files after their Hugging Face access
was accepted and they approved NPL-1.3. No account token is shipped.

Model SHA256: `31755836528da336a6192121cd7bc82cb41752dddb65566fd000b89c8686da6b`.
This is byte-identical to the model inspected in Misbar Android 1.0.6. This does
not establish which model the current iOS release uses.

## Product scope

`dist/quranlab/` is an isolated, Arabic experiment reached from the recitation
start sheet. It handles one chosen ayah at a time and exposes the actual phonetic
output. It does not modify the established recitation matcher, assign scores,
diagnose tajweed, or award memorization achievements. The microphone is requested
only after the user clicks Start. Microphone audio is processed in a dedicated
worker; only static model assets are fetched. Help reveals the next reference
span; Next resets the acoustic stream for the following ayah.

The supplied phonetic reference merges words at some connected-pronunciation
boundaries. `group_reference.py` partitions the unchanged written text into
display groups using monotonic edit alignment, preserving every written word.
These are experimental groups, not authoritative word timestamps. Connected
words may appear together only once their phonetic group has been heard. Alif Lam
Mim and Ya Sin have explicit display segmentation. No hidden word is revealed
from silence or by filling in a language-model prediction.

## Runtime and hosting

Official sherpa-onnx v1.12.20 WebAssembly SIMD runtime; single thread. The generated
preload for the example's unrelated English model was removed from its JS loader;
the WASM binary is unchanged. Nine 8 MiB-or-smaller model parts avoid static-host
per-file limits. SHA256 of each part is checked before constructing the model.
The runtime uses 16 kHz, 80-feature Kaldi fbank through sherpa-onnx.

Model parts are cached through Cache Storage. The service worker caches the
experiment shell only, within `/quranlab/`. First use needs about 90 MB of
downloads. Storage persistence and resource limits on a physical iPhone remain
device/browser dependent.

## Validation

`desktop-results.json`: five public professional-reciter clips, Python network
connections disabled during inference. Initial model load 0.601 seconds; full-clip
decoding 0.065–0.310 seconds on the development computer. These are **not mobile
latency or ordinary-speaker accuracy measurements**.

The local browser loaded the actual WASM model and decoded uploaded public audio:
Al-Baqarah 2:1 revealed Alif/Lam/Mim; At-Tawbah 9:1 decoded without a basmala prefix.
The experiment was then reloaded with the local HTTP server stopped. Its cached
shell and cached model loaded successfully and decoded Alif/Lam/Mim again,
revealing 3/3 spans. This tests offline operation in the development browser, not
Safari storage persistence on a physical iPhone.

Conservative prefix regression tests cover silence, incomplete words, unrelated
speech, and letter names. Microphone capture on physical iPhone Safari has not
yet been verified.

Sources:
- https://huggingface.co/Quran-Lab/zipformer_p-arabic-v3
- https://github.com/k2-fsa/sherpa-onnx/releases/tag/v1.12.20

Full model and runtime licenses ship beside the experiment.
