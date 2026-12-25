// Third batch: the components that completed the catalogue — QR, masking, grids, pickers, panels, documents.
import { describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import * as A from '../src';

const wrap = (ui: React.ReactNode) => render(<A.ThemeRoot theme={{ paletteId: 'cloud-dancer-persimmon' }}>{ui}</A.ThemeRoot>);
const u = () => userEvent.setup({ pointerEventsCheck: 0 });
const tick = (ms = 30) => act(async () => { await new Promise((r) => setTimeout(r, ms)); });

describe('Pure helpers', () => {
  it('encodeQr: version sizes, finder patterns and ECC levels', () => {
    const q = A.encodeQr('HELLO WORLD', 'M');
    expect(q.version).toBe(1); expect(q.size).toBe(21);
    // Finder pattern: a dark 7×7 ring with a dark 3×3 centre in three corners.
    for (const [r0, c0] of [[0, 0], [0, 14], [14, 0]]) {
      for (let i = 0; i < 7; i++) { expect(q.modules[r0][c0 + i]).toBe(true); expect(q.modules[r0 + 6][c0 + i]).toBe(true); }
      expect(q.modules[r0 + 1][c0 + 1]).toBe(false); expect(q.modules[r0 + 3][c0 + 3]).toBe(true);
    }
    const long = 'https://northwind.io/tickets/NWD-7Q4K-2M9X?holder=mara';
    expect(A.encodeQr(long, 'H').version).toBeGreaterThan(A.encodeQr(long, 'L').version);
    expect(A.encodeQr('x'.repeat(1000), 'L').size).toBe(17 + 4 * A.encodeQr('x'.repeat(1000), 'L').version);
    expect(A.qrPath(q).size).toBe(21 + 8);
  });
  it('applyMask keeps only allowed characters in the mask slots', () => {
    expect(A.applyMask('12345', '99/99')).toBe('12/34');
    expect(A.applyMask('sw1a2aa', 'aa9 9aa')).toBe('sw1 2aa');
    expect(A.applyMask('ab', '99/99')).toBe('');
  });
  it('isoWeek handles year boundaries', () => {
    expect(A.isoWeek(new Date(2026, 0, 1))).toMatchObject({ year: 2026, week: 1 });
    expect(A.isoWeek(new Date(2027, 0, 1))).toMatchObject({ year: 2026, week: 53 });
    expect(A.isoWeek(new Date(2024, 11, 30))).toMatchObject({ year: 2025, week: 1 });
  });
  it('jsonError finds the line and column of the first mistake', () => {
    expect(A.jsonError('{"a": 1}')).toBeNull();
    expect(A.jsonError('{"a": 1,\n"b": }')).toMatchObject({ line: 2, column: 6 });
    expect(A.jsonError('[1, 2,]')).toMatchObject({ line: 1, message: 'Trailing comma before ]' });
    expect(A.jsonError('{"a": "x\\q"}')?.message).toBe('Unknown escape in string');
  });
  it('invoiceTotals and sankeyLayout', () => {
    const t = A.invoiceTotals({ lines: [{ id: 'a', description: 'x', quantity: 2, unitPrice: 50 }, { id: 'b', description: 'y', quantity: 1, unitPrice: 30 }], taxRate: 0.1 });
    expect(t.sub).toBe(130); expect(t.tax).toBeCloseTo(13); expect(t.total).toBeCloseTo(143);
    const l = A.sankeyLayout([{ id: 'a', label: 'A' }, { id: 'b', label: 'B' }, { id: 'c', label: 'C' }], [{ source: 'a', target: 'b', value: 3 }, { source: 'a', target: 'c', value: 1 }], 400, 200);
    expect(l.pos.a.x).toBeLessThan(l.pos.b.x);
    expect(l.pos.b.h).toBeGreaterThan(l.pos.c.h); // band height follows the flow
    expect(l.bands).toHaveLength(2);
  });
});

describe('Inputs', () => {
  it('MaskedInput formats as you type and reports raw + formatted values', async () => {
    const on = vi.fn();
    wrap(<A.MaskedInput label="Expiry" mask="99/99" onValueChange={on} />);
    const input = screen.getByLabelText(/Expiry/) as HTMLInputElement;
    await u().type(input, '1234');
    expect(input.value).toBe('12/34');
    expect(on).toHaveBeenLastCalledWith('1234', '12/34');
  });
  it('Cascader: arrows walk the columns and choosing a leaf sets the path', async () => {
    const on = vi.fn();
    wrap(<A.Cascader label="Office" onValueChange={on} options={[{ value: 'eu', label: 'Europe', children: [{ value: 'pt', label: 'Portugal', children: [{ value: 'lis', label: 'Lisbon' }] }] }]} />);
    await u().click(screen.getByRole('button', { name: /Office/ }));
    await tick();
    await u().click(screen.getByRole('option', { name: /Europe/ }));
    await u().click(screen.getByRole('option', { name: /Portugal/ }));
    await u().click(screen.getByRole('option', { name: /Lisbon/ }));
    expect(on).toHaveBeenCalledWith('lis', expect.arrayContaining([expect.objectContaining({ value: 'eu' }), expect.objectContaining({ value: 'lis' })]));
  });
  it('WeekPicker: a radiogroup of weeks; Enter picks the focused week', async () => {
    const on = vi.fn();
    wrap(<A.WeekPicker label="Week" defaultValue={new Date(2026, 11, 7)} onValueChange={on} />);
    const g = screen.getByRole('radiogroup', { name: 'Week' });
    const weeks = within(g).getAllByRole('radio');
    expect(weeks.length).toBeGreaterThanOrEqual(4);
    expect(weeks.filter((w) => w.getAttribute('aria-checked') === 'true')).toHaveLength(1);
    weeks[0].focus(); await u().keyboard('{Enter}');
    expect(on).toHaveBeenCalled();
    expect(on.mock.calls[0][0].getDay()).toBe(1);
  });
  it('ReorderableGrid: Space lifts, arrows move, Space drops', async () => {
    function T() { const [l, set] = useState(['A', 'B', 'C']); return <A.ReorderableGrid label="Order" items={l} getId={(x) => x} getLabel={(x) => x} render={(x) => x} onReorder={set} columns={3} />; }
    wrap(<T />);
    const items = () => screen.getAllByRole('listitem').map((x) => x.getAttribute('aria-label')?.[0]);
    const a = screen.getAllByRole('listitem')[0]; a.focus();
    await u().keyboard(' {ArrowRight} ');
    expect(items().slice(0, 3)).toEqual(['B', 'A', 'C']);
  });
});

describe('Data', () => {
  const cols: A.EditColumn<{ id: string; name: string; qty: number }>[] = [{ id: 'name', header: 'Name' }, { id: 'qty', header: 'Qty', type: 'number', validate: (v) => (Number(v) > 0 ? null : 'Enter a quantity above 0') }];
  it('EditableTable: grid navigation, Enter edits, Enter commits, validation is announced on the cell', async () => {
    const on = vi.fn();
    function T() { const [r, set] = useState([{ id: '1', name: 'Kits', qty: 2 }, { id: '2', name: 'Probes', qty: 1 }]); return <A.EditableTable caption="Order" rows={r} getRowId={(x) => x.id} columns={cols} onRowsChange={(n) => { on(n); set(n); }} />; }
    wrap(<T />);
    const grid = screen.getByRole('grid', { name: 'Order' });
    const cells = within(grid).getAllByRole('gridcell');
    cells[0].focus(); fireEvent.keyDown(cells[0], { key: 'ArrowRight' }); await tick();
    expect(document.activeElement?.textContent).toBe('2');
    fireEvent.keyDown(document.activeElement!, { key: 'Enter' }); await tick();
    const input = within(grid).getByRole('textbox') as HTMLInputElement;
    fireEvent.change(input, { target: { value: '0' } });
    fireEvent.keyDown(input, { key: 'Enter' }); await tick();
    expect(on).not.toHaveBeenCalled();
    expect(within(grid).getAllByRole('gridcell').some((c) => c.getAttribute('aria-invalid') === 'true')).toBe(true);
    fireEvent.change(within(grid).getByRole('textbox'), { target: { value: '5' } });
    fireEvent.keyDown(within(grid).getByRole('textbox'), { key: 'Enter' }); await tick();
    expect(on).toHaveBeenCalledWith([{ id: '1', name: 'Kits', qty: 5 }, { id: '2', name: 'Probes', qty: 1 }]);
  });
  it('AttendanceGrid: letter keys set marks and the grid reports them in words', async () => {
    function T() { const [v, set] = useState<Record<string, A.AttendanceMark>>({}); return <A.AttendanceGrid caption="Attendance" people={[{ id: 'p', name: 'Liu' }]} sessions={[{ id: 'm', label: 'Mon' }, { id: 't', label: 'Tue' }]} value={v} onValueChange={set} />; }
    wrap(<T />);
    const cell = within(screen.getByRole('grid', { name: 'Attendance' })).getAllByRole('gridcell')[0];
    cell.focus(); fireEvent.keyDown(cell, { key: 'p' }); await tick();
    expect(cell.getAttribute('aria-label') ?? cell.textContent).toMatch(/present/i);
    fireEvent.keyDown(cell, { key: 'a' }); await tick();
    expect(cell.getAttribute('aria-label') ?? cell.textContent).toMatch(/absent/i);
  });
  it('ResizablePanels: separators are focusable and arrow keys change the sizes', async () => {
    const on = vi.fn();
    wrap(<A.ResizablePanels onSizesChange={on} panels={[{ id: 'a', label: 'Files', content: 'a', defaultSize: 30 }, { id: 'b', label: 'Editor', content: 'b', defaultSize: 70 }]} />);
    const sep = screen.getByRole('separator', { name: 'Resize Files and Editor' });
    const before = Number(sep.getAttribute('aria-valuenow'));
    sep.focus(); fireEvent.keyDown(sep, { key: 'ArrowRight' }); await tick();
    expect(Number(sep.getAttribute('aria-valuenow'))).toBeGreaterThan(before);
    expect(on).toHaveBeenCalled();
  });
  it('DataGrid is read-only: Enter does not open an editor', async () => {
    wrap(<A.DataGrid caption="Read only" rows={[{ id: '1', name: 'Kits', qty: 2 }]} getRowId={(x) => x.id} columns={cols} />);
    const cell = within(screen.getByRole('grid', { name: 'Read only' })).getAllByRole('gridcell')[0];
    cell.focus(); fireEvent.keyDown(cell, { key: 'Enter' }); await tick();
    expect(screen.queryByRole('textbox')).toBeNull();
  });
});

describe('Domain components', () => {
  it('ConfigEditor: invalid JSON shows the line and disables Save; Format pretty-prints', async () => {
    function T() { const [v, set] = useState('{"a": 1,\n"b": }'); return <A.ConfigEditor label="config.json" value={v} savedValue='{"a":1}' onValueChange={set} onSave={async () => {}} />; }
    wrap(<T />);
    expect(screen.getByRole('alert').textContent).toMatch(/Line 2, column 6/);
    expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled();
    fireEvent.change(screen.getByRole('textbox', { name: 'config.json' }), { target: { value: '{"a":1,"b":2}' } });
    await u().click(screen.getByRole('button', { name: 'Format' }));
    expect((screen.getByRole('textbox', { name: 'config.json' }) as HTMLTextAreaElement).value).toBe('{\n  "a": 1,\n  "b": 2\n}');
  });
  it('QrTicket: the code has an accessible name and the ticket code is shown as text', () => {
    wrap(<A.QrTicket ticket={{ id: 't', code: 'NWD-7Q4K', event: 'Meetup', date: new Date(2026, 11, 20, 18), venue: 'Lisbon', holder: 'Mara' }} />);
    expect(screen.getByRole('img', { name: 'Ticket code NWD-7Q4K' })).toBeTruthy();
    expect(screen.getByText('NWD-7Q4K')).toBeTruthy();
  });
  it('CheckInScannerState: manual entry reports the result in words', async () => {
    wrap(<A.CheckInScannerState onCheck={async (c) => (c === 'OK' ? { status: 'valid', name: 'Mara' } : { status: 'invalid', reason: 'No ticket matches that code.' })} />);
    await u().type(screen.getByRole('textbox', { name: /code/i }), 'NOPE');
    await u().click(screen.getByRole('button', { name: /Check/ }));
    await tick();
    expect(screen.getAllByText(/No ticket matches that code/).length).toBeGreaterThan(0);
  });
  it('MatchLobby: the ready state is in words and Start waits for everyone', () => {
    wrap(<A.MatchLobby capacity={4} inviteUrl="https://x/j" onReady={() => {}} onStart={() => {}} players={[{ id: '1', name: 'Mara', you: true, host: true, ready: true }, { id: '2', name: 'Liu', ready: false }]} />);
    expect(screen.getByText('Not ready')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Waiting for players' })).toBeDisabled();
  });
  it('KitchenStatus flags late tickets in text, not only colour', () => {
    wrap(<A.KitchenStatus now={new Date(2026, 0, 1, 12, 30)} onAdvance={() => {}} tickets={[{ id: '1', table: '4', items: ['Soup'], placedAt: new Date(2026, 0, 1, 12, 0), status: 'preparing' }]} />);
    expect(screen.getByText(/late/)).toBeTruthy();
  });
  it('SwipeActions: the actions are reachable without swiping', async () => {
    const on = vi.fn();
    wrap(<A.SwipeActions label="Message from Liu" actions={[{ label: 'Archive', onSelect: on }]}>Hello</A.SwipeActions>);
    const more = screen.getByRole('button', { name: /actions/i });
    await u().click(more);
    await u().click(screen.getByRole('button', { name: 'Archive' }));
    expect(on).toHaveBeenCalled();
  });
});

describe('Palettes and composition', () => {
  it('PalettePicker lists all 68 palettes as radios in 7 groups and reports the choice', async () => {
    const on = vi.fn();
    wrap(<A.PalettePicker onValueChange={on} />);
    expect(screen.getAllByRole('radio')).toHaveLength(68);
    expect(screen.getAllByRole('group').filter((g) => g.tagName === 'FIELDSET')).toHaveLength(7);
    await u().click(screen.getByRole('radio', { name: /Eid Emerald Gold/ }));
    expect(on).toHaveBeenCalledWith('eid-emerald-gold');
  });
  it('a composed FieldHint joins the control’s aria-describedby', async () => {
    function Ctl() { const f = A.useField(); return <input id={f?.id} aria-describedby={A.describedBy(f)} />; }
    wrap(<A.FormField><A.FieldLabel>Slug</A.FieldLabel><A.FieldHint>Lowercase only.</A.FieldHint><Ctl /></A.FormField>);
    await tick();
    const input = screen.getByLabelText('Slug');
    const ids = (input.getAttribute('aria-describedby') ?? '').split(' ').filter(Boolean);
    expect(ids.map((id) => document.getElementById(id)?.textContent)).toContain('Lowercase only.');
  });
  it('ImagePlaceholder paints only theme tokens and keeps its mask ids unique', () => {
    const { container } = wrap(<><A.ImagePlaceholder seed="a" motif="landscape" /><A.ImagePlaceholder seed="b" motif="object" /><A.ImagePlaceholder seed="camp pack" motif="object" /></>);
    const html = [...container.querySelectorAll('.aui-placeholder')].map((x) => x.outerHTML).join('');
    expect(html.length).toBeGreaterThan(200);
    expect(html).not.toMatch(/#[0-9a-f]{6}\b/i);
    const ids = [...container.querySelectorAll('[id]')].map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

