// "Share my drawing" (PRESS-IT.md §6.3): the picture made on the device (lib/draw-snap.ts), shown as a normal image that
// a long press can save, with Download, and the native share sheet where it takes a file (Instagram's browser may not).
// Loaded on first use, so the /draw page doesn't carry the dialog.
import { Dialog } from '@tarunno/artui';
import Key from '../site/Key.tsx';

export interface PictureStrings { title: string; alt: string; hold: string; local: string; share: string; download: string; close: string }
export interface Picture { url: string; file: File; name: string; link: string }

export default function SharePicture({ s, pic, open, onOpenChange }: { s: PictureStrings; pic: Picture; open: boolean; onOpenChange: (o: boolean) => void }) {
  let canShare = false;
  try { canShare = typeof navigator.share === 'function' && typeof navigator.canShare === 'function' && navigator.canShare({ files: [pic.file] }); } catch { /* no file sharing */ }
  const share = () => { void navigator.share({ files: [pic.file], url: pic.link }).catch(() => { /* closed, or not allowed here: the image and Download stay */ }); };
  return (
    <Dialog open={open} onOpenChange={onOpenChange} title={s.title} size="sm" closeLabel={s.close} bodyClassName="dr-picture">
      <img src={pic.url} alt={s.alt.replace('{name}', pic.name)} width={1080} height={1350} />
      <p>{s.hold} {s.local}</p>
      <div className="dr-picture__keys">
        {canShare && <Key tone="primary" size="sm" wide onClick={share}><span className="key__label">{s.share}</span></Key>}
        <Key tone="plain" size="sm" wide href={pic.url} download={pic.file.name}><span className="key__label">{s.download}</span></Key>
      </div>
    </Dialog>
  );
}
