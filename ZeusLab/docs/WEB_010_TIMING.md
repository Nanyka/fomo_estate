# WEB-009 / WEB-010 results (14 Dec 2026)

## WEB-009 widescreen
- The page picks the engine resolution from the window shape when Start is pressed (height capped at 800 px, so the engine keeps its 30 px interface graphics). Example: a 1920 x 920 browser area gives 1668 x 800.
- The canvas scales to the window without distortion. Resizing rescales it and does not restart the game. Clicks stay accurate.
- Fit window / Fullscreen setting is remembered between visits, plus a Fullscreen button (Esc leaves). Fullscreen needs a real user click: Chrome refused it when the click was automated. Not yet checked in Safari.
- wasm memory with a loaded save: 537 MB.

## WEB-010 Experiment 1 and 2 (same save, 1280 x 720, default speed, 60 s window)
Engine: `lab/eframestats.h` (patch 0005). Native writes `EZEUS_FRAMELOG`; the page's Timing button saves reports to `bench/`.

| Run | Frame interval mean / p95 / p99 / max (ms) | Shown on screen p95 / p99 (ms) | Work per frame mean / p95 | Simulation mean / p95 | Frames > 75 ms | Game days per minute |
|---|---|---|---|---|---|---|
| Native macOS | 51.2 / 52.1 / 52.1 / 52.1 | (vsync not measurable) | 2.2 / 3.2 | 0.8 / 1.3 | 0 | 33 |
| Chrome, A (20 fps timer) | 51.3 / 52.2 / 55.9 / 248 | 66.7 / 68.3 | 2.8 / 3.9 | 1.7 / 2.0 | 6 | 34 |
| Chrome, B (animation frames, fixed 50 ms step) | 50.0 / 51.9 / 52.3 / 59.8 | 51.7 / 51.9 | 2.0 / 3.1 | 1.2 / 1.9 | 0 | 34 |
| Safari, A and B | owner to run | | | | | |

- The engine needs only about 2-3 ms per frame (native and browser), so it is not the bottleneck on a small city.
- With A, about 1 frame in 20 reaches the screen after 4 screen refreshes (67 ms) instead of 3 (50 ms). This uneven timing is the jerkiness hypothesis. With B, 1197 of 1199 frames were shown exactly 50 ms apart.
- Simulation per frame is the same: about 36 frames per game day in native and both browser versions. The browser runs about 2% faster in real time than native, because native's sleep overshoots (51.2 ms frames). This is within the 5% target.
- B safeguards: never more than one engine step per screen refresh; a faster display does not speed up the game; after a background tab the lost time is dropped, not caught up.
- Measurement caveat: Chrome stops drawing a tab that is hidden or covered, which made one early run invalid (1 s gaps). Reports must be taken with the game visible.

## Owner A/B
The page shows "Version 1 / Version 2", mapped to A/B at random once per browser. The mapping appears only in the saved reports.
