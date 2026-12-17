(()=>{
const C=window.CONFIG||{}, K=window.KT;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safeUrl=u=>/^https:\/\//.test(u||'')?u:'';
const wa=m=>'https://wa.me/91'+K.phones[0]+'?text='+encodeURIComponent(m);
const EXT=['jpg','jpeg','png','webp','JPG','JPEG','PNG'];
const isLocal=['localhost','127.0.0.1',''].includes(location.hostname);
// Find images/<path>.<any supported ending>
function probe(path){return new Promise(res=>{let i=0;const next=()=>{if(i>=EXT.length)return res(null);const src=`images/${path}.${EXT[i++]}`,im=new Image();im.onload=()=>res(src);im.onerror=next;im.src=src};next()})}
function setImg(el,src){el.classList.add('has');el.textContent='';const i=new Image();i.src=src;i.alt=el.dataset.alt||'';i.loading='lazy';el.append(i)}
async function fill(el){if(el.dataset.done)return;el.dataset.done=1;const url=safeUrl(el.dataset.url);const src=url||await probe(el.dataset.img);if(src)setImg(el,src);else if(isLocal)el.textContent=el.dataset.img}
const hydrate=(root=document)=>root.querySelectorAll('.ph[data-img]').forEach(fill);
const ph=(path,alt,url,cls='')=>`<div class="ph ${cls}" data-img="${esc(path)}" data-alt="${esc(alt)}" data-url="${esc(url||'')}"></div>`;
async function remote(table,order){
  if(!C.supabaseUrl||!C.supabaseAnonKey)return null;
  try{const r=await fetch(`${C.supabaseUrl}/rest/v1/${table}?select=*&published=is.true${order?'&order='+order:''}&limit=2000`,{headers:{apikey:C.supabaseAnonKey,Authorization:'Bearer '+C.supabaseAnonKey}});
    if(!r.ok)return null;const d=await r.json();return d.length?d:null}catch{return null}
}
window.APP={esc,wa,ph,hydrate,remote,safeUrl};

document.querySelector('.burger').onclick=e=>{const o=document.querySelector('nav').classList.toggle('open');e.currentTarget.setAttribute('aria-expanded',o)};
probe('logo').then(src=>{if(src)document.querySelectorAll('[data-logo]').forEach(a=>a.innerHTML=`<img src="${src}" alt="Kundan Tyre">`)});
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
function openPop(html,hash){const p=popup();p.innerHTML='<button class="x" aria-label="Close">&times;</button>'+html;hydrate(p);
  p.querySelectorAll('.tread .ph[data-tread]').forEach(d=>probe(d.dataset.tread).then(s=>{if(s)setImg(d,s)}));
  if(!p.open)p.showModal();p.scrollTop=0;document.body.classList.add('lock');if(hash)history.replaceState(null,'',hash)}
const li=a=>(a||[]).map(x=>`<li>${esc(x)}</li>`).join('');
function sizeList(p){return p.sizes||(window.FIT&&p.code?[...new Set(FIT.sizes.filter(s=>s.pattern===p.code).map(s=>s.size))].join(', '):'')}
const chipsOf=t=>t?`<div class="chips">${t.split(/,\s*/).map(x=>`<span>${esc(x)}</span>`).join('')}</div>`:'';
function productPop(p,sizes){
  const d=D[p.slug]||{},rims=[...new Set((sizes||'').match(/R(\d\d)/g)||[])].map(x=>+x.slice(1)).sort((x,y)=>x-y);
  const msg=`Hello Kundan Tyre, I am interested in ${p.brand} ${p.name}. Please share availability and details.`;
  openPop(`<div class="hd">${ph('products/'+p.slug,p.brand+' '+p.name,p.image_url)}<div class="tx"><span class="tag">${esc(p.category)}</span><h2>${esc(p.name)}</h2><p class="tagline">${esc(d.tagline||p.description)}</p><p>${esc(p.description)}</p>
   <div class="cta"><a class="btn" target="_blank" rel="noopener" href="${esc(wa(msg))}">Enquire on WhatsApp</a><a class="btn ghost" href="tel:+91${K.phones[0]}">Call us</a></div></div></div>
  <div class="bd"><div><h4>Why choose this tyre</h4><ul>${li(d.why||K.generic.why)}</ul></div>
   <div class="tread">${p.tread_url?ph('products/'+p.slug+'-tread',p.name+' tread pattern',p.tread_url):`<div class="ph" data-tread="products/${esc(p.slug)}-tread" data-alt="${esc(p.name)} tread pattern"></div>`}<div><h4>Tread pattern</h4><p>${esc(d.tread||'Ask us about the tread design and what it means for grip, noise and wear.')}</p></div></div>
   <div class="cols2"><div><h4>Best suited for</h4><ul>${li(d.bestFor||[p.category])}</ul></div>
    <div><h4>At a glance</h4><dl class="specs"><dt>Brand</dt><dd>${esc(p.brand)}</dd><dt>Category</dt><dd>${esc(p.category)}</dd>${rims.length?`<dt>Rim sizes</dt><dd>${rims[0]===rims[rims.length-1]?rims[0]:rims[0]+' to '+rims[rims.length-1]} inch</dd>`:''}${p.specifications?`<dt>Specification</dt><dd>${esc(p.specifications)}</dd>`:''}${p.applications?`<dt>Applications</dt><dd>${esc(p.applications)}</dd>`:''}</dl></div></div>
   ${sizes?`<div><h4>Available sizes</h4>${chipsOf(sizes)}<p class="note">Sizes come from our fitment reference and are not a live stock list. Message us to confirm availability.</p></div>`:''}
  </div>`,'#tyre='+p.slug);
}
async function products(){
  const boxes=document.querySelectorAll('[data-products]');if(!boxes.length)return;
  const list=await remote('products','name')||K.products;
  boxes.forEach(box=>{const brand=box.dataset.products,items=list.filter(p=>p.brand===brand);
    if(!items.length){box.innerHTML=`<p>We have not listed individual ${esc(brand)} products online yet. Send us your size and we will reply with options.</p>`;return}
    box.innerHTML=items.map(p=>{const sizes=sizeList(p);
      return `<article class="card pc rv" tabindex="0" role="button" data-slug="${esc(p.slug)}" aria-label="View details of ${esc(p.name)}">${ph('products/'+p.slug,p.brand+' '+p.name,p.image_url)}<div class="pb"><span class="tag">${esc(p.category)}</span><h3>${esc(p.name)}</h3><p>${esc(p.description)}</p>
      ${sizes?`<p class="sizes"><b>Sizes:</b> ${esc(sizes.split(/,\s*/).slice(0,6).join(', '))}${sizes.split(/,\s*/).length>6?' and more':''}</p>`:''}
      <span class="more">View details &amp; tread <i>&rarr;</i></span>
      <p class="row"><a class="btn" target="_blank" rel="noopener" href="${esc(wa(`Hello Kundan Tyre, I am interested in ${p.brand} ${p.name}. Please share availability and details.`))}">Enquire on WhatsApp</a></p></div></article>`}).join('');
    hydrate(box);
    const open=c=>{const p=items.find(x=>x.slug===c.dataset.slug);if(p)productPop(p,sizeList(p))};
    box.onclick=e=>{if(e.target.closest('a'))return;const c=e.target.closest('.pc');if(c)open(c)};
    box.onkeydown=e=>{if((e.key==='Enter'||e.key===' ')&&e.target.classList.contains('pc')){e.preventDefault();open(e.target)}};
    const m=location.hash.match(/^#tyre=(.+)$/);if(m){const c=box.querySelector(`[data-slug="${CSS.escape(m[1])}"]`);if(c)open(c)}
  });
  reveal();
}
function servicePop(s){
  const d=SD[s.slug]||{};
  openPop(`<div class="hd">${ph('services/'+s.slug,s.title,s.image_url)}<div class="tx"><span class="tag">Workshop service</span><h2>${esc(s.title)}</h2><p class="tagline">${esc(s.description)}</p>${d.intro?`<p>${esc(d.intro)}</p>`:''}
   <div class="cta"><a class="btn" target="_blank" rel="noopener" href="${esc(wa('Hello Kundan Tyre, I want to ask about '+s.title+'.'))}">Enquire on WhatsApp</a><a class="btn ghost" href="tel:+91${K.phones[0]}">Call us</a></div></div></div>
  <div class="bd">${d.signs?`<div class="cols2"><div><h4>When you need it</h4><ul>${li(d.signs)}</ul></div><div><h4>Why it matters</h4><ul>${li(d.benefits)}</ul></div></div>`:''}
  ${d.steps?`<div><h4>How we do it</h4><ul class="steps">${li(d.steps)}</ul></div>`:''}
  <p class="note">Available at both branches: Kanke Road and East Jail Road, Ranchi.</p></div>`,'#service='+s.slug);
}
async function services(){
  const boxes=document.querySelectorAll('[data-services]');if(!boxes.length)return;
  const list=await remote('services','sort')||K.services;
  boxes.forEach(box=>{const n=+box.dataset.services||list.length,items=list.slice(0,n);
    box.innerHTML=items.map(s=>`<article class="card pc sv rv" tabindex="0" role="button" data-slug="${esc(s.slug)}" aria-label="Learn more about ${esc(s.title)}">${ph('services/'+s.slug,s.title,s.image_url)}<div class="pb"><h3>${esc(s.title)}</h3><p>${esc(s.description)}</p><span class="more">Learn more <i>&rarr;</i></span></div></article>`).join('');hydrate(box);
    const open=c=>{const s=list.find(x=>x.slug===c.dataset.slug);if(s)servicePop(s)};
    box.onclick=e=>{const c=e.target.closest('.pc');if(c)open(c)};
    box.onkeydown=e=>{if((e.key==='Enter'||e.key===' ')&&e.target.classList.contains('pc')){e.preventDefault();open(e.target)}};
    const m=location.hash.match(/^#service=(.+)$/);if(m){const c=box.querySelector(`[data-slug="${CSS.escape(m[1])}"]`);if(c)open(c)}
  });
  reveal();
}
// Every picture in images/gallery/. A static site cannot list a folder, so make-gallery.py (run on deploy) writes
// images/gallery/gallery.json. Without it, files named 1.jpg, 2.jpg, 3.jpg ... are still found automatically.
async function localPhotos(){
  try{const r=await fetch('images/gallery/gallery.json',{cache:'no-cache'});
    if(r.ok){const l=await r.json();if(Array.isArray(l)&&l.length)return l.filter(f=>/^[\w .()\-]+\.(jpe?g|png|webp|avif|gif)$/i.test(f)).map(f=>({image_url:'images/gallery/'+encodeURI(f),description:'Kundan Tyre, Ranchi'}))}}catch{}
  const a=[];let miss=0;for(let n=1;n<=200&&miss<3;n++){const s=await probe('gallery/'+n);if(s){a.push({image_url:s,description:'Kundan Tyre, Ranchi'});miss=0}else miss++}
  return a;
}
async function gallery(){
  const main=document.getElementById('gallery'),prev=document.querySelector('[data-preview]');if(!main&&!prev)return;
  const up=await remote('gallery','sort');const photos=[...(up||[]).filter(p=>safeUrl(p.image_url)),...await localPhotos()];
  if(prev){const n=+prev.dataset.preview;prev.innerHTML=photos.length?photos.slice(0,n).map(p=>`<div class="ph has rv"><img loading="lazy" src="${esc(p.image_url)}" alt="${esc(p.description)}"></div>`).join(''):[1,2,3,4].map(x=>ph('gallery/'+x,'Workshop photo')).join('');hydrate(prev);reveal()}
  if(!main)return;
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
document.querySelectorAll('form.enq').forEach(f=>f.onsubmit=async e=>{
  e.preventDefault();const d=Object.fromEntries(new FormData(f)),st=f.querySelector('.status'),btn=f.querySelector('[type=submit]');
  if(d.botcheck)return;delete d.botcheck;d.kind=f.dataset.kind;
  const text='Hello Kundan Tyre,\n'+[['Name','name'],['Phone','phone'],['Vehicle','vehicle_make'],['Model','vehicle_model'],['Tyre size','tyre_size'],['Interested in','interest'],['Message','message']].filter(([,k])=>d[k]).map(([l,k])=>l+': '+d[k]).join('\n');
  btn.disabled=true;st.textContent='Sending…';let sent=false;
  const post=(u,h,b)=>fetch(u,{method:'POST',headers:{'Content-Type':'application/json',...h},body:JSON.stringify(b)}).then(r=>r.ok).catch(()=>false);
  const jobs=[];
  if(C.web3formsKey)jobs.push(post('https://api.web3forms.com/submit',{Accept:'application/json'},{access_key:C.web3formsKey,subject:'Website enquiry: '+d.interest,...d}));
  if(C.supabaseUrl&&C.supabaseAnonKey)jobs.push(post(C.supabaseUrl+'/rest/v1/enquiries',{apikey:C.supabaseAnonKey,Authorization:'Bearer '+C.supabaseAnonKey,Prefer:'return=minimal'},d));
  if(jobs.length)sent=(await Promise.all(jobs)).some(Boolean);
  btn.disabled=false;
  if(sent){st.textContent='Thank you. Your enquiry has been sent and we will contact you.';f.reset()}
  else st.innerHTML=`One more step: <a href="${esc(wa(text))}" target="_blank" rel="noopener"><b>send this enquiry on WhatsApp</b></a>. It has not been sent yet.`;
});

// Scroll reveal and header shadow
let io;function reveal(){
  if(!('IntersectionObserver' in window)){document.querySelectorAll('.rv').forEach(e=>e.classList.add('in'));return}
  io=io||new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12,rootMargin:'0px 0px -6% 0px'});
  document.querySelectorAll('.rv:not(.in)').forEach(e=>{if(!e.dataset.o){e.dataset.o=1;io.observe(e)}});
}
document.querySelectorAll('main section h2,.grid>.card:not(.pc),.pillars>div,.abt .wrap>.grid>*,.faq details,.finder').forEach((e,i)=>{if(!e.classList.contains('rv')){e.classList.add('rv');e.style.setProperty('--d',(i%4)*.08+'s')}});
const hd=document.querySelector('header');addEventListener('scroll',()=>hd.classList.toggle('scrolled',scrollY>20),{passive:true});
hydrate();products();services();gallery();reviews();branchInfo();reveal();
})();
