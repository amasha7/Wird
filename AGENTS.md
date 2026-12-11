## Quran Lab SDK

The V4 experimental path uses the official Web SDK 4.0.2 and a locally configured origin-bound client key. Never commit `.local-quranlab/` or generated `dist/wird-assets/quranlab-config.js`. Run `python3 tools/build-quranlab-config.py development` for local preview and `production` immediately before packaging. Model files must stay inside the SDK's supported storage; do not extract or re-host them.

Official setup guidance: `.agents/skills/quranlab-sdk/SKILL.md` (3.1.33), https://sdk.quranlab.ai/skills/quranlab-sdk/SKILL.md. Check https://api.quranlab.ai/v1/sdk/latest before SDK changes. Preserve existing user-authorized V3 word matching unless the user requests migration.

Any V4 pronunciation judgement must use the calibrated whole-take feedback computation in `dist/wird-assets/feedback/engine.js`, conform to https://sdk.quranlab.ai/docs/engine, and pass official fixture and live vectors for the loaded calibration. Greedy recognition is not a correctness verdict. No arbitrary thresholds, live-chunk verdicts, or LLM grading. Default to strict validated checks; no claim of full tajweed assessment.

Read `APP-AUDIT-V60.md` for verified checks and remaining limits. Do not enable madd-count or shadda assessments without the reference metadata join; never grade ghunna or tafkheem without validated calibration support.
