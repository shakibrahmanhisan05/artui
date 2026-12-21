// The site's own pages, for the search dialog (S-01 "Pages" group). Titles come from the copy tables; both languages
// are searchable whichever one the visitor reads.
import type { SearchDoc } from 'registry/search-all';
import { t, type Key } from '../i18n/index.ts';
import { docHref, docPages } from './docs.ts';

const PAGES: [href: string, title: Key, words?: string[]][] = [
  ['/icons', 'shell.nav.icons', ['svg', 'animated icons']],
  ['/draw', 'shell.nav.draw', ['draw to find', 'sketch']],
  ['/components', 'shell.nav.components', ['react']],
  ['/palettes', 'shell.nav.palettes', ['colours', 'colors']],
  ['/templates', 'shell.nav.templates'],
  ['/theme-lab', 'shell.nav.themelab', ['theme', 'tokens', 'customise']],
  ['/agents', 'shell.nav.agents', ['mcp', 'claude code', 'cursor', 'install', 'ai']],
  ['/docs', 'shell.footer.docs', ['documentation']],
  ['/changelog', 'shell.footer.changelog', ['releases', 'what changed', 'version']],
  ['/hire', 'shell.footer.hire', ['tarunno', 'freelance', 'agency']],
  ['/about', 'shell.footer.about'],
  ['/support', 'shell.footer.support', ['donate', 'bkash', 'binance', 'crypto', 'gumroad', 'sponsor']],
  ['/supporters', 'shell.footer.supporters'],
  ['/requests', 'shell.footer.requests', ['request an icon', 'vote', 'ideas']],
  ['/privacy', 'shell.footer.privacy', ['data']],
  ['/license', 'shell.footer.licence', ['license', 'mit', 'copyright']],
];

export async function pageDocs(): Promise<SearchDoc[]> {
  const main = PAGES.map(([id, key, words = []]): SearchDoc => ({ t: 'g', id, n: t(key), k: words, bn: [t(key, {}, 'bn')] }));
  const docs = (await docPages()).map((d): SearchDoc => ({ t: 'g', id: docHref(d.id), n: d.data.title }));
  const bangla: SearchDoc[] = [
    { t: 'g', id: '/bn', n: t('shell.lang.bn'), k: ['bangla', 'bengali', 'bangladesh'] },
    { t: 'g', id: '/bn/guide', n: t('guide.h1', {}, 'bn'), k: ['bangla guide', 'bengali guide'] },
  ];
  return [...main, ...docs, ...bangla];
}
