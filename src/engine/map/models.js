/* ---------- 地標模型：生活圈的地點各有一個立體模型，跟著地圖旋轉與傾斜；造型是示意，不是實景 ---------- */
const hx6=h=>h.length===4?'#'+h[1]+h[1]+h[2]+h[2]+h[3]+h[3]:h,SHC=new Map();
const shade=(h,k)=>{const key=h+'|'+Math.round(k*50);let v=SHC.get(key);if(!v){const n=parseInt(hx6(h).slice(1),16),f=c=>Math.round(k>=0?c+(255-c)*k:c*(1+k));v=`rgb(${f(n>>16)},${f(n>>8&255)},${f(n&255)})`;SHC.set(key,v)}return v};
const inPoly=(x,y,a)=>{let c=false;const n=(a.length-5)/2;for(let i=0;i<n;i++){const j=(i+1)%n,x1=a[5+2*i],y1=a[6+2*i],x2=a[5+2*j],y2=a[6+2*j];if((y1>y)!==(y2>y)&&x<(x2-x1)*(y-y1)/(y2-y1)+x1)c=!c}return c};
function nearRoad(x,y,mc){let bd=1e18,o=null;for(const a of G.r){if(a[0]>mc)continue;for(let i=1;i<a.length-2;i+=2){const ax=a[i],ay=a[i+1],vx=a[i+2]-ax,vy=a[i+3]-ay,l2=vx*vx+vy*vy;if(!l2)continue;const t=Math.max(0,Math.min(1,((x-ax)*vx+(y-ay)*vy)/l2)),ex=ax+vx*t-x,ey=ay+vy*t-y,q=ex*ex+ey*ey;if(q<bd){bd=q;o=[ex,ey,Math.sqrt(q)]}}}return o}
/* 模型座標：u 沿著正面、w 朝正面（最近的馬路）、z 往上，單位公尺 */
let LF=null,LL=0,LKZ=0,LSC=1,LZ=1;const LS=[];
const lw=(u,w,z)=>proj(LF.x+(u*LF.ux+w*LF.fx)*LSC,LF.y+(u*LF.uy+w*LF.fy)*LSC,z*LSC);
const nrm=(nu,nw)=>{const nx=nu*LF.ux+nw*LF.fx,ny=nu*LF.uy+nw*LF.fy,c=Math.cos(S.rot),s=Math.sin(S.rot);return [nx*c-ny*s,nx*s+ny*c]};
const wcol=(c,nu,nw)=>shade(c,nrm(nu,nw)[0]*.13-.04);
const fc=(pts,c)=>{let d=0;const p=[];for(const q of pts){const r=lw(q[0],q[1],q[2]);p.push(r[0],r[1]);d+=r[2]}return [d/pts.length,p,c]};
const solid=(u,w,fs,dec)=>LS.push({l:LL,d:lw(u,w,0)[2],fs,dec});
/* 牆面裝飾：只畫面向鏡頭的牆，座標換成「沿牆公尺、離地公尺」 */
function walls(u0,w0,u1,w1,z0,z1,fn){if(!fn||LZ<1)return;
  [[u0,w1,u1,w1,0,1,'f'],[u1,w0,u0,w0,0,-1,'b'],[u0,w0,u0,w1,-1,0,'l'],[u1,w1,u1,w0,1,0,'r']].forEach(([ua,wa,ub,wb,nu,nw,sd])=>{const n=nrm(nu,nw);if(n[1]>-.12)return;
    let p=lw(ua,wa,z0),q=lw(ub,wb,z0);if(p[0]>q[0]){const t=p;p=q;q=t}const L=Math.hypot(ub-ua,wb-wa);if(L<.5)return;
    cx.save();cx.transform((q[0]-p[0])/L,(q[1]-p[1])/L,0,-LKZ,p[0],p[1]);fn(L,z1-z0,sd,n[0]>0);cx.restore()})}
function box(u0,w0,u1,w1,z0,z1,c,top,dec){
  solid((u0+u1)/2,(w0+w1)/2,[fc([[u0,w1,z0],[u1,w1,z0],[u1,w1,z1],[u0,w1,z1]],wcol(c,0,1)),fc([[u0,w0,z0],[u1,w0,z0],[u1,w0,z1],[u0,w0,z1]],wcol(c,0,-1)),
    fc([[u0,w0,z0],[u0,w1,z0],[u0,w1,z1],[u0,w0,z1]],wcol(c,-1,0)),fc([[u1,w0,z0],[u1,w1,z0],[u1,w1,z1],[u1,w0,z1]],wcol(c,1,0)),fc([[u0,w0,z1],[u1,w0,z1],[u1,w1,z1],[u0,w1,z1]],top||shade(c,.24))],
    dec&&(()=>walls(u0,w0,u1,w1,z0,z1,dec)))}
/* 斜屋頂：ax=0 屋脊沿 u，ax=1 屋脊沿 w */
function gable(u0,w0,u1,w1,z1,zr,c,ce,ax){const um=(u0+u1)/2,wm=(w0+w1)/2;
  solid(um,wm,ax?[fc([[u0,w0,z1],[u0,w1,z1],[um,w1,zr],[um,w0,zr]],wcol(c,-.8,0)),fc([[u1,w0,z1],[u1,w1,z1],[um,w1,zr],[um,w0,zr]],wcol(c,.8,0)),fc([[u0,w1,z1],[u1,w1,z1],[um,w1,zr]],wcol(ce,0,1)),fc([[u0,w0,z1],[u1,w0,z1],[um,w0,zr]],wcol(ce,0,-1))]
    :[fc([[u0,w1,z1],[u1,w1,z1],[u1,wm,zr],[u0,wm,zr]],wcol(c,0,.8)),fc([[u0,w0,z1],[u1,w0,z1],[u1,wm,zr],[u0,wm,zr]],wcol(c,0,-.8)),fc([[u0,w0,z1],[u0,w1,z1],[u0,wm,zr]],wcol(ce,-1,0)),fc([[u1,w0,z1],[u1,w1,z1],[u1,wm,zr]],wcol(ce,1,0))])}
function cyl(u,w,r,z0,z1,c){solid(u,w,[],()=>{const p=lw(u,w,z0),q=lw(u,w,z1),rx=r*LZ,ry=rx*S.tilt,g=cx.createLinearGradient(p[0]-rx,0,p[0]+rx,0);g.addColorStop(0,shade(c,-.2));g.addColorStop(.6,shade(c,.25));g.addColorStop(1,c);
  cx.fillStyle=g;cx.beginPath();cx.ellipse(p[0],p[1],rx,ry,0,0,Math.PI);cx.lineTo(q[0]-rx,q[1]);cx.lineTo(q[0]+rx,q[1]);cx.closePath();cx.fill();cx.fillStyle=shade(c,.35);cx.beginPath();cx.ellipse(q[0],q[1],rx,ry,0,0,7);cx.fill()})}
function pole(u,w,z0,z1,c,t){solid(u,w,[],()=>{const p=lw(u,w,z0),q=lw(u,w,z1);cx.strokeStyle=c;cx.lineWidth=Math.max(1,(t||.18)*LZ);cx.lineCap='butt';cx.beginPath();cx.moveTo(p[0],p[1]);cx.lineTo(q[0],q[1]);cx.stroke();cx.lineCap='round'})}
function ball(u,w,z,r,c){solid(u,w,[],()=>{const p=lw(u,w,z),R=r*LZ;cx.fillStyle=c;cx.beginPath();cx.arc(p[0],p[1],R,0,7);cx.fill();cx.fillStyle='rgba(255,255,255,.45)';cx.beginPath();cx.arc(p[0]-R*.3,p[1]-R*.3,R*.38,0,7);cx.fill()})}
function tree(u,w,h){solid(u,w,[],()=>{const p=lw(u,w,0),q=lw(u,w,h*.55),t=lw(u,w,h),R=h*.36*LZ;cx.strokeStyle='#8d6e63';cx.lineWidth=Math.max(1,.3*LZ);cx.beginPath();cx.moveTo(p[0],p[1]);cx.lineTo(q[0],q[1]);cx.stroke();
  cx.fillStyle='#2e7d32';cx.beginPath();cx.arc(q[0],q[1],R,0,7);cx.fill();cx.fillStyle='#43a047';cx.beginPath();cx.arc(q[0]-R*.15,(q[1]+t[1])/2,R*.8,0,7);cx.fill();cx.fillStyle='#66bb6a';cx.beginPath();cx.arc(q[0]-R*.3,t[1]+R*.25,R*.45,0,7);cx.fill()})}
function oval(ru,rw,c,t,fill){solid(0,0,[],()=>{cx.beginPath();for(let i=0;i<=28;i++){const an=i/28*Math.PI*2,k=Math.pow(Math.abs(Math.cos(an)),.6)*Math.sign(Math.cos(an)),j=Math.pow(Math.abs(Math.sin(an)),.6)*Math.sign(Math.sin(an)),p=lw(ru*k,rw*j,0);i?cx.lineTo(p[0],p[1]):cx.moveTo(p[0],p[1])}cx.closePath();if(fill){cx.fillStyle=fill;cx.fill()}cx.strokeStyle=c;cx.lineWidth=Math.max(1.5,t*LZ);cx.stroke()})}
const seq=(...f)=>(L,H,s,l)=>f.forEach(g=>g&&g(L,H,s,l));
const DW={
  win:(col,fh,gap,ww,wh,y0)=>(L,H)=>{fh=fh||3.3;gap=gap||2.6;ww=ww||1.3;wh=wh||1.5;cx.fillStyle=col;const n=Math.max(1,Math.floor(L/gap));for(let y=y0==null?1.1:y0;y+wh<H+.05;y+=fh)for(let i=0;i<n;i++)cx.fillRect((i+.5)*L/n-ww/2,y,ww,wh)},
  band:(y0,y1,col,only)=>(L,H,s)=>{if(only&&s!==only)return;cx.fillStyle=col;cx.fillRect(0,y0<0?H+y0:y0,L,y1-y0)},
  glass:(col,gap)=>(L,H)=>{cx.fillStyle=col;const n=Math.max(2,Math.round(L/(gap||3)));for(let i=0;i<n;i++)cx.fillRect(i*L/n+.25,.4,L/n-.5,H-.9)},
  shop:(col,only)=>(L,H,s)=>{if(only&&s!==only)return;cx.fillStyle=col;const n=Math.max(1,Math.round(L/4));for(let i=0;i<n;i++)cx.fillRect(i*L/n+.5,.3,L/n-1,Math.min(2.5,H-.6))},
  port:(col)=>(L,H,s)=>{if(s!=='f')return;const n=Math.max(2,Math.floor(L/2.6));for(let i=0;i<n;i++){const x=(i+.5)*L/n;cx.fillStyle='#fff';cx.beginPath();cx.arc(x,1.7,.95,0,7);cx.fill();cx.fillStyle=col;cx.beginPath();cx.arc(x,1.7,.68,0,7);cx.fill();cx.fillStyle='rgba(255,255,255,.55)';cx.beginPath();cx.arc(x-.2,1.95,.2,0,7);cx.fill()}},
  icon:(name,col,sz,only)=>(L,H,s)=>{if(only&&s!==only)return;const d=sz||Math.min(L,H)*.8;cx.save();cx.translate(L/2-d/2,H/2+d/2);cx.scale(d/24,-d/24);cx.fillStyle=col;cx.fill(p2(name));cx.restore()},
  cross:(col)=>(L,H)=>{const d=Math.min(L,H)*.7,x=L/2,y=H/2;cx.fillStyle=col;cx.fillRect(x-d/2,y-d/6,d,d/3);cx.fillRect(x-d/6,y-d/2,d/3,d)}};
/* 屋頂招牌：一塊朝正面的板子，畫上地點的圖示 */
const board=(u,z,w,hgt,col,icon)=>{pole(u-w*.3,0,z,z+.5,'#80868b');pole(u+w*.3,0,z,z+.5,'#80868b');box(u-w/2,-.18,u+w/2,.18,z+.5,z+.5+hgt,col,null,(L,H,s)=>{if(s==='f'||s==='b')DW.icon(icon,'#fff')(L,H)})};
const awning=(a,b,z,c1,c2,n)=>{n=n||6;for(let i=0;i<n;i++)box(-a+i*2*a/n,b,-a+(i+1)*2*a/n,b+1.3,z,z+.22,i%2?c2:c1)};
const LMF={
  home(m){const{a,b,h}=m;box(-a,-b,a,b,0,3.4,'#e8eef9','#e8eef9',DW.shop('#7b93c4'));box(-a,-b,a,b,3.4,h,'#1a73e8','#4285f4',DW.win('rgba(255,255,255,.85)',3.2,2.7,1.4,1.5,.9));
    box(-2.2,b,2.2,b+1.7,2.9,3.25,'#ffd333');LL=1;box(-a,-b,a,b,h,h+.5,'#1558d6','#5a95f5');LL=2;box(-a+1,-b+.9,-a+4.4,-b+3.8,h+.5,h+3,'#8ab4f8');box(a-4,-.9,a-1.4,1.1,h+.5,h+1.3,'#9aa0a6');LL=3;cyl(a-2.7,.1,1.15,h+1.3,h+3.2,'#cfd8dc')},
  wash(m){const{a,b,h}=m;box(-a,-b,a,b,0,h,'#95d8df','#cfeff3',seq(DW.band(-1.1,-.1,'#0b7f8c'),DW.port('#0b7f8c')));awning(a,b,2.9,'#0b7f8c','#fff');LL=1;board(0,h,4.4,2.6,'#0b7f8c','local_laundry_service');ball(-a+1.2,b-1,h+1,.55,'#e0f7fa');ball(-a+2.1,b-1.4,h+1.9,.4,'#e0f7fa');ball(a-1.3,-b+1.2,h+1.3,.5,'#e0f7fa')},
  pharm(m){const{a,b,h}=m;box(-a,-b,a,b,0,h,'#f1f8f2','#fff',seq(DW.band(-1.2,-.2,'#188038'),DW.shop('#a8dab5')));awning(a,b,2.9,'#188038','#fff',4);LL=1;box(-1.7,-.25,1.7,.25,h+.4,h+3.8,'#fff',null,(L,H,s)=>{if(s==='f'||s==='b')DW.cross('#188038')(L,H)})},
  cvs(m,b0){const{a,b,h}=m,br=BRC[b0.br]||['#188038','#f58220'];box(-a,-b,a,b,0,h,'#f4f4f4','#fafafa',seq(DW.shop('#9ec3e6'),...br.map((c,i)=>DW.band(-1.25+i*1.1/br.length,-1.25+(i+1)*1.1/br.length,c))));
    box(-a-.2,b,a+.2,b+.9,2.85,3.05,'#e0e0e0');LL=1;box(-a+1,-b+.8,-a+2.8,-b+2.2,h,h+.9,'#b0b6bd');pole(a-.6,b-.6,h,h+1.2,'#80868b');box(a-1.9,b-.8,a-.3,b-.4,h+1.2,h+3.3,br[0],null,(L,H,s)=>{if(s==='f'||s==='b'){cx.fillStyle=br[1]||'#fff';cx.fillRect(0,H*.38,L,H*.24)}})},
  food(m,b0,p){const{a,b,h}=m;box(-a,-b,a,b,0,h,'#f9cd94','#fde8cd',DW.shop('#fff3e0'));awning(a,b,2.8,'#e8710a','#fff');LL=1;board(0,h,3.6,2.4,'#c26401',p.i)},
  super(m,b0,p,real){const{a,b,h}=m;if(!real)box(-a,-b,a,b,0,h,'#f4f4f4','#e8eaed',seq(DW.shop('#9ec3e6'),DW.band(-1.9,-.9,'#0055a5'),DW.band(-.9,-.55,'#e60012')));
    LL=1;if(real){for(let i=-2;i<=2;i++)box(i*a*.3-2.5,-b*.25,i*a*.3+2.5,b*.25,h,h+.6,'#a8c7fa','#d2e3fc');box(-a*.75,b*.55,-a*.75+14,b*.55+.5,h,h+5,'#0055a5',null,(L,H,s)=>{if(s==='f'||s==='b'){cx.fillStyle='#e60012';cx.fillRect(0,0,L,H*.2);DW.icon('shopping_cart','#fff',H*.6)(L,H)}})}
    else{box(-a+1,-b+1,-a+3.4,-b+2.8,h,h+1,'#b0b6bd');box(-3.2,b-.6,3.2,b-.2,h,h+2.6,'#0055a5',null,(L,H,s)=>{if(s==='f'||s==='b'){cx.fillStyle='#e60012';cx.fillRect(0,0,L,H*.2);DW.icon('shopping_cart','#fff',H*.62)(L,H)}})}},
  market(m){const{a,b}=m,cs=['#e53935','#fbc02d','#43a047','#1e88e5','#fb8c00','#8e24aa'];oval(a+1.5,b+1.5,'rgba(0,0,0,0)',0,'rgba(120,100,80,.16)');
    for(let i=0;i<3;i++)for(let j=0;j<2;j++){const u0=-a+i*2*a/3+.5,u1=u0+2*a/3-1,w0=-b+j*b+.4,w1=w0+b-.8;[[u0,w0],[u1,w0],[u0,w1],[u1,w1]].forEach(q=>pole(q[0],q[1],0,2.5,'#9aa0a6',.14));
      box(u0+.7,w0+.8,u1-.7,w1-.8,0,.95,['#8d6e63','#a1887f'][(i+j)%2],['#ef9a9a','#fff59d','#a5d6a7','#ffcc80'][(i*2+j)%4]);gable(u0-.3,w0-.3,u1+.3,w1+.3,2.5,4.3,cs[i*2+j],'#fff',(i+j)%2)}},
  hosp(m){const{a,b,h}=m;box(-7,b,7,b+4.5,3.8,4.3,'#d93025');pole(-6.4,b+4,0,3.8,'#9aa0a6');pole(6.4,b+4,0,3.8,'#9aa0a6');LL=1;box(-a*.3,-b*.45,a*.3,b*.45,h,h+6,'#fff','#fff',seq(DW.win('#f6c1bc',3,2.8,1.4,1.3,.8),(L,H,s)=>{if(s==='f')DW.cross('#d93025')(L,H)}));box(a*.5,-3,a*.5+5,3,h,h+2,'#cfd8dc')},
  lib(m,b0,p,real){const{a,b,h}=m,g=p.closed;if(!real)box(-a,-b,a,b,0,h,g?'#bdbdbd':'#ceb4ef',g?'#e0e0e0':'#ebddf9',DW.glass(g?'#eeeeee':'#f3e8fd',1.6));LL=1;const s=Math.min(a,b)*.8,cs=g?['#9e9e9e','#bdbdbd','#757575']:['#8430ce','#f9ab00','#1a73e8'];
    [[-s,-s*.62,s,s*.62],[-s*.86,-s*.7,s*1.06,s*.5],[-s*1.04,-s*.52,s*.8,s*.68]].forEach((q,i)=>{box(q[0],q[1],q[2],q[3],h+i*1.15,h+i*1.15+1.15,cs[i],null,(L,H,sd)=>{if(sd!=='l'){cx.fillStyle='#fff';cx.fillRect(.25,.22,L-.5,H-.44)}});LL++})},
  mall(m){const{a,b,h}=m;LL=1;gable(-a*.55,-b*.45,a*.55,b*.45,h,h+5,'#8ab4f8','#d2e3fc',0);box(a*.68,-4.5,a*.68+9,4.5,h,h+10,'#1a73e8','#4285f4',seq(DW.glass('rgba(255,255,255,.35)',2.2),(L,H,s)=>{if(s==='f'||s==='b')DW.icon('local_mall','#fff',Math.min(L,H)*.5)(L,H)}));box(-a*.9,-3,-a*.9+7,3,h,h+3,'#a8c7fa')},
  bus(m){const{a,b}=m;[[-a+.6,-b+.6],[a-.6,-b+.6],[-a+.6,b-.6],[a-.6,b-.6]].forEach(q=>pole(q[0],q[1],0,3.7,'#80868b',.25));box(-a+2,-b+1,a-2,-b+3,0,2.6,'#e0f2f1','#b2dfdb',DW.shop('#80cbc4'));LL=1;box(-a,-b,a,b,3.7,4.1,'#00897b','#4db6ac');
    LL=0;box(-5,b+1.6,5,b+4.1,.45,3.3,'#fff','#f1f3f4',seq(DW.band(.2,.75,'#00897b'),DW.band(1.25,2.3,'#37474f')));[-3.3,3.3].forEach(u=>{ball(u,b+4.15,.5,.5,'#263238')})},
  post(m,b0,p){const{a,b,h}=m;box(-a,-b,a,b,0,h,'#eef5ee','#fff',seq(DW.band(-1.6,-.3,'#00796b'),DW.win('#b2dfdb')));box(-.95,b+1.2,-.25,b+1.9,0,1.25,'#1e8e3e');box(.25,b+1.2,.95,b+1.9,0,1.25,'#d93025');LL=1;board(0,h,3.6,2.4,'#00796b',p.i)},
  gov(m){const{a,b,h}=m;box(-6,b,6,b+3.5,4.2,4.8,'#b7bde9');[-5.2,-1.8,1.8,5.2].forEach(u=>pole(u,b+3,0,4.2,'#fff',.45));LL=1;box(-a*.35,-b*.35,a*.35,b*.35,h,h+2.2,'#dee1f6');pole(0,0,h+2.2,h+9,'#80868b',.2);
    solid(0,0,[],()=>{const p=lw(0,0,h+8.8),w=3.4*LZ,t=2.2*LKZ;cx.fillStyle='#d93025';cx.fillRect(p[0],p[1],w,t);cx.fillStyle='#1a47b8';cx.fillRect(p[0],p[1],w*.5,t*.5)})},
  pkg(m){const{a,b,h}=m;box(-a,-b,a,b,0,h,'#f4a6cf','#fbd5e9',seq(DW.shop('#fff0f7'),DW.band(-1.1,-.2,'#c2185b')));LL=1;const t=(u0,w0,s,z)=>box(u0,w0,u0+s,w0+s,z,z+s,'#c8a27a','#dcc0a0',(L,H)=>{cx.fillStyle='#8d6e63';cx.fillRect(L/2-.12,0,.24,H)});
    t(-2.4,-1.4,1.9,h);t(-.2,-1.7,1.6,h);t(-1.6,.6,1.5,h);LL=2;t(-1.5,-1.1,1.3,h+1.6)},
  fab(m,b0,p,real){const{a,b,h}=m;if(!real)box(-a,-b,a,b,0,h,'#8cb6f9','#c8dcfd',seq(DW.band(0,1.2,'#5f8fe0'),DW.win('rgba(255,255,255,.7)',3.6,3.2,2,1.2,3)));LL=1;const n=real?6:4;for(let i=0;i<n;i++){const u0=-a+i*2*a/n;gable(u0+.3,-b+.6,u0+2*a/n-.3,b-.6,h,h+(real?4:2.6),'#6ea0f1','#e8f0fe',1)}
    LL=2;box(a*.55,-b*.2,a*.55+(real?10:3.4),b*.2,h+(real?1.5:1),h+(real?5:3),'#cfd8dc');box(-1.2,b-.9,(real?16:6.5)-1.2,b-.5,h+.3,h+(real?7:3.6),'#185abc',null,(L,H,s)=>{if(s==='f'||s==='b')DW.icon('factory','#fff',H*.7)(L,H)})},
  park(m){const{a,b}=m;oval(a,b,'#e8710a',1.6,'#b7e1a1');oval(a-3,b-3,'#fff',.25);[[-a-3,-b-1,7],[-a-4,b*.3,8],[a+3,-b*.2,7.5],[a+4,b+1,6.5],[-a*.3,b+4,7],[a*.4,-b-4,8],[-a*.8,b+3,6]].forEach(q=>tree(q[0],q[1],q[2]))},
  bins(m){[['#1a73e8',-1.7],['#188038',-.55],['#5f6368',.6]].forEach(([c,u])=>{box(u,-.5,u+1,.5,0,1.15,c);LL=1;box(u-.05,-.55,u+1.05,.55,1.15,1.3,shade(c,-.25));LL=0})}};
const LMD={home:[8,4.5,16.2],wash:[5.5,4,5],pharm:[4.5,3.5,6],cvs:[5.5,4,4.6],food:[4.5,3.5,5],super:[9,6,7],market:[11,7.5,4.4],lib:[5,4,9],bus:[7,4,4.2],post:[5.5,4.5,9],pkg:[4.5,3.5,4.6],fab:[12,8,11],park:[17,11,9],bins:[2.6,1.2,1.4]};
const LMT={home:'home',xtl:'wash',jj:'wash',yian:'pharm',hilife:'cvs',seven:'cvs',seven2:'cvs',fami:'cvs',mjc:'food',yg:'food',lx:'food',megapx:'super',px:'super',mkt:'market',wg:'hosp',lib:'lib',study:'lib',ss:'mall',park:'park',bus:'bus',post:'post',gov:'gov',spx1:'pkg',spx2:'pkg',spx3:'pkg',spx4:'pkg',spx5:'pkg',gspot:'bins',gteam:'bins',work:'fab',workzn:'fab'};
P.forEach(p=>{const t=LMT[p.id];if(!t)return;let b=t==='park'||t==='bins'?null:BL.find(b=>!b.lm&&inPoly(p.x,p.y,b.a))||BL.filter(b=>!b.lm&&b.n&&Math.hypot(b.x-p.x,b.y-p.y)<40).sort((u,v)=>Math.hypot(u.x-p.x,u.y-p.y)-Math.hypot(v.x-p.x,v.y-p.y))[0];
  const ps=!b;if(ps){b={a:[0,0,0,-1,0],h:0,k:'res',br:'',n:'',pri:0,x:p.x,y:p.y,r:0,sx:0,sy:0,d:0,ps:1};BL.push(b)}
  const a=b.a,n=(a.length-5)/2,real=!ps&&(n!==4||b.r>13),rd=nearRoad(b.x,b.y,4)||[0,-1,1];let fx=rd[0]/(rd[2]||1),fy=rd[1]/(rd[2]||1),ha,hb,hh,ox=0,oy=0;
  if(real){let bi=0,bl=0;for(let i=0;i<n;i++){const j=(i+1)%n,l=Math.hypot(a[5+2*j]-a[5+2*i],a[6+2*j]-a[6+2*i]);if(l>bl){bl=l;bi=i}}const j=(bi+1)%n,ux=(a[5+2*j]-a[5+2*bi])/bl,uy=(a[6+2*j]-a[6+2*bi])/bl;let u0=1e9,u1=-1e9,v0=1e9,v1=-1e9;
    for(let i=0;i<n;i++){const x=a[5+2*i]-b.x,y=a[6+2*i]-b.y,u=x*ux+y*uy,v=-x*uy+y*ux;u0=Math.min(u0,u);u1=Math.max(u1,u);v0=Math.min(v0,v);v1=Math.max(v1,v)}
    const du=fx*ux+fy*uy,dv=-fx*uy+fy*ux,hu=(u1-u0)/2,hv=(v1-v0)/2;if(Math.abs(du)>Math.abs(dv)){const s=du>0?1:-1;fx=ux*s;fy=uy*s;ha=hv;hb=hu}else{const s=dv>0?1:-1;fx=-uy*s;fy=ux*s;ha=hu;hb=hv}hh=b.h;const cu=(u0+u1)/2,cv=(v0+v1)/2;ox=cu*ux-cv*uy;oy=cu*uy+cv*ux}
  else{[ha,hb,hh]=LMD[t];b.h=Math.max(hh,t==='home'?hh:0)||hh}
  b.r=Math.max(b.r,(Math.hypot(ha,hb)+6)*(real?1:3.2));p.lb=b;b.lm={t,p,real,m:{a:ha,b:hb,h:hh},f:{x:b.x+ox,y:b.y+oy,ux:fy,uy:-fx,fx,fy}}});
const LEX={home:3.2,wash:3.1,pharm:3.8,cvs:3.3,food:2.9,super:2.6,hosp:6,lib:3.5,mall:10,post:2.9,gov:9,pkg:2.9,fab:3.6};
const lmSc=o=>o.real?1:Math.max(1,Math.min(3.2,19/(o.m.a*S.z)));
/* 圖釘插在模型頂端 */
const lmTop=p=>{const o=p.lb&&p.lb.lm;return !o||S.tilt>.98||S.z<.55||o.t==='park'||o.t==='bins'?0:(o.m.h+(o.real&&(o.t==='super'||o.t==='fab')?6:LEX[o.t]||0))*lmSc(o)};
function drawLm(b,flat,kz){const o=b.lm;if(flat||S.z<.55){if(!b.ps)drawBld(b,flat,kz);return}LSC=lmSc(o);LZ=S.z*LSC;
  if(S.sel&&S.sel.id===o.p.id){cx.fillStyle='rgba(255,211,51,.38)';cx.strokeStyle='#f9ab00';cx.lineWidth=2;const r=(Math.hypot(o.m.a,o.m.b)+3)*LZ;cx.beginPath();cx.ellipse(b.sx,b.sy,r,r*S.tilt,0,0,7);cx.fill();cx.stroke()}
  if(o.real)drawBld(b,flat,kz);LF=o.f;LL=0;LKZ=kz*LSC;LS.length=0;LMF[o.t](o.m,b,o.p,o.real);
  LS.sort((u,v)=>u.l-v.l||v.d-u.d);for(const s of LS){s.fs.sort((u,v)=>v[0]-u[0]);for(const [,p,c] of s.fs){cx.beginPath();cx.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)cx.lineTo(p[i],p[i+1]);cx.closePath();cx.fillStyle=c;cx.fill()}s.dec&&s.dec()}}

