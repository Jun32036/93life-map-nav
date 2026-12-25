function paneDaily(el){
  const now=new Date(),a=5*60,b=20*60,pc=t=>Math.max(0,Math.min(100,((t.getHours()*60+t.getMinutes())-a)/(b-a)*100));
  const dn=pc(SUN.dawn),r=pc(SUN.rise),s=pc(SUN.set),d=pc(SUN.dusk),left=Math.round((SUN.dusk-now)/6e4),night=left<0||now<SUN.dawn;
  const td=(now.getDay()+6)%7;
  el.innerHTML=`<div class="hd"><div><h2>${night?'天黑了，待在房內':'今天 '+hm(SUN.dusk)+' 天黑'}</h2><p class="sup">${night?'':'還有 '+(left>=60?Math.floor(left/60)+' 小時 ':'')+left%60+' 分｜'}日落 ${hm(SUN.set)}｜外出全排在白天</p></div></div>
  <div class="sunbar" style="background:linear-gradient(90deg,#3c4a63 0 ${dn}%,#f28b50 ${dn}% ${r}%,#fbbc04 ${r}% ${s}%,#f28b50 ${s}% ${d}%,#3c4a63 ${d}% 100%)" role="img" aria-label="今天的日照時段"><i style="left:${pc(now)}%"></i><span style="left:${pc(new Date(2000,0,1,6))}%">06:00</span><span style="left:${pc(new Date(2000,0,1,12))}%">12:00</span><span style="left:${pc(new Date(2000,0,1,18))}%">18:00</span></div>
  <p class="sup">作息訂在 06:00–18:00，以實際天色為準，不硬撐到 18:00；腳踏車只在白天騎</p>`+
  DAY.map(([i,h,l])=>`<h3>${ic(i)}${h}</h3>${l.map(([t,x])=>`<div class="tl"><b>${t}</b><span>${x}</span></div>`).join('')}`).join('')+
  `<h3>${ic('delete')}倒垃圾</h3><p>週一到週五 06:00–08:00，上班順路丟到上地標定點，不追晚上的垃圾車</p>
  <div class="week">${WK.map(([dn,sub,o],i)=>`<div class="dy${i===td?' td':''}"><b>${dn}</b><small>${i===td?'今天':sub}</small>${o.length?o.map(k=>ic(WI[k][0],WI[k][1])).join(''):'<em>不收</em>'}</div>`).join('')}</div>
  <div class="lg">${ic('place','i1')}<span>定點收集 06:00–08:00，上地標</span><button class="btn tonal" data-go="gspot" style="padding:0 16px">看位置</button></div>
  <div class="lg">${ic('business','i2')}<span>清潔隊定點站 08:00–17:00</span><button class="btn tonal" data-go="gteam" style="padding:0 16px">看位置</button></div>
  <div class="lg">${ic('local_shipping','i3')}<span class="sup">晚間垃圾車，天黑後不出門所以不用</span></div>
  <p class="sec">晚間垃圾車停靠站</p>
  <div class="tl"><b>第 3 線</b><span>信東路自強路口 20:25</span></div>
  <div class="tl"><b>第 5 線</b><span>週一、三、五：自強里活動中心 20:06、双十街 58 號巷口 20:08、仁心診所 20:15</span></div>
  <div class="tl"><b>第 7 線</b><span>週二、四、六：自強路東森房屋 20:36（確切停靠位置待確認）</span></div>
  <p class="note">双十街 58 號巷口、仁心診所、東森房屋沒有可核對的座標，地圖上不標；杏林大樓不在公所表上，待現場確認</p>
  <p class="sec">丟之前</p>${SORT.map(x=>`<div class="tl"><span>${x}</span></div>`).join('')}
  <p class="sec">收運方式</p><div class="tl"><span>廚餘交給垃圾車</span></div><div class="tl"><span>資源回收車隨垃圾車後方行駛</span></div><div class="tl"><span>大型垃圾洽頭份市清潔隊 037-663038 分機 3100–3119</span></div>
  <p class="note">收運時刻與收運方式取自<a href="${GURL}" target="_blank" rel="noopener">頭份市公所垃圾車清運路線表</a>（2026-12-16 查詢），入住第一週白天實際走一次確認</p>`;
  $$('#pane [data-go]').forEach(x=>x.onclick=()=>select(x.dataset.go,true));
}
