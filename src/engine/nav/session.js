async function navStart(dest,mode,re,from){
  if(!re){say('正在規劃路線');simStop();NAV.from=from||null;S.route=null;S.sel=dest.id==='home'?null:dest;gmOpen=false;if(!MIS||MIS.p!==dest)MIS={k:'go:'+dest.id,t:dest.id==='home'?'回租屋處':'去'+dest.n,p:dest,why:''}}
  Object.assign(NAV,{loading:true,dest,mode,last:Date.now()});store.set('tf5-nav',{mode,voice:NAV.voice});
  const tok=++NAV.tok,hin=hinOn(dest,mode),dl=hin?HIN.ll:dest.ll,bq=n=>hin?'&bearings='+';'.repeat(n)+HIN.brg+',30':'';
  if(!re){go('routes');if(!GPS.on){GPS.follow=true;if(GPS.id==null&&!GPS.err)gpsStart();if(GPS.id!=null)await waitFix(5000);if(tok!==NAV.tok)return}}
  let o,oname;
  if(GPS.on){o=m2ll(GPS.x,GPS.y);oname='目前位置'}
  else if(NAV.from){o=NAV.from.ll;oname=NAV.from.n}
  else if(dest.id!=='home'){o=H;oname='自強路93號'}
  else{NAV.loading=false;MIS=null;toast('沒有定位時，先點你所在的地點，再按「回租屋處」');go('explore');return}
  const om=toM(o[0],o[1]);
  if(!re){const sv=VIAS[dest.id+'|'+mode];NAV.via=sv&&Math.hypot(sv.o[0]-om[0],sv.o[1]-om[1])<=200?sv.v.map(v=>({...v})):[];NAV.o0=om;NAV.edit=false;$('#ed').hidden=true}
  const vs=NAV.via.filter(v=>!v.done);
  let g=[],steps,dur,fb=false,emb=false,det=false,alt=false,byp=0,bb=false,cus=null,ltd=0,utd=false;
  try{
    const grab=async(prof,via)=>{const ctl=new AbortController(),tm=setTimeout(()=>ctl.abort(),via?7000:12000);
      const r=await fetch(`https://routing.openstreetmap.de/${prof}/route/v1/driving/${o[1]},${o[0]};${via?via[1].toFixed(5)+','+via[0].toFixed(5)+';':''}${dl[1]},${dl[0]}?overview=full&geometries=geojson&steps=true&${via?'continue_straight=true':'alternatives=3'}${bq(via?2:1)}`,{signal:ctl.signal});clearTimeout(tm);
      const j=await r.json();if(j.code!=='Ok'||!j.routes||!j.routes.length)throw 0;
      return j.routes.map(R=>{const st=via?viaSteps(R):R.legs[0].steps;if(!st)return null;const g=[];R.geometry.coordinates.forEach(c=>g.push(...toM(c[1],c[0])));return {g,dist:R.distance,dur:R.duration,st,nt:st.length}}).filter(r=>r&&r.g.length>=4&&!(via&&spur(r.g)))};
    const more0=async(rs,prof)=>{let R=pickRoute(rs,mode);if(!R)return R;
      if(banned(R.inf,mode)){(await Promise.all(BANVIA.map(v=>grab(prof,m2ll(v[0],v[1])).catch(()=>[])))).forEach(a=>rs.push(...a));R=pickRoute(rs,mode)}
      if(!R.inf.neg)return R;
      const u0=unn(rs[0].st);(await Promise.all(viaPts(R).map(v=>grab(prof,m2ll(v[0],v[1])).catch(()=>[])))).forEach(a=>rs.push(...a.filter(c=>mode==='foot'||unn(c.st)<=u0+40)));return pickRoute(rs,mode)};
    const grabL=async(prof,lp)=>{const ctl=new AbortController(),tm=setTimeout(()=>ctl.abort(),7000);
      const r=await fetch(`https://routing.openstreetmap.de/${prof}/route/v1/driving/${o[1]},${o[0]};${lp.map(p=>{const q=m2ll(p[0],p[1]);return q[1].toFixed(5)+','+q[0].toFixed(5)}).join(';')};${dl[1]},${dl[0]}?overview=full&geometries=geojson&steps=true&continue_straight=true&bearings=;${lp.map(p=>p[2]+',40').join(';')};${HIN.brg},30`,{signal:ctl.signal});clearTimeout(tm);
      const j=await r.json();if(j.code!=='Ok'||!j.routes||!j.routes.length)return [];const R=j.routes[0],st=legSteps(R.legs,lp.map(()=>({})));if(!st)return [];const g=[];R.geometry.coordinates.forEach(c=>g.push(...toM(c[1],c[0])));
      return g.length>=4&&!spur(g)?[{g,dist:R.distance,dur:R.duration,st,nt:st.length}]:[]};
    const more=async(rs,prof)=>{let R=await more0(rs,prof);if(!R||mode==='foot'||!R.lt)return R;const c=ltVia(R);if(!c.length&&!R.ut)return R;
      (await Promise.all(c.map(v=>grab(prof,m2ll(v[0],v[1])).catch(()=>[])).concat(hin&&R.ut?HIN.loop.map(l=>grabL(prof,l).catch(()=>[])):[]))).forEach(a=>rs.push(...a));return pickRoute(rs,mode)};
    const grabV=async(prof,cs)=>{const ctl=new AbortController(),tm=setTimeout(()=>ctl.abort(),12000);
      const r=await fetch(`https://routing.openstreetmap.de/${prof}/route/v1/driving/${o[1]},${o[0]};${vs.map(v=>v.ll[1].toFixed(5)+','+v.ll[0].toFixed(5)).join(';')};${dl[1]},${dl[0]}?overview=full&geometries=geojson&steps=true&continue_straight=${cs}${bq(vs.length+1)}`,{signal:ctl.signal});clearTimeout(tm);
      const j=await r.json();if(j.code!=='Ok'||!j.routes||!j.routes.length)throw 0;
      const R=j.routes[0],wp=j.waypoints||[];vs.forEach((v,i)=>{if(!v.id&&wp[i+1]&&wp[i+1].distance>150)throw {far:1}});
      const st=legSteps(R.legs,vs);if(!st)throw 0;const g=[];R.geometry.coordinates.forEach(c=>g.push(...toM(c[1],c[0])));if(g.length<4)throw 0;
      return {g,dist:R.distance,dur:R.duration,st,wp,legs:R.legs.map(l=>l.distance)}};
    let rs=[],R=null;
    if(vs.length){const cs=vs.every(v=>!v.id);try{R=await grabV(PROF[mode][0],cs)}catch(e){if(!cs||(e&&e.far))throw e;R=await grabV(PROF[mode][0],false)}
      if(mode==='moto'&&routeInfo(R.g).mw>=80){try{R=await grabV(PROF.bike[0],cs);R.dur=0;det=true}catch(e){}}
      cus=R}
    else{rs=await grab(PROF[mode][0]);R=await more(rs,PROF[mode][0])}
    if(!R&&mode==='moto'){try{const b=await more(await grab(PROF.bike[0]),PROF.bike[0]);if(b){R=b;R.dur=0;det=true}}catch(e){}}
    if(!R)R=rs[0];if(!R)throw 0;
    g=R.g;steps=R.st.map(stepOf);if(steps.length<2)throw 0;
    dur=mode==='moto'?Math.max(R.dur,R.dist/PROF.moto[3]):R.dur;alt=!!R.alt;byp=R.byp||0;bb=!!R.bb;ltd=cus?0:R.ltd||0;utd=!cus&&!!R.utd;
  }catch(e){
    if(re==='via'&&NAV.on){if(tok===NAV.tok){NAV.via=NAV.viaPrev||[];NAV.loading=false;toast(e&&e.far?'這個點離道路太遠，路線沒有變更':'連不上路線服務，路線沒有變更');renderPane();draw()}return}
    fb=true;const er=embRoute(o,dest,mode,GPS.on?null:NAV.from?NAV.from.id:'home');
    if(er){emb=true;g=er.g;steps=er.steps;dur=er.dur}
    else{g=[...toM(o[0],o[1]),dest.x,dest.y];const d=Math.hypot(g[2]-g[0],g[3]-g[1]);
    steps=[{type:'depart',text:'朝目的地的方向前進',icon:'navigation',len:d},{type:'arrive',text:'抵達目的地',icon:'flag',len:0}];dur=d*1.3/PROF[mode][3]}}
  if(tok!==NAV.tok)return;
  if(fb){if(re)vs.forEach(v=>v.at=1e9);else NAV.via=[]}
  const hp=hin&&(!fb||emb)&&hinPark(g,steps,mode);
  setRoute(g,steps,dur);steps.forEach(t=>{if(t.park)t.lm=null});Object.assign(NAV,{hin:hin&&(!fb||emb)?(hp?1:-1):0,utd,ut:mode==='foot'?0:steps.filter(t=>t.icon==='u_turn_left').length,fb,emb,det,alt,byp,bb,ltd,lt:steps.filter(isL).length,cus:!!cus,on:true,loading:false,origin:oname});
  if(cus){let a=0;vs.forEach((v,i)=>{a+=cus.legs[i];v.at=a/(cus.dist||1)*NAV.dist;const w=cus.wp[i+1];if(w&&!v.id){[v.x,v.y]=toM(w.location[1],w.location[0]);v.ll=[w.location[1],w.location[0]];v.n=w.name||'自訂點'}})}
  if(re==='via'){saveVia();toast(`路線已更新｜${navD(NAV.dist)}，約 ${navStats().min} 分`)}else if(cus&&!re)toast('已套用你自訂的路線');root.dataset.nav='1';wake(true);
  if(fb&&!(emb&&!GPS.on))toast(emb?'連不上路線服務，改用內建路線':'連不上路線服務，先用直線方向與距離帶路');
  if(!re){const k=navStats();say(`開始導航到${dest.n}，全程 ${spD(NAV.dist)}，大約 ${k.min} 分鐘，${NAV.hz.length?`沿途有 ${NAV.hz.length} 處易肇事路口，`:''}${steps[0].text}`);
    if(!wide.matches)setSheet('peek');
    if(GPS.on){GPS.follow=true;animTo({x:GPS.x,y:GPS.y,z:Math.max(S.z,1.5)})}else{GPS.follow=false;fitG(g)}}
  gpsUI();
  if(GPS.on)navUpdate(GPS.x,GPS.y);navPaint(true)}
function simStop(){NAV.sim=null}
function simToggle(){
  if(NAV.sim){simStop();NAV.said={};NAV.arr=false;if(GPS.on)navUpdate(GPS.x,GPS.y);else{GPS.follow=false;navUpdate(NAV.g[0],NAV.g[1]);fitG(NAV.g)}navPaint(true);return}
  NAV.said={};NAV.arr=false;GPS.follow=true;let s=0;const v=PROF[NAV.mode][3]*8;
  S.z=Math.max(S.z,1.4);if(!wide.matches)setSheet('peek');
  NAV.sim=1;let tp=performance.now();const tick=n=>{if(!NAV.sim||!NAV.on)return;const dt=Math.min(100,Math.max(0,n-tp));tp=n;s=Math.min(NAV.dist,s+v*dt/1000);const p=pointAt(s);navUpdate(p[0],p[1]);if(s>=NAV.dist){simStop();setTimeout(()=>{if(NAV.on&&!NAV.sim){NAV.said={};NAV.arr=false;GPS.follow=false;if(GPS.on)navUpdate(GPS.x,GPS.y);else navUpdate(NAV.g[0],NAV.g[1]);fitG(NAV.g);navPaint(true)}},3000)}else requestAnimationFrame(tick)};requestAnimationFrame(tick);
  navPaint(true)}
function navEnd(){MIS=null;gmOpen=false;simStop();NAV.tok++;Object.assign(NAV,{on:false,loading:false,g:null,arr:false,via:[],edit:false,cus:false});vc=null;$('#ed').hidden=true;delete root.dataset.nav;$('#nb').hidden=true;try{speechSynthesis.cancel()}catch(e){}wake(false);gpsUI();if(!wide.matches)setSheet('half');renderPane();draw()}
function paneNav(el){
  if(NAV.loading&&!NAV.on){el.innerHTML=`<div class="hd"><div><h2>正在規劃路線</h2><p class="sup">往 ${esc(NAV.dest.n)}｜${PROF[NAV.mode][1]}</p></div><button class="btn outl" id="nv-end" style="padding:0 18px">取消</button></div><div class="pg"><i style="width:35%"></i></div><p class="sup">第一次使用會詢問定位權限，允許後會從你現在的位置出發</p>`;$('#nv-end').onclick=navEnd;return}
  const k=navStats(),now=new Date(),early=now<SUN.dawn,late=!early&&(k.eta>SUN.dusk||now>SUN.dusk),d=NAV.dest;
  const warn=(NAV.ban?`<div class="warn">${ic('warning')}<span>這條路線有一段在市場禁區裡，繞不開；騎到禁區前先停車，用走的進去，或換一個目的地</span></div>`:'')+(NAV.mwy?`<div class="warn">${ic('warning')}<span>這條路線有一段高速公路或快速道路，${NAV.mode==='moto'?'機車':NAV.mode==='bike'?'腳踏車':'行人'}不能走，請改用 Google 地圖規劃</span></div>`:'')+(early||late?`<div class="warn">${ic('warning')}<span>${early?(k.eta<SUN.dawn?'到達時':'出發時')+`天還沒亮（今天 ${hm(SUN.dawn)} 天亮）`:`到達時已經天黑（今天 ${hm(SUN.dusk)} 天黑）`}${NAV.mode==='bike'?'，腳踏車只在白天騎':''}</span></div>`:'')+
    (!GPS.on?`<div class="hint">${ic('info')}<span>${GPS.err?esc(GPS.err)+'，':'還沒有定位，'}目前顯示從${esc(NAV.origin)}出發的路線，可以先按「預覽路線」看一遍</span></div>`:'')+
    (NAV.fb&&!(NAV.emb&&!GPS.on)?`<div class="hint">${ic('info')}<span>${NAV.emb?'連不上路線服務，現在走的是內建路線，偏離時不會重算':'連不上路線服務，現在只有直線方向與距離'}；有網路後按一次交通工具就會重新規劃</span></div>`:'');
  const fin=NAV.arr&&MIS,wh=wxHint(NAV.mode);
  el.innerHTML=`<div class="hd"><div>${MIS?`<p class="mk" id="nv-m">任務｜${esc(MIS.t)}</p>`:''}<h2 id="nv-t">${NAV.arr?'已抵達':k.min+' 分'}</h2><p class="sup" id="nv-s">${navD(k.rem)}｜${hm(k.eta)} 抵達</p></div>${fin?`<button class="btn fill" id="mis-ok">${ic('check')}完成任務</button>`:`<button class="btn err" id="nv-end">${ic('close')}結束導航</button>`}</div>${fin?`<div class="acts"><button class="btn tonal" id="nv-end">${ic('close')}不算完成，結束導航</button></div>`:''}${wh?`<div class="hint" id="nv-wx">${ic('umbrella')}<span>${wh}</span></div>`:''}
  <p class="sup" style="margin-top:18px">${esc(NAV.origin)} 到 ${esc(d.n)}</p>
  <div class="seg" role="group" aria-label="交通工具">${Object.entries(PROF).map(([m,p])=>`<button data-nm="${m}" class="${NAV.mode===m?'on':''}">${ic(p[2])}${p[1]}</button>`).join('')}</div>${warn}
  <div class="tags">${safeTags(NAV.inf,NAV.mode)}${NAV.fb&&!NAV.emb?'':`<span class="tg ${NAV.lt?'y':'g'}" id="nv-lt">${NAV.lt?'左轉 '+NAV.lt+' 次':'不用左轉'}</span>`}${NAV.hin?`<span class="tg ${NAV.hin>0?'g':'y'}" id="nv-hin">${NAV.hin>0?'直走後右轉進騎樓':'這條路線不是從右側進騎樓'}</span>`:''}${NAV.ut?`<span class="tg y" id="nv-ut">有 ${NAV.ut} 次迴轉，先看現場能不能迴轉</span>`:NAV.utd?'<span class="tg b" id="nv-ut">已改成不迴轉的走法</span>':''}${NAV.ltd>0?`<span class="tg b" id="nv-ltd">已少 ${NAV.ltd} 次左轉</span>`:''}${NAV.det?'<span class="tg b">已改道避開高速公路</span>':''}${NAV.bb?'<span class="tg b">已繞開市場禁區</span>':''}${NAV.cus?'<span class="tg b">你自訂的路線</span>':''}${NAV.byp>0?'<span class="tg b">已繞開問題路口</span>':NAV.alt?'<span class="tg b">已改走事故較少的路</span>':''}</div>
  <div class="acts" style="margin-top:6px"><button class="btn tonal" id="nv-voice">${ic(NAV.voice?'volume_up':'volume_off')}語音${NAV.voice?'開':'關'}</button><button class="btn tonal" id="nv-sim">${ic(NAV.sim?'stop':'play_arrow')}${NAV.sim?'停止預覽':'預覽路線'}</button><a class="btn outl" href="https://www.google.com/maps/dir/?api=1&destination=${d.ll[0]},${d.ll[1]}${NAV.via.some(v=>!v.done)?'&waypoints='+NAV.via.filter(v=>!v.done).map(v=>v.ll[0].toFixed(5)+','+v.ll[1].toFixed(5)).join('%7C'):''}&travelmode=${PROF[NAV.mode][4]}" target="_blank" rel="noopener">${ic('open_in_new')}Google 地圖</a>${NAV.g&&NAV.steps.length?svA(svS(NAV.arr?NAV.steps.length-1:NAV.si),'nv-sv',NAV.arr||NAV.steps[NAV.si].type==='arrive'?'目的地街景':'下個路口街景'):''}</div>
  ${viaCard()}
  <p class="sec">路線步驟</p>${NAV.steps.map((s,i)=>`<div class="st${i===NAV.si&&!NAV.arr?' cur':i<NAV.si||NAV.arr?' past':''}">${ic(s.icon)}<span>${esc(s.text)}${s.lm?`<em class="lmk">${ic(s.lm.sig?'traffic':'storefront')}${esc(lmTxt(s.lm))}</em>`:''}</span>${s.type==='arrive'?'':`<small>${navD(s.len)}</small>`}<a class="icb svb" href="${svS(i)}" target="_blank" rel="noopener" aria-label="看街景：${esc(s.text)}">${ic('streetview')}</a></div>`).join('')}
  ${NAV.hz.length?`<p class="sec">沿途要注意的地方</p>`+NAV.hz.map(h=>`<div class="st hzr">${ic('warning')}<span>${esc(h.n)}</span><small>${navD(h.at)} 處｜${h.ban?'騎車禁區':''}${h.c?h.c+' 件':''}${h.c&&h.neg?'、':''}${h.neg?'新聞報導':''}</small></div>`).join(''):''}
  <p class="note">路線由 OpenStreetMap 路網即時計算，機車走的是汽車路線，會避開高速公路與快速道路；機車與腳踏車不走市場禁區；繞路不多時改走事故較少的路，並繞開新聞與民眾反映的問題路口；左轉與迴轉越少越好，每少一次最多多花機車 60 秒、腳踏車 45 秒、走路 20 秒，機車與腳踏車還會試著在左轉路口改成直走或右轉繞回來；機車能不能在路口直接迴轉要看現場的標誌與標線，這份地圖沒有那些資料，所以機車與腳踏車的路線會改成不迴轉的走法，真的繞不開才保留並標出來，遇到時請依現場規定，不行就待轉或到下一個路口再繞；回租屋處時機車與腳踏車一律走自強路往信東路方向的車道，直走到 93 號再右轉進騎樓，不從對向跨越，門牌位置依 OpenStreetMap 門牌點（苗栗縣政府門牌資料），2026-12-25 查詢；易肇事路口與淡黃色的推薦路口依警政署 ${X.meta.period}有人受傷的事故統計，人行道資料可能不完整；語音與畫面僅供參考，請依現場標誌、號誌與路況行駛，騎車時不要操作手機</p>`;
  $('#nv-end').onclick=navEnd;$('#mis-ok')&&($('#mis-ok').onclick=misDone);
  $$('#pane [data-nm]').forEach(b=>b.onclick=()=>{if(b.dataset.nm!==NAV.mode||NAV.fb)navStart(NAV.dest,b.dataset.nm,false,NAV.from)});
  $('#nv-voice').onclick=()=>{NAV.voice=!NAV.voice;store.set('tf5-nav',{mode:NAV.mode,voice:NAV.voice});if(NAV.voice)say('語音已開啟');else try{speechSynthesis.cancel()}catch(e){}renderPane()};
  $('#nv-sim').onclick=simToggle;viaWire()}
$('#nbe').onclick=navEnd;$('#edx').onclick=()=>editSet(false);

