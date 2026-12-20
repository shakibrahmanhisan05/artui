// S-18 docs: the nine pages in order, plus prev/next and the GitHub edit link.
import { getCollection, type CollectionEntry } from 'astro:content';
import { REPO_URL } from 'registry/install';

export type DocEntry = CollectionEntry<'docs'>;
export async function docPages(): Promise<DocEntry[]> {
  return (await getCollection('docs')).sort((a, b) => a.data.order - b.data.order);
}
export const docHref = (id: string) => `/docs/${id}`;
/** "Edit this page on GitHub": the file on main. */
export const editUrl = (id: string) => `${REPO_URL}/blob/main/apps/web/src/content/docs/${id}.mdx`;
