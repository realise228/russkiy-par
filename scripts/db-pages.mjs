import Database from 'better-sqlite3';
const db = new Database(process.env.DB_PATH ?? './data/app.db');
db.exec(`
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
console.log('Таблицы редактора созданы');
