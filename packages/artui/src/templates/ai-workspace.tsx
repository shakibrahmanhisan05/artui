// AI workspace, "Fernwire": a lit sheet on a night desk. The work lies on paper (the draft the assistant writes, with the
// fields still to fill marked), the tools are tickets beside it, each with a state stamp, and the notebook pages it read
// are small sheets. The ask slot sits at the foot of the conversation; the developer console is a mono strip along the
// bottom that unfolds. The reply streams from a local scripted model (no network) after a 700 ms tool delay; Stop ends
// it for good, and reduced motion shows the finished reply at once. "Fernwire", its clients and invoices are demo content.
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import * as A from '../index';
import { ChevronDown, Terminal } from '@tarunno/articon/react';
import { DemoNotice } from './kit';
import type { TemplateMeta } from './types';
import { usage } from './usage';

const REPLY = 'Here is the overdue-invoice summary.\n\n- **14 invoices** are past due, totalling **$23,480**\n- 9 belong to two clients; both have open support tickets\n- The oldest is 41 days overdue\n\nI drafted reminders. Sending them needs your approval.';
/** The draft on the paper, one paragraph per line; the braces are the fields still to fill. */
const LETTER = [
  'Hello {billing contact},',
  'Invoice {number} for {amount} was due on {due date}. We know your team has a support ticket open with us, and we are working on it.',
  'If the invoice is already paid, please ignore this note. If not, the payment link below still works.',
  'Thank you,\nAccounts, Fernwire',
];
const DRAFT = LETTER.join('\n\n');
const CLIENTS = [
  { name: 'Harbour Tiles Ltd', invoices: 5, owed: '$8,920', oldest: '41 days' },
  { name: 'Pell & Daughters', invoices: 4, owed: '$6,150', oldest: '27 days' },
];
type Tool = A.AIMessageData extends { tools?: (infer T)[] } ? T : never;
const READ: Tool = { id: 't0', name: 'read_file', args: { path: 'ar-aging-dec.csv' }, status: 'succeeded', output: { overdue_rows: 14 }, durationMs: 180 };
const QUERY = { id: 't1', name: 'query_invoices', args: { status: 'overdue' } };
const QUERY_DONE = { status: 'succeeded' as const, output: { count: 14, total: 23480 }, durationMs: 640 };
const DRAFTING = { id: 't2', name: 'draft_reminder', args: { template: 'reminder-template.md', fields: 4 } };
const DRAFT_DONE = { status: 'succeeded' as const, output: { paragraphs: 4, fields: 4 }, durationMs: 2100 };
const SOURCES = [{ id: 's', title: 'Accounts receivable — Dec 11', snippet: '14 open past-due invoices', url: '#' }];

/** Fills the braces on the paper as marks, so the fields to fill stand out. */
const marked = (s: string) => s.split(/(\{[^}]+\})/).map((p, i) => (p.startsWith('{') ? <mark key={i}>{p.slice(1, -1)}</mark> : p));

export default function AIWorkspace() {
  const [msgs, setMsgs] = useState<A.AIMessageData[]>([{ id: 'u0', role: 'user', content: 'Which invoices are overdue, and who should we chase first?' }]);
  const [gen, setGen] = useState(false);
  const [decided, setDecided] = useState<'approved' | 'denied'>();
  const [consoleOpen, setConsoleOpen] = useState(false);
  // Both timers live in refs: a new run, Stop and unmount clear them, so two streams never overlap.
  const delay = useRef<ReturnType<typeof setTimeout>>(undefined);
  const timer = useRef<ReturnType<typeof setInterval>>(undefined);
  const host = useRef<HTMLDivElement>(null);
  const seq = useRef(0); // message ids: Date.now() can repeat within a millisecond
  const clear = () => { clearTimeout(delay.current); clearInterval(timer.current); };
  const stopStreaming = (m: A.AIMessageData[]) => m.map((x) => (x.status === 'streaming'
    ? { ...x, status: 'stopped' as const, tools: x.tools?.map((t) => (t.status === 'running' ? { ...t, status: 'failed' as const, error: 'Stopped by you' } : t)) }
    : x));
  const run = () => {
    clear();
    setDecided(undefined);
    const id = `a${++seq.current}`;
    // Reduced motion: no typing effect; the finished reply appears at once.
    if (A.motionLevel(host.current) !== 'full') {
      setGen(false);
      setMsgs((m) => [...stopStreaming(m), { id, role: 'assistant', content: REPLY, status: 'done', tools: [READ, { ...QUERY, ...QUERY_DONE }, { ...DRAFTING, ...DRAFT_DONE }], sources: SOURCES }]);
      return;
    }
    setGen(true);
    setMsgs((m) => [...stopStreaming(m), { id, role: 'assistant', content: '', status: 'streaming', tools: [READ, { ...QUERY, status: 'running' }, { ...DRAFTING, status: 'queued' }] }]);
    let i = 0;
    delay.current = setTimeout(() => {
      setMsgs((m) => m.map((x) => (x.id === id ? { ...x, tools: [READ, { ...QUERY, ...QUERY_DONE }, { ...DRAFTING, status: 'running' }] } : x)));
      timer.current = setInterval(() => {
        i += 6;
        const end = i >= REPLY.length;
        setMsgs((m) => m.map((x) => (x.id === id ? { ...x, content: REPLY.slice(0, i), status: end ? 'done' : 'streaming', sources: end ? SOURCES : undefined, tools: end ? [READ, { ...QUERY, ...QUERY_DONE }, { ...DRAFTING, ...DRAFT_DONE }] : x.tools } : x)));
        if (end) { clearInterval(timer.current); setGen(false); }
      }, 40);
    }, 700);
  };
  useEffect(() => { run(); return clear; }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const stop = () => { clear(); setGen(false); setMsgs(stopStreaming); };

  const last = msgs[msgs.length - 1]!;
  const done = last.role === 'assistant' && last.status === 'done';
  const queried = last.role === 'assistant' && last.tools?.some((t) => t.name === 'query_invoices' && t.status === 'succeeded');
  // How much of the draft is on the paper: it follows the reply as it streams.
  const shown = last.role !== 'assistant' ? 0 : done ? LETTER.length : Math.floor((last.content.length / REPLY.length) * LETTER.length);
  const stamp = last.status === 'stopped' ? 'Stopped' : decided === 'approved' ? 'Approved' : decided === 'denied' ? 'Not sent' : done ? 'Needs your OK' : queried ? 'Writing' : 'Reading';
  return (
    <div className="tpl-fw" ref={host}>
      <DemoNotice />
      <header className="fw-top" data-section="top-bar">
        <p className="fw-top__mark"><Terminal size={20} aria-hidden="true" /> Fernwire</p>
        <p className="fw-top__file"><span className="fw-top__dir">reminders /</span> <b>december-overdue.md</b></p>
        <A.CopyButton value={DRAFT} label="Copy draft" copiedLabel="Draft copied" tone="brand" variant="solid" />
      </header>

      <div className="fw-desk">
        <section className="fw-paperwrap" data-section="paper" aria-label="Draft" tabIndex={0}>
          <article className="fw-paper" data-stamp={stamp}>
            <div className="fw-paper__meta"><span>december-overdue.md · Draft 1</span><p className="fw-stamp" data-tone={decided ?? (last.status === 'stopped' ? 'stopped' : done ? 'waiting' : 'busy')}>{stamp}</p></div>
            <h1>Chase these two first</h1>
            {/* Everything on the paper is laid out from the start and shown as it is written, so the sheet never changes height. */}
            <div className="fw-pre" data-ready={queried || undefined}>
              <div className="fw-pre__real">
                <p>Nine of the fourteen overdue invoices belong to two clients. Both have support tickets open with us, so the reminder says we know.</p>
                <table className="fw-paper__table">
                  <caption className="aui-vh">Clients to chase first</caption>
                  <thead><tr><th scope="col">Client</th><th scope="col">Invoices</th><th scope="col">Owed</th><th scope="col">Oldest</th></tr></thead>
                  <tbody>{CLIENTS.map((c) => <tr key={c.name}><th scope="row">{c.name}</th><td>{c.invoices}</td><td>{c.owed}</td><td>{c.oldest}</td></tr>)}</tbody>
                </table>
              </div>
              <div className="fw-ghosts" aria-hidden="true"><span /><span /><span /><span /></div>
            </div>
            <h2>Reminder</h2>
            <div className="fw-letter">
              {LETTER.map((p, i) => <p key={i} className="fw-line" data-ghost={i >= shown || undefined}><span>{p.split('\n').map((line, j) => <span key={j}>{j > 0 && <br />}{marked(line)}</span>)}</span></p>)}
            </div>
          </article>
        </section>

        <section className="fw-talk" data-section="conversation" aria-label="Conversation with Fernwire">
          <div className="fw-talk__head">
            <h2>Fernwire</h2>
            <A.AgentStatus state={gen ? 'acting' : done && !decided ? 'waiting' : 'idle'} detail={gen ? (queried ? 'Writing the reminder' : 'Reading invoices') : done && !decided ? 'Waiting for your approval' : undefined} />
          </div>
          <A.AIConversation messages={msgs} assistantName="Fernwire" onRegenerate={() => run()} onFeedback={() => {}} />
          {done && <A.ApprovalRequestCard action="Send 14 reminder emails" risk="medium" decided={decided} detail={<p>From billing@fernwire.example to each client's billing contact. You can edit the draft first.</p>} onApprove={() => setDecided('approved')} onDeny={() => setDecided('denied')} />}
        </section>

        <div className="fw-ask">
          <A.PromptComposer generating={gen} onStop={stop} placeholder="Ask for a change"
            onSend={(t) => { setMsgs((m) => [...m, { id: `u${++seq.current}`, role: 'user', content: t }]); run(); }}
            tools={<A.ModelSelector models={[{ value: 'fast', label: 'Fast' }, { value: 'deep', label: 'Thorough' }]} value="deep" onValueChange={() => {}} />} />
        </div>

        <aside className="fw-ctx" data-section="context" aria-label="Context">
          <section className="fw-sheet"><h2>Files in this chat</h2><A.Stack gap={2}><A.FileContextCard name="ar-aging-dec.csv" kind="CSV" size="48 KB" /><A.FileContextCard name="reminder-template.md" kind="Markdown" size="2 KB" /></A.Stack></section>
          <section className="fw-sheet"><h2>Sources</h2><A.SourcesPanel sources={[{ id: 's1', title: 'Accounts receivable — Dec 11', snippet: 'Open past-due invoices', url: '#' }, { id: 's2', title: 'Client contacts', snippet: 'Billing contacts by account', url: '#' }]} /></section>
          <section className="fw-sheet"><h2>Usage this month</h2><A.TokenUsage used={182000} limit={500000} label="Tokens" /></section>
        </aside>
      </div>

      <section className="fw-console" data-section="console" data-open={consoleOpen || undefined} aria-label="Console">
        <div className="fw-console__strip">
          <button type="button" className="fw-console__fold" aria-expanded={consoleOpen} aria-controls="fw-console-body" onClick={() => setConsoleOpen((o) => !o)}>
            <Terminal size={18} aria-hidden="true" /><span>Console</span><ChevronDown size={16} aria-hidden="true" className="fw-console__chev" />
          </button>
          <p className="fw-console__sum"><span>api-gateway</span> <A.EnvironmentBadge env="production" /> <span>p95 182 ms</span> <span>1 incident, monitoring</span></p>
        </div>
        <div id="fw-console-body" className="fw-console__body" hidden={!consoleOpen}>
          <div className="fw-console__row">
            <A.ReportHeader title="api-gateway" period={<><A.EnvironmentBadge env="production" /> <span>us-east · 6 instances</span></>} actions={<A.SplitButton items={[{ label: 'Redeploy previous' }, { label: 'Roll back', tone: 'danger' }]}>Deploy</A.SplitButton>} />
          </div>
          <div className="fw-console__grid">
            <div className="fw-console__logs"><A.LogViewer height={220} entries={Array.from({ length: 60 }, (_, i) => ({ id: String(i), time: `14:${String(10 + Math.floor(i / 6)).padStart(2, '0')}:${String((i * 7) % 60).padStart(2, '0')}`, level: (['info', 'info', 'warn', 'info', 'error', 'debug'] as const)[i % 6], source: ['gw', 'auth', 'db'][i % 3], message: ['GET /v1/invoices 200 41ms', 'token refreshed sub=usr_42', 'slow query 820ms invoices_by_status', 'POST /v1/payments 201 116ms', 'upstream reset: payments-svc', 'cache warm 312 keys'][i % 6] }))} /></div>
            <A.DeploymentCard env="production" commit="9f2c41ab77" message="Throttle sound bus cues per key" author="liu" state="ready" time="12 min ago" url="#" />
            <A.DeploymentCard env="preview" commit="a17e0c9d31" message="Indicator glide uses bounding rects" author="sofia" state="building" time="now" />
            <A.Card><A.MetricTrend label="p95 latency" value="182 ms" delta={{ value: -6.1, goodWhenUp: false }} values={[210, 205, 198, 201, 190, 186, 182]} /></A.Card>
            <A.Panel title="Feature flags"><A.Stack gap={2}><FlagRow name="new_checkout" env="production" rollout={25} on /><FlagRow name="ai_summaries" env="staging" /></A.Stack></A.Panel>
            <A.Panel title="Service health"><A.ServiceHealthGrid services={[{ name: 'Gateway', status: 'operational', uptime: 99.99, history: Array(30).fill('operational') }, { name: 'Payments', status: 'degraded', uptime: 99.62, history: Array.from({ length: 30 }, (_, i): A.Health => (i > 26 ? 'degraded' : 'operational')) }]} /></A.Panel>
            <A.IncidentCard title="Payments: elevated error rate" severity="minor" status="monitoring" updates={[{ id: 'i1', title: 'Fix deployed; watching error rate', time: new Date(Date.now() - 20 * 6e4), tone: 'info' }, { id: 'i2', title: 'Upstream resets traced to a pool limit', time: new Date(Date.now() - 50 * 6e4), tone: 'warning' }]} />
            <A.Panel title="API keys"><A.ApiKeyList onRevoke={() => {}} keys={[{ id: 'k1', name: 'Billing worker', prefix: 'rl_live_7Q…', created: 'Oct 2', lastUsed: '2 min ago', env: 'production' }, { id: 'k2', name: 'Local testing', prefix: 'rl_test_c4…', created: 'Dec 1', env: 'test' }]} /></A.Panel>
            <div className="fw-console__trace"><A.TraceViewer spans={[{ id: '1', name: 'POST /v1/payments', start: 0, duration: 116 }, { id: '2', name: 'auth.verify', start: 2, duration: 14, depth: 1 }, { id: '3', name: 'payments.charge', start: 20, duration: 88, depth: 1 }, { id: '4', name: 'db.insert ledger', start: 90, duration: 16, depth: 2 }]} /></div>
          </div>
        </div>
      </section>
      <style>{`
.tpl-fw{--paper:#FBFAF6 /* product colour */;--paper-ink:#1B1230 /* product colour */;--paper-edge:#D9D3E6 /* product colour */;--paper-mark:#FDBA74 /* product colour */;--paper-muted:#5B4E73 /* product colour */;
  height:100%;min-height:600px;display:grid;grid-template-rows:auto auto minmax(0,1fr) auto;background:var(--aui-c-canvas);color:var(--aui-c-text);overflow:hidden}

.fw-top{display:flex;align-items:center;gap:20px;padding:10px 20px;border-bottom:var(--aui-bw) solid var(--aui-c-border);background:var(--aui-c-canvas)}
.fw-top p{margin:0}
.fw-top__mark{display:flex;align-items:center;gap:8px;font-weight:760;font-size:18px;letter-spacing:-.02em}
.fw-top__mark svg{color:var(--aui-c-accent2)}
.fw-top__file{flex:1;min-width:0;font-family:var(--aui-font-code);font-size:14px;letter-spacing:-.02em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.fw-top__dir{color:var(--aui-c-text-muted)}
.fw-top__file b{font-weight:600}

.fw-desk{min-height:0;display:grid;grid-template-columns:minmax(340px,440px) minmax(0,1fr) 250px;grid-template-rows:minmax(0,1fr) auto;grid-template-areas:"talk paper ctx" "ask paper ctx";
  background:radial-gradient(ellipse 60% 70% at 62% 28%,color-mix(in oklab,var(--aui-c-brand) 16%,transparent),transparent 70%),var(--aui-c-canvas)}

.fw-paperwrap{grid-area:paper;min-height:0;overflow:auto;padding:28px 8px 40px 20px}
.fw-paperwrap:focus-visible{outline:2px solid var(--aui-c-focus-ring);outline-offset:-4px}
.fw-paper{position:relative;max-width:760px;min-height:calc(100% - 8px);margin:0 auto 0 0;padding:52px 56px 64px;background:var(--paper);color:var(--paper-ink);border-radius:20px 4px 4px 4px;box-shadow:-10px 0 0 var(--paper-edge),0 18px 40px -18px color-mix(in oklab,black 70%,transparent);rotate:.5deg;transform-origin:0 0}
.fw-paper__meta{margin:0 0 26px;display:flex;justify-content:space-between;align-items:center;gap:12px;font-family:var(--aui-font-code);font-size:13px;color:var(--paper-muted)}
.fw-paper h1{margin:0 0 20px;font-size:clamp(34px,3.6cqi,54px);line-height:1.02;font-weight:800;letter-spacing:-.045em;max-width:16ch;color:var(--paper-ink)}
.fw-paper h2{margin:34px 0 12px;font-size:14px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:var(--paper-muted)}
.fw-paper p{font-size:18px;line-height:1.6;max-width:54ch;margin:0 0 14px;color:var(--paper-ink)}
.fw-paper mark{background:var(--paper-mark);color:var(--paper-ink);padding:1px 5px;border-radius:4px}
.fw-paper__table{width:100%;max-width:560px;border-collapse:collapse;margin:8px 0 6px;font-size:16px}
.fw-paper__table th,.fw-paper__table td{padding:9px 10px 9px 0;text-align:left;border-bottom:1.5px solid var(--paper-edge)}
.fw-paper__table thead th{font-family:var(--aui-font-code);font-size:12px;font-weight:600;color:var(--paper-muted)}
.fw-paper__table tbody th{font-weight:700}
.fw-paper__table td{font-family:var(--aui-font-code);font-size:15px}
.fw-letter{border-left:3px solid var(--paper-mark);padding-left:20px}
.fw-pre{display:grid}
.fw-pre > *{grid-area:1 / 1}
.fw-pre:not([data-ready]) .fw-pre__real{visibility:hidden}
.fw-pre[data-ready] .fw-ghosts{display:none}
.fw-ghosts span{display:block;height:12px;margin:10px 0 24px;border-radius:6px;background:repeating-linear-gradient(90deg,var(--paper-edge) 0 64%,transparent 64% 67%,var(--paper-edge) 67% 88%,transparent 88%);max-width:520px}
.fw-ghosts span:nth-child(2){max-width:440px}.fw-ghosts span:nth-child(3){max-width:500px}.fw-ghosts span:nth-child(4){max-width:300px}
.fw-line[data-ghost] > span{visibility:hidden}
.fw-line[data-ghost]{background:repeating-linear-gradient(transparent 0 calc(.5lh - 6px),var(--paper-edge) calc(.5lh - 6px) calc(.5lh + 6px),transparent calc(.5lh + 6px) 1lh);border-radius:6px}
.fw-paper .fw-stamp{flex:none;min-width:15ch;text-align:center;margin:0;padding:5px 12px 6px;border:3px solid currentColor;border-radius:10px;font-family:var(--aui-font-code);font-size:14px;line-height:1.2;font-weight:700;text-transform:uppercase;letter-spacing:.06em;rotate:5deg;color:var(--paper-ink)}
.fw-paper .fw-stamp[data-tone="waiting"]{color:#9A3412 /* product colour */}
.fw-paper .fw-stamp[data-tone="approved"]{color:#166534 /* product colour */}
.fw-paper .fw-stamp:is([data-tone="denied"],[data-tone="stopped"]){color:#991B1B /* product colour */}
@media (prefers-reduced-motion:no-preference){.fw-line:not([data-ghost]) > span{animation:fw-ink .5s ease-out both}@keyframes fw-ink{from{opacity:0}}}

.fw-talk{grid-area:talk;min-height:0;overflow:auto;padding:22px 22px 18px 24px;display:flex;flex-direction:column;gap:18px}
.fw-talk__head{display:flex;align-items:center;gap:8px 14px;flex-wrap:wrap}
.fw-talk__head h2{margin:0;font-size:15px;font-weight:700;color:var(--aui-c-text-muted)}
.fw-talk .aui-aiconv{gap:18px}
.fw-talk .aui-aimsg[data-role="user"] .aui-aimsg__content{background:var(--aui-c-brand);color:var(--aui-c-brand-fg);font-size:17px;font-weight:560;box-shadow:0 4px 0 oklch(from var(--aui-c-brand) calc(l * .72) c h);border:0}
.fw-talk .aui-aimsg[data-role="assistant"] .aui-aimsg__content{font-size:17px;line-height:1.55}
.fw-talk .aui-aimsg__tools{gap:8px}
.fw-talk .aui-toolcall{position:relative;border:0;border-radius:12px;background:var(--aui-c-surface);overflow:visible;
  -webkit-mask:radial-gradient(circle 7px at 0 50%,transparent 98%,black);mask:radial-gradient(circle 7px at 0 50%,transparent 98%,black)}
.fw-talk .aui-toolcall__head{min-height:54px;padding:0 14px 0 18px;gap:12px;border-radius:12px}
.fw-talk .aui-toolcall__name{font-family:var(--aui-font-code);font-size:14px;font-weight:600;letter-spacing:-.03em;background:none;padding:0;color:inherit}
.fw-talk .aui-toolcall__icon{width:28px;height:28px;background:transparent;color:var(--aui-c-accent2)}
.fw-talk .aui-toolcall .aui-badge{margin-left:auto;height:auto;padding:2px 8px 3px;border:2px solid currentColor;border-radius:6px;background:transparent;color:var(--aui-c-text);font-family:var(--aui-font-code);font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.06em;rotate:-3deg}
.fw-talk .aui-toolcall .aui-badge::before{display:none}
.fw-talk .aui-toolcall[data-status="running"]{background:var(--aui-c-accent2);color:oklch(from var(--aui-c-accent2) clamp(.2, calc((.62 - l) * 100), .99) .04 h)}
.fw-talk .aui-toolcall[data-status="running"] :is(.aui-toolcall__icon,.aui-badge,.aui-toolcall__dur,.aui-expcard__chev){color:inherit}
.fw-talk .aui-toolcall[data-status="queued"]{background:transparent;box-shadow:inset 0 0 0 2px var(--aui-c-border-strong)}
.fw-talk .aui-toolcall[data-status="queued"] .aui-toolcall__icon{color:var(--aui-c-text-muted)}
.fw-talk .aui-toolcall[data-status="failed"] .aui-toolcall__icon{color:var(--aui-c-danger)}
.fw-talk .aui-approval{border-radius:14px;border:2px dashed var(--aui-c-border-strong)}

.fw-ask{grid-area:ask;padding:0 22px 20px 24px}
.fw-ask .aui-prompt{border:0;border-radius:22px;padding:12px;background:var(--aui-c-surface-sunken);box-shadow:inset 0 4px 0 color-mix(in oklab,black 45%,transparent),inset 0 0 0 1.5px var(--aui-c-border-strong)}
.fw-ask .aui-prompt:focus-within{box-shadow:inset 0 4px 0 color-mix(in oklab,black 45%,transparent),inset 0 0 0 2px var(--aui-c-focus-ring)}
.fw-ask .aui-prompt .aui-input__control{font-size:17px;color:var(--aui-c-text)}

.fw-ctx{grid-area:ctx;min-height:0;overflow:auto;padding:28px 20px 28px 8px;display:grid;gap:22px;align-content:start}
.fw-sheet{position:relative;padding:30px 16px 18px;background:var(--aui-c-surface);border-radius:4px 4px 14px 4px;
  background-image:radial-gradient(circle 5px at 22px 14px,var(--aui-c-canvas) 98%,transparent),radial-gradient(circle 5px at 50% 14px,var(--aui-c-canvas) 98%,transparent),radial-gradient(circle 5px at calc(100% - 22px) 14px,var(--aui-c-canvas) 98%,transparent)}
.fw-sheet:nth-child(1){rotate:-1.2deg}.fw-sheet:nth-child(2){rotate:.8deg}.fw-sheet:nth-child(3){rotate:-.5deg}
.fw-sheet h2{margin:0 0 12px;font-family:var(--aui-font-code);font-size:12px;font-weight:600;letter-spacing:-.01em;color:var(--aui-c-text-muted)}

.fw-console{border-top:var(--aui-bw) solid var(--aui-c-border-strong);background:var(--aui-c-surface-sunken);font-family:var(--aui-font-code)}
.fw-console__strip{display:flex;align-items:center;gap:16px;min-height:46px;padding:0 14px}
.fw-console__fold{all:unset;box-sizing:border-box;display:inline-flex;align-items:center;gap:8px;min-height:36px;padding:0 12px;border-radius:8px;font-weight:600;font-size:14px;cursor:pointer;background:var(--aui-c-surface);color:var(--aui-c-text)}
.fw-console__fold:hover{background:var(--aui-c-hover)}
.fw-console__fold:focus-visible{outline:2px solid var(--aui-c-focus-ring);outline-offset:2px}
.fw-console__fold svg:first-child{color:var(--aui-c-accent2)}
.fw-console__chev{transition:rotate .2s ease}
.fw-console[data-open] .fw-console__chev{rotate:180deg}
.fw-console__sum{margin:0;display:flex;align-items:center;gap:6px 14px;flex-wrap:wrap;font-size:13px;color:var(--aui-c-text-muted);min-width:0}
.fw-console__body{max-height:min(52vh,460px);overflow:auto;padding:4px 14px 18px;border-top:var(--aui-bw) dashed var(--aui-c-border-strong);font-family:var(--aui-font-ui)}
.fw-console__body[hidden]{display:none}
.fw-console__grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(300px,100%),1fr));gap:14px;align-items:start}
.fw-console__logs,.fw-console__trace{grid-column:span 2}
@media (prefers-reduced-motion:reduce){.fw-console__chev{transition:none}}

@container aui-root (max-width:1180px){
  .fw-desk{grid-template-columns:minmax(320px,400px) minmax(0,1fr);grid-template-rows:minmax(0,1fr) auto;grid-template-areas:"talk paper" "ask ctx"}
  .fw-ctx{grid-template-columns:repeat(3,minmax(0,1fr));padding:0 20px 18px;gap:14px;overflow:visible}
  .fw-sheet{padding:26px 12px 12px}
  .fw-paper{padding:44px 40px 52px}
}
@container aui-root (max-width:900px){
  .fw-ctx{display:none}
  .fw-desk{grid-template-areas:"talk paper" "ask paper"}
  .fw-console__logs,.fw-console__trace{grid-column:auto}
}
@container aui-root (max-width:760px){
  .fw-top{gap:10px;padding:8px 12px}
  .fw-top__mark{font-size:16px}
  .fw-top__dir{display:none}
  .fw-top__file{font-size:13px}
  .fw-top .aui-btn__label{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
  .fw-desk{display:flex;flex-direction:column;overflow:auto;overscroll-behavior:contain}
  .fw-desk > *{flex:none;min-height:auto}
  .fw-paperwrap{order:1;overflow:visible;padding:16px 12px 6px 22px}
  .fw-paper{padding:30px 22px 36px;rotate:0deg;min-height:0}
  .fw-paper h1{font-size:34px;max-width:12ch}
  .fw-paper p{font-size:16px}
  .fw-paper__table{font-size:14px}.fw-paper__table td{font-size:13px}
  .fw-paper__table th,.fw-paper__table td{padding:8px 8px 8px 0}
  .fw-paper__table td,.fw-paper__table thead th{white-space:nowrap}
  .fw-paper__table thead th{font-size:11px}
  .fw-paper .fw-stamp{font-size:12px;border-width:2.5px}
  .fw-paper__meta{font-size:12px;flex-direction:column;align-items:flex-start;gap:12px;margin-bottom:20px}
  .fw-paper .fw-stamp{min-width:0}
  .fw-talk{order:2;overflow:visible;padding:16px 12px 12px}
  .fw-ctx{order:3;display:grid;grid-template-columns:1fr;padding:6px 16px 18px}
  .fw-ask{order:4;position:sticky;bottom:0;z-index:3;padding:10px 10px 12px;background:var(--aui-c-canvas);border-top:var(--aui-bw) solid var(--aui-c-border)}
  .fw-ask .aui-prompt{border-radius:18px;padding:6px 6px 6px 4px;display:flex;align-items:flex-end;gap:6px}
  .fw-ask .aui-prompt > .aui-field,.fw-ask .aui-prompt > :first-child{flex:1;min-width:0}
  .fw-ask .aui-prompt .aui-input--area .aui-input__control{min-height:44px;font-size:16px;padding:10px}
  .fw-ask .aui-prompt__tools{display:none}
  .fw-console__strip{gap:10px;min-height:42px;padding:0 8px}
  .fw-console__sum span:nth-of-type(n+2){display:none}
}
`}</style>
    </div>
  );
}
export { AIWorkspace };
function FlagRow({ name, env, rollout, on = false }: { name: string; env: string; rollout?: number; on?: boolean }) { const [v, set] = useState(on); return <A.FeatureFlagSwitch name={name} env={env} enabled={v} rollout={rollout} onChange={set} />; }

// ── template metadata (not copied into exported starters) ──
export const meta: TemplateMeta = {
  slug: 'ai-workspace',
  name: 'AI workspace and developer console',
  description: 'App layout for an AI product, a lit sheet on a night desk: the draft the assistant writes lies on paper and fills in as the reply streams, the tool calls are tickets with state stamps, the files and sources it read are small notebook sheets, the ask slot sits at the foot of the conversation, an approval gates the send, and the developer console (deployments, logs, flags, incidents, API keys, traces) is a mono strip that unfolds.',
  tags: ['business'],
  recommendedPalettes: ['ultraviolet-apricot', 'aubergine-night', 'midnight-ink-sky'],
  stylePack: 'press-it',
  sections: ['Top bar', 'Paper', 'Conversation', 'Context', 'Console'],
  lang: 'en',
  layout: 'app',
  theme: { typography: { display: '"Instrument Sans Variable", system-ui, sans-serif', body: '"Instrument Sans Variable", system-ui, sans-serif', ui: '"Instrument Sans Variable", system-ui, sans-serif', code: '"Martian Mono Variable", ui-monospace, monospace', displayWeight: 800, displayTracking: -0.04, bodyWeight: 450 } },
  ...usage('ai-workspace'),
};
