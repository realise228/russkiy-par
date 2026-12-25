export const prerender = false;
import type { APIRoute } from 'astro';
import { savePageHtml, resetPageHtml } from '../../../lib/pages';
import { getSession } from '../../../lib/auth';

export const POST: APIRoute = async (ctx) => {
  const user = await getSession(ctx);
  if (!user) return new Response('нет доступа', { status: 401 });

  const body = await ctx.request.json().catch(() => null);
  if (!body?.slug) return new Response('нет slug', { status: 400 });

  if (body.reset) {
    await resetPageHtml(String(body.slug));
    return Response.json({ ok: true, reset: true });
  }

  await savePageHtml(String(body.slug), String(body.html ?? ''));
  return Response.json({ ok: true });
};
