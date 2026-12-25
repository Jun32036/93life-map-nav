function misBrief(){const p=MIS.p,home=p.id==='home',wh=wxHint('moto');
  const tv=Object.entries(PROF).map(([m,q])=>{const e=est(p,m);return `<button data-mnav="${m}" aria-label="${m==='foot'?'走路':q[1]}，約 ${e.min} 分">${ic(q[2])}<b>${m==='foot'?'走路':q[1]}</b><strong>${e.min} 分</strong><small>${fmtD(e.d)}</small></button>`}).join('');
  return `<div class="card pc mb"><div class="hd"><div><p class="mk">任務</p><h2 id="mis-t">${esc(MIS.t)}</h2><p class="sup">${esc(home?'自強路93號':p.n)}｜${esc(p.a)}</p></div><button class="icb" id="mis-x" aria-label="放棄這個任務">${ic('close')}</button></div>
  ${MIS.why?`<p style="margin-top:6px">${esc(MIS.why)}</p>`:''}<p class="sec" style="margin-left:0">選交通工具就出發</p><div class="tv" role="group" aria-label="交通工具">${tv}</div>${wh?`<div class="hint" id="mis-wx">${ic('umbrella')}<span>${wh}</span></div>`:''}
  <div class="acts">${home?'':gmBtn(p)}<a class="btn outl" id="gm-d" href="${gmGo(p)}" target="_blank" rel="noopener">${ic('open_in_new')}交給 Google 地圖導航</a>${svA(svP(p),'sv-p','看街景')}</div>${home?'':gmFrame(p)}<p class="note">時間是估計；出發後會依路網算出實際路線，左轉越少越好</p></div>`}
function misPick(k){const x=missions(new Date()).L.find(x=>x.k===k);if(!x)return;MIS={k:x.k,t:x.t,p:x.p,why:x.why};gmOpen=false;S.route=null;S.sel=x.p.id==='home'?null:x.p;$('#pane').scrollTop=0;if(SH==='peek')setSheet('half');renderPane();
  if(x.p.id!=='home')animTo({x:x.p.x*.6,y:x.p.y*.6,z:Math.max(Math.min(S.z,1.2),x.p.d>1500?.22:x.p.d>700?.4:.9)});else draw()}
function stamp(t,n){const o=$('#stamp');o&&o.remove();const e=document.createElement('div');e.id='stamp';e.setAttribute('role','status');e.innerHTML=`任務完成<small>${esc(t)}｜今天第 ${n} 個</small>`;$('#mapw').appendChild(e);setTimeout(()=>e.remove(),2400)}
function misDone(){const m=MIS;if(!m)return;const now=new Date(),lg=misDay(now);if(!lg.done.includes(m.k))lg.done.push(m.k);lg.n++;
  if(MLOG.last!==lg.d){MLOG.streak=MLOG.last===ymd(new Date(now-864e5))?(MLOG.streak||0)+1:1;MLOG.last=lg.d}
  store.set('tf11-mis',MLOG);navEnd();S.sel=null;go('explore');$('#pane').scrollTop=0;stamp(m.t,lg.n);say('任務完成')}
