const {open,ok,R}=require('../lib.js');
(async()=>{
  const s=await open({time:'2026-12-18T10:00:00+08:00',geo:false,touch:true,viewport:{width:390,height:664}});const {page,T}=s;await s.wait(2200); /* 等進場運鏡播完 */
  const cdp=await page.context().newCDPSession(page);
  const tp=(pts)=>pts.map((p,i)=>({x:p[0],y:p[1],id:p[2]??i,radiusX:8,radiusY:8,force:1}));
  const send=(type,pts)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:tp(pts)});
  const st=()=>T(()=>({z:__T.S.z,rot:__T.S.rot,x:__T.S.x,y:__T.S.y,sh:__T.sh(),vs:visualViewport.scale,sel:__T.S.sel?.id||null}));
  const box=await page.locator('#cv').boundingBox();const cx=box.x+170,cy=box.y+230;
  const pinch=async(d0,d1,a0=0,a1=0,n=10,c=[cx,cy])=>{const P=(d,a)=>[[c[0]-Math.cos(a)*d/2,c[1]-Math.sin(a)*d/2,0],[c[0]+Math.cos(a)*d/2,c[1]+Math.sin(a)*d/2,1]];
    await send('touchStart',[P(d0,a0)[0]]);await send('touchStart',P(d0,a0));
    for(let i=1;i<=n;i++){const k=i/n;await send('touchMove',P(d0+(d1-d0)*k,a0+(a1-a0)*k));await s.wait(16)}
    await send('touchEnd',[P(d1,a1)[1]]);await send('touchEnd',[]);await s.wait(350)};
  let a=await st();
  await pinch(80,160);let b=await st();
  ok('G1 兩指張開放大，地圖不旋轉',Math.abs(b.z/a.z-2)<.1&&b.rot===a.rot&&b.vs===1,`z ${a.z.toFixed(2)}→${b.z.toFixed(2)} rot ${b.rot}`);
  ok('G1b 縮放時面板自動收合',b.sh==='peek',b.sh);
  a=b;await pinch(160,80,0,.14);b=await st();
  ok('G2 兩指捏合縮小，手指小幅歪斜（8°）不會轉動地圖',Math.abs(b.z/a.z-.5)<.05&&b.rot===a.rot,`z ${a.z.toFixed(2)}→${b.z.toFixed(2)} rot ${b.rot}`);
  a=b;await pinch(120,120,0,.8,16);b=await st();
  ok('G3 明顯扭轉（46°）才會旋轉',Math.abs((a.rot-b.rot)-(.8-.22))<.12,`rot ${a.rot.toFixed(2)}→${b.rot.toFixed(2)}`);
  await T(()=>{__T.S.rot=0;__T.render()});
  // 連點兩下放大
  const tapAt=async(x,y,hold=40)=>{await send('touchStart',[[x,y,0]]);await s.wait(hold);await send('touchEnd',[])};
  const empty=await T(()=>{const r=document.querySelector('#cv').getBoundingClientRect();return [r.left+60,r.top+150]});
  a=await st();const w0=await T(p=>{const r=document.querySelector('#cv').getBoundingClientRect();return __T.unproj?__T.unproj(p[0]-r.left,p[1]-r.top):null},empty);
  await tapAt(...empty);await s.wait(120);await tapAt(...empty);await s.wait(500);b=await st();
  ok('G4 連點兩下放大 1.8 倍',Math.abs(b.z/a.z-1.8)<.05,`z ${a.z.toFixed(2)}→${b.z.toFixed(2)}`);
  // 連點後按住上下拖：單指縮放
  a=b;await tapAt(...empty);await s.wait(120);await send('touchStart',[[empty[0],empty[1],0]]);for(let i=1;i<=10;i++){await send('touchMove',[[empty[0],empty[1]+i*6,0]]);await s.wait(16)}await send('touchEnd',[]);await s.wait(300);b=await st();
  ok('G5 連點後按住往下拖放大（單手）',b.z/a.z>1.6&&b.z/a.z<2.4,`z ${a.z.toFixed(2)}→${b.z.toFixed(2)}`);
  a=b;await s.wait(400);await tapAt(...empty);await s.wait(120);await send('touchStart',[[empty[0],empty[1],0]]);for(let i=1;i<=10;i++){await send('touchMove',[[empty[0],empty[1]-i*6,0]]);await s.wait(16)}await send('touchEnd',[]);await s.wait(300);b=await st();
  ok('G5b 往上拖縮小',b.z/a.z<.62&&b.z/a.z>.4,`z ${a.z.toFixed(2)}→${b.z.toFixed(2)}`);
  // 兩指同時點一下縮小
  a=b;await s.wait(400);await send('touchStart',[[cx-40,cy,0]]);await send('touchStart',[[cx-40,cy,0],[cx+40,cy,1]]);await s.wait(60);await send('touchEnd',[[cx+40,cy,1]]);await send('touchEnd',[]);await s.wait(500);b=await st();
  ok('G6 兩指點一下縮小',Math.abs(a.z/b.z-1.8)<.05,`z ${a.z.toFixed(2)}→${b.z.toFixed(2)}`);
  // 一指在地圖、一指在右側按鈕上
  a=b;const fab=await page.locator('#gohome').boundingBox();const f=[fab.x+22,fab.y+22];const m=[box.x+120,fab.y+22];
  await send('touchStart',[[m[0],m[1],0]]);await send('touchStart',[[m[0],m[1],0],[f[0],f[1],1]]);
  for(let i=1;i<=10;i++){await send('touchMove',[[m[0]-i*8,m[1],0],[f[0],f[1],1]]);await s.wait(16)}
  await send('touchEnd',[[m[0]-80,m[1],0]]);await send('touchEnd',[]);await s.wait(350);b=await st();
  ok('G7 一指在地圖、一指壓到按鈕上仍可縮放',b.z/a.z>1.25&&b.vs===1,`z ${a.z.toFixed(2)}→${b.z.toFixed(2)} 頁面縮放 ${b.vs}`);
  ok('G7b 沒有誤觸回租屋處',b.sel===a.sel,b.sel);
  // 兩指都在面板上：頁面不能被放大
  await page.click('#nav [data-t=rental]');await s.wait(350);const sb=await page.locator('#sheet').boundingBox();const sc=[sb.x+195,sb.y+sb.height/2];
  await pinch(80,200,0,0,10,sc);b=await st();ok('G8 在面板上張開兩指，整頁不會被放大',b.vs===1,'頁面縮放 '+b.vs);
  const ge=await T(()=>{const e=new Event('gesturestart',{cancelable:true,bubbles:true});document.querySelector('#pane').dispatchEvent(e);return e.defaultPrevented});
  ok('G9 Safari 的 gesturestart 被擋下',ge===true);
  // 單指：拖曳與點圖釘照舊
  await page.click('#nav [data-t=explore]');await s.wait(300);await T(()=>{__T.S.x=0;__T.S.y=0;__T.S.z=1.3;__T.S.rot=0;__T.render()});a=await st();
  await send('touchStart',[[cx,cy,0]]);for(let i=1;i<=8;i++){await send('touchMove',[[cx+i*6,cy+i*4,0]]);await s.wait(16)}await send('touchEnd',[]);await s.wait(300);b=await st();
  ok('G10 單指拖曳平移、不縮放',b.z===a.z&&(b.x!==a.x||b.y!==a.y),`x ${a.x.toFixed(0)}→${b.x.toFixed(0)}`);
  await T(()=>{__T.S.x=0;__T.S.y=0;__T.render()});await s.wait(400);
  const pin=await T(()=>{const r=document.querySelector('#cv').getBoundingClientRect(),sh=document.querySelector('#sheet').getBoundingClientRect().top;const c=__T.P.map(p=>{const q=__T.proj(p.x,p.y,0);return [r.left+q[0],r.top+q[1]-16,p.id]}).filter(c=>c[0]>30&&c[0]<300&&c[1]>170&&c[1]<sh-30&&c[2]!=='home');return c[0]});console.log('pin',pin);
  await tapAt(pin[0],pin[1]);await s.wait(600);b=await st();ok('G11 點圖釘照舊選取',b.sel!==null,b.sel+' (點 '+pin[2]+')');
  // 手機縮放鈕
  const zb=await T(()=>{const r=e=>document.querySelector(e).getBoundingClientRect(),z=r('.zoom'),h=r('#hm'),zi=r('#zin'),zo=r('#zout');return {vis:getComputedStyle(document.querySelector('.zoom')).display,w:zi.width,h:zi.height,order:zo.left<zi.left,gap:h.left-z.right,in:z.left>=0&&z.bottom<=innerHeight}});
  ok('G12 手機顯示縮放鈕，在定位鈕左邊',zb.vis==='flex'&&zb.w>=44&&zb.h>=44&&zb.order&&zb.gap>=6&&zb.in,JSON.stringify(zb));
  a=await st();await page.tap('#zin');await s.wait(600);b=await st();ok('G13 按 + 放大',Math.abs(b.z/a.z-1.6)<.05,`z ${a.z.toFixed(2)}→${b.z.toFixed(2)}`);
  await s.shot('v651-phone');
  ok('G14 沒有 console 錯誤',s.log.length===0,s.log.join('|'));
  await s.browser.close();const f2=R.filter(r=>!r.pass);console.log(`\n${R.length-f2.length}/${R.length} pass`);process.exit(f2.length?1:0);
})().catch(e=>{console.error(e);process.exit(1)});
