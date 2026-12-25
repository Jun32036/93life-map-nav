/* ---------- 底部面板 ---------- */
let SH='half',padAn=0;
const stageH=()=>stage.clientHeight;
const sheetPx=s=>s==='peek'?68:s==='full'?Math.max(200,stageH()-(root.dataset.nav?128:76)):Math.max(120,Math.round(stageH()*.32));
function syncPad(anim,keep){
  const h=wide.matches?0:sheet.offsetHeight,target=wide.matches?0:Math.min(sheetPx(SH),Hh*.5);
  stage.style.setProperty('--sh',(wide.matches?0:Math.min(sheetPx(SH),stageH()-150))+'px');
  if(!anim){botPad=target;render();return}
  const id=++padAn,f=botPad,t0=performance.now();const st=n=>{if(id!==padAn)return;const k=Math.min(1,(n-t0)/250),a=keep&&unproj(W/2,Hh/2);botPad=f+(target-f)*k;if(a){CY=topPad+(Hh-topPad-botPad)*.55;const b=unproj(W/2,Hh/2);S.x+=a[0]-b[0];S.y+=a[1]-b[1]}render();if(k<1)requestAnimationFrame(st)};requestAnimationFrame(st);
}
function setSheet(s,anim=true,keep){SH=s;stage.dataset.sh=wide.matches?'':s;if(!wide.matches){sheet.style.transition=anim?'':'none';sheet.style.height=sheetPx(s)+'px'}syncPad(anim,keep)}
const grab=$('#grab');let dg=null;
grab.addEventListener('pointerdown',e=>{if(wide.matches)return;grab.setPointerCapture(e.pointerId);dg={y:e.clientY,h:sheet.offsetHeight,m:0};sheet.style.transition='none'});
grab.addEventListener('pointermove',e=>{if(!dg)return;const d=dg.y-e.clientY;dg.m=Math.max(dg.m,Math.abs(d));sheet.style.height=Math.max(68,Math.min(sheetPx('full'),dg.h+d))+'px'});
const gend=()=>{if(!dg)return;const h=sheet.offsetHeight,m=dg.m;dg=null;setSheet(m<6?(SH==='half'?'full':'half'):['peek','half','full'].map(s=>[Math.abs(sheetPx(s)-h),s]).sort((a,b)=>a[0]-b[0])[0][1])};
grab.addEventListener('pointerup',gend);grab.addEventListener('pointercancel',gend);
grab.addEventListener('click',e=>{if(e.detail===0)setSheet(SH==='half'?'full':'half')});
$('#pane').addEventListener('click',e=>{if(SH==='peek'&&!wide.matches&&!e.target.closest('button,a,input,label,[role=button]'))setSheet('half')});
const mapRO=new ResizeObserver(resize);mapRO.observe(mapw);
/* 電腦版與手機版切換：auto 跟著視窗寬度，手動選擇會記住 */
function applyLayout(){
  const nat=natLay(),lay=forced==='auto'?nat:forced,app=$('#app');
  root.dataset.layout=lay;root.dataset.frame=lay==='narrow'&&nat==='wide'?'phone':'';
  app.style.cssText='';root.removeAttribute('data-scaled');
  if(lay==='wide'&&innerWidth<LW){const s=innerWidth/LW;root.dataset.scaled='1';app.style.cssText=`inset:0 auto auto 0;width:${LW}px;height:${Math.round(innerHeight/s)}px;transform:scale(${s});transform-origin:0 0`}
  const b=$('#lay'),to=lay==='wide'?'手機版':'電腦版';b.innerHTML=ic(lay==='wide'?'smartphone':'computer')+`<span>${to}</span>`;b.setAttribute('aria-label','切換成'+to);b.title='切換成'+to;
  stage.dataset.sh=lay==='wide'?'':SH;sheet.style.transition='none';sheet.style.height=lay==='wide'?'':sheetPx(SH)+'px';
  resize();
}
function toggleLayout(){const next=root.dataset.layout==='wide'?'narrow':'wide';forced=next===natLay()?'auto':next;store.set('tf4-layout',forced);applyLayout()}
$('#lay').onclick=toggleLayout;$('#back').onclick=toggleLayout;
addEventListener('resize',applyLayout);

