const {open,ok,R,chromium}=require('../lib.js');
const T=(d,h)=>`2026-12-${d}T${h}:00+08:00`;
const cards=a=>a.T(()=>[...document.querySelectorAll('.dc')].map(c=>({t:c.querySelector('b').textContent,v:c.querySelector('strong').textContent,c:c.querySelector('span').textContent})));
(async()=>{const browser=await chromium.launch();
{const a=await open({browser,time:T(18,'14:10'),touch:true});const {page}=a;await a.wait(400);
 const nav=await a.T(()=>{const bs=[...document.querySelectorAll('#nav button')];return bs.map(b=>{const r=b.getBoundingClientRect(),l=b.querySelector('.nl');return {on:b.classList.contains('on'),al:b.getAttribute('aria-label'),lv:getComputedStyle(l).display!=='none',w:r.width,h:r.height,r:r.right,l:r.left}})});
 ok('U1 底部導覽五個分頁，只有選中的顯示文字',nav.length===5&&nav.filter(n=>n.on).length===1&&nav.every(n=>n.lv===n.on)&&nav.every(n=>n.al),JSON.stringify(nav.map(n=>n.al+(n.lv?'*':''))));
 ok('U2 導覽按鈕點擊範圍至少 44 高、46 寬',nav.every(n=>n.h>=44&&n.w>=46),nav.map(n=>Math.round(n.w)+'x'+Math.round(n.h)).join(' '));
 const home0=await a.T(()=>{const S=__T.S,sc=Math.min(1.15,Math.max(.8,S.z*1.1)),cv=document.querySelector('#cv'),k=cv.width/cv.clientWidth,r=14*sc,q=__T.proj(0,0,0);return [...cv.getContext('2d').getImageData(Math.round((q[0]-r*.78)*k),Math.round((q[1]-r*1.6)*k),1,1).data].slice(0,3).join(',')});
 const qa=await a.T(()=>[...document.querySelectorAll('.qa button')].map(b=>b.textContent));
 ok('U3 首頁四個快速功能',qa.join('|')==='回租屋處|我的位置|通勤路線|裝備清單',qa.join('|'));
 const c=await cards(a),sun=await a.T(()=>document.querySelector('#sun').textContent);
 ok('U4 今日資訊四張卡片',c.length===4&&c.map(x=>x.t).join('|')==='天黑時間|倒垃圾|入住待辦|重要日期',JSON.stringify(c));
 ok('U5 天黑時間與搜尋列一致',sun.includes(c[0].v)&&/還有 3 小時 \d+ 分/.test(c[0].c),c[0].v+' '+c[0].c+'｜'+sun);
 ok('U6 週五 14:10 倒垃圾為清潔隊定點站到 17:00',c[1].v==='現在可丟'&&c[1].c==='清潔隊定點站，到 17:00',c[1].v+' '+c[1].c);
 ok('U7 入住待辦 0 / 6、重要日期為今天簽約',c[2].v==='0 / 6'&&c[3].v==='今天'&&c[3].c==='12/18 簽約，交鑰匙',c[2].v+'｜'+c[3].v+' '+c[3].c);
 {const q=await a.T(()=>{const S=__T.S,sc=Math.min(1.15,Math.max(.8,S.z*1.1)),cv=document.querySelector('#cv'),k=cv.width/cv.clientWidth,g=cv.getContext('2d'),r=11*sc,out={};
   for(const id of ['px','mkt','wg','post']){const p=__T.byId(id),q=__T.proj(p.x,p.y,0),y=q[1]-r*1.6,f=x=>[...g.getImageData(Math.round(x*k),Math.round(y*k),1,1).data].slice(0,3).join(',');out[id]=f(q[0]-r*.89)+'|'+f(q[0]-r*.68)}return out});
  ok('U32 一般圖釘是白底黃圈',Object.values(q).filter(v=>v==='255,211,51|255,255,255').length>=2,JSON.stringify(q))}
 await page.click('.dc >> nth=1');await a.wait(900);
 ok('U8 點倒垃圾卡片選到清潔隊定點站',await a.T(()=>__T.S.sel&&__T.S.sel.id)==='gteam');
 const pc=await a.T(()=>{const c=document.querySelector('.card.pc');return c&&{h:c.querySelector('h2').textContent,btn:getComputedStyle(c.querySelector('.btn.fill')).backgroundColor}});
 ok('U9 地點詳情是白色卡片，主要按鈕為黃色',pc&&pc.h.includes('清潔隊')&&pc.btn==='rgb(255, 211, 51)',JSON.stringify(pc));
 // 圖釘顏色
 const px=await a.T(()=>{const S=__T.S,sc=Math.min(1.15,Math.max(.8,S.z*1.1)),cv=document.querySelector('#cv'),k=cv.width/cv.clientWidth,g=cv.getContext('2d');
   const at=(p,r)=>{const q=__T.proj(p.x,p.y,0),x=q[0]-r*.78,y=q[1]-r*1.6;return [...g.getImageData(Math.round(x*k),Math.round(y*k),1,1).data].slice(0,3).join(',')};
   return {sel:at(S.sel,16*sc),home:at(__T.byId('home'),14*sc)}});
 ok('U10 選取的圖釘黃色、租屋處圖釘黑色',px.sel==='255,211,51'&&home0==='28,28,30',JSON.stringify(px));
 await page.click('#desel');await a.wait(300);
 await page.click('.dc >> nth=2');await a.wait(500);
 const td=await a.T(()=>{const h=document.querySelector('#s-todo').getBoundingClientRect(),p=document.querySelector('#pane').getBoundingClientRect();return {tab:__T.tab(),in:h.top>=p.top-2&&h.bottom<=p.bottom+2}});
 ok('U11 點入住待辦卡片到租屋分頁的待辦區',td.tab==='rental'&&td.in,JSON.stringify(td));
 await page.evaluate(()=>document.querySelector('#grab').dispatchEvent(new MouseEvent('click',{detail:0})));await a.wait(400);
 await page.click('.row.td >> nth=1');await a.wait(200);
 await page.click('#nav [data-t=explore]');await a.wait(300);
 ok('U12 勾一項待辦後首頁顯示 1 / 6',(await cards(a))[2].v==='1 / 6');
 await page.click('.qa [data-tab=routes]');await a.wait(300);ok('U13 通勤路線按鈕到路線分頁',await a.T(()=>__T.tab())==='routes');
 await page.click('#nav [data-t=explore]');await a.wait(200);
 await page.click('#nav-home');await page.waitForFunction(()=>__T.NAV.on&&!__T.NAV.loading,null,{timeout:25000});
 const nb=await a.T(()=>({bg:getComputedStyle(document.querySelector('#nb')).backgroundColor,d:getComputedStyle(document.querySelector('#nbd')).color}));
 ok('U14 回租屋處開始導航，橫幅黑底黃字',nb.bg==='rgb(28, 28, 30)'&&nb.d==='rgb(255, 211, 51)',JSON.stringify(nb));
 await page.click('#nbe');await a.wait(300);
 // 卡片化與對比
 const SOLO='.hd,h3,.sec,.acts,.seg,.mv,.rc,.tot,.tiles,.note,.warn,.hint,.ok,.empty,.qa,.dyn,.card';
 const res={};
 for(const t of ['explore','routes','daily','gear','rental']){await page.click(`#nav [data-t=${t}]`);await a.wait(250);
  res[t]=await a.T(SOLO=>{const pane=document.querySelector('#pane');
   const bad=[...pane.children].filter(n=>!n.matches(SOLO)).length,nest=pane.querySelectorAll('.card .card').length;
   const lum=c=>{const f=v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4};return .2126*f(c[0])+.7152*f(c[1])+.0722*f(c[2])};
   const rgb=s=>{const m=s.match(/[\d.]+/g).map(Number);return m};
   const bgOf=e=>{for(;e;e=e.parentElement){const b=getComputedStyle(e),c=rgb(b.backgroundColor);if(c.length<4||c[3]>.9)return c;if(b.backgroundImage!=='none')return null}return [255,255,255]};
   const low=[];
   for(const e of pane.querySelectorAll('*')){if(![...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim()))continue;const st=getComputedStyle(e);if(st.display==='none'||st.visibility==='hidden'||!e.getClientRects().length)continue;
     let op=1;for(let p=e;p&&p!==pane;p=p.parentElement)op*=+getComputedStyle(p).opacity;if(op<.99)continue;
     const bg=bgOf(e);if(!bg)continue;const fg=rgb(st.color),la=lum(fg),lb=lum(bg),cr=(Math.max(la,lb)+.05)/(Math.min(la,lb)+.05),fs=parseFloat(st.fontSize),big=fs>=24||(fs>=18.66&&+st.fontWeight>=700);
     if(cr<(big?3:4.5))low.push(e.textContent.trim().slice(0,12)+' '+cr.toFixed(2))}
   const pr=pane.getBoundingClientRect();let ov=pane.scrollWidth>pane.clientWidth+1?['pane']:[];
   for(const c of pane.querySelectorAll('.card,.rc,.mv,.tot,.qa,.dc,.tile')){const r=c.getBoundingClientRect();if(r.right>pr.right+1)ov.push(c.className);for(const e of c.querySelectorAll('*')){if(e.closest('.acts'))continue;const q=e.getBoundingClientRect();if(q.width&&q.right>r.right+1.5){ov.push(e.tagName+'.'+e.className+':'+e.textContent.slice(0,8));break}}}
   return {bad,nest,low:[...new Set(low)],ov,cards:pane.querySelectorAll('.card').length}},SOLO)}
 ok('U15 各分頁的列都收進白色卡片，沒有卡片套卡片',Object.entries(res).every(([k,r])=>r.bad===0&&r.nest===0&&(k==='routes'||r.cards>0)),JSON.stringify(Object.fromEntries(Object.entries(res).map(([k,v])=>[k,v.cards]))));
 ok('U16 各分頁文字對比達 4.5（大字 3）',Object.values(res).every(r=>r.low.length===0),JSON.stringify(Object.fromEntries(Object.entries(res).map(([k,v])=>[k,v.low]))));
 ok('U17 412 寬各分頁沒有內容超出卡片',Object.values(res).every(r=>r.ov.length===0),JSON.stringify(Object.fromEntries(Object.entries(res).map(([k,v])=>[k,v.ov]))));
 await page.click('#nav [data-t=explore]');await a.wait(200);
 const n0=await a.T(()=>document.querySelectorAll('#pane .li').length);
 ok('U18 地點清單 31 筆（另收起 3 間少去的）',n0===31,n0);
 const txt=await a.T(()=>document.querySelector('#app').innerText);
 ok('U19 介面沒有全形句號，也沒有品牌字樣',!/。/.test(txt)&&!/全支付|PXPay|pxpay/i.test(await page.content()),'');
 {const l=a.log.filter(x=>!/willReadFrequently/.test(x));ok('U20 全程沒有錯誤訊息',l.length===0,l.join(' | ')||'乾淨')}
 await a.ctx.close()}
/* 倒垃圾與天色卡片在不同時間 */
for(const [d,h,ev,ec,name] of [[18,'07:00','現在可丟','上地標定點，到 08:00','週五 07:00'],[18,'18:30','明天 08:00','清潔隊定點站，08:00–17:00','週五 18:30'],[19,'18:30','週一 06:00','上地標定點，06:00–08:00','週六 18:30'],[20,'10:00','明天 06:00','上地標定點，06:00–08:00','週日 10:00'],[21,'05:00','今天 06:00','上地標定點，06:00–08:00','週一 05:00']]){
 const a=await open({browser,time:T(d,h),touch:true});await a.wait(300);const c=await cards(a);
 ok(`U21 ${name} 倒垃圾卡片`,c[1].v===ev&&c[1].c===ec,c[1].v+' '+c[1].c);
 if(h==='05:00')ok('U22 天亮前顯示天亮時間',c[0].t==='天亮時間'&&c[0].c==='天亮前不出門',c[0].t+' '+c[0].v+' '+c[0].c);
 if(d===18&&h==='18:30'){ok('U23 天黑後顯示已天黑',c[0].c==='已天黑，待在房內',c[0].c);ok('U24 12/18 晚上重要日期仍為今天',c[3].v==='今天',c[3].v)}
 if(d===21)ok('U25 12/21 重要日期為 20 天後繳租金',c[3].v==='20 天後'&&c[3].c.startsWith('01/10 繳租金'),c[3].v+' '+c[3].c);
 await a.ctx.close()}
{const a=await open({browser,time:T(22,'09:00'),touch:true});await a.wait(300);const c=await cards(a);
 ok('U26 12/22 重要日期為 19 天後繳租金',c[3].v==='19 天後'&&c[3].c.startsWith('01/10 繳租金'),c[3].v+' '+c[3].c);
 const v0=c[0].c;await a.page.clock.runFor(61000);await a.wait(200);const v1=(await cards(a))[0].c;
 ok('U27 首頁每分鐘更新天黑倒數',v0!==v1,v0+' → '+v1);await a.ctx.close()}
/* 各種螢幕寬度 */
for(const [w,h] of [[320,568],[360,640],[390,664],[536,480]]){
 const a=await open({browser,time:T(18,'14:10'),viewport:{width:w,height:h},touch:true});await a.wait(300);const ov={};
 for(const t of ['explore','routes','daily','gear','rental']){if(t!=='explore'){await a.page.click(`#nav [data-t=${t}]`);await a.wait(200)}else if(await a.T(()=>__T.sh())==='peek'){await a.page.click('#pane h2');await a.wait(400)}
  const r=await a.T(()=>{const pane=document.querySelector('#pane'),nav=document.querySelector('#nav .cap').getBoundingClientRect(),out=[];if(pane.scrollWidth>pane.clientWidth+1)out.push('pane');if(nav.left<0||nav.right>innerWidth)out.push('nav');
   for(const c of pane.querySelectorAll('.card,.rc,.mv,.tot,.qa,.dc,.tile')){const r=c.getBoundingClientRect();for(const e of c.querySelectorAll('*')){if(e.closest('.acts'))continue;const q=e.getBoundingClientRect();if(q.width&&q.right>r.right+1.5){out.push(e.tagName+'.'+e.className+':'+e.textContent.slice(0,8));break}}}return out});if(r.length)ov[t]=r}
 const pk=await a.T(()=>{const s=document.querySelector('#sheet').getBoundingClientRect(),n=document.querySelector('#nav').getBoundingClientRect();return {gap:Math.round(n.top-s.bottom),navH:Math.round(n.height)}});
 ok(`U28 ${w}×${h} 沒有內容超出，導覽列完整`,Object.keys(ov).length===0&&pk.gap===0,JSON.stringify(ov)+' '+JSON.stringify(pk));await a.ctx.close()}
/* 收合狀態看得到標題 */
{const a=await open({browser,time:T(18,'14:10'),touch:true});await a.wait(300);
 await a.page.click('#pane .li >> nth=0');await a.wait(900);
 await a.page.click('#nav [data-t=explore]');await a.wait(500);
 const r=await a.T(()=>{const h=document.querySelector('#pane h2').getBoundingClientRect(),s=document.querySelector('#sheet').getBoundingClientRect();return {sh:__T.sh(),ok:h.top>=s.top&&h.bottom<=s.bottom+1,h:Math.round(s.height)}});
 ok('U29 面板收合時地點名稱完整可見',r.sh==='peek'&&r.ok,JSON.stringify(r));await a.ctx.close()}
/* 電腦版 */
{const a=await open({browser,time:T(18,'14:10'),viewport:{width:1280,height:800}});await a.wait(400);
 const r=await a.T(()=>({lay:document.documentElement.dataset.layout,lv:[...document.querySelectorAll('#nav .nl')].every(l=>getComputedStyle(l).display!=='none'),nw:Math.round(document.querySelector('#nav').getBoundingClientRect().width),sheet:getComputedStyle(document.querySelector('#sheet')).backgroundColor}));
 ok('U30 電腦版側邊導覽五個分頁都有文字',r.lay==='wide'&&r.lv&&r.nw===84&&r.sheet==='rgb(244, 244, 244)',JSON.stringify(r));
 ok('U31 電腦版沒有錯誤訊息',a.log.length===0,a.log.join(' | ')||'乾淨');await a.ctx.close()}
await browser.close();
const f=R.filter(r=>!r.pass);console.log(`\n${R.length-f.length}/${R.length} passed`);
})();
