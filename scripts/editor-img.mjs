import { readFileSync, writeFileSync } from 'node:fs';
const f = 'src/pages/admin/editor.astro';
let s = readFileSync(f, 'utf8');
let bad = 0;

const rep = (a, b) => {
  if (!s.includes(a)) { console.log('НЕ НАЙДЕНО:', a.split('\n')[0].slice(0, 55)); bad++; return; }
  s = s.replace(a, b);
  console.log('патч ок');
};

rep(
  "      let activeEl: HTMLElement | null = null;",
  "      let activeEl: HTMLElement | null = null;\n      let activeImg: HTMLImageElement | null = null;"
);

rep(
  "        doc.addEventListener('mousedown', (e) => {\n          if (mode !== 'edit') return;",
  "        doc.addEventListener('mousedown', (e) => {\n          if (mode !== 'edit') return;\n          if ((e.target as HTMLElement).tagName !== 'IMG') clearImg();"
);

rep(
  "        doc.addEventListener('dblclick', (e) => {\n          if (mode !== 'edit') return;",
  "        doc.addEventListener('dblclick', (e) => {\n          if (mode !== 'edit') return;\n          if ((e.target as HTMLElement).tagName === 'IMG') return;"
);

rep(
  "        doc.addEventListener('click', (e) => {\n          if (mode !== 'edit') return;",
  "        doc.addEventListener('click', (e) => {\n          if (mode !== 'edit') return;\n          const img = (e.target as HTMLElement)?.closest?.('img') as HTMLImageElement | null;\n          if (img) { e.preventDefault(); selectImg(img); return; }"
);

rep(
  "      function exec(cmd: string, val?: string) {",
  "      function expandToWord() {\n        if (!range || !range.collapsed) return;\n        const node = range.startContainer;\n        if (node.nodeType !== 3) return;\n        const text = node.textContent ?? '';\n        let a = range.startOffset;\n        let b = a;\n        while (a > 0 && /\\S/.test(text[a - 1])) a--;\n        while (b < text.length && /\\S/.test(text[b])) b++;\n        const r = d()!.createRange();\n        r.setStart(node, a);\n        r.setEnd(node, b);\n        range = r;\n        const sel = frame.contentWindow!.getSelection();\n        sel?.removeAllRanges();\n        sel?.addRange(r);\n      }\n\n      function selectImg(img: HTMLImageElement) {\n        clearImg();\n        activeImg = img;\n        img.style.outline = '3px solid #B88A4A';\n        img.style.outlineOffset = '2px';\n        say('Картинка выбрана: 🖼 заменит её, Delete удалит');\n      }\n\n      function clearImg() {\n        if (activeImg) { activeImg.style.outline = ''; activeImg.style.outlineOffset = ''; }\n        activeImg = null;\n      }\n\n      function exec(cmd: string, val?: string) {"
);

rep(
  "        d()?.execCommand(cmd, false, val ?? null);",
  "        if (['foreColor', 'hiliteColor', 'bold', 'italic', 'underline'].includes(cmd)) expandToWord();\n        d()?.execCommand(cmd, false, val ?? null);"
);

rep(
  "      function insertImage(url: string) {",
  "      function insertImage(url: string) {\n        if (activeImg) {\n          activeImg.src = url;\n          activeImg.removeAttribute('srcset');\n          markDirty();\n          say('Картинка заменена');\n          return;\n        }"
);

rep(
  "          if (e.key === 'Escape') { stopEdit(); doc.getSelection()?.removeAllRanges(); }",
  "          if (e.key === 'Escape') { clearImg(); stopEdit(); doc.getSelection()?.removeAllRanges(); }\n          if ((e.key === 'Delete' || e.key === 'Backspace') && activeImg) { e.preventDefault(); activeImg.remove(); clearImg(); markDirty(); }"
);

rep(
  "        slug = s; dirty = false; range = null; activeEl = null;",
  "        slug = s; dirty = false; range = null; activeEl = null; activeImg = null;"
);

rep(
  "        if (mode === 'preview') stopEdit();",
  "        if (mode === 'preview') { stopEdit(); clearImg(); }"
);

writeFileSync(f, s);
console.log(bad ? 'ПРОБЛЕМ: ' + bad : 'все патчи применены');
