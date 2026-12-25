/* ---------- 安全與人本：避開國道、少走易肇事路段、步行優先走人行道 ---------- */
function sgrid(lines,st){const m=new Map();lines.forEach((a,li)=>{for(let i=st;i<a.length-2;i+=2){const x0=Math.min(a[i],a[i+2])-20,x1=Math.max(a[i],a[i+2])+20,y0=Math.min(a[i+1],a[i+3])-20,y1=Math.max(a[i+1],a[i+3])+20;
  for(let gx=Math.floor(x0/60);gx<=Math.floor(x1/60);gx++)for(let gy=Math.floor(y0/60);gy<=Math.floor(y1/60);gy++){const k=gx+','+gy;let b=m.get(k);if(!b)m.set(k,b=[]);b.push(a[i],a[i+1],a[i+2],a[i+3],li)}}});return m}
function nearSeg(m,x,y,r,ux,uy){const b=m.get(Math.floor(x/60)+','+Math.floor(y/60));if(!b)return -1;
  for(let i=0;i<b.length;i+=5){const ax=b[i],ay=b[i+1],dx=b[i+2]-ax,dy=b[i+3]-ay,l2=dx*dx+dy*dy||1,t=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/l2));
    if(Math.hypot(x-ax-dx*t,y-ay-dy*t)<=r&&(ux===undefined||Math.abs(ux*dx+uy*dy)/Math.sqrt(l2)>.8))return b[i+4]}
  return -1}
