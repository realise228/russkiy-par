export const prerender = false;
import type { APIRoute } from 'astro';
import { z } from 'zod';
import db from '../../lib/db';
import { notifyBooking } from '../../lib/notify';

const schema = z.object({
  name: z.string().trim().min(2, 'Укажите имя'),
  phone: z.string().trim().min(10, 'Укажите телефон'),
  date: z.string().optional().default(''),
  time: z.string().optional().default(''),
  guests: z.coerce.number().int().min(1).max(30).optional(),
  bath: z.string().optional().default(''),
  comment: z.string().optional().default('')
});

export const POST: APIRoute = async ({ request }) => {
  const form = await request.formData();
  const parsed = schema.safeParse(Object.fromEntries(form));

  if (!parsed.success) {
    return new Response(JSON.stringify({ ok: false, errors: parsed.error.flatten().fieldErrors }), {
      status: 422, headers: { 'Content-Type': 'application/json' }
    });
  }

  const data = parsed.data;
  const bath = data.bath
    ? (await db.prepare('SELECT id FROM baths WHERE name = ? OR slug = ?').get(data.bath, data.bath) as { id: number } | undefined)
    : undefined;

  await db.prepare(
    'INSERT INTO bookings (bath_id, name, phone, date, time, guests, comment) VALUES (?, ?, ?, ?, ?, ?, ?)'
  ).run(bath?.id ?? null, data.name, data.phone, data.date, data.time, data.guests ?? null, data.comment);

  await notifyBooking(data);

  return new Response(JSON.stringify({ ok: true }), {
    status: 200, headers: { 'Content-Type': 'application/json' }
  });
};
