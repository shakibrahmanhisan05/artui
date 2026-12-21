// S-28 /admin: requests, supporters, leads, sketches, counters and health. English only. The token Hisan types stays in
// sessionStorage and goes only in the body of Convex calls; every function checks it again (S-31). In front of this page
// sits Cloudflare Access (ADR-16).
import { useCallback, useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { Alert, Badge, Button, ConfirmDialog, Dialog, EmptyState, PasswordField, Skeleton, Tabs, TextField } from '@tarunno/artui';
import { ConvexCallError, callConvex, isOffline } from '../lib/convex.ts';

export type AdminTab = 'requests' | 'supporters' | 'leads' | 'sketches' | 'counters' | 'health';
const TABS: readonly AdminTab[] = ['requests', 'supporters', 'leads', 'sketches', 'counters', 'health'];
type RequestStatus = 'pending' | 'approved' | 'planned' | 'done' | 'rejected';
export interface AdminStrings {
  token: string; tokenHint: string; tokenBad: string; open: string; signOut: string; tabsLabel: string; tabs: Record<AdminTab, string>;
  approve: string; reject: string; planned: string; done: string; replied: string; remove: string; removeConfirm: string; cancel: string;
  empty: string; refresh: string; offline: string; server: string; retry: string; loading: string;
  status: Record<Exclude<RequestStatus, 'rejected'>, string>; types: Record<string, string>; votes: string;
  doneLink: string; doneLinkHint: string; proof: string; onWall: string; takeDown: string; channels: Record<string, string>; leadWords: Record<string, string>; leadNew: string; leadReplied: string; leadNotEmailed: string;
  sketches: string; sketchesMore: string; sketchesDelete: string; sketchesGone: string; partial: string; countItem: string; countCopies: string;
  registryVersion: string;
  health: { convex: string; registry: string; email: string; turnstile: string; mcp: string; refused: string; yes: string; no: string; none: string };
}
interface Req { id: string; type: string; title: string; details?: string; status: RequestStatus; votes: number; createdAt: number }
interface Sup { id: string; displayName: string; link?: string; message?: string; channel: string; proofHint?: string; status: 'pending' | 'approved'; month: string; createdAt: number }
interface Lead { id: string; name: string; email: string; company?: string; country?: string; need: string; budget?: string; timeline?: string; message: string; lang: string; status: 'new' | 'replied'; createdAt: number; emailed: boolean }
interface Health { now: number; sketches: number; sketchesMore: boolean; refused24h: Record<string, number>; email: boolean; turnstile: boolean; mcpStats: boolean }

const KEY = 'artui:admin';
const PATHS = { requests: 'admin:listPending', supporters: 'admin:listPending', leads: 'admin:listLeads', sketches: 'admin:health', counters: 'admin:topCounters', health: 'admin:health' } as const;
const when = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Dhaka' });
const bad = (e: unknown) => e instanceof ConvexCallError && e.data?.code === 'UNAUTHORIZED';
const stored = () => { try { return sessionStorage.getItem(KEY) ?? ''; } catch { return ''; } };

function SignIn({ s, wrong, onToken }: { s: AdminStrings; wrong: boolean; onToken: (t: string) => void }) {
  const [value, setValue] = useState('');
  const [error, setError] = useState(wrong ? s.tokenBad : '');
  const [busy, setBusy] = useState(false);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const token = value.trim();
    if (!token || busy) return;
    setBusy(true);
    setError('');
    try {
      await callConvex('query', 'admin:health', { adminToken: token }, 10_000);
      onToken(token);
    } catch (err) { setError(bad(err) ? s.tokenBad : isOffline(err) ? s.offline : s.server); setBusy(false); }
  };
  return (
    <form className="form admin-signin" onSubmit={submit}>
      <PasswordField label={s.token} hint={s.tokenHint} value={value} error={error || undefined} autoComplete="off" onChange={(e) => setValue(e.target.value)} />
      <div><Button type="submit" loading={busy}>{s.open}</Button></div>
    </form>
  );
}

export default function AdminPanel({ strings: s }: { strings: AdminStrings }) {
  const [token, setToken] = useState(stored);
  const [wrong, setWrong] = useState(false);
  const signIn = (t: string) => { try { sessionStorage.setItem(KEY, t); } catch { /* this page only */ } setWrong(false); setToken(t); };
  const signOut = useCallback((isWrong: boolean) => { try { sessionStorage.removeItem(KEY); } catch { /* storage blocked */ } setWrong(isWrong); setToken(''); }, []);
  if (!token) return <SignIn s={s} wrong={wrong} onToken={signIn} />;
  return <Desk s={s} token={token} signOut={signOut} />;
}

function Desk({ s, token, signOut }: { s: AdminStrings; token: string; signOut: (wrong: boolean) => void }) {
  const [tab, setTab] = useState<AdminTab>('requests');
  const [data, setData] = useState<Partial<Record<(typeof PATHS)[AdminTab], unknown>>>({});
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [offline, setOffline] = useState(false);
  const [error, setError] = useState('');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState('');
  const [remove, setRemove] = useState<{ title: string; run: () => Promise<unknown> } | null>(null);
  const [finish, setFinish] = useState<Req | null>(null);
  const run = useRef(0);
  const said = useRef<HTMLParagraphElement>(null);
  // The button just pressed is gone or has changed: keyboard users go on from the line that says what happened.
  useEffect(() => { if (note) said.current?.focus({ preventScroll: true }); }, [note]);
  const path = PATHS[tab];

  const load = useCallback(async () => {
    const mine = ++run.current;
    setState('loading');
    setError('');
    try {
      const value = await callConvex('query', path, { adminToken: token }, 10_000);
      if (mine !== run.current) return;
      setData((d) => ({ ...d, [path]: value }));
      setState('ready');
    } catch (e) {
      if (mine !== run.current) return;
      if (bad(e)) return signOut(true);
      setOffline(isOffline(e));
      setState('error');
    }
  }, [path, token, signOut]);
  useEffect(() => { setNote(''); void load(); }, [load]);
  useEffect(() => {
    const sync = () => { setOffline(!navigator.onLine); if (navigator.onLine) void load(); };
    addEventListener('online', sync);
    addEventListener('offline', sync);
    return () => { removeEventListener('online', sync); removeEventListener('offline', sync); };
  }, [load]);

  /** One admin mutation; `after` changes what the page shows once the server has said yes. */
  const act = async (id: string, fn: string, args: Record<string, unknown>, did: string, after: () => void) => {
    setBusy(id);
    setError('');
    setNote('');
    try {
      await callConvex('mutation', `admin:${fn}`, { adminToken: token, ...args }, 10_000);
      after();
      setNote(did);
      return true;
    } catch (e) {
      if (bad(e)) signOut(true);
      else if (isOffline(e)) setOffline(true);
      else setError(e instanceof ConvexCallError && e.data?.code === 'INVALID' ? e.data.message : s.server);
      return false;
    } finally { setBusy(''); }
  };
  type Lists = { requests: Req[]; supporters: Sup[] };
  const lists = data['admin:listPending'] as Lists | undefined;
  const setLists = (f: (l: Lists) => Lists) => setData((d) => ({ ...d, 'admin:listPending': f(d['admin:listPending'] as Lists) }));
  const leads = data['admin:listLeads'] as Lead[] | undefined;
  const setLeads = (f: (l: Lead[]) => Lead[]) => setData((d) => ({ ...d, 'admin:listLeads': f(d['admin:listLeads'] as Lead[]) }));
  const health = data['admin:health'] as Health | undefined;
  const top = data['admin:topCounters'] as { items: { key: string; count: number }[]; partial: boolean } | undefined;

  const review = (r: Req, status: Exclude<RequestStatus, 'pending'>, doneUrl?: string) => act(r.id, 'reviewRequest', { requestId: r.id, status, ...(doneUrl && { doneUrl }) }, `${r.title}: ${status === 'approved' ? s.approve : status === 'planned' ? s.planned : status === 'done' ? s.done : r.status === 'pending' ? s.reject : s.takeDown}`, () =>
    setLists((l) => ({ ...l, requests: status === 'rejected' ? l.requests.filter((x) => x.id !== r.id) : l.requests.map((x) => (x.id === r.id ? { ...x, status } : x)) })));
  const off = (id: string) => offline || (busy !== '' && busy === id);
  const btn = (id: string, of: string, text: string, onClick: () => void, tone?: 'danger') => (
    <Button key={text} size="sm" variant={tone ? 'ghost' : 'outline'} tone={tone ?? 'neutral'} disabled={off(id)} onClick={onClick}>{text}<span className="aui-vh">: {of}</span></Button>
  );
  const row = (id: string, meta: ReactNode, title: ReactNode, body: ReactNode, actions: ReactNode) => (
    <li key={id} className="board__item"><div className="board__text"><p className="board__meta">{meta}</p><h2 className="board__title">{title}</h2>{body}</div><div className="admin-actions">{actions}</div></li>
  );
  const time = (n: number) => <time dateTime={new Date(n).toISOString()}>{when.format(n)}</time>;
  const none = <EmptyState title={s.empty} headingLevel={2} />;

  const panes: Record<AdminTab, () => ReactNode> = {
    requests: () => lists && (lists.requests.length ? <ul className="board__list">{lists.requests.map((r) => row(r.id,
      <><Badge size="sm" tone={r.status === 'pending' ? 'warning' : 'info'}>{s.status[r.status as keyof AdminStrings['status']]}</Badge><Badge size="sm">{s.types[r.type]}</Badge>{time(r.createdAt)}<span>{s.votes.replace('{n}', String(r.votes))}</span></>,
      r.title, r.details && <p className="board__details">{r.details}</p>,
      <>
        {r.status === 'pending' && btn(r.id, r.title, s.approve, () => void review(r, 'approved'))}
        {(r.status === 'pending' || r.status === 'approved') && btn(r.id, r.title, s.planned, () => void review(r, 'planned'))}
        {r.status !== 'done' && btn(r.id, r.title, s.done, () => { setError(''); setFinish(r); })}
        {btn(r.id, r.title, r.status === 'pending' ? s.reject : s.takeDown, () => void review(r, 'rejected'), 'danger')}
      </>))}</ul> : none),
    supporters: () => lists && (lists.supporters.length ? <ul className="board__list">{lists.supporters.map((p) => {
      const drop = () => setLists((l) => ({ ...l, supporters: l.supporters.filter((x) => x.id !== p.id) }));
      const waiting = p.status === 'pending';
      const no = waiting ? s.reject : s.takeDown;
      return row(p.id, <><Badge size="sm" tone={waiting ? 'warning' : 'success'}>{waiting ? s.status.pending : s.onWall}</Badge><Badge size="sm">{s.channels[p.channel]}</Badge><span>{p.month}</span>{time(p.createdAt)}</>, p.displayName,
        <>{p.link && <p className="board__details"><a href={p.link} rel="noopener noreferrer nofollow" target="_blank">{p.link}</a></p>}{p.message && <p className="board__details">{p.message}</p>}{p.proofHint && <p className="board__details">{s.proof}: {p.proofHint}</p>}</>,
        <>
          {waiting && btn(p.id, p.displayName, s.approve, () => void act(p.id, 'reviewSupporter', { supporterId: p.id, status: 'approved' }, `${p.displayName}: ${s.approve}`, () => setLists((l) => ({ ...l, supporters: l.supporters.map((x) => (x.id === p.id ? { ...x, status: 'approved', proofHint: undefined } : x)) }))))}
          {btn(p.id, p.displayName, no, () => void act(p.id, 'reviewSupporter', { supporterId: p.id, status: 'rejected' }, `${p.displayName}: ${no}`, drop), 'danger')}
        </>);
    })}</ul> : none),
    leads: () => leads && (leads.length ? <ul className="board__list">{leads.map((l) => row(l.id,
      <><Badge size="sm" tone={l.status === 'new' ? 'warning' : 'success'}>{l.status === 'new' ? s.leadNew : s.leadReplied}</Badge>{!l.emailed && <Badge size="sm" tone="neutral">{s.leadNotEmailed}</Badge>}{time(l.createdAt)}</>,
      l.name,
      <>
        <p className="board__details"><a href={`mailto:${encodeURIComponent(l.email).replace('%40', '@')}`}>{l.email}</a></p>
        <p className="board__details">{[l.need, l.budget, l.timeline].flatMap((k) => (k ? [s.leadWords[k] ?? k] : [])).concat([l.company, l.country, l.lang].filter((x): x is string => Boolean(x))).join(' · ')}</p>
        <p className="board__details admin-message" lang={l.lang}>{l.message}</p>
      </>,
      <>
        {l.status === 'new' && btn(l.id, l.name, s.replied, () => void act(l.id, 'markLead', { leadId: l.id }, `${l.name}: ${s.replied}`, () => setLeads((all) => all.map((x) => (x.id === l.id ? { ...x, status: 'replied' } : x)))))}
        {btn(l.id, l.name, s.remove, () => setRemove({ title: `${s.remove}: ${l.name}`, run: () => act(l.id, 'deleteLead', { leadId: l.id }, `${l.name}: ${s.remove}`, () => setLeads((all) => all.filter((x) => x.id !== l.id))) }), 'danger')}
      </>))}</ul> : none),
    sketches: () => health && (
      <div className="admin-stack">
        <p>{(health.sketchesMore ? s.sketchesMore : s.sketches).replace('{n}', String(health.sketches))}</p>
        {health.sketches > 0 && <div><Button variant="outline" tone="danger" disabled={off('sketches')} onClick={() => setRemove({ title: s.sketchesDelete, run: () => act('sketches', 'deleteSketches', {}, s.sketchesGone, () => setData((d) => ({ ...d, 'admin:health': { ...health, sketches: 0, sketchesMore: false } }))) })}>{s.sketchesDelete}</Button></div>}
      </div>
    ),
    counters: () => top && (top.items.length ? (
      <div className="admin-stack">
        {top.partial && <Alert tone="info">{s.partial}</Alert>}
        <table className="admin-table"><thead><tr><th scope="col">{s.countItem}</th><th scope="col">{s.countCopies}</th></tr></thead>
          <tbody>{top.items.map((i) => <tr key={i.key}><td><code>{i.key}</code></td><td>{i.count}</td></tr>)}</tbody></table>
      </div>
    ) : none),
    health: () => health && <HealthTable s={s} h={health} />,
  };
  const shown = panes[tab]();
  const panel = (
    <div className="board__panel" aria-busy={state === 'loading'}>
      {offline ? <Alert tone="warning" live="polite">{s.offline}</Alert> : state === 'error' && <Alert tone="danger" live="assertive">{s.server} <Button size="sm" variant="ghost" onClick={() => void load()}>{s.retry}</Button></Alert>}
      {error && <Alert tone="danger" live="assertive">{error}</Alert>}
      <p ref={said} tabIndex={-1} role="status" className="admin-note">{note}</p>
      {state === 'loading' && !shown && <div role="status" aria-label={s.loading} className="board__list">{Array.from({ length: 4 }, (_, i) => <Skeleton key={i} height="72px" />)}</div>}
      {shown}
    </div>
  );
  return (
    <div className="board admin">
      <div className="admin-bar">
        <Button size="sm" variant="outline" tone="neutral" loading={state === 'loading'} disabled={offline} onClick={() => void load()}>{s.refresh}</Button>
        <Button size="sm" variant="ghost" tone="neutral" onClick={() => signOut(false)}>{s.signOut}</Button>
      </div>
      <Tabs.Root value={tab} onValueChange={(v) => setTab(v as AdminTab)}>
        <Tabs.List label={s.tabsLabel}>{TABS.map((x) => <Tabs.Trigger key={x} value={x}>{s.tabs[x]}</Tabs.Trigger>)}</Tabs.List>
        {TABS.map((x) => <Tabs.Panel key={x} value={x}>{x === tab && panel}</Tabs.Panel>)}
      </Tabs.Root>
      <ConfirmDialog tone="danger" open={remove !== null} onOpenChange={(o) => { if (!o) setRemove(null); }} title={remove?.title ?? s.remove} confirmLabel={s.remove} cancelLabel={s.cancel} onConfirm={() => remove?.run()}>{s.removeConfirm}</ConfirmDialog>
      {finish && <DoneDialog s={s} r={finish} error={error} onClose={() => { setFinish(null); setError(''); }} onDone={async (url) => { if (await review(finish, 'done', url)) setFinish(null); }} />}
    </div>
  );
}

function DoneDialog({ s, r, error, onDone, onClose }: { s: AdminStrings; r: Req; error: string; onDone: (url: string) => Promise<void>; onClose: () => void }) {
  const [url, setUrl] = useState('');
  return (
    <Dialog open onOpenChange={(o) => { if (!o) onClose(); }} title={`${s.done}: ${r.title}`} size="sm">
      <form className="form" onSubmit={(e) => { e.preventDefault(); void onDone(url.trim()); }}>
        <TextField label={s.doneLink} hint={s.doneLinkHint} error={error || undefined} value={url} placeholder="/icons/bell" onChange={(e) => setUrl(e.target.value)} />
        <div className="form-actions"><Button type="submit">{s.done}</Button><Button variant="ghost" tone="neutral" onClick={onClose}>{s.cancel}</Button></div>
      </form>
    </Dialog>
  );
}

function HealthTable({ s, h }: { s: AdminStrings; h: Health }) {
  const w = s.health;
  const refused = Object.entries(h.refused24h).map(([k, n]) => `${k} ${n}`).join(', ');
  const yes = (on: boolean) => <Badge size="sm" tone={on ? 'success' : 'warning'}>{on ? w.yes : w.no}</Badge>;
  const rows: [string, ReactNode][] = [[w.convex, when.format(h.now)], [w.registry, s.registryVersion], [w.turnstile, yes(h.turnstile)], [w.email, yes(h.email)], [w.mcp, yes(h.mcpStats)], [w.refused, refused || w.none]];
  return <table className="admin-table"><tbody>{rows.map(([k, v]) => <tr key={k}><th scope="row">{k}</th><td>{v}</td></tr>)}</tbody></table>;
}
