import { createClient } from '@libsql/client';
const c = createClient({ url: process.env.TURSO_DATABASE_URL, authToken: process.env.TURSO_AUTH_TOKEN });
const cols = (await c.execute('pragma table_info(media)')).rows.map((r) => r.name);
if (!cols.includes('data')) {
  await c.execute('alter table media add column data text');
  console.log('колонка media.data добавлена');
} else {
  console.log('колонка media.data уже есть');
}
await c.executeMultiple(`
CREATE TABLE IF NOT EXISTS page_html (slug TEXT PRIMARY KEY, html TEXT NOT NULL, updated_at TEXT NOT NULL DEFAULT (datetime('now')));
CREATE TABLE IF NOT EXISTS custom_pages (id INTEGER PRIMARY KEY, slug TEXT NOT NULL UNIQUE, title TEXT NOT NULL, is_published INTEGER NOT NULL DEFAULT 1, created_at TEXT NOT NULL DEFAULT (datetime('now')));
`);
console.log('готово');
