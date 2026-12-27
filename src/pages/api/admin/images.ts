export const prerender = false;
import type { APIRoute } from 'astro';
import { readdirSync, existsSync } from 'node:fs';
import db from '../../../lib/db';
import { getSession } from '../../../lib/auth';

export const GET: APIRoute = async (ctx) => {
  const user = await getSession(ctx);
  if (!user) return new Response('401', { status: 401 });
  const dir = ['public/images', 'dist/client/images'].find((d) => existsSync(d));
  const files = dir
    ? readdirSync(dir).filter((f) => /\.(jpe?g|png|webp|svg|gif)$/i.test(f)).sort()
    : [];
  const up = (await db.prepare('SELECT id, filename FROM media WHERE data IS NOT NULL ORDER BY id DESC LIMIT 200').all()) as any[];
  return Response.json({
    files: files.map((f) => ({ name: f, url: '/images/' + encodeURIComponent(f) })),
    uploads: up.map((m) => ({ name: m.filename, url: '/media/' + m.id }))
  });
};
