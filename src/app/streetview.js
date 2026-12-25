/* ---------- 各分頁 ---------- */
/* 街景：不用金鑰，開 Google 地圖的街景；視角放在最近的路上，鏡頭朝向要看的地方 */
const brg=(dx,dy)=>Math.round((90-Math.atan2(dy,dx)*180/Math.PI+360)%360)%360;
const svU=(x,y,h)=>{const l=m2ll(x,y);return `https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${l[0].toFixed(6)},${l[1].toFixed(6)}`+(h==null?'':`&heading=${h}`)};
function svRoad(x,y){let b=null;for(const cl of ROADS)for(const a of cl)for(let i=1;i+3<a.length;i+=2){const ax=a[i],ay=a[i+1],dx=a[i+2]-ax,dy=a[i+3]-ay,l2=dx*dx+dy*dy;if(!l2)continue;const t=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/l2)),qx=ax+dx*t,qy=ay+dy*t,d=Math.hypot(x-qx,y-qy);if(!b||d<b.d)b={d,x:qx,y:qy}}return b}
const svP=p=>{const r=svRoad(p.x,p.y);return r&&r.d>3&&r.d<=80?svU(r.x,r.y,brg(p.x-r.x,p.y-r.y)):svU(p.x,p.y)};
const svS=i=>{const s=NAV.steps[i],at=s.type==='depart'?0:Math.max(0,(s.at==null?NAV.dist:s.at)-18),a=pointAt(at),b=pointAt(Math.min(NAV.dist,at+6));return svU(a[0],a[1],brg(b[0]-a[0],b[1]-a[1]))};
const svA=(u,id,t)=>`<a class="btn outl"${id?` id="${id}"`:''} href="${u}" target="_blank" rel="noopener">${ic('streetview')}${t}</a>`;
const gm=(p,m)=>`https://www.google.com/maps/dir/?api=1&origin=${H[0]},${H[1]}&destination=${p.ll[0]},${p.ll[1]}&travelmode=${m}`;
const av=p=>`<span class="av">${ic(p.i)}</span>`;
