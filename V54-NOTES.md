# Quran-focused home and one recitation engine

- Prayer/location widgets, prayer achievements, dhikr counter and their entry points are archived outside dist. Their original source and tests, source HTML, service-worker shell and integrity manifest are retained in archive/v53-optional-features.
- Browser-local prayer and dhikr data is not deleted. Prayer modules no longer load or request location/network data. Name and appearance setup still works without the location field.
- The only active/default recognizer is Quran-Lab Zipformer v3.1 INT8. The previous Whisper/keyboard/live-provider/browser integrations and optional server are archived. The active speech-engine.js is only shared capture cleanup, with no model loader. Old engine preferences migrate to local-quran.
- The current Quran model files and cache are unchanged. Actual base lifecycle tests now run against the real active base implementation; legacy-only tests are archived with the features they cover.
- Home foregrounds recitation, tests, memorization and daily Quran goals. Palette-aware colored glass cards replace the neutral white-heavy treatment. Resume Quran and real daily recitation/review/goal counters remain compact.
- Quran goal completion dua and explicit reading confirmation were extracted into quran-daily.js so these continue to work independently of the archived counter.
- Validation: active automated suite passes; browser checks cover light/dark palette changes, absent archived menu entries, sole engine option, and a real public Quran recording analyzed locally (112:1, four matched words).

- Removed reading confirmation from the Mushaf canvas; optional manual confirmation lives in display settings. Small Mushaf text fits the page width without height-driven shrinking.
