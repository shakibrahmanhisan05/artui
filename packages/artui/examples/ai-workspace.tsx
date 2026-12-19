// AI workspace + developer console: chat shell with real streaming state machine (local echo model), tool calls,
// approvals, citations; console tab with deployments, logs, flags and service health.
import { useEffect, useRef, useState } from 'react';
import * as A from '../src';
import { Code, Book, Mail, Terminal } from '@tarunno/articon/react';

const REPLY = 'Here is the overdue-invoice summary.\n\n- **14 invoices** are past due, totalling **$23,480**\n- 9 belong to two clients; both have open support tickets\n- The oldest is 41 days overdue\n\nI drafted reminders. Sending them needs your approval.';
export function AIWorkspace() {
  const [tab, setTab] = useState('chat');
  return (
    <A.Tabs value={tab} onValueChange={setTab} variant="underline" className="aiw">
      <div className="aiw-top"><b><Terminal size={18} aria-hidden /> Relay</b><A.Tabs.List label="Workspace"><A.Tabs.Trigger value="chat">Assistant</A.Tabs.Trigger><A.Tabs.Trigger value="console">Console</A.Tabs.Trigger></A.Tabs.List><A.UserMenu name="Liu Wen" email="liu@relay.dev" items={[{ label: 'Settings' }, { label: 'Sign out' }]} /></div>
      <A.Tabs.Panel value="chat" className="aiw-panel"><Chat /></A.Tabs.Panel>
      <A.Tabs.Panel value="console" className="aiw-panel"><Console /></A.Tabs.Panel>
      <style>{`.aiw{gap:0;height:100%}.aiw-top{display:flex;align-items:center;gap:var(--aui-s-6);padding:0 var(--aui-s-5);border-bottom:var(--aui-bw) solid var(--aui-c-border);background:var(--aui-c-surface)}.aiw-top>b{display:flex;gap:8px;align-items:center}.aiw-top .aui-tablist{border:0;flex:1}.aiw-panel{min-height:0;animation:none}`}</style>
    </A.Tabs>
  );
}
function Chat() {
  const [msgs, setMsgs] = useState<A.AIMessageData[]>([{ id: 'u0', role: 'user', content: 'Which invoices are overdue, and who should we chase first?' }]);
  const [gen, setGen] = useState(false);
  const [decided, setDecided] = useState<'approved' | 'denied'>();
  const timer = useRef<ReturnType<typeof setInterval>>(undefined);
  const run = () => {
    const id = 'a' + Date.now();
    setGen(true);
    setMsgs((m) => [...m, { id, role: 'assistant', content: '', status: 'streaming', tools: [{ id: 't1', name: 'query_invoices', status: 'running', args: { status: 'overdue' } }] }]);
    let i = 0;
    setTimeout(() => {
      setMsgs((m) => m.map((x) => (x.id === id ? { ...x, tools: [{ id: 't1', name: 'query_invoices', status: 'succeeded', args: { status: 'overdue' }, output: { count: 14, total: 23480 }, durationMs: 640 }] } : x)));
      timer.current = setInterval(() => {
        i += 6;
        setMsgs((m) => m.map((x) => (x.id === id ? { ...x, content: REPLY.slice(0, i), status: i >= REPLY.length ? 'done' : 'streaming', sources: i >= REPLY.length ? [{ id: 's', title: 'Accounts receivable — Dec 11', snippet: '14 open past-due invoices', url: '#' }] : undefined } : x)));
        if (i >= REPLY.length) { clearInterval(timer.current); setGen(false); }
      }, 40);
    }, 700);
  };
  useEffect(() => { run(); return () => clearInterval(timer.current); }, []); // eslint-disable-line
  const stop = () => { clearInterval(timer.current); setGen(false); setMsgs((m) => m.map((x) => (x.status === 'streaming' ? { ...x, status: 'stopped' } : x))); };
  const last = msgs[msgs.length - 1];
  return (
    <A.AIChatShell sidebar={<A.ChatHistorySidebar current="1" onSelect={() => {}} onNew={() => {}} chats={[{ id: '1', title: 'Overdue invoices', date: new Date() }, { id: '2', title: 'Q4 hiring plan', date: new Date(Date.now() - 2 * 864e5) }, { id: '3', title: 'Refactor auth middleware', date: new Date(Date.now() - 9 * 864e5) }]} />}
      composer={<A.PromptComposer generating={gen} onStop={stop} onSend={(t) => { setMsgs((m) => [...m, { id: 'u' + Date.now(), role: 'user', content: t }]); run(); }} tools={<A.ModelSelector models={[{ value: 'fast', label: 'Fast' }, { value: 'deep', label: 'Thorough' }]} value="deep" onValueChange={() => {}} />} />}>
      <A.Stack gap={7}>
        <A.AIConversation messages={msgs} assistantName="Relay" onRegenerate={() => run()} onFeedback={() => {}} />
        {last.role === 'assistant' && last.status === 'done' && <A.ApprovalRequestCard action="Send 14 reminder emails" risk="medium" decided={decided} detail={<p>From billing@relay.dev to each client's billing contact. You can edit the template first.</p>} onApprove={() => setDecided('approved')} onDeny={() => setDecided('denied')} />}
        {msgs.length === 1 && <A.PromptSuggestions onPick={() => {}} suggestions={[{ title: 'Explain a diff', prompt: 'What changed in the last deploy?', icon: Code }, { title: 'Draft a reply', prompt: 'Answer the latest support ticket', icon: Mail }, { title: 'Summarise docs', prompt: 'Summarise the API changelog', icon: Book }]} />}
      </A.Stack>
    </A.AIChatShell>
  );
}
function Console() {
  return (
    <div className="aui-container" style={{ paddingBlock: 'var(--aui-s-6)', display: 'grid', gap: 'var(--aui-s-6)' }}>
      <A.ReportHeader title="api-gateway" period={<A.Inline gap={2}><A.EnvironmentBadge env="production" /><span>us-east · 6 instances</span></A.Inline>} actions={<A.SplitButton items={[{ label: 'Redeploy previous' }, { label: 'Roll back', tone: 'danger' }]}>Deploy</A.SplitButton>} />
      <div className="aui-grid" style={{ ['--min' as any]: '300px' }}>
        <A.DeploymentCard env="production" commit="9f2c41ab77" message="Throttle sound bus cues per key" author="liu" state="ready" time="12 min ago" url="#" />
        <A.DeploymentCard env="preview" commit="a17e0c9d31" message="Indicator glide uses bounding rects" author="sofia" state="building" time="now" />
        <A.Card><A.MetricTrend label="p95 latency" value="182 ms" delta={{ value: -6.1, goodWhenUp: false }} values={[210, 205, 198, 201, 190, 186, 182]} /></A.Card>
      </div>
      <A.LogViewer height={220} entries={Array.from({ length: 60 }, (_, i) => ({ id: String(i), time: `14:${String(10 + Math.floor(i / 6)).padStart(2, '0')}:${String((i * 7) % 60).padStart(2, '0')}`, level: (['info', 'info', 'warn', 'info', 'error', 'debug'] as const)[i % 6], source: ['gw', 'auth', 'db'][i % 3], message: ['GET /v1/invoices 200 41ms', 'token refreshed sub=usr_42', 'slow query 820ms invoices_by_status', 'POST /v1/payments 201 116ms', 'upstream reset: payments-svc', 'cache warm 312 keys'][i % 6] }))} />
      <div className="aui-grid" style={{ ['--min' as any]: '320px' }}>
        <A.Panel title="Feature flags"><A.Stack gap={2}><FlagRow name="new_checkout" env="production" rollout={25} on /><FlagRow name="ai_summaries" env="staging" /></A.Stack></A.Panel>
        <A.Panel title="Service health"><A.ServiceHealthGrid services={[{ name: 'Gateway', status: 'operational', uptime: 99.99, history: Array(30).fill('operational') }, { name: 'Payments', status: 'degraded', uptime: 99.62, history: Array.from({ length: 30 }, (_, i) => (i > 26 ? 'degraded' : 'operational')) as any }]} /></A.Panel>
      </div>
      <A.TraceViewer spans={[{ id: '1', name: 'POST /v1/payments', start: 0, duration: 116 }, { id: '2', name: 'auth.verify', start: 2, duration: 14, depth: 1 }, { id: '3', name: 'payments.charge', start: 20, duration: 88, depth: 1 }, { id: '4', name: 'db.insert ledger', start: 90, duration: 16, depth: 2 }]} />
    </div>
  );
}
function FlagRow({ name, env, rollout, on = false }: { name: string; env: string; rollout?: number; on?: boolean }) { const [v, set] = useState(on); return <A.FeatureFlagSwitch name={name} env={env} enabled={v} rollout={rollout} onChange={set} />; }
