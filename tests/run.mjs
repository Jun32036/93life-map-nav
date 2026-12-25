#!/usr/bin/env node
// 跑 tests/suites 裡的檢查，和 baseline.json 記錄的已知失敗比對
//   node tests/run.mjs                 全部
//   node tests/run.mjs quests nav      只跑檔名含這些字的
//   node tests/run.mjs --jobs 8        同時跑幾個（預設 4，太多容易逾時）
//   node tests/run.mjs --update        把這次的失敗寫成新的 baseline
import { spawn } from 'node:child_process';
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const DIR = dirname(fileURLToPath(import.meta.url));
const OUT = join(DIR, '.out', 'logs');
mkdirSync(OUT, { recursive: true });
const args = process.argv.slice(2);
const flag = n => { const i = args.indexOf(n); return i < 0 ? null : args.splice(i, 2)[1]; };
const jobs = +(flag('--jobs') || 4);
const update = args.includes('--update');
const want = args.filter(a => !a.startsWith('--'));
const BASE = join(DIR, 'baseline.json');
const known = JSON.parse(readFileSync(BASE, 'utf8'));
const suites = readdirSync(join(DIR, 'suites')).filter(f => f.endsWith('.js') && (!want.length || want.some(w => f.includes(w)))).sort();

const id = line => line.replace(/^(PASS|FAIL) /, '').split('  → ')[0].split(' ')[0];
function run(file) {
  return new Promise(done => {
    const p = spawn(process.execPath, [join(DIR, 'suites', file)], { cwd: DIR });
    let out = '';
    p.stdout.on('data', d => (out += d));
    p.stderr.on('data', d => (out += d));
    const timer = setTimeout(() => p.kill('SIGKILL'), 420000);
    p.on('close', () => {
      clearTimeout(timer);
      writeFileSync(join(OUT, file.replace(/\.js$/, '.log')), out);
      const lines = out.split('\n');
      const fail = lines.filter(l => l.startsWith('FAIL ')).map(id);
      done({ file, pass: lines.filter(l => l.startsWith('PASS ')).length, fail, crash: /HARNESS ERROR|Error: |^\s+at /m.test(out) && !/passed|ALL PASS|FAILED/.test(out) });
    });
  });
}

const queue = suites.slice(), results = [];
await Promise.all(Array.from({ length: Math.min(jobs, queue.length) }, async () => {
  while (queue.length) {
    const r = await run(queue.shift());
    results.push(r);
    const exp = known[r.file] || [];
    const fresh = r.fail.filter(f => !exp.includes(f)), fixed = exp.filter(f => !r.fail.includes(f));
    r.bad = r.crash || fresh.length > 0 || r.pass + r.fail.length === 0;
    console.log(`${r.bad ? '✗' : '✓'} ${r.file}  ${r.pass} 過` + (r.fail.length ? `，${r.fail.length} 未過` : '') +
      (r.crash ? '，中途出錯' : '') + (fresh.length ? `，新的失敗：${fresh.join(' ')}` : '') + (fixed.length ? `，已修好：${fixed.join(' ')}` : ''));
  }
}));

if (update) {
  const next = want.length ? known : {};
  for (const r of results) { if (r.fail.length) next[r.file] = r.fail; else delete next[r.file]; }
  writeFileSync(BASE, JSON.stringify(Object.fromEntries(Object.entries(next).sort()), null, 1) + '\n');
  console.log('baseline.json 已更新');
}
const bad = results.filter(r => r.bad);
console.log(`\n${results.length} 組，${results.reduce((a, r) => a + r.pass, 0)} 項通過，` +
  `${results.reduce((a, r) => a + r.fail.length, 0)} 項未過（已知 ${Object.values(known).flat().length} 項），紀錄在 tests/.out/logs`);
process.exit(bad.length && !update ? 1 : 0);
