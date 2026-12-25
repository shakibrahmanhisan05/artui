'use client';
import { useEffect, useId, useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { cx, inlineKey, useControllable } from '../react/hooks';
import { renderIcon, useAnnounce, useCue, type IconSource } from '../react/theme';
import * as G from '../react/glyphs';
import { Button, CopyButton, IconButton, ToggleButton, type ButtonProps } from './buttons';
import { Checkbox, EmailField, OtpInput, PasswordField, RadioCardGroup, SegmentedControl, Textarea, TextField, type Option } from './forms';
import { Select, MultiSelect, type SelectOption } from './pickers';
import { Dialog, DropdownMenu, Popover, type MenuItem } from './overlays';
import { Alert, Badge, ProgressBar, StatusBadge, type StatusKind } from './feedback';
import { Avatar } from './media';
import { Stepper } from './navparts';
import { CodeBlock, MarkdownRenderer } from './content';
import { JsonViewer } from './data';
import { Card } from './surfaces';

// ═══ Authentication & account ═════════════════════════════════════════════
/** Two-column auth frame: form column + optional aside (brand, testimonial); aside hides in narrow containers. */
export const AuthShell = ({ brand, aside, children, footer }: { brand?: ReactNode; aside?: ReactNode; children: ReactNode; footer?: ReactNode }) => (
  <div className="aui-authshell" data-has-aside={aside ? '' : undefined}><div className="aui-authshell__main"><div className="aui-authshell__brand">{brand}</div><div className="aui-authshell__form">{children}</div>{footer && <div className="aui-authshell__foot">{footer}</div>}</div>{aside && <aside className="aui-authshell__aside aui-motif">{aside}</aside>}</div>
);
export const AuthDivider = ({ children = 'or' }: { children?: ReactNode }) => <div className="aui-divider" data-label="" role="separator">{children}</div>;
/** Provider buttons with the provider's name in text (no third-party logos are bundled; pass `icon` if licensed). */
export const SocialLoginButtons = ({ providers, onSelect }: { providers: { id: string; name: string; icon?: IconSource }[]; onSelect: (id: string) => void }) => <div className="aui-sociallogin">{providers.map((p) => <Button key={p.id} variant="outline" tone="neutral" fullWidth icon={p.icon} onClick={() => onSelect(p.id)}>Continue with {p.name}</Button>)}</div>;
type Submit<T> = (v: T) => Promise<void | string> | void | string;
function useSubmit<T>(fn: Submit<T>) {
  const [busy, setBusy] = useState(false); const [err, setErr] = useState<string | null>(null);
  return { busy, err, setErr, run: async (v: T) => { setBusy(true); setErr(null); try { const r = await fn(v); if (typeof r === 'string') setErr(r); } catch (e) { setErr(e instanceof Error ? e.message : 'Something went wrong. Try again.'); } finally { setBusy(false); } } };
}
/** Sign in: email + password, remember me, forgot link; server error shown at the top and announced. */
export function SignInForm({ onSubmit, forgotHref = '#', signUpHref, social, title = 'Sign in' }: { onSubmit: Submit<{ email: string; password: string; remember: boolean }>; forgotHref?: string; signUpHref?: string; social?: ReactNode; title?: ReactNode }) {
  const [email, setEmail] = useState(''); const [password, setPassword] = useState(''); const [remember, setRemember] = useState(true); const [touched, setTouched] = useState(false);
  const s = useSubmit(onSubmit);
  const emailErr = touched && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? 'Enter an email address like name@example.com' : undefined;
  const pwErr = touched && !password ? 'Enter your password' : undefined;
  return (
    <form className="aui-authform" noValidate onSubmit={(e) => { e.preventDefault(); setTouched(true); if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && password) s.run({ email, password, remember }); }}>
      <h1 className="aui-authform__title">{title}</h1>
      {s.err && <Alert tone="danger" live="assertive">{s.err}</Alert>}
      {social}{social && <AuthDivider />}
      <EmailField label="Email" value={email} onChange={(e) => setEmail(e.target.value)} error={emailErr} required autoComplete="username" />
      <PasswordField label="Password" value={password} onChange={(e) => setPassword(e.target.value)} error={pwErr} required />
      <div className="aui-authform__row"><Checkbox label="Keep me signed in" checked={remember} onCheckedChange={setRemember} /><a href={forgotHref}>Forgot password?</a></div>
      <Button type="submit" size="lg" fullWidth loading={s.busy}>Sign in</Button>
      {signUpHref && <p className="aui-authform__alt">New here? <a href={signUpHref}>Create an account</a></p>}
    </form>
  );
}
export function SignUpForm({ onSubmit, signInHref, termsHref = '#', social }: { onSubmit: Submit<{ name: string; email: string; password: string }>; signInHref?: string; termsHref?: string; social?: ReactNode }) {
  const [v, setV] = useState({ name: '', email: '', password: '' }); const [agree, setAgree] = useState(false); const [touched, setTouched] = useState(false);
  const s = useSubmit(onSubmit);
  const errs = { name: !v.name.trim() ? 'Enter your name' : undefined, email: !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email) ? 'Enter an email address like name@example.com' : undefined, password: v.password.length < 12 ? 'Use at least 12 characters' : undefined, agree: !agree ? 'Accept the terms to continue' : undefined };
  return (
    <form className="aui-authform" noValidate onSubmit={(e) => { e.preventDefault(); setTouched(true); if (!Object.values(errs).some(Boolean)) s.run(v); }}>
      <h1 className="aui-authform__title">Create your account</h1>
      {s.err && <Alert tone="danger" live="assertive">{s.err}</Alert>}
      {social}{social && <AuthDivider />}
      <TextField label="Full name" autoComplete="name" value={v.name} onChange={(e) => setV({ ...v, name: e.target.value })} error={touched ? errs.name : undefined} required />
      <EmailField label="Work email" value={v.email} onChange={(e) => setV({ ...v, email: e.target.value })} error={touched ? errs.email : undefined} required />
      <PasswordField label="Password" newPassword showStrength showRequirements value={v.password} onChange={(e) => setV({ ...v, password: e.target.value })} error={touched ? errs.password : undefined} required />
      <Checkbox label={<>I agree to the <a href={termsHref}>terms of service</a></>} checked={agree} onCheckedChange={setAgree} error={touched ? errs.agree : undefined} />
      <Button type="submit" size="lg" fullWidth loading={s.busy}>Create account</Button>
      {signInHref && <p className="aui-authform__alt">Already have an account? <a href={signInHref}>Sign in</a></p>}
    </form>
  );
}
/** Request a reset link; confirmation never reveals whether the address exists. */
export function ForgotPasswordForm({ onSubmit, backHref = '#', magic }: { onSubmit: Submit<{ email: string }>; backHref?: string; magic?: boolean }) {
  const [email, setEmail] = useState(''); const [sent, setSent] = useState(false); const [err, setErr] = useState<string>();
  const s = useSubmit(async (v: { email: string }) => { const r = await onSubmit(v); if (!r) setSent(true); return r; });
  if (sent) return <div className="aui-authform"><h1 className="aui-authform__title">Check your email</h1><p className="aui-muted" role="status">If an account exists for {email}, we've sent {magic ? 'a sign-in link' : 'a link to reset your password'}. It expires in 30 minutes.</p><Button variant="outline" tone="neutral" onClick={() => setSent(false)}>Use a different email</Button><a href={backHref} className="aui-backlink"><G.ArrowLeft size={16} />Back to sign in</a></div>;
  return (
    <form className="aui-authform" noValidate onSubmit={(e) => { e.preventDefault(); if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setErr('Enter an email address like name@example.com'); return; } setErr(undefined); s.run({ email }); }}>
      <h1 className="aui-authform__title">{magic ? 'Sign in with a link' : 'Reset your password'}</h1>
      <p className="aui-muted">{magic ? "We'll email you a link that signs you in." : "Enter your account email and we'll send a reset link."}</p>
      {s.err && <Alert tone="danger" live="assertive">{s.err}</Alert>}
      <EmailField label="Email" value={email} onChange={(e) => setEmail(e.target.value)} error={err} required />
      <Button type="submit" size="lg" fullWidth loading={s.busy}>{magic ? 'Email me a link' : 'Send reset link'}</Button>
      <a href={backHref} className="aui-backlink"><G.ArrowLeft size={16} />Back to sign in</a>
    </form>
  );
}
export const MagicLinkForm = (p: React.ComponentProps<typeof ForgotPasswordForm>) => <ForgotPasswordForm magic {...p} />;
export function ResetPasswordForm({ onSubmit }: { onSubmit: Submit<{ password: string }> }) {
  const [p, setP] = useState(''); const [c, setC] = useState(''); const [touched, setTouched] = useState(false);
  const s = useSubmit(onSubmit);
  return (
    <form className="aui-authform" noValidate onSubmit={(e) => { e.preventDefault(); setTouched(true); if (p.length >= 12 && p === c) s.run({ password: p }); }}>
      <h1 className="aui-authform__title">Choose a new password</h1>
      {s.err && <Alert tone="danger" live="assertive">{s.err}</Alert>}
      <PasswordField label="New password" newPassword showRequirements value={p} onChange={(e) => setP(e.target.value)} error={touched && p.length < 12 ? 'Use at least 12 characters' : undefined} />
      <PasswordField label="Confirm password" newPassword value={c} onChange={(e) => setC(e.target.value)} error={touched && p !== c ? "Passwords don't match" : undefined} />
      <Button type="submit" size="lg" fullWidth loading={s.busy}>Update password</Button>
    </form>
  );
}
/** One-time code verification with a resend countdown; auto-submits when complete. */
export function OtpVerification({ destination, onVerify, onResend, length = 6, resendAfter = 30, title = 'Enter the code' }: { destination: string; onVerify: (code: string) => Promise<boolean | string>; onResend: () => Promise<void> | void; length?: number; resendAfter?: number; title?: ReactNode }) {
  const [code, setCode] = useState(''); const [left, setLeft] = useState(resendAfter); const [err, setErr] = useState<string>(); const [busy, setBusy] = useState(false);
  const announce = useAnnounce();
  useEffect(() => { if (left <= 0) return; const t = setTimeout(() => setLeft(left - 1), 1000); return () => clearTimeout(t); }, [left]);
  const verify = async (c: string) => { setBusy(true); setErr(undefined); const r = await onVerify(c); setBusy(false); if (r !== true) { setErr(typeof r === 'string' ? r : "That code didn't work. Check it and try again."); setCode(''); } };
  return (
    <form className="aui-authform" onSubmit={(e) => { e.preventDefault(); if (code.length === length) verify(code); }}>
      <h1 className="aui-authform__title">{title}</h1>
      <p className="aui-muted">We sent a {length}-digit code to <strong>{destination}</strong>.</p>
      <OtpInput length={length} value={code} onValueChange={setCode} onComplete={verify} invalid={!!err} disabled={busy} />
      {err && <p className="aui-field__error" role="alert"><G.ErrorCircle size={14} />{err}</p>}
      <Button type="submit" size="lg" fullWidth loading={busy} disabled={code.length < length}>Verify</Button>
      <p className="aui-authform__alt" aria-live="polite">{left > 0 ? <>You can request a new code in <span className="aui-num">{left}</span> s</> : <button type="button" className="aui-linkbtn" onClick={async () => { await onResend(); setLeft(resendAfter); announce('A new code was sent'); }}>Send a new code</button>}</p>
    </form>
  );
}
export const TwoFactorForm = (p: React.ComponentProps<typeof OtpVerification>) => <OtpVerification title="Two-step verification" {...p} />;
/** Passkey prompt: checks WebAuthn support and shows a fallback path when unavailable. */
export function PasskeyPrompt({ onUsePasskey, onFallback }: { onUsePasskey: () => Promise<void>; onFallback: () => void }) {
  const [supported, setSupported] = useState<boolean | null>(null); const [busy, setBusy] = useState(false); const [err, setErr] = useState<string>();
  useEffect(() => { setSupported(typeof window !== 'undefined' && 'PublicKeyCredential' in window); }, []);
  return (
    <div className="aui-passkey">
      <span className="aui-passkey__toy" aria-hidden="true"><G.Lock size={30} /></span>
      <p className="aui-authform__title">Sign in with a passkey</p>
      <p className="aui-muted">{supported === false ? "This browser doesn't support passkeys." : 'Use your fingerprint, face, or device PIN.'}</p>
      {err && <p className="aui-field__error" role="alert"><G.ErrorCircle size={14} />{err}</p>}
      {supported !== false && <Button size="lg" fullWidth loading={busy} onClick={async () => { setBusy(true); setErr(undefined); try { await onUsePasskey(); } catch { setErr('Passkey sign-in was cancelled or failed.'); } setBusy(false); }}>Use passkey</Button>}
      <Button variant="ghost" tone="neutral" fullWidth onClick={onFallback}>Use password instead</Button>
    </div>
  );
}
/** Account menu: avatar button opening a menu headed by name/email (menu button pattern). */
export function UserMenu({ name, email, avatar, items, label = 'Account' }: { name: string; email?: string; avatar?: string; items: MenuItem[]; label?: string }) {
  return <DropdownMenu label={label} placement="bottom-end" minWidth={240} items={[{ type: 'label', label: <span className="aui-usermenu__head"><strong>{name}</strong>{email && <span>{email}</span>}</span> }, { type: 'separator' }, ...items]}
    trigger={<button type="button" className="aui-usermenu__btn"><Avatar name={name} src={avatar} size="sm" decorative /><span className="aui-vh">{label}: {name}</span><G.ChevronDown size={14} /></button>} />;
}
export const AccountMenu = UserMenu; export const ProfileMenu = UserMenu;
export function OrganizationSwitcher({ orgs, current, onSwitch, onCreate }: { orgs: { id: string; name: string; plan?: string }[]; current: string; onSwitch: (id: string) => void; onCreate?: () => void }) {
  const cur = orgs.find((o) => o.id === current);
  return <DropdownMenu label="Switch organization" minWidth={260} items={[...orgs.map((o) => ({ type: 'radio' as const, group: 'org', value: o.id, checked: o.id === current, label: <span>{o.name}{o.plan && <span className="aui-muted"> · {o.plan}</span>}</span>, textValue: o.name, onSelect: () => onSwitch(o.id) })), ...(onCreate ? [{ type: 'separator' as const }, { label: 'Create organization', icon: <G.Plus />, onSelect: onCreate }] : [])]}
    trigger={<button type="button" className="aui-orgswitch"><Avatar name={cur?.name ?? '?'} size="xs" shape="square" decorative /><span>{cur?.name}</span><G.ChevronDown size={14} /></button>} />;
}
export function ProfileHeader({ name, handle, avatar, cover, meta, actions }: { name: string; handle?: string; avatar?: string; cover?: ReactNode; meta?: ReactNode; actions?: ReactNode }) {
  return <header className="aui-profilehead"><div className="aui-profilehead__cover">{cover}</div><div className="aui-profilehead__row"><Avatar name={name} src={avatar} size={96} /><div className="aui-profilehead__id"><h1>{name}</h1>{handle && <p className="aui-muted">{handle}</p>}</div><div className="aui-profilehead__actions">{actions}</div></div>{meta && <div className="aui-profilehead__meta">{meta}</div>}</header>;
}
export interface Session { id: string; device: string; location?: string; lastActive: string; current?: boolean }
export function SessionList({ sessions, onRevoke, onRevokeOthers }: { sessions: Session[]; onRevoke: (id: string) => void; onRevokeOthers?: () => void }) {
  return (
    <section className="aui-sessions" aria-label="Active sessions">
      <ul className="aui-list" data-variant="divided">{sessions.map((s) => <li key={s.id} className="aui-list__item"><div className="aui-list__row"><span className="aui-list__main"><span className="aui-list__title">{s.device}{s.current && <ActiveSessionBadge />}</span><span className="aui-list__desc">{[s.location, s.lastActive].filter(Boolean).join(' · ')}</span></span>{!s.current && <Button size="sm" variant="outline" tone="danger" onClick={() => onRevoke(s.id)}>Sign out<span className="aui-vh"> {s.device}</span></Button>}</div></li>)}</ul>
      {onRevokeOthers && sessions.length > 1 && <Button variant="ghost" tone="danger" onClick={onRevokeOthers}>Sign out of all other sessions</Button>}
    </section>
  );
}
export const DeviceList = SessionList;
export const ActiveSessionBadge = () => <Badge tone="success" size="sm" dot>This device</Badge>;
/** Checklist with real completion state and progress; each item links to where it is done. */
export function OnboardingChecklist({ title = 'Get set up', items, onDismiss }: { title?: ReactNode; items: { id: string; label: ReactNode; description?: ReactNode; done: boolean; action?: ReactNode }[]; onDismiss?: () => void }) {
  const done = items.filter((i) => i.done).length;
  return (
    <Card className="aui-checklist">
      <Card.Header title={title} subtitle={`${done} of ${items.length} complete`} action={onDismiss && <IconButton label="Dismiss checklist" icon={<G.Close />} size="sm" onClick={onDismiss} />} />
      <ProgressBar label="Setup progress" value={done} max={items.length} showValue={false} size="sm" />
      <ol className="aui-checklist__items">{items.map((i) => <li key={i.id} data-done={i.done || undefined}><span className="aui-checklist__mark" aria-hidden="true">{i.done && <G.Check size={14} />}</span><div><p className="aui-checklist__label">{i.label}<span className="aui-vh">{i.done ? ' (done)' : ' (to do)'}</span></p>{i.description && !i.done && <p className="aui-muted">{i.description}</p>}</div>{!i.done && i.action}</li>)}</ol>
    </Card>
  );
}
export const WelcomeChecklist = OnboardingChecklist; export const ProgressOnboarding = OnboardingChecklist;
/**
 * Multi-step wizard: stepper + one panel at a time; Next validates the current step (validate returns an
 * error string to block); focus moves to the step heading on change.
 */
export function SetupWizard({ steps, onFinish, finishLabel = 'Finish' }: { steps: { title: string; description?: ReactNode; content: ReactNode; validate?: () => string | null | undefined }[]; onFinish: () => Promise<void> | void; finishLabel?: string }) {
  const [i, setI] = useState(0); const [err, setErr] = useState<string | null>(null); const [busy, setBusy] = useState(false);
  const head = useRef<HTMLHeadingElement>(null);
  const first = useRef(true);
  useEffect(() => { if (first.current) { first.current = false; return; } head.current?.focus(); }, [i]);
  const next = async () => { const e = steps[i].validate?.(); if (e) { setErr(e); return; } setErr(null); if (i < steps.length - 1) setI(i + 1); else { setBusy(true); await onFinish(); setBusy(false); } };
  return (
    <div className="aui-wizard">
      <Stepper current={i} steps={steps.map((s) => ({ label: s.title }))} onStepSelect={(k) => k < i && setI(k)} />
      <section className="aui-wizard__panel" aria-labelledby="aui-wiz-h">
        <h2 id="aui-wiz-h" ref={head} tabIndex={-1} className="aui-wizard__title">{steps[i].title}</h2>
        {steps[i].description && <p className="aui-muted">{steps[i].description}</p>}
        {err && <Alert tone="danger" live="assertive">{err}</Alert>}
        <div className="aui-wizard__content">{steps[i].content}</div>
      </section>
      <div className="aui-formactions" data-align="between"><Button variant="ghost" tone="neutral" disabled={i === 0} onClick={() => { setErr(null); setI(i - 1); }}>Back</Button><Button loading={busy} onClick={next}>{i === steps.length - 1 ? finishLabel : 'Continue'}</Button></div>
    </div>
  );
}
export const OnboardingFlow = SetupWizard; export const PreferenceWizard = SetupWizard;
export const RoleSelector = ({ roles, ...p }: { roles: { value: string; label: string; description: string }[]; value?: string; defaultValue?: string; onValueChange?: (v: string) => void }) => <RadioCardGroup legend="Role" columns={1} options={roles} {...p} />;
/** Invite dialog: multiple emails as tokens, role, optional note; validates every address. */
export function InviteMemberDialog({ open, onOpenChange, roles, onInvite }: { open: boolean; onOpenChange: (o: boolean) => void; roles: SelectOption[]; onInvite: (v: { emails: string[]; role: string; note: string }) => Promise<void> }) {
  const [emails, setEmails] = useState<string[]>([]); const [role, setRole] = useState<string | null>(roles[0]?.value ?? null); const [note, setNote] = useState(''); const [err, setErr] = useState<string>(); const [busy, setBusy] = useState(false);
  const bad = emails.filter((e) => !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e));
  return (
    <Dialog open={open} onOpenChange={onOpenChange} title="Invite people" description="They'll get an email with a link to join." size="md"
      footer={<><Button variant="ghost" tone="neutral" onClick={() => onOpenChange(false)}>Cancel</Button><Button loading={busy} onClick={async () => { if (!emails.length) return setErr('Add at least one email address'); if (bad.length) return setErr(`Fix ${bad.length} invalid address${bad.length > 1 ? 'es' : ''}: ${bad.join(', ')}`); setBusy(true); await onInvite({ emails, role: role!, note }); setBusy(false); setEmails([]); setNote(''); onOpenChange(false); }}>Send {emails.length > 1 ? `${emails.length} invites` : 'invite'}</Button></>}>
      <div className="aui-stack">
        <MultiSelect label="Email addresses" options={[]} value={emails} onValueChange={(v) => { setEmails(v); setErr(undefined); }} allowCreate placeholder="name@example.com, then Enter" error={err} hint="Press Enter after each address" />
        <Select label="Role" options={roles} value={role} onValueChange={setRole} />
        <Textarea label="Personal note" optional value={note} onChange={(e) => setNote(e.target.value)} rows={3} />
      </div>
    </Dialog>
  );
}
/** Explains why a permission is needed before the browser prompt; Allow triggers the real request. */
export function PermissionRequest({ title, reason, icon, onAllow, onDeny, state }: { title: ReactNode; reason: ReactNode; icon?: IconSource; onAllow: () => void; onDeny: () => void; state?: 'prompt' | 'granted' | 'denied' }) {
  return (
    <Card className="aui-permission">
      <Card.Header icon={icon} title={title} subtitle={state === 'denied' ? 'Blocked — change this in your browser settings' : state === 'granted' ? 'Allowed' : undefined} />
      <p className="aui-muted">{reason}</p>
      {state !== 'granted' && state !== 'denied' && <Card.Footer align="end"><Button variant="ghost" tone="neutral" onClick={onDeny}>Not now</Button><Button onClick={onAllow}>Allow</Button></Card.Footer>}
    </Card>
  );
}

// ═══ Social, messaging, support ═══════════════════════════════════════════
export interface CommentData { id: string; author: string; avatar?: string; time: string; body: ReactNode; likes?: number; liked?: boolean; replies?: CommentData[] }
export function Comment({ c, onReply, onLike, depth = 0 }: { c: CommentData; onReply?: (id: string, text: string) => void; onLike?: (id: string) => void; depth?: number }) {
  const [replying, setReplying] = useState(false);
  return (
    <article className="aui-comment" aria-label={`Comment by ${c.author}`} style={{ ['--depth' as any]: depth }}>
      <Avatar name={c.author} src={c.avatar} size="sm" decorative />
      <div className="aui-comment__main">
        <p className="aui-comment__head"><strong>{c.author}</strong><span className="aui-muted">{c.time}</span></p>
        <div className="aui-comment__body">{c.body}</div>
        <div className="aui-comment__actions">
          {onLike && <LikeButton count={c.likes ?? 0} liked={c.liked} onToggle={() => onLike(c.id)} label={`Like comment by ${c.author}`} />}
          {onReply && depth < 3 && <button type="button" className="aui-linkbtn" aria-expanded={replying} onClick={() => setReplying(!replying)}>Reply</button>}
        </div>
        {replying && onReply && <ReplyComposer autoFocus placeholder={`Reply to ${c.author}`} onSubmit={(t) => { onReply(c.id, t); setReplying(false); }} onCancel={() => setReplying(false)} />}
        {c.replies?.length ? <div className="aui-comment__replies">{c.replies.map((r) => <Comment key={r.id} c={r} onReply={onReply} onLike={onLike} depth={depth + 1} />)}</div> : null}
      </div>
    </article>
  );
}
export const CommentThread = ({ comments, onReply, onLike, onPost, label = 'Comments' }: { comments: CommentData[]; onReply?: (id: string, t: string) => void; onLike?: (id: string) => void; onPost?: (t: string) => void; label?: string }) => <section className="aui-thread" aria-label={label}>{onPost && <ReplyComposer onSubmit={onPost} placeholder="Add a comment" />}{comments.map((c) => <Comment key={c.id} c={c} onReply={onReply} onLike={onLike} />)}</section>;
/** Composer: Ctrl/⌘+Enter submits; empty submissions are blocked; Escape cancels when cancellable. */
export function ReplyComposer({ onSubmit, onCancel, placeholder = 'Write a reply', autoFocus, submitLabel = 'Post' }: { onSubmit: (t: string) => void; onCancel?: () => void; placeholder?: string; autoFocus?: boolean; submitLabel?: string }) {
  const [t, setT] = useState('');
  return (
    <form className="aui-replycomposer" onSubmit={(e) => { e.preventDefault(); if (t.trim()) { onSubmit(t.trim()); setT(''); } }}>
      <Textarea label={placeholder} hideLabel placeholder={placeholder} autoGrow rows={2} value={t} autoFocus={autoFocus} onChange={(e) => setT(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); (e.currentTarget.form as HTMLFormElement).requestSubmit(); } if (e.key === 'Escape' && onCancel) onCancel(); }} />
      <div className="aui-replycomposer__actions"><span className="aui-muted aui-replycomposer__hint">Ctrl + Enter to post</span>{onCancel && <Button size="sm" variant="ghost" tone="neutral" onClick={onCancel}>Cancel</Button>}<Button size="sm" type="submit" disabled={!t.trim()}>{submitLabel}</Button></div>
    </form>
  );
}
export function LikeButton({ count, liked, defaultLiked, onToggle, label = 'Like' }: { count: number; liked?: boolean; defaultLiked?: boolean; onToggle?: (l: boolean) => void; label?: string }) {
  const [l, setL] = useControllable(liked, defaultLiked ?? false, onToggle);
  return <ToggleButton pressed={l} onPressedChange={setL} size="xs" variant="ghost" tone={l ? 'danger' : 'neutral'} aria-label={`${label}, ${count} like${count === 1 ? '' : 's'}`} className="aui-like" icon={<svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" fill={l ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" /></svg>}><span className="aui-num" aria-hidden="true">{count}</span></ToggleButton>;
}
/** Reactions: each is a toggle with its count; label names the reaction, not just the emoji. */
export function ReactionBar({ reactions, onToggle, onAdd }: { reactions: { emoji: string; name: string; count: number; mine?: boolean }[]; onToggle: (name: string) => void; onAdd?: ReactNode }) {
  return <div className="aui-reactions" role="group" aria-label="Reactions">{reactions.map((r) => <button key={r.name} type="button" className="aui-reaction" aria-pressed={!!r.mine} aria-label={`${r.name}, ${r.count} reaction${r.count === 1 ? '' : 's'}${r.mine ? ', including yours' : ''}`} onClick={() => onToggle(r.name)}><span aria-hidden="true">{r.emoji}</span><span className="aui-num" aria-hidden="true">{r.count}</span></button>)}{onAdd}</div>;
}
const EMOJI: Record<string, [string, string][]> = { Smileys: [['😀', 'grinning'], ['😂', 'joy'], ['🙂', 'smile'], ['😍', 'heart eyes'], ['🤔', 'thinking'], ['😮', 'surprised'], ['😢', 'sad'], ['😡', 'angry']], Gestures: [['👍', 'thumbs up'], ['👎', 'thumbs down'], ['👏', 'clap'], ['🙌', 'raised hands'], ['🙏', 'thanks'], ['💪', 'strong'], ['👀', 'eyes'], ['🤝', 'handshake']], Symbols: [['❤️', 'heart'], ['🔥', 'fire'], ['✨', 'sparkles'], ['🎉', 'party'], ['✅', 'check'], ['❓', 'question'], ['💡', 'idea'], ['🚀', 'rocket']] };
/** Emoji picker: searchable grid (listbox semantics, 2-D arrow keys), grouped, names as labels. */
export function EmojiPicker({ onPick, label = 'Add reaction' }: { onPick: (emoji: string, name: string) => void; label?: string }) {
  const [q, setQ] = useState(''); const [a, setA] = useState(0); const cols = 8;
  const list = Object.entries(EMOJI).flatMap(([g, es]) => es.map(([e, n]) => ({ e, n, g }))).filter((x) => !q || x.n.includes(q.toLowerCase()));
  const id = useId();
  return (
    <Popover label={label} placement="top-start" trigger={<IconButton className="aui-emoji__trigger" label={label} icon={<span aria-hidden="true"><span className="aui-emoji__face">☺︎</span><span className="aui-emoji__glyph"><G.Smile /></span></span>} size="xs" variant="ghost" />}>
      {(close) => <div className="aui-emoji">
        <TextField label="Search emoji" hideLabel placeholder="Search" size="sm" value={q} onChange={(e) => { setQ(e.target.value); setA(0); }} role="combobox" aria-controls={id} aria-activedescendant={list[a] ? `${id}-${a}` : undefined} aria-expanded="true"
          onKeyDown={(e) => { const d = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: cols, ArrowUp: -cols }[inlineKey(e) as 'ArrowRight']; if (d) { e.preventDefault(); setA(Math.max(0, Math.min(list.length - 1, a + d))); } if (e.key === 'Enter' && list[a]) { e.preventDefault(); onPick(list[a].e, list[a].n); close(); } }} />
        <div id={id} role="listbox" aria-label="Emoji" className="aui-emoji__grid" style={{ ['--cols' as any]: cols }}>{list.map((x, i) => <div key={x.n} id={`${id}-${i}`} role="option" aria-selected={i === a} aria-label={x.n} className="aui-emoji__cell" onPointerMove={() => setA(i)} onClick={() => { onPick(x.e, x.n); close(); }}>{x.e}</div>)}{!list.length && <p className="aui-muted">No emoji found</p>}</div>
      </div>}
    </Popover>
  );
}
export const ReactionPicker = EmojiPicker;
export function FollowButton({ following, onToggle, name }: { following: boolean; onToggle: () => void; name: string }) {
  const [hover, setHover] = useState(false);
  return <Button variant={following ? 'outline' : 'solid'} tone={following && hover ? 'danger' : following ? 'neutral' : 'brand'} size="sm" aria-pressed={following} aria-label={`Follow ${name}`} onPointerEnter={() => setHover(true)} onPointerLeave={() => setHover(false)} onClick={onToggle}>{following ? (hover ? 'Unfollow' : 'Following') : 'Follow'}</Button>;
}
export function SharePanel({ url, title }: { url: string; title: string }) {
  const e = encodeURIComponent;
  return <div className="aui-share"><TextField label="Link" value={url} readOnly onFocus={(ev) => ev.target.select()} trailingAction={<CopyButton value={url} size="sm" />} /><div className="aui-share__links"><Button size="sm" variant="outline" tone="neutral" href={`mailto:?subject=${e(title)}&body=${e(url)}`}>Email</Button></div></div>;
}
export const SocialShareButtons = SharePanel;
export interface ChatMessage { id: string; author: string; mine?: boolean; time: string; text: ReactNode; status?: 'sending' | 'sent' | 'read' | 'failed'; avatar?: string }
export function MessageBubble({ m, showAuthor = true }: { m: ChatMessage; showAuthor?: boolean }) {
  return (
    <div className="aui-msg" data-mine={m.mine || undefined} data-status={m.status}>
      {!m.mine && showAuthor && <Avatar name={m.author} src={m.avatar} size="xs" decorative />}
      <div className="aui-msg__col">
        {!m.mine && showAuthor && <p className="aui-msg__author">{m.author}</p>}
        <div className="aui-msg__bubble">{m.text}</div>
        <p className="aui-msg__meta"><time>{m.time}</time>{m.mine && m.status && <ReadReceipt status={m.status} />}</p>
      </div>
    </div>
  );
}
export const ReadReceipt = ({ status }: { status: NonNullable<ChatMessage['status']> }) => <span className="aui-receipt" data-status={status}>{status === 'read' ? <><G.Check size={12} /><G.Check size={12} /></> : status === 'sent' ? <G.Check size={12} /> : status === 'failed' ? <G.ErrorCircle size={12} /> : <G.Clock size={12} />}<span>{{ sending: 'Sending', sent: 'Sent', read: 'Read', failed: 'Not sent' }[status]}</span></span>;
export const MessageGroup = ({ messages }: { messages: ChatMessage[] }) => <div className="aui-msggroup">{messages.map((m, i) => <MessageBubble key={m.id} m={m} showAuthor={i === 0 || messages[i - 1].author !== m.author} />)}</div>;
/** Typing indicator: text for screen readers; dots animate gently, static under reduced motion. */
export const TypingIndicator = ({ names }: { names: string[] }) => names.length ? <p className="aui-typing" role="status"><span className="aui-typing__dots" aria-hidden="true"><span /><span /><span /></span><span className="aui-typing__icon" aria-hidden="true"><G.Pencil size={18} /></span>{names.length === 1 ? `${names[0]} is typing` : `${names.length} people are typing`}</p> : null;
/** Chat composer: Enter sends, Shift+Enter newline; attachments slot; send disabled when empty. */
export function ChatComposer({ onSend, placeholder = 'Message', attachments, onAttach, disabled }: { onSend: (t: string) => void; placeholder?: string; attachments?: ReactNode; onAttach?: () => void; disabled?: boolean }) {
  const [t, setT] = useState('');
  const send = () => { if (t.trim()) { onSend(t.trim()); setT(''); } };
  return (
    <form className="aui-chatcomposer" onSubmit={(e) => { e.preventDefault(); send(); }}>
      {attachments && <div className="aui-chatcomposer__att">{attachments}</div>}
      <div className="aui-chatcomposer__row">
        {onAttach && <IconButton label="Attach file" icon={<G.Plus />} onClick={onAttach} />}
        <Textarea label={placeholder} hideLabel placeholder={placeholder} autoGrow maxRows={6} rows={1} value={t} disabled={disabled} onChange={(e) => setT(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send(); } }} />
        <IconButton type="submit" label="Send message" icon={<G.ArrowUp />} variant="solid" tone="brand" shape="round" disabled={!t.trim() || disabled} />
      </div>
    </form>
  );
}
export function ChatWindow({ title, status, messages, onSend, typing = [], actions }: { title: ReactNode; status?: ReactNode; messages: ChatMessage[]; onSend: (t: string) => void; typing?: string[]; actions?: ReactNode }) {
  const log = useRef<HTMLDivElement>(null);
  const [stick, setStick] = useState(true);
  useEffect(() => { if (stick) log.current?.scrollTo({ top: log.current.scrollHeight }); }, [messages.length, stick]);
  return (
    <section className="aui-chat" aria-label={typeof title === 'string' ? title : 'Chat'}>
      <header className="aui-chat__head"><div><p className="aui-chat__title">{title}</p>{status && <p className="aui-muted">{status}</p>}</div>{actions}</header>
      <div ref={log} className="aui-chat__log" role="log" aria-live="polite" aria-relevant="additions" tabIndex={0} onScroll={(e) => { const el = e.currentTarget; setStick(el.scrollHeight - el.scrollTop - el.clientHeight < 40); }}><MessageGroup messages={messages} /><TypingIndicator names={typing} /></div>
      <ChatComposer onSend={onSend} />
    </section>
  );
}
export const ConversationHeader = ({ title, status, actions }: { title: ReactNode; status?: ReactNode; actions?: ReactNode }) => <header className="aui-chat__head"><div><p className="aui-chat__title">{title}</p>{status && <p className="aui-muted">{status}</p>}</div>{actions}</header>;
export const ChatHeader = ConversationHeader;
export const AttachmentTray = ({ files, onRemove }: { files: { id: string; name: string; size?: string }[]; onRemove: (id: string) => void }) => <ul className="aui-attachments" aria-label="Attachments">{files.map((f) => <li key={f.id}><span className="aui-chip" data-removable=""><span className="aui-attachments__name">{f.name}</span>{f.size && <span className="aui-muted">{f.size}</span>}<button type="button" className="aui-chip__remove" aria-label={`Remove ${f.name}`} onClick={() => onRemove(f.id)}><G.Close size={12} /></button></span></li>)}</ul>;
export const AttachmentChips = AttachmentTray;
/** Poll: vote with radios, then show results with counts and percentages in text. */
export function PollCard({ question, options, voted, onVote, closesIn }: { question: ReactNode; options: { id: string; label: string; votes: number }[]; voted?: string | null; onVote: (id: string) => void; closesIn?: string }) {
  const [pick, setPick] = useState<string>(); const total = options.reduce((a, o) => a + o.votes, 0);
  return (
    <Card className="aui-poll"><Card.Header title={question} subtitle={`${total} vote${total === 1 ? '' : 's'}${closesIn ? ` · closes in ${closesIn}` : ''}`} />
      {voted ? <ul className="aui-poll__results">{options.map((o) => { const p = total ? Math.round((o.votes / total) * 100) : 0; return <li key={o.id} data-mine={o.id === voted || undefined}><span className="aui-poll__bar" style={{ width: `${p}%` }} aria-hidden="true" /><span className="aui-poll__label">{o.label}{o.id === voted && <> <G.Check size={14} /><span className="aui-vh">(your vote)</span></>}</span><span className="aui-num">{p}% · {o.votes}</span></li>; })}</ul>
        : <form onSubmit={(e) => { e.preventDefault(); if (pick) onVote(pick); }}><RadioCardGroup legend="Options" hideLegend columns={1} options={options.map((o) => ({ value: o.id, label: o.label }))} value={pick} onValueChange={setPick} /><Button type="submit" disabled={!pick} style={{ marginTop: 12 }}>Vote</Button></form>}
    </Card>
  );
}
export const PollResults = PollCard;
/** Ranked list; the current user's row is marked in text and style; ties share a rank. */
export function Leaderboard({ rows, label = 'Leaderboard', unit = 'pts', currentId }: { rows: { id: string; name: string; score: number; avatar?: string; change?: number }[]; label?: string; unit?: string; currentId?: string }) {
  const sorted = [...rows].sort((a, b) => b.score - a.score); let rank = 0, prev = Infinity;
  return (
    <ol className="aui-leaderboard" aria-label={label}>{sorted.map((r, i) => { if (r.score !== prev) rank = i + 1; prev = r.score; return (
      <li key={r.id} data-me={r.id === currentId || undefined} data-top={rank <= 3 ? rank : undefined}>
        <span className="aui-leaderboard__rank aui-num" aria-label={`Rank ${rank}`}>{rank}</span><Avatar name={r.name} src={r.avatar} size="sm" decorative /><span className="aui-leaderboard__name">{r.name}{r.id === currentId && <span className="aui-muted"> (you)</span>}</span>
        {r.change !== undefined && r.change !== 0 && <span className="aui-delta" data-good={String(r.change > 0)}>{r.change > 0 ? <G.ArrowUp size={12} /> : <G.ArrowDown size={12} />}<span className="aui-vh">{r.change > 0 ? 'up' : 'down'}</span>{Math.abs(r.change)}</span>}
        <span className="aui-leaderboard__score aui-num">{r.score.toLocaleString()} <span className="aui-muted">{unit}</span></span>
      </li>); })}</ol>
  );
}
export const FundraisingLeaderboard = Leaderboard;
export const ReputationBadge = ({ level, points }: { level: string; points: number }) => <Badge tone="accent" variant="soft"><G.Star size={12} filled />{level}<span className="aui-muted aui-num"> · {points.toLocaleString()}</span></Badge>;
export const RankBadge = ({ rank, tier }: { rank: number; tier?: string }) => <Badge tone={rank === 1 ? 'warning' : rank <= 3 ? 'info' : 'neutral'} variant="solid">#{rank}{tier && ` ${tier}`}</Badge>;
export function ContactSupportForm({ topics, onSubmit }: { topics: SelectOption[]; onSubmit: (v: { topic: string; email: string; message: string }) => Promise<void> }) {
  const [v, setV] = useState({ topic: '', email: '', message: '' }); const [touched, setTouched] = useState(false); const [done, setDone] = useState(false); const [busy, setBusy] = useState(false);
  if (done) return <Alert tone="success" title="Message sent" live="polite">We'll reply to {v.email} within one business day.</Alert>;
  return (
    <form className="aui-stack" noValidate onSubmit={async (e) => { e.preventDefault(); setTouched(true); if (!v.topic || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email) || v.message.trim().length < 10) return; setBusy(true); await onSubmit(v); setBusy(false); setDone(true); }}>
      <Select label="Topic" options={topics} value={v.topic || null} onValueChange={(t) => setV({ ...v, topic: t })} error={touched && !v.topic ? 'Choose a topic' : undefined} required />
      <EmailField label="Your email" value={v.email} onChange={(e) => setV({ ...v, email: e.target.value })} error={touched && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email) ? 'Enter an email address like name@example.com' : undefined} required />
      <Textarea label="How can we help?" value={v.message} onChange={(e) => setV({ ...v, message: e.target.value })} showCount maxLength={2000} error={touched && v.message.trim().length < 10 ? 'Tell us a bit more (at least 10 characters)' : undefined} required />
      <Button type="submit" loading={busy}>Send message</Button>
    </form>
  );
}
export function HelpCenterSearch({ articles, onOpen }: { articles: { id: string; title: string; snippet?: string }[]; onOpen: (id: string) => void }) {
  const [q, setQ] = useState('');
  const res = q ? articles.filter((a) => (a.title + ' ' + (a.snippet ?? '')).toLowerCase().includes(q.toLowerCase())).slice(0, 6) : [];
  return <div className="aui-helpsearch" role="search"><TextField label="Search help articles" hideLabel leadingIcon={<G.Search />} placeholder="Search help articles" type="search" value={q} onChange={(e) => setQ(e.target.value)} clearable />{q && <><p className="aui-vh" role="status">{res.length} articles found</p><ul className="aui-list" data-variant="cards">{res.map((a) => <li key={a.id} className="aui-list__item"><button type="button" className="aui-list__row" onClick={() => onOpen(a.id)}><span className="aui-list__main"><span className="aui-list__title">{a.title}</span>{a.snippet && <span className="aui-list__desc">{a.snippet}</span>}</span></button></li>)}{!res.length && <li className="aui-muted">No articles match “{q}”. Try fewer words.</li>}</ul></>}</div>;
}

// ═══ AI product & agent interfaces ════════════════════════════════════════
export interface AISource { id: string; title: string; url?: string; snippet?: string }
export interface AIMessageData { id: string; role: 'user' | 'assistant' | 'system'; content: string; sources?: AISource[]; status?: 'streaming' | 'done' | 'stopped' | 'error'; error?: string; tools?: ToolCall[] }
/**
 * Streaming text: renders the text it is given (from a real stream) with a quiet caret while `streaming`.
 * Screen readers get the final text once, when streaming ends — not every token.
 */
export function StreamingText({ text, streaming, markdown = true, doneMessage = 'Response complete' }: { text: string; streaming?: boolean; markdown?: boolean; doneMessage?: string }) {
  const announce = useAnnounce();
  const was = useRef(streaming);
  useEffect(() => { if (was.current && !streaming) announce(doneMessage); was.current = streaming; }, [streaming, announce, doneMessage]);
  return <div className="aui-stream" aria-busy={streaming || undefined}>{markdown ? <MarkdownRenderer source={text} /> : <p>{text}</p>}{streaming && <span className="aui-stream__caret" aria-hidden="true" />}</div>;
}
export const ThinkingIndicator = ({ label = 'Thinking', elapsed }: { label?: string; elapsed?: number }) => <p className="aui-thinking" role="status"><span className="aui-typing__dots" aria-hidden="true"><span /><span /><span /></span><span className="aui-typing__icon" aria-hidden="true"><G.Cog size={18} /></span>{label}{elapsed !== undefined && <span className="aui-muted aui-num"> · {Math.round(elapsed)} s</span>}</p>;
export interface ToolCall { id: string; name: string; args?: unknown; status: 'queued' | 'running' | 'succeeded' | 'failed' | 'awaiting-approval'; output?: unknown; durationMs?: number; error?: string }
/** Tool call: name, status in words, duration, collapsible arguments/output. Status only advances on real events. */
export function ToolCallCard({ call }: { call: ToolCall }) {
  const [open, setOpen] = useState(false); const id = useId();
  const st: Record<ToolCall['status'], [string, StatusKind]> = { queued: ['Queued', 'draft'], running: ['Running', 'pending'], succeeded: ['Done', 'success'], failed: ['Failed', 'error'], 'awaiting-approval': ['Needs approval', 'warning'] };
  return (
    <div className="aui-toolcall" data-status={call.status}>
      <button type="button" className="aui-toolcall__head" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
        <span className="aui-toolcall__icon" aria-hidden="true">{call.status === 'running' ? <G.Spinner size={14} /> : call.status === 'succeeded' ? <G.Check size={14} /> : call.status === 'failed' ? <G.Close size={14} /> : <G.Clock size={14} />}</span>
        <code className="aui-toolcall__name">{call.name}</code><StatusBadge status={st[call.status][1]} size="sm">{st[call.status][0]}</StatusBadge>
        {call.durationMs !== undefined && <span className="aui-muted aui-num aui-toolcall__dur">{(call.durationMs / 1000).toFixed(1)} s</span>}<G.ChevronDown size={14} className="aui-expcard__chev" />
      </button>
      <div id={id} className="aui-collapse" data-open={open || undefined}><div><div className="aui-toolcall__body">
        {call.args !== undefined && <><p className="aui-label">Input</p><JsonViewer value={call.args} defaultDepth={2} /></>}
        {call.error && <Alert tone="danger">{call.error}</Alert>}
        {call.output !== undefined && <><p className="aui-label">Output</p>{typeof call.output === 'string' ? <CodeBlock code={call.output} copy={false} /> : <JsonViewer value={call.output} defaultDepth={1} />}</>}
      </div></div></div>
    </div>
  );
}
export type AgentState = 'idle' | 'thinking' | 'acting' | 'waiting' | 'done' | 'error' | 'stopped';
export const AgentStatus = ({ state, detail }: { state: AgentState; detail?: ReactNode }) => {
  const m: Record<AgentState, [string, StatusKind]> = { idle: ['Ready', 'inactive'], thinking: ['Thinking', 'pending'], acting: ['Working', 'pending'], waiting: ['Waiting for you', 'warning'], done: ['Finished', 'success'], error: ['Stopped with an error', 'error'], stopped: ['Stopped', 'inactive'] };
  return <span className="aui-agentstatus" role="status"><StatusBadge status={m[state][1]}>{m[state][0]}</StatusBadge>{detail && <span className="aui-muted">{detail}</span>}</span>;
};
/** Approval gate: what will happen, where, the risk, and Approve/Deny (deny can include a reason). */
export function ApprovalRequestCard({ action, detail, risk = 'medium', onApprove, onDeny, decided }: { action: ReactNode; detail?: ReactNode; risk?: 'low' | 'medium' | 'high'; onApprove: () => void; onDeny: (reason?: string) => void; decided?: 'approved' | 'denied' }) {
  const [reason, setReason] = useState(''); const [asking, setAsking] = useState(false);
  return (
    <Card className="aui-approval" tone={decided ? undefined : risk === 'high' ? 'danger' : 'warning'} role="group" aria-label="Approval required">
      <Card.Header title={action} subtitle={<>Risk: <strong>{risk}</strong>{decided && <> · {decided === 'approved' ? 'Approved' : 'Denied'}</>}</>} icon={<G.Alert />} />
      {detail && <div className="aui-approval__detail">{detail}</div>}
      {!decided && (asking ? <div className="aui-stack"><TextField label="Reason (optional)" value={reason} onChange={(e) => setReason(e.target.value)} /><div className="aui-cluster"><Button variant="ghost" tone="neutral" onClick={() => setAsking(false)}>Back</Button><Button tone="danger" onClick={() => onDeny(reason || undefined)}>Deny</Button></div></div>
        : <Card.Footer align="end"><Button variant="outline" tone="neutral" onClick={() => setAsking(true)}>Deny…</Button><Button tone={risk === 'high' ? 'danger' : 'brand'} onClick={onApprove}>Approve</Button></Card.Footer>)}
    </Card>
  );
}
export const ConfirmationStep = ApprovalRequestCard; export const HumanReviewPanel = ApprovalRequestCard;
export const AgentHandoffCard = ({ from, to, reason }: { from: string; to: string; reason?: ReactNode }) => <div className="aui-handoff" role="status"><span><strong>{from}</strong> handed off to <strong>{to}</strong></span>{reason && <span className="aui-muted">{reason}</span>}</div>;
/** Inline numbered citation; opens a popover with the source title, snippet and link. */
export function SourceCitation({ n, source }: { n: number; source: AISource }) {
  return <Popover label={`Source ${n}`} placement="top-start" width={320} trigger={<button type="button" className="aui-cite" aria-label={`Source ${n}: ${source.title}`}>{n}</button>}><div className="aui-stack" style={{ ['--gap' as any]: 'var(--aui-s-2)' }}><p className="aui-chart__title">{source.title}</p>{source.snippet && <p className="aui-muted">{source.snippet}</p>}{source.url && <a href={source.url} target="_blank" rel="noreferrer">Open source<span className="aui-vh"> (opens in a new tab)</span></a>}</div></Popover>;
}
export const SourcesPanel = ({ sources }: { sources: AISource[] }) => <ol className="aui-sources" aria-label="Sources">{sources.map((s, i) => <li key={s.id}><span className="aui-cite" aria-hidden="true">{i + 1}</span><span>{s.url ? <a href={s.url} target="_blank" rel="noreferrer">{s.title}</a> : s.title}{s.snippet && <span className="aui-muted">{s.snippet}</span>}</span></li>)}</ol>;
export const ReferenceCard = SourcesPanel;
export function FeedbackOnAnswer({ onFeedback }: { onFeedback: (v: { rating: 'up' | 'down'; reason?: string }) => void }) {
  const [r, setR] = useState<'up' | 'down' | null>(null); const [sent, setSent] = useState(false); const [why, setWhy] = useState('');
  if (sent) return <span className="aui-muted aui-feedback-sent" role="status">Thanks for the feedback</span>;
  return (
    <span className="aui-feedback">
      <IconButton label="Good response" size="xs" icon={<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true"><path d="M7 11v9H4v-9h3Zm0 0 4-8a2 2 0 0 1 3 2l-1 5h6a2 2 0 0 1 2 2l-2 7a2 2 0 0 1-2 1H7" /></svg>} aria-pressed={r === 'up'} onClick={() => { setR('up'); onFeedback({ rating: 'up' }); setSent(true); }} />
      <IconButton label="Bad response" size="xs" icon={<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true" style={{ rotate: '180deg' }}><path d="M7 11v9H4v-9h3Zm0 0 4-8a2 2 0 0 1 3 2l-1 5h6a2 2 0 0 1 2 2l-2 7a2 2 0 0 1-2 1H7" /></svg>} aria-pressed={r === 'down'} onClick={() => setR('down')} />
      {r === 'down' && <form className="aui-feedback__form" onSubmit={(e) => { e.preventDefault(); onFeedback({ rating: 'down', reason: why }); setSent(true); }}><TextField label="What went wrong?" size="sm" value={why} onChange={(e) => setWhy(e.target.value)} autoFocus /><Button size="sm" type="submit">Send</Button></form>}
    </span>
  );
}
export const RegenerateButton = (p: ButtonProps) => <Button size="xs" variant="ghost" tone="neutral" {...p}>{p.children ?? 'Regenerate'}</Button>;
export const StopGenerationButton = (p: ButtonProps) => <Button size="sm" variant="outline" tone="neutral" icon={<span className="aui-stopsq" aria-hidden="true" />} {...p}>{p.children ?? 'Stop'}</Button>;
export const NewConversationButton = (p: ButtonProps) => <Button variant="outline" tone="neutral" icon={<G.Plus />} fullWidth {...p}>{p.children ?? 'New chat'}</Button>;
export function AIMessageActions({ text, onRegenerate, onFeedback }: { text: string; onRegenerate?: () => void; onFeedback?: (v: { rating: 'up' | 'down'; reason?: string }) => void }) {
  return <div className="aui-aiactions" role="group" aria-label="Message actions"><CopyButton value={text} size="xs" iconOnly label="Copy response" />{onRegenerate && <RegenerateButton onClick={onRegenerate} />}{onFeedback && <FeedbackOnAnswer onFeedback={onFeedback} />}</div>;
}
/** One message: user bubble or assistant prose (markdown), tool calls, citations, error and actions. */
export function AIMessage({ m, onRegenerate, onFeedback, assistantName = 'Assistant' }: { m: AIMessageData; onRegenerate?: () => void; onFeedback?: (v: { rating: 'up' | 'down'; reason?: string }) => void; assistantName?: string }) {
  return (
    <article className="aui-aimsg" data-role={m.role} aria-label={m.role === 'user' ? 'You said' : `${assistantName} said`}>
      {m.role === 'assistant' && m.tools?.length ? <div className="aui-aimsg__tools">{m.tools.map((t) => <ToolCallCard key={t.id} call={t} />)}</div> : null}
      <div className="aui-aimsg__content">{m.role === 'user' ? <p>{m.content}</p> : <StreamingText text={m.content} streaming={m.status === 'streaming'} />}</div>
      {m.status === 'stopped' && <p className="aui-muted aui-aimsg__note">Stopped</p>}
      {m.status === 'error' && <Alert tone="danger" actions={onRegenerate && <Button size="sm" variant="outline" tone="neutral" onClick={onRegenerate}>Retry</Button>}>{m.error ?? 'The response failed.'}</Alert>}
      {m.sources?.length ? <div className="aui-aimsg__sources"><span className="aui-label">Sources</span>{m.sources.map((s, i) => <SourceCitation key={s.id} n={i + 1} source={s} />)}</div> : null}
      {m.role === 'assistant' && m.status !== 'streaming' && <AIMessageActions text={m.content} onRegenerate={onRegenerate} onFeedback={onFeedback} />}
    </article>
  );
}
export const AIConversation = ({ messages, ...p }: { messages: AIMessageData[]; onRegenerate?: (id: string) => void; onFeedback?: (id: string, v: { rating: 'up' | 'down'; reason?: string }) => void; thinking?: boolean; assistantName?: string }) => (
  <div className="aui-aiconv" role="log" aria-label="Conversation" aria-live="off">{messages.map((m) => <AIMessage key={m.id} m={m} assistantName={p.assistantName} onRegenerate={p.onRegenerate ? () => p.onRegenerate!(m.id) : undefined} onFeedback={p.onFeedback ? (v) => p.onFeedback!(m.id, v) : undefined} />)}{p.thinking && <ThinkingIndicator />}</div>
);
/**
 * Prompt composer: auto-growing textarea, Enter sends (Shift+Enter newline, IME-safe), attachments,
 * tool slots (model/mode pickers), and a send button that becomes Stop while generating.
 */
export function PromptComposer({ onSend, onStop, generating, placeholder = 'Ask anything', tools, attachments, onAttach, maxLength = 8000, disabled }: { onSend: (t: string) => void; onStop?: () => void; generating?: boolean; placeholder?: string; tools?: ReactNode; attachments?: ReactNode; onAttach?: () => void; maxLength?: number; disabled?: boolean }) {
  const [t, setT] = useState('');
  const send = () => { if (t.trim() && !generating) { onSend(t.trim()); setT(''); } };
  return (
    <form className="aui-prompt" onSubmit={(e) => { e.preventDefault(); send(); }} data-generating={generating || undefined}>
      {attachments && <div className="aui-prompt__att">{attachments}</div>}
      <Textarea label={placeholder} hideLabel placeholder={placeholder} autoGrow maxRows={10} rows={2} value={t} maxLength={maxLength} disabled={disabled} className="aui-prompt__input" onChange={(e) => setT(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send(); } }} />
      <div className="aui-prompt__bar">
        {onAttach && <IconButton label="Add files" icon={<G.Plus />} size="sm" onClick={onAttach} />}
        <div className="aui-prompt__tools">{tools}</div>
        {t.length > maxLength * 0.9 && <span className="aui-muted aui-num aui-prompt__count">{t.length} / {maxLength}</span>}
        {generating ? <StopGenerationButton onClick={onStop} /> : <IconButton type="submit" label="Send" icon={<G.ArrowUp />} variant="solid" tone="brand" shape="round" disabled={!t.trim() || disabled} />}
      </div>
    </form>
  );
}
export const PromptTextarea = PromptComposer;
export const PromptSuggestions = ({ suggestions, onPick }: { suggestions: { title: string; prompt: string; icon?: IconSource }[]; onPick: (p: string) => void }) => <ul className="aui-suggestions" aria-label="Suggested prompts">{suggestions.map((s) => <li key={s.title}><button type="button" className="aui-suggestion" onClick={() => onPick(s.prompt)}>{renderIcon(s.icon, { size: 18 })}<span><strong>{s.title}</strong><span className="aui-muted">{s.prompt}</span></span></button></li>)}</ul>;
export const ModelSelector = ({ models, value, onValueChange }: { models: SelectOption[]; value: string; onValueChange: (v: string) => void }) => <Select label="Model" hideLabel options={models} value={value} onValueChange={onValueChange} size="sm" />;
export const ModeSelector = ({ modes, value, onValueChange }: { modes: Option[]; value: string; onValueChange: (v: string) => void }) => <SegmentedControl label="Mode" options={modes} value={value} onValueChange={onValueChange} size="sm" />;
export const ReasoningLevelSelector = ({ value, onValueChange }: { value: string; onValueChange: (v: string) => void }) => <SegmentedControl label="Reasoning effort" size="sm" value={value} onValueChange={onValueChange} options={[{ value: 'low', label: 'Low' }, { value: 'medium', label: 'Medium' }, { value: 'high', label: 'High' }]} />;
export const FileContextCard = ({ name, kind, size, onRemove }: { name: string; kind: string; size?: string; onRemove?: () => void }) => <div className="aui-filectx"><span className="aui-file__thumb" aria-hidden="true">{kind.slice(0, 4).toUpperCase()}</span><span className="aui-filectx__body"><span className="aui-file__name">{name}</span><span className="aui-muted">{[kind, size].filter(Boolean).join(' · ')}</span></span>{onRemove && <button type="button" className="aui-input__clear" aria-label={`Remove ${name}`} onClick={onRemove}><G.Close size={14} /></button>}</div>;
export const ImageContextCard = FileContextCard;
export const GenerationProgress = ({ steps }: { steps: { label: string; status: 'done' | 'current' | 'upcoming' }[] }) => <ol className="aui-genprogress" aria-label="Progress">{steps.map((s) => <li key={s.label} data-status={s.status}>{s.status === 'done' ? <G.Check size={14} /> : s.status === 'current' ? <G.Spinner size={14} /> : <span className="aui-dot" aria-hidden="true" />}<span>{s.label}<span className="aui-vh"> ({s.status === 'done' ? 'done' : s.status === 'current' ? 'in progress' : 'not started'})</span></span></li>)}</ol>;
/** Token/credit usage meter with exact numbers and remaining amount. */
export const TokenUsage = ({ used, limit, label = 'Tokens used this month' }: { used: number; limit: number; label?: string }) => <ProgressBar label={label} value={used} max={limit} valueText={`${used.toLocaleString()} / ${limit.toLocaleString()}`} tone={used / limit > 0.9 ? 'danger' : used / limit > 0.75 ? 'warning' : 'brand'} />;
export const CreditBalance = ({ credits, onTopUp }: { credits: number; onTopUp?: () => void }) => <div className="aui-credits"><span className="aui-stat__label">Credits</span><span className="aui-stat__value aui-num">{credits.toLocaleString()}</span>{onTopUp && <Button size="sm" variant="outline" tone="neutral" onClick={onTopUp}>Add credits</Button>}</div>;
export const RateLimitNotice = ({ resetAt }: { resetAt: Date }) => <Alert tone="warning" title="You've reached the usage limit" live="polite">You can send more messages after <time dateTime={resetAt.toISOString()}>{resetAt.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</time>.</Alert>;
export const ArtifactPreview = ({ title, kind, preview, onOpen }: { title: string; kind: string; preview?: ReactNode; onOpen: () => void }) => <Card className="aui-artifactprev" interactive pad="sm"><div className="aui-artifactprev__thumb">{preview}</div><div><p className="aui-card__title">{title}</p><p className="aui-muted">{kind}</p></div><button type="button" className="aui-card__link" onClick={onOpen} style={{ all: 'unset', position: 'absolute', inset: 0, cursor: 'pointer' }} aria-label={`Open ${title}`} /></Card>;
/** Conversation history grouped by recency, with search; the current chat is marked aria-current. */
export function ChatHistorySidebar({ chats, current, onSelect, onNew }: { chats: { id: string; title: string; date: Date }[]; current?: string; onSelect: (id: string) => void; onNew?: () => void }) {
  const [q, setQ] = useState('');
  const groups = useMemo(() => { const now = Date.now(), d = 864e5; const g: [string, typeof chats][] = [['Today', []], ['Previous 7 days', []], ['Older', []]]; chats.filter((c) => c.title.toLowerCase().includes(q.toLowerCase())).forEach((c) => { const age = now - +c.date; (age < d ? g[0] : age < 7 * d ? g[1] : g[2])[1].push(c); }); return g.filter(([, l]) => l.length); }, [chats, q]);
  return (
    <nav className="aui-chathistory" aria-label="Chat history">
      {onNew && <NewConversationButton onClick={onNew} />}
      <TextField label="Search chats" hideLabel placeholder="Search chats" size="sm" leadingIcon={<G.Search />} value={q} onChange={(e) => setQ(e.target.value)} />
      {groups.map(([g, l]) => <div key={g}><p className="aui-sidebar__glabel">{g}</p><ul className="aui-chathistory__list">{l.map((c) => <li key={c.id}><button type="button" className="aui-chathistory__item" aria-current={c.id === current ? 'page' : undefined} onClick={() => onSelect(c.id)}>{c.title}</button></li>)}</ul></div>)}
      {!groups.length && <p className="aui-muted">No chats match “{q}”</p>}
    </nav>
  );
}
export const ConversationSearch = ChatHistorySidebar;
/** Mic toggle that requests real microphone access and reports the real permission state. */
export function VoiceInput({ onStream, label = 'Voice input' }: { onStream?: (s: MediaStream | null) => void; label?: string }) {
  const [st, setSt] = useState<'off' | 'requesting' | 'on' | 'denied' | 'unsupported'>('off');
  const stream = useRef<MediaStream | null>(null);
  useEffect(() => () => stream.current?.getTracks().forEach((t) => t.stop()), []);
  const toggle = async () => {
    if (st === 'on') { stream.current?.getTracks().forEach((t) => t.stop()); stream.current = null; onStream?.(null); setSt('off'); return; }
    if (!navigator.mediaDevices?.getUserMedia) { setSt('unsupported'); return; }
    setSt('requesting');
    try { stream.current = await navigator.mediaDevices.getUserMedia({ audio: true }); onStream?.(stream.current); setSt('on'); } catch { setSt('denied'); }
  };
  return <span className="aui-voice"><IconButton className="aui-voice__key" label={st === 'on' ? 'Stop voice input' : label} aria-pressed={st === 'on'} variant={st === 'on' ? 'solid' : 'ghost'} tone={st === 'on' ? 'danger' : 'neutral'} shape="round" loading={st === 'requesting'} icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3" /></svg>} onClick={toggle} />{(st === 'denied' || st === 'unsupported' || st === 'on') && <span className="aui-statusline" role="status" data-tone={st === 'on' ? 'danger' : 'warning'}>{st === 'on' ? <><span className="aui-dot" data-pulse="" aria-hidden="true" />Listening</> : st === 'denied' ? 'Microphone blocked' : 'Not supported in this browser'}</span>}</span>;
}
/** Chat workspace layout: history sidebar, conversation, composer pinned to the bottom. */
export const AIChatShell = ({ sidebar, header, children, composer }: { sidebar?: ReactNode; header?: ReactNode; children: ReactNode; composer: ReactNode }) => <div className="aui-aishell" data-has-side={sidebar ? '' : undefined}>{sidebar && <aside className="aui-aishell__side">{sidebar}</aside>}<div className="aui-aishell__main">{header}<div className="aui-aishell__scroll" tabIndex={-1}><div className="aui-aishell__inner">{children}</div></div><div className="aui-aishell__composer"><div className="aui-aishell__inner">{composer}</div></div></div></div>;

// ═══ Developer tools ══════════════════════════════════════════════════════
/** Secret value: masked by default, reveal toggle (aria-pressed), copy; never logged by the component. */
export function SecretField({ label, value, hint }: { label: string; value: string; hint?: ReactNode }) {
  const [shown, setShown] = useState(false);
  return <TextField label={label} hint={hint} readOnly value={shown ? value : value.slice(0, 4) + '•'.repeat(Math.max(8, value.length - 8)) + value.slice(-4)} className="aui-secret" inputClassName="aui-num" trailingAction={<span className="aui-secret__actions"><button type="button" className="aui-input__toggle" aria-pressed={shown} aria-label={`Show ${label}`} onClick={() => setShown(!shown)}>{shown ? <G.EyeOff size={16} /> : <G.Eye size={16} />}</button><CopyButton value={value} iconOnly label={`Copy ${label}`} size="xs" /></span>} />;
}
export const ApiKeyField = SecretField; export const ApiKeyReveal = SecretField;
/** Create-key dialog: name + scopes → shows the new key exactly once with a copy button and a warning. */
export function ApiKeyCreateDialog({ open, onOpenChange, scopes, onCreate }: { open: boolean; onOpenChange: (o: boolean) => void; scopes: Option[]; onCreate: (v: { name: string; scopes: string[] }) => Promise<string> }) {
  const [name, setName] = useState(''); const [sel, setSel] = useState<string[]>([scopes[0]?.value ?? '']); const [key, setKey] = useState<string | null>(null); const [busy, setBusy] = useState(false); const [touched, setTouched] = useState(false);
  const close = (o: boolean) => { onOpenChange(o); if (!o) { setKey(null); setName(''); setTouched(false); } };
  return (
    <Dialog open={open} onOpenChange={close} title={key ? 'Copy your new key' : 'Create API key'} size="md" dismissible={!busy}
      footer={key ? <Button onClick={() => close(false)}>Done</Button> : <><Button variant="ghost" tone="neutral" onClick={() => close(false)}>Cancel</Button><Button loading={busy} onClick={async () => { setTouched(true); if (!name.trim() || !sel.length) return; setBusy(true); setKey(await onCreate({ name, scopes: sel })); setBusy(false); }}>Create key</Button></>}>
      {key ? <div className="aui-stack"><Alert tone="warning">This is the only time the full key is shown. Store it somewhere safe.</Alert><SecretField label={name} value={key} /></div>
        : <div className="aui-stack"><TextField label="Key name" placeholder="e.g. Production server" value={name} onChange={(e) => setName(e.target.value)} error={touched && !name.trim() ? 'Name the key so you can recognise it later' : undefined} /><div className="aui-choicelist">{scopes.map((s) => <Checkbox key={s.value} label={s.label} description={s.description} checked={sel.includes(s.value)} onCheckedChange={(c) => setSel(c ? [...sel, s.value] : sel.filter((x) => x !== s.value))} />)}</div></div>}
    </Dialog>
  );
}
export const EndpointMethodBadge = ({ method }: { method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE' | string }) => <span className="aui-method" data-method={method}>{method}</span>;
export const EndpointCard = ({ method, path, description, href }: { method: string; path: string; description?: ReactNode; href?: string }) => <Card pad="sm" interactive={!!href} className="aui-endpoint"><div className="aui-endpoint__row"><EndpointMethodBadge method={method} /><code className="aui-endpoint__path">{href ? <Card.Link href={href}>{path}</Card.Link> : path}</code></div>{description && <p className="aui-muted">{description}</p>}</Card>;
export const HttpMethodSelector = ({ value, onValueChange }: { value: string; onValueChange: (v: string) => void }) => <Select label="Method" hideLabel size="sm" value={value} onValueChange={onValueChange} options={['GET', 'POST', 'PUT', 'PATCH', 'DELETE'].map((m) => ({ value: m, label: <EndpointMethodBadge method={m} />, textValue: m }))} />;
export const EnvironmentBadge = ({ env }: { env: 'production' | 'staging' | 'development' | 'preview' | string }) => <Badge tone={env === 'production' ? 'danger' : env === 'staging' ? 'warning' : env === 'preview' ? 'info' : 'neutral'} dot>{env}</Badge>;
export const EnvironmentSelector = ({ envs, value, onValueChange }: { envs: string[]; value: string; onValueChange: (v: string) => void }) => <Select label="Environment" hideLabel size="sm" value={value} onValueChange={onValueChange} options={envs.map((e) => ({ value: e, label: <EnvironmentBadge env={e} />, textValue: e }))} />;
export type LogLevel = 'debug' | 'info' | 'warn' | 'error';
export interface LogEntry { id: string; time: string; level: LogLevel; message: string; source?: string }
export const LogLine = ({ e }: { e: LogEntry }) => <div className="aui-logline" data-level={e.level}><span className="aui-logline__time">{e.time}</span><span className="aui-logline__lvl">{e.level.toUpperCase()}</span>{e.source && <span className="aui-logline__src">{e.source}</span>}<span className="aui-logline__msg">{e.message}</span></div>;
/** Log viewer: level filter, text filter, follow-tail that pauses when you scroll up, copy visible lines. */
export function LogViewer({ entries, height = 320, label = 'Logs' }: { entries: LogEntry[]; height?: number; label?: string }) {
  const [levels, setLevels] = useState<LogLevel[]>(['info', 'warn', 'error']); const [q, setQ] = useState(''); const [follow, setFollow] = useState(true);
  const box = useRef<HTMLDivElement>(null);
  const shown = entries.filter((e) => levels.includes(e.level) && (!q || e.message.toLowerCase().includes(q.toLowerCase())));
  useEffect(() => { if (follow) box.current?.scrollTo({ top: box.current.scrollHeight }); }, [shown.length, follow]);
  return (
    <section className="aui-logviewer" aria-label={label}>
      <div className="aui-logviewer__bar"><LogFilter levels={levels} onLevels={setLevels} /><TextField label="Filter logs" hideLabel size="sm" placeholder="Filter" value={q} onChange={(e) => setQ(e.target.value)} leadingIcon={<G.Search />} /><span className="aui-muted aui-num" role="status">{shown.length} lines</span>{!follow && <Button size="xs" variant="soft" onClick={() => setFollow(true)}>Follow</Button>}<CopyButton value={() => shown.map((e) => `${e.time} ${e.level.toUpperCase()} ${e.message}`).join('\n')} size="xs" label="Copy" /></div>
      <div ref={box} className="aui-logviewer__lines" style={{ height }} tabIndex={0} role="log" aria-live="off" onScroll={(e) => { const el = e.currentTarget; const atEnd = el.scrollHeight - el.scrollTop - el.clientHeight < 8; if (atEnd !== follow) setFollow(atEnd); }}>{shown.map((e) => <LogLine key={e.id} e={e} />)}</div>
    </section>
  );
}
export const LogFilter = ({ levels, onLevels }: { levels: LogLevel[]; onLevels: (l: LogLevel[]) => void }) => <div role="group" aria-label="Log levels" className="aui-loglevels">{(['debug', 'info', 'warn', 'error'] as LogLevel[]).map((l) => <button key={l} type="button" className="aui-chip" data-interactive="" data-level={l} aria-pressed={levels.includes(l)} data-selected={levels.includes(l) || undefined} onClick={() => onLevels(levels.includes(l) ? levels.filter((x) => x !== l) : [...levels, l])}>{l}</button>)}</div>;
export const TerminalPanel = ({ lines, title = 'Terminal', height = 240 }: { lines: string[]; title?: string; height?: number }) => <figure className="aui-terminal"><figcaption className="aui-code__bar"><span>{title}</span><CopyButton value={lines.join('\n')} size="xs" /></figcaption><pre className="aui-terminal__out" style={{ height }} tabIndex={0} role="log" aria-label={title}>{lines.map((l, i) => <div key={i} data-prompt={l.startsWith('$') || undefined}>{l}</div>)}</pre></figure>;
/** Trace waterfall: spans as bars on a shared time axis; durations and offsets in text. */
export function TraceViewer({ spans, label = 'Trace' }: { spans: { id: string; name: string; start: number; duration: number; depth?: number; status?: 'ok' | 'error' }[]; label?: string }) {
  const end = Math.max(...spans.map((s) => s.start + s.duration));
  return <div className="aui-trace" role="table" aria-label={label}><div role="row" className="aui-trace__head"><span role="columnheader">Span</span><span role="columnheader">Timeline (total {end.toFixed(0)} ms)</span><span role="columnheader">Duration</span></div>{spans.map((s) => <div key={s.id} role="row" className="aui-trace__row" data-status={s.status}><span role="cell" className="aui-trace__name" style={{ paddingLeft: `${(s.depth ?? 0) * 14}px` }}>{s.name}</span><span role="cell" className="aui-trace__lane"><span className="aui-trace__bar" style={{ left: `${(s.start / end) * 100}%`, width: `${Math.max(0.5, (s.duration / end) * 100)}%` }} /></span><span role="cell" className="aui-trace__dur aui-num">{s.duration.toFixed(0)} ms{s.status === 'error' ? ', error' : ''}</span></div>)}</div>;
}
export type BuildState = 'queued' | 'building' | 'ready' | 'failed' | 'canceled';
export const BuildStatus = ({ state, duration }: { state: BuildState; duration?: string }) => { const m: Record<BuildState, StatusKind> = { queued: 'draft', building: 'pending', ready: 'success', failed: 'error', canceled: 'inactive' }; return <StatusBadge status={m[state]}>{state[0].toUpperCase() + state.slice(1)}{duration && ` · ${duration}`}</StatusBadge>; };
export function DeploymentCard({ env, commit, message, author, state, time, url, actions }: { env: string; commit: string; message: string; author: string; state: BuildState; time: string; url?: string; actions?: MenuItem[] }) {
  return <Card className="aui-deploy" pad="sm"><div className="aui-deploy__row"><EnvironmentBadge env={env} /><BuildStatus state={state} /><span className="aui-muted aui-deploy__time">{time}</span>{actions && <DropdownMenu label="Deployment actions" placement="bottom-end" items={actions} trigger={<IconButton label="Deployment actions" icon={<G.More />} size="sm" />} />}</div><p className="aui-deploy__msg">{message}</p><p className="aui-muted aui-deploy__meta"><code>{commit.slice(0, 7)}</code> · {author}{url && <> · <a href={url}>Visit</a></>}</p></Card>;
}
/** Feature flag: switch + environment + rollout; changing production asks for confirmation. */
export function FeatureFlagSwitch({ name, description, env, enabled, rollout, onChange }: { name: string; description?: string; env: string; enabled: boolean; rollout?: number; onChange: (on: boolean) => void }) {
  const [confirm, setConfirm] = useState<boolean | null>(null);
  return (
    <div className="aui-flag">
      <div className="aui-flag__main"><p className="aui-flag__name"><code>{name}</code> <EnvironmentBadge env={env} /></p>{description && <p className="aui-muted">{description}</p>}{rollout !== undefined && enabled && <p className="aui-muted aui-num">Rolled out to {rollout}%</p>}</div>
      <label className="aui-switch" data-size="md"><span className="aui-vh">{name} enabled</span><span className="aui-switch__track"><input type="checkbox" role="switch" checked={enabled} onChange={(e) => (env === 'production' ? setConfirm(e.target.checked) : onChange(e.target.checked))} /><span className="aui-switch__thumb" aria-hidden="true" /></span></label>
      <Dialog open={confirm !== null} onOpenChange={(o) => !o && setConfirm(null)} title={`${confirm ? 'Enable' : 'Disable'} ${name} in production?`} description="This affects live traffic immediately." size="sm" role="alertdialog"
        footer={<><Button variant="ghost" tone="neutral" data-cancel="" onClick={() => setConfirm(null)}>Cancel</Button><Button tone="danger" onClick={() => { onChange(!!confirm); setConfirm(null); }}>{confirm ? 'Enable' : 'Disable'}</Button></>} />
    </div>
  );
}
export type Health = 'operational' | 'degraded' | 'outage' | 'maintenance';
/** Service health grid: status in words per service with 30-day uptime bars (each bar has a title). */
export function ServiceHealthGrid({ services }: { services: { name: string; status: Health; uptime: number; history?: Health[] }[] }) {
  const t: Record<Health, StatusKind> = { operational: 'success', degraded: 'warning', outage: 'error', maintenance: 'info' };
  return <ul className="aui-health">{services.map((s) => <li key={s.name}><div className="aui-health__top"><span className="aui-health__name">{s.name}</span><StatusBadge status={t[s.status]}>{s.status[0].toUpperCase() + s.status.slice(1)}</StatusBadge></div>{s.history && <div className="aui-health__bars" role="img" aria-label={`${s.name}: ${s.uptime}% uptime over ${s.history.length} days`}>{s.history.map((h, i) => <span key={i} data-h={h} title={`Day ${i + 1}: ${h}`} />)}</div>}<p className="aui-muted aui-num">{s.uptime.toFixed(2)}% uptime</p></li>)}</ul>;
}
export const StatusPage = ServiceHealthGrid;

// ═══ Industry compositions ════════════════════════════════════════════════
/** Quiz question: single choice, explicit Check, feedback in text with explanation; locks after checking. */
export interface QuizLabels { counter: (n: number, total: number) => string; check: string; correct: string; wrong: string; correctAnswer: string; yourAnswer: string }
const QUIZ_EN: QuizLabels = { counter: (n, t) => `Question ${n} of ${t}`, check: 'Check answer', correct: 'Correct', wrong: 'Not quite', correctAnswer: 'Correct answer', yourAnswer: 'Your answer' };
export function QuizQuestion({ question, options, correct, explanation, onAnswer, n, total, labels }: { question: ReactNode; options: Option[]; correct: string; explanation?: ReactNode; onAnswer?: (ok: boolean) => void; n?: number; total?: number; /** Replaces the built-in English text. */ labels?: Partial<QuizLabels> }) {
  const t = { ...QUIZ_EN, ...labels };
  const [v, setV] = useState<string>(); const [checked, setChecked] = useState(false); const ok = v === correct;
  const cue = useCue();
  return (
    <Card className="aui-quiz" data-result={checked ? (ok ? 'correct' : 'wrong') : undefined}>
      {n && total && <p className="aui-label">{t.counter(n, total)}</p>}
      <RadioCardGroup legend={question} columns={1} options={options.map((o) => ({ ...o, meta: checked && o.value === correct ? <Badge tone="success" size="sm">{t.correctAnswer}</Badge> : checked && o.value === v ? <Badge tone="danger" size="sm">{t.yourAnswer}</Badge> : undefined, disabled: checked }))} value={v} onValueChange={setV} />
      {checked ? <Alert tone={ok ? 'success' : 'danger'} title={ok ? t.correct : t.wrong} live="polite">{explanation}</Alert> : <Button disabled={!v} onClick={(e) => { setChecked(true); cue(ok ? 'success' : 'error', e); onAnswer?.(ok); }}>{t.check}</Button>}
    </Card>
  );
}
export const QuizCard = QuizQuestion;
type LessonStatus = 'done' | 'current' | 'locked' | 'todo';
const LESSON_EN: Record<LessonStatus, string> = { done: 'completed', current: 'in progress', locked: 'locked', todo: 'not started' };
/** `labels` replaces the screen-reader status words (English by default); `formatNumber` the lesson numbers (e.g. Bangla digits). */
export const LessonList = ({ lessons, labels, formatNumber = String }: { lessons: { id: string; title: string; duration: string; status: LessonStatus; href?: string }[]; labels?: Partial<Record<LessonStatus, string>>; formatNumber?: (n: number) => string }) => <ol className="aui-lessons">{lessons.map((l, i) => <li key={l.id} data-status={l.status}><span className="aui-lessons__n aui-num" aria-hidden="true">{l.status === 'done' ? <G.Check size={14} /> : formatNumber(i + 1)}</span>{l.href && l.status !== 'locked' ? <a href={l.href} aria-current={l.status === 'current' ? 'step' : undefined}>{l.title}</a> : <span>{l.title}</span>}<span className="aui-vh"> ({{ ...LESSON_EN, ...labels }[l.status]})</span><span className="aui-muted aui-num">{l.duration}</span></li>)}</ol>;
export const GradeBadge = ({ grade, pass = true }: { grade: string; pass?: boolean }) => <Badge tone={pass ? 'success' : 'danger'} variant="solid" size="md">{grade}<span className="aui-vh">{pass ? ' (pass)' : ' (fail)'}</span></Badge>;
/** Vitals: each reading with unit, reference range, and in/out-of-range status in words. */
export function VitalsPanel({ vitals }: { vitals: { label: string; value: number; unit: string; range: [number, number]; time?: string }[] }) {
  return <dl className="aui-vitals">{vitals.map((v) => { const out = v.value < v.range[0] ? 'low' : v.value > v.range[1] ? 'high' : null; return <div key={v.label} data-out={out ?? undefined}><dt>{v.label}</dt><dd><span className="aui-vitals__value aui-num">{v.value}</span> <span className="aui-muted">{v.unit}</span></dd><dd className="aui-vitals__range"><span className="aui-num">Normal {v.range[0]}–{v.range[1]}</span>{out && <Badge tone="warning" size="sm">{out === 'low' ? 'Below range' : 'Above range'}</Badge>}</dd>{v.time && <dd className="aui-muted aui-vitals__time">{v.time}</dd>}</div>; })}</dl>;
}
/** Lab result: value vs. reference range on a scale, with flag in text. */
export function LabResultCard({ test, value, unit, range, date }: { test: string; value: number; unit: string; range: [number, number]; date: string }) {
  const lo = range[0] - (range[1] - range[0]) * 0.5, hi = range[1] + (range[1] - range[0]) * 0.5; const p = Math.max(0, Math.min(1, (value - lo) / (hi - lo)));
  const flag = value < range[0] ? 'Low' : value > range[1] ? 'High' : 'In range';
  return <Card className="aui-lab"><Card.Header title={test} subtitle={date} action={<Badge tone={flag === 'In range' ? 'success' : 'warning'}>{flag}</Badge>} /><p className="aui-lab__value"><span className="aui-num">{value}</span> <span className="aui-muted">{unit}</span></p><div className="aui-lab__scale" aria-hidden="true" style={{ ['--a' as any]: (range[0] - lo) / (hi - lo), ['--b' as any]: (range[1] - lo) / (hi - lo), ['--p' as any]: p }}><span className="aui-lab__ref" /><span className="aui-lab__mark" /></div><p className="aui-muted aui-num">Reference range {range[0]}–{range[1]} {unit}</p></Card>;
}
export const MedicationList = ({ meds }: { meds: { name: string; dose: string; schedule: string; refillBy?: string }[] }) => <ul className="aui-list" data-variant="cards">{meds.map((m) => <li key={m.name} className="aui-list__item"><div className="aui-list__row"><span className="aui-list__main"><span className="aui-list__title">{m.name} <span className="aui-muted">{m.dose}</span></span><span className="aui-list__desc">{m.schedule}</span></span>{m.refillBy && <span className="aui-list__meta">Refill by {m.refillBy}</span>}</div></li>)}</ul>;
export const CarePlanCard = OnboardingChecklist;
export interface Txn { id: string; merchant: string; category?: string; date: string; amount: number; pending?: boolean; currency?: string }
/** Transaction row: amount sign spelled out for assistive tech; pending marked in text. */
export const TransactionRow = ({ t }: { t: Txn }) => <li className="aui-txn"><Avatar name={t.merchant} size="sm" shape="square" decorative /><span className="aui-txn__main"><span className="aui-txn__merchant">{t.merchant}{t.pending && <Badge size="sm" tone="neutral">Pending</Badge>}</span><span className="aui-muted">{[t.category, t.date].filter(Boolean).join(' · ')}</span></span><span className="aui-txn__amount aui-num" data-sign={t.amount >= 0 ? 'in' : 'out'}><span className="aui-vh">{t.amount >= 0 ? 'Received ' : 'Spent '}</span>{t.amount >= 0 ? '+' : '−'}{new Intl.NumberFormat(undefined, { style: 'currency', currency: t.currency ?? 'USD' }).format(Math.abs(t.amount))}</span></li>;
export const TransactionList = ({ txns, label = 'Transactions' }: { txns: Txn[]; label?: string }) => <ul className="aui-txns" aria-label={label}>{txns.map((t) => <TransactionRow key={t.id} t={t} />)}</ul>;
export function BudgetCard({ category, spent, budget, currency = 'USD' }: { category: string; spent: number; budget: number; currency?: string }) {
  const f = (v: number) => new Intl.NumberFormat(undefined, { style: 'currency', currency, maximumFractionDigits: 0 }).format(v); const over = spent > budget;
  return <Card pad="sm" className="aui-budget"><div className="aui-goal__top"><strong>{category}</strong><span className="aui-num">{f(spent)} of {f(budget)}</span></div><ProgressBar label={`${category} budget`} hideLabel value={Math.min(spent, budget)} max={budget} showValue={false} tone={over ? 'danger' : spent / budget > 0.85 ? 'warning' : 'success'} size="sm" /><p className={cx('aui-num', over ? 'aui-budget__over' : 'aui-muted')}>{over ? `${f(spent - budget)} over budget` : `${f(budget - spent)} left`}</p></Card>;
}
export const FraudWarning = ({ merchant, amount, onConfirm, onReport }: { merchant: string; amount: string; onConfirm: () => void; onReport: () => void }) => <Alert tone="danger" title="Did you make this purchase?" variant="page" actions={<><Button tone="danger" onClick={onReport}>No, report it</Button><Button variant="outline" tone="neutral" onClick={onConfirm}>Yes, it was me</Button></>}>{amount} at {merchant} looked unusual. We've paused the card until you confirm.</Alert>;
/** Transfer form with a review step before submitting (amounts restated in words). */
export function TransferForm({ accounts, payees, onSubmit, currency = 'USD' }: { accounts: SelectOption[]; payees: SelectOption[]; onSubmit: (v: { from: string; to: string; amount: number; memo: string }) => Promise<void>; currency?: string }) {
  const [v, setV] = useState({ from: accounts[0]?.value ?? '', to: '', amount: '', memo: '' }); const [review, setReview] = useState(false); const [busy, setBusy] = useState(false); const [touched, setTouched] = useState(false);
  const amt = parseFloat(v.amount); const valid = v.from && v.to && amt > 0;
  const f = (n: number) => new Intl.NumberFormat(undefined, { style: 'currency', currency }).format(n);
  if (review) return <div className="aui-stack"><h3>Review transfer</h3><dl className="aui-kv"><div><dt>From</dt><dd>{accounts.find((a) => a.value === v.from)?.textValue ?? v.from}</dd></div><div><dt>To</dt><dd>{payees.find((a) => a.value === v.to)?.textValue ?? v.to}</dd></div><div><dt>Amount</dt><dd className="aui-num"><strong>{f(amt)}</strong></dd></div>{v.memo && <div><dt>Memo</dt><dd>{v.memo}</dd></div>}</dl><div className="aui-formactions" data-align="between"><Button variant="ghost" tone="neutral" onClick={() => setReview(false)}>Edit</Button><Button loading={busy} onClick={async () => { setBusy(true); await onSubmit({ ...v, amount: amt }); setBusy(false); }}>Send {f(amt)}</Button></div></div>;
  return <form className="aui-stack" noValidate onSubmit={(e) => { e.preventDefault(); setTouched(true); if (valid) setReview(true); }}><Select label="From account" options={accounts} value={v.from} onValueChange={(x) => setV({ ...v, from: x })} /><Select label="To" options={payees} value={v.to || null} onValueChange={(x) => setV({ ...v, to: x })} placeholder="Choose a payee" error={touched && !v.to ? 'Choose who to pay' : undefined} /><TextField label="Amount" inputMode="decimal" prefix="$" value={v.amount} onChange={(e) => setV({ ...v, amount: e.target.value.replace(/[^\d.]/g, '') })} error={touched && !(amt > 0) ? 'Enter an amount greater than 0' : undefined} /><TextField label="Memo" optional value={v.memo} onChange={(e) => setV({ ...v, memo: e.target.value })} /><Button type="submit">Review transfer</Button></form>;
}
export const BeneficiaryPicker = Select;
/** Seat map: seats are toggle buttons in rows (grid navigation with arrows); status in each label. */
export function SeatMap({ rows, selected, onToggle, max = 6 }: { rows: { id: string; seats: { id: string; status: 'available' | 'taken' | 'accessible'; price?: string }[] }[]; selected: string[]; onToggle: (id: string) => void; max?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  return (
    <div ref={ref} className="aui-seatmap" role="grid" aria-label={`Seats, ${selected.length} of ${max} selected`} onKeyDown={(e) => { const cur = document.activeElement as HTMLElement; const r = Number(cur.dataset.r), c = Number(cur.dataset.c); const d = { ArrowRight: [0, 1], ArrowLeft: [0, -1], ArrowDown: [1, 0], ArrowUp: [-1, 0] }[inlineKey(e) as 'ArrowRight']; if (!d) return; e.preventDefault(); ref.current?.querySelector<HTMLElement>(`[data-r="${r + d[0]}"][data-c="${c + d[1]}"]`)?.focus(); }}>
      <div className="aui-seatmap__stage" aria-hidden="true">Stage</div>
      {rows.map((row, ri) => <div key={row.id} role="row" className="aui-seatmap__row"><span role="rowheader" className="aui-seatmap__label">{row.id}</span>{row.seats.map((s, ci) => { const sel = selected.includes(s.id); return <span key={s.id} role="gridcell"><button type="button" data-r={ri} data-c={ci} tabIndex={ri === 0 && ci === 0 ? 0 : -1} className="aui-seat" data-status={s.status} aria-pressed={sel} disabled={s.status === 'taken' || (!sel && selected.length >= max)} aria-label={`Row ${row.id} seat ${ci + 1}, ${s.status === 'taken' ? 'taken' : s.status === 'accessible' ? 'wheelchair accessible' : 'available'}${s.price ? `, ${s.price}` : ''}`} onClick={() => onToggle(s.id)}>{ci + 1}</button></span>; })}</div>)}
      <ul className="aui-seatmap__legend" aria-hidden="true"><li><span className="aui-seat" data-status="available" />Available</li><li><span className="aui-seat" aria-pressed="true" />Selected</li><li><span className="aui-seat" data-status="taken" />Taken</li><li><span className="aui-seat" data-status="accessible" />Accessible</li></ul>
    </div>
  );
}
/** Single-elimination bracket: rounds as columns, matches with scores; winners marked in text. */
export function TournamentBracket({ rounds }: { rounds: { name: string; matches: { id: string; a: string; b: string; sa?: number; sb?: number }[] }[] }) {
  // Round keys: hidden by default; a style pack may show them on a narrow screen, where the bracket is one round at a time.
  const ref = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);
  const step = () => { const box = ref.current; const a = box?.children[0] as HTMLElement | undefined; const b = box?.children[1] as HTMLElement | undefined; return a && b ? b.offsetLeft - a.offsetLeft : box?.clientWidth || 1; };
  const go = (i: number) => { const box = ref.current; if (!box) return; setAt(i); box.scrollTo({ left: i * step(), behavior: typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); };
  const onScroll = () => { const box = ref.current; if (box) setAt(Math.min(rounds.length - 1, Math.max(0, Math.round(box.scrollLeft / step())))); };
  return <><div className="aui-bracket__keys" role="group" aria-label="Rounds">{rounds.map((r, i) => <button key={r.name} type="button" className="aui-bracket__key" aria-pressed={at === i} onClick={() => go(i)}>{r.name}</button>)}</div><div ref={ref} onScroll={onScroll} className="aui-bracket" role="list" aria-label="Tournament bracket">{rounds.map((r) => <section key={r.name} role="listitem" className="aui-bracket__round" aria-label={r.name}><h3>{r.name}</h3><ol>{r.matches.map((m) => { const w = m.sa !== undefined && m.sb !== undefined ? (m.sa > m.sb ? 'a' : 'b') : null; return <li key={m.id} className="aui-bracket__match">{(['a', 'b'] as const).map((k) => <p key={k} data-win={w === k || undefined}><span>{m[k]}</span><span className="aui-num">{k === 'a' ? m.sa ?? '–' : m.sb ?? '–'}</span>{w === k && <span className="aui-vh"> (winner)</span>}</p>)}</li>; })}</ol></section>)}</div></>;
}
export const JobCard = ({ title, company, location, type, salary, posted, href, tags }: { title: string; company: string; location: string; type?: string; salary?: string; posted?: string; href: string; tags?: string[] }) => <Card as="article" interactive className="aui-jobcard"><div className="aui-jobcard__top"><Avatar name={company} size="md" shape="square" decorative /><div><h3 className="aui-card__title"><Card.Link href={href}>{title}</Card.Link></h3><p className="aui-muted">{company}</p></div></div><p className="aui-jobcard__facts">{[location, type, salary].filter(Boolean).join(' · ')}</p>{tags && <div className="aui-cluster" style={{ ['--gap' as any]: '6px' }}>{tags.map((t) => <Badge key={t} size="sm">{t}</Badge>)}</div>}{posted && <p className="aui-muted aui-jobcard__posted">{posted}</p>}</Card>;
export const MenuCategoryNav = ({ categories }: { categories: { id: string; label: string }[] }) => <nav aria-label="Menu categories" className="aui-sectionnav" style={{ top: 0 }}><ul>{categories.map((c) => <li key={c.id}><a href={`#${c.id}`}>{c.label}</a></li>)}</ul></nav>;
export const MenuItemCard = ({ name, description, price, tags, onAdd, image }: { name: string; description?: string; price: string; tags?: string[]; onAdd?: () => void; image?: ReactNode }) => <Card orientation="horizontal" className="aui-menuitem" pad="sm"><div className="aui-menuitem__body"><h3 className="aui-card__title">{name}</h3>{description && <p className="aui-muted">{description}</p>}<div className="aui-menuitem__foot"><span className="aui-num aui-menuitem__price">{price}</span>{tags?.map((t) => <Badge key={t} size="sm" tone="success">{t}</Badge>)}</div></div>{image && <div className="aui-menuitem__img">{image}</div>}{onAdd && <IconButton className="aui-menuitem__add" label={`Add ${name}`} icon={<G.Plus />} variant="solid" tone="brand" shape="round" size="sm" onClick={onAdd} />}</Card>;
