import '@testing-library/jest-dom/vitest';
// jsdom gaps: matchMedia, ResizeObserver, IntersectionObserver, <dialog>, scrollIntoView, pointer capture.
import { vi } from 'vitest';
const mq = (q: string) => ({ matches: (globalThis as any).__reduced && q.includes('reduce'), media: q, onchange: null, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent: () => false });
Object.defineProperty(window, 'matchMedia', { writable: true, value: vi.fn(mq) });
(globalThis as any).ResizeObserver = class { observe() {} unobserve() {} disconnect() {} };
(globalThis as any).IntersectionObserver = class { constructor(public cb: any) {} observe() {} unobserve() {} disconnect() {} };
Element.prototype.scrollIntoView = function () {};
(Element.prototype as any).scrollTo = function () {};
(window as any).scrollTo = () => {};
(Element.prototype as any).setPointerCapture = function () {}; (Element.prototype as any).releasePointerCapture = function () {}; (Element.prototype as any).hasPointerCapture = () => false;
const D = (window as any).HTMLDialogElement?.prototype;
if (D && !D.showModal) {
  D.showModal = function () { this.setAttribute('open', ''); (this as any).open = true; };
  D.close = function () { this.removeAttribute('open'); (this as any).open = false; this.dispatchEvent(new Event('close')); };
  Object.defineProperty(D, 'open', { get() { return this.hasAttribute('open'); }, set(v) { v ? this.setAttribute('open', '') : this.removeAttribute('open'); }, configurable: true });
}
if (!(globalThis as any).CSS) (globalThis as any).CSS = {};
if (!(globalThis as any).CSS.escape) (globalThis as any).CSS.escape = (s: string) => s.replace(/[^a-zA-Z0-9_-]/g, (c) => '\\' + c);
(document as any).fonts = { ready: Promise.resolve() };
// Frames are 16 ms timeouts, looked up at call time. jsdom runs every frame off one shared timer, and a test that
// fakes timers can leave that timer on a clock that is gone; after that no frame runs for the rest of the file.
{
  let seq = 0; const pending = new Map<number, ReturnType<typeof setTimeout>>();
  const raf = (cb: FrameRequestCallback) => { const id = ++seq; pending.set(id, setTimeout(() => { pending.delete(id); cb(performance.now()); }, 16)); return id; };
  const caf = (id: number) => { clearTimeout(pending.get(id)); pending.delete(id); };
  for (const w of new Set<any>([globalThis, window])) { w.requestAnimationFrame = raf; w.cancelAnimationFrame = caf; }
}
import { afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';
afterEach(() => cleanup());
