function paneRental(el){
  const cs=store.get('tf-checks',{}),n=()=>CHECKS.filter((_,i)=>cs[i]).length;
  const bs=Object.assign(Object.fromEntries(FIELDS.map(f=>[f.k,f.v])),store.get('tf-budget',{}));
  const td=store.get('tf6-todo',{});
  el.innerHTML=`<div class="hd"><div><h2>租屋處與簽約</h2><p class="sup">自強路93號｜詠康居社區 3 樓 B 房</p></div></div>
  <div class="acts" style="margin-top:4px">${[['s-todo','入住待辦'],['s-fact','房屋資料'],['s-his','出租紀錄'],['s-chk','看房檢查'],['s-bud','每月花費'],['s-log','居住紀錄']].map(([j,t])=>`<button class="btn tonal" data-j="${j}" style="padding:0 18px">${t}</button>`).join('')}</div>
  <h3 id="s-todo">${ic('flag')}入住待辦<span class="sup" id="tc" style="margin-left:auto"></span></h3>${TODO.map(([k,t,d])=>`<label class="ck row td${td[k]?' dn':''}"><input class="cb" type="checkbox" data-td="${k}"${td[k]?' checked':''}><span>${t}${d?`，${d.slice(5).replace('-','/')} 前`:''}</span></label>`).join('')}
  <h3 id="s-fact">${ic('info')}房屋資料</h3><p class="note" style="margin-top:0">點標籤可以改成你實際確認的程度</p><div id="fx"></div>
  <h3 id="s-his">${ic('history')}出租紀錄</h3>${[0,1].map(g=>`<div class="sec">${g?'相近物件，門牌未公開':'廣告標示自強路93號'}</div>`+RHIST.filter(h=>h.g===g).map(h=>`<div class="rh"><b>${h.r?money(h.r):'租金待核'}</b><span class="sup">｜${h.f}｜${h.p} 坪</span><span class="tg${g?'':' y'}">${g?'尚待確認':'廣告資訊'}</span><span class="sup" style="display:block">${h.n}</span><a href="https://rent.591.com.tw/${h.id}" target="_blank" rel="noopener">${ic('open_in_new')}591 編號 ${h.id}</a></div>`).join('')).join('')}<p class="note">來源：2026-12-18 調查報告彙整的 591 廣告；租金是開價，591 頁面未能開啟核對，相近物件不一定同棟</p>
  <h3 id="s-chk">${ic('checklist')}看房與簽約檢查<span class="sup" id="cc" style="margin-left:auto">${n()} / ${CHECKS.length}</span></h3><div class="pg"><i id="cb" style="width:${n()/CHECKS.length*100}%"></i></div>
  ${CHECKS.map((c,i)=>`<label class="ck row${cs[i]?' dn':''}"><input class="cb" type="checkbox" id="c-${i}" data-i="${i}"${cs[i]?' checked':''}><span>${c}</span></label>`).join('')}
  <h3 id="s-bud">${ic('payments')}每月花費試算</h3><div class="tot"><span>每月預估支出</span><strong id="bt"></strong><span id="bl"></span></div>
  ${FIELDS.map(f=>`<div class="fd"><label for="f-${f.k}">${f.l}<span id="lb-${f.k}"></span></label>${f.t==='range'?`<input id="f-${f.k}" type="range" data-k="${f.k}" min="${f.min}" max="${f.max}" step="${f.step}" value="${bs[f.k]}">`:`<input id="f-${f.k}" type="number" inputmode="numeric" data-k="${f.k}" value="${bs[f.k]}"><span class="sup">${f.u}</span>`}</div>`).join('')}<p class="note">電費照自己房間的電錶，兩個月收一次；每度 3.8 元是試算值，單價待確認；電信費以下為估算，可自行調整</p>
  <h3 id="s-log">${ic('folder')}居住紀錄</h3><p class="note" style="margin-top:0">紀錄只存在這台裝置的瀏覽器，不會上傳</p><div id="lgx"></div>
  <h3 id="s-ls">${ic('event_note')}租約</h3><div id="lsx"></div>
  <div class="lk" style="margin-top:14px"><a href="#" id="bk-out" role="button">${ic('download')}匯出備份</a><a href="#" id="bk-in" role="button">${ic('upload')}匯入備份</a><input type="file" id="bk-f" accept="application/json,.json" hidden></div><div class="bkx" id="bk-x" hidden><textarea id="bk-t" aria-label="備份文字" spellcheck="false"></textarea><button class="btn tonal" id="bk-p" style="padding:0 20px">從文字匯入</button></div>`;
  $$('#pane [data-j]').forEach(b=>b.onclick=()=>$('#'+b.dataset.j).scrollIntoView({behavior:'smooth',block:'start'}));
  const drawT=()=>{$('#tc').textContent=`${TODO.filter(([k])=>td[k]).length} / ${TODO.length}`};drawT();
  $$('#pane .row.td input').forEach(x=>x.onchange=()=>{td[x.dataset.td]=x.checked;x.parentElement.classList.toggle('dn',x.checked);store.set('tf6-todo',td);drawT()});
  $$('#pane .row:not(.td) input').forEach(x=>x.onchange=()=>{cs[x.dataset.i]=x.checked;x.parentElement.classList.toggle('dn',x.checked);store.set('tf-checks',cs);$('#cc').textContent=`${n()} / ${CHECKS.length}`;$('#cb').style.width=n()/CHECKS.length*100+'%'});
  const drawB=()=>{FIELDS.forEach(f=>{$('#lb-'+f.k).textContent=f.t==='range'?`${bs[f.k]} ${f.u}`:''});const L=[['租金',+bs.rent],['電費',bs.kwh*bs.rate],['洗衣',bs.wash*bs.washFee],['機車油錢',+bs.fuel],['餐費',bs.food*30],['電信費',+bs.tel],['日用品',+bs.daily],['機車保養',+bs.moto],['醫療與雜支',+bs.med],['娛樂與訂閱',+bs.fun],['設備準備金',+bs.rsv]],T=L.reduce((a,[,v])=>a+v,0);$('#bt').textContent=money(T);$('#bl').innerHTML=L.map(([k,v])=>`<div><span>${k}</span><span>${money(v)}</span></div>`).join('')+`<div><span>一年</span><span>${money(T*12)}</span></div>`+(bs.inc>0?`<div><span>月收入扣掉支出</span><span>${money(bs.inc-T)}</span></div>`:'')};
  $$('#pane .fd input').forEach(x=>x.oninput=()=>{bs[x.dataset.k]=parseFloat(x.value)||0;store.set('tf-budget',bs);drawB()});
  drawB();
  const evs=store.get('tf6-ev',{}),evOf=f=>EV.find(e=>e[0]===(evs[f.id]||f.ev));
  const drawF=()=>{$('#fx').innerHTML=FACTS.map(f=>{const e=f.ev&&evOf(f);return `<div class="fact">${ic(f.i)}<div><b>${f.t}${e?`<button class="tg ev ${e[2]}" data-f="${f.id}" aria-label="${f.t}的確認程度：${e[1]}，點一下切換">${e[1]}</button>`:''}</b><span class="sup">${f.d}</span>${f.src?`<span class="sup src">來源：${f.u?`<a href="${f.u}" target="_blank" rel="noopener">${f.src}</a>`:f.src}</span>`:''}</div></div>`}).join('');
    $$('#fx .ev').forEach(b=>b.onclick=()=>{const f=FACTS.find(x=>x.id===b.dataset.f),i=EV.indexOf(evOf(f));evs[f.id]=EV[(i+1)%EV.length][0];store.set('tf6-ev',evs);drawF()})};
  drawF();
  const lg=store.get('tf6-log',{}),today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
  const fld=(f,v,p)=>`<label${f.w?' class="w"':''}>${f.l}${f.o?`<select data-k="${f.k}">${f.o.map(o=>`<option${o===v?' selected':''}>${o}</option>`).join('')}</select>`:`<input data-k="${f.k}" type="${f.d?'date':f.n?'number':'text'}"${f.n?' inputmode="decimal" min="0" step="any"':''}${f.ph?` placeholder="${f.ph}"`:''} value="${esc(v??'')}" id="${p}-${f.k}">`}</label>`;
  let lt=LOGT[0].k;
  const drawL=()=>{const T=LOGT.find(t=>t.k===lt),a=(lg[lt]||[]).slice().sort((x,y)=>x.d<y.d?1:-1);
    $('#lgx').innerHTML=`<div class="seg lt" role="tablist">${LOGT.map(t=>`<button role="tab" aria-selected="${t.k===lt}" class="${t.k===lt?'on':''}" data-lt="${t.k}">${ic(t.i)}${t.t}${(lg[t.k]||[]).length?' '+lg[t.k].length:''}</button>`).join('')}</div>
    <div class="lgf">${fld({k:'d',l:'日期',d:1},today(),'lg')}${T.f.map(f=>fld(f,f.o?f.o[0]:'','lg')).join('')}${fld({k:'note',l:'備註',w:1},'','lg')}</div><button class="btn tonal" id="lg-add" style="padding:0 20px 0 14px">${ic('add')}新增${T.t}紀錄</button>
    <div style="margin-top:8px">${a.length?a.map(e=>`<div class="lge"><div><b>${esc(e.d)}</b><span class="sup" style="display:block">${esc(T.s(e))}${e.note?'｜'+esc(e.note):''}</span></div><button data-del="${e.id}" aria-label="刪除 ${esc(e.d)} 的${T.t}紀錄">${ic('delete')}</button></div>`).join(''):`<p class="sup">還沒有${T.t}紀錄</p>`}</div>`;
    $$('#lgx [data-lt]').forEach(b=>b.onclick=()=>{lt=b.dataset.lt;drawL()});
    $('#lg-add').onclick=()=>{const e={id:Date.now().toString(36)};$$('#lgx .lgf [data-k]').forEach(x=>{const v=x.value.trim();e[x.dataset.k]=x.type==='number'?(parseFloat(v)||0):v});if(!e.d)e.d=today();(lg[lt]||(lg[lt]=[])).push(e);store.set('tf6-log',lg);drawL();toast('已新增'+T.t+'紀錄')};
    $$('#lgx [data-del]').forEach(b=>b.onclick=()=>{lg[lt]=(lg[lt]||[]).filter(e=>e.id!==b.dataset.del);store.set('tf6-log',lg);drawL()})};
  drawL();
  const ls=Object.assign({from:'2026-12-20',to:'2027-12-19',dep:18400},store.get('tf6-lease',{}));
  const drawS=()=>{const n=ls.to?Math.ceil((new Date(ls.to+'T00:00')-new Date(today()+'T00:00'))/864e5):null;$('#ls-d').textContent=n==null||isNaN(n)?'填入到期日後會顯示剩餘天數':n>=0?`距離到期還有 ${n} 天`:`已到期 ${-n} 天`};
  const dd=d=>Math.round((new Date(d+'T00:00')-new Date(today()+'T00:00'))/864e5),rd=(()=>{const n=new Date();if(n.getDate()>10)n.setMonth(n.getMonth()+1,10);else n.setDate(10);return n.getFullYear()+'-'+String(n.getMonth()+1).padStart(2,'0')+'-10'})();
  $('#lsx').innerHTML=`<div class="lgf">${LEASE.map(f=>fld(f,ls[f.k],'ls')).join('')}</div><p class="sup" id="ls-d"></p><div class="sec">重要日期</div>${KEYD.concat([[rd,'下一次繳租金，每月 10 日前']]).sort((a,b)=>a[0]<b[0]?-1:1).map(([d,t])=>{const n=dd(d);return `<div class="kd${n<0?' pa':n<=7?' so':''}"><b>${d}</b><span>${t}</span><i>${n<0?'已過':n===0?'今天':n+' 天後'}</i></div>`}).join('')}<p class="note">來源：2026-12-18 簽約時代管說明與錄音摘要；條文以手上的租約正本為準</p>`;
  $$('#lsx [data-k]').forEach(x=>x.oninput=()=>{ls[x.dataset.k]=x.type==='number'?(parseFloat(x.value)||0):x.value;store.set('tf6-lease',ls);drawS()});
  drawS();
  const bkGet=()=>{const o={};BKEYS.forEach(k=>{const v=store.get(k,null);if(v!=null)o[k]=v});return JSON.stringify(o)};
  const bkPut=t=>{try{const o=JSON.parse(t);let n=0;BKEYS.forEach(k=>{if(o[k]&&typeof o[k]==='object'){store.set(k,o[k]);n++}});if(!n)throw 0;document.activeElement?.blur?.();renderPane();toast('已匯入備份')}catch(e){toast('備份內容格式不正確')}};
  const bkTxt=t=>{$('#bk-x').hidden=false;const x=$('#bk-t');x.value=t;x.focus();if(t)x.select();x.scrollIntoView({block:'nearest'})};
  $('#bk-out').onclick=e=>{e.preventDefault();const t=bkGet();if(FRAMED){bkTxt(t);toast('已產生備份文字，全選複製後存起來');return}try{const u=URL.createObjectURL(new Blob([t],{type:'application/json'})),l=document.createElement('a');l.href=u;l.download='93life-backup-'+today()+'.json';document.body.appendChild(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(u),2000);toast('已匯出備份檔')}catch(err){bkTxt(t)}};
  $('#bk-in').onclick=e=>{e.preventDefault();if(FRAMED){bkTxt('');toast('貼上備份文字後按「從文字匯入」')}else $('#bk-f').click()};
  $('#bk-f').onchange=e=>{const f=e.target.files[0];if(f)f.text().then(bkPut,()=>toast('備份檔讀取失敗'))};
  $('#bk-p').onclick=()=>bkPut($('#bk-t').value);
}
