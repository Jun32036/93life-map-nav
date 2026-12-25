const toM=(lat,lon)=>[(lon-H[1])*Math.PI/180*ER*KC,(lat-H[0])*Math.PI/180*ER];
const J=id=>JSON.parse(document.getElementById(id).textContent);
const G=J('geo'),RTD=J('rt'),IC=J('ic'),X=J('x6'),PR=document.getElementById('pr')?J('pr'):{},LM=document.getElementById('lm')?J('lm'):{p:[],s:[]};
const FRAMED=(()=>{try{return self!==top}catch(e){return true}})();
const store={get(k,d){try{const v=JSON.parse(localStorage.getItem(k));return v??d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const ic=(n,c)=>`<svg class="ic${c?' '+c:''}" viewBox="0 0 24 24" aria-hidden="true"><path d="${IC[n]||''}"/></svg>`;
$$('[data-ic]').forEach(e=>{e.outerHTML=ic(e.dataset.ic)});
const P2={},p2=n=>P2[n]||(P2[n]=new Path2D(IC[n]||''));
const money=n=>'$'+Math.round(n).toLocaleString();

