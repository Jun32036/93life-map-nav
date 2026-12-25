/* ---------- 手勢 ---------- */
const clampZ=z=>Math.max(.06,Math.min(4,z));
const pts=new Map();let g0=null,moved=0;
const gst=()=>{const a=[...pts.values()];if(a.length===1)return {x:a[0].x,y:a[0].y};const[p,q]=a;return {x:(p.x+q.x)/2,y:(p.y+q.y)/2,d:Math.hypot(p.x-q.x,p.y-q.y),a:Math.atan2(q.y-p.y,q.x-p.x)}};
const zoomAt=(px,py,k)=>{const w=unproj(px,py),z0=S.z,z=clampZ(z0*k);S.z=z;const w2=unproj(px,py);S.z=z0;animTo({z,x:S.x+w[0]-w2[0],y:S.y+w[1]-w2[1]},260)};
const fl=[];let lt={t:0,x:0,y:0},dz=null,tf=null,tw=0,rotOn=false,mx=null,ptype='';
cv.addEventListener('pointerdown',e=>{an++;fl.length=0;cv.setPointerCapture(e.pointerId);const q=lp(e);pts.set(e.pointerId,q);g0={...gst(),sh:e.shiftKey};tw=0;rotOn=false;ptype=e.pointerType;
  if(pts.size===1){moved=0;tf=null;dz=e.pointerType!=='mouse'&&e.timeStamp-lt.t<320&&Math.hypot(q.x-lt.x,q.y-lt.y)<40?{y:q.y,z:S.z,px:q.x,py:q.y}:null}
  else{dz=null;tf=pts.size===2?{t:e.timeStamp,m:0,x:g0.x,y:g0.y}:null}
  if(vc){clearTimeout(vc.t);vc=null;draw()}
  if(pts.size===1){const h=vPick(q.x,q.y,e.pointerType!=='mouse');if(h){const now=NAV.edit||e.pointerType==='mouse';
    vc={...h,x:q.x,y:q.y,x0:q.x,y0:q.y,mv:0,on:now,lp:false,t:now?0:setTimeout(()=>{if(vc&&!vc.on&&pts.size===1&&Math.hypot(vc.x-vc.x0,vc.y-vc.y0)<12){vc.on=vc.lp=true;vc.x0=vc.x;vc.y0=vc.y;dz=null;try{navigator.vibrate&&navigator.vibrate(12)}catch(e){}draw()}else if(vc&&!vc.on)vc=null},380)};if(now)dz=null}}});
cv.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;const q1=lp(e);pts.set(e.pointerId,q1);if(mx)return;
  if(vc){vc.x=q1.x;vc.y=q1.y;if(vc.on){vc.mv=Math.max(vc.mv,Math.hypot(q1.x-vc.x0,q1.y-vc.y0));moved=99;if(GPS.follow){GPS.follow=false;gpsUI()}draw();return}}const g=gst();if(!g0)return;
  if(pts.size===1&&g0.d===undefined){const dm=Math.abs(g.x-g0.x)+Math.abs(g.y-g0.y);moved+=dm;if(tf)tf.m+=dm;
    if(dz){if(moved>8){const w=unproj(dz.px,dz.py);S.z=clampZ(dz.z*Math.exp((g.y-dz.y)*.012));const w2=unproj(dz.px,dz.py);S.x+=w[0]-w2[0];S.y+=w[1]-w2[1]}}
    else if(g0.sh){S.rot-=(g.x-g0.x)*.008}else{const a=unproj(g0.x,g0.y),b=unproj(g.x,g.y);S.x+=a[0]-b[0];S.y+=a[1]-b[1];fl.push([e.timeStamp,S.x,S.y]);if(fl.length>12)fl.shift()}
    g0.x=g.x;g0.y=g.y}
  else if(pts.size===2&&g0.d){let da=g.a-g0.a;da=Math.atan2(Math.sin(da),Math.cos(da));tw+=da;if(tf)tf.m+=Math.abs(g.d-g0.d)+Math.abs(g.x-g0.x)+Math.abs(g.y-g0.y);
    CAM.uz=performance.now();const w=unproj(g0.x,g0.y);S.z=clampZ(S.z*g.d/g0.d);if(rotOn)S.rot-=da;else if(Math.abs(tw)>.22)rotOn=true;const w2=unproj(g.x,g.y);S.x+=w[0]-w2[0];S.y+=w[1]-w2[1];Object.assign(g0,g);if(!tf||tf.m>14)moved=99}
  if(moved>8&&GPS.follow){GPS.follow=false;gpsUI()}
  if(moved>8&&SH==='half'&&!wide.matches)setSheet('peek',true,true);
  draw()});
const pup=e=>{if(!pts.has(e.pointerId))return;const q=lp(e);pts.delete(e.pointerId);
  if(vc){const c=vc;vc=null;clearTimeout(c.t);if(c.on||(c.i>=0&&moved<8&&e.type==='pointerup'&&pts.size===0)){if(pts.size===0){dz=null;tf=null;g0=null;lt.t=0}else g0={...gst()};
    if(e.type==='pointerup'){if(c.on&&c.mv>=8)viaDrop(c,q);else if(c.i>=0)viaTap(c.i);else if(NAV.edit||c.lp)toast('拖到想走的路再放開');else tap(q.x,q.y)}draw();return}}
  if(pts.size===0){if(e.type==='pointerup'){
      if(tf){if(tf.m<=14&&e.timeStamp-tf.t<400)zoomAt(tf.x,tf.y,1/1.8)}
      else if(moved<8){if(dz){zoomAt(q.x,q.y,1.8);lt.t=0}else{tap(q.x,q.y);lt={t:e.timeStamp,x:q.x,y:q.y}}}}
    if(e.type==='pointerup'&&moved>=8&&!dz&&!tf&&!RM.matches&&fl.length&&e.timeStamp-fl[fl.length-1][0]<80){let q=fl[0];for(const s of fl)if(e.timeStamp-s[0]>120)q=s;const dt=e.timeStamp-q[0];if(dt>=24){const vx=(S.x-q[1])/dt,vy=(S.y-q[2])/dt;if(Math.hypot(vx,vy)*S.z>.3)fling(vx,vy)}}
    dz=null;tf=null;saveView();g0=null}
  else g0={...gst()}};
cv.addEventListener('pointerup',pup);cv.addEventListener('pointercancel',pup);
cv.addEventListener('dblclick',e=>{if(ptype==='mouse'){const q=lp(e);zoomAt(q.x,q.y,1.8)}});
/* iPhone：擋掉 Safari 的整頁縮放；一指在地圖、一指在按鈕或面板上時仍可縮放地圖 */
['gesturestart','gesturechange','gestureend'].forEach(t=>document.addEventListener(t,e=>e.preventDefault(),{passive:false}));
document.addEventListener('touchmove',e=>{if(e.touches.length<2)return;if(e.cancelable)e.preventDefault();
  if(e.touches.length!==2||pts.size>=2)return;const a=e.touches[0],b=e.touches[1];if(a.target!==cv&&b.target!==cv)return;
  const p=lp(a),q=lp(b),g={x:(p.x+q.x)/2,y:(p.y+q.y)/2,d:Math.hypot(p.x-q.x,p.y-q.y)};
  if(mx&&mx.d>0&&g.d>0){const w=unproj(mx.x,mx.y);S.z=clampZ(S.z*g.d/mx.d);const w2=unproj(g.x,g.y);S.x+=w[0]-w2[0];S.y+=w[1]-w2[1];moved=99;tf=null;dz=null;draw()}
  mx=g},{passive:false});
const mxe=e=>{if(mx&&e.touches.length<2){mx=null;if(pts.size)g0={...gst()};saveView()}};
document.addEventListener('touchend',mxe);document.addEventListener('touchcancel',mxe);
cv.addEventListener('wheel',e=>{e.preventDefault();an++;CAM.uz=performance.now();const q=lp(e),w=unproj(q.x,q.y);S.z=clampZ(S.z*Math.exp(-e.deltaY*.0015));const w2=unproj(q.x,q.y);S.x+=w[0]-w2[0];S.y+=w[1]-w2[1];if(SH==='half'&&!wide.matches)setSheet('peek',true,true);draw();saveView()},{passive:false});
function tap(x,y){if(tsign&&NAV.on&&x>=tsign[0]-4&&x<=tsign[2]+4&&y>=tsign[1]-4&&y<=tsign[3]+4){toast(tsign[4].text);return}let best=null;hits.forEach(h=>{const d=Math.hypot(h[0]-x,h[1]-y);if(d<h[2]&&(!best||d<=best[0]))best=[d,h[3]]});if(best){select(best[1].id,false);return}
  {let n=null,bd=18;nhits.forEach(h=>{const d=Math.hypot(h[0]-x,h[1]-y);if(d<bd){bd=d;n=h[2]}});if(n){toast(n.n+'｜'+n.why);return}}
  {let r=null,bd=1e9;rhits.forEach(h=>{const d=Math.hypot(h[0]-x,h[1]-y);if(d<Math.max(16,h[2])&&d<bd){bd=d;r=h[3]}});if(r){toast(`${r[3]}｜推薦走：有紅綠燈，${X.meta.period}受傷事故 ${r[2]} 件，沒有行人事故`);return}}
  let b=null;bhits.forEach(h=>{if(x>=h[0]-3&&x<=h[2]+3&&y>=h[1]-3&&y<=h[3]+3)b=h[4]});if(b)toast((b.n?b.n+'｜':'')+KN[b.k])}
let svT;const saveView=()=>{clearTimeout(svT);svT=setTimeout(()=>store.set('tf3-view',{x:S.x,y:S.y,z:S.z,rot:S.rot,tilt:S.tilt}),300)};
