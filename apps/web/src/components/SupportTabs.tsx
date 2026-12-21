// S-20 the three support tabs (Card · Crypto · bKash), always visible and equally wide. Every value comes from
// config/support.ts through the page; this island never holds one of its own. Copies and the Gumroad link count
// `support:{channel}:support_copy` (S-39: no amounts).
import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Alert, Button, Tabs, ToastProvider, useToast } from '@tarunno/artui';
import { copyText } from '../lib/clipboard.ts';
import { track } from '../lib/counter.ts';
import { followDisplay } from '../lib/display.ts';

export type Channel = 'card' | 'crypto' | 'bkash';
export interface Qr { size: number; path: string; label: string }
export interface CoinBlock { title: string; network: string; address: string; warning: string; memo?: string; memoLabel?: string; qr: Qr }
export interface SupportData {
  gumroad: string;
  payId?: { value: string; qr: Qr };
  coins: CoinBlock[];
  bkash?: { number: string; qrImage?: string; qrLabel: string };
}
export interface SupportStrings {
  tabs: string; notifications: string; copyDone: string; copyFail: string;
  tab: Record<Channel, { long: string; short: string }>;
  card: { body: string; button: string; note: string; monthly: string; refund: string; pending: string };
  gift: string;
  crypto: { payId: string; payIdHint: string; check: string; fees: string; pending: string; copyAddress: string; copyPayId: string; copyMemo: string };
  bkash: { title: string; steps: string[]; copy: string; scam: string; personal: string; pending: string; presets: { label: string; amount: string }[] };
}

const useIsoLayout = typeof window === 'undefined' ? useEffect : useLayoutEffect;

/** First and last 6 characters bold: that is what S-20 asks people to compare before sending. */
function Address({ value }: { value: string }) {
  if (value.length <= 12) return <b>{value}</b>;
  return <><b>{value.slice(0, 6)}</b>{value.slice(6, -6)}<b>{value.slice(-6)}</b></>;
}
function QrImage({ qr }: { qr: Qr }) {
  return (
    <svg className="support-qr" viewBox={`0 0 ${qr.size} ${qr.size}`} role="img" aria-label={qr.label} shapeRendering="crispEdges">
      <rect className="support-qr__quiet" width={qr.size} height={qr.size} />
      <path className="support-qr__dark" d={qr.path} />
    </svg>
  );
}

function Value({ label, value, copyLabel, event, big, children }: { label: ReactNode; value: string; copyLabel: string; event: string; big?: boolean; children?: ReactNode }) {
  const { copy } = useCopy();
  const code = useRef<HTMLElement>(null);
  return (
    <div className="support-value">
      <p className="support-value__label">{label}</p>
      <code ref={code} className="support-value__code" data-big={big || undefined}>{children ?? value}</code>
      <Button size="sm" variant="outline" onClick={() => copy(value, event, code.current)}>{copyLabel}</Button>
    </div>
  );
}

const CopyWords = createContext({ done: '', fail: '' });
function useCopy() {
  const { toast } = useToast();
  const words = useContext(CopyWords);
  const copy = async (value: string, event: string, el?: HTMLElement | null) => {
    if (await copyText(value)) {
      toast({ title: words.done, tone: 'success' });
      track(`support:${event}:support_copy`);
      return;
    }
    // S-00: when copying fails, the text is selected where the visitor can see it.
    if (el) { const r = document.createRange(); r.selectNodeContents(el); const sel = getSelection(); sel?.removeAllRanges(); sel?.addRange(r); }
    toast({ title: words.fail, tone: 'danger' });
  };
  return { copy };
}

function CardPanel({ data, s }: { data: SupportData; s: SupportStrings['card'] }) {
  if (!data.gumroad) return <p className="support-pending">{s.pending}</p>;
  return (
    <div className="support-panel">
      <p>{s.body}</p>
      <p><Button href={data.gumroad} rel="noopener" onClick={() => track('support:gumroad-click:support_copy')}>{s.button}</Button></p>
      <p className="muted">{s.note}</p>
      <p className="muted">{s.monthly}</p>
      <p className="muted">{s.refund}</p>
    </div>
  );
}

function CryptoPanel({ data, s, gift }: { data: SupportData; s: SupportStrings['crypto']; gift: string }) {
  if (!data.payId && !data.coins.length) return <p className="support-pending">{s.pending}</p>;
  return (
    <div className="support-panel">
      {data.payId && (
        <section className="support-coin">
          <div className="support-coin__text">
            <h3>{s.payId}</h3>
            <p>{s.payIdHint}</p>
            <Value label={s.payId} value={data.payId.value} copyLabel={s.copyPayId} event="payid" big />
          </div>
          <QrImage qr={data.payId.qr} />
        </section>
      )}
      {data.coins.map((c) => (
        <section className="support-coin" key={`${c.title}${c.address}`}>
          <div className="support-coin__text">
            <h3>{c.title}</h3>
            <Alert tone="danger">{c.warning}</Alert>
            <Value label={<strong>{c.network}</strong>} value={c.address} copyLabel={s.copyAddress} event="address"><Address value={c.address} /></Value>
            {c.memo && <Value label={c.memoLabel} value={c.memo} copyLabel={s.copyMemo} event="address" />}
            <p>{s.check}</p>
          </div>
          <QrImage qr={c.qr} />
        </section>
      ))}
      <p className="muted">{s.fees}</p>
      <p className="muted">{gift}</p>
    </div>
  );
}

function BkashPanel({ data, s, gift }: { data: SupportData; s: SupportStrings['bkash']; gift: string }) {
  const { copy } = useCopy();
  return (
    <div className="support-panel">
      <h3>{s.title}</h3>
      {data.bkash ? (
        <>
          <Value label={s.title} value={data.bkash.number} copyLabel={s.copy} event="bkash" big />
          <ol className="support-steps">{s.steps.map((x) => <li key={x}>{x}</li>)}</ol>
          <div className="support-presets">
            {s.presets.map((p) => <Button key={p.amount} size="sm" variant="outline" tone="neutral" onClick={() => copy(p.amount, 'bkash')}>{p.label}</Button>)}
          </div>
          {data.bkash.qrImage && <img className="support-qr" src={data.bkash.qrImage} alt={data.bkash.qrLabel} width="200" height="200" loading="lazy" />}
        </>
      ) : <p className="support-pending">{s.pending}</p>}
      <Alert tone="warning">{s.scam}</Alert>
      {data.bkash && <><p className="muted">{s.personal}</p><p className="muted">{gift}</p></>}
    </div>
  );
}

function Panels({ data, s, start }: { data: SupportData; s: SupportStrings; start: Channel }) {
  const [tab, setTab] = useState<Channel>(start);
  // The Worker writes data-country="BD" on <html> for visitors from Bangladesh (S-20): they start on bKash.
  useIsoLayout(() => { if (document.documentElement.dataset.country === 'BD') setTab('bkash'); }, []);
  useEffect(() => followDisplay(), []);
  const channels: Channel[] = ['card', 'crypto', 'bkash'];
  const panel = { card: <CardPanel data={data} s={s.card} />, crypto: <CryptoPanel data={data} s={s.crypto} gift={s.gift} />, bkash: <BkashPanel data={data} s={s.bkash} gift={s.gift} /> };
  return (
    <Tabs value={tab} onValueChange={(v) => setTab(v as Channel)} variant="pill" className="support-tabs">
      <Tabs.List label={s.tabs} fill>
        {channels.map((c) => (
          <Tabs.Trigger key={c} value={c}>
            <span className="support-tab__long">{s.tab[c].long}</span><span className="support-tab__short">{s.tab[c].short}</span>
          </Tabs.Trigger>
        ))}
      </Tabs.List>
      {channels.map((c) => <Tabs.Panel key={c} value={c} keepMounted>{panel[c]}</Tabs.Panel>)}
    </Tabs>
  );
}

export default function SupportTabs(p: { data: SupportData; s: SupportStrings; start: Channel }) {
  return (
    <ToastProvider label={p.s.notifications}>
      <CopyWords.Provider value={{ done: p.s.copyDone, fail: p.s.copyFail }}><Panels {...p} /></CopyWords.Provider>
    </ToastProvider>
  );
}
