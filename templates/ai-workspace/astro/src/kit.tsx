// Shared pieces for the templates. Kept tiny on purpose: an exported starter copies this file next to the page.

/** BRAND-VOICE tpl.demo.label, en + bn. */
export const DEMO_LABEL = {
  en: 'All names, prices and images are demo content.',
  bn: 'সব নাম, দাম আর ছবি ডেমো কনটেন্ট।',
} as const;

/** The always-visible demo label every template carries (truth rule: demo content is clearly labelled as demo). */
export function DemoNotice({ lang = 'en' }: { lang?: 'en' | 'bn' }) {
  return (
    <p role="note" data-demo-label="" lang={lang}
      style={{ margin: 0, padding: 'var(--aui-s-2) var(--aui-s-5)', textAlign: 'center', fontSize: 'var(--aui-fs-xs)', lineHeight: 1.5, color: 'var(--aui-c-text-muted)', background: 'var(--aui-c-surface-sunken)', borderBottom: 'var(--aui-bw) solid var(--aui-c-divider)' }}>
      {DEMO_LABEL[lang]}
    </p>
  );
}
