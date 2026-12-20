/**
 * Printable documents and scannable tickets: QR code, ticket and wallet, check-in scanner states,
 * invoice preview and builder, certificate, prescription, statement and résumé layouts.
 * Documents print on their own (everything else on the page is hidden while printing).
 */
import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react';
import { cx } from '../react/hooks';
import { useAnnounce } from '../react/theme';
import * as G from '../react/glyphs';
import { encodeQr, qrPath, type QrEcc } from '../core/qr';
import { Button } from './buttons';
import { TextField, NativeSelect, NumberField, FormRow } from './forms';
import { Dialog } from './overlays';
import { Tabs } from './navparts';
import { StatusBadge, Alert, Spinner, EmptyState } from './feedback';
import { money } from './commerce';
import { EditableTable } from './more-data';
import { DocumentViewer, type DocPage } from './more-overlays';

/** Print one element: everything else is hidden for the print, then restored. */
export function printElement(el: HTMLElement | null) {
  if (!el) return;
  el.setAttribute('data-print-target', '');
  document.documentElement.setAttribute('data-aui-print', '');
  const done = () => { el.removeAttribute('data-print-target'); document.documentElement.removeAttribute('data-aui-print'); window.removeEventListener('afterprint', done); };
  window.addEventListener('afterprint', done);
  try { window.print(); } catch { /* blocked in some frames */ }
  setTimeout(done, 1000);
}
/** A paper-like sheet with a Print button. */
function Sheet({ title, children, className, orientation = 'portrait', actions, printLabel = 'Print' }: { title: string; children: ReactNode; className?: string; orientation?: 'portrait' | 'landscape'; actions?: ReactNode; printLabel?: string }) {
  const ref = useRef<HTMLElement>(null);
  return (
    <div className="aui-docsheet-wrap">
      <div className="aui-docsheet__actions">{actions}<Button size="sm" variant="outline" tone="neutral" onClick={() => printElement(ref.current)}>{printLabel}</Button></div>
      <article ref={ref} className={cx('aui-docsheet', className)} data-orientation={orientation} aria-label={title}>{children}</article>
    </div>
  );
}

// ── QR code ─────────────────────────────────────────────────────────────────
/** A real, scannable QR code (byte mode, versions 1–40). Always dark on light so phones can read it in dark mode too. */
export function QrCode({ value, size = 160, ecc = 'M', label }: { value: string; size?: number; ecc?: QrEcc; label?: string }) {
  const { d, size: n } = useMemo(() => qrPath(encodeQr(value, ecc)), [value, ecc]);
  return <svg className="aui-qr" width={size} height={size} viewBox={`0 0 ${n} ${n}`} role="img" aria-label={label ?? `QR code: ${value}`} shapeRendering="crispEdges"><rect width={n} height={n} className="aui-qr__bg" /><path d={d} className="aui-qr__fg" /></svg>;
}

// ── Tickets ─────────────────────────────────────────────────────────────────
export interface TicketData { id: string; code: string; event: string; date: Date; venue: string; holder: string; type?: string; section?: string; row?: string; seat?: string; gate?: string; status?: 'valid' | 'used' | 'cancelled' }
const T_STATUS = { valid: { k: 'success' as const, l: 'Valid' }, used: { k: 'inactive' as const, l: 'Used' }, cancelled: { k: 'error' as const, l: 'Cancelled' } };
/** An entry ticket with a scannable QR code and the same code in text for manual entry. */
export function QrTicket({ ticket, locale, actions }: { ticket: TicketData; locale?: string; actions?: ReactNode }) {
  const t = ticket, st = T_STATUS[t.status ?? 'valid'];
  const seat = [t.section && `Section ${t.section}`, t.row && `Row ${t.row}`, t.seat && `Seat ${t.seat}`].filter(Boolean).join(' · ');
  return (
    <article className="aui-ticket" data-status={t.status ?? 'valid'} aria-label={`Ticket: ${t.event}`}>
      <div className="aui-ticket__main">
        <div className="aui-ticket__top"><p className="aui-ticket__type">{t.type ?? 'Admission'}</p><StatusBadge status={st.k}>{st.l}</StatusBadge></div>
        <h3 className="aui-ticket__event">{t.event}</h3>
        <dl className="aui-ticket__facts">
          <div><dt>Date</dt><dd>{t.date.toLocaleDateString(locale, { weekday: 'short', month: 'short', day: 'numeric' })}</dd></div>
          <div><dt>Time</dt><dd className="aui-num">{t.date.toLocaleTimeString(locale, { hour: 'numeric', minute: '2-digit' })}</dd></div>
          <div><dt>Venue</dt><dd>{t.venue}</dd></div>
          {t.gate && <div><dt>Gate</dt><dd>{t.gate}</dd></div>}
          {seat && <div className="aui-ticket__seat"><dt>Seat</dt><dd>{seat}</dd></div>}
          <div><dt>Name</dt><dd>{t.holder}</dd></div>
        </dl>
        {actions && <div className="aui-ticket__actions">{actions}</div>}
      </div>
      <div className="aui-ticket__stub">
        {t.status === 'cancelled' ? <p className="aui-ticket__void">This ticket was cancelled and won’t scan.</p> : <QrCode value={t.code} size={132} label={`Ticket code ${t.code}`} />}
        <p className="aui-ticket__code aui-num">{t.code}</p>
      </div>
    </article>
  );
}
/** All of someone's tickets, upcoming and past. Opening one shows it large, with a brightness tip for the gate. */
export function TicketWallet({ tickets, now = new Date(), locale }: { tickets: TicketData[]; now?: Date; locale?: string }) {
  const [tab, setTab] = useState('upcoming');
  const [open, setOpen] = useState<TicketData | null>(null);
  const up = tickets.filter((t) => +t.date >= +now - 6 * 36e5).sort((a, b) => +a.date - +b.date), past = tickets.filter((t) => +t.date < +now - 6 * 36e5).sort((a, b) => +b.date - +a.date);
  const list = (ts: TicketData[]) => ts.length ? (
    <ul className="aui-wallet__list">{ts.map((t) => (
      <li key={t.id}><button type="button" className="aui-wallet__item" onClick={() => setOpen(t)} data-status={t.status ?? 'valid'}>
        <span className="aui-wallet__date"><span className="aui-num">{t.date.getDate()}</span><span>{t.date.toLocaleDateString(locale, { month: 'short' })}</span></span>
        <span className="aui-wallet__body"><span className="aui-wallet__event">{t.event}</span><span className="aui-muted">{t.venue} · {t.date.toLocaleTimeString(locale, { hour: 'numeric', minute: '2-digit' })}</span></span>
        {t.status && t.status !== 'valid' ? <StatusBadge status={T_STATUS[t.status].k}>{T_STATUS[t.status].l}</StatusBadge> : <G.ChevronRight size={16} />}
      </button></li>
    ))}</ul>
  ) : <EmptyState size="sm" title={tab === 'upcoming' ? 'No upcoming tickets' : 'No past tickets'} />;
  return (
    <section className="aui-wallet" aria-label="Tickets">
      <Tabs value={tab} onValueChange={setTab}>
        <Tabs.List label="Tickets"><Tabs.Trigger value="upcoming">Upcoming ({up.length})</Tabs.Trigger><Tabs.Trigger value="past">Past ({past.length})</Tabs.Trigger></Tabs.List>
        <Tabs.Panel value="upcoming">{list(up)}</Tabs.Panel>
        <Tabs.Panel value="past">{list(past)}</Tabs.Panel>
      </Tabs>
      {open && <Dialog open onOpenChange={(o) => !o && setOpen(null)} title={open.event} description="Turn your screen brightness up at the gate." size="md"><QrTicket ticket={open} locale={locale} /></Dialog>}
    </section>
  );
}

// ── Check-in scanner ────────────────────────────────────────────────────────
export type CheckInResult = { status: 'valid'; name: string; detail?: string } | { status: 'used'; name?: string; at: Date } | { status: 'invalid'; reason: string } | { status: 'queued' };
/**
 * Door staff check-in: camera scanning where the browser can read QR codes (BarcodeDetector), manual code
 * entry always, and a clear result for valid, already used, invalid and offline-queued tickets.
 */
export function CheckInScannerState({ onCheck, total, checkedIn, label = 'Check-in' }: { onCheck: (code: string) => Promise<CheckInResult>; total?: number; checkedIn?: number; label?: string }) {
  const [cam, setCam] = useState<'off' | 'starting' | 'on' | 'unsupported' | 'denied'>('off');
  const [res, setRes] = useState<(CheckInResult & { code: string }) | null>(null);
  const [busy, setBusy] = useState(false);
  const [code, setCode] = useState('');
  const video = useRef<HTMLVideoElement>(null);
  const stream = useRef<MediaStream | null>(null);
  const last = useRef<{ code: string; at: number } | null>(null);
  const announce = useAnnounce();
  const stop = () => { stream.current?.getTracks().forEach((t) => t.stop()); stream.current = null; };
  useEffect(() => stop, []);
  const check = async (c: string) => {
    const v = c.trim(); if (!v || busy) return;
    if (last.current && last.current.code === v && Date.now() - last.current.at < 3000) return;
    last.current = { code: v, at: Date.now() };
    setBusy(true);
    try {
      const r = await onCheck(v); setRes({ ...r, code: v });
      announce(r.status === 'valid' ? `Valid. ${r.name}` : r.status === 'used' ? 'Already checked in' : r.status === 'queued' ? 'Saved. Will sync when online' : `Not valid. ${r.reason}`);
    } finally { setBusy(false); }
  };
  const start = async () => {
    const BD = (window as any).BarcodeDetector;
    if (!navigator.mediaDevices?.getUserMedia || !BD) { setCam('unsupported'); return; }
    setCam('starting');
    try {
      stream.current = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      const v = video.current!; v.srcObject = stream.current; await v.play().catch(() => {}); setCam('on');
      const det = new BD({ formats: ['qr_code'] });
      const loop = async () => { if (!stream.current) return; try { const found = await det.detect(v); if (found[0]?.rawValue) await check(found[0].rawValue); } catch { /* frame not ready */ } setTimeout(loop, 350); };
      void loop();
    } catch (e) { setCam((e as DOMException)?.name === 'NotAllowedError' ? 'denied' : 'unsupported'); }
  };
  const tone = res?.status === 'valid' ? 'success' : res?.status === 'used' ? 'warning' : res?.status === 'queued' ? 'info' : res ? 'danger' : undefined;
  return (
    <section className="aui-checkin" aria-label={label} data-result={res?.status}>
      <div className="aui-checkin__view">
        <video ref={video} playsInline muted hidden={cam !== 'on'} aria-label="Camera viewfinder" />
        {cam === 'on' && <span className="aui-checkin__frame" aria-hidden="true" />}
        {cam !== 'on' && <p className="aui-capture__msg"><G.Scan size={28} />{cam === 'starting' ? 'Starting the camera…' : cam === 'denied' ? 'Camera access was blocked. Type codes below instead.' : cam === 'unsupported' ? 'This browser can’t scan codes with the camera. Type codes below.' : 'Scan tickets with the camera, or type the code.'}</p>}
      </div>
      <div className="aui-checkin__controls">
        {cam === 'off' && <Button icon={<G.Camera />} onClick={start}>Start scanning</Button>}
        {cam === 'on' && <Button variant="ghost" tone="neutral" onClick={() => { stop(); setCam('off'); }}>Stop camera</Button>}
        <form className="aui-checkin__manual" onSubmit={(e) => { e.preventDefault(); void check(code); setCode(''); }}>
          <TextField label="Ticket code" size="sm" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} autoComplete="off" spellCheck={false} />
          <Button type="submit" size="sm" loading={busy}>Check in</Button>
        </form>
        {total !== undefined && checkedIn !== undefined && <p className="aui-muted aui-num">{checkedIn.toLocaleString()} of {total.toLocaleString()} checked in</p>}
      </div>
      <div aria-live="assertive" className="aui-checkin__result">
        {busy && <Spinner size={20} label="Checking ticket" />}
        {res && !busy && (
          <Alert tone={tone as any} title={res.status === 'valid' ? `Valid — ${res.name}` : res.status === 'used' ? 'Already checked in' : res.status === 'queued' ? 'Saved offline' : 'Not valid'}>
            {res.status === 'valid' ? res.detail ?? `Code ${res.code}` : res.status === 'used' ? `${res.name ? res.name + ' · ' : ''}Checked in at ${res.at.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}.` : res.status === 'queued' ? 'No connection. This check-in will sync when you’re back online.' : `${res.reason} (code ${res.code}).`}
          </Alert>
        )}
      </div>
    </section>
  );
}

// ── Invoice ─────────────────────────────────────────────────────────────────
export interface InvoiceLine { id: string; description: string; quantity: number; unitPrice: number }
export interface InvoiceData { number: string; issued: Date; due: Date; currency?: string; from: { name: string; address: string[]; taxId?: string }; to: { name: string; address: string[] }; lines: InvoiceLine[]; taxRate?: number; notes?: ReactNode; paymentTerms?: ReactNode; status?: 'draft' | 'sent' | 'paid' | 'overdue' }
export const invoiceTotals = (inv: Pick<InvoiceData, 'lines' | 'taxRate'>) => { const sub = inv.lines.reduce((a, l) => a + l.quantity * l.unitPrice, 0); const tax = sub * (inv.taxRate ?? 0); return { sub, tax, total: sub + tax }; };
/** A printable invoice: parties, dates, lines, subtotal, tax and total, terms and notes. */
export function InvoicePreview({ invoice, locale }: { invoice: InvoiceData; locale?: string }) {
  const inv = invoice, cur = inv.currency ?? 'USD', m = (v: number) => money(v, cur, locale), { sub, tax, total } = invoiceTotals(inv);
  const fd = (d: Date) => d.toLocaleDateString(locale, { dateStyle: 'medium' });
  const st: Record<NonNullable<InvoiceData['status']>, 'draft' | 'pending' | 'success' | 'error'> = { draft: 'draft', sent: 'pending', paid: 'success', overdue: 'error' };
  return (
    <Sheet title={`Invoice ${inv.number}`} className="aui-invoice">
      <header className="aui-invoice__head">
        <div><p className="aui-invoice__from">{inv.from.name}</p>{inv.from.address.map((a) => <p key={a} className="aui-muted">{a}</p>)}{inv.from.taxId && <p className="aui-muted">Tax ID {inv.from.taxId}</p>}</div>
        <div className="aui-invoice__meta"><h2>Invoice</h2>{inv.status && <StatusBadge status={st[inv.status]}>{inv.status[0].toUpperCase() + inv.status.slice(1)}</StatusBadge>}
          <dl><div><dt>Number</dt><dd className="aui-num">{inv.number}</dd></div><div><dt>Issued</dt><dd>{fd(inv.issued)}</dd></div><div><dt>Due</dt><dd>{fd(inv.due)}</dd></div></dl>
        </div>
      </header>
      <section className="aui-invoice__to" aria-label="Billed to"><p className="aui-invoice__label">Billed to</p><p><strong>{inv.to.name}</strong></p>{inv.to.address.map((a) => <p key={a}>{a}</p>)}</section>
      <div className="aui-tablewrap aui-invoice__tablewrap" tabIndex={0} role="region" aria-label="Line items"><table className="aui-table aui-invoice__lines">
        <caption className="aui-vh">Line items</caption>
        <thead><tr><th scope="col">Description</th><th scope="col" data-numeric="">Qty</th><th scope="col" data-numeric="">Unit price</th><th scope="col" data-numeric="">Amount</th></tr></thead>
        <tbody>{inv.lines.map((l) => <tr key={l.id}><td>{l.description}</td><td className="aui-num" data-numeric="">{l.quantity}</td><td className="aui-num" data-numeric="">{m(l.unitPrice)}</td><td className="aui-num" data-numeric="">{m(l.quantity * l.unitPrice)}</td></tr>)}</tbody>
      </table></div>
      <dl className="aui-invoice__totals">
        <div><dt>Subtotal</dt><dd className="aui-num">{m(sub)}</dd></div>
        {inv.taxRate ? <div><dt>Tax ({Math.round(inv.taxRate * 1000) / 10}%)</dt><dd className="aui-num">{m(tax)}</dd></div> : null}
        <div className="aui-invoice__total"><dt>Total due</dt><dd className="aui-num">{m(total)}</dd></div>
      </dl>
      {(inv.paymentTerms || inv.notes) && <footer className="aui-invoice__foot">{inv.paymentTerms && <p><strong>Payment terms.</strong> {inv.paymentTerms}</p>}{inv.notes && <p className="aui-muted">{inv.notes}</p>}</footer>}
    </Sheet>
  );
}
/** Edit an invoice and see it as it will print: client, dates, currency, tax, and line items in an editable grid. */
export function InvoiceBuilder({ value, onValueChange, locale }: { value: InvoiceData; onValueChange: (v: InvoiceData) => void; locale?: string }) {
  const [tab, setTab] = useState('edit');
  const v = value, set = (p: Partial<InvoiceData>) => onValueChange({ ...v, ...p });
  const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const { total } = invoiceTotals(v);
  return (
    <section className="aui-invbuilder" aria-label={`Invoice ${v.number}`}>
      <Tabs value={tab} onValueChange={setTab}>
        <Tabs.List label="Invoice"><Tabs.Trigger value="edit">Edit</Tabs.Trigger><Tabs.Trigger value="preview">Preview</Tabs.Trigger></Tabs.List>
        <Tabs.Panel value="edit">
          <div className="aui-stack">
            <FormRow>
              <TextField label="Invoice number" value={v.number} onChange={(e) => set({ number: e.target.value })} />
              <TextField label="Client" value={v.to.name} onChange={(e) => set({ to: { ...v.to, name: e.target.value } })} />
            </FormRow>
            <FormRow>
              <TextField label="Issued" type="date" value={iso(v.issued)} onChange={(e) => e.target.value && set({ issued: new Date(e.target.value + 'T12:00') })} />
              <TextField label="Due" type="date" value={iso(v.due)} onChange={(e) => e.target.value && set({ due: new Date(e.target.value + 'T12:00') })} error={+v.due < +v.issued ? 'Due date is before the issue date' : undefined} />
              <NativeSelect label="Currency" value={v.currency ?? 'USD'} onChange={(e) => set({ currency: e.target.value })} options={['USD', 'EUR', 'GBP', 'BRL', 'JPY'].map((c) => ({ value: c, label: c }))} />
              <NumberField label="Tax rate (%)" value={Math.round((v.taxRate ?? 0) * 1000) / 10} onValueChange={(n) => set({ taxRate: (n ?? 0) / 100 })} min={0} max={50} step={0.5} />
            </FormRow>
            <EditableTable caption="Line items" rows={v.lines} getRowId={(l) => l.id} onRowsChange={(lines) => set({ lines })}
              onAddRow={() => set({ lines: [...v.lines, { id: Math.random().toString(36).slice(2, 8), description: '', quantity: 1, unitPrice: 0 }] })} onDeleteRow={(id) => set({ lines: v.lines.filter((l) => l.id !== id) })}
              columns={[
                { id: 'description', header: 'Description', validate: (x) => (String(x ?? '').trim() ? null : 'Add a description') },
                { id: 'quantity', header: 'Qty', type: 'number', width: '80px', validate: (x) => (Number(x) > 0 ? null : 'Must be more than 0') },
                { id: 'unitPrice', header: 'Unit price', type: 'number', width: '120px', format: (x) => money(Number(x ?? 0), v.currency ?? 'USD', locale), validate: (x) => (Number(x) >= 0 ? null : 'Can’t be negative') },
              ]} />
            <p className="aui-invbuilder__total">Total due <strong className="aui-num">{money(total, v.currency ?? 'USD', locale)}</strong></p>
          </div>
        </Tabs.Panel>
        <Tabs.Panel value="preview"><InvoicePreview invoice={v} locale={locale} /></Tabs.Panel>
      </Tabs>
    </section>
  );
}

// ── Certificate ─────────────────────────────────────────────────────────────
/** Certificate of completion with a verification code (and QR) so anyone can check it is genuine. */
export interface CertificateLabels { sheet: (title: string) => string; print: string; kind: string; certifies: string; completed: string; hours: (h: number) => string; id: string; verify: (url: string) => string }
const CERT_EN: CertificateLabels = { sheet: (t) => `Certificate: ${t}`, print: 'Print', kind: 'Certificate of completion', certifies: 'This certifies that', completed: 'has completed', hours: (h) => `${h} hours`, id: 'ID', verify: (u) => `Verify at ${u}` };
export function CertificatePreview({ recipient, title, issuer, date, credentialId, verifyUrl, signatories = [], hours, locale, labels }: { recipient: string; title: string; issuer: string; date: Date; credentialId: string; verifyUrl?: string; signatories?: { name: string; role: string }[]; hours?: number; locale?: string; /** Replaces the built-in English text (dates follow `locale`). */ labels?: Partial<CertificateLabels> }) {
  const t = { ...CERT_EN, ...labels };
  return (
    <Sheet title={t.sheet(title)} printLabel={t.print} orientation="landscape" className="aui-cert">
      <div className="aui-cert__frame">
        <p className="aui-cert__issuer">{issuer}</p>
        <p className="aui-cert__kind">{t.kind}</p>
        <p className="aui-cert__lead">{t.certifies}</p>
        <p className="aui-cert__name">{recipient}</p>
        <p className="aui-cert__lead">{t.completed}</p>
        <p className="aui-cert__title">{title}</p>
        <p className="aui-muted">{date.toLocaleDateString(locale, { dateStyle: 'long' })}{hours ? ` · ${t.hours(hours)}` : ''}</p>
        <div className="aui-cert__foot">
          <div className="aui-cert__signs">{signatories.map((s) => <div key={s.name} className="aui-cert__sign"><span className="aui-cert__line" aria-hidden="true" /><p><strong>{s.name}</strong></p><p className="aui-muted">{s.role}</p></div>)}</div>
          <div className="aui-cert__verify">{verifyUrl && <QrCode value={verifyUrl} size={84} label={t.verify(verifyUrl)} />}<p className="aui-num">{t.id} {credentialId}</p>{verifyUrl && <p className="aui-muted aui-cert__url">{verifyUrl.replace(/^https?:\/\//, '')}</p>}</div>
        </div>
      </div>
    </Sheet>
  );
}

// ── Prescription ────────────────────────────────────────────────────────────
export interface RxLine { drug: string; strength: string; form: string; directions: string; quantity: string; refills: number }
/**
 * Layout for showing a prescription to a patient or pharmacist. It presents what your clinical system issued;
 * it does not create a valid prescription, and required fields vary by jurisdiction.
 */
export function PrescriptionPreview({ patient, prescriber, items, allergies = [], issued, rxNumber, locale }: { patient: { name: string; dob: Date; id?: string }; prescriber: { name: string; credentials?: string; license?: string; clinic: string; phone?: string }; items: RxLine[]; allergies?: string[]; issued: Date; rxNumber: string; locale?: string }) {
  const fd = (d: Date) => d.toLocaleDateString(locale, { dateStyle: 'medium' });
  return (
    <Sheet title={`Prescription ${rxNumber}`} className="aui-rx">
      <header className="aui-rx__head"><div><p className="aui-rx__clinic">{prescriber.clinic}</p><p className="aui-muted">{prescriber.name}{prescriber.credentials ? `, ${prescriber.credentials}` : ''}{prescriber.license ? ` · License ${prescriber.license}` : ''}{prescriber.phone ? ` · ${prescriber.phone}` : ''}</p></div><p className="aui-rx__num aui-num">Rx {rxNumber}<br /><span className="aui-muted">{fd(issued)}</span></p></header>
      <dl className="aui-rx__patient"><div><dt>Patient</dt><dd>{patient.name}</dd></div><div><dt>Date of birth</dt><dd>{fd(patient.dob)}</dd></div>{patient.id && <div><dt>Patient ID</dt><dd className="aui-num">{patient.id}</dd></div>}</dl>
      <div className="aui-rx__allergy" data-none={!allergies.length || undefined}><strong>Allergies:</strong> {allergies.length ? allergies.join(', ') : 'None recorded'}</div>
      <ol className="aui-rx__items">{items.map((it, i) => (
        <li key={i}><p className="aui-rx__drug"><strong>{it.drug}</strong> {it.strength} · {it.form}</p><p><span className="aui-rx__label">Directions</span> {it.directions}</p><p className="aui-muted"><span className="aui-rx__label">Quantity</span> {it.quantity} · <span className="aui-rx__label">Refills</span> {it.refills}</p></li>
      ))}</ol>
      <footer className="aui-rx__foot"><div className="aui-cert__sign"><span className="aui-cert__line" aria-hidden="true" /><p className="aui-muted">Prescriber signature</p></div><p className="aui-muted aui-rx__note">Preview of an issued prescription. Not valid without the prescriber’s signature or electronic authorisation.</p></footer>
    </Sheet>
  );
}

// ── Statement ───────────────────────────────────────────────────────────────
export interface StatementTxn { id: string; date: Date; description: string; amount: number; balance?: number }
/** Account statement: period picker, opening/closing balances, money in and out, and transactions by date. Official PDF pages, if you have them, open in the document viewer. */
export function StatementViewer({ account, periods, period, onPeriodChange, opening, transactions, currency = 'USD', locale, pages }: { account: { name: string; number: string }; periods: { value: string; label: string }[]; period: string; onPeriodChange: (p: string) => void; opening: number; transactions: StatementTxn[]; currency?: string; locale?: string; pages?: DocPage[] }) {
  const [doc, setDoc] = useState(false);
  const m = (v: number) => money(v, currency, locale);
  const inn = transactions.filter((t) => t.amount > 0).reduce((a, t) => a + t.amount, 0), out = transactions.filter((t) => t.amount < 0).reduce((a, t) => a + t.amount, 0);
  const closing = opening + inn + out;
  const byDay = transactions.reduce<Record<string, StatementTxn[]>>((g, t) => { const k = t.date.toDateString(); (g[k] ??= []).push(t); return g; }, {});
  const pid = useId();
  return (
    <section className="aui-statement" aria-labelledby={pid}>
      <header className="aui-statement__head">
        <div><h3 id={pid}>{account.name}</h3><p className="aui-muted aui-num">•••• {account.number.slice(-4)}</p></div>
        <div className="aui-inline" style={{ ['--gap' as any]: 'var(--aui-s-3)' }}>
          <NativeSelect label="Statement period" hideLabel size="sm" value={period} onChange={(e) => onPeriodChange(e.target.value)} options={periods} />
          {pages?.length ? <Button size="sm" variant="outline" tone="neutral" onClick={() => setDoc(true)}>View PDF</Button> : null}
        </div>
      </header>
      <dl className="aui-statement__summary">
        <div><dt>Opening balance</dt><dd className="aui-num">{m(opening)}</dd></div>
        <div><dt>Money in</dt><dd className="aui-num" data-sign="in">+{m(inn)}</dd></div>
        <div><dt>Money out</dt><dd className="aui-num" data-sign="out">{m(out)}</dd></div>
        <div><dt>Closing balance</dt><dd className="aui-num"><strong>{m(closing)}</strong></dd></div>
      </dl>
      {Object.entries(byDay).map(([day, ts]) => (
        <section key={day} className="aui-statement__day" aria-label={new Date(day).toLocaleDateString(locale, { dateStyle: 'full' })}>
          <h4>{new Date(day).toLocaleDateString(locale, { weekday: 'short', month: 'short', day: 'numeric' })}</h4>
          <ul>{ts.map((t) => <li key={t.id}><span>{t.description}</span><span className="aui-num" data-sign={t.amount < 0 ? 'out' : 'in'}>{t.amount > 0 ? '+' : ''}{m(t.amount)}</span>{t.balance !== undefined && <span className="aui-muted aui-num">{m(t.balance)}</span>}</li>)}</ul>
        </section>
      ))}
      {!transactions.length && <EmptyState size="sm" title="No transactions in this period" />}
      {doc && pages && <Dialog open onOpenChange={(o) => !o && setDoc(false)} title={`${account.name} statement`} size="xl"><DocumentViewer title={`${account.name} statement`} pages={pages} height="70vh" /></Dialog>}
    </section>
  );
}

// ── Résumé ──────────────────────────────────────────────────────────────────
export interface ResumeData { name: string; headline: string; contact: { label: string; value: string; href?: string }[]; summary?: string; experience: { role: string; org: string; start: string; end?: string; location?: string; points: string[] }[]; education?: { title: string; org: string; year: string }[]; skills?: { group: string; items: string[] }[] }
/** A clean, printable résumé in two styles. Real text, real headings — ready for screen readers and applicant tracking systems. */
export function ResumePreview({ data, variant = 'classic' }: { data: ResumeData; variant?: 'classic' | 'modern' }) {
  const d = data;
  return (
    <Sheet title={`${d.name} résumé`} className="aui-resume" actions={undefined}>
      <div data-variant={variant} className="aui-resume__inner">
        <header className="aui-resume__head"><h2>{d.name}</h2><p className="aui-resume__headline">{d.headline}</p>
          <ul className="aui-resume__contact">{d.contact.map((c) => <li key={c.label}><span className="aui-vh">{c.label}: </span>{c.href ? <a href={c.href}>{c.value}</a> : c.value}</li>)}</ul>
        </header>
        <div className="aui-resume__cols">
          <div>
            {d.summary && <section><h3>Profile</h3><p>{d.summary}</p></section>}
            <section><h3>Experience</h3>{d.experience.map((x) => (
              <article key={x.role + x.org} className="aui-resume__job"><header><h4>{x.role} · {x.org}</h4><p className="aui-muted aui-num">{x.start} – {x.end ?? 'Present'}{x.location ? ` · ${x.location}` : ''}</p></header><ul>{x.points.map((p) => <li key={p}>{p}</li>)}</ul></article>
            ))}</section>
          </div>
          <aside>
            {d.education?.length ? <section><h3>Education</h3>{d.education.map((e) => <p key={e.title}><strong>{e.title}</strong><br /><span className="aui-muted">{e.org}, {e.year}</span></p>)}</section> : null}
            {d.skills?.length ? <section><h3>Skills</h3>{d.skills.map((s) => <p key={s.group}><strong>{s.group}</strong><br />{s.items.join(', ')}</p>)}</section> : null}
          </aside>
        </div>
      </div>
    </Sheet>
  );
}
