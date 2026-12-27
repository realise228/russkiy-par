import { readFileSync, writeFileSync } from 'node:fs';

const jobs = [
  ['src/pages/afisha.astro', [['Выбрать баню', '/bani'], ['Забронировать чан', '/bron'], ['SPA-программы', '/bani']]],
  ['src/pages/otel.astro', [['Забронировать чан', '/bron'], ['SPA-программы', '/bani']]],
  ['src/pages/bani/taiga.astro', [['Отель', '/otel']]],
  ['src/pages/bani/sibir.astro', [['Отель', '/otel']]],
  ['src/pages/bani/kedr.astro', [['Отель', '/otel']]]
];

for (const [file, pairs] of jobs) {
  let s = readFileSync(file, 'utf8');
  for (const [text, href] of pairs) {
    const esc = text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    s = s.replace(new RegExp('href="#"([^>]*>)(' + esc + ')'), 'href="' + href + '"$1$2');
  }
  writeFileSync(file, s);
}

let t = readFileSync('src/pages/territoriya.astro', 'utf8');
t = t.replace(/href="#" class="(format-card__link|kitchen-card__link)"/g, 'href="/bron" class="$1"');
writeFileSync('src/pages/territoriya.astro', t);

console.log('готово');
