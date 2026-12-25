/* ---------- 狀態 ---------- */
const BASE_ROT=59.5*Math.PI/180; /* 基準面：機車通常面對的方向，沿自強路往中華路、洗特樂；路段方位角 59.5 度，量自地圖幾何 */
const S={x:0,y:0,z:1.05,rot:BASE_ROT,tilt:.58,sel:null,cat:'all',q:'',route:null,rmode:'foot',cmp:'tf',cmpOn:false,dir:{}};
const sv=store.get('tf3-view',null);if(sv&&isFinite(sv.z))Object.assign(S,{x:sv.x,y:sv.y,z:sv.z,rot:sv.rot,tilt:sv.tilt});
if(!store.get('tf7-base',0)){S.rot=BASE_ROT;store.set('tf7-base',1)}
const TABS=['explore','routes','daily','gear','rental'];
let tab={places:'explore',day:'daily',trash:'daily',check:'rental',budget:'rental'}[store.get('tf3-tab','explore')]||store.get('tf3-tab','explore');
if(!TABS.includes(tab))tab='explore';
const inCat=p=>S.cat==='all'||(S.cat==='w10'?wkIn(p):S.cat==='day'?DAYSET.has(p.id):S.cat==='pkg'?(p.c==='pkg'||p.pk):p.c===S.cat);
/* 少去的店家：走路超過 10 分鐘，而圈內已有同品牌門市的，預設收起；可以在地點卡片自己改 */
