import { createClient } from '@libsql/client';
import bcrypt from 'bcryptjs';

const url = process.env.TURSO_DATABASE_URL ?? 'file:./data/app.db';
const client = createClient({ url, authToken: process.env.TURSO_AUTH_TOKEN });
const q = (sql, args = []) => client.execute({ sql, args });

const email = process.env.ADMIN_EMAIL ?? 'admin@example.com';
const password = process.env.ADMIN_PASSWORD ?? 'admin12345';

for (const t of ['bath_price_rows','bath_prices','bath_included','bath_gallery','baths','reviews','rooms','events','services']) {
  await q(`DELETE FROM ${t}`);
}

const baths = [
  ['taiga', 'Таёжная', 'Уютная баня для семейного отдыха и небольших компаний', 1],
  ['sibir', 'Сибирская', 'Просторная баня для дружеских встреч и праздников', 2],
  ['kedr', 'Кедровая', 'Премиальная баня из кедрового сруба', 3]
];

for (const [slug, name, desc, sort] of baths) {
  await q('INSERT INTO baths (slug, name, short_desc, sort) VALUES (?, ?, ?, ?)', [slug, name, desc, sort]);
  const bath = (await q('SELECT id FROM baths WHERE slug = ?', [slug])).rows[0];
  await q('INSERT INTO bath_prices (bath_id, title, subtitle, sort) VALUES (?, ?, ?, ?)', [bath.id, 'Стоимость аренды', 'Баня целиком', 1]);
  const price = (await q('SELECT id FROM bath_prices WHERE bath_id = ?', [bath.id])).rows[0];
  const rows = [['Аренда (1 час)', '12 000 ₽'], ['Каждый следующий час', '11 000 ₽'], ['Дополнительный гость', '600 ₽ / час']];
  for (let i = 0; i < rows.length; i++) {
    await q('INSERT INTO bath_price_rows (price_id, label, value, sort) VALUES (?, ?, ?, ?)', [price.id, rows[i][0], rows[i][1], i]);
  }
}

await q('INSERT INTO reviews (name, rating, text, is_published) VALUES (?, ?, ?, 1)', ['Полина', 5, 'Замечательное место для отдыха компанией!']);
await q('INSERT INTO reviews (name, rating, text, is_published) VALUES (?, ?, ?, 1)', ['Наталья', 5, 'Шикарное место для отдыха!']);
await q('INSERT INTO reviews (name, rating, text, is_published) VALUES (?, ?, ?, 0)', ['Олимпия', 5, 'Очень красивое место, спокойное.']);

await q('INSERT INTO rooms (title, subtitle, capacity, area, price, sort) VALUES (?, ?, ?, ?, ?, ?)', ['Комфорт', 'комфортный номер', '2 человека', '23,3 м²', 3950, 1]);
await q('INSERT INTO rooms (title, subtitle, capacity, area, price, sort) VALUES (?, ?, ?, ?, ?, ?)', ['Люкс', 'панорамный вид', '4 человека', '40 м²', 5150, 2]);

await q('INSERT INTO events (title, starts_at, venue, price, is_published) VALUES (?, ?, ?, ?, 1)', ['Дискотека 90-х', '2026-12-26', 'Купол-гриль', 'от 2000 ₽']);
await q('INSERT INTO events (title, starts_at, venue, price, is_published) VALUES (?, ?, ?, ?, 1)', ['Рок-острова', '2026-12-27', 'Купол-гриль', 'от 2000 ₽']);

const hash = bcrypt.hashSync(password, 10);
await q('INSERT INTO users (email, password_hash, name, role) VALUES (?, ?, ?, ?) ON CONFLICT(email) DO UPDATE SET password_hash = excluded.password_hash', [email, hash, 'Администратор', 'admin']);

console.log('база заполнена:', url, 'логин:', email);
