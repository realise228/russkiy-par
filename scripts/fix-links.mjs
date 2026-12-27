import { readFileSync, writeFileSync, globSync } from 'node:fs';

const MAPS = 'https://yandex.ru/maps/?text=Тула+Ясногорская+20';
const MAP = {
  'домики у воды': '/territoriya',
  'беседки': '/territoriya',
  'купол-гриль': '/territoriya',
  'банное меню': '/bani',
  'услуги кухни': '/territoriya',
  'романтическое оформление': '/otel',
  'акции': '/afisha',
  'бронирование': '/bron',
  'как добраться': MAPS,
  'карта': '/kontakty',
  'политика конфиденциальности': '/politika',
  'пользовательское соглашение': '/oferta',
  'построить маршрут': MAPS,
  'забронировать': '/bron',
  'подробнее': '/bron',
  'узнать подробнее': '/bron',
  'выбрать баню': '/bani',
  'все бани': '/bani',
  'забронировать чан': '/territoriya',
  'spa-программы': '/bani',
  'смотреть фото': '/bani',
  'связаться с нами': '/kontakty',
  'написать нам': '/kontakty',
  'забронировать номер': '/otel',
  'купить билет': '/afisha',
  'смотреть все': '/afisha'
};

const norm = (s) => s.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase();
const files = globSync('src/pages/**/*.astro');
let total = 0;

for (const file of files) {
  let src = readFileSync(file, 'utf8');
  let n = 0;
  src = src.replace(/<a\b([^>]*)>([\s\S]*?)<\/a>/g, (full, attrs, inner) => {
    if (!/href="#"/.test(attrs)) return full;
    const target = MAP[norm(inner)];
    if (!target) return full;
    n++;
    return full.replace('href="#"', 'href="' + target + '"');
  });
  if (n) { writeFileSync(file, src); total += n; console.log(file, '→', n); }
}
console.log('всего заменено:', total);

const left = [];
for (const file of files) {
  const src = readFileSync(file, 'utf8');
  for (const m of src.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)) {
    if (/href="#"/.test(m[1])) left.push(file + ' :: ' + norm(m[2]).slice(0, 50));
  }
}
console.log('--- осталось:');
console.log(left.join('\n') || 'нет');
