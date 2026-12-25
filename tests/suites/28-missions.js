const {open,ok,R,chromium}=require('../lib.js');const fs=require('fs');
const OM=JSON.parse(fs.readFileSync(__dirname+'/../fixtures/open-meteo.json','utf8'));
(async()=>{const browser=await chromium.launch();
/* 休假日（週五）上午 */
let a=await open({browser,time:'2026-12-25T10:10:00+08:00',touch:true});let {page}=a;await a.wait(700);
let r=await a.T(()=>({h:document.querySelector('#mis-h').textContent,s:document.querySelector('#mis-s').textContent,k:[...document.querySelectorAll('[data-mis]')].map(b=>b.dataset.mis),first:document.querySelector('#pane h2').textContent,hot:document.querySelector('.mc.hot b').textContent,nav:__T.NAV.on,tabl:document.querySelector('#nav [data-t=explore] .nl').textContent}));
ok('M1 一打開就是任務面板，依時間排出建議',r.h==='現在要去哪'&&r.first==='現在要去哪'&&/週五 10:10｜休假日｜今天完成 0 個任務/.test(r.s)&&r.tabl==='任務',JSON.stringify(r));
ok('M2 休假日上午建議洗衣、採買、丟垃圾，不會自己開始導航',r.k.join()==='wash,shop,trash'&&r.hot==='洗衣'&&!r.nav,r.k.join());
r=await a.T(()=>({wx:document.querySelector('#wx').textContent,req:(window.__fetch||[]).filter(u=>/open-meteo/.test(u))}));
ok('M3 顯示天氣，查詢只送出兩位小數的座標',/陰 19°｜體感 15°｜3 小時內降雨 \d+%/.test(r.wx)&&r.req.length===1&&/latitude=24\.69&longitude=120\.91&/.test(r.req[0])&&!/24\.688|120\.909/.test(r.req[0]),r.wx);
await page.click('[data-mis="wash"]');await a.wait(900);
r=await a.T(()=>({t:document.querySelector('#mis-t').textContent,tv:[...document.querySelectorAll('[data-mnav]')].map(b=>b.dataset.mnav+':'+b.querySelector('strong').textContent+':'+b.querySelector('small').textContent),nav:__T.NAV.on||__T.NAV.loading,mis:__T.MIS()&&__T.MIS().p.id,wx:(document.querySelector('#mis-wx')||{}).textContent,cls:[...document.querySelectorAll('[data-mnav]')].map(b=>b.className).join()}));
ok('M4 選了任務後先選交通工具，三種並列、沒有預設，還沒出發',r.t==='洗衣'&&r.tv.join()==='foot:4 分:215 m,moto:1 分:226 m,bike:2 分:240 m'&&!r.nav&&r.mis==='xtl'&&r.cls===',,',JSON.stringify(r));
for(let i=0;i<2;i++){await a.T(()=>{__T.S.z=1.5;__T.S.x=90;__T.S.y=70;__T.render()});await a.wait(i?200:1300)}
{const q=await a.T(()=>({pins:__T.hits().map(h=>h[3].id).sort().join(),signs:__T.bhits().map(h=>h[4].n).filter(Boolean),fk:!!__T.focKeep()}));
 ok('M4b 選好任務就先收起其他圖釘與招牌，只留目的地與租屋處',q.pins==='home,xtl'&&q.signs.every(n=>n==='洗特樂自助洗衣 頭份店')&&q.fk,JSON.stringify(q))}
ok('M5 會下雨時在任務卡上提醒',/2 小時內降雨機率 \d+%，帶雨衣/.test(r.wx||''),r.wx);
await page.click('#gm-e');await a.wait(300);
r=await a.T(()=>({f:(document.querySelector('#gmf')||{}).src,d:document.querySelector('#gm-d').href,x:document.querySelector('#gm-e').getAttribute('aria-expanded')}));
ok('M6 可在任務卡內嵌 Google 地圖，或交給 Google 地圖導航',/^https:\/\/www\.google\.com\/maps\?q=.*output=embed$/.test(r.f||'')&&decodeURIComponent(r.f).includes('苗栗縣頭份市自強路43號 洗特樂自助洗衣 頭份店')&&/maps\/dir\/\?api=1&destination=24\.68942,120\.91144$/.test(r.d)&&r.x==='true',(r.f||'').slice(0,80));
await page.click('[data-mnav="moto"]');await page.waitForFunction(()=>__T.NAV.on&&!__T.NAV.loading,null,{timeout:30000});await a.wait(900);
r=await a.T(()=>({mode:__T.NAV.mode,m:document.querySelector('#nv-m').textContent,lt:document.querySelector('#nv-lt').textContent,pins:__T.hits().map(h=>h[3].id).sort().join(),tab:location.hash}));
ok('M7 用我選的機車出發，導航頁標出任務與左轉次數',r.mode==='moto'&&r.m==='任務｜洗衣'&&r.lt==='不用左轉',JSON.stringify(r));
for(let i=0;i<2;i++){await a.T(()=>{__T.GPS.follow=false;__T.S.z=1.5;__T.S.x=90;__T.S.y=70;__T.render()});await a.wait(i?200:1300)}
r=await a.T(()=>{const fk=__T.focKeep(),vis=__T.BL.filter(b=>b.sx>0&&b.sx<412&&b.sy>100&&b.sy<700);return {pins:__T.hits().map(h=>h[3].id).sort().join(),signs:__T.bhits().map(h=>h[4].n).filter(Boolean),keep:vis.filter(b=>fk(b)).map(b=>b.lm?b.lm.p.id:b.n),vis:vis.length,brand:vis.filter(b=>b.br&&!fk(b)).length}});
ok('M8 專注模式：只剩目的地與租屋處的圖釘，其他招牌收起',r.pins==='home,xtl'&&r.signs.every(n=>n==='洗特樂自助洗衣 頭份店'),JSON.stringify([r.pins,r.signs]));
ok('M9 專注模式：畫面裡其他建築都改成素色，只保留目的地與租屋處的外觀',r.vis>20&&r.keep.sort().join()==='home,xtl',JSON.stringify([r.keep,r.vis,r.brand]));
{const c=await a.T(()=>{const cv=document.querySelector('#cv'),K=cv.width/cv.getBoundingClientRect().width,G=cv.getContext('2d');const sat=[];for(const b of __T.BL){if(!b.br||b.sx<10||b.sx>400||b.sy<140||b.sy>640||(b.lm&&['home','xtl'].includes(b.lm.p.id)))continue;const d=G.getImageData(Math.round(b.sx*K),Math.round((b.sy-6)*K),1,1).data;sat.push(Math.max(d[0],d[1],d[2])-Math.min(d[0],d[1],d[2]))}return sat});
 ok('M10 有品牌色的店家建築在導航中不再上色',c.length===0||c.filter(v=>v>60).length<=c.length*.2,JSON.stringify(c))}
for(let i=0;i<3;i++){await a.T(()=>{const N=__T.NAV;N.sim=1;__T.GPS.follow=true;const p=__T.pointAt(N.dist-3);__T.navUpdate(p[0],p[1])});await a.wait(500)}
r=await a.T(()=>({arr:__T.NAV.arr,ok:!!document.querySelector('#mis-ok'),end:!!document.querySelector('#nv-end'),vis:(()=>{const b=document.querySelector('#mis-ok');if(!b)return 0;const q=b.getBoundingClientRect();return q.top<innerHeight-60&&q.bottom>0})()}));
ok('M11 抵達後出現「完成任務」，在收合的面板上就按得到',r.arr&&r.ok&&r.end&&r.vis,JSON.stringify(r));
await page.click('#mis-ok');await a.wait(400);
r=await a.T(()=>({st:(document.querySelector('#stamp')||{}).textContent,nav:__T.NAV.on,mis:__T.MIS(),s:document.querySelector('#mis-s').textContent,done:[...document.querySelectorAll('.mc.done')].map(b=>b.dataset.mis).join(),order:[...document.querySelectorAll('[data-mis]')].map(b=>b.dataset.mis).join(),hot:document.querySelector('.mc.hot b').textContent,log:JSON.parse(localStorage.getItem('tf11-mis')),pins:__T.hits().length}));
ok('M12 完成後蓋章、記到今天的完成數，回到任務面板，下一個任務遞補',/任務完成洗衣｜今天第 1 個/.test(r.st||'')&&!r.nav&&r.mis===null&&/今天完成 1 個任務/.test(r.s)&&r.done==='wash'&&r.hot==='採買一週的量'&&r.log.n===1&&r.log.done.join()==='wash'&&r.log.streak===1&&r.pins>10,JSON.stringify([r.st,r.s,r.order,r.log]));
/* 自己選地點 */
await page.click('#mis-pick');await a.wait(400);await a.T(()=>document.querySelector('#pane .li[data-id="px"]').click());await a.wait(700);
r=await a.T(()=>({h:document.querySelector('#pane h2').textContent,nb:document.querySelectorAll('#pane [data-nav]').length,mis:__T.MIS()}));
ok('M13 也可以不理建議，自己從清單選地點',r.h==='全聯 頭份信東店'&&r.nb===3&&r.mis===null,JSON.stringify(r));
ok('M13b 放棄任務或自己選地點時，其他圖釘會回來',await a.T(()=>__T.hits().length>10&&!__T.focKeep()));
await page.click('#pane [data-nav="foot"]');await page.waitForFunction(()=>__T.NAV.on&&!__T.NAV.loading,null,{timeout:30000});await a.wait(500);
r=await a.T(()=>({m:document.querySelector('#nv-m').textContent,k:__T.MIS().k}));
ok('M14 自己選的地點出發後也算一個任務',r.m==='任務｜去全聯 頭份信東店'&&r.k==='go:px',JSON.stringify(r));
await page.click('#nv-end');await a.wait(400);
ok('M15 中途結束導航不算完成',await a.T(()=>__T.MIS()===null&&JSON.parse(localStorage.getItem('tf11-mis')).n===1));
ok('M16 這一段無 JS 錯誤',a.log.filter(l=>!/willReadFrequently/.test(l)).length===0,a.log.join(' | ').slice(0,300));await a.ctx.close();
/* 上班日清晨 */
a=await open({browser,time:'2026-12-22T07:10:00+08:00',touch:true});page=a.page;await a.wait(600);
r=await a.T(()=>[...document.querySelectorAll('[data-mis]')].map(b=>b.dataset.mis+':'+b.querySelector('.mt span').textContent+':'+b.querySelector('.mt small').textContent));
ok('M17 上班日 07:10 建議丟垃圾（還剩 50 分）、早餐、上班',r.length===3&&/^trash:垃圾定點收集 上地標:定點收集到 08:00，還有 50 分$/.test(r[0])&&/^bf:早安美芝城/.test(r[1])&&/^work:超豐電子 頭份廠/.test(r[2]),r.join(' ｜ '));await a.ctx.close();
/* 天黑後 */
a=await open({browser,time:'2026-12-22T19:30:00+08:00',touch:true});page=a.page;await a.wait(600);
r=await a.T(()=>({h:document.querySelector('#mis-h').textContent,k:[...document.querySelectorAll('[data-mis]')].map(b=>b.dataset.mis).join()}));
ok('M18 天黑後只留「必要時才出門」',r.h==='天黑了，待在房內'&&r.k==='need',JSON.stringify(r));await a.ctx.close();
/* 人在外面、快天黑 */
a=await open({browser,time:'2026-12-22T16:30:00+08:00',touch:true,geo:{latitude:24.6787,longitude:120.8972,accuracy:8}});page=a.page;await a.wait(500);await page.click('#hm');await page.waitForFunction(()=>__T.GPS.on,null,{timeout:8000});await a.wait(1200);await a.T(()=>__T.go('explore'));await a.wait(300);
r=await a.T(()=>({k:[...document.querySelectorAll('[data-mis]')].map(b=>b.dataset.mis),hot:document.querySelector('.mc.hot b').textContent,why:document.querySelector('.mc.hot small').textContent,d:document.querySelector('.mc.hot .mr small').textContent}));
ok('M19 人在公司、離天黑不到 90 分時，第一個任務是回租屋處，距離從現在位置算',r.hot==='回租屋處'&&/還有 \d+ 分天黑/.test(r.why)&&/km/.test(r.d),JSON.stringify(r));await a.ctx.close();
/* 下雨、天氣連不上 */
const wet=JSON.parse(JSON.stringify(OM));wet.current.precipitation=1.2;wet.current.weather_code=61;
a=await open({browser,time:'2026-12-25T10:10:00+08:00',touch:true,wx:wet});page=a.page;await a.wait(600);await page.click('[data-mis="wash"]');await a.wait(500);
r=await a.T(()=>({wx:document.querySelector('#mis-wx').textContent}));
await page.click('[data-mnav="foot"]');await page.waitForFunction(()=>__T.NAV.on&&!__T.NAV.loading,null,{timeout:30000});await a.wait(400);
const r2=await a.T(()=>(document.querySelector('#nv-wx')||{}).textContent);
ok('M20 正在下雨時，任務卡與導航頁都提醒',/正在下雨，穿雨衣/.test(r.wx)&&/正在下雨，帶傘/.test(r2||''),r.wx+' / '+r2);await a.ctx.close();
a=await open({browser,time:'2026-12-25T10:10:00+08:00',touch:true,wx:false});page=a.page;await a.wait(900);
r=await a.T(()=>({wx:document.querySelector('#wx').textContent,n:document.querySelectorAll('[data-mis]').length}));
ok('M21 天氣連不上時照常列出任務',r.wx==='天氣連不上'&&r.n===3&&a.log.filter(l=>/pageerror/.test(l)).length===0,JSON.stringify(r));
/* 少左轉 */
r=await a.T(()=>{const mk=(dur,dist,mods)=>({g:[0,0,100,0],dist,dur,nt:mods.length+2,st:[{maneuver:{type:'depart'}},...mods.map(m=>({maneuver:{type:'turn',modifier:m}})),{maneuver:{type:'arrive'}}],inf:{mw:0,hot:0,neg:0,ped:0,ban:0,nl:[],bl:[]}});
  const A=()=>mk(300,1500,['left','right','left']),o=[];
  let rs=[A(),mk(380,1700,['right','right'])];let b=__T.pickRoute(rs,'moto');o.push([b===rs[1],b.ltd,b.alt]);
  rs=[A(),mk(520,1700,['right'])];b=__T.pickRoute(rs,'moto');o.push([b===rs[0],b.ltd]);
  rs=[A(),mk(330,1600,['right','right'])];b=__T.pickRoute(rs,'foot');o.push([b===rs[1],b.ltd]);
  rs=[A(),mk(380,1700,['right'])];b=__T.pickRoute(rs,'foot');o.push([b===rs[0]]);
  rs=[A(),mk(310,1550,['right'])];rs[1].inf.neg=2;b=__T.pickRoute(rs,'moto');o.push([b===rs[0]]);
  return {o,n:__T.lts(A().st),via:__T.ltVia({st:[{maneuver:{type:'turn',modifier:'left',location:[120.90969,24.68831],bearing_before:90}}]}).map(v=>v.map(Math.round))}});
ok('M22 左轉與迴轉都算一次',r.n===2);
ok('M23 機車：少兩次左轉只多 80 秒就改走；多 220 秒就不換',r.o[0].join()==='true,2,false'&&r.o[1].join()==='true,0',JSON.stringify(r.o));
ok('M24 走路：只在幾乎不多花時間時才為了少左轉換路；不會換到問題路口更多的路',r.o[2].join()==='true,2'&&r.o[3][0]===true&&r.o[4][0]===true,JSON.stringify(r.o));
ok('M25 左轉路口的替代點：往前直走 120 m 與右轉 120 m',JSON.stringify(r.via)==='[[120,0],[0,-120]]',JSON.stringify(r.via));
await a.T(()=>{__T.navStart(__T.byId('work'),'moto')});await page.waitForFunction(()=>__T.NAV.on&&!__T.NAV.loading,null,{timeout:40000});await a.wait(500);
r=await a.T(()=>({lt:__T.NAV.lt,ltd:__T.NAV.ltd,tag:document.querySelector('#nv-lt').textContent,tag2:(document.querySelector('#nv-ltd')||{}).textContent,steps:__T.NAV.steps.map(s=>s.text),dist:Math.round(__T.NAV.dist)}));
ok('M26 騎車去公司：導航頁寫出左轉次數，與步驟裡的左轉數一致',r.tag===(r.lt?`左轉 ${r.lt} 次`:'不用左轉')&&r.lt===r.steps.filter(t=>/左轉|向左急轉|迴轉/.test(t)&&!/岔路/.test(t)).length,JSON.stringify(r));
const txt=await a.T(()=>document.querySelector('#pane').innerText+document.querySelector('#lgd').innerText);
ok('M27 介面文字沒有全形句號',!/。/.test(txt));
ok('M28 這一段無 JS 錯誤',a.log.filter(l=>!/willReadFrequently|Failed to load resource|ERR_FAILED/.test(l)).length===0,a.log.join(' | ').slice(0,300));
await browser.close();const f=R.filter(r=>!r.pass);console.log(`${R.length-f.length}/${R.length} passed`);process.exit(f.length?1:0)})();
