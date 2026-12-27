# CYVORA — MANDATORY WEBSITE-WIDE PERFORMANCE SPECIFICATION

## 1. Objective

Make every critical CYVORA workflow fast, smooth and responsive on the
primary test device: Windows 11, Google Chrome, AMD Ryzen 3 3200 series,
Radeon Vega 3 integrated graphics and 8 GB RAM.

Apply this specification to the homepage, original 3D globe, navigation,
Cybersecurity Hub, Atlas, Live Monitor, AI Hub, Voice Assistant, charts,
search, file previews, reports and mobile layouts.

Preserve the original homepage composition, typography, globe geometry,
branding and working features. Preserve the premium Liquid Glass and
3D motion experience through adaptive rendering and effects.

## 2. Establish a reproducible baseline

Audit the existing implementation and identify the slowest user journeys.
Use a production build and record browser version, device, viewport,
graphics mode, network conditions and cold or warm cache state.
Reuse existing project scripts and inspect active services before
starting another server.

Measure first load, route changes, scroll, menu interaction, globe drag
and zoom, chart filtering, live-stream reconnect, AI text streaming,
voice start and stop, and repeated workspace switching.

Record LCP, INP where valid, CLS, frame-time percentiles, main-thread long
tasks, initial compressed transfer size, and memory after repeated use.
Measure AI first-token and voice response latency independently of UI lag.
Use Chrome traces to identify whether JavaScript, rendering, GPU load,
network delay or provider response time is causing each bottleneck.

## 3. Set measurable acceptance targets

- Target field p75 LCP ≤ 2.5 s, INP ≤ 200 ms and CLS ≤ 0.1 when enough
  field data exists. Report lab results separately with the test setup.
- Aim for consistent 60 FPS during active 3D interaction where hardware
  allows it. On Vega 3, use adaptive quality to target a stable 30 FPS
  when 60 FPS cannot be sustained. Check p95 frame time and visible stutter
  alongside average FPS.
- Keep navigation, scrolling and controls responsive while AI streams,
  telemetry updates, charts render or a file is being processed.
- Verify that repeated route changes and start/stop cycles do not cause
  sustained growth in active workers, connections, microphone tracks,
  listeners, animation loops or retained scene resources.
- Set route-specific budgets for initial JavaScript transfer, heavy assets
  and long tasks from the measured baseline. Flag regressions in existing
  CI tooling when available.
- Treat these as targets. Report actual results and hardware limitations.

## 4. Optimize loading and interaction

Split by route and lazy-load heavy PDFs, editors, charts and secondary
3D workspaces when needed. Keep the homepage shell and primary controls
usable during loading. Prefetch only work likely to help the next
interaction, with network and device constraints in mind.

Use appropriately sized images and fonts. Reserve space for asynchronous
content to prevent layout shifts. Review shared chunks and duplicate
dependencies. Measure the files a visitor actually downloads on the
first load.

Profile React updates before adding memoization. Scope frequently
changing state, batch updates, virtualize large tables and move expensive
parsing or aggregation off the main thread where profiling justifies it.
Investigate the Vite worker build bottleneck separately and retain timing
warnings until the underlying issue is resolved.

## 5. Tune premium 3D and Liquid Glass

Audit render loops, draw calls, pixel ratio, texture sizes, particles,
dynamic lights, shadows and post-processing. Reuse geometry and materials
and use instancing where appropriate. Dispose of resources when a scene
unmounts and verify WebGL context-loss recovery.

In Auto mode, adapt pixel ratio, particle density, bloom and shadow
quality using sustained frame-time measurements. Add a cooldown and
recovery thresholds so quality does not oscillate. Keep manual graphics
modes, Battery Saver and reduced-motion support functional.

Pause unnecessary rendering when hidden or offscreen. Animate primarily
with transforms and opacity where practical. Limit expensive backdrop
blur and animated overlays on constrained devices. Keep text legible and
the existing globe's silhouette and composition consistent across modes.

## 6. Keep live data, AI and voice responsive

Batch visual updates from real telemetry while preserving actual event
timestamps and source labels. Bound buffers, cancel stale requests,
deduplicate events and clean up subscriptions on navigation. Use bounded
retries with backoff after disconnection. Preserve cached, offline and
simulated labels.

Batch AI text rendering enough to keep input responsive. Cancel abandoned
requests and prevent duplicate streams. Bound audio queues, release
microphone tracks and clean up audio processing on stop or navigation.
Keep stop and cancel controls responsive throughout. Retain existing
privacy, permissions, authorization and data-integrity controls.

## 7. Fix, retest and provide evidence

Start with the highest-impact reproducible bottleneck and apply the
smallest reliable fix. Run relevant type checks, lint, production build,
automated tests and browser regressions. Verify visually that the homepage,
original globe and premium interactions still behave as intended.

Repeat representative performance tests under matching conditions.
Compare baseline and final measurements and investigate regressions.
Record real Vega 3 results when that device is available. Mark any
measurements requiring the physical laptop as pending.

Update PERFORMANCE_REPORT.md with:
- Device, browser, graphics mode and test conditions
- User journey and metric
- Baseline, final result and target
- Reproduction steps and trace or test evidence
- Visual or functional trade-offs, if any
- Remaining bottlenecks and recommended graphics mode

Update PROJECT_PROGRESS.md and NEXT_STEPS.md with the verified checkpoint.
If the full optimization cannot fit in one turn, complete and verify the
highest-impact batch first and record the next reproducible bottleneck.