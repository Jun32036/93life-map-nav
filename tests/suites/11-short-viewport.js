const L=require('../lib.js');
(async()=>{const s=await L.open({time:'2026-12-18T10:00:00+08:00',geo:false,viewport:{width:536,height:480},dsf:2});await s.T(()=>__T.go('rental'));await s.wait(400);await s.shot('v63-short-new');
 const f=await s.T(()=>{const r=document.querySelector('.fabs').getBoundingClientRect(),c=document.querySelector('#chips').getBoundingClientRect();return {row:r.width>r.height,clear:r.top>c.bottom}});
 L.ok('U12 矮視窗按鈕排成一列且不壓到篩選列',f.row&&f.clear,JSON.stringify(f));await s.page.click('#lgb');await s.wait(200);
 const g=await s.T(()=>{const r=document.querySelector('#lgd').getBoundingClientRect();return r.top>=0&&r.right<=innerWidth});L.ok('U13 矮視窗圖例在畫面內',g,'');L.ok('U14 沒有錯誤',s.log.length===0,s.log.join('|'));await s.browser.close()})();
