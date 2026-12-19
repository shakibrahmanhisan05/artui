/**
 * Framework-free usage: plain SVG strings, mounting into any element, and an optional
 * <articon-icon> custom element. Nothing here touches `window` at import time.
 */
import type { IconDef, Variant } from '../core/types';
import { renderSVG } from '../core/render';
import { attach, play, type AnimateProp, type SoundMode } from '../core/attach';

export { renderSVG };
export * from '../core/config';
export { play, attach } from '../core/attach';
export { unlockAudio } from '../core/audio';

let counter = 0;

export interface MountOptions {
  variant?: Variant;
  size?: number;
  strokeWidth?: number;
  label?: string;
  animate?: AnimateProp;
  sound?: SoundMode;
}

/** Render `def` into `host` (replacing its content) and wire triggers. */
export function mount(host: Element, def: IconDef, o: MountOptions = {}) {
  host.innerHTML = renderSVG(def, { ...o, uid: `acm${++counter}` });
  const svg = host.querySelector('svg')!;
  (svg as SVGElement).style.pointerEvents = 'none';
  const detach = attach(svg, def, { animate: o.animate, sound: o.sound });
  return {
    svg,
    play: () => play(svg, def, { reason: 'api', sound: o.sound }),
    destroy: () => {
      detach();
      host.innerHTML = '';
    },
  };
}

/**
 * Register <articon-icon name="bell" variant="outline" size="24" animate="hover" label="…">.
 * `load` resolves a name to its definition (e.g. the generated `loadIcon`).
 */
export function defineArticonElement(load: (name: string) => Promise<IconDef | null>, tag = 'articon-icon') {
  if (typeof customElements === 'undefined' || customElements.get(tag)) return;
  class ArticonIcon extends HTMLElement {
    static observedAttributes = ['name', 'variant', 'size', 'animate', 'label', 'sound'];
    private m?: ReturnType<typeof mount>;
    private token = 0;
    connectedCallback() {
      this.render();
    }
    attributeChangedCallback() {
      if (this.isConnected) this.render();
    }
    disconnectedCallback() {
      this.m?.destroy();
    }
    play() {
      this.m?.play();
    }
    private async render() {
      const t = ++this.token;
      const def = await load(this.getAttribute('name') || '');
      if (!def || t !== this.token) return;
      this.m?.destroy();
      const a = this.getAttribute('animate');
      const snd = this.getAttribute('sound');
      this.m = mount(this, def, {
        variant: (this.getAttribute('variant') as Variant) || 'outline',
        size: Number(this.getAttribute('size')) || 24,
        label: this.getAttribute('label') || undefined,
        animate: (a === 'none' ? 'none' : (a as AnimateProp)) || 'hover',
        sound: snd === 'false' ? false : snd === 'always' ? 'always' : true,
      });
    }
  }
  customElements.define(tag, ArticonIcon);
}
