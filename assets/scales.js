// Draws the ice scales: an axis with coloured zones, labelled points above it,
// and a list of notes below it; pointing at a point or a note highlights both.
window.ICE=(()=>{
const L=Math.log10,C=299792458;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const sup=n=>String(n).replace(/-/g,'⁻').replace(/\d/g,d=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
const cl=f=>Math.max(0,Math.min(1,f));
const range=(a,b,s,f)=>{const r=[];for(let n=a;n<=b+1e-9;n+=s)r.push(f(n));return r};
// Page language (ru, en, fr) and a picker for {ru,en,fr} texts.
const LANG=(document.documentElement.lang||'ru').slice(0,2);
const tr=o=>o==null?'':typeof o==='object'?(o[LANG]??o.en??o.ru??''):String(o);
const num=v=>LANG==='en'?String(v):String(v).replace('.',',');

// Helpers the data files use to describe axes and ticks.
const u={L,C,sup,range,
  gm:v=>{const b=v/C;return b<1e-4?b*b/2:1/Math.sqrt(1-b*b)-1},
  gb:b=>1/Math.sqrt(1-b*b)-1,
  pa:n=>({0:'1 Па',3:'1 кПа',6:'1 МПа',9:'1 ГПа',12:'1 ТПа'})[n]||('10'+sup(n)+' Па'),
  lg:(a,b)=>v=>(L(v)-L(a))/(L(b)-L(a)),
  lin:(a,b)=>v=>(v-a)/(b-a),
  dec:(a,b,s,unit)=>range(a,b,s,n=>[10**n,(n===0?'1':'10'+sup(n))+unit]),
  deg:(a,b,s)=>range(a,b,s,c=>[c,(c>0?'+':c<0?'−':'')+Math.abs(c)+' °C'])
};

const S={},G=[],on={};
const UI={ph:{ru:'фарма',en:'pharma',fr:'pharma',ro:'farma'},open:{ru:'Нажми, чтобы открыть решётку в 3D',en:'Click to open the lattice in 3D',fr:'Clique pour ouvrir le réseau en 3D',ro:'Clic pentru a deschide rețeaua în 3D'}};

// Which ice lattice a point is about: named in its label or note, else the scale's default, else ordinary ice.
const PHK=['Ih','Ic','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII','XIII','XIV','XV','XVI','XVII','XVIII','XIX','XX','XXI'];
function detect(t){
  let r=/→\s*(?:[Лл][её]д\s+)?(Ih|Ic|[IVX]+)(?![A-Za-z])/.exec(t);
  if(r&&PHK.includes(r[1]))return r[1];
  r=/(?:[Лл][её]д|[Лл]ьд[а-яё]*|[Ii]ces?|[Gg]laces?)\s+(Ih|Ic|Isd|[IVX]+)(?![A-Za-z])/.exec(t);
  if(r){const k=r[1]==='Isd'?'Ic':r[1];if(PHK.includes(k))return k}
  if((r=/(?:^|[^A-Za-z])(VHDA|HDA|LDA|MDA)(?![A-Za-z])/.exec(t)))return r[1];
  if(/аморфн|стеклообразн|стеклован|витрифи|amorph|vitr/i.test(t))return 'LDA';
  if((r=/(?:^|[^A-Za-z])(sII|sI|sH)(?![A-Za-z])/.exec(t)))return r[1];
  if(/ТБАБ|TBAB|тетрабутиламмон|полуклатрат/i.test(t))return 'TBAB';
  if(/суперион|superion/i.test(t))return 'XVIII';
  if((r=/(?:^|[^A-Za-z])(Ih|Isd|Ic)(?![A-Za-z])/.exec(t)))return r[1]==='Isd'?'Ic':r[1];
  return null;
}
const PHARMA=/лиофил|сублимац|криоконсерв|витрифи|криоэлектрон|крио-?ЭМ|вакцин|лекарств|фармац|эмбрион|яйцеклет|сперм|трансплант|хранени[ея] (?:клеток|органов|крови)/i;
function tag(k,m){
  if(m._lat!==undefined)return;
  const mk=(ICE.MARK||{})[k]||{};let ov={};
  for(const pre in mk)if((m.s||'').startsWith(pre))ov=mk[pre];
  const by=ICE.LATBY&&ICE.LATBY[k];
  let l=m.lat||ov.lat||detect(m.s||'')||(/Уран|Нептун/.test(m.s||'')?'XVIII':null)||detect(m.d||'')||(by&&m.v!=null?by(m.v):null)||S[k].lat||(ICE.LATDEF||{})[k]||null;
  if(l&&ICE.hasLat&&!ICE.hasLat(l))l=null;
  m._fb=!l;m._lat=l||'Ih';
  m._ph=m.ph!=null?!!m.ph:ov.ph!=null?!!ov.ph:PHARMA.test((m.s||'')+' '+(m.d||''));
}
// Translation: ICE.TR (from i18n/<lang>.js) replaces the Russian texts by position; ICE.TRU fixes units left over.
function translate(){
  const T=ICE.TR;if(!T)return;
  const fix=v=>{if(v==null)return v;let t=String(v);for(const [a,b] of ICE.TRU||[])t=t.replace(a,b);return t};
  if(T.G)G.forEach((g,i)=>{if(T.G[i])g.t=T.G[i]});
  for(const k in S){
    const s=S[k],t=(T.S||{})[k]||{};
    for(const f of ['nav','h','lede'])if(t[f])s[f]=t[f];
    if(s.more&&t.more)s.more.t=t.more;
    if(s.more&&ICE.HREF)s.more.href=ICE.HREF(s.more.href);
    (s.z||[]).forEach((z,i)=>{z[2]=t.z&&t.z[i]!=null?t.z[i]:fix(z[2])});
    (s.br||[]).forEach((b,i)=>{b.t=t.br&&t.br[i]!=null?t.br[i]:fix(b.t)});
    (s.ticks||[]).forEach((x,i)=>{x[1]=t.t&&t.t[i]!=null?t.t[i]:fix(x[1])});
    s.m.forEach((m,i)=>{const r=t.m&&t.m[i];if(r){m.s=r[0];if(r[1]!=null)m.d=r[1];m.vl=r[2]!=null?r[2]:fix(m.vl)}else m.vl=fix(m.vl)});
  }
}

const cv=document.createElement('canvas').getContext('2d');
const tw=(s,w)=>{cv.font=(w||400)+' 13px Onest, system-ui, sans-serif';return cv.measureText(s).width};

// Puts labels into lanes above the axis, right to left, so that no label
// covers another label or another label's leader line.
function stack(items,W){
  const lanes=[],leads=[];
  items.sort((a,b)=>b.x-a.x);
  for(const it of items){
    let l=it.x-2,r=it.x+6+it.w;
    it.sh=r>W-2;
    if(it.sh){r=W-2;l=r-it.w-2}
    it.l=l;
    let lane=-1;
    for(const strict of [1,0]){
      for(let i=0;i<60&&lane<0;i++){
        const busy=(lanes[i]||[]).some(([a,b])=>a<r+12&&b>l-12);
        const cross=leads.some(([x,j])=>j>i&&x>l-6&&x<r+6);
        const under=strict&&lanes.slice(0,i).some(ln=>ln.some(([a,b])=>it.x>a-4&&it.x<b+4));
        if(!busy&&!cross&&!under)lane=i;
      }
      if(lane>=0)break;
    }
    if(lane<0)lane=lanes.length;
    (lanes[lane]=lanes[lane]||[]).push([l,r]);
    leads.push([it.x,lane]);it.lane=lane;
  }
  return lanes.length;
}

function draw(k){
  const s=S[k],host=document.getElementById('sc-'+k),svg=host.querySelector('svg'),W=host.clientWidth;
  if(!W)return;
  const pad=14,inner=W-2*pad,X=f=>pad+cl(f)*inner,P=v=>X(s.pos(v)),LH=19;
  const ms=s.m.map((m,i)=>({i,th:m.th,ph:m._ph,s:m.s,x:m.p!=null?X(m.p):P(m.v),w:tw(m.s,600)}));
  const nL=stack(ms,W);
  const barT=8+nL*LH+18,barB=barT+22,midY=barT+11;
  let o='';
  const zs=s.z.map(([a,b,t,c])=>{const x1=P(a),x2=P(b);return{x1,x2,t,c,x:(x1+x2)/2,w:tw(t)}});
  for(const z of zs)o+=`<rect x="${z.x1}" y="${barT}" width="${Math.max(1,z.x2-z.x1)}" height="22" fill="var(--z${z.c})"/>`;
  const zin=zs.filter(z=>z.w+14<=z.x2-z.x1),zout=zs.filter(z=>z.t&&z.w+14>z.x2-z.x1);
  for(const z of zin)o+=`<text x="${z.x}" y="${midY}" text-anchor="middle" dominant-baseline="central">${esc(z.t)}</text>`;
  for(const b of s.br||[]){
    const x1=X(b.a),x2=X(b.b),tw2=tw(b.t,600)+12,cx=(x1+x2)/2,hw=Math.max((x2-x1)/2,tw2/2);
    o+=`<rect x="${cx-hw}" y="${barT-2}" width="${hw*2}" height="26" fill="var(--bg)"/><text class="b" x="${cx}" y="${midY}" text-anchor="middle" dominant-baseline="central">${esc(b.t)}</text>`;
  }
  const zl=zout.map(z=>({x:z.x,w:z.w,t:z.t}));
  const nZ=zl.length?stack(zl,W):0;
  const poles=zl.map(z=>z.x);
  const brs=(s.br||[]).map(b=>{const x1=X(b.a),x2=X(b.b),cx=(x1+x2)/2,hw=Math.max((x2-x1)/2,(tw(b.t,600)+12)/2);return[cx-hw,cx+hw]});
  let last=-1e9;
  for(const [x,t] of (s.ticks||[]).map(([v,t])=>[P(v),t]).sort((a,b)=>a[0]-b[0])){
    const w=tw(t),l=x-w/2,r=x+w/2;
    if(l<2||r>W-2||l<last+12)continue;
    if(poles.some(p=>p>l-6&&p<r+6))continue;
    if(brs.some(([a,b])=>x>a-2&&x<b+2))continue;
    o+=`<line x1="${x}" y1="${barB}" x2="${x}" y2="${barB+5}" stroke="var(--mut)"/><text class="t" x="${x}" y="${barB+19}" text-anchor="middle">${esc(t)}</text>`;
    last=r;
  }
  const zTop=barB+30;
  let ln='',tx='';
  for(const z of zl){
    const y=zTop+(z.lane+1)*LH-5;
    ln+=`<line class="zl" x1="${z.x}" y1="${barB}" x2="${z.x}" y2="${z.sh?y+4:y-10}"/>`;
    tx+=`<text class="t zt" x="${z.sh?z.l+2:z.x+6}" y="${y}">${esc(z.t)}</text>`;
  }
  for(const m of ms){
    const y=8+(nL-m.lane)*LH-5,dy=barT-8,c=on[k]===m.i?' on':'';
    ln+=`<g class="m${c}" data-i="${m.i}" tabindex="0" role="button" aria-label="${esc(m.s)}"><line x1="${m.x}" y1="${dy-5}" x2="${m.x}" y2="${m.sh?y+4:y-10}"/><circle class="${m.th?'h':'s'}${m.ph?' p':''}" cx="${m.x}" cy="${dy}" r="4.5" fill="${m.th?'var(--bg)':'var(--ink)'}"/></g>`;
    tx+=`<text class="ml${c}" data-i="${m.i}" x="${m.sh?m.l+2:m.x+6}" y="${y}">${esc(m.s)}</text>`;
  }
  const H=nZ?zTop+nZ*LH+8:barB+30;
  svg.setAttribute('viewBox',`0 0 ${W} ${H}`);svg.setAttribute('height',H);
  svg.innerHTML=o+ln+tx;
}

function setOn(k,i){
  on[k]=i;
  document.querySelectorAll(`#sc-${k} [data-i]`).forEach(g=>g.classList.toggle('on',+g.dataset.i===i));
  document.querySelectorAll(`#nt-${k} li`).forEach(li=>li.classList.toggle('on',+li.dataset.i===i));
}

function section(k,eb){
  const s=S[k];
  return `<div class="wrap">${eb?`<p class="eyebrow">${esc(eb)}</p>`:''}<h2>${esc(s.h)}</h2><p class="lede">${esc(s.lede)}</p>`+
    (s.more?`<p><a class="more" href="${esc(s.more.href)}">${esc(s.more.t)}</a></p>`:'')+
    `<div class="sc" id="sc-${k}"><svg role="img" aria-label="${esc(s.nav||s.h)}"></svg></div><ul class="notes" id="nt-${k}"></ul></div>`;
}

// Builds the page: groups into sections and a grouped menu, then every
// [data-scale] placeholder into a scale with its notes.
function render(){
  for(const k in S)S[k].m.forEach(m=>tag(k,m));
  translate();
  const main=document.querySelector('[data-groups]');
  if(main)main.innerHTML=G.map(g=>g.ks.filter(k=>S[k]).map(k=>`<section id="${k}" data-scale="${k}" data-eb="${esc(g.t)}"></section>`).join('')).join('');
  const nav=document.querySelector('nav[data-nav]');
  if(nav)nav.innerHTML=G.map(g=>`<div class="ng"><span>${esc(g.t)}</span>${g.ks.filter(k=>S[k]).map(k=>`<a href="#${k}">${esc(S[k].nav)}</a>`).join('')}</div>`).join('');
  const ks=[];
  document.querySelectorAll('[data-scale]').forEach(sec=>{
    const k=sec.dataset.scale;
    if(!S[k])return;
    sec.classList.add('band');
    if(!sec.id)sec.id=k;
    sec.innerHTML=section(k,sec.dataset.eb);
    ks.push(k);
  });
  for(const k of ks){
    const s=S[k],ul=document.getElementById('nt-'+k),host=document.getElementById('sc-'+k);
    const rows=s.m.map((m,i)=>({m,i,f:m.p!=null?m.p:s.pos(m.v)})).sort((a,b)=>a.f-b.f);
    ul.innerHTML=rows.map(({m,i})=>`<li data-i="${i}" tabindex="0" role="button" title="${esc(tr(UI.open))}" class="${[m.th?'th':'',m._ph?'ph':''].join(' ').trim()}"><span class="v">${esc(m.vl||'')}</span><span><b>${esc(m.s)}</b>${m._ph?` <span class="tag">${esc(tr(UI.ph))}</span>`:''}${m.d?' — '+esc(m.d):''}</span></li>`).join('');
    const pick=e=>{const g=e.target.closest('[data-i]');if(g)setOn(k,+g.dataset.i)};
    const open=e=>{const g=e.target.closest('[data-i]');if(!g||!ICE.openLat)return;const i=+g.dataset.i,m=s.m[i];setOn(k,i);ICE.openLat(m._lat,{pt:m.s+(m.vl?' · '+m.vl:''),fb:m._fb})};
    for(const el of [host,ul]){
      el.addEventListener('pointerover',pick);
      el.addEventListener('focusin',pick);
      el.addEventListener('click',open);
      el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open(e)}});
      el.addEventListener('pointerleave',()=>setOn(k,-1));
    }
  }
  const drawAll=()=>{for(const k of ks)draw(k)};
  const ro=new ResizeObserver(drawAll);
  for(const k of ks)ro.observe(document.getElementById('sc-'+k));
  // The sections only exist now, so jump to the linked one ourselves, and again once fonts change the heights.
  const goHash=()=>{const t=location.hash&&document.getElementById(decodeURIComponent(location.hash.slice(1)));if(t)t.scrollIntoView()};
  drawAll();goHash();
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{drawAll();goHash()});
  return ks.length;
}

return {u,S,G,render,lang:LANG,tr,num,detect};
})();
