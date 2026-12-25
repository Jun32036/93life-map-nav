const {open,ok,R,chromium}=require('../lib.js');const T0='2026-12-22T10:10:00+08:00';
const parse=u=>{const m=/^https:\/\/www\.google\.com\/maps\/@\?api=1&map_action=pano&viewpoint=(-?[\d.]+),(-?[\d.]+)(?:&heading=(\d+))?$/.exec(u||'');return m&&{lat:+m[1],lng:+m[2],h:m[3]==null?null:+m[3]}};
(async()=>{const browser=await chromium.launch();
const a=await open({browser,time:T0,touch:true});const {page}=a;await a.wait(400);
const card=async id=>{await a.T(id=>__T.select(id,false),id);await a.wait(400);return a.T(id=>{const l=document.querySelector('#sv-p'),p=__T.byId(id);return l&&{u:l.getAttribute('href'),t:l.textContent.trim(),tg:l.target,rel:l.rel,x:p.x,y:p.y}},id)};
const chk=c=>{const v=parse(c.u);if(!v)return null;return a.T(([v,c])=>{const m=__T.toM(v.lat,v.lng),dx=c.x-m[0],dy=c.y-m[1],b=(90-Math.atan2(dy,dx)*180/Math.PI+360)%360;return {d:Math.round(Math.hypot(dx,dy)),h:v.h,b:Math.round(b),df:v.h==null?null:Math.min(Math.abs(v.h-b),360-Math.abs(v.h-b))}},[v,c])};
let c=await card('hilife'),k=await chk(c);
ok('S1 地點卡片有「看街景」，另開新分頁',c&&c.t==='看街景'&&c.tg==='_blank'&&/noopener/.test(c.rel)&&!!parse(c.u),JSON.stringify(c));
ok('S2 視角放在店門口的路上，鏡頭朝向這間店',k&&k.d>3&&k.d<=80&&k.df<=2,JSON.stringify(k));
const all=await a.T(()=>__T.P.map(p=>p.id));let bad=[];for(const id of all.slice(0,34)){const c=await card(id);if(!c){bad.push(id+':none');continue}const k=await chk(c);if(!k||k.d>80||(k.h!=null&&k.df>2))bad.push(id+':'+JSON.stringify(k))}
ok('S3 每個據點的街景連結都落在 80 公尺內且方向正確',bad.length===0,bad.join(' ').slice(0,300));
await a.T(()=>{__T.navStart(__T.byId('work'),'foot')});await page.waitForFunction(()=>__T.NAV.on&&!__T.NAV.loading,null,{timeout:30000});await a.T(()=>__T.go('routes'));await a.wait(500);
let nv=await a.T(()=>({n:__T.NAV.steps.length,rows:[...document.querySelectorAll('#pane .st .svb')].map(l=>[l.getAttribute('href'),l.getAttribute('aria-label'),l.target]),top:(l=>l&&[l.getAttribute('href'),l.textContent.trim()])(document.querySelector('#nv-sv')),si:__T.NAV.si}));
ok('S4 導航的每一步都有街景連結，有無障礙名稱',nv.rows.length===nv.n&&nv.rows.every(r=>parse(r[0])&&/^看街景：/.test(r[1])&&r[2]==='_blank'),JSON.stringify([nv.n,nv.rows.length,nv.rows[1]]));
const v1=parse(nv.rows[1][0]),g=await a.T(v=>{const N=__T.NAV,m=__T.toM(v.lat,v.lng),t=__T.pointAt(N.steps[1].at),e=__T.pointAt(N.steps[1].at-18),f=__T.pointAt(N.steps[1].at-12);return {toTurn:Math.round(Math.hypot(t[0]-m[0],t[1]-m[1])),off:Math.round(Math.hypot(e[0]-m[0],e[1]-m[1])),b:Math.round((90-Math.atan2(f[1]-e[1],f[0]-e[0])*180/Math.PI+360)%360)}},v1);
ok('S5 轉彎的街景站在路口前 18 公尺，面向行進方向',g.off<=1&&g.toTurn>=10&&g.toTurn<=19&&Math.abs(g.b-v1.h)<=2,JSON.stringify([g,v1.h]));
ok('S6 面板上方有「下個路口街景」，對應目前這一步',nv.top&&nv.top[1]==='下個路口街景'&&nv.top[0]===nv.rows[nv.si][0],JSON.stringify(nv.top));
for(let i=0;i<3;i++){await a.T(()=>{const N=__T.NAV;N.sim=1;const p=__T.pointAt(N.steps[1].at+12);__T.navUpdate(p[0],p[1])});await a.wait(500)}
let n2=await a.T(()=>({si:__T.NAV.si,top:document.querySelector('#nv-sv').getAttribute('href'),row:[...document.querySelectorAll('#pane .st .svb')].map(l=>l.getAttribute('href'))}));
ok('S7 過了路口後，上方的街景連結換成下一個路口',n2.si===2&&n2.top===n2.row[2]&&n2.top!==nv.top[0],JSON.stringify([n2.si,n2.top===n2.row[2]]));
for(let i=0;i<3;i++){await a.T(()=>{const N=__T.NAV,p=__T.pointAt(N.dist-3);__T.navUpdate(p[0],p[1])});await a.wait(500)}
ok('S8 抵達後按鈕改成「目的地街景」',(await a.T(()=>document.querySelector('#nv-sv').textContent.trim()))==='目的地街景');
await page.click('#nbe');await a.wait(400);
for(const [w,h] of [[320,640],[390,844]]){const b=await open({browser,time:T0,touch:true,viewport:{width:w,height:h}});await b.T(()=>{__T.navStart(__T.byId('work'),'foot')});await b.page.waitForFunction(()=>__T.NAV.on&&!__T.NAV.loading,null,{timeout:30000});await b.T(()=>__T.go('routes'));await b.wait(500);
 const ov=await b.T(()=>{const W=innerWidth,o=[];document.querySelectorAll('#pane .st').forEach(r=>{const q=r.getBoundingClientRect();if(q.right>W+.5||r.scrollWidth>r.clientWidth+1)o.push(Math.round(q.right))});const l=document.querySelector('#pane .st .svb').getBoundingClientRect();return {o,sz:[Math.round(l.width),Math.round(l.height)]}});
 ok(`S9 ${w}×${h} 步驟列沒有超出，街景按鈕 40×40`,ov.o.length===0&&ov.sz[0]>=40&&ov.sz[1]>=40,JSON.stringify(ov));await b.ctx.close()}
const lg=await a.T(()=>document.querySelector('#lgd').textContent);
ok('S10 圖例有街景說明，沒有全形句號',/都有「看街景」/.test(lg)&&!/。/.test(lg));
ok('S11 全程無 JS 錯誤',a.log.filter(l=>!/willReadFrequently/.test(l)).length===0,a.log.join(' | ').slice(0,300));
await browser.close();const f=R.filter(r=>!r.pass);console.log(`${R.length-f.length}/${R.length} passed`);process.exit(f.length?1:0)})();
