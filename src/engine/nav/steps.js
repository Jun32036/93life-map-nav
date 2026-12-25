/* ---------- 定位與導航 ---------- */
const m2ll=(x,y)=>[H[0]+y/ER*180/Math.PI,H[1]+x/(ER*KC)*180/Math.PI];
const GPS={on:false,wait:false,id:null,x:0,y:0,acc:0,hd:null,follow:false,err:'',waiters:[]};
const NAV={on:false,loading:false,dest:null,from:null,mode:'foot',voice:true,g:null,cum:null,steps:[],dist:0,dur:0,prog:0,seg:0,px:0,py:0,hd:null,si:1,sim:null,said:{},off:0,last:0,fb:false,arr:false,wl:null,origin:'',tok:0,emb:false,hz:[],hzc:null,inf:{tot:0,hot:0,mw:0,ped:0},det:false,alt:false,byp:0,mwy:false};
{const sv=store.get('tf5-nav',{});if(['foot','bike','moto'].includes(sv.mode))NAV.mode=sv.mode;if(sv.voice===false)NAV.voice=false}
const PROF={foot:['routed-foot','步行','directions_walk',wkV()/60,'walking'],moto:['routed-car','機車','two_wheeler',25/3.6,'two-wheeler'],bike:['routed-bike','腳踏車','directions_bike',4.2,'bicycling']};
const TH={foot:[50,12],bike:[120,25],moto:[200,40]};
const MOD={left:'左轉',right:'右轉','slight left':'靠左前進','slight right':'靠右前進','sharp left':'向左急轉','sharp right':'向右急轉',straight:'直走',uturn:'迴轉'};
const TI={left:'turn_left',right:'turn_right','slight left':'turn_slight_left','slight right':'turn_slight_right','sharp left':'turn_sharp_left','sharp right':'turn_sharp_right',straight:'straight',uturn:'u_turn_left'};
const spD=d=>d<100?Math.max(10,Math.round(d/10)*10)+' 公尺':d<1000?Math.round(d/50)*50+' 公尺':(d/1000).toFixed(1)+' 公里';
const navD=d=>d<1000?Math.max(0,Math.round(d/10)*10)+' m':(d/1000).toFixed(1)+' km';
let snackT;function toast(t){const e=$('#snack');e.textContent=t;e.classList.add('on');clearTimeout(snackT);snackT=setTimeout(()=>e.classList.remove('on'),4500)}
function say(t,q){if(!NAV.voice||!('speechSynthesis' in window))return;try{if(!q)speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='zh-TW';speechSynthesis.speak(u)}catch(e){}}
const LTI=['turn_left','turn_sharp_left','u_turn_left'],isL=s=>LTI.includes(s.icon)&&LTT.includes(s.type);
function stepOf(s){const m=s.maneuver,n=s.name||'',md=MOD[m.modifier];let t,i=TI[m.modifier]||'straight';
  switch(m.type){
    case 'depart':t=n?`沿${n}出發`:'出發';i='navigation';break;
    case 'arrive':t='抵達目的地';i='flag';break;
    case 'via':t='經過中繼點'+(s.via?' '+s.via:'')+(n?`，沿${n}繼續`:'');i='place';break;
    case 'roundabout':case 'rotary':t=`進入圓環，從第 ${m.exit||1} 個出口離開`;i='roundabout_right';break;
    case 'new name':case 'continue':t=(md&&m.modifier!=='straight'?md:'繼續直走')+(n?`，走${n}`:'');break;
    case 'end of road':t='到路底'+(md||'轉彎')+(n?`，進入${n}`:'');break;
    case 'fork':t=(/left/.test(m.modifier||'')?'岔路靠左':'岔路靠右')+(n?`，走${n}`:'');break;
    case 'merge':t='匯入'+(n||'主線');break;
    case 'on ramp':case 'off ramp':t=(md?md+'，':'')+'走匝道';break;
    default:t=(md||'繼續前進')+(n?`，進入${n}`:'')}
  return {type:m.type,text:t,icon:i,len:s.distance,nm:n}}
