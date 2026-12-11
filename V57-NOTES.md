# v57 — continuous recitation review

- Landscape small text reflows across the screen at 23 px, below the medium setting; portrait page fitting is retained.
- Start anywhere opens a microphone locator before the reader. Once a verse is identified, the reader opens without restarting the capture stream. Stale ranges are cleared before localization.
- Voice tests continue automatically between segments, briefly show review marks, and present a single combined compact report at the end. Partial sessions are labeled and scored only on completed segments.
- Review rows show the location, expected word and recognized evidence, without per-word review decisions or action cards. Recognition uncertainty is preserved; this is not a tajweed assessment.
- Long dialogs use scrolling instead of menu pagination. The former pagination implementation and tests are archived outside the shipped app.

Validation: 177 automated tests passed. Browser checked landscape small text at full width, microphone locator before reader, three-segment automatic transitions using skip controls without voice capture, final combined report and scrollable index without pagers. Actual microphone matching on iPhone was not re-tested in this pass.
