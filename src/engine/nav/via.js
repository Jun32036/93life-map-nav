/* 自訂路線：在地圖上拖曳路線會產生中繼點，也可以把地點加為中繼點；依目的地與交通工具記在這台裝置 */
const VIAS=store.get('tf9-via',{}),VMAX=6;NAV.via=[];NAV.edit=false;NAV.cus=false;
let vhits=[],vc=null;
function legSteps(legs,vs){let s=legs[0].steps.slice();
  for(let i=1;i<legs.length;i++){const b=legs[i].steps,v=vs[i-1];if(s.length<2||!b.length)return null;
    const arr=s[s.length-1].maneuver,dep=b[0].maneuver;s=s.slice(0,-1);const last=s[s.length-1];
    if(v.id){s.push(Object.assign({},b[0],{maneuver:Object.assign({},dep,{type:'via'}),via:v.n}));s=s.concat(b.slice(1));continue}
    const t=((dep.bearing_after-arr.bearing_before+540)%360)-180,u=Math.abs(t);
    if(u<30&&(b[0].name||'')===(last.name||'')){s[s.length-1]=Object.assign({},last,{distance:last.distance+b[0].distance});s=s.concat(b.slice(1))}
    else s=s.concat([Object.assign({},b[0],{maneuver:Object.assign({},dep,{type:u<30?'new name':'turn',modifier:u<30?'straight':u>150?'uturn':u<55?(t>0?'slight right':'slight left'):t>0?'right':'left'})})],b.slice(1))}
  return s}
const viaKey=()=>NAV.dest.id+'|'+NAV.mode;
function saveVia(){if(NAV.via.length)VIAS[viaKey()]={o:NAV.o0.map(Math.round),v:NAV.via.map(v=>({x:Math.round(v.x),y:Math.round(v.y),ll:[+v.ll[0].toFixed(5),+v.ll[1].toFixed(5)],n:v.n,id:v.id}))};else delete VIAS[viaKey()];store.set('tf9-via',VIAS)}
const viaCopy=()=>NAV.via.map(v=>({...v}));
function navVia(prev){if(NAV.sim)simStop();NAV.viaPrev=prev;toast('正在重新規劃路線');return navStart(NAV.dest,NAV.mode,'via')}
function editSet(on){if(on&&NAV.fb){toast('連不上路線服務，現在不能調整路線');return}
  NAV.edit=on;$('#ed').hidden=!on;if(on){if(NAV.sim)simToggle();GPS.follow=false;gpsUI();if(!wide.matches)setSheet('peek');fitG(NAV.g)}renderPane();draw()}
function routeHit(x,y){const g=NAV.g;let b=null,q=proj(g[0],g[1],0);
  for(let i=2;i<g.length;i+=2){const p=proj(g[i],g[i+1],0),dx=p[0]-q[0],dy=p[1]-q[1],t=Math.max(0,Math.min(1,((x-q[0])*dx+(y-q[1])*dy)/(dx*dx+dy*dy||1))),d=Math.hypot(x-q[0]-dx*t,y-q[1]-dy*t);
    if(!b||d<b.d)b={d,s:NAV.cum[i/2-1]+(NAV.cum[i/2]-NAV.cum[i/2-1])*t};q=p}return b}
function vPick(x,y,touch){if(!NAV.on||!NAV.g||NAV.loading||NAV.fb)return null;let h=null,bd=touch?26:16;
  vhits.forEach(v=>{const d=Math.hypot(v[0]-x,v[1]-y);if(d<bd){bd=d;h={i:v[2],s:NAV.via[v[2]].at}}});
  if(!h){const r=routeHit(x,y);if(r&&r.d<(touch?20:10)&&r.s>=NAV.prog-5)h={i:-1,s:r.s}}return h}
function vAnch(c){const vs=NAV.via,g=NAV.g;let a=null,b=null;
  if(c.i>=0){for(let j=c.i-1;j>=0;j--)if(!vs[j].done){a=vs[j];break}for(let j=c.i+1;j<vs.length;j++)if(!vs[j].done){b=vs[j];break}}
  else vs.forEach(v=>{if(v.done)return;if(v.at<=c.s)a=v;else if(!b)b=v});
  return [a?[a.x,a.y]:[NAV.px,NAV.py],b?[b.x,b.y]:[g[g.length-2],g[g.length-1]]]}
function viaDrop(c,q){const [x,y]=unproj(q.x,q.y),ll=m2ll(x,y),prev=viaCopy();
  if(c.i>=0)NAV.via[c.i]={x,y,ll,n:'自訂點',at:NAV.via[c.i].at};
  else{if(NAV.via.filter(v=>!v.done).length>=VMAX){toast(`中繼點最多 ${VMAX} 個，先移除一個再拉`);return}
    let k=NAV.via.findIndex(v=>!v.done&&v.at>c.s);if(k<0)k=NAV.via.length;NAV.via.splice(k,0,{x,y,ll,n:'自訂點',at:c.s})}
  navVia(prev)}
function viaDel(i){const prev=viaCopy();NAV.via.splice(i,1);navVia(prev)}
function viaTap(i){if(NAV.edit)viaDel(i);else toast(`中繼點 ${i+1}｜${NAV.via[i].n}｜按住可以拖曳，在路線頁可以移除`)}
/* 把地點排進現有的順序裡，放在繞路最少的位置 */
function viaAdd(p){if(NAV.via.some(v=>v.id===p.id)){toast('這個地點已經是中繼點');return}
  if(NAV.via.filter(v=>!v.done).length>=VMAX){toast(`中繼點最多 ${VMAX} 個`);return}
  const prev=viaCopy(),g=NAV.g,act=NAV.via.map((v,i)=>[v,i]).filter(a=>!a[0].done),an=[[NAV.px,NAV.py],...act.map(a=>[a[0].x,a[0].y]),[g[g.length-2],g[g.length-1]]],D=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
  let bk=0,bd=1e12;for(let k=0;k<an.length-1;k++){const d=D(an[k],[p.x,p.y])+D([p.x,p.y],an[k+1])-D(an[k],an[k+1]);if(d<bd){bd=d;bk=k}}
  NAV.via.splice(bk<act.length?act[bk][1]:NAV.via.length,0,{x:p.x,y:p.y,ll:p.ll,n:p.n,id:p.id,at:0});
  go('routes');navVia(prev).then(()=>{if(NAV.on&&!GPS.follow)fitG(NAV.g)})}
function viaDraw(){vhits=[];if(!NAV.g)return;const drag=vc&&vc.on&&(vc.lp||vc.mv>=8);
  cx.save();cx.textAlign='center';cx.textBaseline='middle';
  if(drag){const [a,b]=vAnch(vc),p=proj(a[0],a[1],0),q=proj(b[0],b[1],0);cx.strokeStyle='#1558d6';cx.lineWidth=3;cx.setLineDash([8,7]);cx.beginPath();cx.moveTo(p[0],p[1]);cx.lineTo(vc.x,vc.y);cx.lineTo(q[0],q[1]);cx.stroke();cx.setLineDash([])}
  NAV.via.forEach((v,i)=>{if(v.done||(drag&&vc.i===i))return;const p=proj(v.x,v.y,0),r=v.id?10:NAV.edit?13:11,x=p[0]+(v.id?14:0),y=p[1]-(v.id?16:0);
    cx.fillStyle='rgba(0,0,0,.25)';cx.beginPath();cx.arc(x,y+1.5,r+1,0,7);cx.fill();
    cx.fillStyle='#fff';cx.strokeStyle='#1558d6';cx.lineWidth=3;cx.beginPath();cx.arc(x,y,r,0,7);cx.fill();cx.stroke();
    cx.fillStyle='#1558d6';cx.font='700 12px "Google Sans Flex","Noto Sans TC",Roboto,sans-serif';cx.fillText(i+1,x,y+.5);vhits.push([x,y,i])});
  if(drag){cx.fillStyle='rgba(21,88,214,.18)';cx.beginPath();cx.arc(vc.x,vc.y,26,0,7);cx.fill();cx.fillStyle='#1558d6';cx.strokeStyle='#fff';cx.lineWidth=3;cx.beginPath();cx.arc(vc.x,vc.y,13,0,7);cx.fill();cx.stroke()}
  cx.restore()}
function viaCard(){const vs=NAV.via,act=vs.map((v,i)=>i).filter(i=>!vs[i].done);
  return `<p class="sec">中繼點與改道</p>`+(vs.length?vs.map((v,i)=>`<div class="st vr${v.done?' past':''}"><b class="vn">${i+1}</b><span>${esc(v.n)}<small>${v.done?'已經過':(v.id?'順路停靠':'拖曳改道')+(v.at>0&&v.at<1e8?'｜'+navD(v.at)+' 處':'')}</small></span>${v.done?'':`<button class="icb" data-vu="${i}" aria-label="把中繼點 ${i+1} 往前移"${act[0]===i?' disabled':''}>${ic('arrow_upward')}</button><button class="icb" data-vd="${i}" aria-label="把中繼點 ${i+1} 往後移"${act[act.length-1]===i?' disabled':''}>${ic('arrow_downward')}</button><button class="icb" data-vx="${i}" aria-label="移除中繼點 ${i+1}：${esc(v.n)}">${ic('close')}</button>`}</div>`).join(''):`<p class="sup" id="via-0">還沒有中繼點，現在走的是建議路線</p>`)+
  `<div class="acts" style="margin-top:10px"><button class="btn ${NAV.edit?'fill':'tonal'}" id="nv-edit" aria-pressed="${NAV.edit}">${ic(NAV.edit?'check':'edit')}${NAV.edit?'完成調整':'調整路線'}</button>${vs.length?`<button class="btn outl" id="nv-reset">${ic('history')}恢復建議路線</button>`:''}</div>
  <p class="note">按「調整路線」後拖曳藍色路線，放開就會經過那個點重新規劃；不按也可以按住路線約半秒再拖；點一個地點再按「加為中繼點」可以順路停靠，最多 ${VMAX} 個；自訂的路線記在這台裝置，下次從同一個地方出發到同一個目的地會自動套用</p>`}
function viaWire(){const sw=(i,d)=>{const act=NAV.via.map((v,k)=>k).filter(k=>!NAV.via[k].done),j=act[act.indexOf(i)+d];if(j==null)return;const prev=viaCopy();[NAV.via[i],NAV.via[j]]=[NAV.via[j],NAV.via[i]];navVia(prev)};
  $$('#pane [data-vu]').forEach(b=>b.onclick=()=>sw(+b.dataset.vu,-1));$$('#pane [data-vd]').forEach(b=>b.onclick=()=>sw(+b.dataset.vd,1));
  $$('#pane [data-vx]').forEach(b=>b.onclick=()=>viaDel(+b.dataset.vx));
  $('#nv-edit').onclick=()=>editSet(!NAV.edit);
  $('#nv-reset')&&($('#nv-reset').onclick=()=>{const prev=viaCopy();NAV.via=[];navVia(prev)})}
