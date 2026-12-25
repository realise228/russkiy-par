import { defineMiddleware } from 'astro:middleware';
import { getSession } from './lib/auth';

export const onRequest = defineMiddleware(async (ctx, next) => {
  const path = ctx.url.pathname;
  if (path.startsWith('/admin') && path !== '/admin/login') {
    const user = await getSession(ctx);
    if (!user) return ctx.redirect('/admin/login');
    ctx.locals.user = user;
  }
  return next();
});
