// Cloudflare Turnstile (ADR-10), loaded only on pages with a form. A token works once and for five minutes, so every
// submit and every vote uses a fresh one ⟦ASK: turnstile_single_use⟧.
interface Api {
  render: (el: HTMLElement, o: Record<string, unknown>) => string;
  reset: (id: string) => void;
  remove: (id: string) => void;
}
declare global { interface Window { turnstile?: Api } }

const SRC = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
// Without the repo variable (local runs, forks) this is Cloudflare's public always-pass test key. Its tokens only satisfy
// the matching test secret, so the production deployment refuses them.
const SITE_KEY = (import.meta.env.PUBLIC_TURNSTILE_SITE_KEY as string | undefined) || '1x00000000000000000000AA';
const WAIT_MS = 30_000;

let loading: Promise<Api> | undefined;
function load(): Promise<Api> {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  return (loading ??= new Promise<Api>((resolve, reject) => {
    const el = Object.assign(document.createElement('script'), { src: SRC, async: true });
    el.onload = () => (window.turnstile ? resolve(window.turnstile) : reject(new Error('turnstile')));
    el.onerror = () => { el.remove(); loading = undefined; reject(new Error('turnstile')); };
    document.head.appendChild(el);
  }));
}

export interface Human {
  /** A fresh token. Waits while the check runs (or while the visitor completes it); rejects when it fails. */
  token: () => Promise<string>;
  remove: () => void;
}

/** `quiet` shows the widget only when Cloudflare needs the visitor to do something (votes). */
export async function mountTurnstile(el: HTMLElement, { quiet = false, lang = 'en' }: { quiet?: boolean; lang?: string } = {}): Promise<Human> {
  const api = await load();
  let current: string | null = null;
  let broken = false;
  let waiting: { resolve: (t: string) => void; reject: (e: Error) => void } | null = null;
  const id = api.render(el, {
    sitekey: SITE_KEY,
    language: lang,
    theme: 'auto',
    size: 'flexible',
    appearance: quiet ? 'interaction-only' : 'always',
    callback: (t: string) => { broken = false; if (waiting) { waiting.resolve(t); waiting = null; } else current = t; },
    'expired-callback': () => { current = null; },
    'error-callback': () => { broken = true; current = null; waiting?.reject(new Error('turnstile')); waiting = null; return true; },
  });
  return {
    token: () => {
      const ready = current;
      current = null;
      const next = ready ? Promise.resolve(ready) : new Promise<string>((resolve, reject) => {
        const timer = setTimeout(() => { waiting = null; reject(new Error('turnstile')); }, WAIT_MS);
        waiting = { resolve: (t) => { clearTimeout(timer); resolve(t); }, reject: (e) => { clearTimeout(timer); reject(e); } };
        if (broken) { broken = false; api.reset(id); }
      });
      // The token is spent once it leaves: start the check for the next one.
      return next.then((t) => { setTimeout(() => { try { api.reset(id); } catch { /* removed */ } }, 0); return t; });
    },
    remove: () => { try { api.remove(id); } catch { /* already gone */ } },
  };
}
