# v60 — learning, previous review and calibrated tajweed beta

- Memorization now contains the tajweed learning guide and children's repeat-along mode.
- Recitation includes a clearly labeled V4 experimental single-ayah path. It shows validated strict phonetic/vowel evidence after a complete take; no greedy-text verdict, arbitrary percentage or unsupported claim of full tajweed assessment. Existing V3 recitation remains separate.
- Reworked home blocks prioritize recitation, previous review and daily plans, followed by learning, tests, resume and progress. Mixed tinted and plain glass surfaces keep the app palette.
- “راجع حفظك السابق” defaults to only previously reached saved recitation verses; the endpoint of a previous range never makes future unattempted verses eligible. Custom scopes remain available.

Validation: 211 automated tests passed, including 29 official head-bearing vector cases with all presets/status gates. Live CPU SDK checks passed 77 applicable reference cases in four contexts. The beta's actual capture-to-worker-to-report path passed a public clean sample (no enabled-check flags) and a public planted-error sample (two evidenced review positions). No ambient microphone capture. Browser checked home, learning entry, children's entry, previous-review first-use state and beta UI.

Key configuration: origin-bound public Web client keys remain in ignored local configuration and are emitted into the ignored static build artifact by tools/build-quranlab-config.py. No key or setup token is committed. Official Web SDK 4.0.2 loads on demand. V4.0.0/calibration 747b7b4cff040efbd46b2ef709f9344c35771b109a4ca1bee1e52b65a5bd991c is the verified grading build; an unverified future model is not silently graded.

Limitations and review: APP-AUDIT-V60.md. Madd counts, ghunna, tafkheem, shadda and qalqalah verdicts are not enabled. Real iPhone microphone validation and new learning-text translations remain outstanding. Beta does not add its evidence to memorization mastery or daily-goal achievements.
