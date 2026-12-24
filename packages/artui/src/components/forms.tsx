'use client';
import { createContext, forwardRef, useContext, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type InputHTMLAttributes, type ReactNode, type TextareaHTMLAttributes } from 'react';
import { cx, inlineKey, isRtl, useControllable, useEvent, useRoving } from '../react/hooks';
import { LeadIcon, renderIcon, useAnnounce, useCue, type IconSource } from '../react/theme';
import * as G from '../react/glyphs';
import { isColor, onColor } from '../core/theme/color';
import type { Size, Tone } from './buttons';

// ── field composition ──────────────────────────────────────────────────────
export interface FieldCtx { id: string; labelId: string; hintId: string; errorId: string; invalid: boolean; required: boolean; disabled: boolean; hasHint: boolean; hasError: boolean; size: Size; /** Lets a composed <FieldHint>/<FieldError> child join aria-describedby. */ register?: (part: 'hint' | 'error', on: boolean) => void }
const FieldContext = createContext<FieldCtx | null>(null);
export const useField = () => useContext(FieldContext);
export const describedBy = (f: FieldCtx | null, extra?: string) => cx(f?.hasHint && f.hintId, f?.hasError && f.errorId, extra) || undefined;

export interface FormFieldProps { label?: ReactNode; hint?: ReactNode; error?: ReactNode; required?: boolean; optional?: boolean; disabled?: boolean; id?: string; size?: Size; hideLabel?: boolean; className?: string; children: ReactNode; labelAction?: ReactNode; counter?: ReactNode }
/** Label, control, hint and error, associated by id. Errors are announced politely when they appear. */
export function FormField({ label, hint, error, required = false, optional, disabled = false, id, size = 'md', hideLabel, className, children, labelAction, counter }: FormFieldProps) {
  const auto = useId();
  const base = id ?? 'f' + auto.replace(/[^a-zA-Z0-9]/g, '');
  const [parts, setParts] = useState({ hint: false, error: false });
  const register = useMemo(() => (part: 'hint' | 'error', on: boolean) => setParts((p) => (p[part] === on ? p : { ...p, [part]: on })), []);
  const ctx = useMemo<FieldCtx>(() => ({ id: base, labelId: base + '-l', hintId: base + '-h', errorId: base + '-e', invalid: !!error || parts.error, required, disabled, hasHint: !!hint || parts.hint, hasError: !!error || parts.error, size, register }), [base, error, required, disabled, hint, size, parts, register]);
  return (
    <FieldContext.Provider value={ctx}>
      <div className={cx('aui-field', className)} data-invalid={!!error || undefined} data-disabled={disabled || undefined} data-size={size}>
        {label && (
          <div className="aui-field__top">
            <label id={ctx.labelId} htmlFor={base} className={cx('aui-field__label', hideLabel && 'aui-vh')}>
              {label}{required && <RequiredMark />}{optional && <OptionalMark />}
            </label>
            {labelAction}
          </div>
        )}
        {hint && <FieldHint>{hint}</FieldHint>}
        {children}
        {(error || counter) && <div className="aui-field__bottom">{error ? <FieldError>{error}</FieldError> : <span />}{counter}</div>}
      </div>
    </FieldContext.Provider>
  );
}
export const FieldLabel = ({ children, ...r }: React.LabelHTMLAttributes<HTMLLabelElement>) => { const f = useField(); return <label id={f?.labelId} htmlFor={f?.id} className="aui-field__label" {...r}>{children}</label>; };
/** Hint text for the field. Inside FormField it joins the control's aria-describedby, whether passed as `hint` or composed as a child. */
export const FieldHint = ({ children }: { children: ReactNode }) => { const f = useField(); const reg = f?.register; useEffect(() => { reg?.('hint', true); return () => reg?.('hint', false); }, [reg]); return <p id={f?.hintId} className="aui-field__hint">{children}</p>; };
export const FieldDescription = FieldHint;
export function FieldError({ children }: { children: ReactNode }) {
  const f = useField(); const reg = f?.register;
  useEffect(() => { reg?.('error', true); return () => reg?.('error', false); }, [reg]);
  return <p id={f?.errorId} className="aui-field__error" role="alert"><G.ErrorCircle size={14} />{children}</p>;
}
export const RequiredMark = () => <span className="aui-field__req"><span aria-hidden="true"> *</span><span className="aui-vh"> (required)</span></span>;
export const OptionalMark = () => <span className="aui-field__opt"> (optional)</span>;
export const InlineValidation = ({ tone = 'danger', children }: { tone?: 'danger' | 'success' | 'warning'; children: ReactNode }) => (
  <p className="aui-inlinemsg" data-tone={tone} role={tone === 'danger' ? 'alert' : 'status'}>{tone === 'success' ? <G.CheckCircle size={14} /> : tone === 'warning' ? <G.Alert size={14} /> : <G.ErrorCircle size={14} />}{children}</p>
);

export function Fieldset({ legend, hint, error, children, className, hideLegend, ...r }: React.FieldsetHTMLAttributes<HTMLFieldSetElement> & { legend: ReactNode; hint?: ReactNode; error?: ReactNode; hideLegend?: boolean }) {
  const id = useId();
  return (
    <fieldset className={cx('aui-fieldset', className)} aria-describedby={cx(hint && id + 'h', error && id + 'e') || undefined} data-invalid={!!error || undefined} {...r}>
      <legend className={cx('aui-fieldset__legend', hideLegend && 'aui-vh')}>{legend}</legend>
      {hint && <p id={id + 'h'} className="aui-field__hint">{hint}</p>}
      {children}
      {error && <p id={id + 'e'} className="aui-field__error" role="alert"><G.ErrorCircle size={14} />{error}</p>}
    </fieldset>
  );
}
export const Legend = ({ children }: { children: ReactNode }) => <legend className="aui-fieldset__legend">{children}</legend>;
export function FormSection({ title, description, children, className }: { title: ReactNode; description?: ReactNode; children: ReactNode; className?: string }) {
  const id = useId();
  return <section aria-labelledby={id} className={cx('aui-formsection', className)}><div className="aui-formsection__head"><h3 id={id}>{title}</h3>{description && <p className="aui-muted">{description}</p>}</div><div className="aui-formsection__body">{children}</div></section>;
}
export const FormGroup = ({ children, className }: { children: ReactNode; className?: string }) => <div className={cx('aui-formgroup', className)}>{children}</div>;
export const FormRow = ({ children, className }: { children: ReactNode; className?: string }) => <div className={cx('aui-formrow', className)}>{children}</div>;
export const ResponsiveFormLayout = FormRow;
export const FormActions = ({ children, align = 'end', sticky, className }: { children: ReactNode; align?: 'start' | 'end' | 'between'; sticky?: boolean; className?: string }) => <div className={cx('aui-formactions', className)} data-align={align} data-sticky={sticky || undefined}>{children}</div>;

/** Lists errors with links to the fields; receives focus when it appears (after a failed submit). */
export function ValidationSummary({ title = 'Fix the following to continue', errors, focusOnMount = true }: { title?: ReactNode; errors: { id: string; message: ReactNode }[]; focusOnMount?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { if (focusOnMount && errors.length) ref.current?.focus(); }, [errors.length, focusOnMount]);
  if (!errors.length) return null;
  return (
    <div ref={ref} tabIndex={-1} role="alert" className="aui-valsummary" data-tone="danger">
      <p className="aui-valsummary__title"><G.ErrorCircle size={18} />{title}</p>
      <ul>{errors.map((e) => <li key={e.id}><a href={`#${e.id}`} onClick={(ev) => { ev.preventDefault(); document.getElementById(e.id)?.focus(); }}>{e.message}</a></li>)}</ul>
    </div>
  );
}
export const FormSummary = ValidationSummary;

export type SaveState = 'idle' | 'saving' | 'saved' | 'error' | 'offline';
/** Autosave status: text + glyph (never colour alone); status role so changes are announced politely. */
export function AutosaveIndicator({ state, savedAt, onRetry }: { state: SaveState; savedAt?: Date; onRetry?: () => void }) {
  const label = state === 'saving' ? 'Saving…' : state === 'saved' ? `Saved${savedAt ? ' at ' + savedAt.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) : ''}` : state === 'error' ? 'Not saved' : state === 'offline' ? 'Offline — changes kept on this device' : 'All changes saved';
  return (
    <span className="aui-savestatus" data-state={state} role="status">
      <span className="aui-savestatus__glyph" aria-hidden="true">{state === 'saving' ? <G.Spinner size={14} /> : state === 'error' ? <G.ErrorCircle size={14} /> : state === 'offline' ? <G.Alert size={14} /> : <G.Check size={14} />}</span>
      <span>{label}</span>
      {state === 'error' && onRetry && <button type="button" className="aui-linkbtn" onClick={onRetry}>Retry</button>}
    </span>
  );
}
export const SaveStatus = AutosaveIndicator;
/** Warns before leaving with unsaved changes (beforeunload) and shows a persistent notice. */
export function UnsavedChangesNotice({ dirty, onSave, onDiscard, message = 'You have unsaved changes' }: { dirty: boolean; onSave?: () => void; onDiscard?: () => void; message?: ReactNode }) {
  useEffect(() => {
    if (!dirty) return;
    const h = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', h);
    return () => window.removeEventListener('beforeunload', h);
  }, [dirty]);
  if (!dirty) return null;
  return (
    <div className="aui-unsaved" role="status" data-tone="warning">
      <G.Alert size={16} /><span>{message}</span>
      <span className="aui-unsaved__actions">
        {onDiscard && <button type="button" className="aui-btn" data-variant="ghost" data-tone="neutral" data-size="sm" onClick={onDiscard}><span className="aui-btn__content">Discard</span></button>}
        {onSave && <button type="button" className="aui-btn" data-variant="solid" data-size="sm" onClick={onSave}><span className="aui-btn__content">Save</span></button>}
      </span>
    </div>
  );
}

// ── text inputs ─────────────────────────────────────────────────────────────
export interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size' | 'prefix'> {
  label?: ReactNode; hint?: ReactNode; error?: ReactNode; optional?: boolean; hideLabel?: boolean; size?: Size;
  leadingIcon?: IconSource; trailingIcon?: IconSource; prefix?: ReactNode; suffix?: ReactNode;
  /** Visible trailing action (e.g. a button). */ trailingAction?: ReactNode;
  clearable?: boolean; onClear?: () => void; showCount?: boolean | 'words'; fieldClassName?: string; inputClassName?: string;
}
/** Text field. Wraps itself in FormField when `label` is given; otherwise inherits an enclosing FormField. */
export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(function TextField(props, ref) {
  const { label, hint, error, optional, hideLabel, size = 'md', required, disabled, id, fieldClassName, showCount, maxLength, ...r } = props;
  const [count, setCount] = useState(() => String(props.value ?? props.defaultValue ?? '').length);
  const [words, setWords] = useState(0);
  const counter = showCount ? <span className="aui-field__count" aria-live="polite" aria-atomic="true">{showCount === 'words' ? `${words} words` : maxLength ? `${count} / ${maxLength}` : count}</span> : undefined;
  const control = <InputControl ref={ref} {...r} size={size} required={required} disabled={disabled} maxLength={maxLength} onCount={showCount ? (v) => { setCount(v.length); setWords(v.trim() ? v.trim().split(/\s+/).length : 0); } : undefined} />;
  if (label === undefined) return control;
  return <FormField label={label} hint={hint} error={error} required={required} optional={optional} disabled={disabled} id={id} size={size} hideLabel={hideLabel} className={fieldClassName} counter={counter}>{control}</FormField>;
});

const InputControl = forwardRef<HTMLInputElement, Omit<TextFieldProps, 'label' | 'hint' | 'error'> & { onCount?: (v: string) => void }>(function InputControl({ size = 'md', leadingIcon, trailingIcon, prefix, suffix, trailingAction, clearable, onClear, onCount, className, inputClassName, onChange, ...r }, ref) {
  const f = useField();
  const inner = useRef<HTMLInputElement>(null);
  const [hasValue, setHasValue] = useState(!!(r.value ?? r.defaultValue));
  useEffect(() => { if (r.value !== undefined) { setHasValue(String(r.value).length > 0); onCount?.(String(r.value)); } }, [r.value]); // eslint-disable-line
  const setRefs = (el: HTMLInputElement | null) => { inner.current = el; if (typeof ref === 'function') ref(el); else if (ref) ref.current = el; };
  const clear = () => {
    const el = inner.current!;
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!;
    setter.call(el, '');
    el.dispatchEvent(new Event('input', { bubbles: true }));
    onClear?.();
    el.focus();
  };
  return (
    <div className={cx('aui-input', className)} data-size={size} data-invalid={f?.invalid || r['aria-invalid'] || undefined} data-disabled={r.disabled || f?.disabled || undefined}>
      {leadingIcon && <span className="aui-input__icon">{renderIcon(leadingIcon, { size: 18 })}</span>}
      {prefix && <span className="aui-input__affix" aria-hidden="true">{prefix}</span>}
      <input ref={setRefs} id={r.id ?? f?.id} className={cx('aui-input__control', inputClassName)} aria-invalid={f?.invalid || undefined} aria-required={f?.required || r.required || undefined}
        aria-describedby={describedBy(f, r['aria-describedby'])} disabled={r.disabled ?? f?.disabled}
        onChange={(e) => { setHasValue(e.target.value.length > 0); onCount?.(e.target.value); onChange?.(e); }} {...r} />
      {suffix && <span className="aui-input__affix" aria-hidden="true">{suffix}</span>}
      {clearable && hasValue && !r.readOnly && <button type="button" className="aui-input__clear" aria-label="Clear" onClick={clear}><G.Close size={14} /></button>}
      {trailingIcon && <span className="aui-input__icon">{renderIcon(trailingIcon, { size: 18 })}</span>}
      {trailingAction && <span className="aui-input__action">{trailingAction}</span>}
    </div>
  );
});
export const TextInput = TextField;
const typed = (type: string, extra: Partial<TextFieldProps>, name: string) => { const C = forwardRef<HTMLInputElement, TextFieldProps>((p, ref) => <TextField ref={ref} type={type} {...extra} {...p} />); C.displayName = name; return C; };
export const EmailField = typed('email', { autoComplete: 'email', inputMode: 'email', spellCheck: false }, 'EmailField');
export const UsernameField = typed('text', { autoComplete: 'username', autoCapitalize: 'none', spellCheck: false }, 'UsernameField');
export const UrlField = typed('url', { inputMode: 'url', spellCheck: false, placeholder: 'https://' }, 'UrlField');
export const PhoneField = typed('tel', { autoComplete: 'tel', inputMode: 'tel' }, 'PhoneField');
export const PostalCodeField = typed('text', { autoComplete: 'postal-code', spellCheck: false }, 'PostalCodeField');
export const SearchField = typed('search', { leadingIcon: <G.Search />, clearable: true, enterKeyHint: 'search', role: 'searchbox' as any }, 'SearchField');
export const InlineSearch = typed('search', { leadingIcon: <G.Search />, clearable: true, size: 'sm', hideLabel: true }, 'InlineSearch');
export const ClearableField = typed('text', { clearable: true }, 'ClearableField');
export const LeadingIconField = TextField;
export const TrailingActionField = TextField;
export const CharacterCountField = typed('text', { showCount: true }, 'CharacterCountField');
export const WordCountField = typed('text', { showCount: 'words' }, 'WordCountField');

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> { label?: ReactNode; hint?: ReactNode; error?: ReactNode; optional?: boolean; autoGrow?: boolean; maxRows?: number; showCount?: boolean | 'words'; hideLabel?: boolean }
export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea({ label, hint, error, optional, autoGrow, maxRows = 12, showCount, hideLabel, required, disabled, id, className, onChange, rows = 3, ...r }, ref) {
  const inner = useRef<HTMLTextAreaElement>(null);
  const [len, setLen] = useState(String(r.value ?? r.defaultValue ?? '').length);
  const [words, setWords] = useState(0);
  const fit = useEvent(() => {
    const el = inner.current; if (!el || !autoGrow) return;
    el.style.height = 'auto';
    const lh = parseFloat(getComputedStyle(el).lineHeight) || 20;
    el.style.height = Math.min(el.scrollHeight + 2, lh * maxRows + 24) + 'px';
  });
  useLayoutEffect(() => { fit(); }, [r.value, fit]);
  const setRefs = (el: HTMLTextAreaElement | null) => { inner.current = el; if (typeof ref === 'function') ref(el); else if (ref) ref.current = el; };
  const control = (f: FieldCtx | null) => (
    <div className={cx('aui-input', 'aui-input--area', className)} data-invalid={f?.invalid || undefined} data-autogrow={autoGrow || undefined}>
      <textarea ref={setRefs} id={id ?? f?.id} rows={rows} className="aui-input__control" aria-invalid={f?.invalid || undefined} aria-describedby={describedBy(f)} required={required} disabled={disabled}
        onChange={(e) => { setLen(e.target.value.length); setWords(e.target.value.trim() ? e.target.value.trim().split(/\s+/).length : 0); fit(); onChange?.(e); }} {...r} />
    </div>
  );
  if (label === undefined) return <FieldConsumer>{control}</FieldConsumer>;
  const counter = showCount ? <span className="aui-field__count" aria-live="polite">{showCount === 'words' ? `${words} words` : r.maxLength ? `${len} / ${r.maxLength}` : len}</span> : undefined;
  return <FormField label={label} hint={hint} error={error} required={required} optional={optional} disabled={disabled} id={id} hideLabel={hideLabel} counter={counter}><FieldConsumer>{control}</FieldConsumer></FormField>;
});
const FieldConsumer = ({ children }: { children: (f: FieldCtx | null) => ReactNode }) => <>{children(useField())}</>;
export const AutoGrowingTextarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function AutoGrowingTextarea(p, ref) { return <Textarea ref={ref} autoGrow {...p} />; });

// ── password ───────────────────────────────────────────────────────────────
export interface PasswordRule { id: string; label: string; test: (v: string) => boolean }
export const DEFAULT_PASSWORD_RULES: PasswordRule[] = [
  { id: 'len', label: 'At least 12 characters', test: (v) => v.length >= 12 },
  { id: 'case', label: 'Upper- and lowercase letters', test: (v) => /[a-z]/.test(v) && /[A-Z]/.test(v) },
  { id: 'num', label: 'At least one number', test: (v) => /\d/.test(v) },
  { id: 'sym', label: 'At least one symbol', test: (v) => /[^A-Za-z0-9]/.test(v) },
];
export function passwordScore(v: string, rules = DEFAULT_PASSWORD_RULES) { if (!v) return 0; const met = rules.filter((r) => r.test(v)).length; return Math.max(1, Math.round((met / rules.length) * 4)) as 0 | 1 | 2 | 3 | 4; }
const SCORE_LABEL = ['', 'Weak', 'Fair', 'Good', 'Strong'];
export function PasswordStrength({ value, rules = DEFAULT_PASSWORD_RULES }: { value: string; rules?: PasswordRule[] }) {
  const s = passwordScore(value, rules);
  return (
    <div className="aui-pwstrength" data-score={s}>
      <div className="aui-pwstrength__bars" aria-hidden="true">{[1, 2, 3, 4].map((i) => <span key={i} data-on={i <= s || undefined} />)}</div>
      <span className="aui-pwstrength__label" aria-live="polite">{s ? `Strength: ${SCORE_LABEL[s]}` : ''}</span>
    </div>
  );
}
export function PasswordRequirements({ value, rules = DEFAULT_PASSWORD_RULES, id }: { value: string; rules?: PasswordRule[]; id?: string }) {
  return (
    <ul className="aui-pwreqs" id={id} aria-label="Password requirements">
      {rules.map((r) => { const ok = r.test(value); return <li key={r.id} data-met={ok || undefined}>{ok ? <G.Check size={14} /> : <G.Dash size={14} />}<span>{r.label}</span><span className="aui-vh">{ok ? ' (met)' : ' (not met)'}</span></li>; })}
    </ul>
  );
}
export const PasswordField = forwardRef<HTMLInputElement, TextFieldProps & { showStrength?: boolean; showRequirements?: boolean; rules?: PasswordRule[]; newPassword?: boolean }>(function PasswordField({ showStrength, showRequirements, rules, newPassword, onChange, ...p }, ref) {
  const [shown, setShown] = useState(false);
  const [v, setV] = useState(String(p.value ?? p.defaultValue ?? ''));
  const reqId = useId();
  return (
    <div className="aui-stack" style={{ ['--gap' as any]: 'var(--aui-s-3)' }}>
      <TextField ref={ref} type={shown ? 'text' : 'password'} autoComplete={newPassword ? 'new-password' : 'current-password'} spellCheck={false} autoCapitalize="none"
        aria-describedby={showRequirements ? reqId : undefined}
        trailingAction={<button type="button" className="aui-input__toggle" aria-pressed={shown} aria-label="Show password" onClick={() => setShown(!shown)}>{shown ? <G.EyeOff size={18} /> : <G.Eye size={18} />}</button>}
        onChange={(e) => { setV(e.target.value); onChange?.(e); }} {...p} />
      {showStrength && <PasswordStrength value={String(p.value ?? v)} rules={rules} />}
      {showRequirements && <PasswordRequirements id={reqId} value={String(p.value ?? v)} rules={rules} />}
    </div>
  );
});

// ── number ───────────────────────────────────────────────────────────────
export interface NumberFieldProps extends Omit<TextFieldProps, 'value' | 'defaultValue' | 'onChange' | 'type' | 'min' | 'max' | 'step'> {
  value?: number | null; defaultValue?: number | null; onValueChange?: (v: number | null) => void;
  min?: number; max?: number; step?: number; largeStep?: number; format?: Intl.NumberFormatOptions; locale?: string; steppers?: boolean;
}
/** Number field: text input with spinbutton semantics, locale formatting on blur, arrow/PageUp/PageDown stepping. */
export const NumberField = forwardRef<HTMLInputElement, NumberFieldProps>(function NumberField({ value, defaultValue = null, onValueChange, min = -Infinity, max = Infinity, step = 1, largeStep, format, locale, steppers = true, onBlur, onKeyDown, ...p }, ref) {
  const [num, setNum] = useControllable<number | null>(value, defaultValue, onValueChange);
  const fmt = useMemo(() => new Intl.NumberFormat(locale, format ?? { maximumFractionDigits: 6 }), [locale, format]);
  const [text, setText] = useState(num == null ? '' : fmt.format(num));
  const [editing, setEditing] = useState(false);
  useEffect(() => { if (!editing) setText(num == null ? '' : fmt.format(num)); }, [num, fmt, editing]);
  const parse = (s: string) => {
    const pct = format?.style === 'percent';
    const group = fmt.formatToParts(11111).find((x) => x.type === 'group')?.value ?? ',';
    const dec = fmt.formatToParts(1.1).find((x) => x.type === 'decimal')?.value ?? '.';
    const clean = s.split(group).join('').replace(dec, '.').replace(/[^\d.\-]/g, '');
    if (!clean || clean === '-' ) return null;
    const n = parseFloat(clean);
    return isNaN(n) ? null : pct ? n / 100 : n;
  };
  const clamp = (n: number) => Math.min(max, Math.max(min, Math.round(n / step) * step === n ? n : n));
  const commit = (n: number | null) => { const c = n == null ? null : clamp(+n.toFixed(10)); setNum(c); setText(c == null ? '' : fmt.format(c)); };
  const bump = (d: number) => commit((num ?? (min > -Infinity ? min : 0)) + d);
  const ctx = useField();
  return (
    <TextField ref={ref} type="text" inputMode={format?.maximumFractionDigits === 0 ? 'numeric' : 'decimal'} role="spinbutton" aria-valuenow={num ?? undefined} aria-valuetext={num == null ? undefined : fmt.format(num)}
      aria-valuemin={isFinite(min) ? min : undefined} aria-valuemax={isFinite(max) ? max : undefined} autoComplete="off" value={text} className="aui-number"
      onChange={(e) => { setEditing(true); setText(e.target.value); }}
      onBlur={(e) => { setEditing(false); commit(parse(text)); onBlur?.(e); }}
      onKeyDown={(e) => {
        const big = largeStep ?? step * 10;
        const map: Record<string, () => void> = { ArrowUp: () => bump(step), ArrowDown: () => bump(-step), PageUp: () => bump(big), PageDown: () => bump(-big), Home: () => isFinite(min) && commit(min), End: () => isFinite(max) && commit(max), Enter: () => { setEditing(false); commit(parse(text)); } };
        if (map[e.key]) { e.preventDefault(); setEditing(false); map[e.key](); }
        onKeyDown?.(e);
      }}
      trailingAction={steppers ? (
        <span className="aui-number__steps">
          <button type="button" tabIndex={-1} aria-label="Decrease" disabled={num != null && num <= min || ctx?.disabled} onClick={() => bump(-step)}><G.Minus size={14} /></button>
          <button type="button" tabIndex={-1} aria-label="Increase" disabled={num != null && num >= max || ctx?.disabled} onClick={() => bump(step)}><G.Plus size={14} /></button>
        </span>
      ) : undefined} {...p} />
  );
});
export const CurrencyField = forwardRef<HTMLInputElement, NumberFieldProps & { currency?: string }>(function CurrencyField({ currency = 'USD', ...p }, ref) { return <NumberField ref={ref} format={{ style: 'currency', currency }} step={1} steppers={false} {...p} />; });
export const PercentageField = forwardRef<HTMLInputElement, NumberFieldProps>(function PercentageField(p, ref) { return <NumberField ref={ref} format={{ style: 'percent', maximumFractionDigits: 1 }} step={0.01} min={0} max={1} {...p} />; });

/** One-time code input: separate cells, paste fills all, arrows/backspace move, autocomplete one-time-code. */
export function OtpInput({ length = 6, value, defaultValue = '', onValueChange, onComplete, label = 'Verification code', mask, alphanumeric, disabled, invalid }: { length?: number; value?: string; defaultValue?: string; onValueChange?: (v: string) => void; onComplete?: (v: string) => void; label?: string; mask?: boolean; alphanumeric?: boolean; disabled?: boolean; invalid?: boolean }) {
  const [v, setV] = useControllable(value, defaultValue, onValueChange);
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const ok = alphanumeric ? /[a-z0-9]/i : /\d/;
  const set = (next: string) => { const s = next.slice(0, length); setV(s); if (s.length === length) onComplete?.(s); };
  const f = useField();
  return (
    <div role="group" aria-label={label} className="aui-otp" dir="ltr" data-invalid={invalid || f?.invalid || undefined}>
      {Array.from({ length }, (_, i) => (
        <input key={i} ref={(el) => { refs.current[i] = el; }} className="aui-otp__cell" inputMode={alphanumeric ? 'text' : 'numeric'} autoComplete={i === 0 ? 'one-time-code' : 'off'}
          aria-label={`${label}, character ${i + 1} of ${length}`} id={i === 0 ? f?.id : undefined} maxLength={i === 0 ? length : 1} type={mask ? 'password' : 'text'} disabled={disabled}
          value={v[i] ?? ''} aria-invalid={invalid || f?.invalid || undefined}
          onFocus={(e) => e.target.select()}
          onChange={(e) => {
            const chars = e.target.value.split('').filter((c) => ok.test(c));
            if (!chars.length) return;
            const arr = v.padEnd(length, ' ').split('');
            chars.forEach((c, k) => { if (i + k < length) arr[i + k] = alphanumeric ? c.toUpperCase() : c; });
            set(arr.join('').replace(/\s+$/, ''));
            refs.current[Math.min(length - 1, i + chars.length)]?.focus();
          }}
          onKeyDown={(e) => {
            if (e.key === 'Backspace') { e.preventDefault(); const arr = v.split(''); if (arr[i]) { arr[i] = ''; set(arr.join('').trimEnd()); } else if (i > 0) { arr[i - 1] = ''; set(arr.join('').trimEnd()); refs.current[i - 1]?.focus(); } }
            else if (e.key === 'ArrowLeft' && i > 0) { e.preventDefault(); refs.current[i - 1]?.focus(); }
            else if (e.key === 'ArrowRight' && i < length - 1) { e.preventDefault(); refs.current[i + 1]?.focus(); }
          }} />
      ))}
    </div>
  );
}
export const PinInput = (p: React.ComponentProps<typeof OtpInput>) => <OtpInput length={4} mask label="PIN" {...p} />;
export const CodeInput = (p: React.ComponentProps<typeof OtpInput>) => <OtpInput alphanumeric label="Code" {...p} />;

// ── checkbox / radio / switch ──────────────────────────────────────────────
export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'size'> { label: ReactNode; description?: ReactNode; checked?: boolean; defaultChecked?: boolean; indeterminate?: boolean; onCheckedChange?: (c: boolean) => void; onChange?: React.ChangeEventHandler<HTMLInputElement>; error?: ReactNode; size?: 'sm' | 'md' | 'lg' }
/** Native checkbox (keeps form + a11y semantics) with a drawn check path; indeterminate is reflected to the DOM. */
export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox({ label, description, checked, defaultChecked = false, indeterminate, onCheckedChange, onChange, error, className, size = 'md', id, ...r }, ref) {
  const [c, setC] = useControllable(checked, defaultChecked, onCheckedChange);
  const inner = useRef<HTMLInputElement>(null);
  const cue = useCue();
  const auto = useId(); const iid = id ?? auto;
  useLayoutEffect(() => { if (inner.current) inner.current.indeterminate = !!indeterminate; }, [indeterminate]);
  return (
    <div className={cx('aui-check', className)} data-size={size} data-invalid={!!error || undefined}>
      <span className="aui-check__box">
        <input ref={(el) => { inner.current = el; if (typeof ref === 'function') ref(el); else if (ref) ref.current = el; }} type="checkbox" id={iid} checked={c} aria-invalid={!!error || undefined}
          aria-describedby={cx(description && iid + 'd', error && iid + 'e') || undefined} onChange={(e) => { setC(e.target.checked); cue(e.target.checked ? 'toggle-on' : 'toggle-off', e); onChange?.(e); }} {...r} />
        <svg viewBox="0 0 16 16" aria-hidden="true" className="aui-check__mark">{indeterminate ? <path d="M4 8h8" /> : <path d="M3.5 8.5 6.5 11.5 12.5 4.5" pathLength={1} />}</svg>
      </span>
      <span className="aui-check__text">
        <label htmlFor={iid} className="aui-check__label">{label}</label>
        {description && <span id={iid + 'd'} className="aui-check__desc">{description}</span>}
        {error && <span id={iid + 'e'} className="aui-field__error"><G.ErrorCircle size={14} />{error}</span>}
      </span>
    </div>
  );
});
export const IndeterminateCheckbox = Checkbox;

export interface Option<V = string> { value: V; label: ReactNode; description?: ReactNode; disabled?: boolean; icon?: IconSource; meta?: ReactNode }
export function CheckboxGroup({ legend, options, value, defaultValue = [], onValueChange, hint, error, orientation = 'vertical', selectAll }: { legend: ReactNode; options: Option[]; value?: string[]; defaultValue?: string[]; onValueChange?: (v: string[]) => void; hint?: ReactNode; error?: ReactNode; orientation?: 'vertical' | 'horizontal'; selectAll?: string }) {
  const [v, setV] = useControllable(value, defaultValue, onValueChange);
  const enabled = options.filter((o) => !o.disabled).map((o) => o.value);
  const all = enabled.every((x) => v.includes(x)), some = enabled.some((x) => v.includes(x));
  return (
    <Fieldset legend={legend} hint={hint} error={error}>
      <div className="aui-choicelist" data-orientation={orientation}>
        {selectAll && <Checkbox label={selectAll} checked={all} indeterminate={some && !all} onCheckedChange={(c) => setV(c ? enabled : [])} />}
        {options.map((o) => <Checkbox key={o.value} label={o.label} description={o.description} disabled={o.disabled} checked={v.includes(o.value)} onCheckedChange={(c) => setV(c ? [...v, o.value] : v.filter((x) => x !== o.value))} />)}
      </div>
    </Fieldset>
  );
}

const RadioCtx = createContext<{ name: string; value: string; set: (v: string, e: React.SyntheticEvent) => void; disabled?: boolean } | null>(null);
export function Radio({ value, label, description, disabled }: { value: string; label: ReactNode; description?: ReactNode; disabled?: boolean }) {
  const g = useContext(RadioCtx)!;
  const id = useId();
  return (
    <div className="aui-radio" data-disabled={disabled || g.disabled || undefined}>
      <span className="aui-radio__dot"><input type="radio" id={id} name={g.name} value={value} checked={g.value === value} disabled={disabled || g.disabled} aria-describedby={description ? id + 'd' : undefined} onChange={(e) => g.set(value, e)} /><span aria-hidden="true" /></span>
      <span className="aui-check__text"><label htmlFor={id} className="aui-check__label">{label}</label>{description && <span id={id + 'd'} className="aui-check__desc">{description}</span>}</span>
    </div>
  );
}
/** Native radio group in a fieldset (arrow keys + single tab stop come from the browser). */
export function RadioGroup({ legend, options, value, defaultValue, onValueChange, name, hint, error, orientation = 'vertical', disabled, children, hideLegend }: { legend: ReactNode; options?: Option[]; value?: string; defaultValue?: string; onValueChange?: (v: string) => void; name?: string; hint?: ReactNode; error?: ReactNode; orientation?: 'vertical' | 'horizontal'; disabled?: boolean; children?: ReactNode; hideLegend?: boolean }) {
  const [v, setV] = useControllable(value, defaultValue ?? '', onValueChange);
  const auto = useId();
  const cue = useCue();
  return (
    <RadioCtx.Provider value={{ name: name ?? auto, value: v, set: (x, e) => { setV(x); cue('select', e); }, disabled }}>
      <Fieldset legend={legend} hint={hint} error={error} hideLegend={hideLegend}>
        <div className="aui-choicelist" data-orientation={orientation}>{options?.map((o) => <Radio key={o.value} {...o} />)}{children}</div>
      </Fieldset>
    </RadioCtx.Provider>
  );
}
/** Radio group rendered as selectable cards (still native radios). */
export function RadioCardGroup({ legend, options, value, defaultValue, onValueChange, name, columns, hint, error, hideLegend }: { legend: ReactNode; options: Option[]; value?: string; defaultValue?: string; onValueChange?: (v: string) => void; name?: string; columns?: number; hint?: ReactNode; error?: ReactNode; hideLegend?: boolean }) {
  const [v, setV] = useControllable(value, defaultValue ?? '', onValueChange);
  const auto = useId();
  const cue = useCue();
  return (
    <Fieldset legend={legend} hint={hint} error={error} hideLegend={hideLegend}>
      <div className="aui-radiocards" style={columns ? { ['--cols' as any]: columns } : undefined}>
        {options.map((o) => {
          const id = auto + o.value;
          return (
            <label key={o.value} htmlFor={id} className="aui-optioncard" data-checked={v === o.value || undefined} data-disabled={o.disabled || undefined}>
              <input type="radio" id={id} name={name ?? auto} value={o.value} checked={v === o.value} disabled={o.disabled} onChange={(e) => { setV(o.value); cue('select', e); }} className="aui-vh" aria-describedby={o.description ? id + 'd' : undefined} />
              {o.icon && <span className="aui-optioncard__icon"><LeadIcon icon={o.icon} size={22} /></span>}
              <span className="aui-optioncard__body"><span className="aui-optioncard__label">{o.label}</span>{o.description && <span id={id + 'd'} className="aui-optioncard__desc">{o.description}</span>}</span>
              {o.meta && <span className="aui-optioncard__meta">{o.meta}</span>}
              <span className="aui-optioncard__mark" aria-hidden="true"><G.Check size={14} /></span>
            </label>
          );
        })}
      </div>
    </Fieldset>
  );
}
export const OptionCard = RadioCardGroup;

export interface SwitchProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'size'> { label: ReactNode; description?: ReactNode; checked?: boolean; defaultChecked?: boolean; onCheckedChange?: (c: boolean) => void; labelPosition?: 'start' | 'end'; size?: 'sm' | 'md' | 'lg'; stateText?: [string, string] }
/** Switch: native checkbox with role="switch"; thumb travels and settles; optional visible On/Off text. */
export const Switch = forwardRef<HTMLInputElement, SwitchProps>(function Switch({ label, description, checked, defaultChecked = false, onCheckedChange, labelPosition = 'start', size = 'md', stateText, className, id, ...r }, ref) {
  const [c, setC] = useControllable(checked, defaultChecked, onCheckedChange);
  const cue = useCue();
  const auto = useId(); const iid = id ?? auto;
  return (
    <div className={cx('aui-switch', className)} data-size={size} data-label={labelPosition}>
      <span className="aui-check__text"><label htmlFor={iid} className="aui-check__label">{label}</label>{description && <span id={iid + 'd'} className="aui-check__desc">{description}</span>}</span>
      <span className="aui-switch__track">
        <input ref={ref} type="checkbox" role="switch" id={iid} checked={c} aria-describedby={description ? iid + 'd' : undefined} onChange={(e) => { setC(e.target.checked); cue(e.target.checked ? 'toggle-on' : 'toggle-off', e); }} {...r} />
        <span className="aui-switch__thumb" aria-hidden="true" />
      </span>
      {stateText && <span className="aui-switch__state" aria-hidden="true">{c ? stateText[0] : stateText[1]}</span>}
    </div>
  );
});
export const SettingsSwitch = (p: SwitchProps) => <Switch className="aui-switch--settings" {...p} />;
export function SwitchGroup({ legend, children, hint }: { legend: ReactNode; children: ReactNode; hint?: ReactNode }) {
  return <Fieldset legend={legend} hint={hint}><div className="aui-switchgroup">{children}</div></Fieldset>;
}

// ── native select ─────────────────────────────────────────────────────────
export const NativeSelect = forwardRef<HTMLSelectElement, Omit<React.SelectHTMLAttributes<HTMLSelectElement>, 'size'> & { label?: ReactNode; hint?: ReactNode; error?: ReactNode; options: (Option | { group: string; options: Option[] })[]; placeholder?: string; size?: Size; hideLabel?: boolean }>(function NativeSelect({ label, hint, error, options, placeholder, size = 'md', id, required, disabled, hideLabel, className, ...r }, ref) {
  const ctl = (f: FieldCtx | null) => (
    <div className={cx('aui-input', 'aui-input--select', className)} data-size={size} data-invalid={f?.invalid || undefined}>
      <select ref={ref} id={id ?? f?.id} className="aui-input__control" aria-invalid={f?.invalid || undefined} aria-describedby={describedBy(f)} required={required} disabled={disabled} {...r}>
        {placeholder && <option value="" disabled>{placeholder}</option>}
        {options.map((o: any) => o.group ? <optgroup key={o.group} label={o.group}>{o.options.map((x: Option) => <option key={x.value} value={x.value} disabled={x.disabled}>{x.label as string}</option>)}</optgroup> : <option key={o.value} value={o.value} disabled={o.disabled}>{o.label as string}</option>)}
      </select>
      <span className="aui-input__chev" aria-hidden="true"><G.ChevronDown size={16} /></span>
    </div>
  );
  if (label === undefined) return <FieldConsumer>{ctl}</FieldConsumer>;
  return <FormField label={label} hint={hint} error={error} required={required} disabled={disabled} id={id} size={size} hideLabel={hideLabel}><FieldConsumer>{ctl}</FieldConsumer></FormField>;
});

// ── segmented / chips ──────────────────────────────────────────────────────
/**
 * Segmented control: radio-group semantics, one tab stop, arrows move and select, thumb glides between
 * segments (CSS transition on --x/--w measured from the selected segment).
 */
export function SegmentedControl({ label, options, value, defaultValue, onValueChange, size = 'md', fullWidth, iconOnly, className, showLabel }: { label: string; options: Option[]; value?: string; defaultValue?: string; onValueChange?: (v: string) => void; size?: Size; fullWidth?: boolean; iconOnly?: boolean; className?: string; /** Show the label above the control (it is always the accessible name). */ showLabel?: boolean }) {
  const [v, setV] = useControllable(value, defaultValue ?? options[0]?.value, onValueChange);
  const ref = useRef<HTMLDivElement>(null);
  const cue = useCue();
  const idx = options.findIndex((o) => o.value === v);
  const onKey = useRoving(ref, { selector: '[role=radio]', activeIndex: idx, onMove: (el) => setV(el.dataset.value!) });
  useIndicator(ref, '[aria-checked=true]', [v]);
  const lid = useId();
  const group = (
    <div ref={ref} role="radiogroup" aria-label={showLabel ? undefined : label} aria-labelledby={showLabel ? lid : undefined} className={cx('aui-segmented', className)} data-size={size} data-full={fullWidth || undefined} onKeyDown={onKey}>
      <span className="aui-indicator" aria-hidden="true" />
      {options.map((o) => (
        <button key={o.value} type="button" role="radio" data-value={o.value} aria-checked={v === o.value} disabled={o.disabled} aria-label={iconOnly && typeof o.label === 'string' ? o.label : undefined}
          className="aui-segmented__item" onClick={(e) => { if (v !== o.value) { setV(o.value); cue('select', e); } }}>
          {renderIcon(o.icon, { size: 16 })}{!iconOnly && <span>{o.label}</span>}
        </button>
      ))}
    </div>
  );
  return showLabel ? <div className="aui-segmented-field"><span id={lid} className="aui-field__label">{label}</span>{group}</div> : group;
}
/**
 * Measures the active item and writes --ind-x/--ind-y/--ind-w/--ind-h on the container. CSS transitions
 * those (control duration + spring), so the indicator travels; reduced motion sets the duration to 0.
 */
export function useIndicator(ref: React.RefObject<HTMLElement | null>, activeSelector: string, deps: unknown[]) {
  const measure = useEvent(() => {
    const root = ref.current; if (!root) return;
    const a = root.querySelector<HTMLElement>(activeSelector);
    if (!a) { root.style.setProperty('--ind-o', '0'); return; }
    // Measure relative to the container's padding box (works for nested targets such as an icon inside a link).
    const rb = root.getBoundingClientRect(), ab = a.getBoundingClientRect();
    const sx = rb.width ? root.offsetWidth / rb.width : 1;
    root.style.setProperty('--ind-x', (ab.left - rb.left) * sx - root.clientLeft + root.scrollLeft + 'px');
    root.style.setProperty('--ind-y', (ab.top - rb.top) * sx - root.clientTop + root.scrollTop + 'px');
    root.style.setProperty('--ind-w', ab.width * sx + 'px');
    root.style.setProperty('--ind-h', ab.height * sx + 'px');
    root.style.setProperty('--ind-o', '1');
    if (!root.dataset.indReady) requestAnimationFrame(() => { root.dataset.indReady = '1'; });
  });
  useLayoutEffect(() => { measure(); }, deps); // eslint-disable-line
  useEffect(() => {
    if (typeof ResizeObserver === 'undefined' || !ref.current) return;
    const ro = new ResizeObserver(() => measure());
    ro.observe(ref.current);
    ref.current.querySelectorAll(':scope > *').forEach((c) => ro.observe(c));
    document.fonts?.ready.then(() => measure());
    return () => ro.disconnect();
  }, []); // eslint-disable-line
}

/** Choice chips (single → radio semantics) or filter chips (multiple → pressed toggles). */
export function ChoiceChips({ label, options, value, defaultValue, onValueChange, multiple, size = 'md', className }: { label: string; options: Option[]; value?: string | string[]; defaultValue?: string | string[]; onValueChange?: (v: any) => void; multiple?: boolean; size?: Size; className?: string }) {
  const [v, setV] = useControllable<string | string[]>(value, defaultValue ?? (multiple ? [] : ''), onValueChange);
  const ref = useRef<HTMLDivElement>(null);
  const cue = useCue();
  const on = (x: string) => (multiple ? (v as string[]).includes(x) : v === x);
  const onKey = useRoving(ref, { selector: 'button', activeIndex: multiple ? undefined : options.findIndex((o) => o.value === v) });
  return (
    <div ref={ref} role={multiple ? 'group' : 'radiogroup'} aria-label={label} className={cx('aui-chips', className)} data-size={size} onKeyDown={onKey}>
      {options.map((o) => (
        <button key={o.value} type="button" className="aui-chip" data-interactive="" data-selected={on(o.value) || undefined} disabled={o.disabled}
          role={multiple ? undefined : 'radio'} aria-checked={multiple ? undefined : on(o.value)} aria-pressed={multiple ? on(o.value) : undefined}
          onClick={(e) => { if (multiple) { const a = v as string[]; setV(on(o.value) ? a.filter((x) => x !== o.value) : [...a, o.value]); cue(on(o.value) ? 'toggle-off' : 'toggle-on', e); } else { setV(o.value); cue('select', e); } }}>
          <span className="aui-chip__check" aria-hidden="true"><G.Check size={14} /></span>
          {renderIcon(o.icon, { size: 16 })}<span>{o.label}</span>{o.meta != null && <span className="aui-chip__meta">{o.meta}</span>}
        </button>
      ))}
    </div>
  );
}
export const FilterChips = (p: React.ComponentProps<typeof ChoiceChips>) => <ChoiceChips multiple {...p} />;

// ── slider ─────────────────────────────────────────────────────────────────
interface SliderBase { label: string; min?: number; max?: number; step?: number; largeStep?: number; disabled?: boolean; format?: (v: number) => string; marks?: { value: number; label?: string }[]; showValue?: boolean; hideLabel?: boolean; className?: string; tone?: Tone }
/** APG slider (one or two thumbs). Pointer drag, keyboard (arrows, PageUp/Down, Home/End), aria-valuetext. */
export function Slider(p: SliderBase & { value?: number; defaultValue?: number; onValueChange?: (v: number) => void }) {
  const [v, setV] = useControllable(p.value, p.defaultValue ?? p.min ?? 0, p.onValueChange);
  return <SliderImpl {...p} values={[v]} onValues={(a) => setV(a[0])} />;
}
export function RangeSlider(p: SliderBase & { value?: [number, number]; defaultValue?: [number, number]; onValueChange?: (v: [number, number]) => void; minGap?: number; thumbLabels?: [string, string] }) {
  const [v, setV] = useControllable<[number, number]>(p.value, p.defaultValue ?? [p.min ?? 0, p.max ?? 100], p.onValueChange);
  return <SliderImpl {...p} values={v} onValues={(a) => setV(a as [number, number])} />;
}
export const DualRangeSlider = RangeSlider;
function SliderImpl({ label, min = 0, max = 100, step = 1, largeStep, disabled, format = String, marks, showValue = true, hideLabel, className, values, onValues, minGap = 0, thumbLabels, tone }: SliderBase & { values: number[]; onValues: (v: number[]) => void; minGap?: number; thumbLabels?: [string, string] }) {
  const track = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<number | null>(null);
  const id = useId();
  const pct = (x: number) => ((x - min) / (max - min)) * 100;
  const snap = (x: number) => Math.min(max, Math.max(min, Math.round((x - min) / step) * step + min));
  const setAt = (i: number, x: number) => {
    const n = [...values];
    n[i] = snap(x);
    if (n.length === 2) { if (i === 0) n[0] = Math.min(n[0], n[1] - minGap); else n[1] = Math.max(n[1], n[0] + minGap); }
    if (n.some((y, k) => y !== values[k])) onValues(n);
  };
  const fromPointer = (e: React.PointerEvent) => { const b = track.current!.getBoundingClientRect(); return min + ((isRtl(track.current) ? b.right - e.clientX : e.clientX - b.left) / b.width) * (max - min); };
  const onDown = (e: React.PointerEvent) => {
    if (disabled) return;
    const x = fromPointer(e);
    const i = values.length === 2 ? (Math.abs(x - values[0]) <= Math.abs(x - values[1]) ? 0 : 1) : 0;
    setActive(i); setAt(i, x);
    track.current!.setPointerCapture(e.pointerId);
    (track.current!.querySelectorAll<HTMLElement>('[role=slider]')[i])?.focus();
  };
  return (
    <div className={cx('aui-slider', className)} data-disabled={disabled || undefined} data-tone={tone}>
      <div className="aui-slider__top">
        <span id={id} className={cx('aui-field__label', hideLabel && 'aui-vh')}>{label}</span>
        {showValue && <output className="aui-slider__value aui-num" aria-hidden="true">{values.map(format).join(' – ')}</output>}
      </div>
      <div ref={track} className="aui-slider__track" onPointerDown={onDown} onPointerMove={(e) => active !== null && setAt(active, fromPointer(e))} onPointerUp={() => setActive(null)} onPointerCancel={() => setActive(null)}
        style={{ ['--a' as any]: values.length === 2 ? pct(values[0]) + '%' : '0%', ['--b' as any]: pct(values[values.length - 1]) + '%' }}>
        <span className="aui-slider__rail" /><span className="aui-slider__fill" />
        {marks?.map((m) => <span key={m.value} className="aui-slider__mark" style={{ insetInlineStart: pct(m.value) + '%' }} data-on={(values.length === 2 ? m.value >= values[0] && m.value <= values[1] : m.value <= values[0]) || undefined} />)}
        {values.map((x, i) => (
          <span key={i} role="slider" tabIndex={disabled ? -1 : 0} className="aui-slider__thumb" data-dragging={active === i || undefined} style={{ insetInlineStart: pct(x) + '%' }}
            aria-labelledby={thumbLabels ? undefined : id} aria-label={thumbLabels?.[i]} aria-valuemin={i === 1 ? values[0] + minGap : min} aria-valuemax={i === 0 && values.length === 2 ? values[1] - minGap : max}
            aria-valuenow={x} aria-valuetext={format(x)} aria-disabled={disabled || undefined} aria-orientation="horizontal"
            onKeyDown={(e) => {
              const big = largeStep ?? Math.max(step, (max - min) / 10);
              const d: Record<string, number> = { ArrowRight: step, ArrowUp: step, ArrowLeft: -step, ArrowDown: -step, PageUp: big, PageDown: -big };
              const k = inlineKey(e); if (d[k] !== undefined) { e.preventDefault(); setAt(i, x + d[k]); }
              else if (e.key === 'Home') { e.preventDefault(); setAt(i, min); } else if (e.key === 'End') { e.preventDefault(); setAt(i, max); }
            }} />
        ))}
      </div>
      {marks?.some((m) => m.label) && <div className="aui-slider__labels" aria-hidden="true">{marks.filter((m) => m.label).map((m) => <span key={m.value} style={{ insetInlineStart: pct(m.value) + '%' }}>{m.label}</span>)}</div>}
    </div>
  );
}

// ── rating / swatches ─────────────────────────────────────────────────────
/** Star rating input: native radios (0 = no rating) so it works with forms and screen readers. */
export function RatingInput({ label, max = 5, value, defaultValue = 0, onValueChange, name, labels, size = 24, readOnly }: { label: string; max?: number; value?: number; defaultValue?: number; onValueChange?: (v: number) => void; name?: string; labels?: string[]; size?: number; readOnly?: boolean }) {
  const [v, setV] = useControllable(value, defaultValue, onValueChange);
  const [hover, setHover] = useState(0);
  const auto = useId();
  const cue = useCue();
  const shown = hover || v;
  return (
    <fieldset className="aui-rating" data-readonly={readOnly || undefined} onMouseLeave={() => setHover(0)}>
      <legend className="aui-field__label">{label}</legend>
      <div className="aui-rating__stars">
        {Array.from({ length: max }, (_, i) => i + 1).map((n) => (
          <label key={n} className="aui-rating__star" data-on={n <= shown || undefined} onMouseEnter={() => !readOnly && setHover(n)}>
            <input type="radio" className="aui-vh" name={name ?? auto} value={n} checked={v === n} disabled={readOnly} onChange={(e) => { setV(n); cue('select', e); }} />
            <span className="aui-vh">{labels?.[n - 1] ?? `${n} star${n > 1 ? 's' : ''}`}</span>
            <G.Star size={size} filled={n <= shown} />
          </label>
        ))}
        {(labels?.[shown - 1]) && <span className="aui-rating__text" aria-hidden="true">{labels[shown - 1]}</span>}
      </div>
    </fieldset>
  );
}
export const StarRatingInput = RatingInput;
export function EmojiRatingInput({ label, options, value, defaultValue, onValueChange }: { label: string; options: { value: string; glyph: ReactNode; label: string }[]; value?: string; defaultValue?: string; onValueChange?: (v: string) => void }) {
  return <SegmentedControl label={label} value={value} defaultValue={defaultValue} onValueChange={onValueChange} options={options.map((o) => ({ value: o.value, label: <span title={o.label}><span aria-hidden="true">{o.glyph}</span><span className="aui-vh">{o.label}</span></span> }))} />;
}
/** Swatch picker: radio semantics; each swatch has a text name; selected swatch shows a check (not colour alone). */
export function ColorSwatchPicker({ label, swatches, value, defaultValue, onValueChange, size = 32 }: { label: string; swatches: { value: string; color: string; name: string }[]; value?: string; defaultValue?: string; onValueChange?: (v: string) => void; size?: number }) {
  const [v, setV] = useControllable(value, defaultValue ?? swatches[0]?.value, onValueChange);
  const ref = useRef<HTMLDivElement>(null);
  const onKey = useRoving(ref, { selector: '[role=radio]', activeIndex: swatches.findIndex((s) => s.value === v), onMove: (el) => setV(el.dataset.value!) });
  const cue = useCue();
  return (
    <div className="aui-swatches">
      <span className="aui-field__label">{label}: <span className="aui-muted">{swatches.find((s) => s.value === v)?.name}</span></span>
      <div ref={ref} role="radiogroup" aria-label={label} className="aui-swatches__row" onKeyDown={onKey}>
        {swatches.map((s) => <button key={s.value} type="button" role="radio" aria-checked={v === s.value} aria-label={s.name} data-value={s.value} className="aui-swatch" style={{ ['--sw' as any]: s.color, ['--sw-fg' as any]: isColor(s.color) ? onColor(s.color, 3) : undefined, width: size, height: size }} onClick={(e) => { setV(s.value); cue('select', e); }}><G.Check size={Math.round(size * 0.5)} /></button>)}
      </div>
    </div>
  );
}
export const ColorPicker = ColorSwatchPicker;
