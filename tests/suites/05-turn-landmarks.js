const {open,ok,R,chromium,WORK}=require('../lib.js');const fs=require('fs');
const navReady=a=>a.page.waitForFunction(()=>__T.NAV.on&&!__T.NAV.loading,null,{timeout:25000});
const T='2026-12-18T10:00:00+08:00';
(async()=>{const browser=await chromium.launch();
{const a=await open({browser,time:T,geo:false,block:true});      // Claude 頁面內：內建路線
 await a.page.click('#pane .li[data-id="megapx"]');await a.wait(500);await a.page.click('#pane [data-nav="moto"]');await navReady(a);await a.wait(900);
 let n=await a.T(()=>({steps:__T.NAV.steps.map(s=>s.text+(s.lm?` 【${s.lm.side} ${s.lm.n}】`:'')),nbl:document.querySelector('#nbl').hidden?'':document.querySelector('#nbl').textContent,x:document.querySelector('#nbx').textContent}));
 console.log('機車到大全聯:',n.steps.join(' → '));
 await a.shot('L-banner');await a.page.click('#grab');await a.wait(400);await a.shot('L-steps');
 const li=await a.T(()=>[...document.querySelectorAll('#pane .st')].map(e=>e.querySelector('.lmk')?.textContent||'-'));
 ok('L1 步驟清單在轉彎處列出地標',li.filter(x=>x!=='-').length>=1,li.join(' | '));
 ok('L2 橫幅顯示下一個轉彎的地標',n.nbl.length>0||!/【/.test(n.steps[1]),`「${n.x}」＋「${n.nbl||'無'}」`);
 await a.T(()=>{__say.length=0});await a.page.click('#nv-sim');await a.wait(1200);await a.shot('L-preview');
 await a.page.waitForFunction(()=>__T.NAV.arr,null,{timeout:120000});
 const say=await a.T(()=>[...__say]);
 ok('L3 語音在轉彎前報地標',say.some(t=>/看到.*，|紅綠燈路口，/.test(t)),say.join(' / '));
 await a.wait(3400);await a.page.click('#nbe');
 // 204 條內建路線的涵蓋率
 const cov=await a.T(()=>{let t=0,shop=0,sig=0,side=0;const ex={};for(const p of __T.P){if(p.id==='home')continue;for(const m of ['foot','moto','bike'])for(const [o,d,f] of [[[24.68831,120.90969],p,'home'],[p.ll,__T.byId('home'),p.id]]){const r=__T.embRoute(o,d,m,f);__T.setRoute(r.g,r.steps,r.dur);r.steps.forEach(s=>{if(s.type==='depart'||s.type==='arrive')return;t++;if(s.lm){if(s.lm.sig)sig++;else{shop++;if(s.lm.side)side++;ex[s.lm.n]=(ex[s.lm.n]||0)+1}}})}}
   return {t,shop,sig,side,top:Object.entries(ex).sort((a,b)=>b[1]-a[1]).slice(0,12).map(e=>e[0]+'×'+e[1])}});
 ok('L4 涵蓋率（204 條內建路線的轉彎）',cov.shop>0,`轉彎 ${cov.t} 個：有店家 ${cov.shop}（${Math.round(cov.shop/cov.t*100)}%，其中 ${cov.side} 個能判斷左右），只有紅綠燈 ${cov.sig}（${Math.round(cov.sig/cov.t*100)}%），都沒有 ${cov.t-cov.shop-cov.sig}`);
 console.log('最常出現:',cov.top.join('、'));
 ok('L5 無 JS 錯誤',a.log.filter(x=>!/ERR_FAILED|Failed to load|willReadFrequently/.test(x)).length===0,a.log.filter(x=>!/ERR_FAILED|Failed to load|willReadFrequently/.test(x)).join('|')||'乾淨');
 await a.ctx.close();}
{const a=await open({browser,time:T});                              // 外部網址：即時路線
 await a.page.click('#hm');await a.wait(900);
 await a.page.click('#nav [data-t="routes"]');await a.wait(300);await a.page.click('#pane .rc[data-r="home-tf"] [data-nv="moto"]');await navReady(a);await a.wait(600);
 const n=await a.T(()=>({emb:__T.NAV.emb,steps:__T.NAV.steps.map(s=>s.text+(s.lm?` 【${s.lm.side} ${s.lm.n}】`:''))}));
 ok('L6 即時路線也會標地標',!n.emb&&n.steps.some(t=>/【/.test(t)),n.steps.join(' → '));
 ok('L7 無 JS 錯誤',a.log.length===0,a.log.join('|')||'乾淨');await a.ctx.close();}
await browser.close();fs.writeFileSync(WORK+'/r9.json',JSON.stringify(R))})().catch(e=>{console.error('HARNESS ERROR',e);process.exit(1)});
