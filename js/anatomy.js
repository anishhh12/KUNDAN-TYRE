/* Tyre anatomy: interactive 3D-style cutaway.
   A small software renderer (canvas 2D, painter's algorithm) draws a tyre as a surface of revolution with a wedge cut out,
   so the real layers (tread, belts, body ply, inner liner, bead wire, sidewall) are visible in cross-section.
   Select a part on the tyre or in the list: the camera flies to a view that shows where it sits and the part lights up.
   Drag (mouse or touch) to rotate. Respects prefers-reduced-motion. No external libraries. */
(()=>{
const root=document.getElementById('anat');if(!root)return;
const reduce=matchMedia('(prefers-reduced-motion:reduce)');
const P=[
 {id:'tread',n:'Tread',t:'The part that touches the road. Its grooves and blocks channel water away and bite into the surface. Tread depth is the main sign of how much life is left.',w:'Look for: wear bars level with the tread (1.6 mm), uneven wear across the width, stones or cuts in the grooves.'},
 {id:'shoulder',n:'Shoulder',t:'The edge where the tread meets the sidewall. It carries the load when you corner, so it shows wear first if pressure or alignment is wrong.',w:'Look for: wear on one shoulder only (alignment), or both (low pressure).'},
 {id:'sidewall',n:'Sidewall',t:'The flexible side of the tyre. It absorbs bumps and carries all the markings: size, load index, speed rating and date. Cuts or bulges here mean replacement.',w:'Look for: bulges, cuts, cracks and kerb scuffs that expose cord.'},
 {id:'bead',n:'Bead',t:'Steel wire wrapped in rubber that locks the tyre onto the rim and seals the air in. Careful fitting protects the bead.',w:'Why fitting matters: a damaged bead cannot seal, so it is checked at every fitting.'},
 {id:'belts',n:'Belts',t:'Layers of steel cord under the tread. They keep the footprint flat and stable, resist punctures and help the tyre keep its shape at speed.',w:'Look for: a bulge or ripple in the tread, or steel showing through. Both mean replacement.'},
 {id:'liner',n:'Inner liner',t:'A thin, airtight rubber layer on the inside that does the job of an inner tube in tubeless tyres. It is why a tubeless tyre holds pressure.',w:'Why it matters: driving flat can damage it from the inside, so we inspect inside every repaired tyre.'}
];
const CI={bead:0,sidewall:1,shoulder:2,tread:3,belts:4,liner:5,rim:6};
const PI=Math.PI,rad=a=>a*PI/180;
/* ---------- geometry ---------- */
const ANG=80,W0=20,W1=110;                       // angular segments around, and the removed wedge (degrees)
const KEPT=(360-(W1-W0))/360,NSEG=Math.round(ANG*KEPT);
const TH=i=>rad(W1+i*(360-(W1-W0))/NSEG);        // angle of vertex column i
const ctrlL=[[-.172,.652],[-.226,.668],[-.285,.728],[-.318,.806],[-.329,.878],[-.316,.944],[-.282,.986],[-.226,1.003],[-.14,1.011],[0,1.013]];
const ctrl=[...ctrlL,...ctrlL.slice(0,-1).reverse().map(([z,r])=>[-z,r])];
function spline(pts,n){const o=[],m=pts.length;for(let i=0;i<m-1;i++){const a=pts[Math.max(0,i-1)],b=pts[i],c=pts[i+1],d=pts[Math.min(m-1,i+2)];
  for(let s=0;s<n;s++){const t=s/n,t2=t*t,t3=t2*t,f=k=>.5*(2*b[k]+(-a[k]+c[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t2+(-a[k]+3*b[k]-3*c[k]+d[k])*t3);o.push([f(0),f(1)])}}o.push(pts[m-1]);return o}
const dense=spline(ctrl,22);
// resample: more points across the crown so the grooves are clean
const MP=92;let prof=[];{const cw=[0];for(let i=1;i<dense.length;i++){const dz=dense[i][0]-dense[i-1][0],dr=dense[i][1]-dense[i-1][1];cw.push(cw[i-1]+Math.hypot(dz,dr)*(1+2.6*(Math.abs(dense[i][0])<.235)))}
  const tot=cw[cw.length-1];let k=0;for(let j=0;j<MP;j++){const target=tot*j/(MP-1);while(k<dense.length-2&&cw[k+1]<target)k++;const f=(target-cw[k])/((cw[k+1]-cw[k])||1);prof.push([dense[k][0]+(dense[k+1][0]-dense[k][0])*f,dense[k][1]+(dense[k+1][1]-dense[k][1])*f])}}
const sm=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
const prow=prof.map((p,j)=>{const a=prof[Math.max(0,j-1)],b=prof[Math.min(MP-1,j+1)];let tz=b[0]-a[0],tr=b[1]-a[1];const L=Math.hypot(tz,tr)||1;tz/=L;tr/=L;
  const nz=-tr,nr=tz;                                   // outward normal in (z,rho)
  const z=p[0],r=p[1],az=Math.abs(z),w=1-sm(.15,.27,az),wb=1-sm(.66,.74,r);
  const comp=r<.715?CI.bead:az<=.205?CI.tread:(r>=.945&&az>.205)?CI.shoulder:CI.sidewall;
  // circumferential grooves in the crown
  const gz=[-.150,-.052,.052,.150];let g=0;gz.forEach(c=>{g=Math.max(g,Math.exp(-Math.pow((z-c)/.0135,2)))});
  return{z,r,nz,nr,w,wb,comp,g}});
function bounds(q,drop){ // layer boundaries (offsets from the carcass centre line, outward positive)
  const w=q.w,top0=.034+.040*w+.050*q.wb;
  const b=[-.030,-.012,.002];b.push(b[2]+.004);b.push(b[3]+.012*w);b.push(b[4]+.003*w);b.push(b[5]+.012*w);
  const hi=Math.max(b[6]+.004,top0-q.g*.034*q.w-drop*.026*q.w);b.push(hi);return b}
const B={tread:[74,78,88],sidew:[60,63,72],shoulder:[67,70,80],bead:[64,67,76],cutRub:[78,82,94],liner:[78,126,196],ply:[216,202,164],steelA:[196,203,214],steelB:[148,156,170],skim:[34,36,41],wire:[182,188,200],rim:[190,196,206],rimDk:[96,103,114],groove:[26,28,32],inner:[52,54,62],hub:[255,165,0]};
const BK=Object.keys(B),BI=Object.fromEntries(BK.map((k,i)=>[k,i]));
const F={v:[],n:[],bk:[],comp:[],bias:[],stroke:[]};
function quad(a,b,c,d,n,bk,comp,bias=0,stroke=0){F.v.push(...a,...b,...c,...d);F.n.push(...n);F.bk.push(BI[bk]);F.comp.push(comp);F.bias.push(bias);F.stroke.push(stroke)}
const V=(r,th,z)=>[r*Math.cos(th),r*Math.sin(th),z];
function build(){
  const off=(j,o)=>{const q=prow[j];return[q.z+q.nz*o,q.r+q.nr*o]};          // [z,rho] at offset o from centre line
  // outer + inner surfaces
  for(let i=0;i<NSEG;i++){const t0=TH(i),t1=TH(i+1),tm=(t0+t1)/2,groove=(i%4===0);
    for(let j=0;j<MP-1;j++){const q0=prow[j],q1=prow[j+1],b0=bounds(q0,groove?1:0),b1=bounds(q1,groove?1:0);
      const hi0=off(j,b0[7]),hi1=off(j+1,b1[7]),hi0b=off(j,bounds(q0,(i+1)%4===0?1:0)[7]),hi1b=off(j+1,bounds(q1,(i+1)%4===0?1:0)[7]);
      const nr=(q0.nr+q1.nr)/2,nz=(q0.nz+q1.nz)/2,N=[nr*Math.cos(tm),nr*Math.sin(tm),nz];
      const comp=q0.comp;const bk=comp===CI.tread?'tread':comp===CI.shoulder?'shoulder':comp===CI.bead?'bead':'sidew';
      const dark=(q0.g>.35&&q0.w>.5)||groove&&q0.w>.5;
      quad(V(hi0[1],t0,hi0[0]),V(hi1[1],t0,hi1[0]),V(hi1b[1],t1,hi1b[0]),V(hi0b[1],t1,hi0b[0]),N,dark?'groove':bk,comp,0,1);
      if(j%2===0&&j+2<MP){const j2=j+2,p2=prow[j2],a=off(j,b0[0]),b=off(j2,bounds(p2,0)[0]);
        const ni=[-nr*Math.cos(tm),-nr*Math.sin(tm),-nz];
        quad(V(a[1],t0,a[0]),V(b[1],t0,b[0]),V(b[1],t1,b[0]),V(a[1],t1,a[0]),ni,'liner',CI.liner,0,1)}}}
  // cut faces: layers as strips along the profile
  [[0,[Math.sin(rad(W1)),-Math.cos(rad(W1)),0],TH(0)],[1,[-Math.sin(rad(W0)),Math.cos(rad(W0)),0],TH(NSEG)]].forEach(([e,N,t])=>{
    for(let j=0;j<MP-1;j++){const q0=prow[j],q1=prow[j+1],b0=bounds(q0,0),b1=bounds(q1,0);
      const L=[['liner',CI.liner,0,1],['ply',CI.sidewall,1,2],['skim',q0.comp,2,3],['steel',CI.belts,3,4],['cutRub',CI.belts,4,5],['steel2',CI.belts,5,6],['top',q0.comp,6,7]];
      L.forEach(([k,comp,l0,l1],li)=>{if(b0[l1]-b0[l0]<1e-4&&b1[l1]-b1[l0]<1e-4)return;
        const a=off(j,b0[l0]),b=off(j,b0[l1]),c=off(j+1,b1[l1]),d=off(j+1,b1[l0]);
        let bk=k==='ply'?'ply':k==='liner'?'liner':k==='steel'||k==='steel2'?(j%2?'steelA':'steelB'):k==='skim'?'cutRub':k==='top'?'cutRub':'skim';
        if(k==='cutRub')bk='skim';
        quad(V(a[1],t,a[0]),V(b[1],t,b[0]),V(c[1],t,c[0]),V(d[1],t,d[0]),N,bk,comp,-.03,2)})}
    // bead wire: octagon on the cut face, and the matching steel ring seen at the toe
    [-1,1].forEach(sd=>{const jb=sd<0?4:MP-5,q=prow[jb],c=off(jb,.010),ctr=[c[0]+(sd<0?.028:-.028),c[1]+.012],R=.027;
      for(let k=0;k<8;k++){const a0=k*PI/4,a1=(k+1)*PI/4;
        quad(V(ctr[1],t,ctr[0]),V(ctr[1]+R*Math.sin(a0),t,ctr[0]+R*Math.cos(a0)),V(ctr[1]+R*Math.sin(a1),t,ctr[0]+R*Math.cos(a1)),V(ctr[1]+R*Math.sin(a1),t,ctr[0]+R*Math.cos(a1)),N,'wire',CI.bead,-.05,2)}})});
  // rim (decorative, not selectable)
  const rp=[[-.215,.704],[-.208,.672],[-.165,.648],[-.1,.638],[.1,.638],[.165,.648],[.208,.672],[.215,.704]];
  for(let i=0;i<72;i++){const t0=i*2*PI/72,t1=(i+1)*2*PI/72,tm=(t0+t1)/2;
    for(let j=0;j<rp.length-1;j++){const a=rp[j],b=rp[j+1];let tz=b[0]-a[0],tr=b[1]-a[1];const L=Math.hypot(tz,tr);const nr=tz/L,nz=-tr/L;
      quad(V(a[1],t0,a[0]),V(b[1],t0,b[0]),V(b[1],t1,b[0]),V(a[1],t1,a[0]),[nr*Math.cos(tm),nr*Math.sin(tm),nz],j%2?'rimDk':'rim',CI.rim,.02,1)}}
  for(let s=0;s<5;s++){const c=s*2*PI/5,hw=.062,hn=.034,z=-.115;const dir=(r,o)=>[r*Math.cos(c)-o*Math.sin(c),r*Math.sin(c)+o*Math.cos(c),z];
    quad(dir(.10,-hn),dir(.62,-hw),dir(.62,hw),dir(.10,hn),[0,0,-1],'rim',CI.rim,.02,1);
    quad(dir(.62,-hw),dir(.64,-hw*.9),dir(.64,hw*.9),dir(.62,hw),[0,0,-1],'rimDk',CI.rim,.02,1)}
  for(let i=0;i<18;i++){const t0=i*2*PI/18,t1=(i+1)*2*PI/18;quad(V(0,0,-.135),V(.10,t0,-.115),V(.10,t1,-.115),V(.10,t1,-.115),[0,0,-1],i%2?'rimDk':'rim',CI.rim,.02,1)}
  quad(V(.03,0,-.14),V(.045,0,-.138),V(.045,PI,-.138),V(.03,PI,-.14),[0,0,-1],'hub',CI.rim,.01,1);
}
build();
const NQ=F.bk.length,VV=new Float32Array(F.v),NN=new Float32Array(F.n),BKA=new Uint8Array(F.bk),CA=new Uint8Array(F.comp),BIA=new Float32Array(F.bias),STR=new Uint8Array(F.stroke);
/* ---------- colours (cached) ---------- */
const cache=new Map();
function col(bk,lvl,state){const key=bk*100+lvl*4+state;let c=cache.get(key);if(c)return c;
  let [r,g,b]=B[BK[bk]];const s=.34+.78*lvl/15;r*=s;g*=s;b*=s;
  if(state===1){const m=.34;r=r+(255-r)*m;g=g+(150-g)*m;b=b+(0-b)*m;r*=1.06;g*=1.06;b*=1.02}
  else if(state===2){const m=.52;r=r+(62-r)*m;g=g+(66-g)*m;b=b+(76-b)*m}
  c='rgb('+Math.min(255,r|0)+','+Math.min(255,g|0)+','+Math.min(255,b|0)+')';cache.set(key,c);return c}
/* ---------- UI ---------- */
root.innerHTML=`<div class="an3d"><div class="an-stage"><canvas role="img" aria-label="Interactive 3D cutaway of a tyre. Drag to rotate. Select a part to see where it sits."></canvas>
 <div class="an-pin" hidden><i></i><span></span></div>
 <div class="an-ctl" role="group" aria-label="Rotate the tyre"><button type="button" data-r="L" aria-label="Rotate left">&#8634;</button><button type="button" data-r="R" aria-label="Rotate right">&#8635;</button><button type="button" data-r="O">Whole tyre</button></div>
 <p class="an-hint">Drag to rotate. Tap a layer to select it.</p></div>
 <div class="an-side"><div class="plist" role="group" aria-label="Tyre parts">${P.map((p,i)=>`<button type="button" data-p="${p.id}" aria-pressed="false"><i>${i+1}</i>${p.n}</button>`).join('')}</div><div class="pdesc" id="pdesc" aria-live="polite"></div></div></div>`;
const cv=root.querySelector('canvas'),ctx=cv.getContext('2d'),pin=root.querySelector('.an-pin'),stage=root.querySelector('.an-stage');
/* ---------- camera ---------- */
const cam={yaw:-32,pitch:20,zoom:1,tx:0,ty:0,tz:0};let W=600,H=480,dpr=1,sel=null,raf=0,order=[],SX=new Float32Array(NQ*4),SY=new Float32Array(NQ*4),drawn=[];
function rotM(yaw,pitch){const cy=Math.cos(rad(yaw)),sy=Math.sin(rad(yaw)),cp=Math.cos(rad(pitch)),sp=Math.sin(rad(pitch));
  return[cy,0,sy, sp*sy,cp,-sp*cy, -cp*sy,sp,cp*cy]}        // rows: x',y',z' = Rx(pitch)·Ry(yaw)
const mul=(m,x,y,z)=>[m[0]*x+m[1]*y+m[2]*z,m[3]*x+m[4]*y+m[5]*z,m[6]*x+m[7]*y+m[8]*z];
const LIGHT=(()=>{const l=[-.5,.55,-.68],n=Math.hypot(...l);return l.map(v=>v/n)})();
function render(){
  const m=rotM(cam.yaw,cam.pitch),S=Math.min(W,H*1.15)*.43*cam.zoom,D=4.4,cx=W/2,cy=H/2;
  const T=mul(m,cam.tx,cam.ty,cam.tz);
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H);
  const keys=new Float32Array(NQ),vis=[];
  for(let q=0;q<NQ;q++){const n=mul(m,NN[q*3],NN[q*3+1],NN[q*3+2]);if(n[2]>=0)continue;
    let zs=0;for(let k=0;k<4;k++){const o=q*12+k*3,p=mul(m,VV[o]-0,VV[o+1],VV[o+2]),z=p[2]-T[2],f=D/(D+z);SX[q*4+k]=cx+(p[0]-T[0])*S*f;SY[q*4+k]=cy-(p[1]-T[1])*S*f;zs+=z}
    keys[q]=zs/4+BIA[q];vis.push(q);
    const lv=Math.max(0,Math.min(15,Math.round((.30+.70*Math.max(0,n[0]*LIGHT[0]+n[1]*LIGHT[1]+n[2]*LIGHT[2]))*15)));faceLvl[q]=lv}
  vis.sort((a,b)=>keys[b]-keys[a]);drawn=vis;
  ctx.lineJoin='round';
  for(let i=0;i<vis.length;i++){const q=vis[i],c=CA[q],state=sel==null?0:(c===CI[sel]?1:2);
    const fill=col(BKA[q],faceLvl[q],c===CI.rim&&sel!=null?2:state);
    ctx.beginPath();const b=q*4;ctx.moveTo(SX[b],SY[b]);ctx.lineTo(SX[b+1],SY[b+1]);ctx.lineTo(SX[b+2],SY[b+2]);ctx.lineTo(SX[b+3],SY[b+3]);ctx.closePath();
    ctx.fillStyle=fill;ctx.fill();
    if(STR[q]===2){ctx.strokeStyle=state===1?'rgba(255,200,90,.55)':'rgba(10,11,13,.55)';ctx.lineWidth=.6;ctx.stroke()}else{ctx.strokeStyle=fill;ctx.lineWidth=.7;ctx.stroke()}}
  placePin(m,S,D,cx,cy,T)}
const faceLvl=new Uint8Array(NQ);
/* ---------- selection, pin ---------- */
const ANCH={};
function modelPt(r,th,z){return[r*Math.cos(th),r*Math.sin(th),z]}
const thFace=TH(0),thOut=rad(-48);
const ctop=j=>{const q=prow[j];const b=bounds(q,0);return[q.z+q.nz*b[7],q.r+q.nr*b[7]]};
const jAt=(z,r)=>{let bj=0,bd=9;prow.forEach((q,j)=>{const d=Math.hypot(q.z-z,q.r-r);if(d<bd){bd=d;bj=j}});return bj};
const jc=jAt(0,1.013),jsh=jAt(-.262,.99),jsw=jAt(-.329,.85),jbd=jAt(-.2,.675);
const outer=(j,th)=>{const [z,r]=ctop(j);return modelPt(r,th,z)};
const onFace=(j,o)=>{const q=prow[j];return modelPt(q.r+q.nr*o,thFace,q.z+q.nz*o)};
ANCH.tread=outer(jc,thOut);ANCH.shoulder=outer(jsh,thOut);ANCH.sidewall=outer(jsw,thOut);
ANCH.bead=onFace(jbd,.01);ANCH.belts=onFace(jc,.026);ANCH.liner=onFace(jc,-.02);
function placePin(m,S,D,cx,cy,T){if(!sel){pin.hidden=true;return}
  const a=ANCH[sel],p=mul(m,...a),z=p[2]-T[2],f=D/(D+z),x=cx+(p[0]-T[0])*S*f,y=cy-(p[1]-T[1])*S*f;
  pin.hidden=false;pin.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;pin.querySelector('span').textContent=P.find(p=>p.id===sel).n}
// find yaw/pitch that makes a model-space direction face the camera
function facing(n){let best=null,bd=9;for(let y=-180;y<=180;y+=2)for(let p=-80;p<=80;p+=2){const v=mul(rotM(y,p),...n),d=Math.hypot(v[0],v[1],v[2]+1)+Math.abs(p)*.0008+Math.abs(y)*.0004;if(d<bd){bd=d;best=[y,p]}}return best}
const faceN=[Math.sin(rad(W1)),-Math.cos(rad(W1)),0];
const fF=facing(faceN),fO=facing([Math.cos(thOut),Math.sin(thOut),0]),fS=facing([Math.cos(thOut)*.62,Math.sin(thOut)*.62,-.78]);
const VIEWS={
 all:{yaw:-30,pitch:18,zoom:.86,t:[0,0,0]},
 tread:{yaw:fO[0]-26,pitch:fO[1]-24,zoom:2.5,t:ANCH.tread},
 shoulder:{yaw:fS[0]-12,pitch:fS[1]-10,zoom:2.7,t:ANCH.shoulder},
 sidewall:{yaw:fO[0]*0+16,pitch:12,zoom:1.35,t:modelPt(.75,thOut,-.33)},
 bead:{yaw:fF[0]+22,pitch:fF[1]-8,zoom:2.6,t:ANCH.bead},
 belts:{yaw:fF[0]+24,pitch:fF[1]-14,zoom:3.6,t:ANCH.belts},
 liner:{yaw:fF[0]-26,pitch:fF[1]+10,zoom:3.3,t:ANCH.liner}};
function fly(v,dur=1000){cancelAnimationFrame(raf);const from={...cam},to={yaw:v.yaw,pitch:v.pitch,zoom:v.zoom,tx:v.t[0],ty:v.t[1],tz:v.t[2]};
  // take the short way round
  while(to.yaw-from.yaw>180)to.yaw-=360;while(to.yaw-from.yaw<-180)to.yaw+=360;
  if(reduce.matches||!dur){Object.assign(cam,to);render();return}
  const t0=performance.now(),ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
  const step=now=>{const t=Math.min(1,(now-t0)/dur),e=ease(t);for(const k in to)cam[k]=from[k]+(to[k]-from[k])*e;render();if(t<1)raf=requestAnimationFrame(step)};raf=requestAnimationFrame(step)}
const desc=root.querySelector('#pdesc'),btns=[...root.querySelectorAll('.plist button')];
function pick(id,animate=true){sel=id;btns.forEach(b=>b.setAttribute('aria-pressed',b.dataset.p===id));
  if(id){const d=P.find(p=>p.id===id);desc.innerHTML=`<h3>${d.n}</h3><p>${d.t}</p><p class="pw">${d.w}</p>`;fly(VIEWS[id],animate?1000:0)}
  else{desc.innerHTML='<h3>Select a part</h3><p>Choose a layer from the list, or tap it on the tyre. The cutaway turns to show where it sits.</p>';fly(VIEWS.all,animate?900:0)}}
btns.forEach(b=>b.onclick=()=>pick(sel===b.dataset.p?sel:b.dataset.p));
root.querySelector('.an-ctl').onclick=e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.r==='O'){pick(null);return}
  cancelAnimationFrame(raf);const to={...cam,yaw:cam.yaw+(b.dataset.r==='L'?-35:35)};const from=cam.yaw,t0=performance.now();
  if(reduce.matches){cam.yaw=to.yaw;render();return}
  const step=now=>{const t=Math.min(1,(now-t0)/380);cam.yaw=from+(to.yaw-from)*(1-Math.pow(1-t,3));render();if(t<1)raf=requestAnimationFrame(step)};raf=requestAnimationFrame(step)};
/* ---------- pointer: drag to rotate, tap to select ---------- */
let drag=null;
cv.addEventListener('pointerdown',e=>{cancelAnimationFrame(raf);drag={x:e.clientX,y:e.clientY,yaw:cam.yaw,pitch:cam.pitch,moved:false,id:e.pointerId,touch:e.pointerType==='touch'};cv.setPointerCapture(e.pointerId);stage.classList.add('drag')});
cv.addEventListener('pointermove',e=>{if(!drag){hover(e);return}const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.abs(dx)+Math.abs(dy)>5)drag.moved=true;
  if(!drag.moved)return;cam.yaw=drag.yaw+dx*.45;if(!drag.touch)cam.pitch=Math.max(-85,Math.min(85,drag.pitch+dy*.4));render()});
const end=e=>{if(!drag)return;const d=drag;drag=null;stage.classList.remove('drag');if(!d.moved&&e.type==='pointerup'){const r=cv.getBoundingClientRect(),c=hit(e.clientX-r.left,e.clientY-r.top);if(c)pick(c)}};
cv.addEventListener('pointerup',end);cv.addEventListener('pointercancel',end);
function hit(x,y){for(let i=drawn.length-1;i>=0;i--){const q=drawn[i],b=q*4;if(CA[q]===CI.rim)continue;
  let inside=false;for(let k=0,l=3;k<4;l=k++){const xi=SX[b+k],yi=SY[b+k],xj=SX[b+l],yj=SY[b+l];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)inside=!inside}
  if(inside){const c=CA[q];return Object.keys(CI).find(k=>CI[k]===c&&k!=='rim')}}return null}
function hover(e){if(e.pointerType==='touch')return;const r=cv.getBoundingClientRect();cv.style.cursor=hit(e.clientX-r.left,e.clientY-r.top)?'pointer':'grab'}
cv.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){cam.yaw-=8;render()}if(e.key==='ArrowRight'){cam.yaw+=8;render()}});cv.tabIndex=0;
/* ---------- sizing ---------- */
function size(){const r=stage.getBoundingClientRect();W=Math.max(260,Math.round(r.width));H=Math.round(r.height);dpr=Math.min(2,window.devicePixelRatio||1);cv.width=W*dpr;cv.height=H*dpr;cv.style.width=W+'px';cv.style.height=H+'px';render()}
if('ResizeObserver' in window)new ResizeObserver(size).observe(stage);else addEventListener('resize',size);
Object.assign(cam,{yaw:VIEWS.all.yaw,pitch:VIEWS.all.pitch,zoom:.86});size();pick(null,false);
root.__an={pick,cam,render,VIEWS};window.KTAnatomy=root.__an;
})();
