/* ---------- 世界裡的介面：資訊畫在路面、立在路口、掛在建築上 ---------- */
const WFT='"Google Sans Flex","Noto Sans TC",Roboto,sans-serif';
/* 以世界座標 (x,y) 為原點、(ux,uy) 為字的上方，在地面上畫圖，單位是公尺 */
function gnd(x,y,ux,uy,fn){const p=proj(x,y,0),a=proj(x+uy,y-ux,0),b=proj(x-ux,y-uy,0);cx.save();cx.transform(a[0]-p[0],a[1]-p[1],b[0]-p[0],b[1]-p[1],p[0],p[1]);fn();cx.restore()}
const upOK=(x,y,ux,uy)=>proj(x+ux,y+uy,0)[1]<=proj(x,y,0)[1];
/* 立在地上的桿子：回傳桿頂的 y */
function post(x,y,h,col){if(h<=0)return y;cx.fillStyle='rgba(38,50,72,.2)';cx.beginPath();cx.ellipse(x,y,4.5,1.8,0,0,7);cx.fill();cx.strokeStyle=col||'#5f6368';cx.lineWidth=2;cx.lineCap='butt';cx.beginPath();cx.moveTo(x,y);cx.lineTo(x,y-h);cx.stroke();cx.lineCap='round';return y-h}
function plate(x0,y0,x1,y1,fill,line,r){cx.fillStyle='rgba(38,50,72,.2)';cx.beginPath();cx.roundRect(x0+.5,y0+1.5,x1-x0,y1-y0,r);cx.fill();cx.fillStyle=fill;cx.beginPath();cx.roundRect(x0,y0,x1-x0,y1-y0,r);cx.fill();if(line){cx.strokeStyle=line;cx.lineWidth=1.25;cx.stroke()}}
const RWID=()=>Math.max(10,Math.min(18,7*S.z));
/* 路面上的方向箭頭：沿折線 g 從里程 s0 開始，每隔一段畫一個 */
function chev(g,s0,w){if(S.z<.15)return;const sp=Math.max(12,30/S.z),hw=Math.max(2.4,w*.26);let acc=0,next=Math.max(s0+sp*.5,sp*.5);cx.strokeStyle='rgba(255,255,255,.95)';cx.lineWidth=Math.max(1.6,w*.16);cx.lineJoin='miter';cx.lineCap='butt';cx.beginPath();
  for(let i=0;i+3<g.length;i+=2){const l=Math.hypot(g[i+2]-g[i],g[i+3]-g[i+1]);if(l<.01)continue;
    if(acc+l>=next){const a=proj(g[i],g[i+1],0),b=proj(g[i+2],g[i+3],0);if(!((a[0]<-20&&b[0]<-20)||(a[0]>W+20&&b[0]>W+20)||(a[1]<-20&&b[1]<-20)||(a[1]>Hh+20&&b[1]>Hh+20))){const dl=Math.hypot(b[0]-a[0],b[1]-a[1])||1,ux=(b[0]-a[0])/dl,uy=(b[1]-a[1])/dl;
        for(let d=next;d<=acc+l;d+=sp){const t=(d-acc)/l,x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t;cx.moveTo(x-ux*hw-uy*hw,y-uy*hw+ux*hw);cx.lineTo(x+ux*hw*.7,y+uy*hw*.7);cx.lineTo(x-ux*hw+uy*hw,y-uy*hw-ux*hw)}}
      next+=Math.ceil((acc+l-next+.001)/sp)*sp}
    acc+=l}
  cx.stroke();cx.lineJoin='round';cx.lineCap='round'}
/* 導航：距離寫在路面上，轉彎牌立在路口 */
const DMARK={foot:[100,50,20],moto:[300,200,100,50],bike:[200,100,50]};
function navWorld(){if(!NAV.g||NAV.loading||NAV.arr||!NAV.steps[NAV.si])return;const st=NAV.steps[NAV.si],pv=NAV.steps[NAV.si-1],dir=s=>{const a=pointAt(Math.max(0,s-1.5)),b=pointAt(Math.min(NAV.dist,s+1.5)),l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return [(b[0]-a[0])/l,(b[1]-a[1])/l]};
  if(S.z>=.9&&st.at!=null)(DMARK[NAV.mode]||DMARK.moto).forEach(m=>{const at=st.at-m;if(at<NAV.prog+8||at<(pv&&pv.at||0)+6)return;const q=pointAt(at);let [ux,uy]=dir(at);if(!upOK(q[0],q[1],ux,uy)){ux=-ux;uy=-uy}
    const f=Math.max(5,15/S.z),t=m+' m';gnd(q[0],q[1],ux,uy,()=>{cx.font='700 '+f+'px '+WFT;cx.textAlign='center';cx.textBaseline='middle';const w=cx.measureText(t).width/2+f*.55;cx.fillStyle='#1558d6';cx.beginPath();cx.roundRect(-w,-f*.8,w*2,f*1.6,f*.5);cx.fill();cx.fillStyle='#fff';cx.fillText(t,0,f*.06)})})}
function navSigns(){tsign=null;if(!NAV.g||NAV.loading||NAV.arr)return;const flat=S.tilt>.98;cx.save();cx.textBaseline='middle';cx.textAlign='left';
  for(let i=NAV.steps.length-2;i>=NAV.si;i--){const s=NAV.steps[i];if(i<1||s.at==null||s.type==='arrive'||s.type==='depart')continue;const cur=i===NAV.si,w=pointAt(s.at),q=proj(w[0],w[1],0);if(q[0]<-40||q[0]>W+40||q[1]<topPad-10||q[1]>Hh+50)continue;
    if(!cur&&S.z<1)continue;const r=cur?11:7,t=cur?(s.nm||s.text.split('，')[0]):'',top=flat?q[1]+r+4:post(q[0],q[1],cur?34:22,'#1c1c1e');
    cx.font='700 13px '+WFT;const tw=t?Math.min(150,cx.measureText(t).width)+9:0,x0=q[0]-r-5,x1=q[0]+r+5+tw,y0=top-r*2-8;
    cx.globalAlpha=cur?1:.82;plate(x0,y0,x1,top,'#1c1c1e',cur?'#ffd333':null,cur?9:7);
    const k=r*2;cx.save();cx.translate(q[0]-k/2,(y0+top)/2-k/2);cx.scale(k/24,k/24);cx.fillStyle='#ffd333';cx.fill(p2(s.icon||'straight'));cx.restore();
    if(t){cx.fillStyle='#fff';cx.fillText(t,q[0]+r+4,(y0+top)/2+.5,150)}cx.globalAlpha=1;
    if(cur)tsign=[x0,y0,x1,top,s]}
  cx.restore()}
/* 戰術地圖的座標格線：格子大小跟著縮放換，角落寫分區代號 */
function tacGrid(){const c=[unproj(0,topPad),unproj(W,topPad),unproj(0,Hh),unproj(W,Hh)],x0=Math.min(...c.map(p=>p[0])),x1=Math.max(...c.map(p=>p[0])),y0=Math.min(...c.map(p=>p[1])),y1=Math.max(...c.map(p=>p[1]));
  const sp=S.z>=1.1?100:S.z>=.3?500:S.z>=.12?1000:5000,nx=Math.ceil((x1-x0)/sp),ny=Math.ceil((y1-y0)/sp);if(nx>40||ny>60)return;
  const gx0=Math.floor(x0/sp)*sp,gy0=Math.floor(y0/sp)*sp,ln=(ax,ay,bx,by,k)=>{const p=proj(ax,ay,0),q=proj(bx,by,0);cx.strokeStyle=k?'rgba(228,223,200,.42)':'rgba(228,223,200,.2)';cx.beginPath();cx.moveTo(p[0],p[1]);cx.lineTo(q[0],q[1]);cx.stroke()};
  cx.save();cx.lineWidth=1;cx.lineCap='butt';
  for(let x=gx0;x<=x1+sp;x+=sp)ln(x,y0-sp,x,y1+sp,Math.round(x/sp)%5===0);
  for(let y=gy0;y<=y1+sp;y+=sp)ln(x0-sp,y,x1+sp,y,Math.round(y/sp)%5===0);
  if(sp*S.z>=70){cx.font='600 10px ui-monospace,Menlo,Consolas,monospace';cx.textAlign='left';cx.textBaseline='top';cx.fillStyle='rgba(228,223,200,.8)';const A=n=>{n=((n%676)+676)%676;return String.fromCharCode(65+Math.floor(n/26))+String.fromCharCode(65+n%26)};
    for(let x=gx0;x<=x1;x+=sp)for(let y=gy0;y<=y1+sp;y+=sp){const p=proj(x,y,0);if(p[0]<-30||p[0]>W||p[1]<topPad||p[1]>Hh)continue;cx.fillText(A(Math.round(x/sp)+338)+' '+String(((Math.round(y/sp)%1000)+1000)%1000).padStart(3,'0'),p[0]+4,p[1]+3)}}
  cx.restore()}
function tacHud(){const e=$('#thud');if(!e)return;if(!TAC){if(e.textContent)e.textContent='';return}const l=m2ll(S.x,S.y),b=Math.round(((S.rot*180/Math.PI)%360+360)%360)%360,t=`N ${l[0].toFixed(5)}  E ${l[1].toFixed(5)}  方位 ${String(b).padStart(3,'0')}`;if(e.textContent!==t)e.textContent=t}
function setTac(on){TAC=!!on;store.set('tf10-tac',TAC);if(TAC)root.dataset.tac='1';else delete root.dataset.tac;const b=$('#tac-b');if(b){b.setAttribute('aria-pressed',TAC);b.lastChild.textContent='戰術地圖：'+(TAC?'開':'關')}draw()}
let tsign=null;
/* 導航中只留和這趟路有關的店名：中繼點、接下來轉彎處的地標；調整路線時全部顯示，方便挑中繼點 */
function navKeep(){if(NAV.edit)return null;if(!NAV.g||NAV.loading){if(!MIS)return null;const q=MIS.p;return b=>b.n===q.n&&Math.hypot(b.x-q.x,b.y-q.y)<=80}const pts=[];
  NAV.via.forEach(v=>{if(v.id&&!v.done)pts.push([v.x,v.y,v.n])});
  NAV.steps.forEach((s,i)=>{if(s.lm&&!s.lm.sig&&i>NAV.si&&!NAV.arr)pts.push([s.lm.x,s.lm.y,s.lm.n])});
  return b=>pts.some(p=>{const d=Math.hypot(b.x-p[0],b.y-p[1]);return b.n===p[2]?d<=80:d<=10})}
/* 專注模式：選好目的地開始導航後，只留目的地、租屋處、中繼點與轉彎處地標的外觀，其他建築一律素色，店家招牌、品牌色與立體模型都收起 */
function focKeep(){const nk=navKeep();if(!nk)return null;const ids=new Set([(NAV.g&&!NAV.loading?NAV.dest:MIS.p).id,'home']);if(NAV.g)NAV.via.forEach(v=>{if(v.id&&!v.done)ids.add(v.id)});
  return b=>(b.lm&&ids.has(b.lm.p.id))||(!!b.n&&nk(b))}
