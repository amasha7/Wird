# Wird Mobile

A mobile-first Arabic Quran reader with word search, Al-Muyassar tafsir, audio reciters, repeat-after-reciter practice, bookmarks and experimental on-device recitation following.

No build is required. Serve dist over HTTP for local preview or HTTPS for phone microphone access and install-to-home-screen support.

The 604 interactive layouts, Quran text and 6236 tafsir entries are bundled. QCF4 fonts, original SVG pages, reciter audio and the optional ASR model load from the credited upstream sources. No microphone audio is uploaded by the local engine.

Approximate matching is explicitly an ASR navigation aid, not verification of Quran pronunciation, memorization or Tajweed. The exact Quran text is never changed.

Validation: node --test tests/matching.test.cjs. Browser checks cover phone viewport fit, Quran keyword search, tafsir navigation and tool sheets. Native iOS/Android microphone behavior requires device testing.
