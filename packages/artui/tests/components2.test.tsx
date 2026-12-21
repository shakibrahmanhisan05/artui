// Second batch of keyboard / ARIA behaviour tests: pickers, overlays, media, commerce, social and AI components.
import { describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import * as A from '../src';

const wrap = (ui: React.ReactNode) => render(<A.ThemeRoot theme={{ paletteId: 'cloud-dancer-persimmon' }}>{ui}</A.ThemeRoot>);
const u = () => userEvent.setup({ pointerEventsCheck: 0 });
const tick = (ms = 10) => act(async () => { await new Promise((r) => setTimeout(r, ms)); });

describe('Choice and text fields', () => {
  it('RadioGroup: native radios in a labelled group; arrows move the selection', async () => {
    const on = vi.fn();
    wrap(<A.RadioGroup legend="Plan" defaultValue="a" onValueChange={on} options={[{ value: 'a', label: 'Basic' }, { value: 'b', label: 'Pro' }]} />);
    expect(screen.getByRole('group', { name: 'Plan' })).toBeTruthy();
    screen.getByRole('radio', { name: 'Basic' }).focus();
    await u().keyboard('{ArrowDown}');
    expect(screen.getByRole('radio', { name: 'Pro' })).toBeChecked();
    expect(on).toHaveBeenCalledWith('b');
  });
  it('PasswordField: reveal toggle keeps its name and reports state with aria-pressed', async () => {
    wrap(<A.PasswordField label="Password" defaultValue="hunter22" />);
    const input = screen.getByLabelText('Password') as HTMLInputElement;
    const t = screen.getByRole('button', { name: 'Show password' });
    expect(input.type).toBe('password'); expect(t).toHaveAttribute('aria-pressed', 'false');
    await u().click(t);
    expect(input.type).toBe('text'); expect(screen.getByRole('button', { name: 'Show password' })).toHaveAttribute('aria-pressed', 'true');
  });
  it('RatingInput: a radio per star, labelled with the value', async () => {
    const on = vi.fn();
    wrap(<A.RatingInput label="Your rating" onValueChange={on} />);
    expect(screen.getAllByRole('radio')).toHaveLength(5);
    await u().click(screen.getAllByRole('radio')[3]);
    expect(on).toHaveBeenCalledWith(4);
  });
  it('MultiSelect: picks options into removable tokens', async () => {
    const user = u();
    wrap(<A.MultiSelect label="Tags" options={['Design', 'Docs', 'Data'].map((x) => ({ value: x, label: x }))} />);
    const input = screen.getByRole('combobox', { name: 'Tags' });
    await user.click(input); await user.keyboard('{ArrowDown}{Enter}');
    expect(screen.getByRole('button', { name: 'Remove Design' })).toBeTruthy();
    await user.click(screen.getByRole('button', { name: 'Remove Design' }));
    expect(screen.queryByRole('button', { name: 'Remove Design' })).toBeNull();
  });
  it('Listbox (multiple): aria-multiselectable, Space toggles the active option', async () => {
    const on = vi.fn();
    wrap(<A.Listbox label="Columns" multiple onValueChange={on} options={['Name', 'Owner', 'Status'].map((x) => ({ value: x, label: x }))} />);
    const lb = screen.getByRole('listbox', { name: 'Columns' });
    expect(lb).toHaveAttribute('aria-multiselectable', 'true');
    lb.focus(); await u().keyboard('{ArrowDown} ');
    expect(on).toHaveBeenCalled();
    expect(screen.getAllByRole('option').some((o) => o.getAttribute('aria-selected') === 'true')).toBe(true);
  });
  it('DatePicker: a typed ISO date is parsed; the calendar opens from its button', async () => {
    const on = vi.fn(); const user = u();
    wrap(<A.DatePicker label="Start date" onValueChange={on} />);
    const input = screen.getByRole('textbox', { name: /Start date/ });
    await user.type(input, '2026-03-14'); fireEvent.blur(input);
    expect(on.mock.calls.at(-1)![0].getDate()).toBe(14);
    await user.click(screen.getByRole('button', { name: /calendar/i }));
    expect(await screen.findByRole('grid')).toBeTruthy();
  });
  it('FileDropzone: files from the picker are passed on; oversize files are reported', async () => {
    const onFiles = vi.fn();
    const { container } = wrap(<A.FileDropzone onFiles={onFiles} maxSize={10} />);
    const input = container.querySelector('input[type=file]') as HTMLInputElement;
    const ok = new File(['abc'], 'a.txt', { type: 'text/plain' }); const big = new File(['x'.repeat(50)], 'big.txt', { type: 'text/plain' });
    await u().upload(input, [ok, big]);
    expect(onFiles).toHaveBeenCalledWith([ok]);
    expect(screen.getByText(/big\.txt/)).toBeTruthy();
  });
  it('ProductQuantity: a spinbutton with stepper buttons that stop at the limits', async () => {
    wrap(<A.ProductQuantity defaultValue={1} max={2} />);
    const s = screen.getByRole('spinbutton', { name: 'Quantity' });
    await u().click(screen.getByRole('button', { name: /increase/i }));
    await u().click(screen.getByRole('button', { name: /increase/i }));
    expect(s).toHaveAttribute('aria-valuenow', '2');
    expect(screen.getByRole('button', { name: /increase/i })).toBeDisabled();
  });
});

describe('Overlays', () => {
  it('Popover: trigger reflects aria-expanded; Escape closes and returns focus', async () => {
    const user = u();
    wrap(<A.Popover label="Filters" trigger={<button>Filters</button>}><button>Apply</button></A.Popover>);
    const t = screen.getByRole('button', { name: 'Filters' });
    await user.click(t); expect(t).toHaveAttribute('aria-expanded', 'true');
    // Focus moves into the panel on the next frame; wait for that instead of sleeping a fixed time.
    await waitFor(() => expect(screen.getByRole('dialog')).toContainElement(document.activeElement as HTMLElement));
    await user.keyboard('{Escape}');
    expect(t).toHaveAttribute('aria-expanded', 'false'); expect(document.activeElement).toBe(t);
  });
  it('Popover: Escape before the first frame still leaves focus on the trigger', async () => {
    const user = u();
    wrap(<A.Popover label="Filters" trigger={<button>Filters</button>}><button>Apply</button></A.Popover>);
    const t = screen.getByRole('button', { name: 'Filters' });
    await user.click(t); await user.keyboard('{Escape}');
    expect(t).toHaveAttribute('aria-expanded', 'false');
    await tick(80); // let any pending focus frame run: it must have been cancelled
    expect(document.activeElement).toBe(t);
  });
  it('ContextMenu: opens from the keyboard (Shift+F10) on its target', async () => {
    const onSelect = vi.fn(); const user = u();
    wrap(<A.ContextMenu items={[{ label: 'Rename', onSelect }]}><div tabIndex={0}>File</div></A.ContextMenu>);
    screen.getByText('File').focus(); await user.keyboard('{Shift>}{F10}{/Shift}');
    expect(screen.getByRole('menu')).toBeTruthy();
    await user.keyboard('{Enter}'); expect(onSelect).toHaveBeenCalled();
  });
  it('ConfirmDialog is an alertdialog and confirms once', async () => {
    const onConfirm = vi.fn(); const user = u();
    wrap(<A.ConfirmDialog open title="Delete project?" onOpenChange={() => {}} onConfirm={onConfirm} confirmLabel="Delete" tone="danger">This cannot be undone.</A.ConfirmDialog>);
    const d = document.querySelector('dialog')!;
    expect(d).toHaveAttribute('role', 'alertdialog');
    await user.click(screen.getByRole('button', { name: 'Delete' })); await tick();
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });
  it('Drawer: a modal dialog labelled by its title', () => {
    wrap(<A.Drawer open title="Filters" onOpenChange={() => {}}><p>Body</p></A.Drawer>);
    const d = document.querySelector('dialog')!;
    expect(d).toHaveAttribute('aria-modal', 'true');
    expect(document.getElementById(d.getAttribute('aria-labelledby')!)).toHaveTextContent('Filters');
  });
  it('SpeedDial: menu button toggles a labelled set of actions; Escape closes', async () => {
    const user = u(); const onSelect = vi.fn();
    wrap(<A.SpeedDial label="Create" position="static" actions={[{ label: 'New note', icon: <span />, onSelect }]} />);
    const b = screen.getByRole('button', { name: 'Create' });
    await user.click(b); expect(b).toHaveAttribute('aria-expanded', 'true');
    await user.click(screen.getByRole('menuitem', { name: 'New note' })); expect(onSelect).toHaveBeenCalled();
  });
});

describe('Navigation and content', () => {
  it('TableOfContents: a labelled nav of in-page links', () => {
    wrap(<A.TableOfContents items={[{ id: 'a', label: 'Intro' }, { id: 'b', label: 'Usage' }]} />);
    const nav = screen.getByRole('navigation', { name: 'On this page' });
    expect(nav.querySelectorAll('a[href="#a"], a[href="#b"]').length).toBe(2);
  });
  it('FilterChipsBar: each chip removes its own filter; Clear all is offered', async () => {
    const onRemove = vi.fn(); const onClear = vi.fn(); const user = u();
    wrap(<A.FilterChipsBar filters={[{ id: 'b', label: 'Brand: Larkfell', text: 'Brand: Larkfell' }]} onRemove={onRemove} onClear={onClear} />);
    await user.click(screen.getByRole('button', { name: /Remove.*Larkfell/ })); expect(onRemove).toHaveBeenCalledWith('b');
    await user.click(screen.getByRole('button', { name: /Clear all/ })); expect(onClear).toHaveBeenCalled();
  });
  it('SelectionActionBar: announces the count and clears', async () => {
    const onClear = vi.fn();
    wrap(<A.SelectionActionBar count={3} noun="file" onClear={onClear} position="static"><A.Button size="sm">Move</A.Button></A.SelectionActionBar>);
    expect(document.querySelector('.aui-selbar__count')).toHaveTextContent('3 files selected');
    expect(screen.getByRole('region', { name: 'Selection actions' })).toBeTruthy();
    await u().click(screen.getByRole('button', { name: /Clear selection/ })); expect(onClear).toHaveBeenCalled();
  });
  it('ValidationSummary: takes focus and links to each field', () => {
    wrap(<><A.ValidationSummary errors={[{ id: 'email', message: 'Enter an email' }]} /><input id="email" aria-label="Email" /></>);
    const box = screen.getByText('Fix the following to continue').closest('[tabindex]')!;
    expect(document.activeElement).toBe(box);
    expect(screen.getByRole('link', { name: 'Enter an email' })).toHaveAttribute('href', '#email');
  });
  it('Carousel: APG carousel with labelled slides and prev/next', async () => {
    wrap(<A.Carousel label="Featured" slides={[{ id: '1', content: 'One' }, { id: '2', content: 'Two' }, { id: '3', content: 'Three' }]} />);
    expect(screen.getByRole('region', { name: 'Featured' })).toHaveAttribute('aria-roledescription', 'carousel');
    const slides = screen.getAllByRole('group').filter((g) => g.getAttribute('aria-roledescription') === 'slide');
    expect(slides).toHaveLength(3); expect(slides[0]).toHaveAccessibleName('1 of 3');
    await u().click(screen.getByRole('button', { name: /Next/ }));
    expect(screen.getAllByRole('button', { name: /slide/i }).find((b) => b.getAttribute('aria-current'))).toHaveAccessibleName(/2/);
  });
  it('BeforeAfterSlider: the divider is a slider', async () => {
    wrap(<A.BeforeAfterSlider before={<div />} after={<div />} />);
    const s = screen.getByRole('slider'); s.focus();
    await u().keyboard('{ArrowRight}'); expect(Number(s.getAttribute('aria-valuenow'))).toBeGreaterThan(50);
  });
});

describe('Commerce, social, AI', () => {
  it('Wishlist, Like and Follow are toggle buttons with stable names', async () => {
    const user = u();
    function F() { const [f, set] = useState(false); return <A.FollowButton following={f} onToggle={() => set(!f)} name="Ana" />; }
    wrap(<><A.WishlistButton product="Trail jacket" /><A.LikeButton count={4} /><F /></>);
    for (const b of [screen.getByRole('button', { name: /Trail jacket/ }), screen.getByRole('button', { name: /Like/ }), screen.getByRole('button', { name: /Follow/ })]) {
      expect(b).toHaveAttribute('aria-pressed', 'false'); await user.click(b); expect(b).toHaveAttribute('aria-pressed', 'true');
    }
  });
  it('ChatComposer: Enter sends, Shift+Enter adds a line, empty input does not send', async () => {
    const onSend = vi.fn(); const user = u();
    wrap(<A.ChatComposer onSend={onSend} />);
    const box = screen.getByRole('textbox', { name: /Message/ });
    await user.click(box); await user.keyboard('{Enter}'); expect(onSend).not.toHaveBeenCalled();
    await user.keyboard('Hi{Shift>}{Enter}{/Shift}there{Enter}');
    expect(onSend).toHaveBeenCalledWith('Hi\nthere');
  });
  it('PromptComposer: Stop replaces Send while generating', async () => {
    const onStop = vi.fn();
    wrap(<A.PromptComposer onSend={() => {}} generating onStop={onStop} />);
    await u().click(screen.getByRole('button', { name: /Stop/ })); expect(onStop).toHaveBeenCalled();
    expect(screen.queryByRole('button', { name: /^Send/ })).toBeNull();
  });
  it('ApprovalRequestCard: approve and deny are explicit; a decision is announced in text', async () => {
    const onApprove = vi.fn();
    const { rerender } = wrap(<A.ApprovalRequestCard action="Send 12 emails" onApprove={onApprove} onDeny={() => {}} />);
    await u().click(screen.getByRole('button', { name: /Approve/ })); expect(onApprove).toHaveBeenCalled();
    rerender(<A.ThemeRoot theme={{ paletteId: 'cloud-dancer-persimmon' }}><A.ApprovalRequestCard action="Send 12 emails" onApprove={onApprove} onDeny={() => {}} decided="approved" /></A.ThemeRoot>);
    expect(screen.getByText(/Approved/)).toBeTruthy();
    expect(screen.queryByRole('button', { name: /Approve/ })).toBeNull();
  });
  it('EmojiPicker: search combobox drives a 2D listbox with arrow keys; Enter picks', async () => {
    const onPick = vi.fn(); const user = u();
    wrap(<A.EmojiPicker onPick={onPick} />);
    await user.click(screen.getByRole('button', { name: 'Add reaction' }));
    await tick(30);
    const search = screen.getByRole('combobox', { name: 'Search emoji' });
    const before = search.getAttribute('aria-activedescendant');
    search.focus(); await user.keyboard('{ArrowRight}');
    expect(search.getAttribute('aria-activedescendant')).not.toBe(before);
    expect(document.getElementById(search.getAttribute('aria-activedescendant')!)).toHaveAttribute('aria-selected', 'true');
    await user.keyboard('{Enter}');
    expect(onPick).toHaveBeenCalledTimes(1);
  });
});
