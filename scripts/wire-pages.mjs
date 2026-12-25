import { readFileSync, writeFileSync, existsSync } from 'node:fs';

const MAP = {
  'src/pages/index.astro': ['index', '../lib/db'],
  'src/pages/bani.astro': ['bani', '../lib/db'],
  'src/pages/bani/taiga.astro': ['bani-taiga', '../../lib/db'],
  'src/pages/bani/sibir.astro': ['bani-sibir', '../../lib/db'],
  'src/pages/bani/kedr.astro': ['bani-kedr', '../../lib/db'],
  'src/pages/otel.astro': ['otel', '../lib/db'],
  'src/pages/afisha.astro': ['afisha', '../lib/db'],
  'src/pages/territoriya.astro': ['territoriya', '../lib/db'],
  'src/pages/kontakty.astro': ['kontakty', '../lib/db']
};

for (const [file, [slug, dbPath]] of Object.entries(MAP)) {
  if (!existsSync(file)) { console.log('нет файла', file); continue; }
  let src = readFileSync(file, 'utf8');
  if (src.includes('page_html')) { console.log('уже подключено', file); continue; }

  const importLine = /import '\.\.\/(?:\.\.\/)?styles\/style\.css';/.exec(src);
  if (!importLine) { console.log('нет импорта стилей', file); continue; }

  const inject = `${importLine[0]}
export const prerender = false;
import db from '${dbPath}';
const html = (db.prepare('SELECT html FROM page_html WHERE slug = ?').get('${slug}') as any)?.html ?? null;`;

  src = src.replace(importLine[0], inject);
  src = src.replace(/<main class="([^"]*)">/, '{html ? <Fragment set:html={html} /> : (<main class="$1">');
  src = src.replace('</main>', '</main>)}');

  writeFileSync(file, src);
  console.log('подключено', file, '→', slug);
}
