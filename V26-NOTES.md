# v26 — One visual language, simpler daily practice

Shared palette-derived surfaces, borders, focus states and controls across index, search, settings, tafsir, goals, reports and reader tools. A compact single reader header and a lightly tinted glass navigation rail preserve reading space. The centre Mushaf button is modestly lifted. Home shortcuts removed; statistics moved to the bottom. Compact portrait layout fits home content without scrolling on the reviewed mobile viewport.

Memorization has its own floating controls for repetition, repeat pause, previous/next verse, range, optional hiding, and finishing the recitation turn. Full Mushaf is shown by default. Starting playback or approving speech capture closes sheets.

Quick side controls expose global font size and page zoom. Tapping the reciter name opens a dedicated picker.

Daily wirds can use pages, quarter hizbs, half hizbs, hizbs, juz or surahs, with a named-surah/ayah starting point or the last reading position. Boundaries use the bundled Quran metadata (604 pages, 240 quarters, 60 hizbs, 30 juz). Missed days do not advance the plan. Legacy minute/range goals remain editable. Reminders are still foreground-only.

First-run setup collects an optional device-local name, palette, font size and optional approximate geolocation for AlAdhan. No new server account. Geolocation uses the browser permission after setup action, with manual-city fallback. A decorative solar/lunar arc uses local sunrise/sunset/Fajr times; it is not an astronomical moon-position calculation.

Added ten streaming reciters: Ahmad Al-Ajmi, Idrees Abkar, Khalid Al-Jalil, Saud Al-Shuraim, Fares Abbad, Muhammad Ayyub, Bandar Baleela, Raad Al-Kurdi, Sadaqat Ali, Muzammil Hasballah. First nine have full chapter collections; Muzammil explicitly exposes 42 published surahs. Unsupported chapters cannot silently fall back to another reader. No unverified worldwide popularity ranking. Additional Turkish recordings were researched but not added without a suitable verified streaming source. Rights are not asserted; audio is streamed from sources, not bundled.

No changes to ASR engine or original Madinah artwork. ElevenLabs remains blocked by the account quota described in the previous test.

Final review: repaired a detached-node regression in the shortened recitation sheet and verified the actual button opens it, then reaches microphone consent without leaving the settings sheet open. No user microphone was recorded. Search uses a centred real input with the menu on the right followed by the chapter name. The reader menu is compact; search/index are above mode choices and display/zoom are grouped. Tafsir is now a non-modal, glass-styled bottom widget. The 114-test suite passes; browser review additionally covered daily-portion creation from Al-Kahf, direct reading launch, deletion of the test plan, the ten new reader entries, available-surah filtering, home without scroll, and the solar arc. Native iPhone hardware was not available for QA.
