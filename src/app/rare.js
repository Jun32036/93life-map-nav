/* 少去的店家：走路超過 10 分鐘，而圈內已有同品牌門市的，預設收起；可以在地點卡片自己改 */
const RARE=store.get('tf8-rare',{});let rareOn=false;
const brand=p=>(p.n.match(/^(蝦皮店到店|7-ELEVEN|全家|萊爾富|全聯)/)||[])[1];
const rareAlt=p=>{const b=brand(p);return b&&p.id!=='home'&&!wkIn(p)?P.filter(q=>q!==p&&brand(q)===b&&wkIn(q)).sort((a,c)=>wkDist(a)-wkDist(c))[0]||null:null};
const rareAuto=p=>!!rareAlt(p),isRare=p=>p.id in RARE?!!RARE[p.id]:rareAuto(p);
const rareN=()=>P.filter(p=>p.id!=='home'&&inCat(p)&&isRare(p)).length;
const match=p=>{if(!S.q)return inCat(p)&&(rareOn||!isRare(p))&&!mqHide(p);const k=S.q.toLowerCase();return (p.n+p.a+p.note+CN[p.c]).toLowerCase().includes(k)};

