#!/usr/bin/env node
// 把 src/ 的模組組成單一檔案的 index.html（不需要安裝任何套件）
//   node build.mjs                    寫出 index.html（GitHub Pages 用，含 noindex）
//   node build.mjs --check            只檢查 index.html 是否與 src/ 一致，不一致時結束碼為 1
//   node build.mjs --artifact <path>  另外寫出不含 noindex 的版本（Claude artifact 用）
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = dirname(fileURLToPath(import.meta.url));
const SRC = join(ROOT, 'src');
const OUT = join(ROOT, 'index.html');
const ROBOTS = '<meta name="robots" content="noindex,nofollow,noarchive">\n';

const read = p => readFileSync(join(SRC, p), 'utf8');

export function build({ hosted = true } = {}) {
  const used = [];
  let html = read('index.html').replace(/@@include\(([^)]+)\)@@/g, (_, p) => {
    used.push(p);
    const text = read(p);
    if (!text.endsWith('\n')) throw new Error(`${p} 結尾要有換行`);
    return text.slice(0, -1);
  });
  if (!html.includes(ROBOTS)) throw new Error('src/index.html 找不到 robots 那一行');
  if (!hosted) html = html.replace(ROBOTS, '');
  return { html, used };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const { html, used } = build();
  if (args.includes('--check')) {
    const same = readFileSync(OUT, 'utf8') === html;
    console.log(same ? 'index.html 與 src/ 一致' : 'index.html 與 src/ 不一致，請執行 node build.mjs');
    process.exit(same ? 0 : 1);
  }
  writeFileSync(OUT, html);
  console.log(`index.html：${used.length} 個模組，${html.length.toLocaleString()} 字元`);
  const i = args.indexOf('--artifact');
  if (i >= 0) {
    if (!args[i + 1]) throw new Error('--artifact 後面要接輸出路徑');
    writeFileSync(args[i + 1], build({ hosted: false }).html);
    console.log(`${args[i + 1]}：不含 noindex 的版本`);
  }
}
