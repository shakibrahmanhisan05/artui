// Docs code blocks: each `pre.astro-code` in `.docs-content` gets a Copy button (labels in data-copy / data-copied).
import { copyText } from './clipboard.ts';

export function addCopyButtons() {
  const article = document.querySelector<HTMLElement>('.docs-content');
  if (!article) return;
  const label = article.dataset.copy ?? 'Copy';
  const done = article.dataset.copied ?? 'Copied';
  for (const pre of article.querySelectorAll<HTMLPreElement>('pre.astro-code')) {
    const wrap = document.createElement('div');
    wrap.className = 'docs-code';
    pre.replaceWith(wrap);
    wrap.append(pre);
    pre.tabIndex = 0;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'docs-code__copy';
    btn.textContent = label;
    btn.addEventListener('click', async () => {
      const ok = await copyText(pre.innerText.replace(/\n$/, ''));
      if (!ok) return;
      btn.textContent = done;
      setTimeout(() => { btn.textContent = label; }, 1600);
    });
    wrap.append(btn);
  }
}
