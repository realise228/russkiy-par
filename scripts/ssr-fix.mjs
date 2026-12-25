import { readdirSync, readFileSync, writeFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
const walk = (d) => readdirSync(d).flatMap((f) => {
  const p = join(d, f);
  return statSync(p).isDirectory() ? walk(p) : [p];
});
for (const f of walk('src/pages')) {
  if (!f.endsWith('.astro')) continue;
  const src = readFileSync(f, 'utf8');
  if (!src.includes('lib/db')) continue;
  if (/prerender\s*=/.test(src)) { console.log('уже SSR:', f); continue; }
  writeFileSync(f, src.replace(/^---\r?\n/, '---\nexport const prerender = false;\n'));
  console.log('SSR включён:', f);
}
