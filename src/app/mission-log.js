/* ---------- 任務：依現在時間、星期與你的作息表建議要去哪，去哪、怎麼去都由你選 ---------- */
let MIS=null,gmOpen=false;
const MLOG=store.get('tf11-mis',{d:'',done:[],n:0,streak:0,last:''});
const misDay=now=>{const d=ymd(now);if(MLOG.d!==d){MLOG.d=d;MLOG.done=[];MLOG.n=0}return MLOG};
