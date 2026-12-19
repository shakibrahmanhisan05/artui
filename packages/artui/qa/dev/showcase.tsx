import { createRoot } from 'react-dom/client';
import * as A from '../../src';
import { SHOWCASES } from '../../gallery/app';
const q = new URLSearchParams(location.search);
const s = SHOWCASES.find((x) => x.id === (q.get('id') ?? 'saas'))!;
const theme = { ...A.recipe(s.recipe as any).theme, ...(q.get('mode') ? { mode: q.get('mode') as any } : {}), ...(q.get('style') ? { style: q.get('style') as any } : {}) };
createRoot(document.getElementById('root')!).render(<A.ThemeRoot theme={theme} style={{ minHeight: '100vh', ['--shell-h' as any]: s.height ? s.height + 'px' : '100dvh' }}>{s.render()}</A.ThemeRoot>);
