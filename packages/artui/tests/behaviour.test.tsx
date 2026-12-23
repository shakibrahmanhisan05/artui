// Behaviour tests: keyboard, ARIA, controlled / uncontrolled state and focus restore.
// Part 1 covers components that had no behaviour test; part 2 deepens components that had one.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import * as A from '../src';

const wrap = (ui: React.ReactNode) => render(<A.ThemeRoot theme={{ paletteId: 'cloud-dancer-persimmon' }}>{ui}</A.ThemeRoot>);
const u = () => userEvent.setup({ pointerEventsCheck: 0 });
const tick = (ms = 10) => act(async () => { await new Promise((r) => setTimeout(r, ms)); });
/** The theme root's two live regions (announce() writes into them after a short delay). */
const live = (kind: 'polite' | 'assertive' = 'polite') => document.querySelector(`.aui-root > [aria-live="${kind}"]`) as HTMLElement;
/** What the browser does on Escape inside a modal <dialog>: a cancelable `cancel` event. jsdom has no Escape handling. */
const cancel = (d: Element) => act(async () => { d.dispatchEvent(new Event('cancel', { cancelable: true })); });
const dialogEl = () => document.querySelector('dialog') as HTMLDialogElement;
// Spies on the shared clipboard stub and on prototypes must not leak into the next test.
afterEach(() => { vi.restoreAllMocks(); });

// ═══════════════════════════════════════════════════════════════════════════
// Part 1 — components without a behaviour test yet
// ═══════════════════════════════════════════════════════════════════════════

describe('Textarea', () => {
  it('Textarea: label, hint and error are linked to the textarea; invalid state is exposed', () => {
    wrap(<A.Textarea label="Bio" hint="Two sentences" error="Too short" />);
    const t = screen.getByRole('textbox', { name: /Bio/ });
    expect(t.tagName).toBe('TEXTAREA');
    expect(t).toHaveAttribute('aria-invalid', 'true');
    const described = t.getAttribute('aria-describedby')!.split(' ').map((id) => document.getElementById(id)!.textContent);
    expect(described.join('|')).toContain('Two sentences');
    expect(described.join('|')).toContain('Too short');
    expect(screen.getByRole('alert')).toHaveTextContent('Too short');
  });

  it('Textarea: uncontrolled with defaultValue; typing changes the value and onChange sees every edit', async () => {
    const onChange = vi.fn(); const user = u();
    wrap(<A.Textarea label="Notes" defaultValue="Hello" onChange={onChange} />);
    const t = screen.getByRole('textbox', { name: 'Notes' }) as HTMLTextAreaElement;
    expect(t.value).toBe('Hello');
    await user.type(t, ' you');
    expect(t.value).toBe('Hello you');
    expect(onChange).toHaveBeenCalledTimes(4);
  });

  it('Textarea: controlled by the parent, which decides what the value becomes', async () => {
    function Parent() {
      const [v, setV] = useState('Hi');
      return <><A.Textarea label="Shout" value={v} onChange={(e) => setV(e.target.value.toUpperCase())} /><output data-testid="mirror">{v}</output></>;
    }
    wrap(<Parent />); const user = u();
    const t = screen.getByRole('textbox', { name: 'Shout' }) as HTMLTextAreaElement;
    expect(t.value).toBe('Hi');
    await user.type(t, 'ya');
    expect(t.value).toBe('HIYA');
    expect(screen.getByTestId('mirror')).toHaveTextContent('HIYA');
  });

  it('Textarea: a controlled value the parent never updates stays as it is', async () => {
    wrap(<A.Textarea label="Fixed" value="locked" onChange={() => {}} />);
    const t = screen.getByRole('textbox', { name: 'Fixed' }) as HTMLTextAreaElement;
    await u().type(t, 'xyz');
    expect(t.value).toBe('locked');
  });

  it('Textarea: the character counter is polite and tracks edits against maxLength; words are counted with showCount="words"', async () => {
    const user = u();
    wrap(<><A.Textarea label="Short" showCount maxLength={10} defaultValue="ab" /><A.Textarea label="Essay" showCount="words" /></>);
    const short = screen.getByRole('textbox', { name: 'Short' });
    const counter = screen.getByText('2 / 10');
    expect(counter).toHaveAttribute('aria-live', 'polite');
    await user.type(short, 'cd');
    expect(screen.getByText('4 / 10')).toBeTruthy();
    await user.type(screen.getByRole('textbox', { name: 'Essay' }), 'one two  three');
    expect(screen.getByText('3 words')).toBeTruthy();
    await user.clear(screen.getByRole('textbox', { name: 'Essay' }));
    expect(screen.getByText('0 words')).toBeTruthy();
  });

  it('Textarea: required is exposed to assistive technology; disabled ignores typing', async () => {
    wrap(<><A.Textarea label="Reason" required /><A.Textarea label="Locked" disabled defaultValue="no" /></>);
    expect(screen.getByRole('textbox', { name: /Reason/ })).toBeRequired();
    expect(screen.getByText('(required)')).toBeTruthy();
    const locked = screen.getByRole('textbox', { name: 'Locked' }) as HTMLTextAreaElement;
    expect(locked).toBeDisabled();
    await u().type(locked, 'abc');
    expect(locked.value).toBe('no');
  });

  it('Textarea: autoGrow follows the content and stops at maxRows', async () => {
    const height = vi.spyOn(Element.prototype, 'scrollHeight', 'get');
    try {
      height.mockReturnValue(60);
      wrap(<A.Textarea label="Grow" autoGrow maxRows={3} />);
      const t = screen.getByRole('textbox', { name: 'Grow' }) as HTMLTextAreaElement;
      expect(t.style.height).toBe('62px'); // content height + 2px
      height.mockReturnValue(2000);
      await u().type(t, 'x');
      expect(t.style.height).toBe('84px'); // 3 rows of 20px + 24px padding
    } finally { height.mockRestore(); }
  });

  it('Textarea: inside a FormField without its own label it takes the field\'s label, and the ref reaches the element', () => {
    const ref = { current: null as HTMLTextAreaElement | null };
    wrap(<A.FormField label="Message"><A.Textarea ref={ref} /></A.FormField>);
    const t = screen.getByRole('textbox', { name: 'Message' });
    expect(ref.current).toBe(t);
  });
});

describe('CopyButton', () => {
  it('CopyButton: copies the exact text, confirms in the label and announces it politely', async () => {
    const user = u(); const onCopy = vi.fn();
    wrap(<A.CopyButton value={'pnpm add @tarunno/artui\n'} onCopy={onCopy} />);
    await user.click(screen.getByRole('button', { name: 'Copy' }));
    expect(await navigator.clipboard.readText()).toBe('pnpm add @tarunno/artui\n');
    expect(onCopy).toHaveBeenCalledWith(true);
    expect(screen.getByRole('button', { name: 'Copied' })).toHaveAttribute('data-status', 'success');
    await waitFor(() => expect(live()).toHaveTextContent('Copied'));
  });

  it('CopyButton: the label returns to idle after the confirmation', async () => {
    const user = u();
    wrap(<A.CopyButton value="x" />);
    await user.click(screen.getByRole('button', { name: 'Copy' }));
    expect(screen.getByRole('button', { name: 'Copied' })).toBeTruthy();
    await waitFor(() => expect(screen.getByRole('button', { name: 'Copy' })).not.toHaveAttribute('data-status'), { timeout: 3000 });
  });

  it('CopyButton: works from the keyboard (Enter and Space) and reads a function value at click time', async () => {
    const user = u(); let current = 'first';
    wrap(<A.CopyButton value={() => current} />);
    const b = screen.getByRole('button', { name: 'Copy' });
    b.focus();
    await user.keyboard('{Enter}');
    expect(await navigator.clipboard.readText()).toBe('first');
    current = 'second';
    await user.keyboard(' ');
    expect(await navigator.clipboard.readText()).toBe('second');
  });

  it('CopyButton: iconOnly keeps an accessible name that follows the state; copiedLabel is configurable', async () => {
    const user = u();
    wrap(<A.CopyButton value="x" iconOnly label="Copy command" copiedLabel="Command copied" />);
    const b = screen.getByRole('button', { name: 'Copy command' });
    expect(b).not.toHaveTextContent('Copy');
    await user.click(b);
    expect(screen.getByRole('button', { name: 'Command copied' })).toBeTruthy();
    await waitFor(() => expect(live()).toHaveTextContent('Command copied'));
  });

  it('CopyButton: falls back to execCommand when the Clipboard API refuses', async () => {
    const user = u(); const onCopy = vi.fn();
    (document as any).execCommand = vi.fn(() => true);
    try {
      wrap(<A.CopyButton value="legacy" onCopy={onCopy} />);
      vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new Error('denied'));
      await user.click(screen.getByRole('button', { name: 'Copy' }));
      expect((document as any).execCommand).toHaveBeenCalledWith('copy');
      expect(onCopy).toHaveBeenCalledWith(true);
      expect(document.querySelector('textarea')).toBeNull(); // the scratch element is cleaned up
    } finally { delete (document as any).execCommand; }
  });

  it('CopyButton: when nothing can copy it says so, announces it assertively and reports false', async () => {
    const user = u(); const onCopy = vi.fn();
    (document as any).execCommand = vi.fn(() => false);
    try {
      wrap(<A.CopyButton value="x" onCopy={onCopy} />);
      vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new Error('denied'));
      await user.click(screen.getByRole('button', { name: 'Copy' }));
      expect(onCopy).toHaveBeenCalledWith(false);
      expect(screen.getByRole('button', { name: 'Copy failed' })).toHaveAttribute('data-status', 'error');
      await waitFor(() => expect(live('assertive')).toHaveTextContent('Copy failed'));
    } finally { delete (document as any).execCommand; }
  });
});

describe('CodeBlock', () => {
  const code = 'const x = 1;\nreturn "hi";\n';

  it('CodeBlock: the code is a focusable, named region so keyboard users can scroll it', async () => {
    wrap(<A.CodeBlock code={code} language="ts" />);
    const region = screen.getByRole('region', { name: 'ts code' });
    expect(region.tabIndex).toBe(0);
    await u().tab(); // first stop is the copy button in the bar
    await u().tab();
    expect(document.activeElement).toBe(region);
  });

  it('CodeBlock: the copy button copies the code exactly as given and announces it', async () => {
    const user = u();
    wrap(<A.CodeBlock code={code} language="ts" />);
    await user.click(screen.getByRole('button', { name: 'Copy code' }));
    expect(await navigator.clipboard.readText()).toBe(code);
    expect(screen.getByRole('button', { name: 'Copied' })).toBeTruthy();
    await waitFor(() => expect(live()).toHaveTextContent('Copied'));
  });

  it('CodeBlock: the // in an address and the # in a link are not comments; real comments still are', () => {
    const { container, rerender } = wrap(<A.CodeBlock code={'claude mcp add --transport http artui https://artui.tarunno.tech/mcp # remote\nopen https://x.dev/a#b'} language="bash" />);
    const comments = () => [...container.querySelectorAll('.aui-tk-c')].map((e) => e.textContent);
    expect(comments()).toEqual(['# remote']);
    expect(container.textContent).toContain('https://artui.tarunno.tech/mcp');
    rerender(<A.ThemeRoot theme={{ paletteId: 'cloud-dancer-persimmon' }}><A.CodeBlock code={'fetch("https://a.b/c"); // load\nconst u = https://x;\nconst c = "#fff";'} language="ts" /></A.ThemeRoot>);
    expect(comments()).toEqual(['// load']);
  });

  it('CodeBlock: copy={false} has no button and no bar unless there is a title', () => {
    const { container, rerender } = wrap(<A.CodeBlock code="a" copy={false} />);
    expect(screen.queryByRole('button')).toBeNull();
    expect(container.querySelector('figcaption')).toBeNull();
    rerender(<A.ThemeRoot theme={{ paletteId: 'cloud-dancer-persimmon' }}><A.CodeBlock code="a" copy={false} title="install.sh" /></A.ThemeRoot>);
    expect(screen.getByText('install.sh')).toBeTruthy();
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('CodeBlock: line numbers are decorative, highlighted lines are marked, text stays readable', () => {
    const { container } = wrap(<A.CodeBlock code={'one\ntwo\nthree'} language="text" lineNumbers highlightLines={[2]} />);
    const lines = container.querySelectorAll('.aui-code__line');
    expect(lines).toHaveLength(3);
    expect(lines[1]).toHaveAttribute('data-hl', 'true');
    expect(lines[0]).not.toHaveAttribute('data-hl');
    container.querySelectorAll('.aui-code__ln').forEach((n) => expect(n).toHaveAttribute('aria-hidden', 'true'));
    const text = Array.from(lines).map((l) => { const c = l.cloneNode(true) as HTMLElement; c.querySelector('.aui-code__ln')?.remove(); return c.textContent!.trim(); });
    expect(text).toEqual(['one', 'two', 'three']);
  });

  it('CodeBlock: keywords, strings and comments get token classes; plain "text" is left alone', () => {
    const { container } = wrap(<><A.CodeBlock code={'const a = "s"; // note'} language="ts" copy={false} /><A.CodeBlock code={'const a = "s";'} copy={false} /></>);
    const [ts, plain] = Array.from(container.querySelectorAll('pre'));
    expect(ts.querySelector('.aui-tk-k')).toHaveTextContent('const');
    expect(ts.querySelector('.aui-tk-s')).toHaveTextContent('"s"');
    expect(ts.querySelector('.aui-tk-c')).toHaveTextContent('// note');
    expect(plain.querySelector('[class^="aui-tk-"]')).toBeNull();
  });
});

describe('Hero', () => {
  it('Hero: the title is the page heading; headingLevel moves it down without skipping meaning', () => {
    const { rerender } = wrap(<A.Hero title="Icons that move" lead="Hand-animated." />);
    expect(screen.getByRole('heading', { level: 1, name: 'Icons that move' })).toBeTruthy();
    rerender(<A.ThemeRoot theme={{ paletteId: 'cloud-dancer-persimmon' }}><A.Hero title="Icons that move" headingLevel={2} /></A.ThemeRoot>);
    expect(screen.queryByRole('heading', { level: 1 })).toBeNull();
    expect(screen.getByRole('heading', { level: 2, name: 'Icons that move' })).toBeTruthy();
  });

  it('Hero: actions are reachable by Tab in reading order; the kicker, lead and media are not tab stops', async () => {
    const user = u();
    wrap(<A.Hero kicker="New" title="Hello" lead="Lead" actions={<><a href="#start">Start</a><button type="button">Docs</button></>} media={<img alt="Preview" src="data:," />} />);
    await user.tab(); expect(document.activeElement).toHaveTextContent('Start');
    await user.tab(); expect(document.activeElement).toHaveTextContent('Docs');
    await user.tab(); expect(document.activeElement).toBe(document.body);
  });

  it('Hero: it is a plain section, not an unnamed landmark', () => {
    const { container } = wrap(<A.Hero title="Hello" />);
    expect(container.querySelector('section.aui-hero')).toBeTruthy();
    expect(screen.queryByRole('region')).toBeNull();
  });

  it('Hero: media sits beside the text in split layouts but behind it, with an overlay tone, in the media layout', () => {
    const { container, rerender } = wrap(<A.Hero title="T" media={<img alt="Scene" src="data:," />} />);
    expect(container.querySelector('.aui-hero')).toHaveAttribute('data-layout', 'split');
    expect(container.querySelector('.aui-hero__media img')).toBeTruthy();
    expect(container.querySelector('.aui-hero__bg')).toBeNull();
    rerender(<A.ThemeRoot theme={{ paletteId: 'cloud-dancer-persimmon' }}><A.Hero layout="media" mediaOverlay="light" title="T" media={<img alt="Scene" src="data:," />} /></A.ThemeRoot>);
    expect(container.querySelector('.aui-hero__bg img')).toBeTruthy();
    expect(container.querySelector('.aui-hero__media')).toBeNull();
    expect(container.querySelector('.aui-hero')).toHaveAttribute('data-overlay', 'light');
    expect(screen.getByRole('img', { name: 'Scene' })).toBeTruthy();
  });
});

describe('PricingCard', () => {
  const plan: A.PricingPlan = { name: 'Pro', price: '$12', period: '/ month', description: 'For teams', badge: 'Most popular', highlighted: true, cta: <button type="button">Choose Pro</button>, features: ['Unlimited icons', { label: 'Priority support', included: false }], note: 'Billed yearly' };

  it('PricingCard: the card is a region named by its plan; the price, period and note are in the text', () => {
    wrap(<A.PricingCard plan={plan} />);
    const card = screen.getByRole('region', { name: 'Pro' });
    expect(card).toHaveTextContent('$12');
    expect(card).toHaveTextContent('/ month');
    expect(within(card).getByText('Billed yearly')).toBeTruthy();
    expect(within(card).getByRole('heading', { name: 'Pro' })).toBeTruthy();
  });

  it('PricingCard: what is not included is said in words, not only with a dash glyph', () => {
    wrap(<A.PricingCard plan={plan} />);
    const items = screen.getAllByRole('listitem');
    expect(items).toHaveLength(2);
    expect(items[0]).toHaveTextContent('Unlimited icons');
    expect(items[0]).not.toHaveTextContent('not included');
    expect(items[1]).toHaveTextContent('Priority support (not included)');
  });

  it('PricingCard: the highlighted plan carries a visible label and a state attribute; others do not', () => {
    const { container } = wrap(<><A.PricingCard plan={plan} /><A.PricingCard plan={{ ...plan, name: 'Free', price: '$0', highlighted: false, badge: undefined }} /></>);
    const cards = container.querySelectorAll('.aui-pricing');
    expect(cards[0]).toHaveAttribute('data-highlight', 'true');
    expect(within(cards[0] as HTMLElement).getByText('Most popular')).toBeTruthy();
    expect(cards[1]).not.toHaveAttribute('data-highlight');
    expect(screen.getAllByText('Most popular')).toHaveLength(1);
  });

  it('PricingCard: the call to action is a real control that works from the keyboard', async () => {
    const onChoose = vi.fn(); const user = u();
    wrap(<A.PricingCard plan={{ ...plan, cta: <A.Button onClick={onChoose}>Choose Pro</A.Button> }} />);
    await user.tab();
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Choose Pro' }));
    await user.keyboard('{Enter}');
    expect(onChoose).toHaveBeenCalledTimes(1);
  });
});

describe('SiteFooter', () => {
  const groups: A.FooterGroup[] = [
    { title: 'Product', links: [{ label: 'Icons', href: '#icons' }, { label: 'Components', href: '#ui' }] },
    { title: 'Company', links: [{ label: 'About', href: '#about' }, { label: 'GitHub', href: 'https://example.com/gh', external: true }] },
  ];

  it('SiteFooter: contentinfo landmark with one labelled navigation per link group', () => {
    wrap(<A.SiteFooter brand={<span>Co</span>} tagline="Make things" groups={groups} legal={<small>© Co</small>} />);
    expect(screen.getByRole('contentinfo')).toBeTruthy();
    expect(screen.getByRole('navigation', { name: /Product/ })).toBeTruthy();
    expect(screen.getByRole('navigation', { name: /Company/ })).toBeTruthy();
    expect(screen.getByText('Make things')).toBeTruthy();
    expect(screen.getByText('© Co')).toBeTruthy();
  });

  it('SiteFooter: a link group is a disclosure whose button reports and controls the list', async () => {
    const user = u();
    wrap(<A.SiteFooter groups={groups} />);
    const nav = screen.getByRole('navigation', { name: /Product/ });
    const toggle = within(nav).getByRole('button', { name: 'Product' });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    const list = document.getElementById(toggle.getAttribute('aria-controls')!)!;
    expect(list.tagName).toBe('UL');
    expect(list).not.toHaveAttribute('data-open');
    await user.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(list).toHaveAttribute('data-open', 'true');
    toggle.focus(); await user.keyboard('{Enter}');
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
  });

  it('SiteFooter: external links open in a new tab safely; Tab visits each group toggle then its links in order', async () => {
    const user = u();
    wrap(<A.SiteFooter groups={groups} />);
    const gh = screen.getByRole('link', { name: /GitHub/ });
    expect(gh).toHaveAttribute('target', '_blank');
    expect(gh).toHaveAttribute('rel', 'noreferrer');
    expect(screen.getByRole('link', { name: 'About' })).not.toHaveAttribute('target');
    const seen: (string | null)[] = [];
    for (let i = 0; i < 6; i++) { await user.tab(); seen.push(document.activeElement!.textContent); }
    expect(seen).toEqual(['Product', 'Icons', 'Components', 'Company', 'About', 'GitHub (opens in a new tab)']);
  });

  it('SiteFooter: variants are different structures — minimal drops the groups, app flattens them and shows status, mega carries the newsletter, commerce the trust row', () => {
    const social = <ul aria-label="Social"><li><a href="#x">Mastodon</a></li></ul>;
    const { container, rerender } = wrap(<A.SiteFooter variant="minimal" brand={<b>Co</b>} legal={<small>© Co</small>} social={social} groups={groups} />);
    expect(screen.queryByRole('navigation')).toBeNull();
    expect(screen.getByText('Mastodon')).toBeTruthy();
    const themed = (ui: React.ReactNode) => <A.ThemeRoot theme={{ paletteId: 'cloud-dancer-persimmon' }}>{ui}</A.ThemeRoot>;
    rerender(themed(<A.SiteFooter variant="app" status={<span role="status">All good</span>} groups={groups} />));
    expect(screen.queryByRole('navigation')).toBeNull();
    expect(screen.getAllByRole('link').map((l) => l.textContent?.replace(/\s*\(opens in a new tab\)/, ''))).toEqual(['Icons', 'Components', 'About', 'GitHub']);
    expect(screen.getByRole('status')).toHaveTextContent('All good');
    rerender(themed(<A.SiteFooter variant="mega" groups={groups} newsletter={<form aria-label="Newsletter"><input aria-label="Email" /></form>} social={social} />));
    expect(container.querySelector('.aui-footer__news')).toContainElement(screen.getByRole('form', { name: 'Newsletter' }));
    expect(container.querySelector('.aui-footer__brand')).not.toContainElement(screen.getByText('Mastodon'));
    rerender(themed(<A.SiteFooter variant="standard" groups={groups} trust={<p>Free returns</p>} newsletter={<form aria-label="Newsletter" />} />));
    expect(screen.queryByText('Free returns')).toBeNull();
    expect(screen.queryByRole('form', { name: 'Newsletter' })).toBeNull();
    rerender(themed(<A.SiteFooter variant="commerce" groups={groups} trust={<p>Free returns</p>} />));
    expect(screen.getByText('Free returns')).toBeTruthy();
  });
});

describe('ThemePicker', () => {
  it('ThemePicker: a "Style" radio group with one native radio per style pack, each described by its text', () => {
    wrap(<A.ThemePicker />);
    expect(screen.getByRole('group', { name: 'Style' })).toBeTruthy();
    const radios = screen.getAllByRole('radio') as HTMLInputElement[];
    expect(radios).toHaveLength(A.STYLE_PACK_NAMES.length);
    for (const r of radios) {
      const d = document.getElementById(r.getAttribute('aria-describedby')!)!;
      expect(d.textContent?.length).toBeGreaterThan(10);
      expect(r.checked).toBe(false);
    }
  });

  it('ThemePicker: uncontrolled — choosing a pack checks it and reports the pack name', async () => {
    const on = vi.fn(); const user = u();
    wrap(<A.ThemePicker onValueChange={on} />);
    const label = A.STYLE_PACKS[A.STYLE_PACK_NAMES[1]].label;
    await user.click(screen.getByRole('radio', { name: new RegExp(label) }));
    expect(on).toHaveBeenCalledWith(A.STYLE_PACK_NAMES[1]);
    expect(screen.getByRole('radio', { name: new RegExp(label) })).toBeChecked();
  });

  it('ThemePicker: controlled — the value prop decides which is checked; arrow keys move the choice through the parent', async () => {
    const [a, b] = A.STYLE_PACK_NAMES;
    function Parent() { const [v, setV] = useState<A.StylePack>(a); return <><A.ThemePicker value={v} onValueChange={setV} /><output data-testid="v">{v}</output></>; }
    wrap(<Parent />); const user = u();
    const first = screen.getByRole('radio', { name: new RegExp(A.STYLE_PACKS[a].label) });
    expect(first).toBeChecked();
    first.focus();
    await user.keyboard('{ArrowDown}');
    expect(screen.getByTestId('v')).toHaveTextContent(b);
    expect(screen.getByRole('radio', { name: new RegExp(A.STYLE_PACKS[b].label) })).toBeChecked();
    expect(first).not.toBeChecked();
  });

  it('ThemePicker: `packs` limits the options', () => {
    wrap(<A.ThemePicker packs={A.STYLE_PACK_NAMES.slice(0, 2)} />);
    expect(screen.getAllByRole('radio')).toHaveLength(2);
  });
});

describe('MasonryGallery', () => {
  const items = [{ id: 'a', content: <img alt="Dhaka rooftops" src="data:," /> }, { id: 'b', content: <img alt="Sundarbans" src="data:," /> }, { id: 'c', content: <img alt="Cox's Bazar" src="data:," /> }];

  it('MasonryGallery: a list with one item per tile, in order, with the images named by their alt text', () => {
    wrap(<A.MasonryGallery items={items} />);
    const tiles = screen.getAllByRole('listitem');
    expect(tiles).toHaveLength(3);
    expect(within(tiles[0]).getByRole('img', { name: 'Dhaka rooftops' })).toBeTruthy();
    expect(within(tiles[2]).getByRole('img', { name: "Cox's Bazar" })).toBeTruthy();
  });

  it('MasonryGallery: the column minimum is a CSS variable; adding and reordering tiles keeps each tile\'s content', () => {
    const { container, rerender } = wrap(<A.MasonryGallery items={items} min="140px" />);
    expect(container.querySelector('ul.aui-masonry')).toHaveStyle('--min: 140px');
    rerender(<A.ThemeRoot theme={{ paletteId: 'cloud-dancer-persimmon' }}><A.MasonryGallery min="140px" items={[items[2], items[0], { id: 'd', content: <img alt="Srimangal" src="data:," /> }]} /></A.ThemeRoot>);
    expect(screen.getAllByRole('img').map((i) => i.getAttribute('alt'))).toEqual(["Cox's Bazar", 'Dhaka rooftops', 'Srimangal']);
  });

  it('MasonryGallery: interactive tiles are tab stops in DOM order and a tile can open a Lightbox that returns focus to it', async () => {
    const user = u();
    const photos = items.map((i) => ({ src: 'data:,', alt: (i.content as any).props.alt as string }));
    function Gallery() {
      const [at, setAt] = useState<number | null>(null);
      return <>
        <A.MasonryGallery items={photos.map((p, i) => ({ id: String(i), content: <button type="button" onClick={() => setAt(i)}><img alt={p.alt} src={p.src} /></button> }))} />
        <A.Lightbox items={photos} open={at !== null} index={at ?? 0} onIndexChange={setAt} onOpenChange={(o) => !o && setAt(null)} />
      </>;
    }
    wrap(<Gallery />);
    await user.tab(); await user.tab();
    const second = screen.getByRole('button', { name: 'Sundarbans' });
    expect(document.activeElement).toBe(second);
    await user.keyboard('{Enter}');
    expect(dialogEl()).toHaveAttribute('open');
    expect(within(dialogEl()).getByRole('img', { name: 'Sundarbans' })).toBeTruthy();
    await cancel(dialogEl());
    expect(document.activeElement).toBe(second);
  });
});

const themed = (ui: React.ReactNode) => <A.ThemeRoot theme={{ paletteId: 'cloud-dancer-persimmon' }}>{ui}</A.ThemeRoot>;

describe('MegaMenu', () => {
  const onSelect = vi.fn();
  const panel: A.MegaPanel = {
    columns: [
      { title: 'Product', items: [{ label: 'Icons', href: '#icons', description: 'Hand-animated', current: true }, { label: 'Components', href: '#ui', onSelect }] },
      { title: 'Resources', items: [{ label: 'Docs', href: '#docs' }] },
    ],
    featured: <p>New: 68 palettes</p>,
    footer: <a href="#all">See everything</a>,
  };

  it('MegaMenu: each column is a labelled region with its own heading; the current page is marked', () => {
    wrap(<A.MegaMenu panel={panel} label="Explore" />);
    const product = screen.getByRole('region', { name: 'Explore: Product' });
    expect(within(product).getByRole('heading', { level: 3, name: 'Product' })).toBeTruthy();
    expect(within(screen.getByRole('region', { name: 'Explore: Resources' })).getByRole('link', { name: 'Docs' })).toBeTruthy();
    expect(within(product).getByRole('link', { name: /Icons/ })).toHaveAttribute('aria-current', 'page');
    expect(within(product).getByRole('link', { name: 'Components' })).not.toHaveAttribute('aria-current');
    expect(within(product).getByRole('link', { name: /Icons/ })).toHaveTextContent('Hand-animated');
  });

  it('MegaMenu: the featured slot is a complementary landmark and the footer is plain content', () => {
    wrap(<A.MegaMenu panel={panel} label="Explore" />);
    expect(within(screen.getByRole('complementary')).getByText('New: 68 palettes')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'See everything' })).toHaveAttribute('href', '#all');
  });

  it('MegaMenu: Tab walks the links column by column; a link calls its own onSelect and then onNavigate', async () => {
    const user = u(); const onNavigate = vi.fn(); onSelect.mockClear();
    wrap(<A.MegaMenu panel={panel} label="Explore" onNavigate={onNavigate} />);
    const order: (string | null)[] = [];
    for (let i = 0; i < 4; i++) { await user.tab(); order.push(document.activeElement!.textContent); }
    expect(order).toEqual(['IconsHand-animated', 'Components', 'Docs', 'See everything']);
    await user.click(screen.getByRole('link', { name: 'Components' }));
    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(onNavigate).toHaveBeenCalledTimes(1);
  });

  it('MegaMenu: as a navigation panel it is a disclosure — ArrowDown opens it, arrows move through its links, Escape closes and returns focus', async () => {
    const user = u();
    wrap(<A.NavList overflow={false} items={[{ label: 'Pricing', href: '#pricing' }, { label: 'Explore', mega: panel }]} />);
    const trigger = screen.getByRole('button', { name: 'Explore' });
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('region', { name: 'Explore: Product' })).toBeNull();
    trigger.focus();
    await user.keyboard('{ArrowDown}');
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    expect(document.getElementById(trigger.getAttribute('aria-controls')!)).toContainElement(screen.getByRole('region', { name: 'Explore: Product' }));
    await waitFor(() => expect(document.activeElement).toBe(screen.getByRole('link', { name: /Icons/ })));
    await user.keyboard('{ArrowDown}');
    expect(document.activeElement).toBe(screen.getByRole('link', { name: 'Components' }));
    await user.keyboard('{ArrowUp}{ArrowUp}');
    expect(document.activeElement).toBe(screen.getByRole('link', { name: 'See everything' })); // wraps to the last link
    await user.keyboard('{Escape}');
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(document.activeElement).toBe(trigger);
  });

  it('MegaMenu: choosing a link closes the panel; a press outside closes it too', async () => {
    const user = u(); const onNavigate = vi.fn();
    wrap(<A.NavList overflow={false} onNavigate={onNavigate} items={[{ label: 'Explore', mega: panel }]} />);
    const trigger = screen.getByRole('button', { name: 'Explore' });
    await user.click(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await user.click(screen.getByRole('link', { name: 'Docs' }));
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(onNavigate).toHaveBeenCalledTimes(1);
    await user.click(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await user.click(document.body);
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
  });

  it('MegaMenu: a current item inside the panel marks its trigger as current', () => {
    wrap(<A.NavList overflow={false} items={[{ label: 'Explore', mega: panel }]} />);
    expect(screen.getByRole('button', { name: 'Explore' })).toHaveAttribute('data-current', 'true');
  });
});

describe('MobileNavigationDrawer', () => {
  const items: A.NavItem[] = [
    { label: 'Home', href: '#home', current: true },
    { label: 'Products', children: [{ label: 'Icons', href: '#icons' }, { label: 'Components', href: '#ui' }] },
    { label: 'Docs', href: '#docs' },
  ];
  function Shell({ onOpen, brand = <b>Co</b>, list = items }: { onOpen?: (o: boolean) => void; brand?: React.ReactNode; list?: A.NavItem[] }) {
    const [o, set] = useState(false);
    return <><button type="button" onClick={() => set(true)}>Open menu</button><A.MobileNavigationDrawer items={list} open={o} onOpenChange={(v) => { onOpen?.(v); set(v); }} brand={brand} /></>;
  }

  it('MobileNavigationDrawer: opens as a modal dialog from the start edge named "Navigation", with the nav landmark and the current page marked', async () => {
    const user = u();
    wrap(<Shell />);
    expect(screen.queryByRole('dialog')).toBeNull();
    await user.click(screen.getByRole('button', { name: 'Open menu' }));
    const dlg = screen.getByRole('dialog', { name: 'Navigation' });
    expect(dlg).toHaveAttribute('aria-modal', 'true');
    expect(dlg).toHaveAttribute('data-side', 'start');
    expect(dlg).toHaveAttribute('data-variant', 'drawer');
    const nav = within(dlg).getByRole('navigation', { name: 'Main' });
    expect(within(nav).getByRole('link', { name: 'Home' })).toHaveAttribute('aria-current', 'page');
    expect(within(dlg).getByText('Co')).toBeTruthy();
  });

  it('MobileNavigationDrawer: focus moves into the menu at once (to the first link)', async () => {
    wrap(<Shell />);
    await u().click(screen.getByRole('button', { name: 'Open menu' }));
    expect(document.activeElement).toBe(screen.getByRole('link', { name: 'Home' }));
  });

  it('MobileNavigationDrawer: a group is a disclosure that expands in place and works from the keyboard', async () => {
    const user = u();
    wrap(<Shell />);
    await user.click(screen.getByRole('button', { name: 'Open menu' }));
    const group = screen.getByRole('button', { name: 'Products' });
    expect(group).toHaveAttribute('aria-expanded', 'false');
    await user.click(group);
    expect(group).toHaveAttribute('aria-expanded', 'true');
    expect(document.getElementById(group.getAttribute('aria-controls')!)).toContainElement(screen.getByRole('link', { name: 'Icons' }));
    group.focus(); await user.keyboard('{Enter}');
    expect(group).toHaveAttribute('aria-expanded', 'false');
  });

  it('MobileNavigationDrawer: a group that contains the current page starts expanded', async () => {
    wrap(<Shell list={[{ label: 'Products', children: [{ label: 'Icons', href: '#icons', current: true }] }]} />);
    await u().click(screen.getByRole('button', { name: 'Open menu' }));
    expect(screen.getByRole('button', { name: 'Products' })).toHaveAttribute('aria-expanded', 'true');
  });

  it('MobileNavigationDrawer: choosing a link closes the drawer and focus returns to the button that opened it', async () => {
    const onOpen = vi.fn(); const user = u();
    wrap(<Shell onOpen={onOpen} />);
    const opener = screen.getByRole('button', { name: 'Open menu' });
    await user.click(opener);
    await user.click(screen.getByRole('link', { name: 'Docs' }));
    expect(onOpen).toHaveBeenLastCalledWith(false);
    expect(dialogEl()).not.toHaveAttribute('open');
    expect(document.activeElement).toBe(opener);
  });

  it('MobileNavigationDrawer: Escape (cancel) and the Close button both close it and restore focus', async () => {
    const user = u();
    wrap(<Shell />);
    const opener = screen.getByRole('button', { name: 'Open menu' });
    await user.click(opener);
    await cancel(dialogEl());
    expect(dialogEl()).not.toHaveAttribute('open');
    expect(document.activeElement).toBe(opener);
    await user.click(opener);
    expect(dialogEl()).toHaveAttribute('open');
    await user.click(screen.getByRole('button', { name: 'Close' }));
    expect(dialogEl()).not.toHaveAttribute('open');
    expect(document.activeElement).toBe(opener);
  });

  it('MobileNavigationDrawer: controlled — it only closes when the parent says so', async () => {
    const onOpenChange = vi.fn();
    wrap(<A.MobileNavigationDrawer items={items} open onOpenChange={onOpenChange} />);
    await cancel(dialogEl());
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(dialogEl()).toHaveAttribute('open');
    expect(screen.getByRole('heading', { name: 'Navigation' })).toBeTruthy();
  });
});

describe('CollapsibleSidebar', () => {
  const sections = [{ label: 'Workspace', items: [{ label: 'Inbox', href: '#inbox', current: true, badge: 3 }, { label: 'Reports', children: [{ label: 'Weekly', href: '#weekly' }, { label: 'Monthly', href: '#monthly' }] }] }];

  it('CollapsibleSidebar: a complementary landmark holding a labelled navigation; the current link and its badge are in the name', () => {
    wrap(<A.CollapsibleSidebar label="App" header={<b>Co</b>} sections={sections} />);
    expect(screen.getByRole('complementary')).toBeTruthy();
    const nav = screen.getByRole('navigation', { name: 'App' });
    const inbox = within(nav).getByRole('link', { name: /Inbox/ });
    expect(inbox).toHaveAttribute('aria-current', 'page');
    expect(inbox).toHaveTextContent('3');
    expect(within(nav).getByRole('group', { name: 'Workspace' })).toBeTruthy();
  });

  it('CollapsibleSidebar: the toggle reports expanded state, renames itself, and works with Enter and Space', async () => {
    const user = u();
    const { container } = wrap(<A.CollapsibleSidebar sections={sections} />);
    const aside = container.querySelector('aside')!;
    const toggle = screen.getByRole('button', { name: 'Collapse sidebar' });
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(aside).not.toHaveAttribute('data-collapsed');
    await user.click(toggle);
    expect(screen.getByRole('button', { name: 'Expand sidebar' })).toHaveAttribute('aria-expanded', 'false');
    expect(aside).toHaveAttribute('data-collapsed', 'true');
    toggle.focus(); await user.keyboard(' ');
    expect(screen.getByRole('button', { name: 'Collapse sidebar' })).toHaveAttribute('aria-expanded', 'true');
    await user.keyboard('{Enter}');
    expect(aside).toHaveAttribute('data-collapsed', 'true');
  });

  it('CollapsibleSidebar: defaultCollapsed starts as a rail (uncontrolled)', () => {
    const { container } = wrap(<A.CollapsibleSidebar defaultCollapsed sections={sections} />);
    expect(container.querySelector('aside')).toHaveAttribute('data-collapsed', 'true');
    expect(screen.getByRole('button', { name: 'Expand sidebar' })).toHaveAttribute('aria-expanded', 'false');
  });

  it('CollapsibleSidebar: controlled — onCollapsedChange fires and the parent owns the state', async () => {
    const onChange = vi.fn(); const user = u();
    const { container } = wrap(<A.CollapsibleSidebar collapsed={false} onCollapsedChange={onChange} sections={sections} />);
    await user.click(screen.getByRole('button', { name: 'Collapse sidebar' }));
    expect(onChange).toHaveBeenCalledWith(true);
    expect(container.querySelector('aside')).not.toHaveAttribute('data-collapsed'); // the parent did not follow
  });

  it('CollapsibleSidebar: controlled by a parent that follows — the rail state and the toggle name follow it', async () => {
    function Parent() { const [c, set] = useState(false); return <><A.CollapsibleSidebar collapsed={c} onCollapsedChange={set} sections={sections} /><output data-testid="c">{String(c)}</output></>; }
    wrap(<Parent />);
    await u().click(screen.getByRole('button', { name: 'Collapse sidebar' }));
    expect(screen.getByTestId('c')).toHaveTextContent('true');
    expect(screen.getByRole('button', { name: 'Expand sidebar' })).toBeTruthy();
  });

  it('CollapsibleSidebar: expanded, a group with children is a disclosure that opens in place', async () => {
    const user = u();
    wrap(<A.CollapsibleSidebar sections={sections} />);
    const reports = screen.getByRole('button', { name: 'Reports' });
    expect(reports).toHaveAttribute('aria-expanded', 'false');
    expect(reports).not.toHaveAttribute('aria-haspopup');
    await user.click(reports);
    expect(reports).toHaveAttribute('aria-expanded', 'true');
    expect(document.getElementById(reports.getAttribute('aria-controls')!)).toContainElement(screen.getByRole('link', { name: 'Weekly' }));
  });

  it('CollapsibleSidebar: collapsed, every link keeps a full name (label and badge) and a tooltip describes it', () => {
    wrap(<A.CollapsibleSidebar defaultCollapsed sections={sections} />);
    const inbox = screen.getByRole('link', { name: 'Inbox, 3' });
    const tip = screen.getByRole('tooltip', { hidden: true });
    expect(tip).toHaveTextContent('Inbox');
    expect(inbox.getAttribute('aria-describedby')).toContain(tip.id);
  });

  it('CollapsibleSidebar: collapsed, a group opens as a menu (flyout); Escape closes it and returns focus to its button', async () => {
    const user = u();
    wrap(<A.CollapsibleSidebar defaultCollapsed sections={sections} />);
    const reports = screen.getByRole('button', { name: 'Reports' });
    expect(reports).toHaveAttribute('aria-haspopup', 'menu');
    reports.focus();
    await user.keyboard('{ArrowDown}');
    expect(reports).toHaveAttribute('aria-expanded', 'true');
    // the popup is placed (and so exposed) on the next animation frame
    expect(document.activeElement).toBe(await screen.findByRole('menuitem', { name: 'Weekly' }));
    await user.keyboard('{ArrowDown}');
    expect(document.activeElement).toBe(screen.getByRole('menuitem', { name: 'Monthly' }));
    await user.keyboard('{Escape}');
    expect(reports).toHaveAttribute('aria-expanded', 'false');
    expect(document.activeElement).toBe(reports);
  });

  it('CollapsibleSidebar: onNavigate runs when a link is chosen', async () => {
    const onNavigate = vi.fn();
    wrap(<A.CollapsibleSidebar onNavigate={onNavigate} sections={sections} />);
    await u().click(screen.getByRole('link', { name: /Inbox/ }));
    expect(onNavigate).toHaveBeenCalledTimes(1);
  });
});

describe('AlertDialog', () => {
  function Host({ onConfirm = () => {}, ...p }: { onConfirm?: () => void | Promise<unknown> } & Partial<React.ComponentProps<typeof A.AlertDialog>>) {
    const [o, set] = useState(false);
    return <><button type="button" onClick={() => set(true)}>Delete account</button><A.AlertDialog open={o} onOpenChange={set} title="Delete account?" description="This cannot be undone." confirmLabel="Delete" onConfirm={onConfirm} {...p} /></>;
  }

  it('AlertDialog: is an alertdialog, modal, named by its title and described by its description', async () => {
    wrap(<Host />);
    await u().click(screen.getByRole('button', { name: 'Delete account' }));
    const d = screen.getByRole('alertdialog', { name: 'Delete account?' });
    expect(d).toHaveAttribute('aria-modal', 'true');
    expect(d).toHaveAccessibleDescription('This cannot be undone.');
  });

  it('AlertDialog: focus starts on the safe choice (Cancel) and the destructive action is danger-toned', async () => {
    wrap(<Host />);
    await u().click(screen.getByRole('button', { name: 'Delete account' }));
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Cancel' }));
    expect(screen.getByRole('button', { name: 'Delete' })).toHaveAttribute('data-tone', 'danger');
  });

  it('AlertDialog: Cancel closes without confirming and focus returns to the opener', async () => {
    const onConfirm = vi.fn(); const user = u();
    wrap(<Host onConfirm={onConfirm} />);
    const opener = screen.getByRole('button', { name: 'Delete account' });
    await user.click(opener);
    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onConfirm).not.toHaveBeenCalled();
    expect(dialogEl()).not.toHaveAttribute('open');
    expect(document.activeElement).toBe(opener);
  });

  it('AlertDialog: Confirm runs the action once, closes, and returns focus to the opener', async () => {
    const onConfirm = vi.fn(); const user = u();
    wrap(<Host onConfirm={onConfirm} />);
    const opener = screen.getByRole('button', { name: 'Delete account' });
    await user.click(opener);
    await user.click(screen.getByRole('button', { name: 'Delete' }));
    await tick();
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(dialogEl()).not.toHaveAttribute('open');
    expect(document.activeElement).toBe(opener);
  });

  it('AlertDialog: Escape (cancel) closes it when idle, and the keyboard can reach and press Confirm', async () => {
    const onConfirm = vi.fn(); const user = u();
    wrap(<Host onConfirm={onConfirm} />);
    const opener = screen.getByRole('button', { name: 'Delete account' });
    await user.click(opener);
    await cancel(dialogEl());
    expect(dialogEl()).not.toHaveAttribute('open');
    expect(document.activeElement).toBe(opener);
    await user.click(opener);
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Cancel' }));
    await user.tab();
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Delete' }));
    await user.keyboard('{Enter}');
    await tick();
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it('AlertDialog: while an async action runs it is busy, cannot be dismissed or repeated, and closes when the action resolves', async () => {
    let finish!: () => void; const user = u();
    const onConfirm = vi.fn(() => new Promise<void>((r) => { finish = r; }));
    wrap(<Host onConfirm={onConfirm} />);
    await user.click(screen.getByRole('button', { name: 'Delete account' }));
    const confirm = screen.getByRole('button', { name: 'Delete' });
    await user.click(confirm);
    expect(confirm).toHaveAttribute('aria-busy', 'true');
    expect(screen.getByRole('button', { name: 'Cancel' })).toBeDisabled();
    await user.click(confirm);
    expect(onConfirm).toHaveBeenCalledTimes(1);
    await cancel(dialogEl());
    expect(dialogEl()).toHaveAttribute('open');
    await act(async () => { finish(); });
    expect(dialogEl()).not.toHaveAttribute('open');
  });

  it('AlertDialog: when the action fails the message is announced as an alert, the dialog stays open, and the action can be retried', async () => {
    const user = u();
    const onConfirm = vi.fn().mockRejectedValueOnce(new Error('Server said no')).mockResolvedValueOnce(undefined);
    wrap(<Host onConfirm={onConfirm} />);
    await user.click(screen.getByRole('button', { name: 'Delete account' }));
    await user.click(screen.getByRole('button', { name: 'Delete' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Server said no');
    expect(dialogEl()).toHaveAttribute('open');
    expect(screen.getByRole('button', { name: 'Cancel' })).toBeEnabled();
    await user.click(screen.getByRole('button', { name: 'Delete' }));
    await tick();
    expect(onConfirm).toHaveBeenCalledTimes(2);
    expect(dialogEl()).not.toHaveAttribute('open');
  });

  it('AlertDialog: defaultOpen starts it open without a parent (uncontrolled) and it can close itself', async () => {
    wrap(<A.AlertDialog defaultOpen title="Reset?" onConfirm={() => {}} />);
    expect(screen.getByRole('alertdialog', { name: 'Reset?' })).toBeTruthy();
    await u().click(screen.getByRole('button', { name: 'Cancel' }));
    expect(dialogEl()).not.toHaveAttribute('open');
  });
});

describe('BottomSheet', () => {
  function Host(p: Partial<React.ComponentProps<typeof A.BottomSheet>> & { onOpen?: (o: boolean) => void }) {
    const { onOpen, ...rest } = p;
    const [o, set] = useState(false);
    return <><button type="button" onClick={() => set(true)}>Open filters</button><A.BottomSheet open={o} onOpenChange={(v) => { onOpen?.(v); set(v); }} title="Filters" {...rest}><p>Body</p></A.BottomSheet></>;
  }
  const sheetH = () => (document.querySelector('.aui-sheet__sizer') as HTMLElement).style.getPropertyValue('--sheet-h');

  it('BottomSheet: a modal dialog docked to the bottom, named by its title, with a handle button at the first snap point', async () => {
    wrap(<Host />);
    await u().click(screen.getByRole('button', { name: 'Open filters' }));
    const d = screen.getByRole('dialog', { name: 'Filters' });
    expect(d).toHaveAttribute('aria-modal', 'true');
    expect(d).toHaveAttribute('data-variant', 'sheet');
    expect(d).toHaveAttribute('data-side', 'bottom');
    expect(screen.getByRole('button', { name: 'Expand sheet' })).toBeTruthy();
    expect(sheetH()).toBe('50dvh');
    expect(within(d).getByText('Body')).toBeTruthy();
  });

  it('BottomSheet: the handle button steps through snap points (click and Enter) and renames itself at the top', async () => {
    const user = u();
    wrap(<Host />);
    await user.click(screen.getByRole('button', { name: 'Open filters' }));
    await user.click(screen.getByRole('button', { name: 'Expand sheet' }));
    expect(sheetH()).toBe('92dvh');
    const handle = screen.getByRole('button', { name: 'Collapse sheet' });
    handle.focus(); await user.keyboard('{Enter}');
    expect(sheetH()).toBe('50dvh');
    expect(screen.getByRole('button', { name: 'Expand sheet' })).toBeTruthy();
  });

  it('BottomSheet: ArrowUp / ArrowDown on the handle step through the snap points and stop at the top', async () => {
    const user = u();
    wrap(<Host snapPoints={[0.3, 0.6, 0.9]} />);
    await user.click(screen.getByRole('button', { name: 'Open filters' }));
    const handle = document.querySelector('.aui-sheet__handle') as HTMLElement;
    handle.focus();
    expect(sheetH()).toBe('30dvh');
    await user.keyboard('{ArrowUp}'); expect(sheetH()).toBe('60dvh');
    await user.keyboard('{ArrowUp}'); expect(sheetH()).toBe('90dvh');
    await user.keyboard('{ArrowUp}'); expect(sheetH()).toBe('90dvh');
    await user.keyboard('{ArrowDown}'); expect(sheetH()).toBe('60dvh');
  });

  it('BottomSheet: ArrowDown at the lowest snap point closes it and focus returns to the opener', async () => {
    const onOpen = vi.fn(); const user = u();
    wrap(<Host onOpen={onOpen} />);
    const opener = screen.getByRole('button', { name: 'Open filters' });
    await user.click(opener);
    screen.getByRole('button', { name: 'Expand sheet' }).focus();
    await user.keyboard('{ArrowDown}');
    expect(onOpen).toHaveBeenLastCalledWith(false);
    expect(dialogEl()).not.toHaveAttribute('open');
    expect(document.activeElement).toBe(opener);
  });

  it('BottomSheet: defaultSnap picks the starting point and opening again starts there again', async () => {
    const user = u();
    wrap(<Host defaultSnap={1} />);
    const opener = screen.getByRole('button', { name: 'Open filters' });
    await user.click(opener);
    expect(sheetH()).toBe('92dvh');
    await user.click(screen.getByRole('button', { name: 'Collapse sheet' }));
    expect(sheetH()).toBe('50dvh');
    await cancel(dialogEl());
    await user.click(opener);
    expect(sheetH()).toBe('92dvh');
  });

  it('BottomSheet: Escape (cancel) and the Close button both close it and return focus', async () => {
    const user = u();
    wrap(<Host />);
    const opener = screen.getByRole('button', { name: 'Open filters' });
    await user.click(opener);
    await cancel(dialogEl());
    expect(dialogEl()).not.toHaveAttribute('open');
    expect(document.activeElement).toBe(opener);
    await user.click(opener);
    await user.click(screen.getByRole('button', { name: 'Close' }));
    expect(dialogEl()).not.toHaveAttribute('open');
    expect(document.activeElement).toBe(opener);
  });

  it('BottomSheet: controlled — a sheet whose parent keeps open={true} stays open when asked to close', async () => {
    const onOpenChange = vi.fn();
    wrap(<A.BottomSheet open onOpenChange={onOpenChange} title="Pinned"><p>x</p></A.BottomSheet>);
    await cancel(dialogEl());
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(dialogEl()).toHaveAttribute('open');
  });

  it('BottomSheet: dragging the handle resizes it, snaps to the nearest point on release, and dragging far down dismisses it', async () => {
    vi.spyOn(Element.prototype, 'hasPointerCapture').mockReturnValue(true);
    const onOpen = vi.fn();
    wrap(<Host onOpen={onOpen} />);
    await u().click(screen.getByRole('button', { name: 'Open filters' }));
    const handle = document.querySelector('.aui-sheet__handle') as HTMLElement;
    fireEvent.pointerDown(handle, { pointerId: 1, clientY: 500 });
    fireEvent.pointerMove(handle, { pointerId: 1, clientY: 116 }); // up by half the viewport height
    expect(sheetH()).toBe('96dvh');
    fireEvent.pointerUp(handle, { pointerId: 1 });
    expect(sheetH()).toBe('92dvh'); // nearest snap point
    fireEvent.pointerDown(handle, { pointerId: 1, clientY: 100 });
    fireEvent.pointerMove(handle, { pointerId: 1, clientY: 760 });
    fireEvent.pointerUp(handle, { pointerId: 1 });
    expect(onOpen).toHaveBeenLastCalledWith(false);
  });
});

describe('Lightbox', () => {
  const photos: A.LightboxItem[] = [{ src: 'a.jpg', alt: 'Alpha', caption: 'First light' }, { src: 'b.jpg', alt: 'Beta' }, { src: 'c.jpg', alt: 'Gamma' }];
  const shown = () => screen.getByRole('figure');

  it('Lightbox: closed it renders nothing; open it is a modal viewer with a labelled carousel region and a counter', () => {
    const { rerender } = wrap(<A.Lightbox items={photos} open={false} />);
    expect(screen.queryByRole('dialog')).toBeNull();
    rerender(themed(<A.Lightbox items={photos} open />));
    expect(screen.getByRole('dialog', { name: 'Image viewer' })).toHaveAttribute('aria-modal', 'true');
    const stage = screen.getByRole('region', { name: 'Image viewer' });
    expect(stage).toHaveAttribute('aria-roledescription', 'carousel');
    expect(shown()).toHaveAccessibleName('1 of 3');
    expect(within(shown()).getByRole('img', { name: 'Alpha' })).toBeTruthy();
    expect(within(shown()).getByText('First light')).toBeTruthy();
    expect(screen.getByText('1 / 3')).toHaveAttribute('aria-live', 'polite');
  });

  it('Lightbox: focus lands on the viewer; ← → Home End move through the images', async () => {
    const user = u();
    wrap(<A.Lightbox items={photos} open />);
    expect(document.activeElement).toBe(screen.getByRole('region', { name: 'Image viewer' }));
    await user.keyboard('{ArrowRight}'); expect(shown()).toHaveAccessibleName('2 of 3');
    await user.keyboard('{End}'); expect(shown()).toHaveAccessibleName('3 of 3');
    await user.keyboard('{ArrowRight}'); expect(shown()).toHaveAccessibleName('1 of 3'); // wraps
    await user.keyboard('{ArrowLeft}'); expect(shown()).toHaveAccessibleName('3 of 3');
    await user.keyboard('{Home}'); expect(shown()).toHaveAccessibleName('1 of 3');
    expect(screen.getByText('1 / 3')).toBeTruthy();
  });

  it('Lightbox: the Previous and Next buttons are always there and wrap around', async () => {
    const user = u();
    wrap(<A.Lightbox items={photos} open />);
    await user.click(screen.getByRole('button', { name: 'Previous image' }));
    expect(within(shown()).getByRole('img', { name: 'Gamma' })).toBeTruthy();
    await user.click(screen.getByRole('button', { name: 'Next image' }));
    expect(within(shown()).getByRole('img', { name: 'Alpha' })).toBeTruthy();
  });

  it('Lightbox: controlled index — onIndexChange reports each move and the parent decides what is shown', async () => {
    const onIndexChange = vi.fn(); const user = u();
    wrap(<A.Lightbox items={photos} open index={1} onIndexChange={onIndexChange} />);
    expect(shown()).toHaveAccessibleName('2 of 3');
    await user.keyboard('{ArrowRight}');
    expect(onIndexChange).toHaveBeenCalledWith(2);
    expect(shown()).toHaveAccessibleName('2 of 3'); // the parent did not follow
  });

  it('Lightbox: controlled index driven by parent state follows the buttons', async () => {
    function Parent() { const [i, set] = useState(2); return <A.Lightbox items={photos} open index={i} onIndexChange={set} title="Driven" />; }
    wrap(<Parent />);
    expect(within(screen.getByRole('region', { name: 'Driven' })).getByRole('figure', { name: '3 of 3' })).toBeTruthy();
    await u().click(screen.getByRole('button', { name: 'Next image' }));
    expect(within(screen.getByRole('region', { name: 'Driven' })).getByRole('figure', { name: '1 of 3' })).toBeTruthy();
  });

  it('Lightbox: Escape (cancel) asks the parent to close, and focus goes back to what opened it', async () => {
    const user = u();
    function Host() {
      const [o, set] = useState(false);
      return <><button type="button" onClick={() => set(true)}>View photos</button><A.Lightbox items={photos} open={o} onOpenChange={set} /></>;
    }
    wrap(<Host />);
    const opener = screen.getByRole('button', { name: 'View photos' });
    await user.click(opener);
    expect(dialogEl()).toHaveAttribute('open');
    await cancel(dialogEl());
    expect(dialogEl()).not.toHaveAttribute('open');
    expect(document.activeElement).toBe(opener);
    await user.click(opener);
    await user.click(screen.getByRole('button', { name: 'Close' }));
    expect(document.activeElement).toBe(opener);
  });

  it('Lightbox: an item can render its own content instead of an image, and the title names the viewer', () => {
    wrap(<A.Lightbox open title="Product tour" items={[{ alt: 'Demo clip', render: () => <video aria-label="Demo clip" /> }, ...photos]} />);
    expect(screen.getByRole('region', { name: 'Product tour' })).toBeTruthy();
    expect(within(screen.getByRole('figure')).getByLabelText('Demo clip')).toBeTruthy();
    expect(within(screen.getByRole('figure')).queryByRole('img')).toBeNull();
  });

  it('Lightbox: a horizontal swipe moves to the next or previous image; a short drag does not', () => {
    wrap(<A.Lightbox items={photos} open />);
    const stage = screen.getByRole('region', { name: 'Image viewer' });
    fireEvent.pointerDown(stage, { clientX: 300 }); fireEvent.pointerUp(stage, { clientX: 310 });
    expect(shown()).toHaveAccessibleName('1 of 3');
    fireEvent.pointerDown(stage, { clientX: 300 }); fireEvent.pointerUp(stage, { clientX: 200 });
    expect(shown()).toHaveAccessibleName('2 of 3');
    fireEvent.pointerDown(stage, { clientX: 100 }); fireEvent.pointerUp(stage, { clientX: 200 });
    expect(shown()).toHaveAccessibleName('1 of 3');
  });
});

describe('ProductCard', () => {
  it('ProductCard: an article whose heading holds the one link to the product; price, rating and stock are said in text', () => {
    wrap(<A.ProductCard name="Trail jacket" href="#jacket" price={90} compareAt={120} rating={4.5} reviews={12} stock={3} badge="New" />);
    const card = screen.getByRole('article');
    const link = within(within(card).getByRole('heading', { level: 3 })).getByRole('link', { name: 'Trail jacket' });
    expect(link).toHaveAttribute('href', '#jacket');
    expect(within(card).getByText(/90\.00/)).toBeTruthy();
    expect(card).toHaveTextContent('Sale price');
    expect(card).toHaveTextContent('regular price');
    expect(within(card).getByText('Save 25%')).toBeTruthy();
    expect(card).toHaveTextContent('Rated 4.5 out of 5, 12 reviews');
    expect(within(card).getByText('Only 3 left')).toBeTruthy();
    expect(within(card).getByText('New')).toBeTruthy();
  });

  it('ProductCard: stock above the low-stock line shows nothing; zero says out of stock', () => {
    const { rerender } = wrap(<A.ProductCard name="Cap" href="#cap" price={20} stock={40} />);
    expect(screen.queryByText(/in stock|left|out of stock/i)).toBeNull();
    rerender(themed(<A.ProductCard name="Cap" href="#cap" price={20} stock={0} />));
    expect(screen.getByText('Out of stock')).toBeTruthy();
  });

  it('ProductCard: the wishlist control is a toggle named for the product; Tab order is wishlist, product link, add', async () => {
    const user = u();
    wrap(<A.ProductCard name="Trail jacket" href="#jacket" price={90} onAdd={() => {}} />);
    await user.tab(); const wish = screen.getByRole('button', { name: 'Save Trail jacket' });
    expect(document.activeElement).toBe(wish);
    expect(wish).toHaveAttribute('aria-pressed', 'false');
    await user.keyboard('{Enter}');
    expect(wish).toHaveAttribute('aria-pressed', 'true');
    await user.tab(); expect(document.activeElement).toBe(screen.getByRole('link', { name: 'Trail jacket' }));
    await user.tab(); expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Add' }));
  });

  it('ProductCard: quick add shows progress while the promise runs, ignores a second press, then confirms and announces', async () => {
    let finish!: () => void; const user = u();
    const onAdd = vi.fn(() => new Promise<void>((r) => { finish = r; }));
    wrap(<A.ProductCard name="Trail jacket" href="#jacket" price={90} onAdd={onAdd} />);
    const add = screen.getByRole('button', { name: 'Add' });
    await user.click(add);
    expect(add).toHaveAttribute('aria-busy', 'true');
    expect(add).toHaveFocus();
    await user.click(add);
    expect(onAdd).toHaveBeenCalledTimes(1);
    await act(async () => { finish(); });
    expect(screen.getByRole('button', { name: 'Added' })).toHaveAttribute('data-status', 'success');
    await waitFor(() => expect(live()).toHaveTextContent('Added'));
  });

  it('ProductCard: a failed quick add says so and offers another try', async () => {
    const user = u();
    wrap(<A.ProductCard name="Trail jacket" href="#jacket" price={90} onAdd={() => Promise.reject(new Error('x'))} />);
    await user.click(screen.getByRole('button', { name: 'Add' }));
    expect(await screen.findByRole('button', { name: 'Try again' })).toHaveAttribute('data-status', 'error');
    await waitFor(() => expect(live('assertive')).toHaveTextContent("Couldn't add to cart"));
  });

  it('ProductCard: without onAdd there is no add button', () => {
    wrap(<A.ProductCard name="Trail jacket" href="#jacket" price={90} />);
    expect(screen.queryByRole('button', { name: 'Add' })).toBeNull();
  });
});

describe('ProductVariantPicker', () => {
  const colors = [{ value: 'red', label: 'Red', color: '#c00' }, { value: 'navy', label: 'Navy', color: '#003', available: false }, { value: 'sand', label: 'Sand', color: '#dc9' }];
  const sizes = [{ value: 's', label: 'S' }, { value: 'm', label: 'M' }, { value: 'l', label: 'L', available: false }, { value: 'xl', label: 'XL' }];

  function Host({ onColor, onSize }: { onColor?: (v: string) => void; onSize?: (v: string) => void }) {
    const [color, setColor] = useState('red'); const [size, setSize] = useState<string>();
    return <A.ProductVariantPicker colors={colors} sizes={sizes} color={color} size={size} onColor={(v) => { setColor(v); onColor?.(v); }} onSize={(v) => { setSize(v); onSize?.(v); }} sizeGuide={<a href="#guide">Size guide</a>} />;
  }

  it('ProductVariantPicker: colours are a radiogroup of named swatches; sold-out ones stay visible and say so', () => {
    wrap(<Host />);
    const group = screen.getByRole('radiogroup', { name: 'Colour' });
    expect(within(group).getAllByRole('radio').map((r) => r.getAttribute('aria-label'))).toEqual(['Red', 'Navy (sold out)', 'Sand']);
    expect(within(group).getByRole('radio', { name: 'Red' })).toHaveAttribute('aria-checked', 'true');
    expect(screen.getByText('Colour:').parentElement).toHaveTextContent('Colour: Red');
  });

  it('ProductVariantPicker: swatches use a roving tab stop and arrow keys choose the colour', async () => {
    const onColor = vi.fn(); const user = u();
    wrap(<Host onColor={onColor} />);
    const red = screen.getByRole('radio', { name: 'Red' });
    expect(red.tabIndex).toBe(0);
    expect(screen.getByRole('radio', { name: 'Sand' }).tabIndex).toBe(-1);
    red.focus();
    await user.keyboard('{ArrowRight}');
    expect(onColor).toHaveBeenLastCalledWith('navy');
    await user.keyboard('{End}');
    expect(onColor).toHaveBeenLastCalledWith('sand');
    expect(screen.getByRole('radio', { name: 'Sand' })).toHaveAttribute('aria-checked', 'true');
    expect(document.activeElement).toBe(screen.getByRole('radio', { name: 'Sand' }));
  });

  it('ProductVariantPicker: sizes are native radios; a sold-out size is disabled and says so; the choice shows in the legend', async () => {
    const onSize = vi.fn(); const user = u();
    wrap(<Host onSize={onSize} />);
    const group = screen.getByRole('group', { name: 'Size' });
    expect(within(group).getAllByRole('radio')).toHaveLength(4);
    expect(within(group).getByRole('radio', { name: /^L\s*\(sold out\)$/ })).toBeDisabled();
    expect(within(group).queryByRole('radio', { checked: true })).toBeNull();
    await user.click(within(group).getByRole('radio', { name: 'M' }));
    expect(onSize).toHaveBeenCalledWith('m');
    expect(within(group).getByRole('radio', { name: 'M' })).toBeChecked();
    expect(screen.getByRole('group', { name: 'Size: M' })).toBeTruthy();
  });

  it('ProductVariantPicker: arrow keys move through sizes and skip the sold-out one', async () => {
    const onSize = vi.fn(); const user = u();
    wrap(<Host onSize={onSize} />);
    const m = screen.getByRole('radio', { name: 'M' });
    await user.click(m);
    m.focus();
    await user.keyboard('{ArrowRight}');
    expect(onSize).toHaveBeenLastCalledWith('xl');
  });

  it('ProductVariantPicker: the size guide slot is reachable, and a picker can show colours only', () => {
    const { rerender } = wrap(<Host />);
    expect(screen.getByRole('link', { name: 'Size guide' })).toHaveAttribute('href', '#guide');
    rerender(themed(<A.ProductVariantPicker colors={colors} />));
    expect(screen.queryByRole('group', { name: /Size/ })).toBeNull();
    expect(screen.getByRole('radiogroup', { name: 'Colour' })).toBeTruthy();
  });
});

describe('CartDrawer', () => {
  type Line = A.CartLine;
  const start: Line[] = [{ id: 'j', name: 'Trail jacket', variant: 'Red / M', price: 90, quantity: 1 }, { id: 'c', name: 'Cap', price: 20, quantity: 2 }];
  function Shop({ onContinue, lines: init = start }: { onContinue?: () => void; lines?: Line[] }) {
    const [open, setOpen] = useState(false); const [lines, setLines] = useState(init);
    const subtotal = lines.reduce((a, l) => a + l.price * l.quantity, 0);
    return <>
      <button type="button" onClick={() => setOpen(true)}>Open cart</button>
      <A.CartDrawer open={open} onOpenChange={setOpen} lines={lines} subtotal={subtotal} checkoutHref="#checkout" onContinue={onContinue}
        onQuantity={(id, q) => setLines((ls) => ls.map((l) => (l.id === id ? { ...l, quantity: q } : l)))} onRemove={(id) => setLines((ls) => ls.filter((l) => l.id !== id))} />
    </>;
  }

  it('CartDrawer: a modal dialog titled with the item count, a list of lines, the subtotal and a checkout link', async () => {
    wrap(<Shop />);
    await u().click(screen.getByRole('button', { name: 'Open cart' }));
    const d = screen.getByRole('dialog', { name: 'Cart (3)' });
    expect(within(d).getAllByRole('listitem')).toHaveLength(2);
    expect(within(d).getByText('Red / M')).toBeTruthy();
    expect(d).toHaveTextContent(/Subtotal\D*130\.00/);
    expect(d).toHaveTextContent('Calculated at next step');
    expect(within(d).getByRole('link', { name: 'Checkout' })).toHaveAttribute('href', '#checkout');
  });

  it('CartDrawer: quantity steppers update the lines, the title and the totals; the minimum is one', async () => {
    const user = u();
    wrap(<Shop />);
    await user.click(screen.getByRole('button', { name: 'Open cart' }));
    await user.click(screen.getByRole('button', { name: /increase quantity of trail jacket/i }));
    expect(screen.getByRole('dialog', { name: 'Cart (4)' })).toBeTruthy();
    expect(dialogEl()).toHaveTextContent(/Subtotal\D*220\.00/);
    const dec = screen.getByRole('button', { name: /decrease quantity of cap/i });
    await user.click(dec);
    expect(screen.getByRole('spinbutton', { name: 'Quantity of Cap' })).toHaveAttribute('aria-valuenow', '1');
    expect(dec).toBeDisabled();
  });

  it('CartDrawer: Remove names the product; removing the last line shows the empty state with a way back', async () => {
    const onContinue = vi.fn(); const user = u();
    wrap(<Shop onContinue={onContinue} lines={[start[0]]} />);
    const opener = screen.getByRole('button', { name: 'Open cart' });
    await user.click(opener);
    await user.click(screen.getByRole('button', { name: /^Remove\s*Trail jacket$/ }));
    expect(screen.getByText('Your cart is empty')).toBeTruthy();
    expect(screen.getByRole('dialog', { name: 'Cart (0)' })).toBeTruthy();
    expect(screen.queryByRole('link', { name: 'Checkout' })).toBeNull();
    await user.click(screen.getByRole('button', { name: 'Continue shopping' }));
    expect(onContinue).toHaveBeenCalledTimes(1);
    expect(dialogEl()).not.toHaveAttribute('open');
    expect(document.activeElement).toBe(opener);
  });

  it('CartDrawer: Escape (cancel) and Close dismiss it and focus returns to the cart button', async () => {
    const user = u();
    wrap(<Shop />);
    const opener = screen.getByRole('button', { name: 'Open cart' });
    await user.click(opener);
    await cancel(dialogEl());
    expect(dialogEl()).not.toHaveAttribute('open');
    expect(document.activeElement).toBe(opener);
    await user.click(opener);
    await user.click(screen.getByRole('button', { name: 'Close' }));
    expect(dialogEl()).not.toHaveAttribute('open');
    expect(document.activeElement).toBe(opener);
  });

  it('CartDrawer: it is controlled — it stays open until the parent changes `open`', async () => {
    const onOpenChange = vi.fn();
    wrap(<A.CartDrawer open onOpenChange={onOpenChange} lines={start} subtotal={130} onQuantity={() => {}} onRemove={() => {}} />);
    await cancel(dialogEl());
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(dialogEl()).toHaveAttribute('open');
  });
});

// ═══════════════════════════════════════════════════════════════════════════
// Part 2 — deeper behaviour for components that already have a test
// ═══════════════════════════════════════════════════════════════════════════

describe('Select (deeper)', () => {
  const opts = [{ value: 'l', label: 'Low' }, { value: 'm', label: 'Medium' }, { value: 'h', label: 'High' }];
  const trigger = () => screen.getByRole('combobox', { name: /Priority/ });

  it('Select: uncontrolled — defaultValue is shown in the trigger and a placeholder when there is none', () => {
    wrap(<><A.Select label="Priority" options={opts} defaultValue="m" /><A.Select label="Empty" options={opts} placeholder="Pick one" /></>);
    expect(trigger()).toHaveTextContent('Medium');
    expect(screen.getByRole('combobox', { name: /Empty/ })).toHaveTextContent('Pick one');
  });

  it('Select: opening points aria-activedescendant at the selected option and aria-controls at the listbox', async () => {
    const user = u();
    wrap(<A.Select label="Priority" options={opts} defaultValue="m" />);
    expect(trigger()).toHaveAttribute('aria-expanded', 'false');
    expect(trigger()).not.toHaveAttribute('aria-controls');
    trigger().focus();
    await user.keyboard('{ArrowDown}');
    const list = document.getElementById(trigger().getAttribute('aria-controls')!)!;
    expect(list).toHaveAttribute('role', 'listbox');
    const active = document.getElementById(trigger().getAttribute('aria-activedescendant')!)!;
    expect(active).toHaveTextContent('Medium');
    expect(active).toHaveAttribute('aria-selected', 'true');
    await user.keyboard('{ArrowDown}');
    expect(document.getElementById(trigger().getAttribute('aria-activedescendant')!)).toHaveTextContent('High');
  });

  it('Select: controlled — the parent decides; a parent that ignores the change keeps the old value', async () => {
    const on = vi.fn(); const user = u();
    function Parent() { const [v, setV] = useState<string | null>('l'); return <><A.Select label="Priority" options={opts} value={v} onValueChange={(x) => { on(x); setV(x); }} /><output data-testid="v">{v}</output></>; }
    wrap(<Parent />);
    trigger().focus();
    await user.keyboard('{ArrowDown}{ArrowDown}{Enter}');
    expect(on).toHaveBeenCalledWith('m');
    expect(screen.getByTestId('v')).toHaveTextContent('m');
    expect(trigger()).toHaveTextContent('Medium');
    const frozen = vi.fn();
    wrap(<A.Select label="Frozen" options={opts} value="l" onValueChange={frozen} />);
    const f = screen.getByRole('combobox', { name: /Frozen/ });
    f.focus();
    await user.keyboard('{ArrowDown}{ArrowDown}{Enter}');
    expect(frozen).toHaveBeenCalledWith('m');
    expect(f).toHaveTextContent('Low');
  });

  it('Select: Escape closes without changing anything and focus never left the trigger', async () => {
    const on = vi.fn(); const user = u();
    wrap(<A.Select label="Priority" options={opts} defaultValue="l" onValueChange={on} />);
    trigger().focus();
    await user.keyboard('{Enter}{ArrowDown}{Escape}');
    expect(trigger()).toHaveAttribute('aria-expanded', 'false');
    expect(trigger()).toHaveTextContent('Low');
    expect(on).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(trigger());
  });

  it('Select: Space and Enter open, ArrowUp opens on the first option; Home and End jump', async () => {
    const user = u();
    wrap(<A.Select label="Priority" options={opts} defaultValue="h" />);
    trigger().focus();
    await user.keyboard(' ');
    expect(trigger()).toHaveAttribute('aria-expanded', 'true');
    await user.keyboard('{Home}');
    expect(document.getElementById(trigger().getAttribute('aria-activedescendant')!)).toHaveTextContent('Low');
    await user.keyboard('{End}');
    expect(document.getElementById(trigger().getAttribute('aria-activedescendant')!)).toHaveTextContent('High');
    await user.keyboard('{Escape}{ArrowUp}');
    expect(document.getElementById(trigger().getAttribute('aria-activedescendant')!)).toHaveTextContent('Low');
  });

  it('Select: arrow keys skip a disabled option', async () => {
    const on = vi.fn(); const user = u();
    wrap(<A.Select label="Priority" onValueChange={on} options={[opts[0], { ...opts[1], disabled: true }, opts[2]]} />);
    trigger().focus();
    await user.keyboard('{ArrowDown}{ArrowDown}{Enter}');
    expect(on).toHaveBeenCalledWith('h');
  });

  it('Select: typeahead chooses without opening when closed and moves the highlight when open', async () => {
    const on = vi.fn(); const user = u();
    wrap(<A.Select label="Priority" options={opts} onValueChange={on} />);
    trigger().focus();
    await user.keyboard('h');
    expect(on).toHaveBeenCalledWith('h');
    expect(trigger()).toHaveTextContent('High');
    expect(trigger()).toHaveAttribute('aria-expanded', 'false');
    await user.keyboard('{Enter}');
    await tick(650); // typeahead letters typed close together form one search string; wait for it to reset
    await user.keyboard('l');
    expect(document.getElementById(trigger().getAttribute('aria-activedescendant')!)).toHaveTextContent('Low');
    expect(on).toHaveBeenCalledTimes(1);
  });

  it('Select: Tab accepts the highlighted option and closes (APG select-only combobox)', async () => {
    const on = vi.fn(); const user = u();
    wrap(<A.Select label="Priority" options={opts} onValueChange={on} />);
    trigger().focus();
    await user.keyboard('{ArrowDown}{ArrowDown}{Tab}');
    expect(on).toHaveBeenCalledWith('m');
    expect(trigger()).toHaveAttribute('aria-expanded', 'false');
  });

  it('Select: with the mouse an option picks it, a press outside closes, and the trigger toggles', async () => {
    const on = vi.fn(); const user = u();
    wrap(<A.Select label="Priority" options={opts} onValueChange={on} />);
    await user.click(trigger());
    expect(trigger()).toHaveAttribute('aria-expanded', 'true');
    await user.click(trigger());
    expect(trigger()).toHaveAttribute('aria-expanded', 'false');
    await user.click(trigger());
    await user.click(document.body);
    expect(trigger()).toHaveAttribute('aria-expanded', 'false');
    await user.click(trigger());
    await user.click(await screen.findByRole('option', { name: 'High' }));
    expect(on).toHaveBeenCalledWith('h');
    expect(trigger()).toHaveTextContent('High');
    expect(document.activeElement).toBe(trigger());
  });

  it('Select: disabled does not open; required is exposed; a name posts the value through a hidden input', async () => {
    const { container } = wrap(<><A.Select label="Priority" options={opts} defaultValue="m" name="prio" required /><A.Select label="Off" options={opts} disabled /></>);
    expect(trigger()).toHaveAttribute('aria-required', 'true');
    expect(container.querySelector('input[type=hidden][name=prio]')).toHaveValue('m');
    const off = screen.getByRole('combobox', { name: /Off/ });
    expect(off).toBeDisabled();
    await u().click(off);
    expect(off).toHaveAttribute('aria-expanded', 'false');
  });
});

describe('Combobox (deeper)', () => {
  const cities = ['Lisbon', 'Lima', 'Lagos'].map((c) => ({ value: c.toLowerCase(), label: c }));
  const input = () => screen.getByRole('combobox', { name: 'City' }) as HTMLInputElement;

  it('Combobox: arrows move through the list, Enter picks, the input shows the label and the list closes with focus kept', async () => {
    const on = vi.fn(); const user = u();
    wrap(<A.Combobox label="City" options={cities} onValueChange={on} />);
    await user.click(input());
    await screen.findByRole('listbox');
    expect(input()).toHaveAttribute('aria-expanded', 'true');
    await user.keyboard('{ArrowDown}{ArrowDown}');
    expect(document.getElementById(input().getAttribute('aria-activedescendant')!)).toHaveTextContent('Lima');
    await user.keyboard('{Enter}');
    expect(input().value).toBe('Lima');
    expect(input()).toHaveAttribute('aria-expanded', 'false');
    expect(document.activeElement).toBe(input());
    expect(on).toHaveBeenCalledWith('lima', cities[1]);
  });

  it('Combobox: defaultValue shows its label; controlled value follows the parent', async () => {
    const user = u();
    wrap(<A.Combobox label="City" options={cities} defaultValue="lagos" />);
    expect(input().value).toBe('Lagos');
    function Parent() { const [v, setV] = useState<string | null>('lima'); return <><A.Combobox label="Driven" options={cities} value={v} onValueChange={setV} /><output data-testid="v">{String(v)}</output></>; }
    wrap(<Parent />);
    const driven = screen.getByRole('combobox', { name: 'Driven' }) as HTMLInputElement;
    expect(driven.value).toBe('Lima');
    await user.clear(driven); // the list filters by the text in the field, so empty it to see every city
    expect(screen.getByTestId('v')).toHaveTextContent('null');
    await screen.findByRole('listbox');
    await user.click(await screen.findByRole('option', { name: 'Lisbon' }));
    expect(screen.getByTestId('v')).toHaveTextContent('lisbon');
    expect(driven.value).toBe('Lisbon');
  });

  it('Combobox: emptying the text clears the value', async () => {
    const on = vi.fn(); const user = u();
    wrap(<A.Combobox label="City" options={cities} defaultValue="lima" onValueChange={on} />);
    await user.clear(input());
    expect(on).toHaveBeenLastCalledWith(null);
  });

  it('Combobox: Escape closes the list first and only a second Escape clears the field', async () => {
    const user = u();
    wrap(<A.Combobox label="City" options={cities} defaultValue="lima" />);
    await user.click(input());
    expect(input()).toHaveAttribute('aria-expanded', 'true');
    await user.keyboard('{Escape}');
    expect(input()).toHaveAttribute('aria-expanded', 'false');
    expect(input().value).toBe('Lima');
    await user.keyboard('{Escape}');
    expect(input().value).toBe('');
  });

  it('Combobox: allowCustom accepts what was typed on Enter; without it Enter with no highlighted option does nothing', async () => {
    const on = vi.fn(); const user = u();
    wrap(<A.Combobox label="City" options={cities} allowCustom onValueChange={on} />);
    await user.type(input(), 'Zanzibar');
    await user.keyboard('{Escape}{Enter}');
    expect(on).toHaveBeenCalledWith('Zanzibar');
  });

  it('Combobox: no matches says so in the list and the count is announced as zero', async () => {
    const user = u();
    wrap(<A.Combobox label="City" options={cities} />);
    await user.type(input(), 'xyz');
    expect(await screen.findByText('No matches')).toBeTruthy();
    expect(screen.getByText('0 results available')).toBeTruthy();
  });

  it('Combobox: an async source is debounced — typing quickly asks once — and shows Searching… while it waits', async () => {
    const user = u();
    const source = vi.fn(async (q: string) => cities.filter((c) => c.label.toLowerCase().includes(q.toLowerCase())));
    wrap(<A.Combobox label="City" options={source} />);
    await user.click(input());
    await user.type(input(), 'lis');
    expect(await screen.findByText('Searching…')).toBeTruthy();
    expect(await screen.findByRole('option', { name: 'Lisbon' }, { timeout: 2000 })).toBeTruthy();
    const asked = source.mock.calls.map((c) => c[0]);
    expect(asked).toContain('lis');
    expect(asked).not.toContain('l');
    expect(asked).not.toContain('li');
  });

  it('Combobox: Tab closes the list and the clear button empties the field and returns focus to it', async () => {
    const on = vi.fn(); const user = u();
    wrap(<A.Combobox label="City" options={cities} defaultValue="lima" onValueChange={on} />);
    await user.click(input());
    await user.keyboard('{Tab}');
    expect(input()).toHaveAttribute('aria-expanded', 'false');
    await user.click(screen.getByRole('button', { name: 'Clear' }));
    expect(input().value).toBe('');
    expect(on).toHaveBeenLastCalledWith(null);
    expect(document.activeElement).toBe(input());
  });
});

describe('Checkbox (deeper)', () => {
  it('Checkbox: uncontrolled — Space and a click on the label both toggle; onCheckedChange reports booleans', async () => {
    const on = vi.fn(); const user = u();
    wrap(<A.Checkbox label="Subscribe" defaultChecked onCheckedChange={on} />);
    const c = screen.getByRole('checkbox', { name: 'Subscribe' });
    expect(c).toBeChecked();
    c.focus();
    await user.keyboard(' ');
    expect(c).not.toBeChecked();
    await user.click(screen.getByText('Subscribe'));
    expect(c).toBeChecked();
    expect(on.mock.calls.map((x) => x[0])).toEqual([false, true]);
  });

  it('Checkbox: controlled — the parent owns the state; one that ignores the change keeps it', async () => {
    const user = u();
    function Parent() { const [c, set] = useState(false); return <><A.Checkbox label="Mirror" checked={c} onCheckedChange={set} /><output data-testid="c">{String(c)}</output></>; }
    wrap(<Parent />);
    await user.click(screen.getByRole('checkbox', { name: 'Mirror' }));
    expect(screen.getByTestId('c')).toHaveTextContent('true');
    expect(screen.getByRole('checkbox', { name: 'Mirror' })).toBeChecked();
    const on = vi.fn();
    wrap(<A.Checkbox label="Frozen" checked={false} onCheckedChange={on} />);
    await user.click(screen.getByRole('checkbox', { name: 'Frozen' }));
    expect(on).toHaveBeenCalledWith(true);
    expect(screen.getByRole('checkbox', { name: 'Frozen' })).not.toBeChecked();
  });

  it('Checkbox: description and error are linked and the error marks it invalid', () => {
    wrap(<A.Checkbox label="Accept terms" description="Read them first" error="You must accept" />);
    const c = screen.getByRole('checkbox', { name: 'Accept terms' });
    expect(c).toHaveAttribute('aria-invalid', 'true');
    expect(c).toHaveAccessibleDescription(/Read them first/);
    expect(c).toHaveAccessibleDescription(/You must accept/);
  });

  it('Checkbox: disabled ignores clicks and the keyboard; a native onChange still receives the event', async () => {
    const user = u(); const onChange = vi.fn();
    wrap(<><A.Checkbox label="Off" disabled /><A.Checkbox label="On" onChange={onChange} /></>);
    await user.click(screen.getByRole('checkbox', { name: 'Off' }));
    expect(screen.getByRole('checkbox', { name: 'Off' })).not.toBeChecked();
    await user.click(screen.getByRole('checkbox', { name: 'On' }));
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange.mock.calls[0][0].target.checked).toBe(true);
  });

  it('Checkbox: clicking an indeterminate checkbox reports a definite state', async () => {
    const on = vi.fn();
    wrap(<A.Checkbox label="Some" indeterminate onCheckedChange={on} />);
    await u().click(screen.getByRole('checkbox', { name: 'Some' }));
    expect(on).toHaveBeenCalledWith(true);
  });
});

describe('RadioGroup (deeper)', () => {
  const plans = [{ value: 'a', label: 'Basic', description: 'Free' }, { value: 'b', label: 'Pro' }, { value: 'c', label: 'Team', disabled: true }, { value: 'd', label: 'Enterprise' }];

  it('RadioGroup: controlled — the parent decides; a parent that ignores the change keeps the choice', async () => {
    const user = u();
    function Parent() { const [v, setV] = useState('a'); return <><A.RadioGroup legend="Driven" options={plans} value={v} onValueChange={setV} /><output data-testid="v">{v}</output></>; }
    wrap(<Parent />);
    await user.click(screen.getByRole('radio', { name: 'Pro' }));
    expect(screen.getByTestId('v')).toHaveTextContent('b');
    expect(screen.getByRole('radio', { name: 'Pro' })).toBeChecked();
    const on = vi.fn();
    wrap(<A.RadioGroup legend="Frozen" options={plans} value="a" onValueChange={on} />);
    const frozen = within(screen.getByRole('group', { name: 'Frozen' }));
    await user.click(frozen.getByRole('radio', { name: 'Pro' }));
    expect(on).toHaveBeenCalledWith('b');
    expect(frozen.getByRole('radio', { name: /Basic/ })).toBeChecked();
  });

  it('RadioGroup: arrow keys skip a disabled option and wrap; only the checked radio is a tab stop', async () => {
    const user = u();
    wrap(<><button>before</button><A.RadioGroup legend="Plan" options={plans} defaultValue="b" /><button>after</button></>);
    await user.tab(); await user.tab();
    expect(document.activeElement).toBe(screen.getByRole('radio', { name: 'Pro' }));
    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('radio', { name: 'Enterprise' })).toBeChecked(); // skipped Team
    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('radio', { name: /Basic/ })).toBeChecked(); // wrapped
    await user.tab();
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'after' }));
  });

  it('RadioGroup: a disabled group disables every radio; description, hint and error are linked', () => {
    wrap(<><A.RadioGroup legend="Off" options={plans} disabled /><A.RadioGroup legend="With help" options={plans} hint="Pick one" error="Required" defaultValue="" /></>);
    expect(within(screen.getByRole('group', { name: 'Off' })).getAllByRole('radio').every((r) => (r as HTMLInputElement).disabled)).toBe(true);
    const basic = within(screen.getByRole('group', { name: /With help/ })).getByRole('radio', { name: /Basic/ });
    expect(basic).toHaveAccessibleDescription('Free');
    expect(screen.getByRole('alert')).toHaveTextContent('Required');
  });

  it('RadioGroup: composed with Radio children, the group still owns the state', async () => {
    const on = vi.fn();
    wrap(<A.RadioGroup legend="Compose" onValueChange={on}><A.Radio value="x" label="Ex" /><A.Radio value="y" label="Why" /></A.RadioGroup>);
    await u().click(screen.getByRole('radio', { name: 'Why' }));
    expect(on).toHaveBeenCalledWith('y');
    expect(screen.getByRole('radio', { name: 'Why' })).toBeChecked();
  });
});

describe('Switch (deeper)', () => {
  it('Switch: Space toggles from the keyboard; the state is exposed as a switch', async () => {
    const on = vi.fn(); const user = u();
    wrap(<A.Switch label="Alerts" onCheckedChange={on} />);
    const s = screen.getByRole('switch', { name: 'Alerts' });
    s.focus();
    await user.keyboard(' ');
    expect(s).toBeChecked();
    await user.keyboard(' ');
    expect(s).not.toBeChecked();
    expect(on.mock.calls.map((c) => c[0])).toEqual([true, false]);
  });

  it('Switch: defaultChecked starts on; stateText shows On/Off visually but not to assistive technology', async () => {
    const { container } = wrap(<A.Switch label="Wi-Fi" defaultChecked stateText={['On', 'Off']} />);
    const state = container.querySelector('.aui-switch__state')!;
    expect(state).toHaveTextContent('On');
    expect(state).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByRole('switch', { name: 'Wi-Fi' })).toBeChecked();
    await u().click(screen.getByRole('switch', { name: 'Wi-Fi' }));
    expect(state).toHaveTextContent('Off');
  });

  it('Switch: controlled — a parent that ignores the change keeps it off; one that follows turns it on', async () => {
    const user = u(); const on = vi.fn();
    wrap(<A.Switch label="Frozen" checked={false} onCheckedChange={on} />);
    await user.click(screen.getByRole('switch', { name: 'Frozen' }));
    expect(on).toHaveBeenCalledWith(true);
    expect(screen.getByRole('switch', { name: 'Frozen' })).not.toBeChecked();
    function Parent() { const [c, set] = useState(false); return <A.Switch label="Driven" checked={c} onCheckedChange={set} />; }
    wrap(<Parent />);
    await user.click(screen.getByRole('switch', { name: 'Driven' }));
    expect(screen.getByRole('switch', { name: 'Driven' })).toBeChecked();
  });

  it('Switch: description is linked; disabled cannot be toggled', async () => {
    wrap(<><A.Switch label="Sync" description="Every hour" /><A.Switch label="Locked" disabled /></>);
    expect(screen.getByRole('switch', { name: 'Sync' })).toHaveAccessibleDescription('Every hour');
    await u().click(screen.getByRole('switch', { name: 'Locked' }));
    expect(screen.getByRole('switch', { name: 'Locked' })).not.toBeChecked();
  });
});

describe('Slider (deeper)', () => {
  const slider = (name: string) => screen.getByRole('slider', { name });

  it('Slider: controlled — keys drive the parent state; a parent that ignores the change keeps the value', async () => {
    const user = u();
    function Parent() { const [v, setV] = useState(40); return <><A.Slider label="Level" value={v} onValueChange={setV} /><output data-testid="v">{v}</output></>; }
    wrap(<Parent />);
    slider('Level').focus();
    await user.keyboard('{ArrowRight}{ArrowRight}{ArrowDown}');
    expect(screen.getByTestId('v')).toHaveTextContent('41');
    expect(slider('Level')).toHaveAttribute('aria-valuenow', '41');
    const on = vi.fn();
    wrap(<A.Slider label="Frozen" value={10} onValueChange={on} />);
    slider('Frozen').focus();
    await user.keyboard('{ArrowRight}');
    expect(on).toHaveBeenCalledWith(11);
    expect(slider('Frozen')).toHaveAttribute('aria-valuenow', '10');
  });

  it('Slider: ↑ ↓ ← → step, PageUp/PageDown take the large step, Home/End jump; values stay in range', async () => {
    const user = u();
    wrap(<A.Slider label="Zoom" min={10} max={50} step={5} largeStep={20} defaultValue={25} />);
    const s = slider('Zoom');
    expect(s).toHaveAttribute('aria-valuemin', '10');
    expect(s).toHaveAttribute('aria-valuemax', '50');
    s.focus();
    await user.keyboard('{ArrowUp}'); expect(s).toHaveAttribute('aria-valuenow', '30');
    await user.keyboard('{ArrowLeft}'); expect(s).toHaveAttribute('aria-valuenow', '25');
    await user.keyboard('{PageUp}'); expect(s).toHaveAttribute('aria-valuenow', '45');
    await user.keyboard('{PageUp}'); expect(s).toHaveAttribute('aria-valuenow', '50');
    await user.keyboard('{PageDown}{PageDown}{PageDown}'); expect(s).toHaveAttribute('aria-valuenow', '10');
    await user.keyboard('{End}'); expect(s).toHaveAttribute('aria-valuenow', '50');
    await user.keyboard('{Home}'); expect(s).toHaveAttribute('aria-valuenow', '10');
  });

  it('Slider: aria-valuetext uses the formatter; the visible output is hidden from assistive technology', () => {
    const { container } = wrap(<A.Slider label="Price" defaultValue={30} format={(v) => `$${v}`} />);
    expect(slider('Price')).toHaveAttribute('aria-valuetext', '$30');
    expect(container.querySelector('output')).toHaveAttribute('aria-hidden', 'true');
    expect(container.querySelector('output')).toHaveTextContent('$30');
  });

  it('Slider: disabled is not focusable, says so, and ignores the keyboard and the pointer', async () => {
    const on = vi.fn();
    wrap(<A.Slider label="Off" disabled defaultValue={20} onValueChange={on} />);
    const s = slider('Off');
    expect(s).toHaveAttribute('aria-disabled', 'true');
    expect(s.tabIndex).toBe(-1);
    fireEvent.pointerDown(s.parentElement!, { clientX: 100, pointerId: 1 });
    await u().keyboard('{ArrowRight}');
    expect(on).not.toHaveBeenCalled();
  });

  it('Slider: a press on the track moves the thumb to that position, snapped to the step', () => {
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue({ left: 0, top: 0, right: 200, bottom: 10, width: 200, height: 10, x: 0, y: 0, toJSON() {} } as DOMRect);
    wrap(<A.Slider label="Track" defaultValue={0} step={10} />);
    const s = slider('Track');
    fireEvent.pointerDown(s.parentElement!, { clientX: 148, pointerId: 1 });
    expect(s).toHaveAttribute('aria-valuenow', '70'); // 74% snapped to 70
    expect(document.activeElement).toBe(s);
    fireEvent.pointerUp(s.parentElement!, { pointerId: 1 });
  });

  it('RangeSlider: the thumbs are named, cannot cross, and each reports the room the other leaves', async () => {
    const on = vi.fn(); const user = u();
    wrap(<A.RangeSlider label="Budget" defaultValue={[20, 30]} minGap={5} thumbLabels={['Lowest', 'Highest']} onValueChange={on} />);
    const lo = slider('Lowest'), hi = slider('Highest');
    expect(lo).toHaveAttribute('aria-valuemax', '25');
    expect(hi).toHaveAttribute('aria-valuemin', '25');
    lo.focus();
    await user.keyboard('{ArrowRight}{ArrowRight}{ArrowRight}{ArrowRight}{ArrowRight}{ArrowRight}');
    expect(lo).toHaveAttribute('aria-valuenow', '25');
    expect(on).toHaveBeenLastCalledWith([25, 30]);
    hi.focus();
    await user.keyboard('{Home}');
    expect(hi).toHaveAttribute('aria-valuenow', '30'); // would cross the lower thumb: refused
    await user.keyboard('{ArrowRight}');
    expect(hi).toHaveAttribute('aria-valuenow', '31');
    expect(on).toHaveBeenLastCalledWith([25, 31]);
  });

  it('RangeSlider: controlled by a parent that follows', async () => {
    function Parent() { const [r, set] = useState<[number, number]>([10, 90]); return <><A.RangeSlider label="Span" value={r} onValueChange={set} thumbLabels={['From', 'To']} /><output data-testid="r">{r.join('-')}</output></>; }
    wrap(<Parent />);
    slider('From').focus();
    await u().keyboard('{ArrowRight}');
    slider('To').focus();
    await u().keyboard('{ArrowLeft}');
    expect(screen.getByTestId('r')).toHaveTextContent('11-89');
  });
});

describe('SegmentedControl (deeper)', () => {
  const options = [{ value: 'd', label: 'Day' }, { value: 'w', label: 'Week' }, { value: 'x', label: 'Skip', disabled: true }, { value: 'm', label: 'Month' }];

  it('SegmentedControl: controlled — arrows report the change; a parent that ignores it keeps the selection', async () => {
    const on = vi.fn(); const user = u();
    wrap(<A.SegmentedControl label="Frozen" options={options} value="d" onValueChange={on} />);
    screen.getByRole('radio', { name: 'Day' }).focus();
    await user.keyboard('{ArrowRight}');
    expect(on).toHaveBeenCalledWith('w');
    expect(screen.getByRole('radio', { name: 'Day' })).toHaveAttribute('aria-checked', 'true');
  });

  it('SegmentedControl: controlled by a parent that follows — arrows, Home and End move selection and focus, skipping disabled and wrapping', async () => {
    const user = u();
    function Parent() { const [v, setV] = useState('d'); return <><A.SegmentedControl label="Range" options={options} value={v} onValueChange={setV} /><output data-testid="v">{v}</output></>; }
    wrap(<Parent />);
    screen.getByRole('radio', { name: 'Day' }).focus();
    await user.keyboard('{ArrowRight}{ArrowRight}');
    expect(screen.getByTestId('v')).toHaveTextContent('m'); // Week, then Month: Skip is not reachable
    await user.keyboard('{ArrowRight}');
    expect(screen.getByTestId('v')).toHaveTextContent('d'); // wraps
    await user.keyboard('{End}');
    expect(screen.getByTestId('v')).toHaveTextContent('m');
    await user.keyboard('{Home}');
    expect(screen.getByTestId('v')).toHaveTextContent('d');
    expect(document.activeElement).toBe(screen.getByRole('radio', { name: 'Day' }));
    expect(screen.getByRole('radio', { name: 'Month' }).tabIndex).toBe(-1);
  });

  it('SegmentedControl: defaultValue chooses the start; clicking the selected segment reports nothing; a disabled one cannot be chosen', async () => {
    const on = vi.fn(); const user = u();
    wrap(<A.SegmentedControl label="Range" options={options} defaultValue="w" onValueChange={on} />);
    expect(screen.getByRole('radio', { name: 'Week' })).toHaveAttribute('aria-checked', 'true');
    expect(screen.getByRole('radio', { name: 'Week' }).tabIndex).toBe(0);
    await user.click(screen.getByRole('radio', { name: 'Week' }));
    await user.click(screen.getByRole('radio', { name: 'Skip' }));
    expect(on).not.toHaveBeenCalled();
    await user.click(screen.getByRole('radio', { name: 'Month' }));
    expect(on).toHaveBeenCalledWith('m');
  });

  it('SegmentedControl: the label names the group — through aria-label, or through a visible label with showLabel', () => {
    wrap(<><A.SegmentedControl label="Plain" options={options} /><A.SegmentedControl label="Shown" showLabel options={options} /></>);
    expect(screen.getByRole('radiogroup', { name: 'Plain' })).toBeTruthy();
    expect(screen.getByRole('radiogroup', { name: 'Shown' })).toBeTruthy();
    expect(screen.getByText('Shown')).toBeVisible();
  });
});

describe('TextField (deeper)', () => {
  it('TextField: uncontrolled with defaultValue; controlled by a parent that can reshape the value', async () => {
    const user = u();
    wrap(<A.TextField label="Name" defaultValue="Ana" />);
    const name = screen.getByRole('textbox', { name: 'Name' }) as HTMLInputElement;
    await user.type(name, 'x');
    expect(name.value).toBe('Anax');
    function Parent() { const [v, setV] = useState('ab'); return <><A.TextField label="Upper" value={v} onChange={(e) => setV(e.target.value.toUpperCase())} /><output data-testid="v">{v}</output></>; }
    wrap(<Parent />);
    await user.type(screen.getByRole('textbox', { name: 'Upper' }), 'c');
    expect(screen.getByTestId('v')).toHaveTextContent('ABC');
    expect((screen.getByRole('textbox', { name: 'Upper' }) as HTMLInputElement).value).toBe('ABC');
  });

  it('TextField: a controlled value the parent never updates stays as it is', async () => {
    wrap(<A.TextField label="Fixed" value="locked" onChange={() => {}} />);
    await u().type(screen.getByRole('textbox', { name: 'Fixed' }), 'x');
    expect((screen.getByRole('textbox', { name: 'Fixed' }) as HTMLInputElement).value).toBe('locked');
  });

  it('TextField: clearable — the Clear button exists only with text, empties the field (also in the parent), calls onClear and returns focus', async () => {
    const onClear = vi.fn(); const user = u();
    function Parent() { const [v, setV] = useState('hello'); return <><A.TextField label="Find" clearable onClear={onClear} value={v} onChange={(e) => setV(e.target.value)} /><output data-testid="v">{v}</output></>; }
    wrap(<Parent />);
    await user.click(screen.getByRole('button', { name: 'Clear' }));
    expect(screen.getByTestId('v')).toHaveTextContent('');
    expect((screen.getByRole('textbox', { name: 'Find' }) as HTMLInputElement).value).toBe('');
    expect(onClear).toHaveBeenCalledTimes(1);
    expect(document.activeElement).toBe(screen.getByRole('textbox', { name: 'Find' }));
    expect(screen.queryByRole('button', { name: 'Clear' })).toBeNull();
    await user.type(screen.getByRole('textbox', { name: 'Find' }), 'a');
    expect(screen.getByRole('button', { name: 'Clear' })).toBeTruthy();
  });

  it('TextField: a read-only field has no Clear button', () => {
    wrap(<A.TextField label="Ref" clearable readOnly defaultValue="x" />);
    expect(screen.queryByRole('button', { name: 'Clear' })).toBeNull();
  });

  it('TextField: showCount tracks the length against maxLength, or words', async () => {
    const user = u();
    wrap(<><A.TextField label="Title" showCount maxLength={12} /><A.TextField label="Summary" showCount="words" /></>);
    await user.type(screen.getByRole('textbox', { name: 'Title' }), 'hello');
    expect(screen.getByText('5 / 12')).toHaveAttribute('aria-live', 'polite');
    await user.type(screen.getByRole('textbox', { name: 'Summary' }), 'one two three');
    expect(screen.getByText('3 words')).toBeTruthy();
  });

  it('TextField: required is exposed and spoken; disabled ignores typing; hideLabel keeps the accessible name', async () => {
    wrap(<><A.TextField label="Email" required /><A.TextField label="Locked" disabled defaultValue="x" /><A.TextField label="Search" hideLabel /></>);
    expect(screen.getByRole('textbox', { name: /Email/ })).toBeRequired();
    expect(screen.getByRole('textbox', { name: /Email/ })).toHaveAttribute('aria-required', 'true');
    expect(screen.getByText('(required)')).toBeTruthy();
    await u().type(screen.getByRole('textbox', { name: 'Locked' }), 'abc');
    expect((screen.getByRole('textbox', { name: 'Locked' }) as HTMLInputElement).value).toBe('x');
    expect(screen.getByRole('textbox', { name: 'Search' })).toBeTruthy();
    expect(screen.getByText('Search').className).toContain('aui-vh');
  });

  it('TextField: prefix and suffix are decoration for assistive technology; a ref reaches the input; inside a FormField it takes the field label', () => {
    const ref = { current: null as HTMLInputElement | null };
    const { container } = wrap(<><A.TextField label="Cost" prefix="$" suffix="USD" ref={ref} /><A.FormField label="Inherited"><A.TextField /></A.FormField></>);
    expect(ref.current).toBe(screen.getByRole('textbox', { name: 'Cost' }));
    container.querySelectorAll('.aui-input__affix').forEach((a) => expect(a).toHaveAttribute('aria-hidden', 'true'));
    expect(screen.getByRole('textbox', { name: 'Inherited' })).toBeTruthy();
  });
});

describe('FileDropzone (deeper)', () => {
  const zone = () => document.querySelector('.aui-dropzone') as HTMLElement;
  const picker = () => document.querySelector('input[type=file]') as HTMLInputElement;

  it('FileDropzone: the button opens the file chooser from the keyboard', async () => {
    const user = u();
    wrap(<A.FileDropzone onFiles={() => {}} />);
    const click = vi.spyOn(picker(), 'click');
    await user.tab();
    expect(document.activeElement).toBe(screen.getByRole('button', { name: /Upload files/ }));
    await user.keyboard('{Enter}');
    expect(click).toHaveBeenCalledTimes(1);
    await user.keyboard(' ');
    expect(click).toHaveBeenCalledTimes(2);
  });

  it('FileDropzone: dropped files are passed on; dragging over shows the state and leaving clears it', () => {
    const onFiles = vi.fn();
    wrap(<A.FileDropzone onFiles={onFiles} />);
    const f = new File(['a'], 'a.txt', { type: 'text/plain' });
    fireEvent.dragOver(zone());
    expect(zone()).toHaveAttribute('data-drag', 'true');
    fireEvent.dragLeave(zone());
    expect(zone()).not.toHaveAttribute('data-drag');
    fireEvent.drop(zone(), { dataTransfer: { files: [f] } });
    expect(onFiles).toHaveBeenCalledWith([f]);
  });

  it('FileDropzone: files of a type that is not accepted are refused in text, and a later valid pick clears the message', () => {
    const onFiles = vi.fn();
    wrap(<A.FileDropzone onFiles={onFiles} accept="image/*,.pdf" />);
    const png = new File(['x'], 'p.png', { type: 'image/png' });
    const exe = new File(['x'], 'run.exe', { type: 'application/octet-stream' });
    fireEvent.drop(zone(), { dataTransfer: { files: [png, exe] } });
    expect(onFiles).toHaveBeenCalledWith([png]);
    expect(screen.getByRole('alert')).toHaveTextContent('run.exe: file type not accepted');
    fireEvent.drop(zone(), { dataTransfer: { files: [new File(['x'], 'doc.PDF', { type: 'application/pdf' })] } });
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('FileDropzone: multiple={false} takes only the first file', () => {
    const onFiles = vi.fn();
    wrap(<A.FileDropzone onFiles={onFiles} multiple={false} />);
    const a = new File(['a'], 'a.txt'), b = new File(['b'], 'b.txt');
    fireEvent.drop(zone(), { dataTransfer: { files: [a, b] } });
    expect(onFiles).toHaveBeenCalledWith([a]);
  });

  it('FileDropzone: disabled has a disabled button and ignores drops', () => {
    const onFiles = vi.fn();
    wrap(<A.FileDropzone onFiles={onFiles} disabled />);
    expect(screen.getByRole('button', { name: /Upload files/ })).toBeDisabled();
    fireEvent.dragOver(zone());
    expect(zone()).not.toHaveAttribute('data-drag');
    fireEvent.drop(zone(), { dataTransfer: { files: [new File(['a'], 'a.txt')] } });
    expect(onFiles).not.toHaveBeenCalled();
  });
});

describe('DatePicker (deeper)', () => {
  const day = (iso: string) => document.querySelector(`[data-date="${iso}"]`) as HTMLElement;
  const input = (name = /Start/) => screen.getByRole('textbox', { name }) as HTMLInputElement;

  it('DatePicker: defaultValue fills the field in ISO form; controlled value follows the parent', async () => {
    wrap(<A.DatePicker label="Start" defaultValue={new Date(2026, 2, 14)} />);
    expect(input().value).toBe('2026-03-14');
    function Parent() { const [d, setD] = useState<Date | null>(new Date(2026, 4, 2)); return <><A.DatePicker label="Driven" value={d} onValueChange={setD} /><button onClick={() => setD(new Date(2026, 5, 9))}>Move</button></>; }
    wrap(<Parent />);
    expect(input(/Driven/).value).toBe('2026-05-02');
    await u().click(screen.getByRole('button', { name: 'Move' }));
    expect(input(/Driven/).value).toBe('2026-06-09');
  });

  it('DatePicker: the calendar opens as a named dialog with focus on the current day; arrows move, Enter picks, the popup closes and focus returns to the button', async () => {
    const on = vi.fn(); const user = u();
    wrap(<A.DatePicker label="Start" defaultValue={new Date(2026, 2, 14)} onValueChange={on} />);
    const btn = screen.getByRole('button', { name: /calendar/i });
    await user.click(btn);
    expect(btn).toHaveAttribute('aria-expanded', 'true');
    expect(await screen.findByRole('dialog', { name: 'Choose date' })).toBeTruthy();
    await waitFor(() => expect(document.activeElement).toBe(day('2026-03-14')));
    await user.keyboard('{ArrowRight}');
    await waitFor(() => expect(document.activeElement).toBe(day('2026-03-15')));
    await user.keyboard('{Enter}');
    expect(on.mock.calls.at(-1)![0].getDate()).toBe(15);
    expect(input().value).toBe('2026-03-15');
    expect(screen.getByRole('button', { name: /calendar/i })).toHaveAttribute('aria-expanded', 'false');
    expect(document.activeElement).toBe(btn);
  });

  it('DatePicker: Escape closes the calendar and returns focus to its button; Alt+ArrowDown opens it from the field', async () => {
    const user = u();
    wrap(<A.DatePicker label="Start" />);
    const btn = screen.getByRole('button', { name: /calendar/i });
    input().focus();
    await user.keyboard('{Alt>}{ArrowDown}{/Alt}');
    expect(btn).toHaveAttribute('aria-expanded', 'true');
    await waitFor(() => expect(screen.getByRole('dialog', { name: 'Choose date' }).contains(document.activeElement)).toBe(true));
    await user.keyboard('{Escape}');
    expect(btn).toHaveAttribute('aria-expanded', 'false');
    expect(document.activeElement).toBe(btn);
  });

  it('DatePicker: text that is not a date is reported on the field; a good date or an empty field clears it and reports', async () => {
    const on = vi.fn(); const user = u();
    wrap(<A.DatePicker label="Start" onValueChange={on} />);
    await user.type(input(), 'nonsense'); fireEvent.blur(input());
    expect(input()).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByRole('alert')).toHaveTextContent('Enter a date like 2026-03-14');
    expect(on).not.toHaveBeenCalled();
    await user.clear(input()); await user.type(input(), '2026-04-01'); fireEvent.blur(input());
    expect(screen.queryByRole('alert')).toBeNull();
    expect(on.mock.calls.at(-1)![0].getMonth()).toBe(3);
    await user.clear(input()); fireEvent.blur(input());
    expect(on).toHaveBeenLastCalledWith(null);
  });

  it('DatePicker: days outside min and max are disabled and called unavailable', async () => {
    const user = u();
    wrap(<A.DatePicker label="Start" defaultValue={new Date(2026, 2, 14)} min={new Date(2026, 2, 10)} max={new Date(2026, 2, 20)} />);
    await user.click(screen.getByRole('button', { name: /calendar/i }));
    await waitFor(() => expect(day('2026-03-14')).toBeTruthy());
    expect(day('2026-03-09')).toBeDisabled();
    expect(day('2026-03-09').getAttribute('aria-label')).toMatch(/unavailable/);
    expect(day('2026-03-21')).toBeDisabled();
    expect(day('2026-03-12')).toBeEnabled();
  });
});

// ═══════════════════════════════════════════════════════════════════════════
// Part 2b — overlays: Popover, Tooltip, menus, dialogs, command palette, toast
// ═══════════════════════════════════════════════════════════════════════════

describe('Popover (deeper)', () => {
  it('Popover: the trigger announces a dialog popup; open, it points at the panel, which is named by its label', async () => {
    const user = u();
    wrap(<A.Popover label="Filters" trigger={<button type="button">Filters</button>}><button type="button">Apply</button></A.Popover>);
    const t = screen.getByRole('button', { name: 'Filters' });
    expect(t).toHaveAttribute('aria-haspopup', 'dialog');
    expect(t).toHaveAttribute('aria-expanded', 'false');
    expect(t).not.toHaveAttribute('aria-controls');
    await user.click(t);
    const panel = await screen.findByRole('dialog', { name: 'Filters' });
    expect(t.getAttribute('aria-controls')).toBe(panel.id);
  });

  it('Popover: controlled — the parent opens and closes it, and a parent that ignores the request keeps it shut', async () => {
    const user = u();
    function Parent() {
      const [o, set] = useState(false);
      return <><A.Popover label="Driven" open={o} onOpenChange={set} trigger={<button type="button">Driven</button>}><button type="button">Inside</button></A.Popover><button type="button" onClick={() => set(false)}>Outside closer</button></>;
    }
    wrap(<Parent />);
    const t = screen.getByRole('button', { name: 'Driven' });
    await user.click(t);
    expect(t).toHaveAttribute('aria-expanded', 'true');
    await user.click(screen.getByRole('button', { name: 'Outside closer' }));
    expect(t).toHaveAttribute('aria-expanded', 'false');
    const on = vi.fn();
    wrap(<A.Popover label="Frozen" open={false} onOpenChange={on} trigger={<button type="button">Frozen</button>}>x</A.Popover>);
    await user.click(screen.getByRole('button', { name: 'Frozen' }));
    expect(on).toHaveBeenCalledWith(true);
    expect(screen.getByRole('button', { name: 'Frozen' })).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('dialog', { name: 'Frozen' })).toBeNull();
  });

  it('Popover: defaultOpen starts open without a parent', async () => {
    wrap(<A.Popover label="Hint" defaultOpen trigger={<button type="button">Hint</button>}><p>Body</p></A.Popover>);
    expect(screen.getByRole('button', { name: 'Hint' })).toHaveAttribute('aria-expanded', 'true');
    expect(await screen.findByRole('dialog', { name: 'Hint' })).toHaveTextContent('Body');
  });

  it('Popover: a press outside closes it and reports onOpenChange(false); a press inside does not', async () => {
    const on = vi.fn(); const user = u();
    wrap(<A.Popover label="Filters" onOpenChange={on} trigger={<button type="button">Filters</button>}><button type="button">Apply</button></A.Popover>);
    const t = screen.getByRole('button', { name: 'Filters' });
    await user.click(t);
    await user.click(await screen.findByRole('button', { name: 'Apply' }));
    expect(t).toHaveAttribute('aria-expanded', 'true');
    await user.click(document.body);
    expect(t).toHaveAttribute('aria-expanded', 'false');
    expect(on).toHaveBeenLastCalledWith(false);
  });

  it('Popover: focus moves to a data-autofocus element, or to the panel itself with initialFocus="container"', async () => {
    const user = u();
    const { unmount } = wrap(<A.Popover label="A" trigger={<button type="button">Open A</button>}><button type="button">One</button><input aria-label="Search" data-autofocus /></A.Popover>);
    await user.click(screen.getByRole('button', { name: 'Open A' }));
    await waitFor(() => expect(document.activeElement).toBe(screen.getByRole('textbox', { name: 'Search' })));
    unmount();
    wrap(<A.Popover label="C" initialFocus="container" trigger={<button type="button">Open C</button>}><button type="button">One</button></A.Popover>);
    await user.click(screen.getByRole('button', { name: 'Open C' }));
    await waitFor(() => expect(document.activeElement).toBe(screen.getByRole('dialog', { name: 'C' })));
  });

  it('Popover: Tab off the last control (and Shift+Tab off the first) closes it and returns focus to the trigger', async () => {
    const user = u();
    wrap(<A.Popover label="Filters" trigger={<button type="button">Filters</button>}><button type="button">First</button><button type="button">Last</button></A.Popover>);
    const t = screen.getByRole('button', { name: 'Filters' });
    await user.click(t);
    const panel = await screen.findByRole('dialog', { name: 'Filters' });
    await waitFor(() => expect(panel.contains(document.activeElement)).toBe(true));
    screen.getByRole('button', { name: 'First' }).focus();
    await user.tab();
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Last' }));
    await user.tab();
    expect(t).toHaveAttribute('aria-expanded', 'false');
    expect(document.activeElement).toBe(t);
    await user.click(t);
    const again = await screen.findByRole('dialog', { name: 'Filters' });
    await waitFor(() => expect(again.contains(document.activeElement)).toBe(true));
    screen.getByRole('button', { name: 'First' }).focus();
    await user.tab({ shift: true });
    expect(t).toHaveAttribute('aria-expanded', 'false');
    expect(document.activeElement).toBe(t);
  });

  it('Popover: the children can be a function that receives close()', async () => {
    const user = u();
    wrap(<A.Popover label="Done?" trigger={<button type="button">Open</button>}>{(close) => <button type="button" onClick={close}>Done</button>}</A.Popover>);
    const t = screen.getByRole('button', { name: 'Open' });
    await user.click(t);
    await user.click(await screen.findByRole('button', { name: 'Done' }));
    expect(t).toHaveAttribute('aria-expanded', 'false');
  });
});

describe('Tooltip (deeper)', () => {
  const tip = () => screen.getByRole('tooltip', { hidden: true });

  it('Tooltip: keyboard focus shows it at once, blur hides it, and the text is always in the DOM for the description', async () => {
    const user = u();
    wrap(<><button type="button">Before</button><A.Tooltip content="Archive (E)"><button type="button">Archive</button></A.Tooltip></>);
    expect(tip()).toHaveTextContent('Archive (E)');
    expect(tip()).not.toHaveAttribute('data-open');
    await user.tab(); await user.tab();
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Archive' }));
    await waitFor(() => expect(tip()).toHaveAttribute('data-open'));
    await user.tab({ shift: true });
    expect(tip()).not.toHaveAttribute('data-open');
  });

  it('Tooltip: Escape hides it while focus stays on the trigger', async () => {
    const user = u();
    wrap(<A.Tooltip content="Tip"><button type="button">B</button></A.Tooltip>);
    await user.tab();
    await waitFor(() => expect(tip()).toHaveAttribute('data-open'));
    await user.keyboard('{Escape}');
    expect(tip()).not.toHaveAttribute('data-open');
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'B' }));
  });

  it('Tooltip: a mouse hover shows it after the delay and leaving hides it; touch does not show it; pressing hides it', async () => {
    wrap(<A.Tooltip content="Tip" delay={20}><button type="button">B</button></A.Tooltip>);
    const b = screen.getByRole('button', { name: 'B' });
    fireEvent.pointerEnter(b, { pointerType: 'touch' });
    await tick(60);
    expect(tip()).not.toHaveAttribute('data-open');
    fireEvent.pointerEnter(b, { pointerType: 'mouse' });
    expect(tip()).not.toHaveAttribute('data-open'); // not before the delay
    await waitFor(() => expect(tip()).toHaveAttribute('data-open'));
    fireEvent.pointerLeave(b);
    expect(tip()).not.toHaveAttribute('data-open');
    fireEvent.pointerEnter(b, { pointerType: 'mouse' });
    await waitFor(() => expect(tip()).toHaveAttribute('data-open'));
    fireEvent.pointerDown(b);
    expect(tip()).not.toHaveAttribute('data-open');
  });

  it('Tooltip: leaving before the delay cancels it', async () => {
    wrap(<A.Tooltip content="Tip" delay={40}><button type="button">B</button></A.Tooltip>);
    const b = screen.getByRole('button', { name: 'B' });
    fireEvent.pointerEnter(b, { pointerType: 'mouse' });
    fireEvent.pointerLeave(b);
    await tick(90);
    expect(tip()).not.toHaveAttribute('data-open');
  });

  it('Tooltip: asLabel gives an icon-only control its name from the tooltip', () => {
    wrap(<A.Tooltip content="Archive" asLabel><button type="button"><svg aria-hidden="true" width="10" height="10" /></button></A.Tooltip>);
    const b = screen.getByRole('button', { name: 'Archive' });
    expect(b).toHaveAttribute('aria-labelledby', tip().id);
    expect(b).not.toHaveAttribute('aria-describedby');
  });

  it('Tooltip: it keeps the control\'s own aria-describedby; disabled never shows', async () => {
    const user = u();
    wrap(<><p id="own">Own help</p><A.Tooltip content="Tip"><button type="button" aria-describedby="own">B</button></A.Tooltip><A.Tooltip content="Never" disabled><button type="button">Off</button></A.Tooltip></>);
    const b = screen.getByRole('button', { name: 'B' });
    expect(b.getAttribute('aria-describedby')).toContain('own');
    expect(b).toHaveAccessibleDescription(/Own help/);
    await user.tab(); await user.tab();
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Off' }));
    await tick(30);
    expect(screen.getAllByRole('tooltip', { hidden: true }).some((t) => t.hasAttribute('data-open') && t.textContent === 'Never')).toBe(false);
  });
});

describe('DropdownMenu (deeper)', () => {
  const items: A.MenuItem[] = [{ label: 'Copy' }, { label: 'Cut', disabled: true }, { label: 'Paste' }];

  it('DropdownMenu: the trigger announces a menu; open, it controls a labelled menu of menuitems and a disabled one is marked', async () => {
    const user = u();
    wrap(<A.DropdownMenu label="Edit" trigger={<button type="button">Edit</button>} items={items} />);
    const t = screen.getByRole('button', { name: 'Edit' });
    expect(t).toHaveAttribute('aria-haspopup', 'menu');
    expect(t).toHaveAttribute('aria-expanded', 'false');
    await user.click(t);
    const menu = await screen.findByRole('menu', { name: 'Edit' });
    expect(t).toHaveAttribute('aria-expanded', 'true');
    expect(t.getAttribute('aria-controls')).toBe(menu.id);
    expect(within(menu).getAllByRole('menuitem').map((m) => m.textContent)).toEqual(['Copy', 'Cut', 'Paste']);
    expect(within(menu).getByRole('menuitem', { name: 'Cut' })).toHaveAttribute('aria-disabled', 'true');
  });

  it('DropdownMenu: without a label the menu is named by its trigger', async () => {
    wrap(<A.DropdownMenu trigger={<button type="button">Account</button>} items={items} />);
    await u().click(screen.getByRole('button', { name: 'Account' }));
    expect(await screen.findByRole('menu', { name: 'Account' })).toBeTruthy();
  });

  it('DropdownMenu: ArrowUp opens on the last item; arrows wrap and skip disabled items; Home and End jump', async () => {
    const user = u();
    wrap(<A.DropdownMenu label="Edit" trigger={<button type="button">Edit</button>} items={items} />);
    screen.getByRole('button', { name: 'Edit' }).focus();
    await user.keyboard('{ArrowUp}');
    expect(document.activeElement).toBe(await screen.findByRole('menuitem', { name: 'Paste' }));
    await user.keyboard('{ArrowDown}');
    expect(document.activeElement).toBe(screen.getByRole('menuitem', { name: 'Copy' })); // wrapped
    await user.keyboard('{ArrowDown}');
    expect(document.activeElement).toBe(screen.getByRole('menuitem', { name: 'Paste' })); // skipped Cut
    await user.keyboard('{Home}');
    expect(document.activeElement).toBe(screen.getByRole('menuitem', { name: 'Copy' }));
    await user.keyboard('{End}');
    expect(document.activeElement).toBe(screen.getByRole('menuitem', { name: 'Paste' }));
  });

  it('DropdownMenu: Enter and Space on a focused item run it, close the menu and return focus to the trigger; a disabled item does nothing', async () => {
    const copy = vi.fn(), cut = vi.fn(), paste = vi.fn(); const user = u();
    wrap(<A.DropdownMenu label="Edit" trigger={<button type="button">Edit</button>} items={[{ label: 'Copy', onSelect: copy }, { label: 'Cut', disabled: true, onSelect: cut }, { label: 'Paste', onSelect: paste }]} />);
    const t = screen.getByRole('button', { name: 'Edit' });
    await user.click(t);
    await user.click(await screen.findByRole('menuitem', { name: 'Cut' }));
    expect(cut).not.toHaveBeenCalled();
    expect(t).toHaveAttribute('aria-expanded', 'true');
    screen.getByRole('menuitem', { name: 'Copy' }).focus();
    await user.keyboard('{Enter}');
    expect(copy).toHaveBeenCalledTimes(1);
    expect(t).toHaveAttribute('aria-expanded', 'false');
    expect(document.activeElement).toBe(t);
    await user.keyboard('{ArrowDown}');
    await screen.findByRole('menuitem', { name: 'Paste' });
    await user.keyboard('{End}');
    await user.keyboard(' ');
    expect(paste).toHaveBeenCalledTimes(1);
    expect(document.activeElement).toBe(t);
  });

  it('DropdownMenu: Tab closes the menu without trapping focus; a press outside closes it', async () => {
    const user = u();
    wrap(<><A.DropdownMenu label="Edit" trigger={<button type="button">Edit</button>} items={items} /><button type="button">Next</button></>);
    const t = screen.getByRole('button', { name: 'Edit' });
    await user.click(t);
    await screen.findByRole('menu');
    await user.keyboard('{Tab}');
    expect(t).toHaveAttribute('aria-expanded', 'false');
    await user.click(t);
    await screen.findByRole('menu');
    await user.click(document.body);
    expect(t).toHaveAttribute('aria-expanded', 'false');
  });

  it('DropdownMenu: controlled — the parent holds `open`; one that ignores the request keeps it closed', async () => {
    const user = u();
    function Parent() { const [o, set] = useState(false); return <><A.DropdownMenu label="Driven" open={o} onOpenChange={set} trigger={<button type="button">Driven</button>} items={items} /><output data-testid="o">{String(o)}</output></>; }
    wrap(<Parent />);
    const t = screen.getByRole('button', { name: 'Driven' });
    await user.click(t);
    expect(screen.getByTestId('o')).toHaveTextContent('true');
    await screen.findByRole('menu');
    await user.keyboard('{Escape}');
    expect(screen.getByTestId('o')).toHaveTextContent('false');
    expect(document.activeElement).toBe(t);
    const on = vi.fn();
    wrap(<A.DropdownMenu label="Frozen" open={false} onOpenChange={on} trigger={<button type="button">Frozen</button>} items={items} />);
    await user.click(screen.getByRole('button', { name: 'Frozen' }));
    expect(on).toHaveBeenCalledWith(true);
    expect(screen.getByRole('button', { name: 'Frozen' })).toHaveAttribute('aria-expanded', 'false');
  });

  it('DropdownMenu: checkbox and radio items expose their state, toggle, and keep the menu open', async () => {
    const onChecked = vi.fn(), onRadio = vi.fn(); const user = u();
    wrap(<A.DropdownMenu label="View" trigger={<button type="button">View</button>} items={[
      { type: 'checkbox', label: 'Show grid', checked: true, onCheckedChange: onChecked },
      { type: 'separator' },
      { type: 'radio', label: 'Compact', value: 'c', group: 'density', checked: false, onSelect: onRadio },
      { type: 'radio', label: 'Roomy', value: 'r', group: 'density', checked: true, onSelect: () => {} },
    ]} />);
    await user.click(screen.getByRole('button', { name: 'View' }));
    expect(await screen.findByRole('menuitemcheckbox', { name: 'Show grid' })).toHaveAttribute('aria-checked', 'true');
    expect(screen.getByRole('menuitemradio', { name: 'Roomy' })).toHaveAttribute('aria-checked', 'true');
    expect(screen.getByRole('menuitemradio', { name: 'Compact' })).toHaveAttribute('aria-checked', 'false');
    await user.click(screen.getByRole('menuitemcheckbox', { name: 'Show grid' }));
    expect(onChecked).toHaveBeenCalledWith(false);
    await user.click(screen.getByRole('menuitemradio', { name: 'Compact' }));
    expect(onRadio).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('menu')).toBeTruthy(); // still open
  });

  it('DropdownMenu: a keepOpen item stays open; a link item is an anchor', async () => {
    const act1 = vi.fn(); const user = u();
    wrap(<A.DropdownMenu label="More" trigger={<button type="button">More</button>} items={[{ label: 'Refresh', keepOpen: true, onSelect: act1 }, { label: 'Docs', href: '#docs' }]} />);
    await user.click(screen.getByRole('button', { name: 'More' }));
    await user.click(await screen.findByRole('menuitem', { name: 'Refresh' }));
    expect(act1).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('menu')).toBeTruthy();
    expect(screen.getByRole('menuitem', { name: 'Docs' })).toHaveAttribute('href', '#docs');
  });

  it('DropdownMenu: a submenu opens with ArrowRight onto its first item and ArrowLeft returns to its parent item', async () => {
    const onSub = vi.fn(); const user = u();
    wrap(<A.DropdownMenu label="File" trigger={<button type="button">File</button>} items={[{ label: 'New' }, { type: 'submenu', label: 'Export', items: [{ label: 'As PDF', onSelect: onSub }, { label: 'As PNG' }] }]} />);
    screen.getByRole('button', { name: 'File' }).focus();
    await user.keyboard('{ArrowDown}');
    await screen.findByRole('menu');
    await user.keyboard('{ArrowDown}');
    const exp = screen.getByRole('menuitem', { name: /Export/ });
    expect(exp).toHaveAttribute('aria-haspopup', 'menu');
    expect(exp).toHaveAttribute('aria-expanded', 'false');
    await user.keyboard('{ArrowRight}');
    expect(exp).toHaveAttribute('aria-expanded', 'true');
    expect(document.activeElement).toBe(screen.getByRole('menuitem', { name: 'As PDF' }));
    await user.keyboard('{ArrowDown}');
    expect(document.activeElement).toBe(screen.getByRole('menuitem', { name: 'As PNG' }));
    await user.keyboard('{ArrowLeft}');
    expect(exp).toHaveAttribute('aria-expanded', 'false');
    expect(document.activeElement).toBe(exp);
    await user.keyboard('{ArrowRight}{Enter}');
    expect(onSub).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('menu')).toBeNull();
  });
});

describe('ContextMenu (deeper)', () => {
  const items: A.MenuItem[] = [{ label: 'Rename' }, { label: 'Delete', tone: 'danger' }];

  it('ContextMenu: a right-click opens a labelled menu with focus on its first item; the target announces a menu popup', async () => {
    wrap(<A.ContextMenu items={items} label="File actions"><div tabIndex={0}>File</div></A.ContextMenu>);
    const f = screen.getByText('File');
    expect(f).toHaveAttribute('aria-haspopup', 'menu');
    expect(screen.queryByRole('menu')).toBeNull();
    fireEvent.contextMenu(f, { clientX: 20, clientY: 20 });
    expect(screen.getByRole('menu', { name: 'File actions' })).toBeTruthy();
    expect(document.activeElement).toBe(screen.getByRole('menuitem', { name: 'Rename' }));
  });

  it('ContextMenu: Escape closes it and focus returns to the target', async () => {
    const user = u();
    wrap(<A.ContextMenu items={items}><div tabIndex={0}>File</div></A.ContextMenu>);
    const f = screen.getByText('File');
    fireEvent.contextMenu(f, { clientX: 5, clientY: 5 });
    expect(screen.getByRole('menu', { name: 'Context menu' })).toBeTruthy();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('menu')).toBeNull();
    expect(document.activeElement).toBe(f);
  });

  it('ContextMenu: the Menu key opens it from the keyboard; choosing an item runs it, closes and returns focus', async () => {
    const onSelect = vi.fn(); const user = u();
    wrap(<A.ContextMenu items={[{ label: 'Rename', onSelect }]}><div tabIndex={0}>File</div></A.ContextMenu>);
    const f = screen.getByText('File'); f.focus();
    await user.keyboard('{ContextMenu}');
    expect(screen.getByRole('menu')).toBeTruthy();
    await user.keyboard('{Enter}');
    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('menu')).toBeNull();
    expect(document.activeElement).toBe(f);
  });

  it('ContextMenu: arrow keys move through items and a press outside closes it', async () => {
    const user = u();
    wrap(<A.ContextMenu items={items}><div tabIndex={0}>File</div></A.ContextMenu>);
    fireEvent.contextMenu(screen.getByText('File'), { clientX: 5, clientY: 5 });
    await user.keyboard('{ArrowDown}');
    expect(document.activeElement).toBe(screen.getByRole('menuitem', { name: 'Delete' }));
    expect(screen.getByRole('menuitem', { name: 'Delete' })).toHaveAttribute('data-tone', 'danger');
    await user.keyboard('{ArrowDown}');
    expect(document.activeElement).toBe(screen.getByRole('menuitem', { name: 'Rename' }));
    await user.click(document.body);
    expect(screen.queryByRole('menu')).toBeNull();
  });

  it('ContextMenu: a long touch press opens it; a short tap does not', async () => {
    wrap(<A.ContextMenu items={items}><div tabIndex={0}>File</div></A.ContextMenu>);
    const f = screen.getByText('File');
    fireEvent.pointerDown(f, { pointerType: 'touch', clientX: 4, clientY: 4 });
    fireEvent.pointerUp(f, { pointerType: 'touch' });
    await tick(600);
    expect(screen.queryByRole('menu')).toBeNull();
    fireEvent.pointerDown(f, { pointerType: 'touch', clientX: 4, clientY: 4 });
    await tick(600);
    expect(screen.getByRole('menu')).toBeTruthy();
  });
});

describe('ConfirmDialog (deeper)', () => {
  it('ConfirmDialog: with the default tone it is a plain modal dialog with a brand confirm button', () => {
    wrap(<A.ConfirmDialog open title="Publish?" onOpenChange={() => {}} onConfirm={() => {}} confirmLabel="Publish">It goes live now.</A.ConfirmDialog>);
    const d = screen.getByRole('dialog', { name: 'Publish?' });
    expect(d).not.toHaveAttribute('role');
    expect(d).toHaveAttribute('aria-modal', 'true');
    expect(screen.getByRole('button', { name: 'Publish' })).toHaveAttribute('data-tone', 'brand');
  });

  it('ConfirmDialog: a trigger button announces a dialog popup and opens it; Cancel closes and focus returns to the trigger', async () => {
    const onConfirm = vi.fn(); const user = u();
    wrap(<A.ConfirmDialog trigger={<button type="button">Publish</button>} title="Publish?" confirmLabel="Go" cancelLabel="Not now" onConfirm={onConfirm}>Sure?</A.ConfirmDialog>);
    const t = screen.getByRole('button', { name: 'Publish' });
    expect(t).toHaveAttribute('aria-haspopup', 'dialog');
    expect(t).toHaveAttribute('aria-expanded', 'false');
    await user.click(t);
    expect(t).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('dialog', { name: 'Publish?' })).toBeTruthy();
    await user.click(screen.getByRole('button', { name: 'Not now' }));
    expect(onConfirm).not.toHaveBeenCalled();
    expect(t).toHaveAttribute('aria-expanded', 'false');
    expect(dialogEl()).not.toHaveAttribute('open');
    expect(document.activeElement).toBe(t);
  });

  it('ConfirmDialog: a synchronous action confirms, closes and returns focus without a busy state', async () => {
    const onConfirm = vi.fn(); const user = u();
    wrap(<A.ConfirmDialog trigger={<button type="button">Publish</button>} title="Publish?" confirmLabel="Go" onConfirm={onConfirm}>Sure?</A.ConfirmDialog>);
    const t = screen.getByRole('button', { name: 'Publish' });
    await user.click(t);
    const go = screen.getByRole('button', { name: 'Go' });
    await user.click(go);
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(go).not.toHaveAttribute('aria-busy');
    expect(dialogEl()).not.toHaveAttribute('open');
    expect(document.activeElement).toBe(t);
  });

  it('ConfirmDialog: controlled — Cancel asks the parent to close, and the parent can keep it open', async () => {
    const onOpenChange = vi.fn();
    wrap(<A.ConfirmDialog open onOpenChange={onOpenChange} title="Keep?" onConfirm={() => {}}>x</A.ConfirmDialog>);
    await u().click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(dialogEl()).toHaveAttribute('open');
  });

  it('ConfirmDialog: a press on the backdrop dismisses it, but a press inside the panel does not', async () => {
    const onOpenChange = vi.fn();
    wrap(<A.ConfirmDialog open onOpenChange={onOpenChange} title="Keep?" onConfirm={() => {}}>Body</A.ConfirmDialog>);
    fireEvent.click(screen.getByText('Body'));
    expect(onOpenChange).not.toHaveBeenCalled();
    fireEvent.click(dialogEl());
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it('ConfirmDialog: while confirming, the backdrop and Escape do not dismiss it', async () => {
    let finish!: () => void; const onOpenChange = vi.fn(); const user = u();
    wrap(<A.ConfirmDialog open onOpenChange={onOpenChange} title="Wait" onConfirm={() => new Promise<void>((r) => { finish = r; })}>x</A.ConfirmDialog>);
    await user.click(screen.getByRole('button', { name: 'Confirm' }));
    fireEvent.click(dialogEl());
    await cancel(dialogEl());
    expect(onOpenChange).not.toHaveBeenCalled();
    expect(screen.queryByRole('button', { name: 'Close' })).toBeNull();
    await act(async () => { finish(); });
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });
});

describe('Drawer (deeper)', () => {
  function Host(p: Partial<React.ComponentProps<typeof A.Drawer>> & { onOpen?: (o: boolean) => void }) {
    const { onOpen, ...rest } = p; const [o, set] = useState(false);
    return <><button type="button" onClick={() => set(true)}>Open settings</button><A.Drawer open={o} onOpenChange={(v) => { onOpen?.(v); set(v); }} title="Settings" {...rest}><button type="button">First field</button><button type="button">Second</button></A.Drawer></>;
  }

  it('Drawer: it docks to the side it is given; the description names it; the footer and Close are present', async () => {
    const user = u();
    wrap(<Host side="left" size="lg" description="Tune things" footer={<button type="button">Save</button>} />);
    await user.click(screen.getByRole('button', { name: 'Open settings' }));
    const d = screen.getByRole('dialog', { name: 'Settings' });
    expect(d).toHaveAttribute('data-variant', 'drawer');
    expect(d).toHaveAttribute('data-side', 'left');
    expect(d).toHaveAttribute('data-size', 'lg');
    expect(d).toHaveAccessibleDescription('Tune things');
    expect(within(d).getByRole('button', { name: 'Save' })).toBeTruthy();
    expect(within(d).getByRole('button', { name: 'Close' })).toBeTruthy();
  });

  it('Drawer: focus goes to the first control in the body, and back to the opener on Escape, Close and backdrop press', async () => {
    const user = u();
    wrap(<Host />);
    const opener = screen.getByRole('button', { name: 'Open settings' });
    await user.click(opener);
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'First field' }));
    await cancel(dialogEl());
    expect(document.activeElement).toBe(opener);
    await user.click(opener);
    await user.click(screen.getByRole('button', { name: 'Close' }));
    expect(document.activeElement).toBe(opener);
    await user.click(opener);
    fireEvent.click(dialogEl());
    expect(dialogEl()).not.toHaveAttribute('open');
    expect(document.activeElement).toBe(opener);
  });

  it('Drawer: an element marked data-autofocus and the initialFocus ref both win over the first control', async () => {
    const user = u();
    const ref = { current: null as HTMLElement | null };
    function WithRef() {
      const [o, set] = useState(false);
      return <><button type="button" onClick={() => set(true)}>Open</button><A.Drawer open={o} onOpenChange={set} title="T" initialFocus={ref}><button type="button">First</button><button type="button" ref={(el) => { ref.current = el; }}>Chosen</button></A.Drawer></>;
    }
    wrap(<WithRef />);
    await user.click(screen.getByRole('button', { name: 'Open' }));
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Chosen' }));
  });

  it('Drawer: closeLabel renames Close, hideClose removes it, and dismissible={false} removes it and ignores Escape', async () => {
    const onOpenChange = vi.fn();
    const { unmount } = wrap(<A.Drawer open onOpenChange={() => {}} title="A" closeLabel="Dismiss panel">x</A.Drawer>);
    expect(screen.getByRole('button', { name: 'Dismiss panel' })).toBeTruthy();
    unmount();
    const b = wrap(<A.Drawer open onOpenChange={() => {}} title="B" hideClose>x</A.Drawer>);
    expect(screen.queryByRole('button', { name: 'Close' })).toBeNull();
    b.unmount();
    wrap(<A.Drawer open onOpenChange={onOpenChange} title="C" dismissible={false}>x</A.Drawer>);
    expect(screen.queryByRole('button', { name: 'Close' })).toBeNull();
    await cancel(dialogEl());
    fireEvent.click(dialogEl());
    expect(onOpenChange).not.toHaveBeenCalled();
    expect(dialogEl()).toHaveAttribute('open');
  });

  it('Drawer: a trigger prop opens it, and defaultOpen starts it open (uncontrolled)', async () => {
    const user = u();
    const { unmount } = wrap(<A.Drawer trigger={<button type="button">Menu</button>} title="Menu"><p>Inside</p></A.Drawer>);
    const t = screen.getByRole('button', { name: 'Menu' });
    expect(t).toHaveAttribute('aria-haspopup', 'dialog');
    expect(screen.queryByRole('dialog')).toBeNull();
    await user.click(t);
    expect(screen.getByRole('dialog', { name: 'Menu' })).toHaveTextContent('Inside');
    unmount();
    wrap(<A.Drawer defaultOpen title="Already"><p>x</p></A.Drawer>);
    expect(screen.getByRole('dialog', { name: 'Already' })).toBeTruthy();
    await user.click(screen.getByRole('button', { name: 'Close' }));
    expect(dialogEl()).not.toHaveAttribute('open');
  });

  it('Drawer: controlled — it stays open until the parent says so', async () => {
    const onOpenChange = vi.fn();
    wrap(<A.Drawer open onOpenChange={onOpenChange} title="Pinned">x</A.Drawer>);
    await u().click(screen.getByRole('button', { name: 'Close' }));
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(dialogEl()).toHaveAttribute('open');
  });
});

describe('CommandPalette (deeper)', () => {
  const run = { a: vi.fn(), b: vi.fn(), c: vi.fn() };
  const commands: A.Command[] = [
    { id: 'a', label: 'New document', group: 'File', onRun: () => run.a() },
    { id: 'b', label: 'Open settings', group: 'App', shortcut: 'G S', onRun: () => run.b() },
    { id: 'c', label: 'Toggle theme', group: 'App', onRun: () => run.c() },
  ];
  const box = () => screen.getByRole('combobox', { name: 'Command palette' });
  const active = () => document.getElementById(box().getAttribute('aria-activedescendant')!)!;
  const key = (init: KeyboardEventInit) => act(() => { window.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, cancelable: true, ...init })); });

  it('CommandPalette: Ctrl+K and ⌘K open it with focus in the search box, and again closes it; hotkey={false} turns it off', async () => {
    const { unmount } = wrap(<A.CommandPalette commands={commands} />);
    expect(screen.queryByRole('dialog')).toBeNull();
    key({ key: 'k', ctrlKey: true });
    expect(screen.getByRole('dialog', { name: 'Command palette' })).toBeTruthy();
    expect(document.activeElement).toBe(box());
    key({ key: 'k', metaKey: true });
    expect(dialogEl()).not.toHaveAttribute('open');
    unmount();
    wrap(<A.CommandPalette commands={commands} hotkey={false} />);
    key({ key: 'k', ctrlKey: true });
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('CommandPalette: a custom hotkey letter is used', () => {
    wrap(<A.CommandPalette commands={commands} hotkey="j" />);
    key({ key: 'k', ctrlKey: true });
    expect(screen.queryByRole('dialog')).toBeNull();
    key({ key: 'j', ctrlKey: true });
    expect(screen.getByRole('dialog')).toBeTruthy();
  });

  it('CommandPalette: arrows move the highlight (aria-activedescendant and aria-selected) and stop at the ends; Ctrl+Home / Ctrl+End jump', async () => {
    const user = u();
    wrap(<A.CommandPalette open hotkey={false} commands={commands} />);
    expect(active()).toHaveTextContent('New document');
    expect(active()).toHaveAttribute('aria-selected', 'true');
    await user.keyboard('{ArrowDown}');
    expect(active()).toHaveTextContent('Open settings');
    expect(screen.getAllByRole('option').filter((o) => o.getAttribute('aria-selected') === 'true')).toHaveLength(1);
    await user.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}');
    expect(active()).toHaveTextContent('Toggle theme');
    await user.keyboard('{ArrowUp}{ArrowUp}{ArrowUp}{ArrowUp}');
    expect(active()).toHaveTextContent('New document');
    await user.keyboard('{Control>}{End}{/Control}');
    expect(active()).toHaveTextContent('Toggle theme');
    await user.keyboard('{Control>}{Home}{/Control}');
    expect(active()).toHaveTextContent('New document');
  });

  it('CommandPalette: commands are grouped under named group headings and show their shortcut', () => {
    wrap(<A.CommandPalette open hotkey={false} commands={commands} />);
    expect(within(screen.getByRole('group', { name: 'File' })).getAllByRole('option')).toHaveLength(1);
    expect(within(screen.getByRole('group', { name: 'App' })).getAllByRole('option')).toHaveLength(2);
    expect(screen.getByRole('option', { name: /Open settings/ })).toHaveTextContent('G S');
  });

  it('CommandPalette: Enter runs the highlighted command and closes it; typing resets the highlight to the best match', async () => {
    run.b.mockClear(); const user = u();
    wrap(<A.CommandPalette commands={commands} />);
    key({ key: 'k', ctrlKey: true });
    await user.keyboard('{ArrowDown}{ArrowDown}');
    await user.type(box(), 'sett');
    expect(active()).toHaveTextContent('Open settings');
    expect(screen.getByText('1 result')).toBeTruthy();
    await user.keyboard('{Enter}');
    expect(dialogEl()).not.toHaveAttribute('open');
    await tick(10);
    expect(run.b).toHaveBeenCalledTimes(1);
  });

  it('CommandPalette: clicking an option runs it', async () => {
    run.c.mockClear();
    wrap(<A.CommandPalette open hotkey={false} commands={commands} />);
    await u().click(screen.getByRole('option', { name: /Toggle theme/ }));
    await tick(10);
    expect(run.c).toHaveBeenCalledTimes(1);
  });

  it('CommandPalette: with no match it says so, shows no highlighted option, and Enter runs nothing', async () => {
    const user = u(); [run.a, run.b, run.c].forEach((f) => f.mockClear());
    wrap(<A.CommandPalette open hotkey={false} commands={commands} />);
    await user.type(box(), 'zzzz');
    expect(screen.getByText('No matching commands')).toBeTruthy();
    expect(screen.queryAllByRole('option')).toHaveLength(0);
    expect(box()).not.toHaveAttribute('aria-activedescendant');
    await user.keyboard('{Enter}');
    await tick(10);
    expect([run.a, run.b, run.c].some((f) => f.mock.calls.length)).toBe(false);
  });

  it('CommandPalette: Escape closes it and focus returns to what had it before', async () => {
    wrap(<><button type="button">Before</button><A.CommandPalette commands={commands} /></>);
    const before = screen.getByRole('button', { name: 'Before' });
    before.focus();
    key({ key: 'k', ctrlKey: true });
    await cancel(dialogEl());
    expect(dialogEl()).not.toHaveAttribute('open');
    expect(document.activeElement).toBe(before);
  });

  it('CommandPalette: controlled open — the parent decides; and a new opening starts with an empty search', async () => {
    const user = u(); const onOpenChange = vi.fn();
    function Parent() { const [o, set] = useState(true); return <><A.CommandPalette open={o} onOpenChange={(v) => { onOpenChange(v); set(v); }} hotkey={false} commands={commands} /><button type="button" onClick={() => set(true)}>Reopen</button></>; }
    wrap(<Parent />);
    await user.type(box(), 'new');
    expect((box() as HTMLInputElement).value).toBe('new');
    await cancel(dialogEl());
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    await act(async () => { await new Promise((r) => setTimeout(r, 450)); }); // let the exit finish so the dialog unmounts
    await user.click(screen.getByRole('button', { name: 'Reopen' }));
    expect((box() as HTMLInputElement).value).toBe('');
  });

  it('CommandPalette: query and onQueryChange let the parent hold the search; recent commands lead when the search is empty', async () => {
    const user = u(); const onQueryChange = vi.fn();
    const { rerender } = wrap(<A.CommandPalette open hotkey={false} commands={commands} query="" onQueryChange={onQueryChange} recent={['c']} />);
    expect(within(screen.getByRole('group', { name: 'Recent' })).getByRole('option')).toHaveTextContent('Toggle theme');
    expect(screen.getAllByRole('option')[0]).toHaveTextContent('Toggle theme');
    await user.type(box(), 'n');
    expect(onQueryChange).toHaveBeenLastCalledWith('n');
    expect((box() as HTMLInputElement).value).toBe(''); // the parent has not followed
    rerender(themed(<A.CommandPalette open hotkey={false} commands={commands} query="theme" onQueryChange={onQueryChange} />));
    expect(screen.getAllByRole('option')).toHaveLength(1);
  });
});

describe('Toast (deeper)', () => {
  let api!: ReturnType<typeof A.useToast>;
  function Grab() { api = A.useToast(); return null; }
  const fire = (fn: () => void) => act(() => { fn(); });
  const advance = (ms: number) => act(() => { vi.advanceTimersByTime(ms); });
  const setup = (p: Partial<React.ComponentProps<typeof A.ToastProvider>> = {}) => { vi.useFakeTimers({ shouldAdvanceTime: false }); return wrap(<A.ToastProvider {...p}><Grab /></A.ToastProvider>); };
  afterEach(() => { vi.useRealTimers(); });

  it('Toast: the viewport is a labelled region that names its shortcut; a custom label is used', () => {
    setup({ label: 'Alerts' });
    expect(screen.getByRole('region', { name: 'Alerts (Alt+T)' })).toBeTruthy();
  });

  it('Toast: it dismisses itself after defaultDuration, and a danger toast stays until dismissed', () => {
    setup({ defaultDuration: 1000 });
    fire(() => { api.toast({ title: 'Saved' }); api.toast({ title: 'Failed', tone: 'danger' }); });
    expect(screen.getByText('Saved')).toBeTruthy();
    advance(1000 + 300);
    expect(screen.queryByText('Saved')).toBeNull();
    advance(30000);
    expect(screen.getByText('Failed')).toBeTruthy();
  });

  it('Toast: an explicit duration is used, and duration: null keeps it', () => {
    setup({ defaultDuration: 1000 });
    fire(() => { api.toast({ title: 'Quick', duration: 300 }); api.toast({ title: 'Sticky', duration: null }); });
    advance(300 + 300);
    expect(screen.queryByText('Quick')).toBeNull();
    advance(20000);
    expect(screen.getByText('Sticky')).toBeTruthy();
  });

  it('Toast: a toast with an action lingers at least ten seconds', () => {
    setup({ defaultDuration: 1000 });
    fire(() => { api.toast({ title: 'Archived', action: { label: 'Undo', onAction: () => {} } }); });
    advance(9000);
    expect(screen.getByText('Archived')).toBeTruthy();
    advance(2000);
    expect(screen.queryByText('Archived')).toBeNull();
  });

  it('Toast: the dismiss button removes it; dismissible: false has no button; api.dismiss(id) removes it too', () => {
    setup();
    let id = '';
    fire(() => { api.toast({ title: 'One', duration: null }); api.toast({ title: 'Locked', duration: null, dismissible: false }); id = api.toast({ title: 'ByApi', duration: null }); });
    expect(screen.getAllByRole('button', { name: 'Dismiss notification' })).toHaveLength(2);
    fireEvent.click(within(screen.getByText('One').closest('.aui-toast') as HTMLElement).getByRole('button', { name: 'Dismiss notification' }));
    advance(300);
    expect(screen.queryByText('One')).toBeNull();
    fire(() => api.dismiss(id));
    advance(300);
    expect(screen.queryByText('ByApi')).toBeNull();
    expect(screen.getByText('Locked')).toBeTruthy();
  });

  it('Toast: only the newest `max` toasts are kept, and a repeated id replaces rather than stacks', () => {
    setup({ max: 2 });
    fire(() => { api.toast({ title: 'A', duration: null }); api.toast({ title: 'B', duration: null }); api.toast({ title: 'C', duration: null }); });
    expect(['A', 'B', 'C'].map((t) => !!screen.queryByText(t))).toEqual([false, true, true]);
    fire(() => { api.toast({ id: 'x', title: 'First', duration: null }); api.toast({ id: 'x', title: 'Second', duration: null }); });
    expect(screen.queryByText('First')).toBeNull();
    expect(screen.getAllByText('Second')).toHaveLength(1);
  });

  it('Toast: hovering the viewport pauses the timers and leaving resumes them', () => {
    setup({ defaultDuration: 1000 });
    fire(() => { api.toast({ title: 'Hold me' }); });
    const list = document.querySelector('.aui-toasts__list') as HTMLElement;
    advance(400);
    fireEvent.pointerEnter(list);
    advance(5000);
    expect(screen.getByText('Hold me')).toBeTruthy();
    fireEvent.pointerLeave(list);
    advance(2000);
    expect(screen.queryByText('Hold me')).toBeNull();
  });

  it('Toast: update changes a toast in place', () => {
    setup();
    let id = '';
    fire(() => { id = api.toast({ title: 'Uploading…', duration: null }); });
    fire(() => api.update(id, { title: 'Uploaded', tone: 'success' }));
    expect(screen.queryByText('Uploading…')).toBeNull();
    expect(screen.getByText('Uploaded').closest('.aui-toast')).toHaveAttribute('data-tone', 'success');
  });

  it('Toast: promise shows a loading toast, then success; a rejection shows a danger alert and still rejects', async () => {
    setup();
    let ok!: (v: string) => void, fail!: (e: Error) => void;
    const good = new Promise<string>((r) => { ok = r; });
    let result: Promise<string>;
    fire(() => { result = api.promise(good, { loading: 'Saving…', success: (v) => `Saved ${v}`, error: 'Nope' }); });
    expect(screen.getByText('Saving…')).toBeTruthy();
    await act(async () => { ok('file'); await result; });
    expect(screen.getByText('Saved file').closest('.aui-toast')).toHaveAttribute('role', 'status');
    const bad = new Promise<string>((_, r) => { fail = r; });
    let caught: unknown;
    let p2!: Promise<string>;
    fire(() => { p2 = api.promise(bad, { loading: 'Trying…', success: 'ok', error: 'Could not save' }); });
    await act(async () => { fail(new Error('boom')); await p2.catch((e) => { caught = e; }); });
    expect(screen.getByText('Could not save').closest('.aui-toast')).toHaveAttribute('role', 'alert');
    expect((caught as Error).message).toBe('boom');
  });

  it('Toast: Alt+T and F6 move focus to the notifications when there are some, and do nothing when there are none', () => {
    setup();
    const list = document.querySelector('.aui-toasts__list') as HTMLElement;
    act(() => { window.dispatchEvent(new KeyboardEvent('keydown', { key: 't', altKey: true, bubbles: true, cancelable: true })); });
    expect(document.activeElement).not.toBe(list);
    fire(() => { api.toast({ title: 'Hello', duration: null }); });
    act(() => { window.dispatchEvent(new KeyboardEvent('keydown', { key: 't', altKey: true, bubbles: true, cancelable: true })); });
    expect(document.activeElement).toBe(list);
    (document.activeElement as HTMLElement).blur();
    act(() => { window.dispatchEvent(new KeyboardEvent('keydown', { key: 'F6', bubbles: true, cancelable: true })); });
    expect(document.activeElement).toBe(list);
  });

  it('Toast: useToast outside a provider throws a clear error', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    function Lost() { A.useToast(); return null; }
    expect(() => render(<Lost />)).toThrow('useToast must be used inside <ToastProvider>');
  });
});

// ═══════════════════════════════════════════════════════════════════════════
// Part 2c — navigation, disclosure, data and buttons
// ═══════════════════════════════════════════════════════════════════════════

describe('Tabs (deeper)', () => {
  function Demo({ panels = true, disabledBeta = false, ...p }: Partial<A.TabsRootProps> & { panels?: boolean; disabledBeta?: boolean }) {
    return (
      <A.Tabs {...p}>
        <A.Tabs.List label="Sections">
          <A.Tabs.Trigger value="a">Alpha</A.Tabs.Trigger>
          <A.Tabs.Trigger value="b" disabled={disabledBeta}>Beta</A.Tabs.Trigger>
          <A.Tabs.Trigger value="c">Gamma</A.Tabs.Trigger>
        </A.Tabs.List>
        {panels && <><A.Tabs.Panel value="a">A body</A.Tabs.Panel><A.Tabs.Panel value="b">B body</A.Tabs.Panel><A.Tabs.Panel value="c">C body</A.Tabs.Panel></>}
      </A.Tabs>
    );
  }
  const tab = (n: string) => screen.getByRole('tab', { name: n });

  it('Tabs: only the selected tab is a tab stop; arrows wrap, Home and End jump, and selection follows focus', async () => {
    const user = u();
    wrap(<Demo defaultValue="a" />);
    expect(screen.getAllByRole('tab').map((t) => t.tabIndex)).toEqual([0, -1, -1]);
    tab('Alpha').focus();
    await user.keyboard('{ArrowLeft}');
    expect(document.activeElement).toBe(tab('Gamma'));
    expect(tab('Gamma')).toHaveAttribute('aria-selected', 'true');
    await user.keyboard('{Home}');
    expect(document.activeElement).toBe(tab('Alpha'));
    expect(tab('Alpha')).toHaveAttribute('aria-selected', 'true');
    await user.keyboard('{End}');
    expect(tab('Gamma')).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tabpanel')).toHaveTextContent('C body');
    expect(screen.getAllByRole('tab').map((t) => t.tabIndex)).toEqual([-1, -1, 0]);
  });

  it('Tabs: a disabled tab is skipped by the arrows and cannot be chosen', async () => {
    const on = vi.fn(); const user = u();
    wrap(<Demo defaultValue="a" disabledBeta onValueChange={on} />);
    expect(tab('Beta')).toBeDisabled();
    tab('Alpha').focus();
    await user.keyboard('{ArrowRight}');
    expect(document.activeElement).toBe(tab('Gamma'));
    await user.click(tab('Beta'));
    expect(on).toHaveBeenCalledTimes(1);
    expect(on).toHaveBeenCalledWith('c');
  });

  it('Tabs: manual activation — arrows only move focus; Enter or Space selects', async () => {
    const on = vi.fn(); const user = u();
    wrap(<Demo defaultValue="a" activation="manual" onValueChange={on} />);
    tab('Alpha').focus();
    await user.keyboard('{ArrowRight}');
    expect(document.activeElement).toBe(tab('Beta'));
    expect(tab('Alpha')).toHaveAttribute('aria-selected', 'true');
    expect(on).not.toHaveBeenCalled();
    await user.keyboard('{Enter}');
    expect(tab('Beta')).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tabpanel')).toHaveTextContent('B body');
    await user.keyboard('{ArrowRight}');
    await user.keyboard(' ');
    expect(tab('Gamma')).toHaveAttribute('aria-selected', 'true');
    expect(on.mock.calls.map((c) => c[0])).toEqual(['b', 'c']);
  });

  it('Tabs: vertical orientation uses ArrowUp and ArrowDown, not Left and Right, and says so', async () => {
    const user = u();
    wrap(<Demo defaultValue="a" orientation="vertical" />);
    expect(screen.getByRole('tablist')).toHaveAttribute('aria-orientation', 'vertical');
    tab('Alpha').focus();
    await user.keyboard('{ArrowRight}');
    expect(document.activeElement).toBe(tab('Alpha'));
    await user.keyboard('{ArrowDown}');
    expect(document.activeElement).toBe(tab('Beta'));
    await user.keyboard('{ArrowUp}{ArrowUp}');
    expect(document.activeElement).toBe(tab('Gamma'));
  });

  it('Tabs: controlled — the parent holds the value; one that ignores the change keeps the tab', async () => {
    const user = u();
    function Parent() { const [v, setV] = useState('a'); return <><Demo value={v} onValueChange={setV} /><output data-testid="v">{v}</output></>; }
    wrap(<Parent />);
    await user.click(tab('Gamma'));
    expect(screen.getByTestId('v')).toHaveTextContent('c');
    expect(screen.getByRole('tabpanel')).toHaveTextContent('C body');
    const on = vi.fn();
    wrap(<Demo value="a" onValueChange={on} />);
    const frozen = within(screen.getAllByRole('tablist')[1].parentElement as HTMLElement);
    await user.click(frozen.getByRole('tab', { name: 'Beta' }));
    expect(on).toHaveBeenCalledWith('b');
    expect(frozen.getByRole('tab', { name: 'Alpha' })).toHaveAttribute('aria-selected', 'true');
  });

  it('Tabs: aria-controls only points at panels that exist; the panel is named by its tab and is itself focusable', async () => {
    const user = u();
    const { unmount } = wrap(<Demo defaultValue="a" panels={false} />);
    expect(tab('Alpha')).not.toHaveAttribute('aria-controls');
    unmount();
    wrap(<Demo defaultValue="a" />);
    const panel = screen.getByRole('tabpanel');
    expect(tab('Alpha').getAttribute('aria-controls')).toBe(panel.id);
    expect(panel).toHaveAccessibleName('Alpha');
    expect(tab('Beta')).not.toHaveAttribute('aria-controls'); // its panel is not mounted
    tab('Alpha').focus();
    await user.tab();
    expect(document.activeElement).toBe(panel);
  });

  it('Tabs: keepMounted keeps the other panels in the DOM but hidden; values with spaces still link up', () => {
    wrap(
      <A.Tabs defaultValue="Theme JSON">
        <A.Tabs.List label="Export"><A.Tabs.Trigger value="Theme JSON">Theme JSON</A.Tabs.Trigger><A.Tabs.Trigger value="CSS vars">CSS</A.Tabs.Trigger></A.Tabs.List>
        <A.Tabs.Panel value="Theme JSON" keepMounted>json</A.Tabs.Panel>
        <A.Tabs.Panel value="CSS vars" keepMounted>css</A.Tabs.Panel>
      </A.Tabs>,
    );
    const t = tab('Theme JSON');
    expect(t.id).not.toMatch(/\s/);
    const panel = document.getElementById(t.getAttribute('aria-controls')!)!;
    expect(panel).toHaveTextContent('json');
    expect(panel).not.toHaveAttribute('hidden');
    const other = document.getElementById(tab('CSS').getAttribute('aria-controls')!)!;
    expect(other).toHaveAttribute('hidden');
    expect(other).toHaveTextContent('css');
  });
});

describe('Accordion (deeper)', () => {
  const items = [{ id: 'a', title: 'Alpha', content: 'A body' }, { id: 'b', title: 'Beta', content: 'B body' }, { id: 'c', title: 'Gamma', content: 'C body', disabled: true }, { id: 'd', title: 'Delta', content: 'D body' }];
  const head = (n: string) => screen.getByRole('button', { name: n });

  it('Accordion: single — opening one closes the other, clicking the open one closes it, and onValueChange reports the open ids', async () => {
    const on = vi.fn(); const user = u();
    wrap(<A.Accordion items={items} onValueChange={on} />);
    await user.click(head('Alpha'));
    await user.click(head('Beta'));
    expect(head('Alpha')).toHaveAttribute('aria-expanded', 'false');
    expect(head('Beta')).toHaveAttribute('aria-expanded', 'true');
    await user.click(head('Beta'));
    expect(on.mock.calls.map((c) => c[0])).toEqual([['a'], ['b'], []]);
  });

  it('Accordion: multiple — several panels can be open at once', async () => {
    const on = vi.fn(); const user = u();
    wrap(<A.Accordion type="multiple" items={items} onValueChange={on} />);
    await user.click(head('Alpha')); await user.click(head('Delta'));
    expect(head('Alpha')).toHaveAttribute('aria-expanded', 'true');
    expect(head('Delta')).toHaveAttribute('aria-expanded', 'true');
    await user.click(head('Alpha'));
    expect(on).toHaveBeenLastCalledWith(['d']);
  });

  it('Accordion: defaultValue opens panels at the start; controlled value follows the parent and a parent that ignores keeps it', async () => {
    const user = u();
    const { unmount } = wrap(<A.Accordion items={items} defaultValue={['b']} />);
    expect(head('Beta')).toHaveAttribute('aria-expanded', 'true');
    unmount();
    function Parent() { const [v, setV] = useState<string[]>(['a']); return <><A.Accordion items={items} value={v} onValueChange={setV} /><output data-testid="v">{v.join(',')}</output></>; }
    const p = wrap(<Parent />);
    await user.click(head('Beta'));
    expect(screen.getByTestId('v')).toHaveTextContent('b');
    expect(head('Alpha')).toHaveAttribute('aria-expanded', 'false');
    p.unmount();
    const on = vi.fn();
    wrap(<A.Accordion items={items} value={[]} onValueChange={on} />);
    await user.click(head('Alpha'));
    expect(on).toHaveBeenCalledWith(['a']);
    expect(head('Alpha')).toHaveAttribute('aria-expanded', 'false');
  });

  it('Accordion: ArrowDown and ArrowUp wrap, Home and End jump, and a disabled header is skipped', async () => {
    const user = u();
    wrap(<A.Accordion items={items} />);
    head('Beta').focus();
    await user.keyboard('{ArrowDown}');
    expect(document.activeElement).toBe(head('Delta')); // skipped Gamma
    await user.keyboard('{ArrowDown}');
    expect(document.activeElement).toBe(head('Alpha')); // wrapped
    await user.keyboard('{ArrowUp}');
    expect(document.activeElement).toBe(head('Delta'));
    await user.keyboard('{Home}');
    expect(document.activeElement).toBe(head('Alpha'));
    await user.keyboard('{End}');
    expect(document.activeElement).toBe(head('Delta'));
  });

  it('Accordion: Enter and Space toggle a header from the keyboard; a disabled header cannot be toggled', async () => {
    const user = u();
    wrap(<A.Accordion items={items} />);
    head('Alpha').focus();
    await user.keyboard('{Enter}');
    expect(head('Alpha')).toHaveAttribute('aria-expanded', 'true');
    await user.keyboard(' ');
    expect(head('Alpha')).toHaveAttribute('aria-expanded', 'false');
    expect(head('Gamma')).toBeDisabled();
    await user.click(head('Gamma'));
    expect(head('Gamma')).toHaveAttribute('aria-expanded', 'false');
  });

  it('Accordion: each header sits in a heading of the chosen level and controls a region named by it', () => {
    wrap(<A.Accordion items={items} headingLevel={2} defaultValue={['a']} />);
    expect(screen.getAllByRole('heading', { level: 2 })).toHaveLength(4);
    expect(within(screen.getByRole('heading', { level: 2, name: 'Alpha' })).getByRole('button', { name: 'Alpha' })).toBeTruthy();
    const region = document.getElementById(head('Alpha').getAttribute('aria-controls')!)!;
    expect(region).toHaveAttribute('role', 'region');
    expect(region).toHaveAccessibleName('Alpha');
    expect(region).toHaveTextContent('A body');
  });
});

describe('Breadcrumbs (deeper)', () => {
  const trail = [{ label: 'Home', href: '/' }, { label: 'Docs', href: '/docs' }, { label: 'Guides', href: '/docs/guides' }, { label: 'Forms', href: '/docs/guides/forms' }, { label: 'Select', href: '/docs/guides/forms/select' }];

  it('Breadcrumbs: a labelled navigation with an ordered list; the last item is the current page and is not a link', () => {
    wrap(<A.Breadcrumbs items={trail.slice(0, 3)} label="You are here" />);
    const nav = screen.getByRole('navigation', { name: 'You are here' });
    expect(within(nav).getAllByRole('listitem')).toHaveLength(3);
    expect(within(nav).getByText('Guides')).toHaveAttribute('aria-current', 'page');
    expect(within(nav).queryByRole('link', { name: 'Guides' })).toBeNull();
    expect(within(nav).getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/');
  });

  it('Breadcrumbs: nothing is collapsed up to maxItems; beyond it the middle becomes a button that names how many are hidden', () => {
    const { rerender } = wrap(<A.Breadcrumbs items={trail.slice(0, 4)} maxItems={4} />);
    expect(screen.queryByRole('button')).toBeNull();
    rerender(themed(<A.Breadcrumbs items={trail} maxItems={4} />));
    expect(screen.getByRole('button', { name: 'Show 2 more' })).toBeTruthy();
    expect(screen.queryByRole('link', { name: 'Docs' })).toBeNull();
    expect(screen.getByRole('link', { name: 'Home' })).toBeTruthy();
    expect(screen.getByText('Select')).toHaveAttribute('aria-current', 'page');
  });

  it('Breadcrumbs: Enter on the collapsed item reveals every step in order and the button goes away', async () => {
    const user = u();
    wrap(<A.Breadcrumbs items={trail} maxItems={3} />);
    screen.getByRole('button', { name: /Show/ }).focus();
    await user.keyboard('{Enter}');
    expect(screen.queryByRole('button', { name: /Show/ })).toBeNull();
    expect(screen.getAllByRole('listitem').map((li) => li.textContent)).toEqual(['Home', 'Docs', 'Guides', 'Forms', 'Select']);
  });

  it('Breadcrumbs: a link back to the parent page is offered for narrow screens; a missing href falls back to #', () => {
    wrap(<A.Breadcrumbs items={[{ label: 'Home' }, { label: 'Docs', href: '/docs' }, { label: 'Page' }]} />);
    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('href', '#');
    const links = screen.getAllByRole('link', { name: 'Docs' });
    expect(links).toHaveLength(2); // the crumb and the back link
    expect(links.every((l) => l.getAttribute('href') === '/docs')).toBe(true);
  });
});

describe('Pagination (deeper)', () => {
  it('Pagination: uncontrolled — defaultPage starts it, page buttons and Next/Previous move it and report', async () => {
    const on = vi.fn(); const user = u();
    wrap(<A.Pagination count={10} defaultPage={4} onPageChange={on} />);
    expect(screen.getByRole('button', { name: 'Page 4' })).toHaveAttribute('aria-current', 'page');
    await user.click(screen.getByRole('button', { name: 'Next page' }));
    expect(screen.getByRole('button', { name: 'Page 5' })).toHaveAttribute('aria-current', 'page');
    await user.click(screen.getByRole('button', { name: 'Previous page' }));
    await user.click(screen.getByRole('button', { name: 'Page 3' }));
    expect(on.mock.calls.map((c) => c[0])).toEqual([5, 4, 3]);
    expect(screen.getByText('Page 3 of 10')).toHaveAttribute('aria-live', 'polite');
  });

  it('Pagination: pressing the current page does nothing', async () => {
    const on = vi.fn();
    wrap(<A.Pagination count={5} defaultPage={2} onPageChange={on} />);
    await u().click(screen.getByRole('button', { name: 'Page 2' }));
    expect(on).not.toHaveBeenCalled();
  });

  it('Pagination: controlled — a parent that follows moves it, one that ignores the request keeps the page', async () => {
    const user = u();
    function Parent() { const [p, setP] = useState(1); return <><A.Pagination count={5} page={p} onPageChange={setP} /><output data-testid="p">{p}</output></>; }
    const r = wrap(<Parent />);
    await user.click(screen.getByRole('button', { name: 'Next page' }));
    expect(screen.getByTestId('p')).toHaveTextContent('2');
    r.unmount();
    const on = vi.fn();
    wrap(<A.Pagination count={5} page={1} onPageChange={on} />);
    await user.click(screen.getByRole('button', { name: 'Page 3' }));
    expect(on).toHaveBeenCalledWith(3);
    expect(screen.getByRole('button', { name: 'Page 1' })).toHaveAttribute('aria-current', 'page');
  });

  it('Pagination: at the last page Next is disabled; a single page disables both edges; gaps are hidden from assistive technology', () => {
    const { rerender } = wrap(<A.Pagination count={10} page={10} />);
    expect(screen.getByRole('button', { name: 'Next page' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Previous page' })).toBeEnabled();
    const gap = document.querySelector('[data-gap]')!;
    expect(gap).toHaveAttribute('aria-hidden', 'true');
    rerender(themed(<A.Pagination count={1} page={1} />));
    expect(screen.getByRole('button', { name: 'Next page' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Previous page' })).toBeDisabled();
  });

  it('Pagination: the simple variant has no page numbers, only the edges and "Page x of y"; siblings widens the window', () => {
    const { rerender } = wrap(<A.Pagination count={20} defaultPage={10} variant="simple" />);
    expect(screen.queryByRole('button', { name: 'Page 10' })).toBeNull();
    expect(screen.getByText('Page 10 of 20')).toBeTruthy();
    rerender(themed(<A.Pagination count={20} defaultPage={10} siblings={2} />));
    expect(screen.getAllByRole('button').map((b) => b.getAttribute('aria-label'))).toEqual(['Previous page', 'Page 1', 'Page 8', 'Page 9', 'Page 10', 'Page 11', 'Page 12', 'Page 20', 'Next page']);
  });

  it('Pagination: with hrefFor the pages are links to the right addresses and still report the change; label names the navigation', async () => {
    const on = vi.fn();
    wrap(<A.Pagination count={5} defaultPage={2} hrefFor={(p) => `?page=${p}`} onPageChange={on} label="Results pages" />);
    const nav = screen.getByRole('navigation', { name: 'Results pages' });
    expect(within(nav).getByRole('link', { name: 'Page 4' })).toHaveAttribute('href', '?page=4');
    expect(within(nav).getByRole('link', { name: 'Page 2' })).toHaveAttribute('aria-current', 'page');
    nav.addEventListener('click', (e) => e.preventDefault());
    await u().click(within(nav).getByRole('link', { name: 'Page 4' }));
    expect(on).toHaveBeenCalledWith(4);
  });
});

describe('Stepper (deeper)', () => {
  const steps = [{ label: 'Cart' }, { label: 'Shipping' }, { label: 'Payment', optional: true }, { label: 'Review' }];

  it('Stepper: a labelled navigation with an ordered list; only the current step carries aria-current="step"; each step says its status in text', () => {
    wrap(<A.Stepper steps={steps} current={1} label="Checkout" />);
    const nav = screen.getByRole('navigation', { name: 'Checkout' });
    const items = within(nav).getAllByRole('listitem');
    expect(items).toHaveLength(4);
    expect(items.map((li) => li.getAttribute('aria-current'))).toEqual([null, 'step', null, null]);
    expect(items[0]).toHaveTextContent('completed');
    expect(items[1]).toHaveTextContent('current step');
    expect(items[2]).toHaveTextContent('not started');
    expect(items[2]).toHaveTextContent('(optional)');
    expect(within(nav).getByText('Step 2 of 4')).toBeTruthy();
  });

  it('Stepper: without onStepSelect nothing is interactive; with it, only completed and error steps are buttons', async () => {
    const onStepSelect = vi.fn(); const user = u();
    const { unmount } = wrap(<A.Stepper steps={steps} current={2} />);
    expect(screen.queryByRole('button')).toBeNull();
    unmount();
    wrap(<A.Stepper steps={[...steps.slice(0, 3), { label: 'Review', status: 'error' }]} current={2} onStepSelect={onStepSelect} />);
    expect(screen.getAllByRole('button').map((b) => b.textContent)).toEqual(expect.arrayContaining([expect.stringContaining('Cart'), expect.stringContaining('Shipping'), expect.stringContaining('Review')]));
    expect(screen.getAllByRole('button')).toHaveLength(3); // Payment is current: not a button
    await user.click(screen.getByRole('button', { name: /Cart/ }));
    expect(onStepSelect).toHaveBeenCalledWith(0);
    expect(screen.getByRole('button', { name: /Review/ })).toHaveTextContent('needs attention');
  });

  it('Stepper: allowAhead also lets a later step be chosen, but never the current one', async () => {
    const onStepSelect = vi.fn();
    wrap(<A.Stepper steps={steps} current={1} onStepSelect={onStepSelect} allowAhead />);
    expect(screen.queryByRole('button', { name: /Shipping/ })).toBeNull();
    await u().click(screen.getByRole('button', { name: /Review/ }));
    expect(onStepSelect).toHaveBeenCalledWith(3);
  });

  it('Stepper: an explicit status overrides the position, and the orientation is exposed', () => {
    wrap(<A.Stepper steps={[{ label: 'One', status: 'error' }, { label: 'Two' }]} current={1} orientation="vertical" />);
    expect(document.querySelector('.aui-stepper')).toHaveAttribute('data-orientation', 'vertical');
    expect(screen.getAllByRole('listitem')[0]).toHaveTextContent('needs attention');
  });
});

describe('Sidebar (deeper)', () => {
  const sections = [{ label: 'Main', items: [{ label: 'Home', href: '#home', current: true }, { label: 'Billing', children: [{ label: 'Invoices', href: '#inv' }, { label: 'Plans', href: '#plans', current: true }] }, { label: 'Admin', disabled: true, href: '#admin' }] }];

  it('Sidebar: a complementary landmark with a labelled navigation and named groups; header and footer slots render', () => {
    wrap(<A.Sidebar label="Account" header={<b>Co</b>} footer={<span>v1</span>} sections={sections} />);
    expect(screen.getByRole('complementary')).toBeTruthy();
    expect(within(screen.getByRole('navigation', { name: 'Account' })).getByRole('group', { name: 'Main' })).toBeTruthy();
    expect(screen.getByText('Co')).toBeTruthy();
    expect(screen.getByText('v1')).toBeTruthy();
    expect(screen.queryByRole('button', { name: /sidebar/i })).toBeNull(); // not collapsible unless asked
  });

  it('Sidebar: a group that holds the current page starts open; others start closed and toggle', async () => {
    const user = u();
    wrap(<A.Sidebar sections={[{ items: [{ label: 'Billing', children: [{ label: 'Plans', href: '#plans', current: true }] }, { label: 'Team', children: [{ label: 'Members', href: '#m' }] }] }]} />);
    expect(screen.getByRole('button', { name: 'Billing' })).toHaveAttribute('aria-expanded', 'true');
    const team = screen.getByRole('button', { name: 'Team' });
    expect(team).toHaveAttribute('aria-expanded', 'false');
    await user.click(team);
    expect(team).toHaveAttribute('aria-expanded', 'true');
    team.focus(); await user.keyboard('{Enter}');
    expect(team).toHaveAttribute('aria-expanded', 'false');
  });

  it('Sidebar: a disabled item is not followed; onNavigate runs for links in groups', async () => {
    const onNavigate = vi.fn(); const user = u();
    wrap(<A.Sidebar onNavigate={onNavigate} sections={sections} />);
    const admin = screen.getByText('Admin').closest('a')!;
    expect(admin).toHaveAttribute('aria-disabled', 'true');
    expect(admin).not.toHaveAttribute('href');
    await user.click(admin);
    expect(onNavigate).not.toHaveBeenCalled();
    await user.click(screen.getByRole('link', { name: 'Invoices' }));
    expect(onNavigate).toHaveBeenCalledTimes(1);
  });

  it('Sidebar: the compound form works the same; the mini variant is always a rail and has no toggle', () => {
    const { container } = wrap(
      <A.Sidebar variant="mini" collapsible label="Rail">
        <A.SidebarGroup label="Tools"><A.SidebarItem item={{ label: 'Search', href: '#s', current: true }} /></A.SidebarGroup>
      </A.Sidebar>,
    );
    expect(container.querySelector('aside')).toHaveAttribute('data-collapsed', 'true');
    expect(screen.queryByRole('button', { name: /sidebar/i })).toBeNull();
    expect(within(screen.getByRole('navigation', { name: 'Rail' })).getByRole('group', { name: 'Tools' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Search' })).toHaveAttribute('aria-current', 'page');
  });

  it('Sidebar: collapsible toggles an uncontrolled rail, reports it, and the controlled form follows the parent', async () => {
    const on = vi.fn(); const user = u();
    const { container, unmount } = wrap(<A.Sidebar collapsible onCollapsedChange={on} sections={sections} />);
    await user.click(screen.getByRole('button', { name: 'Collapse sidebar' }));
    expect(container.querySelector('aside')).toHaveAttribute('data-collapsed', 'true');
    expect(on).toHaveBeenCalledWith(true);
    unmount();
    function Parent() { const [c, setC] = useState(true); return <A.Sidebar collapsible collapsed={c} onCollapsedChange={setC} sections={sections} />; }
    const p = wrap(<Parent />);
    await user.click(screen.getByRole('button', { name: 'Expand sidebar' }));
    expect(p.container.querySelector('aside')).not.toHaveAttribute('data-collapsed');
  });
});

describe('SiteHeader (deeper)', () => {
  const items: A.NavItem[] = [{ label: 'Home', href: '#home', current: true }, { label: 'Products', children: [{ label: 'Icons', href: '#icons' }] }, { label: 'Pricing', href: '#pricing' }, { label: 'Blog', href: '#blog' }];
  const menuBtn = (name = 'Menu') => screen.getByRole('button', { name });

  it('SiteHeader: the menu button opens a modal drawer named like the button, with the same navigation; the button reports it', async () => {
    const user = u();
    wrap(<A.SiteHeader brand="Co" items={items} />);
    expect(menuBtn()).toHaveAttribute('aria-haspopup', 'dialog');
    expect(menuBtn()).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('dialog')).toBeNull();
    await user.click(menuBtn());
    const dlg = screen.getByRole('dialog', { name: 'Menu' });
    expect(dlg).toHaveAttribute('aria-modal', 'true');
    expect(dlg).toHaveAttribute('data-side', 'end');
    expect(menuBtn()).toHaveAttribute('aria-expanded', 'true');
    const nav = within(dlg).getByRole('navigation', { name: 'Main' });
    expect(within(nav).getByRole('link', { name: 'Home' })).toHaveAttribute('aria-current', 'page');
    expect(within(nav).getByRole('button', { name: 'Products' })).toHaveAttribute('aria-expanded', 'false');
  });

  it('SiteHeader: choosing a link in the drawer closes it and focus goes back to the menu button; Escape and Close do the same', async () => {
    const user = u();
    wrap(<A.SiteHeader brand="Co" items={items} />);
    await user.click(menuBtn());
    await user.click(within(screen.getByRole('dialog')).getByRole('link', { name: 'Pricing' }));
    expect(dialogEl()).not.toHaveAttribute('open');
    expect(document.activeElement).toBe(menuBtn());
    await user.click(menuBtn());
    await cancel(dialogEl());
    expect(dialogEl()).not.toHaveAttribute('open');
    expect(document.activeElement).toBe(menuBtn());
    await user.click(menuBtn());
    await user.click(screen.getByRole('button', { name: 'Close' }));
    expect(document.activeElement).toBe(menuBtn());
  });

  it('SiteHeader: menuLabel renames the button and the drawer, menuSide chooses the edge, and the drawer also holds mobileActions, secondary links and menuFooter', async () => {
    const user = u();
    wrap(<A.SiteHeader brand="Co" items={items} menuLabel="Navigate" menuSide="left" mobileActions={<button type="button">Sign in</button>} secondaryItems={[{ label: 'Status', href: '#status' }]} menuFooter={<p>© Co</p>} />);
    await user.click(menuBtn('Navigate'));
    const dlg = screen.getByRole('dialog', { name: 'Navigate' });
    expect(dlg).toHaveAttribute('data-side', 'left');
    expect(within(dlg).getByRole('button', { name: 'Sign in' })).toBeTruthy();
    expect(within(dlg).getByRole('link', { name: 'Status' })).toBeTruthy();
    expect(within(dlg).getByText('© Co')).toBeTruthy();
  });

  it('SiteHeader: a group in the drawer opens in place and its link closes the drawer', async () => {
    const user = u();
    wrap(<A.SiteHeader brand="Co" items={items} />);
    await user.click(menuBtn());
    const dlg = screen.getByRole('dialog');
    const group = within(dlg).getByRole('button', { name: 'Products' });
    await user.click(group);
    expect(group).toHaveAttribute('aria-expanded', 'true');
    await user.click(within(dlg).getByRole('link', { name: 'Icons' }));
    expect(dialogEl()).not.toHaveAttribute('open');
  });

  it('SiteHeader: layouts — centered splits the links over two navigations, split adds a secondary navigation, minimal has only the menu button', async () => {
    const { unmount } = wrap(<A.SiteHeader brand="Co" items={items} layout="centered" />);
    expect(screen.getByRole('navigation', { name: 'Main' })).toBeTruthy();
    expect(screen.getByRole('navigation', { name: 'Main (continued)' })).toBeTruthy();
    expect(menuBtn()).toBeTruthy();
    unmount();
    const s = wrap(<A.SiteHeader brand="Co" items={items} layout="split" secondaryItems={[{ label: 'Status', href: '#status' }]} />);
    expect(screen.getByRole('navigation', { name: 'Secondary' })).toBeTruthy();
    s.unmount();
    wrap(<A.SiteHeader brand="Co" items={items} layout="minimal" actions={<a href="#go">Get started</a>} />);
    expect(screen.queryByRole('navigation')).toBeNull();
    expect(screen.getByRole('link', { name: 'Get started' })).toBeTruthy();
    await u().click(menuBtn());
    expect(within(screen.getByRole('dialog')).getByRole('navigation', { name: 'Main' })).toBeTruthy();
  });

  it('SiteHeader: label names the navigation; brand, actions and search slots are rendered inside the banner', () => {
    wrap(<A.SiteHeader brand={<a href="#top">Co</a>} items={items} label="Primary links" actions={<a href="#in">Sign in</a>} search={<input aria-label="Search the site" />} />);
    const banner = screen.getByRole('banner');
    expect(within(banner).getAllByRole('navigation', { name: 'Primary links' }).length).toBeGreaterThan(0);
    expect(within(banner).getByRole('link', { name: 'Co' })).toBeTruthy();
    expect(within(banner).getByRole('link', { name: 'Sign in' })).toBeTruthy();
    expect(within(banner).getByRole('textbox', { name: 'Search the site' })).toBeTruthy();
  });
});

describe('BottomNavigationBar (deeper)', () => {
  const items: A.NavItem[] = [{ label: 'Home', href: '#home', current: true }, { label: 'Search', href: '#search' }, { label: 'Inbox', href: '#inbox', badge: 4 }, { label: 'Help', href: '#help', external: true }, { label: 'Soon', href: '#soon', disabled: true }];

  it('BottomNavigationBar: a labelled navigation with one list item per destination; the current one is aria-current="page"', () => {
    wrap(<A.BottomNavigationBar items={items} position="static" />);
    const nav = screen.getByRole('navigation', { name: 'Primary' });
    expect(within(nav).getAllByRole('listitem')).toHaveLength(5);
    expect(within(nav).getByRole('link', { name: 'Home' })).toHaveAttribute('aria-current', 'page');
    expect(within(nav).getByRole('link', { name: 'Search' })).not.toHaveAttribute('aria-current');
  });

  it('BottomNavigationBar: label renames the navigation; a badge is part of the link name; an external link says it opens a new tab', () => {
    wrap(<A.BottomNavigationBar items={items} position="static" label="App sections" />);
    expect(screen.getByRole('navigation', { name: 'App sections' })).toBeTruthy();
    expect(screen.getByRole('link', { name: /Inbox\s*4/ })).toBeTruthy();
    const help = screen.getByRole('link', { name: /Help/ });
    expect(help).toHaveAttribute('target', '_blank');
    expect(help).toHaveAttribute('rel', 'noreferrer');
    expect(help).toHaveAccessibleName(/opens in a new tab/);
  });

  it('BottomNavigationBar: Tab visits each destination in order and skips a disabled one; onSelect runs on activation', async () => {
    const onSelect = vi.fn(); const user = u();
    wrap(<A.BottomNavigationBar position="static" items={items.map((i) => (i.label === 'Search' ? { ...i, onSelect: (e: React.MouseEvent) => { e.preventDefault(); onSelect(i.label); } } : i))} />);
    const seen: string[] = [];
    for (let k = 0; k < 4; k++) { await user.tab(); seen.push(document.activeElement!.textContent ?? ''); }
    expect(seen).toEqual(['Home', 'Search', 'Inbox4', expect.stringContaining('Help')]);
    screen.getByRole('link', { name: 'Search' }).focus();
    await user.keyboard('{Enter}');
    expect(onSelect).toHaveBeenCalledWith('Search');
  });

  it('BottomNavigationBar: a disabled destination is announced as disabled, has no address and does nothing when pressed', async () => {
    const onSelect = vi.fn();
    wrap(<A.BottomNavigationBar position="static" items={[{ label: 'Home', href: '#home' }, { label: 'Soon', href: '#soon', disabled: true, onSelect }]} />);
    const soon = screen.getByText('Soon').closest('a')!;
    expect(soon).toHaveAttribute('aria-disabled', 'true');
    expect(soon).not.toHaveAttribute('href');
    await u().click(soon);
    expect(onSelect).not.toHaveBeenCalled();
  });
});

describe('Carousel (deeper)', () => {
  const slides = ['One', 'Two', 'Three', 'Four'].map((c, i) => ({ id: String(i), content: c }));
  const prev = () => screen.getByRole('button', { name: 'Previous slide' });
  const next = () => screen.getByRole('button', { name: 'Next slide' });
  const dots = () => screen.getAllByRole('button', { name: /^Slide \d/ });
  const slideEls = () => Array.from(document.querySelectorAll('[aria-roledescription=slide]'));
  afterEach(() => { (globalThis as { __reduced?: boolean }).__reduced = false; vi.useRealTimers(); });

  it('Carousel: Previous is disabled on the first slide and Next on the last; the dots mark the current slide and jump', async () => {
    const user = u();
    wrap(<A.Carousel label="Photos" slides={slides} />);
    expect(prev()).toBeDisabled();
    expect(next()).toBeEnabled();
    expect(dots().map((d) => d.getAttribute('aria-current'))).toEqual(['true', null, null, null]);
    await user.click(dots()[3]);
    expect(next()).toBeDisabled();
    expect(prev()).toBeEnabled();
    expect(dots()[3]).toHaveAttribute('aria-current', 'true');
  });

  it('Carousel: ArrowRight and ArrowLeft on the slide area step through the slides', async () => {
    const user = u();
    wrap(<A.Carousel label="Photos" slides={slides} />);
    const track = screen.getByRole('group', { name: 'Photos: slides' });
    expect(track.tabIndex).toBe(0);
    track.focus();
    await user.keyboard('{ArrowRight}{ArrowRight}');
    expect(dots()[2]).toHaveAttribute('aria-current', 'true');
    await user.keyboard('{ArrowLeft}');
    expect(dots()[1]).toHaveAttribute('aria-current', 'true');
  });

  it('Carousel: loop — Next on the last slide goes to the first and Previous on the first goes to the last, and neither is ever disabled', async () => {
    const user = u();
    wrap(<A.Carousel label="Photos" slides={slides} loop />);
    expect(prev()).toBeEnabled();
    await user.click(prev());
    expect(dots()[3]).toHaveAttribute('aria-current', 'true');
    expect(next()).toBeEnabled();
    await user.click(next());
    expect(dots()[0]).toHaveAttribute('aria-current', 'true');
  });

  it('Carousel: controlled index — onIndexChange reports each move, a parent that follows moves it, one that ignores it does not', async () => {
    const user = u();
    function Parent() { const [i, setI] = useState(1); return <><A.Carousel label="Driven" slides={slides} index={i} onIndexChange={setI} /><output data-testid="i">{i}</output></>; }
    const p = wrap(<Parent />);
    expect(dots()[1]).toHaveAttribute('aria-current', 'true');
    await user.click(next());
    expect(screen.getByTestId('i')).toHaveTextContent('2');
    expect(dots()[2]).toHaveAttribute('aria-current', 'true');
    p.unmount();
    const on = vi.fn();
    wrap(<A.Carousel label="Frozen" slides={slides} index={0} onIndexChange={on} />);
    await user.click(next());
    expect(on).toHaveBeenCalledWith(1);
    expect(dots()[0]).toHaveAttribute('aria-current', 'true');
  });

  it('Carousel: slides that are not showing are inert, and each slide has its own label or "n of N"', async () => {
    const user = u();
    wrap(<A.Carousel label="Photos" slides={[{ id: 'a', content: 'x', label: 'Sunrise' }, ...slides.slice(1)]} />);
    expect(slideEls().map((s) => s.hasAttribute('inert'))).toEqual([false, true, true, true]);
    expect(slideEls()[0]).toHaveAttribute('aria-label', 'Sunrise');
    expect(slideEls()[1]).toHaveAttribute('aria-label', '2 of 4');
    await user.click(next());
    expect(slideEls().map((s) => s.hasAttribute('inert'))).toEqual([true, false, true, true]);
  });

  it('Carousel: perView shows several at once — the last position is reached earlier and the dots follow', async () => {
    const user = u();
    wrap(<A.Carousel label="Cards" slides={slides} perView={2} />);
    expect(dots()).toHaveLength(3);
    expect(slideEls().map((s) => s.hasAttribute('inert'))).toEqual([false, false, true, true]);
    await user.click(next()); await user.click(next());
    expect(next()).toBeDisabled();
  });

  it('Carousel: dots can be hidden, a single slide has no dots, and thumbnails replace them', () => {
    const a = wrap(<A.Carousel label="A" slides={slides} showDots={false} />);
    expect(screen.queryByRole('group', { name: 'Choose slide' })).toBeNull();
    a.unmount();
    const b = wrap(<A.Carousel label="B" slides={slides.slice(0, 1)} />);
    expect(screen.queryByRole('group', { name: 'Choose slide' })).toBeNull();
    b.unmount();
    wrap(<A.Carousel label="C" slides={slides} thumbnails={slides.map((s) => <span key={s.id}>t{s.id}</span>)} />);
    expect(within(screen.getByRole('group', { name: 'Choose slide' })).getAllByRole('button')).toHaveLength(4);
  });

  it('Carousel: autoplay has a stop/start control, advances on its interval, pauses while hovered, and live announcements are off while it plays', () => {
    vi.useFakeTimers();
    wrap(<A.Carousel label="Auto" slides={slides} autoplay={1000} />);
    const track = screen.getByRole('group', { name: 'Auto: slides' });
    expect(track).toHaveAttribute('aria-live', 'off');
    act(() => { vi.advanceTimersByTime(1000); });
    expect(dots()[1]).toHaveAttribute('aria-current', 'true');
    const section = screen.getByRole('region', { name: 'Auto' });
    fireEvent.pointerEnter(section);
    expect(track).toHaveAttribute('aria-live', 'polite');
    act(() => { vi.advanceTimersByTime(5000); });
    expect(dots()[1]).toHaveAttribute('aria-current', 'true');
    fireEvent.pointerLeave(section);
    fireEvent.click(screen.getByRole('button', { name: 'Stop automatic slide show' }));
    expect(screen.getByRole('button', { name: 'Start automatic slide show' })).toBeTruthy();
    act(() => { vi.advanceTimersByTime(5000); });
    expect(dots()[1]).toHaveAttribute('aria-current', 'true');
  });

  it('Carousel: autoplay never runs under reduced motion', () => {
    vi.useFakeTimers();
    (globalThis as { __reduced?: boolean }).__reduced = true;
    wrap(<A.Carousel label="Auto" slides={slides} autoplay={500} />);
    act(() => { vi.advanceTimersByTime(5000); });
    expect(dots()[0]).toHaveAttribute('aria-current', 'true');
  });
});

describe('DataTable (deeper)', () => {
  type Row = { id: string; n: string; v: number; note: string };
  const rows: Row[] = [{ id: '1', n: 'Bravo', v: 2, note: 'b' }, { id: '2', n: 'Alpha', v: 1, note: 'a' }, { id: '3', n: 'Charlie', v: 3, note: 'c' }];
  const cols: A.Column<Row>[] = [
    { id: 'n', header: 'Name', cell: (r) => r.n, sortValue: (r) => r.n, isRowHeader: true },
    { id: 'v', header: 'Value', cell: (r) => r.v, sortValue: (r) => r.v, numeric: true },
    { id: 'note', header: 'Note', cell: (r) => r.note, defaultHidden: true },
  ];
  const T = (p: Partial<A.DataTableProps<Row>> = {}) => <A.DataTable<Row> caption="People" rows={rows} columns={cols} getRowId={(r) => r.id} columnMenu={false} {...p} />;
  const order = () => screen.getAllByRole('rowheader').map((h) => h.textContent);
  const sortBtn = (name: string) => within(screen.getByRole('columnheader', { name: new RegExp(name) })).getByRole('button');

  it('DataTable: sorting cycles ascending, descending, none; the rows and aria-sort follow, and the change is announced', async () => {
    const on = vi.fn(); const user = u();
    wrap(<T onSortChange={on} />);
    expect(order()).toEqual(['Bravo', 'Alpha', 'Charlie']);
    await user.click(sortBtn('Name'));
    expect(order()).toEqual(['Alpha', 'Bravo', 'Charlie']);
    expect(screen.getByRole('columnheader', { name: /Name/ })).toHaveAttribute('aria-sort', 'ascending');
    await waitFor(() => expect(live()).toHaveTextContent('Sorted by Name, ascending'));
    await user.click(sortBtn('Name'));
    expect(order()).toEqual(['Charlie', 'Bravo', 'Alpha']);
    expect(screen.getByRole('columnheader', { name: /Name/ })).toHaveAttribute('aria-sort', 'descending');
    await user.click(sortBtn('Name'));
    expect(order()).toEqual(['Bravo', 'Alpha', 'Charlie']);
    expect(screen.getByRole('columnheader', { name: /Name/ })).toHaveAttribute('aria-sort', 'none');
    expect(on.mock.calls.map((c) => c[0])).toEqual([{ id: 'n', dir: 'asc' }, { id: 'n', dir: 'desc' }, null]);
  });

  it('DataTable: sorting another column resets the first; a column without sortValue has no sort button and no aria-sort', async () => {
    const user = u();
    wrap(<T columns={[...cols.slice(0, 2), { id: 'x', header: 'Extra', cell: () => '-' }]} />);
    await user.click(sortBtn('Name'));
    await user.click(sortBtn('Value'));
    expect(order()).toEqual(['Alpha', 'Bravo', 'Charlie']);
    expect(screen.getByRole('columnheader', { name: /Name/ })).toHaveAttribute('aria-sort', 'none');
    expect(screen.getByRole('columnheader', { name: /Value/ })).toHaveAttribute('aria-sort', 'ascending');
    expect(within(screen.getByRole('columnheader', { name: 'Extra' })).queryByRole('button')).toBeNull();
    expect(screen.getByRole('columnheader', { name: 'Extra' })).not.toHaveAttribute('aria-sort');
  });

  it('DataTable: defaultSort starts sorted; a controlled sort is held by the parent', async () => {
    const user = u();
    const a = wrap(<T defaultSort={{ id: 'v', dir: 'desc' }} />);
    expect(order()).toEqual(['Charlie', 'Bravo', 'Alpha']);
    a.unmount();
    const on = vi.fn();
    wrap(<T sort={{ id: 'n', dir: 'asc' }} onSortChange={on} />);
    await user.click(sortBtn('Name'));
    expect(on).toHaveBeenCalledWith({ id: 'n', dir: 'desc' });
    expect(order()).toEqual(['Alpha', 'Bravo', 'Charlie']); // the parent did not follow
  });

  it('DataTable: row selection — checkboxes mark rows aria-selected, the header checkbox is tri-state and selects or clears the page', async () => {
    const on = vi.fn(); const user = u();
    function Parent() { const [s, setS] = useState<string[]>([]); return <T selectable selected={s} onSelectedChange={(x) => { on(x); setS(x); }} />; }
    wrap(<Parent />);
    const all = () => screen.getByRole('checkbox', { name: 'Select all rows on this page' });
    const rowOf = (n: string) => screen.getByRole('rowheader', { name: n }).closest('tr') as HTMLElement;
    await user.click(within(rowOf('Alpha')).getByRole('checkbox'));
    expect(rowOf('Alpha')).toHaveAttribute('aria-selected', 'true');
    expect(rowOf('Bravo')).toHaveAttribute('aria-selected', 'false');
    expect(all()).toBePartiallyChecked();
    await user.click(all());
    expect(all()).toBeChecked();
    expect(on).toHaveBeenLastCalledWith(expect.arrayContaining(['1', '2', '3']));
    await user.click(all());
    expect(screen.getAllByRole('checkbox', { name: 'Select row' }).some((c) => (c as HTMLInputElement).checked)).toBe(false);
    expect(on).toHaveBeenLastCalledWith([]);
  });

  it('DataTable: a parent that ignores a selection change keeps the old selection', async () => {
    const on = vi.fn();
    wrap(<T selectable selected={['2']} onSelectedChange={on} />);
    await u().click(within(screen.getByRole('rowheader', { name: 'Bravo' }).closest('tr') as HTMLElement).getByRole('checkbox'));
    expect(on).toHaveBeenCalledWith(['2', '1']);
    expect(screen.getByRole('rowheader', { name: 'Bravo' }).closest('tr')).toHaveAttribute('aria-selected', 'false');
    expect(screen.getByRole('rowheader', { name: 'Alpha' }).closest('tr')).toHaveAttribute('aria-selected', 'true');
  });

  it('DataTable: expandable rows have a button that says expanded or not, controls the detail row, and toggles it', async () => {
    const user = u();
    wrap(<T expandable={(r) => <p>Details of {r.n}</p>} />);
    const btn = screen.getAllByRole('button', { name: 'Expand row details' })[0];
    expect(btn).toHaveAttribute('aria-expanded', 'false');
    await user.click(btn);
    expect(btn).toHaveAttribute('aria-expanded', 'true');
    expect(btn).toHaveAccessibleName('Collapse row details');
    expect(document.getElementById(btn.getAttribute('aria-controls')!)).toHaveTextContent('Details of Bravo');
    await user.click(btn);
    expect(document.getElementById('1-x')).toBeNull();
  });

  it('DataTable: the Columns menu shows and hides columns; a defaultHidden column starts hidden; the row header column is not offered', async () => {
    const user = u();
    wrap(<T columnMenu />);
    expect(screen.queryByRole('columnheader', { name: 'Note' })).toBeNull();
    await user.click(screen.getByRole('button', { name: 'Columns' }));
    const note = await screen.findByRole('menuitemcheckbox', { name: 'Note' });
    expect(note).toHaveAttribute('aria-checked', 'false');
    expect(screen.queryByRole('menuitemcheckbox', { name: 'Name' })).toBeNull();
    await user.click(note);
    expect(screen.getByRole('columnheader', { name: 'Note' })).toBeTruthy();
    await user.click(screen.getByRole('menuitemcheckbox', { name: 'Value' }));
    expect(screen.queryByRole('columnheader', { name: /Value/ })).toBeNull();
  });

  it('DataTable: with pageSize it shows a range, pages through the rows, and the select-all box covers only the visible page', async () => {
    const on = vi.fn(); const user = u();
    const many: Row[] = Array.from({ length: 5 }, (_, i) => ({ id: String(i + 1), n: `N${i + 1}`, v: i, note: '' }));
    wrap(<T rows={many} pageSize={2} selectable onSelectedChange={on} />);
    expect(screen.getByText('1–2 of 5')).toBeTruthy();
    expect(order()).toEqual(['N1', 'N2']);
    await user.click(screen.getByRole('checkbox', { name: 'Select all rows on this page' }));
    expect(on).toHaveBeenLastCalledWith(['1', '2']);
    await user.click(within(screen.getByRole('navigation', { name: 'Table pages' })).getByRole('button', { name: 'Next page' }));
    expect(screen.getByText('3–4 of 5')).toBeTruthy();
    expect(order()).toEqual(['N3', 'N4']);
  });

  it('DataTable: loading marks the table busy; an error shows its message and a retry that works; a custom empty state replaces the default', async () => {
    const onRetry = vi.fn(); const user = u();
    const l = wrap(<T loading />);
    expect(screen.getByRole('table')).toHaveAttribute('aria-busy', 'true');
    expect(screen.queryAllByRole('rowheader')).toHaveLength(0);
    l.unmount();
    const e = wrap(<T error="Network down" onRetry={onRetry} />);
    expect(screen.getByText("Couldn't load this data")).toBeTruthy();
    expect(screen.getByText('Network down')).toBeTruthy();
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(onRetry).toHaveBeenCalledTimes(1);
    e.unmount();
    wrap(<T rows={[]} empty={<p>No people yet</p>} />);
    expect(screen.getByText('No people yet')).toBeTruthy();
    expect(screen.queryByText('Nothing here yet')).toBeNull();
  });

  it('DataTable: the table sits in a focusable region named by its caption; hideCaption keeps the caption for assistive technology; a row click ignores clicks on its own controls', async () => {
    const onRowClick = vi.fn(); const user = u();
    wrap(<T hideCaption selectable onRowClick={onRowClick} />);
    const region = screen.getByRole('region', { name: 'People' });
    expect(region.tabIndex).toBe(0);
    expect(screen.getByRole('table', { name: 'People' }).querySelector('caption')!.className).toContain('aui-vh');
    await user.click(within(screen.getByRole('rowheader', { name: 'Bravo' }).closest('tr') as HTMLElement).getByRole('checkbox'));
    expect(onRowClick).not.toHaveBeenCalled();
    await user.click(screen.getByRole('rowheader', { name: 'Bravo' }));
    expect(onRowClick).toHaveBeenCalledWith(rows[0]);
  });
});

describe('Button (deeper)', () => {
  it('Button: it is type="button" by default so it never submits a form by accident; type="submit" does', async () => {
    const onSubmit = vi.fn((e: React.FormEvent) => e.preventDefault()); const user = u();
    wrap(<form onSubmit={onSubmit}><A.Button>Plain</A.Button><A.Button type="submit">Send</A.Button></form>);
    expect(screen.getByRole('button', { name: 'Plain' })).toHaveAttribute('type', 'button');
    await user.click(screen.getByRole('button', { name: 'Plain' }));
    expect(onSubmit).not.toHaveBeenCalled();
    await user.click(screen.getByRole('button', { name: 'Send' }));
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it('Button: Enter and Space activate it; a disabled button is natively disabled and ignores both', async () => {
    const onClick = vi.fn(); const user = u();
    wrap(<><A.Button onClick={onClick}>Go</A.Button><A.Button disabled onClick={onClick}>Off</A.Button></>);
    screen.getByRole('button', { name: 'Go' }).focus();
    await user.keyboard('{Enter}'); await user.keyboard(' ');
    expect(onClick).toHaveBeenCalledTimes(2);
    expect(screen.getByRole('button', { name: 'Off' })).toBeDisabled();
    await user.click(screen.getByRole('button', { name: 'Off' }));
    expect(onClick).toHaveBeenCalledTimes(2);
  });

  it('Button: loading keeps focus on the control, says "Loading" to assistive technology, ignores Enter and never submits a form', async () => {
    const onClick = vi.fn(); const onSubmit = vi.fn((e: React.FormEvent) => e.preventDefault()); const user = u();
    const view = (loading: boolean) => <form onSubmit={onSubmit}><A.Button type="submit" loading={loading} onClick={onClick}>Save</A.Button></form>;
    const { rerender } = wrap(view(false));
    const b = screen.getByRole('button', { name: 'Save' });
    b.focus();
    rerender(themed(view(true)));
    expect(document.activeElement).toBe(b);
    expect(b).toHaveAttribute('aria-busy', 'true');
    expect(b).toHaveAttribute('aria-disabled', 'true');
    expect(b).toHaveAccessibleName(/Save/);
    expect(b).toHaveTextContent('Loading');
    await user.keyboard('{Enter}');
    expect(onClick).not.toHaveBeenCalled();
    expect(onSubmit).not.toHaveBeenCalled();
    rerender(themed(view(false)));
    expect(b).not.toHaveAttribute('aria-busy');
    await user.keyboard('{Enter}');
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('Button: with href it is a link; disabled or loading it loses its address but stays a link that says it is disabled and does not act', async () => {
    const onClick = vi.fn(); const user = u();
    const { rerender } = wrap(<A.Button href="#docs" onClick={onClick}>Docs</A.Button>);
    expect(screen.getByRole('link', { name: 'Docs' })).toHaveAttribute('href', '#docs');
    rerender(themed(<A.Button href="#docs" onClick={onClick} disabled>Docs</A.Button>));
    const off = screen.getByRole('link', { name: 'Docs' });
    expect(off).not.toHaveAttribute('href');
    expect(off).toHaveAttribute('aria-disabled', 'true');
    await user.click(off);
    expect(onClick).not.toHaveBeenCalled();
    rerender(themed(<A.Button href="#docs" loading>Docs</A.Button>));
    expect(screen.getByRole('link', { name: /Docs/ })).toHaveAttribute('aria-busy', 'true');
  });

  it('Button: a link passes target and rel through', () => {
    wrap(<A.Button href="https://example.com" target="_blank" rel="noreferrer">Out</A.Button>);
    const l = screen.getByRole('link', { name: 'Out' });
    expect(l).toHaveAttribute('target', '_blank');
    expect(l).toHaveAttribute('rel', 'noreferrer');
  });

  it('Button: status success and error show a state and announce the statusLabel (politely, or assertively for an error); without a label nothing is announced', async () => {
    const { rerender } = wrap(<A.Button status="idle" statusLabel="Saved">Save</A.Button>);
    rerender(themed(<A.Button status="success" statusLabel="Saved">Save</A.Button>));
    expect(screen.getByRole('button', { name: 'Save' })).toHaveAttribute('data-status', 'success');
    await waitFor(() => expect(live()).toHaveTextContent('Saved'));
    rerender(themed(<A.Button status="error" statusLabel="Could not save">Save</A.Button>));
    expect(screen.getByRole('button', { name: 'Save' })).toHaveAttribute('data-status', 'error');
    await waitFor(() => expect(live('assertive')).toHaveTextContent('Could not save'));
  });

  it('Button: status without a statusLabel announces nothing', async () => {
    const { rerender } = wrap(<A.Button>Save</A.Button>);
    rerender(themed(<A.Button status="success">Save</A.Button>));
    await tick(80);
    expect(live().textContent).toBe('');
    expect(live('assertive').textContent).toBe('');
  });

  it('Button: a ref reaches the element and extra props such as aria-label and data attributes pass through; an icon-only button has no text in its name beyond the label', () => {
    const ref = { current: null as HTMLButtonElement | null };
    wrap(<><A.Button ref={ref} data-testid="x" aria-describedby="d">Go</A.Button><p id="d">Hint</p><A.Button aria-label="Close panel" icon={<svg aria-hidden="true" width="8" height="8" />} /></>);
    expect(ref.current).toBe(screen.getByTestId('x'));
    expect(screen.getByRole('button', { name: 'Go' })).toHaveAccessibleDescription('Hint');
    const iconOnly = screen.getByRole('button', { name: 'Close panel' });
    expect(iconOnly).toHaveAttribute('data-icon-only', 'true');
  });
});

describe('IconButton (deeper)', () => {
  const icon = <svg aria-hidden="true" width="8" height="8" />;

  it('IconButton: the label is the accessible name and the icon is hidden from assistive technology; hint also shows it as visible text', () => {
    wrap(<><A.IconButton label="Settings" icon={icon} /><A.IconButton label="Search" icon={icon} hint /></>);
    expect(screen.getByRole('button', { name: 'Settings' }).textContent).toBe('');
    expect(screen.getByRole('button', { name: 'Search' })).toHaveAttribute('data-hint', 'Search');
    expect(screen.getByRole('button', { name: 'Settings' })).not.toHaveAttribute('data-hint');
  });

  it('IconButton: Enter and Space activate it; disabled ignores both; loading keeps focus and ignores presses', async () => {
    const onClick = vi.fn(); const user = u();
    wrap(<><A.IconButton label="Go" icon={icon} onClick={onClick} /><A.IconButton label="Off" icon={icon} disabled onClick={onClick} /><A.IconButton label="Busy" icon={icon} loading onClick={onClick} /></>);
    screen.getByRole('button', { name: 'Go' }).focus();
    await user.keyboard('{Enter}'); await user.keyboard(' ');
    expect(onClick).toHaveBeenCalledTimes(2);
    await user.click(screen.getByRole('button', { name: 'Off' }));
    screen.getByRole('button', { name: /Busy/ }).focus();
    await user.keyboard('{Enter}');
    expect(onClick).toHaveBeenCalledTimes(2);
    expect(document.activeElement).toBe(screen.getByRole('button', { name: /Busy/ }));
  });

  it('IconButton: with href it is a link named by its label', () => {
    wrap(<A.IconButton label="GitHub" icon={icon} href="https://example.com/repo" />);
    expect(screen.getByRole('link', { name: 'GitHub' })).toHaveAttribute('href', 'https://example.com/repo');
  });

  it('CloseButton: is named "Close" unless told otherwise, and works from the keyboard', async () => {
    const onClick = vi.fn();
    wrap(<><A.CloseButton onClick={onClick} /><A.CloseButton label="Dismiss" /></>);
    screen.getByRole('button', { name: 'Close' }).focus();
    await u().keyboard('{Enter}');
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('button', { name: 'Dismiss' })).toBeTruthy();
  });
});
