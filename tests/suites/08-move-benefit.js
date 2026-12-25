const {open,ok,R}=require('../lib.js');
(async()=>{
  const s=await open({time:'2026-12-18T10:00:00+08:00',geo:false});const {page,T}=s;
  await T(()=>__T.go('routes'));await s.wait(300);
  const m=await T(()=>({v:document.querySelector('.mv .ok,.mv .warn').textContent,cls:document.querySelector('.mv .ok,.mv .warn').className,rows:[...document.querySelectorAll('.mv .cmp')].map(c=>[...c.children].map(e=>e.textContent).join(' ')),cards:[...document.querySelectorAll('#pane .rc h4')].map(e=>e.textContent),secs:[...document.querySelectorAll('#pane>.sec')].map(e=>e.textContent)}));
  ok('M1 頭份廠：搬家後通勤變短',m.cls==='ok'&&/省 \d+ 分、少 \d\.\d km/.test(m.v),m.v);
  console.log('   通勤表：',m.rows[0]);console.log('   機能表：',m.rows[1]);
  ok('M2 五組路線、三個分組',m.cards.length===5&&m.secs.length===4,m.cards.join('｜'));
  await s.shot('v61-01-move');
  await page.click('[data-cmp=zn]');await s.wait(200);
  const z=await T(()=>({v:document.querySelector('.mv .ok,.mv .warn').textContent,cls:document.querySelector('.mv .ok,.mv .warn').className}));
  ok('M3 竹南廠：如實顯示變遠',z.cls==='warn'&&/多 \d+ 分、多 \d\.\d km/.test(z.v),z.v);
  await page.click('[data-cmp=tf]');await page.click('#mv-map');await s.wait(900);
  const c=await T(()=>({on:__T.S.cmpOn,btn:document.querySelector('#mv-map').textContent,lg:!!document.querySelector('.lgs')}));
  ok('M4 地圖比較開啟',c.on&&c.btn==='關閉地圖比較'&&c.lg,JSON.stringify(c));await s.shot('v61-02-cmpmap');
  await page.click('#mv-map');await s.wait(200);
  // 10 個方向都能用內建路線導航
  const res=[];
  for(const [a,b] of [['home','tf'],['tf','home'],['home','zn'],['zn','home'],['gj52','tf'],['tf','gj52'],['gj52','zn'],['zn','gj52'],['gj52','home'],['home','gj52']]){
    for(const mode of ['moto','foot','bike']){
      page.__block=true;
      const r=await T(async([a,b,mode])=>{const M={home:'home',gj52:'gj52',tf:'work',zn:'workzn'};await __T.navStart(__T.byId(M[b]),mode,false,__T.byId(M[a]));const N=__T.NAV,g=N.g,f=__T.byId(M[a]),t=__T.byId(M[b]);
        const o={emb:N.emb,on:N.on,d0:Math.round(Math.hypot(g[0]-f.x,g[1]-f.y)),d1:Math.round(Math.hypot(g[g.length-2]-t.x,g[g.length-1]-t.y)),steps:N.steps.length,named:N.steps.some(x=>/路|街|巷/.test(x.text)),dist:Math.round(N.dist),mw:N.mwy};document.querySelector('#nv-end').click();return o},[a,b,mode]);
      res.push([a+'>'+b+' '+mode,r])}}
  const bad=res.filter(([,r])=>!(r.on&&r.emb&&r.d0<150&&r.d1<150&&r.steps>=2&&!r.mw));
  ok('M5 十個方向三種交通工具都有內建導航（斷網）',bad.length===0,bad.length?JSON.stringify(bad.slice(0,3)):`${res.length} 條，都有路名步驟：${res.every(([,r])=>r.named)}`);
  page.__block=false;
  // 方向切換與卡片導航按鈕
  await T(()=>__T.go('routes'));await s.wait(200);
  await page.click('[data-dir="home-tf:1"]');await s.wait(150);
  const h=await T(()=>document.querySelector('#pane .rc h4').textContent);
  ok('M6 方向切換',h==='超豐頭份廠自強路93號',h);
  await page.click('#pane .rc [data-nv=moto]');await page.waitForFunction(()=>__T.NAV.on);
  const n=await T(()=>({dest:__T.NAV.dest.id,origin:__T.NAV.origin,from:__T.NAV.from.id}));
  ok('M7 回程導航從公司出發回租屋處',n.dest==='home'&&n.from==='work',JSON.stringify(n));
  await T(()=>document.querySelector('#nv-end').click());
  ok('M8 沒有錯誤',s.log.filter(l=>!/Failed to load resource|ERR_FAILED/.test(l)).length===0,s.log.slice(0,3).join(' | '));
  await s.browser.close();console.log(R.filter(r=>!r.pass).length?'FAILED':'ALL PASS')})();
