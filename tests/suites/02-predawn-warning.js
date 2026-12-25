const {open,ok,R,chromium,WORK}=require('../lib.js');const fs=require('fs');
const navReady=a=>a.page.waitForFunction(()=>__T.NAV.on&&!__T.NAV.loading,null,{timeout:25000});
const T=h=>`2026-12-18T${h}:00+08:00`;
async function nav(browser,time,fn){const a=await open({browser,time:T(time)});await fn(a);await navReady(a);await a.wait(400);await a.page.click('#grab');await a.wait(300);
  const r=await a.T(()=>({w:document.querySelector('#pane .warn')?.textContent||'',col:document.querySelector('#pane .warn')?getComputedStyle(document.querySelector('#pane .warn')).backgroundColor:'',eta:document.querySelector('#nv-s').textContent,chip:document.querySelector('#sun').textContent,chipLate:document.querySelector('#sun').className,dawn:(d=>d.getHours()+':'+String(d.getMinutes()).padStart(2,'0'))(__T.sun().dawn),err:0}));r.log=a.log;r.a=a;return r}
const place=(id,m)=>async a=>{await a.page.click(`#pane .li[data-id="${id}"]`);await a.wait(400);await a.page.click(`#pane [data-nav="${m}"]`)};
const route=(id,m)=>async a=>{await a.page.click('#nav [data-t="routes"]');await a.wait(300);const M={r2:['gj52-home:1','home-gj52'],r4:[null,'home-tf']}[id];if(M[0]){await a.page.click(`[data-dir="${M[0]}"]`);await a.wait(150)}await a.page.click(`#pane .rc[data-r="${M[1]}"] [data-nv="${m}"]`)};
(async()=>{const browser=await chromium.launch();let r;
r=await nav(browser,'05:40',place('gspot','foot'));
ok('P1 05:40 走到上地標（05:45 到）：到達時天還沒亮',/^到達時天還沒亮（今天 0?6:\d\d 天亮）$/.test(r.w)&&r.col==='rgb(249, 222, 220)',`天亮 ${r.dawn}；${r.eta}；「${r.w}」`);await r.a.shot('P-predawn');await r.a.ctx.close();
r=await nav(browser,'05:55',route('r2','foot'));
ok('P2 05:55 步行到公教路（天亮後才到）：出發時天還沒亮',/^出發時天還沒亮/.test(r.w),`${r.eta}；「${r.w}」`);await r.a.ctx.close();
r=await nav(browser,'05:40',route('r4','bike'));
ok('P3 日出前騎腳踏車：加註只在白天騎',/天還沒亮.*腳踏車只在白天騎/.test(r.w),`「${r.w}」`);await r.a.ctx.close();
r=await nav(browser,'01:00',place('hilife','foot'));
ok('P4 凌晨 01:00：有提醒（原本漏掉）',/到達時天還沒亮/.test(r.w)&&/天黑了/.test(r.chip),`膠囊「${r.chip}」；「${r.w}」`);await r.a.ctx.close();
r=await nav(browser,'06:30',place('gspot','foot'));
ok('P5 06:30 倒垃圾（天已亮、日出前）：不提醒，膠囊不再顯示天黑了',r.w===''&&!/天黑了/.test(r.chip),`膠囊「${r.chip}」；提醒「${r.w||'無'}」`);await r.a.ctx.close();
r=await nav(browser,'10:00',place('xtl','foot'));
ok('P6 白天：不提醒',r.w==='',r.w||'無');await r.a.ctx.close();
r=await nav(browser,'17:25',route('r2','bike'));
ok('P7 傍晚天黑提醒照舊',/^到達時已經天黑（今天 17:35 天黑），腳踏車只在白天騎$/.test(r.w),`「${r.w}」`);await r.a.ctx.close();
r=await nav(browser,'19:00',place('hilife','foot'));
ok('P8 晚上 19:00 照舊',/^到達時已經天黑/.test(r.w),`「${r.w}」`);await r.a.ctx.close();
for(const [t,exp] of [['05:40',true],['06:30',false]]){const a=await open({browser,time:T(t)});await a.page.click('#nav [data-t="daily"]');await a.wait(300);
  const d=await a.T(()=>({h:document.querySelector('#pane h2').textContent,bar:document.querySelector('.sunbar').style.background.match(/%/g).length}));
  ok(`P9 日常頁 ${t}`,/天黑了/.test(d.h)===exp&&a.log.length===0,d.h);if(!exp)await a.shot('P-daily');await a.ctx.close()}
await browser.close();fs.writeFileSync(WORK+'/r6.json',JSON.stringify(R))})().catch(e=>{console.error('HARNESS ERROR',e);process.exit(1)});
