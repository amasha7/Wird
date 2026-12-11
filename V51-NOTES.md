# Wird v51 — recitation and memorization spaces

- Bottom recitation and memorization actions open full-page hubs. The middle Mushaf action remains unchanged. Internal range/session actions still open the interactive Mushaf, with the selected surah correctly applied.
- Recitation: explicit range, automatic location, finish a prompted verse, next verse aloud, random verse, and voice review from actual review history. A report offers another voice challenge.
- Written tests: mixed daily quiz, next/previous verse, missing word, ordering, real page openings and similar ayahs. Selected types start directly; in-progress tests survive switching types and reloads.
- Memorization: listen → repeat → recite actions for a small selected range; saved next training position; reader repeat tools; self-review flashcards; daily goals.
- Progress: seven-day chart, latest word-evidence map by surah, actual voice-session count, history and review queue. Self-typed trials never count as voice; hints and uncertainty never imply mastery.
- Home foregrounds continuing the Quran, daily test, recitation, memorization, daily goals, and review queue. Existing prayer and achievement widgets are retained.
- Reports show colored verse review and issue review expanded by default. Actual acoustic evidence is visible on issue rows when available. This is a phoneme recognizer: evidence is labelled as acoustic symbols, not invented ordinary word dictation. Calibrated letter/vowel/tajweed grades are not claimed.
- All voice processing continues to use the existing local Quran-Lab engine; this release adds no server dependency and no model download. The model still requires its initial download to work offline.
- Shared theme variables, frosted panels and scale-aware typography; Quran content protected from UI translation.

## Continuous recovery after unclear words

- Default on-device recognizer resumes from two distinctive, actually heard later words after up to four doubtful words. A long final word can anchor a single gap. No timer advances or credits unheard words.
- Omitted words retain an empty evidence record and a clear “no recognized pronunciation” explanation. Misrecognized spans retain the real acoustic symbols. Multi-word gaps are labelled as a shared span, not invented per-word dictation.
- Alternative text recognition resumes with two heard following words and retains actual wrong transcript words. Repeated prefixes cannot jump to later duplicate passages.
- No audio capture reset or microphone stop is added by recovery. Uncertainty remains visible in the report and reduces confirmed word matching.
