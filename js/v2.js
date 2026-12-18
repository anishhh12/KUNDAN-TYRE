(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const A=window.APP||{},K=window.KT,F=window.FIT||{sizes:[],vehicles:[]};
const esc=A.esc||(s=>String(s??''));
const uniq=a=>[...new Set(a)].sort((x,y)=>String(x).localeCompare(String(y),undefined,{numeric:true}));

/* ---------- theme toggle (light / dark), remembered ---------- */
const root=document.documentElement;
const setTheme=t=>{root.dataset.theme=t;try{localStorage.setItem('kt-theme',t)}catch{}
  const m=$('meta[name=theme-color]');if(m)m.content=t==='dark'?'#1d2127':'#23272e';
  const b=$('.tt');if(b){b.setAttribute('aria-pressed',t==='dark');b.setAttribute('aria-label',t==='dark'?'Switch to light mode':'Switch to dark mode')}};
(()=>{const bar=$('header .bar'),burger=$('.burger');if(!bar)return;
  const b=document.createElement('button');b.className='tt';b.type='button';b.title='Light / dark mode';
  b.innerHTML='<svg class="moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg><svg class="sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
  b.onclick=()=>setTheme(root.dataset.theme==='dark'?'light':'dark');
  burger?bar.insertBefore(b,burger):bar.append(b);setTheme(root.dataset.theme==='dark'?'dark':'light')})();

/* ---------- back to top ---------- */
(()=>{const b=document.createElement('button');b.className='totop';b.type='button';b.setAttribute('aria-label','Back to top');b.innerHTML='&uarr;';
  b.onclick=()=>scrollTo({top:0,behavior:'smooth'});document.body.append(b);
  addEventListener('scroll',()=>b.classList.toggle('on',scrollY>700),{passive:true})})();

/* ---------- generic tabs: [data-tabs] > [role=tab][aria-controls] + .tp ---------- */
function tabs(box,onShow){
  const bs=$$('[role=tab]',box);
  const go=b=>{bs.forEach(x=>{const on=x===b;x.setAttribute('aria-selected',on);const p=document.getElementById(x.getAttribute('aria-controls'));if(p)p.hidden=!on});
    const p=document.getElementById(b.getAttribute('aria-controls'));if(p){A.hydrate&&A.hydrate(p);onShow&&onShow(b,p)}};
  bs.forEach((b,i)=>{b.onclick=()=>go(b);b.onkeydown=e=>{const j={ArrowRight:1,ArrowLeft:-1}[e.key];if(j){const n=bs[(i+j+bs.length)%bs.length];n.focus();go(n)}}});
  return go;
}
$$('[data-tabs]').forEach(b=>tabs(b,(btn,p)=>{$$('iframe[data-src]',p).forEach(f=>{f.src=f.dataset.src;f.removeAttribute('data-src')})}));

/* ---------- brand logo showcase ---------- */
$$('[data-logos]').forEach(box=>{
  const L=[['Continental','continental','continental.html'],['JK Tyre','jk-tyre','jk-tyre.html'],['Bridgestone','bridgestone','bridgestone.html']];
  const only=box.dataset.logos==='other';box.innerHTML=L.filter(l=>!only||l[1]!=='continental').map(([n,s,h])=>`<a class="lg" href="${h}" aria-label="${n}" data-s="${s}"><span class="wm">${n}</span></a>`).join('')+'<a class="lg more2" href="brands.html" aria-label="And more brands"><span class="wm"><b>+</b>And more</span></a>';
  if(A.probe)$$('.lg[data-s]',box).forEach(a=>A.probe('brands/'+a.dataset.s).then(src=>{if(src)a.innerHTML=`<img src="${src}" alt="${esc(a.getAttribute('aria-label'))} logo" loading="lazy">`}));
});

/* ---------- hero rim: gentle mouse parallax ---------- */
(()=>{const r=$('.rimwrap'),h=$('.hero2');if(!r||!h||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  h.addEventListener('pointermove',e=>{const b=h.getBoundingClientRect(),x=(e.clientX-b.left)/b.width-.5,y=(e.clientY-b.top)/b.height-.5;r.style.transform=`translate(${x*-34}px,${y*-26}px) scale(1.03)`});
  h.addEventListener('pointerleave',()=>r.style.transform='')})();

/* ---------- homepage quick tyre finder ---------- */
$$('[data-hf]').forEach(root=>{
  const V=F.vehicles,S=F.sizes,mk=$('[name=make]',root),md=$('[name=model]',root),va=$('[name=variant]',root),out=$('.hfres',root);
  const opts=(el,list,first)=>{el.innerHTML=`<option value="">${first}</option>`+list.map(v=>`<option>${esc(v)}</option>`).join('');el.disabled=!list.length};
  opts(mk,uniq(V.map(v=>v.make)),'Select make');opts(md,[],'Select model');opts(va,[],'Any variant');
  const chosen=()=>V.filter(v=>v.make===mk.value&&v.model===md.value);
  const show=()=>{
    const all=chosen().filter(v=>!va.value||v.variant===va.value);if(!all.length){out.innerHTML='';return}
    const rim=z=>String(z).replace(/R(\d)/,' R$1'),sz=t=>uniq(all.filter(v=>v.type===t).map(v=>v.size));
    const chips=(l,t)=>l.length?`<div><small style="color:var(--mut)">${t}</small><div class="szs" style="margin-top:6px">${l.map(z=>{const n=S.filter(s=>s.size===z).length;return `<a class="sz" href="tyre-finder.html?size=${encodeURIComponent(z)}">${rim(z)}<small>${n?n+' Continental option'+(n>1?'s':''):'Ask us'}</small></a>`}).join('')}</div></div>`:'';
    out.innerHTML=chips(sz('OE'),'Factory sizes')+chips(sz('Upsize'),'Upsize options')+`<a class="btn" href="tyre-finder.html?make=${encodeURIComponent(mk.value)}&model=${encodeURIComponent(md.value)}${va.value?'&variant='+encodeURIComponent(va.value):''}">See matching Continental tyres</a>`};
  mk.onchange=()=>{opts(md,uniq(V.filter(v=>v.make===mk.value).map(v=>v.model)),'Select model');opts(va,[],'Any variant');out.innerHTML=''};
  md.onchange=()=>{opts(va,uniq(chosen().map(v=>v.variant)),'Any variant');show()};va.onchange=show;
  const dl=$('datalist',root);if(dl)dl.innerHTML=uniq(S.map(s=>s.size)).map(s=>`<option value="${esc(s)}">`).join('');
  // On the homepage the combined tyre search sits right below the hero: hand the search to it instead of leaving the page
  const toDiscover=d=>{if(!$('[data-discover]'))return false;document.dispatchEvent(new CustomEvent('kt-search',{detail:d}));return true};
  out.addEventListener('click',e=>{const a=e.target.closest('a[href^="tyre-finder.html"]');if(!a)return;
    const d=Object.fromEntries(new URL(a.href,location.href).searchParams);if(toDiscover(d))e.preventDefault()});
  const fs=$('.hfs',root);if(fs)fs.onsubmit=e=>{e.preventDefault();const v=$('input',fs).value.trim();if(v&&!toDiscover({size:v}))location.href='tyre-finder.html?size='+encodeURIComponent(v)};
  tabs($('.seg',root),()=>{out.innerHTML=''});
});

$$('[data-year]').forEach(e=>e.textContent=new Date().getFullYear());
$$('[data-years]').forEach(e=>{e.textContent=new Date().getFullYear()-(+e.dataset.years)});

/* ---------- continental: category filters ---------- */
(()=>{const g=$('[data-products="Continental"][data-full]');if(!g)return;
  const build=()=>{if(g.previousElementSibling?.classList.contains('pf')||!$('.pc',g))return false;
    const bar=document.createElement('div');bar.className='pf';bar.setAttribute('role','group');bar.setAttribute('aria-label','Filter Continental tyres');
    const F2=[['All','all'],['Cars','passenger'],['SUVs','suv'],['All-terrain','terrain']];
    bar.innerHTML=F2.map(([l,k],i)=>`<button type="button" data-k="${k}" aria-pressed="${i===0}">${l}</button>`).join('');
    bar.onclick=e=>{const b=e.target.closest('button');if(!b)return;$$('button',bar).forEach(x=>x.setAttribute('aria-pressed',x===b));
      $$('.pc',g).forEach(c=>{const t=($('.tag',c)?.textContent||'').toLowerCase();c.classList.toggle('out',b.dataset.k!=='all'&&!t.includes(b.dataset.k))})};
    g.before(bar);return true};
  if(!build()){const mo=new MutationObserver(()=>{if(build())mo.disconnect()});mo.observe(g,{childList:true})}})();
})();
