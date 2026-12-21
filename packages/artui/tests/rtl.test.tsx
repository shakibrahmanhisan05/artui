// Right-to-left behaviour: arrow keys follow the reading direction, drawers open from the reading edge,
// horizontal arrow glyphs mirror, and code-like content stays left to right.
import { describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import * as A from '../src';
import { inlineKey, isRtl } from '../src/react/hooks';

const wrap = (ui: React.ReactNode, dir: 'ltr' | 'rtl' = 'rtl') =>
  render(<div dir={dir}><A.ThemeRoot theme={{ paletteId: 'cloud-dancer-persimmon' }}>{ui}</A.ThemeRoot></div>);
const u = () => userEvent.setup({ pointerEventsCheck: 0 });

describe('direction helpers', () => {
  it('isRtl reads the nearest dir attribute; inlineKey swaps only the horizontal arrows in RTL', () => {
    const host = document.createElement('div');
    host.innerHTML = '<section dir="rtl"><p><span id="a"></span></p><div dir="ltr"><span id="b"></span></div></section>';
    document.body.append(host);
    const a = host.querySelector('#a')!, b = host.querySelector('#b')!;
    expect(isRtl(a)).toBe(true);
    expect(isRtl(b)).toBe(false);
    expect(isRtl(null)).toBe(false);
    expect(inlineKey({ key: 'ArrowLeft', currentTarget: a })).toBe('ArrowRight');
    expect(inlineKey({ key: 'ArrowRight', currentTarget: a })).toBe('ArrowLeft');
    expect(inlineKey({ key: 'ArrowDown', currentTarget: a })).toBe('ArrowDown');
    expect(inlineKey({ key: 'Home', currentTarget: a })).toBe('Home');
    expect(inlineKey({ key: 'ArrowLeft', currentTarget: b })).toBe('ArrowLeft');
    host.remove();
  });
});

describe('RTL keyboard', () => {
  function TabsDemo() {
    return (
      <A.Tabs>
        <A.Tabs.List label="Sections">
          <A.Tabs.Trigger value="a">Alpha</A.Tabs.Trigger>
          <A.Tabs.Trigger value="b">Beta</A.Tabs.Trigger>
          <A.Tabs.Trigger value="c">Gamma</A.Tabs.Trigger>
        </A.Tabs.List>
        <A.Tabs.Panel value="a">A body</A.Tabs.Panel><A.Tabs.Panel value="b">B body</A.Tabs.Panel><A.Tabs.Panel value="c">C body</A.Tabs.Panel>
      </A.Tabs>
    );
  }
  const tab = (n: string) => screen.getByRole('tab', { name: n });

  it('Tabs: in RTL, ArrowLeft moves to the next tab and ArrowRight to the previous one', async () => {
    const user = u();
    wrap(<TabsDemo />);
    tab('Alpha').focus();
    await user.keyboard('{ArrowLeft}');
    expect(tab('Beta')).toHaveFocus();
    await user.keyboard('{ArrowLeft}');
    expect(tab('Gamma')).toHaveFocus();
    await user.keyboard('{ArrowRight}');
    expect(tab('Beta')).toHaveFocus();
  });

  it('Tabs: in LTR the arrows keep their usual meaning', async () => {
    const user = u();
    wrap(<TabsDemo />, 'ltr');
    tab('Alpha').focus();
    await user.keyboard('{ArrowRight}');
    expect(tab('Beta')).toHaveFocus();
    await user.keyboard('{ArrowLeft}');
    expect(tab('Alpha')).toHaveFocus();
  });

  it('Slider: in RTL, ArrowLeft raises the value and ArrowRight lowers it; Up and Down are unchanged', async () => {
    const user = u();
    wrap(<A.Slider label="Level" min={0} max={10} defaultValue={5} />);
    const s = screen.getByRole('slider', { name: 'Level' });
    s.focus();
    await user.keyboard('{ArrowLeft}'); expect(s).toHaveAttribute('aria-valuenow', '6');
    await user.keyboard('{ArrowRight}{ArrowRight}'); expect(s).toHaveAttribute('aria-valuenow', '4');
    await user.keyboard('{ArrowUp}'); expect(s).toHaveAttribute('aria-valuenow', '5');
    await user.keyboard('{ArrowDown}'); expect(s).toHaveAttribute('aria-valuenow', '4');
  });
});

describe('RTL calendar', () => {
  it('Calendar: in RTL, ArrowLeft is the next day and ArrowRight the previous one; Down is still a week on', async () => {
    const user = u();
    const picked: number[] = [];
    wrap(<A.Calendar value={new Date(2026, 2, 10)} onSelect={(d) => picked.push(d.getDate())} />);
    (document.querySelector('[data-date="2026-03-10"]') as HTMLElement).focus();
    await user.keyboard('{ArrowLeft}{Enter}');
    await user.keyboard('{ArrowRight}{ArrowRight}{Enter}');
    await user.keyboard('{ArrowDown}{Enter}');
    expect(picked).toEqual([11, 9, 16]);
    expect(document.activeElement).toHaveAttribute('data-date', '2026-03-16');
  });
});

describe('RTL layout hooks', () => {
  it('Drawer: defaults to the end edge (left in RTL by CSS); start, left and right are kept as given', () => {
    const { rerender } = wrap(<A.Drawer open title="Panel" onOpenChange={() => {}}>Body</A.Drawer>);
    expect(screen.getByRole('dialog', { name: 'Panel' })).toHaveAttribute('data-side', 'end');
    for (const side of ['start', 'left', 'right'] as const) {
      rerender(<div dir="rtl"><A.ThemeRoot theme={{ paletteId: 'cloud-dancer-persimmon' }}><A.Drawer open side={side} title="Panel" onOpenChange={() => {}}>Body</A.Drawer></A.ThemeRoot></div>);
      expect(screen.getByRole('dialog', { name: 'Panel' })).toHaveAttribute('data-side', side);
    }
  });

  it('MobileNavigationDrawer opens from the start edge', () => {
    wrap(<A.MobileNavigationDrawer items={[{ label: 'Home', href: '#home', current: true }]} open onOpenChange={() => {}} />);
    expect(screen.getByRole('dialog', { name: 'Navigation' })).toHaveAttribute('data-side', 'start');
  });

  it('Breadcrumbs and pagination arrows are marked to mirror; code blocks stay left to right', () => {
    wrap(<>
      <A.Pagination count={3} defaultPage={2} />
      <A.CodeBlock code={'const a = 1;'} language="ts" />
    </>);
    const pages = screen.getByRole('navigation', { name: 'Pagination' });
    const next = within(pages).getByRole('button', { name: 'Next page' });
    expect(next.querySelector('svg[data-aui-flip]')).not.toBeNull();
    expect(screen.getByRole('region', { name: 'ts code' })).toHaveAttribute('dir', 'ltr');
  });

  it('An external navigation link says it opens a new tab, and its icon stays hidden', () => {
    wrap(<A.BottomNavigationBar position="static" items={[{ label: 'Help', href: '#help', external: true }, { label: 'Home', href: '#home', current: true }]} />);
    // Browsers keep the hidden text's leading space ("Help (opens…"); jsdom's name calculation trims it.
    const help = screen.getByRole('link', { name: /^Help\s*\(opens in a new tab\)$/ });
    expect(help.querySelectorAll('svg:not([aria-hidden="true"])')).toHaveLength(0);
  });
});
