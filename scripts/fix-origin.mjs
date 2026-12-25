import { readFileSync, writeFileSync } from 'node:fs';
let s = readFileSync('astro.config.mjs', 'utf8');
if (s.includes('checkOrigin')) {
  console.log('уже настроено');
} else if (s.includes('defineConfig({')) {
  writeFileSync('astro.config.mjs', s.replace('defineConfig({', 'defineConfig({\n  security: { checkOrigin: false },'));
  console.log('патч применён');
} else {
  console.log('НЕ НАШЁЛ defineConfig({ — покажи файл');
}
