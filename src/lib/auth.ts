import bcrypt from 'bcryptjs';
import { randomBytes } from 'node:crypto';
import type { APIContext } from 'astro';
import db from './db';

export const COOKIE = 'sid';
const DAY = 60 * 60 * 24;

export async function verify(email: string, password: string) {
  const user = await db.prepare('SELECT id, email, password_hash, name, role FROM users WHERE email = ?').get(email) as
    | { id: number; email: string; password_hash: string; name: string | null; role: string }
    | undefined;
  if (!user) return null;
  const ok = await bcrypt.compare(password, user.password_hash);
  if (!ok) return null;
  return { id: user.id, email: user.email, name: user.name, role: user.role };
}

export async function createSession(userId: number) {
  const id = randomBytes(24).toString('hex');
  const expires = new Date(Date.now() + DAY * 1000 * 7).toISOString();
  await db.prepare('INSERT INTO sessions (id, user_id, expires_at) VALUES (?, ?, ?)').run(id, userId, expires);
  return id;
}

export async function getSession(ctx: APIContext) {
  const sid = ctx.cookies.get(COOKIE)?.value;
  if (!sid) return null;
  const row = await db.prepare(
    `SELECT u.id, u.email, u.name, u.role FROM sessions s
     JOIN users u ON u.id = s.user_id WHERE s.id = ? AND s.expires_at > datetime('now')`
  ).get(sid) as { id: number; email: string; name: string | null; role: string } | undefined;
  return row ?? null;
}

export async function destroySession(ctx: APIContext) {
  const sid = ctx.cookies.get(COOKIE)?.value;
  if (sid) await db.prepare('DELETE FROM sessions WHERE id = ?').run(sid);
  ctx.cookies.delete(COOKIE, { path: '/' });
}

export const cookieOptions = {
  path: '/',
  httpOnly: true,
  sameSite: 'lax' as const,
  maxAge: DAY * 7,
  secure: import.meta.env.PROD
};
