# V63 — repair reader layout regression

The V62 display rule for the faint-text button had `!important` inside the highest-priority layer. It beat the existing unlayered `[hidden]` rule, so the button appeared in listening mode. Its full-width styling squeezed the reciter name into one-character lines, greatly increased the audio dock's height, and forced small-page fitting to shrink the Quran.

- Visibility styling now excludes hidden elements.
- Every reader-specific preview size and title rule is restricted to recitation mode.
- An explicit guard in the same priority layer hides the preview outside recitation and honors all component `hidden` flags.
- Restored the original compact listening title styling; recognition, fonts, canonical text and page fitting algorithms are unchanged.
- Removed duplicate reader preview overrides instead of adding more conflicting layout rules.

Browser verification: page 596, portrait 390×844, dark theme and small text in all 12 languages: preview display none, audio dock 99–118px, Quran font QCF4_Hafs_47, fitted scale ~0.754. Checked small/medium/large controls, transition from recitation preview back to reading (127px recitation dock to 97px listening dock), and landscape 844×390 (54px dock and 23px Quran font). Local QA screenshots and metrics are in work/v63-qa outside the shipped app. No microphone capture.
