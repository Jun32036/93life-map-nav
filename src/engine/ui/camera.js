/* ---------- 鏡頭運鏡：長距離移動走弧線（先拉高再落下）、轉向走最短的一邊、放手後有慣性；系統開了「減少動態效果」就直接到位 ---------- */
const RM=matchMedia('(prefers-reduced-motion: reduce)'),adiff=(a,b)=>{let d=(a-b)%(2*Math.PI);if(d>Math.PI)d-=2*Math.PI;if(d<-Math.PI)d+=2*Math.PI;return d};
const CAM={on:0,t:0,x:0,y:0,rot:0,z:0,uz:0};
let an=0;function animTo(t,ms,o){o=o||{};const id=++an,f={...S},t0=performance.now();t={...t};
  if(t.rot!=null&&!o.spin)t.rot=f.rot+adiff(t.rot,f.rot);
  const z1=t.z??f.z,far=Math.hypot((t.x??f.x)-f.x,(t.y??f.y)-f.y)*Math.min(f.z,z1)/Math.max(W,320),hump=o.arc===false||far<.6?0:Math.min(.5,.16*far);
  if(ms==null)ms=Math.round(Math.min(1500,450+far*240));if(RM.matches)ms=0;
  const lz0=Math.log(f.z),lz1=Math.log(z1);
  const step=n=>{if(id!==an)return;const u=ms?Math.min(1,Math.max(0,(n-t0)/ms)):1,k=o.lin?u*u*(3-2*u):hump?(u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2):1-Math.pow(1-u,3);
    for(const key in t)S[key]=f[key]+(t[key]-f[key])*k;
    if(t.z!=null||hump)S.z=Math.exp(lz0+(lz1-lz0)*k)*(1-hump*Math.sin(Math.PI*u));
    render();if(u<1)requestAnimationFrame(step);else{saveView();o.done&&o.done()}};requestAnimationFrame(step)}
/* 放手後的慣性滑行 */
function fling(vx,vy){const id=++an;let t0=performance.now();const step=n=>{if(id!==an)return;const dt=Math.min(64,n-t0);t0=n;S.x+=vx*dt;S.y+=vy*dt;const k=Math.exp(-dt/300);vx*=k;vy*=k;render();if(Math.hypot(vx,vy)*S.z>.02)requestAnimationFrame(step);else saveView()};requestAnimationFrame(step)}
/* 導航跟車：每一格畫面都往目標靠一點，位置、方向、遠近都不跳動；手動縮放後 8 秒內不自動調遠近 */
function camFollow(x,y,rot,z){CAM.x=x;CAM.y=y;CAM.rot=rot;CAM.z=z||0;if(RM.matches){S.x=x;S.y=y;S.rot+=adiff(rot,S.rot);return}if(!CAM.on){CAM.on=1;CAM.t=performance.now();requestAnimationFrame(camTick)}}
function camTick(n){if(!GPS.follow||!NAV.on){CAM.on=0;return}const dt=Math.min(100,Math.max(0,n-CAM.t));CAM.t=n;const k=1-Math.exp(-dt/200),kr=1-Math.exp(-dt/450);
  const ex=CAM.x-S.x,ey=CAM.y-S.y,er=adiff(CAM.rot,S.rot);S.x+=ex*k;S.y+=ey*k;S.rot+=er*kr;
  let ez=0;if(CAM.z&&n-CAM.uz>8000){ez=Math.log(CAM.z/S.z);S.z*=Math.exp(ez*(1-Math.exp(-dt/800)))}
  render();if(Math.hypot(ex,ey)*S.z<.3&&Math.abs(er)<.002&&Math.abs(ez)<.01){CAM.on=0;saveView()}else requestAnimationFrame(camTick)}
/* 環繞地標一圈；碰一下地圖就停 */
function orbit(p){GPS.follow=false;gpsUI();if(!wide.matches)setSheet('peek');const r0=S.rot;
  animTo({x:p.x,y:p.y,z:Math.max(S.z,p.d>1500?1.3:2),tilt:Math.min(S.tilt,.58)},null,{done:()=>animTo({rot:r0+2*Math.PI},RM.matches?0:11000,{spin:1,lin:1,arc:false,done:()=>{S.rot=r0;saveView()}})})}
$('#zin').onclick=()=>animTo({z:clampZ(S.z*1.6)});
$('#zout').onclick=()=>animTo({z:clampZ(S.z/1.6)});
$('#gohome').onclick=()=>{GPS.follow=false;gpsUI();if(NAV.on)animTo({x:0,y:0,z:1.3});else{select('home',false);animTo({x:0,y:0,z:1.3})}};
$('#tilt').onclick=()=>animTo({tilt:S.tilt>.98?.58:1});
$('#lgd').innerHTML=`<b>圖例</b><div class="lr"><i style="width:14px;height:14px;margin:0 10px;border-radius:50%;background:#ffe98f;box-shadow:0 0 0 1px #e6c229"></i>推薦走的路口</div><div class="lr"><i style="background:#cfeeda"></i>中央路 人本道路</div><div class="lr"><i class="ln"></i>人行道</div><div class="lr"><i style="background:rgba(255,211,51,.25);box-shadow:0 0 0 2px #d9480f"></i>走路 10 分鐘可到</div><div class="lr"><i style="width:12px;height:12px;margin:0 11px;border-radius:50%;background:#fff;box-shadow:0 0 0 2px #d9480f"></i>新聞報導的問題路口</div><div class="lr"><i style="background:rgba(217,48,37,.3);box-shadow:inset 0 0 0 2px #d93025"></i>騎車禁區（市場）</div><div class="lk3"><span><i style="background:#1c1c1e"></i>租屋處</span><span><i style="background:#fff;border-color:#ffd333;border-width:2.5px"></i>生活據點</span><span><i style="background:#ffd333"></i>選取中</span></div><div class="lk2">${['cvs','shop','food','med','bank','gov','sch','temple','fuel','ind','apt','res'].map(k=>`<span><i style="background:${BK[k][0]};border-color:${BC[k]}"></i>${KN[k]}</span>`).join('')}</div><small>事故資料：警政署 ${X.meta.period}有人受傷的事故 ${X.meta.acc.toLocaleString()} 件；推薦走的路口是有紅綠燈、40 公尺內事故 2 件以下且沒有行人事故的路口</small><small>超商店名依 7-ELEVEN、全家官方門市查詢（2026-12-24 查詢），查不到的只寫品牌；銀行的招牌不顯示</small><small>資訊放在地圖裡：店名是屋頂上的招牌，導航時箭頭與剩餘距離畫在路面，轉彎牌立在路口，目的地的牌子寫抵達時間</small><small>地點卡片與導航的每一步都有「看街景」，會開 Google 地圖的街景，鏡頭朝向那個地點或行進方向</small><small>生活據點的立體模型是示意造型，不是實景；天黑前一小時畫面會慢慢轉暖色</small><small>選好目的地開始導航後進入專注模式：只留目的地、中繼點與轉彎處地標，其他店家的圖釘、招牌、品牌色與立體模型都收起；按「調整路線」會全部顯示</small><small>戰術地圖是深色的軍用圖外觀，預設關閉</small><button class="btn tonal" id="tac-b" type="button" aria-pressed="${TAC}">${ic('layers')}<span>戰術地圖：${TAC?'開':'關'}</span></button>`;$('#tac-b').onclick=()=>setTac(!TAC);
$('#lgb').onclick=()=>{const e=$('#lgd'),b=$('#lgb');e.hidden=!e.hidden;b.classList.toggle('on',!e.hidden);b.setAttribute('aria-expanded',e.hidden?'false':'true')};
$('#hm').onclick=()=>locate();
$('#compass').onclick=()=>animTo({rot:BASE_ROT+Math.round((S.rot-BASE_ROT)/(2*Math.PI))*2*Math.PI});
matchMedia('(prefers-color-scheme: dark)').addEventListener('change',e=>{osDark=e.matches;draw()});
const themeObs=new MutationObserver(draw);themeObs.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
document.fonts&&document.fonts.ready.then(draw);

