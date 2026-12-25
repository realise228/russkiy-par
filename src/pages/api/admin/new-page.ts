export const prerender = false;
import type { APIRoute } from 'astro';
import db from '../../../lib/db';
import { getSession } from '../../../lib/auth';
import { savePageHtml } from '../../../lib/pages';

export const POST: APIRoute = async (ctx) => {
  const user = await getSession(ctx);
  if (!user) return new Response('нет доступа', { status: 401 });

  const body = await ctx.request.json().catch(() => null);
  const slug = String(body?.slug ?? '').trim().toLowerCase().replace(/[^a-z0-9-]/g, '');
  const title = String(body?.title ?? '').trim();
  if (!slug || !title) return new Response('нужны адрес и название', { status: 400 });

  const exists = await db.prepare('SELECT id FROM custom_pages WHERE slug = ?').get(slug);
  if (exists) return new Response('такой адрес занят', { status: 409 });

  await db.prepare('INSERT INTO custom_pages (slug, title) VALUES (?, ?)').run(slug, title);
  await savePageHtml(slug, `<section class="bath-inside"><div class="bath-inside__inner"><h1 class="bath-inside__title">${title}</h1><p class="bath-inside__desc">Начните печатать здесь…</p></div></section>`);

  return Response.json({ ok: true, slug });
};
