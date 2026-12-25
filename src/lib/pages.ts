import db from './db';

export async function getPageHtml(slug: string) {
  const row = await db.prepare('SELECT html FROM page_html WHERE slug = ?').get(slug) as { html: string } | undefined;
  return row?.html ?? null;
}

export async function savePageHtml(slug: string, html: string) {
  await db.prepare(
    `INSERT INTO page_html (slug, html, updated_at) VALUES (?, ?, datetime('now'))
     ON CONFLICT(slug) DO UPDATE SET html = excluded.html, updated_at = datetime('now')`
  ).run(slug, html);
}

export async function resetPageHtml(slug: string) {
  await db.prepare('DELETE FROM page_html WHERE slug = ?').run(slug);
}

export const EDITABLE_PAGES = [
  { slug: 'index', title: 'Главная', url: '/' },
  { slug: 'bani', title: 'Бани', url: '/bani' },
  { slug: 'bani-taiga', title: 'Баня «Таёжная»', url: '/bani/taiga' },
  { slug: 'bani-sibir', title: 'Баня «Сибирская»', url: '/bani/sibir' },
  { slug: 'bani-kedr', title: 'Баня «Кедровая»', url: '/bani/kedr' },
  { slug: 'otel', title: 'Отель', url: '/otel' },
  { slug: 'afisha', title: 'Афиша', url: '/afisha' },
  { slug: 'territoriya', title: 'На территории', url: '/territoriya' },
  { slug: 'kontakty', title: 'Контакты', url: '/kontakty' }
];
