#!/usr/bin/env node
// 替地點算好「租屋處往返」的內建路線，寫進 src/data/place-routes.json
//   node build.mjs && node tools/bake-routes.js <地點 id> [<地點 id> ...]
//   node build.mjs          算完再建一次，把新路線包進 index.html
// 做法：在無頭瀏覽器裡開 index.html，用頁面自己的選路邏輯（少左轉、不迴轉、繞開問題路口、
// 回租屋處從右側進騎樓）各算一次步行、機車、腳踏車，所以結果和實際導航一致
// 需要連得到 routing.openstreetmap.de；回應會存進 tests/fixtures/osrm
const {open,chromium}=require('../tests/lib.js');const fs=require('fs'),path=require('path');
const FILE=path.join(__dirname,'..','src','data','place-routes.json');
const ids=process.argv.slice(2);if(!ids.length){console.error('用法：node tools/bake-routes.js <地點 id> [<地點 id> ...]');process.exit(1)}
function dp(pts,tol){const keep=new Uint8Array(pts.length);keep[0]=keep[pts.length-1]=1;const st=[[0,pts.length-1]];
  while(st.length){const [a,b]=st.pop();let m=0,k=-1;const [ax,ay]=pts[a],dx=pts[b][0]-ax,dy=pts[b][1]-ay,l=Math.hypot(dx,dy);
    for(let i=a+1;i<b;i++){const d=l?Math.abs((pts[i][0]-ax)*dy-(pts[i][1]-ay)*dx)/l:Math.hypot(pts[i][0]-ax,pts[i][1]-ay);if(d>m){m=d;k=i}}
    if(m>tol){keep[k]=1;st.push([a,k],[k,b])}}
  return pts.filter((_,i)=>keep[i])}
(async()=>{const browser=await chromium.launch();const a=await open({browser,time:'2026-12-22T10:10:00+08:00',touch:true,geo:false});await a.wait(500);
await a.T(()=>__T.wrapStep());
const have=await a.T(()=>__T.P.map(p=>p.id));const miss=ids.filter(i=>!have.includes(i));if(miss.length){console.error('找不到地點：'+miss.join(', '));process.exit(1)}
const keys=[];ids.forEach(i=>keys.push('home>'+i,i+'>home'));const out={pr:{}};let left=[];
for(const k of keys){const [o,d]=k.split('>');
  for(const m of ['foot','moto','bike']){
    let r;for(let tr=0;tr<4;tr++){if(tr){await a.page.click('#nbe');await a.wait(3000)}
    await a.T(([f,t,mm])=>{__T.navStart(__T.byId(t),mm,false,__T.byId(f))},[o,d,m]);await a.page.waitForFunction(()=>__T.NAV.on&&!__T.NAV.loading,null,{timeout:90000});await a.wait(120);
    r=await a.T(()=>{const N=__T.NAV;return {g:N.g,dur:N.dur,dist:N.dist,hin:N.hin,fb:N.fb,ut:N.ut,st:N.steps.map(s=>({raw:s.raw,park:!!s.park,len:s.len})),tags:[...document.querySelectorAll('#pane .tags .tg')].map(e=>e.textContent)}});
    if(!r.fb&&!r.ut)break}
    if(r.fb||(d==='home'&&m!=='foot'&&r.hin!==1)||r.st.some(s=>!s.park&&!s.raw))throw new Error('bad '+k+' '+m+' '+JSON.stringify({fb:r.fb,hin:r.hin}));
    const pk=r.st.find(s=>s.park),tail=pk?pk.len:0,pts=[];for(let i=0;i<r.g.length-(pk?2:0);i+=2)pts.push([r.g[i],r.g[i+1]]);
    const g=[];dp(pts,1.5).forEach(q=>g.push(Math.round(q[0]),Math.round(q[1])));
    const e={d:Math.round(r.dist-tail),t:Math.round(r.dur),g,s:r.st.filter(s=>!s.park).map(s=>s.raw)};
    (out.pr[k]=out.pr[k]||{})[m]=e;
    if(r.ut)left.push(k+' '+m);
    console.log(k,m,e.d,e.t,'ut',r.ut,r.tags.slice(3).join('｜'),'|',e.s.slice(1,-1).map(x=>x[1]+' '+x[2]).join(' → '));
    await a.page.click('#nbe');await a.wait(120)}}
const pr=JSON.parse(fs.readFileSync(FILE,'utf8'));for(const k in out.pr)pr[k]=Object.assign(pr[k]||{},out.pr[k]);fs.writeFileSync(FILE,JSON.stringify(pr)+'\n');
console.log('done',Object.keys(out.pr).length,'still uturn:',left.join(', ')||'none',a.log.filter(l=>!/willRead/.test(l)).slice(0,3));await browser.close()})();
