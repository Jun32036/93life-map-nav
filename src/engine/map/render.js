function signs(vis,occ,free,FT,kz,pinN){
  if(S.z<.8)return;const c=[],keep=navKeep();
  for(const b of vis){if(b.k==='bank')continue;if(keep&&b.n){if(!keep(b))continue}else if(b.n?b.pri<(S.z>=1.2?1:2):(S.z<1.6||!UNB[b.k]))continue;if(b.pri>=3&&pinN.has(b.n))continue;if(b.sx<-20||b.sx>W+20||b.sy<topPad||b.sy>Hh+40)continue;c.push(b)}
  c.sort((u,v)=>v.pri-u.pri||(v.k==='cvs')-(u.k==='cvs')||Math.hypot(u.sx-W/2,u.sy-CY)-Math.hypot(v.sx-W/2,v.sy-CY));
  const big=S.z>=1.5,r=big?9:7.5;cx.textBaseline='middle';cx.textAlign='left';let k=0;
  for(const b of c){if(k>=70)break;const x=b.sx,yr=b.sy-b.h*kz,y=yr-r-5,col=BC[b.k];
    cx.font=(b.pri>=2?'700 ':'500 ')+(big?'12px ':'11px ')+FT;
    let bx=[x-r-3,y-r-3,x+r+9+(b.n?cx.measureText(b.n).width:0),y+r+3],txt=!!b.n;
    if(!txt||!free(bx)){bx=[x-r-1,y-r-1,x+r+1,y+r+1];txt=false;if(!free(bx))continue}
    occ.push(bx);k++;
    cx.strokeStyle=col;cx.lineWidth=1.5;cx.beginPath();cx.moveTo(x,yr);cx.lineTo(x,y);cx.stroke();
    if(txt)plate(bx[0],bx[1],bx[2],bx[3],TAC?'#191a14':'#fff',col,TAC?3:r+3);else{cx.fillStyle='#fff';cx.beginPath();cx.arc(x,y,r+1.2,0,7);cx.fill()}
    cx.fillStyle=col;cx.beginPath();cx.arc(x,y,r,0,7);cx.fill();
    const t=r*1.35;cx.save();cx.translate(x-t/2,y-t/2);cx.scale(t/24,t/24);cx.fillStyle='#fff';cx.fill(p2(BI[b.k]));cx.restore();
    if(txt){cx.fillStyle=TAC?TB:col;cx.fillText(b.n,x+r+4,y+.5)}
    bhits.push([bx[0],bx[1],bx[2],bx[3],b])}
}
function render(){
  const dk=isDark(),pal=TAC?PALS.t:dk?PALS.d:PALS.l;
  CY=topPad+(Hh-topPad-botPad)*.55;
  cx.setTransform(DPR,0,0,DPR,0,0);cx.lineJoin=cx.lineCap='round';
  cx.fillStyle=pal.land;cx.fillRect(0,0,W,Hh);
  cx.fillStyle=pal.water;G.w.forEach(a=>{cx.beginPath();poly(a,0,true);cx.fill()});
  cx.strokeStyle=pal.water;cx.lineWidth=Math.max(1.5,5*S.z);cx.beginPath();G.wl.forEach(a=>poly(a,0));cx.stroke();
  cx.fillStyle=pal.park;G.g.forEach(a=>{cx.beginPath();poly(a,0,true);cx.fill()});
  const zr=Math.max(.4,Math.min(2.4,S.z));
  for(const pass of[0,1])for(const cl of[5,4,3,2,1,0]){
    if((cl===5&&S.z<.45)||(cl===4&&S.z<.2))continue;
    cx.strokeStyle=pass?pal.road[cl]:pal.cas[cl];cx.lineWidth=RW[cl]*zr+(pass?0:2);
    cx.beginPath();ROADS[cl].forEach(a=>poly(a,1));cx.stroke();
  }
  /* 人本道路、行人徒步區、推薦走的路口、人行道、行穿線 */
  cx.strokeStyle='#dff3e4';cx.lineWidth=RW[5]*zr;cx.beginPath();X.pd.forEach(a=>poly(a,0));cx.stroke();
  cx.strokeStyle='#cfeeda';cx.lineWidth=RW[3]*zr;cx.beginPath();X.pm.forEach(a=>poly(a,0));cx.stroke();
  const gA=()=>{rhits=[];if(S.z>=.12){const R=Math.max(7,15*S.z);cx.fillStyle=TAC?'rgba(255,214,90,.2)':'rgba(255,236,140,.88)';cx.strokeStyle='#e6c229';cx.lineWidth=TAC?1.5:1;REC.forEach(r=>{const p=proj(r[0],r[1],0);if(p[0]<-R||p[0]>W+R||p[1]<-R||p[1]>Hh+R)return;cx.beginPath();cx.ellipse(p[0],p[1],R,R*S.tilt,0,0,7);cx.fill();cx.stroke();rhits.push([p[0],p[1],R,r])})}};if(!TAC)gA();
  if(S.z>=1){cx.strokeStyle='#8fcfa2';cx.lineWidth=Math.max(1.2,1.3*zr);cx.beginPath();X.sw.forEach(a=>poly(a,0));cx.stroke()}
  if(S.z>=1.5){cx.lineCap='butt';cx.strokeStyle='#fff';cx.lineWidth=Math.max(3,3.2*S.z);cx.setLineDash([Math.max(1.2,.55*S.z),Math.max(1.6,.8*S.z)]);cx.beginPath();X.cx.forEach(a=>poly(a,0));cx.stroke();cx.setLineDash([]);cx.lineCap='round'}
  cx.strokeStyle=pal.rail;cx.lineWidth=3;cx.beginPath();G.rl.forEach(a=>poly(a,0));cx.stroke();
  cx.strokeStyle=pal.land;cx.lineWidth=1.5;cx.setLineDash([7,7]);cx.beginPath();G.rl.forEach(a=>poly(a,0));cx.stroke();cx.setLineDash([]);
  const gB=()=>{if(WLK.ring&&!MIS&&!NAV.g&&!NAV.loading&&!S.route&&!CMP()){const p=proj(0,0,0),ring=(v,dash)=>{const r=v*WMIN/DETOUR*S.z;cx.beginPath();cx.ellipse(p[0],p[1],r,r*S.tilt,0,0,7);if(!dash){cx.fillStyle='rgba(255,211,51,.07)';cx.fill()}cx.strokeStyle='#d9480f';cx.lineWidth=dash?1.5:2.5;cx.setLineDash(dash?[7,7]:[]);cx.globalAlpha=dash?.75:1;cx.stroke();cx.setLineDash([]);cx.globalAlpha=1;return r*S.tilt};
    WKL=[[ring(wkV()),`走路 ${WMIN} 分｜${Math.round(wkV()*WMIN)} m`,p[0],p[1]]];const v2=wkV2();if(v2)WKL.push([ring(v2,1),`邁開步伐 ${WMIN} 分`,p[0],p[1]])}else WKL=[];
  if(NAV.g)navLine();else if(S.route){const g=S.route[S.rmode].g,bk=S.rmode==='bike';
    cx.strokeStyle=bk?'#188038':'#1558d6';cx.lineWidth=9;cx.beginPath();poly(g,0);cx.stroke();
    cx.strokeStyle=bk?'#34a853':'#4285f4';cx.lineWidth=5.5;cx.beginPath();poly(g,0);cx.stroke();chev(g,0,5.5);
  }else if(CMP()){const o=RT('gj52',S.cmp)[S.rmode].g,n=RT('home',S.cmp)[S.rmode].g,g5=byId('gj52');
    [[g5.x,g5.y,'#e37400'],[0,0,'#1a73e8']].forEach(([x,y,c])=>{const p=proj(x,y,0);cx.beginPath();cx.ellipse(p[0],p[1],500*S.z,500*S.z*S.tilt,0,0,7);cx.globalAlpha=.07;cx.fillStyle=c;cx.fill();cx.globalAlpha=.75;cx.strokeStyle=c;cx.lineWidth=1.5;cx.setLineDash([6,6]);cx.stroke();cx.setLineDash([]);cx.globalAlpha=1});
    [[o,'#b06000','#f29900'],[n,'#1558d6','#4285f4']].forEach(([g,a,b])=>{cx.strokeStyle=a;cx.lineWidth=9;cx.beginPath();poly(g,0);cx.stroke();cx.strokeStyle=b;cx.lineWidth=5.5;cx.beginPath();poly(g,0);cx.stroke()});
  }else if(S.sel&&S.sel.id!=='home'){
    const pw=PR['home>'+S.sel.id];cx.strokeStyle='#4285f4';cx.lineWidth=5;cx.setLineDash([.1,11]);cx.beginPath();if(pw&&pw.foot)poly(pw.foot.g,0);else{const a=proj(0,0,0),b=proj(S.sel.x,S.sel.y,0);cx.moveTo(a[0],a[1]);cx.lineTo(b[0],b[1])}cx.stroke();cx.setLineDash([]);
  }};if(!TAC)gB();
  /* 車道線 */
  if(S.z>=1.25){cx.lineCap='butt';cx.strokeStyle='rgba(255,255,255,.75)';cx.lineWidth=Math.max(1,.45*S.z);cx.setLineDash([4*S.z,6*S.z]);cx.beginPath();for(const cl of[0,1,2])ROADS[cl].forEach(a=>poly(a,1));cx.stroke();cx.setLineDash([]);cx.lineCap='round'}
  /* 騎車禁區的路面 */
  const gC=()=>{if(S.z>=.3)BAN.forEach(b=>{const pl=()=>{cx.beginPath();for(let i=0;i<b.g.length;i+=2){const q=proj(b.g[i],b.g[i+1],0);i?cx.lineTo(q[0],q[1]):cx.moveTo(q[0],q[1])}};
    cx.strokeStyle='rgba(217,48,37,.3)';cx.lineWidth=Math.max(8,13*S.z);pl();cx.stroke();cx.strokeStyle='#d93025';cx.lineWidth=2.5;cx.setLineDash([6,6]);pl();cx.stroke();cx.setLineDash([])});};if(!TAC)gC();
  if(TAC){cx.save();cx.globalCompositeOperation='difference';cx.fillStyle='#fff';cx.fillRect(0,0,W,Hh);cx.globalCompositeOperation='color';cx.fillStyle='#8f8a5c';cx.fillRect(0,0,W,Hh);cx.globalCompositeOperation='lighten';cx.fillStyle='#3f4233';cx.fillRect(0,0,W,Hh);cx.restore();tacGrid()}
  /* 建築 */
  const flat=S.tilt>.98,kz=S.z*Math.sqrt(1-S.tilt*S.tilt)*.95,vis=[];
  /* 公園的樹：先畫影子，再畫兩層樹冠 */
  if(S.z>=.8){const r0=S.z,vt=[];for(let i=0;i<TREES.length;i+=3){const q=proj(TREES[i],TREES[i+1],flat?0:TREES[i+2]*1.6);if(q[0]<-12||q[0]>W+12||q[1]<-12||q[1]>Hh+12)continue;vt.push(q[0],q[1],TREES[i+2]*r0,flat?0:TREES[i+2]*1.6*kz)}
    if(!flat){cx.fillStyle='rgba(38,50,72,.14)';cx.beginPath();for(let i=0;i<vt.length;i+=4){cx.moveTo(vt[i]-vt[i+3]*.45+vt[i+2],vt[i+1]+vt[i+3]);cx.ellipse(vt[i]-vt[i+3]*.45,vt[i+1]+vt[i+3],vt[i+2],vt[i+2]*S.tilt,0,0,7)}cx.fill()}
    cx.fillStyle='#7cc48a';cx.beginPath();for(let i=0;i<vt.length;i+=4){cx.moveTo(vt[i]+vt[i+2],vt[i+1]);cx.arc(vt[i],vt[i+1],vt[i+2],0,7)}cx.fill();
    cx.fillStyle='#a5dbae';cx.beginPath();for(let i=0;i<vt.length;i+=4){const r=vt[i+2]*.55,x=vt[i]-r*.45,y=vt[i+1]-r*.4;cx.moveTo(x+r,y);cx.arc(x,y,r,0,7)}cx.fill()}
  for(const b of BL){const p=proj(b.x,b.y,0),m=b.r*S.z+10;if(p[0]<-m||p[0]>W+m||p[1]<-m||p[1]>Hh+m+b.h*kz)continue;b.sx=p[0];b.sy=p[1];b.d=p[2];vis.push(b)}
  const fk=focKeep();
  /* 地面陰影：光從畫面右邊來，影子落在左下；所有影子併成一條路徑只塗一次，重疊的地方不會加深 */
  if(!flat&&S.z>=.45){const ox=-.5*kz,oy=.2*kz;cx.beginPath();
    for(const b of vis){const o=b.lm;let q,h;
      if(o&&!o.real&&S.z>=.55&&!(fk&&!fk(b))){if(o.t==='park'||o.t==='bins')continue;const sc=lmSc(o),f=o.f,a=o.m.a*sc,d=o.m.b*sc;h=o.m.h*sc;q=[[-a,-d],[a,-d],[a,d],[-a,d]].map(([u,w])=>proj(f.x+u*f.ux+w*f.fx,f.y+u*f.uy+w*f.fy,0))}
      else{if(b.ps)continue;h=b.h;if(h<2.5)continue;const a=b.a,n=(a.length-5)/2;q=[];for(let i=0;i<n;i++){const k=b.w>0?i:n-1-i;q.push(proj(a[5+2*k],a[6+2*k],0))}}
      const len=Math.hypot(ox,oy)*h,st=Math.min(5,Math.max(1,Math.ceil(len/6)));
      for(let k=1;k<=st;k++){const tx=ox*h*k/st,ty=oy*h*k/st;q.forEach((p,i)=>i?cx.lineTo(p[0]+tx,p[1]+ty):cx.moveTo(p[0]+tx,p[1]+ty));cx.closePath()}}
    cx.fillStyle='rgba(38,50,72,.13)';cx.fill('nonzero')}
  vis.sort((u,v)=>v.d-u.d);for(const b of vis){if(fk&&!fk(b)){if(!b.ps)drawBld(b,flat,kz,1)}else b.lm?drawLm(b,flat,kz):drawBld(b,flat,kz)}
  if(TAC){cx.save();cx.globalCompositeOperation='color';cx.globalAlpha=.55;cx.fillStyle='#8f8a5c';cx.fillRect(0,0,W,Hh);cx.globalAlpha=1;cx.globalCompositeOperation='multiply';cx.fillStyle='#74725a';cx.fillRect(0,0,W,Hh);cx.restore();gA();gB();gC()}
  const sk=TAC?['rgba(18,19,14,','#000',0,'source-over']:sky(pal);if(sk[2]){cx.save();cx.globalAlpha=sk[2];cx.globalCompositeOperation=sk[3];cx.fillStyle=sk[1];cx.fillRect(0,0,W,Hh);cx.restore()}
  if(!flat){const fh=Hh*(sk[2]?.3:.22),gr=cx.createLinearGradient(0,0,0,fh);gr.addColorStop(0,sk[0]+'.92)');gr.addColorStop(.45,sk[0]+'.45)');gr.addColorStop(1,sk[0]+'0)');cx.fillStyle=gr;cx.fillRect(0,0,W,fh)}
  /* 路名 */
  const FT='"Google Sans Flex","Noto Sans TC",Roboto,sans-serif';
  cx.font='500 12px '+FT;cx.textAlign='center';cx.textBaseline='middle';
  const occ=[],free=b=>!occ.some(o=>!(b[2]<o[0]||b[0]>o[2]||b[3]<o[1]||b[1]>o[3]));
  WKL.forEach((k,i)=>{const [ry,t,x,y0]=k;cx.font=(i?'500 12px ':'700 13px ')+FT;const y=y0-ry,w=cx.measureText(t).width/2+8;k[4]=y<topPad+4||y>Hh-botPad?0:w;if(k[4])occ.push([x-w,y-10,x+w,y+10])});
  cx.font='500 13px '+FT;
  G.l.forEach(([t,x,y,cl],i)=>{const hp=t==='中央路';if(hp&&S.z>=.7)t='中央路・人本道路';if((cl>3&&S.z<.9)||(cl>2&&S.z<.4))return;const p=proj(x,y,0);if(p[0]<0||p[0]>W||p[1]<topPad-30||p[1]>Hh)return;
    const d=LDIR[i];let an=0;if(d){const q=proj(x+d[0]*20,y+d[1]*20,0);an=Math.atan2(q[1]-p[1],q[0]-p[0]);if(an>Math.PI/2)an-=Math.PI;else if(an<-Math.PI/2)an+=Math.PI}
    const hw=cx.measureText(t).width/2+4,ca=Math.abs(Math.cos(an)),sa=Math.abs(Math.sin(an)),ex=(hw*ca+9*sa)*.9,ey=(hw*sa+9*ca)*.9,b=[p[0]-ex,p[1]-ey,p[0]+ex,p[1]+ey];if(!free(b))return;occ.push(b);
    cx.save();cx.translate(p[0],p[1]);cx.rotate(an);cx.lineWidth=3.5;cx.strokeStyle=pal.halo;cx.strokeText(t,0,0);cx.fillStyle=hp?(TAC?'#8fd19e':'#146c2e'):pal.txt;cx.fillText(t,0,0);cx.restore()});
  if(S.z>=1.3)for(const [x,y] of SIG){const p=proj(x,y,0);if(p[0]<-10||p[0]>W+10||p[1]<topPad-10||p[1]>Hh+10)continue;const k=Math.min(1.25,S.z/1.6),w=7*k,h=17*k,X=p[0]-w/2,Y=p[1]-h/2;
    cx.fillStyle='#fff';cx.strokeStyle='#9aa3ad';cx.lineWidth=1;cx.beginPath();cx.roundRect(X,Y,w,h,w/2);cx.fill();cx.stroke();
    ['#e53935','#f9a825','#43a047'].forEach((c,j)=>{cx.fillStyle=c;cx.beginPath();cx.arc(p[0],Y+h*(.2+.3*j),1.9*k,0,7);cx.fill()})}
  /* 圖釘 */
  hits=[];bhits=[];const labs=[],rp=S.route?[RMAP[S.route.a],RMAP[S.route.b]]:CMP()?['gj52',RMAP[S.cmp]]:[];
  const sc=Math.min(1.15,Math.max(.8,S.z*1.1));
  P.filter(p=>NAV.g?(p.id==='home'||p===NAV.dest):MIS?(p.id==='home'||p===MIS.p):p.id==='home'||rp.includes(p.id)||(!S.route&&!CMP()&&((S.sel&&S.sel.id===p.id)||match(p)))).map(p=>[proj(p.x,p.y,lmTop(p)),p]).sort((u,v)=>v[0][2]-u[0][2]).forEach(([g,p])=>{
    const sel=NAV.g?p===NAV.dest:(S.sel&&S.sel.id===p.id)||(S.route&&RMAP[S.route.b]===p.id)||(CMP()&&p.id===RMAP[S.cmp]),hm=p.id==='home';
    const r=(sel?16:hm?14:11)*sc;
    const cy0=pin(g[0],g[1],r,p.closed&&!sel?'#8a8a8e':'#1c1c1e',p.i,(p.night||p.closed)&&!sel?.5:1,hm?2:sel?1:0,p.closed?'#c4c4c4':'#ffd333');
    if(sel||hm||S.z>1.25||rp.includes(p.id))labs.push([sel?0:hm?1:2,(CMP()?(hm?'新 自強路93號':p.id==='gj52'?'舊 公教路52巷':p.n):hm?'租屋處':p.n)+(NAV.g&&NAV.on&&!NAV.loading&&p===NAV.dest&&!NAV.arr?'｜'+hm_(navStats().eta)+' 到':''),g[0]+r+5,cy0,sel||hm?'#1c1c1e':COLT[p.c],sel||hm||rp.includes(p.id),hm&&!sel?2:1]);
    hits.push([g[0],cy0,r+9,p]);occ.push([g[0]-r,cy0-r,g[0]+r,g[1]]);
  });
  cx.textAlign='left';
  labs.sort((u,v)=>u[0]-v[0]).forEach(([,t,x,y,col,bold,k])=>{cx.font=(bold?'700 13px ':'500 12px ')+FT;const w=cx.measureText(t).width,b=bold?[x-9,y-11,x+w+9,y+11]:[x-2,y-9,x+w+4,y+9];if(!bold&&!free(b))return;occ.push(b);
    if(bold){plate(b[0],b[1],b[2],b[3],k===2?'#1c1c1e':'#ffd333',k===2?null:'#1c1c1e',11);cx.fillStyle=k===2?'#ffd333':'#1c1c1e';cx.fillText(t,x+1,y+.5)}
    else{cx.lineWidth=3.5;cx.strokeStyle=pal.halo;cx.strokeText(t,x,y);cx.fillStyle=dk||TAC?TB:col;cx.fillText(t,x,y)}});
  signs(vis,occ,free,FT,flat?0:kz,new Set(hits.map(h=>h[3].n.slice(0,16))));
  if(NAV.g)NAV.steps.forEach((s,i)=>{if(!s.lm||s.lm.sig)return;const q=proj(s.lm.x,s.lm.y,0),cur=i===NAV.si&&!NAV.arr;
    cx.fillStyle='#fff';cx.beginPath();cx.arc(q[0],q[1],cur?9:6,0,7);cx.fill();cx.fillStyle='#e37400';cx.beginPath();cx.arc(q[0],q[1],cur?6.5:4,0,7);cx.fill();
    if(cur){cx.font='700 13px '+FT;cx.textAlign='left';cx.lineWidth=4;cx.strokeStyle=TAC?'#12130e':'#fff';cx.strokeText(s.lm.n,q[0]+12,q[1]);cx.fillStyle=TAC?'#ffb561':'#b06000';cx.fillText(s.lm.n,q[0]+12,q[1])}});
  navSigns();
  nhits=[];if(!NAV.g&&S.z>=.3){cx.save();cx.textAlign='center';cx.textBaseline='middle';NEG.forEach(n=>{if(n.x==null)return;
    if(n.g){cx.strokeStyle='#d9480f';cx.lineWidth=3;cx.lineCap='round';cx.setLineDash([1,6]);cx.beginPath();for(let i=0;i<n.g.length;i+=2){const q=proj(n.g[i],n.g[i+1],0);i?cx.lineTo(q[0],q[1]):cx.moveTo(q[0],q[1])}cx.stroke();cx.setLineDash([])}
    const q=proj(n.x,n.y,0);if(q[0]<-20||q[0]>W+20||q[1]<-20||q[1]>Hh+20)return;const r=S.z>=.8?8:6;
    if(!flat&&S.z>=.8){q[1]=post(q[0],q[1],16)-r;cx.textAlign='center'}
    cx.fillStyle='#fff';cx.beginPath();cx.arc(q[0],q[1],r,0,7);cx.fill();cx.strokeStyle='#d9480f';cx.lineWidth=2;cx.stroke();
    cx.fillStyle='#d9480f';cx.font='700 '+(r+4)+'px '+FT;cx.fillText('!',q[0],q[1]+.5);nhits.push([q[0],q[1],n])});cx.restore()}
  /* 騎車禁區的禁止進入標誌：導航中也畫 */
  if(S.z>=.3){cx.save();cx.lineCap='round';cx.lineJoin='round';cx.textAlign='center';cx.textBaseline='middle';BAN.forEach(b=>{
    const q=proj(b.x,b.y,0),r=S.z>=.8?10:7;if(!flat&&S.z>=.8){const big=S.z>=.9;q[1]=post(q[0],q[1],big?38:20)-r;if(big){cx.font='700 12px '+FT;const w=cx.measureText('騎車禁區').width/2+6;plate(q[0]-w,q[1]+r+3,q[0]+w,q[1]+r+21,'#fff','#b3261e',4)}}
    cx.fillStyle='#fff';cx.beginPath();cx.arc(q[0],q[1],r+2,0,7);cx.fill();cx.fillStyle='#d93025';cx.beginPath();cx.arc(q[0],q[1],r,0,7);cx.fill();cx.fillStyle='#fff';cx.fillRect(q[0]-r*.62,q[1]-r*.2,r*1.24,r*.4);
    if(S.z>=.9){cx.font='700 12px '+FT;if(flat){cx.lineWidth=4;cx.strokeStyle='#fff';cx.strokeText('騎車禁區',q[0],q[1]+r+11)}cx.fillStyle='#b3261e';cx.fillText('騎車禁區',q[0],q[1]+r+(flat?11:12.5))}
    if(!NAV.g)nhits.push([q[0],q[1],{n:'騎車禁區｜'+b.n,why:BANWHY}])});cx.restore()}
  if(NAV.g)NAV.hz.forEach(h=>{const q=proj(h.x,h.y,0);if(!flat)q[1]=post(q[0],q[1],20)-8;cx.fillStyle='#fff';cx.beginPath();cx.arc(q[0],q[1],10,0,7);cx.fill();cx.fillStyle='#d93025';cx.beginPath();cx.arc(q[0],q[1],8,0,7);cx.fill();
    cx.save();cx.translate(q[0]-6,q[1]-6.6);cx.scale(.5,.5);cx.fillStyle='#fff';cx.fill(p2('warning'));cx.restore()});
  /* 生活圈標籤畫在圖釘之上 */
  cx.textAlign='center';cx.textBaseline='middle';WKL.forEach(([ry,t,x,y0,w],i)=>{if(!w)return;const R=ry/S.tilt/S.z,f=Math.max(6,(i?13:15.5)/S.z),Rt=R+f*.95,th=Math.atan2(Math.cos(S.rot),Math.sin(S.rot));
    cx.font=(i?'500 ':'700 ')+f+'px '+FT;const ws=[...t].map(c=>cx.measureText(c).width),tot=ws.reduce((a,b)=>a+b,0);let d=-tot/2;
    [...t].forEach((c,j)=>{const a=th-(d+ws[j]/2)/Rt;d+=ws[j];const ux=Math.cos(a),uy=Math.sin(a);gnd(Rt*ux,Rt*uy,ux,uy,()=>{cx.lineWidth=f*.28;cx.strokeStyle=TAC?'rgba(18,19,14,.92)':'rgba(255,255,255,.92)';cx.lineJoin='round';cx.strokeText(c,0,0);cx.fillStyle=TAC?'#ff9d5c':'#b23a08';cx.fillText(c,0,0)})})});
  viaDraw();
  drawMe();
  tacHud();
  $('#needle').style.transform=`rotate(${-S.rot}rad)`;
  $('#tilt').textContent=flat?'3D':'2D';
}

