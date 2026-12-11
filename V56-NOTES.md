# v56

- Added a synchronized optional tajweed switch in the side display panel.
- Added actual last-seven-day reviewed-verse activity to the compact home layout.
- Motion types are now legible segmented buttons, with a properly sized speed panel.
- Scoped voice review opens a dedicated card-based test screen, not the Mushaf. Large cue, width-preserving hidden words, word progress, microphone/pause, hint, skip, and a reachable next-round action. Uses the same local Quran session and matching engine; no second ASR.
- Beginning a test opens its screen. Microphone capture starts only when the centered microphone is pressed. Hidden words remain inaccessible until revealed. Leaving through navigation discards the unfinished capture; underlying main content is inert while testing.
- Acoustic evidence uses exact, unambiguous sound-to-word entries from the existing Quran phoneme corpus when available (no expected-word bias). Other short sounds are converted to ordinary Arabic and labeled approximate. Shared or unclear long spans are explicitly unresolved, never printed as a fabricated heard word. Original evidence stays unchanged in the report data.
- UI checked on phone width: side controls, home chart, dedicated test stage, assistance, skipped-round report and next-round navigation. No ambient microphone capture was used for UI QA.
