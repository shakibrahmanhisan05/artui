// The 404 page opens the header's search with words filled in (S-29). The header may not have hydrated yet, so
// `openSearch` says whether anyone answered.
export const SEARCH_EVENT = 'artui:search';
export const openSearch = (query: string) => !window.dispatchEvent(new CustomEvent(SEARCH_EVENT, { detail: query, cancelable: true }));
