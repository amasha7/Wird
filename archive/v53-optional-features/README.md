# Archived optional features (from published v53)

Prayer/location/solar widget, prayer and dhikr achievements, dhikr counter, and alternative speech engines are intentionally not loaded by the Quran-focused app. Their source, original HTML/service worker, tests, and SHA-256 manifest are retained here. Existing localStorage keys (wird-daily-prayers-v1, wird-tasbih-v1, prayer configuration and profile preferences) are not removed or reset.

The active recognizer is Quran-Lab Zipformer v3.1 INT8. speech-engine.js in the active app is capture lifecycle plumbing only; it downloads no model. The previous browser, keyboard dictation, live provider, Whisper Tiny and Whisper Base implementations are archived. The original app.js snapshot preserves their integration for a deliberate future restoration.

Quran daily completion dua and explicit reading confirmation were separated from tasbih.js into quran-daily.js so Quran goals continue to work. The home date now uses the device time zone and Intl Umm al-Qura calendar, independently of prayer/location services.

To restore a feature, bring back its assets and integration from this snapshot, restore its relevant HTML/script references, then update the service worker shell and run its archived tests with paths adjusted to the restored checkout. Do not automatically restore all old engines or overwrite current Quran progress.

The optional live-provider server source is also archived under server/. When restoring dhikr, restore its counter portion rather than duplicating quran-daily.js completion/reading handlers.
