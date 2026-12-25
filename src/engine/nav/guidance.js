function navUpdate(x,y){
  if(!NAV.g)return;const g=NAV.g,sn=snap(x,y);
  if(!NAV.sim&&!NAV.fb&&sn.d>Math.max(45,GPS.acc*1.5)){if(++NAV.off>=3&&Date.now()-NAV.last>12000){NAV.off=0;say('偏離路線，重新規劃');navStart(NAV.dest,NAV.mode,true);return}}else NAV.off=0;
  Object.assign(NAV,{prog:sn.s,seg:sn.i,px:sn.px,py:sn.py});
  if(!NAV.sim&&GPS.on)NAV.via.forEach(v=>{if(!v.done&&v.at<1e8&&NAV.prog>v.at+15)v.done=true});
  const j=Math.min(sn.i,g.length/2-2);NAV.hd=(90-Math.atan2(g[2*j+3]-g[2*j+1],g[2*j+2]-g[2*j])*180/Math.PI+360)%360;
  let si=NAV.steps.findIndex((s,i)=>i>0&&s.at>NAV.prog-8);if(si<0)si=NAV.steps.length-1;
  const changed=si!==NAV.si;NAV.si=si;
  const st=NAV.steps[si],dn=Math.max(0,st.at-NAV.prog),rem=NAV.dist-NAV.prog,[far,near]=TH[NAV.mode];
  if(!NAV.arr&&rem<(NAV.mode==='foot'?15:25)){NAV.arr=true;say('抵達'+NAV.dest.n)}
  else if(!NAV.arr&&st.type!=='arrive'){
    if(dn<=near&&!NAV.said[si+'n']){NAV.said[si+'n']=NAV.said[si+'f']=1;say(lmSay(st.lm)+st.text)}
    else if(dn<=far&&dn>near*1.8&&!NAV.said[si+'f']){NAV.said[si+'f']=1;say(`前方 ${spD(dn)}，${lmSay(st.lm)}${st.text}`)}}
  else if(!NAV.arr&&dn<=far&&!NAV.said[si+'f']){NAV.said[si+'f']=1;say(`前方 ${spD(dn)}抵達目的地`)}
  const hz=NAV.arr?null:NAV.hz.find(h=>h.at>NAV.prog-12&&h.at-NAV.prog<=HZD[NAV.mode])||null;NAV.hzc=hz;
  if(hz&&!NAV.said['h'+hz.at]){NAV.said['h'+hz.at]=1;say(hz.ban?`注意，前方是市場禁區，${hz.n}，不要騎進去，先停車，改用走的`:`注意，前方${hz.neg&&hz.neg.g?'是窄路':hz.c?'易肇事路口':'是新聞報導的問題路口'}，${hz.n}，${NAV.mode==='foot'?(hz.neg&&hz.neg.g?'靠邊走，留意後方來車':'過馬路多看兩邊'):'請減速'}`,true)}
  if(GPS.follow){const m=mePos();if(m){const hr=NAV.hd*Math.PI/180,la=Math.min(70,55/S.z),zt=NAV.arr?0:NAV.mode==='foot'?(dn<40?2.3:1.9):dn<70?1.9:dn<220?1.9-(dn-70)/150*.5:1.4;camFollow(m.x+Math.sin(hr)*la,m.y+Math.cos(hr)*la,hr,zt)}}
  navPaint(changed||NAV.arr)}
function navStats(){const rem=Math.max(0,NAV.dist-NAV.prog),sec=NAV.dur*(rem/(NAV.dist||1)),eta=new Date(Date.now()+sec*1000);return {rem,min:Math.max(1,Math.round(sec/60)),eta}}
function navPaint(full){
  if(!NAV.on)return;const nb=$('#nb'),k=navStats(),st=NAV.steps[NAV.si],dn=Math.max(0,st.at-NAV.prog);nb.hidden=false;
  const icn=NAV.arr?'flag':st.icon;if(nb.dataset.i!==icn){nb.dataset.i=icn;$('#nbi').innerHTML=ic(icn)}
  $('#nbd').textContent=NAV.arr?'已抵達':navD(dn);$('#nbx').textContent=NAV.arr?NAV.dest.n:st.text;
  {const e=$('#nbl'),l=NAV.arr?null:st.lm,k=l?lmTxt(l):'';if(e.dataset.k!==k){e.dataset.k=k;e.hidden=!l;e.innerHTML=l?ic(l.sig?'traffic':'storefront')+`<span>${esc(k)}</span>`:''}}
  {const e=$('#nbh'),k=NAV.hzc&&!NAV.arr?NAV.hzc.n:'';if(e.dataset.k!==k){e.dataset.k=k;e.hidden=!k;e.innerHTML=k?ic('warning')+`<span>${NAV.hzc.ban?'騎車禁區':NAV.hzc.c?'易肇事':'問題路口'} ${esc(k)}</span>`:''}}
  $('#nbr').textContent=NAV.arr?'':`剩 ${navD(k.rem)}｜${k.min} 分｜${hm(k.eta)} 到`+(NAV.sim?'｜預覽中':'');
  if(full&&tab==='routes')renderPane();
  else if($('#nv-t')){$('#nv-t').textContent=NAV.arr?'已抵達':k.min+' 分';$('#nv-s').textContent=`${navD(k.rem)}｜${hm(k.eta)} 抵達`}
  draw()}
async function wake(on){try{if(on){if(!NAV.wl&&navigator.wakeLock)NAV.wl=await navigator.wakeLock.request('screen')}else if(NAV.wl){NAV.wl.release();NAV.wl=null}}catch(e){NAV.wl=null}}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&NAV.on){NAV.wl=null;wake(true)}});
const EK={foot:'foot',bike:'bike',moto:'car'};
function geoSteps(g){
  const n=g.length/2,c=[0];for(let i=1;i<n;i++)c.push(c[i-1]+Math.hypot(g[2*i]-g[2*i-2],g[2*i+1]-g[2*i-1]));
  const tot=c[n-1],at=s=>{s=Math.max(0,Math.min(tot,s));let i=0;while(i<n-2&&c[i+1]<s)i++;const t=(s-c[i])/((c[i+1]-c[i])||1);return [g[2*i]+(g[2*i+2]-g[2*i])*t,g[2*i+1]+(g[2*i+3]-g[2*i+1])*t]};
  const cand=[];
  for(let i=1;i<n-1;i++){if(c[i]<12||tot-c[i]<12)continue;const p=[g[2*i],g[2*i+1]],a=at(c[i]-28),b=at(c[i]+28),ux=p[0]-a[0],uy=p[1]-a[1],vx=b[0]-p[0],vy=b[1]-p[1];
    const d=Math.atan2(ux*vy-uy*vx,ux*vx+uy*vy)*180/Math.PI;if(Math.abs(d)>=42)cand.push([c[i],d])}
  const turns=[];cand.forEach(t=>{const l=turns[turns.length-1];if(l&&t[0]-l[2]<25&&t[1]*l[1]>0){if(Math.abs(t[1])>Math.abs(l[1])){l[0]=t[0];l[1]=t[1]}}else turns.push([t[0],t[1],t[0]])});
  const st=[{type:'depart',text:'出發',icon:'navigation',s:0}];
  turns.forEach(([s,d])=>{const m=(Math.abs(d)>=120?'sharp ':'')+(d>0?'left':'right');st.push({type:'turn',text:MOD[m],icon:TI[m],s})});
  st.push({type:'arrive',text:'抵達目的地',icon:'flag',s:tot});
  return st.map((x,i)=>({type:x.type,text:x.text,icon:x.icon,len:i<st.length-1?st[i+1].s-x.s:0}))}
function embRoute(o,dest,mode,fromId){
  const pre=e=>({g:e.g.slice(),steps:e.s.map(x=>stepOf({maneuver:{type:x[0],modifier:x[1]||undefined,exit:x[4]},name:x[2],distance:x[3]})),dur:mode==='moto'?Math.max(e.t,e.d/PROF.moto[3]):e.t});
  const ex=fromId&&PR[fromId+'>'+dest.id];if(ex&&ex[mode])return pre(ex[mode]);
  const [ox,oy]=toM(o[0],o[1]),dl=g=>{let d=1e9;for(let i=0;i<g.length-2;i+=2){const dx=g[i+2]-g[i],dy=g[i+3]-g[i+1],t=Math.max(0,Math.min(1,((ox-g[i])*dx+(oy-g[i+1])*dy)/(dx*dx+dy*dy||1)));d=Math.min(d,Math.hypot(ox-g[i]-dx*t,oy-g[i+1]-dy*t))}return d};
  let best=null;
  for(const k in PR){if(!k.endsWith('>'+dest.id)||!PR[k][mode])continue;const d=dl(PR[k][mode].g);if(d<=80&&(!best||d<best.d))best={d,e:PR[k][mode],pre:1}}
  RTD.routes.forEach(r=>{if(RMAP[r.b]!==dest.id)return;const e=r[EK[mode]],d=dl(e.g);if(d<=80&&(!best||d<best.d-1))best={d,e}});
  if(!best)return null;const e=best.e;
  return best.pre?pre(e):{g:e.g.slice(),steps:geoSteps(e.g),dur:mode==='moto'?Math.max(e.dur,e.dist/PROF.moto[3]):e.dur}}
