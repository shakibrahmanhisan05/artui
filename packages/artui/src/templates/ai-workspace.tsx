// AI workspace + developer console: chat shell with a real streaming state machine (a local scripted model, no network),
// tool calls, approvals, citations and a context column; console tab with deployments, logs, flags, incidents and keys.
// "Fernwire", its users, invoices and services are made-up demo content.
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import * as A from '../index';
import { Code, Book, Mail, Terminal } from '@tarunno/articon/react';
import { DemoNotice } from './kit';
import type { TemplateMeta } from './types';
import { usage } from './usage';

const REPLY = 'Here is the overdue-invoice summary.\n\n- **14 invoices** are past due, totalling **$23,480**\n- 9 belong to two clients; both have open support tickets\n- The oldest is 41 days overdue\n\nI drafted reminders. Sending them needs your approval.';
export default function AIWorkspace() {
  const [tab, setTab] = useState('chat');
  return (
    <div className="aiw-root">
    <DemoNotice />
    <A.Tabs value={tab} onValueChange={setTab} variant="underline" className="aiw">
      <div className="aiw-top" data-section="top-bar"><b><Terminal size={18} aria-hidden /> Fernwire</b><A.Tabs.List label="Workspace"><A.Tabs.Trigger value="chat">Assistant</A.Tabs.Trigger><A.Tabs.Trigger value="console">Console</A.Tabs.Trigger></A.Tabs.List><A.UserMenu name="Liu Wen" email="liu@fernwire.example" items={[{ label: 'Settings' }, { label: 'Sign out' }]} /></div>
      <A.Tabs.Panel value="chat" className="aiw-panel" keepMounted><Chat /></A.Tabs.Panel>
      <A.Tabs.Panel value="console" className="aiw-panel" keepMounted><Console /></A.Tabs.Panel>
      <style>{`.aiw-root{display:grid;grid-template-rows:auto minmax(0,1fr);height:100%;min-height:640px}.aiw{gap:0;height:100%;min-height:0;display:grid;grid-template-rows:auto minmax(0,1fr)}.aiw-panel{overflow:auto}.aiw-chat{display:grid;grid-template-columns:minmax(0,1fr) 300px;height:100%;min-height:0}.aiw-chat>:first-child{min-width:0;min-height:0;--shell-h:100%}.aiw-ctx{border-left:var(--aui-bw) solid var(--aui-c-border);background:var(--aui-c-surface);padding:var(--aui-s-5);display:grid;gap:var(--aui-s-5);align-content:start;overflow:auto}.aiw-ctx h2{font-size:var(--aui-fs-sm);margin:0;color:var(--aui-c-text-muted);font-weight:600}@container aui-root (max-width: 960px){.aiw-chat{grid-template-columns:minmax(0,1fr)}.aiw-ctx{display:none}}.aiw-top{display:flex;align-items:center;gap:var(--aui-s-6);padding:0 var(--aui-s-5);border-bottom:var(--aui-bw) solid var(--aui-c-border);background:var(--aui-c-surface)}.aiw-top>b{display:flex;gap:8px;align-items:center}.aiw-top .aui-tablist{border:0;flex:1}.aiw-panel{min-height:0;animation:none}`}</style>
    </A.Tabs>
    </div>
  );
}
export { AIWorkspace };
function Chat() {
  const [msgs, setMsgs] = useState<A.AIMessageData[]>([{ id: 'u0', role: 'user', content: 'Which invoices are overdue, and who should we chase first?' }]);
  const [gen, setGen] = useState(false);
  const [decided, setDecided] = useState<'approved' | 'denied'>();
  // Both timers live in refs: a new run, Stop and unmount clear them, so two streams never overlap.
  const delay = useRef<ReturnType<typeof setTimeout>>(undefined);
  const timer = useRef<ReturnType<typeof setInterval>>(undefined);
  const host = useRef<HTMLDivElement>(null);
  const seq = useRef(0); // message ids: Date.now() can repeat within a millisecond
  const clear = () => { clearTimeout(delay.current); clearInterval(timer.current); };
  const stopStreaming = (m: A.AIMessageData[]) => m.map((x) => (x.status === 'streaming' ? { ...x, status: 'stopped' as const } : x));
  const run = () => {
    clear();
    const id = `a${++seq.current}`;
    const done = { status: 'succeeded' as const, output: { count: 14, total: 23480 }, durationMs: 640 };
    const tool = { id: 't1', name: 'query_invoices', args: { status: 'overdue' } };
    const sources = [{ id: 's', title: 'Accounts receivable — Dec 11', snippet: '14 open past-due invoices', url: '#' }];
    // Reduced motion: no typing effect; the finished reply appears at once.
    if (A.motionLevel(host.current) !== 'full') {
      setGen(false);
      setMsgs((m) => [...stopStreaming(m), { id, role: 'assistant', content: REPLY, status: 'done', tools: [{ ...tool, ...done }], sources }]);
      return;
    }
    setGen(true);
    setMsgs((m) => [...stopStreaming(m), { id, role: 'assistant', content: '', status: 'streaming', tools: [{ ...tool, status: 'running' }] }]);
    let i = 0;
    delay.current = setTimeout(() => {
      setMsgs((m) => m.map((x) => (x.id === id ? { ...x, tools: [{ ...tool, ...done }] } : x)));
      timer.current = setInterval(() => {
        i += 6;
        const end = i >= REPLY.length;
        setMsgs((m) => m.map((x) => (x.id === id ? { ...x, content: REPLY.slice(0, i), status: end ? 'done' : 'streaming', sources: end ? sources : undefined } : x)));
        if (end) { clearInterval(timer.current); setGen(false); }
      }, 40);
    }, 700);
  };
  useEffect(() => { run(); return clear; }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const stop = () => { clear(); setGen(false); setMsgs(stopStreaming); };
  const last = msgs[msgs.length - 1]!;
  return (
    <div className="aiw-chat" ref={host}>
    <div data-section="conversation"><A.AIChatShell sidebar={<A.ChatHistorySidebar current="1" onSelect={() => {}} onNew={() => {}} chats={[{ id: '1', title: 'Overdue invoices', date: new Date() }, { id: '2', title: 'Q4 hiring plan', date: new Date(Date.now() - 2 * 864e5) }, { id: '3', title: 'Refactor auth middleware', date: new Date(Date.now() - 9 * 864e5) }]} />}
      composer={<A.PromptComposer generating={gen} onStop={stop} onSend={(t) => { setMsgs((m) => [...m, { id: `u${++seq.current}`, role: 'user', content: t }]); run(); }} tools={<A.ModelSelector models={[{ value: 'fast', label: 'Fast' }, { value: 'deep', label: 'Thorough' }]} value="deep" onValueChange={() => {}} />} />}>
      <A.Stack gap={7}>
        <A.AIConversation messages={msgs} assistantName="Fernwire" onRegenerate={() => run()} onFeedback={() => {}} />
        {last.role === 'assistant' && last.status === 'done' && <A.ApprovalRequestCard action="Send 14 reminder emails" risk="medium" decided={decided} detail={<p>From billing@fernwire.example to each client's billing contact. You can edit the template first.</p>} onApprove={() => setDecided('approved')} onDeny={() => setDecided('denied')} />}
        {msgs.length === 1 && <A.PromptSuggestions onPick={() => {}} suggestions={[{ title: 'Explain a diff', prompt: 'What changed in the last deploy?', icon: Code }, { title: 'Draft a reply', prompt: 'Answer the latest support ticket', icon: Mail }, { title: 'Summarise docs', prompt: 'Summarise the API changelog', icon: Book }]} />}
      </A.Stack>
    </A.AIChatShell></div>
    <aside className="aiw-ctx" data-section="context" aria-label="Context">
      <A.AgentStatus state={gen ? 'acting' : last.role === 'assistant' && last.status === 'done' && !decided ? 'waiting' : 'idle'} detail={gen ? 'Reading invoices' : last.role === 'assistant' && last.status === 'done' && !decided ? 'Waiting for your approval' : undefined} />
      <section><h2>Files in this chat</h2><A.Stack gap={2}><A.FileContextCard name="ar-aging-dec.csv" kind="CSV" size="48 KB" /><A.FileContextCard name="reminder-template.md" kind="Markdown" size="2 KB" /></A.Stack></section>
      <section><h2>Sources</h2><A.SourcesPanel sources={[{ id: 's1', title: 'Accounts receivable — Dec 11', snippet: 'Open past-due invoices', url: '#' }, { id: 's2', title: 'Client contacts', snippet: 'Billing contacts by account', url: '#' }]} /></section>
      <section><h2>Usage this month</h2><A.TokenUsage used={182000} limit={500000} label="Tokens" /></section>
    </aside>
    </div>
  );
}
function Console() {
  return (
    <div className="aui-container" data-section="console" style={{ paddingBlock: 'var(--aui-s-6)', display: 'grid', gap: 'var(--aui-s-6)' }}>
      <A.ReportHeader title="api-gateway" period={<><A.EnvironmentBadge env="production" /> <span>us-east · 6 instances</span></>} actions={<A.SplitButton items={[{ label: 'Redeploy previous' }, { label: 'Roll back', tone: 'danger' }]}>Deploy</A.SplitButton>} />
      <div className="aui-grid" style={{ '--min': '300px' } as CSSProperties}>
        <A.DeploymentCard env="production" commit="9f2c41ab77" message="Throttle sound bus cues per key" author="liu" state="ready" time="12 min ago" url="#" />
        <A.DeploymentCard env="preview" commit="a17e0c9d31" message="Indicator glide uses bounding rects" author="sofia" state="building" time="now" />
        <A.Card><A.MetricTrend label="p95 latency" value="182 ms" delta={{ value: -6.1, goodWhenUp: false }} values={[210, 205, 198, 201, 190, 186, 182]} /></A.Card>
      </div>
      <A.LogViewer height={220} entries={Array.from({ length: 60 }, (_, i) => ({ id: String(i), time: `14:${String(10 + Math.floor(i / 6)).padStart(2, '0')}:${String((i * 7) % 60).padStart(2, '0')}`, level: (['info', 'info', 'warn', 'info', 'error', 'debug'] as const)[i % 6], source: ['gw', 'auth', 'db'][i % 3], message: ['GET /v1/invoices 200 41ms', 'token refreshed sub=usr_42', 'slow query 820ms invoices_by_status', 'POST /v1/payments 201 116ms', 'upstream reset: payments-svc', 'cache warm 312 keys'][i % 6] }))} />
      <div className="aui-grid" style={{ '--min': '320px' } as CSSProperties}>
        <A.Panel title="Feature flags"><A.Stack gap={2}><FlagRow name="new_checkout" env="production" rollout={25} on /><FlagRow name="ai_summaries" env="staging" /></A.Stack></A.Panel>
        <A.Panel title="Service health"><A.ServiceHealthGrid services={[{ name: 'Gateway', status: 'operational', uptime: 99.99, history: Array(30).fill('operational') }, { name: 'Payments', status: 'degraded', uptime: 99.62, history: Array.from({ length: 30 }, (_, i): A.Health => (i > 26 ? 'degraded' : 'operational')) }]} /></A.Panel>
      </div>
      <div className="aui-grid" style={{ '--min': '320px' } as CSSProperties}>
        <A.IncidentCard title="Payments: elevated error rate" severity="minor" status="monitoring" updates={[{ id: 'i1', title: 'Fix deployed; watching error rate', time: new Date(Date.now() - 20 * 6e4), tone: 'info' }, { id: 'i2', title: 'Upstream resets traced to a pool limit', time: new Date(Date.now() - 50 * 6e4), tone: 'warning' }]} />
        <A.Panel title="API keys"><A.ApiKeyList onRevoke={() => {}} keys={[{ id: 'k1', name: 'Billing worker', prefix: 'rl_live_7Q…', created: 'Oct 2', lastUsed: '2 min ago', env: 'production' }, { id: 'k2', name: 'Local testing', prefix: 'rl_test_c4…', created: 'Dec 1', env: 'test' }]} /></A.Panel>
      </div>
      <A.TraceViewer spans={[{ id: '1', name: 'POST /v1/payments', start: 0, duration: 116 }, { id: '2', name: 'auth.verify', start: 2, duration: 14, depth: 1 }, { id: '3', name: 'payments.charge', start: 20, duration: 88, depth: 1 }, { id: '4', name: 'db.insert ledger', start: 90, duration: 16, depth: 2 }]} />
    </div>
  );
}
function FlagRow({ name, env, rollout, on = false }: { name: string; env: string; rollout?: number; on?: boolean }) { const [v, set] = useState(on); return <A.FeatureFlagSwitch name={name} env={env} enabled={v} rollout={rollout} onChange={set} />; }

// ── template metadata (not copied into exported starters) ──
export const meta: TemplateMeta = {
  slug: 'ai-workspace',
  name: 'AI workspace and developer console',
  description: 'App layout for an AI product: chat with streaming, tool calls, citations, approvals and a context column, plus a console with deployments, logs, flags, incidents, API keys and traces.',
  tags: ['business'],
  recommendedPalettes: ['ultraviolet-apricot', 'aubergine-night', 'midnight-ink-sky'],
  stylePack: 'press-it',
  sections: ['Top bar', 'Conversation', 'Context', 'Console'],
  lang: 'en',
  layout: 'app',
  theme: { typography: { display: '"Instrument Sans Variable", system-ui, sans-serif', body: '"Instrument Sans Variable", system-ui, sans-serif', ui: '"Instrument Sans Variable", system-ui, sans-serif', displayWeight: 800, displayTracking: -0.04, bodyWeight: 450 } },
  ...usage('ai-workspace'),
};
