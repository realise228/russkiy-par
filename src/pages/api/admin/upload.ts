export const prerender = false;
import type { APIRoute } from 'astro';
import db from '../../../lib/db';
import { getSession } from '../../../lib/auth';

const MAX = 8 * 1024 * 1024;

export const POST: APIRoute = async (ctx) => {
  const user = await getSession(ctx);
  if (!user) return new Response('401', { status: 401 });
  const body = (await ctx.request.json().catch(() => null)) as any;
  if (!body?.b64) return new Response('нет данных', { status: 400 });
  const mime = String(body.mime || 'image/jpeg');
  if (!mime.startsWith('image/')) return new Response('только изображения', { status: 400 });
  if (body.b64.length * 0.75 > MAX) return new Response('файл больше 8 МБ', { status: 413 });
  const name = String(body.name || 'upload').replace(/[^\w.\-]/g, '_').slice(0, 80);
  const res = await db.prepare('INSERT INTO media (filename, path, mime, data) VALUES (?, ?, ?, ?)').run(name, '', mime, body.b64);
  return Response.json({ url: '/media/' + Number(res.lastInsertRowid) });
};
