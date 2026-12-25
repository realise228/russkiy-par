import { createClient } from '@libsql/client';
const c = createClient({ url: process.env.TURSO_DATABASE_URL, authToken: process.env.TURSO_AUTH_TOKEN });
const t = await c.execute("select name from sqlite_master where type = 'table' order by name");
console.log('таблицы:', t.rows.map((r) => r.name).join(', '));
for (const q of ['select count(*) n from page_html', 'select count(*) n from custom_pages', 'select slug from baths']) {
  const r = await c.execute(q);
  console.log(q, '->', JSON.stringify(r.rows));
}
