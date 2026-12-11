'use strict';
let dip=null;

/* ===================== DRAWER ===================== */
function renderDrawer(){
  const p=S.profile;
  $('#drawer').innerHTML=`
  <div class="d-prof"><div class="d-mx" data-mx="active"></div><div class="grow"><div class="h-title" style="font-size:18px" data-name>${esc(activeName())}</div><div class="muted" style="font-size:12px;overflow:hidden;text-overflow:ellipsis">${esc(p.name||'Visitante')}${p.email?' · '+esc(p.email):''}</div></div></div>
  ${TABS.map(t=>`<button class="d-item ${curTab===t.id?'active':''}" data-go="${t.id}" onclick="go('${t.id}')">${ic(t.icon,20)} ${t.label}</button>`).join('')}
  <div class="d-sep"></div>
  <button class="d-item" onclick="go('guide')" style="color:var(--neon)">${ic('file',20)} Entenda como o NEXUS funciona</button>
  <button class="d-item js-install" onclick="installApp()" style="color:var(--neon)">${ic('download',20)} BAIXAR APP</button>
  <button class="d-item" onclick="A.switchMascot();closeDrawer()">${ic('swap',20)} Trocar mascote</button>
  <button class="d-item" onclick="A.syncNow();closeDrawer()">${ic('cloud',20)} Sincronizar agora</button>
  <button class="d-item" onclick="closeDrawer();A.genCode()">${ic('share',20)} Gerar código de sync</button>
  <button class="d-item" onclick="closeDrawer();A.openAccount(S.profile.email?'login':'create')">${ic('user',20)} ${p.email?'Trocar conta':'Criar conta'}</button>
  <button class="d-item" onclick="A.toggleMute();closeDrawer()">${ic(S.muted?'volumeoff':'volume',20)} Voz: ${S.muted?'desligada':'ligada'}</button>
  <div class="muted" style="font-size:11px;text-align:center;margin-top:14px">NEXUS OS · v2.4</div>`;
  renderMascots();
  updateInstallButtons();
}

/* ===================== INSTALAÇÃO PWA ===================== */
function isStandalone(){return window.matchMedia('(display-mode: standalone)').matches||window.navigator.standalone===true}
function isIOS(){return /iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)}
function updateInstallButtons(){
  const hide=isStandalone();
  $$('.js-install').forEach(b=>b.classList.toggle('hidden',hide));
}
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();dip=e;updateInstallButtons()});
window.addEventListener('appinstalled',()=>{dip=null;toast('NEXUS OS instalado com sucesso');updateInstallButtons()});
function installApp(){
  if(dip){
    dip.prompt();
    dip.userChoice.then(()=>{dip=null}).catch(()=>{});
    return;
  }
  if(isIOS()){
    sheet(`<h3>Instalar no iPhone</h3>
    <p class="muted" style="margin-top:0">Abra esta página no Safari e siga os passos:</p>
    <div class="step"><span class="n">1</span><div><b>Toque em Compartilhar</b><div class="muted">Ícone na barra inferior do Safari</div><div style="margin-top:8px;color:var(--neon)">${ic('share',32)}</div></div></div>
    <div class="step"><span class="n">2</span><div><b>Role e toque em "Adicionar à Tela de Início"</b><div style="margin-top:8px;color:var(--neon)">${ic('addbox',32)}</div></div></div>
    <div class="step"><span class="n">3</span><div><b>Confirme em "Adicionar"</b><div class="muted">O NEXUS OS aparecerá como app na sua tela inicial.</div></div></div>`);
    return;
  }
  sheet(`<h3>Instalar o NEXUS OS</h3>
  <div class="step"><span class="n">1</span><div><b>Abra o menu do navegador</b><div class="muted">Chrome/Edge: três pontinhos no canto superior</div></div></div>
  <div class="step"><span class="n">2</span><div><b>Toque em "Instalar app" ou "Adicionar à tela inicial"</b><div class="muted">Se a opção não aparecer, abra o endereço do app em HTTPS e recarregue a página.</div></div></div>`);
}

/* ===================== WIDGET FLUTUANTE ===================== */
let fwDrag=null,fwInertia=0;
function fwSize(){const f=$('#fw');return {w:f.offsetWidth,h:f.offsetHeight}}
function fwPlace(x,y){
  const f=$('#fw'),s=fwSize();
  const maxX=window.innerWidth-s.w-6,maxY=window.innerHeight-s.h-6,minY=6;
  x=Math.max(6,Math.min(maxX,x));y=Math.max(minY,Math.min(maxY,y));
  f.style.left=x+'px';f.style.top=y+'px';
  S.widget.x=x;S.widget.y=y;
  placeNear($('#fwp'));placeNear($('#fw-tip'));
  return {x:x,y:y,bx:x<=6||x>=maxX,by:y<=minY||y>=maxY};
}
function placeNear(el){
  if(!el||el.classList.contains('hidden'))return;
  const f=$('#fw').getBoundingClientRect(),w=el.offsetWidth,h=el.offsetHeight;
  let x=f.left+f.width/2-w/2;x=Math.max(8,Math.min(window.innerWidth-w-8,x));
  let y=f.top-h-10;if(y<8)y=f.bottom+10;
  if(y+h>window.innerHeight-8)y=Math.max(8,window.innerHeight-h-8);
  el.style.left=x+'px';el.style.top=y+'px';
}
function buildWidget(){
  const w=document.createElement('div');w.id='fw';
  w.innerHTML=`<div class="fw-body glass"><div class="fw-mx" data-mx="active"></div><span id="fw-badge" class="fw-badge"></span></div>`;
  document.body.appendChild(w);
  const p=document.createElement('div');p.id='fwp';p.className='glass hidden';
  p.innerHTML=`<div class="between"><b class="h-title" data-name>${esc(activeName())}</b><div class="row" style="gap:6px">
    <button class="icon-btn sm js-mic" onclick="listen()" aria-label="Microfone">${ic('mic',18)}</button>
    <button class="icon-btn sm" onclick="A.switchMascot()" aria-label="Trocar mascote">${ic('swap',18)}</button>
    <button class="icon-btn sm" onclick="A.fwCollapse()" aria-label="Recolher ou expandir">${ic('minimize',18)}</button>
    <button class="icon-btn sm" onclick="A.fwClose()" aria-label="Fechar">${ic('x',18)}</button></div></div>
  <div id="fwp-say">Toque no microfone ou escreva um comando.</div>
  <form class="chat-in" onsubmit="return A.fwSend(event)"><input id="fwp-in" class="in" placeholder="Comando rápido..." autocomplete="off"><button class="icon-btn sm primary" aria-label="Enviar">${ic('send',18)}</button></form>`;
  document.body.appendChild(p);
  const tip=document.createElement('div');tip.id='fw-tip';tip.className='glass hidden';document.body.appendChild(tip);

  if(S.widget.small)w.classList.add('small');
  const s=fwSize();
  const x=S.widget.x==null?window.innerWidth-s.w-12:S.widget.x,y=S.widget.y==null?window.innerHeight-s.h-100:S.widget.y;
  fwPlace(x,y);

  let last=null;
  w.addEventListener('pointerdown',e=>{
    cancelAnimationFrame(fwInertia);
    try{w.setPointerCapture(e.pointerId)}catch(_){}
    const r=w.getBoundingClientRect();
    fwDrag={dx:e.clientX-r.left,dy:e.clientY-r.top,sx:e.clientX,sy:e.clientY,moved:false,vx:0,vy:0};
    last={x:e.clientX,y:e.clientY,t:performance.now()};
    w.classList.add('drag');
  });
  w.addEventListener('pointermove',e=>{
    if(!fwDrag)return;
    if(Math.abs(e.clientX-fwDrag.sx)+Math.abs(e.clientY-fwDrag.sy)>6)fwDrag.moved=true;
    if(fwDrag.moved){
      const now=performance.now(),dt=Math.max(1,now-last.t);
      fwDrag.vx=(e.clientX-last.x)/dt*16;fwDrag.vy=(e.clientY-last.y)/dt*16;
      last={x:e.clientX,y:e.clientY,t:now};
      fwPlace(e.clientX-fwDrag.dx,e.clientY-fwDrag.dy);
    }
  });
  const end=()=>{
    if(!fwDrag)return;
    w.classList.remove('drag');
    const d=fwDrag;fwDrag=null;
    if(!d.moved){A.fwToggle();return}
    let vx=d.vx,vy=d.vy;
    const glide=()=>{
      const r=w.getBoundingClientRect();
      const o=fwPlace(r.left+vx,r.top+vy);
      if(o.bx)vx*=-.5;if(o.by)vy*=-.5;
      vx*=.92;vy*=.92;
      if(Math.abs(vx)>.3||Math.abs(vy)>.3)fwInertia=requestAnimationFrame(glide);else persist();
    };
    if(Math.abs(vx)>1||Math.abs(vy)>1)fwInertia=requestAnimationFrame(glide);else persist();
  };
  w.addEventListener('pointerup',end);
  w.addEventListener('pointercancel',end);
  window.addEventListener('resize',()=>{const r=w.getBoundingClientRect();fwPlace(r.left,r.top);if(curTab==='brain'&&brainMode==='graph')startGraph()});
}
A.fwToggle=function(){
  const p=$('#fwp');
  $('#fw-tip').classList.add('hidden');
  if(p.classList.contains('hidden')){p.classList.remove('hidden');placeNear(p);const i=$('#fwp-in');if(i&&window.innerWidth>700)i.focus()}
  else p.classList.add('hidden');
};
A.fwClose=function(){$('#fwp').classList.add('hidden')};
A.fwCollapse=function(){
  const w=$('#fw');w.classList.toggle('small');S.widget.small=w.classList.contains('small');persist();
  setTimeout(()=>{const r=w.getBoundingClientRect();fwPlace(r.left,r.top)},280);
};
A.fwSend=function(e){e.preventDefault();const i=$('#fwp-in');const v=i.value;i.value='';ask(v);return false};
function fwTip(text){
  const p=$('#fwp');
  if(!p||!p.classList.contains('hidden'))return;
  const tip=$('#fw-tip');tip.textContent=text.length>150?text.slice(0,147)+'…':text;
  tip.classList.remove('hidden');placeNear(tip);
  clearTimeout(tipT);tipT=setTimeout(()=>tip.classList.add('hidden'),6500);
}

/* ===================== BOAS-VINDAS ===================== */
function welcome(){
  sheet(`<h3>Bem-vindo ao NEXUS OS</h3>
  <p class="muted" style="margin-top:0">Escolha seu companheiro. Você pode trocar e renomear a qualquer momento.</p>
  <div class="mx-pair"><button class="${S.profile.mascot==='nexus'?'on':''}" onclick="A.pickMascot('nexus');closeSheet();welcomeDone()"><div class="pv" data-mx="nexus"></div>${esc(nameOf('nexus'))}</button><button class="${S.profile.mascot==='bibi'?'on':''}" onclick="A.pickMascot('bibi');closeSheet();welcomeDone()"><div class="pv" data-mx="bibi"></div>${esc(nameOf('bibi'))}</button></div>
  <button class="btn primary full" style="margin-top:14px" onclick="closeSheet();welcomeDone();A.openAccount('create')">Criar conta</button>
  <button class="btn full" style="margin-top:8px" onclick="closeSheet();welcomeDone()">Continuar sem conta</button>
  <button class="btn full" style="margin-top:8px" onclick="closeSheet();welcomeDone();A.openRestore()">Restaurar com código</button>`);
}
function welcomeDone(){S.seenWelcome=true;persist()}

/* ===================== INIT ===================== */
function idleBehavior(){
  if(speaking||curState!=='idle')return;
  if(Math.random()<.7)curiousLook();
}
function registerSW(){
  if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol)){
    navigator.serviceWorker.register('sw.js').catch(()=>{});
  }
}
function init(){
  applyTheme();
  initCal();
  renderDrawer();
  buildWidget();
  $('#menu-btn').addEventListener('click',openDrawer);
  $('#scrim').addEventListener('click',closeDrawer);
  $('#bnav').innerHTML=TABS.slice(0,5).map(t=>`<button data-go="${t.id}" onclick="go('${t.id}')" aria-label="${t.label}">${ic(t.icon,22)}<span>${t.label}</span></button>`).join('');
  applyNames();
  go(TABS.some(t=>t.id===location.hash.slice(1))?location.hash.slice(1):'chat');
  startReminderLoop();
  setInterval(idleBehavior,5500);
  registerSW();
  if('speechSynthesis' in window)speechSynthesis.getVoices();
  connectCloud();
  if(!S.seenWelcome&&!S.profile.email)setTimeout(welcome,500);
  else maybeBriefing();
  document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeSheet();closeDrawer()}});
}
document.addEventListener('DOMContentLoaded',init);
