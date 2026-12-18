(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const A=window.APP,esc=A.esc,wa=A.wa,F=window.FIT||{sizes:[],vehicles:[]};
const uniq=a=>[...new Set(a)].sort((x,y)=>String(x).localeCompare(String(y),undefined,{numeric:true}));
const fmt=z=>String(z).replace(/R(\d)/,' R$1');
const parseSize=s=>{const m=String(s).toUpperCase().replace(/\s+/g,'').match(/^(\d{3})\/?(\d{2})Z?R(\d{2})$/);return m?{w:+m[1],a:+m[2],r:+m[3],key:`${m[1]}/${m[2]}R${m[3]}`}:null};
const diam=p=>2*p.w*p.a/100+p.r*25.4;
const LI={60:250,61:257,62:265,63:272,64:280,65:290,66:300,67:307,68:315,69:325,70:335,71:345,72:355,73:365,74:375,75:387,76:400,77:412,78:425,79:437,80:450,81:462,82:475,83:487,84:500,85:515,86:530,87:545,88:560,89:580,90:600,91:615,92:630,93:650,94:670,95:690,96:710,97:730,98:750,99:775,100:800,101:825,102:850,103:875,104:900,105:925,106:950,107:975,108:1000,109:1030,110:1060,111:1090,112:1120,113:1150,114:1180,115:1215,116:1250,117:1285,118:1320,119:1360,120:1400};
const SR={L:120,M:130,N:140,P:150,Q:160,R:170,S:180,T:190,U:200,H:210,V:240,W:270,Y:300};
const msg=t=>wa('Hello Kundan Tyre, '+t);
const cta=(t,label='Ask us on WhatsApp')=>`<a class="btn" target="_blank" rel="noopener" href="${esc(msg(t))}">${label}</a>`;

/* ===== A. Sidewall decoder: realistic sidewall, zoom to the exact marking ===== */
const sw=$('#sw');
if(sw){
  const NS='http://www.w3.org/2000/svg',CX=350,CY=350,FULL=[0,0,700,700];
  const rm0=matchMedia('(prefers-reduced-motion:reduce)');
  let spec='225/55 R17 97W XL',sel=null,vb=FULL.slice(),raf=0,pos={};
  const WHERE={w:'First number of the size code, before the slash.',a:'The number straight after the slash.',c:'The letter after the aspect ratio.',r:'The number after the R.',l:'The two or three digits after the rim size.',s:'The letter straight after the load index.',xl:'Usually at the end of the size line, or printed as REINFORCED.',tl:'Printed in letters on the sidewall: TUBELESS, or TUBE TYPE.',ms:'Printed on the sidewall as M+S, M&S or MS.',sf:'A mountain-and-snowflake symbol moulded into the sidewall.',dot:'Near the bead, usually on one sidewall only. The last four digits are the date.',rot:'An arrow with the word ROTATION, moulded into the sidewall.',io:'Printed in large letters on the face of the tyre.'};
  const info=(p,k)=>{const sh=Math.round(p.w*p.a/100);return{
    w:{big:p.w+' mm',h:'Tyre width',t:`The width of the tread from one sidewall edge to the other, in millimetres. A wider tyre puts more rubber on the road, usually for more grip, but can add noise and use more fuel.`},
    a:{big:p.a+'%',h:'Aspect ratio',t:`Sidewall height as a percentage of the width. Here ${p.a}% of ${p.w} mm is about ${sh} mm. A lower number means a shorter sidewall: sharper steering, firmer ride.`},
    c:{big:'R',h:'Radial construction',t:`The internal cords run across the tyre, from bead to bead, at 90 degrees to the direction of travel. Nearly every modern car and SUV tyre is radial.`},
    r:{big:p.r+'"',h:'Rim diameter',t:`The diameter of the wheel this tyre fits, in inches. It must match your rim exactly: a ${p.r} inch tyre only fits a ${p.r} inch wheel.`},
    l:{big:p.l||'-',h:'Load index',t:p.l?`A code for the maximum weight one tyre can carry. ${p.l} means up to ${LI[p.l]||'?'} kg per tyre. Never fit a lower load index than your vehicle maker specifies.`:'Not entered. The load index is the number after the rim size, such as 97.'},
    s:{big:p.s||'-',h:'Speed rating',t:p.s&&SR[p.s]?`The top speed the tyre is built to sustain when carrying its rated load. ${p.s} means up to ${SR[p.s]} km/h. Replace with the same rating or higher, never lower.`:'Not entered. The speed rating is the letter after the load index, such as W.'},
    xl:{big:'XL',h:'XL / Extra Load',t:`A reinforced construction that carries more load than a standard tyre of the same size, usually at a higher inflation pressure. Do not swap an XL for a standard-load tyre unless the maker allows it.`},
    tl:{big:'TL',h:'Tubeless / Tube Type',t:`TUBELESS means no inner tube: the tyre and rim hold the air together, and a small puncture leaks slowly. TUBE TYPE needs an inner tube. Most modern cars use tubeless tyres.`},
    ms:{big:'M+S',h:'Mud and Snow',t:`The tyre has a tread design that gives better traction than a normal road tyre in mud and light snow. Common on SUV all-season and all-terrain tyres. It is not a winter-tyre test.`},
    sf:{big:'3PMSF',h:'Three-Peak Mountain Snowflake',t:`A mountain symbol with a snowflake means the tyre passed a standard snow-traction test. It is a proven severe-snow tyre. Rare in India, but you may see it on imported tyres.`},
    dot:{big:'DOT',h:'Manufacturing date',t:`After the letters DOT is a code. The last four digits give the week and year the tyre was made: 2423 means week 24 of 2023. Use the Tyre Age Decoder below to check any tyre.`},
    rot:{big:'ROTATION',h:'Rotation arrow',t:`An arrow with the word ROTATION means a directional tyre. Mount it so the arrow points the way the wheel turns going forward. When rotating, keep it on the same side of the car.`},
    io:{big:'OUTSIDE',h:'Outside / Inside marking',t:`Asymmetric tyres have a different tread on each half. The side marked OUTSIDE must face away from the car and INSIDE towards it. Fitted the wrong way round, the tyre will not perform as designed.`}}[k]};
  const parse=s=>{const m=s.toUpperCase().replace(/\s+/g,' ').match(/^\s*(\d{3})\s*\/\s*(\d{2})\s*(?:ZR|R)\s*(\d{2})\s*(\d{2,3})?\s*([A-Z])?\s*(XL)?/);return m?{w:+m[1],a:+m[2],r:+m[3],l:m[4]?+m[4]:0,s:m[5]||'',xl:!!m[6]}:null};
  const rad=a=>a*Math.PI/180,pt=(r,a)=>[CX+r*Math.sin(rad(a)),CY-r*Math.cos(rad(a))];
  const f1=n=>n.toFixed(1);
  const arc=(r,a0,a1,ccw)=>{const[x0,y0]=pt(r,ccw?a1:a0),[x1,y1]=pt(r,ccw?a0:a1);return`M${f1(x0)} ${f1(y0)}A${r} ${r} 0 ${Math.abs(a1-a0)>180?1:0} ${ccw?0:1} ${f1(x1)} ${f1(y1)}`};
  // measure text so that tokens sit on the arc without overlapping, whatever size is typed
  const meas=document.createElementNS(NS,'svg');meas.setAttribute('style','position:absolute;width:0;height:0;visibility:hidden');document.body.append(meas);
  const FONT='700 {s}px "Barlow Condensed",Impact,sans-serif';
  const tw=(t,fs)=>{const e=document.createElementNS(NS,'text');e.setAttribute('style','font:'+FONT.replace('{s}',fs)+';letter-spacing:.05em');e.textContent=t;meas.append(e);const w=e.getComputedTextLength();e.remove();return w*1.03};
  // rows: each token {k,t,fs,rb,ccw,a (center angle) } ; size row is laid out sequentially
  function layout(p){
    const T=[],FS=38,RB=262,gap=14;
    const seq=[['w',String(p.w)],['sl','/'],['a',String(p.a)],['c','R'],['r',String(p.r)]];
    if(p.l)seq.push(['gap','']),seq.push(['l',String(p.l)]);if(p.s)seq.push(['s',p.s]);if(p.xl)seq.push(['gap','']),seq.push(['xl','XL']);
    const ws=seq.map(([k,t])=>k==='gap'?gap+6:tw(t,FS)+(k==='sl'||k==='c'?2:8));
    const tot=ws.reduce((x,y)=>x+y,0),span=tot/RB*180/Math.PI;let a=-span/2+6;
    seq.forEach(([k,t],i)=>{const da=ws[i]/RB*180/Math.PI;if(k!=='gap')T.push({k,t,fs:FS,rb:RB,ccw:false,a:a+da/2,w:ws[i],deco:k==='sl'});a+=da});
    const one=(k,t,fs,rb,ccw,a)=>T.push({k,t,fs,rb,ccw,a,w:tw(t,fs)+6});
    one('tl','TUBELESS',27,242,false,-72);one('ms','M+S',30,242,false,66);
    one('io','OUTSIDE',34,252,true,-122);one('rot','ROTATION',28,236,true,128);
    return T}
  function draw(){
    const p=parse(spec)||parse('225/55 R17 97W XL');pos={};
    const T=layout(p);
    // DOT positions: DOT 4B3C then 2423 (ccw: left to right along the bottom)
    const dotA=180,dwA=(tw('DOT 4B3C',23)+6)/208*180/Math.PI,ddA=(tw('2423',23)+6)/208*180/Math.PI,tA=dwA+ddA+3,left=dotA+tA/2;
    T.push({k:'dot',t:'DOT 4B3C',fs:23,rb:208,ccw:true,a:left-dwA/2,w:tw('DOT 4B3C',23)+6},{k:'dot',t:'2423',fs:23,rb:208,ccw:true,a:left-dwA-3-ddA/2,w:tw('2423',23)+6,date:1});
    let defs='',tx='',hl='';
    T.forEach((t,i)=>{const half=t.w/2/t.rb*180/Math.PI,a0=t.a-half,a1=t.a+half,id='tp'+i,rm=t.ccw?t.rb-t.fs*.36:t.rb+t.fs*.36;
      const[x,y]=pt(rm,t.a);pos[t.k]=pos[t.k]||[];pos[t.k].push({x,y,w:t.w,a:t.a,r:rm});
      defs+=`<path id="${id}" d="${arc(t.rb,a0,a1,t.ccw)}" fill="none"/>`;
      const txt=`<textPath href="#${id}" startOffset="50%" text-anchor="middle">${esc(t.t)}</textPath>`;
      hl+=`<g class="mt" data-k="${t.deco?'':t.k}"><path class="hl" d="${arc(rm,a0-1.2,a1+1.2,t.ccw)}" style="stroke-width:${t.fs*1.5}"/><path class="hit" d="${arc(rm,a0-2,a1+2,t.ccw)}" style="stroke-width:${t.fs*1.7}"/></g>`;
      tx+=`<g class="tt2" data-k="${t.deco?'':t.k}"><text class="sh" style="font-size:${t.fs}px">${txt}</text><text class="fg" style="font-size:${t.fs}px">${txt}</text></g>`});
    // 3PMSF symbol and rotation arrow
    const[sx,sy]=pt(244,98),sa=98;pos.sf=[{x:sx,y:sy,w:70,a:98,r:244}];
    const glyph='<path d="M-22 17L-9-7 0 6 9-12 22 17Z"/><path d="M12-20v10M7.500-15h9M8.600-18.400l6.800 6.800M15.400-18.400l-6.800 6.800"/>';
    const symHl=`<g class="mt" data-k="sf"><circle class="hl" cx="${f1(sx)}" cy="${f1(sy)}" r="38"/><circle class="hit" cx="${f1(sx)}" cy="${f1(sy)}" r="40"/></g>`;
    const symTx=`<g class="tt2 sym" data-k="sf" transform="translate(${f1(sx)} ${f1(sy)}) rotate(${sa})"><g class="sh" transform="translate(1.5 2)">${glyph}</g><g class="fg">${glyph}</g></g>`;
    const[hx,hy]=pt(206,134);
    const arrow=`<g class="tt2 arr" data-k="rot"><path class="sh" d="${arc(206,100,132,false)}" transform="translate(1.2 1.6)"/><path class="fg" d="${arc(206,100,132,false)}"/><path class="fg ahd" d="M-9-9L5 0-9 9Z" transform="translate(${f1(hx)} ${f1(hy)}) rotate(134)"/></g>`;
    const ticks=[...Array(120)].map((_,i)=>{const a=i*3,[x0,y0]=pt(318,a),[x1,y1]=pt(331,a);return`M${f1(x0)} ${f1(y0)}L${f1(x1)} ${f1(y1)}`}).join('');
    const spokes=[0,72,144,216,288].map(a=>`<path d="M-15-30L-22-128Q0-138 22-128L15-30Z" transform="translate(${CX} ${CY}) rotate(${a})"/>`).join('');
    const ribs=[300,292,186,180].map((r,i)=>`<circle cx="${CX}" cy="${CY}" r="${r}" fill="none" stroke="${i<2?'#33353b':'#2c2e33'}" stroke-width="${i<2?2.4:3}"/>`).join('');
    sw.querySelector('.mk-stage svg').innerHTML=`<defs>
      <radialGradient id="mkRub" cx="50%" cy="50%" r="50%"><stop offset=".5" stop-color="#2a2b30"/><stop offset=".72" stop-color="#1f2024"/><stop offset=".94" stop-color="#26272b"/><stop offset="1" stop-color="#0e0f11"/></radialGradient>
      <radialGradient id="mkRim" cx="38%" cy="32%" r="80%"><stop offset="0" stop-color="#f1f3f6"/><stop offset=".6" stop-color="#a5acb7"/><stop offset="1" stop-color="#6c737e"/></radialGradient>
      <linearGradient id="mkLight" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></linearGradient>
      <radialGradient id="mkShade" cx="50%" cy="50%" r="50%"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset=".86" stop-color="#000" stop-opacity=".0"/><stop offset="1" stop-color="#000" stop-opacity=".4"/></radialGradient>${defs}</defs>
      <circle cx="${CX}" cy="${CY}" r="334" fill="#0b0c0e"/><path d="${ticks}" stroke="#25272b" stroke-width="5" stroke-linecap="butt"/>
      <circle cx="${CX}" cy="${CY}" r="318" fill="url(#mkRub)"/>${ribs}
      <circle cx="${CX}" cy="${CY}" r="318" fill="none" stroke="#3a3c42" stroke-width="2"/>
      <circle cx="${CX}" cy="${CY}" r="174" fill="#131417"/><circle cx="${CX}" cy="${CY}" r="166" fill="url(#mkRim)"/><circle cx="${CX}" cy="${CY}" r="150" fill="#59606b"/><circle cx="${CX}" cy="${CY}" r="138" fill="#16181c"/>
      <g fill="url(#mkRim)" stroke="#4b525c" stroke-width="1">${spokes}</g><circle cx="${CX}" cy="${CY}" r="34" fill="url(#mkRim)" stroke="#4b525c"/><circle cx="${CX}" cy="${CY}" r="14" fill="#ffa500"/>
      <circle cx="${CX}" cy="${CY}" r="318" fill="url(#mkLight)"/><circle cx="${CX}" cy="${CY}" r="334" fill="url(#mkShade)"/>
      <g class="mk-pad"><path d="${arc(196,160,200,true)}" fill="none" stroke="#2b2d32" stroke-width="40" stroke-linecap="round" opacity=".7"/></g>
      <g class="hls">${hl}${symHl}</g><g class="txs">${tx}${symTx}${arrow}</g>`;
    paint();
  }
  const paint=()=>{const svg=sw.querySelector('.mk-stage svg');svg.classList.toggle('has-sel',!!sel);
    svg.querySelectorAll('[data-k]').forEach(e=>{if(e.dataset.k)e.classList.toggle('on',e.dataset.k===sel)})};
  const setVB=v=>{vb=v;sw.querySelector('.mk-stage svg').setAttribute('viewBox',v.map(n=>n.toFixed(1)).join(' '))};
  function flyTo(to){cancelAnimationFrame(raf);const from=vb.slice();
    if(rm0.matches){setVB(to);return}
    const t0=performance.now(),D=850,ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
    const step=now=>{const t=Math.min(1,(now-t0)/D),e=ease(t);setVB(from.map((v,i)=>v+(to[i]-v)*e));if(t<1)raf=requestAnimationFrame(step)};raf=requestAnimationFrame(step)}
  function focus(k){
    const L=pos[k];if(!L)return;sel=k;
    const x=L.reduce((s,q)=>s+q.x,0)/L.length,y=L.reduce((s,q)=>s+q.y,0)/L.length;
    let ext=Math.max(...L.map(q=>q.w));if(L.length>1)ext=Math.hypot(L[0].x-L[1].x,L[0].y-L[1].y)+L[0].w/2+L[1].w/2;
    const size=Math.min(420,Math.max(200,ext*2.5));
    paint();flyTo([x-size/2,y-size/2,size,size]);
    const p=parse(spec)||parse('225/55 R17 97W XL'),i=info(p,k);
    sw.querySelector('.explain').innerHTML=`<div class="big">${esc(i.big)}</div><div><h3>${i.h}</h3><p>${i.t}</p><p class="where"><b>Where to find it:</b> ${WHERE[k]}</p></div>`;
    sw.querySelectorAll('.tok').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===k));
    const mini=sw.querySelector('.mk-mini i'),q=L[0],mr=q.r/334*30;mini.style.left=(38+mr*Math.sin(rad(q.a)))+'px';mini.style.top=(38-mr*Math.cos(rad(q.a)))+'px';
    sw.querySelector('.mk-stage').classList.add('zoomed')}
  const reset=()=>{sel=null;paint();flyTo(FULL);sw.querySelector('.mk-stage').classList.remove('zoomed');sw.querySelectorAll('.tok').forEach(b=>b.setAttribute('aria-pressed','false'));
    sw.querySelector('.explain').innerHTML='<div class="big">?</div><div><h3>Select a marking</h3><p>Pick any part of the size code or any other marking. The tyre zooms in to show exactly where it is printed, and what it means.</p></div>'};
  function controls(){
    const p=parse(spec)||parse('225/55 R17 97W XL');
    const keys=[['w',p.w],['a','/'+p.a],['c','R'],['r',p.r],['l',p.l||''],['s',p.s||''],...(p.xl?[['xl','XL']]:[])];
    const lab={w:'width',a:'aspect',c:'radial',r:'rim',l:'load',s:'speed',xl:'extra load'};
    const ex=[['tl','TUBELESS'],['ms','M+S'],['sf','3PMSF'],['dot','DOT 2423'],['rot','ROTATION'],['io','OUTSIDE']];
    sw.querySelector('.mk-ctl').innerHTML=`<div class="code" role="group" aria-label="Tyre size code">${keys.filter(k=>k[1]!=='').map(([k,t])=>`<button class="tok" data-k="${k}" aria-pressed="${k===sel}">${esc(t)}<small>${lab[k]}</small></button>`).join('')}</div>
    <div class="extra" role="group" aria-label="Other sidewall markings">${ex.map(([k,t])=>`<button class="tok" data-k="${k}" aria-pressed="${k===sel}">${t}</button>`).join('')}</div>
    <div class="try"><label>Try your own size <input id="swin" value="${esc(spec)}" aria-label="Your tyre size, for example 205/65 R16 91H" spellcheck="false" autocomplete="off"></label></div>`;
    sw.querySelectorAll('.tok').forEach(b=>b.onclick=()=>focus(b.dataset.k));
    const inp=sw.querySelector('#swin');inp.oninput=()=>{if(parse(inp.value)){spec=inp.value;const keep=sel;const s=inp.selectionStart;rebuild(true);const n=sw.querySelector('#swin');n.focus();n.setSelectionRange(s,s);if(keep&&pos[keep])focus(keep)}}}
  function rebuild(keepView){draw();controls();if(!keepView)reset()}
  sw.className='mk';
  sw.innerHTML=`<div class="mk-stage"><svg viewBox="0 0 700 700" role="img" aria-label="Side view of a tyre showing where each marking is printed on the sidewall"></svg>
    <div class="mk-mini" aria-hidden="true"><svg viewBox="0 0 76 76"><circle cx="38" cy="38" r="33" fill="#1b1c1f" stroke="#555a63" stroke-width="2"/><circle cx="38" cy="38" r="17" fill="#8b929d"/></svg><i></i></div>
    <button type="button" class="mk-reset">Whole tyre</button></div>
    <div class="mk-side"><div class="mk-ctl"></div><div class="explain" aria-live="polite"></div></div>`;
  sw.querySelector('.mk-reset').onclick=reset;
  sw.querySelector('.mk-stage svg').addEventListener('click',e=>{const g=e.target.closest('[data-k]');if(g&&g.dataset.k)focus(g.dataset.k)});
  rebuild();
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{const k=sel;draw();if(k&&pos[k])focus(k)});
}

/* ===== B. Tyre anatomy: see js/anatomy.js ===== */

/* ===== C. Care and education ===== */
const care=$('#carebox');
if(care){
  const tabsDef=[['replace','When to replace'],['inflate','Under vs over'],['rotate','Rotation'],['align','Alignment vs balancing'],['punc','Puncture or replace?'],['types','Tyre types']];
  care.innerHTML=`<div class="tabs2" role="tablist" aria-label="Tyre care topics">${tabsDef.map(([k,n],i)=>`<button role="tab" id="ct-${k}" aria-controls="cp-${k}" aria-selected="${i===0}">${n}</button>`).join('')}</div>
  <div class="tp panel" id="cp-replace" role="tabpanel"></div><div class="tp panel" id="cp-inflate" role="tabpanel" hidden></div><div class="tp panel" id="cp-rotate" role="tabpanel" hidden></div><div class="tp panel" id="cp-align" role="tabpanel" hidden></div><div class="tp panel" id="cp-punc" role="tabpanel" hidden></div><div class="tp panel" id="cp-types" role="tabpanel" hidden></div>`;
  const bs=$$('[role=tab]',care);const go=b=>{bs.forEach(x=>{const on=x===b;x.setAttribute('aria-selected',on);$('#'+x.getAttribute('aria-controls')).hidden=!on})};
  bs.forEach((b,i)=>{b.onclick=()=>go(b);b.onkeydown=e=>{const j={ArrowRight:1,ArrowLeft:-1}[e.key];if(j){const n=bs[(i+j+bs.length)%bs.length];n.focus();go(n)}}});

  // replace
  $('#cp-replace').innerHTML=`<h3>When should tyres be replaced?</h3><div class="two2c"><div><p>Slide to the tread depth left on your tyre. Wear indicator bars sit in the main grooves and become level with the tread at 1.6 mm.</p><label>Tread depth: <b id="tdv">4.0 mm</b><input class="range" type="range" id="td" min="0" max="8" step=".1" value="4"></label><div class="out" id="tdo"></div></div>
  <div><p><b>Also replace when you see:</b></p><ul style="color:var(--mut);margin:0;padding-left:20px;display:grid;gap:5px"><li>Cracks in the sidewall or between tread blocks</li><li>A bulge, blister or cut that reaches the cord</li><li>Vibration that balancing and alignment do not cure</li><li>Repeated punctures in the same tyre</li><li>Age: have tyres inspected every year after 5 years. Many makers advise replacing by 10 years from the date of manufacture, however much tread is left.</li></ul></div></div>`;
  const td=$('#td'),tdo=$('#tdo');const tdf=()=>{const v=+td.value;$('#tdv').textContent=v.toFixed(1)+' mm';
    const [c,t,x]=v>=5?['','Good','Plenty of life left. Keep checking monthly.']:v>=3?['','Watch','Still legal and safe in the dry, but wet grip starts to drop. Plan a replacement.']:v>1.6?['warn','Replace soon','Braking distances in the rain grow noticeably below 3 mm. Book a replacement now.']:['bad','Replace now','At or below the 1.6 mm minimum. The tyre is worn out.'];
    tdo.innerHTML=`<span class="badge ${c}">${t}</span><p style="margin:8px 0 0">${x}</p>`};td.oninput=tdf;tdf();

  // inflate
  const IN={under:{t:'Underinflated',z:['#d64545','#e8a13a','#d64545'],l:['High wear','Low','High wear'],x:['Both shoulders wear out early.','The tyre flexes more and runs hot.','Fuel use rises and handling feels soft.','A flat-looking sidewall and a slow, heavy steering feel.']},ok:{t:'Correct pressure',z:['#2e9e5b','#2e9e5b','#2e9e5b'],l:['Even','Even','Even'],x:['Even wear across the whole tread.','Best grip, braking and steering response.','Longest tyre life and best fuel economy.','A comfortable ride that matches what the maker designed.']},over:{t:'Overinflated',z:['#e8a13a','#d64545','#e8a13a'],l:['Low','High wear','Low'],x:['The centre of the tread wears out first.','The ride is harsh and the tyre feels bouncy.','Less rubber touches the road, so grip drops, especially in rain.','Impact damage is more likely on potholes.']}};
  $('#cp-inflate').innerHTML=`<h3>Underinflation vs overinflation</h3><div class="seg" role="group" aria-label="Inflation level" style="margin-bottom:18px">${Object.entries(IN).map(([k,v])=>`<button data-k="${k}" aria-pressed="false" style="border:0;background:none;padding:8px 16px;border-radius:7px;font:600 .92rem Barlow,sans-serif;color:var(--ink);cursor:pointer">${v.t}</button>`).join('')}</div><div class="inf"><div id="infsvg"></div><div id="infx"></div></div>`;
  // real tread footprints: five ribs of blocks with grooves, worn ribs go smooth
  const treadSvg=(worn,k)=>{const rw=46,g=8,x0=14;let o=`<svg viewBox="0 0 280 230" role="img" aria-label="Tread footprint showing wear for a ${k} tyre"><defs><linearGradient id="trb" x1="0" x2="1"><stop offset="0" stop-color="#3d424b"/><stop offset=".5" stop-color="#4a505b"/><stop offset="1" stop-color="#363a42"/></linearGradient><linearGradient id="trw" x1="0" x2="1"><stop offset="0" stop-color="#6d727c"/><stop offset=".5" stop-color="#8a909b"/><stop offset="1" stop-color="#666b75"/></linearGradient><clipPath id="trc"><rect x="6" y="10" width="268" height="150" rx="16"/></clipPath></defs><rect x="6" y="10" width="268" height="150" rx="16" fill="#101215"/><g clip-path="url(#trc)">`;
    worn.forEach((w,i)=>{const x=x0+i*(rw+g);
      if(w>=1){o+=`<rect x="${x}" y="6" width="${rw}" height="158" rx="6" fill="url(#trw)"/><path d="M${x+6} 30h${rw-12}M${x+10} 78h${rw-20}M${x+6} 128h${rw-14}" stroke="#575c66" stroke-width="1.4" opacity=".7"/><rect x="${x+8}" y="14" width="8" height="140" rx="4" fill="#fff" opacity=".12"/>`}
      else{for(let y=-4;y<160;y+=24){const sl=(i%2?1:-1)*3;o+=`<path d="M${x} ${y+3}h${rw}v18h${-rw}z" fill="url(#trb)"/><path d="M${x+4} ${y+14+sl}l${rw-8} ${-sl*2}" stroke="#14161a" stroke-width="2" opacity=".85"/><path d="M${x+3} ${y+5}h${rw-6}" stroke="#fff" stroke-opacity=".09" stroke-width="2"/>`}
        if(w>0)o+=`<rect x="${x}" y="6" width="${rw}" height="158" fill="#8a909b" opacity="${w*.5}"/>`}});
    o+=`</g><g font-size="11" font-weight="700" text-anchor="middle" fill="var(--ink)" font-family="Barlow,sans-serif">`;
    const lab=worn.map(w=>w>=1?'Worn smooth':w>0?'Slight wear':'Good tread');[0,2,4].forEach(i=>{const x=x0+i*(rw+g)+rw/2;o+=`<text x="${x}" y="182">${lab[i]}</text>`});
    o+=`</g><g>${worn.map((w,i)=>{const x=x0+i*(rw+g),h=w>=1?6:w>0?20:34;return `<rect x="${x}" y="${208-h}" width="${rw}" height="${h}" rx="3" fill="${w>=1?'#d64545':w>0?'#e8a13a':'#2e9e5b'}"/>`}).join('')}<text x="140" y="224" text-anchor="middle" font-size="10" fill="var(--mut)" font-family="Barlow,sans-serif">Tread depth left across the tyre</text></g></svg>`;return o};
  const WORN={under:[1,.35,0,.35,1],ok:[0,0,0,0,0],over:[.2,.35,1,.35,.2]};
  const infDraw=k=>{const v=IN[k];$$('#cp-inflate .seg button').forEach(b=>{const on=b.dataset.k===k;b.setAttribute('aria-selected',on);b.style.background=on?'var(--k)':'none';b.style.color=on?'var(--y)':'var(--ink)'});
    $('#infsvg').innerHTML=treadSvg(WORN[k],v.t.toLowerCase());
    $('#infx').innerHTML=`<h3 style="margin:0 0 6px">${v.t}</h3><ul style="margin:0;padding-left:20px;color:var(--mut);display:grid;gap:5px">${v.x.map(t=>`<li>${t}</li>`).join('')}</ul>`};
  $('#cp-inflate .seg').onclick=e=>{const b=e.target.closest('button');if(b)infDraw(b.dataset.k)};infDraw('ok');

  // rotation
  const RO={fwd:['Front-wheel drive','Rear tyres move straight to the front. Front tyres cross to the opposite rear corner.',[['rl','fl',0],['rr','fr',0],['fl','rr',1],['fr','rl',1]]],rwd:['Rear-wheel or 4x4','Rear tyres cross to the opposite front corner. Front tyres move straight to the rear.',[['rl','fr',1],['rr','fl',1],['fl','rl',0],['fr','rr',0]]],dir:['Directional tyres','Swap front and rear on the same side only, so the arrows keep pointing the way the wheel turns.',[['fl','rl',0],['rl','fl',0],['fr','rr',0],['rr','fr',0]]]};
  $('#cp-rotate').innerHTML=`<h3>Tyre rotation</h3><p>Rotating moves each tyre to a new position so all four wear evenly. Do it about every 8,000 to 10,000 km, or as your owner's manual says. Choose your car:</p><div class="seg" role="group" aria-label="Drive type" style="margin-bottom:16px">${Object.entries(RO).map(([k,v])=>`<button data-k="${k}" style="border:0;background:none;padding:8px 16px;border-radius:7px;font:600 .92rem Barlow,sans-serif;color:var(--ink);cursor:pointer">${v[0]}</button>`).join('')}</div><div class="rot"><div id="rotsvg"></div><div id="rotx"></div></div>`;
  const WP={fl:[28,32],fr:[132,32],rl:[28,150],rr:[132,150]},TC={fl:'#ffa500',fr:'#4aa8ff',rl:'#3ec17b',rr:'#e05a8a'};
  const wheelSvg=(n,x,y)=>`<g class="rw" data-n="${n}"><rect x="${x}" y="${y}" width="40" height="62" rx="9" fill="#2a2e35" stroke="#0e0f11" stroke-width="2"/>${[0,1,2,3,4,5].map(i=>`<path d="M${x+5} ${y+8+i*9.6}l30 -4" stroke="#0e0f11" stroke-width="2.4" opacity=".85"/>`).join('')}<rect x="${x+14}" y="${y+22}" width="12" height="18" rx="5" fill="${TC[n]}"/><text x="${x+20}" y="${y+35}" text-anchor="middle" font-size="9" font-weight="800" fill="#1d2127">${n.toUpperCase()}</text></g>`;
  const rotDraw=k=>{const v=RO[k];$$('#cp-rotate .seg button').forEach(b=>{const on=b.dataset.k===k;b.style.background=on?'var(--k)':'none';b.style.color=on?'var(--y)':'var(--ink)'});
    $('#rotsvg').innerHTML=`<svg viewBox="0 0 200 250" role="img" aria-label="Animated rotation pattern: ${esc(v[0])}"><defs><marker id="ah" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0L8,4L0,8z" fill="#ffa500"/></marker></defs><rect x="58" y="18" width="84" height="214" rx="30" fill="var(--bg2)" stroke="var(--ln)" stroke-width="2"/><text x="100" y="128" text-anchor="middle" font-size="10" font-weight="700" fill="var(--mut)" letter-spacing="2">FRONT</text><path d="M100 120V104M95 109l5-6 5 6" stroke="var(--mut)" fill="none" stroke-width="1.6"/>${v[2].map(([a,b])=>{const [x1,y1]=WP[a],[x2,y2]=WP[b];return `<line x1="${x1+20}" y1="${y1+31}" x2="${x2+20}" y2="${y2+31}" stroke="#ffa500" stroke-width="2.4" stroke-dasharray="5 5" marker-end="url(#ah)" opacity=".55"/>`}).join('')}${Object.entries(WP).map(([n,[x,y]])=>wheelSvg(n,x,y)).join('')}</svg>`;
    if(!matchMedia('(prefers-reduced-motion:reduce)').matches)$$('#rotsvg .rw').forEach(g=>{const m=v[2].find(r=>r[0]===g.dataset.n);if(!m)return;const [x1,y1]=WP[m[0]],[x2,y2]=WP[m[1]],dx=x2-x1,dy=y2-y1;
      g.animate([{transform:'translate(0,0)',offset:0},{transform:'translate(0,0)',offset:.16},{transform:`translate(${dx}px,${dy}px)`,offset:.5,easing:'ease-in-out'},{transform:`translate(${dx}px,${dy}px)`,offset:.84},{transform:'translate(0,0)',offset:1}],{duration:6000,iterations:Infinity,easing:'ease-in-out'})});
    $('#rotx').innerHTML=`<h3 style="margin:0 0 6px">${v[0]}</h3><p style="margin:0 0 12px">${v[1]}</p><p class="note" style="margin:0 0 12px">Each tyre has a coloured marker so you can follow where it ends up.</p><p style="margin:0 0 12px">Check pressures after rotating, and set the rear tyres to the pressure your placard gives.</p><a class="btn" href="services.html#service=rotation">Our tyre rotation service</a>`};
  $('#cp-rotate .seg').onclick=e=>{const b=e.target.closest('button');if(b)rotDraw(b.dataset.k)};rotDraw('fwd');

  // alignment vs balancing
  $('#cp-align').innerHTML=`<h3>Wheel alignment vs wheel balancing</h3><p>They sound alike but fix different problems. New tyres usually need both.</p><div class="cmp"><div><h3>Wheel alignment</h3><p><b style="color:var(--ink)">What it does:</b> sets the wheel angles (camber, caster and toe) so the tyres point the right way.</p><ul><li>Car pulls to one side</li><li>Steering wheel is off-centre on a straight road</li><li>Tyre edges wear faster than the middle</li></ul><p style="margin-top:12px"><a class="btn" href="services.html#service=alignment">3D wheel alignment</a></p></div><div><h3>Wheel balancing</h3><p><b style="color:var(--ink)">What it does:</b> adds small weights so the wheel and tyre turn without wobble.</p><ul><li>Steering wheel or seat shakes at 80 to 100 km/h</li><li>Vibration that gets worse as speed rises</li><li>Cupped or patchy tyre wear</li></ul><p style="margin-top:12px"><a class="btn" href="services.html#service=road-force">Hunter Road Force balancing</a></p></div></div>`;

  // puncture or replace
  $('#cp-punc').innerHTML=`<h3>Puncture repair or tyre replacement?</h3><p>Answer three questions for a first idea. We always inspect the inside of the tyre before we repair it.</p><div class="panel" style="padding:0;border:0"><div class="row2" style="grid-template-columns:repeat(auto-fit,minmax(200px,1fr))"><label>Where is the puncture?<select id="pw"><option value="t">Middle of the tread</option><option value="s">Shoulder (edge of the tread)</option><option value="w">Sidewall</option></select></label><label>How big is the damage?<select id="pz"><option value="s">Small, like a nail or thorn</option><option value="b">Large hole, cut or tear</option></select></label><label>Was it driven flat?<select id="pf"><option value="n">No, or only a short distance</option><option value="y">Yes, for some distance</option></select></label></div><div class="out" id="pout"></div></div>`;
  const pu=()=>{const w=$('#pw').value,z=$('#pz').value,f=$('#pf').value;let c,t,x;
    if(w!=='t'||z==='b'){c='bad';t='Replace the tyre';x=w==='w'?'The sidewall flexes constantly, so a repair cannot be trusted.':w==='s'?'The shoulder flexes too much for a safe repair.':'A large hole or cut is outside what can be repaired safely.'}
    else if(f==='y'){c='warn';t='Inspect first, likely replace';x='Driving flat can damage the inside of the tyre even when the outside looks fine. We will take it off the rim and check.'}
    else{c='';t='Probably repairable';x='A small puncture in the middle of the tread can usually be repaired from the inside with a proper plug-and-patch, after we take the tyre off and inspect it.'}
    $('#pout').innerHTML=`<span class="badge ${c}">${t}</span><p style="margin:8px 0 12px">${x}</p>${cta('I have a puncture: '+$('#pw').selectedOptions[0].text+', '+$('#pz').selectedOptions[0].text+'. Please advise.','Send this on WhatsApp')} <a class="btn ghost" href="services.html#service=puncture">Puncture repair service</a>`};
  ['pw','pz','pf'].forEach(i=>$('#'+i).onchange=pu);pu();

  // types
  const TY=[['HT','Highway terrain (H/T)','Built for SUVs that spend most of their time on tarmac.','Quiet, comfortable, good wet grip and long life.','Not meant for deep mud or sand.','Continental CrossContact H/T','crosscontact-ht'],
   ['AT','All-terrain (A/T)','For SUVs and pickups that leave the road often.','Strong grip on gravel, mud and loose ground. Tough sidewalls.','A little noisier and firmer on tarmac.','Continental ContiContact A/T\u00B2','conticontact-at2'],
   ['MT','Mud-terrain (M/T)','Extreme off-road tyres with large, open tread blocks.','Maximum traction in deep mud and rocks.','Loud and less grippy on wet tarmac. Wears faster on roads.','Ask us what is available',''],
   ['TR','Touring','Comfort-focused tyres for hatchbacks, sedans and family cars.','Smooth, quiet ride and long, even wear.','Softer handling than performance tyres.','Continental ComfortContact CC6, PremiumContact 6','comfortcontact-cc6'],
   ['PF','Performance','Wider, lower-profile tyres for sharp handling and high speed.','Sharp steering and strong dry grip and braking.','Firmer ride, more noise and faster wear.','Continental SportContact range, ask us','']];
  $('#cp-types').innerHTML=`<h3>Different types of tyres</h3><div class="seg" role="group" aria-label="Tyre type" style="margin-bottom:16px;flex-wrap:wrap">${TY.map(t=>`<button data-k="${t[0]}" style="border:0;background:none;padding:8px 16px;border-radius:7px;font:600 .92rem Barlow,sans-serif;color:var(--ink);cursor:pointer">${t[0]==='HT'?'H/T':t[0]==='AT'?'A/T':t[0]==='MT'?'M/T':t[0]==='TR'?'Touring':'Performance'}</button>`).join('')}</div><div id="tyx"></div>`;
  const tyDraw=k=>{const t=TY.find(x=>x[0]===k);$$('#cp-types .seg button').forEach(b=>{const on=b.dataset.k===k;b.style.background=on?'var(--k)':'none';b.style.color=on?'var(--y)':'var(--ink)'});
    $('#tyx').innerHTML=`<div class="ttype"><div><h3 style="margin:0 0 4px">${t[1]}</h3><p style="margin:0">${t[2]}</p></div><div><ul style="color:var(--mut)"><li><b style="color:var(--ink)">Good at:</b> ${t[3]}</li><li><b style="color:var(--ink)">Trade-off:</b> ${t[4]}</li><li><b style="color:var(--ink)">From us:</b> ${t[5]}</li></ul><p style="margin-top:12px">${t[6]?`<a class="btn" href="continental.html#tyre=${t[6]}">See this tyre</a>`:cta('I want to know about '+t[1]+' tyres.','Ask us')}</p></div></div>`};
  $('#cp-types .seg').onclick=e=>{const b=e.target.closest('button');if(b)tyDraw(b.dataset.k)};tyDraw('HT');
  $$('[data-jump]',care).forEach(a=>a.onclick=e=>{e.preventDefault();$('#'+a.dataset.jump).scrollIntoView({behavior:'smooth'})});
}

/* ===== D. Tyre age decoder (kept) ===== */
const ageBox=$('#agebox');
if(ageBox){
  ageBox.innerHTML=`<div class="panel agepanel" id="t-age"><h3>Tyre age decoder</h3><p>Type the 4-digit code from the end of the DOT number on the sidewall.</p>
    <label>DOT date code<input id="dot" inputmode="numeric" placeholder="e.g. 2423" maxlength="12" aria-describedby="dothelp"></label><p class="note" id="dothelp" style="margin:0">2423 means week 24 of 2023.</p>
    <div class="out" id="dotout" aria-live="polite"></div></div>`;
  // age
  const ageF=()=>{const v=$('#dot').value.replace(/\D/g,'');const o=$('#dotout');if(v.length<4){o.innerHTML='';return}
    const c=v.slice(-4),wk=+c.slice(0,2),yr=2000+ +c.slice(2),now=new Date();
    if(wk<1||wk>53){o.innerHTML='<span class="badge bad">Check the code</span><p style="margin:8px 0 0">The week must be between 01 and 53.</p>';return}
    const made=new Date(yr,0,1+(wk-1)*7);let mo=(now.getFullYear()-made.getFullYear())*12+now.getMonth()-made.getMonth();
    if(made>now){o.innerHTML='<span class="badge bad">Check the code</span><p style="margin:8px 0 0">That date is in the future.</p>';return}
    const y=mo/12,[cl,t,x]=y<3?['','Fresh','A recent tyre.']:y<5?['','Good','Normal age. Keep checking tread and pressure.']:y<6?['warn','Inspect yearly','Have it inspected each year from now on.']:y<10?['warn','Inspect carefully','Ageing can cause cracking you cannot always see. Get a professional check.']:['bad','Replace','Ten years or more. Most makers advise replacement.'];
    o.innerHTML=`<span class="badge ${cl}">${t}</span><p style="margin:8px 0 0"><b>Made in week ${wk} of ${yr}</b>, about ${Math.floor(mo/12)} year${Math.floor(mo/12)===1?'':'s'} and ${mo%12} month${mo%12===1?'':'s'} ago. ${x}</p>`};
  $('#dot').oninput=ageF;
}

/* ===== E. Problem diagnosis ===== */
const dg=$('#diag');
if(dg){
  const D=[
   ['Steering wheel vibration','Check soon',['Wheel and tyre out of balance (the most common cause, felt at 80 to 100 km/h)','A bent rim, or a bulge or flat spot on a tyre','Loose wheel nuts','Worn suspension or steering parts'],['Have the wheels balanced. Road Force balancing finds tyre problems ordinary balancing misses.','Check wheel nuts are tight, and inspect rims and tyres for bulges','If the shake only happens when braking, have the brakes checked'],'road-force'],
   ['Car pulling to one side','Check soon',['Low pressure in one tyre','Wheel alignment out of specification','Uneven tyre wear, or a tyre that pulls by design flaw','A sticking brake caliper or worn suspension part'],['Check all four pressures first','Get a computerised 3D wheel alignment','If it still pulls, we can swap the front tyres side to side to test for a tyre pull'],'alignment'],
   ['Uneven tyre wear','Check soon',['Wheel alignment (wear on one edge, or a feathered edge)','Wrong pressure (centre or both shoulders wear)','Worn shocks, bushes or ball joints','Tyres never rotated'],['Correct the pressure and keep checking monthly','Get a 3D alignment','Rotate tyres regularly, and have suspension parts inspected','Replace tyres that are near 1.6 mm'],'alignment'],
   ['Frequent air pressure loss','Check at once',['A slow puncture from a nail or thorn','A leaking valve or valve core','A corroded or bent rim where the tyre seals','Cracks from age or damage to the tyre'],['Do not keep topping up. Have it checked, as a slow leak can turn into a flat.','We test the tyre, valve and rim bead for leaks','Repair small tread punctures, clean the rim seat or replace the valve as needed'],'puncture'],
   ['Unusual tyre noise','Check soon',['Humming or roaring: cupped or feathered wear, often from alignment or missed rotation','Thumping: a flat spot, bulge or damaged tyre. Stop and check at once.','Rumbling that changes when you turn: a worn wheel bearing','Squealing in corners: low pressure','Clicking: a stone or nail caught in the tread'],['Look for stones, nails and visible damage','Get tyres rotated and alignment checked','Have the wheel bearings inspected if the noise changes with steering','Replace any tyre with a bulge or separation'],'rotation']];
  const ANIM=["<svg viewBox=\"0 0 320 150\" role=\"img\" aria-label=\"Animation: an unbalanced wheel shakes the steering wheel\"><g class=\"shk\"><g class=\"spin\"><circle cx=\"86\" cy=\"78\" r=\"50\" fill=\"#23262b\"/><circle cx=\"86\" cy=\"78\" r=\"37.0\" fill=\"none\" stroke=\"#3a3f47\" stroke-width=\"5.0\"/><circle cx=\"86\" cy=\"78\" r=\"27.5\" fill=\"#aab0ba\"/><circle cx=\"86\" cy=\"78\" r=\"21.0\" fill=\"#3a3f47\"/><path d=\"M86 78L86.0 58.0\" stroke=\"#aab0ba\" stroke-width=\"5.0\" stroke-linecap=\"round\"/><path d=\"M86 78L105.0 71.8\" stroke=\"#aab0ba\" stroke-width=\"5.0\" stroke-linecap=\"round\"/><path d=\"M86 78L97.8 94.2\" stroke=\"#aab0ba\" stroke-width=\"5.0\" stroke-linecap=\"round\"/><path d=\"M86 78L74.2 94.2\" stroke=\"#aab0ba\" stroke-width=\"5.0\" stroke-linecap=\"round\"/><path d=\"M86 78L67.0 71.8\" stroke=\"#aab0ba\" stroke-width=\"5.0\" stroke-linecap=\"round\"/><circle cx=\"86\" cy=\"78\" r=\"5.0\" fill=\"#ffa500\"/></g><circle cx=\"86\" cy=\"36\" r=\"7\" fill=\"#d64545\"/><text x=\"86\" y=\"140\" text-anchor=\"middle\" class=\"al\">Heavy spot (unbalanced)</text></g><g class=\"vib\"><circle cx=\"234\" cy=\"70\" r=\"40\" fill=\"none\" stroke=\"#5b6471\" stroke-width=\"9\"/><path d=\"M194 70h80M234 70v40\" stroke=\"#5b6471\" stroke-width=\"8\" stroke-linecap=\"round\"/><circle cx=\"234\" cy=\"70\" r=\"9\" fill=\"#ffa500\"/></g><path d=\"M176 60q-8 10 0 20M290 60q8 10 0 20M170 52q-14 18 0 36M296 52q14 18 0 36\" class=\"wv\"/><text x=\"234\" y=\"140\" text-anchor=\"middle\" class=\"al\">Steering wheel shakes</text></svg>", "<svg viewBox=\"0 0 320 150\" role=\"img\" aria-label=\"Animation: a car drifts to one side on a straight road\"><rect x=\"60\" y=\"0\" width=\"200\" height=\"150\" fill=\"#2b2f36\"/><path d=\"M60 0V150M260 0V150\" stroke=\"#e8eaed\" stroke-width=\"3\"/><path d=\"M160 -10V160\" class=\"road\"/><g class=\"drift\"><rect x=\"140\" y=\"38\" width=\"40\" height=\"76\" rx=\"12\" fill=\"#ffa500\"/><rect x=\"146\" y=\"52\" width=\"28\" height=\"18\" rx=\"5\" fill=\"#1d2127\" opacity=\".75\"/><rect x=\"146\" y=\"88\" width=\"28\" height=\"12\" rx=\"4\" fill=\"#1d2127\" opacity=\".5\"/><rect x=\"134\" y=\"44\" width=\"9\" height=\"20\" rx=\"3\" fill=\"#15181c\"/><rect x=\"177\" y=\"44\" width=\"9\" height=\"20\" rx=\"3\" fill=\"#15181c\"/><rect x=\"134\" y=\"92\" width=\"9\" height=\"20\" rx=\"3\" fill=\"#15181c\"/><rect x=\"177\" y=\"92\" width=\"9\" height=\"20\" rx=\"3\" fill=\"#15181c\"/></g><path d=\"M118 80l-22 0M104 72l-8 8 8 8\" class=\"ar\"/><text x=\"296\" y=\"78\" text-anchor=\"middle\" class=\"al\" style=\"font-size:10px\">hands off<tspan x=\"296\" dy=\"12\">= drifts</tspan></text></svg>", "<svg viewBox=\"0 0 320 150\" role=\"img\" aria-label=\"Animation: the edge of a tread wearing down faster than the rest\"><rect x=\"30\" y=\"100\" width=\"260\" height=\"10\" rx=\"3\" fill=\"#8b929d\"/><rect class=\"wb wb0\" x=\"40\" y=\"30\" width=\"38\" height=\"70\" rx=\"4\" fill=\"#4a505b\"/><rect class=\"wb wb1\" x=\"86\" y=\"30\" width=\"38\" height=\"70\" rx=\"4\" fill=\"#4a505b\"/><rect class=\"wb wb2\" x=\"132\" y=\"30\" width=\"38\" height=\"70\" rx=\"4\" fill=\"#4a505b\"/><rect class=\"wb wb3\" x=\"178\" y=\"30\" width=\"38\" height=\"70\" rx=\"4\" fill=\"#4a505b\"/><rect class=\"wb wb4\" x=\"224\" y=\"30\" width=\"38\" height=\"70\" rx=\"4\" fill=\"#4a505b\"/><path d=\"M30 30h260\" stroke=\"#e8eaed\" stroke-dasharray=\"4 4\" opacity=\".5\"/><text x=\"160\" y=\"132\" text-anchor=\"middle\" class=\"al\">Tread depth across the tyre: one edge wears away</text><text x=\"60\" y=\"22\" text-anchor=\"middle\" class=\"al\" style=\"fill:#d64545\">worn</text></svg>", "<svg viewBox=\"0 0 320 150\" role=\"img\" aria-label=\"Animation: a tyre with a nail slowly losing air while the gauge falls\"><g class=\"sq\"><g class=\"\"><circle cx=\"96\" cy=\"76\" r=\"54\" fill=\"#23262b\"/><circle cx=\"96\" cy=\"76\" r=\"40.0\" fill=\"none\" stroke=\"#3a3f47\" stroke-width=\"5.4\"/><circle cx=\"96\" cy=\"76\" r=\"29.7\" fill=\"#aab0ba\"/><circle cx=\"96\" cy=\"76\" r=\"22.7\" fill=\"#3a3f47\"/><path d=\"M96 76L96.0 54.4\" stroke=\"#aab0ba\" stroke-width=\"5.4\" stroke-linecap=\"round\"/><path d=\"M96 76L116.5 69.3\" stroke=\"#aab0ba\" stroke-width=\"5.4\" stroke-linecap=\"round\"/><path d=\"M96 76L108.7 93.5\" stroke=\"#aab0ba\" stroke-width=\"5.4\" stroke-linecap=\"round\"/><path d=\"M96 76L83.3 93.5\" stroke=\"#aab0ba\" stroke-width=\"5.4\" stroke-linecap=\"round\"/><path d=\"M96 76L75.5 69.3\" stroke=\"#aab0ba\" stroke-width=\"5.4\" stroke-linecap=\"round\"/><circle cx=\"96\" cy=\"76\" r=\"5.4\" fill=\"#ffa500\"/></g></g><path d=\"M138 52l16-10\" stroke=\"#aab0ba\" stroke-width=\"5\" stroke-linecap=\"round\"/><circle cx=\"156\" cy=\"41\" r=\"4\" fill=\"#aab0ba\"/><circle class=\"bb b1\" cx=\"136\" cy=\"54\" r=\"3\" fill=\"#7fc4ff\"/><circle class=\"bb b2\" cx=\"140\" cy=\"58\" r=\"2.5\" fill=\"#7fc4ff\"/><circle class=\"bb b3\" cx=\"134\" cy=\"50\" r=\"2\" fill=\"#7fc4ff\"/><path d=\"M214 110a44 44 0 0 1 88 0z\" fill=\"none\" stroke=\"#5b6471\" stroke-width=\"8\"/><path d=\"M214 110a44 44 0 0 1 14-32\" stroke=\"#d64545\" stroke-width=\"8\" fill=\"none\"/><path d=\"M270 78a44 44 0 0 1 32 32\" stroke=\"#2e9e5b\" stroke-width=\"8\" fill=\"none\"/><line class=\"nd\" x1=\"258\" y1=\"110\" x2=\"258\" y2=\"72\" stroke=\"#ffa500\" stroke-width=\"4\" stroke-linecap=\"round\"/><circle cx=\"258\" cy=\"110\" r=\"6\" fill=\"#ffa500\"/><text x=\"258\" y=\"134\" text-anchor=\"middle\" class=\"al\">Pressure keeps falling</text></svg>", "<svg viewBox=\"0 0 320 150\" role=\"img\" aria-label=\"Animation: a worn tyre rolling and making noise\"><path d=\"M20 128H300\" stroke=\"#8b929d\" stroke-width=\"4\"/><g class=\"spin\"><circle cx=\"110\" cy=\"76\" r=\"50\" fill=\"#23262b\"/><circle cx=\"110\" cy=\"76\" r=\"37.0\" fill=\"none\" stroke=\"#3a3f47\" stroke-width=\"5.0\"/><circle cx=\"110\" cy=\"76\" r=\"27.5\" fill=\"#aab0ba\"/><circle cx=\"110\" cy=\"76\" r=\"21.0\" fill=\"#3a3f47\"/><path d=\"M110 76L110.0 56.0\" stroke=\"#aab0ba\" stroke-width=\"5.0\" stroke-linecap=\"round\"/><path d=\"M110 76L129.0 69.8\" stroke=\"#aab0ba\" stroke-width=\"5.0\" stroke-linecap=\"round\"/><path d=\"M110 76L121.8 92.2\" stroke=\"#aab0ba\" stroke-width=\"5.0\" stroke-linecap=\"round\"/><path d=\"M110 76L98.2 92.2\" stroke=\"#aab0ba\" stroke-width=\"5.0\" stroke-linecap=\"round\"/><path d=\"M110 76L91.0 69.8\" stroke=\"#aab0ba\" stroke-width=\"5.0\" stroke-linecap=\"round\"/><circle cx=\"110\" cy=\"76\" r=\"5.0\" fill=\"#ffa500\"/></g><circle cx=\"110\" cy=\"76\" r=\"50\" fill=\"none\" stroke=\"#d64545\" stroke-width=\"3\" stroke-dasharray=\"4 9\" opacity=\".8\"/><g fill=\"none\" stroke=\"#ffa500\" stroke-width=\"3\" stroke-linecap=\"round\"><path class=\"sw s1\" d=\"M178 60a24 24 0 0 1 0 32\"/><path class=\"sw s2\" d=\"M190 50a38 38 0 0 1 0 52\"/><path class=\"sw s3\" d=\"M202 40a52 52 0 0 1 0 72\"/></g><text x=\"230\" y=\"76\" class=\"al\" style=\"font-size:13px\">hum / roar</text><text x=\"110\" y=\"146\" text-anchor=\"middle\" class=\"al\">Cupped or feathered wear</text></svg>"];
  dg.innerHTML=`<div class="diag"><div class="dl" role="group" aria-label="Select a problem">${D.map((d,i)=>`<button data-i="${i}" aria-pressed="false">${d[0]}</button>`).join('')}</div><div class="dres" id="dres" aria-live="polite"><p class="empty">Select a problem on the left to see what is happening, the likely causes and what to do.</p></div></div>`;
  dg.onclick=e=>{const b=e.target.closest('button[data-i]');if(!b)return;$$('button[data-i]',dg).forEach(x=>x.setAttribute('aria-pressed',x===b));const d=D[+b.dataset.i];
    $('#dres').innerHTML=`<div class="danim">${ANIM[+b.dataset.i]}</div><h3>${d[0]} <span class="badge ${d[1]==='Check at once'?'bad':'warn'}" style="vertical-align:3px;margin-left:6px">${d[1]}</span></h3><h4>Possible causes</h4><ul>${d[2].map(x=>`<li>${x}</li>`).join('')}</ul><h4>Recommended actions</h4><ul>${d[3].map(x=>`<li>${x}</li>`).join('')}</ul><p style="margin:20px 0 0;display:flex;gap:10px;flex-wrap:wrap">${cta('my vehicle has this problem: '+d[0]+'. I would like it checked.','Book a check on WhatsApp')}<a class="btn ghost" href="services.html#service=${d[4]}">Related service</a></p>`;
    if(innerWidth<800)$('#dres').scrollIntoView({behavior:'smooth',block:'nearest'})};
}

/* ===== F. FAQ ===== */
const fq=$('#faq');
if(fq){
  const Q=[
   ['Sizes','Where do I find my tyre size?','On the sidewall of your current tyre, written like 205/55 R16 91V. It is also on the placard on the driver\u2019s door frame and in the owner\u2019s manual.'],
   ['Sizes','Can I fit a bigger or wider tyre?','Often yes, if the overall diameter stays within about 3% of the original and the tyre clears the wheel arch and suits the rim width. Use the size calculator above, then ask us to confirm.'],
   ['Replacement','How often should tyres be replaced?','When the tread is near 1.6 mm, or earlier if wet grip matters to you (around 3 mm). Also replace tyres with cracks, bulges or cuts, and have them inspected every year after 5 years of age.'],
   ['Replacement','Should I replace all four tyres together?','Ideally yes. At minimum replace both tyres on an axle together, with matching tyres. On all-wheel-drive vehicles, uneven tread depth can strain the drivetrain, so replace all four.'],
   ['Punctures','Can every puncture be repaired?','No. A small hole in the middle of the tread can usually be repaired properly from the inside. Sidewall and shoulder damage, large holes and tyres driven flat should be replaced.'],
   ['Punctures','Is it safe to drive on a slow puncture?','Only for a short distance at low speed, and with the pressure checked. Driving on a low tyre can wreck the inside of it and make a repair impossible.'],
   ['Pressure','How often should I check tyre pressure?','Once a month and before long trips, when the tyres are cold. Check the spare too.'],
   ['Pressure','Is nitrogen better than normal air?','Nitrogen leaks out more slowly and stays steadier as temperature changes. Normal air is fine if you check pressure regularly. We offer nitrogen at both branches.'],
   ['Speed ratings','What does the speed rating letter mean?','It is the top speed the tyre is built to sustain at its rated load. For example H is 210 km/h and V is 240 km/h. It also reflects handling and heat resistance.'],
   ['Speed ratings','Can I fit a lower speed rating than the original?','We advise against it. Keep the same rating or higher, as the maker tuned your vehicle\u2019s handling around it.'],
   ['Compatibility','How do I know a tyre fits my car?','Use our Tyre Finder or the Vehicle Compatibility Checker above. We use a fitment reference, and we confirm against your door placard before you buy.'],
   ['Compatibility','Can I mix different tyre brands?','It works, but matching tyres on the same axle is best. Avoid mixing different tread patterns on one axle.']];
  const cats=['All',...uniq(Q.map(q=>q[0]))];
  fq.innerHTML=`<div class="faqs"><input type="search" id="fqs" placeholder="Search questions" aria-label="Search questions"><div class="pf" id="fqc" role="group" aria-label="Question topics">${cats.map((c,i)=>`<button data-c="${c}" aria-pressed="${i===0}">${c}</button>`).join('')}</div><div class="faq" id="fql"></div></div>`;
  let cat='All';
  const draw=()=>{const q=$('#fqs').value.toLowerCase();const l=Q.filter(x=>(cat==='All'||x[0]===cat)&&(x[1]+' '+x[2]).toLowerCase().includes(q));
    $('#fql').innerHTML=l.length?l.map(x=>`<details><summary>${x[1]}</summary><p>${x[2]}</p></details>`).join(''):`<p class="empty" style="color:var(--mut)">No match. Ask us directly: ${cta('I have a tyre question.','WhatsApp us')}</p>`;
    $$('#fql details').forEach(d=>d.classList.add('in'))};
  $('#fqs').oninput=draw;$('#fqc').onclick=e=>{const b=e.target.closest('button');if(!b)return;cat=b.dataset.c;$$('#fqc button').forEach(x=>x.setAttribute('aria-pressed',x===b));draw()};draw();
}

/* ===== guide sub-nav scroll spy ===== */
const gn=$('.gnav');
if(gn){const links=$$('a',gn),secs=links.map(a=>$(a.getAttribute('href')));
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){links.forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#'+e.target.id))}}),{rootMargin:'-30% 0px -60% 0px'});secs.forEach(s=>s&&io.observe(s))}
})();
