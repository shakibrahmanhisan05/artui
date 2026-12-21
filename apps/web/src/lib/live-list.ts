// A Convex list that a page shows but never waits for (S-24, S-25): loading → items, or the last copy when the visitor is
// offline, or `down` after the 5 s timeout.
import { useCallback, useEffect, useRef, useState } from 'react';
import { callConvex } from './convex.ts';

export type LiveState = 'loading' | 'ready' | 'offline' | 'down';
interface Page<T> { items: T[]; cursor: string | null }

export function useLiveList<T>(path: string, args: Record<string, unknown>, cacheKey: string) {
  const [state, setState] = useState<LiveState>('loading');
  const [items, setItems] = useState<T[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const run = useRef(0); // only the newest request may write
  const argsKey = JSON.stringify(args);

  const load = useCallback(async (from: string | null = null) => {
    const mine = ++run.current;
    if (from === null) { setState('loading'); setItems([]); setCursor(null); }
    try {
      const page = await callConvex<Page<T>>('query', path, { ...(JSON.parse(argsKey) as object), ...(from !== null && { cursor: from }) });
      if (mine !== run.current) return;
      setItems((old) => (from === null ? page.items : [...old, ...page.items]));
      setCursor(page.cursor);
      setState('ready');
      if (from === null) try { localStorage.setItem(cacheKey, JSON.stringify(page.items)); } catch { /* storage blocked */ }
    } catch {
      if (mine !== run.current) return;
      if (from === null) try { setItems(JSON.parse(localStorage.getItem(cacheKey) ?? '[]') as T[]); } catch { /* no copy */ }
      setState(navigator.onLine === false ? 'offline' : 'down');
    }
  }, [path, argsKey, cacheKey]);

  useEffect(() => {
    void load();
    const again = () => void load();
    const lost = () => setState('offline');
    addEventListener('online', again);
    addEventListener('offline', lost);
    return () => { run.current++; removeEventListener('online', again); removeEventListener('offline', lost); };
  }, [load]);
  return { state, items, setItems, cursor, more: () => void load(cursor), retry: () => void load() };
}
