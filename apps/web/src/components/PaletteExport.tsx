// S-11 export tabs (client:visible): CSS vars · Tailwind v4 @theme · shadcn vars · Design Tokens JSON · ArtUI ThemeConfig ·
// raw JSON, each copyable (text is the palettes package's own output, byte-for-byte; AC-S11-1); "Download all (.zip)"
// zips them in the browser (fflate, lazy). @390 the tabs become a Select.
import { useEffect, useState, type ReactNode } from 'react';
import { Button, CodeBlock, Select, Tabs, ToastProvider, useToast } from '@tarunno/artui';
import { trackEvent } from '../lib/counter.ts';

export interface ExportStrings { label: string; zip: string; fail: string; notifications: string; tabs: Record<string, string> }
interface Props { slug: string; files: { id: string; file: string; lang: string; text: string }[]; s: ExportStrings }

export default function PaletteExport(props: Props) {
  return <ToastProvider label={props.s.notifications}><Exports {...props} /></ToastProvider>;
}

function Exports({ slug, files, s }: Props) {
  const [tab, setTab] = useState(files[0]!.id);
  const [narrow, setNarrow] = useState(false);
  const { toast } = useToast();
  useEffect(() => {
    const mq = matchMedia('(max-width: 600px)');
    const f = () => setNarrow(mq.matches);
    f(); mq.addEventListener('change', f);
    return () => mq.removeEventListener('change', f);
  }, []);
  // Copy events: CodeBlock's own copy button handles the clipboard; count it for palette_copy (S-39).
  const onCopyCapture = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('button')) void trackEvent(`palette:${slug}:palette_copy`);
  };
  const zip = async () => {
    try {
      const { zipSync, strToU8 } = await import('fflate');
      const data = zipSync(Object.fromEntries(files.map((f) => [f.file, strToU8(f.text)])));
      const url = URL.createObjectURL(new Blob([data], { type: 'application/zip' }));
      Object.assign(document.createElement('a'), { href: url, download: `${slug}.zip` }).click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch { toast({ title: s.fail, tone: 'danger', duration: 3000 }); }
  };
  const panel = (f: Props['files'][number]): ReactNode => <CodeBlock language={f.lang} title={f.file} code={f.text} maxHeight="420px" />;
  return (
    <div className="pal-export" onClickCapture={onCopyCapture}>
      {narrow ? (
        <>
          <Select label={s.label} hideLabel value={tab} onValueChange={setTab} options={files.map((f) => ({ value: f.id, label: s.tabs[f.id]! }))} />
          {panel(files.find((f) => f.id === tab)!)}
        </>
      ) : (
        <Tabs value={tab} onValueChange={setTab}>
          <Tabs.List label={s.label}>{files.map((f) => <Tabs.Trigger key={f.id} value={f.id}>{s.tabs[f.id]}</Tabs.Trigger>)}</Tabs.List>
          {files.map((f) => <Tabs.Panel key={f.id} value={f.id}>{panel(f)}</Tabs.Panel>)}
        </Tabs>
      )}
      <div><Button variant="outline" tone="neutral" onClick={zip}>{s.zip}</Button></div>
    </div>
  );
}
