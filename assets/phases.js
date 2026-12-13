// Phase map: a pressure × temperature table for each composition layer, the same cells as a 3D block,
// and the list of ices used in pharmaceutics. Data: ICE.PH, ICE.BINS, ICE.REC (data-phases.js).
(()=>{
const tr=ICE.tr,num=ICE.num,B=ICE.BINS,PH=ICE.PH,REC=ICE.REC;
const UI={
 P:{ru:'Давление',en:'Pressure',fr:'Pression',ro:'Presiune'},T:{ru:'Температура',en:'Temperature',fr:'Température',ro:'Temperatură'},X:{ru:'Состав',en:'Composition',fr:'Composition',ro:'Compoziție'},
 gpa:{ru:'ГПа',en:'GPa',fr:'GPa',ro:'GPa'},tpa:{ru:'ТПа',en:'TPa',fr:'TPa',ro:'TPa'},
 c2:{ru:'много экспериментов',en:'many experiments',fr:'nombreuses expériences',ro:'multe experimente'},
 c1:{ru:'отдельные эксперименты',en:'a few experiments',fr:'quelques expériences',ro:'puține experimente'},
 c0:{ru:'ни одного эксперимента',en:'no experiments at all',fr:'aucune expérience',ro:'niciun experiment'},
 th:{ru:'только расчёт',en:'calculation only',fr:'calcul seulement',ro:'doar calcule'},
 none:{ru:'не изучено',en:'unexplored',fr:'inexploré',ro:'neexplorat'},
 ph:{ru:'применение в фармацевтике',en:'used in pharmaceutics',fr:'usage pharmaceutique',ro:'folosit în farmaceutică'},
 dotted:{ru:'пунктир — найдено в немногих опытах',en:'dotted: seen in few experiments',fr:'pointillé : vu dans peu d’expériences',ro:'punctat: observat în puține experimente'},
 stat:{ru:'В слое «{l}» {n} из {m} клеток — без единого эксперимента; ещё {k} изучены отдельными опытами.',en:'In the “{l}” layer, {n} of {m} cells have no experiment at all; {k} more have only a few.',fr:'Dans la couche « {l} », {n} cellules sur {m} n’ont aucune expérience ; {k} autres n’en ont que quelques-unes.',ro:'În stratul „{l}”, {n} din {m} celule nu au niciun experiment; alte {k} au doar câteva.'},
 all:{ru:'Во всём блоке: {n} из {m} клеток не изучены ни одним опытом.',en:'Across the whole block, {n} of {m} cells have never been probed by experiment.',fr:'Dans tout le bloc, {n} cellules sur {m} n’ont jamais été sondées par l’expérience.',ro:'În tot blocul, {n} din {m} celule nu au fost niciodată verificate experimental.'},
 holes:{ru:'Показать пустоты',en:'Show gaps',fr:'Montrer les vides',ro:'Arată golurile'},
 phT:{ru:'Выделить фарму',en:'Highlight pharma',fr:'Montrer la pharma',ro:'Evidențiază farma'},
 pick:{ru:'Нажми на кубик, чтобы увидеть, что в клетке.',en:'Click a cube to see what is in that cell.',fr:'Clique sur un cube pour voir le contenu de la cellule.',ro:'Clic pe un cub pentru a vedea ce se află în acea celulă.'},
 cell:{ru:'Клетка',en:'Cell',fr:'Cellule',ro:'Celulă'},
 lat:{ru:'Открыть решётку',en:'Open the lattice',fr:'Ouvrir le réseau',ro:'Deschide rețeaua'},
 nx:{ru:'Здесь может быть следующий лёд',en:'The next ice may be here',fr:'La prochaine glace est peut-être ici',ro:'Următoarea gheață poate fi aici'},
 nxStat:{ru:'Клеток со значком ✦, где может появиться следующий лёд: {x}.',en:'Cells marked ✦, where the next ice may appear: {x}.',fr:'Cellules marquées ✦, où la prochaine glace pourrait apparaître : {x}.',ro:'Celule marcate cu ✦, unde poate apărea următoarea gheață: {x}.'},
 refs:{ru:'Работы',en:'Papers',fr:'Travaux',ro:'Lucrări'},
 near:{ru:'Похожая известная решётка',en:'Closest known lattice',fr:'Réseau connu le plus proche',ro:'Cea mai apropiată rețea cunoscută'},
 onmap:{ru:'Показать на карте',en:'Show on the map',fr:'Voir sur la carte',ro:'Arată pe hartă'},
 drag:{ru:'Тяни, чтобы повернуть блок.',en:'Drag to turn the block.',fr:'Glisse pour tourner le bloc.',ro:'Trage pentru a roti blocul.'}
};
const U=k=>tr(UI[k]),esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fill=(t,o)=>t.replace(/\{(\w)\}/g,(_,k)=>o[k]);
const nP=B.P.length-1,nT=B.T.length-1,nX=B.X.length;
const NX=ICE.NEXT||[];
const inNx=(n,z,t,p)=>z>=n.z[0]&&z<=n.z[1]&&n.P[0]<B.P[p+1]-1e-9&&n.P[1]>B.P[p]+1e-9&&n.T[0]<B.T[t+1]-1e-9&&n.T[1]>B.T[t]+1e-9;

// Pressure and temperature labels for each bin.
const g=v=>v>=1000?num(+(v/1000).toFixed(2)):num(v);
const pLab=i=>{const a=B.P[i],b=B.P[i+1];
  if(i===0)return '< 0';if(i===nP-1)return '> '+g(a)+' '+U('tpa');
  return a>=400&&b>=1000?g(a)+'–'+g(b)+' '+U('tpa'):num(a)+'–'+num(b);};
const c=k=>Math.round(k-273.15),cs=v=>(v>0?'+':v<0?'−':'')+Math.abs(v);
const tLab=i=>{const a=B.T[i],b=B.T[i+1];return i===nT-1?['> '+a+' K','']:[a+'–'+b+' K',cs(c(a))+'…'+cs(c(b))+' °C']};

// Which records fall into each cell; coverage = best evidence from experiments.
const cells=[];
for(let z=0;z<nX;z++){cells[z]=[];for(let t=0;t<nT;t++){cells[z][t]=[];for(let p=0;p<nP;p++){
  const m=new Map();
  for(const r of REC){
    if(z<r[5]||z>r[6])continue;
    if(!(r[1]<B.P[p+1]-1e-9&&r[2]>B.P[p]+1e-9&&r[3]<B.T[t+1]-1e-9&&r[4]>B.T[t]+1e-9))continue;
    if(!m.has(r[0])||m.get(r[0])<r[7])m.set(r[0],r[7]);
  }
  const rs=[...m].map(([k,e])=>({k,e}));
  const order=k=>({st:0,ord:1,si:2,mt:3,am:4,hyd:5,fill:6,salt:7,fl:8,th:9})[PH[k]&&PH[k].kind]??9;
  rs.sort((a,b)=>order(a.k)-order(b.k));
  const cov=Math.max(0,...rs.filter(r=>r.e>0).map(r=>r.e));
  cells[z][t][p]={rs,cov,nx:NX.filter(n=>inNx(n,z,t,p)),th:rs.some(r=>r.e===0),ph:rs.some(r=>r.e>0&&PH[r.k]&&PH[r.k].ph)};
}}}

const chip=(r,where)=>{
  const p=PH[r.k]||{},name=tr(p.n||r.k),lab=tr(p.c||r.k),kind=r.e===0?'th':p.kind||'fl';
  const cls=`chip k-${kind}${r.e===1?' e1':''}${r.e>0&&p.ph?' ph':''}`;
  const tip=name.replace(/^./,x=>x.toUpperCase())+(p.at?' — '+tr(p.at):'')+(r.e===0?' ('+U('th')+')':'')+(p.d&&!p.at?' — '+tr(p.d):'');
  const can=r.e>0&&ICE.hasLat&&p.lat&&ICE.hasLat(r.k)||(r.e===0&&p.lat);
  return can?`<button type="button" class="${cls}" data-k="${r.k}" data-w="${esc(where)}" title="${esc(tip)}">${esc(lab)}</button>`:`<span class="${cls}" title="${esc(tip)}">${esc(lab)}</span>`;
};
const nxChip=n=>{const l=esc(U('nx')+': '+tr(n.t));return `<a class="chip nx" href="#nx-${n.id}" title="${l}" aria-label="${l}">✦</a>`};
const where=(z,t,p)=>`${U('P')} ${pLab(p)}${p>0&&p<nP-1&&B.P[p+1]<1000?' '+U('gpa'):''} · ${U('T')} ${tLab(t)[0]} · ${tr(B.X[z])}`;

// --- the 2D table ---
let layer=0,sel=null;
// The table never hides a column: when the pressure columns do not fit side by side,
// they are split into stacked tables of equal size, each with the temperature rows.
const PT_HEAD=108,PT_COL=72;
let ptParts=0;
const ptPer=w=>{const k=Math.max(2,Math.floor((w-PT_HEAD)/PT_COL)),n=Math.ceil(nP/k);return Math.ceil(nP/n)};
const pv=v=>v>=1000?g(v)+' '+U('tpa'):num(v)+' '+U('gpa');
function table(){
  const host=document.getElementById('ptw');if(!host)return;
  const per=ptPer(host.clientWidth||1200);ptParts=Math.ceil(nP/per);
  let h='';
  for(let p0=0;p0<nP;p0+=per){
    const p1=Math.min(nP,p0+per);
    const lo=p0===0?'< 0':pv(B.P[p0]),hi=p1===nP?'> '+pv(B.P[nP-1]):pv(B.P[p1]);
    const range=`${U('P')}: ${p0===0||B.P[p1]>=1000||p1===nP?lo:num(B.P[p0])} … ${hi}`;
    h+=`<div class="ptp">${ptParts>1?`<p class="pth">${esc(range)}</p>`:''}<table class="pt"><caption class="sr">${esc(ptParts>1?range:U('P'))} × ${esc(U('T'))}</caption><colgroup><col class="h">${'<col>'.repeat(p1-p0)}</colgroup><thead><tr><th>${esc(U('T'))} \\ ${esc(U('P'))}, ${esc(U('gpa'))}</th>`;
    for(let p=p0;p<p1;p++)h+=`<th scope="col">${esc(pLab(p))}</th>`;
    h+='</tr></thead><tbody>';
    for(let t=nT-1;t>=0;t--){
      const [k,cc]=tLab(t);
      h+=`<tr><th scope="row">${esc(k)}<small>${esc(cc)}</small></th>`;
      for(let p=p0;p<p1;p++){
        const cl=cells[layer][t][p],w=where(layer,t,p);
        const inner=(cl.rs.length?cl.rs.map(r=>chip(r,w)).join(''):`<span class="emp">${esc(U('none'))}</span>`)+cl.nx.map(nxChip).join('');
        h+=`<td class="c${cl.cov}${cl.nx.length?' nxc':''}${sel&&sel[0]===layer&&sel[1]===t&&sel[2]===p?' sel':''}" data-t="${t}" data-p="${p}">${inner}</td>`;
      }
      h+='</tr>';
    }
    h+='</tbody></table></div>';
  }
  host.innerHTML=h;
  const flat=cells[layer].flat(),n0=flat.filter(c=>c.cov===0).length,n1=flat.filter(c=>c.cov===1).length;
  document.getElementById('ptstat').innerHTML=fill(esc(U('stat')),{l:esc(tr(B.X[layer])),n:`<b>${n0}</b>`,m:flat.length,k:n1})+((nn=>nn?' '+fill(esc(U('nxStat')),{x:`<b>${nn}</b>`}):'')(flat.filter(c=>c.nx.length).length));
  document.querySelectorAll('#ptabs button').forEach((b,i)=>b.setAttribute('aria-pressed',i===layer));
}
function tabs(){
  const t=document.getElementById('ptabs');if(!t)return;
  t.innerHTML=B.X.map((x,i)=>`<button type="button" title="${esc(B.Xe[i]?tr(B.Xe[i]):'')}">${esc(tr(x))}</button>`).join('');
  t.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{layer=i;sel=null;table();cube.draw()});
  const all=cells.flat(2),n=all.filter(c=>c.cov===0).length;
  const a=document.getElementById('allstat');if(a)a.innerHTML=fill(esc(U('all')),{n:`<b>${n}</b>`,m:all.length});
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button.chip[data-k]');if(!b||!ICE.openLat)return;
  ICE.openLat(b.dataset.k,{pt:b.dataset.w});
});

// --- the 3D block ---
const cube=(()=>{
  const svg=document.getElementById('cube3d'),card=document.getElementById('cubecard');
  if(!svg)return{draw(){}};
  let yaw=-.62,pitch=.42,holes=false,pharma=true,nx=true,hv=null;
  const SX=1,SY=.78,SZ=1.55,h=[.43,.34,.5];
  const ctr=(z,t,p)=>[(p-(nP-1)/2)*SX,(t-(nT-1)/2)*SY,((nX-1)/2-z)*SZ];
  const col=cl=>pharma&&cl.ph?[212,63,140]:cl.cov===2?[30,120,154]:cl.cov===1?[120,190,212]:[150,170,178];
  function draw(){
    const W=svg.clientWidth||900,H=svg.clientHeight||560;
    const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
    const rot=v=>{const x=v[0]*cy+v[2]*sy,z0=-v[0]*sy+v[2]*cy,y=v[1]*cp-z0*sp,z=v[1]*sp+z0*cp;return[x,y,z]};
    // fit the block's projected corners into the frame, leaving room for labels
    let xn=1e9,xx=-1e9,yn=1e9,yx=-1e9;
    for(const a of [-1,1])for(const b of [-1,1])for(const c of [-1,1]){const r=rot([a*nP*SX/2,b*nT*SY/2,c*nX*SZ/2]);xn=Math.min(xn,r[0]);xx=Math.max(xx,r[0]);yn=Math.min(yn,r[1]);yx=Math.max(yx,r[1])}
    const sc=Math.min((W-(W<600?120:230))/(xx-xn),(H-110)/(yx-yn)),ox=W/2-(xn+xx)/2*sc,oy=H/2+(yn+yx)/2*sc;
    const pr=v=>{const r=rot(v);return[ox+r[0]*sc,oy-r[1]*sc,r[2]]};
    const F=[[0,1,0,1.15],[0,-1,0,.7],[1,0,0,.82],[-1,0,0,.82],[0,0,1,1],[0,0,-1,.9]];
    const vis=F.filter(f=>rot([f[0],f[1],f[2]])[2]>0);
    const it=[];
    for(let z=0;z<nX;z++)for(let t=0;t<nT;t++)for(let p=0;p<nP;p++){
      const cl=cells[z][t][p],c=ctr(z,t,p),d=pr(c)[2],on=z===layer;
      if(nx&&cl.nx.length){const q=pr(c);it.push([d+.02,`<text class="nx" data-c="${z},${t},${p}" x="${q[0].toFixed(1)}" y="${q[1].toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-size="${on?17:11}" opacity="${on?1:.55}">✦</text>`])}
      if(cl.cov===0&&!cl.th){if(holes){const q=pr(c);it.push([d,`<circle cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="${on?2.6:1.6}" fill="var(--mut)" opacity="${on?.9:.45}"/>`])}continue}
      const k=`${z},${t},${p}`,o=on?.95:.32;
      for(const f of vis){
        const ax=f[0]?0:f[1]?1:2,s=f[ax===0?0:ax===1?1:2],u=(ax+1)%3,w=(ax+2)%3;
        const pts=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>{const v=c.slice();v[ax]+=s*h[ax];v[u]+=a*h[u];v[w]+=b*h[w];const q=pr(v);return q[0].toFixed(1)+','+q[1].toFixed(1)}).join(' ');
        if(cl.cov===0){it.push([d-.01,`<polygon points="${pts}" data-c="${k}" fill="none" stroke="var(--mut)" stroke-dasharray="3 3" opacity="${on?.9:.4}"/>`]);continue}
        const [r,gg,b]=col(cl).map(x=>Math.min(255,Math.round(x*f[3])));
        it.push([d,`<polygon points="${pts}" data-c="${k}" fill="rgb(${r},${gg},${b})" opacity="${o}"${hv===k?' class="hv"':''}/>`]);
      }
    }
    it.sort((a,b)=>a[0]-b[0]);
    // axis labels on the block's edges
    let lab='';const placed=[];
    const at=(v,t,cls,force)=>{const q=pr(v);if(!force&&placed.some(o=>Math.abs(o[0]-q[0])<o[2]/2+34&&Math.abs(o[1]-q[1])<16))return;placed.push([q[0],q[1],t.length*6.5]);lab+=`<text${cls?` class="${cls}"`:''} x="${q[0].toFixed(1)}" y="${q[1].toFixed(1)}" text-anchor="middle">${esc(t)}</text>`};
    const x0=-(nP/2)*SX-.4,y0=-(nT/2)*SY-.35,z0=(nX/2)*SZ+.3,zb=-(nX/2)*SZ;
    at([0,y0-1.1,z0+.5],U('P')+', '+U('gpa'),'ax',1);
    at([x0-.7,(nT/2)*SY+.5,z0],U('T'),'ax',1);
    at([(nP/2)*SX+1.2,y0-.9,zb-.4],U('X'),'ax',1);
    for(let t=0;t<nT;t++)at([x0-.6,(t-(nT-1)/2)*SY,z0],tLab(t)[0]);
    for(let z=0;z<nX;z++)at([(nP/2)*SX+.7,y0,((nX-1)/2-z)*SZ],B.Xs[z]);
    for(let p=0;p<nP;p++)at([(p-(nP-1)/2)*SX,y0,z0],pLab(p));
    svg.innerHTML=it.map(x=>x[1]).join('')+lab;
  }
  const show=k=>{
    const [z,t,p]=k.split(',').map(Number),cl=cells[z][t][p],w=where(z,t,p);
    card.innerHTML=`<h3>${esc(U('cell'))}: ${esc(w)}</h3>`+(cl.rs.length?cl.rs.map(r=>chip(r,w)).join(''):`<span class="emp">${esc(U('none'))}</span>`)+
      ` <span class="emp">· ${esc(U('c'+cl.cov))}</span>`+
      (cl.nx.length?`<p class="nxc-l">${cl.nx.map(n=>nxChip(n)+` <a href="#nx-${n.id}">${esc(tr(n.t))}</a>`).join('<br>')}</p>`:'');
  };
  let pd=null,moved=0;
  svg.addEventListener('pointerdown',e=>{svg.setPointerCapture(e.pointerId);pd=[e.clientX,e.clientY];moved=0});
  svg.addEventListener('pointermove',e=>{
    if(pd){const dx=e.clientX-pd[0],dy=e.clientY-pd[1];moved+=Math.abs(dx)+Math.abs(dy);yaw+=dx*.008;pitch=Math.max(-1.25,Math.min(1.25,pitch+dy*.008));pd=[e.clientX,e.clientY];req();return}
    const g=e.target.closest('[data-c]'),k=g?g.dataset.c:null;if(k!==hv){hv=k;req()}
  });
  svg.addEventListener('pointerup',e=>{
    const was=moved;pd=null;if(was>6)return;
    const el=document.elementFromPoint(e.clientX,e.clientY),g=el&&el.closest('[data-c]');if(!g)return;
    const k=g.dataset.c,[z,t,p]=k.split(',').map(Number);
    layer=z;sel=[z,t,p];table();show(k);req();
  });
  svg.addEventListener('pointerleave',()=>{if(hv){hv=null;req()}});
  let raf=0;const req=()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;draw()})};
  new ResizeObserver(req).observe(svg);
  const tg=(id,get,set)=>{const b=document.getElementById(id);if(!b)return;b.setAttribute('aria-pressed',get());b.onclick=()=>{set(!get());b.setAttribute('aria-pressed',get());req()}};
  tg('tgHoles',()=>holes,v=>holes=v);tg('tgPh',()=>pharma,v=>pharma=v);tg('tgNx',()=>nx,v=>nx=v);
  card.textContent=U('pick');
  return {draw:req};
})();

// --- pharmaceutics list ---
function pharma(){
  const ul=document.getElementById('phl');if(!ul)return;
  const ks=Object.keys(PH).filter(k=>PH[k].ph).sort((a,b)=>({use:0,aware:1,res:2})[PH[a].ph.lv]-({use:0,aware:1,res:2})[PH[b].ph.lv]);
  const lv={use:{ru:'применяется',en:'in use',fr:'utilisé',ro:'în uz'},aware:{ru:'учитывают',en:'taken into account',fr:'pris en compte',ro:'luată în calcul'},res:{ru:'исследуется или предложено',en:'studied or proposed',fr:'étudié ou proposé',ro:'studiat sau propus'}};
  ul.innerHTML=ks.map(k=>{const p=PH[k];return `<li><h3>${chip({k,e:2},tr(p.n))} ${esc(tr(p.n).replace(/^./,x=>x.toUpperCase()))} <span class="lv">${esc(tr(lv[p.ph.lv]))}</span></h3><p>${esc(tr(p.ph.t))}</p><button type="button" data-open="${k}">${esc(U('lat'))}</button></li>`}).join('');
  ul.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>ICE.openLat(b.dataset.open,null));
}

// --- where the next ice may be ---
function next(){
  const ul=document.getElementById('nxl');if(!ul)return;
  const link=r=>`<a href="${esc(/^http/.test(r[1])?r[1]:'https://doi.org/'+r[1])}" target="_blank" rel="noopener">${esc(r[0])}</a>`;
  ul.innerHTML=NX.map(n=>`<li id="nx-${n.id}"><h3><span class="chip nx" aria-hidden="true">✦</span>${esc(tr(n.t))}</h3><p class="at">${esc(tr(n.at))}</p><p>${esc(tr(n.d))}</p><p class="refs">${esc(U('refs'))}: ${n.refs.map(link).join(' · ')}</p><p class="acts"><button type="button" data-show="${n.id}">${esc(U('onmap'))}</button>${n.near&&PH[n.near]&&ICE.hasLat&&ICE.hasLat(n.near)?`<button type="button" data-open="${n.near}">${esc(U('near'))}: ${esc(tr(PH[n.near].n))}</button>`:''}</p></li>`).join('');
  ul.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>ICE.openLat(b.dataset.open,null));
  ul.querySelectorAll('[data-show]').forEach(b=>b.onclick=()=>{
    const n=NX.find(x=>x.id===b.dataset.show),z=n.z[0];
    outer:for(let t=0;t<nT;t++)for(let p=0;p<nP;p++)if(inNx(n,z,t,p)){sel=[z,t,p];break outer}
    layer=z;table();cube.draw();
    const td=document.querySelector('#ptw td.sel')||document.getElementById('table');
    td.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'center',inline:'center'});
  });
}

// --- the spinning lattice at the top ---
function hero(){
  const svg=document.getElementById('hero3d');if(!svg||!ICE.latInline)return;
  ICE.latInline(svg,'Ih');
  let down=null;
  svg.addEventListener('pointerdown',e=>down=[e.clientX,e.clientY]);
  svg.addEventListener('pointerup',e=>{if(down&&Math.hypot(e.clientX-down[0],e.clientY-down[1])<6)ICE.openLat('Ih',null);down=null});
  svg.addEventListener('keydown',e=>{if(e.key==='Enter')ICE.openLat('Ih',null)});
}

tabs();table();pharma();next();hero();cube.draw();
{const host=document.getElementById('ptw');if(host&&window.ResizeObserver)new ResizeObserver(()=>{if(Math.ceil(nP/ptPer(host.clientWidth))!==ptParts)table()}).observe(host);}
})();
