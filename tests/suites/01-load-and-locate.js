const {open,ok,R,chromium,WORK}=require('../lib.js');const fs=require('fs');
const FRI10='2026-12-18T10:00:00+08:00',FRI17='2026-12-18T17:00:00+08:00';
(async()=>{
const browser=await chromium.launch();
/* ---------- A 載入 ---------- */
{const a=await open({browser,time:FRI10});
 const d=await a.T(()=>({n:__T.P.length,title:document.title,tab:__T.tab(),sun:document.querySelector('#sun').textContent,nb:document.querySelector('#nb').hidden,
   dump:{P:__T.P,RTD:{pts:__T.RTD.pts,routes:__T.RTD.routes.map(r=>({id:r.id,a:r.a,b:r.b,car:{dist:r.car.dist,dur:r.car.dur},bike:{dist:r.bike.dist,dur:r.bike.dur},foot:{dist:r.foot.dist,dur:r.foot.dur},moto:__T.motoMin(r)}))},GEAR:__T.GEAR,CHECKS:__T.CHECKS,FIELDS:__T.FIELDS,DAY:__T.DAY,WK:__T.WK,SORT:__T.SORT,FACTS:__T.FACTS,DAYSET:__T.DAYSET,walk:__T.P.map(p=>[p.id,Math.round(p.d),__T.walkMin(p.d)])}}));
 {const seen=new WeakSet();fs.writeFileSync(WORK+'/dump.json',JSON.stringify(d.dump,(k,v)=>{if(v&&typeof v==='object'){if(seen.has(v))return undefined;seen.add(v)}return v}))}
 ok('A1 載入無錯誤',a.log.length===0,a.log.join(' | ')||'console 乾淨');
 ok('A2 46 個地點、預設探索頁',d.n===46&&d.tab==='explore',`${d.n} / ${d.tab} / ${d.title}`);
 ok('A3 天黑膠囊',/\d\d:\d\d 天黑/.test(d.sun),d.sun);
 await a.shot('A-load');

 /* ---------- B 定位藍點 ---------- */
 await a.geo(24.68988,120.91156,10);              // 洗特樂附近
 await a.page.click('#hm');await a.wait(1200);
 let g=await a.T(()=>{const G=__T.GPS,S=__T.S,p=__T.proj(G.x,G.y,0),d=__T.dims(),c=document.querySelector('#cv'),px=c.getContext('2d').getImageData(Math.round(p[0]*d.DPR),Math.round(p[1]*d.DPR),1,1).data;
   return {on:G.on,follow:G.follow,x:G.x,y:G.y,sx:S.x,sy:S.y,px:[...px],cls:document.querySelector('#hm').className,aria:document.querySelector('#hm').getAttribute('aria-label')}});
 ok('B1 按定位鈕後取得位置',g.on&&g.follow&&/on/.test(g.cls),`GPS(${g.x.toFixed(0)},${g.y.toFixed(0)}) ${g.aria}`);
 ok('B2 地圖中心移到我的位置',Math.hypot(g.sx-g.x,g.sy-g.y)<2,`center Δ=${Math.hypot(g.sx-g.x,g.sy-g.y).toFixed(1)} m`);
 ok('B3 畫出藍點',g.px[0]===66&&g.px[1]===133&&g.px[2]===244,'pixel rgb '+g.px.slice(0,3));
 await a.shot('B-bluedot');
 await a.geo(24.68940,120.91100,10);await a.wait(700);
 g=await a.T(()=>({x:__T.GPS.x,y:__T.GPS.y,sx:__T.S.x,sy:__T.S.y}));
 ok('B4 移動時藍點與地圖跟著走',Math.hypot(g.sx-g.x,g.sy-g.y)<1&&Math.abs(g.x-132.6)<5,`GPS(${g.x.toFixed(0)},${g.y.toFixed(0)})`);
 // 拖動地圖 → 取消跟隨
 await a.page.mouse.move(200,400);await a.page.mouse.down();await a.page.mouse.move(260,460,{steps:5});await a.page.mouse.up();
 g=await a.T(()=>({f:__T.GPS.follow,cls:document.querySelector('#hm').className}));
 ok('B5 手動拖地圖後停止跟隨',g.f===false&&!/\bon\b/.test(g.cls),'follow='+g.f);

 /* ---------- C 地點頁內導航 ---------- */
 await a.geo(24.68831,120.90969,8);await a.wait(400);
 await a.page.click('#pane .li[data-id="megapx"]');await a.wait(700);
 const links=await a.T(()=>[...document.querySelectorAll('#pane .acts a')].map(x=>x.href));
 ok('C0 地點頁保留 Google 地圖連結',links.filter(l=>/google\.com\/maps\/dir/.test(l)).length===1,links[0]);
 await a.page.click('#pane [data-nav="foot"]');
 await a.page.waitForFunction(()=>__T.NAV.on&&!__T.NAV.loading,null,{timeout:20000});await a.wait(900);
 let n=await a.T(()=>({tab:__T.tab(),fb:__T.NAV.fb,origin:__T.NAV.origin,steps:__T.NAV.steps.map(s=>s.text),dist:__T.NAV.dist,dur:__T.NAV.dur,nb:!document.querySelector('#nb').hidden,
   d:document.querySelector('#nbd').textContent,x:document.querySelector('#nbx').textContent,r:document.querySelector('#nbr').textContent,nav:document.documentElement.dataset.nav,sh:__T.sh(),
   say:[...__say],wl:[...__wl],bar:getComputedStyle(document.querySelector('.top>.bar')).display,bg:getComputedStyle(document.querySelector('#nb')).backgroundColor}));
 ok('C1 頁內導航啟動、未落到直線備援',n.tab==='routes'&&!n.fb&&n.nav==='1',`起點=${n.origin}，${Math.round(n.dist)} m / ${Math.round(n.dur/60)} 分，${n.steps.length} 步`);
 ok('C2 從目前位置算路線',/routed-foot\/route\/v1\/driving\/120\.9096\d*,24\.6883\d*;120\.90371,24\.68654/.test(a.routeReq.filter(u=>!/continue_straight/.test(u)).at(-1)),a.routeReq.filter(u=>!/continue_straight/.test(u)).at(-1).replace(/\?.*/,''));
 ok('C3 導航橫幅顯示下一個轉彎與距離',n.nb&&/\d/.test(n.d)&&n.x.length>1&&/剩 .*｜\d+ 分｜\d\d:\d\d 到/.test(n.r)&&n.bg==='rgb(28, 28, 30)',`「${n.d}」「${n.x}」「${n.r}」`);
 ok('C4 導航時搜尋列收起、面板縮小',n.bar==='none'&&n.sh==='peek',`bar=${n.bar} sheet=${n.sh}`);
 ok('C5 中文語音：規劃與出發',n.say[0]==='正在規劃路線'&&/^開始導航到大全聯 頭份店，全程 .*大約 \d+ 分鐘[，。]/.test(n.say[1]||''),n.say.join(' / '));
 ok('C6 螢幕常亮（Wake Lock）已請求',n.wl[0]==='req:screen',n.wl.join(','));
 ok('C7 路線步驟為中文',n.steps.every(t=>/[\u4e00-\u9fff]/.test(t))&&n.steps.at(-1)==='抵達目的地',n.steps.join(' → '));
 await a.shot('C-nav-start');

 /* ---------- D 沿路前進 ---------- */
 const pts=await a.T(()=>{const N=__T.NAV,o=[];for(let s=0;s<=N.dist+1;s+=12){let i=0;const c=N.cum,g=N.g;while(i<c.length-2&&c[i+1]<s)i++;const l=c[i+1]-c[i]||1,t=Math.max(0,Math.min(1,(s-c[i])/l));o.push(__T.m2ll(g[2*i]+(g[2*i+2]-g[2*i])*t,g[2*i+1]+(g[2*i+3]-g[2*i+1])*t))}o.push(__T.m2ll(g=N.g.at(-2),N.g.at(-1)));return o;var g});
 const seen=[];let prevRem=1e9,mono=true;
 for(const p of pts){await a.geo(p[0],p[1],6);await a.wait(110);
   const s=await a.T(()=>({d:document.querySelector('#nbd').textContent,x:document.querySelector('#nbx').textContent,rem:__T.NAV.dist-__T.NAV.prog,si:__T.NAV.si,arr:__T.NAV.arr}));
   if(s.rem>prevRem+3)mono=false;prevRem=s.rem;if(!seen.length||seen.at(-1).x!==s.x)seen.push(s)}
 await a.wait(500);
 n=await a.T(()=>({say:[...__say],arr:__T.NAV.arr,d:document.querySelector('#nbd').textContent,x:document.querySelector('#nbx').textContent,rot:__T.S.rot,hd:__T.NAV.hd,cur:document.querySelectorAll('#pane .st.past').length}));
 ok('D1 橫幅隨位置更新、剩餘距離遞減',mono&&seen.length>=3,seen.map(s=>s.x).join(' → '));
 const turnSay=n.say.filter(t=>/^前方 /.test(t)),nearSay=n.say.slice(2).filter(t=>!/^前方|^抵達|^正在|^開始/.test(t));
 ok('D2 轉彎前有「前方 N 公尺」預告',turnSay.length>=1,turnSay.join(' / '));
 ok('D3 轉彎點再報一次',nearSay.length>=1,nearSay.join(' / '));
 ok('D4 抵達播報與橫幅',n.arr&&n.d==='已抵達'&&n.say.includes('抵達大全聯 頭份店'),`${n.d}｜${n.x}`);
 await a.shot('D-arrived');

 /* ---------- E 偏離重算 ---------- */
 await a.page.click('#nbe');await a.wait(400);
 let e=await a.T(()=>({nb:document.querySelector('#nb').hidden,nav:document.documentElement.dataset.nav,wl:[...__wl],on:__T.NAV.on}));
 ok('E0 結束導航：橫幅收起、釋放常亮',e.nb&&!e.nav&&!e.on&&e.wl.at(-1)==='rel',e.wl.join(','));
 await a.geo(24.68831,120.90969,8);await a.wait(400);
 await a.T(()=>{__say.length=0});
 await a.page.click('#nav [data-t="explore"]');await a.page.click('#desel').catch(()=>{});
 await a.page.click('#pane .li[data-id="wg"]');await a.wait(500);await a.page.click('#pane [data-nav="foot"]');
 await a.page.waitForFunction(()=>__T.NAV.on&&!__T.NAV.loading);await a.wait(300);
 const before=a.routeReq.length,g0=await a.T(()=>__T.NAV.g.length);
 // 往北偏離 ~160 m（黃昏市場以北）
 for(let i=0;i<3;i++){await a.geo(24.6899+i*0.00005,120.9085,8);await a.wait(400)}
 let e1=await a.T(()=>({off:__T.NAV.off,say:[...__say]}));
 ok('E1 偏離 3 次定位但未滿 12 秒：不重算',a.routeReq.length===before&&e1.off>=3,`off=${e1.off}`);
 await a.wait(12500);await a.geo(24.69005,120.9085,8);await a.wait(1500);
 await a.page.waitForFunction(()=>!__T.NAV.loading);
 e1=await a.T(()=>({say:[...__say],on:__T.NAV.on,origin:__T.NAV.origin,x0:__T.NAV.g[0],y0:__T.NAV.g[1],gx:__T.GPS.x,gy:__T.GPS.y,dist:__T.NAV.dist}));
 ok('E2 偏離後自動重算並語音提示',a.routeReq.slice(before).filter(u=>!/continue_straight/.test(u)).length===1&&e1.say.includes('偏離路線，重新規劃'),a.routeReq.at(-1).replace(/\?.*/,'').replace(/.*driving\//,''));
 ok('E3 新路線從偏離後的位置出發',Math.hypot(e1.x0-e1.gx,e1.y0-e1.gy)<60&&e1.on,`起點距我 ${Math.hypot(e1.x0-e1.gx,e1.y0-e1.gy).toFixed(0)} m，新路線 ${Math.round(e1.dist)} m`);
 await a.shot('E-reroute');

 /* ---------- N 換交通工具、M 語音開關 ---------- */
 await a.page.click('#grab');await a.wait(400);
 const b4=a.routeReq.length;await a.page.click('#pane [data-nm="bike"]');
 await a.page.waitForFunction(()=>!__T.NAV.loading&&__T.NAV.mode==='bike');await a.wait(300);
 ok('N1 導航中切換腳踏車會重新規劃',a.routeReq.slice(b4).filter(u=>!/continue_straight/.test(u)).length===1&&a.routeReq.slice(b4).every(u=>/routed-bike/.test(u)),'profile '+a.routeReq.at(-1).match(/routed-\w+/)[0]);
 await a.page.click('#pane [data-nm="moto"]');await a.page.waitForFunction(()=>!__T.NAV.loading&&__T.NAV.mode==='moto');await a.wait(300);
 const mt=await a.T(()=>({dur:__T.NAV.dur,dist:__T.NAV.dist,gl:document.querySelector('#pane .acts a').href}));
 ok('N2 機車走汽車路網、時間不低於 25 km/h 換算',/routed-car/.test(a.routeReq.at(-1))&&mt.dur>=mt.dist*.93/(25/3.6),`${Math.round(mt.dist)} m / ${Math.round(mt.dur)} s`);
 ok('N3 導航頁保留 Google 地圖（機車模式）',/travelmode=two-wheeler/.test(mt.gl),mt.gl);
 await a.T(()=>{__say.length=0});
 await a.page.click('#nv-voice');await a.wait(200);
 await a.page.click('#pane [data-nm="foot"]');await a.page.waitForFunction(()=>!__T.NAV.loading&&__T.NAV.mode==='foot');await a.wait(300);
 const v=await a.T(()=>({say:[...__say],voice:__T.NAV.voice,ls:localStorage.getItem('tf5-nav'),lbl:document.querySelector('#nv-voice').textContent}));
 ok('M1 語音可關閉且記住設定',v.voice===false&&v.say.length===0&&/"voice":false/.test(v.ls)&&/語音關/.test(v.lbl),v.ls);
 ok('Z1 整段操作無 JS 錯誤',a.log.length===0,a.log.join(' | ')||'console 乾淨');
 await a.ctx.close();}
await browser.close();
fs.writeFileSync(WORK+'/r1.json',JSON.stringify(R));
})().catch(e=>{console.error('HARNESS ERROR',e);process.exit(1)});
