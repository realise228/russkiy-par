import { createClient } from '@libsql/client';
const url = process.env.TURSO_DATABASE_URL ?? 'file:./data/app.db';
const client = createClient({ url, authToken: process.env.TURSO_AUTH_TOKEN });
await client.executeMultiple(`
CREATE TABLE IF NOT EXISTS page_html (
  slug TEXT PRIMARY KEY,
  html TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS custom_pages (
  id INTEGER PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  is_published INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
`);
console.log('таблицы редактора созданы:', url);
