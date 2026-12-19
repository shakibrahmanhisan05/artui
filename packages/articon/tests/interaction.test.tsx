// @vitest-environment jsdom
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { act, createRef } from 'react';
import { createRoot } from 'react-dom/client';
import { Bell, type IconHandle } from '../src/react/index';
import { resetConfig } from '../src/core/config';
import { mockAnimate, mockMatchMedia } from './helpers';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

describe('triggers on the parent control', () => {
  let m: ReturnType<typeof mockAnimate>;
  let host: HTMLDivElement;
  beforeEach(() => { resetConfig(); m = mockAnimate(); mockMatchMedia(false); host = document.createElement('div'); document.body.appendChild(host); });
  afterEach(() => { m.restore(); host.remove(); });

  const mountBtn = async (props: any = {}) => {
    const ref = createRef<IconHandle>();
    await act(async () => createRoot(host).render(<button aria-label="Notifications"><Bell ref={ref} {...props} /></button>));
    return { btn: host.querySelector('button')!, svg: host.querySelector('svg')!, ref };
  };

  it('keyboard focus triggers the same motion as hover', async () => {
    const { btn } = await mountBtn();
    btn.focus(); // jsdom treats programmatic focus as focus-visible
    expect(document.activeElement).toBe(btn);
    expect(m.fn).toHaveBeenCalled();
  });
  it('pointer hover triggers motion, touch "hover" does not', async () => {
    const { btn } = await mountBtn();
    const ev = (t: string) => Object.assign(new Event('pointerenter'), { pointerType: t });
    btn.dispatchEvent(ev('touch'));
    expect(m.fn).not.toHaveBeenCalled();
    btn.dispatchEvent(ev('mouse'));
    expect(m.fn).toHaveBeenCalled();
  });
  it('the icon never takes the hit target (pointer-events: none) and the button keeps its name', async () => {
    const { svg, btn } = await mountBtn();
    expect(svg.style.pointerEvents).toBe('none');
    expect(svg.getAttribute('aria-hidden')).toBe('true');
    expect(btn.getAttribute('aria-label')).toBe('Notifications');
  });
  it('programmatic play() works; animate={false} disables triggers', async () => {
    const { btn, ref } = await mountBtn({ animate: false });
    btn.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    expect(m.fn).not.toHaveBeenCalled();
    ref.current!.play();
    expect(m.fn).toHaveBeenCalled();
  });
});
