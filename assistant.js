'use strict';
let rec=null,tipT=null;
const STOP=new Set(['sobre','porque','quando','dele','dela','esse','essa','isso','esta','este','para','como','mais','muito','tambem','entre','ainda','depois','antes','sempre','nunca','prefere','quero','preciso','fazer','estao','sendo','foram','todos','todas','cliente','memorize','lembre']);

const HELP='Posso executar comandos reais:\n• Finanças: "adicione 200 reais de venda", "gastei 42,50 no mercado", "guardar 100 reais na meta do PC", "qual meu saldo?"\n• Memória: "memorize que o cliente João prefere entrega à tarde e ligue isso ao Projeto Vendas"\n• Agenda: "agende reunião dia 22/04/2027 às 14:00"\n• Lembretes: "me lembra amanhã de pagar a internet"\n• Atalhos: "abrir YouTube", "abrir WhatsApp"\n• Foco: "iniciar pomodoro"\nPara conversas livres, configure Groq ou Gemini em Configurações.';

function parseMoney(t){
  const m=String(t).match(/(\d{1,3}(?:\.\d{3})+(?:,\d{1,2})?|\d+(?:[.,]\d{1,2})?)/);
  if(!m)return null;
  let s=m[1];
  if(/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(s))s=s.replace(/\./g,'').replace(',','.');else s=s.replace(',','.');
  const v=parseFloat(s);
  return isNaN(v)?null:{v:v,raw:m[0]};
}
function inferCat(n){
  if(/mercado|comida|almoco|janta|lanche|restaurante|padaria|ifood|pizza|cafe/.test(n))return 'Alimentação';
  if(/uber|onibus|gasolina|combustivel|passagem|metro|taxi/.test(n))return 'Transporte';
  if(/venda|vendi/.test(n))return 'Vendas';
  if(/\bpix\b/.test(n))return 'Pix';
  if(/salario/.test(n))return 'Salário';
  if(/\bluz\b|agua|internet|aluguel|condominio|telefone|boleto/.test(n))return 'Contas Fixas';
  if(/cinema|jogo|\bbar\b|festa|lazer|netflix|show/.test(n))return 'Lazer';
  if(/invest|tesouro|acoes|cdb|bitcoin/.test(n))return 'Investimento';
  return null;
}
function balance(){return S.tx.reduce((a,t)=>a+(t.type==='in'?t.amt:-t.amt),0)}
function balanceText(){
  const i=S.tx.filter(t=>t.type==='in').reduce((a,t)=>a+t.amt,0),o=S.tx.filter(t=>t.type==='out').reduce((a,t)=>a+t.amt,0);
  return 'Seu saldo atual é '+brl(i-o,true)+'. Entradas: '+brl(i,true)+'. Saídas: '+brl(o,true)+'.';
}
function addTx(type,amt,cat,desc,extra){
  const t=Object.assign({id:uid(),type:type,amt:amt,cat:cat||'Outros',desc:desc||'',date:new Date().toISOString()},extra||{});
  S.tx.unshift(t);save();
  if(type==='in')setMood('celebrate',2200);else{curiousLook()}
  return t;
}
function addMemory(o){
  const m={id:uid(),title:o.title||'Memória',body:o.body||'',cat:MEM_CATS.indexOf(o.cat)>=0?o.cat:'Ideias',tags:o.tags||[],secret:!!o.secret,links:o.links||[],created:Date.now()};
  S.brain.push(m);save();return m;
}
function findMemory(t){
  const q=norm(t).trim();if(q.length<3)return null;
  return S.brain.find(x=>!x.secret&&(norm(x.title).includes(q)||q.includes(norm(x.title))))||null;
}
function keywords(txt){
  return Array.from(new Set(norm(txt).split(/[^a-z0-9]+/).filter(w=>w.length>=5&&!STOP.has(w))));
}
function allShortcuts(){return DEFAULT_SC.concat(S.shortcuts)}
function findShortcut(q){
  q=norm(q).trim();
  const syn={twitter:'x',busca:'google',chrome:'google',zap:'whatsapp',whats:'whatsapp',gpt:'chatgpt',insta:'instagram','tik tok':'tiktok','you tube':'youtube'};
  if(syn[q])q=syn[q];
  return allShortcuts().find(s=>{const n=norm(s.name);return n===q||(n.length>2&&(n.includes(q)||q.includes(n)))})||null;
}
function nextEvent(){
  const now=Date.now();
  return S.events.filter(e=>new Date(e.date+'T'+(e.time||'00:00')).getTime()>=now).sort((a,b)=>(a.date+(a.time||'')).localeCompare(b.date+(b.time||'')))[0]||null;
}
function daysTo(date,time){return Math.max(0,Math.ceil((new Date(date+'T'+(time||'00:00')).getTime()-Date.now())/86400000))}
function briefingText(){
  const h=new Date().getHours(),g=h<12?'Bom dia':h<18?'Boa tarde':'Boa noite';
  const u=S.profile.name?(', '+S.profile.name.split(' ')[0]):'';
  const t=todayStr();
  const rem=S.reminders.filter(r=>!r.done&&r.when.slice(0,10)<=t).length;
  const hb=S.habits.length?(S.habits.filter(x=>x.days.includes(t)).length+' de '+S.habits.length+' hábitos concluídos hoje'):'nenhum hábito cadastrado';
  const ev=nextEvent();
  return g+u+'. Seu saldo é '+brl(balance(),true)+'. Lembretes pendentes para hoje: '+rem+'. Hábitos: '+hb+'. '+(ev?('Próximo evento: '+ev.title+' em '+fmtDate(ev.date)+(ev.time?' às '+ev.time:'')+', faltam '+daysTo(ev.date,ev.time)+' dias.'):'Nenhum evento agendado no calendário de 2027.');
}
function greet(){
  const h=new Date().getHours();
  return (h<12?'Bom dia':h<18?'Boa tarde':'Boa noite')+(S.profile.name?', '+S.profile.name.split(' ')[0]:'')+'! Sou '+activeName()+'. Como posso ajudar?';
}

function guessMemCat(n){
  if(/cliente|fornecedor|pessoa|amigo|colega|socio|esposa|marido|filho|mae|pai/.test(n))return 'Pessoas';
  if(/projeto|loja|vendas|app|site/.test(n))return 'Projetos';
  if(/dinheiro|reais|meta|pagar|conta|banco/.test(n))return 'Finanças';
  if(/regra|sempre|nunca|prefiro/.test(n))return 'Regras Pessoais';
  return 'Ideias';
}

function localParse(orig){
  const n=norm(orig).trim();let m;
  if(/^(oi|ola|opa|e ai|bom dia|boa tarde|boa noite)\b/.test(n)&&n.length<30)return {reply:greet()};
  if(/\b(ajuda|o que voce faz|comandos)\b/.test(n))return {reply:HELP};
  if(/\b(briefing|resumo do dia)\b/.test(n))return {reply:briefingText()};
  if(/\b(qual|quanto|ver|mostrar|meu).*\b(saldo)\b|^saldo\b|quanto tenho/.test(n))return {reply:balanceText()};

  if(/^(memorize|memoriza|anote|anota|guarde na memoria|lembre-se|lembre se)\b/.test(n)){
    let rest=orig.replace(/^\s*(memorize|memoriza|anote|anota|guarde na mem[oó]ria|lembre-se|lembre se)\s*(que\s+)?/i,'').trim();
    if(/senha|pix|chave|token|cpf|cart[aã]o|password/i.test(norm(rest)))return {reply:'Dados sensíveis devem ir para o Cofre PIN na aba Cérebro. Não vou memorizar isso pelo chat.'};
    const lm=rest.match(/^(.*?)[,.]?\s*(?:e\s+)?(?:ligue|conecte|vincule|liga|conecta|relacione)\s+(?:isso\s+|esta\s+|essa\s+)?(?:ao|à|a|no|na|com)\s+(?:o\s+|a\s+)?(.+)$/i);
    let body=rest,target=null;
    if(lm){body=(lm[1]||'').trim()||rest;target=lm[2].trim()}
    const nb=norm(body);
    const words=body.split(/\s+/);
    const title=words.slice(0,6).join(' ').replace(/[.,;]+$/,'');
    const mem=addMemory({title:title.charAt(0).toUpperCase()+title.slice(1),body:body,cat:guessMemCat(nb),tags:keywords(body).slice(0,3)});
    let extra='';
    if(target){
      let tm=findMemory(target);
      if(!tm){tm=addMemory({title:target.charAt(0).toUpperCase()+target.slice(1),body:'',cat:/projeto/i.test(target)?'Projetos':'Ideias',tags:[]})}
      if(mem.links.indexOf(tm.id)<0)mem.links.push(tm.id);
      save();extra=' e conectei a "'+tm.title+'"';
    }
    setMood('celebrate',1800);
    return {reply:'Memorizado: "'+mem.title+'"'+extra+'. Veja no Cérebro.'};
  }

  if(/\b(abrir|abra|abre|ir para|va para|vai para)\b/.test(n)&&(m=n.match(/\b(?:abrir|abra|abre|ir para|va para|vai para)\s+(?:o\s+|a\s+)?(.+)$/))){
    const sc=findShortcut(m[1]);
    if(sc){setTimeout(()=>window.open(sc.url,'_blank','noopener'),400);return {reply:'Abrindo '+sc.name+'.'}}
    return {reply:'Não encontrei o atalho "'+m[1]+'". Você pode criar na aba Atalhos.'};
  }

  const dm=orig.match(/(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?/);
  if(dm&&/\b(agend\w*|marc\w*|marque|reuniao|compromisso|evento)\b/.test(n)){
    let y=dm[3]?parseInt(dm[3],10):2027;if(y<100)y+=2000;
    const date=y+'-'+pad(parseInt(dm[2],10))+'-'+pad(parseInt(dm[1],10));
    let rem=orig.replace(dm[0],' ');
    const tm=rem.match(/(\d{1,2})(?::|h)(\d{2})?/);
    let time='09:00';
    if(tm){time=pad(parseInt(tm[1],10))+':'+pad(parseInt(tm[2]||'0',10));rem=rem.replace(tm[0],' ')}
    for(let i=0;i<2;i++)rem=rem.replace(/(^|\s)(agende|agendar|marque|marcar|dia|às|as|à|para|em|no|na|um|uma|pra|data|hora)(?=\s|$)/gi,' ');
    let title=rem.replace(/\s+/g,' ').trim()||'Compromisso';
    title=title.charAt(0).toUpperCase()+title.slice(1);
    S.events.push({id:uid(),date:date,time:time,title:title,cat:'Pessoal',prio:'normal'});save();
    setMood('celebrate',1800);
    return {reply:'Agendado: "'+title+'" em '+fmtDate(date)+' às '+time+'.'+(y!==2027?' Atenção: o calendário exibido cobre apenas 2027.':'')};
  }

  if(/me lembr[ae]/.test(n)){
    const d=new Date();if(/amanha/.test(n))d.setDate(d.getDate()+1);
    const tm=orig.match(/(\d{1,2})(?::|h)(\d{2})?/);
    let hh=9,mm=0;if(tm){hh=parseInt(tm[1],10);mm=parseInt(tm[2]||'0',10)}
    d.setHours(hh,mm,0,0);
    let txt=orig.replace(/^.*?me lembr[ae]\s*/i,'');
    txt=txt.replace(/(^|\s)(amanhã|amanha|hoje)(?=\s|$)/gi,' ').replace(/(^|\s)(?:às|as|à)?\s*\d{1,2}(?::\d{2}|h\d{0,2})(?=\s|$)/gi,' ').replace(/\s+/g,' ').trim().replace(/^(de|que|para|pra)\s+/i,'');
    txt=txt||'Lembrete';
    S.reminders.push({id:uid(),text:txt.charAt(0).toUpperCase()+txt.slice(1),when:nowLocalISO(d),done:false});save();
    curiousLook();
    if('Notification' in window&&Notification.permission==='default')Notification.requestPermission();
    return {reply:'Pronto, vou lembrar: "'+txt+'" em '+fmtDate(todayStr(d))+' às '+pad(hh)+':'+pad(mm)+'.'};
  }

  if(/\b(pomodoro|iniciar foco|modo foco)\b/.test(n)){
    if(!P.run)pomoToggle();
    return {reply:'Pomodoro iniciado: 25 minutos de foco. Você consegue!'};
  }

  const mv=parseMoney(orig);
  if(mv&&/guard|deposit|coloc|poup|reserv/.test(n)&&/\b(meta|cofrinho)\b/.test(n)){
    const gm=n.match(/(?:meta|cofrinho)\s*(?:d[oae]s?\s+)?(.+)$/);
    const q=gm?gm[1].trim():'';
    let g=S.goals.find(x=>{const gn=norm(x.name);return q&&(gn.includes(q)||q.includes(gn))});
    if(!g&&S.goals.length===1)g=S.goals[0];
    if(!g)return {reply:'Não encontrei essa meta. Crie primeiro na aba Carteira.'};
    g.saved+=mv.v;addTx('out',mv.v,'Investimento','Meta: '+g.name,{goalId:g.id});
    setMood('celebrate',2200);
    return {reply:'Guardei '+brl(mv.v,true)+' na meta "'+g.name+'": '+brl(g.saved,true)+' de '+brl(g.target,true)+' ('+Math.min(100,Math.round(g.saved/g.target*100))+'%).',celebrate:true};
  }

  if(mv&&/adicion|recebi|ganhei|entrada|vendi|venda|deposit|gastei|paguei|comprei|despesa|gasto|saida/.test(n)){
    const out=/gastei|paguei|comprei|despesa|gasto|saida/.test(n);
    const clean=orig.replace(/R\$\s*/i,'').replace(mv.raw,'').replace(/\breais?\b/i,'');
    const dmm=clean.match(/\b(?:no|na|em|com|de|do|da|para|pro|pra)\s+(.+)$/i);
    const desc=dmm?dmm[1].trim():'';
    const cat=inferCat(norm(desc)+' '+n)||(out?'Outros':'Pix');
    addTx(out?'out':'in',mv.v,cat,desc||(out?'Gasto':'Entrada'));
    return {reply:(out?'Saída registrada: ':'Entrada registrada: ')+brl(mv.v,true)+' em '+cat+'. Saldo: '+brl(balance(),true)+'.',celebrate:!out};
  }
  return null;
}

let lastLLMErr='',modelCache={};
function cleanKey(k){return String(k||'').trim().replace(/^["']|["']$/g,'')}
async function errText(r){let t='';try{t=(await r.text()).replace(/\s+/g,' ').slice(0,140)}catch(e){}return r.status+(t?' - '+t:'')}

async function groqModel(){
  if(modelCache.groq)return modelCache.groq;
  const pref=['llama-3.3-70b-versatile','llama-3.1-8b-instant','openai/gpt-oss-20b','openai/gpt-oss-120b'];
  const r=await fetch('https://api.groq.com/openai/v1/models',{headers:{Authorization:'Bearer '+cleanKey(S.keys.groq)}});
  if(!r.ok){lastLLMErr='Groq: '+await errText(r);return null}
  const d=await r.json(),ids=(d.data||[]).map(m=>m.id);
  const m=pref.find(x=>ids.indexOf(x)>=0)||ids.find(i=>/llama|gpt-oss|qwen|gemma/.test(i)&&!/whisper|guard|tts|prompt/.test(i));
  if(!m){lastLLMErr='Groq: nenhum modelo de texto disponível';return null}
  modelCache.groq=m;return m;
}
async function callGroq(sys,user,json,hist){
  try{
    const model=await groqModel();if(!model)return null;
    const msgs=[{role:'system',content:sys}].concat(hist||[]).concat([{role:'user',content:user}]);
    const body={model:model,messages:msgs,temperature:.4};
    if(json)body.response_format={type:'json_object'};
    const r=await fetch('https://api.groq.com/openai/v1/chat/completions',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+cleanKey(S.keys.groq)},body:JSON.stringify(body)});
    if(!r.ok){lastLLMErr='Groq: '+await errText(r);if(r.status===400||r.status===404)delete modelCache.groq;return null}
    const d=await r.json(),t=d.choices&&d.choices[0]&&d.choices[0].message.content;
    if(t)return t;
    lastLLMErr='Groq: resposta vazia';return null;
  }catch(e){lastLLMErr='Groq: sem conexão ('+(e.message||e)+')';return null}
}

async function geminiModels(){
  if(modelCache.geminiList)return modelCache.geminiList;
  const r=await fetch('https://generativelanguage.googleapis.com/v1beta/models?pageSize=200&key='+encodeURIComponent(cleanKey(S.keys.gemini)));
  if(!r.ok){lastLLMErr='Gemini: '+await errText(r);return null}
  const d=await r.json();
  let ok=(d.models||[]).filter(m=>(m.supportedGenerationMethods||[]).indexOf('generateContent')>=0).map(m=>m.name.replace('models/',''))
    .filter(n=>/gemini|gemma/.test(n)&&!/image|tts|live|audio|embedding|robotics|computer|preview-\d|exp/.test(n));
  const ver=n=>{const m=n.match(/(\d+(?:\.\d+)?)/);return m?parseFloat(m[1]):0};
  const rank=n=>(/latest/.test(n)?100:0)+(/flash/.test(n)?50:0)+(/lite/.test(n)?-10:0)+(/pro/.test(n)?-5:0)+ver(n);
  ok.sort((a,b)=>rank(b)-rank(a));
  if(!ok.length){lastLLMErr='Gemini: nenhum modelo disponível para esta chave';return null}
  modelCache.geminiList=ok;return ok;
}
async function callGemini(sys,user,json,hist){
  try{
    const list=await geminiModels();if(!list)return null;
    const body={systemInstruction:{parts:[{text:sys}]},contents:(hist||[]).map(h=>({role:h.role==='assistant'?'model':'user',parts:[{text:h.content}]})).concat([{role:'user',parts:[{text:user}]}]),generationConfig:{temperature:.4}};
    if(json)body.generationConfig.responseMimeType='application/json';
    const order=modelCache.gemini?[modelCache.gemini].concat(list.filter(x=>x!==modelCache.gemini)):list;
    let tries=0;
    for(const model of order){
      if(tries++>=8)break;
      const r=await fetch('https://generativelanguage.googleapis.com/v1beta/models/'+model+':generateContent?key='+encodeURIComponent(cleanKey(S.keys.gemini)),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
      if(r.ok){
        const d=await r.json(),t=d.candidates&&d.candidates[0]&&d.candidates[0].content&&d.candidates[0].content.parts.map(p=>p.text).join('');
        if(t){modelCache.gemini=model;return t}
        lastLLMErr='Gemini ('+model+'): resposta vazia ou bloqueada';continue;
      }
      lastLLMErr='Gemini ('+model+'): '+await errText(r);
      if(r.status===401||r.status===403||r.status===429)return null;
      if(modelCache.gemini===model)delete modelCache.gemini;
    }
    return null;
  }catch(e){lastLLMErr='Gemini: sem conexão ('+(e.message||e)+')';return null}
}
async function callLLM(sys,user,json,hist){
  lastLLMErr='';
  if(S.keys.groq){const t=await callGroq(sys,user,json,hist);if(t)return t}
  if(S.keys.gemini){const t=await callGemini(sys,user,json,hist);if(t)return t}
  return null;
}

A.testKeys=async function(){
  A.saveCloudKeys();
  const g=cleanKey(S.keys.groq),m=cleanKey(S.keys.gemini);
  let out='';
  const warn=[];
  if(/^xai-/i.test(g))warn.push('A chave do campo Groq começa com "xai-": essa é do Grok (xAI), outro serviço. O app usa <b>Groq</b> (console.groq.com), cuja chave começa com "gsk_".');
  if(/^gsk_/i.test(m))warn.push('A chave do campo Gemini começa com "gsk_": essa é do Groq. Troque os campos.');
  if(/^AIza/.test(g))warn.push('A chave do campo Groq começa com "AIza": essa é do Gemini. Troque os campos.');
  sheet('<h3>Testando chaves...</h3><p class="muted" id="tk-out">Aguarde.</p>');
  const rows=[];
  if(g){lastLLMErr='';const t=await callGroq('Responda apenas com a palavra ok.','teste',false,[]);rows.push('<div class="flow-box"><b>Groq:</b> '+(t?'funcionando ('+esc(modelCache.groq||'')+')':esc(lastLLMErr||'falhou'))+'</div>')}
  else rows.push('<div class="flow-box"><b>Groq:</b> sem chave</div>');
  if(m){lastLLMErr='';const t=await callGemini('Responda apenas com a palavra ok.','teste',false,[]);rows.push('<div class="flow-box"><b>Gemini:</b> '+(t?'funcionando ('+esc(modelCache.gemini||'')+')':esc(lastLLMErr||'falhou'))+'</div>')}
  else rows.push('<div class="flow-box"><b>Gemini:</b> sem chave</div>');
  sheet('<h3>Resultado do teste</h3>'+warn.map(w=>'<p style="color:var(--warn)">'+w+'</p>').join('')+rows.join('')+'<p class="muted">Erro 401 ou 403 = chave inválida ou copiada incompleta. Erro 429 = limite gratuito atingido, espere um pouco. "Sem conexão" = internet bloqueada ou bloqueador de anúncios.</p>');
};

function execAction(a){
  try{
    if(a.type==='add_tx'){
      const amt=Number(a.amount);if(!(amt>0))return;
      addTx(a.kind==='out'?'out':'in',amt,CATS.indexOf(a.cat)>=0?a.cat:'Outros',a.desc||'');
    }else if(a.type==='goal_deposit'){
      const amt=Number(a.amount);const q=norm(a.goal||'');
      const g=S.goals.find(x=>norm(x.name).includes(q)||q.includes(norm(x.name)))||(S.goals.length===1?S.goals[0]:null);
      if(g&&amt>0){g.saved+=amt;addTx('out',amt,'Investimento','Meta: '+g.name,{goalId:g.id})}
    }else if(a.type==='memorize'){
      if(/senha|pix|token|cpf|cart[aã]o|password/i.test(norm((a.title||'')+' '+(a.body||''))))return;
      const mem=addMemory({title:a.title,body:a.body,cat:a.cat,tags:keywords((a.title||'')+' '+(a.body||'')).slice(0,3)});
      if(a.link_to){let tm=findMemory(a.link_to);if(!tm)tm=addMemory({title:a.link_to,body:'',cat:'Projetos'});mem.links.push(tm.id);save()}
    }else if(a.type==='add_event'){
      if(/^\d{4}-\d{2}-\d{2}$/.test(a.date||'')){S.events.push({id:uid(),date:a.date,time:a.time||'09:00',title:a.title||'Compromisso',cat:'Pessoal',prio:'normal'});save()}
    }else if(a.type==='add_reminder'){
      if(a.text){S.reminders.push({id:uid(),text:a.text,when:(a.when||nowLocalISO()).slice(0,16),done:false});save()}
    }else if(a.type==='open'){
      const sc=findShortcut(a.app||'');if(sc)setTimeout(()=>window.open(sc.url,'_blank','noopener'),400);
    }
  }catch(e){}
}

async function llmAsk(text){
  if(!S.keys.groq&&!S.keys.gemini)return null;
  const now=new Date();
  const sys='Você é '+activeName()+', assistente pessoal em português do Brasil, simpático e objetivo. Data/hora atual: '+nowLocalISO(now)+'. Saldo atual: '+brl(balance(),true)+'. Metas: '+(S.goals.map(g=>g.name).join(', ')||'nenhuma')+'. Responda SEMPRE com JSON puro, sem markdown, no formato {"reply":"texto curto","actions":[...]}. Ações possíveis: {"type":"add_tx","kind":"in|out","amount":0,"cat":"Vendas|Pix|Salário|Alimentação|Transporte|Contas Fixas|Lazer|Investimento|Outros","desc":""}, {"type":"goal_deposit","goal":"","amount":0}, {"type":"memorize","title":"","body":"","cat":"Pessoas|Projetos|Finanças|Ideias|Regras Pessoais","link_to":""}, {"type":"add_event","date":"YYYY-MM-DD","time":"HH:MM","title":""}, {"type":"add_reminder","text":"","when":"YYYY-MM-DDTHH:MM"}, {"type":"open","app":""}. Use actions somente quando o usuário pedir uma ação. Nunca guarde senhas, chaves Pix ou dados sensíveis. Se não houver ação, use "actions":[].';
  const hist=S.chat.slice(-6).map(c=>({role:c.role==='user'?'user':'assistant',content:c.text}));
  const raw=await callLLM(sys,text,true,hist);
  if(!raw)return null;
  try{
    const j=JSON.parse(raw.replace(/^```json\s*|^```\s*|```$/g,'').trim());
    (j.actions||[]).forEach(execAction);
    return {reply:String(j.reply||'Feito.'),celebrate:(j.actions||[]).some(a=>a.type==='add_tx'&&a.kind!=='out')};
  }catch(e){return {reply:raw.slice(0,600)}}
}

function addMsg(role,text){
  S.chat.push({role:role,text:text,t:Date.now()});
  if(S.chat.length>60)S.chat=S.chat.slice(-60);
  persist();
  const box=$('#msgs');
  if(box){const d=document.createElement('div');d.className='msg '+role;d.textContent=text;box.appendChild(d);box.scrollTop=box.scrollHeight}
}

async function ask(text){
  text=String(text||'').trim();if(!text)return;
  addMsg('user',text);
  setMood('thinking');
  let res=null;
  try{res=localParse(text)}catch(e){res=null}
  if(!res)res=await llmAsk(text);
  if(!res&&(S.keys.groq||S.keys.gemini)&&lastLLMErr)res={reply:'Não consegui falar com a IA. '+lastLLMErr+' Toque em "Testar chaves" em Configurações para ver o detalhe.'};
  if(!res)res={reply:'Não entendi totalmente. Tente "gastei 42,50 no mercado", "agende reunião dia 22/04/2027 às 14:00" ou diga "ajuda". Para conversas livres, adicione uma chave Groq ou Gemini em Configurações.'};
  say(res.reply,res.celebrate);
  if(curTab==='wallet'||curTab==='calendar'||curTab==='focus'||curTab==='brain'){if(curTab!=='brain'||brainMode==='list')render()}
}

function say(text,celebrate){
  addMsg('bot',text);
  fwTip(text);
  const p=$('#fwp-say');if(p)p.textContent=text;
  if(celebrate)setMood('celebrate',2200);
  speak(text);
}

function pickVoice(kind){
  if(!('speechSynthesis' in window))return null;
  const vs=speechSynthesis.getVoices().filter(v=>/^pt/i.test(v.lang));
  const fem=/maria|luciana|francisca|vit[oó]ria|fernanda|female|feminina|google portugu/i,mas=/daniel|felipe|ricardo|antonio|male|masculin/i;
  const re=kind==='bibi'?fem:mas;
  return vs.find(v=>re.test(v.name)&&/BR/i.test(v.lang))||vs.find(v=>re.test(v.name))||vs.find(v=>/BR/i.test(v.lang))||vs[0]||null;
}
function speak(text){
  const dur=Math.min(7000,Math.max(1200,text.length*55));
  if(S.muted||!('speechSynthesis' in window)){speaking=true;setState('speaking');clearTimeout(moodT);moodT=setTimeout(()=>{speaking=false;setState('idle')},dur);return}
  try{
    speechSynthesis.cancel();
    const u=new SpeechSynthesisUtterance(text.replace(/[•]/g,'. '));
    u.lang='pt-BR';const v=pickVoice(S.profile.mascot);if(v)u.voice=v;
    u.pitch=S.profile.mascot==='bibi'?1.25:.8;u.rate=1.03;
    u.onstart=()=>{speaking=true;clearTimeout(moodT);setState('speaking')};
    const end=()=>{speaking=false;setState('idle')};
    u.onend=end;u.onerror=end;
    speaking=true;setState('speaking');
    speechSynthesis.speak(u);
    clearTimeout(moodT);moodT=setTimeout(()=>{if(speaking&&!speechSynthesis.speaking){speaking=false;setState('idle')}},dur+4000);
  }catch(e){speaking=false;setState('idle')}
}
function stopSpeak(){try{speechSynthesis.cancel()}catch(e){}speaking=false;setState('idle')}

function listen(){
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!SR){toast('Reconhecimento de voz não suportado neste navegador');return}
  if(rec){try{rec.stop()}catch(e){}return}
  stopSpeak();
  rec=new SR();rec.lang='pt-BR';rec.interimResults=false;rec.maxAlternatives=1;
  rec.onstart=()=>{setState('listening');$$('.js-mic').forEach(b=>b.classList.add('rec'))};
  rec.onresult=e=>{const t=e.results[0][0].transcript;ask(t)};
  rec.onend=()=>{rec=null;$$('.js-mic').forEach(b=>b.classList.remove('rec'));if(curState==='listening')setState('idle')};
  rec.onerror=()=>{rec=null;$$('.js-mic').forEach(b=>b.classList.remove('rec'));setState('idle');toast('Não consegui ouvir. Verifique a permissão do microfone.')};
  try{rec.start()}catch(e){rec=null}
}

function maybeBriefing(){
  if(S.lastBrief===todayStr())return;
  S.lastBrief=todayStr();persist();
  setTimeout(()=>{say(briefingText())},1600);
}

function openMsgGen(){
  sheet(`<h3>Gerador de mensagens</h3>
  <label class="lb">Situação / o que você quer dizer</label>
  <textarea id="mg-in" class="in" placeholder="Ex.: avisar o cliente que o pedido sai amanhã às 14h"></textarea>
  <label class="lb" style="margin-top:10px">Tom</label>
  <select id="mg-tone" class="in"><option>Profissional</option><option>Amigável</option><option>Direto e curto</option></select>
  <button class="btn primary full" style="margin-top:12px" onclick="A.genMsg()">${ic('msg')} Gerar mensagem</button>
  <div id="mg-out" style="margin-top:12px"></div>`);
}
A.genMsg=async function(){
  const t=val('mg-in').trim();if(!t){toast('Descreva a situação');return}
  const tone=val('mg-tone');const out=$('#mg-out');out.innerHTML='<p class="muted">Gerando...</p>';
  setMood('thinking');
  let txt=await callLLM('Você redige mensagens de WhatsApp/e-mail em português do Brasil. Tom: '+tone+'. Responda apenas com o texto final da mensagem, pronto para enviar, sem aspas.',t,false,[]);
  if(!txt){
    const op=tone==='Amigável'?'Oi! Tudo bem?':tone==='Direto e curto'?'Olá,':'Olá, tudo bem?';
    const cl=tone==='Amigável'?'Qualquer coisa me avisa! Abraço!':tone==='Direto e curto'?'Obrigado.':'Fico à disposição. Atenciosamente.';
    txt=op+'\n\n'+t.charAt(0).toUpperCase()+t.slice(1)+(/[.!?]$/.test(t)?'':'.')+'\n\n'+cl;
  }
  setMood('idle');
  out.innerHTML=`<div class="code" id="mg-res" style="white-space:pre-wrap;word-break:normal">${esc(txt.trim())}</div><div class="row" style="margin-top:10px"><button class="btn grow" onclick="copyText($('#mg-res').textContent)">${ic('copy')} Copiar</button><button class="btn grow" onclick="window.open('https://wa.me/?text='+encodeURIComponent($('#mg-res').textContent),'_blank','noopener')">WhatsApp</button></div>`;
};
