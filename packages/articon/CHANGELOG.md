# @tarunno/articon

## 1.0.0

_2026-12-22_

### Major Changes

- 469c666: First stable release as `@tarunno/articon`. Every icon gains English tags, Bangla keywords, a one-line description and a motion summary; adds `searchIcons` with exported `SEARCH_WEIGHTS`, `dist-data/search-index.json`, package metadata and npm provenance.
  
  Also in 1.0.0: `@tarunno/articon/element` (`dist/element.js`), a self-registering `<articon-icon>` for plain HTML and CDN use that lazy-loads each icon; icon sounds measured objectively (peak, loudness, duration, spectral centroid) with per-icon gain trims for outliers; and a cross-browser Playwright suite (render, rest pose, masks, reduced motion, sound unlock).
  
  Sound start-up: the first press is no longer lost while the browser starts audio (observed in Firefox; Safari expected, not verified). `playSound` returns `true` when the sound is scheduled now or held for up to 600 ms while the context starts, and `false` when it is skipped; a held press plays with the settings it was accepted under. Voices stay connected until the audio clock has passed their end, and `setSoundEnabled(true)` called inside a click warms the audio context.
