function paneGear(el){
  const st=store.get('tf-gear',{});
  const tot=()=>{let b=0,l=0;GEAR.forEach(([, ,a])=>a.forEach(g=>{if(!g.p||g.lv===0)return;st[g.id]?b+=g.p:l+=g.p}));return [b,l]};
  const [b,l]=tot(),lnk=(h,t)=>`<a href="${h}" target="_blank" rel="noopener">${ic('open_in_new')}${t}</a>`;
  el.innerHTML=`<div class="hd"><div><h2>高機動裝備</h2><p class="sup">電梯自二樓起，先走一層樓梯：單手拎得上樓、不插電也能用、退租一趟帶走</p></div></div>
  <div class="tiles"><div class="tile"><span class="sup">已購</span><b id="gb">${money(b)}</b></div><div class="tile"><span class="sup">待購，不含替代</span><b id="gl">${money(l)}+</b></div></div>`+
  GEAR.map(([i,sec,a,nt])=>`<h3>${ic(i)}${sec}</h3>${nt?`<p class="sup">${esc(nt)}</p>`:''}`+a.map(g=>`<div class="gi${st[g.id]?' bt':''}" data-id="${g.id}"><label class="ck"><input class="cb" type="checkbox" id="g-${g.id}" aria-label="已購 ${esc(g.n)}"${st[g.id]?' checked':''}></label><div class="m"><div class="nm">${esc(g.n)}<span class="tg ${LV[g.lv][1]}">${LV[g.lv][0]}</span></div><div class="sup">${esc(g.d)}</div>${g.c?`<div class="sup care">${ic('local_laundry_service')}<span>${esc(g.c)}</span></div>`:''}${g.p?`<div class="pz">${money(g.p)}</div>`:''}<div class="lk">${g.m?lnk(g.m,'momo 商品頁'):''}${g.ms?lnk(momoS(g.ms),'momo 搜尋'):''}${g.o?lnk(g.o,g.on):''}${lnk(spx(g.q),'蝦皮比價')}</div></div></div>`).join('')).join('')+
  `<p class="note">價格是查到當時的頁面價，會變動；「蝦皮比價」會開啟同款關鍵字的搜尋結果</p>`;
  $$('#pane .gi').forEach(r=>r.querySelector('input').onchange=e=>{st[r.dataset.id]=e.target.checked;r.classList.toggle('bt',e.target.checked);store.set('tf-gear',st);const [b,l]=tot();$('#gb').textContent=money(b);$('#gl').textContent=money(l)+'+'});
}
