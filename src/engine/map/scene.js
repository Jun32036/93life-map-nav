/* ---------- 畫面質感：地面陰影、公園的樹、車道線、天色 ---------- */
BL.forEach(b=>{const a=b.a,n=(a.length-5)/2;let ar=0;for(let i=0;i<n;i++){const j=(i+1)%n;ar+=a[5+2*i]*a[6+2*j]-a[5+2*j]*a[6+2*i]}b.w=ar>=0?1:-1});
const TREES=[];{let sd=93;const rnd=()=>(sd=(sd*1103515245+12345)&0x7fffffff)/0x7fffffff;
  /* 綠地在資料裡只有位置，每一處種三棵；離馬路中線 9 公尺內的不種 */
  for(const a of G.g){const an=rnd()*6.28;for(let k=0;k<3;k++){const x=a[0]+Math.cos(an+k*2.1)*(3+rnd()*3.5),y=a[1]+Math.sin(an+k*2.1)*(3+rnd()*3.5),h=2.1+rnd()*1.6,r=nearRoad(x,y,4);if(!r||r[2]>9)TREES.push(x,y,h)}}}
/* 天色：天黑前一小時畫面慢慢轉暖，天黑後略暗；回傳 [霧的顏色, 疊色, 疊色濃度, 疊色方式] */
function sky(pal){let du=999,da=999;try{const n=Date.now();du=(SUN.dusk-n)/6e4;da=(n-SUN.dawn)/6e4}catch(e){}
  if(du<0||da<0)return ['rgba(52,64,104,','#1c2b52',.12,'source-over'];
  if(du<70){const k=1-du/70;return [`rgba(${Math.round(246+9*k)},${Math.round(246-46*k)},${Math.round(245-95*k)},`,'#ffd3a6',.4*k,'multiply']}
  if(da<40){const k=1-da/40;return [`rgba(${Math.round(246+6*k)},${Math.round(246-26*k)},${Math.round(245-25*k)},`,'#ffd9d2',.35*k,'multiply']}
  return [pal.fog,'',0,'']}
function resize(){DPR=Math.min(2,devicePixelRatio||1);W=mapw.clientWidth;Hh=mapw.clientHeight;cv.width=W*DPR;cv.height=Hh*DPR;if(!wide.matches)sheet.style.height=sheetPx(SH)+'px';syncPad(false)}
function proj(x,y,z){const dx=x-S.x,dy=y-S.y,c=Math.cos(S.rot),s=Math.sin(S.rot),rx=dx*c-dy*s,ry=dx*s+dy*c;return [W/2+rx*S.z,CY-ry*S.z*S.tilt-(z||0)*S.z*Math.sqrt(1-S.tilt*S.tilt)*.95,ry]}
function unproj(sx,sy){const rx=(sx-W/2)/S.z,ry=-(sy-CY)/(S.z*S.tilt),c=Math.cos(-S.rot),s=Math.sin(-S.rot);return [rx*c-ry*s+S.x,rx*s+ry*c+S.y]}
function poly(a,st,close){for(let i=st;i<a.length;i+=2){const p=proj(a[i],a[i+1],0);i===st?cx.moveTo(p[0],p[1]):cx.lineTo(p[0],p[1])}if(close)cx.closePath()}
let raf=0;const draw=()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;render()})};

function pin(x,y,r,col,icon,a,k,ring){
  const cy0=y-r*1.6,an=.7,sx=Math.sin(an)*r,sy=Math.cos(an)*r;
  cx.fillStyle='rgba(0,0,0,.22)';cx.beginPath();cx.ellipse(x,y,r*.55,r*.22,0,0,7);cx.fill();
  cx.globalAlpha=a;
  cx.beginPath();cx.moveTo(x,y);cx.lineTo(x-sx,cy0+sy);cx.arc(x,cy0,r,Math.PI/2+an,Math.PI/2-an+Math.PI*2);cx.closePath();
  cx.save();cx.shadowColor='rgba(0,0,0,.28)';cx.shadowBlur=5*DPR;cx.shadowOffsetY=1.5*DPR;cx.fillStyle=k===2?'#1c1c1e':k===1?'#ffd333':ring;cx.fill();cx.restore();
  if(k){cx.lineWidth=k===1?2:1.25;cx.strokeStyle=k===2?'#fff':'#1c1c1e';cx.stroke()}
  else{cx.fillStyle='#fff';cx.beginPath();cx.arc(x,cy0,r*.78,0,7);cx.fill()}
  const s=r*(k?1.25:1.12);cx.save();cx.translate(x-s/2,cy0-s/2);cx.scale(s/24,s/24);cx.fillStyle=k===2?'#ffd333':col;cx.fill(p2(icon));cx.restore();
  cx.globalAlpha=1;return cy0;
}
function drawBld(b,flat,kz,mute){
  const a=b.a,c=BK[mute?'res':b.k],n=(a.length-5)/2,dy=flat?0:b.h*kz,wall=dy>=2.5,brc=mute?null:BRC[b.br],q=[];let ar=0;
  for(let i=0;i<n;i++)q.push(proj(a[5+2*i],a[6+2*i],0));
  for(let i=0;i<n;i++){const p=q[i],r=q[(i+1)%n];ar+=p[0]*r[1]-r[0]*p[1]}
  const sg=ar>0?1:-1,fuel=!mute&&b.k==='fuel',y0=fuel?dy*.78:0;
  if(wall){
    if(fuel){cx.strokeStyle='#8d949b';cx.lineWidth=Math.max(1,.45*S.z);cx.beginPath();q.forEach(p=>{cx.moveTo(p[0],p[1]);cx.lineTo(p[0],p[1]-dy)});cx.stroke()}
    const fr=[];for(let i=0;i<n;i++){const p=q[i],r=q[(i+1)%n];if((r[0]-p[0])*sg<0)fr.push([p[1]+r[1],p,r])}
    fr.sort((u,v)=>u[0]-v[0]);
    for(const [,p,r] of fr){const lit=(r[1]-p[1])*sg>0?1:2;
      cx.beginPath();cx.moveTo(p[0],p[1]-y0);cx.lineTo(r[0],r[1]-y0);cx.lineTo(r[0],r[1]-dy);cx.lineTo(p[0],p[1]-dy);cx.closePath();
      cx.fillStyle=brc?(lit===1?'#f6f6f6':'#e2e2e2'):c[lit];cx.fill();
      if(brc&&dy>=5){const t0=fuel?y0:dy*.58,sh=(dy-t0)/brc.length;brc.forEach((col,j)=>{const ya=t0+sh*j,yb=ya+sh;cx.beginPath();cx.moveTo(p[0],p[1]-ya);cx.lineTo(r[0],r[1]-ya);cx.lineTo(r[0],r[1]-yb);cx.lineTo(p[0],p[1]-yb);cx.closePath();cx.fillStyle=col;cx.fill()})}
      else if(WIN[b.k]&&S.z>=1.1&&dy>=14){const fh=3.3*.9*kz;cx.strokeStyle='rgba(255,255,255,.55)';cx.lineWidth=1;cx.beginPath();for(let f=fh;f<dy-2;f+=fh){cx.moveTo(p[0],p[1]-f);cx.lineTo(r[0],r[1]-f)}cx.stroke()}}
  }
  cx.beginPath();q.forEach((p,i)=>i?cx.lineTo(p[0],p[1]-dy):cx.moveTo(p[0],p[1]-dy));cx.closePath();cx.fillStyle=c[0];cx.fill();
  if(S.z>=.7){cx.strokeStyle='rgba(60,64,67,.18)';cx.lineWidth=1;cx.stroke()}
  if(mute);else if(b.k==='temple'&&wall){const ax=b.sx,ay=b.sy-dy-Math.min(b.r*.55,7)*kz,es=[];
    for(let i=0;i<n;i++){const p=q[i],r=q[(i+1)%n];es.push([p[1]+r[1],p,r])}es.sort((u,v)=>u[0]-v[0]);
    for(const [,p,r] of es){cx.beginPath();cx.moveTo(p[0],p[1]-dy);cx.lineTo(r[0],r[1]-dy);cx.lineTo(ax,ay);cx.closePath();cx.fillStyle=(r[0]-p[0])*sg>=0?'#d98a1e':(r[1]-p[1])*sg>0?'#f6b64e':'#e79a2c';cx.fill()}}
  else if(b.k==='med'&&b.pri){const t=Math.min(b.r*.4,7)*S.z;if(t>=3.5){const x=b.sx,y=b.sy-dy,v=flat?1:S.tilt+.2;cx.fillStyle='#d93025';cx.fillRect(x-t,y-t*.3*v,t*2,t*.6*v);cx.fillRect(x-t*.3,y-t*v,t*.6,t*2*v)}}
}
