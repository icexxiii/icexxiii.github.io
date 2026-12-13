// 3D view of ice lattices, drawn as SVG: balls and sticks, depth fog, drag to turn, wheel or pinch to zoom.
// ICE.openLat(phase, context) opens it in a dialog; ICE.latInline(svg, phase) puts a spinning one in the page.
(()=>{
const tr=ICE.tr,U=o=>tr(UI[o]);
const UI={
 close:{ru:'Закрыть',en:'Close',fr:'Fermer',ro:'Închide'},
 mol:{ru:'Молекулы',en:'Molecules',fr:'Molécules',ro:'Molecule'},
 avg:{ru:'Средняя структура',en:'Average structure',fr:'Structure moyenne',ro:'Structura medie'},
 hb:{ru:'Связи',en:'Bonds',fr:'Liaisons',ro:'Legături'},
 cell:{ru:'Ячейка',en:'Unit cell',fr:'Maille',ro:'Celula elementară'},
 spin:{ru:'Вращение',en:'Spin',fr:'Rotation',ro:'Rotire'},
 reset:{ru:'Сброс',en:'Reset',fr:'Réinitialiser',ro:'Resetare'},
 along:{ru:'Взгляд вдоль оси',en:'Look along axis',fr:'Vue le long de l’axe',ro:'Privire de-a lungul axei'},
 other:{ru:'Другая решётка',en:'Another lattice',fr:'Autre réseau',ro:'Altă rețea'},
 found:{ru:'Открыт',en:'Discovered',fr:'Découverte',ro:'Descoperită'},
 where:{ru:'Где',en:'Where',fr:'Où',ro:'Unde'},
 kind:{ru:'Что это',en:'What it is',fr:'Nature',ro:'Ce este'},
 sg:{ru:'Пространственная группа',en:'Space group',fr:'Groupe d’espace',ro:'Grup spațial'},
 cellp:{ru:'Ячейка, Å',en:'Unit cell, Å',fr:'Maille, Å',ro:'Celula elementară, Å'},
 z:{ru:'Молекул воды в ячейке',en:'Water molecules per cell',fr:'Molécules d’eau par maille',ro:'Molecule de apă pe celulă'},
 rho:{ru:'Плотность',en:'Density',fr:'Densité',ro:'Densitate'},
 prot:{ru:'Протоны',en:'Protons',fr:'Protons',ro:'Protoni'},
 p_ord:{ru:'упорядочены',en:'ordered',fr:'ordonnés',ro:'ordonați'},
 p_dis:{ru:'разупорядочены: каждое из двух мест на связи занято наполовину',en:'disordered: each of the two sites on a bond is half occupied',fr:'désordonnés : chacun des deux sites d’une liaison est occupé à moitié',ro:'dezordonați: fiecare dintre cele două poziții ale unei legături este ocupată pe jumătate'},
 p_part:{ru:'частично упорядочены',en:'partly ordered',fr:'partiellement ordonnés',ro:'parțial ordonați'},
 p_none:{ru:'положения не измерены, показаны только кислороды',en:'not measured; only the oxygens are shown',fr:'non mesurés ; seuls les oxygènes sont montrés',ro:'nemăsurați; sunt arătați doar atomii de oxigen'},
 p_mob:{ru:'текут сквозь решётку; точки — места, где они бывают',en:'flow through the lattice; dots mark where they pass',fr:'circulent dans le réseau ; les points marquent leurs passages',ro:'curg prin rețea; punctele arată pe unde trec'},
 p_mid:{ru:'стоят посередине между кислородами',en:'sit midway between oxygens',fr:'à mi-chemin entre les oxygènes',ro:'stau la mijloc între atomii de oxigen'},
 src:{ru:'Источник',en:'Source',fr:'Source',ro:'Sursă'},
 built:{ru:'Построено по опубликованным параметрам ячейки; файла структуры нет.',en:'Built from published cell parameters; there is no structure file.',fr:'Construit d’après les paramètres de maille publiés ; pas de fichier de structure.',ro:'Construită din parametrii de celulă publicați; nu există un fișier de structură.'},
 d2o:{ru:'измерено на тяжёлой воде D₂O; плотность пересчитана на H₂O',en:'measured on heavy water D₂O; density converted to H₂O',fr:'mesuré sur l’eau lourde D₂O ; densité convertie pour H₂O',ro:'măsurată pe apă grea D₂O; densitatea este recalculată pentru H₂O'},
 at:{ru:'при',en:'at',fr:'à',ro:'la'},
 hint:{ru:'Тяни, чтобы повернуть; колесо или два пальца — приблизить; стрелки тоже работают.',en:'Drag to turn; wheel or two fingers to zoom; arrow keys work too.',fr:'Glisse pour tourner ; molette ou deux doigts pour zoomer ; les flèches marchent aussi.',ro:'Trage pentru a roti; rotița sau două degete pentru zoom; merg și tastele săgeți.'},
 snap:{ru:'Показан один из допустимых вариантов: у каждой молекулы два своих протона, на каждой связи ровно один. Пунктир — водородная связь.',en:'One allowed arrangement is shown: each molecule keeps two protons and each bond carries exactly one. Dashes are hydrogen bonds.',fr:'Un arrangement permis est montré : chaque molécule garde deux protons et chaque liaison en porte exactement un. Les tirets sont les liaisons hydrogène.',ro:'Este arătată una dintre aranjările permise: fiecare moleculă își păstrează doi protoni, iar fiecare legătură poartă exact unul. Liniile întrerupte sunt legături de hidrogen.'},
 avgn:{ru:'Непрозрачность протона — доля времени, которую он проводит на этом месте, по данным дифракции.',en:'Proton opacity is the share of time it spends on that site, from diffraction.',fr:'L’opacité d’un proton est la part du temps passée sur ce site, d’après la diffraction.',ro:'Opacitatea protonului arată fracțiunea de timp petrecută în acea poziție, după datele de difracție.'},
 am:{ru:'Решётки нет. Это схема ближнего порядка: молекулы льда Ih сдвинуты случайно, у HDA и VHDA добавлены лишние соседи.',en:'There is no lattice. This is a sketch of short-range order: ice Ih molecules shifted at random, with extra neighbours added for HDA and VHDA.',fr:'Il n’y a pas de réseau. Voici un schéma de l’ordre local : molécules de glace Ih déplacées au hasard, avec des voisines en plus pour HDA et VHDA.',ro:'Nu există rețea. Este o schiță a ordinii la mică distanță: molecule de gheață Ih deplasate aleatoriu, cu vecini suplimentari adăugați pentru HDA și VHDA.'},
 pt:{ru:'Точка на шкале',en:'Point on the scale',fr:'Point de l’échelle',ro:'Punct pe scală'},
 fb:{ru:'Показан обычный лёд Ih: либо точка о нём, либо в этих условиях льда нет, и это ближайшая знакомая решётка.',en:'Ordinary ice Ih is shown: either the point is about it, or there is no ice under these conditions and this is the closest familiar lattice.',fr:'La glace Ih ordinaire est montrée : soit le point la concerne, soit il n’y a pas de glace dans ces conditions et c’est le réseau familier le plus proche.',ro:'Este arătată gheața obișnuită Ih: fie punctul se referă la ea, fie în aceste condiții nu există gheață și aceasta este cea mai apropiată rețea cunoscută.'},
 ph:{ru:'Фармацевтика',en:'Pharmaceutics',fr:'Pharmacie',ro:'Farmaceutică'},
 use:{ru:'применяется',en:'in use',fr:'utilisée',ro:'în uz'},aware:{ru:'учитывают',en:'taken into account',fr:'prise en compte',ro:'luată în calcul'},res:{ru:'исследуется',en:'being studied',fr:'à l’étude',ro:'în studiu'},
 cod:{ru:'Открытая кристаллографическая база',en:'Crystallography Open Database',fr:'Crystallography Open Database',ro:'Crystallography Open Database'},
 O:{ru:'кислород',en:'oxygen',fr:'oxygène',ro:'oxigen'},H:{ru:'водород',en:'hydrogen',fr:'hydrogène',ro:'hidrogen'},C:{ru:'углерод гостя',en:'guest carbon',fr:'carbone de l’invité',ro:'carbonul oaspetelui'},
 N:{ru:'азот',en:'nitrogen',fr:'azote',ro:'azot'},Br:{ru:'бром',en:'bromine',fr:'brome',ro:'brom'},H2:{ru:'H₂ в пустотах',en:'H₂ in voids',fr:'H₂ dans les vides',ro:'H₂ în goluri'},Hm:{ru:'места протонов',en:'proton sites',fr:'sites des protons',ro:'poziții ale protonilor'},
 load:{ru:'Загружаю решётки…',en:'Loading lattices…',fr:'Chargement des réseaux…',ro:'Se încarcă rețelele…'},
 none:{ru:'Для этой точки решётки нет.',en:'There is no lattice for this point.',fr:'Pas de réseau pour ce point.',ro:'Pentru acest punct nu există rețea.'}
};
const EL={O:[.36,'#ffb4a6','#e2412c','#7d160b'],H:[.19,'#ffffff','#e3ebee','#8fa3ab'],C:[.3,'#a8b3b9','#4a565c','#161d21'],
  N:[.32,'#b9c9ff','#3c63d6','#13266b'],Br:[.5,'#e8b48a','#a55a28','#4a210a'],H2:[.42,'#e6f6ff','#8fd0f2','#2f7ea6'],Hm:[.16,'#ffffff','#ffe3a8','#c98a12'],
  He:[.4,'#fff4c9','#f2d36b','#9c7c10']};
const defs='<defs>'+Object.entries(EL).map(([e,[,a,b,c]])=>`<radialGradient id="lg${e}" cx="38%" cy="34%" r="70%"><stop offset="0" stop-color="${a}"/><stop offset=".5" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></radialGradient>`).join('')+'</defs>';

// --- geometry -------------------------------------------------------------
const rad=Math.PI/180;
function cellM(a,b,c,al,be,ga){al*=rad;be*=rad;ga*=rad;
  const cx=c*Math.cos(be),cy=c*(Math.cos(al)-Math.cos(be)*Math.cos(ga))/Math.sin(ga);
  return [[a,0,0],[b*Math.cos(ga),b*Math.sin(ga),0],[cx,cy,Math.sqrt(Math.max(0,c*c-cx*cx-cy*cy))]]}
const f2c=(M,x,y,z)=>[x*M[0][0]+y*M[1][0]+z*M[2][0],x*M[0][1]+y*M[1][1]+z*M[2][1],x*M[0][2]+y*M[1][2]+z*M[2][2]];
const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const d2=(a,b)=>(a[0]-b[0])**2+(a[1]-b[1])**2+(a[2]-b[2])**2;
const mul=(A,B)=>{const C=[];for(let i=0;i<3;i++)for(let j=0;j<3;j++)C[i*3+j]=A[i*3]*B[j]+A[i*3+1]*B[3+j]+A[i*3+2]*B[6+j];return C};
const rX=t=>{const c=Math.cos(t),s=Math.sin(t);return[1,0,0,0,c,-s,0,s,c]},rY=t=>{const c=Math.cos(t),s=Math.sin(t);return[c,0,s,0,1,0,-s,0,c]};
const VIEW=mul(rX(.32),mul(rY(.62),rX(-Math.PI/2)));

// Accepting oxygen for each drawn proton, so hydrogen bonds can be dashed from H to O.
function acceptors(A,B){
  const Os=A.map((a,i)=>i).filter(i=>A[i].e==='O');
  A.forEach((h,i)=>{
    if(h.e!=='H'||!h.sn)return;
    let best=-1,bd=2.4**2;
    for(const j of Os){if(j===h.d)continue;const r=d2(h.p,A[j].p);if(r<bd){bd=r;best=j}}
    if(best>=0)B.push({i,j:best,k:'hb'});
  });
}
function finish(A,B,edges){
  const Os=A.filter(a=>a.e==='O');
  const c=Os.reduce((s,a)=>add(s,a.p),[0,0,0]).map(v=>v/Os.length);
  for(const a of A)a.p=sub(a.p,c);
  const E=edges?edges.map(([p,q])=>[sub(p,c),sub(q,c)]):null;
  const R=Math.sqrt(Math.max(...A.map(a=>a.p[0]**2+a.p[1]**2+a.p[2]**2)))+.5;
  return {A,B,E,R};
}
function build(key){
  if(/^am/.test(key))return amorph(key);
  const s=ICE.LAT[key];if(!s)return null;
  const M=cellM(...s.cell),[na,nb,nc]=s.rep,nO=s.O.length,A=[],B=[],at={};
  const cid=(a,b,c)=>(a*nb+b)*nc+c;
  for(let a=0;a<na;a++)for(let b=0;b<nb;b++)for(let c=0;c<nc;c++){
    const id=cid(a,b,c);
    s.O.forEach((f,i)=>{at[id*nO+i]=A.length;A.push({e:'O',p:f2c(M,f[0]+a,f[1]+b,f[2]+c),o:1})});
    for(const h of s.H){const oi=at[id*nO+h[0]];A.push({e:'H',p:add(A[oi].p,f2c(M,h[1],h[2],h[3])),o:h[4],sn:h[5],d:oi});B.push({i:oi,j:A.length-1,k:'oh'})}
    const g0=A.length;
    for(const g of s.G)A.push({e:g[0],p:f2c(M,g[1]+a,g[2]+b,g[3]+c),o:g[4],g:1});
    for(let i=g0;i<A.length;i++)for(let j=i+1;j<A.length;j++){
      const x=A[i],y=A[j];if(x.e==='Hm'||y.e==='Hm'||x.e==='H2'||y.e==='H2')continue;
      if(d2(x.p,y.p)<1.75**2)B.push({i,j,k:'g',o:Math.min(x.o,y.o)});
    }
  }
  for(let a=0;a<na;a++)for(let b=0;b<nb;b++)for(let c=0;c<nc;c++)for(const [i,j,x,y,z] of s.B){
    const a2=a+x,b2=b+y,c2=c+z;
    if(a2<0||b2<0||c2<0||a2>=na||b2>=nb||c2>=nc)continue;
    B.push({i:at[cid(a,b,c)*nO+i],j:at[cid(a2,b2,c2)*nO+j],k:'oo'});
  }
  acceptors(A,B);
  const C=[0,1].flatMap(x=>[0,1].flatMap(y=>[0,1].map(z=>[x,y,z])));
  const edges=[];
  for(const p of C)for(const q of C){const d=p.map((v,t)=>q[t]-v);if(d.filter(v=>v).length===1&&d.some(v=>v>0))edges.push([f2c(M,...p),f2c(M,...q),d.indexOf(1)])}
  const m=finish(A,B,edges.map(e=>[e[0],e[1]]));
  m.ax=edges.map(e=>e[2]);m.s=s;m.hasSnap=s.H.length>0;
  return m;
}
// Amorphous ice: no lattice, so shift ice Ih molecules at random and add squeezed-in neighbours.
function amorph(key){
  const base=build('Ih');if(!base)return null;
  let seed=11;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,g=()=>{let s=0;for(let i=0;i<6;i++)s+=rnd();return (s-3)/1.2};
  const cfg={amLDA:[.24,1,0],amHDA:[.3,.93,.2],amVHDA:[.33,.905,.36],amMDA:[.28,.957,.08]}[key]||[.25,1,0];
  const [sig,f,extra]=cfg,A=[],B=[],map={};
  base.A.forEach((a,i)=>{if(a.e!=='O')return;const j=[g()*sig,g()*sig,g()*sig],p=add(a.p.map(v=>v*f),j);if(Math.hypot(...p)>8.5)return;map[i]=A.length;A.push({e:'O',p,o:1,j})});
  base.A.forEach((h,i)=>{if(h.e!=='H'||!h.sn||map[h.d]==null)return;const o=A[map[h.d]];A.push({e:'H',p:add(o.p,sub(h.p,base.A[h.d].p)),o:1,sn:1,d:map[h.d]});B.push({i:map[h.d],j:A.length-1,k:'oh'})});
  const nO=A.filter(a=>a.e==='O').length;let want=Math.round(nO*extra),tries=0;
  while(want>0&&tries++<4000){
    const p=[(rnd()*2-1)*7.5,(rnd()*2-1)*7.5,(rnd()*2-1)*7.5];if(Math.hypot(...p)>8)continue;
    if(A.some(a=>a.e==='O'&&d2(a.p,p)<2.55**2))continue;
    const oi=A.length;A.push({e:'O',p,o:1});
    const u=[g(),g(),g()],n=Math.hypot(...u)||1,v=u.map(x=>x/n),w0=[g(),g(),g()];
    const dot=w0[0]*v[0]+w0[1]*v[1]+w0[2]*v[2],w=w0.map((x,t)=>x-dot*v[t]),wn=Math.hypot(...w)||1;
    for(const sgn of [1,-1]){const dir=v.map((x,t)=>x*Math.cos(52.25*rad)+sgn*w[t]/wn*Math.sin(52.25*rad));A.push({e:'H',p:add(p,dir.map(x=>x*.96)),o:1,sn:1,d:oi});B.push({i:oi,j:A.length-1,k:'oh'})}
    want--;
  }
  const Os=A.map((a,i)=>i).filter(i=>A[i].e==='O');
  for(let x=0;x<Os.length;x++)for(let y=x+1;y<Os.length;y++)if(d2(A[Os[x]].p,A[Os[y]].p)<3.05**2)B.push({i:Os[x],j:Os[y],k:'oo'});
  const m=finish(A,B,null);m.am=1;m.hasSnap=false;return m;
}

// --- drawing --------------------------------------------------------------
function Viewer(svg,o){
  const st={R:VIEW.slice(),zoom:1,mode:'mol',hb:1,cell:1,spin:!!(o&&o.spin),m:null,key:null};
  const cache={};let raf=0,drag=null;const pts=new Map();
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(reduce)st.spin=false;
  function set(key){st.key=key;st.m=cache[key]||(cache[key]=build(key));st.R=VIEW.slice();st.zoom=1;draw();}
  function draw(){
    raf=0;const m=st.m;if(!m){svg.innerHTML='';return}
    const W=svg.clientWidth||600,H=svg.clientHeight||420,R=st.R,Dc=m.R*4.2,sc=Math.min(W,H)*.47/m.R*st.zoom;
    const P=m.A.map(a=>{const p=a.p,x=R[0]*p[0]+R[1]*p[1]+R[2]*p[2],y=R[3]*p[0]+R[4]*p[1]+R[5]*p[2],z=R[6]*p[0]+R[7]*p[1]+R[8]*p[2],f=Dc/(Dc-z);return[W/2+x*sc*f,H/2-y*sc*f,z,f]});
    let zn=1e9,zx=-1e9;for(const p of P){if(p[2]<zn)zn=p[2];if(p[2]>zx)zx=p[2]}
    const fog=z=>.42+.58*(z-zn)/((zx-zn)||1);
    const vis=m.A.map(a=>a.e==='H'&&!a.g?(st.mode==='mol'&&m.hasSnap?(a.sn?1:0):a.o):a.e==='Hm'?.75:a.g?Math.max(.18,Math.min(1,a.o)):1);
    const rr=m.A.map((a,i)=>(EL[a.e]||EL.C)[0]*sc*P[i][3]);
    const it=[];
    m.A.forEach((a,i)=>{const v=vis[i];if(v<.03)return;const p=P[i];
      it.push([p[2],`<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${rr[i].toFixed(2)}" fill="url(#lg${EL[a.e]?a.e:'C'})" opacity="${(v*fog(p[2])).toFixed(2)}"/>`])});
    const useOO=st.mode==='avg'||!m.hasSnap;
    for(const b of m.B){
      let col,w,dash='',op;
      if(b.k==='oh'){op=vis[b.j];if(op<.03)continue;col='#e9f1f3';w=.12}
      else if(b.k==='hb'){if(useOO||!st.hb)continue;op=.9;col='#9fdcff';w=.05;dash=' stroke-dasharray="3 3"'}
      else if(b.k==='oo'){if(!useOO||!st.hb)continue;op=.75;col='#8cc6d8';w=.06}
      else{op=Math.max(.2,b.o||1);col='#9aa7ad';w=.1}
      const p=P[b.i],q=P[b.j],dx=q[0]-p[0],dy=q[1]-p[1],L=Math.hypot(dx,dy);if(L<1)continue;
      const a1=rr[b.i]*.85/L,a2=rr[b.j]*.85/L;if(a1+a2>=1)continue;
      const z=(p[2]+q[2])/2;
      it.push([z-.05,`<line x1="${(p[0]+dx*a1).toFixed(1)}" y1="${(p[1]+dy*a1).toFixed(1)}" x2="${(q[0]-dx*a2).toFixed(1)}" y2="${(q[1]-dy*a2).toFixed(1)}" stroke="${col}" stroke-width="${Math.max(.6,w*sc*(p[3]+q[3])/2).toFixed(2)}" stroke-linecap="round"${dash} opacity="${(op*fog(z)).toFixed(2)}"/>`]);
    }
    it.sort((a,b)=>a[0]-b[0]);
    let top='';
    if(m.E&&st.cell){
      const pr=p=>{const x=R[0]*p[0]+R[1]*p[1]+R[2]*p[2],y=R[3]*p[0]+R[4]*p[1]+R[5]*p[2],z=R[6]*p[0]+R[7]*p[1]+R[8]*p[2],f=Dc/(Dc-z);return[W/2+x*sc*f,H/2-y*sc*f]};
      m.E.forEach(([p,q],n)=>{const a=pr(p),b=pr(q),ax=m.ax[n];
        top+=`<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}" class="cl"/>`;
        if(Math.abs(p[0]-m.E[0][0][0])+Math.abs(p[1]-m.E[0][0][1])+Math.abs(p[2]-m.E[0][0][2])<1e-6)top+=`<text class="cx" x="${(b[0]+(b[0]-a[0])*.06).toFixed(1)}" y="${(b[1]+(b[1]-a[1])*.06).toFixed(1)}">${'abc'[ax]}</text>`;
      });
    }
    svg.innerHTML=defs+it.map(x=>x[1]).join('')+top;
  }
  const req=()=>{if(!raf)raf=requestAnimationFrame(draw)};
  const turn=(dx,dy)=>{st.R=mul(rY(dx),mul(rX(dy),st.R));req()};
  let spinRaf=0;
  const tick=()=>{if(!st.spin){spinRaf=0;return}if(!drag&&svg.getClientRects().length)turn(.005,0);spinRaf=requestAnimationFrame(tick)};
  const spin=v=>{st.spin=!!v&&!reduce;if(st.spin&&!spinRaf)spinRaf=requestAnimationFrame(tick)};
  spin(st.spin);
  svg.addEventListener('pointerdown',e=>{svg.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);drag=1});
  svg.addEventListener('pointermove',e=>{
    if(!pts.has(e.pointerId))return;const old=pts.get(e.pointerId);
    if(pts.size===1)turn((e.clientX-old[0])*.01,(e.clientY-old[1])*.01);
    else{const [p,q]=[...pts.values()],d0=Math.hypot(p[0]-q[0],p[1]-q[1]);pts.set(e.pointerId,[e.clientX,e.clientY]);const [p2,q2]=[...pts.values()],d1=Math.hypot(p2[0]-q2[0],p2[1]-q2[1]);if(d0>0)zoom(d1/d0);return}
    pts.set(e.pointerId,[e.clientX,e.clientY]);
  });
  const up=e=>{pts.delete(e.pointerId);if(!pts.size)drag=null};
  svg.addEventListener('pointerup',up);svg.addEventListener('pointercancel',up);
  const zoom=k=>{st.zoom=Math.max(.35,Math.min(7,st.zoom*k));req()};
  if(!o||o.wheel!==false)svg.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.0015))},{passive:false});
  svg.addEventListener('keydown',e=>{const k={ArrowLeft:[-.15,0],ArrowRight:[.15,0],ArrowUp:[0,-.15],ArrowDown:[0,.15]}[e.key];
    if(k){e.preventDefault();turn(...k)}else if(e.key==='+'||e.key==='=')zoom(1.15);else if(e.key==='-')zoom(1/1.15)});
  new ResizeObserver(req).observe(svg);
  return {st,set,spin,draw:req,
    along:t=>{st.R=[rY(-Math.PI/2),rX(Math.PI/2),[1,0,0,0,1,0,0,0,1]][t];req()},
    reset:()=>{st.R=VIEW.slice();st.zoom=1;req()}};
}

// --- loading the data -----------------------------------------------------
const here=(document.currentScript&&document.currentScript.src)||'';
let loading=null;
function need(){
  if(ICE.LAT)return Promise.resolve();
  if(!loading)loading=new Promise((ok,no)=>{const s=document.createElement('script');s.src=here.replace(/lattice\.js(\?.*)?$/,'lattice-data.js$1');s.onload=ok;s.onerror=no;document.head.appendChild(s)});
  return loading;
}

// --- facts beside the picture ---------------------------------------------
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num=v=>ICE.num(v);
function protons(s,m){
  if(m.am)return '';
  if(s.k==='X')return U('p_mid');
  if(s.G.some(g=>g[0]==='Hm'))return U('p_mob');
  if(!s.H.length)return U('p_none');
  const o=s.H.map(h=>h[4]).filter(v=>v>.02);
  if(o.every(v=>v>.85))return U('p_ord');
  if(o.every(v=>Math.abs(v-.5)<.03))return U('p_dis');
  return U('p_part');
}
function info(pk,ctx,m){
  const p=ICE.PH[pk]||{},lk=latKey(pk),s=ICE.LAT[lk];
  const row=(k,v)=>v?`<dt>${esc(U(k))}</dt><dd>${v}</dd>`:'';
  let h='';
  if(ctx&&ctx.pt)h+=`<p class="lat-ctx">${esc(U('pt'))}: <b>${esc(ctx.pt)}</b>${ctx.fb?'<br>'+esc(U('fb')):''}</p>`;
  if(p.d)h+=`<p>${esc(tr(p.d))}</p>`;
  if(p.near)h+=`<p class="lat-ctx">${esc(tr(p.near))}</p>`;
  h+='<dl>';
  h+=row('kind',p.kind?esc(tr(ICE.KIND[p.kind])):'');
  h+=row('found',p.y?esc(p.y+(p.w&&p.w!=='—'?' · '+p.w:'')):'');
  h+=row('where',p.at?esc(tr(p.at)):'');
  if(p.ref)h+=row('src',`<a href="${esc(/^http/.test(p.ref[1])?p.ref[1]:'https://doi.org/'+p.ref[1])}" target="_blank" rel="noopener">${esc(p.ref[0])}</a>`);
  if(s&&!p.near){
    const c=s.cell,ang=c.slice(3).some(v=>Math.abs(v-90)>.01);
    h+=row('sg',esc(s.sg.replace(/\s*:[^ ]*$/,'').replace(/ /g,'')));
    h+=row('cellp',esc([c[0],c[1],c[2]].map(v=>num(+v.toFixed(3))).join(' × ')+(ang?' · '+c.slice(3).map(v=>num(+v.toFixed(2))+'°').join(', '):'')));
    if(!/^am/.test(lk))h+=row('z',String(s.O.length));
    const rho=s.d2o?s.rho*18.015/20.03:s.rho;
    if(!/^am/.test(lk)&&!['C2'].includes(lk))h+=row('rho',esc('≈ '+num(+rho.toFixed(2))+' g/cm³'.replace('g/cm³',tr({ru:'г/см³',en:'g/cm³',fr:'g/cm³',ro:'g/cm³'})))+(s.d2o?`<br><small>${esc(U('d2o'))}</small>`:''));
    h+=row('prot',esc(protons(s,m||{})));
    const sr=s.src||{};
    if(s.cod){
      const au=(sr.au||[]).map(a=>a.replace(/,\s*/,' ').replace(/\s+/g,' ')).join(', ')+(sr.more?' et al.':'');
      const cl=v=>+String(v).replace(/\(.*\)/,'');
      const meas=[sr.T&&cl(sr.T)?num(Math.round(cl(sr.T)))+' K':'',sr.P&&cl(sr.P)>200?num(+(cl(sr.P)/1e6).toFixed(2))+' '+tr({ru:'ГПа',en:'GPa',fr:'GPa',ro:'GPa'}):''].filter(Boolean).join(', ');
      h+=row('src',esc(au+(sr.y?' ('+sr.y+')':''))+(meas?`, ${esc(U('at'))} ${esc(meas)}`:'')+`<br><a href="https://www.crystallography.net/cod/${s.cod}.html" target="_blank" rel="noopener">COD ${s.cod}</a>`+(sr.doi?` · <a href="https://doi.org/${esc(sr.doi)}" target="_blank" rel="noopener">doi:${esc(sr.doi)}</a>`:''));
    }else if(!/^am/.test(lk))h+=row('src',esc(U('built')));
  }
  h+='</dl>';
  if(p.ph)h+=`<div class="phb"><b>${esc(U('ph'))} · ${esc(U(p.ph.lv))}</b><p>${esc(tr(p.ph.t))}</p></div>`;
  return h;
}
function latKey(pk){const p=ICE.PH[pk];return p&&p.lat?p.lat:pk}
ICE.latKey=latKey;
ICE.hasLat=pk=>{const k=latKey(pk);return /^am/.test(k)||!!(ICE.LAT?ICE.LAT[k]:ICE.LATKEYS.includes(k))};
ICE.LATKEYS=['Ih','Ic','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII','XIII','XIV','XV','XVI','XVII','XVIII','XIX','XX','XXI','sI','sII','sH','TBAB','C2','amLDA','amHDA','amVHDA','amMDA'];

// --- the dialog -----------------------------------------------------------
let dlg,view,cur;
function legend(m){
  const es=[...new Set(m.A.map(a=>a.e))];
  return es.map(e=>`<span><i style="background:${(EL[e]||EL.C)[2]}"></i>${esc(U(e==='C'?'C':e))}</span>`).join('');
}
function note(m){return m.am?U('am'):m.hasSnap?(view.st.mode==='mol'?U('snap'):U('avgn')):''}
function make(){
  dlg=document.createElement('dialog');dlg.className='lat';dlg.setAttribute('aria-labelledby','latH');
  const opts=Object.keys(ICE.PH).filter(k=>ICE.PH[k].lat&&ICE.PH[k].kind!=='th'&&!ICE.PH[k].near).map(k=>`<option value="${k}">${esc(tr(ICE.PH[k].n))}</option>`).join('');
  dlg.innerHTML=`<div class="lat-in"><div class="lat-top"><div><p class="lat-k" id="latK"></p><h2 id="latH"></h2></div><button class="x" type="button" aria-label="${esc(U('close'))}">×</button></div>
<div class="lat-body"><div class="lat-stage"><svg class="lat-svg" tabindex="0" role="img"></svg><div class="lat-legend"></div><p class="lat-hint">${esc(U('hint'))}</p></div><div class="lat-info"></div></div>
<div class="lat-bar"><span class="seg"><button type="button" data-mode="mol">${esc(U('mol'))}</button><button type="button" data-mode="avg">${esc(U('avg'))}</button></span>
<button type="button" data-t="hb">${esc(U('hb'))}</button><button type="button" data-t="cell">${esc(U('cell'))}</button><button type="button" data-t="spin">${esc(U('spin'))}</button>
<span class="seg" role="group" aria-label="${esc(U('along'))}"><button type="button" data-ax="0">a</button><button type="button" data-ax="1">b</button><button type="button" data-ax="2">c</button></span>
<button type="button" data-reset>${esc(U('reset'))}</button>
<label class="pick">${esc(U('other'))} <select>${opts}</select></label></div></div>`;
  document.body.appendChild(dlg);
  view=Viewer(dlg.querySelector('svg'),{spin:false});
  dlg.querySelector('.x').onclick=()=>dlg.close();
  dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
  dlg.addEventListener('close',()=>view.spin(false));
  dlg.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{view.st.mode=b.dataset.mode;sync();view.draw()});
  dlg.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{const t=b.dataset.t;if(t==='spin')view.spin(!view.st.spin);else view.st[t]=view.st[t]?0:1;sync();view.draw()});
  dlg.querySelectorAll('[data-ax]').forEach(b=>b.onclick=()=>view.along(+b.dataset.ax));
  dlg.querySelector('[data-reset]').onclick=()=>view.reset();
  dlg.querySelector('select').onchange=e=>show(e.target.value,null);
}
function sync(){
  const m=view.st.m;
  dlg.querySelectorAll('[data-mode]').forEach(b=>{b.setAttribute('aria-pressed',view.st.mode===b.dataset.mode);b.disabled=!m||!m.hasSnap});
  dlg.querySelectorAll('[data-t]').forEach(b=>b.setAttribute('aria-pressed',!!view.st[b.dataset.t]));
  dlg.querySelector('[data-t="cell"]').disabled=!m||!m.E;
  const n=dlg.querySelector('.lat-hint');n.textContent=[note(m||{}),U('hint')].filter(Boolean).join(' ');
}
function show(pk,ctx){
  cur=pk;const p=ICE.PH[pk]||{},lk=latKey(pk);
  dlg.querySelector('#latH').textContent=tr(p.n||{ru:'лёд '+pk,en:'ice '+pk,fr:'glace '+pk,ro:'gheața '+pk}).replace(/^./,c=>c.toUpperCase());
  dlg.querySelector('#latK').textContent=p.kind?tr(ICE.KIND[p.kind]):'';
  dlg.querySelector('#latK').className='lat-k'+(p.ph?' is-ph':'');
  const sel=dlg.querySelector('select');if([...sel.options].some(o=>o.value===pk))sel.value=pk;
  view.set(lk);
  const m=view.st.m;
  dlg.querySelector('svg').setAttribute('aria-label',tr(p.n||'')+' — 3D');
  dlg.querySelector('.lat-legend').innerHTML=m?legend(m):'';
  dlg.querySelector('.lat-info').innerHTML=info(pk,ctx,m);
  sync();
}
ICE.openLat=(pk,ctx)=>{
  if(!dlg)make();
  if(!dlg.open)dlg.showModal();
  dlg.querySelector('.lat-info').textContent=U('load');
  need().then(()=>{show(pk,ctx);view.spin(true);sync();dlg.querySelector('svg').focus({preventScroll:true})})
    .catch(()=>{dlg.querySelector('.lat-info').textContent=U('none')});
};
ICE.latInline=(svg,pk)=>need().then(()=>{const v=Viewer(svg,{spin:true,wheel:false});v.st.cell=0;v.set(latKey(pk));return v});
})();
