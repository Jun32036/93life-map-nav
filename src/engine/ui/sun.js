/* ---------- 日落 ---------- */
function sunTimes(date){
  const rad=Math.PI/180,d=new Date(date.getFullYear(),date.getMonth(),date.getDate(),12);
  const JD=d.getTime()/864e5+2440587.5,n=Math.ceil(JD-2451545+.0008),Js=n-H[1]/360;
  const M=(357.5291+.98560028*Js)%360,C=1.9148*Math.sin(M*rad)+.02*Math.sin(2*M*rad)+.0003*Math.sin(3*M*rad);
  const L=(M+C+180+102.9372)%360,Jt=2451545+Js+.0053*Math.sin(M*rad)-.0069*Math.sin(2*L*rad);
  const sd=Math.sin(L*rad)*Math.sin(23.44*rad),cd=Math.cos(Math.asin(sd));
  const w=h=>Math.acos((Math.sin(h*rad)-Math.sin(H[0]*rad)*sd)/(Math.cos(H[0]*rad)*cd))/rad/360,t=j=>new Date((j-2440587.5)*864e5);
  return {dawn:t(Jt-w(-6)),rise:t(Jt-w(-.833)),set:t(Jt+w(-.833)),dusk:t(Jt+w(-6))};
}
const hm=t=>String(t.getHours()).padStart(2,'0')+':'+String(t.getMinutes()).padStart(2,'0');
let SUN=sunTimes(new Date());
function renderSun(){const now=new Date();SUN=sunTimes(now);const el=$('#sun'),left=(SUN.dusk-now)/6e4,night=left<0||now<SUN.dawn;
  el.className='sun'+(night||left<60?' late':'');
  el.innerHTML=night?ic('nights_stay')+'天黑了':left<60?ic('warning')+Math.round(left)+' 分後天黑':ic('wb_twilight')+hm(SUN.dusk)+' 天黑';
  if(tab==='daily'||tab==='routes'||(tab==='explore'&&!S.sel&&!S.q))renderPane()}
setInterval(renderSun,60000);

