const {open,ok,R,chromium}=require('../lib.js');
const T0='2026-12-22T08:10:00+08:00';
const mk=async(a)=>{const {page}=a,cdp=await page.context().newCDPSession(page),box=await page.locator('#cv').boundingBox();
  const send=(type,pts)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pts.map(p=>({x:p[0]+box.x,y:p[1]+box.y,id:0,radiusX:8,radiusY:8,force:1}))});
  const drag=async(p,q,hold=0,n=8)=>{await send('touchStart',[p]);if(hold)await a.wait(hold);for(let i=1;i<=n;i++){await send('touchMove',[[p[0]+(q[0]-p[0])*i/n,p[1]+(q[1]-p[1])*i/n]]);await a.wait(16)}await send('touchEnd',[]);await a.wait(60)};
  const tapAt=async p=>{await send('touchStart',[p]);await a.wait(40);await send('touchEnd',[]);await a.wait(60)};
  const idle=async()=>{await page.waitForFunction(()=>__T.NAV.on&&!__T.NAV.loading,null,{timeout:30000});await a.wait(250)};
  /* 路線上 f 比例的點，與它側邊 off 公尺的點，都換成畫面座標 */
  const pt=(f,off=0)=>a.T(([f,off])=>{const N=__T.NAV,g=N.g,c=N.cum,s=N.dist*f;let i=0;while(i<c.length-2&&c[i+1]<s)i++;const t=(s-c[i])/((c[i+1]-c[i])||1),x=g[2*i]+(g[2*i+2]-g[2*i])*t,y=g[2*i+1]+(g[2*i+3]-g[2*i+1])*t,dx=g[2*i+2]-g[2*i],dy=g[2*i+3]-g[2*i+1],l=Math.hypot(dx,dy)||1,wx=x-dy/l*off,wy=y+dx/l*off,p=__T.proj(wx,wy,0);return {s:[p[0],p[1]],w:[wx,wy]}},[f,off]);
  const st=()=>a.T(()=>{const N=__T.NAV;return {n:N.via.length,via:N.via.map(v=>({x:Math.round(v.x),y:Math.round(v.y),n:v.n,id:v.id||null,at:Math.round(v.at),done:!!v.done})),dist:Math.round(N.dist),cus:N.cus,edit:N.edit,fb:N.fb,steps:N.steps.map(s=>[s.type,s.text,Math.round(s.len)]),toast:document.querySelector('#snack').textContent,ls:localStorage.getItem('tf9-via'),ed:!document.querySelector('#ed').hidden,sh:__T.sh(),sx:Math.round(__T.S.x),sy:Math.round(__T.S.y)}});
  const near=()=>a.T(()=>{const N=__T.NAV,g=N.g;return N.via.map(v=>{let d=1e9;for(let i=0;i<g.length-2;i+=2){const dx=g[i+2]-g[i],dy=g[i+3]-g[i+1],t=Math.max(0,Math.min(1,((v.x-g[i])*dx+(v.y-g[i+1])*dy)/(dx*dx+dy*dy||1)));d=Math.min(d,Math.hypot(v.x-g[i]-dx*t,v.y-g[i+1]-dy*t))}return Math.round(d)})});
  const click=async s=>{await page.evaluate(s=>document.querySelector(s).click(),s);await a.wait(250)};
  const sheet=async w=>{for(let i=0;i<5&&(await a.T(()=>__T.sh()))!==w;i++){await a.T(()=>document.querySelector('#grab').dispatchEvent(new MouseEvent('click',{detail:0})));await a.wait(350)}};
  return {send,drag,tapAt,idle,pt,st,near,click,sheet}};
(async()=>{const browser=await chromium.launch();
/* ---------- 沒有定位：從租屋處出發 ---------- */
{const a=await open({browser,time:T0,touch:true,geo:false});const {page}=a,h=await mk(a);await a.wait(400);
 await a.T(()=>{__T.navStart(__T.byId('work'),'foot')});await h.idle();
 let s=await h.st();const d0=s.dist,url0=a.routeReq.length;
 const p0=await a.T(()=>({edit:document.querySelector('#nv-edit')?.textContent,none:document.querySelector('#via-0')?.textContent,reset:!!document.querySelector('#nv-reset'),sec:[...document.querySelectorAll('#pane .sec')].map(x=>x.textContent)}));
 ok('V1 導航頁有「中繼點與改道」，預設是建議路線',p0.edit==='調整路線'&&/還沒有中繼點/.test(p0.none)&&!p0.reset&&p0.sec[0]==='中繼點與改道'&&s.n===0&&!s.cus,JSON.stringify(p0));
 await h.click('#nv-edit');s=await h.st();
 ok('V2 按「調整路線」進入調整狀態，面板收起、出現提示列',s.edit&&s.ed&&s.sh==='peek'&&(await a.T(()=>document.querySelector('#ed span').textContent))==='拖曳藍色路線改道，點圓點移除',JSON.stringify([s.edit,s.ed,s.sh]));
 let A=await h.pt(.5),B=await h.pt(.5,140);
 await h.drag(A.s,B.s);await h.idle();s=await h.st();let nr=await h.near();const u=a.routeReq[a.routeReq.length-1];
 ok('V3 拖曳路線後多一個中繼點並重新規劃',s.n===1&&s.cus&&s.dist!==d0&&/路線已更新/.test(s.toast)&&nr[0]<=12,JSON.stringify([s.n,s.dist,d0,s.toast,nr]));
 ok('V4 請求帶三個座標並要求直行通過',(u.match(/-?\d+\.\d+,-?\d+\.\d+/g)||[]).length===3&&/continue_straight=true/.test(u),u.slice(60,220));
 ok('V5 中繼點吸附到道路，離放開的位置不遠',Math.hypot(s.via[0].x-B.w[0],s.via[0].y-B.w[1])<=150,JSON.stringify([s.via[0],B.w.map(Math.round)]));
 const sum=s.steps.reduce((x,y)=>x+y[2],0);
 ok('V6 路線步驟合併成一段：只有最後一步是抵達，長度加總等於全程',s.steps.filter(x=>x[0]==='arrive').length===1&&s.steps[s.steps.length-1][0]==='arrive'&&s.steps.filter(x=>x[0]==='depart').length===1&&Math.abs(sum-s.dist)<s.dist*.03,`${sum} / ${s.dist} / ${s.steps.length} 步`);
 ok('V7 自訂路線記在這台裝置',/"work\|foot"/.test(s.ls||'')&&JSON.parse(s.ls)['work|foot'].v.length===1,s.ls);
 await h.sheet('full');
 const p1=await a.T(()=>({row:document.querySelector('#pane .vr')?.textContent,btn:[...document.querySelectorAll('#pane .vr button')].map(b=>b.getAttribute('aria-label')+(b.disabled?'×':'')),tag:[...document.querySelectorAll('#pane .tags .tg')].map(x=>x.textContent),gm:document.querySelector('#pane a[href*="google.com/maps"]').href,reset:!!document.querySelector('#nv-reset'),ed:document.querySelector('#nv-edit').textContent}));
 ok('V8 清單列出中繼點，有前移、後移、移除，並標示自訂路線',/^1.+拖曳改道｜[\d.]+ (m|km) 處$/.test(p1.row)&&p1.btn.length===3&&/移除中繼點 1/.test(p1.btn[2])&&p1.btn[0].endsWith('×')&&p1.btn[1].endsWith('×')&&p1.tag.includes('你自訂的路線')&&p1.reset&&p1.ed==='完成調整',JSON.stringify(p1));
 ok('V9 Google 地圖連結帶中繼點',/waypoints=24\.\d+,120\.\d+/.test(decodeURIComponent(p1.gm)),p1.gm.slice(40));
 await h.sheet('peek');
 /* 拖曳既有的圓點 */
 let vh=await a.T(()=>__T.vhits().map(v=>[v[0],v[1],v[2]]));const v0=s.via[0];B=await h.pt(.5,-120);
 await h.drag([vh[0][0],vh[0][1]],B.s);await h.idle();s=await h.st();nr=await h.near();
 ok('V10 拖曳圓點是移動同一個中繼點',s.n===1&&Math.hypot(s.via[0].x-v0.x,s.via[0].y-v0.y)>40&&nr[0]<=12,JSON.stringify([v0,s.via[0],nr]));
 vh=await a.T(()=>__T.vhits().map(v=>[v[0],v[1]]));await h.tapAt(vh[0]);await h.idle();s=await h.st();
 ok('V11 調整狀態下點圓點就移除，路線回到建議路線',s.n===0&&!s.cus&&Math.abs(s.dist-d0)<=2&&s.ls==='{}',JSON.stringify([s.n,s.dist,d0,s.ls]));
 A=await h.pt(.4);await h.tapAt(A.s);s=await h.st();
 ok('V12 只點路線不拖，不會改路線',s.n===0&&/拖到想走的路再放開/.test(s.toast),s.toast);
 await h.click('#edx');s=await h.st();ok('V13 按「完成」離開調整狀態',!s.edit&&!s.ed);
 /* 不在調整狀態 */
 A=await h.pt(.5);B=await h.pt(.5,140);const n0=a.routeReq.length;
 await h.drag(A.s,B.s,0);await a.wait(500);s=await h.st();
 ok('V14 沒按住就拖是移動地圖，不會改路線',s.n===0&&a.routeReq.length===n0,JSON.stringify([s.n,a.routeReq.length-n0]));
 await a.T(()=>{document.querySelector('#nv-edit').click();document.querySelector('#edx').click()});await a.wait(700);
 A=await h.pt(.5);B=await h.pt(.5,140);await h.drag(A.s,B.s,520);await h.idle();s=await h.st();
 ok('V15 按住路線約半秒再拖也能改道',s.n===1&&s.cus,JSON.stringify([s.n,s.toast]));
 vh=await a.T(()=>__T.vhits().map(v=>[v[0],v[1]]));await h.tapAt(vh[0]);await a.wait(200);s=await h.st();
 ok('V16 平常點圓點只顯示說明，不會誤刪',s.n===1&&/中繼點 1｜.+在路線頁可以移除/.test(s.toast),s.toast);
 /* 把地點加為中繼點 */
 await a.T(()=>__T.select('ss',false));await a.wait(500);
 const c0=await a.T(()=>document.querySelector('#via-add')?.textContent);
 await h.click('#via-add');await h.idle();s=await h.st();const u2=a.routeReq[a.routeReq.length-1];
 const stop=s.via.find(v=>v.id==='ss');
 ok('V17 導航中地點卡片可以「加為中繼點」',c0==='加為中繼點'&&s.n===2&&!!stop&&(await a.T(()=>__T.tab()))==='routes'&&/continue_straight=false/.test(u2)&&(u2.match(/-?\d+\.\d+,-?\d+\.\d+/g)||[]).length===4,JSON.stringify([c0,s.via]));
 ok('V18 停靠點在步驟裡有「經過中繼點」',s.steps.some(x=>x[0]==='via'&&/^經過中繼點 尚順購物中心/.test(x[1]))&&s.steps.filter(x=>x[0]==='arrive').length===1,JSON.stringify(s.steps.filter(x=>x[0]==='via')));
 await a.T(()=>__T.select('ss',false));await a.wait(500);
 ok('V19 已加入的地點改成「移除中繼點」',(await a.T(()=>document.querySelector('#via-rm')?.textContent))==='移除中繼點'&&!(await a.T(()=>document.querySelector('#via-add'))));
 await a.T(()=>__T.go('routes'));await a.wait(300);
 const o0=s.via.map(v=>v.id||v.n).join('>');
 await h.click('#pane [data-vd="0"]');await h.idle();s=await h.st();
 ok('V20 可以調整中繼點順序',s.via.map(v=>v.id||v.n).join('>')===o0.split('>').reverse().join('>')&&s.n===2,o0+' → '+s.via.map(v=>v.id||v.n).join('>'));
 await h.click('#pane [data-vx="0"]');await h.idle();s=await h.st();ok('V21 清單可以移除單一中繼點',s.n===1,JSON.stringify(s.via));
 await h.click('#nv-reset');await h.idle();s=await h.st();
 ok('V22 「恢復建議路線」清掉全部中繼點',s.n===0&&!s.cus&&Math.abs(s.dist-d0)<=2&&s.ls==='{}'&&!(await a.T(()=>document.querySelector('#nv-reset'))),JSON.stringify([s.n,s.dist,s.ls]));
 /* 記住並自動套用 */
 await a.T(()=>{document.querySelector('#nv-edit').click()});await a.wait(700);A=await h.pt(.5);B=await h.pt(.5,140);await h.drag(A.s,B.s);await h.idle();s=await h.st();const d1=s.dist;
 await a.T(()=>document.querySelector('#nbe').click());await a.wait(300);
 const e0=await a.T(()=>({on:__T.NAV.on,n:__T.NAV.via.length,ed:!document.querySelector('#ed').hidden,vh:__T.vhits().length}));
 ok('V23 結束導航後收掉調整狀態與圓點',!e0.on&&e0.n===0&&!e0.ed&&e0.vh===0,JSON.stringify(e0));
 await a.T(()=>{__T.navStart(__T.byId('work'),'foot')});await h.idle();s=await h.st();
 ok('V24 下次同一個起點與目的地自動套用自訂路線',s.n===1&&s.cus&&Math.abs(s.dist-d1)<=2&&/已套用你自訂的路線/.test(s.toast),JSON.stringify([s.n,s.dist,d1,s.toast]));
 await a.T(()=>{__T.navStart(__T.byId('work'),'moto')});await h.idle();s=await h.st();
 ok('V25 換交通工具不套用別種的自訂路線',s.n===0&&!s.cus,JSON.stringify([s.n,s.cus]));
 await a.T(()=>{__T.navStart(__T.byId('work'),'foot',false,__T.byId('park'))});await h.idle();s=await h.st();
 ok('V26 從別的地方出發不套用',s.n===0&&!s.cus,JSON.stringify([s.n,s.cus]));
 /* 連不上路線服務 */
 await a.T(()=>{__T.navStart(__T.byId('work'),'foot')});await h.idle();s=await h.st();const g0=await a.T(()=>__T.NAV.g.length);
 await a.T(()=>{document.querySelector('#nv-edit').click()});await a.wait(700);
 page.__block=true;A=await h.pt(.25);B=await h.pt(.25,120);await h.drag(A.s,B.s);await a.wait(1500);const s2=await h.st();
 ok('V27 連不上路線服務時路線與中繼點都不變',s2.n===1&&s2.dist===s.dist&&(await a.T(()=>__T.NAV.g.length))===g0&&/連不上路線服務，路線沒有變更/.test(s2.toast)&&s2.ls===s.ls&&!s2.fb,JSON.stringify([s2.n,s2.dist,s2.toast]));
 page.__block=false;
 ok('V28 備份包含自訂路線',await a.T(()=>__T.BKEYS.includes('tf9-via')));
 const txt=await a.T(()=>{__T.go('routes');return document.querySelector('#pane').innerText+document.querySelector('#ed').innerText});
 ok('V29 新增的文案不用全形句號',!/。/.test(txt));
 ok('V30 全程無 JS 錯誤',a.log.filter(l=>!/willReadFrequently|Failed to load resource|net::ERR/.test(l)).length===0,a.log.filter(l=>!/willReadFrequently/.test(l)).join(' | ').slice(0,300));
 await a.ctx.close()}
/* ---------- 有定位：走過中繼點 ---------- */
{const a=await open({browser,time:T0,touch:true});const {page}=a,h=await mk(a);await a.wait(400);
 await a.T(()=>{__T.navStart(__T.byId('work'),'foot')});await h.idle();
 await a.T(()=>{document.querySelector('#nv-edit').click()});await a.wait(700);
 let A=await h.pt(.3),B=await h.pt(.3,130);await h.drag(A.s,B.s);await h.idle();
 A=await h.pt(.7);B=await h.pt(.7,-120);await h.drag(A.s,B.s);await h.idle();let s=await h.st();
 ok('G1 有定位時一樣能拖出兩個中繼點，順序依路線先後',s.n===2&&s.via[0].at<s.via[1].at,JSON.stringify(s.via));
 await a.T(()=>{const N=__T.NAV,g=N.g,c=N.cum,t=N.via[0].at+40;let i=0;while(i<c.length-2&&c[i+1]<t)i++;const k=(t-c[i])/((c[i+1]-c[i])||1);const x=g[2*i]+(g[2*i+2]-g[2*i])*k,y=g[2*i+1]+(g[2*i+3]-g[2*i+1])*k;const ll=__T.m2ll(x,y);window.__pos=ll;__T.GPS.x=x;__T.GPS.y=y;__T.navUpdate(x,y)});await a.wait(300);
 s=await h.st();const row=await a.T(()=>{__T.go('routes');return [...document.querySelectorAll('#pane .vr')].map(r=>r.textContent+'|'+r.querySelectorAll('button').length)});
 ok('G2 走過的中繼點標為已經過，不再顯示圓點',s.via[0].done&&!s.via[1].done&&/已經過\|0$/.test(row[0])&&(await a.T(()=>__T.vhits().length))===1,JSON.stringify(row));
 await h.click('#pane [data-vx="1"]');await h.idle();const u=a.routeReq[a.routeReq.length-1];s=await h.st();
 ok('G3 重新規劃時不再繞回已經過的點',s.n===1&&s.via[0].done&&(u.match(/-?\d+\.\d+,-?\d+\.\d+/g)||[]).length===2,u.slice(60,200));
 ok('G4 全程無 JS 錯誤',a.log.filter(l=>!/willReadFrequently/.test(l)).length===0,a.log.join(' | ').slice(0,300));
 await a.ctx.close()}
/* ---------- 滑鼠與小螢幕 ---------- */
{const a=await open({browser,time:T0,geo:false,viewport:{width:1280,height:800}});const {page}=a,h=await mk(a);await a.wait(400);
 await a.T(()=>{__T.navStart(__T.byId('work'),'foot')});await h.idle();
 const box=await page.locator('#cv').boundingBox(),A=await h.pt(.5),B=await h.pt(.5,140);
 await page.mouse.move(box.x+A.s[0],box.y+A.s[1]);await page.mouse.down();await page.mouse.move(box.x+B.s[0],box.y+B.s[1],{steps:8});await page.mouse.up();await h.idle();const s=await h.st();
 ok('M1 用滑鼠可以直接拖曳路線',s.n===1&&s.cus,JSON.stringify([s.n,s.toast]));
 ok('M2 無 JS 錯誤',a.log.filter(l=>!/willReadFrequently/.test(l)).length===0,a.log.join(' | ').slice(0,300));
 await a.ctx.close()}
{const a=await open({browser,time:T0,touch:true,geo:false,viewport:{width:320,height:568}});const {page}=a,h=await mk(a);await a.wait(400);
 await a.T(()=>{localStorage.setItem('x','1');__T.navStart(__T.byId('work'),'foot')});await h.idle();
 await a.T(()=>__T.select('ss',false));await a.wait(400);await h.click('#via-add');await h.idle();
 await h.sheet('full');
 const o=await a.T(()=>{const p=document.querySelector('#pane'),r=p.getBoundingClientRect();return {ow:p.scrollWidth-p.clientWidth,bad:[...p.querySelectorAll('.vr *,#nv-edit')].filter(e=>e.getBoundingClientRect().right>r.right+.5).length,rows:p.querySelectorAll('.vr').length,min:Math.min(...[...p.querySelectorAll('.vr button')].map(b=>b.getBoundingClientRect().width))}});
 ok('S1 320 寬度下中繼點清單不溢出，按鈕夠大',o.ow<=0&&o.bad===0&&o.rows===1&&o.min>=40,JSON.stringify(o));
 await a.ctx.close()}
await browser.close();const f=R.filter(r=>!r.pass);console.log(`${R.length-f.length}/${R.length} passed`);process.exit(f.length?1:0)})();
