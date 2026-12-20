// S-42 /llms-full.txt (AC-S42-2: the build fails above 2 MB)
import type { APIRoute } from 'astro';
import { LLMS_FULL_MAX, llmsFullTxt } from '../lib/llms.ts';

export const GET: APIRoute = async () => {
  const text = await llmsFullTxt();
  const bytes = new TextEncoder().encode(text).length;
  if (bytes > LLMS_FULL_MAX) throw new Error(`llms-full.txt is ${bytes} bytes; S-42 allows ${LLMS_FULL_MAX}`);
  return new Response(text, { headers: { 'content-type': 'text/plain; charset=utf-8' } });
};
