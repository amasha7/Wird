# Application review — v60

Checked and adjusted:
- Learning guide and children's memorization now have clear entries inside Memorization.
- The Recitation hub offers a separately labeled experimental tajweed path.
- Previous memorization review uses only reached verses from saved genuine recitation sessions, including assisted positions; range endpoints do not make unattempted verses eligible. Manual records do not qualify. First-time users see an explanation rather than random unrelated questions.
- Existing custom scopes remain available from the review setup.
- Home hierarchy: primary recitation block, previous review and daily plan blocks, learning and knowledge-test shortcuts, then continue reading and compact progress.
- Content-sized modal layout and single app navigation are retained.
- V4 client is loaded only when the experimental path is requested. Existing V3 recitation is not silently migrated.

Verification:
- 29 fixture cases with provided heads, all published presets and status gates matched official vectors within unchanged tolerances.
- Live CPU SDK sample checks across four contexts passed 77 applicable cases, including planted errors and mutations. The additional Apple-bundled samples are not present in the web model's sample set.
- V4 public sample reached final output; SDK 4.0.2, model 4.0.0 verified, key accepted, calibration SHA 747b7b4cff040efbd46b2ef709f9344c35771b109a4ca1bee1e52b65a5bd991c.

Limits still visible to users:
- Beta requires one complete ayah read from start to stop, then explicit confirmation before feedback. It shows review evidence for validated strict phone/vowel checks only, without a made-up accuracy percentage.
- The duration-based madd table is not yet joined, so madd count, ghunna, tafkheem, qalqalah and shadda are not presented as correctness verdicts. Duration/gemination engine computations are covered by fixtures, but the learning UI does not enable those checks.
- Real microphone trials on the user's iPhone remain necessary; no ambient microphone was used in development.
- Newly added learning text is Arabic; full learning-content translations remain a follow-up.
- Verse audio and colour fonts need an initial online load. This is not an all-resources-offline distribution.

Useful next improvements: teacher-reviewed device examples for beta, a clearer offline-download status, and continued translation of learning content. Existing prayer/dhikr and original printed mushaf remain archived as requested; no account/groups or Braille feature has been claimed.
