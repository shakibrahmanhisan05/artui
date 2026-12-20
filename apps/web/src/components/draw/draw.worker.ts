/// <reference lib="webworker" />
// S-06 / ADR-06: the draw matcher off the main thread. The page fetches the build-time features (so the /draw service
// worker answers when offline) and hands them over in `init`; this worker unzips and decodes them once, then answers
// `match` messages. Only the newest waiting request runs: a request that arrives while another is queued replaces it
// (the page also drops answers older than its last request).
import { decodeLibrary, fnv1a, match, prepareQuery, type DrawNames, type Library, type Strokes } from 'registry/draw';

export type ToWorker =
  | { type: 'init'; names: DrawNames; features: ArrayBuffer }
  | { type: 'match'; id: number; strokes: Strokes; final: boolean };
export type FromWorker =
  | { type: 'ready'; count: number }
  | { type: 'error'; code: 'features' }
  | { type: 'result'; id: number; final: boolean; ms: number; results: { name: string; pct: number }[] };

const post = (m: FromWorker) => (self as unknown as DedicatedWorkerGlobalScope).postMessage(m);
let lib: Library | null = null;
let cal: DrawNames | null = null;
let pending: Extract<ToWorker, { type: 'match' }> | null = null;
let scheduled = false;

// features.bin.gz is a plain gzip file (no Content-Encoding), so unzip it here; accept raw bytes too, in case a
// server or proxy has already decoded it.
async function unzip(features: ArrayBuffer): Promise<Uint8Array> {
  const buf = new Uint8Array(features);
  if (buf[0] !== 0x1f || buf[1] !== 0x8b) return buf;
  const unzipped = new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip')));
  return new Uint8Array(await unzipped.arrayBuffer());
}

function run() {
  scheduled = false;
  if (!pending || !lib || !cal) return;
  const job = pending;
  pending = null;
  const t0 = performance.now();
  const q = prepareQuery(job.strokes);
  const top = q ? match(q, lib, cal) : [];
  const names = cal.names;
  post({ type: 'result', id: job.id, final: job.final, ms: performance.now() - t0, results: top.map((m) => ({ name: names[m.index]!, pct: m.pct })) });
}

async function init(names: DrawNames, features: ArrayBuffer) {
  try {
    const decoded = decodeLibrary(await unzip(features));
    if (decoded.versionHash !== fnv1a(names.registryVersion) || decoded.count !== names.names.length) throw new Error('features and names differ');
    lib = decoded;
    cal = names;
    post({ type: 'ready', count: decoded.count });
    run();
  } catch {
    post({ type: 'error', code: 'features' });
  }
}

self.onmessage = (e: MessageEvent<ToWorker>) => {
  const m = e.data;
  if (m?.type === 'init') { void init(m.names, m.features); return; }
  if (m?.type !== 'match') return;
  pending = m;
  if (!scheduled) { scheduled = true; setTimeout(run, 0); }
};
