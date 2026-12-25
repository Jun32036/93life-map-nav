#!/usr/bin/env node
// 產生器：輸入地址，產出那個地址的地點與地圖資料
//   node tools/generate.mjs "新竹市東區光復路二段101號"
//   node tools/generate.mjs "某某路1號" --lat 24.79 --lon 120.99     門牌在 OpenStreetMap 查不到時，直接給座標
// 產出（預設放在 profiles/<地址>/，不進版控）：
//   profile.json    原點、定位依據、參數與資料來源
//   places.json     食衣住行育樂的地點，附走路或騎車的距離
//   coverage.json   走路 10 分鐘內能不能滿足生活基本項目，不能的建議交通工具
//   data/           geo.json、landmarks.json、safety.json，格式同 src/data/
//   report.md       給人看的摘要
// 選項：--out <資料夾> --radius 2500 --detail 1000 --walk-min 10 --walk-kmh 4.5
//       --accidents <警政署事故 CSV>（可多個） --refresh（不用快取重抓） --offline（只用快取）
//       --cache <快取資料夾> --date <查詢日期，測試用>
// 會連線到 nominatim.openstreetmap.org、Overpass 鏡像站與 routing.openstreetmap.de，送出的只有地址或座標
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { projector, bbox, client, today } from './gen/util.mjs';
import { geocode, parseAddress } from './gen/geocode.mjs';
import { attach, fetchOsm } from './gen/osm.mjs';
import { buildMapData } from './gen/mapdata.mjs';
import { buildNeeds, NEEDS, KIND } from './gen/needs.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');

function args(argv) {
  const o = { _: [], accidents: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith('--')) { o._.push(a); continue; }
    const k = a.slice(2);
    if (k === 'offline' || k === 'refresh') o[k] = true;
    else if (k === 'accidents') o.accidents.push(argv[++i]);
    else o[k] = argv[++i];
  }
  return o;
}

/* 警政署交通事故 CSV（A1、A2）：每件事故只取第一當事者那一列 */
function readAccidents(files, [s, w, n, e]) {
  const rows = [], months = new Set();
  for (const f of files) {
    const text = fs.readFileSync(f, 'utf8').replace(/^\uFEFF/, ''), lines = text.split(/\r?\n/);
    const cells = line => { const o = []; let c = '', q = false; for (const ch of line) { if (ch === '"') q = !q; else if (ch === ',' && !q) { o.push(c); c = ''; } else c += ch; } o.push(c); return o; };
    const head = cells(lines[0]), at = n => head.indexOf(n), need = ['經度', '緯度', '發生地點', '當事者順位', '發生年度', '發生月份'];
    if (need.some(n => at(n) < 0)) throw new Error(`${f} 不是警政署交通事故資料的格式（缺少欄位：${need.filter(n => at(n) < 0).join('、')}）`);
    for (let i = 1; i < lines.length; i++) {
      const c = cells(lines[i]);
      if (c[at('當事者順位')] !== '1') continue;
      const lat = +c[at('緯度')], lon = +c[at('經度')];
      if (!(lat >= s && lat <= n && lon >= w && lon <= e)) continue;
      rows.push({ lat, lon, loc: c[at('發生地點')] });
      months.add(c[at('發生年度')] + '-' + String(c[at('發生月份')]).padStart(2, '0'));
    }
  }
  const m = [...months].sort();
  return { rows, period: m.length ? (m[0] === m[m.length - 1] ? m[0] : `${m[0]} 至 ${m[m.length - 1]}`) : '' };
}

function report({ profile, coverage, places }) {
  const w = coverage.walk, L = [];
  L.push(`# ${profile.name}`, '');
  L.push(`走路 ${w.minutes} 分鐘（${w.metres} 公尺，時速 ${w.kmh} 公里）內，生活基本項目 ${coverage.verdict.ok} / ${coverage.verdict.total} 項走得到`, '');
  L.push('| 需求 | 基本項目 | 走路範圍內 | 最近的 | 走不到時 |', '|---|---|---|---|---|');
  for (const b of coverage.basics) {
    const near = b.nearest[0] ? `${b.nearest[0].n}，走路 ${b.nearest[0].walk.min} 分` : '—';
    let alt = '';
    if (!b.ok) {
      const s = b.suggest;
      alt = !s ? `${profile.radius / 1000} 公里內 OpenStreetMap 沒有紀錄，待確認` : `建議${s.mode}：${s.n}，騎車約 ${s.moto.min} 分（${(s.moto.m / 1000).toFixed(1)} 公里）${s.bus.length ? `；公車 ${s.bus.join('、')} 可到，班次待確認` : ''}`;
    }
    L.push(`| ${NEEDS[b.need]} | ${b.t} | ${b.ok ? '✓' : '✗'} ${b.walkable} 個${b.min > 1 ? `（至少要 ${b.min} 個）` : ''} | ${near} | ${alt} |`);
  }
  L.push('', '## 走路範圍內的地點', '');
  for (const [need, t] of Object.entries(NEEDS)) {
    const kinds = Object.entries(coverage.needs[need].kinds).map(([k, n]) => `${KIND[k].t} ${n}`).join('、');
    L.push(`- **${t}**：${kinds}`);
  }
  const tr = coverage.transit;
  L.push('', '## 公車', '');
  L.push(tr.stops.length ? `走得到的站牌 ${tr.stops.length} 個，最近的是${tr.stops.slice().sort((a, b) => a.walk.m - b.walk.m)[0].n}（走路 ${tr.stops.slice().sort((a, b) => a.walk.m - b.walk.m)[0].walk.min} 分）` : '走路範圍內 OpenStreetMap 沒有站牌紀錄，待確認');
  if (tr.routes.length) L.push('', `經過的路線：${[...new Set(tr.routes.map(r => r.ref))].sort().join('、')}`);
  L.push('', tr.note);
  L.push('', '## 資料來源與限制', '');
  L.push(`- 原點：${profile.origin.join(', ')}（${profile.locate.precision}；${profile.locate.src}）${profile.locate.note ? '；' + profile.locate.note : ''}`);
  L.push(`- 地點與地圖：OpenStreetMap，${profile.generated} 查詢${profile.osmBase ? `，資料版本 ${profile.osmBase}` : ''}`);
  L.push(`- 距離：routing.openstreetmap.de 的路網距離，${profile.generated} 查詢；騎車時間用汽車路網估算`);
  L.push(`- 事故：${profile.accidents.count ? `警政署交通事故資料 ${profile.accidents.period}，範圍內 ${profile.accidents.count} 件` : '沒有提供事故資料，地圖上不會有易肇事路段'}`);
  L.push('- OpenStreetMap 由志工繪製，小店常有缺漏：「沒有紀錄」不等於「沒有」，每個地點都標了「待實地確認」');
  L.push(`- 共列出 ${places.length} 個地點，見 places.json`, '');
  return L.join('\n');
}

async function main() {
  const o = args(process.argv.slice(2)), address = o._[0];
  if (!address) { console.error('用法：node tools/generate.mjs "<地址>" [--lat <緯度> --lon <經度>] [--out <資料夾>]'); process.exit(1); }
  const radius = +(o.radius || 2500), detail = Math.min(radius, +(o.detail || 1000)), walkMin = +(o['walk-min'] || 10), walkSpeed = +(o['walk-kmh'] || 4.5), date = o.date || today();
  const log = m => console.log(m);
  const net = attach(client({ cacheDir: o.cache || path.join(ROOT, 'tools', '.cache'), offline: !!o.offline, refresh: !!o.refresh, log }), log);

  log('一、定位');
  let locate;
  if (o.lat && o.lon) {
    const ll = [+o.lat, +o.lon];
    if (!(ll[0] > 21.5 && ll[0] < 26.5 && ll[1] > 118 && ll[1] < 122.5)) throw new Error('座標不在台灣範圍內，請確認緯度與經度有沒有對調');
    locate = { ll, precision: '使用者提供的座標', src: '執行時以 --lat --lon 指定', note: '', parsed: parseAddress(address) };
  } else locate = await geocode(address, { net, log });
  const origin = locate.ll, { toM } = projector(origin);
  log(`  ${origin.join(', ')}（${locate.precision}）`);

  log('二、下載 OpenStreetMap 資料');
  const osm = await fetchOsm(net, { box: bbox(origin, radius * 1.1), near: bbox(origin, detail * 1.1) });
  log(`  底圖 ${osm.base.length}、周邊 ${osm.detail.length}、店家 ${osm.poi.length}、公車 ${osm.bus.length} 筆`);

  log('三、地圖資料');
  const accidents = o.accidents.length ? readAccidents(o.accidents, bbox(origin, radius * 1.1)) : null;
  const map = buildMapData({ osm, toM, radius, detail, homeName: locate.parsed?.short || address, accidents, log });

  log('四、食衣住行育樂');
  const { places, coverage } = await buildNeeds({ osm, origin, toM, net, radius, walkMin, walkSpeed, date, log });

  const profile = {
    name: address, origin, locate: { precision: locate.precision, src: locate.src, note: locate.note },
    generated: date, osmBase: osm.osmBase, radius, detail,
    walk: coverage.walk, accidents: { count: map.safety.meta.acc, period: map.safety.meta.period },
    sources: ['OpenStreetMap（© OpenStreetMap contributors，ODbL）', 'routing.openstreetmap.de（路網距離）', ...(accidents ? ['警政署交通事故資料'] : [])],
  };
  const out = path.resolve(o.out || path.join(ROOT, 'profiles', address.replace(/[\\/:*?"<>|\s]/g, '')));
  fs.mkdirSync(path.join(out, 'data'), { recursive: true });
  const write = (f, v) => fs.writeFileSync(path.join(out, f), typeof v === 'string' ? v : JSON.stringify(v, null, f.startsWith('data/') ? 0 : 1) + '\n');
  write('profile.json', profile); write('places.json', places); write('coverage.json', coverage);
  write('data/geo.json', map.geo); write('data/landmarks.json', map.landmarks); write('data/safety.json', map.safety);
  write('report.md', report({ profile, coverage, places }));

  const kb = f => Math.round(fs.statSync(path.join(out, f)).size / 1024);
  log(`\n走路 ${walkMin} 分鐘內，生活基本項目 ${coverage.verdict.ok} / ${coverage.verdict.total} 項走得到`);
  for (const b of coverage.basics) log(`  ${b.ok ? '✓' : '✗'} ${NEEDS[b.need]}｜${b.t}：${b.walkable} 個${b.ok ? '' : b.suggest ? `，建議${b.suggest.mode}到 ${b.suggest.n}（約 ${b.suggest.moto.min} 分）${b.suggest.bus.length ? '，公車 ' + b.suggest.bus.join('、') : ''}` : '，範圍內沒有紀錄'}`);
  log(`\n輸出到 ${path.relative(process.cwd(), out) || '.'}：地點 ${places.length} 個，地圖資料 ${kb('data/geo.json') + kb('data/landmarks.json') + kb('data/safety.json')} KB`);
}

main().catch(e => { console.error('\n' + e.message); process.exit(1); });
