/* ---------- 啟動 ---------- */
const hot=window.claude?.hot;
hot?.snapshot?.(()=>({tab,cat:S.cat,q:S.q,sel:S.sel?.id,route:S.route?.id,rmode:S.rmode,sh:SH,cmp:S.cmp,cmpOn:S.cmpOn}));
function start(d){
  d=d||{};
  if(d.cat&&CATS[d.cat])S.cat=d.cat;
  if(d.q){S.q=d.q;$('#q').value=d.q;$('#qx').classList.add('on')}
  if(d.sel)S.sel=byId(d.sel)||null;
  if(['car','bike','foot'].includes(d.rmode))S.rmode=d.rmode;
  if(d.route)S.route=RTD.routes.find(r=>r.id===d.route)||null;
  if(d.cmp==='tf'||d.cmp==='zn')S.cmp=d.cmp;S.cmpOn=!!d.cmpOn;
  if(['peek','half','full'].includes(d.sh))SH=d.sh;else if(!wide.matches&&stageH()<480)SH='peek';
  const h=location.hash.slice(1);if(TABS.includes(h))tab=h;else if(TABS.includes(d.tab))tab=d.tab;
  renderChips();SUN=sunTimes(new Date());go(tab);renderSun();applyLayout();wxLoad();setInterval(wxLoad,18e5);
  /* 進場運鏡：每個分頁工作階段只播一次 */
  if(!RM.matches&&!NAV.on){let seen=1;try{seen=sessionStorage.getItem('tf9-intro');sessionStorage.setItem('tf9-intro','1')}catch(e){}
    if(!seen){const v={z:S.z,rot:S.rot,tilt:S.tilt};S.z=v.z*.45;S.rot=v.rot-.9;S.tilt=1;animTo(v,1300,{spin:1,arc:false,lin:1})}}
}
hot?.ready?hot.ready(start):start(hot?.data??{});
