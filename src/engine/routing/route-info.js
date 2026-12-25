/* 沿著禁區路段走才算：距離 6 公尺內、方向夾角約 13 度內；自強路只是從旁邊經過或橫越，不算 */
function banAt(x,y,ux,uy){for(let b=0;b<BAN.length;b++){const a=BAN[b].g;for(let i=0;i<a.length-2;i+=2){const dx=a[i+2]-a[i],dy=a[i+3]-a[i+1],l2=dx*dx+dy*dy||1,t=Math.max(0,Math.min(1,((x-a[i])*dx+(y-a[i+1])*dy)/l2));
  if(Math.hypot(x-a[i]-dx*t,y-a[i+1]-dy*t)<=6&&Math.abs(ux*dx+uy*dy)/Math.sqrt(l2)>.975)return b}}return -1}
const banned=(inf,mode)=>mode!=='foot'&&inf.ban>=BANM;
const GHOT=sgrid(X.hot,2),GMW=sgrid(X.mw,0),GPED=sgrid(X.sw.concat(X.pd,X.pm),0),NEGL=NEG.filter(n=>n.g),GNEG=sgrid(NEGL.map(n=>n.g),0);
function routeInfo(g){let hot=0,mw=0,ped=0,tot=0,ban=0;const sl={},nl=[],bl=[];
  for(let i=0;i<g.length-2;i+=2){const dx=g[i+2]-g[i],dy=g[i+3]-g[i+1],l=Math.hypot(dx,dy);if(!l)continue;const n=Math.max(1,Math.round(l/10)),ux=dx/l,uy=dy/l,w=l/n;
    for(let k=0;k<n;k++){const t=(k+.5)/n,x=g[i]+dx*t,y=g[i+1]+dy*t;tot+=w;if(nearSeg(GHOT,x,y,9)>=0)hot+=w;if(nearSeg(GMW,x,y,6,ux,uy)>=0)mw+=w;if(nearSeg(GPED,x,y,14)>=0)ped+=w;
      const s=nearSeg(GNEG,x,y,10,ux,uy);if(s>=0){const e=sl[s]||(sl[s]={l:0,k:i,at:tot});e.l+=w}
      const bb=banAt(x,y,ux,uy);if(bb>=0){ban+=w;if(!bl.some(e=>e.i===bb))bl.push({i:bb,at:tot-w,x,y})}}}
  NEG.forEach((n,ni)=>{if(n.x==null||n.g)return;let d=1e9,bk=0,acc=0,at=0;
    for(let i=0;i<g.length-2;i+=2){const dx=g[i+2]-g[i],dy=g[i+3]-g[i+1],l2=dx*dx+dy*dy;if(!l2)continue;const t=Math.max(0,Math.min(1,((n.x-g[i])*dx+(n.y-g[i+1])*dy)/l2)),e=Math.hypot(n.x-g[i]-dx*t,n.y-g[i+1]-dy*t),l=Math.sqrt(l2);if(e<d){d=e;bk=i;at=acc+l*t}acc+=l}
    if(d<=22)nl.push({i:ni,k:bk,at})});
  for(const s in sl)if(sl[s].l>=40)nl.push({i:NEG.indexOf(NEGL[s]),k:sl[s].k,at:sl[s].at});
  nl.sort((a,b)=>a.at-b.at);
  return {tot,hot,mw,ped,nl,ban,bl,neg:nl.reduce((a,h)=>a+NEG[h.i].w,0)}}
/* 少左轉：左轉與迴轉都算；每少一次，願意多花的秒數 */
const LTK={foot:20,bike:45,moto:60},LTM=['left','sharp left','uturn'],LTT=['turn','end of road','continue','new name'];
const lts=st=>(st||[]).reduce((a,s)=>{const m=s.maneuver||{};return a+(LTT.includes(m.type)&&LTM.includes(m.modifier)?1:0)},0);
/* 左轉的替代走法：在左轉路口直走過去，或先右轉，請路網從那裡繞回來 */
