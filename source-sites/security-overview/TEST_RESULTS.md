# Current batch verification

- `npm run lint`: PASS (TypeScript noEmit; repository has no separate ESLint command).
- `npm run build -- --webpack`: PASS, 12 generated routes including /voice. Webpack compilation 6.1s and TypeScript phase 4.2s in the final reported run; these are phase timings, not complete wall-clock build duration.
- `node --experimental-strip-types tests/voice-engine.test.mjs`: PASS, 7 tests. Evidence docs/voice-unit-details.tap. The `--test` runner summary reports the containing test file; direct execution provides individual test names.
- `python tests/voice-browser.py`: PASS, 11 browser assertions, HTTP 200, no page exceptions. Browser fake microphone only. Includes no automatic capture, scoped mic header, start, pause, resume, release, repeated cycles, navigation cleanup, 390px layout, reduced motion, denied permission. Evidence docs/voice-browser-results.json.
- Original run caught delayed microphone release on the assistant link while navigation loaded. Added explicit stop on that navigation action; affected browser suite rerun and passed.
- `python tests/performance.py performance-before` and `performance-after`: completed, three samples per build. See PERFORMANCE_REPORT.md for actual values and limitations.
- Render lifecycle regression: PASS, 8 checks. See docs/render-lifecycle-results.json.

Not run: real microphones, Windows/Vega hardware, Firefox/Safari, field RUM, provider connectivity, authenticated Supabase writes, full security penetration testing, whole-roadmap verification. These are not counted as passes.
