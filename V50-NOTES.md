# v50 — integrated on-device recitation and memorization practice

## Recitation

- Quran-Lab Zipformer v3.1 is the initial/default engine, including a one-time
  migration for existing installations. An explicitly selected alternative is
  retained after that migration.
- The streaming engine now drives the interactive Mushaf, selected ayah ranges,
  page following, saved reports, report review and next-range continuation.
- Output is matched as acoustic symbols, not converted to a fabricated canonical
  transcript and fed to the text recognizer. Short vowels and elongation variants
  are normalized for word following; this is not a tajweed assessment.
- Help reveals only the first written letter. It does not advance the cursor and
  retains the assistance deduction. Skip reveals one whole word, marks it skipped,
  and resets the recognizer generation without disconnecting the microphone.
- One captured frame is retained in memory during a skip to reduce clipping the
  onset of the following word. It is cleared on stop and never uploaded.
- Ambiguous words can recover after two actually heard following words. A doubtful
  word is recorded for review instead of silently credited as correct.
- Optional start-anywhere retrieval waits for distinguishing acoustic context,
  including context across short opening ayahs. Explicit ranges take precedence.
- An optional basmala before another surah does not shift its ayah numbering.
  Al-Fatihah retains its basmala as ayah 1; At-Tawbah has no inserted basmala.
- A versioned worker URL and protocol handshake prevent an old cached worker from
  leaving a new session or recording analysis waiting indefinitely.

## Practice

- A daily quiz of up to 15 distinct questions within the chosen scope: next ayah,
  ordering consecutive ayahs, actual page openings and similar openings.
- Verse text comes from the existing page-word data. Page-opening options retain
  their actual page fragment. Similar-opening questions name the exact target
  surah and ayah to avoid accepting several legitimate continuations ambiguously.
- Answers explain the correct source, and ordering questions support selection,
  deselection, visible numbering, checking and correcting.
- Active quizzes resume after leaving or reloading. Quiz results, local-day review
  streaks, badges and progress are stored on this browser/device.
- Review combines missed quiz answers with unresolved recitation positions and
  distinguishes recognition uncertainty, assistance and user-confirmed mistakes.
- A focused practice view can open the selected ayah for recitation or record an
  explicitly labelled self-review without pretending it was voice recognition.
- The report can show colored words in their ayahs, filter review/help positions,
  show available phonetic evidence and open targeted ayah practice.
- The new dialog uses the existing app colors, text scale, frosted surfaces and
  shared appearance controls, including dark mode.

## Validation and limits

- 192 automated tests pass, including the existing regressions and new acoustic
  prefix, auto-location, cache-protocol, microphone lifecycle, assistance, quiz
  correctness, state/review and local-day streak cases.
- The browser decoded an actual public Alafasy recording of Al-Ikhlas 112:1 from
  the integrated engine and produced the real four-word report and next-range
  action. No microphone or personal recording was used for this QA.
- The main app was reloaded with the local HTTP file server stopped and decoded
  the same recording from its cached shell/model, producing the four-word report.
- Browser QA verified first-letter-only help, full-word skipping, correct quiz
  feedback, ordering, page openings, similar openings, saved continuation, focused
  review, phone-width layout and dark-mode shared controls.
- Five clean professional recordings remain the limited acoustic smoke test,
  not a claim of 100% accuracy or a representative ordinary-speaker benchmark.
- Pronunciation and tajweed correctness percentages are intentionally not
  fabricated from CTC agreement. Phonetic evidence is for review, not a religious
  ruling or a calibrated pronunciation diagnosis.
- The original independent experiment remains at `/quranlab/`; the new default is
  the application's normal recitation flow.

The root service worker also caches the main shell and fetched reference JSON.
The model uses the same verified cached parts as v49. Audio stays on device.
