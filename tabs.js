'use strict';
/* ===================== ATALHOS (dados) ===================== */
const G_ = {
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
{id:'d-tiktok',name:'TikTok',url:'https://www.tiktok.com',color:'#25f4ee',g:'tiktok',def:true}
];

/* ===================== MASCOTE / TEMA ===================== */
function setMascot(kind,silent){
  S.profile.mascot=kind;S.theme=kind==='bibi'?'rose':'green';
  applyTheme();applyNames();save();renderDrawer();
  renderMascots();
  if(!silent){render();say('Olá! Agora quem fala é '+nameOf(kind)+'.',true)}
}
A.switchMascot=function(){setMascot(S.profile.mascot==='nexus'?'bibi':'nexus')};
A.pickMascot=function(k){if(k!==S.profile.mascot)setMascot(k)};
A.toggleTheme=function(){S.theme=S.theme==='rose'?'green':'rose';applyTheme();save();render()};
A.toggleMute=function(){S.muted=!S.muted;if(S.muted)stopSpeak();save();render();toast(S.muted?'Voz desativada':'Voz ativada')};
A.toggleHide=function(){S.hide=!S.hide;save();render()};
A.setName=function(k,v){v=v.trim().slice(0,16)||(k==='bibi'?'BIBI':'NEXUS');S.names[k]=v;save();applyNames();renderDrawer();$$('[data-mx-name]').forEach(e=>{e.textContent=nameOf(e.dataset.mxName)});toast('Nome atualizado: '+v)};

/* ===================== CHAT ===================== */
function renderChat(){
  $('#tab-chat').innerHTML=`<div class="grid2">
  <section class="glass pad hero">
    <div class="hero-mx" data-mx="active"></div>
    <h2 class="h-title" data-name>${esc(activeName())}</h2>
    <p class="muted" style="margin:0 0 6px">Seu assistente pessoal · voz, finanças, agenda e memória</p>
    <div class="chips" style="justify-content:center">
      <button class="chip" data-q="Qual meu saldo?" onclick="A.quick(this.dataset.q)">Saldo</button>
      <button class="chip" data-q="Adicione 50 reais de venda" onclick="A.quick(this.dataset.q)">+R$ 50 venda</button>
      <button class="chip" data-q="Resumo do dia" onclick="A.quick(this.dataset.q)">Briefing</button>
      <button class="chip" data-q="Abrir YouTube" onclick="A.quick(this.dataset.q)">YouTube</button>
      <button class="chip" data-q="Ajuda" onclick="A.quick(this.dataset.q)">Ajuda</button>
      <button class="chip" onclick="openMsgGen()">${ic('msg',16)} Gerar mensagem</button>
      <button class="chip" onclick="go('guide')">${ic('file',16)} Entenda como o NEXUS funciona</button>
    </div>
  </section>
  <section class="glass pad chatbox">
    <div id="msgs" class="msgs"></div>
    <form class="chat-in" onsubmit="return A.send(event)">
      <button type="button" class="icon-btn js-mic" onclick="listen()" aria-label="Microfone">${ic('mic',22)}</button>
      <input id="chat-input" class="in" placeholder="Fale com ${esc(activeName())}..." autocomplete="off">
      <button class="icon-btn primary" aria-label="Enviar">${ic('send',22)}</button>
    </form>
  </section></div>`;
  const box=$('#msgs');
  if(!S.chat.length){S.chat.push({role:'bot',text:'Olá! Eu sou '+activeName()+'. Diga "ajuda" para ver o que posso fazer.',t:Date.now()});persist()}
  S.chat.slice(-40).forEach(c=>{const d=document.createElement('div');d.className='msg '+c.role;d.textContent=c.text;box.appendChild(d)});
  box.scrollTop=box.scrollHeight;
}
A.send=function(e){e.preventDefault();const i=$('#chat-input');const v=i.value;i.value='';ask(v);return false};
A.quick=function(t){ask(t)};

/* ===================== CARTEIRA ===================== */
let txType='in';
A.setTxType=function(t){txType=t;$$('#tx-seg button').forEach(b=>b.classList.toggle('on',b.dataset.t===t))};
function renderWallet(){
  const inn=S.tx.filter(t=>t.type==='in').reduce((a,t)=>a+t.amt,0),out=S.tx.filter(t=>t.type==='out').reduce((a,t)=>a+t.amt,0);
  const tot=inn+out,pct=tot?Math.round(inn/tot*100):50;
  const mk=t=>t.getFullYear()+'-'+pad(t.getMonth()+1);const curM=mk(new Date());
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
    <div class="between"><span class="mono">${brl(g.saved)} / ${brl(g.target)}</span><b class="mono" style="color:var(--neon)">${p}%</b></div>
    <div class="row" style="margin-top:8px"><input id="gd-${g.id}" class="in" inputmode="decimal" placeholder="Valor"><button class="btn sm" onclick="A.depositGoal('${g.id}')">Depositar</button></div></div>`}).join('')||'<p class="muted">Crie um cofrinho para acompanhar uma meta.</p>';
  const txHtml=S.tx.slice(0,25).map(t=>`<div class="li"><div class="li-ic ${t.type}">${ic(t.type==='in'?'plus':'minus')}</div>
    <div class="grow"><b>${esc(t.desc||t.cat)}</b><small>${esc(t.cat)} · ${new Date(t.date).toLocaleDateString('pt-BR',{day:'2-digit',month:'short'})}</small></div>
    <b class="mono amt ${t.type}">${t.type==='in'?'+':'-'}${brl(t.amt)}</b>
    <button class="icon-btn sm" onclick="A.delTx('${t.id}')" aria-label="Remover">${ic('trash',16)}</button></div>`).join('')||'<p class="muted">Sem lançamentos ainda.</p>';
  $('#tab-wallet').innerHTML=`
  <section class="glass pad">
    <div class="between"><span class="muted">Saldo total</span><button class="icon-btn sm" onclick="A.toggleHide()" aria-label="Ocultar valores">${ic(S.hide?'eyeoff':'eye')}</button></div>
    <div class="bal mono">${brl(inn-out)}</div>
    <div class="flow"><i style="width:${pct}%"></i></div>
    <div class="grid2s"><div class="mini in"><span>Entradas</span><b class="mono">${brl(inn)}</b></div><div class="mini out"><span>Saídas</span><b class="mono">${brl(out)}</b></div></div>
    <div class="row wrap">${[10,50,100].map(v=>`<button class="btn grow" onclick="A.quickAdd(${v})">+R$ ${v}</button>`).join('')}</div>
  </section>
  <div class="grid2">
   <section class="glass pad"><div class="sec-t">${ic('plus',16)} Novo lançamento</div>
    <div class="seg" id="tx-seg" style="margin-bottom:10px"><button data-t="in" class="${txType==='in'?'on':''}" onclick="A.setTxType('in')">Entrada</button><button data-t="out" class="${txType==='out'?'on':''}" onclick="A.setTxType('out')">Saída</button></div>
    <input id="tx-amt" class="in mono" inputmode="decimal" placeholder="Valor (ex.: 42,50)">
    <select id="tx-cat" class="in" style="margin-top:8px">${CATS.map(c=>`<option>${c}</option>`).join('')}</select>
    <input id="tx-desc" class="in" style="margin-top:8px" placeholder="Descrição">
    <button class="btn primary full" style="margin-top:10px" onclick="A.addTxForm()">Lançar</button></section>
   <section class="glass pad"><div class="sec-t">${ic('target',16)} Cofrinhos e metas</div>${goalsHtml}
    <div class="row" style="margin-top:6px"><input id="g-name" class="in" placeholder="Meta (ex.: Meu PC)"><input id="g-target" class="in mono" inputmode="decimal" placeholder="R$ alvo" style="max-width:120px"></div>
    <button class="btn full" style="margin-top:8px" onclick="A.addGoal()">${ic('plus',16)} Criar meta</button></section>
  </div>
  <div class="grid2">
   <section class="glass pad"><div class="sec-t">${ic('bell',16)} Gastos fixos / assinaturas</div>
    <p class="muted" style="margin:-6px 0 8px">Total mensal: <b class="mono">${brl(fixTotal)}</b></p>${fixedHtml}
    <div class="row" style="margin-top:8px"><input id="f-name" class="in" placeholder="Nome"><input id="f-amt" class="in mono" inputmode="decimal" placeholder="R$" style="max-width:90px"><input id="f-day" class="in mono" inputmode="numeric" placeholder="Dia" style="max-width:70px"></div>
    <button class="btn full" style="margin-top:8px" onclick="A.addFixed()">${ic('plus',16)} Adicionar conta fixa</button></section>
   <section class="glass pad"><div class="sec-t">${ic('file',16)} Histórico</div>${txHtml}</section>
  </div>`;
}
function num(v){const m=parseMoney(String(v));return m?m.v:NaN}
A.quickAdd=function(v){addTx('in',v,'Pix','Lançamento rápido');render()};
A.addTxForm=function(){
  const v=num(val('tx-amt'));if(!(v>0)){toast('Informe um valor válido');return}
  addTx(txType,v,val('tx-cat'),val('tx-desc').trim());render();
};
A.delTx=function(id){const t=S.tx.find(x=>x.id===id);if(t&&t.goalId){const g=S.goals.find(x=>x.id===t.goalId);if(g)g.saved=Math.max(0,g.saved-t.amt)}S.tx=S.tx.filter(x=>x.id!==id);save();render()};
A.addGoal=function(){const n=val('g-name').trim(),t=num(val('g-target'));if(!n||!(t>0)){toast('Informe nome e valor alvo');return}S.goals.push({id:uid(),name:n,target:t,saved:0});save();render()};
A.delGoal=function(id){S.goals=S.goals.filter(g=>g.id!==id);save();render()};
A.depositGoal=function(id){
  const v=num(val('gd-'+id));if(!(v>0)){toast('Informe o valor');return}
  const g=S.goals.find(x=>x.id===id);if(!g)return;
  g.saved+=v;addTx('out',v,'Investimento','Meta: '+g.name,{goalId:g.id});
  if(g.saved>=g.target)say('Meta "'+g.name+'" alcançada! Parabéns!',true);
  render();
};
A.addFixed=function(){
  const n=val('f-name').trim(),a=num(val('f-amt')),d=parseInt(val('f-day'),10);
  if(!n||!(a>0)||!(d>=1&&d<=31)){toast('Informe nome, valor e dia (1-31)');return}
  S.fixed.push({id:uid(),name:n,amt:a,day:d});save();render();
};
A.delFixed=function(id){S.fixed=S.fixed.filter(f=>f.id!==id);save();render()};
A.payFixed=function(id){const f=S.fixed.find(x=>x.id===id);if(!f)return;addTx('out',f.amt,'Contas Fixas',f.name,{fixedId:f.id});render()};

/* ===================== CALENDÁRIO 2027 ===================== */
const HOL={'01-01':{t:'n',n:'Confraternização Universal'},'01-06':{t:'c',n:'Dia de Reis'},'02-08':{t:'f',n:'Carnaval (segunda)'},'02-09':{t:'f',n:'Carnaval (terça)'},'02-10':{t:'f',n:'Quarta-feira de Cinzas (até 14h)'},'03-06':{t:'r',n:'Data Magna de Pernambuco'},'03-08':{t:'c',n:'Dia Internacional da Mulher'},'03-15':{t:'c',n:'Dia do Consumidor'},'03-21':{t:'c',n:'Domingo de Ramos'},'03-25':{t:'f',n:'Quinta-feira Santa'},'03-26':{t:'n',n:'Sexta-feira Santa'},'03-28':{t:'c',n:'Páscoa'},'04-19':{t:'c',n:'Dia dos Povos Indígenas'},'04-21':{t:'n',n:'Tiradentes'},'04-22':{t:'c',n:'Descobrimento do Brasil'},'05-01':{t:'n',n:'Dia do Trabalho'},'05-09':{t:'c',n:'Dia das Mães'},'05-18':{t:'k',n:'Emancipação política de Caruaru'},'05-27':{t:'f',n:'Corpus Christi'},'06-12':{t:'c',n:'Dia dos Namorados'},'06-24':{t:'r',n:'São João'},'06-29':{t:'r',n:'São Pedro'},'07-16':{t:'r',n:'Nossa Senhora do Carmo (Recife)'},'07-20':{t:'c',n:'Dia do Amigo'},'08-08':{t:'c',n:'Dia dos Pais'},'09-07':{t:'n',n:'Independência do Brasil'},'09-15':{t:'k',n:'Nossa Senhora das Dores, padroeira de Caruaru'},'10-12':{t:'n',n:'Nossa Sra. Aparecida'},'10-15':{t:'c',n:'Dia do Professor'},'10-31':{t:'c',n:'Halloween'},'11-02':{t:'n',n:'Finados'},'11-15':{t:'n',n:'Proclamação da República'},'11-20':{t:'n',n:'Consciência Negra'},'11-26':{t:'c',n:'Black Friday'},'12-08':{t:'r',n:'Nossa Senhora da Conceição (Recife)'},'12-24':{t:'c',n:'Véspera de Natal'},'12-25':{t:'n',n:'Natal'},'12-31':{t:'c',n:'Véspera de Ano Novo'}};
const HOLT={n:'Feriado nacional',f:'Ponto facultativo',r:'Feriado regional (PE/Recife)',k:'Feriado municipal (Caruaru)',c:'Data comemorativa'};
function holListHTML(){
  const m=pad(calM+1);
  const l=Object.keys(HOL).filter(k=>k.slice(0,2)===m).sort();
  return `<div class="hol-list"><div class="sec-t" style="margin:8px 0 4px">${ic('flame',16)} Feriados de ${MONTHS[calM]}</div>`+(l.map(k=>{const d=+k.slice(3),h=HOL[k],wd=WDS[new Date(2027,calM,d).getDay()];return `<button class="hol-row" onclick="A.calSelect('2027-${k}')"><span class="dn">${d}</span><span class="grow">${esc(h.n)}<br><small>${wd} · ${HOLT[h.t]}</small></span></button>`}).join('')||'<p class="muted">Sem feriados neste mês.</p>')+`<div class="hol-leg"><span><i style="background:#ffc857"></i>Nacional/facultativo</span><span><i style="background:#5eead4"></i>Regional PE/Recife</span><span><i style="background:#b79cff"></i>Caruaru</span><span><i style="background:var(--neon)"></i>Comemorativa</span></div></div>`;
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
    const ds='2027-'+pad(calM+1)+'-'+pad(d),evs=S.events.filter(e=>e.date===ds),hol=HOL[pad(calM+1)+'-'+pad(d)];
    const urg=evs.some(e=>e.prio==='urgente');
    cells+=`<button class="d ${hol?'hol-'+hol.t:''} ${ds===today?'today':''} ${ds===calSel?'sel':''}" title="${hol?esc(hol.n):''}" onclick="A.calSelect('${ds}')">${d}${evs.length?`<span class="dot ${urg?'u':''}"></span>`:''}</button>`;
  }
  const sd=calSel.split('-'),sdate=new Date(+sd[0],+sd[1]-1,+sd[2]);
  const dayEvs=S.events.filter(e=>e.date===calSel).sort((a,b)=>(a.time||'').localeCompare(b.time||''));
  const hol=HOL[sd[1]+'-'+sd[2]];
  const up=S.events.filter(e=>new Date(e.date+'T'+(e.time||'00:00')).getTime()>=Date.now()).sort((a,b)=>(a.date+(a.time||'')).localeCompare(b.date+(b.time||''))).slice(0,5);
  $('#tab-calendar').innerHTML=`<div class="grid2">
  <section class="glass pad">
   <div class="between" style="margin-bottom:10px"><button class="icon-btn" onclick="A.calMove(-1)" ${calM===0?'disabled style="opacity:.3"':''} aria-label="Mês anterior">${ic('chevL')}</button><h3 class="h-title">${MONTHS[calM]} 2027</h3><button class="icon-btn" onclick="A.calMove(1)" ${calM===11?'disabled style="opacity:.3"':''} aria-label="Próximo mês">${ic('chevR')}</button></div>
   <div class="cal-h">${WDS.map(w=>`<span>${w}</span>`).join('')}</div>
   <div class="cal" id="cal-grid">${cells}</div>
   ${holListHTML()}
   <div class="row wrap" style="margin-top:10px;gap:6px">${MONTHS.map((m,i)=>`<button class="chip" style="min-height:32px;padding:0 10px;font-size:11px;${i===calM?'background:rgba(var(--neon-rgb),.3)':''}" onclick="calM=${i};A.calMove(0)">${m.slice(0,3)}</button>`).join('')}</div>
  </section>
  <div class="col">
   <section class="glass pad"><div class="sec-t">${ic('calendar',16)} ${WD[sdate.getDay()]}, ${+sd[2]} de ${MONTHS[+sd[1]-1]}</div>
    ${hol?`<p class="hol-tag hol-${hol.t}">${esc(HOLT[hol.t])}: ${esc(hol.n)}</p>`:''}
    ${dayEvs.map(e=>`<div class="li"><div class="li-ic mono" style="font-size:12px">${esc(e.time||'--')}</div><div class="grow"><b>${esc(e.title)}</b><small class="prio-${e.prio}">${esc(e.cat)} · ${esc(e.prio)}</small></div><button class="icon-btn sm" onclick="A.delEvent('${e.id}')" aria-label="Remover">${ic('trash',16)}</button></div>`).join('')||'<p class="muted">Nenhum compromisso neste dia.</p>'}
    <div style="margin-top:10px"><div class="grid2s" style="margin:0 0 8px"><input id="ev-time" type="time" class="in mono" value="09:00"><select id="ev-cat" class="in"><option>Pessoal</option><option>Trabalho</option><option>Reunião</option><option>Saúde</option><option>Financeiro</option><option>Outro</option></select></div>
    <input id="ev-title" class="in" placeholder="Título do compromisso">
    <select id="ev-prio" class="in" style="margin-top:8px"><option value="normal">Normal</option><option value="importante">Importante</option><option value="urgente">Urgente</option></select>
    <button class="btn primary full" style="margin-top:10px" onclick="A.addEvent()">${ic('plus',16)} Adicionar evento</button></div>
   </section>
   <section class="glass pad"><div class="sec-t">${ic('timer',16)} Próximos eventos</div>
    ${up.map(e=>`<div class="li"><div class="grow"><b>${esc(e.title)}</b><small>${fmtDate(e.date)} ${esc(e.time||'')}</small></div><span class="badge ${daysTo(e.date,e.time)<=7?'warn':''} mono">${daysTo(e.date,e.time)} d</span></div>`).join('')||'<p class="muted">Sem eventos futuros.</p>'}
   </section>
  </div></div>`;
  let sx=null;const g=$('#cal-grid');
  g.addEventListener('touchstart',e=>{sx=e.touches[0].clientX},{passive:true});
  g.addEventListener('touchend',e=>{if(sx==null)return;const dx=e.changedTouches[0].clientX-sx;sx=null;if(Math.abs(dx)>55)A.calMove(dx<0?1:-1)},{passive:true});
}
A.addEvent=function(){
  const t=val('ev-title').trim();if(!t){toast('Informe o título');return}
  S.events.push({id:uid(),date:calSel,time:val('ev-time'),title:t,cat:val('ev-cat'),prio:val('ev-prio')});save();
  curiousLook();renderCalendar();renderMascots();
};
A.delEvent=function(id){S.events=S.events.filter(e=>e.id!==id);save();renderCalendar();renderMascots()};

/* ===================== CÉREBRO ===================== */
let brainMode='graph',vaultOpen=false,brainQ='';
const PAL=['#00ff66','#34d399','#5eead4','#a3e635','#f5d08a','#ff2e93'];
const GR={nodes:[],edges:[],map:{},raf:0,w:0,h:0,dpr:1,drag:null,ctx:null};

function memFormHTML(p,m){
  m=m||{};
  const others=S.brain.filter(x=>!x.secret&&x.id!==m.id);
  return `<label class="lb">Título</label><input id="${p}title" class="in" value="${esc(m.title||'')}">
  <label class="lb" style="margin-top:8px">Conteúdo</label><textarea id="${p}body" class="in">${esc(m.body||'')}</textarea>
  <div class="grid2s" style="margin:8px 0 0"><div><label class="lb">Categoria</label><select id="${p}cat" class="in">${MEM_CATS.map(c=>`<option ${m.cat===c?'selected':''}>${c}</option>`).join('')}</select></div><div><label class="lb">Tags (vírgula)</label><input id="${p}tags" class="in" value="${esc((m.tags||[]).join(', '))}"></div></div>
  ${others.length?`<label class="lb" style="margin-top:8px">Ligar a memórias existentes (múltipla escolha)</label><select id="${p}links" class="in" multiple size="3">${others.map(o=>`<option value="${o.id}" ${(m.links||[]).indexOf(o.id)>=0?'selected':''}>${esc(o.title)}</option>`).join('')}</select>`:''}
  ${m.id?'':`<label class="row" style="margin-top:10px;min-height:44px"><input type="checkbox" id="${p}secret" ${vaultOpen?'':'disabled'}> <span>${ic('lock',16)} Guardar no Cofre PIN ${vaultOpen?'':'(desbloqueie o cofre abaixo)'}</span></label>`}`;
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
A.brainSearch=function(v){brainQ=v;const b=$('#blist');if(b)b.innerHTML=brainListHTML()};

function memCardHTML(m,vault){
  return `<div class="card-mem"><div class="between"><h4>${vault?ic('lock',14)+' ':''}${esc(m.title)}</h4><span class="chip tag">${esc(m.cat)}</span></div>
  ${vault?`<p class="mono" id="sv-${m.id}">••••••••</p>`:`<p>${esc((m.body||'').slice(0,160))}${(m.body||'').length>160?'…':''}</p>`}
  <div class="row wrap" style="gap:6px;margin-bottom:8px">${(m.tags||[]).map(t=>`<span class="chip tag">#${esc(t)}</span>`).join('')}</div>
  <div class="row wrap" style="gap:6px">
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
  return `<div class="between" style="margin-bottom:8px"><span class="badge ok">Cofre aberto</span><button class="btn sm" onclick="A.lockVault()">${ic('lock',16)} Trancar</button></div>`+(secs.map(m=>memCardHTML(m,true)).join('')||'<p class="muted">Cofre vazio. Marque "Guardar no Cofre PIN" ao criar uma memória.</p>');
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
  ${brainMode==='graph'?`<section class="glass gwrap"><canvas id="bgraph"></canvas></section><p class="muted" style="text-align:center;margin:0">Toque em um nó para ver detalhes. Arraste para reorganizar. Linhas tracejadas são conexões automáticas por palavras-chave.</p>
  <details class="glass pad"><summary style="min-height:44px;display:flex;align-items:center;cursor:pointer;font-weight:700">${ic('plus',16)}&nbsp; Nova memória</summary>${memFormHTML('mn-')}<button class="btn primary full" style="margin-top:12px" onclick="A.addMem()">Salvar memória</button></details>`
  :`<div class="grid2"><div class="col">
   <section class="glass pad"><div class="row"><span style="color:var(--muted)">${ic('search')}</span><input class="in" placeholder="Buscar memórias, tags..." value="${esc(brainQ)}" oninput="A.brainSearch(this.value)"></div></section>
   <section class="glass pad"><div class="sec-t">${ic('brain',16)} Memórias</div><div id="blist">${brainListHTML()}</div></section></div>
   <div class="col"><section class="glass pad"><div class="sec-t">${ic('plus',16)} Nova memória</div>${memFormHTML('mn-')}<button class="btn primary full" style="margin-top:12px" onclick="A.addMem()">Salvar memória</button></section>
   <section class="glass pad"><div class="sec-t">${ic('lock',16)} Cofre PIN</div>${vaultHTML()}</section></div></div>`}
  <section class="glass pad"><div class="sec-t">${ic('download',16)} Exportar Cérebro para IA</div><div class="row wrap"><button class="btn grow" onclick="A.exportBrain('jsonl')">${ic('file',16)} JSONL</button><button class="btn grow" onclick="A.exportBrain('md')">${ic('file',16)} Markdown</button></div></section>`;
  if(brainMode==='graph')startGraph();else stopGraph();
}

function openMemory(id){
  const m=S.brain.find(x=>x.id===id);if(!m)return;
  const fwd=(m.links||[]).map(l=>S.brain.find(x=>x.id===l)).filter(x=>x&&!x.secret);
  const back=S.brain.filter(x=>!x.secret&&(x.links||[]).indexOf(m.id)>=0&&fwd.indexOf(x)<0);
  const conns=fwd.concat(back);
  const others=S.brain.filter(x=>!x.secret&&x.id!==m.id&&conns.indexOf(x)<0);
  sheet(`<h3>${esc(m.title)}</h3><span class="chip tag">${esc(m.cat)}</span>
  <p style="white-space:pre-wrap;margin:12px 0">${esc(m.body)||'<span class="muted">Sem conteúdo</span>'}</p>
  <div class="row wrap" style="gap:6px">${(m.tags||[]).map(t=>`<span class="chip tag">#${esc(t)}</span>`).join('')}</div>
  <div class="sec-t" style="margin-top:14px">${ic('link',16)} Conexões</div>
  <div class="row wrap" style="gap:6px">${conns.map(c=>`<button class="chip" onclick="openMemory('${c.id}')">${esc(c.title)}</button>`).join('')||'<span class="muted">Sem conexões ainda.</span>'}</div>
  ${others.length?`<div class="row" style="margin-top:10px"><select id="cn-sel" class="in">${others.map(o=>`<option value="${o.id}">${esc(o.title)}</option>`).join('')}</select><button class="btn" onclick="A.connectMem('${m.id}')">${ic('link',16)} Ligar</button></div>`:''}
  <div class="row wrap" style="margin-top:14px"><button class="btn grow" onclick="A.copyMem('${m.id}')">${ic('copy',16)} Copiar</button><button class="btn grow" onclick="A.editMem('${m.id}')">${ic('edit',16)} Editar</button><button class="btn danger grow" onclick="A.delMem('${m.id}')">${ic('trash',16)} Apagar</button></div>`);
}
A.connectMem=function(id){const m=S.brain.find(x=>x.id===id),t=val('cn-sel');if(!m||!t)return;if(m.links.indexOf(t)<0)m.links.push(t);save();openMemory(id);if(curTab==='brain'&&brainMode==='graph')buildGraph()};
A.editMem=function(id){
  const m=S.brain.find(x=>x.id===id);if(!m)return;
  sheet(`<h3>Editar memória</h3>${memFormHTML('me-',m)}<button class="btn primary full" style="margin-top:12px" onclick="A.saveMem('${id}')">Salvar</button>`);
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

/* --- grafo --- */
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
  GR.raf=requestAnimationFrame(graphLoop);
}
function stopGraph(){cancelAnimationFrame(GR.raf);GR.raf=0;GR.drag=null}
A.nodeTap=function(n){
  if(n.type==='mem')openMemory(n.id);
  else if(n.type==='cat')openCat(n.label);
  else toast(activeName()+': '+S.brain.filter(m=>!m.secret).length+' memórias conectadas');
};
function graphLoop(){
  if(!GR.raf)return;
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
    c.fillStyle='#e8f1ec';c.textAlign='center';
    if(n.type==='c'){c.font='700 12px "Space Grotesk",sans-serif';c.fillText(n.label,n.x,n.y+n.r+15)}
    else if(n.type==='cat'){c.font='600 10px Inter,sans-serif';c.fillText(n.label,n.x,n.y+n.r+13)}
    else{c.font='9px Inter,sans-serif';c.globalAlpha=.85;c.fillText(n.label.length>16?n.label.slice(0,15)+'…':n.label,n.x,n.y+n.r+12);c.globalAlpha=1}
  });
}

/* ===================== FOCO: lembretes, pomodoro, hábitos ===================== */
const P={mode:'focus',left:1500,run:false,iv:null};
function fmtT(s){return pad(Math.floor(s/60))+':'+pad(s%60)}
function beep(){
  try{const ac=new (window.AudioContext||window.webkitAudioContext)();[0,.25,.5].forEach(d=>{const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=880;o.connect(g);g.connect(ac.destination);g.gain.setValueAtTime(.15,ac.currentTime+d);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+d+.2);o.start(ac.currentTime+d);o.stop(ac.currentTime+d+.22)})}catch(e){}
}
function updatePomoUI(){
  const t=$('#pomo-time'),r=$('#pomo-ring'),l=$('#pomo-label'),b=$('#pomo-btn');
  const total=P.mode==='focus'?1500:300;
  if(t)t.textContent=fmtT(P.left);
  if(r)r.setAttribute('stroke-dashoffset',String(565*(1-P.left/total)));
  if(l)l.textContent=P.mode==='focus'?'FOCO':'DESCANSO';
  if(b)b.innerHTML=(P.run?ic('pause',18)+' Pausar':ic('play',18)+' Iniciar');
  const bd=$('#fw-badge');if(bd){bd.textContent=fmtT(P.left);bd.classList.toggle('on',P.run)}
}
function pomoTick(){
  P.left--;
  if(P.left<=0){
    clearInterval(P.iv);P.run=false;beep();
    P.mode=P.mode==='focus'?'break':'focus';P.left=P.mode==='focus'?1500:300;
    say(P.mode==='break'?'Foco concluído! Hora de descansar 5 minutos.':'Descanso encerrado. Vamos voltar ao foco!',true);
  }
  updatePomoUI();
}
function pomoToggle(){
  if(P.run){clearInterval(P.iv);P.run=false}else{P.run=true;P.iv=setInterval(pomoTick,1000);setMood('idle')}
  updatePomoUI();
}
A.pomoToggle=pomoToggle;
A.pomoReset=function(){clearInterval(P.iv);P.run=false;P.left=P.mode==='focus'?1500:300;updatePomoUI()};
A.pomoMode=function(m){clearInterval(P.iv);P.run=false;P.mode=m;P.left=m==='focus'?1500:300;renderFocus();renderMascots()};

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
  <section class="glass pad pomo"><div class="sec-t" style="margin:0">${ic('timer',16)} Pomodoro</div>
   <div class="seg" style="width:100%"><button class="${P.mode==='focus'?'on':''}" onclick="A.pomoMode('focus')">Foco 25</button><button class="${P.mode==='break'?'on':''}" onclick="A.pomoMode('break')">Descanso 5</button></div>
   <div class="ring-w"><svg width="200" height="200" viewBox="0 0 200 200"><circle cx="100" cy="100" r="90" fill="none" stroke="rgba(255,255,255,.08)" stroke-width="10"/><circle id="pomo-ring" cx="100" cy="100" r="90" fill="none" stroke="var(--neon)" stroke-width="10" stroke-linecap="round" stroke-dasharray="565" stroke-dashoffset="0" style="filter:drop-shadow(0 0 8px var(--neon))"/></svg>
   <div class="ring-t"><span id="pomo-time">25:00</span><small id="pomo-label">FOCO</small></div></div>
   <div class="row"><button id="pomo-btn" class="btn primary" onclick="A.pomoToggle()"></button><button class="btn" onclick="A.pomoReset()">${ic('refresh',18)} Reiniciar</button></div></section>
  <section class="glass pad"><div class="sec-t">${ic('flame',16)} Hábitos diários</div>
   ${S.habits.map(h=>{const on=h.days.indexOf(t)>=0;return `<div class="li"><button class="chk ${on?'on':''}" onclick="A.toggleHabit('${h.id}')" aria-label="Marcar hábito">${ic('check',22)}</button><div class="grow"><b>${esc(h.name)}</b><small>${h.days.length} dias no total</small></div><span class="streak">${ic('flame',18)} ${streak(h)}</span><button class="icon-btn sm" onclick="A.delHabit('${h.id}')" aria-label="Remover">${ic('trash',16)}</button></div>`}).join('')||'<p class="muted">Crie hábitos e mantenha sua ofensiva.</p>'}
   <div class="row" style="margin-top:8px"><input id="h-name" class="in" placeholder="Novo hábito (ex.: Beber água)"><button class="icon-btn primary" onclick="A.addHabit()" aria-label="Adicionar">${ic('plus',22)}</button></div></section>
  </div>
  <section class="glass pad"><div class="sec-t">${ic('bell',16)} Lembretes</div>
   ${rems.map(r=>`<div class="li"><button class="chk ${r.done?'on':''}" onclick="A.toggleRem('${r.id}')" aria-label="Concluir">${ic('check',22)}</button><div class="grow"><b class="${r.done?'done-t':''}">${esc(r.text)}</b><small>${fmtDate(r.when)} ${esc(r.when.slice(11,16))}</small></div><button class="icon-btn sm" onclick="A.delRem('${r.id}')" aria-label="Remover">${ic('trash',16)}</button></div>`).join('')||'<p class="muted">Nenhum lembrete.</p>'}
   <input id="rm-text" class="in" style="margin-top:10px" placeholder="O que lembrar?">
   <input id="rm-when" type="datetime-local" class="in mono" style="margin-top:8px" value="${nowLocalISO(d0)}">
   <button class="btn primary full" style="margin-top:10px" onclick="A.addRem()">${ic('plus',16)} Adicionar lembrete</button></section></div>`;
  updatePomoUI();
}
A.addRem=function(){
  const t=val('rm-text').trim(),w=val('rm-when');if(!t||!w){toast('Informe texto e data');return}
  S.reminders.push({id:uid(),text:t,when:w.slice(0,16),done:false});save();curiousLook();
  if('Notification' in window&&Notification.permission==='default')Notification.requestPermission();
  renderFocus();renderMascots();
};
A.toggleRem=function(id){const r=S.reminders.find(x=>x.id===id);if(!r)return;r.done=!r.done;save();if(r.done)setMood('celebrate',1600);renderFocus();renderMascots()};
A.delRem=function(id){S.reminders=S.reminders.filter(r=>r.id!==id);save();renderFocus();renderMascots()};
A.addHabit=function(){const n=val('h-name').trim();if(!n)return;S.habits.push({id:uid(),name:n,days:[]});save();renderFocus();renderMascots()};
A.toggleHabit=function(id){
  const h=S.habits.find(x=>x.id===id);if(!h)return;const t=todayStr(),i=h.days.indexOf(t);
  if(i>=0)h.days.splice(i,1);else{h.days.push(t);setMood('celebrate',1800)}
  save();renderFocus();renderMascots();
};
A.delHabit=function(id){S.habits=S.habits.filter(h=>h.id!==id);save();renderFocus();renderMascots()};
function startReminderLoop(){
  setInterval(()=>{
    const now=nowLocalISO();let ch=false;
    S.reminders.forEach(r=>{
      if(!r.done&&!r.notified&&r.when<=now){
        r.notified=true;ch=true;
        say('Lembrete: '+r.text,false);
        try{if('Notification' in window&&Notification.permission==='granted')new Notification(activeName()+' · Lembrete',{body:r.text,icon:'icon-192.png'})}catch(e){}
      }
    });
    if(ch){save();if(curTab==='focus')renderFocus()}
  },20000);
}

/* ===================== ATALHOS ===================== */
let scEdit=false;
function scTile(s,custom){
  return `<a class="sc glass" style="--c:${esc(s.color)}" href="${esc(s.url)}" target="_blank" rel="noopener" ${scEdit&&custom?'onclick="return false"':''}>
  <span class="ico" style="color:${esc(s.color)};box-shadow:inset 0 0 0 1px ${esc(s.color)}33"><svg width="28" height="28" viewBox="0 0 24 24">${G_[s.g||'globe']}</svg></span><span>${esc(s.name)}</span>
  ${scEdit&&custom?`<button class="rm" onclick="event.preventDefault();event.stopPropagation();A.delSc('${s.id}')" aria-label="Remover">${ic('x',16)}</button>`:''}</a>`;
}
function renderShortcuts(){
  $('#tab-shortcuts').innerHTML=`<section class="glass pad"><div class="between" style="margin-bottom:12px"><div class="sec-t" style="margin:0">${ic('grid',16)} Central de atalhos</div><button class="btn sm" onclick="A.toggleScEdit()">${scEdit?'Concluir':'Editar'}</button></div>
  <div class="sc-grid">${DEFAULT_SC.map(s=>scTile(s,false)).join('')}${S.shortcuts.map(s=>scTile(s,true)).join('')}</div></section>
  <section class="glass pad"><div class="sec-t">${ic('plus',16)} Novo atalho</div>
  <div class="grid2s" style="margin:0"><input id="sc-name" class="in" placeholder="Nome"><input id="sc-color" type="color" class="in" value="#00ff66" style="padding:4px"></div>
  <input id="sc-url" class="in" style="margin-top:8px" placeholder="https://site.com" inputmode="url">
  <button class="btn primary full" style="margin-top:10px" onclick="A.addSc()">${ic('plus',16)} Adicionar atalho</button></section>`;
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

/* ===================== CONFIGURAÇÕES ===================== */
function renderSettings(){
  const p=S.profile,k=S.keys;
  $('#tab-settings').innerHTML=`<div class="grid2"><div class="col">
  <section class="glass pad"><div class="sec-t">${ic('user',16)} Identidade do Assistente</div>
   <div class="mx-pair"><button class="${p.mascot==='nexus'?'on':''}" onclick="A.pickMascot('nexus')"><div class="pv" data-mx="nexus"></div><span data-mx-name="nexus">${esc(nameOf('nexus'))}</span></button><button class="${p.mascot==='bibi'?'on':''}" onclick="A.pickMascot('bibi')"><div class="pv" data-mx="bibi"></div><span data-mx-name="bibi">${esc(nameOf('bibi'))}</span></button></div>
   <label class="lb" style="margin-top:12px">Nome do mascote masculino</label><input class="in" maxlength="16" value="${esc(S.names.nexus)}" onchange="A.setName('nexus',this.value)">
   <label class="lb" style="margin-top:8px">Nome do mascote feminino</label><input class="in" maxlength="16" value="${esc(S.names.bibi)}" onchange="A.setName('bibi',this.value)">
   <div class="between" style="margin-top:14px"><span>Tema neon ${S.theme==='rose'?'Rosa e Dourado':'Verde Cyber'}</span><button class="btn sm" onclick="A.toggleTheme()">${ic('palette',16)} Alternar</button></div>
   <div class="between" style="margin-top:10px"><span>Voz do assistente</span><button class="tog ${S.muted?'':'on'}" onclick="A.toggleMute()" aria-label="Alternar voz"></button></div></section>
  <section class="glass pad"><div class="sec-t">${ic('user',16)} Conta e perfil</div>
   ${p.email?`<p style="margin:0 0 4px"><b>${esc(p.name)}</b></p><p class="muted" style="margin:0 0 12px">${esc(p.email)}</p><button class="btn danger full" onclick="A.logout()">Sair deste aparelho</button>`
   :`<p class="muted" style="margin-top:0">Crie um perfil para personalizar e sincronizar seus dados.</p><div class="row"><button class="btn primary grow" onclick="A.openAccount('create')">Criar conta</button><button class="btn grow" onclick="A.openAccount('login')">Entrar</button></div>`}
   <div class="row wrap" style="margin-top:12px"><button class="btn grow" onclick="A.genCode()">${ic('share',16)} Gerar código</button><button class="btn grow" onclick="A.openRestore()">${ic('upload',16)} Restaurar</button></div></section>
  <section class="glass pad"><div class="sec-t">${ic('download',16)} Aplicativo</div><button class="btn install full js-install" onclick="installApp()">${ic('download',18)} BAIXAR APP</button>
   <button class="btn danger full" style="margin-top:10px" onclick="A.resetAll()">${ic('trash',16)} Apagar todos os dados deste aparelho</button></section>
  </div><div class="col">
  <section class="glass pad"><div class="sec-t">${ic('cloud',16)} Nuvem em tempo real (Supabase)</div>
   <label class="lb">URL do projeto</label><input id="sb-url" class="in" placeholder="https://xxxx.supabase.co" value="${esc(k.sbUrl)}" inputmode="url">
   <label class="lb" style="margin-top:8px">Anon Key</label><input id="sb-key" class="in" type="password" value="${esc(k.sbKey)}">
   <div class="row wrap" style="margin-top:10px"><button class="btn grow" onclick="A.saveKeys()">Salvar</button><button class="btn grow" onclick="A.testCloud()">Testar</button><button class="btn primary grow" onclick="A.syncNow()">${ic('refresh',16)} Sincronizar</button></div>
   <p class="muted" id="sync-status" style="margin:8px 0">${cloudOn()?'Sincronização ativa':'Defina URL, chave e entre na conta para ativar'}</p>
   <div class="sec-t" style="margin-top:10px">SQL de configuração (1 clique)</div>
   <div class="code" id="sql-code">${esc(SQL_SETUP)}</div>
   <button class="btn full" style="margin-top:8px" onclick="copyText($('#sql-code').textContent)">${ic('copy',16)} Copiar SQL</button>
   <p class="muted" style="font-size:12px">Cole no SQL Editor do Supabase e clique em RUN. Depois entre na conta aqui.</p></section>
  <section class="glass pad"><div class="sec-t">${ic('brain',16)} Inteligência (chaves gratuitas)</div>
   <label class="lb">Groq API Key (começa com gsk_, em console.groq.com)</label><input id="k-groq" class="in" type="password" value="${esc(k.groq)}">
   <label class="lb" style="margin-top:8px">Google Gemini API Key (começa com AIza, em aistudio.google.com)</label><input id="k-gemini" class="in" type="password" value="${esc(k.gemini)}">
   <div class="row wrap" style="margin-top:10px"><button class="btn primary grow" onclick="A.saveKeys()">Salvar chaves</button><button class="btn grow" onclick="A.testKeys()">Testar chaves</button></div>
   <p class="muted" style="font-size:12px">As chaves ficam somente neste aparelho e não são sincronizadas. Sem chaves, o assistente usa regras offline.</p></section>
  </div></div>`;
  updateInstallButtons();
}
A.resetAll=function(){
  if(!confirm('Apagar TODOS os dados deste aparelho? Isso não pode ser desfeito.'))return;
  localStorage.removeItem(KEY);location.reload();
};
