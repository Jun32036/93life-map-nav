const WMIN=10,DETOUR=1.25,num=(v,d,a,b)=>{v=parseFloat(v);return v>=a&&v<=b?v:d};
const wkV=()=>num(WLK.sp,3.6,1,9)*1000/60,wkSt=()=>num(WLK.st,57,20,130)/100,wkHt=()=>num(WLK.ht,183,100,230);
/* 邁開步伐：步頻不變，步長換成身高 × 0.415 的常用估算值；比現在的步長短就不畫 */
const wkV2=()=>{const s2=wkHt()*.00415;return s2>wkSt()*1.05?wkV()/wkSt()*s2:0};
const wkDist=p=>{const e=PR['home>'+p.id];return e&&e.foot?e.foot.d:p.d*DETOUR};
const wkMin=p=>Math.max(1,Math.round(wkDist(p)/wkV())),wkIn=p=>p.id!=='home'&&wkDist(p)<=wkV()*WMIN;
const walkMin=d=>Math.max(1,Math.round(d*DETOUR/wkV()));
const fmtD=d=>d<1000?Math.round(d)+' m':(d/1000).toFixed(1)+' km';

