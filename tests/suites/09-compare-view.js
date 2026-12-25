const {open,ok,R}=require('../lib.js');
(async()=>{
  const s=await open({time:'2026-12-18T10:00:00+08:00',geo:false,dsf:2});const {page,T}=s;
  await T(()=>__T.go('routes'));await s.wait(300);await s.shot('v61-01-move');
  await page.click('#mv-map');await s.wait(900);
  const v=await T(()=>{const S=__T.S,pts=[__T.byId('gj52'),__T.byId('home'),__T.byId('work')].map(p=>__T.proj(p.x,p.y,0)),d=__T.dims();return {z:S.z,in:pts.every(p=>p[0]>10&&p[0]<d.W-10&&p[1]>110&&p[1]<d.Hh-document.querySelector('#sheet').offsetHeight)}});
  ok('M9 新舊住處與公司都在畫面內',v.in,JSON.stringify(v));await s.shot('v61-02-cmpmap');
  await page.click('[data-cmp=zn]');await s.wait(900);await s.shot('v61-03-cmpmap-zn');
  await T(()=>{document.querySelector('#pane').scrollTop=0});
  ok('M10 沒有錯誤',s.log.length===0,s.log.join('|'));
  await s.browser.close()})();
