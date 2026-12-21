# Per-icon motion & sound specification

Generated from `dist-data/manifest.json` (the machine-readable source of truth). 597 icons. Every motion plays once per trigger and ends on the icon's canonical geometry; with reduced motion the static icon is shown. Sound is off until the user opts in.

## 1. Universal icons — needed in almost every website

### `arrow-down` — ArrowDown
- **Motion** (863 ms, hover/focus + press): Arrow draws back slightly, then travels down a short distance and springs home.
  - `ar` @ (12, 12), +0ms: 90ms cubic-bezier(.5,0,.85,.35) → y -0.7 · 150ms cubic-bezier(.2,.8,.25,1) → y 2.2 · spring k320/c14 → rest
- **Sound**: air (air movement) at 90ms, 700→1900Hz, 150ms, gain 0.22, pan 0→0

### `arrow-down-left` — ArrowDownLeft
- **Motion** (863 ms, hover/focus + press): Arrow draws back, then drops down-left and springs home.
  - `ar` @ (12, 12), +0ms: 90ms cubic-bezier(.5,0,.85,.35) → x 0.5, y -0.5 · 150ms cubic-bezier(.2,.8,.25,1) → x -1.6, y 1.6 · spring k320/c14 → rest
- **Sound**: air (air movement) at 90ms, 700→2000Hz, 150ms, gain 0.22, pan 0→-0.12

### `arrow-left` — ArrowLeft
- **Motion** (863 ms, hover/focus + press): Arrow draws back slightly, then travels left a short distance and springs home.
  - `ar` @ (12, 12), +0ms: 90ms cubic-bezier(.5,0,.85,.35) → x 0.7 · 150ms cubic-bezier(.2,.8,.25,1) → x -2.2 · spring k320/c14 → rest
- **Sound**: air (air movement) at 90ms, 700→1900Hz, 150ms, gain 0.22, pan 0.075→-0.15

### `arrow-right` — ArrowRight
- **Motion** (863 ms, hover/focus + press): Arrow draws back slightly, then travels right a short distance and springs home.
  - `ar` @ (12, 12), +0ms: 90ms cubic-bezier(.5,0,.85,.35) → x -0.7 · 150ms cubic-bezier(.2,.8,.25,1) → x 2.2 · spring k320/c14 → rest
- **Sound**: air (air movement) at 90ms, 700→1900Hz, 150ms, gain 0.22, pan -0.075→0.15

### `arrow-up` — ArrowUp
- **Motion** (863 ms, hover/focus + press): Arrow draws back slightly, then travels up a short distance and springs home.
  - `ar` @ (12, 12), +0ms: 90ms cubic-bezier(.5,0,.85,.35) → y 0.7 · 150ms cubic-bezier(.2,.8,.25,1) → y -2.2 · spring k320/c14 → rest
- **Sound**: air (air movement) at 90ms, 700→1900Hz, 150ms, gain 0.22, pan 0→0

### `arrow-up-right` — ArrowUpRight
- **Motion** (863 ms, hover/focus + press): Arrow draws back, then shoots up-right and springs home.
  - `ar` @ (12, 12), +0ms: 90ms cubic-bezier(.5,0,.85,.35) → x -0.5, y 0.5 · 150ms cubic-bezier(.2,.8,.25,1) → x 1.6, y -1.6 · spring k320/c14 → rest
- **Sound**: air (air movement) at 90ms, 700→2000Hz, 150ms, gain 0.22, pan 0→0.12

### `badge-check` — BadgeCheck
- **Motion** (470 ms, hover/focus + press): Check stroke retracts and draws in with a crisp completion. Seal rotates one scallop and locks.
  - `seal` @ (12, 12), +0ms: 380ms cubic-bezier(.75,0,.2,1) → r 36 (ends on 36° symmetry)
  - `g` @ (12, 12), +90ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: tick (muted metal) at 340ms, 2100Hz, 40ms, gain 0.25, pan 0; glass (glass) at 430ms, 2900Hz, 120ms, gain 0.4, pan 0

### `badge-exclamation-point` — BadgeExclamationPoint (aliases: `badge-alert`)
- **Motion** (775 ms, hover/focus + press): Exclamation lifts and drops back with a short firm landing. Seal rotates one scallop and locks.
  - `seal` @ (12, 12), +0ms: 380ms cubic-bezier(.75,0,.2,1) → r 36 (ends on 36° symmetry)
  - `g` @ (12, 12), +90ms: 110ms cubic-bezier(.2,.8,.25,1) → y -2 · spring k460/c15 → rest
- **Sound**: tick (muted metal) at 340ms, 2100Hz, 40ms, gain 0.161, pan 0; wood (wood) at 260ms, 560Hz, 55ms, gain 0.291, pan 0

### `badge-info` — BadgeInfo
- **Motion** (831 ms, hover/focus + press): The "i" stem rises and settles; the dot lands on top. Seal rotates one scallop and locks.
  - `seal` @ (12, 12), +0ms: 380ms cubic-bezier(.75,0,.2,1) → r 36 (ends on 36° symmetry)
  - `g` @ (12, 12), +90ms: 120ms cubic-bezier(.2,.8,.25,1) → y -1.6 · spring k380/c14 → rest
- **Sound**: tick (muted metal) at 340ms, 2100Hz, 40ms, gain 0.092, pan 0; digital (restrained digital tone) at 290ms, 990Hz, 80ms, gain 0.129, pan 0

### `badge-question-mark` — BadgeQuestionMark (aliases: `badge-help`)
- **Motion** (898 ms, hover/focus + press): Question mark tilts curiously around its dot and rights itself. Seal rotates one scallop and locks.
  - `seal` @ (12, 12), +0ms: 380ms cubic-bezier(.75,0,.2,1) → r 36 (ends on 36° symmetry)
  - `g` @ (12, 12), +90ms: 150ms cubic-bezier(.2,.8,.25,1) → r -16 · spring k456/c13 → rest
- **Sound**: tick (muted metal) at 340ms, 2100Hz, 40ms, gain 0.094, pan 0; digital (restrained digital tone) at 240ms, 740Hz notes 0,5, 70ms, gain 0.12, pan 0

### `ban` — Ban
- **Motion** (360 ms, hover/focus + press): Prohibition bar redraws across the ring with a muted thud.
  - `sl` @ (12, 12), +0ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 280ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: thud (weighty impact) at 320ms, 130Hz, 80ms, gain 0.38, pan 0

### `brush` — Brush
- **Motion** (807 ms, hover/focus + press): Broad brush presses into a stroke — bristles flex — and lifts back.
  - `h` @ (20, 4), +0ms: 130ms cubic-bezier(.2,.8,.25,1) → r -8 · spring k260/c13 → rest
  - `head` @ (12.5, 11.5), +60ms: 100ms cubic-bezier(.2,.8,.25,1) → s 0.92 · spring k360/c13 → rest
- **Sound**: scratch (pen on paper) at 0ms, 2200Hz, 200ms, gain 0.49, pan 0

### `check` — Check
- **Motion** (380 ms, hover/focus + press): Check stroke retracts and draws in with a crisp completion.
  - `ck` @ (12, 12), +0ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: glass (glass) at 340ms, 2900Hz, 120ms, gain 0.38, pan 0

### `check-check` — CheckCheck
- **Motion** (480 ms, hover/focus + press): First check draws in, then the second follows — delivered, then read.
  - `a` @ (9, 13), +0ms: 70ms cubic-bezier(.5,0,.85,.35) → draw 0 · 250ms cubic-bezier(.2,.8,.25,1) → rest
  - `b` @ (15, 13), +180ms: 60ms cubic-bezier(.5,0,.85,.35) → draw 0 · 240ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: glass (glass) at 290ms, 2600Hz, 90ms, gain 0.3, pan 0; glass (glass) at 450ms, 3500Hz, 120ms, gain 0.34, pan 0

### `chevron-down` — ChevronDown
- **Motion** (757 ms, hover/focus + press): Chevron nudges down — the direction it points — and springs back with a small overshoot.
  - `ch` @ (12, 12), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → y 1.9 · spring k360/c13 → rest
- **Sound**: tick (muted metal) at 110ms, 2600Hz, 35ms, gain 0.22, pan 0

### `chevron-left` — ChevronLeft
- **Motion** (757 ms, hover/focus + press): Chevron nudges left — the direction it points — and springs back with a small overshoot.
  - `ch` @ (12, 12), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → x -1.9 · spring k360/c13 → rest
- **Sound**: tick (muted metal) at 110ms, 2600Hz, 35ms, gain 0.22, pan 0

### `chevron-right` — ChevronRight
- **Motion** (757 ms, hover/focus + press): Chevron nudges right — the direction it points — and springs back with a small overshoot.
  - `ch` @ (12, 12), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → x 1.9 · spring k360/c13 → rest
- **Sound**: tick (muted metal) at 110ms, 2600Hz, 35ms, gain 0.22, pan 0

### `chevron-up` — ChevronUp
- **Motion** (757 ms, hover/focus + press): Chevron nudges up — the direction it points — and springs back with a small overshoot.
  - `ch` @ (12, 12), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → y -1.9 · spring k360/c13 → rest
- **Sound**: tick (muted metal) at 110ms, 2600Hz, 35ms, gain 0.22, pan 0

### `chevrons-down` — ChevronsDown
- **Motion** (827 ms, hover/focus + press): Trailing chevron pushes the leading one down; both spring back in a short relay.
  - `a` @ (12, 12), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → y 1.4 · spring k360/c14 → rest
  - `b` @ (12, 12), +70ms: 110ms cubic-bezier(.2,.8,.25,1) → y 1.9 · spring k360/c13 → rest
- **Sound**: tick (muted metal) at 110ms, 2200Hz, 35ms, gain 0.2, pan 0; tick (muted metal) at 180ms, 2800Hz, 35ms, gain 0.22, pan 0

### `chevrons-left` — ChevronsLeft
- **Motion** (827 ms, hover/focus + press): Trailing chevron pushes the leading one left; both spring back in a short relay.
  - `a` @ (12, 12), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → x -1.4 · spring k360/c14 → rest
  - `b` @ (12, 12), +70ms: 110ms cubic-bezier(.2,.8,.25,1) → x -1.9 · spring k360/c13 → rest
- **Sound**: tick (muted metal) at 110ms, 2200Hz, 35ms, gain 0.2, pan 0; tick (muted metal) at 180ms, 2800Hz, 35ms, gain 0.22, pan 0

### `chevrons-right` — ChevronsRight
- **Motion** (827 ms, hover/focus + press): Trailing chevron pushes the leading one right; both spring back in a short relay.
  - `a` @ (12, 12), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → x 1.4 · spring k360/c14 → rest
  - `b` @ (12, 12), +70ms: 110ms cubic-bezier(.2,.8,.25,1) → x 1.9 · spring k360/c13 → rest
- **Sound**: tick (muted metal) at 110ms, 2200Hz, 35ms, gain 0.2, pan 0; tick (muted metal) at 180ms, 2800Hz, 35ms, gain 0.22, pan 0

### `chevrons-up` — ChevronsUp
- **Motion** (827 ms, hover/focus + press): Trailing chevron pushes the leading one up; both spring back in a short relay.
  - `a` @ (12, 12), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → y -1.4 · spring k360/c14 → rest
  - `b` @ (12, 12), +70ms: 110ms cubic-bezier(.2,.8,.25,1) → y -1.9 · spring k360/c13 → rest
- **Sound**: tick (muted metal) at 110ms, 2200Hz, 35ms, gain 0.2, pan 0; tick (muted metal) at 180ms, 2800Hz, 35ms, gain 0.22, pan 0

### `circle-check` — CircleCheck
- **Motion** (380 ms, hover/focus + press): Check stroke retracts and draws in with a crisp completion.
  - `g` @ (12, 12), +0ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: glass (glass) at 340ms, 2900Hz, 120ms, gain 0.4, pan 0

### `circle-check-big` — CircleCheckBig (aliases: `check-circle`)
- **Motion** (800 ms, hover/focus + press): Oversized check sweeps out through the open ring while the ring turns slightly to meet it.
  - `ck` @ (12, 12), +0ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 320ms cubic-bezier(.2,.8,.25,1) → rest
  - `ring` @ (12, 12), +60ms: 160ms cubic-bezier(.2,.8,.25,1) → r -14 · spring k260/c14 → rest
- **Sound**: glass (glass) at 360ms, 2700Hz, 140ms, gain 0.38, pan 0

### `circle-exclamation-point` — CircleExclamationPoint (aliases: `alert-circle`, `circle-alert`)
- **Motion** (685 ms, hover/focus + press): Exclamation lifts and drops back with a short firm landing.
  - `g` @ (12, 12), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → y -2 · spring k460/c15 → rest
- **Sound**: wood (wood) at 170ms, 560Hz, 55ms, gain 0.45, pan 0

### `circle-question-mark` — CircleQuestionMark (aliases: `circle-help`)
- **Motion** (862 ms, hover/focus + press): Question mark tilts curiously around its dot and rights itself.
  - `g` @ (12, 12), +0ms: 150ms cubic-bezier(.2,.8,.25,1) → r -16 · spring k391/c12 → rest
- **Sound**: digital (restrained digital tone) at 150ms, 740Hz notes 0,5, 70ms, gain 0.162, pan 0

### `circle-x` — CircleX
- **Motion** (380 ms, hover/focus + press): Two strokes redraw in sequence and cross — firm, no shake.
  - `g` @ (12, 12), +0ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: wood (wood) at 230ms, 380Hz, 45ms, gain 0.35, pan 0; wood (wood) at 360ms, 330Hz, 55ms, gain 0.38, pan 0

### `clipboard` — Clipboard
- **Motion** (602 ms, hover/focus + press): Clip lifts and snaps down onto the board.
  - `clip` @ (12, 6), +0ms: 100ms cubic-bezier(.2,.8,.25,1) → y -1.4 · 80ms cubic-bezier(.5,0,.85,.35) → rest · spring k520/c20 → rest
- **Sound**: click (mechanical switch) at 180ms, 2600Hz, 12ms, gain 0.4, pan 0

### `clipboard-check` — ClipboardCheck
- **Motion** (582 ms, hover/focus + press): Check stroke retracts and draws in with a crisp completion. Clip snaps once.
  - `clip` @ (12, 6), +0ms: 90ms cubic-bezier(.2,.8,.25,1) → y -1 · 70ms cubic-bezier(.5,0,.85,.35) → rest · spring k520/c20 → rest
  - `g` @ (12, 13.9), +90ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: click (mechanical switch) at 160ms, 2600Hz, 12ms, gain 0.3, pan 0; glass (glass) at 430ms, 2900Hz, 120ms, gain 0.4, pan 0

### `clipboard-copy` — ClipboardCopy
- **Motion** (863 ms, hover/focus + press): Arrow pulls the clipboard contents leftward — copied out — and returns.
  - `ar` @ (12, 14), +0ms: 90ms cubic-bezier(.5,0,.85,.35) → x 0.6 · 150ms cubic-bezier(.2,.8,.25,1) → x -1.4 · spring k320/c14 → rest
- **Sound**: paper (paper) at 90ms, 3200Hz, 90ms, gain 0.28, pan 0

### `clock` — Clock
- **Motion** (944 ms, hover/focus + press): Minute hand sweeps one full hour and stops; the hour hand ticks once in response. Never spins endlessly.
  - `min` @ (12, 12), +0ms: 680ms cubic-bezier(.6,0,.35,1) → r 360 (ends on 360° symmetry)
  - `hr` @ (12, 12), +520ms: 80ms cubic-bezier(.2,.8,.25,1) → r 6 · spring k1370/c25.9 → rest
- **Sound**: tick (muted metal) at 0ms, 2700Hz, 30ms, gain 0.22, pan 0; tick (muted metal) at 670ms, 2400Hz, 40ms, gain 0.26, pan 0

### `contrast` — Contrast
- **Motion** (700 ms, hover/focus + press): Contrast dial turns one full revolution with mechanical easing — light and dark trade places and return.
  - `half` @ (12, 12), +0ms: 700ms cubic-bezier(.75,0,.2,1) → r 360 (ends on 360° symmetry)
- **Sound**: tick (muted metal) at 60ms, 2000Hz, 35ms, gain 0.2, pan 0; tick (muted metal) at 680ms, 2300Hz, 40ms, gain 0.24, pan 0

### `copy` — Copy
- **Motion** (692 ms, hover/focus + press): Front sheet peels away down-right — a duplicate made — and slides back into register.
  - `front` @ (14.4, 14.4), +0ms: 150ms cubic-bezier(.2,.8,.25,1) → x 1.4, y 1.4 · spring k320/c15 → rest
  - `back` @ (12, 12), +40ms: 120ms cubic-bezier(.2,.8,.25,1) → x -0.6, y -0.6 · spring k320/c15 → rest
- **Sound**: paper (paper) at 0ms, 3000Hz, 110ms, gain 0.444, pan 0

### `download` — Download
- **Motion** (875 ms, hover/focus + press): Arrow lifts, then travels down into the tray, which gives a subtle impact squash.
  - `ar` @ (12, 10), +0ms: 100ms cubic-bezier(.2,.8,.25,1) → y -1 · 150ms cubic-bezier(.5,0,.85,.35) → y 2.2 · spring k420/c15 → rest
  - `tray` @ (12, 20), +240ms: 60ms cubic-bezier(.2,.8,.25,1) → sy 0.88 · spring k460/c15 → rest
- **Sound**: air (air movement) at 100ms, 1800→600Hz, 150ms, gain 0.22, pan 0; rubber (rubber / soft contact) at 250ms, 180Hz, 70ms, gain 0.32, pan 0

### `ellipsis` — Ellipsis (aliases: `more-horizontal`)
- **Motion** (823 ms, hover/focus + press): Dots hop in a quick left-to-right wave, as if more is waiting.
  - `a` @ (5.5, 12), +0ms: 100ms cubic-bezier(.2,.8,.25,1) → y -2 · spring k420/c14 → rest
  - `b` @ (12, 12), +60ms: 100ms cubic-bezier(.2,.8,.25,1) → y -2 · spring k420/c14 → rest
  - `c` @ (18.5, 12), +120ms: 100ms cubic-bezier(.2,.8,.25,1) → y -2 · spring k420/c14 → rest
- **Sound**: pop (bubble) at 100ms, 700→900Hz, 30ms, gain 0.285, pan 0; pop (bubble) at 160ms, 820→1040Hz, 30ms, gain 0.285, pan 0; pop (bubble) at 220ms, 940→1180Hz, 30ms, gain 0.285, pan 0

### `ellipsis-vertical` — EllipsisVertical (aliases: `more-vertical`)
- **Motion** (813 ms, hover/focus + press): Dots swell in a quick top-to-bottom ripple, hinting at a menu below.
  - `a` @ (12, 5.5), +0ms: 90ms cubic-bezier(.2,.8,.25,1) → s 1.6 · spring k420/c14 → rest
  - `b` @ (12, 12), +60ms: 90ms cubic-bezier(.2,.8,.25,1) → s 1.6 · spring k420/c14 → rest
  - `c` @ (12, 18.5), +120ms: 90ms cubic-bezier(.2,.8,.25,1) → s 1.6 · spring k420/c14 → rest
- **Sound**: pop (bubble) at 90ms, 940→1180Hz, 30ms, gain 0.288, pan 0; pop (bubble) at 150ms, 820→1040Hz, 30ms, gain 0.288, pan 0; pop (bubble) at 210ms, 700→900Hz, 30ms, gain 0.288, pan 0

### `expand` — Expand
- **Motion** (740 ms, hover/focus + press): Four arrows push out toward the corners and spring back.
  - `c0` @ (12, 12), +0ms: 130ms cubic-bezier(.2,.8,.25,1) → x -1.1, y -1.1 · spring k340/c14 → rest
  - `c1` @ (12, 12), +0ms: 130ms cubic-bezier(.2,.8,.25,1) → x 1.1, y -1.1 · spring k340/c14 → rest
  - `c2` @ (12, 12), +0ms: 130ms cubic-bezier(.2,.8,.25,1) → x 1.1, y 1.1 · spring k340/c14 → rest
  - `c3` @ (12, 12), +0ms: 130ms cubic-bezier(.2,.8,.25,1) → x -1.1, y 1.1 · spring k340/c14 → rest
- **Sound**: air (air movement) at 0ms, 700→1800Hz, 140ms, gain 0.18, pan 0; tick (muted metal) at 130ms, 2800Hz, 35ms, gain 0.2, pan 0

### `external-link` — ExternalLink
- **Motion** (853 ms, hover/focus + press): Arrow leaps out of the window frame toward the top-right, then returns; the frame stays put.
  - `ar` @ (17, 7), +0ms: 80ms cubic-bezier(.5,0,.85,.35) → x -0.6, y 0.6 · 150ms cubic-bezier(.2,.8,.25,1) → x 1.4, y -1.4 · spring k320/c14 → rest
- **Sound**: air (air movement) at 80ms, 900→2400Hz, 140ms, gain 0.22, pan 0→0.15

### `eye` — Eye
- **Motion** (933 ms, hover/focus + press): Eye blinks (lids close vertically and reopen), then the iris glances left and right.
  - `lids` @ (12, 12), +0ms: 110ms cubic-bezier(.5,0,.85,.35) → sy 0.1 · spring k1234/c32.6 → rest
  - `iris` @ (12, 12), +300ms: 140ms cubic-bezier(.2,.8,.25,1) → x -1.5 · 170ms cubic-bezier(.2,.8,.25,1) → x 1.2 · spring k881/c29.1 → rest
- **Sound**: tick (muted metal) at 110ms, 1500Hz, 30ms, gain 0.276, pan 0

### `eye-closed` — EyeClosed
- **Motion** (743 ms, hover/focus + press): Closed eye squeezes gently, lashes flexing, then relaxes.
  - `lid` @ (12, 12), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → sy 0.8, y -0.6 · spring k320/c14 → rest
- **Sound**: tick (muted metal) at 120ms, 1400Hz, 25ms, gain 0.299, pan 0

### `eye-off` — EyeOff
- **Motion** (569 ms, hover/focus + press): Disable slash draws across with a knockout gap; the object settles still. Eye blinks once.
  - `lids` @ (12, 12), +0ms: 110ms cubic-bezier(.5,0,.85,.35) → sy 0.1 · spring k420/c19 → rest
  - `off` @ (12, 12), +0ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: click (mechanical switch) at 350ms, 1500Hz, 12ms, gain 0.164, pan 0; rubber (rubber / soft contact) at 380ms, 120Hz, 70ms, gain 0.117, pan 0

### `funnel` — Funnel (aliases: `filter`)
- **Motion** (817 ms, hover/focus + press): Funnel sifts: it narrows and stretches as if something passes through, then springs back.
  - `fn` @ (12, 4.6), +0ms: 130ms cubic-bezier(.2,.8,.25,1) → sx 0.9, sy 1.06 · spring k320/c12 → rest
- **Sound**: air (air movement) at 0ms, 2400→900Hz, 160ms, gain 0.2, pan 0

### `hourglass` — Hourglass
- **Motion** (560 ms, hover/focus + press): Hourglass flips end over end (180°, symmetric) with a weighty mechanical turn and lands.
  - `hg` @ (12, 12), +0ms: 560ms cubic-bezier(.75,0,.2,1) → r 180 (ends on 180° symmetry)
- **Sound**: wood (wood) at 550ms, 420Hz, 55ms, gain 0.38, pan 0; paper (paper) at 580ms, 5200Hz, 200ms, gain 0.14, pan 0

### `info` — Info (aliases: `circle-info`)
- **Motion** (741 ms, hover/focus + press): The "i" stem rises and settles; the dot lands on top.
  - `g` @ (12, 12), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → y -1.6 · spring k380/c14 → rest
- **Sound**: digital (restrained digital tone) at 200ms, 990Hz, 80ms, gain 0.208, pan 0

### `list-filter` — ListFilter
- **Motion** (816 ms, hover/focus + press): Lines narrow toward the centre one after another — results being filtered — and spring back.
  - `a` @ (12, 6.5), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → sx 0.7 · spring k360/c15 → rest
  - `b` @ (12, 12), +60ms: 110ms cubic-bezier(.2,.8,.25,1) → sx 0.6 · spring k360/c15 → rest
  - `c` @ (12, 17.5), +120ms: 110ms cubic-bezier(.2,.8,.25,1) → sx 0.4 · spring k360/c15 → rest
- **Sound**: tick (muted metal) at 110ms, 2000Hz, 35ms, gain 0.18, pan 0; tick (muted metal) at 170ms, 2400Hz, 35ms, gain 0.18, pan 0; tick (muted metal) at 230ms, 2800Hz, 35ms, gain 0.18, pan 0

### `loader` — Loader
- **Motion** (460 ms, hover/focus + press): Spokes advance exactly one step (45°) per play — a single tick of progress; call play() repeatedly for indeterminate loading.
  - `sp` @ (12, 12), +0ms: 460ms cubic-bezier(.75,0,.2,1) → r 45 (ends on 45° symmetry)
- **Sound**: tick (muted metal) at 420ms, 2600Hz, 30ms, gain 0.2, pan 0

### `loader-circle` — LoaderCircle
- **Motion** (780 ms, hover/focus + press): Open ring makes one full revolution with ease-in-out and stops exactly where it began.
  - `arc` @ (12, 12), +0ms: 780ms cubic-bezier(.6,0,.35,1) → r 360 (ends on 360° symmetry)
- **Sound**: air (air movement) at 0ms, 600→1200Hz, 400ms, gain 0.14, pan 0

### `loader-pinwheel` — LoaderPinwheel
- **Motion** (620 ms, hover/focus + press): Pinwheel catches the air and turns a third of a revolution, locking on its symmetry.
  - `pw` @ (12, 12), +0ms: 620ms cubic-bezier(.6,0,.35,1) → r 120 (ends on 120° symmetry)
- **Sound**: air (air movement) at 0ms, 900→1800Hz, 380ms, gain 0.118, pan 0

### `maximize` — Maximize
- **Motion** (740 ms, hover/focus + press): All four corners push outward together — the window grows — and spring back.
  - `c0` @ (12, 12), +0ms: 130ms cubic-bezier(.2,.8,.25,1) → x -1.2, y -1.2 · spring k340/c14 → rest
  - `c1` @ (12, 12), +0ms: 130ms cubic-bezier(.2,.8,.25,1) → x 1.2, y -1.2 · spring k340/c14 → rest
  - `c2` @ (12, 12), +0ms: 130ms cubic-bezier(.2,.8,.25,1) → x 1.2, y 1.2 · spring k340/c14 → rest
  - `c3` @ (12, 12), +0ms: 130ms cubic-bezier(.2,.8,.25,1) → x -1.2, y 1.2 · spring k340/c14 → rest
- **Sound**: air (air movement) at 0ms, 700→1800Hz, 140ms, gain 0.18, pan 0; tick (muted metal) at 130ms, 2800Hz, 35ms, gain 0.2, pan 0

### `menu` — Menu
- **Motion** (796 ms, hover/focus + press): The three lines slide right in a staggered cascade, like a list sliding open, and settle.
  - `a` @ (12, 6.5), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → x 1.8 · spring k360/c15 → rest
  - `b` @ (12, 12), +50ms: 110ms cubic-bezier(.2,.8,.25,1) → x 1.8 · spring k360/c15 → rest
  - `c` @ (12, 17.5), +100ms: 110ms cubic-bezier(.2,.8,.25,1) → x 1.8 · spring k360/c15 → rest
- **Sound**: paper (paper) at 0ms, 3800Hz, 120ms, gain 0.356, pan 0

### `minimize` — Minimize
- **Motion** (740 ms, hover/focus + press): All four corners pull inward together — the window shrinks — and spring back.
  - `c0` @ (12, 12), +0ms: 130ms cubic-bezier(.2,.8,.25,1) → x 1, y 1 · spring k340/c14 → rest
  - `c1` @ (12, 12), +0ms: 130ms cubic-bezier(.2,.8,.25,1) → x -1, y 1 · spring k340/c14 → rest
  - `c2` @ (12, 12), +0ms: 130ms cubic-bezier(.2,.8,.25,1) → x -1, y -1 · spring k340/c14 → rest
  - `c3` @ (12, 12), +0ms: 130ms cubic-bezier(.2,.8,.25,1) → x 1, y -1 · spring k340/c14 → rest
- **Sound**: air (air movement) at 0ms, 1800→700Hz, 140ms, gain 0.18, pan 0; tick (muted metal) at 130ms, 2000Hz, 35ms, gain 0.2, pan 0

### `minus` — Minus
- **Motion** (615 ms, hover/focus + press): Minus contracts toward its centre — something removed — and springs back to full width.
  - `mi` @ (12, 12), +0ms: 110ms cubic-bezier(.5,0,.85,.35) → sx 0.2 · spring k340/c17 → rest
- **Sound**: pop (bubble) at 110ms, 720→420Hz, 60ms, gain 0.34, pan 0

### `monitor` — Monitor
- **Motion** (791 ms, hover/focus + press): Display tilts back on its stand and rights itself.
  - `scr` @ (12, 20.4), +0ms: 140ms cubic-bezier(.2,.8,.25,1) → sy 0.95, y -0.3 · spring k300/c13 → rest
- **Sound**: click (mechanical switch) at 0ms, 2000Hz, 12ms, gain 0.25, pan 0; digital (restrained digital tone) at 60ms, 660Hz notes 0,7, 60ms, gain 0.2, pan 0

### `monitor-cog` — MonitorCog
- **Motion** (743 ms, hover/focus + press): Cog turns one tooth with mechanical easing and locks. Display gives a small nod.
  - `scr` @ (12, 20.4), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → sy 0.96 · spring k320/c14 → rest
  - `g` @ (12, 10), +90ms: 480ms cubic-bezier(.75,0,.2,1) → r 60 (ends on 60° symmetry)
- **Sound**: tick (muted metal) at 510ms, 2200Hz, 40ms, gain 0.161, pan 0; tick (muted metal) at 570ms, 1900Hz, 50ms, gain 0.141, pan 0

### `monitor-sun` — MonitorSun
- **Motion** (839 ms, hover/focus + press): Sun rays turn one step (45°) and lock as the light comes up. Display gives a small nod.
  - `scr` @ (12, 20.4), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → sy 0.96 · spring k320/c14 → rest
  - `g` @ (12, 10), +90ms: 160ms cubic-bezier(.2,.8,.25,1) → s 1.12 · spring k260/c13 → r 45 (ends on 45° symmetry)
- **Sound**: glass (glass) at 250ms, 2200Hz, 200ms, gain 0.24, pan 0

### `moon` — Moon
- **Motion** (908 ms, hover/focus + press): Crescent rocks gently like a cradle and settles.
  - `m` @ (12, 12), +0ms: 200ms cubic-bezier(.6,0,.35,1) → r -14 · spring k284/c12 → rest
- **Sound**: glass (glass) at 0ms, 1320Hz, 260ms, gain 0.594, pan 0

### `moon-star` — MoonStar
- **Motion** (917 ms, hover/focus + press): Crescent rocks; the little star twinkles a quarter-turn as it catches the light.
  - `m` @ (12, 12), +0ms: 200ms cubic-bezier(.6,0,.35,1) → r -12 · spring k245/c12 → rest
  - `st` @ (18.6, 5.4), +120ms: 160ms cubic-bezier(.2,.8,.25,1) → r 45, s 1.3 · spring k260/c14 → r 90 (ends on 90° symmetry)
- **Sound**: glass (glass) at 0ms, 1320Hz, 220ms, gain 0.198, pan 0; glass (glass) at 280ms, 4200Hz, 140ms, gain 0.254, pan 0

### `move-up-right` — MoveUpRight
- **Motion** (863 ms, hover/focus + press): Long arrow launches up-right along its shaft and eases back.
  - `ar` @ (12, 12), +0ms: 90ms cubic-bezier(.5,0,.85,.35) → x -0.5, y 0.5 · 150ms cubic-bezier(.2,.8,.25,1) → x 1.6, y -1.6 · spring k320/c14 → rest
- **Sound**: air (air movement) at 90ms, 700→2000Hz, 150ms, gain 0.22, pan 0→0.12

### `octagon-exclamation-point` — OctagonExclamationPoint (aliases: `octagon-alert`)
- **Motion** (775 ms, hover/focus + press): Exclamation lifts and drops back with a short firm landing. Stop sign presses in firmly.
  - `oct` @ (12, 12), +0ms: 90ms cubic-bezier(.5,0,.85,.35) → s 0.93 · spring k420/c14 → rest
  - `g` @ (12, 12), +90ms: 110ms cubic-bezier(.2,.8,.25,1) → y -2 · spring k460/c15 → rest
- **Sound**: wood (wood) at 260ms, 560Hz, 55ms, gain 0.45, pan 0

### `paintbrush` — Paintbrush
- **Motion** (830 ms, hover/focus + press): Brush makes a sweeping stroke from its handle and returns.
  - `br` @ (20, 4), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → r -9 · 130ms cubic-bezier(.2,.8,.25,1) → r 6 · spring k260/c14 → rest
- **Sound**: scratch (pen on paper) at 0ms, 2600Hz, 240ms, gain 0.24, pan 0

### `palette` — Palette
- **Motion** (856 ms, hover/focus + press): Paint wells pop in sequence around the palette, as if freshly loaded.
  - `d1` @ (7.4, 12), +0ms: 80ms cubic-bezier(.2,.8,.25,1) → s 1.6 · spring k420/c13 → rest
  - `d2` @ (9, 7.6), +55ms: 80ms cubic-bezier(.2,.8,.25,1) → s 1.6 · spring k420/c13 → rest
  - `d3` @ (13.6, 6.6), +110ms: 80ms cubic-bezier(.2,.8,.25,1) → s 1.6 · spring k420/c13 → rest
  - `d4` @ (17.2, 9.4), +165ms: 80ms cubic-bezier(.2,.8,.25,1) → s 1.6 · spring k420/c13 → rest
- **Sound**: drop (water) at 0ms, 700Hz, 50ms, gain 0.16, pan -0.15; drop (water) at 55ms, 820Hz, 50ms, gain 0.16, pan -0.04999999999999999; drop (water) at 110ms, 940Hz, 50ms, gain 0.16, pan 0.05000000000000002; drop (water) at 165ms, 1060Hz, 50ms, gain 0.16, pan 0.15000000000000005

### `panel-bottom` — PanelBottom
- **Motion** (700 ms, hover/focus + press): The panel divider slides as if the panel is being resized, then springs back into place.
  - `div` @ (12, 12), +0ms: 150ms cubic-bezier(.2,.8,.25,1) → y -1.6 · spring k300/c14 → rest
- **Sound**: air (air movement) at 0ms, 900→1600Hz, 130ms, gain 0.16, pan 0; tick (muted metal) at 150ms, 2200Hz, 35ms, gain 0.2, pan 0

### `panel-left` — PanelLeft (aliases: `sidebar`)
- **Motion** (700 ms, hover/focus + press): The panel divider slides as if the panel is being resized, then springs back into place.
  - `div` @ (12, 12), +0ms: 150ms cubic-bezier(.2,.8,.25,1) → x 1.6 · spring k300/c14 → rest
- **Sound**: air (air movement) at 0ms, 900→1600Hz, 130ms, gain 0.16, pan 0; tick (muted metal) at 150ms, 2200Hz, 35ms, gain 0.2, pan 0

### `panel-left-close` — PanelLeftClose (aliases: `sidebar-close`)
- **Motion** (813 ms, hover/focus + press): Sidebar edge slides closed and the chevron points back, then both settle.
  - `div` @ (12, 12), +0ms: 150ms cubic-bezier(.2,.8,.25,1) → x -1.4 · spring k300/c14 → rest
  - `chev` @ (12, 12), +60ms: 130ms cubic-bezier(.2,.8,.25,1) → x -1.4 · spring k320/c14 → rest
- **Sound**: air (air movement) at 0ms, 900→1600Hz, 130ms, gain 0.16, pan 0; tick (muted metal) at 150ms, 2200Hz, 35ms, gain 0.2, pan 0

### `panel-left-open` — PanelLeftOpen (aliases: `sidebar-open`)
- **Motion** (813 ms, hover/focus + press): Sidebar edge slides open and the chevron points the way, then both settle.
  - `div` @ (12, 12), +0ms: 150ms cubic-bezier(.2,.8,.25,1) → x 1.6 · spring k300/c14 → rest
  - `chev` @ (12, 12), +60ms: 130ms cubic-bezier(.2,.8,.25,1) → x 1.4 · spring k320/c14 → rest
- **Sound**: air (air movement) at 0ms, 900→1600Hz, 130ms, gain 0.16, pan 0; tick (muted metal) at 150ms, 2200Hz, 35ms, gain 0.2, pan 0

### `panel-right` — PanelRight
- **Motion** (700 ms, hover/focus + press): The panel divider slides as if the panel is being resized, then springs back into place.
  - `div` @ (12, 12), +0ms: 150ms cubic-bezier(.2,.8,.25,1) → x -1.6 · spring k300/c14 → rest
- **Sound**: air (air movement) at 0ms, 900→1600Hz, 130ms, gain 0.16, pan 0; tick (muted metal) at 150ms, 2200Hz, 35ms, gain 0.2, pan 0

### `panel-top` — PanelTop
- **Motion** (700 ms, hover/focus + press): The panel divider slides as if the panel is being resized, then springs back into place.
  - `div` @ (12, 12), +0ms: 150ms cubic-bezier(.2,.8,.25,1) → y 1.6 · spring k300/c14 → rest
- **Sound**: air (air movement) at 0ms, 900→1600Hz, 130ms, gain 0.16, pan 0; tick (muted metal) at 150ms, 2200Hz, 35ms, gain 0.2, pan 0

### `pencil` — Pencil
- **Motion** (752 ms, hover/focus + press): Pencil writes three short zig-zag strokes with its tip and lifts.
  - `pc` @ (6, 18), +0ms: 80ms cubic-bezier(.2,.8,.25,1) → x -0.8, y 0.7 · 80ms cubic-bezier(.2,.8,.25,1) → x 0.5, y 0 · 80ms cubic-bezier(.2,.8,.25,1) → x -0.6, y 0.6 · spring k320/c17 → rest
- **Sound**: scratch (pen on paper) at 40ms, 4200Hz, 230ms, gain 0.32, pan 0

### `pencil-line` — PencilLine
- **Motion** (752 ms, hover/focus + press): Pencil writes as the guide line underneath draws in from left to right.
  - `pc` @ (6, 18), +0ms: 80ms cubic-bezier(.2,.8,.25,1) → x -0.8, y 0.7 · 80ms cubic-bezier(.2,.8,.25,1) → x 0.5, y 0 · 80ms cubic-bezier(.2,.8,.25,1) → x -0.6, y 0.6 · spring k320/c17 → rest
  - `ln` @ (16, 20.2), +60ms: 60ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: scratch (pen on paper) at 40ms, 4200Hz, 260ms, gain 0.3, pan 0

### `plus` — Plus
- **Motion** (410 ms, hover/focus + press): Plus retracts and redraws — vertical stroke first, then horizontal — and settles with a soft pop.
  - `pl` @ (12, 12), +0ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 330ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: pop (bubble) at 330ms, 560→980Hz, 60ms, gain 0.38, pan 0

### `printer` — Printer
- **Motion** (814 ms, hover/focus + press): Body hums as a sheet feeds out of the slot and settles.
  - `body` @ (12, 13), +0ms: 60ms cubic-bezier(.2,.8,.25,1) → sy 0.97 · 60ms cubic-bezier(.2,.8,.25,1) → rest · 60ms cubic-bezier(.2,.8,.25,1) → sy 0.97 · spring k400/c16 → rest
  - `paper` @ (12, 17), +60ms: 220ms cubic-bezier(.2,.8,.25,1) → y 1.5 · spring k260/c16 → rest
- **Sound**: engine (motor hum) at 0ms, 70→90Hz, 240ms, gain 0.104, pan 0; paper (paper) at 240ms, 3200Hz, 100ms, gain 0.118, pan 0

### `qr-code` — QrCode
- **Motion** (903 ms, hover/focus + press): The three finder squares lock in one after another, then the data modules settle.
  - `f1` @ (6.6, 6.6), +0ms: 80ms cubic-bezier(.2,.8,.25,1) → s 0.82 · spring k420/c14 → rest
  - `f2` @ (17.4, 6.6), +70ms: 80ms cubic-bezier(.2,.8,.25,1) → s 0.82 · spring k420/c14 → rest
  - `f3` @ (6.6, 17.4), +140ms: 80ms cubic-bezier(.2,.8,.25,1) → s 0.82 · spring k420/c14 → rest
  - `data` @ (17, 17), +220ms: 80ms cubic-bezier(.2,.8,.25,1) → s 0.85 · spring k420/c14 → rest
- **Sound**: digital (restrained digital tone) at 300ms, 1760Hz, 60ms, gain 0.2, pan 0

### `redo-2` — Redo2
- **Motion** (893 ms, hover/focus + press): Arrow winds forward — swings clockwise around its curve — and springs back.
  - `ar` @ (9.2, 14.4), +0ms: 170ms cubic-bezier(.2,.8,.25,1) → r 16 · spring k240/c12 → rest
- **Sound**: air (air movement) at 0ms, 700→1800Hz, 160ms, gain 0.2, pan -0.1→0.1

### `refresh-cw` — RefreshCw
- **Motion** (620 ms, hover/focus + press): Both arrows travel half a turn clockwise with mechanical easing and lock on their symmetry.
  - `rf` @ (12, 12), +0ms: 620ms cubic-bezier(.6,0,.35,1) → r 180 (ends on 180° symmetry)
- **Sound**: air (air movement) at 0ms, 700→1500Hz, 420ms, gain 0.18, pan 0; tick (muted metal) at 600ms, 2400Hz, 35ms, gain 0.22, pan 0

### `rotate-ccw` — RotateCcw
- **Motion** (806 ms, hover/focus + press): Arrow nudges counter-clockwise around its arc and springs back.
  - `rt` @ (12, 12), +0ms: 170ms cubic-bezier(.2,.8,.25,1) → r -40 · spring k220/c12 → rest
- **Sound**: air (air movement) at 0ms, 1700→800Hz, 170ms, gain 0.2, pan 0.08→-0.1

### `rotate-cw` — RotateCw
- **Motion** (806 ms, hover/focus + press): Arrow nudges clockwise around its arc and springs back — showing direction, not spinning.
  - `rt` @ (12, 12), +0ms: 170ms cubic-bezier(.2,.8,.25,1) → r 40 · spring k220/c12 → rest
- **Sound**: air (air movement) at 0ms, 800→1700Hz, 170ms, gain 0.2, pan -0.08→0.1

### `save` — Save
- **Motion** (679 ms, hover/focus + press): Disk presses down as it writes; the shutter slides aside and back.
  - `disk` @ (12, 20.2), +0ms: 90ms cubic-bezier(.5,0,.85,.35) → sy 0.95 · spring k420/c15 → rest
  - `sh` @ (10.8, 5.8), +40ms: 130ms cubic-bezier(.2,.8,.25,1) → x 1.4 · spring k380/c17 → rest
- **Sound**: click (mechanical switch) at 90ms, 2000Hz, 12ms, gain 0.35, pan 0; digital (restrained digital tone) at 210ms, 880Hz notes 0,4, 50ms, gain 0.18, pan 0

### `scan` — Scan
- **Motion** (875 ms, hover/focus + press): Viewfinder corners lock on one after another, clockwise, then relax.
  - `c0` @ (12, 12), +0ms: 130ms cubic-bezier(.2,.8,.25,1) → x 0.8, y 0.8 · spring k340/c14 → rest
  - `c1` @ (12, 12), +45ms: 130ms cubic-bezier(.2,.8,.25,1) → x -0.8, y 0.8 · spring k340/c14 → rest
  - `c2` @ (12, 12), +90ms: 130ms cubic-bezier(.2,.8,.25,1) → x -0.8, y -0.8 · spring k340/c14 → rest
  - `c3` @ (12, 12), +135ms: 130ms cubic-bezier(.2,.8,.25,1) → x 0.8, y -0.8 · spring k340/c14 → rest
- **Sound**: air (air movement) at 0ms, 1800→700Hz, 140ms, gain 0.18, pan 0; tick (muted metal) at 130ms, 2000Hz, 35ms, gain 0.2, pan 0

### `search` — Search
- **Motion** (911 ms, hover/focus + press): Lens makes one purposeful scanning arc; the handle follows rigidly.
  - `lens` @ (10.6, 10.6), +0ms: 160ms cubic-bezier(.6,0,.35,1) → x -1.1, y -0.6 · 190ms cubic-bezier(.6,0,.35,1) → x 1, y 0.3 · spring k240/c15 → rest
- **Sound**: glass (glass) at 350ms, 3200Hz, 70ms, gain 0.28, pan -0.1→0.1

### `send` — Send
- **Motion** (868 ms, hover/focus + press): Paper plane glides forward along its heading (up-right), then drifts back to rest.
  - `pl` @ (12, 12), +0ms: 80ms cubic-bezier(.5,0,.85,.35) → x -0.6, y 0.6 · 190ms cubic-bezier(.2,.8,.25,1) → x 2, y -2 · spring k220/c14 → rest
- **Sound**: air (air movement) at 80ms, 800→2600Hz, 200ms, gain 0.153, pan -0.1→0.2

### `settings` — Settings
- **Motion** (520 ms, hover/focus + press): Gear turns exactly one tooth (45°) with mechanical easing and locks into place.
  - `gear` @ (12, 12), +0ms: 520ms cubic-bezier(.75,0,.2,1) → r 45 (ends on 45° symmetry)
- **Sound**: tick (muted metal) at 60ms, 1900Hz, 40ms, gain 0.178, pan 0; tick (muted metal) at 490ms, 1600Hz, 55ms, gain 0.211, pan 0

### `settings-2` — Settings2
- **Motion** (702 ms, hover/focus + press): Both toggle knobs slide inward along their rails like switches being adjusted, then snap back.
  - `k1` @ (16.8, 7.5), +0ms: 140ms cubic-bezier(.2,.8,.25,1) → x -2.6 · spring k380/c16 → rest
  - `k2` @ (7.2, 16.5), +70ms: 140ms cubic-bezier(.2,.8,.25,1) → x 2.6 · spring k380/c16 → rest
- **Sound**: click (mechanical switch) at 140ms, 2200Hz, 12ms, gain 0.25, pan 0.1; click (mechanical switch) at 210ms, 2600Hz, 12ms, gain 0.25, pan -0.1

### `share` — Share
- **Motion** (800 ms, hover/focus + press): Arrow lifts up and out of the box — sent onward — and eases back in.
  - `ar` @ (12, 9), +0ms: 90ms cubic-bezier(.5,0,.85,.35) → y 0.8 · 160ms cubic-bezier(.2,.8,.25,1) → y -1.8 · spring k300/c14 → rest
- **Sound**: air (air movement) at 90ms, 700→2100Hz, 170ms, gain 0.22, pan 0

### `share-2` — Share2
- **Motion** (925 ms, hover/focus + press): Source node pulses; the signal travels along both links and each recipient node pops in turn.
  - `src` @ (6, 12), +0ms: 90ms cubic-bezier(.2,.8,.25,1) → s 1.2 · spring k380/c13 → rest
  - `n1` @ (18, 5.6), +140ms: 90ms cubic-bezier(.2,.8,.25,1) → s 1.22 · spring k380/c13 → rest
  - `n2` @ (18, 18.4), +200ms: 90ms cubic-bezier(.2,.8,.25,1) → s 1.22 · spring k380/c13 → rest
- **Sound**: pop (bubble) at 90ms, 520→700Hz, 50ms, gain 0.26, pan -0.15; pop (bubble) at 230ms, 700→980Hz, 50ms, gain 0.24, pan 0.15; pop (bubble) at 290ms, 640→900Hz, 50ms, gain 0.24, pan 0.15

### `shield-check` — ShieldCheck
- **Motion** (743 ms, hover/focus + press): Check stroke retracts and draws in with a crisp completion. Shield lifts slightly as if raised.
  - `sh` @ (12, 21), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → y -0.9 · spring k320/c14 → rest
  - `g` @ (12, 11.7), +90ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: metal (bell metal) at 120ms, 560Hz, 110ms, gain 0.18, pan 0; glass (glass) at 430ms, 2900Hz, 120ms, gain 0.4, pan 0

### `shield-exclamation-point` — ShieldExclamationPoint (aliases: `shield-alert`)
- **Motion** (775 ms, hover/focus + press): Exclamation lifts and drops back with a short firm landing. Shield lifts slightly as if raised.
  - `sh` @ (12, 21), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → y -0.9 · spring k320/c14 → rest
  - `g` @ (12, 11.7), +90ms: 110ms cubic-bezier(.2,.8,.25,1) → y -2 · spring k460/c15 → rest
- **Sound**: metal (bell metal) at 120ms, 560Hz, 110ms, gain 0.18, pan 0; wood (wood) at 260ms, 560Hz, 55ms, gain 0.45, pan 0

### `shield-x` — ShieldX
- **Motion** (743 ms, hover/focus + press): Two strokes redraw in sequence and cross — firm, no shake. Shield lifts slightly as if raised.
  - `sh` @ (12, 21), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → y -0.9 · spring k320/c14 → rest
  - `g` @ (12, 11.7), +90ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: metal (bell metal) at 120ms, 560Hz, 110ms, gain 0.18, pan 0; wood (wood) at 320ms, 380Hz, 45ms, gain 0.35, pan 0; wood (wood) at 450ms, 330Hz, 55ms, gain 0.38, pan 0

### `shrink` — Shrink
- **Motion** (740 ms, hover/focus + press): Four arrows pull in toward the centre and spring back.
  - `c0` @ (12, 12), +0ms: 130ms cubic-bezier(.2,.8,.25,1) → x 0.9, y 0.9 · spring k340/c14 → rest
  - `c1` @ (12, 12), +0ms: 130ms cubic-bezier(.2,.8,.25,1) → x -0.9, y 0.9 · spring k340/c14 → rest
  - `c2` @ (12, 12), +0ms: 130ms cubic-bezier(.2,.8,.25,1) → x -0.9, y -0.9 · spring k340/c14 → rest
  - `c3` @ (12, 12), +0ms: 130ms cubic-bezier(.2,.8,.25,1) → x 0.9, y -0.9 · spring k340/c14 → rest
- **Sound**: air (air movement) at 0ms, 1800→700Hz, 140ms, gain 0.18, pan 0; tick (muted metal) at 130ms, 2000Hz, 35ms, gain 0.2, pan 0

### `sliders-horizontal` — SlidersHorizontal
- **Motion** (850 ms, hover/focus + press): Each slider knob slides along its track to a new value and springs back, staggered top to bottom.
  - `k1` @ (15, 6.5), +0ms: 150ms cubic-bezier(.2,.8,.25,1) → x -3 · spring k260/c14 → rest
  - `k2` @ (8, 12), +60ms: 150ms cubic-bezier(.2,.8,.25,1) → x 3 · spring k260/c14 → rest
  - `k3` @ (13, 17.5), +120ms: 150ms cubic-bezier(.2,.8,.25,1) → x -2.4 · spring k260/c14 → rest
- **Sound**: tick (muted metal) at 150ms, 2100Hz, 35ms, gain 0.2, pan 0; tick (muted metal) at 210ms, 2500Hz, 35ms, gain 0.2, pan 0; tick (muted metal) at 270ms, 2900Hz, 35ms, gain 0.2, pan 0

### `sparkles` — Sparkles
- **Motion** (916 ms, hover/focus + press): Big sparkle glints a quarter-turn; the small one and the plus twinkle after it.
  - `big` @ (10, 13), +0ms: 180ms cubic-bezier(.2,.8,.25,1) → r 45, s 1.12 · spring k354/c16.3 → r 90 (ends on 90° symmetry)
  - `sm` @ (18.6, 5.4), +120ms: 90ms cubic-bezier(.2,.8,.25,1) → s 1.5 · spring k544/c14 → rest
  - `dot` @ (19, 18.6), +190ms: 80ms cubic-bezier(.2,.8,.25,1) → s 1.5 · spring k544/c14 → rest
- **Sound**: glass (glass) at 0ms, 3400Hz, 160ms, gain 0.292, pan 0; glass (glass) at 210ms, 4600Hz, 110ms, gain 0.234, pan 0; glass (glass) at 270ms, 5400Hz, 90ms, gain 0.175, pan 0

### `square-menu` — SquareMenu (aliases: `menu-square`)
- **Motion** (785 ms, hover/focus + press): Inner lines cascade right inside the square and settle.
  - `a` @ (12, 8.2), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → x 1.2 · spring k380/c15 → rest
  - `b` @ (12, 12), +50ms: 110ms cubic-bezier(.2,.8,.25,1) → x 1.2 · spring k380/c15 → rest
  - `c` @ (12, 15.8), +100ms: 110ms cubic-bezier(.2,.8,.25,1) → x 1.2 · spring k380/c15 → rest
- **Sound**: paper (paper) at 0ms, 3800Hz, 110ms, gain 0.359, pan 0

### `square-pen` — SquarePen (aliases: `edit`)
- **Motion** (752 ms, hover/focus + press): Pen makes a short signature stroke over the page and lifts.
  - `pen` @ (10, 14), +0ms: 80ms cubic-bezier(.2,.8,.25,1) → x -0.8, y 0.7 · 80ms cubic-bezier(.2,.8,.25,1) → x 0.5, y 0 · 80ms cubic-bezier(.2,.8,.25,1) → x -0.6, y 0.6 · spring k320/c17 → rest
- **Sound**: scratch (pen on paper) at 40ms, 4600Hz, 230ms, gain 0.3, pan 0

### `sun` — Sun
- **Motion** (831 ms, hover/focus + press): Rays turn one step (45°) and lock while the core gives a warm breath.
  - `rays` @ (12, 12), +0ms: 160ms cubic-bezier(.2,.8,.25,1) → s 1.1, r 16 · spring k220/c13 → r 45 (ends on 45° symmetry)
  - `core` @ (12, 12), +40ms: 140ms cubic-bezier(.2,.8,.25,1) → s 1.12 · spring k300/c13 → rest
- **Sound**: glass (glass) at 180ms, 2100Hz, 220ms, gain 0.22, pan 0

### `sun-medium` — SunMedium
- **Motion** (858 ms, hover/focus + press): Shorter rays extend outward like the light brightening, then retract.
  - `rays` @ (12, 12), +0ms: 150ms cubic-bezier(.2,.8,.25,1) → s 1.18 · spring k280/c12 → rest
  - `core` @ (12, 12), +30ms: 140ms cubic-bezier(.2,.8,.25,1) → s 1.08 · spring k300/c14 → rest
- **Sound**: glass (glass) at 150ms, 1900Hz, 180ms, gain 0.2, pan 0

### `sun-moon` — SunMoon
- **Motion** (897 ms, hover/focus + press): Day turns toward night: the rays swing back around the disc as the shadowed crescent rocks, then both settle.
  - `rays` @ (12, 12), +0ms: 200ms cubic-bezier(.6,0,.35,1) → r -30 · spring k200/c12 → rest
  - `night` @ (12, 12), +60ms: 180ms cubic-bezier(.6,0,.35,1) → r 25 · spring k200/c12 → rest
- **Sound**: glass (glass) at 0ms, 2200Hz, 160ms, gain 0.298, pan 0; glass (glass) at 140ms, 1320Hz, 220ms, gain 0.261, pan 0

### `timer` — Timer
- **Motion** (730 ms, hover/focus + press): Start button presses, then the hand sweeps one full lap and stops.
  - `btn` @ (12, 2.8), +0ms: 80ms cubic-bezier(.5,0,.85,.35) → y 1 · spring k520/c20 → rest
  - `hand` @ (12, 13.6), +90ms: 640ms cubic-bezier(.6,0,.35,1) → r 360 (ends on 360° symmetry)
- **Sound**: click (mechanical switch) at 80ms, 2400Hz, 12ms, gain 0.199, pan 0; tick (muted metal) at 720ms, 2600Hz, 35ms, gain 0.142, pan 0

### `trash` — Trash (aliases: `trash-2`)
- **Motion** (743 ms, hover/focus + press): Lid pivots open on its right hinge, holds, and drops shut; the can stays anchored.
  - `lid` @ (20.2, 6), +0ms: 160ms cubic-bezier(.2,.8,.25,1) → r -24 · 70ms linear → r -24 · 110ms cubic-bezier(.5,0,.85,.35) → rest · spring k560/c22 → rest
- **Sound**: tick (muted metal) at 60ms, 1300Hz, 40ms, gain 0.2, pan 0; metal (bell metal) at 340ms, 680Hz, 140ms, gain 0.3, pan 0

### `triangle-exclamation-point` — TriangleExclamationPoint (aliases: `alert-triangle`, `triangle-alert`)
- **Motion** (775 ms, hover/focus + press): Exclamation lifts and drops back with a short firm landing. Warning sign braces from its base.
  - `tri` @ (12, 20.3), +0ms: 90ms cubic-bezier(.5,0,.85,.35) → sy 0.93 · spring k420/c13 → rest
  - `g` @ (12, 13.7), +90ms: 110ms cubic-bezier(.2,.8,.25,1) → y -2 · spring k460/c15 → rest
- **Sound**: wood (wood) at 260ms, 560Hz, 55ms, gain 0.45, pan 0

### `undo-2` — Undo2
- **Motion** (893 ms, hover/focus + press): Arrow rewinds — swings counter-clockwise around its curve — and springs back.
  - `ar` @ (14.8, 14.4), +0ms: 170ms cubic-bezier(.2,.8,.25,1) → r -16 · spring k240/c12 → rest
- **Sound**: air (air movement) at 0ms, 1800→700Hz, 160ms, gain 0.2, pan 0.1→-0.1

### `upload` — Upload
- **Motion** (814 ms, hover/focus + press): Arrow dips into the tray, then rises with a soft lift and settles.
  - `ar` @ (12, 10), +0ms: 100ms cubic-bezier(.5,0,.85,.35) → y 1 · 170ms cubic-bezier(.2,.8,.25,1) → y -1.8 · spring k300/c15 → rest
  - `tray` @ (12, 20), +70ms: 60ms cubic-bezier(.2,.8,.25,1) → sy 0.9 · spring k460/c15 → rest
- **Sound**: air (air movement) at 100ms, 600→2000Hz, 190ms, gain 0.24, pan 0

### `wand` — Wand
- **Motion** (888 ms, hover/focus + press): Wand flicks from the wrist and a small burst of rays flares at its tip.
  - `w` @ (3.6, 20.4), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → r -10 · spring k320/c12 → rest
  - `rays` @ (17.8, 6.2), +90ms: 80ms cubic-bezier(.5,0,.85,.35) → s 0.4 · spring k452/c12 → rest
- **Sound**: air (air movement) at 0ms, 1400→3000Hz, 90ms, gain 0.16, pan 0; glass (glass) at 170ms, 4200Hz, 160ms, gain 0.2, pan 0

### `wand-sparkles` — WandSparkles
- **Motion** (889 ms, hover/focus + press): Wand flicks; sparkles twinkle on either side in turn.
  - `w` @ (3.4, 20.6), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → r -8 · spring k320/c12 → rest
  - `s1` @ (6.6, 5.6), +80ms: 140ms cubic-bezier(.2,.8,.25,1) → r 45, s 1.3 · spring k260/c13 → r 90 (ends on 90° symmetry)
  - `s2` @ (19.2, 15.6), +160ms: 140ms cubic-bezier(.2,.8,.25,1) → r 45, s 1.3 · spring k260/c13 → r 90 (ends on 90° symmetry)
- **Sound**: air (air movement) at 0ms, 1400→3000Hz, 90ms, gain 0.14, pan 0; glass (glass) at 220ms, 4000Hz, 130ms, gain 0.18, pan 0; glass (glass) at 300ms, 5000Hz, 110ms, gain 0.15, pan 0

### `x` — X
- **Motion** (400 ms, hover/focus + press): The two strokes redraw in sequence and cross — decisive, with no aggressive shake.
  - `x` @ (12, 12), +0ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 320ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: wood (wood) at 240ms, 380Hz, 45ms, gain 0.3, pan 0; wood (wood) at 380ms, 330Hz, 55ms, gain 0.34, pan 0

## 2. User accounts, authentication & profiles

### `at-sign` — AtSign
- **Motion** (590 ms, hover/focus + press): The @ writes itself: inner loop, then the outer swirl.
  - `at` @ (12, 12), +0ms: 70ms cubic-bezier(.5,0,.85,.35) → draw 0 · 520ms cubic-bezier(.6,0,.35,1) → rest
- **Sound**: scratch (pen on paper) at 70ms, 5000Hz, 300ms, gain 0.22, pan 0

### `award` — Award
- **Motion** (795 ms, hover/focus + press): Medallion turns on its ribbon to flash its face, then settles front-on.
  - `med` @ (12, 8.8), +0ms: 150ms cubic-bezier(.5,0,.85,.35) → sx 0.1 · 170ms cubic-bezier(.2,.8,.25,1) → rest · spring k400/c18 → rest
  - `rib` @ (12, 18), +60ms: 110ms cubic-bezier(.2,.8,.25,1) → sy 1.05 · spring k360/c14 → rest
- **Sound**: metal (bell metal) at 150ms, 1600Hz, 180ms, gain 0.22, pan 0

### `badge` — Badge
- **Motion** (460 ms, hover/focus + press): Seal turns one scallop like a stamp being pressed, locking on its symmetry.
  - `seal` @ (12, 12), +0ms: 120ms cubic-bezier(.5,0,.85,.35) → s 0.94, r 6 · 340ms cubic-bezier(.75,0,.2,1) → r 36 (ends on 36° symmetry)
- **Sound**: tick (muted metal) at 120ms, 1900Hz, 45ms, gain 0.216, pan 0; tick (muted metal) at 430ms, 2300Hz, 45ms, gain 0.185, pan 0

### `badge-check` — BadgeCheck
- **Motion** (470 ms, hover/focus + press): Check stroke retracts and draws in with a crisp completion. Seal rotates one scallop and locks.
  - `seal` @ (12, 12), +0ms: 380ms cubic-bezier(.75,0,.2,1) → r 36 (ends on 36° symmetry)
  - `g` @ (12, 12), +90ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: tick (muted metal) at 340ms, 2100Hz, 40ms, gain 0.25, pan 0; glass (glass) at 430ms, 2900Hz, 120ms, gain 0.4, pan 0

### `circle-user` — CircleUser
- **Motion** (767 ms, hover/focus + press): Head nods inside the avatar ring.
  - `head` @ (12, 13.4), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → y 0.9 · spring k360/c13 → rest
- **Sound**: pop (bubble) at 120ms, 420→640Hz, 60ms, gain 0.3, pan 0

### `contact` — Contact
- **Motion** (811 ms, hover/focus + press): Address card tips forward on its rings and the contact inside nods.
  - `card` @ (12, 20.4), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → sy 0.96 · spring k340/c14 → rest
  - `person` @ (12, 13), +80ms: 110ms cubic-bezier(.2,.8,.25,1) → y 0.6 · spring k380/c14 → rest
- **Sound**: paper (paper) at 0ms, 3200Hz, 90ms, gain 0.6, pan 0

### `contact-round` — ContactRound
- **Motion** (811 ms, hover/focus + press): Address card tips on its rings; the round avatar inside nods.
  - `card` @ (12, 20.4), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → sy 0.96 · spring k340/c14 → rest
  - `person` @ (12, 13), +80ms: 110ms cubic-bezier(.2,.8,.25,1) → y 0.6 · spring k380/c14 → rest
- **Sound**: paper (paper) at 0ms, 3200Hz, 90ms, gain 0.6, pan 0

### `crown` — Crown
- **Motion** (829 ms, hover/focus + press): Crown is lifted and set down with a regal little tilt.
  - `cr` @ (12, 20.6), +0ms: 130ms cubic-bezier(.2,.8,.25,1) → y -1.6, r -6 · 110ms cubic-bezier(.5,0,.85,.35) → rest · spring k420/c15 → rest
- **Sound**: glass (glass) at 240ms, 2200Hz, 200ms, gain 0.24, pan 0

### `fingerprint-pattern` — FingerprintPattern (aliases: `fingerprint`)
- **Motion** (545 ms, hover/focus + press): Ridges are read from the centre outward, each redrawing in sequence like a sensor scan.
  - `r0` @ (12, 12), +0ms: 60ms cubic-bezier(.5,0,.85,.35) → draw 0 · 260ms cubic-bezier(.2,.8,.25,1) → rest
  - `r1` @ (12, 12), +45ms: 60ms cubic-bezier(.5,0,.85,.35) → draw 0 · 260ms cubic-bezier(.2,.8,.25,1) → rest
  - `r2` @ (12, 12), +90ms: 60ms cubic-bezier(.5,0,.85,.35) → draw 0 · 260ms cubic-bezier(.2,.8,.25,1) → rest
  - `r3` @ (12, 12), +135ms: 60ms cubic-bezier(.5,0,.85,.35) → draw 0 · 260ms cubic-bezier(.2,.8,.25,1) → rest
  - `r4` @ (12, 12), +180ms: 60ms cubic-bezier(.5,0,.85,.35) → draw 0 · 260ms cubic-bezier(.2,.8,.25,1) → rest
  - `r5` @ (12, 12), +225ms: 60ms cubic-bezier(.5,0,.85,.35) → draw 0 · 260ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: digital (restrained digital tone) at 545ms, 1320Hz notes 0,7, 55ms, gain 0.132, pan 0

### `id-card` — IdCard
- **Motion** (793 ms, hover/focus + press): ID card flips edge-on and back, as if shown at a checkpoint.
  - `card` @ (12, 12), +0ms: 150ms cubic-bezier(.5,0,.85,.35) → sx 0.08 · 170ms cubic-bezier(.2,.8,.25,1) → rest · spring k400/c18 → rest
- **Sound**: paper (paper) at 150ms, 3200Hz, 70ms, gain 0.175, pan 0; click (mechanical switch) at 320ms, 2200Hz, 12ms, gain 0.14, pan 0

### `key` — Key
- **Motion** (800 ms, hover/focus + press): Key slides into the lock along its shaft, then turns — insert and twist — and returns.
  - `k` @ (8, 16), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → x 0.9, y -0.9 · 140ms cubic-bezier(.2,.8,.25,1) → x 0.9, y -0.9, r -14 · spring k300/c14 → rest
- **Sound**: tick (muted metal) at 110ms, 2200Hz, 40ms, gain 0.14, pan 0; click (mechanical switch) at 250ms, 1800Hz, 12ms, gain 0.164, pan 0

### `key-round` — KeyRound
- **Motion** (800 ms, hover/focus + press): Round-bow key slides in and turns, then returns.
  - `k` @ (8, 16), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → x 0.9, y -0.9 · 140ms cubic-bezier(.2,.8,.25,1) → x 0.9, y -0.9, r -14 · spring k300/c14 → rest
- **Sound**: tick (muted metal) at 110ms, 2300Hz, 40ms, gain 0.139, pan 0; click (mechanical switch) at 250ms, 1900Hz, 12ms, gain 0.162, pan 0

### `key-square` — KeySquare
- **Motion** (800 ms, hover/focus + press): Square-bow key slides in and turns, then returns.
  - `k` @ (8, 16), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → x 0.9, y -0.9 · 140ms cubic-bezier(.2,.8,.25,1) → x 0.9, y -0.9, r -14 · spring k300/c14 → rest
- **Sound**: tick (muted metal) at 110ms, 2100Hz, 40ms, gain 0.14, pan 0; click (mechanical switch) at 250ms, 1700Hz, 12ms, gain 0.164, pan 0

### `lock` — Lock
- **Motion** (619 ms, hover/focus + press): Shackle lifts and drops shut; the body stays stable.
  - `shk` @ (12, 10.4), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → y -1.9 · 90ms cubic-bezier(.5,0,.85,.35) → rest · spring k560/c20 → rest
- **Sound**: click (mechanical switch) at 210ms, 2300Hz, 12ms, gain 0.22, pan 0; tick (muted metal) at 218ms, 1500Hz, 40ms, gain 0.122, pan 0

### `lock-keyhole` — LockKeyhole
- **Motion** (619 ms, hover/focus + press): Shackle lifts and drops shut over the keyhole; the body holds still.
  - `shk` @ (12, 10.4), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → y -1.9 · 90ms cubic-bezier(.5,0,.85,.35) → rest · spring k560/c20 → rest
- **Sound**: click (mechanical switch) at 210ms, 2300Hz, 12ms, gain 0.45, pan 0

### `lock-keyhole-open` — LockKeyholeOpen
- **Motion** (778 ms, hover/focus + press): Shackle springs free from the keyhole lock and settles open.
  - `shk` @ (8, 10.4), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → y -1.6, r -8 · spring k346/c12 → rest
- **Sound**: tick (muted metal) at 0ms, 1700Hz, 50ms, gain 0.6, pan 0

### `lock-open` — LockOpen (aliases: `unlock`)
- **Motion** (778 ms, hover/focus + press): Shackle visibly releases — springs up and swings open — then settles.
  - `shk` @ (8, 10.4), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → y -1.6, r -8 · spring k346/c12 → rest
- **Sound**: tick (muted metal) at 0ms, 1700Hz, 50ms, gain 0.35, pan 0; metal (bell metal) at 110ms, 900Hz, 90ms, gain 0.14, pan 0

### `log-in` — LogIn
- **Motion** (710 ms, hover/focus + press): Arrow steps in through the doorway, the frame gives a small latch nudge, and the arrow eases back.
  - `ar` @ (10, 12), +0ms: 160ms cubic-bezier(.2,.8,.25,1) → x 2 · spring k300/c14 → rest
  - `door` @ (18, 12), +140ms: 60ms cubic-bezier(.5,0,.85,.35) → x 0.5 · spring k480/c18 → rest
- **Sound**: click (mechanical switch) at 200ms, 1800Hz, 12ms, gain 0.35, pan 0.1

### `log-out` — LogOut
- **Motion** (806 ms, hover/focus + press): Arrow slides out of the doorway to the right and drifts back; the frame stays.
  - `ar` @ (14, 12), +0ms: 80ms cubic-bezier(.5,0,.85,.35) → x -0.5 · 160ms cubic-bezier(.2,.8,.25,1) → x 2 · spring k280/c14 → rest
- **Sound**: air (air movement) at 80ms, 800→1900Hz, 150ms, gain 0.2, pan 0→0.18

### `scan-eye` — ScanEye
- **Motion** (741 ms, hover/focus + press): Viewfinder locks on; the eye blinks once to confirm the scan.
  - `vf` @ (12, 12), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → s 0.9 · spring k380/c14 → rest
  - `eye` @ (12, 12), +140ms: 90ms cubic-bezier(.5,0,.85,.35) → sy 0.1 · spring k420/c19 → rest
- **Sound**: digital (restrained digital tone) at 689ms, 1320Hz notes 0,7, 55ms, gain 0.18, pan 0

### `scan-face` — ScanFace
- **Motion** (741 ms, hover/focus + press): Viewfinder locks onto the face, which answers with a smile.
  - `vf` @ (12, 12), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → s 0.9 · spring k380/c14 → rest
  - `smile` @ (12, 14.4), +140ms: 60ms cubic-bezier(.5,0,.85,.35) → draw 0 · 240ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: digital (restrained digital tone) at 440ms, 1320Hz notes 0,4,7, 50ms, gain 0.18, pan 0

### `shield` — Shield
- **Motion** (794 ms, hover/focus + press): Shield lifts and braces, landing with a firm metallic settle.
  - `sh` @ (12, 21), +0ms: 130ms cubic-bezier(.2,.8,.25,1) → y -1.3, s 1.03 · spring k320/c13 → rest
- **Sound**: metal (bell metal) at 170ms, 520Hz, 170ms, gain 0.26, pan 0

### `shield-ban` — ShieldBan
- **Motion** (743 ms, hover/focus + press): Slash draws across. Shield lifts slightly as if raised.
  - `sh` @ (12, 21), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → y -0.9 · spring k320/c14 → rest
  - `g` @ (12, 11.8), +90ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 260ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: metal (bell metal) at 120ms, 560Hz, 110ms, gain 0.112, pan 0; click (mechanical switch) at 430ms, 1800Hz, 12ms, gain 0.187, pan 0

### `shield-check` — ShieldCheck
- **Motion** (743 ms, hover/focus + press): Check stroke retracts and draws in with a crisp completion. Shield lifts slightly as if raised.
  - `sh` @ (12, 21), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → y -0.9 · spring k320/c14 → rest
  - `g` @ (12, 11.7), +90ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: metal (bell metal) at 120ms, 560Hz, 110ms, gain 0.18, pan 0; glass (glass) at 430ms, 2900Hz, 120ms, gain 0.4, pan 0

### `shield-exclamation-point` — ShieldExclamationPoint (aliases: `shield-alert`)
- **Motion** (775 ms, hover/focus + press): Exclamation lifts and drops back with a short firm landing. Shield lifts slightly as if raised.
  - `sh` @ (12, 21), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → y -0.9 · spring k320/c14 → rest
  - `g` @ (12, 11.7), +90ms: 110ms cubic-bezier(.2,.8,.25,1) → y -2 · spring k460/c15 → rest
- **Sound**: metal (bell metal) at 120ms, 560Hz, 110ms, gain 0.18, pan 0; wood (wood) at 260ms, 560Hz, 55ms, gain 0.45, pan 0

### `shield-off` — ShieldOff
- **Motion** (743 ms, hover/focus + press): Disable slash draws across with a knockout gap; the object settles still. Shield lifts slightly as if raised.
  - `sh` @ (12, 21), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → y -0.9 · spring k320/c14 → rest
  - `off` @ (12, 12), +0ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: metal (bell metal) at 120ms, 560Hz, 110ms, gain 0.084, pan 0; click (mechanical switch) at 350ms, 1500Hz, 12ms, gain 0.164, pan 0; rubber (rubber / soft contact) at 380ms, 120Hz, 70ms, gain 0.117, pan 0

### `shield-user` — ShieldUser
- **Motion** (847 ms, hover/focus + press): Small figure gives a quick nod. Shield lifts slightly as if raised.
  - `sh` @ (12, 21), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → y -0.9 · spring k320/c14 → rest
  - `g` @ (12, 11.4), +90ms: 110ms cubic-bezier(.2,.8,.25,1) → y 0.8, s 0.94 · spring k360/c13 → rest
- **Sound**: metal (bell metal) at 120ms, 560Hz, 110ms, gain 0.18, pan 0; pop (bubble) at 200ms, 480→720Hz, 60ms, gain 0.3, pan 0

### `user` — User
- **Motion** (767 ms, hover/focus + press): Head gives a single friendly nod; shoulders stay grounded.
  - `head` @ (12, 12.4), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → y 1, r 0 · spring k360/c13 → rest
- **Sound**: pop (bubble) at 120ms, 420→640Hz, 70ms, gain 0.32, pan 0

### `user-check` — UserCheck
- **Motion** (731 ms, hover/focus + press): Check stroke retracts and draws in with a crisp completion. The figure nods to acknowledge.
  - `head` @ (12, 12.4), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → y 0.8 · spring k380/c14 → rest
  - `mod` @ (18, 18), +90ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: glass (glass) at 430ms, 2900Hz, 120ms, gain 0.4, pan 0

### `user-cog` — UserCog
- **Motion** (731 ms, hover/focus + press): Cog turns one tooth with mechanical easing and locks. The figure nods to acknowledge.
  - `head` @ (12, 12.4), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → y 0.8 · spring k380/c14 → rest
  - `mod` @ (18, 18), +90ms: 480ms cubic-bezier(.75,0,.2,1) → r 60 (ends on 60° symmetry)
- **Sound**: tick (muted metal) at 510ms, 2200Hz, 40ms, gain 0.161, pan 0; tick (muted metal) at 570ms, 1900Hz, 50ms, gain 0.141, pan 0

### `user-minus` — UserMinus
- **Motion** (731 ms, hover/focus + press): Minus contracts toward its centre and springs back to width. The figure nods to acknowledge.
  - `head` @ (12, 12.4), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → y 0.8 · spring k380/c14 → rest
  - `mod` @ (18, 18), +90ms: 100ms cubic-bezier(.5,0,.85,.35) → sx 0.15 · spring k340/c17 → rest
- **Sound**: pop (bubble) at 190ms, 720→420Hz, 60ms, gain 0.36, pan 0

### `user-pen` — UserPen
- **Motion** (810 ms, hover/focus + press): Pen makes three short writing strokes and lifts. The figure nods to acknowledge.
  - `head` @ (12, 12.4), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → y 0.8 · spring k380/c14 → rest
  - `mod` @ (18, 18), +90ms: 80ms cubic-bezier(.2,.8,.25,1) → x -0.6, y 0.5 · 80ms cubic-bezier(.2,.8,.25,1) → x 0.3, y 0 · 80ms cubic-bezier(.2,.8,.25,1) → x -0.3, y 0.45 · spring k320/c18 → rest
- **Sound**: scratch (pen on paper) at 130ms, 4600Hz, 220ms, gain 0.35, pan 0

### `user-plus` — UserPlus
- **Motion** (731 ms, hover/focus + press): Plus redraws vertical then horizontal stroke, settling with a soft pop. The figure nods to acknowledge.
  - `head` @ (12, 12.4), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → y 0.8 · spring k380/c14 → rest
  - `mod` @ (18, 18), +90ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: pop (bubble) at 410ms, 560→980Hz, 60ms, gain 0.4, pan 0

### `user-round` — UserRound
- **Motion** (767 ms, hover/focus + press): Round avatar nods once; the shoulders stay grounded.
  - `head` @ (12, 12.4), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → y 1, s 0.96 · spring k360/c13 → rest
- **Sound**: pop (bubble) at 120ms, 440→660Hz, 70ms, gain 0.3, pan 0

### `user-round-check` — UserRoundCheck
- **Motion** (731 ms, hover/focus + press): Check stroke retracts and draws in with a crisp completion. Avatar nods to acknowledge.
  - `head` @ (12, 12.4), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → y 0.8 · spring k380/c14 → rest
  - `mod` @ (18, 18), +90ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: glass (glass) at 430ms, 2900Hz, 120ms, gain 0.4, pan 0

### `user-round-cog` — UserRoundCog
- **Motion** (731 ms, hover/focus + press): Cog turns one tooth with mechanical easing and locks. Avatar nods to acknowledge.
  - `head` @ (12, 12.4), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → y 0.8 · spring k380/c14 → rest
  - `mod` @ (18, 18), +90ms: 480ms cubic-bezier(.75,0,.2,1) → r 60 (ends on 60° symmetry)
- **Sound**: tick (muted metal) at 510ms, 2200Hz, 40ms, gain 0.161, pan 0; tick (muted metal) at 570ms, 1900Hz, 50ms, gain 0.141, pan 0

### `user-round-minus` — UserRoundMinus
- **Motion** (731 ms, hover/focus + press): Minus contracts toward its centre and springs back to width. Avatar nods to acknowledge.
  - `head` @ (12, 12.4), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → y 0.8 · spring k380/c14 → rest
  - `mod` @ (18, 18), +90ms: 100ms cubic-bezier(.5,0,.85,.35) → sx 0.15 · spring k340/c17 → rest
- **Sound**: pop (bubble) at 190ms, 720→420Hz, 60ms, gain 0.36, pan 0

### `user-round-plus` — UserRoundPlus
- **Motion** (731 ms, hover/focus + press): Plus redraws vertical then horizontal stroke, settling with a soft pop. Avatar nods to acknowledge.
  - `head` @ (12, 12.4), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → y 0.8 · spring k380/c14 → rest
  - `mod` @ (18, 18), +90ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: pop (bubble) at 410ms, 560→980Hz, 60ms, gain 0.4, pan 0

### `user-round-x` — UserRoundX
- **Motion** (731 ms, hover/focus + press): Two strokes redraw in sequence and cross — firm, no shake. Avatar nods to acknowledge.
  - `head` @ (12, 12.4), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → y 0.8 · spring k380/c14 → rest
  - `mod` @ (18, 18), +90ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: wood (wood) at 320ms, 380Hz, 45ms, gain 0.35, pan 0; wood (wood) at 450ms, 330Hz, 55ms, gain 0.38, pan 0

### `user-search` — UserSearch
- **Motion** (939 ms, hover/focus + press): Small lens makes one scanning loop; handle follows rigidly. The figure nods to acknowledge.
  - `head` @ (12, 12.4), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → y 0.8 · spring k443/c15.1 → rest
  - `mod` @ (18, 18), +90ms: 150ms cubic-bezier(.6,0,.35,1) → x -0.9, y -0.5 · 170ms cubic-bezier(.6,0,.35,1) → x 0.8, y 0.3 · spring k303/c16.2 → rest
- **Sound**: glass (glass) at 410ms, 3400Hz, 60ms, gain 0.401, pan 0

### `user-x` — UserX
- **Motion** (731 ms, hover/focus + press): Two strokes redraw in sequence and cross — firm, no shake. The figure nods to acknowledge.
  - `head` @ (12, 12.4), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → y 0.8 · spring k380/c14 → rest
  - `mod` @ (18, 18), +90ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: wood (wood) at 320ms, 380Hz, 45ms, gain 0.35, pan 0; wood (wood) at 450ms, 330Hz, 55ms, gain 0.38, pan 0

### `users` — Users
- **Motion** (894 ms, hover/focus + press): Front person nods, then the one behind leans in to join — a group acknowledging.
  - `fh` @ (9, 11.8), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → y 0.9 · spring k360/c13 → rest
  - `back` @ (17, 20), +110ms: 120ms cubic-bezier(.2,.8,.25,1) → x -0.8, y 0.4 · spring k320/c13 → rest
- **Sound**: pop (bubble) at 110ms, 420→620Hz, 60ms, gain 0.26, pan -0.1; pop (bubble) at 230ms, 520→760Hz, 60ms, gain 0.22, pan 0.12

### `users-round` — UsersRound
- **Motion** (894 ms, hover/focus + press): Front avatar nods, then the second leans in beside it.
  - `fh` @ (9, 11.8), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → y 0.9 · spring k360/c13 → rest
  - `back` @ (17, 20), +110ms: 120ms cubic-bezier(.2,.8,.25,1) → x -0.8, y 0.4 · spring k320/c13 → rest
- **Sound**: pop (bubble) at 110ms, 440→640Hz, 60ms, gain 0.26, pan -0.1; pop (bubble) at 230ms, 540→780Hz, 60ms, gain 0.22, pan 0.12

## 3. Communication & notifications

### `at-sign` — AtSign
- **Motion** (590 ms, hover/focus + press): The @ writes itself: inner loop, then the outer swirl.
  - `at` @ (12, 12), +0ms: 70ms cubic-bezier(.5,0,.85,.35) → draw 0 · 520ms cubic-bezier(.6,0,.35,1) → rest
- **Sound**: scratch (pen on paper) at 70ms, 5000Hz, 300ms, gain 0.22, pan 0

### `bell` — Bell
- **Motion** (878 ms, hover/focus + press): Bell body swings from its hanger; the clapper follows with a smaller, delayed arc.
  - `body` @ (12, 3.4), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → r 14 · spring k250/c12 → rest
  - `clapper` @ (12, 8), +70ms: 140ms cubic-bezier(.2,.8,.25,1) → r -11 · spring k346/c12 → rest
- **Sound**: metal (bell metal) at 90ms, 1250Hz, 420ms, gain 0.134, pan -0.12→0.12

### `bell-check` — BellCheck
- **Motion** (707 ms, hover/focus + press): Check stroke retracts and draws in with a crisp completion. Bell gives a small sympathetic swing.
  - `body` @ (12, 3.4), +0ms: 100ms cubic-bezier(.2,.8,.25,1) → r 7 · spring k240/c13 → rest
  - `mod` @ (18, 18), +90ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: metal (bell metal) at 100ms, 1250Hz, 220ms, gain 0.22, pan 0; glass (glass) at 430ms, 2900Hz, 120ms, gain 0.4, pan 0

### `bell-dot` — BellDot
- **Motion** (933 ms, hover/focus + press): Status dot pops in from small and settles. Bell gives a small sympathetic swing.
  - `body` @ (12, 3.4), +0ms: 100ms cubic-bezier(.2,.8,.25,1) → r 7 · spring k240/c13 → rest
  - `dot` @ (18.5, 5.5), +120ms: 80ms cubic-bezier(.5,0,.85,.35) → s 0.3 · spring k420/c12 → rest
- **Sound**: metal (bell metal) at 100ms, 1250Hz, 220ms, gain 0.103, pan 0; pop (bubble) at 220ms, 820→1300Hz, 50ms, gain 0.164, pan 0

### `bell-minus` — BellMinus
- **Motion** (707 ms, hover/focus + press): Minus contracts toward its centre and springs back to width. Bell gives a small sympathetic swing.
  - `body` @ (12, 3.4), +0ms: 100ms cubic-bezier(.2,.8,.25,1) → r 7 · spring k240/c13 → rest
  - `mod` @ (18, 18), +90ms: 100ms cubic-bezier(.5,0,.85,.35) → sx 0.15 · spring k340/c17 → rest
- **Sound**: metal (bell metal) at 100ms, 1250Hz, 220ms, gain 0.093, pan 0; pop (bubble) at 190ms, 720→420Hz, 60ms, gain 0.152, pan 0

### `bell-off` — BellOff
- **Motion** (707 ms, hover/focus + press): Disable slash draws across with a knockout gap; the object settles still. Bell gives a small sympathetic swing.
  - `body` @ (12, 3.4), +0ms: 100ms cubic-bezier(.2,.8,.25,1) → r 7 · spring k240/c13 → rest
  - `off` @ (12, 12), +0ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: metal (bell metal) at 100ms, 1250Hz, 220ms, gain 0.068, pan 0; click (mechanical switch) at 350ms, 1500Hz, 12ms, gain 0.108, pan 0; rubber (rubber / soft contact) at 380ms, 120Hz, 70ms, gain 0.077, pan 0

### `bell-plus` — BellPlus
- **Motion** (707 ms, hover/focus + press): Plus redraws vertical then horizontal stroke, settling with a soft pop. Bell gives a small sympathetic swing.
  - `body` @ (12, 3.4), +0ms: 100ms cubic-bezier(.2,.8,.25,1) → r 7 · spring k240/c13 → rest
  - `mod` @ (18, 18), +90ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: metal (bell metal) at 100ms, 1250Hz, 220ms, gain 0.103, pan 0; pop (bubble) at 410ms, 560→980Hz, 60ms, gain 0.187, pan 0

### `bell-ring` — BellRing
- **Motion** (878 ms, hover/focus + press): Bell swings from its hanger with a lagging clapper while the ring lines flare outward on each side.
  - `body` @ (12, 3.4), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → r 14 · spring k250/c12 → rest
  - `clapper` @ (12, 8), +70ms: 140ms cubic-bezier(.2,.8,.25,1) → r -11 · spring k346/c12 → rest
  - `wl` @ (4, 6), +60ms: 90ms cubic-bezier(.2,.8,.25,1) → x -0.8, y -0.4 · spring k360/c12 → rest
  - `wr` @ (20, 6), +60ms: 90ms cubic-bezier(.2,.8,.25,1) → x 0.8, y -0.4 · spring k360/c12 → rest
- **Sound**: metal (bell metal) at 90ms, 1250Hz, 480ms, gain 0.113, pan -0.14→0.14

### `globe` — Globe
- **Motion** (941 ms, hover/focus + press): Globe turns: the meridian sweeps edge-on and comes back around.
  - `mer` @ (12, 12), +0ms: 220ms cubic-bezier(.5,0,.85,.35) → sx 0.08 · 300ms cubic-bezier(.2,.8,.25,1) → rest · spring k408/c21 → rest
- **Sound**: air (air movement) at 0ms, 500→1100Hz, 300ms, gain 0.2, pan -0.12→0.12

### `headphones` — Headphones
- **Motion** (811 ms, hover/focus + press): Ear cups pulse to a beat, left then right, while the band flexes.
  - `l` @ (5.5, 17), +0ms: 80ms cubic-bezier(.2,.8,.25,1) → s 1.12 · spring k420/c13 → rest
  - `r` @ (18.5, 17), +120ms: 80ms cubic-bezier(.2,.8,.25,1) → s 1.12 · spring k420/c13 → rest
  - `band` @ (12, 12), +0ms: 100ms cubic-bezier(.2,.8,.25,1) → sy 0.96 · spring k360/c13 → rest
- **Sound**: pluck (plucked string) at 0ms, 110Hz, 180ms, gain 0.163, pan -0.15; pluck (plucked string) at 120ms, 165Hz, 180ms, gain 0.141, pan 0.15

### `headset` — Headset
- **Motion** (848 ms, hover/focus + press): Mic boom swings toward the mouth, ready to talk, and settles.
  - `boom` @ (20.4, 18), +0ms: 140ms cubic-bezier(.2,.8,.25,1) → r 14 · spring k280/c12 → rest
  - `r` @ (18.5, 16), +0ms: 90ms cubic-bezier(.2,.8,.25,1) → s 1.06 · spring k420/c14 → rest
- **Sound**: click (mechanical switch) at 0ms, 1800Hz, 12ms, gain 0.25, pan 0; digital (restrained digital tone) at 80ms, 740Hz notes 0,5, 55ms, gain 0.16, pan 0

### `inbox` — Inbox
- **Motion** (819 ms, hover/focus + press): Tray dips as an item drops in; the slot flexes and springs back.
  - `tray` @ (12, 20), +0ms: 90ms cubic-bezier(.5,0,.85,.35) → sy 0.94 · spring k420/c14 → rest
  - `slot` @ (12, 13.8), +0ms: 100ms cubic-bezier(.2,.8,.25,1) → y 1 · spring k380/c12 → rest
- **Sound**: paper (paper) at 0ms, 3200Hz, 70ms, gain 0.25, pan 0; rubber (rubber / soft contact) at 90ms, 200Hz, 70ms, gain 0.3, pan 0

### `mail` — Mail
- **Motion** (934 ms, hover/focus + press): Envelope flap opens upward, holds a beat, and folds closed with a soft paper tap.
  - `flap` @ (12, 5.6), +0ms: 170ms cubic-bezier(.2,.8,.25,1) → sy -0.5 · 90ms linear → sy -0.5 · 150ms cubic-bezier(.5,0,.85,.35) → rest · spring k500/c22 → rest
  - `env` @ (12, 19), +330ms: 60ms cubic-bezier(.5,0,.85,.35) → sy 0.97 · spring k420/c16 → rest
- **Sound**: paper (paper) at 50ms, 3200Hz, 110ms, gain 0.177, pan 0; paper (paper) at 410ms, 2400Hz, 60ms, gain 0.165, pan 0

### `mail-check` — MailCheck
- **Motion** (605 ms, hover/focus + press): Check stroke retracts and draws in with a crisp completion. Flap lifts slightly and closes.
  - `flap` @ (12, 5.6), +0ms: 140ms cubic-bezier(.2,.8,.25,1) → sy 0.35 · spring k420/c18 → rest
  - `mod` @ (18, 18), +90ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: paper (paper) at 140ms, 3200Hz, 70ms, gain 0.2, pan 0; glass (glass) at 430ms, 2900Hz, 120ms, gain 0.4, pan 0

### `mail-exclamation-point` — MailExclamationPoint (aliases: `mail-warning`)
- **Motion** (775 ms, hover/focus + press): Exclamation lifts and drops back with a short firm landing. Flap lifts slightly and closes.
  - `flap` @ (12, 5.6), +0ms: 140ms cubic-bezier(.2,.8,.25,1) → sy 0.35 · spring k420/c18 → rest
  - `mod` @ (18, 18), +90ms: 110ms cubic-bezier(.2,.8,.25,1) → y -2 · spring k460/c15 → rest
- **Sound**: paper (paper) at 140ms, 3200Hz, 70ms, gain 0.2, pan 0; wood (wood) at 260ms, 560Hz, 55ms, gain 0.45, pan 0

### `mail-open` — MailOpen
- **Motion** (805 ms, hover/focus + press): A letter rises a few units out of the open envelope and settles back in.
  - `letter` @ (12, 10), +0ms: 180ms cubic-bezier(.2,.8,.25,1) → y -2.2 · 60ms linear → y -2.2 · spring k260/c15 → rest
- **Sound**: paper (paper) at 0ms, 3200Hz, 160ms, gain 0.3, pan 0

### `mail-plus` — MailPlus
- **Motion** (605 ms, hover/focus + press): Plus redraws vertical then horizontal stroke, settling with a soft pop. Flap lifts slightly and closes.
  - `flap` @ (12, 5.6), +0ms: 140ms cubic-bezier(.2,.8,.25,1) → sy 0.35 · spring k420/c18 → rest
  - `mod` @ (18, 18), +90ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: paper (paper) at 140ms, 3200Hz, 70ms, gain 0.2, pan 0; pop (bubble) at 410ms, 560→980Hz, 60ms, gain 0.4, pan 0

### `mail-question-mark` — MailQuestionMark (aliases: `mail-question`)
- **Motion** (898 ms, hover/focus + press): Question mark tilts curiously around its dot and rights itself. Flap lifts slightly and closes.
  - `flap` @ (12, 5.6), +0ms: 140ms cubic-bezier(.2,.8,.25,1) → sy 0.35 · spring k490/c19.4 → rest
  - `mod` @ (18, 18), +90ms: 150ms cubic-bezier(.2,.8,.25,1) → r -16 · spring k456/c13 → rest
- **Sound**: paper (paper) at 140ms, 3200Hz, 70ms, gain 0.101, pan 0; digital (restrained digital tone) at 240ms, 740Hz notes 0,5, 70ms, gain 0.162, pan 0

### `mail-x` — MailX
- **Motion** (605 ms, hover/focus + press): Two strokes redraw in sequence and cross — firm, no shake. Flap lifts slightly and closes.
  - `flap` @ (12, 5.6), +0ms: 140ms cubic-bezier(.2,.8,.25,1) → sy 0.35 · spring k420/c18 → rest
  - `mod` @ (18, 18), +90ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: paper (paper) at 140ms, 3200Hz, 70ms, gain 0.2, pan 0; wood (wood) at 320ms, 380Hz, 45ms, gain 0.35, pan 0; wood (wood) at 450ms, 330Hz, 55ms, gain 0.38, pan 0

### `megaphone` — Megaphone
- **Motion** (787 ms, hover/focus + press): Megaphone kicks back slightly as the sound wave flares out in front.
  - `cone` @ (5, 12), +0ms: 80ms cubic-bezier(.2,.8,.25,1) → x -0.8 · spring k400/c14 → rest
  - `wave` @ (19, 12), +40ms: 90ms cubic-bezier(.2,.8,.25,1) → x 1.2, sy 1.25 · spring k360/c12 → rest
- **Sound**: digital (restrained digital tone) at 0ms, 523Hz notes 0,7, 60ms, gain 0.22, pan 0

### `message-circle` — MessageCircle
- **Motion** (820 ms, hover/focus + press): Speech bubble pops up from its tail and settles.
  - `mb` @ (4.2, 20.2), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → s 1.07 · spring k393/c12 → rest
- **Sound**: pop (bubble) at 70ms, 420→760Hz, 70ms, gain 0.34, pan 0

### `message-circle-heart` — MessageCircleHeart
- **Motion** (919 ms, hover/focus + press): Heart gives one restrained beat and returns to exactly 1×. Bubble swells slightly from its tail.
  - `mb` @ (4.2, 20.2), +0ms: 100ms cubic-bezier(.2,.8,.25,1) → s 1.04 · spring k340/c13 → rest
  - `g` @ (12, 12), +90ms: 110ms cubic-bezier(.2,.8,.25,1) → s 1.22 · spring k381/c12 → rest
- **Sound**: rubber (rubber / soft contact) at 170ms, 150Hz, 90ms, gain 0.237, pan 0

### `message-square` — MessageSquare
- **Motion** (820 ms, hover/focus + press): Message card pops from its tail and settles.
  - `mb` @ (4.4, 20.4), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → s 1.07 · spring k393/c12 → rest
- **Sound**: pop (bubble) at 70ms, 460→800Hz, 70ms, gain 0.34, pan 0

### `message-square-exclamation-point` — MessageSquareExclamationPoint (aliases: `message-square-warning`)
- **Motion** (775 ms, hover/focus + press): Exclamation lifts and drops back with a short firm landing. Message card swells slightly.
  - `mb` @ (4.4, 20.4), +0ms: 100ms cubic-bezier(.2,.8,.25,1) → s 1.04 · spring k340/c13 → rest
  - `g` @ (12, 10.6), +90ms: 110ms cubic-bezier(.2,.8,.25,1) → y -2 · spring k460/c15 → rest
- **Sound**: wood (wood) at 260ms, 560Hz, 55ms, gain 0.45, pan 0

### `message-square-plus` — MessageSquarePlus
- **Motion** (758 ms, hover/focus + press): Plus redraws vertical then horizontal stroke, settling with a soft pop. Message card swells slightly.
  - `mb` @ (4.4, 20.4), +0ms: 100ms cubic-bezier(.2,.8,.25,1) → s 1.04 · spring k340/c13 → rest
  - `g` @ (12, 10.7), +90ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: pop (bubble) at 410ms, 560→980Hz, 60ms, gain 0.4, pan 0

### `message-square-reply` — MessageSquareReply
- **Motion** (920 ms, hover/focus + press): Reply arrow swings back toward the sender and settles. Message card swells slightly.
  - `mb` @ (4.4, 20.4), +0ms: 100ms cubic-bezier(.2,.8,.25,1) → s 1.04 · spring k340/c13 → rest
  - `g` @ (12, 10.7), +90ms: 130ms cubic-bezier(.2,.8,.25,1) → x -0.9, r -8 · spring k300/c12 → rest
- **Sound**: air (air movement) at 220ms, 2000→900Hz, 140ms, gain 0.181, pan 0.15→-0.1

### `message-square-share` — MessageSquareShare
- **Motion** (920 ms, hover/focus + press): Share arrow swings forward and springs back. Message card swells slightly.
  - `mb` @ (4.4, 20.4), +0ms: 100ms cubic-bezier(.2,.8,.25,1) → s 1.04 · spring k340/c13 → rest
  - `g` @ (12, 10.7), +90ms: 130ms cubic-bezier(.2,.8,.25,1) → x 0.9, r 8 · spring k300/c12 → rest
- **Sound**: air (air movement) at 220ms, 900→2200Hz, 140ms, gain 0.185, pan -0.1→0.15

### `message-square-text` — MessageSquareText
- **Motion** (758 ms, hover/focus + press): Text lines write in, top to bottom. Message card swells slightly.
  - `mb` @ (4.4, 20.4), +0ms: 100ms cubic-bezier(.2,.8,.25,1) → s 1.04 · spring k340/c13 → rest
  - `g` @ (12, 10.6), +90ms: 60ms cubic-bezier(.5,0,.85,.35) → draw 0 · 420ms linear → rest
- **Sound**: scratch (pen on paper) at 150ms, 5200Hz, 300ms, gain 0.25, pan 0

### `messages-circle` — MessagesCircle
- **Motion** (912 ms, hover/focus + press): Front bubble pops, then the bubble behind replies.
  - `front` @ (3, 21), +0ms: 100ms cubic-bezier(.2,.8,.25,1) → s 1.08 · spring k340/c12 → rest
  - `back` @ (20, 12), +140ms: 100ms cubic-bezier(.2,.8,.25,1) → x 0.6, y -0.6 · spring k340/c12 → rest
- **Sound**: pop (bubble) at 100ms, 440→740Hz, 60ms, gain 0.28, pan -0.1; pop (bubble) at 240ms, 620→960Hz, 60ms, gain 0.24, pan 0.12

### `messages-square` — MessagesSquare
- **Motion** (912 ms, hover/focus + press): Front message pops, then the reply behind it answers with its own pop — a conversation.
  - `front` @ (3.6, 20.6), +0ms: 100ms cubic-bezier(.2,.8,.25,1) → s 1.08 · spring k340/c12 → rest
  - `back` @ (19, 13), +140ms: 100ms cubic-bezier(.2,.8,.25,1) → x 0.6, y -0.6 · spring k340/c12 → rest
- **Sound**: pop (bubble) at 100ms, 460→760Hz, 60ms, gain 0.28, pan -0.1; pop (bubble) at 240ms, 640→980Hz, 60ms, gain 0.24, pan 0.12

### `mic` — Mic
- **Motion** (773 ms, hover/focus + press): Capsule bobs as it picks up a voice; the stand stays put.
  - `cap` @ (12, 14), +0ms: 80ms cubic-bezier(.2,.8,.25,1) → y -0.9 · 80ms cubic-bezier(.2,.8,.25,1) → y 0.4 · spring k400/c14 → rest
- **Sound**: pop (bubble) at 0ms, 300→420Hz, 60ms, gain 0.6, pan 0

### `mic-off` — MicOff
- **Motion** (681 ms, hover/focus + press): Disable slash draws across with a knockout gap; the object settles still. Capsule bobs once.
  - `cap` @ (12, 14), +0ms: 90ms cubic-bezier(.2,.8,.25,1) → y -0.7 · spring k400/c15 → rest
  - `off` @ (12, 12), +0ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: click (mechanical switch) at 350ms, 1500Hz, 12ms, gain 0.162, pan 0; rubber (rubber / soft contact) at 380ms, 120Hz, 70ms, gain 0.116, pan 0

### `phone` — Phone
- **Motion** (709 ms, hover/focus + press): Handset rings: a short, restrained alternating shiver, then still.
  - `hs` @ (11, 12.4), +0ms: 60ms cubic-bezier(.2,.8,.25,1) → r -9 · 60ms cubic-bezier(.2,.8,.25,1) → r 8 · 60ms cubic-bezier(.2,.8,.25,1) → r -6 · 60ms cubic-bezier(.2,.8,.25,1) → r 4 · spring k420/c17 → rest
- **Sound**: metal (bell metal) at 0ms, 2300Hz, 60ms, gain 0.18, pan 0; metal (bell metal) at 60ms, 2450Hz, 60ms, gain 0.18, pan 0; metal (bell metal) at 120ms, 2300Hz, 70ms, gain 0.16, pan 0

### `phone-call` — PhoneCall
- **Motion** (709 ms, hover/focus + press): Handset rings while the call waves ripple outward, inner then outer.
  - `hs` @ (11, 12.4), +0ms: 60ms cubic-bezier(.2,.8,.25,1) → r -9 · 60ms cubic-bezier(.2,.8,.25,1) → r 8 · 60ms cubic-bezier(.2,.8,.25,1) → r -6 · 60ms cubic-bezier(.2,.8,.25,1) → r 4 · spring k420/c17 → rest
  - `w1` @ (14.4, 9.6), +40ms: 60ms cubic-bezier(.5,0,.85,.35) → draw 0 · 180ms cubic-bezier(.2,.8,.25,1) → rest
  - `w2` @ (14.4, 9.6), +130ms: 60ms cubic-bezier(.5,0,.85,.35) → draw 0 · 200ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: metal (bell metal) at 0ms, 2300Hz, 60ms, gain 0.18, pan 0; metal (bell metal) at 60ms, 2450Hz, 60ms, gain 0.18, pan 0; metal (bell metal) at 120ms, 2300Hz, 70ms, gain 0.16, pan 0

### `phone-incoming` — PhoneIncoming
- **Motion** (863 ms, hover/focus + press): Arrow slides in toward the handset, which answers with a short ring.
  - `ar` @ (17.8, 6.2), +0ms: 90ms cubic-bezier(.5,0,.85,.35) → x 0.5, y -0.5 · 150ms cubic-bezier(.2,.8,.25,1) → x -1.4, y 1.4 · spring k320/c14 → rest
  - `hs` @ (11, 12.4), +120ms: 60ms cubic-bezier(.2,.8,.25,1) → r -6 · 60ms cubic-bezier(.2,.8,.25,1) → r 4 · spring k420/c17 → rest
- **Sound**: air (air movement) at 90ms, 2200→900Hz, 140ms, gain 0.05, pan 0; metal (bell metal) at 180ms, 2300Hz, 60ms, gain 0.035, pan 0

### `phone-missed` — PhoneMissed
- **Motion** (589 ms, hover/focus + press): A single unanswered ring, then the x marks it missed.
  - `hs` @ (11, 12.4), +0ms: 60ms cubic-bezier(.2,.8,.25,1) → r -7 · 60ms cubic-bezier(.2,.8,.25,1) → r 5 · spring k420/c17 → rest
  - `x` @ (18, 6), +160ms: 60ms cubic-bezier(.5,0,.85,.35) → draw 0 · 240ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: metal (bell metal) at 0ms, 2300Hz, 60ms, gain 0.16, pan 0; digital (restrained digital tone) at 400ms, 660Hz notes 0,-3, 70ms, gain 0.2, pan 0

### `phone-off` — PhoneOff
- **Motion** (589 ms, hover/focus + press): Disable slash draws across with a knockout gap; the object settles still. Handset gives one short ring.
  - `hs` @ (11, 12.4), +0ms: 60ms cubic-bezier(.2,.8,.25,1) → r -7 · 60ms cubic-bezier(.2,.8,.25,1) → r 5 · spring k420/c17 → rest
  - `off` @ (12, 12), +0ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: click (mechanical switch) at 350ms, 1500Hz, 12ms, gain 0.162, pan 0; rubber (rubber / soft contact) at 380ms, 120Hz, 70ms, gain 0.116, pan 0

### `phone-outgoing` — PhoneOutgoing
- **Motion** (863 ms, hover/focus + press): Arrow shoots out from the handset as it gives a short ring.
  - `ar` @ (17.8, 6.2), +0ms: 90ms cubic-bezier(.5,0,.85,.35) → x -0.5, y 0.5 · 150ms cubic-bezier(.2,.8,.25,1) → x 1.4, y -1.4 · spring k320/c14 → rest
  - `hs` @ (11, 12.4), +120ms: 60ms cubic-bezier(.2,.8,.25,1) → r -6 · 60ms cubic-bezier(.2,.8,.25,1) → r 4 · spring k420/c17 → rest
- **Sound**: air (air movement) at 90ms, 900→2200Hz, 140ms, gain 0.05, pan 0; metal (bell metal) at 180ms, 2300Hz, 60ms, gain 0.035, pan 0

### `radio` — Radio
- **Motion** (867 ms, hover/focus + press): Broadcast pulses from the source: inner waves, then outer waves, ripple outward and return.
  - `src` @ (12, 12), +0ms: 80ms cubic-bezier(.2,.8,.25,1) → s 1.3 · spring k400/c13 → rest
  - `in` @ (12, 12), +60ms: 90ms cubic-bezier(.2,.8,.25,1) → s 1.12 · spring k360/c13 → rest
  - `out` @ (12, 12), +130ms: 90ms cubic-bezier(.2,.8,.25,1) → s 1.08 · spring k360/c13 → rest
- **Sound**: digital (restrained digital tone) at 0ms, 1046Hz, 50ms, gain 0.375, pan 0; digital (restrained digital tone) at 130ms, 1046Hz, 50ms, gain 0.234, pan 0

### `rss` — Rss
- **Motion** (877 ms, hover/focus + press): Feed pulses: the dot pops, then each arc ripples outward in turn.
  - `dot` @ (5.6, 18.4), +0ms: 80ms cubic-bezier(.2,.8,.25,1) → s 1.5 · spring k420/c13 → rest
  - `a1` @ (4.4, 19.6), +70ms: 90ms cubic-bezier(.2,.8,.25,1) → s 1.08 · spring k360/c13 → rest
  - `a2` @ (4.4, 19.6), +140ms: 90ms cubic-bezier(.2,.8,.25,1) → s 1.05 · spring k360/c13 → rest
- **Sound**: pop (bubble) at 0ms, 700→1000Hz, 40ms, gain 0.576, pan 0; digital (restrained digital tone) at 140ms, 1318Hz, 50ms, gain 0.384, pan 0

### `send` — Send
- **Motion** (868 ms, hover/focus + press): Paper plane glides forward along its heading (up-right), then drifts back to rest.
  - `pl` @ (12, 12), +0ms: 80ms cubic-bezier(.5,0,.85,.35) → x -0.6, y 0.6 · 190ms cubic-bezier(.2,.8,.25,1) → x 2, y -2 · spring k220/c14 → rest
- **Sound**: air (air movement) at 80ms, 800→2600Hz, 200ms, gain 0.153, pan -0.1→0.2

### `send-horizontal` — SendHorizontal
- **Motion** (868 ms, hover/focus + press): Paper plane glides forward to the right and drifts back to rest.
  - `pl` @ (12, 12), +0ms: 80ms cubic-bezier(.5,0,.85,.35) → x -0.8 · 190ms cubic-bezier(.2,.8,.25,1) → x 2.6 · spring k220/c14 → rest
- **Sound**: air (air movement) at 80ms, 800→2600Hz, 200ms, gain 0.15, pan -0.1→0.22

### `video` — Video (aliases: `video-call`)
- **Motion** (778 ms, hover/focus + press): Lens hood pushes forward as recording starts and settles back.
  - `lens` @ (15.2, 12), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → x 1.2, sy 1.1 · spring k340/c13 → rest
  - `cam` @ (9, 12), +40ms: 90ms cubic-bezier(.2,.8,.25,1) → x -0.4 · spring k400/c15 → rest
- **Sound**: click (mechanical switch) at 0ms, 2000Hz, 12ms, gain 0.546, pan 0; digital (restrained digital tone) at 50ms, 880Hz, 70ms, gain 0.291, pan 0

### `video-off` — VideoOff
- **Motion** (725 ms, hover/focus + press): Disable slash draws across with a knockout gap; the object settles still. Lens hood twitches.
  - `lens` @ (15.2, 12), +0ms: 100ms cubic-bezier(.2,.8,.25,1) → x 0.8 · spring k360/c14 → rest
  - `off` @ (12, 12), +0ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: click (mechanical switch) at 350ms, 1500Hz, 12ms, gain 0.16, pan 0; rubber (rubber / soft contact) at 380ms, 120Hz, 70ms, gain 0.114, pan 0

## 4. E-commerce & online shopping

### `badge-dollar-sign` — BadgeDollarSign
- **Motion** (920 ms, hover/focus + press): Currency sign flips edge-on like a coin and lands face up. Seal rotates one scallop and locks.
  - `seal` @ (12, 12), +0ms: 380ms cubic-bezier(.75,0,.2,1) → r 36 (ends on 36° symmetry)
  - `g` @ (12, 12), +90ms: 130ms cubic-bezier(.5,0,.85,.35) → sx 0.1 · spring k300/c12 → rest
- **Sound**: tick (muted metal) at 340ms, 2100Hz, 40ms, gain 0.091, pan 0; tick (muted metal) at 260ms, 3300Hz, 70ms, gain 0.145, pan 0

### `badge-percent` — BadgePercent
- **Motion** (550 ms, hover/focus + press): Percent sign turns a half revolution and locks (point-symmetric). Seal rotates one scallop and locks.
  - `seal` @ (12, 12), +0ms: 380ms cubic-bezier(.75,0,.2,1) → r 36 (ends on 36° symmetry)
  - `g` @ (12, 12), +90ms: 460ms cubic-bezier(.75,0,.2,1) → r 180 (ends on 180° symmetry)
- **Sound**: tick (muted metal) at 340ms, 2100Hz, 40ms, gain 0.12, pan 0; tick (muted metal) at 530ms, 2600Hz, 50ms, gain 0.191, pan 0

### `banknote` — Banknote
- **Motion** (781 ms, hover/focus + press): Banknote flutters as it is counted out, then lies flat.
  - `note` @ (12, 12), +0ms: 80ms cubic-bezier(.2,.8,.25,1) → sy 0.86, r -2 · 80ms cubic-bezier(.2,.8,.25,1) → sy 1.04, r 1.5 · spring k380/c14 → rest
- **Sound**: paper (paper) at 0ms, 3000Hz, 160ms, gain 0.3, pan 0

### `barcode` — Barcode
- **Motion** (849 ms, hover/focus + press): A scanner pass travels across: each bar dips in turn, ending in a short beep.
  - `b1` @ (4, 12), +0ms: 80ms cubic-bezier(.2,.8,.25,1) → sy 0.7 · spring k420/c16 → rest
  - `b2` @ (7.2, 12), +45ms: 80ms cubic-bezier(.2,.8,.25,1) → sy 0.7 · spring k420/c16 → rest
  - `b3` @ (10.4, 12), +90ms: 80ms cubic-bezier(.2,.8,.25,1) → sy 0.7 · spring k420/c16 → rest
  - `b4` @ (13, 12), +135ms: 80ms cubic-bezier(.2,.8,.25,1) → sy 0.7 · spring k420/c16 → rest
  - `b5` @ (16.2, 12), +180ms: 80ms cubic-bezier(.2,.8,.25,1) → sy 0.7 · spring k420/c16 → rest
  - `b6` @ (19.8, 12), +225ms: 80ms cubic-bezier(.2,.8,.25,1) → sy 0.7 · spring k420/c16 → rest
- **Sound**: digital (restrained digital tone) at 345ms, 2090Hz, 90ms, gain 0.13, pan 0

### `bookmark` — Bookmark
- **Motion** (820 ms, hover/focus + press): Ribbon dips as it is placed between pages and settles.
  - `bm` @ (12, 3), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → sy 1.09 · spring k393/c12 → rest
- **Sound**: paper (paper) at 70ms, 3600Hz, 70ms, gain 0.3, pan 0

### `bookmark-check` — BookmarkCheck
- **Motion** (789 ms, hover/focus + press): Check stroke retracts and draws in with a crisp completion. Ribbon dips slightly.
  - `bm` @ (12, 3), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → sy 1.06 · spring k330/c12 → rest
  - `g` @ (12, 9.6), +90ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: glass (glass) at 430ms, 2900Hz, 120ms, gain 0.4, pan 0

### `box` — Box
- **Motion** (722 ms, hover/focus + press): Lid lifts off the box, hovers, and drops back on.
  - `lid` @ (12, 6), +0ms: 140ms cubic-bezier(.2,.8,.25,1) → y -1.8 · 60ms linear → y -1.8 · 100ms cubic-bezier(.5,0,.85,.35) → rest · spring k520/c20 → rest
- **Sound**: wood (wood) at 300ms, 360Hz, 60ms, gain 0.3, pan 0

### `boxes` — Boxes
- **Motion** (850 ms, hover/focus + press): Top box is set down onto the stack; the boxes beneath squash slightly with the weight.
  - `top` @ (12, 11), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → y -1.8 · 110ms cubic-bezier(.5,0,.85,.35) → rest · spring k520/c18 → rest
  - `bl` @ (7, 20.4), +230ms: 60ms cubic-bezier(.2,.8,.25,1) → sy 0.94 · spring k460/c16 → rest
  - `br` @ (17, 20.4), +230ms: 60ms cubic-bezier(.2,.8,.25,1) → sy 0.94 · spring k460/c16 → rest
- **Sound**: thud (weighty impact) at 230ms, 140Hz, 90ms, gain 0.38, pan 0

### `calculator` — Calculator
- **Motion** (893 ms, hover/focus + press): Keys are tapped in a quick sequence; each one presses and springs back.
  - `k1` @ (8.4, 13), +0ms: 80ms cubic-bezier(.2,.8,.25,1) → s 1.9 · spring k420/c14 → rest
  - `k5` @ (12, 17), +70ms: 80ms cubic-bezier(.2,.8,.25,1) → s 1.9 · spring k420/c14 → rest
  - `k3` @ (15.6, 13), +140ms: 80ms cubic-bezier(.2,.8,.25,1) → s 1.9 · spring k420/c14 → rest
  - `k6` @ (15.6, 17), +210ms: 80ms cubic-bezier(.2,.8,.25,1) → s 1.9 · spring k420/c14 → rest
- **Sound**: click (mechanical switch) at 0ms, 2600Hz, 12ms, gain 0.18, pan 0; click (mechanical switch) at 70ms, 2600Hz, 12ms, gain 0.18, pan 0; click (mechanical switch) at 140ms, 2600Hz, 12ms, gain 0.18, pan 0; click (mechanical switch) at 210ms, 2600Hz, 12ms, gain 0.18, pan 0

### `calendar-check` — CalendarCheck
- **Motion** (691 ms, hover/focus + press): Check stroke retracts and draws in with a crisp completion. Binding rings tick up.
  - `rings` @ (12, 4.6), +0ms: 100ms cubic-bezier(.2,.8,.25,1) → y -1 · spring k400/c15 → rest
  - `g` @ (12, 15.1), +90ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: paper (paper) at 100ms, 3200Hz, 80ms, gain 0.2, pan 0; glass (glass) at 430ms, 2900Hz, 120ms, gain 0.4, pan 0

### `chart-no-axes-combined` — ChartNoAxesCombined
- **Motion** (570 ms, hover/focus + press): Bars grow, then the trend line draws over them with its arrow.
  - `bars` @ (12, 20.4), +0ms: 50ms cubic-bezier(.5,0,.85,.35) → draw 0 · 260ms cubic-bezier(.2,.8,.25,1) → rest
  - `trend` @ (12, 8), +160ms: 50ms cubic-bezier(.5,0,.85,.35) → draw 0 · 360ms cubic-bezier(.6,0,.35,1) → rest
- **Sound**: digital (restrained digital tone) at 530ms, 880Hz notes 0,4,7, 50ms, gain 0.16, pan 0

### `circle-check-big` — CircleCheckBig (aliases: `check-circle`)
- **Motion** (800 ms, hover/focus + press): Oversized check sweeps out through the open ring while the ring turns slightly to meet it.
  - `ck` @ (12, 12), +0ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 320ms cubic-bezier(.2,.8,.25,1) → rest
  - `ring` @ (12, 12), +60ms: 160ms cubic-bezier(.2,.8,.25,1) → r -14 · spring k260/c14 → rest
- **Sound**: glass (glass) at 360ms, 2700Hz, 140ms, gain 0.38, pan 0

### `circle-dollar-sign` — CircleDollarSign
- **Motion** (830 ms, hover/focus + press): Currency sign flips edge-on like a coin and lands face up.
  - `g` @ (12, 12), +0ms: 130ms cubic-bezier(.5,0,.85,.35) → sx 0.1 · spring k300/c12 → rest
- **Sound**: tick (muted metal) at 170ms, 3300Hz, 70ms, gain 0.159, pan 0

### `clipboard-check` — ClipboardCheck
- **Motion** (582 ms, hover/focus + press): Check stroke retracts and draws in with a crisp completion. Clip snaps once.
  - `clip` @ (12, 6), +0ms: 90ms cubic-bezier(.2,.8,.25,1) → y -1 · 70ms cubic-bezier(.5,0,.85,.35) → rest · spring k520/c20 → rest
  - `g` @ (12, 13.9), +90ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: click (mechanical switch) at 160ms, 2600Hz, 12ms, gain 0.3, pan 0; glass (glass) at 430ms, 2900Hz, 120ms, gain 0.4, pan 0

### `clipboard-list` — ClipboardList
- **Motion** (582 ms, hover/focus + press): Clip snaps; the list items write in from top to bottom.
  - `clip` @ (12, 6), +0ms: 90ms cubic-bezier(.2,.8,.25,1) → y -1 · 70ms cubic-bezier(.5,0,.85,.35) → rest · spring k520/c20 → rest
  - `items` @ (12, 14), +120ms: 60ms cubic-bezier(.5,0,.85,.35) → draw 0 · 380ms linear → rest
- **Sound**: click (mechanical switch) at 160ms, 2600Hz, 12ms, gain 0.3, pan 0; scratch (pen on paper) at 180ms, 5200Hz, 260ms, gain 0.22, pan 0

### `clock` — Clock
- **Motion** (944 ms, hover/focus + press): Minute hand sweeps one full hour and stops; the hour hand ticks once in response. Never spins endlessly.
  - `min` @ (12, 12), +0ms: 680ms cubic-bezier(.6,0,.35,1) → r 360 (ends on 360° symmetry)
  - `hr` @ (12, 12), +520ms: 80ms cubic-bezier(.2,.8,.25,1) → r 6 · spring k1370/c25.9 → rest
- **Sound**: tick (muted metal) at 0ms, 2700Hz, 30ms, gain 0.22, pan 0; tick (muted metal) at 670ms, 2400Hz, 40ms, gain 0.26, pan 0

### `coins` — Coins
- **Motion** (800 ms, hover/focus + press): Front coin hops and clinks down against the coin behind it.
  - `front` @ (9, 15), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → y -1.6 · 100ms cubic-bezier(.5,0,.85,.35) → rest · spring k520/c16 → rest
  - `back` @ (15, 9), +200ms: 50ms cubic-bezier(.2,.8,.25,1) → x 0.4, y -0.4 · spring k500/c16 → rest
- **Sound**: metal (bell metal) at 210ms, 2400Hz, 120ms, gain 0.24, pan 0; tick (muted metal) at 260ms, 3400Hz, 40ms, gain 0.16, pan 0

### `container` — Container
- **Motion** (801 ms, hover/focus + press): Container is hoisted slightly and set down with a heavy, damped landing.
  - `box` @ (12, 20.6), +0ms: 160ms cubic-bezier(.2,.8,.25,1) → y -1.6 · 140ms cubic-bezier(.5,0,.85,.35) → rest · 60ms cubic-bezier(.2,.8,.25,1) → sy 0.96 · spring k480/c18 → rest
- **Sound**: thud (weighty impact) at 300ms, 90Hz, 130ms, gain 0.262, pan 0; metal (bell metal) at 300ms, 300Hz, 120ms, gain 0.075, pan 0

### `credit-card` — CreditCard
- **Motion** (735 ms, hover/focus + press): Card swipes to the right through a reader and slides back.
  - `card` @ (12, 12), +0ms: 170ms cubic-bezier(.2,.8,.25,1) → x 1.8 · spring k260/c15 → rest
- **Sound**: air (air movement) at 0ms, 1800→3200Hz, 110ms, gain 0.25, pan -0.1→0.2

### `credit-card-check` — CreditCardCheck
- **Motion** (673 ms, hover/focus + press): Check stroke retracts and draws in with a crisp completion. Card slides a little.
  - `card` @ (12, 12), +0ms: 140ms cubic-bezier(.2,.8,.25,1) → x 1 · spring k300/c16 → rest
  - `mod` @ (18, 18), +90ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: glass (glass) at 430ms, 2900Hz, 120ms, gain 0.4, pan 0

### `credit-card-minus` — CreditCardMinus
- **Motion** (695 ms, hover/focus + press): Minus contracts toward its centre and springs back to width. Card slides a little.
  - `card` @ (12, 12), +0ms: 140ms cubic-bezier(.2,.8,.25,1) → x 1 · spring k300/c16 → rest
  - `mod` @ (18, 18), +90ms: 100ms cubic-bezier(.5,0,.85,.35) → sx 0.15 · spring k340/c17 → rest
- **Sound**: pop (bubble) at 190ms, 720→420Hz, 60ms, gain 0.36, pan 0

### `credit-card-plus` — CreditCardPlus
- **Motion** (673 ms, hover/focus + press): Plus redraws vertical then horizontal stroke, settling with a soft pop. Card slides a little.
  - `card` @ (12, 12), +0ms: 140ms cubic-bezier(.2,.8,.25,1) → x 1 · spring k300/c16 → rest
  - `mod` @ (18, 18), +90ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: pop (bubble) at 410ms, 560→980Hz, 60ms, gain 0.4, pan 0

### `credit-card-x` — CreditCardX
- **Motion** (673 ms, hover/focus + press): Two strokes redraw in sequence and cross — firm, no shake. Card slides a little.
  - `card` @ (12, 12), +0ms: 140ms cubic-bezier(.2,.8,.25,1) → x 1 · spring k300/c16 → rest
  - `mod` @ (18, 18), +90ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: wood (wood) at 320ms, 380Hz, 45ms, gain 0.35, pan 0; wood (wood) at 450ms, 330Hz, 55ms, gain 0.38, pan 0

### `gem` — Gem
- **Motion** (827 ms, hover/focus + press): Gem turns a few degrees to catch the light and flashes back.
  - `gem` @ (12, 12), +0ms: 140ms cubic-bezier(.2,.8,.25,1) → sx 0.84, r -4 · spring k320/c12 → rest
- **Sound**: glass (glass) at 140ms, 4200Hz, 220ms, gain 0.22, pan 0

### `gift` — Gift
- **Motion** (839 ms, hover/focus + press): Lid pops up with its bow, hangs for a beat of anticipation, and settles back down.
  - `lid` @ (12, 9), +0ms: 140ms cubic-bezier(.2,.8,.25,1) → y -2, r -4 · 60ms linear → y -2, r -4 · 110ms cubic-bezier(.5,0,.85,.35) → rest · spring k480/c18 → rest
  - `bow` @ (12, 7.4), +60ms: 120ms cubic-bezier(.2,.8,.25,1) → s 1.15 · spring k357/c12 → rest
- **Sound**: pop (bubble) at 80ms, 520→880Hz, 70ms, gain 0.28, pan 0; paper (paper) at 310ms, 3200Hz, 60ms, gain 0.2, pan 0

### `hand-coins` — HandCoins (aliases: `donate`)
- **Motion** (891 ms, hover/focus + press): Coins drop into the open palm one after another with a clink; the hand dips to receive them.
  - `c1` @ (16.4, 6.4), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → y -1.8 · 100ms cubic-bezier(.5,0,.85,.35) → rest · spring k520/c16 → rest
  - `c2` @ (9.8, 7.8), +60ms: 110ms cubic-bezier(.2,.8,.25,1) → y -1.6 · 100ms cubic-bezier(.5,0,.85,.35) → rest · spring k520/c16 → rest
  - `hand` @ (8, 18), +200ms: 70ms cubic-bezier(.2,.8,.25,1) → y 0.6 · spring k380/c14 → rest
- **Sound**: metal (bell metal) at 210ms, 2400Hz, 100ms, gain 0.2, pan 0; metal (bell metal) at 270ms, 2800Hz, 100ms, gain 0.18, pan 0

### `heart` — Heart
- **Motion** (903 ms, hover/focus + press): Two restrained heartbeats — lub, dub — returning exactly to 1×.
  - `h` @ (12, 13), +0ms: 100ms cubic-bezier(.2,.8,.25,1) → s 1.14 · 90ms cubic-bezier(.2,.8,.25,1) → s 0.98 · 90ms cubic-bezier(.2,.8,.25,1) → s 1.09 · spring k320/c14 → rest
- **Sound**: rubber (rubber / soft contact) at 70ms, 140Hz, 80ms, gain 0.256, pan 0; rubber (rubber / soft contact) at 250ms, 120Hz, 90ms, gain 0.199, pan 0

### `heart-handshake` — HeartHandshake
- **Motion** (771 ms, hover/focus + press): Heart beats once as the hands inside squeeze together.
  - `h` @ (12, 13), +0ms: 100ms cubic-bezier(.2,.8,.25,1) → s 1.08 · spring k340/c14 → rest
  - `hands` @ (12, 12), +40ms: 110ms cubic-bezier(.2,.8,.25,1) → sx 0.88 · spring k380/c14 → rest
- **Sound**: rubber (rubber / soft contact) at 70ms, 150Hz, 80ms, gain 0.248, pan 0

### `landmark` — Landmark
- **Motion** (721 ms, hover/focus + press): Pediment is set onto the columns with a heavy stone settle.
  - `roof` @ (12, 8.6), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → y -1.4 · 100ms cubic-bezier(.5,0,.85,.35) → rest · spring k520/c19 → rest
  - `base` @ (12, 20.6), +220ms: 60ms cubic-bezier(.2,.8,.25,1) → sy 0.97 · spring k480/c18 → rest
- **Sound**: thud (weighty impact) at 220ms, 100Hz, 110ms, gain 0.36, pan 0

### `map` — Map
- **Motion** (791 ms, hover/focus + press): Map folds in slightly and opens back out flat, panel by panel.
  - `map` @ (12, 12), +0ms: 140ms cubic-bezier(.6,0,.35,1) → sx 0.82 · spring k300/c13 → rest
- **Sound**: paper (paper) at 0ms, 2600Hz, 180ms, gain 0.3, pan 0

### `map-pin` — MapPin
- **Motion** (913 ms, hover/focus + press): Pin lifts, drops a few units onto the map, and settles with a tiny elastic squash.
  - `pin` @ (12, 21.3), +0ms: 130ms cubic-bezier(.2,.8,.25,1) → y -2.6 · 120ms cubic-bezier(.5,0,.85,.35) → rest · 60ms cubic-bezier(.2,.8,.25,1) → sy 0.9, sx 1.05 · spring k420/c14 → rest
- **Sound**: wood (wood) at 250ms, 640Hz, 55ms, gain 0.4, pan 0

### `map-pinned` — MapPinned
- **Motion** (913 ms, hover/focus + press): Pin lifts and drops onto the map below with a small elastic squash.
  - `pin` @ (12, 17), +0ms: 130ms cubic-bezier(.2,.8,.25,1) → y -2.2 · 120ms cubic-bezier(.5,0,.85,.35) → rest · 60ms cubic-bezier(.2,.8,.25,1) → sy 0.9, sx 1.05 · spring k420/c14 → rest
  - `base` @ (12, 20), +250ms: 60ms cubic-bezier(.2,.8,.25,1) → sy 0.85 · spring k420/c14 → rest
- **Sound**: wood (wood) at 250ms, 640Hz, 55ms, gain 0.38, pan 0

### `navigation` — Navigation
- **Motion** (858 ms, hover/focus + press): Pointer swings to re-acquire its heading and settles on course.
  - `nav` @ (12, 12), +0ms: 160ms cubic-bezier(.2,.8,.25,1) → r -24 · spring k262/c12 → rest
- **Sound**: tick (muted metal) at 0ms, 2200Hz, 30ms, gain 0.6, pan 0; air (air movement) at 40ms, 900→1500Hz, 120ms, gain 0.557, pan 0

### `package` — Package
- **Motion** (889 ms, hover/focus + press): Package is lifted and set down with one weighty bounce.
  - `box` @ (12, 21.4), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → y -1.8 · 110ms cubic-bezier(.5,0,.85,.35) → rest · 70ms cubic-bezier(.2,.8,.25,1) → sy 0.94, sx 1.03 · spring k420/c15 → rest
- **Sound**: thud (weighty impact) at 230ms, 120Hz, 110ms, gain 0.284, pan 0

### `package-check` — PackageCheck
- **Motion** (751 ms, hover/focus + press): Check stroke retracts and draws in with a crisp completion. Package bumps down once.
  - `box` @ (12, 21.4), +0ms: 100ms cubic-bezier(.2,.8,.25,1) → y -1 · 90ms cubic-bezier(.5,0,.85,.35) → rest · spring k450/c16 → rest
  - `mod` @ (18, 18), +90ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: thud (weighty impact) at 190ms, 130Hz, 80ms, gain 0.3, pan 0; glass (glass) at 430ms, 2900Hz, 120ms, gain 0.4, pan 0

### `package-minus` — PackageMinus
- **Motion** (751 ms, hover/focus + press): Minus contracts toward its centre and springs back to width. Package bumps down once.
  - `box` @ (12, 21.4), +0ms: 100ms cubic-bezier(.2,.8,.25,1) → y -1 · 90ms cubic-bezier(.5,0,.85,.35) → rest · spring k450/c16 → rest
  - `mod` @ (18, 18), +90ms: 100ms cubic-bezier(.5,0,.85,.35) → sx 0.15 · spring k340/c17 → rest
- **Sound**: thud (weighty impact) at 190ms, 130Hz, 80ms, gain 0.144, pan 0; pop (bubble) at 190ms, 720→420Hz, 60ms, gain 0.172, pan 0

### `package-open` — PackageOpen
- **Motion** (864 ms, hover/focus + press): Both flaps swing wider open and settle back, revealing the contents.
  - `fl` @ (3.8, 9.6), +0ms: 140ms cubic-bezier(.2,.8,.25,1) → r -12 · spring k309/c12 → rest
  - `fr` @ (20.2, 9.6), +30ms: 140ms cubic-bezier(.2,.8,.25,1) → r 12 · spring k309/c12 → rest
- **Sound**: paper (paper) at 0ms, 1800Hz, 150ms, gain 0.414, pan 0

### `package-plus` — PackagePlus
- **Motion** (751 ms, hover/focus + press): Plus redraws vertical then horizontal stroke, settling with a soft pop. Package bumps down once.
  - `box` @ (12, 21.4), +0ms: 100ms cubic-bezier(.2,.8,.25,1) → y -1 · 90ms cubic-bezier(.5,0,.85,.35) → rest · spring k450/c16 → rest
  - `mod` @ (18, 18), +90ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: thud (weighty impact) at 190ms, 130Hz, 80ms, gain 0.171, pan 0; pop (bubble) at 410ms, 560→980Hz, 60ms, gain 0.228, pan 0

### `package-search` — PackageSearch
- **Motion** (939 ms, hover/focus + press): Small lens makes one scanning loop; handle follows rigidly. Package bumps down once.
  - `box` @ (12, 21.4), +0ms: 100ms cubic-bezier(.2,.8,.25,1) → y -1 · 90ms cubic-bezier(.5,0,.85,.35) → rest · spring k525/c17.3 → rest
  - `mod` @ (18, 18), +90ms: 150ms cubic-bezier(.6,0,.35,1) → x -0.9, y -0.5 · 170ms cubic-bezier(.6,0,.35,1) → x 0.8, y 0.3 · spring k303/c16.2 → rest
- **Sound**: thud (weighty impact) at 190ms, 130Hz, 80ms, gain 0.3, pan 0; glass (glass) at 410ms, 3400Hz, 60ms, gain 0.25, pan 0

### `package-x` — PackageX
- **Motion** (751 ms, hover/focus + press): Two strokes redraw in sequence and cross — firm, no shake. Package bumps down once.
  - `box` @ (12, 21.4), +0ms: 100ms cubic-bezier(.2,.8,.25,1) → y -1 · 90ms cubic-bezier(.5,0,.85,.35) → rest · spring k450/c16 → rest
  - `mod` @ (18, 18), +90ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: thud (weighty impact) at 190ms, 130Hz, 80ms, gain 0.3, pan 0; wood (wood) at 320ms, 380Hz, 45ms, gain 0.35, pan 0; wood (wood) at 450ms, 330Hz, 55ms, gain 0.38, pan 0

### `percent` — Percent
- **Motion** (480 ms, hover/focus + press): Percent sign turns half a revolution (point-symmetric) and locks.
  - `pc` @ (12, 12), +0ms: 480ms cubic-bezier(.75,0,.2,1) → r 180 (ends on 180° symmetry)
- **Sound**: tick (muted metal) at 460ms, 2600Hz, 40ms, gain 0.24, pan 0

### `receipt` — Receipt
- **Motion** (810 ms, hover/focus + press): Receipt curls as it is torn off the roll, then hangs flat.
  - `r` @ (12, 3), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → sy 1.06, r 3 · spring k300/c12 → rest
- **Sound**: paper (paper) at 0ms, 3600Hz, 180ms, gain 0.3, pan 0

### `receipt-indian-rupee` — ReceiptIndianRupee
- **Motion** (920 ms, hover/focus + press): Rupee sign flips edge-on like a coin and lands face up. Receipt curls off the roll.
  - `r` @ (12, 3), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → sy 1.05, r 2 · spring k300/c12 → rest
  - `g` @ (12, 11.8), +90ms: 130ms cubic-bezier(.5,0,.85,.35) → sx 0.1 · spring k300/c12 → rest
- **Sound**: paper (paper) at 0ms, 3200Hz, 120ms, gain 0.096, pan 0; tick (muted metal) at 260ms, 3300Hz, 70ms, gain 0.159, pan 0

### `receipt-text` — ReceiptText
- **Motion** (810 ms, hover/focus + press): Receipt curls off the roll as the line items print top to bottom.
  - `r` @ (12, 3), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → sy 1.05, r 2 · spring k300/c12 → rest
  - `txt` @ (12, 11.6), +80ms: 60ms cubic-bezier(.5,0,.85,.35) → draw 0 · 360ms linear → rest
- **Sound**: engine (motor hum) at 60ms, 140→160Hz, 260ms, gain 0.079, pan 0; paper (paper) at 0ms, 3200Hz, 120ms, gain 0.135, pan 0

### `route` — Route
- **Motion** (949 ms, hover/focus + press): Route draws itself from the start point to the destination, which pops on arrival.
  - `path` @ (12, 12), +0ms: 60ms cubic-bezier(.5,0,.85,.35) → draw 0 · 460ms cubic-bezier(.6,0,.35,1) → rest
  - `b` @ (18, 5), +440ms: 80ms cubic-bezier(.2,.8,.25,1) → s 1.35 · spring k1302/c22.2 → rest
- **Sound**: air (air movement) at 0ms, 600→1300Hz, 420ms, gain 0.12, pan 0; pop (bubble) at 520ms, 660→990Hz, 50ms, gain 0.26, pan 0

### `scan-barcode` — ScanBarcode
- **Motion** (815 ms, hover/focus + press): Viewfinder locks on; a pass of the scanner makes each bar dip in sequence.
  - `fr` @ (12, 12), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → s 0.9 · spring k380/c14 → rest
  - `bars` @ (12, 12), +120ms: 120ms cubic-bezier(.2,.8,.25,1) → sy 0.75 · spring k380/c15 → rest
- **Sound**: digital (restrained digital tone) at 240ms, 2090Hz, 90ms, gain 0.129, pan 0

### `shirt` — Shirt
- **Motion** (847 ms, hover/focus + press): Shirt sways on its hanger and settles.
  - `sh` @ (12, 3.4), +0ms: 160ms cubic-bezier(.2,.8,.25,1) → r 7 · spring k320/c12 → rest
- **Sound**: air (air movement) at 0ms, 400→700Hz, 160ms, gain 0.411, pan 0

### `shopping-bag` — ShoppingBag
- **Motion** (840 ms, hover/focus + press): Bag is lifted a little; its handles flex under the weight and it settles.
  - `bag` @ (12, 20), +0ms: 130ms cubic-bezier(.2,.8,.25,1) → y -1.4 · spring k300/c13 → rest
  - `h` @ (12, 7.6), +30ms: 110ms cubic-bezier(.2,.8,.25,1) → sy 1.12 · spring k300/c12 → rest
- **Sound**: paper (paper) at 0ms, 2200Hz, 140ms, gain 0.385, pan 0

### `shopping-basket` — ShoppingBasket
- **Motion** (846 ms, hover/focus + press): Basket swings gently from its handles and settles.
  - `bk` @ (12, 4), +0ms: 140ms cubic-bezier(.2,.8,.25,1) → r 6 · spring k288/c12 → rest
- **Sound**: wood (wood) at 0ms, 300Hz, 60ms, gain 0.484, pan 0; wood (wood) at 140ms, 340Hz, 50ms, gain 0.335, pan 0

### `shopping-cart` — ShoppingCart
- **Motion** (730 ms, hover/focus + press): Cart nudges forward and the basket leans back on the push; the wheels bounce and it rolls back to rest.
  - `cart` @ (12, 19), +0ms: 150ms cubic-bezier(.2,.8,.25,1) → x 1.6, r -3 · spring k260/c14 → rest
  - `w1` @ (9, 19.6), +80ms: 60ms cubic-bezier(.2,.8,.25,1) → y -0.5 · spring k500/c16 → rest
  - `w2` @ (17, 19.6), +110ms: 60ms cubic-bezier(.2,.8,.25,1) → y -0.5 · spring k500/c16 → rest
- **Sound**: rubber (rubber / soft contact) at 140ms, 220Hz, 50ms, gain 0.22, pan 0; rubber (rubber / soft contact) at 170ms, 250Hz, 50ms, gain 0.2, pan 0; tick (muted metal) at 0ms, 2600Hz, 30ms, gain 0.14, pan 0

### `shopping-cart-minus` — ShoppingCartMinus
- **Motion** (695 ms, hover/focus + press): Minus contracts toward its centre and springs back to width. Cart rolls forward a touch.
  - `cart` @ (12, 19), +0ms: 130ms cubic-bezier(.2,.8,.25,1) → x 1 · spring k300/c15 → rest
  - `g` @ (12.9, 11.2), +90ms: 100ms cubic-bezier(.5,0,.85,.35) → sx 0.15 · spring k340/c17 → rest
- **Sound**: rubber (rubber / soft contact) at 60ms, 220Hz, 50ms, gain 0.18, pan 0; pop (bubble) at 190ms, 720→420Hz, 60ms, gain 0.36, pan 0

### `shopping-cart-plus` — ShoppingCartPlus
- **Motion** (674 ms, hover/focus + press): Plus redraws vertical then horizontal stroke, settling with a soft pop. Cart rolls forward a touch.
  - `cart` @ (12, 19), +0ms: 130ms cubic-bezier(.2,.8,.25,1) → x 1 · spring k300/c15 → rest
  - `g` @ (12.9, 11.2), +90ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: rubber (rubber / soft contact) at 60ms, 220Hz, 50ms, gain 0.18, pan 0; pop (bubble) at 410ms, 560→980Hz, 60ms, gain 0.4, pan 0

### `star` — Star (aliases: `star-filled`)
- **Motion** (827 ms, hover/focus + press): Star turns one point (72°) with a small lift and locks on its symmetry.
  - `st` @ (12, 12.4), +0ms: 220ms cubic-bezier(.2,.8,.25,1) → r 40, s 1.12 · spring k240/c13 → r 72 (ends on 72° symmetry)
- **Sound**: glass (glass) at 220ms, 3600Hz, 180ms, gain 0.26, pan 0

### `star-half` — StarHalf
- **Motion** (840 ms, hover/focus + press): Half star rocks once on its point like a half-rating being set.
  - `st` @ (12, 12.4), +0ms: 140ms cubic-bezier(.2,.8,.25,1) → r -10 · spring k260/c12 → rest
- **Sound**: glass (glass) at 140ms, 3000Hz, 140ms, gain 0.22, pan 0

### `store` — Store (aliases: `store-icon`)
- **Motion** (838 ms, hover/focus + press): Awning flutters open in a breeze as the shop door bell chimes.
  - `aw` @ (12, 3.6), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → sy 1.12 · spring k432/c12 → rest
- **Sound**: metal (bell metal) at 30ms, 2640Hz, 220ms, gain 0.18, pan 0

### `tag` — Tag
- **Motion** (810 ms, hover/focus + press): Price tag swings from its hole and settles.
  - `tag` @ (7.8, 7.8), +0ms: 150ms cubic-bezier(.2,.8,.25,1) → r 12 · spring k356/c12 → rest
- **Sound**: paper (paper) at 0ms, 3400Hz, 70ms, gain 0.6, pan 0

### `tags` — Tags
- **Motion** (929 ms, hover/focus + press): Front tag swings from its hole while the one behind sways a beat later.
  - `tag` @ (7, 9.4), +0ms: 150ms cubic-bezier(.2,.8,.25,1) → r 12 · spring k356/c12 → rest
  - `back` @ (7, 7), +90ms: 150ms cubic-bezier(.2,.8,.25,1) → r 8 · spring k317/c12 → rest
- **Sound**: paper (paper) at 0ms, 3400Hz, 90ms, gain 0.6, pan 0

### `ticket` — Ticket
- **Motion** (808 ms, hover/focus + press): Ticket is fed forward and nudged back, like passing a gate.
  - `tk` @ (12, 12), +0ms: 140ms cubic-bezier(.2,.8,.25,1) → x 1.4, r -4 · spring k280/c13 → rest
- **Sound**: paper (paper) at 0ms, 2800Hz, 80ms, gain 0.075, pan 0; click (mechanical switch) at 140ms, 2200Hz, 12ms, gain 0.063, pan 0

### `truck` — Truck
- **Motion** (944 ms, hover/focus + press): Truck rolls forward a short distance, then its suspension settles as it stops; the wheels bob.
  - `truck` @ (12, 16), +0ms: 200ms cubic-bezier(.6,0,.35,1) → x 1.6 · 80ms cubic-bezier(.2,.8,.25,1) → x 1.6, y 0.5, r 1.5 · spring k320/c13 → rest
  - `w1` @ (7, 18.2), +180ms: 60ms cubic-bezier(.2,.8,.25,1) → y -0.4 · spring k500/c16 → rest
  - `w2` @ (17, 18.2), +200ms: 60ms cubic-bezier(.2,.8,.25,1) → y -0.4 · spring k500/c16 → rest
- **Sound**: engine (motor hum) at 0ms, 55→70Hz, 300ms, gain 0.126, pan 0; rubber (rubber / soft contact) at 280ms, 160Hz, 60ms, gain 0.105, pan 0

### `truck-electric` — TruckElectric
- **Motion** (830 ms, hover/focus + press): Bolt charges with a quick pulse, then the truck glides forward silently and settles.
  - `bolt` @ (8, 9.8), +0ms: 80ms cubic-bezier(.2,.8,.25,1) → s 1.3 · spring k420/c13 → rest
  - `truck` @ (12, 16), +80ms: 200ms cubic-bezier(.6,0,.35,1) → x 1.4 · spring k300/c14 → rest
- **Sound**: spark (electric) at 0ms, 4200Hz, 60ms, gain 0.22, pan 0; air (air movement) at 80ms, 1400→2600Hz, 220ms, gain 0.14, pan 0

### `wallet` — Wallet
- **Motion** (741 ms, hover/focus + press): Wallet flap flexes as it opens a crack and snaps shut on the clasp.
  - `w` @ (12, 20), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → sy 1.04, y -0.4 · spring k380/c14 → rest
  - `clasp` @ (17.4, 14), +60ms: 70ms cubic-bezier(.2,.8,.25,1) → s 1.8 · spring k420/c13 → rest
- **Sound**: click (mechanical switch) at 130ms, 1900Hz, 12ms, gain 0.3, pan 0

### `wallet-cards` — WalletCards
- **Motion** (682 ms, hover/focus + press): A card slides up out of the wallet pocket and back down.
  - `cards` @ (12, 8), +0ms: 150ms cubic-bezier(.2,.8,.25,1) → y -1.6 · 40ms linear → y -1.6 · spring k380/c16 → rest
- **Sound**: paper (paper) at 0ms, 2800Hz, 100ms, gain 0.582, pan 0

### `warehouse` — Warehouse
- **Motion** (723 ms, hover/focus + press): Roller door lifts a little and rolls back down.
  - `door` @ (12, 13), +0ms: 160ms cubic-bezier(.2,.8,.25,1) → sy 0.8 · 60ms linear → sy 0.8 · spring k360/c16 → rest
- **Sound**: engine (motor hum) at 0ms, 90→110Hz, 220ms, gain 0.291, pan 0; thud (weighty impact) at 723ms, 120Hz, 60ms, gain 0.364, pan 0

### `watch` — Watch
- **Motion** (709 ms, hover/focus + press): Watch hand sweeps one full hour and stops; the face gives a small tilt on the wrist.
  - `hand` @ (12, 12), +0ms: 620ms cubic-bezier(.6,0,.35,1) → r 360 (ends on 360° symmetry)
  - `w` @ (12, 12), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → r -6 · spring k260/c13 → rest
- **Sound**: tick (muted metal) at 0ms, 3000Hz, 25ms, gain 0.2, pan 0; tick (muted metal) at 610ms, 2700Hz, 30ms, gain 0.24, pan 0

## 5. SaaS, admin panels & dashboards

### `activity` — Activity
- **Motion** (510 ms, hover/focus + press): Pulse trace sweeps across from right to left like a monitor.
  - `ln` @ (12, 12), +0ms: 50ms cubic-bezier(.5,0,.85,.35) → draw 0 · 460ms cubic-bezier(.6,0,.35,1) → rest
- **Sound**: digital (restrained digital tone) at 230ms, 1320Hz, 60ms, gain 0.2, pan 0

### `app-window` — AppWindow
- **Motion** (695 ms, hover/focus + press): Window opens: it scales up from slightly smaller and settles.
  - `win` @ (12, 12), +0ms: 70ms cubic-bezier(.5,0,.85,.35) → s 0.88 · spring k360/c14 → rest
- **Sound**: air (air movement) at 0ms, 900→1800Hz, 120ms, gain 0.285, pan 0

### `app-window-mac` — AppWindowMac
- **Motion** (903 ms, hover/focus + press): Window opens and the three title-bar buttons pop in sequence.
  - `win` @ (12, 12), +0ms: 70ms cubic-bezier(.5,0,.85,.35) → s 0.9 · spring k360/c14 → rest
  - `d1` @ (6, 7.4), +120ms: 80ms cubic-bezier(.2,.8,.25,1) → s 1.8 · spring k420/c14 → rest
  - `d2` @ (8.8, 7.4), +170ms: 80ms cubic-bezier(.2,.8,.25,1) → s 1.8 · spring k420/c14 → rest
  - `d3` @ (11.6, 7.4), +220ms: 80ms cubic-bezier(.2,.8,.25,1) → s 1.8 · spring k420/c14 → rest
- **Sound**: air (air movement) at 0ms, 900→1800Hz, 110ms, gain 0.276, pan 0; pop (bubble) at 120ms, 800→1100Hz, 30ms, gain 0.276, pan 0; pop (bubble) at 170ms, 900→1240Hz, 30ms, gain 0.276, pan 0; pop (bubble) at 220ms, 1000→1380Hz, 30ms, gain 0.276, pan 0

### `book-open` — BookOpen
- **Motion** (520 ms, hover/focus + press): A page turns: the right page sweeps over the spine to the left in one fluid flip.
  - `r` @ (12, 12), +0ms: 520ms cubic-bezier(.6,0,.35,1) → sx -1 (ends on mirror symmetry)
- **Sound**: paper (paper) at 120ms, 2800Hz, 260ms, gain 0.128, pan 0.12→-0.12

### `calculator` — Calculator
- **Motion** (893 ms, hover/focus + press): Keys are tapped in a quick sequence; each one presses and springs back.
  - `k1` @ (8.4, 13), +0ms: 80ms cubic-bezier(.2,.8,.25,1) → s 1.9 · spring k420/c14 → rest
  - `k5` @ (12, 17), +70ms: 80ms cubic-bezier(.2,.8,.25,1) → s 1.9 · spring k420/c14 → rest
  - `k3` @ (15.6, 13), +140ms: 80ms cubic-bezier(.2,.8,.25,1) → s 1.9 · spring k420/c14 → rest
  - `k6` @ (15.6, 17), +210ms: 80ms cubic-bezier(.2,.8,.25,1) → s 1.9 · spring k420/c14 → rest
- **Sound**: click (mechanical switch) at 0ms, 2600Hz, 12ms, gain 0.18, pan 0; click (mechanical switch) at 70ms, 2600Hz, 12ms, gain 0.18, pan 0; click (mechanical switch) at 140ms, 2600Hz, 12ms, gain 0.18, pan 0; click (mechanical switch) at 210ms, 2600Hz, 12ms, gain 0.18, pan 0

### `calendar` — Calendar
- **Motion** (751 ms, hover/focus + press): Binding rings lift as a page turns, then the calendar settles.
  - `rings` @ (12, 4.6), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → y -1.2 · spring k380/c14 → rest
  - `cal` @ (12, 20.8), +60ms: 100ms cubic-bezier(.5,0,.85,.35) → sy 0.97 · spring k400/c15 → rest
- **Sound**: paper (paper) at 110ms, 3000Hz, 120ms, gain 0.32, pan 0

### `calendar-check` — CalendarCheck
- **Motion** (691 ms, hover/focus + press): Check stroke retracts and draws in with a crisp completion. Binding rings tick up.
  - `rings` @ (12, 4.6), +0ms: 100ms cubic-bezier(.2,.8,.25,1) → y -1 · spring k400/c15 → rest
  - `g` @ (12, 15.1), +90ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: paper (paper) at 100ms, 3200Hz, 80ms, gain 0.2, pan 0; glass (glass) at 430ms, 2900Hz, 120ms, gain 0.4, pan 0

### `calendar-clock` — CalendarClock
- **Motion** (710 ms, hover/focus + press): Clock hand sweeps a full readable hour and stops. Binding rings tick up.
  - `rings` @ (12, 4.6), +0ms: 100ms cubic-bezier(.2,.8,.25,1) → y -1 · spring k400/c15 → rest
  - `modh` @ (18, 18), +90ms: 620ms cubic-bezier(.6,0,.35,1) → r 360 (ends on 360° symmetry)
- **Sound**: paper (paper) at 100ms, 3200Hz, 80ms, gain 0.118, pan 0; tick (muted metal) at 410ms, 2800Hz, 35ms, gain 0.177, pan 0; tick (muted metal) at 690ms, 2500Hz, 45ms, gain 0.2, pan 0

### `calendar-days` — CalendarDays
- **Motion** (831 ms, hover/focus + press): Rings tick as the page turns and the days fill in, row by row.
  - `rings` @ (12, 4.6), +0ms: 100ms cubic-bezier(.2,.8,.25,1) → y -1 · spring k400/c15 → rest
  - `r1` @ (12, 13.4), +80ms: 70ms cubic-bezier(.5,0,.85,.35) → s 0.3 · spring k420/c13 → rest
  - `r2` @ (12, 17), +150ms: 70ms cubic-bezier(.5,0,.85,.35) → s 0.3 · spring k420/c13 → rest
- **Sound**: paper (paper) at 0ms, 3200Hz, 90ms, gain 0.092, pan 0; tick (muted metal) at 220ms, 2400Hz, 30ms, gain 0.062, pan 0

### `calendar-plus` — CalendarPlus
- **Motion** (691 ms, hover/focus + press): Plus redraws vertical then horizontal stroke, settling with a soft pop. Binding rings tick up.
  - `rings` @ (12, 4.6), +0ms: 100ms cubic-bezier(.2,.8,.25,1) → y -1 · spring k400/c15 → rest
  - `g` @ (12, 15.1), +90ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: paper (paper) at 100ms, 3200Hz, 80ms, gain 0.2, pan 0; pop (bubble) at 410ms, 560→980Hz, 60ms, gain 0.4, pan 0

### `calendar-x` — CalendarX
- **Motion** (691 ms, hover/focus + press): Two strokes redraw in sequence and cross — firm, no shake. Binding rings tick up.
  - `rings` @ (12, 4.6), +0ms: 100ms cubic-bezier(.2,.8,.25,1) → y -1 · spring k400/c15 → rest
  - `g` @ (12, 15.1), +90ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: paper (paper) at 100ms, 3200Hz, 80ms, gain 0.2, pan 0; wood (wood) at 320ms, 380Hz, 45ms, gain 0.35, pan 0; wood (wood) at 450ms, 330Hz, 55ms, gain 0.38, pan 0

### `chart-area` — ChartArea
- **Motion** (840 ms, hover/focus + press): Area rises from the baseline to its values and settles.
  - `area` @ (12, 16.6), +0ms: 260ms cubic-bezier(.5,0,.85,.35) → sy 0.25 · spring k260/c14 → rest
- **Sound**: air (air movement) at 0ms, 500→1400Hz, 260ms, gain 0.16, pan 0

### `chart-bar` — ChartBar
- **Motion** (430 ms, hover/focus + press): Bars grow out from the axis one after another; values stay truthful.
  - `b1` @ (7.6, 8), +0ms: 50ms cubic-bezier(.5,0,.85,.35) → draw 0 · 260ms cubic-bezier(.2,.8,.25,1) → rest
  - `b2` @ (7.6, 12), +60ms: 50ms cubic-bezier(.5,0,.85,.35) → draw 0 · 260ms cubic-bezier(.2,.8,.25,1) → rest
  - `b3` @ (7.6, 16), +120ms: 50ms cubic-bezier(.5,0,.85,.35) → draw 0 · 260ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: tick (muted metal) at 200ms, 1800Hz, 30ms, gain 0.18, pan 0; tick (muted metal) at 260ms, 2200Hz, 30ms, gain 0.18, pan 0; tick (muted metal) at 320ms, 2600Hz, 30ms, gain 0.18, pan 0

### `chart-line` — ChartLine
- **Motion** (530 ms, hover/focus + press): Line draws along its path from first to last data point.
  - `ln` @ (12, 12), +0ms: 50ms cubic-bezier(.5,0,.85,.35) → draw 0 · 480ms cubic-bezier(.6,0,.35,1) → rest
- **Sound**: digital (restrained digital tone) at 470ms, 880Hz notes 0,4,7, 50ms, gain 0.16, pan 0

### `chart-network` — ChartNetwork (aliases: `nodes`)
- **Motion** (823 ms, hover/focus + press): Nodes appear and the connections between them draw in.
  - `n1` @ (8.4, 14.6), +0ms: 80ms cubic-bezier(.2,.8,.25,1) → s 0.4 · spring k420/c14 → rest
  - `n2` @ (14.2, 8.6), +70ms: 80ms cubic-bezier(.2,.8,.25,1) → s 0.4 · spring k420/c14 → rest
  - `n3` @ (18.4, 15.6), +140ms: 80ms cubic-bezier(.2,.8,.25,1) → s 0.4 · spring k420/c14 → rest
  - `edges` @ (12, 12), +120ms: 50ms cubic-bezier(.5,0,.85,.35) → draw 0 · 280ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: pop (bubble) at 0ms, 600→800Hz, 30ms, gain 0.305, pan 0; pop (bubble) at 70ms, 700→930Hz, 30ms, gain 0.305, pan 0; pop (bubble) at 140ms, 800→1060Hz, 30ms, gain 0.305, pan 0

### `chart-no-axes-column` — ChartNoAxesColumn
- **Motion** (430 ms, hover/focus + press): Columns grow up from the baseline one after another.
  - `a` @ (6, 20.4), +0ms: 50ms cubic-bezier(.5,0,.85,.35) → draw 0 · 260ms cubic-bezier(.2,.8,.25,1) → rest
  - `b` @ (12, 20.4), +60ms: 50ms cubic-bezier(.5,0,.85,.35) → draw 0 · 260ms cubic-bezier(.2,.8,.25,1) → rest
  - `c` @ (18, 20.4), +120ms: 50ms cubic-bezier(.5,0,.85,.35) → draw 0 · 260ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: tick (muted metal) at 200ms, 1800Hz, 30ms, gain 0.18, pan 0; tick (muted metal) at 260ms, 2200Hz, 30ms, gain 0.18, pan 0; tick (muted metal) at 320ms, 2600Hz, 30ms, gain 0.18, pan 0

### `chart-no-axes-combined` — ChartNoAxesCombined
- **Motion** (570 ms, hover/focus + press): Bars grow, then the trend line draws over them with its arrow.
  - `bars` @ (12, 20.4), +0ms: 50ms cubic-bezier(.5,0,.85,.35) → draw 0 · 260ms cubic-bezier(.2,.8,.25,1) → rest
  - `trend` @ (12, 8), +160ms: 50ms cubic-bezier(.5,0,.85,.35) → draw 0 · 360ms cubic-bezier(.6,0,.35,1) → rest
- **Sound**: digital (restrained digital tone) at 530ms, 880Hz notes 0,4,7, 50ms, gain 0.16, pan 0

### `chart-no-axes-gantt` — ChartNoAxesGantt
- **Motion** (470 ms, hover/focus + press): Schedule bars extend from their start dates, one task after another.
  - `a` @ (6, 6), +0ms: 50ms cubic-bezier(.5,0,.85,.35) → draw 0 · 260ms cubic-bezier(.2,.8,.25,1) → rest
  - `b` @ (9, 12), +80ms: 50ms cubic-bezier(.5,0,.85,.35) → draw 0 · 260ms cubic-bezier(.2,.8,.25,1) → rest
  - `c` @ (4.6, 18), +160ms: 50ms cubic-bezier(.5,0,.85,.35) → draw 0 · 260ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: tick (muted metal) at 200ms, 2000Hz, 30ms, gain 0.18, pan 0; tick (muted metal) at 280ms, 2400Hz, 30ms, gain 0.18, pan 0; tick (muted metal) at 360ms, 2800Hz, 30ms, gain 0.18, pan 0

### `chart-pie` — ChartPie
- **Motion** (765 ms, hover/focus + press): The highlighted slice pulls further out from the pie and snaps back.
  - `slice` @ (12.2, 11.8), +0ms: 130ms cubic-bezier(.2,.8,.25,1) → x 1.2, y -1.2 · spring k380/c13 → rest
- **Sound**: tick (muted metal) at 130ms, 2400Hz, 35ms, gain 0.22, pan 0

### `chart-scatter` — ChartScatter
- **Motion** (883 ms, hover/focus + press): Data points pop onto the plot one by one.
  - `d0` @ (8, 15.4), +0ms: 80ms cubic-bezier(.2,.8,.25,1) → s 0.2 · spring k420/c14 → rest
  - `d1` @ (10.8, 10.6), +50ms: 80ms cubic-bezier(.2,.8,.25,1) → s 0.2 · spring k420/c14 → rest
  - `d2` @ (14.4, 13.2), +100ms: 80ms cubic-bezier(.2,.8,.25,1) → s 0.2 · spring k420/c14 → rest
  - `d3` @ (17.6, 7.6), +150ms: 80ms cubic-bezier(.2,.8,.25,1) → s 0.2 · spring k420/c14 → rest
  - `d4` @ (18, 12.4), +200ms: 80ms cubic-bezier(.2,.8,.25,1) → s 0.2 · spring k420/c14 → rest
- **Sound**: pop (bubble) at 40ms, 600→900Hz, 30ms, gain 0.276, pan 0; pop (bubble) at 90ms, 690→990Hz, 30ms, gain 0.276, pan 0; pop (bubble) at 140ms, 780→1080Hz, 30ms, gain 0.276, pan 0; pop (bubble) at 190ms, 870→1170Hz, 30ms, gain 0.276, pan 0; pop (bubble) at 240ms, 960→1260Hz, 30ms, gain 0.276, pan 0

### `chart-spline` — ChartSpline
- **Motion** (530 ms, hover/focus + press): Smooth curve draws through its data from left to right.
  - `ln` @ (12, 12), +0ms: 50ms cubic-bezier(.5,0,.85,.35) → draw 0 · 480ms cubic-bezier(.6,0,.35,1) → rest
- **Sound**: digital (restrained digital tone) at 470ms, 880Hz notes 0,5,9, 50ms, gain 0.16, pan 0

### `circle-gauge` — CircleGauge (aliases: `gauge-circle`)
- **Motion** (911 ms, hover/focus + press): Needle sweeps back toward zero, then surges forward past its reading and settles on it.
  - `needle` @ (12, 12), +0ms: 150ms cubic-bezier(.6,0,.35,1) → r -70 · 200ms cubic-bezier(.2,.8,.25,1) → r 12 · spring k491/c15.1 → rest
- **Sound**: tick (muted metal) at 150ms, 1800Hz, 30ms, gain 0.2, pan 0; tick (muted metal) at 350ms, 2400Hz, 35ms, gain 0.24, pan 0

### `clipboard` — Clipboard
- **Motion** (602 ms, hover/focus + press): Clip lifts and snaps down onto the board.
  - `clip` @ (12, 6), +0ms: 100ms cubic-bezier(.2,.8,.25,1) → y -1.4 · 80ms cubic-bezier(.5,0,.85,.35) → rest · spring k520/c20 → rest
- **Sound**: click (mechanical switch) at 180ms, 2600Hz, 12ms, gain 0.4, pan 0

### `clipboard-check` — ClipboardCheck
- **Motion** (582 ms, hover/focus + press): Check stroke retracts and draws in with a crisp completion. Clip snaps once.
  - `clip` @ (12, 6), +0ms: 90ms cubic-bezier(.2,.8,.25,1) → y -1 · 70ms cubic-bezier(.5,0,.85,.35) → rest · spring k520/c20 → rest
  - `g` @ (12, 13.9), +90ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: click (mechanical switch) at 160ms, 2600Hz, 12ms, gain 0.3, pan 0; glass (glass) at 430ms, 2900Hz, 120ms, gain 0.4, pan 0

### `clipboard-list` — ClipboardList
- **Motion** (582 ms, hover/focus + press): Clip snaps; the list items write in from top to bottom.
  - `clip` @ (12, 6), +0ms: 90ms cubic-bezier(.2,.8,.25,1) → y -1 · 70ms cubic-bezier(.5,0,.85,.35) → rest · spring k520/c20 → rest
  - `items` @ (12, 14), +120ms: 60ms cubic-bezier(.5,0,.85,.35) → draw 0 · 380ms linear → rest
- **Sound**: click (mechanical switch) at 160ms, 2600Hz, 12ms, gain 0.3, pan 0; scratch (pen on paper) at 180ms, 5200Hz, 260ms, gain 0.22, pan 0

### `clipboard-pen` — ClipboardPen
- **Motion** (752 ms, hover/focus + press): Pen signs with three short strokes over the board and lifts; the clip stays clamped.
  - `pen` @ (14, 17), +0ms: 80ms cubic-bezier(.2,.8,.25,1) → x -0.8, y 0.6 · 80ms cubic-bezier(.2,.8,.25,1) → x 0.4 · 80ms cubic-bezier(.2,.8,.25,1) → x -0.5, y 0.5 · spring k320/c17 → rest
- **Sound**: scratch (pen on paper) at 40ms, 4600Hz, 220ms, gain 0.3, pan 0

### `columns-2` — Columns2
- **Motion** (830 ms, hover/focus + press): Column divider slides to rebalance the columns and springs back to centre.
  - `div` @ (12, 12), +0ms: 130ms cubic-bezier(.2,.8,.25,1) → x -2 · spring k260/c12 → rest
- **Sound**: air (air movement) at 0ms, 1400→900Hz, 120ms, gain 0.264, pan 0

### `computer` — Computer
- **Motion** (831 ms, hover/focus + press): Keys press twice on the keyboard; the screen answers with a small nod.
  - `kb` @ (12, 18.6), +0ms: 50ms cubic-bezier(.2,.8,.25,1) → sy 0.9 · spring k500/c16 → rest
  - `scr` @ (12, 13.6), +120ms: 90ms cubic-bezier(.2,.8,.25,1) → sy 0.97 · spring k380/c14 → rest
- **Sound**: click (mechanical switch) at 0ms, 2600Hz, 12ms, gain 0.22, pan 0; click (mechanical switch) at 70ms, 2800Hz, 12ms, gain 0.2, pan 0

### `crosshair` — Crosshair
- **Motion** (775 ms, hover/focus + press): Ticks pull inward as the crosshair tightens on its mark, then relax.
  - `ticks` @ (12, 12), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → s 0.84 · spring k380/c13 → rest
  - `ring` @ (12, 12), +30ms: 110ms cubic-bezier(.2,.8,.25,1) → s 0.92 · spring k380/c13 → rest
- **Sound**: click (mechanical switch) at 110ms, 2400Hz, 12ms, gain 0.353, pan 0

### `database` — Database
- **Motion** (804 ms, hover/focus + press): Top platter lifts and a data layer settles into place.
  - `lid` @ (12, 6), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → y -1.8 · 100ms cubic-bezier(.5,0,.85,.35) → rest · spring k480/c17 → rest
  - `cyl` @ (12, 20.8), +200ms: 60ms cubic-bezier(.5,0,.85,.35) → sy 0.97 · spring k420/c16 → rest
- **Sound**: tick (muted metal) at 220ms, 1700Hz, 50ms, gain 0.204, pan 0; digital (restrained digital tone) at 240ms, 520Hz notes 0,7, 55ms, gain 0.105, pan 0

### `database-zap` — DatabaseZap
- **Motion** (713 ms, hover/focus + press): Bolt drops a short distance with a sharp, quick settle. Top platter lifts once.
  - `lid` @ (12, 6), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → y -1.2 · 90ms cubic-bezier(.5,0,.85,.35) → rest · spring k480/c18 → rest
  - `mod` @ (18, 18), +90ms: 80ms cubic-bezier(.2,.8,.25,1) → y -1.4, s 0.9 · spring k520/c16 → rest
- **Sound**: tick (muted metal) at 200ms, 1700Hz, 40ms, gain 0.063, pan 0; spark (electric) at 200ms, 4200Hz, 70ms, gain 0.088, pan 0

### `file-chart-column` — FileChartColumn
- **Motion** (645 ms, hover/focus + press): Column bars grow up from the baseline in turn. Page lifts slightly.
  - `doc` @ (12, 21.2), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → y -0.9 · spring k330/c15 → rest
  - `g` @ (12, 15.2), +90ms: 60ms cubic-bezier(.5,0,.85,.35) → draw 0 · 320ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: paper (paper) at 60ms, 3200Hz, 80ms, gain 0.107, pan 0; digital (restrained digital tone) at 430ms, 880Hz notes 0,4,7, 45ms, gain 0.077, pan 0

### `file-chart-line` — FileChartLine
- **Motion** (645 ms, hover/focus + press): Trend line draws from left to right. Page lifts slightly.
  - `doc` @ (12, 21.2), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → y -0.9 · spring k330/c15 → rest
  - `g` @ (12, 15), +90ms: 60ms cubic-bezier(.5,0,.85,.35) → draw 0 · 360ms cubic-bezier(.6,0,.35,1) → rest
- **Sound**: paper (paper) at 60ms, 3200Hz, 80ms, gain 0.099, pan 0; digital (restrained digital tone) at 450ms, 880Hz notes 0,4,7, 45ms, gain 0.072, pan 0

### `folder` — Folder
- **Motion** (821 ms, hover/focus + press): Folder hops as it receives something and settles on its base.
  - `fd` @ (12, 19.9), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → y -1.2, sy 1.03 · 90ms cubic-bezier(.5,0,.85,.35) → sy 0.95 · spring k380/c14 → rest
- **Sound**: paper (paper) at 110ms, 2600Hz, 90ms, gain 0.075, pan 0; rubber (rubber / soft contact) at 200ms, 190Hz, 60ms, gain 0.063, pan 0

### `folder-check` — FolderCheck
- **Motion** (720 ms, hover/focus + press): Check stroke retracts and draws in with a crisp completion. Folder gives a small hop.
  - `fd` @ (12, 19.9), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → y -0.9 · spring k340/c14 → rest
  - `g` @ (12, 13.3), +90ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: glass (glass) at 430ms, 2900Hz, 120ms, gain 0.4, pan 0

### `folder-open` — FolderOpen
- **Motion** (794 ms, hover/focus + press): Front cover swings open a little further and settles — contents revealed.
  - `front` @ (4.4, 19.9), +0ms: 130ms cubic-bezier(.2,.8,.25,1) → sy 0.82, x 0.4 · spring k320/c13 → rest
- **Sound**: paper (paper) at 0ms, 2400Hz, 120ms, gain 0.452, pan 0

### `folder-plus` — FolderPlus
- **Motion** (720 ms, hover/focus + press): Plus redraws vertical then horizontal stroke, settling with a soft pop. Folder gives a small hop.
  - `fd` @ (12, 19.9), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → y -0.9 · spring k340/c14 → rest
  - `g` @ (12, 13.3), +90ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: pop (bubble) at 410ms, 560→980Hz, 60ms, gain 0.4, pan 0

### `folder-search` — FolderSearch
- **Motion** (939 ms, hover/focus + press): Small lens makes one scanning loop; handle follows rigidly. Folder gives a small hop.
  - `fd` @ (12, 19.9), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → y -0.9 · spring k397/c15.1 → rest
  - `mod` @ (18, 18), +90ms: 150ms cubic-bezier(.6,0,.35,1) → x -0.9, y -0.5 · 170ms cubic-bezier(.6,0,.35,1) → x 0.8, y 0.3 · spring k303/c16.2 → rest
- **Sound**: glass (glass) at 410ms, 3400Hz, 60ms, gain 0.401, pan 0

### `gauge` — Gauge
- **Motion** (917 ms, hover/focus + press): Needle sweeps back to zero, surges past its reading, and settles on it.
  - `needle` @ (12, 14.6), +0ms: 160ms cubic-bezier(.6,0,.35,1) → r -95 · 220ms cubic-bezier(.2,.8,.25,1) → r 10 · spring k529/c16.3 → rest
- **Sound**: tick (muted metal) at 160ms, 1800Hz, 30ms, gain 0.2, pan 0; tick (muted metal) at 380ms, 2600Hz, 30ms, gain 0.22, pan 0

### `git-branch` — GitBranch
- **Motion** (939 ms, hover/focus + press): A branch draws out from the main line and its new commit pops.
  - `br` @ (12, 12), +0ms: 40ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
  - `n` @ (18, 6.6), +280ms: 80ms cubic-bezier(.2,.8,.25,1) → s 1.25 · spring k467/c14 → rest
- **Sound**: pop (bubble) at 360ms, 600→900Hz, 50ms, gain 0.24, pan 0

### `git-merge` — GitMerge
- **Motion** (939 ms, hover/focus + press): The merge line sweeps from the main branch into the target, which pulses as they join.
  - `mg` @ (12, 12), +0ms: 40ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
  - `n` @ (18, 14), +280ms: 80ms cubic-bezier(.2,.8,.25,1) → s 1.22 · spring k467/c14 → rest
- **Sound**: digital (restrained digital tone) at 360ms, 660Hz notes 0,7, 55ms, gain 0.18, pan 0

### `git-pull-request` — GitPullRequest
- **Motion** (794 ms, hover/focus + press): The request arrow pulls toward the main branch and eases back — changes proposed.
  - `pr` @ (15, 9), +0ms: 130ms cubic-bezier(.2,.8,.25,1) → x -1.4 · spring k320/c13 → rest
  - `n` @ (18, 18.6), +60ms: 80ms cubic-bezier(.2,.8,.25,1) → s 1.15 · spring k400/c13 → rest
- **Sound**: air (air movement) at 0ms, 1600→900Hz, 120ms, gain 0.278, pan 0

### `grid-2x2` — Grid2x2
- **Motion** (420 ms, hover/focus + press): Grid dividers turn a quarter (90°, symmetric) and lock — the layout realigns.
  - `x` @ (12, 12), +0ms: 420ms cubic-bezier(.75,0,.2,1) → r 90 (ends on 90° symmetry)
- **Sound**: tick (muted metal) at 400ms, 2400Hz, 35ms, gain 0.22, pan 0

### `grid-3x3` — Grid3x3
- **Motion** (821 ms, hover/focus + press): Columns, then rows, flex outward and snap back to the 3×3 grid.
  - `v` @ (12, 12), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → sx 1.25 · spring k380/c14 → rest
  - `h` @ (12, 12), +90ms: 110ms cubic-bezier(.2,.8,.25,1) → sy 1.25 · spring k380/c14 → rest
- **Sound**: tick (muted metal) at 110ms, 2200Hz, 30ms, gain 0.2, pan 0; tick (muted metal) at 200ms, 2600Hz, 30ms, gain 0.2, pan 0

### `kanban` — Kanban
- **Motion** (874 ms, hover/focus + press): Columns rebalance as a card moves across: one shortens, the next lengthens, and they settle.
  - `a` @ (5.6, 3.4), +0ms: 130ms cubic-bezier(.2,.8,.25,1) → sy 0.8 · spring k320/c13 → rest
  - `c` @ (18.4, 3.4), +80ms: 130ms cubic-bezier(.2,.8,.25,1) → sy 1.3 · spring k320/c13 → rest
  - `b` @ (12, 3.4), +40ms: 110ms cubic-bezier(.2,.8,.25,1) → sy 0.95 · spring k340/c14 → rest
- **Sound**: paper (paper) at 0ms, 3200Hz, 90ms, gain 0.069, pan 0; tick (muted metal) at 210ms, 2400Hz, 30ms, gain 0.062, pan 0

### `laptop` — Laptop
- **Motion** (791 ms, hover/focus + press): Lid tips forward on its hinge and opens back up.
  - `lid` @ (12, 14.8), +0ms: 140ms cubic-bezier(.2,.8,.25,1) → sy 0.78 · spring k300/c13 → rest
- **Sound**: click (mechanical switch) at 140ms, 1800Hz, 12ms, gain 0.25, pan 0

### `layout-dashboard` — LayoutDashboard
- **Motion** (863 ms, hover/focus + press): Dashboard widgets snap into place one after another, clockwise.
  - `a` @ (7.1, 8.2), +0ms: 80ms cubic-bezier(.2,.8,.25,1) → s 0.82 · spring k420/c14 → rest
  - `b` @ (16.9, 6.2), +60ms: 80ms cubic-bezier(.2,.8,.25,1) → s 0.82 · spring k420/c14 → rest
  - `c` @ (16.9, 16), +120ms: 80ms cubic-bezier(.2,.8,.25,1) → s 0.82 · spring k420/c14 → rest
  - `d` @ (7.1, 18), +180ms: 80ms cubic-bezier(.2,.8,.25,1) → s 0.82 · spring k420/c14 → rest
- **Sound**: tick (muted metal) at 0ms, 2000Hz, 30ms, gain 0.18, pan 0; tick (muted metal) at 60ms, 2300Hz, 30ms, gain 0.18, pan 0; tick (muted metal) at 120ms, 2600Hz, 30ms, gain 0.18, pan 0; tick (muted metal) at 180ms, 2900Hz, 30ms, gain 0.18, pan 0

### `layout-grid` — LayoutGrid
- **Motion** (803 ms, hover/focus + press): Grid tiles pop in a diagonal wave from top-left to bottom-right.
  - `a` @ (7.1, 7.1), +0ms: 80ms cubic-bezier(.2,.8,.25,1) → s 0.82 · spring k420/c14 → rest
  - `b` @ (16.9, 7.1), +60ms: 80ms cubic-bezier(.2,.8,.25,1) → s 0.82 · spring k420/c14 → rest
  - `c` @ (7.1, 16.9), +60ms: 80ms cubic-bezier(.2,.8,.25,1) → s 0.82 · spring k420/c14 → rest
  - `d` @ (16.9, 16.9), +120ms: 80ms cubic-bezier(.2,.8,.25,1) → s 0.82 · spring k420/c14 → rest
- **Sound**: tick (muted metal) at 0ms, 2000Hz, 30ms, gain 0.18, pan 0; tick (muted metal) at 60ms, 2400Hz, 30ms, gain 0.18, pan 0; tick (muted metal) at 120ms, 2800Hz, 30ms, gain 0.18, pan 0

### `layout-list` — LayoutList
- **Motion** (776 ms, hover/focus + press): List rows slide in from the right, one after the other, and settle.
  - `r1` @ (12, 7.3), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → x 2 · spring k360/c15 → rest
  - `r2` @ (12, 16.7), +70ms: 120ms cubic-bezier(.2,.8,.25,1) → x 2 · spring k360/c15 → rest
- **Sound**: paper (paper) at 0ms, 3600Hz, 90ms, gain 0.589, pan 0

### `layout-template` — LayoutTemplate
- **Motion** (843 ms, hover/focus + press): Template blocks drop into their slots — header first, then the two panels.
  - `a` @ (12, 6.8), +0ms: 100ms cubic-bezier(.2,.8,.25,1) → y -1.4 · spring k420/c14 → rest
  - `b` @ (8, 16.6), +80ms: 100ms cubic-bezier(.2,.8,.25,1) → y -1.4 · spring k420/c14 → rest
  - `c` @ (17.8, 16.6), +140ms: 100ms cubic-bezier(.2,.8,.25,1) → y -1.4 · spring k420/c14 → rest
- **Sound**: tick (muted metal) at 100ms, 2000Hz, 30ms, gain 0.18, pan 0; tick (muted metal) at 180ms, 2400Hz, 30ms, gain 0.18, pan 0; tick (muted metal) at 240ms, 2800Hz, 30ms, gain 0.18, pan 0

### `list` — List
- **Motion** (785 ms, hover/focus + press): List rows slide in from the right in a quick cascade.
  - `r0` @ (12, 6), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → x 1.8 · spring k380/c15 → rest
  - `r1` @ (12, 12), +50ms: 110ms cubic-bezier(.2,.8,.25,1) → x 1.8 · spring k380/c15 → rest
  - `r2` @ (12, 18), +100ms: 110ms cubic-bezier(.2,.8,.25,1) → x 1.8 · spring k380/c15 → rest
- **Sound**: paper (paper) at 0ms, 3800Hz, 110ms, gain 0.427, pan 0

### `list-check` — ListCheck
- **Motion** (440 ms, hover/focus + press): Items get checked off one after the other.
  - `c1` @ (5.6, 6.4), +0ms: 60ms cubic-bezier(.5,0,.85,.35) → draw 0 · 220ms cubic-bezier(.2,.8,.25,1) → rest
  - `c2` @ (5.6, 12.4), +160ms: 60ms cubic-bezier(.5,0,.85,.35) → draw 0 · 220ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: glass (glass) at 260ms, 2600Hz, 80ms, gain 0.24, pan 0; glass (glass) at 420ms, 3100Hz, 90ms, gain 0.24, pan 0

### `list-ordered` — ListOrdered
- **Motion** (785 ms, hover/focus + press): Ordered rows slide in from the right one by one, in sequence.
  - `r1` @ (15, 6.4), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → x 1.8 · spring k380/c15 → rest
  - `r2` @ (15, 12), +50ms: 110ms cubic-bezier(.2,.8,.25,1) → x 1.8 · spring k380/c15 → rest
  - `r3` @ (15, 17.6), +100ms: 110ms cubic-bezier(.2,.8,.25,1) → x 1.8 · spring k380/c15 → rest
- **Sound**: paper (paper) at 0ms, 3800Hz, 110ms, gain 0.398, pan 0

### `list-plus` — ListPlus
- **Motion** (785 ms, hover/focus + press): Plus redraws and a new row grows into the list.
  - `pl` @ (18, 18), +0ms: 70ms cubic-bezier(.5,0,.85,.35) → draw 0 · 280ms cubic-bezier(.2,.8,.25,1) → rest
  - `lines` @ (3.6, 12), +60ms: 100ms cubic-bezier(.2,.8,.25,1) → sx 0.92 · spring k360/c14 → rest
- **Sound**: pop (bubble) at 290ms, 560→980Hz, 60ms, gain 0.3, pan 0

### `list-todo` — ListTodo
- **Motion** (945 ms, hover/focus + press): The first task is ticked; the next empty box pulses, waiting its turn.
  - `ck` @ (6, 6.6), +0ms: 60ms cubic-bezier(.5,0,.85,.35) → draw 0 · 220ms cubic-bezier(.2,.8,.25,1) → rest
  - `b2` @ (6, 17), +220ms: 90ms cubic-bezier(.2,.8,.25,1) → s 1.12 · spring k380/c13 → rest
- **Sound**: glass (glass) at 260ms, 2800Hz, 90ms, gain 0.24, pan 0

### `monitor` — Monitor
- **Motion** (791 ms, hover/focus + press): Display tilts back on its stand and rights itself.
  - `scr` @ (12, 20.4), +0ms: 140ms cubic-bezier(.2,.8,.25,1) → sy 0.95, y -0.3 · spring k300/c13 → rest
- **Sound**: click (mechanical switch) at 0ms, 2000Hz, 12ms, gain 0.25, pan 0; digital (restrained digital tone) at 60ms, 660Hz notes 0,7, 60ms, gain 0.2, pan 0

### `monitor-dot` — MonitorDot
- **Motion** (933 ms, hover/focus + press): Status dot pops in from small and settles. Display gives a small nod.
  - `scr` @ (12, 20.4), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → sy 0.96 · spring k320/c14 → rest
  - `dot` @ (18.4, 5.6), +120ms: 80ms cubic-bezier(.5,0,.85,.35) → s 0.3 · spring k420/c12 → rest
- **Sound**: pop (bubble) at 220ms, 820→1300Hz, 50ms, gain 0.35, pan 0

### `notebook` — Notebook
- **Motion** (794 ms, hover/focus + press): Cover lifts on its spiral binding and falls back; the rings rattle.
  - `nb` @ (5, 12), +0ms: 130ms cubic-bezier(.2,.8,.25,1) → sx 0.88 · spring k320/c13 → rest
  - `rings` @ (4.8, 12), +40ms: 60ms cubic-bezier(.2,.8,.25,1) → x -0.6 · spring k500/c16 → rest
- **Sound**: paper (paper) at 0ms, 3200Hz, 120ms, gain 0.115, pan 0; tick (muted metal) at 100ms, 3000Hz, 25ms, gain 0.062, pan 0

### `panel-left` — PanelLeft (aliases: `sidebar`)
- **Motion** (700 ms, hover/focus + press): The panel divider slides as if the panel is being resized, then springs back into place.
  - `div` @ (12, 12), +0ms: 150ms cubic-bezier(.2,.8,.25,1) → x 1.6 · spring k300/c14 → rest
- **Sound**: air (air movement) at 0ms, 900→1600Hz, 130ms, gain 0.16, pan 0; tick (muted metal) at 150ms, 2200Hz, 35ms, gain 0.2, pan 0

### `panel-right` — PanelRight
- **Motion** (700 ms, hover/focus + press): The panel divider slides as if the panel is being resized, then springs back into place.
  - `div` @ (12, 12), +0ms: 150ms cubic-bezier(.2,.8,.25,1) → x -1.6 · spring k300/c14 → rest
- **Sound**: air (air movement) at 0ms, 900→1600Hz, 130ms, gain 0.16, pan 0; tick (muted metal) at 150ms, 2200Hz, 35ms, gain 0.2, pan 0

### `panels-top-left` — PanelsTopLeft
- **Motion** (772 ms, hover/focus + press): Header divider settles down, then the sidebar divider settles right — the layout assembles.
  - `top` @ (12, 9.2), +0ms: 130ms cubic-bezier(.2,.8,.25,1) → y -1.4 · spring k320/c15 → rest
  - `left` @ (9.4, 14.8), +110ms: 130ms cubic-bezier(.2,.8,.25,1) → x -1.4 · spring k320/c15 → rest
- **Sound**: tick (muted metal) at 130ms, 2200Hz, 35ms, gain 0.2, pan 0; tick (muted metal) at 240ms, 2600Hz, 35ms, gain 0.2, pan 0

### `percent` — Percent
- **Motion** (480 ms, hover/focus + press): Percent sign turns half a revolution (point-symmetric) and locks.
  - `pc` @ (12, 12), +0ms: 480ms cubic-bezier(.75,0,.2,1) → r 180 (ends on 180° symmetry)
- **Sound**: tick (muted metal) at 460ms, 2600Hz, 40ms, gain 0.24, pan 0

### `presentation` — Presentation
- **Motion** (721 ms, hover/focus + press): Chart on the board draws in as the presenter reveals the slide.
  - `chart` @ (12, 9), +0ms: 50ms cubic-bezier(.5,0,.85,.35) → draw 0 · 420ms cubic-bezier(.6,0,.35,1) → rest
  - `board` @ (12, 15.8), +0ms: 100ms cubic-bezier(.2,.8,.25,1) → sy 0.97 · spring k380/c14 → rest
- **Sound**: digital (restrained digital tone) at 430ms, 880Hz notes 0,4,7, 50ms, gain 0.16, pan 0

### `rows-2` — Rows2
- **Motion** (830 ms, hover/focus + press): Row divider slides to rebalance the rows and springs back to centre.
  - `div` @ (12, 12), +0ms: 130ms cubic-bezier(.2,.8,.25,1) → y -2 · spring k260/c12 → rest
- **Sound**: air (air movement) at 0ms, 1400→900Hz, 120ms, gain 0.283, pan 0

### `sigma` — Sigma
- **Motion** (510 ms, hover/focus + press): Sigma writes itself in one continuous stroke.
  - `sg` @ (12, 12), +0ms: 50ms cubic-bezier(.5,0,.85,.35) → draw 0 · 460ms cubic-bezier(.6,0,.35,1) → rest
- **Sound**: scratch (pen on paper) at 0ms, 5000Hz, 340ms, gain 0.2, pan 0

### `smartphone` — Smartphone
- **Motion** (588 ms, hover/focus + press): Phone buzzes: a short, small sideways vibration, then still.
  - `ph` @ (12, 12), +0ms: 40ms cubic-bezier(.2,.8,.25,1) → x -0.5 · 40ms cubic-bezier(.2,.8,.25,1) → x 0.5 · 40ms cubic-bezier(.2,.8,.25,1) → x -0.5 · 40ms cubic-bezier(.2,.8,.25,1) → x 0.4 · spring k500/c20 → rest
- **Sound**: engine (motor hum) at 0ms, 120→110Hz, 170ms, gain 0.283, pan 0

### `table` — Table
- **Motion** (470 ms, hover/focus + press): Header rule draws, then the row and column rules write in beneath it.
  - `hd` @ (12, 9), +0ms: 50ms cubic-bezier(.5,0,.85,.35) → draw 0 · 200ms cubic-bezier(.2,.8,.25,1) → rest
  - `rows` @ (12, 12), +140ms: 50ms cubic-bezier(.5,0,.85,.35) → draw 0 · 280ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: tick (muted metal) at 250ms, 2200Hz, 30ms, gain 0.2, pan 0; tick (muted metal) at 470ms, 2600Hz, 30ms, gain 0.2, pan 0

### `table-properties` — TableProperties
- **Motion** (410 ms, hover/focus + press): Properties column draws, then a new row writes in.
  - `hd` @ (12, 9), +0ms: 50ms cubic-bezier(.5,0,.85,.35) → draw 0 · 240ms cubic-bezier(.2,.8,.25,1) → rest
  - `rows` @ (9, 14.8), +160ms: 50ms cubic-bezier(.5,0,.85,.35) → draw 0 · 200ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: tick (muted metal) at 290ms, 2200Hz, 30ms, gain 0.2, pan 0; tick (muted metal) at 410ms, 2600Hz, 30ms, gain 0.2, pan 0

### `tablet` — Tablet
- **Motion** (729 ms, hover/focus + press): Tablet tilts in the hand and settles upright.
  - `tab` @ (12, 12), +0ms: 140ms cubic-bezier(.2,.8,.25,1) → r -8 · spring k260/c13 → rest
- **Sound**: tick (muted metal) at 140ms, 2000Hz, 30ms, gain 0.18, pan 0

### `target` — Target
- **Motion** (813 ms, hover/focus + press): Bullseye: the centre takes the hit and the rings ripple outward in turn.
  - `c` @ (12, 12), +0ms: 70ms cubic-bezier(.5,0,.85,.35) → s 0.6 · spring k420/c12 → rest
  - `m` @ (12, 12), +60ms: 80ms cubic-bezier(.2,.8,.25,1) → s 1.08 · spring k400/c14 → rest
  - `o` @ (12, 12), +120ms: 80ms cubic-bezier(.2,.8,.25,1) → s 1.05 · spring k400/c14 → rest
- **Sound**: thud (weighty impact) at 0ms, 160Hz, 70ms, gain 0.6, pan 0; wood (wood) at 10ms, 700Hz, 30ms, gain 0.6, pan 0

### `trending-down` — TrendingDown
- **Motion** (921 ms, hover/focus + press): Trend line falls as it draws; the arrowhead pushes forward down-right.
  - `ln` @ (12, 12), +0ms: 50ms cubic-bezier(.5,0,.85,.35) → draw 0 · 380ms cubic-bezier(.6,0,.35,1) → rest
  - `ar` @ (19, 15), +320ms: 90ms cubic-bezier(.2,.8,.25,1) → x 1, y 1 · spring k603/c16.4 → rest
- **Sound**: digital (restrained digital tone) at 410ms, 880Hz notes 0,-3,-7, 50ms, gain 0.18, pan 0

### `trending-up` — TrendingUp
- **Motion** (921 ms, hover/focus + press): Trend line climbs as it draws; the arrowhead pushes forward up-right.
  - `ln` @ (12, 12), +0ms: 50ms cubic-bezier(.5,0,.85,.35) → draw 0 · 380ms cubic-bezier(.6,0,.35,1) → rest
  - `ar` @ (19, 9), +320ms: 90ms cubic-bezier(.2,.8,.25,1) → x 1, y -1 · spring k603/c16.4 → rest
- **Sound**: digital (restrained digital tone) at 410ms, 660Hz notes 0,4,7, 50ms, gain 0.18, pan 0

### `workflow` — Workflow
- **Motion** (918 ms, hover/focus + press): First step pulses, the connector draws to the next step, which pops on arrival.
  - `a` @ (6.9, 6.9), +0ms: 80ms cubic-bezier(.2,.8,.25,1) → s 1.12 · spring k544/c15.2 → rest
  - `ln` @ (10, 15), +80ms: 40ms cubic-bezier(.5,0,.85,.35) → draw 0 · 220ms cubic-bezier(.2,.8,.25,1) → rest
  - `b` @ (17.1, 17.1), +300ms: 80ms cubic-bezier(.2,.8,.25,1) → s 1.15 · spring k544/c15.2 → rest
- **Sound**: pop (bubble) at 0ms, 500→700Hz, 40ms, gain 0.34, pan 0; pop (bubble) at 300ms, 700→980Hz, 40ms, gain 0.374, pan 0

## 6. Website content, blogs & CMS

### `book` — Book
- **Motion** (729 ms, hover/focus + press): Book tips back on its spine as if pulled from a shelf, then settles.
  - `bk` @ (4.8, 21.6), +0ms: 140ms cubic-bezier(.2,.8,.25,1) → r -7 · spring k260/c13 → rest
- **Sound**: paper (paper) at 90ms, 2400Hz, 120ms, gain 0.096, pan 0; wood (wood) at 529ms, 300Hz, 50ms, gain 0.064, pan 0

### `book-bookmark` — BookBookmark (aliases: `book-marked`)
- **Motion** (769 ms, hover/focus + press): Ribbon marker tugs down out of the book and springs back.
  - `rib` @ (12, 3), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → sy 1.25 · spring k357/c12 → rest
  - `bk` @ (4.8, 21.6), +0ms: 100ms cubic-bezier(.2,.8,.25,1) → r -3 · spring k320/c14 → rest
- **Sound**: paper (paper) at 0ms, 3200Hz, 80ms, gain 0.6, pan 0

### `book-open` — BookOpen
- **Motion** (520 ms, hover/focus + press): A page turns: the right page sweeps over the spine to the left in one fluid flip.
  - `r` @ (12, 12), +0ms: 520ms cubic-bezier(.6,0,.35,1) → sx -1 (ends on mirror symmetry)
- **Sound**: paper (paper) at 120ms, 2800Hz, 260ms, gain 0.128, pan 0.12→-0.12

### `book-text` — BookText
- **Motion** (670 ms, hover/focus + press): Text lines write in, top to bottom. Book tips slightly.
  - `bk` @ (4.8, 21.6), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → r -4 · spring k300/c14 → rest
  - `g` @ (12.1, 9.8), +90ms: 60ms cubic-bezier(.5,0,.85,.35) → draw 0 · 420ms linear → rest
- **Sound**: scratch (pen on paper) at 150ms, 5200Hz, 300ms, gain 0.25, pan 0

### `bookmark` — Bookmark
- **Motion** (820 ms, hover/focus + press): Ribbon dips as it is placed between pages and settles.
  - `bm` @ (12, 3), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → sy 1.09 · spring k393/c12 → rest
- **Sound**: paper (paper) at 70ms, 3600Hz, 70ms, gain 0.3, pan 0

### `bookmark-plus` — BookmarkPlus
- **Motion** (789 ms, hover/focus + press): Plus redraws vertical then horizontal stroke, settling with a soft pop. Ribbon dips slightly.
  - `bm` @ (12, 3), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → sy 1.06 · spring k330/c12 → rest
  - `g` @ (12, 9.6), +90ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: pop (bubble) at 410ms, 560→980Hz, 60ms, gain 0.4, pan 0

### `calendar` — Calendar
- **Motion** (751 ms, hover/focus + press): Binding rings lift as a page turns, then the calendar settles.
  - `rings` @ (12, 4.6), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → y -1.2 · spring k380/c14 → rest
  - `cal` @ (12, 20.8), +60ms: 100ms cubic-bezier(.5,0,.85,.35) → sy 0.97 · spring k400/c15 → rest
- **Sound**: paper (paper) at 110ms, 3000Hz, 120ms, gain 0.32, pan 0

### `calendar-days` — CalendarDays
- **Motion** (831 ms, hover/focus + press): Rings tick as the page turns and the days fill in, row by row.
  - `rings` @ (12, 4.6), +0ms: 100ms cubic-bezier(.2,.8,.25,1) → y -1 · spring k400/c15 → rest
  - `r1` @ (12, 13.4), +80ms: 70ms cubic-bezier(.5,0,.85,.35) → s 0.3 · spring k420/c13 → rest
  - `r2` @ (12, 17), +150ms: 70ms cubic-bezier(.5,0,.85,.35) → s 0.3 · spring k420/c13 → rest
- **Sound**: paper (paper) at 0ms, 3200Hz, 90ms, gain 0.092, pan 0; tick (muted metal) at 220ms, 2400Hz, 30ms, gain 0.062, pan 0

### `camera` — Camera
- **Motion** (675 ms, hover/focus + press): Shutter fires: the aperture snaps closed and reopens; the body stays stable.
  - `lens` @ (12, 13.2), +0ms: 60ms cubic-bezier(.5,0,.85,.35) → s 0.45 · 40ms linear → s 0.45 · spring k460/c15 → rest
- **Sound**: click (mechanical switch) at 0ms, 2600Hz, 12ms, gain 0.4, pan 0; click (mechanical switch) at 100ms, 2000Hz, 12ms, gain 0.32, pan 0

### `clapperboard` — Clapperboard
- **Motion** (664 ms, hover/focus + press): Clapper arm lifts on its hinge and snaps shut — action!
  - `arm` @ (3.2, 9.4), +0ms: 150ms cubic-bezier(.2,.8,.25,1) → r -16 · 50ms linear → r -16 · 80ms cubic-bezier(.5,0,.85,.35) → rest · spring k600/c24 → rest
- **Sound**: wood (wood) at 280ms, 1100Hz, 30ms, gain 0.45, pan 0; click (mechanical switch) at 280ms, 3000Hz, 12ms, gain 0.25, pan 0

### `clock` — Clock
- **Motion** (944 ms, hover/focus + press): Minute hand sweeps one full hour and stops; the hour hand ticks once in response. Never spins endlessly.
  - `min` @ (12, 12), +0ms: 680ms cubic-bezier(.6,0,.35,1) → r 360 (ends on 360° symmetry)
  - `hr` @ (12, 12), +520ms: 80ms cubic-bezier(.2,.8,.25,1) → r 6 · spring k1370/c25.9 → rest
- **Sound**: tick (muted metal) at 0ms, 2700Hz, 30ms, gain 0.22, pan 0; tick (muted metal) at 670ms, 2400Hz, 40ms, gain 0.26, pan 0

### `eye` — Eye
- **Motion** (933 ms, hover/focus + press): Eye blinks (lids close vertically and reopen), then the iris glances left and right.
  - `lids` @ (12, 12), +0ms: 110ms cubic-bezier(.5,0,.85,.35) → sy 0.1 · spring k1234/c32.6 → rest
  - `iris` @ (12, 12), +300ms: 140ms cubic-bezier(.2,.8,.25,1) → x -1.5 · 170ms cubic-bezier(.2,.8,.25,1) → x 1.2 · spring k881/c29.1 → rest
- **Sound**: tick (muted metal) at 110ms, 1500Hz, 30ms, gain 0.276, pan 0

### `eye-off` — EyeOff
- **Motion** (569 ms, hover/focus + press): Disable slash draws across with a knockout gap; the object settles still. Eye blinks once.
  - `lids` @ (12, 12), +0ms: 110ms cubic-bezier(.5,0,.85,.35) → sy 0.1 · spring k420/c19 → rest
  - `off` @ (12, 12), +0ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: click (mechanical switch) at 350ms, 1500Hz, 12ms, gain 0.164, pan 0; rubber (rubber / soft contact) at 380ms, 120Hz, 70ms, gain 0.117, pan 0

### `file` — File
- **Motion** (860 ms, hover/focus + press): Page lifts off the desk and the corner fold flicks.
  - `doc` @ (12, 21.2), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → y -1.1 · spring k320/c14 → rest
  - `fold` @ (13.8, 8), +50ms: 110ms cubic-bezier(.2,.8,.25,1) → s 0.7 · spring k300/c12 → rest
- **Sound**: paper (paper) at 60ms, 3200Hz, 110ms, gain 0.175, pan 0

### `file-check` — FileCheck
- **Motion** (645 ms, hover/focus + press): Check stroke retracts and draws in with a crisp completion. Page lifts slightly.
  - `doc` @ (12, 21.2), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → y -0.9 · spring k330/c15 → rest
  - `g` @ (12, 14.6), +90ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: paper (paper) at 60ms, 3200Hz, 80ms, gain 0.22, pan 0; glass (glass) at 430ms, 2900Hz, 120ms, gain 0.4, pan 0

### `file-code` — FileCode
- **Motion** (825 ms, hover/focus + press): Brackets part and close like a cursor typing between them. Page lifts slightly.
  - `doc` @ (12, 21.2), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → y -0.9 · spring k330/c15 → rest
  - `g` @ (12, 14.6), +90ms: 100ms cubic-bezier(.2,.8,.25,1) → sx 1.25 · spring k380/c13 → rest
- **Sound**: paper (paper) at 60ms, 3200Hz, 80ms, gain 0.22, pan 0; click (mechanical switch) at 190ms, 2600Hz, 12ms, gain 0.25, pan 0; click (mechanical switch) at 260ms, 2900Hz, 12ms, gain 0.2, pan 0

### `file-headphone` — FileHeadphone (aliases: `file-audio`)
- **Motion** (781 ms, hover/focus + press): Headphones pulse to a beat. Page lifts slightly.
  - `doc` @ (12, 21.2), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → y -0.9 · spring k330/c15 → rest
  - `g` @ (12, 14.4), +90ms: 80ms cubic-bezier(.2,.8,.25,1) → s 1.15 · spring k420/c13 → rest
- **Sound**: paper (paper) at 60ms, 3200Hz, 80ms, gain 0.12, pan 0; pluck (plucked string) at 170ms, 196Hz, 160ms, gain 0.141, pan 0

### `file-image` — FileImage
- **Motion** (864 ms, hover/focus + press): A tiny landscape: the sun bobs over the hills. Page lifts slightly.
  - `doc` @ (12, 21.2), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → y -0.9 · spring k330/c15 → rest
  - `g` @ (12, 14.8), +90ms: 110ms cubic-bezier(.2,.8,.25,1) → y -1 · spring k320/c13 → rest
- **Sound**: paper (paper) at 60ms, 3200Hz, 80ms, gain 0.055, pan 0; glass (glass) at 200ms, 2400Hz, 120ms, gain 0.05, pan 0

### `file-minus` — FileMinus
- **Motion** (685 ms, hover/focus + press): Minus contracts to its centre and springs back as the page lifts slightly.
  - `doc` @ (12, 21.2), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → y -0.9 · spring k330/c15 → rest
  - `g` @ (12, 14.6), +80ms: 100ms cubic-bezier(.5,0,.85,.35) → sx 0.15 · spring k340/c17 → rest
- **Sound**: paper (paper) at 0ms, 3200Hz, 80ms, gain 0.22, pan 0; pop (bubble) at 180ms, 720→420Hz, 60ms, gain 0.3, pan 0

### `file-pen` — FilePen (aliases: `file-edit`)
- **Motion** (810 ms, hover/focus + press): Pen makes three short writing strokes and lifts. Page lifts slightly.
  - `doc` @ (12, 21.2), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → y -0.9 · spring k330/c15 → rest
  - `g` @ (12, 14.6), +90ms: 80ms cubic-bezier(.2,.8,.25,1) → x -0.6, y 0.5 · 80ms cubic-bezier(.2,.8,.25,1) → x 0.3, y 0 · 80ms cubic-bezier(.2,.8,.25,1) → x -0.3, y 0.45 · spring k320/c18 → rest
- **Sound**: paper (paper) at 60ms, 3200Hz, 80ms, gain 0.22, pan 0; scratch (pen on paper) at 130ms, 4600Hz, 220ms, gain 0.35, pan 0

### `file-play` — FilePlay (aliases: `file-video`)
- **Motion** (847 ms, hover/focus + press): Play triangle nudges forward and settles. Page lifts slightly.
  - `doc` @ (12, 21.2), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → y -0.9 · spring k330/c15 → rest
  - `g` @ (12.4, 14.6), +90ms: 110ms cubic-bezier(.2,.8,.25,1) → x 1 · spring k360/c13 → rest
- **Sound**: paper (paper) at 60ms, 3200Hz, 80ms, gain 0.22, pan 0; click (mechanical switch) at 200ms, 2400Hz, 12ms, gain 0.35, pan 0

### `file-plus` — FilePlus
- **Motion** (645 ms, hover/focus + press): Plus redraws vertical then horizontal stroke, settling with a soft pop. Page lifts slightly.
  - `doc` @ (12, 21.2), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → y -0.9 · spring k330/c15 → rest
  - `g` @ (12, 14.6), +90ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: paper (paper) at 60ms, 3200Hz, 80ms, gain 0.22, pan 0; pop (bubble) at 410ms, 560→980Hz, 60ms, gain 0.4, pan 0

### `file-search` — FileSearch
- **Motion** (939 ms, hover/focus + press): Small lens makes one scanning loop; handle follows rigidly. Page lifts slightly.
  - `doc` @ (12, 21.2), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → y -0.9 · spring k385/c16.2 → rest
  - `g` @ (12, 14.4), +90ms: 150ms cubic-bezier(.6,0,.35,1) → x -0.9, y -0.5 · 170ms cubic-bezier(.6,0,.35,1) → x 0.8, y 0.3 · spring k303/c16.2 → rest
- **Sound**: paper (paper) at 60ms, 3200Hz, 80ms, gain 0.353, pan 0; glass (glass) at 410ms, 3400Hz, 60ms, gain 0.401, pan 0

### `file-text` — FileText
- **Motion** (645 ms, hover/focus + press): Text lines write in, top to bottom. Page lifts slightly.
  - `doc` @ (12, 21.2), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → y -0.9 · spring k330/c15 → rest
  - `g` @ (12, 14.6), +90ms: 60ms cubic-bezier(.5,0,.85,.35) → draw 0 · 420ms linear → rest
- **Sound**: paper (paper) at 60ms, 3200Hz, 80ms, gain 0.22, pan 0; scratch (pen on paper) at 150ms, 5200Hz, 300ms, gain 0.25, pan 0

### `folder` — Folder
- **Motion** (821 ms, hover/focus + press): Folder hops as it receives something and settles on its base.
  - `fd` @ (12, 19.9), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → y -1.2, sy 1.03 · 90ms cubic-bezier(.5,0,.85,.35) → sy 0.95 · spring k380/c14 → rest
- **Sound**: paper (paper) at 110ms, 2600Hz, 90ms, gain 0.075, pan 0; rubber (rubber / soft contact) at 200ms, 190Hz, 60ms, gain 0.063, pan 0

### `folder-open` — FolderOpen
- **Motion** (794 ms, hover/focus + press): Front cover swings open a little further and settles — contents revealed.
  - `front` @ (4.4, 19.9), +0ms: 130ms cubic-bezier(.2,.8,.25,1) → sy 0.82, x 0.4 · spring k320/c13 → rest
- **Sound**: paper (paper) at 0ms, 2400Hz, 120ms, gain 0.452, pan 0

### `folder-plus` — FolderPlus
- **Motion** (720 ms, hover/focus + press): Plus redraws vertical then horizontal stroke, settling with a soft pop. Folder gives a small hop.
  - `fd` @ (12, 19.9), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → y -0.9 · spring k340/c14 → rest
  - `g` @ (12, 13.3), +90ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: pop (bubble) at 410ms, 560→980Hz, 60ms, gain 0.4, pan 0

### `gallery-horizontal` — GalleryHorizontal
- **Motion** (730 ms, hover/focus + press): Carousel swipes: the card slides left toward the next item and springs back.
  - `card` @ (12, 12), +0ms: 150ms cubic-bezier(.2,.8,.25,1) → x -2.2 · spring k260/c14 → rest
- **Sound**: air (air movement) at 0ms, 1800→900Hz, 130ms, gain 0.18, pan 0.1→-0.1

### `highlighter` — Highlighter
- **Motion** (822 ms, hover/focus + press): Highlighter swipes along the line, which draws in beneath its tip.
  - `mk` @ (10, 14), +0ms: 90ms cubic-bezier(.2,.8,.25,1) → x -1 · 200ms cubic-bezier(.6,0,.35,1) → x 1 · spring k320/c15 → rest
  - `hl` @ (7, 20.4), +60ms: 50ms cubic-bezier(.5,0,.85,.35) → draw 0 · 260ms cubic-bezier(.6,0,.35,1) → rest
- **Sound**: scratch (pen on paper) at 60ms, 3000Hz, 240ms, gain 0.22, pan 0

### `image` — Image
- **Motion** (923 ms, hover/focus + press): Sun rises over the hills inside the frame and settles in place.
  - `sun` @ (9, 8.8), +0ms: 110ms cubic-bezier(.5,0,.85,.35) → y 1.6 · 220ms cubic-bezier(.2,.8,.25,1) → y -0.7 · spring k240/c14 → rest
- **Sound**: glass (glass) at 290ms, 2400Hz, 160ms, gain 0.24, pan 0

### `images` — Images
- **Motion** (783 ms, hover/focus + press): Front photo shuffles down-left off the stack and settles back on top.
  - `front` @ (10, 14), +0ms: 140ms cubic-bezier(.2,.8,.25,1) → x -1, y 1, r -3 · spring k320/c14 → rest
  - `back` @ (14, 10), +40ms: 120ms cubic-bezier(.2,.8,.25,1) → x 0.6, y -0.6 · spring k320/c14 → rest
- **Sound**: paper (paper) at 0ms, 3000Hz, 110ms, gain 0.422, pan 0

### `letter-h` — LetterH (aliases: `heading`)
- **Motion** (721 ms, hover/focus + press): Heading crossbar redraws between the two uprights.
  - `bar` @ (12, 12), +0ms: 60ms cubic-bezier(.5,0,.85,.35) → draw 0 · 260ms cubic-bezier(.2,.8,.25,1) → rest
  - `up` @ (12, 12), +0ms: 100ms cubic-bezier(.2,.8,.25,1) → sy 1.06 · spring k380/c14 → rest
- **Sound**: tick (muted metal) at 320ms, 2600Hz, 30ms, gain 0.2, pan 0

### `list` — List
- **Motion** (785 ms, hover/focus + press): List rows slide in from the right in a quick cascade.
  - `r0` @ (12, 6), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → x 1.8 · spring k380/c15 → rest
  - `r1` @ (12, 12), +50ms: 110ms cubic-bezier(.2,.8,.25,1) → x 1.8 · spring k380/c15 → rest
  - `r2` @ (12, 18), +100ms: 110ms cubic-bezier(.2,.8,.25,1) → x 1.8 · spring k380/c15 → rest
- **Sound**: paper (paper) at 0ms, 3800Hz, 110ms, gain 0.427, pan 0

### `list-check` — ListCheck
- **Motion** (440 ms, hover/focus + press): Items get checked off one after the other.
  - `c1` @ (5.6, 6.4), +0ms: 60ms cubic-bezier(.5,0,.85,.35) → draw 0 · 220ms cubic-bezier(.2,.8,.25,1) → rest
  - `c2` @ (5.6, 12.4), +160ms: 60ms cubic-bezier(.5,0,.85,.35) → draw 0 · 220ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: glass (glass) at 260ms, 2600Hz, 80ms, gain 0.24, pan 0; glass (glass) at 420ms, 3100Hz, 90ms, gain 0.24, pan 0

### `list-ordered` — ListOrdered
- **Motion** (785 ms, hover/focus + press): Ordered rows slide in from the right one by one, in sequence.
  - `r1` @ (15, 6.4), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → x 1.8 · spring k380/c15 → rest
  - `r2` @ (15, 12), +50ms: 110ms cubic-bezier(.2,.8,.25,1) → x 1.8 · spring k380/c15 → rest
  - `r3` @ (15, 17.6), +100ms: 110ms cubic-bezier(.2,.8,.25,1) → x 1.8 · spring k380/c15 → rest
- **Sound**: paper (paper) at 0ms, 3800Hz, 110ms, gain 0.398, pan 0

### `message-circle` — MessageCircle
- **Motion** (820 ms, hover/focus + press): Speech bubble pops up from its tail and settles.
  - `mb` @ (4.2, 20.2), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → s 1.07 · spring k393/c12 → rest
- **Sound**: pop (bubble) at 70ms, 420→760Hz, 70ms, gain 0.34, pan 0

### `newspaper` — Newspaper
- **Motion** (781 ms, hover/focus + press): Newspaper is snapped open — a crisp flick — and settles flat.
  - `np` @ (12, 20.6), +0ms: 80ms cubic-bezier(.2,.8,.25,1) → sy 0.9 · 80ms cubic-bezier(.2,.8,.25,1) → sy 1.03 · spring k380/c14 → rest
- **Sound**: paper (paper) at 0ms, 2600Hz, 180ms, gain 0.32, pan 0

### `notebook` — Notebook
- **Motion** (794 ms, hover/focus + press): Cover lifts on its spiral binding and falls back; the rings rattle.
  - `nb` @ (5, 12), +0ms: 130ms cubic-bezier(.2,.8,.25,1) → sx 0.88 · spring k320/c13 → rest
  - `rings` @ (4.8, 12), +40ms: 60ms cubic-bezier(.2,.8,.25,1) → x -0.6 · spring k500/c16 → rest
- **Sound**: paper (paper) at 0ms, 3200Hz, 120ms, gain 0.115, pan 0; tick (muted metal) at 100ms, 3000Hz, 25ms, gain 0.062, pan 0

### `notebook-pen` — NotebookPen
- **Motion** (752 ms, hover/focus + press): Pen writes a short note on the notebook page and lifts.
  - `pen` @ (14, 14), +0ms: 80ms cubic-bezier(.2,.8,.25,1) → x -0.8, y 0.6 · 80ms cubic-bezier(.2,.8,.25,1) → x 0.4 · 80ms cubic-bezier(.2,.8,.25,1) → x -0.5, y 0.5 · spring k320/c17 → rest
- **Sound**: scratch (pen on paper) at 40ms, 4600Hz, 230ms, gain 0.3, pan 0

### `pen` — Pen
- **Motion** (752 ms, hover/focus + press): Pen glides through a short handwritten stroke and lifts.
  - `pen` @ (4, 20), +0ms: 80ms cubic-bezier(.2,.8,.25,1) → x -0.8, y 0.7 · 80ms cubic-bezier(.2,.8,.25,1) → x 0.5, y 0 · 80ms cubic-bezier(.2,.8,.25,1) → x -0.6, y 0.6 · spring k320/c17 → rest
- **Sound**: scratch (pen on paper) at 40ms, 4800Hz, 230ms, gain 0.3, pan 0

### `pen-line` — PenLine
- **Motion** (752 ms, hover/focus + press): Pen writes while the baseline draws in beneath it.
  - `pen` @ (4, 20), +0ms: 80ms cubic-bezier(.2,.8,.25,1) → x -0.8, y 0.7 · 80ms cubic-bezier(.2,.8,.25,1) → x 0.5, y 0 · 80ms cubic-bezier(.2,.8,.25,1) → x -0.6, y 0.6 · spring k320/c17 → rest
  - `ln` @ (16, 20.4), +60ms: 60ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: scratch (pen on paper) at 40ms, 4800Hz, 260ms, gain 0.3, pan 0

### `pencil` — Pencil
- **Motion** (752 ms, hover/focus + press): Pencil writes three short zig-zag strokes with its tip and lifts.
  - `pc` @ (6, 18), +0ms: 80ms cubic-bezier(.2,.8,.25,1) → x -0.8, y 0.7 · 80ms cubic-bezier(.2,.8,.25,1) → x 0.5, y 0 · 80ms cubic-bezier(.2,.8,.25,1) → x -0.6, y 0.6 · spring k320/c17 → rest
- **Sound**: scratch (pen on paper) at 40ms, 4200Hz, 230ms, gain 0.32, pan 0

### `pencil-line` — PencilLine
- **Motion** (752 ms, hover/focus + press): Pencil writes as the guide line underneath draws in from left to right.
  - `pc` @ (6, 18), +0ms: 80ms cubic-bezier(.2,.8,.25,1) → x -0.8, y 0.7 · 80ms cubic-bezier(.2,.8,.25,1) → x 0.5, y 0 · 80ms cubic-bezier(.2,.8,.25,1) → x -0.6, y 0.6 · spring k320/c17 → rest
  - `ln` @ (16, 20.2), +60ms: 60ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: scratch (pen on paper) at 40ms, 4200Hz, 260ms, gain 0.3, pan 0

### `quote` — Quote
- **Motion** (793 ms, hover/focus + press): The two quote marks hop in turn, like speech beginning.
  - `a` @ (6.1, 15), +0ms: 100ms cubic-bezier(.2,.8,.25,1) → y -1.4 · spring k420/c14 → rest
  - `b` @ (16.9, 15), +90ms: 100ms cubic-bezier(.2,.8,.25,1) → y -1.4 · spring k420/c14 → rest
- **Sound**: pop (bubble) at 0ms, 500→700Hz, 40ms, gain 0.381, pan 0; pop (bubble) at 90ms, 600→840Hz, 40ms, gain 0.381, pan 0

### `rss` — Rss
- **Motion** (877 ms, hover/focus + press): Feed pulses: the dot pops, then each arc ripples outward in turn.
  - `dot` @ (5.6, 18.4), +0ms: 80ms cubic-bezier(.2,.8,.25,1) → s 1.5 · spring k420/c13 → rest
  - `a1` @ (4.4, 19.6), +70ms: 90ms cubic-bezier(.2,.8,.25,1) → s 1.08 · spring k360/c13 → rest
  - `a2` @ (4.4, 19.6), +140ms: 90ms cubic-bezier(.2,.8,.25,1) → s 1.05 · spring k360/c13 → rest
- **Sound**: pop (bubble) at 0ms, 700→1000Hz, 40ms, gain 0.576, pan 0; digital (restrained digital tone) at 140ms, 1318Hz, 50ms, gain 0.384, pan 0

### `share-2` — Share2
- **Motion** (925 ms, hover/focus + press): Source node pulses; the signal travels along both links and each recipient node pops in turn.
  - `src` @ (6, 12), +0ms: 90ms cubic-bezier(.2,.8,.25,1) → s 1.2 · spring k380/c13 → rest
  - `n1` @ (18, 5.6), +140ms: 90ms cubic-bezier(.2,.8,.25,1) → s 1.22 · spring k380/c13 → rest
  - `n2` @ (18, 18.4), +200ms: 90ms cubic-bezier(.2,.8,.25,1) → s 1.22 · spring k380/c13 → rest
- **Sound**: pop (bubble) at 90ms, 520→700Hz, 50ms, gain 0.26, pan -0.15; pop (bubble) at 230ms, 700→980Hz, 50ms, gain 0.24, pan 0.15; pop (bubble) at 290ms, 640→900Hz, 50ms, gain 0.24, pan 0.15

### `tag` — Tag
- **Motion** (810 ms, hover/focus + press): Price tag swings from its hole and settles.
  - `tag` @ (7.8, 7.8), +0ms: 150ms cubic-bezier(.2,.8,.25,1) → r 12 · spring k356/c12 → rest
- **Sound**: paper (paper) at 0ms, 3400Hz, 70ms, gain 0.6, pan 0

### `tags` — Tags
- **Motion** (929 ms, hover/focus + press): Front tag swings from its hole while the one behind sways a beat later.
  - `tag` @ (7, 9.4), +0ms: 150ms cubic-bezier(.2,.8,.25,1) → r 12 · spring k356/c12 → rest
  - `back` @ (7, 7), +90ms: 150ms cubic-bezier(.2,.8,.25,1) → r 8 · spring k317/c12 → rest
- **Sound**: paper (paper) at 0ms, 3400Hz, 90ms, gain 0.6, pan 0

### `text-align-start` — TextAlignStart (aliases: `text`)
- **Motion** (785 ms, hover/focus + press): Lines slide in from the right and align flush to the left edge.
  - `a` @ (3.6, 6), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → x 2.2 · spring k380/c15 → rest
  - `b` @ (3.6, 12), +50ms: 110ms cubic-bezier(.2,.8,.25,1) → x 2.2 · spring k380/c15 → rest
  - `c` @ (3.6, 18), +100ms: 110ms cubic-bezier(.2,.8,.25,1) → x 2.2 · spring k380/c15 → rest
- **Sound**: tick (muted metal) at 0ms, 2400Hz, 25ms, gain 0.6, pan 0

### `text-cursor` — TextCursor
- **Motion** (360 ms, hover/focus + press): I-beam cursor blinks once — a slow dip, never a rapid flash.
  - `ib` @ (12, 12), +0ms: 120ms cubic-bezier(.6,0,.35,1) → o 0.15 · 80ms linear → o 0.15 · 160ms cubic-bezier(.6,0,.35,1) → rest
- **Sound**: tick (muted metal) at 0ms, 2800Hz, 20ms, gain 0.557, pan 0

### `text-quote` — TextQuote (aliases: `blockquote`)
- **Motion** (725 ms, hover/focus + press): Quoted lines write in beside the rule, top to bottom.
  - `lines` @ (8, 12), +0ms: 50ms cubic-bezier(.5,0,.85,.35) → draw 0 · 440ms linear → rest
  - `bar` @ (3.8, 12), +0ms: 100ms cubic-bezier(.2,.8,.25,1) → sy 0.9 · spring k360/c14 → rest
- **Sound**: scratch (pen on paper) at 0ms, 5000Hz, 300ms, gain 0.348, pan 0

### `video` — Video (aliases: `video-call`)
- **Motion** (778 ms, hover/focus + press): Lens hood pushes forward as recording starts and settles back.
  - `lens` @ (15.2, 12), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → x 1.2, sy 1.1 · spring k340/c13 → rest
  - `cam` @ (9, 12), +40ms: 90ms cubic-bezier(.2,.8,.25,1) → x -0.4 · spring k400/c15 → rest
- **Sound**: click (mechanical switch) at 0ms, 2000Hz, 12ms, gain 0.546, pan 0; digital (restrained digital tone) at 50ms, 880Hz, 70ms, gain 0.291, pan 0

## 7. Search, maps & location

### `building` — Building (aliases: `building-3`)
- **Motion** (853 ms, hover/focus + press): Window rows light up floor by floor, from the ground up.
  - `w3` @ (12, 14.2), +0ms: 70ms cubic-bezier(.2,.8,.25,1) → s 1.25 · spring k400/c13 → rest
  - `w2` @ (12, 10.6), +80ms: 70ms cubic-bezier(.2,.8,.25,1) → s 1.25 · spring k400/c13 → rest
  - `w1` @ (12, 7), +160ms: 70ms cubic-bezier(.2,.8,.25,1) → s 1.25 · spring k400/c13 → rest
- **Sound**: click (mechanical switch) at 0ms, 2200Hz, 12ms, gain 0.16, pan 0; click (mechanical switch) at 80ms, 2500Hz, 12ms, gain 0.16, pan 0; click (mechanical switch) at 160ms, 2800Hz, 12ms, gain 0.16, pan 0

### `bus` — Bus
- **Motion** (804 ms, hover/focus + press): Bus pulls in: it dips forward on its brakes and rocks back level.
  - `bus` @ (12, 20), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → y 0.6, r 2 · spring k309/c12 → rest
- **Sound**: engine (motor hum) at 0ms, 55→45Hz, 200ms, gain 0.279, pan 0; air (air movement) at 110ms, 3000→1800Hz, 120ms, gain 0.248, pan 0

### `car` — Car
- **Motion** (914 ms, hover/focus + press): Car rolls forward, rocks back on its suspension as it stops, and settles.
  - `car` @ (12, 16), +0ms: 180ms cubic-bezier(.6,0,.35,1) → x 1.4 · 70ms cubic-bezier(.2,.8,.25,1) → x 1.4, r 1.5 · spring k320/c13 → rest
  - `w1` @ (7.2, 16.6), +160ms: 60ms cubic-bezier(.2,.8,.25,1) → y -0.4 · spring k500/c16 → rest
  - `w2` @ (16.8, 16.6), +190ms: 60ms cubic-bezier(.2,.8,.25,1) → y -0.4 · spring k500/c16 → rest
- **Sound**: engine (motor hum) at 0ms, 65→90Hz, 260ms, gain 0.2, pan 0

### `compass` — Compass
- **Motion** (865 ms, hover/focus + press): Needle swings past north, oscillates, and settles — finding its bearing.
  - `needle` @ (12, 12), +0ms: 160ms cubic-bezier(.2,.8,.25,1) → r -50 · spring k477/c12 → rest
- **Sound**: tick (muted metal) at 0ms, 2400Hz, 30ms, gain 0.2, pan 0; tick (muted metal) at 160ms, 2000Hz, 30ms, gain 0.18, pan 0

### `earth` — Earth
- **Motion** (933 ms, hover/focus + press): Earth turns: the continents drift east across the face and ease back.
  - `land` @ (12, 12), +0ms: 300ms cubic-bezier(.6,0,.35,1) → x 1.4 · spring k187/c13 → rest
- **Sound**: air (air movement) at 0ms, 400→900Hz, 320ms, gain 0.18, pan -0.1→0.12

### `earth-lock` — EarthLock
- **Motion** (855 ms, hover/focus + press): Padlock presses down once — secured. Continents drift.
  - `land` @ (12, 12), +0ms: 220ms cubic-bezier(.6,0,.35,1) → x 0.9 · spring k200/c13 → rest
  - `mod` @ (18, 18), +90ms: 90ms cubic-bezier(.5,0,.85,.35) → y 0.9 · spring k420/c14 → rest
- **Sound**: click (mechanical switch) at 180ms, 2600Hz, 12ms, gain 0.4, pan 0

### `footprints` — Footprints
- **Motion** (839 ms, hover/focus + press): Footprints step one after the other — left, then right — each pressing in and lifting.
  - `l` @ (6.4, 12), +0ms: 100ms cubic-bezier(.2,.8,.25,1) → y -1 · spring k420/c15 → rest
  - `r` @ (17.6, 9), +150ms: 100ms cubic-bezier(.2,.8,.25,1) → y -1 · spring k420/c15 → rest
- **Sound**: thud (weighty impact) at 100ms, 150Hz, 60ms, gain 0.31, pan -0.1; thud (weighty impact) at 250ms, 160Hz, 60ms, gain 0.31, pan 0.1

### `globe` — Globe
- **Motion** (941 ms, hover/focus + press): Globe turns: the meridian sweeps edge-on and comes back around.
  - `mer` @ (12, 12), +0ms: 220ms cubic-bezier(.5,0,.85,.35) → sx 0.08 · 300ms cubic-bezier(.2,.8,.25,1) → rest · spring k408/c21 → rest
- **Sound**: air (air movement) at 0ms, 500→1100Hz, 300ms, gain 0.2, pan -0.12→0.12

### `landmark` — Landmark
- **Motion** (721 ms, hover/focus + press): Pediment is set onto the columns with a heavy stone settle.
  - `roof` @ (12, 8.6), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → y -1.4 · 100ms cubic-bezier(.5,0,.85,.35) → rest · spring k520/c19 → rest
  - `base` @ (12, 20.6), +220ms: 60ms cubic-bezier(.2,.8,.25,1) → sy 0.97 · spring k480/c18 → rest
- **Sound**: thud (weighty impact) at 220ms, 100Hz, 110ms, gain 0.36, pan 0

### `locate` — Locate
- **Motion** (775 ms, hover/focus + press): Ring contracts to lock the position while the crosshair ticks press inward.
  - `ring` @ (12, 12), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → s 0.86 · spring k360/c13 → rest
  - `ticks` @ (12, 12), +30ms: 110ms cubic-bezier(.2,.8,.25,1) → s 0.9 · spring k380/c13 → rest
- **Sound**: digital (restrained digital tone) at 120ms, 1320Hz, 60ms, gain 0.2, pan 0

### `locate-fixed` — LocateFixed
- **Motion** (933 ms, hover/focus + press): Crosshair locks and the centre dot pops — position fixed.
  - `ring` @ (12, 12), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → s 0.88 · spring k360/c13 → rest
  - `dot` @ (12, 12), +120ms: 80ms cubic-bezier(.5,0,.85,.35) → s 0.3 · spring k420/c12 → rest
- **Sound**: digital (restrained digital tone) at 200ms, 1568Hz notes 0,5, 55ms, gain 0.125, pan 0

### `locate-off` — LocateOff
- **Motion** (731 ms, hover/focus + press): Disable slash draws across with a knockout gap; the object settles still. Ring contracts.
  - `ring` @ (12, 12), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → s 0.9 · spring k380/c14 → rest
  - `off` @ (12, 12), +0ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: click (mechanical switch) at 350ms, 1500Hz, 12ms, gain 0.16, pan 0; rubber (rubber / soft contact) at 380ms, 120Hz, 70ms, gain 0.114, pan 0

### `map` — Map
- **Motion** (791 ms, hover/focus + press): Map folds in slightly and opens back out flat, panel by panel.
  - `map` @ (12, 12), +0ms: 140ms cubic-bezier(.6,0,.35,1) → sx 0.82 · spring k300/c13 → rest
- **Sound**: paper (paper) at 0ms, 2600Hz, 180ms, gain 0.3, pan 0

### `map-minus` — MapMinus
- **Motion** (743 ms, hover/focus + press): Minus contracts toward its centre and springs back to width. Map flexes on its folds.
  - `map` @ (12, 12), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → sx 0.9 · spring k320/c14 → rest
  - `mod` @ (18, 18), +90ms: 100ms cubic-bezier(.5,0,.85,.35) → sx 0.15 · spring k340/c17 → rest
- **Sound**: paper (paper) at 0ms, 3200Hz, 100ms, gain 0.2, pan 0; pop (bubble) at 190ms, 720→420Hz, 60ms, gain 0.36, pan 0

### `map-pin` — MapPin
- **Motion** (913 ms, hover/focus + press): Pin lifts, drops a few units onto the map, and settles with a tiny elastic squash.
  - `pin` @ (12, 21.3), +0ms: 130ms cubic-bezier(.2,.8,.25,1) → y -2.6 · 120ms cubic-bezier(.5,0,.85,.35) → rest · 60ms cubic-bezier(.2,.8,.25,1) → sy 0.9, sx 1.05 · spring k420/c14 → rest
- **Sound**: wood (wood) at 250ms, 640Hz, 55ms, gain 0.4, pan 0

### `map-pin-check` — MapPinCheck
- **Motion** (789 ms, hover/focus + press): Check stroke retracts and draws in with a crisp completion. Pin bobs down onto its point.
  - `pin` @ (12, 21.3), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → y -1.4 · 100ms cubic-bezier(.5,0,.85,.35) → rest · spring k450/c15 → rest
  - `mod` @ (18, 18), +90ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: wood (wood) at 210ms, 640Hz, 45ms, gain 0.25, pan 0; glass (glass) at 430ms, 2900Hz, 120ms, gain 0.4, pan 0

### `map-pin-house` — MapPinHouse
- **Motion** (813 ms, hover/focus + press): Tiny house nudges up and lands. Pin bobs down onto its point.
  - `pin` @ (12, 21.3), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → y -1.4 · 100ms cubic-bezier(.5,0,.85,.35) → rest · spring k450/c15 → rest
  - `mod` @ (18, 18), +90ms: 110ms cubic-bezier(.2,.8,.25,1) → y -1.2 · spring k400/c14 → rest
- **Sound**: wood (wood) at 210ms, 640Hz, 45ms, gain 0.25, pan 0; wood (wood) at 260ms, 480Hz, 60ms, gain 0.4, pan 0

### `map-pin-off` — MapPinOff
- **Motion** (789 ms, hover/focus + press): Disable slash draws across with a knockout gap; the object settles still. Pin bobs down onto its point.
  - `pin` @ (12, 21.3), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → y -1.4 · 100ms cubic-bezier(.5,0,.85,.35) → rest · spring k450/c15 → rest
  - `off` @ (12, 12), +0ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: wood (wood) at 210ms, 640Hz, 45ms, gain 0.116, pan 0; click (mechanical switch) at 350ms, 1500Hz, 12ms, gain 0.162, pan 0; rubber (rubber / soft contact) at 380ms, 120Hz, 70ms, gain 0.116, pan 0

### `map-pin-plus` — MapPinPlus
- **Motion** (789 ms, hover/focus + press): Plus redraws vertical then horizontal stroke, settling with a soft pop. Pin bobs down onto its point.
  - `pin` @ (12, 21.3), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → y -1.4 · 100ms cubic-bezier(.5,0,.85,.35) → rest · spring k450/c15 → rest
  - `mod` @ (18, 18), +90ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: wood (wood) at 210ms, 640Hz, 45ms, gain 0.25, pan 0; pop (bubble) at 410ms, 560→980Hz, 60ms, gain 0.4, pan 0

### `map-pin-search` — MapPinSearch
- **Motion** (939 ms, hover/focus + press): Small lens makes one scanning loop; handle follows rigidly. Pin bobs down onto its point.
  - `pin` @ (12, 21.3), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → y -1.4 · 100ms cubic-bezier(.5,0,.85,.35) → rest · spring k525/c16.2 → rest
  - `mod` @ (18, 18), +90ms: 150ms cubic-bezier(.6,0,.35,1) → x -0.9, y -0.5 · 170ms cubic-bezier(.6,0,.35,1) → x 0.8, y 0.3 · spring k303/c16.2 → rest
- **Sound**: wood (wood) at 210ms, 640Hz, 45ms, gain 0.25, pan 0; glass (glass) at 410ms, 3400Hz, 60ms, gain 0.25, pan 0

### `map-pinned` — MapPinned
- **Motion** (913 ms, hover/focus + press): Pin lifts and drops onto the map below with a small elastic squash.
  - `pin` @ (12, 17), +0ms: 130ms cubic-bezier(.2,.8,.25,1) → y -2.2 · 120ms cubic-bezier(.5,0,.85,.35) → rest · 60ms cubic-bezier(.2,.8,.25,1) → sy 0.9, sx 1.05 · spring k420/c14 → rest
  - `base` @ (12, 20), +250ms: 60ms cubic-bezier(.2,.8,.25,1) → sy 0.85 · spring k420/c14 → rest
- **Sound**: wood (wood) at 250ms, 640Hz, 55ms, gain 0.38, pan 0

### `map-pins` — MapPins
- **Motion** (911 ms, hover/focus + press): One pin drops onto the map, then the second lands a beat later.
  - `front` @ (7.4, 21), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → y -2 · 110ms cubic-bezier(.5,0,.85,.35) → rest · spring k490/c15.1 → rest
  - `back` @ (16.6, 16.6), +120ms: 120ms cubic-bezier(.2,.8,.25,1) → y -1.8 · 110ms cubic-bezier(.5,0,.85,.35) → rest · spring k490/c15.1 → rest
- **Sound**: wood (wood) at 230ms, 640Hz, 50ms, gain 0.34, pan -0.1; wood (wood) at 350ms, 760Hz, 45ms, gain 0.28, pan 0.12

### `map-plus` — MapPlus
- **Motion** (743 ms, hover/focus + press): Plus redraws vertical then horizontal stroke, settling with a soft pop. Map flexes on its folds.
  - `map` @ (12, 12), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → sx 0.9 · spring k320/c14 → rest
  - `mod` @ (18, 18), +90ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: paper (paper) at 0ms, 3200Hz, 100ms, gain 0.2, pan 0; pop (bubble) at 410ms, 560→980Hz, 60ms, gain 0.4, pan 0

### `navigation` — Navigation
- **Motion** (858 ms, hover/focus + press): Pointer swings to re-acquire its heading and settles on course.
  - `nav` @ (12, 12), +0ms: 160ms cubic-bezier(.2,.8,.25,1) → r -24 · spring k262/c12 → rest
- **Sound**: tick (muted metal) at 0ms, 2200Hz, 30ms, gain 0.6, pan 0; air (air movement) at 40ms, 900→1500Hz, 120ms, gain 0.557, pan 0

### `navigation-vertical` — NavigationVertical (aliases: `navigation-2`)
- **Motion** (863 ms, hover/focus + press): Pointer pushes forward along its heading and eases back.
  - `nav` @ (12, 12), +0ms: 90ms cubic-bezier(.5,0,.85,.35) → y 0.8 · 150ms cubic-bezier(.2,.8,.25,1) → y -1.8 · spring k320/c14 → rest
- **Sound**: air (air movement) at 90ms, 700→1800Hz, 140ms, gain 0.2, pan 0

### `person-cycling` — PersonCycling (aliases: `bike`)
- **Motion** (831 ms, hover/focus + press): Bike rolls forward as the rider pedals — a small bob on each stroke — and coasts to rest.
  - `bike` @ (12, 16), +0ms: 220ms cubic-bezier(.6,0,.35,1) → x 1.4 · spring k260/c14 → rest
  - `rider` @ (13, 6), +0ms: 80ms cubic-bezier(.2,.8,.25,1) → y 0.6 · 80ms cubic-bezier(.2,.8,.25,1) → rest · 80ms cubic-bezier(.2,.8,.25,1) → y 0.6 · spring k400/c15 → rest
- **Sound**: tick (muted metal) at 0ms, 3200Hz, 20ms, gain 0.224, pan 0; tick (muted metal) at 80ms, 3400Hz, 20ms, gain 0.192, pan 0; tick (muted metal) at 160ms, 3200Hz, 20ms, gain 0.192, pan 0

### `plane` — Plane
- **Motion** (906 ms, hover/focus + press): Aircraft glides forward along its heading and eases back — no spinning of the silhouette.
  - `pl` @ (12, 12), +0ms: 90ms cubic-bezier(.5,0,.85,.35) → x -0.6, y 0.6 · 220ms cubic-bezier(.6,0,.35,1) → x 1.8, y -1.8 · spring k210/c14 → rest
- **Sound**: air (air movement) at 0ms, 500→1600Hz, 320ms, gain 0.125, pan -0.12→0.16; engine (motor hum) at 0ms, 80→110Hz, 300ms, gain 0.052, pan 0

### `route` — Route
- **Motion** (949 ms, hover/focus + press): Route draws itself from the start point to the destination, which pops on arrival.
  - `path` @ (12, 12), +0ms: 60ms cubic-bezier(.5,0,.85,.35) → draw 0 · 460ms cubic-bezier(.6,0,.35,1) → rest
  - `b` @ (18, 5), +440ms: 80ms cubic-bezier(.2,.8,.25,1) → s 1.35 · spring k1302/c22.2 → rest
- **Sound**: air (air movement) at 0ms, 600→1300Hz, 420ms, gain 0.12, pan 0; pop (bubble) at 520ms, 660→990Hz, 50ms, gain 0.26, pan 0

### `route-off` — RouteOff
- **Motion** (725 ms, hover/focus + press): Disable slash draws across with a knockout gap; the object settles still. Start point pulses.
  - `a` @ (6, 19), +0ms: 90ms cubic-bezier(.2,.8,.25,1) → s 1.3 · spring k380/c13 → rest
  - `off` @ (12, 12), +0ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: click (mechanical switch) at 350ms, 1500Hz, 12ms, gain 0.162, pan 0; rubber (rubber / soft contact) at 380ms, 120Hz, 70ms, gain 0.116, pan 0

### `search` — Search
- **Motion** (911 ms, hover/focus + press): Lens makes one purposeful scanning arc; the handle follows rigidly.
  - `lens` @ (10.6, 10.6), +0ms: 160ms cubic-bezier(.6,0,.35,1) → x -1.1, y -0.6 · 190ms cubic-bezier(.6,0,.35,1) → x 1, y 0.3 · spring k240/c15 → rest
- **Sound**: glass (glass) at 350ms, 3200Hz, 70ms, gain 0.28, pan -0.1→0.1

### `search-check` — SearchCheck
- **Motion** (771 ms, hover/focus + press): Check stroke retracts and draws in with a crisp completion. Lens tilts briefly.
  - `lens` @ (10.6, 10.6), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → r -8 · spring k300/c13 → rest
  - `g` @ (10.6, 10.6), +90ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: glass (glass) at 430ms, 2900Hz, 120ms, gain 0.4, pan 0

### `search-x` — SearchX
- **Motion** (771 ms, hover/focus + press): Two strokes redraw in sequence and cross — firm, no shake. Lens tilts briefly.
  - `lens` @ (10.6, 10.6), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → r -8 · spring k300/c13 → rest
  - `g` @ (10.6, 10.6), +90ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: wood (wood) at 320ms, 380Hz, 45ms, gain 0.35, pan 0; wood (wood) at 450ms, 330Hz, 55ms, gain 0.38, pan 0

### `ship` — Ship
- **Motion** (922 ms, hover/focus + press): Ship rocks on a swell, bow and stern rising in turn, and settles.
  - `ship` @ (12, 18), +0ms: 180ms cubic-bezier(.6,0,.35,1) → r -4, y -0.4 · 200ms cubic-bezier(.6,0,.35,1) → r 3 · spring k302/c15.1 → rest
- **Sound**: engine (motor hum) at 0ms, 82→78Hz, 360ms, gain 0.18, pan 0

### `signpost` — Signpost
- **Motion** (833 ms, hover/focus + press): Sign board swings on its post in the wind and settles.
  - `board` @ (12, 4.2), +0ms: 160ms cubic-bezier(.2,.8,.25,1) → r 7 · spring k339/c12 → rest
- **Sound**: wood (wood) at 0ms, 260Hz, 80ms, gain 0.447, pan 0; wood (wood) at 160ms, 230Hz, 70ms, gain 0.298, pan 0

### `signpost-big` — SignpostBig
- **Motion** (897 ms, hover/focus + press): Both boards swing on the post in opposite directions — two ways to go — and settle.
  - `b1` @ (12, 3.8), +0ms: 150ms cubic-bezier(.2,.8,.25,1) → r 6 · spring k320/c12 → rest
  - `b2` @ (12, 10.4), +60ms: 150ms cubic-bezier(.2,.8,.25,1) → r -6 · spring k320/c12 → rest
- **Sound**: wood (wood) at 0ms, 260Hz, 80ms, gain 0.322, pan 0.1; wood (wood) at 60ms, 220Hz, 80ms, gain 0.292, pan -0.1

### `tram-front` — TramFront (aliases: `train`)
- **Motion** (829 ms, hover/focus + press): Tram sways gently on its rails while the bell rings once.
  - `tram` @ (12, 18), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → r -3 · 120ms cubic-bezier(.2,.8,.25,1) → r 2 · spring k260/c13 → rest
- **Sound**: metal (bell metal) at 0ms, 1760Hz, 260ms, gain 0.22, pan 0

### `waypoints` — Waypoints
- **Motion** (941 ms, hover/focus + press): Waypoints light up one by one as each leg of the journey draws in.
  - `n1` @ (5, 6.2), +0ms: 70ms cubic-bezier(.2,.8,.25,1) → s 1.3 · spring k864/c19.1 → rest
  - `l1` @ (8.5, 12), +60ms: 40ms cubic-bezier(.5,0,.85,.35) → draw 0 · 160ms cubic-bezier(.2,.8,.25,1) → rest
  - `n2` @ (12, 17.8), +220ms: 70ms cubic-bezier(.2,.8,.25,1) → s 1.3 · spring k864/c19.1 → rest
  - `l2` @ (15.5, 12), +280ms: 40ms cubic-bezier(.5,0,.85,.35) → draw 0 · 160ms cubic-bezier(.2,.8,.25,1) → rest
  - `n3` @ (19, 6.2), +440ms: 70ms cubic-bezier(.2,.8,.25,1) → s 1.3 · spring k864/c19.1 → rest
- **Sound**: pop (bubble) at 0ms, 600→800Hz, 40ms, gain 0.36, pan -0.15; pop (bubble) at 220ms, 700→930Hz, 40ms, gain 0.36, pan 0; pop (bubble) at 440ms, 800→1060Hz, 40ms, gain 0.36, pan 0.15

## 8. Education & e-learning platforms

### `atom` — Atom
- **Motion** (703 ms, hover/focus + press): Electron orbits turn 60° together and lock on their symmetry; the nucleus pulses.
  - `orbits` @ (12, 12), +0ms: 620ms cubic-bezier(.6,0,.35,1) → r 60 (ends on 60° symmetry)
  - `nuc` @ (12, 12), +0ms: 80ms cubic-bezier(.2,.8,.25,1) → s 1.5 · spring k400/c13 → rest
- **Sound**: digital (restrained digital tone) at 0ms, 1568Hz notes 0,7,12, 45ms, gain 0.12, pan 0

### `award` — Award
- **Motion** (795 ms, hover/focus + press): Medallion turns on its ribbon to flash its face, then settles front-on.
  - `med` @ (12, 8.8), +0ms: 150ms cubic-bezier(.5,0,.85,.35) → sx 0.1 · 170ms cubic-bezier(.2,.8,.25,1) → rest · spring k400/c18 → rest
  - `rib` @ (12, 18), +60ms: 110ms cubic-bezier(.2,.8,.25,1) → sy 1.05 · spring k360/c14 → rest
- **Sound**: metal (bell metal) at 150ms, 1600Hz, 180ms, gain 0.22, pan 0

### `book` — Book
- **Motion** (729 ms, hover/focus + press): Book tips back on its spine as if pulled from a shelf, then settles.
  - `bk` @ (4.8, 21.6), +0ms: 140ms cubic-bezier(.2,.8,.25,1) → r -7 · spring k260/c13 → rest
- **Sound**: paper (paper) at 90ms, 2400Hz, 120ms, gain 0.096, pan 0; wood (wood) at 529ms, 300Hz, 50ms, gain 0.064, pan 0

### `book-open` — BookOpen
- **Motion** (520 ms, hover/focus + press): A page turns: the right page sweeps over the spine to the left in one fluid flip.
  - `r` @ (12, 12), +0ms: 520ms cubic-bezier(.6,0,.35,1) → sx -1 (ends on mirror symmetry)
- **Sound**: paper (paper) at 120ms, 2800Hz, 260ms, gain 0.128, pan 0.12→-0.12

### `book-open-check` — BookOpenCheck
- **Motion** (720 ms, hover/focus + press): Book opens to the right page and a check marks the chapter complete.
  - `l` @ (12, 12), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → sx 0.92 · spring k340/c14 → rest
  - `ck` @ (16, 11), +80ms: 60ms cubic-bezier(.5,0,.85,.35) → draw 0 · 260ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: paper (paper) at 0ms, 3200Hz, 100ms, gain 0.22, pan 0; glass (glass) at 370ms, 2900Hz, 100ms, gain 0.3, pan 0

### `book-plus` — BookPlus
- **Motion** (670 ms, hover/focus + press): Plus redraws vertical then horizontal stroke, settling with a soft pop. Book tips slightly.
  - `bk` @ (4.8, 21.6), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → r -4 · spring k300/c14 → rest
  - `g` @ (12.1, 10), +90ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: pop (bubble) at 410ms, 560→980Hz, 60ms, gain 0.4, pan 0

### `book-search` — BookSearch
- **Motion** (939 ms, hover/focus + press): Small lens makes one scanning loop; handle follows rigidly. Book tips slightly.
  - `bk` @ (4.8, 21.6), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → r -4 · spring k350/c15.1 → rest
  - `mod` @ (18, 18), +90ms: 150ms cubic-bezier(.6,0,.35,1) → x -0.9, y -0.5 · 170ms cubic-bezier(.6,0,.35,1) → x 0.8, y 0.3 · spring k303/c16.2 → rest
- **Sound**: glass (glass) at 410ms, 3400Hz, 60ms, gain 0.401, pan 0

### `book-text` — BookText
- **Motion** (670 ms, hover/focus + press): Text lines write in, top to bottom. Book tips slightly.
  - `bk` @ (4.8, 21.6), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → r -4 · spring k300/c14 → rest
  - `g` @ (12.1, 9.8), +90ms: 60ms cubic-bezier(.5,0,.85,.35) → draw 0 · 420ms linear → rest
- **Sound**: scratch (pen on paper) at 150ms, 5200Hz, 300ms, gain 0.25, pan 0

### `brain` — Brain
- **Motion** (835 ms, hover/focus + press): The two hemispheres pulse in alternation — a thought passing across.
  - `l` @ (12, 12), +0ms: 90ms cubic-bezier(.2,.8,.25,1) → s 1.06 · spring k380/c13 → rest
  - `r` @ (12, 12), +110ms: 90ms cubic-bezier(.2,.8,.25,1) → s 1.06 · spring k380/c13 → rest
- **Sound**: digital (restrained digital tone) at 0ms, 660Hz, 50ms, gain 0.251, pan -0.1; digital (restrained digital tone) at 110ms, 880Hz, 50ms, gain 0.251, pan 0.1

### `calculator` — Calculator
- **Motion** (893 ms, hover/focus + press): Keys are tapped in a quick sequence; each one presses and springs back.
  - `k1` @ (8.4, 13), +0ms: 80ms cubic-bezier(.2,.8,.25,1) → s 1.9 · spring k420/c14 → rest
  - `k5` @ (12, 17), +70ms: 80ms cubic-bezier(.2,.8,.25,1) → s 1.9 · spring k420/c14 → rest
  - `k3` @ (15.6, 13), +140ms: 80ms cubic-bezier(.2,.8,.25,1) → s 1.9 · spring k420/c14 → rest
  - `k6` @ (15.6, 17), +210ms: 80ms cubic-bezier(.2,.8,.25,1) → s 1.9 · spring k420/c14 → rest
- **Sound**: click (mechanical switch) at 0ms, 2600Hz, 12ms, gain 0.18, pan 0; click (mechanical switch) at 70ms, 2600Hz, 12ms, gain 0.18, pan 0; click (mechanical switch) at 140ms, 2600Hz, 12ms, gain 0.18, pan 0; click (mechanical switch) at 210ms, 2600Hz, 12ms, gain 0.18, pan 0

### `calendar-days` — CalendarDays
- **Motion** (831 ms, hover/focus + press): Rings tick as the page turns and the days fill in, row by row.
  - `rings` @ (12, 4.6), +0ms: 100ms cubic-bezier(.2,.8,.25,1) → y -1 · spring k400/c15 → rest
  - `r1` @ (12, 13.4), +80ms: 70ms cubic-bezier(.5,0,.85,.35) → s 0.3 · spring k420/c13 → rest
  - `r2` @ (12, 17), +150ms: 70ms cubic-bezier(.5,0,.85,.35) → s 0.3 · spring k420/c13 → rest
- **Sound**: paper (paper) at 0ms, 3200Hz, 90ms, gain 0.092, pan 0; tick (muted metal) at 220ms, 2400Hz, 30ms, gain 0.062, pan 0

### `certificate` — Certificate
- **Motion** (736 ms, hover/focus + press): The seal is stamped onto the certificate and its ribbons flutter.
  - `seal` @ (16.4, 15.6), +0ms: 90ms cubic-bezier(.2,.8,.25,1) → s 1.3, y -0.6 · 80ms cubic-bezier(.5,0,.85,.35) → rest · spring k480/c15 → rest
- **Sound**: thud (weighty impact) at 170ms, 160Hz, 70ms, gain 0.3, pan 0

### `clipboard-check` — ClipboardCheck
- **Motion** (582 ms, hover/focus + press): Check stroke retracts and draws in with a crisp completion. Clip snaps once.
  - `clip` @ (12, 6), +0ms: 90ms cubic-bezier(.2,.8,.25,1) → y -1 · 70ms cubic-bezier(.5,0,.85,.35) → rest · spring k520/c20 → rest
  - `g` @ (12, 13.9), +90ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: click (mechanical switch) at 160ms, 2600Hz, 12ms, gain 0.3, pan 0; glass (glass) at 430ms, 2900Hz, 120ms, gain 0.4, pan 0

### `clipboard-list` — ClipboardList
- **Motion** (582 ms, hover/focus + press): Clip snaps; the list items write in from top to bottom.
  - `clip` @ (12, 6), +0ms: 90ms cubic-bezier(.2,.8,.25,1) → y -1 · 70ms cubic-bezier(.5,0,.85,.35) → rest · spring k520/c20 → rest
  - `items` @ (12, 14), +120ms: 60ms cubic-bezier(.5,0,.85,.35) → draw 0 · 380ms linear → rest
- **Sound**: click (mechanical switch) at 160ms, 2600Hz, 12ms, gain 0.3, pan 0; scratch (pen on paper) at 180ms, 5200Hz, 260ms, gain 0.22, pan 0

### `clock` — Clock
- **Motion** (944 ms, hover/focus + press): Minute hand sweeps one full hour and stops; the hour hand ticks once in response. Never spins endlessly.
  - `min` @ (12, 12), +0ms: 680ms cubic-bezier(.6,0,.35,1) → r 360 (ends on 360° symmetry)
  - `hr` @ (12, 12), +520ms: 80ms cubic-bezier(.2,.8,.25,1) → r 6 · spring k1370/c25.9 → rest
- **Sound**: tick (muted metal) at 0ms, 2700Hz, 30ms, gain 0.22, pan 0; tick (muted metal) at 670ms, 2400Hz, 40ms, gain 0.26, pan 0

### `dna` — Dna
- **Motion** (560 ms, hover/focus + press): Double helix twists through half a turn — the strands trade places — and is identical at rest.
  - `helix` @ (12, 12), +0ms: 560ms cubic-bezier(.6,0,.35,1) → sx -1 (ends on mirror symmetry)
  - `rungs` @ (12, 12), +0ms: 280ms cubic-bezier(.6,0,.35,1) → sx 0.2 · 280ms cubic-bezier(.6,0,.35,1) → rest
- **Sound**: digital (restrained digital tone) at 0ms, 880Hz notes 0,4,7,12, 45ms, gain 0.12, pan 0

### `eraser` — Eraser
- **Motion** (702 ms, hover/focus + press): Eraser rubs back and forth twice and lifts.
  - `er` @ (12, 14), +0ms: 70ms cubic-bezier(.2,.8,.25,1) → x -1 · 70ms cubic-bezier(.2,.8,.25,1) → x 1 · 70ms cubic-bezier(.2,.8,.25,1) → x -0.8 · spring k380/c16 → rest
- **Sound**: scratch (pen on paper) at 0ms, 1600Hz, 220ms, gain 0.589, pan 0

### `flask-conical` — FlaskConical
- **Motion** (948 ms, hover/focus + press): Flask swirls gently and the liquid inside sloshes, bubbling twice.
  - `fl` @ (12, 21), +0ms: 140ms cubic-bezier(.2,.8,.25,1) → r -5 · 140ms cubic-bezier(.2,.8,.25,1) → r 4 · spring k280/c13 → rest
  - `liq` @ (12, 15.2), +60ms: 140ms cubic-bezier(.2,.8,.25,1) → r 8 · spring k391/c12 → rest
- **Sound**: drop (water) at 80ms, 800Hz, 50ms, gain 0.16, pan 0; drop (water) at 190ms, 1100Hz, 45ms, gain 0.14, pan 0

### `graduation-cap` — GraduationCap
- **Motion** (864 ms, hover/focus + press): Tassel swings with gravity while the cap stays stable.
  - `tassel` @ (21.4, 9), +0ms: 140ms cubic-bezier(.2,.8,.25,1) → r 22 · spring k441/c12 → rest
- **Sound**: paper (paper) at 0ms, 3400Hz, 80ms, gain 0.6, pan 0

### `highlighter` — Highlighter
- **Motion** (822 ms, hover/focus + press): Highlighter swipes along the line, which draws in beneath its tip.
  - `mk` @ (10, 14), +0ms: 90ms cubic-bezier(.2,.8,.25,1) → x -1 · 200ms cubic-bezier(.6,0,.35,1) → x 1 · spring k320/c15 → rest
  - `hl` @ (7, 20.4), +60ms: 50ms cubic-bezier(.5,0,.85,.35) → draw 0 · 260ms cubic-bezier(.6,0,.35,1) → rest
- **Sound**: scratch (pen on paper) at 60ms, 3000Hz, 240ms, gain 0.22, pan 0

### `lectern` — Lectern
- **Motion** (757 ms, hover/focus + press): Speaker sets their notes on the slanted desk; it dips and settles on its column.
  - `desk` @ (12, 12), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → y 0.8, r -3 · spring k360/c13 → rest
- **Sound**: wood (wood) at 110ms, 280Hz, 70ms, gain 0.26, pan 0

### `library` — Library
- **Motion** (839 ms, hover/focus + press): The leaning book tips upright, wobbles, and falls back to lean on its neighbours.
  - `lean` @ (17.8, 20.6), +0ms: 150ms cubic-bezier(.2,.8,.25,1) → r 16 · spring k317/c12 → rest
- **Sound**: wood (wood) at 150ms, 320Hz, 60ms, gain 0.22, pan 0

### `library-big` — LibraryBig
- **Motion** (839 ms, hover/focus + press): The big leaning volume tips upright and falls back against the shelf.
  - `lean` @ (18.6, 20.6), +0ms: 150ms cubic-bezier(.2,.8,.25,1) → r 14 · spring k317/c12 → rest
- **Sound**: wood (wood) at 150ms, 280Hz, 70ms, gain 0.24, pan 0

### `medal` — Medal
- **Motion** (857 ms, hover/focus + press): Medal swings on its ribbon like a pendulum and settles.
  - `med` @ (12, 3), +0ms: 140ms cubic-bezier(.2,.8,.25,1) → r 12 · spring k384/c12 → rest
- **Sound**: metal (bell metal) at 0ms, 1800Hz, 160ms, gain 0.453, pan 0

### `microscope` — Microscope
- **Motion** (692 ms, hover/focus + press): Tube racks down a little to focus, then settles.
  - `tube` @ (10, 6), +0ms: 160ms cubic-bezier(.2,.8,.25,1) → x -0.5, y 1 · spring k320/c15 → rest
- **Sound**: tick (muted metal) at 0ms, 2200Hz, 25ms, gain 0.292, pan 0; tick (muted metal) at 80ms, 2400Hz, 25ms, gain 0.259, pan 0

### `notebook` — Notebook
- **Motion** (794 ms, hover/focus + press): Cover lifts on its spiral binding and falls back; the rings rattle.
  - `nb` @ (5, 12), +0ms: 130ms cubic-bezier(.2,.8,.25,1) → sx 0.88 · spring k320/c13 → rest
  - `rings` @ (4.8, 12), +40ms: 60ms cubic-bezier(.2,.8,.25,1) → x -0.6 · spring k500/c16 → rest
- **Sound**: paper (paper) at 0ms, 3200Hz, 120ms, gain 0.115, pan 0; tick (muted metal) at 100ms, 3000Hz, 25ms, gain 0.062, pan 0

### `notebook-pen` — NotebookPen
- **Motion** (752 ms, hover/focus + press): Pen writes a short note on the notebook page and lifts.
  - `pen` @ (14, 14), +0ms: 80ms cubic-bezier(.2,.8,.25,1) → x -0.8, y 0.6 · 80ms cubic-bezier(.2,.8,.25,1) → x 0.4 · 80ms cubic-bezier(.2,.8,.25,1) → x -0.5, y 0.5 · spring k320/c17 → rest
- **Sound**: scratch (pen on paper) at 40ms, 4600Hz, 230ms, gain 0.3, pan 0

### `notebook-tabs` — NotebookTabs
- **Motion** (793 ms, hover/focus + press): Index tabs flick out one after another and tuck back.
  - `t1` @ (20.6, 7), +0ms: 80ms cubic-bezier(.2,.8,.25,1) → x 0.8 · spring k420/c14 → rest
  - `t2` @ (20.6, 11), +55ms: 80ms cubic-bezier(.2,.8,.25,1) → x 0.8 · spring k420/c14 → rest
  - `t3` @ (20.6, 15), +110ms: 80ms cubic-bezier(.2,.8,.25,1) → x 0.8 · spring k420/c14 → rest
- **Sound**: paper (paper) at 0ms, 3800Hz, 40ms, gain 0.16, pan 0; paper (paper) at 55ms, 3800Hz, 40ms, gain 0.16, pan 0; paper (paper) at 110ms, 3800Hz, 40ms, gain 0.16, pan 0

### `pen` — Pen
- **Motion** (752 ms, hover/focus + press): Pen glides through a short handwritten stroke and lifts.
  - `pen` @ (4, 20), +0ms: 80ms cubic-bezier(.2,.8,.25,1) → x -0.8, y 0.7 · 80ms cubic-bezier(.2,.8,.25,1) → x 0.5, y 0 · 80ms cubic-bezier(.2,.8,.25,1) → x -0.6, y 0.6 · spring k320/c17 → rest
- **Sound**: scratch (pen on paper) at 40ms, 4800Hz, 230ms, gain 0.3, pan 0

### `pencil` — Pencil
- **Motion** (752 ms, hover/focus + press): Pencil writes three short zig-zag strokes with its tip and lifts.
  - `pc` @ (6, 18), +0ms: 80ms cubic-bezier(.2,.8,.25,1) → x -0.8, y 0.7 · 80ms cubic-bezier(.2,.8,.25,1) → x 0.5, y 0 · 80ms cubic-bezier(.2,.8,.25,1) → x -0.6, y 0.6 · spring k320/c17 → rest
- **Sound**: scratch (pen on paper) at 40ms, 4200Hz, 230ms, gain 0.32, pan 0

### `pencil-ruler` — PencilRuler
- **Motion** (752 ms, hover/focus + press): Pencil sketches a short line along the ruler and lifts.
  - `pencil` @ (6, 18), +0ms: 80ms cubic-bezier(.2,.8,.25,1) → x -0.8, y 0.7 · 80ms cubic-bezier(.2,.8,.25,1) → x 0.5 · 80ms cubic-bezier(.2,.8,.25,1) → x -0.6, y 0.6 · spring k320/c17 → rest
  - `ruler` @ (12, 12), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → x 0.6, y 0.6 · spring k320/c15 → rest
- **Sound**: scratch (pen on paper) at 0ms, 4200Hz, 230ms, gain 0.26, pan 0

### `presentation` — Presentation
- **Motion** (721 ms, hover/focus + press): Chart on the board draws in as the presenter reveals the slide.
  - `chart` @ (12, 9), +0ms: 50ms cubic-bezier(.5,0,.85,.35) → draw 0 · 420ms cubic-bezier(.6,0,.35,1) → rest
  - `board` @ (12, 15.8), +0ms: 100ms cubic-bezier(.2,.8,.25,1) → sy 0.97 · spring k380/c14 → rest
- **Sound**: digital (restrained digital tone) at 430ms, 880Hz notes 0,4,7, 50ms, gain 0.16, pan 0

### `projector` — Projector
- **Motion** (807 ms, hover/focus + press): Lamp warms up: the beam rays extend from the lens as the fan hums.
  - `rays` @ (16, 9), +0ms: 120ms cubic-bezier(.5,0,.85,.35) → s 0.3 · spring k320/c12 → rest
  - `body` @ (12, 13.4), +0ms: 50ms cubic-bezier(.2,.8,.25,1) → y 0.3 · 50ms cubic-bezier(.2,.8,.25,1) → rest · spring k500/c18 → rest
- **Sound**: engine (motor hum) at 0ms, 100→120Hz, 280ms, gain 0.209, pan 0; click (mechanical switch) at 0ms, 1800Hz, 12ms, gain 0.299, pan 0

### `school` — School
- **Motion** (899 ms, hover/focus + press): Flag ripples on the bell tower as the school bell rings once.
  - `flag` @ (12, 2.4), +0ms: 90ms cubic-bezier(.2,.8,.25,1) → sx 0.7 · 90ms cubic-bezier(.2,.8,.25,1) → sx 1.1 · spring k381/c12 → rest
- **Sound**: metal (bell metal) at 0ms, 1500Hz, 320ms, gain 0.2, pan 0

### `test-tube` — TestTube
- **Motion** (912 ms, hover/focus + press): Liquid sloshes inside the tube as it is tilted and set back.
  - `tt` @ (12, 12), +0ms: 140ms cubic-bezier(.2,.8,.25,1) → r -10 · spring k260/c12 → rest
  - `liq` @ (12, 12), +60ms: 140ms cubic-bezier(.2,.8,.25,1) → r 14 · spring k391/c12 → rest
- **Sound**: glass (glass) at 0ms, 3000Hz, 120ms, gain 0.6, pan 0; drop (water) at 120ms, 900Hz, 50ms, gain 0.557, pan 0

### `trophy` — Trophy
- **Motion** (839 ms, hover/focus + press): Trophy is raised in victory — a lift and small tilt — and set back down.
  - `cup` @ (12, 20.6), +0ms: 140ms cubic-bezier(.2,.8,.25,1) → y -1.4, r -4 · 110ms cubic-bezier(.5,0,.85,.35) → rest · spring k420/c15 → rest
- **Sound**: digital (restrained digital tone) at 0ms, 784Hz notes 0,4,7,12, 55ms, gain 0.088, pan 0; metal (bell metal) at 250ms, 2400Hz, 120ms, gain 0.059, pan 0

### `university` — University
- **Motion** (932 ms, hover/focus + press): The mortarboard lifts as if tossed in celebration; the tassel swings and settles.
  - `cap` @ (12, 6.6), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → y -1.4, r -4 · 110ms cubic-bezier(.5,0,.85,.35) → rest · spring k420/c15 → rest
  - `tassel` @ (18.6, 7.6), +120ms: 110ms cubic-bezier(.2,.8,.25,1) → r 18 · spring k405/c12 → rest
- **Sound**: air (air movement) at 0ms, 700→1500Hz, 120ms, gain 0.367, pan 0; paper (paper) at 230ms, 3200Hz, 60ms, gain 0.412, pan 0

### `user-round` — UserRound
- **Motion** (767 ms, hover/focus + press): Round avatar nods once; the shoulders stay grounded.
  - `head` @ (12, 12.4), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → y 1, s 0.96 · spring k360/c13 → rest
- **Sound**: pop (bubble) at 120ms, 440→660Hz, 70ms, gain 0.3, pan 0

### `users` — Users
- **Motion** (894 ms, hover/focus + press): Front person nods, then the one behind leans in to join — a group acknowledging.
  - `fh` @ (9, 11.8), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → y 0.9 · spring k360/c13 → rest
  - `back` @ (17, 20), +110ms: 120ms cubic-bezier(.2,.8,.25,1) → x -0.8, y 0.4 · spring k320/c13 → rest
- **Sound**: pop (bubble) at 110ms, 420→620Hz, 60ms, gain 0.26, pan -0.1; pop (bubble) at 230ms, 520→760Hz, 60ms, gain 0.22, pan 0.12

## 9. Medical, healthcare & hospital websites

### `activity` — Activity
- **Motion** (510 ms, hover/focus + press): Pulse trace sweeps across from right to left like a monitor.
  - `ln` @ (12, 12), +0ms: 50ms cubic-bezier(.5,0,.85,.35) → draw 0 · 460ms cubic-bezier(.6,0,.35,1) → rest
- **Sound**: digital (restrained digital tone) at 230ms, 1320Hz, 60ms, gain 0.2, pan 0

### `ambulance` — Ambulance
- **Motion** (851 ms, hover/focus + press): Ambulance pulls forward as the siren light pops; it stops and the suspension settles.
  - `van` @ (12, 16), +0ms: 200ms cubic-bezier(.6,0,.35,1) → x 1.4 · spring k300/c13 → rest
  - `siren` @ (8, 5), +0ms: 80ms cubic-bezier(.2,.8,.25,1) → s 1.6, y -0.6 · spring k420/c12 → rest
- **Sound**: digital (restrained digital tone) at 0ms, 880Hz notes 0,5,0, 110ms, gain 0.16, pan 0

### `bandage` — Bandage
- **Motion** (839 ms, hover/focus + press): Bandage stretches along its length and snaps back into place.
  - `b` @ (12, 12), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → sx 1.08, sy 0.95 · spring k380/c12 → rest
- **Sound**: rubber (rubber / soft contact) at 120ms, 260Hz, 60ms, gain 0.22, pan 0

### `bed` — Bed
- **Motion** (769 ms, hover/focus + press): Pillow fluffs up and settles; the mattress gives under it.
  - `pillow` @ (7.2, 10.6), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → s 1.18, y -0.4 · spring k357/c12 → rest
  - `frame` @ (12, 17.4), +60ms: 80ms cubic-bezier(.2,.8,.25,1) → sy 0.97 · spring k380/c14 → rest
- **Sound**: rubber (rubber / soft contact) at 0ms, 140Hz, 90ms, gain 0.6, pan 0

### `bone` — Bone
- **Motion** (862 ms, hover/focus + press): Bone is tossed: a half turn in the air (symmetric) and it lands.
  - `bone` @ (12, 12), +0ms: 220ms cubic-bezier(.2,.8,.25,1) → r 90, y -1.2 · 220ms cubic-bezier(.5,0,.85,.35) → r 180 · spring k520/c20 → r 180 (ends on 180° symmetry)
- **Sound**: wood (wood) at 220ms, 520Hz, 50ms, gain 0.26, pan 0

### `brain` — Brain
- **Motion** (835 ms, hover/focus + press): The two hemispheres pulse in alternation — a thought passing across.
  - `l` @ (12, 12), +0ms: 90ms cubic-bezier(.2,.8,.25,1) → s 1.06 · spring k380/c13 → rest
  - `r` @ (12, 12), +110ms: 90ms cubic-bezier(.2,.8,.25,1) → s 1.06 · spring k380/c13 → rest
- **Sound**: digital (restrained digital tone) at 0ms, 660Hz, 50ms, gain 0.251, pan -0.1; digital (restrained digital tone) at 110ms, 880Hz, 50ms, gain 0.251, pan 0.1

### `briefcase-medical` — BriefcaseMedical
- **Motion** (861 ms, hover/focus + press): Medical cross gives a single calm pulse. Briefcase lifts slightly.
  - `bc` @ (12, 20.4), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → y -0.8 · spring k320/c14 → rest
  - `g` @ (12, 13.6), +90ms: 120ms cubic-bezier(.2,.8,.25,1) → s 1.15 · spring k300/c13 → rest
- **Sound**: digital (restrained digital tone) at 210ms, 880Hz notes 0,7, 70ms, gain 0.15, pan 0

### `calendar-check` — CalendarCheck
- **Motion** (691 ms, hover/focus + press): Check stroke retracts and draws in with a crisp completion. Binding rings tick up.
  - `rings` @ (12, 4.6), +0ms: 100ms cubic-bezier(.2,.8,.25,1) → y -1 · spring k400/c15 → rest
  - `g` @ (12, 15.1), +90ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: paper (paper) at 100ms, 3200Hz, 80ms, gain 0.2, pan 0; glass (glass) at 430ms, 2900Hz, 120ms, gain 0.4, pan 0

### `clipboard-plus` — ClipboardPlus
- **Motion** (582 ms, hover/focus + press): Plus redraws vertical then horizontal stroke, settling with a soft pop. Clip snaps once.
  - `clip` @ (12, 6), +0ms: 90ms cubic-bezier(.2,.8,.25,1) → y -1 · 70ms cubic-bezier(.5,0,.85,.35) → rest · spring k520/c20 → rest
  - `g` @ (12, 13.9), +90ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: click (mechanical switch) at 160ms, 2600Hz, 12ms, gain 0.3, pan 0; pop (bubble) at 410ms, 560→980Hz, 60ms, gain 0.4, pan 0

### `clipboard-pulse` — ClipboardPulse
- **Motion** (582 ms, hover/focus + press): Pulse trace sweeps in from left to right. Clip snaps once.
  - `clip` @ (12, 6), +0ms: 90ms cubic-bezier(.2,.8,.25,1) → y -1 · 70ms cubic-bezier(.5,0,.85,.35) → rest · spring k520/c20 → rest
  - `g` @ (12, 13.9), +90ms: 70ms cubic-bezier(.5,0,.85,.35) → draw 0 · 420ms cubic-bezier(.6,0,.35,1) → rest
- **Sound**: click (mechanical switch) at 160ms, 2600Hz, 12ms, gain 0.3, pan 0; digital (restrained digital tone) at 390ms, 1320Hz, 60ms, gain 0.3, pan 0

### `clock` — Clock
- **Motion** (944 ms, hover/focus + press): Minute hand sweeps one full hour and stops; the hour hand ticks once in response. Never spins endlessly.
  - `min` @ (12, 12), +0ms: 680ms cubic-bezier(.6,0,.35,1) → r 360 (ends on 360° symmetry)
  - `hr` @ (12, 12), +520ms: 80ms cubic-bezier(.2,.8,.25,1) → r 6 · spring k1370/c25.9 → rest
- **Sound**: tick (muted metal) at 0ms, 2700Hz, 30ms, gain 0.22, pan 0; tick (muted metal) at 670ms, 2400Hz, 40ms, gain 0.26, pan 0

### `cross` — Cross
- **Motion** (771 ms, hover/focus + press): Medical cross gives one calm pulse.
  - `cr` @ (12, 12), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → s 1.1 · spring k300/c13 → rest
- **Sound**: digital (restrained digital tone) at 0ms, 880Hz notes 0,7, 70ms, gain 0.18, pan 0

### `dna` — Dna
- **Motion** (560 ms, hover/focus + press): Double helix twists through half a turn — the strands trade places — and is identical at rest.
  - `helix` @ (12, 12), +0ms: 560ms cubic-bezier(.6,0,.35,1) → sx -1 (ends on mirror symmetry)
  - `rungs` @ (12, 12), +0ms: 280ms cubic-bezier(.6,0,.35,1) → sx 0.2 · 280ms cubic-bezier(.6,0,.35,1) → rest
- **Sound**: digital (restrained digital tone) at 0ms, 880Hz notes 0,4,7,12, 45ms, gain 0.12, pan 0

### `germ` — Germ
- **Motion** (837 ms, hover/focus + press): Germ squirms — a soft squash and stretch — and settles.
  - `g` @ (12, 12), +0ms: 90ms cubic-bezier(.2,.8,.25,1) → sx 1.1, sy 0.92 · 90ms cubic-bezier(.2,.8,.25,1) → sx 0.94, sy 1.06 · spring k360/c12 → rest
- **Sound**: pop (bubble) at 0ms, 300→220Hz, 70ms, gain 0.6, pan 0

### `heart` — Heart
- **Motion** (903 ms, hover/focus + press): Two restrained heartbeats — lub, dub — returning exactly to 1×.
  - `h` @ (12, 13), +0ms: 100ms cubic-bezier(.2,.8,.25,1) → s 1.14 · 90ms cubic-bezier(.2,.8,.25,1) → s 0.98 · 90ms cubic-bezier(.2,.8,.25,1) → s 1.09 · spring k320/c14 → rest
- **Sound**: rubber (rubber / soft contact) at 70ms, 140Hz, 80ms, gain 0.256, pan 0; rubber (rubber / soft contact) at 250ms, 120Hz, 90ms, gain 0.199, pan 0

### `heart-pulse` — HeartPulse
- **Motion** (710 ms, hover/focus + press): Heart beats once as the pulse trace sweeps across it.
  - `h` @ (12, 13), +0ms: 100ms cubic-bezier(.2,.8,.25,1) → s 1.08 · spring k340/c14 → rest
  - `pulse` @ (12, 12), +40ms: 50ms cubic-bezier(.5,0,.85,.35) → draw 0 · 420ms cubic-bezier(.6,0,.35,1) → rest
- **Sound**: rubber (rubber / soft contact) at 70ms, 140Hz, 80ms, gain 0.248, pan 0; digital (restrained digital tone) at 260ms, 1320Hz, 50ms, gain 0.105, pan 0

### `hospital` — Hospital
- **Motion** (774 ms, hover/focus + press): The cross on the building pulses once, calm and steady.
  - `cross` @ (12, 12), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → s 1.3 · spring k320/c13 → rest
- **Sound**: digital (restrained digital tone) at 0ms, 880Hz notes 0,7, 70ms, gain 0.18, pan 0

### `microscope` — Microscope
- **Motion** (692 ms, hover/focus + press): Tube racks down a little to focus, then settles.
  - `tube` @ (10, 6), +0ms: 160ms cubic-bezier(.2,.8,.25,1) → x -0.5, y 1 · spring k320/c15 → rest
- **Sound**: tick (muted metal) at 0ms, 2200Hz, 25ms, gain 0.292, pan 0; tick (muted metal) at 80ms, 2400Hz, 25ms, gain 0.259, pan 0

### `person-wheelchair-mobility` — PersonWheelchairMobility (aliases: `accessibility`)
- **Motion** (766 ms, hover/focus + press): Wheelchair rolls forward a short way and settles; the rider leans in.
  - `chair` @ (11, 16), +0ms: 200ms cubic-bezier(.6,0,.35,1) → x 1.4 · spring k280/c14 → rest
  - `head` @ (10, 4), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → x 0.5 · spring k360/c14 → rest
- **Sound**: rubber (rubber / soft contact) at 0ms, 200Hz, 80ms, gain 0.6, pan 0

### `pill` — Pill
- **Motion** (862 ms, hover/focus + press): Capsule tumbles half a turn (symmetric) and lands.
  - `pill` @ (12, 12), +0ms: 220ms cubic-bezier(.2,.8,.25,1) → r 90, y -1 · 220ms cubic-bezier(.5,0,.85,.35) → r 180 · spring k520/c20 → r 180 (ends on 180° symmetry)
- **Sound**: wood (wood) at 220ms, 900Hz, 25ms, gain 0.449, pan 0

### `pill-bottle` — PillBottle
- **Motion** (741 ms, hover/focus + press): Bottle rattles with a quick shake while the cap twists a quarter turn and back.
  - `btl` @ (12, 21), +0ms: 50ms cubic-bezier(.2,.8,.25,1) → r -4 · 60ms cubic-bezier(.2,.8,.25,1) → r 4 · 60ms cubic-bezier(.2,.8,.25,1) → r -3 · spring k420/c16 → rest
  - `cap` @ (12, 4.6), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → sx 0.88 · spring k380/c14 → rest
- **Sound**: wood (wood) at 0ms, 1200Hz, 20ms, gain 0.39, pan 0; wood (wood) at 55ms, 1350Hz, 20ms, gain 0.351, pan 0; wood (wood) at 110ms, 1100Hz, 20ms, gain 0.351, pan 0

### `scan-heart` — ScanHeart
- **Motion** (878 ms, hover/focus + press): Scanner locks on and the heart inside beats once.
  - `vf` @ (12, 12), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → s 0.9 · spring k380/c14 → rest
  - `h` @ (12, 12.6), +120ms: 100ms cubic-bezier(.2,.8,.25,1) → s 1.15 · spring k340/c13 → rest
- **Sound**: rubber (rubber / soft contact) at 220ms, 140Hz, 80ms, gain 0.32, pan 0

### `shield-plus` — ShieldPlus
- **Motion** (743 ms, hover/focus + press): Plus redraws vertical then horizontal stroke, settling with a soft pop. Shield lifts slightly as if raised.
  - `sh` @ (12, 21), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → y -0.9 · spring k320/c14 → rest
  - `g` @ (12, 11.7), +90ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: metal (bell metal) at 120ms, 560Hz, 110ms, gain 0.18, pan 0; pop (bubble) at 410ms, 560→980Hz, 60ms, gain 0.4, pan 0

### `stethoscope` — Stethoscope
- **Motion** (906 ms, hover/focus + press): The flexible tube swings like a pendulum and the chestpiece follows, staying connected.
  - `tube` @ (9.6, 12.4), +0ms: 170ms cubic-bezier(.2,.8,.25,1) → r -10 · spring k410/c12 → rest
  - `chest` @ (19.6, 10.8), +60ms: 150ms cubic-bezier(.2,.8,.25,1) → r 8 · spring k356/c12 → rest
- **Sound**: rubber (rubber / soft contact) at 0ms, 200Hz, 60ms, gain 0.6, pan 0

### `syringe` — Syringe
- **Motion** (714 ms, hover/focus + press): Plunger presses in along the barrel and eases back.
  - `pl` @ (12, 12), +0ms: 170ms cubic-bezier(.6,0,.35,1) → x -1.2, y 1.2 · spring k300/c15 → rest
- **Sound**: air (air movement) at 0ms, 2400→1600Hz, 140ms, gain 0.14, pan 0

### `tablets` — Tablets
- **Motion** (801 ms, hover/focus + press): Tablets roll a little and bump against each other.
  - `a` @ (8.4, 9.2), +0ms: 150ms cubic-bezier(.2,.8,.25,1) → x 0.8, r 40 · spring k300/c13 → rest
  - `b` @ (16.6, 16.2), +80ms: 120ms cubic-bezier(.2,.8,.25,1) → x 0.5 · spring k400/c15 → rest
- **Sound**: wood (wood) at 200ms, 1300Hz, 25ms, gain 0.4, pan 0

### `thermometer` — Thermometer
- **Motion** (827 ms, hover/focus + press): Mercury rises in the tube and settles at its reading.
  - `hg` @ (12, 17.6), +0ms: 220ms cubic-bezier(.6,0,.35,1) → sy 1.25 · spring k240/c13 → rest
- **Sound**: digital (restrained digital tone) at 0ms, 660Hz notes 0,2,4, 50ms, gain 0.2, pan 0

### `thermometer-snowflake` — ThermometerSnowflake
- **Motion** (827 ms, hover/focus + press): Snowflake turns a sixth and the mercury contracts — cold.
  - `hg` @ (8.6, 17.6), +0ms: 220ms cubic-bezier(.6,0,.35,1) → sy 1.25 · spring k240/c13 → rest
  - `flake` @ (17.6, 7), +0ms: 420ms cubic-bezier(.6,0,.35,1) → r 60 (ends on 60° symmetry)
- **Sound**: glass (glass) at 0ms, 3600Hz, 160ms, gain 0.6, pan 0

### `thermometer-sun` — ThermometerSun
- **Motion** (827 ms, hover/focus + press): Sun rays turn as the mercury climbs — heat.
  - `hg` @ (8.6, 17.6), +0ms: 220ms cubic-bezier(.6,0,.35,1) → sy 1.25 · spring k240/c13 → rest
  - `sun` @ (17.6, 6.4), +0ms: 160ms cubic-bezier(.2,.8,.25,1) → s 1.12 · spring k240/c13 → r 60 (ends on 60° symmetry)
- **Sound**: glass (glass) at 0ms, 2100Hz, 180ms, gain 0.6, pan 0

### `user-round` — UserRound
- **Motion** (767 ms, hover/focus + press): Round avatar nods once; the shoulders stay grounded.
  - `head` @ (12, 12.4), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → y 1, s 0.96 · spring k360/c13 → rest
- **Sound**: pop (bubble) at 120ms, 440→660Hz, 70ms, gain 0.3, pan 0

### `user-round-check` — UserRoundCheck
- **Motion** (731 ms, hover/focus + press): Check stroke retracts and draws in with a crisp completion. Avatar nods to acknowledge.
  - `head` @ (12, 12.4), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → y 0.8 · spring k380/c14 → rest
  - `mod` @ (18, 18), +90ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: glass (glass) at 430ms, 2900Hz, 120ms, gain 0.4, pan 0

### `virus` — Virus
- **Motion** (857 ms, hover/focus + press): Virus turns one spike (45°) and pulses as it drifts.
  - `v` @ (12, 12), +0ms: 200ms cubic-bezier(.2,.8,.25,1) → s 1.06, r 20 · spring k200/c12 → r 45 (ends on 45° symmetry)
- **Sound**: pop (bubble) at 0ms, 260→200Hz, 90ms, gain 0.6, pan 0

## 10. Food, restaurant & delivery websites

### `apple` — Apple
- **Motion** (901 ms, hover/focus + press): Apple drops a little and bounces once on landing.
  - `ap` @ (12, 21), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → y -1.8 · 110ms cubic-bezier(.5,0,.85,.35) → rest · 60ms cubic-bezier(.2,.8,.25,1) → sy 0.92, sx 1.04 · spring k420/c13 → rest
- **Sound**: thud (weighty impact) at 230ms, 180Hz, 70ms, gain 0.3, pan 0

### `beef` — Beef
- **Motion** (653 ms, hover/focus + press): Steak sizzles — tiny, quick jitters on the hot pan — then rests.
  - `steak` @ (12, 12), +0ms: 40ms cubic-bezier(.2,.8,.25,1) → y -0.4 · 40ms cubic-bezier(.2,.8,.25,1) → rest · 40ms cubic-bezier(.2,.8,.25,1) → y -0.3 · 40ms cubic-bezier(.2,.8,.25,1) → rest · spring k500/c18 → rest
- **Sound**: crackle (fire / crunch) at 0ms, 3200Hz, 220ms, gain 0.24, pan 0

### `beer` — Beer
- **Motion** (879 ms, hover/focus + press): Mug raises in a toast; the foam bubbles up and settles.
  - `mug` @ (11, 21), +0ms: 140ms cubic-bezier(.2,.8,.25,1) → r -8, y -0.6 · spring k260/c12 → rest
  - `foam` @ (10.6, 5), +60ms: 100ms cubic-bezier(.2,.8,.25,1) → sy 1.2 · spring k381/c12 → rest
- **Sound**: glass (glass) at 140ms, 1900Hz, 180ms, gain 0.2, pan 0

### `cake` — Cake
- **Motion** (823 ms, hover/focus + press): Candle flame flickers in the breath of a wish, then burns steady.
  - `flame` @ (12, 5.4), +0ms: 70ms cubic-bezier(.2,.8,.25,1) → sx 0.7, r -12 · 70ms cubic-bezier(.2,.8,.25,1) → sx 1.2, r 8 · 70ms cubic-bezier(.2,.8,.25,1) → r -4 · spring k400/c14 → rest
- **Sound**: crackle (fire / crunch) at 0ms, 2200Hz, 160ms, gain 0.14, pan 0

### `calendar` — Calendar
- **Motion** (751 ms, hover/focus + press): Binding rings lift as a page turns, then the calendar settles.
  - `rings` @ (12, 4.6), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → y -1.2 · spring k380/c14 → rest
  - `cal` @ (12, 20.8), +60ms: 100ms cubic-bezier(.5,0,.85,.35) → sy 0.97 · spring k400/c15 → rest
- **Sound**: paper (paper) at 110ms, 3000Hz, 120ms, gain 0.32, pan 0

### `carrot` — Carrot
- **Motion** (862 ms, hover/focus + press): Carrot is pulled up out of the soil and its greens wave.
  - `root` @ (12, 12), +0ms: 130ms cubic-bezier(.2,.8,.25,1) → x 1, y -1 · spring k320/c13 → rest
  - `greens` @ (14.6, 9.4), +40ms: 110ms cubic-bezier(.2,.8,.25,1) → r 12 · spring k391/c12 → rest
- **Sound**: pop (bubble) at 130ms, 300→500Hz, 60ms, gain 0.322, pan 0

### `chef-hat` — ChefHat
- **Motion** (779 ms, hover/focus + press): Chef hat puffs up proudly and settles.
  - `hat` @ (12, 20.6), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → sy 1.08, sx 1.03 · spring k357/c12 → rest
- **Sound**: pop (bubble) at 0ms, 400→600Hz, 60ms, gain 0.6, pan 0

### `clock` — Clock
- **Motion** (944 ms, hover/focus + press): Minute hand sweeps one full hour and stops; the hour hand ticks once in response. Never spins endlessly.
  - `min` @ (12, 12), +0ms: 680ms cubic-bezier(.6,0,.35,1) → r 360 (ends on 360° symmetry)
  - `hr` @ (12, 12), +520ms: 80ms cubic-bezier(.2,.8,.25,1) → r 6 · spring k1370/c25.9 → rest
- **Sound**: tick (muted metal) at 0ms, 2700Hz, 30ms, gain 0.22, pan 0; tick (muted metal) at 670ms, 2400Hz, 40ms, gain 0.26, pan 0

### `coffee` — Coffee
- **Motion** (915 ms, hover/focus + press): Steam curls up from the mug as it warms your hands.
  - `steam` @ (10.4, 4), +0ms: 50ms cubic-bezier(.5,0,.85,.35) → draw 0 · 360ms cubic-bezier(.2,.8,.25,1) → y -0.6 · spring k354/c16.3 → rest
  - `mug` @ (12, 19.6), +0ms: 100ms cubic-bezier(.2,.8,.25,1) → sy 0.97 · spring k517/c16.3 → rest
- **Sound**: air (air movement) at 0ms, 3000→3500Hz, 260ms, gain 0.1, pan 0

### `cookie` — Cookie
- **Motion** (681 ms, hover/focus + press): Cookie gives a crunchy bounce as a bite is taken.
  - `ck` @ (12, 12), +0ms: 70ms cubic-bezier(.2,.8,.25,1) → s 0.94, r -4 · spring k420/c13 → rest
- **Sound**: crackle (fire / crunch) at 0ms, 2000Hz, 120ms, gain 0.24, pan 0

### `cooking-pot` — CookingPot
- **Motion** (662 ms, hover/focus + press): Lid rattles twice on the steam, then rests.
  - `lid` @ (12, 9), +0ms: 60ms cubic-bezier(.2,.8,.25,1) → y -0.9, r -3 · 60ms cubic-bezier(.5,0,.85,.35) → rest · 60ms cubic-bezier(.2,.8,.25,1) → y -0.6, r 2 · 60ms cubic-bezier(.5,0,.85,.35) → rest · spring k520/c20 → rest
- **Sound**: metal (bell metal) at 120ms, 1100Hz, 60ms, gain 0.316, pan 0; metal (bell metal) at 240ms, 1150Hz, 60ms, gain 0.264, pan 0

### `credit-card` — CreditCard
- **Motion** (735 ms, hover/focus + press): Card swipes to the right through a reader and slides back.
  - `card` @ (12, 12), +0ms: 170ms cubic-bezier(.2,.8,.25,1) → x 1.8 · spring k260/c15 → rest
- **Sound**: air (air movement) at 0ms, 1800→3200Hz, 110ms, gain 0.25, pan -0.1→0.2

### `cup-soda` — CupSoda
- **Motion** (765 ms, hover/focus + press): Straw bobs with a sip; the cup squeezes slightly.
  - `straw` @ (12, 8.6), +0ms: 90ms cubic-bezier(.2,.8,.25,1) → y 0.8 · spring k360/c12 → rest
  - `cup` @ (12, 20), +40ms: 90ms cubic-bezier(.2,.8,.25,1) → sx 0.95 · spring k380/c13 → rest
- **Sound**: pop (bubble) at 0ms, 600→400Hz, 50ms, gain 0.6, pan 0

### `fish` — Fish
- **Motion** (869 ms, hover/focus + press): Fish swims forward with a swish of its tail and glides back.
  - `body` @ (14, 12), +0ms: 200ms cubic-bezier(.6,0,.35,1) → x 1.2 · spring k220/c13 → rest
  - `tail` @ (8.4, 12), +0ms: 70ms cubic-bezier(.2,.8,.25,1) → r 14 · 80ms cubic-bezier(.2,.8,.25,1) → r -12 · spring k381/c12 → rest
- **Sound**: drop (water) at 0ms, 700Hz, 60ms, gain 0.6, pan 0

### `glass-water` — GlassWater
- **Motion** (898 ms, hover/focus + press): Water sloshes side to side in the glass and calms.
  - `water` @ (12, 10.2), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → r 8 · 120ms cubic-bezier(.2,.8,.25,1) → r -6 · spring k456/c13 → rest
- **Sound**: drop (water) at 0ms, 800Hz, 60ms, gain 0.6, pan 0

### `ice-cream-cone` — IceCreamCone (aliases: `ice-cream`)
- **Motion** (908 ms, hover/focus + press): Scoop wobbles on top of the cone and settles.
  - `scoop` @ (12, 11.2), +0ms: 90ms cubic-bezier(.2,.8,.25,1) → r -8 · 90ms cubic-bezier(.2,.8,.25,1) → r 6 · spring k432/c12 → rest
- **Sound**: pop (bubble) at 0ms, 380→520Hz, 60ms, gain 0.6, pan 0

### `map-pin` — MapPin
- **Motion** (913 ms, hover/focus + press): Pin lifts, drops a few units onto the map, and settles with a tiny elastic squash.
  - `pin` @ (12, 21.3), +0ms: 130ms cubic-bezier(.2,.8,.25,1) → y -2.6 · 120ms cubic-bezier(.5,0,.85,.35) → rest · 60ms cubic-bezier(.2,.8,.25,1) → sy 0.9, sx 1.05 · spring k420/c14 → rest
- **Sound**: wood (wood) at 250ms, 640Hz, 55ms, gain 0.4, pan 0

### `milk` — Milk
- **Motion** (787 ms, hover/focus + press): Carton tips to pour and rights itself.
  - `ct` @ (12, 21), +0ms: 180ms cubic-bezier(.6,0,.35,1) → r 14 · spring k240/c13 → rest
- **Sound**: drop (water) at 120ms, 700Hz, 50ms, gain 0.14, pan 0; drop (water) at 190ms, 900Hz, 50ms, gain 0.12, pan 0

### `person-cycling` — PersonCycling (aliases: `bike`)
- **Motion** (831 ms, hover/focus + press): Bike rolls forward as the rider pedals — a small bob on each stroke — and coasts to rest.
  - `bike` @ (12, 16), +0ms: 220ms cubic-bezier(.6,0,.35,1) → x 1.4 · spring k260/c14 → rest
  - `rider` @ (13, 6), +0ms: 80ms cubic-bezier(.2,.8,.25,1) → y 0.6 · 80ms cubic-bezier(.2,.8,.25,1) → rest · 80ms cubic-bezier(.2,.8,.25,1) → y 0.6 · spring k400/c15 → rest
- **Sound**: tick (muted metal) at 0ms, 3200Hz, 20ms, gain 0.224, pan 0; tick (muted metal) at 80ms, 3400Hz, 20ms, gain 0.192, pan 0; tick (muted metal) at 160ms, 3200Hz, 20ms, gain 0.192, pan 0

### `phone` — Phone
- **Motion** (709 ms, hover/focus + press): Handset rings: a short, restrained alternating shiver, then still.
  - `hs` @ (11, 12.4), +0ms: 60ms cubic-bezier(.2,.8,.25,1) → r -9 · 60ms cubic-bezier(.2,.8,.25,1) → r 8 · 60ms cubic-bezier(.2,.8,.25,1) → r -6 · 60ms cubic-bezier(.2,.8,.25,1) → r 4 · spring k420/c17 → rest
- **Sound**: metal (bell metal) at 0ms, 2300Hz, 60ms, gain 0.18, pan 0; metal (bell metal) at 60ms, 2450Hz, 60ms, gain 0.18, pan 0; metal (bell metal) at 120ms, 2300Hz, 70ms, gain 0.16, pan 0

### `pizza` — Pizza
- **Motion** (848 ms, hover/focus + press): Slice lifts away with a cheesy stretch and settles back.
  - `slice` @ (12, 21), +0ms: 140ms cubic-bezier(.2,.8,.25,1) → y -1.2, sy 1.06 · spring k280/c12 → rest
- **Sound**: rubber (rubber / soft contact) at 0ms, 240Hz, 80ms, gain 0.6, pan 0

### `receipt` — Receipt
- **Motion** (810 ms, hover/focus + press): Receipt curls as it is torn off the roll, then hangs flat.
  - `r` @ (12, 3), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → sy 1.06, r 3 · spring k300/c12 → rest
- **Sound**: paper (paper) at 0ms, 3600Hz, 180ms, gain 0.3, pan 0

### `salad` — Salad
- **Motion** (829 ms, hover/focus + press): Leaves are tossed up out of the bowl and fall back in.
  - `leaves` @ (12, 11.6), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → y -1.6, r -5 · 120ms cubic-bezier(.5,0,.85,.35) → rest · spring k420/c15 → rest
- **Sound**: paper (paper) at 0ms, 2600Hz, 140ms, gain 0.333, pan 0

### `sandwich` — Sandwich
- **Motion** (859 ms, hover/focus + press): Top slice presses down on the filling and springs back up.
  - `top` @ (12, 9), +0ms: 100ms cubic-bezier(.2,.8,.25,1) → y 1.2 · spring k380/c12 → rest
  - `fill` @ (12, 12.6), +60ms: 80ms cubic-bezier(.2,.8,.25,1) → sy 0.8 · spring k380/c12 → rest
- **Sound**: rubber (rubber / soft contact) at 100ms, 200Hz, 70ms, gain 0.18, pan 0

### `shopping-bag` — ShoppingBag
- **Motion** (840 ms, hover/focus + press): Bag is lifted a little; its handles flex under the weight and it settles.
  - `bag` @ (12, 20), +0ms: 130ms cubic-bezier(.2,.8,.25,1) → y -1.4 · spring k300/c13 → rest
  - `h` @ (12, 7.6), +30ms: 110ms cubic-bezier(.2,.8,.25,1) → sy 1.12 · spring k300/c12 → rest
- **Sound**: paper (paper) at 0ms, 2200Hz, 140ms, gain 0.385, pan 0

### `shopping-basket` — ShoppingBasket
- **Motion** (846 ms, hover/focus + press): Basket swings gently from its handles and settles.
  - `bk` @ (12, 4), +0ms: 140ms cubic-bezier(.2,.8,.25,1) → r 6 · spring k288/c12 → rest
- **Sound**: wood (wood) at 0ms, 300Hz, 60ms, gain 0.484, pan 0; wood (wood) at 140ms, 340Hz, 50ms, gain 0.335, pan 0

### `soup` — Soup
- **Motion** (935 ms, hover/focus + press): Steam curls rise from the bowl and draw upward.
  - `steam` @ (12, 6), +0ms: 50ms cubic-bezier(.5,0,.85,.35) → draw 0 · 380ms cubic-bezier(.2,.8,.25,1) → y -0.6 · spring k354/c16.3 → rest
- **Sound**: air (air movement) at 0ms, 3000→3600Hz, 300ms, gain 0.069, pan 0

### `truck` — Truck
- **Motion** (944 ms, hover/focus + press): Truck rolls forward a short distance, then its suspension settles as it stops; the wheels bob.
  - `truck` @ (12, 16), +0ms: 200ms cubic-bezier(.6,0,.35,1) → x 1.6 · 80ms cubic-bezier(.2,.8,.25,1) → x 1.6, y 0.5, r 1.5 · spring k320/c13 → rest
  - `w1` @ (7, 18.2), +180ms: 60ms cubic-bezier(.2,.8,.25,1) → y -0.4 · spring k500/c16 → rest
  - `w2` @ (17, 18.2), +200ms: 60ms cubic-bezier(.2,.8,.25,1) → y -0.4 · spring k500/c16 → rest
- **Sound**: engine (motor hum) at 0ms, 55→70Hz, 300ms, gain 0.126, pan 0; rubber (rubber / soft contact) at 280ms, 160Hz, 60ms, gain 0.105, pan 0

### `utensils` — Utensils
- **Motion** (784 ms, hover/focus + press): Fork and knife tilt toward each other — a small, opposing, controlled clink — and settle.
  - `fork` @ (7.6, 21), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → r 7 · spring k320/c13 → rest
  - `knife` @ (18.8, 21), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → r -7 · spring k320/c13 → rest
- **Sound**: metal (bell metal) at 120ms, 3200Hz, 140ms, gain 0.16, pan 0

### `utensils-crossed` — UtensilsCrossed
- **Motion** (778 ms, hover/focus + press): Crossed fork and knife open apart and cross back with a clink.
  - `fork` @ (12, 12), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → r -9 · spring k340/c13 → rest
  - `knife` @ (12, 12), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → r 9 · spring k340/c13 → rest
- **Sound**: metal (bell metal) at 120ms, 3000Hz, 140ms, gain 0.16, pan 0

### `wine` — Wine
- **Motion** (847 ms, hover/focus + press): Glass swirls on its base and the wine sloshes inside.
  - `glass` @ (12, 20.6), +0ms: 140ms cubic-bezier(.2,.8,.25,1) → r -6 · spring k286/c12 → rest
  - `wine` @ (12, 6.6), +40ms: 140ms cubic-bezier(.2,.8,.25,1) → r 10 · spring k356/c12 → rest
- **Sound**: glass (glass) at 0ms, 3200Hz, 260ms, gain 0.414, pan 0

## 11. Real estate & property websites

### `armchair` — Armchair
- **Motion** (829 ms, hover/focus + press): Armchair cushion sinks as someone settles in, then springs back.
  - `ch` @ (12, 19.2), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → sy 0.94 · spring k381/c12 → rest
- **Sound**: rubber (rubber / soft contact) at 0ms, 130Hz, 100ms, gain 0.6, pan 0

### `bath` — Bath
- **Motion** (852 ms, hover/focus + press): Tap turns and the tub fills with a gentle bob of the water line.
  - `tap` @ (8, 7), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → r 8 · spring k300/c13 → rest
  - `tub` @ (12, 20), +80ms: 100ms cubic-bezier(.2,.8,.25,1) → sy 0.96 · spring k340/c12 → rest
- **Sound**: drop (water) at 60ms, 700Hz, 50ms, gain 0.16, pan 0; drop (water) at 140ms, 900Hz, 50ms, gain 0.14, pan 0

### `bed` — Bed
- **Motion** (769 ms, hover/focus + press): Pillow fluffs up and settles; the mattress gives under it.
  - `pillow` @ (7.2, 10.6), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → s 1.18, y -0.4 · spring k357/c12 → rest
  - `frame` @ (12, 17.4), +60ms: 80ms cubic-bezier(.2,.8,.25,1) → sy 0.97 · spring k380/c14 → rest
- **Sound**: rubber (rubber / soft contact) at 0ms, 140Hz, 90ms, gain 0.6, pan 0

### `bed-double` — BedDouble
- **Motion** (849 ms, hover/focus + press): Both pillows fluff up one after the other and settle.
  - `p1` @ (8.2, 9.3), +0ms: 100ms cubic-bezier(.2,.8,.25,1) → s 1.15, y -0.4 · spring k357/c12 → rest
  - `p2` @ (15.8, 9.3), +90ms: 100ms cubic-bezier(.2,.8,.25,1) → s 1.15, y -0.4 · spring k357/c12 → rest
- **Sound**: rubber (rubber / soft contact) at 0ms, 140Hz, 80ms, gain 0.263, pan 0; rubber (rubber / soft contact) at 90ms, 150Hz, 80ms, gain 0.234, pan 0

### `building` — Building (aliases: `building-3`)
- **Motion** (853 ms, hover/focus + press): Window rows light up floor by floor, from the ground up.
  - `w3` @ (12, 14.2), +0ms: 70ms cubic-bezier(.2,.8,.25,1) → s 1.25 · spring k400/c13 → rest
  - `w2` @ (12, 10.6), +80ms: 70ms cubic-bezier(.2,.8,.25,1) → s 1.25 · spring k400/c13 → rest
  - `w1` @ (12, 7), +160ms: 70ms cubic-bezier(.2,.8,.25,1) → s 1.25 · spring k400/c13 → rest
- **Sound**: click (mechanical switch) at 0ms, 2200Hz, 12ms, gain 0.16, pan 0; click (mechanical switch) at 80ms, 2500Hz, 12ms, gain 0.16, pan 0; click (mechanical switch) at 160ms, 2800Hz, 12ms, gain 0.16, pan 0

### `building-complex` — BuildingComplex (aliases: `building-2`, `building-4`)
- **Motion** (853 ms, hover/focus + press): Windows across both buildings light up floor by floor.
  - `w3` @ (8.7, 14.2), +0ms: 70ms cubic-bezier(.2,.8,.25,1) → s 1.2 · spring k400/c13 → rest
  - `w2` @ (8.7, 10.6), +80ms: 70ms cubic-bezier(.2,.8,.25,1) → s 1.2 · spring k400/c13 → rest
  - `w1` @ (8.7, 7), +160ms: 70ms cubic-bezier(.2,.8,.25,1) → s 1.2 · spring k400/c13 → rest
- **Sound**: click (mechanical switch) at 0ms, 2200Hz, 12ms, gain 0.16, pan 0; click (mechanical switch) at 80ms, 2500Hz, 12ms, gain 0.16, pan 0; click (mechanical switch) at 160ms, 2800Hz, 12ms, gain 0.16, pan 0

### `calculator` — Calculator
- **Motion** (893 ms, hover/focus + press): Keys are tapped in a quick sequence; each one presses and springs back.
  - `k1` @ (8.4, 13), +0ms: 80ms cubic-bezier(.2,.8,.25,1) → s 1.9 · spring k420/c14 → rest
  - `k5` @ (12, 17), +70ms: 80ms cubic-bezier(.2,.8,.25,1) → s 1.9 · spring k420/c14 → rest
  - `k3` @ (15.6, 13), +140ms: 80ms cubic-bezier(.2,.8,.25,1) → s 1.9 · spring k420/c14 → rest
  - `k6` @ (15.6, 17), +210ms: 80ms cubic-bezier(.2,.8,.25,1) → s 1.9 · spring k420/c14 → rest
- **Sound**: click (mechanical switch) at 0ms, 2600Hz, 12ms, gain 0.18, pan 0; click (mechanical switch) at 70ms, 2600Hz, 12ms, gain 0.18, pan 0; click (mechanical switch) at 140ms, 2600Hz, 12ms, gain 0.18, pan 0; click (mechanical switch) at 210ms, 2600Hz, 12ms, gain 0.18, pan 0

### `car` — Car
- **Motion** (914 ms, hover/focus + press): Car rolls forward, rocks back on its suspension as it stops, and settles.
  - `car` @ (12, 16), +0ms: 180ms cubic-bezier(.6,0,.35,1) → x 1.4 · 70ms cubic-bezier(.2,.8,.25,1) → x 1.4, r 1.5 · spring k320/c13 → rest
  - `w1` @ (7.2, 16.6), +160ms: 60ms cubic-bezier(.2,.8,.25,1) → y -0.4 · spring k500/c16 → rest
  - `w2` @ (16.8, 16.6), +190ms: 60ms cubic-bezier(.2,.8,.25,1) → y -0.4 · spring k500/c16 → rest
- **Sound**: engine (motor hum) at 0ms, 65→90Hz, 260ms, gain 0.2, pan 0

### `car-front` — CarFront
- **Motion** (828 ms, hover/focus + press): Car dips on its front suspension and bounces back level.
  - `car` @ (12, 20), +0ms: 100ms cubic-bezier(.2,.8,.25,1) → y 0.8, sy 0.97 · spring k432/c12 → rest
- **Sound**: engine (motor hum) at 0ms, 60→75Hz, 200ms, gain 0.099, pan 0; rubber (rubber / soft contact) at 100ms, 130Hz, 70ms, gain 0.099, pan 0

### `clipboard-list` — ClipboardList
- **Motion** (582 ms, hover/focus + press): Clip snaps; the list items write in from top to bottom.
  - `clip` @ (12, 6), +0ms: 90ms cubic-bezier(.2,.8,.25,1) → y -1 · 70ms cubic-bezier(.5,0,.85,.35) → rest · spring k520/c20 → rest
  - `items` @ (12, 14), +120ms: 60ms cubic-bezier(.5,0,.85,.35) → draw 0 · 380ms linear → rest
- **Sound**: click (mechanical switch) at 160ms, 2600Hz, 12ms, gain 0.3, pan 0; scratch (pen on paper) at 180ms, 5200Hz, 260ms, gain 0.22, pan 0

### `compass` — Compass
- **Motion** (865 ms, hover/focus + press): Needle swings past north, oscillates, and settles — finding its bearing.
  - `needle` @ (12, 12), +0ms: 160ms cubic-bezier(.2,.8,.25,1) → r -50 · spring k477/c12 → rest
- **Sound**: tick (muted metal) at 0ms, 2400Hz, 30ms, gain 0.2, pan 0; tick (muted metal) at 160ms, 2000Hz, 30ms, gain 0.18, pan 0

### `door-closed` — DoorClosed
- **Motion** (562 ms, hover/focus + press): Two knocks: the door shudders twice in its frame.
  - `door` @ (12, 21), +0ms: 40ms cubic-bezier(.2,.8,.25,1) → x -0.3 · 60ms cubic-bezier(.2,.8,.25,1) → rest · 40ms cubic-bezier(.2,.8,.25,1) → x -0.3 · spring k520/c20 → rest
- **Sound**: wood (wood) at 0ms, 240Hz, 60ms, gain 0.32, pan 0; wood (wood) at 100ms, 240Hz, 60ms, gain 0.28, pan 0

### `door-open` — DoorOpen
- **Motion** (860 ms, hover/focus + press): Door swings a little wider on its hinge and settles back ajar.
  - `door` @ (14.2, 12), +0ms: 160ms cubic-bezier(.2,.8,.25,1) → sx 0.7 · spring k260/c12 → rest
- **Sound**: wood (wood) at 0ms, 180Hz, 140ms, gain 0.6, pan 0

### `fence` — Fence
- **Motion** (841 ms, hover/focus + press): Pickets pop up in a row, one after another, like a fence being raised.
  - `p0` @ (5, 20.6), +0ms: 90ms cubic-bezier(.2,.8,.25,1) → sy 0.85 · spring k420/c13 → rest
  - `p1` @ (11, 20.6), +70ms: 90ms cubic-bezier(.2,.8,.25,1) → sy 0.85 · spring k420/c13 → rest
  - `p2` @ (17, 20.6), +140ms: 90ms cubic-bezier(.2,.8,.25,1) → sy 0.85 · spring k420/c13 → rest
- **Sound**: wood (wood) at 0ms, 420Hz, 40ms, gain 0.283, pan 0; wood (wood) at 70ms, 420Hz, 40ms, gain 0.283, pan 0; wood (wood) at 140ms, 420Hz, 40ms, gain 0.283, pan 0

### `file-text` — FileText
- **Motion** (645 ms, hover/focus + press): Text lines write in, top to bottom. Page lifts slightly.
  - `doc` @ (12, 21.2), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → y -0.9 · spring k330/c15 → rest
  - `g` @ (12, 14.6), +90ms: 60ms cubic-bezier(.5,0,.85,.35) → draw 0 · 420ms linear → rest
- **Sound**: paper (paper) at 60ms, 3200Hz, 80ms, gain 0.22, pan 0; scratch (pen on paper) at 150ms, 5200Hz, 300ms, gain 0.25, pan 0

### `hammer` — Hammer
- **Motion** (833 ms, hover/focus + press): Hammer draws back and strikes, bouncing slightly off the nail.
  - `hm` @ (5, 20), +0ms: 140ms cubic-bezier(.2,.8,.25,1) → r -18 · 90ms cubic-bezier(.5,0,.85,.35) → r 6 · spring k420/c14 → rest
- **Sound**: wood (wood) at 230ms, 600Hz, 40ms, gain 0.34, pan 0; metal (bell metal) at 230ms, 2200Hz, 60ms, gain 0.14, pan 0

### `house` — House (aliases: `home`)
- **Motion** (762 ms, hover/focus + press): The door swings open a small amount on its hinge and closes; the house stays put.
  - `door` @ (9.6, 18), +0ms: 160ms cubic-bezier(.2,.8,.25,1) → sx 0.35 · 60ms linear → sx 0.35 · 120ms cubic-bezier(.5,0,.85,.35) → rest · spring k520/c20 → rest
- **Sound**: wood (wood) at 0ms, 200Hz, 120ms, gain 0.266, pan 0; click (mechanical switch) at 340ms, 1600Hz, 12ms, gain 0.355, pan 0

### `houses` — Houses
- **Motion** (801 ms, hover/focus + press): Front door opens and closes; the house behind gives a neighbourly nod.
  - `door` @ (7.6, 18), +0ms: 150ms cubic-bezier(.2,.8,.25,1) → sx 0.35 · 50ms linear → sx 0.35 · 110ms cubic-bezier(.5,0,.85,.35) → rest · spring k520/c20 → rest
  - `back` @ (16, 12), +80ms: 100ms cubic-bezier(.2,.8,.25,1) → y -0.6 · spring k380/c14 → rest
- **Sound**: click (mechanical switch) at 310ms, 1600Hz, 12ms, gain 0.365, pan 0

### `key` — Key
- **Motion** (800 ms, hover/focus + press): Key slides into the lock along its shaft, then turns — insert and twist — and returns.
  - `k` @ (8, 16), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → x 0.9, y -0.9 · 140ms cubic-bezier(.2,.8,.25,1) → x 0.9, y -0.9, r -14 · spring k300/c14 → rest
- **Sound**: tick (muted metal) at 110ms, 2200Hz, 40ms, gain 0.14, pan 0; click (mechanical switch) at 250ms, 1800Hz, 12ms, gain 0.164, pan 0

### `key-round` — KeyRound
- **Motion** (800 ms, hover/focus + press): Round-bow key slides in and turns, then returns.
  - `k` @ (8, 16), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → x 0.9, y -0.9 · 140ms cubic-bezier(.2,.8,.25,1) → x 0.9, y -0.9, r -14 · spring k300/c14 → rest
- **Sound**: tick (muted metal) at 110ms, 2300Hz, 40ms, gain 0.139, pan 0; click (mechanical switch) at 250ms, 1900Hz, 12ms, gain 0.162, pan 0

### `lamp` — Lamp
- **Motion** (860 ms, hover/focus + press): Pull-cord tugs, the shade swings, and the lamp clicks on.
  - `cord` @ (15.4, 10.2), +0ms: 90ms cubic-bezier(.2,.8,.25,1) → y 1.2 · spring k420/c13 → rest
  - `shade` @ (12, 3), +90ms: 110ms cubic-bezier(.2,.8,.25,1) → r 5 · spring k356/c12 → rest
- **Sound**: click (mechanical switch) at 90ms, 2000Hz, 12ms, gain 0.3, pan 0

### `landmark` — Landmark
- **Motion** (721 ms, hover/focus + press): Pediment is set onto the columns with a heavy stone settle.
  - `roof` @ (12, 8.6), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → y -1.4 · 100ms cubic-bezier(.5,0,.85,.35) → rest · spring k520/c19 → rest
  - `base` @ (12, 20.6), +220ms: 60ms cubic-bezier(.2,.8,.25,1) → sy 0.97 · spring k480/c18 → rest
- **Sound**: thud (weighty impact) at 220ms, 100Hz, 110ms, gain 0.36, pan 0

### `map` — Map
- **Motion** (791 ms, hover/focus + press): Map folds in slightly and opens back out flat, panel by panel.
  - `map` @ (12, 12), +0ms: 140ms cubic-bezier(.6,0,.35,1) → sx 0.82 · spring k300/c13 → rest
- **Sound**: paper (paper) at 0ms, 2600Hz, 180ms, gain 0.3, pan 0

### `map-pin` — MapPin
- **Motion** (913 ms, hover/focus + press): Pin lifts, drops a few units onto the map, and settles with a tiny elastic squash.
  - `pin` @ (12, 21.3), +0ms: 130ms cubic-bezier(.2,.8,.25,1) → y -2.6 · 120ms cubic-bezier(.5,0,.85,.35) → rest · 60ms cubic-bezier(.2,.8,.25,1) → sy 0.9, sx 1.05 · spring k420/c14 → rest
- **Sound**: wood (wood) at 250ms, 640Hz, 55ms, gain 0.4, pan 0

### `maximize` — Maximize
- **Motion** (740 ms, hover/focus + press): All four corners push outward together — the window grows — and spring back.
  - `c0` @ (12, 12), +0ms: 130ms cubic-bezier(.2,.8,.25,1) → x -1.2, y -1.2 · spring k340/c14 → rest
  - `c1` @ (12, 12), +0ms: 130ms cubic-bezier(.2,.8,.25,1) → x 1.2, y -1.2 · spring k340/c14 → rest
  - `c2` @ (12, 12), +0ms: 130ms cubic-bezier(.2,.8,.25,1) → x 1.2, y 1.2 · spring k340/c14 → rest
  - `c3` @ (12, 12), +0ms: 130ms cubic-bezier(.2,.8,.25,1) → x -1.2, y 1.2 · spring k340/c14 → rest
- **Sound**: air (air movement) at 0ms, 700→1800Hz, 140ms, gain 0.18, pan 0; tick (muted metal) at 130ms, 2800Hz, 35ms, gain 0.2, pan 0

### `paintbrush` — Paintbrush
- **Motion** (830 ms, hover/focus + press): Brush makes a sweeping stroke from its handle and returns.
  - `br` @ (20, 4), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → r -9 · 130ms cubic-bezier(.2,.8,.25,1) → r 6 · spring k260/c14 → rest
- **Sound**: scratch (pen on paper) at 0ms, 2600Hz, 240ms, gain 0.24, pan 0

### `ruler` — Ruler
- **Motion** (710 ms, hover/focus + press): Ruler slides along its edge to measure, ticks once, and returns.
  - `r` @ (12, 12), +0ms: 160ms cubic-bezier(.6,0,.35,1) → x 1, y -1 · spring k300/c14 → rest
- **Sound**: tick (muted metal) at 160ms, 2600Hz, 25ms, gain 0.2, pan 0

### `shower-head` — ShowerHead (aliases: `bathroom`)
- **Motion** (873 ms, hover/focus + press): Water drops fall from the head in a quick sequence.
  - `d0` @ (9.6, 12.4), +0ms: 70ms cubic-bezier(.2,.8,.25,1) → y 1, s 1.6 · spring k420/c14 → rest
  - `d1` @ (12, 12.4), +40ms: 70ms cubic-bezier(.2,.8,.25,1) → y 1, s 1.6 · spring k420/c14 → rest
  - `d2` @ (14.4, 12.4), +80ms: 70ms cubic-bezier(.2,.8,.25,1) → y 1, s 1.6 · spring k420/c14 → rest
  - `d3` @ (10.8, 15.4), +120ms: 70ms cubic-bezier(.2,.8,.25,1) → y 1, s 1.6 · spring k420/c14 → rest
  - `d4` @ (13.2, 15.4), +160ms: 70ms cubic-bezier(.2,.8,.25,1) → y 1, s 1.6 · spring k420/c14 → rest
  - `d5` @ (12, 18.4), +200ms: 70ms cubic-bezier(.2,.8,.25,1) → y 1, s 1.6 · spring k420/c14 → rest
- **Sound**: drop (water) at 0ms, 800Hz, 40ms, gain 0.12, pan 0; drop (water) at 80ms, 950Hz, 40ms, gain 0.12, pan 0; drop (water) at 160ms, 1100Hz, 40ms, gain 0.12, pan 0

### `sofa` — Sofa
- **Motion** (829 ms, hover/focus + press): Cushions sink as someone sits and spring back.
  - `sofa` @ (12, 19.2), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → sy 0.94 · spring k381/c12 → rest
- **Sound**: rubber (rubber / soft contact) at 0ms, 120Hz, 100ms, gain 0.6, pan 0

### `square-letter-p` — SquareLetterP (aliases: `parking-square`)
- **Motion** (430 ms, hover/focus + press): The P redraws on the parking sign.
  - `P` @ (12, 12), +0ms: 50ms cubic-bezier(.5,0,.85,.35) → draw 0 · 380ms cubic-bezier(.6,0,.35,1) → rest
- **Sound**: digital (restrained digital tone) at 390ms, 880Hz notes 0,7, 50ms, gain 0.16, pan 0

### `trees` — Trees (aliases: `trees-icon`)
- **Motion** (913 ms, hover/focus + press): Both trees sway in a breeze, one after the other.
  - `t1` @ (8, 21), +0ms: 180ms cubic-bezier(.6,0,.35,1) → r 5 · spring k349/c13 → rest
  - `t2` @ (16.6, 21), +80ms: 180ms cubic-bezier(.6,0,.35,1) → r -5 · spring k349/c13 → rest
- **Sound**: air (air movement) at 0ms, 500→900Hz, 300ms, gain 0.202, pan 0

### `wallet` — Wallet
- **Motion** (741 ms, hover/focus + press): Wallet flap flexes as it opens a crack and snaps shut on the clasp.
  - `w` @ (12, 20), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → sy 1.04, y -0.4 · spring k380/c14 → rest
  - `clasp` @ (17.4, 14), +60ms: 70ms cubic-bezier(.2,.8,.25,1) → s 1.8 · spring k420/c13 → rest
- **Sound**: click (mechanical switch) at 130ms, 1900Hz, 12ms, gain 0.3, pan 0

### `warehouse` — Warehouse
- **Motion** (723 ms, hover/focus + press): Roller door lifts a little and rolls back down.
  - `door` @ (12, 13), +0ms: 160ms cubic-bezier(.2,.8,.25,1) → sy 0.8 · 60ms linear → sy 0.8 · spring k360/c16 → rest
- **Sound**: engine (motor hum) at 0ms, 90→110Hz, 220ms, gain 0.291, pan 0; thud (weighty impact) at 723ms, 120Hz, 60ms, gain 0.364, pan 0

## 12. Travel, tourism & hospitality

### `backpack` — Backpack
- **Motion** (807 ms, hover/focus + press): Backpack is hitched up onto the shoulders and settles.
  - `bp` @ (12, 21), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → y -1.2, sy 1.04 · spring k320/c12 → rest
- **Sound**: paper (paper) at 0ms, 1800Hz, 100ms, gain 0.045, pan 0; thud (weighty impact) at 220ms, 160Hz, 60ms, gain 0.045, pan 0

### `bed` — Bed
- **Motion** (769 ms, hover/focus + press): Pillow fluffs up and settles; the mattress gives under it.
  - `pillow` @ (7.2, 10.6), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → s 1.18, y -0.4 · spring k357/c12 → rest
  - `frame` @ (12, 17.4), +60ms: 80ms cubic-bezier(.2,.8,.25,1) → sy 0.97 · spring k380/c14 → rest
- **Sound**: rubber (rubber / soft contact) at 0ms, 140Hz, 90ms, gain 0.6, pan 0

### `bed-double` — BedDouble
- **Motion** (849 ms, hover/focus + press): Both pillows fluff up one after the other and settle.
  - `p1` @ (8.2, 9.3), +0ms: 100ms cubic-bezier(.2,.8,.25,1) → s 1.15, y -0.4 · spring k357/c12 → rest
  - `p2` @ (15.8, 9.3), +90ms: 100ms cubic-bezier(.2,.8,.25,1) → s 1.15, y -0.4 · spring k357/c12 → rest
- **Sound**: rubber (rubber / soft contact) at 0ms, 140Hz, 80ms, gain 0.263, pan 0; rubber (rubber / soft contact) at 90ms, 150Hz, 80ms, gain 0.234, pan 0

### `binoculars` — Binoculars
- **Motion** (925 ms, hover/focus + press): Binoculars scan left, then right, and settle on the view.
  - `bn` @ (12, 12), +0ms: 160ms cubic-bezier(.6,0,.35,1) → x -1.2 · 200ms cubic-bezier(.6,0,.35,1) → x 1 · spring k260/c15 → rest
- **Sound**: glass (glass) at 360ms, 3000Hz, 70ms, gain 0.363, pan 0

### `briefcase` — Briefcase
- **Motion** (838 ms, hover/focus + press): Briefcase is picked up by its handle — the body lifts, sways, and sets down.
  - `bc` @ (12, 20.4), +0ms: 130ms cubic-bezier(.2,.8,.25,1) → y -1.2, r 3 · spring k280/c12 → rest
  - `handle` @ (12, 7), +0ms: 90ms cubic-bezier(.2,.8,.25,1) → sy 1.15 · spring k380/c13 → rest
- **Sound**: click (mechanical switch) at 0ms, 1800Hz, 12ms, gain 0.14, pan 0; thud (weighty impact) at 250ms, 150Hz, 60ms, gain 0.115, pan 0

### `bus` — Bus
- **Motion** (804 ms, hover/focus + press): Bus pulls in: it dips forward on its brakes and rocks back level.
  - `bus` @ (12, 20), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → y 0.6, r 2 · spring k309/c12 → rest
- **Sound**: engine (motor hum) at 0ms, 55→45Hz, 200ms, gain 0.279, pan 0; air (air movement) at 110ms, 3000→1800Hz, 120ms, gain 0.248, pan 0

### `calendar` — Calendar
- **Motion** (751 ms, hover/focus + press): Binding rings lift as a page turns, then the calendar settles.
  - `rings` @ (12, 4.6), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → y -1.2 · spring k380/c14 → rest
  - `cal` @ (12, 20.8), +60ms: 100ms cubic-bezier(.5,0,.85,.35) → sy 0.97 · spring k400/c15 → rest
- **Sound**: paper (paper) at 110ms, 3000Hz, 120ms, gain 0.32, pan 0

### `calendar-days` — CalendarDays
- **Motion** (831 ms, hover/focus + press): Rings tick as the page turns and the days fill in, row by row.
  - `rings` @ (12, 4.6), +0ms: 100ms cubic-bezier(.2,.8,.25,1) → y -1 · spring k400/c15 → rest
  - `r1` @ (12, 13.4), +80ms: 70ms cubic-bezier(.5,0,.85,.35) → s 0.3 · spring k420/c13 → rest
  - `r2` @ (12, 17), +150ms: 70ms cubic-bezier(.5,0,.85,.35) → s 0.3 · spring k420/c13 → rest
- **Sound**: paper (paper) at 0ms, 3200Hz, 90ms, gain 0.092, pan 0; tick (muted metal) at 220ms, 2400Hz, 30ms, gain 0.062, pan 0

### `camera` — Camera
- **Motion** (675 ms, hover/focus + press): Shutter fires: the aperture snaps closed and reopens; the body stays stable.
  - `lens` @ (12, 13.2), +0ms: 60ms cubic-bezier(.5,0,.85,.35) → s 0.45 · 40ms linear → s 0.45 · spring k460/c15 → rest
- **Sound**: click (mechanical switch) at 0ms, 2600Hz, 12ms, gain 0.4, pan 0; click (mechanical switch) at 100ms, 2000Hz, 12ms, gain 0.32, pan 0

### `car` — Car
- **Motion** (914 ms, hover/focus + press): Car rolls forward, rocks back on its suspension as it stops, and settles.
  - `car` @ (12, 16), +0ms: 180ms cubic-bezier(.6,0,.35,1) → x 1.4 · 70ms cubic-bezier(.2,.8,.25,1) → x 1.4, r 1.5 · spring k320/c13 → rest
  - `w1` @ (7.2, 16.6), +160ms: 60ms cubic-bezier(.2,.8,.25,1) → y -0.4 · spring k500/c16 → rest
  - `w2` @ (16.8, 16.6), +190ms: 60ms cubic-bezier(.2,.8,.25,1) → y -0.4 · spring k500/c16 → rest
- **Sound**: engine (motor hum) at 0ms, 65→90Hz, 260ms, gain 0.2, pan 0

### `car-front` — CarFront
- **Motion** (828 ms, hover/focus + press): Car dips on its front suspension and bounces back level.
  - `car` @ (12, 20), +0ms: 100ms cubic-bezier(.2,.8,.25,1) → y 0.8, sy 0.97 · spring k432/c12 → rest
- **Sound**: engine (motor hum) at 0ms, 60→75Hz, 200ms, gain 0.099, pan 0; rubber (rubber / soft contact) at 100ms, 130Hz, 70ms, gain 0.099, pan 0

### `clock` — Clock
- **Motion** (944 ms, hover/focus + press): Minute hand sweeps one full hour and stops; the hour hand ticks once in response. Never spins endlessly.
  - `min` @ (12, 12), +0ms: 680ms cubic-bezier(.6,0,.35,1) → r 360 (ends on 360° symmetry)
  - `hr` @ (12, 12), +520ms: 80ms cubic-bezier(.2,.8,.25,1) → r 6 · spring k1370/c25.9 → rest
- **Sound**: tick (muted metal) at 0ms, 2700Hz, 30ms, gain 0.22, pan 0; tick (muted metal) at 670ms, 2400Hz, 40ms, gain 0.26, pan 0

### `cloud` — Cloud
- **Motion** (913 ms, hover/focus + press): Cloud drifts a short way on the breeze and floats back.
  - `cl` @ (12, 14), +0ms: 280ms cubic-bezier(.6,0,.35,1) → x 1.3, y -0.3 · spring k205/c13 → rest
- **Sound**: air (air movement) at 0ms, 500→900Hz, 260ms, gain 0.22, pan -0.05→0.12

### `cloud-sun` — CloudSun
- **Motion** (909 ms, hover/focus + press): Cloud drifts aside as the sun behind it brightens, then floats back.
  - `cl` @ (13, 15.4), +0ms: 240ms cubic-bezier(.6,0,.35,1) → x 1.4 · spring k187/c12 → rest
  - `sun` @ (8.4, 8.6), +60ms: 160ms cubic-bezier(.2,.8,.25,1) → s 1.12 · spring k240/c13 → r 45 (ends on 45° symmetry)
- **Sound**: air (air movement) at 0ms, 500→900Hz, 240ms, gain 0.04, pan 0; glass (glass) at 100ms, 2100Hz, 200ms, gain 0.04, pan 0

### `compass` — Compass
- **Motion** (865 ms, hover/focus + press): Needle swings past north, oscillates, and settles — finding its bearing.
  - `needle` @ (12, 12), +0ms: 160ms cubic-bezier(.2,.8,.25,1) → r -50 · spring k477/c12 → rest
- **Sound**: tick (muted metal) at 0ms, 2400Hz, 30ms, gain 0.2, pan 0; tick (muted metal) at 160ms, 2000Hz, 30ms, gain 0.18, pan 0

### `earth` — Earth
- **Motion** (933 ms, hover/focus + press): Earth turns: the continents drift east across the face and ease back.
  - `land` @ (12, 12), +0ms: 300ms cubic-bezier(.6,0,.35,1) → x 1.4 · spring k187/c13 → rest
- **Sound**: air (air movement) at 0ms, 400→900Hz, 320ms, gain 0.18, pan -0.1→0.12

### `fuel` — Fuel
- **Motion** (829 ms, hover/focus + press): Pump display ticks over as the nozzle hose sways.
  - `hose` @ (13, 8.4), +0ms: 140ms cubic-bezier(.2,.8,.25,1) → r 8 · spring k317/c12 → rest
  - `pump` @ (8, 21), +0ms: 60ms cubic-bezier(.2,.8,.25,1) → sy 0.98 · spring k500/c18 → rest
- **Sound**: drop (water) at 40ms, 600Hz, 50ms, gain 0.14, pan 0; drop (water) at 120ms, 680Hz, 50ms, gain 0.12, pan 0; tick (muted metal) at 0ms, 2400Hz, 20ms, gain 0.14, pan 0

### `globe` — Globe
- **Motion** (941 ms, hover/focus + press): Globe turns: the meridian sweeps edge-on and comes back around.
  - `mer` @ (12, 12), +0ms: 220ms cubic-bezier(.5,0,.85,.35) → sx 0.08 · 300ms cubic-bezier(.2,.8,.25,1) → rest · spring k408/c21 → rest
- **Sound**: air (air movement) at 0ms, 500→1100Hz, 300ms, gain 0.2, pan -0.12→0.12

### `hotel` — Hotel
- **Motion** (758 ms, hover/focus + press): The H sign glows with a pulse as the front-desk bell rings.
  - `sign` @ (12, 10.4), +0ms: 100ms cubic-bezier(.2,.8,.25,1) → s 1.15 · spring k340/c13 → rest
- **Sound**: metal (bell metal) at 0ms, 2900Hz, 300ms, gain 0.18, pan 0

### `luggage` — Luggage
- **Motion** (840 ms, hover/focus + press): Suitcase tips onto its wheels, rolls a little, and rights itself.
  - `lg` @ (12, 21), +0ms: 140ms cubic-bezier(.2,.8,.25,1) → r -7, x 0.8 · spring k260/c12 → rest
- **Sound**: rubber (rubber / soft contact) at 0ms, 220Hz, 80ms, gain 0.6, pan 0

### `map` — Map
- **Motion** (791 ms, hover/focus + press): Map folds in slightly and opens back out flat, panel by panel.
  - `map` @ (12, 12), +0ms: 140ms cubic-bezier(.6,0,.35,1) → sx 0.82 · spring k300/c13 → rest
- **Sound**: paper (paper) at 0ms, 2600Hz, 180ms, gain 0.3, pan 0

### `map-pin` — MapPin
- **Motion** (913 ms, hover/focus + press): Pin lifts, drops a few units onto the map, and settles with a tiny elastic squash.
  - `pin` @ (12, 21.3), +0ms: 130ms cubic-bezier(.2,.8,.25,1) → y -2.6 · 120ms cubic-bezier(.5,0,.85,.35) → rest · 60ms cubic-bezier(.2,.8,.25,1) → sy 0.9, sx 1.05 · spring k420/c14 → rest
- **Sound**: wood (wood) at 250ms, 640Hz, 55ms, gain 0.4, pan 0

### `map-pinned` — MapPinned
- **Motion** (913 ms, hover/focus + press): Pin lifts and drops onto the map below with a small elastic squash.
  - `pin` @ (12, 17), +0ms: 130ms cubic-bezier(.2,.8,.25,1) → y -2.2 · 120ms cubic-bezier(.5,0,.85,.35) → rest · 60ms cubic-bezier(.2,.8,.25,1) → sy 0.9, sx 1.05 · spring k420/c14 → rest
  - `base` @ (12, 20), +250ms: 60ms cubic-bezier(.2,.8,.25,1) → sy 0.85 · spring k420/c14 → rest
- **Sound**: wood (wood) at 250ms, 640Hz, 55ms, gain 0.38, pan 0

### `mountain` — Mountain
- **Motion** (787 ms, hover/focus + press): The peaks rise up from the horizon and settle.
  - `m` @ (12, 20.2), +0ms: 180ms cubic-bezier(.5,0,.85,.35) → sy 0.8 · spring k240/c13 → rest
- **Sound**: air (air movement) at 0ms, 300→600Hz, 200ms, gain 0.386, pan 0

### `mountain-snow` — MountainSnow
- **Motion** (885 ms, hover/focus + press): Peaks rise from the horizon and the snowcap glints.
  - `m` @ (12, 20.2), +0ms: 180ms cubic-bezier(.5,0,.85,.35) → sy 0.8 · spring k240/c13 → rest
  - `snow` @ (9.4, 11), +160ms: 90ms cubic-bezier(.2,.8,.25,1) → s 1.2 · spring k380/c13 → rest
- **Sound**: glass (glass) at 160ms, 3600Hz, 160ms, gain 0.239, pan 0

### `passport` — Passport
- **Motion** (655 ms, hover/focus + press): Passport receives an entry stamp: it dips under the stamp and springs back.
  - `pp` @ (12, 21.4), +0ms: 80ms cubic-bezier(.5,0,.85,.35) → sy 0.95, y 0.4 · spring k460/c15 → rest
- **Sound**: thud (weighty impact) at 80ms, 160Hz, 70ms, gain 0.3, pan 0

### `person-cycling` — PersonCycling (aliases: `bike`)
- **Motion** (831 ms, hover/focus + press): Bike rolls forward as the rider pedals — a small bob on each stroke — and coasts to rest.
  - `bike` @ (12, 16), +0ms: 220ms cubic-bezier(.6,0,.35,1) → x 1.4 · spring k260/c14 → rest
  - `rider` @ (13, 6), +0ms: 80ms cubic-bezier(.2,.8,.25,1) → y 0.6 · 80ms cubic-bezier(.2,.8,.25,1) → rest · 80ms cubic-bezier(.2,.8,.25,1) → y 0.6 · spring k400/c15 → rest
- **Sound**: tick (muted metal) at 0ms, 3200Hz, 20ms, gain 0.224, pan 0; tick (muted metal) at 80ms, 3400Hz, 20ms, gain 0.192, pan 0; tick (muted metal) at 160ms, 3200Hz, 20ms, gain 0.192, pan 0

### `plane` — Plane
- **Motion** (906 ms, hover/focus + press): Aircraft glides forward along its heading and eases back — no spinning of the silhouette.
  - `pl` @ (12, 12), +0ms: 90ms cubic-bezier(.5,0,.85,.35) → x -0.6, y 0.6 · 220ms cubic-bezier(.6,0,.35,1) → x 1.8, y -1.8 · spring k210/c14 → rest
- **Sound**: air (air movement) at 0ms, 500→1600Hz, 320ms, gain 0.125, pan -0.12→0.16; engine (motor hum) at 0ms, 80→110Hz, 300ms, gain 0.052, pan 0

### `plane-landing` — PlaneLanding
- **Motion** (878 ms, hover/focus + press): Aircraft descends toward the runway, flares, and settles.
  - `pl` @ (12, 10), +0ms: 220ms cubic-bezier(.6,0,.35,1) → x 1, y 1.4 · 60ms cubic-bezier(.2,.8,.25,1) → x 1, y 1.1 · spring k220/c14 → rest
- **Sound**: air (air movement) at 0ms, 1600→500Hz, 300ms, gain 0.05, pan -0.12→0.12; rubber (rubber / soft contact) at 220ms, 160Hz, 60ms, gain 0.05, pan 0

### `plane-takeoff` — PlaneTakeoff
- **Motion** (884 ms, hover/focus + press): Aircraft climbs away from the runway along its pitch, then eases back.
  - `pl` @ (12, 10), +0ms: 240ms cubic-bezier(.6,0,.35,1) → x 1.4, y -1.2 · spring k180/c13 → rest
- **Sound**: engine (motor hum) at 0ms, 70→130Hz, 360ms, gain 0.066, pan 0; air (air movement) at 60ms, 500→1800Hz, 300ms, gain 0.082, pan -0.1→0.15

### `ship` — Ship
- **Motion** (922 ms, hover/focus + press): Ship rocks on a swell, bow and stern rising in turn, and settles.
  - `ship` @ (12, 18), +0ms: 180ms cubic-bezier(.6,0,.35,1) → r -4, y -0.4 · 200ms cubic-bezier(.6,0,.35,1) → r 3 · spring k302/c15.1 → rest
- **Sound**: engine (motor hum) at 0ms, 82→78Hz, 360ms, gain 0.18, pan 0

### `ship-wheel` — ShipWheel
- **Motion** (560 ms, hover/focus + press): Helm turns one spoke (45°) with a heavy wooden momentum and locks.
  - `wh` @ (12, 12), +0ms: 560ms cubic-bezier(.75,0,.2,1) → r 45 (ends on 45° symmetry)
- **Sound**: wood (wood) at 40ms, 220Hz, 90ms, gain 0.24, pan 0; wood (wood) at 540ms, 260Hz, 70ms, gain 0.26, pan 0

### `sun` — Sun
- **Motion** (831 ms, hover/focus + press): Rays turn one step (45°) and lock while the core gives a warm breath.
  - `rays` @ (12, 12), +0ms: 160ms cubic-bezier(.2,.8,.25,1) → s 1.1, r 16 · spring k220/c13 → r 45 (ends on 45° symmetry)
  - `core` @ (12, 12), +40ms: 140ms cubic-bezier(.2,.8,.25,1) → s 1.12 · spring k300/c13 → rest
- **Sound**: glass (glass) at 180ms, 2100Hz, 220ms, gain 0.22, pan 0

### `tent` — Tent
- **Motion** (804 ms, hover/focus + press): Tent door flap flutters open in the breeze and falls closed.
  - `flap` @ (12, 14.6), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → sx 1.4 · spring k309/c12 → rest
- **Sound**: air (air movement) at 0ms, 600→1000Hz, 160ms, gain 0.303, pan 0

### `tent-tree` — TentTree
- **Motion** (871 ms, hover/focus + press): The pine sways beside the tent, whose door flap flutters.
  - `tree` @ (18, 20.6), +0ms: 170ms cubic-bezier(.6,0,.35,1) → r 5 · spring k299/c12 → rest
  - `tent` @ (8.6, 20.6), +60ms: 100ms cubic-bezier(.2,.8,.25,1) → sy 0.96 · spring k340/c12 → rest
- **Sound**: air (air movement) at 0ms, 500→900Hz, 260ms, gain 0.241, pan 0

### `ticket` — Ticket
- **Motion** (808 ms, hover/focus + press): Ticket is fed forward and nudged back, like passing a gate.
  - `tk` @ (12, 12), +0ms: 140ms cubic-bezier(.2,.8,.25,1) → x 1.4, r -4 · spring k280/c13 → rest
- **Sound**: paper (paper) at 0ms, 2800Hz, 80ms, gain 0.075, pan 0; click (mechanical switch) at 140ms, 2200Hz, 12ms, gain 0.063, pan 0

### `ticket-check` — TicketCheck
- **Motion** (771 ms, hover/focus + press): Check stroke retracts and draws in with a crisp completion. Ticket tilts.
  - `tk` @ (12, 12), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → r -5 · spring k300/c13 → rest
  - `g` @ (9.2, 12), +90ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: glass (glass) at 430ms, 2900Hz, 120ms, gain 0.4, pan 0

### `train-front` — TrainFront
- **Motion** (791 ms, hover/focus + press): Train approaches: a short surge toward the viewer and settle, with a two-tone horn.
  - `tr` @ (12, 18), +0ms: 140ms cubic-bezier(.2,.8,.25,1) → s 1.06 · spring k300/c13 → rest
- **Sound**: digital (restrained digital tone) at 0ms, 311Hz notes 0,4, 120ms, gain 0.2, pan 0

### `tree-palm` — TreePalm (aliases: `palmtree`)
- **Motion** (910 ms, hover/focus + press): Palm fronds sway in the sea breeze while the trunk bends slightly.
  - `trunk` @ (12, 21.4), +0ms: 180ms cubic-bezier(.6,0,.35,1) → r 3 · spring k299/c12 → rest
  - `fronds` @ (14, 9), +60ms: 160ms cubic-bezier(.6,0,.35,1) → r -8 · spring k315/c12 → rest
- **Sound**: air (air movement) at 0ms, 400→800Hz, 340ms, gain 0.224, pan 0

## 13. Social media & community websites

### `at-sign` — AtSign
- **Motion** (590 ms, hover/focus + press): The @ writes itself: inner loop, then the outer swirl.
  - `at` @ (12, 12), +0ms: 70ms cubic-bezier(.5,0,.85,.35) → draw 0 · 520ms cubic-bezier(.6,0,.35,1) → rest
- **Sound**: scratch (pen on paper) at 70ms, 5000Hz, 300ms, gain 0.22, pan 0

### `award` — Award
- **Motion** (795 ms, hover/focus + press): Medallion turns on its ribbon to flash its face, then settles front-on.
  - `med` @ (12, 8.8), +0ms: 150ms cubic-bezier(.5,0,.85,.35) → sx 0.1 · 170ms cubic-bezier(.2,.8,.25,1) → rest · spring k400/c18 → rest
  - `rib` @ (12, 18), +60ms: 110ms cubic-bezier(.2,.8,.25,1) → sy 1.05 · spring k360/c14 → rest
- **Sound**: metal (bell metal) at 150ms, 1600Hz, 180ms, gain 0.22, pan 0

### `bell` — Bell
- **Motion** (878 ms, hover/focus + press): Bell body swings from its hanger; the clapper follows with a smaller, delayed arc.
  - `body` @ (12, 3.4), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → r 14 · spring k250/c12 → rest
  - `clapper` @ (12, 8), +70ms: 140ms cubic-bezier(.2,.8,.25,1) → r -11 · spring k346/c12 → rest
- **Sound**: metal (bell metal) at 90ms, 1250Hz, 420ms, gain 0.134, pan -0.12→0.12

### `bell-ring` — BellRing
- **Motion** (878 ms, hover/focus + press): Bell swings from its hanger with a lagging clapper while the ring lines flare outward on each side.
  - `body` @ (12, 3.4), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → r 14 · spring k250/c12 → rest
  - `clapper` @ (12, 8), +70ms: 140ms cubic-bezier(.2,.8,.25,1) → r -11 · spring k346/c12 → rest
  - `wl` @ (4, 6), +60ms: 90ms cubic-bezier(.2,.8,.25,1) → x -0.8, y -0.4 · spring k360/c12 → rest
  - `wr` @ (20, 6), +60ms: 90ms cubic-bezier(.2,.8,.25,1) → x 0.8, y -0.4 · spring k360/c12 → rest
- **Sound**: metal (bell metal) at 90ms, 1250Hz, 480ms, gain 0.113, pan -0.14→0.14

### `bookmark` — Bookmark
- **Motion** (820 ms, hover/focus + press): Ribbon dips as it is placed between pages and settles.
  - `bm` @ (12, 3), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → sy 1.09 · spring k393/c12 → rest
- **Sound**: paper (paper) at 70ms, 3600Hz, 70ms, gain 0.3, pan 0

### `bookmark-check` — BookmarkCheck
- **Motion** (789 ms, hover/focus + press): Check stroke retracts and draws in with a crisp completion. Ribbon dips slightly.
  - `bm` @ (12, 3), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → sy 1.06 · spring k330/c12 → rest
  - `g` @ (12, 9.6), +90ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: glass (glass) at 430ms, 2900Hz, 120ms, gain 0.4, pan 0

### `camera` — Camera
- **Motion** (675 ms, hover/focus + press): Shutter fires: the aperture snaps closed and reopens; the body stays stable.
  - `lens` @ (12, 13.2), +0ms: 60ms cubic-bezier(.5,0,.85,.35) → s 0.45 · 40ms linear → s 0.45 · spring k460/c15 → rest
- **Sound**: click (mechanical switch) at 0ms, 2600Hz, 12ms, gain 0.4, pan 0; click (mechanical switch) at 100ms, 2000Hz, 12ms, gain 0.32, pan 0

### `external-link` — ExternalLink
- **Motion** (853 ms, hover/focus + press): Arrow leaps out of the window frame toward the top-right, then returns; the frame stays put.
  - `ar` @ (17, 7), +0ms: 80ms cubic-bezier(.5,0,.85,.35) → x -0.6, y 0.6 · 150ms cubic-bezier(.2,.8,.25,1) → x 1.4, y -1.4 · spring k320/c14 → rest
- **Sound**: air (air movement) at 80ms, 900→2400Hz, 140ms, gain 0.22, pan 0→0.15

### `flag` — Flag
- **Motion** (877 ms, hover/focus + press): Flag waves in two soft ripples on its pole.
  - `fl` @ (4.6, 9), +0ms: 100ms cubic-bezier(.2,.8,.25,1) → sx 0.88, sy 1.04 · 100ms cubic-bezier(.2,.8,.25,1) → sx 1.04, sy 0.97 · spring k333/c12 → rest
- **Sound**: air (air movement) at 0ms, 700→1200Hz, 180ms, gain 0.227, pan 0

### `flag-triangle-right` — FlagTriangleRight
- **Motion** (877 ms, hover/focus + press): Pennant flutters on its pole and settles.
  - `fl` @ (6.6, 8.4), +0ms: 100ms cubic-bezier(.2,.8,.25,1) → sx 0.85 · 100ms cubic-bezier(.2,.8,.25,1) → sx 1.05 · spring k333/c12 → rest
- **Sound**: air (air movement) at 0ms, 700→1200Hz, 160ms, gain 0.276, pan 0

### `globe` — Globe
- **Motion** (941 ms, hover/focus + press): Globe turns: the meridian sweeps edge-on and comes back around.
  - `mer` @ (12, 12), +0ms: 220ms cubic-bezier(.5,0,.85,.35) → sx 0.08 · 300ms cubic-bezier(.2,.8,.25,1) → rest · spring k408/c21 → rest
- **Sound**: air (air movement) at 0ms, 500→1100Hz, 300ms, gain 0.2, pan -0.12→0.12

### `hash` — Hash (aliases: `hashtag`)
- **Motion** (430 ms, hover/focus + press): Hash redraws: the two uprights strike first, then the crossbars.
  - `v` @ (12, 12), +0ms: 60ms cubic-bezier(.5,0,.85,.35) → draw 0 · 220ms cubic-bezier(.2,.8,.25,1) → rest
  - `h` @ (12, 12), +150ms: 60ms cubic-bezier(.5,0,.85,.35) → draw 0 · 220ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: tick (muted metal) at 220ms, 2400Hz, 30ms, gain 0.22, pan 0; tick (muted metal) at 370ms, 2800Hz, 30ms, gain 0.22, pan 0

### `heart` — Heart
- **Motion** (903 ms, hover/focus + press): Two restrained heartbeats — lub, dub — returning exactly to 1×.
  - `h` @ (12, 13), +0ms: 100ms cubic-bezier(.2,.8,.25,1) → s 1.14 · 90ms cubic-bezier(.2,.8,.25,1) → s 0.98 · 90ms cubic-bezier(.2,.8,.25,1) → s 1.09 · spring k320/c14 → rest
- **Sound**: rubber (rubber / soft contact) at 70ms, 140Hz, 80ms, gain 0.256, pan 0; rubber (rubber / soft contact) at 250ms, 120Hz, 90ms, gain 0.199, pan 0

### `heart-crack` — HeartCrack
- **Motion** (813 ms, hover/focus + press): Heart flinches as the crack splits down its centre.
  - `h` @ (12, 13), +0ms: 80ms cubic-bezier(.2,.8,.25,1) → sx 0.94, sy 1.02 · spring k420/c12 → rest
  - `crack` @ (12, 12), +30ms: 60ms cubic-bezier(.5,0,.85,.35) → draw 0 · 220ms cubic-bezier(.3,0,0,1) → rest
- **Sound**: wood (wood) at 230ms, 900Hz, 30ms, gain 0.32, pan 0; thud (weighty impact) at 310ms, 110Hz, 80ms, gain 0.25, pan 0

### `image` — Image
- **Motion** (923 ms, hover/focus + press): Sun rises over the hills inside the frame and settles in place.
  - `sun` @ (9, 8.8), +0ms: 110ms cubic-bezier(.5,0,.85,.35) → y 1.6 · 220ms cubic-bezier(.2,.8,.25,1) → y -0.7 · spring k240/c14 → rest
- **Sound**: glass (glass) at 290ms, 2400Hz, 160ms, gain 0.24, pan 0

### `images` — Images
- **Motion** (783 ms, hover/focus + press): Front photo shuffles down-left off the stack and settles back on top.
  - `front` @ (10, 14), +0ms: 140ms cubic-bezier(.2,.8,.25,1) → x -1, y 1, r -3 · spring k320/c14 → rest
  - `back` @ (14, 10), +40ms: 120ms cubic-bezier(.2,.8,.25,1) → x 0.6, y -0.6 · spring k320/c14 → rest
- **Sound**: paper (paper) at 0ms, 3000Hz, 110ms, gain 0.422, pan 0

### `link` — Link
- **Motion** (695 ms, hover/focus + press): The two links pull apart along their diagonal and snap back together with a small clink.
  - `a` @ (12, 12), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → x 1, y -1 · spring k460/c15 → rest
  - `b` @ (12, 12), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → x -1, y 1 · spring k460/c15 → rest
- **Sound**: tick (muted metal) at 160ms, 3100Hz, 50ms, gain 0.185, pan 0

### `link-horizontal` — LinkHorizontal (aliases: `link-2`)
- **Motion** (695 ms, hover/focus + press): Link halves pull apart sideways and snap back onto the bar.
  - `a` @ (7, 12), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → x -1.4 · spring k460/c15 → rest
  - `b` @ (17, 12), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → x 1.4 · spring k460/c15 → rest
- **Sound**: tick (muted metal) at 160ms, 3100Hz, 50ms, gain 0.185, pan 0

### `megaphone` — Megaphone
- **Motion** (787 ms, hover/focus + press): Megaphone kicks back slightly as the sound wave flares out in front.
  - `cone` @ (5, 12), +0ms: 80ms cubic-bezier(.2,.8,.25,1) → x -0.8 · spring k400/c14 → rest
  - `wave` @ (19, 12), +40ms: 90ms cubic-bezier(.2,.8,.25,1) → x 1.2, sy 1.25 · spring k360/c12 → rest
- **Sound**: digital (restrained digital tone) at 0ms, 523Hz notes 0,7, 60ms, gain 0.22, pan 0

### `message-circle` — MessageCircle
- **Motion** (820 ms, hover/focus + press): Speech bubble pops up from its tail and settles.
  - `mb` @ (4.2, 20.2), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → s 1.07 · spring k393/c12 → rest
- **Sound**: pop (bubble) at 70ms, 420→760Hz, 70ms, gain 0.34, pan 0

### `message-square` — MessageSquare
- **Motion** (820 ms, hover/focus + press): Message card pops from its tail and settles.
  - `mb` @ (4.4, 20.4), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → s 1.07 · spring k393/c12 → rest
- **Sound**: pop (bubble) at 70ms, 460→800Hz, 70ms, gain 0.34, pan 0

### `messages-square` — MessagesSquare
- **Motion** (912 ms, hover/focus + press): Front message pops, then the reply behind it answers with its own pop — a conversation.
  - `front` @ (3.6, 20.6), +0ms: 100ms cubic-bezier(.2,.8,.25,1) → s 1.08 · spring k340/c12 → rest
  - `back` @ (19, 13), +140ms: 100ms cubic-bezier(.2,.8,.25,1) → x 0.6, y -0.6 · spring k340/c12 → rest
- **Sound**: pop (bubble) at 100ms, 460→760Hz, 60ms, gain 0.28, pan -0.1; pop (bubble) at 240ms, 640→980Hz, 60ms, gain 0.24, pan 0.12

### `mic` — Mic
- **Motion** (773 ms, hover/focus + press): Capsule bobs as it picks up a voice; the stand stays put.
  - `cap` @ (12, 14), +0ms: 80ms cubic-bezier(.2,.8,.25,1) → y -0.9 · 80ms cubic-bezier(.2,.8,.25,1) → y 0.4 · spring k400/c14 → rest
- **Sound**: pop (bubble) at 0ms, 300→420Hz, 60ms, gain 0.6, pan 0

### `radio` — Radio
- **Motion** (867 ms, hover/focus + press): Broadcast pulses from the source: inner waves, then outer waves, ripple outward and return.
  - `src` @ (12, 12), +0ms: 80ms cubic-bezier(.2,.8,.25,1) → s 1.3 · spring k400/c13 → rest
  - `in` @ (12, 12), +60ms: 90ms cubic-bezier(.2,.8,.25,1) → s 1.12 · spring k360/c13 → rest
  - `out` @ (12, 12), +130ms: 90ms cubic-bezier(.2,.8,.25,1) → s 1.08 · spring k360/c13 → rest
- **Sound**: digital (restrained digital tone) at 0ms, 1046Hz, 50ms, gain 0.375, pan 0; digital (restrained digital tone) at 130ms, 1046Hz, 50ms, gain 0.234, pan 0

### `send` — Send
- **Motion** (868 ms, hover/focus + press): Paper plane glides forward along its heading (up-right), then drifts back to rest.
  - `pl` @ (12, 12), +0ms: 80ms cubic-bezier(.5,0,.85,.35) → x -0.6, y 0.6 · 190ms cubic-bezier(.2,.8,.25,1) → x 2, y -2 · spring k220/c14 → rest
- **Sound**: air (air movement) at 80ms, 800→2600Hz, 200ms, gain 0.153, pan -0.1→0.2

### `send-horizontal` — SendHorizontal
- **Motion** (868 ms, hover/focus + press): Paper plane glides forward to the right and drifts back to rest.
  - `pl` @ (12, 12), +0ms: 80ms cubic-bezier(.5,0,.85,.35) → x -0.8 · 190ms cubic-bezier(.2,.8,.25,1) → x 2.6 · spring k220/c14 → rest
- **Sound**: air (air movement) at 80ms, 800→2600Hz, 200ms, gain 0.15, pan -0.1→0.22

### `share` — Share
- **Motion** (800 ms, hover/focus + press): Arrow lifts up and out of the box — sent onward — and eases back in.
  - `ar` @ (12, 9), +0ms: 90ms cubic-bezier(.5,0,.85,.35) → y 0.8 · 160ms cubic-bezier(.2,.8,.25,1) → y -1.8 · spring k300/c14 → rest
- **Sound**: air (air movement) at 90ms, 700→2100Hz, 170ms, gain 0.22, pan 0

### `share-2` — Share2
- **Motion** (925 ms, hover/focus + press): Source node pulses; the signal travels along both links and each recipient node pops in turn.
  - `src` @ (6, 12), +0ms: 90ms cubic-bezier(.2,.8,.25,1) → s 1.2 · spring k380/c13 → rest
  - `n1` @ (18, 5.6), +140ms: 90ms cubic-bezier(.2,.8,.25,1) → s 1.22 · spring k380/c13 → rest
  - `n2` @ (18, 18.4), +200ms: 90ms cubic-bezier(.2,.8,.25,1) → s 1.22 · spring k380/c13 → rest
- **Sound**: pop (bubble) at 90ms, 520→700Hz, 50ms, gain 0.26, pan -0.15; pop (bubble) at 230ms, 700→980Hz, 50ms, gain 0.24, pan 0.15; pop (bubble) at 290ms, 640→900Hz, 50ms, gain 0.24, pan 0.15

### `star` — Star (aliases: `star-filled`)
- **Motion** (827 ms, hover/focus + press): Star turns one point (72°) with a small lift and locks on its symmetry.
  - `st` @ (12, 12.4), +0ms: 220ms cubic-bezier(.2,.8,.25,1) → r 40, s 1.12 · spring k240/c13 → r 72 (ends on 72° symmetry)
- **Sound**: glass (glass) at 220ms, 3600Hz, 180ms, gain 0.26, pan 0

### `thumbs-down` — ThumbsDown
- **Motion** (767 ms, hover/focus + press): Thumbs-down dips once and settles.
  - `th` @ (4.6, 3.4), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → y 1.4, r 6 · spring k360/c12 → rest
- **Sound**: pop (bubble) at 110ms, 640→400Hz, 60ms, gain 0.24, pan 0

### `thumbs-up` — ThumbsUp
- **Motion** (767 ms, hover/focus + press): Thumbs-up pumps upward once and settles.
  - `th` @ (4.6, 20.6), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → y -1.4, r -6 · spring k360/c12 → rest
- **Sound**: pop (bubble) at 110ms, 480→760Hz, 60ms, gain 0.26, pan 0

### `user-plus` — UserPlus
- **Motion** (731 ms, hover/focus + press): Plus redraws vertical then horizontal stroke, settling with a soft pop. The figure nods to acknowledge.
  - `head` @ (12, 12.4), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → y 0.8 · spring k380/c14 → rest
  - `mod` @ (18, 18), +90ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: pop (bubble) at 410ms, 560→980Hz, 60ms, gain 0.4, pan 0

### `user-round-plus` — UserRoundPlus
- **Motion** (731 ms, hover/focus + press): Plus redraws vertical then horizontal stroke, settling with a soft pop. Avatar nods to acknowledge.
  - `head` @ (12, 12.4), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → y 0.8 · spring k380/c14 → rest
  - `mod` @ (18, 18), +90ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: pop (bubble) at 410ms, 560→980Hz, 60ms, gain 0.4, pan 0

### `user-round-search` — UserRoundSearch
- **Motion** (939 ms, hover/focus + press): Small lens makes one scanning loop; handle follows rigidly. Avatar nods to acknowledge.
  - `head` @ (12, 12.4), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → y 0.8 · spring k443/c15.1 → rest
  - `mod` @ (18, 18), +90ms: 150ms cubic-bezier(.6,0,.35,1) → x -0.9, y -0.5 · 170ms cubic-bezier(.6,0,.35,1) → x 0.8, y 0.3 · spring k303/c16.2 → rest
- **Sound**: glass (glass) at 410ms, 3400Hz, 60ms, gain 0.401, pan 0

### `users` — Users
- **Motion** (894 ms, hover/focus + press): Front person nods, then the one behind leans in to join — a group acknowledging.
  - `fh` @ (9, 11.8), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → y 0.9 · spring k360/c13 → rest
  - `back` @ (17, 20), +110ms: 120ms cubic-bezier(.2,.8,.25,1) → x -0.8, y 0.4 · spring k320/c13 → rest
- **Sound**: pop (bubble) at 110ms, 420→620Hz, 60ms, gain 0.26, pan -0.1; pop (bubble) at 230ms, 520→760Hz, 60ms, gain 0.22, pan 0.12

### `users-round` — UsersRound
- **Motion** (894 ms, hover/focus + press): Front avatar nods, then the second leans in beside it.
  - `fh` @ (9, 11.8), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → y 0.9 · spring k360/c13 → rest
  - `back` @ (17, 20), +110ms: 120ms cubic-bezier(.2,.8,.25,1) → x -0.8, y 0.4 · spring k320/c13 → rest
- **Sound**: pop (bubble) at 110ms, 440→640Hz, 60ms, gain 0.26, pan -0.1; pop (bubble) at 230ms, 540→780Hz, 60ms, gain 0.22, pan 0.12

### `video` — Video (aliases: `video-call`)
- **Motion** (778 ms, hover/focus + press): Lens hood pushes forward as recording starts and settles back.
  - `lens` @ (15.2, 12), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → x 1.2, sy 1.1 · spring k340/c13 → rest
  - `cam` @ (9, 12), +40ms: 90ms cubic-bezier(.2,.8,.25,1) → x -0.4 · spring k400/c15 → rest
- **Sound**: click (mechanical switch) at 0ms, 2000Hz, 12ms, gain 0.546, pan 0; digital (restrained digital tone) at 50ms, 880Hz, 70ms, gain 0.291, pan 0

### `video-off` — VideoOff
- **Motion** (725 ms, hover/focus + press): Disable slash draws across with a knockout gap; the object settles still. Lens hood twitches.
  - `lens` @ (15.2, 12), +0ms: 100ms cubic-bezier(.2,.8,.25,1) → x 0.8 · spring k360/c14 → rest
  - `off` @ (12, 12), +0ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: click (mechanical switch) at 350ms, 1500Hz, 12ms, gain 0.16, pan 0; rubber (rubber / soft contact) at 380ms, 120Hz, 70ms, gain 0.114, pan 0

## 14. Job portals, recruitment & HR platforms

### `award` — Award
- **Motion** (795 ms, hover/focus + press): Medallion turns on its ribbon to flash its face, then settles front-on.
  - `med` @ (12, 8.8), +0ms: 150ms cubic-bezier(.5,0,.85,.35) → sx 0.1 · 170ms cubic-bezier(.2,.8,.25,1) → rest · spring k400/c18 → rest
  - `rib` @ (12, 18), +60ms: 110ms cubic-bezier(.2,.8,.25,1) → sy 1.05 · spring k360/c14 → rest
- **Sound**: metal (bell metal) at 150ms, 1600Hz, 180ms, gain 0.22, pan 0

### `badge` — Badge
- **Motion** (460 ms, hover/focus + press): Seal turns one scallop like a stamp being pressed, locking on its symmetry.
  - `seal` @ (12, 12), +0ms: 120ms cubic-bezier(.5,0,.85,.35) → s 0.94, r 6 · 340ms cubic-bezier(.75,0,.2,1) → r 36 (ends on 36° symmetry)
- **Sound**: tick (muted metal) at 120ms, 1900Hz, 45ms, gain 0.216, pan 0; tick (muted metal) at 430ms, 2300Hz, 45ms, gain 0.185, pan 0

### `banknote` — Banknote
- **Motion** (781 ms, hover/focus + press): Banknote flutters as it is counted out, then lies flat.
  - `note` @ (12, 12), +0ms: 80ms cubic-bezier(.2,.8,.25,1) → sy 0.86, r -2 · 80ms cubic-bezier(.2,.8,.25,1) → sy 1.04, r 1.5 · spring k380/c14 → rest
- **Sound**: paper (paper) at 0ms, 3000Hz, 160ms, gain 0.3, pan 0

### `briefcase` — Briefcase
- **Motion** (838 ms, hover/focus + press): Briefcase is picked up by its handle — the body lifts, sways, and sets down.
  - `bc` @ (12, 20.4), +0ms: 130ms cubic-bezier(.2,.8,.25,1) → y -1.2, r 3 · spring k280/c12 → rest
  - `handle` @ (12, 7), +0ms: 90ms cubic-bezier(.2,.8,.25,1) → sy 1.15 · spring k380/c13 → rest
- **Sound**: click (mechanical switch) at 0ms, 1800Hz, 12ms, gain 0.14, pan 0; thud (weighty impact) at 250ms, 150Hz, 60ms, gain 0.115, pan 0

### `briefcase-business` — BriefcaseBusiness
- **Motion** (861 ms, hover/focus + press): Clasp clicks shut and the briefcase lifts by its handle.
  - `clasp` @ (12, 12.6), +0ms: 70ms cubic-bezier(.2,.8,.25,1) → sy 1.5 · spring k480/c15 → rest
  - `bc` @ (12, 20.4), +80ms: 130ms cubic-bezier(.2,.8,.25,1) → y -1.2 · spring k300/c13 → rest
- **Sound**: click (mechanical switch) at 0ms, 2000Hz, 12ms, gain 0.6, pan 0

### `building` — Building (aliases: `building-3`)
- **Motion** (853 ms, hover/focus + press): Window rows light up floor by floor, from the ground up.
  - `w3` @ (12, 14.2), +0ms: 70ms cubic-bezier(.2,.8,.25,1) → s 1.25 · spring k400/c13 → rest
  - `w2` @ (12, 10.6), +80ms: 70ms cubic-bezier(.2,.8,.25,1) → s 1.25 · spring k400/c13 → rest
  - `w1` @ (12, 7), +160ms: 70ms cubic-bezier(.2,.8,.25,1) → s 1.25 · spring k400/c13 → rest
- **Sound**: click (mechanical switch) at 0ms, 2200Hz, 12ms, gain 0.16, pan 0; click (mechanical switch) at 80ms, 2500Hz, 12ms, gain 0.16, pan 0; click (mechanical switch) at 160ms, 2800Hz, 12ms, gain 0.16, pan 0

### `building-complex` — BuildingComplex (aliases: `building-2`, `building-4`)
- **Motion** (853 ms, hover/focus + press): Windows across both buildings light up floor by floor.
  - `w3` @ (8.7, 14.2), +0ms: 70ms cubic-bezier(.2,.8,.25,1) → s 1.2 · spring k400/c13 → rest
  - `w2` @ (8.7, 10.6), +80ms: 70ms cubic-bezier(.2,.8,.25,1) → s 1.2 · spring k400/c13 → rest
  - `w1` @ (8.7, 7), +160ms: 70ms cubic-bezier(.2,.8,.25,1) → s 1.2 · spring k400/c13 → rest
- **Sound**: click (mechanical switch) at 0ms, 2200Hz, 12ms, gain 0.16, pan 0; click (mechanical switch) at 80ms, 2500Hz, 12ms, gain 0.16, pan 0; click (mechanical switch) at 160ms, 2800Hz, 12ms, gain 0.16, pan 0

### `calendar` — Calendar
- **Motion** (751 ms, hover/focus + press): Binding rings lift as a page turns, then the calendar settles.
  - `rings` @ (12, 4.6), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → y -1.2 · spring k380/c14 → rest
  - `cal` @ (12, 20.8), +60ms: 100ms cubic-bezier(.5,0,.85,.35) → sy 0.97 · spring k400/c15 → rest
- **Sound**: paper (paper) at 110ms, 3000Hz, 120ms, gain 0.32, pan 0

### `calendar-check` — CalendarCheck
- **Motion** (691 ms, hover/focus + press): Check stroke retracts and draws in with a crisp completion. Binding rings tick up.
  - `rings` @ (12, 4.6), +0ms: 100ms cubic-bezier(.2,.8,.25,1) → y -1 · spring k400/c15 → rest
  - `g` @ (12, 15.1), +90ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: paper (paper) at 100ms, 3200Hz, 80ms, gain 0.2, pan 0; glass (glass) at 430ms, 2900Hz, 120ms, gain 0.4, pan 0

### `calendar-clock` — CalendarClock
- **Motion** (710 ms, hover/focus + press): Clock hand sweeps a full readable hour and stops. Binding rings tick up.
  - `rings` @ (12, 4.6), +0ms: 100ms cubic-bezier(.2,.8,.25,1) → y -1 · spring k400/c15 → rest
  - `modh` @ (18, 18), +90ms: 620ms cubic-bezier(.6,0,.35,1) → r 360 (ends on 360° symmetry)
- **Sound**: paper (paper) at 100ms, 3200Hz, 80ms, gain 0.118, pan 0; tick (muted metal) at 410ms, 2800Hz, 35ms, gain 0.177, pan 0; tick (muted metal) at 690ms, 2500Hz, 45ms, gain 0.2, pan 0

### `clipboard-check` — ClipboardCheck
- **Motion** (582 ms, hover/focus + press): Check stroke retracts and draws in with a crisp completion. Clip snaps once.
  - `clip` @ (12, 6), +0ms: 90ms cubic-bezier(.2,.8,.25,1) → y -1 · 70ms cubic-bezier(.5,0,.85,.35) → rest · spring k520/c20 → rest
  - `g` @ (12, 13.9), +90ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: click (mechanical switch) at 160ms, 2600Hz, 12ms, gain 0.3, pan 0; glass (glass) at 430ms, 2900Hz, 120ms, gain 0.4, pan 0

### `clipboard-list` — ClipboardList
- **Motion** (582 ms, hover/focus + press): Clip snaps; the list items write in from top to bottom.
  - `clip` @ (12, 6), +0ms: 90ms cubic-bezier(.2,.8,.25,1) → y -1 · 70ms cubic-bezier(.5,0,.85,.35) → rest · spring k520/c20 → rest
  - `items` @ (12, 14), +120ms: 60ms cubic-bezier(.5,0,.85,.35) → draw 0 · 380ms linear → rest
- **Sound**: click (mechanical switch) at 160ms, 2600Hz, 12ms, gain 0.3, pan 0; scratch (pen on paper) at 180ms, 5200Hz, 260ms, gain 0.22, pan 0

### `clock` — Clock
- **Motion** (944 ms, hover/focus + press): Minute hand sweeps one full hour and stops; the hour hand ticks once in response. Never spins endlessly.
  - `min` @ (12, 12), +0ms: 680ms cubic-bezier(.6,0,.35,1) → r 360 (ends on 360° symmetry)
  - `hr` @ (12, 12), +520ms: 80ms cubic-bezier(.2,.8,.25,1) → r 6 · spring k1370/c25.9 → rest
- **Sound**: tick (muted metal) at 0ms, 2700Hz, 30ms, gain 0.22, pan 0; tick (muted metal) at 670ms, 2400Hz, 40ms, gain 0.26, pan 0

### `clock-3` — Clock3
- **Motion** (944 ms, hover/focus + press): Minute hand sweeps one full hour back to three o'clock; the hour hand ticks once.
  - `min` @ (12, 12), +0ms: 680ms cubic-bezier(.6,0,.35,1) → r 360 (ends on 360° symmetry)
  - `hr` @ (12, 12), +520ms: 80ms cubic-bezier(.2,.8,.25,1) → r 6 · spring k1370/c25.9 → rest
- **Sound**: tick (muted metal) at 0ms, 2700Hz, 30ms, gain 0.22, pan 0; tick (muted metal) at 670ms, 2400Hz, 40ms, gain 0.26, pan 0

### `contact` — Contact
- **Motion** (811 ms, hover/focus + press): Address card tips forward on its rings and the contact inside nods.
  - `card` @ (12, 20.4), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → sy 0.96 · spring k340/c14 → rest
  - `person` @ (12, 13), +80ms: 110ms cubic-bezier(.2,.8,.25,1) → y 0.6 · spring k380/c14 → rest
- **Sound**: paper (paper) at 0ms, 3200Hz, 90ms, gain 0.6, pan 0

### `contact-round` — ContactRound
- **Motion** (811 ms, hover/focus + press): Address card tips on its rings; the round avatar inside nods.
  - `card` @ (12, 20.4), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → sy 0.96 · spring k340/c14 → rest
  - `person` @ (12, 13), +80ms: 110ms cubic-bezier(.2,.8,.25,1) → y 0.6 · spring k380/c14 → rest
- **Sound**: paper (paper) at 0ms, 3200Hz, 90ms, gain 0.6, pan 0

### `file-check` — FileCheck
- **Motion** (645 ms, hover/focus + press): Check stroke retracts and draws in with a crisp completion. Page lifts slightly.
  - `doc` @ (12, 21.2), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → y -0.9 · spring k330/c15 → rest
  - `g` @ (12, 14.6), +90ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: paper (paper) at 60ms, 3200Hz, 80ms, gain 0.22, pan 0; glass (glass) at 430ms, 2900Hz, 120ms, gain 0.4, pan 0

### `file-plus` — FilePlus
- **Motion** (645 ms, hover/focus + press): Plus redraws vertical then horizontal stroke, settling with a soft pop. Page lifts slightly.
  - `doc` @ (12, 21.2), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → y -0.9 · spring k330/c15 → rest
  - `g` @ (12, 14.6), +90ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: paper (paper) at 60ms, 3200Hz, 80ms, gain 0.22, pan 0; pop (bubble) at 410ms, 560→980Hz, 60ms, gain 0.4, pan 0

### `file-search` — FileSearch
- **Motion** (939 ms, hover/focus + press): Small lens makes one scanning loop; handle follows rigidly. Page lifts slightly.
  - `doc` @ (12, 21.2), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → y -0.9 · spring k385/c16.2 → rest
  - `g` @ (12, 14.4), +90ms: 150ms cubic-bezier(.6,0,.35,1) → x -0.9, y -0.5 · 170ms cubic-bezier(.6,0,.35,1) → x 0.8, y 0.3 · spring k303/c16.2 → rest
- **Sound**: paper (paper) at 60ms, 3200Hz, 80ms, gain 0.353, pan 0; glass (glass) at 410ms, 3400Hz, 60ms, gain 0.401, pan 0

### `file-text` — FileText
- **Motion** (645 ms, hover/focus + press): Text lines write in, top to bottom. Page lifts slightly.
  - `doc` @ (12, 21.2), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → y -0.9 · spring k330/c15 → rest
  - `g` @ (12, 14.6), +90ms: 60ms cubic-bezier(.5,0,.85,.35) → draw 0 · 420ms linear → rest
- **Sound**: paper (paper) at 60ms, 3200Hz, 80ms, gain 0.22, pan 0; scratch (pen on paper) at 150ms, 5200Hz, 300ms, gain 0.25, pan 0

### `file-user` — FileUser
- **Motion** (847 ms, hover/focus + press): Small figure gives a quick nod. Page lifts slightly.
  - `doc` @ (12, 21.2), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → y -0.9 · spring k330/c15 → rest
  - `g` @ (12, 14.6), +90ms: 110ms cubic-bezier(.2,.8,.25,1) → y 0.8, s 0.94 · spring k360/c13 → rest
- **Sound**: paper (paper) at 60ms, 3200Hz, 80ms, gain 0.22, pan 0; pop (bubble) at 200ms, 480→720Hz, 60ms, gain 0.3, pan 0

### `funnel` — Funnel (aliases: `filter`)
- **Motion** (817 ms, hover/focus + press): Funnel sifts: it narrows and stretches as if something passes through, then springs back.
  - `fn` @ (12, 4.6), +0ms: 130ms cubic-bezier(.2,.8,.25,1) → sx 0.9, sy 1.06 · spring k320/c12 → rest
- **Sound**: air (air movement) at 0ms, 2400→900Hz, 160ms, gain 0.2, pan 0

### `graduation-cap` — GraduationCap
- **Motion** (864 ms, hover/focus + press): Tassel swings with gravity while the cap stays stable.
  - `tassel` @ (21.4, 9), +0ms: 140ms cubic-bezier(.2,.8,.25,1) → r 22 · spring k441/c12 → rest
- **Sound**: paper (paper) at 0ms, 3400Hz, 80ms, gain 0.6, pan 0

### `handshake` — Handshake
- **Motion** (784 ms, hover/focus + press): The clasped hands shake twice — up, down — and hold.
  - `clasp` @ (12, 13), +0ms: 80ms cubic-bezier(.2,.8,.25,1) → y -0.8 · 80ms cubic-bezier(.2,.8,.25,1) → y 0.6 · 80ms cubic-bezier(.2,.8,.25,1) → y -0.4 · spring k420/c16 → rest
- **Sound**: rubber (rubber / soft contact) at 0ms, 220Hz, 50ms, gain 0.309, pan 0; rubber (rubber / soft contact) at 160ms, 220Hz, 50ms, gain 0.275, pan 0

### `mail` — Mail
- **Motion** (934 ms, hover/focus + press): Envelope flap opens upward, holds a beat, and folds closed with a soft paper tap.
  - `flap` @ (12, 5.6), +0ms: 170ms cubic-bezier(.2,.8,.25,1) → sy -0.5 · 90ms linear → sy -0.5 · 150ms cubic-bezier(.5,0,.85,.35) → rest · spring k500/c22 → rest
  - `env` @ (12, 19), +330ms: 60ms cubic-bezier(.5,0,.85,.35) → sy 0.97 · spring k420/c16 → rest
- **Sound**: paper (paper) at 50ms, 3200Hz, 110ms, gain 0.177, pan 0; paper (paper) at 410ms, 2400Hz, 60ms, gain 0.165, pan 0

### `map-pin` — MapPin
- **Motion** (913 ms, hover/focus + press): Pin lifts, drops a few units onto the map, and settles with a tiny elastic squash.
  - `pin` @ (12, 21.3), +0ms: 130ms cubic-bezier(.2,.8,.25,1) → y -2.6 · 120ms cubic-bezier(.5,0,.85,.35) → rest · 60ms cubic-bezier(.2,.8,.25,1) → sy 0.9, sx 1.05 · spring k420/c14 → rest
- **Sound**: wood (wood) at 250ms, 640Hz, 55ms, gain 0.4, pan 0

### `phone` — Phone
- **Motion** (709 ms, hover/focus + press): Handset rings: a short, restrained alternating shiver, then still.
  - `hs` @ (11, 12.4), +0ms: 60ms cubic-bezier(.2,.8,.25,1) → r -9 · 60ms cubic-bezier(.2,.8,.25,1) → r 8 · 60ms cubic-bezier(.2,.8,.25,1) → r -6 · 60ms cubic-bezier(.2,.8,.25,1) → r 4 · spring k420/c17 → rest
- **Sound**: metal (bell metal) at 0ms, 2300Hz, 60ms, gain 0.18, pan 0; metal (bell metal) at 60ms, 2450Hz, 60ms, gain 0.18, pan 0; metal (bell metal) at 120ms, 2300Hz, 70ms, gain 0.16, pan 0

### `search` — Search
- **Motion** (911 ms, hover/focus + press): Lens makes one purposeful scanning arc; the handle follows rigidly.
  - `lens` @ (10.6, 10.6), +0ms: 160ms cubic-bezier(.6,0,.35,1) → x -1.1, y -0.6 · 190ms cubic-bezier(.6,0,.35,1) → x 1, y 0.3 · spring k240/c15 → rest
- **Sound**: glass (glass) at 350ms, 3200Hz, 70ms, gain 0.28, pan -0.1→0.1

### `send` — Send
- **Motion** (868 ms, hover/focus + press): Paper plane glides forward along its heading (up-right), then drifts back to rest.
  - `pl` @ (12, 12), +0ms: 80ms cubic-bezier(.5,0,.85,.35) → x -0.6, y 0.6 · 190ms cubic-bezier(.2,.8,.25,1) → x 2, y -2 · spring k220/c14 → rest
- **Sound**: air (air movement) at 80ms, 800→2600Hz, 200ms, gain 0.153, pan -0.1→0.2

### `user-round` — UserRound
- **Motion** (767 ms, hover/focus + press): Round avatar nods once; the shoulders stay grounded.
  - `head` @ (12, 12.4), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → y 1, s 0.96 · spring k360/c13 → rest
- **Sound**: pop (bubble) at 120ms, 440→660Hz, 70ms, gain 0.3, pan 0

### `user-round-check` — UserRoundCheck
- **Motion** (731 ms, hover/focus + press): Check stroke retracts and draws in with a crisp completion. Avatar nods to acknowledge.
  - `head` @ (12, 12.4), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → y 0.8 · spring k380/c14 → rest
  - `mod` @ (18, 18), +90ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: glass (glass) at 430ms, 2900Hz, 120ms, gain 0.4, pan 0

### `user-search` — UserSearch
- **Motion** (939 ms, hover/focus + press): Small lens makes one scanning loop; handle follows rigidly. The figure nods to acknowledge.
  - `head` @ (12, 12.4), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → y 0.8 · spring k443/c15.1 → rest
  - `mod` @ (18, 18), +90ms: 150ms cubic-bezier(.6,0,.35,1) → x -0.9, y -0.5 · 170ms cubic-bezier(.6,0,.35,1) → x 0.8, y 0.3 · spring k303/c16.2 → rest
- **Sound**: glass (glass) at 410ms, 3400Hz, 60ms, gain 0.401, pan 0

### `users` — Users
- **Motion** (894 ms, hover/focus + press): Front person nods, then the one behind leans in to join — a group acknowledging.
  - `fh` @ (9, 11.8), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → y 0.9 · spring k360/c13 → rest
  - `back` @ (17, 20), +110ms: 120ms cubic-bezier(.2,.8,.25,1) → x -0.8, y 0.4 · spring k320/c13 → rest
- **Sound**: pop (bubble) at 110ms, 420→620Hz, 60ms, gain 0.26, pan -0.1; pop (bubble) at 230ms, 520→760Hz, 60ms, gain 0.22, pan 0.12

### `wallet` — Wallet
- **Motion** (741 ms, hover/focus + press): Wallet flap flexes as it opens a crack and snaps shut on the clasp.
  - `w` @ (12, 20), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → sy 1.04, y -0.4 · spring k380/c14 → rest
  - `clasp` @ (17.4, 14), +60ms: 70ms cubic-bezier(.2,.8,.25,1) → s 1.8 · spring k420/c13 → rest
- **Sound**: click (mechanical switch) at 130ms, 1900Hz, 12ms, gain 0.3, pan 0

## 15. Finance, banking & accounting

### `arrow-down-left` — ArrowDownLeft
- **Motion** (863 ms, hover/focus + press): Arrow draws back, then drops down-left and springs home.
  - `ar` @ (12, 12), +0ms: 90ms cubic-bezier(.5,0,.85,.35) → x 0.5, y -0.5 · 150ms cubic-bezier(.2,.8,.25,1) → x -1.6, y 1.6 · spring k320/c14 → rest
- **Sound**: air (air movement) at 90ms, 700→2000Hz, 150ms, gain 0.22, pan 0→-0.12

### `arrow-left-right` — ArrowLeftRight
- **Motion** (740 ms, hover/focus + press): The two arrows slide past each other in opposite directions — an exchange — and settle.
  - `top` @ (12, 7.6), +0ms: 150ms cubic-bezier(.2,.8,.25,1) → x -1.8 · spring k300/c14 → rest
  - `bot` @ (12, 16.4), +40ms: 150ms cubic-bezier(.2,.8,.25,1) → x 1.8 · spring k300/c14 → rest
- **Sound**: air (air movement) at 0ms, 1600→900Hz, 130ms, gain 0.16, pan 0.12→-0.12; air (air movement) at 40ms, 900→1600Hz, 130ms, gain 0.16, pan -0.12→0.12

### `arrow-up-right` — ArrowUpRight
- **Motion** (863 ms, hover/focus + press): Arrow draws back, then shoots up-right and springs home.
  - `ar` @ (12, 12), +0ms: 90ms cubic-bezier(.5,0,.85,.35) → x -0.5, y 0.5 · 150ms cubic-bezier(.2,.8,.25,1) → x 1.6, y -1.6 · spring k320/c14 → rest
- **Sound**: air (air movement) at 90ms, 700→2000Hz, 150ms, gain 0.22, pan 0→0.12

### `badge-dollar-sign` — BadgeDollarSign
- **Motion** (920 ms, hover/focus + press): Currency sign flips edge-on like a coin and lands face up. Seal rotates one scallop and locks.
  - `seal` @ (12, 12), +0ms: 380ms cubic-bezier(.75,0,.2,1) → r 36 (ends on 36° symmetry)
  - `g` @ (12, 12), +90ms: 130ms cubic-bezier(.5,0,.85,.35) → sx 0.1 · spring k300/c12 → rest
- **Sound**: tick (muted metal) at 340ms, 2100Hz, 40ms, gain 0.091, pan 0; tick (muted metal) at 260ms, 3300Hz, 70ms, gain 0.145, pan 0

### `banknote` — Banknote
- **Motion** (781 ms, hover/focus + press): Banknote flutters as it is counted out, then lies flat.
  - `note` @ (12, 12), +0ms: 80ms cubic-bezier(.2,.8,.25,1) → sy 0.86, r -2 · 80ms cubic-bezier(.2,.8,.25,1) → sy 1.04, r 1.5 · spring k380/c14 → rest
- **Sound**: paper (paper) at 0ms, 3000Hz, 160ms, gain 0.3, pan 0

### `building` — Building (aliases: `building-3`)
- **Motion** (853 ms, hover/focus + press): Window rows light up floor by floor, from the ground up.
  - `w3` @ (12, 14.2), +0ms: 70ms cubic-bezier(.2,.8,.25,1) → s 1.25 · spring k400/c13 → rest
  - `w2` @ (12, 10.6), +80ms: 70ms cubic-bezier(.2,.8,.25,1) → s 1.25 · spring k400/c13 → rest
  - `w1` @ (12, 7), +160ms: 70ms cubic-bezier(.2,.8,.25,1) → s 1.25 · spring k400/c13 → rest
- **Sound**: click (mechanical switch) at 0ms, 2200Hz, 12ms, gain 0.16, pan 0; click (mechanical switch) at 80ms, 2500Hz, 12ms, gain 0.16, pan 0; click (mechanical switch) at 160ms, 2800Hz, 12ms, gain 0.16, pan 0

### `calculator` — Calculator
- **Motion** (893 ms, hover/focus + press): Keys are tapped in a quick sequence; each one presses and springs back.
  - `k1` @ (8.4, 13), +0ms: 80ms cubic-bezier(.2,.8,.25,1) → s 1.9 · spring k420/c14 → rest
  - `k5` @ (12, 17), +70ms: 80ms cubic-bezier(.2,.8,.25,1) → s 1.9 · spring k420/c14 → rest
  - `k3` @ (15.6, 13), +140ms: 80ms cubic-bezier(.2,.8,.25,1) → s 1.9 · spring k420/c14 → rest
  - `k6` @ (15.6, 17), +210ms: 80ms cubic-bezier(.2,.8,.25,1) → s 1.9 · spring k420/c14 → rest
- **Sound**: click (mechanical switch) at 0ms, 2600Hz, 12ms, gain 0.18, pan 0; click (mechanical switch) at 70ms, 2600Hz, 12ms, gain 0.18, pan 0; click (mechanical switch) at 140ms, 2600Hz, 12ms, gain 0.18, pan 0; click (mechanical switch) at 210ms, 2600Hz, 12ms, gain 0.18, pan 0

### `chart-bar` — ChartBar
- **Motion** (430 ms, hover/focus + press): Bars grow out from the axis one after another; values stay truthful.
  - `b1` @ (7.6, 8), +0ms: 50ms cubic-bezier(.5,0,.85,.35) → draw 0 · 260ms cubic-bezier(.2,.8,.25,1) → rest
  - `b2` @ (7.6, 12), +60ms: 50ms cubic-bezier(.5,0,.85,.35) → draw 0 · 260ms cubic-bezier(.2,.8,.25,1) → rest
  - `b3` @ (7.6, 16), +120ms: 50ms cubic-bezier(.5,0,.85,.35) → draw 0 · 260ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: tick (muted metal) at 200ms, 1800Hz, 30ms, gain 0.18, pan 0; tick (muted metal) at 260ms, 2200Hz, 30ms, gain 0.18, pan 0; tick (muted metal) at 320ms, 2600Hz, 30ms, gain 0.18, pan 0

### `chart-line` — ChartLine
- **Motion** (530 ms, hover/focus + press): Line draws along its path from first to last data point.
  - `ln` @ (12, 12), +0ms: 50ms cubic-bezier(.5,0,.85,.35) → draw 0 · 480ms cubic-bezier(.6,0,.35,1) → rest
- **Sound**: digital (restrained digital tone) at 470ms, 880Hz notes 0,4,7, 50ms, gain 0.16, pan 0

### `chart-pie` — ChartPie
- **Motion** (765 ms, hover/focus + press): The highlighted slice pulls further out from the pie and snaps back.
  - `slice` @ (12.2, 11.8), +0ms: 130ms cubic-bezier(.2,.8,.25,1) → x 1.2, y -1.2 · spring k380/c13 → rest
- **Sound**: tick (muted metal) at 130ms, 2400Hz, 35ms, gain 0.22, pan 0

### `circle-dollar-sign` — CircleDollarSign
- **Motion** (830 ms, hover/focus + press): Currency sign flips edge-on like a coin and lands face up.
  - `g` @ (12, 12), +0ms: 130ms cubic-bezier(.5,0,.85,.35) → sx 0.1 · spring k300/c12 → rest
- **Sound**: tick (muted metal) at 170ms, 3300Hz, 70ms, gain 0.159, pan 0

### `clipboard-list` — ClipboardList
- **Motion** (582 ms, hover/focus + press): Clip snaps; the list items write in from top to bottom.
  - `clip` @ (12, 6), +0ms: 90ms cubic-bezier(.2,.8,.25,1) → y -1 · 70ms cubic-bezier(.5,0,.85,.35) → rest · spring k520/c20 → rest
  - `items` @ (12, 14), +120ms: 60ms cubic-bezier(.5,0,.85,.35) → draw 0 · 380ms linear → rest
- **Sound**: click (mechanical switch) at 160ms, 2600Hz, 12ms, gain 0.3, pan 0; scratch (pen on paper) at 180ms, 5200Hz, 260ms, gain 0.22, pan 0

### `coins` — Coins
- **Motion** (800 ms, hover/focus + press): Front coin hops and clinks down against the coin behind it.
  - `front` @ (9, 15), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → y -1.6 · 100ms cubic-bezier(.5,0,.85,.35) → rest · spring k520/c16 → rest
  - `back` @ (15, 9), +200ms: 50ms cubic-bezier(.2,.8,.25,1) → x 0.4, y -0.4 · spring k500/c16 → rest
- **Sound**: metal (bell metal) at 210ms, 2400Hz, 120ms, gain 0.24, pan 0; tick (muted metal) at 260ms, 3400Hz, 40ms, gain 0.16, pan 0

### `credit-card` — CreditCard
- **Motion** (735 ms, hover/focus + press): Card swipes to the right through a reader and slides back.
  - `card` @ (12, 12), +0ms: 170ms cubic-bezier(.2,.8,.25,1) → x 1.8 · spring k260/c15 → rest
- **Sound**: air (air movement) at 0ms, 1800→3200Hz, 110ms, gain 0.25, pan -0.1→0.2

### `file-chart-column` — FileChartColumn
- **Motion** (645 ms, hover/focus + press): Column bars grow up from the baseline in turn. Page lifts slightly.
  - `doc` @ (12, 21.2), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → y -0.9 · spring k330/c15 → rest
  - `g` @ (12, 15.2), +90ms: 60ms cubic-bezier(.5,0,.85,.35) → draw 0 · 320ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: paper (paper) at 60ms, 3200Hz, 80ms, gain 0.107, pan 0; digital (restrained digital tone) at 430ms, 880Hz notes 0,4,7, 45ms, gain 0.077, pan 0

### `file-spreadsheet` — FileSpreadsheet
- **Motion** (645 ms, hover/focus + press): Spreadsheet grid lines draw in, rows then column. Page lifts slightly.
  - `doc` @ (12, 21.2), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → y -0.9 · spring k330/c15 → rest
  - `g` @ (12, 14.8), +90ms: 60ms cubic-bezier(.5,0,.85,.35) → draw 0 · 340ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: paper (paper) at 60ms, 3200Hz, 80ms, gain 0.22, pan 0; tick (muted metal) at 290ms, 2400Hz, 30ms, gain 0.2, pan 0; tick (muted metal) at 450ms, 2800Hz, 30ms, gain 0.2, pan 0

### `fingerprint-pattern` — FingerprintPattern (aliases: `fingerprint`)
- **Motion** (545 ms, hover/focus + press): Ridges are read from the centre outward, each redrawing in sequence like a sensor scan.
  - `r0` @ (12, 12), +0ms: 60ms cubic-bezier(.5,0,.85,.35) → draw 0 · 260ms cubic-bezier(.2,.8,.25,1) → rest
  - `r1` @ (12, 12), +45ms: 60ms cubic-bezier(.5,0,.85,.35) → draw 0 · 260ms cubic-bezier(.2,.8,.25,1) → rest
  - `r2` @ (12, 12), +90ms: 60ms cubic-bezier(.5,0,.85,.35) → draw 0 · 260ms cubic-bezier(.2,.8,.25,1) → rest
  - `r3` @ (12, 12), +135ms: 60ms cubic-bezier(.5,0,.85,.35) → draw 0 · 260ms cubic-bezier(.2,.8,.25,1) → rest
  - `r4` @ (12, 12), +180ms: 60ms cubic-bezier(.5,0,.85,.35) → draw 0 · 260ms cubic-bezier(.2,.8,.25,1) → rest
  - `r5` @ (12, 12), +225ms: 60ms cubic-bezier(.5,0,.85,.35) → draw 0 · 260ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: digital (restrained digital tone) at 545ms, 1320Hz notes 0,7, 55ms, gain 0.132, pan 0

### `hand-coins` — HandCoins (aliases: `donate`)
- **Motion** (891 ms, hover/focus + press): Coins drop into the open palm one after another with a clink; the hand dips to receive them.
  - `c1` @ (16.4, 6.4), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → y -1.8 · 100ms cubic-bezier(.5,0,.85,.35) → rest · spring k520/c16 → rest
  - `c2` @ (9.8, 7.8), +60ms: 110ms cubic-bezier(.2,.8,.25,1) → y -1.6 · 100ms cubic-bezier(.5,0,.85,.35) → rest · spring k520/c16 → rest
  - `hand` @ (8, 18), +200ms: 70ms cubic-bezier(.2,.8,.25,1) → y 0.6 · spring k380/c14 → rest
- **Sound**: metal (bell metal) at 210ms, 2400Hz, 100ms, gain 0.2, pan 0; metal (bell metal) at 270ms, 2800Hz, 100ms, gain 0.18, pan 0

### `handshake` — Handshake
- **Motion** (784 ms, hover/focus + press): The clasped hands shake twice — up, down — and hold.
  - `clasp` @ (12, 13), +0ms: 80ms cubic-bezier(.2,.8,.25,1) → y -0.8 · 80ms cubic-bezier(.2,.8,.25,1) → y 0.6 · 80ms cubic-bezier(.2,.8,.25,1) → y -0.4 · spring k420/c16 → rest
- **Sound**: rubber (rubber / soft contact) at 0ms, 220Hz, 50ms, gain 0.309, pan 0; rubber (rubber / soft contact) at 160ms, 220Hz, 50ms, gain 0.275, pan 0

### `landmark` — Landmark
- **Motion** (721 ms, hover/focus + press): Pediment is set onto the columns with a heavy stone settle.
  - `roof` @ (12, 8.6), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → y -1.4 · 100ms cubic-bezier(.5,0,.85,.35) → rest · spring k520/c19 → rest
  - `base` @ (12, 20.6), +220ms: 60ms cubic-bezier(.2,.8,.25,1) → sy 0.97 · spring k480/c18 → rest
- **Sound**: thud (weighty impact) at 220ms, 100Hz, 110ms, gain 0.36, pan 0

### `lock` — Lock
- **Motion** (619 ms, hover/focus + press): Shackle lifts and drops shut; the body stays stable.
  - `shk` @ (12, 10.4), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → y -1.9 · 90ms cubic-bezier(.5,0,.85,.35) → rest · spring k560/c20 → rest
- **Sound**: click (mechanical switch) at 210ms, 2300Hz, 12ms, gain 0.22, pan 0; tick (muted metal) at 218ms, 1500Hz, 40ms, gain 0.122, pan 0

### `percent` — Percent
- **Motion** (480 ms, hover/focus + press): Percent sign turns half a revolution (point-symmetric) and locks.
  - `pc` @ (12, 12), +0ms: 480ms cubic-bezier(.75,0,.2,1) → r 180 (ends on 180° symmetry)
- **Sound**: tick (muted metal) at 460ms, 2600Hz, 40ms, gain 0.24, pan 0

### `receipt` — Receipt
- **Motion** (810 ms, hover/focus + press): Receipt curls as it is torn off the roll, then hangs flat.
  - `r` @ (12, 3), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → sy 1.06, r 3 · spring k300/c12 → rest
- **Sound**: paper (paper) at 0ms, 3600Hz, 180ms, gain 0.3, pan 0

### `receipt-text` — ReceiptText
- **Motion** (810 ms, hover/focus + press): Receipt curls off the roll as the line items print top to bottom.
  - `r` @ (12, 3), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → sy 1.05, r 2 · spring k300/c12 → rest
  - `txt` @ (12, 11.6), +80ms: 60ms cubic-bezier(.5,0,.85,.35) → draw 0 · 360ms linear → rest
- **Sound**: engine (motor hum) at 60ms, 140→160Hz, 260ms, gain 0.079, pan 0; paper (paper) at 0ms, 3200Hz, 120ms, gain 0.135, pan 0

### `scale` — Scale
- **Motion** (833 ms, hover/focus + press): Balance beam tips as weight is added, the pans swing level beneath it, and it comes to rest.
  - `beam` @ (12, 6.4), +0ms: 160ms cubic-bezier(.2,.8,.25,1) → r 8 · spring k338/c12 → rest
  - `pl` @ (4.4, 6.4), +0ms: 160ms cubic-bezier(.2,.8,.25,1) → r -8 · spring k338/c12 → rest
  - `pr` @ (19.6, 6.4), +0ms: 160ms cubic-bezier(.2,.8,.25,1) → r -8 · spring k338/c12 → rest
- **Sound**: metal (bell metal) at 0ms, 1400Hz, 160ms, gain 0.561, pan 0

### `shield-check` — ShieldCheck
- **Motion** (743 ms, hover/focus + press): Check stroke retracts and draws in with a crisp completion. Shield lifts slightly as if raised.
  - `sh` @ (12, 21), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → y -0.9 · spring k320/c14 → rest
  - `g` @ (12, 11.7), +90ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: metal (bell metal) at 120ms, 560Hz, 110ms, gain 0.18, pan 0; glass (glass) at 430ms, 2900Hz, 120ms, gain 0.4, pan 0

### `trending-down` — TrendingDown
- **Motion** (921 ms, hover/focus + press): Trend line falls as it draws; the arrowhead pushes forward down-right.
  - `ln` @ (12, 12), +0ms: 50ms cubic-bezier(.5,0,.85,.35) → draw 0 · 380ms cubic-bezier(.6,0,.35,1) → rest
  - `ar` @ (19, 15), +320ms: 90ms cubic-bezier(.2,.8,.25,1) → x 1, y 1 · spring k603/c16.4 → rest
- **Sound**: digital (restrained digital tone) at 410ms, 880Hz notes 0,-3,-7, 50ms, gain 0.18, pan 0

### `trending-up` — TrendingUp
- **Motion** (921 ms, hover/focus + press): Trend line climbs as it draws; the arrowhead pushes forward up-right.
  - `ln` @ (12, 12), +0ms: 50ms cubic-bezier(.5,0,.85,.35) → draw 0 · 380ms cubic-bezier(.6,0,.35,1) → rest
  - `ar` @ (19, 9), +320ms: 90ms cubic-bezier(.2,.8,.25,1) → x 1, y -1 · spring k603/c16.4 → rest
- **Sound**: digital (restrained digital tone) at 410ms, 660Hz notes 0,4,7, 50ms, gain 0.18, pan 0

### `wallet` — Wallet
- **Motion** (741 ms, hover/focus + press): Wallet flap flexes as it opens a crack and snaps shut on the clasp.
  - `w` @ (12, 20), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → sy 1.04, y -0.4 · spring k380/c14 → rest
  - `clasp` @ (17.4, 14), +60ms: 70ms cubic-bezier(.2,.8,.25,1) → s 1.8 · spring k420/c13 → rest
- **Sound**: click (mechanical switch) at 130ms, 1900Hz, 12ms, gain 0.3, pan 0

### `wallet-cards` — WalletCards
- **Motion** (682 ms, hover/focus + press): A card slides up out of the wallet pocket and back down.
  - `cards` @ (12, 8), +0ms: 150ms cubic-bezier(.2,.8,.25,1) → y -1.6 · 40ms linear → y -1.6 · spring k380/c16 → rest
- **Sound**: paper (paper) at 0ms, 2800Hz, 100ms, gain 0.582, pan 0

## 16. Technology, development & IT websites

### `api` — Api
- **Motion** (677 ms, hover/focus + press): The two connector halves pull apart and click back together — a request meets its endpoint.
  - `plugL` @ (7, 12), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → x -1.4 · 80ms cubic-bezier(.5,0,.85,.35) → rest · spring k520/c18 → rest
  - `plugR` @ (17, 12), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → x 1.4 · 80ms cubic-bezier(.5,0,.85,.35) → rest · spring k520/c18 → rest
- **Sound**: click (mechanical switch) at 190ms, 2200Hz, 12ms, gain 0.36, pan 0

### `binary` — Binary
- **Motion** (849 ms, hover/focus + press): Bits flip one after another, each turning edge-on and back.
  - `a` @ (6, 7.4), +0ms: 80ms cubic-bezier(.5,0,.85,.35) → sx 0.1 · spring k420/c15 → rest
  - `b` @ (16.2, 7.4), +60ms: 80ms cubic-bezier(.5,0,.85,.35) → sx 0.1 · spring k420/c15 → rest
  - `c` @ (7.2, 16.6), +120ms: 80ms cubic-bezier(.5,0,.85,.35) → sx 0.1 · spring k420/c15 → rest
  - `d` @ (17, 16.6), +180ms: 80ms cubic-bezier(.5,0,.85,.35) → sx 0.1 · spring k420/c15 → rest
- **Sound**: digital (restrained digital tone) at 70ms, 988Hz, 35ms, gain 0.14, pan 0; digital (restrained digital tone) at 130ms, 1318Hz, 35ms, gain 0.14, pan 0; digital (restrained digital tone) at 190ms, 988Hz, 35ms, gain 0.14, pan 0; digital (restrained digital tone) at 250ms, 1318Hz, 35ms, gain 0.14, pan 0

### `blocks` — Blocks
- **Motion** (743 ms, hover/focus + press): Loose block hops and turns a quarter, then lands back in its slot beside the others.
  - `top` @ (16.8, 7), +0ms: 140ms cubic-bezier(.2,.8,.25,1) → y -1.4, r 40 · 110ms cubic-bezier(.5,0,.85,.35) → r 90 · spring k500/c18 → r 90 (ends on 90° symmetry)
- **Sound**: wood (wood) at 250ms, 440Hz, 50ms, gain 0.3, pan 0

### `braces` — Braces
- **Motion** (693 ms, hover/focus + press): Braces open outward to make room for a block, then close.
  - `l` @ (12, 12), +0ms: 90ms cubic-bezier(.2,.8,.25,1) → x -1.2 · spring k420/c14 → rest
  - `r` @ (12, 12), +0ms: 90ms cubic-bezier(.2,.8,.25,1) → x 1.2 · spring k420/c14 → rest
- **Sound**: click (mechanical switch) at 0ms, 2600Hz, 12ms, gain 0.22, pan -0.1; click (mechanical switch) at 70ms, 2900Hz, 12ms, gain 0.2, pan 0.1

### `brackets` — Brackets
- **Motion** (693 ms, hover/focus + press): Square brackets part and close around their contents.
  - `l` @ (12, 12), +0ms: 90ms cubic-bezier(.2,.8,.25,1) → x -1.2 · spring k420/c14 → rest
  - `r` @ (12, 12), +0ms: 90ms cubic-bezier(.2,.8,.25,1) → x 1.2 · spring k420/c14 → rest
- **Sound**: click (mechanical switch) at 0ms, 2600Hz, 12ms, gain 0.374, pan -0.1; click (mechanical switch) at 70ms, 2900Hz, 12ms, gain 0.34, pan 0.1

### `bug` — Bug
- **Motion** (783 ms, hover/focus + press): Bug scuttles: legs step in alternation as the body wiggles, then it freezes.
  - `legL` @ (7.4, 14), +0ms: 60ms cubic-bezier(.2,.8,.25,1) → r 12 · 60ms cubic-bezier(.2,.8,.25,1) → r -10 · spring k420/c14 → rest
  - `legR` @ (16.6, 14), +60ms: 60ms cubic-bezier(.2,.8,.25,1) → r -12 · 60ms cubic-bezier(.2,.8,.25,1) → r 10 · spring k420/c14 → rest
  - `body` @ (12, 14), +0ms: 80ms cubic-bezier(.2,.8,.25,1) → r -4 · 80ms cubic-bezier(.2,.8,.25,1) → r 4 · spring k380/c14 → rest
- **Sound**: tick (muted metal) at 0ms, 3600Hz, 12ms, gain 0.234, pan 0; tick (muted metal) at 50ms, 3600Hz, 12ms, gain 0.234, pan 0; tick (muted metal) at 100ms, 3600Hz, 12ms, gain 0.234, pan 0; tick (muted metal) at 150ms, 3600Hz, 12ms, gain 0.234, pan 0

### `bug-off` — BugOff
- **Motion** (663 ms, hover/focus + press): Disable slash draws across with a knockout gap; the object settles still. Bug twitches.
  - `legL` @ (7.4, 14), +0ms: 60ms cubic-bezier(.2,.8,.25,1) → r 10 · spring k420/c14 → rest
  - `legR` @ (16.6, 14), +0ms: 60ms cubic-bezier(.2,.8,.25,1) → r -10 · spring k420/c14 → rest
  - `off` @ (12, 12), +0ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: click (mechanical switch) at 350ms, 1500Hz, 12ms, gain 0.164, pan 0; rubber (rubber / soft contact) at 380ms, 120Hz, 70ms, gain 0.117, pan 0

### `cloud` — Cloud
- **Motion** (913 ms, hover/focus + press): Cloud drifts a short way on the breeze and floats back.
  - `cl` @ (12, 14), +0ms: 280ms cubic-bezier(.6,0,.35,1) → x 1.3, y -0.3 · spring k205/c13 → rest
- **Sound**: air (air movement) at 0ms, 500→900Hz, 260ms, gain 0.22, pan -0.05→0.12

### `cloud-check` — CloudCheck
- **Motion** (817 ms, hover/focus + press): Check stroke retracts and draws in with a crisp completion. Cloud bobs gently.
  - `cl` @ (12, 14), +0ms: 160ms cubic-bezier(.6,0,.35,1) → y -0.8 · spring k200/c12 → rest
  - `g` @ (12.3, 14.4), +90ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: glass (glass) at 430ms, 2900Hz, 120ms, gain 0.4, pan 0

### `cloud-cog` — CloudCog
- **Motion** (817 ms, hover/focus + press): Cog turns one tooth with mechanical easing and locks. Cloud bobs gently.
  - `cl` @ (12, 14), +0ms: 160ms cubic-bezier(.6,0,.35,1) → y -0.8 · spring k200/c12 → rest
  - `g` @ (12.3, 14.4), +90ms: 480ms cubic-bezier(.75,0,.2,1) → r 60 (ends on 60° symmetry)
- **Sound**: tick (muted metal) at 510ms, 2200Hz, 40ms, gain 0.161, pan 0; tick (muted metal) at 570ms, 1900Hz, 50ms, gain 0.141, pan 0

### `cloud-download` — CloudDownload
- **Motion** (921 ms, hover/focus + press): Arrow lifts, then travels down and lands with a small impact. Cloud bobs gently.
  - `cl` @ (12, 14), +0ms: 160ms cubic-bezier(.6,0,.35,1) → y -0.8 · spring k233/c13 → rest
  - `g` @ (12.3, 14), +90ms: 100ms cubic-bezier(.5,0,.85,.35) → y -1 · 170ms cubic-bezier(.5,0,.85,.35) → y 1.3 · spring k490/c15.1 → rest
- **Sound**: air (air movement) at 190ms, 1800→600Hz, 160ms, gain 0.21, pan 0; rubber (rubber / soft contact) at 360ms, 180Hz, 70ms, gain 0.245, pan 0

### `cloud-off` — CloudOff
- **Motion** (817 ms, hover/focus + press): Disable slash draws across with a knockout gap; the object settles still. Cloud bobs gently.
  - `cl` @ (12, 14), +0ms: 160ms cubic-bezier(.6,0,.35,1) → y -0.8 · spring k200/c12 → rest
  - `off` @ (12, 12), +0ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: click (mechanical switch) at 350ms, 1500Hz, 12ms, gain 0.162, pan 0; rubber (rubber / soft contact) at 380ms, 120Hz, 70ms, gain 0.116, pan 0

### `cloud-upload` — CloudUpload
- **Motion** (904 ms, hover/focus + press): Arrow dips, then rises with a soft lift and settles. Cloud bobs gently.
  - `cl` @ (12, 14), +0ms: 160ms cubic-bezier(.6,0,.35,1) → y -0.8 · spring k200/c12 → rest
  - `g` @ (12.3, 14), +90ms: 100ms cubic-bezier(.5,0,.85,.35) → y 1 · 170ms cubic-bezier(.2,.8,.25,1) → y -1.4 · spring k300/c15 → rest
- **Sound**: air (air movement) at 190ms, 600→2000Hz, 200ms, gain 0.192, pan 0

### `code` — Code
- **Motion** (693 ms, hover/focus + press): Brackets part outward and snap back, like a keystroke landing between them.
  - `l` @ (12, 12), +0ms: 90ms cubic-bezier(.2,.8,.25,1) → x -1.2 · spring k420/c14 → rest
  - `r` @ (12, 12), +0ms: 90ms cubic-bezier(.2,.8,.25,1) → x 1.2 · spring k420/c14 → rest
- **Sound**: click (mechanical switch) at 0ms, 2600Hz, 12ms, gain 0.22, pan -0.1; click (mechanical switch) at 70ms, 2900Hz, 12ms, gain 0.2, pan 0.1

### `code-xml` — CodeXml (aliases: `code-2`)
- **Motion** (693 ms, hover/focus + press): Closing slash redraws as the tag brackets part and close.
  - `l` @ (12, 12), +0ms: 90ms cubic-bezier(.2,.8,.25,1) → x -1 · spring k420/c14 → rest
  - `r` @ (12, 12), +0ms: 90ms cubic-bezier(.2,.8,.25,1) → x 1 · spring k420/c14 → rest
  - `sl` @ (12, 12), +40ms: 50ms cubic-bezier(.5,0,.85,.35) → draw 0 · 220ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: click (mechanical switch) at 0ms, 2600Hz, 12ms, gain 0.378, pan -0.1; click (mechanical switch) at 70ms, 2900Hz, 12ms, gain 0.344, pan 0.1

### `command` — Command
- **Motion** (636 ms, hover/focus + press): Command key presses down and springs back.
  - `cmd` @ (12, 12), +0ms: 70ms cubic-bezier(.5,0,.85,.35) → s 0.88 · spring k480/c15 → rest
- **Sound**: click (mechanical switch) at 0ms, 2200Hz, 12ms, gain 0.6, pan 0

### `cpu` — Cpu
- **Motion** (799 ms, hover/focus + press): Core pulses twice as the processor ticks over.
  - `core` @ (12, 12), +0ms: 70ms cubic-bezier(.2,.8,.25,1) → s 1.2 · 70ms cubic-bezier(.2,.8,.25,1) → rest · 70ms cubic-bezier(.2,.8,.25,1) → s 1.15 · spring k420/c15 → rest
- **Sound**: digital (restrained digital tone) at 0ms, 1760Hz, 30ms, gain 0.272, pan 0; digital (restrained digital tone) at 140ms, 1760Hz, 30ms, gain 0.226, pan 0

### `database` — Database
- **Motion** (804 ms, hover/focus + press): Top platter lifts and a data layer settles into place.
  - `lid` @ (12, 6), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → y -1.8 · 100ms cubic-bezier(.5,0,.85,.35) → rest · spring k480/c17 → rest
  - `cyl` @ (12, 20.8), +200ms: 60ms cubic-bezier(.5,0,.85,.35) → sy 0.97 · spring k420/c16 → rest
- **Sound**: tick (muted metal) at 220ms, 1700Hz, 50ms, gain 0.204, pan 0; digital (restrained digital tone) at 240ms, 520Hz notes 0,7, 55ms, gain 0.105, pan 0

### `database-backup` — DatabaseBackup
- **Motion** (710 ms, hover/focus + press): Backup arrow turns one full cycle — synced. Top platter lifts once.
  - `lid` @ (12, 6), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → y -1.2 · 90ms cubic-bezier(.5,0,.85,.35) → rest · spring k480/c18 → rest
  - `mod` @ (18, 18), +90ms: 620ms cubic-bezier(.6,0,.35,1) → r 360 (ends on 360° symmetry)
- **Sound**: tick (muted metal) at 200ms, 1700Hz, 40ms, gain 0.25, pan 0; air (air movement) at 210ms, 700→1500Hz, 380ms, gain 0.14, pan 0; tick (muted metal) at 710ms, 2400Hz, 30ms, gain 0.2, pan 0

### `file-code` — FileCode
- **Motion** (825 ms, hover/focus + press): Brackets part and close like a cursor typing between them. Page lifts slightly.
  - `doc` @ (12, 21.2), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → y -0.9 · spring k330/c15 → rest
  - `g` @ (12, 14.6), +90ms: 100ms cubic-bezier(.2,.8,.25,1) → sx 1.25 · spring k380/c13 → rest
- **Sound**: paper (paper) at 60ms, 3200Hz, 80ms, gain 0.22, pan 0; click (mechanical switch) at 190ms, 2600Hz, 12ms, gain 0.25, pan 0; click (mechanical switch) at 260ms, 2900Hz, 12ms, gain 0.2, pan 0

### `folder-git` — FolderGit (aliases: `github`, `gitlab`)
- **Motion** (803 ms, hover/focus + press): Commit node pops on its line. Folder gives a small hop.
  - `fd` @ (12, 19.9), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → y -0.9 · spring k340/c14 → rest
  - `g` @ (12, 13.4), +90ms: 90ms cubic-bezier(.2,.8,.25,1) → s 1.25 · spring k400/c13 → rest
- **Sound**: pop (bubble) at 180ms, 520→780Hz, 50ms, gain 0.347, pan 0

### `git-branch` — GitBranch
- **Motion** (939 ms, hover/focus + press): A branch draws out from the main line and its new commit pops.
  - `br` @ (12, 12), +0ms: 40ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
  - `n` @ (18, 6.6), +280ms: 80ms cubic-bezier(.2,.8,.25,1) → s 1.25 · spring k467/c14 → rest
- **Sound**: pop (bubble) at 360ms, 600→900Hz, 50ms, gain 0.24, pan 0

### `git-commit-horizontal` — GitCommitHorizontal (aliases: `git-commit`)
- **Motion** (813 ms, hover/focus + press): Commit node pops onto the line, which extends out from it both ways.
  - `n` @ (12, 12), +0ms: 80ms cubic-bezier(.5,0,.85,.35) → s 0.6 · spring k420/c12 → rest
  - `ln` @ (12, 12), +60ms: 110ms cubic-bezier(.2,.8,.25,1) → sx 0.6 · spring k380/c14 → rest
- **Sound**: pop (bubble) at 80ms, 520→800Hz, 50ms, gain 0.26, pan 0

### `git-merge` — GitMerge
- **Motion** (939 ms, hover/focus + press): The merge line sweeps from the main branch into the target, which pulses as they join.
  - `mg` @ (12, 12), +0ms: 40ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
  - `n` @ (18, 14), +280ms: 80ms cubic-bezier(.2,.8,.25,1) → s 1.22 · spring k467/c14 → rest
- **Sound**: digital (restrained digital tone) at 360ms, 660Hz notes 0,7, 55ms, gain 0.18, pan 0

### `git-pull-request` — GitPullRequest
- **Motion** (794 ms, hover/focus + press): The request arrow pulls toward the main branch and eases back — changes proposed.
  - `pr` @ (15, 9), +0ms: 130ms cubic-bezier(.2,.8,.25,1) → x -1.4 · spring k320/c13 → rest
  - `n` @ (18, 18.6), +60ms: 80ms cubic-bezier(.2,.8,.25,1) → s 1.15 · spring k400/c13 → rest
- **Sound**: air (air movement) at 0ms, 1600→900Hz, 120ms, gain 0.278, pan 0

### `gpu` — Gpu
- **Motion** (520 ms, hover/focus + press): Cooling fan spins up a third of a turn and locks.
  - `fan` @ (9, 11.5), +0ms: 520ms cubic-bezier(.6,0,.35,1) → r 120 (ends on 120° symmetry)
- **Sound**: engine (motor hum) at 0ms, 140→220Hz, 420ms, gain 0.12, pan 0

### `hammer` — Hammer
- **Motion** (833 ms, hover/focus + press): Hammer draws back and strikes, bouncing slightly off the nail.
  - `hm` @ (5, 20), +0ms: 140ms cubic-bezier(.2,.8,.25,1) → r -18 · 90ms cubic-bezier(.5,0,.85,.35) → r 6 · spring k420/c14 → rest
- **Sound**: wood (wood) at 230ms, 600Hz, 40ms, gain 0.34, pan 0; metal (bell metal) at 230ms, 2200Hz, 60ms, gain 0.14, pan 0

### `hard-drive` — HardDrive
- **Motion** (783 ms, hover/focus + press): Activity LEDs blink twice as the drive spins and the casing hums.
  - `led` @ (6.6, 16.6), +0ms: 60ms cubic-bezier(.2,.8,.25,1) → s 1.6 · 60ms cubic-bezier(.2,.8,.25,1) → rest · 60ms cubic-bezier(.2,.8,.25,1) → s 1.6 · spring k420/c14 → rest
  - `hd` @ (12, 12), +0ms: 50ms cubic-bezier(.2,.8,.25,1) → y 0.25 · 50ms cubic-bezier(.2,.8,.25,1) → rest · spring k500/c18 → rest
- **Sound**: engine (motor hum) at 0ms, 180→200Hz, 260ms, gain 0.184, pan 0; tick (muted metal) at 60ms, 3000Hz, 20ms, gain 0.258, pan 0; tick (muted metal) at 180ms, 3000Hz, 20ms, gain 0.221, pan 0

### `keyboard` — Keyboard
- **Motion** (836 ms, hover/focus + press): Keys are typed in a quick run; each presses and springs back.
  - `k1` @ (6, 9.4), +0ms: 50ms cubic-bezier(.2,.8,.25,1) → s 1.9 · spring k480/c15 → rest
  - `k6` @ (11, 12.2), +55ms: 50ms cubic-bezier(.2,.8,.25,1) → s 1.9 · spring k480/c15 → rest
  - `k3` @ (12.8, 9.4), +110ms: 50ms cubic-bezier(.2,.8,.25,1) → s 1.9 · spring k480/c15 → rest
  - `k8` @ (17.8, 12.2), +165ms: 50ms cubic-bezier(.2,.8,.25,1) → s 1.9 · spring k480/c15 → rest
  - `k5` @ (7.6, 12.2), +220ms: 50ms cubic-bezier(.2,.8,.25,1) → s 1.9 · spring k480/c15 → rest
- **Sound**: click (mechanical switch) at 0ms, 2500Hz, 12ms, gain 0.16, pan 0; click (mechanical switch) at 55ms, 2800Hz, 12ms, gain 0.16, pan 0; click (mechanical switch) at 110ms, 2500Hz, 12ms, gain 0.16, pan 0; click (mechanical switch) at 165ms, 2800Hz, 12ms, gain 0.16, pan 0; click (mechanical switch) at 220ms, 2500Hz, 12ms, gain 0.16, pan 0

### `laptop` — Laptop
- **Motion** (791 ms, hover/focus + press): Lid tips forward on its hinge and opens back up.
  - `lid` @ (12, 14.8), +0ms: 140ms cubic-bezier(.2,.8,.25,1) → sy 0.78 · spring k300/c13 → rest
- **Sound**: click (mechanical switch) at 140ms, 1800Hz, 12ms, gain 0.25, pan 0

### `memory-stick` — MemoryStick
- **Motion** (614 ms, hover/focus + press): Memory module seats into its slot with a firm click.
  - `ram` @ (12, 12), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → y -1.2 · 80ms cubic-bezier(.5,0,.85,.35) → y 0.5 · spring k520/c19 → rest
- **Sound**: click (mechanical switch) at 190ms, 2000Hz, 12ms, gain 0.38, pan 0

### `monitor` — Monitor
- **Motion** (791 ms, hover/focus + press): Display tilts back on its stand and rights itself.
  - `scr` @ (12, 20.4), +0ms: 140ms cubic-bezier(.2,.8,.25,1) → sy 0.95, y -0.3 · spring k300/c13 → rest
- **Sound**: click (mechanical switch) at 0ms, 2000Hz, 12ms, gain 0.25, pan 0; digital (restrained digital tone) at 60ms, 660Hz notes 0,7, 60ms, gain 0.2, pan 0

### `mouse` — Mouse
- **Motion** (693 ms, hover/focus + press): Scroll wheel rolls down a notch and back; the mouse gives a click.
  - `wheel` @ (12, 8.4), +0ms: 90ms cubic-bezier(.2,.8,.25,1) → y 1.2 · spring k420/c14 → rest
  - `ms` @ (12, 12), +140ms: 50ms cubic-bezier(.2,.8,.25,1) → sy 0.96 · spring k500/c18 → rest
- **Sound**: tick (muted metal) at 0ms, 3000Hz, 20ms, gain 0.16, pan 0; tick (muted metal) at 50ms, 3000Hz, 20ms, gain 0.14, pan 0; click (mechanical switch) at 140ms, 2400Hz, 12ms, gain 0.28, pan 0

### `network` — Network
- **Motion** (919 ms, hover/focus + press): Top node sends a signal down the links; both child nodes pulse as it arrives.
  - `top` @ (12, 5.4), +0ms: 80ms cubic-bezier(.2,.8,.25,1) → s 1.2 · spring k467/c14 → rest
  - `links` @ (12, 12), +60ms: 40ms cubic-bezier(.5,0,.85,.35) → draw 0 · 220ms cubic-bezier(.2,.8,.25,1) → rest
  - `a` @ (5.6, 18.6), +260ms: 80ms cubic-bezier(.2,.8,.25,1) → s 1.2 · spring k467/c14 → rest
  - `b` @ (18.4, 18.6), +260ms: 80ms cubic-bezier(.2,.8,.25,1) → s 1.2 · spring k467/c14 → rest
- **Sound**: digital (restrained digital tone) at 0ms, 880Hz, 40ms, gain 0.241, pan 0; digital (restrained digital tone) at 260ms, 1318Hz, 40ms, gain 0.241, pan 0

### `network-off` — NetworkOff
- **Motion** (703 ms, hover/focus + press): Disable slash draws across with a knockout gap; the object settles still. Top node pulses.
  - `top` @ (12, 5.4), +0ms: 80ms cubic-bezier(.2,.8,.25,1) → s 1.15 · spring k400/c13 → rest
  - `off` @ (12, 12), +0ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: click (mechanical switch) at 350ms, 1500Hz, 12ms, gain 0.162, pan 0; rubber (rubber / soft contact) at 380ms, 120Hz, 70ms, gain 0.116, pan 0

### `parentheses` — Parentheses
- **Motion** (693 ms, hover/focus + press): Parentheses part and close like a function being called.
  - `l` @ (12, 12), +0ms: 90ms cubic-bezier(.2,.8,.25,1) → x -1.2 · spring k420/c14 → rest
  - `r` @ (12, 12), +0ms: 90ms cubic-bezier(.2,.8,.25,1) → x 1.2 · spring k420/c14 → rest
- **Sound**: click (mechanical switch) at 0ms, 2600Hz, 12ms, gain 0.22, pan -0.1; click (mechanical switch) at 70ms, 2900Hz, 12ms, gain 0.2, pan 0.1

### `server` — Server
- **Motion** (692 ms, hover/focus + press): Top rack unit slides out like a drawer and glides back in.
  - `unit` @ (12, 7), +0ms: 150ms cubic-bezier(.2,.8,.25,1) → x 1.6 · 120ms cubic-bezier(.5,0,.85,.35) → rest · spring k520/c20 → rest
- **Sound**: air (air movement) at 0ms, 1200→2200Hz, 120ms, gain 0.18, pan 0; click (mechanical switch) at 270ms, 1800Hz, 12ms, gain 0.35, pan 0

### `server-cog` — ServerCog
- **Motion** (598 ms, hover/focus + press): Cog turns one tooth with mechanical easing and locks. Top unit slides a little.
  - `unit` @ (12, 7), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → x 1 · spring k400/c17 → rest
  - `mod` @ (18, 18), +90ms: 480ms cubic-bezier(.75,0,.2,1) → r 60 (ends on 60° symmetry)
- **Sound**: tick (muted metal) at 510ms, 2200Hz, 40ms, gain 0.161, pan 0; tick (muted metal) at 570ms, 1900Hz, 50ms, gain 0.141, pan 0

### `server-crash` — ServerCrash
- **Motion** (713 ms, hover/focus + press): Bolt drops a short distance with a sharp, quick settle. Top unit slides a little.
  - `unit` @ (12, 7), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → x 1 · spring k400/c17 → rest
  - `mod` @ (18, 18), +90ms: 80ms cubic-bezier(.2,.8,.25,1) → y -1.4, s 0.9 · spring k520/c16 → rest
- **Sound**: spark (electric) at 200ms, 4200Hz, 70ms, gain 0.35, pan 0

### `server-off` — ServerOff
- **Motion** (598 ms, hover/focus + press): Disable slash draws across with a knockout gap; the object settles still. Top unit slides a little.
  - `unit` @ (12, 7), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → x 1 · spring k400/c17 → rest
  - `off` @ (12, 12), +0ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: click (mechanical switch) at 350ms, 1500Hz, 12ms, gain 0.166, pan 0; rubber (rubber / soft contact) at 380ms, 120Hz, 70ms, gain 0.118, pan 0

### `smartphone` — Smartphone
- **Motion** (588 ms, hover/focus + press): Phone buzzes: a short, small sideways vibration, then still.
  - `ph` @ (12, 12), +0ms: 40ms cubic-bezier(.2,.8,.25,1) → x -0.5 · 40ms cubic-bezier(.2,.8,.25,1) → x 0.5 · 40ms cubic-bezier(.2,.8,.25,1) → x -0.5 · 40ms cubic-bezier(.2,.8,.25,1) → x 0.4 · spring k500/c20 → rest
- **Sound**: engine (motor hum) at 0ms, 120→110Hz, 170ms, gain 0.283, pan 0

### `square-terminal` — SquareTerminal (aliases: `terminal-square`)
- **Motion** (766 ms, hover/focus + press): Prompt nudges and the cursor types forward, then returns.
  - `pr` @ (8.6, 12), +0ms: 90ms cubic-bezier(.2,.8,.25,1) → x 0.8 · spring k420/c14 → rest
  - `cur` @ (12.6, 15), +60ms: 120ms cubic-bezier(.2,.8,.25,1) → sx 1.5 · spring k360/c15 → rest
- **Sound**: click (mechanical switch) at 0ms, 2600Hz, 12ms, gain 0.391, pan 0; click (mechanical switch) at 90ms, 2800Hz, 12ms, gain 0.32, pan 0

### `tablet` — Tablet
- **Motion** (729 ms, hover/focus + press): Tablet tilts in the hand and settles upright.
  - `tab` @ (12, 12), +0ms: 140ms cubic-bezier(.2,.8,.25,1) → r -8 · spring k260/c13 → rest
- **Sound**: tick (muted metal) at 140ms, 2000Hz, 30ms, gain 0.18, pan 0

### `terminal` — Terminal
- **Motion** (693 ms, hover/focus + press): Prompt nudges forward and the cursor blinks once, ready for input.
  - `pr` @ (7, 12), +0ms: 90ms cubic-bezier(.2,.8,.25,1) → x 1 · spring k420/c14 → rest
  - `cur` @ (16, 18.6), +60ms: 110ms cubic-bezier(.6,0,.35,1) → o 0.1 · 70ms linear → o 0.1 · 140ms cubic-bezier(.6,0,.35,1) → rest
- **Sound**: click (mechanical switch) at 0ms, 2600Hz, 12ms, gain 0.6, pan 0

### `webhook` — Webhook
- **Motion** (923 ms, hover/focus + press): An event fires: the signal travels around the loop and each endpoint pulses in turn.
  - `n1` @ (12, 5.4), +0ms: 80ms cubic-bezier(.2,.8,.25,1) → s 1.25 · spring k400/c13 → rest
  - `n3` @ (18.4, 17.8), +110ms: 80ms cubic-bezier(.2,.8,.25,1) → s 1.25 · spring k400/c13 → rest
  - `n2` @ (5.6, 17.8), +220ms: 80ms cubic-bezier(.2,.8,.25,1) → s 1.25 · spring k400/c13 → rest
- **Sound**: digital (restrained digital tone) at 0ms, 988Hz, 40ms, gain 0.241, pan 0; digital (restrained digital tone) at 110ms, 1175Hz, 40ms, gain 0.241, pan 0; digital (restrained digital tone) at 220ms, 1318Hz, 40ms, gain 0.241, pan 0

### `workflow` — Workflow
- **Motion** (918 ms, hover/focus + press): First step pulses, the connector draws to the next step, which pops on arrival.
  - `a` @ (6.9, 6.9), +0ms: 80ms cubic-bezier(.2,.8,.25,1) → s 1.12 · spring k544/c15.2 → rest
  - `ln` @ (10, 15), +80ms: 40ms cubic-bezier(.5,0,.85,.35) → draw 0 · 220ms cubic-bezier(.2,.8,.25,1) → rest
  - `b` @ (17.1, 17.1), +300ms: 80ms cubic-bezier(.2,.8,.25,1) → s 1.15 · spring k544/c15.2 → rest
- **Sound**: pop (bubble) at 0ms, 500→700Hz, 40ms, gain 0.34, pan 0; pop (bubble) at 300ms, 700→980Hz, 40ms, gain 0.374, pan 0

### `wrench` — Wrench
- **Motion** (863 ms, hover/focus + press): Wrench turns a bolt a short way, ratchets back, and settles.
  - `wr` @ (17, 8), +0ms: 150ms cubic-bezier(.2,.8,.25,1) → r -22 · 90ms cubic-bezier(.2,.8,.25,1) → r -18 · spring k320/c14 → rest
- **Sound**: tick (muted metal) at 150ms, 1700Hz, 40ms, gain 0.3, pan 0; metal (bell metal) at 150ms, 900Hz, 90ms, gain 0.12, pan 0

## 17. AI & automation websites

### `activity` — Activity
- **Motion** (510 ms, hover/focus + press): Pulse trace sweeps across from right to left like a monitor.
  - `ln` @ (12, 12), +0ms: 50ms cubic-bezier(.5,0,.85,.35) → draw 0 · 460ms cubic-bezier(.6,0,.35,1) → rest
- **Sound**: digital (restrained digital tone) at 230ms, 1320Hz, 60ms, gain 0.2, pan 0

### `atom` — Atom
- **Motion** (703 ms, hover/focus + press): Electron orbits turn 60° together and lock on their symmetry; the nucleus pulses.
  - `orbits` @ (12, 12), +0ms: 620ms cubic-bezier(.6,0,.35,1) → r 60 (ends on 60° symmetry)
  - `nuc` @ (12, 12), +0ms: 80ms cubic-bezier(.2,.8,.25,1) → s 1.5 · spring k400/c13 → rest
- **Sound**: digital (restrained digital tone) at 0ms, 1568Hz notes 0,7,12, 45ms, gain 0.12, pan 0

### `audio-lines` — AudioLines
- **Motion** (935 ms, hover/focus + press): Waveform bars rise and fall in a short travelling wave, as if voice is detected.
  - `b0` @ (4, 12), +0ms: 90ms cubic-bezier(.2,.8,.25,1) → sy 1.3 · spring k443/c13 → rest
  - `b1` @ (8, 12), +45ms: 90ms cubic-bezier(.2,.8,.25,1) → sy 0.55 · spring k443/c13 → rest
  - `b2` @ (12, 12), +90ms: 90ms cubic-bezier(.2,.8,.25,1) → sy 1.3 · spring k443/c13 → rest
  - `b3` @ (16, 12), +135ms: 90ms cubic-bezier(.2,.8,.25,1) → sy 0.55 · spring k443/c13 → rest
  - `b4` @ (20, 12), +180ms: 90ms cubic-bezier(.2,.8,.25,1) → sy 1.3 · spring k443/c13 → rest
- **Sound**: pluck (plucked string) at 0ms, 220Hz, 140ms, gain 0.16, pan 0; pluck (plucked string) at 90ms, 330Hz, 140ms, gain 0.14, pan 0

### `bot` — Bot
- **Motion** (898 ms, hover/focus + press): Bot blinks both eyes and its antenna gives a small responsive twitch — no random bobbing.
  - `eyes` @ (12, 13.6), +0ms: 80ms cubic-bezier(.5,0,.85,.35) → sy 0.1 · spring k460/c18 → rest
  - `ant` @ (12, 8), +80ms: 90ms cubic-bezier(.2,.8,.25,1) → r 14 · spring k432/c12 → rest
- **Sound**: digital (restrained digital tone) at 0ms, 1046Hz notes 0,7,12, 45ms, gain 0.16, pan 0

### `brain` — Brain
- **Motion** (835 ms, hover/focus + press): The two hemispheres pulse in alternation — a thought passing across.
  - `l` @ (12, 12), +0ms: 90ms cubic-bezier(.2,.8,.25,1) → s 1.06 · spring k380/c13 → rest
  - `r` @ (12, 12), +110ms: 90ms cubic-bezier(.2,.8,.25,1) → s 1.06 · spring k380/c13 → rest
- **Sound**: digital (restrained digital tone) at 0ms, 660Hz, 50ms, gain 0.251, pan -0.1; digital (restrained digital tone) at 110ms, 880Hz, 50ms, gain 0.251, pan 0.1

### `brain-circuit` — BrainCircuit
- **Motion** (725 ms, hover/focus + press): Thought becomes signal: the circuit traces draw out from the hemisphere to their pads.
  - `l` @ (12, 12), +0ms: 90ms cubic-bezier(.2,.8,.25,1) → s 1.05 · spring k380/c13 → rest
  - `trace` @ (16, 12), +60ms: 50ms cubic-bezier(.5,0,.85,.35) → draw 0 · 320ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: digital (restrained digital tone) at 60ms, 880Hz notes 0,4,7, 45ms, gain 0.14, pan 0

### `chart-line` — ChartLine
- **Motion** (530 ms, hover/focus + press): Line draws along its path from first to last data point.
  - `ln` @ (12, 12), +0ms: 50ms cubic-bezier(.5,0,.85,.35) → draw 0 · 480ms cubic-bezier(.6,0,.35,1) → rest
- **Sound**: digital (restrained digital tone) at 470ms, 880Hz notes 0,4,7, 50ms, gain 0.16, pan 0

### `chart-network` — ChartNetwork (aliases: `nodes`)
- **Motion** (823 ms, hover/focus + press): Nodes appear and the connections between them draw in.
  - `n1` @ (8.4, 14.6), +0ms: 80ms cubic-bezier(.2,.8,.25,1) → s 0.4 · spring k420/c14 → rest
  - `n2` @ (14.2, 8.6), +70ms: 80ms cubic-bezier(.2,.8,.25,1) → s 0.4 · spring k420/c14 → rest
  - `n3` @ (18.4, 15.6), +140ms: 80ms cubic-bezier(.2,.8,.25,1) → s 0.4 · spring k420/c14 → rest
  - `edges` @ (12, 12), +120ms: 50ms cubic-bezier(.5,0,.85,.35) → draw 0 · 280ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: pop (bubble) at 0ms, 600→800Hz, 30ms, gain 0.305, pan 0; pop (bubble) at 70ms, 700→930Hz, 30ms, gain 0.305, pan 0; pop (bubble) at 140ms, 800→1060Hz, 30ms, gain 0.305, pan 0

### `code` — Code
- **Motion** (693 ms, hover/focus + press): Brackets part outward and snap back, like a keystroke landing between them.
  - `l` @ (12, 12), +0ms: 90ms cubic-bezier(.2,.8,.25,1) → x -1.2 · spring k420/c14 → rest
  - `r` @ (12, 12), +0ms: 90ms cubic-bezier(.2,.8,.25,1) → x 1.2 · spring k420/c14 → rest
- **Sound**: click (mechanical switch) at 0ms, 2600Hz, 12ms, gain 0.22, pan -0.1; click (mechanical switch) at 70ms, 2900Hz, 12ms, gain 0.2, pan 0.1

### `cpu` — Cpu
- **Motion** (799 ms, hover/focus + press): Core pulses twice as the processor ticks over.
  - `core` @ (12, 12), +0ms: 70ms cubic-bezier(.2,.8,.25,1) → s 1.2 · 70ms cubic-bezier(.2,.8,.25,1) → rest · 70ms cubic-bezier(.2,.8,.25,1) → s 1.15 · spring k420/c15 → rest
- **Sound**: digital (restrained digital tone) at 0ms, 1760Hz, 30ms, gain 0.272, pan 0; digital (restrained digital tone) at 140ms, 1760Hz, 30ms, gain 0.226, pan 0

### `database` — Database
- **Motion** (804 ms, hover/focus + press): Top platter lifts and a data layer settles into place.
  - `lid` @ (12, 6), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → y -1.8 · 100ms cubic-bezier(.5,0,.85,.35) → rest · spring k480/c17 → rest
  - `cyl` @ (12, 20.8), +200ms: 60ms cubic-bezier(.5,0,.85,.35) → sy 0.97 · spring k420/c16 → rest
- **Sound**: tick (muted metal) at 220ms, 1700Hz, 50ms, gain 0.204, pan 0; digital (restrained digital tone) at 240ms, 520Hz notes 0,7, 55ms, gain 0.105, pan 0

### `image` — Image
- **Motion** (923 ms, hover/focus + press): Sun rises over the hills inside the frame and settles in place.
  - `sun` @ (9, 8.8), +0ms: 110ms cubic-bezier(.5,0,.85,.35) → y 1.6 · 220ms cubic-bezier(.2,.8,.25,1) → y -0.7 · spring k240/c14 → rest
- **Sound**: glass (glass) at 290ms, 2400Hz, 160ms, gain 0.24, pan 0

### `image-plus` — ImagePlus
- **Motion** (771 ms, hover/focus + press): Plus redraws vertical then horizontal stroke, settling with a soft pop. Sun bobs in the frame.
  - `sun` @ (9, 8.8), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → y -1 · spring k300/c13 → rest
  - `mod` @ (18, 18), +90ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: pop (bubble) at 410ms, 560→980Hz, 60ms, gain 0.4, pan 0

### `image-sparkles` — ImageSparkles
- **Motion** (850 ms, hover/focus + press): Sparkle twinkles: a quick quarter-turn glint. Sun bobs in the frame.
  - `sun` @ (9, 8.8), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → y -1 · spring k300/c13 → rest
  - `mod` @ (18, 18), +90ms: 180ms cubic-bezier(.2,.8,.25,1) → r 45, s 1.25 · spring k260/c14 → r 90 (ends on 90° symmetry)
- **Sound**: glass (glass) at 270ms, 4200Hz, 180ms, gain 0.25, pan 0

### `lightbulb` — Lightbulb
- **Motion** (849 ms, hover/focus + press): An idea lands: the bulb gives a bright little lift and its filament springs up.
  - `bulb` @ (12, 20), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → s 1.08, y -0.6 · spring k320/c12 → rest
  - `fil` @ (12, 11), +40ms: 90ms cubic-bezier(.2,.8,.25,1) → sy 1.5 · spring k380/c12 → rest
- **Sound**: glass (glass) at 110ms, 2640Hz, 220ms, gain 0.26, pan 0

### `lightbulb-off` — LightbulbOff
- **Motion** (720 ms, hover/focus + press): Disable slash draws across with a knockout gap; the object settles still. Bulb dims and settles.
  - `bulb` @ (12, 20), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → s 0.95 · spring k340/c14 → rest
  - `off` @ (12, 12), +0ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: click (mechanical switch) at 350ms, 1500Hz, 12ms, gain 0.162, pan 0; rubber (rubber / soft contact) at 380ms, 120Hz, 70ms, gain 0.116, pan 0

### `message-circle` — MessageCircle
- **Motion** (820 ms, hover/focus + press): Speech bubble pops up from its tail and settles.
  - `mb` @ (4.2, 20.2), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → s 1.07 · spring k393/c12 → rest
- **Sound**: pop (bubble) at 70ms, 420→760Hz, 70ms, gain 0.34, pan 0

### `messages-square` — MessagesSquare
- **Motion** (912 ms, hover/focus + press): Front message pops, then the reply behind it answers with its own pop — a conversation.
  - `front` @ (3.6, 20.6), +0ms: 100ms cubic-bezier(.2,.8,.25,1) → s 1.08 · spring k340/c12 → rest
  - `back` @ (19, 13), +140ms: 100ms cubic-bezier(.2,.8,.25,1) → x 0.6, y -0.6 · spring k340/c12 → rest
- **Sound**: pop (bubble) at 100ms, 460→760Hz, 60ms, gain 0.28, pan -0.1; pop (bubble) at 240ms, 640→980Hz, 60ms, gain 0.24, pan 0.12

### `mic` — Mic
- **Motion** (773 ms, hover/focus + press): Capsule bobs as it picks up a voice; the stand stays put.
  - `cap` @ (12, 14), +0ms: 80ms cubic-bezier(.2,.8,.25,1) → y -0.9 · 80ms cubic-bezier(.2,.8,.25,1) → y 0.4 · spring k400/c14 → rest
- **Sound**: pop (bubble) at 0ms, 300→420Hz, 60ms, gain 0.6, pan 0

### `network` — Network
- **Motion** (919 ms, hover/focus + press): Top node sends a signal down the links; both child nodes pulse as it arrives.
  - `top` @ (12, 5.4), +0ms: 80ms cubic-bezier(.2,.8,.25,1) → s 1.2 · spring k467/c14 → rest
  - `links` @ (12, 12), +60ms: 40ms cubic-bezier(.5,0,.85,.35) → draw 0 · 220ms cubic-bezier(.2,.8,.25,1) → rest
  - `a` @ (5.6, 18.6), +260ms: 80ms cubic-bezier(.2,.8,.25,1) → s 1.2 · spring k467/c14 → rest
  - `b` @ (18.4, 18.6), +260ms: 80ms cubic-bezier(.2,.8,.25,1) → s 1.2 · spring k467/c14 → rest
- **Sound**: digital (restrained digital tone) at 0ms, 880Hz, 40ms, gain 0.241, pan 0; digital (restrained digital tone) at 260ms, 1318Hz, 40ms, gain 0.241, pan 0

### `notebook-pen` — NotebookPen
- **Motion** (752 ms, hover/focus + press): Pen writes a short note on the notebook page and lifts.
  - `pen` @ (14, 14), +0ms: 80ms cubic-bezier(.2,.8,.25,1) → x -0.8, y 0.6 · 80ms cubic-bezier(.2,.8,.25,1) → x 0.4 · 80ms cubic-bezier(.2,.8,.25,1) → x -0.5, y 0.5 · spring k320/c17 → rest
- **Sound**: scratch (pen on paper) at 40ms, 4600Hz, 230ms, gain 0.3, pan 0

### `orbit` — Orbit
- **Motion** (700 ms, hover/focus + press): The two moons travel half an orbit around the core and lock in symmetric position.
  - `moons` @ (12, 12), +0ms: 700ms cubic-bezier(.6,0,.35,1) → r 180 (ends on 180° symmetry)
- **Sound**: air (air movement) at 0ms, 400→900Hz, 520ms, gain 0.188, pan -0.12→0.12

### `rocket` — Rocket
- **Motion** (945 ms, hover/focus + press): Rocket launches up along its heading as the exhaust flares, then eases back to the pad.
  - `rk` @ (12, 12), +0ms: 90ms cubic-bezier(.5,0,.85,.35) → x -0.4, y 0.4 · 220ms cubic-bezier(.2,.8,.25,1) → x 1.6, y -1.6 · spring k200/c13 → rest
  - `flame` @ (6, 18), +60ms: 90ms cubic-bezier(.2,.8,.25,1) → s 1.4 · spring k357/c12 → rest
- **Sound**: air (air movement) at 60ms, 300→1600Hz, 300ms, gain 0.153, pan -0.05→0.15; engine (motor hum) at 0ms, 60→120Hz, 260ms, gain 0.082, pan 0

### `scan` — Scan
- **Motion** (875 ms, hover/focus + press): Viewfinder corners lock on one after another, clockwise, then relax.
  - `c0` @ (12, 12), +0ms: 130ms cubic-bezier(.2,.8,.25,1) → x 0.8, y 0.8 · spring k340/c14 → rest
  - `c1` @ (12, 12), +45ms: 130ms cubic-bezier(.2,.8,.25,1) → x -0.8, y 0.8 · spring k340/c14 → rest
  - `c2` @ (12, 12), +90ms: 130ms cubic-bezier(.2,.8,.25,1) → x -0.8, y -0.8 · spring k340/c14 → rest
  - `c3` @ (12, 12), +135ms: 130ms cubic-bezier(.2,.8,.25,1) → x 0.8, y -0.8 · spring k340/c14 → rest
- **Sound**: air (air movement) at 0ms, 1800→700Hz, 140ms, gain 0.18, pan 0; tick (muted metal) at 130ms, 2000Hz, 35ms, gain 0.2, pan 0

### `scan-search` — ScanSearch
- **Motion** (939 ms, hover/focus + press): Viewfinder locks on while the lens inside makes a scanning loop.
  - `vf` @ (12, 12), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → s 0.9 · spring k443/c15.1 → rest
  - `g` @ (12, 12), +90ms: 150ms cubic-bezier(.6,0,.35,1) → x -0.9, y -0.5 · 170ms cubic-bezier(.6,0,.35,1) → x 0.8, y 0.3 · spring k303/c16.2 → rest
- **Sound**: glass (glass) at 410ms, 3400Hz, 60ms, gain 0.401, pan 0

### `settings-2` — Settings2
- **Motion** (702 ms, hover/focus + press): Both toggle knobs slide inward along their rails like switches being adjusted, then snap back.
  - `k1` @ (16.8, 7.5), +0ms: 140ms cubic-bezier(.2,.8,.25,1) → x -2.6 · spring k380/c16 → rest
  - `k2` @ (7.2, 16.5), +70ms: 140ms cubic-bezier(.2,.8,.25,1) → x 2.6 · spring k380/c16 → rest
- **Sound**: click (mechanical switch) at 140ms, 2200Hz, 12ms, gain 0.25, pan 0.1; click (mechanical switch) at 210ms, 2600Hz, 12ms, gain 0.25, pan -0.1

### `sliders-horizontal` — SlidersHorizontal
- **Motion** (850 ms, hover/focus + press): Each slider knob slides along its track to a new value and springs back, staggered top to bottom.
  - `k1` @ (15, 6.5), +0ms: 150ms cubic-bezier(.2,.8,.25,1) → x -3 · spring k260/c14 → rest
  - `k2` @ (8, 12), +60ms: 150ms cubic-bezier(.2,.8,.25,1) → x 3 · spring k260/c14 → rest
  - `k3` @ (13, 17.5), +120ms: 150ms cubic-bezier(.2,.8,.25,1) → x -2.4 · spring k260/c14 → rest
- **Sound**: tick (muted metal) at 150ms, 2100Hz, 35ms, gain 0.2, pan 0; tick (muted metal) at 210ms, 2500Hz, 35ms, gain 0.2, pan 0; tick (muted metal) at 270ms, 2900Hz, 35ms, gain 0.2, pan 0

### `sparkles` — Sparkles
- **Motion** (916 ms, hover/focus + press): Big sparkle glints a quarter-turn; the small one and the plus twinkle after it.
  - `big` @ (10, 13), +0ms: 180ms cubic-bezier(.2,.8,.25,1) → r 45, s 1.12 · spring k354/c16.3 → r 90 (ends on 90° symmetry)
  - `sm` @ (18.6, 5.4), +120ms: 90ms cubic-bezier(.2,.8,.25,1) → s 1.5 · spring k544/c14 → rest
  - `dot` @ (19, 18.6), +190ms: 80ms cubic-bezier(.2,.8,.25,1) → s 1.5 · spring k544/c14 → rest
- **Sound**: glass (glass) at 0ms, 3400Hz, 160ms, gain 0.292, pan 0; glass (glass) at 210ms, 4600Hz, 110ms, gain 0.234, pan 0; glass (glass) at 270ms, 5400Hz, 90ms, gain 0.175, pan 0

### `terminal` — Terminal
- **Motion** (693 ms, hover/focus + press): Prompt nudges forward and the cursor blinks once, ready for input.
  - `pr` @ (7, 12), +0ms: 90ms cubic-bezier(.2,.8,.25,1) → x 1 · spring k420/c14 → rest
  - `cur` @ (16, 18.6), +60ms: 110ms cubic-bezier(.6,0,.35,1) → o 0.1 · 70ms linear → o 0.1 · 140ms cubic-bezier(.6,0,.35,1) → rest
- **Sound**: click (mechanical switch) at 0ms, 2600Hz, 12ms, gain 0.6, pan 0

### `video` — Video (aliases: `video-call`)
- **Motion** (778 ms, hover/focus + press): Lens hood pushes forward as recording starts and settles back.
  - `lens` @ (15.2, 12), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → x 1.2, sy 1.1 · spring k340/c13 → rest
  - `cam` @ (9, 12), +40ms: 90ms cubic-bezier(.2,.8,.25,1) → x -0.4 · spring k400/c15 → rest
- **Sound**: click (mechanical switch) at 0ms, 2000Hz, 12ms, gain 0.546, pan 0; digital (restrained digital tone) at 50ms, 880Hz, 70ms, gain 0.291, pan 0

### `wand` — Wand
- **Motion** (888 ms, hover/focus + press): Wand flicks from the wrist and a small burst of rays flares at its tip.
  - `w` @ (3.6, 20.4), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → r -10 · spring k320/c12 → rest
  - `rays` @ (17.8, 6.2), +90ms: 80ms cubic-bezier(.5,0,.85,.35) → s 0.4 · spring k452/c12 → rest
- **Sound**: air (air movement) at 0ms, 1400→3000Hz, 90ms, gain 0.16, pan 0; glass (glass) at 170ms, 4200Hz, 160ms, gain 0.2, pan 0

### `wand-sparkles` — WandSparkles
- **Motion** (889 ms, hover/focus + press): Wand flicks; sparkles twinkle on either side in turn.
  - `w` @ (3.4, 20.6), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → r -8 · spring k320/c12 → rest
  - `s1` @ (6.6, 5.6), +80ms: 140ms cubic-bezier(.2,.8,.25,1) → r 45, s 1.3 · spring k260/c13 → r 90 (ends on 90° symmetry)
  - `s2` @ (19.2, 15.6), +160ms: 140ms cubic-bezier(.2,.8,.25,1) → r 45, s 1.3 · spring k260/c13 → r 90 (ends on 90° symmetry)
- **Sound**: air (air movement) at 0ms, 1400→3000Hz, 90ms, gain 0.14, pan 0; glass (glass) at 220ms, 4000Hz, 130ms, gain 0.18, pan 0; glass (glass) at 300ms, 5000Hz, 110ms, gain 0.15, pan 0

### `workflow` — Workflow
- **Motion** (918 ms, hover/focus + press): First step pulses, the connector draws to the next step, which pops on arrival.
  - `a` @ (6.9, 6.9), +0ms: 80ms cubic-bezier(.2,.8,.25,1) → s 1.12 · spring k544/c15.2 → rest
  - `ln` @ (10, 15), +80ms: 40ms cubic-bezier(.5,0,.85,.35) → draw 0 · 220ms cubic-bezier(.2,.8,.25,1) → rest
  - `b` @ (17.1, 17.1), +300ms: 80ms cubic-bezier(.2,.8,.25,1) → s 1.15 · spring k544/c15.2 → rest
- **Sound**: pop (bubble) at 0ms, 500→700Hz, 40ms, gain 0.34, pan 0; pop (bubble) at 300ms, 700→980Hz, 40ms, gain 0.374, pan 0

### `zap` — Zap
- **Motion** (598 ms, hover/focus + press): Bolt strikes: a quick drop with a sharp scale snap, then it settles — no flashing.
  - `z` @ (12, 12), +0ms: 70ms cubic-bezier(.2,.8,.25,1) → y -1.4, s 0.9 · spring k560/c16 → rest
- **Sound**: spark (electric) at 0ms, 4200Hz, 80ms, gain 0.6, pan 0

### `zap-off` — ZapOff
- **Motion** (606 ms, hover/focus + press): Disable slash draws across with a knockout gap; the object settles still. Bolt twitches.
  - `z` @ (12, 12), +0ms: 70ms cubic-bezier(.2,.8,.25,1) → s 0.92 · spring k540/c16 → rest
  - `off` @ (12, 12), +0ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: click (mechanical switch) at 350ms, 1500Hz, 12ms, gain 0.162, pan 0; rubber (rubber / soft contact) at 380ms, 120Hz, 70ms, gain 0.116, pan 0

## 18. Photography, video & creative websites

### `aperture` — Aperture
- **Motion** (380 ms, hover/focus + press): Iris blades rotate closed a step and open again, locking on their six-fold symmetry.
  - `blades` @ (12, 12), +0ms: 160ms cubic-bezier(.5,0,.85,.35) → r 30, s 0.85 · 220ms cubic-bezier(.2,.8,.25,1) → r 60 (ends on 60° symmetry)
- **Sound**: click (mechanical switch) at 0ms, 2400Hz, 12ms, gain 0.439, pan 0; click (mechanical switch) at 160ms, 2000Hz, 12ms, gain 0.38, pan 0

### `audio-lines` — AudioLines
- **Motion** (935 ms, hover/focus + press): Waveform bars rise and fall in a short travelling wave, as if voice is detected.
  - `b0` @ (4, 12), +0ms: 90ms cubic-bezier(.2,.8,.25,1) → sy 1.3 · spring k443/c13 → rest
  - `b1` @ (8, 12), +45ms: 90ms cubic-bezier(.2,.8,.25,1) → sy 0.55 · spring k443/c13 → rest
  - `b2` @ (12, 12), +90ms: 90ms cubic-bezier(.2,.8,.25,1) → sy 1.3 · spring k443/c13 → rest
  - `b3` @ (16, 12), +135ms: 90ms cubic-bezier(.2,.8,.25,1) → sy 0.55 · spring k443/c13 → rest
  - `b4` @ (20, 12), +180ms: 90ms cubic-bezier(.2,.8,.25,1) → sy 1.3 · spring k443/c13 → rest
- **Sound**: pluck (plucked string) at 0ms, 220Hz, 140ms, gain 0.16, pan 0; pluck (plucked string) at 90ms, 330Hz, 140ms, gain 0.14, pan 0

### `brush` — Brush
- **Motion** (807 ms, hover/focus + press): Broad brush presses into a stroke — bristles flex — and lifts back.
  - `h` @ (20, 4), +0ms: 130ms cubic-bezier(.2,.8,.25,1) → r -8 · spring k260/c13 → rest
  - `head` @ (12.5, 11.5), +60ms: 100ms cubic-bezier(.2,.8,.25,1) → s 0.92 · spring k360/c13 → rest
- **Sound**: scratch (pen on paper) at 0ms, 2200Hz, 200ms, gain 0.49, pan 0

### `camera` — Camera
- **Motion** (675 ms, hover/focus + press): Shutter fires: the aperture snaps closed and reopens; the body stays stable.
  - `lens` @ (12, 13.2), +0ms: 60ms cubic-bezier(.5,0,.85,.35) → s 0.45 · 40ms linear → s 0.45 · spring k460/c15 → rest
- **Sound**: click (mechanical switch) at 0ms, 2600Hz, 12ms, gain 0.4, pan 0; click (mechanical switch) at 100ms, 2000Hz, 12ms, gain 0.32, pan 0

### `camera-off` — CameraOff
- **Motion** (635 ms, hover/focus + press): Disable slash draws across with a knockout gap; the object settles still. Shutter blinks.
  - `lens` @ (12, 13.2), +0ms: 60ms cubic-bezier(.5,0,.85,.35) → s 0.6 · spring k460/c15 → rest
  - `off` @ (12, 12), +0ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: click (mechanical switch) at 350ms, 1500Hz, 12ms, gain 0.166, pan 0; rubber (rubber / soft contact) at 380ms, 120Hz, 70ms, gain 0.118, pan 0

### `circle-pause` — CirclePause
- **Motion** (701 ms, hover/focus + press): Pause bars part slightly and settle back — playback holds.
  - `l` @ (10, 12), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → x -0.9 · spring k400/c15 → rest
  - `r` @ (14, 12), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → x 0.9 · spring k400/c15 → rest
- **Sound**: click (mechanical switch) at 0ms, 1900Hz, 12ms, gain 0.6, pan 0

### `circle-play` — CirclePlay
- **Motion** (757 ms, hover/focus + press): Play triangle nudges forward inside the disc and settles — playback begins.
  - `tri` @ (12, 12), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → x 1.2 · spring k360/c13 → rest
- **Sound**: click (mechanical switch) at 0ms, 2400Hz, 12ms, gain 0.3, pan 0; digital (restrained digital tone) at 40ms, 660Hz notes 0,7, 60ms, gain 0.16, pan 0

### `clapperboard` — Clapperboard
- **Motion** (664 ms, hover/focus + press): Clapper arm lifts on its hinge and snaps shut — action!
  - `arm` @ (3.2, 9.4), +0ms: 150ms cubic-bezier(.2,.8,.25,1) → r -16 · 50ms linear → r -16 · 80ms cubic-bezier(.5,0,.85,.35) → rest · spring k600/c24 → rest
- **Sound**: wood (wood) at 280ms, 1100Hz, 30ms, gain 0.45, pan 0; click (mechanical switch) at 280ms, 3000Hz, 12ms, gain 0.25, pan 0

### `crop` — Crop (aliases: `image-crop`)
- **Motion** (711 ms, hover/focus + press): Crop guides tighten toward each other and relax back to the frame.
  - `a` @ (10, 12), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → x 1, y -1 · spring k400/c15 → rest
  - `b` @ (14, 12), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → x -1, y 1 · spring k400/c15 → rest
- **Sound**: click (mechanical switch) at 120ms, 2200Hz, 12ms, gain 0.26, pan 0

### `eighth-note` — EighthNote (aliases: `music-2`)
- **Motion** (793 ms, hover/focus + press): Note bobs on the beat — a small hop and tilt — and lands.
  - `note` @ (9, 18), +0ms: 100ms cubic-bezier(.2,.8,.25,1) → y -1.4, r -6 · 90ms cubic-bezier(.5,0,.85,.35) → rest · spring k420/c14 → rest
- **Sound**: pluck (plucked string) at 0ms, 523Hz, 220ms, gain 0.26, pan 0

### `eighth-notes` — EighthNotes (aliases: `music`)
- **Motion** (821 ms, hover/focus + press): The two notes bounce in alternation like a short melody.
  - `n1` @ (6.6, 18), +0ms: 90ms cubic-bezier(.2,.8,.25,1) → y -1.2 · spring k420/c13 → rest
  - `n2` @ (17.4, 16), +120ms: 90ms cubic-bezier(.2,.8,.25,1) → y -1.2 · spring k420/c13 → rest
  - `beam` @ (14.6, 6), +0ms: 90ms cubic-bezier(.2,.8,.25,1) → r -4 · 110ms cubic-bezier(.2,.8,.25,1) → r 4 · spring k380/c14 → rest
- **Sound**: pluck (plucked string) at 0ms, 523Hz, 180ms, gain 0.115, pan 0; pluck (plucked string) at 120ms, 659Hz, 200ms, gain 0.115, pan 0

### `film` — Film
- **Motion** (567 ms, hover/focus + press): Film strip advances a frame with a sprocket jolt and settles.
  - `strip` @ (12, 12), +0ms: 80ms cubic-bezier(.5,0,.85,.35) → y 1.2 · spring k520/c18 → rest
- **Sound**: click (mechanical switch) at 0ms, 2000Hz, 12ms, gain 0.6, pan 0; engine (motor hum) at 0ms, 180→200Hz, 120ms, gain 0.398, pan 0

### `focus` — Focus
- **Motion** (771 ms, hover/focus + press): Focus point tightens and the frame pinches in as the lens finds focus.
  - `pt` @ (12, 12), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → s 1.35 · spring k380/c13 → rest
  - `vf` @ (12, 12), +40ms: 110ms cubic-bezier(.2,.8,.25,1) → s 0.92 · spring k380/c14 → rest
- **Sound**: tick (muted metal) at 0ms, 2400Hz, 25ms, gain 0.18, pan 0; tick (muted metal) at 90ms, 2800Hz, 25ms, gain 0.18, pan 0

### `gallery-horizontal` — GalleryHorizontal
- **Motion** (730 ms, hover/focus + press): Carousel swipes: the card slides left toward the next item and springs back.
  - `card` @ (12, 12), +0ms: 150ms cubic-bezier(.2,.8,.25,1) → x -2.2 · spring k260/c14 → rest
- **Sound**: air (air movement) at 0ms, 1800→900Hz, 130ms, gain 0.18, pan 0.1→-0.1

### `gallery-vertical` — GalleryVertical
- **Motion** (730 ms, hover/focus + press): Feed scrolls: the card slides up toward the next item and springs back.
  - `card` @ (12, 12), +0ms: 150ms cubic-bezier(.2,.8,.25,1) → y -2.2 · spring k260/c14 → rest
- **Sound**: air (air movement) at 0ms, 1800→900Hz, 130ms, gain 0.18, pan 0

### `headphones` — Headphones
- **Motion** (811 ms, hover/focus + press): Ear cups pulse to a beat, left then right, while the band flexes.
  - `l` @ (5.5, 17), +0ms: 80ms cubic-bezier(.2,.8,.25,1) → s 1.12 · spring k420/c13 → rest
  - `r` @ (18.5, 17), +120ms: 80ms cubic-bezier(.2,.8,.25,1) → s 1.12 · spring k420/c13 → rest
  - `band` @ (12, 12), +0ms: 100ms cubic-bezier(.2,.8,.25,1) → sy 0.96 · spring k360/c13 → rest
- **Sound**: pluck (plucked string) at 0ms, 110Hz, 180ms, gain 0.163, pan -0.15; pluck (plucked string) at 120ms, 165Hz, 180ms, gain 0.141, pan 0.15

### `image` — Image
- **Motion** (923 ms, hover/focus + press): Sun rises over the hills inside the frame and settles in place.
  - `sun` @ (9, 8.8), +0ms: 110ms cubic-bezier(.5,0,.85,.35) → y 1.6 · 220ms cubic-bezier(.2,.8,.25,1) → y -0.7 · spring k240/c14 → rest
- **Sound**: glass (glass) at 290ms, 2400Hz, 160ms, gain 0.24, pan 0

### `image-down` — ImageDown
- **Motion** (921 ms, hover/focus + press): Arrow lifts, then travels down and lands with a small impact. Sun bobs in the frame.
  - `sun` @ (9, 8.8), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → y -1 · spring k350/c14 → rest
  - `mod` @ (18, 18), +90ms: 100ms cubic-bezier(.5,0,.85,.35) → y -1 · 170ms cubic-bezier(.5,0,.85,.35) → y 1.3 · spring k490/c15.1 → rest
- **Sound**: air (air movement) at 190ms, 1800→600Hz, 160ms, gain 0.21, pan 0; rubber (rubber / soft contact) at 360ms, 180Hz, 70ms, gain 0.245, pan 0

### `image-minus` — ImageMinus
- **Motion** (771 ms, hover/focus + press): Minus contracts toward its centre and springs back to width. Sun bobs in the frame.
  - `sun` @ (9, 8.8), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → y -1 · spring k300/c13 → rest
  - `mod` @ (18, 18), +90ms: 100ms cubic-bezier(.5,0,.85,.35) → sx 0.15 · spring k340/c17 → rest
- **Sound**: pop (bubble) at 190ms, 720→420Hz, 60ms, gain 0.36, pan 0

### `image-play` — ImagePlay
- **Motion** (847 ms, hover/focus + press): Play triangle nudges forward and settles. Sun bobs in the frame.
  - `sun` @ (9, 8.8), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → y -1 · spring k300/c13 → rest
  - `mod` @ (18, 18), +90ms: 110ms cubic-bezier(.2,.8,.25,1) → x 1 · spring k360/c13 → rest
- **Sound**: click (mechanical switch) at 200ms, 2400Hz, 12ms, gain 0.35, pan 0

### `image-plus` — ImagePlus
- **Motion** (771 ms, hover/focus + press): Plus redraws vertical then horizontal stroke, settling with a soft pop. Sun bobs in the frame.
  - `sun` @ (9, 8.8), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → y -1 · spring k300/c13 → rest
  - `mod` @ (18, 18), +90ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: pop (bubble) at 410ms, 560→980Hz, 60ms, gain 0.4, pan 0

### `image-sparkles` — ImageSparkles
- **Motion** (850 ms, hover/focus + press): Sparkle twinkles: a quick quarter-turn glint. Sun bobs in the frame.
  - `sun` @ (9, 8.8), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → y -1 · spring k300/c13 → rest
  - `mod` @ (18, 18), +90ms: 180ms cubic-bezier(.2,.8,.25,1) → r 45, s 1.25 · spring k260/c14 → r 90 (ends on 90° symmetry)
- **Sound**: glass (glass) at 270ms, 4200Hz, 180ms, gain 0.25, pan 0

### `image-up` — ImageUp
- **Motion** (904 ms, hover/focus + press): Arrow dips, then rises with a soft lift and settles. Sun bobs in the frame.
  - `sun` @ (9, 8.8), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → y -1 · spring k300/c13 → rest
  - `mod` @ (18, 18), +90ms: 100ms cubic-bezier(.5,0,.85,.35) → y 1 · 170ms cubic-bezier(.2,.8,.25,1) → y -1.4 · spring k300/c15 → rest
- **Sound**: air (air movement) at 190ms, 600→2000Hz, 200ms, gain 0.201, pan 0

### `images` — Images
- **Motion** (783 ms, hover/focus + press): Front photo shuffles down-left off the stack and settles back on top.
  - `front` @ (10, 14), +0ms: 140ms cubic-bezier(.2,.8,.25,1) → x -1, y 1, r -3 · spring k320/c14 → rest
  - `back` @ (14, 10), +40ms: 120ms cubic-bezier(.2,.8,.25,1) → x 0.6, y -0.6 · spring k320/c14 → rest
- **Sound**: paper (paper) at 0ms, 3000Hz, 110ms, gain 0.422, pan 0

### `maximize` — Maximize
- **Motion** (740 ms, hover/focus + press): All four corners push outward together — the window grows — and spring back.
  - `c0` @ (12, 12), +0ms: 130ms cubic-bezier(.2,.8,.25,1) → x -1.2, y -1.2 · spring k340/c14 → rest
  - `c1` @ (12, 12), +0ms: 130ms cubic-bezier(.2,.8,.25,1) → x 1.2, y -1.2 · spring k340/c14 → rest
  - `c2` @ (12, 12), +0ms: 130ms cubic-bezier(.2,.8,.25,1) → x 1.2, y 1.2 · spring k340/c14 → rest
  - `c3` @ (12, 12), +0ms: 130ms cubic-bezier(.2,.8,.25,1) → x -1.2, y 1.2 · spring k340/c14 → rest
- **Sound**: air (air movement) at 0ms, 700→1800Hz, 140ms, gain 0.18, pan 0; tick (muted metal) at 130ms, 2800Hz, 35ms, gain 0.2, pan 0

### `mic` — Mic
- **Motion** (773 ms, hover/focus + press): Capsule bobs as it picks up a voice; the stand stays put.
  - `cap` @ (12, 14), +0ms: 80ms cubic-bezier(.2,.8,.25,1) → y -0.9 · 80ms cubic-bezier(.2,.8,.25,1) → y 0.4 · spring k400/c14 → rest
- **Sound**: pop (bubble) at 0ms, 300→420Hz, 60ms, gain 0.6, pan 0

### `mic-off` — MicOff
- **Motion** (681 ms, hover/focus + press): Disable slash draws across with a knockout gap; the object settles still. Capsule bobs once.
  - `cap` @ (12, 14), +0ms: 90ms cubic-bezier(.2,.8,.25,1) → y -0.7 · spring k400/c15 → rest
  - `off` @ (12, 12), +0ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: click (mechanical switch) at 350ms, 1500Hz, 12ms, gain 0.162, pan 0; rubber (rubber / soft contact) at 380ms, 120Hz, 70ms, gain 0.116, pan 0

### `paintbrush` — Paintbrush
- **Motion** (830 ms, hover/focus + press): Brush makes a sweeping stroke from its handle and returns.
  - `br` @ (20, 4), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → r -9 · 130ms cubic-bezier(.2,.8,.25,1) → r 6 · spring k260/c14 → rest
- **Sound**: scratch (pen on paper) at 0ms, 2600Hz, 240ms, gain 0.24, pan 0

### `palette` — Palette
- **Motion** (856 ms, hover/focus + press): Paint wells pop in sequence around the palette, as if freshly loaded.
  - `d1` @ (7.4, 12), +0ms: 80ms cubic-bezier(.2,.8,.25,1) → s 1.6 · spring k420/c13 → rest
  - `d2` @ (9, 7.6), +55ms: 80ms cubic-bezier(.2,.8,.25,1) → s 1.6 · spring k420/c13 → rest
  - `d3` @ (13.6, 6.6), +110ms: 80ms cubic-bezier(.2,.8,.25,1) → s 1.6 · spring k420/c13 → rest
  - `d4` @ (17.2, 9.4), +165ms: 80ms cubic-bezier(.2,.8,.25,1) → s 1.6 · spring k420/c13 → rest
- **Sound**: drop (water) at 0ms, 700Hz, 50ms, gain 0.16, pan -0.15; drop (water) at 55ms, 820Hz, 50ms, gain 0.16, pan -0.04999999999999999; drop (water) at 110ms, 940Hz, 50ms, gain 0.16, pan 0.05000000000000002; drop (water) at 165ms, 1060Hz, 50ms, gain 0.16, pan 0.15000000000000005

### `pause` — Pause
- **Motion** (701 ms, hover/focus + press): Pause bars separate slightly and settle back together.
  - `l` @ (7.7, 12), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → x -0.9 · spring k400/c15 → rest
  - `r` @ (16.3, 12), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → x 0.9 · spring k400/c15 → rest
- **Sound**: click (mechanical switch) at 0ms, 1900Hz, 12ms, gain 0.6, pan 0

### `play` — Play
- **Motion** (757 ms, hover/focus + press): Play triangle advances with a small forward nudge and settles.
  - `tri` @ (12, 12), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → x 1.4 · spring k360/c13 → rest
- **Sound**: click (mechanical switch) at 0ms, 2400Hz, 12ms, gain 0.6, pan 0

### `sliders-horizontal` — SlidersHorizontal
- **Motion** (850 ms, hover/focus + press): Each slider knob slides along its track to a new value and springs back, staggered top to bottom.
  - `k1` @ (15, 6.5), +0ms: 150ms cubic-bezier(.2,.8,.25,1) → x -3 · spring k260/c14 → rest
  - `k2` @ (8, 12), +60ms: 150ms cubic-bezier(.2,.8,.25,1) → x 3 · spring k260/c14 → rest
  - `k3` @ (13, 17.5), +120ms: 150ms cubic-bezier(.2,.8,.25,1) → x -2.4 · spring k260/c14 → rest
- **Sound**: tick (muted metal) at 150ms, 2100Hz, 35ms, gain 0.2, pan 0; tick (muted metal) at 210ms, 2500Hz, 35ms, gain 0.2, pan 0; tick (muted metal) at 270ms, 2900Hz, 35ms, gain 0.2, pan 0

### `video` — Video (aliases: `video-call`)
- **Motion** (778 ms, hover/focus + press): Lens hood pushes forward as recording starts and settles back.
  - `lens` @ (15.2, 12), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → x 1.2, sy 1.1 · spring k340/c13 → rest
  - `cam` @ (9, 12), +40ms: 90ms cubic-bezier(.2,.8,.25,1) → x -0.4 · spring k400/c15 → rest
- **Sound**: click (mechanical switch) at 0ms, 2000Hz, 12ms, gain 0.546, pan 0; digital (restrained digital tone) at 50ms, 880Hz, 70ms, gain 0.291, pan 0

### `video-off` — VideoOff
- **Motion** (725 ms, hover/focus + press): Disable slash draws across with a knockout gap; the object settles still. Lens hood twitches.
  - `lens` @ (15.2, 12), +0ms: 100ms cubic-bezier(.2,.8,.25,1) → x 0.8 · spring k360/c14 → rest
  - `off` @ (12, 12), +0ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: click (mechanical switch) at 350ms, 1500Hz, 12ms, gain 0.16, pan 0; rubber (rubber / soft contact) at 380ms, 120Hz, 70ms, gain 0.114, pan 0

### `videotape` — Videotape
- **Motion** (783 ms, hover/focus + press): Cassette reels wind together and the tape body gives a small mechanical shudder.
  - `r1` @ (8.8, 10.9), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → s 1.25 · spring k400/c13 → rest
  - `r2` @ (15.2, 10.9), +40ms: 120ms cubic-bezier(.2,.8,.25,1) → s 0.8 · spring k400/c13 → rest
  - `tape` @ (12, 12), +0ms: 50ms cubic-bezier(.2,.8,.25,1) → x 0.3 · 50ms cubic-bezier(.2,.8,.25,1) → rest · spring k500/c18 → rest
- **Sound**: engine (motor hum) at 0ms, 160→190Hz, 260ms, gain 0.207, pan 0; click (mechanical switch) at 0ms, 1800Hz, 12ms, gain 0.413, pan 0

### `volume` — Volume
- **Motion** (653 ms, hover/focus + press): Speaker cone pumps once.
  - `spk` @ (7, 12), +0ms: 70ms cubic-bezier(.2,.8,.25,1) → sx 0.9 · spring k460/c14 → rest
- **Sound**: pluck (plucked string) at 0ms, 110Hz, 160ms, gain 0.398, pan 0

### `volume-1` — Volume1
- **Motion** (753 ms, hover/focus + press): Speaker pumps and a sound wave pushes outward.
  - `spk` @ (7, 12), +0ms: 70ms cubic-bezier(.2,.8,.25,1) → sx 0.9 · spring k460/c14 → rest
  - `w0` @ (12, 12), +50ms: 80ms cubic-bezier(.2,.8,.25,1) → x 0.8 · spring k400/c13 → rest
- **Sound**: pluck (plucked string) at 0ms, 165Hz, 160ms, gain 0.372, pan 0

### `volume-2` — Volume2
- **Motion** (823 ms, hover/focus + press): Speaker pumps and both waves ripple outward in turn.
  - `spk` @ (7, 12), +0ms: 70ms cubic-bezier(.2,.8,.25,1) → sx 0.9 · spring k460/c14 → rest
  - `w0` @ (12, 12), +50ms: 80ms cubic-bezier(.2,.8,.25,1) → x 0.8 · spring k400/c13 → rest
  - `w1` @ (12, 12), +120ms: 80ms cubic-bezier(.2,.8,.25,1) → x 0.8 · spring k400/c13 → rest
- **Sound**: pluck (plucked string) at 0ms, 220Hz, 160ms, gain 0.359, pan 0

### `volume-x` — VolumeX
- **Motion** (669 ms, hover/focus + press): Mute: the x redraws beside the speaker, which flinches quiet.
  - `x` @ (18, 12), +0ms: 60ms cubic-bezier(.5,0,.85,.35) → draw 0 · 260ms cubic-bezier(.2,.8,.25,1) → rest
  - `spk` @ (7, 12), +0ms: 80ms cubic-bezier(.2,.8,.25,1) → s 0.92 · spring k420/c15 → rest
- **Sound**: thud (weighty impact) at 320ms, 140Hz, 60ms, gain 0.351, pan 0

### `wand-sparkles` — WandSparkles
- **Motion** (889 ms, hover/focus + press): Wand flicks; sparkles twinkle on either side in turn.
  - `w` @ (3.4, 20.6), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → r -8 · spring k320/c12 → rest
  - `s1` @ (6.6, 5.6), +80ms: 140ms cubic-bezier(.2,.8,.25,1) → r 45, s 1.3 · spring k260/c13 → r 90 (ends on 90° symmetry)
  - `s2` @ (19.2, 15.6), +160ms: 140ms cubic-bezier(.2,.8,.25,1) → r 45, s 1.3 · spring k260/c13 → r 90 (ends on 90° symmetry)
- **Sound**: air (air movement) at 0ms, 1400→3000Hz, 90ms, gain 0.14, pan 0; glass (glass) at 220ms, 4000Hz, 130ms, gain 0.18, pan 0; glass (glass) at 300ms, 5000Hz, 110ms, gain 0.15, pan 0

## 19. Security & privacy

### `badge-check` — BadgeCheck
- **Motion** (470 ms, hover/focus + press): Check stroke retracts and draws in with a crisp completion. Seal rotates one scallop and locks.
  - `seal` @ (12, 12), +0ms: 380ms cubic-bezier(.75,0,.2,1) → r 36 (ends on 36° symmetry)
  - `g` @ (12, 12), +90ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: tick (muted metal) at 340ms, 2100Hz, 40ms, gain 0.25, pan 0; glass (glass) at 430ms, 2900Hz, 120ms, gain 0.4, pan 0

### `database` — Database
- **Motion** (804 ms, hover/focus + press): Top platter lifts and a data layer settles into place.
  - `lid` @ (12, 6), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → y -1.8 · 100ms cubic-bezier(.5,0,.85,.35) → rest · spring k480/c17 → rest
  - `cyl` @ (12, 20.8), +200ms: 60ms cubic-bezier(.5,0,.85,.35) → sy 0.97 · spring k420/c16 → rest
- **Sound**: tick (muted metal) at 220ms, 1700Hz, 50ms, gain 0.204, pan 0; digital (restrained digital tone) at 240ms, 520Hz notes 0,7, 55ms, gain 0.105, pan 0

### `eye` — Eye
- **Motion** (933 ms, hover/focus + press): Eye blinks (lids close vertically and reopen), then the iris glances left and right.
  - `lids` @ (12, 12), +0ms: 110ms cubic-bezier(.5,0,.85,.35) → sy 0.1 · spring k1234/c32.6 → rest
  - `iris` @ (12, 12), +300ms: 140ms cubic-bezier(.2,.8,.25,1) → x -1.5 · 170ms cubic-bezier(.2,.8,.25,1) → x 1.2 · spring k881/c29.1 → rest
- **Sound**: tick (muted metal) at 110ms, 1500Hz, 30ms, gain 0.276, pan 0

### `eye-closed` — EyeClosed
- **Motion** (743 ms, hover/focus + press): Closed eye squeezes gently, lashes flexing, then relaxes.
  - `lid` @ (12, 12), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → sy 0.8, y -0.6 · spring k320/c14 → rest
- **Sound**: tick (muted metal) at 120ms, 1400Hz, 25ms, gain 0.299, pan 0

### `eye-off` — EyeOff
- **Motion** (569 ms, hover/focus + press): Disable slash draws across with a knockout gap; the object settles still. Eye blinks once.
  - `lids` @ (12, 12), +0ms: 110ms cubic-bezier(.5,0,.85,.35) → sy 0.1 · spring k420/c19 → rest
  - `off` @ (12, 12), +0ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: click (mechanical switch) at 350ms, 1500Hz, 12ms, gain 0.164, pan 0; rubber (rubber / soft contact) at 380ms, 120Hz, 70ms, gain 0.117, pan 0

### `file-lock` — FileLock
- **Motion** (783 ms, hover/focus + press): Padlock presses down once — secured. Page lifts slightly.
  - `doc` @ (12, 21.2), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → y -0.9 · spring k330/c15 → rest
  - `g` @ (12, 14.6), +90ms: 90ms cubic-bezier(.5,0,.85,.35) → y 0.9 · spring k420/c14 → rest
- **Sound**: paper (paper) at 60ms, 3200Hz, 80ms, gain 0.22, pan 0; click (mechanical switch) at 180ms, 2600Hz, 12ms, gain 0.4, pan 0

### `fingerprint-pattern` — FingerprintPattern (aliases: `fingerprint`)
- **Motion** (545 ms, hover/focus + press): Ridges are read from the centre outward, each redrawing in sequence like a sensor scan.
  - `r0` @ (12, 12), +0ms: 60ms cubic-bezier(.5,0,.85,.35) → draw 0 · 260ms cubic-bezier(.2,.8,.25,1) → rest
  - `r1` @ (12, 12), +45ms: 60ms cubic-bezier(.5,0,.85,.35) → draw 0 · 260ms cubic-bezier(.2,.8,.25,1) → rest
  - `r2` @ (12, 12), +90ms: 60ms cubic-bezier(.5,0,.85,.35) → draw 0 · 260ms cubic-bezier(.2,.8,.25,1) → rest
  - `r3` @ (12, 12), +135ms: 60ms cubic-bezier(.5,0,.85,.35) → draw 0 · 260ms cubic-bezier(.2,.8,.25,1) → rest
  - `r4` @ (12, 12), +180ms: 60ms cubic-bezier(.5,0,.85,.35) → draw 0 · 260ms cubic-bezier(.2,.8,.25,1) → rest
  - `r5` @ (12, 12), +225ms: 60ms cubic-bezier(.5,0,.85,.35) → draw 0 · 260ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: digital (restrained digital tone) at 545ms, 1320Hz notes 0,7, 55ms, gain 0.132, pan 0

### `folder-lock` — FolderLock
- **Motion** (783 ms, hover/focus + press): Padlock presses down once — secured. Folder gives a small hop.
  - `fd` @ (12, 19.9), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → y -0.9 · spring k340/c14 → rest
  - `mod` @ (18, 18), +90ms: 90ms cubic-bezier(.5,0,.85,.35) → y 0.9 · spring k420/c14 → rest
- **Sound**: click (mechanical switch) at 180ms, 2600Hz, 12ms, gain 0.4, pan 0

### `globe-lock` — GlobeLock (aliases: `vpn`)
- **Motion** (783 ms, hover/focus + press): Padlock presses down once — secured. Meridian turns a little.
  - `mer` @ (12, 12), +0ms: 160ms cubic-bezier(.6,0,.35,1) → sx 0.4 · spring k300/c16 → rest
  - `mod` @ (18, 18), +90ms: 90ms cubic-bezier(.5,0,.85,.35) → y 0.9 · spring k420/c14 → rest
- **Sound**: click (mechanical switch) at 180ms, 2600Hz, 12ms, gain 0.4, pan 0

### `key` — Key
- **Motion** (800 ms, hover/focus + press): Key slides into the lock along its shaft, then turns — insert and twist — and returns.
  - `k` @ (8, 16), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → x 0.9, y -0.9 · 140ms cubic-bezier(.2,.8,.25,1) → x 0.9, y -0.9, r -14 · spring k300/c14 → rest
- **Sound**: tick (muted metal) at 110ms, 2200Hz, 40ms, gain 0.14, pan 0; click (mechanical switch) at 250ms, 1800Hz, 12ms, gain 0.164, pan 0

### `key-round` — KeyRound
- **Motion** (800 ms, hover/focus + press): Round-bow key slides in and turns, then returns.
  - `k` @ (8, 16), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → x 0.9, y -0.9 · 140ms cubic-bezier(.2,.8,.25,1) → x 0.9, y -0.9, r -14 · spring k300/c14 → rest
- **Sound**: tick (muted metal) at 110ms, 2300Hz, 40ms, gain 0.139, pan 0; click (mechanical switch) at 250ms, 1900Hz, 12ms, gain 0.162, pan 0

### `lock` — Lock
- **Motion** (619 ms, hover/focus + press): Shackle lifts and drops shut; the body stays stable.
  - `shk` @ (12, 10.4), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → y -1.9 · 90ms cubic-bezier(.5,0,.85,.35) → rest · spring k560/c20 → rest
- **Sound**: click (mechanical switch) at 210ms, 2300Hz, 12ms, gain 0.22, pan 0; tick (muted metal) at 218ms, 1500Hz, 40ms, gain 0.122, pan 0

### `lock-keyhole` — LockKeyhole
- **Motion** (619 ms, hover/focus + press): Shackle lifts and drops shut over the keyhole; the body holds still.
  - `shk` @ (12, 10.4), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → y -1.9 · 90ms cubic-bezier(.5,0,.85,.35) → rest · spring k560/c20 → rest
- **Sound**: click (mechanical switch) at 210ms, 2300Hz, 12ms, gain 0.45, pan 0

### `lock-keyhole-open` — LockKeyholeOpen
- **Motion** (778 ms, hover/focus + press): Shackle springs free from the keyhole lock and settles open.
  - `shk` @ (8, 10.4), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → y -1.6, r -8 · spring k346/c12 → rest
- **Sound**: tick (muted metal) at 0ms, 1700Hz, 50ms, gain 0.6, pan 0

### `lock-open` — LockOpen (aliases: `unlock`)
- **Motion** (778 ms, hover/focus + press): Shackle visibly releases — springs up and swings open — then settles.
  - `shk` @ (8, 10.4), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → y -1.6, r -8 · spring k346/c12 → rest
- **Sound**: tick (muted metal) at 0ms, 1700Hz, 50ms, gain 0.35, pan 0; metal (bell metal) at 110ms, 900Hz, 90ms, gain 0.14, pan 0

### `scan-eye` — ScanEye
- **Motion** (741 ms, hover/focus + press): Viewfinder locks on; the eye blinks once to confirm the scan.
  - `vf` @ (12, 12), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → s 0.9 · spring k380/c14 → rest
  - `eye` @ (12, 12), +140ms: 90ms cubic-bezier(.5,0,.85,.35) → sy 0.1 · spring k420/c19 → rest
- **Sound**: digital (restrained digital tone) at 689ms, 1320Hz notes 0,7, 55ms, gain 0.18, pan 0

### `scan-face` — ScanFace
- **Motion** (741 ms, hover/focus + press): Viewfinder locks onto the face, which answers with a smile.
  - `vf` @ (12, 12), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → s 0.9 · spring k380/c14 → rest
  - `smile` @ (12, 14.4), +140ms: 60ms cubic-bezier(.5,0,.85,.35) → draw 0 · 240ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: digital (restrained digital tone) at 440ms, 1320Hz notes 0,4,7, 50ms, gain 0.18, pan 0

### `server` — Server
- **Motion** (692 ms, hover/focus + press): Top rack unit slides out like a drawer and glides back in.
  - `unit` @ (12, 7), +0ms: 150ms cubic-bezier(.2,.8,.25,1) → x 1.6 · 120ms cubic-bezier(.5,0,.85,.35) → rest · spring k520/c20 → rest
- **Sound**: air (air movement) at 0ms, 1200→2200Hz, 120ms, gain 0.18, pan 0; click (mechanical switch) at 270ms, 1800Hz, 12ms, gain 0.35, pan 0

### `shield` — Shield
- **Motion** (794 ms, hover/focus + press): Shield lifts and braces, landing with a firm metallic settle.
  - `sh` @ (12, 21), +0ms: 130ms cubic-bezier(.2,.8,.25,1) → y -1.3, s 1.03 · spring k320/c13 → rest
- **Sound**: metal (bell metal) at 170ms, 520Hz, 170ms, gain 0.26, pan 0

### `shield-ban` — ShieldBan
- **Motion** (743 ms, hover/focus + press): Slash draws across. Shield lifts slightly as if raised.
  - `sh` @ (12, 21), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → y -0.9 · spring k320/c14 → rest
  - `g` @ (12, 11.8), +90ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 260ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: metal (bell metal) at 120ms, 560Hz, 110ms, gain 0.112, pan 0; click (mechanical switch) at 430ms, 1800Hz, 12ms, gain 0.187, pan 0

### `shield-check` — ShieldCheck
- **Motion** (743 ms, hover/focus + press): Check stroke retracts and draws in with a crisp completion. Shield lifts slightly as if raised.
  - `sh` @ (12, 21), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → y -0.9 · spring k320/c14 → rest
  - `g` @ (12, 11.7), +90ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: metal (bell metal) at 120ms, 560Hz, 110ms, gain 0.18, pan 0; glass (glass) at 430ms, 2900Hz, 120ms, gain 0.4, pan 0

### `shield-exclamation-point` — ShieldExclamationPoint (aliases: `shield-alert`)
- **Motion** (775 ms, hover/focus + press): Exclamation lifts and drops back with a short firm landing. Shield lifts slightly as if raised.
  - `sh` @ (12, 21), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → y -0.9 · spring k320/c14 → rest
  - `g` @ (12, 11.7), +90ms: 110ms cubic-bezier(.2,.8,.25,1) → y -2 · spring k460/c15 → rest
- **Sound**: metal (bell metal) at 120ms, 560Hz, 110ms, gain 0.18, pan 0; wood (wood) at 260ms, 560Hz, 55ms, gain 0.45, pan 0

### `shield-off` — ShieldOff
- **Motion** (743 ms, hover/focus + press): Disable slash draws across with a knockout gap; the object settles still. Shield lifts slightly as if raised.
  - `sh` @ (12, 21), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → y -0.9 · spring k320/c14 → rest
  - `off` @ (12, 12), +0ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: metal (bell metal) at 120ms, 560Hz, 110ms, gain 0.084, pan 0; click (mechanical switch) at 350ms, 1500Hz, 12ms, gain 0.164, pan 0; rubber (rubber / soft contact) at 380ms, 120Hz, 70ms, gain 0.117, pan 0

### `shield-x` — ShieldX
- **Motion** (743 ms, hover/focus + press): Two strokes redraw in sequence and cross — firm, no shake. Shield lifts slightly as if raised.
  - `sh` @ (12, 21), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → y -0.9 · spring k320/c14 → rest
  - `g` @ (12, 11.7), +90ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: metal (bell metal) at 120ms, 560Hz, 110ms, gain 0.18, pan 0; wood (wood) at 320ms, 380Hz, 45ms, gain 0.35, pan 0; wood (wood) at 450ms, 330Hz, 55ms, gain 0.38, pan 0

### `triangle-exclamation-point` — TriangleExclamationPoint (aliases: `alert-triangle`, `triangle-alert`)
- **Motion** (775 ms, hover/focus + press): Exclamation lifts and drops back with a short firm landing. Warning sign braces from its base.
  - `tri` @ (12, 20.3), +0ms: 90ms cubic-bezier(.5,0,.85,.35) → sy 0.93 · spring k420/c13 → rest
  - `g` @ (12, 13.7), +90ms: 110ms cubic-bezier(.2,.8,.25,1) → y -2 · spring k460/c15 → rest
- **Sound**: wood (wood) at 260ms, 560Hz, 55ms, gain 0.45, pan 0

### `user-check` — UserCheck
- **Motion** (731 ms, hover/focus + press): Check stroke retracts and draws in with a crisp completion. The figure nods to acknowledge.
  - `head` @ (12, 12.4), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → y 0.8 · spring k380/c14 → rest
  - `mod` @ (18, 18), +90ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: glass (glass) at 430ms, 2900Hz, 120ms, gain 0.4, pan 0

### `user-round-cog` — UserRoundCog
- **Motion** (731 ms, hover/focus + press): Cog turns one tooth with mechanical easing and locks. Avatar nods to acknowledge.
  - `head` @ (12, 12.4), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → y 0.8 · spring k380/c14 → rest
  - `mod` @ (18, 18), +90ms: 480ms cubic-bezier(.75,0,.2,1) → r 60 (ends on 60° symmetry)
- **Sound**: tick (muted metal) at 510ms, 2200Hz, 40ms, gain 0.161, pan 0; tick (muted metal) at 570ms, 1900Hz, 50ms, gain 0.141, pan 0

### `user-x` — UserX
- **Motion** (731 ms, hover/focus + press): Two strokes redraw in sequence and cross — firm, no shake. The figure nods to acknowledge.
  - `head` @ (12, 12.4), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → y 0.8 · spring k380/c14 → rest
  - `mod` @ (18, 18), +90ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: wood (wood) at 320ms, 380Hz, 45ms, gain 0.35, pan 0; wood (wood) at 450ms, 330Hz, 55ms, gain 0.38, pan 0

### `wifi` — Wifi
- **Motion** (873 ms, hover/focus + press): Signal bars light up from the dot outward, arc by arc.
  - `dot` @ (12, 19), +0ms: 70ms cubic-bezier(.2,.8,.25,1) → s 1.5 · spring k420/c13 → rest
  - `a1` @ (12, 19), +60ms: 80ms cubic-bezier(.2,.8,.25,1) → s 1.08 · spring k400/c14 → rest
  - `a2` @ (12, 19), +120ms: 80ms cubic-bezier(.2,.8,.25,1) → s 1.08 · spring k400/c14 → rest
  - `a3` @ (12, 19), +180ms: 80ms cubic-bezier(.2,.8,.25,1) → s 1.08 · spring k400/c14 → rest
- **Sound**: digital (restrained digital tone) at 0ms, 1046Hz notes 0,4,7, 50ms, gain 0.16, pan 0

### `wifi-off` — WifiOff
- **Motion** (693 ms, hover/focus + press): Disable slash draws across with a knockout gap; the object settles still. Signal flickers once.
  - `a2` @ (12, 19), +0ms: 80ms cubic-bezier(.2,.8,.25,1) → s 1.06 · spring k400/c14 → rest
  - `off` @ (12, 12), +0ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: click (mechanical switch) at 350ms, 1500Hz, 12ms, gain 0.158, pan 0; rubber (rubber / soft contact) at 380ms, 120Hz, 70ms, gain 0.113, pan 0

## 20. Events, booking & ticketing

### `alarm-clock` — AlarmClock
- **Motion** (783 ms, hover/focus + press): Alarm rings: the clock shivers in small, restrained alternations while the bells chatter, then stills.
  - `body` @ (12, 13.2), +0ms: 50ms cubic-bezier(.2,.8,.25,1) → r -5 · 60ms cubic-bezier(.2,.8,.25,1) → r 5 · 60ms cubic-bezier(.2,.8,.25,1) → r -4 · 60ms cubic-bezier(.2,.8,.25,1) → r 3 · spring k400/c16 → rest
  - `bl` @ (5, 4.6), +0ms: 50ms cubic-bezier(.2,.8,.25,1) → y -0.8 · 50ms cubic-bezier(.2,.8,.25,1) → rest · 50ms cubic-bezier(.2,.8,.25,1) → y -0.8 · spring k500/c18 → rest
  - `br` @ (19, 4.6), +25ms: 50ms cubic-bezier(.2,.8,.25,1) → y -0.8 · 50ms cubic-bezier(.2,.8,.25,1) → rest · 50ms cubic-bezier(.2,.8,.25,1) → y -0.8 · spring k500/c18 → rest
- **Sound**: metal (bell metal) at 0ms, 2400Hz, 60ms, gain 0.22, pan -0.1; metal (bell metal) at 60ms, 2500Hz, 60ms, gain 0.22, pan 0.1; metal (bell metal) at 120ms, 2400Hz, 60ms, gain 0.2, pan -0.1; metal (bell metal) at 180ms, 2500Hz, 90ms, gain 0.18, pan 0.1

### `award` — Award
- **Motion** (795 ms, hover/focus + press): Medallion turns on its ribbon to flash its face, then settles front-on.
  - `med` @ (12, 8.8), +0ms: 150ms cubic-bezier(.5,0,.85,.35) → sx 0.1 · 170ms cubic-bezier(.2,.8,.25,1) → rest · spring k400/c18 → rest
  - `rib` @ (12, 18), +60ms: 110ms cubic-bezier(.2,.8,.25,1) → sy 1.05 · spring k360/c14 → rest
- **Sound**: metal (bell metal) at 150ms, 1600Hz, 180ms, gain 0.22, pan 0

### `bell` — Bell
- **Motion** (878 ms, hover/focus + press): Bell body swings from its hanger; the clapper follows with a smaller, delayed arc.
  - `body` @ (12, 3.4), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → r 14 · spring k250/c12 → rest
  - `clapper` @ (12, 8), +70ms: 140ms cubic-bezier(.2,.8,.25,1) → r -11 · spring k346/c12 → rest
- **Sound**: metal (bell metal) at 90ms, 1250Hz, 420ms, gain 0.134, pan -0.12→0.12

### `bookmark` — Bookmark
- **Motion** (820 ms, hover/focus + press): Ribbon dips as it is placed between pages and settles.
  - `bm` @ (12, 3), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → sy 1.09 · spring k393/c12 → rest
- **Sound**: paper (paper) at 70ms, 3600Hz, 70ms, gain 0.3, pan 0

### `calendar` — Calendar
- **Motion** (751 ms, hover/focus + press): Binding rings lift as a page turns, then the calendar settles.
  - `rings` @ (12, 4.6), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → y -1.2 · spring k380/c14 → rest
  - `cal` @ (12, 20.8), +60ms: 100ms cubic-bezier(.5,0,.85,.35) → sy 0.97 · spring k400/c15 → rest
- **Sound**: paper (paper) at 110ms, 3000Hz, 120ms, gain 0.32, pan 0

### `calendar-check` — CalendarCheck
- **Motion** (691 ms, hover/focus + press): Check stroke retracts and draws in with a crisp completion. Binding rings tick up.
  - `rings` @ (12, 4.6), +0ms: 100ms cubic-bezier(.2,.8,.25,1) → y -1 · spring k400/c15 → rest
  - `g` @ (12, 15.1), +90ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: paper (paper) at 100ms, 3200Hz, 80ms, gain 0.2, pan 0; glass (glass) at 430ms, 2900Hz, 120ms, gain 0.4, pan 0

### `calendar-clock` — CalendarClock
- **Motion** (710 ms, hover/focus + press): Clock hand sweeps a full readable hour and stops. Binding rings tick up.
  - `rings` @ (12, 4.6), +0ms: 100ms cubic-bezier(.2,.8,.25,1) → y -1 · spring k400/c15 → rest
  - `modh` @ (18, 18), +90ms: 620ms cubic-bezier(.6,0,.35,1) → r 360 (ends on 360° symmetry)
- **Sound**: paper (paper) at 100ms, 3200Hz, 80ms, gain 0.118, pan 0; tick (muted metal) at 410ms, 2800Hz, 35ms, gain 0.177, pan 0; tick (muted metal) at 690ms, 2500Hz, 45ms, gain 0.2, pan 0

### `calendar-days` — CalendarDays
- **Motion** (831 ms, hover/focus + press): Rings tick as the page turns and the days fill in, row by row.
  - `rings` @ (12, 4.6), +0ms: 100ms cubic-bezier(.2,.8,.25,1) → y -1 · spring k400/c15 → rest
  - `r1` @ (12, 13.4), +80ms: 70ms cubic-bezier(.5,0,.85,.35) → s 0.3 · spring k420/c13 → rest
  - `r2` @ (12, 17), +150ms: 70ms cubic-bezier(.5,0,.85,.35) → s 0.3 · spring k420/c13 → rest
- **Sound**: paper (paper) at 0ms, 3200Hz, 90ms, gain 0.092, pan 0; tick (muted metal) at 220ms, 2400Hz, 30ms, gain 0.062, pan 0

### `calendar-plus` — CalendarPlus
- **Motion** (691 ms, hover/focus + press): Plus redraws vertical then horizontal stroke, settling with a soft pop. Binding rings tick up.
  - `rings` @ (12, 4.6), +0ms: 100ms cubic-bezier(.2,.8,.25,1) → y -1 · spring k400/c15 → rest
  - `g` @ (12, 15.1), +90ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: paper (paper) at 100ms, 3200Hz, 80ms, gain 0.2, pan 0; pop (bubble) at 410ms, 560→980Hz, 60ms, gain 0.4, pan 0

### `calendar-x` — CalendarX
- **Motion** (691 ms, hover/focus + press): Two strokes redraw in sequence and cross — firm, no shake. Binding rings tick up.
  - `rings` @ (12, 4.6), +0ms: 100ms cubic-bezier(.2,.8,.25,1) → y -1 · spring k400/c15 → rest
  - `g` @ (12, 15.1), +90ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: paper (paper) at 100ms, 3200Hz, 80ms, gain 0.2, pan 0; wood (wood) at 320ms, 380Hz, 45ms, gain 0.35, pan 0; wood (wood) at 450ms, 330Hz, 55ms, gain 0.38, pan 0

### `clapperboard` — Clapperboard
- **Motion** (664 ms, hover/focus + press): Clapper arm lifts on its hinge and snaps shut — action!
  - `arm` @ (3.2, 9.4), +0ms: 150ms cubic-bezier(.2,.8,.25,1) → r -16 · 50ms linear → r -16 · 80ms cubic-bezier(.5,0,.85,.35) → rest · spring k600/c24 → rest
- **Sound**: wood (wood) at 280ms, 1100Hz, 30ms, gain 0.45, pan 0; click (mechanical switch) at 280ms, 3000Hz, 12ms, gain 0.25, pan 0

### `clock` — Clock
- **Motion** (944 ms, hover/focus + press): Minute hand sweeps one full hour and stops; the hour hand ticks once in response. Never spins endlessly.
  - `min` @ (12, 12), +0ms: 680ms cubic-bezier(.6,0,.35,1) → r 360 (ends on 360° symmetry)
  - `hr` @ (12, 12), +520ms: 80ms cubic-bezier(.2,.8,.25,1) → r 6 · spring k1370/c25.9 → rest
- **Sound**: tick (muted metal) at 0ms, 2700Hz, 30ms, gain 0.22, pan 0; tick (muted metal) at 670ms, 2400Hz, 40ms, gain 0.26, pan 0

### `credit-card` — CreditCard
- **Motion** (735 ms, hover/focus + press): Card swipes to the right through a reader and slides back.
  - `card` @ (12, 12), +0ms: 170ms cubic-bezier(.2,.8,.25,1) → x 1.8 · spring k260/c15 → rest
- **Sound**: air (air movement) at 0ms, 1800→3200Hz, 110ms, gain 0.25, pan -0.1→0.2

### `gift` — Gift
- **Motion** (839 ms, hover/focus + press): Lid pops up with its bow, hangs for a beat of anticipation, and settles back down.
  - `lid` @ (12, 9), +0ms: 140ms cubic-bezier(.2,.8,.25,1) → y -2, r -4 · 60ms linear → y -2, r -4 · 110ms cubic-bezier(.5,0,.85,.35) → rest · spring k480/c18 → rest
  - `bow` @ (12, 7.4), +60ms: 120ms cubic-bezier(.2,.8,.25,1) → s 1.15 · spring k357/c12 → rest
- **Sound**: pop (bubble) at 80ms, 520→880Hz, 70ms, gain 0.28, pan 0; paper (paper) at 310ms, 3200Hz, 60ms, gain 0.2, pan 0

### `map` — Map
- **Motion** (791 ms, hover/focus + press): Map folds in slightly and opens back out flat, panel by panel.
  - `map` @ (12, 12), +0ms: 140ms cubic-bezier(.6,0,.35,1) → sx 0.82 · spring k300/c13 → rest
- **Sound**: paper (paper) at 0ms, 2600Hz, 180ms, gain 0.3, pan 0

### `map-pin` — MapPin
- **Motion** (913 ms, hover/focus + press): Pin lifts, drops a few units onto the map, and settles with a tiny elastic squash.
  - `pin` @ (12, 21.3), +0ms: 130ms cubic-bezier(.2,.8,.25,1) → y -2.6 · 120ms cubic-bezier(.5,0,.85,.35) → rest · 60ms cubic-bezier(.2,.8,.25,1) → sy 0.9, sx 1.05 · spring k420/c14 → rest
- **Sound**: wood (wood) at 250ms, 640Hz, 55ms, gain 0.4, pan 0

### `medal` — Medal
- **Motion** (857 ms, hover/focus + press): Medal swings on its ribbon like a pendulum and settles.
  - `med` @ (12, 3), +0ms: 140ms cubic-bezier(.2,.8,.25,1) → r 12 · spring k384/c12 → rest
- **Sound**: metal (bell metal) at 0ms, 1800Hz, 160ms, gain 0.453, pan 0

### `mic` — Mic
- **Motion** (773 ms, hover/focus + press): Capsule bobs as it picks up a voice; the stand stays put.
  - `cap` @ (12, 14), +0ms: 80ms cubic-bezier(.2,.8,.25,1) → y -0.9 · 80ms cubic-bezier(.2,.8,.25,1) → y 0.4 · spring k400/c14 → rest
- **Sound**: pop (bubble) at 0ms, 300→420Hz, 60ms, gain 0.6, pan 0

### `mic-vocal` — MicVocal
- **Motion** (808 ms, hover/focus + press): Handheld mic tilts toward the singer and back.
  - `mic` @ (4.6, 19.6), +0ms: 140ms cubic-bezier(.2,.8,.25,1) → r -9 · spring k280/c13 → rest
- **Sound**: pop (bubble) at 0ms, 280→380Hz, 70ms, gain 0.6, pan 0

### `party-popper` — PartyPopper
- **Motion** (838 ms, hover/focus + press): Popper fires: the cone kicks back and the confetti bursts outward, then settles.
  - `cone` @ (6, 18), +0ms: 70ms cubic-bezier(.2,.8,.25,1) → x -0.6, y 0.6 · spring k420/c14 → rest
  - `burst` @ (12, 12), +20ms: 90ms cubic-bezier(.5,0,.85,.35) → s 0.5 · spring k432/c12 → rest
- **Sound**: pop (bubble) at 0ms, 300→900Hz, 60ms, gain 0.6, pan 0; paper (paper) at 60ms, 4200Hz, 200ms, gain 0.356, pan 0

### `presentation` — Presentation
- **Motion** (721 ms, hover/focus + press): Chart on the board draws in as the presenter reveals the slide.
  - `chart` @ (12, 9), +0ms: 50ms cubic-bezier(.5,0,.85,.35) → draw 0 · 420ms cubic-bezier(.6,0,.35,1) → rest
  - `board` @ (12, 15.8), +0ms: 100ms cubic-bezier(.2,.8,.25,1) → sy 0.97 · spring k380/c14 → rest
- **Sound**: digital (restrained digital tone) at 430ms, 880Hz notes 0,4,7, 50ms, gain 0.16, pan 0

### `projector` — Projector
- **Motion** (807 ms, hover/focus + press): Lamp warms up: the beam rays extend from the lens as the fan hums.
  - `rays` @ (16, 9), +0ms: 120ms cubic-bezier(.5,0,.85,.35) → s 0.3 · spring k320/c12 → rest
  - `body` @ (12, 13.4), +0ms: 50ms cubic-bezier(.2,.8,.25,1) → y 0.3 · 50ms cubic-bezier(.2,.8,.25,1) → rest · spring k500/c18 → rest
- **Sound**: engine (motor hum) at 0ms, 100→120Hz, 280ms, gain 0.209, pan 0; click (mechanical switch) at 0ms, 1800Hz, 12ms, gain 0.299, pan 0

### `qr-code` — QrCode
- **Motion** (903 ms, hover/focus + press): The three finder squares lock in one after another, then the data modules settle.
  - `f1` @ (6.6, 6.6), +0ms: 80ms cubic-bezier(.2,.8,.25,1) → s 0.82 · spring k420/c14 → rest
  - `f2` @ (17.4, 6.6), +70ms: 80ms cubic-bezier(.2,.8,.25,1) → s 0.82 · spring k420/c14 → rest
  - `f3` @ (6.6, 17.4), +140ms: 80ms cubic-bezier(.2,.8,.25,1) → s 0.82 · spring k420/c14 → rest
  - `data` @ (17, 17), +220ms: 80ms cubic-bezier(.2,.8,.25,1) → s 0.85 · spring k420/c14 → rest
- **Sound**: digital (restrained digital tone) at 300ms, 1760Hz, 60ms, gain 0.2, pan 0

### `receipt` — Receipt
- **Motion** (810 ms, hover/focus + press): Receipt curls as it is torn off the roll, then hangs flat.
  - `r` @ (12, 3), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → sy 1.06, r 3 · spring k300/c12 → rest
- **Sound**: paper (paper) at 0ms, 3600Hz, 180ms, gain 0.3, pan 0

### `scan-qr-code` — ScanQrCode
- **Motion** (833 ms, hover/focus + press): Viewfinder pinches in to lock focus on the code; the code gives a confirming pulse.
  - `fr` @ (12, 12), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → s 0.9 · spring k380/c14 → rest
  - `q` @ (12, 12), +140ms: 80ms cubic-bezier(.2,.8,.25,1) → s 1.1 · spring k400/c14 → rest
- **Sound**: digital (restrained digital tone) at 220ms, 1980Hz, 70ms, gain 0.2, pan 0

### `ticket` — Ticket
- **Motion** (808 ms, hover/focus + press): Ticket is fed forward and nudged back, like passing a gate.
  - `tk` @ (12, 12), +0ms: 140ms cubic-bezier(.2,.8,.25,1) → x 1.4, r -4 · spring k280/c13 → rest
- **Sound**: paper (paper) at 0ms, 2800Hz, 80ms, gain 0.075, pan 0; click (mechanical switch) at 140ms, 2200Hz, 12ms, gain 0.063, pan 0

### `ticket-check` — TicketCheck
- **Motion** (771 ms, hover/focus + press): Check stroke retracts and draws in with a crisp completion. Ticket tilts.
  - `tk` @ (12, 12), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → r -5 · spring k300/c13 → rest
  - `g` @ (9.2, 12), +90ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: glass (glass) at 430ms, 2900Hz, 120ms, gain 0.4, pan 0

### `ticket-percent` — TicketPercent
- **Motion** (771 ms, hover/focus + press): Percent sign turns a half revolution and locks (point-symmetric). Ticket tilts.
  - `tk` @ (12, 12), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → r -5 · spring k300/c13 → rest
  - `g` @ (9.2, 12), +90ms: 460ms cubic-bezier(.75,0,.2,1) → r 180 (ends on 180° symmetry)
- **Sound**: tick (muted metal) at 530ms, 2600Hz, 50ms, gain 0.191, pan 0

### `trophy` — Trophy
- **Motion** (839 ms, hover/focus + press): Trophy is raised in victory — a lift and small tilt — and set back down.
  - `cup` @ (12, 20.6), +0ms: 140ms cubic-bezier(.2,.8,.25,1) → y -1.4, r -4 · 110ms cubic-bezier(.5,0,.85,.35) → rest · spring k420/c15 → rest
- **Sound**: digital (restrained digital tone) at 0ms, 784Hz notes 0,4,7,12, 55ms, gain 0.088, pan 0; metal (bell metal) at 250ms, 2400Hz, 120ms, gain 0.059, pan 0

### `user-round` — UserRound
- **Motion** (767 ms, hover/focus + press): Round avatar nods once; the shoulders stay grounded.
  - `head` @ (12, 12.4), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → y 1, s 0.96 · spring k360/c13 → rest
- **Sound**: pop (bubble) at 120ms, 440→660Hz, 70ms, gain 0.3, pan 0

### `users` — Users
- **Motion** (894 ms, hover/focus + press): Front person nods, then the one behind leans in to join — a group acknowledging.
  - `fh` @ (9, 11.8), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → y 0.9 · spring k360/c13 → rest
  - `back` @ (17, 20), +110ms: 120ms cubic-bezier(.2,.8,.25,1) → x -0.8, y 0.4 · spring k320/c13 → rest
- **Sound**: pop (bubble) at 110ms, 420→620Hz, 60ms, gain 0.26, pan -0.1; pop (bubble) at 230ms, 520→760Hz, 60ms, gain 0.22, pan 0.12

### `users-round` — UsersRound
- **Motion** (894 ms, hover/focus + press): Front avatar nods, then the second leans in beside it.
  - `fh` @ (9, 11.8), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → y 0.9 · spring k360/c13 → rest
  - `back` @ (17, 20), +110ms: 120ms cubic-bezier(.2,.8,.25,1) → x -0.8, y 0.4 · spring k320/c13 → rest
- **Sound**: pop (bubble) at 110ms, 440→640Hz, 60ms, gain 0.26, pan -0.1; pop (bubble) at 230ms, 540→780Hz, 60ms, gain 0.22, pan 0.12

## 21. Charity, NGO & donation websites

### `badge-check` — BadgeCheck
- **Motion** (470 ms, hover/focus + press): Check stroke retracts and draws in with a crisp completion. Seal rotates one scallop and locks.
  - `seal` @ (12, 12), +0ms: 380ms cubic-bezier(.75,0,.2,1) → r 36 (ends on 36° symmetry)
  - `g` @ (12, 12), +90ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: tick (muted metal) at 340ms, 2100Hz, 40ms, gain 0.25, pan 0; glass (glass) at 430ms, 2900Hz, 120ms, gain 0.4, pan 0

### `banknote` — Banknote
- **Motion** (781 ms, hover/focus + press): Banknote flutters as it is counted out, then lies flat.
  - `note` @ (12, 12), +0ms: 80ms cubic-bezier(.2,.8,.25,1) → sy 0.86, r -2 · 80ms cubic-bezier(.2,.8,.25,1) → sy 1.04, r 1.5 · spring k380/c14 → rest
- **Sound**: paper (paper) at 0ms, 3000Hz, 160ms, gain 0.3, pan 0

### `calendar` — Calendar
- **Motion** (751 ms, hover/focus + press): Binding rings lift as a page turns, then the calendar settles.
  - `rings` @ (12, 4.6), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → y -1.2 · spring k380/c14 → rest
  - `cal` @ (12, 20.8), +60ms: 100ms cubic-bezier(.5,0,.85,.35) → sy 0.97 · spring k400/c15 → rest
- **Sound**: paper (paper) at 110ms, 3000Hz, 120ms, gain 0.32, pan 0

### `coins` — Coins
- **Motion** (800 ms, hover/focus + press): Front coin hops and clinks down against the coin behind it.
  - `front` @ (9, 15), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → y -1.6 · 100ms cubic-bezier(.5,0,.85,.35) → rest · spring k520/c16 → rest
  - `back` @ (15, 9), +200ms: 50ms cubic-bezier(.2,.8,.25,1) → x 0.4, y -0.4 · spring k500/c16 → rest
- **Sound**: metal (bell metal) at 210ms, 2400Hz, 120ms, gain 0.24, pan 0; tick (muted metal) at 260ms, 3400Hz, 40ms, gain 0.16, pan 0

### `credit-card` — CreditCard
- **Motion** (735 ms, hover/focus + press): Card swipes to the right through a reader and slides back.
  - `card` @ (12, 12), +0ms: 170ms cubic-bezier(.2,.8,.25,1) → x 1.8 · spring k260/c15 → rest
- **Sound**: air (air movement) at 0ms, 1800→3200Hz, 110ms, gain 0.25, pan -0.1→0.2

### `droplet` — Droplet
- **Motion** (881 ms, hover/focus + press): Drop falls a short way and lands with a soft squash.
  - `d` @ (12, 19.8), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → y -1.6 · 100ms cubic-bezier(.5,0,.85,.35) → rest · 60ms cubic-bezier(.2,.8,.25,1) → sy 0.86, sx 1.08 · spring k420/c13 → rest
- **Sound**: drop (water) at 210ms, 900Hz, 70ms, gain 0.152, pan 0

### `droplets` — Droplets
- **Motion** (917 ms, hover/focus + press): Two drops fall in turn, each landing with a soft squash.
  - `b` @ (17.6, 12), +0ms: 100ms cubic-bezier(.2,.8,.25,1) → y -1.4 · 90ms cubic-bezier(.5,0,.85,.35) → rest · spring k571/c15.2 → rest
  - `a` @ (8.6, 19.6), +120ms: 110ms cubic-bezier(.2,.8,.25,1) → y -1.4 · 100ms cubic-bezier(.5,0,.85,.35) → rest · 60ms cubic-bezier(.2,.8,.25,1) → sy 0.88 · spring k571/c15.2 → rest
- **Sound**: drop (water) at 190ms, 1200Hz, 50ms, gain 0.121, pan 0; drop (water) at 330ms, 850Hz, 70ms, gain 0.154, pan 0

### `earth` — Earth
- **Motion** (933 ms, hover/focus + press): Earth turns: the continents drift east across the face and ease back.
  - `land` @ (12, 12), +0ms: 300ms cubic-bezier(.6,0,.35,1) → x 1.4 · spring k187/c13 → rest
- **Sound**: air (air movement) at 0ms, 400→900Hz, 320ms, gain 0.18, pan -0.1→0.12

### `gift` — Gift
- **Motion** (839 ms, hover/focus + press): Lid pops up with its bow, hangs for a beat of anticipation, and settles back down.
  - `lid` @ (12, 9), +0ms: 140ms cubic-bezier(.2,.8,.25,1) → y -2, r -4 · 60ms linear → y -2, r -4 · 110ms cubic-bezier(.5,0,.85,.35) → rest · spring k480/c18 → rest
  - `bow` @ (12, 7.4), +60ms: 120ms cubic-bezier(.2,.8,.25,1) → s 1.15 · spring k357/c12 → rest
- **Sound**: pop (bubble) at 80ms, 520→880Hz, 70ms, gain 0.28, pan 0; paper (paper) at 310ms, 3200Hz, 60ms, gain 0.2, pan 0

### `globe` — Globe
- **Motion** (941 ms, hover/focus + press): Globe turns: the meridian sweeps edge-on and comes back around.
  - `mer` @ (12, 12), +0ms: 220ms cubic-bezier(.5,0,.85,.35) → sx 0.08 · 300ms cubic-bezier(.2,.8,.25,1) → rest · spring k408/c21 → rest
- **Sound**: air (air movement) at 0ms, 500→1100Hz, 300ms, gain 0.2, pan -0.12→0.12

### `hand` — Hand
- **Motion** (904 ms, hover/focus + press): Open hand gives a friendly wave from the wrist.
  - `hand` @ (12, 21), +0ms: 100ms cubic-bezier(.2,.8,.25,1) → r -10 · 110ms cubic-bezier(.2,.8,.25,1) → r 8 · spring k309/c12 → rest
- **Sound**: air (air movement) at 0ms, 600→900Hz, 160ms, gain 0.316, pan 0

### `hand-coins` — HandCoins (aliases: `donate`)
- **Motion** (891 ms, hover/focus + press): Coins drop into the open palm one after another with a clink; the hand dips to receive them.
  - `c1` @ (16.4, 6.4), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → y -1.8 · 100ms cubic-bezier(.5,0,.85,.35) → rest · spring k520/c16 → rest
  - `c2` @ (9.8, 7.8), +60ms: 110ms cubic-bezier(.2,.8,.25,1) → y -1.6 · 100ms cubic-bezier(.5,0,.85,.35) → rest · spring k520/c16 → rest
  - `hand` @ (8, 18), +200ms: 70ms cubic-bezier(.2,.8,.25,1) → y 0.6 · spring k380/c14 → rest
- **Sound**: metal (bell metal) at 210ms, 2400Hz, 100ms, gain 0.2, pan 0; metal (bell metal) at 270ms, 2800Hz, 100ms, gain 0.18, pan 0

### `hand-heart` — HandHeart
- **Motion** (779 ms, hover/focus + press): The open hand lifts the heart, which gives a warm beat.
  - `h` @ (15.4, 6.6), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → y -1.4, s 1.1 · spring k357/c12 → rest
  - `hand` @ (8, 18), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → y -0.6 · spring k360/c14 → rest
- **Sound**: rubber (rubber / soft contact) at 120ms, 160Hz, 80ms, gain 0.3, pan 0

### `hand-helping` — HandHelping
- **Motion** (791 ms, hover/focus + press): The upper hand reaches down to meet the open palm, which lifts to help.
  - `up` @ (16, 6), +0ms: 140ms cubic-bezier(.2,.8,.25,1) → x -1, y 1.2 · spring k300/c13 → rest
  - `low` @ (8, 18), +60ms: 120ms cubic-bezier(.2,.8,.25,1) → y -0.8 · spring k340/c14 → rest
- **Sound**: pop (bubble) at 120ms, 400→600Hz, 70ms, gain 0.22, pan 0

### `handshake` — Handshake
- **Motion** (784 ms, hover/focus + press): The clasped hands shake twice — up, down — and hold.
  - `clasp` @ (12, 13), +0ms: 80ms cubic-bezier(.2,.8,.25,1) → y -0.8 · 80ms cubic-bezier(.2,.8,.25,1) → y 0.6 · 80ms cubic-bezier(.2,.8,.25,1) → y -0.4 · spring k420/c16 → rest
- **Sound**: rubber (rubber / soft contact) at 0ms, 220Hz, 50ms, gain 0.309, pan 0; rubber (rubber / soft contact) at 160ms, 220Hz, 50ms, gain 0.275, pan 0

### `heart` — Heart
- **Motion** (903 ms, hover/focus + press): Two restrained heartbeats — lub, dub — returning exactly to 1×.
  - `h` @ (12, 13), +0ms: 100ms cubic-bezier(.2,.8,.25,1) → s 1.14 · 90ms cubic-bezier(.2,.8,.25,1) → s 0.98 · 90ms cubic-bezier(.2,.8,.25,1) → s 1.09 · spring k320/c14 → rest
- **Sound**: rubber (rubber / soft contact) at 70ms, 140Hz, 80ms, gain 0.256, pan 0; rubber (rubber / soft contact) at 250ms, 120Hz, 90ms, gain 0.199, pan 0

### `heart-handshake` — HeartHandshake
- **Motion** (771 ms, hover/focus + press): Heart beats once as the hands inside squeeze together.
  - `h` @ (12, 13), +0ms: 100ms cubic-bezier(.2,.8,.25,1) → s 1.08 · spring k340/c14 → rest
  - `hands` @ (12, 12), +40ms: 110ms cubic-bezier(.2,.8,.25,1) → sx 0.88 · spring k380/c14 → rest
- **Sound**: rubber (rubber / soft contact) at 70ms, 150Hz, 80ms, gain 0.248, pan 0

### `house` — House (aliases: `home`)
- **Motion** (762 ms, hover/focus + press): The door swings open a small amount on its hinge and closes; the house stays put.
  - `door` @ (9.6, 18), +0ms: 160ms cubic-bezier(.2,.8,.25,1) → sx 0.35 · 60ms linear → sx 0.35 · 120ms cubic-bezier(.5,0,.85,.35) → rest · spring k520/c20 → rest
- **Sound**: wood (wood) at 0ms, 200Hz, 120ms, gain 0.266, pan 0; click (mechanical switch) at 340ms, 1600Hz, 12ms, gain 0.355, pan 0

### `leaf` — Leaf
- **Motion** (909 ms, hover/focus + press): Leaf flutters on its stem and settles.
  - `lf` @ (5, 19), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → r -9 · 110ms cubic-bezier(.2,.8,.25,1) → r 6 · spring k317/c12 → rest
- **Sound**: paper (paper) at 0ms, 2800Hz, 150ms, gain 0.313, pan 0

### `map-pin` — MapPin
- **Motion** (913 ms, hover/focus + press): Pin lifts, drops a few units onto the map, and settles with a tiny elastic squash.
  - `pin` @ (12, 21.3), +0ms: 130ms cubic-bezier(.2,.8,.25,1) → y -2.6 · 120ms cubic-bezier(.5,0,.85,.35) → rest · 60ms cubic-bezier(.2,.8,.25,1) → sy 0.9, sx 1.05 · spring k420/c14 → rest
- **Sound**: wood (wood) at 250ms, 640Hz, 55ms, gain 0.4, pan 0

### `package` — Package
- **Motion** (889 ms, hover/focus + press): Package is lifted and set down with one weighty bounce.
  - `box` @ (12, 21.4), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → y -1.8 · 110ms cubic-bezier(.5,0,.85,.35) → rest · 70ms cubic-bezier(.2,.8,.25,1) → sy 0.94, sx 1.03 · spring k420/c15 → rest
- **Sound**: thud (weighty impact) at 230ms, 120Hz, 110ms, gain 0.284, pan 0

### `shield-check` — ShieldCheck
- **Motion** (743 ms, hover/focus + press): Check stroke retracts and draws in with a crisp completion. Shield lifts slightly as if raised.
  - `sh` @ (12, 21), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → y -0.9 · spring k320/c14 → rest
  - `g` @ (12, 11.7), +90ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: metal (bell metal) at 120ms, 560Hz, 110ms, gain 0.18, pan 0; glass (glass) at 430ms, 2900Hz, 120ms, gain 0.4, pan 0

### `sprout` — Sprout
- **Motion** (906 ms, hover/focus + press): Sprout stretches up from the soil and its two leaves unfurl.
  - `st` @ (12, 21), +0ms: 160ms cubic-bezier(.5,0,.85,.35) → sy 0.85 · spring k280/c13 → rest
  - `l1` @ (12, 11), +100ms: 110ms cubic-bezier(.2,.8,.25,1) → r 14 · spring k361/c13 → rest
  - `l2` @ (12, 13.6), +150ms: 110ms cubic-bezier(.2,.8,.25,1) → r -14 · spring k361/c13 → rest
- **Sound**: pop (bubble) at 100ms, 360→560Hz, 60ms, gain 0.308, pan 0

### `tree-deciduous` — TreeDeciduous
- **Motion** (881 ms, hover/focus + press): Tree sways in the breeze from its trunk and settles.
  - `tr` @ (12, 21.4), +0ms: 180ms cubic-bezier(.6,0,.35,1) → r 5 · spring k299/c12 → rest
- **Sound**: air (air movement) at 0ms, 500→900Hz, 300ms, gain 0.209, pan 0

### `truck` — Truck
- **Motion** (944 ms, hover/focus + press): Truck rolls forward a short distance, then its suspension settles as it stops; the wheels bob.
  - `truck` @ (12, 16), +0ms: 200ms cubic-bezier(.6,0,.35,1) → x 1.6 · 80ms cubic-bezier(.2,.8,.25,1) → x 1.6, y 0.5, r 1.5 · spring k320/c13 → rest
  - `w1` @ (7, 18.2), +180ms: 60ms cubic-bezier(.2,.8,.25,1) → y -0.4 · spring k500/c16 → rest
  - `w2` @ (17, 18.2), +200ms: 60ms cubic-bezier(.2,.8,.25,1) → y -0.4 · spring k500/c16 → rest
- **Sound**: engine (motor hum) at 0ms, 55→70Hz, 300ms, gain 0.126, pan 0; rubber (rubber / soft contact) at 280ms, 160Hz, 60ms, gain 0.105, pan 0

### `user-round` — UserRound
- **Motion** (767 ms, hover/focus + press): Round avatar nods once; the shoulders stay grounded.
  - `head` @ (12, 12.4), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → y 1, s 0.96 · spring k360/c13 → rest
- **Sound**: pop (bubble) at 120ms, 440→660Hz, 70ms, gain 0.3, pan 0

### `users` — Users
- **Motion** (894 ms, hover/focus + press): Front person nods, then the one behind leans in to join — a group acknowledging.
  - `fh` @ (9, 11.8), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → y 0.9 · spring k360/c13 → rest
  - `back` @ (17, 20), +110ms: 120ms cubic-bezier(.2,.8,.25,1) → x -0.8, y 0.4 · spring k320/c13 → rest
- **Sound**: pop (bubble) at 110ms, 420→620Hz, 60ms, gain 0.26, pan -0.1; pop (bubble) at 230ms, 520→760Hz, 60ms, gain 0.22, pan 0.12

### `users-round` — UsersRound
- **Motion** (894 ms, hover/focus + press): Front avatar nods, then the second leans in beside it.
  - `fh` @ (9, 11.8), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → y 0.9 · spring k360/c13 → rest
  - `back` @ (17, 20), +110ms: 120ms cubic-bezier(.2,.8,.25,1) → x -0.8, y 0.4 · spring k320/c13 → rest
- **Sound**: pop (bubble) at 110ms, 440→640Hz, 60ms, gain 0.26, pan -0.1; pop (bubble) at 230ms, 540→780Hz, 60ms, gain 0.22, pan 0.12

### `wallet` — Wallet
- **Motion** (741 ms, hover/focus + press): Wallet flap flexes as it opens a crack and snaps shut on the clasp.
  - `w` @ (12, 20), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → sy 1.04, y -0.4 · spring k380/c14 → rest
  - `clasp` @ (17.4, 14), +60ms: 70ms cubic-bezier(.2,.8,.25,1) → s 1.8 · spring k420/c13 → rest
- **Sound**: click (mechanical switch) at 130ms, 1900Hz, 12ms, gain 0.3, pan 0

## 22. Gaming & esports websites

### `award` — Award
- **Motion** (795 ms, hover/focus + press): Medallion turns on its ribbon to flash its face, then settles front-on.
  - `med` @ (12, 8.8), +0ms: 150ms cubic-bezier(.5,0,.85,.35) → sx 0.1 · 170ms cubic-bezier(.2,.8,.25,1) → rest · spring k400/c18 → rest
  - `rib` @ (12, 18), +60ms: 110ms cubic-bezier(.2,.8,.25,1) → sy 1.05 · spring k360/c14 → rest
- **Sound**: metal (bell metal) at 150ms, 1600Hz, 180ms, gain 0.22, pan 0

### `calendar` — Calendar
- **Motion** (751 ms, hover/focus + press): Binding rings lift as a page turns, then the calendar settles.
  - `rings` @ (12, 4.6), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → y -1.2 · spring k380/c14 → rest
  - `cal` @ (12, 20.8), +60ms: 100ms cubic-bezier(.5,0,.85,.35) → sy 0.97 · spring k400/c15 → rest
- **Sound**: paper (paper) at 110ms, 3000Hz, 120ms, gain 0.32, pan 0

### `chess-bishop` — ChessBishop
- **Motion** (674 ms, hover/focus + press): Bishop glides along its diagonal and sets down.
  - `pc` @ (12, 20.6), +0ms: 140ms cubic-bezier(.2,.8,.25,1) → x 1, y -1 · 110ms cubic-bezier(.5,0,.85,.35) → rest · spring k520/c19 → rest
- **Sound**: wood (wood) at 250ms, 360Hz, 60ms, gain 0.32, pan 0

### `chess-king` — ChessKing
- **Motion** (725 ms, hover/focus + press): King steps a single deliberate square and settles.
  - `pc` @ (12, 20.6), +0ms: 160ms cubic-bezier(.2,.8,.25,1) → y -1.2 · 40ms linear → y -1.2 · 110ms cubic-bezier(.5,0,.85,.35) → rest · spring k540/c20 → rest
- **Sound**: wood (wood) at 200ms, 360Hz, 60ms, gain 0.32, pan 0

### `chess-knight` — ChessKnight
- **Motion** (744 ms, hover/focus + press): Knight hops in its L — up, then across — and lands.
  - `pc` @ (12, 20.6), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → y -1.8 · 110ms cubic-bezier(.2,.8,.25,1) → x 1, y -1.8 · 100ms cubic-bezier(.5,0,.85,.35) → rest · spring k520/c19 → rest
- **Sound**: wood (wood) at 220ms, 360Hz, 60ms, gain 0.32, pan 0

### `chess-pawn` — ChessPawn
- **Motion** (664 ms, hover/focus + press): Pawn makes its one modest step forward and sets down.
  - `pc` @ (12, 20.6), +0ms: 130ms cubic-bezier(.2,.8,.25,1) → x 0, y -1.6 · 110ms cubic-bezier(.5,0,.85,.35) → rest · spring k520/c19 → rest
- **Sound**: wood (wood) at 240ms, 360Hz, 60ms, gain 0.32, pan 0

### `chess-queen` — ChessQueen
- **Motion** (674 ms, hover/focus + press): Queen rises with a regal tilt and sets down with authority.
  - `pc` @ (12, 20.6), +0ms: 140ms cubic-bezier(.2,.8,.25,1) → y -1.4, r -5 · 110ms cubic-bezier(.5,0,.85,.35) → rest · spring k520/c19 → rest
- **Sound**: wood (wood) at 250ms, 360Hz, 60ms, gain 0.32, pan 0

### `chess-rook` — ChessRook
- **Motion** (664 ms, hover/focus + press): Rook slides straight along its file without lifting and settles.
  - `pc` @ (12, 20.6), +0ms: 140ms cubic-bezier(.2,.8,.25,1) → x 1.4 · 100ms cubic-bezier(.5,0,.85,.35) → rest · spring k520/c19 → rest
- **Sound**: wood (wood) at 240ms, 360Hz, 60ms, gain 0.32, pan 0

### `clock` — Clock
- **Motion** (944 ms, hover/focus + press): Minute hand sweeps one full hour and stops; the hour hand ticks once in response. Never spins endlessly.
  - `min` @ (12, 12), +0ms: 680ms cubic-bezier(.6,0,.35,1) → r 360 (ends on 360° symmetry)
  - `hr` @ (12, 12), +520ms: 80ms cubic-bezier(.2,.8,.25,1) → r 6 · spring k1370/c25.9 → rest
- **Sound**: tick (muted metal) at 0ms, 2700Hz, 30ms, gain 0.22, pan 0; tick (muted metal) at 670ms, 2400Hz, 40ms, gain 0.26, pan 0

### `crosshair` — Crosshair
- **Motion** (775 ms, hover/focus + press): Ticks pull inward as the crosshair tightens on its mark, then relax.
  - `ticks` @ (12, 12), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → s 0.84 · spring k380/c13 → rest
  - `ring` @ (12, 12), +30ms: 110ms cubic-bezier(.2,.8,.25,1) → s 0.92 · spring k380/c13 → rest
- **Sound**: click (mechanical switch) at 110ms, 2400Hz, 12ms, gain 0.353, pan 0

### `crown` — Crown
- **Motion** (829 ms, hover/focus + press): Crown is lifted and set down with a regal little tilt.
  - `cr` @ (12, 20.6), +0ms: 130ms cubic-bezier(.2,.8,.25,1) → y -1.6, r -6 · 110ms cubic-bezier(.5,0,.85,.35) → rest · spring k420/c15 → rest
- **Sound**: glass (glass) at 240ms, 2200Hz, 200ms, gain 0.24, pan 0

### `dice-1` — Dice1
- **Motion** (807 ms, hover/focus + press): Die tumbles a quarter turn with a hop and lands showing 1 again.
  - `die` @ (12, 12), +0ms: 150ms cubic-bezier(.2,.8,.25,1) → y -1.6, r 40.5 · 170ms cubic-bezier(.5,0,.85,.35) → r 90 · spring k520/c18 → r 90 (ends on 90° symmetry)
- **Sound**: wood (wood) at 320ms, 520Hz, 40ms, gain 0.3, pan 0; wood (wood) at 380ms, 600Hz, 30ms, gain 0.18, pan 0

### `dice-2` — Dice2
- **Motion** (807 ms, hover/focus + press): Die tumbles a half turn with a hop and lands showing 2 again.
  - `die` @ (12, 12), +0ms: 150ms cubic-bezier(.2,.8,.25,1) → y -1.6, r 81 · 170ms cubic-bezier(.5,0,.85,.35) → r 180 · spring k520/c18 → r 180 (ends on 180° symmetry)
- **Sound**: wood (wood) at 320ms, 520Hz, 40ms, gain 0.3, pan 0; wood (wood) at 380ms, 600Hz, 30ms, gain 0.18, pan 0

### `dice-3` — Dice3
- **Motion** (807 ms, hover/focus + press): Die tumbles a half turn with a hop and lands showing 3 again.
  - `die` @ (12, 12), +0ms: 150ms cubic-bezier(.2,.8,.25,1) → y -1.6, r 81 · 170ms cubic-bezier(.5,0,.85,.35) → r 180 · spring k520/c18 → r 180 (ends on 180° symmetry)
- **Sound**: wood (wood) at 320ms, 520Hz, 40ms, gain 0.3, pan 0; wood (wood) at 380ms, 600Hz, 30ms, gain 0.18, pan 0

### `dice-4` — Dice4
- **Motion** (807 ms, hover/focus + press): Die tumbles a quarter turn with a hop and lands showing 4 again.
  - `die` @ (12, 12), +0ms: 150ms cubic-bezier(.2,.8,.25,1) → y -1.6, r 40.5 · 170ms cubic-bezier(.5,0,.85,.35) → r 90 · spring k520/c18 → r 90 (ends on 90° symmetry)
- **Sound**: wood (wood) at 320ms, 520Hz, 40ms, gain 0.3, pan 0; wood (wood) at 380ms, 600Hz, 30ms, gain 0.18, pan 0

### `dice-5` — Dice5
- **Motion** (807 ms, hover/focus + press): Die tumbles a quarter turn with a hop and lands showing 5 again.
  - `die` @ (12, 12), +0ms: 150ms cubic-bezier(.2,.8,.25,1) → y -1.6, r 40.5 · 170ms cubic-bezier(.5,0,.85,.35) → r 90 · spring k520/c18 → r 90 (ends on 90° symmetry)
- **Sound**: wood (wood) at 320ms, 520Hz, 40ms, gain 0.3, pan 0; wood (wood) at 380ms, 600Hz, 30ms, gain 0.18, pan 0

### `dice-6` — Dice6
- **Motion** (807 ms, hover/focus + press): Die tumbles a half turn with a hop and lands showing 6 again.
  - `die` @ (12, 12), +0ms: 150ms cubic-bezier(.2,.8,.25,1) → y -1.6, r 81 · 170ms cubic-bezier(.5,0,.85,.35) → r 180 · spring k520/c18 → r 180 (ends on 180° symmetry)
- **Sound**: wood (wood) at 320ms, 520Hz, 40ms, gain 0.3, pan 0; wood (wood) at 380ms, 600Hz, 30ms, gain 0.18, pan 0

### `dices` — Dices
- **Motion** (857 ms, hover/focus + press): Both dice tumble with a hop, one after the other, and land.
  - `a` @ (8, 15.2), +0ms: 150ms cubic-bezier(.2,.8,.25,1) → y -1.4, r 40 · 150ms cubic-bezier(.5,0,.85,.35) → r 90 · spring k520/c18 → r 90 (ends on 90° symmetry)
  - `b` @ (17.6, 6.6), +90ms: 140ms cubic-bezier(.2,.8,.25,1) → y -1.2, r 80 · 140ms cubic-bezier(.5,0,.85,.35) → r 180 · spring k520/c18 → r 180 (ends on 180° symmetry)
- **Sound**: wood (wood) at 300ms, 520Hz, 40ms, gain 0.28, pan 0; wood (wood) at 370ms, 620Hz, 35ms, gain 0.24, pan 0

### `flame` — Flame
- **Motion** (893 ms, hover/focus + press): Flame flickers — a few restrained stretches and sways — then burns steady.
  - `fl` @ (12, 21.4), +0ms: 90ms cubic-bezier(.2,.8,.25,1) → sy 1.08, sx 0.95, r -3 · 90ms cubic-bezier(.2,.8,.25,1) → sy 0.96, sx 1.03, r 2 · 90ms cubic-bezier(.2,.8,.25,1) → sy 1.05, r -1 · spring k320/c14 → rest
  - `core` @ (12, 20), +40ms: 90ms cubic-bezier(.2,.8,.25,1) → sy 1.15 · spring k320/c12 → rest
- **Sound**: crackle (fire / crunch) at 0ms, 2600Hz, 260ms, gain 0.28, pan 0

### `gamepad` — Gamepad
- **Motion** (716 ms, hover/focus + press): Face buttons depress independently in a quick combo.
  - `b1` @ (15.4, 11), +0ms: 60ms cubic-bezier(.2,.8,.25,1) → s 1.8 · spring k480/c15 → rest
  - `b2` @ (17.6, 13.2), +90ms: 60ms cubic-bezier(.2,.8,.25,1) → s 1.8 · spring k480/c15 → rest
  - `pad` @ (12, 12), +0ms: 80ms cubic-bezier(.2,.8,.25,1) → r -3 · spring k380/c14 → rest
- **Sound**: click (mechanical switch) at 0ms, 2600Hz, 12ms, gain 0.321, pan 0; click (mechanical switch) at 90ms, 2900Hz, 12ms, gain 0.321, pan 0

### `gamepad-2` — Gamepad2
- **Motion** (737 ms, hover/focus + press): Buttons press in turn while the controller tilts with the action.
  - `b1` @ (15.6, 10.2), +0ms: 60ms cubic-bezier(.2,.8,.25,1) → s 1.8 · spring k480/c15 → rest
  - `b2` @ (17.4, 12), +80ms: 60ms cubic-bezier(.2,.8,.25,1) → s 1.8 · spring k480/c15 → rest
  - `pad` @ (12, 12), +0ms: 90ms cubic-bezier(.2,.8,.25,1) → r 4 · spring k360/c13 → rest
- **Sound**: click (mechanical switch) at 0ms, 2600Hz, 12ms, gain 0.2, pan 0; click (mechanical switch) at 80ms, 2900Hz, 12ms, gain 0.2, pan 0

### `gamepad-directional` — GamepadDirectional
- **Motion** (636 ms, hover/focus + press): D-pad rocks toward the right as it is pressed, then recentres.
  - `dp` @ (12, 12), +0ms: 70ms cubic-bezier(.2,.8,.25,1) → x 0.8, sx 0.96 · spring k480/c15 → rest
- **Sound**: click (mechanical switch) at 0ms, 2200Hz, 12ms, gain 0.6, pan 0

### `ghost` — Ghost
- **Motion** (945 ms, hover/focus + press): Ghost floats upward with a wavering hem and drifts back down.
  - `gh` @ (12, 12), +0ms: 200ms cubic-bezier(.6,0,.35,1) → y -1.6, sx 0.95 · 120ms cubic-bezier(.2,.8,.25,1) → y -1.2, sx 1.03 · spring k230/c12 → rest
- **Sound**: air (air movement) at 0ms, 300→520Hz, 320ms, gain 0.301, pan 0

### `headset` — Headset
- **Motion** (848 ms, hover/focus + press): Mic boom swings toward the mouth, ready to talk, and settles.
  - `boom` @ (20.4, 18), +0ms: 140ms cubic-bezier(.2,.8,.25,1) → r 14 · spring k280/c12 → rest
  - `r` @ (18.5, 16), +0ms: 90ms cubic-bezier(.2,.8,.25,1) → s 1.06 · spring k420/c14 → rest
- **Sound**: click (mechanical switch) at 0ms, 1800Hz, 12ms, gain 0.25, pan 0; digital (restrained digital tone) at 80ms, 740Hz notes 0,5, 55ms, gain 0.16, pan 0

### `joystick` — Joystick
- **Motion** (884 ms, hover/focus + press): Stick moves within its bounds — left, then right — and recentres.
  - `stick` @ (12, 16), +0ms: 100ms cubic-bezier(.2,.8,.25,1) → r -14 · 120ms cubic-bezier(.2,.8,.25,1) → r 12 · spring k320/c13 → rest
- **Sound**: tick (muted metal) at 100ms, 2000Hz, 25ms, gain 0.257, pan 0; tick (muted metal) at 220ms, 2300Hz, 25ms, gain 0.257, pan 0

### `medal` — Medal
- **Motion** (857 ms, hover/focus + press): Medal swings on its ribbon like a pendulum and settles.
  - `med` @ (12, 3), +0ms: 140ms cubic-bezier(.2,.8,.25,1) → r 12 · spring k384/c12 → rest
- **Sound**: metal (bell metal) at 0ms, 1800Hz, 160ms, gain 0.453, pan 0

### `monitor` — Monitor
- **Motion** (791 ms, hover/focus + press): Display tilts back on its stand and rights itself.
  - `scr` @ (12, 20.4), +0ms: 140ms cubic-bezier(.2,.8,.25,1) → sy 0.95, y -0.3 · spring k300/c13 → rest
- **Sound**: click (mechanical switch) at 0ms, 2000Hz, 12ms, gain 0.25, pan 0; digital (restrained digital tone) at 60ms, 660Hz notes 0,7, 60ms, gain 0.2, pan 0

### `podium` — Podium
- **Motion** (873 ms, hover/focus + press): The steps rise into place — third, second, then first — like a ceremony.
  - `third` @ (18.4, 20.6), +0ms: 100ms cubic-bezier(.5,0,.85,.35) → sy 0.7 · spring k400/c14 → rest
  - `second` @ (5.6, 20.6), +80ms: 100ms cubic-bezier(.5,0,.85,.35) → sy 0.7 · spring k400/c14 → rest
  - `first` @ (12, 20.6), +160ms: 100ms cubic-bezier(.5,0,.85,.35) → sy 0.7 · spring k400/c14 → rest
- **Sound**: digital (restrained digital tone) at 0ms, 523Hz, 50ms, gain 0.14, pan 0; digital (restrained digital tone) at 80ms, 659Hz, 50ms, gain 0.14, pan 0; digital (restrained digital tone) at 160ms, 784Hz, 70ms, gain 0.16, pan 0

### `rocket` — Rocket
- **Motion** (945 ms, hover/focus + press): Rocket launches up along its heading as the exhaust flares, then eases back to the pad.
  - `rk` @ (12, 12), +0ms: 90ms cubic-bezier(.5,0,.85,.35) → x -0.4, y 0.4 · 220ms cubic-bezier(.2,.8,.25,1) → x 1.6, y -1.6 · spring k200/c13 → rest
  - `flame` @ (6, 18), +60ms: 90ms cubic-bezier(.2,.8,.25,1) → s 1.4 · spring k357/c12 → rest
- **Sound**: air (air movement) at 60ms, 300→1600Hz, 300ms, gain 0.153, pan -0.05→0.15; engine (motor hum) at 0ms, 60→120Hz, 260ms, gain 0.082, pan 0

### `shield` — Shield
- **Motion** (794 ms, hover/focus + press): Shield lifts and braces, landing with a firm metallic settle.
  - `sh` @ (12, 21), +0ms: 130ms cubic-bezier(.2,.8,.25,1) → y -1.3, s 1.03 · spring k320/c13 → rest
- **Sound**: metal (bell metal) at 170ms, 520Hz, 170ms, gain 0.26, pan 0

### `skull` — Skull
- **Motion** (736 ms, hover/focus + press): Skull chatters twice — a quick double nod — and stills.
  - `sk` @ (12, 20), +0ms: 60ms cubic-bezier(.2,.8,.25,1) → y 0.6 · 60ms cubic-bezier(.2,.8,.25,1) → rest · 60ms cubic-bezier(.2,.8,.25,1) → y 0.6 · spring k480/c16 → rest
- **Sound**: wood (wood) at 0ms, 700Hz, 25ms, gain 0.502, pan 0; wood (wood) at 120ms, 700Hz, 25ms, gain 0.452, pan 0

### `swords` — Swords
- **Motion** (733 ms, hover/focus + press): Swords draw apart and clash together, ringing as they meet.
  - `a` @ (12, 17), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → r -10 · 70ms cubic-bezier(.5,0,.85,.35) → rest · spring k520/c16 → rest
  - `b` @ (12, 17), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → r 10 · 70ms cubic-bezier(.5,0,.85,.35) → rest · spring k520/c16 → rest
- **Sound**: metal (bell metal) at 190ms, 1800Hz, 220ms, gain 0.148, pan 0

### `target` — Target
- **Motion** (813 ms, hover/focus + press): Bullseye: the centre takes the hit and the rings ripple outward in turn.
  - `c` @ (12, 12), +0ms: 70ms cubic-bezier(.5,0,.85,.35) → s 0.6 · spring k420/c12 → rest
  - `m` @ (12, 12), +60ms: 80ms cubic-bezier(.2,.8,.25,1) → s 1.08 · spring k400/c14 → rest
  - `o` @ (12, 12), +120ms: 80ms cubic-bezier(.2,.8,.25,1) → s 1.05 · spring k400/c14 → rest
- **Sound**: thud (weighty impact) at 0ms, 160Hz, 70ms, gain 0.6, pan 0; wood (wood) at 10ms, 700Hz, 30ms, gain 0.6, pan 0

### `timer` — Timer
- **Motion** (730 ms, hover/focus + press): Start button presses, then the hand sweeps one full lap and stops.
  - `btn` @ (12, 2.8), +0ms: 80ms cubic-bezier(.5,0,.85,.35) → y 1 · spring k520/c20 → rest
  - `hand` @ (12, 13.6), +90ms: 640ms cubic-bezier(.6,0,.35,1) → r 360 (ends on 360° symmetry)
- **Sound**: click (mechanical switch) at 80ms, 2400Hz, 12ms, gain 0.199, pan 0; tick (muted metal) at 720ms, 2600Hz, 35ms, gain 0.142, pan 0

### `trophy` — Trophy
- **Motion** (839 ms, hover/focus + press): Trophy is raised in victory — a lift and small tilt — and set back down.
  - `cup` @ (12, 20.6), +0ms: 140ms cubic-bezier(.2,.8,.25,1) → y -1.4, r -4 · 110ms cubic-bezier(.5,0,.85,.35) → rest · spring k420/c15 → rest
- **Sound**: digital (restrained digital tone) at 0ms, 784Hz notes 0,4,7,12, 55ms, gain 0.088, pan 0; metal (bell metal) at 250ms, 2400Hz, 120ms, gain 0.059, pan 0

### `users` — Users
- **Motion** (894 ms, hover/focus + press): Front person nods, then the one behind leans in to join — a group acknowledging.
  - `fh` @ (9, 11.8), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → y 0.9 · spring k360/c13 → rest
  - `back` @ (17, 20), +110ms: 120ms cubic-bezier(.2,.8,.25,1) → x -0.8, y 0.4 · spring k320/c13 → rest
- **Sound**: pop (bubble) at 110ms, 420→620Hz, 60ms, gain 0.26, pan -0.1; pop (bubble) at 230ms, 520→760Hz, 60ms, gain 0.22, pan 0.12

### `users-round` — UsersRound
- **Motion** (894 ms, hover/focus + press): Front avatar nods, then the second leans in beside it.
  - `fh` @ (9, 11.8), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → y 0.9 · spring k360/c13 → rest
  - `back` @ (17, 20), +110ms: 120ms cubic-bezier(.2,.8,.25,1) → x -0.8, y 0.4 · spring k320/c13 → rest
- **Sound**: pop (bubble) at 110ms, 440→640Hz, 60ms, gain 0.26, pan -0.1; pop (bubble) at 230ms, 540→780Hz, 60ms, gain 0.22, pan 0.12

### `zap` — Zap
- **Motion** (598 ms, hover/focus + press): Bolt strikes: a quick drop with a sharp scale snap, then it settles — no flashing.
  - `z` @ (12, 12), +0ms: 70ms cubic-bezier(.2,.8,.25,1) → y -1.4, s 0.9 · spring k560/c16 → rest
- **Sound**: spark (electric) at 0ms, 4200Hz, 80ms, gain 0.6, pan 0

## 23. Essential mobile-app icons

### `arrow-left` — ArrowLeft
- **Motion** (863 ms, hover/focus + press): Arrow draws back slightly, then travels left a short distance and springs home.
  - `ar` @ (12, 12), +0ms: 90ms cubic-bezier(.5,0,.85,.35) → x 0.7 · 150ms cubic-bezier(.2,.8,.25,1) → x -2.2 · spring k320/c14 → rest
- **Sound**: air (air movement) at 90ms, 700→1900Hz, 150ms, gain 0.22, pan 0.075→-0.15

### `arrow-right` — ArrowRight
- **Motion** (863 ms, hover/focus + press): Arrow draws back slightly, then travels right a short distance and springs home.
  - `ar` @ (12, 12), +0ms: 90ms cubic-bezier(.5,0,.85,.35) → x -0.7 · 150ms cubic-bezier(.2,.8,.25,1) → x 2.2 · spring k320/c14 → rest
- **Sound**: air (air movement) at 90ms, 700→1900Hz, 150ms, gain 0.22, pan -0.075→0.15

### `battery` — Battery
- **Motion** (765 ms, hover/focus + press): Charge level tops up toward full and settles back to its reading.
  - `lvl` @ (6, 12), +0ms: 200ms cubic-bezier(.6,0,.35,1) → sx 1.8 · spring k260/c15 → rest
- **Sound**: digital (restrained digital tone) at 0ms, 784Hz notes 0,4,7, 50ms, gain 0.14, pan 0

### `battery-charging` — BatteryCharging
- **Motion** (771 ms, hover/focus + press): Lightning bolt pulses as current flows into the cell.
  - `bolt` @ (11, 12), +0ms: 80ms cubic-bezier(.2,.8,.25,1) → s 1.25 · 80ms cubic-bezier(.2,.8,.25,1) → s 0.95 · spring k420/c13 → rest
- **Sound**: spark (electric) at 0ms, 4200Hz, 60ms, gain 0.2, pan 0; digital (restrained digital tone) at 80ms, 1318Hz, 40ms, gain 0.12, pan 0

### `bell` — Bell
- **Motion** (878 ms, hover/focus + press): Bell body swings from its hanger; the clapper follows with a smaller, delayed arc.
  - `body` @ (12, 3.4), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → r 14 · spring k250/c12 → rest
  - `clapper` @ (12, 8), +70ms: 140ms cubic-bezier(.2,.8,.25,1) → r -11 · spring k346/c12 → rest
- **Sound**: metal (bell metal) at 90ms, 1250Hz, 420ms, gain 0.134, pan -0.12→0.12

### `bluetooth` — Bluetooth
- **Motion** (550 ms, hover/focus + press): The rune redraws in one continuous stroke as the devices pair.
  - `bt` @ (12, 12), +0ms: 50ms cubic-bezier(.5,0,.85,.35) → draw 0 · 500ms cubic-bezier(.6,0,.35,1) → rest
- **Sound**: digital (restrained digital tone) at 510ms, 1046Hz notes 0,7, 60ms, gain 0.18, pan 0

### `bookmark` — Bookmark
- **Motion** (820 ms, hover/focus + press): Ribbon dips as it is placed between pages and settles.
  - `bm` @ (12, 3), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → sy 1.09 · spring k393/c12 → rest
- **Sound**: paper (paper) at 70ms, 3600Hz, 70ms, gain 0.3, pan 0

### `calendar` — Calendar
- **Motion** (751 ms, hover/focus + press): Binding rings lift as a page turns, then the calendar settles.
  - `rings` @ (12, 4.6), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → y -1.2 · spring k380/c14 → rest
  - `cal` @ (12, 20.8), +60ms: 100ms cubic-bezier(.5,0,.85,.35) → sy 0.97 · spring k400/c15 → rest
- **Sound**: paper (paper) at 110ms, 3000Hz, 120ms, gain 0.32, pan 0

### `camera` — Camera
- **Motion** (675 ms, hover/focus + press): Shutter fires: the aperture snaps closed and reopens; the body stays stable.
  - `lens` @ (12, 13.2), +0ms: 60ms cubic-bezier(.5,0,.85,.35) → s 0.45 · 40ms linear → s 0.45 · spring k460/c15 → rest
- **Sound**: click (mechanical switch) at 0ms, 2600Hz, 12ms, gain 0.4, pan 0; click (mechanical switch) at 100ms, 2000Hz, 12ms, gain 0.32, pan 0

### `check` — Check
- **Motion** (380 ms, hover/focus + press): Check stroke retracts and draws in with a crisp completion.
  - `ck` @ (12, 12), +0ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: glass (glass) at 340ms, 2900Hz, 120ms, gain 0.38, pan 0

### `chevron-down` — ChevronDown
- **Motion** (757 ms, hover/focus + press): Chevron nudges down — the direction it points — and springs back with a small overshoot.
  - `ch` @ (12, 12), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → y 1.9 · spring k360/c13 → rest
- **Sound**: tick (muted metal) at 110ms, 2600Hz, 35ms, gain 0.22, pan 0

### `chevron-left` — ChevronLeft
- **Motion** (757 ms, hover/focus + press): Chevron nudges left — the direction it points — and springs back with a small overshoot.
  - `ch` @ (12, 12), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → x -1.9 · spring k360/c13 → rest
- **Sound**: tick (muted metal) at 110ms, 2600Hz, 35ms, gain 0.22, pan 0

### `chevron-right` — ChevronRight
- **Motion** (757 ms, hover/focus + press): Chevron nudges right — the direction it points — and springs back with a small overshoot.
  - `ch` @ (12, 12), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → x 1.9 · spring k360/c13 → rest
- **Sound**: tick (muted metal) at 110ms, 2600Hz, 35ms, gain 0.22, pan 0

### `clock` — Clock
- **Motion** (944 ms, hover/focus + press): Minute hand sweeps one full hour and stops; the hour hand ticks once in response. Never spins endlessly.
  - `min` @ (12, 12), +0ms: 680ms cubic-bezier(.6,0,.35,1) → r 360 (ends on 360° symmetry)
  - `hr` @ (12, 12), +520ms: 80ms cubic-bezier(.2,.8,.25,1) → r 6 · spring k1370/c25.9 → rest
- **Sound**: tick (muted metal) at 0ms, 2700Hz, 30ms, gain 0.22, pan 0; tick (muted metal) at 670ms, 2400Hz, 40ms, gain 0.26, pan 0

### `copy` — Copy
- **Motion** (692 ms, hover/focus + press): Front sheet peels away down-right — a duplicate made — and slides back into register.
  - `front` @ (14.4, 14.4), +0ms: 150ms cubic-bezier(.2,.8,.25,1) → x 1.4, y 1.4 · spring k320/c15 → rest
  - `back` @ (12, 12), +40ms: 120ms cubic-bezier(.2,.8,.25,1) → x -0.6, y -0.6 · spring k320/c15 → rest
- **Sound**: paper (paper) at 0ms, 3000Hz, 110ms, gain 0.444, pan 0

### `download` — Download
- **Motion** (875 ms, hover/focus + press): Arrow lifts, then travels down into the tray, which gives a subtle impact squash.
  - `ar` @ (12, 10), +0ms: 100ms cubic-bezier(.2,.8,.25,1) → y -1 · 150ms cubic-bezier(.5,0,.85,.35) → y 2.2 · spring k420/c15 → rest
  - `tray` @ (12, 20), +240ms: 60ms cubic-bezier(.2,.8,.25,1) → sy 0.88 · spring k460/c15 → rest
- **Sound**: air (air movement) at 100ms, 1800→600Hz, 150ms, gain 0.22, pan 0; rubber (rubber / soft contact) at 250ms, 180Hz, 70ms, gain 0.32, pan 0

### `ellipsis` — Ellipsis (aliases: `more-horizontal`)
- **Motion** (823 ms, hover/focus + press): Dots hop in a quick left-to-right wave, as if more is waiting.
  - `a` @ (5.5, 12), +0ms: 100ms cubic-bezier(.2,.8,.25,1) → y -2 · spring k420/c14 → rest
  - `b` @ (12, 12), +60ms: 100ms cubic-bezier(.2,.8,.25,1) → y -2 · spring k420/c14 → rest
  - `c` @ (18.5, 12), +120ms: 100ms cubic-bezier(.2,.8,.25,1) → y -2 · spring k420/c14 → rest
- **Sound**: pop (bubble) at 100ms, 700→900Hz, 30ms, gain 0.285, pan 0; pop (bubble) at 160ms, 820→1040Hz, 30ms, gain 0.285, pan 0; pop (bubble) at 220ms, 940→1180Hz, 30ms, gain 0.285, pan 0

### `ellipsis-vertical` — EllipsisVertical (aliases: `more-vertical`)
- **Motion** (813 ms, hover/focus + press): Dots swell in a quick top-to-bottom ripple, hinting at a menu below.
  - `a` @ (12, 5.5), +0ms: 90ms cubic-bezier(.2,.8,.25,1) → s 1.6 · spring k420/c14 → rest
  - `b` @ (12, 12), +60ms: 90ms cubic-bezier(.2,.8,.25,1) → s 1.6 · spring k420/c14 → rest
  - `c` @ (12, 18.5), +120ms: 90ms cubic-bezier(.2,.8,.25,1) → s 1.6 · spring k420/c14 → rest
- **Sound**: pop (bubble) at 90ms, 940→1180Hz, 30ms, gain 0.288, pan 0; pop (bubble) at 150ms, 820→1040Hz, 30ms, gain 0.288, pan 0; pop (bubble) at 210ms, 700→900Hz, 30ms, gain 0.288, pan 0

### `heart` — Heart
- **Motion** (903 ms, hover/focus + press): Two restrained heartbeats — lub, dub — returning exactly to 1×.
  - `h` @ (12, 13), +0ms: 100ms cubic-bezier(.2,.8,.25,1) → s 1.14 · 90ms cubic-bezier(.2,.8,.25,1) → s 0.98 · 90ms cubic-bezier(.2,.8,.25,1) → s 1.09 · spring k320/c14 → rest
- **Sound**: rubber (rubber / soft contact) at 70ms, 140Hz, 80ms, gain 0.256, pan 0; rubber (rubber / soft contact) at 250ms, 120Hz, 90ms, gain 0.199, pan 0

### `house` — House (aliases: `home`)
- **Motion** (762 ms, hover/focus + press): The door swings open a small amount on its hinge and closes; the house stays put.
  - `door` @ (9.6, 18), +0ms: 160ms cubic-bezier(.2,.8,.25,1) → sx 0.35 · 60ms linear → sx 0.35 · 120ms cubic-bezier(.5,0,.85,.35) → rest · spring k520/c20 → rest
- **Sound**: wood (wood) at 0ms, 200Hz, 120ms, gain 0.266, pan 0; click (mechanical switch) at 340ms, 1600Hz, 12ms, gain 0.355, pan 0

### `image` — Image
- **Motion** (923 ms, hover/focus + press): Sun rises over the hills inside the frame and settles in place.
  - `sun` @ (9, 8.8), +0ms: 110ms cubic-bezier(.5,0,.85,.35) → y 1.6 · 220ms cubic-bezier(.2,.8,.25,1) → y -0.7 · spring k240/c14 → rest
- **Sound**: glass (glass) at 290ms, 2400Hz, 160ms, gain 0.24, pan 0

### `map-pin` — MapPin
- **Motion** (913 ms, hover/focus + press): Pin lifts, drops a few units onto the map, and settles with a tiny elastic squash.
  - `pin` @ (12, 21.3), +0ms: 130ms cubic-bezier(.2,.8,.25,1) → y -2.6 · 120ms cubic-bezier(.5,0,.85,.35) → rest · 60ms cubic-bezier(.2,.8,.25,1) → sy 0.9, sx 1.05 · spring k420/c14 → rest
- **Sound**: wood (wood) at 250ms, 640Hz, 55ms, gain 0.4, pan 0

### `menu` — Menu
- **Motion** (796 ms, hover/focus + press): The three lines slide right in a staggered cascade, like a list sliding open, and settle.
  - `a` @ (12, 6.5), +0ms: 110ms cubic-bezier(.2,.8,.25,1) → x 1.8 · spring k360/c15 → rest
  - `b` @ (12, 12), +50ms: 110ms cubic-bezier(.2,.8,.25,1) → x 1.8 · spring k360/c15 → rest
  - `c` @ (12, 17.5), +100ms: 110ms cubic-bezier(.2,.8,.25,1) → x 1.8 · spring k360/c15 → rest
- **Sound**: paper (paper) at 0ms, 3800Hz, 120ms, gain 0.356, pan 0

### `mic` — Mic
- **Motion** (773 ms, hover/focus + press): Capsule bobs as it picks up a voice; the stand stays put.
  - `cap` @ (12, 14), +0ms: 80ms cubic-bezier(.2,.8,.25,1) → y -0.9 · 80ms cubic-bezier(.2,.8,.25,1) → y 0.4 · spring k400/c14 → rest
- **Sound**: pop (bubble) at 0ms, 300→420Hz, 60ms, gain 0.6, pan 0

### `mic-off` — MicOff
- **Motion** (681 ms, hover/focus + press): Disable slash draws across with a knockout gap; the object settles still. Capsule bobs once.
  - `cap` @ (12, 14), +0ms: 90ms cubic-bezier(.2,.8,.25,1) → y -0.7 · spring k400/c15 → rest
  - `off` @ (12, 12), +0ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 300ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: click (mechanical switch) at 350ms, 1500Hz, 12ms, gain 0.162, pan 0; rubber (rubber / soft contact) at 380ms, 120Hz, 70ms, gain 0.116, pan 0

### `minus` — Minus
- **Motion** (615 ms, hover/focus + press): Minus contracts toward its centre — something removed — and springs back to full width.
  - `mi` @ (12, 12), +0ms: 110ms cubic-bezier(.5,0,.85,.35) → sx 0.2 · spring k340/c17 → rest
- **Sound**: pop (bubble) at 110ms, 720→420Hz, 60ms, gain 0.34, pan 0

### `moon` — Moon
- **Motion** (908 ms, hover/focus + press): Crescent rocks gently like a cradle and settles.
  - `m` @ (12, 12), +0ms: 200ms cubic-bezier(.6,0,.35,1) → r -14 · spring k284/c12 → rest
- **Sound**: glass (glass) at 0ms, 1320Hz, 260ms, gain 0.594, pan 0

### `pencil` — Pencil
- **Motion** (752 ms, hover/focus + press): Pencil writes three short zig-zag strokes with its tip and lifts.
  - `pc` @ (6, 18), +0ms: 80ms cubic-bezier(.2,.8,.25,1) → x -0.8, y 0.7 · 80ms cubic-bezier(.2,.8,.25,1) → x 0.5, y 0 · 80ms cubic-bezier(.2,.8,.25,1) → x -0.6, y 0.6 · spring k320/c17 → rest
- **Sound**: scratch (pen on paper) at 40ms, 4200Hz, 230ms, gain 0.32, pan 0

### `plus` — Plus
- **Motion** (410 ms, hover/focus + press): Plus retracts and redraws — vertical stroke first, then horizontal — and settles with a soft pop.
  - `pl` @ (12, 12), +0ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 330ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: pop (bubble) at 330ms, 560→980Hz, 60ms, gain 0.38, pan 0

### `refresh-cw` — RefreshCw
- **Motion** (620 ms, hover/focus + press): Both arrows travel half a turn clockwise with mechanical easing and lock on their symmetry.
  - `rf` @ (12, 12), +0ms: 620ms cubic-bezier(.6,0,.35,1) → r 180 (ends on 180° symmetry)
- **Sound**: air (air movement) at 0ms, 700→1500Hz, 420ms, gain 0.18, pan 0; tick (muted metal) at 600ms, 2400Hz, 35ms, gain 0.22, pan 0

### `search` — Search
- **Motion** (911 ms, hover/focus + press): Lens makes one purposeful scanning arc; the handle follows rigidly.
  - `lens` @ (10.6, 10.6), +0ms: 160ms cubic-bezier(.6,0,.35,1) → x -1.1, y -0.6 · 190ms cubic-bezier(.6,0,.35,1) → x 1, y 0.3 · spring k240/c15 → rest
- **Sound**: glass (glass) at 350ms, 3200Hz, 70ms, gain 0.28, pan -0.1→0.1

### `settings` — Settings
- **Motion** (520 ms, hover/focus + press): Gear turns exactly one tooth (45°) with mechanical easing and locks into place.
  - `gear` @ (12, 12), +0ms: 520ms cubic-bezier(.75,0,.2,1) → r 45 (ends on 45° symmetry)
- **Sound**: tick (muted metal) at 60ms, 1900Hz, 40ms, gain 0.178, pan 0; tick (muted metal) at 490ms, 1600Hz, 55ms, gain 0.211, pan 0

### `share-2` — Share2
- **Motion** (925 ms, hover/focus + press): Source node pulses; the signal travels along both links and each recipient node pops in turn.
  - `src` @ (6, 12), +0ms: 90ms cubic-bezier(.2,.8,.25,1) → s 1.2 · spring k380/c13 → rest
  - `n1` @ (18, 5.6), +140ms: 90ms cubic-bezier(.2,.8,.25,1) → s 1.22 · spring k380/c13 → rest
  - `n2` @ (18, 18.4), +200ms: 90ms cubic-bezier(.2,.8,.25,1) → s 1.22 · spring k380/c13 → rest
- **Sound**: pop (bubble) at 90ms, 520→700Hz, 50ms, gain 0.26, pan -0.15; pop (bubble) at 230ms, 700→980Hz, 50ms, gain 0.24, pan 0.15; pop (bubble) at 290ms, 640→900Hz, 50ms, gain 0.24, pan 0.15

### `shopping-bag` — ShoppingBag
- **Motion** (840 ms, hover/focus + press): Bag is lifted a little; its handles flex under the weight and it settles.
  - `bag` @ (12, 20), +0ms: 130ms cubic-bezier(.2,.8,.25,1) → y -1.4 · spring k300/c13 → rest
  - `h` @ (12, 7.6), +30ms: 110ms cubic-bezier(.2,.8,.25,1) → sy 1.12 · spring k300/c12 → rest
- **Sound**: paper (paper) at 0ms, 2200Hz, 140ms, gain 0.385, pan 0

### `shopping-cart` — ShoppingCart
- **Motion** (730 ms, hover/focus + press): Cart nudges forward and the basket leans back on the push; the wheels bounce and it rolls back to rest.
  - `cart` @ (12, 19), +0ms: 150ms cubic-bezier(.2,.8,.25,1) → x 1.6, r -3 · spring k260/c14 → rest
  - `w1` @ (9, 19.6), +80ms: 60ms cubic-bezier(.2,.8,.25,1) → y -0.5 · spring k500/c16 → rest
  - `w2` @ (17, 19.6), +110ms: 60ms cubic-bezier(.2,.8,.25,1) → y -0.5 · spring k500/c16 → rest
- **Sound**: rubber (rubber / soft contact) at 140ms, 220Hz, 50ms, gain 0.22, pan 0; rubber (rubber / soft contact) at 170ms, 250Hz, 50ms, gain 0.2, pan 0; tick (muted metal) at 0ms, 2600Hz, 30ms, gain 0.14, pan 0

### `smartphone` — Smartphone
- **Motion** (588 ms, hover/focus + press): Phone buzzes: a short, small sideways vibration, then still.
  - `ph` @ (12, 12), +0ms: 40ms cubic-bezier(.2,.8,.25,1) → x -0.5 · 40ms cubic-bezier(.2,.8,.25,1) → x 0.5 · 40ms cubic-bezier(.2,.8,.25,1) → x -0.5 · 40ms cubic-bezier(.2,.8,.25,1) → x 0.4 · spring k500/c20 → rest
- **Sound**: engine (motor hum) at 0ms, 120→110Hz, 170ms, gain 0.283, pan 0

### `sun` — Sun
- **Motion** (831 ms, hover/focus + press): Rays turn one step (45°) and lock while the core gives a warm breath.
  - `rays` @ (12, 12), +0ms: 160ms cubic-bezier(.2,.8,.25,1) → s 1.1, r 16 · spring k220/c13 → r 45 (ends on 45° symmetry)
  - `core` @ (12, 12), +40ms: 140ms cubic-bezier(.2,.8,.25,1) → s 1.12 · spring k300/c13 → rest
- **Sound**: glass (glass) at 180ms, 2100Hz, 220ms, gain 0.22, pan 0

### `trash` — Trash (aliases: `trash-2`)
- **Motion** (743 ms, hover/focus + press): Lid pivots open on its right hinge, holds, and drops shut; the can stays anchored.
  - `lid` @ (20.2, 6), +0ms: 160ms cubic-bezier(.2,.8,.25,1) → r -24 · 70ms linear → r -24 · 110ms cubic-bezier(.5,0,.85,.35) → rest · spring k560/c22 → rest
- **Sound**: tick (muted metal) at 60ms, 1300Hz, 40ms, gain 0.2, pan 0; metal (bell metal) at 340ms, 680Hz, 140ms, gain 0.3, pan 0

### `upload` — Upload
- **Motion** (814 ms, hover/focus + press): Arrow dips into the tray, then rises with a soft lift and settles.
  - `ar` @ (12, 10), +0ms: 100ms cubic-bezier(.5,0,.85,.35) → y 1 · 170ms cubic-bezier(.2,.8,.25,1) → y -1.8 · spring k300/c15 → rest
  - `tray` @ (12, 20), +70ms: 60ms cubic-bezier(.2,.8,.25,1) → sy 0.9 · spring k460/c15 → rest
- **Sound**: air (air movement) at 100ms, 600→2000Hz, 190ms, gain 0.24, pan 0

### `user` — User
- **Motion** (767 ms, hover/focus + press): Head gives a single friendly nod; shoulders stay grounded.
  - `head` @ (12, 12.4), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → y 1, r 0 · spring k360/c13 → rest
- **Sound**: pop (bubble) at 120ms, 420→640Hz, 70ms, gain 0.32, pan 0

### `user-round` — UserRound
- **Motion** (767 ms, hover/focus + press): Round avatar nods once; the shoulders stay grounded.
  - `head` @ (12, 12.4), +0ms: 120ms cubic-bezier(.2,.8,.25,1) → y 1, s 0.96 · spring k360/c13 → rest
- **Sound**: pop (bubble) at 120ms, 440→660Hz, 70ms, gain 0.3, pan 0

### `volume-2` — Volume2
- **Motion** (823 ms, hover/focus + press): Speaker pumps and both waves ripple outward in turn.
  - `spk` @ (7, 12), +0ms: 70ms cubic-bezier(.2,.8,.25,1) → sx 0.9 · spring k460/c14 → rest
  - `w0` @ (12, 12), +50ms: 80ms cubic-bezier(.2,.8,.25,1) → x 0.8 · spring k400/c13 → rest
  - `w1` @ (12, 12), +120ms: 80ms cubic-bezier(.2,.8,.25,1) → x 0.8 · spring k400/c13 → rest
- **Sound**: pluck (plucked string) at 0ms, 220Hz, 160ms, gain 0.359, pan 0

### `wifi` — Wifi
- **Motion** (873 ms, hover/focus + press): Signal bars light up from the dot outward, arc by arc.
  - `dot` @ (12, 19), +0ms: 70ms cubic-bezier(.2,.8,.25,1) → s 1.5 · spring k420/c13 → rest
  - `a1` @ (12, 19), +60ms: 80ms cubic-bezier(.2,.8,.25,1) → s 1.08 · spring k400/c14 → rest
  - `a2` @ (12, 19), +120ms: 80ms cubic-bezier(.2,.8,.25,1) → s 1.08 · spring k400/c14 → rest
  - `a3` @ (12, 19), +180ms: 80ms cubic-bezier(.2,.8,.25,1) → s 1.08 · spring k400/c14 → rest
- **Sound**: digital (restrained digital tone) at 0ms, 1046Hz notes 0,4,7, 50ms, gain 0.16, pan 0

### `x` — X
- **Motion** (400 ms, hover/focus + press): The two strokes redraw in sequence and cross — decisive, with no aggressive shake.
  - `x` @ (12, 12), +0ms: 80ms cubic-bezier(.5,0,.85,.35) → draw 0 · 320ms cubic-bezier(.2,.8,.25,1) → rest
- **Sound**: wood (wood) at 240ms, 380Hz, 45ms, gain 0.3, pan 0; wood (wood) at 380ms, 330Hz, 55ms, gain 0.34, pan 0
