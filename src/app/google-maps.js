const gmGo=p=>`https://www.google.com/maps/dir/?api=1&destination=${p.ll[0]},${p.ll[1]}`;
const gmQ=p=>p.tbc||['trash','pt','home'].includes(p.c)?p.ll[0]+','+p.ll[1]:'苗栗縣'+(/鎮|市/.test(p.a)?'':'頭份市')+p.a+' '+p.n;
/* Google 地圖：不用金鑰的內嵌地圖；在 Claude 裡內嵌會被擋，改成開新分頁 */
const gmBtn=p=>FRAMED?`<a class="btn outl" id="gm-e" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(gmQ(p))}" target="_blank" rel="noopener">${ic('map')}看 Google 地圖</a>`:`<button class="btn outl" id="gm-e" aria-expanded="${gmOpen}">${ic('map')}${gmOpen?'收起 Google 地圖':'看 Google 地圖'}</button>`;
const gmFrame=p=>gmOpen&&!FRAMED?`<iframe class="gmf" id="gmf" title="Google 地圖：${esc(p.n)}" loading="lazy" referrerpolicy="no-referrer" src="https://www.google.com/maps?q=${encodeURIComponent(gmQ(p))}&z=17&hl=zh-TW&output=embed"></iframe><p class="note">這一塊是 Google 地圖的內容，店家資訊與營業時間以 Google 為準</p>`:'';
