const {open,ok,R,WORK}=require('../lib.js');const path=require('path');
(async()=>{
  const s=await open({time:'2026-12-18T10:00:00+08:00',geo:false});const {page,T}=s;
  await s.wait(600);
  ok('V1 沒有錯誤',s.log.length===0,s.log.join(' | '));
  const info=await T(()=>({bl:__T.BL.length,named:__T.BL.filter(b=>b.n).length,hot:__T.X.hot.length,hs:__T.X.hs.length}));
  ok('V2 建築與事故資料載入',info.bl>2000&&info.hot>400,JSON.stringify(info));
  await s.shot('v6-01-default');
  for(const [n,z,x,y] of [['v6-02-z16',1.6,0,0],['v6-03-z25',2.5,0,0],['v6-04-z07',.7,-300,0],['v6-05-z03',.3,-1500,200],['v6-06-central',1.3,-700,330],['v6-07-hospital',1.7,-225,-140]]){
    await T(([z,x,y])=>{Object.assign(__T.S,{z,x,y});__T.render()},[z,x,y]);await s.wait(150);await s.shot(n)}
  const t=await T(()=>{const S=__T.S;Object.assign(S,{z:1.6,x:0,y:0});const t0=performance.now();for(let i=0;i<30;i++)__T.render();const a=(performance.now()-t0)/30;Object.assign(S,{z:.3,x:-1500,y:200});const t1=performance.now();for(let i=0;i<30;i++)__T.render();return [a,(performance.now()-t1)/30]});
  ok('V3 繪製時間',t[0]<25&&t[1]<40,t.map(x=>x.toFixed(1)+' ms').join(' / '));
  const bh=await T(()=>{Object.assign(__T.S,{z:1.6,x:0,y:0});__T.render();return __T.bhits().map(h=>[h[0],h[1],h[2],h[3],h[4].n,h[4].k])});
  ok('V4 有招牌',bh.length>=8,bh.length+' 個：'+bh.slice(0,8).map(h=>h[4]).join('、'));
  await s.browser.close();
  console.log(R.filter(r=>!r.pass).length?'FAILED':'ALL PASS')})();
