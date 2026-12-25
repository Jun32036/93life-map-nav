const {open,ok,R}=require('../lib.js');
(async()=>{
  let s=await open({time:'2026-12-18T19:00:00+08:00',geo:false,hash:'#rental'});let {page,T}=s;await s.wait(300);
  let a=await T(()=>({n:document.querySelectorAll('#pane .row.td').length,tc:document.querySelector('#tc').textContent,first:document.querySelector('#pane .row.td span').textContent,cc:document.querySelector('#cc').textContent}));
  ok('L1 入住待辦 6 項',a.n===6&&a.tc==='0 / 6'&&a.first==='買延長線'&&a.cc==='0 / 23',JSON.stringify(a));
  await page.click('#pane .row.td input[data-td=ext]');
  a=await T(()=>({tc:document.querySelector('#tc').textContent,st:JSON.parse(localStorage.getItem('tf6-todo')),cs:localStorage.getItem('tf-checks'),cc:document.querySelector('#cc').textContent}));
  ok('L2 勾選待辦不影響看房檢查',a.tc==='1 / 6'&&a.st.ext===true&&a.cs===null&&a.cc==='0 / 23',JSON.stringify(a));
  await page.click('#c-0');a=await T(()=>({cs:JSON.parse(localStorage.getItem('tf-checks')),td:JSON.parse(localStorage.getItem('tf6-todo'))}));
  ok('L3 看房檢查照舊',a.cs[0]===true&&Object.keys(a.td).length===1,JSON.stringify(a));
  a=await T(()=>({from:document.querySelector('#ls-from').value,to:document.querySelector('#ls-to').value,dep:document.querySelector('#ls-dep').value,d:document.querySelector('#ls-d').textContent,kd:[...document.querySelectorAll('#lsx .kd')].map(k=>k.innerText.replace(/\n/g,' ')+(k.classList.contains('so')?' *':'')+(k.classList.contains('pa')?' (過)':''))}));
  ok('L4 租約預設帶入簽約內容',a.from==='2026-12-20'&&a.to==='2027-12-19'&&a.dep==='18400'&&a.d==='距離到期還有 366 天',JSON.stringify([a.from,a.to,a.dep,a.d]));
  ok('L5 重要日期 7 筆、依日期排序、含下次繳租',a.kd.length===7&&a.kd[0].startsWith('2026-12-18')&&a.kd.some(k=>k.startsWith('2027-01-10 下一次繳租金'))&&a.kd[1].includes('2 天後 *'),'\n  '+a.kd.join('\n  '));
  a=await T(()=>[...document.querySelectorAll('#fx .fact')].map(f=>f.querySelector('b').firstChild.textContent+':'+(f.querySelector('.ev')?.textContent||'-')));
  ok('L6 契約確認的項目',a.filter(x=>x.endsWith('契約確認')).length===8&&a.filter(x=>x.endsWith('現場確認')).length===3,a.join(' '));
  const body=await T(()=>document.querySelector('#pane').innerText);
  ok('L7 頁面沒有屋主姓名',!/屋主為|屋主：|房東為|房東：/.test(await page.content()));
  ok('L8 沒有全形句號',!body.includes('。'));
  await page.click('#nav [data-t=gear]');await s.wait(200);a=await T(()=>!!document.querySelector('#g-ext')&&document.querySelector('.gi[data-id=ext]').innerText);
  ok('L9 裝備多了延長線',a&&a.includes('延長線'),String(a).replace(/\n/g,' ').slice(0,80));
  // 2027-01-05：過期項目變淡、下一次繳租為 01-10
  await s.browser.close();s=await open({time:'2027-01-05T09:00:00+08:00',geo:false,hash:'#rental'});({page,T}=s);
  a=await T(()=>[...document.querySelectorAll('#lsx .kd')].map(k=>k.innerText.replace(/\n/g,' ')+(k.classList.contains('so')?' *':'')+(k.classList.contains('pa')?' (過)':'')));
  ok('L10 日期過了會變淡，繳租日 5 天後標紅',a.filter(k=>k.endsWith('(過)')).length===2&&a.some(k=>k.startsWith('2027-01-10')&&k.includes('5 天後 *')),a.slice(0,5).join(' / '));
  await s.browser.close();s=await open({time:'2027-01-15T09:00:00+08:00',geo:false,hash:'#rental'});({page,T}=s);
  a=await T(()=>[...document.querySelectorAll('#lsx .kd')].map(k=>k.innerText.replace(/\n/g,' ')).find(k=>k.includes('繳租')));
  ok('L11 過了 10 日改顯示下個月',a.startsWith('2027-02-10'),a);
  ok('L12 沒有 console 錯誤',s.log.length===0,s.log.join('|'));await s.browser.close();
  for(const [n,vp] of [['phone',{width:412,height:915}]]){
    s=await open({time:'2026-12-18T19:00:00+08:00',geo:false,hash:'#rental',viewport:vp});({page,T}=s);await T(()=>{document.querySelector('#sheet').style.height='780px'});
    for(const [j,sel] of [['todo','#s-todo'],['fact','#s-fact'],['lease','#lsx']]){await T(sel=>{const p=document.querySelector('#pane');p.scrollTop=document.querySelector(sel).offsetTop-p.offsetTop-40},sel);await s.wait(150);await s.shot('v65-'+n+'-'+j)}
    const o=await T(()=>{const p=document.querySelector('#pane');return {ov:p.scrollWidth-p.clientWidth,bad:[...p.querySelectorAll('*')].filter(e=>e.getBoundingClientRect().right>p.getBoundingClientRect().right+1&&!e.closest('.acts')).length}});
    ok('L13 版面沒有溢出',o.ov<=0&&o.bad===0,JSON.stringify(o));await s.browser.close()}
  const f=R.filter(r=>!r.pass);console.log(`\n${R.length-f.length}/${R.length} pass`);process.exit(f.length?1:0);
})().catch(e=>{console.error(e);process.exit(1)});
