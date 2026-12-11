# Tajweed display

Font source and palette documentation: https://api-docs.quran.foundation/docs/tutorials/fonts/font-rendering/
Word data: https://api.qurancdn.com/api/qdc/verses/by_chapter/{chapter}?words=true&word_fields=code_v2,text_uthmani&per_page=300

Fetched 114 chapters / 6236 verses, 2026-11-25. The production map contains only glyph and font-page pairs, not another Quran text. Mapping is aligned per verse to existing canonical interactive word positions. Eight words in four verses have combined glyphs in the source; those retain the original uncolored font rather than merging or shifting interactive words (2:181, 8:6, 13:37, 37:130). Sajdah/ayah ornaments and surah headings retain the existing font.

Fonts load per visited font page and are cached separately on the device. No bulk font download. Color fonts are not applied in hidden-word recitation/memorization modes, because embedded font colors must never reveal masked text.
