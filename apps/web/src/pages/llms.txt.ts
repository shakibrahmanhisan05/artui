// S-42 /llms.txt
import type { APIRoute } from 'astro';
import { LLMS_MAX, llmsTxt } from '../lib/llms.ts';

export const GET: APIRoute = async () => {
  const text = await llmsTxt();
  const bytes = new TextEncoder().encode(text).length;
  if (bytes > LLMS_MAX) throw new Error(`llms.txt is ${bytes} bytes; S-42 allows ${LLMS_MAX}`);
  return new Response(text, { headers: { 'content-type': 'text/plain; charset=utf-8' } });
};
