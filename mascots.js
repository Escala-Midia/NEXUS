'use strict';
let curState='idle',moodT=null,speaking=false,uidN=0;
const svgCache={};

function rng(seed){let s=seed;return function(){s=(s*1664525+1013904223)%4294967296;return s/4294967296}}
const f1=n=>n.toFixed(1);

/* Fios ondulados (cachos): cada fio é uma sequência de curvas quadráticas alternadas */
function strandGroup(rand,o){
  let s='';
  for(let i=0;i<o.n;i++){
    const r=o.root(rand,i);
    const L=o.len(r,rand);
    const amp=o.amp[0]+rand()*(o.amp[1]-o.amp[0]);
    const wl=o.wl[0]+rand()*(o.wl[1]-o.wl[0]);
    const half=wl/2,n=Math.max(2,Math.round(L/half));
    let x=r.x,y=r.y,sg=rand()<.5?1:-1,d='M'+f1(x)+' '+f1(y);
    for(let j=0;j<n;j++){
      const nx=x+r.dx*half,ny=y+half,a=amp*(.65+.35*j/n);
      d+='Q'+f1((x+nx)/2+sg*2*a)+' '+f1((y+ny)/2)+' '+f1(nx)+' '+f1(ny);
      x=nx;y=ny;sg=-sg;
    }
    const col=o.cols[Math.floor(rand()*o.cols.length)];
    const w=o.w[0]+rand()*(o.w[1]-o.w[0]);
    s+='<path d="'+d+'" fill="none" stroke="'+col+'" stroke-width="'+w.toFixed(1)+'" stroke-linecap="round"'+(o.op?' opacity="'+o.op+'"':'')+'/>';
  }
  return s;
}

function defsHTML(u,A,c,extra){
  return `<defs>
  <linearGradient id="${u}sh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".7" stop-color="#eef2f5"/><stop offset="1" stop-color="#c4cfd6"/></linearGradient>
  <radialGradient id="${u}vs" cx=".3" cy=".18" r="1"><stop offset="0" stop-color="#2f363e"/><stop offset=".4" stop-color="#080a0c"/><stop offset="1" stop-color="#000"/></radialGradient>
  <radialGradient id="${u}bd" cx=".35" cy=".25" r=".9"><stop offset="0" stop-color="#ffffff"/><stop offset=".7" stop-color="#e9eef1"/><stop offset="1" stop-color="#bcc8cf"/></radialGradient>
  <linearGradient id="${u}am" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c.a1}"/><stop offset="1" stop-color="${c.a2}"/></linearGradient>
  <linearGradient id="${u}co" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c.c1}"/><stop offset="1" stop-color="${c.c2}"/></linearGradient>
  <filter id="${u}gl" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.8" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  <pattern id="${u}px" width="3" height="3" patternUnits="userSpaceOnUse"><rect x=".3" y=".3" width="2.3" height="2.3" rx=".4" fill="${A}"/></pattern>
  <clipPath id="${u}bc"><ellipse cx="100" cy="158" rx="52" ry="40"/></clipPath>
  ${extra||''}</defs>`;
}

function bodyHTML(u,c){
  return `<g class="bodyg">
  <rect x="90" y="118" width="20" height="12" rx="4" fill="#1f252b"/>
  <ellipse cx="100" cy="158" rx="52" ry="40" fill="url(#${u}bd)"/>
  <g clip-path="url(#${u}bc)"><path d="M56 134 Q100 114 144 134 Q126 142 110 144 Q98 146 94 156 Q92 172 83 172 Q74 172 74 156 Q74 144 56 134Z" fill="url(#${u}co)"/><ellipse cx="82" cy="136" rx="26" ry="6" fill="#fff" opacity=".18"/></g>
  <path d="M60 152 Q52 170 64 188" stroke="#fff" stroke-width="3" fill="none" opacity=".45" stroke-linecap="round"/>
  <text x="115" y="173" text-anchor="middle" font-family="Inter,sans-serif" font-weight="700" font-size="##FS##" fill="${c.txt}">##NAME##</text>
  <circle cx="84" cy="190" r="1.3" fill="#2a3138"/>
  <g class="armr"><g transform="rotate(10 146 136)"><rect x="138" y="132" width="17" height="48" rx="8.500" fill="url(#${u}am)"/><rect x="141" y="136" width="4" height="32" rx="2" fill="#fff" opacity=".4"/></g></g>
  <g class="armw"><g transform="rotate(-40 56 148)"><rect x="47" y="82" width="19" height="66" rx="9.500" fill="url(#${u}am)"/><rect x="50" y="86" width="5" height="46" rx="2.500" fill="#fff" opacity=".45"/></g></g>
  </g>`;
}

function eyeSet(u,A){
  const D='M66 77 Q66 59 78 59 Q90 59 90 77 Q78 69 66 77Z M110 77 Q110 59 122 59 Q134 59 134 77 Q122 69 110 77Z';
  return `<g class="gaze"><g class="eyes" filter="url(#${u}gl)"><path d="${D}" fill="${A}" opacity=".3"/><path d="${D}" fill="url(#${u}px)"/></g></g>
  <g class="happyeyes" fill="none" stroke="${A}" stroke-width="5" stroke-linecap="round" stroke-dasharray="3 .8" filter="url(#${u}gl)"><path d="M67 76 Q78 58 89 76"/><path d="M111 76 Q122 58 133 76"/></g>`;
}

function voiceSet(u,A,smile){
  let lw='',sw='';
  const hs=[6,10,16,22,14,26,20,12,24,16,10,18,8,5];
  hs.forEach((h,i)=>{lw+=`<rect class="bar" x="${f1(64+i*5.2)}" y="${f1(70-h/2)}" width="3" height="${h}" rx="1.5" style="animation-delay:${(-i*0.09).toFixed(2)}s"/>`});
  for(let i=0;i<5;i++){const h=[6,12,18,12,6][i];sw+=`<rect class="bar" x="${f1(85+i*6.2)}" y="${f1(98-h/2)}" width="4" height="${h}" rx="2" style="animation-delay:${(-i*0.1).toFixed(2)}s"/>`}
  return `<g class="listenwave" fill="${A}" filter="url(#${u}gl)">${lw}</g>
  ${smile}
  <path class="flat" d="M90 98 H110" stroke="${A}" stroke-width="3.6" stroke-linecap="round" filter="url(#${u}gl)"/>
  <g class="speakwave" fill="${A}" filter="url(#${u}gl)">${sw}</g>`;
}

function sparksSet(A,G){
  const pts=[[20,40],[182,36],[10,92],[190,88],[100,4],[56,8],[146,6]];
  return `<g class="sparks">${pts.map((p,i)=>{const x=p[0],y=p[1];return `<path class="sp" fill="${i%2?G:A}" style="animation-delay:${(-i*0.2).toFixed(2)}s" d="M${x} ${y-7} L${x+2} ${y-2} L${x+7} ${y} L${x+2} ${y+2} L${x} ${y+7} L${x-2} ${y+2} L${x-7} ${y} L${x-2} ${y-2}Z"/>`}).join('')}</g>`;
}

function headBase(u,A,c,smile){
  return `<circle cx="38" cy="80" r="13" fill="url(#${u}sh)" stroke="#b9c5cc" stroke-width=".8"/><circle cx="38" cy="80" r="7.5" fill="${c.ear}"/><circle class="led" cx="38" cy="80" r="3" fill="${A}"/>
  <circle cx="162" cy="80" r="13" fill="url(#${u}sh)" stroke="#b9c5cc" stroke-width=".8"/><circle cx="162" cy="80" r="7.5" fill="${c.ear}"/><circle class="led" cx="162" cy="80" r="3" fill="${A}" style="animation-delay:-.8s"/>
  <rect x="40" y="28" width="120" height="96" rx="46" fill="url(#${u}sh)"/>
  <path d="M54 118 Q100 130 146 118" stroke="#aab7c0" stroke-width="2" fill="none" opacity=".5" stroke-linecap="round"/>
  <rect x="50" y="38" width="100" height="74" rx="34" fill="url(#${u}vs)" stroke="#0a0c0e" stroke-width="1.5"/>
  <path d="M116 42 Q140 48 146 68 L138 68 Q134 52 114 46Z" fill="#fff" opacity=".1"/>
  <ellipse cx="78" cy="46" rx="16" ry="3.5" fill="#fff" opacity=".09"/>
  ${eyeSet(u,A)}
  ${voiceSet(u,A,smile)}`;
}

function nexusT(){
  const u='@@',A='#2cf2b4',G='#34e070';
  const c={a1:'#e3faf6',a2:'#6fcfc0',c1:'#86e6d9',c2:'#3fb8aa',txt:'#2a3f4d',ear:'#5fd3c4'};
  const SM='M86 93 L114 93 Q112 107 100 107 Q88 107 86 93Z';
  const smile=`<g class="smile" filter="url(#${u}gl)"><path d="${SM}" fill="${A}" opacity=".3"/><path d="${SM}" fill="url(#${u}px)"/></g>`;
  const extra=`<linearGradient id="${u}hc" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2b313a"/><stop offset="1" stop-color="#050607"/></linearGradient>
  <linearGradient id="${u}hq" x1="0" y1="0" x2=".8" y2=".9"><stop offset="0" stop-color="#3be57a"/><stop offset=".28" stop-color="#1f9d52"/><stop offset=".5" stop-color="#1b2027"/><stop offset="1" stop-color="#07080a"/></linearGradient>
  <linearGradient id="${u}hg" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#17703a"/><stop offset="1" stop-color="#4bf08a"/></linearGradient>
  <linearGradient id="${u}sm" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${A}" stop-opacity="0"/><stop offset=".5" stop-color="#d4fff0" stop-opacity=".8"/><stop offset="1" stop-color="${A}" stop-opacity="0"/></linearGradient>
  <clipPath id="${u}lc"><rect x="56" y="56" width="42" height="30" rx="9"/><rect x="102" y="56" width="42" height="30" rx="9"/></clipPath>`;
  const glasses=`<g class="glasses">
    <rect x="56" y="56" width="42" height="30" rx="9" fill="rgba(2,12,12,.3)" stroke="#0e1114" stroke-width="4.5"/>
    <rect x="102" y="56" width="42" height="30" rx="9" fill="rgba(2,12,12,.3)" stroke="#0e1114" stroke-width="4.5"/>
    <rect x="54" y="52" width="46" height="7" rx="3.5" fill="#0e1114"/><rect x="100" y="52" width="46" height="7" rx="3.5" fill="#0e1114"/>
    <rect x="95" y="60" width="10" height="6" rx="3" fill="#0e1114"/>
    <path d="M55 62 L45 66 M145 62 L155 66" stroke="#0e1114" stroke-width="4.5" stroke-linecap="round"/>
    <rect x="59" y="53.500" width="10" height="3.500" rx="1.750" fill="${G}"/><rect x="131" y="53.500" width="10" height="3.500" rx="1.750" fill="${G}"/>
    <rect x="58.500" y="58.500" width="39" height="27" rx="8" fill="none" stroke="${G}" stroke-width=".9" opacity=".7"/><rect x="104.500" y="58.500" width="39" height="27" rx="8" fill="none" stroke="${G}" stroke-width=".9" opacity=".7"/>
    <g clip-path="url(#${u}lc)"><polygon class="shimmer" points="30,50 46,50 34,92 18,92" fill="url(#${u}sm)"/></g>
  </g>`;
  const hair=`
    <path d="M38 70 C37 80 38 88 42 92 L47 68Z M162 70 C163 80 162 88 158 92 L153 68Z" fill="url(#${u}hc)"/>
    <path d="M36 70 C30 44 44 30 62 26 C64 12 90 4 112 8 C138 10 160 26 164 46 C166 56 164 64 164 72 C158 54 150 42 136 38 C118 32 84 32 66 40 C52 46 42 56 36 70Z" fill="url(#${u}hc)"/>
    <g class="quiff">
     <path d="M56 38 C50 14 80 2 108 4 C134 6 152 18 154 38 C142 26 122 20 100 24 C82 26 66 32 56 38Z" fill="url(#${u}hq)"/>
     <path d="M62 28 C58 14 66 6 78 3 C72 11 72 19 76 26Z" fill="url(#${u}hg)"/>
     <path d="M96 12 C98 4 108 2 118 5 C110 7 105 11 102 17Z" fill="url(#${u}hg)"/>
     <path d="M138 14 C146 8 156 12 160 20 C152 16 146 16 140 20Z" fill="#12161b"/>
     <path d="M72 30 C84 14 108 10 128 16" stroke="#fff" stroke-width="2" fill="none" opacity=".2" stroke-linecap="round"/>
     <path d="M86 36 C100 26 120 24 134 30" stroke="#fff" stroke-width="1.500" fill="none" opacity=".12" stroke-linecap="round"/>
    </g>`;
  return `<svg class="mx" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" data-state="##STATE##">
  ${defsHTML(u,A,c,extra)}
  <circle class="ring" cx="100" cy="100" r="96" fill="none" stroke="${A}" stroke-width="3" filter="url(#${u}gl)"/>
  <g class="float">
   ${bodyHTML(u,c)}
   <g class="head">
    ${headBase(u,A,c,smile)}
    ${glasses}
    ${hair}
    <text class="think" x="156" y="30" font-size="28" font-weight="700" fill="${A}" font-family="Space Grotesk,sans-serif" filter="url(#${u}gl)">?</text>
    ${sparksSet(A,'#b8ffd6')}
   </g>
  </g></svg>`;
}

function bibiT(){
  const u='@@',A='#ff4db8',G='#F5D08A',RG='#e58aa6';
  const c={a1:'#ffe9f0',a2:'#f08fb0',c1:'#f8b3cb',c2:'#e2799d',txt:'#cf4f7e',ear:'#f48fb1'};
  const r=rng(23);
  const dark=['#2e1a0c','#3f2512','#53321a','#4a2c16'],mid=['#6c4220','#7d4f26','#8a5a2a'],light=['#b98440','#d4a359','#e7c47e'];
  const CAP='M32 80 C24 36 56 8 100 8 C144 8 176 36 168 80 C164 58 154 40 138 33 C120 27 80 27 62 33 C46 40 36 58 32 80Z';
  const SM='M88 93 Q93 103 100 94 Q107 103 112 93';
  const smile=`<path class="smile" d="${SM}" fill="none" stroke="${A}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="2.4 .7" filter="url(#${u}gl)"/>`;
  const backRoot=(lo,hi)=>(rand)=>{const a=Math.PI*(lo+rand()*(hi-lo)),cs=Math.cos(a);return {x:100+66*cs,y:68+54*Math.sin(a),dx:cs*.1}};
  const backLen=(rt,rand)=>(178-rt.y)*(.55+.45*rand());
  const bk=(lo,hi,cols,n,w,op)=>strandGroup(r,{n:n,root:backRoot(lo,hi),len:backLen,amp:[4,6.5],wl:[14,20],cols:cols,w:w,op:op});
  const backLeft=bk(1,1.5,dark,40,[5,6.5])+bk(1,1.5,dark.concat(mid),40,[4.5,6])+bk(1,1.5,mid,26,[4,5])+bk(1,1.5,light,9,[2.2,3],.9);
  const backRight=bk(1.5,2,dark,40,[5,6.5])+bk(1.5,2,dark.concat(mid),40,[4.5,6])+bk(1.5,2,mid,26,[4,5])+bk(1.5,2,light,9,[2.2,3],.9);
  const capS=strandGroup(r,{n:50,root:(rand)=>{const x=56+rand()*88;return {x:x,y:8+rand()*10,dx:(x-100)/100*.45}},len:()=>34+r()*14,amp:[2,3.2],wl:[10,14],cols:mid.concat(dark,dark,light),w:[3.4,4.6]});
  const lockL=strandGroup(r,{n:22,root:(rand)=>({x:33+rand()*16,y:34+rand()*18,dx:-.12}),len:()=>46+r()*24,amp:[3.2,4.6],wl:[12,16],cols:dark.concat(mid,mid),w:[4,5.4]})
    +strandGroup(r,{n:7,root:(rand)=>({x:33+rand()*16,y:34+rand()*18,dx:-.12}),len:()=>46+r()*24,amp:[3.2,4.6],wl:[12,16],cols:light,w:[2,2.8],op:.9});
  const lockR=strandGroup(r,{n:22,root:(rand)=>({x:151+rand()*16,y:34+rand()*18,dx:.12}),len:()=>46+r()*24,amp:[3.2,4.6],wl:[12,16],cols:dark.concat(mid,mid),w:[4,5.4]})
    +strandGroup(r,{n:7,root:(rand)=>({x:151+rand()*16,y:34+rand()*18,dx:.12}),len:()=>46+r()*24,amp:[3.2,4.6],wl:[12,16],cols:light,w:[2,2.8],op:.9});
  const extra=`<clipPath id="${u}hc"><rect x="0" y="0" width="200" height="196"/></clipPath>
  <clipPath id="${u}cc"><path d="${CAP}"/></clipPath>
  <clipPath id="${u}lc"><circle cx="77" cy="71" r="18"/><circle cx="123" cy="71" r="18"/></clipPath>
  <linearGradient id="${u}sm" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".75"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>`;
  const glasses=`<g class="glasses">
    <circle cx="77" cy="71" r="18.500" fill="rgba(255,255,255,.05)" stroke="${RG}" stroke-width="2.200"/>
    <circle cx="123" cy="71" r="18.500" fill="rgba(255,255,255,.05)" stroke="${RG}" stroke-width="2.200"/>
    <path d="M95 68 Q100 63 105 68" stroke="${RG}" stroke-width="2" fill="none" stroke-linecap="round"/>
    <path d="M58.500 68 L49 66 M141.500 68 L151 66" stroke="${RG}" stroke-width="2.200" stroke-linecap="round"/>
    <circle cx="95.500" cy="79" r="1.500" fill="#f3c6d3"/><circle cx="104.500" cy="79" r="1.500" fill="#f3c6d3"/>
    <path d="M65 62 A14 14 0 0 1 76 56 M111 62 A14 14 0 0 1 122 56" stroke="#fff" stroke-width="1.600" fill="none" opacity=".75" stroke-linecap="round"/>
    <g clip-path="url(#${u}lc)"><polygon class="shimmer" points="30,50 44,50 32,92 18,92" fill="url(#${u}sm)"/></g>
  </g>`;
  return `<svg class="mx" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" data-state="##STATE##">
  ${defsHTML(u,A,c,extra)}
  <circle class="ring" cx="100" cy="100" r="96" fill="none" stroke="${A}" stroke-width="3" filter="url(#${u}gl)"/>
  <g class="float">
   <g class="head"><g clip-path="url(#${u}hc)">
     <path d="M100 6 C50 4 18 40 18 92 C18 126 12 150 28 176 C60 186 140 186 172 176 C188 150 182 126 182 92 C182 40 150 4 100 6Z" fill="#2a170a"/>
     <g class="curl" style="animation-delay:-1s">${backLeft}</g>
     <g class="curl" style="animation-delay:-2.2s">${backRight}</g>
   </g></g>
   ${bodyHTML(u,c)}
   <g class="head">
    ${headBase(u,A,c,smile)}
    ${glasses}
    <path d="${CAP}" fill="#4a2c16"/>
    <g clip-path="url(#${u}cc)">${capS}</g>
    <path d="M62 33 C80 27 120 27 138 33" stroke="#f2d28e" stroke-width="1.600" fill="none" opacity=".6" stroke-linecap="round"/>
    <g class="curl" style="animation-delay:-.6s">${lockL}</g>
    <g class="curl" style="animation-delay:-1.8s">${lockR}</g>
    <text class="think" x="160" y="24" font-size="28" font-weight="700" fill="${A}" font-family="Space Grotesk,sans-serif" filter="url(#${u}gl)">?</text>
    ${sparksSet(A,G)}
   </g>
  </g></svg>`;
}

function mascotSVG(kind,u){
  if(!svgCache[kind])svgCache[kind]=(kind==='bibi'?bibiT():nexusT());
  const nm=String(nameOf(kind)).toUpperCase();
  const fs=Math.min(9,Math.max(4,56/(.66*Math.max(1,nm.length))));
  return svgCache[kind].split('@@').join(u).split('##STATE##').join(curState).split('##NAME##').join(esc(nm)).split('##FS##').join(fs.toFixed(1));
}

function renderMascots(){
  document.querySelectorAll('[data-mx]').forEach(function(el){
    const k=el.dataset.mx==='active'?S.profile.mascot:el.dataset.mx;
    el.innerHTML=mascotSVG(k,'m'+(++uidN)+'_');
  });
}

function setState(st){
  curState=st;
  document.querySelectorAll('.mx').forEach(function(e){e.setAttribute('data-state',st)});
}

function setMood(st,ms){
  clearTimeout(moodT);
  setState(st);
  if(ms)moodT=setTimeout(function(){if(!speaking)setState('idle')},ms);
}

function curiousLook(){
  document.querySelectorAll('.mx').forEach(function(e){
    e.classList.add('curious');
    setTimeout(function(){e.classList.remove('curious')},1900);
  });
}
