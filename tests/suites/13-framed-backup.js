// 框架內（Claude 頁面）備份改用文字
const {chromium}=require('playwright');const fs=require('fs');const {ok,R}=require('../lib.js');
(async()=>{
  const html=fs.readFileSync(require('../lib.js').SRC,'utf8');
  const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:412,height:915},locale:'zh-TW'});const p=await ctx.newPage();const log=[];
  p.on('pageerror',e=>log.push(e.message));p.on('console',m=>{if(m.type()==='error')log.push(m.text())});
  await p.route('http://outer.test/**',r=>r.fulfill({status:200,contentType:'text/html',body:'<iframe src="http://inner.test/i.html#rental" style="width:412px;height:900px;border:0"></iframe>'}));
  await p.route('http://inner.test/**',r=>r.fulfill({status:200,contentType:'text/html; charset=utf-8',body:html}));
  await p.route('https://fonts.googleapis.com/**',r=>r.fulfill({status:200,contentType:'text/css',body:''}));
  /* 天氣不連外：用固定的回應，免得被對方限流而誤判 */
  await p.route('https://api.open-meteo.com/**',r=>r.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:fs.readFileSync(__dirname+'/../fixtures/open-meteo.json','utf8')}));
  await p.goto('http://outer.test/');const f=p.frames().find(x=>x.url().includes('inner.test'));await f.waitForSelector('#fx .fact');
  await f.evaluate(()=>document.querySelector('#fx .ev[data-f=win]').click());
  await f.evaluate(()=>document.querySelector('#bk-out').click());
  const t=await f.evaluate(()=>({v:document.querySelector('#bk-t').value,hid:document.querySelector('#bk-x').hidden}));
  ok('F1 框架內匯出改顯示備份文字',!t.hid&&JSON.parse(t.v)['tf6-ev'].win==='site',t.v.slice(0,80));
  await f.evaluate(()=>{localStorage.removeItem('tf6-ev')});
  await f.evaluate(()=>document.querySelector('#bk-in').click());await f.fill('#bk-t',t.v);await f.click('#bk-p');await p.waitForTimeout(200);
  ok('F2 貼上文字匯入後還原',await f.evaluate(()=>document.querySelector('#fx .ev[data-f=win]').textContent)==='現場確認');
  await f.evaluate(()=>document.querySelector('#bk-in').click());await f.fill('#bk-t','abc');await f.click('#bk-p');
  ok('F3 錯誤內容有提示',(await f.evaluate(()=>document.querySelector('#snack').textContent)).includes('格式不正確'));
  ok('F4 沒有錯誤',log.length===0,log.join('|'));await b.close();
  process.exit(R.some(r=>!r.pass)?1:0)})();
