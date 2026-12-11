'use strict';
let ws=null,wsT=null,pullBusy=false;

const SQL_SETUP=`-- NEXUS OS : cole no SQL Editor do Supabase e clique em RUN
create table if not exists public.nexus_state (
  user_key text primary key,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.nexus_state enable row level security;

drop policy if exists "nexus_anon_all" on public.nexus_state;
create policy "nexus_anon_all" on public.nexus_state
  for all to anon using (true) with check (true);

do $$ begin
  alter publication supabase_realtime add table public.nexus_state;
exception when others then null; end $$;
`;

function cloudOn(){return !!(S.keys.sbUrl&&S.keys.sbKey&&S.profile.ckey)}
function sbBase(){return S.keys.sbUrl.replace(/\/+$/,'')}
function sbH(extra){return Object.assign({apikey:S.keys.sbKey,Authorization:'Bearer '+S.keys.sbKey,'Content-Type':'application/json'},extra||{})}
function setSyncStatus(t){const e=$('#sync-status');if(e)e.textContent=t}

function exportable(){
  const o=JSON.parse(JSON.stringify(S));
  delete o.keys;delete o.widget;delete o.chat;
  o.profile={name:S.profile.name,email:S.profile.email,mascot:S.profile.mascot};
  return o;
}

function schedulePush(){
  if(!cloudOn())return;
  clearTimeout(pushT);pushT=setTimeout(pushNow,1500);
}

async function pushNow(){
  if(!cloudOn())return false;
  try{
    const r=await fetch(sbBase()+'/rest/v1/nexus_state?on_conflict=user_key',{method:'POST',headers:sbH({Prefer:'resolution=merge-duplicates,return=minimal'}),body:JSON.stringify({user_key:S.profile.ckey,data:exportable(),updated_at:new Date().toISOString()})});
    setSyncStatus(r.ok?'Sincronizado às '+new Date().toLocaleTimeString('pt-BR'):'Erro '+r.status);
    return r.ok;
  }catch(e){setSyncStatus('Sem conexão');return false}
}

function applyData(d,keepUpdated){
  const keys=S.keys,widget=S.widget,chat=S.chat,hash=S.profile.hash,ckey=S.profile.ckey;
  const base=DEF();
  const n=Object.assign(base,d);
  n.names=Object.assign(DEF().names,d.names||{});
  n.keys=keys;n.widget=widget;n.chat=chat;
  n.profile=Object.assign(DEF().profile,d.profile||{},{hash:hash,ckey:ckey});
  S=n;
  if(!keepUpdated)S.updated=Date.now();
  persist();applyTheme();applyNames();renderDrawer();renderMascots();render();
}

async function pullNow(force){
  if(!cloudOn()||pullBusy)return 'off';
  pullBusy=true;
  try{
    const r=await fetch(sbBase()+'/rest/v1/nexus_state?user_key=eq.'+encodeURIComponent(S.profile.ckey)+'&select=data,updated_at',{headers:sbH()});
    if(!r.ok){setSyncStatus('Erro '+r.status);return 'error'}
    const rows=await r.json();
    if(!rows.length)return 'none';
    const d=rows[0].data||{};
    if(force||(d.updated||0)>(S.updated||0)){applyData(d,true);setSyncStatus('Atualizado da nuvem às '+new Date().toLocaleTimeString('pt-BR'));return 'applied'}
    return 'same';
  }catch(e){setSyncStatus('Sem conexão');return 'error'}
  finally{pullBusy=false}
}

function closeRealtime(){
  clearInterval(wsT);
  if(ws){try{ws.onclose=null;ws.close()}catch(e){}ws=null}
}
function connectRealtime(){
  closeRealtime();
  if(!cloudOn())return;
  try{
    const u=sbBase().replace(/^http/,'ws')+'/realtime/v1/websocket?apikey='+encodeURIComponent(S.keys.sbKey)+'&vsn=1.0.0';
    ws=new WebSocket(u);
    ws.onopen=()=>{
      ws.send(JSON.stringify({topic:'realtime:nexus-sync',event:'phx_join',payload:{config:{postgres_changes:[{event:'*',schema:'public',table:'nexus_state',filter:'user_key=eq.'+S.profile.ckey}]}},ref:'1'}));
      wsT=setInterval(()=>{try{ws.send(JSON.stringify({topic:'phoenix',event:'heartbeat',payload:{},ref:'2'}))}catch(e){}},25000);
    };
    ws.onmessage=ev=>{try{const m=JSON.parse(ev.data);if(m.event==='postgres_changes')pullNow()}catch(e){}};
    ws.onclose=()=>{clearInterval(wsT);setTimeout(()=>{if(cloudOn()&&!ws)connectRealtime()},15000)};
  }catch(e){}
}

async function connectCloud(){
  if(!cloudOn())return;
  const r=await pullNow();
  if(r==='none')await pushNow();
  connectRealtime();
}
setInterval(()=>{if(cloudOn()&&!document.hidden)pullNow()},12000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&cloudOn())pullNow()});

A.testCloud=async function(){
  A.saveCloudKeys();
  if(!S.keys.sbUrl||!S.keys.sbKey){toast('Informe URL e Anon Key');return}
  try{
    const r=await fetch(sbBase()+'/rest/v1/nexus_state?select=user_key&limit=1',{headers:sbH()});
    if(r.ok){setSyncStatus('Conexão OK, tabela encontrada');toast('Conexão OK')}
    else if(r.status===404){setSyncStatus('Tabela não existe: rode o SQL abaixo');toast('Rode o SQL de configuração')}
    else{setSyncStatus('Erro '+r.status);toast('Erro '+r.status)}
  }catch(e){setSyncStatus('Sem conexão ou URL inválida');toast('Falha na conexão')}
};
A.saveCloudKeys=function(){
  S.keys.sbUrl=val('sb-url').trim();S.keys.sbKey=val('sb-key').trim();
  S.keys.groq=cleanKey(val('k-groq'));S.keys.gemini=cleanKey(val('k-gemini'));modelCache={};
  persist();
};
A.saveKeys=async function(){
  A.saveCloudKeys();toast('Chaves salvas neste dispositivo');
  if(cloudOn()){await connectCloud()}
};
A.syncNow=async function(){
  if(!cloudOn()){toast('Configure o Supabase e entre na conta primeiro');return}
  const r=await pullNow();
  await pushNow();
  toast(r==='applied'?'Dados atualizados da nuvem':'Sincronizado');
};

/* Código de sincronização */
function makeCode(){return 'NEXUS1:'+btoa(unescape(encodeURIComponent(JSON.stringify(exportable()))))}
function readCode(c){
  c=String(c).trim().replace(/\s+/g,'').replace(/^NEXUS1:/,'');
  return JSON.parse(decodeURIComponent(escape(atob(c))));
}
A.genCode=function(){
  const c=makeCode();
  sheet(`<h3>Código de Sincronização</h3>
  <p class="muted">Copie este código e cole em "Restaurar conta" no outro aparelho (PC ou celular). Ele contém todos os seus dados, exceto chaves de API.</p>
  <div class="code" id="sync-code">${esc(c)}</div>
  <div class="row wrap" style="margin-top:12px">
    <button class="btn primary grow" onclick="copyText($('#sync-code').textContent)">${ic('copy')} Copiar código</button>
    <button class="btn grow" onclick="A.downloadNexus()">${ic('download')} Baixar .nexus</button>
  </div>`);
};
A.downloadNexus=function(){dl('conta-'+todayStr()+'.nexus',makeCode(),'text/plain')};
A.openRestore=function(){
  sheet(`<h3>Restaurar conta</h3>
  <p class="muted">Cole o código de sincronização ou escolha um arquivo .nexus. Isso substitui os dados deste aparelho.</p>
  <textarea id="rs-code" class="in" placeholder="NEXUS1:..."></textarea>
  <div class="row wrap" style="margin-top:10px">
    <label class="btn grow" style="cursor:pointer">${ic('file')} Escolher arquivo<input type="file" accept=".nexus,.txt" style="display:none" onchange="A.readFile(this)"></label>
    <button class="btn primary grow" onclick="A.restoreCode()">${ic('upload')} Restaurar</button>
  </div>`);
};
A.readFile=function(inp){
  const f=inp.files&&inp.files[0];if(!f)return;
  const r=new FileReader();r.onload=()=>{$('#rs-code').value=String(r.result)};r.readAsText(f);
};
A.restoreCode=function(){
  try{
    const d=readCode(val('rs-code'));
    if(!d||typeof d!=='object'||!d.v)throw new Error('x');
    applyData(d,false);
    closeSheet();toast('Conta restaurada com sucesso');
    say('Conta restaurada. Bem-vindo de volta!',true);
  }catch(e){toast('Código inválido')}
};

/* Conta */
A.openAccount=function(mode){
  mode=mode||'create';
  const p=S.profile;
  sheet(`<h3>${mode==='create'?'Criar conta':'Entrar'}</h3>
  <div class="seg" style="margin-bottom:12px"><button class="${mode==='create'?'on':''}" onclick="A.openAccount('create')">Criar</button><button class="${mode==='login'?'on':''}" onclick="A.openAccount('login')">Entrar</button></div>
  ${mode==='create'?`<label class="lb">Nome</label><input id="ac-name" class="in" value="${esc(p.name)}" autocomplete="name">`:''}
  <label class="lb" style="margin-top:8px">E-mail</label><input id="ac-email" type="email" class="in" value="${esc(p.email)}" autocomplete="email">
  <label class="lb" style="margin-top:8px">Senha</label><input id="ac-pass" type="password" class="in" autocomplete="${mode==='create'?'new-password':'current-password'}">
  ${mode==='create'?`<label class="lb" style="margin-top:8px">Mascote preferido</label>
  <div class="mx-pair"><button id="ac-m1" class="${p.mascot==='nexus'?'on':''}" onclick="A.accMascot('nexus')"><div class="pv" data-mx="nexus"></div>${esc(nameOf('nexus'))}</button><button id="ac-m2" class="${p.mascot==='bibi'?'on':''}" onclick="A.accMascot('bibi')"><div class="pv" data-mx="bibi"></div>${esc(nameOf('bibi'))}</button></div>`:''}
  <button class="btn primary full" style="margin-top:14px" onclick="A.accSubmit('${mode}')">${mode==='create'?'Criar conta':'Entrar'}</button>
  <p class="muted" style="font-size:12px">Os dados ficam neste aparelho. Com o Supabase configurado em Configurações, eles sincronizam entre celular e PC.</p>`);
};
let accMascotSel=null;
A.accMascot=function(k){accMascotSel=k;$('#ac-m1').classList.toggle('on',k==='nexus');$('#ac-m2').classList.toggle('on',k==='bibi')};
A.accSubmit=async function(mode){
  const email=val('ac-email').trim().toLowerCase(),pass=val('ac-pass');
  if(!/^\S+@\S+\.\S+$/.test(email)){toast('E-mail inválido');return}
  if(pass.length<4){toast('Senha com no mínimo 4 caracteres');return}
  const ckey=await sha256(email+'|'+pass+'|nexus');
  const hash=await sha256(pass+'|'+email);
  if(mode==='create'){
    const name=val('ac-name').trim();if(!name){toast('Informe seu nome');return}
    S.profile.name=name;S.profile.email=email;S.profile.hash=hash;S.profile.ckey=ckey;
    if(accMascotSel)setMascot(accMascotSel,true);
    S.seenWelcome=true;save();
    if(cloudOn()){const r=await pullNow(true);if(r==='none')await pushNow();connectRealtime()}
    closeSheet();renderDrawer();render();toast('Conta criada');
    say('Conta criada! Prazer, '+name.split(' ')[0]+'. Estou pronto para ajudar.',true);
  }else{
    const oldKey=S.profile.ckey;
    S.profile.ckey=ckey;
    if(cloudOn()){
      const r=await pullNow(true);
      if(r==='applied'){S.profile.email=email;S.profile.hash=hash;S.profile.ckey=ckey;persist();S.seenWelcome=true;closeSheet();renderDrawer();render();connectRealtime();toast('Conta carregada da nuvem');say('Bem-vindo de volta, '+(S.profile.name||'')+'!',true);return}
    }
    if(S.profile.email===email&&S.profile.hash===hash){S.profile.ckey=ckey;persist();closeSheet();renderDrawer();render();toast('Login realizado');if(cloudOn()){await pushNow();connectRealtime()}return}
    S.profile.ckey=oldKey;
    persist();toast('Conta não encontrada. Use o Código de Sincronização para restaurar.');
  }
};
A.logout=function(){
  S.profile.name='';S.profile.email='';S.profile.hash='';S.profile.ckey='';save();closeRealtime();
  renderDrawer();render();toast('Sessão encerrada neste aparelho');
};
