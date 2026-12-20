(()=>{
const C=window.CONFIG||{}, K=window.KT;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safeUrl=u=>/^https:\/\//.test(u||'')?u:'';
const wa=m=>'https://wa.me/91'+K.phones[0]+'?text='+encodeURIComponent(m);
const EXT=['jpg','jpeg','png','webp','svg','JPG','JPEG','PNG','WEBP','SVG'];
const isLocal=['localhost','127.0.0.1',''].includes(location.hostname);
// Find images/<path>.<any supported ending>
function probe(path){return new Promise(res=>{let i=0;const next=()=>{if(i>=EXT.length)return res(null);const src=`images/${path}.${EXT[i++]}`,im=new Image();im.onload=()=>res(src);im.onerror=next;im.src=src};next()})}
function setImg(el,src){el.classList.add('has');el.textContent='';const i=new Image();i.src=src;i.alt=el.dataset.alt||'';i.loading='lazy';el.append(i)}
async function fill(el){if(el.dataset.done)return;el.dataset.done=1;const url=safeUrl(el.dataset.url);const src=url||await probe(el.dataset.img);if(src)setImg(el,src);else if(el.dataset.soon){el.classList.add('soon');el.innerHTML='<span class="soon-t">'+esc(el.dataset.soon)+'</span>'}else if(isLocal)el.textContent=el.dataset.img}
const hydrate=(root=document)=>root.querySelectorAll('.ph[data-img]').forEach(fill);
const anim=(slug,title)=>window.KT_ANIM?KT_ANIM.box(slug,title?'Animated scene: '+title:''):'';
const ph=(path,alt,url,cls='')=>`<div class="ph ${cls}" data-img="${esc(path)}" data-alt="${esc(alt)}" data-url="${esc(url||'')}"></div>`;
async function remote(table,order){
  if(!C.supabaseUrl||!C.supabaseAnonKey)return null;
  try{const r=await fetch(`${C.supabaseUrl}/rest/v1/${table}?select=*&published=is.true${order?'&order='+order:''}&limit=2000`,{headers:{apikey:C.supabaseAnonKey,Authorization:'Bearer '+C.supabaseAnonKey}});
    if(!r.ok)return null;const d=await r.json();return d.length?d:null}catch{return null}
}
window.APP={esc,wa,ph,hydrate,remote,safeUrl,probe,get renderProducts(){return renderProducts},get productList(){return productList},reveal:()=>reveal(),fmtSz:z=>String(z).replace(/R(\d)/,' R$1')};

document.querySelector('.burger').onclick=e=>{const o=document.querySelector('nav').classList.toggle('open');e.currentTarget.setAttribute('aria-expanded',o)};
probe('logo').then(src=>{if(src)document.querySelectorAll('[data-logo]').forEach(a=>{if(a.querySelector('.logoimg'))return;const i=new Image();i.src=src;i.alt='';i.className='logoimg';i.decoding='async';a.prepend(i)})});
const bg=document.querySelector('[data-bg]');if(bg)probe(bg.dataset.bg).then(s=>{if(s)bg.style.backgroundImage=`url("${s}")`});

const D=K.details||{},SD=K.serviceDetails||{};
let pop;
function popup(){
  if(pop)return pop;
  pop=document.createElement('dialog');pop.className='pop';pop.setAttribute('aria-label','Details');
  pop.addEventListener('click',e=>{if(e.target===pop||e.target.closest('.x'))pop.close()});
  pop.addEventListener('close',()=>{document.body.classList.remove('lock');if(/^#(tyre|service)=/.test(location.hash))history.replaceState(null,'',location.pathname+location.search)});
  document.body.append(pop);return pop;
}
function openPop(html,hash){const p=popup();p.innerHTML='<button class="x" aria-label="Close">&times;</button>'+html;hydrate(p);window.KT_ANIM&&KT_ANIM.mount(p);
  p.querySelectorAll('.tread [data-tread]').forEach(d=>probe(d.dataset.tread).then(s=>{if(s){d.classList.add('has');setImg(d,s)}}));
  if(!p.open)p.showModal();p.scrollTop=0;document.body.classList.add('lock');if(hash)history.replaceState(null,'',hash)}
const li=a=>(a||[]).map(x=>`<li>${esc(x)}</li>`).join('');
function sizeList(p){return p.sizes||(window.FIT&&p.code?[...new Set(FIT.sizes.filter(s=>s.pattern===p.code).map(s=>s.size))].join(', '):'')}
const chipsOf=t=>t?`<div class="chips">${t.split(/,\s*/).map(x=>`<span>${esc(x)}</span>`).join('')}</div>`:'';
const fmtSz=z=>String(z).replace(/R(\d)/,' R$1');
function sizeObjs(p){
  if(window.FIT&&p.code){const seen=new Set();return FIT.sizes.filter(s=>s.pattern===p.code&&!seen.has(s.size)&&seen.add(s.size)).map(s=>({size:s.size,load:s.load,oe:s.oe,rim:s.rim}))}
  return String(p.sizes||'').split(/,\s*/).filter(Boolean).map(z=>({size:z}));
}
// Compatible vehicles for a size, from the existing fitment catalogue (FIT.vehicles)
function vehiclesFor(size){
  const m=new Map();
  ((window.FIT&&FIT.vehicles)||[]).filter(v=>v.size===size).forEach(v=>{
    const k=v.make+' '+v.model;let g=m.get(k);if(!g){g={name:k,vars:new Set(),types:new Set()};m.set(k,g)}
    g.types.add(v.type);const vr=(v.variant||'').trim();
    if(vr&&!/^as listed$/i.test(vr)&&vr.toLowerCase()!==v.make.toLowerCase()&&vr!=='VW')g.vars.add(vr);
  });
  return [...m.values()].sort((a,b)=>a.name.localeCompare(b.name));
}
function treadSVG(p){
  const t=(p.name+' '+p.category).toLowerCase(),at=/a\/t|all-terrain|ax6/.test(t);
  let s='<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="400" height="300" fill="#15181c"/>';
  if(at){for(let r=0;r<7;r++)for(let x=-1;x<7;x++){const o=r%2?32:0;s+=`<rect x="${x*64+o}" y="${r*46-6}" width="48" height="34" rx="6" fill="#2f353d" stroke="#454d58"/>`}}
  else{for(let i=0;i<5;i++){const x=i*83.5;s+=`<rect x="${x}" y="0" width="66" height="300" rx="4" fill="#2f353d"/>`;for(let y=14;y<300;y+=24)s+=`<path d="M${x+4} ${y+10}l58-12" stroke="#15181c" stroke-width="2.2"/>`}}
  return s+'<rect width="400" height="300" fill="url(#g)"/><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".35"/><stop offset=".5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></linearGradient></defs></svg>';
}
function sizePanel(p,so){
  const vs=vehiclesFor(so.size),pre=`Hello Kundan Tyre, I am interested in ${p.brand} ${p.name} \u2192 ${fmtSz(so.size)}`,end='. Please share availability and price.';
  const rows=vs.map(v=>{const oe=v.types.has('OE'),up=v.types.has('Upsize'),tag=oe?(up?'Factory fit and upsize':'Factory fit'):'Upsize option';
    return `<div class="vr" data-n="${esc(v.name.toLowerCase())}"><div><b>${esc(v.name)}<span class="vtag${oe?'':' up'}">${tag}</span></b>${v.vars.size?`<small>${esc([...v.vars].join(', '))}</small>`:''}</div><a class="btn" target="_blank" rel="noopener" href="${esc(wa(pre+' \u2192 '+v.name+end))}">WhatsApp</a></div>`}).join('');
  return `<div class="szin"><h5>${esc(fmtSz(so.size))}</h5><p class="sub">${so.load?'Load and speed '+esc(so.load)+'. ':''}${vs.length?`Compatible with ${vs.length} vehicle${vs.length>1?'s':''} in our catalogue.`:'No vehicle list for this size yet.'}</p>
  ${vs.length>8?'<input class="vsearch" type="search" placeholder="Search your vehicle" aria-label="Search vehicles">':''}
  ${vs.length?`<div class="vl">${rows}</div>`:(so.oe?`<p class="sub">Fitment reference: ${esc(so.oe)}</p>`:'')}
  <div class="szfoot"><a class="btn" target="_blank" rel="noopener" href="${esc(wa(pre+end))}">Enquire for ${esc(fmtSz(so.size))}</a><span class="note" style="margin:0">Not listed? Message us your vehicle and we will check.</span></div></div>`;
}
function productPop(p){
  const d=D[p.slug]||{},sizes=sizeObjs(p),rims=[...new Set(sizes.map(s=>+(s.size.match(/R(\d\d)/)||[])[1]).filter(Boolean))].sort((x,y)=>x-y);
  const msg=`Hello Kundan Tyre, I am interested in ${p.brand} ${p.name}. Please share availability and details.`;
  const specs=[['Brand',p.brand],['Category',p.category],rims.length&&['Rim sizes',(rims[0]===rims[rims.length-1]?rims[0]:rims[0]+' to '+rims[rims.length-1])+' inch'],sizes.length&&['Sizes listed',sizes.length],p.specifications&&['Specification',p.specifications],p.applications&&['Applications',p.applications]].filter(Boolean);
  openPop(`<div class="hd">${ph('products/'+p.slug,p.brand+' '+p.name,p.image_url,'contain')}<div class="tx"><span class="tag">${esc(p.category)}</span><h2>${esc(p.name)}</h2><p class="tagline">${esc(d.tagline||p.description)}</p>
   <div class="specgrid">${specs.map(([k,v])=>`<div><small>${esc(k)}</small><b>${esc(v)}</b></div>`).join('')}</div>
   <div class="cta"><a class="btn" target="_blank" rel="noopener" href="${esc(wa(msg))}">Enquire on WhatsApp</a><a class="btn ghost" href="tel:+91${K.phones[0]}">Call us</a></div></div></div>
  <div class="bd"><div class="tread">${p.tread_url?ph('products/'+p.slug+'-tread',p.name+' tread pattern',p.tread_url,'tv'):`<div class="ph tv" data-tread="products/${esc(p.slug)}-tread" data-alt="${esc(p.name)} tread pattern">${treadSVG(p)}<span class="cap">Illustrative pattern. Tread photo coming soon.</span></div>`}<div><h4>Tread pattern</h4><p>${esc(d.tread||'Ask us about the tread design and what it means for grip, noise and wear.')}</p></div></div>
   ${sizes.length?`<div><h4>Available sizes</h4><p class="note" style="margin:0 0 12px">Tap a size to see compatible vehicles.</p><div class="szs">${sizes.map((s,i)=>`<button class="szb" data-i="${i}" aria-expanded="false">${esc(fmtSz(s.size))}${s.load?`<small>${esc(s.load)}</small>`:''}<i>\u25BC</i></button>`).join('')}</div><div class="szp" aria-live="polite"><div></div></div><p class="note">Sizes come from our fitment reference and are not a live stock list. Message us to confirm availability.</p></div>`:''}
   <div class="cols2"><div><h4>Why choose this tyre</h4><ul>${li((d.why||K.generic.why).slice(0,3))}</ul></div><div><h4>Best suited for</h4><ul>${li(d.bestFor||[p.category])}</ul></div></div>
  </div>`,'#tyre='+p.slug);
  const pp=popup(),box=pp.querySelector('.szs'),panel=pp.querySelector('.szp');
  if(box)box.onclick=e=>{const b=e.target.closest('.szb');if(!b)return;const was=b.getAttribute('aria-expanded')==='true';
    box.querySelectorAll('.szb').forEach(x=>x.setAttribute('aria-expanded','false'));
    if(was){panel.classList.remove('open');return}
    b.setAttribute('aria-expanded','true');panel.firstElementChild.innerHTML=sizePanel(p,sizes[+b.dataset.i]);panel.classList.add('open');
    const inp=panel.querySelector('.vsearch');if(inp)inp.oninput=()=>{const q=inp.value.toLowerCase();panel.querySelectorAll('.vr').forEach(r=>r.hidden=!r.dataset.n.includes(q))};
    setTimeout(()=>b.scrollIntoView({block:'nearest',behavior:'smooth'}),60)};
}
// Render product cards into a box. brand=null shows every brand. Reused by the combined tyre discovery section.
function renderProducts(box,brand,list){
  const items=list.filter(p=>!brand||p.brand===brand);
  box.onclick=null;box.onkeydown=null;
  if(!items.length){box.innerHTML=`<p>We have not listed individual ${esc(brand||'tyre')} products online yet. Send us your size and we will reply with options.</p>`;return}
  box.innerHTML=items.map(p=>{const sizes=sizeList(p);
    return `<article class="card pc rv" tabindex="0" role="button" data-slug="${esc(p.slug)}" aria-label="View details of ${esc(p.name)}">${ph('products/'+p.slug,p.brand+' '+p.name,p.image_url)}<div class="pb"><span class="tag">${esc(p.category)}</span><h3>${esc(p.name)}</h3><p>${esc(p.description)}</p>
    ${sizes?`<p class="sizes"><b>Sizes:</b> ${esc(sizes.split(/,\s*/).slice(0,6).join(', '))}${sizes.split(/,\s*/).length>6?' and more':''}</p>`:''}
    <span class="more">View sizes &amp; details <i>&rarr;</i></span>
    <p class="row"><a class="btn" target="_blank" rel="noopener" href="${esc(wa(`Hello Kundan Tyre, I am interested in ${p.brand} ${p.name}. Please share availability and details.`))}">Enquire on WhatsApp</a></p></div></article>`}).join('');
  hydrate(box);
  const open=c=>{const p=items.find(x=>x.slug===c.dataset.slug);if(p)productPop(p)};
  box.onclick=e=>{if(e.target.closest('a'))return;const c=e.target.closest('.pc');if(c)open(c)};
  box.onkeydown=e=>{if((e.key==='Enter'||e.key===' ')&&e.target.classList.contains('pc')){e.preventDefault();open(e.target)}};
  const m=location.hash.match(/^#tyre=(.+)$/);if(m){const c=box.querySelector(`[data-slug="${CSS.escape(m[1])}"]`);if(c)open(c)}
  reveal();
}
const productList=async()=>await remote('products','name')||K.products;
async function products(){
  const boxes=document.querySelectorAll('[data-products]');if(!boxes.length)return;
  const list=await productList();
  boxes.forEach(box=>renderProducts(box,box.dataset.products,list));
  reveal();
}
function servicePop(s){
  const d=SD[s.slug]||{};
  openPop(`<div class="hd">${anim(s.slug,s.title)}<div class="tx"><span class="tag">Workshop service</span><h2>${esc(s.title)}</h2><p class="tagline">${esc(s.description)}</p>${d.intro?`<p>${esc(d.intro)}</p>`:''}
   <div class="cta"><a class="btn" target="_blank" rel="noopener" href="${esc(wa('Hello Kundan Tyre, I want to ask about '+s.title+'.'))}">Enquire on WhatsApp</a><a class="btn ghost" href="tel:+91${K.phones[0]}">Call us</a></div></div></div>
  <div class="bd">${d.types?`<div><h4>Vehicles we cover</h4><p class="chips">${d.types.map(x=>`<span>${esc(x)}</span>`).join('')}</p></div>`:''}
  ${d.signs?`<div class="cols2"><div><h4>When you need it</h4><ul>${li(d.signs)}</ul></div><div><h4>Why it matters</h4><ul>${li(d.benefits)}</ul></div></div>`:''}
  ${d.steps?`<div><h4>How we do it</h4><ul class="steps">${li(d.steps)}</ul></div>`:''}
  <p class="note">Available at all our branches in Ranchi.</p></div>`,'#service='+s.slug);
}
async function services(){
  const boxes=document.querySelectorAll('[data-services]');if(!boxes.length)return;
  const list=await remote('services','sort')||K.services;
  boxes.forEach(box=>{const n=+box.dataset.services||list.length,items=list.slice(0,n);
    box.innerHTML=items.map(s=>`<article class="card pc sv rv" tabindex="0" role="button" data-slug="${esc(s.slug)}" aria-label="Learn more about ${esc(s.title)}">${anim(s.slug,s.title)}<div class="pb"><h3>${esc(s.title)}</h3><p>${esc(s.description)}</p><span class="more">Learn more <i>&rarr;</i></span></div></article>`).join('');hydrate(box);window.KT_ANIM&&KT_ANIM.mount(box);
    const open=c=>{const s=list.find(x=>x.slug===c.dataset.slug);if(s)servicePop(s)};
    box.onclick=e=>{const c=e.target.closest('.pc');if(c)open(c)};
    box.onkeydown=e=>{if((e.key==='Enter'||e.key===' ')&&e.target.classList.contains('pc')){e.preventDefault();open(e.target)}};
    const m=location.hash.match(/^#service=(.+)$/);if(m){const c=box.querySelector(`[data-slug="${CSS.escape(m[1])}"]`);if(c)open(c)}
  });
  reveal();
}
// Gallery: images/gallery/tyre/ and images/gallery/car/. A static site cannot list a folder, so make-gallery.py (run on deploy)
// writes images/gallery/gallery.json = {"tyre":[...],"car":[...]}. Without it, files named 1.jpg, 2.jpg ... in each folder are still found.
// The Gallery page reshuffles both folders on every load and shows them in a balanced mix: tyre and car pictures side by side, in random order.
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const GOOD=/^[\w .()\-]+\.(jpe?g|png|webp|avif|gif)$/i;
async function galleryPools(){
  const mk=(kind,list)=>(list||[]).filter(f=>GOOD.test(f)).map(f=>({image_url:`images/gallery/${kind}/${encodeURI(f)}`,description:kind==='tyre'?'Tyres at Kundan Tyre, Ranchi':'Cars at Kundan Tyre, Ranchi',kind}));
  let tyre=[],car=[];
  try{const r=await fetch('images/gallery/gallery.json',{cache:'no-cache'});
    if(r.ok){const j=await r.json();if(j&&!Array.isArray(j)){tyre=mk('tyre',j.tyre);car=mk('car',j.car)}}}catch{}
  if(!tyre.length&&!car.length){
    for(const kind of ['tyre','car']){let miss=0;for(let n=1;n<=200&&miss<3;n++){const src=await probe(`gallery/${kind}/${n}`);if(src){(kind==='tyre'?tyre:car).push({image_url:src,description:kind==='tyre'?'Tyres at Kundan Tyre, Ranchi':'Cars at Kundan Tyre, Ranchi',kind});miss=0}else miss++}}
  }
  // pictures added in the admin: use their category if it says tyre or car, otherwise share them out evenly
  const up=await remote('gallery','sort');let k=0;
  (up||[]).filter(p=>safeUrl(p.image_url)).forEach(p=>{const c=String(p.category||'').toLowerCase(),kind=/tyre|tire/.test(c)?'tyre':/car|vehicle/.test(c)?'car':(k++%2?'car':'tyre');(kind==='tyre'?tyre:car).push({image_url:p.image_url,description:p.description||'Kundan Tyre, Ranchi',kind})});
  return {tyre,car};
}
// Pairs of one tyre picture and one car picture (each pair in random order); extra pictures of the larger folder are spread evenly through the list.
function balancedMix(tyre,car,limit){
  const A=shuffle(tyre),B=shuffle(car);
  if(!A.length||!B.length)return (A.length?A:B).slice(0,limit||1e9);
  const m=Math.min(A.length,B.length),out=[];
  for(let i=0;i<m;i++){const pair=[A[i],B[i]];if(Math.random()<.5)pair.reverse();out.push(...pair)}
  if(limit)return out.slice(0,limit);
  const extra=(A.length>B.length?A:B).slice(m),n=extra.length;
  extra.forEach((p,e)=>out.splice(Math.floor((e+1)*(out.length+1)/(n+1))+e,0,p));
  return out;
}
// Home page "From the workshop": four permanent pictures from images/home/ (not shuffled, not mixed with the Gallery page).
// make-gallery.py lists the folder into images/home/home.json (first 4 files in natural order). Without it, 1.jpg to 4.jpg are found.
async function homePhotos(box){
  const n=+box.dataset.home||4;let files=[];
  try{const r=await fetch('images/home/home.json',{cache:'no-cache'});
    if(r.ok){const j=await r.json();files=(Array.isArray(j)?j:j.files||[]).filter(f=>GOOD.test(f)).slice(0,n)}}catch{}
  box.innerHTML=Array.from({length:n},(_,i)=>files[i]
    ?`<div class="ph has rv"><img loading="lazy" src="images/home/${encodeURI(files[i])}" alt="Kundan Tyre, Ranchi"></div>`
    :ph('home/'+(i+1),'Workshop photo')).join('');
  hydrate(box);reveal();
}
async function gallery(){
  const main=document.getElementById('gallery'),home=document.querySelector('[data-home]');if(!main&&!home)return;
  if(home)homePhotos(home);
  if(!main)return;
  const {tyre,car}=await galleryPools();
  const photos=balancedMix(tyre,car);
  const dlg=document.createElement('dialog');dlg.className='lb';dlg.innerHTML='<img alt=""><div><button class="btn" data-d="-1">Previous</button><button class="btn ghost" data-d="0">Close</button><button class="btn" data-d="1">Next</button></div>';document.body.append(dlg);
  let at=0;const show=i=>{at=(i+photos.length)%photos.length;const im=dlg.querySelector('img');im.src=photos[at].image_url;im.alt=photos[at].description||''};
  dlg.onclick=e=>{const d=e.target.dataset.d;if(d==='0'||e.target===dlg)dlg.close();else if(d)show(at+ +d)};
  dlg.onkeydown=e=>{if(e.key==='ArrowRight')show(at+1);if(e.key==='ArrowLeft')show(at-1)};
  dlg.addEventListener('close',()=>document.body.classList.remove('lock'));
  document.getElementById('gempty').hidden=photos.length>0;
  main.innerHTML=photos.map((p,i)=>`<button data-i="${i}" class="rv" style="--d:${Math.min(i%6,5)*.06}s" aria-label="Open photo ${i+1}"><img loading="lazy" src="${esc(p.image_url)}" alt="${esc(p.description)}"></button>`).join('');
  main.onclick=e=>{const b=e.target.closest('[data-i]');if(b){show(+b.dataset.i);document.body.classList.add('lock');dlg.showModal()}};
  reveal();
}
async function reviews(){
  const box=document.getElementById('reviews');if(!box)return;
  const list=await remote('reviews','sort')||[];
  box.innerHTML=list.map(r=>`<blockquote class="card"><p>${'★'.repeat(Math.max(0,Math.min(5,r.rating|0)))}</p><p>${esc(r.excerpt)}</p><p><b>${esc(r.name)}</b> on Google</p></blockquote>`).join('');box.hidden=!list.length;
  const s=(await remote('settings'))?.find(x=>x.key==='google_rating');if(s)box.insertAdjacentHTML('beforebegin',`<p><b>Google rating: ${esc(s.value)}</b></p>`);
}
async function branchInfo(){
  const list=await remote('branches');const st=await remote('settings');
  const h=st?.find(x=>x.key==='business_hours');document.querySelectorAll('[data-hours]').forEach(e=>e.textContent=h?'Business hours: '+h.value:'');
  list?.forEach(b=>document.querySelectorAll(`[data-branch="${CSS.escape(b.code)}"]`).forEach(c=>{c.querySelector('h3').textContent=b.name;c.querySelector('p').textContent=b.address+(b.phone?' · '+b.phone:'')+(b.hours?' · '+b.hours:'')}));
}
document.querySelectorAll('form.enq').forEach(f=>f.onsubmit=e=>{
  e.preventDefault();const d=Object.fromEntries(new FormData(f)),st=f.querySelector('.status'),btn=f.querySelector('[type=submit]');
  if(d.botcheck)return;delete d.botcheck;d.kind=f.dataset.kind;
  const text='Hello Kundan Tyre,\n'+[['Name','name'],['Phone','phone'],['Vehicle','vehicle_make'],['Model','vehicle_model'],['Tyre size','tyre_size'],['Interested in','interest'],['Message','message']].filter(([,k])=>d[k]).map(([l,k])=>l+': '+d[k]).join('\n');
  // Open WhatsApp straight away with the enquiry filled in (inside the click, so browsers allow it)
  const w=window.open(wa(text),'_blank');
  if(w)w.opener=null;else location.href=wa(text);
  st.textContent='Opening WhatsApp with your enquiry. Just press send there.';
  // also record the enquiry quietly if email/database is configured
  const post=(u,h,b)=>fetch(u,{method:'POST',headers:{'Content-Type':'application/json',...h},body:JSON.stringify(b)}).catch(()=>{});
  if(C.web3formsKey)post('https://api.web3forms.com/submit',{Accept:'application/json'},{access_key:C.web3formsKey,subject:'Website enquiry: '+d.interest,...d});
  if(C.supabaseUrl&&C.supabaseAnonKey)post(C.supabaseUrl+'/rest/v1/enquiries',{apikey:C.supabaseAnonKey,Authorization:'Bearer '+C.supabaseAnonKey,Prefer:'return=minimal'},d);
  f.reset();
});

// Scroll reveal and header shadow
let io;function reveal(){
  if(!('IntersectionObserver' in window)){document.querySelectorAll('.rv').forEach(e=>e.classList.add('in'));return}
  io=io||new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12,rootMargin:'0px 0px -6% 0px'});
  document.querySelectorAll('.rv:not(.in)').forEach(e=>{if(!e.dataset.o){e.dataset.o=1;io.observe(e)}});
}
document.querySelectorAll('main section h2,.grid>.card:not(.pc),.pillars>div,.abt .wrap>.grid>*,.faq details,.finder').forEach((e,i)=>{if(!e.classList.contains('rv')){e.classList.add('rv');e.style.setProperty('--d',(i%4)*.08+'s')}});
const hd=document.querySelector('header');addEventListener('scroll',()=>hd.classList.toggle('scrolled',scrollY>20),{passive:true});
hydrate();window.KT_ANIM&&KT_ANIM.mount();products();services();gallery();reviews();branchInfo();reveal();
})();
