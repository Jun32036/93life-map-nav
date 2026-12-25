const {open,ok,R,chromium,WORK}=require('../lib.js');const fs=require('fs');
const navReady=a=>a.page.waitForFunction(()=>__T.NAV.on&&!__T.NAV.loading,null,{timeout:25000});
const T=h=>`2026-12-18T${h}:00+08:00`;
(async()=>{const browser=await chromium.launch();
/* 模擬 Claude 頁面：定位被拒、外部連線被擋、系統深色 */
{const a=await open({browser,time:T('10:00'),geo:false,block:true,dark:true});
 const th=await a.T(()=>({bg:getComputedStyle(document.body).backgroundColor,sheet:getComputedStyle(document.querySelector('#sheet')).backgroundColor,px:[...document.querySelector('#cv').getContext('2d').getImageData(5,document.querySelector('#cv').height-40,1,1).data].slice(0,3),os:matchMedia('(prefers-color-scheme: dark)').matches}));
 ok('S1 系統是深色時頁面仍是淺色',th.os&&th.bg==='rgb(255, 255, 255)'&&th.sheet==='rgb(244, 244, 244)'&&th.px[0]+th.px[1]+th.px[2]>450,`系統深色=${th.os}；底色 ${th.bg}；地圖 ${th.px}`);
 await a.T(()=>{document.documentElement.dataset.theme='dark'});await a.wait(300);
 const th2=await a.T(()=>({bg:getComputedStyle(document.body).backgroundColor,px:[...document.querySelector('#cv').getContext('2d').getImageData(5,document.querySelector('#cv').height-40,1,1).data].slice(0,3)}));
 ok('S2 外層指定深色主題也不變暗',th2.bg==='rgb(255, 255, 255)'&&th2.px[0]+th2.px[1]+th2.px[2]>450,`底色 ${th2.bg}；地圖 ${th2.px}`);
 /* 選取地點：虛線沿道路 */
 await a.page.click('#pane .li[data-id="bus"]');await a.wait(900);
 const sel=await a.T(()=>{const btn=[...document.querySelectorAll('#pane .acts>*')].map(b=>b.textContent);return {btn}});
 ok('S3 地點頁按鈕順序：步行、機車、腳踏車、回租屋處、Google 地圖',sel.btn.filter(b=>!/少去/.test(b)).join('|')==='步行導航|機車|腳踏車|回租屋處|Google 地圖'&&sel.btn.includes('標為少去'),sel.btn.join('、'));
 await a.shot('S-select');
 await a.page.click('#pane [data-nav="foot"]');await navReady(a);await a.wait(900);
 let n=await a.T(()=>({fb:__T.NAV.fb,emb:__T.NAV.emb,pts:__T.NAV.g.length/2,steps:__T.NAV.steps.map(s=>s.text+' '+Math.round(s.len)),dist:__T.NAV.dist,min:__T.navStats().min,toast:document.querySelector('#snack').textContent,x:document.querySelector('#nbx').textContent,d:document.querySelector('#nbd').textContent}));
 ok('S4 步行到國光客運：沿道路的真實路線（不是直線）',n.emb&&n.pts>4&&n.steps.length>=3&&n.dist>232*1.05,`${Math.round(n.dist)} m（直線 232 m）/ ${n.min} 分 / ${n.pts} 點；${n.steps.join(' → ')}`);
 ok('S5 定位訊息改成說明 Claude 頁面的限制',/Claude 的頁面不開放定位/.test(n.toast),n.toast);
 await a.shot('S-nav-bus');
 await a.page.click('#grab');await a.wait(300);
 const hints=await a.T(()=>[...document.querySelectorAll('#pane .hint')].map(x=>x.textContent));
 ok('S6 不再顯示「連不上路線服務」',!hints.some(h=>/連不上/.test(h)),hints.join(' ／ '));
 const seg=await a.T(()=>[...document.querySelectorAll('#pane .seg button')].map(b=>b.textContent).join('|'));
 ok('S7 導航中交通工具順序：步行、機車、腳踏車',seg==='步行|機車|腳踏車',seg);
 await a.page.click('#pane [data-nm="moto"]');await a.page.waitForFunction(()=>!__T.NAV.loading&&__T.NAV.mode==='moto');await a.wait(500);
 n=await a.T(()=>({emb:__T.NAV.emb,dist:__T.NAV.dist,dur:__T.NAV.dur,steps:__T.NAV.steps.map(s=>s.text)}));
 ok('S8 切機車：用機車路線、時間不低於 25 km/h 換算',n.emb&&n.dur>=n.dist*.9/(25/3.6)&&n.steps.length>=2,`${Math.round(n.dist)} m / ${Math.round(n.dur)} 秒；${n.steps.join(' → ')}`);
 await a.T(()=>{__say.length=0});await a.page.click('#nv-sim');await a.page.waitForFunction(()=>__T.NAV.arr,null,{timeout:120000});
 const say=await a.T(()=>[...__say]);
 ok('S9 預覽沿路線跑完並報路名',say.at(-1)==='抵達國光客運 頭份站',say.join(' / '));
 await a.wait(3400);await a.page.click('#nbe');await a.wait(300);
 /* 回租屋處 */
 await a.page.click('#nav [data-t="explore"]');await a.wait(300);
 await a.page.click('#desel').catch(()=>{});await a.wait(200);
 await a.page.click('#nav-home');await a.wait(800);
 const t2=await a.T(()=>({on:__T.NAV.on,toast:document.querySelector('#snack').textContent}));
 ok('S10 沒定位按「導航回租屋處」：提示改點所在地點',!t2.on&&/先點你所在的地點/.test(t2.toast),t2.toast);
 await a.page.click('#pane .li[data-id="megapx"]');await a.wait(600);await a.page.click('#nav-back');await navReady(a);await a.wait(700);
 n=await a.T(()=>({emb:__T.NAV.emb,dest:__T.NAV.dest.id,origin:__T.NAV.origin,dist:__T.NAV.dist,mode:__T.NAV.mode,min:__T.navStats().min,steps:__T.NAV.steps.length,x0:__T.NAV.g[0],y0:__T.NAV.g[1],px:__T.byId('megapx').x,py:__T.byId('megapx').y}));
 ok('S11 從大全聯「回租屋處」：真實路線、起點在大全聯',n.emb&&n.dest==='home'&&n.origin==='大全聯 頭份店'&&Math.hypot(n.x0-n.px,n.y0-n.py)<90&&n.steps>=3,`${n.origin}→租屋處 ${Math.round(n.dist)} m / ${n.min} 分（${n.mode}）`);
 await a.shot('S-back-home');
 await a.page.click('#nbe');await a.wait(300);
 /* 全部 34 個地點 × 3 種方式都有路線 */
 const cov=await a.T(async()=>{const miss=[];for(const p of __T.P){if(p.id==='home')continue;for(const m of ['foot','moto','bike'])for(const [o,d,f] of [[[24.68831,120.90969],p,'home'],[p.ll,__T.byId('home'),p.id]]){const r=__T.embRoute(o,d,m,f);if(!r||r.g.length<4||r.steps.length<2)miss.push(f+'>'+d.id+' '+m)}}return miss});
 ok('S12 45 個地點往返 × 步行／機車／腳踏車共 270 條都有內建路線',cov.length===0,cov.join(', ')||'270 / 270');
 ok('S13 全程無 JS 錯誤',a.log.filter(x=>!/ERR_FAILED|Failed to load resource/.test(x)).length===0,a.log.filter(x=>!/ERR_FAILED|Failed to load resource/.test(x)).join(' | ')||'乾淨');
 await a.ctx.close();}
/* 一般分頁（有定位、有網路）：照舊即時路線 */
{const a=await open({browser,time:T('10:00')});
 await a.page.click('#hm');await a.wait(900);
 await a.page.click('#pane .li[data-id="bus"]');await a.wait(500);await a.page.click('#pane [data-nav="foot"]');await navReady(a);await a.wait(400);
 const n=await a.T(()=>({emb:__T.NAV.emb,fb:__T.NAV.fb,origin:__T.NAV.origin}));
 ok('S14 一般分頁有定位有網路：照舊用即時路線',!n.emb&&!n.fb&&n.origin==='目前位置'&&/routed-foot/.test(a.routeReq.at(-1)),n.origin);
 await a.page.click('#nbe');await a.wait(300);await a.page.click('#nav [data-t="explore"]');await a.wait(200);
 await a.page.click('#nav-back');await navReady(a);await a.wait(400);
 const b=await a.T(()=>({origin:__T.NAV.origin,dest:__T.NAV.dest.id,emb:__T.NAV.emb}));
 ok('S15 有定位時「回租屋處」從目前位置出發',b.origin==='目前位置'&&b.dest==='home'&&!b.emb,b.origin);
 await a.ctx.close();}
await browser.close();fs.writeFileSync(WORK+'/r7.json',JSON.stringify(R))})().catch(e=>{console.error('HARNESS ERROR',e);process.exit(1)});
