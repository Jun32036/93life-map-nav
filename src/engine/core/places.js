P.forEach(p=>{[p.x,p.y]=toM(...p.ll);p.d=Math.hypot(p.x,p.y)});
const byId=id=>P.find(p=>p.id===id);
const LMK=LM.p.concat(P.filter(p=>!['home','pt','trash','work'].includes(p.c)).map(p=>[p.x,p.y,p.n,p.ap?0:1,p.ap?1:0]));
function lmAt(x,y,ux,uy){let b=null;
  for(const l of LMK){const dx=l[0]-x,dy=l[1]-y;if(dx>35||dx<-35||dy>35||dy<-35)continue;const d=Math.hypot(dx,dy);if(d>35)continue;const sc=d-(l[3]?12:0);
    if(!b||sc<b.sc){const lat=ux*dy-uy*dx;b={sc,n:l[2],x:l[0],y:l[1],side:l[4]?'':lat>8?'左手邊':lat<-8?'右手邊':''}}}
  if(b)return b;
  for(let i=0;i<LM.s.length;i+=2)if(Math.hypot(LM.s[i]-x,LM.s[i+1]-y)<=25)return {n:'紅綠燈路口',sig:1,side:''};
  return null}
const lmTxt=l=>l.sig?l.n:(l.side?l.side+' ':'')+l.n,lmSay=l=>l?(l.sig?'紅綠燈路口，':`看到${l.side?l.side+'的':''}${l.n}，`):'';
