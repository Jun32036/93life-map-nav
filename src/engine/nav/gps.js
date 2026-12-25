function gpsUI(){const b=$('#hm'),f=GPS.on&&GPS.follow;b.classList.toggle('on',f);b.setAttribute('aria-pressed',f?'true':'false');b.setAttribute('aria-label',GPS.on?'回到我的位置':'開啟定位，顯示我的位置')}
function gpsStart(){
  if(!('geolocation' in navigator)){GPS.err='這個瀏覽器不支援定位';toast(GPS.err);return}
  if(GPS.id!=null)return;
  GPS.wait=true;GPS.err='';
  GPS.id=navigator.geolocation.watchPosition(p=>{const first=!GPS.on,[x,y]=toM(p.coords.latitude,p.coords.longitude);Object.assign(GPS,{on:true,wait:false,x,y,acc:p.coords.accuracy||0,hd:p.coords.heading,err:''});onFix(first)},
    e=>{GPS.wait=false;GPS.err=e.code===1?(FRAMED?'Claude 的頁面不開放定位，這裡只能看路線與預覽；要邊走邊導航請按「Google 地圖」':'定位權限沒有開啟，請在瀏覽器設定允許這個網頁使用位置'):'暫時抓不到定位';if(e.code===1){navigator.geolocation.clearWatch(GPS.id);GPS.id=null;GPS.on=false}if(e.code===1||!GPS.on)toast(GPS.err);GPS.waiters.splice(0).forEach(f=>f());gpsUI();if(tab==='routes'&&NAV.on)renderPane()},
    {enableHighAccuracy:true,maximumAge:2000,timeout:20000})}
const waitFix=ms=>GPS.on?Promise.resolve():new Promise(r=>{GPS.waiters.push(r);setTimeout(r,ms)});
function onFix(first){
  GPS.waiters.splice(0).forEach(f=>f());
  if(first){gpsUI();if(GPS.x<-4600||GPS.x>1400||GPS.y<-1700||GPS.y>2300)toast('你現在的位置在這張地圖的範圍外，路線仍然可以規劃');if(GPS.follow&&!NAV.on&&!NAV.loading)animTo({x:GPS.x,y:GPS.y,z:Math.max(S.z,1.2)})}
  else if(GPS.follow&&!NAV.on){S.x=GPS.x;S.y=GPS.y}
  if(NAV.on&&!NAV.sim)navUpdate(GPS.x,GPS.y);else draw()}
function locate(){if(GPS.on){GPS.follow=true;gpsUI();animTo({x:GPS.x,y:GPS.y,z:Math.max(S.z,1.2)});return}GPS.follow=true;if(GPS.id==null)gpsStart();else toast('正在取得定位')}
const angD=(a,b)=>{let d=(a-b)%(2*Math.PI);if(d>Math.PI)d-=2*Math.PI;if(d<-Math.PI)d+=2*Math.PI;return d};
