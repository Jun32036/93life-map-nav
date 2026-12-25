// 產生器共用：座標換算、幾何、帶快取的連線
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

export const ER = 6378137;

/* 以原點為中心的公尺座標，和 src/profile/origin.js 的算法一致 */
export function projector([lat0, lon0]) {
  const kc = Math.cos(lat0 * Math.PI / 180);
  return {
    toM: (lat, lon) => [(lon - lon0) * Math.PI / 180 * ER * kc, (lat - lat0) * Math.PI / 180 * ER],
    toLL: (x, y) => [lat0 + y / ER * 180 / Math.PI, lon0 + x / (ER * kc) * 180 / Math.PI],
  };
}

/* [南, 西, 北, 東] */
export function bbox([lat, lon], r) {
  const dy = r / ER * 180 / Math.PI, dx = dy / Math.cos(lat * Math.PI / 180);
  return [lat - dy, lon - dx, lat + dy, lon + dx].map(v => +v.toFixed(6));
}

/* Douglas–Peucker 簡化 */
export function dp(pts, tol) {
  if (pts.length < 3) return pts;
  const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1;
  const st = [[0, pts.length - 1]];
  while (st.length) {
    const [a, b] = st.pop(), ax = pts[a][0], ay = pts[a][1], dx = pts[b][0] - ax, dy = pts[b][1] - ay, l = Math.hypot(dx, dy);
    let m = 0, k = -1;
    for (let i = a + 1; i < b; i++) {
      const d = l ? Math.abs((pts[i][0] - ax) * dy - (pts[i][1] - ay) * dx) / l : Math.hypot(pts[i][0] - ax, pts[i][1] - ay);
      if (d > m) { m = d; k = i; }
    }
    if (m > tol) { keep[k] = 1; st.push([a, k], [k, b]); }
  }
  return pts.filter((_, i) => keep[i]);
}

export function pseg(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / l2));
  return Math.hypot(px - ax - dx * t, py - ay - dy * t);
}

export function inpoly(x, y, poly) {
  let c = false;
  for (let i = 0, n = poly.length; i < n; i++) {
    const [x1, y1] = poly[i], [x2, y2] = poly[(i + 1) % n];
    if ((y1 > y) !== (y2 > y) && x < (x2 - x1) * (y - y1) / (y2 - y1) + x1) c = !c;
  }
  return c;
}

export function area(poly) {
  let s = 0;
  for (let i = 0, n = poly.length; i < n; i++) s += poly[i][0] * poly[(i + 1) % n][1] - poly[(i + 1) % n][0] * poly[i][1];
  return Math.abs(s) / 2;
}

export const lineLen = pts => pts.reduce((s, p, i) => i ? s + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0, 0);

/* 四捨五入成整數公尺並攤平：[[x,y],…] → [x,y,…]，相鄰重複的點去掉 */
export function flat(pts) {
  const f = [];
  for (const [x, y] of pts) {
    const rx = Math.round(x), ry = Math.round(y);
    if (f.length && f[f.length - 2] === rx && f[f.length - 1] === ry) continue;
    f.push(rx, ry);
  }
  return f;
}

/* 把折線切成落在方框內的幾段（框外的點丟掉，跨框的線段保留到框外第一個點） */
export function clipRuns(pts, r) {
  const inside = p => Math.abs(p[0]) <= r && Math.abs(p[1]) <= r, runs = [];
  let cur = null;
  for (let i = 0; i < pts.length; i++) {
    if (inside(pts[i])) {
      if (!cur) { cur = i && !inside(pts[i - 1]) ? [pts[i - 1]] : []; runs.push(cur); }
      cur.push(pts[i]);
    } else if (cur) { cur.push(pts[i]); cur = null; }
  }
  return runs.filter(a => a.length > 1);
}

export const today = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Taipei' });
const sleep = ms => new Promise(r => setTimeout(r, ms));

/* 帶快取的連線。同一個請求只連一次；offline 時快取沒有就直接失敗
   key：快取用的鍵，給「同一個查詢可以問不同鏡像站」的情況
   不送任何識別使用者的資訊，User-Agent 只有工具名稱 */
export function client({ cacheDir, offline = false, refresh = false, log = () => {} }) {
  fs.mkdirSync(cacheDir, { recursive: true });
  const last = {}, UA = 'address-map-generator/0.1';
  async function request(tag, url, { key, body, gap = 0, check = t => t.trimStart().startsWith('{') || t.trimStart().startsWith('['), tries = 3, timeout = 120000 } = {}) {
    const file = path.join(cacheDir, tag + '-' + crypto.createHash('sha1').update(key || url + '\n' + (body || '')).digest('hex').slice(0, 16) + '.json');
    if (!refresh && fs.existsSync(file)) return fs.readFileSync(file, 'utf8');
    if (offline) throw new Error(`離線模式下沒有這筆快取：${tag} ${url.slice(0, 90)}`);
    const host = new URL(url).host;
    let err;
    for (let i = 0; i < tries; i++) {
      const wait = (last[host] || 0) + gap - Date.now();
      if (wait > 0) await sleep(wait);
      if (i) await sleep(2500 * i);
      last[host] = Date.now();
      try {
        const res = await fetch(url, {
          method: body ? 'POST' : 'GET', signal: AbortSignal.timeout(timeout),
          headers: { 'User-Agent': UA, 'Accept-Language': 'zh-TW', ...(body ? { 'Content-Type': 'application/x-www-form-urlencoded' } : {}) }, body,
        });
        const text = await res.text();
        last[host] = Date.now();
        if (res.ok && check(text)) { fs.writeFileSync(file, text); return text; }
        err = new Error(`${host} 回應 ${res.status}`);
      } catch (e) { err = new Error(`${host} 連不上（${e.name === 'TimeoutError' ? '逾時' : e.cause?.code || e.message}）`); }
      if (i < tries - 1) log(`  ${err.message}，重試`);
    }
    throw err;
  }
  return { request, json: async (...a) => JSON.parse(await request(...a)) };
}
