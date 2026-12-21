# Articon cross-browser results

Generated 2026-12-21 (build machine local date) by `pnpm --filter @tarunno/articon e2e` (Playwright 1.66.1, Node v25.6.1, win32).
Spec: ENHANCE-ARTICON section 5. Sources: `qa/e2e/*.spec.ts`, sample list in `qa/e2e/sample.ts`. Run output lives in `qa/out/` (gitignored); this file is the committed copy.

## Summary

| Check | Chromium | Firefox | WebKit | Android 360x800 @3x (Chromium) |
|---|---|---|---|---|
| Static render, play() rest pose, masks follow moving parts (60-icon sample x 5 variants) | pass 60/60 | pass 60/60 | NOT RUN: browser would not launch on this host | pass 60/60 |
| All 597 icons x 5 variants: render, play, finish, DOM restored | pass 1/1 | pass 1/1 | NOT RUN: browser would not launch on this host | pass 1/1 |
| Reduced motion (system preference + overrides, icons page, gallery, element) | pass 3/3 | pass 3/3 | NOT RUN: browser would not launch on this host | pass 3/3 |
| Gallery smoke (597 cells, animates, inspector, no console errors) | pass 1/1 | pass 1/1 | NOT RUN: browser would not launch on this host | pass 1/1 |
| Element snippet from a second origin (S-05 HTML copy template) | pass 1/1 | pass 1/1 | NOT RUN: browser would not launch on this host | pass 1/1 |
| Sound unlock with real user input (7 checks, keyboard skipped on touch) | pass 7/7 | pass 7/7 | NOT RUN: browser would not launch on this host | pass 6/6 |
| Listening sheet (qa/sheets/sound-listening.html): Play sounds only on press, ticks and notes export (desktop) | pass 1/1 | pass 1/1 | NOT RUN: browser would not launch on this host | skipped |
| SSR import in plain Node (browser independent) | pass 1/1 | skipped | skipped | skipped |

Engines and viewports actually exercised:

| Project | Engine version | Viewport | Device scale | Touch | Web Audio | Web Animations |
|---|---|---|---|---|---|---|
| Chromium | chromium 161.0.8219.4 | 1280x800 | 1 | no | yes | yes |
| Firefox | firefox 162.0.1 | 1280x800 | 1 | no | yes | yes |
| WebKit | not run | | | | | |
| Android 360x800 @3x (Chromium) | chromium 161.0.8219.4 | 980x2178 | 3 | yes | yes | yes |

## Measured values (not thresholds)

Pass limits: rest pose <= 0.05% of pixels differing (tolerant count); mask check <= 2 blocks of 4 CSS px whose ink differs by more than 20%. A pixel "differs" when an RGB channel moves by more than 32/255; the tolerant count ignores one-pixel anti-aliasing shifts (see `qa/e2e/helpers.ts`).

| Project | Sample icons ok | Frame px | Rest: max raw px | Rest: max tolerant px | Mask: max differing blocks | Mask control detected | Icons with animated mask content | Anim ends vs compiled (max abs ms) |
|---|---|---|---|---|---|---|---|---|
| Chromium | 60/60 | 59136 | 49 | 15 | 0 | 22/23 | 23 | 0 |
| Firefox | 60/60 | 59136 | 0 | 0 | 0 | 22/23 | 23 | 0 |
| WebKit | no result | | | | | | | |
| Android 360x800 @3x (Chromium) | 60/60 | 699840 | 0 | 0 | 0 | 22/23 | 23 | 0 |

"Mask control" is a deliberately wrong twin (elements inside masks left at rest while the rest of the icon moves). The check must flag it; one of the icons moves its masked detail by less than one block, so it is below the check's resolution.

| Project | Icons | SVGs rendered | Animations created | Latest animation end (ms) | Without motion | Over 950 ms | Left over | DOM changed | Blank |
|---|---|---|---|---|---|---|---|---|---|
| Chromium | 597 | 2985 | 6029 | 949 | 0 | 0 | 0 | 0 | 0 |
| Firefox | 597 | 2985 | 6029 | 949 | 0 | 0 | 0 | 0 | 0 |
| WebKit | no result | | | | | | | | |
| Android 360x800 @3x (Chromium) | 597 | 2985 | 6029 | 949 | 0 | 0 | 0 | 0 | 0 |

## Static render compared with Chromium (mean ink per icon and variant)

Ink = mean darkness of the rendered slot, so it is independent of device scale. Relative difference = |engine - Chromium| / Chromium.

| Project | Icons compared | Median relative diff | Max relative diff | Worst icon / variant |
|---|---|---|---|---|
| Firefox | 60 | 0.05% | 0.71% | eye-off / glass |
| WebKit | no result | | | |
| Android 360x800 @3x (Chromium) | 60 | 0.28% | 1.50% | hourglass / outline |

## Sound unlock (real user input, headless)

Playwright `evaluate` and locator calls grant user activation, so the fixture page wires itself and presses are raw mouse, touch and keyboard events at fixed coordinates. "Output signal" is the peak sample on an AnalyserNode tapped after the master compressor (full scale = 1). A headless browser has no speakers, so this is the strongest objective evidence available.

| Project | Cold page (no activation at load) | Enabled, no gesture: playSound | First real press: playSound | Context states | Output peak after first press | Switch then press: playSound | Keyboard Enter: peak | Touch tap |
|---|---|---|---|---|---|---|---|---|
| Chromium | yes | false | true | init:running>running | 0.116 | true | 0.1147 | n/a |
| Firefox | yes | false | true | init:suspended>running | 0.0341 | true | 0.0337 | n/a |
| WebKit | no result | | | | | | | |
| Android 360x800 @3x (Chromium) | yes | false | true | init:running>running | 0.116 | true | n/a | n/a |

## The 60-icon sample

Deterministic (`qa/e2e/sample.ts`): 6 icons per modifier type that exists (inner glyph, corner badge, status dot, off-slash; only 2 status-dot icons exist in the package), icons whose masks contain animated content (detail masks over moving parts, cut masks linked to a drawing part, shifted cut groups), then one icon from each of the 23 catalogue categories not yet covered, then a spread over the registry `family` field. "Every family" is read as the 23 catalogue categories: the registry has 140+ finer `family` values, too many for 60 icons.

| Icon | Why it is in the sample | Mask content animated |
|---|---|---|
| apple | family-spread | no |
| arrow-up | family-spread | no |
| atom | family-spread | no |
| badge-exclamation-point | modifier:inner has:detail-mask+motion has:detail-mask+animated-kid | yes |
| bell-check | modifier:corner has:cut-mask has:cut-group-animated | no |
| bell-dot | modifier:dotted has:cut-mask has:cut-group-animated | no |
| briefcase-business | mask:detail-mask+motion has:detail-mask+motion has:detail-mask+animated-kid | yes |
| camera-off | modifier:off has:detail-mask+motion has:detail-mask+animated-kid has:cut-mask has:cut-mask+linked-draw has:cut-group-animated | yes |
| car | category:11 | no |
| chart-spline | family-spread | no |
| chevron-up | family-spread | no |
| cloud | family-spread | no |
| database-zap | modifier:corner has:detail-mask+motion has:cut-mask has:cut-shift has:cut-group-animated | yes |
| eye-off | modifier:off has:detail-mask+motion has:cut-mask has:cut-mask+linked-draw has:cut-group-animated | yes |
| file-headphone | modifier:inner has:detail-mask+motion has:detail-mask+animated-kid | yes |
| fingerprint-pattern | category:15 | no |
| flag-triangle-right | family-spread | no |
| folder-check | modifier:inner has:detail-mask+draw has:detail-mask+animated-kid | yes |
| fuel | mask:detail-mask+motion has:detail-mask+motion | no |
| gamepad-directional | category:22 has:detail-mask+motion | no |
| git-branch | family-spread | no |
| globe | mask:detail-mask+animated-kid has:detail-mask+motion has:detail-mask+animated-kid | yes |
| hard-drive | family-spread has:detail-mask+motion has:detail-mask+animated-kid | yes |
| headphones | family-spread | no |
| heart | category:9 | no |
| hourglass | family-spread | no |
| house | family-spread has:detail-mask+motion has:detail-mask+animated-kid | yes |
| info | modifier:inner has:detail-mask+motion has:detail-mask+animated-kid | yes |
| joystick | family-spread | no |
| lightbulb-off | modifier:off has:detail-mask+motion has:cut-mask has:cut-mask+linked-draw has:cut-group-animated | yes |
| link | family-spread | no |
| list | family-spread | no |
| loader | family-spread | no |
| mail-exclamation-point | modifier:corner has:detail-mask+motion has:detail-mask+animated-kid has:cut-mask has:cut-shift has:cut-group-animated | yes |
| map-minus | modifier:corner has:detail-mask+motion has:cut-mask has:cut-shift has:cut-group-animated | no |
| map-pin-check | modifier:corner has:detail-mask+motion has:cut-mask has:cut-shift has:cut-group-animated | no |
| maximize | family-spread | no |
| monitor-dot | modifier:dotted has:cut-mask has:cut-group-animated | no |
| package-minus | modifier:corner has:detail-mask+motion has:cut-mask has:cut-shift has:cut-group-animated | no |
| panel-left-open | family-spread has:detail-mask+motion has:detail-mask+animated-kid | yes |
| pencil-ruler | mask:cut-group-animated has:detail-mask+motion has:cut-mask has:cut-group-animated | no |
| person-wheelchair-mobility | family-spread | no |
| phone-off | modifier:off has:cut-mask has:cut-mask+linked-draw has:cut-group-animated | yes |
| presentation | mask:detail-mask+draw has:detail-mask+draw has:detail-mask+animated-kid | yes |
| rows-2 | family-spread has:detail-mask+motion has:detail-mask+animated-kid | yes |
| sandwich | category:10 | no |
| scan-eye | family-spread | no |
| settings-2 | family-spread | no |
| shield-ban | modifier:inner has:detail-mask+draw has:detail-mask+animated-kid | yes |
| sigma | family-spread | no |
| square-terminal | mask:detail-mask+animated-kid has:detail-mask+motion has:detail-mask+animated-kid | yes |
| table | mask:detail-mask+draw has:detail-mask+draw has:detail-mask+animated-kid | yes |
| trees | family-spread | no |
| triangle-exclamation-point | modifier:inner has:detail-mask+motion has:detail-mask+animated-kid | yes |
| university | family-spread | no |
| user-minus | mask:cut-shift has:cut-mask has:cut-shift has:cut-group-animated | no |
| user-round-plus | mask:cut-group-animated has:cut-mask has:cut-shift has:cut-group-animated | no |
| user-x | mask:cut-shift has:cut-mask has:cut-shift has:cut-group-animated | no |
| wifi-off | modifier:off has:cut-mask has:cut-mask+linked-draw has:cut-group-animated | yes |
| zap-off | modifier:off has:cut-mask has:cut-mask+linked-draw has:cut-group-animated | yes |

## Not run in this report

- **WebKit** could not be launched on the machine that produced this report (Playwright: "TimeoutError: browserType.launch: Timeout 20000ms exceeded."). No result is shown for it and none is implied.

WebKit on the Windows 11 build machine (December 2026): Smart App Control (enforcement mode) blocks Playwright's unsigned WebKit build. The Code Integrity log (`Microsoft-Windows-CodeIntegrity/Operational`, events 3033 and 3077) lists `WebKit2.dll` among the blocked files. This is a host security policy and was not bypassed. WebKit runs on a Linux CI runner: see `qa/ci/articon-e2e.yml.example`; `pnpm --filter @tarunno/articon exec playwright test` needs no other change.
