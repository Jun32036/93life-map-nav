// 食衣住行育樂：把 OpenStreetMap 的店家分到六類，算走路到不到得了，到不了的建議交通工具
import { table } from './osm.mjs';
import { poiName } from './mapdata.mjs';

export const NEEDS = { food: '食', clothing: '衣', housing: '住', transport: '行', care: '育', leisure: '樂' };

/* 種類：歸屬的需求、名稱、圖示（src/engine/icons.json 裡有的）、對應的 OpenStreetMap 標籤 */
export const KIND = {
  meal: { need: 'food', t: '餐廳小吃', i: 'restaurant', amenity: ['restaurant', 'fast_food', 'food_court'] },
  grocery: { need: 'food', t: '超市超商', i: 'local_grocery_store', shop: ['supermarket', 'convenience', 'greengrocer', 'butcher', 'seafood'], amenity: ['marketplace'] },
  drink: { need: 'food', t: '飲料烘焙', i: 'free_breakfast', shop: ['beverages', 'tea', 'bubble_tea', 'coffee', 'bakery', 'pastry'], amenity: ['cafe'] },
  laundry: { need: 'clothing', t: '洗衣', i: 'local_laundry_service', shop: ['laundry', 'dry_cleaning'] },
  clothes: { need: 'clothing', t: '服飾鞋子', i: 'shopping_bag', shop: ['clothes', 'shoes', 'boutique', 'tailor', 'fashion_accessories'] },
  hair: { need: 'clothing', t: '理髮', i: 'storefront', shop: ['hairdresser'] },
  daily: { need: 'housing', t: '日用五金', i: 'shopping_cart', shop: ['variety_store', 'hardware', 'doityourself', 'houseware', 'chemist', 'department_store', 'mall', 'general', 'furniture', 'electronics'] },
  money: { need: 'housing', t: '銀行提款', i: 'account_balance', amenity: ['bank', 'atm'] },
  post: { need: 'housing', t: '郵局', i: 'local_post_office', amenity: ['post_office'] },
  bus: { need: 'transport', t: '公車站', i: 'directions_bus', highway: ['bus_stop'], amenity: ['bus_station'] },
  rail: { need: 'transport', t: '火車與捷運站', i: 'directions_bus', railway: ['station', 'halt'] },
  ubike: { need: 'transport', t: '公共自行車', i: 'directions_bike', amenity: ['bicycle_rental'] },
  fuel: { need: 'transport', t: '加油站', i: 'local_gas_station', amenity: ['fuel'] },
  repair: { need: 'transport', t: '機車與自行車行', i: 'two_wheeler', shop: ['motorcycle', 'motorcycle_repair', 'bicycle'] },
  clinic: { need: 'care', t: '診所醫院', i: 'local_hospital', amenity: ['clinic', 'doctors', 'hospital', 'dentist'] },
  pharmacy: { need: 'care', t: '藥局', i: 'local_pharmacy', amenity: ['pharmacy'] },
  study: { need: 'care', t: '圖書與文具', i: 'local_library', amenity: ['library'], shop: ['books', 'stationery', 'copyshop'] },
  park: { need: 'leisure', t: '公園', i: 'park', leisure: ['park', 'garden', 'playground'] },
  sport: { need: 'leisure', t: '運動', i: 'directions_walk', leisure: ['sports_centre', 'fitness_centre', 'pitch', 'swimming_pool', 'track', 'stadium'] },
  fun: { need: 'leisure', t: '娛樂展覽', i: 'celebration', amenity: ['cinema', 'theatre', 'karaoke_box'], leisure: ['bowling_alley', 'amusement_arcade'], tourism: ['museum', 'gallery', 'zoo', 'theme_park'] },
};

/* 生活基本項目：走路範圍內至少要有幾個 */
export const BASICS = [
  { k: 'meal', need: 'food', t: '吃正餐', kinds: ['meal'], min: 3 },
  { k: 'grocery', need: 'food', t: '買食物與日用品', kinds: ['grocery'], min: 1 },
  { k: 'laundry', need: 'clothing', t: '洗衣服', kinds: ['laundry'], min: 1 },
  { k: 'daily', need: 'housing', t: '買五金與生活用品', kinds: ['daily'], min: 1 },
  { k: 'money', need: 'housing', t: '提款與郵寄', kinds: ['money', 'post'], min: 1 },
  { k: 'transit', need: 'transport', t: '搭公車或火車', kinds: ['bus', 'rail'], min: 1 },
  { k: 'health', need: 'care', t: '看診與拿藥', kinds: ['clinic', 'pharmacy'], min: 1 },
  { k: 'leisure', need: 'leisure', t: '運動與休閒', kinds: ['park', 'sport', 'fun'], min: 1 },
];

const LOOKUP = {};
for (const [k, v] of Object.entries(KIND)) for (const key of ['shop', 'amenity', 'leisure', 'tourism', 'highway', 'railway']) (v[key] || []).forEach(val => LOOKUP[key + '=' + val] = k);
const kindFor = t => { for (const key of ['shop', 'amenity', 'highway', 'railway', 'leisure', 'tourism']) if (t[key] && LOOKUP[key + '=' + t[key]]) return LOOKUP[key + '=' + t[key]]; return null; };

const addr = t => t['addr:full'] || [t['addr:street'], t['addr:housenumber']].filter(Boolean).join('') || '';
const UNNAMED = new Set(['laundry', 'money', 'post', 'ubike', 'fuel', 'park', 'sport', 'pharmacy']);

export async function buildNeeds({ osm, origin, toM, net, radius, walkMin, walkSpeed, date, log = () => {} }) {
  const limit = walkMin * walkSpeed * 1000 / 60;   // 走路範圍，路網距離（公尺）
  const src = `OpenStreetMap，${date} 查詢`;

  /* ---------- 分類 ---------- */
  const all = [], seen = new Set();
  for (const e of osm.poi) {
    const t = e.tags || {}, kind = kindFor(t);
    if (!kind) continue;
    if (t.shop === 'vacant' || t.disused === 'yes' || t.abandoned === 'yes' || t.access === 'private') continue;
    if (kind === 'sport' && t.leisure === 'pitch' && !t.name) continue;
    const lat = e.lat ?? e.center?.lat, lon = e.lon ?? e.center?.lon;
    if (lat == null) continue;
    let n = kind === 'bus' || kind === 'rail' ? (t.name || '').trim() : poiName(t);
    if (!n && kind === 'money' && t.operator) n = t.operator + (t.amenity === 'atm' ? ' ATM' : '');
    if (!n) { if (!UNNAMED.has(kind)) continue; n = KIND[kind].t + '（OpenStreetMap 沒有記名稱）'; }
    const [x, y] = toM(lat, lon), d = Math.hypot(x, y);
    if (d > radius) continue;
    const key = kind + '|' + n + '|' + Math.round(x / 40) + '|' + Math.round(y / 40);
    if (seen.has(key)) continue;
    seen.add(key);
    all.push({ osm: `${e.type}/${e.id}`, n, kind, need: KIND[kind].need, ll: [+lat.toFixed(6), +lon.toFixed(6)], x: Math.round(x), y: Math.round(y), line: Math.round(d), a: addr(t), hours: t.opening_hours || '', tags: t });
  }

  /* ---------- 路網距離：每種取直線距離在走路範圍內的（最多 25 個），外加範圍外最近的 4 個 ---------- */
  const pick = [];
  for (const k of Object.keys(KIND)) {
    const list = all.filter(p => p.kind === k).sort((a, b) => a.line - b.line);
    pick.push(...list.filter(p => p.line <= limit).slice(0, 25), ...list.filter(p => p.line > limit).slice(0, 4));
  }
  log(`  ${all.length} 個地點分到六類，其中 ${pick.length} 個要算路網距離`);
  /* 走路距離取步行路網與車行路網中較短的：車能走的一般道路人也能走，避免原點被吸附到不通的小徑而繞遠 */
  const foot = await table(net, 'foot', origin, pick.map(p => p.ll)), car = await table(net, 'car', origin, pick.map(p => p.ll));
  pick.forEach((p, i) => {
    const f = foot[i].m == null ? Infinity : foot[i].m + foot[i].snap, c = car[i].m == null ? Infinity : car[i].m + car[i].snap, m = Math.min(f, c);
    p.walk = m === Infinity ? null : { m: Math.round(m), min: Math.max(1, Math.round(m / (walkSpeed * 1000 / 60))) };
    if (car[i].m != null) p.ride = { m: Math.round(car[i].m), min: Math.max(1, Math.round(car[i].s / 60)) };
  });
  const inWalk = p => p.walk && p.walk.m <= limit;

  /* ---------- 公車：走得到的站牌，與經過的路線 ---------- */
  const node = new Map();
  osm.bus.filter(e => e.type === 'node').forEach(e => node.set(e.id, toM(e.lat, e.lon)));
  const routes = osm.bus.filter(e => e.type === 'relation').map(e => ({ ref: (e.tags?.ref || e.tags?.name || '').trim(), name: (e.tags?.name || '').trim(), from: e.tags?.from || '', to: e.tags?.to || '', stops: (e.members || []).filter(m => m.type === 'node' && node.has(m.ref)).map(m => node.get(m.ref)) })).filter(r => r.ref && r.stops.length);
  const myStops = pick.filter(p => p.kind === 'bus' && inWalk(p));
  const boards = r => r.stops.some(s => myStops.some(b => Math.hypot(s[0] - b.x, s[1] - b.y) <= 60));
  const myRoutes = routes.filter(boards);
  const busTo = p => [...new Set(myRoutes.filter(r => r.stops.some(s => Math.hypot(s[0] - p.x, s[1] - p.y) <= 300)).map(r => r.ref))].sort();

  /* ---------- 基本項目逐項判定 ---------- */
  const basics = BASICS.map(b => {
    const list = pick.filter(p => b.kinds.includes(p.kind)), near = list.filter(inWalk).sort((x, y) => x.walk.m - y.walk.m);
    const out = { k: b.k, need: b.need, t: b.t, min: b.min, walkable: near.length, ok: near.length >= b.min, nearest: near.slice(0, 3).map(p => ({ n: p.n, kind: p.kind, walk: p.walk })) };
    if (!out.ok) {
      const alt = list.filter(p => !inWalk(p) && p.ride).sort((x, y) => x.ride.min - y.ride.min || x.ride.m - y.ride.m)[0];
      if (alt) {
        const bus = busTo(alt);
        out.suggest = { n: alt.n, kind: alt.kind, moto: alt.ride, bus, mode: alt.ride.min <= 10 ? '機車' : bus.length ? '公車' : '機車' };
      } else out.suggest = null;
    }
    return out;
  });

  /* ---------- 輸出的地點：走得到的全部，加上每種走不到時最近的 3 個 ---------- */
  const places = [];
  for (const k of Object.keys(KIND)) {
    const list = pick.filter(p => p.kind === k), near = list.filter(inWalk).sort((a, b) => a.walk.m - b.walk.m).slice(0, 12);
    const rest = list.filter(p => !inWalk(p) && p.ride).sort((a, b) => a.ride.m - b.ride.m).slice(0, near.length ? 1 : 3);
    for (const p of [...near, ...rest]) {
      const o = { id: p.osm.replace('/', ''), n: p.n, need: p.need, kind: p.kind, c: p.need, i: KIND[p.kind].i, ll: p.ll, x: p.x, y: p.y };
      if (p.a) o.a = p.a;
      if (inWalk(p)) o.walk = p.walk; else { o.ride = p.ride; const bus = busTo(p); if (bus.length) o.bus = bus; }
      if (p.hours) o.hours = p.hours;
      o.src = src; o.url = `https://www.openstreetmap.org/${p.osm}`; o.check = '待實地確認';
      places.push(o);
    }
  }

  const counts = {};
  for (const [need, t] of Object.entries(NEEDS)) counts[need] = { t, walkable: pick.filter(p => p.need === need && inWalk(p)).length, kinds: Object.fromEntries(Object.entries(KIND).filter(([, v]) => v.need === need).map(([k]) => [k, pick.filter(p => p.kind === k && inWalk(p)).length])) };
  return {
    places,
    coverage: {
      walk: { minutes: walkMin, kmh: walkSpeed, metres: Math.round(limit) },
      needs: counts, basics,
      transit: { stops: myStops.map(p => ({ n: p.n, walk: p.walk })), routes: myRoutes.map(r => ({ ref: r.ref, name: r.name, from: r.from, to: r.to })), note: '班次與時刻不在 OpenStreetMap 裡，待確認' },
      verdict: { ok: basics.filter(b => b.ok).length, total: basics.length, gaps: basics.filter(b => !b.ok).map(b => b.k) },
    },
  };
}
