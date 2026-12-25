const RMAP={home:'home',gj52:'gj52',tf:'work',zn:'workzn'};
const RN={home:'自強路93號',gj52:'公教路52巷',tf:'超豐頭份廠',zn:'超豐竹南廠'};
const RADDR={home:`${H[0]},${H[1]}`,gj52:'苗栗縣竹南鎮公教路52巷',tf:'苗栗縣頭份市中民路9號',zn:'苗栗縣竹南鎮公義路136號'};
const RT=(a,b)=>RTD.routes.find(r=>r.a===a&&r.b===b),CMP=()=>tab==='routes'&&S.cmpOn&&!S.route&&!NAV.g&&!NAV.loading;
const motoMin=r=>Math.round(Math.max(r.car.dur/60,r.car.dist/1000/25*60));
const gmr=(r,m)=>`https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(RADDR[r.a])}&destination=${encodeURIComponent(RADDR[r.b])}&travelmode=${m}`;
function fitRoute(r){fitG(r[S.rmode].g)}
function fitG(g,k,ox){
  const c=Math.cos(S.rot),s=Math.sin(S.rot),n=g.length/2;let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9,mx=0,my=0;
  for(let i=0;i<g.length;i+=2){mx+=g[i];my+=g[i+1]}mx/=n;my/=n;
  for(let i=0;i<g.length;i+=2){const dx=g[i]-mx,dy=g[i+1]-my,rx=dx*c-dy*s,ry=dx*s+dy*c;x0=Math.min(x0,rx);x1=Math.max(x1,rx);y0=Math.min(y0,ry);y1=Math.max(y1,ry)}
  const vh=Math.max(120,Hh-topPad-botPad),z=clampZ(Math.min(W*(k||.78)/(x1-x0||1),vh*.62/((y1-y0||1)*S.tilt))),cxr=(x0+x1)/2+(ox||0)/z,cyr=(y0+y1)/2;
  animTo({x:mx+cxr*c+cyr*s,y:my-cxr*s+cyr*c,z});
}
const PAIRS=[['home','tf'],['home','zn'],['gj52','tf'],['gj52','zn'],['gj52','home']],PSEC={0:'住自強路93號',2:'住公教路52巷',4:'兩個住處之間'};
const MVA={"o":{"n":{"cvs":3,"bank":1,"food":1,"leis":2,"med":1},"near":{"food":[473,"品粥閣"],"bank":[366,"臺灣新光商業銀行"],"cvs":[392,"全家便利商店"],"med":[492,"宏安診所"],"mart":[687,"全聯福利中心Pxmart 竹南光復"],"leis":[100,"聖福社區公園"]}},"n":{"n":{"bank":14,"food":28,"mkt":1,"med":9,"mart":2,"cvs":13,"leis":3},"near":{"bank":[127,"新竹第三信用合作社"],"food":[142,"天橋小吃"],"mkt":[169,"黃昏市場"],"med":[84,"丘小江小兒科"],"cvs":[80,"萊爾富"],"mart":[146,"家樂福超市"],"leis":[176,"上公園"]}}},MVC=[['cvs','便利商店','local_convenience_store'],['mart','超市賣場','shopping_cart'],['food','餐飲','restaurant'],['med','診所藥局','local_hospital'],['bank','銀行郵局','paid']];
const tripMin=(r,m)=>m==='car'?Math.max(r.car.dur/60,r.car.dist/1000/25*60):m==='foot'?r.foot.dist/wkV():r[m].dur/60,MVN={car:'騎機車',bike:'騎腳踏車',foot:'走路'};
const fitCmp=()=>fitG(RT('gj52',S.cmp)[S.rmode].g.concat(RT('home',S.cmp)[S.rmode].g),wide.matches?.7:.5,wide.matches?0:40);
function moveCard(){const c=S.cmp,m=S.rmode,o=RT('gj52',c),n=RT('home',c),ob=RT(c,'gj52'),nb=RT(c,'home'),on=S.cmpOn&&!S.route;
  const dt=Math.round(tripMin(n,m))-Math.round(tripMin(o,m)),dk=(n[m].dist-o[m].dist)/1000,good=dk<-.05,bad=dk>.05;
  const mt=(tripMin(n,m)+tripMin(nb,m)-tripMin(o,m)-tripMin(ob,m))*22/60,mk=(n[m].dist+nb[m].dist-o[m].dist-ob[m].dist)/1000*22;
  const w=x=>x<0?'省':'多',w2=x=>x<0?'少':'多';
  const verdict=!good&&!bad?`${MVN[m]}到${RN[c]}的距離差不多`:`${MVN[m]}到${RN[c]}，單程${dt?w(dt)+' '+Math.abs(dt)+' 分、':''}${w2(dk)} ${Math.abs(dk).toFixed(1)} km；每月 22 個上班日來回，共${w(mt)} ${Math.abs(mt).toFixed(1)} 小時、${w2(mk)} ${Math.round(Math.abs(mk))} km`;
  const row=(k,i,t)=>{const a=Math.round(tripMin(o,k)),b=Math.round(tripMin(n,k)),d=b-a;return `<u>${ic(i)}${t}</u><span>${a} 分｜${(o[k].dist/1000).toFixed(1)} km</span><b>${b} 分｜${(n[k].dist/1000).toFixed(1)} km</b><em class="${d<0?'g':d>0?'r':''}">${d<0?'省 '+(-d)+' 分':d>0?'多 '+d+' 分':'一樣'}</em>`};
  const ho=rinf(o[m].g).hot,hn=rinf(n[m].g).hot,hd=hn-ho;
  const am=([k,t,i])=>{const a=MVA.o.n[k]||0,b=MVA.n.n[k]||0;return `<u>${ic(i)}${t}</u><span>${a} 間</span><b>${b} 間</b><em class="${b>a?'g':b<a?'r':''}">${b>a?'多 '+(b-a)+' 間':b<a?'少 '+(a-b)+' 間':'一樣'}</em>`};
  const nr=(k,t)=>{const a=MVA.o.near[k],b=MVA.n.near[k];return a&&b?`<u>${t}</u><span>${fmtD(a[0])}</span><b>${fmtD(b[0])}</b><em class="${b[0]<a[0]?'g':'r'}">${b[0]<a[0]?'近 ':'遠 '}${fmtD(Math.abs(a[0]-b[0]))}</em>`:''};
  return `<div class="mv"><h3>${ic('home')}搬家效益</h3><p class="sup">從公教路52巷搬到自強路93號</p>
  <div class="seg" role="group" aria-label="上班地點">${['tf','zn'].map(k=>`<button data-cmp="${k}" class="${c===k?'on':''}">${ic('factory')}${RN[k]}</button>`).join('')}</div>
  <div class="${bad?'warn':'ok'}">${ic(bad?'warning':'info')}<span>${verdict}</span></div>
  <div class="cmp"><i></i><i>公教路52巷</i><i>自強路93號</i><i></i>${row('car','two_wheeler','機車')}${row('bike','directions_bike','腳踏車')}${row('foot','directions_walk','步行')}
  <u>${ic('warning')}易肇事</u><span>${navD(ho)}</span><b>${navD(hn)}</b><em class="${hd<-15?'g':hd>15?'r':''}">${hd<-15?'少 '+navD(-hd):hd>15?'多 '+navD(hd):'差不多'}</em></div>
  <div class="acts" style="margin-top:4px"><button class="btn ${on?'fill':'tonal'}" id="mv-map">${ic('explore')}${on?'關閉地圖比較':'在地圖上比較'}</button></div>
  ${on?`<div class="lgs"><span><i style="background:#f29900"></i>舊：公教路52巷出發</span><span><i style="background:#4285f4"></i>新：自強路93號出發</span><span>虛線圈是步行 500 m</span></div>`:''}
  <p class="sec">生活機能（住處 500 m 內）</p>
  <div class="cmp"><i></i><i>公教路52巷</i><i>自強路93號</i><i></i>${MVC.map(am).join('')}${nr('cvs','最近的超商')}${nr('mart','最近的超市')}</div>
  <p class="note" style="margin-top:4px">通勤以去程比較，易肇事是${MVN[m]}去程經過的易肇事路段長度；店家數量來自 OpenStreetMap，可能不完整</p></div>`}
let negOpen=false;
const negCard=()=>`<p class="sec" id="s-ng">新聞與民眾反映的問題路口</p><div class="card ng"><p class="sup">共 ${NEG.length} 處，${NEG.filter(n=>n.w).length} 處列入路線計算；繞路不多時會繞開，繞不開的在導航時提醒；來源是公開報導與民眾陳情，查詢日期 2026-12-22，Dcard、PTT 沒有找到針對頭份路段的討論</p>
  <div class="acts"><button class="btn tonal" id="ng-t" aria-expanded="${negOpen}">${ic('checklist')}${negOpen?'收起清單':'看清單與來源'}</button></div>`+
  (negOpen?NEG.map(n=>`<div class="ngr"${n.x!=null?` data-ng="${n.id}" role="button" tabindex="0" aria-label="在地圖上看 ${esc(n.n)}"`:''}><div class="nm">${esc(n.n)}${n.w?'':'<span class="tg">位置待確認</span>'}${n.old?'<span class="tg">舊資料</span>':''}</div><div class="sup">${esc(n.why)}</div><div class="lk">${n.s.map(i=>`<a href="${NEGS[i][1]}" target="_blank" rel="noopener">${ic('open_in_new')}${NEGS[i][0]}</a>`).join('')}</div></div>`).join(''):'')+`</div>`;
const banCard=()=>`<p class="sec" id="s-bn">騎車禁區</p><div class="card ng"><p class="sup">共 ${BAN.length} 段，都在頭份黃昏市場旁；${BANWHY}；2026-12-24 設定</p>`+
  BAN.map(b=>`<div class="ngr" data-bn="${b.id}" role="button" tabindex="0" aria-label="在地圖上看 ${esc(b.n)}"><div class="nm">${esc(b.n)}<span class="tg r">機車、腳踏車不走</span></div></div>`).join('')+`</div>`;
function paneRoutes(el){
  if(NAV.on||NAV.loading){paneNav(el);return}
  el.innerHTML=`<div class="hd"><div><h2>通勤與往返路線</h2><p class="sup">今天 ${hm(SUN.dusk)} 天黑，騎車請在天黑前出發</p></div></div>
  <div class="seg" role="group" aria-label="交通工具"><button data-m="foot" class="${S.rmode==='foot'?'on':''}">${ic('directions_walk')}步行</button><button data-m="car" class="${S.rmode==='car'?'on':''}">${ic('two_wheeler')}機車</button><button data-m="bike" class="${S.rmode==='bike'?'on':''}">${ic('directions_bike')}腳踏車</button></div>`+moveCard()+
  PAIRS.map(([a,b],i)=>{const k=a+'-'+b,rv=S.dir[k]?1:0,r=rv?RT(b,a):RT(a,b);return (PSEC[i]?`<p class="sec">${PSEC[i]}</p>`:'')+`<div class="rc${S.route&&S.route.id===r.id?' on':''}" data-r="${r.id}" role="button" tabindex="0"><h4>${RN[r.a]}${ic('chevron_right')}${RN[r.b]}</h4>
   <div class="seg dir" role="group" aria-label="方向"><button data-dir="${k}:0" class="${rv?'':'on'}">往 ${RN[b]}</button><button data-dir="${k}:1" class="${rv?'on':''}">往 ${RN[a]}</button></div>
   <div class="tm"><div><b>${Math.round(r.foot.dist/wkV())} 分</b><span>${ic('directions_walk')}${(r.foot.dist/1000).toFixed(1)} km</span></div><div><b>${motoMin(r)} 分</b><span>${ic('two_wheeler')}${(r.car.dist/1000).toFixed(1)} km</span></div><div><b>${Math.round(r.bike.dur/60)} 分</b><span>${ic('directions_bike')}${(r.bike.dist/1000).toFixed(1)} km</span></div></div>
   <div class="tags" style="margin:0 0 12px">${safeTags(rinf(r[S.rmode].g),S.rmode==='car'?'moto':S.rmode)}</div>
   <div class="acts" style="margin-top:0"><button class="btn fill" data-nv="foot">${ic('directions_walk')}步行導航</button><button class="btn tonal" data-nv="moto">${ic('two_wheeler')}機車導航</button><button class="btn tonal" data-nv="bike">${ic('directions_bike')}腳踏車導航</button><a class="btn outl" href="${gmr(r,S.rmode==='bike'?'bicycling':S.rmode==='foot'?'walking':'two-wheeler')}" target="_blank" rel="noopener">${ic('open_in_new')}Google 地圖</a></div></div>`}).join('')+
  banCard()+negCard()+`<p class="note">機車與腳踏車的路線不走市場禁區；路線由 OpenStreetMap 路網計算，避開高速公路與快速道路，繞路不多時改走事故較少的路，並繞開新聞與民眾反映的問題路口；淡黃色圓點是推薦走的路口：有紅綠燈，警政署 ${X.meta.period}受傷事故 2 件以下、沒有行人事故，也不在新聞問題名單；地圖不再把易肇事路段塗紅，導航時仍會提醒；機車時間以市區均速 25 km/h 估算，紅燈多時會更久；公教路52巷在地圖上的位置是推算的；開了定位時，導航會從你現在的位置出發</p>`;
  $('#ng-t').onclick=()=>{negOpen=!negOpen;renderPane();if(negOpen)$('#s-ng').scrollIntoView({block:'start'})};
  $$('#pane [data-ng]').forEach(b=>{const f=e=>{if(e.target.closest('a'))return;const n=NEG.find(x=>x.id===b.dataset.ng);S.route=null;if(!wide.matches)setSheet('peek');animTo({x:n.x,y:n.y,z:Math.max(S.z,1.4)})};b.onclick=f;b.onkeydown=e=>{if(e.key==='Enter')f(e)}});
  $$('#pane [data-bn]').forEach(b=>{const f=()=>{const n=BAN.find(x=>x.id===b.dataset.bn);S.route=null;if(!wide.matches)setSheet('peek');animTo({x:n.x,y:n.y,z:Math.max(S.z,1.4)})};b.onclick=f;b.onkeydown=e=>{if(e.key==='Enter')f()}});
  $$('#pane [data-m]').forEach(b=>b.onclick=()=>{S.rmode=b.dataset.m;renderPane();S.route?fitRoute(S.route):CMP()?fitCmp():draw()});
  $$('#pane [data-cmp]').forEach(b=>b.onclick=()=>{S.cmp=b.dataset.cmp;renderPane();CMP()?fitCmp():draw()});
  $('#mv-map').onclick=()=>{const on=!(S.cmpOn&&!S.route);S.cmpOn=on;S.route=null;S.sel=null;renderPane();if(on){if(SH==='full')setSheet('half');fitCmp()}else draw()};
  $$('#pane [data-dir]').forEach(b=>b.onclick=()=>{const [k,v]=b.dataset.dir.split(':'),[x,y]=k.split('-'),was=S.route&&[x,y].includes(S.route.a)&&[x,y].includes(S.route.b);S.dir[k]=+v;if(was)S.route=+v?RT(y,x):RT(x,y);renderPane();was?fitRoute(S.route):draw()});
  $$('#pane [data-nv]').forEach(b=>b.onclick=()=>{const r=RTD.routes.find(x=>x.id===b.closest('.rc').dataset.r);navStart(byId(RMAP[r.b]),b.dataset.nv,false,byId(RMAP[r.a]))});
  const pick=c=>{S.route=RTD.routes.find(r=>r.id===c.dataset.r);S.sel=null;renderPane();if(SH==='full')setSheet('half');fitRoute(S.route)};
  $$('#pane .rc').forEach(c=>{c.onclick=e=>{if(!e.target.closest('a,button'))pick(c)};c.onkeydown=e=>{if(e.key==='Enter'&&e.target===c)pick(c)}});
}
