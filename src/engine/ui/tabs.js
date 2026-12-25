/* ---------- 篩選、搜尋、分頁 ---------- */
function renderChips(){$('#chips').innerHTML=Object.entries(CATS).map(([k,[l,i]])=>`<button class="chip${i?'':' noic'}${S.cat===k&&!S.q?' on':''}" data-c="${k}">${i?ic(i):''}${l}</button>`).join('');
  $$('#chips .chip').forEach(b=>b.onclick=()=>{S.cat=b.dataset.c;S.q='';$('#q').value='';$('#qx').classList.remove('on');S.route=null;renderChips();go('explore');draw()})}
$('#q').addEventListener('input',e=>{S.q=e.target.value.trim();$('#qx').classList.toggle('on',!!S.q);S.route=null;S.sel=null;renderChips();go('explore');draw();if(SH==='peek')setSheet('half')});
$('#qx').onclick=()=>{S.q='';$('#q').value='';$('#qx').classList.remove('on');renderChips();renderPane();draw()};
function go(t){tab=t;store.set('tf3-tab',t);try{history.replaceState(null,'','#'+t)}catch(e){}$$('#nav button').forEach(b=>{const on=b.dataset.t===t;b.classList.toggle('on',on);on?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current')});renderPane()}
$$('#nav button').forEach(b=>b.onclick=()=>{const same=b.dataset.t===tab&&!wide.matches&&!NAV.on;go(b.dataset.t);$('#pane').scrollTop=0;if(SH==='peek')setSheet('half');else if(same)setSheet('peek')});
addEventListener('hashchange',()=>{const h=location.hash.slice(1);if(TABS.includes(h)&&h!==tab)go(h)});
function select(id,fly){
  if(!NAV.g&&!NAV.loading)MIS=null;gmOpen=false;
  S.sel=byId(id);S.route=null;go('explore');$('#pane').scrollTop=0;
  if(SH==='peek')setSheet('half');
  if(fly)animTo({x:S.sel.x*.6,y:S.sel.y*.6,z:Math.max(Math.min(S.z,1.2),S.sel.d>1500?.22:S.sel.d>700?.4:.9)});else draw();
}

