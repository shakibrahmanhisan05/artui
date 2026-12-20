# Articon integration

ArtUI uses Articon only through `@tarunno/articon/react`'s public API. `@tarunno/articon` is an optional peer dependency; in this monorepo it is a `workspace:*` dev dependency.

## Icon slot

Every `icon`, `iconEnd` and similar prop takes an `IconSource`:

```tsx
import { Bell, Search } from '@tarunno/articon/react';
<Button icon={Bell}>Notify me</Button>              // component type: ArtUI renders it
<IconButton label="Search" icon={<Search animate="hover" />} />  // element: rendered as given
<Button icon={<MyOwnSvg />}>Save</Button>          // anything else
```

When you pass a **component type**, ArtUI renders it with the right `size` for the control, `aria-hidden`, your `iconAnimate` value if you set one (with `"hover"`, Articon animates on hover, focus and press of the nearest interactive ancestor), and `sound={false}` unless you set `soundSource="icon"`. An **element** is rendered exactly as you wrote it, so you decide its props.

ArtUI's structural glyphs (chevrons, check, close, drag handle, spinner) are drawn by ArtUI. They are affordances, not icons, and ArtUI works with no icon library installed.

## Who plays the sound

| Situation | Cue owner |
| --- | --- |
| Button, toggle, tab, menu item with an icon | ArtUI (icon rendered with `sound={false}`) |
| Button with `soundSource="icon"` | Articon (ArtUI plays nothing for that press) |
| A standalone Articon icon outside any ArtUI control | Articon |
| An Articon element you passed with `sound` set | You decided. ArtUI's event dedupe still prevents two cues for the same event. |

## Shared settings

```ts
import * as Articon from '@tarunno/articon/react';
import { linkArticon } from '@tarunno/artui';
const unlink = linkArticon({ configure: Articon.configure, getConfig: Articon.getConfig, subscribe: Articon.subscribe });
```

Turning sound on or changing volume in either library updates the other. Motion needs no link: both follow `prefers-reduced-motion`, and the gallery maps ArtUI's `auto / reduced / none` to Articon's `setMotionPreference('system' | 'reduce' | 'reduce')`.
