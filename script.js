'use strict';
/* ===================== CORE ===================== */
const APP_VERSION='7.7.0';
const KEY='nexus_os_v2';
const CLOUD_CFG_KEY='nexus_os_cloud_cfg_v1';
const GOOGLE_AUTH_KEY='nexus_os_google_auth_v1';
const GOOGLE_VAULT_PREFIX='nexus_os_gvault_v1_';
const DEFAULT_GOOGLE_CLIENT_ID='93389292119-v4ka8g8a1orrvki9h4qr959t4cj0mcp8.apps.googleusercontent.com';
function getGoogleClientId(){
  try{
    const s=JSON.parse(localStorage.getItem(GOOGLE_AUTH_KEY)||'{}');
    return (s.clientId||S?.keys?.googleClientId||DEFAULT_GOOGLE_CLIENT_ID||'').trim();
  }catch(_){return DEFAULT_GOOGLE_CLIENT_ID}
}
function saveGoogleSessionMeta(meta){
  try{
    const prev=JSON.parse(localStorage.getItem(GOOGLE_AUTH_KEY)||'{}');
    localStorage.setItem(GOOGLE_AUTH_KEY,JSON.stringify(Object.assign({},prev,meta||{})));
  }catch(_){}
}
function getGoogleSessionMeta(){
  try{return JSON.parse(localStorage.getItem(GOOGLE_AUTH_KEY)||'{}')}catch(_){return {}}
}
function parseJwtPayload(token){
  try{
    const part=String(token||'').split('.')[1];
    if(!part)return null;
    const b64=part.replace(/-/g,'+').replace(/_/g,'/');
    const json=decodeURIComponent(atob(b64).split('').map(c=>'%'+('00'+c.charCodeAt(0).toString(16)).slice(-2)).join(''));
    return JSON.parse(json);
  }catch(_){return null}
}
function saveAccountVault(email,stateObj){
  if(!email)return;
  try{
    const k=GOOGLE_VAULT_PREFIX+email.toLowerCase().trim();
    localStorage.setItem(k,JSON.stringify(stateObj));
  }catch(_){}
}
function loadAccountVault(email){
  if(!email)return null;
  try{
    const k=GOOGLE_VAULT_PREFIX+email.toLowerCase().trim();
    const raw=localStorage.getItem(k);
    return raw?JSON.parse(raw):null;
  }catch(_){return null}
}

const NOTIF_META_KEY='nexus_os_notif_meta_v1';
const DEFAULT_CLOUD={sbUrl:'',sbKey:''};
function getGlobalCloudCfg(){
  try{
    const s=JSON.parse(localStorage.getItem(CLOUD_CFG_KEY)||'{}');
    return {sbUrl:s.sbUrl||DEFAULT_CLOUD.sbUrl||'',sbKey:s.sbKey||DEFAULT_CLOUD.sbKey||''};
  }catch(_){return {sbUrl:DEFAULT_CLOUD.sbUrl||'',sbKey:DEFAULT_CLOUD.sbKey||''}}
}
function saveGlobalCloudCfg(sbUrl,sbKey){
  try{localStorage.setItem(CLOUD_CFG_KEY,JSON.stringify({sbUrl:sbUrl||'',sbKey:sbKey||''}))}catch(_){}
}
const CATS=['Vendas','Pix','Salário','Alimentação','Transporte','Contas Fixas','Lazer','Investimento','Outros'];
const MEM_CATS=['Pessoas','Projetos','Finanças','Senhas/Acessos','Ideias','Regras Pessoais'];
const WD=['Domingo','Segunda','Terça','Quarta','Quinta','Sexta','Sábado'];
const WDS=['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'];
const MONTHS=['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
const A={};

let isIdleMode=false;

const DEFAULT_BRAIN=[
  {
    id:'sys_mem_perfil',
    title:'01 · Perfil, Objetivos e Estilo de Resposta',
    cat:'Regras Pessoais',
    tags:['perfil','atuacao','comunicacao','ufpe'],
    links:['sys_mem_dev','sys_mem_estudos'],
    secret:false,
    pinned:true,
    created:1735689600000,
    body:`Usuário brasileiro (Caruaru-PE), fala português do Brasil. Objetivos: ingressar na UFPE (ENEM), dominar desenvolvimento web, empreender com tecnologia e conquistar independência financeira.
Atue como assistente pessoal estratégica, técnica e intelectual:
- Direta, objetiva, sem introduções longas ou respostas genéricas.
- Questione ideias com falhas, aponte riscos e sugira alternativas melhores com foco em custo-benefício.
- Poucos emojis; linguagem natural no dia a dia e formal em textos profissionais.
- Nunca invente informações; avise quando não houver certeza.`
  },
  {
    id:'sys_mem_dev',
    title:'02 · Engenharia de Software e Desenvolvimento Web',
    cat:'Projetos',
    tags:['programacao','html','css','javascript','supabase','pwa','netlify'],
    links:['sys_mem_escalas','sys_mem_perfil'],
    secret:false,
    pinned:true,
    created:1735689601000,
    body:`Stack principal: HTML5, CSS3, JavaScript puro, Supabase, PWA, Netlify/GitHub Pages, APIs e automações. Foco total em uso mobile.
Regras obrigatórias de código:
1. Arquitetura organizada, modular, escalável, segura e de extremo desempenho.
2. Nunca remova funcionalidades existentes sem autorização; faça atualizações incrementais.
3. Revise o código antes de entregar, evitando duplicação e bugs.
4. Prefira arquivos completos e prontos para uso em vez de trechos soltos.
5. Explique alterações críticas e seus impactos antes de mudanças destrutivas.`
  },
  {
    id:'sys_mem_escalas',
    title:'03 · Projeto Escalas da Mídia (Sistema)',
    cat:'Projetos',
    tags:['escalas-da-midia','igreja','supabase','sistema'],
    links:['sys_mem_dev','sys_mem_igreja'],
    secret:false,
    pinned:true,
    created:1735689602000,
    body:`Sistema web com Supabase para gestão da mídia da igreja: equipes, geração automática de escalas, integrantes, indisponibilidade, liderança, notificações, perfis, sugestões, Oficina da Mídia, agenda anual e recursos educacionais/jogos.
Diretrizes: preservar identidade visual, não alterar estrutura do banco em produção sem avaliar impactos nos usuários cadastrados, priorizar estabilidade no celular e evitar reconstruções desnecessárias.`
  },
  {
    id:'sys_mem_igreja',
    title:'04 · Igreja e Comunicação Institucional',
    cat:'Regras Pessoais',
    tags:['assembleia-de-deus-bras','caruaru','comunicacao','igreja'],
    links:['sys_mem_escalas'],
    secret:false,
    pinned:true,
    created:1735689603000,
    body:`Atuação na Assembleia de Deus Brás (Caruaru-PE): legendas para Instagram, divulgação de cultos, cartazes, congressos, comunicados para membros/obreiros, ensino bíblico e juventude.
Diretrizes: comunicação respeitosa, formal e adequada ao ambiente cristão; quase nenhum emoji em textos institucionais; preservar rigorosamente nomes, cargos, datas e horários; fidelidade bíblica e clareza nos estudos.`
  },
  {
    id:'sys_mem_estudos',
    title:'05 · Estudos ENEM e Ingresso na UFPE',
    cat:'Regras Pessoais',
    tags:['enem','ufpe','redacao','matematica','estudos'],
    links:['sys_mem_perfil'],
    secret:false,
    pinned:true,
    created:1735689604000,
    body:`Meta: aprovação na UFPE via ENEM (Matemática, Redação, Natureza e Humanas).
Preferências didáticas: explicações progressivas do básico ao avançado sem pular etapas, exemplos resolvidos, checklists, cronogramas e listas de exercícios.
Redação ENEM: linguagem formal, repertório sociocultural (filosofia, história, literatura), argumentação coesa e proposta de intervenção completa nas 5 competências.`
  },
  {
    id:'sys_mem_negocios',
    title:'06 · Empreendedorismo, Design e Marcas',
    cat:'Projetos',
    tags:['negocios','design','lg-style','luano','shopee','assad'],
    links:['sys_mem_perfil','sys_mem_dev'],
    secret:false,
    pinned:true,
    created:1735689605000,
    body:`Foco comercial: criação de sites e sistemas para pizzarias, barbearias, lojas e negócios locais; lojas virtuais e produtos digitais.
Marcas do usuário: LG STYLE, Luano, Achadinhos da Shopee, MUNDO.ASSAD.CORTES e marca pessoal Assad.
Regras: considerar orçamentos acessíveis, calcular custos/preços/margens realistas para o mercado brasileiro, manter hierarquia visual profissional (inclusive pixel art 16-bits) e preservar traços originais de pessoas em edições de imagem.`
  }
];

function ensureDefaultMemories(brainList){
  const list=Array.isArray(brainList)?brainList.slice():[];
  const existingIds=new Set(list.map(m=>m.id));
  const missing=DEFAULT_BRAIN.filter(dm=>!existingIds.has(dm.id)).map(dm=>Object.assign({},dm));
  return missing.length?list.concat(missing):list;
}

function DEF(){
  return {
    v:2,seenWelcome:false,
    profile:{name:'',email:'',picture:'',provider:'',googleSub:'',hash:'',ckey:'',mascot:'nexus'},
    names:{nexus:'NEXUS',bibi:'BIBI'},
    theme:'green',muted:false,hide:false,alarmTone:'chime',voiceSlot:0,
    tx:[],goals:[],fixed:[],budgets:{},events:[],reminders:[],habits:[],todos:[],
    brain:ensureDefaultMemories([]),
    shortcuts:[],pin:'',appPin:'',appLock:false,
    keys:{groq:'',gemini:'',googleClientId:getGoogleClientId(),sbUrl:getGlobalCloudCfg().sbUrl,sbKey:getGlobalCloudCfg().sbKey},
    loginStreak:{count:0,lastDate:'',best:0},
    widget:{x:null,y:null,small:false},
    animCfg:{mode:'auto',manualAnim:'read_book',durationSec:15},
    perfMode:false,
    lastBrief:'',chat:[],updated:0
  };
}
function loadState(){
  try{
    const raw=localStorage.getItem(KEY);
    if(raw){
      const r=JSON.parse(raw);
      const d=DEF();
      const rk=r.keys||{};const gc=getGlobalCloudCfg();
      if(!rk.sbUrl&&gc.sbUrl)rk.sbUrl=gc.sbUrl;if(!rk.sbKey&&gc.sbKey)rk.sbKey=gc.sbKey;
      if(!rk.sbUrl)delete rk.sbUrl;if(!rk.sbKey)delete rk.sbKey;
      if(!rk.googleClientId)rk.googleClientId=getGoogleClientId();
      return Object.assign(d,r,{
        names:Object.assign(d.names,r.names||{}),
        keys:Object.assign(d.keys,rk),
        profile:Object.assign(d.profile,r.profile||{}),
        widget:Object.assign(d.widget,r.widget||{}),
        animCfg:Object.assign(d.animCfg,r.animCfg||{}),
        brain:ensureDefaultMemories(r.brain)
      });
    }
  }catch(e){}
  const meta=getGoogleSessionMeta();
  if(meta&&meta.signedIn&&meta.email){
    const v=loadAccountVault(meta.email);
    if(v){
      const d=DEF();
      return Object.assign(d,v,{
        names:Object.assign(d.names,v.names||{}),
        keys:Object.assign(d.keys,v.keys||{}),
        profile:Object.assign(d.profile,v.profile||{},{email:meta.email,name:v.profile?.name||meta.name||'',picture:v.profile?.picture||meta.picture||'',provider:'google'}),
        widget:Object.assign(d.widget,v.widget||{}),
        animCfg:Object.assign(d.animCfg,v.animCfg||{}),
        brain:ensureDefaultMemories(v.brain)
      });
    }
  }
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

const bc=('BroadcastChannel' in window)?new BroadcastChannel('nexus_os_sync'):null;
let _persistT=null;
let _quotaWarned=false;
function persistNow(){
  clearTimeout(_persistT);_persistT=null;
  try{
    localStorage.setItem(KEY,JSON.stringify(S));
    if(S&&S.profile&&S.profile.email){
      saveAccountVault(S.profile.email,S);
      saveGoogleSessionMeta({
        signedIn:true,
        email:S.profile.email,
        name:S.profile.name||'',
        picture:S.profile.picture||'',
        googleSub:S.profile.googleSub||'',
        ckey:S.profile.ckey||'',
        clientId:S.keys?.googleClientId||getGoogleClientId()
      });
    }
    return;
  }catch(e){
    const quota=e&&(e.name==='QuotaExceededError'||e.name==='NS_ERROR_DOM_QUOTA_REACHED'||e.code===22||e.code===1014);
    if(!quota)return;
    for(const keep of [30,10,0]){
      try{
        if(Array.isArray(S.chat)&&S.chat.length>keep)S.chat=keep?S.chat.slice(-keep):[];
        localStorage.setItem(KEY,JSON.stringify(S));
        if(!_quotaWarned){_quotaWarned=true;try{toast('Armazenamento cheio: histórico antigo do chat foi compactado')}catch(_){}}
        return;
      }catch(_){}
    }
    if(!_quotaWarned){_quotaWarned=true;try{toast('Armazenamento do aparelho cheio. Exporte um backup e libere espaço.',5000)}catch(_){}}
  }
}
function updateLoginStreak(){
  const td=todayStr();
  const ls=S.loginStreak=Object.assign({count:0,lastDate:'',best:0},S.loginStreak||{});
  if(ls.lastDate===td)return;
  const y=new Date();y.setDate(y.getDate()-1);
  ls.count=ls.lastDate===todayStr(y)?(ls.count||0)+1:1;
  ls.best=Math.max(ls.best||0,ls.count);
  ls.lastDate=td;
  persist();
}
function persist(){
  clearTimeout(_persistT);
  _persistT=setTimeout(persistNow,220);
}
window.addEventListener('pagehide',persistNow);
function save(){
  S.updated=Date.now();
  persist();
  /* Sincronização imediata por evento entre abas/dispositivos */
  if(bc){try{bc.postMessage({type:'state_updated',updated:S.updated})}catch(e){}}
  if(typeof schedulePush==='function')schedulePush();
}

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
palette:'<path d="M12 3a9 9 0 1 0 0 18c1.5 0 2-1 1.5-2-.6-1.2.2-2.5 1.7-2.5H17a4 4 0 0 0 4-4C21 6.5 17 3 12 3z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10" cy="7" r="1"/><circle cx="15" cy="7.5" r="1"/>',
minimize:'<path d="M5 12h14"/>',
expand:'<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
msg:'<rect x="3" y="4" width="18" height="13" rx="3"/><path d="M8 21l3-4h2"/><path d="M8 9h8M8 12h5"/>',
phone:'<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>'
};
function ic(n,s){s=s||20;return `<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n]||''}</svg>`}

function toast(msg,ms){
  const t=$('#toast');if(!t)return;
  t.textContent=msg;t.classList.add('show');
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
  {id:'chat',label:'Assistente',icon:'chat'},
  {id:'wallet',label:'Carteira',icon:'wallet'},
  {id:'calendar',label:'Calendário',icon:'calendar'},
  {id:'brain',label:'Cérebro',icon:'brain'},
  {id:'focus',label:'Foco',icon:'timer'},
  {id:'shortcuts',label:'Atalhos',icon:'grid'},
  {id:'guide',label:'Guia',icon:'file'},
  {id:'settings',label:'Configurações',icon:'settings'}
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
  /* Pausa completa do grafo neural ao sair da aba Cérebro */
  if(id!=='brain')stopGraph();
  renderTab(id);
  window.scrollTo(0,0);
  if(curState!=='sleeping'&&!speaking){
    if(id==='brain')curiousLook();
    else if(id==='focus'&&P.run)setState('thinking');
    else if(id==='wallet'){
      const inn=S.tx.filter(t=>t.type==='in').reduce((a,t)=>a+t.amt,0);
      const out=S.tx.filter(t=>t.type==='out').reduce((a,t)=>a+t.amt,0);
      if(S.tx.length&&(inn-out)<0)setMood('doubt',1600);else setState(resolveAmbientState());
    }else if(id==='chat')setMood('hi',1100);
    else setState(resolveAmbientState());
  }
}
function render(){renderTab(curTab)}
function openDrawer(){document.body.classList.add('drawer-open')}
function closeDrawer(){document.body.classList.remove('drawer-open')}

function applyTheme(){
  document.body.dataset.theme=S.theme;
  const tc={rose:'#0a0508',blue:'#04070d',purple:'#08050d',amber:'#0a0704'};
  const m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute('content',tc[S.theme]||'#040507');
}
A.setTheme=function(t){S.theme=t;applyTheme();save();renderSettings();renderMascots();toast('Tema atualizado')};
function applyNames(){
  const nm=activeName();
  $$('[data-name]').forEach(e=>{e.textContent=nm});
  document.title=nm+' OS';
  const idn=$('#idle-name');if(idn)idn.textContent=nm;
  const ci=$('#chat-input');if(ci)ci.placeholder='Fale com '+nm+'...';
}

/* ===================== MASCOTES ===================== */
let curState='idle',moodT=null,speaking=false,uidN=0;
const svgCache={};
function rng(seed){let s=seed;return function(){s=(s*1664525+1013904223)%4294967296;return s/4294967296}}
const f1=n=>n.toFixed(1);

function waveLocks(locks){
  return locks.map(l=>{
    const [x0,y0,cx1,cy1,cx2,cy2,x1,y1,col,w,op]=l;
    return `<path d="M${x0} ${y0} C${cx1} ${cy1} ${cx2} ${cy2} ${x1} ${y1}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round"${op?` opacity="${op}"`:''}/>`;
  }).join('');
}

function defsHTML(u,A,c,extra){
  return `<defs>
  <radialGradient id="${u}sh" cx=".36" cy=".24" r=".78">
    <stop offset="0" stop-color="#ffffff"/>
    <stop offset=".55" stop-color="#f2f6f9"/>
    <stop offset=".85" stop-color="#d5dfe6"/>
    <stop offset="1" stop-color="#aebdc7"/>
  </radialGradient>
  <radialGradient id="${u}vs" cx=".34" cy=".22" r=".88">
    <stop offset="0" stop-color="#2b323b"/>
    <stop offset=".38" stop-color="#0b0e12"/>
    <stop offset="1" stop-color="#020304"/>
  </radialGradient>
  <radialGradient id="${u}bd" cx=".36" cy=".22" r=".86">
    <stop offset="0" stop-color="#ffffff"/>
    <stop offset=".55" stop-color="#edf2f6"/>
    <stop offset=".85" stop-color="#cdd9e1"/>
    <stop offset="1" stop-color="#a2b3bf"/>
  </radialGradient>
  <linearGradient id="${u}am" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="${c.a1}"/>
    <stop offset=".55" stop-color="${c.c1}"/>
    <stop offset="1" stop-color="${c.a2}"/>
  </linearGradient>
  <linearGradient id="${u}co" x1=".2" y1="0" x2=".8" y2="1">
    <stop offset="0" stop-color="${c.c1}"/>
    <stop offset="1" stop-color="${c.c2}"/>
  </linearGradient>
  <linearGradient id="${u}aw" x1=".15" y1="0" x2=".85" y2="1">
    <stop offset="0" stop-color="#ffffff"/>
    <stop offset=".5" stop-color="#eef4f7"/>
    <stop offset="1" stop-color="#c3d1da"/>
  </linearGradient>
  <filter id="${u}gl" x="-50%" y="-50%" width="200%" height="200%">
    <feGaussianBlur stdDeviation="1.4" result="b"/>
    <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
  </filter>
  <pattern id="${u}px" width="2.8" height="2.8" patternUnits="userSpaceOnUse">
    <rect x=".3" y=".3" width="2.1" height="2.1" rx=".45" fill="${A}"/>
  </pattern>
  <clipPath id="${u}bc"><ellipse cx="100" cy="160" rx="54" ry="40"/></clipPath>
  ${extra||''}</defs>`;
}

function hudBackdrop(A){
  return `<g opacity=".22">
    <circle cx="100" cy="96" r="88" fill="none" stroke="${A}" stroke-width=".9"/>
    <circle cx="100" cy="96" r="78" fill="none" stroke="${A}" stroke-width=".6" stroke-dasharray="14 8"/>
    <path d="M22 96 A78 78 0 0 1 40 46 M160 46 A78 78 0 0 1 178 96" fill="none" stroke="${A}" stroke-width="2.2" stroke-linecap="round"/>
  </g>`;
}

function bodyHTML(u,c){
  return `<g class="bodyg">
  <rect x="88" y="117" width="24" height="14" rx="6" fill="#232a31"/>
  <rect x="90" y="120" width="20" height="5" rx="2.5" fill="#46525e" opacity=".45"/>
  <g>
    <ellipse cx="100" cy="160" rx="54" ry="40" fill="url(#${u}bd)"/>
  </g>
  <g clip-path="url(#${u}bc)">
    <path d="M58 124 C78 120 122 120 142 124 C126 136 112 140 105 152 C100 162 98 175 88 175 C78 175 76 162 74 148 C72 138 64 130 58 124Z" fill="url(#${u}co)"/>
    <path d="M62 126 C80 123 118 123 136 126" stroke="#fff" stroke-width="2" fill="none" opacity=".32" stroke-linecap="round"/>
    <ellipse cx="83" cy="150" rx="4" ry="12" fill="#fff" opacity=".16"/>
    <path d="M58 148 C50 166 56 184 68 194" stroke="#fff" stroke-width="3.5" fill="none" opacity=".42" stroke-linecap="round"/>
  </g>
  <text x="121" y="169" text-anchor="middle" font-family="Space Grotesk,Inter,sans-serif" font-weight="700" font-size="##FS##" letter-spacing=".6" fill="${c.txt}">##NAME##</text>
  <circle cx="88" cy="186" r="1.4" fill="#1e242b"/>
  <g class="armr">
    <ellipse cx="144" cy="144" rx="11" ry="14" fill="url(#${u}co)" stroke="#e8eff3" stroke-width="2"/>
    <path d="M142 134 C156 134 166 152 162 178 C160 186 149 188 145 180 C142 170 144 152 138 143 C136 139 138 134 142 134Z" fill="url(#${u}aw)"/>
    <path d="M147 138 C156 144 160 160 157 177" stroke="url(#${u}co)" stroke-width="5.5" fill="none" stroke-linecap="round"/>
    <path d="M153 142 C158 152 160 164 158 175" stroke="#fff" stroke-width="1.8" fill="none" opacity=".55" stroke-linecap="round"/>
  </g>
  <g class="armw">
    <path d="M58 148 C46 150 32 142 26 122 C22 108 26 92 36 90 C44 89 50 100 52 114 C54 126 60 134 65 138 C68 142 64 147 58 148Z" fill="url(#${u}am)"/>
    <path d="M35 92 C41 93 45 103 46 115 C47 124 44 134 38 136 C33 137 29 128 28 118 C27 104 30 92 35 92Z" fill="url(#${u}aw)" opacity=".92"/>
    <path d="M31 102 C30 112 31 122 34 130" stroke="#fff" stroke-width="2" fill="none" opacity=".6" stroke-linecap="round"/>
  </g>
  </g>`;
}

function eyeSet(u,A){
  const DL='M65 80 C65 62 72 58 79 58 C86 58 92 62 92 80 C85 73 72 73 65 80Z';
  const DR='M108 80 C108 62 114 58 121 58 C128 58 135 62 135 80 C128 73 115 73 108 80Z';
  return `<g class="gaze"><g class="eyes" filter="url(#${u}gl)">
    <g class="eye-l"><path d="${DL}" fill="${A}" opacity=".32"/><path d="${DL}" fill="url(#${u}px)"/></g>
    <g class="eye-r"><path d="${DR}" fill="${A}" opacity=".32"/><path d="${DR}" fill="url(#${u}px)"/></g>
  </g></g>
  <g class="happyeyes" fill="none" stroke="${A}" stroke-width="4.8" stroke-linecap="round" stroke-dasharray="2.8 .8" filter="url(#${u}gl)"><path d="M67 78 Q79 59 90 78"/><path d="M110 78 Q121 59 133 78"/></g>
  <g class="sleepeyes" fill="none" stroke="${A}" stroke-width="3.4" stroke-linecap="round" opacity=".82"><path d="M67 71 Q78 81 90 71"/><path d="M110 71 Q122 81 133 71"/></g>
  <g class="sadeyes" filter="url(#${u}gl)">
    <path d="M66 77 Q78 65 90 74" fill="none" stroke="${A}" stroke-width="3.6" stroke-linecap="round"/>
    <path d="M110 74 Q122 65 134 77" fill="none" stroke="${A}" stroke-width="3.6" stroke-linecap="round"/>
    <ellipse cx="78" cy="79" rx="9" ry="5" fill="${A}" opacity=".45"/>
    <ellipse cx="122" cy="79" rx="9" ry="5" fill="${A}" opacity=".45"/>
    <path class="tear" d="M74 82 C71 88 71 92 74 92 C77 92 77 88 74 82Z" fill="#6ee7ff"/>
    <path class="tear" style="animation-delay:-.55s" d="M126 82 C123 88 123 92 126 92 C129 92 129 88 126 82Z" fill="#6ee7ff"/>
  </g>
  <g class="angryeyes" filter="url(#${u}gl)">
    <path d="M65 62 L91 71" stroke="#ff4d6d" stroke-width="4.2" stroke-linecap="round"/>
    <path d="M135 62 L109 71" stroke="#ff4d6d" stroke-width="4.2" stroke-linecap="round"/>
    <path d="M67 73 L90 76 C88 83 72 83 67 73Z" fill="#ff4d6d"/>
    <path d="M133 73 L110 76 C112 83 128 83 133 73Z" fill="#ff4d6d"/>
  </g>
  <g class="doubteyes" filter="url(#${u}gl)">
    <path d="M66 64 Q78 57 89 65" fill="none" stroke="${A}" stroke-width="3.2" stroke-linecap="round"/>
    <path d="M110 68 Q121 67 134 65" fill="none" stroke="${A}" stroke-width="3.2" stroke-linecap="round"/>
    <ellipse cx="78" cy="76" rx="10" ry="8" fill="${A}" opacity=".9"/>
    <rect x="110" y="73" width="22" height="5" rx="2.5" fill="${A}"/>
  </g>`;
}

function voiceSet(u,A,smile){
  let lw='',sw='';
  const hs=[6,10,16,22,14,26,20,12,24,16,10,18,8,5];
  hs.forEach((h,i)=>{lw+=`<rect class="bar" x="${f1(64+i*5.2)}" y="${f1(70-h/2)}" width="3" height="${h}" rx="1.5" style="animation-delay:${(-i*0.09).toFixed(2)}s"/>`});
  for(let i=0;i<5;i++){const h=[6,12,18,12,6][i];sw+=`<rect class="bar" x="${f1(85+i*6.2)}" y="${f1(98-h/2)}" width="4" height="${h}" rx="2" style="animation-delay:${(-i*0.1).toFixed(2)}s"/>`}
  return `<g class="listenwave" fill="${A}" filter="url(#${u}gl)">${lw}</g>
  ${smile}
  <path class="bigsmile" d="M84 91 L116 91 C114 106 106 109 100 109 C94 109 86 106 84 91Z" fill="${A}" filter="url(#${u}gl)"/>
  <circle class="sleepmouth" cx="100" cy="98" r="3.4" fill="none" stroke="${A}" stroke-width="2.4" opacity=".8"/>
  <path class="sadmouth" d="M89 102 Q100 92 111 102" fill="none" stroke="${A}" stroke-width="3.2" stroke-linecap="round" filter="url(#${u}gl)"/>
  <path class="angrymouth" d="M86 98 L92 94 L97 101 L103 94 L108 101 L114 96" fill="none" stroke="#ff4d6d" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" filter="url(#${u}gl)"/>
  <path class="doubtmouth" d="M90 98 Q96 95 101 98 T110 96" fill="none" stroke="${A}" stroke-width="3" stroke-linecap="round" filter="url(#${u}gl)"/>
  <path class="flat" d="M90 98 H110" stroke="${A}" stroke-width="3.4" stroke-linecap="round" filter="url(#${u}gl)"/>
  <g class="speakwave" fill="${A}" filter="url(#${u}gl)">${sw}</g>`;
}

function sparksSet(u,A,G){
  const pts=[[20,40],[182,36],[10,92],[190,88],[100,4],[56,8],[146,6]];
  return `<g class="sparks">${pts.map((p,i)=>{const x=p[0],y=p[1];return `<path class="sp" fill="${i%2?G:A}" style="animation-delay:${(-i*0.2).toFixed(2)}s" d="M${x} ${y-7} L${x+2} ${y-2} L${x+7} ${y} L${x+2} ${y+2} L${x} ${y+7} L${x-2} ${y+2} L${x-7} ${y} L${x-2} ${y-2}Z"/>`}).join('')}</g>
  <g class="sleepz" fill="${A}" font-family="Space Grotesk,sans-serif" font-weight="700" filter="url(#${u}gl)">
    <text class="zz" x="150" y="34" font-size="18">Z</text>
    <text class="zz" x="163" y="22" font-size="14" style="animation-delay:-.85s">z</text>
    <text class="zz" x="174" y="12" font-size="11" style="animation-delay:-1.7s">z</text>
  </g>
  <g class="angrysfx" transform="translate(154 22)">
    <g class="ang-pop" stroke="#ff4d6d" stroke-width="2.8" stroke-linecap="round" fill="none">
      <path d="M-8 -2 Q-2 -2 -2 -8"/><path d="M8 -2 Q2 -2 2 -8"/>
      <path d="M-8 2 Q-2 2 -2 8"/><path d="M8 2 Q2 2 2 8"/>
    </g>
  </g>
  <g class="clapsfx" stroke="${G}" stroke-width="2.4" stroke-linecap="round" opacity=".85">
    <path d="M90 128 L84 120"/><path d="M100 124 L100 114"/><path d="M110 128 L116 120"/>
  </g>
  <g class="hotsfx" filter="url(#${u}gl)">
    <path class="sweat" d="M148 48 C144 55 144 60 148 60 C152 60 152 55 148 48Z" fill="#5ce1ff"/>
    <path class="fan" d="M22 105 L44 92 A24 24 0 0 1 48 118 Z" fill="${A}" opacity=".85"/>
  </g>
  <g class="coldsfx" stroke="#9be8ff" stroke-width="2" stroke-linecap="round" filter="url(#${u}gl)">
    <path class="frost" d="M26 42 V54 M20 48 H32 M22 44 L30 52 M30 44 L22 52"/>
    <path class="frost" style="animation-delay:-.7s" d="M174 52 V62 M169 57 H179"/>
  </g>
  <g class="partysfx">
    <rect class="conf" x="34" y="24" width="6" height="6" rx="1.5" fill="#ffbe0b"/>
    <rect class="conf" style="animation-delay:-.4s" x="162" y="20" width="6" height="6" rx="1.5" fill="#ff006e"/>
    <circle class="conf" style="animation-delay:-.8s" cx="100" cy="12" r="3.5" fill="#3a86ff"/>
    <rect class="conf" style="animation-delay:-1.1s" x="58" y="14" width="6" height="4" rx="1" fill="#06d6a0"/>
  </g>
  <g class="ecosfx" transform="translate(148 18)" filter="url(#${u}gl)">
    <rect x="0" y="0" width="22" height="11" rx="2.5" fill="none" stroke="${A}" stroke-width="1.8"/>
    <rect x="22" y="3" width="2.5" height="5" rx="1" fill="${A}"/>
    <rect x="2.5" y="2.5" width="7" height="6" rx="1" fill="${A}" opacity=".85"/>
  </g>`;
}


function propsSet(u,A,G){
  return `
  <g class="prop prop-book" filter="url(#${u}gl)">
    <path d="M58 142 L100 150 L142 142 L142 178 L100 186 L58 178 Z" fill="#13222b" stroke="${A}" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M100 150 V186 M66 152 L92 157 M66 161 L92 166 M108 157 L134 152 M108 166 L134 161" stroke="${G}" stroke-width="2" stroke-linecap="round"/>
  </g>
  <g class="prop prop-note" filter="url(#${u}gl)">
    <rect x="66" y="142" width="54" height="44" rx="6" fill="#13222b" stroke="${A}" stroke-width="2.2"/>
    <path d="M74 153 H110 M74 162 H104 M74 171 H96" stroke="${G}" stroke-width="2" stroke-linecap="round"/>
    <path d="M116 168 L138 144 L144 150 L122 174 Z" fill="${A}"/>
  </g>
  <g class="prop prop-pc" filter="url(#${u}gl)">
    <path d="M56 144 H144 L152 178 H48 Z" fill="#0d171e" stroke="${A}" stroke-width="2.4" stroke-linejoin="round"/>
    <circle cx="100" cy="161" r="6" fill="${A}" opacity=".85"/>
  </g>
  <g class="prop prop-bulb" filter="url(#${u}gl)">
    <path d="M100 -8 C88 -8 82 1 82 10 C82 17 88 21 91 26 H109 C112 21 118 17 118 10 C118 1 112 -8 100 -8Z" fill="#ffe066" stroke="#fff3b0" stroke-width="2"/>
    <rect x="93" y="27" width="14" height="5" rx="2" fill="${A}"/>
    <path d="M100 -16 V-11 M74 6 H79 M121 6 H126 M81 -9 L85 -5 M119 -9 L115 -5" stroke="#ffe066" stroke-width="2.2" stroke-linecap="round"/>
  </g>
  <g class="prop prop-thumb-up" filter="url(#${u}gl)">
    <path d="M36 96 V82 C36 77 44 77 44 82 V96 Z" fill="${A}"/>
    <circle cx="40" cy="74" r="2.2" fill="${G}"/>
  </g>
  <g class="prop prop-thumb-down" filter="url(#${u}gl)">
    <path d="M22 118 V132 C22 137 30 137 30 132 V118 Z" fill="#ff5d8f"/>
  </g>
  <g class="prop prop-flex" filter="url(#${u}gl)">
    <path d="M26 94 Q34 86 42 94" fill="none" stroke="${G}" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M158 94 Q166 86 174 94" fill="none" stroke="${G}" stroke-width="2.4" stroke-linecap="round"/>
  </g>
  <g class="prop prop-pray" filter="url(#${u}gl)">
    <path d="M100 112 V120 M92 115 L95 122 M108 115 L105 122" stroke="${G}" stroke-width="2.2" stroke-linecap="round"/>
  </g>
  <g class="prop prop-shh" filter="url(#${u}gl)">
    <path d="M74 96 Q68 100 74 104 M126 96 Q132 100 126 104" fill="none" stroke="${G}" stroke-width="2" stroke-linecap="round"/>
  </g>
  <g class="prop prop-shake" filter="url(#${u}gl)">
    <path d="M168 148 Q174 156 168 164 M174 144 Q182 156 174 168" fill="none" stroke="${G}" stroke-width="2.2" stroke-linecap="round"/>
  </g>
  <g class="prop prop-heart" filter="url(#${u}gl)">
    <path d="M100 162 C84 149 77 138 86 131 C92 126 97 131 100 136 C103 131 108 126 114 131 C123 138 116 149 100 162Z" fill="#ff4d8d" stroke="#fff" stroke-width="1.6"/>
  </g>
  <g class="prop prop-gamepad" filter="url(#${u}gl)">
    <rect x="64" y="144" width="72" height="30" rx="14" fill="#13222b" stroke="${A}" stroke-width="2.4"/>
    <path d="M78 159 H90 M84 153 V165" stroke="${G}" stroke-width="2.6" stroke-linecap="round"/>
    <circle cx="116" cy="155" r="3" fill="${A}"/><circle cx="124" cy="162" r="3" fill="#ff59bc"/>
  </g>
  <g class="prop prop-phone" filter="url(#${u}gl)">
    <rect x="82" y="132" width="36" height="54" rx="7" fill="#0d171e" stroke="${A}" stroke-width="2.4"/>
    <rect x="87" y="139" width="26" height="38" rx="3" fill="${A}" opacity=".25"/>
  </g>
  <g class="prop prop-loupe" filter="url(#${u}gl)">
    <circle cx="124" cy="88" r="21" fill="rgba(255,255,255,.08)" stroke="${A}" stroke-width="3.6"/>
    <path d="M139 103 L156 126" stroke="${G}" stroke-width="5" stroke-linecap="round"/>
  </g>
  <g class="prop prop-stack" filter="url(#${u}gl)">
    <rect x="62" y="138" width="76" height="12" rx="4" fill="#18303d" stroke="${A}" stroke-width="2"/>
    <rect x="66" y="152" width="72" height="12" rx="4" fill="#231934" stroke="${G}" stroke-width="2"/>
    <rect x="60" y="166" width="80" height="12" rx="4" fill="#13222b" stroke="${A}" stroke-width="2"/>
  </g>
  <g class="prop prop-cap" filter="url(#${u}gl)">
    <polygon points="100,2 152,18 100,32 48,18" fill="#141b24" stroke="${A}" stroke-width="2.2"/>
    <path d="M144 20 V38" stroke="#ffd166" stroke-width="2.6" stroke-linecap="round"/>
  </g>
  <g class="prop prop-shades" filter="url(#${u}gl)">
    <path d="M56 60 H95 L90 82 H62 Z M105 60 H144 L138 82 H110 Z" fill="#05080b" stroke="${A}" stroke-width="2.6"/>
    <path d="M95 63 H105" stroke="${A}" stroke-width="3"/>
  </g>
  <g class="prop prop-scared" filter="url(#${u}gl)">
    <circle cx="78" cy="73" r="11" fill="#fff"/><circle cx="78" cy="73" r="4" fill="#081018"/>
    <circle cx="122" cy="73" r="11" fill="#fff"/><circle cx="122" cy="73" r="4" fill="#081018"/>
  </g>
  <g class="prop prop-lowbat" filter="url(#${u}gl)">
    <rect x="82" y="4" width="36" height="16" rx="4" fill="#180a10" stroke="#ff4d6d" stroke-width="2.2"/>
    <rect x="118" y="8" width="4" height="8" rx="1.5" fill="#ff4d6d"/>
    <rect x="86" y="8" width="7" height="8" rx="1.5" fill="#ff4d6d"/>
  </g>
  <g class="prop prop-bolt" filter="url(#${u}gl)">
    <polygon points="104,-4 86,20 100,20 94,40 116,14 102,14" fill="#ffe066" stroke="#fff" stroke-width="1.4"/>
  </g>
  <g class="prop prop-broom" filter="url(#${u}gl)">
    <path d="M126 106 L82 180" stroke="${G}" stroke-width="4.5" stroke-linecap="round"/>
    <path d="M68 176 L94 186 L88 200 L60 190 Z" fill="#ffd166"/>
  </g>
  <g class="prop prop-paint" filter="url(#${u}gl)">
    <ellipse cx="64" cy="160" rx="20" ry="13" fill="#1a2632" stroke="${A}" stroke-width="2"/>
    <circle cx="57" cy="157" r="3" fill="#ff4d6d"/><circle cx="67" cy="154" r="3" fill="#ffd166"/><circle cx="73" cy="162" r="3" fill="${A}"/>
    <path d="M124 148 L154 118" stroke="${G}" stroke-width="4" stroke-linecap="round"/>
  </g>
  <g class="prop prop-mic" filter="url(#${u}gl)">
    <rect x="128" y="108" width="12" height="18" rx="6" fill="${A}"/>
    <path d="M134 126 V150" stroke="#cbd5e1" stroke-width="3.6" stroke-linecap="round"/>
  </g>`;
}
function headBase(u,A,c,smile){
  return `<g>
    <path d="M40 68 C31 68 28 84 36 92 C40 96 44 93 45 86 Z" fill="url(#${u}sh)" stroke="#b8c5ce" stroke-width=".8"/>
    <path d="M160 68 C169 68 172 84 164 92 C160 96 156 93 155 86 Z" fill="url(#${u}sh)" stroke="#b8c5ce" stroke-width=".8"/>
    <circle cx="37" cy="81" r="4.5" fill="${c.ear}" opacity=".75"/>
    <circle cx="163" cy="81" r="4.5" fill="${c.ear}" opacity=".75"/>
    <circle class="led" cx="37" cy="81" r="2.2" fill="${A}"/>
    <circle class="led" cx="163" cy="81" r="2.2" fill="${A}" style="animation-delay:-.8s"/>
    <rect x="40" y="30" width="120" height="94" rx="46" fill="url(#${u}sh)"/>
  </g>
  <path d="M56 116 Q100 128 144 116" stroke="#9aa9b4" stroke-width="1.8" fill="none" opacity=".45" stroke-linecap="round"/>
  <rect x="50" y="40" width="100" height="72" rx="34" fill="url(#${u}vs)" stroke="#0d1115" stroke-width="1.6"/>
  <path d="M108 43 C130 46 142 56 145 70 C138 62 126 52 106 48 Z" fill="#fff" opacity=".09"/>
  <ellipse cx="80" cy="46" rx="18" ry="3.2" fill="#fff" opacity=".08"/>
  ${eyeSet(u,A)}
  ${voiceSet(u,A,smile)}`;
}

function nexusT(){
  const u='@@',A='#2df5b8',G='#36e474';
  const c={a1:'#e8fbf7',a2:'#48b8aa',c1:'#7ce2d4',c2:'#3eb3a5',txt:'#263844',ear:'#5fd3c4'};
  const SM='M87 92 L113 92 C112 105 105 107 100 107 C95 107 88 105 87 92Z';
  const smile=`<g class="smile" filter="url(#${u}gl)"><path d="${SM}" fill="${A}" opacity=".32"/><path d="${SM}" fill="url(#${u}px)"/></g>`;
  const extra=`<linearGradient id="${u}hc" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#353c46"/>
    <stop offset=".55" stop-color="#1b2026"/>
    <stop offset="1" stop-color="#080a0d"/>
  </linearGradient>
  <linearGradient id="${u}hq" x1="0" y1="0" x2=".85" y2=".95">
    <stop offset="0" stop-color="#4eff8c"/>
    <stop offset=".24" stop-color="#22b45c"/>
    <stop offset=".48" stop-color="#222830"/>
    <stop offset="1" stop-color="#090b0e"/>
  </linearGradient>
  <linearGradient id="${u}hg" x1="0" y1="1" x2=".3" y2="0">
    <stop offset="0" stop-color="#176e3b"/>
    <stop offset=".55" stop-color="#2fd66c"/>
    <stop offset="1" stop-color="#76ffaa"/>
  </linearGradient>
  <linearGradient id="${u}fr" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#363e47"/>
    <stop offset=".4" stop-color="#181d22"/>
    <stop offset="1" stop-color="#0c0e11"/>
  </linearGradient>
  <linearGradient id="${u}sm" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="${A}" stop-opacity="0"/>
    <stop offset=".5" stop-color="#d4fff0" stop-opacity=".75"/>
    <stop offset="1" stop-color="${A}" stop-opacity="0"/>
  </linearGradient>
  <clipPath id="${u}lc">
    <path d="M56 60 C56 56 60 55 77 55 C94 55 96 58 96 66 C96 78 90 86 76 86 C62 86 56 78 56 60Z"/>
    <path d="M144 60 C144 56 140 55 123 55 C106 55 104 58 104 66 C104 78 110 86 124 86 C138 86 144 78 144 60Z"/>
  </clipPath>`;
  const glasses=`<g class="glasses">
    <path d="M55 59 C55 55 61 54 77 54 C94 54 97 57 97 65 C97 79 90 87 76 87 C61 87 55 78 55 59Z" fill="rgba(4,16,14,.28)" stroke="url(#${u}fr)" stroke-width="4.2"/>
    <path d="M145 59 C145 55 139 54 123 54 C106 54 103 57 103 65 C103 79 110 87 124 87 C139 87 145 78 145 59Z" fill="rgba(4,16,14,.28)" stroke="url(#${u}fr)" stroke-width="4.2"/>
    <path d="M53 56 C70 53 88 53 98 58 L102 58 C112 53 130 53 147 56" fill="none" stroke="url(#${u}fr)" stroke-width="4.6" stroke-linecap="round"/>
    <path d="M96 60 Q100 58 104 60" stroke="#181d22" stroke-width="5.2" fill="none" stroke-linecap="round"/>
    <path d="M54 58 L41 62 M146 58 L159 62" stroke="#161a1f" stroke-width="4.2" stroke-linecap="round"/>
    <path d="M56 57 L46 60 M144 57 L154 60" stroke="${G}" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M57 59 C57 56 62 55.5 77 55.5 C92 55.5 95 58 95 65 C95 77 89 85 76 85 C63 85 57 77 57 59Z" fill="none" stroke="${G}" stroke-width=".95" opacity=".75"/>
    <path d="M143 59 C143 56 138 55.5 123 55.5 C108 55.5 105 58 105 65 C105 77 111 85 124 85 C137 85 143 77 143 59Z" fill="none" stroke="${G}" stroke-width=".95" opacity=".75"/>
    <path d="M63 60 Q72 57 82 59 M118 60 Q128 57 137 59" stroke="#fff" stroke-width="1.3" fill="none" opacity=".28" stroke-linecap="round"/>
    <g clip-path="url(#${u}lc)"><polygon class="shimmer" points="30,50 46,50 34,92 18,92" fill="url(#${u}sm)"/></g>
  </g>`;
  const hair=`
    <path d="M40 68 C39 50 48 36 62 31 C78 24 122 24 138 31 C152 36 161 50 160 68 C156 54 148 44 134 40 C118 35 82 35 66 40 C52 44 44 54 40 68Z" fill="url(#${u}hc)"/>
    <path d="M39 62 C38 74 40 82 43 86 L46 64Z M161 62 C162 74 160 82 157 86 L154 64Z" fill="url(#${u}hc)"/>
    <g class="quiff">
     <path d="M44 52 C42 32 54 20 72 16 C82 8 108 4 128 11 C146 17 160 30 159 48 C151 39 138 35 122 36 C108 37 98 42 88 38 C74 34 56 39 44 52Z" fill="url(#${u}hq)"/>
     <path d="M52 34 C46 20 50 9 62 3 C58 13 61 21 69 27 C62 29 56 31 52 34Z" fill="url(#${u}hg)"/>
     <path d="M72 22 C70 10 78 3 90 1 C84 8 84 15 90 21 C82 21 76 21 72 22Z" fill="url(#${u}hg)"/>
     <path d="M98 18 C100 7 112 3 124 7 C115 10 110 14 108 20 Z" fill="#2c333c"/>
     <path d="M132 22 C142 14 154 17 160 27 C151 23 144 23 138 26Z" fill="#181c22"/>
     <path d="M58 36 C74 22 102 17 128 23" stroke="#fff" stroke-width="1.6" fill="none" opacity=".22" stroke-linecap="round"/>
     <path d="M70 40 C88 28 114 25 138 31" stroke="#fff" stroke-width="1.3" fill="none" opacity=".16" stroke-linecap="round"/>
     <path d="M54 24 C60 16 70 12 80 12" stroke="#9cffc2" stroke-width="1.2" fill="none" opacity=".38" stroke-linecap="round"/>
    </g>`;
  return `<svg class="mx" viewBox="-6 -12 212 218" xmlns="http://www.w3.org/2000/svg" data-state="##STATE##">
  ${defsHTML(u,A,c,extra)}
  ${hudBackdrop(A)}
  <circle class="ring" cx="100" cy="100" r="95" fill="none" stroke="${A}" stroke-width="3" filter="url(#${u}gl)"/>
  <g class="float">
   ${bodyHTML(u,c)}
   <g class="head">
    ${headBase(u,A,c,smile)}
    ${glasses}
    ${hair}
    <text class="think" x="156" y="30" font-size="28" font-weight="700" fill="${A}" font-family="Space Grotesk,sans-serif" filter="url(#${u}gl)">?</text>
    ${sparksSet(u,A,'#b8ffd6')}
   </g>
   ${propsSet(u,A,'#b8ffd6')}
  </g></svg>`;
}

function curlyPathD(x0,y0,dx,dy,loops,amp,wl){
  let x=x0,y=y0,d='M'+f1(x)+' '+f1(y),sg=1;
  const step=wl/2;
  for(let i=0;i<loops;i++){
    const nx=x+dx*step,ny=y+dy*step;
    const cx=(x+nx)/2+sg*amp,cy=(y+ny)/2-sg*amp*0.25;
    d+='Q'+f1(cx)+' '+f1(cy)+' '+f1(nx)+' '+f1(ny);
    x=nx;y=ny;sg=-sg;
  }
  return d;
}
function flushCurlBuckets(buckets){
  return Object.keys(buckets).map(k=>{
    const [col,w,op]=k.split('|');
    return `<path d="${buckets[k]}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round"${op!=='1'?` opacity="${op}"`:''}/>`;
  }).join('');
}
function buildBibiCurls(){
  const r=rng(77);
  const dark=['#261308','#381e0d','#4a2913'],mid=['#633a1b','#7b4922','#8e5829'],light=['#b9823f','#d4a056','#e9c47c'];
  const bB={},tB={},fB={};
  const push=(B,col,w,op,d)=>{const k=col+'|'+w+'|'+op;B[k]=(B[k]?B[k]+' ':'')+d};
  for(let i=0;i<36;i++){
    const side=i%2===0?-1:1,spread=r(),x0=100+side*(28+spread*40),y0=28+spread*44+r()*12;
    const col=i<14?dark[i%dark.length]:(i<28?mid[i%mid.length]:light[i%light.length]);
    const w=i<14?'8.5':(i<28?'5.5':'2.4'),op=i>=28?'0.88':'1';
    push(bB,col,w,op,curlyPathD(x0,y0,side*(0.06+r()*0.14),0.95,Math.round(9+r()*6),4.8+r()*3.4,11+r()*4));
  }
  for(let i=0;i<16;i++){
    const side=i%2===0?-1:1,x0=100+side*(64+r()*14),y0=54+r()*72;
    const col=i%3===0?light[i%light.length]:mid[i%mid.length],w=i%3===0?'2.4':'4.4';
    push(bB,col,w,'0.94',curlyPathD(x0,y0,side*0.05,0.95,Math.round(5+r()*4),5.2+r()*2.5,11+r()*3));
  }
  for(let i=0;i<22;i++){
    const t=i/21,x0=44+t*112,y0=12+Math.sin(t*Math.PI)*(-4)+r()*8,dx=(x0-100)/100*0.42;
    const col=i%4===0?light[i%light.length]:(i%2===0?mid[i%mid.length]:dark[i%dark.length]);
    const w=i%4===0?'2.4':'4.8',op=i%4===0?'0.9':'1';
    push(tB,col,w,op,curlyPathD(x0,y0,dx,0.9,4+Math.round(r()*2),3.8+r()*1.8,10+r()*3));
  }
  for(let i=0;i<20;i++){
    const side=i%2===0?-1:1,x0=100+side*(52+r()*18),y0=32+r()*24;
    const col=i%4===0?light[i%light.length]:(i%2===0?mid[i%mid.length]:dark[i%dark.length]);
    const w=i%4===0?'2.3':'5.0',op=i%4===0?'0.88':'1';
    push(fB,col,w,op,curlyPathD(x0,y0,side*0.14,0.94,6+Math.round(r()*3),4.6+r()*2.4,10.5+r()*3));
  }
  return {back:flushCurlBuckets(bB),top:flushCurlBuckets(tB),front:flushCurlBuckets(fB)};
}

function bibiT(){
  const u='@@',A='#ff59bc',G='#F5D08A',RG='#e094ad';
  const c={a1:'#ffedf3',a2:'#d66e92',c1:'#f29ab8',c2:'#d46b8f',txt:'#c9547d',ear:'#f08eae'};
  const SM='M88 92 Q94 101 100 94 Q106 101 112 92';
  const smile=`<path class="smile" d="${SM}" fill="none" stroke="${A}" stroke-width="3.1" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="2.4 .7" filter="url(#${u}gl)"/>`;
  const curls=buildBibiCurls();

  const extra=`<linearGradient id="${u}rg" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#f7d2de"/>
    <stop offset=".5" stop-color="#c9728d"/>
    <stop offset="1" stop-color="#f5cad8"/>
  </linearGradient>
  <linearGradient id="${u}hb" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#5d371b"/>
    <stop offset=".5" stop-color="#3d2210"/>
    <stop offset="1" stop-color="#221208"/>
  </linearGradient>
  <clipPath id="${u}cc"><path d="M35 76 C28 36 56 8 100 8 C144 8 172 36 165 76 C160 54 149 38 134 32 C116 26 84 26 66 32 C51 38 40 54 35 76Z"/></clipPath>
  <clipPath id="${u}lc"><circle cx="77" cy="72" r="18.5"/><circle cx="123" cy="72" r="18.5"/></clipPath>
  <linearGradient id="${u}sm" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#fff" stop-opacity="0"/>
    <stop offset=".5" stop-color="#fff" stop-opacity=".72"/>
    <stop offset="1" stop-color="#fff" stop-opacity="0"/>
  </linearGradient>`;

  const glasses=`<g class="glasses">
    <circle cx="77" cy="72" r="18.5" fill="rgba(255,240,248,.05)" stroke="url(#${u}rg)" stroke-width="2.4"/>
    <circle cx="123" cy="72" r="18.5" fill="rgba(255,240,248,.05)" stroke="url(#${u}rg)" stroke-width="2.4"/>
    <path d="M95.5 68 Q100 63.5 104.5 68" stroke="url(#${u}rg)" stroke-width="2.2" fill="none" stroke-linecap="round"/>
    <path d="M58.5 69 L47 67 M141.5 69 L153 67" stroke="url(#${u}rg)" stroke-width="2.2" stroke-linecap="round"/>
    <ellipse cx="94" cy="77" rx="1.4" ry="2.2" fill="#f3c6d3" opacity=".8"/>
    <ellipse cx="106" cy="77" rx="1.4" ry="2.2" fill="#f3c6d3" opacity=".8"/>
    <path d="M64 62 A15 15 0 0 1 76 55.5 M110 62 A15 15 0 0 1 122 55.5" stroke="#fff" stroke-width="1.5" fill="none" opacity=".68" stroke-linecap="round"/>
    <g clip-path="url(#${u}lc)"><polygon class="shimmer" points="30,50 44,50 32,92 18,92" fill="url(#${u}sm)"/></g>
  </g>`;

  return `<svg class="mx" viewBox="-6 -12 212 218" xmlns="http://www.w3.org/2000/svg" data-state="##STATE##">
  ${defsHTML(u,A,c,extra)}
  ${hudBackdrop(A)}
  <circle class="ring" cx="100" cy="100" r="95" fill="none" stroke="${A}" stroke-width="3" filter="url(#${u}gl)"/>
  <g class="float">
   <g class="head">
     <path d="M100 6 C50 5 22 38 22 90 C22 126 16 156 30 180 C62 188 138 188 170 180 C184 156 178 126 178 90 C178 38 150 5 100 6Z" fill="url(#${u}hb)"/>
     <g class="curl">${curls.back}</g>
   </g>
   ${bodyHTML(u,c)}
   <g class="head">
    ${headBase(u,A,c,smile)}
    ${glasses}
    <path d="M35 76 C28 36 56 8 100 8 C144 8 172 36 165 76 C160 54 149 38 134 32 C116 26 84 26 66 32 C51 38 40 54 35 76Z" fill="url(#${u}hb)"/>
    <g clip-path="url(#${u}cc)">${curls.top}</g>
    <g class="curl">${curls.front}</g>
    <text class="think" x="160" y="24" font-size="28" font-weight="700" fill="${A}" font-family="Space Grotesk,sans-serif" filter="url(#${u}gl)">?</text>
    ${sparksSet(u,A,G)}
   </g>
   ${propsSet(u,A,G)}
  </g></svg>`;
}

function mascotKind(k){
  return String(k||'').trim().toLowerCase()==='bibi'?'bibi':'nexus';
}
function mascotSVG(kind,u){
  const k=mascotKind(kind==='active'?S.profile.mascot:kind);
  if(!svgCache[k])svgCache[k]=(k==='bibi'?bibiT():nexusT());
  const nm=String(nameOf(k)).toUpperCase();
  const fs=Math.min(9,Math.max(4,56/(.66*Math.max(1,nm.length))));
  return svgCache[k].split('@@').join(u).split('##STATE##').join(curState).split('##NAME##').join(esc(nm)).split('##FS##').join(fs.toFixed(1));
}
let curiousUntil=0;
function renderMascots(force){
  const isCur=Date.now()<curiousUntil;
  document.querySelectorAll('[data-mx]').forEach(function(el){
    const k=el.dataset.mx==='active'?mascotKind(S.profile.mascot):mascotKind(el.dataset.mx);
    const nm=String(nameOf(k)).toUpperCase();
    if(!force&&el.dataset.rk===k&&el.dataset.rn===nm&&el.firstElementChild){
      el.firstElementChild.setAttribute('data-state',curState);
      el.firstElementChild.classList.toggle('curious',isCur);
      return;
    }
    el.dataset.rk=k;el.dataset.rn=nm;
    el.innerHTML=mascotSVG(k,'m'+(++uidN)+'_');
    if(el.firstElementChild){
      el.firstElementChild.setAttribute('data-state',curState);
      if(isCur)el.firstElementChild.classList.add('curious');
    }
  });
}
function setState(st){
  curState=st;
  document.querySelectorAll('.mx').forEach(function(e){e.setAttribute('data-state',st)});
}
function setMood(st,ms){
  clearTimeout(moodT);
  setState(st);
  if(ms)moodT=setTimeout(function(){
    if(S.animCfg&&S.animCfg.mode==='manual'&&manualAnimEndAt!==Infinity&&Date.now()>=manualAnimEndAt-60){
      S.animCfg.mode='auto';
      manualAnimEndAt=0;
      save();
      if(curTab==='settings')renderSettings();
    }
    if(!speaking)setState(resolveAmbientState());
  },ms);
}
function curiousLook(){
  curiousUntil=Date.now()+1900;
  document.querySelectorAll('.mx').forEach(function(e){
    e.classList.add('curious');
    setTimeout(function(){if(Date.now()>=curiousUntil)e.classList.remove('curious')},1920);
  });
}

const SLEEP_MS=30000;
let sleepTimer=null,doubtTimer=null,lastAct=0,ignoreWakeUntil=0;
function resetSleepTimer(){
  const now=Date.now();
  if(now<ignoreWakeUntil)return;
  if((curState==='sleeping'||curState==='doubt')&&!isIdleMode){
    setState(resolveAmbientState());
  }
  if(now-lastAct<350&&sleepTimer)return;
  lastAct=now;
  clearTimeout(sleepTimer);
  clearTimeout(doubtTimer);
  sleepTimer=setTimeout(function(){
    if(!isIdleMode&&!speaking&&!USER_PRIORITY_STATES.has(curState)){
      setState('doubt');
      doubtTimer=setTimeout(function(){
        if(!isIdleMode&&!speaking&&curState==='doubt'){
          setState(resolveAmbientState());
        }
      },5000);
    }
  },SLEEP_MS);
}
['pointerdown','touchstart','keydown','scroll','input'].forEach(function(ev){
  window.addEventListener(ev,resetSleepTimer,{passive:true});
});
const MASCOT_ANIMS=[
  /* Prioritárias recomendadas */
  {id:'read_book',label:'Ler um livro',ic:'book',prio:true},
  {id:'write_note',label:'Escrever no caderno',ic:'edit',prio:true},
  {id:'type_pc',label:'Digitar no PC',ic:'laptop',prio:true},
  {id:'idea',label:'Ter uma ideia',ic:'bulb',prio:true},
  {id:'celebrate',label:'Comemorar conquista',ic:'trophy',prio:true},
  {id:'investigate',label:'Investigar com lupa',ic:'search',prio:true},
  {id:'pray',label:'Fazer uma oração',ic:'pray',prio:true},
  {id:'low_battery',label:'Ficar sem energia',ic:'bat',prio:true},
  /* Animações migradas da área de assistente */
  {id:'hi',label:'Dar Oi',ic:'hand'},
  {id:'bye',label:'Dar Tchau',ic:'hand'},
  {id:'clap',label:'Bater palmas',ic:'spark'},
  {id:'doubt',label:'Dúvida',ic:'help'},
  {id:'wink',label:'Piscar o olho',ic:'eye'},
  {id:'smile',label:'Sorrir',ic:'smile'},
  {id:'cry',label:'Chorar',ic:'drop'},
  {id:'angry',label:'Raiva',ic:'flame'},
  {id:'sleeping',label:'Dormir',ic:'moon'},
  /* Demais animações da lista completa */
  {id:'scratch_head',label:'Coçar a cabeça',ic:'help'},
  {id:'dance',label:'Dançar',ic:'dance'},
  {id:'run_place',label:'Correr parado',ic:'run'},
  {id:'walk',label:'Caminhar',ic:'walk'},
  {id:'look_sides',label:'Olhar para os lados',ic:'eye'},
  {id:'eye_roll',label:'Revirar os olhos',ic:'eye'},
  {id:'yawn',label:'Bocejar',ic:'moon'},
  {id:'stretch',label:'Espreguiçar-se',ic:'sun'},
  {id:'thumbs_up',label:'Sinal de positivo',ic:'up'},
  {id:'thumbs_down',label:'Sinal de negativo',ic:'down'},
  {id:'flex',label:'Mostrar músculos',ic:'bolt'},
  {id:'shh',label:'Pedir silêncio',ic:'mute'},
  {id:'bow',label:'Fazer reverência',ic:'smile'},
  {id:'handshake',label:'Aperto de mão',ic:'hand'},
  {id:'heart_hands',label:'Coração com mãos',ic:'heart'},
  {id:'gaming',label:'Jogar videogame',ic:'game'},
  {id:'phone',label:'Mexer no celular',ic:'phone'},
  {id:'carry_books',label:'Carregar livros',ic:'book'},
  {id:'graduated',label:'Comemorar aprovação',ic:'cap'},
  {id:'cool_shades',label:'Óculos escuros',ic:'shades'},
  {id:'scared',label:'Ficar assustado',ic:'alert'},
  {id:'cold',label:'Sentir frio e tremer',ic:'snow'},
  {id:'hot',label:'Sentir calor e abanar',ic:'sun'},
  {id:'impatient',label:'Impaciente batendo pé',ic:'clock'},
  {id:'shrug',label:'Dar de ombros',ic:'help'},
  {id:'salute',label:'Fazer continência',ic:'shield'},
  {id:'shy',label:'Esconder rosto',ic:'smile'},
  {id:'confetti',label:'Soltar confetes',ic:'spark'},
  {id:'recharge',label:'Recuperar energia',ic:'bolt'},
  {id:'sweep',label:'Varrer o chão',ic:'broom'},
  {id:'paint',label:'Pintar ou desenhar',ic:'brush'},
  {id:'present',label:'Falar ou apresentar',ic:'mic'}
];

function animIconSVG(k){
  const p={
    book:'<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>',
    edit:'<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
    laptop:'<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M2 20h20"/>',
    bulb:'<path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z"/>',
    trophy:'<path d="M6 9H4a2 2 0 0 1-2-2V5h4M18 9h2a2 2 0 0 0 2-2V5h-4M8 21h8M12 17v4M7 4h10v7a5 5 0 0 1-10 0z"/>',
    search:'<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',
    pray:'<path d="M12 3L8 14h8L12 3zM8 14v6M16 14v6"/>',
    bat:'<rect x="2" y="7" width="18" height="10" rx="2"/><path d="M22 10v4M6 10v4"/>',
    dance:'<circle cx="13" cy="4" r="2"/><path d="M7 11l4-2 3 3 4-3M11 9v5l-3 5M14 14l3 5"/>',
    bolt:'<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
    heart:'<path d="M12 21s-7-4.4-9.3-8.5C.8 9 3.2 5 7 5c2.2 0 4 1.2 5 3 1-1.8 2.8-3 5-3 3.8 0 6.2 4 4.3 7.5C19 16.6 12 21 12 21z"/>',
    game:'<rect x="2" y="6" width="20" height="12" rx="4"/><path d="M6 12h4M8 10v4"/><circle cx="15" cy="11" r="1"/><circle cx="17" cy="13" r="1"/>',
    phone:'<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>',
    mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
    hand:'<path d="M18 11V6a2 2 0 0 0-4 0v4M14 10V4a2 2 0 0 0-4 0v6M10 10.5V6a2 2 0 0 0-4 0v8a6 6 0 0 0 12 0v-3"/>',
    smile:'<circle cx="12" cy="12" r="9"/><path d="M8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01"/>',
    eye:'<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>',
    moon:'<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
    sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2"/>',
    help:'<circle cx="12" cy="12" r="9"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01"/>'
  };
  return `<svg class="ic" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${p[k]||p.dance}</svg>`;
}

let manualAnimEndAt=0;
function getConfiguredAnimDurationMs(){
  const sec=Number(S.animCfg&&S.animCfg.durationSec);
  if(!Number.isFinite(sec)||sec<=0)return 0; /* 0 = contínuo até trocar ou voltar ao automático */
  return Math.max(3,Math.min(3600,sec))*1000;
}

A.playAnim=function(st,customMs){
  const durMs=(typeof customMs==='number')?customMs:getConfiguredAnimDurationMs();
  if(st==='sleeping'&&durMs===0){
    ignoreWakeUntil=Date.now()+500;
    clearTimeout(sleepTimer);
    clearTimeout(doubtTimer);
    manualAnimEndAt=Infinity;
    setState('sleeping');
    return;
  }
  resetSleepTimer();
  if(durMs===0){
    clearTimeout(moodT);
    manualAnimEndAt=Infinity;
    setState(st);
  }else{
    manualAnimEndAt=Date.now()+durMs;
    setMood(st,durMs);
  }
};

A.setAnimMode=function(mode){
  S.animCfg.mode=(mode==='manual')?'manual':'auto';
  save();
  if(S.animCfg.mode==='manual'){
    A.playAnim(S.animCfg.manualAnim||'read_book');
  }else{
    manualAnimEndAt=0;
    clearTimeout(moodT);
    setState(resolveAmbientState());
  }
  if(curTab==='settings')renderSettings();
};

A.setManualAnim=function(id){
  S.animCfg.manualAnim=id;
  S.animCfg.mode='manual';
  save();
  A.playAnim(id);
  if(curTab==='settings')renderSettings();
};

A.setAnimDuration=function(secVal){
  const v=parseInt(secVal,10);
  S.animCfg.durationSec=Number.isFinite(v)?Math.max(0,Math.min(3600,v)):15;
  save();
  if(S.animCfg.mode==='manual'){
    A.playAnim(S.animCfg.manualAnim||'read_book');
  }
  if(curTab==='settings')renderSettings();
  const lbl=S.animCfg.durationSec===0?'Contínuo':(S.animCfg.durationSec>=60?(Math.round(S.animCfg.durationSec/60)+' min'):(S.animCfg.durationSec+'s'));
  toast('Tempo da animação: '+lbl);
};

/* ===================== MOTOR AMBIENTAL & CONTEXTUAL (CARUARU) ===================== */
const CARUARU_WEATHER_KEY='nexus_caruaru_weather_v1';
const WEATHER_TTL_MS=30*60*1000;
let ambientWeatherState='mild';
let ambientTimer=null;

function getEasterDate(year){
  const a=year%19,b=Math.floor(year/100),c=year%100,d=Math.floor(b/4),e=b%4;
  const f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30;
  const i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451);
  const month=Math.floor((h+l-7*m+114)/31),day=((h+l-7*m+114)%31)+1;
  return new Date(year,month-1,day);
}

function getSpecialDateMood(now=new Date()){
  const y=now.getFullYear(),m=now.getMonth()+1,d=now.getDate();
  const key=`${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
  const easter=getEasterDate(y);
  const diffDays=Math.round((new Date(y,m-1,d)-easter)/86400000);
  if(diffDays>=-50&&diffDays<=-47)return {state:'party',label:'Carnaval'};
  if(diffDays===-2)return {state:'serene',label:'Sexta-feira Santa'};
  if(m===6)return {state:'party',label:'São João de Caruaru'};
  const fixed={
    '01-01':{state:'celebrate_holiday',label:'Ano Novo'},
    '05-18':{state:'celebrate_holiday',label:'Aniversário de Caruaru'},
    '09-07':{state:'celebrate_holiday',label:'Independência do Brasil'},
    '11-02':{state:'serene',label:'Finados'},
    '11-15':{state:'celebrate_holiday',label:'Proclamação da República'},
    '12-24':{state:'celebrate_holiday',label:'Véspera de Natal'},
    '12-25':{state:'celebrate_holiday',label:'Natal'},
    '12-31':{state:'celebrate_holiday',label:'Réveillon'}
  };
  return fixed[key]||null;
}

async function syncCaruaruWeather(force=false){
  try{
    const raw=localStorage.getItem(CARUARU_WEATHER_KEY);
    if(!force&&raw){
      const cached=JSON.parse(raw);
      if(cached&&(Date.now()-cached.ts)<WEATHER_TTL_MS){
        ambientWeatherState=cached.mode;
        return cached;
      }
    }
    const url='https://api.open-meteo.com/v1/forecast?latitude=-8.2833&longitude=-35.9761&current=temperature_2m,apparent_temperature&timezone=America%2FRecife';
    const res=await fetch(url,{cache:'no-store'});
    if(!res.ok)throw new Error('Falha Open-Meteo');
    const data=await res.json();
    const temp=data?.current?.temperature_2m??25;
    const feels=data?.current?.apparent_temperature??temp;
    let mode='mild';
    if(temp>=29||feels>=30)mode='hot';
    else if(temp<=20||feels<=20)mode='cold';
    ambientWeatherState=mode;
    const payload={ts:Date.now(),temp,feels,mode};
    localStorage.setItem(CARUARU_WEATHER_KEY,JSON.stringify(payload));
    return payload;
  }catch(_){
    return null;
  }
}

function getBioClockState(now=new Date(),isHolidayParty=false){
  const mins=now.getHours()*60+now.getMinutes();
  if((mins>=1410||mins<=359)&&!isHolidayParty)return 'eco_sleep';
  if(mins>=360&&mins<=510)return 'stretch';
  if(mins>=720&&mins<=810)return 'post_lunch';
  return 'idle';
}

const USER_PRIORITY_STATES=new Set([
  'listening','thinking','speaking','typing','searching','reading',
  'hi','bye','clap','wink','smile','cry','angry','doubt','celebrate',
  'read_book','write_note','type_pc','scratch_head','idea','dance','run_place','walk',
  'look_sides','eye_roll','yawn','thumbs_up','thumbs_down','flex','pray','shh','bow',
  'handshake','heart_hands','gaming','phone','investigate','carry_books','graduated',
  'cool_shades','scared','impatient','shrug','salute','shy','confetti','low_battery',
  'recharge','sweep','paint','present'
]);

function isManualAnimActive(){
  if(!S.animCfg||S.animCfg.mode!=='manual')return false;
  if(manualAnimEndAt===Infinity)return true;
  if(Date.now()<manualAnimEndAt)return true;
  /* Tempo manual acabou: volta automaticamente para o modo automático */
  S.animCfg.mode='auto';
  manualAnimEndAt=0;
  save();
  return false;
}

function resolveAmbientState(){
  if(speaking)return curState;
  if(isManualAnimActive())return S.animCfg.manualAnim||curState;
  const now=new Date();
  const holiday=getSpecialDateMood(now);
  if(holiday)return holiday.state;
  if(ambientWeatherState==='hot')return 'hot';
  if(ambientWeatherState==='cold')return 'cold';
  return getBioClockState(now,false);
}

function applyAmbientState(){
  if(speaking||isManualAnimActive())return;
  const next=resolveAmbientState();
  if(next&&next!==curState)setState(next);
}

function startAmbientEngine(){
  syncCaruaruWeather(false).then(()=>applyAmbientState());
  applyAmbientState();
  clearInterval(ambientTimer);
  ambientTimer=setInterval(()=>{
    syncCaruaruWeather(false);
    applyAmbientState();
  },60*1000);
}

/* ===================== ASSISTENTE & VOZ ===================== */
const STOPW=new Set(['para','como','mais','muito','isso','essa','esse','este','esta','sobre','entre','onde','quando','porque','quais','qual','seus','suas','minha','meus','minhas','nosso','nossa','voce','voces','eles','elas','tudo','todos','todas','nada','ainda','sempre','nunca','depois','antes','agora','hoje','ontem','amanha','fazer','feito','estar','estao','estava','tenho','temos','tinha','pode','podem','quero','preciso','seria','forma','coisa','coisas','parte','tempo','pelo','pela','pelos','pelas','numa','numas','comigo','contigo','aqui','ento','entao','assim','mesmo','mesma','outro','outra','outros','outras','cada','apenas']);
function keywords(t){
  const words=norm(t).replace(/[^a-z0-9\s]/g,' ').split(/\s+/).filter(w=>w.length>=5&&!STOPW.has(w));
  return Array.from(new Set(words));
}
function parseMoney(s){
  const m=String(s||'').match(/(\d+(?:\.\d{3})*|\d+)(?:[,.](\d{1,2}))?/);
  if(!m)return null;
  const intp=m[1].replace(/\./g,''),decp=m[2]||'00';
  const v=parseFloat(intp+'.'+decp);
  return isNaN(v)?null:{v:v,raw:m[0]};
}
function daysTo(dateStr){
  const p=String(dateStr||'').slice(0,10).split('-').map(Number);
  if(p.length<3||!p[0])return 0;
  const now=new Date();
  const todayMidnight=new Date(now.getFullYear(),now.getMonth(),now.getDate()).getTime();
  const targetMidnight=new Date(p[0],p[1]-1,p[2]).getTime();
  return Math.max(0,Math.round((targetMidnight-todayMidnight)/86400000));
}
function nextEventOccurrence(ev,refDate){
  const ref=refDate||new Date();
  const refStr=todayStr(ref);
  if(!ev||!ev.date)return null;
  if(!ev.recur||ev.recur==='none'){
    return ev.date>=refStr?ev.date:null;
  }
  if(ev.date>=refStr)return ev.date;
  const start=new Date(ev.date+'T12:00:00');
  if(isNaN(start.getTime()))return null;
  if(ev.recur==='daily')return refStr;
  if(ev.recur==='weekly'){
    const cur=new Date(ref.getFullYear(),ref.getMonth(),ref.getDate(),12,0,0);
    const diff=(start.getDay()-cur.getDay()+7)%7;
    cur.setDate(cur.getDate()+diff);
    return todayStr(cur);
  }
  if(ev.recur==='monthly'){
    const targetDay=start.getDate();
    for(let add=0;add<=12;add++){
      const cand=new Date(ref.getFullYear(),ref.getMonth()+add,targetDay,12,0,0);
      if(cand.getFullYear()>2027)break;
      if(cand.getDate()===targetDay){
        const cs=todayStr(cand);
        if(cs>=refStr&&cs>=ev.date)return cs;
      }
    }
  }
  return null;
}
function addTx(type,amt,cat,desc,extra){
  const t=Object.assign({id:uid(),type:type,amt:Number(amt),cat:cat||'Outros',desc:desc||'',date:new Date().toISOString()},extra||{});
  S.tx.unshift(t);
  save();
  if(type==='in')setMood('celebrate',1600);
  else{
    curiousLook();
    const lim=(S.budgets||{})[t.cat];
    if(lim>0){
      const cm=todayStr().slice(0,7);
      const sp=S.tx.filter(x=>x.type==='out'&&x.cat===t.cat&&x.date.slice(0,7)===cm).reduce((a,x)=>a+x.amt,0);
      if(sp>=lim){setMood('doubt',2200);toast('Atenção: orçamento de '+t.cat+' ultrapassado!',3400)}
      else if(sp>=lim*0.8)toast('Alerta: '+Math.round(sp/lim*100)+'% do orçamento de '+t.cat,3000);
    }
  }
  return t;
}
function addMemory(f){
  const m={id:uid(),title:f.title,body:f.body||'',cat:f.cat||'Ideias',tags:f.tags||[],links:f.links||[],secret:!!f.secret,created:Date.now()};
  S.brain.unshift(m);
  save();
  return m;
}
let _perfWordT=null,_perfWordDecayT=null;
function pulsePerfBrain(strength){
  const scr=$('#perf-screen');
  if(!scr)return;
  const s=Math.max(0.15,Math.min(1,Number(strength)||0.75));
  scr.style.setProperty('--word-pulse',(1+s*0.14).toFixed(3));
  scr.style.setProperty('--word-glow',s.toFixed(2));
  clearTimeout(_perfWordDecayT);
  _perfWordDecayT=setTimeout(()=>{
    const sc=$('#perf-screen');
    if(sc){
      sc.style.setProperty('--word-pulse','1');
      sc.style.setProperty('--word-glow','0');
    }
  },140);
}
function setPerfVisualState(mode,statusTxt,replyTxt){
  const scr=$('#perf-screen');
  if(!scr)return;
  scr.classList.toggle('is-speaking',mode==='speaking');
  scr.classList.toggle('is-listening',mode==='listening');
  scr.classList.toggle('is-thinking',mode==='thinking');
  const stEl=$('#perf-status-text');
  if(stEl&&typeof statusTxt==='string')stEl.textContent=statusTxt;
  const rpEl=$('#perf-reply-preview');
  if(rpEl&&typeof replyTxt==='string')rpEl.textContent=replyTxt;
  if(mode!=='speaking'){
    clearInterval(_perfWordT);
    scr.style.setProperty('--word-pulse','1');
    scr.style.setProperty('--word-glow','0');
  }
}
function updatePerfLatency(ms){
  const v=Math.max(1,Math.round(Number(ms)||8))+'ms';
  const t1=$('#perf-lat-top'),t2=$('#perf-lat-card');
  if(t1)t1.textContent=v;
  if(t2)t2.textContent=v;
}
function syncPerfAvatar(){
  const av=$('#perf-avatar');
  if(!av)return;
  const p=S.profile||{};
  if(p.picture){
    av.innerHTML=`<img src="${esc(p.picture)}" alt="" referrerpolicy="no-referrer">`;
  }else{
    const ini=(p.name||activeName()||'N').trim().charAt(0).toUpperCase();
    av.textContent=ini;
  }
}
A.setPerformanceMode=function(on,silent){
  const next=!!on;
  S.perfMode=next;
  document.body.classList.toggle('perf-mode',next);
  const scr=$('#perf-screen');
  if(scr)scr.classList.toggle('hidden',!next);
  const topBtn=$('#perf-mode-btn');
  if(topBtn)topBtn.classList.toggle('active',next);
  if(next){
    closeDrawer();
    closeSheet();
    A.closeFwPanel();
    stopGraph();
    syncPerfAvatar();
    const inEl=$('#perf-in');
    if(inEl)inEl.placeholder='Digite uma mensagem ou fale com o '+activeName()+'...';
    setPerfVisualState(speaking?'speaking':'idle',speaking?'Falando...':'Pronto... Fale ou digite algo','');
  }else{
    setPerfVisualState('idle','Pronto... Fale ou digite algo','');
    if(curTab==='brain'&&brainMode==='graph'&&!isIdleMode&&!document.hidden)startGraph();
  }
  save();
  if(!silent)toast(next?'Modo Desempenho ativado':'Modo Normal ativado');
};
A.togglePerformanceMode=function(){
  A.setPerformanceMode(!S.perfMode);
};
A.perfSend=function(e){
  if(e)e.preventDefault();
  const inp=$('#perf-in');
  if(!inp)return false;
  const v=inp.value;
  inp.value='';
  ask(v);
  return false;
};

function stopSpeak(){
  speaking=false;
  clearInterval(_perfWordT);
  setPerfVisualState('idle','Pronto... Fale ou digite algo');
  try{if('speechSynthesis' in window)speechSynthesis.cancel()}catch(e){}
  setState(resolveAmbientState());
}
const VOICE_PRESETS=[
  {id:0,name:'Voz 1 · Natural',rate:1.12,pitch:1.00},
  {id:1,name:'Voz 2 · Jovem/Ágil',rate:1.26,pitch:1.15},
  {id:2,name:'Voz 3 · Calma',rate:0.94,pitch:0.96},
  {id:3,name:'Voz 4 · Grave',rate:1.06,pitch:0.78},
  {id:4,name:'Voz 5 · Expressiva',rate:1.18,pitch:1.24}
];
let _cachedPtVoices=[];
function scoreVoice(v){
  const nm=(v.name||'').toLowerCase(),lg=(v.lang||'').toLowerCase();
  let sc=0;
  if(lg==='pt-br'||lg==='pt_br')sc+=70;
  else if(lg.startsWith('pt'))sc+=25;
  else return -1;
  if(v.localService)sc+=40;
  if(/enhanced|premium|siri|natural|neural|google|luciana|felipe|francisca|antonio|thalita|camila|fernanda|vitoria|daniel/.test(nm))sc+=90;
  if(/compact|espeak|festival/.test(nm))sc-=30;
  return sc;
}
function refreshPtVoices(){
  if(!('speechSynthesis' in window))return [];
  const all=speechSynthesis.getVoices()||[];
  _cachedPtVoices=all.map(v=>({v,s:scoreVoice(v)})).filter(x=>x.s>=0).sort((a,b)=>b.s-a.s).map(x=>x.v);
  return _cachedPtVoices;
}
function getPtVoices(){
  return _cachedPtVoices.length?_cachedPtVoices:refreshPtVoices();
}
function warmVoices(){
  refreshPtVoices();
  if('speechSynthesis' in window){
    speechSynthesis.onvoiceschanged=()=>{
      refreshPtVoices();
      if(curTab==='settings')renderSettings();
    };
    setTimeout(()=>{if(!_cachedPtVoices.length){refreshPtVoices();if(curTab==='settings')renderSettings()}},300);
    setTimeout(()=>{if(!_cachedPtVoices.length){refreshPtVoices();if(curTab==='settings')renderSettings()}},1100);
  }
}
function pickVoiceForSlot(slot){
  const list=getPtVoices();
  const pr=VOICE_PRESETS[slot]||VOICE_PRESETS[0];
  const voice=list.length?list[slot%list.length]:null;
  return {voice,preset:pr};
}
A.setVoiceSlot=function(slot){
  S.voiceSlot=Number(slot)||0;
  save();
  if(curTab==='settings')renderSettings();
  A.testVoice();
};
A.testVoice=function(){
  if(S.muted)toast('Voz está silenciada — ative acima para ouvir');
  say('Olá! Eu sou '+activeName()+'.',true);
};
let _speakWatch=null;
function say(text,speakIt){
  const fwSay=$('#fwp-say');if(fwSay)fwSay.textContent=text;
  const rpEl=$('#perf-reply-preview');if(rpEl)rpEl.textContent=text;
  if(!S.muted&&speakIt!==false&&'speechSynthesis' in window){
    try{
      clearTimeout(_speakWatch);
      clearInterval(_perfWordT);
      const cleanSpeech=String(text||'').replace(/[*#`•_]+/g,' ').replace(/\s+/g,' ').trim();
      if(!cleanSpeech)return;
      const wasBusy=speechSynthesis.speaking||speechSynthesis.pending;
      if(wasBusy)speechSynthesis.cancel();
      const words=cleanSpeech.split(/\s+/).filter(Boolean);
      const finishSpeak=()=>{
        clearTimeout(_speakWatch);
        clearInterval(_perfWordT);
        speaking=false;
        setPerfVisualState('idle','Pronto... Fale ou digite algo');
        if(curState==='speaking')setState(resolveAmbientState());
      };
      const speakNow=()=>{
        const u=new SpeechSynthesisUtterance(cleanSpeech);
        const {voice,preset}=pickVoiceForSlot(S.voiceSlot||0);
        if(voice)u.voice=voice;
        u.lang=(voice&&voice.lang)||'pt-BR';
        const mascotOffset=S.profile.mascot==='bibi'?0.05:0;
        u.pitch=Math.max(0.7,Math.min(1.4,preset.pitch+mascotOffset));
        u.rate=preset.rate;
        speaking=true;
        setState('speaking');
        setPerfVisualState('speaking','Falando...',text);
        let gotBoundary=false;
        let wordIdx=0;
        const stepMs=Math.max(150,Math.round(310/(preset.rate||1)));
        const startFallbackPulse=()=>{
          clearInterval(_perfWordT);
          _perfWordT=setInterval(()=>{
            if(!speaking){clearInterval(_perfWordT);return}
            if(gotBoundary)return;
            const w=words[wordIdx%Math.max(1,words.length)]||'';
            wordIdx++;
            const amp=Math.min(1,0.45+(w.length/11)*0.55);
            pulsePerfBrain(amp);
          },stepMs);
        };
        u.onstart=()=>{
          pulsePerfBrain(0.85);
          startFallbackPulse();
        };
        u.onboundary=(ev)=>{
          if(!ev||ev.name==='word'||typeof ev.charIndex==='number'){
            gotBoundary=true;
            const slice=cleanSpeech.slice(ev.charIndex||0).split(/\s+/)[0]||'';
            const amp=Math.min(1,0.5+(slice.length/10)*0.5);
            pulsePerfBrain(amp);
          }
        };
        u.onend=finishSpeak;
        u.onerror=finishSpeak;
        _speakWatch=setTimeout(finishSpeak,Math.max(3200,cleanSpeech.length*95));
        speechSynthesis.speak(u);
      };
      if(wasBusy)setTimeout(speakNow,45);else speakNow();
    }catch(e){speaking=false;setPerfVisualState('idle','Pronto... Fale ou digite algo');setMood('speaking',1800)}
  }else{
    setPerfVisualState('idle','Pronto... Fale ou digite algo',text);
  }
}
function listen(){
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!SR){toast('Reconhecimento de voz não suportado neste navegador');return}
  const btns=$$('.js-mic');
  btns.forEach(b=>b.classList.add('rec'));
  setState('listening');
  setPerfVisualState('listening','Ouvindo... Fale ou digite algo');
  const rec=new SR();
  rec.lang='pt-BR';
  rec.interimResults=false;
  rec.onresult=e=>{
    const txt=e.results[0][0].transcript;
    btns.forEach(b=>b.classList.remove('rec'));
    setState(resolveAmbientState());
    setPerfVisualState('thinking','Processando...');
    ask(txt);
  };
  rec.onerror=()=>{btns.forEach(b=>b.classList.remove('rec'));setPerfVisualState('idle','Pronto... Fale ou digite algo');setState(resolveAmbientState());toast('Não consegui ouvir. Tente novamente.')};
  rec.onend=()=>{btns.forEach(b=>b.classList.remove('rec'));if(curState==='listening'){setPerfVisualState('idle','Pronto... Fale ou digite algo');setState(resolveAmbientState())}};
  try{rec.start()}catch(e){btns.forEach(b=>b.classList.remove('rec'));setPerfVisualState('idle','Pronto... Fale ou digite algo');setState(resolveAmbientState())}
}
function pushChat(role,text){
  S.chat.push({role:role,text:text,t:Date.now()});
  if(S.chat.length>80)S.chat=S.chat.slice(-80);
  save();
  if(curTab==='chat'){
    const box=$('#msgs');
    if(box){
      const d=document.createElement('div');
      d.className='msg '+role;d.textContent=text;
      box.appendChild(d);
      box.scrollTop=box.scrollHeight;
    }
  }
}
function guessCat(t){
  const n=norm(t);
  if(/mercado|almoco|jantar|lanche|pizza|cafe|comida|restaurante/.test(n))return 'Alimentação';
  if(/uber|99|gasolina|onibus|metro|passagem|transporte/.test(n))return 'Transporte';
  if(/venda|cliente|pedido|loja/.test(n))return 'Vendas';
  if(/pix/.test(n))return 'Pix';
  if(/salario|pagamento/.test(n))return 'Salário';
  if(/luz|agua|internet|aluguel|conta|boleto/.test(n))return 'Contas Fixas';
  if(/cinema|jogo|lazer|viagem|show/.test(n))return 'Lazer';
  if(/meta|cofrinho|invest/.test(n))return 'Investimento';
  return 'Outros';
}
function buildBriefing(){
  const inn=S.tx.filter(t=>t.type==='in').reduce((a,t)=>a+t.amt,0);
  const out=S.tx.filter(t=>t.type==='out').reduce((a,t)=>a+t.amt,0);
  const pendRem=S.reminders.filter(r=>!r.done).length;
  const t=todayStr();
  const habDone=S.habits.filter(h=>h.days.indexOf(t)>=0).length;
  const nextEv=S.events.map(e=>({e,nextDate:nextEventOccurrence(e)})).filter(x=>x.nextDate).sort((a,b)=>(a.nextDate+(a.e.time||'')).localeCompare(b.nextDate+(b.e.time||'')))[0];
  return `Resumo do dia:\n• Saldo atual: ${brl(inn-out,true)}\n• Lembretes pendentes: ${pendRem}\n• Hábitos hoje: ${habDone}/${S.habits.length}\n• Próximo evento: ${nextEv?(nextEv.e.title+' em '+fmtDate(nextEv.nextDate)):'nenhum agendado'}.`;
}
function buildAIContext(userQuery){
  const t=todayStr(),cm=t.slice(0,7);
  const inn=S.tx.filter(x=>x.type==='in').reduce((a,x)=>a+x.amt,0);
  const out=S.tx.filter(x=>x.type==='out').reduce((a,x)=>a+x.amt,0);
  const catOut={};
  S.tx.filter(x=>x.type==='out'&&x.date.slice(0,7)===cm).forEach(x=>{catOut[x.cat]=(catOut[x.cat]||0)+x.amt});
  const fixTot=S.fixed.reduce((a,f)=>a+f.amt,0);
  const goalsTxt=S.goals.map(g=>`${g.name}: R$${g.saved.toFixed(2)}/R$${g.target.toFixed(2)}`).join('; ')||'nenhuma';
  const evsTxt=S.events.map(e=>Object.assign({},e,{nextDate:nextEventOccurrence(e)})).filter(e=>e.nextDate).sort((a,b)=>(a.nextDate+(a.time||'')).localeCompare(b.nextDate+(b.time||''))).slice(0,10).map(e=>`${fmtDate(e.nextDate)} ${e.time||''} - ${e.title} (${e.cat}${e.prio&&e.prio!=='normal'?', '+e.prio:''})`).join('; ')||'nenhum';
  const remTxt=S.reminders.filter(r=>!r.done).slice(0,10).map(r=>`${r.text} (${fmtDate(r.when)} ${r.when.slice(11,16)})`).join('; ')||'nenhum';
  const habTxt=S.habits.map(h=>`${h.name} (ofensiva ${streak(h)}d, hoje:${(h.days||[]).indexOf(t)>=0?'feito':'pendente'})`).join('; ')||'nenhum';

  const publicMems=S.brain.filter(m=>!m.secret);
  const coreMems=publicMems.filter(m=>m.pinned||String(m.id).startsWith('sys_mem_'));
  const nonCore=publicMems.filter(m=>!m.pinned&&!String(m.id).startsWith('sys_mem_'));
  const qKeys=userQuery?keywords(userQuery):[];
  const scored=nonCore.map((m,idx)=>{
    let sc=Math.max(0,12-idx);
    if(qKeys.length){
      const hay=norm(m.title+' '+m.body+' '+(m.tags||[]).join(' ')+' '+m.cat);
      qKeys.forEach(k=>{if(hay.includes(k))sc+=25});
    }
    return {m,sc};
  }).sort((a,b)=>b.sc-a.sc).slice(0,14).map(x=>x.m);

  const coreTxt=coreMems.map(m=>`### ${m.title}\n${m.body}`).join('\n\n');
  const userTxt=scored.map(m=>`[${m.cat}] ${m.title}: ${(m.body||'').slice(0,220)}`).join(' | ')||'nenhuma';

  return `Data de hoje: ${fmtDate(t)} (${WD[new Date().getDay()]}).
Finanças: Saldo R$${(inn-out).toFixed(2)} | Entradas R$${inn.toFixed(2)} | Saídas R$${out.toFixed(2)} | Contas fixas mensais R$${fixTot.toFixed(2)} | Gastos do mês por categoria: ${JSON.stringify(catOut)} | Metas: ${goalsTxt}.
Próximos eventos: ${evsTxt}.
Lembretes pendentes: ${remTxt}.
Hábitos: ${habTxt}.
Tarefas pendentes: ${(S.todos||[]).filter(x=>!x.done).map(x=>x.text).join('; ')||'nenhuma'}.
Orçamentos: ${JSON.stringify(S.budgets||{})}.

MEMÓRIAS E DIRETRIZES PERMANENTES DO USUÁRIO:
${coreTxt}

MEMÓRIAS RELEVANTES DO CÉREBRO:
${userTxt}`;
}
/* ===================== TOOLS & IA AVANÇADA (ULTRA-RÁPIDA & CONTROLE TOTAL) ===================== */
const AI_TOOLS=[
  {
    type:'function',
    function:{
      name:'navegar_aba',
      description:'Abre qualquer tela/aba do aplicativo NEXUS OS.',
      parameters:{
        type:'object',
        properties:{
          aba:{type:'string',enum:['chat','wallet','calendar','brain','focus','shortcuts','guide','settings'],description:'chat=Assistente, wallet=Carteira, calendar=Calendário, brain=Cérebro, focus=Foco, shortcuts=Atalhos, guide=Guia, settings=Configurações'}
        },
        required:['aba']
      }
    }
  },
  {
    type:'function',
    function:{
      name:'registrar_transacao',
      description:'Registra uma ou mais entradas (receita/venda/pix/salário) ou saídas (gasto/despesa) na Carteira.',
      parameters:{
        type:'object',
        properties:{
          tipo:{type:'string',enum:['in','out'],description:'in para entrada, out para saída'},
          valor:{type:'number',description:'Valor numérico em reais (ex: 45.5)'},
          categoria:{type:'string',enum:CATS},
          descricao:{type:'string',description:'Descrição curta do lançamento'},
          data:{type:'string',description:'Data opcional YYYY-MM-DD (padrão: hoje)'}
        },
        required:['tipo','valor','categoria','descricao']
      }
    }
  },
  {
    type:'function',
    function:{
      name:'gerenciar_financas_avancado',
      description:'Gerencia metas/cofrinhos (criar, depositar, resgatar, excluir), contas fixas/assinaturas (criar, pagar, excluir), orçamentos mensais por categoria ou excluir último lançamento.',
      parameters:{
        type:'object',
        properties:{
          acao:{type:'string',enum:['criar_meta','depositar_meta','resgatar_meta','excluir_meta','criar_conta_fixa','pagar_conta_fixa','excluir_conta_fixa','definir_orcamento','remover_orcamento','desfazer_ultimo_lancamento']},
          nome:{type:'string',description:'Nome da meta, conta fixa ou categoria de orçamento'},
          valor:{type:'number',description:'Valor em reais'},
          dia:{type:'number',description:'Dia do vencimento (1 a 31) para conta fixa'}
        },
        required:['acao']
      }
    }
  },
  {
    type:'function',
    function:{
      name:'calcular_preco_venda',
      description:'Calcula o preço ideal de venda, taxas, lucro líquido real e margem/markup de um produto, podendo testar um preço final ajustado manualmente e preencher a calculadora da Carteira.',
      parameters:{
        type:'object',
        properties:{
          custo:{type:'number',description:'Custo unitário do produto em reais'},
          custo_extra:{type:'number',description:'Custo extra opcional (embalagem/frete) em reais'},
          lucro_desejado_pct:{type:'number',description:'Percentual de lucro desejado sobre o custo (ex: 40)'},
          taxa_pct:{type:'number',description:'Taxa percentual do cartão ou marketplace (ex: 14)'},
          taxa_fixa:{type:'number',description:'Taxa fixa por pedido em reais (ex: 4)'},
          desconto_pct:{type:'number',description:'Desconto promocional em % (padrão 0)'},
          preco_manual:{type:'number',description:'Preço final ajustado manualmente em reais para simular lucro real'}
        },
        required:['custo']
      }
    }
  },
  {
    type:'function',
    function:{
      name:'gerenciar_calendario',
      description:'Cria, edita ou remove eventos no Calendário 2027, ou navega até uma data/mês.',
      parameters:{
        type:'object',
        properties:{
          acao:{type:'string',enum:['criar','editar','excluir','abrir_data']},
          titulo:{type:'string',description:'Título atual do evento (ou título a criar)'},
          novo_titulo:{type:'string',description:'Novo título ao editar um evento'},
          data:{type:'string',description:'Data YYYY-MM-DD (ano padrão 2027)'},
          hora:{type:'string',description:'Hora HH:MM (ex: 14:30)'},
          categoria:{type:'string',enum:['Pessoal','Trabalho','Reunião','Saúde','Financeiro','Outro']},
          prioridade:{type:'string',enum:['normal','importante','urgente']},
          repeticao:{type:'string',enum:['none','daily','weekly','monthly']}
        },
        required:['acao']
      }
    }
  },
  {
    type:'function',
    function:{
      name:'gerenciar_foco_habitos_tarefas',
      description:'Controla lembretes (criar, concluir, excluir), hábitos diários (criar, marcar hoje, excluir), lista de tarefas (adicionar, concluir, excluir, limpar) e timer Pomodoro/Cronômetro.',
      parameters:{
        type:'object',
        properties:{
          acao:{type:'string',enum:['criar_lembrete','concluir_lembrete','excluir_lembrete','criar_habito','marcar_habito_hoje','excluir_habito','adicionar_tarefa','concluir_tarefa','excluir_tarefa','limpar_tarefas_concluidas','iniciar_pomodoro','pausar_pomodoro','reiniciar_pomodoro','modo_descanso','modo_cronometro']},
          texto:{type:'string',description:'Texto do lembrete, nome do hábito ou descrição da tarefa'},
          quando:{type:'string',description:'Data e hora ISO local YYYY-MM-DDTHH:MM para lembrete'},
          repeticao:{type:'string',enum:['none','daily','weekly','monthly']}
        },
        required:['acao']
      }
    }
  },
  {
    type:'function',
    function:{
      name:'gerenciar_cerebro',
      description:'Salva, busca, conecta ou apaga memórias no Cérebro.',
      parameters:{
        type:'object',
        properties:{
          acao:{type:'string',enum:['salvar','buscar','apagar']},
          titulo:{type:'string'},
          conteudo:{type:'string'},
          categoria:{type:'string',enum:MEM_CATS},
          tags:{type:'array',items:{type:'string'}}
        },
        required:['acao']
      }
    }
  },
  {
    type:'function',
    function:{
      name:'gerenciar_atalhos',
      description:'Cria, abre ou remove atalhos de sites/aplicativos.',
      parameters:{
        type:'object',
        properties:{
          acao:{type:'string',enum:['abrir','criar','excluir']},
          nome:{type:'string'},
          url:{type:'string'},
          cor:{type:'string',description:'Cor hex opcional, ex: #00FF66'}
        },
        required:['acao','nome']
      }
    }
  },
  {
    type:'function',
    function:{
      name:'gerenciar_perfil_e_conta',
      description:'Altera o nome do usuário no perfil ou dispara sincronização de conta entre dispositivos.',
      parameters:{
        type:'object',
        properties:{
          acao:{type:'string',enum:['alterar_nome_usuario','sincronizar_conta','status_conta']},
          valor:{type:'string',description:'Novo nome do usuário'}
        },
        required:['acao']
      }
    }
  },
  {
    type:'function',
    function:{
      name:'gerenciar_notificacoes',
      description:'Ativa/testa notificações nativas no dispositivo ou verifica pendências de tarefas e hábitos hoje.',
      parameters:{
        type:'object',
        properties:{
          acao:{type:'string',enum:['ativar_notificacoes','testar_notificacao','verificar_pendencias_hoje']}
        },
        required:['acao']
      }
    }
  },
  {
    type:'function',
    function:{
      name:'controlar_sistema_e_aparencia',
      description:'Altera configurações do NEXUS OS: trocar mascote (nexus/bibi), renomear mascote, executar animação/gesto no mascote, mudar tema neon, ativar/silenciar voz, ocultar/mostrar valores financeiros, ativar modo celular inativo, bloquear app por PIN, sincronizar nuvem, exportar extrato CSV/cérebro ou limpar chat.',
      parameters:{
        type:'object',
        properties:{
          acao:{type:'string',enum:['trocar_mascote','definir_mascote_nexus','definir_mascote_bibi','renomear_mascote','animar_mascote','mudar_tema','voz_ligar','voz_silenciar','ocultar_valores','mostrar_valores','modo_inativo','modo_desempenho','modo_normal','bloquear_app','sincronizar_nuvem','exportar_csv','exportar_cerebro_md','exportar_cerebro_jsonl','limpar_chat']},
          valor:{type:'string',description:'Para mudar_tema: green, rose, blue, purple, amber. Para renomear_mascote: novo nome. Para animar_mascote: id da animação (ex: sweep, dance, flex, hi, bye, clap, celebrate, read_book, pray, salute, heart_hands, thumbs_up, idea, investigate).'}
        },
        required:['acao']
      }
    }
  }
];

function findBestMatch(list,keyFn,query){
  const q=norm(query||'').trim();
  if(!q)return null;
  return list.find(x=>norm(keyFn(x))===q)
    ||list.find(x=>norm(keyFn(x)).includes(q))
    ||list.find(x=>q.includes(norm(keyFn(x))));
}

function executeAITool(name,args){
  args=args||{};
  if(name==='navegar_aba'&&args.aba){
    const labels={chat:'Assistente',wallet:'Carteira',calendar:'Calendário 2027',brain:'Cérebro',focus:'Foco',shortcuts:'Atalhos',guide:'Guia',settings:'Configurações'};
    if(labels[args.aba]){go(args.aba);return `Aba ${labels[args.aba]} aberta.`}
  }
  if(name==='registrar_transacao'&&args.valor>0){
    const extra=args.data?{date:args.data.slice(0,10)+'T12:00:00.000Z'}:{};
    addTx(args.tipo==='in'?'in':'out',Number(args.valor),args.categoria||'Outros',args.descricao||'',extra);
    return `${args.tipo==='in'?'Entrada':'Saída'} registrada: ${args.tipo==='in'?'+':'-'}${brl(args.valor,true)} em ${args.categoria||'Outros'}${args.descricao?' ('+args.descricao+')':''}.`;
  }
  if(name==='gerenciar_financas_avancado'){
    const ac=args.acao,nm=(args.nome||'').trim(),vl=Number(args.valor)||0;
    if(ac==='criar_meta'&&nm&&vl>0){
      S.goals.push({id:uid(),name:nm,target:vl,saved:0});save();
      return `Meta "${nm}" criada com alvo de ${brl(vl,true)}.`;
    }
    if(ac==='depositar_meta'&&nm&&vl>0){
      const g=findBestMatch(S.goals,x=>x.name,nm);
      if(!g)return `Meta "${nm}" não encontrada.`;
      g.saved+=vl;addTx('out',vl,'Investimento','Meta: '+g.name,{goalId:g.id});
      if(g.saved>=g.target)setMood('clap',2600);
      return `Depositado ${brl(vl,true)} na meta "${g.name}" (${brl(g.saved,true)} / ${brl(g.target,true)}).`;
    }
    if(ac==='resgatar_meta'&&nm&&vl>0){
      const g=findBestMatch(S.goals,x=>x.name,nm);
      if(!g)return `Meta "${nm}" não encontrada.`;
      if(g.saved<=0)return `A meta "${g.name}" está zerada.`;
      const amt=Math.min(g.saved,vl);
      g.saved=Math.max(0,g.saved-amt);
      addTx('in',amt,'Investimento','Resgate meta: '+g.name,{goalId:g.id});
      return `Resgatado ${brl(amt,true)} da meta "${g.name}" (${brl(g.saved,true)} / ${brl(g.target,true)}).`;
    }
    if(ac==='excluir_meta'&&nm){
      const g=findBestMatch(S.goals,x=>x.name,nm);
      if(!g)return `Meta "${nm}" não encontrada.`;
      S.goals=S.goals.filter(x=>x.id!==g.id);save();
      return `Meta "${g.name}" removida.`;
    }
    if(ac==='criar_conta_fixa'&&nm&&vl>0){
      const d=Math.max(1,Math.min(31,Math.round(Number(args.dia)||10)));
      S.fixed.push({id:uid(),name:nm,amt:vl,day:d});save();
      return `Conta fixa "${nm}" (${brl(vl,true)}, dia ${d}) adicionada.`;
    }
    if(ac==='pagar_conta_fixa'&&nm){
      const f=findBestMatch(S.fixed,x=>x.name,nm);
      if(!f)return `Conta fixa "${nm}" não encontrada.`;
      addTx('out',f.amt,'Contas Fixas',f.name,{fixedId:f.id});
      return `Conta fixa "${f.name}" (${brl(f.amt,true)}) marcada como paga.`;
    }
    if(ac==='excluir_conta_fixa'&&nm){
      const f=findBestMatch(S.fixed,x=>x.name,nm);
      if(!f)return `Conta fixa "${nm}" não encontrada.`;
      S.fixed=S.fixed.filter(x=>x.id!==f.id);save();
      return `Conta fixa "${f.name}" removida.`;
    }
    if(ac==='definir_orcamento'&&nm&&vl>0){
      const cat=CATS.find(c=>norm(c)===norm(nm))||nm;
      if(!S.budgets)S.budgets={};
      S.budgets[cat]=vl;save();
      return `Orçamento mensal de ${cat} definido para ${brl(vl,true)}.`;
    }
    if(ac==='remover_orcamento'&&nm){
      const cat=Object.keys(S.budgets||{}).find(c=>norm(c).includes(norm(nm)));
      if(!cat)return `Orçamento "${nm}" não encontrado.`;
      delete S.budgets[cat];save();
      return `Orçamento de ${cat} removido.`;
    }
    if(ac==='desfazer_ultimo_lancamento'){
      const last=S.tx[0];
      if(!last)return 'Não há lançamentos para desfazer.';
      A.delTx(last.id);
      return `Último lançamento removido: ${last.desc||last.cat} (${brl(last.amt,true)}).`;
    }
  }
  if(name==='calcular_preco_venda'){
    const custo=Number(args.custo)||0;
    const extra=Number(args.custo_extra)||0;
    const mg=args.lucro_desejado_pct!=null?Number(args.lucro_desejado_pct):40;
    const fee=args.taxa_pct!=null?Number(args.taxa_pct):5;
    const fixedFee=Number(args.taxa_fixa)||0;
    const disc=Number(args.desconto_pct)||0;
    const manual=Number(args.preco_manual)||0;
    const baseCost=custo+extra;
    const factor=(1-disc/100)*(1-fee/100);
    if(!(baseCost>0)||factor<=0)return 'Parâmetros inválidos para cálculo de preço.';
    const suggested=(baseCost*(1+mg/100)+fixedFee)/factor;
    const sale=manual>0?manual:suggested;
    const afterDisc=sale*(1-disc/100);
    const feeAmt=afterDisc*(fee/100)+fixedFee;
    const netRec=afterDisc-feeAmt;
    const profit=netRec-baseCost;
    const marginPct=afterDisc>0?(profit/afterDisc*100):0;
    const markupPct=baseCost>0?(profit/baseCost*100):0;
    _calcState.cost=custo?String(custo).replace('.',','):'';
    _calcState.extra=extra?String(extra).replace('.',','):'';
    _calcState.margin=String(mg).replace('.',',');
    _calcState.fee=String(fee).replace('.',',');
    _calcState.fixedFee=fixedFee?String(fixedFee).replace('.',','):'';
    _calcState.disc=String(disc).replace('.',',');
    _calcState.customPrice=manual>0?String(manual).replace('.',','):'';
    _calcState.finalPrice=afterDisc;
    _calcState.netRec=netRec;
    if(curTab==='wallet'){renderWallet()}
    return `Preço sugerido: ${brl(suggested,true)}${manual>0?' | Preço ajustado: '+brl(manual,true):''} | Líquido a receber: ${brl(netRec,true)} | Lucro líquido real: ${profit>=0?'+':''}${brl(profit,true)} (${marginPct.toFixed(1)}% margem, ${markupPct.toFixed(1)}% markup).`;
  }
  if(name==='gerenciar_calendario'){
    const ac=args.acao;
    if(ac==='criar'&&args.titulo&&args.data){
      const dt=args.data.slice(0,10);
      S.events.push({id:uid(),date:dt,time:args.hora||'09:00',title:args.titulo,cat:args.categoria||'Pessoal',prio:args.prioridade||'normal',recur:args.repeticao||'none'});
      save();calSel=dt;calM=Math.max(0,Math.min(11,parseInt(dt.slice(5,7),10)-1));
      return `Evento "${args.titulo}" agendado para ${fmtDate(dt)} às ${args.hora||'09:00'}.`;
    }
    if(ac==='editar'&&args.titulo){
      const ev=findBestMatch(S.events,x=>x.title,args.titulo);
      if(!ev)return `Evento "${args.titulo}" não encontrado.`;
      if(args.novo_titulo)ev.title=args.novo_titulo;
      if(args.data)ev.date=args.data.slice(0,10);
      if(args.hora)ev.time=args.hora;
      if(args.categoria)ev.cat=args.categoria;
      if(args.prioridade)ev.prio=args.prioridade;
      if(args.repeticao)ev.recur=args.repeticao;
      save();
      return `Evento "${ev.title}" atualizado para ${fmtDate(ev.date)} às ${ev.time}.`;
    }
    if(ac==='excluir'&&args.titulo){
      const ev=findBestMatch(S.events,x=>x.title,args.titulo);
      if(!ev)return `Evento "${args.titulo}" não encontrado.`;
      S.events=S.events.filter(x=>x.id!==ev.id);save();
      return `Evento "${ev.title}" (${fmtDate(ev.date)}) removido.`;
    }
    if(ac==='abrir_data'&&args.data){
      const dt=args.data.slice(0,10);
      calSel=dt;calM=Math.max(0,Math.min(11,parseInt(dt.slice(5,7),10)-1));
      go('calendar');
      return `Calendário aberto em ${fmtDate(dt)}.`;
    }
  }
  if(name==='gerenciar_foco_habitos_tarefas'){
    const ac=args.acao,tx=(args.texto||'').trim();
    if(ac==='criar_lembrete'&&tx&&args.quando){
      S.reminders.push({id:uid(),text:tx,when:args.quando.slice(0,16),recur:args.repeticao||'none',done:false});save();
      if('Notification' in window&&Notification.permission==='default')try{Notification.requestPermission()}catch(_){}
      return `Lembrete "${tx}" criado para ${fmtDate(args.quando)} às ${args.quando.slice(11,16)}.`;
    }
    if(ac==='concluir_lembrete'&&tx){
      const r=findBestMatch(S.reminders.filter(x=>!x.done),x=>x.text,tx);
      if(!r)return `Lembrete "${tx}" não encontrado.`;
      A.toggleRem(r.id);
      return `Lembrete "${r.text}" concluído.`;
    }
    if(ac==='excluir_lembrete'&&tx){
      const r=findBestMatch(S.reminders,x=>x.text,tx);
      if(!r)return `Lembrete "${tx}" não encontrado.`;
      S.reminders=S.reminders.filter(x=>x.id!==r.id);save();
      return `Lembrete "${r.text}" excluído.`;
    }
    if(ac==='criar_habito'&&tx){
      S.habits.push({id:uid(),name:tx,days:[]});save();
      return `Hábito "${tx}" criado.`;
    }
    if(ac==='marcar_habito_hoje'&&tx){
      const h=findBestMatch(S.habits,x=>x.name,tx);
      if(!h)return `Hábito "${tx}" não encontrado.`;
      const td=todayStr();
      if(h.days.indexOf(td)<0){h.days.push(td);save();setMood('celebrate',1600)}
      return `Hábito "${h.name}" marcado hoje! Ofensiva atual: ${streak(h)} dias.`;
    }
    if(ac==='excluir_habito'&&tx){
      const h=findBestMatch(S.habits,x=>x.name,tx);
      if(!h)return `Hábito "${tx}" não encontrado.`;
      S.habits=S.habits.filter(x=>x.id!==h.id);save();
      return `Hábito "${h.name}" excluído.`;
    }
    if(ac==='adicionar_tarefa'&&tx){
      if(!S.todos)S.todos=[];
      S.todos.unshift({id:uid(),text:tx,done:false});save();
      return `Tarefa "${tx}" adicionada.`;
    }
    if(ac==='concluir_tarefa'&&tx){
      const td=findBestMatch((S.todos||[]).filter(x=>!x.done),x=>x.text,tx);
      if(!td)return `Tarefa "${tx}" não encontrada.`;
      td.done=true;save();setMood('celebrate',1400);
      return `Tarefa "${td.text}" marcada como concluída.`;
    }
    if(ac==='excluir_tarefa'&&tx){
      const td=findBestMatch(S.todos||[],x=>x.text,tx);
      if(!td)return `Tarefa "${tx}" não encontrada.`;
      S.todos=S.todos.filter(x=>x.id!==td.id);save();
      return `Tarefa "${td.text}" removida.`;
    }
    if(ac==='limpar_tarefas_concluidas'){
      S.todos=(S.todos||[]).filter(x=>!x.done);save();
      return 'Tarefas concluídas removidas.';
    }
    if(ac==='iniciar_pomodoro'){if(P.mode!=='focus')A.pomoMode('focus');if(!P.run)pomoToggle();return 'Pomodoro de 25 minutos iniciado.'}
    if(ac==='pausar_pomodoro'){if(P.run)pomoToggle();return 'Timer pausado.'}
    if(ac==='reiniciar_pomodoro'){A.pomoReset();return 'Timer reiniciado.'}
    if(ac==='modo_descanso'){A.pomoMode('break');pomoToggle();return 'Descanso de 5 minutos iniciado.'}
    if(ac==='modo_cronometro'){A.pomoMode('stopwatch');pomoToggle();return 'Cronômetro iniciado.'}
  }
  if(name==='gerenciar_cerebro'){
    const ac=args.acao;
    if(ac==='salvar'&&args.titulo){
      addMemory({
        title:args.titulo,
        body:args.conteudo||'',
        cat:args.categoria||'Ideias',
        tags:Array.isArray(args.tags)&&args.tags.length?args.tags:keywords(args.titulo+' '+(args.conteudo||'')).slice(0,3)
      });
      setMood('celebrate',1500);
      return `Memória "${args.titulo}" salva no Cérebro (${args.categoria||'Ideias'}).`;
    }
    if(ac==='buscar'){
      const q=norm((args.titulo||'')+' '+(args.conteudo||'')).trim();
      const hits=S.brain.filter(m=>!m.secret&&norm(m.title+' '+m.body+' '+(m.tags||[]).join(' ')).includes(q)).slice(0,5);
      if(!hits.length)return 'Nenhuma memória encontrada com esse termo.';
      return 'Memórias encontradas:\n'+hits.map(m=>`• ${m.title} [${m.cat}]: ${m.body.slice(0,120)}`).join('\n');
    }
    if(ac==='apagar'&&args.titulo){
      const m=findBestMatch(S.brain.filter(x=>!x.secret),x=>x.title,args.titulo);
      if(!m)return `Memória "${args.titulo}" não encontrada.`;
      A.delMem(m.id);
      return `Memória "${m.title}" apagada do Cérebro.`;
    }
  }
  if(name==='gerenciar_atalhos'){
    const ac=args.acao,nm=(args.nome||'').trim();
    if(ac==='abrir'&&nm){
      const allSc=DEFAULT_SC.concat(S.shortcuts);
      const hit=findBestMatch(allSc,x=>x.name,nm);
      if(!hit)return `Atalho "${nm}" não encontrado.`;
      window.open(hit.url,'_blank','noopener');
      return `Abrindo ${hit.name}.`;
    }
    if(ac==='criar'&&nm&&args.url){
      let u=args.url.trim();if(!/^https?:\/\//i.test(u))u='https://'+u;
      S.shortcuts.push({id:uid(),name:nm,url:u,color:args.cor||'#00FF66',g:'globe'});save();
      return `Atalho "${nm}" adicionado.`;
    }
    if(ac==='excluir'&&nm){
      const hit=findBestMatch(S.shortcuts,x=>x.name,nm);
      if(!hit)return `Atalho personalizado "${nm}" não encontrado.`;
      S.shortcuts=S.shortcuts.filter(x=>x.id!==hit.id);save();
      return `Atalho "${hit.name}" removido.`;
    }
  }
  if(name==='controlar_sistema_e_aparencia'){
    const ac=args.acao,v=(args.valor||'').trim();
    if(ac==='trocar_mascote'){A.switchMascot();return `Mascote trocado para ${activeName()}.`}
    if(ac==='definir_mascote_nexus'){setMascot('nexus',true);return `Mascote definido para ${nameOf('nexus')}.`}
    if(ac==='definir_mascote_bibi'){setMascot('bibi',true);return `Mascote definido para ${nameOf('bibi')}.`}
    if(ac==='renomear_mascote'&&v){A.setName(S.profile.mascot,v);return `Mascote renomeado para ${v}.`}
    if(ac==='animar_mascote'&&v){
      const found=MASCOT_ANIMS.find(a=>a.id===v||norm(a.label).includes(norm(v)));
      if(!found)return `Animação "${v}" não encontrada.`;
      A.playAnim(found.id,4500);
      return `Executando animação "${found.label}" em ${activeName()}.`;
    }
    if(ac==='mudar_tema'){
      const map={verde:'green',green:'green',rosa:'rose',rose:'rose',azul:'blue',blue:'blue',roxo:'purple',purple:'purple',ambar:'amber',amber:'amber',amarelo:'amber'};
      const th=map[norm(v)]||'green';
      A.setTheme(th);return `Tema alterado para ${th}.`;
    }
    if(ac==='voz_ligar'){S.muted=false;save();render();return 'Voz ativada.'}
    if(ac==='voz_silenciar'){S.muted=true;stopSpeak();save();render();return 'Voz silenciada.'}
    if(ac==='ocultar_valores'){S.hide=true;save();render();return 'Valores financeiros ocultados.'}
    if(ac==='mostrar_valores'){S.hide=false;save();render();return 'Valores financeiros visíveis.'}
    if(ac==='modo_inativo'){setTimeout(enterIdleMode,350);return 'Ativando Modo Celular Inativo.'}
    if(ac==='modo_desempenho'){A.setPerformanceMode(true,true);return 'Modo Desempenho ativado com a mesma IA e voz.'}
    if(ac==='modo_normal'){A.setPerformanceMode(false,true);return 'Modo Normal ativado.'}
    if(ac==='bloquear_app'){if(!S.appPin)return 'Nenhum PIN configurado nas Configurações.';setTimeout(lockApp,350);return 'Bloqueando o aplicativo.'}
    if(ac==='sincronizar_nuvem'){A.syncNow();return 'Sincronização iniciada.'}
    if(ac==='exportar_csv'){A.exportCSV();return 'Extrato CSV exportado.'}
    if(ac==='exportar_cerebro_md'){A.exportBrain('md');return 'Cérebro exportado em Markdown.'}
    if(ac==='exportar_cerebro_jsonl'){A.exportBrain('jsonl');return 'Cérebro exportado em JSONL.'}
    if(ac==='limpar_chat'){S.chat=[];save();if(curTab==='chat')renderChat();return 'Histórico do chat limpo.'}
  }
  if(name==='gerenciar_perfil_e_conta'){
    const ac=args.acao,v=(args.valor||'').trim();
    if(ac==='alterar_nome_usuario'&&v){S.profile.name=v;save();renderDrawer();render();return `Nome do perfil atualizado para ${v}.`}
    if(ac==='sincronizar_conta'){A.syncNow();return cloudOn()?'Sincronização da conta entre dispositivos iniciada.':'Entre com e-mail e senha nas Configurações para sincronizar.'}
    if(ac==='status_conta'){return S.profile.email?`Conectado como ${S.profile.name} (${S.profile.email}) · nuvem ${cloudOn()?'ativa':'sem Supabase'}.`:'Perfil local (sem conta na nuvem conectada).'}
  }
  if(name==='gerenciar_notificacoes'){
    const ac=args.acao;
    if(ac==='ativar_notificacoes'){
      if('Notification' in window)Notification.requestPermission();
      return 'Solicitação de permissão de notificações nativas enviada ao dispositivo.';
    }
    if(ac==='testar_notificacao'){
      sendDeviceNotification(activeName()+' OS','Notificações nativas ativas neste dispositivo!','nexus-test');
      return 'Notificação de teste disparada no dispositivo.';
    }
    if(ac==='verificar_pendencias_hoje'){
      const td=todayStr();
      const pt=(S.todos||[]).filter(t=>!t.done).length;
      const ph=(S.habits||[]).filter(h=>(h.days||[]).indexOf(td)<0).length;
      return `Hoje você tem ${pt} tarefa(s) pendente(s) e ${ph} hábito(s) diário(s) pendente(s).`;
    }
  }
  return 'Comando processado.';
}

/* Cache de contexto leve + Histórico otimizado (6 mensagens) para latência mínima */
let _ctxCache={t:0,q:'',txt:''};
function getFastAIContext(q){
  const now=Date.now();
  if(now-_ctxCache.t<2500&&_ctxCache.q===q&&_ctxCache.txt)return _ctxCache.txt;
  _ctxCache={t:now,q:q||'',txt:buildAIContext(q)};
  return _ctxCache.txt;
}
function getRecentMessages(sys){
  const hist=S.chat.slice(-6,-1).map(m=>({
    role:m.role==='user'?'user':'assistant',
    content:m.text
  }));
  return [{role:'system',content:sys}].concat(hist);
}

function fetchWithTimeout(url,opts,ms){
  const ctrl=new AbortController();
  const id=setTimeout(()=>ctrl.abort(),ms||9000);
  return fetch(url,Object.assign({},opts,{signal:ctrl.signal})).finally(()=>clearTimeout(id));
}

function toGeminiSchema(schema){
  if(!schema||typeof schema!=='object')return schema;
  const out={};
  if(schema.type)out.type=String(schema.type).toUpperCase();
  if(schema.description)out.description=schema.description;
  if(schema.enum)out.enum=schema.enum;
  if(schema.required)out.required=schema.required;
  if(schema.properties){
    out.properties={};
    for(const k of Object.keys(schema.properties)){
      out.properties[k]=toGeminiSchema(schema.properties[k]);
    }
  }
  if(schema.items)out.items=toGeminiSchema(schema.items);
  return out;
}

async function askAI(prompt){
  const sys=`Você é ${activeName()}, a inteligência central do ${activeName()} OS (pt-BR). Hoje: ${fmtDate(todayStr())} (${nowLocalISO()}).
Siga rigorosamente as MEMÓRIAS E DIRETRIZES PERMANENTES DO USUÁRIO abaixo em todas as respostas.
Você controla 100% do aplicativo via ferramentas: navegar entre abas, finanças (lançamentos, metas, contas fixas, orçamentos, desfazimentos), calendário 2027, foco (pomodoro, cronômetro, hábitos, lembretes, tarefas), cérebro (salvar, buscar, apagar memórias), atalhos e sistema (trocar/renomear mascote, animar mascote, tema neon, voz, ocultar valores, modo inativo, PIN, sync, exportações).
Execute todas as ferramentas necessárias imediatamente sem pedir confirmação desnecessária. Se não houver ação no app, responda com profundidade técnica, clareza e objetividade conforme o perfil do usuário.

ESTADO ATUAL DO APP:
${getFastAIContext(prompt)}`;
  const msgs=getRecentMessages(sys).concat([{role:'user',content:prompt}]);

  /* 1. Groq (LPU ultra-rápida) com Function Calling + retorno de consulta */
  if(S.keys.groq){
    try{
      const r=await fetchWithTimeout('https://api.groq.com/openai/v1/chat/completions',{
        method:'POST',
        headers:{'Content-Type':'application/json','Authorization':'Bearer '+S.keys.groq},
        body:JSON.stringify({
          model:'llama-3.3-70b-versatile',
          messages:msgs,
          tools:AI_TOOLS,
          tool_choice:'auto',
          temperature:0.3,
          max_tokens:1400
        })
      },15000);
      if(r.ok){
        const d=await r.json();
        const choice=d.choices?.[0]?.message;
        if(choice?.tool_calls?.length){
          const results=[];
          const toolMsgs=[];
          for(const tc of choice.tool_calls){
            let parsed={};
            try{parsed=JSON.parse(tc.function.arguments||'{}')}catch(_){}
            const out=executeAITool(tc.function.name,parsed);
            results.push(out);
            toolMsgs.push({role:'tool',tool_call_id:tc.id,content:String(out)});
          }
          _ctxCache.t=0;
          if(curTab!=='chat')render();
          const r2=await fetchWithTimeout('https://api.groq.com/openai/v1/chat/completions',{
            method:'POST',
            headers:{'Content-Type':'application/json','Authorization':'Bearer '+S.keys.groq},
            body:JSON.stringify({
              model:'llama-3.3-70b-versatile',
              messages:msgs.concat([choice]).concat(toolMsgs),
              temperature:0.25,
              max_tokens:1400
            })
          },15000);
          if(r2.ok){
            const d2=await r2.json();
            const c2=d2.choices?.[0]?.message?.content;
            if(c2)return c2.trim();
          }
          if(choice.content)return choice.content.trim();
          return results.length===1?results[0]:('Feito!\n• '+results.join('\n• '));
        }
        if(choice?.content)return choice.content.trim();
      }
    }catch(e){}
  }

  /* 2. Google Gemini Flash com Function Calling em ciclo completo (functionResponse) */
  if(S.keys.gemini){
    const geminiModels=['gemini-2.5-flash','gemini-2.0-flash'];
    for(const gModel of geminiModels){
    try{
      const geminiUrl='https://generativelanguage.googleapis.com/v1beta/models/'+gModel+':generateContent?key='+encodeURIComponent(S.keys.gemini);
      const geminiTools=[{
        functionDeclarations:AI_TOOLS.map(t=>({
          name:t.function.name,
          description:t.function.description,
          parameters:toGeminiSchema(t.function.parameters)
        }))
      }];
      const prevMsgs=S.chat.slice(-7,-1).filter(m=>m&&m.text);
      const contents=prevMsgs.map(m=>({
        role:m.role==='user'?'user':'model',
        parts:[{text:m.text}]
      })).concat([{role:'user',parts:[{text:prompt}]}]);

      const r=await fetchWithTimeout(geminiUrl,{
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body:JSON.stringify({
          systemInstruction:{parts:[{text:sys}]},
          contents:contents,
          tools:geminiTools,
          generationConfig:{temperature:0.3,maxOutputTokens:1400}
        })
      },15000);
      if(r.ok){
        const d=await r.json();
        const modelContent=d.candidates?.[0]?.content;
        const parts=modelContent?.parts||[];
        const calls=parts.filter(p=>p.functionCall);
        if(calls.length){
          const results=[];
          const fnResponses=[];
          for(const c of calls){
            const out=executeAITool(c.functionCall.name,c.functionCall.args);
            results.push(out);
            fnResponses.push({functionResponse:{name:c.functionCall.name,response:{result:String(out)}}});
          }
          _ctxCache.t=0;
          if(curTab!=='chat')render();
          const r2=await fetchWithTimeout(geminiUrl,{
            method:'POST',
            headers:{'Content-Type':'application/json'},
            body:JSON.stringify({
              systemInstruction:{parts:[{text:sys}]},
              contents:contents.concat([modelContent,{role:'user',parts:fnResponses}]),
              generationConfig:{temperature:0.25,maxOutputTokens:1400}
            })
          },15000);
          if(r2.ok){
            const d2=await r2.json();
            const tx2=d2.candidates?.[0]?.content?.parts?.find(p=>p.text)?.text;
            if(tx2)return tx2.trim();
          }
          const txtPart=parts.find(p=>p.text)?.text;
          if(txtPart)return txtPart.trim();
          return results.length===1?results[0]:('Feito!\n• '+results.join('\n• '));
        }
        const tx=parts.find(p=>p.text)?.text;
        if(tx)return tx.trim();
      }
    }catch(e){}
    }
  }

  /* 3. Fallback Gratuito Sem Chave com instrução de ação estruturada */
  try{
    const freeSys=sys+`

Se não houver suporte nativo a tools neste endpoint e o usuário pedir uma ação no app, inclua no início da resposta uma linha no formato:
@@CMD:{"tool":"nome_da_tool","args":{...}}@@
seguida da resposta curta.`;
    const freeMsgs=[{role:'system',content:freeSys}].concat(msgs.slice(1));
    const r=await fetchWithTimeout('https://text.pollinations.ai/openai',{
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({model:'openai',messages:freeMsgs})
    },15000);
    if(r.ok){
      const d=await r.json();
      let tx=d.choices?.[0]?.message?.content||'';
      const cmdMatches=[...tx.matchAll(/@@CMD:(\{[\s\S]*?\})@@/g)];
      if(cmdMatches.length){
        const resList=[];
        for(const m of cmdMatches){
          try{
            const obj=JSON.parse(m[1]);
            if(obj.tool)resList.push(executeAITool(obj.tool,obj.args||{}));
          }catch(_){}
        }
        _ctxCache.t=0;
        if(curTab!=='chat')render();
        tx=tx.replace(/@@CMD:(\{[\s\S]*?\})@@/g,'').trim();
        return tx||(resList.length===1?resList[0]:('Feito!\n• '+resList.join('\n• ')));
      }
      if(tx)return tx.trim();
    }
  }catch(e){}

  return null;
}

/* Motor Local Instantâneo (<1ms) — Executa comandos comuns na hora sem esperar rede */
function tryInstantLocalCommand(text,n){
  if(/^(ajuda|comandos|o que voce faz|funcoes)/.test(n)){
    return `Controlo todo o app na hora! Exemplos:
• Navegar: "abre carteira", "ir para calendário", "abre cérebro"
• Finanças: "gastei 42 no mercado", "recebi 250 de pix", "criar meta Viagem 3000", "deposita 100 na meta Viagem", "desfazer último lançamento"
• Agenda & Foco: "iniciar pomodoro", "pausar timer", "modo descanso", "tarefa comprar café", "criar hábito ler 15 min"
• Mascote & Sistema: "trocar mascote", "varrer", "dançar", "bater palmas", "tema azul/rosa/roxo/verde/âmbar", "ocultar valores", "modo inativo", "sincronizar", "exportar csv"`;
  }
  /* Navegação instantânea */
  const navMap=[
    [/^(?:ir para|abre|abrir|mostrar|ver)\s+(?:a\s+|o\s+)?(?:aba\s+)?(carteira|financas|financeiro)$/, 'wallet'],
    [/^(?:ir para|abre|abrir|mostrar|ver)\s+(?:a\s+|o\s+)?(?:aba\s+)?(calendario|agenda)$/, 'calendar'],
    [/^(?:ir para|abre|abrir|mostrar|ver)\s+(?:a\s+|o\s+)?(?:aba\s+)?(cerebro|memorias|cofre)$/, 'brain'],
    [/^(?:ir para|abre|abrir|mostrar|ver)\s+(?:a\s+|o\s+)?(?:aba\s+)?(foco|pomodoro|habitos|lembretes|tarefas)$/, 'focus'],
    [/^(?:ir para|abre|abrir|mostrar|ver)\s+(?:a\s+|o\s+)?(?:aba\s+)?(atalhos|sites)$/, 'shortcuts'],
    [/^(?:ir para|abre|abrir|mostrar|ver)\s+(?:a\s+|o\s+)?(?:aba\s+)?(guia|ajuda)$/, 'guide'],
    [/^(?:ir para|abre|abrir|mostrar|ver)\s+(?:a\s+|o\s+)?(?:aba\s+)?(configuracoes|ajustes|config)$/, 'settings'],
    [/^(?:ir para|abre|abrir|mostrar|ver)\s+(?:a\s+|o\s+)?(?:aba\s+)?(chat|assistente|inicio|home)$/, 'chat']
  ];
  for(const [rx,tab] of navMap){
    if(rx.test(n))return executeAITool('navegar_aba',{aba:tab});
  }

  /* Consultas rápidas */
  if(/^(?:qual (?:e )?(?:o )?meu )?saldo\??$/.test(n)){
    const inn=S.tx.filter(t=>t.type==='in').reduce((a,t)=>a+t.amt,0);
    const out=S.tx.filter(t=>t.type==='out').reduce((a,t)=>a+t.amt,0);
    return `Saldo atual: ${brl(inn-out,true)} (Entradas: ${brl(inn,true)} · Saídas: ${brl(out,true)}).`;
  }
  if(/^(?:resumo|briefing)(?: do dia)?\??$/.test(n))return buildBriefing();
  if(/^(?:quais (?:sao )?(?:as )?minhas )?(?:metas|cofrinhos)\??$/.test(n)){
    if(!S.goals.length)return 'Você ainda não criou nenhuma meta na Carteira.';
    return 'Suas metas:\n'+S.goals.map(g=>`• ${g.name}: ${brl(g.saved,true)} / ${brl(g.target,true)} (${g.target>0?Math.round(g.saved/g.target*100):0}%)`).join('\n');
  }

  /* Finanças instantâneas */
  if(/^(?:desfazer|apagar|remover)\s+(?:o\s+)?ultimo\s+lancamento$/.test(n)){
    return executeAITool('gerenciar_financas_avancado',{acao:'desfazer_ultimo_lancamento'});
  }
  const singleIn=n.match(/^(?:adicione|adicionar|ganhei|recebi|entrou|venda|vendi)\s+(?:r\$\s*)?(\d+(?:[.,]\d{1,2})?)(?:\s+reais)?(?:\s+(?:de|em|no|na|do|da)\s+(.+))?$/);
  if(singleIn){
    const v=parseFloat(singleIn[1].replace(',','.'));
    const desc=(singleIn[2]||text).trim();
    if(v>0)return executeAITool('registrar_transacao',{tipo:'in',valor:v,categoria:guessCat(desc),descricao:desc});
  }
  const singleOut=n.match(/^(?:gastei|paguei|comprei|saida|despesa)\s+(?:r\$\s*)?(\d+(?:[.,]\d{1,2})?)(?:\s+reais)?(?:\s+(?:de|em|no|na|do|da|com)\s+(.+))?$/);
  if(singleOut){
    const v=parseFloat(singleOut[1].replace(',','.'));
    const desc=(singleOut[2]||text).trim();
    if(v>0)return executeAITool('registrar_transacao',{tipo:'out',valor:v,categoria:guessCat(desc),descricao:desc});
  }

  /* Foco & Timer instantâneos */
  if(/^(?:iniciar|comecar|rodar)\s+(?:o\s+)?(?:pomodoro|foco)$/.test(n))return executeAITool('gerenciar_foco_habitos_tarefas',{acao:'iniciar_pomodoro'});
  if(/^(?:pausar|parar)\s+(?:o\s+)?(?:pomodoro|foco|timer|cronometro)$/.test(n))return executeAITool('gerenciar_foco_habitos_tarefas',{acao:'pausar_pomodoro'});
  if(/^(?:reiniciar|zerar)\s+(?:o\s+)?(?:pomodoro|foco|timer|cronometro)$/.test(n))return executeAITool('gerenciar_foco_habitos_tarefas',{acao:'reiniciar_pomodoro'});
  if(/^(?:iniciar\s+)?(?:modo\s+)?descanso$/.test(n))return executeAITool('gerenciar_foco_habitos_tarefas',{acao:'modo_descanso'});
  if(/^(?:iniciar\s+)?cronometro$/.test(n))return executeAITool('gerenciar_foco_habitos_tarefas',{acao:'modo_cronometro'});

  /* Tarefas / Hábitos / Memórias diretas */
  const tdM=text.match(/^(?:nova\s+tarefa|tarefa|comprar|anotar\s+tarefa)[:\s]+(.+)/i);
  if(tdM)return executeAITool('gerenciar_foco_habitos_tarefas',{acao:'adicionar_tarefa',texto:tdM[1].trim()});

  const hbM=text.match(/^(?:novo\s+habito|criar\s+habito)[:\s]+(.+)/i);
  if(hbM)return executeAITool('gerenciar_foco_habitos_tarefas',{acao:'criar_habito',texto:hbM[1].trim()});

  const memM=text.match(/^(?:memorize|memorizar|anote|anota|salvar\s+memoria)(?:\s+que)?[:\s]+(.+)/i);
  if(memM){
    const body=memM[1].trim();
    return executeAITool('gerenciar_cerebro',{acao:'salvar',titulo:body.slice(0,44),conteudo:body,categoria:'Ideias'});
  }

  /* Sistema & Aparência instantâneos */
  if(/^(?:trocar|mudar|alternar)\s+(?:o\s+)?mascote$/.test(n))return executeAITool('controlar_sistema_e_aparencia',{acao:'trocar_mascote'});
  if(/^(?:ativar|colocar|chamar)\s+(?:a\s+)?bibi$/.test(n))return executeAITool('controlar_sistema_e_aparencia',{acao:'definir_mascote_bibi'});
  if(/^(?:ativar|colocar|chamar)\s+(?:o\s+)?nexus$/.test(n))return executeAITool('controlar_sistema_e_aparencia',{acao:'definir_mascote_nexus'});
  const thM=n.match(/^(?:mudar\s+|colocar\s+|ativar\s+)?tema\s+(verde|rosa|azul|roxo|ambar|amarelo)$/);
  if(thM)return executeAITool('controlar_sistema_e_aparencia',{acao:'mudar_tema',valor:thM[1]});
  if(/^(?:silenciar|mutar|desligar\s+voz)$/.test(n))return executeAITool('controlar_sistema_e_aparencia',{acao:'voz_silenciar'});
  if(/^(?:ativar\s+voz|ligar\s+voz|falar)$/.test(n))return executeAITool('controlar_sistema_e_aparencia',{acao:'voz_ligar'});
  if(/^(?:ocultar|esconder)\s+(?:os\s+)?valores$/.test(n))return executeAITool('controlar_sistema_e_aparencia',{acao:'ocultar_valores'});
  if(/^(?:mostrar|exibir)\s+(?:os\s+)?valores$/.test(n))return executeAITool('controlar_sistema_e_aparencia',{acao:'mostrar_valores'});
  if(/^(?:modo\s+)?(?:celular\s+)?inativo$/.test(n))return executeAITool('controlar_sistema_e_aparencia',{acao:'modo_inativo'});
  if(/^(?:ativar\s+|ligar\s+|ir\s+para\s+|abrir\s+)?modo\s+desempenho$/.test(n))return executeAITool('controlar_sistema_e_aparencia',{acao:'modo_desempenho'});
  if(/^(?:ativar\s+|ligar\s+|voltar\s+(?:para\s+)?(?:o\s+)?|abrir\s+)?modo\s+normal$/.test(n))return executeAITool('controlar_sistema_e_aparencia',{acao:'modo_normal'});
  if(/^bloquear(?:\s+app)?$/.test(n))return executeAITool('controlar_sistema_e_aparencia',{acao:'bloquear_app'});
  if(/^sincronizar(?:\s+nuvem|\s+agora)?$/.test(n))return executeAITool('controlar_sistema_e_aparencia',{acao:'sincronizar_nuvem'});
  if(/^exportar\s+csv$/.test(n))return executeAITool('controlar_sistema_e_aparencia',{acao:'exportar_csv'});
  if(/^limpar\s+chat$/.test(n))return executeAITool('controlar_sistema_e_aparencia',{acao:'limpar_chat'});

  /* Gestos e animações diretas do mascote (<1ms) */
  const cleanAnimCmd=n.replace(/^(?:animar|fazer|faca|faz|executar|modo)\s+/,'').trim();
  if(cleanAnimCmd.split(/\s+/).length<=3){
    const animHit=MASCOT_ANIMS.find(a=>norm(a.label)===cleanAnimCmd||(cleanAnimCmd.length>=4&&norm(a.label).includes(cleanAnimCmd)));
    if(animHit)return executeAITool('controlar_sistema_e_aparencia',{acao:'animar_mascote',valor:animHit.id});
  }

  /* Abrir atalho direto */
  if(/^(?:abrir|abre)\s+/.test(n)){
    const target=n.replace(/^(?:abrir|abre)\s+/,'').trim();
    const allSc=DEFAULT_SC.concat(S.shortcuts);
    const hit=findBestMatch(allSc,x=>x.name,target);
    if(hit)return executeAITool('gerenciar_atalhos',{acao:'abrir',nome:hit.name});
  }

  /* Calculadora matemática instantânea */
function safeCalc(src){
  const s=String(src).replace(/\s+/g,'');let i=0;
  function num(){
    const m=/^\d+(?:\.\d+)?|^\.\d+/.exec(s.slice(i));
    if(!m)throw new Error('num');i+=m[0].length;return parseFloat(m[0]);
  }
  function atom(){
    if(s[i]==='('){i++;const v=add();if(s[i]!==')')throw new Error('par');i++;return v}
    if(s[i]==='-'){i++;return -atom()}
    if(s[i]==='+'){i++;return atom()}
    return num();
  }
  function mul(){
    let v=atom();
    while(s[i]==='*'||s[i]==='/'){const o=s[i++];const r=atom();v=o==='*'?v*r:v/r}
    return v;
  }
  function add(){
    let v=mul();
    while(s[i]==='+'||s[i]==='-'){const o=s[i++];const r=mul();v=o==='+'?v+r:v-r}
    return v;
  }
  const out=add();
  if(i!==s.length)throw new Error('end');
  return out;
}
  const mathM=n.replace(/,/g,'.').match(/^(?:quanto\s+(?:e|da|fica)\s+|calcule\s+)?([0-9.\s+\-*/()%]+)\??$/);
  if(mathM&&/[+\-*/]/.test(mathM[1])&&/\d/.test(mathM[1])){
    try{
      const expr=mathM[1].replace(/(\d+(?:\.\d+)?)%/g,'($1/100)');
      if(/^[0-9.\s+\-*/()]+$/.test(expr)){
        const valRes=safeCalc(expr);
        if(typeof valRes==='number'&&isFinite(valRes))return 'Resultado: '+Number(valRes.toFixed(4)).toLocaleString('pt-BR');
      }
    }catch(_){}
  }

  return null;
}

async function ask(raw){
  const text=String(raw||'').trim();
  if(!text)return;
  const t0=performance.now();
  pushChat('user',text);
  setState('thinking');
  setPerfVisualState('thinking','Processando...');
  const n=norm(text);

  /* 1. Execução instantânea local (<1ms, zero latência de rede) */
  let reply=tryInstantLocalCommand(text,n);
  if(reply&&curTab!=='chat')render();

  /* 2. Linguagem natural complexa ou múltiplos comandos -> IA com Tools */
  if(!reply){
    reply=await askAI(text);
  }
  updatePerfLatency(Math.max(4,performance.now()-t0));

  /* 3. Fallback offline se estiver sem internet */
  if(!reply){
    if(/(adicione|ganhei|recebi|venda|vendi)/.test(n)&&parseMoney(text)){
      const m=parseMoney(text),cat=guessCat(text);
      addTx('in',m.v,cat,text);
      reply=`Entrada registrada (offline): +${brl(m.v,true)} em ${cat}.`;
    }else if(/(gastei|paguei|comprei|despesa)/.test(n)&&parseMoney(text)){
      const m=parseMoney(text),cat=guessCat(text);
      addTx('out',m.v,cat,text);
      reply=`Saída registrada (offline): -${brl(m.v,true)} em ${cat}.`;
    }else{
      reply='Sem conexão com a IA no momento. Use comandos diretos como "gastei 20 no lanche", "abre carteira", "iniciar pomodoro", "tarefa comprar pão" ou "ajuda".';
    }
  }

  pushChat('bot',reply);

  let ctxMood=null;
  if(/^(oi|ola|bom dia|boa tarde|boa noite|e ai)\b/.test(n))ctxMood='hi';
  else if(/\b(tchau|ate mais|ate logo|falou|adeus)\b/.test(n))ctxMood='bye';
  else if(/\b(parabens|obrigado|obrigada|valeu|massa|top)\b/.test(n))ctxMood='clap';
  else if(/\b(triste|chorar|choro|ruim|perdi)\b/.test(n))ctxMood='cry';
  else if(/\b(raiva|bravo|odio|irritado)\b/.test(n))ctxMood='angry';
  else if(/\b(dormir|sono|soneca)\b/.test(n))ctxMood='sleeping';
  else if(/\?|\b(duvida|como|por que|porque)\b/.test(n))ctxMood='doubt';

  say(reply,true);
  if(ctxMood&&!speaking){
    if(ctxMood==='sleeping')A.playAnim('sleeping');
    else setMood(ctxMood,2400);
  }
}
function openMsgGen(){
  sheet(`<h3>Gerador de mensagens</h3>
  <label class="lb">Assunto ou contexto</label><input id="mg-ctx" class="in" placeholder="Ex.: Confirmar entrega com cliente João">
  <label class="lb" style="margin-top:8px">Tom</label><select id="mg-tone" class="in"><option>WhatsApp amigável</option><option>Profissional</option><option>Cobrança educada</option></select>
  <button class="btn primary full" style="margin-top:12px" onclick="A.genMsg()">Gerar mensagem</button>
  <textarea id="mg-out" class="in" style="margin-top:12px" placeholder="A mensagem pronta aparecerá aqui..."></textarea>
  <button class="btn full" style="margin-top:8px" onclick="copyText(val('mg-out'))">${ic('copy',16)} Copiar</button>`);
}
A.genMsg=async function(){
  const ctx=val('mg-ctx').trim(),tone=val('mg-tone');
  if(!ctx){toast('Informe o assunto');return}
  const out=$('#mg-out');
  out.value='Gerando...';
  const ai=await askAI(`Escreva uma mensagem curta em português (${tone}) sobre: ${ctx}. Entregue apenas o texto pronto para copiar.`);
  if(ai){out.value=ai;return}
  if(tone==='Cobrança educada')out.value=`Olá! Tudo bem? Passando para lembrar gentilmente sobre: ${ctx}. Qualquer dúvida, estou à disposição.`;
  else if(tone==='Profissional')out.value=`Prezado(a), gostaria de alinhar o seguinte ponto: ${ctx}. Aguardo seu retorno.`;
  else out.value=`Oi! Tudo certo? Passando só para combinar: ${ctx}. Me avisa assim que puder!`;
};

/* ===================== SINCRONIZAÇÃO (EVENTO + INTERVALO MÍNIMO 60s) ===================== */
const SQL_SETUP=`create table if not exists nexus_sync (
  ckey text primary key,
  payload jsonb not null,
  updated_at timestamptz default now()
);
alter table nexus_sync enable row level security;
create policy "nexus_rw" on nexus_sync for all using (true) with check (true);`;

const SYNC_DIRTY_KEY='nexus_os_sync_dirty_v1';
let syncIv=null,pushT=null;
const SYNC_INTERVAL_MS=60000; /* Mínimo de 60 segundos para checagem em segundo plano */

function isSyncDirty(){try{return localStorage.getItem(SYNC_DIRTY_KEY)==='1'}catch(_){return false}}
function setSyncDirty(v){try{if(v)localStorage.setItem(SYNC_DIRTY_KEY,'1');else localStorage.removeItem(SYNC_DIRTY_KEY)}catch(_){}}
function cloudOn(){return !!(S.keys.sbUrl&&S.keys.sbKey&&S.profile.ckey)}
function schedulePush(){
  clearTimeout(pushT);
  if(!cloudOn())return;
  setSyncDirty(true);
  /* Prioriza sincronização imediata por evento ao alterar qualquer dado */
  pushT=setTimeout(()=>pushCloud(true),600);
}
async function pushCloud(silent){
  if(!cloudOn())return false;
  try{
    const clean=Object.assign({},S,{keys:{groq:'',gemini:'',sbUrl:S.keys.sbUrl,sbKey:S.keys.sbKey},chat:[]});
    const res=await fetchWithTimeout(S.keys.sbUrl.replace(/\/$/,'')+'/rest/v1/nexus_sync',{
      method:'POST',
      headers:{
        'Content-Type':'application/json',
        'apikey':S.keys.sbKey,
        'Authorization':'Bearer '+S.keys.sbKey,
        'Prefer':'resolution=merge-duplicates'
      },
      body:JSON.stringify({ckey:S.profile.ckey,payload:clean,updated_at:new Date().toISOString()})
    },10000);
    if(!res.ok)throw new Error('HTTP '+res.status);
    setSyncDirty(false);
    if(!silent)toast('Sincronizado com a nuvem');
    return true;
  }catch(e){
    setSyncDirty(true);
    if(!silent)toast('Falha ao enviar para nuvem');
    return false;
  }
}
async function pullCloud(silent){
  if(!cloudOn())return false;
  if(isSyncDirty()){
    const pushed=await pushCloud(true);
    if(!pushed)return false;
  }
  try{
    const url=S.keys.sbUrl.replace(/\/$/,'')+'/rest/v1/nexus_sync?ckey=eq.'+encodeURIComponent(S.profile.ckey)+'&select=payload';
    const res=await fetchWithTimeout(url,{
      headers:{'apikey':S.keys.sbKey,'Authorization':'Bearer '+S.keys.sbKey}
    },10000);
    if(!res.ok)throw new Error('HTTP '+res.status);
    const rows=await res.json();
    if(rows&&rows[0]&&rows[0].payload){
      const remote=rows[0].payload;
      if((remote.updated||0)>(S.updated||0)){
        const localKeys=S.keys,localChat=S.chat,localWidget=S.widget;
        S=Object.assign(DEF(),remote,{keys:localKeys,chat:localChat,widget:localWidget,brain:ensureDefaultMemories(remote.brain)});
        persist();
        applyTheme();applyNames();renderDrawer();
        if(!isIdleMode)render();
        else updateIdleDevicePing('Dados recebidos de outro aparelho');
        if(!silent)toast('Dados atualizados de outro aparelho');
        return true;
      }
    }
    return false;
  }catch(e){
    return false;
  }
}
function startSyncLoop(){
  clearInterval(syncIv);
  syncIv=setInterval(()=>{
    if(!cloudOn())return;
    /* No modo inativo ou aba oculta, checa somente no intervalo mínimo de 60s para não sobrecarregar CPU */
    pullCloud(true);
  },SYNC_INTERVAL_MS);
}
window.addEventListener('online',()=>{
  if(cloudOn()){
    if(isSyncDirty())pushCloud(true);
    else pullCloud(true);
  }
});
if(bc){
  bc.onmessage=e=>{
    if(e.data&&e.data.type==='state_updated'&&(e.data.updated||0)>(S.updated||0)){
      S=loadState();
      applyTheme();applyNames();renderDrawer();
      if(!isIdleMode)render();
      else updateIdleDevicePing('Outro dispositivo/aba sincronizou');
    }
  };
}
window.addEventListener('storage',e=>{
  if(e.key===KEY&&e.newValue){
    try{
      const r=JSON.parse(e.newValue);
      if((r.updated||0)>(S.updated||0)){
        S=loadState();
        applyTheme();applyNames();renderDrawer();
        if(!isIdleMode)render();
        else updateIdleDevicePing('Outro dispositivo/aba sincronizou');
      }
    }catch(_){}
  }
});

A.saveKeys=function(){
  const u=val('sb-url').trim(),k=val('sb-key').trim();
  const g=val('k-groq').trim(),gm=val('k-gemini').trim();
  if(u!==undefined&&document.getElementById('sb-url'))S.keys.sbUrl=u;
  if(k!==undefined&&document.getElementById('sb-key'))S.keys.sbKey=k;
  saveGlobalCloudCfg(S.keys.sbUrl,S.keys.sbKey);
  if(document.getElementById('k-groq'))S.keys.groq=g;
  if(document.getElementById('k-gemini'))S.keys.gemini=gm;
  save();
  toast('Configurações salvas');
  if(curTab==='settings')renderSettings();
};
A.testCloud=async function(){
  if(!S.keys.sbUrl||!S.keys.sbKey){toast('Informe URL e Anon Key');return}
  try{
    const res=await fetch(S.keys.sbUrl.replace(/\/$/,'')+'/rest/v1/nexus_sync?limit=1',{
      headers:{'apikey':S.keys.sbKey,'Authorization':'Bearer '+S.keys.sbKey}
    });
    toast(res.ok?'Conexão Supabase OK!':'Erro Supabase: HTTP '+res.status);
  }catch(e){toast('Não foi possível conectar ao Supabase')}
};
A.syncNow=async function(){
  if(!cloudOn()){toast('Entre em uma conta para sincronizar');return}
  await pullCloud(true);
  await pushCloud(false);
};
A.testKeys=async function(){
  toast('Testando chaves...');
  const res=await askAI('Responda apenas: OK');
  toast(res?'IA respondeu: '+res.slice(0,30):'Nenhuma chave respondeu');
};
A.openAccount=function(mode){
  sheet(`<h3>${mode==='create'?'Criar conta':'Entrar na conta'}</h3>
  ${mode==='create'?'<label class="lb">Seu nome</label><input id="ac-name" class="in" placeholder="Como quer ser chamado">':''}
  <label class="lb" style="margin-top:8px">E-mail</label><input id="ac-email" class="in" type="email" placeholder="email@exemplo.com">
  <label class="lb" style="margin-top:8px">Senha</label><input id="ac-pass" class="in" type="password" placeholder="Senha">
  <button class="btn primary full" style="margin-top:14px" onclick="A.submitAccount('${mode}')">${mode==='create'?'Criar e sincronizar':'Entrar e sincronizar'}</button>`);
};
A.submitAccount=async function(mode){
  const email=val('ac-email').trim().toLowerCase(),pass=val('ac-pass');
  const name=mode==='create'?(val('ac-name').trim()||'Usuário'):(S.profile.name||email.split('@')[0]);
  if(!email||!pass){toast('Preencha e-mail e senha');return}
  const gc=getGlobalCloudCfg();
  if(gc.sbUrl&&!S.keys.sbUrl)S.keys.sbUrl=gc.sbUrl;
  if(gc.sbKey&&!S.keys.sbKey)S.keys.sbKey=gc.sbKey;
  const hash=await sha256(email+'|'+pass);
  const ckey='nx_'+hash.slice(0,24);
  const prevProfile=Object.assign({},S.profile);
  S.profile.name=name;S.profile.email=email;S.profile.hash=hash;S.profile.ckey=ckey;
  if(cloudOn()){
    let lookupOk=false;
    try{
      const url=S.keys.sbUrl.replace(/\/$/,'')+'/rest/v1/nexus_sync?ckey=eq.'+encodeURIComponent(ckey)+'&select=payload';
      const res=await fetch(url,{headers:{'apikey':S.keys.sbKey,'Authorization':'Bearer '+S.keys.sbKey}});
      const rows=res.ok?await res.json():[];
      lookupOk=res.ok;
      if(mode!=='create'&&lookupOk&&!(rows&&rows[0]&&rows[0].payload)){
        S.profile=prevProfile;
        toast('Conta não encontrada. Verifique e-mail e senha ou crie uma conta.',4500);
        return;
      }
      if(rows&&rows[0]&&rows[0].payload){
        const remote=rows[0].payload;
        const localKeys=Object.assign({},S.keys);
        S=Object.assign(DEF(),remote,{
          keys:localKeys,
          profile:Object.assign({},remote.profile,{name:remote.profile?.name||name,email,hash,ckey}),
          brain:ensureDefaultMemories(remote.brain)
        });
        persistNow();applyTheme();applyNames();renderDrawer();closeSheet();render();
        toast('Conta sincronizada neste dispositivo!');
        return;
      }
    }catch(_){}
    if(mode!=='create'&&!lookupOk){
      S.profile=prevProfile;
      toast('Não foi possível verificar a conta agora. Tente novamente.',4500);
      return;
    }
  }
  save();closeSheet();renderDrawer();
  if(cloudOn()){await pushCloud(true)}
  render();toast(mode==='create'?'Conta criada e sincronizada!':'Conta conectada!');
};

/* ===================== LOGIN COM GOOGLE (CONTA PERSISTENTE) ===================== */
let _gisInitialized=false;
function isGoogleSignedIn(){
  return !!(S&&S.profile&&S.profile.email&&S.profile.ckey);
}
function showGoogleAuthGate(){
  const gate=document.getElementById('google-auth-screen');
  if(!gate)return;
  gate.classList.remove('hidden');
  renderMascots();
  initGoogleIdentityServices();
}
function hideGoogleAuthGate(){
  const gate=document.getElementById('google-auth-screen');
  if(gate)gate.classList.add('hidden');
}
function initGoogleIdentityServices(){
  const cid=(S.keys?.googleClientId||getGoogleClientId()||'').trim();
  const slot=document.getElementById('gauth-btn-slot');
  const cidBox=document.getElementById('gauth-cid-box');
  const cidIn=document.getElementById('gauth-cid-in');
  if(cidIn&&cid)cidIn.value=cid;
  if(cid&&window.google&&google.accounts&&google.accounts.id){
    try{
      if(!_gisInitialized){
        google.accounts.id.initialize({
          client_id:cid,
          callback:handleGoogleCredentialResponse,
          auto_select:true,
          cancel_on_tap_outside:false
        });
        _gisInitialized=true;
      }
      if(slot){
        slot.innerHTML='';
        google.accounts.id.renderButton(slot,{
          theme:'filled_black',
          size:'large',
          shape:'pill',
          text:'continue_with',
          width:280,
          logo_alignment:'left'
        });
      }
      if(cidBox)cidBox.classList.add('hidden');
      const fb=document.getElementById('gauth-quick-btn');
      if(fb)fb.style.display='none';
    }catch(_){}
  }else{
    if(slot)slot.innerHTML='';
    const fb=document.getElementById('gauth-quick-btn');
    if(fb)fb.style.display='flex';
    if(cid&&!(window.google&&google.accounts&&google.accounts.id)){
      clearTimeout(initGoogleIdentityServices._t);
      initGoogleIdentityServices._t=setTimeout(()=>{
        if(!isGoogleSignedIn())initGoogleIdentityServices();
      },450);
    }
  }
}
async function handleGoogleCredentialResponse(response){
  const payload=parseJwtPayload(response&&response.credential);
  if(!payload||!payload.email){
    toast('Não foi possível validar a conta Google');
    return;
  }
  await completeGoogleSignIn({
    email:payload.email,
    name:payload.name||payload.given_name||payload.email.split('@')[0],
    picture:payload.picture||'',
    sub:payload.sub||''
  });
}
async function completeGoogleSignIn(info){
  const email=String(info.email||'').trim().toLowerCase();
  if(!email){toast('Informe um e-mail Google válido');return}
  const name=(info.name||email.split('@')[0]).trim();
  const picture=(info.picture||'').trim();
  const sub=(info.sub||'').trim();
  const gc=getGlobalCloudCfg();
  if(gc.sbUrl&&!S.keys.sbUrl)S.keys.sbUrl=gc.sbUrl;
  if(gc.sbKey&&!S.keys.sbKey)S.keys.sbKey=gc.sbKey;
  const hash=await sha256('google|'+email);
  const ckey='nx_g_'+hash.slice(0,24);

  const localVault=loadAccountVault(email);
  if(localVault){
    const localKeys=Object.assign({},S.keys);
    S=Object.assign(DEF(),localVault,{
      keys:Object.assign(localKeys,localVault.keys||{}),
      profile:Object.assign({},localVault.profile,{
        name:localVault.profile?.name||name,
        email,
        picture:picture||localVault.profile?.picture||'',
        provider:'google',
        googleSub:sub||localVault.profile?.googleSub||'',
        hash,
        ckey
      }),
      brain:ensureDefaultMemories(localVault.brain)
    });
  }else{
    S.profile.name=name;
    S.profile.email=email;
    S.profile.picture=picture;
    S.profile.provider='google';
    S.profile.googleSub=sub;
    S.profile.hash=hash;
    S.profile.ckey=ckey;
  }

  if(cloudOn()){
    try{
      const url=S.keys.sbUrl.replace(/\/$/,'')+'/rest/v1/nexus_sync?ckey=eq.'+encodeURIComponent(ckey)+'&select=payload';
      const res=await fetchWithTimeout(url,{headers:{'apikey':S.keys.sbKey,'Authorization':'Bearer '+S.keys.sbKey}},8000);
      if(res.ok){
        const rows=await res.json();
        if(rows&&rows[0]&&rows[0].payload){
          const remote=rows[0].payload;
          if((remote.updated||0)>=(S.updated||0)){
            const localKeys=Object.assign({},S.keys);
            S=Object.assign(DEF(),remote,{
              keys:localKeys,
              profile:Object.assign({},remote.profile,{
                name:remote.profile?.name||name,
                email,
                picture:picture||remote.profile?.picture||'',
                provider:'google',
                googleSub:sub||remote.profile?.googleSub||'',
                hash,
                ckey
              }),
              brain:ensureDefaultMemories(remote.brain)
            });
          }
        }
      }
    }catch(_){}
  }

  persistNow();
  saveAccountVault(email,S);
  saveGoogleSessionMeta({signedIn:true,email,name:S.profile.name,picture:S.profile.picture,googleSub:sub,ckey,clientId:S.keys.googleClientId||getGoogleClientId()});
  if(cloudOn()){await pushCloud(true)}

  hideGoogleAuthGate();
  closeSheet();
  applyTheme();
  applyNames();
  renderDrawer();
  renderBnav();
  render();
  renderMascots(true);
  toast('Conectado com Google: '+S.profile.name);
}
A.saveGoogleClientId=function(inputId){
  const v=val(inputId||'gauth-cid-in').trim();
  S.keys.googleClientId=v;
  saveGoogleSessionMeta({clientId:v});
  _gisInitialized=false;
  save();
  initGoogleIdentityServices();
  if(curTab==='settings')renderSettings();
  toast(v?'Google Client ID salvo!':'Client ID removido');
};
A.loginWithGooglePrompt=function(){
  const cid=(S.keys?.googleClientId||getGoogleClientId()||'').trim();
  if(cid&&window.google&&google.accounts&&google.accounts.id){
    initGoogleIdentityServices();
    try{
      google.accounts.id.prompt(notification=>{
        if(notification.isNotDisplayed()||notification.isSkippedMoment()){
          A.openGoogleManualModal();
        }
      });
      return;
    }catch(_){}
  }
  const cidBox=document.getElementById('gauth-cid-box');
  if(cidBox&&cidBox.classList.contains('hidden')){
    cidBox.classList.remove('hidden');
  }
  A.openGoogleManualModal();
};
A.openGoogleManualModal=function(){
  const meta=getGoogleSessionMeta();
  sheet(`<h3>${ic('user',18)} Entrar com Conta Google</h3>
  <p class="muted" style="margin-top:0;font-size:13px">Sua conta Google fica salva neste aparelho e vinculada à nuvem para manter todas as suas configurações e dados.</p>
  <label class="lb">Seu e-mail Google</label>
  <input id="g-manual-email" class="in" type="email" placeholder="seunome@gmail.com" value="${esc(meta.email||'')}">
  <label class="lb" style="margin-top:10px">Seu nome</label>
  <input id="g-manual-name" class="in" placeholder="Como quer ser chamado" value="${esc(meta.name||'')}">
  <button class="btn primary full" style="margin-top:14px" onclick="A.submitGoogleManual()">Continuar com Google</button>`);
};
A.submitGoogleManual=async function(){
  const email=val('g-manual-email').trim().toLowerCase();
  const name=val('g-manual-name').trim()||(email?email.split('@')[0]:'');
  if(!email||!email.includes('@')){toast('Digite um e-mail Google válido');return}
  await completeGoogleSignIn({email,name,picture:'',sub:''});
};

A.logout=function(){
  if(S.profile&&S.profile.email){
    persistNow();
    saveAccountVault(S.profile.email,S);
  }
  if(window.google&&google.accounts&&google.accounts.id){
    try{google.accounts.id.disableAutoSelect()}catch(_){}
  }
  saveGoogleSessionMeta({signedIn:false});
  S.profile.name='';S.profile.email='';S.profile.picture='';S.profile.provider='';S.profile.googleSub='';S.profile.hash='';S.profile.ckey='';
  persistNow();renderDrawer();render();showGoogleAuthGate();toast('Conta Google desconectada');
};
A.genCode=function(){
  const clean=Object.assign({},S,{keys:{groq:'',gemini:'',sbUrl:S.keys.sbUrl,sbKey:S.keys.sbKey}});
  const code=btoa(unescape(encodeURIComponent(JSON.stringify(clean))));
  sheet(`<h3>Código de Sincronização</h3><p class="muted">Use este código ou arquivo .nexus para restaurar seus dados em outro aparelho.</p>
  <div class="code" id="sync-code-box">${esc(code)}</div>
  <div class="row wrap" style="margin-top:12px"><button class="btn primary grow" onclick="copyText($('#sync-code-box').textContent)">${ic('copy',16)} Copiar código</button><button class="btn grow" onclick="dl('backup-'+todayStr()+'.nexus', $('#sync-code-box').textContent)">${ic('download',16)} Baixar .nexus</button></div>`);
};
A.loadNexusFile=function(inp){
  const f=inp&&inp.files&&inp.files[0];if(!f)return;
  const r=new FileReader();
  r.onload=()=>{const box=$('#res-in');if(box)box.value=String(r.result||'').trim();toast('Arquivo carregado — clique em Restaurar')};
  r.readAsText(f);
};
A.openRestore=function(){
  sheet(`<h3>Restaurar backup</h3>
  <label class="lb">Selecionar arquivo .nexus</label>
  <input type="file" accept=".nexus,.txt,.json" class="in" style="padding:10px" onchange="A.loadNexusFile(this)">
  <label class="lb" style="margin-top:10px">Ou cole o Código de Sincronização</label>
  <textarea id="res-in" class="in" placeholder="Cole aqui o Código de Sincronização"></textarea>
  <button class="btn primary full" style="margin-top:12px" onclick="A.doRestore()">Restaurar</button>`);
};
A.doRestore=function(){
  try{
    const raw=val('res-in').trim();
    const obj=JSON.parse(decodeURIComponent(escape(atob(raw))));
    const localKeys=Object.assign({},S.keys);
    S=Object.assign(DEF(),obj,{
      keys:Object.assign(localKeys,obj.keys||{}),
      brain:ensureDefaultMemories(obj.brain)
    });
    save();applyTheme();applyNames();renderDrawer();closeSheet();render();toast('Backup restaurado!');
  }catch(e){toast('Código inválido')}
};

/* ===================== TABS ===================== */
const G_={
youtube:'<rect x="2" y="5" width="20" height="14" rx="4" fill="currentColor"/><path d="M10 9l5 3-5 3z" fill="#000"/>',
instagram:'<rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.2" cy="6.8" r="1.2" fill="currentColor"/>',
whatsapp:'<path d="M12 3a9 9 0 0 0-7.7 13.6L3 21l4.5-1.2A9 9 0 1 0 12 3z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M9 8c0 4 3 7 7 7l1-2-2-1-1 1c-1-.5-2-1.5-2.5-2.5l1-1-1-2z" fill="currentColor"/>',
chatgpt:'<path d="M12 2.5l7.5 4.3v8.4L12 19.5l-7.5-4.3V6.8z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M12 8l3.5 2v4L12 16l-3.5-2v-4z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
claude:'<g stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6L5.6 18.4"/></g>',
chrome:'<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="3.5" fill="currentColor"/><path d="M12 8.5h7.8M8.9 14.2L4.8 7.2M15.1 14.2l-4.1 7" stroke="currentColor" stroke-width="2" fill="none"/>',
x:'<path d="M4 4l16 16M20 4L4 20" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>',
gemini:'<path d="M12 2c.8 5.5 4.5 9.2 10 10-5.5.8-9.2 4.5-10 10-.8-5.5-4.5-9.2-10-10 5.5-.8 9.2-4.5 10-10z" fill="currentColor"/>',
spotify:'<circle cx="12" cy="12" r="9.5" fill="currentColor"/><path d="M6.5 9.5c3.5-1.2 8-.8 11 1M7 12.8c3-.9 6.5-.6 9 .9M7.6 15.8c2.4-.6 5-.4 7 .7" stroke="#000" stroke-width="1.7" fill="none" stroke-linecap="round"/>',
tiktok:'<path d="M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5M14 3c.5 2.5 2 4 4.5 4.2" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
globe:'<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" fill="none" stroke="currentColor" stroke-width="2"/>'
};
const DEFAULT_SC=[
{id:'d-youtube',name:'YouTube',url:'https://www.youtube.com',color:'#ff3b3b',g:'youtube',def:true},
{id:'d-instagram',name:'Instagram',url:'https://www.instagram.com',color:'#e1306c',g:'instagram',def:true},
{id:'d-whatsapp',name:'WhatsApp',url:'https://wa.me/',color:'#25d366',g:'whatsapp',def:true},
{id:'d-chatgpt',name:'ChatGPT',url:'https://chatgpt.com',color:'#10a37f',g:'chatgpt',def:true},
{id:'d-claude',name:'Claude AI',url:'https://claude.ai',color:'#d97757',g:'claude',def:true},
{id:'d-chrome',name:'Google',url:'https://www.google.com',color:'#4285f4',g:'chrome',def:true},
{id:'d-x',name:'X',url:'https://x.com',color:'#e8e8e8',g:'x',def:true},
{id:'d-gemini',name:'Gemini',url:'https://gemini.google.com',color:'#8ab4f8',g:'gemini',def:true},
{id:'d-spotify',name:'Spotify',url:'https://open.spotify.com',color:'#1db954',g:'spotify',def:true},
{id:'d-tiktok',name:'TikTok',url:'https://www.tiktok.com',color:'#25f4ee',g:'tiktok',def:true},
{id:'d-midia',name:'Plataforma da Mídia',url:'https://escala-midia.github.io/Site-M-dia-Regional-13/',color:'#7c3aed',img:'./midia.webp',def:true},
{id:'d-ebd',name:'Site EBD',url:'https://escala-midia.github.io/Site-Escola-B-blica-Dominical/',color:'#1e3a8a',img:'./ebd.webp',def:true},
{id:'d-luano',name:'LUANO',url:'https://escala-midia.github.io/Site-de-controle/',color:'#00FF66',g:'globe',def:true}
];

function setMascot(kind,silent){
  const k=mascotKind(kind);
  S.profile.mascot=k;
  if(!S.theme||S.theme==='green'||S.theme==='rose')S.theme=k==='bibi'?'rose':'green';
  applyTheme();applyNames();save();renderDrawer();renderMascots(true);
  const idleNm=$('#idle-name');
  if(idleNm&&isIdleMode)idleNm.textContent=activeName().toUpperCase();
  if(!silent){render();say('Olá! Agora quem fala é '+nameOf(k)+'.',true)}
}
A.switchMascot=function(){setMascot(mascotKind(S.profile.mascot)==='bibi'?'nexus':'bibi')};
A.pickMascot=function(k){if(mascotKind(k)!==mascotKind(S.profile.mascot))setMascot(k)};
A.toggleTheme=function(){S.theme=S.theme==='rose'?'green':'rose';applyTheme();save();render()};
A.toggleMute=function(){S.muted=!S.muted;if(S.muted)stopSpeak();save();render();toast(S.muted?'Voz desativada':'Voz ativada')};
A.toggleHide=function(){S.hide=!S.hide;save();render()};
A.setName=function(k,v){v=v.trim().slice(0,16)||(k==='bibi'?'BIBI':'NEXUS');S.names[k]=v;save();applyNames();renderDrawer();renderMascots(true);$$('[data-mx-name]').forEach(e=>{e.textContent=nameOf(e.dataset.mxName)});toast('Nome atualizado: '+v)};

/* Chat */
function renderChat(){
  $('#tab-chat').innerHTML=`<div class="grid2">
  <section class="glass pad hero">
    <div class="hero-mx" data-mx="active" onclick="enterIdleMode()" title="Clique para entrar no Modo Celular Inativo"></div>
    <h2 class="h-title" data-name>${esc(activeName())}</h2>
    <p class="muted" style="margin:0 0 6px">Seu assistente pessoal · toque no mascote para modo inativo</p>
    <div class="chips" style="justify-content:center">
      <button class="chip" data-q="Qual meu saldo?" onclick="A.quick(this.dataset.q)">Saldo</button>
      <button class="chip" data-q="Adicione 50 reais de venda" onclick="A.quick(this.dataset.q)">+R$ 50 venda</button>
      <button class="chip" data-q="Resumo do dia" onclick="A.quick(this.dataset.q)">Briefing</button>
      <button class="chip" onclick="A.switchMascot()">${ic('swap',16)} Trocar mascote</button>
      <button class="chip" onclick="A.setPerformanceMode(true)">${ic('swap',16)} Modo Desempenho</button>
      <button class="chip" onclick="enterIdleMode()">${ic('phone',16)} Celular Inativo</button>
      <button class="chip" onclick="openMsgGen()">${ic('msg',16)} Gerar mensagem</button>
      <button class="chip" onclick="go('guide')">${ic('file',16)} Guia</button>
    </div>

  </section>
  <section class="glass pad chatbox">
    <div id="msgs" class="msgs"></div>
    <form class="chat-in" onsubmit="return A.send(event)">
      <button type="button" class="icon-btn js-mic" onclick="listen()" aria-label="Microfone">${ic('mic',22)}</button>
      <input id="chat-input" class="in" placeholder="Fale com ${esc(activeName())}..." autocomplete="off" oninput="if(!speaking)setMood('typing',1500)" onfocus="if(!speaking)setMood('typing',1500)">
      <button class="icon-btn primary" aria-label="Enviar">${ic('send',22)}</button>
    </form>
  </section></div>`;
  const box=$('#msgs');
  if(!S.chat.length){S.chat.push({role:'bot',text:'Olá! Eu sou '+activeName()+'. Controlo finanças, agenda, foco, cérebro e todo o app pelo seu comando. Diga "ajuda" para exemplos.',t:Date.now()});persist()}
  S.chat.slice(-40).forEach(c=>{const d=document.createElement('div');d.className='msg '+c.role;d.textContent=c.text;box.appendChild(d)});
  box.scrollTop=box.scrollHeight;
}
A.send=function(e){e.preventDefault();const i=$('#chat-input');const v=i.value;i.value='';ask(v);return false};
A.quick=function(t){ask(t)};

/* Carteira + Gráficos + Filtros */
let txType='in',wFilterM='all',wFilterT='all',wFilterC='all';
A.setTxType=function(t){txType=t;$$('#tx-seg button').forEach(b=>b.classList.toggle('on',b.dataset.t===t))};
function walletTxHTML(){
  const filteredTx=S.tx.filter(t=>{
    if(wFilterM!=='all'&&t.date.slice(0,7)!==wFilterM)return false;
    if(wFilterT!=='all'&&t.type!==wFilterT)return false;
    if(wFilterC!=='all'&&t.cat!==wFilterC)return false;
    return true;
  });
  return filteredTx.slice(0,40).map(t=>`<div class="li"><div class="li-ic ${t.type}">${ic(t.type==='in'?'plus':'minus')}</div>
    <div class="grow"><b>${esc(t.desc||t.cat)}</b><small>${esc(t.cat)} · ${new Date(t.date).toLocaleDateString('pt-BR',{day:'2-digit',month:'short'})}</small></div>
    <b class="mono amt ${t.type}">${t.type==='in'?'+':'-'}${brl(t.amt)}</b>
    <button class="icon-btn sm" onclick="A.editTx('${t.id}')" aria-label="Editar">${ic('edit',15)}</button>
    <button class="icon-btn sm" onclick="A.delTx('${t.id}')" aria-label="Remover">${ic('trash',16)}</button></div>`).join('')||'<p class="muted">Nenhum lançamento para o filtro selecionado.</p>';
}
A.setWFilter=function(k,v){if(k==='m')wFilterM=v;if(k==='t')wFilterT=v;if(k==='c')wFilterC=v;const box=$('#wallet-tx-list');if(box)box.innerHTML=walletTxHTML();else renderWallet()};

function buildDonutHTML(){
  const outs=S.tx.filter(t=>t.type==='out');
  const src=outs.length?outs:S.tx.filter(t=>t.type==='in');
  const label=outs.length?'Saídas por categoria':'Entradas por categoria';
  if(!src.length)return `<p class="muted" style="margin:0">Lance movimentações para ver o gráfico por categoria.</p>`;
  const byCat={};src.forEach(t=>{byCat[t.cat]=(byCat[t.cat]||0)+t.amt});
  const entries=Object.entries(byCat).sort((a,b)=>b[1]-a[1]);
  const total=entries.reduce((a,e)=>a+e[1],0)||1;
  const cols=['#00E676','#5eead4','#ffc857','#ff4d6d','#a78bfa','#60a5fa','#f472b6','#fb923c','#94a3b8'];
  const r=48,circ=2*Math.PI*r;
  let off=0,arcs='',leg='';
  entries.slice(0,6).forEach((e,i)=>{
    const pct=e[1]/total,len=pct*circ,col=cols[i%cols.length];
    arcs+=`<circle cx="64" cy="64" r="${r}" fill="none" stroke="${col}" stroke-width="15" stroke-dasharray="${len.toFixed(2)} ${(circ-len).toFixed(2)}" stroke-dashoffset="${(-off).toFixed(2)}"/>`;
    off+=len;
    leg+=`<div class="donut-row"><span class="donut-dot" style="background:${col}"></span><span class="grow">${esc(e[0])}</span><b class="mono">${Math.round(pct*100)}%</b><span class="muted mono">${brl(e[1])}</span></div>`;
  });
  return `<div class="donut-wrap">
    <svg width="128" height="128" viewBox="0 0 128 128" style="transform:rotate(-90deg);flex:none">
      <circle cx="64" cy="64" r="${r}" fill="none" stroke="rgba(255,255,255,.06)" stroke-width="15"/>
      ${arcs}
    </svg>
    <div class="donut-leg"><div class="muted" style="font-size:12px;margin-bottom:4px">${label}</div>${leg}</div>
  </div>`;
}

function buildMonthlyChartHTML(){
  const map={};
  S.tx.forEach(t=>{
    const m=t.date.slice(0,7);
    if(!map[m])map[m]={in:0,out:0};
    map[m][t.type]+=t.amt;
  });
  const keys=Object.keys(map).sort().slice(-5);
  if(!keys.length)return `<p class="muted" style="margin:0">Sem histórico mensal ainda.</p>`;
  const maxV=Math.max(1,...keys.map(k=>Math.max(map[k].in,map[k].out)));
  return `<div class="mchart">${keys.map(k=>{
    const hi=Math.round((map[k].in/maxV)*84),ho=Math.round((map[k].out/maxV)*84);
    const lbl=k.slice(5,7)+'/'+k.slice(2,4);
    return `<div class="mbar-col" title="${lbl}: +${brl(map[k].in,true)} / -${brl(map[k].out,true)}">
      <div class="mbar-pair"><div class="mbar in" style="height:${hi}px"></div><div class="mbar out" style="height:${ho}px"></div></div>
      <span class="mbar-lbl">${lbl}</span>
    </div>`;
  }).join('')}</div>`;
}

function buildBudgetsHTML(){
  const cm=todayStr().slice(0,7);
  const ents=Object.entries(S.budgets||{});
  if(!ents.length)return '<p class="muted">Defina um teto mensal para controlar seus gastos.</p>';
  return ents.map(([cat,lim])=>{
    const sp=S.tx.filter(t=>t.type==='out'&&t.cat===cat&&t.date.slice(0,7)===cm).reduce((a,t)=>a+t.amt,0);
    const pct=lim>0?Math.round(sp/lim*100):0;
    const barCol=pct>=100?'var(--neg)':(pct>=80?'var(--warn)':'var(--pos-bright)');
    const bdg=pct>=100?'<span class="badge bad">Estourado</span>':(pct>=80?'<span class="badge warn">Atenção</span>':'<span class="badge ok">No limite</span>');
    return `<div style="margin-bottom:12px">
      <div class="between"><b>${esc(cat)}</b><div class="row" style="gap:6px">${bdg}<button class="icon-btn sm" onclick="A.delBudget('${esc(cat)}')" aria-label="Remover">${ic('trash',14)}</button></div></div>
      <div class="pbar"><i style="width:${Math.min(100,pct)}%;background:${barCol};box-shadow:0 0 10px ${barCol}"></i></div>
      <div class="between"><small class="mono">${brl(sp)} / ${brl(lim)}</small><b class="mono" style="color:${barCol}">${pct}%</b></div>
    </div>`;
  }).join('');
}
A.setBudget=function(){
  const c=val('b-cat'),l=num(val('b-lim'));
  if(!(l>0)){toast('Informe um limite válido');return}
  if(!S.budgets)S.budgets={};
  S.budgets[c]=l;save();renderWallet();toast('Limite definido para '+c);
};
A.delBudget=function(c){if(S.budgets)delete S.budgets[c];save();renderWallet()};
A.editTx=function(id){
  const t=S.tx.find(x=>x.id===id);if(!t)return;
  sheet(`<h3>Editar lançamento</h3>
  <label class="lb">Tipo</label><select id="etx-t" class="in"><option value="in" ${t.type==='in'?'selected':''}>Entrada</option><option value="out" ${t.type==='out'?'selected':''}>Saída</option></select>
  <label class="lb" style="margin-top:8px">Valor (R$)</label><input id="etx-a" class="in mono" inputmode="decimal" value="${String(t.amt).replace('.',',')}">
  <label class="lb" style="margin-top:8px">Categoria</label><select id="etx-c" class="in">${CATS.map(c=>`<option ${t.cat===c?'selected':''}>${c}</option>`).join('')}</select>
  <label class="lb" style="margin-top:8px">Descrição</label><input id="etx-d" class="in" value="${esc(t.desc||'')}">
  <label class="lb" style="margin-top:8px">Data</label><input id="etx-dt" type="date" class="in mono" value="${t.date.slice(0,10)}">
  <button class="btn primary full" style="margin-top:14px" onclick="A.saveTx('${id}')">Salvar alterações</button>`);
};
function recalcGoal(goalId){
  if(!goalId)return;
  const g=S.goals.find(x=>x.id===goalId);if(!g)return;
  const total=S.tx.filter(x=>x.goalId===goalId).reduce((acc,x)=>acc+(x.type==='out'?Number(x.amt):-Number(x.amt)),0);
  g.saved=Math.max(0,total);
}
A.saveTx=function(id){
  const t=S.tx.find(x=>x.id===id);if(!t)return;
  const v=num(val('etx-a'));if(!(v>0)){toast('Valor inválido');return}
  t.type=val('etx-t');t.amt=v;t.cat=val('etx-c');t.desc=val('etx-d').trim();
  const dt=val('etx-dt');if(dt)t.date=dt+'T12:00:00.000Z';
  if(t.goalId)recalcGoal(t.goalId);
  save();closeSheet();renderWallet();toast('Lançamento atualizado');
};
A.exportCSV=function(){
  const list=S.tx.filter(t=>{
    if(wFilterM!=='all'&&t.date.slice(0,7)!==wFilterM)return false;
    if(wFilterT!=='all'&&t.type!==wFilterT)return false;
    if(wFilterC!=='all'&&t.cat!==wFilterC)return false;
    return true;
  });
  if(!list.length){toast('Nenhum lançamento para exportar');return}
  const rows=[['Data','Tipo','Categoria','Descrição','Valor (R$)'].join(';')];
  list.forEach(t=>{
    const tp=t.type==='in'?'Entrada':'Saída';
    const ds='"'+String(t.desc||'').replace(/"/g,'""')+'"';
    const vl=(t.type==='in'?'':'-')+Number(t.amt).toFixed(2).replace('.',',');
    rows.push([fmtDate(t.date),tp,t.cat,ds,vl].join(';'));
  });
  dl('extrato-carteira-'+todayStr()+'.csv','\uFEFF'+rows.join('\n'),'text/csv;charset=utf-8');
  toast('Extrato CSV exportado');
};
const _calcState={cost:'',extra:'',margin:'40',fee:'5',fixedFee:'',disc:'0',customPrice:'',netRec:0,finalPrice:0};
A.calcMargin=function(fromCustom){
  const cost=num(val('mc-cost'))||0;
  const extra=num(val('mc-extra'))||0;
  const mg=num(val('mc-margin'))||0;
  const fee=num(val('mc-fee'))||0;
  const fixedFee=num(val('mc-fixed-fee'))||0;
  const disc=num(val('mc-disc'))||0;

  _calcState.cost=val('mc-cost');
  _calcState.extra=val('mc-extra');
  _calcState.margin=val('mc-margin');
  _calcState.fee=val('mc-fee');
  _calcState.fixedFee=val('mc-fixed-fee');
  _calcState.disc=val('mc-disc');
  if(fromCustom)_calcState.customPrice=val('mc-custom');
  else{
    _calcState.customPrice='';
    const cpEl=$('#mc-custom');if(cpEl)cpEl.value='';
  }

  const out=$('#mc-out');if(!out)return;
  const baseCost=cost+extra;
  if(!(baseCost>0)){
    _calcState.netRec=0;_calcState.finalPrice=0;
    out.innerHTML='Preencha o custo para calcular o preço ideal de venda.';
    return;
  }
  const factor=(1-disc/100)*(1-fee/100);
  if(factor<=0){
    _calcState.netRec=0;_calcState.finalPrice=0;
    out.innerHTML='Taxa e desconto inválidos (soma não pode atingir 100%).';
    return;
  }

  const targetNet=baseCost*(1+mg/100)+fixedFee;
  const suggestedPrice=targetNet/factor;
  const manualPrice=num(val('mc-custom'));
  const hasCustom=manualPrice>0;
  const salePrice=hasCustom?manualPrice:suggestedPrice;

  const afterDisc=salePrice*(1-disc/100);
  const feeAmt=afterDisc*(fee/100)+fixedFee;
  const netRec=afterDisc-feeAmt;
  const profit=netRec-baseCost;
  const marginOnSale=afterDisc>0?(profit/afterDisc*100):0;
  const markupOnCost=baseCost>0?(profit/baseCost*100):0;

  _calcState.finalPrice=afterDisc;
  _calcState.netRec=netRec;

  const profitColor=profit>=0?'var(--pos-bright)':'var(--neg-bright,#ff5c7a)';
  out.innerHTML=`
    <div class="between"><span>Preço sugerido (${mg}% sobre custo):</span><b class="mono">${brl(suggestedPrice,true)}</b></div>
    ${hasCustom?`<div class="between" style="margin-top:4px"><span>Preço ajustado manual:</span><b class="mono" style="color:var(--neon)">${brl(salePrice,true)}</b></div>`:''}
    ${disc>0?`<div class="between" style="margin-top:4px"><span>Preço com desconto (${disc}%):</span><b class="mono">${brl(afterDisc,true)}</b></div>`:''}
    <div class="between" style="margin-top:4px"><span>Taxas descontadas (${fee}%${fixedFee>0?' + '+brl(fixedFee,true):''}):</span><b class="mono">-${brl(feeAmt,true)}</b></div>
    <div class="between" style="margin-top:4px"><span>Líquido a receber:</span><b class="mono">${brl(netRec,true)}</b></div>
    <div class="between" style="margin-top:6px;padding-top:6px;border-top:1px solid var(--line)">
      <span>Lucro líquido real:</span>
      <b class="mono" style="color:${profitColor}">${profit>=0?'+':''}${brl(profit,true)} (${marginOnSale.toFixed(1)}% margem · ${markupOnCost.toFixed(1)}% markup)</b>
    </div>`;
};
A.applySuggestedRound=function(ending){
  const cost=num(val('mc-cost'))||0,extra=num(val('mc-extra'))||0,mg=num(val('mc-margin'))||0,fee=num(val('mc-fee'))||0,fixedFee=num(val('mc-fixed-fee'))||0,disc=num(val('mc-disc'))||0;
  const baseCost=cost+extra,factor=(1-disc/100)*(1-fee/100);
  if(!(baseCost>0)||factor<=0){toast('Informe um custo válido primeiro');return}
  const suggested=(baseCost*(1+mg/100)+fixedFee)/factor;
  const rounded=Math.floor(suggested)+ending;
  const finalVal=rounded<suggested?rounded+1:rounded;
  const cp=$('#mc-custom');
  if(cp){cp.value=finalVal.toFixed(2).replace('.',',');A.calcMargin(true)}
};
A.launchCalcSale=function(){
  if(!(_calcState.netRec>0)){toast('Calcule uma venda com lucro positivo primeiro');return}
  const bruto=Number(_calcState.finalPrice.toFixed(2));
  const liquido=Number(_calcState.netRec.toFixed(2));
  const desc=bruto!==liquido?`Venda calculada (bruto ${brl(bruto,true)})`:'Venda calculada';
  addTx('in',liquido,'Vendas',desc);
  renderWallet();
  toast(`Venda líquida de ${brl(liquido,true)} lançada na Carteira!`);
};
function renderWallet(){
  const inn=S.tx.filter(t=>t.type==='in').reduce((a,t)=>a+t.amt,0),out=S.tx.filter(t=>t.type==='out').reduce((a,t)=>a+t.amt,0);
  const net=inn-out,tot=inn+out,pct=tot?Math.round(inn/tot*100):50;
  const mk=t=>t.getFullYear()+'-'+pad(t.getMonth()+1);const curM=mk(new Date());
  const monthsAvail=Array.from(new Set(S.tx.map(t=>t.date.slice(0,7)))).sort().reverse();
  const filteredTx=S.tx.filter(t=>{
    if(wFilterM!=='all'&&t.date.slice(0,7)!==wFilterM)return false;
    if(wFilterT!=='all'&&t.type!==wFilterT)return false;
    if(wFilterC!=='all'&&t.cat!==wFilterC)return false;
    return true;
  });
  const fixedHtml=S.fixed.map(f=>{
    const paid=S.tx.some(t=>t.fixedId===f.id&&t.date.slice(0,7)===curM);
    const left=f.day-new Date().getDate();
    let b=paid?'<span class="badge ok">Pago</span>':left<0?'<span class="badge bad">Atrasado</span>':left<=3?'<span class="badge warn">Vence em '+left+'d</span>':'<span class="badge">Dia '+f.day+'</span>';
    return `<div class="li"><div class="li-ic">${ic('bell')}</div><div class="grow"><b>${esc(f.name)}</b><small>Vence dia ${f.day} · ${brl(f.amt)}</small></div>${b}
    ${paid?'':`<button class="btn sm" onclick="A.payFixed('${f.id}')">Pagar</button>`}<button class="icon-btn sm" onclick="A.delFixed('${f.id}')" aria-label="Remover">${ic('trash',16)}</button></div>`}).join('')||'<p class="muted">Nenhuma conta fixa cadastrada.</p>';
  const fixTotal=S.fixed.reduce((a,f)=>a+f.amt,0);
  const goalsHtml=S.goals.map(g=>{
    const p=g.target>0?Math.min(100,Math.round(g.saved/g.target*100)):0;
    return `<div class="goal"><div class="between"><b>${esc(g.name)}</b><button class="icon-btn sm" onclick="A.delGoal('${g.id}')" aria-label="Remover">${ic('trash',16)}</button></div>
    <div class="pbar"><i style="width:${p}%"></i></div>
    <div class="between"><span class="mono">${brl(g.saved)} / ${brl(g.target)}</span><b class="mono" style="color:var(--pos-bright)">${p}%</b></div>
    <div class="row" style="margin-top:10px"><input id="gd-${g.id}" class="in" inputmode="decimal" placeholder="Valor"><button class="btn sm" onclick="A.depositGoal('${g.id}')">Depositar</button>${g.saved>0?`<button class="btn sm" onclick="A.withdrawGoal('${g.id}')">Resgatar</button>`:''}</div></div>`}).join('')||'<p class="muted">Crie um cofrinho para acompanhar uma meta.</p>';

  $('#tab-wallet').innerHTML=`
  <section class="glass pad">
    <div class="between"><span class="muted">Saldo total</span><button class="icon-btn sm" onclick="A.toggleHide()" aria-label="Ocultar valores">${ic(S.hide?'eyeoff':'eye')}</button></div>
    <div class="bal mono ${net<0?'neg':''}">${brl(net)}</div>
    <div class="flow"><i style="width:${pct}%"></i></div>
    <div class="grid2s"><div class="mini in"><span>Entradas</span><b class="mono">${brl(inn)}</b></div><div class="mini out"><span>Saídas</span><b class="mono">${brl(out)}</b></div></div>
    <div class="row wrap">${[10,50,100].map(v=>`<button class="btn grow" onclick="A.quickAdd(${v})">+R$ ${v}</button>`).join('')}</div>
  </section>
  <div class="grid2">
   <section class="glass pad"><div class="sec-t">${ic('target',16)} Distribuição por categoria</div>${buildDonutHTML()}</section>
   <section class="glass pad"><div class="sec-t">${ic('wallet',16)} Evolução mensal (Entradas × Saídas)</div>${buildMonthlyChartHTML()}</section>
  </div>
  <div class="grid2">
   <section class="glass pad"><div class="sec-t">${ic('plus',16)} Novo lançamento</div>
    <div class="seg" id="tx-seg" style="margin-bottom:12px"><button data-t="in" class="${txType==='in'?'on':''}" onclick="A.setTxType('in')">Entrada</button><button data-t="out" class="${txType==='out'?'on':''}" onclick="A.setTxType('out')">Saída</button></div>
    <input id="tx-amt" class="in mono" inputmode="decimal" placeholder="Valor (ex.: 42,50)">
    <select id="tx-cat" class="in" style="margin-top:10px">${CATS.map(c=>`<option>${c}</option>`).join('')}</select>
    <input id="tx-desc" class="in" style="margin-top:10px" placeholder="Descrição">
    <button class="btn primary full" style="margin-top:12px" onclick="A.addTxForm()">Lançar</button></section>
   <section class="glass pad"><div class="sec-t">${ic('target',16)} Orçamento mensal por categoria</div>
    ${buildBudgetsHTML()}
    <div class="row" style="margin-top:10px"><select id="b-cat" class="in">${CATS.map(c=>`<option>${c}</option>`).join('')}</select><input id="b-lim" class="in mono" inputmode="decimal" placeholder="Limite R$" style="max-width:125px"></div>
    <button class="btn full" style="margin-top:10px" onclick="A.setBudget()">${ic('plus',16)} Definir limite</button></section>
  </div>
  <div class="grid2">
   <section class="glass pad"><div class="sec-t">${ic('target',16)} Cofrinhos e metas</div>${goalsHtml}
    <div class="row" style="margin-top:8px"><input id="g-name" class="in" placeholder="Meta (ex.: Meu PC)"><input id="g-target" class="in mono" inputmode="decimal" placeholder="R$ alvo" style="max-width:120px"></div>
    <button class="btn full" style="margin-top:10px" onclick="A.addGoal()">${ic('plus',16)} Criar meta</button></section>
  </div>
  <div class="grid2">
   <section class="glass pad"><div class="sec-t">${ic('bell',16)} Gastos fixos / assinaturas</div>
    <p class="muted" style="margin:-4px 0 10px">Total mensal: <b class="mono">${brl(fixTotal)}</b></p>${fixedHtml}
    <div class="row" style="margin-top:10px"><input id="f-name" class="in" placeholder="Nome"><input id="f-amt" class="in mono" inputmode="decimal" placeholder="R$" style="max-width:90px"><input id="f-day" class="in mono" inputmode="numeric" placeholder="Dia" style="max-width:70px"></div>
    <button class="btn full" style="margin-top:10px" onclick="A.addFixed()">${ic('plus',16)} Adicionar conta fixa</button></section>
   <section class="glass pad"><div class="sec-t">${ic('target',16)} Calculadora de Preço e Margem</div>
    <div class="grid2s" style="margin:0">
      <div><label class="lb">Custo produto (R$)</label><input id="mc-cost" class="in mono" inputmode="decimal" placeholder="50,00" value="${esc(_calcState.cost)}" oninput="A.calcMargin(false)"></div>
      <div><label class="lb">Custo extra/emb. (R$)</label><input id="mc-extra" class="in mono" inputmode="decimal" placeholder="0,00" value="${esc(_calcState.extra)}" oninput="A.calcMargin(false)"></div>
      <div><label class="lb">Lucro desejado (%)</label><input id="mc-margin" class="in mono" inputmode="decimal" value="${esc(_calcState.margin)}" oninput="A.calcMargin(false)"></div>
      <div><label class="lb">Taxa cartão/app (%)</label><input id="mc-fee" class="in mono" inputmode="decimal" value="${esc(_calcState.fee)}" oninput="A.calcMargin(false)"></div>
      <div><label class="lb">Taxa fixa pedido (R$)</label><input id="mc-fixed-fee" class="in mono" inputmode="decimal" placeholder="0,00" value="${esc(_calcState.fixedFee)}" oninput="A.calcMargin(false)"></div>
      <div><label class="lb">Desconto (%)</label><input id="mc-disc" class="in mono" inputmode="decimal" value="${esc(_calcState.disc)}" oninput="A.calcMargin(false)"></div>
    </div>
    <div style="margin-top:10px">
      <label class="lb">Ajustar preço final manualmente (R$)</label>
      <div class="row">
        <input id="mc-custom" class="in mono" inputmode="decimal" placeholder="Opcional (ex.: 79,90)" value="${esc(_calcState.customPrice)}" oninput="A.calcMargin(true)">
        <button type="button" class="btn sm" onclick="A.applySuggestedRound(0.90)">,90</button>
        <button type="button" class="btn sm" onclick="A.applySuggestedRound(0.99)">,99</button>
      </div>
    </div>
    <div id="mc-out" class="flow-box" style="margin-top:12px">Preencha o custo para calcular o preço ideal de venda.</div>
    <button class="btn full" style="margin-top:8px" onclick="A.launchCalcSale()">${ic('plus',16)} Lançar líquido na Carteira</button>
   </section>
   <section class="glass pad"><div class="between" style="margin-bottom:14px"><div class="sec-t" style="margin:0">${ic('file',16)} Histórico</div><button class="btn sm" onclick="A.exportCSV()">${ic('download',15)} Exportar CSV</button></div>
    <div class="grid2s" style="margin:0 0 10px">
      <select class="in" style="min-height:40px;font-size:13px" onchange="A.setWFilter('m',this.value)"><option value="all" ${wFilterM==='all'?'selected':''}>Todos os meses</option>${monthsAvail.map(m=>`<option value="${m}" ${wFilterM===m?'selected':''}>${m.slice(5,7)}/${m.slice(0,4)}</option>`).join('')}</select>
      <select class="in" style="min-height:40px;font-size:13px" onchange="A.setWFilter('t',this.value)"><option value="all" ${wFilterT==='all'?'selected':''}>Entradas e Saídas</option><option value="in" ${wFilterT==='in'?'selected':''}>Só Entradas</option><option value="out" ${wFilterT==='out'?'selected':''}>Só Saídas</option></select>
      <select class="in" style="min-height:40px;font-size:13px" onchange="A.setWFilter('c',this.value)"><option value="all" ${wFilterC==='all'?'selected':''}>Todas categorias</option>${CATS.map(c=>`<option value="${c}" ${wFilterC===c?'selected':''}>${c}</option>`).join('')}</select>
    </div>
    <div id="wallet-tx-list">${walletTxHTML()}</div></section>
  </div>`;
  if(num(_calcState.cost)>0)A.calcMargin(!!_calcState.customPrice);
}
function num(v){const m=parseMoney(String(v));return m?m.v:NaN}
A.quickAdd=function(v){addTx('in',v,'Pix','Lançamento rápido');render()};
A.addTxForm=function(){
  const v=num(val('tx-amt'));if(!(v>0)){toast('Informe um valor válido');return}
  addTx(txType,v,val('tx-cat'),val('tx-desc').trim());render();
};
A.delTx=function(id){const t=S.tx.find(x=>x.id===id);if(t&&t.goalId){const g=S.goals.find(x=>x.id===t.goalId);if(g)g.saved=Math.max(0,g.saved-t.amt)}S.tx=S.tx.filter(x=>x.id!==id);save();render();toast('Lançamento removido')};
A.addGoal=function(){const n=val('g-name').trim(),t=num(val('g-target'));if(!n||!(t>0)){toast('Informe nome e valor alvo');return}S.goals.push({id:uid(),name:n,target:t,saved:0});save();render()};
A.delGoal=function(id){S.goals=S.goals.filter(g=>g.id!==id);save();render()};
A.depositGoal=function(id){
  const v=num(val('gd-'+id));if(!(v>0)){toast('Informe o valor');return}
  const g=S.goals.find(x=>x.id===id);if(!g)return;
  g.saved+=v;addTx('out',v,'Investimento','Meta: '+g.name,{goalId:g.id});
  if(g.saved>=g.target){setMood('clap',2600);say('Meta "'+g.name+'" alcançada! Parabéns!',true)}
  render();
};
A.withdrawGoal=function(id){
  const v=num(val('gd-'+id));if(!(v>0)){toast('Informe o valor');return}
  const g=S.goals.find(x=>x.id===id);if(!g)return;
  if(g.saved<=0){toast('Cofrinho já está zerado');return}
  const amt=Math.min(g.saved,v);
  g.saved=Math.max(0,g.saved-amt);
  addTx('in',amt,'Investimento','Resgate meta: '+g.name,{goalId:g.id});
  toast('Resgatado '+brl(amt,true)+' para a Carteira');
  render();
};
A.addFixed=function(){
  const n=val('f-name').trim(),a=num(val('f-amt')),d=parseInt(val('f-day'),10);
  if(!n||!(a>0)||!(d>=1&&d<=31)){toast('Informe nome, valor e dia (1-31)');return}
  S.fixed.push({id:uid(),name:n,amt:a,day:d});save();render();
};
A.delFixed=function(id){S.fixed=S.fixed.filter(f=>f.id!==id);save();render()};
A.payFixed=function(id){const f=S.fixed.find(x=>x.id===id);if(!f)return;addTx('out',f.amt,'Contas Fixas',f.name,{fixedId:f.id});render()};

/* Calendário 2027 */
const HOL={'01-01':{t:'n',n:'Confraternização Universal'},'01-06':{t:'c',n:'Dia de Reis'},'02-08':{t:'f',n:'Carnaval (segunda)'},'02-09':{t:'f',n:'Carnaval (terça)'},'02-10':{t:'f',n:'Quarta-feira de Cinzas (até 14h)'},'03-06':{t:'r',n:'Data Magna de Pernambuco'},'03-08':{t:'c',n:'Dia Internacional da Mulher'},'03-15':{t:'c',n:'Dia do Consumidor'},'03-21':{t:'c',n:'Domingo de Ramos'},'03-25':{t:'f',n:'Quinta-feira Santa'},'03-26':{t:'n',n:'Sexta-feira Santa'},'03-28':{t:'c',n:'Páscoa'},'04-19':{t:'c',n:'Dia dos Povos Indígenas'},'04-21':{t:'n',n:'Tiradentes'},'04-22':{t:'c',n:'Descobrimento do Brasil'},'05-01':{t:'n',n:'Dia do Trabalho'},'05-09':{t:'c',n:'Dia das Mães'},'05-18':{t:'k',n:'Emancipação política de Caruaru'},'05-27':{t:'f',n:'Corpus Christi'},'06-12':{t:'c',n:'Dia dos Namorados'},'06-24':{t:'r',n:'São João'},'06-29':{t:'r',n:'São Pedro'},'07-16':{t:'r',n:'Nossa Senhora do Carmo (Recife)'},'07-20':{t:'c',n:'Dia do Amigo'},'08-08':{t:'c',n:'Dia dos Pais'},'09-07':{t:'n',n:'Independência do Brasil'},'09-15':{t:'k',n:'Nossa Senhora das Dores, padroeira de Caruaru'},'10-12':{t:'n',n:'Nossa Sra. Aparecida'},'10-15':{t:'c',n:'Dia do Professor'},'10-31':{t:'c',n:'Halloween'},'11-02':{t:'n',n:'Finados'},'11-15':{t:'n',n:'Proclamação da República'},'11-20':{t:'n',n:'Consciência Negra'},'11-26':{t:'c',n:'Black Friday'},'12-08':{t:'r',n:'Nossa Senhora da Conceição (Recife)'},'12-24':{t:'c',n:'Véspera de Natal'},'12-25':{t:'n',n:'Natal'},'12-31':{t:'c',n:'Véspera de Ano Novo'}};
const HOLT={n:'Feriado nacional',f:'Ponto facultativo',r:'Feriado regional (PE/Recife)',k:'Feriado municipal (Caruaru)',c:'Data comemorativa'};
function holListHTML(){
  const m=pad(calM+1);
  const l=Object.keys(HOL).filter(k=>k.slice(0,2)===m).sort();
  return `<div class="hol-list"><div class="sec-t" style="margin:10px 0 6px">${ic('flame',16)} Feriados de ${MONTHS[calM]}</div>`+(l.map(k=>{const d=+k.slice(3),h=HOL[k],wd=WDS[new Date(2027,calM,d).getDay()];return `<button class="hol-row" onclick="A.calSelect('2027-${k}')"><span class="dn">${d}</span><span class="grow">${esc(h.n)}<br><small>${wd} · ${HOLT[h.t]}</small></span></button>`}).join('')||'<p class="muted">Sem feriados neste mês.</p>')+`<div class="hol-leg"><span><i style="background:#ffc857"></i>Nacional/facultativo</span><span><i style="background:#5eead4"></i>Regional PE/Recife</span><span><i style="background:#b79cff"></i>Caruaru</span><span><i style="background:var(--neon)"></i>Comemorativa</span></div></div>`;
}
let calM=0,calSel='2027-01-01';
function initCal(){
  const t=new Date();
  if(t.getFullYear()===2027){calM=t.getMonth();calSel=todayStr()}
  else{
    const ne=S.events.filter(e=>e.date.startsWith('2027')).sort((a,b)=>a.date.localeCompare(b.date))[0];
    if(ne){calSel=ne.date;calM=parseInt(ne.date.slice(5,7),10)-1}
  }
}
A.calMove=function(d){
  calM=Math.max(0,Math.min(11,calM+d));
  if(parseInt(calSel.slice(5,7),10)-1!==calM)calSel='2027-'+pad(calM+1)+'-01';
  renderCalendar();renderMascots();
};
A.calSelect=function(d){calSel=d;renderCalendar();renderMascots()};
function renderCalendar(){
  const first=new Date(2027,calM,1).getDay(),days=new Date(2027,calM+1,0).getDate(),today=todayStr();
  let cells='';
  for(let i=0;i<first;i++)cells+='<button class="d e" tabindex="-1"></button>';
  for(let d=1;d<=days;d++){
    const ds='2027-'+pad(calM+1)+'-'+pad(d),evs=eventsOn(ds),hol=HOL[pad(calM+1)+'-'+pad(d)];
    const wd=(first+d-1)%7,isWknd=(wd===0||wd===6);
    const dotsHtml=evs.slice(0,3).map(e=>`<span class="dot ${e.prio==='urgente'?'u':(e.prio==='importante'?'i':'')}"></span>`).join('');
    cells+=`<button class="d ${isWknd?'wknd':''} ${hol?'hol-'+hol.t:''} ${ds===today?'today':''} ${ds===calSel?'sel':''}" title="${hol?esc(hol.n):''}" onclick="A.calSelect('${ds}')"><span>${d}</span>${hol?'<i class="hmk"></i>':''}${dotsHtml?`<span class="dots">${dotsHtml}</span>`:''}</button>`;
  }
  const sd=calSel.split('-'),sdate=new Date(+sd[0],+sd[1]-1,+sd[2]);
  const dayEvs=eventsOn(calSel).sort((a,b)=>(a.time||'').localeCompare(b.time||''));
  const hol=HOL[sd[1]+'-'+sd[2]];
  const up=S.events.map(e=>Object.assign({},e,{nextDate:nextEventOccurrence(e)})).filter(e=>e.nextDate).sort((a,b)=>(a.nextDate+(a.time||'')).localeCompare(b.nextDate+(b.time||''))).slice(0,5);
  const recLbl={daily:'Diário',weekly:'Semanal',monthly:'Mensal'};
  $('#tab-calendar').innerHTML=`<div class="grid2">
  <section class="glass pad">
   <div class="cal-top">
     <div class="cal-m-title"><h3>${MONTHS[calM]}</h3><span class="cal-yr">2027</span></div>
     <div class="row" style="gap:6px">
       <button class="btn sm" onclick="initCal();renderCalendar();renderMascots()">Hoje</button>
       <button class="icon-btn sm" onclick="A.calMove(-1)" ${calM===0?'disabled style="opacity:.3"':''} aria-label="Mês anterior">${ic('chevL',18)}</button>
       <button class="icon-btn sm" onclick="A.calMove(1)" ${calM===11?'disabled style="opacity:.3"':''} aria-label="Próximo mês">${ic('chevR',18)}</button>
     </div>
   </div>
   <div class="cal-months">${MONTHS.map((m,i)=>`<button class="${i===calM?'on':''}" onclick="calM=${i};A.calMove(0)">${m.slice(0,3)}</button>`).join('')}</div>
   <div class="cal-h">${WDS.map(w=>`<span>${w}</span>`).join('')}</div>
   <div class="cal" id="cal-grid">${cells}</div>
   ${holListHTML()}
  </section>
  <div class="col">
   <section class="glass pad">
    <div class="cal-day-head">
      <div class="cal-day-num">${+sd[2]}</div>
      <div class="grow">
        <h3 style="margin:0">${WD[sdate.getDay()]}</h3>
        <small class="muted">${+sd[2]} de ${MONTHS[+sd[1]-1]} de 2027</small>
      </div>
    </div>
    ${hol?`<div class="hol-tag hol-${hol.t}" style="margin:0 0 12px;padding:8px 12px;border-radius:12px;background:rgba(255,255,255,.045)">${esc(HOLT[hol.t])}: ${esc(hol.n)}</div>`:''}
    ${dayEvs.map(e=>`<div class="ev-card p-${e.prio||'normal'}">
      <span class="ev-time">${esc(e.time||'--:--')}</span>
      <div class="grow"><b>${esc(e.title)}</b><small class="prio-${e.prio}" style="display:block">${esc(e.cat)} · ${esc(e.prio)}${e.recur&&e.recur!=='none'?' · '+recLbl[e.recur]:''}</small></div>
      <button class="icon-btn sm" onclick="A.editEvent('${e.id}')" aria-label="Editar">${ic('edit',15)}</button>
      <button class="icon-btn sm" onclick="A.delEvent('${e.id}')" aria-label="Remover">${ic('trash',15)}</button>
    </div>`).join('')||'<p class="muted">Nenhum compromisso neste dia.</p>'}
    <div style="margin-top:14px;padding-top:12px;border-top:1px solid rgba(255,255,255,.07)"><div class="grid2s" style="margin:0 0 10px"><input id="ev-time" type="time" class="in mono" value="09:00"><select id="ev-cat" class="in"><option>Pessoal</option><option>Trabalho</option><option>Reunião</option><option>Saúde</option><option>Financeiro</option><option>Outro</option></select></div>
    <input id="ev-title" class="in" placeholder="Título do compromisso">
    <div class="grid2s" style="margin:10px 0 0"><select id="ev-prio" class="in"><option value="normal">Normal</option><option value="importante">Importante</option><option value="urgente">Urgente</option></select><select id="ev-recur" class="in"><option value="none">Sem repetição</option><option value="daily">Diário</option><option value="weekly">Semanal</option><option value="monthly">Mensal</option></select></div>
    <button class="btn primary full" style="margin-top:12px" onclick="A.addEvent()">${ic('plus',16)} Adicionar evento</button></div>
   </section>
   <section class="glass pad"><div class="sec-t">${ic('timer',16)} Próximos eventos</div>
    ${up.map(e=>{const dt=e.nextDate||e.date;const dLeft=daysTo(dt);const dLbl=dLeft===0?'Hoje':(dLeft===1?'Amanhã':dLeft+'d');return `<div class="li"><div class="grow"><b>${esc(e.title)}</b><small>${fmtDate(dt)} ${esc(e.time||'')}</small></div><span class="badge ${dLeft<=7?'warn':''} mono">${dLbl}</span></div>`;}).join('')||'<p class="muted">Sem eventos futuros.</p>'}
   </section>
  </div></div>`;
  let sx=null;const g=$('#cal-grid');
  g.addEventListener('touchstart',e=>{sx=e.touches[0].clientX},{passive:true});
  g.addEventListener('touchend',e=>{if(sx==null)return;const dx=e.changedTouches[0].clientX-sx;sx=null;if(Math.abs(dx)>55)A.calMove(dx<0?1:-1)},{passive:true});
}
A.editEvent=function(id){
  const e=S.events.find(x=>x.id===id);if(!e)return;
  sheet(`<h3>Editar evento</h3>
  <label class="lb">Título</label><input id="eev-t" class="in" value="${esc(e.title)}">
  <div class="grid2s" style="margin:10px 0 0"><div><label class="lb">Data</label><input id="eev-d" type="date" class="in mono" value="${e.date}"></div><div><label class="lb">Hora</label><input id="eev-h" type="time" class="in mono" value="${e.time||'09:00'}"></div></div>
  <div class="grid2s" style="margin:10px 0 0"><div><label class="lb">Categoria</label><select id="eev-c" class="in">${['Pessoal','Trabalho','Reunião','Saúde','Financeiro','Outro'].map(c=>`<option ${e.cat===c?'selected':''}>${c}</option>`).join('')}</select></div><div><label class="lb">Prioridade</label><select id="eev-p" class="in"><option value="normal" ${e.prio==='normal'?'selected':''}>Normal</option><option value="importante" ${e.prio==='importante'?'selected':''}>Importante</option><option value="urgente" ${e.prio==='urgente'?'selected':''}>Urgente</option></select></div></div>
  <label class="lb" style="margin-top:10px">Repetição</label><select id="eev-r" class="in"><option value="none" ${(e.recur||'none')==='none'?'selected':''}>Sem repetição</option><option value="daily" ${e.recur==='daily'?'selected':''}>Diário</option><option value="weekly" ${e.recur==='weekly'?'selected':''}>Semanal</option><option value="monthly" ${e.recur==='monthly'?'selected':''}>Mensal</option></select>
  <button class="btn primary full" style="margin-top:14px" onclick="A.saveEvent('${id}')">Salvar alterações</button>`);
};
A.saveEvent=function(id){
  const e=S.events.find(x=>x.id===id);if(!e)return;
  const t=val('eev-t').trim();if(!t){toast('Informe o título');return}
  e.title=t;e.date=val('eev-d')||e.date;e.time=val('eev-h')||e.time;e.cat=val('eev-c');e.prio=val('eev-p');e.recur=val('eev-r')||'none';
  save();closeSheet();renderCalendar();renderMascots();toast('Evento atualizado');
};
function eventsOn(ds){
  const t=new Date(ds+'T12:00:00');
  return S.events.filter(e=>{
    if(e.date===ds)return true;
    if(!e.recur||e.recur==='none'||ds<e.date)return false;
    const s=new Date(e.date+'T12:00:00');
    if(e.recur==='daily')return true;
    if(e.recur==='weekly')return s.getDay()===t.getDay();
    if(e.recur==='monthly')return s.getDate()===t.getDate();
    return false;
  });
}
A.addEvent=function(){
  const t=val('ev-title').trim();if(!t){toast('Informe o título');return}
  S.events.push({id:uid(),date:calSel,time:val('ev-time'),title:t,cat:val('ev-cat'),prio:val('ev-prio'),recur:val('ev-recur')||'none'});save();
  curiousLook();renderCalendar();renderMascots();
};
A.delEvent=function(id){S.events=S.events.filter(e=>e.id!==id);save();renderCalendar();renderMascots()};

/* Cérebro + Grafo Neural com pausa total fora da aba */
let brainMode='graph',vaultOpen=false,brainQ='';
const PAL=['#10B981','#34d399','#5eead4','#a3e635','#f5d08a','#ff2e93'];
const GR={nodes:[],edges:[],map:{},raf:0,w:0,h:0,dpr:1,drag:null,ctx:null};

const MEM_TPL={
  reuniao:{title:'Ata de Reunião — '+fmtDate(todayStr()),cat:'Projetos',tags:'reuniao, ata',body:'Participantes:\n\nPauta:\n• \n\nDecisões:\n• \n\nPróximos passos:\n• '},
  ideia:{title:'Ideia: ',cat:'Ideias',tags:'ideia, negocio',body:'Problema que resolve:\n\nSolução:\n\nPúblico-alvo:\n\nPrimeiro teste barato:\n'},
  projeto:{title:'Projeto: ',cat:'Projetos',tags:'projeto, metas',body:'Objetivo:\n\nEtapas:\n1. \n2. \n3. \n\nPrazo estimado:\n'},
  check:{title:'Checklist — ',cat:'Regras Pessoais',tags:'checklist, lista',body:'[ ] Item 1\n[ ] Item 2\n[ ] Item 3'}
};
A.applyMemTpl=function(p,k){
  const t=MEM_TPL[k];if(!t)return;
  const ti=$('#'+p+'title'),bo=$('#'+p+'body'),ca=$('#'+p+'cat'),tg=$('#'+p+'tags');
  if(ti)ti.value=t.title;if(bo)bo.value=t.body;if(ca)ca.value=t.cat;if(tg)tg.value=t.tags;
  if(ti)ti.focus();
};
function memFormHTML(p,m){
  m=m||{};
  const others=S.brain.filter(x=>!x.secret&&x.id!==m.id);
  const tplBar=m.id?'':`<div class="chips" style="margin-bottom:10px"><button type="button" class="chip" onclick="A.applyMemTpl('${p}','reuniao')">Ata de Reunião</button><button type="button" class="chip" onclick="A.applyMemTpl('${p}','ideia')">Ideia de Negócio</button><button type="button" class="chip" onclick="A.applyMemTpl('${p}','projeto')">Projeto</button><button type="button" class="chip" onclick="A.applyMemTpl('${p}','check')">Checklist</button></div>`;
  return `${tplBar}<label class="lb">Título</label><input id="${p}title" class="in" value="${esc(m.title||'')}">
  <label class="lb" style="margin-top:10px">Conteúdo</label><textarea id="${p}body" class="in">${esc(m.body||'')}</textarea>
  <div class="grid2s" style="margin:10px 0 0"><div><label class="lb">Categoria</label><select id="${p}cat" class="in">${MEM_CATS.map(c=>`<option ${m.cat===c?'selected':''}>${c}</option>`).join('')}</select></div><div><label class="lb">Tags (vírgula)</label><input id="${p}tags" class="in" value="${esc((m.tags||[]).join(', '))}"></div></div>
  ${others.length?`<label class="lb" style="margin-top:10px">Ligar a memórias existentes (múltipla escolha)</label><select id="${p}links" class="in" multiple size="3">${others.map(o=>`<option value="${o.id}" ${(m.links||[]).indexOf(o.id)>=0?'selected':''}>${esc(o.title)}</option>`).join('')}</select>`:''}
  ${m.id?'':`<label class="row" style="margin-top:12px;min-height:44px"><input type="checkbox" id="${p}secret" ${vaultOpen?'':'disabled'}> <span>${ic('lock',16)} Guardar no Cofre PIN ${vaultOpen?'':'(desbloqueie o cofre abaixo)'}</span></label>`}`;
}
function readMemForm(p){
  const sel=document.getElementById(p+'links');
  const sc=document.getElementById(p+'secret');
  return {title:val(p+'title').trim(),body:val(p+'body').trim(),cat:val(p+'cat'),tags:val(p+'tags').split(',').map(s=>s.trim()).filter(Boolean),links:sel?Array.from(sel.selectedOptions).map(o=>o.value):[],secret:!!(sc&&sc.checked)};
}
A.addMem=function(){
  const f=readMemForm('mn-');if(!f.title){toast('Informe um título');return}
  if(!f.tags.length)f.tags=keywords(f.title+' '+f.body).slice(0,3);
  addMemory(f);setMood('celebrate',1500);render();
};
A.setBrainMode=function(m){brainMode=m;renderBrain();renderMascots()};
A.brainSearch=function(v){brainQ=v;if(!speaking&&v.trim())setMood('searching',1600);const b=$('#blist');if(b)b.innerHTML=brainListHTML()};

function memCardHTML(m,vault){
  return `<div class="card-mem"><div class="between"><h4>${vault?ic('lock',14)+' ':''}${esc(m.title)}</h4><span class="chip tag">${esc(m.cat)}</span></div>
  ${vault?`<p class="mono" id="sv-${m.id}">••••••••</p>`:`<p>${esc((m.body||'').slice(0,160))}${(m.body||'').length>160?'…':''}</p>`}
  <div class="row wrap" style="gap:6px;margin-bottom:10px">${(m.tags||[]).map(t=>`<span class="chip tag">#${esc(t)}</span>`).join('')}</div>
  <div class="row wrap" style="gap:8px">
   ${vault?`<button class="btn sm" onclick="A.reveal('${m.id}')">${ic('eye',16)} Ver</button>`:''}
   <button class="btn sm" onclick="A.copyMem('${m.id}')">${ic('copy',16)} Copiar</button>
   <button class="btn sm" onclick="openMemory('${m.id}')">${ic('edit',16)} Abrir</button>
   <button class="btn sm danger" onclick="A.delMem('${m.id}')">${ic('trash',16)}</button></div></div>`;
}
function brainListHTML(){
  const q=norm(brainQ);
  const list=S.brain.filter(m=>!m.secret&&(!q||norm(m.title+' '+m.body+' '+(m.tags||[]).join(' ')+' '+m.cat).includes(q)));
  return list.map(m=>memCardHTML(m,false)).join('')||'<p class="muted">Nenhuma memória encontrada.</p>';
}
function vaultHTML(){
  if(!S.pin)return `<p class="muted">Proteja chaves Pix e senhas com um PIN de 4 dígitos.</p><div class="pinrow"><input id="pin-new" class="in mono" type="password" inputmode="numeric" maxlength="4" placeholder="Novo PIN (4 dígitos)"><button class="btn primary" onclick="A.createPin()">Criar</button></div>`;
  if(!vaultOpen)return `<div class="pinrow"><input id="pin-in" class="in mono" type="password" inputmode="numeric" maxlength="4" placeholder="PIN"><button class="btn primary" onclick="A.unlockPin()">${ic('unlock',16)} Abrir</button></div>`;
  const secs=S.brain.filter(m=>m.secret);
  return `<div class="between" style="margin-bottom:10px"><span class="badge ok">Cofre aberto</span><button class="btn sm" onclick="A.lockVault()">${ic('lock',16)} Trancar</button></div>`+(secs.map(m=>memCardHTML(m,true)).join('')||'<p class="muted">Cofre vazio. Marque "Guardar no Cofre PIN" ao criar uma memória.</p>');
}
A.createPin=async function(){const p=val('pin-new');if(!/^\d{4}$/.test(p)){toast('O PIN deve ter 4 dígitos');return}S.pin=await sha256(p+'|nexus-pin');vaultOpen=true;save();renderBrain();renderMascots();toast('PIN criado')};
A.unlockPin=async function(){const p=val('pin-in');if((await sha256(p+'|nexus-pin'))===S.pin){vaultOpen=true;renderBrain();renderMascots()}else{toast('PIN incorreto')}};
A.lockVault=function(){vaultOpen=false;renderBrain();renderMascots()};
A.reveal=function(id){const m=S.brain.find(x=>x.id===id),e=$('#sv-'+id);if(!m||!e)return;e.textContent=e.dataset.on?'••••••••':(m.body||'(vazio)');e.dataset.on=e.dataset.on?'':'1'};
A.copyMem=function(id){const m=S.brain.find(x=>x.id===id);if(m)copyText(m.body||m.title)};
A.delMem=function(id){
  S.brain=S.brain.filter(m=>m.id!==id);S.brain.forEach(m=>{m.links=(m.links||[]).filter(l=>l!==id)});save();closeSheet();renderBrain();renderMascots();
};
A.exportBrain=function(kind){
  const mems=S.brain.filter(m=>!m.secret);
  const byId={};mems.forEach(m=>{byId[m.id]=m});
  const rel=m=>{const out=(m.links||[]).filter(l=>byId[l]).map(l=>({id:l,title:byId[l].title,type:'linked'}));mems.forEach(o=>{if((o.links||[]).indexOf(m.id)>=0&&!out.some(x=>x.id===o.id))out.push({id:o.id,title:o.title,type:'linked'})});return out};
  if(kind==='jsonl'){
    const lines=[JSON.stringify({type:'meta',assistant:activeName(),owner:S.profile.name||null,exported:new Date().toISOString(),note:'Memórias do cofre PIN não são exportadas.'})];
    mems.forEach(m=>lines.push(JSON.stringify({type:'memory',id:m.id,title:m.title,content:m.body,category:m.cat,tags:m.tags,relations:rel(m)})));
    dl('nexus-cerebro-'+todayStr()+'.jsonl',lines.join('\n'),'application/x-ndjson');
  }else{
    let md='# Cérebro de '+activeName()+'\n\n';
    MEM_CATS.forEach(c=>{const l=mems.filter(m=>m.cat===c);if(!l.length)return;md+='## '+c+'\n\n';l.forEach(m=>{md+='### '+m.title+'\n'+(m.body?m.body+'\n':'')+((m.tags||[]).length?'\nTags: '+m.tags.map(t=>'#'+t).join(' ')+'\n':'')+(rel(m).length?'\nRelações: '+rel(m).map(r=>'[['+r.title+']]').join(', ')+'\n':'')+'\n'});});
    dl('nexus-cerebro-'+todayStr()+'.md',md,'text/markdown');
  }
  toast('Cérebro exportado');
};

function renderBrain(){
  const el=$('#tab-brain');
  el.innerHTML=`<div class="seg"><button class="${brainMode==='graph'?'on':''}" onclick="A.setBrainMode('graph')">Grafo neural</button><button class="${brainMode==='list'?'on':''}" onclick="A.setBrainMode('list')">Lista e Cofre</button></div>
  ${brainMode==='graph'?`<section class="gwrap"><canvas id="bgraph"></canvas></section><p class="muted" style="text-align:center;margin:0">Toque em um nó para ver detalhes. Arraste para reorganizar. Pausado automaticamente fora desta aba.</p>
  <details class="glass pad"><summary style="min-height:44px;display:flex;align-items:center;cursor:pointer;font-weight:700">${ic('plus',16)}&nbsp; Nova memória</summary>${memFormHTML('mn-')}<button class="btn primary full" style="margin-top:12px" onclick="A.addMem()">Salvar memória</button></details>`
  :`<div class="grid2"><div class="col">
   <section class="glass pad"><div class="row"><span style="color:var(--muted)">${ic('search')}</span><input class="in" placeholder="Buscar memórias, tags..." value="${esc(brainQ)}" oninput="A.brainSearch(this.value)"></div></section>
   <section class="glass pad"><div class="sec-t">${ic('brain',16)} Memórias</div><div id="blist">${brainListHTML()}</div></section></div>
   <div class="col"><section class="glass pad"><div class="sec-t">${ic('plus',16)} Nova memória</div>${memFormHTML('mn-')}<button class="btn primary full" style="margin-top:12px" onclick="A.addMem()">Salvar memória</button></section>
   <section class="glass pad"><div class="sec-t">${ic('lock',16)} Cofre PIN</div>${vaultHTML()}</section></div></div>`}
  <section class="glass pad"><div class="sec-t">${ic('download',16)} Exportar Cérebro para IA</div><div class="row wrap"><button class="btn grow" onclick="A.exportBrain('jsonl')">${ic('file',16)} JSONL</button><button class="btn grow" onclick="A.exportBrain('md')">${ic('file',16)} Markdown</button></div></section>`;
  if(brainMode==='graph'&&curTab==='brain'&&!isIdleMode&&!document.hidden)startGraph();else stopGraph();
}

function openMemory(id){
  const m=S.brain.find(x=>x.id===id);if(!m)return;
  if(!speaking)setMood('reading',2200);
  const fwd=(m.links||[]).map(l=>S.brain.find(x=>x.id===l)).filter(x=>x&&!x.secret);
  const back=S.brain.filter(x=>!x.secret&&(x.links||[]).indexOf(m.id)>=0&&fwd.indexOf(x)<0);
  const conns=fwd.concat(back);
  const others=S.brain.filter(x=>!x.secret&&x.id!==m.id&&conns.indexOf(x)<0);
  sheet(`<h3>${esc(m.title)}</h3><span class="chip tag">${esc(m.cat)}</span>
  <p style="white-space:pre-wrap;margin:14px 0">${esc(m.body)||'<span class="muted">Sem conteúdo</span>'}</p>
  <div class="row wrap" style="gap:6px">${(m.tags||[]).map(t=>`<span class="chip tag">#${esc(t)}</span>`).join('')}</div>
  <div class="sec-t" style="margin-top:16px">${ic('link',16)} Conexões</div>
  <div class="row wrap" style="gap:6px">${conns.map(c=>`<button class="chip" onclick="openMemory('${c.id}')">${esc(c.title)}</button>`).join('')||'<span class="muted">Sem conexões ainda.</span>'}</div>
  ${others.length?`<div class="row" style="margin-top:12px"><select id="cn-sel" class="in">${others.map(o=>`<option value="${o.id}">${esc(o.title)}</option>`).join('')}</select><button class="btn" onclick="A.connectMem('${m.id}')">${ic('link',16)} Ligar</button></div>`:''}
  <div class="row wrap" style="margin-top:16px"><button class="btn grow" onclick="A.copyMem('${m.id}')">${ic('copy',16)} Copiar</button><button class="btn grow" onclick="A.editMem('${m.id}')">${ic('edit',16)} Editar</button><button class="btn danger grow" onclick="A.delMem('${m.id}')">${ic('trash',16)} Apagar</button></div>`);
}
A.connectMem=function(id){const m=S.brain.find(x=>x.id===id),t=val('cn-sel');if(!m||!t)return;if(m.links.indexOf(t)<0)m.links.push(t);save();openMemory(id);if(curTab==='brain'&&brainMode==='graph')buildGraph()};
A.editMem=function(id){
  const m=S.brain.find(x=>x.id===id);if(!m)return;
  sheet(`<h3>Editar memória</h3>${memFormHTML('me-',m)}<button class="btn primary full" style="margin-top:14px" onclick="A.saveMem('${id}')">Salvar</button>`);
};
A.saveMem=function(id){
  const m=S.brain.find(x=>x.id===id);if(!m)return;
  const f=readMemForm('me-');if(!f.title){toast('Informe um título');return}
  m.title=f.title;m.body=f.body;m.cat=f.cat;m.tags=f.tags;
  const keep=(m.links||[]).filter(l=>{const o=S.brain.find(x=>x.id===l);return o&&o.secret});
  m.links=Array.from(new Set(keep.concat(f.links)));
  save();closeSheet();renderBrain();renderMascots();
};
function openCat(c){
  const l=S.brain.filter(m=>!m.secret&&m.cat===c);
  sheet(`<h3>${esc(c)}</h3>`+(l.map(m=>`<button class="chip" style="margin:0 6px 6px 0" onclick="openMemory('${m.id}')">${esc(m.title)}</button>`).join('')||'<p class="muted">Nenhuma memória nesta categoria ainda.</p>'));
}

/* Grafo Neural */
function buildGraph(){
  const old=GR.map||{},nodes=[],edges=[],cx=GR.w/2,cy=GR.h/2;
  const place=(id,x,y)=>old[id]?{x:old[id].x,y:old[id].y}:{x:x,y:y};
  nodes.push(Object.assign({id:'c',type:'c',label:activeName(),r:22,vx:0,vy:0},{x:cx,y:cy}));
  MEM_CATS.forEach((c,i)=>{
    const a=i/MEM_CATS.length*Math.PI*2,p=place('cat:'+c,cx+Math.cos(a)*90,cy+Math.sin(a)*90);
    nodes.push({id:'cat:'+c,type:'cat',label:c,r:13,x:p.x,y:p.y,vx:0,vy:0,ci:i});
    edges.push({a:'c',b:'cat:'+c,k:'base'});
  });
  const mems=S.brain.filter(m=>!m.secret);
  mems.forEach(m=>{
    let ci=MEM_CATS.indexOf(m.cat);if(ci<0)ci=4;
    const a=ci/MEM_CATS.length*Math.PI*2+(Math.random()-.5)*.8,p=place(m.id,cx+Math.cos(a)*(GR.w*.3),cy+Math.sin(a)*(GR.h*.3));
    nodes.push({id:m.id,type:'mem',label:m.title,r:8,x:p.x,y:p.y,vx:0,vy:0,ci:ci,mem:m});
    edges.push({a:'cat:'+MEM_CATS[ci],b:m.id,k:'cat'});
  });
  const seen={};
  mems.forEach(m=>{(m.links||[]).forEach(l=>{const o=mems.find(x=>x.id===l);if(!o)return;const key=[m.id,l].sort().join('|');if(seen[key])return;seen[key]=1;edges.push({a:m.id,b:l,k:'link'})})});
  if(mems.length<=150){
    const kw=mems.map(m=>({m:m,k:new Set(keywords(m.title+' '+(m.tags||[]).join(' ')+' '+m.body).concat((m.tags||[]).map(t=>norm(t))))}));
    for(let i=0;i<kw.length;i++)for(let j=i+1;j<kw.length;j++){
      const key=[kw[i].m.id,kw[j].m.id].sort().join('|');if(seen[key])continue;
      let hit=false;kw[i].k.forEach(w=>{if(kw[j].k.has(w))hit=true});
      if(hit){seen[key]=1;edges.push({a:kw[i].m.id,b:kw[j].m.id,k:'auto'})}
    }
  }
  GR.nodes=nodes;GR.edges=edges;GR.map={};nodes.forEach(n=>{GR.map[n.id]=n});
}
function startGraph(){
  if(curTab!=='brain'||brainMode!=='graph'||isIdleMode||document.hidden){stopGraph();return}
  const cv=$('#bgraph');if(!cv)return;
  stopGraph();
  const wrap=cv.parentElement;
  GR.dpr=window.devicePixelRatio||1;GR.w=wrap.clientWidth||340;GR.h=wrap.clientHeight||420;
  cv.width=GR.w*GR.dpr;cv.height=GR.h*GR.dpr;GR.ctx=cv.getContext('2d');GR.ctx.setTransform(GR.dpr,0,0,GR.dpr,0,0);
  GR.map={};buildGraph();
  const pos=e=>{const r=cv.getBoundingClientRect();return {x:e.clientX-r.left,y:e.clientY-r.top}};
  const hit=p=>{for(let i=GR.nodes.length-1;i>=0;i--){const n=GR.nodes[i];if(Math.hypot(n.x-p.x,n.y-p.y)<=n.r+12)return n}return null};
  cv.onpointerdown=e=>{const p=pos(e),n=hit(p);if(n){GR.drag={node:n,sx:p.x,sy:p.y,moved:false};try{cv.setPointerCapture(e.pointerId)}catch(_){}}};
  cv.onpointermove=e=>{const d=GR.drag;if(!d)return;const p=pos(e);if(Math.hypot(p.x-d.sx,p.y-d.sy)>6)d.moved=true;if(d.moved&&d.node.type!=='c'){d.node.x=p.x;d.node.y=p.y}};
  cv.onpointerup=cv.onpointercancel=()=>{const d=GR.drag;GR.drag=null;if(d&&!d.moved)A.nodeTap(d.node)};
  if(!GR._rz){
    GR._rz=true;
    window.addEventListener('resize',()=>{
      const c2=$('#bgraph');
      if(!c2||curTab!=='brain'||brainMode!=='graph')return;
      const w2=c2.parentElement;
      GR.dpr=window.devicePixelRatio||1;GR.w=w2.clientWidth||340;GR.h=w2.clientHeight||420;
      c2.width=GR.w*GR.dpr;c2.height=GR.h*GR.dpr;GR.ctx=c2.getContext('2d');GR.ctx.setTransform(GR.dpr,0,0,GR.dpr,0,0);
    });
  }
  GR.raf=requestAnimationFrame(graphLoop);
}
function stopGraph(){if(GR.raf){cancelAnimationFrame(GR.raf);GR.raf=0}GR.drag=null}
A.nodeTap=function(n){
  if(n.type==='mem')openMemory(n.id);
  else if(n.type==='cat')openCat(n.label);
  else toast(activeName()+': '+S.brain.filter(m=>!m.secret).length+' memórias conectadas');
};
function graphLoop(){
  if(!GR.raf||curTab!=='brain'||brainMode!=='graph'||isIdleMode||document.hidden){stopGraph();return}
  if(!document.getElementById('bgraph')){stopGraph();return}
  stepGraph();drawGraph();
  GR.raf=requestAnimationFrame(graphLoop);
}
function stepGraph(){
  const n=GR.nodes,map=GR.map,mn=Math.min(GR.w,GR.h);
  for(let i=0;i<n.length;i++)for(let j=i+1;j<n.length;j++){
    const a=n[i],b=n[j];let dx=a.x-b.x,dy=a.y-b.y;const d2=dx*dx+dy*dy+.01;if(d2>48000)continue;
    const d=Math.sqrt(d2),f=(a.type==='mem'&&b.type==='mem'?1500:2800)/d2;dx/=d;dy/=d;
    a.vx+=dx*f;a.vy+=dy*f;b.vx-=dx*f;b.vy-=dy*f;
  }
  GR.edges.forEach(e=>{
    const a=map[e.a],b=map[e.b];if(!a||!b)return;
    const dx=b.x-a.x,dy=b.y-a.y,d=Math.sqrt(dx*dx+dy*dy)||1;
    const rest=e.k==='base'?mn*.26:e.k==='cat'?mn*.17:mn*.21,k=e.k==='auto'?.0012:.01,f=(d-rest)*k,fx=dx/d*f,fy=dy/d*f;
    a.vx+=fx;a.vy+=fy;b.vx-=fx;b.vy-=fy;
  });
  n.forEach(a=>{
    if(a.type==='c'){a.x+=(GR.w/2-a.x)*.15;a.y+=(GR.h/2-a.y)*.15;a.vx=a.vy=0;return}
    if(GR.drag&&GR.drag.node===a&&GR.drag.moved){a.vx=a.vy=0;return}
    a.vx+=(GR.w/2-a.x)*.0006;a.vy+=(GR.h/2-a.y)*.0006;
    a.vx*=.86;a.vy*=.86;a.x+=a.vx;a.y+=a.vy;
    const m=a.r+14;a.x=Math.max(m,Math.min(GR.w-m,a.x));a.y=Math.max(m,Math.min(GR.h-m,a.y));
  });
}
function drawGraph(){
  const c=GR.ctx,cs=getComputedStyle(document.body),neon=cs.getPropertyValue('--neon').trim()||'#00ff66',rgb=cs.getPropertyValue('--neon-rgb').trim()||'0,255,102';
  const t=performance.now();
  c.clearRect(0,0,GR.w,GR.h);
  GR.edges.forEach((e,i)=>{
    const a=GR.map[e.a],b=GR.map[e.b];if(!a||!b)return;
    c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);
    if(e.k==='auto'){c.setLineDash([4,5]);c.lineDashOffset=-t/60;c.strokeStyle='rgba('+rgb+',.3)'}
    else{c.setLineDash([]);c.strokeStyle='rgba('+rgb+(e.k==='link'?',.6)':',.32)')}
    c.lineWidth=e.k==='link'?1.6:1;c.stroke();c.setLineDash([]);
    if(i%2===0){const p=((t/2400)+i*.173)%1;c.beginPath();c.arc(a.x+(b.x-a.x)*p,a.y+(b.y-a.y)*p,2,0,7);c.fillStyle='rgba('+rgb+',.95)';c.shadowColor=neon;c.shadowBlur=8;c.fill();c.shadowBlur=0}
  });
  GR.nodes.forEach(n=>{
    const col=n.type==='c'?neon:PAL[n.ci%PAL.length];
    c.beginPath();c.arc(n.x,n.y,n.r+(n.type==='c'?Math.sin(t/500)*1.5:0),0,7);
    c.fillStyle=n.type==='mem'?col+'cc':col;c.shadowColor=col;c.shadowBlur=n.type==='mem'?10:18;c.fill();c.shadowBlur=0;
    if(n.type!=='mem'){c.lineWidth=2;c.strokeStyle='rgba(255,255,255,.5)';c.stroke()}
    c.fillStyle='#f0f6f3';c.textAlign='center';
    if(n.type==='c'){c.font='700 12px "Space Grotesk",sans-serif';c.fillText(n.label,n.x,n.y+n.r+15)}
    else if(n.type==='cat'){c.font='600 10px Inter,sans-serif';c.fillText(n.label,n.x,n.y+n.r+13)}
    else{c.font='9.5px Inter,sans-serif';c.globalAlpha=.88;c.fillText(n.label.length>16?n.label.slice(0,15)+'…':n.label,n.x,n.y+n.r+12);c.globalAlpha=1}
  });
}

/* Foco + Cronômetro */
const P={mode:'focus',left:1500,sw:0,laps:[],run:false,iv:null};
function fmtT(s){
  const h=Math.floor(s/3600),m=Math.floor((s%3600)/60),sec=s%60;
  return h>0?(pad(h)+':'+pad(m)+':'+pad(sec)):(pad(m)+':'+pad(sec));
}
let _audioCtx=null;
function beep(){
  if(S.muted)return;
  try{
    const AC=window.AudioContext||window.webkitAudioContext;
    if(!AC)return;
    if(!_audioCtx||_audioCtx.state==='closed')_audioCtx=new AC();
    if(_audioCtx.state==='suspended')_audioCtx.resume();
    const ac=_audioCtx;
    const tone=S.alarmTone||'chime';
    const seq=tone==='bell'?[[660,0,.35],[880,.28,.45]]
      :tone==='arcade'?[[523,0,.12],[659,.13,.12],[784,.26,.12],[1046,.4,.26]]
      :tone==='pulse'?[[740,0,.18],[740,.24,.18],[740,.48,.24]]
      :[[880,0,.2],[1174,.2,.3],[1318,.4,.35]];
    seq.forEach(([fr,d,dur])=>{
      const o=ac.createOscillator(),g=ac.createGain();
      o.type=tone==='arcade'?'square':(tone==='bell'?'triangle':'sine');
      o.frequency.value=fr;o.connect(g);g.connect(ac.destination);
      g.gain.setValueAtTime(.14,ac.currentTime+d);
      g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+d+dur);
      o.start(ac.currentTime+d);o.stop(ac.currentTime+d+dur+.03);
    });
  }catch(e){}
}
A.setAlarmTone=function(v){S.alarmTone=v;save();beep()};
function updatePomoUI(){
  const t=$('#pomo-time'),r=$('#pomo-ring'),l=$('#pomo-label'),b=$('#pomo-btn');
  const isSw=P.mode==='stopwatch';
  const valSec=isSw?P.sw:P.left;
  const total=P.mode==='focus'?1500:300;
  if(t){
    t.textContent=fmtT(valSec);
    t.style.fontSize=valSec>=3600?'30px':'';
  }
  if(r){
    const offset=isSw?(565*(1-((P.sw%60)/60))):(565*(1-P.left/total));
    r.setAttribute('stroke-dashoffset',String(offset));
  }
  if(l)l.textContent=isSw?'CRONÔMETRO':(P.mode==='focus'?'FOCO':'DESCANSO');
  if(b)b.innerHTML=(P.run?ic('pause',18)+' Pausar':ic('play',18)+' Iniciar');
  const bd=$('#fw-badge');if(bd){bd.textContent=fmtT(valSec);bd.classList.toggle('on',P.run)}
}
function pomoTick(){
  if(!P.run)return;
  const now=Date.now();
  if(P.mode==='stopwatch'){
    P.sw=Math.max(0,Math.floor((now-P.t0)/1000));
    updatePomoUI();
    return;
  }
  P.left=Math.max(0,Math.ceil((P.endAt-now)/1000));
  if(P.left<=0){
    clearInterval(P.iv);P.run=false;P.endAt=0;beep();
    P.mode=P.mode==='focus'?'break':'focus';P.left=P.mode==='focus'?1500:300;
    say(P.mode==='break'?'Foco concluído! Hora de descansar 5 minutos.':'Descanso encerrado. Vamos voltar ao foco!',true);
  }
  updatePomoUI();
}
function pomoToggle(){
  if(P.run){
    pomoTick();
    clearInterval(P.iv);P.run=false;
  }else{
    P.run=true;
    if(P.mode==='stopwatch')P.t0=Date.now()-(P.sw||0)*1000;
    else P.endAt=Date.now()+(P.left||1500)*1000;
    P.iv=setInterval(pomoTick,500);
    setMood('idle');
  }
  updatePomoUI();
}
A.pomoToggle=pomoToggle;
A.pomoReset=function(){
  clearInterval(P.iv);P.run=false;
  if(P.mode==='stopwatch'){P.sw=0;P.laps=[];renderFocus();renderMascots()}
  else{P.left=P.mode==='focus'?1500:300;updatePomoUI()}
};
A.pomoLap=function(){
  if(P.mode!=='stopwatch')return;
  P.laps.unshift(fmtT(P.sw));
  if(P.laps.length>20)P.laps.pop();
  renderFocus();renderMascots();
};
A.pomoMode=function(m){
  clearInterval(P.iv);P.run=false;P.mode=m;
  if(m==='focus')P.left=1500;else if(m==='break')P.left=300;
  renderFocus();renderMascots();
};

function streak(h){
  const set=new Set(h.days);let d=new Date();
  if(!set.has(todayStr(d)))d.setDate(d.getDate()-1);
  let n=0;while(set.has(todayStr(d))){n++;d.setDate(d.getDate()-1)}
  return n;
}
function renderFocus(){
  const t=todayStr();
  const rems=S.reminders.slice().sort((a,b)=>(a.done-b.done)||a.when.localeCompare(b.when));
  const d0=new Date();d0.setHours(d0.getHours()+1);
  $('#tab-focus').innerHTML=`<div class="grid2">
  <div class="col">
  <section class="glass pad pomo"><div class="sec-t" style="margin:0">${ic('timer',16)} Foco e Cronômetro</div>
   <div class="seg" style="width:100%"><button class="${P.mode==='focus'?'on':''}" onclick="A.pomoMode('focus')">Foco 25</button><button class="${P.mode==='break'?'on':''}" onclick="A.pomoMode('break')">Descanso 5</button><button class="${P.mode==='stopwatch'?'on':''}" onclick="A.pomoMode('stopwatch')">Cronômetro</button></div>
   <div class="ring-w"><svg width="200" height="200" viewBox="0 0 200 200"><circle cx="100" cy="100" r="90" fill="none" stroke="rgba(255,255,255,.08)" stroke-width="10"/><circle id="pomo-ring" cx="100" cy="100" r="90" fill="none" stroke="var(--neon)" stroke-width="10" stroke-linecap="round" stroke-dasharray="565" stroke-dashoffset="0" style="filter:drop-shadow(0 0 8px var(--neon))"/></svg>
   <div class="ring-t"><span id="pomo-time">25:00</span><small id="pomo-label">FOCO</small></div></div>
   <div class="row wrap" style="justify-content:center"><button id="pomo-btn" class="btn primary" onclick="A.pomoToggle()"></button>${P.mode==='stopwatch'?`<button class="btn" onclick="A.pomoLap()">${ic('plus',18)} Volta</button>`:''}<button class="btn" onclick="A.pomoReset()">${ic('refresh',18)} Reiniciar</button></div>
   ${P.mode==='stopwatch'&&P.laps.length?`<div style="width:100%;max-height:130px;overflow-y:auto;margin-top:4px">${P.laps.map((lp,i)=>`<div class="li" style="padding:6px 0"><small>Volta ${P.laps.length-i}</small><span class="grow"></span><b class="mono">${lp}</b></div>`).join('')}</div>`:''}</section>
  <section class="glass pad"><div class="sec-t">${ic('flame',16)} Hábitos diários</div>
   ${S.habits.map(h=>{const on=h.days.indexOf(t)>=0;return `<div class="li"><button class="chk ${on?'on':''}" onclick="A.toggleHabit('${h.id}')" aria-label="Marcar hábito">${ic('check',22)}</button><div class="grow"><b>${esc(h.name)}</b><small>${h.days.length} dias no total</small></div><span class="streak">${ic('flame',18)} ${streak(h)}</span><button class="icon-btn sm" onclick="A.delHabit('${h.id}')" aria-label="Remover">${ic('trash',16)}</button></div>`}).join('')||'<p class="muted">Crie hábitos e mantenha sua ofensiva.</p>'}
   <div class="row" style="margin-top:10px"><input id="h-name" class="in" placeholder="Novo hábito (ex.: Beber água)"><button class="icon-btn primary" onclick="A.addHabit()" aria-label="Adicionar">${ic('plus',22)}</button></div></section>
  </div>
  <section class="glass pad"><div class="sec-t">${ic('bell',16)} Lembretes</div>
   ${rems.map(r=>`<div class="li"><button class="chk ${r.done?'on':''}" onclick="A.toggleRem('${r.id}')" aria-label="Concluir">${ic('check',22)}</button><div class="grow"><b class="${r.done?'done-t':''}">${esc(r.text)}</b><small>${fmtDate(r.when)} ${esc(r.when.slice(11,16))}${r.recur&&r.recur!=='none'?' · '+r.recur:''}</small></div><button class="icon-btn sm" onclick="A.editRem('${r.id}')" aria-label="Editar">${ic('edit',15)}</button><button class="icon-btn sm" onclick="A.delRem('${r.id}')" aria-label="Remover">${ic('trash',16)}</button></div>`).join('')||'<p class="muted">Nenhum lembrete.</p>'}
   <input id="rm-text" class="in" style="margin-top:12px" placeholder="O que lembrar?">
   <div class="grid2s" style="margin:10px 0 0"><input id="rm-when" type="datetime-local" class="in mono" value="${nowLocalISO(d0)}"><select id="rm-recur" class="in"><option value="none">Uma vez</option><option value="daily">Diário</option><option value="weekly">Semanal</option><option value="monthly">Mensal</option></select></div>
   <div class="between" style="margin-top:10px"><span class="muted" style="font-size:12.5px">Toque do alarme</span><select class="in" style="max-width:165px;min-height:38px;font-size:13px" onchange="A.setAlarmTone(this.value)"><option value="chime" ${(S.alarmTone||'chime')==='chime'?'selected':''}>Cristal</option><option value="bell" ${S.alarmTone==='bell'?'selected':''}>Sino suave</option><option value="pulse" ${S.alarmTone==='pulse'?'selected':''}>Pulso</option><option value="arcade" ${S.alarmTone==='arcade'?'selected':''}>Digital</option></select></div>
   <button class="btn primary full" style="margin-top:12px" onclick="A.addRem()">${ic('plus',16)} Adicionar lembrete</button></section>
  <section class="glass pad"><div class="between" style="margin-bottom:14px"><div class="sec-t" style="margin:0">${ic('check',16)} Lista de tarefas</div>${(S.todos||[]).some(x=>x.done)?`<button class="btn sm" onclick="A.clearTodos()">Limpar concluídas</button>`:''}</div>
   ${(S.todos||[]).map(td=>`<div class="li"><button class="chk ${td.done?'on':''}" onclick="A.toggleTodo('${td.id}')" aria-label="Concluir tarefa">${ic('check',22)}</button><div class="grow"><b class="${td.done?'done-t':''}">${esc(td.text)}</b></div><button class="icon-btn sm" onclick="A.delTodo('${td.id}')" aria-label="Remover">${ic('trash',16)}</button></div>`).join('')||'<p class="muted">Nenhuma tarefa avulsa. Use para compras ou pendências rápidas.</p>'}
   <div class="row" style="margin-top:10px"><input id="td-in" class="in" placeholder="Nova tarefa ou item..." onkeydown="if(event.key==='Enter')A.addTodo()"><button class="icon-btn primary" onclick="A.addTodo()" aria-label="Adicionar">${ic('plus',22)}</button></div></section>
  </div>`;
  updatePomoUI();
}
function nextRecurISO(iso,recur){
  const d=new Date(iso);
  if(isNaN(d.getTime()))return iso;
  if(recur==='daily')d.setDate(d.getDate()+1);
  else if(recur==='weekly')d.setDate(d.getDate()+7);
  else if(recur==='monthly')d.setMonth(d.getMonth()+1);
  return nowLocalISO(d);
}
A.addRem=function(){
  const t=val('rm-text').trim(),w=val('rm-when');if(!t||!w){toast('Informe texto e data');return}
  S.reminders.push({id:uid(),text:t,when:w.slice(0,16),recur:val('rm-recur')||'none',done:false});save();curiousLook();
  if('Notification' in window&&Notification.permission==='default')Notification.requestPermission();
  renderFocus();renderMascots();
};
A.toggleRem=function(id){
  const r=S.reminders.find(x=>x.id===id);if(!r)return;
  if(!r.done&&r.recur&&r.recur!=='none'){
    r.when=nextRecurISO(r.when,r.recur);r.notified=false;
    toast('Próximo lembrete agendado para '+fmtDate(r.when));
    setMood('celebrate',1600);
  }else{
    r.done=!r.done;
    if(r.done)setMood('celebrate',1600);
  }
  save();renderFocus();renderMascots();
};
A.editRem=function(id){
  const r=S.reminders.find(x=>x.id===id);if(!r)return;
  sheet(`<h3>Editar lembrete</h3>
  <label class="lb">Texto</label><input id="erm-t" class="in" value="${esc(r.text)}">
  <label class="lb" style="margin-top:10px">Data e hora</label><input id="erm-w" type="datetime-local" class="in mono" value="${r.when}">
  <label class="lb" style="margin-top:10px">Repetição</label><select id="erm-r" class="in"><option value="none" ${(r.recur||'none')==='none'?'selected':''}>Uma vez</option><option value="daily" ${r.recur==='daily'?'selected':''}>Diário</option><option value="weekly" ${r.recur==='weekly'?'selected':''}>Semanal</option><option value="monthly" ${r.recur==='monthly'?'selected':''}>Mensal</option></select>
  <button class="btn primary full" style="margin-top:14px" onclick="A.saveRem('${id}')">Salvar</button>`);
};
A.saveRem=function(id){
  const r=S.reminders.find(x=>x.id===id);if(!r)return;
  const t=val('erm-t').trim(),w=val('erm-w');if(!t||!w){toast('Informe texto e data');return}
  r.text=t;r.when=w.slice(0,16);r.recur=val('erm-r')||'none';r.notified=false;
  save();closeSheet();renderFocus();toast('Lembrete atualizado');
};
A.delRem=function(id){S.reminders=S.reminders.filter(r=>r.id!==id);save();renderFocus();renderMascots()};
A.addTodo=function(){const t=val('td-in').trim();if(!t)return;if(!S.todos)S.todos=[];S.todos.unshift({id:uid(),text:t,done:false});save();renderFocus()};
A.toggleTodo=function(id){const td=(S.todos||[]).find(x=>x.id===id);if(!td)return;td.done=!td.done;if(td.done)setMood('celebrate',1400);save();renderFocus()};
A.delTodo=function(id){S.todos=(S.todos||[]).filter(x=>x.id!==id);save();renderFocus()};
A.clearTodos=function(){S.todos=(S.todos||[]).filter(x=>!x.done);save();renderFocus()};
A.addHabit=function(){const n=val('h-name').trim();if(!n)return;S.habits.push({id:uid(),name:n,days:[]});save();renderFocus();renderMascots()};
A.toggleHabit=function(id){
  const h=S.habits.find(x=>x.id===id);if(!h)return;const t=todayStr(),i=h.days.indexOf(t);
  if(i>=0)h.days.splice(i,1);else{h.days.push(t);setMood('celebrate',1800)}
  save();renderFocus();renderMascots();
};
A.delHabit=function(id){S.habits=S.habits.filter(h=>h.id!==id);save();renderFocus();renderMascots()};
async function sendDeviceNotification(title,body,tag){
  if(!('Notification' in window))return false;
  if(Notification.permission==='default'){try{await Notification.requestPermission()}catch(_){}}
  if(Notification.permission!=='granted')return false;
  const iconSvg="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 128 128'%3E%3Crect width='128' height='128' rx='28' fill='%23040507'/%3E%3Ccircle cx='64' cy='64' r='44' fill='none' stroke='%2300FF66' stroke-width='6'/%3E%3Ctext x='64' y='76' text-anchor='middle' font-family='sans-serif' font-weight='bold' font-size='36' fill='%2300FF66'%3ENX%3C/text%3E%3C/svg%3E";
  const opts={body,tag:tag||'nexus-os',renotify:true,icon:iconSvg,badge:iconSvg,data:{url:'./'}};
  try{
    if('serviceWorker' in navigator){
      const reg=await navigator.serviceWorker.getRegistration();
      if(reg&&reg.showNotification){await reg.showNotification(title,opts);return true}
    }
    new Notification(title,opts);return true;
  }catch(_){return false}
}
function checkUpdateNotification(){
  const prev=localStorage.getItem('nexus_app_version');
  if(prev&&prev!==APP_VERSION){
    sendDeviceNotification(activeName()+' OS Atualizado (v'+APP_VERSION+')','Novos recursos de conta sincronizada, IA multi-ação e notificações ativas.','nexus-update');
    toast(activeName()+' atualizado para v'+APP_VERSION+'!',4500);
  }
  localStorage.setItem('nexus_app_version',APP_VERSION);
}
function runSmartDailyNotifications(){
  const now=new Date(),td=todayStr(now),hr=now.getHours();
  let meta={};try{meta=JSON.parse(localStorage.getItem(NOTIF_META_KEY)||'{}')}catch(_){}
  if(hr>=7&&meta.morningDate!==td){
    meta.morningDate=td;
    localStorage.setItem(NOTIF_META_KEY,JSON.stringify(meta));
    const loggedToday=S.loginStreak&&S.loginStreak.lastDate===td;
    if(!loggedToday){
      sendDeviceNotification('Bom dia! Faça seu login diário no '+activeName(),'Entre agora para manter sua sequência ativa. Estou pronto para tudo o que você precisar hoje!','nexus-daily-07');
    }
  }
  if(hr>=9&&hr<=21){
    const lastPing=meta.lastPendingPing||0;
    if(Date.now()-lastPing>=150*60*1000){
      const pendTodos=(S.todos||[]).filter(t=>!t.done);
      const pendHabits=(S.habits||[]).filter(h=>(h.days||[]).indexOf(td)<0);
      if(pendTodos.length>0||pendHabits.length>0){
        meta.lastPendingPing=Date.now();
        localStorage.setItem(NOTIF_META_KEY,JSON.stringify(meta));
        const parts=[];
        if(pendTodos.length)parts.push(pendTodos.length+(pendTodos.length===1?' tarefa pendente':' tarefas pendentes'));
        if(pendHabits.length)parts.push(pendHabits.length+(pendHabits.length===1?' hábito diário pendente':' hábitos diários pendentes'));
        const ex=pendTodos[0]?.text||pendHabits[0]?.name||'';
        sendDeviceNotification(activeName()+' · Lembrete de Pendências','Você tem '+parts.join(' e ')+(ex?' (ex.: "'+ex+'").':'.'),'nexus-pending-day');
      }
    }
  }
}
function startReminderLoop(){
  const checkReminders=()=>{
    const now=nowLocalISO();let ch=false;
    S.reminders.forEach(r=>{
      if(!r.done&&!r.notified&&r.when<=now){
        r.notified=true;ch=true;
        beep();
        if(isIdleMode){
          const nxtPill=$('#idle-next-pill');
          if(nxtPill){nxtPill.textContent='Lembrete: '+r.text.slice(0,28);nxtPill.classList.remove('hidden')}
        }else{
          say('Lembrete: '+r.text,false);
        }
        sendDeviceNotification(activeName()+' · Lembrete',r.text,'nexus-rem-'+r.id);
      }
    });
    if(ch){save();if(!isIdleMode&&curTab==='focus')renderFocus()}
    runSmartDailyNotifications();
  };
  checkReminders();
  setInterval(checkReminders,15000);
}

/* Atalhos */
let scEdit=false;
function scTile(s,custom){
  const iconHtml=s.img
    ?`<img src="${s.img}" alt="${esc(s.name)}" style="width:100%;height:100%;object-fit:cover;border-radius:14px;display:block">`
    :`<svg width="28" height="28" viewBox="0 0 24 24">${G_[s.g||'globe']}</svg>`;
  return `<a class="sc glass" style="--c:${esc(s.color)}" href="${esc(s.url)}" target="_blank" rel="noopener" ${scEdit&&custom?'onclick="return false"':''}>
  <span class="ico" style="color:${esc(s.color)};overflow:hidden;box-shadow:inset 0 0 0 1px ${esc(s.color)}33">${iconHtml}</span><span style="text-align:center;line-height:1.25">${esc(s.name)}</span>
  ${scEdit&&custom?`<button class="rm" onclick="event.preventDefault();event.stopPropagation();A.delSc('${s.id}')" aria-label="Remover">${ic('x',16)}</button>`:''}</a>`;
}
function renderShortcuts(){
  $('#tab-shortcuts').innerHTML=`<section class="glass pad"><div class="between" style="margin-bottom:14px"><div class="sec-t" style="margin:0">${ic('grid',16)} Central de atalhos</div><button class="btn sm" onclick="A.toggleScEdit()">${scEdit?'Concluir':'Editar'}</button></div>
  <div class="sc-grid">${DEFAULT_SC.map(s=>scTile(s,false)).join('')}${S.shortcuts.map(s=>scTile(s,true)).join('')}</div></section>
  <section class="glass pad"><div class="sec-t">${ic('plus',16)} Novo atalho</div>
  <div class="grid2s" style="margin:0"><input id="sc-name" class="in" placeholder="Nome"><input id="sc-color" type="color" class="in" value="#00ff66" style="padding:4px"></div>
  <input id="sc-url" class="in" style="margin-top:10px" placeholder="https://site.com" inputmode="url">
  <button class="btn primary full" style="margin-top:12px" onclick="A.addSc()">${ic('plus',16)} Adicionar atalho</button></section>`;
}
A.toggleScEdit=function(){scEdit=!scEdit;renderShortcuts()};
A.addSc=function(){
  const n=val('sc-name').trim();let u=val('sc-url').trim();
  if(!n||!u){toast('Informe nome e URL');return}
  if(!/^https?:\/\//i.test(u))u='https://'+u;
  try{new URL(u)}catch(e){toast('URL inválida');return}
  S.shortcuts.push({id:uid(),name:n,url:u,color:val('sc-color')||'#00ff66',g:'globe'});save();renderShortcuts();
};
A.delSc=function(id){S.shortcuts=S.shortcuts.filter(s=>s.id!==id);save();renderShortcuts()};

/* Configurações */
function renderSettings(){
  const p=S.profile,k=S.keys;
  $('#tab-settings').innerHTML=`<div class="grid2"><div class="col">
  <section class="glass pad"><div class="sec-t">${ic('user',16)} Identidade do Assistente</div>
   <div class="mx-pair"><button class="${p.mascot==='nexus'?'on':''}" onclick="A.pickMascot('nexus')"><div class="pv" data-mx="nexus"></div><span data-mx-name="nexus">${esc(nameOf('nexus'))}</span></button><button class="${p.mascot==='bibi'?'on':''}" onclick="A.pickMascot('bibi')"><div class="pv" data-mx="bibi"></div><span data-mx-name="bibi">${esc(nameOf('bibi'))}</span></button></div>
   <label class="lb" style="margin-top:14px">Nome do mascote masculino</label><input class="in" maxlength="16" value="${esc(S.names.nexus)}" onchange="A.setName('nexus',this.value)">
   <label class="lb" style="margin-top:10px">Nome do mascote feminino</label><input class="in" maxlength="16" value="${esc(S.names.bibi)}" onchange="A.setName('bibi',this.value)">
   <div style="margin-top:16px"><span class="lb" style="margin-bottom:8px">${ic('palette',14)} Tema neon</span>
   <div class="chips">${[
     ['green','Verde','#00FF66'],
     ['rose','Rosa','#FF2E93'],
     ['blue','Azul','#38BDF8'],
     ['purple','Roxo','#A855F7'],
     ['amber','Âmbar','#FBBF24']
   ].map(([id,nm,col])=>`<button class="chip" style="border-color:${S.theme===id?col:'rgba(255,255,255,.15)'};background:${S.theme===id?'rgba(255,255,255,.12)':'rgba(255,255,255,.04)'}" onclick="A.setTheme('${id}')"><span style="width:9px;height:9px;border-radius:50%;background:${col};box-shadow:0 0 8px ${col}"></span>${nm}</button>`).join('')}</div></div>
   <div class="between" style="margin-top:14px"><span>Voz do assistente</span><button class="tog ${S.muted?'':'on'}" onclick="A.toggleMute()" aria-label="Alternar voz"></button></div>
   <div style="margin-top:12px">
     <div class="between" style="margin-bottom:8px"><span class="lb" style="margin:0">${ic('volume',14)} Escolher voz (5 opções)</span><button class="btn sm" onclick="A.testVoice()">${ic('play',14)} Testar ("Olá")</button></div>
     <div class="chips">${VOICE_PRESETS.map((vp,i)=>{
       const pv=pickVoiceForSlot(i).voice;
       const sub=pv?(' · '+pv.name.replace(/\s*\(.*?\)/g,'').slice(0,14)):'';
       const on=(S.voiceSlot||0)===i;
       return `<button class="chip" style="${on?'border-color:var(--neon);background:rgba(var(--neon-rgb),.2);color:var(--neon)':''}" onclick="A.setVoiceSlot(${i})">${esc(vp.name+sub)}</button>`;
     }).join('')}</div>
   </div>
   <div style="margin-top:16px;padding-top:14px;border-top:1px solid rgba(255,255,255,.08)">
     <div class="between" style="margin-bottom:8px">
       <span class="lb" style="margin:0">${ic('spark',14)} Animação do Mascote</span>
       <div class="row" style="gap:6px">
         <button class="chip" style="${(S.animCfg?.mode||'auto')==='auto'?'border-color:var(--neon);background:rgba(var(--neon-rgb),.2);color:var(--neon)':''}" onclick="A.setAnimMode('auto')">Automática</button>
         <button class="chip" style="${S.animCfg?.mode==='manual'?'border-color:var(--neon);background:rgba(var(--neon-rgb),.2);color:var(--neon)':''}" onclick="A.setAnimMode('manual')">Manual</button>
       </div>
     </div>
     <label class="lb" style="margin-top:8px">Animação escolhida (modo manual)</label>
     <select class="in" onchange="A.setManualAnim(this.value)">
       ${MASCOT_ANIMS.map(a=>`<option value="${a.id}" ${(S.animCfg?.manualAnim||'read_book')===a.id?'selected':''}>${a.prio?'★ ':''}${esc(a.label)}</option>`).join('')}
     </select>
     <label class="lb" style="margin-top:10px">Tempo fazendo a animação manual</label>
     <div class="chips">
       ${[
         [5,'5s'],
         [15,'15s'],
         [30,'30s'],
         [60,'1 min'],
         [300,'5 min'],
         [0,'Contínuo']
       ].map(([sec,lbl])=>{
         const cur=(S.animCfg?.durationSec??15)===sec;
         return `<button class="chip" style="${cur?'border-color:var(--neon);background:rgba(var(--neon-rgb),.2);color:var(--neon)':''}" onclick="A.setAnimDuration(${sec})">${lbl}</button>`;
       }).join('')}
     </div>
     <p class="muted" style="font-size:12px;margin:8px 0 0">${S.animCfg?.mode==='manual'?'Executando animação manual pelo tempo definido; ao terminar, volta sozinho para o modo automático.':'Modo automático ativo: o mascote reage sozinho ao horário, clima de Caruaru, feriados e ações.'}</p>
   </div></section>
  <section class="glass pad"><div class="sec-t">${ic('user',16)} Conta Google e perfil</div>
    ${p.email?`<div class="g-prof-card">
      ${p.picture?`<img class="g-prof-av" src="${esc(p.picture)}" alt="" referrerpolicy="no-referrer">`:`<div class="g-prof-av">${esc((p.name||p.email||'G')[0].toUpperCase())}</div>`}
      <div class="grow" style="min-width:0"><b style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(p.name)}</b><small class="muted" style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(p.email)}</small><small style="color:var(--neon);font-size:11px">Conta Google salva e ativa</small></div>
    </div>
    <div class="row wrap" style="gap:8px"><button class="btn grow" onclick="A.loginWithGooglePrompt()">Trocar conta Google</button><button class="btn danger grow" onclick="A.logout()">Sair</button></div>`
    :`<p class="muted" style="margin-top:0">Entre com sua conta Google para salvar todas as suas configurações e dados automaticamente.</p><button class="btn primary full" onclick="A.loginWithGooglePrompt()">Entrar com Google</button>`}
    <label class="lb" style="margin-top:12px">Google OAuth Client ID (opcional)</label>
    <div class="row" style="gap:8px"><input id="set-gcid-in" class="in" placeholder="123456789-xxxx.apps.googleusercontent.com" value="${esc(k.googleClientId||getGoogleClientId())}"><button class="btn" onclick="A.saveGoogleClientId('set-gcid-in')">Salvar</button></div>
    <div class="row wrap" style="margin-top:12px"><button class="btn grow" onclick="A.genCode()">${ic('share',16)} Gerar código</button><button class="btn grow" onclick="A.openRestore()">${ic('upload',16)} Restaurar</button></div></section>
  <section class="glass pad"><div class="sec-t">${ic('lock',16)} Segurança e Aplicativo</div>
   <div class="between" style="margin-bottom:10px"><span>Bloqueio do app por PIN (4 dígitos)</span><button class="tog ${S.appLock?'on':''}" onclick="A.toggleAppLock()" aria-label="Alternar bloqueio PIN"></button></div>
   <div class="pinrow" style="margin-bottom:12px"><input id="app-pin-in" class="in mono" type="password" inputmode="numeric" maxlength="4" placeholder="${S.appPin?'Alterar PIN (4 dígitos)':'Definir PIN (4 dígitos)'}"><button class="btn" onclick="A.saveAppPin()">Salvar PIN</button></div>
   ${S.appPin?`<button class="btn full" style="margin-bottom:10px" onclick="lockApp()">${ic('lock',16)} Bloquear agora</button>`:''}
   <button class="btn full" style="margin-bottom:10px" onclick="sendDeviceNotification(activeName()+' OS','Notificações nativas ativadas com sucesso!','nexus-perm')">${ic('bell',16)} Ativar / Testar Notificações do Dispositivo</button>
   <button class="btn full" onclick="enterIdleMode()">${ic('phone',18)} Modo Celular Inativo</button>
   <button class="btn install full js-install" style="margin-top:10px" onclick="installApp()">${ic('download',18)} BAIXAR APP</button>
   <button class="btn danger full" style="margin-top:10px" onclick="A.resetAll()">${ic('trash',16)} Apagar todos os dados deste aparelho</button></section>
  </div><div class="col">
  <section class="glass pad"><div class="sec-t">${ic('cloud',16)} Nuvem em tempo real (Supabase)</div>
   <label class="lb">URL do projeto</label><input id="sb-url" class="in" placeholder="https://xxxx.supabase.co" value="${esc(k.sbUrl)}" inputmode="url">
   <label class="lb" style="margin-top:10px">Anon Key</label><input id="sb-key" class="in" type="password" value="${esc(k.sbKey)}">
   <div class="row wrap" style="margin-top:12px"><button class="btn grow" onclick="A.saveKeys()">Salvar</button><button class="btn grow" onclick="A.testCloud()">Testar</button><button class="btn primary grow" onclick="A.syncNow()">${ic('refresh',16)} Sincronizar</button></div>
   <p class="muted" id="sync-status" style="margin:10px 0">${cloudOn()?'Sincronização por evento ativa (checagem mínima a cada 60s)':'Defina URL, chave e entre na conta para ativar'}</p>
   <div class="sec-t" style="margin-top:12px">SQL de configuração (1 clique)</div>
   <div class="code" id="sql-code">${esc(SQL_SETUP)}</div>
   <button class="btn full" style="margin-top:10px" onclick="copyText($('#sql-code').textContent)">${ic('copy',16)} Copiar SQL</button>
   <p class="muted" style="font-size:12px">Cole no SQL Editor do Supabase e clique em RUN. Depois entre na conta aqui.</p></section>
  <section class="glass pad"><div class="sec-t">${ic('brain',16)} Inteligência (chaves gratuitas)</div>
   <label class="lb">Groq API Key (começa com gsk_, em console.groq.com)</label><input id="k-groq" class="in" type="password" value="${esc(k.groq)}">
   <label class="lb" style="margin-top:10px">Google Gemini API Key (começa com AIza, em aistudio.google.com)</label><input id="k-gemini" class="in" type="password" value="${esc(k.gemini)}">
   <div class="row wrap" style="margin-top:12px"><button class="btn primary grow" onclick="A.saveKeys()">Salvar chaves</button><button class="btn grow" onclick="A.testKeys()">Testar chaves</button></div>
   <p class="muted" style="font-size:12px">As chaves ficam somente neste aparelho e não são sincronizadas. Sem chaves, o assistente usa IA gratuita automática e regras offline.</p></section>
  </div></div>`;
  updateInstallButtons();
}
A.resetAll=function(){
  sheet(`<h3>Apagar todos os dados?</h3><p class="muted">Isso removerá finanças, memórias, eventos e configurações deste aparelho. Esta ação não pode ser desfeita.</p>
  <div class="row wrap" style="margin-top:16px"><button class="btn grow" onclick="closeSheet()">Cancelar</button><button class="btn danger grow" onclick="try{localStorage.removeItem(KEY)}catch(e){}location.reload()">Apagar tudo</button></div>`);
};

/* ===================== GUIA ===================== */
function gSec(title,icon,body,open){
  return `<details class="glass pad guide-sec" ${open?'open':''}><summary>${ic(icon,18)}<span>${title}</span></summary><div class="guide-body">${body}</div></details>`;
}
function gSteps(list){return '<ol class="g-steps">'+list.map(s=>'<li>'+s+'</li>').join('')+'</ol>'}
function gList(list){return '<ul class="g-list">'+list.map(s=>'<li>'+s+'</li>').join('')+'</ul>'}
function renderGuide(){
  const nm=activeName();
  const what=gList([
    '<b>Assistente (voz e texto):</b> converse por escrito ou pelo microfone. '+nm+' responde falando em português.',
    '<b>Modo Celular Inativo:</b> toque no mascote na tela inicial ou no botão Inativo para congelar o site em tela preta AMOLED, mostrando o mascote, o nome e alternando entre horário atual e tempo inativo.',
    '<b>Carteira:</b> saldo, entradas e saídas, cofrinhos com metas, gastos fixos e botão de olho para esconder valores.',
    '<b>Calendário 2027:</b> 12 meses com eventos, feriados nacionais, regionais de PE/Recife e municipais de Caruaru.',
    '<b>Cérebro:</b> memórias em grafo neural estilo Obsidian (pausado automaticamente fora da aba para economizar CPU), Cofre PIN e exportação JSONL/Markdown.',
    '<b>Foco:</b> Pomodoro 25/5, lembretes e hábitos diários.',
    '<b>Sincronização inteligente:</b> envia alterações na hora por evento e faz checagem em segundo plano no intervalo mínimo de 60 segundos.'
  ]);
  $('#tab-guide').innerHTML=`<section class="glass pad"><div class="sec-t">${ic('file',16)} Guia do ${esc(nm)} OS</div><p class="muted" style="margin:0">Tudo que ${esc(nm)} faz e como aproveitar o modo econômico e a sincronização.</p></section>
  ${gSec('Recursos principais','target',what,true)}`;
}

/* ===================== BUSCA GLOBAL ===================== */
function openGlobalSearch(){
  sheet(`<h3>${ic('search',18)} Busca Global</h3>
  <input id="gs-in" class="in" placeholder="Buscar em finanças, agenda, lembretes, memórias e atalhos..." oninput="A.runGS(this.value)" autocomplete="off">
  <div id="gs-res" class="gs-res"><p class="muted" style="margin:6px 0">Digite pelo menos 2 caracteres para pesquisar em tudo.</p></div>`,
  ()=>{const i=$('#gs-in');if(i)setTimeout(()=>i.focus(),60)});
}
A.gsClick=function(el){
  if(!el||!el.dataset)return;
  const d=el.dataset,t=d.type;
  if(t==='url'){
    let u=d.url||'';
    try{const p=new URL(u,location.href);if(!/^https?:$/.test(p.protocol))u='';else u=p.href}catch(_){u=''}
    if(u)window.open(u,'_blank','noopener');
    closeSheet();return;
  }
  if(t==='mem'){openMemory(d.id);return}
  if(t==='wallet'){closeSheet();go('wallet');return}
  if(t==='focus'){closeSheet();go('focus');return}
  if(t==='cal'){
    const dt=/^\d{4}-\d{2}-\d{2}$/.test(d.date||'')?d.date:'';
    if(dt){calM=Math.max(0,parseInt(dt.slice(5,7),10)-1);calSel=dt}
    closeSheet();go('calendar');
  }
};
A.runGS=function(raw){
  if(!speaking&&raw.trim())setMood('searching',1600);
  const box=$('#gs-res');if(!box)return;
  if(!box._gsBound){box._gsBound=true;box.addEventListener('click',e=>{const b=e.target.closest('.gs-item');if(b&&box.contains(b))A.gsClick(b)})}
  const q=norm(raw.trim());
  if(q.length<2){box.innerHTML='<p class="muted" style="margin:6px 0">Digite pelo menos 2 caracteres para pesquisar em tudo.</p>';return}
  const items=[];
  S.brain.filter(m=>!m.secret&&norm(m.title+' '+m.body+' '+m.cat+' '+(m.tags||[]).join(' ')).includes(q)).slice(0,6).forEach(m=>{
    items.push({icon:'brain',title:m.title,sub:'Cérebro · '+m.cat,type:'mem',id:m.id});
  });
  S.tx.filter(t=>norm((t.desc||'')+' '+t.cat+' '+t.amt).includes(q)).slice(0,6).forEach(t=>{
    items.push({icon:'wallet',title:(t.desc||t.cat)+' ('+(t.type==='in'?'+':'-')+brl(t.amt)+')',sub:'Carteira · '+fmtDate(t.date),type:'wallet'});
  });
  S.events.filter(e=>norm(e.title+' '+e.cat).includes(q)).slice(0,6).forEach(e=>{
    items.push({icon:'calendar',title:e.title,sub:'Agenda · '+fmtDate(e.date)+' '+(e.time||''),type:'cal',date:e.date});
  });
  S.reminders.filter(r=>norm(r.text).includes(q)).slice(0,4).forEach(r=>{
    items.push({icon:'bell',title:r.text,sub:'Lembrete · '+fmtDate(r.when),type:'focus'});
  });
  DEFAULT_SC.concat(S.shortcuts).filter(s=>norm(s.name).includes(q)).slice(0,4).forEach(s=>{
    items.push({icon:'grid',title:s.name,sub:'Atalho · '+s.url,type:'url',url:s.url});
  });
  box.innerHTML=items.map(it=>`<button class="gs-item" data-type="${esc(it.type)}"${it.id!=null?` data-id="${esc(String(it.id))}"`:''}${it.date?` data-date="${esc(String(it.date))}"`:''}${it.url?` data-url="${esc(String(it.url))}"`:''}>${ic(it.icon,18)}<span class="grow"><b>${esc(it.title)}</b><small class="muted" style="display:block">${esc(it.sub)}</small></span></button>`).join('')||'<p class="muted" style="margin:6px 0">Nenhum resultado encontrado.</p>';
};

/* ===================== MODO CELULAR INATIVO ===================== */
let idleStart=0,idleIv=null,idleRotIv=null,idleShiftIv=null,idleShowClock=true;
let _lastIdleLbl='',_lastIdleVal='';
const OLED_SHIFTS=[[0,0],[3,-2],[-3,2],[2,3],[-2,-3]];
let _oledShiftIdx=0;

function fmtIdleElapsed(ms){
  const sec=Math.max(0,Math.floor(ms/1000));
  const h=Math.floor(sec/3600),m=Math.floor((sec%3600)/60),s=sec%60;
  if(h>0)return pad(h)+'h '+pad(m)+'m '+pad(s)+'s';
  return pad(m)+'m '+pad(s)+'s';
}
function applyOledPixelShift(){
  if(!isIdleMode)return;
  const card=$('#idle-screen .idle-card');
  if(!card)return;
  _oledShiftIdx=(_oledShiftIdx+1)%OLED_SHIFTS.length;
  const [dx,dy]=OLED_SHIFTS[_oledShiftIdx];
  card.style.transform=`translate3d(${dx}px,${dy}px,0)`;
}
function updateIdleDisplay(flip){
  if(!isIdleMode||document.hidden)return;
  const rot=$('#idle-rotator'),lbl=$('#idle-rot-lbl'),valEl=$('#idle-rot-val');
  if(!rot||!lbl||!valEl)return;
  const applyText=()=>{
    let nextLbl='',nextVal='';
    if(idleShowClock){
      const d=new Date();
      nextLbl='Horário atual';
      nextVal=pad(d.getHours())+':'+pad(d.getMinutes());
    }else{
      nextLbl='Tempo inativo';
      nextVal=fmtIdleElapsed(Date.now()-idleStart);
    }
    if(nextLbl!==_lastIdleLbl){lbl.textContent=nextLbl;_lastIdleLbl=nextLbl}
    if(nextVal!==_lastIdleVal){valEl.textContent=nextVal;_lastIdleVal=nextVal}
  };
  if(flip){
    rot.classList.add('fade');
    setTimeout(()=>{applyText();rot.classList.remove('fade')},220);
  }else{
    applyText();
  }
}
function startIdleLoops(){
  clearInterval(idleIv);
  clearInterval(idleRotIv);
  clearInterval(idleShiftIv);
  if(!isIdleMode||document.hidden)return;
  /* Atualiza somente quando o texto muda e reveza entre horário atual e tempo inativo a cada 4s */
  idleIv=setInterval(()=>updateIdleDisplay(false),1000);
  idleRotIv=setInterval(()=>{idleShowClock=!idleShowClock;updateIdleDisplay(true)},4000);
  /* Deslocamento sutil a cada 45s para proteção anti-burn-in em telas AMOLED */
  idleShiftIv=setInterval(applyOledPixelShift,45000);
}
function stopIdleLoops(){
  clearInterval(idleIv);idleIv=null;
  clearInterval(idleRotIv);idleRotIv=null;
  clearInterval(idleShiftIv);idleShiftIv=null;
}
function updateIdleDevicePing(msg){
  const el=$('#idle-sync-pill');
  if(el)el.textContent=msg;
}
function enterIdleMode(){
  if(isIdleMode)return;
  isIdleMode=true;
  idleStart=Date.now();
  idleShowClock=true;
  _lastIdleLbl='';_lastIdleVal='';_oledShiftIdx=0;
  closeDrawer();
  closeSheet();
  A.closeFwPanel();
  stopGraph();
  stopSpeak();
  document.body.classList.add('idle-frozen');
  const scr=$('#idle-screen');
  if(scr)scr.classList.remove('hidden');
  const card=$('#idle-screen .idle-card');
  if(card)card.style.transform='translate3d(0,0,0)';
  const nmEl=$('#idle-name');
  if(nmEl)nmEl.textContent=activeName().toUpperCase();
  renderMascots();
  const dNow=new Date();
  const idDate=$('#idle-date');if(idDate)idDate.textContent=WDS[dNow.getDay()]+', '+dNow.getDate()+' '+MONTHS[dNow.getMonth()].slice(0,3);
  const nxtPill=$('#idle-next-pill');
  if(nxtPill){
    const ev=S.events.map(e=>Object.assign({},e,{nextDate:nextEventOccurrence(e,dNow)})).filter(e=>e.nextDate).sort((a,b)=>(a.nextDate+(a.time||'')).localeCompare(b.nextDate+(b.time||'')))[0];
    if(P.run){nxtPill.textContent='Foco: '+fmtT(P.mode==='stopwatch'?P.sw:P.left);nxtPill.classList.remove('hidden')}
    else if(ev){nxtPill.textContent='Agenda: '+ev.title.slice(0,22)+' ('+fmtDate(ev.nextDate).slice(0,5)+')';nxtPill.classList.remove('hidden')}
    else nxtPill.classList.add('hidden');
  }
  updateIdleDevicePing(cloudOn()?'Sync 60s ativo':'Economia máxima de CPU');
  updateIdleDisplay(false);
  startIdleLoops();
}
function exitIdleMode(){
  if(!isIdleMode)return;
  isIdleMode=false;
  stopIdleLoops();
  document.body.classList.remove('idle-frozen');
  const scr=$('#idle-screen');
  if(scr)scr.classList.add('hidden');
  applyAmbientState();
  renderMascots();
  if(curTab==='brain'&&brainMode==='graph'&&!document.hidden)startGraph();
  if(cloudOn())pullCloud(true);
  toast('Modo ativo restaurado');
}

/* ===================== MAIN / DRAWER / WIDGET / INIT ===================== */
function renderDrawer(){
  const d=$('#drawer');if(!d)return;
  const p=S.profile;
  d.innerHTML=`<div class="d-prof">${p.picture?`<img class="d-prof-av" src="${esc(p.picture)}" alt="" referrerpolicy="no-referrer">`:`<div class="d-mx" data-mx="active"></div>`}<div class="grow" style="min-width:0"><b>${esc(p.name||activeName())}</b><small class="muted" style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(p.email||'Entrar com Google')}</small></div></div>
  ${TABS.map(t=>`<button class="d-item ${curTab===t.id?'active':''}" data-go="${t.id}" onclick="go('${t.id}')">${ic(t.icon,18)} <span>${t.label}</span></button>`).join('')}
  <div class="d-sep"></div>
  <button class="d-item" onclick="A.switchMascot()">${ic('swap',18)} <span>Trocar mascote</span></button>
  <button class="d-item" onclick="A.togglePerformanceMode()">${ic('swap',18)} <span>${S.perfMode?'Modo Normal':'Modo Desempenho'}</span></button>
  <button class="d-item" onclick="enterIdleMode()">${ic('phone',18)} <span>Celular Inativo</span></button>
  <button class="d-item" onclick="A.toggleMute()">${ic(S.muted?'volumeoff':'volume',18)} <span>${S.muted?'Voz desligada':'Voz ligada'}</span></button>`;
  renderMascots();
}
function renderBnav(){
  const b=$('#bnav');if(!b)return;
  b.innerHTML=TABS.slice(0,5).map(t=>`<button data-go="${t.id}" class="${curTab===t.id?'active':''}" onclick="go('${t.id}')">${ic(t.icon,20)}<span>${t.label}</span></button>`).join('');
}

let deferredPrompt=null;
function setupPWA(){
  try{
    if(document.querySelector('link[rel="manifest"]')&&document.querySelector('link[rel="apple-touch-icon"]'))return;
    const cv=document.createElement('canvas');cv.width=192;cv.height=192;
    const ctx=cv.getContext('2d');
    if(ctx){
      ctx.fillStyle='#040507';ctx.fillRect(0,0,192,192);
      const grd=ctx.createRadialGradient(96,96,10,96,96,88);
      grd.addColorStop(0,'rgba(0,255,102,0.38)');grd.addColorStop(1,'rgba(0,255,102,0)');
      ctx.fillStyle=grd;ctx.fillRect(0,0,192,192);
      ctx.strokeStyle='#00FF66';ctx.lineWidth=6;ctx.beginPath();ctx.arc(96,96,66,0,Math.PI*2);ctx.stroke();
      ctx.fillStyle='#00FF66';ctx.font='700 44px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.fillText('NX',96,98);
      const png=cv.toDataURL('image/png');
      if(!document.querySelector('link[rel="apple-touch-icon"]')){
        const apple=document.createElement('link');apple.rel='apple-touch-icon';apple.href=png;document.head.appendChild(apple);
      }
      if(!document.querySelector('link[rel="manifest"]')&&(location.protocol==='http:'||location.protocol==='https:')){
        const manifest={name:activeName()+' OS',short_name:activeName(),start_url:location.href.split('#')[0],display:'standalone',background_color:'#040507',theme_color:'#040507',icons:[{src:png,sizes:'192x192',type:'image/png'}]};
        const blob=new Blob([JSON.stringify(manifest)],{type:'application/manifest+json'});
        const ml=document.createElement('link');ml.rel='manifest';ml.href=URL.createObjectURL(blob);
        document.head.appendChild(ml);
      }
    }
  }catch(_){}
}
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredPrompt=e;updateInstallButtons()});
function updateInstallButtons(){
  const standalone=window.matchMedia('(display-mode: standalone)').matches||window.navigator.standalone===true;
  $$('.js-install').forEach(b=>{b.style.display=standalone?'none':'inline-flex'});
}
A.downloadSelfHTML=async function(){
  try{
    const [htmlRes,cssRes,jsRes]=await Promise.all([
      fetch('./index.html',{cache:'no-store'}),fetch('./style.css',{cache:'no-store'}),fetch('./script.js',{cache:'no-store'})
    ]);
    if(htmlRes.ok&&cssRes.ok&&jsRes.ok){
      const [htmlTxt,cssTxt,jsTxt]=await Promise.all([htmlRes.text(),cssRes.text(),jsRes.text()]);
      const doc=new DOMParser().parseFromString(htmlTxt,'text/html');
      const cssLink=doc.querySelector('link[href*="style.css"]');
      if(cssLink){const st=doc.createElement('style');st.textContent=cssTxt;cssLink.replaceWith(st)}
      const jsScr=doc.querySelector('script[src*="script.js"]');
      if(jsScr){const sc=doc.createElement('script');sc.textContent=jsTxt.replace(/<\/script/gi,'<\\/script');jsScr.replaceWith(sc)}
      doc.querySelectorAll('link[rel="manifest"]').forEach(l=>l.remove());
      dl('nexus-os.html','<!DOCTYPE html>\n'+doc.documentElement.outerHTML,'text/html;charset=utf-8');
      toast('Arquivo HTML offline baixado!');
      return;
    }
  }catch(_){}
  toast('Não foi possível gerar o arquivo offline agora. Conecte-se e tente de novo.',4000);
};
function installApp(){
  if(deferredPrompt){deferredPrompt.prompt();deferredPrompt.userChoice.finally(()=>{deferredPrompt=null;updateInstallButtons()});return}
  sheet(`<h3>Instalar ${esc(activeName())} OS</h3>
  <div class="step"><div class="n">1</div><div><b>No iPhone (Safari):</b> toque no botão <b>Compartilhar</b> (quadrado com seta para cima) e escolha <b>Adicionar à Tela de Início</b>.</div></div>
  <div class="step"><div class="n">2</div><div><b>No Android (Chrome):</b> toque nos <b>3 pontinhos (⋮)</b> no canto superior e escolha <b>Instalar aplicativo</b> ou <b>Adicionar à tela inicial</b>.</div></div>
  <button class="btn primary full" style="margin-top:8px" onclick="A.downloadSelfHTML()">${ic('download',18)} Baixar arquivo HTML completo</button>`);
}

document.addEventListener('visibilitychange',()=>{
  if(document.hidden){
    stopGraph();
    if(isIdleMode)stopIdleLoops();
  }else{
    if(P.run)pomoTick();
    if(isIdleMode){updateIdleDisplay(false);startIdleLoops()}
    else if(curTab==='brain'&&brainMode==='graph')startGraph();
    if(cloudOn())pullCloud(true);
  }
});

/* ===================== JANELINHA FLUTUANTE DO MASCOTE ===================== */
function positionFwPanel(){
  const fw=$('#fw'),p=$('#fwp');if(!fw||!p||p.classList.contains('hidden'))return;
  const r=fw.getBoundingClientRect(),pw=Math.min(310,window.innerWidth-16),ph=p.offsetHeight||190;
  let left=r.left+r.width/2-pw/2;
  left=Math.max(8,Math.min(window.innerWidth-pw-8,left));
  let top=r.top-ph-10;
  if(top<8)top=Math.min(window.innerHeight-ph-8,r.bottom+10);
  p.style.left=left+'px';p.style.top=top+'px';
}
A.closeFwPanel=function(){
  const p=$('#fwp'),box=$('#fwp-anims'),btn=$('#fw-anim-btn');
  if(p)p.classList.add('hidden');
  if(box)box.classList.add('hidden');
  if(btn)btn.classList.remove('active');
};
A.toggleFwAnims=function(){
  const box=$('#fwp-anims'),btn=$('#fw-anim-btn');
  if(!box)return;
  const open=box.classList.toggle('hidden')===false;
  if(btn)btn.classList.toggle('active',open);
  if(open&&!box.dataset.ready){
    box.innerHTML=MASCOT_ANIMS.map(a=>`<button type="button" class="fwp-anim-btn" data-anim="${a.id}" onclick="A.pickFwAnim('${a.id}')">${animIconSVG(a.ic)}<span>${a.label}</span></button>`).join('');
    box.dataset.ready='1';
  }
  box.querySelectorAll('.fwp-anim-btn').forEach(b=>b.classList.toggle('on',b.dataset.anim===curState));
  positionFwPanel();
};
A.pickFwAnim=function(id){
  S.animCfg.manualAnim=id;
  S.animCfg.mode='manual';
  save();
  A.playAnim(id);
  const box=$('#fwp-anims');
  if(box)box.querySelectorAll('.fwp-anim-btn').forEach(b=>b.classList.toggle('on',b.dataset.anim===id));
  if(curTab==='settings')renderSettings();
};
A.toggleFwSize=function(){
  S.widget.small=!S.widget.small;
  const fw=$('#fw'),btn=$('#fw-sz-btn');
  if(fw)fw.classList.toggle('small',S.widget.small);
  if(btn)btn.innerHTML=ic(S.widget.small?'expand':'minimize',16);
  save();
  positionFwPanel();
};
A.fwSend=function(e){
  e.preventDefault();
  const inp=$('#fwp-in');if(!inp)return false;
  const v=inp.value.trim();inp.value='';
  if(v)ask(v);
  return false;
};
function initFloatingWidget(){
  const fw=$('#fw'),btn=$('#fw-sz-btn');if(!fw)return;
  const applyPos=()=>{
    const sz=S.widget.small?56:96;
    const x=S.widget.x!=null?Math.max(8,Math.min(window.innerWidth-sz-8,S.widget.x)):(window.innerWidth-sz-14);
    const y=S.widget.y!=null?Math.max(64,Math.min(window.innerHeight-sz-76,S.widget.y)):Math.max(72,window.innerHeight-sz-152);
    fw.style.left=x+'px';fw.style.top=y+'px';
  };
  document.addEventListener('pointerdown',e=>{
    const p=$('#fwp');
    if(p&&!p.classList.contains('hidden')&&!p.contains(e.target)&&!fw.contains(e.target))p.classList.add('hidden');
  });
  fw.classList.toggle('small',!!S.widget.small);
  if(btn)btn.innerHTML=ic(S.widget.small?'expand':'minimize',16);
  applyPos();
  window.addEventListener('resize',()=>{applyPos();positionFwPanel()});

  let drag=null;
  fw.addEventListener('pointerdown',e=>{
    const r=fw.getBoundingClientRect();
    drag={sx:e.clientX,sy:e.clientY,ox:r.left,oy:r.top,moved:false};
    fw.classList.add('drag');
    try{fw.setPointerCapture(e.pointerId)}catch(_){}
  });
  fw.addEventListener('pointermove',e=>{
    if(!drag)return;
    const dx=e.clientX-drag.sx,dy=e.clientY-drag.sy;
    if(Math.hypot(dx,dy)>6)drag.moved=true;
    if(drag.moved){
      const sz=fw.offsetWidth||96;
      const nx=Math.max(8,Math.min(window.innerWidth-sz-8,drag.ox+dx));
      const ny=Math.max(8,Math.min(window.innerHeight-sz-8,drag.oy+dy));
      fw.style.left=nx+'px';fw.style.top=ny+'px';
      positionFwPanel();
    }
  });
  const endDrag=()=>{
    if(!drag)return;
    const d=drag;drag=null;fw.classList.remove('drag');
    if(d.moved){
      S.widget.x=parseFloat(fw.style.left);
      S.widget.y=parseFloat(fw.style.top);
      save();
    }else{
      const p=$('#fwp');
      if(p){p.classList.toggle('hidden');positionFwPanel()}
    }
  };
  fw.addEventListener('pointerup',endDrag);
  fw.addEventListener('pointercancel',endDrag);
}

let pinBuf='';
function updateLockDots(){
  $$('#lock-dots i').forEach((el,i)=>el.classList.toggle('on',i<pinBuf.length));
}
function lockApp(){
  if(!S.appPin){toast('Defina um PIN de 4 dígitos primeiro');return}
  pinBuf='';updateLockDots();
  const ls=$('#lock-screen');if(ls){ls.classList.remove('hidden');renderMascots()}
}
A.toggleAppLock=function(){
  if(!S.appPin){toast('Defina um PIN de 4 dígitos abaixo primeiro');return}
  S.appLock=!S.appLock;save();renderSettings();
  toast(S.appLock?'Bloqueio por PIN ativado':'Bloqueio por PIN desativado');
};
A.saveAppPin=async function(){
  const p=val('app-pin-in').trim();
  if(!/^\d{4}$/.test(p)){toast('O PIN deve ter exatamente 4 dígitos');return}
  S.appPin=await sha256(p+'|nexus-app-lock');
  S.appLock=true;save();renderSettings();toast('PIN do app salvo e ativado');
};
A.pinClear=function(){pinBuf='';updateLockDots()};
A.pinBack=function(){pinBuf=pinBuf.slice(0,-1);updateLockDots()};
A.pinKey=async function(d){
  if(pinBuf.length>=4)return;
  const msg=$('#lock-msg'),dots=$('#lock-dots');
  if(msg&&pinBuf.length===0)msg.textContent='Digite seu PIN de 4 dígitos';
  if(dots)dots.classList.remove('shake');
  pinBuf+=d;updateLockDots();
  if(pinBuf.length===4){
    const h=await sha256(pinBuf+'|nexus-app-lock');
    if(h===S.appPin){
      const ls=$('#lock-screen');if(ls)ls.classList.add('hidden');
      pinBuf='';updateLockDots();setMood('hi',1400);
    }else{
      if(msg)msg.textContent='PIN incorreto, tente novamente';
      if(dots){void dots.offsetWidth;dots.classList.add('shake')}
      pinBuf='';updateLockDots();setMood('angry',1200);
    }
  }
};
window.addEventListener('keydown',e=>{
  if(!isIdleMode)return;
  if(e.target&&e.target.closest&&e.target.closest('.idle-dock')&&e.key!=='Escape')return;
  if(e.key==='Escape'||e.key===' '||e.key==='Enter'){e.preventDefault();exitIdleMode()}
});

(function init(){
  try{
  if('serviceWorker' in navigator && /^https?:/.test(location.protocol)){
    const hadCtl=!!navigator.serviceWorker.controller;let reloaded=false;
    navigator.serviceWorker.addEventListener('controllerchange',()=>{
      if(!hadCtl||reloaded)return;reloaded=true;
      try{persistNow()}catch(_){}
      location.reload();
    });
    navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(reg=>{
      try{reg.update()}catch(_){}
      reg.addEventListener('updatefound',()=>{
        const nw=reg.installing;if(!nw)return;
        nw.addEventListener('statechange',()=>{
          if(nw.state==='installed'&&navigator.serviceWorker.controller){
            sendDeviceNotification('Atualização do '+activeName()+' OS','Nova versão ('+APP_VERSION+') instalada com novidades.','nexus-update');
            toast('Nova versão do '+activeName()+' instalada!',4500);
            nw.postMessage({type:'SKIP_WAITING'});
          }
        });
      });
    }).catch(()=>{});
  }
  checkUpdateNotification();
  updateLoginStreak();
  applyTheme();
  setupPWA();
  initCal();
  renderDrawer();
  renderBnav();
  applyNames();
  warmVoices();
  $('#menu-btn').onclick=openDrawer;
  $('#scrim').onclick=closeDrawer;
  go('chat');
  if(!isGoogleSignedIn()){
    showGoogleAuthGate();
  }else{
    hideGoogleAuthGate();
    if(S.appLock&&S.appPin)lockApp();
  }
  initFloatingWidget();
  updateInstallButtons();
  startReminderLoop();
  startSyncLoop();
  if(cloudOn())pullCloud(true);
  startAmbientEngine();
  if(S.animCfg&&S.animCfg.mode==='manual'&&(S.animCfg.durationSec??15)===0){
    A.playAnim(S.animCfg.manualAnim||'read_book',0);
  }
  if(S.perfMode)A.setPerformanceMode(true,true);
  resetSleepTimer();
  }catch(err){
    console.error('[NEXUS OS init error]',err);
    try{
      const ls=document.getElementById('lock-screen');if(ls)ls.classList.add('hidden');
      const idl=document.getElementById('idle-screen');if(idl)idl.classList.add('hidden');
      if(typeof renderDrawer==='function')renderDrawer();
      if(typeof renderBnav==='function')renderBnav();
      if(typeof go==='function')go('chat');
    }catch(_){}
  }
})();

window.addEventListener('load',()=>{if(!isGoogleSignedIn())initGoogleIdentityServices()});
