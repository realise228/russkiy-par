import { readFileSync, writeFileSync } from 'node:fs';
for (const f of ['src/pages/index.astro', 'src/pages/bani.astro']) {
  let s = readFileSync(f, 'utf8');
  s = s.replace(/(\/images\/bath-(taiga|sibir|kedr)\.jpg[\s\S]{0,1500}?href=")[^"]*(")/g,
    (_m, pre, slug, post) => pre + '/bani/' + slug + post);
  writeFileSync(f, s);
}
console.log('карточки бань привязаны к своим страницам');
