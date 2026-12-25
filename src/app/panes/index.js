const PANES={explore:paneExplore,routes:paneRoutes,daily:paneDaily,gear:paneGear,rental:paneRental};
/* 把連續的列包成白色卡片；標題、按鈕列與已經是卡片的區塊留在灰底上 */
const SOLO='.hd,h3,.sec,.acts,.seg,.mv,.rc,.tot,.tiles,.note,.warn,.hint,.ok,.empty,.qa,.dyn,.card';
function cardify(el){let c=null;[...el.children].forEach(n=>{if(n.matches(SOLO)){c=null;return}if(!c){c=document.createElement('div');c.className='card';el.insertBefore(c,n)}c.appendChild(n)})}
function renderPane(){const el=$('#pane'),a=document.activeElement;if(a&&el.contains(a)&&/INPUT|SELECT|TEXTAREA/.test(a.tagName)&&(tab==='rental'||tab==='gear'||tab==='explore'))return;const y=el.scrollTop;PANES[tab](el);cardify(el);el.scrollTop=y}

