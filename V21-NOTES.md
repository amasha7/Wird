# v21: recitation ranges and local wird plans

Recitation sessions and reports are bounded to selected canonical ayahs. Partial sessions expose a resume action; finished scopes expose the next range or next full surah. Review details are collapsed to keep continuation controls reachable.

Plans support read, listen, memorize and recite, as recurring daily minutes or an ayah range distributed over completion days. Missed days carry forward. Completion is explicit and local-date based, with an undo action. Old minute goals remain intact. Multi-surah memorization days expose individual surah segments. Listening remains full-surah playback; range text describes the goal, not a falsely precise playback boundary.

Notifications in this static deployment are foreground-only. No Push subscription, background scheduler or server-side delivery exists. UI states this limitation. An explicit notification permission button is provided; no permission was granted during QA. Done today suppresses that goal's reminder for the date and closes its outstanding notification when supported. Next-day reminders remain eligible. Plans and completion history stay in browser local storage.

Validation: 98 automated tests passed, including range boundaries, next-scope progression, skipped dates, multi-surah allocation, explicit completion and daily reminder suppression. Mobile viewport QA created a local test plan, completed a day, selected Baqarah 5–10 and verified a partial report with resume at ayah 5. No live microphone or physical iPhone testing was performed.
