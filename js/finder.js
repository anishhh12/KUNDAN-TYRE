document.addEventListener('DOMContentLoaded',async()=>{
const {esc,wa,ph,hydrate,remote,safeUrl}=APP,$=id=>document.getElementById(id);
const sizes=await remote('tyre_sizes','rim,size')||FIT.sizes;
const vehicles=await remote('vehicle_fitments','make,model')||FIT.vehicles;
const products=await remote('products','name')||KT.products;
const uniq=a=>[...new Set(a)].sort((x,y)=>x.localeCompare(y,undefined,{numeric:true}));
const opts=(el,list,first)=>{el.innerHTML=(first===null?'':`<option value="">${first}</option>`)+list.map(v=>`<option>${esc(v)}</option>`).join('');el.disabled=!list.length};
opts($('make'),uniq(vehicles.map(v=>v.make)),'Select make');opts($('model'),[],'Select model');opts($('variant'),[],'Any variant');
const yr=new Date().getFullYear();opts($('year'),Array.from({length:25},(_,i)=>String(yr-i)),'Year (optional)');
$('make').onchange=()=>{opts($('model'),uniq(vehicles.filter(v=>v.make===$('make').value).map(v=>v.model)),'Select model');opts($('variant'),[],'Any variant')};
const chosen=()=>vehicles.filter(v=>v.make===$('make').value&&v.model===$('model').value);
$('model').onchange=()=>opts($('variant'),uniq(chosen().map(v=>v.variant)),'Any variant');
$('sizes').innerHTML=uniq(sizes.map(s=>s.size)).map(s=>`<option value="${esc(s)}">`).join('');
const norm=s=>{const m=String(s).toUpperCase().replace(/\s+/g,'').match(/^(\d{3})\D?(\d{2})(?:Z?R|\D)?(\d{2})$/);return m?`${m[1]}/${m[2]}R${m[3]}`:null};
function card(s,vehicle){
  const p=products.find(p=>p.code===s.pattern&&p.brand==='Continental');const name=p?p.name:s.pattern;
  const msg=`Hello Kundan Tyre, I am looking for Continental tyres${vehicle?' for my '+vehicle:''}. My tyre size is ${s.size}. Pattern: ${name} (${s.load}). Please share availability and details.`;
  return `<article class="card">${ph('products/'+(p?p.slug:s.pattern.toLowerCase()),'Continental '+name,p?.image_url,'contain')}<span class="tag">${esc(s.size)}</span><h3>${esc(name)}</h3>
  <dl><dt>Load / speed</dt><dd>${esc(s.load)}</dd><dt>Rim</dt><dd>${esc(s.rim)} inch</dd>${p?`<dt>Type</dt><dd>${esc(p.category)}</dd>`:''}</dl>${p?`<p>${esc(p.description)}</p>`:''}
  <p class="row"><a class="btn" target="_blank" rel="noopener" href="${esc(wa(msg))}">Enquire on WhatsApp</a></p></article>`}
function block(size,vehicle){
  const list=sizes.filter(s=>s.size===size);
  if(!list.length)return `<p class="sizehead">${esc(size)}</p><p>No pattern is listed for this size. <a href="${esc(wa(`Hello Kundan Tyre, I am looking for tyres${vehicle?' for my '+vehicle:''}. My tyre size is ${size}. Please share availability and details.`))}" target="_blank" rel="noopener">Ask us on WhatsApp</a>.</p>`;
  return `<p class="sizehead">${esc(size)}</p><p>${list[0].rim} inch rim · ${list.length} Continental option${list.length>1?'s':''}</p>
  <dl><dt>Original fitment</dt><dd>${esc(list[0].oe)}</dd><dt>Replacement / upsize</dt><dd>${esc(list[0].upsize)}</dd></dl><br><div class="grid three">${list.map(s=>card(s,vehicle)).join('')}</div>`}
const show=h=>{const r=$('results');r.innerHTML=h;hydrate(r);r.scrollIntoView({block:'start'})};
$('fv').onsubmit=e=>{e.preventDefault();
  const all=chosen().filter(v=>!$('variant').value||v.variant===$('variant').value);
  const veh=[$('year').value,$('make').value,$('model').value,$('variant').value.replace('As listed','')].filter(Boolean).join(' ');
  const group=(type,title,hint)=>{const l=all.filter(v=>v.type===type);if(!l.length)return'';
    return `<h2 style="margin-top:40px">${title}</h2><p class="lead">${hint}</p>`+uniq(l.map(v=>v.size)).map(z=>`<p style="margin:24px 0 -30px"><b>Variant:</b> ${esc(uniq(l.filter(v=>v.size===z).map(v=>v.variant)).join(', '))}</p>`+block(z,veh)).join('')};
  show(`<p class="note">${esc(veh)}. Year is not used to filter results, so please confirm the size on your tyre or door placard.</p>`
   +group('OE','Original fitment','Sizes listed as fitted from the factory.')+group('Upsize','Replacement or upsize options','Not original fitment. Ask us to check clearance, load rating and speedometer effect first.'))};
$('fs').onsubmit=e=>{e.preventDefault();const z=norm($('size').value);show(z?block(z):'<p><b>That does not look like a tyre size.</b> Type it like 205/65R16.</p>')};
document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{document.querySelectorAll('[data-tab]').forEach(x=>x.setAttribute('aria-selected',x===b));$('fv').hidden=b.dataset.tab!=='veh';$('fs').hidden=b.dataset.tab!=='size';$('results').innerHTML=''});
});
