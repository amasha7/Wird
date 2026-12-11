# v24: keep recitation review open

Selecting a self-review decision now updates only the report metrics and summary note; it no longer rebuilds the report body, disclosure, list or selects. Existing autosave behavior remains. The explicit final button reads Save review and close. Pagination keeps the review disclosure open.

Validation: regression test applies multiple decisions without querying or rebuilding the review list. Mobile viewport UI test selected correct/error/correct on three consecutive entries; both report dialog and review disclosure stayed open and all selections remained. The dialog then closed only after clicking its final button. The UI test used a manual demonstration, not microphone input.
