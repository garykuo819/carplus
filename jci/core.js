// 來賓頁與團隊頁共用：連後台、算現在進行到哪一段
const API='https://grrtvinomnislwuzjqgg.supabase.co',KEY='sb_publishable_THgtT6gGfhAvUUrl43orwQ_RzoKIzXD'
const $=i=>document.getElementById(i),mk=(t,p={},...k)=>{const e=Object.assign(document.createElement(t),p);e.append(...k);return e}
const hm=m=>{m=((Math.floor(m)%1440)+1440)%1440;return String(m/60|0).padStart(2,0)+':'+String(m%60).padStart(2,0)}
const mem={get(k){try{return localStorage.getItem(k)}catch{return null}},set(k,v){try{localStorage.setItem(k,v)}catch{}},del(k){try{localStorage.removeItem(k)}catch{}}}
async function post(path,body){
  const r=await fetch(API+path,{method:'POST',headers:{apikey:KEY,'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(25000)})
  if(!r.ok)throw new Error('連線失敗 '+r.status);return r.json()}
const rpc=(f,b)=>post('/rest/v1/rpc/'+f,b)
let ev={title:'',items:[]},skew=0,preview=null,canPreview=false,full=false,lastKey=''
const tp=()=>new Date(Date.now()+skew+288e5),today=()=>tp().toISOString().slice(0,10)   // 一律用台北時間，並校正手機時鐘誤差
const real=()=>{const d=tp();return d.getUTCHours()*60+d.getUTCMinutes()+d.getUTCSeconds()/60}
const trying=()=>preview!=null&&canPreview&&ev.date!==today(),now=()=>trying()?preview:real()
const its=()=>[...ev.items].sort((a,b)=>a.s-b.s)
const pos=()=>{const a=its(),n=now();let i=-1;a.forEach((x,k)=>{if(x.s<=n)i=k});return[a,i,n]}
function tick(){
  const[a,i,n]=pos(),d=ev.date,away=d&&d!==today()&&!trying(),end=a.length-1
  $('title').textContent=[ev.title,ev.venue].filter(Boolean).join('｜')
  $('clock').textContent=(trying()?'試看時間 ':'現在時間 ')+hm(n)
  let t,s='',l='',x='',p=0,idx=i
  if(!a.length)t='載入中'
  else if(away){idx=d>today()?-1:end;t=d>today()?'活動尚未開始':'活動已結束';if(d>today())l=d.replaceAll('-','/')+' '+hm(a[0].s)+' 開放進場'}
  else if(i<0){t='即將開始';l='還有 '+Math.ceil(a[0].s-n)+' 分鐘';x=hm(a[0].s)+' '+a[0].t}
  else if(i===end){t=a[i].t;s=a[i].n;p=100}
  else{const c=a[i],q=a[i+1];t=c.t;s=c.n;p=(n-c.s)/(q.s-c.s)*100;l='這一段還有 '+Math.ceil(q.s-n)+' 分鐘';x='下一個：'+hm(q.s)+' '+q.t}
  $('now').textContent=t;$('note').textContent=s||'';$('left').textContent=l;$('next').textContent=x;$('bar').style.width=p+'%'
  $('try').hidden=!canPreview||!d||d===today();if(a.length){$('slide').min=a[0].s-10;$('slide').max=a[end].s+5}
  $('tryt').textContent=hm(n);if(preview==null)$('slide').value=n
  const key=JSON.stringify([a,idx,full])
  if($('list')&&key!==lastKey){lastKey=key
    $('list').replaceChildren(...a.map((x,k)=>{const li=mk('li',{className:k<idx?'done':k===idx?'on':''},mk('span',{textContent:hm(x.s)}),mk('span',{textContent:x.t}))
      if(k===idx)li.setAttribute('aria-current','step');if(x.s!==x.o)li.lastChild.append(mk('small',{textContent:'原定 '+hm(x.o)}))
      li.hidden=!full&&(k<idx-1||k>Math.max(idx,0)+6);return li}))}
  if(window.onTick)onTick(a,i,n,away)
}
$('slide').oninput=e=>{preview=+e.target.value;tick()};$('real').onclick=()=>{preview=null;tick()}
if($('all'))$('all').onclick=e=>{full=!full;e.target.textContent=full?'只看目前前後':'看完整流程';e.target.setAttribute('aria-expanded',full);tick()}
