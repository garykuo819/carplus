// 來賓頁與團隊頁共用：連後台、算現在進行到哪一段
const API='https://grrtvinomnislwuzjqgg.supabase.co',KEY='sb_publishable_THgtT6gGfhAvUUrl43orwQ_RzoKIzXD'
const $=i=>document.getElementById(i),mk=(t,p={},...k)=>{const e=Object.assign(document.createElement(t),p);e.append(...k);return e}
const hm=m=>{m=((Math.floor(m)%1440)+1440)%1440;return String(m/60|0).padStart(2,0)+':'+String(m%60).padStart(2,0)}
const mem={get(k){try{return localStorage.getItem(k)}catch{return null}},set(k,v){try{localStorage.setItem(k,v)}catch{}},del(k){try{localStorage.removeItem(k)}catch{}}}
async function post(path,body){
  const r=await fetch(API+path,{method:'POST',headers:{apikey:KEY,'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(25000)})
  if(!r.ok)throw new Error('連線失敗 '+r.status);return r.json()}
const rpc=(f,b)=>post('/rest/v1/rpc/'+f,b)
let lang='zh';const T=(k,n)=>{const v=UI[k][lang==='en'?1:0];return n===undefined?v:v(n)},ROLE={總會長:'National President',會長:'President',盟主:'Alliance Chair',主席:'Chairperson',議員:'Councilor'},
tr=s=>{if(lang!=='en'||!s)return s;const k=String(s).replace(/\s+/g,''),m=k.match(/^(.{2,4}?)(總會長|會長|盟主|主席|議員)$/);return EN[k]||EN[s]||(k.startsWith('典禮組安排彩排')?EN['典禮組安排彩排']:m?ROLE[m[2]]+' '+m[1]:s)}
let ev={title:'',items:[]},skew=0,preview=null,canPreview=false,full=false,lastKey=''
const tp=()=>new Date(Date.now()+skew+288e5),today=()=>tp().toISOString().slice(0,10)   // 一律用台北時間，並校正手機時鐘誤差
const real=()=>{const d=tp();return d.getUTCHours()*60+d.getUTCMinutes()+d.getUTCSeconds()/60}
const trying=()=>preview!=null&&canPreview&&ev.date!==today(),now=()=>trying()?preview:real()
// 跟著 PPT：停在 ev.cur 那一段；PPT 還沒換段而時間已到，後面的段落一起往後順延
let late=false
const following=()=>!!ev.follow&&ev.date===today()
const its=()=>{const a=[...ev.items].sort((a,b)=>a.s-b.s);late=false;if(!following()||!a.length)return a
  const c=Math.max(0,a.findIndex(x=>x.id===ev.cur)),n=now(),q=a[c+1];if(!q||q.s>n)return a
  late=true;const d=Math.floor(n)+1-q.s;return a.map((x,k)=>k>c?{...x,s:x.s+d}:x)}
const pos=()=>{const a=its(),n=now();let i=-1;a.forEach((x,k)=>{if(x.s<=n)i=k});return[a,i,n]}
const cdBox=mk('div',{id:'cd',hidden:true});$('note').after(cdBox)
// 倒數到典禮開始（第一段典禮 d1；現場若延後，倒數會跟著變）
const startAt=a=>a.find(x=>x.id==='d1')||a[0]
function countdown(on,a){
  cdBox.hidden=!on;$('now').hidden=on;$('bar').parentElement.hidden=on;if(!on)return
  const left=late?0:Math.max(0,trying()?(startAt(a).s-preview)*60:Math.floor((Date.parse(ev.date+'T00:00:00+08:00')+startAt(a).s*6e4-Date.now()-skew)/1000))
  const v=[left/86400|0,(left%86400)/3600|0,(left%3600)/60|0,left%60],u=T('units')
  cdBox.replaceChildren(...v.map((n,i)=>mk('span',{},mk('b',{textContent:i?String(n).padStart(2,0):n}),mk('small',{textContent:u[i]}))))}
function tick(){
  const[a,i,n]=pos(),d=ev.date,away=d&&d!==today()&&!trying(),end=a.length-1
  $('title').textContent=[tr(ev.title),tr(ev.venue)].filter(Boolean).join('｜')
  $('clock').textContent=T(trying()?'try':'now')+hm(n)
  let t,s='',l='',x='',p=0,idx=i
  if(!a.length)t=T('load')
  else if(away){idx=d>today()?-1:end;t=T(d>today()?'before':'after');if(d>today())l=d.replaceAll('-','/')+' '+hm(a[0].s)+T('doors')}
  else if(i<0){t=T('soon');l=T('in',Math.ceil(a[0].s-n));x=hm(a[0].s)+' '+tr(a[0].t)}
  else if(i===end){t=tr(a[i].t);s=tr(a[i].n);p=100}
  else{const c=a[i],q=a[i+1];t=tr(c.t);s=tr(c.n);p=late?100:(n-c.s)/(q.s-c.s)*100;l=late?T('hold'):T('left',Math.ceil(q.s-n));x=T('next')+(late?'':hm(q.s)+' ')+tr(q.t)}
  const cd=!!(a.length&&d&&(away?d>today():n<startAt(a).s));countdown(cd,a);if(cd){s=T('until');l=late?T('hold0'):d.replaceAll('-','/')+' '+hm(startAt(a).s)+T('begins');x=away||i<0?hm(a[0].s)+' '+tr(a[0].t):T('nowis')+tr(a[i].t)}
  $('now').textContent=t;$('note').textContent=s||'';$('left').textContent=l;$('next').textContent=x;$('bar').style.width=p+'%'
  $('try').hidden=!canPreview||!d||d===today();if(a.length){$('slide').min=a[0].s-10;$('slide').max=a[end].s+5}
  $('tryt').textContent=hm(n);$('slide').value=n
  const key=JSON.stringify([a,idx,full,lang])
  if($('list')&&key!==lastKey){lastKey=key
    $('list').replaceChildren(...a.map((x,k)=>{const li=mk('li',{className:k<idx?'done':k===idx?'on':''},mk('span',{textContent:hm(x.s)}),mk('span',{textContent:tr(x.t)}))
      if(k===idx)li.setAttribute('aria-current','step');if(x.s!==x.o)li.lastChild.append(mk('small',{textContent:T('orig')+hm(x.o)}))
      li.hidden=!full&&(k<idx-1||k>Math.max(idx,0)+6);return li}))}
  if(window.onTick)onTick(a,i,n,away)
}
$('slide').oninput=e=>{preview=+e.target.value;tick()};$('real').onclick=()=>{preview=null;tick()}
if($('all'))$('all').onclick=e=>{full=!full;e.target.textContent=T(full?'few':'all');e.target.setAttribute('aria-expanded',full);tick()}
