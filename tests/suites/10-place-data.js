const {open,ok,R}=require('../lib.js');
(async()=>{
  const s=await open({time:'2026-12-18T10:00:00+08:00',geo:false});const {page,T}=s;await s.wait(400);
  const P=await T(()=>__T.P.map(p=>({id:p.id,n:p.n,note:p.note,src:p.src||'',closed:!!p.closed,tbc:!!p.tbc})));
  const by=id=>P.find(p=>p.id===id);
  const head=await T(()=>[...document.querySelectorAll('#pane .hd .sup')].find(e=>/生活據點/.test(e.textContent)).textContent);
  ok('D0 據點總數與標題一致',P.length===46&&head.includes('31 個生活據點，另收起 3 個少去的'),`P=${P.length}（含租屋處），標題：${head}`);
  ok('D1 信東路自強路口改為第 3 線 20:25，附來源',by('g3').note.startsWith('第 3 線 20:25')&&/頭份市公所.*2026-12-16/.test(by('g3').src)&&!/20:55/.test(JSON.stringify(P)),by('g3').note+'｜'+by('g3').src);
  ok('D2a 自修室標為暫停開放',by('study').closed&&/2026-10-16.*耐震/.test(by('study').note),by('study').note);
  ok('D2b 圖書館補開放時間',/週一至週五 09:00–21:00、週六日 09:00–17:00/.test(by('lib').note),by('lib').note);
  ok('D3 大潤發已移除，只剩大全聯',!by('rtmart')&&by('megapx')&&!P.some(p=>p.n.includes('大潤發'))&&/原大潤發/.test(by('megapx').note),by('megapx').note);
  ok('D4a 杏林大樓改標待現場確認',by('g5').tbc&&/待現場確認.*仁心診所/.test(by('g5').note),by('g5').note);
  ok('D4b 新增自強里活動中心停靠站',by('g5a')&&/第 5 線.*20:06/.test(by('g5a').note),by('g5a')&&by('g5a').note);
  // 清單：自修室灰階置底
  await page.click('#chips [data-c=learn]');await s.wait(200);
  const li=await T(()=>[...document.querySelectorAll('#pane .li')].map(e=>[e.dataset.id,e.classList.contains('off')]));
  ok('D2c 自修室在清單灰階置底',li[li.length-1][0]==='study'&&li[li.length-1][1]&&li.filter(x=>x[1]).length===1,li.map(x=>x[0]+(x[1]?'(灰)':'')).join('、'));
  await page.click('#chips [data-c=all]');
  // 地點頁標籤與來源
  await T(()=>__T.select('g5',true));await s.wait(200);
  const d=await T(()=>({tags:[...document.querySelectorAll('#pane .tags .tg')].map(e=>e.textContent),src:[...document.querySelectorAll('#pane .note')].map(e=>e.textContent)[0],a:(document.querySelector('#pane .note a')||{}).href}));
  ok('D4c 地點頁顯示待確認標籤與來源連結',d.tags.includes('待現場確認')&&/資料來源：頭份市公所垃圾車清運路線表，2026-12-16 查詢/.test(d.src)&&/toufen\.gov\.tw/.test(d.a),d.tags.join('｜')+'｜'+d.src);
  await s.shot('v62-01-g5');
  // 同位置兩個圖釘：點到上層的垃圾車站
  await s.wait(700);const hit=await T(()=>{Object.assign(__T.S,{sel:null,z:2,x:__T.byId('g5a').x,y:__T.byId('g5a').y});__T.go('explore');__T.render();const p=__T.proj(__T.byId('g5a').x,__T.byId('g5a').y,0);return {x:p[0],y:p[1]-18}});
  const box=await page.locator('#cv').boundingBox();await s.wait(300);const h2=await T(()=>{const p=__T.proj(__T.byId('g5a').x,__T.byId('g5a').y,0);return {x:p[0],y:p[1]-18}});await page.mouse.click(box.x+h2.x,box.y+h2.y);await s.wait(300);
  ok('D4d 重疊位置點到垃圾車停靠站',await T(()=>__T.S.sel&&__T.S.sel.id)==='g5a',await T(()=>__T.S.sel&&__T.S.sel.n));
  // 內建導航
  page.__block=true;
  const nv=await T(async()=>{await __T.navStart(__T.byId('g5a'),'foot');const N=__T.NAV,o={on:N.on,emb:N.emb,dist:Math.round(N.dist)};document.querySelector('#nv-end').click();return o});
  ok('D4e 新停靠站有內建路線',nv.on&&nv.emb&&nv.dist>50,JSON.stringify(nv));page.__block=false;
  // 日常頁
  await T(()=>__T.go('daily'));await s.wait(200);
  const dl=await T(()=>({t:document.querySelector('#pane').textContent,wk:[...document.querySelectorAll('#pane .dy')].map(e=>e.querySelector('b').textContent+':'+e.querySelectorAll('.i3').length),a:[...document.querySelectorAll('#pane .note a')].map(a=>a.href)}));
  ok('D4f 日常頁列出第 3、5、7 線',['信東路自強路口 20:25','自強里活動中心 20:06','双十街 58 號巷口 20:08','仁心診所 20:15','自強路東森房屋 20:36（確切停靠位置待確認）'].every(x=>dl.t.includes(x)),dl.wk.join(' '));
  ok('D4g 收運方式備註與來源',['廚餘交給垃圾車','資源回收車隨垃圾車後方行駛','037-663038 分機 3100–3119','2026-12-16 查詢'].every(x=>dl.t.includes(x))&&dl.a.some(h=>/toufen\.gov\.tw/.test(h))&&!dl.t.includes('自修室'),'');
  await T(()=>{document.querySelector('#pane').scrollTop=520});await s.shot('v62-02-daily');
  // 全站不含全形句號、不再出現大潤發
  const all=[];for(const t of ['explore','routes','daily','gear','rental']){await T(t=>__T.go(t),t);await s.wait(150);all.push(await T(()=>document.body.innerText))}
  const html=await page.content();
  ok('D5 介面沒有全形句號',!html.includes('。')&&!all.join('').includes('。'),'');
  ok('D6 頁面不再出現「大潤發 頭份店」',!html.includes('大潤發 頭份店'),(html.match(/大潤發/g)||[]).length+' 處提到大潤發（更名說明）');
  ok('D7 沒有 console 錯誤',s.log.filter(l=>!/Failed to load resource|ERR_FAILED/.test(l)).length===0,s.log.slice(0,3).join('|'));
  await s.browser.close();console.log(R.filter(r=>!r.pass).length?'FAILED':'ALL PASS')})();
