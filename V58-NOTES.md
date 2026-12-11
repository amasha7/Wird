# v58 — content-sized menus and recognizable scopes

Dialogs now size to their contents instead of stretching between fixed insets. Long content scrolls within the viewport. Removed cloned navigation bars from modal tasks; the app retains its single main navigation bar.

Voice-test page boundaries now open a searchable index of all 604 pages. Entries show page number, surahs on that page, and the opening words. Added arbitrary multiple-surah selection, with selectable checkboxes and an explicit confirmation. Question planning remains restricted to the selected surahs and does not bridge unselected gaps.

Validation: 179 automated tests passed, including disjoint-surah scope boundaries. Browser checked short ayah-action dialog at approximately 344 px on a 767 px viewport with no internal navigation, all 604 indexed pages, searching and selecting page 604, selecting two surahs and preparing their test, and scrollable setup on a short landscape viewport.
