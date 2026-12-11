'use strict';
const KEY='nexus_os_v2';
const CATS=['Vendas','Pix','Salário','Alimentação','Transporte','Contas Fixas','Lazer','Investimento','Outros'];
const MEM_CATS=['Pessoas','Projetos','Finanças','Senhas/Acessos','Ideias','Regras Pessoais'];
const WD=['Domingo','Segunda','Terça','Quarta','Quinta','Sexta','Sábado'];
const WDS=['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'];
const MONTHS=['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
const A={};

function DEF(){
  return {v:2,seenWelcome:false,profile:{name:'',email:'',hash:'',ckey:'',mascot:'nexus'},names:{nexus:'NEXUS',bibi:'BIBI'},theme:'green',muted:false,hide:false,
    tx:[],goals:[],fixed:[],events:[],reminders:[],habits:[],brain:[],shortcuts:[],pin:'',
    keys:{groq:'',gemini:'',sbUrl:'https://uoqcppmgxorzmsymjmca.supabase.co',sbKey:'sb_publishable__fkUM6eTJHiZRjTOJe2EYQ_PeOxo7-V'},widget:{x:null,y:null,small:false},lastBrief:'',chat:[],updated:0};
}
function loadState(){
  try{
    const r=JSON.parse(localStorage.getItem(KEY));
    if(r){
      const d=DEF();
      const rk=r.keys||{};if(!rk.sbUrl)delete rk.sbUrl;if(!rk.sbKey)delete rk.sbKey;
      return Object.assign(d,r,{names:Object.assign(d.names,r.names||{}),keys:Object.assign(d.keys,rk),profile:Object.assign(d.profile,r.profile||{}),widget:Object.assign(d.widget,r.widget||{})});
    }
  }catch(e){}
  return DEF();
}
let S=loadState();

const $=(s,r)=>(r||document).querySelector(s);
const $$=(s,r)=>Array.from((r||document).querySelectorAll(s));
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Math.random().toString(36).slice(2,9)+Date.now().toString(36).slice(-4);
const pad=n=>String(n).padStart(2,'0');
function todayStr(d){d=d||new Date();return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())}
function nowLocalISO(d){d=d||new Date();return todayStr(d)+'T'+pad(d.getHours())+':'+pad(d.getMinutes())}
function fmtDate(s){const p=String(s).slice(0,10).split('-');return p[2]+'/'+p[1]+'/'+p[0]}
function norm(s){return String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()}
function brl(v,force){return (S.hide&&!force)?'R$ ••••':'R$ '+Number(v).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2})}
function activeName(){return S.names[S.profile.mascot]||(S.profile.mascot==='bibi'?'BIBI':'NEXUS')}
function nameOf(k){return S.names[k]||(k==='bibi'?'BIBI':'NEXUS')}
function val(id){const e=document.getElementById(id);return e?e.value:''}

async function sha256(t){
  try{
    if(window.crypto&&crypto.subtle){
      const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t));
      return Array.from(new Uint8Array(b)).map(x=>x.toString(16).padStart(2,'0')).join('');
    }
  }catch(e){}
  let h=5381;for(let i=0;i<t.length;i++)h=((h<<5)+h+t.charCodeAt(i))|0;
  return 'f'+(h>>>0).toString(16)+t.length.toString(16);
}

let pushT=null;
function persist(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
function save(){S.updated=Date.now();persist();if(typeof schedulePush==='function')schedulePush()}

const IC={
menu:'<line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="18" y2="18"/>',
eye:'<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
eyeoff:'<path d="M2 12s3.5-7 10-7c2 0 3.8.6 5.3 1.5M22 12s-3.5 7-10 7c-2 0-3.8-.6-5.3-1.5"/><line x1="3" y1="3" x2="21" y2="21"/>',
download:'<path d="M12 3v12m0 0l-4-4m4 4l4-4"/><path d="M4 17v3h16v-3"/>',
upload:'<path d="M12 15V3m0 0L8 7m4-4l4 4"/><path d="M4 17v3h16v-3"/>',
mic:'<rect x="9" y="3" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
send:'<path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4z"/>',
plus:'<path d="M12 5v14M5 12h14"/>',
minus:'<path d="M5 12h14"/>',
trash:'<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
check:'<path d="M5 12l5 5L20 7"/>',
x:'<path d="M6 6l12 12M18 6L6 18"/>',
chat:'<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>',
wallet:'<path d="M3 7a2 2 0 0 1 2-2h13v4"/><path d="M3 7v11a2 2 0 0 0 2 2h15V9H5a2 2 0 0 1-2-2z"/><circle cx="16" cy="14.5" r="1"/>',
calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
brain:'<circle cx="12" cy="12" r="2.5"/><circle cx="5" cy="6" r="2"/><circle cx="19" cy="6" r="2"/><circle cx="6" cy="19" r="2"/><circle cx="18" cy="18" r="2"/><path d="M10 10.5L6.5 7.5M14 10.5l3.5-3M10.3 14l-3 3.3M13.8 13.8l3 2.8"/>',
grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
timer:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2M9 2h6"/>',
settings:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>',
user:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
copy:'<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h8"/>',
edit:'<path d="M4 20h4L19 9l-4-4L4 16z"/>',
link:'<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
lock:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
unlock:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 7.5-2"/>',
refresh:'<path d="M20 11a8 8 0 0 0-14-4L4 9M4 4v5h5M4 13a8 8 0 0 0 14 4l2-2M20 20v-5h-5"/>',
chevL:'<path d="M15 5l-7 7 7 7"/>',
chevR:'<path d="M9 5l7 7-7 7"/>',
volume:'<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/>',
volumeoff:'<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M17 9l5 6M22 9l-5 6"/>',
swap:'<path d="M7 4L3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7"/>',
file:'<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/>',
search:'<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
bell:'<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21h4"/>',
flame:'<path d="M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-6 1-9z"/>',
target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
play:'<path d="M7 4l13 8-13 8z"/>',
pause:'<path d="M8 5v14M16 5v14"/>',
cloud:'<path d="M7 18a4 4 0 0 1-.5-8A6 6 0 0 1 18 11a3.5 3.5 0 0 1 0 7z"/>',
globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
share:'<path d="M12 3v12M8 7l4-4 4 4"/><path d="M6 11H5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-1"/>',
addbox:'<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M12 8v8M8 12h8"/>',
palette:'<path d="M12 3a9 9 0 1 0 0 18c1.5 0 2-1 1.5-2-.6-1.200.2-2.500 1.700-2.500H17a4 4 0 0 0 4-4C21 6.500 17 3 12 3z"/><circle cx="7.500" cy="11" r="1"/><circle cx="10" cy="7" r="1"/><circle cx="15" cy="7.500" r="1"/>',
minimize:'<path d="M5 12h14"/>',
expand:'<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
msg:'<rect x="3" y="4" width="18" height="13" rx="3"/><path d="M8 21l3-4h2"/><path d="M8 9h8M8 12h5"/>'
};
function ic(n,s){s=s||20;return `<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n]||''}</svg>`}

function toast(msg,ms){
  const t=$('#toast');t.textContent=msg;t.classList.add('show');
  clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('show'),ms||2600);
}
function sheet(html,onOpen){
  const r=$('#modal-root');
  r.innerHTML=`<div class="modal-back" onclick="if(event.target===this)closeSheet()"><div class="sheet glass"><button class="x-btn" onclick="closeSheet()" aria-label="Fechar">${ic('x')}</button>${html}</div></div>`;
  r.classList.add('open');
  renderMascots();
  if(onOpen)onOpen(r);
}
function closeSheet(){const r=$('#modal-root');r.classList.remove('open');r.innerHTML=''}
function dl(name,text,mime){
  const b=new Blob([text],{type:mime||'text/plain'});
  const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;
  document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500);
}
async function copyText(t){
  try{await navigator.clipboard.writeText(t);toast('Copiado');}
  catch(e){const x=document.createElement('textarea');x.value=t;document.body.appendChild(x);x.select();try{document.execCommand('copy');toast('Copiado')}catch(_){toast('Não foi possível copiar')}x.remove()}
}

const TABS=[
  {id:'chat',label:'Assistente',icon:'chat'},{id:'wallet',label:'Carteira',icon:'wallet'},
  {id:'calendar',label:'Calendário',icon:'calendar'},{id:'brain',label:'Cérebro',icon:'brain'},
  {id:'focus',label:'Foco',icon:'timer'},{id:'shortcuts',label:'Atalhos',icon:'grid'},{id:'guide',label:'Guia',icon:'file'},{id:'settings',label:'Configurações',icon:'settings'}
];
let curTab='chat';
function renderTab(id){
  ({chat:renderChat,wallet:renderWallet,calendar:renderCalendar,brain:renderBrain,focus:renderFocus,shortcuts:renderShortcuts,guide:renderGuide,settings:renderSettings})[id]();
  renderMascots();
}
function go(id){
  curTab=id;
  $$('.tab').forEach(t=>t.classList.toggle('active',t.id==='tab-'+id));
  $$('[data-go]').forEach(b=>b.classList.toggle('active',b.dataset.go===id));
  closeDrawer();
  if(id!=='brain')stopGraph();
  renderTab(id);
  window.scrollTo(0,0);
}
function render(){renderTab(curTab)}
function openDrawer(){document.body.classList.add('drawer-open')}
function closeDrawer(){document.body.classList.remove('drawer-open')}

function applyTheme(){
  document.body.dataset.theme=S.theme;
  const m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute('content',S.theme==='rose'?'#0a0508':'#040507');
}
function applyNames(){
  $$('[data-name]').forEach(e=>{e.textContent=activeName()});
  const ci=$('#chat-input');if(ci)ci.placeholder='Fale com '+activeName()+'...';
}
