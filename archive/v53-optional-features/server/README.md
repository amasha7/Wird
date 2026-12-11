# Experimental live dictation

The client option is OpenAI live transcription followed by Wird's independent Quran word matcher. It does not grade tajwid and never prompts the recognizer with the expected verse. Interim text is provisional; only final text advances saved progress.

## Activation status

The existing Site remains a static deployment. This API handler is prepared source, **not a deployed backend**. Selecting the new option currently reports that activation is required before requesting microphone access. Adding a secret alone does not activate it.

Deploy `live-dictation.mjs` in a server runtime providing Request, Response, fetch and AbortSignal.timeout, and route `/api/live-dictation/status` and `/api/live-dictation/token` on the same HTTPS origin to it, while preserving the existing static assets. Configure `OPENAI_API_KEY` through the approved OpenAI Developers secret workflow. Configure a separate random `WIRD_DICTATION_TEST_CODE`, shared only with the trusted tester. Neither belongs in source or public assets. The test code field is not an API-key field and is never persisted by the application.

The handler issues 30-second ephemeral credentials; the main API key never reaches the browser. This is a restricted preview architecture, not public anonymous production access. Its three requests/minute limiter is per process and not a durable spending cap. The client ends each connection after two minutes; ephemeral-token expiry does not enforce session duration. Before general release, add authenticated user sessions, durable per-user quotas, a provider budget, and server-enforced session termination.

## Verification

`node --test tests/live-dictation*.test.cjs` tests ordering, interim/final replacement, skip/hint rebasing, PCM conversion, access controls and sanitized failures with mocks. No paid live transcription or microphone accuracy test has run without an activated backend and credential. Test real Arabic ordinary reading and letter names (ألف لام ميم), plus interruptions and Safari on iPhone after activation. Accuracy is not guaranteed.
