const {chromium}=require('playwright');
const {execFileSync}=require('child_process');
const fs=require('fs'),path=require('path'),crypto=require('crypto');
// SRC：要測的頁面，預設是 repo 根目錄建好的 index.html
// fixtures/osrm：路線服務的回應快取，沒有的才會連線去抓並存下來
// .out：截圖與暫存輸出，不進版控
const SRC=process.env.SRC||path.join(__dirname,'..','index.html');
const WORK=path.join(__dirname,'.out'),CACHE=path.join(__dirname,'fixtures','osrm');fs.mkdirSync(WORK,{recursive:true});fs.mkdirSync(CACHE,{recursive:true});
const HOOK='\nwindow.__T={wrapStep:function(){const so=stepOf;stepOf=function(s){const r=so(s),m=s.maneuver;r.raw=[m.type,m.modifier||"",s.name||"",Math.round(s.distance)];if(m.exit)r.raw.push(m.exit);return r}},HIN:typeof HIN!=="undefined"?HIN:null,hinPark:typeof hinPark!=="undefined"?hinPark:null,PRD:typeof PR!=="undefined"?PR:null,RTDD:typeof RTD!=="undefined"?RTD:null,toM:typeof toM!=="undefined"?toM:null,missions:typeof missions!=="undefined"?missions:null,misPick:typeof misPick!=="undefined"?misPick:null,MIS:()=>typeof MIS!=="undefined"?MIS:null,MLOG:typeof MLOG!=="undefined"?MLOG:null,WX:typeof WX!=="undefined"?WX:null,wxLoad:typeof wxLoad!=="undefined"?wxLoad:null,focKeep:typeof focKeep!=="undefined"?focKeep:null,lts:typeof lts!=="undefined"?lts:null,ltVia:typeof ltVia!=="undefined"?ltVia:null,pickRoute:typeof pickRoute!=="undefined"?pickRoute:null,est:typeof est!=="undefined"?est:null,BL:typeof BL!=="undefined"?BL:null,pointAt:typeof pointAt!=="undefined"?pointAt:null,tsign:()=>typeof tsign!=="undefined"?tsign:null,rhits:()=>typeof rhits!=="undefined"?rhits:[],REC:typeof REC!=="undefined"?REC:null,vhits:()=>typeof vhits!=="undefined"?vhits:[],unproj:typeof unproj!=="undefined"?unproj:null,legSteps:typeof legSteps!=="undefined"?legSteps:null,isRare:typeof isRare!=="undefined"?isRare:null,hits:()=>typeof hits!=="undefined"?hits:[],BKEYS:typeof BKEYS!=="undefined"?BKEYS:null,NEG:typeof NEG!=="undefined"?NEG:null,NEGS:typeof NEGS!=="undefined"?NEGS:null,viaSteps:typeof viaSteps!=="undefined"?viaSteps:null,viaPts:typeof viaPts!=="undefined"?viaPts:null,spur:typeof spur!=="undefined"?spur:null,nhits:()=>typeof nhits!=="undefined"?nhits:[],P,RTD,GEAR,CHECKS,FIELDS,DAY,WK,SORT,FACTS,DAYSET:[...DAYSET],NAV,GPS,S,sun:()=>SUN,tab:()=>tab,sh:()=>SH,proj,toM,m2ll,walkMin,motoMin,navStats,byId,geoSteps:typeof geoSteps!=="undefined"?geoSteps:null,embRoute:typeof embRoute!=="undefined"?embRoute:null,stepOf,setRoute,dims:()=>({W,Hh,DPR}),X:typeof X!=="undefined"?X:null,routeInfo:typeof routeInfo!=="undefined"?routeInfo:null,pickRoute:typeof pickRoute!=="undefined"?pickRoute:null,BL:typeof BL!=="undefined"?BL:null,bhits:()=>typeof bhits!=="undefined"?bhits:[],PR:typeof PR!=="undefined"?PR:null,render,animTo,navStart,navUpdate,select,go};\n}\n</script>\n</body>';
function html(){const s=fs.readFileSync(SRC,'utf8');const k=s.lastIndexOf('\n}\n</script>\n</body>');if(k<0)throw new Error('hook point not found');return s.slice(0,k)+HOOK+s.slice(k+'\n}\n</script>\n</body>'.length)}
function osrm(url){const f=path.join(CACHE,crypto.createHash('sha1').update(url).digest('hex')+'.json');
  if(!fs.existsSync(f)){let out;for(let i=0;i<3;i++){try{out=execFileSync('curl',['-sS','-m','25',url],{maxBuffer:1<<26,stdio:['ignore','pipe','ignore']});if(String(out).slice(0,1)==='{')break}catch(e){out=null}execFileSync('sleep',['2'])}if(!out||String(out).slice(0,1)!=='{')throw new Error('osrm');fs.writeFileSync(f,out)}
  return fs.readFileSync(f,'utf8')}
const INIT=`(()=>{${process.env.TAC==='def'?'':"try{localStorage.setItem('tf10-tac','"+(process.env.TAC?'true':'false')+"')}catch(e){}"}window.__say=[];window.__wl=[];window.__fetch=[];window.__err=[];
 const SS={speak(u){__say.push(u.text)},cancel(){},getVoices(){return[]}};
 Object.defineProperty(window,'speechSynthesis',{value:SS,configurable:true});
 window.SpeechSynthesisUtterance=function(t){this.text=t};
 if(!window.__realWL)Object.defineProperty(navigator,'wakeLock',{value:{request:async t=>{__wl.push('req:'+t);return {release(){__wl.push('rel')}}}},configurable:true});
 const of=window.fetch;window.fetch=function(u,...a){__fetch.push(String(u));return of.call(this,u,...a)};})()`;
async function open(o={}){
  const browser=o.browser||await chromium.launch();
  const ctx=await browser.newContext({viewport:o.viewport||{width:412,height:915},deviceScaleFactor:o.dsf||1,locale:'zh-TW',timezoneId:'Asia/Taipei',
    permissions:o.geo===false?[]:['geolocation'],geolocation:o.geo===false?undefined:(o.geo||{latitude:24.68831,longitude:120.90969,accuracy:8}),
    hasTouch:!!o.touch,isMobile:!!o.touch,colorScheme:o.dark?'dark':'light'});
  const page=await ctx.newPage();
  const log=[];page.on('console',m=>{if(m.type()==='error'||m.type()==='warning')log.push(m.type()+': '+m.text())});page.on('pageerror',e=>log.push('pageerror: '+e.message));
  if(o.time)await page.clock.install({time:new Date(o.time)});
  await page.addInitScript(INIT);
  const routeReq=[];
  await page.route('https://routing.openstreetmap.de/**',async r=>{const u=r.request().url();routeReq.push(u);
    if(o.block||page.__block){return r.abort('failed')}
    try{const b=osrm(u);await r.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:b})}catch(e){await r.abort('failed')}});
  await page.route('https://api.open-meteo.com/**',async r=>{routeReq.push(r.request().url());if(o.wx===false)return r.abort('failed');
    const j=typeof o.wx==='function'?o.wx():o.wx||JSON.parse(fs.readFileSync(path.join(__dirname,'fixtures','open-meteo.json'),'utf8'));await r.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify(j)})});
  await page.route('http://app.test/**',r=>r.fulfill({status:200,contentType:'text/html; charset=utf-8',body:html()}));
  await page.route('https://fonts.googleapis.com/**',r=>r.fulfill({status:200,contentType:'text/css',body:''}));
  // secure context is required for geolocation: serve from localhost
  await page.route('http://localhost:9/**',r=>r.fulfill({status:200,contentType:'text/html; charset=utf-8',body:html()}));
  await page.goto('http://localhost:9/index.html'+(o.hash||''));
  await page.waitForFunction(()=>window.__T&&document.querySelector('#pane').children.length>0);
  return {browser,ctx,page,log,routeReq,
    T:(fn,arg)=>page.evaluate(fn,arg),
    geo:(lat,lon,acc=8)=>ctx.setGeolocation({latitude:lat,longitude:lon,accuracy:acc}),
    wait:ms=>page.waitForTimeout(ms),
    shot:n=>page.screenshot({path:path.join(WORK,'shots',n+'.png')})};
}
fs.mkdirSync(path.join(WORK,'shots'),{recursive:true});
const R=[];function ok(name,cond,detail){R.push({name,pass:!!cond,detail:detail===undefined?'':String(detail)});console.log((cond?'PASS ':'FAIL ')+name+(detail!==undefined?'  → '+detail:''))}
module.exports={open,ok,R,chromium,html,WORK,SRC};
