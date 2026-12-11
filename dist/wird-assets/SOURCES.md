# Sources

Mushaf SVG: https://github.com/batoulapps/quran-svg — MIT, Copyright (c) 2020 Batoul Apps. Converted from Quran Printing Complex Illustrator originals. Original page paths preserved.

Interactive word layouts: https://github.com/MohamadHajjRabee/quran-qcf4 — JSON data MIT, Copyright (c) 2026 Mohamad Hajj Rabee. QCF4 fonts are NOT redistributed here. They are loaded from the upstream CDN solely for Quranic rendering; see QCF4-LICENSE.md. Font calligraphy: Uthman Taha, King Fahd Quran Complex; font version Ahmad ElGharib.

Quran text and page/juz metadata retrieved from https://api.alquran.cloud/v1/quran/quran-uthmani on 2026-11-10. Text is preserved verbatim.

Recitation streaming: https://everyayah.com/data/recitations.js. Audio is streamed from EveryAyah, not bundled or re-licensed.

Speech following: optional Web Speech API, browser dependent, may use the browser provider's remote recognition service. Experimental text alignment only, not pronunciation or Tajweed assessment.


## Local experimental Quran ASR

Runtime: @huggingface/transformers 3.8.1 (Apache-2.0), loaded from jsDelivr.
Model: https://huggingface.co/Sharjeelbaig/whisper-tiny-ar-quran-onnx (Apache-2.0), ONNX conversion of https://huggingface.co/tarteel-ai/whisper-tiny-ar-quran. Weights are loaded at the user's request from Hugging Face. Audio is processed locally by a Web Worker; no audio upload is implemented. Recognition is experimental and is not Tajweed assessment.


## Complete-surah audio and teaching edition

MP3Quran catalogue: https://www.mp3quran.net/api/v3/reciters?language=ar (retrieved 2026-11-10). Full-surah URLs follow the exact server field and are streamed, not bundled. Added Nasser Al-Qatami (reciter/moshaf 86), Yasser Al-Dosari (92), and Minshawi's Al-Mushaf Al-Muallim (reciter 112, moshaf 114). EveryAyah verse recordings are used only for memorization. Yasser is not offered for ayah-based memorization because a verified verse source was not obtained.

Rights status: no recording-specific general commercial/redistribution license was established during this implementation. Availability through an API or download link is not represented as such a license. Obtain and document permissions covering the intended distribution/business use before a commercial release.

Opening-page presentation assets (opening-pages/001.svg and 002.svg) preserve the original Batoul Apps/MIT paths and decoration. Only blank printer margins are cropped through the SVG viewBox; no Quran text is generated or changed.

## Update: accessibility and teaching playback
Global text scale and first-run text-size preview. Children use EveryAyah segmented Husary_Muallim_128kbps and Minshawy_Teacher_128kbps tracks; ayah highlight remains on the same clip during teacher and recorded pupil recitation. No estimated per-word audio timings. Speech UI uses provisional results, not authoritative pronunciation grades. Live microphone accuracy has not been benchmarked on iOS/Android in this update.

## Printed page follow and restored matching (v10)
- Restored local speech engine and matching reference-window behavior from commit 4c36dafe6e3ad15b655cc05b9a2deb26f895ed5d. Removed the ordinary/recited profile selector. Reports remain separate from ASR.
- Printed page artwork and exact ayah polygons: Quran.ws / quran-ws/quran-svg, pinned CDN pages/v1.1.1/hafs-kfqc. Metadata and polygon layer CC BY 4.0. https://github.com/quran-ws/quran-svg ; https://quran.ws/docs/reference/licensing/ . Opening SVG viewBoxes are cropped only; the geometry uses that identical viewBox.
- Surah audio timing: MP3Quran API v3 ayat_timing. A timestamp dataset is used only if its folder_url exactly matches the audio source folder. No interpolated timings or speech-based estimated timings. Maher r1 has no matching timing entry in the fetched read list, so it plays without synchronized highlighting.

## v11: complete original artwork restored
All printed pages again use the untouched batoulapps/quran-svg/svg files converted from the Quran Printing Complex Illustrator originals, including full margins and opening ornament. The v10 mapped edition and cropped openings are no longer used or packaged. Foreign-edition polygons are disabled on original artwork. Horizontal swipe paging works in interactive, single-page and book views at 100%; at higher zoom, dragging pans the page instead.

## v12: reader-first, city prayer times, and original-page ayah actions
- Original batoulapps/quran-svg/svg artwork is unchanged. Ayah polygons from pinned Quran.ws pages/v1.1.1/hafs-kfqc were converted back to each original SVG coordinate system using its actual original and cropped page group matrices. All 604 transforms were fetched and verified by work/build-original-geometry.py; all 6,236 ayahs are covered and converted points remain within the full original viewBox. Geometry metadata CC BY 4.0: https://quran.ws/docs/reference/licensing/ .
- Prayer times: https://aladhan.com/prayer-times-api ; user-selected city/country/calculation method, with ISO8601 prayer timestamps and provider timezone. GPS is requested only on the explicit consent button, rounded to two decimals and sent to AlAdhan for calculation. City and date caches live on the device.
- Landscape reading auto-scroll has an explicit speed, end-of-page dwell, page advancement and pause on touch, portrait rotation, navigation, or hidden document. Audio follow uses the selected recording's exact ayah timestamps; scrolling within an ayah follows its elapsed fraction, not word-level pronunciation alignment. Missing timing disables automatic audio follow with a message.
- Children repeat whole segmented teacher/pupil clips; normal chapter listening still has no app repeat or added silence.
- The restored speech model and matching engine have not been replaced.


## v14 — multilingual interface and tafsir library
- Interface languages: Arabic, English, French, Turkish, Indonesian and Urdu. Interface dictionaries are bundled and run locally. Initial non-Arabic UI copy was machine-assisted, with core product terminology reviewed. No live UI translation service receives user content.
- Quran glyphs, original page artwork, search-result Quran quotations, example Quran verses, recitation transcripts and published tafsir bodies are excluded from interface translation.
- Published tafsirs: Al-Muyassar (existing local edition), Arabic Al-Saadi / Ibn Kathir, English Al-Mukhtasar / Ibn Kathir, French Al-Mukhtasar, Turkish Al-Mukhtasar / Ibn Kathir, Indonesian Al-Mukhtasar / Al-Saadi, Urdu Al-Saadi / Ibn Kathir.
- Delivery corpus and edition metadata: https://github.com/spa5k/tafsir_api (MIT API repository), including source attribution to QUL and Quran.com. Each selected edition links to its supplied original source in the app. Text is not generated or machine-translated by this app. New texts are requested per verse, with the same-edition raw GitHub fallback if the CDN fails; the existing Arabic Al-Muyassar remains bundled offline. Other texts need internet.
- Source IDs/attribution: QUL resources 308, 22, 266, 35, 259, 258, 306, 260, 503, 309; Urdu Ibn Kathir edition supplied via Quran.com.
- The prior two-page reader is archived under source archive/v13-book, outside published dist. Stored two-page preferences migrate to single original-page view.


## v18 — recitation assistance and ordinary reading
- Builds an in-memory diacritic-free word index from the bundled canonical Quran: 77,433 spoken words across all 6,236 ayahs. Fifteen sajdah ornament tokens formerly labelled `word` are now excluded from spoken alignment and remain visible as ornaments. The original Uthmanic text and printed SVGs are not edited.
- Ordinary mode uses the existing general Arabic browser speech service when available. Tartil mode retains the existing Quran ASR model. This release does not train a new acoustic model, and neither profile grades pronunciation, vowel marks or tajweed. Provider recognition accuracy requires testing on the user's actual device.
- Explicit hints reveal a single word and exclude it from automatic score credit even after rereading or self-review. Explicit skips advance the cursor without assuming correctness or a confirmed memory error; recognition mistakes can still be reviewed by the user. Actions are stored with the existing local recitation report.
- Audio following uses start-to-start ayah interpolation and an animation-frame easing loop; there is no borrow of unrelated recording timings. Floating motion controls fade and collapse after two seconds of inactivity, while playback/scrolling continues.


## Additional reciter streams (v26)

- MP3Quran API v3: https://mp3quran.net/api/v3/reciters?language=ar — full Hafs collections only.
- Sadaqat Ali: https://quranicaudio.com/quran/61 — full surah recordings.
- Muzammil Hasballah: https://way2quran.com/en/reciters/muzammil-hasballah — 42 explicitly available surahs.
- Streaming accessibility does not establish commercial redistribution rights. No recordings are bundled.
