/**
 * Structural affordance glyphs only (chevrons, check, close, drag grip…). These are component anatomy,
 * not an icon set: content icons come from the `icon` slot (Articon or any ReactNode).
 */
import type { SVGProps } from 'react';
type G = SVGProps<SVGSVGElement> & { size?: number };
// Decorative by default. Given an aria-label, a glyph is a labelled image, so the label is read (e.g. "(opens in a new tab)").
const S = ({ size = 16, children, ...r }: G & { children: React.ReactNode }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" focusable="false"
    {...(r['aria-label'] ? { role: 'img' } : { 'aria-hidden': true })} {...r}>{children}</svg>
);
export const ChevronDown = (p: G) => <S {...p}><path d="m6 9 6 6 6-6" /></S>;
export const ChevronRight = (p: G) => <S data-aui-flip="" {...p}><path d="m9 6 6 6-6 6" /></S>;
export const ChevronLeft = (p: G) => <S data-aui-flip="" {...p}><path d="m15 6-6 6 6 6" /></S>;
export const ChevronUp = (p: G) => <S {...p}><path d="m6 15 6-6 6 6" /></S>;
export const Table = (p: G) => <S {...p}><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M3 10h18M3 15h18M9 10v10" /></S>;
export const Check = (p: G) => <S {...p}><path d="M5 12.5 10 17 19 7" /></S>;
export const Close = (p: G) => <S {...p}><path d="M6 6l12 12M18 6 6 18" /></S>;
export const Dash = (p: G) => <S {...p}><path d="M6 12h12" /></S>;
export const Plus = (p: G) => <S {...p}><path d="M12 5v14M5 12h14" /></S>;
export const Minus = Dash;
export const Search = (p: G) => <S {...p}><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4 4" /></S>;
export const Menu = (p: G) => <S {...p}><path d="M4 7h16M4 12h16M4 17h16" /></S>;
export const More = (p: G) => <S {...p} fill="currentColor" stroke="none"><circle cx="5.5" cy="12" r="1.7" /><circle cx="12" cy="12" r="1.7" /><circle cx="18.5" cy="12" r="1.7" /></S>;
export const MoreV = (p: G) => <S {...p} fill="currentColor" stroke="none"><circle cx="12" cy="5.5" r="1.7" /><circle cx="12" cy="12" r="1.7" /><circle cx="12" cy="18.5" r="1.7" /></S>;
export const Grip = (p: G) => <S {...p} fill="currentColor" stroke="none">{[7, 12, 17].flatMap((y) => [9, 15].map((x) => <circle key={`${x}${y}`} cx={x} cy={y} r="1.5" />))}</S>;
export const ArrowLeft = (p: G) => <S data-aui-flip="" {...p}><path d="M19 12H5M11 6l-6 6 6 6" /></S>;
export const ArrowRight = (p: G) => <S data-aui-flip="" {...p}><path d="M5 12h14M13 6l6 6-6 6" /></S>;
export const ArrowUp = (p: G) => <S {...p}><path d="M12 19V5M6 11l6-6 6 6" /></S>;
export const ArrowDown = (p: G) => <S {...p}><path d="M12 5v14M6 13l6 6 6-6" /></S>;
export const External = (p: G) => <S {...p}><path d="M14 5h5v5M19 5l-8 8M17 14v4a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1h4" /></S>;
export const Eye = (p: G) => <S {...p}><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" /><circle cx="12" cy="12" r="3" /></S>;
export const EyeOff = (p: G) => <S {...p}><path d="M4 4l16 16M10 6c.6-.3 1.3-.5 2-.5 6 0 9.5 6.5 9.5 6.5s-.9 1.6-2.5 3.3M6.6 6.9C4 8.6 2.5 12 2.5 12S6 18.5 12 18.5c1.6 0 3-.4 4.2-1.1M9.9 9.9a3 3 0 0 0 4.2 4.2" /></S>;
export const Alert = (p: G) => <S {...p}><path d="M12 3.5 2.8 19.5h18.4L12 3.5Z" /><path d="M12 10v4M12 17h.01" /></S>;
export const Info = (p: G) => <S {...p}><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></S>;
export const CheckCircle = (p: G) => <S {...p}><circle cx="12" cy="12" r="9" /><path d="m8 12.5 2.8 2.7L16 9.5" /></S>;
export const ErrorCircle = (p: G) => <S {...p}><circle cx="12" cy="12" r="9" /><path d="M12 7.5v5.5M12 16.5h.01" /></S>;
export const Calendar = (p: G) => <S {...p}><rect x="3.5" y="5" width="17" height="15" rx="2" /><path d="M3.5 10h17M8 3v4M16 3v4" /></S>;
export const Clock = (p: G) => <S {...p}><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></S>;
export const Upload = (p: G) => <S {...p}><path d="M12 15V4M7 9l5-5 5 5M5 15v4h14v-4" /></S>;
export const Star = ({ filled, ...p }: G & { filled?: boolean }) => <S {...p} fill={filled ? 'currentColor' : 'none'}><path d="m12 3.6 2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.2-4.1 5.8-.8L12 3.6Z" /></S>;
export const Copy = (p: G) => <S {...p}><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" /></S>;
export const Play = (p: G) => <S {...p} fill="currentColor" stroke="none"><path d="M8 5.5v13a1 1 0 0 0 1.5.9l10-6.5a1 1 0 0 0 0-1.7l-10-6.6A1 1 0 0 0 8 5.5Z" /></S>;
export const Pause = (p: G) => <S {...p} fill="currentColor" stroke="none"><rect x="6.5" y="5" width="4" height="14" rx="1" /><rect x="13.5" y="5" width="4" height="14" rx="1" /></S>;
export const Spinner = ({ size = 16, ...p }: G) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" focusable="false" className="aui-spinner-svg" {...p}>
    <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeOpacity=".22" strokeWidth="2.5" />
    <path d="M21 12a9 9 0 0 0-9-9" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
  </svg>
);
export const Camera = (p: G) => <S {...p}><path d="M4 8h3l2-3h6l2 3h3v11H4z" /><circle cx="12" cy="13" r="3.5" /></S>;
export const Mic = (p: G) => <S {...p}><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3" /></S>;
export const Video = (p: G) => <S {...p}><rect x="3" y="6" width="13" height="12" rx="2" /><path d="m16 10 5-3v10l-5-3" /></S>;
export const Picture = (p: G) => <S {...p}><rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="9" cy="10" r="2" /><path d="m3 18 6-5 4 3 3-2 5 4" /></S>;
export const Stop = (p: G) => <S {...p}><rect x="6" y="6" width="12" height="12" rx="2" /></S>;
export const Record = (p: G) => <S {...p}><circle cx="12" cy="12" r="6" fill="currentColor" /></S>;
export const Rotate = (p: G) => <S {...p}><path d="M20 12a8 8 0 1 1-3-6.2M20 4v5h-5" /></S>;
export const FlipH = (p: G) => <S {...p}><path d="M12 3v18M8 7 3 12l5 5V7zM16 7l5 5-5 5V7z" /></S>;
export const ZoomIn = (p: G) => <S {...p}><circle cx="11" cy="11" r="6" /><path d="m20 20-4.5-4.5M11 8v6M8 11h6" /></S>;
export const ZoomOut = (p: G) => <S {...p}><circle cx="11" cy="11" r="6" /><path d="m20 20-4.5-4.5M8 11h6" /></S>;
export const Download = (p: G) => <S {...p}><path d="M12 4v11m-5-5 5 5 5-5M5 20h14" /></S>;
export const Expand = (p: G) => <S {...p}><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" /></S>;
export const Captions = (p: G) => <S {...p}><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M10 10.5a2 2 0 1 0 0 3M17 10.5a2 2 0 1 0 0 3" /></S>;
export const Pip = (p: G) => <S {...p}><rect x="3" y="5" width="18" height="14" rx="2" /><rect x="12" y="11" width="7" height="6" rx="1" fill="currentColor" /></S>;
export const Volume = (p: G) => <S {...p}><path d="M4 9h4l5-4v14l-5-4H4zM16 9a4 4 0 0 1 0 6" /></S>;
export const Crop = (p: G) => <S {...p}><path d="M6 2v14h14M2 6h14v14" /></S>;
export const Link = (p: G) => <S {...p}><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" /></S>;
export const Lock = (p: G) => <S {...p}><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></S>;
export const Refresh = (p: G) => <S {...p}><path d="M4 12a8 8 0 0 1 14-5.3M20 4v4h-4M20 12a8 8 0 0 1-14 5.3M4 20v-4h4" /></S>;
export const Pencil = (p: G) => <S {...p}><path d="M4 20h4L19.5 8.5a2.1 2.1 0 0 0-4-4L4 16z" /><path d="M14 6l4 4" /></S>;
export const Smile = (p: G) => <S {...p}><circle cx="12" cy="12" r="9" /><path d="M8 14.5a4.6 4.6 0 0 0 8 0M9 9.5v.5M15 9.5v.5" /></S>;
export const Cog = (p: G) => <S {...p}><circle cx="12" cy="12" r="3.4" /><path d="M12 2.5v3.2M12 18.3v3.2M2.5 12h3.2M18.3 12h3.2M5.3 5.3l2.3 2.3M16.4 16.4l2.3 2.3M5.3 18.7l2.3-2.3M16.4 7.6l2.3-2.3" /></S>;
export const Users = (p: G) => <S {...p}><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6 6 0 0 1 3.5 6" /></S>;
export const Ticket = (p: G) => <S {...p}><path d="M3 8a2 2 0 0 0 0 4v0a2 2 0 0 1 0 4v2h18v-2a2 2 0 0 1 0-4 2 2 0 0 0 0-4V6H3z" /><path d="M14 6v12" strokeDasharray="2 2" /></S>;
export const Scan = (p: G) => <S {...p}><path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M4 12h16" /></S>;
export const File = (p: G) => <S {...p}><path d="M6 3h8l4 4v14H6zM14 3v4h4" /></S>;
export const Globe = (p: G) => <S {...p}><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" /></S>;
export const Swap = (p: G) => <S {...p}><path d="M7 4 3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7" /></S>;
