// S-25 supporters wall: approved names only, never an amount, and the "Add my name" form. The empty wall points to /support
// with a quiet text link only (PRESS-IT §6.8: no loud button there until the support details exist).
import { useEffect, useRef, useState } from 'react';
import { Alert, Badge, Button, EmptyState, Select, TextField } from '@tarunno/artui';
import { SUPPORTER_FIELDS, SUPPORT_CHANNELS, isHttpsUrl, validateSupporter, type SupportChannel, type SupporterField } from 'validation';
import { useLiveList } from '../../lib/live-list.ts';
import { FormDialog } from './FormDialog.tsx';
import { Anchor, useForm, type FormWords } from './useForm.tsx';

export interface SupporterStrings {
  add: string; labels: Record<SupporterField, string>; proofHint: string; channels: Record<SupportChannel, string>; submit: string; success: string; empty: string;
  supportLink: string; choose: string; unavailable: string; offline: string; retry: string; loading: string; more: string; close: string; words: FormWords;
}
interface Item { displayName: string; link?: string; message?: string; channel: SupportChannel; month: string }

const month = new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' });
const host = (url: string) => { try { return new URL(url).hostname.replace(/^www\./, ''); } catch { return url; } };

function SupporterForm({ s, onDone }: { s: SupporterStrings; onDone: () => void }) {
  const f = useForm({
    draft: 'artui:draft:supporter', initial: { displayName: '', link: '', message: '', channel: '', proofHint: '' }, fields: SUPPORTER_FIELDS, labels: s.labels, words: s.words,
    validate: validateSupporter, action: 'supporters:submit', onDone,
  });
  const text = (name: SupporterField) => ({
    id: f.idOf(name), label: s.labels[name], value: String(f.values[name]), error: f.error(name),
    onChange: (e: { target: { value: string } }) => f.set({ [name]: e.target.value }),
  });
  return (
    <form className="form" noValidate onSubmit={f.submit} onFocus={() => void f.wake()}>
      {f.summary}
      <TextField {...text('displayName')} required autoComplete="nickname" />
      <TextField {...text('link')} type="url" inputMode="url" autoComplete="url" />
      <TextField {...text('message')} autoComplete="off" />
      <Anchor id={f.idOf('channel')}>
        <Select label={s.labels.channel} required placeholder={s.choose} options={SUPPORT_CHANNELS.map((value) => ({ value, label: s.channels[value] }))} value={String(f.values.channel) || null} onValueChange={(channel) => f.set({ channel })} error={f.error('channel')} />
      </Anchor>
      <TextField {...text('proofHint')} hint={s.proofHint} autoComplete="off" />
      {f.footer(s.submit)}
    </form>
  );
}

export default function SupportersWall({ strings: s }: { strings: SupporterStrings }) {
  const list = useLiveList<Item>('supporters:list', {}, 'artui:supporters');
  const [open, setOpen] = useState(false);
  const [sent, setSent] = useState(false);
  const done = useRef<HTMLParagraphElement>(null);
  useEffect(() => { if (sent) done.current?.focus(); }, [sent]);

  const live = list.state === 'ready';
  const failed = list.state === 'offline' ? s.offline : list.state === 'down' ? s.unavailable : null;
  return (
    <div className="board">
      <div><Button onClick={() => { setSent(false); setOpen(true); }} disabled={failed !== null}>{s.add}</Button></div>
      <FormDialog open={open} onOpenChange={setOpen} title={s.add}>
        {sent
          ? <div className="form"><p ref={done} tabIndex={-1} role="status" className="form-done">{s.success}</p><div className="form-actions"><Button variant="outline" onClick={() => setOpen(false)}>{s.close}</Button></div></div>
          : <SupporterForm s={s} onDone={() => setSent(true)} />}
      </FormDialog>
      {failed && <Alert tone="warning" live="polite">{failed} <Button size="sm" variant="ghost" onClick={list.retry}>{s.retry}</Button></Alert>}
      {/* v2 (PRESS-IT §6.8): no grey blocks while the names load; one quiet line, then the names when they arrive. */}
      {list.state === 'loading' && <p role="status" className="board__wait">{s.loading}</p>}
      {live && !list.items.length && <EmptyState title={s.empty} headingLevel={2} actions={<a className="aui-link" href="/support">{s.supportLink}</a>} />}
      {list.items.length > 0 && (
        <ul className="wall">
          {list.items.map((x, i) => (
            <li key={i} className="wall__card">
              <h2 className="wall__name">{x.displayName}</h2>
              {x.message && <p>{x.message}</p>}
              {x.link && isHttpsUrl(x.link) && <p><a href={x.link} rel="nofollow ugc noopener" target="_blank">{host(x.link)}</a></p>}
              <p className="board__meta"><Badge size="sm">{s.channels[x.channel]}</Badge><time dateTime={x.month}>{month.format(new Date(`${x.month}-01T00:00:00Z`))}</time></p>
            </li>
          ))}
        </ul>
      )}
      {live && list.cursor && <div><Button variant="outline" onClick={list.more}>{s.more}</Button></div>}
    </div>
  );
}
