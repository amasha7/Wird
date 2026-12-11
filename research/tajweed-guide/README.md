# Tajweed guide and V4 activation preparation

The shipped learning section provides 12 concise lessons, canonical Quran examples with the same QCF V4 COLRv1 font already used by the reader, original Ayman Sowaid verse audio streamed from EveryAyah, and a separate knowledge quiz. A lesson review check and a quiz result are learning records, never pronunciation grades. No voice synthesis or cloned teacher voice. Audio is not bundled; online first play required.

Sources checked 2026-11-26:
- https://everyayah.com/recitations_ayat.html — Ayman Sowaid 64 kbps, per-ayah original recordings.
- https://www.youtube.com/watch?v=twFhGyLAKIM — official Dr. Ayman Swaid channel, mechanism of ikhfa.
- https://www.youtube.com/watch?v=gyrtmirqn_M — official Dr. Ayman Swaid channel, illustrated tajweed lesson 24, meem rules.
- https://www.youtube.com/@Dr.AymanSwaid/playlists — official full courses. External links retain source attribution; no lecture audio extracted/rehosted.
- https://www.islamweb.net/ar/library/content/230/30/ — Ibn al-Jazari, al-Tamhid, noon/tanween and lengthening chapter.
- https://api-docs.quran.foundation/docs/tutorials/fonts/font-rendering/ — same QCF V4 glyph and page font rendering as current reader. Guide focuses words with an outline; it does not assign guessed colours.

## V4, account step required

User authorized preparing activation. Current app remains on its working v3.1 recitation engine. V4 must not replace it until access and feedback validation are complete.

Official web SDK: https://sdk.quranlab.ai/docs/quickstart/web
Loader: https://web.quranlab.ai/4/loader.js, fallback https://web2.quranlab.ai/4/loader.js
Origin for the production web key: https://wird-quran-mobile.bladedpistachio8.chatgpt.site
A web key is public by design and origin restricted. A development key is required for http://localhost. Do not use a desktop or unrestricted private credential in web code.

Portal: https://sdk.quranlab.ai/ — owner signs in with Hugging Face and personally accepts license/access terms. No credentials should be sent in chat. Obtain the web setup prompt through authenticated portal after owner returns control.

## Mandatory feedback computation before voice grading

https://sdk.quranlab.ai/docs/feedback
https://sdk.quranlab.ai/docs/engine
https://sdk.quranlab.ai/docs/reference

The SDK emits phonemes/heads, not correctness. Use whole-take log_probs and inter1_log_probs, full-sequence CTC LLR alternative computations with the model's own fusion/calibration, strict preset by default. Read expected units through model.reference. Join rule metadata from quran-tajweed-phonetics to units, taking stop/connected context into account. Prove engine against published vectors matching the calibration SHA, not an unrelated release. No flag if missing calibration or reference, wrong riwaya, insufficient/ambiguous evidence, or a class is off.

As of the checked documentation: gemination off; qalqalah experimental; ghunna and tafkheem lack validated thresholds. Do not grade those as correct/incorrect just by recognized text. Only expose experimental checks as explicit choices with calibrated status. Confirm actual loaded statuses rather than copying this note into thresholds.

Initial audio/model test can use model.sampleClips (no ambient microphone capture). Then genuine device trials with a teacher-reviewed set of correct/incorrect takes are needed before a full tajweed verdict is offered. No LLM/text-diff shortcut, arbitrary duration thresholds, made-up percentages, or broad claim that every rule is assessed.
