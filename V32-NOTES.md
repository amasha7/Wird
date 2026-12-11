# v32 — timing, reflection and interactive-only Quran

## Timing
- canSeek resolves the same catalog timing ID as the loader, enabling the additional MP3Quran readers.
- Exact catalog servers matched to provider moshaf IDs. Complete zero-based tables are normalized only when their full set is 0..N-1; no Bismillah-based time or verse guess.
- Real Tawbah fixtures for 18 readers: 17 complete; Maher has no timing table. Tests check first, second and final verse plus missing Bismillah in the actual page data. Recorded tables checked 2026-11-19. Earlier 90-table structural audit is retained too.
- Reject incomplete/nonfinite tables or a substantial mismatch against loaded media duration. Do not stretch timestamps or borrow another reader. Sources without supported tables remain listenable, with an explicit dock message.
- Structural checks do not certify every word or recording by human listening.

## Study
- Tadabbur action opens a nonmodal glass study widget using the existing published tafsir/translation selected for the language.
- Three general reflection questions; no generated verse-specific interpretation. Personal notes are per verse, local only, and clearly labelled as personal reflections.

## Reader
- Printed/book readers archived under archive/printed-reader-v31, outside dist. Active layout is always interactive text. No official page image is requested; a Unicode interactive fallback preserves words if a glyph font fails.
- Page/juz/hizb metadata, data-derived margin quarter markers and restrained surah headings. Quran words are not modified by metadata markers.

## Validation
126 tests passed. Browser QA covers Tawbah rendering, mobile widget, reflection notes per verse and restored source selection. No native iPhone microphone test or full human auditory audit is claimed.
