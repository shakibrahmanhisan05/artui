# Sound

Sound is an optional layer. It is never the only signal: every cue duplicates something already visible or announced.

## Defaults and controls

- Off by default. `setSoundEnabled(true)` (usually from a user-facing toggle) turns it on, and `setSoundVolume(0–1)` sets the level.
- No `AudioContext` is created before a user gesture. One shared context serves the whole page, and SSR never creates one.
- If the context is suspended or Web Audio is unsupported, cues are **dropped, never queued**. A late sound would be wrong.

## Cues

`tap`, `select`, `toggle-on`, `toggle-off`, `open`, `close`, `navigate`, `success`, `error`, `warning`, `drop`, `complete`, `delete`. All are synthesised (oscillators, filtered noise and envelopes written for ArtUI). There are no samples and no borrowed sounds.

## Limits

| Rule | Value |
| --- | --- |
| Per-cue throttle | 90 ms |
| Global cap | 10 cues per 800 ms window |
| Repeats | gain falls to 72% on quick repeats |
| Stereo | pan follows the element's position, capped at ±0.3 |
| One event → one cue | events are tracked in a WeakSet, so a nested button and its parent cannot both sound |

## Policies

`theme.sound.policy` and any `data-aui-sound` attribute on an ancestor:

- `silent`: nothing plays. This is the default for health, finance, education and enterprise recipes.
- `essential`: only `success`, `error` and `complete`.
- `optional`: everything, still subject to the global on/off.

Actions accept `sound="off"` to silence one instance or a cue name (`sound="success"`) to pick another cue. `soundSource="icon"` hands the sound to an Articon icon in that control instead of ArtUI.

## With Articon

`linkArticon(articonConfigApi)` keeps ArtUI's on/off and volume in sync with Articon's in both directions. When ArtUI plays a cue for an action, it renders the Articon icon in that control with `sound={false}`, so one press never makes two sounds. See [ARTICON.md](ARTICON.md).
