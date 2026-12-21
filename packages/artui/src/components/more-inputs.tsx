/**
 * Inputs completing the catalogue: masked and international phone fields, gradient, font and icon pickers,
 * cascader and hierarchical select, week picker, image/avatar upload, camera/audio/video capture,
 * 2-D reorderable grid, mention input, sticker picker, date-time and time-range fields, input adornments.
 */
import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react';
import { inlineKey, revealNearest, useControllable } from '../react/hooks';
import { useAnnounce, useCue, renderIcon, type IconSource } from '../react/theme';
import * as G from '../react/glyphs';
import { Button, IconButton } from './buttons';
import { FormField, TextField, Fieldset, Slider, SegmentedControl, describedBy, useField } from './forms';
import { Combobox, DatePicker, TimePicker, FileDropzone, type SelectOption } from './pickers';
import { Popover } from './overlays';
import { TreeView, type TreeNode } from './navparts';
import { InlineError } from './feedback';

// ── Masked input ────────────────────────────────────────────────────────────
/** Mask tokens: 9 = digit, a = letter, * = letter or digit; anything else is a literal that is inserted for you. */
export function applyMask(raw: string, mask: string) {
  let out = '', i = 0;
  const ok = (t: string, c: string) => (t === '9' ? /\d/.test(c) : t === 'a' ? /\p{L}/u.test(c) : /[\p{L}\d]/u.test(c));
  for (let m = 0; m < mask.length && i < raw.length; m++) {
    const t = mask[m];
    if (t === '9' || t === 'a' || t === '*') {
      while (i < raw.length && !ok(t, raw[i])) i++;
      if (i < raw.length) out += raw[i++];
    } else out += t;
  }
  return out;
}
const rawOf = (s: string, mask: string) => { const lits = new Set(mask.replace(/[9a*]/g, '')); return [...s].filter((c) => !lits.has(c)).join(''); };

export interface MaskedInputProps { label: ReactNode; mask: string; value?: string; defaultValue?: string; onValueChange?: (raw: string, formatted: string) => void; hint?: ReactNode; error?: ReactNode; placeholderChar?: string; required?: boolean; size?: 'sm' | 'md' | 'lg' }
/** Text field that formats as you type (card numbers, IBANs, dates, postcodes). The pattern is shown as a hint, and the raw value is reported separately. */
export function MaskedInput({ label, mask, value, defaultValue = '', onValueChange, hint, error, placeholderChar = '_', required, size }: MaskedInputProps) {
  const [raw, setRaw] = useControllable(value, defaultValue, (r) => onValueChange?.(r, applyMask(r, mask)));
  const shown = applyMask(raw, mask);
  const digitsOnly = /^[^a*]*$/.test(mask);
  const full = mask.replace(/[9a*]/g, '').length + raw.length >= mask.length;
  return (
    <TextField label={label} required={required} size={size} value={shown} inputMode={digitsOnly ? 'numeric' : 'text'} autoComplete="off" spellCheck={false}
      placeholder={mask.replace(/[9a*]/g, placeholderChar)} hint={hint ?? `Format: ${mask.replace(/9/g, '0').replace(/a/g, 'A').replace(/\*/g, '#')}`} error={error}
      maxLength={mask.length} data-complete={full || undefined}
      onChange={(e) => setRaw(rawOf(applyMask(rawOf(e.target.value, mask), mask), mask))} />
  );
}

// ── International phone ─────────────────────────────────────────────────────
export interface PhoneCountry { code: string; name: string; dial: string; groups: number[] }
/** Grouping patterns for national numbers. Formatting only — this does not validate numbering plans. */
export const PHONE_COUNTRIES: PhoneCountry[] = [
  { code: 'US', name: 'United States', dial: '1', groups: [3, 3, 4] }, { code: 'CA', name: 'Canada', dial: '1', groups: [3, 3, 4] },
  { code: 'GB', name: 'United Kingdom', dial: '44', groups: [4, 6] }, { code: 'IE', name: 'Ireland', dial: '353', groups: [2, 3, 4] },
  { code: 'PT', name: 'Portugal', dial: '351', groups: [3, 3, 3] }, { code: 'ES', name: 'Spain', dial: '34', groups: [3, 3, 3] },
  { code: 'FR', name: 'France', dial: '33', groups: [1, 2, 2, 2, 2] }, { code: 'DE', name: 'Germany', dial: '49', groups: [3, 4, 4] },
  { code: 'IT', name: 'Italy', dial: '39', groups: [3, 3, 4] }, { code: 'NL', name: 'Netherlands', dial: '31', groups: [1, 4, 4] },
  { code: 'SE', name: 'Sweden', dial: '46', groups: [2, 3, 2, 2] }, { code: 'PL', name: 'Poland', dial: '48', groups: [3, 3, 3] },
  { code: 'BR', name: 'Brazil', dial: '55', groups: [2, 5, 4] }, { code: 'MX', name: 'Mexico', dial: '52', groups: [2, 4, 4] },
  { code: 'NG', name: 'Nigeria', dial: '234', groups: [3, 3, 4] }, { code: 'KE', name: 'Kenya', dial: '254', groups: [3, 6] },
  { code: 'ZA', name: 'South Africa', dial: '27', groups: [2, 3, 4] }, { code: 'IN', name: 'India', dial: '91', groups: [5, 5] },
  { code: 'JP', name: 'Japan', dial: '81', groups: [2, 4, 4] }, { code: 'AU', name: 'Australia', dial: '61', groups: [1, 4, 4] },
];
export const formatNational = (digits: string, groups: number[]) => {
  const out: string[] = []; let i = 0;
  for (const g of groups) { if (i >= digits.length) break; out.push(digits.slice(i, i + g)); i += g; }
  if (i < digits.length) out.push(digits.slice(i));
  return out.join(' ');
};
/** Country picker and national number in one field group; reports an E.164 string (+351912345678). */
export function InternationalPhoneField({ label = 'Phone number', countries = PHONE_COUNTRIES, defaultCountry = 'US', value, onValueChange, hint, error, required }: { label?: ReactNode; countries?: PhoneCountry[]; defaultCountry?: string; value?: { country: string; national: string }; onValueChange?: (v: { country: string; national: string; e164: string }) => void; hint?: ReactNode; error?: ReactNode; required?: boolean }) {
  const [v, setV] = useControllable(value, { country: defaultCountry, national: '' }, (n) => { const c = countries.find((x) => x.code === n.country)!; onValueChange?.({ ...n, e164: n.national ? `+${c.dial}${n.national}` : '' }); });
  const c = countries.find((x) => x.code === v.country) ?? countries[0];
  const max = c.groups.reduce((a, b) => a + b, 0);
  const id = useId();
  return (
    <FormField label={label} hint={hint ?? `${c.name} numbers have ${max} digits after +${c.dial}.`} error={error} required={required}>
      <PhoneControl id={id} c={c} countries={countries} v={v} setV={setV} max={max} />
    </FormField>
  );
}
function PhoneControl({ c, countries, v, setV, max }: { id: string; c: PhoneCountry; countries: PhoneCountry[]; v: { country: string; national: string }; setV: (v: { country: string; national: string }) => void; max: number }) {
  const f = useField();
  return (
    <div className="aui-input aui-phone" data-invalid={f?.invalid || undefined}>
      <select className="aui-phone__country" aria-label="Country calling code" value={c.code} onChange={(e) => setV({ country: e.target.value, national: v.national })}>
        {countries.map((x) => <option key={x.code} value={x.code}>{x.code} +{x.dial}</option>)}
      </select>
      <span className="aui-input__affix" aria-hidden="true">+{c.dial}</span>
      <input id={f?.id} className="aui-input__control aui-num" type="tel" inputMode="tel" autoComplete="tel-national" aria-describedby={describedBy(f)} aria-invalid={f?.invalid || undefined} required={f?.required}
        value={formatNational(v.national, c.groups)} placeholder={formatNational('0'.repeat(max), c.groups)}
        onChange={(e) => setV({ country: c.code, national: e.target.value.replace(/\D/g, '').slice(0, max) })} />
    </div>
  );
}

// ── Gradient picker ─────────────────────────────────────────────────────────
export interface GradientStop { id: string; color: string; at: number }
export interface GradientValue { type: 'linear' | 'radial'; angle: number; stops: GradientStop[] }
export const gradientCss = (g: GradientValue) => `${g.type}-gradient(${g.type === 'linear' ? `${g.angle}deg, ` : 'circle, '}${[...g.stops].sort((a, b) => a.at - b.at).map((s) => `${s.color} ${s.at}%`).join(', ')})`;
/** Build a CSS gradient: type, angle, and stops with a colour and a position. Every stop is reachable by keyboard; the CSS is shown and copyable. */
export function GradientPicker({ value, defaultValue, onValueChange, label = 'Gradient' }: { value?: GradientValue; defaultValue?: GradientValue; onValueChange?: (g: GradientValue) => void; label?: string }) {
  const [g, setG] = useControllable(value, defaultValue ?? { type: 'linear', angle: 90, stops: [{ id: 'a', color: '#1f6f5c', at: 0 }, { id: 'b', color: '#f2c14e', at: 100 }] }, onValueChange);
  const [sel, setSel] = useState(g.stops[0]?.id);
  const s = g.stops.find((x) => x.id === sel) ?? g.stops[0];
  const upd = (p: Partial<GradientStop>) => setG({ ...g, stops: g.stops.map((x) => (x.id === s.id ? { ...x, ...p } : x)) });
  const css = gradientCss(g);
  return (
    <Fieldset legend={label} className="aui-gradient">
      <div className="aui-gradient__preview" style={{ background: css }} role="img" aria-label={`Preview: ${css}`} />
      <div className="aui-gradient__stops" role="group" aria-label="Colour stops">
        {[...g.stops].sort((a, b) => a.at - b.at).map((x, i) => (
          <button key={x.id} type="button" className="aui-gradient__stop" aria-pressed={x.id === s.id} onClick={() => setSel(x.id)} style={{ ['--c' as any]: x.color }}>
            <span className="aui-gradient__swatch" aria-hidden="true" /><span>Stop {i + 1}</span><span className="aui-muted aui-num">{x.at}%</span>
          </button>
        ))}
        <Button size="sm" variant="ghost" tone="neutral" icon={<G.Plus />} disabled={g.stops.length >= 6} onClick={() => { const id = Math.random().toString(36).slice(2, 7); setG({ ...g, stops: [...g.stops, { id, color: s.color, at: 50 }] }); setSel(id); }}>Add stop</Button>
      </div>
      <div className="aui-gradient__edit">
        <label className="aui-gradient__color"><span className="aui-field__label">Colour</span><input type="color" value={s.color} onChange={(e) => upd({ color: e.target.value })} /><span className="aui-num">{s.color}</span></label>
        <Slider label="Position" value={s.at} onValueChange={(at) => upd({ at })} format={(v) => `${v}%`} />
        <Button size="sm" variant="ghost" tone="danger" disabled={g.stops.length <= 2} onClick={() => { const rest = g.stops.filter((x) => x.id !== s.id); setG({ ...g, stops: rest }); setSel(rest[0].id); }}>Remove stop</Button>
      </div>
      <div className="aui-gradient__edit">
        <SegmentedControl label="Type" size="sm" value={g.type} onValueChange={(t) => setG({ ...g, type: t as GradientValue['type'] })} options={[{ value: 'linear', label: 'Linear' }, { value: 'radial', label: 'Radial' }]} />
        {g.type === 'linear' && <Slider label="Angle" min={0} max={360} step={5} largeStep={45} value={g.angle} onValueChange={(angle) => setG({ ...g, angle })} format={(v) => `${v}°`} />}
      </div>
      <code className="aui-gradient__css">background: {css};</code>
    </Fieldset>
  );
}

// ── Font picker ─────────────────────────────────────────────────────────────
export interface FontOption { family: string; category: 'sans' | 'serif' | 'mono' | 'display' | 'handwriting'; stack?: string }
/** Searchable font list where every option is drawn in its own face, plus a live sample. Fonts are not loaded by ArtUI: pass families your page already loads. */
export function FontPicker({ label = 'Font', fonts, value, defaultValue = null, onValueChange, sample = 'Sphinx of black quartz, judge my vow.' }: { label?: ReactNode; fonts: FontOption[]; value?: string | null; defaultValue?: string | null; onValueChange?: (family: string | null) => void; sample?: string }) {
  const [v, setV] = useControllable(value, defaultValue, onValueChange);
  const opts: SelectOption[] = fonts.map((f) => ({ value: f.family, textValue: f.family, group: f.category[0].toUpperCase() + f.category.slice(1), label: <span style={{ fontFamily: f.stack ?? `"${f.family}"` }}>{f.family}</span> }));
  const cur = fonts.find((f) => f.family === v);
  return (
    <div className="aui-fontpicker">
      <Combobox label={label} options={opts} value={v} onValueChange={(x) => setV(x)} placeholder="Search fonts" />
      <p className="aui-fontpicker__sample" style={{ fontFamily: cur ? cur.stack ?? `"${cur.family}"` : undefined }} aria-live="polite">{cur ? sample : 'Pick a font to preview it here.'}</p>
    </div>
  );
}

// ── Icon picker ─────────────────────────────────────────────────────────────
/** Search and pick from any icon set (pass Articon's icons, or your own components). Arrow keys move through the grid. */
export function IconPicker({ label = 'Icon', icons, value, defaultValue = null, onValueChange, columns = 8 }: { label?: string; icons: Record<string, IconSource>; value?: string | null; defaultValue?: string | null; onValueChange?: (name: string) => void; columns?: number }) {
  const [v, setV] = useControllable<string | null>(value, defaultValue, (n) => n && onValueChange?.(n));
  const [q, setQ] = useState('');
  const names = useMemo(() => Object.keys(icons).filter((n) => n.toLowerCase().includes(q.trim().toLowerCase())), [icons, q]);
  const grid = useRef<HTMLDivElement>(null);
  const announce = useAnnounce();
  const cue = useCue();
  useEffect(() => { announce(`${names.length} icons`); }, [names.length]); // eslint-disable-line
  const focusAt = (i: number) => { const b = grid.current?.querySelectorAll<HTMLElement>('[role=radio]')[i]; b?.focus(); revealNearest(b, 'y'); };
  const idx = Math.max(0, names.indexOf(v ?? ''));
  return (
    <div className="aui-iconpicker">
      <TextField label={`Search ${label.toLowerCase()}s`} type="search" value={q} onChange={(e) => setQ(e.target.value)} leadingIcon={<G.Search />} size="sm" />
      <div ref={grid} role="radiogroup" aria-label={label} className="aui-iconpicker__grid" style={{ ['--cols' as any]: columns }}
        onKeyDown={(e) => {
          const i = names.indexOf((document.activeElement as HTMLElement)?.dataset.name ?? '');
          const d = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: columns, ArrowUp: -columns, Home: -i, End: names.length - 1 - i }[inlineKey(e)];
          if (d === undefined || i < 0) return;
          e.preventDefault(); const n = Math.max(0, Math.min(names.length - 1, i + d)); setV(names[n]); focusAt(n);
        }}>
        {names.map((n, i) => (
          <button key={n} type="button" role="radio" aria-checked={v === n} aria-label={n} data-name={n} tabIndex={i === (names.includes(v ?? '') ? idx : 0) ? 0 : -1} className="aui-iconpicker__cell" onClick={(e) => { setV(n); cue('select', e); }}>
            {renderIcon(icons[n], { size: 22 })}
          </button>
        ))}
        {!names.length && <p className="aui-muted aui-iconpicker__empty">No icons match “{q}”.</p>}
      </div>
      <p className="aui-muted aui-num" aria-hidden="true">{v ? `Selected: ${v}` : `${names.length} icons`}</p>
    </div>
  );
}

// ── Cascader ────────────────────────────────────────────────────────────────
export interface CascadeOption { value: string; label: string; children?: CascadeOption[]; disabled?: boolean }
const pathTo = (opts: CascadeOption[], target: string, trail: CascadeOption[] = []): CascadeOption[] | null => {
  for (const o of opts) { const t = [...trail, o]; if (o.value === target) return t; if (o.children) { const r = pathTo(o.children, target, t); if (r) return r; } }
  return null;
};
/**
 * Multi-column hierarchical picker (region → country → city). Each column is a listbox; → opens the next
 * column, ← goes back, Enter picks a leaf. The trigger shows the full path.
 */
export function Cascader({ label, options, value, defaultValue = null, onValueChange, placeholder = 'Choose…', separator = ' / ', changeOnSelect }: { label: ReactNode; options: CascadeOption[]; value?: string | null; defaultValue?: string | null; onValueChange?: (v: string, path: CascadeOption[]) => void; placeholder?: string; separator?: string; changeOnSelect?: boolean }) {
  const [v, setV] = useControllable<string | null>(value, defaultValue, (x) => x && onValueChange?.(x, pathTo(options, x) ?? []));
  const [open, setOpen] = useState(false);
  const sel = v ? pathTo(options, v) ?? [] : [];
  const [trail, setTrail] = useState<CascadeOption[]>(sel);
  const [col, setCol] = useState(0);
  const cols: CascadeOption[][] = [options, ...trail.filter((t) => t.children?.length).map((t) => t.children!)];
  const wrap = useRef<HTMLDivElement>(null);
  const cue = useCue();
  const focusCol = (c: number) => requestAnimationFrame(() => (wrap.current?.querySelectorAll<HTMLElement>('[role=listbox]')[c] as HTMLElement | undefined)?.focus());
  const choose = (o: CascadeOption, c: number, e: React.SyntheticEvent, close: () => void) => {
    if (o.disabled) return;
    const t = [...trail.slice(0, c), o];
    setTrail(t);
    if (o.children?.length) { if (changeOnSelect) setV(o.value); setCol(c + 1); focusCol(c + 1); }
    else { setV(o.value); cue('select', e); close(); }
  };
  return (
    <FormField label={label}>
      <Popover label={typeof label === 'string' ? label : 'Options'} open={open} onOpenChange={(o) => { setOpen(o); if (o) { setTrail(sel); setCol(Math.max(0, sel.length - 1)); focusCol(Math.max(0, sel.length - 1)); } }} initialFocus="container"
        trigger={<CascadeTrigger text={sel.length ? sel.map((s) => s.label).join(separator) : ''} placeholder={placeholder} open={open} />}>
        {(close) => (
          <div ref={wrap} className="aui-cascader">
            {cols.map((list, c) => {
              const active = list.findIndex((o) => o.value === trail[c]?.value);
              return (
                <ul key={c} role="listbox" tabIndex={col === c ? 0 : -1} aria-label={c === 0 ? 'Level 1' : trail[c - 1]?.label} aria-activedescendant={active >= 0 ? `cas-${c}-${list[active].value}` : undefined} className="aui-cascader__col"
                  onFocus={() => setCol(c)}
                  onKeyDown={(e) => {
                    const i = Math.max(0, active);
                    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); const n = list[(i + (e.key === 'ArrowDown' ? (active < 0 ? 0 : 1) : -1) + list.length) % list.length]; setTrail([...trail.slice(0, c), n]); revealNearest(wrap.current?.querySelector(`#cas-${c}-${CSS.escape(n.value)}`), 'y'); }
                    else if (inlineKey(e) === 'ArrowRight' || e.key === 'Enter') { e.preventDefault(); if (active >= 0) choose(list[active], c, e, close); }
                    else if (inlineKey(e) === 'ArrowLeft' && c > 0) { e.preventDefault(); setCol(c - 1); focusCol(c - 1); }
                  }}>
                  {list.map((o) => (
                    <li key={o.value} id={`cas-${c}-${o.value}`} role="option" aria-selected={trail[c]?.value === o.value} aria-disabled={o.disabled || undefined} className="aui-cascader__opt" onClick={(e) => choose(o, c, e, close)}>
                      <span>{o.label}</span>{o.children?.length ? <G.ChevronRight size={14} /> : v === o.value ? <G.Check size={14} /> : null}
                    </li>
                  ))}
                </ul>
              );
            })}
          </div>
        )}
      </Popover>
    </FormField>
  );
}
function CascadeTrigger({ text, placeholder, open, ...r }: { text: string; placeholder: string; open: boolean } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const f = useField();
  return (
    <button type="button" id={f?.id} className="aui-input aui-select__trigger" aria-haspopup="dialog" aria-expanded={open} aria-labelledby={f ? `${f.labelId} ${f.id}` : undefined} aria-describedby={describedBy(f)} {...r}>
      <span className={text ? 'aui-select__value' : 'aui-select__placeholder'}>{text || placeholder}</span><G.ChevronDown size={16} />
    </button>
  );
}

// ── Hierarchical select (tree in a popover) ─────────────────────────────────
const findNode = (nodes: TreeNode[], id: string): TreeNode | null => { for (const n of nodes) { if (n.id === id) return n; const r = n.children && findNode(n.children, id); if (r) return r; } return null; };
/** A select whose options are a tree (departments, folders, taxonomies). Opens a TreeView; picking a node closes it. */
export function HierarchicalSelect({ label, nodes, value, defaultValue = null, onValueChange, placeholder = 'Choose…', leavesOnly }: { label: ReactNode; nodes: TreeNode[]; value?: string | null; defaultValue?: string | null; onValueChange?: (id: string, node: TreeNode) => void; placeholder?: string; leavesOnly?: boolean }) {
  const [v, setV] = useControllable<string | null>(value, defaultValue, (id) => { const n = id && findNode(nodes, id); if (n) onValueChange?.(id!, n); });
  const [open, setOpen] = useState(false);
  const cur = v ? findNode(nodes, v) : null;
  const text = cur ? (cur.textValue ?? (typeof cur.label === 'string' ? cur.label : cur.id)) : '';
  return (
    <FormField label={label}>
      <Popover label={typeof label === 'string' ? label : 'Options'} open={open} onOpenChange={setOpen} matchWidth trigger={<CascadeTrigger text={text} placeholder={placeholder} open={open} />}>
        {(close) => <div className="aui-hselect"><TreeView label={typeof label === 'string' ? label : 'Options'} nodes={nodes} selected={v ?? undefined} defaultExpanded={cur ? [] : nodes.map((n) => n.id)} onSelect={(id, n) => { if (leavesOnly && n.children?.length) return; setV(id); close(); }} /></div>}
      </Popover>
    </FormField>
  );
}

// ── Week picker ─────────────────────────────────────────────────────────────
export const isoWeek = (d: Date) => { const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())); const day = t.getUTCDay() || 7; t.setUTCDate(t.getUTCDate() + 4 - day); const y = new Date(Date.UTC(t.getUTCFullYear(), 0, 1)); return { year: t.getUTCFullYear(), week: Math.ceil(((+t - +y) / 864e5 + 1) / 7) }; };
const mondayOf = (d: Date) => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; };
/** Pick a whole ISO week (Monday–Sunday). Rows are radio options; ↑/↓ move by week and PageUp/PageDown by month. */
export function WeekPicker({ label = 'Week', value, defaultValue = null, onValueChange, locale }: { label?: string; value?: Date | null; defaultValue?: Date | null; onValueChange?: (monday: Date, info: { year: number; week: number }) => void; locale?: string }) {
  const [v, setV] = useControllable<Date | null>(value, defaultValue ? mondayOf(defaultValue) : null, (d) => d && onValueChange?.(d, isoWeek(d)));
  const [month, setMonth] = useState(() => { const b = v ?? new Date(); return new Date(b.getFullYear(), b.getMonth(), 1); });
  const ref = useRef<HTMLDivElement>(null);
  const weeks: Date[] = [];
  for (let d = mondayOf(month); d.getMonth() === month.getMonth() || d < month || weeks.length === 0; d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 7)) { weeks.push(d); if (weeks.length > 6) break; }
  const lastOfMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0);
  const rows = weeks.filter((w) => w <= lastOfMonth);
  const sel = v ? +mondayOf(v) : -1;
  const fmt = (d: Date) => d.toLocaleDateString(locale, { month: 'short', day: 'numeric' });
  const move = (days: number) => { const base = v ? mondayOf(v) : rows[0]; const n = new Date(base.getFullYear(), base.getMonth(), base.getDate() + days); setV(n); if (n.getMonth() !== month.getMonth() && new Date(n.getFullYear(), n.getMonth(), n.getDate() + 6).getMonth() !== month.getMonth()) setMonth(new Date(n.getFullYear(), n.getMonth(), 1)); requestAnimationFrame(() => ref.current?.querySelector<HTMLElement>('[aria-checked=true]')?.focus()); };
  const days = Array.from({ length: 7 }, (_, i) => new Date(2024, 0, 1 + i).toLocaleDateString(locale, { weekday: 'narrow' }));
  return (
    <div className="aui-weekpicker">
      <div className="aui-weekpicker__nav">
        <IconButton label="Previous month" icon={<G.ChevronLeft />} size="sm" variant="ghost" tone="neutral" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))} />
        <p className="aui-cal__title" aria-live="polite">{month.toLocaleDateString(locale, { month: 'long', year: 'numeric' })}</p>
        <IconButton label="Next month" icon={<G.ChevronRight />} size="sm" variant="ghost" tone="neutral" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))} />
      </div>
      <div className="aui-weekpicker__dow" aria-hidden="true"><span>Wk</span>{days.map((d, i) => <span key={i}>{d}</span>)}</div>
      <div ref={ref} role="radiogroup" aria-label={label} className="aui-weekpicker__rows" onKeyDown={(e) => { const d = { ArrowDown: 7, ArrowUp: -7, PageDown: 28, PageUp: -28 }[e.key]; if (d) { e.preventDefault(); move(d); } }}>
        {rows.map((w, i) => {
          const end = new Date(w.getFullYear(), w.getMonth(), w.getDate() + 6), info = isoWeek(w), checked = +w === sel;
          return (
            <div key={+w} role="radio" aria-checked={checked} tabIndex={checked || (sel < 0 && i === 0) || (sel >= 0 && !rows.some((r) => +r === sel) && i === 0) ? 0 : -1} className="aui-weekpicker__row"
              aria-label={`Week ${info.week}, ${fmt(w)} to ${fmt(end)}`} onClick={() => setV(w)} onKeyDown={(e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); setV(w); } }}>
              <span className="aui-weekpicker__wk aui-num">{info.week}</span>
              {Array.from({ length: 7 }, (_, k) => { const d = new Date(w.getFullYear(), w.getMonth(), w.getDate() + k); return <span key={k} className="aui-num" data-out={d.getMonth() !== month.getMonth() || undefined}>{d.getDate()}</span>; })}
            </div>
          );
        })}
      </div>
      <p className="aui-muted aui-num">{v ? `Week ${isoWeek(v).week}: ${fmt(mondayOf(v))} – ${fmt(new Date(mondayOf(v).getFullYear(), mondayOf(v).getMonth(), mondayOf(v).getDate() + 6))}` : 'No week selected'}</p>
    </div>
  );
}

// ── Image processing helpers (browser only) ─────────────────────────────────
export async function resizeImage(file: Blob, maxSide: number, type = 'image/jpeg', quality = 0.86): Promise<{ blob: Blob; width: number; height: number; url: string }> {
  const bmp = await createImageBitmap(file);
  const k = Math.min(1, maxSide / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas'); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
  c.getContext('2d')!.drawImage(bmp, 0, 0, c.width, c.height);
  const blob = await new Promise<Blob>((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('Could not encode image'))), type, quality));
  return { blob, width: c.width, height: c.height, url: URL.createObjectURL(blob) };
}
const kb = (n: number) => (n > 1e6 ? `${(n / 1e6).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1e3))} KB`);

// ── Image uploader ──────────────────────────────────────────────────────────
export interface UploadedImage { id: string; name: string; url: string; width: number; height: number; size: number; originalSize: number; blob: Blob }
/** Pick or drop images; each is resized in the browser (longest side ≤ maxSide) before you upload it. Shows before/after size. */
export function ImageUploader({ label = 'Images', maxSide = 1600, multiple = true, value, onValueChange, max = 8 }: { label?: string; maxSide?: number; multiple?: boolean; value?: UploadedImage[]; onValueChange?: (v: UploadedImage[]) => void; max?: number }) {
  const [items, setItems] = useControllable(value, [] as UploadedImage[], onValueChange);
  const [busy, setBusy] = useState(0);
  const [err, setErr] = useState<string | null>(null);
  const announce = useAnnounce();
  const add = async (files: File[]) => {
    setErr(null);
    const imgs = files.filter((f) => f.type.startsWith('image/')).slice(0, Math.max(0, max - items.length));
    if (imgs.length < files.length) setErr(files.some((f) => !f.type.startsWith('image/')) ? 'Only image files can be added.' : `You can add up to ${max} images.`);
    setBusy(imgs.length);
    const out: UploadedImage[] = [];
    for (const f of imgs) {
      try { const r = await resizeImage(f, maxSide, f.type === 'image/png' ? 'image/png' : 'image/jpeg'); out.push({ id: Math.random().toString(36).slice(2), name: f.name, url: r.url, width: r.width, height: r.height, size: r.blob.size, originalSize: f.size, blob: r.blob }); }
      catch { setErr(`Couldn't read ${f.name}.`); }
      setBusy((b) => b - 1);
    }
    setItems([...items, ...out]); if (out.length) announce(`${out.length} image${out.length === 1 ? '' : 's'} added`);
  };
  return (
    <div className="aui-imgup">
      <FileDropzone label={label} description={`PNG or JPEG. Resized to ${maxSide}px on the longest side before upload.`} accept="image/*" multiple={multiple} onFiles={add} compact={items.length > 0} />
      {err && <InlineError>{err}</InlineError>}
      {(items.length > 0 || busy > 0) && (
        <ul className="aui-imgup__grid" aria-label="Selected images" aria-busy={busy > 0 || undefined}>
          {items.map((it) => (
            <li key={it.id} className="aui-imgup__item">
              <img src={it.url} alt="" />
              <span className="aui-imgup__meta"><span className="aui-imgup__name">{it.name}</span><span className="aui-muted aui-num">{it.width}×{it.height} · {kb(it.originalSize)} → {kb(it.size)}</span></span>
              <IconButton label={`Remove ${it.name}`} icon={<G.Close />} size="xs" variant="ghost" tone="neutral" onClick={() => { URL.revokeObjectURL(it.url); setItems(items.filter((x) => x.id !== it.id)); announce(`${it.name} removed`); }} />
            </li>
          ))}
          {Array.from({ length: busy }, (_, i) => <li key={'b' + i} className="aui-imgup__item" data-busy=""><span className="aui-skeleton" aria-hidden="true" /><span className="aui-muted">Resizing…</span></li>)}
        </ul>
      )}
    </div>
  );
}

// ── Media capture (camera / microphone) ─────────────────────────────────────
type CapState = 'idle' | 'requesting' | 'live' | 'recording' | 'done' | 'denied' | 'unsupported';
const capErr = (e: unknown): CapState => ((e as DOMException)?.name === 'NotAllowedError' || (e as DOMException)?.name === 'SecurityError' ? 'denied' : 'unsupported');
function useStream() {
  const s = useRef<MediaStream | null>(null);
  const stop = () => { s.current?.getTracks().forEach((t) => t.stop()); s.current = null; };
  useEffect(() => stop, []);
  return { s, stop };
}
const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

/** Take a photo with the device camera, with a file-picker fallback when the camera is blocked or missing. */
export function CameraCapture({ onCapture, facing = 'user', label = 'Camera' }: { onCapture: (blob: Blob, url: string) => void; facing?: 'user' | 'environment'; label?: string }) {
  const [st, setSt] = useState<CapState>('idle');
  const [shot, setShot] = useState<string | null>(null);
  const video = useRef<HTMLVideoElement>(null);
  const { s, stop } = useStream();
  const announce = useAnnounce();
  const start = async () => {
    if (!navigator.mediaDevices?.getUserMedia) { setSt('unsupported'); return; }
    setSt('requesting');
    try { s.current = await navigator.mediaDevices.getUserMedia({ video: { facingMode: facing }, audio: false }); if (video.current) { video.current.srcObject = s.current; await video.current.play().catch(() => {}); } setSt('live'); }
    catch (e) { setSt(capErr(e)); }
  };
  const take = () => {
    const vd = video.current!; const c = document.createElement('canvas'); c.width = vd.videoWidth; c.height = vd.videoHeight;
    c.getContext('2d')!.drawImage(vd, 0, 0);
    c.toBlob((b) => { if (!b) return; const url = URL.createObjectURL(b); setShot(url); setSt('done'); stop(); announce('Photo taken'); onCapture(b, url); }, 'image/jpeg', 0.9);
  };
  return (
    <div className="aui-capture" data-state={st} aria-label={label} role="group">
      <div className="aui-capture__stage">
        <video ref={video} playsInline muted hidden={st !== 'live'} aria-label="Camera preview" />
        {st === 'done' && shot && <img src={shot} alt="Captured photo" />}
        {(st === 'idle' || st === 'requesting') && <p className="aui-capture__msg"><G.Camera size={28} />{st === 'requesting' ? 'Waiting for camera permission…' : 'The camera starts only when you ask.'}</p>}
        {(st === 'denied' || st === 'unsupported') && <p className="aui-capture__msg" role="alert"><G.Alert size={24} />{st === 'denied' ? 'Camera access was blocked. Allow it in your browser settings, or choose a photo instead.' : 'No camera is available here. Choose a photo instead.'}</p>}
      </div>
      <div className="aui-capture__bar">
        {st === 'idle' && <Button icon={<G.Camera />} onClick={start}>Start camera</Button>}
        {st === 'live' && <><Button icon={<G.Record />} onClick={take}>Take photo</Button><Button variant="ghost" tone="neutral" onClick={() => { stop(); setSt('idle'); }}>Stop camera</Button></>}
        {st === 'done' && <Button variant="outline" tone="neutral" icon={<G.Refresh />} onClick={() => { setShot(null); start(); }}>Retake</Button>}
        {(st === 'denied' || st === 'unsupported' || st === 'idle') && (
          <label className="aui-btn aui-capture__file" data-variant={st === 'idle' ? 'ghost' : 'solid'} data-tone={st === 'idle' ? 'neutral' : 'brand'} data-size="md">
            <span className="aui-btn__content"><G.Picture size={18} />Choose a photo</span>
            <input type="file" accept="image/*" capture={facing} className="aui-vh" onChange={(e) => { const f = e.target.files?.[0]; if (f) { const url = URL.createObjectURL(f); setShot(url); setSt('done'); onCapture(f, url); } }} />
          </label>
        )}
      </div>
    </div>
  );
}

/** Live input level (0–1) from an AnalyserNode on a MediaStream. */
export function useLevel(stream: MediaStream | null) {
  const [level, setLevel] = useState(0);
  useEffect(() => {
    if (!stream || typeof AudioContext === 'undefined') return;
    const ctx = new AudioContext(); const src = ctx.createMediaStreamSource(stream); const an = ctx.createAnalyser(); an.fftSize = 512; src.connect(an);
    const buf = new Uint8Array(an.fftSize); let raf = 0;
    const tick = () => { an.getByteTimeDomainData(buf); let sum = 0; for (const b of buf) sum += ((b - 128) / 128) ** 2; setLevel(Math.min(1, Math.sqrt(sum / buf.length) * 3)); raf = requestAnimationFrame(tick); };
    tick();
    return () => { cancelAnimationFrame(raf); src.disconnect(); ctx.close(); };
  }, [stream]);
  return level;
}

function Recorder({ kind, onRecorded, maxSeconds = 300, label }: { kind: 'audio' | 'video'; onRecorded: (blob: Blob, url: string) => void; maxSeconds?: number; label: string }) {
  const [st, setSt] = useState<CapState>('idle');
  const [secs, setSecs] = useState(0);
  const [url, setUrl] = useState<string | null>(null);
  const [live, setLive] = useState<MediaStream | null>(null);
  const video = useRef<HTMLVideoElement>(null);
  const rec = useRef<MediaRecorder | null>(null);
  const { s, stop } = useStream();
  const level = useLevel(st === 'recording' ? live : null);
  const announce = useAnnounce();
  useEffect(() => { if (st !== 'recording') return; const t = setInterval(() => setSecs((x) => { if (x + 1 >= maxSeconds) rec.current?.stop(); return x + 1; }), 1000); return () => clearInterval(t); }, [st, maxSeconds]);
  const start = async () => {
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') { setSt('unsupported'); return; }
    setSt('requesting');
    try {
      s.current = await navigator.mediaDevices.getUserMedia(kind === 'video' ? { video: true, audio: true } : { audio: true });
      setLive(s.current);
      if (kind === 'video' && video.current) { video.current.srcObject = s.current; video.current.muted = true; await video.current.play().catch(() => {}); }
      const chunks: Blob[] = []; const r = new MediaRecorder(s.current); rec.current = r;
      r.ondataavailable = (e) => e.data.size && chunks.push(e.data);
      r.onstop = () => { const b = new Blob(chunks, { type: r.mimeType }); const u = URL.createObjectURL(b); setUrl(u); setSt('done'); stop(); setLive(null); announce('Recording finished'); onRecorded(b, u); };
      setSecs(0); r.start(); setSt('recording'); announce('Recording');
    } catch (e) { setSt(capErr(e)); }
  };
  const Icon = kind === 'video' ? G.Video : G.Mic;
  return (
    <div className="aui-capture" data-kind={kind} data-state={st} role="group" aria-label={label}>
      <div className="aui-capture__stage" data-compact={kind === 'audio' || undefined}>
        {kind === 'video' && <video ref={video} playsInline hidden={st !== 'recording'} aria-label="Camera preview" />}
        {st === 'done' && url && (kind === 'video' ? <video src={url} controls aria-label="Your recording" /> : <audio src={url} controls aria-label="Your recording" />)}
        {st === 'recording' && kind === 'audio' && <span className="aui-meter" aria-hidden="true"><span style={{ transform: `scaleX(${level})` }} /></span>}
        {st === 'recording' && <p className="aui-capture__live"><span className="aui-dot" data-pulse="" aria-hidden="true" /><span>Recording</span><span className="aui-num">{mmss(secs)} / {mmss(maxSeconds)}</span></p>}
        {(st === 'idle' || st === 'requesting') && <p className="aui-capture__msg"><Icon size={26} />{st === 'requesting' ? `Waiting for ${kind === 'video' ? 'camera and microphone' : 'microphone'} permission…` : `Recording starts only when you press the button.`}</p>}
        {(st === 'denied' || st === 'unsupported') && <p className="aui-capture__msg" role="alert"><G.Alert size={24} />{st === 'denied' ? `Access was blocked. Allow it in your browser settings, or upload a file instead.` : `Recording isn't available here. Upload a file instead.`}</p>}
      </div>
      <div className="aui-capture__bar">
        {(st === 'idle' || st === 'done') && <Button icon={<G.Record />} tone="danger" onClick={start}>{st === 'done' ? 'Record again' : 'Start recording'}</Button>}
        {st === 'recording' && <Button icon={<G.Stop />} onClick={() => rec.current?.stop()}>Stop</Button>}
        {(st === 'denied' || st === 'unsupported') && (
          <label className="aui-btn" data-variant="solid" data-tone="brand" data-size="md"><span className="aui-btn__content"><G.Upload size={18} />Upload a file</span>
            <input type="file" accept={kind === 'video' ? 'video/*' : 'audio/*'} className="aui-vh" onChange={(e) => { const f = e.target.files?.[0]; if (f) { const u = URL.createObjectURL(f); setUrl(u); setSt('done'); onRecorded(f, u); } }} />
          </label>
        )}
      </div>
    </div>
  );
}
/** Record a voice note with MediaRecorder: live level meter, timer, playback before you keep it, file fallback. */
export const AudioRecorder = (p: { onRecorded: (blob: Blob, url: string) => void; maxSeconds?: number; label?: string }) => <Recorder kind="audio" label={p.label ?? 'Voice recorder'} {...p} />;
/** Record a short video with preview, timer and playback; falls back to file upload when capture is blocked. */
export const VideoRecorder = (p: { onRecorded: (blob: Blob, url: string) => void; maxSeconds?: number; label?: string }) => <Recorder kind="video" label={p.label ?? 'Video recorder'} {...p} />;

// ── Reorderable grid (2-D) ──────────────────────────────────────────────────
/**
 * Reorder tiles in a grid. Keyboard: Space lifts a tile, arrow keys move it (↑/↓ by a row), Space drops,
 * Escape cancels. Pointer drag works too. Every move is announced with its new position.
 */
export function ReorderableGrid<T>({ items, getId, getLabel, render, onReorder, columns = 4, label = 'Reorderable grid' }: { items: T[]; getId: (t: T) => string; getLabel: (t: T) => string; render: (t: T) => ReactNode; onReorder: (items: T[]) => void; columns?: number; label?: string }) {
  const [lifted, setLifted] = useState<{ id: string; from: number } | null>(null);
  const [drag, setDrag] = useState<string | null>(null);
  const ref = useRef<HTMLUListElement>(null);
  const announce = useAnnounce();
  const cue = useCue();
  const moveTo = (from: number, to: number) => { const a = [...items]; const [x] = a.splice(from, 1); a.splice(to, 0, x); onReorder(a); return a; };
  const pos = (i: number) => `row ${Math.floor(i / columns) + 1}, column ${(i % columns) + 1}`;
  const focus = (id: string) => requestAnimationFrame(() => ref.current?.querySelector<HTMLElement>(`[data-id="${CSS.escape(id)}"]`)?.focus());
  const helpId = useId();
  return (
    <>
    <p className="aui-vh" id={helpId}>Press Space to pick up a tile, use the arrow keys to move it, and Space again to drop it.</p>
    <ul ref={ref} className="aui-rgrid" aria-label={label} style={{ ['--cols' as any]: columns }}>
      {items.map((it, i) => {
        const id = getId(it), up = lifted?.id === id;
        return (
          <li key={id} data-id={id} tabIndex={0} aria-describedby={helpId} className="aui-rgrid__item" data-lifted={up || undefined} data-dragging={drag === id || undefined} aria-label={`${getLabel(it)}, ${pos(i)}${up ? ', picked up' : ''}`} draggable
            onDragStart={(e) => { setDrag(id); e.dataTransfer.effectAllowed = 'move'; }} onDragEnd={() => setDrag(null)}
            onDragOver={(e) => { e.preventDefault(); if (drag && drag !== id) { const f = items.findIndex((x) => getId(x) === drag); moveTo(f, i); } }}
            onKeyDown={(e) => {
              if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (up) { setLifted(null); announce(`${getLabel(it)} dropped at ${pos(i)}`); cue('drop', e); } else { setLifted({ id, from: i }); announce(`${getLabel(it)} picked up at ${pos(i)}`); cue('select', e); } return; }
              if (e.key === 'Escape' && up && lifted) { e.preventDefault(); moveTo(i, lifted.from); setLifted(null); announce(`Move cancelled. ${getLabel(it)} back at ${pos(lifted.from)}`); focus(id); return; }
              const d = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: columns, ArrowUp: -columns }[inlineKey(e)];
              if (d === undefined) return;
              e.preventDefault();
              const to = Math.max(0, Math.min(items.length - 1, i + d));
              if (up) { if (to !== i) { moveTo(i, to); announce(`${getLabel(it)} moved to ${pos(to)}`); focus(id); } }
              else ref.current?.querySelectorAll<HTMLElement>('[data-id]')[to]?.focus();
            }}>
            <span className="aui-rgrid__grip" aria-hidden="true"><G.Grip size={14} /></span>{render(it)}
          </li>
        );
      })}
    </ul>
    </>
  );
}

// ── Mention input ───────────────────────────────────────────────────────────
export interface Mentionable { id: string; name: string; detail?: string }
/** Textarea that suggests people after “@”. ↑/↓ choose, Enter or Tab inserts, Escape dismisses. Reports text and the mentioned ids. */
export function MentionInput({ label = 'Message', people, value, defaultValue = '', onValueChange, placeholder = 'Type @ to mention someone', rows = 3 }: { label?: ReactNode; people: Mentionable[]; value?: string; defaultValue?: string; onValueChange?: (text: string, mentions: string[]) => void; placeholder?: string; rows?: number }) {
  const [t, setT] = useControllable(value, defaultValue, (x) => onValueChange?.(x, people.filter((p) => x.includes('@' + p.name)).map((p) => p.id)));
  const [q, setQ] = useState<{ start: number; text: string } | null>(null);
  const [act, setAct] = useState(0);
  const ta = useRef<HTMLTextAreaElement>(null);
  const lb = useId();
  const matches = q ? people.filter((p) => p.name.toLowerCase().includes(q.text.toLowerCase())).slice(0, 6) : [];
  const read = (el: HTMLTextAreaElement) => { const c = el.selectionStart; const m = /(^|\s)@([\p{L}\p{N}_. -]{0,24})$/u.exec(el.value.slice(0, c)); setQ(m ? { start: c - m[2].length - 1, text: m[2] } : null); setAct(0); };
  const insert = (p: Mentionable) => { if (!q || !ta.current) return; const end = q.start + 1 + q.text.length; const next = t.slice(0, q.start) + '@' + p.name + ' ' + t.slice(end); setT(next); setQ(null); requestAnimationFrame(() => { const c = q.start + p.name.length + 2; ta.current?.setSelectionRange(c, c); ta.current?.focus(); }); };
  const mentioned = people.filter((p) => t.includes('@' + p.name));
  return (
    <FormField label={label} hint="Type @ and a name to mention someone.">
      <MentionArea ta={ta} t={t} rows={rows} placeholder={placeholder} open={matches.length > 0} lb={lb} act={matches[act] ? `${lb}-${matches[act].id}` : undefined}
        onChange={(e) => { setT(e.target.value); read(e.target); }} onSelect={(e) => read(e.currentTarget)}
        onKeyDown={(e) => {
          if (!matches.length) return;
          if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); setAct((a) => (a + (e.key === 'ArrowDown' ? 1 : -1) + matches.length) % matches.length); }
          else if (e.key === 'Enter' || e.key === 'Tab') { e.preventDefault(); insert(matches[act]); }
          else if (e.key === 'Escape') { e.preventDefault(); setQ(null); }
        }} />
      {matches.length > 0 && (
        <ul id={lb} role="listbox" aria-label="People" className="aui-listbox aui-mention__list">
          {matches.map((p, i) => <li key={p.id} id={`${lb}-${p.id}`} role="option" aria-selected={i === act} data-active={i === act || undefined} className="aui-option" onMouseDown={(e) => { e.preventDefault(); insert(p); }}><span className="aui-option__text"><span>{p.name}</span>{p.detail && <span className="aui-option__desc">{p.detail}</span>}</span></li>)}
        </ul>
      )}
      {mentioned.length > 0 && <p className="aui-muted aui-mention__who">Mentioned: {mentioned.map((p) => p.name).join(', ')}</p>}
    </FormField>
  );
}
function MentionArea({ ta, t, rows, placeholder, open, lb, act, ...r }: { ta: React.RefObject<HTMLTextAreaElement | null>; t: string; rows: number; placeholder: string; open: boolean; lb: string; act?: string } & React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const f = useField();
  return <div className="aui-input aui-input--area"><textarea ref={ta} id={f?.id} rows={rows} className="aui-input__control" value={t} placeholder={placeholder} aria-describedby={describedBy(f)} aria-autocomplete="list" aria-expanded={open} aria-controls={open ? lb : undefined} aria-activedescendant={act} role="combobox" {...r} /></div>;
}

// ── Sticker picker ──────────────────────────────────────────────────────────
export interface Sticker { id: string; label: string; art: ReactNode }
const stk = (id: string, label: string, shape: 'burst' | 'blob' | 'badge' | 'speech', tone: string, text: string): Sticker => ({
  id, label, art: (
    <svg viewBox="0 0 100 100" aria-hidden="true" className="aui-sticker" data-tone={tone}>
      {shape === 'burst' && <path d="M50 4l9 16 18-6-2 18 18 6-14 12 10 15-18 3-1 18-16-9-14 12-6-17-18-1 8-16-14-12 17-7-3-18 18 4z" />}
      {shape === 'blob' && <path d="M50 8c22 0 40 12 40 38S74 92 48 92 8 74 10 48 28 8 50 8z" />}
      {shape === 'badge' && <rect x="10" y="22" width="80" height="56" rx="28" />}
      {shape === 'speech' && <path d="M14 18h72a8 8 0 0 1 8 8v40a8 8 0 0 1-8 8H44l-18 16 4-16H14a8 8 0 0 1-8-8V26a8 8 0 0 1 8-8z" />}
      <text x="50" y={shape === 'speech' ? 52 : 56} textAnchor="middle">{text}</text>
    </svg>
  ),
});
/** Original sticker set drawn by ArtUI from theme colours (no third-party artwork). */
export const ARTUI_STICKERS: { pack: string; stickers: Sticker[] }[] = [
  { pack: 'Reactions', stickers: [stk('nice', 'Nice!', 'burst', 'brand', 'Nice!'), stk('thanks', 'Thanks', 'speech', 'success', 'Thanks'), stk('wow', 'Wow', 'burst', 'warning', 'Wow'), stk('lol', 'Ha!', 'blob', 'accent', 'Ha!'), stk('yes', 'Yes', 'badge', 'success', 'Yes'), stk('nope', 'Nope', 'badge', 'danger', 'Nope')] },
  { pack: 'Work', stickers: [stk('ship', 'Ship it', 'badge', 'brand', 'Ship it'), stk('onit', 'On it', 'speech', 'info', 'On it'), stk('lgtm', 'Looks good', 'blob', 'success', 'LGTM'), stk('later', 'Later', 'speech', 'neutral', 'Later'), stk('done', 'Done', 'burst', 'success', 'Done'), stk('help', 'Help', 'badge', 'warning', 'Help')] },
];
/** Tabbed grid of stickers; arrow keys move, Enter sends. */
export function StickerPicker({ onPick, packs = ARTUI_STICKERS, label = 'Stickers' }: { onPick: (s: Sticker) => void; packs?: { pack: string; stickers: Sticker[] }[]; label?: string }) {
  const [pack, setPack] = useState(packs[0].pack);
  const list = packs.find((p) => p.pack === pack)?.stickers ?? [];
  const cue = useCue();
  return (
    <div className="aui-stickers" role="group" aria-label={label}>
      <SegmentedControl label="Sticker pack" size="sm" value={pack} onValueChange={setPack} options={packs.map((p) => ({ value: p.pack, label: p.pack }))} />
      <div className="aui-stickers__grid" onKeyDown={(e) => { const b = Array.from(e.currentTarget.querySelectorAll<HTMLElement>('button')); const i = b.indexOf(document.activeElement as HTMLElement); const d = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 3, ArrowUp: -3 }[inlineKey(e)]; if (d && i >= 0) { e.preventDefault(); b[Math.max(0, Math.min(b.length - 1, i + d))].focus(); } }}>
        {list.map((s) => <button key={s.id} type="button" className="aui-stickers__btn" aria-label={`Send “${s.label}” sticker`} onClick={(e) => { onPick(s); cue('select', e); }}>{s.art}</button>)}
      </div>
    </div>
  );
}

// ── Date + time, time range, adornments ─────────────────────────────────────
/** One labelled group with a date and a time. Reports a single Date (local time). */
export function DateTimeField({ legend = 'Date and time', value, defaultValue = null, onValueChange, min }: { legend?: ReactNode; value?: Date | null; defaultValue?: Date | null; onValueChange?: (d: Date | null) => void; min?: Date }) {
  const [v, setV] = useControllable<Date | null>(value, defaultValue, onValueChange);
  const time = v ? `${String(v.getHours()).padStart(2, '0')}:${String(v.getMinutes()).padStart(2, '0')}` : '';
  return (
    <Fieldset legend={legend} className="aui-datetime">
      <div className="aui-formrow">
        <DatePicker label="Date" value={v} min={min} onValueChange={(d) => { if (!d) return setV(null); const n = new Date(d); if (v) n.setHours(v.getHours(), v.getMinutes()); else n.setHours(9, 0); setV(n); }} />
        <TimePicker label="Time" value={time} onValueChange={(t) => { const [h, m] = t.split(':').map(Number); const n = new Date(v ?? new Date()); n.setHours(h || 0, m || 0, 0, 0); setV(n); }} />
      </div>
    </Fieldset>
  );
}
/** Start and end times with a check that the end comes after the start. */
export function TimeRangePicker({ legend = 'Time', value, defaultValue = { start: '', end: '' }, onValueChange, step }: { legend?: ReactNode; value?: { start: string; end: string }; defaultValue?: { start: string; end: string }; onValueChange?: (v: { start: string; end: string }) => void; step?: number }) {
  const [v, setV] = useControllable(value, defaultValue, onValueChange);
  const bad = !!(v.start && v.end && v.end <= v.start);
  const mins = v.start && v.end && !bad ? (+v.end.slice(0, 2) * 60 + +v.end.slice(3, 5)) - (+v.start.slice(0, 2) * 60 + +v.start.slice(3, 5)) : 0;
  return (
    <Fieldset legend={legend} error={bad ? 'The end time must be after the start time.' : undefined} hint={mins ? `${Math.floor(mins / 60) ? Math.floor(mins / 60) + ' h ' : ''}${mins % 60 ? (mins % 60) + ' min' : ''}`.trim() : undefined} className="aui-timerange">
      <div className="aui-formrow">
        <TimePicker label="Start" value={v.start} step={step} onValueChange={(start) => setV({ ...v, start })} />
        <TimePicker label="End" value={v.end} step={step} onValueChange={(end) => setV({ ...v, end })} error={bad ? 'Must be after the start' : undefined} />
      </div>
    </Fieldset>
  );
}
/** Text or icon shown inside a field, before or after the value (units, currency, domains). Decorative unless you make it a button. */
export const InputAdornment = ({ children, position = 'start' }: { children: ReactNode; position?: 'start' | 'end' }) => <span className="aui-input__affix" data-position={position} aria-hidden="true">{children}</span>;
export const InputPrefix = ({ children }: { children: ReactNode }) => <InputAdornment position="start">{children}</InputAdornment>;
export const InputSuffix = ({ children }: { children: ReactNode }) => <InputAdornment position="end">{children}</InputAdornment>;
