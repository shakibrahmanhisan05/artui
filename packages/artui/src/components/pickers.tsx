'use client';
import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react';
import { cx, inlineKey, revealNearest, useAnchor, useControllable, useIsoLayout, useLayer, usePresence } from '../react/hooks';
import { renderIcon, useAnnounce, useCue, type IconSource } from '../react/theme';
import * as G from '../react/glyphs';
import { FormField, useField, type Option } from './forms';
import { OverlayPortal } from './overlays';
import { ProgressBar } from './feedback';
import { Button, type Size } from './buttons';

// ── Select / Combobox (APG combobox + listbox) ─────────────────────────────
export interface SelectOption extends Option { group?: string; textValue?: string }
interface ListboxPopupProps { id: string; options: SelectOption[]; active: number; selected: string[]; multiple?: boolean; onPick: (o: SelectOption, e: React.SyntheticEvent) => void; onHover: (i: number) => void; empty?: ReactNode; labelledBy?: string; listProps?: React.HTMLAttributes<HTMLUListElement> }
function ListboxPopup({ id, options, active, selected, multiple, onPick, onHover, empty = 'No options', labelledBy, listProps }: ListboxPopupProps) {
  const ref = useRef<HTMLUListElement>(null);
  useEffect(() => { revealNearest(ref.current?.querySelector(`[data-i="${active}"]`), 'y'); }, [active]);
  let lastGroup: string | undefined;
  return (
    <ul ref={ref} id={id} role="listbox" aria-labelledby={labelledBy} aria-multiselectable={multiple || undefined} className="aui-listbox" tabIndex={-1} {...listProps}>
      {!options.length && <li className="aui-listbox__empty" role="presentation">{empty}</li>}
      {options.map((o, i) => {
        const head = o.group && o.group !== lastGroup ? <li key={'g' + o.group} role="presentation" className="aui-menu__label">{o.group}</li> : null;
        lastGroup = o.group;
        const sel = selected.includes(o.value);
        return [head, (
          <li key={o.value} id={`${id}-${i}`} data-i={i} role="option" aria-selected={sel} aria-disabled={o.disabled || undefined} data-active={i === active || undefined}
            className="aui-option" onPointerMove={() => onHover(i)} onMouseDown={(e) => e.preventDefault()} onClick={(e) => !o.disabled && onPick(o, e)}>
            <span className="aui-option__check" aria-hidden="true">{sel ? <G.Check size={16} /> : null}</span>
            {renderIcon(o.icon, { size: 16 })}
            <span className="aui-option__text"><span>{o.label}</span>{o.description && <span className="aui-option__desc">{o.description}</span>}</span>
            {o.meta && <span className="aui-option__meta">{o.meta}</span>}
          </li>
        )];
      })}
    </ul>
  );
}
const textOf = (o: SelectOption) => o.textValue ?? (typeof o.label === 'string' ? o.label : String(o.value));

export interface SelectProps { label: ReactNode; options: SelectOption[]; value?: string | null; defaultValue?: string | null; onValueChange?: (v: string) => void; placeholder?: string; hint?: ReactNode; error?: ReactNode; required?: boolean; disabled?: boolean; size?: Size; hideLabel?: boolean; name?: string; icon?: IconSource }
/** Select-only combobox (APG): Enter/Space/↓ open, ↑↓ Home End move, typeahead, Enter selects, Escape closes; focus never leaves the button. */
export function Select({ label, options, value, defaultValue = null, onValueChange, placeholder = 'Select…', hint, error, required, disabled, size = 'md', hideLabel, name, icon }: SelectProps) {
  const [v, setV] = useControllable<string | null>(value, defaultValue, onValueChange as any);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const btn = useRef<HTMLButtonElement>(null);
  const pop = useRef<HTMLDivElement>(null);
  const id = useId();
  const buf = useRef({ s: '', t: 0 });
  const cue = useCue();
  const [mounted, state] = usePresence(open, 160);
  const pos = useAnchor(btn, pop, mounted, { matchWidth: true });
  useLayer(open, () => setOpen(false), [pop, btn]);
  const cur = options.find((o) => o.value === v);
  const show = (at?: number) => { setActive(at ?? Math.max(0, options.findIndex((o) => o.value === v))); setOpen(true); };
  const pick = (o: SelectOption, e: React.SyntheticEvent) => { setV(o.value); setOpen(false); cue('select', e); btn.current?.focus(); };
  const move = (d: number) => { let i = active; for (let k = 0; k < options.length; k++) { i = Math.min(options.length - 1, Math.max(0, i + d)); if (!options[i].disabled) break; } setActive(i); };
  const onKey = (e: React.KeyboardEvent) => {
    if (!open) { if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) { e.preventDefault(); show(e.key === 'ArrowUp' ? 0 : undefined); } else if (e.key.length === 1) typeahead(e.key, true); return; }
    if (e.key === 'ArrowDown') { e.preventDefault(); move(1); } else if (e.key === 'ArrowUp') { e.preventDefault(); move(-1); }
    else if (e.key === 'Home') { e.preventDefault(); setActive(0); } else if (e.key === 'End') { e.preventDefault(); setActive(options.length - 1); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (options[active] && !options[active].disabled) pick(options[active], e); }
    else if (e.key === 'Tab') { if (options[active]) setV(options[active].value); setOpen(false); }
    else if (e.key.length === 1) typeahead(e.key, false);
  };
  const typeahead = (k: string, select: boolean) => {
    const now = Date.now(); buf.current.s = now - buf.current.t > 600 ? k.toLowerCase() : buf.current.s + k.toLowerCase(); buf.current.t = now;
    const i = options.findIndex((o) => !o.disabled && textOf(o).toLowerCase().startsWith(buf.current.s));
    if (i >= 0) { if (select) setV(options[i].value); else setActive(i); }
  };
  return (
    <FormField label={label} hint={hint} error={error} required={required} disabled={disabled} hideLabel={hideLabel} size={size}>
      <SelectTrigger btnRef={btn} id={id} open={open} activeId={open && active >= 0 ? `${id}-lb-${active}` : undefined} disabled={disabled} size={size} onKey={onKey} onClick={() => (open ? setOpen(false) : show())}>
        {renderIcon(icon ?? cur?.icon, { size: 16 })}<span className={cx('aui-select__value', !cur && 'aui-select__placeholder')}>{cur ? cur.label : placeholder}</span>
      </SelectTrigger>
      {name && <input type="hidden" name={name} value={v ?? ''} />}
      {mounted && <OverlayPortal><div ref={pop} className="aui-menu-pop aui-select-pop" data-state={state} style={{ top: pos.top, left: pos.left, minWidth: pos.minWidth, maxHeight: Math.min(320, pos.maxHeight), visibility: pos.ready ? 'visible' : 'hidden' }}>
        <ListboxPopup id={`${id}-lb`} options={options} active={active} selected={v ? [v] : []} onPick={pick} onHover={setActive} labelledBy={`${id}-l`} />
      </div></OverlayPortal>}
    </FormField>
  );
}
function SelectTrigger({ btnRef, id, open, activeId, disabled, size, onKey, onClick, children }: { btnRef: React.RefObject<HTMLButtonElement | null>; id: string; open: boolean; activeId?: string; disabled?: boolean; size: Size; onKey: (e: React.KeyboardEvent) => void; onClick: () => void; children: ReactNode }) {
  const f = useField();
  return (
    <div className="aui-input aui-select" data-size={size} data-invalid={f?.invalid || undefined} data-disabled={disabled || undefined}>
      <button ref={btnRef} type="button" id={f?.id} role="combobox" aria-haspopup="listbox" aria-expanded={open} aria-controls={open ? `${id}-lb` : undefined} aria-activedescendant={activeId}
        aria-labelledby={f ? `${f.labelId} ${f.id}` : undefined} aria-describedby={cx(f?.hasHint && f.hintId, f?.hasError && f.errorId) || undefined} aria-invalid={f?.invalid || undefined} aria-required={f?.required || undefined}
        disabled={disabled} className="aui-input__control aui-select__btn" onKeyDown={onKey} onClick={onClick}>{children}</button>
      <span className="aui-input__chev" aria-hidden="true"><G.ChevronDown size={16} /></span>
    </div>
  );
}
export const SelectMenu = Select;
export const OptionList = ListboxPopup;

/** Static listbox (always visible): single or multi-select with keyboard and typeahead. */
export function Listbox({ label, options, value, defaultValue, onValueChange, multiple }: { label: string; options: SelectOption[]; value?: string[]; defaultValue?: string[]; onValueChange?: (v: string[]) => void; multiple?: boolean }) {
  const [v, setV] = useControllable(value, defaultValue ?? [], onValueChange);
  const [active, setActive] = useState(0);
  const id = useId();
  const cue = useCue();
  const pick = (o: SelectOption, e: React.SyntheticEvent) => { setV(multiple ? (v.includes(o.value) ? v.filter((x) => x !== o.value) : [...v, o.value]) : [o.value]); cue('select', e); };
  return (
    <div className="aui-listbox-static">
      <ListboxPopup id={id} options={options} active={active} selected={v} multiple={multiple} onPick={pick} onHover={setActive}
        listProps={{ tabIndex: 0, 'aria-label': label, 'aria-activedescendant': options.length ? `${id}-${active}` : undefined, onKeyDown: (e) => { if (e.key === 'ArrowDown') { e.preventDefault(); setActive(Math.min(options.length - 1, active + 1)); } else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(Math.max(0, active - 1)); } else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); pick(options[active], e); } } }} />
    </div>
  );
}

export interface ComboboxProps { label: ReactNode; options: SelectOption[] | ((q: string) => SelectOption[] | Promise<SelectOption[]>); value?: string | null; defaultValue?: string | null; onValueChange?: (v: string | null, o?: SelectOption) => void; placeholder?: string; hint?: ReactNode; error?: ReactNode; allowCustom?: boolean; size?: Size; hideLabel?: boolean; empty?: ReactNode; leadingIcon?: IconSource; required?: boolean }
/** Editable combobox with list autocomplete (APG). Async sources are debounced; result count announced. */
export function Combobox({ label, options, value, defaultValue = null, onValueChange, placeholder, hint, error, allowCustom, size = 'md', hideLabel, empty = 'No matches', leadingIcon, required }: ComboboxProps) {
  const [v, setV] = useControllable<string | null>(value, defaultValue, onValueChange as any);
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [list, setList] = useState<SelectOption[]>(Array.isArray(options) ? options : []);
  const [loading, setLoading] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const pop = useRef<HTMLDivElement>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const id = useId();
  const cue = useCue();
  const [mounted, state] = usePresence(open, 160);
  const pos = useAnchor(wrap, pop, mounted, { matchWidth: true });
  useLayer(open, () => setOpen(false), [pop, wrap]);
  const all = Array.isArray(options) ? options : list;
  const selected = all.find((o) => o.value === v);
  useEffect(() => { if (!open && selected) setQ(textOf(selected)); }, [v, open]); // eslint-disable-line
  useEffect(() => {
    if (Array.isArray(options)) { setList(q ? options.filter((o) => textOf(o).toLowerCase().includes(q.toLowerCase())) : options); return; }
    let live = true; setLoading(true);
    const t = setTimeout(async () => { const r = await options(q); if (live) { setList(r); setLoading(false); } }, 180);
    return () => { live = false; clearTimeout(t); };
  }, [q, options]);
  const shown = Array.isArray(options) ? list : list;
  const pick = (o: SelectOption, e: React.SyntheticEvent) => { setV(o.value); onValueChange?.(o.value, o); setQ(textOf(o)); setOpen(false); cue('select', e); };
  return (
    <FormField label={label} hint={hint} error={error} hideLabel={hideLabel} size={size} required={required}>
      <ComboInput wrapRef={wrap} inputRef={input} id={id} open={open} size={size} q={q} placeholder={placeholder} activeId={open && active >= 0 ? `${id}-lb-${active}` : undefined} leadingIcon={leadingIcon}
        onChange={(t) => { setQ(t); setOpen(true); setActive(t ? 0 : -1); if (!t) setV(null); }}
        onFocus={() => setOpen(true)}
        onKey={(e) => {
          if (e.key === 'ArrowDown') { e.preventDefault(); setOpen(true); setActive(Math.min(shown.length - 1, active + 1)); }
          else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(Math.max(0, active - 1)); }
          else if (e.key === 'Enter') { if (open && shown[active]) { e.preventDefault(); pick(shown[active], e); } else if (allowCustom && q) { setV(q); setOpen(false); } }
          else if (e.key === 'Escape') { if (open) { e.preventDefault(); e.stopPropagation(); setOpen(false); } else { setQ(''); setV(null); } }
          else if (e.key === 'Tab') setOpen(false);
        }}
        onClear={() => { setQ(''); setV(null); input.current?.focus(); }} />
      <p className="aui-vh" role="status" aria-live="polite">{open && !loading ? `${shown.length} result${shown.length === 1 ? '' : 's'} available` : ''}</p>
      {mounted && <OverlayPortal><div ref={pop} className="aui-menu-pop aui-select-pop" data-state={state} style={{ top: pos.top, left: pos.left, minWidth: pos.minWidth, maxHeight: Math.min(320, pos.maxHeight), visibility: pos.ready ? 'visible' : 'hidden' }}>
        {loading ? <p className="aui-listbox__empty"><G.Spinner size={14} /> Searching…</p> : <ListboxPopup id={`${id}-lb`} options={shown} active={active} selected={v ? [v] : []} onPick={pick} onHover={setActive} empty={allowCustom && q ? `Press Enter to use “${q}”` : empty} />}
      </div></OverlayPortal>}
    </FormField>
  );
}
function ComboInput({ wrapRef, inputRef, id, open, size, q, placeholder, activeId, leadingIcon, onChange, onFocus, onKey, onClear, children }: { wrapRef: React.RefObject<HTMLDivElement | null>; inputRef: React.RefObject<HTMLInputElement | null>; id: string; open: boolean; size: Size; q: string; placeholder?: string; activeId?: string; leadingIcon?: IconSource; onChange: (t: string) => void; onFocus: () => void; onKey: (e: React.KeyboardEvent) => void; onClear?: () => void; children?: ReactNode }) {
  const f = useField();
  return (
    <div ref={wrapRef} className="aui-input aui-combo" data-size={size} data-invalid={f?.invalid || undefined}>
      {leadingIcon && <span className="aui-input__icon">{renderIcon(leadingIcon, { size: 18 })}</span>}
      {children}
      <input ref={inputRef} id={f?.id} className="aui-input__control" role="combobox" aria-autocomplete="list" aria-expanded={open} aria-controls={open ? `${id}-lb` : undefined} aria-activedescendant={activeId}
        aria-describedby={cx(f?.hasHint && f.hintId, f?.hasError && f.errorId) || undefined} aria-invalid={f?.invalid || undefined} autoComplete="off" placeholder={placeholder} value={q}
        onChange={(e) => onChange(e.target.value)} onFocus={onFocus} onClick={onFocus} onKeyDown={onKey} />
      {q && onClear && <button type="button" className="aui-input__clear" aria-label="Clear" onClick={onClear}><G.Close size={14} /></button>}
      <span className="aui-input__chev" aria-hidden="true" style={{ position: 'static' }}><G.ChevronDown size={16} /></span>
    </div>
  );
}
export const Autocomplete = Combobox;
export const ComboboxPopup = Combobox;
export const CommandSearch = Combobox;

/** Multi-select combobox with token chips; Backspace on empty input removes the last token. */
export function MultiSelect({ label, options, value, defaultValue = [], onValueChange, placeholder = 'Add…', hint, error, allowCreate, max, size = 'md', hideLabel }: { label: ReactNode; options: SelectOption[]; value?: string[]; defaultValue?: string[]; onValueChange?: (v: string[]) => void; placeholder?: string; hint?: ReactNode; error?: ReactNode; allowCreate?: boolean; max?: number; size?: Size; hideLabel?: boolean }) {
  const [v, setV] = useControllable(value, defaultValue, onValueChange);
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [created, setCreated] = useState<SelectOption[]>([]);
  const input = useRef<HTMLInputElement>(null);
  const pop = useRef<HTMLDivElement>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const id = useId();
  const cue = useCue();
  const announce = useAnnounce();
  const [mounted, state] = usePresence(open, 160);
  const pos = useAnchor(wrap, pop, mounted, { matchWidth: true });
  useLayer(open, () => setOpen(false), [pop, wrap]);
  const all = [...options, ...created];
  const shown = all.filter((o) => textOf(o).toLowerCase().includes(q.toLowerCase()));
  const full = max !== undefined && v.length >= max;
  const toggle = (o: SelectOption, e: React.SyntheticEvent) => {
    const on = v.includes(o.value);
    if (!on && full) { announce(`You can choose up to ${max}`); return; }
    setV(on ? v.filter((x) => x !== o.value) : [...v, o.value]); setQ(''); cue(on ? 'toggle-off' : 'toggle-on', e);
    announce(`${textOf(o)} ${on ? 'removed' : 'added'}`);
  };
  const create = () => { const o = { value: q.trim(), label: q.trim() }; if (!o.value || all.some((x) => x.value === o.value)) return; setCreated([...created, o]); setV([...v, o.value]); setQ(''); announce(`${o.value} added`); };
  return (
    <FormField label={label} hint={hint} error={error} hideLabel={hideLabel} size={size}>
      <ComboInput wrapRef={wrap} inputRef={input} id={id} open={open} size={size} q={q} placeholder={full ? `Limit of ${max} reached` : placeholder} activeId={open ? `${id}-lb-${active}` : undefined}
        onChange={(t) => { setQ(t); setOpen(true); setActive(0); }} onFocus={() => setOpen(true)}
        onKey={(e) => {
          if (e.key === 'ArrowDown') { e.preventDefault(); setOpen(true); setActive(Math.min(shown.length - 1, active + 1)); }
          else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(Math.max(0, active - 1)); }
          else if (e.key === 'Enter') { e.preventDefault(); if (open && shown[active]) toggle(shown[active], e); else if (allowCreate && q) create(); }
          else if (e.key === 'Backspace' && !q && v.length) { const last = all.find((o) => o.value === v[v.length - 1]); setV(v.slice(0, -1)); if (last) announce(`${textOf(last)} removed`); }
          else if (e.key === 'Escape' && open) { e.preventDefault(); e.stopPropagation(); setOpen(false); }
          else if (e.key === 'Tab') setOpen(false);
        }}>
        {v.length > 0 && <ul className="aui-tokens" aria-label="Selected">{v.map((x) => { const o = all.find((k) => k.value === x); return <li key={x}><span className="aui-chip" data-removable="">{o?.label ?? x}<button type="button" className="aui-chip__remove" aria-label={`Remove ${o ? textOf(o) : x}`} onClick={(e) => o ? toggle(o, e) : setV(v.filter((k) => k !== x))}><G.Close size={12} /></button></span></li>; })}</ul>}
      </ComboInput>
      {mounted && <OverlayPortal><div ref={pop} className="aui-menu-pop aui-select-pop" data-state={state} style={{ top: pos.top, left: pos.left, minWidth: pos.minWidth, maxHeight: Math.min(320, pos.maxHeight), visibility: pos.ready ? 'visible' : 'hidden' }}>
        <ListboxPopup id={`${id}-lb`} options={shown} active={active} selected={v} multiple onPick={toggle} onHover={setActive} empty={allowCreate && q ? `Press Enter to add “${q}”` : 'No matches'} />
      </div></OverlayPortal>}
    </FormField>
  );
}
export const TagInput = (p: React.ComponentProps<typeof MultiSelect>) => <MultiSelect allowCreate {...p} />;
export const TokenInput = TagInput;

// ── Calendar / date pickers ────────────────────────────────────────────────
const sameDay = (a: Date, b: Date) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
const addDays = (d: Date, n: number) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const addMonths = (d: Date, n: number) => { const x = new Date(d.getFullYear(), d.getMonth() + n, 1); const last = new Date(x.getFullYear(), x.getMonth() + 1, 0).getDate(); x.setDate(Math.min(d.getDate(), last)); return x; };
const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
export const toISODate = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export interface CalendarProps { value?: Date | null; onSelect?: (d: Date) => void; range?: { start: Date | null; end: Date | null }; min?: Date; max?: Date; isDisabled?: (d: Date) => boolean; locale?: string; weekStartsOn?: 0 | 1; label?: string; months?: 1 | 2; focusOnMount?: boolean; renderDay?: (d: Date) => ReactNode; marks?: (d: Date) => ReactNode }
/**
 * Month grid (APG date-picker grid): arrows move by day/week, PageUp/Down by month (Shift: year), Home/End
 * to week edges; Enter/Space selects; today and selection are marked in text, not only colour.
 */
export function Calendar({ value = null, onSelect, range, min, max, isDisabled, locale, weekStartsOn = 1, label = 'Calendar', months = 1, focusOnMount, renderDay, marks }: CalendarProps) {
  const [focus, setFocus] = useState(() => startOfDay(value ?? range?.start ?? new Date()));
  const [hover, setHover] = useState<Date | null>(null);
  const grid = useRef<HTMLDivElement>(null);
  const cue = useCue();
  const today = startOfDay(new Date());
  const fmtMonth = useMemo(() => new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }), [locale]);
  const fmtDay = useMemo(() => new Intl.DateTimeFormat(locale, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }), [locale]);
  const weekdays = useMemo(() => Array.from({ length: 7 }, (_, i) => { const d = new Date(2024, 0, 7 + i + weekStartsOn); return { short: new Intl.DateTimeFormat(locale, { weekday: 'narrow' }).format(d), long: new Intl.DateTimeFormat(locale, { weekday: 'long' }).format(d) }; }), [locale, weekStartsOn]);
  const disabled = (d: Date) => (min && d < startOfDay(min)) || (max && d > startOfDay(max)) || !!isDisabled?.(d);
  const focusCell = (d: Date) => grid.current?.querySelector<HTMLElement>(`[data-date="${toISODate(d)}"]`)?.focus();
  // Keyboard moves focus as soon as the new day is rendered, so a quick second key acts on the day just reached.
  const pending = useRef(false);
  const moveFocus = (d: Date) => { pending.current = true; setFocus(d); };
  useIsoLayout(() => { if (pending.current) { pending.current = false; focusCell(focus); } });
  // On mount, wait a frame: inside a popover the grid may not be visible yet.
  useEffect(() => { if (focusOnMount) requestAnimationFrame(() => focusCell(focus)); }, []); // eslint-disable-line
  const onKey = (e: React.KeyboardEvent) => {
    const dow = (focus.getDay() - weekStartsOn + 7) % 7;
    const key = inlineKey(e); // in right-to-left, ArrowLeft is the next day
    const m: Record<string, () => Date> = { ArrowRight: () => addDays(focus, 1), ArrowLeft: () => addDays(focus, -1), ArrowDown: () => addDays(focus, 7), ArrowUp: () => addDays(focus, -7), Home: () => addDays(focus, -dow), End: () => addDays(focus, 6 - dow), PageDown: () => addMonths(focus, e.shiftKey ? 12 : 1), PageUp: () => addMonths(focus, e.shiftKey ? -12 : -1) };
    if (m[key]) { e.preventDefault(); moveFocus(m[key]()); }
    else if ((e.key === 'Enter' || e.key === ' ') && !disabled(focus)) { e.preventDefault(); onSelect?.(focus); cue('select', e); }
  };
  const month = (offset: number) => {
    const first = new Date(focus.getFullYear(), focus.getMonth() + offset, 1);
    const lead = (first.getDay() - weekStartsOn + 7) % 7;
    const start = addDays(first, -lead);
    const weeks = Array.from({ length: 6 }, (_, w) => Array.from({ length: 7 }, (_, d) => addDays(start, w * 7 + d)));
    const rs = range?.start, re = range?.end ?? (range?.start && hover && hover > range.start ? hover : null);
    const headId = `cal-${first.getFullYear()}-${first.getMonth()}`;
    return (
      <div className="aui-cal__month" key={offset}>
        <h3 id={headId} className="aui-cal__title" aria-live="polite">{fmtMonth.format(first)}</h3>
        <table role="grid" aria-labelledby={headId} className="aui-cal__grid" onKeyDown={onKey}>
          <thead><tr>{weekdays.map((w) => <th key={w.long} scope="col" abbr={w.long}><span aria-hidden="true">{w.short}</span><span className="aui-vh">{w.long}</span></th>)}</tr></thead>
          <tbody>{weeks.map((wk, i) => (wk[0].getMonth() !== first.getMonth() && wk[6].getMonth() !== first.getMonth() && i > 3) ? null : (
            <tr key={i}>{wk.map((d) => {
              const out = d.getMonth() !== first.getMonth();
              if (out) return <td key={d.toISOString()} role="gridcell" aria-hidden="true" className="aui-cal__out" />;
              const sel = value ? sameDay(d, value) : (rs && sameDay(d, rs)) || (re && sameDay(d, re));
              const inRange = rs && re && d > rs && d < re;
              const dis = disabled(d);
              const isToday = sameDay(d, today);
              return (
                <td key={d.toISOString()} role="gridcell" aria-selected={!!sel || !!inRange || undefined}>
                  <button type="button" data-date={toISODate(d)} tabIndex={sameDay(d, focus) ? 0 : -1} disabled={dis} aria-current={isToday ? 'date' : undefined}
                    aria-label={`${fmtDay.format(d)}${isToday ? ', today' : ''}${sel ? ', selected' : ''}${dis ? ', unavailable' : ''}`}
                    className="aui-cal__day" data-selected={sel || undefined} data-in-range={inRange || undefined} data-range-start={rs && sameDay(d, rs) || undefined} data-range-end={re && sameDay(d, re) || undefined} data-today={isToday || undefined}
                    onClick={(e) => { setFocus(d); onSelect?.(d); cue('select', e); }} onPointerEnter={() => setHover(d)} onFocus={() => setFocus(d)}>
                    {renderDay ? renderDay(d) : d.getDate()}{marks && <span className="aui-cal__mark">{marks(d)}</span>}
                  </button>
                </td>
              );
            })}</tr>
          ))}</tbody>
        </table>
      </div>
    );
  };
  return (
    <div className="aui-cal" ref={grid} role="group" aria-label={label} onPointerLeave={() => setHover(null)}>
      <div className="aui-cal__nav">
        <button type="button" className="aui-cal__navbtn" aria-label="Previous month" onClick={() => setFocus(addMonths(focus, -1))}><G.ChevronLeft size={16} /></button>
        <button type="button" className="aui-cal__navbtn" aria-label="Next month" onClick={() => setFocus(addMonths(focus, 1))}><G.ChevronRight size={16} /></button>
      </div>
      <div className="aui-cal__months" data-months={months}>{Array.from({ length: months }, (_, i) => month(i))}</div>
    </div>
  );
}
export const MonthCalendar = Calendar;
export const CalendarPicker = Calendar;

/**
 * Date field with a typed input (ISO or locale) plus a calendar popover. Typing always works; the
 * calendar is an aid, never the only way.
 */
export function DatePicker({ label, value, defaultValue = null, onValueChange, min, max, isDisabled, hint, error, required, locale, placeholder = 'YYYY-MM-DD', size = 'md' }: { label: ReactNode; value?: Date | null; defaultValue?: Date | null; onValueChange?: (d: Date | null) => void; min?: Date; max?: Date; isDisabled?: (d: Date) => boolean; hint?: ReactNode; error?: ReactNode; required?: boolean; locale?: string; placeholder?: string; size?: Size }) {
  const [v, setV] = useControllable<Date | null>(value, defaultValue, onValueChange);
  const [text, setText] = useState(v ? toISODate(v) : '');
  const [open, setOpen] = useState(false);
  const [bad, setBad] = useState(false);
  const wrap = useRef<HTMLDivElement>(null), pop = useRef<HTMLDivElement>(null), btn = useRef<HTMLButtonElement>(null);
  const [mounted, state] = usePresence(open, 160);
  const pos = useAnchor(wrap, pop, mounted, { placement: 'bottom-start' });
  useLayer(open, (r) => { setOpen(false); if (r === 'escape') btn.current?.focus(); }, [pop, wrap]);
  useEffect(() => { setText(v ? toISODate(v) : ''); }, [v]);
  const commit = (t: string) => {
    if (!t.trim()) { setV(null); setBad(false); return; }
    const m = t.trim().match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
    const d = m ? new Date(+m[1], +m[2] - 1, +m[3]) : new Date(t);
    if (isNaN(d.getTime())) { setBad(true); return; }
    setBad(false); setV(startOfDay(d));
  };
  const human = v ? new Intl.DateTimeFormat(locale, { dateStyle: 'full' }).format(v) : undefined;
  return (
    <FormField label={label} hint={hint ?? (human ? undefined : 'Format: YYYY-MM-DD')} error={error ?? (bad ? 'Enter a date like 2026-03-14' : undefined)} required={required} size={size}>
      <DateInputRow wrap={wrap} btn={btn} size={size} text={text} placeholder={placeholder} open={open} human={human} onText={setText} onCommit={commit} onToggle={() => setOpen(!open)} />
      {mounted && <OverlayPortal><div ref={pop} role="dialog" aria-label="Choose date" className="aui-popover aui-datepop" data-state={state} style={{ top: pos.top, left: pos.left, visibility: pos.ready ? 'visible' : 'hidden' }}>
        <Calendar value={v} min={min} max={max} isDisabled={isDisabled} locale={locale} focusOnMount onSelect={(d) => { setV(d); setOpen(false); btn.current?.focus(); }} />
      </div></OverlayPortal>}
    </FormField>
  );
}
function DateInputRow({ wrap, btn, size, text, placeholder, open, human, onText, onCommit, onToggle }: { wrap: React.RefObject<HTMLDivElement | null>; btn: React.RefObject<HTMLButtonElement | null>; size: Size; text: string; placeholder: string; open: boolean; human?: string; onText: (t: string) => void; onCommit: (t: string) => void; onToggle: () => void }) {
  const f = useField();
  return (
    <div ref={wrap} className="aui-input" data-size={size} data-invalid={f?.invalid || undefined}>
      <input id={f?.id} className="aui-input__control aui-num" inputMode="numeric" placeholder={placeholder} value={text} aria-invalid={f?.invalid || undefined} aria-describedby={cx(f?.hasHint && f.hintId, f?.hasError && f.errorId, human && f?.id + '-human') || undefined}
        onChange={(e) => onText(e.target.value)} onBlur={(e) => onCommit(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') onCommit(text); if (e.key === 'ArrowDown' && e.altKey) { e.preventDefault(); onToggle(); } }} />
      {human && <span id={f?.id + '-human'} className="aui-vh">{human}</span>}
      <button ref={btn} type="button" className="aui-input__toggle" aria-label="Choose date from calendar" aria-haspopup="dialog" aria-expanded={open} onClick={onToggle}><G.Calendar size={18} /></button>
    </div>
  );
}
export const DateField = DatePicker;

export interface DateRange { start: Date | null; end: Date | null }
export const DATE_PRESETS: { id: string; label: string; get: (now?: Date) => DateRange }[] = [
  { id: 'today', label: 'Today', get: (n = new Date()) => ({ start: startOfDay(n), end: startOfDay(n) }) },
  { id: 'yesterday', label: 'Yesterday', get: (n = new Date()) => ({ start: addDays(startOfDay(n), -1), end: addDays(startOfDay(n), -1) }) },
  { id: '7d', label: 'Last 7 days', get: (n = new Date()) => ({ start: addDays(startOfDay(n), -6), end: startOfDay(n) }) },
  { id: '30d', label: 'Last 30 days', get: (n = new Date()) => ({ start: addDays(startOfDay(n), -29), end: startOfDay(n) }) },
  { id: 'month', label: 'This month', get: (n = new Date()) => ({ start: new Date(n.getFullYear(), n.getMonth(), 1), end: startOfDay(n) }) },
  { id: 'quarter', label: 'This quarter', get: (n = new Date()) => ({ start: new Date(n.getFullYear(), Math.floor(n.getMonth() / 3) * 3, 1), end: startOfDay(n) }) },
];
export function DatePresets({ value, onSelect, presets = DATE_PRESETS }: { value?: string; onSelect: (r: DateRange, id: string) => void; presets?: typeof DATE_PRESETS }) {
  return <div role="group" aria-label="Date presets" className="aui-datepresets">{presets.map((p) => <button key={p.id} type="button" className="aui-chip" data-interactive="" aria-pressed={value === p.id} data-selected={value === p.id || undefined} onClick={() => onSelect(p.get(), p.id)}>{p.label}</button>)}</div>;
}
/** Range picker: presets + two-month calendar; first click sets start, second sets end (hover previews). */
export function DateRangePicker({ label, value, defaultValue = { start: null, end: null }, onValueChange, min, max, locale, presets = true }: { label: ReactNode; value?: DateRange; defaultValue?: DateRange; onValueChange?: (r: DateRange) => void; min?: Date; max?: Date; locale?: string; presets?: boolean }) {
  const [r, setR] = useControllable(value, defaultValue, onValueChange);
  const [open, setOpen] = useState(false);
  const [preset, setPreset] = useState<string>();
  const btn = useRef<HTMLButtonElement>(null), pop = useRef<HTMLDivElement>(null);
  const [mounted, state] = usePresence(open, 160);
  const pos = useAnchor(btn, pop, mounted, { placement: 'bottom-start' });
  useLayer(open, (x) => { setOpen(false); if (x === 'escape') btn.current?.focus(); }, [pop, btn]);
  const fmt = new Intl.DateTimeFormat(locale, { month: 'short', day: 'numeric', year: 'numeric' });
  const text = r.start ? `${fmt.format(r.start)} – ${r.end ? fmt.format(r.end) : '…'}` : 'Select dates';
  const pick = (d: Date) => { setPreset(undefined); if (!r.start || r.end || d < r.start) setR({ start: d, end: null }); else setR({ start: r.start, end: d }); };
  return (
    <FormField label={label}>
      <RangeTrigger btn={btn} open={open} text={text} onClick={() => setOpen(!open)} />
      {mounted && <OverlayPortal><div ref={pop} role="dialog" aria-label="Choose date range" className="aui-popover aui-datepop aui-rangepop" data-state={state} style={{ top: pos.top, left: pos.left, visibility: pos.ready ? 'visible' : 'hidden' }}>
        {presets && <DatePresets value={preset} onSelect={(x, id) => { setR(x); setPreset(id); }} />}
        <Calendar range={r} onSelect={pick} min={min} max={max} locale={locale} months={2} focusOnMount />
        <div className="aui-rangepop__foot"><span className="aui-muted aui-num" aria-live="polite">{text}</span><Button size="sm" variant="ghost" tone="neutral" onClick={() => setR({ start: null, end: null })}>Clear</Button><Button size="sm" disabled={!r.start || !r.end} onClick={() => { setOpen(false); btn.current?.focus(); }}>Apply</Button></div>
      </div></OverlayPortal>}
    </FormField>
  );
}
function RangeTrigger({ btn, open, text, onClick }: { btn: React.RefObject<HTMLButtonElement | null>; open: boolean; text: string; onClick: () => void }) {
  const f = useField();
  return <div className="aui-input aui-select"><button ref={btn} id={f?.id} type="button" className="aui-input__control aui-select__btn" aria-haspopup="dialog" aria-expanded={open} aria-labelledby={f ? `${f.labelId} ${f.id}` : undefined} onClick={onClick}><G.Calendar size={16} /><span className="aui-select__value aui-num">{text}</span></button></div>;
}
export const DateRangeField = DateRangePicker;
export const DateRangeControl = DateRangePicker;
export const MultiDatePicker = Calendar;

/** Time picker: native time input (keyboard + platform UI) with optional step and a 12/24h hint. */
export function TimePicker({ label, value, defaultValue, onValueChange, step = 900, min, max, hint, error }: { label: ReactNode; value?: string; defaultValue?: string; onValueChange?: (v: string) => void; step?: number; min?: string; max?: string; hint?: ReactNode; error?: ReactNode }) {
  const [v, setV] = useControllable(value, defaultValue ?? '', onValueChange);
  return <FormField label={label} hint={hint} error={error}><TimeInput v={v} setV={setV} step={step} min={min} max={max} /></FormField>;
}
function TimeInput({ v, setV, step, min, max }: { v: string; setV: (s: string) => void; step: number; min?: string; max?: string }) {
  const f = useField();
  return <div className="aui-input"><span className="aui-input__icon"><G.Clock size={18} /></span><input id={f?.id} type="time" className="aui-input__control aui-num" value={v} step={step} min={min} max={max} aria-invalid={f?.invalid || undefined} aria-describedby={cx(f?.hasHint && f.hintId, f?.hasError && f.errorId) || undefined} onChange={(e) => setV(e.target.value)} /></div>;
}
export const TimeField = TimePicker;
/** Bookable time slots as a radio grid; unavailable slots stay visible but disabled with a reason. */
export function TimeSlotPicker({ label, slots, value, onValueChange, columns = 4 }: { label: string; slots: { value: string; label: string; disabled?: boolean; note?: string }[]; value?: string; onValueChange?: (v: string) => void; columns?: number }) {
  const [v, setV] = useControllable(value, '', onValueChange);
  const name = useId();
  const cue = useCue();
  return (
    <fieldset className="aui-slots" style={{ ['--cols' as any]: columns }}>
      <legend className="aui-fieldset__legend">{label}</legend>
      <div className="aui-slots__grid">{slots.map((s) => (
        <label key={s.value} className="aui-slot" data-checked={v === s.value || undefined} data-disabled={s.disabled || undefined}>
          <input type="radio" className="aui-vh" name={name} value={s.value} checked={v === s.value} disabled={s.disabled} onChange={(e) => { setV(s.value); cue('select', e); }} />
          <span className="aui-num">{s.label}</span>{s.note && <span className="aui-slot__note">{s.note}</span>}
        </label>
      ))}</div>
    </fieldset>
  );
}
export const SchedulePicker = TimeSlotPicker;
export const AvailabilityPicker = TimeSlotPicker;
export const AppointmentPicker = TimeSlotPicker;
export const DeliverySlotPicker = TimeSlotPicker;

// ── Files ──────────────────────────────────────────────────────────────────
export interface UploadItem { id: string; file: File | { name: string; size: number; type: string }; /** 0–1 */ progress?: number; status: 'queued' | 'uploading' | 'done' | 'error'; error?: string; preview?: string }
export const formatBytes = (n: number) => (n < 1024 ? `${n} B` : n < 1048576 ? `${(n / 1024).toFixed(n < 10240 ? 1 : 0)} KB` : `${(n / 1048576).toFixed(1)} MB`);
/**
 * Drop zone that is also a real button (opens the file chooser) — drag-and-drop is never the only path.
 * Validates type and size and reports rejections in text.
 */
export function FileDropzone({ label = 'Upload files', description, accept, multiple = true, maxSize, onFiles, disabled, icon, compact }: { label?: ReactNode; description?: ReactNode; accept?: string; multiple?: boolean; maxSize?: number; onFiles: (files: File[]) => void; disabled?: boolean; icon?: IconSource; compact?: boolean }) {
  const input = useRef<HTMLInputElement>(null);
  const [drag, setDrag] = useState(false);
  const [rejected, setRejected] = useState<string[]>([]);
  const cue = useCue();
  const id = useId();
  const accepts = (f: File) => !accept || accept.split(',').some((a) => { a = a.trim(); return a.startsWith('.') ? f.name.toLowerCase().endsWith(a.toLowerCase()) : a.endsWith('/*') ? f.type.startsWith(a.slice(0, -1)) : f.type === a; });
  const take = (list: File[], e?: React.SyntheticEvent) => {
    const ok: File[] = [], bad: string[] = [];
    for (const f of multiple ? list : list.slice(0, 1)) { if (!accepts(f)) bad.push(`${f.name}: file type not accepted`); else if (maxSize && f.size > maxSize) bad.push(`${f.name}: larger than ${formatBytes(maxSize)}`); else ok.push(f); }
    setRejected(bad);
    if (ok.length) { onFiles(ok); if (e) cue('drop', e); }
  };
  return (
    <div className="aui-dropzone" data-drag={drag || undefined} data-disabled={disabled || undefined} data-compact={compact || undefined}
      onDragOver={(e) => { e.preventDefault(); if (!disabled) setDrag(true); }} onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setDrag(false); }}
      onDrop={(e) => { e.preventDefault(); setDrag(false); if (!disabled) take(Array.from(e.dataTransfer.files), e); }}>
      <button type="button" className="aui-dropzone__btn" disabled={disabled} aria-describedby={id} onClick={() => input.current?.click()}>
        <span className="aui-dropzone__icon" aria-hidden="true">{icon ? renderIcon(icon, { size: 24 }) : <G.Upload size={22} />}</span>
        <span className="aui-dropzone__label">{label}</span>
        <span id={id} className="aui-dropzone__desc">{description ?? <>Drag files here or <u>browse</u>{accept ? ` · ${accept.replaceAll(',', ', ')}` : ''}{maxSize ? ` · up to ${formatBytes(maxSize)}` : ''}</>}</span>
      </button>
      <input ref={input} type="file" hidden accept={accept} multiple={multiple} onChange={(e) => { take(Array.from(e.target.files ?? [])); e.target.value = ''; }} />
      {rejected.length > 0 && <ul className="aui-dropzone__errors" role="alert">{rejected.map((r) => <li key={r} className="aui-field__error"><G.ErrorCircle size={14} />{r}</li>)}</ul>}
    </div>
  );
}
export const FileInput = (p: React.ComponentProps<typeof FileDropzone>) => <FileDropzone compact multiple={false} {...p} />;
export const MultiFileDropzone = FileDropzone;
export const DocumentUploader = FileDropzone;
export const SubmissionDropzone = FileDropzone;
/** One uploaded/uploading file: name, size, real progress, status text, and remove/retry. */
export function FilePreview({ item, onRemove, onRetry }: { item: UploadItem; onRemove?: () => void; onRetry?: () => void }) {
  const ext = item.file.name.split('.').pop()?.toUpperCase().slice(0, 4) ?? 'FILE';
  return (
    <li className="aui-file" data-status={item.status}>
      {item.preview ? <img src={item.preview} alt="" className="aui-file__thumb" /> : <span className="aui-file__thumb" aria-hidden="true">{ext}</span>}
      <div className="aui-file__body">
        <div className="aui-file__top"><span className="aui-file__name">{item.file.name}</span><span className="aui-file__size aui-num">{formatBytes(item.file.size)}</span></div>
        {item.status === 'uploading' && <ProgressBar label={`Uploading ${item.file.name}`} value={item.progress == null ? null : item.progress * 100} size="sm" showValue={false} />}
        <span className="aui-file__status" role="status">{item.status === 'done' ? <><G.CheckCircle size={14} /> Uploaded</> : item.status === 'error' ? <><G.ErrorCircle size={14} /> {item.error ?? 'Upload failed'}</> : item.status === 'queued' ? 'Waiting…' : `${Math.round((item.progress ?? 0) * 100)}%`}</span>
      </div>
      <div className="aui-file__actions">
        {item.status === 'error' && onRetry && <Button size="sm" variant="ghost" tone="neutral" onClick={onRetry}>Retry</Button>}
        {onRemove && <button type="button" className="aui-input__clear" aria-label={`Remove ${item.file.name}`} onClick={onRemove}><G.Close size={14} /></button>}
      </div>
    </li>
  );
}
export const FileAttachment = FilePreview;
export function UploadQueue({ items, onRemove, onRetry, label = 'Uploads' }: { items: UploadItem[]; onRemove?: (id: string) => void; onRetry?: (id: string) => void; label?: string }) {
  const done = items.filter((i) => i.status === 'done').length;
  return (
    <section className="aui-uploads" aria-label={label}>
      {items.length > 0 && <p className="aui-muted aui-num aui-uploads__sum">{done} of {items.length} uploaded</p>}
      <ul className="aui-filelist">{items.map((i) => <FilePreview key={i.id} item={i} onRemove={onRemove ? () => onRemove(i.id) : undefined} onRetry={onRetry ? () => onRetry(i.id) : undefined} />)}</ul>
    </section>
  );
}
export const FileList = UploadQueue;

// ── Reorderable list (pointer drag + keyboard) ────────────────────────────
/**
 * Reorderable list. Drag by the handle, or focus the handle and press Space to lift, ↑/↓ to move,
 * Space to drop, Escape to cancel. Every move is announced. Items shift to make room (no teleporting).
 */
export function SortableList<T>({ items, getId, getLabel, render, onReorder, label = 'Reorderable list' }: { items: T[]; getId: (t: T) => string; getLabel: (t: T) => string; render: (t: T) => ReactNode; onReorder: (items: T[]) => void; label?: string }) {
  const [lifted, setLifted] = useState<{ id: string; from: number } | null>(null);
  const [order, setOrder] = useState(items);
  const [drag, setDrag] = useState<{ id: string; y: number; startY: number } | null>(null);
  const list = useRef<HTMLOListElement>(null);
  const announce = useAnnounce();
  const cue = useCue();
  useEffect(() => { if (!lifted && !drag) setOrder(items); }, [items]); // eslint-disable-line
  const move = (id: string, to: number) => { const from = order.findIndex((x) => getId(x) === id); if (to < 0 || to >= order.length || to === from) return; const n = [...order]; const [x] = n.splice(from, 1); n.splice(to, 0, x); setOrder(n); return n; };
  const focusHandle = (id: string) => requestAnimationFrame(() => list.current?.querySelector<HTMLElement>(`[data-handle="${CSS.escape(id)}"]`)?.focus());
  const rowH = () => (list.current?.firstElementChild as HTMLElement)?.offsetHeight ?? 48;
  return (
    <ol ref={list} className="aui-sortable" aria-label={label}>
      {order.map((it, i) => {
        const id = getId(it);
        const isLift = lifted?.id === id || drag?.id === id;
        return (
          <li key={id} className="aui-sortable__item" data-lifted={isLift || undefined} style={drag?.id === id ? { translate: `0 ${drag.y - drag.startY}px`, zIndex: 2 } : undefined}>
            <button type="button" className="aui-draghandle" data-handle={id} aria-label={`Reorder ${getLabel(it)}, position ${i + 1} of ${order.length}`} aria-pressed={lifted?.id === id}
              onKeyDown={(e) => {
                if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (lifted) { setLifted(null); onReorder(order); cue('drop', e); announce(`${getLabel(it)} dropped at position ${i + 1}`); } else { setLifted({ id, from: i }); cue('tap', e); announce(`${getLabel(it)} lifted. Use arrow keys to move, Space to drop, Escape to cancel.`); } }
                else if (lifted && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) { e.preventDefault(); const to = i + (e.key === 'ArrowUp' ? -1 : 1); if (move(id, to)) { announce(`Moved to position ${to + 1} of ${order.length}`); focusHandle(id); } }
                else if (lifted && e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); setOrder(items); setLifted(null); announce('Reorder cancelled'); focusHandle(id); }
              }}
              onBlur={() => { if (lifted?.id === id) { setLifted(null); onReorder(order); } }}
              onPointerDown={(e) => { if (e.button !== 0) return; e.currentTarget.setPointerCapture(e.pointerId); setDrag({ id, y: e.clientY, startY: e.clientY }); }}
              onPointerMove={(e) => { if (drag?.id !== id) return; const h = rowH(); const dy = e.clientY - drag.startY; if (Math.abs(dy) > h * 0.6) { const n = move(id, i + Math.sign(dy)); if (n) setDrag({ id, y: e.clientY, startY: drag.startY + Math.sign(dy) * h }); else setDrag({ ...drag, y: e.clientY }); } else setDrag({ ...drag, y: e.clientY }); }}
              onPointerUp={(e) => { if (drag?.id === id) { setDrag(null); onReorder(order); cue('drop', e); } }}><G.Grip size={16} /></button>
            <div className="aui-sortable__content">{render(it)}</div>
          </li>
        );
      })}
    </ol>
  );
}
export const ReorderableList = SortableList;
export const DraggableItem = SortableList;
export const DragHandle = ({ label }: { label: string }) => <button type="button" className="aui-draghandle" aria-label={label}><G.Grip size={16} /></button>;
