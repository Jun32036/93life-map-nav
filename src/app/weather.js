/* 天氣：Open-Meteo，不用金鑰；查詢只送出四捨五入到小數兩位的座標，約 1 公里 */
const WX={at:0,cur:null,hr:[],err:false},WXURL='https://api.open-meteo.com/v1/forecast?latitude=24.69&longitude=120.91&current=temperature_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m&hourly=precipitation_probability,weather_code,temperature_2m&timezone=Asia%2FTaipei&forecast_days=2';
const WET=[51,53,55,56,57,61,63,65,66,67,80,81,82,95,96,99];
const wxT=c=>c===0?['晴','wb_sunny']:c<=2?['多雲時晴','wb_sunny']:c===3?['陰','cloud']:c<=48?['有霧','cloud']:c<=57?['毛毛雨','rainy']:c<=67?['下雨','rainy']:c<=77?['下雪','ac_unit']:c<=82?['陣雨','rainy']:['雷雨','bolt'];
function wxUse(j,at){try{if(!j||!j.current||!j.hourly||typeof j.current.temperature_2m!=='number')return false;const h=j.hourly;WX.hr=h.time.map((t,i)=>({t:new Date(t+':00+08:00').getTime(),p:h.precipitation_probability?h.precipitation_probability[i]:null,c:h.weather_code[i]}));WX.cur=j.current;WX.at=at;return true}catch(e){return false}}
const wxRain=h=>{const n=Date.now(),a=WX.hr.filter(x=>x.t>n-36e5&&x.t<=n+h*36e5&&x.p!=null);return a.length?Math.max(...a.map(x=>x.p)):null};
const wxWet=()=>!!WX.cur&&(WX.cur.precipitation>0||WET.includes(WX.cur.weather_code));
const wxHint=mode=>{if(!WX.cur)return '';const p=wxRain(2),wet=wxWet();if(!wet&&!(p>=50))return '';return wet?(mode==='foot'?'正在下雨，帶傘':'正在下雨，穿雨衣，路滑慢慢騎'):`2 小時內降雨機率 ${p}%，${mode==='foot'?'帶傘':'帶雨衣'}`};
function wxChip(){if(!WX.cur)return `<span class="wx" id="wx">${ic('cloud')}${WX.err?'天氣連不上':'天氣讀取中'}</span>`;
  const [t,i]=wxT(WX.cur.weather_code),p=wxRain(3),wet=wxWet();
  return `<span class="wx${wet||p>=60?' rain':''}" id="wx">${ic(wet?'rainy':i)}${t} ${Math.round(WX.cur.temperature_2m)}°｜體感 ${Math.round(WX.cur.apparent_temperature)}°${p!=null?`｜3 小時內降雨 ${p}%`:''}</span>`}
function wxPaint(){if(tab==='explore'&&!S.q&&(MIS||!S.sel)&&!NAV.g)renderPane();else if(tab==='routes'&&NAV.on)renderPane()}
async function wxLoad(){const n=Date.now();if(WX.at&&n-WX.at<18e5)return;
  if(!WX.at){const c=store.get('tf11-wx',null);if(c&&n-c.at<108e5&&n>=c.at&&wxUse(c.j,c.at)&&n-c.at<18e5){wxPaint();return}}
  try{const r=await fetch(WXURL),j=await r.json();if(!wxUse(j,Date.now()))throw 0;WX.err=false;store.set('tf11-wx',{at:WX.at,j})}catch(e){WX.err=true}
  wxPaint()}
