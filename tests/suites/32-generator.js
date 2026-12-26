// 產生器：用 tests/fixtures/gen 裡存好的回應離線跑一次，檢查產出，並確認引擎畫得出來
const {ok,chromium,WORK,SRC}=require('../lib.js');
const fs=require('fs'),path=require('path'),{spawnSync}=require('child_process');
const ROOT=path.join(__dirname,'..','..'),FX=path.join(__dirname,'..','fixtures','gen'),OUT=path.join(WORK,'gen');
const gen=(addr,...a)=>spawnSync(process.execPath,[path.join(ROOT,'tools','generate.mjs'),addr,'--cache',FX,'--offline',...a],{encoding:'utf8'});
const J=f=>JSON.parse(fs.readFileSync(path.join(OUT,f),'utf8'));
(async()=>{
  const {parseAddress}=await import(path.join(ROOT,'tools','gen','geocode.mjs'));
  const pa=a=>{const r=parseAddress(a);return r?[r.city,r.town,r.road,r.lane,r.alley,r.no].join('|'):null};
  ok('G1 拆解地址：縣市、區、路段、巷弄、號，樓層不影響',pa('台北市中正區忠孝東路1段1號3樓B房')==='臺北市|中正區|忠孝東路一段|||1'&&pa('新北市板橋區文化路一段188巷7弄5號之2')==='新北市|板橋區|文化路一段|188巷|7弄|5'&&pa('臺中市市政路100號')==='臺中市||市政路|||100'&&pa('302新竹縣竹北市光明六路10號')==='新竹縣|竹北市|光明六路|||10',[pa('台北市中正區忠孝東路1段1號3樓B房'),pa('新北市板橋區文化路一段188巷7弄5號之2'),pa('臺中市市政路100號')].join(' / '));
  ok('G2 沒有門牌的地址不接受',pa('某某大樓')===null&&pa('新竹市東區光復路二段')===null);

  fs.rmSync(OUT,{recursive:true,force:true});
  const r=gen('新竹市東區光復路二段101號','--radius','900','--detail','450','--date','2026-12-26','--out',OUT);
  ok('G3 離線產生成功',r.status===0,(r.stderr||r.stdout).slice(-300));
  const files=['profile.json','places.json','coverage.json','report.md','data/geo.json','data/landmarks.json','data/safety.json'];
  ok('G4 七個檔案都有',files.every(f=>fs.existsSync(path.join(OUT,f))),files.filter(f=>!fs.existsSync(path.join(OUT,f))).join(','));
  const prof=J('profile.json'),places=J('places.json'),cov=J('coverage.json');
  ok('G5 原點在台灣、記下定位依據與查詢日期',prof.origin[0]>24.7&&prof.origin[0]<24.9&&/OpenStreetMap/.test(prof.locate.src)&&prof.generated==='2026-12-26',JSON.stringify(prof.locate));
  ok('G6 門牌是一大片範圍時標成待確認',/待確認/.test(prof.locate.precision)&&/--lat --lon/.test(prof.locate.note),prof.locate.precision);

  /* 地圖資料：和引擎現在讀的 src/data 同一種格式 */
  const same=(a,b)=>JSON.stringify(Object.keys(a).sort())===JSON.stringify(Object.keys(b).sort());
  const cur=f=>JSON.parse(fs.readFileSync(path.join(ROOT,'src','data',f),'utf8'));
  const geo=J('data/geo.json'),lm=J('data/landmarks.json'),x6=J('data/safety.json');
  ok('G7 三份地圖資料的欄位和 src/data 一致',same(geo,cur('geo.json'))&&same(lm,cur('landmarks.json'))&&same(x6,cur('safety.json')));
  const ints=a=>a.every(Number.isInteger);
  ok('G8 道路是 [等級 0–5, x, y, …]，座標為整數公尺',geo.r.length>100&&geo.r.every(a=>a[0]>=0&&a[0]<=5&&a.length>=5&&a.length%2===1&&ints(a)),String(geo.r.length));
  ok('G9 路名在地圖範圍內',geo.l.length>20&&geo.l.every(l=>typeof l[0]==='string'&&l[0]&&Math.abs(l[1])<1100&&Math.abs(l[2])<1100&&l[3]<=4),String(geo.l.length));
  ok('G10 水域與綠地是真的多邊形',geo.w.length>0&&geo.g.length>0&&[...geo.w,...geo.g].every(a=>a.length>=6&&a.length%2===0&&ints(a)),geo.w.length+'/'+geo.g.length);
  const kinds=x6.b.map(b=>x6.k[b[1]]);
  ok('G11 建築格式正確，原點有一棟「home」',x6.b.length>50&&x6.b.every(b=>b.length>=11&&b[1]>=0&&b[1]<x6.k.length&&b[3]<x6.n.length&&ints(b))&&kinds.filter(k=>k==='home').length===1&&JSON.stringify(x6.k)===JSON.stringify(cur('safety.json').k),String(x6.b.length));
  ok('G12 沒給事故資料時不會有易肇事路段',x6.hot.length===0&&x6.hs.length===0&&x6.meta.acc===0&&prof.accidents.count===0);
  ok('G13 地標是 [x, y, 名稱, 0 或 1]，紅綠燈成對',lm.p.length>20&&lm.p.every(p=>p.length===4&&Number.isInteger(p[0])&&p[2]&&(p[3]===0||p[3]===1))&&lm.s.length%2===0&&lm.s.length>0,String(lm.p.length));

  /* 食衣住行育樂 */
  const lim=cov.walk.metres;
  ok('G14 走路範圍＝10 分 × 時速 4.5 公里＝750 公尺',lim===750&&cov.walk.minutes===10);
  ok('G15 六類需求、八個基本項目',Object.keys(cov.needs).join()==='food,clothing,housing,transport,care,leisure'&&cov.basics.length===8&&cov.verdict.total===8&&cov.verdict.ok===cov.basics.filter(b=>b.ok).length);
  ok('G16 判定與數量一致：夠的才算走得到',cov.basics.every(b=>b.ok===(b.walkable>=b.min)&&b.nearest.every(n=>n.walk.m<=lim)));
  const gaps=cov.basics.filter(b=>!b.ok);
  ok('G17 走不到的項目都有建議：機車或公車，附時間與距離',gaps.length>0&&gaps.every(b=>b.suggest&&/^(機車|公車)$/.test(b.suggest.mode)&&b.suggest.moto.min>0&&b.suggest.moto.m>0&&Array.isArray(b.suggest.bus)),JSON.stringify(gaps.map(b=>[b.k,b.suggest&&b.suggest.mode])));
  ok('G18 每個地點都有來源、查詢日期、連結，並標「待實地確認」',places.length>30&&places.every(p=>/OpenStreetMap，2026-12-26 查詢/.test(p.src)&&/^https:\/\/www\.openstreetmap\.org\/(node|way|relation)\/\d+$/.test(p.url)&&p.check==='待實地確認'),String(places.length));
  ok('G19 地點不是走得到就是有騎車距離，兩者只有一種',places.every(p=>!!p.walk!==!!p.ride&&(!p.walk||p.walk.m<=lim)&&(!p.ride||p.ride.m>0)));
  ok('G20 地點的圖示都是引擎有的',(()=>{const ic=JSON.parse(fs.readFileSync(path.join(ROOT,'src','engine','icons.json'),'utf8'));return places.every(p=>ic[p.i])})());
  const rep=fs.readFileSync(path.join(OUT,'report.md'),'utf8');
  ok('G21 摘要寫出結論、來源與「沒有紀錄不等於沒有」，不用全形句號',new RegExp(`生活基本項目 ${cov.verdict.ok} / 8 項走得到`).test(rep)&&/沒有紀錄」不等於「沒有」/.test(rep)&&/班次與時刻不在 OpenStreetMap 裡，待確認/.test(rep)&&!rep.includes('。'));
  const r2=gen('新竹市東區光復路二段101號','--radius','900','--detail','450','--date','2026-12-26','--out',OUT+'2');
  ok('G22 同樣的輸入產出完全相同',r2.status===0&&files.every(f=>fs.readFileSync(path.join(OUT,f),'utf8')===fs.readFileSync(path.join(OUT+'2',f),'utf8')));

  /* 查不到門牌時停下來，不用路段中點代替 */
  const none=path.join(WORK,'gen-none');fs.rmSync(none,{recursive:true,force:true});
  const r3=gen('新竹市東區光復路二段99999號','--out',none);
  ok('G23 查不到門牌：結束碼非 0、提示改給座標、不產生任何檔案',r3.status!==0&&/--lat --lon/.test(r3.stderr)&&/不會用路段中點代替/.test(r3.stderr)&&!fs.existsSync(none),r3.stderr.slice(0,200));
  const r4=gen('某某大樓','--out',none);
  ok('G24 看不懂的地址：說明需要什麼',r4.status!==0&&/需要有縣市、路名與門牌號/.test(r4.stderr)&&!fs.existsSync(none));
  const r5=gen('隨便','--lat','120.99','--lon','24.79','--out',none);
  ok('G25 座標對調會被擋下',r5.status!==0&&/對調/.test(r5.stderr));

  /* 把產出的地圖資料換進頁面，引擎要畫得出來 */
  let html=fs.readFileSync(SRC,'utf8');
  for(const [id,f] of [['geo','geo.json'],['lm','landmarks.json'],['x6','safety.json']]){const re=new RegExp('(<script id="'+id+'" type="application/json">)[\\s\\S]*?(</script>)');html=html.replace(re,(_,a,b)=>a+fs.readFileSync(path.join(OUT,'data',f),'utf8').trim()+b)}
  html=html.replace(/const H=\[[^\]]+\]/,'const H=['+prof.origin.join(',')+']');
  /* 頁面原本的地點屬於另一個地址，只留原點那一棟的模型 */
  html=html.replace('P.forEach(p=>{const t=LMT[p.id];if(!t)return;',"P.forEach(p=>{const t=LMT[p.id];if(!t||p.id!=='home')return;");
  const b=await chromium.launch(),pg=await(await b.newContext({viewport:{width:412,height:915},locale:'zh-TW'})).newPage(),log=[];
  pg.on('pageerror',e=>log.push(e.message));
  await pg.route('https://**',x=>x.abort());await pg.route('http://localhost:9/**',x=>x.fulfill({status:200,contentType:'text/html; charset=utf-8',body:html}));
  await pg.goto('http://localhost:9/');await pg.waitForTimeout(2600);
  const px=await pg.evaluate(()=>{const c=document.querySelector('canvas'),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data,s=new Set();for(let i=0;i<d.length;i+=4*97)s.add(d[i]+','+d[i+1]+','+d[i+2]);return s.size});
  await pg.screenshot({path:path.join(WORK,'gen-map.png')});
  ok('G26 引擎讀產出的地圖資料沒有錯誤，畫面有內容',log.length===0&&px>12,log.join('|')+' colours='+px);
  await b.close()})();
