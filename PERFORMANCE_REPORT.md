# Performance report — scoped visibility fix

Production Next.js webpack build. Cloud Linux, Chromium 156.0.8078.79 headless, 1440×900, DPR 1, full graphics mode, loopback network with no throttling. Browser cache starts cold in sample 0, then warm for samples 1–2; local server is already running. No emulation of Ryzen 3, Vega 3 or 8 GB RAM. No real-device performance certification.

## Before / after evidence

| Metric | Baseline samples | Final samples |
| --- | --- | --- |
| Offscreen canvas draw calls / 2 seconds | [52, 39, 42] | [0, 0, 0] |
| Visible canvas draw calls / 2 seconds | [40, 30, 35] | [41, 38, 40] |
| Lab LCP | [1404, 572, 544] | [1332, 700, 436] |
| CLS | [0, 0, 0] | [0, 0, 0] |
| Encoded resource body bytes | [217520, 217522, 217518] | [218289, 218288, 218287] |

The targeted result is zero repeated canvas draws while the actual canvas is outside the viewport (all three final samples). Previously 39–52 draws occurred during each 2-second offscreen interval. Visible rendering continues and geometry is unchanged. This does not mean the entire application has zero background work.

Cold-sample LCP changed from 1404 ms to 1332 ms; warm values vary, including one slower final sample. No statistically significant load-speed improvement is claimed. CLS was 0 for these three lab samples. Initial long task was 294 ms before and 323 ms after; visible rendering remains below the 60 FPS target on this Cloud setup. The fix addresses wasted offscreen work, not all main-thread bottlenecks. Total observed encoded resource bodies increased about 769 bytes (roughly 0.35%). These are Resource Timing body bytes, not a complete compressed transfer/headers/CDN measurement.

## Reproduction

1. `npm run build -- --webpack`, then use one production server on port 3100.
2. `python tests/performance.py performance-after` with Chromium installed at `/usr/bin/chromium` and Python Playwright available.
3. The script instruments Canvas2D clearRect, observes lab LCP/CLS/long tasks, measures two visible seconds, scrolls fully past the canvas, then measures two offscreen seconds. It repeats in the same context three times.
4. `python tests/render-lifecycle.py` checks offscreen recovery, dynamic reduced-motion changes, a simulated visibility event and the existing lite mode.

Raw evidence: docs/performance-before.json and docs/performance-after.json. Screenshots in the same directory. Browser screenshots were visually reviewed; the original portfolio/globe source was not modified.

## Targets and pending measurements

Field p75 LCP ≤2.5 s, INP ≤200 ms and CLS ≤0.1 remain targets, not measured field outcomes. No valid field INP, p95 frame-time trace, retained-heap profiling, WebGL context-loss exercise, AI first-token timing, physical speech latency or Vega 3 result was collected. A 60 FPS target (or sustained 30 FPS fallback on constrained hardware) is not yet demonstrated. Next performance batch should profile visible canvas paint cost under controlled load, establish a frame-time distribution and then implement adaptive DPR with measured thresholds/cooldowns. Do not invent those thresholds from these draw counts.
