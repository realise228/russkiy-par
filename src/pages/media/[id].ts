export const prerender = false;
import type { APIRoute } from 'astro';
import db from '../../lib/db';

export const GET: APIRoute = async (ctx) => {
  const id = Number(ctx.params.id);
  if (!id) return new Response('404', { status: 404 });
  const row = (await db.prepare('SELECT mime, data FROM media WHERE id = ?').get(id)) as any;
  if (!row?.data) return new Response('404', { status: 404 });
  return new Response(Buffer.from(row.data, 'base64'), {
    headers: {
      'Content-Type': row.mime || 'image/jpeg',
      'Cache-Control': 'public, max-age=31536000, immutable'
    }
  });
};
