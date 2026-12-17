(()=>{
const C=window.CONFIG,$=id=>document.getElementById(id);let token='',cur='dashboard',rows=[];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// field: name, or name:type (n=number, t=long text, img=image upload, b=yes/no)
const T={
 products:['Products','brand name code category slug description:t specifications:t applications:t sizes:t image_url:img tread_url:img published:b'],
 brands:['Brands','name intro:t published:b'],
 tyre_sizes:['Tyre sizes','size rim:n pattern load oe:t upsize:t published:b'],
 vehicle_fitments:['Vehicle fitments','make model variant years size type published:b'],
 services:['Services','title slug description:t image_url:img sort:n published:b'],
 gallery:['Gallery','category description image_url:img sort:n published:b'],
 reviews:['Reviews','name rating:n excerpt:t sort:n published:b'],
 branches:['Branches','code name address:t phone hours map_link published:b'],
 enquiries:['Enquiries','created_at name phone kind vehicle_make vehicle_model tyre_size interest message:t status'],
 settings:['Settings','key value published:b']};
const fields=()=>T[cur][1].split(' ').map(f=>f.split(':'));
const say=m=>$('msg').textContent=m;
async function api(path,opt={}){
  const r=await fetch(C.supabaseUrl+path,{...opt,headers:{apikey:C.supabaseAnonKey,Authorization:'Bearer '+(token||C.supabaseAnonKey),...(opt.headers||{})}});
  const t=await r.text();const d=t?JSON.parse(t):null;if(!r.ok)throw new Error(d?.message||d?.msg||d?.error_description||r.status);return d}
const json=(method,body)=>({method,body:JSON.stringify(body),headers:{'Content-Type':'application/json',Prefer:'return=representation'}});
if(!C.supabaseUrl){say('Supabase is not set up yet. Add the URL and anon key in js/config.js (see README).');$('login').hidden=true}
$('login').onsubmit=async e=>{e.preventDefault();say('Signing in…');
  try{const d=await api('/auth/v1/token?grant_type=password',json('POST',Object.fromEntries(new FormData(e.target))));token=d.access_token;
    if(await api('/rest/v1/rpc/is_admin',json('POST',{}))!==true){token='';throw new Error('This account is not an admin.')}
    $('login').hidden=true;$('app').hidden=false;say('');tabs();open_('dashboard')}catch(x){say(x.message)}};
function tabs(){$('tabs').innerHTML=[['dashboard',['Dashboard']],...Object.entries(T)].map(([k,v])=>`<button class="chip" data-t="${k}" aria-pressed="${k===cur}">${v[0]}</button>`).join('')}
$('tabs').onclick=e=>{const t=e.target.dataset.t;if(t)open_(t)};
async function open_(t){cur=t;tabs();$('edit').hidden=true;$('q').value='';say('Loading…');
  $('add').hidden=$('q').hidden=t==='dashboard'; if(t==='enquiries')$('add').hidden=true;
  try{
    if(t==='dashboard'){const n=await Promise.all(Object.keys(T).map(k=>api(`/rest/v1/${k}?select=id&limit=2000`)));$('list').innerHTML='<table>'+Object.values(T).map((v,i)=>`<tr><th>${v[0]}</th><td>${n[i].length}</td></tr>`).join('')+'</table>';return say('')}
    rows=await api(`/rest/v1/${t}?select=*&order=${t==='enquiries'?'created_at.desc':'id'}&limit=2000`);draw();say('')}catch(x){say(x.message)}}
function draw(){const q=$('q').value.toLowerCase(),cols=fields().filter(([,y])=>y!=='t'||cur==='enquiries').slice(0,7);
  $('list').innerHTML='<table><tr>'+cols.map(c=>`<th>${c[0]}</th>`).join('')+'<th></th></tr>'+rows.filter(r=>JSON.stringify(r).toLowerCase().includes(q)).map(r=>'<tr>'+cols.map(([n,y])=>`<td>${y==='img'?(r[n]?'uploaded':''):esc(r[n])}</td>`).join('')+`<td class="row"><button class="btn" data-e="${r.id}">Edit</button><button class="btn ghost" data-x="${r.id}">Delete</button></td></tr>`).join('')+'</table>'}
$('q').oninput=draw;
function form(r){const f=$('edit');f.hidden=false;f.dataset.id=r.id||'';
  f.innerHTML=fields().filter(([n])=>n!=='created_at').map(([n,y])=>{const v=r[n]??(n==='sort'?0:'');
    if(y==='b')return`<label>${n}<select name="${n}"><option value="true">Yes</option><option value="false"${r[n]===false?' selected':''}>No</option></select></label>`;
    if(y==='t')return`<label class="full">${n}<textarea name="${n}" rows="3">${esc(v)}</textarea></label>`;
    if(y==='img')return`<label>${n} (JPG, PNG or WebP, max 5 MB)<input type="file" data-up="${n}" accept="image/jpeg,image/png,image/webp"><input name="${n}" value="${esc(v)}" placeholder="filled after upload"></label>`;
    return`<label>${n}<input name="${n}" ${y==='n'?'type="number"':''} value="${esc(v)}"></label>`}).join('')+'<button class="btn">Save</button><button type="button" class="btn ghost" data-cancel>Cancel</button>';
  f.scrollIntoView()}
$('add').onclick=()=>form({});
$('list').onclick=async e=>{const{e:ed,x}=e.target.dataset;if(ed)form(rows.find(r=>r.id==ed));
  if(x){if(e.target.textContent!=='Confirm delete'){e.target.textContent='Confirm delete';return}try{await api(`/rest/v1/${cur}?id=eq.${x}`,{method:'DELETE'});open_(cur)}catch(z){say(z.message)}}};
$('edit').onclick=e=>{if('cancel'in e.target.dataset)$('edit').hidden=true};
$('edit').onchange=async e=>{const n=e.target.dataset.up;if(!n)return;const file=e.target.files[0];if(!file)return;
  if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>5e6)return say('Use a JPG, PNG or WebP under 5 MB.');
  const path=Date.now()+'.'+file.type.split('/')[1];say('Uploading…');
  try{await api('/storage/v1/object/site-images/'+path,{method:'POST',body:file,headers:{'Content-Type':file.type}});$('edit').elements[n].value=C.supabaseUrl+'/storage/v1/object/public/site-images/'+path;say('Uploaded. Press Save.')}catch(x){say(x.message)}};
$('edit').onsubmit=async e=>{e.preventDefault();const d=Object.fromEntries(new FormData(e.target)),id=e.target.dataset.id;
  fields().forEach(([n,y])=>{if(y==='n')d[n]=d[n]===''?null:+d[n];if(y==='b')d[n]=d[n]==='true'});
  try{await api(`/rest/v1/${cur}${id?'?id=eq.'+id:''}`,json(id?'PATCH':'POST',d));await open_(cur);say('Saved.')}catch(x){say(x.message)}};
})();
