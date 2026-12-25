const {open,ok,R,chromium}=require('../lib.js');const T0='2026-12-22T10:10:00+08:00';
const near=(a,b,t)=>Math.abs(((a-b+540)%360)-180)<=t;
const run=async(a,from,mode,dest='home')=>{await a.T(([f,m,d])=>{__T.navStart(__T.byId(d),m,false,__T.byId(f))},[from,mode,dest]);await a.page.waitForFunction(()=>__T.NAV.on&&!__T.NAV.loading,null,{timeout:40000});await a.wait(300);return read(a)};
const read=a=>a.T(()=>{const N=__T.NAV,g=N.g,n=g.length,d=__T.toM(__T.HIN.door[0],__T.HIN.door[1]),i=__T.toM(__T.HIN.ll[0],__T.HIN.ll[1]),e=N.dist,L=Math.hypot(d[0]-i[0],d[1]-i[1]);
  const hd=(s1,s2)=>{const p=__T.pointAt(Math.max(0,s1)),q=__T.pointAt(s2);return Math.round((Math.atan2(q[0]-p[0],q[1]-p[1])*180/Math.PI+360)%360)};
  return {dist:Math.round(e),end:+Math.hypot(g[n-2]-d[0],g[n-1]-d[1]).toFixed(1),h1:hd(e-L-80,e-L-40),h2:hd(e-L-40,e-L-1),h3:hd(e-L,e),hin:N.hin,steps:N.steps.map(s=>s.text).slice(-4),tag:(document.querySelector('#nv-hin')||{}).textContent||'',lt:N.lt,fb:N.fb,emb:N.emb,lm:N.steps.filter(s=>s.park&&s.lm).length}});
const good=(r,v)=>r.hin===1&&r.end<1&&near(r.h1,60,15)&&near(r.h2,60,15)&&near(r.h3,150,25)&&r.steps[r.steps.length-2]==='右轉進自強路93號騎樓停'+v&&r.steps[r.steps.length-1]==='抵達租屋處'&&r.tag==='直走後右轉進騎樓'&&!r.lm;
const end=async a=>{await a.page.click('#nbe');await a.wait(250)};
(async()=>{const browser=await chromium.launch();
let a=await open({browser,time:T0,touch:true,geo:false});await a.wait(500);
let r=await run(a,'work','moto');ok('K1 從頭份廠騎機車回租屋處：沿自強路直走，到 93 號右轉進騎樓',good(r,'機車')&&!r.fb,JSON.stringify(r));await end(a);
r=await run(a,'xtl','moto');ok('K2 從同側的洗特樂騎機車回來：繞回右側車道，最後一樣直走後右轉',good(r,'機車'),JSON.stringify(r));await end(a);
r=await run(a,'hilife','moto');ok('K3 從對面的萊爾富騎機車回來：不直接跨越，從右側車道抵達',good(r,'機車')&&r.dist>150,JSON.stringify(r));await end(a);
r=await run(a,'hilife','bike');ok('K4 腳踏車也一樣，不逆向',good(r,'腳踏車'),JSON.stringify(r));await end(a);
r=await run(a,'xtl','bike');ok('K5 腳踏車從洗特樂回來不逆向騎自強路',good(r,'腳踏車'),JSON.stringify(r));await end(a);
r=await run(a,'hilife','foot');ok('K6 走路不受影響：沒有進騎樓停車的步驟',r.hin===0&&r.tag===''&&!r.steps.some(t=>/騎樓/.test(t))&&r.steps[r.steps.length-1]==='抵達目的地',JSON.stringify(r));await end(a);
r=await run(a,'home','moto','px');ok('K7 出門的路線不受影響',r.hin===0&&r.tag===''&&!r.steps.some(t=>/騎樓/.test(t)),JSON.stringify(r.steps));await end(a);
{const q=a.routeReq.filter(u=>/routing\.openstreetmap/.test(u)),home=q.filter(u=>/;120\.9095252,24\.6885248\?/.test(u)),b=home.filter(u=>/bearings=;(\d+,40;)*;*60,30$/.test(u)&&u.split('bearings=')[1].split(';').length===u.split('/driving/')[1].split('?')[0].split(';').length);
 const foot=q.filter(u=>/routed-foot/.test(u)),oth=q.filter(u=>!/;120\.9095252,24\.6885248\?/.test(u));
 ok('K8 回家的機車與腳踏車路線都指定右側車道的方向，其他路線沒有',home.length>=5&&b.length===home.length&&home.every(u=>!/routed-foot/.test(u))&&oth.every(u=>!/bearings/.test(u))&&foot.length>0,JSON.stringify({home:home.length,b:b.length,oth:oth.length,foot:foot.length}))}
r=await a.T(()=>{const i=__T.toM(__T.HIN.ll[0],__T.HIN.ll[1]),bad=[];let n=0;const chk=(k,g)=>{n++;const m=g.length,hd=(Math.atan2(g[m-2]-g[m-4],g[m-1]-g[m-3])*180/Math.PI+360)%360,L=Math.hypot(g[m-2]-g[m-4],g[m-1]-g[m-3]);if(Math.hypot(g[m-2]-i[0],g[m-1]-i[1])>3||Math.abs(hd-60)>12||L<60)bad.push(k)};
  for(const k in __T.PRD)if(k.endsWith('>home'))['moto','bike'].forEach(m=>{if(__T.PRD[k][m])chk(k+m,__T.PRD[k][m].g)});
  __T.RTDD.routes.forEach(x=>{if(x.b==='home')['car','bike'].forEach(m=>chk(x.id+m,x[m].g))});return {n,bad}});
ok('K9 內建的回家路線（機車、腳踏車）全部從右側車道直走至少 60 m 抵達',r.n>=60&&r.bad.length===0,JSON.stringify(r));
r=await run(a,'work','moto');await a.T(()=>{const N=__T.NAV;N.sim=1;for(let i=0;i<3;i++){const p=__T.pointAt(N.dist-1);__T.navUpdate(p[0],p[1])}});await a.wait(300);
r=await a.T(()=>({arr:__T.NAV.arr,t:document.querySelector('#pane').innerText,nb:document.querySelector('#nb').innerText}));
ok('K10 到騎樓才算抵達，說明註明來源與查詢日期，沒有全形句號',r.arr&&/門牌位置依 OpenStreetMap 門牌點（苗栗縣政府門牌資料），2026-12-25 查詢/.test(r.t)&&!/。/.test(r.t+r.nb),r.nb.replace(/\n/g,'｜'));
await a.T(()=>{__T.NAV.sim=null});await end(a);
ok('K11 全程無 JS 錯誤',a.log.filter(l=>!/willReadFrequently/.test(l)).length===0,a.log.join(' | ').slice(0,300));await a.ctx.close();
// 人在對向車道旁（定位開啟）
a=await open({browser,time:T0,touch:true,geo:{latitude:24.688760,longitude:120.909739,accuracy:8}});await a.wait(500);
await a.T(()=>{__T.navStart(__T.byId('home'),'moto')});await a.page.waitForFunction(()=>__T.NAV.on&&!__T.NAV.loading,null,{timeout:40000});await a.wait(400);r=await read(a);
ok('K12 人在對向車道旁用定位回家：不會叫你直接跨越，仍從右側抵達',good(r,'機車')&&r.dist>150,JSON.stringify(r));await a.ctx.close();
// 連不上路線服務
a=await open({browser,time:T0,touch:true,geo:false,block:true});await a.wait(500);
r=await run(a,'work','moto');ok('K13 連不上路線服務時，內建路線也是直走後右轉進騎樓',r.fb&&r.emb&&good(r,'機車'),JSON.stringify(r));await end(a);
r=await run(a,'px','bike');ok('K14 內建的腳踏車回家路線也一樣',r.emb&&good(r,'腳踏車'),JSON.stringify(r));
ok('K15 離線時無 JS 錯誤',a.log.filter(l=>!/willReadFrequently|ERR_FAILED|Failed to load/.test(l)).length===0,a.log.join(' | ').slice(0,300));
await browser.close();const f=R.filter(r=>!r.pass);console.log(`${R.length-f.length}/${R.length} passed`);process.exit(f.length?1:0)})();
