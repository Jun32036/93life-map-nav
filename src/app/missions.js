/* 估計時間：從租屋處出發用內建路線的距離，否則用直線乘 1.25 倍繞路 */
function est(p,mode){const away=GPS.on&&Math.hypot(GPS.x,GPS.y)>60,ox=away?GPS.x:0,oy=away?GPS.y:0,e=!away&&PR['home>'+p.id]&&PR['home>'+p.id][mode];
  const d=e?e.d:Math.hypot(p.x-ox,p.y-oy)*DETOUR,sec=e&&mode!=='foot'?Math.max(e.t,d/PROF[mode][3]):d/PROF[mode][3];return {d,min:Math.max(1,Math.round(sec/60))}}
const WORKP=()=>store.get('tf11-work','work')==='workzn'?'workzn':'work';
function missions(now){const L=[],m=now.getHours()*60+now.getMinutes(),wd=now.getDay(),off=wd===5,left=Math.round((SUN.dusk-now)/6e4),pre=now<SUN.dawn,night=left<0||pre,away=GPS.on&&Math.hypot(GPS.x,GPS.y)>80,lg=misDay(now);
  const add=(k,t,id,why,pr)=>{const p=byId(id);if(p&&!p.closed&&!(id==='home'&&!away))L.push({k,t,p,why,pr,done:lg.done.includes(k)?1:0})};
  if(night){add('home','回租屋處','home',pre?`天還沒亮，${hm(SUN.dawn)} 天亮`:'已經天黑，直接回去',0);add('need','必要時才出門','hilife','天黑後能不出門就不出門；萊爾富在 108 號，最近',9)}
  else{
    if(left<=90)add('home','回租屋處','home',`還有 ${left} 分天黑`,0);
    if(wd>=1&&wd<=5&&m<480)add('trash','丟垃圾','gspot',m>=360?`定點收集到 08:00，還有 ${480-m} 分`:'06:00 開始收，上班順路丟',m>=360?1:3);
    else if(wd>=1&&wd<=6&&m>=480&&m<1020)add('trash','丟垃圾','gteam','清潔隊定點站收到 17:00',7);
    if(!off){
      if(m<570)add('bf','吃早餐','mjc','06:00 開門，上班前吃',m>=390?2:4);
      if(m<630)add('work','去上班',WORKP(),'今天是上班日',m>=400?2:3);
      if(m>=630&&m<840)add('lunch','吃午餐','yg','午晚餐都有',3);
      if(m>=630)add('shop','補貨','px','下班順路，最近的超市',5);
      if(m>=840)add('dinner','買晚餐','yg','下班順路買回去',3);
      if(m>=930)add('mkt','逛黃昏市場','mkt','熟食、生鮮；車停外面，走路進去',2)}
    else{
      if(m<660)add('wash','洗衣','xtl','休假日先洗衣，洗加烘',m>=450?1:2);
      if(m>=540&&m<840)add('shop','採買一週的量','px','全聯最近；量大再去大全聯',m>=600?2:4);
      if(m>=660&&m<840)add('lunch','吃午餐','yg','午晚餐都有',2);
      if(m>=750&&m<990)add('lib','去圖書館','lib','閱讀、避開白天噪音',3);
      if(m>=930)add('mkt','逛黃昏市場','mkt','熟食、生鮮；車停外面，走路進去',2)}
    if(left>90)add('home','回租屋處','home','事情辦完就回去',8)}
  L.sort((a,b)=>a.done-b.done||a.pr-b.pr);const hi=L.findIndex(x=>x.k==='home');if(hi>3)L.splice(3,0,L.splice(hi,1)[0]);return {L:L.slice(0,4),night,off}}
function misBoard(){const now=new Date(),M=missions(now),lg=misDay(now);
  const card=(x,i)=>{const e=est(x.p,'foot');return `<button class="mc${i===0&&!x.done?' hot':''}${x.done?' done':''}" data-mis="${x.k}"><span class="mi">${ic(x.done?'check':x.p.i)}</span><span class="mt"><b>${x.t}</b><span>${esc(x.p.id==='home'?'自強路93號':x.p.n)}</span><small>${x.done?'今天做過了｜':''}${esc(x.why)}</small></span><span class="mr"><b>${e.min} 分</b><small>走路｜${fmtD(e.d)}</small></span></button>`};
  return `<div class="hd"><div><p class="mk">任務</p><h2 id="mis-h">${M.night?'天黑了，待在房內':'現在要去哪'}</h2><p class="sup" id="mis-s">週${'日一二三四五六'[now.getDay()]} ${hm(now)}｜${M.off?'休假日':'上班日'}｜今天完成 ${lg.n} 個任務${MLOG.streak>1&&MLOG.last>=ymd(new Date(now-864e5))?`｜連續 ${MLOG.streak} 天`:''}</p></div></div><div class="mbar">${wxChip()}</div>${mainGrid()}<p class="sec" id="mis-now">現在可以做的</p>
  <div class="ms" id="mis">${M.L.map(card).join('')}</div><div class="acts"><button class="btn tonal" id="mis-pick">${ic('search')}自己選地點</button></div>
  <p class="note">建議依現在時間、星期與你的作息表排出，去哪由你決定；分鐘數是走路的估計；天氣來源 Open-Meteo${WX.at?'，'+hm(new Date(WX.at))+' 更新':''}，查詢只送出約 1 公里精度的座標；主線任務的步驟自己打勾，進度只記在這台裝置，主線用的地點平常不顯示，打開主線任務或搜尋才出現</p>`}
