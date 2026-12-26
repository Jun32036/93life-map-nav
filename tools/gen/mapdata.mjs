// OpenStreetMap 原始資料 → 引擎讀的三份地圖資料（格式同 src/data/geo.json、landmarks.json、safety.json）
import crypto from 'node:crypto';
import { dp, pseg, inpoly, area, flat, clipRuns, lineLen } from './util.mjs';

const CLASS = { motorway: 0, motorway_link: 0, trunk: 1, trunk_link: 1, primary: 1, primary_link: 1, secondary: 2, secondary_link: 2, tertiary: 3, tertiary_link: 3, unclassified: 4, residential: 4, living_street: 4, service: 5 };

/* 建築種類與品牌的順序是引擎的對照表，不能改 */
export const KINDS = ['res', 'apt', 'ind', 'sch', 'med', 'cvs', 'shop', 'food', 'bank', 'gov', 'temple', 'fuel', 'learn', 'svc', 'work', 'home', 'laundry', 'pkg'];
export const BRANDS = ['', '7', 'fm', 'hl', 'ok', 'px', 'cf', 'rt', 'cpc', 'fpc', 'mc', 'wat', 'cos', 'kfc', 'mos'];
const BRAND_KEY = [['7-ELEVEN', '7'], ['全家', 'fm'], ['萊爾富', 'hl'], ['OK', 'ok'], ['全聯', 'px'], ['家樂福', 'cf'], ['大潤發', 'rt'], ['中油', 'cpc'], ['台塑', 'fpc'], ['台亞', 'fpc'], ['麥當勞', 'mc'], ['屈臣氏', 'wat'], ['康是美', 'cos'], ['肯德基', 'kfc'], ['摩斯', 'mos']];
const brand = n => { n = n.toUpperCase(); const h = BRAND_KEY.find(([k]) => n.includes(k)); return h ? BRANDS.indexOf(h[1]) : 0; };
const DEFH = { res: 9, apt: 22, ind: 10, sch: 13, med: 16, cvs: 6, shop: 9, food: 7, bank: 13, gov: 13, temple: 9, fuel: 6, learn: 12, svc: 8, work: 16, home: 18, laundry: 6, pkg: 6 };

export function kindOf(t) {
  const s = t.shop, a = t.amenity, b = t.building;
  if (s === 'convenience') return 'cvs';
  if (['supermarket', 'mall', 'department_store'].includes(s)) return 'shop';
  if (['beverages', 'bakery', 'tea', 'greengrocer', 'butcher', 'seafood', 'pastry', 'confectionery'].includes(s)) return 'food';
  if (s === 'chemist') return 'med';
  if (s === 'laundry') return 'laundry';
  if (s) return 'shop';
  if (['restaurant', 'cafe', 'fast_food', 'ice_cream', 'bar', 'marketplace', 'food_court'].includes(a)) return 'food';
  if (['hospital', 'clinic', 'pharmacy', 'dentist', 'doctors', 'veterinary'].includes(a)) return 'med';
  if (a === 'bank') return 'bank';
  if (['post_office', 'townhall', 'police', 'fire_station', 'courthouse', 'community_centre'].includes(a)) return 'gov';
  if (['school', 'kindergarten', 'college', 'university', 'prep_school', 'driving_school'].includes(a)) return 'sch';
  if (a === 'place_of_worship' || ['temple', 'church', 'shrine'].includes(b)) return 'temple';
  if (a === 'fuel') return 'fuel';
  if (['library', 'cinema', 'karaoke_box', 'theatre'].includes(a)) return 'learn';
  if (a === 'bus_station' || b === 'train_station') return 'svc';
  if (b === 'school') return 'sch';
  if (['industrial', 'warehouse', 'storage_tank'].includes(b)) return 'ind';
  if (['apartments', 'dormitory'].includes(b)) return 'apt';
  if (['retail', 'commercial'].includes(b)) return 'shop';
  if (b === 'office') return t.name ? 'gov' : 'res';
  return 'res';
}

/* 轉彎處標示用的地標名稱：統一超商寫法、加上分店名、最長 16 字 */
const AM = new Set(['restaurant', 'bank', 'school', 'fuel', 'fast_food', 'community_centre', 'cafe', 'post_office', 'pharmacy', 'clinic', 'library', 'police', 'kindergarten', 'marketplace', 'bus_station', 'townhall', 'hospital', 'cinema', 'place_of_worship', 'dentist', 'ice_cream', 'karaoke_box', 'driving_school', 'prep_school', 'fire_station', 'college', 'university']);
const TIER_A = new Set(['convenience', 'fuel', 'supermarket', 'fast_food', 'bank', 'post_office', 'police', 'hospital', 'chemist', 'department_store', 'mall']);
const FIX = { '7-Eleven': '7-ELEVEN', '7-ELEVEN': '7-ELEVEN', 全家便利商店: '全家', FamilyMart: '全家', 'Hi-Life': '萊爾富', OK超商: 'OK 超商' };
export function poiName(t) {
  let n = (t.name || t.brand || '').trim();
  if (!n) return '';
  n = (FIX[n] || n).split(' - ')[0];
  let br = (t.branch || '').trim();
  if (br) { br = br.replace(n, '').trim(); if (br && !n.includes(br)) n += ' ' + br; }
  return n.slice(0, 16);
}

/* 多邊形關聯：把外圈的幾段線接成封閉環 */
function rings(rel) {
  const parts = (rel.members || []).filter(m => m.type === 'way' && m.role !== 'inner' && m.geometry).map(m => m.geometry.map(p => [p.lat, p.lon])), out = [];
  const key = p => p[0].toFixed(7) + ',' + p[1].toFixed(7);
  while (parts.length) {
    let cur = parts.pop();
    for (let grown = true; grown && key(cur[0]) !== key(cur[cur.length - 1]);) {
      grown = false;
      for (let i = 0; i < parts.length; i++) {
        const p = parts[i], e = key(cur[cur.length - 1]);
        if (key(p[0]) === e) cur = cur.concat(p.slice(1)); else if (key(p[p.length - 1]) === e) cur = cur.concat(p.slice(0, -1).reverse()); else continue;
        parts.splice(i, 1); grown = true; break;
      }
    }
    if (cur.length > 3 && key(cur[0]) === key(cur[cur.length - 1])) out.push(cur);
  }
  return out;
}

export function buildMapData({ osm, toM, radius, detail, homeName, accidents = null, log = () => {} }) {
  const R = radius * 1.08, xy = g => g.map(p => toM(p.lat, p.lon));
  const inBox = (p, r) => Math.abs(p[0]) <= r && Math.abs(p[1]) <= r;

  /* ---------- 底圖：道路、鐵路、水、綠地、路名、紅綠燈 ---------- */
  const r = [], rl = [], w = [], wl = [], g = [], sig = [], mw = [], pd = [], named = new Map();
  const poly = (ll, tol, min) => {
    let pts = ll.map(p => toM(p[0], p[1]));
    if (pts.length < 4 || !pts.some(p => inBox(p, R))) return null;
    if (ll[0][0] !== ll[ll.length - 1][0] || ll[0][1] !== ll[ll.length - 1][1]) return null;   // 沒有封閉的不是面
    if (area(pts) < min) return null;
    pts = dp(pts, tol);
    const f = flat(pts.slice(0, -1));
    return f.length >= 6 ? f : null;
  };
  for (const e of osm.base) {
    const t = e.tags || {};
    if (e.type === 'node') { if (t.highway === 'traffic_signals') { const p = toM(e.lat, e.lon); if (inBox(p, R)) sig.push(Math.round(p[0]), Math.round(p[1])); } continue; }
    const isWater = t.natural === 'water', isGreen = t.leisure || t.landuse || t.natural === 'wood';
    if (e.type === 'relation') {
      if (isWater || t.leisure === 'park') for (const ring of rings(e)) { const f = poly(ring, isWater ? 2 : 2.5, isWater ? 150 : 300); if (f) (isWater ? w : g).push(f); }
      continue;
    }
    if (!e.geometry) continue;
    const pts = xy(e.geometry);
    if (t.highway) {
      const cl = CLASS[t.highway];
      for (const run of clipRuns(pts, R)) {
        if (t.highway === 'pedestrian' || t.highway === 'living_street') { if (run.some(p => inBox(p, detail))) pd.push(flat(dp(run, 1.5))); }
        if (cl === undefined) continue;
        const f = flat(dp(run, cl <= 1 ? 1.5 : 2));
        if (f.length < 4) continue;
        r.push([cl, ...f]);
        if (cl === 0 || t.highway.startsWith('trunk') || t.motorroad === 'yes') mw.push(flat(dp(run, 1)));
        if (t.name) { if (!named.has(t.name)) named.set(t.name, { cl, runs: [] }); const n = named.get(t.name); n.cl = Math.min(n.cl, cl); n.runs.push(run); }
      }
    } else if (t.railway) clipRuns(pts, R).forEach(run => rl.push(flat(dp(run, 2))));
    else if (t.waterway) clipRuns(pts, R).forEach(run => wl.push(flat(dp(run, 2.5))));
    else if (isWater || isGreen) { const f = poly(e.geometry.map(p => [p.lat, p.lon]), isWater ? 2 : 2.5, isWater ? 150 : 300); if (f) (isWater ? w : g).push(f); }
  }
  /* 路名：每 900 公尺放一個，最多 4 個，放在路段上 */
  const l = [];
  for (const [name, n] of named) {
    const total = n.runs.reduce((s, a) => s + lineLen(a), 0);
    if (total < (n.cl >= 4 ? 60 : 30)) continue;
    const k = Math.max(1, Math.min(4, Math.round(total / 900)));
    for (let i = 0; i < k; i++) {
      let at = total * (i + .5) / k;
      for (const a of n.runs) {
        const len = lineLen(a);
        if (at > len) { at -= len; continue; }
        for (let j = 1; j < a.length; j++) {
          const d = Math.hypot(a[j][0] - a[j - 1][0], a[j][1] - a[j - 1][1]);
          if (at > d) { at -= d; continue; }
          const u = d ? at / d : 0;
          l.push([name, Math.round(a[j - 1][0] + (a[j][0] - a[j - 1][0]) * u), Math.round(a[j - 1][1] + (a[j][1] - a[j - 1][1]) * u), n.cl]);
          break;
        }
        break;
      }
    }
  }

  /* ---------- 住處周邊：巷弄、人行道、行穿線、建築 ---------- */
  const sw = [], cx = [];
  let blds = [];
  const hashH = id => (parseInt(crypto.createHash('md5').update(String(id)).digest('hex').slice(0, 4), 16) % 37) / 100;
  const addBuilding = (id, t, ll) => {
    let pts = ll.map(p => toM(p[0], p[1]));
    if (pts.length < 4) return;
    pts = pts.slice(0, -1);
    const c = [pts.reduce((s, p) => s + p[0], 0) / pts.length, pts.reduce((s, p) => s + p[1], 0) / pts.length];
    if (!inBox(c, detail)) return;
    const ar = area(pts);
    if (ar < 14) return;
    pts = dp([...pts, pts[0]], ar < 2500 ? .9 : 1.8).slice(0, -1);
    if (pts.length < 3) return;
    const k = kindOf(t), lv = parseFloat(t['building:levels']);
    const h = t.building === 'storage_tank' ? 9 : lv ? lv * 3.3 : DEFH[k] * (.82 + hashH(id));
    blds.push({ pts, k, h: Math.min(60, h), n: (t.name || '').trim(), c, ar, pri: t.name ? 1 : 0, br: brand(t.name || '') });
  };
  for (const e of osm.detail) {
    const t = e.tags || {};
    if (e.type === 'relation') { if (t.building) rings(e).forEach(ring => addBuilding(e.id, t, ring)); continue; }
    if (!e.geometry) continue;
    if (t.building) { addBuilding(e.id, t, e.geometry.map(p => [p.lat, p.lon])); continue; }
    const pts = xy(e.geometry);
    if (t.highway === 'service') clipRuns(pts, detail * 1.05).forEach(run => { const f = flat(dp(run, 2)); if (f.length >= 4) r.push([5, ...f]); });
    else if (t.highway === 'footway' && t.footway === 'sidewalk') clipRuns(pts, detail).forEach(run => sw.push(flat(dp(run, 1.5))));
    else if (t.highway === 'footway' && t.footway === 'crossing') clipRuns(pts, detail).forEach(run => cx.push(flat(dp(run, 5))));
  }

  /* ---------- 地標（轉彎處標示用）：周邊全部，外圍只留超商、加油站這類醒目的 ---------- */
  const lm = [], seen = new Set(), raw = new Map();
  for (const e of osm.poi) {
    const t = e.tags || {}, lat = e.lat ?? e.center?.lat, lon = e.lon ?? e.center?.lon;
    if (lat == null) continue;
    const [x, y] = toM(lat, lon);
    if (!inBox([x, y], R)) continue;
    if (!('shop' in t) && !AM.has(t.amenity)) continue;
    if (t.shop === 'vacant' || t.shop === 'no') continue;
    const n = poiName(t);
    if (!n) continue;
    const a = TIER_A.has(t.shop || t.amenity) ? 1 : 0;
    if (!a && !inBox([x, y], detail * 1.5)) continue;
    const key = n + '|' + Math.round(x / 15) + '|' + Math.round(y / 15);
    if (seen.has(key)) continue;
    seen.add(key);
    lm.push([Math.round(x), Math.round(y), n, a]);
    raw.set(lm.length - 1, t);
  }

  /* ---------- 把店家對到建築；沒有建築輪廓的，沿路的方向補一棟 ---------- */
  const grid = new Map(), cell = (x, y) => Math.floor(x / 60) + ',' + Math.floor(y / 60);
  const index = (b, i) => { const xs = b.pts.map(p => p[0]), ys = b.pts.map(p => p[1]); for (let gx = Math.floor(Math.min(...xs) / 60); gx <= Math.floor(Math.max(...xs) / 60); gx++) for (let gy = Math.floor(Math.min(...ys) / 60); gy <= Math.floor(Math.max(...ys) / 60); gy++) { const k = gx + ',' + gy; if (!grid.has(k)) grid.set(k, []); grid.get(k).push(i); } };
  blds.forEach(index);
  const segs = new Map();
  for (const a of r) {
    if (a[0] > 4) continue;
    for (let i = 1; i < a.length - 2; i += 2) for (let gx = Math.floor(Math.min(a[i], a[i + 2]) / 80) - 1; gx <= Math.floor(Math.max(a[i], a[i + 2]) / 80) + 1; gx++) for (let gy = Math.floor(Math.min(a[i + 1], a[i + 3]) / 80) - 1; gy <= Math.floor(Math.max(a[i + 1], a[i + 3]) / 80) + 1; gy++) { const k = gx + ',' + gy; if (!segs.has(k)) segs.set(k, []); segs.get(k).push([a[i], a[i + 1], a[i + 2], a[i + 3]]); }
  }
  const roadAngle = (x, y) => { let best = null; for (const s of segs.get(Math.floor(x / 80) + ',' + Math.floor(y / 80)) || []) { const d = pseg(x, y, ...s); if (!best || d < best[0]) best = [d, Math.atan2(s[3] - s[1], s[2] - s[0])]; } return best ? best[1] : 0; };
  const pois = lm.map((p, i) => ({ x: p[0], y: p[1], n: p[2], k: kindOf(raw.get(i)), pri: p[3] ? 2 : 1, br: brand(p[2]) })).filter(p => inBox([p.x, p.y], detail));
  pois.push({ x: 0, y: 0, n: homeName, k: 'home', pri: 4, br: 0, home: true });
  let synth = 0;
  for (const p of pois.sort((a, b) => b.pri - a.pri)) {
    const cand = new Set();
    for (let gx = -1; gx <= 1; gx++) for (let gy = -1; gy <= 1; gy++) (grid.get((Math.floor(p.x / 60) + gx) + ',' + (Math.floor(p.y / 60) + gy)) || []).forEach(i => cand.add(i));
    let hit = null, near = null;
    for (const i of cand) {
      const b = blds[i];
      if (inpoly(p.x, p.y, b.pts)) { hit = i; break; }
      let d = Infinity;
      for (let j = 0; j < b.pts.length; j++) d = Math.min(d, pseg(p.x, p.y, ...b.pts[j], ...b.pts[(j + 1) % b.pts.length]));
      if (d <= 10 && (!near || d < near[0])) near = [d, i];
    }
    const i = hit ?? (near ? near[1] : null);
    if (i != null && blds[i].ar < 6000) {
      const b = blds[i];
      if (p.pri > b.pri || !b.n) { if (['res', 'apt', 'ind'].includes(b.k) || p.pri > b.pri) { b.k = p.k; b.br = p.br; } b.n = p.n; b.pri = p.pri; }
    } else if (i != null && blds[i].n && !p.home) { /* 大型建物（學校、廠房）裡的附屬點不另立招牌 */ } else {
      const ang = roadAngle(p.x, p.y), [bw, bd] = p.home ? [16, 9] : [9, 7], c = Math.cos(ang), s = Math.sin(ang);
      const pts = [[-bw / 2, -bd / 2], [bw / 2, -bd / 2], [bw / 2, bd / 2], [-bw / 2, bd / 2]].map(([u, v]) => [p.x + u * c - v * s, p.y + u * s + v * c]);
      blds.push({ pts, k: p.k, h: DEFH[p.k], n: p.n, c: [p.x, p.y], ar: bw * bd, pri: p.pri, br: p.br });
      index(blds[blds.length - 1], blds.length - 1); synth++;
    }
  }
  const names = [], nidx = new Map();
  const b = blds.map(bl => {
    const n = bl.n.slice(0, 16);
    let ni = -1;
    if (n) { if (!nidx.has(n)) { nidx.set(n, names.length); names.push(n); } ni = nidx.get(n); }
    return [Math.round(bl.h), KINDS.indexOf(bl.k), bl.br, ni, n ? bl.pri : 0, ...flat(bl.pts)];
  });

  /* ---------- 易肇事路段與熱點（有給事故資料才有） ---------- */
  let hot = [], hs = [], meta = { acc: 0, period: '' };
  if (accidents && accidents.rows.length) ({ hot, hs } = hotRoads(r, accidents.rows.map(a => [...toM(a.lat, a.lon), a.loc]).filter(a => inBox(a, R)))), meta = { acc: accidents.rows.filter(a => inBox(toM(a.lat, a.lon), R)).length, period: accidents.period };

  log(`  道路 ${r.length} 段、路名 ${l.length}、紅綠燈 ${sig.length / 2}、建築 ${b.length}（補畫 ${synth}）、地標 ${lm.length}、綠地 ${g.length}、水域 ${w.length + wl.length}`);
  return {
    geo: { r, rl, b: [], g, w, wl, l },
    landmarks: { p: lm, s: sig },
    safety: { mw, b, n: names, k: KINDS, br: BRANDS, hot, hs, pm: [], sw, cx, pd, meta },
  };
}

/* 每 25 公尺一小段，20 公尺內事故 4 件以上標淡紅、7 件以上標深一級；32 公尺內 6 件以上聚成一個熱點 */
function hotRoads(roads, acc) {
  const ag = new Map(), key = (x, y) => Math.floor(x / 50) + ',' + Math.floor(y / 50);
  acc.forEach(a => { const k = key(a[0], a[1]); if (!ag.has(k)) ag.set(k, []); ag.get(k).push(a); });
  const near = (ax, ay, bx, by, rad) => { let n = 0; for (let gx = Math.floor((Math.min(ax, bx) - rad) / 50); gx <= Math.floor((Math.max(ax, bx) + rad) / 50); gx++) for (let gy = Math.floor((Math.min(ay, by) - rad) / 50); gy <= Math.floor((Math.max(ay, by) + rad) / 50); gy++) for (const a of ag.get(gx + ',' + gy) || []) if (pseg(a[0], a[1], ax, ay, bx, by) <= rad) n++; return n; };
  const hot = [];
  for (const a of roads) {
    if (a[0] < 1 || a[0] > 4) continue;
    const res = [[a[1], a[2]]];
    for (let i = 3; i < a.length; i += 2) { const [x0, y0] = [a[i - 2], a[i - 1]], n = Math.max(1, Math.ceil(Math.hypot(a[i] - x0, a[i + 1] - y0) / 25)); for (let k = 1; k <= n; k++) res.push([x0 + (a[i] - x0) * k / n, y0 + (a[i + 1] - y0) * k / n]); }
    let cur = null;
    for (let i = 1; i < res.length; i++) {
      const c = near(...res[i - 1], ...res[i], 20), lvl = c >= 7 ? 2 : c >= 4 ? 1 : 0, p0 = res[i - 1].map(Math.round), p1 = res[i].map(Math.round);
      if (!lvl) { cur = null; continue; }
      if (cur && cur[1] === lvl && cur[cur.length - 2] === p0[0] && cur[cur.length - 1] === p0[1]) cur.push(...p1); else { cur = [a[0], lvl, ...p0, ...p1]; hot.push(cur); }
    }
  }
  const used = new Uint8Array(acc.length), hs = [];
  const idx = new Map(); acc.forEach((a, i) => { const k = key(a[0], a[1]); if (!idx.has(k)) idx.set(k, []); idx.get(k).push(i); });
  const neigh = i => { const [x, y] = acc[i], o = []; for (let gx = Math.floor((x - 32) / 50); gx <= Math.floor((x + 32) / 50); gx++) for (let gy = Math.floor((y - 32) / 50); gy <= Math.floor((y + 32) / 50); gy++) for (const j of idx.get(gx + ',' + gy) || []) if (!used[j] && Math.hypot(acc[j][0] - x, acc[j][1] - y) <= 32) o.push(j); return o; };
  for (;;) {
    let best = null;
    for (let i = 0; i < acc.length; i++) { if (used[i]) continue; const n = neigh(i); if (!best || n.length > best.length) best = n; }
    if (!best || best.length < 6) break;
    best.forEach(j => used[j] = 1);
    const count = new Map(); best.forEach(j => { const n = String(acc[j][2] || '').replace(/^.{2}[縣市].{1,3}[鄉鎮市區]/, '').replace(/[(（].*$/, '').slice(0, 14); count.set(n, (count.get(n) || 0) + 1); });
    hs.push([Math.round(best.reduce((s, j) => s + acc[j][0], 0) / best.length), Math.round(best.reduce((s, j) => s + acc[j][1], 0) / best.length), best.length, [...count].sort((a, b) => b[1] - a[1])[0][0]]);
  }
  return { hot, hs };
}
