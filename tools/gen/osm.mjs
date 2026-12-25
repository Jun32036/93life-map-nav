// OpenStreetMap 資料：Overpass 查詢（多個鏡像站輪流試）與路網距離（OSRM）
const MIRRORS = [
  'https://overpass.private.coffee/api/interpreter',
  'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
];

export function attach(net, log = () => {}) {
  let good = 0;   // 上一次成功的鏡像站，下一個查詢從它開始
  net.overpass = async (tag, query) => {
    let err;
    for (let i = 0; i < MIRRORS.length; i++) {
      const k = (good + i) % MIRRORS.length;
      try {
        const j = JSON.parse(await net.request(tag, MIRRORS[k], { key: query, body: 'data=' + encodeURIComponent(query), gap: 1500, tries: 1, timeout: 180000, check: t => t.trimStart().startsWith('{') && t.includes('"elements"') }));
        good = k;
        return j;
      } catch (e) { err = e; if (!/離線/.test(e.message)) log(`  ${e.message}，換下一個鏡像站`); }
    }
    throw err;
  };
  return net;
}

const ROADS = 'motorway|motorway_link|trunk|trunk_link|primary|primary_link|secondary|secondary_link|tertiary|tertiary_link|unclassified|residential|living_street|pedestrian';

/* box：整張地圖的範圍；near：住處周邊，才抓巷弄、人行道與建築 */
export async function fetchOsm(net, { box, near }) {
  const b = a => a.join(',');
  const base = await net.overpass('base', `[out:json][timeout:150][bbox:${b(box)}];(
way[highway~"^(${ROADS})$"];
way[railway~"^(rail|light_rail|subway|narrow_gauge)$"][!tunnel];
way[waterway~"^(river|stream|canal)$"];
way[natural=water];relation[natural=water];
way[leisure~"^(park|garden|pitch|playground|nature_reserve|stadium)$"];relation[leisure=park];
way[landuse~"^(grass|forest|recreation_ground|village_green|meadow|cemetery)$"];way[natural=wood];
node[highway=traffic_signals];
);out geom;`);
  const detail = await net.overpass('detail', `[out:json][timeout:150][bbox:${b(near)}];(
way[highway~"^(service|footway)$"];
way[building];relation[building];
);out geom;`);
  const poi = await net.overpass('poi', `[out:json][timeout:150][bbox:${b(box)}];(
nwr[shop];nwr[amenity];
nwr[leisure~"^(park|garden|playground|sports_centre|fitness_centre|pitch|swimming_pool|track|bowling_alley|amusement_arcade|stadium)$"];
nwr[tourism~"^(museum|gallery|zoo|theme_park)$"];
nwr[highway=bus_stop];nwr[railway~"^(station|halt)$"];
);out center tags;`);
  const bus = await net.overpass('bus', `[out:json][timeout:150][bbox:${b(box)}];rel[route=bus]->.r;.r out body;node(r.r);out skel;`);
  return { base: base.elements, detail: detail.elements, poi: poi.elements, bus: bus.elements, osmBase: base.osm3s?.timestamp_osm_base || '' };
}

/* 從原點到一批點的路網距離（公尺）與時間（秒）。profile：foot 或 car */
export async function table(net, profile, origin, pts) {
  const out = [];
  for (let i = 0; i < pts.length; i += 80) {
    const part = pts.slice(i, i + 80);
    const coords = [origin, ...part].map(p => `${(+p[1]).toFixed(5)},${(+p[0]).toFixed(5)}`).join(';');
    const j = await net.json('table-' + profile, `https://routing.openstreetmap.de/routed-${profile}/table/v1/driving/${coords}?sources=0&annotations=distance,duration`, { gap: 400 });
    if (j.code !== 'Ok') throw new Error('路網服務回應 ' + j.code);
    part.forEach((_, k) => out.push({ m: j.distances[0][k + 1], s: j.durations[0][k + 1], snap: j.destinations[k + 1].distance }));
  }
  return out;
}
