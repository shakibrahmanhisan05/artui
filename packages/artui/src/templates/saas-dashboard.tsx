// "Tallybrook": a till, not a dashboard. One shop's day: today's takings are the biggest thing on the screen and the
// week's bars are keys; press a day and its sales print below as a till slip. Customers who buy on account carry stamps,
// money still owed has a name and a face, and the one thing being saved for is a jar that fills.
// "Tallybrook", the Brook Street shop, its people and every figure are made-up demo content.
import { useState, type CSSProperties } from 'react';
import * as A from '../index';
import { Bell, ChartBar, Check, Coins, House, Receipt, Settings, Users } from '@tarunno/articon/react';
import { DemoNotice, face } from './kit';
import type { TemplateMeta } from './types';
import { usage } from './usage';

// Drawn people (data-URL pictures can't read theme colours, so their inks are fixed).
const P = {
  ines: face({ skin: 1, hair: 'bun', ink: '#3A2030', shirt: '#7DD6FF', ground: '#E4572E' }), /* product colour */
  otto: face({ skin: 0, hair: 'quiff', ink: '#B4552D', shirt: '#14213D', ground: '#BFE3FF', glasses: true }), /* product colour */
  nusrat: face({ skin: 2, hair: 'scarf', ink: '#0F766E', ground: '#F9D5E5' }), /* product colour */
  rafi: face({ skin: 2, hair: 'crop', shirt: '#FFFFFF', ground: '#17A398', beard: true }), /* product colour */
  lena: face({ skin: 3, hair: 'curls', ink: '#2A1B3D', shirt: '#FF7DB9', ground: '#E9F056', glasses: true }), /* product colour */
  dayo: face({ skin: 4, hair: 'curls', shirt: '#F2C811', ground: '#1D4ED8' }), /* product colour */
  mei: face({ skin: 1, hair: 'bob', shirt: '#E4572E', ground: '#F2C811' }), /* product colour */
};

// The week, oldest first; the last day is today.
const DAYS = [
  { key: 'Sun', name: 'Sunday 13 December', total: 4180, baskets: 151, hours: [2, 5, 9, 7, 4, 2] },
  { key: 'Mon', name: 'Monday 14 December', total: 5840, baskets: 203, hours: [6, 9, 8, 10, 9, 4] },
  { key: 'Tue', name: 'Tuesday 15 December', total: 5120, baskets: 177, hours: [5, 8, 9, 7, 8, 3] },
  { key: 'Wed', name: 'Wednesday 16 December', total: 7710, baskets: 262, hours: [7, 12, 14, 11, 12, 6] },
  { key: 'Thu', name: 'Thursday 17 December', total: 6930, baskets: 240, hours: [6, 10, 13, 10, 11, 7] },
  { key: 'Fri', name: 'Friday 18 December', total: 8310, baskets: 281, hours: [8, 12, 15, 12, 14, 10] },
  { key: 'Today', name: 'Today, Saturday 19 December', total: 9412, baskets: 318, hours: [11, 17, 19, 14, 15, 8] },
];
const HOURS = ['8–10', '10–12', '12–14', '14–16', '16–18', '18–20'];
const LINES = [['Bread and cakes', 0.29], ['Coffee to go', 0.18], ['Timber and frames', 0.35], ['Chairs and tables', 0.18]] as const;
const money = (v: number) => '$' + Math.round(v).toLocaleString('en-US');
const slipLines = (d: number) => {
  const total = DAYS[d]!.total;
  const parts = LINES.map(([, s], i) => Math.round(total * (s + (((d * 7 + i * 3) % 5) - 2) / 100)));
  parts[parts.length - 1] = total - parts.slice(0, -1).reduce((a, b) => a + b, 0);
  return LINES.map(([name], i) => [name, parts[i]!] as const);
};

type Stamp = 'paid' | 'due' | 'late';
const ACCOUNTS: { id: string; who: string; face: string; what: string; last: string; amount: number; stamp: Stamp }[] = [
  { id: 'a1', who: 'Otto Brandt', face: P.otto, what: 'Window frames, four', last: '12 Dec', amount: 860, stamp: 'due' },
  { id: 'a2', who: 'Nusrat Karim', face: P.nusrat, what: 'Weekly bread', last: '18 Dec', amount: 42, stamp: 'paid' },
  { id: 'a3', who: 'Rafi Costa', face: P.rafi, what: 'Two oak chairs', last: '27 Nov', amount: 190, stamp: 'late' },
  { id: 'a4', who: 'Lena Ford', face: P.lena, what: 'Café order, pastries', last: '19 Dec', amount: 318, stamp: 'paid' },
  { id: 'a5', who: 'Dayo Mensah', face: P.dayo, what: 'Decking boards', last: '16 Dec', amount: 1240, stamp: 'due' },
  { id: 'a6', who: 'Mei Tan', face: P.mei, what: 'A birthday cake', last: '17 Dec', amount: 64, stamp: 'paid' },
];
const STAMP: Record<Stamp, string> = { paid: 'Paid', due: 'Due Friday', late: 'Late' };
const RAIL = [[House, 'Today'], [ChartBar, 'Sales'], [Receipt, 'Receipts'], [Users, 'Customers'], [Settings, 'Settings']] as const;
const GOAL = 9000;

export default function SaasDashboard() {
  const [page, setPage] = useState(0);
  const [day, setDay] = useState(DAYS.length - 1);
  const [reminded, setReminded] = useState<string[]>([]);
  const [jar, setJar] = useState(6400);
  const d = DAYS[day]!;
  const best = Math.max(...DAYS.map((x) => x.total));
  const owed = ACCOUNTS.filter((a) => a.stamp !== 'paid');
  const full = Math.min(1, jar / GOAL);
  return (
    <div className="tb-root">
      <DemoNotice />
      <div className="tb">
        <nav className="tb-rail" data-section="navigation" aria-label="Main">
          <span className="tb-logo" aria-hidden="true"><Coins variant="solid" size={30} /></span>
          {RAIL.map(([I, label], i) => (
            <button key={label} type="button" className="aui-btn aui-choicekey" data-icon-only="" data-checked={page === i || undefined} aria-pressed={page === i} aria-label={label} title={label} onClick={() => setPage(i)}><I variant="solid" size={28} /></button>
          ))}
        </nav>
        <main className="tb-main">
          <header className="tb-head">
            <A.Avatar name="Ines" src={P.ines} size={52} />
            <div><h1>Good evening, Ines</h1><p>Brook Street shop · Saturday 19 December</p></div>
            <A.IconButton label="Alerts" icon={Bell} />
          </header>

          <div className="tb-row" data-section="overview">
            <section className="tb-till" aria-labelledby="tb-t">
              <div><p id="tb-t" className="tb-label">In the till today</p><p className="tb-big"><small>$</small>{DAYS[DAYS.length - 1]!.total.toLocaleString('en-US')}</p></div>
              <div className="tb-bars" role="group" aria-label="This week, a key for each day">
                {DAYS.map((x, i) => (
                  <button key={x.key} type="button" aria-pressed={day === i} onClick={() => setDay(i)}>
                    <i style={{ '--h': `${(x.total / best) * 100}%` } as CSSProperties} /><span>{x.key}<A.VisuallyHidden>, {money(x.total)}</A.VisuallyHidden></span>
                  </button>
                ))}
              </div>
            </section>
            <div className="tb-side">
              <A.StatCard label="Baskets today" value="318" delta={{ value: 12 }} trend={[151, 203, 177, 262, 240, 281, 318]} />
              <A.Card className="tb-paid"><A.DonutChart title="How they paid today" centerLabel="baskets" data={[{ label: 'Card', value: 214 }, { label: 'Cash', value: 71 }, { label: 'Phone', value: 33 }]} size={150} /></A.Card>
            </div>
          </div>

          <div className="tb-row tb-row--slip" data-section="charts">
            <section className="tb-slip" aria-live="polite" aria-labelledby="tb-s">
              <p className="tb-slip__shop">Tallybrook · Brook Street</p>
              <h2 id="tb-s">{d.name}</h2>
              <dl>{slipLines(day).map(([n, v]) => <div key={n}><dt>{n}</dt><dd>{money(v)}</dd></div>)}</dl>
              <p className="tb-slip__total"><span>Total</span><b>{money(d.total)}</b></p>
              <p className="tb-slip__foot">{d.baskets} baskets · {money(d.total / d.baskets)} a basket</p>
            </section>
            <A.Card className="tb-hours">
              <A.BarChart title={`When people came in, ${d.key === 'Today' ? 'today' : d.name.split(' ')[0]}`} labels={HOURS} series={[{ id: 'b', label: 'Baskets', values: d.hours.map((h) => Math.round((h / d.hours.reduce((a, b) => a + b, 0)) * d.baskets)) }]} ssrWidth={520} />
            </A.Card>
          </div>

          <section className="tb-acc" data-section="accounts" aria-labelledby="tb-a">
            <h2 id="tb-a">On account</h2>
            <A.DataTable caption="Customers who pay later" rows={ACCOUNTS} getRowId={(r) => r.id} columnMenu={false} cardBreakpoint={640}
              columns={[
                { id: 'who', header: 'Customer', isRowHeader: true, cell: (r) => <span className="tb-who"><A.Avatar name={r.who} src={r.face} size={44} /><span><b>{r.who}</b><small>{r.what}</small></span></span>, sortValue: (r) => r.who },
                { id: 'last', header: 'Last order', cell: (r) => r.last },
                { id: 'amount', header: 'Amount', numeric: true, cell: (r) => <b className="tb-amt">{money(r.amount)}</b>, sortValue: (r) => r.amount },
                { id: 'stamp', header: 'Stamp', cell: (r) => <span className="tb-stamp" data-s={r.stamp}>{STAMP[r.stamp]}</span> },
              ]} />
          </section>

          <div className="tb-row tb-row--end" data-section="activity-and-goals">
            <section className="tb-owed" aria-labelledby="tb-o">
              <h2 id="tb-o">Still owed to you</h2>
              <p className="tb-owed__sum">{money(owed.reduce((a, b) => a + b.amount, 0))}</p>
              <ul>{owed.map((a) => (
                <li key={a.id}><A.Avatar name={a.who} src={a.face} size={48} /><span><span><b>{a.who.split(' ')[0]}</b>, {a.what.toLowerCase()}</span><small>{STAMP[a.stamp]}</small></span><b className="tb-amt">{money(a.amount)}</b>
                  {reminded.includes(a.id) ? <span className="tb-sent"><Check size={20} />Reminded</span> : <A.Button size="sm" variant="outline" tone="neutral" onClick={() => setReminded((r) => [...r, a.id])}>Remind</A.Button>}
                </li>))}</ul>
            </section>
            <section className="tb-goal" aria-labelledby="tb-g">
              <h2 id="tb-g">Saving for a new oven</h2>
              <div className="tb-jar" role="img" aria-label={`${money(jar)} of ${money(GOAL)}`}><span className="tb-jar__lid" /><span className="tb-jar__glass"><span className="tb-jar__fill" style={{ '--f': full } as CSSProperties} /></span></div>
              <p className="tb-goal__n"><b>{money(jar)}</b> of {money(GOAL)}</p>
              <p className="tb-goal__left" aria-live="polite">{jar >= GOAL ? 'The jar is full. Order the oven.' : `${money(GOAL - jar)} to go.`}</p>
              <A.Button tone="accent" icon={Coins} disabled={jar >= GOAL} onClick={() => setJar((j) => Math.min(GOAL, j + 200))}>Put $200 in</A.Button>
            </section>
          </div>
        </main>
      </div>
      <style>{`
.tb{display:grid;grid-template-columns:92px minmax(0,1fr);min-height:100%}
.tb h1,.tb h2{font-family:var(--aui-font-display);font-weight:800;letter-spacing:-.045em;margin:0;line-height:1}
.tb p{margin:0}
.tb-rail{display:flex;flex-direction:column;align-items:center;gap:14px;padding:22px 0;background:var(--aui-c-text)}
.tb-rail .aui-btn{--h:58px}
.tb-rail .aui-btn:not([data-checked]){--top:color-mix(in oklab,var(--aui-c-text) 86%,var(--aui-c-text-inverse));--fg:var(--aui-c-text-inverse)}
.tb-logo{display:grid;place-items:center;width:58px;height:58px;color:var(--aui-c-accent);margin-bottom:10px}
.tb-main{padding:26px 34px 40px;display:grid;gap:26px;align-content:start;min-width:0}
.tb-head{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:16px;align-items:center}
.tb-head h1{font-size:32px}.tb-head p{color:var(--aui-c-text-muted);font-size:16px;margin-top:4px}
.tb-row{display:grid;grid-template-columns:minmax(0,1.55fr) minmax(0,1fr);gap:22px}
.tb-till{background:var(--aui-c-brand);color:var(--aui-c-brand-fg);border-radius:22px;padding:26px 30px 0;display:grid;grid-template-rows:auto 1fr;gap:10px;box-shadow:0 6px 0 oklch(from var(--aui-c-brand) calc(l*.72) c h);min-height:440px;overflow:hidden}
.tb-label{font-size:18px;font-weight:600}
.tb-big{font-family:var(--aui-font-display);font-size:clamp(64px,8.6cqi,118px);font-weight:840;letter-spacing:-.06em;line-height:.9;font-variant-numeric:tabular-nums}
.tb-big small{font-size:.36em;letter-spacing:-.03em;vertical-align:top;margin-inline-end:.1em}
.tb-bars{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:12px;align-items:stretch;min-height:260px}
.tb-bars button{all:unset;box-sizing:border-box;cursor:pointer;display:flex;flex-direction:column;justify-content:flex-end;height:100%;text-align:center;font-weight:650;font-size:15px;gap:8px;padding-bottom:12px;border-radius:12px 12px 0 0}
.tb-bars i{display:block;height:calc(var(--h) - 30px);min-height:24px;border-radius:12px 12px 4px 4px;background:color-mix(in oklab,var(--aui-c-brand-fg) 34%,var(--aui-c-brand));box-shadow:inset -8px 0 0 color-mix(in oklab,var(--aui-c-brand-fg) 18%,var(--aui-c-brand)),0 5px 0 oklch(from var(--aui-c-brand) calc(l*.68) c h);transition:translate .12s,box-shadow .12s}
.tb-bars button:hover i{translate:0 -3px}
.tb-bars button[aria-pressed='true'] i{background:var(--aui-c-accent);box-shadow:inset -8px 0 0 oklch(from var(--aui-c-accent) calc(l*.88) c calc(h - 12)),0 2px 0 oklch(from var(--aui-c-accent) calc(l*.6) c h);translate:0 3px}
.tb-bars button:focus-visible{outline:3px solid var(--aui-c-brand-fg);outline-offset:2px}
.tb-side{display:grid;gap:22px;align-content:start}
.tb-paid .aui-donut{margin-inline:auto}
.tb-row--slip{grid-template-columns:minmax(0,1fr) minmax(0,1.55fr);align-items:start}
.tb-slip{position:relative;font-family:var(--aui-font-code);font-size:15px;padding:26px 26px 34px;background:var(--aui-c-surface-elevated);box-shadow:inset 0 0 0 2px var(--aui-c-border);border-radius:6px 6px 0 0;rotate:-1deg;mask:linear-gradient(black 0 0) 0 0/100% calc(100% - 9px) no-repeat,radial-gradient(circle 9px at 50% 100%,transparent 96%,black) 0 100%/18px 18px repeat-x;-webkit-mask:linear-gradient(black 0 0) 0 0/100% calc(100% - 9px) no-repeat,radial-gradient(circle 9px at 50% 100%,transparent 96%,black) 0 100%/18px 18px repeat-x}
.tb-slip__shop{text-align:center;text-transform:uppercase;letter-spacing:.08em;font-size:13px;color:var(--aui-c-text-muted)}
.tb-slip h2{font-family:var(--aui-font-code);font-size:17px;letter-spacing:-.02em;text-align:center;margin:8px 0 16px;padding-bottom:14px;border-bottom:2px dashed var(--aui-c-border-strong)}
.tb-slip dl{margin:0;display:grid;gap:10px}.tb-slip dl div{display:flex;justify-content:space-between;gap:12px}.tb-slip dd{margin:0;font-variant-numeric:tabular-nums}
.tb-slip__total{display:flex;justify-content:space-between;margin-top:16px!important;padding-top:14px;border-top:2px dashed var(--aui-c-border-strong);font-size:20px;font-weight:800;text-transform:uppercase}
.tb-slip__foot{margin-top:12px!important;text-align:center;color:var(--aui-c-text-muted);font-size:13.5px}
.tb-acc{display:grid;gap:16px}
.tb-acc h2,.tb-owed h2,.tb-goal h2{font-size:30px}
.tb-acc .aui-tablewrap{background:var(--aui-c-surface)}
.tb-acc caption{text-align:start;color:var(--aui-c-text-muted);padding-bottom:10px}
.tb-who{display:inline-flex;align-items:center;gap:14px}.tb-who>span{display:grid;gap:2px}.tb-who small{color:var(--aui-c-text-muted);font-weight:450;font-size:14.5px}
.tb-amt{font-variant-numeric:tabular-nums;font-size:17px}
.tb-stamp{display:inline-block;padding:4px 10px;border:3px solid currentColor;border-radius:6px;font-weight:800;font-size:13px;text-transform:uppercase;letter-spacing:.08em;rotate:-5deg;color:var(--aui-c-success-text)}
.tb-stamp[data-s='due']{color:var(--aui-c-warning-text);rotate:3deg}.tb-stamp[data-s='late']{color:var(--aui-c-danger-text);rotate:-8deg;border-style:double;border-width:5px}
.tb-row--end{grid-template-columns:minmax(0,1.55fr) minmax(0,1fr);align-items:stretch}
.tb-owed{padding:26px 28px;border-radius:22px;background:var(--aui-c-surface);box-shadow:0 6px 0 var(--aui-c-border-strong),inset 0 0 0 2px var(--aui-c-border)}
.tb-owed__sum{font-family:var(--aui-font-display);font-size:58px;font-weight:840;letter-spacing:-.05em;line-height:1;margin:10px 0 14px!important;color:var(--aui-c-brand-ink,var(--aui-c-brand))}
.tb-owed ul{list-style:none;margin:0;padding:0;display:grid}
.tb-owed li{display:grid;grid-template-columns:48px minmax(0,1fr) auto 118px;gap:14px;align-items:center;min-height:76px;border-top:2px solid var(--aui-c-border)}
.tb-owed li>span{display:grid;font-size:16px}.tb-owed li small{color:var(--aui-c-text-muted);font-size:14px}
.tb-owed li .aui-btn{justify-self:end}
.tb-sent{justify-self:end;display:inline-flex;align-items:center;gap:6px;color:var(--aui-c-success-text);font-weight:700;font-size:15px}
.tb-goal{display:grid;justify-items:center;align-content:start;gap:12px;padding:26px 24px 30px;border-radius:22px;background:var(--aui-c-accent);color:var(--aui-c-accent-fg);box-shadow:0 6px 0 oklch(from var(--aui-c-accent) calc(l*.7) c h);text-align:center}
.tb-jar{display:grid;justify-items:center;margin-top:6px}
.tb-jar__lid{width:100px;height:22px;border-radius:8px;background:var(--aui-c-text);box-shadow:0 4px 0 color-mix(in oklab,var(--aui-c-text) 70%,black)}
.tb-jar__glass{position:relative;width:140px;height:160px;margin-top:6px;border-radius:26px 26px 34px 34px;background:color-mix(in oklab,var(--aui-c-surface) 70%,transparent);box-shadow:inset 0 0 0 4px var(--aui-c-text);overflow:hidden}
.tb-jar__fill{position:absolute;inset:auto 4px 4px;height:calc((100% - 8px) * var(--f));border-radius:4px 4px 30px 30px;background:radial-gradient(circle 9px at 12px 12px,color-mix(in oklab,var(--aui-c-brand) 72%,var(--aui-c-brand-fg)) 70%,transparent 74%) 0 0/24px 20px,var(--aui-c-brand);transition:height .35s cubic-bezier(.3,1.3,.5,1)}
@media (prefers-reduced-motion:reduce){.tb-jar__fill,.tb-bars i{transition:none}}
.tb-goal__n{font-size:20px}.tb-goal__n b{font-family:var(--aui-font-display);font-size:40px;letter-spacing:-.04em}
.tb-goal__left{font-weight:600}
@container aui-root (max-width:760px){
 .tb{display:block}
 .tb-rail{position:sticky;top:0;z-index:5;height:auto;min-height:0;flex-direction:row;justify-content:space-between;padding:10px 12px;gap:6px}
 .tb-rail .aui-btn{--h:48px}.tb-logo{display:none}
 .tb-main{padding:18px 16px 32px;gap:20px}
 .tb-head{grid-template-columns:auto minmax(0,1fr) auto;gap:12px}.tb-head h1{font-size:24px}.tb-head p{font-size:14px}
 .tb-row,.tb-row--slip,.tb-row--end{grid-template-columns:minmax(0,1fr);gap:18px}
 .tb-till{padding:20px 18px 0;min-height:350px}.tb-big{font-size:76px}
 .tb-bars{gap:6px;min-height:210px}.tb-bars button{font-size:13px}
 .tb-side{grid-template-columns:minmax(0,1fr)}
 .tb-slip{padding:22px 18px 30px;rotate:0deg}
 .tb-acc h2,.tb-owed h2,.tb-goal h2{font-size:25px}
 .tb-owed{padding:20px 16px}.tb-owed__sum{font-size:46px}
 .tb-owed li{grid-template-columns:44px minmax(0,1fr) auto;row-gap:8px;padding-block:12px}.tb-owed li .aui-btn,.tb-owed li .tb-sent{grid-column:2/-1;justify-self:start}
}
`}</style>
    </div>
  );
}
export { SaasDashboard };

// ── template metadata (not copied into exported starters) ──
export const meta: TemplateMeta = {
  slug: 'saas-dashboard',
  name: 'SaaS dashboard',
  description: 'A shop’s till app as a dashboard: today’s takings as the biggest figure with the week’s bars as keys, the pressed day printed as a till slip beside its hourly chart, customers on account with faces and stamps, money still owed with reminder keys, and a savings goal as a jar that fills.',
  tags: ['business'],
  recommendedPalettes: ['cobalt-citrus', 'soft-slate-teal', 'midnight-ink-sky'],
  stylePack: 'press-it',
  sections: ['Navigation', 'Overview', 'Charts', 'Accounts', 'Activity and goals'],
  lang: 'en',
  layout: 'page',
  theme: { typography: { display: '"Mona Sans Variable", system-ui, sans-serif', body: '"Mona Sans Variable", system-ui, sans-serif', ui: '"Mona Sans Variable", system-ui, sans-serif', displayWeight: 800, displayTracking: -0.045, bodyWeight: 450 } },
  ...usage('saas-dashboard'),
};
