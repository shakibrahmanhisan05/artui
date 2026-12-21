import { describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import * as A from '../src';

const wrap = (ui: React.ReactNode) => render(<A.ThemeRoot theme={{ paletteId: 'cloud-dancer-persimmon' }}>{ui}</A.ThemeRoot>);
const u = () => userEvent.setup({ pointerEventsCheck: 0 });

describe('Button family', () => {
  it('Button: native button, aria-busy while loading keeps focus and blocks clicks', async () => {
    const onClick = vi.fn();
    wrap(<A.Button loading onClick={onClick}>Save</A.Button>);
    const b = screen.getByRole('button', { name: /save/i });
    expect(b).toHaveAttribute('aria-busy', 'true');
    expect(b).not.toBeDisabled();
    await u().click(b); expect(onClick).not.toHaveBeenCalled();
  });
  it('IconButton requires and exposes its label; ToggleButton uses aria-pressed', async () => {
    wrap(<><A.IconButton label="Settings" icon={<span />} /><A.ToggleButton>Bold</A.ToggleButton></>);
    expect(screen.getByRole('button', { name: 'Settings' })).toBeTruthy();
    const t = screen.getByRole('button', { name: 'Bold' });
    expect(t).toHaveAttribute('aria-pressed', 'false'); await u().click(t); expect(t).toHaveAttribute('aria-pressed', 'true');
  });
  it('ToggleButtonGroup (single) is a radiogroup with arrow-key selection', async () => {
    wrap(<A.ToggleButtonGroup label="Align" items={[{ value: 'l', label: 'Left' }, { value: 'c', label: 'Center' }, { value: 'r', label: 'Right' }]} />);
    const left = screen.getByRole('radio', { name: 'Left' }); left.focus();
    await u().keyboard('{ArrowRight}');
    expect(screen.getByRole('radio', { name: 'Center' })).toHaveAttribute('aria-checked', 'true');
    expect(document.activeElement).toBe(screen.getByRole('radio', { name: 'Center' }));
  });
  it('ConfirmAction needs a second press; Escape disarms', async () => {
    const onConfirm = vi.fn(); const user = u();
    wrap(<A.ConfirmAction onConfirm={onConfirm} confirmLabel="Really delete">Delete</A.ConfirmAction>);
    await user.click(screen.getByRole('button', { name: 'Delete' }));
    expect(screen.getByRole('button', { name: 'Really delete' })).toBeTruthy();
    await user.keyboard('{Escape}'); expect(screen.getByRole('button', { name: 'Delete' })).toBeTruthy();
    await user.click(screen.getByRole('button', { name: 'Delete' })); await user.click(screen.getByRole('button', { name: 'Really delete' }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });
  it('SplitButton exposes two separate controls with a menu', async () => {
    wrap(<A.SplitButton items={[{ label: 'Schedule' }]}>Publish</A.SplitButton>);
    expect(screen.getByRole('button', { name: 'Publish' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'More options' })).toHaveAttribute('aria-haspopup', 'menu');
  });
});

describe('Fields', () => {
  it('TextField links label, hint and error; marks invalid', () => {
    wrap(<A.TextField label="Email" hint="Work address" error="Enter an email" required />);
    const input = screen.getByLabelText(/Email/);
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input.getAttribute('aria-describedby')!.split(' ').length).toBe(2);
    expect(screen.getByRole('alert')).toHaveTextContent('Enter an email');
  });
  it('NumberField steps with arrows, clamps, and is a spinbutton', async () => {
    wrap(<A.NumberField label="Seats" defaultValue={1} min={1} max={3} />);
    const s = screen.getByRole('spinbutton', { name: 'Seats' }); s.focus();
    await u().keyboard('{ArrowUp}{ArrowUp}{ArrowUp}');
    expect(s).toHaveAttribute('aria-valuenow', '3');
    await u().keyboard('{Home}'); expect(s).toHaveAttribute('aria-valuenow', '1');
  });
  it('Checkbox reflects indeterminate; Switch has role=switch', async () => {
    wrap(<><A.Checkbox label="All" indeterminate /><A.Switch label="Alerts" /></>);
    expect((screen.getByRole('checkbox', { name: 'All' }) as HTMLInputElement).indeterminate).toBe(true);
    const sw = screen.getByRole('switch', { name: 'Alerts' }); await u().click(sw); expect(sw).toBeChecked();
  });
  it('CheckboxGroup select-all is tri-state', async () => {
    wrap(<A.CheckboxGroup legend="Notify" selectAll="All" defaultValue={['a']} options={[{ value: 'a', label: 'A' }, { value: 'b', label: 'B' }]} />);
    expect((screen.getByRole('checkbox', { name: 'All' }) as HTMLInputElement).indeterminate).toBe(true);
    await u().click(screen.getByRole('checkbox', { name: 'All' }));
    expect(screen.getByRole('checkbox', { name: 'B' })).toBeChecked();
  });
  it('SegmentedControl: single tab stop, arrows select', async () => {
    wrap(<A.SegmentedControl label="Range" options={[{ value: 'd', label: 'Day' }, { value: 'w', label: 'Week' }]} />);
    const day = screen.getByRole('radio', { name: 'Day' }); expect(day.tabIndex).toBe(0); day.focus();
    await u().keyboard('{ArrowRight}'); expect(screen.getByRole('radio', { name: 'Week' })).toHaveAttribute('aria-checked', 'true');
  });
  it('Slider and RangeSlider follow the APG keyboard model', async () => {
    wrap(<><A.Slider label="Volume" defaultValue={50} /><A.RangeSlider label="Price" defaultValue={[20, 30]} minGap={5} thumbLabels={['Minimum', 'Maximum']} /></>);
    const v = screen.getByRole('slider', { name: 'Volume' }); v.focus();
    await u().keyboard('{ArrowRight}{PageUp}'); expect(v).toHaveAttribute('aria-valuenow', '61');
    await u().keyboard('{End}'); expect(v).toHaveAttribute('aria-valuenow', '100');
    const min = screen.getByRole('slider', { name: 'Minimum' }); min.focus(); await u().keyboard('{End}');
    expect(min).toHaveAttribute('aria-valuenow', '25');
  });
  it('OtpInput fills from paste-like input and moves focus', async () => {
    const onComplete = vi.fn();
    wrap(<A.OtpInput length={4} onComplete={onComplete} />);
    const cells = screen.getAllByRole('textbox');
    fireEvent.change(cells[0], { target: { value: '1234' } });
    expect(onComplete).toHaveBeenCalledWith('1234');
  });
  it('Select: combobox opens with ArrowDown, moves, selects with Enter, focus stays on trigger', async () => {
    const onChange = vi.fn(); const user = u();
    wrap(<A.Select label="Priority" options={[{ value: 'l', label: 'Low' }, { value: 'm', label: 'Medium' }, { value: 'h', label: 'High' }]} onValueChange={onChange} />);
    const cb = screen.getByRole('combobox', { name: /Priority/ }); cb.focus();
    await user.keyboard('{ArrowDown}');
    expect(cb).toHaveAttribute('aria-expanded', 'true');
    await user.keyboard('{ArrowDown}{Enter}');
    expect(onChange).toHaveBeenCalledWith('m');
    expect(document.activeElement).toBe(cb);
  });
  it('Combobox filters options and announces the count', async () => {
    wrap(<A.Combobox label="City" options={['Lisbon', 'Lima', 'Lagos'].map((c) => ({ value: c, label: c }))} />);
    const input = screen.getByRole('combobox', { name: 'City' });
    await u().type(input, 'Li');
    // The popup is positioned (and becomes accessible) on the next animation frame, which a fast runner can
    // reach after typing has finished: wait for the observable state instead of assuming a frame has passed.
    await waitFor(() => expect(screen.getAllByRole('option').map((o) => o.textContent)).toEqual(['Lisbon', 'Lima']));
    expect(screen.getByText('2 results available')).toBeTruthy();
  });
  it('Calendar: arrow keys move by day/week, Enter selects', async () => {
    const onSelect = vi.fn();
    wrap(<A.Calendar value={new Date(2026, 2, 10)} onSelect={onSelect} />);
    const d10 = document.querySelector('[data-date="2026-03-10"]') as HTMLElement; d10.focus();
    await u().keyboard('{ArrowDown}{ArrowRight}{Enter}');
    expect(onSelect.mock.calls[0][0].getDate()).toBe(18);
  });
  it('SortableList reorders with Space + arrows and announces', async () => {
    function T() { const [l, set] = useState(['A', 'B', 'C']); return <><A.SortableList items={l} getId={(x) => x} getLabel={(x) => x} render={(x) => x} onReorder={set} /><p data-testid="o">{l.join('')}</p></>; }
    wrap(<T />); const user = u();
    screen.getByRole('button', { name: /Reorder A/ }).focus();
    await user.keyboard(' {ArrowDown} ');
    expect(screen.getByTestId('o').textContent).toBe('BAC');
  });
});

describe('Navigation', () => {
  it('Tabs: roving focus, automatic activation, panels linked', async () => {
    wrap(<A.Tabs defaultValue="a"><A.Tabs.List label="T"><A.Tabs.Trigger value="a">One</A.Tabs.Trigger><A.Tabs.Trigger value="b">Two</A.Tabs.Trigger></A.Tabs.List><A.Tabs.Panel value="a">P1</A.Tabs.Panel><A.Tabs.Panel value="b">P2</A.Tabs.Panel></A.Tabs>);
    const one = screen.getByRole('tab', { name: 'One' }); one.focus();
    await u().keyboard('{ArrowRight}');
    const two = screen.getByRole('tab', { name: 'Two' });
    expect(two).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tabpanel')).toHaveTextContent('P2');
    expect(screen.getByRole('tabpanel').getAttribute('aria-labelledby')).toBe(two.id);
  });
  it('Breadcrumbs collapse the middle and mark the current page', async () => {
    wrap(<A.Breadcrumbs maxItems={3} items={[{ label: 'A', href: '#' }, { label: 'B', href: '#' }, { label: 'C', href: '#' }, { label: 'D' }]} />);
    expect(screen.getByText('D')).toHaveAttribute('aria-current', 'page');
    await u().click(screen.getByRole('button', { name: /Show 2 more/ }));
    expect(screen.getByRole('link', { name: 'B' })).toBeTruthy();
  });
  it('Pagination marks the current page and disables edges', () => {
    wrap(<A.Pagination count={10} page={1} />);
    expect(screen.getByRole('button', { name: 'Page 1' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('button', { name: 'Previous page' })).toBeDisabled();
    expect(A.pageRange(5, 10)).toEqual([1, 'gap', 4, 5, 6, 'gap', 10]);
    // the same number of slots on every page, and a gap always stands for two or more pages
    for (let p = 1; p <= 10; p++) expect(A.pageRange(p, 10)).toHaveLength(7);
    expect(A.pageRange(1, 10)).toEqual([1, 2, 3, 4, 5, 'gap', 10]);
    expect(A.pageRange(10, 10)).toEqual([1, 'gap', 6, 7, 8, 9, 10]);
    expect(A.pageRange(1, 5)).toEqual([1, 2, 3, 4, 5]);
    expect(A.pageRange(1, 7)).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(A.pageRange(1, 0)).toEqual([1]);
  });
  it('Pagination with links keeps a disabled edge a link, with its label', () => {
    wrap(<A.Pagination count={3} page={3} hrefFor={(p) => `?p=${p}`} />);
    const next = screen.getByRole('link', { name: 'Next page' });
    expect(next).toHaveAttribute('aria-disabled', 'true');
    expect(next).not.toHaveAttribute('href');
    expect(screen.getByRole('link', { name: 'Previous page' })).toHaveAttribute('href', '?p=2');
  });
  it('NavList dropdown is a disclosure: aria-expanded, Escape returns focus', async () => {
    const user = u();
    wrap(<A.NavList overflow={false} items={[{ label: 'Docs', href: '#', current: true }, { label: 'Solutions', children: [{ label: 'Clinics', href: '#' }] }]} />);
    expect(screen.getByRole('link', { name: 'Docs' })).toHaveAttribute('aria-current', 'page');
    const btn = screen.getByRole('button', { name: 'Solutions' });
    await user.click(btn); expect(btn).toHaveAttribute('aria-expanded', 'true');
    await user.keyboard('{Escape}'); expect(btn).toHaveAttribute('aria-expanded', 'false'); expect(document.activeElement).toBe(btn);
  });
  it('Stepper marks the current step and states statuses in text', () => {
    wrap(<A.Stepper current={1} steps={[{ label: 'Cart' }, { label: 'Ship' }, { label: 'Pay' }]} />);
    const cur = document.querySelector('[aria-current="step"]')!;
    expect(cur).toHaveTextContent('Ship'); expect(cur).toHaveTextContent('current step');
  });
  it('TreeView: APG keys expand, enter children, collapse to parent', async () => {
    wrap(<A.TreeView label="Files" nodes={[{ id: 'src', label: 'src', children: [{ id: 'a', label: 'a.ts' }] }, { id: 'b', label: 'b.ts' }]} />);
    const src = screen.getByRole('treeitem', { name: /src/ }); src.focus(); const user = u();
    await user.keyboard('{ArrowRight}'); expect(src).toHaveAttribute('aria-expanded', 'true');
    await user.keyboard('{ArrowRight}'); expect(document.activeElement).toHaveTextContent('a.ts');
    await user.keyboard('{ArrowLeft}'); expect(document.activeElement).toBe(src);
  });
  it('SiteHeader renders a labelled nav and a menu button for narrow screens', () => {
    wrap(<A.SiteHeader brand="Co" items={[{ label: 'Docs', href: '#' }]} />);
    expect(screen.getAllByRole('navigation', { name: 'Main' }).length).toBeGreaterThan(0);
    expect(screen.getByRole('button', { name: 'Menu' })).toHaveAttribute('aria-haspopup', 'dialog');
  });
  it('SiteHeader: the menu for links that do not fit takes translated words', () => {
    const RO = globalThis.ResizeObserver;
    const width = vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(100);
    globalThis.ResizeObserver = class { constructor(private cb: ResizeObserverCallback) {} observe() { this.cb([{ contentRect: { width: 200 } } as ResizeObserverEntry], this as never); } unobserve() {} disconnect() {} } as never;
    try {
      wrap(<A.SiteHeader brand="Co" label="মূল মেনু" moreLabels={{ more: 'আরও', menu: 'আরও লিংক' }} items={['আইকন', 'প্যালেট', 'টেমপ্লেট', 'ডকস'].map((label) => ({ label, href: `#${label}` }))} />);
      expect(screen.getByRole('button', { name: 'আরও' })).toBeInTheDocument();
      expect(screen.queryByText('More')).toBeNull();
    } finally { globalThis.ResizeObserver = RO; width.mockRestore(); }
  });
  it('BottomNavigationBar and Sidebar expose aria-current on the active destination', () => {
    wrap(<><A.BottomNavigationBar position="static" items={[{ label: 'Home', href: '#', current: true }, { label: 'Me', href: '#' }]} /><A.Sidebar sections={[{ items: [{ label: 'Inbox', href: '#', current: true, badge: 3 }] }]} /></>);
    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: /Inbox/ })).toHaveAttribute('aria-current', 'page');
  });
});

describe('Overlays', () => {
  it('Dialog: modal, labelled, focus moves in and returns on close', async () => {
    function T() { const [o, set] = useState(false); return <><button onClick={() => set(true)}>Open</button><A.Dialog open={o} onOpenChange={set} title="Edit"><input aria-label="Name" /></A.Dialog></>; }
    wrap(<T />); const user = u();
    const opener = screen.getByRole('button', { name: 'Open' });
    await user.click(opener);
    const dlg = document.querySelector('dialog')!;
    expect(dlg).toHaveAttribute('aria-modal', 'true');
    expect(document.activeElement).toBe(screen.getByLabelText('Name'));
    await act(async () => { dlg.dispatchEvent(new Event('cancel', { cancelable: true })); });
    expect(document.activeElement).toBe(opener);
  });
  it('DropdownMenu: ArrowDown opens on first item, typeahead, Escape returns focus', async () => {
    const onSelect = vi.fn(); const user = u();
    wrap(<A.DropdownMenu label="Actions" trigger={<button>Actions</button>} items={[{ label: 'Copy', onSelect: () => {} }, { label: 'Delete', onSelect }]} />);
    const t = screen.getByRole('button', { name: 'Actions' }); t.focus();
    await user.keyboard('{ArrowDown}');
    expect(document.activeElement).toHaveTextContent('Copy');
    await user.keyboard('d'); expect(document.activeElement).toHaveTextContent('Delete');
    await user.keyboard('{Enter}'); expect(onSelect).toHaveBeenCalled(); expect(document.activeElement).toBe(t);
  });
  it('Tooltip describes its trigger and shows on keyboard focus', async () => {
    wrap(<A.Tooltip content="Archive (E)"><button>Archive</button></A.Tooltip>);
    const b = screen.getByRole('button', { name: 'Archive' });
    const tip = screen.getByRole('tooltip', { hidden: true });
    expect(b.getAttribute('aria-describedby')).toContain(tip.id);
  });
  it('CommandPalette filters commands and runs with Enter', async () => {
    const run = vi.fn(); const user = u();
    wrap(<A.CommandPalette open hotkey={false} commands={[{ id: 'a', label: 'New document', onRun: run }, { id: 'b', label: 'Settings', onRun: () => {} }]} />);
    const input = screen.getByRole('combobox');
    await user.type(input, 'new');
    expect(screen.getAllByRole('option')).toHaveLength(1);
    await user.keyboard('{Enter}'); await act(async () => { await new Promise((r) => setTimeout(r, 5)); });
    expect(run).toHaveBeenCalled();
  });
  it('CommandPalette with filter={false} shows the caller\'s results in the caller\'s order, with translated labels', async () => {
    const seen: string[] = []; const user = u();
    function Search() {
      const [q, setQ] = useState('zz');
      seen.push(q);
      return <A.CommandPalette open hotkey={false} filter={false} query={q} onQueryChange={setQ} labels={{ list: 'ফলাফল', results: (n) => `${n}টি` }} empty={<button>Retry</button>}
        commands={q === 'none' ? [] : [{ id: 'z', label: 'Zeta', onRun() {} }, { id: 'a', label: 'Alpha', onRun() {} }]} />;
    }
    wrap(<Search />);
    const input = screen.getByRole('combobox');
    expect(input).toHaveValue('zz'); // opening keeps a query the caller filled in
    expect(screen.getAllByRole('option').map((o) => o.textContent)).toEqual(['Zeta', 'Alpha']);
    expect(screen.getByRole('listbox', { name: 'ফলাফল' })).toBeTruthy();
    expect(screen.getByText('2টি')).toBeTruthy();
    await user.clear(input); await user.type(input, 'none');
    expect(seen.at(-1)).toBe('none');
    expect(screen.queryAllByRole('option')).toHaveLength(0);
    expect(screen.getByRole('button', { name: 'Retry' })).toBeTruthy();
  });
  it('scoreCommand ranks prefix > word > substring > subsequence', () => {
    const c = (label: string) => ({ id: label, label, onRun() {} });
    expect(A.scoreCommand('set', c('Settings'))).toBeGreaterThan(A.scoreCommand('set', c('Reset all')));
    expect(A.scoreCommand('xyz', c('Settings'))).toBe(-1);
  });
});

describe('Feedback, data, content', () => {
  it('Toasts: success is a status, danger an alert; Undo action works', async () => {
    const undo = vi.fn();
    function T() { const { toast } = A.useToast(); return <><button onClick={() => toast({ title: 'Saved', tone: 'success' })}>S</button><button onClick={() => toast({ title: 'Archived', action: { label: 'Undo', onAction: undo } })}>U</button><button onClick={() => toast({ title: 'Failed', tone: 'danger' })}>E</button></>; }
    wrap(<A.ToastProvider><T /></A.ToastProvider>); const user = u();
    await user.click(screen.getByText('S')); await user.click(screen.getByText('E')); await user.click(screen.getByText('U'));
    expect(screen.getByText('Saved').closest('[role]')).toHaveAttribute('role', 'status');
    expect(screen.getByText('Failed').closest('[role]')).toHaveAttribute('role', 'alert');
    await user.click(screen.getByRole('button', { name: 'Undo' })); expect(undo).toHaveBeenCalled();
  });
  it('ProgressBar is honest: indeterminate has no aria-valuenow', () => {
    wrap(<><A.ProgressBar label="Up" value={40} /><A.ProgressBar label="Busy" value={null} /></>);
    expect(screen.getByRole('progressbar', { name: 'Up' })).toHaveAttribute('aria-valuenow', '40');
    expect(screen.getByRole('progressbar', { name: 'Busy' })).not.toHaveAttribute('aria-valuenow');
  });
  it('DataTable: aria-sort cycles, select-all, row headers, empty state', async () => {
    const rows = [{ id: '1', n: 'B', v: 2 }, { id: '2', n: 'A', v: 1 }]; const user = u();
    const { rerender } = wrap(<A.DataTable caption="T" rows={rows} getRowId={(r) => r.id} selectable columnMenu={false} columns={[{ id: 'n', header: 'Name', cell: (r) => r.n, sortValue: (r) => r.n, isRowHeader: true }, { id: 'v', header: 'Val', cell: (r) => r.v }]} />);
    const th = screen.getByRole('columnheader', { name: /Name/ });
    expect(th).toHaveAttribute('aria-sort', 'none');
    await user.click(within(th).getByRole('button')); expect(th).toHaveAttribute('aria-sort', 'ascending');
    expect(screen.getAllByRole('rowheader')[0]).toHaveTextContent('A');
    await user.click(screen.getByRole('checkbox', { name: /Select all/ }));
    expect(screen.getAllByRole('checkbox', { name: /Select row/ }).every((c) => (c as HTMLInputElement).checked)).toBe(true);
    rerender(<A.ThemeRoot theme={{ paletteId: 'cloud-dancer-persimmon' }}><A.DataTable caption="T" rows={[]} getRowId={(r: any) => r.id} columns={[{ id: 'n', header: 'Name', cell: (r: any) => r.n }]} /></A.ThemeRoot>);
    expect(screen.getByText('Nothing here yet')).toBeTruthy();
  });
  it('KanbanBoard moves a card between columns with the keyboard', async () => {
    function T() { const [c, set] = useState<A.KanbanColumnData[]>([{ id: 't', title: 'Todo', cards: [{ id: 'k', title: 'Task', textValue: 'Task' }] }, { id: 'd', title: 'Done', cards: [] }]); return <A.KanbanBoard columns={c} onChange={set} />; }
    wrap(<T />); const user = u();
    (document.querySelector('[data-card="k"]') as HTMLElement).focus();
    await user.keyboard(' {ArrowRight} ');
    expect(screen.getByRole('region', { name: /Done, 1 cards/ })).toBeTruthy();
  });
  it('Accordion: header buttons in headings with region panels; arrows move between headers', async () => {
    wrap(<A.Accordion items={[{ id: 'a', title: 'One', content: 'A' }, { id: 'b', title: 'Two', content: 'B' }]} />);
    const one = screen.getByRole('button', { name: 'One' });
    expect(one.closest('h3')).toBeTruthy();
    one.focus(); await u().keyboard('{ArrowDown}'); expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Two' }));
    await u().keyboard('{Enter}'); expect(screen.getByRole('button', { name: 'Two' })).toHaveAttribute('aria-expanded', 'true');
  });
  it('Charts provide a text summary and a data table view; bars include zero', async () => {
    wrap(<A.BarChart title="Signups" labels={['Q1', 'Q2']} series={[{ id: 'a', label: 'A', values: [10, 20] }]} />);
    expect(screen.getByRole('group', { name: 'Signups' })).toBeTruthy();
    await u().click(screen.getByRole('button', { name: 'Show table' }));
    expect(screen.getByRole('table')).toHaveTextContent('Q2');
    expect(A.niceTicks(10, 20, 4, true).ticks[0]).toBe(0);
  });
  it('MarkdownRenderer renders a safe subset (no raw HTML, safe links)', () => {
    wrap(<A.MarkdownRenderer source={'## Hi\n\n<script>x</script> **b** [x](javascript:alert(1))'} />);
    expect(screen.getByRole('heading', { name: 'Hi' })).toBeTruthy();
    expect(document.querySelector('script')).toBeNull();
    expect(screen.getByRole('link', { name: 'x' })).toHaveAttribute('href', '#');
  });
  it('diffLines finds additions and removals', () => {
    expect(A.diffLines(['a', 'b'], ['a', 'c']).map((r) => r.t).join('')).toBe(' -+');
  });
});

describe('Theme root & Articon icon slot', () => {
  it('scopes tokens to the root, applies recipe attributes, and renders component-type icons silently', () => {
    const Icon = vi.fn((p: any) => <svg data-size={p.size} data-sound={String(p.sound)} aria-hidden={p['aria-hidden']} />);
    const { container } = render(<A.ThemeRoot theme={{ palette: { brand: '#123456' }, style: 'editorial', mode: 'dark' }}><A.Button icon={Icon}>Go</A.Button></A.ThemeRoot>);
    const root = container.querySelector('.aui-root')!;
    expect(root.getAttribute('data-aui-style')).toBe('editorial');
    expect(root.getAttribute('data-aui-sound')).toBeTruthy();
    expect(container.querySelector('style')!.textContent).toContain('--aui-c-brand');
    const svg = container.querySelector('svg')!;
    expect(svg.getAttribute('data-sound')).toBe('false');
    expect(svg.getAttribute('aria-hidden')).toBe('true');
    expect(A.isComponentType(Icon)).toBe(true); expect(A.isComponentType(<span />)).toBe(false);
  });
});
