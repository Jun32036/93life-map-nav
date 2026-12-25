function homeCards(){
  const now=new Date(),left=Math.round((SUN.dusk-now)/6e4),pre=now<SUN.dawn,night=left<0||pre;
  const td=store.get('tf6-todo',{}),tn=TODO.filter(([k])=>td[k]).length,kd=nextKey(now),tr=nextTrash(now);
  const dc=(attr,t,v,c,i,al)=>`<button class="dc${al?' al':''}" ${attr}><b>${t}</b><strong>${v}</strong><span>${c}</span>${ic(i)}</button>`;
  return `<div class="qa" role="group" aria-label="快速功能"><button id="nav-home">${ic('home')}<span>回租屋處</span></button><button id="nav-loc"${GPS.on&&GPS.follow?' class="on"':''}>${ic('my_location')}<span>我的位置</span></button><button data-tab="routes">${ic('two_wheeler')}<span>通勤路線</span></button><button data-tab="gear">${ic('backpack')}<span>裝備清單</span></button></div>
  <p class="sec">今日資訊</p><div class="dyn">`+
  dc('data-tab="daily"',pre?'天亮時間':'天黑時間',hm(pre?SUN.dawn:SUN.dusk),pre?'天亮前不出門':night?'已天黑，待在房內':'還有 '+(left>=60?Math.floor(left/60)+' 小時 ':'')+left%60+' 分',pre||night?'nights_stay':'wb_twilight',night||left<60)+
  (tr?dc(`data-sel="${tr.id}"`,'倒垃圾',tr.v,tr.c,'delete'):'')+
  dc('data-tab="rental" data-j="s-todo"','入住待辦',`${tn} / ${TODO.length}`,tn===TODO.length?'全部完成':`還有 ${TODO.length-tn} 項`,'flag')+
  (kd?dc('data-tab="rental" data-j="s-ls"','重要日期',kd[0]===0?'今天':kd[0]+' 天後',kd[1].slice(5).replace('-','/')+' '+kd[2],'calendar_month'):'')+`</div>`+walkCard()}
let wkOpen=false;
const wkSum=()=>{const d=wkV()*WMIN,n=P.filter(p=>wkIn(p)&&!isRare(p)&&!p.mq).length,v2=wkV2();return `<strong>${Math.round(d)} m</strong><span>約 ${Math.round(d/wkSt()).toLocaleString()} 步｜圈內 ${n} 個據點</span>`+(v2?`<span>邁開步伐（步長約 ${Math.round(wkHt()*.415)} 公分）可到 ${Math.round(v2*WMIN)} m，虛線圈</span>`:'')};
function walkCard(){const f=(k,l,st)=>`<label>${l}<input id="wk-${k}" data-wk="${k}" type="number" inputmode="decimal" min="0" step="${st}" value="${esc(WLK[k])}"></label>`;
  return `<p class="sec">走路 ${WMIN} 分鐘生活圈</p><div class="card wk"><div class="wks" id="wk-s">${wkSum()}</div>
  <div class="acts"><button class="btn ${WLK.ring?'fill':'tonal'}" id="wk-ring" aria-pressed="${WLK.ring}">${ic('explore')}${WLK.ring?'隱藏圓圈':'顯示圓圈'}</button><button class="btn tonal" id="wk-list">${ic('directions_walk')}只看圈內</button><button class="btn tonal" id="wk-set" aria-expanded="${wkOpen}">${ic('build')}步行資料</button></div>
  ${wkOpen?`<div class="lgf">${f('sp','步行速度 公里/小時','0.1')}${f('st','步長 公分','1')}${f('ht','身高 公分','1')}</div><p class="note" style="margin:4px 0 8px">預設值取自 iPhone 健康 App 2026-12-21 的讀數；數字改了，圓圈與各地點的分鐘數會跟著變</p>`:''}</div>`}
function walkWire(){
  if(!$('#wk-ring'))return;
  $('#wk-ring').onclick=()=>{WLK.ring=!WLK.ring;store.set('tf7-walk',WLK);renderPane();draw()};
  $('#wk-list').onclick=()=>{S.cat='w10';S.q='';$('#q').value='';$('#qx').classList.remove('on');S.sel=null;if(!WLK.ring){WLK.ring=true;store.set('tf7-walk',WLK)}renderChips();renderPane();{const h=$$('#pane>.sec').pop();h&&h.scrollIntoView({block:'start'})}const r=wkV()*WMIN/DETOUR;animTo({x:0,y:0,z:clampZ(Math.min(W*.42/r,Math.max(120,Hh-topPad-botPad)*.42/(r*S.tilt)))})};
  $('#wk-set').onclick=()=>{wkOpen=!wkOpen;renderPane()};
  $$('#pane [data-wk]').forEach(x=>{x.oninput=()=>{WLK[x.dataset.wk]=x.value;store.set('tf7-walk',WLK);PROF.foot[3]=wkV()/60;$('#wk-s').innerHTML=wkSum();draw()};x.onblur=()=>setTimeout(renderPane,0)})}
function paneExplore(el){
  const p=S.sel&&S.sel.id!=='home'?S.sel:null;
  const list=P.filter(x=>x.id!=='home'&&x.id!==(p&&p.id)&&match(x)).sort((a,b)=>(a.closed||0)-(b.closed||0)||a.d-b.d);
  let top;
  if(MIS&&!NAV.g&&!NAV.loading)top=misBrief();
  else if(MQ&&!p&&!S.q)top=mainBrief();
  else if(p){
    const rr=isRare(p),alt=rr&&!(p.id in RARE)?rareAlt(p):null;
    const tags=(rr?'<span class="tg">少去</span>':'')+(wkIn(p)?`<span class="tg g">走路 ${WMIN} 分內</span>`:'')+(p.core?'<span class="tg b">核心據點</span>':'')+(p.h24?'<span class="tg g">24 小時</span>':'')+(p.t?`<span class="tg">${p.t}</span>`:'')+(p.closed?'<span class="tg r">暫停開放</span>':'')+(p.mq?'<span class="tg b">主線任務用</span>':'')+(p.tbc?'<span class="tg y">待現場確認</span>':'')+(p.night?'<span class="tg r">夜間不用</span>':'')+(p.ap?'<span class="tg y">位置約略</span>':'');
    top=`<div class="card pc"><div class="hd"><div><h2>${esc(p.n)}</h2><p class="sup">${CN[p.c]}｜${esc(p.a)}</p></div><button class="icb" id="desel" aria-label="關閉這個地點">${ic('close')}</button></div>
    <p style="margin-top:6px">${esc(p.note)}</p><p class="sup">步行 ${fmtD(wkDist(p))}，約 ${wkMin(p)} 分、${Math.round(wkDist(p)/wkSt()).toLocaleString()} 步｜直線 ${fmtD(p.d)}</p>
    <div class="acts"><button class="btn fill" data-nav="foot">${ic('directions_walk')}步行導航</button><button class="btn tonal" data-nav="moto">${ic('two_wheeler')}機車</button><button class="btn tonal" data-nav="bike">${ic('directions_bike')}腳踏車</button><button class="btn tonal" id="nav-back">${ic('home')}回租屋處</button><button class="btn tonal" id="orbit">${ic('360')}環繞看看</button><a class="btn outl" href="${gm(p,'walking')}" target="_blank" rel="noopener">${ic('open_in_new')}Google 地圖</a>${svA(svP(p),'sv-p','看街景')}${gmBtn(p)}</div>${gmFrame(p)}
    ${tags?`<div class="tags">${tags}</div>`:''}${alt?`<p class="note" id="rare-why">走路超過 ${WMIN} 分鐘，圈內已有同品牌的${esc(alt.n)}（${wkMin(alt)} 分），所以預設收起</p>`:''}<div class="acts" style="margin-top:10px">${NAV.on&&!NAV.fb&&p.id!==NAV.dest.id?(NAV.via.some(v=>v.id===p.id)?`<button class="btn tonal" id="via-rm">${ic('remove')}移除中繼點</button>`:`<button class="btn fill" id="via-add">${ic('add')}加為中繼點</button>`):''}<button class="btn tonal" id="rare-b" aria-pressed="${rr}">${ic(rr?'star':'history')}${rr?'恢復常去':'標為少去'}</button></div>${p.src?`<p class="note">資料來源：${esc(p.src)}${p.url?`｜<a href="${p.url}" target="_blank" rel="noopener">開啟來源</a>`:''}</p>`:''}</div>`;
  }else top=(S.q?'':misBoard()+'<p class="sec">租屋處</p>')+`<div class="hd"><div><h2>自強路93號</h2><p class="sup">詠康居社區｜${P.filter(x=>x.id!=='home'&&!isRare(x)&&!x.mq).length} 個生活據點${P.some(isRare)?`，另收起 ${P.filter(isRare).length} 個少去的`:''}</p></div></div><div class="acts"><button class="btn tonal" id="orbit">${ic('360')}環繞看看租屋處</button>${svA(svP(byId('home')),'sv-p','看街景')}</div>`+(S.q?'':homeCards());
  const hdr=S.q?`「${esc(S.q)}」找到 ${list.length} 個地點`:`${p?'其他':''}${S.cat==='all'?'':CATS[S.cat][0]}地點，由近到遠`;
  el.innerHTML=top+`<p class="sec">${hdr}</p>`+(list.length?list.map(x=>`<button class="li${x.closed?' off':''}" data-id="${x.id}">${av(x)}<span class="t"><b>${esc(x.n)}</b><span class="sup">${isRare(x)?'少去｜':''}${esc(x.note)}</span></span><span class="tr"><b>${wkMin(x)} 分</b><small>${fmtD(wkDist(x))}</small></span></button>`).join(''):`<div class="empty">找不到符合的地點<br>換個關鍵字，或清除搜尋看全部<br><button class="btn outl" id="clr" style="margin-top:12px;padding:0 20px">清除搜尋</button></div>`)+
  (!S.q&&rareN()?`<div class="acts rare"><button class="btn tonal" id="rare-t" aria-expanded="${rareOn}">${ic('history')}${rareOn?'收起':'顯示'}少去的 ${rareN()} 間</button></div>`:'')+
  `<p class="note">走路超過 ${WMIN} 分鐘、圈內已有同品牌門市的店家預設收起，任何地點都可以在它的卡片標為少去或恢復；分鐘數依實際步行路線的距離與你的步行速度計算；地圖上的圓圈是把 10 分鐘的路程除以 1.25 倍繞路換成直線半徑，只是估算；標示「位置約略」的點是用門牌推算</p>`;
  $$('#pane .li').forEach(b=>b.onclick=()=>select(b.dataset.id,true));
  $$('#pane [data-mis]').forEach(b=>b.onclick=()=>misPick(b.dataset.mis));mainWire();
  $('#mis-pick')&&($('#mis-pick').onclick=()=>{setSheet('full');const h=$$('#pane>.sec').pop();h&&h.scrollIntoView({block:'start'})});
  $('#mis-x')&&($('#mis-x').onclick=()=>{MIS=null;gmOpen=false;S.sel=null;renderPane();draw()});
  $$('#pane [data-mnav]').forEach(b=>b.onclick=()=>navStart(MIS.p,b.dataset.mnav));
  {const e=$('#gm-e');if(e&&e.tagName==='BUTTON')e.onclick=()=>{gmOpen=!gmOpen;renderPane()}}
  $('#via-add')&&($('#via-add').onclick=()=>viaAdd(p));
  $('#via-rm')&&($('#via-rm').onclick=()=>{go('routes');viaDel(NAV.via.findIndex(v=>v.id===p.id))});
  $('#rare-t')&&($('#rare-t').onclick=()=>{rareOn=!rareOn;renderPane();draw()});
  $('#rare-b')&&($('#rare-b').onclick=()=>{const v=!isRare(p);if(v===rareAuto(p))delete RARE[p.id];else RARE[p.id]=v;store.set('tf8-rare',RARE);toast(v?`已標為少去：${p.n}`:`已恢復：${p.n}`);renderPane();draw()});
  $('#orbit')&&($('#orbit').onclick=()=>orbit(p||byId('home')));
  $$('#pane [data-nav]').forEach(b=>b.onclick=()=>navStart(p,b.dataset.nav));
  $('#nav-home')&&($('#nav-home').onclick=()=>navStart(byId('home'),NAV.mode));
  $('#nav-loc')&&($('#nav-loc').onclick=locate);
  $$('#pane [data-tab]').forEach(b=>b.onclick=()=>{const j=b.dataset.j;go(b.dataset.tab);$('#pane').scrollTop=0;if(SH==='peek')setSheet('half');if(j)requestAnimationFrame(()=>{const t=$('#'+j);t&&t.scrollIntoView({block:'start'})})});
  $$('#pane [data-sel]').forEach(b=>b.onclick=()=>select(b.dataset.sel,true));
  walkWire();
  $('#nav-back')&&($('#nav-back').onclick=()=>navStart(byId('home'),NAV.mode,false,p));
  $('#desel')&&($('#desel').onclick=()=>{S.sel=null;gmOpen=false;renderPane();draw()});
  $('#clr')&&($('#clr').onclick=()=>$('#qx').click());
}
