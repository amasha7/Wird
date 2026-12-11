# v23: reader menu, session dock and word placeholders

Reader tools now use a two-column mode chooser, a separate compact children row and grouped navigation/display actions. The active mode is indicated. Existing appearance and language controls remain available.

A reader-only floating dock replaces the duplicated bottom navigation while listening, memorizing, teaching or reciting. Reading-only retains the existing simple bar. The dock reserves its measured height via ResizeObserver to avoid covering the last line. Landscape arranges the header and transport horizontally. Recitation exposes range, hint, microphone, skip and report. Audio exposes previous/next ayah, 15-second seek, play/pause and seek bar; its title opens compact reciter/speed settings. Memorization also exposes its current range. All controls delegate to the existing session functions. No recitation model or matching rules were changed.

Continuous listening ayah navigation uses timestamps from the exact loaded recording. Unsupported editions disable the ayah navigation buttons and explain the limitation in settings. A new source-bound seekAyah helper refuses missing timestamps, different recordings and unready media.

Restored the user's requested masked word segmentation: the original typeset word remains transparent, with one neutral placeholder over its real width. Recognized/hinted words replace their own placeholder. Surah headings, basmala, ayah numbers, Quran content and word order are unchanged.

QA: mobile 390x844 and landscape 844x390, light/dark, no horizontal overflow. Checked mode switching, hint delegation, range change from dock to Baqarah 1–5, visible placeholders with varying original widths and transparent glyph ink, and landscape dock height approximately 85–88 pixels. Screenshots saved outside dist. No microphone capture or real iPhone hardware testing was performed.
