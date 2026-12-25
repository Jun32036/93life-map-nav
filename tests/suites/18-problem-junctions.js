const {open,ok,R,chromium}=require('../lib.js');
const T='2026-12-22T08:10:00+08:00';
(async()=>{const browser=await chromium.launch();
{const a=await open({browser,time:T,touch:true});const {page}=a;await a.wait(400);
 const d=await a.T(()=>({n:__T.NEG.length,xy:__T.NEG.filter(n=>n.x!=null).length,w:__T.NEG.filter(n=>n.w>0).length,src:__T.NEG.every(n=>n.s.length&&n.s.every(i=>/^https:\/\//.test(__T.NEGS[i][1])&&/\d{4}-\d\d-\d\d/.test(__T.NEGS[i][0]))),dot:__T.NEG.some(n=>/。/.test(n.n+n.why)),nox:__T.NEG.filter(n=>n.x==null).every(n=>n.w===0&&/位置待確認/.test(n.why)),old:__T.NEG.filter(n=>n.old).every(n=>/舊資料，現況待確認/.test(n.why))}));
 ok('N1 問題路口 18 處，15 處有座標並列入計算，每處都有來源網址與日期',d.n===18&&d.xy===15&&d.w===15&&d.src&&!d.dot,JSON.stringify(d));
 ok('N2 位置不明的不列入計算並標示待確認，舊資料標示現況待確認',d.nox&&d.old);
 const ri=await a.T(()=>{const a=__T.routeInfo([-200,54,300,54]),b=__T.routeInfo([-200,400,300,400]),c=__T.routeInfo([-2102,1790,-1986,1766,-1960,1758,-1951,1749,-1938,1681,-1919,1631]);return {a:a.neg,an:a.nl.map(h=>__T.NEG[h.i].id),b:b.neg,c:c.neg,cn:c.nl.map(h=>__T.NEG[h.i].id)}});
 ok('N3 路線經過自強路與信東路口會被計入，遠離時不計；走進公義路 432 巷也計入',ri.a===2&&ri.an[0]==='n1'&&ri.b===0&&ri.c===2&&ri.cn[0]==='n10',JSON.stringify(ri));
 const pk=await a.T(()=>{const mk=(g,dist)=>({g,dist,dur:dist});const thru=[-200,54,300,54],by=d=>[-200,54,-200,200,300,200,300,54];
   const t=(mode,d2)=>{const rs=[mk(thru,500),mk(by(),d2)];const r=pickRoute0(rs,mode),A=rs[0].inf,B=rs[1].inf,K={foot:80,moto:150}[mode],dh=A.hot-B.hot,dn=A.neg-B.neg,dp=mode==='foot'?B.ped-A.ped:0;
     const want=d2<=500*1.25+60&&(dh>=30||dn>=1||(dp>=100&&dh>=0&&dn>=0))&&dh*1.5+dn*K+dp*.25-(d2-500)>0?1:0;return {got:rs.indexOf(r),want,byp:r.byp||0,dn}};const pickRoute0=__T.pickRoute;
   return {f560:t('foot',560),f900:t('foot',900),m560:t('moto',560),m700:t('moto',700)}});
 ok('N4 繞路不多才繞開：多走 60 m 會繞開，超過距離上限不繞，挑選結果與評分公式一致',Object.values(pk).every(x=>x.got===x.want)&&pk.f560.got===1&&pk.f560.byp===2&&pk.m560.got===1&&pk.f900.got===0&&pk.m700.got===0,JSON.stringify(pk));
 const vs=await a.T(()=>{const st=(type,name,d,b0,b1)=>({maneuver:{type,bearing_before:b0,bearing_after:b1},name,distance:d});
   const L=(turn)=>({legs:[{steps:[st('depart','甲路',100,0,90),st('arrive','甲路',0,90,0)]},{steps:[st('depart',turn===0?'甲路':'乙路',80,0,90+turn),st('arrive','乙路',0,0,0)]}]});
   const s0=__T.viaSteps(L(0)),s1=__T.viaSteps(L(90)),s2=__T.viaSteps(L(180));
   return {s0:s0&&s0.map(x=>x.maneuver.type+':'+x.distance),s1:s1&&s1.map(x=>x.maneuver.type+':'+(x.maneuver.modifier||'')),s2,sp:[__T.spur([0,0,100,0,5,0,5,80]),__T.spur([0,0,100,0,100,80])]}});
 ok('N5 繞行點前後接成一條路線：同路直行合併、轉彎補上一步、迴轉的候選捨棄、回頭路捨棄',vs.s0.join()==='depart:180,arrive:0'&&vs.s1.join()==='depart:,turn:right,arrive:'&&vs.s2===null&&vs.sp[0]===true&&vs.sp[1]===false,JSON.stringify(vs));
 // 地圖標示
 await a.T(()=>{__T.S.x=0;__T.S.y=0;__T.S.z=1.6;__T.render()});await a.wait(200);
 const mk=await a.T(()=>{const cv=document.querySelector('#cv'),k=cv.width/cv.clientWidth,g=cv.getContext('2d'),h=__T.nhits().map(h=>[Math.hypot(h[0]-__T.proj(23,54,0)[0],h[1]-__T.proj(23,54,0)[1]),h]).sort((u,v)=>u[0]-v[0])[0][1],q=[h[0],h[1]];let n=0;for(let t=0;t<16;t++){const x=q[0]+8*Math.cos(t/16*6.283),y=q[1]+8*Math.sin(t/16*6.283),p=g.getImageData(Math.round(x*k),Math.round(y*k),1,1).data;if(p[0]>180&&p[1]>40&&p[1]<130&&p[2]<70)n++}return {n,q:[Math.round(q[0]),Math.round(q[1])],hits:__T.nhits().length}});
 ok('N6 地圖上畫出問題路口標記',mk.n>=10&&mk.hits>=3,JSON.stringify(mk));
 await page.click('#lgb');await a.wait(200);
 const lg=await a.T(()=>[...document.querySelectorAll('#lgd .lr')].map(x=>x.textContent));
 ok('N8 圖例多一列問題路口',lg.length===6&&lg[5]==='新聞報導的問題路口',lg.join('|'));await page.click('#lgb');
 // 路線分頁
 await page.click('#nav [data-t=routes]');await a.wait(400);
 const rp=await a.T(()=>({mode:__T.S.rmode,seg:[...document.querySelectorAll('#pane .seg:not(.dir) button')].map(b=>b.textContent+(b.classList.contains('on')?'*':'')),nv:[...document.querySelectorAll('.rc')[0].querySelectorAll('[data-nv]')].map(b=>b.dataset.nv+(b.classList.contains('fill')?'*':'')),tm:[...document.querySelectorAll('.rc')[0].querySelectorAll('.tm use,.tm svg')].length,tags:[...document.querySelectorAll('.rc')[0].querySelectorAll('.tg')].map(x=>x.textContent)}));
 ok('N9 路線分頁預設步行，步行排第一、步行導航是主要按鈕',rp.mode==='foot'&&rp.seg[0]==='步行*'&&rp.nv[0]==='foot*',JSON.stringify(rp));
 ok('N10 路線卡片標示問題路口數量',rp.tags.some(t=>/^(問題路口 \d+ 處|沒有問題路口)$/.test(t)),rp.tags.join(','));
 const c0=await a.T(()=>({rows:document.querySelectorAll('.ngr').length,sum:document.querySelector('.card.ng .sup').textContent}));
 await page.click('#ng-t');await a.wait(300);
 const c1=await a.T(()=>({rows:document.querySelectorAll('.ngr').length,links:document.querySelectorAll('.ngr .lk a').length,tbd:[...document.querySelectorAll('.ngr')].filter(r=>/位置待確認/.test(r.querySelector('.nm').textContent)).length,old:[...document.querySelectorAll('.ngr .nm')].filter(r=>/舊資料/.test(r.textContent)).length,ow:document.querySelector('#pane').scrollWidth-document.querySelector('#pane').clientWidth}));
 ok('N11 清單預設收起，展開後 18 列，每列有來源連結',c0.rows===0&&/共 18 處，15 處列入路線計算/.test(c0.sum)&&/查詢日期 2026-12-22/.test(c0.sum)&&c1.rows===18&&c1.links>=18&&c1.tbd===3&&c1.old===3&&c1.ow<=0,JSON.stringify([c0.rows,c1]));
 await page.click('.ngr[data-ng=n4] .nm');await a.wait(900);
 const mv=await a.T(()=>{const q=__T.proj(-705,336,0),d=__T.dims();return {x:Math.round(__T.S.x),y:Math.round(__T.S.y),in:q[0]>0&&q[0]<d.W&&q[1]>0&&q[1]<d.Hh,sh:__T.sh()}});
 ok('N12 點清單的一列，地圖移到那個路口',mv.x===-705&&mv.y===336&&mv.in,JSON.stringify(mv));
 {const q=await a.T(()=>{const g=__T.proj(-705,336,0),h=__T.nhits().map(h=>[Math.hypot(h[0]-g[0],h[1]-g[1]),h]).sort((u,v)=>u[0]-v[0])[0][1];return [h[0],h[1]]});await page.touchscreen.tap(q[0],q[1]);await a.wait(300);
 const ts=await a.T(()=>({t:document.querySelector('#snack').textContent,on:document.querySelector('#snack').classList.contains('on')}));
 ok('N7 點標記會說明這個路口的問題',ts.on&&/中央路與中興路口｜.*十大易肇事路口/.test(ts.t),JSON.stringify(ts))}
 // 導航提醒
 await a.T(()=>{const g=[-200,54,300,54];__T.NAV.mode='foot';__T.setRoute(g,[{type:'depart',text:'出發',icon:'navigation',len:500},{type:'arrive',text:'抵達目的地',icon:'flag',len:0}],500)});
 const hz=await a.T(()=>__T.NAV.hz.map(h=>({n:h.n,c:h.c,neg:!!h.neg,at:Math.round(h.at)})));
 ok('N13 導航沿途提醒包含問題路口',hz.some(h=>h.neg&&/信東路/.test(h.n)),JSON.stringify(hz));
 const txt=await a.T(()=>document.querySelector('#pane').innerText);ok('N14 介面文字沒有全形句號',!/。/.test(txt));
 ok('N15 全程無 JS 錯誤',a.log.filter(l=>!/willReadFrequently/.test(l)).length===0,a.log.join(' | ').slice(0,300));
 await a.ctx.close()}
{const a=await open({browser,time:T,touch:true,viewport:{width:320,height:568}});const {page}=a;await a.wait(300);
 await page.click('#nav [data-t=routes]');await a.wait(300);await page.evaluate(()=>document.querySelector('#grab').dispatchEvent(new MouseEvent('click',{detail:0})));await a.wait(300);
 await page.evaluate(()=>document.querySelector('#ng-t').click());await a.wait(300);
 const o=await a.T(()=>{const p=document.querySelector('#pane');return {ow:p.scrollWidth-p.clientWidth,bad:[...p.querySelectorAll('.ngr,.ngr *')].filter(e=>e.getBoundingClientRect().right>p.getBoundingClientRect().right+1).length}});
 ok('N16 320 寬度下清單不溢出',o.ow<=0&&o.bad===0,JSON.stringify(o));await a.ctx.close()}
{const a=await open({browser,time:T,touch:true,geo:{latitude:24.67856,longitude:120.89707,accuracy:8}});const {page}=a;await a.wait(400);
 await a.T(()=>__T.navStart(__T.byId('home'),'moto'));await page.waitForFunction(()=>__T.NAV.on&&!__T.NAV.loading,null,{timeout:40000});await a.wait(300);
 const nv=await a.T(()=>({byp:__T.NAV.byp,neg:__T.NAV.inf.neg,fb:__T.NAV.fb,dist:Math.round(__T.NAV.dist),steps:__T.NAV.steps.map(s=>s.text),tags:[...document.querySelectorAll('#pane .tags .tg')].map(x=>x.textContent),hz:__T.NAV.hz.map(h=>h.n+(h.neg?'*':''))}));
 const via=a.routeReq.filter(u=>/continue_straight=true/.test(u)).length;
 ok('N17 從頭份廠騎機車回租屋處：即時路線會試繞行點並繞開問題路口',!nv.fb&&via>=2&&via<=12&&nv.byp>0&&nv.tags.includes('已繞開問題路口')&&!nv.steps.some(t=>/迴轉/.test(t)),JSON.stringify({via,byp:nv.byp,neg:nv.neg,dist:nv.dist,tags:nv.tags}));
 ok('N18 繞行後的轉彎指示連貫，頭尾是出發與抵達',/出發/.test(nv.steps[0])&&nv.steps[nv.steps.length-1]==='抵達租屋處'&&nv.steps[nv.steps.length-2]==='右轉進自強路93號騎樓停機車'&&nv.steps.filter(t=>/出發|抵達/.test(t)).length===2,nv.steps.join(' → '));
 const un=await a.T(()=>{const g=__T.NAV.g;return __T.NAV.steps.slice(1,-2).filter(s=>!/[路街巷弄道]/.test(s.text)).length});
 ok('N18b 機車繞行途中不走沒有路名的通道（進出起終點除外）',un===0,un);
 const sum=await a.T(()=>__T.NAV.steps.reduce((x,s)=>x+s.len,0));ok('N19 各步驟距離加總等於全程',Math.abs(sum-nv.dist)<30,Math.round(sum)+' / '+nv.dist);
 ok('N20 全程無 JS 錯誤',a.log.filter(l=>!/willReadFrequently/.test(l)).length===0,a.log.join(' | ').slice(0,300));await a.ctx.close()}
{const a=await open({browser,time:T,touch:true,block:true,geo:{latitude:24.67856,longitude:120.89707,accuracy:8}});const {page}=a;await a.wait(400);
 await a.T(()=>__T.navStart(__T.byId('home'),'moto'));await page.waitForFunction(()=>__T.NAV.on&&!__T.NAV.loading,null,{timeout:40000});await a.wait(300);
 const nv=await a.T(()=>({emb:__T.NAV.emb,neg:__T.NAV.inf.neg,dist:Math.round(__T.NAV.dist)}));
 ok('N21 連不上路線服務時，內建路線也是繞開後的版本',nv.emb&&nv.neg===3&&nv.dist>1900,JSON.stringify(nv));await a.ctx.close()}
await browser.close();const f=R.filter(r=>!r.pass);console.log(`\n${R.length-f.length}/${R.length} passed`);
})();
