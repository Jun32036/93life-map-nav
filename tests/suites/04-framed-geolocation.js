const {open,ok,R}=require('../lib.js');
(async()=>{const a=await open({time:'2026-12-18T10:00:00+08:00',block:true,dark:true});   // 權限已允許，但外框不開放
 await a.page.route('http://localhost:9/frame.html',r=>r.fulfill({status:200,contentType:'text/html',body:'<!DOCTYPE html><title>f</title><body style="margin:0;background:#111"><iframe src="http://127.0.0.1:9/index.html" sandbox="allow-scripts allow-same-origin allow-popups" style="border:0;width:100vw;height:100vh"></iframe>'}));
 await a.page.route('http://127.0.0.1:9/**',r=>r.fulfill({status:200,contentType:'text/html; charset=utf-8',body:require('../lib.js').html()}));
 await a.page.goto('http://localhost:9/frame.html');const f=a.page.frames().find(x=>/index\.html/.test(x.url()));
 await f.waitForFunction(()=>window.__T&&document.querySelector('#pane').children.length>0);
 await f.click('#hm');await a.wait(1200);
 const t=await f.evaluate(()=>({toast:document.querySelector('#snack').textContent,on:__T.GPS.on,bg:getComputedStyle(document.body).backgroundColor}));
 ok('S5 內嵌框架裡按定位：說明是 Claude 頁面的限制',!t.on&&/Claude 的頁面不開放定位/.test(t.toast),t.toast);
 ok('S5b 內嵌框架＋系統深色：仍是淺色',t.bg==='rgb(255, 255, 255)',t.bg);
 await f.click('#pane .li[data-id="bus"]');await a.wait(500);await f.click('#pane [data-nav="foot"]');
 await f.waitForFunction(()=>__T.NAV.on&&!__T.NAV.loading);await a.wait(900);
 const n=await f.evaluate(()=>({emb:__T.NAV.emb,pts:__T.NAV.g.length/2,x:document.querySelector('#nbx').textContent,d:document.querySelector('#nbd').textContent}));
 ok('S5c 內嵌框架裡導航：沿道路',n.emb&&n.pts>4,`「${n.d}｜${n.x}」`);
 await a.shot('S-framed');await a.browser.close()})().catch(e=>{console.error('HARNESS ERROR',e);process.exit(1)});
