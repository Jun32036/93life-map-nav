// 地址 → 座標。只接受對到門牌的結果；對不到門牌就停下來，不猜
import { projector } from './util.mjs';

const FULL = '０１２３４５６７８９';
const CN = { 一: 1, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9, 十: 10 };

/* 拆解台灣地址：縣市、鄉鎮市區、路名（含段）、巷、弄、號。樓層與房號不用於定位 */
export function parseAddress(raw) {
  let s = String(raw).trim().replace(/[０-９]/g, c => FULL.indexOf(c)).replace(/\s+/g, '').replace(/^\d{3,6}/, '').replace(/^(台灣|臺灣)/, '');
  s = s.replace(/^台(北|中|南|東)/, '臺$1');
  s = s.replace(/(\d)段/g, (_, d) => (Object.keys(CN).find(k => CN[k] === +d) || d) + '段');
  const m = s.match(/^(?<city>[^\d]{2}[縣市])(?<town>[^路街道段巷弄號\d]{1,4}?[鄉鎮市區])?(?:[^路街道段巷弄號\d]{1,5}[里村])?(?:\d+鄰)?(?<road>[^\d巷弄號]+?(?:路|街|大道)(?:[一二三四五六七八九十]+段)?)(?<lane>\d+巷)?(?<alley>\d+弄)?(?<no>\d+(?:[之-]\d+)?)號/);
  if (!m) return null;
  const g = m.groups;
  return { city: g.city, town: g.town || '', road: g.road, lane: g.lane || '', alley: g.alley || '', no: g.no.replace('-', '之'), short: `${g.road}${g.lane || ''}${g.alley || ''}${g.no}號` };
}

const normNo = v => String(v || '').replace(/\s|號/g, '').replace('-', '之');
const sameRoad = (a, b) => { const n = t => String(t || '').replace(/\s/g, '').replace(/(\d+)段/, (_, d) => (Object.keys(CN).find(k => CN[k] === +d) || d) + '段'); return n(a) === n(b); };

export async function geocode(address, { net, log = () => {} }) {
  const a = parseAddress(address);
  if (!a) throw new Error(`看不懂這個地址：「${address}」\n需要有縣市、路名與門牌號，例如「新竹市東區光復路二段101號」；或改用 --lat --lon 直接給座標`);
  const street = a.road + a.lane + a.alley, tried = [];

  /* 一、Nominatim 結構化查詢，門牌與路名都要相符 */
  for (const q of [{ street: `${a.no} ${street}`, city: a.town || a.city, county: a.town ? a.city : '' }, { street: `${a.no} ${street}`, city: a.city }]) {
    const u = new URL('https://nominatim.openstreetmap.org/search');
    Object.entries({ ...q, format: 'jsonv2', limit: 5, countrycodes: 'tw', addressdetails: 1, 'accept-language': 'zh-TW' }).forEach(([k, v]) => v && u.searchParams.set(k, v));
    if (tried.includes(u.href)) continue;
    tried.push(u.href);
    let rs = [];
    try { rs = await net.json('geocode', u.href, { gap: 1600, check: t => t.trimStart().startsWith('[') }); } catch (e) { log(`  Nominatim：${e.message}`); }
    const hit = rs.filter(r => normNo(r.address?.house_number) === a.no && sameRoad(r.address?.road, street));
    if (hit.length) {
      const pts = hit.map(r => [+r.lat, +r.lon]), ll = pts[0], { toM } = projector(ll);
      const spread = Math.max(...pts.map(p => Math.hypot(...toM(p[0], p[1]))));
      if (spread > 150) throw new Error(`「${a.short}」在 OpenStreetMap 對到相距 ${Math.round(spread)} 公尺的多個位置，無法判斷是哪一個\n請改用 --lat --lon 直接給座標`);
      /* 同一個門牌有多筆時（例如整個校區），取離門牌路最近的做不到，改取最小的那個物件 */
      const best = hit.slice().sort((p, q) => size(p) - size(q))[0];
      const wide = size(best) > 200;
      return { ll: [+(+best.lat).toFixed(6), +(+best.lon).toFixed(6)], precision: wide ? '門牌所在範圍的中心，待確認' : '門牌', parsed: a, src: `OpenStreetMap Nominatim 門牌「${best.address.road} ${best.address.house_number}」`, note: wide ? `這個門牌在地圖上是約 ${Math.round(size(best))} 公尺寬的範圍，座標取中心；要以大門或某一棟為準請用 --lat --lon` : '' };
    }
  }

  /* 二、OpenStreetMap 門牌點 */
  const area = a.city + a.town, sel = a.town ? `area[name="${a.city}"]["boundary"="administrative"]->.c;rel(area.c)["boundary"="administrative"][name="${a.town}"];map_to_area->.a;` : `area[name="${a.city}"]["boundary"="administrative"]->.a;`;
  const q = `[out:json][timeout:60];${sel}nwr(area.a)["addr:housenumber"~"^${a.no.replace('之', '[之-]')}號?$"]["addr:street"~"^${street}$"];out center tags 20;`;
  let els = [];
  try { els = (await net.overpass('addr', q)).elements; } catch (e) { log(`  門牌點查詢：${e.message}`); }
  if (els.length) {
    const pts = els.map(e => [e.lat ?? e.center.lat, e.lon ?? e.center.lon]), { toM } = projector(pts[0]);
    const spread = Math.max(...pts.map(p => Math.hypot(...toM(p[0], p[1]))));
    if (spread <= 60) return { ll: [+pts[0][0].toFixed(6), +pts[0][1].toFixed(6)], precision: '門牌', parsed: a, src: `OpenStreetMap 門牌點「${street} ${a.no}號」`, note: '' };
    throw new Error(`「${a.short}」在 ${area} 有 ${els.length} 個相距 ${Math.round(spread)} 公尺的門牌點，無法判斷是哪一個\n請改用 --lat --lon 直接給座標`);
  }

  throw new Error(`OpenStreetMap 沒有「${a.city}${a.town}${a.short}」這個門牌，定位不到確切位置\n請改用 --lat --lon 直接給座標（在地圖 App 長按該位置可以複製座標），產生器不會用路段中點代替`);
}

function size(r) {
  const b = (r.boundingbox || []).map(Number);
  if (b.length < 4) return 0;
  const { toM } = projector([b[0], b[2]]);
  return Math.hypot(...toM(b[1], b[3]));
}
