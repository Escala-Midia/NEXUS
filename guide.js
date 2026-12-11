'use strict';
function gSec(title,icon,body,open){
  return `<details class="glass pad guide-sec" ${open?'open':''}><summary>${ic(icon,18)}<span>${title}</span></summary><div class="guide-body">${body}</div></details>`;
}
function gSteps(list){return '<ol class="g-steps">'+list.map(s=>'<li>'+s+'</li>').join('')+'</ol>'}
function gList(list){return '<ul class="g-list">'+list.map(s=>'<li>'+s+'</li>').join('')+'</ul>'}

function renderGuide(){
  const nm=activeName();
  const what=gList([
    '<b>Assistente (voz e texto):</b> converse por escrito ou pelo microfone. '+nm+' responde falando em português, com voz masculina (NEXUS) ou feminina (BIBI). Botão de mudo no menu.',
    '<b>Janelinha flutuante:</b> o mascote fica em todas as telas. Arraste para qualquer lugar; toque uma vez para abrir o mini-painel com microfone, campo de comando, trocar mascote, recolher e fechar.',
    '<b>Carteira:</b> saldo, entradas e saídas, lançamento rápido (+R$ 10, 50, 100), categorias, cofrinhos com metas e barra de progresso, gastos fixos com alerta de vencimento e botão de olho para esconder valores.',
    '<b>Calendário 2027:</b> 12 meses com deslize para trocar de mês, eventos com horário, categoria e prioridade, contagem regressiva, feriados nacionais, pontos facultativos, feriados de Pernambuco/Recife e datas comemorativas.',
    '<b>Cérebro:</b> memórias em grafo neural estilo Obsidian, ligações manuais e automáticas por palavras em comum, busca, tags, edição, cópia em 1 toque, Cofre PIN de 4 dígitos para senhas e chaves Pix, e exportação JSONL ou Markdown para usar em uma IA no futuro.',
    '<b>Foco:</b> Pomodoro 25/5 com contagem no mascote, lembretes com data e hora (com notificação), e hábitos diários com sequência (streak).',
    '<b>Atalhos:</b> launcher com YouTube, Instagram, WhatsApp, ChatGPT, Claude, Google, X, Gemini, Spotify e TikTok, mais atalhos próprios com nome, link e cor.',
    '<b>Gerador de mensagens:</b> no Assistente, escreve respostas profissionais ou de WhatsApp prontas para copiar.',
    '<b>Briefing do dia:</b> na primeira abertura de cada dia, o mascote fala saldo, lembretes, hábitos e próximo evento.',
    '<b>Conta e sincronização:</b> perfil local, nuvem em tempo real com Supabase entre celular e PC, e Código de Sincronização (ou arquivo .nexus) para restaurar tudo sem nuvem.',
    '<b>Identidade:</b> troque entre NEXUS (verde) e BIBI (rosa e dourado) e renomeie os dois em Configurações.'
  ]);
  const cmds=gList([
    '<b>Finanças:</b> "adicione 200 reais de venda", "gastei 42,50 no mercado", "guardar 100 reais na meta do PC", "qual meu saldo?"',
    '<b>Memória:</b> "memorize que o cliente João prefere entrega à tarde e ligue isso ao Projeto Vendas"',
    '<b>Agenda:</b> "agende reunião dia 22/04/2027 às 14:00"',
    '<b>Lembretes:</b> "me lembra amanhã de pagar a internet"',
    '<b>Atalhos:</b> "abrir YouTube", "abrir WhatsApp", "abrir ChatGPT"',
    '<b>Foco:</b> "iniciar pomodoro"',
    '<b>Outros:</b> "resumo do dia", "ajuda". Qualquer outra conversa livre precisa de uma chave Groq ou Gemini.'
  ]);
  const host=gSteps([
    'O app precisa estar em um endereço <b>HTTPS</b> para instalar, ter voz e notificações. Abrir o arquivo direto do computador funciona só para testar.',
    'Opção mais simples: crie uma conta gratuita no <b>Netlify</b> (app.netlify.com/drop), arraste a pasta com todos os arquivos do NEXUS OS e pronto: você recebe um link HTTPS.',
    'Alternativas gratuitas: GitHub Pages, Vercel ou Cloudflare Pages. Suba todos os arquivos na raiz: index.html, styles.css, os arquivos .js, manifest.json, sw.js e os ícones.',
    'Abra o link no celular e no computador. Sempre que atualizar os arquivos, recarregue a página; o app se atualiza sozinho.'
  ]);
  const inst=
    '<h4>iPhone / iPad (Safari)</h4>'+gSteps(['Abra o link no <b>Safari</b>.','Toque no ícone de Compartilhar.','Escolha "Adicionar à Tela de Início" e confirme.'])+
    '<h4>Android (Chrome)</h4>'+gSteps(['Abra o link no Chrome.','Toque em <b>BAIXAR APP</b> ou no menu (três pontos) e em "Instalar app".'])+
    '<h4>Mac (Safari)</h4>'+gSteps(['Abra o link no Safari (macOS Sonoma ou mais novo).','No menu Arquivo, escolha <b>Adicionar ao Dock</b> e confirme. O NEXUS OS vira um app no Dock.'])+
    '<h4>Mac e Windows (Chrome ou Edge)</h4>'+gSteps(['Abra o link.','Clique em <b>BAIXAR APP</b> no topo, ou no ícone de instalar na barra de endereço.','O app abre em janela própria e aparece no Launchpad (Mac) ou no menu Iniciar (Windows).'])+
    '<p class="muted">No computador, o layout vira widescreen com menu lateral fixo.</p>';
  const sb=gSteps([
    'Crie um projeto gratuito em <b>supabase.com</b>.',
    'Abra <b>SQL Editor</b>, cole o SQL de Configurações (botão "Copiar SQL") e clique em <b>RUN</b>.',
    'Em Project Settings, API, copie a <b>Project URL</b> e a chave <b>anon/publishable</b>.',
    'No NEXUS OS, vá em <b>Configurações, Nuvem em tempo real</b>, cole URL e chave e toque em <b>Salvar</b> e depois em <b>Testar</b>.',
    '<b>Crie a conta</b> (ou entre) com o mesmo e-mail e a mesma senha em todos os aparelhos. Isso gera a mesma chave de sincronização.',
    'Toque em <b>Sincronizar</b>. A partir daí, tudo muda em tempo real entre celular e PC.'
  ])+'<p class="muted">Em caso de conflito, vale a alteração mais recente. As chaves de API ficam só em cada aparelho.</p>';
  const ia=gSteps([
    '<b>Groq (grátis):</b> entre em console.groq.com, vá em API Keys, crie uma chave e cole em Configurações, Groq API Key.',
    '<b>Gemini (grátis):</b> entre em aistudio.google.com/apikey, crie uma chave e cole em Google Gemini API Key.',
    'Toque em <b>Salvar chaves</b>. O assistente tenta Groq primeiro e, se falhar, usa Gemini. Sem chaves, ele entende apenas os comandos listados acima.'
  ]);
  const perm=gList([
    '<b>Microfone:</b> permita quando o navegador pedir. No iPhone, o reconhecimento de voz pode não funcionar dentro do app instalado; use o Safari ou o teclado ditado.',
    '<b>Voz do mascote:</b> usa as vozes do aparelho. Se vier só uma voz, instale vozes em português nas configurações do sistema.',
    '<b>Notificações:</b> aceite o aviso ao criar o primeiro lembrete. Os alertas tocam com o app aberto ou em segundo plano recente.',
    '<b>Mudo:</b> menu lateral, Voz ligada/desligada.'
  ]);
  const tips=gList([
    '<b>Backup:</b> gere o Código de Sincronização (menu lateral) e guarde o arquivo .nexus de vez em quando.',
    '<b>Cofre PIN:</b> fica neste aparelho. Se esquecer o PIN, os itens do cofre não podem ser recuperados.',
    '<b>Dados sensíveis:</b> não peça ao assistente para memorizar senhas; use o Cofre na aba Cérebro.',
    '<b>Feriados regionais:</b> os de Pernambuco/Recife dependem de decreto local; confira antes de planejar.',
    '<b>Apagar tudo:</b> Configurações, "Apagar todos os dados deste aparelho".'
  ]);
  const how=
    '<p class="muted">Aqui está o que acontece por dentro, passo a passo, quando você usa cada função.</p>'+
    '<h4>Como o assistente decide o que fazer</h4>'+gSteps([
      'Você escreve ou fala. Se falar, o microfone transforma a voz em texto.',
      'Primeiro ele tenta entender com <b>regras offline</b> (valores, datas, palavras como "memorize", "agende", "me lembra"). Isso é instantâneo e não gasta internet.',
      'Se as regras não entenderem, e houver chave Groq ou Gemini, a pergunta vai para a IA, que responde e pode executar ações (lançar, agendar, memorizar, abrir app).',
      'Sem chave, ele mostra uma resposta de ajuda com exemplos.',
      'A resposta aparece no chat, no balão do mascote e é falada em voz alta (se a voz estiver ligada). O mascote muda de estado: pensando, falando e depois repouso.'
    ])+
    '<h4>O que acontece quando você adiciona uma memória</h4>'+gSteps([
      'A memória é salva neste aparelho com título, texto, categoria (Pessoas, Projetos, Finanças, Ideias, Regras Pessoais) e tags.',
      'Se você não digitar tags, o NEXUS cria até 3 sozinho, usando as palavras mais marcantes do texto (com 5 letras ou mais, ignorando palavras comuns).',
      'Ela aparece como um novo nó no grafo, ligado à sua categoria. Se você escolheu ligar a outras memórias, aparecem linhas fortes entre elas.',
      'O sistema compara palavras com as outras memórias. Se duas compartilham uma palavra-chave, surge uma <b>linha tracejada automática</b> entre elas.',
      'Pelo chat: "memorize que o cliente João prefere entrega à tarde e ligue isso ao Projeto Vendas" cria a memória e liga ao "Projeto Vendas" (se esse projeto não existir, ele é criado).',
      'Em 1,5 segundo a mudança é enviada à nuvem (se o Supabase estiver ligado) e aparece nos seus outros aparelhos.',
      'Memórias no <b>Cofre PIN</b> são diferentes: ficam escondidas, não aparecem no grafo, não entram na exportação para IA e só abrem com seu PIN.',
      'Ao exportar o Cérebro (JSONL ou Markdown), cada memória sai com título, conteúdo, categoria, tags e suas relações, pronta para alimentar uma IA no futuro.'
    ])+
    '<h4>O que acontece quando você lança dinheiro</h4>'+gSteps([
      'O valor entra como entrada ou saída, com categoria e descrição (pelo chat, ele adivinha a categoria: "mercado" vira Alimentação, "uber" vira Transporte).',
      'O saldo, o fluxo e as listas se atualizam na hora. Entrada faz o mascote comemorar com brilhos; saída faz ele olhar curioso.',
      'Depositar em uma meta registra uma saída em Investimento e soma na barra de progresso. Apagar esse lançamento devolve o valor à meta.',
      'Contas fixas mostram "Pago", "Vence em X dias" ou "Atrasado" conforme o dia do mês; ao pagar, vira um lançamento.'
    ])+
    '<h4>Agenda, lembretes e hábitos</h4>'+gSteps([
      'Eventos ficam no calendário de 2027 com ponto luminoso no dia (vermelho se for urgente) e contagem regressiva.',
      'Lembretes são conferidos a cada 20 segundos. Na hora marcada, o mascote fala o aviso e, se você permitiu, aparece uma notificação.',
      'Hábitos contam dias seguidos: marcar hoje aumenta a sequência; pular um dia zera.',
      'O Pomodoro roda 25 minutos de foco e 5 de descanso, mostra a contagem no mascote flutuante e avisa com som ao terminar.'
    ])+
    '<h4>O que acontece com seus dados</h4>'+gSteps([
      'Tudo é guardado primeiro no aparelho (local-first). O app funciona sem internet.',
      'Com Supabase ligado, cada alteração sobe sozinha e os outros aparelhos recebem em tempo real (e conferem a cada 12 segundos por segurança).',
      'Se dois aparelhos mudarem ao mesmo tempo, vale a versão mais recente.',
      'Chaves de API, posição do mascote e histórico do chat ficam só no aparelho e não sincronizam.',
      'Sem nuvem, use o Código de Sincronização ou o arquivo .nexus para levar tudo para outro aparelho.'
    ])+
    '<h4>O mascote</h4>'+gList([
      '<b>Repouso:</b> flutua, pisca, inclina a cabeça e balança topete ou cachos.',
      '<b>Ouvindo:</b> anel pulsando e ondas de áudio no visor.',
      '<b>Pensando:</b> olhos varrem de lado a lado e aparece um ponto de interrogação.',
      '<b>Falando:</b> a boca vira ondas sincronizadas com a voz.',
      '<b>Comemorando:</b> olhos felizes, brilhos subindo e braços para o alto.'
    ]);
  $('#tab-guide').innerHTML=`<section class="glass pad"><div class="sec-t">${ic('file',16)} Guia completo do NEXUS OS</div><p class="muted" style="margin:0">Tudo que ${esc(nm)} faz e como configurar do zero, no celular, no Mac e no PC.</p></section>
  ${gSec('Entenda como o NEXUS funciona','brain',how,true)}
  ${gSec('O que o NEXUS faz','target',what)}
  ${gSec('Comandos que ele entende','chat',cmds)}
  ${gSec('1. Colocar no ar (link HTTPS)','cloud',host)}
  ${gSec('2. Instalar como app (iPhone, Android, Mac, PC)','download',inst)}
  ${gSec('3. Sincronizar com Supabase','refresh',sb)}
  ${gSec('4. Ativar a inteligência (Groq e Gemini)','brain',ia)}
  ${gSec('5. Permissões: microfone, voz e notificações','mic',perm)}
  ${gSec('Dicas e cuidados','lock',tips)}`;
}
