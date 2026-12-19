// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { renderToString } from 'react-dom/server';
import { Bell, Trash2, StarFilled, Settings } from '../src/generated/react/index';

describe('React / SSR', () => {
  it('renders a static, decorative SVG on the server with no window access', () => {
    expect(typeof (globalThis as any).window).toBe('undefined');
    const html = renderToString(<Bell />);
    expect(html).toContain('viewBox="0 0 24 24"');
    expect(html).toContain('aria-hidden="true"');
    expect(html).toContain('data-ac="bell"');
    expect(html).not.toContain('role="img"');
  });
  it('labelled icons are exposed as images with an accessible name', () => {
    const html = renderToString(<Settings label="Settings" />);
    expect(html).toContain('role="img"');
    expect(html).toContain('aria-label="Settings"');
  });
  it('is deterministic (hydration-safe) and instance ids never collide', () => {
    const a = renderToString(<><Bell variant="solid" /><Bell variant="solid" /></>);
    expect(renderToString(<><Bell variant="solid" /><Bell variant="solid" /></>)).toBe(a);
    const ids = [...a.matchAll(/id="([^"]+)"/g)].map((m) => m[1]);
    expect(new Set(ids).size).toBe(ids.length);
  });
  it('legacy aliases work (Trash2 → trash, StarFilled → star in solid)', () => {
    expect(renderToString(<Trash2 />)).toContain('data-ac="trash"');
    const s = renderToString(<StarFilled />);
    expect(s).toContain('data-ac="star"');
    expect(s).toContain('data-variant="solid"');
  });
});
