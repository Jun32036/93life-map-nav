const ymd=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const rentDay=now=>{const n=new Date(now);if(n.getDate()>10)n.setMonth(n.getMonth()+1,10);else n.setDate(10);return ymd(n)};
/* 最近一個還沒過的重要日期 */
function nextKey(now){const t0=new Date(ymd(now)+'T00:00');return KEYD.concat([[rentDay(now),'繳租金，每月 10 日前']]).map(([d,t])=>[Math.round((new Date(d+'T00:00')-t0)/864e5),d,t]).filter(x=>x[0]>=0).sort((a,b)=>a[0]-b[0])[0]||null}
/* 下一個可以倒垃圾的白天時段：週一到週五 06–08 上地標，週一到週六 08–17 清潔隊定點站 */
function nextTrash(now){const m=now.getHours()*60+now.getMinutes();
  for(let d=0;d<8;d++){const wd=(now.getDay()+d)%7,ws=[];if(wd>=1&&wd<=5)ws.push([360,480,'gspot','上地標定點']);if(wd>=1&&wd<=6)ws.push([480,1020,'gteam','清潔隊定點站']);
    for(const [a,b,id,n] of ws){if(d===0&&m>=b)continue;const open=d===0&&m>=a,f=x=>String(x/60|0).padStart(2,'0')+':00';
      return {id,open,v:open?'現在可丟':(d===0?'今天 ':d===1?'明天 ':'週'+'日一二三四五六'[wd]+' ')+f(a),c:n+(open?'，到 ':'，'+f(a)+'–')+f(b)}}}
  return null}
