// S-17 client tabs (client:visible). Tabs at ≥ 601 px, a Select below (S-17 @390). Every copy (and the Cursor button)
// counts `install:{client}:install_copy` (S-39). Cursor: if the window doesn't lose focus within 2 s of pressing the
// deeplink, the app didn't open, so the mcp.json fallback opens (S-17 error state).
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Button, CodeBlock, Disclosure, Select, Tabs } from '@tarunno/artui';
import { trackEvent } from '../lib/counter.ts';

export interface Block { title: string; code: string; language: string }
export interface ClientPanel { id: string; label: string; steps: { text: string; blocks: Block[] }[]; cursor?: { deeplink: string; fallback: Block } }
export interface AgentsStrings { tabs: string; check: string; checkPrompt: string; cursorButton: string; cursorFallback: string }

/** A code block whose Copy button counts an install copy for `client`. */
export function TrackedCode({ client, block }: { client: string; block: Block }) {
  return (
    <div
      className="agents-code"
      onClickCapture={(e) => {
        if ((e.target as HTMLElement).closest('.aui-code__bar button')) void trackEvent(`install:${client}:install_copy`);
      }}
    >
      <CodeBlock code={block.code} language={block.language} title={block.title} />
    </div>
  );
}

function CursorButton({ deeplink, fallback, s }: { deeplink: string; fallback: Block; s: AgentsStrings }) {
  const [open, setOpen] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const press = () => {
    void trackEvent('install:cursor:install_copy');
    let left = false;
    const onBlur = () => { left = true; };
    window.addEventListener('blur', onBlur, { once: true });
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      window.removeEventListener('blur', onBlur);
      if (!left && document.hasFocus()) setOpen(true);
    }, 2000);
  };
  return (
    <div className="agents-cursor">
      <Button href={deeplink} onClick={press}>{s.cursorButton}</Button>
      <Disclosure summary={s.cursorFallback} open={open} onOpenChange={setOpen}>
        <TrackedCode client="cursor" block={fallback} />
      </Disclosure>
    </div>
  );
}

function Panel({ panel, s }: { panel: ClientPanel; s: AgentsStrings }) {
  return (
    <div className="agents-panel">
      {panel.cursor && <CursorButton deeplink={panel.cursor.deeplink} fallback={panel.cursor.fallback} s={s} />}
      {panel.steps.map((step, i) => (
        <div className="agents-step" key={i}>
          <p>{step.text}</p>
          {step.blocks.map((b) => <TrackedCode key={b.title + b.code} client={panel.id} block={b} />)}
        </div>
      ))}
      <div className="agents-check">
        <h3>{s.check}</h3>
        <p>{s.checkPrompt}</p>
      </div>
    </div>
  );
}

export default function AgentsInstall({ panels, s }: { panels: ClientPanel[]; s: AgentsStrings }) {
  const [tab, setTab] = useState(panels[0]!.id);
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    const mq = matchMedia('(max-width: 600px)');
    const f = () => setNarrow(mq.matches);
    f();
    mq.addEventListener('change', f);
    return () => mq.removeEventListener('change', f);
  }, []);
  const current = panels.find((p) => p.id === tab) ?? panels[0]!;
  const content: ReactNode = <Panel panel={current} s={s} />;
  return (
    <div className="agents-install">
      {narrow ? (
        <>
          <Select label={s.tabs} value={tab} onValueChange={setTab} options={panels.map((p) => ({ value: p.id, label: p.label }))} />
          {content}
        </>
      ) : (
        <Tabs value={tab} onValueChange={setTab}>
          <Tabs.List label={s.tabs}>
            {panels.map((p) => <Tabs.Trigger key={p.id} value={p.id}>{p.label}</Tabs.Trigger>)}
          </Tabs.List>
          {panels.map((p) => (
            <Tabs.Panel key={p.id} value={p.id}>
              <Panel panel={p} s={s} />
            </Tabs.Panel>
          ))}
        </Tabs>
      )}
    </div>
  );
}
