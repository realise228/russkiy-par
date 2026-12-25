export const prerender = false;
import type { APIRoute } from 'astro';
import { destroySession } from '../../lib/auth';

export const POST: APIRoute = async (ctx) => {
  destroySession(ctx);
  return ctx.redirect('/admin/login');
};
