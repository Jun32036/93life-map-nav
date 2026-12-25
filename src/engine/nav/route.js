function setRoute(g,steps,dur){const cum=[0];for(let i=2;i<g.length;i+=2)cum.push(cum[cum.length-1]+Math.hypot(g[i]-g[i-2],g[i+1]-g[i-1]));
  if(NAV.mode==='foot')dur=cum[cum.length-1]/wkV()*60;
  const dist=cum[cum.length-1],tot=steps.reduce((a,s)=>a+s.len,0)||1;let acc=0;steps.forEach(s=>{s.at=acc/tot*dist;acc+=s.len});steps[steps.length-1].at=dist;
  Object.assign(NAV,{g,cum,dist,dur,steps,prog:0,seg:0,px:g[0],py:g[1],si:1,said:{},off:0,arr:false,hd:null});
  steps.forEach((s,i)=>{if(i===0||s.type==='arrive'){s.lm=null;return}const p=pointAt(s.at),q=pointAt(Math.max(0,s.at-14)),l=Math.hypot(p[0]-q[0],p[1]-q[1])||1;s.lm=lmAt(p[0],p[1],(p[0]-q[0])/l,(p[1]-q[1])/l)});
  NAV.inf=routeInfo(g);NAV.mwy=NAV.inf.mw>=80;NAV.ban=banned(NAV.inf,NAV.mode);NAV.hzc=null;const hz=[];
  X.hs.forEach(h=>{const sn=snap(h[0],h[1]);if(sn.d<=22)hz.push({at:sn.s,x:h[0],y:h[1],c:h[2],n:h[3]})});
  NAV.inf.nl.forEach(h=>{const n=NEG[h.i],e=hz.find(z=>Math.hypot(z.x-n.x,z.y-n.y)<45);if(e)e.neg=n;else hz.push({at:h.at,x:n.x,y:n.y,c:0,n:n.n,neg:n})});
  if(NAV.ban)NAV.inf.bl.forEach(e=>hz.push({at:e.at,x:e.x,y:e.y,c:0,n:BAN[e.i].n,ban:1}));
  hz.sort((a,b)=>a.at-b.at);NAV.hz=hz.filter((h,i)=>h.ban||!i||h.at-hz[i-1].at>35)}
const HZD={foot:45,bike:90,moto:160};
const safeTags=(inf,mode)=>`<span class="tg ${inf.hot>15?'r':'g'}">${inf.hot>15?'易肇事路段 '+navD(inf.hot):'沒有易肇事路段'}</span>`+`<span class="tg ${inf.neg?'r':'g'}">${inf.neg?'問題路口 '+inf.nl.length+' 處':'沒有問題路口'}</span>`+(mode==='foot'?`<span class="tg g">有人行道 ${Math.round(inf.ped/(inf.tot||1)*100)}%</span>`:'')+(inf.mw<80?'<span class="tg g">不走高速公路</span>':'')+(banned(inf,mode)?`<span class="tg r">進市場禁區 ${navD(inf.ban)}</span>`:'');
function snap(x,y){const g=NAV.g;let b={d:1e12,s:0,i:0,px:g[0],py:g[1]};
  for(let i=0;i<g.length/2-1;i++){const ax=g[2*i],ay=g[2*i+1],dx=g[2*i+2]-ax,dy=g[2*i+3]-ay,l2=dx*dx+dy*dy||1,t=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/l2)),qx=ax+dx*t,qy=ay+dy*t,d=Math.hypot(x-qx,y-qy);
    if(d<b.d-.01)b={d,s:NAV.cum[i]+Math.sqrt(l2)*t,i,px:qx,py:qy}}
  return b}
function pointAt(s){const g=NAV.g,c=NAV.cum;let i=0;while(i<c.length-2&&c[i+1]<s)i++;const l=c[i+1]-c[i]||1,t=Math.max(0,Math.min(1,(s-c[i])/l));return [g[2*i]+(g[2*i+2]-g[2*i])*t,g[2*i+1]+(g[2*i+3]-g[2*i+1])*t]}
const mePos=()=>NAV.sim?{x:NAV.px,y:NAV.py,acc:0,hd:NAV.hd}:GPS.on?{x:GPS.x,y:GPS.y,acc:GPS.acc,hd:NAV.on&&NAV.hd!=null?NAV.hd:GPS.hd}:null;
function navLine(){const g=NAV.g,rw=RWID();cx.strokeStyle='#1558d6';cx.lineWidth=rw;cx.beginPath();poly(g,0);cx.stroke();cx.strokeStyle='#4285f4';cx.lineWidth=rw*.6;cx.beginPath();poly(g,0);cx.stroke();
  chev(g,NAV.prog>1?NAV.prog:0,rw*.6);
  if(NAV.prog>1){cx.strokeStyle=isDark()?'#5f6368':'#9aa0a6';cx.lineWidth=rw*.6;cx.beginPath();for(let i=0;i<=NAV.seg;i++){const p=proj(g[2*i],g[2*i+1],0);i?cx.lineTo(p[0],p[1]):cx.moveTo(p[0],p[1])}const q=proj(NAV.px,NAV.py,0);cx.lineTo(q[0],q[1]);cx.stroke()}
  navWorld()}
function drawMe(){const m=mePos();if(!m)return;const p=proj(m.x,m.y,0);
  if(m.acc>8){const r=m.acc*S.z;cx.fillStyle='rgba(66,133,244,.16)';cx.beginPath();cx.ellipse(p[0],p[1],r,r*S.tilt,0,0,7);cx.fill()}
  if(m.hd!=null&&!isNaN(m.hd)){const a=(90-m.hd)*Math.PI/180,t=proj(m.x+Math.cos(a)*30/S.z,m.y+Math.sin(a)*30/S.z,0),l=Math.hypot(t[0]-p[0],t[1]-p[1])||1,ux=(t[0]-p[0])/l,uy=(t[1]-p[1])/l;
    cx.fillStyle='#4285f4';cx.beginPath();cx.moveTo(p[0]+ux*24,p[1]+uy*24);cx.lineTo(p[0]-uy*9+ux*6,p[1]+ux*9+uy*6);cx.lineTo(p[0]+uy*9+ux*6,p[1]-ux*9+uy*6);cx.closePath();cx.fill()}
  cx.fillStyle='rgba(0,0,0,.25)';cx.beginPath();cx.arc(p[0],p[1]+1.5,11,0,7);cx.fill();
  cx.fillStyle='#fff';cx.beginPath();cx.arc(p[0],p[1],10.5,0,7);cx.fill();cx.fillStyle='#4285f4';cx.beginPath();cx.arc(p[0],p[1],7.5,0,7);cx.fill();
  if(S.tilt<=.98){const x=p[0],y=p[1],bd=()=>{cx.beginPath();cx.moveTo(x-6,y+3);cx.quadraticCurveTo(x-6.5,y-11,x,y-12);cx.quadraticCurveTo(x+6.5,y-11,x+6,y+3);cx.closePath()};
    cx.lineWidth=3;cx.strokeStyle='#fff';bd();cx.stroke();cx.beginPath();cx.arc(x,y-18,5.5,0,7);cx.stroke();cx.fillStyle='#4285f4';bd();cx.fill();cx.beginPath();cx.arc(x,y-18,5.5,0,7);cx.fill()}}
