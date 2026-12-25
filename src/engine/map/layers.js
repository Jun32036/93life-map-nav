/* ---------- 地圖 ---------- */
const cv=$('#cv'),cx=cv.getContext('2d'),mapw=$('#mapw'),stage=$('#stage'),sheet=$('#sheet');
const root=document.documentElement,mq=matchMedia('(min-width:900px)'),LW=760;
let forced=store.get('tf4-layout','auto');if(!['auto','narrow','wide'].includes(forced))forced='auto';
const natLay=()=>mq.matches?'wide':'narrow';
root.dataset.layout=forced==='auto'?natLay():forced;
const wide={get matches(){return root.dataset.layout==='wide'}};
const lp=e=>{const r=cv.getBoundingClientRect();return {x:(e.clientX-r.left)*W/(r.width||1),y:(e.clientY-r.top)*Hh/(r.height||1)}};
let W=0,Hh=0,DPR=1,topPad=112,botPad=0,CY=0,hits=[],bhits=[],WKL=[],nhits=[];
let osDark=matchMedia('(prefers-color-scheme: dark)').matches;
const isDark=()=>false,hm_=d=>hm(d);
/* 戰術地圖：深色、去飽和的軍用圖外觀；可在圖例裡切回一般地圖 */
let TAC=store.get('tf10-tac',false)===true;if(TAC)root.dataset.tac='1';
const TB='#e4dfc8',TD='#14150f';
const PALS={
 l:{land:'#f6f6f5',road:['#8ea3bb','#9fb1c5','#b1bfcf','#bcc8d5','#c8d2dc','#d6dde5'],cas:['#8ea3bb','#9fb1c5','#b1bfcf','#bcc8d5','#c8d2dc','#d6dde5'],water:'#a9dcf2',park:'#cfeccd',b:'#dfe3e7',bw:['#c9ced4','#bcc2c9'],txt:'#42526a',halo:'#fff',fog:'rgba(246,246,245,',rail:'#c4c4c4'},
 t:{land:'#f6f6f5',road:['#4f5661','#5b626d','#69707a','#787e87','#878c94','#969ba2'],cas:['#3d434d','#474d58','#555b65','#646a73','#747980','#858a91'],water:'#9aa3a9',park:'#b9c4b9',b:'#dfe3e7',bw:['#c9ced4','#bcc2c9'],txt:'#d8d2b8',halo:'#12130e',fog:'rgba(18,19,14,',rail:'#c4c4c4'},
 d:{land:'#242f3e',road:['#746855','#45505f','#414c5a','#3c4654','#38414e','#333c49'],cas:['#1f2835','#1c2530','#1c2530','#1c2530','#1e2733','#202936'],water:'#17263c',park:'#263c3f',b:'#323d4d',bw:['#2a3443','#232c39'],txt:'#9aa5b4',halo:'#1c2530',fog:'rgba(36,47,62,',rail:'#56606e'}};
const RW=[9,8,6.5,5,3.4,2.2];
const ROADS=[[],[],[],[],[],[]];G.r.forEach(a=>ROADS[a[0]].push(a));
/* 每個路名找最近的路段，記下方向，畫的時候順著路寫 */
const LDIR=G.l.map(([,x,y])=>{let bd=1600,d=null;for(const a of G.r)for(let i=1;i<a.length-2;i+=2){const ax=a[i],ay=a[i+1],vx=a[i+2]-ax,vy=a[i+3]-ay,l2=vx*vx+vy*vy;if(!l2)continue;const t=Math.max(0,Math.min(1,((x-ax)*vx+(y-ay)*vy)/l2)),ex=ax+vx*t-x,ey=ay+vy*t-y,q=ex*ex+ey*ey;if(q<bd){bd=q;const l=Math.sqrt(l2);d=[vx/l,vy/l]}}return d});
/* 紅綠燈：同一個路口的號誌併成一個 */
const SIG=[];for(let i=0;i<LM.s.length;i+=2){const x=LM.s[i],y=LM.s[i+1];if(!SIG.some(q=>Math.hypot(q[0]-x,q[1]-y)<28))SIG.push([x,y])}
/* 建築：屋頂色、亮面牆、暗面牆 */
const BK={res:['#e9e9e8','#d8d8d7','#cacac9'],apt:['#e3e5e8','#cfd3d8','#c0c5cc'],ind:['#e0e3e6','#cbd0d5','#bcc2c8'],sch:['#ffe2b8','#f6c684','#e8b064'],med:['#fff','#f6c1bc','#eaa7a1'],cvs:['#d9f0de','#f4f4f4','#e0e0e0'],shop:['#d2e3fc','#a8c7fa','#8ab4f8'],food:['#fde8cd','#f9cd94','#efb972'],bank:['#d5efe5','#a3d8c0','#8ac9af'],gov:['#dee1f6','#b7bde9','#a1a8dd'],temple:['#f0a83c','#cf4034','#b03026'],fuel:['#f3f4f6','#d0d4d9','#bfc4ca'],learn:['#ebddf9','#ceb4ef','#bc9ce7'],svc:['#cfefea','#98d6cd','#7ec7bd'],work:['#c8dcfd','#8cb6f9','#6ea0f1'],home:['#4285f4','#1a73e8','#1558d6'],laundry:['#cfeff3','#95d8df','#79c9d1'],pkg:['#fbd5e9','#f4a6cf','#eb8bbf']};
const BC={res:'#80868b',apt:'#5f6b7a',ind:'#546e7a',sch:'#c26401',med:'#d93025',cvs:'#188038',shop:'#1a73e8',food:'#c26401',bank:'#00796b',gov:'#3949ab',temple:'#b3261e',fuel:'#5d4037',learn:'#8430ce',svc:'#00897b',work:'#185abc',home:'#1a73e8',laundry:'#0b7f8c',pkg:'#c2185b'};
const BI={res:'home',apt:'apartment',ind:'factory',sch:'school',med:'local_hospital',cvs:'local_convenience_store',shop:'shopping_cart',food:'restaurant',bank:'paid',gov:'account_balance',temple:'temple',fuel:'local_gas_station',learn:'local_library',svc:'directions_bus',work:'work',home:'home',laundry:'local_laundry_service',pkg:'inventory_2'};
const KN={res:'住宅',apt:'公寓大樓',ind:'廠房倉庫',sch:'學校',med:'醫療',cvs:'便利商店',shop:'商店賣場',food:'餐飲',bank:'銀行',gov:'機關',temple:'廟宇教會',fuel:'加油站',learn:'文教休閒',svc:'車站',work:'公司',home:'租屋處',laundry:'自助洗衣',pkg:'取貨點'};
const BRC={'7':['#f58220','#00a650','#e4002b'],fm:['#00a0e9','#00a650'],hl:['#e60012','#fff'],ok:['#e60012','#ffd400'],px:['#0055a5','#e60012'],cf:['#0055a5','#e60012'],rt:['#e60012','#00a650'],cpc:['#e60012','#0055a5'],fpc:['#0055a5','#e60012'],mc:['#da291c','#ffc72c'],wat:['#00a19c'],cos:['#f39800'],kfc:['#e4002b'],mos:['#00843d','#e60012']};
const WIN={apt:1,work:1,home:1,gov:1,bank:1},UNB={temple:1,sch:1,fuel:1,med:1,bank:1,gov:1};
const BL=X.b.map(a=>{let sx=0,sy=0,n=(a.length-5)/2,r=0;for(let i=5;i<a.length;i+=2){sx+=a[i];sy+=a[i+1]}sx/=n;sy/=n;for(let i=5;i<a.length;i+=2)r=Math.max(r,Math.hypot(a[i]-sx,a[i+1]-sy));
  return {a,h:a[0]*.9,k:X.k[a[1]],br:X.br[a[2]],n:a[3]>=0?X.n[a[3]]:'',pri:a[4],x:sx,y:sy,r,sx:0,sy:0,d:0}});
/* 推薦走的路口：有紅綠燈，警政署同期受傷事故 2 件以下、沒有行人事故，不是事故熱點、不在新聞問題名單，也不是交流道口；[x, y, 事故件數, 名稱] */
const REC=[[-376,15,2,"中央路與忠孝一路口"],[203,-405,2,"銀河路與日新街口"],[-561,200,1,"中央路與自立街口"],[704,-17,2,"中正路與濱江街口"],[-528,478,0,"中興路的紅綠燈路口"],[267,668,2,"建國路與力行街口"],[-224,709,2,"中興路與山下街口"],[-744,122,2,"東民路與東民六街口"],[665,490,2,"中正北路與武聖街口"],[747,-453,2,"隆恩路與頭份大橋口"],[-693,-649,1,"東民路與東銀街口"],[-972,45,2,"東民六街與昌隆二街口"],[166,1035,1,"中興路與明新街口"],[-1035,-184,2,"和平路與華隆街口"],[-984,-416,1,"自強路的紅綠燈路口"],[242,1096,1,"中興路與永安街口"],[-1193,320,1,"德義路與信二街口"],[-723,-1027,1,"銀河路與協和街口"],[381,1208,0,"中興路與中興路835巷口"],[-1284,340,2,"信三街與德義路口"],[499,1303,1,"中興路與中興路861巷口"],[-904,-1150,1,"銀河南路與新立東街口"],[1452,190,0,"中正北路的紅綠燈路口"],[1483,-138,1,"斗牛橋與中正一路口"],[-1118,1016,2,"文化街與幼英街口"],[-1513,-331,2,"民族路的紅綠燈路口"],[-1445,-566,2,"自強路的紅綠燈路口"],[1600,53,0,"中正北路的紅綠燈路口"],[-1559,391,0,"上庄路與德義路口"],[411,-1570,2,"正興路與水源路口"],[1658,-181,0,"中正一路的紅綠燈路口"],[-364,-1630,1,"正興路的紅綠燈路口"],[-1754,-632,1,"自強路的紅綠燈路口"],[-1698,845,1,"八德一路與復興街口"],[-1890,656,2,"中央路與公園六街口"],[40,2086,1,"科研路的紅綠燈路口"],[-2073,256,1,"公園路與公園三街口"],[-1901,896,0,"信中路與復興街口"],[-2076,373,1,"公園三街與公北一路口"],[-1818,1096,1,"信義路與文林路口"],[-2028,-638,2,"自強路的紅綠燈路口"],[494,2088,2,"科研路與科中路口"],[-1014,1918,0,"科專七路與大埔十街口"],[-2173,371,1,"公北一路與公園二街口"],[980,2006,1,"科研路與科東三路口"],[-2091,830,0,"光華北路與信中路口"],[-1238,1902,2,"科專七路與大埔五街口"],[-1883,1351,0,"信義路與幼英街口"],[-124,2318,0,"科專一路與科北二路口"],[496,2315,2,"科中路與科北二路口"],[-2438,-213,2,"永貞路與天文路口"],[-2191,1107,1,"光華北路與文林路口"],[841,2316,0,"科北五路與科北二路口"],[-527,2438,2,"仁愛路與科專三路口"],[980,2316,0,"科北二路與科東三路口"],[-740,2435,1,"仁愛路與科專五路口"],[-127,2568,1,"仁愛路與科專一路口"],[-2609,-234,1,"天文路與新南街口"],[-2464,942,1,"永貞路的紅綠燈路口"],[494,2592,2,"科中路與科北五路口"],[-1456,2218,2,"公義路與大埔六街口"],[1549,2158,0,"中華路的紅綠燈路口"],[-2053,-1699,0,"中華路與工業路口"],[-2511,-896,0,"永貞路的紅綠燈路口"],[-2104,-1731,2,"中華路的紅綠燈路口"],[-2528,-1035,1,"永貞路的紅綠燈路口"],[1471,2342,1,"中華路的紅綠燈路口"],[1454,2380,2,"中華路的紅綠燈路口"],[-2819,-16,1,"維新路與五谷街口"],[-2550,-1212,1,"永貞路與蘆竹路口"],[-2556,-1540,2,"工業路與蘆竹路口"],[-2364,-1895,0,"中華路的紅綠燈路口"],[-2633,-1515,1,"永貞路與工業路口"],[-2656,1555,2,"龍山路與中興街口"],[-3101,-481,2,"中正路與光復路口"],[-2715,-1789,0,"永貞路與永貞路一段77巷口"],[-3396,-502,1,"中正路的紅綠燈路口"],[-3567,235,1,"延平路與建國路150巷口"],[-3479,1392,1,"龍山路與龍山路二段416巷口"],[-2945,2408,1,"和興路與和仁街口"],[-3960,-707,0,"環市路的紅綠燈路口"],[-4110,-432,0,"環市路與大同街口"],[-3882,-1846,1,"竹南聯絡道的紅綠燈路口"],[-4394,-752,0,"守法街與迎薰路口"],[-4438,-588,0,"中正路與迎薰路口"],[-4383,-1009,2,"開元路與迎薰南路口"]];let rhits=[];
[[-2449, 634], [-1618, 661], [-895, 476]].forEach(q=>G.l.push(['中央路',q[0],q[1],3]));

