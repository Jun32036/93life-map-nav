const {open,ok,R}=require('../lib.js');
(async()=>{
  let s=await open({time:'2026-12-18T10:00:00+08:00',geo:false});let {page,T}=s;
  // N1 內建路線全部不經國道
  const pr=await T(()=>{let n=0,bad=[],hot=0;for(const k in __T.PR)for(const m in __T.PR[k]){n++;const i=__T.routeInfo(__T.PR[k][m].g);if(i.mw>=80)bad.push(k+' '+m);if(i.hot>15)hot++}
    __T.RTD.routes.forEach(r=>['car','bike','foot'].forEach(m=>{n++;if(__T.routeInfo(r[m].g).mw>=80)bad.push(r.id+' '+m)}));return {n,bad,hot}});
  ok('N1 內建路線都不經高速公路／快速道路',pr.bad.length===0,`${pr.n} 條，經過易肇事路段的 ${pr.hot} 條`);
  // N2 pickRoute 擋掉國道
  const pk=await T(()=>{const X=__T.X,mw=X.mw.slice().sort((a,b)=>b.length-a.length)[0],len=g=>{let l=0;for(let i=2;i<g.length;i+=2)l+=Math.hypot(g[i]-g[i-2],g[i+1]-g[i-1]);return l};
    const safe=__T.PR['home>megapx'].moto.g;const a=__T.pickRoute([{g:mw,dist:len(mw),dur:60}],'moto');const b=__T.pickRoute([{g:mw,dist:len(mw),dur:60},{g:safe,dist:len(safe),dur:100}],'moto');
    return {a:a===null,b:b&&b.g===safe,alt:b&&b.alt,mwlen:Math.round(__T.routeInfo(mw).mw),tot:Math.round(len(mw))}});
  ok('N2 只有國道的候選被拒絕，有替代就選替代',pk.a&&pk.b&&pk.alt,JSON.stringify(pk));
  // N3 導航面板安全資訊
  await T(()=>__T.navStart(__T.byId('megapx'),'moto'));await page.waitForFunction(()=>__T.NAV.on);await s.wait(300);
  const n3=await T(()=>({tags:[...document.querySelectorAll('#pane .tags .tg')].map(e=>e.textContent),hz:__T.NAV.hz.map(h=>h.n+'@'+Math.round(h.at)+'×'+h.c),inf:__T.NAV.inf,hzr:document.querySelectorAll('#pane .hzr').length,say:__say.slice(-1)[0],req:__fetch.filter(u=>u.includes('routing')&&!/continue_straight/.test(u)).slice(-1)[0]}));
  ok('N3 導航面板顯示安全標籤',n3.tags.some(t=>/易肇事|沒有易肇事/.test(t))&&n3.tags.includes('不走高速公路'),n3.tags.join('｜'));
  ok('N4 路線請求帶 alternatives',/alternatives=3/.test(n3.req||''),(n3.req||'').slice(-60));
  ok('N5 沿途易肇事路口列出',n3.hzr===n3.hz.length,n3.hz.join('、')||'這條路線沒有');
  await s.shot('v6-10-nav');
  // N6 步行到郵局（中央路附近）預覽：語音與橫幅
  await T(()=>__T.navStart(__T.byId('post'),'foot'));await page.waitForFunction(()=>__T.NAV.on&&__T.NAV.dest.id==='post');await s.wait(200);
  const n6a=await T(()=>({hz:__T.NAV.hz.map(h=>h.n),tags:[...document.querySelectorAll('#pane .tags .tg')].map(e=>e.textContent)}));
  await T(()=>{window.__nbh=[];const e=document.querySelector('#nbh');new MutationObserver(()=>{if(!e.hidden)__nbh.push(e.textContent)}).observe(e,{attributes:true,childList:true});__say.length=0;document.querySelector('#nv-sim').click()});
  await page.waitForFunction(()=>__T.NAV.arr||!__T.NAV.sim,null,{timeout:120000});await s.wait(300);
  const n6=await T(()=>({say:__say.filter(t=>/^注意，前方/.test(t)),nbh:[...new Set(__nbh)],all:__say.length}));
  ok('N6 步行路線有人行道比例標籤',n6a.tags.some(t=>/有人行道 \d+%/.test(t)),n6a.tags.join('｜'));
  ok('N7 預覽時播報易肇事路口',n6a.hz.length?n6.say.length===n6a.hz.length:n6.say.length===0,`路口 ${n6a.hz.length}：${n6.say.join(' / ')||'無'}`);
  ok('N8 橫幅顯示易肇事提示',n6a.hz.length?n6.nbh.length>0:true,n6.nbh.join(' / '));
  await T(()=>document.querySelector('#nv-end').click());
  // N9 圖例
  await T(()=>__T.go('explore'));await page.click('#lgb');
  const lg=await T(()=>({vis:!document.querySelector('#lgd').hidden,txt:document.querySelector('#lgd').textContent.slice(0,60),rows:document.querySelectorAll('#lgd .lr').length,kinds:document.querySelectorAll('#lgd .lk2 span').length}));
  ok('N9 圖例可開啟',lg.vis&&lg.rows===6&&lg.kinds===12,lg.txt);await s.shot('v6-11-legend');await page.click('#lgb');
  // N10 點招牌
  const bh=await T(()=>{Object.assign(__T.S,{z:1.6,x:0,y:0,sel:null});__T.render();const h=__T.bhits().find(h=>h[4].n&&h[2]-h[0]>30&&h[1]>140&&h[3]<520&&h[2]<340);return h&&{x:(h[0]+h[2])/2,y:(h[1]+h[3])/2,n:h[4].n}});
  const box=await page.locator('#cv').boundingBox();await page.mouse.click(box.x+bh.x,box.y+bh.y);await s.wait(200);
  const sn=await T(()=>document.querySelector('#snack').textContent);
  ok('N10 點招牌顯示名稱與類別',sn.startsWith(bh.n+'｜'),sn);
  // N11 路線頁
  await T(()=>__T.go('routes'));await s.wait(200);
  const rt=await T(()=>[...document.querySelectorAll('#pane .rc')].map(c=>c.querySelector('h4').textContent+'：'+[...c.querySelectorAll('.tags .tg')].map(e=>e.textContent).join('、')));
  ok('N11 通勤路線卡片顯示安全標籤',rt.length===5&&rt.every(t=>/不走高速公路/.test(t)),rt.join(' ｜ '));
  await s.shot('v6-12-routes');
  ok('N12 全程沒有錯誤',s.log.length===0,s.log.join(' | '));
  await s.browser.close();
  // N13 即時路線全是國道 → 改用腳踏車路線
  s=await open({time:'2026-12-18T10:00:00+08:00',geo:{latitude:24.7005,longitude:120.8760,accuracy:8}});page=s.page;T=s.T;
  const fake=await T(()=>{const X=__T.X,mw=X.mw.slice().sort((a,b)=>b.length-a.length)[0],c=[];for(let i=0;i<mw.length;i+=2){const l=__T.m2ll(mw[i],mw[i+1]);c.push([l[1],l[0]])}
    return {code:'Ok',routes:[{geometry:{coordinates:c},distance:3000,duration:150,legs:[{steps:[{maneuver:{type:'depart'},name:'國道',distance:3000},{maneuver:{type:'arrive'},name:'',distance:0}]}]}]}});
  await page.route('https://routing.openstreetmap.de/routed-car/**',r=>r.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify(fake)}));
  await T(()=>__T.navStart(__T.byId('home'),'moto'));await page.waitForFunction(()=>__T.NAV.on,null,{timeout:60000});await s.wait(300);
  const n13=await T(()=>({det:__T.NAV.det,mwy:__T.NAV.mwy,mw:Math.round(__T.NAV.inf.mw),tags:[...document.querySelectorAll('#pane .tags .tg')].map(e=>e.textContent),warn:!!document.querySelector('#pane .warn'),req:__fetch.filter(u=>u.includes('routing')).map(u=>u.split('/')[3])}));
  ok('N13 國道路線被換成不走國道的路線',n13.det&&!n13.mwy&&n13.tags.includes('已改道避開高速公路'),JSON.stringify(n13));
  // N14 連腳踏車路線也失敗時，誠實警告
  await page.route('https://routing.openstreetmap.de/routed-bike/**',r=>r.abort('failed'));
  await T(()=>document.querySelector('#nv-end').click());await T(()=>__T.navStart(__T.byId('home'),'moto'));await page.waitForFunction(()=>__T.NAV.on,null,{timeout:60000});await s.wait(300);
  const n14=await T(()=>({mwy:__T.NAV.mwy,warn:(document.querySelector('#pane .warn')||{}).textContent||''}));
  ok('N14 避不開時顯示警告',n14.mwy&&/高速公路或快速道路/.test(n14.warn),n14.warn);
  ok('N15 沒有錯誤',s.log.filter(l=>!/Failed to load resource|net::ERR_FAILED/.test(l)).length===0,s.log.join(' | '));
  await s.browser.close();
  console.log(R.filter(r=>!r.pass).length?'FAILED':'ALL PASS')})();
