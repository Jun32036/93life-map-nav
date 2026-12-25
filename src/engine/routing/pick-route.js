function hinPark(g,steps,mode){const n=g.length,a=toM(HIN.ll[0],HIN.ll[1]),d=toM(HIN.door[0],HIN.door[1]);if(n<4||Math.hypot(g[n-2]-a[0],g[n-1]-a[1])>12)return false;
  let i=n-4,acc=0;while(i>0&&(acc+=Math.hypot(g[i+2]-g[i],g[i+3]-g[i+1]))<30)i-=2;
  const hd=Math.atan2(g[n-2]-g[i],g[n-1]-g[i+1])*180/Math.PI;if(Math.abs(((hd-HIN.brg+540)%360)-180)>30)return false;
  g.push(d[0],d[1]);steps.splice(steps.length-1,0,{type:'turn',text:'右轉進自強路93號騎樓停'+(mode==='bike'?'腳踏車':'機車'),icon:'turn_right',len:Math.hypot(d[0]-g[n-2],d[1]-g[n-1]),nm:'',park:1});
  steps[steps.length-1].text='抵達租屋處';return true}
/* 左轉的替代走法：在左轉路口直走過去，或先右轉，請路網從那裡繞回來 */
function ltVia(R){const out=[];(R.st||[]).forEach(s=>{const m=s.maneuver||{};if(out.length>=6||!LTT.includes(m.type)||!LTM.includes(m.modifier)||!m.location||m.bearing_before==null)return;
  const [x,y]=toM(m.location[1],m.location[0]),b=m.bearing_before*Math.PI/180,fx=Math.sin(b),fy=Math.cos(b);out.push([x+fx*120,y+fy*120],[x+fy*120,y-fx*120]);if(m.modifier==='uturn')out.push([x-fy*120,y+fx*120])});return out}
function pickRoute(rs,mode){rs.forEach(r=>{if(!r.inf)r.inf=routeInfo(r.g);if(r.lt==null)r.lt=lts(r.st);if(r.ut==null)r.ut=(r.st||[]).filter(t=>(t.maneuver||{}).modifier==='uturn').length});let ok=rs.filter(r=>r.inf.mw<80);if(!ok.length)return null;
  /* 禁區是硬條件：只要有不進禁區的路線，就只從那些裡面挑，最快的排前面 */
  const b0=banned(ok[0].inf,mode),c=ok.filter(r=>!banned(r.inf,mode));if(c.length&&c.length<ok.length)ok=b0?c.sort((a,b)=>a.dur-b.dur):c;
  /* 機車與腳踏車不迴轉：有不必迴轉的走法就只從那些裡面挑 */
  if(mode!=='foot'&&ok.some(r=>r.ut)){const nu=ok.filter(r=>!r.ut&&r.dist<=ok[0].dist*3+600);if(nu.length)ok=ok[0].ut?nu.sort((a,b)=>a.dur-b.dur):nu}
  const f=ok[0],K=NEGK[mode]||120,TK=mode==='foot'?10:25;let best=f;
  ok.forEach(r=>{if(r===f||r.dist>f.dist*1.25+60)return;const dh=best.inf.hot-r.inf.hot,dn=best.inf.neg-r.inf.neg,dp=mode==='foot'?r.inf.ped-best.inf.ped:0;
    if((dh>=30||dn>=1||(dp>=100&&dh>=0&&dn>=0))&&dh*1.5+dn*K+dp*.25-(r.dist-best.dist)-((r.nt||0)-(best.nt||0))*TK>0)best=r});
  const sf=best,LK=LTK[mode]||0;
  ok.forEach(r=>{if(r.lt>=best.lt||(banned(r.inf,mode)&&!banned(sf.inf,mode))||r.inf.neg>sf.inf.neg||r.inf.hot>sf.inf.hot+30||r.dist>sf.dist*1.35+120)return;if(r.dur+r.lt*LK<best.dur+best.lt*LK)best=r});
  best.utd=mode!=='foot'&&rs[0].ut>0&&!best.ut;best.alt=sf!==rs[0]&&best===sf&&!best.utd;best.ltd=Math.max(0,rs[0].lt-best.lt);best.byp=rs[0].inf.neg-best.inf.neg;best.bb=b0&&!banned(best.inf,mode);return best}
/* 繞開問題路口：在路口兩側各找一個繞行點，請路網再算一次 */
function viaPts(r){const out=[];r.inf.nl.slice().sort((a,b)=>NEG[b.i].w-NEG[a.i].w).slice(0,2).forEach(h=>{const g=r.g,k=h.k,dx=g[k+2]-g[k],dy=g[k+3]-g[k+1],l=Math.hypot(dx,dy)||1,n=NEG[h.i],d=n.g?280:130;
    out.push([n.x-dy/l*d,n.y+dx/l*d],[n.x+dy/l*d,n.y-dx/l*d])});return out}
function viaSteps(R){if(!R.legs||R.legs.length!==2)return null;const a=R.legs[0].steps,b=R.legs[1].steps;if(a.length<2||b.length<2)return null;
  const arr=a[a.length-1].maneuver,dep=b[0].maneuver,t=((dep.bearing_after-arr.bearing_before+540)%360)-180,u=Math.abs(t);if(u>120)return null;
  const s=a.slice(0,-1),last=s[s.length-1];
  if(u<30&&(b[0].name||'')===(last.name||'')){s[s.length-1]=Object.assign({},last,{distance:last.distance+b[0].distance});return s.concat(b.slice(1))}
  return s.concat([Object.assign({},b[0],{maneuver:Object.assign({},dep,{type:u<30?'new name':'turn',modifier:u<30?'straight':u<55?(t>0?'slight right':'slight left'):t>0?'right':'left'})})],b.slice(1))}
/* 回頭路：路線上有一段在 25 公尺內折返 */
function spur(g){for(let i=2;i<g.length-2;i+=2){const ax=g[i]-g[i-2],ay=g[i+1]-g[i-1],bx=g[i+2]-g[i],by=g[i+3]-g[i+1],la=Math.hypot(ax,ay),lb=Math.hypot(bx,by);if(la>6&&lb>6&&(ax*bx+ay*by)/(la*lb)<-.9)return true}return false}
/* 沒有路名的通道（停車場、私人通道）長度，起終點那一步不算；機車與腳踏車的繞行不能多走這種路，多一個轉彎以 25 公尺計 */
function unn(st){let d=0;for(let i=1;i<st.length-1;i++)if(!st[i].name)d+=st[i].distance;return d}
const RINF=new Map(),rinf=g=>{let v=RINF.get(g);if(!v){v=routeInfo(g);RINF.set(g,v)}return v};
