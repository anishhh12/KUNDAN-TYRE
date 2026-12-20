/* Kundan Tyre: animated workshop scenes for every service (light theme, no photographs).
   window.KT_ANIM.get(slug) returns an inline SVG string; window.KT_ANIM.mount(root) fills every
   <div class="svanim" data-anim="slug"> inside root and starts/stops the animation as it scrolls in and out of view.
   To change a scene, edit its function in S below. All coordinates are in a 480 x 300 picture. */
(()=>{
let seq=0;
const n2=v=>Math.round(v*100)/100;

/* ---------- animation helpers (SMIL, so the pictures need no extra libraries) ---------- */
const spin=(dur,cx=0,cy=0,rev)=>`<animateTransform attributeName="transform" type="rotate" from="0 ${cx} ${cy}" to="${rev?-360:360} ${cx} ${cy}" dur="${dur}s" repeatCount="indefinite"/>`;
const swing=(vals,cx,cy,dur,kt,begin=0)=>`<animateTransform attributeName="transform" type="rotate" values="${vals.map(v=>v+' '+cx+' '+cy).join(';')}" ${kt?`keyTimes="${kt}"`:''} dur="${dur}s" begin="${begin}s" repeatCount="indefinite"/>`;
const slide=(vals,dur,kt,begin=0)=>`<animateTransform attributeName="transform" type="translate" values="${vals}" ${kt?`keyTimes="${kt}"`:''} dur="${dur}s" begin="${begin}s" repeatCount="indefinite"/>`;
const grow=(vals,dur,kt,begin=0)=>`<animateTransform attributeName="transform" type="scale" values="${vals}" ${kt?`keyTimes="${kt}"`:''} dur="${dur}s" begin="${begin}s" repeatCount="indefinite"/>`;
const att=(a,vals,dur,kt,begin=0)=>`<animate attributeName="${a}" values="${vals}" ${kt?`keyTimes="${kt}"`:''} dur="${dur}s" begin="${begin}s" repeatCount="indefinite"/>`;

/* ---------- shared parts ---------- */
const bg=u=>`<defs><linearGradient id="bg${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fdfeff"/><stop offset="1" stop-color="#e7eef7"/></linearGradient></defs>
<rect width="480" height="300" fill="url(#bg${u})"/><circle cx="388" cy="92" r="104" fill="#ffe9bd" opacity=".5"/>
<path d="M96 0V238M192 0V238M288 0V238M384 0V238" stroke="#e3eaf2" stroke-width="2"/>
<rect y="236" width="480" height="8" fill="#ffb733"/><rect y="244" width="480" height="56" fill="#dce4ee"/>
<path d="M0 262H480M0 282H480" stroke="#cdd7e4" stroke-width="2"/>`;

const wheel=(cx,cy,r,spinDur,rev)=>`<g transform="translate(${cx} ${cy})"><circle r="${r}" fill="#23272e"/><circle r="${n2(r*.84)}" fill="#2f353d"/>
<g>${spinDur?spin(spinDur,0,0,rev):''}<circle r="${n2(r*.62)}" fill="#d6dce4" stroke="#aab3c0" stroke-width="1.5"/>
${[0,1,2,3,4].map(i=>`<rect x="${n2(-r*.075)}" y="${n2(-r*.55)}" width="${n2(r*.15)}" height="${n2(r*.4)}" rx="${n2(r*.04)}" fill="#8f99a8" transform="rotate(${i*72})"/>`).join('')}
<circle r="${n2(r*.17)}" fill="#f1f4f8" stroke="#8f99a8" stroke-width="1.5"/>
${[0,1,2,3,4].map(i=>`<circle cy="${n2(-r*.3)}" r="${n2(r*.04)}" fill="#6d7686" transform="rotate(${i*72+36})"/>`).join('')}</g></g>`;

const car=(x,y,s,c={})=>{const b=c.body||'#3f7fd8',d=c.dark||'#2f67b5',sd=c.spin;
return `<g transform="translate(${x} ${y}) scale(${s})">
<ellipse cx="150" cy="2" rx="152" ry="7" fill="#8d9bb0" opacity=".3"/>
<path d="M4,-30 L4,-58 Q4,-67 16,-69 L70,-76 Q84,-96 104,-108 Q112,-112 124,-112 L196,-112 Q212,-112 224,-100 L256,-76 L284,-70 Q298,-66 298,-52 L298,-30 Z" fill="${b}"/>
<path d="M4,-30 L4,-42 L298,-42 L298,-30 Z" fill="${d}"/>
<path d="M104,-80 L118,-103 Q121,-106 128,-106 L160,-106 L160,-80 Z" fill="#d9ecff"/><path d="M168,-106 L200,-106 Q208,-106 214,-100 L240,-80 L168,-80 Z" fill="#d9ecff"/>
<path d="M164,-106 V-44" stroke="${d}" stroke-width="2"/><rect x="174" y="-68" width="14" height="4" rx="2" fill="${d}"/>
<rect x="284" y="-62" width="14" height="9" rx="3" fill="#fff4c2"/><rect x="4" y="-62" width="9" height="9" rx="2" fill="#ff5a4d"/>
<path d="M29,-30 A37,37 0 0 1 103,-30 Z M199,-30 A37,37 0 0 1 273,-30 Z" fill="#242a32"/>
${wheel(66,-32,32,sd)}${wheel(236,-32,32,sd)}${c.extra||''}</g>`};

const arm=pts=>{const p=pts.trim().split(/\s+/).map(q=>q.split(',').map(Number)),e=p[p.length-1];
return `<polyline points="${pts}" fill="none" stroke="#e08a00" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/><polyline points="${pts}" fill="none" stroke="#ffa500" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${e[0]}" cy="${e[1]}" r="5.2" fill="#e0a77d"/>`};

/* worker: feet at (x,y); flip=-1 faces left. armsA is drawn behind the body, armsB in front. */
const worker=(x,y,s,flip,armsB,o={})=>`<g transform="translate(${x} ${y}) scale(${n2(flip*s)} ${s})">
<ellipse cx="2" cy="1" rx="26" ry="5" fill="#8d9bb0" opacity=".3"/>
<g>${o.bob?slide('0 0;0 -1.6;0 0',o.bob):''}
<rect x="-14" y="-54" width="12" height="50" rx="4" fill="#2a3039"/><rect x="1" y="-54" width="13" height="50" rx="4" fill="#363e4a"/>
<path d="M-19,-6 L-6,-6 Q6,-5 7,0 L-19,0 Z" fill="#171a1f"/><path d="M-4,-6 L11,-6 Q23,-5 24,0 L-4,0 Z" fill="#1f2329"/>
<path d="M-16,-96 Q-16,-102 -9,-102 L9,-102 Q16,-102 16,-96 L15,-50 L-15,-50 Z" fill="#ffa500"/>
<rect x="-15" y="-52" width="30" height="5" fill="#363e4a"/><rect x="-16" y="-72" width="32" height="4" fill="#fff3d1" opacity=".85"/><rect x="-16" y="-64" width="32" height="4" fill="#fff3d1" opacity=".85"/>
<path d="M-6,-102 L0,-94 L6,-102 Z" fill="#e08a00"/>
<rect x="-4" y="-108" width="8" height="8" fill="#d89a70"/><circle cx="0" cy="-114" r="11" fill="#e0a77d"/>
<path d="M-12,-116 Q-12,-129 0,-129 Q12,-129 12,-116 Z" fill="#23272e"/><path d="M3,-117 L21,-115 L21,-111 L3,-112 Z" fill="#23272e"/><rect x="-12" y="-119" width="24" height="3" fill="#ffa500"/>
<circle cx="6" cy="-112" r="1.4" fill="#23272e"/>
${armsB||''}</g></g>`;

const tool=(x,y,w,h,fill,rx=2)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}"/>`;
const star=(x,y,r,begin,dur=3)=>`<g transform="translate(${x} ${y})"><path d="M0,${-r} L${n2(r*.28)},${n2(-r*.28)} L${r},0 L${n2(r*.28)},${n2(r*.28)} L0,${r} L${n2(-r*.28)},${n2(r*.28)} L${-r},0 L${n2(-r*.28)},${n2(-r*.28)} Z" fill="#ffa500" opacity="0">${att('opacity','0;0;1;0;0',''+dur,'0;.55;.7;.9;1',begin)}</path></g>`;
const check=(x,y,r,vals,dur,kt)=>`<g transform="translate(${x} ${y})" opacity="0">${att('opacity',vals,dur,kt)}<circle r="${r}" fill="#26b24b"/><path d="M${n2(-r*.45)},${n2(r*.02)} L${n2(-r*.12)},${n2(r*.36)} L${n2(r*.5)},${n2(-r*.34)}" fill="none" stroke="#fff" stroke-width="${n2(r*.24)}" stroke-linecap="round" stroke-linejoin="round"/></g>`;

/* ---------- the eight scenes ---------- */
const S={};

/* Four-wheeler tyres: a technician rolls a new tyre from the rack to the car */
S.tyres=u=>{const rack=[258,208,158].map(y=>`<rect x="22" y="${y-6}" width="106" height="6" rx="2" fill="#98a5b6"/>
<rect x="34" y="${y-28}" width="82" height="22" rx="9" fill="#2a2f37"/><rect x="40" y="${y-25}" width="70" height="4" rx="2" fill="#434b57"/>
<rect x="34" y="${y-50}" width="82" height="22" rx="9" fill="#23272e"/><rect x="40" y="${y-47}" width="70" height="4" rx="2" fill="#434b57"/><rect x="62" y="${y-41}" width="26" height="7" rx="2" fill="#ffa500"/>`).join('');
const r=31.6;
return `${bg(u)}
<g><rect x="22" y="104" width="8" height="154" fill="#a8b3c2"/><rect x="120" y="104" width="8" height="154" fill="#a8b3c2"/>${rack}</g>
${car(262,256,.72,{})}
<circle cx="${n2(262+66*.72)}" cy="${n2(256-32*.72)}" r="31" fill="none" stroke="#ffa500" stroke-width="4" opacity="0">${att('opacity','0;0;.95;0','4.8','0;.78;.9;1')}</circle>
${star(n2(262+66*.72+20),n2(256-32*.72-24),9,0,4.8)}
<g opacity="0">${att('opacity','0;1;1;0','4.8','0;.07;.86;1')}<g>${slide('0 0;78 0;78 0','4.8','0;.84;1')}
${worker(138,268,.76,1,`<g transform="translate(${n2(54)} ${-r})"><g>${swing([0,176.6,176.6],0,0,4.8,'0;.84;1')}
<circle r="${r}" fill="#23272e"/><circle r="${n2(r*.84)}" fill="#2f353d"/><circle r="${n2(r*.62)}" fill="#d6dce4" stroke="#aab3c0" stroke-width="1.5"/>${[0,1,2,3,4].map(i=>`<rect x="-2.4" y="-17.4" width="4.8" height="12.6" rx="1.4" fill="#8f99a8" transform="rotate(${i*72})"/>`).join('')}<circle r="5.4" fill="#f1f4f8" stroke="#8f99a8" stroke-width="1.5"/></g></g>
${arm('0,-84 14,-70 29,-58')}`,{bob:.6})}</g></g>`};

/* Computerised 3D alignment: sensors on all wheels, cameras reading them, console showing the angles settling */
S.alignment=u=>{const wx1=n2(92+66*.8),wx2=n2(92+236*.8),wy=n2(250-32*.8);
const sens=(x,begin)=>`<g transform="translate(${x} ${wy})"><g>${swing([0,5,-4,2,0],0,0,3.2,null,begin)}<rect x="-14" y="-14" width="28" height="28" rx="4" fill="#ffa500" stroke="#23272e" stroke-width="2"/>${[[-6,-6],[6,-6],[-6,6],[6,6]].map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="3" fill="#23272e"/>`).join('')}</g><circle cx="10" cy="-18" r="2.6" fill="#26b24b">${att('opacity','1;.25;1','1.2')}</circle></g>`;
const bar=(y,from)=>`<rect x="410" y="${y}" width="54" height="5" rx="2.5" fill="#d5dde8"/><rect x="435" y="${y-3}" width="2" height="11" fill="#9aa4b2"/><circle cx="${from}" cy="${y+2.5}" r="5.5" fill="#ff8a00">${att('cx',`${from};437;437;${from}`,'5','0;.45;.9;1')}${att('fill','#ff8a00;#26b24b;#26b24b;#ff8a00','5','0;.45;.9;1')}</circle>`;
return `${bg(u)}
<rect x="66" y="250" width="300" height="12" rx="3" fill="#aab4c2"/><rect x="66" y="250" width="300" height="3" fill="#ffa500"/><rect x="76" y="262" width="30" height="6" fill="#98a5b6"/><rect x="326" y="262" width="30" height="6" fill="#98a5b6"/>
<g><rect x="34" y="112" width="10" height="138" fill="#8f99a8"/><rect x="18" y="104" width="44" height="12" rx="4" fill="#5b6471"/><rect x="20" y="92" width="16" height="14" rx="3" fill="#23272e"/><rect x="44" y="92" width="16" height="14" rx="3" fill="#23272e"/><circle cx="28" cy="99" r="3.5" fill="#3b8cff"/><circle cx="52" cy="99" r="3.5" fill="#3b8cff"/></g>
<g stroke="#3b8cff" stroke-width="2" stroke-dasharray="7 6" opacity=".75" fill="none"><path d="M30 100 L${wx1} ${wy}">${att('stroke-dashoffset','0;-26','1.2')}</path><path d="M54 100 L${wx2} ${wy}">${att('stroke-dashoffset','0;-26','1.2')}</path><path d="M${wx1} ${wy} H${wx2}">${att('stroke-dashoffset','0;-26','1.2')}</path></g>
${car(92,250,.8,{body:'#2fa59a',dark:'#23857c'})}
${sens(wx1,0)}${sens(wx2,.6)}
<rect x="436" y="208" width="8" height="42" fill="#8f99a8"/><rect x="420" y="246" width="40" height="8" rx="3" fill="#5b6471"/>
<rect x="396" y="144" width="78" height="62" rx="7" fill="#23272e"/><rect x="402" y="150" width="66" height="50" rx="3" fill="#f2f8ff"/>
${bar(164,415)}${bar(176,459)}${bar(188,420)}
${check(459,156,6,'0;0;1;1;0','5','0;.45;.55;.9;1')}
${worker(362,268,.76,1,`<g>${swing([0,-5,0],0,-84,2.4)}${arm('0,-84 18,-92 38,-96')}</g>`,{bob:.7})}`};

/* shared: front-view balancer cabinet with a screen, used by Road Force and Balancing */
const cabinet=(x,y)=>`<rect x="${x}" y="${y}" width="128" height="${250-y}" rx="10" fill="#e9eef5" stroke="#cdd7e4" stroke-width="2"/><rect x="${x}" y="${y}" width="128" height="16" rx="8" fill="#5b6471"/>
<rect x="${x+14}" y="${y+28}" width="100" height="64" rx="6" fill="#23272e"/>
${[0,1,2,3].map(i=>`<circle cx="${x+26+i*24}" cy="${y+114}" r="6" fill="${i===0?'#ffa500':'#c3ccd8'}"/>`).join('')}<rect x="${x+14}" y="${y+134}" width="100" height="8" rx="4" fill="#d5dde8"/>`;
const wave=(a,w=90)=>{let d='M0,27';for(let x=0;x<=w;x+=6)d+=` L${x},${n2(27+a*Math.sin(x/5.2))}`;return d};

/* Hunter Road Force: a roller presses on the spinning tyre while the screen traces the vibration out */
S['road-force']=u=>{const cx=282,cy=178,r=50;
return `${bg(u)}${cabinet(46,92)}
<g transform="translate(60 124)"><rect width="100" height="50" rx="3" fill="#f2f8ff"/><g transform="translate(5 -1)"><path d="${wave(14)}" fill="none" stroke="#ff8a00" stroke-width="2.4" stroke-linejoin="round">
${att('d',`${wave(14)};${wave(1)};${wave(1)};${wave(14)}`,'6','0;.6;.9;1')}${att('stroke','#ff8a00;#26b24b;#26b24b;#ff8a00','6','0;.6;.9;1')}${att('stroke-opacity','1;1;1;0;1','6','0;.86;.9;.98;1')}</path></g></g>
<rect x="174" y="${cy-5}" width="${cx-174}" height="10" fill="#9aa4b2"/>
${wheel(cx,cy,r,.7)}
<rect x="316" y="84" width="58" height="14" rx="4" fill="#4a525e"/><rect x="340" y="96" width="10" height="${cy-96}" fill="#8f99a8"/>
<g transform="translate(${cx+r+14} ${cy})"><circle r="14" fill="#5b6471"/><circle r="14" fill="none" stroke="#3a414c" stroke-width="3" stroke-dasharray="6 5"><animateTransform attributeName="transform" type="rotate" from="0" to="-360" dur=".7s" repeatCount="indefinite"/></circle><circle r="5" fill="#ffa500"/></g>
<rect x="${cx+r+14}" y="${cy-3}" width="46" height="6" rx="3" fill="#23272e"/><circle cx="${cx+r+62}" cy="${cy}" r="6" fill="#ffa500"/>
<g fill="#ffa500">${[-24,24].map(dy=>`<path d="M${cx+r+4},${cy+dy} l9,-6 v12 z" opacity=".3">${att('opacity','.2;1;.2','.9')}</path>`).join('')}</g>
${worker(430,268,.9,-1,`<g>${swing([0,-4,0],0,-84,1.8)}${arm('0,-84 22,-96 50,-104')}</g>`,{bob:.8})}`};

/* Wheel balancing: weights hammered on to the rim while the wheel spins and the display reads zero */
S.balancing=u=>{const cx=238,cy=184,r=50;
return `${bg(u)}${cabinet(34,100)}
<g transform="translate(50 128)"><text x="22" y="46" font-family="Barlow Condensed,Impact,sans-serif" font-weight="800" font-size="40" fill="#26b24b">00<animate attributeName="opacity" values="1;.35;1" dur="1.2s" repeatCount="indefinite"/></text><text x="2" y="8" font-family="Barlow,sans-serif" font-weight="700" font-size="9" fill="#9aa4b2" letter-spacing="1.4">BALANCE</text></g>
<rect x="162" y="${cy-5}" width="${cx-162}" height="10" fill="#9aa4b2"/>
${wheel(cx,cy,r,6)}
<g transform="translate(${cx} ${cy})"><g>${spin(6)}<rect x="-3.5" y="31" width="7" height="14" rx="2" fill="#8f99a8" stroke="#6d7686"/><rect x="-3.5" y="-45" width="7" height="14" rx="2" fill="#8f99a8" stroke="#6d7686"/></g></g>
<rect x="${cx+27}" y="${cy-13}" width="7" height="26" rx="2" fill="#8f99a8" stroke="#6d7686"/>
<g transform="translate(${cx+36} ${cy})" opacity="0"><path d="M0,0 L10,-8 M0,0 L12,0 M0,0 L10,8" stroke="#ffa500" stroke-width="3" stroke-linecap="round" fill="none"/>${att('opacity','0;1;0;0','.6','0;.08;.3;1')}</g>
${worker(318,268,.9,-1,`<g>${swing([0,-3,0],0,-84,.6)}${arm('0,-84 20,-92 40,-98')}<g transform="translate(40 -98)"><g>${swing([0,-30,0,0],0,0,.6,'0;.5;.62;1')}<rect x="-4" y="-2.5" width="16" height="5" rx="2" fill="#8a5a2b"/><rect x="8" y="-9" width="12" height="18" rx="3" fill="#5b6471"/></g></g></g>`,{bob:.9})}`};

/* Tyre mounting and fitting: tyre changer turns the wheel while the technician levers the tyre on */
S.fitting=u=>`${bg(u)}
<rect x="40" y="236" width="248" height="14" rx="4" fill="#5b6471"/><rect x="56" y="88" width="30" height="148" rx="6" fill="#ffa500"/><rect x="52" y="82" width="38" height="14" rx="5" fill="#23272e"/>
<rect x="86" y="112" width="76" height="12" rx="3" fill="#5b6471"/><rect x="150" y="120" width="9" height="74" fill="#8f99a8"/><rect x="144" y="190" width="22" height="11" rx="3" fill="#23272e"/>
<rect x="176" y="216" width="14" height="22" fill="#8f99a8"/><rect x="104" y="208" width="174" height="9" rx="3" fill="#7e8896"/>
<defs><clipPath id="cl${u}"><path d="M114,176 H268 V204 Q268,208 262,208 H120 Q114,208 114,204 Z"/></clipPath></defs>
<path d="M114,176 H268 V204 Q268,208 262,208 H120 Q114,208 114,204 Z" fill="#2a2f37"/>
<g clip-path="url(#cl${u})"><g stroke="#4a525e" stroke-width="5">${slide('0 0;14 0','1.1')}${Array.from({length:14},(_,i)=>`<path d="M${100+i*14},176 v32"/>`).join('')}</g></g>
<ellipse cx="191" cy="176" rx="77" ry="13" fill="#3a414c"/><ellipse cx="191" cy="176" rx="54" ry="8.5" fill="#d6dce4"/><ellipse cx="191" cy="176" rx="12" ry="2.6" fill="#8f99a8"/>
<path d="M276,200 h60 v14 h-60z" fill="none"/>
${worker(334,268,.9,-1,`<g>${swing([0,-9,0,4,0],0,-84,2.2)}${arm('0,-84 20,-96 42,-102')}<g transform="translate(42 -102) rotate(-6)"><rect x="-26" y="-3" width="76" height="6" rx="3" fill="#8f99a8"/><rect x="-32" y="-6" width="12" height="12" rx="3" fill="#ffa500"/></g></g>`,{bob:.9})}
<g transform="translate(418 262)"><circle cx="0" cy="-26" r="26" fill="#23272e"/><circle cx="0" cy="-26" r="21" fill="#2f353d"/><circle cx="0" cy="-26" r="15" fill="#d6dce4" stroke="#aab3c0" stroke-width="1.5"/><circle cx="0" cy="-26" r="4" fill="#f1f4f8"/></g>
${star(418,208,9,1.2,3.2)}`;

/* Nitrogen air filling: nitrogen cylinder and gauge, the tyre firms up as it fills */
S.nitrogen=u=>{const wx=n2(22+236*.74),wy=n2(258-32*.74);
return `${bg(u)}
${car(22,258,.74,{body:'#e0463e',dark:'#b9322c'})}
<g transform="translate(${wx} ${wy})"><g>${grow('1 1;1.05 1.05;1 1','2.6')}<circle r="25" fill="none" stroke="#ffa500" stroke-width="3" opacity=".6"/></g></g>
<path d="M${wx+10},${wy-12} C ${wx+50},258 330,274 400,168" fill="none" stroke="#2d323a" stroke-width="5" stroke-linecap="round"/>
<g transform="translate(400 258)"><ellipse cx="0" cy="0" rx="24" ry="5" fill="#8d9bb0" opacity=".3"/>
<rect x="-17" y="-104" width="34" height="100" rx="14" fill="#3f86d4"/><rect x="-17" y="-104" width="12" height="100" rx="8" fill="#6aa7ea" opacity=".6"/><rect x="-8" y="-120" width="16" height="18" rx="3" fill="#5b6471"/>
<text x="0" y="-52" text-anchor="middle" font-family="Barlow Condensed,Impact,sans-serif" font-weight="800" font-size="24" fill="#fff">N&#8322;</text>
<circle cx="-18" cy="-112" r="12" fill="#fff" stroke="#5b6471" stroke-width="3"/><g transform="translate(-18 -112)"><path d="M0,0 L0,-8" stroke="#e0463e" stroke-width="2.4" stroke-linecap="round">${swing([-70,60,40,40,-70],0,0,5,'0;.45;.55;.9;1')}</path></g>
<rect x="-24" y="-8" width="48" height="8" rx="3" fill="#5b6471"/><circle cx="-14" cy="3" r="4" fill="#23272e"/><circle cx="14" cy="3" r="4" fill="#23272e"/></g>
<g fill="#7dc0ff">${[0,1,2].map(i=>`<circle cx="${wx+12+i*3}" cy="${wy-14}" r="2.2" opacity="0">${att('cy',`${wy-14};${wy-44}`,'1.8',null,i*.6)}${att('opacity','0;.9;0','1.8',null,i*.6)}${att('cx',`${wx+12+i*3};${wx+18+i*5}`,'1.8',null,i*.6)}</circle>`).join('')}</g>
${worker(252,268,.9,-1,`<g>${swing([0,3,0],0,-84,2.6)}${arm('0,-84 24,-66 48,-54')}</g><g transform="translate(48 -54)"><rect x="-6" y="-16" width="14" height="14" rx="3" fill="#5b6471"/><circle cx="1" cy="-9" r="4" fill="#fff"/></g>`,{bob:1.2})}`};

/* Tyre rotation: the car rises on a two-post lift and the wheels are swapped */
S.rotation=u=>{const x0=88,s=.8,wx1=n2(x0+66*s),wx2=n2(x0+236*s),wy=n2(256-32*s);
const lift=`<g>${slide('0 0;0 -40;0 -40;0 0','7','0;.3;.7;1')}`;
const A='0,-84 20,-66 42,-46',B='0,-84 20,-96 42,-90',ak='0;.3;.7;1',ad='7';
const armLift=['#e08a00;11','#ffa500;8'].map(c=>{const [col,w]=c.split(';');return `<polyline points="${A}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${att('points',`${A};${B};${B};${A}`,ad,ak)}</polyline>`}).join('')+`<circle cx="42" cy="-46" r="5.2" fill="#e0a77d">${att('cy','-46;-90;-90;-46',ad,ak)}</circle>`;
return `${bg(u)}
<g><rect x="164" y="64" width="14" height="190" rx="3" fill="#5b6471"/><rect x="164" y="64" width="14" height="10" rx="3" fill="#ffa500"/><rect x="262" y="64" width="14" height="190" rx="3" fill="#5b6471"/><rect x="262" y="64" width="14" height="10" rx="3" fill="#ffa500"/><rect x="152" y="248" width="38" height="8" rx="3" fill="#434b57"/><rect x="250" y="248" width="38" height="8" rx="3" fill="#434b57"/></g>
${lift}${car(x0,256,s,{body:'#8aa0b8',dark:'#6c8199',spin:null})}
<rect x="170" y="${256-30*s}" width="46" height="7" rx="3" fill="#ffa500"/><rect x="224" y="${256-30*s}" width="46" height="7" rx="3" fill="#ffa500"/></g>
<g fill="none" stroke="#ffa500" stroke-width="4" stroke-linecap="round" stroke-dasharray="10 8" opacity="0">${att('opacity','0;0;1;1;0;0','7','0;.3;.4;.7;.8;1')}
<path d="M${wx1} 128 Q${n2((wx1+wx2)/2)} 78 ${wx2} 128">${att('stroke-dashoffset','0;-36','1.2')}</path><path d="M${wx2} 142 Q${n2((wx1+wx2)/2)} 192 ${wx1} 142">${att('stroke-dashoffset','0;-36','1.2')}</path></g>
<g fill="#ffa500" opacity="0">${att('opacity','0;0;1;1;0;0','7','0;.3;.4;.7;.8;1')}<path d="M${wx2-6} 120 l12 8 l-12 8z"/><path d="M${wx1+6} 134 l-12 8 l12 8z"/></g>
${worker(316,268,.9,-1,`<g>${swing([0,2,-2,0],0,-84,.35)}${armLift}<g transform="translate(42 -90)"><g>${slide('0 44;0 0;0 0;0 44','7','0;.3;.7;1')}<rect x="0" y="-7" width="26" height="14" rx="4" fill="#23272e"/><rect x="26" y="-3" width="9" height="6" rx="2" fill="#8f99a8"/><rect x="-6" y="-2" width="8" height="14" rx="2" fill="#ffa500"/></g></g></g>`,{bob:.8})}`};

/* Puncture repair: the tread is checked and a plug is pushed in, then the repair is confirmed */
S.puncture=u=>{const cx=214,cy=178,r=48;
return `${bg(u)}
<g><rect x="96" y="${cy+r}" width="250" height="12" rx="4" fill="#98a5b6"/><rect x="108" y="${cy+r+12}" width="10" height="${244-cy-r-12}" fill="#8f99a8"/><rect x="324" y="${cy+r+12}" width="10" height="${244-cy-r-12}" fill="#8f99a8"/><rect x="${cx-26}" y="${cy+r-8}" width="52" height="8" rx="3" fill="#7e8896"/></g>
${wheel(cx,cy,r,0)}
<g transform="translate(${cx+r} ${cy})"><circle r="10" fill="none" stroke="#7dc0ff" stroke-width="2" opacity="0">${att('opacity','.9;0','1.4')}${att('r','4;14','1.4')}</circle>
${[0,1,2].map(i=>`<circle cx="${6+i*4}" cy="${-6-i*3}" r="2.4" fill="#7dc0ff" opacity="0">${att('cy',`${-4-i*3};${-26-i*3}`,'1.6',null,i*.5)}${att('opacity','0;.9;0','1.6',null,i*.5)}</circle>`).join('')}</g>
${check(cx+r+20,cy-30,9,'0;0;1;1;0','5','0;.55;.65;.92;1')}
${worker(318,268,.9,-1,`<g>${arm('0,-84 20,-98 46,-112')}<g transform="translate(46 -112)"><g>${slide('0 0;6 0;0 0','1.6')}<rect x="-8" y="-9" width="6" height="18" rx="3" fill="#ffa500"/><rect x="-2" y="-3" width="20" height="6" rx="3" fill="#5b6471"/><rect x="18" y="-1.5" width="12" height="3" fill="#e0463e"/></g></g></g>`,{bob:1})}
<g transform="translate(404 262)"><rect x="-30" y="-34" width="60" height="34" rx="6" fill="#cfe6fb" stroke="#9fc4e8" stroke-width="2"/><path d="M-30,-26 Q-15,-31 0,-26 T30,-26 V-4 Q30,0 26,0 H-26 Q-30,0 -30,-4 Z" fill="#8cc4f4" opacity=".85"/>
${[0,1,2].map(i=>`<circle cx="${-14+i*14}" cy="-14" r="2.6" fill="#fff" opacity="0">${att('cy','-8;-28','2',null,i*.6)}${att('opacity','0;.9;0','2',null,i*.6)}</circle>`).join('')}</g>`};

/* ---------- public ---------- */
const NAMES={tyres:'Four-wheeler tyres: a technician rolls a new tyre to the car',alignment:'3D wheel alignment: sensors on each wheel and a console showing the angles',
'road-force':'Road Force balancing: a roller loads the spinning tyre while the screen traces vibration','balancing':'Wheel balancing: a technician hammers a weight on the rim',
fitting:'Tyre fitting: a technician levers a tyre on at the tyre changer',nitrogen:'Nitrogen air filling: a hose from the nitrogen cylinder fills the tyre',
rotation:'Tyre rotation: the car on a lift while the wheels are swapped',puncture:'Puncture repair: a technician plugs a hole in the tread'};
const reduce=()=>window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
const get=slug=>{const f=S[slug];if(!f)return '';const u=++seq;
  return `<svg viewBox="0 0 480 300" preserveAspectRatio="xMidYMid slice" focusable="false" aria-hidden="true">${f(u)}</svg>`};
const box=(slug,label)=>`<div class="svanim" data-anim="${slug}" role="img" aria-label="${(label||NAMES[slug]||'').replace(/"/g,'&quot;')}">${get(slug)}</div>`;
let io;
function mount(root=document){
  root.querySelectorAll('.svanim[data-anim]').forEach(el=>{
    if(!el.querySelector('svg')){el.innerHTML=get(el.dataset.anim);if(!el.getAttribute('role')){el.setAttribute('role','img');el.setAttribute('aria-label',NAMES[el.dataset.anim]||'')}}
    const svg=el.querySelector('svg');if(!svg||el.dataset.live)return;el.dataset.live=1;
    if(reduce()){try{svg.pauseAnimations();svg.setCurrentTime(1.4)}catch(e){}return}
    if(!('IntersectionObserver' in window))return;
    io=io||new IntersectionObserver(es=>es.forEach(e=>{const s=e.target.querySelector('svg');if(!s)return;try{e.isIntersecting?s.unpauseAnimations():s.pauseAnimations()}catch(x){}}),{threshold:.05});
    io.observe(el);
  });
}
window.KT_ANIM={get,box,mount,names:NAMES,slugs:Object.keys(S)};
})();
