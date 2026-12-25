const {open,ok,R}=require('../lib.js');const fs=require('fs');
(async()=>{
  let s=await open({time:'2026-12-18T10:00:00+08:00',geo:false,hash:'#rental'});let {page,T}=s;await s.wait(400);
  await T(()=>__T.setSheet?__T.setSheet('full',false):0);await page.evaluate(()=>{});
  const full=async()=>{await page.evaluate(()=>{const g=document.querySelector('#grab');});};
  let a=await T(()=>({facts:document.querySelectorAll('#fx .fact').length,tags:[...document.querySelectorAll('#fx .ev')].map(b=>b.textContent),sub:document.querySelector('#pane .hd .sup').textContent,jumps:[...document.querySelectorAll('#pane [data-j]')].map(b=>b.textContent),ov:document.querySelector('#pane').scrollWidth-document.querySelector('#pane').clientWidth}));
  ok('V1 房屋資料 18 項、17 個可信度標籤',a.facts===18&&a.tags.length===17,JSON.stringify(a.tags));
  ok('V1b 副標與跳轉鈕',a.sub.includes('3 樓 B 房')&&a.jumps.length===6,a.sub+' '+a.jumps.join('/'));
  ok('V1c 面板沒有水平溢出',a.ov<=0,a.ov);
  await page.evaluate(()=>document.querySelector('#fx .ev[data-f=elev]').click());
  a=await T(()=>({t:document.querySelector('#fx .ev[data-f=elev]').textContent,st:JSON.parse(localStorage.getItem('tf6-ev'))}));
  ok('V2 點標籤切換並儲存',a.t==='現場確認'&&a.st.elev==='site',JSON.stringify(a));
  a=await T(()=>({n:document.querySelectorAll('#pane .rh').length,links:[...document.querySelectorAll('#pane .rh a')].map(x=>x.href),sec:[...document.querySelectorAll('#pane .sec')].map(x=>x.textContent)}));
  ok('V3 出租紀錄 6 筆含 591 連結',a.n===6&&a.links.every(l=>/^https:\/\/rent\.591\.com\.tw\/\d+$/.test(l)),a.sec.join(' / '));
  a=await T(()=>({tot:document.querySelector('#bt').textContent,rows:document.querySelectorAll('#bl div').length}));
  ok('V4 每月花費預設合計 $24,954',a.tot==='$24,954',JSON.stringify(a));
  await page.fill('#f-inc','46000');a=await T(()=>[...document.querySelectorAll('#bl div')].pop().textContent);
  ok('V4b 填月收入顯示結餘 $21,046',a.includes('$21,046'),a);
  // 居住紀錄
  await page.selectOption('#lgx select[data-k=when]','深夜');await page.selectOption('#lgx select[data-k=lv]','5 影響睡眠');await page.fill('#lg-src','一樓卸貨');await page.fill('#lg-note','持續 20 分鐘');
  await page.click('#lg-add');await s.wait(100);
  a=await T(()=>({n:document.querySelectorAll('#lgx .lge').length,t:document.querySelector('#lgx .lge')?.textContent,tab:document.querySelector('#lgx [data-lt=noise]').textContent,st:JSON.parse(localStorage.getItem('tf6-log'))}));
  ok('V5 新增噪音紀錄',a.n===1&&a.t.includes('2026-12-18')&&a.t.includes('深夜｜程度 5｜一樓卸貨｜持續 20 分鐘')&&a.st.noise.length===1,a.t+' ['+a.tab+']');
  await page.click('#lgx [data-lt=power]');await page.fill('#lg-kwh','120');await page.fill('#lg-amt','540');await page.click('#lg-add');await s.wait(100);
  a=await T(()=>document.querySelector('#lgx .lge').textContent);ok('V6 電費紀錄算出每度單價',a.includes('120 度｜$540｜每度 4.50 元'),a);
  await page.click('#lgx [data-lt=net]');await page.fill('#lg-dl','95');await page.fill('#lg-ul','40');await page.fill('#lg-ping','8');await page.click('#lg-add');
  await page.click('#lgx [data-lt=fix]');await page.fill('#lg-what','冷氣漏水');await page.click('#lg-add');
  await page.click('#lgx [data-lt=rate]');await page.click('#lg-add');await s.wait(100);
  a=await T(()=>{const l=JSON.parse(localStorage.getItem('tf6-log'));return Object.fromEntries(Object.entries(l).map(([k,v])=>[k,v.length]))});
  ok('V7 五種紀錄都能新增',['noise','power','net','fix','rate'].every(k=>a[k]===1),JSON.stringify(a));
  await page.fill('#ls-to','2027-12-31');await page.fill('#ls-dep','18400');a=await T(()=>document.querySelector('#ls-d').textContent);
  ok('V8 租約顯示剩餘天數',a==='距離到期還有 378 天',a);
  // 重新渲染不洗掉輸入中的欄位
  await page.click('#lgx [data-lt=noise]');await page.focus('#lgx select[data-k=when]');await T(()=>__T.go('rental'));
  ok('V9 輸入中不被重繪',await T(()=>document.activeElement.tagName==='SELECT'&&document.querySelectorAll('#lgx .lge').length===1));
  // 匯出、清空、匯入
  const [dl]=await Promise.all([page.waitForEvent('download'),page.click('#bk-out')]);const fp=require('../lib.js').WORK+'/bk.json';await dl.saveAs(fp);
  const bk=JSON.parse(fs.readFileSync(fp,'utf8'));ok('V10 匯出備份',dl.suggestedFilename()==='93life-backup-2026-12-18.json'&&bk['tf6-log'].noise.length===1&&bk['tf6-ev'].elev==='site'&&bk['tf-budget'].inc===46000,Object.keys(bk).join(','));
  await T(()=>{['tf6-log','tf6-ev','tf6-lease','tf-budget'].forEach(k=>localStorage.removeItem(k))});
  await page.setInputFiles('#bk-f',fp);await s.wait(300);
  a=await T(()=>({n:document.querySelectorAll('#lgx .lge').length,ev:document.querySelector('#fx .ev[data-f=elev]').textContent,to:document.querySelector('#ls-to').value,tot:document.querySelector('#bl').textContent.includes('$21,046')}));
  ok('V11 匯入備份後還原',a.n===1&&a.ev==='現場確認'&&a.to==='2027-12-31'&&a.tot,JSON.stringify(a));
  await page.click('#lgx [data-del]');await s.wait(80);ok('V12 刪除紀錄',await T(()=>document.querySelectorAll('#lgx .lge').length===0&&JSON.parse(localStorage.getItem('tf6-log')).noise.length===0));
  // 重新載入後仍在
  await page.reload();await page.waitForFunction(()=>window.__T&&document.querySelector('#fx'));
  a=await T(()=>({ev:document.querySelector('#fx .ev[data-f=elev]').textContent,p:document.querySelector('#lgx [data-lt=power]').textContent}));
  ok('V13 重新載入後紀錄仍在',a.ev==='現場確認'&&a.p.includes('1'),JSON.stringify(a));
  await T(()=>__T.go('gear'));a=await T(()=>document.querySelector('#pane .sup').textContent);ok('V14 裝備頁改為二樓起電梯',a.startsWith('電梯自二樓起'),a);
  const txt=await T(()=>{const o=[];for(const t of ['explore','routes','daily','gear','rental']){__T.go(t);o.push(document.querySelector('#pane').innerText)}return o.join('\n')});
  ok('V15 介面沒有全形句號',!txt.includes('。'));
  ok('V16 沒有 console 錯誤',s.log.length===0,s.log.join(' | '));
  await s.browser.close();
  // 舊資料相容：只有舊欄位的 tf-budget
  s=await open({time:'2026-12-18T10:00:00+08:00',geo:false});({page,T}=s);
  await T(()=>{localStorage.setItem('tf-budget',JSON.stringify({rent:9200,kwh:150,rate:4,wash:4,washFee:100,fuel:300,food:250}));localStorage.setItem('tf-checks',JSON.stringify({0:true,3:true}))});
  await page.reload();await page.waitForFunction(()=>window.__T);await T(()=>__T.go('rental'));
  a=await T(()=>({tot:document.querySelector('#bt').textContent,cc:document.querySelector('#cc').textContent}));
  ok('V17 舊的花費與檢查資料沿用',a.tot==='$25,098'&&a.cc.startsWith('2 /'),JSON.stringify(a));
  ok('V18 沒有 console 錯誤',s.log.length===0,s.log.join(' | '));await s.browser.close();
  // 截圖
  for(const [n,vp] of [['phone',{width:412,height:915}],['wide',{width:1280,height:800}]]){
    s=await open({time:'2026-12-18T10:00:00+08:00',geo:false,hash:'#rental',viewport:vp,dsf:1});({page,T}=s);
    await T(()=>{localStorage.setItem('tf6-log',JSON.stringify({noise:[{id:'a',d:'2026-12-17',when:'清晨',lv:'3 明顯',src:'一樓卸貨',note:''}]}))});await page.reload();await page.waitForFunction(()=>window.__T&&document.querySelector('#fx'));
    if(n==='phone'){await page.keyboard.press('Tab');await T(()=>{document.querySelector('#sheet').style.height='780px'})}
    for(const [j,id] of [['fact','s-fact'],['his','s-his'],['bud','s-bud'],['log','s-log']]){await T(id=>{const p=document.querySelector('#pane');p.scrollTop=document.getElementById(id).offsetTop-p.offsetTop-8},id);await s.wait(150);await s.shot('v64-'+n+'-'+j)}
    const o=await T(()=>{const p=document.querySelector('#pane');return {ov:p.scrollWidth-p.clientWidth,bad:[...p.querySelectorAll('*')].filter(e=>e.getBoundingClientRect().right>p.getBoundingClientRect().right+1&&!e.closest('.acts')).length}});
    ok('V19 '+n+' 版面沒有溢出',o.ov<=0&&o.bad===0,JSON.stringify(o));await s.browser.close()}
  const f=R.filter(r=>!r.pass);console.log(`\n${R.length-f.length}/${R.length} pass`);process.exit(f.length?1:0);
})().catch(e=>{console.error(e);process.exit(1)});
