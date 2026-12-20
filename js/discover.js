/* Combined tyre discovery: brand logos + tyre search (size, vehicle, brand) in one section.
   Replaces the separate Tyre Finder, Continental and Other Brands sections. Uses the existing data
   (FIT sizes/vehicles from js/fitments.js or Supabase, KT.products) and the existing product popup. */
(()=>{
const roots=[...document.querySelectorAll('[data-discover]')];if(!roots.length||!window.APP)return;
const A=window.APP,esc=A.esc,wa=A.wa,F=window.FIT||{sizes:[],vehicles:[]};
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const uniq=a=>[...new Set(a)].sort((x,y)=>String(x).localeCompare(String(y),undefined,{numeric:true}));
const fmt=z=>String(z).replace(/R(\d)/,' R$1');
const norm=s=>{const m=String(s).toUpperCase().replace(/\s+/g,'').match(/^(\d{3})\D?(\d{2})(?:Z?R|\D)?(\d{2})$/);return m?`${m[1]}/${m[2]}R${m[3]}`:null};
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
const BR=[['Continental','continental','continental.html'],['Bridgestone','bridgestone','bridgestone.html'],['JK Tyre','jk-tyre','jk-tyre.html']];
const OTHER='Other';

roots.forEach(init);

// "Brands we offer": logos only (each opens its brand page); other brands as a small line underneath.
function brandsOnly(root){
  const wrap=$('.wrap',root);
  wrap.insertAdjacentHTML('beforeend',`<h2 class="dsc-title">Brands we offer</h2>
    <div class="logos dsc-logos dsc-brands">${BR.map(([n,s,h])=>`<a class="lg" href="${h}" data-s="${s}" aria-label="${esc(n)} tyres"><span class="wm">${esc(n)}</span></a>`).join('')}</div>
    <p class="dsc-addl">Additional brands available on request. <a href="brands.html">See other brands</a></p>`);
  $$('.lg',wrap).forEach(t=>A.probe('brands/'+t.dataset.s).then(src=>{if(!src)return;const i=new Image();i.src=src;i.alt='';i.loading='lazy';i.decoding='async';t.querySelector('.wm').replaceWith(i);t.classList.add('hasimg')}));
}

async function init(root){
  if(root.dataset.mode==='brands'){brandsOnly(root);return}
  const [S,V,P]=await Promise.all([A.remote('tyre_sizes','rim,size'),A.remote('vehicle_fitments','make,model'),A.productList()]);
  const sizes=S||F.sizes,vehicles=V||F.vehicles,products=P||[];
  const st={brand:''},finder=root.dataset.mode==='finder';
  const prodFor=s=>products.find(p=>p.code===s.pattern)||null;
  const brandOf=s=>(prodFor(s)||{}).brand||'Continental';
  const brandOk=s=>!st.brand?true:st.brand===OTHER?false:brandOf(s)===st.brand;

  const wrap=$('.wrap',root);
  const brandsHtml=finder?'':`
    <h3 class="dsc-h">Brands we offer</h3>
    <div class="logos dsc-logos" role="group" aria-label="Filter tyres by brand">
      ${BR.map(([n,s])=>`<button type="button" class="lg" data-b="${esc(n)}" data-s="${s}" aria-pressed="false" aria-label="${esc(n)}"><span class="wm">${esc(n)}</span></button>`).join('')}
      <button type="button" class="lg more2" data-b="${OTHER}" aria-pressed="false" aria-label="Additional brands"><span class="wm"><b>+</b>Additional brands</span></button>
    </div>`;
  const modesHtml=finder?`<div class="dsc-modes" role="tablist" aria-label="Search by"><button type="button" role="tab" data-m="size" aria-selected="true"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.5"/><path d="M12 3v5.500M12 16v5M3 12h5.500M16 12h5"/></svg><span><b>By tyre size</b><small>The size printed on your tyre</small></span></button><button type="button" role="tab" data-m="veh" aria-selected="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 15l1.800-5.200A2 2 0 0 1 6.700 8.500h10.600a2 2 0 0 1 1.900 1.300L21 15v3h-2.500M3 15v3h2.500M3 15h18"/><circle cx="7.500" cy="18" r="1.800"/><circle cx="16.500" cy="18" r="1.800"/></svg><span><b>By vehicle</b><small>Make, model and variant</small></span></button></div>`:'';
  wrap.insertAdjacentHTML('beforeend',`
    ${brandsHtml}
    <p class="dsc-bl" hidden></p>${modesHtml}
    <form class="dsc-form${finder?' fm':''}" novalidate aria-label="Tyre search">
      <div class="dsc-grid">
        <label class="f-brand" ${finder?'hidden':''}>Brand<select name="brand"><option value="">All brands</option>${BR.map(([n])=>`<option>${esc(n)}</option>`).join('')}<option value="${OTHER}">Additional brands</option></select></label>
        <label class="f-size" data-g="size">Tyre size<input name="size" list="dsc-sizes" placeholder="e.g. 205/65R16" autocomplete="off" spellcheck="false" aria-describedby="dsc-sz-hint"></label>
        <span class="or" aria-hidden="true" ${finder?'hidden':''}>or</span>
        <label data-g="veh">Vehicle make<select name="make"></select></label>
        <label data-g="veh">Model<select name="model"></select></label>
        <label data-g="veh">Variant<select name="variant"></select></label>
      </div>
      <datalist id="dsc-sizes"></datalist>
      <div class="dsc-act"><button class="btn" type="submit">Search tyres</button><button class="btn ghost" type="button" data-clear>Clear</button><span class="note" id="dsc-sz-hint">Check the placard on the driver's door frame, or the size printed on your tyre. Results are a guide, not a live stock list.</span></div>
    </form>
    <div class="dsc-res" aria-live="polite" tabindex="-1"></div>
    <p class="dsc-help">Not sure what size you need? <a class="more" href="tyre-guide.html#markings">Learn to read your tyre</a> in the Tyre Guide.</p>`);

  const form=$('.dsc-form',root),res=$('.dsc-res',root),tiles=$$('.dsc-logos .lg',root),bl=$('.dsc-bl',root);
  const mk=form.make,md=form.model,va=form.variant,sz=form.size,bsel=form.brand;
  $('#dsc-sizes',root).innerHTML=uniq(sizes.map(s=>s.size)).map(s=>`<option value="${esc(s)}">`).join('');
  const opts=(el,list,first)=>{el.innerHTML=`<option value="">${first}</option>`+list.map(v=>`<option>${esc(v)}</option>`).join('');el.disabled=!list.length};
  opts(mk,uniq(vehicles.map(v=>v.make)),'Select make');opts(md,[],'Select model');opts(va,[],'Any variant');
  const chosen=()=>vehicles.filter(v=>v.make===mk.value&&v.model===md.value);

  // genuine logos: drop files into images/brands/ (continental, jk-tyre, bridgestone; .svg or .png). Name shows until then.
  tiles.forEach(t=>{if(t.dataset.s)A.probe('brands/'+t.dataset.s).then(src=>{if(!src)return;const i=new Image();i.src=src;i.alt='';i.loading='lazy';i.decoding='async';t.querySelector('.wm').replaceWith(i);t.classList.add('hasimg')})});

  const msgLink=(t,label='Ask on WhatsApp')=>`<a class="btn" target="_blank" rel="noopener" href="${esc(wa('Hello Kundan Tyre, '+t))}">${label}</a>`;
  const brandTxt=()=>st.brand&&st.brand!==OTHER?st.brand+' ':'';

  function card(s,vehicle){
    const p=prodFor(s),name=p?p.name:s.pattern,brand=brandOf(s);
    const m=`I am looking for ${brand} tyres${vehicle?' for my '+vehicle:''}. My tyre size is ${s.size}. Pattern: ${name} (${s.load}). Please share availability and details.`;
    return `<article class="card dcard rv">${A.ph('products/'+(p?p.slug:String(s.pattern).toLowerCase()),brand+' '+name,p&&p.image_url,'contain')}<span class="tag">${esc(fmt(s.size))}</span><h3>${esc(brand)} ${esc(name)}</h3>
    <dl><dt>Load / speed</dt><dd>${esc(s.load)}</dd><dt>Rim</dt><dd>${esc(s.rim)} inch</dd>${p?`<dt>Type</dt><dd>${esc(p.category)}</dd>`:''}</dl>${p?`<p>${esc(p.description)}</p>`:''}
    <p class="row">${msgLink(m,'Enquire on WhatsApp')}</p></article>`}
  const empty=(what,vehicle)=>`<div class="dsc-empty"><h3>No matching tyre listed</h3><p>${st.brand===OTHER?'We supply other leading brands on request.':`We do not have ${esc(what)} listed ${st.brand?'for '+esc(st.brand):'online'} yet.`} That does not always mean we cannot help: send us your ${vehicle?'vehicle and ':''}tyre size and we will check what we can offer.</p><p class="row">${msgLink(`I am looking for ${brandTxt()}tyres${vehicle?' for my '+vehicle:''}${what?'. Size or vehicle: '+what:''}. Please advise on availability.`)}<a class="btn ghost" href="brands.html">Other brands</a></p></div>`;
  function sizeBlock(size,vehicle){
    const list=sizes.filter(s=>s.size===size&&brandOk(s));
    if(!list.length)return `<p class="sizehead">${esc(fmt(size))}</p>`+empty(fmt(size),vehicle);
    return `<p class="sizehead">${esc(fmt(size))}</p><p class="dsc-meta">${esc(list[0].rim)} inch rim · ${list.length} option${list.length>1?'s':''}</p>
    <dl class="dsc-fit"><dt>Original fitment</dt><dd>${esc(list[0].oe)}</dd><dt>Replacement / upsize</dt><dd>${esc(list[0].upsize)}</dd></dl><div class="grid three dsc-cards">${list.map(s=>card(s,vehicle)).join('')}</div>`}
  const moreBrands=()=>st.brand?'':`<p class="dsc-more">Looking for Bridgestone, JK Tyre or another brand in this size? ${msgLink('I would like to check Bridgestone, JK Tyre or other brands for my tyre size. Please advise.','Ask us')}</p>`;

  function setRes(h,scroll){
    res.classList.remove('in');res.innerHTML=h;A.hydrate(res);A.reveal();void res.offsetWidth;res.classList.add('in');
    if(scroll){const r=res.getBoundingClientRect();if(r.top<70||r.top>innerHeight*.7)res.scrollIntoView({behavior:reduce?'auto':'smooth',block:'start'})}}
  function browse(scroll){
    if(finder){setRes(`<p class="dsc-hint">${mode==='size'?'Enter your tyre size above to see matching tyres.':'Choose your vehicle above to see the tyre sizes and options that fit.'}</p>`,false);return}
    const title=st.brand===OTHER?'Additional brands':st.brand?st.brand+' range':'Our range';
    if(st.brand===OTHER){setRes(`<div class="dsc-empty"><h3>${title}</h3><p>We supply other leading brands as well. Tell us your vehicle or tyre size and we will check what we have.</p><p class="row">${msgLink('I would like to know about other tyre brands. Please advise.','Ask on WhatsApp')}<a class="btn ghost" href="brands.html">See other brands</a></p></div>`,scroll);return}
    setRes(`<div class="dsc-browse"><h3>${esc(title)}</h3><p class="lead">Tap a tyre to see its sizes, compatible vehicles and tread.</p><div class="grid three" data-prod></div></div>`,false);
    const box=$('[data-prod]',res);A.renderProducts(box,st.brand||null,products);
    if(st.brand&&!products.some(p=>p.brand===st.brand))box.insertAdjacentHTML('afterend',`<p class="row">${msgLink(`I am looking for ${st.brand} tyres. My vehicle and size: `)}</p>`);
    if(scroll)res.scrollIntoView({behavior:reduce?'auto':'smooth',block:'start'})}
  function bySize(scroll){
    const z=norm(sz.value);
    if(!z){setRes('<div class="dsc-empty"><h3>That does not look like a tyre size</h3><p>Type it like <b>205/65R16</b>: width, aspect ratio and rim diameter.</p></div>',scroll);return}
    setRes(sizeBlock(z)+moreBrands(),scroll)}
  function byVehicle(scroll){
    const all=chosen().filter(v=>!va.value||v.variant===va.value);if(!all.length){browse(false);return}
    const veh=[mk.value,md.value,va.value.replace('As listed','')].filter(Boolean).join(' ');
    const group=(type,title,hint)=>{const l=all.filter(v=>v.type===type);if(!l.length)return'';
      return `<h3 class="dsc-g">${title}</h3><p class="lead">${hint}</p>`+uniq(l.map(v=>v.size)).map(z=>`<p class="dsc-var"><b>Variant:</b> ${esc(uniq(l.filter(v=>v.size===z).map(v=>v.variant)).join(', '))}</p>`+sizeBlock(z,veh)).join('')};
    setRes(`<p class="note dsc-for">${esc(veh)}. Please confirm the size on your tyre or door placard.</p>`+group('OE','Original fitment','Sizes listed as fitted from the factory.')+group('Upsize','Replacement or upsize options','Not original fitment. Ask us to check clearance, load rating and speedometer effect first.')+moreBrands(),scroll)}
  let mode='size';
  function setMode(m,go=true){mode=m;$$('.dsc-modes [role=tab]',root).forEach(b=>b.setAttribute('aria-selected',b.dataset.m===m));
    $$('[data-g]',form).forEach(e=>e.hidden=finder&&e.dataset.g!==m);
    if(go){if(m==='size'){mk.value='';opts(md,[],'Select model');opts(va,[],'Any variant')}else sz.value='';browse(false)}}
  function run(scroll){
    if(finder&&mode==='veh'){return md.value?byVehicle(scroll):browse(scroll)}
    if(sz.value.trim())return bySize(scroll);
    if(md.value)return byVehicle(scroll);
    browse(scroll)}

  function setBrand(b,go=true){
    st.brand=b;bsel.value=b;
    tiles.forEach(t=>t.setAttribute('aria-pressed',t.dataset.b===b));
    const br=BR.find(x=>x[0]===b);bl.hidden=!br;if(br)bl.innerHTML=`<a class="more" href="${br[2]}">See all ${esc(br[0])} tyres &rarr;</a>`;
    if(go)run(false)}
  tiles.forEach(t=>t.onclick=()=>setBrand(st.brand===t.dataset.b?'':t.dataset.b));
  bsel.onchange=()=>setBrand(bsel.value);

  mk.onchange=()=>{sz.value='';opts(md,uniq(vehicles.filter(v=>v.make===mk.value).map(v=>v.model)),'Select model');opts(va,[],'Any variant');run(false)};
  md.onchange=()=>{sz.value='';opts(va,uniq(chosen().map(v=>v.variant)),'Any variant');run(false)};
  va.onchange=()=>run(false);
  let t;sz.oninput=()=>{clearTimeout(t);if(sz.value.trim()){mk.value='';opts(md,[],'Select model');opts(va,[],'Any variant')}
    t=setTimeout(()=>{if(!sz.value.trim())run(false);else if(norm(sz.value))run(false)},320)};
  form.onsubmit=e=>{e.preventDefault();clearTimeout(t);run(true)};
  $('[data-clear]',root).onclick=()=>{form.reset();opts(md,[],'Select model');opts(va,[],'Any variant');setBrand('',false);browse(false)};
  $$('.dsc-modes [role=tab]',root).forEach(b=>b.onclick=()=>setMode(b.dataset.m));
  if(finder)setMode('size',false);

  // apply a search from elsewhere (hero finder, deep links)
  function apply(q,scroll){
    if(q.brand&&(BR.some(b=>b[0]===q.brand)||q.brand===OTHER))setBrand(q.brand,false);
    if(q.size){if(finder)setMode('size',false);sz.value=q.size;run(scroll);return}
    if(q.make){if(finder)setMode('veh',false);mk.value=q.make;if(mk.value){opts(md,uniq(vehicles.filter(v=>v.make===mk.value).map(v=>v.model)),'Select model');
      if(q.model){md.value=q.model;if(md.value){opts(va,uniq(chosen().map(v=>v.variant)),'Any variant');if(q.variant)va.value=q.variant}}}}
    run(scroll)}
  document.addEventListener('kt-search',e=>{apply(e.detail||{},true)});
  const q=Object.fromEntries(new URLSearchParams(location.search));
  if(q.size||q.make||q.brand){apply(q,false);if(q.size||q.make)setTimeout(()=>res.scrollIntoView({block:'start'}),60)}else browse(false);
  window.KTDiscover={apply};
}
})();
