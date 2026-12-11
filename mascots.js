'use strict';
let curState='idle',moodT=null,speaking=false,uidN=0;

function rng(seed){let s=seed;return function(){s=(s*1664525+1013904223)%4294967296;return s/4294967296}}

function spiral(cx,cy,r,rot,turns){
  let d='';const steps=22,tm=turns*Math.PI*2;
  for(let i=0;i<=steps;i++){
    const t=tm*i/steps,rho=r*(0.16+0.84*i/steps);
    const x=cx+rho*Math.cos(t+rot),y=cy+rho*Math.sin(t+rot);
    d+=(i?'L':'M')+x.toFixed(1)+' '+y.toFixed(1);
  }
  return d;
}

function eyeSet(u,A){
  return `<g class="gaze"><g class="eyes" filter="url(#${u}gl)" fill="${A}">
    <path d="M66 112 Q66 91 78 91 Q90 91 90 112Z"/><path d="M110 112 Q110 91 122 91 Q134 91 134 112Z"/>
    <g fill="#fff" opacity=".55"><circle cx="73" cy="99" r="2.2"/><circle cx="117" cy="99" r="2.2"/></g></g></g>
  <g class="happyeyes" fill="none" stroke="${A}" stroke-width="5" stroke-linecap="round" filter="url(#${u}gl)"><path d="M67 109 Q78 92 89 109"/><path d="M111 109 Q122 92 133 109"/></g>`;
}

function voiceSet(u,A,smilePath){
  let lw='',sw='';
  const hs=[8,14,22,30,18,34,24,14,28,20,12,8];
  hs.forEach((h,i)=>{lw+=`<rect class="bar" x="${66+i*5.8}" y="${106-h/2}" width="3.4" height="${h}" rx="1.7" style="animation-delay:${(-i*0.09).toFixed(2)}s"/>`});
  for(let i=0;i<5;i++){const h=[8,14,20,14,8][i];sw+=`<rect class="bar" x="${87.5+i*6.2}" y="${130-h/2}" width="4" height="${h}" rx="2" style="animation-delay:${(-i*0.1).toFixed(2)}s"/>`}
  return `<g class="listenwave" fill="${A}" filter="url(#${u}gl)">${lw}</g>
  ${smilePath}
  <path class="flat" d="M92 130 H108" stroke="${A}" stroke-width="4" stroke-linecap="round" filter="url(#${u}gl)"/>
  <g class="speakwave" fill="${A}" filter="url(#${u}gl)">${sw}</g>`;
}

function sparksSet(A,G){
  const pts=[[38,56],[162,52],[28,104],[174,100],[100,24],[62,30],[140,26]];
  return `<g class="sparks">${pts.map((p,i)=>{const x=p[0],y=p[1];return `<path class="sp" fill="${i%2?G:A}" style="animation-delay:${(-i*0.2).toFixed(2)}s" d="M${x} ${y-7} L${x+2} ${y-2} L${x+7} ${y} L${x+2} ${y+2} L${x} ${y+7} L${x-2} ${y+2} L${x-7} ${y} L${x-2} ${y-2}Z"/>`}).join('')}</g>`;
}

function defsCommon(u,A,extra){
  return `<defs>
  <linearGradient id="${u}sh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#c3cfd5"/></linearGradient>
  <radialGradient id="${u}vs" cx=".35" cy=".22" r=".95"><stop offset="0" stop-color="#2d343c"/><stop offset=".45" stop-color="#07090b"/><stop offset="1" stop-color="#000"/></radialGradient>
  <filter id="${u}gl" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  ${extra||''}</defs>`;
}

function nexusSVG(u){
  const A='#00FF66';
  const smile=`<path class="smile" d="M87 126 Q100 143 113 126 Q100 131 87 126Z" fill="${A}" filter="url(#${u}gl)"/>`;
  return `<svg class="mx" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" data-state="${curState}">
  ${defsCommon(u,A,`<linearGradient id="${u}hr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#303641"/><stop offset="1" stop-color="#050607"/></linearGradient>
  <linearGradient id="${u}sm" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${A}" stop-opacity="0"/><stop offset=".5" stop-color="#c8ffe0" stop-opacity=".75"/><stop offset="1" stop-color="${A}" stop-opacity="0"/></linearGradient>
  <clipPath id="${u}lc"><rect x="57" y="86" width="38" height="30" rx="8"/><rect x="105" y="86" width="38" height="30" rx="8"/></clipPath>`)}
  <g class="float">
   <circle class="ring" cx="100" cy="106" r="92" fill="none" stroke="${A}" stroke-width="3" filter="url(#${u}gl)"/>
   <g class="head">
    <ellipse cx="100" cy="186" rx="38" ry="5" fill="rgba(0,0,0,.35)"/>
    <circle cx="40" cy="108" r="14" fill="url(#${u}sh)"/><circle cx="40" cy="108" r="7" fill="#0b1210"/><circle class="led" cx="40" cy="108" r="3" fill="${A}"/>
    <circle cx="160" cy="108" r="14" fill="url(#${u}sh)"/><circle cx="160" cy="108" r="7" fill="#0b1210"/><circle class="led" cx="160" cy="108" r="3" fill="${A}" style="animation-delay:-.8s"/>
    <rect x="42" y="54" width="116" height="102" rx="50" fill="url(#${u}sh)"/>
    <path d="M52 66 Q100 52 148 66" stroke="#fff" stroke-width="3" fill="none" opacity=".7" stroke-linecap="round"/>
    <rect x="54" y="68" width="92" height="78" rx="36" fill="url(#${u}vs)" stroke="#111" stroke-width="1.5"/>
    <ellipse cx="82" cy="78" rx="18" ry="5" fill="#fff" opacity=".09"/>
    ${eyeSet(u,A)}
    ${voiceSet(u,A,smile)}
    <g class="glasses">
     <rect x="57" y="86" width="38" height="30" rx="8" fill="rgba(3,8,5,.55)" stroke="#0d1b14" stroke-width="3.6"/>
     <rect x="105" y="86" width="38" height="30" rx="8" fill="rgba(3,8,5,.55)" stroke="#0d1b14" stroke-width="3.6"/>
     <rect x="57" y="86" width="38" height="30" rx="8" fill="none" stroke="${A}" stroke-width="1.2" opacity=".85"/>
     <rect x="105" y="86" width="38" height="30" rx="8" fill="none" stroke="${A}" stroke-width="1.2" opacity=".85"/>
     <path d="M95 94 Q100 90 105 94" stroke="#0d1b14" stroke-width="3.4" fill="none" stroke-linecap="round"/>
     <path d="M57 93 L47 97 M143 93 L153 97" stroke="#0d1b14" stroke-width="3.6" stroke-linecap="round"/>
     <g clip-path="url(#${u}lc)"><polygon class="shimmer" points="-14,84 2,84 -10,120 -26,120" fill="url(#${u}sm)"/></g>
    </g>
    <path d="M44 84 C44 98 46 104 50 108 L53 82Z M156 84 C156 98 154 104 150 108 L147 82Z" fill="url(#${u}hr)"/>
    <g class="quiff">
     <path d="M44 84 C38 52 60 40 84 40 C94 22 126 18 142 34 C158 44 162 66 156 86 C152 72 146 62 134 58 C118 53 86 53 70 60 C58 64 48 72 44 84Z" fill="url(#${u}hr)"/>
     <path d="M70 54 C70 28 96 14 118 20 C132 24 140 34 138 47 C128 36 110 34 96 40 C84 44 76 48 70 54Z" fill="url(#${u}hr)"/>
     <path d="M76 44 C84 30 100 24 116 26" stroke="#fff" stroke-width="2" fill="none" opacity=".18" stroke-linecap="round"/>
     <path d="M96 20 C104 4 124 6 132 19 C123 14 110 14 96 20Z" fill="${A}" filter="url(#${u}gl)"/>
     <path d="M80 26 C80 12 94 8 104 12 C95 14 88 19 80 26Z" fill="${A}" filter="url(#${u}gl)"/>
     <path d="M118 30 C126 22 138 22 144 30 C136 28 128 28 118 30Z" fill="${A}" opacity=".8"/>
    </g>
    <text class="think" x="150" y="50" font-size="30" font-weight="700" fill="${A}" font-family="Space Grotesk,sans-serif" filter="url(#${u}gl)">?</text>
    ${sparksSet(A,'#b8ffd6')}
   </g>
  </g></svg>`;
}

function bibiSVG(u){
  const A='#FF2E93',G='#F5D08A';
  const r=rng(11);
  const pal=['#3d2514','#5d3a1c','#7c4f26','#a8702f','#d19a4a','#eec47a'];
  const curl=(cx,cy,rad,col,w)=>`<path class="curl" d="${spiral(cx,cy,rad,r()*6.28,3)}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" style="transform-origin:${cx.toFixed(0)}px ${cy.toFixed(0)}px;animation-delay:${(-r()*4).toFixed(2)}s"/>`;
  let back='<ellipse cx="100" cy="106" rx="80" ry="76" fill="#35200f"/>',front='';
  [[84,76,24,15],[70,66,18,14],[54,52,12,13]].forEach(function(c){
    const rx=c[0],ry=c[1],n=c[2],rad=c[3];
    for(let i=0;i<n;i++){
      const a=i/n*Math.PI*2+r()*.3,cx=100+rx*Math.cos(a),cy=106+ry*Math.sin(a);
      back+=curl(cx,cy,rad,pal[Math.floor(r()*pal.length)],5.6);
      if(r()<.5)back+=curl(cx,cy,rad*.85,pal[4+Math.floor(r()*2)],2.4);
    }
  });
  for(let i=0;i<10;i++){
    const a=Math.PI+i/9*Math.PI,cx=100+58*Math.cos(a),cy=98+46*Math.sin(a);
    front+=curl(cx,cy,12,pal[2+Math.floor(r()*4)],5);
    if(i%2)front+=curl(cx,cy,10,pal[5],2.2);
  }
  [38,162].forEach(function(x){for(let y=70;y<=136;y+=16){front+=curl(x+(r()-.5)*6,y,12,pal[1+Math.floor(r()*5)],5);if(r()<.5)front+=curl(x,y,9,pal[5],2.2)}});
  const hex=(cx)=>`<polygon points="${cx-11},87 ${cx+11},87 ${cx+21},104 ${cx+11},121 ${cx-11},121 ${cx-21},104" fill="rgba(255,255,255,.05)" stroke="${G}" stroke-width="2.4" stroke-linejoin="round"/>`;
  const smile=`<path class="smile" d="M89 127 Q94.5 137 100 128 Q105.5 137 111 127" fill="none" stroke="${A}" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" filter="url(#${u}gl)"/>`;
  return `<svg class="mx" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" data-state="${curState}">
  ${defsCommon(u,A,'')}
  <g class="float">
   <circle class="ring" cx="100" cy="106" r="94" fill="none" stroke="${A}" stroke-width="3" filter="url(#${u}gl)"/>
   <g class="head">
    ${back}
    <circle cx="41" cy="112" r="11" fill="#f6c3d2"/><circle class="led" cx="41" cy="112" r="4" fill="${A}"/>
    <circle cx="159" cy="112" r="11" fill="#f6c3d2"/><circle class="led" cx="159" cy="112" r="4" fill="${A}" style="animation-delay:-.8s"/>
    <rect x="42" y="54" width="116" height="102" rx="50" fill="url(#${u}sh)"/>
    <path d="M52 66 Q100 52 148 66" stroke="#fff" stroke-width="3" fill="none" opacity=".7" stroke-linecap="round"/>
    <rect x="54" y="68" width="92" height="78" rx="36" fill="url(#${u}vs)" stroke="#111" stroke-width="1.5"/>
    <ellipse cx="82" cy="78" rx="18" ry="5" fill="#fff" opacity=".09"/>
    <ellipse cx="68" cy="124" rx="7" ry="3.5" fill="${A}" opacity=".28"/><ellipse cx="132" cy="124" rx="7" ry="3.5" fill="${A}" opacity=".28"/>
    ${eyeSet(u,A)}
    ${voiceSet(u,A,smile)}
    <g class="glasses">
     ${hex(78)}${hex(122)}
     <path d="M98 98 Q100 94 102 98 M98 106 Q100 102 102 106" stroke="${G}" stroke-width="1.8" fill="none" stroke-linecap="round"/>
     <path d="M57 100 L49 103 M143 100 L151 103" stroke="${G}" stroke-width="2.2" stroke-linecap="round"/>
     <path d="M66 93 L73 89 M110 93 L117 89" stroke="#fff" stroke-width="2" opacity=".55" stroke-linecap="round"/>
    </g>
    ${front}
    <text class="think" x="150" y="50" font-size="30" font-weight="700" fill="${A}" font-family="Space Grotesk,sans-serif" filter="url(#${u}gl)">?</text>
    ${sparksSet(A,G)}
   </g>
  </g></svg>`;
}

function mascotSVG(kind,u){return kind==='bibi'?bibiSVG(u):nexusSVG(u)}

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
