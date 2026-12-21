# Articon sound measurements

Generated 2026-12-21. Script: `pnpm --filter @tarunno/articon exec tsx scripts/sound-measure.ts`. Nothing in this file says a sound is good: that needs Hisan's listening pass (`qa/sheets/sound-listening.html`).

## Method

- Every icon's sound events (and one canonical event per voice) are rendered through an OfflineAudioContext in headless Chromium 161.0.8219.4, using the shipped graph (`createChain` and `scheduleEvents` in `src/core/audio.ts`): per-event bus, stereo pan, master gain, compressor. 48 kHz, stereo, library defaults (volume 0.6, spatial on), first sound of a burst (no density falloff), master gain at its steady state. Noise voices are seeded so every run measures the same samples.
- Peak: sample peak over both channels, dBFS. Loudness: ITU-R BS.1770-4 K-weighting, both channels summed, maximum over sliding windows. "LUFS-100" uses 100 ms windows and is the number used to find outliers and trim: a 400 ms window averages a 10 ms click with 390 ms of silence, so clicks read far quieter than tones that are heard as similarly loud. "LUFS-M" is the standard momentary measure (400 ms windows), reported for reference. The real short-term window (3 s) is mostly silence for a sound under 600 ms, so it is not used. "LUFS-A" is the same loudness over the audible span only. Duration: first to last sample above -60 dBFS. Centroid: spectral centroid of the audible span.
- Voice of an icon = the voice with the largest total relative gain among its events. Outlier = more than 3 LU from the median LUFS-100 of its voice. Voices with fewer than 5 icons are measured but not normalised (a median of so few means nothing).
- Outliers get a per-icon trim in `src/data/sound-trim.json`, applied at build time on top of the authored gains (capped at gain 0.6). Each trim is re-measured until the icon is within 1 LU of its voice median.

## Summary (⟦MEASURE: sound_loudness⟧)

- 597 icon sounds and 17 voices measured. Loudness of the shipped sounds, LUFS-100: -57.1 to -20.9, median -33.5; LUFS-M (400 ms): -61.5 to -25.6, median -38.9. Sample peak: -40.2 to -5.7 dBFS. Duration: 7 to 743 ms, median 115 ms.
- Outliers (more than 3 LU from their voice median): 251 before trimming, 24 after. Trims applied: 251; 40 limited by the 0.6 gain cap.
- Not measured: how the sounds feel on speakers or headphones, or whether any is irritating. That is the listening pass.

## Per voice

| Voice | Sound | Icons | Canonical event LUFS-100 / peak dBFS | Median LUFS-100 (before) | Range before | Outliers before | Trims | Median LUFS-100 (after) | Range after | Outliers after | Median peak dBFS | Median duration ms | Median centroid Hz |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| tick | Small metallic tick (settings, keys, toggles) | 80 | -35.6 / -22.5 | -31.2 | -49.6 to -22.4 | 27 | 27 | -31.2 | -38.5 to -28.3 | 3 | -17.5 | 125 | 4049 |
| glass | Bright glass tick (confirmation details) | 54 | -27.8 / -22.5 | -23.6 | -36.8 to -20.9 | 16 | 16 | -23.6 | -27.5 to -20.9 | 1 | -12.6 | 129 | 4226 |
| metal | Ringing, bell-like tone | 20 | -22.8 / -17.3 | -27.2 | -36.9 to -16.6 | 6 | 6 | -27.2 | -29.9 to -24.3 | 0 | -16.2 | 157 | 2289 |
| wood | Dry wooden knock | 56 | -36.3 / -23.3 | -28.4 | -38.8 to -24.6 | 10 | 10 | -28.4 | -31.4 to -25.4 | 0 | -13.6 | 88 | 928 |
| rubber | Soft rubber contact or thump | 22 | -32.0 / -20.8 | -29.2 | -41.9 to -22.7 | 15 | 15 | -29.2 | -33.3 to -26.6 | 1 | -16.6 | 68 | 242 |
| paper | Paper flutter or page turn | 45 | -39.2 / -27.9 | -42.8 | -53.5 to -26.9 | 36 | 36 | -42.8 | -45.8 to -36.6 | 2 | -30.9 | 92 | 7087 |
| air | Soft rush of air (glide, upload) | 59 | -36.3 / -23.5 | -43.9 | -52.7 to -26.9 | 31 | 31 | -43.9 | -46.8 to -37.9 | 1 | -32.2 | 88 | 4625 |
| digital | Restrained electronic tones for system states | 46 | -40.0 / -29.7 | -36.6 | -44.0 to -27.9 | 17 | 17 | -36.6 | -39.4 to -33.8 | 0 | -25.9 | 137 | 1626 |
| click | Mechanical switch click | 77 | -45.3 / -24.6 | -35.1 | -52.1 to -24.9 | 43 | 43 | -35.1 | -45.3 to -33.0 | 7 | -18.6 | 78 | 9475 |
| thud | Low, weighty impact | 13 | -31.1 / -21.2 | -26.2 | -36.4 to -22.1 | 6 | 6 | -26.2 | -30.1 to -23.6 | 1 | -12.6 | 67 | 177 |
| pop | Soft bubble pop | 71 | -38.9 / -26.5 | -31.5 | -48.0 to -24.0 | 25 | 25 | -31.5 | -38.5 to -28.7 | 7 | -18.1 | 55 | 728 |
| drop | Water droplet blip | 10 | -38.7 / -27.9 | -37.8 | -48.8 to -31.9 | 4 | 4 | -37.9 | -39.1 to -35.0 | 0 | -26.2 | 127 | 1213 |
| crackle | Flame crackle | 4 | -46.0 / -28.3 | not normalised | -57.1 to -50.0 | 0 | 0 | - | -57.1 to -50.0 | 0 | -35.9 | 165 | 5471 |
| spark | Electric spark | 5 | -48.9 / -34.7 | -42.3 | -51.9 to -30.0 | 2 | 2 | -42.3 | -46.4 to -39.4 | 1 | -27.0 | 42 | 5678 |
| engine | Low motor hum | 7 | -30.4 / -19.5 | -36.6 | -40.4 to -31.0 | 4 | 4 | -36.6 | -37.3 to -35.4 | 0 | -25.2 | 171 | 409 |
| pluck | Plucked string | 8 | -31.2 / -26.0 | -37.5 | -41.8 to -31.9 | 6 | 6 | -37.5 | -38.0 to -37.0 | 0 | -28.7 | 161 | 581 |
| scratch | Pen or pencil on paper | 20 | -36.6 / -22.6 | -37.4 | -43.5 to -35.3 | 3 | 3 | -37.4 | -38.9 to -35.3 | 0 | -24.2 | 199 | 7684 |

## Trims applied (251)

| Icon | Voice | LUFS-100 before | LUFS-100 after | Trim dB | Note |
|---|---|---|---|---|---|
| bell | metal | -17.3 | -26.3 | -9.9 |  |
| bell-dot | pop | -24.9 | -31.0 | -6.6 |  |
| bell-off | click | -24.9 | -34.3 | -10.2 |  |
| bell-plus | pop | -24.9 | -31.0 | -6.6 |  |
| eye | tick | -34.9 | -31.5 | +3.7 |  |
| eye-off | click | -28.4 | -34.6 | -6.6 |  |
| menu | paper | -47.8 | -43.6 | +5.0 |  |
| square-menu | paper | -48.8 | -43.8 | +6.0 |  |
| settings | tick | -26.1 | -30.9 | -5.1 |  |
| ellipsis | pop | -36.5 | -31.8 | +5.0 |  |
| ellipsis-vertical | pop | -36.6 | -31.9 | +5.1 |  |
| copy | paper | -46.2 | -43.4 | +3.4 |  |
| send | air | -39.4 | -43.6 | -4.6 |  |
| send-horizontal | air | -39.1 | -43.6 | -4.8 |  |
| printer | paper | -36.3 | -42.3 | -6.5 |  |
| scan-barcode | digital | -32.8 | -36.3 | -3.8 |  |
| barcode | digital | -32.1 | -36.3 | -4.6 |  |
| link | tick | -27.0 | -30.9 | -4.2 |  |
| link-horizontal | tick | -27.0 | -30.9 | -4.2 |  |
| circle-question-mark | digital | -30.7 | -36.2 | -5.9 |  |
| info | digital | -32.1 | -36.3 | -4.5 |  |
| circle-dollar-sign | tick | -23.2 | -30.7 | -8.0 |  |
| circle-pause | click | -50.0 | -44.5 | +12.0 | limited by gain cap 0.6 |
| badge | tick | -27.1 | -30.9 | -4.2 |  |
| badge-exclamation-point | wood | -24.6 | -28.1 | -3.8 |  |
| badge-info | digital | -27.9 | -35.9 | -8.7 |  |
| badge-question-mark | digital | -28.1 | -36.0 | -8.5 |  |
| badge-percent | tick | -24.9 | -30.8 | -6.4 |  |
| badge-dollar-sign | tick | -22.4 | -30.6 | -8.8 |  |
| shield-ban | click | -31.0 | -34.8 | -4.1 |  |
| shield-off | click | -28.5 | -34.6 | -6.6 |  |
| loader-pinwheel | air | -40.2 | -43.6 | -3.7 |  |
| timer | click | -30.1 | -34.7 | -4.9 |  |
| moon | glass | -33.7 | -23.7 | +11.4 |  |
| moon-star | glass | -26.7 | -23.9 | +3.0 |  |
| sun-moon | glass | -29.0 | -24.0 | +5.4 |  |
| monitor-cog | tick | -23.3 | -30.7 | -7.9 |  |
| brush | scratch | -43.5 | -37.8 | +6.2 |  |
| sparkles | glass | -26.9 | -23.9 | +3.3 |  |
| eye-closed | tick | -37.9 | -31.8 | +6.6 |  |
| user-cog | tick | -23.3 | -30.7 | -7.9 |  |
| user-search | glass | -27.7 | -23.9 | +4.1 |  |
| user-round-cog | tick | -23.3 | -30.7 | -7.9 |  |
| user-round-search | glass | -27.7 | -23.9 | +4.1 |  |
| contact | paper | -49.9 | -43.4 | +8.4 | limited by gain cap 0.6 |
| contact-round | paper | -50.3 | -43.8 | +12.0 | limited by gain cap 0.6 |
| id-card | paper | -39.7 | -42.5 | -3.1 |  |
| fingerprint-pattern | digital | -33.0 | -36.4 | -3.6 |  |
| key | click | -28.4 | -34.6 | -6.6 |  |
| key-round | click | -28.4 | -34.5 | -6.7 |  |
| key-square | click | -28.5 | -34.7 | -6.6 |  |
| lock | click | -28.9 | -34.6 | -6.2 |  |
| lock-keyhole-open | tick | -38.7 | -34.4 | +12.0 | limited by gain cap 0.6 |
| mail | paper | -38.2 | -42.3 | -4.6 |  |
| mail-question-mark | digital | -30.7 | -36.2 | -5.9 |  |
| message-circle-heart | rubber | -22.7 | -28.7 | -6.5 |  |
| message-square-reply | air | -39.5 | -43.6 | -4.4 |  |
| message-square-share | air | -39.7 | -43.6 | -4.2 |  |
| phone-off | click | -28.4 | -34.6 | -6.7 |  |
| phone-incoming | air | -31.8 | -42.8 | -12.0 |  |
| phone-outgoing | air | -31.9 | -42.8 | -12.0 |  |
| video | click | -40.3 | -35.5 | +5.2 |  |
| video-off | click | -28.3 | -34.7 | -6.8 |  |
| mic | pop | -44.4 | -37.8 | +12.0 | limited by gain cap 0.6 |
| mic-off | click | -28.4 | -34.6 | -6.7 |  |
| mic-vocal | pop | -43.4 | -36.9 | +12.0 | limited by gain cap 0.6 |
| headphones | pluck | -32.1 | -37.0 | -5.3 |  |
| bell-ring | metal | -16.6 | -27.2 | -11.8 |  |
| bell-minus | pop | -24.0 | -30.9 | -7.5 |  |
| radio | digital | -44.0 | -37.2 | +7.4 |  |
| rss | pop | -41.6 | -32.4 | +10.1 |  |
| shopping-bag | paper | -46.2 | -43.3 | +3.4 |  |
| shopping-basket | wood | -33.8 | -28.8 | +5.4 |  |
| package | thud | -22.2 | -25.9 | -4.0 |  |
| package-plus | pop | -26.6 | -31.1 | -4.9 |  |
| package-minus | pop | -25.1 | -31.0 | -6.4 |  |
| package-open | paper | -46.2 | -43.3 | +3.4 |  |
| tag | paper | -52.1 | -45.8 | +12.0 | limited by gain cap 0.6 |
| tags | paper | -49.6 | -43.1 | +8.0 | limited by gain cap 0.6 |
| ticket | paper | -35.8 | -36.6 | -12.0 |  |
| ticket-percent | tick | -24.9 | -30.8 | -6.4 |  |
| shirt | air | -52.1 | -44.5 | +8.2 |  |
| heart | rubber | -24.3 | -28.9 | -4.9 |  |
| heart-handshake | rubber | -25.5 | -29.0 | -3.7 |  |
| wallet-cards | paper | -48.7 | -43.0 | +7.0 |  |
| receipt-text | paper | -37.8 | -42.4 | -5.0 |  |
| receipt-indian-rupee | tick | -23.2 | -30.7 | -8.0 |  |
| scan-search | glass | -27.7 | -23.9 | +4.1 |  |
| map-pin-off | click | -28.4 | -34.5 | -6.7 |  |
| navigation | tick | -43.7 | -34.1 | +12.0 | limited by gain cap 0.6 |
| locate-off | click | -28.3 | -34.6 | -6.8 |  |
| locate-fixed | digital | -32.5 | -36.3 | -4.1 |  |
| route-off | click | -28.4 | -34.6 | -6.7 |  |
| waypoints | pop | -36.6 | -31.9 | +5.1 |  |
| truck | engine | -31.0 | -36.3 | -5.6 |  |
| warehouse | thud | -31.4 | -26.6 | +5.2 |  |
| container | thud | -22.1 | -25.8 | -4.1 |  |
| signpost | wood | -33.8 | -28.7 | +5.4 |  |
| signpost-big | wood | -31.7 | -28.7 | +3.3 |  |
| plane | air | -38.2 | -43.5 | -5.7 |  |
| plane-takeoff | air | -36.2 | -43.3 | -7.7 |  |
| plane-landing | air | -31.9 | -42.9 | -12.0 |  |
| car-front | engine | -31.4 | -36.2 | -5.2 |  |
| person-cycling | tick | -35.3 | -31.6 | +4.1 |  |
| bus | engine | -40.4 | -36.9 | +3.8 |  |
| footprints | thud | -30.0 | -26.4 | +3.8 |  |
| layout-list | paper | -51.4 | -43.1 | +10.3 |  |
| columns-2 | air | -49.4 | -44.3 | +5.5 |  |
| rows-2 | air | -50.0 | -44.4 | +6.1 |  |
| kanban | paper | -33.5 | -42.0 | -9.3 |  |
| app-window | air | -48.9 | -44.3 | +5.0 |  |
| app-window-mac | pop | -37.4 | -31.9 | +5.9 |  |
| smartphone | engine | -39.7 | -36.9 | +3.0 |  |
| chart-scatter | pop | -37.5 | -32.0 | +5.9 |  |
| chart-network | pop | -37.1 | -32.0 | +5.6 |  |
| target | thud | -36.4 | -30.1 | +12.0 | limited by gain cap 0.6 |
| crosshair | click | -39.1 | -35.3 | +4.1 |  |
| database | tick | -26.5 | -30.9 | -4.7 |  |
| database-zap | spark | -30.0 | -41.1 | -12.0 |  |
| file-chart-column | paper | -36.5 | -42.4 | -6.3 |  |
| file-chart-line | paper | -35.9 | -42.3 | -6.9 |  |
| projector | click | -38.6 | -35.4 | +3.5 |  |
| calendar-clock | tick | -26.7 | -31.0 | -4.6 |  |
| calendar-days | paper | -34.5 | -42.0 | -8.3 |  |
| list | paper | -49.1 | -43.0 | +7.5 |  |
| list-ordered | paper | -48.7 | -43.0 | +6.9 |  |
| workflow | pop | -36.1 | -31.8 | +4.6 |  |
| git-pull-request | air | -48.8 | -44.4 | +4.8 |  |
| folder | paper | -29.4 | -40.4 | -12.0 |  |
| folder-git | pop | -34.7 | -31.7 | +3.2 |  |
| folder-search | glass | -27.7 | -23.9 | +4.1 |  |
| folder-open | paper | -47.6 | -43.6 | +4.8 |  |
| notebook | paper | -35.7 | -42.2 | -7.1 |  |
| book | paper | -32.9 | -42.1 | -9.9 |  |
| book-search | glass | -27.7 | -23.9 | +4.1 |  |
| book-bookmark | paper | -51.0 | -44.6 | +12.0 | limited by gain cap 0.6 |
| book-open | paper | -35.4 | -42.0 | -7.4 |  |
| file | paper | -36.8 | -42.2 | -6.0 |  |
| file-search | glass | -27.7 | -23.9 | +4.1 |  |
| file-image | paper | -26.9 | -38.0 | -12.0 |  |
| file-headphone | pluck | -32.2 | -37.1 | -5.3 |  |
| text-align-start | tick | -47.7 | -37.1 | +12.0 | limited by gain cap 0.6 |
| text-cursor | tick | -49.6 | -38.5 | +12.0 |  |
| quote | pop | -37.1 | -31.8 | +5.6 |  |
| text-quote | scratch | -42.1 | -37.7 | +4.8 |  |
| image-down | rubber | -26.1 | -29.0 | -3.1 |  |
| image-up | air | -39.1 | -43.6 | -4.8 |  |
| images | paper | -47.0 | -43.6 | +4.2 |  |
| film | click | -46.2 | -36.0 | +12.0 | limited by gain cap 0.6 |
| videotape | click | -41.4 | -35.6 | +6.3 |  |
| code-xml | click | -39.8 | -35.4 | +4.7 |  |
| brackets | click | -39.7 | -35.5 | +4.6 |  |
| terminal | click | -52.1 | -44.1 | +12.0 | limited by gain cap 0.6 |
| square-terminal | click | -40.1 | -35.5 | +5.0 |  |
| command | click | -50.5 | -45.0 | +12.0 | limited by gain cap 0.6 |
| cpu | digital | -43.7 | -37.2 | +7.1 |  |
| hard-drive | tick | -36.6 | -31.7 | +5.3 |  |
| wifi-off | click | -28.2 | -34.6 | -6.9 |  |
| server-cog | tick | -23.3 | -30.7 | -7.9 |  |
| server-off | click | -28.6 | -34.6 | -6.5 |  |
| cloud-cog | tick | -23.3 | -30.7 | -7.9 |  |
| cloud-upload | air | -38.7 | -43.5 | -5.2 |  |
| cloud-download | rubber | -26.1 | -29.0 | -3.1 |  |
| cloud-off | click | -28.4 | -34.6 | -6.7 |  |
| cloud-sun | air | -26.9 | -37.9 | -12.0 |  |
| network | digital | -41.4 | -37.0 | +4.7 |  |
| network-off | click | -28.4 | -34.6 | -6.7 |  |
| webhook | digital | -41.4 | -37.0 | +4.7 |  |
| orbit | air | -47.9 | -44.2 | +3.9 |  |
| zap | spark | -51.9 | -46.4 | +12.0 | limited by gain cap 0.6 |
| zap-off | click | -28.4 | -34.6 | -6.7 |  |
| lightbulb-off | click | -28.4 | -34.5 | -6.7 |  |
| rocket | air | -39.3 | -43.6 | -4.6 |  |
| scale | metal | -36.9 | -27.4 | +10.9 |  |
| brain | digital | -43.0 | -37.1 | +6.4 |  |
| bug | tick | -37.0 | -31.7 | +5.8 |  |
| bug-off | click | -28.5 | -34.6 | -6.6 |  |
| heart-pulse | rubber | -25.5 | -29.0 | -3.7 |  |
| stethoscope | rubber | -41.9 | -33.3 | +12.0 | limited by gain cap 0.6 |
| pill | wood | -34.6 | -28.8 | +6.2 |  |
| pill-bottle | wood | -34.2 | -28.8 | +5.8 |  |
| tablets | wood | -33.5 | -28.7 | +5.2 |  |
| briefcase-medical | digital | -31.2 | -36.3 | -5.4 |  |
| thermometer | digital | -39.7 | -36.9 | +3.1 |  |
| thermometer-sun | glass | -34.1 | -25.0 | +12.0 | limited by gain cap 0.6 |
| thermometer-snowflake | glass | -35.3 | -25.2 | +12.0 | limited by gain cap 0.6 |
| virus | pop | -43.7 | -35.2 | +12.0 | limited by gain cap 0.6 |
| germ | pop | -45.4 | -36.9 | +12.0 | limited by gain cap 0.6 |
| bed | rubber | -39.4 | -30.8 | +12.0 | limited by gain cap 0.6 |
| bed-double | rubber | -32.5 | -29.4 | +3.3 |  |
| person-wheelchair-mobility | rubber | -41.8 | -31.5 | +12.0 | limited by gain cap 0.6 |
| microscope | tick | -35.4 | -31.6 | +4.2 |  |
| test-tube | glass | -36.8 | -27.5 | +12.0 | limited by gain cap 0.6 |
| chef-hat | pop | -46.1 | -37.5 | +12.0 | limited by gain cap 0.6 |
| cooking-pot | metal | -32.1 | -27.6 | +4.9 |  |
| soup | air | -40.7 | -43.7 | -3.2 |  |
| pizza | rubber | -41.7 | -31.4 | +12.0 | limited by gain cap 0.6 |
| fish | drop | -48.0 | -38.7 | +11.4 | limited by gain cap 0.6 |
| salad | paper | -46.4 | -43.4 | +3.6 |  |
| carrot | pop | -34.8 | -31.7 | +3.3 |  |
| cup-soda | pop | -48.0 | -38.5 | +12.0 | limited by gain cap 0.6 |
| wine | glass | -29.1 | -24.3 | +5.5 |  |
| glass-water | drop | -48.8 | -38.6 | +12.0 | limited by gain cap 0.6 |
| ice-cream-cone | pop | -47.0 | -37.5 | +12.0 | limited by gain cap 0.6 |
| house | click | -38.5 | -35.4 | +3.4 |  |
| houses | click | -39.5 | -35.4 | +4.4 |  |
| university | paper | -50.0 | -43.5 | +7.2 |  |
| door-open | wood | -38.8 | -29.6 | +12.0 | limited by gain cap 0.6 |
| sofa | rubber | -39.1 | -30.5 | +12.0 | limited by gain cap 0.6 |
| armchair | rubber | -38.8 | -30.3 | +12.0 | limited by gain cap 0.6 |
| trees | air | -47.1 | -44.2 | +3.2 |  |
| tree-deciduous | air | -47.4 | -44.1 | +3.5 |  |
| tree-palm | air | -48.0 | -44.3 | +4.1 |  |
| sprout | pop | -37.2 | -31.9 | +5.7 |  |
| leaf | paper | -46.6 | -43.4 | +3.9 |  |
| fence | wood | -31.4 | -28.6 | +3.0 |  |
| droplet | drop | -31.9 | -37.4 | -5.9 |  |
| droplets | drop | -32.6 | -37.4 | -5.2 |  |
| camera-off | click | -28.6 | -34.6 | -6.5 |  |
| aperture | click | -38.4 | -35.4 | +3.3 |  |
| play | click | -49.3 | -43.7 | +12.0 | limited by gain cap 0.6 |
| pause | click | -50.8 | -45.3 | +12.0 | limited by gain cap 0.6 |
| volume | pluck | -41.8 | -38.0 | +4.4 |  |
| volume-1 | pluck | -41.3 | -38.0 | +3.8 |  |
| volume-2 | pluck | -41.0 | -38.0 | +3.5 |  |
| volume-x | thud | -29.4 | -26.4 | +3.3 |  |
| eighth-notes | pluck | -31.9 | -37.1 | -5.6 |  |
| graduation-cap | paper | -53.5 | -44.4 | +12.0 | limited by gain cap 0.6 |
| eraser | scratch | -43.4 | -37.7 | +7.8 |  |
| medal | metal | -34.3 | -28.1 | +7.1 |  |
| trophy | digital | -30.5 | -36.1 | -6.2 |  |
| backpack | paper | -30.7 | -41.9 | -12.0 |  |
| briefcase | click | -31.2 | -34.9 | -3.9 |  |
| briefcase-business | click | -50.0 | -44.5 | +12.0 | limited by gain cap 0.6 |
| luggage | rubber | -41.8 | -31.5 | +12.0 | limited by gain cap 0.6 |
| tent | air | -50.7 | -44.5 | +6.7 |  |
| tent-tree | air | -48.6 | -44.3 | +4.7 |  |
| mountain | air | -52.7 | -44.6 | +8.8 |  |
| mountain-snow | glass | -27.1 | -23.9 | +3.5 |  |
| binoculars | glass | -29.8 | -24.1 | +6.1 |  |
| flag | air | -48.1 | -44.2 | +4.2 |  |
| flag-triangle-right | air | -49.8 | -44.4 | +5.9 |  |
| hand | air | -52.4 | -44.6 | +8.4 |  |
| handshake | rubber | -33.9 | -29.6 | +4.7 |  |
| party-popper | pop | -36.5 | -31.9 | +5.0 | limited by gain cap 0.6 |
| gamepad | click | -39.2 | -35.4 | +4.1 |  |
| gamepad-directional | click | -51.2 | -44.4 | +12.0 | limited by gain cap 0.6 |
| joystick | tick | -34.3 | -31.4 | +3.1 |  |
| swords | metal | -23.0 | -26.9 | -4.2 |  |
| skull | wood | -36.4 | -28.9 | +8.0 |  |
| ghost | air | -49.4 | -44.4 | +5.5 |  |

## Every icon (597)

Shipped values (after trims). Peak dBFS, LUFS-100, LUFS-M (400 ms), LUFS-A, duration ms, centroid Hz, trim dB.

| Icon | Voice | Events | Peak | LUFS-100 | LUFS-M | LUFS-A | Dur | Centroid | Trim |
|---|---|---|---|---|---|---|---|---|---|
| bell | metal | 1 | -17.9 | -26.3 | -32.2 | -30.6 | 278 | 1659 | -9.9 |
| bell-dot | pop | 2 | -20.9 | -31.0 | -36.1 | -32.0 | 156 | 1214 | -6.6 |
| bell-off | click | 3 | -24.4 | -34.3 | -38.7 | -37.8 | 328 | 9173 | -10.2 |
| bell-plus | pop | 2 | -20.9 | -31.0 | -35.8 | -35.2 | 352 | 989 | -6.6 |
| circle-check | glass | 1 | -11.9 | -21.1 | -27.1 | -20.5 | 88 | 3834 |  |
| user | pop | 1 | -17.6 | -30.9 | -37.0 | -27.9 | 49 | 534 |  |
| user-plus | pop | 1 | -15.7 | -29.7 | -35.7 | -26.0 | 43 | 728 |  |
| eye | tick | 1 | -16.3 | -31.5 | -37.5 | -25.0 | 22 | 2274 | +3.7 |
| eye-off | click | 2 | -21.4 | -34.6 | -40.6 | -33.5 | 78 | 494 | -6.6 |
| menu | paper | 1 | -31.7 | -43.6 | -49.6 | -42.6 | 78 | 7862 | +5.0 |
| square-menu | paper | 1 | -33.0 | -43.8 | -49.8 | -41.8 | 63 | 7781 | +6.0 |
| panel-left | tick | 2 | -17.7 | -32.2 | -38.1 | -33.7 | 144 | 4111 |  |
| panel-right | tick | 2 | -17.7 | -32.2 | -38.2 | -33.6 | 141 | 4048 |  |
| panel-top | tick | 2 | -17.7 | -32.2 | -38.2 | -33.7 | 144 | 4075 |  |
| panel-bottom | tick | 2 | -17.7 | -32.2 | -38.1 | -33.6 | 142 | 4023 |  |
| panel-left-open | tick | 2 | -17.7 | -32.2 | -38.1 | -33.7 | 144 | 4087 |  |
| panel-left-close | tick | 2 | -17.7 | -32.2 | -38.1 | -33.7 | 143 | 4081 |  |
| panels-top-left | tick | 2 | -16.7 | -31.9 | -35.1 | -30.4 | 136 | 4362 |  |
| chevron-down | tick | 1 | -16.3 | -31.2 | -37.2 | -25.4 | 26 | 3905 |  |
| chevron-up | tick | 1 | -16.3 | -31.2 | -37.2 | -25.4 | 26 | 3905 |  |
| chevron-left | tick | 1 | -16.3 | -31.2 | -37.2 | -25.4 | 26 | 3905 |  |
| chevron-right | tick | 1 | -16.3 | -31.2 | -37.2 | -25.4 | 26 | 3905 |  |
| chevrons-down | tick | 2 | -16.8 | -28.6 | -34.6 | -28.4 | 95 | 4696 |  |
| chevrons-up | tick | 2 | -16.8 | -28.6 | -34.6 | -28.4 | 95 | 4696 |  |
| chevrons-left | tick | 2 | -16.8 | -28.6 | -34.6 | -28.4 | 95 | 4696 |  |
| chevrons-right | tick | 2 | -16.8 | -28.6 | -34.6 | -28.4 | 95 | 4696 |  |
| arrow-left | air | 1 | -31.5 | -43.8 | -49.8 | -42.3 | 72 | 4739 |  |
| arrow-right | air | 1 | -30.9 | -43.4 | -49.4 | -42.0 | 73 | 4654 |  |
| arrow-up | air | 1 | -29.3 | -43.5 | -49.5 | -42.4 | 77 | 4652 |  |
| arrow-down | air | 1 | -30.3 | -43.0 | -49.0 | -41.3 | 68 | 4510 |  |
| arrow-up-right | air | 1 | -29.2 | -43.4 | -49.4 | -42.3 | 77 | 4682 |  |
| arrow-down-left | air | 1 | -30.6 | -43.6 | -49.6 | -42.2 | 73 | 4792 |  |
| move-up-right | air | 1 | -29.6 | -43.2 | -49.2 | -41.7 | 71 | 4625 |  |
| arrow-left-right | air | 2 | -32.9 | -43.8 | -49.9 | -43.8 | 99 | 4768 |  |
| external-link | air | 1 | -28.9 | -42.5 | -48.5 | -42.6 | 103 | 5030 |  |
| undo-2 | air | 1 | -32.3 | -44.5 | -50.6 | -43.3 | 75 | 4895 |  |
| redo-2 | air | 1 | -32.9 | -45.5 | -51.5 | -44.3 | 76 | 4719 |  |
| log-in | click | 1 | -11.4 | -35.6 | -41.6 | -25.1 | 9 | 10328 |  |
| log-out | air | 1 | -30.1 | -43.9 | -49.9 | -44.2 | 107 | 4760 |  |
| plus | pop | 1 | -16.2 | -30.1 | -36.1 | -26.4 | 43 | 728 |  |
| minus | pop | 1 | -17.2 | -31.1 | -37.1 | -27.4 | 43 | 590 |  |
| x | wood | 2 | -13.2 | -28.3 | -32.1 | -28.6 | 179 | 910 |  |
| check | glass | 1 | -12.3 | -21.5 | -27.5 | -20.9 | 87 | 3838 |  |
| check-check | glass | 2 | -12.9 | -22.3 | -26.3 | -24.3 | 247 | 5162 |  |
| funnel | air | 1 | -31.1 | -43.0 | -49.1 | -41.7 | 73 | 5284 |  |
| list-filter | tick | 3 | -18.5 | -29.8 | -34.2 | -29.8 | 145 | 4180 |  |
| sliders-horizontal | tick | 3 | -17.9 | -28.9 | -33.3 | -28.9 | 146 | 4373 |  |
| settings | tick | 2 | -16.8 | -30.9 | -36.9 | -36.0 | 469 | 2756 | -5.1 |
| settings-2 | click | 2 | -8.3 | -33.6 | -39.7 | -32.6 | 79 | 10579 |  |
| ellipsis | pop | 3 | -19.3 | -31.8 | -36.2 | -31.7 | 142 | 1108 | +5.0 |
| ellipsis-vertical | pop | 3 | -19.3 | -31.9 | -36.2 | -31.7 | 142 | 1106 | +5.1 |
| refresh-cw | tick | 2 | -16.6 | -31.3 | -37.3 | -38.1 | 531 | 4556 |  |
| rotate-cw | air | 1 | -32.9 | -44.3 | -50.3 | -43.2 | 77 | 4620 |  |
| rotate-ccw | air | 1 | -31.2 | -44.3 | -50.3 | -43.1 | 76 | 5043 |  |
| maximize | tick | 2 | -17.6 | -31.7 | -37.7 | -32.5 | 121 | 4648 |  |
| minimize | tick | 2 | -16.9 | -32.3 | -38.3 | -33.2 | 124 | 4022 |  |
| expand | tick | 2 | -17.6 | -31.7 | -37.7 | -32.5 | 121 | 4677 |  |
| shrink | tick | 2 | -16.9 | -32.3 | -38.3 | -33.2 | 122 | 3997 |  |
| scan | tick | 2 | -16.9 | -32.3 | -38.3 | -33.2 | 123 | 4049 |  |
| copy | paper | 1 | -32.3 | -43.4 | -49.4 | -41.4 | 63 | 7053 | +3.4 |
| clipboard | click | 1 | -13.6 | -34.6 | -40.6 | -24.0 | 9 | 9561 |  |
| clipboard-check | glass | 2 | -11.3 | -21.1 | -26.9 | -26.5 | 358 | 4282 |  |
| clipboard-plus | pop | 2 | -15.7 | -29.7 | -34.9 | -33.5 | 294 | 790 |  |
| clipboard-pulse | click | 2 | -16.1 | -33.5 | -37.7 | -36.3 | 284 | 1676 |  |
| clipboard-list | click | 2 | -17.9 | -34.6 | -39.5 | -37.5 | 253 | 7991 |  |
| clipboard-pen | scratch | 1 | -27.3 | -37.4 | -42.3 | -39.0 | 187 | 7868 |  |
| clipboard-copy | paper | 1 | -26.0 | -39.9 | -45.9 | -37.1 | 54 | 7427 |  |
| pencil | scratch | 1 | -25.1 | -36.8 | -41.6 | -38.5 | 194 | 7508 |  |
| pencil-line | scratch | 1 | -24.6 | -37.0 | -41.7 | -39.2 | 222 | 7680 |  |
| square-pen | scratch | 1 | -16.0 | -36.5 | -40.8 | -37.7 | 197 | 7644 |  |
| pen | scratch | 1 | -14.1 | -36.3 | -40.4 | -37.2 | 194 | 7852 |  |
| pen-line | scratch | 1 | -26.1 | -36.5 | -41.3 | -38.7 | 220 | 7688 |  |
| trash | metal | 2 | -12.3 | -25.8 | -31.3 | -31.1 | 380 | 1114 |  |
| save | click | 2 | -15.5 | -36.1 | -39.2 | -36.5 | 214 | 1320 |  |
| download | rubber | 2 | -14.0 | -27.1 | -33.0 | -30.0 | 202 | 2367 |  |
| upload | air | 1 | -29.9 | -42.1 | -48.1 | -41.9 | 96 | 4597 |  |
| share | air | 1 | -31.2 | -42.4 | -48.4 | -41.7 | 85 | 4687 |  |
| share-2 | pop | 3 | -19.0 | -31.5 | -35.7 | -33.4 | 236 | 840 |  |
| send | air | 1 | -32.4 | -43.6 | -49.5 | -45.1 | 143 | 4848 | -4.6 |
| send-horizontal | air | 1 | -30.4 | -43.6 | -49.6 | -45.2 | 145 | 4778 | -4.8 |
| printer | paper | 2 | -30.9 | -42.3 | -47.2 | -45.6 | 276 | 4938 | -6.5 |
| qr-code | digital | 1 | -25.1 | -35.4 | -41.4 | -32.5 | 51 | 1983 |  |
| scan-qr-code | digital | 1 | -24.9 | -34.1 | -40.1 | -31.9 | 60 | 2164 |  |
| scan-barcode | digital | 1 | -28.7 | -36.3 | -42.3 | -35.0 | 73 | 2257 | -3.8 |
| barcode | digital | 1 | -28.6 | -36.3 | -42.3 | -34.9 | 73 | 2257 | -4.6 |
| link | tick | 1 | -18.4 | -30.9 | -36.9 | -26.4 | 35 | 4632 | -4.2 |
| link-horizontal | tick | 1 | -18.4 | -30.9 | -36.9 | -26.4 | 35 | 4632 | -4.2 |
| circle-x | wood | 2 | -12.4 | -27.2 | -31.0 | -27.3 | 170 | 887 |  |
| circle-exclamation-point | wood | 1 | -11.3 | -26.0 | -32.1 | -22.1 | 41 | 592 |  |
| circle-question-mark | digital | 1 | -26.7 | -36.2 | -42.2 | -37.3 | 129 | 1331 | -5.9 |
| info | digital | 1 | -24.7 | -36.3 | -42.3 | -34.6 | 68 | 1339 | -4.5 |
| circle-dollar-sign | tick | 1 | -19.1 | -30.7 | -36.7 | -27.6 | 49 | 4903 | -8.0 |
| circle-check-big | glass | 1 | -11.4 | -20.9 | -26.9 | -20.9 | 101 | 3565 |  |
| circle-play | click | 2 | -27.1 | -38.0 | -43.7 | -39.5 | 151 | 1226 |  |
| circle-pause | click | 1 | -23.1 | -44.5 | -50.5 | -32.6 | 7 | 9856 | +12.0 |
| circle-user | pop | 1 | -18.2 | -32.1 | -38.1 | -28.4 | 42 | 525 |  |
| circle-gauge | tick | 2 | -15.8 | -30.6 | -34.8 | -32.3 | 226 | 4024 |  |
| triangle-exclamation-point | wood | 1 | -11.6 | -26.1 | -32.1 | -22.1 | 41 | 590 |  |
| octagon-exclamation-point | wood | 1 | -11.7 | -26.1 | -32.1 | -22.2 | 41 | 602 |  |
| badge | tick | 2 | -17.3 | -30.9 | -34.3 | -33.7 | 343 | 3937 | -4.2 |
| badge-check | glass | 2 | -11.3 | -21.1 | -26.6 | -23.1 | 178 | 4272 |  |
| badge-exclamation-point | wood | 2 | -15.2 | -28.1 | -34.1 | -28.4 | 108 | 3255 | -3.8 |
| badge-info | digital | 2 | -23.5 | -35.9 | -42.0 | -34.9 | 79 | 3337 | -8.7 |
| badge-question-mark | digital | 2 | -23.4 | -36.0 | -41.2 | -36.4 | 133 | 2344 | -8.5 |
| badge-percent | tick | 2 | -18.0 | -30.8 | -35.7 | -33.2 | 226 | 4352 | -6.4 |
| badge-dollar-sign | tick | 2 | -19.9 | -30.6 | -36.6 | -30.9 | 108 | 3723 | -8.8 |
| shield | metal | 1 | -13.8 | -26.4 | -32.5 | -27.2 | 120 | 669 |  |
| shield-check | glass | 2 | -11.3 | -21.1 | -26.7 | -26.6 | 398 | 4259 |  |
| shield-exclamation-point | wood | 2 | -11.7 | -26.0 | -30.9 | -27.4 | 181 | 1032 |  |
| shield-x | wood | 3 | -12.6 | -27.4 | -30.1 | -29.8 | 370 | 935 |  |
| shield-plus | pop | 2 | -15.7 | -29.7 | -33.3 | -32.5 | 334 | 787 |  |
| shield-ban | click | 2 | -21.5 | -34.8 | -39.8 | -38.8 | 318 | 5531 | -4.1 |
| shield-user | pop | 2 | -17.6 | -28.7 | -34.6 | -29.5 | 124 | 661 |  |
| shield-off | click | 3 | -21.7 | -34.6 | -38.7 | -37.5 | 308 | 9328 | -6.6 |
| loader | tick | 1 | -17.8 | -32.6 | -38.6 | -26.1 | 22 | 3954 |  |
| loader-circle | air | 1 | -36.2 | -45.1 | -50.9 | -47.3 | 173 | 4406 |  |
| loader-pinwheel | air | 1 | -33.7 | -43.6 | -49.5 | -45.9 | 176 | 4780 | -3.7 |
| clock | tick | 2 | -15.0 | -29.4 | -35.4 | -37.7 | 699 | 4062 |  |
| clock-3 | tick | 2 | -15.0 | -29.4 | -35.4 | -37.7 | 699 | 4062 |  |
| timer | click | 2 | -6.1 | -34.7 | -40.7 | -40.5 | 665 | 4398 | -4.9 |
| hourglass | wood | 2 | -13.4 | -27.2 | -33.2 | -28.9 | 150 | 8657 |  |
| alarm-clock | metal | 4 | -13.1 | -25.8 | -30.2 | -28.0 | 243 | 3739 |  |
| ban | thud | 1 | -11.6 | -24.8 | -30.8 | -22.3 | 57 | 138 |  |
| sun | glass | 1 | -16.7 | -23.8 | -29.9 | -25.6 | 151 | 2815 |  |
| sun-medium | glass | 1 | -17.1 | -25.7 | -31.8 | -26.7 | 125 | 2553 |  |
| moon | glass | 1 | -19.5 | -23.7 | -29.7 | -26.4 | 188 | 1690 | +11.4 |
| moon-star | glass | 2 | -15.4 | -23.9 | -29.4 | -29.2 | 378 | 6086 | +3.0 |
| sun-moon | glass | 2 | -15.6 | -24.0 | -29.2 | -27.9 | 292 | 2047 | +5.4 |
| monitor | click | 2 | -25.2 | -35.6 | -41.5 | -37.9 | 172 | 1184 |  |
| monitor-cog | tick | 2 | -19.4 | -30.7 | -36.7 | -30.4 | 95 | 3207 | -7.9 |
| monitor-sun | glass | 1 | -16.0 | -23.4 | -29.4 | -24.9 | 139 | 2943 |  |
| monitor-dot | pop | 1 | -16.8 | -31.2 | -37.2 | -26.8 | 36 | 987 |  |
| palette | drop | 4 | -23.7 | -35.0 | -39.7 | -36.7 | 199 | 1269 |  |
| paintbrush | scratch | 1 | -14.2 | -38.5 | -43.8 | -40.7 | 196 | 6285 |  |
| brush | scratch | 1 | -25.0 | -37.8 | -43.0 | -39.1 | 165 | 5791 | +6.2 |
| contrast | tick | 2 | -15.8 | -30.1 | -36.1 | -36.7 | 650 | 3958 |  |
| sparkles | glass | 3 | -15.8 | -23.9 | -29.1 | -28.3 | 334 | 6791 | +3.3 |
| wand | glass | 2 | -17.1 | -25.2 | -31.2 | -29.4 | 259 | 6159 |  |
| wand-sparkles | glass | 3 | -18.3 | -25.3 | -30.9 | -30.4 | 352 | 6157 |  |
| eye-closed | tick | 1 | -15.9 | -31.8 | -37.8 | -24.5 | 19 | 2132 | +6.6 |
| user-minus | pop | 1 | -16.7 | -30.6 | -36.6 | -26.9 | 43 | 590 |  |
| user-check | glass | 1 | -11.3 | -21.1 | -27.1 | -20.5 | 88 | 3829 |  |
| user-x | wood | 2 | -12.5 | -27.4 | -31.1 | -27.3 | 169 | 921 |  |
| user-cog | tick | 2 | -19.4 | -30.7 | -36.7 | -30.4 | 95 | 3207 | -7.9 |
| user-pen | scratch | 1 | -23.9 | -35.4 | -40.5 | -37.2 | 188 | 7803 |  |
| user-search | glass | 1 | -11.7 | -23.9 | -29.9 | -20.4 | 45 | 4544 | +4.1 |
| user-round | pop | 1 | -18.7 | -31.5 | -37.5 | -28.4 | 49 | 552 |  |
| user-round-check | glass | 1 | -11.3 | -21.1 | -27.1 | -20.5 | 88 | 3829 |  |
| user-round-plus | pop | 1 | -15.7 | -29.7 | -35.7 | -26.0 | 43 | 728 |  |
| user-round-minus | pop | 1 | -16.7 | -30.6 | -36.6 | -26.9 | 43 | 590 |  |
| user-round-x | wood | 2 | -12.8 | -27.4 | -31.1 | -27.3 | 169 | 907 |  |
| user-round-cog | tick | 2 | -19.4 | -30.7 | -36.7 | -30.4 | 95 | 3207 | -7.9 |
| user-round-search | glass | 1 | -11.7 | -23.9 | -29.9 | -20.4 | 45 | 4544 | +4.1 |
| users | pop | 2 | -18.8 | -33.3 | -36.9 | -33.0 | 162 | 672 |  |
| users-round | pop | 2 | -19.5 | -33.3 | -36.9 | -33.0 | 162 | 755 |  |
| contact | paper | 1 | -29.6 | -43.4 | -49.5 | -41.3 | 61 | 7571 | +8.4 |
| contact-round | paper | 1 | -31.0 | -43.8 | -49.9 | -41.7 | 61 | 7594 | +12.0 |
| id-card | paper | 2 | -23.1 | -42.5 | -47.5 | -43.9 | 173 | 7786 | -3.1 |
| fingerprint-pattern | digital | 1 | -28.6 | -36.4 | -42.4 | -36.4 | 100 | 2144 | -3.6 |
| key | click | 2 | -20.7 | -34.6 | -39.6 | -35.2 | 148 | 9565 | -6.6 |
| key-round | click | 2 | -20.1 | -34.5 | -39.7 | -35.4 | 148 | 9357 | -6.7 |
| key-square | click | 2 | -20.9 | -34.7 | -39.9 | -35.5 | 148 | 9866 | -6.6 |
| lock | click | 2 | -19.2 | -34.6 | -40.6 | -30.2 | 36 | 2855 | -6.2 |
| lock-keyhole | click | 1 | -12.7 | -33.4 | -39.4 | -22.9 | 9 | 10031 |  |
| lock-open | tick | 2 | -19.0 | -33.0 | -38.0 | -34.3 | 170 | 1340 |  |
| lock-keyhole-open | tick | 1 | -21.6 | -34.4 | -40.5 | -29.8 | 34 | 2398 | +12.0 |
| scan-face | digital | 1 | -25.8 | -33.8 | -38.5 | -34.0 | 143 | 2031 |  |
| scan-eye | digital | 1 | -26.0 | -33.9 | -39.9 | -34.0 | 102 | 2148 |  |
| at-sign | scratch | 1 | -19.6 | -38.5 | -41.6 | -39.9 | 268 | 7867 |  |
| crown | glass | 1 | -15.4 | -23.4 | -29.4 | -24.9 | 139 | 2943 |  |
| award | metal | 1 | -13.3 | -24.9 | -31.0 | -25.9 | 126 | 2072 |  |
| mail | paper | 2 | -28.5 | -42.3 | -47.3 | -47.1 | 383 | 7218 | -4.6 |
| mail-check | glass | 2 | -11.3 | -21.1 | -27.1 | -26.8 | 378 | 4327 |  |
| mail-exclamation-point | wood | 2 | -11.6 | -26.1 | -32.0 | -28.1 | 161 | 1662 |  |
| mail-question-mark | digital | 2 | -19.5 | -36.2 | -41.7 | -39.3 | 230 | 1655 | -5.9 |
| mail-plus | pop | 2 | -15.7 | -29.7 | -35.5 | -34.4 | 314 | 1853 |  |
| mail-x | wood | 3 | -12.6 | -27.4 | -31.0 | -30.4 | 350 | 1023 |  |
| mail-open | paper | 1 | -30.9 | -42.1 | -48.2 | -41.8 | 92 | 7466 |  |
| inbox | rubber | 2 | -14.4 | -27.8 | -33.8 | -29.1 | 136 | 729 |  |
| message-circle | pop | 1 | -18.0 | -31.2 | -37.2 | -28.1 | 50 | 586 |  |
| message-square | pop | 1 | -18.4 | -31.3 | -37.3 | -28.2 | 50 | 623 |  |
| message-circle-heart | rubber | 1 | -16.9 | -28.7 | -34.8 | -26.7 | 63 | 180 | -6.5 |
| message-square-text | scratch | 1 | -26.7 | -38.9 | -41.7 | -39.8 | 258 | 8140 |  |
| message-square-plus | pop | 1 | -15.7 | -29.7 | -35.7 | -26.0 | 43 | 728 |  |
| message-square-reply | air | 1 | -31.4 | -43.6 | -49.6 | -42.0 | 68 | 5149 | -4.4 |
| message-square-share | air | 1 | -31.1 | -43.6 | -49.6 | -41.6 | 63 | 4903 | -4.2 |
| message-square-exclamation-point | wood | 1 | -11.5 | -26.0 | -32.0 | -22.1 | 41 | 598 |  |
| messages-square | pop | 2 | -18.8 | -32.8 | -36.3 | -32.9 | 183 | 896 |  |
| messages-circle | pop | 2 | -18.9 | -32.8 | -36.3 | -32.9 | 183 | 920 |  |
| phone | metal | 3 | -15.8 | -27.9 | -33.7 | -29.9 | 169 | 3651 |  |
| phone-off | click | 2 | -21.7 | -34.6 | -40.7 | -33.6 | 78 | 497 | -6.7 |
| phone-call | metal | 3 | -15.8 | -27.9 | -33.7 | -29.9 | 169 | 3651 |  |
| phone-incoming | air | 2 | -30.5 | -42.8 | -48.8 | -42.5 | 93 | 4075 | -12.0 |
| phone-outgoing | air | 2 | -30.4 | -42.8 | -48.8 | -42.5 | 93 | 3997 | -12.0 |
| phone-missed | digital | 2 | -24.9 | -35.0 | -41.0 | -41.5 | 530 | 1012 |  |
| video | click | 2 | -23.5 | -35.5 | -41.5 | -36.0 | 112 | 1279 | +5.2 |
| video-off | click | 2 | -21.8 | -34.7 | -40.7 | -33.6 | 78 | 492 | -6.8 |
| mic | pop | 1 | -25.4 | -37.8 | -43.9 | -34.0 | 41 | 351 | +12.0 |
| mic-off | click | 2 | -20.8 | -34.6 | -40.6 | -33.5 | 78 | 484 | -6.7 |
| mic-vocal | pop | 1 | -25.4 | -36.9 | -42.9 | -33.7 | 48 | 332 | +12.0 |
| headphones | pluck | 2 | -25.3 | -37.0 | -42.2 | -39.9 | 236 | 429 | -5.3 |
| headset | click | 2 | -26.8 | -37.4 | -43.3 | -39.9 | 182 | 1184 |  |
| bell-ring | metal | 1 | -19.3 | -27.2 | -32.9 | -31.9 | 314 | 1683 | -11.8 |
| bell-check | glass | 2 | -11.3 | -21.1 | -25.6 | -25.8 | 418 | 4205 |  |
| bell-minus | pop | 2 | -21.7 | -30.9 | -36.8 | -32.5 | 148 | 903 | -7.5 |
| megaphone | digital | 1 | -25.6 | -38.2 | -44.2 | -38.7 | 111 | 1122 |  |
| radio | digital | 2 | -23.7 | -37.2 | -42.4 | -38.8 | 173 | 1390 | +7.4 |
| rss | pop | 2 | -19.4 | -32.4 | -37.7 | -34.3 | 185 | 1638 | +10.1 |
| globe | air | 1 | -32.7 | -44.1 | -50.1 | -45.1 | 126 | 4259 |  |
| hash | tick | 2 | -16.8 | -31.7 | -34.8 | -31.2 | 173 | 4723 |  |
| shopping-cart | rubber | 3 | -16.7 | -28.3 | -34.2 | -31.4 | 207 | 432 |  |
| shopping-cart-plus | pop | 2 | -15.7 | -29.7 | -34.3 | -34.2 | 393 | 785 |  |
| shopping-cart-minus | pop | 2 | -16.7 | -30.6 | -34.9 | -31.2 | 173 | 770 |  |
| shopping-bag | paper | 1 | -31.5 | -43.3 | -49.3 | -42.7 | 87 | 6506 | +3.4 |
| shopping-basket | wood | 2 | -13.5 | -28.8 | -34.1 | -30.6 | 176 | 1214 | +5.4 |
| store | metal | 1 | -19.5 | -27.2 | -33.2 | -28.9 | 150 | 3401 |  |
| package | thud | 1 | -13.6 | -25.9 | -31.9 | -24.6 | 75 | 119 | -4.0 |
| package-check | glass | 2 | -11.3 | -21.1 | -26.1 | -25.2 | 327 | 4247 |  |
| package-plus | pop | 2 | -18.0 | -31.1 | -35.4 | -33.6 | 262 | 737 | -4.9 |
| package-minus | pop | 2 | -16.6 | -31.0 | -37.0 | -28.4 | 55 | 324 | -6.4 |
| package-x | wood | 3 | -12.2 | -26.6 | -28.8 | -27.5 | 299 | 957 |  |
| package-search | thud | 2 | -13.8 | -26.7 | -30.2 | -28.3 | 262 | 4769 |  |
| package-open | paper | 1 | -32.4 | -43.3 | -49.3 | -42.9 | 91 | 6159 | +3.4 |
| box | wood | 1 | -14.7 | -29.0 | -35.0 | -25.3 | 43 | 396 |  |
| boxes | thud | 1 | -11.4 | -24.0 | -30.1 | -22.3 | 67 | 142 |  |
| tag | paper | 1 | -32.8 | -45.8 | -51.8 | -41.1 | 34 | 7445 | +12.0 |
| tags | paper | 1 | -29.2 | -43.1 | -49.1 | -41.0 | 62 | 7447 | +8.0 |
| ticket | paper | 2 | -6.0 | -36.6 | -42.6 | -38.0 | 138 | 11013 | -12.0 |
| ticket-check | glass | 1 | -11.3 | -21.1 | -27.1 | -20.5 | 88 | 3829 |  |
| ticket-percent | tick | 1 | -18.0 | -30.8 | -36.9 | -26.3 | 36 | 3884 | -6.4 |
| gift | pop | 2 | -19.4 | -32.4 | -38.4 | -36.6 | 269 | 5604 |  |
| shirt | air | 1 | -32.1 | -44.5 | -50.5 | -42.9 | 68 | 4090 | +8.2 |
| watch | tick | 2 | -16.1 | -31.0 | -37.1 | -38.9 | 632 | 4549 |  |
| gem | glass | 1 | -16.1 | -23.1 | -29.1 | -24.9 | 151 | 5623 |  |
| heart | rubber | 2 | -15.9 | -28.9 | -32.4 | -30.3 | 244 | 458 | -4.9 |
| heart-crack | wood | 2 | -13.6 | -26.9 | -32.6 | -28.0 | 136 | 348 |  |
| heart-handshake | rubber | 1 | -15.9 | -29.0 | -35.0 | -26.6 | 57 | 231 | -3.7 |
| bookmark-check | glass | 1 | -11.3 | -21.1 | -27.1 | -20.5 | 88 | 3829 |  |
| bookmark-plus | pop | 1 | -15.7 | -29.7 | -35.7 | -26.0 | 43 | 728 |  |
| bookmark | paper | 1 | -32.0 | -44.8 | -50.9 | -42.3 | 56 | 7767 |  |
| star | glass | 1 | -14.9 | -22.7 | -28.7 | -23.7 | 127 | 4797 |  |
| star-half | glass | 1 | -16.7 | -25.2 | -31.2 | -25.1 | 98 | 4016 |  |
| credit-card | air | 1 | -30.0 | -42.1 | -48.1 | -39.9 | 59 | 5990 |  |
| credit-card-check | glass | 1 | -11.3 | -21.1 | -27.1 | -20.5 | 88 | 3829 |  |
| credit-card-plus | pop | 1 | -15.7 | -29.7 | -35.7 | -26.0 | 43 | 728 |  |
| credit-card-minus | pop | 1 | -16.7 | -30.6 | -36.6 | -26.9 | 43 | 590 |  |
| credit-card-x | wood | 2 | -12.2 | -27.4 | -31.0 | -27.3 | 169 | 905 |  |
| wallet | click | 1 | -18.6 | -36.9 | -42.9 | -26.2 | 9 | 9567 |  |
| wallet-cards | paper | 1 | -30.4 | -43.0 | -49.0 | -40.9 | 63 | 7036 | +7.0 |
| banknote | paper | 1 | -31.6 | -42.8 | -48.8 | -42.5 | 92 | 7225 |  |
| coins | metal | 2 | -13.3 | -24.3 | -30.3 | -23.8 | 90 | 5332 |  |
| hand-coins | metal | 2 | -15.0 | -24.5 | -30.5 | -25.6 | 129 | 4116 |  |
| receipt | paper | 1 | -30.3 | -40.8 | -46.8 | -41.5 | 118 | 7627 |  |
| receipt-text | paper | 2 | -32.7 | -42.4 | -47.7 | -45.3 | 229 | 2184 | -5.0 |
| receipt-indian-rupee | tick | 2 | -19.1 | -30.7 | -36.7 | -35.4 | 301 | 5638 | -8.0 |
| search | glass | 1 | -14.1 | -26.2 | -32.2 | -23.2 | 51 | 4281 |  |
| search-check | glass | 1 | -11.3 | -21.1 | -27.1 | -20.5 | 88 | 3829 |  |
| search-x | wood | 2 | -12.3 | -27.4 | -31.1 | -27.3 | 170 | 944 |  |
| scan-search | glass | 1 | -11.7 | -23.9 | -29.9 | -20.4 | 45 | 4544 | +4.1 |
| map-pin | wood | 1 | -12.4 | -26.8 | -32.8 | -22.8 | 40 | 684 |  |
| map-pin-check | glass | 2 | -11.3 | -21.1 | -26.7 | -25.6 | 307 | 4275 |  |
| map-pin-plus | pop | 2 | -15.7 | -29.7 | -33.5 | -31.3 | 244 | 786 |  |
| map-pin-search | wood | 2 | -15.8 | -27.7 | -32.2 | -30.0 | 243 | 4966 |  |
| map-pin-house | wood | 2 | -12.6 | -25.4 | -31.5 | -25.2 | 94 | 935 |  |
| map-pin-off | click | 3 | -21.7 | -34.5 | -38.9 | -36.2 | 218 | 9576 | -6.7 |
| map-pinned | wood | 1 | -12.8 | -27.2 | -33.3 | -23.3 | 40 | 679 |  |
| map-pins | wood | 2 | -12.8 | -28.4 | -32.4 | -28.2 | 153 | 1408 |  |
| map | paper | 1 | -30.9 | -42.2 | -48.2 | -42.9 | 118 | 6789 |  |
| map-plus | pop | 2 | -15.7 | -29.7 | -35.7 | -36.1 | 447 | 1562 |  |
| map-minus | pop | 2 | -16.7 | -30.6 | -36.5 | -34.1 | 227 | 1740 |  |
| navigation | tick | 2 | -21.5 | -34.1 | -40.0 | -34.9 | 125 | 4809 | +12.0 |
| navigation-vertical | air | 1 | -32.2 | -44.9 | -51.0 | -43.4 | 70 | 4729 |  |
| compass | tick | 2 | -19.1 | -33.9 | -39.6 | -36.2 | 181 | 3477 |  |
| locate | digital | 1 | -24.9 | -36.8 | -42.8 | -33.9 | 51 | 1635 |  |
| locate-off | click | 2 | -19.6 | -34.6 | -40.6 | -33.5 | 78 | 489 | -6.8 |
| locate-fixed | digital | 1 | -29.1 | -36.3 | -42.3 | -36.3 | 100 | 2244 | -4.1 |
| route | pop | 2 | -19.7 | -33.9 | -39.7 | -40.2 | 457 | 4176 |  |
| route-off | click | 2 | -22.0 | -34.6 | -40.6 | -33.5 | 78 | 484 | -6.7 |
| waypoints | pop | 3 | -16.1 | -31.9 | -35.0 | -35.6 | 469 | 993 | +5.1 |
| earth | air | 1 | -34.9 | -46.6 | -52.5 | -47.7 | 130 | 4165 |  |
| earth-lock | click | 1 | -11.8 | -34.3 | -40.3 | -23.5 | 8 | 10135 |  |
| globe-lock | click | 1 | -14.3 | -34.8 | -40.8 | -24.2 | 9 | 9818 |  |
| truck | engine | 2 | -22.1 | -36.3 | -40.7 | -39.2 | 284 | 411 | -5.6 |
| truck-electric | spark | 2 | -24.3 | -42.3 | -47.9 | -45.6 | 236 | 7180 |  |
| warehouse | thud | 2 | -12.7 | -26.6 | -32.6 | -34.6 | 743 | 578 | +5.2 |
| container | thud | 2 | -12.9 | -25.8 | -31.8 | -25.6 | 96 | 173 | -4.1 |
| building | click | 3 | -6.0 | -35.1 | -41.1 | -37.3 | 168 | 11971 |  |
| building-complex | click | 3 | -6.0 | -35.1 | -41.1 | -37.3 | 168 | 11735 |  |
| landmark | thud | 1 | -11.1 | -23.6 | -29.6 | -22.4 | 75 | 105 |  |
| signpost | wood | 2 | -15.4 | -28.7 | -33.9 | -31.1 | 210 | 478 | +5.4 |
| signpost-big | wood | 2 | -15.7 | -28.7 | -34.7 | -29.4 | 117 | 669 | +3.3 |
| plane | air | 2 | -35.4 | -43.5 | -49.2 | -45.9 | 185 | 3904 | -5.7 |
| plane-takeoff | air | 2 | -34.3 | -43.3 | -48.5 | -45.9 | 220 | 3272 | -7.7 |
| plane-landing | air | 2 | -30.2 | -42.9 | -48.5 | -45.2 | 185 | 3472 | -12.0 |
| car | engine | 1 | -24.6 | -36.6 | -42.6 | -38.5 | 155 | 297 |  |
| car-front | engine | 2 | -23.7 | -36.2 | -42.2 | -37.0 | 119 | 492 | -5.2 |
| person-cycling | tick | 3 | -17.7 | -31.6 | -37.4 | -33.8 | 174 | 5781 | +4.1 |
| bus | engine | 2 | -25.8 | -36.9 | -41.3 | -37.6 | 171 | 4335 | +3.8 |
| tram-front | metal | 1 | -25.8 | -29.9 | -35.8 | -32.3 | 177 | 2225 |  |
| train-front | digital | 1 | -24.7 | -35.9 | -41.3 | -38.7 | 221 | 684 |  |
| ship | engine | 1 | -25.2 | -35.4 | -41.3 | -38.6 | 216 | 291 |  |
| ship-wheel | wood | 2 | -15.8 | -29.4 | -35.4 | -34.9 | 548 | 1018 |  |
| footprints | thud | 2 | -10.8 | -26.4 | -29.6 | -26.4 | 193 | 628 | +3.8 |
| layout-dashboard | tick | 4 | -18.0 | -30.3 | -35.0 | -32.0 | 201 | 4393 |  |
| layout-grid | tick | 3 | -18.6 | -31.0 | -36.9 | -32.4 | 141 | 4168 |  |
| layout-list | paper | 1 | -31.4 | -43.1 | -49.1 | -41.0 | 62 | 7513 | +10.3 |
| layout-template | tick | 3 | -18.1 | -30.4 | -34.9 | -31.0 | 162 | 4109 |  |
| grid-2x2 | tick | 1 | -16.6 | -31.3 | -37.3 | -25.4 | 26 | 3612 |  |
| grid-3x3 | tick | 2 | -17.1 | -31.3 | -35.7 | -30.2 | 113 | 4369 |  |
| columns-2 | air | 1 | -31.6 | -44.3 | -50.3 | -41.7 | 55 | 4714 | +5.5 |
| rows-2 | air | 1 | -30.3 | -44.4 | -50.4 | -41.7 | 54 | 4790 | +6.1 |
| table | tick | 2 | -16.7 | -32.6 | -35.7 | -33.5 | 243 | 4375 |  |
| table-properties | tick | 2 | -16.7 | -32.6 | -35.7 | -31.2 | 142 | 4364 |  |
| kanban | paper | 2 | -27.8 | -42.0 | -48.0 | -45.4 | 222 | 5867 | -9.3 |
| app-window | air | 1 | -30.2 | -44.3 | -50.3 | -41.8 | 57 | 4939 | +5.0 |
| app-window-mac | pop | 4 | -18.8 | -31.9 | -36.1 | -33.4 | 216 | 1238 | +5.9 |
| computer | click | 2 | -12.4 | -37.8 | -43.8 | -36.7 | 78 | 11008 |  |
| laptop | click | 1 | -15.1 | -37.3 | -43.3 | -26.7 | 9 | 10130 |  |
| tablet | tick | 1 | -17.9 | -34.0 | -40.0 | -27.4 | 22 | 3053 |  |
| smartphone | engine | 1 | -25.6 | -36.9 | -42.9 | -37.2 | 106 | 318 | +3.0 |
| chart-bar | tick | 3 | -17.6 | -30.5 | -35.0 | -30.5 | 142 | 3839 |  |
| chart-line | digital | 1 | -26.9 | -36.7 | -41.3 | -36.8 | 142 | 1543 |  |
| chart-pie | tick | 1 | -17.1 | -31.3 | -37.3 | -25.5 | 26 | 3622 |  |
| chart-area | air | 1 | -36.6 | -46.3 | -52.2 | -46.5 | 105 | 4355 |  |
| chart-no-axes-column | tick | 3 | -17.6 | -30.5 | -35.0 | -30.5 | 142 | 3839 |  |
| chart-no-axes-combined | digital | 1 | -26.7 | -36.7 | -41.2 | -36.7 | 142 | 1547 |  |
| chart-no-axes-gantt | tick | 3 | -18.5 | -30.4 | -34.8 | -31.4 | 182 | 4093 |  |
| chart-scatter | pop | 5 | -18.7 | -32.0 | -34.7 | -32.2 | 222 | 955 | +5.9 |
| chart-network | pop | 3 | -18.3 | -32.0 | -37.8 | -33.9 | 162 | 821 | +5.6 |
| chart-spline | digital | 1 | -27.0 | -36.3 | -41.0 | -36.5 | 142 | 1631 |  |
| trending-up | digital | 1 | -25.8 | -36.6 | -41.0 | -36.5 | 143 | 1278 |  |
| trending-down | digital | 1 | -25.5 | -36.8 | -41.2 | -36.7 | 143 | 1052 |  |
| activity | digital | 1 | -24.9 | -36.8 | -42.8 | -33.9 | 51 | 1635 |  |
| gauge | tick | 2 | -17.0 | -31.8 | -35.5 | -33.4 | 242 | 4342 |  |
| target | thud | 2 | -17.4 | -30.1 | -36.1 | -27.2 | 51 | 899 | +12.0 |
| crosshair | click | 1 | -14.1 | -35.3 | -41.3 | -24.7 | 9 | 9962 | +4.1 |
| sigma | scratch | 1 | -11.6 | -35.9 | -40.4 | -39.0 | 286 | 7921 |  |
| calculator | click | 4 | -5.7 | -33.0 | -38.4 | -35.8 | 218 | 11781 |  |
| database | tick | 2 | -17.0 | -30.9 | -36.9 | -31.7 | 120 | 1158 | -4.7 |
| database-zap | spark | 2 | -27.0 | -41.1 | -47.1 | -36.0 | 31 | 4720 | -12.0 |
| database-backup | tick | 3 | -16.5 | -30.6 | -36.4 | -35.6 | 531 | 4510 |  |
| file-chart-column | paper | 2 | -33.3 | -42.4 | -47.5 | -47.6 | 487 | 1614 | -6.3 |
| file-chart-line | paper | 2 | -33.3 | -42.3 | -48.0 | -48.1 | 505 | 1585 | -6.9 |
| file-spreadsheet | tick | 3 | -17.7 | -32.5 | -35.6 | -35.4 | 404 | 4011 |  |
| presentation | digital | 1 | -26.9 | -36.7 | -41.3 | -36.8 | 142 | 1543 |  |
| projector | click | 2 | -25.1 | -35.4 | -41.2 | -38.3 | 204 | 336 | +3.5 |
| lectern | wood | 1 | -16.1 | -29.5 | -35.5 | -26.5 | 50 | 291 |  |
| calendar | paper | 1 | -29.4 | -39.9 | -46.0 | -39.1 | 82 | 7087 |  |
| calendar-check | glass | 2 | -11.3 | -21.1 | -27.1 | -27.3 | 418 | 4343 |  |
| calendar-plus | pop | 2 | -15.7 | -29.7 | -35.5 | -34.9 | 354 | 2053 |  |
| calendar-x | wood | 3 | -12.8 | -27.4 | -31.0 | -30.9 | 390 | 985 |  |
| calendar-clock | tick | 3 | -17.8 | -31.0 | -34.8 | -36.6 | 624 | 4691 | -4.6 |
| calendar-days | paper | 2 | -27.8 | -42.0 | -47.9 | -45.5 | 232 | 5985 | -8.3 |
| list | paper | 1 | -32.2 | -43.0 | -49.0 | -41.0 | 62 | 7669 | +7.5 |
| list-check | glass | 2 | -16.0 | -26.4 | -29.7 | -27.2 | 224 | 4653 |  |
| list-todo | glass | 1 | -16.2 | -26.5 | -32.5 | -24.5 | 64 | 3751 |  |
| list-ordered | paper | 1 | -31.2 | -43.0 | -49.0 | -41.0 | 63 | 7514 | +6.9 |
| list-plus | pop | 1 | -18.2 | -32.0 | -38.0 | -28.3 | 43 | 729 |  |
| workflow | pop | 2 | -16.9 | -31.8 | -37.6 | -36.7 | 329 | 1014 | +4.6 |
| git-branch | pop | 1 | -20.0 | -34.5 | -40.5 | -30.0 | 35 | 725 |  |
| git-merge | digital | 1 | -25.7 | -36.4 | -42.4 | -36.5 | 102 | 1369 |  |
| git-pull-request | air | 1 | -29.3 | -44.4 | -50.4 | -42.0 | 58 | 5030 | +4.8 |
| git-commit-horizontal | pop | 1 | -20.2 | -34.5 | -40.5 | -29.9 | 35 | 616 |  |
| folder | paper | 2 | -28.1 | -40.4 | -46.4 | -41.3 | 124 | 2615 | -12.0 |
| folder-plus | pop | 1 | -15.7 | -29.7 | -35.7 | -26.0 | 43 | 728 |  |
| folder-check | glass | 1 | -11.3 | -21.1 | -27.1 | -20.5 | 88 | 3829 |  |
| folder-git | pop | 1 | -17.3 | -31.7 | -37.8 | -27.3 | 36 | 604 | +3.2 |
| folder-search | glass | 1 | -11.7 | -23.9 | -29.9 | -20.4 | 45 | 4544 | +4.1 |
| folder-lock | click | 1 | -13.9 | -34.4 | -40.4 | -23.8 | 9 | 10239 |  |
| folder-open | paper | 1 | -32.4 | -43.6 | -49.6 | -42.7 | 81 | 6691 | +4.8 |
| notebook | paper | 2 | -27.9 | -42.2 | -48.1 | -42.5 | 109 | 6801 | -7.1 |
| notebook-tabs | paper | 3 | -29.8 | -45.0 | -50.9 | -46.3 | 138 | 7813 |  |
| notebook-pen | scratch | 1 | -24.9 | -37.4 | -42.2 | -39.1 | 196 | 7598 |  |
| book | paper | 2 | -28.1 | -42.1 | -48.1 | -47.4 | 462 | 4029 | -9.9 |
| book-plus | pop | 1 | -15.7 | -29.7 | -35.7 | -26.0 | 43 | 728 |  |
| book-text | scratch | 1 | -27.1 | -38.4 | -41.4 | -39.5 | 255 | 8067 |  |
| book-search | glass | 1 | -11.7 | -23.9 | -29.9 | -20.4 | 45 | 4544 | +4.1 |
| book-bookmark | paper | 1 | -32.0 | -44.6 | -50.6 | -42.0 | 55 | 6977 | +12.0 |
| book-open | paper | 1 | -31.1 | -42.0 | -48.0 | -43.7 | 148 | 7121 | -7.4 |
| book-open-check | glass | 2 | -14.4 | -24.2 | -30.2 | -30.5 | 435 | 4374 |  |
| file | paper | 1 | -30.0 | -42.2 | -48.2 | -39.4 | 53 | 7452 | -6.0 |
| file-text | scratch | 2 | -26.0 | -38.3 | -40.5 | -40.0 | 353 | 8071 |  |
| file-plus | pop | 2 | -15.7 | -29.7 | -35.5 | -35.3 | 386 | 1428 |  |
| file-check | glass | 2 | -11.3 | -21.1 | -27.1 | -27.6 | 449 | 4304 |  |
| file-minus | pop | 2 | -18.6 | -32.0 | -38.0 | -35.3 | 217 | 1607 |  |
| file-pen | scratch | 2 | -23.4 | -35.3 | -39.5 | -37.6 | 259 | 7656 |  |
| file-search | glass | 2 | -11.7 | -23.9 | -29.8 | -29.6 | 388 | 5166 | +4.1 |
| file-image | paper | 2 | -29.0 | -38.0 | -43.9 | -41.0 | 204 | 3782 | -12.0 |
| file-play | click | 2 | -15.1 | -34.8 | -40.2 | -35.6 | 141 | 8337 |  |
| file-headphone | pluck | 2 | -25.9 | -37.1 | -42.7 | -39.8 | 203 | 927 | -5.3 |
| file-code | click | 3 | -20.4 | -35.9 | -41.1 | -38.1 | 200 | 10857 |  |
| file-user | pop | 2 | -18.6 | -32.2 | -37.8 | -34.2 | 175 | 1735 |  |
| file-lock | click | 2 | -12.9 | -34.5 | -39.9 | -34.7 | 121 | 9144 |  |
| newspaper | paper | 1 | -30.4 | -41.6 | -47.7 | -42.4 | 118 | 6769 |  |
| highlighter | scratch | 1 | -17.8 | -38.6 | -43.9 | -40.9 | 201 | 6526 |  |
| text-align-start | tick | 1 | -21.3 | -37.1 | -43.1 | -29.2 | 16 | 3583 | +12.0 |
| text-cursor | tick | 1 | -22.5 | -38.5 | -44.6 | -29.6 | 13 | 4214 | +12.0 |
| letter-h | tick | 1 | -17.1 | -32.6 | -38.6 | -26.1 | 23 | 3937 |  |
| quote | pop | 2 | -16.4 | -31.8 | -37.6 | -32.4 | 119 | 907 | +5.6 |
| text-quote | scratch | 1 | -24.7 | -37.7 | -40.4 | -38.5 | 254 | 8000 | +4.8 |
| image | glass | 1 | -16.0 | -24.2 | -30.2 | -24.7 | 112 | 3204 |  |
| image-plus | pop | 1 | -15.7 | -29.7 | -35.7 | -26.0 | 43 | 728 |  |
| image-minus | pop | 1 | -16.7 | -30.6 | -36.6 | -26.9 | 43 | 590 |  |
| image-down | rubber | 2 | -15.5 | -29.0 | -34.9 | -31.6 | 190 | 1756 | -3.1 |
| image-up | air | 1 | -32.9 | -43.6 | -49.6 | -43.5 | 98 | 4624 | -4.8 |
| image-play | click | 1 | -14.3 | -36.3 | -42.3 | -25.7 | 9 | 10208 |  |
| image-sparkles | glass | 1 | -15.6 | -22.9 | -29.0 | -24.0 | 127 | 5600 |  |
| images | paper | 1 | -32.8 | -43.6 | -49.6 | -41.5 | 62 | 7140 | +4.2 |
| gallery-horizontal | air | 1 | -33.3 | -46.7 | -52.7 | -44.4 | 59 | 5133 |  |
| gallery-vertical | air | 1 | -34.4 | -46.8 | -52.9 | -44.5 | 59 | 5103 |  |
| camera | click | 2 | -12.6 | -35.6 | -41.3 | -35.7 | 109 | 11588 |  |
| clapperboard | wood | 2 | -7.4 | -28.3 | -34.3 | -22.0 | 24 | 2640 |  |
| film | click | 2 | -21.7 | -36.0 | -42.0 | -35.5 | 87 | 439 | +12.0 |
| videotape | click | 2 | -26.3 | -35.6 | -41.4 | -38.1 | 186 | 398 | +6.3 |
| code | click | 2 | -10.8 | -37.7 | -43.7 | -36.6 | 78 | 11485 |  |
| code-xml | click | 2 | -14.3 | -35.4 | -41.4 | -34.3 | 78 | 10706 | +4.7 |
| braces | click | 2 | -10.0 | -38.0 | -44.0 | -36.9 | 78 | 11657 |  |
| brackets | click | 2 | -17.0 | -35.5 | -41.5 | -34.4 | 79 | 12017 | +4.6 |
| parentheses | click | 2 | -7.1 | -36.4 | -42.4 | -35.3 | 78 | 11835 |  |
| terminal | click | 1 | -24.5 | -44.1 | -50.1 | -32.3 | 7 | 9749 | +12.0 |
| square-terminal | click | 2 | -14.9 | -35.5 | -41.3 | -35.2 | 99 | 10337 | +5.0 |
| binary | digital | 4 | -28.1 | -39.4 | -42.5 | -39.7 | 209 | 1484 |  |
| blocks | wood | 1 | -15.6 | -29.8 | -35.8 | -25.3 | 36 | 500 |  |
| command | click | 1 | -26.8 | -45.0 | -51.1 | -33.2 | 7 | 9075 | +12.0 |
| cpu | digital | 2 | -24.1 | -37.2 | -42.9 | -39.0 | 166 | 1997 | +7.1 |
| gpu | engine | 1 | -29.9 | -37.3 | -43.1 | -40.8 | 237 | 409 |  |
| hard-drive | tick | 3 | -16.2 | -31.7 | -35.4 | -31.6 | 167 | 3484 | +5.3 |
| keyboard | click | 5 | -5.7 | -34.7 | -39.5 | -37.0 | 228 | 11482 |  |
| memory-stick | click | 1 | -15.7 | -35.4 | -41.5 | -24.8 | 9 | 10183 |  |
| mouse | tick | 3 | -7.9 | -33.5 | -39.4 | -35.1 | 148 | 5990 |  |
| bluetooth | digital | 1 | -25.9 | -34.6 | -40.6 | -35.0 | 111 | 1815 |  |
| wifi | digital | 1 | -27.2 | -36.6 | -42.5 | -38.0 | 141 | 1746 |  |
| wifi-off | click | 2 | -20.9 | -34.6 | -40.6 | -33.5 | 78 | 503 | -6.9 |
| battery | digital | 1 | -28.1 | -38.9 | -44.7 | -40.2 | 141 | 1464 |  |
| battery-charging | spark | 2 | -29.9 | -42.9 | -48.9 | -43.4 | 113 | 2101 |  |
| server | click | 2 | -6.4 | -34.8 | -40.5 | -38.5 | 250 | 7403 |  |
| server-cog | tick | 2 | -19.4 | -30.7 | -36.7 | -30.4 | 95 | 3207 | -7.9 |
| server-crash | spark | 1 | -22.9 | -39.4 | -45.4 | -35.2 | 38 | 5678 |  |
| server-off | click | 2 | -21.4 | -34.6 | -40.6 | -33.5 | 78 | 488 | -6.5 |
| cloud | air | 1 | -32.7 | -44.3 | -50.3 | -44.9 | 114 | 4082 |  |
| cloud-check | glass | 1 | -11.3 | -21.1 | -27.1 | -20.5 | 88 | 3829 |  |
| cloud-cog | tick | 2 | -19.4 | -30.7 | -36.7 | -30.4 | 95 | 3207 | -7.9 |
| cloud-upload | air | 1 | -32.6 | -43.5 | -49.6 | -43.2 | 93 | 4545 | -5.2 |
| cloud-download | rubber | 2 | -15.2 | -29.0 | -34.9 | -31.5 | 184 | 1512 | -3.1 |
| cloud-off | click | 2 | -19.2 | -34.6 | -40.6 | -33.5 | 78 | 485 | -6.7 |
| cloud-sun | air | 2 | -31.1 | -37.9 | -43.9 | -39.5 | 147 | 3451 | -12.0 |
| network | digital | 2 | -23.4 | -37.0 | -42.8 | -41.5 | 295 | 1630 | +4.7 |
| network-off | click | 2 | -20.7 | -34.6 | -40.6 | -33.5 | 78 | 481 | -6.7 |
| webhook | digital | 3 | -23.4 | -37.0 | -40.1 | -38.1 | 255 | 1563 | +4.7 |
| api | click | 1 | -15.1 | -35.0 | -41.0 | -24.3 | 9 | 9677 |  |
| orbit | air | 1 | -34.4 | -44.2 | -49.8 | -47.5 | 234 | 4059 | +3.9 |
| wrench | tick | 2 | -11.7 | -28.3 | -34.3 | -26.1 | 60 | 1690 |  |
| zap | spark | 1 | -31.8 | -46.4 | -52.5 | -42.6 | 42 | 5762 | +12.0 |
| zap-off | click | 2 | -21.6 | -34.6 | -40.6 | -33.5 | 78 | 483 | -6.7 |
| lightbulb | glass | 1 | -14.9 | -22.1 | -28.1 | -23.9 | 152 | 3522 |  |
| lightbulb-off | click | 2 | -20.9 | -34.5 | -40.6 | -33.5 | 78 | 491 | -6.7 |
| rocket | air | 2 | -32.6 | -43.6 | -48.2 | -45.9 | 236 | 3679 | -4.6 |
| atom | digital | 1 | -30.1 | -37.2 | -43.1 | -38.1 | 126 | 2787 |  |
| dna | digital | 1 | -29.4 | -38.1 | -43.4 | -39.7 | 171 | 1681 |  |
| percent | tick | 1 | -16.1 | -29.9 | -36.0 | -24.6 | 29 | 3899 |  |
| scale | metal | 1 | -18.2 | -27.4 | -33.4 | -28.0 | 115 | 1712 | +10.9 |
| flame | crackle | 1 | -33.4 | -50.0 | -53.7 | -51.2 | 225 | 5685 |  |
| bot | digital | 1 | -27.3 | -36.1 | -42.0 | -37.0 | 128 | 2041 |  |
| brain | digital | 2 | -22.5 | -37.1 | -42.8 | -38.6 | 154 | 1228 | +6.4 |
| brain-circuit | digital | 1 | -28.0 | -37.4 | -43.0 | -38.1 | 127 | 1550 |  |
| audio-lines | pluck | 2 | -26.3 | -37.6 | -43.0 | -39.5 | 179 | 886 |  |
| bug | tick | 4 | -16.5 | -31.7 | -36.4 | -32.4 | 159 | 5925 | +5.8 |
| bug-off | click | 2 | -19.9 | -34.6 | -40.6 | -33.5 | 78 | 486 | -6.6 |
| heart-pulse | rubber | 2 | -16.1 | -29.0 | -34.9 | -32.5 | 231 | 1232 | -3.7 |
| stethoscope | rubber | 1 | -20.9 | -33.3 | -39.3 | -29.5 | 42 | 237 | +12.0 |
| hospital | digital | 1 | -26.9 | -37.4 | -43.3 | -38.4 | 128 | 1626 |  |
| ambulance | digital | 1 | -26.7 | -36.5 | -39.6 | -38.5 | 310 | 1428 |  |
| syringe | air | 1 | -33.2 | -45.1 | -51.1 | -43.4 | 68 | 5534 |  |
| pill | wood | 1 | -12.2 | -28.8 | -34.8 | -21.6 | 19 | 1235 | +6.2 |
| pill-bottle | wood | 3 | -13.7 | -28.8 | -34.6 | -29.6 | 125 | 2241 | +5.8 |
| tablets | wood | 1 | -12.3 | -28.7 | -34.7 | -21.5 | 19 | 1781 | +5.2 |
| bandage | rubber | 1 | -16.6 | -30.2 | -36.2 | -26.5 | 43 | 307 |  |
| briefcase-medical | digital | 1 | -27.2 | -36.3 | -42.1 | -37.1 | 128 | 1623 | -5.4 |
| cross | digital | 1 | -26.9 | -37.4 | -43.3 | -38.4 | 128 | 1626 |  |
| thermometer | digital | 1 | -25.1 | -36.9 | -42.7 | -38.2 | 142 | 1173 | +3.1 |
| thermometer-sun | glass | 1 | -20.5 | -25.0 | -31.0 | -26.1 | 130 | 2676 | +12.0 |
| thermometer-snowflake | glass | 1 | -20.8 | -25.2 | -31.3 | -25.9 | 116 | 4575 | +12.0 |
| bone | wood | 1 | -16.4 | -30.9 | -37.0 | -26.5 | 36 | 575 |  |
| virus | pop | 1 | -25.3 | -35.2 | -41.3 | -33.1 | 62 | 226 | +12.0 |
| germ | pop | 1 | -25.3 | -36.9 | -42.9 | -33.7 | 48 | 264 | +12.0 |
| scan-heart | rubber | 1 | -14.6 | -26.8 | -32.8 | -24.4 | 58 | 182 |  |
| bed | rubber | 1 | -19.5 | -30.8 | -36.9 | -28.9 | 65 | 155 | +12.0 |
| bed-double | rubber | 2 | -17.4 | -29.4 | -35.0 | -30.6 | 147 | 421 | +3.3 |
| person-wheelchair-mobility | rubber | 1 | -20.4 | -31.5 | -37.5 | -29.1 | 58 | 211 | +12.0 |
| microscope | tick | 2 | -16.1 | -31.6 | -37.6 | -31.5 | 99 | 4036 | +4.2 |
| test-tube | glass | 2 | -13.8 | -27.5 | -30.9 | -26.8 | 156 | 1492 | +12.0 |
| flask-conical | drop | 2 | -25.5 | -39.1 | -42.2 | -37.6 | 140 | 1282 |  |
| utensils | metal | 1 | -16.2 | -27.2 | -33.2 | -27.0 | 96 | 4168 |  |
| utensils-crossed | metal | 1 | -16.3 | -27.2 | -33.3 | -27.1 | 96 | 3909 |  |
| chef-hat | pop | 1 | -24.8 | -37.5 | -43.5 | -33.6 | 41 | 495 | +12.0 |
| cooking-pot | metal | 2 | -11.8 | -27.6 | -31.2 | -27.4 | 164 | 1767 | +4.9 |
| soup | air | 1 | -35.7 | -43.7 | -49.6 | -45.2 | 144 | 6636 | -3.2 |
| pizza | rubber | 1 | -20.1 | -31.4 | -37.4 | -29.1 | 58 | 241 | +12.0 |
| sandwich | rubber | 1 | -18.6 | -31.7 | -37.7 | -28.5 | 48 | 242 |  |
| beef | crackle | 1 | -34.0 | -50.2 | -55.1 | -51.9 | 191 | 5706 |  |
| fish | drop | 1 | -26.7 | -38.7 | -44.8 | -34.8 | 40 | 947 | +11.4 |
| salad | paper | 1 | -33.2 | -43.4 | -49.4 | -43.0 | 91 | 6828 | +3.6 |
| apple | thud | 1 | -12.6 | -26.1 | -32.2 | -23.1 | 50 | 208 |  |
| carrot | pop | 1 | -17.9 | -31.7 | -37.7 | -28.0 | 43 | 381 | +3.3 |
| milk | drop | 2 | -26.3 | -37.2 | -43.2 | -37.3 | 102 | 1219 |  |
| coffee | air | 1 | -34.5 | -41.9 | -47.9 | -43.1 | 133 | 6629 |  |
| cup-soda | pop | 1 | -24.8 | -38.5 | -44.5 | -33.8 | 33 | 535 | +12.0 |
| wine | glass | 1 | -22.2 | -24.3 | -30.3 | -26.9 | 184 | 4123 | +5.5 |
| beer | glass | 1 | -17.8 | -25.7 | -31.8 | -26.7 | 125 | 2556 |  |
| glass-water | drop | 1 | -26.5 | -38.6 | -44.6 | -34.6 | 40 | 1079 | +12.0 |
| cake | crackle | 1 | -40.2 | -57.1 | -61.5 | -57.0 | 139 | 5217 |  |
| ice-cream-cone | pop | 1 | -24.9 | -37.5 | -43.5 | -33.7 | 41 | 450 | +12.0 |
| cookie | crackle | 1 | -37.9 | -52.6 | -58.4 | -52.6 | 105 | 5257 |  |
| house | click | 2 | -15.8 | -35.4 | -39.1 | -38.5 | 348 | 5171 | +3.4 |
| houses | click | 1 | -13.2 | -35.4 | -41.4 | -24.7 | 9 | 9475 | +4.4 |
| hotel | metal | 1 | -26.3 | -29.3 | -35.1 | -32.2 | 202 | 3697 |  |
| school | metal | 1 | -25.5 | -29.6 | -35.4 | -32.7 | 217 | 1913 |  |
| university | paper | 2 | -30.8 | -43.5 | -46.8 | -44.6 | 242 | 6325 | +7.2 |
| library | wood | 1 | -17.3 | -31.4 | -37.4 | -27.5 | 41 | 349 |  |
| library-big | wood | 1 | -16.8 | -30.1 | -36.2 | -27.1 | 49 | 291 |  |
| door-closed | wood | 2 | -15.4 | -29.6 | -35.2 | -30.7 | 142 | 821 |  |
| door-open | wood | 1 | -21.8 | -29.6 | -35.6 | -29.6 | 102 | 155 | +12.0 |
| bath | drop | 2 | -26.1 | -36.9 | -42.7 | -37.2 | 113 | 1260 |  |
| shower-head | drop | 3 | -27.3 | -38.4 | -44.3 | -40.9 | 185 | 1332 |  |
| sofa | rubber | 1 | -19.8 | -30.5 | -36.5 | -29.1 | 72 | 128 | +12.0 |
| armchair | rubber | 1 | -19.6 | -30.3 | -36.3 | -28.8 | 71 | 138 | +12.0 |
| lamp | click | 1 | -16.5 | -37.3 | -43.3 | -26.5 | 8 | 9668 |  |
| ruler | tick | 1 | -17.1 | -33.3 | -39.3 | -25.9 | 18 | 3982 |  |
| square-letter-p | digital | 1 | -26.8 | -37.0 | -43.0 | -36.6 | 92 | 1626 |  |
| trees | air | 1 | -33.5 | -44.2 | -50.2 | -45.3 | 129 | 4076 | +3.2 |
| tree-deciduous | air | 1 | -33.1 | -44.1 | -50.1 | -45.1 | 126 | 4114 | +3.5 |
| tree-palm | air | 1 | -33.7 | -44.3 | -50.2 | -45.8 | 146 | 3988 | +4.1 |
| sprout | pop | 1 | -18.1 | -31.9 | -38.0 | -28.2 | 42 | 454 | +5.7 |
| leaf | paper | 1 | -32.3 | -43.4 | -49.4 | -43.0 | 92 | 7072 | +3.9 |
| fence | wood | 3 | -16.2 | -28.6 | -34.5 | -30.7 | 169 | 1151 | +3.0 |
| hammer | wood | 2 | -9.3 | -27.8 | -33.8 | -24.2 | 44 | 1745 |  |
| droplet | drop | 1 | -25.3 | -37.4 | -43.4 | -34.0 | 46 | 1196 | -5.9 |
| droplets | drop | 2 | -25.3 | -37.4 | -41.4 | -38.0 | 186 | 1207 | -5.2 |
| camera-off | click | 2 | -21.8 | -34.6 | -40.6 | -33.5 | 78 | 490 | -6.5 |
| aperture | click | 2 | -14.2 | -35.4 | -41.1 | -37.3 | 169 | 10297 | +3.3 |
| crop | click | 1 | -17.7 | -37.9 | -43.9 | -27.2 | 9 | 9755 |  |
| focus | tick | 2 | -18.9 | -34.1 | -40.1 | -34.4 | 108 | 4734 |  |
| play | click | 1 | -22.6 | -43.7 | -49.7 | -31.9 | 7 | 9185 | +12.0 |
| pause | click | 1 | -26.2 | -45.3 | -51.3 | -33.5 | 7 | 10218 | +12.0 |
| volume | pluck | 1 | -29.8 | -38.0 | -44.0 | -38.4 | 110 | 223 | +4.4 |
| volume-1 | pluck | 1 | -30.3 | -38.0 | -44.0 | -38.4 | 110 | 308 | +3.8 |
| volume-2 | pluck | 1 | -30.6 | -38.0 | -44.0 | -38.3 | 109 | 384 | +3.5 |
| volume-x | thud | 1 | -12.3 | -26.4 | -32.4 | -22.6 | 42 | 160 | +3.3 |
| eighth-note | pluck | 1 | -32.1 | -37.3 | -43.3 | -38.8 | 143 | 733 |  |
| eighth-notes | pluck | 2 | -27.6 | -37.1 | -42.4 | -40.1 | 233 | 1137 | -5.6 |
| graduation-cap | paper | 1 | -31.7 | -44.4 | -50.4 | -41.7 | 54 | 7494 | +12.0 |
| pencil-ruler | scratch | 1 | -13.5 | -36.9 | -41.6 | -38.4 | 193 | 7360 |  |
| eraser | scratch | 1 | -22.3 | -37.7 | -42.5 | -39.1 | 181 | 5263 | +7.8 |
| certificate | thud | 1 | -12.0 | -26.2 | -32.2 | -23.2 | 50 | 184 |  |
| medal | metal | 1 | -19.9 | -28.1 | -34.1 | -28.7 | 115 | 2212 | +7.1 |
| trophy | digital | 2 | -25.4 | -36.1 | -40.4 | -39.5 | 324 | 2388 | -6.2 |
| podium | digital | 3 | -26.7 | -38.2 | -43.6 | -41.0 | 218 | 1106 |  |
| backpack | paper | 2 | -28.1 | -41.9 | -47.9 | -45.9 | 249 | 1468 | -12.0 |
| briefcase | click | 2 | -20.5 | -34.9 | -40.8 | -39.5 | 292 | 578 | -3.9 |
| briefcase-business | click | 1 | -24.3 | -44.5 | -50.5 | -32.6 | 7 | 10166 | +12.0 |
| luggage | rubber | 1 | -20.5 | -31.5 | -37.5 | -29.1 | 58 | 228 | +12.0 |
| tent | air | 1 | -32.3 | -44.5 | -50.5 | -43.2 | 74 | 4338 | +6.7 |
| tent-tree | air | 1 | -34.6 | -44.3 | -50.3 | -44.8 | 113 | 4180 | +4.7 |
| mountain | air | 1 | -33.4 | -44.6 | -50.6 | -44.0 | 88 | 3686 | +8.8 |
| mountain-snow | glass | 1 | -16.0 | -23.9 | -29.9 | -24.4 | 112 | 4802 | +3.5 |
| binoculars | glass | 1 | -12.4 | -24.1 | -30.1 | -21.2 | 51 | 3996 | +6.1 |
| passport | thud | 1 | -13.4 | -27.0 | -33.0 | -24.1 | 52 | 177 |  |
| fuel | drop | 3 | -27.7 | -38.8 | -44.4 | -40.2 | 152 | 943 |  |
| thumbs-up | pop | 1 | -19.8 | -33.4 | -39.4 | -29.6 | 42 | 594 |  |
| thumbs-down | pop | 1 | -20.6 | -33.9 | -39.9 | -30.0 | 41 | 557 |  |
| flag | air | 1 | -32.0 | -44.2 | -50.2 | -43.3 | 80 | 4356 | +4.2 |
| flag-triangle-right | air | 1 | -32.1 | -44.4 | -50.4 | -43.2 | 76 | 4397 | +5.9 |
| hand | air | 1 | -31.6 | -44.6 | -50.6 | -43.4 | 76 | 4369 | +8.4 |
| hand-heart | rubber | 1 | -12.9 | -26.6 | -32.6 | -24.1 | 56 | 214 |  |
| hand-helping | pop | 1 | -20.7 | -33.9 | -40.0 | -30.7 | 48 | 504 |  |
| handshake | rubber | 2 | -15.6 | -29.6 | -35.2 | -32.1 | 197 | 431 | +4.7 |
| party-popper | pop | 2 | -21.1 | -31.9 | -37.4 | -34.4 | 198 | 8039 | +5.0 |
| gamepad | click | 2 | -15.8 | -35.4 | -41.3 | -35.2 | 98 | 12540 | +4.1 |
| gamepad-2 | click | 2 | -6.4 | -35.8 | -41.8 | -35.2 | 87 | 11829 |  |
| gamepad-directional | click | 1 | -24.1 | -44.4 | -50.4 | -32.6 | 7 | 9408 | +12.0 |
| joystick | tick | 2 | -14.5 | -31.4 | -34.7 | -30.1 | 139 | 4037 | +3.1 |
| swords | metal | 1 | -16.5 | -26.9 | -32.9 | -28.6 | 150 | 2352 | -4.2 |
| skull | wood | 2 | -11.6 | -28.9 | -34.7 | -30.1 | 139 | 1517 | +8.0 |
| ghost | air | 1 | -33.4 | -44.4 | -50.3 | -45.7 | 139 | 3761 | +5.5 |
| dice-1 | wood | 2 | -15.3 | -29.6 | -35.6 | -28.7 | 82 | 1060 |  |
| dice-2 | wood | 2 | -14.9 | -29.6 | -35.6 | -28.7 | 82 | 1164 |  |
| dice-3 | wood | 2 | -15.2 | -29.6 | -35.6 | -28.7 | 82 | 1125 |  |
| dice-4 | wood | 2 | -15.2 | -29.6 | -35.6 | -28.7 | 82 | 1160 |  |
| dice-5 | wood | 2 | -15.6 | -29.6 | -35.6 | -28.7 | 82 | 1102 |  |
| dice-6 | wood | 2 | -15.1 | -29.6 | -35.6 | -28.7 | 82 | 1124 |  |
| dices | wood | 2 | -15.7 | -29.0 | -35.1 | -28.8 | 95 | 1179 |  |
| chess-pawn | wood | 1 | -13.8 | -28.3 | -34.4 | -24.7 | 43 | 399 |  |
| chess-rook | wood | 1 | -13.7 | -28.3 | -34.4 | -24.6 | 43 | 390 |  |
| chess-bishop | wood | 1 | -14.3 | -28.5 | -34.5 | -24.8 | 43 | 397 |  |
| chess-knight | wood | 1 | -14.5 | -28.5 | -34.5 | -24.8 | 43 | 396 |  |
| chess-queen | wood | 1 | -14.1 | -28.5 | -34.5 | -24.8 | 43 | 400 |  |
| chess-king | wood | 1 | -13.7 | -28.4 | -34.4 | -24.7 | 43 | 400 |  |
