// S-08 Install (client:visible): Package · Copy source · shadcn · CLI, then the agent line. On narrow screens the
// tab list becomes a Select (S-08 @390). "Copy source" fetches /r/{slug}.json and copies its files with headers;
// "Download files" zips them in the browser (fflate, loaded only on click).
import { useEffect, useState, type ReactNode } from 'react';
import { Button, CodeBlock, Select, Tabs, ToastProvider, useToast } from '@tarunno/artui';
import { copyText } from '../lib/clipboard.ts';
import { trackEvent } from '../lib/counter.ts';

export interface InstallStrings {
  label: string; package: string; source: string; download: string; shadcn: string; cli: string;
  copied: string; copyFail: string; agent: string; agentLink: string;
}
interface Props { name: string; slug: string; pkg: string; imports: string; shadcn: string; cli: string; s: InstallStrings; notifications: string }
type RegistryItem = { files?: { path: string; content?: string }[] };

async function sourceFiles(slug: string) {
  const res = await fetch(`/r/${slug}.json`);
  if (!res.ok) throw new Error(String(res.status));
  return ((await res.json()) as RegistryItem).files?.filter((f) => typeof f.content === 'string') ?? [];
}

export default function ComponentInstall(props: Props) {
  return <ToastProvider label={props.notifications}><Install {...props} /></ToastProvider>;
}

function Install({ name, slug, pkg, imports, shadcn, cli, s }: Props) {
  const [tab, setTab] = useState('package');
  const [narrow, setNarrow] = useState(false);
  const { toast } = useToast();
  useEffect(() => {
    const mq = matchMedia('(max-width: 600px)');
    const f = () => setNarrow(mq.matches);
    f(); mq.addEventListener('change', f);
    return () => mq.removeEventListener('change', f);
  }, []);
  const say = (msg: string, ok = true) => void toast({ title: msg, tone: ok ? 'success' : 'danger', duration: 3000 });

  const copySource = async () => {
    try {
      const files = await sourceFiles(slug);
      const text = files.map((f) => `// ── ${f.path} ──\n${f.content}`).join('\n\n');
      const ok = await copyText(text);
      say(ok ? s.copied : s.copyFail, ok);
      if (ok) void trackEvent(`component:${slug}:copy`);
    } catch { say(s.copyFail, false); }
  };
  const download = async () => {
    try {
      const [files, { zipSync, strToU8 }] = await Promise.all([sourceFiles(slug), import('fflate')]);
      const zip = zipSync(Object.fromEntries(files.map((f) => [f.path, strToU8(f.content!)])));
      const url = URL.createObjectURL(new Blob([zip], { type: 'application/zip' }));
      const a = Object.assign(document.createElement('a'), { href: url, download: `${slug}.zip` });
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch { say(s.copyFail, false); }
  };

  const panels: Record<string, ReactNode> = {
    package: <CodeBlock language="bash" code={`${pkg}\n\n${imports}`} />,
    source: (
      <div className="comp-install__source">
        <Button onClick={copySource}>{s.source}</Button>
        <Button variant="outline" tone="neutral" onClick={download}>{s.download}</Button>
      </div>
    ),
    shadcn: <CodeBlock language="bash" code={shadcn} />,
    cli: <CodeBlock language="bash" code={cli} />,
  };
  const labels: [string, string][] = [['package', s.package], ['source', s.source], ['shadcn', s.shadcn], ['cli', s.cli]];
  return (
    <div className="comp-install">
      {narrow ? (
        <>
          <Select label={s.label} hideLabel value={tab} onValueChange={setTab} options={labels.map(([value, label]) => ({ value, label }))} />
          <div className="comp-install__panel">{panels[tab]}</div>
        </>
      ) : (
        <Tabs value={tab} onValueChange={setTab}>
          <Tabs.List label={s.label}>
            {labels.map(([v, l]) => <Tabs.Trigger key={v} value={v}>{l}</Tabs.Trigger>)}
          </Tabs.List>
          {labels.map(([v]) => <Tabs.Panel key={v} value={v}>{panels[v]}</Tabs.Panel>)}
        </Tabs>
      )}
      <p className="comp-install__agent">{s.agent.replace('{Name}', name).replace('{name}', slug)} <a className="aui-link" href="/agents">{s.agentLink}</a></p>
    </div>
  );
}
