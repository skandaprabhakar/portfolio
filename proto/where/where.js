/* @where: create, card, share start, details, places (map + fair ranking), pick, event, simulation */
'use strict';
const VPHOTO={},VREAL={}; // kind -> [urls], filled by photos.js when present
const KM_RATE=3.6, KM_RATE_PEAK=4.3; // min per km: TomTom Traffic Index 2025, Bengaluru avg 36:09 per 10 km; weekday peak 41–45 min per 10 km
const POOL={football:['football'],cricket:['cricket'],badminton:['badminton'],cafe:['cafe'],food:['food'],movie:['movie'],meet:['cafe','food']};
const proj=(lat,lon)=>({x:(lon-MAP.lon0)*MAP.kx,y:(MAP.lat0-lat)*MAP.ky});
const hav=(a,b)=>{const R=6371,dl=(b.lat-a.lat)*Math.PI/180,dn=(b.lon-a.lon)*Math.PI/180,s=Math.sin(dl/2)**2+Math.cos(a.lat*Math.PI/180)*Math.cos(b.lat*Math.PI/180)*Math.sin(dn/2)**2;return 2*R*Math.asin(Math.sqrt(s))};
const venue=id=>D.venues.find(v=>v.id===id);

/* ---------- map base (one copy, reused through <use>) ---------- */
(function(){
 const g=MAP.g,sp=(d,c,w,ex='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${ex}/>`;
 const s=`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><g id="mapbase"><rect width="${MAP.w}" height="${MAP.h}" fill="#f3f1ec"/>
 <path d="${g.park}" fill="#d3ebc5"/><path d="${g.water}" fill="#a9d3f1"/>${sp(g.rail,'#c9c2b6',2.2,'stroke-dasharray="7 5"')}
 ${sp(g.ter,'#fff',3)}${sp(g.sec,'#dcd8d0',6.5)}${sp(g.sec,'#fff',4.5)}${sp(g.pri,'#d8cfbf',8)}${sp(g.pri,'#fff',6)}
 ${sp(g.trunk,'#e9c27a',9)}${sp(g.trunk,'#fbe0a1',7)}${sp(g.mot,'#e3a95a',10)}${sp(g.mot,'#f7c978',8)}${sp(g.metro,'#8e5bd6',3,'stroke-dasharray="10 6" opacity=".7"')}</g></defs></svg>`;
 document.addEventListener('DOMContentLoaded',()=>document.body.insertAdjacentHTML('afterbegin',s));
})();
const labelsSVG=()=>MAP.labels.map(([n,x,y,t])=>`<text x="${x}" y="${y}" class="${t}">${esc(n)}</text>`).join('');
function miniMap(lat,lon,hgt,wid,{zoom=.55,pin=true,ps=1,dot=false}={}){
 const p=proj(lat,lon),w=wid/zoom,hh=hgt/zoom;
 return `<svg viewBox="${p.x-w/2} ${p.y-hh/2} ${w} ${hh}" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" style="display:block"><use href="#mapbase"/>
 ${dot?`<g transform="translate(${p.x},${p.y}) scale(${1/zoom})"><circle r="13" fill="#25d366" opacity=".18"/><circle r="6.5" fill="#1da053" stroke="#fff" stroke-width="2.5"/></g>`:pin?`<g transform="translate(${p.x},${p.y+(ps<1?12*ps/zoom:0)}) scale(${ps/zoom})"><path d="M0 0c-9-10-15-17-15-24a15 15 0 0 1 30 0c0 7-6 14-15 24z" fill="#25d366" stroke="#fff" stroke-width="2"/><circle cy="-24" r="5.5" fill="#fff"/></g>`:''}</svg>`;
}
/* interactive map: pan, wheel, pinch */
function mapView(box,{onMove,avoid}={}){
 box.insertAdjacentHTML('afterbegin',`<svg class="base" width="${MAP.w}" height="${MAP.h}" viewBox="0 0 ${MAP.w} ${MAP.h}"><use href="#mapbase"/>
 <g class="lbs" fill="#7d7a74" font-weight="500" paint-order="stroke" stroke="#f3f1ec" stroke-width="4" style="text-transform:uppercase" text-anchor="middle">${labelsSVG()}</g></svg>
 <div class="pins"></div><div class="mapattr">© OpenStreetMap contributors</div>`);
 const svg=box.querySelector('svg.base'),pins=box.querySelector('.pins'),lbs=svg.querySelector('.lbs');
 const T={s:.3,tx:0,ty:0};let items=[];
 // labels like Apple Maps: few, never overlapping; bigger areas win, the rest appear as you zoom in
 const RK={suburb:0,quarter:1,neighbourhood:2};const LB=[...lbs.querySelectorAll('text')].map((el,i)=>{const [n,x,y,t]=MAP.labels[i];return {el,n,x,y,r:RK[t]??3,i}}).sort((a,b)=>a.r-b.r||a.n.length-b.n.length);
 const declutter=(W,H)=>{const FS=10,got=avoid?avoid(W,H).slice():[];LB.forEach(L=>{const sx=T.tx+L.x*T.s,sy=T.ty+L.y*T.s,w=L.n.length*FS*.72+10,bx=[sx-w/2-8,sy-FS-6,sx+w/2+8,sy+6];
   const ok=bx[0]>-2&&bx[2]<W+2&&bx[1]>-2&&bx[3]<H+2&&!(L.r>0&&T.s<.4)&&!got.some(g=>bx[0]<g[2]&&bx[2]>g[0]&&bx[1]<g[3]&&bx[3]>g[1]);if(ok)got.push(bx);L.el.style.display=ok?'':'none'})};
 const apply=()=>{const W=box.offsetWidth,H=box.offsetHeight;
  if(W&&H){const sm=Math.max(W/MAP.w,H/MAP.h);if(T.s<sm)T.s=sm;T.tx=Math.min(0,Math.max(W-MAP.w*T.s,T.tx));T.ty=Math.min(0,Math.max(H-MAP.h*T.s,T.ty))} // never show past the map's edge
  svg.style.transform=`translate(${T.tx}px,${T.ty}px) scale(${T.s})`;lbs.setAttribute('font-size',(10/T.s).toFixed(1));lbs.setAttribute('stroke-width',(3/T.s).toFixed(1));lbs.setAttribute('letter-spacing',(.8/T.s).toFixed(2));
  if(W&&H)declutter(W,H);items.forEach(it=>{it.el.style.left=(T.tx+it.x*T.s)+'px';it.el.style.top=(T.ty+it.y*T.s)+'px';if(it.r){it.el.style.width=it.el.style.height=(2*it.r*T.s)+'px';it.el.style.marginLeft=it.el.style.marginTop=(-it.r*T.s)+'px'}});onMove&&onMove(T)};
 const api={T,apply,
  add(el,x,y,r){pins.appendChild(el);const it={el,x,y,r};items.push(it);return it},
  clear(){items=[];pins.innerHTML=''},
  fit(pts,{top=120,bottom=80,side=40,max=1.1}={}){if(!pts.length)return;const W=box.offsetWidth||440,H=box.offsetHeight||470;
   const xs=pts.map(p=>p.x),ys=pts.map(p=>p.y),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
   T.s=Math.max(.12,Math.min(max,(W-2*side)/Math.max(60,x1-x0),(H-top-bottom)/Math.max(60,y1-y0)));
   T.tx=W/2-(x0+x1)/2*T.s;T.ty=top+(H-top-bottom)/2-(y0+y1)/2*T.s;apply()},
  center(){const W=box.offsetWidth,H=box.offsetHeight;return {x:(W/2-T.tx)/T.s,y:(H*.44-T.ty)/T.s}},
  animate(to,ms=500){const f={...T};const t0=performance.now();const step=t=>{const k=Math.min(1,(t-t0)/ms),e=1-Math.pow(1-k,3);T.s=f.s+(to.s-f.s)*e;T.tx=f.tx+(to.tx-f.tx)*e;T.ty=f.ty+(to.ty-f.ty)*e;apply();if(k<1)requestAnimationFrame(step)};requestAnimationFrame(step)}};
 const pts=new Map();let last=null;
 box.addEventListener('pointerdown',e=>{if(e.target.closest('.mpin,button'))return;pts.set(e.pointerId,{x:e.clientX,y:e.clientY});try{box.setPointerCapture(e.pointerId)}catch(_){}last=null;box.classList.add('drag')});
 box.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;const k=box.getBoundingClientRect().width/box.offsetWidth;const p=pts.get(e.pointerId);
  if(pts.size===1){T.tx+=(e.clientX-p.x)/k;T.ty+=(e.clientY-p.y)/k;pts.set(e.pointerId,{x:e.clientX,y:e.clientY});apply()}
  else{pts.set(e.pointerId,{x:e.clientX,y:e.clientY});const [a,b]=[...pts.values()];const d=Math.hypot(a.x-b.x,a.y-b.y);
   if(last){const r=box.getBoundingClientRect(),cx=((a.x+b.x)/2-r.left)/k,cy=((a.y+b.y)/2-r.top)/k;zoomAt(cx,cy,d/last)}last=d}});
 const up=e=>{pts.delete(e.pointerId);last=null;if(!pts.size){box.classList.remove('drag');onMove&&onMove(T,true)}};
 box.addEventListener('pointerup',up);box.addEventListener('pointercancel',up);
 const zoomAt=(cx,cy,f)=>{const ns=Math.max(.1,Math.min(2.5,T.s*f));f=ns/T.s;T.tx=cx-(cx-T.tx)*f;T.ty=cy-(cy-T.ty)*f;T.s=ns;apply()};
 box.addEventListener('wheel',e=>{e.preventDefault();const r=box.getBoundingClientRect(),k=r.width/box.offsetWidth;zoomAt((e.clientX-r.left)/k,(e.clientY-r.top)/k,Math.exp(-e.deltaY*.0018));clearTimeout(api.wt);api.wt=setTimeout(()=>onMove&&onMove(T,true),200)},{passive:false});
 box.addEventListener('dblclick',e=>{const r=box.getBoundingClientRect(),k=r.width/box.offsetWidth;const to={s:Math.min(2.5,T.s*2)};const cx=(e.clientX-r.left)/k,cy=(e.clientY-r.top)/k;to.tx=cx-(cx-T.tx)*(to.s/T.s);to.ty=cy-(cy-T.ty)*(to.s/T.s);api.animate(to,350)});
 return api;
}
const pinSVG=(n,g)=>`<svg viewBox="0 0 34 42"><path d="M17 41C7 30 1 23 1 16a16 16 0 0 1 32 0c0 7-6 14-16 25z" fill="${g?'#1daa61':'#111'}" stroke="#fff" stroke-width="2"/></svg><b>${n}</b>`;

/* ---------- starts ---------- */
function startOptions(k){const p=D.people[k];const altIc=p.alt.t==='Office'?I.work:p.alt.t==='Gym'?I.gym:I.school;
 return [{type:'cur',l:'Current location',sub:'Near '+p.home.l,ic:I.locarrow},{type:'home',l:'Home',sub:p.home.l,ic:I.home},{type:'alt',l:p.alt.t,sub:p.alt.l,ic:altIc},{type:'map',l:'Pick on map',sub:'Drop a pin on an area',ic:I.map}]}
/* what friends see: an area name (never a spot), or nothing; others' times rounded to 5 min so nobody can be triangulated */
const R5=m=>Math.max(5,Math.round(m/5)*5);
/* someone far off (a wrong pin, or genuinely across town) shouldn't drag every place toward them: if their best possible trip is way longer than everyone else's, leave them out of the fairness maths and tell them */
function farOff(){return [];/* everyone counts, even someone far away (user, 16 Dec) */const W=S.W,ks=sharedKeys();if(ks.length<3)return [];const pool=D.venues.filter(v=>v.k.some(k=>POOL[W.kind].includes(k)));
 const best=ks.map(k=>[k,Math.min(...pool.map(v=>trip(v,k).min))]),srt=best.map(b=>b[1]).sort((a,b)=>a-b),med=srt[Math.floor(srt.length/2)];
 return best.filter(([,m])=>m>med*2&&m-med>=25).map(([k])=>k)}
const startLabel=s=>s?(s.type==='cur'?'Current location':s.type==='map'?(s.vid?s.l:'Pinned area · '+s.sub):s.l+' · '+s.sub):'';
const startPt=(k,s)=>s.type==='map'?{lat:s.lat,lon:s.lon}:s.type==='alt'?D.people[k].alt:D.people[k].home;
function trip(v,k){
 const W=S.W,r=W.resp[k];if(!r||r.st!=='shared'||!r.start)return null;const s=r.start;/* starts are wiped when an @where ends */let km,ff;
 if(s.type==='map'){km=hav(s,v)*1.35;ff=km*1.9}else{const key=k+(s.type==='alt'?'2':'');km=v.km[key];ff=v.ff[key]}
 const rate=W.when&&W.when.peak?KM_RATE_PEAK:KM_RATE;return {km:Math.round(km*10)/10,min:Math.max(3,Math.round(Math.max(ff,km*rate)))};
}
const sharedKeys=()=>Object.entries(S.W.resp).filter(([,r])=>r.st==='shared').map(([k])=>k);
const allIn=()=>[...S.W.invited,...S.W.outside];

/* ---------- ranking ---------- */
function rankVenues(filter,unit,forK,keep){
 const W=S.W,ks=sharedKeys(),far=farOff(),pool=D.venues.filter(v=>v.k.some(k=>POOL[W.kind].includes(k)));
 const val=t=>unit==='km'?t.km:t.min;
 let L=pool.map(v=>{const ts=ks.map(k=>({k,...trip(v,k)})).filter(t=>t.min!=null);const tf=ts.filter(t=>!far.includes(t.k)),vs=tf.map(val);
  return {v,ts,max:Math.max(...vs),min:Math.min(...vs),spread:Math.max(...vs)-Math.min(...vs),total:Math.round(vs.reduce((a,b)=>a+b,0)*10)/10,
   tmin:Math.min(...tf.map(t=>t.min)),tmax:Math.max(...tf.map(t=>t.min))}});
 const md=a=>{a=[...a].sort((p,q)=>p-q);const n=a.length;return n?(n%2?a[(n-1)/2]:(a[n/2-1]+a[n/2])/2):0};
 L.forEach(x=>{const tf=x.ts.filter(t=>!far.includes(t.k));x.lo=R5(x.tmin);x.hi=R5(x.tmax);x.g=x.hi-x.lo;x.med=md(tf.map(t=>t.min));
  const kk=tf.map(t=>t.km);x.klo=Math.max(1,Math.round(Math.min(...kk)));x.khi=Math.max(1,Math.round(Math.max(...kk)));x.kg=x.khi-x.klo;x.kmed=md(kk)}); // distance ranges, for the Distance switch
 const best=Math.min(...L.map(x=>x.max)),slack=unit==='km'?2.5:10;
 if(filter==='fair'){ // fairest = smallest range (gap between the shortest and longest trip, as shown on the card);
  // ties → shorter longest trip → more people closer (median). A place only competes if its longest trip is within 10 min of the best place's, so "far for everyone" never wins.
  const ok=x=>x.max<=best+slack,K=unit==='km',G=x=>K?x.kg:x.g,HI=x=>K?x.khi:x.hi,ME=x=>K?x.kmed:x.med;L.sort((a,b)=>(ok(b)-ok(a))||(ok(a)?(G(a)-G(b)||HI(a)-HI(b)||ME(a)-ME(b)):(a.max-b.max)))}
 else if(filter==='for'){ // easier for one or more people: shortest worst trip among them, only among places still fair for everyone
  const fk=[].concat(forK||[]),mine=x=>fk.map(k=>{const t=x.ts.find(t=>t.k===k);return t?val(t):999}),sc=x=>Math.max(...mine(x)),sm=x=>mine(x).reduce((a,b)=>a+b,0);
  L=L.filter(x=>x.max<=best+slack).sort((a,b)=>sc(a)-sc(b)||sm(a)-sm(b)||a.max-b.max)}
 L.best=best;const top=L.slice(0,12);if(keep)L.forEach(x=>{if(keep.includes(x.v.id)&&!top.includes(x))top.push(x)});return top;
}
function aiLine(x,i,L,filter,me,forLbl,unit){
 if(unit==='km'&&i===0&&filter==='fair'){const y=L[1];let t=`Smallest distance range: everyone is ${x.klo}–${x.khi} km away, ${x.kg} km apart.`;if(y&&y.kg===x.kg)t+=` Same range as ${y.v.n}, but ${y.khi>x.khi?`the longest trip here is ${y.khi-x.khi} km shorter`:`more of you are closer`}.`;else if(y)t+=` The next place is ${y.kg-x.kg} km wider.`;
  t=t.replace(/([0-9]) (min|km)/g,'$1\u00a0$2');return `<div class="ai"><span class="orb">${META}</span><div>${t}<small>Meta AI · Based on trip times and distances only</small></div></div>`}
 const n=x.ts.length,lo=R5(x.tmin),hi=R5(x.tmax),top=R5(L[0].tmax),nx=L[1]?R5(L[1].tmax):null;let s;
 if(i===0&&filter==='fair'){const y=L[1];s=`Smallest range: everyone is ${lo}–${hi} min away, ${hi-lo} min apart.`;
  if(y&&y.g===x.g)s+=` Same range as ${y.v.n}, but ${y.hi>x.hi?`the longest trip here is ${y.hi-x.hi} min shorter`:`more of you are closer`}.`;
  else if(y)s+=` The next place is ${y.g-x.g} min wider.`}
 else if(i===0&&filter==='for')s=`Shortest trip${/ and |,|\+|people/.test(forLbl||'people')?'s':''} for ${forLbl||'the people you chose'}. Everyone else stays under ${hi} min.`;
 else if(hi-lo<=5)s=`Very even. Everyone is ${lo}–${hi} min away.`;
 else if(hi-top>=10)s=`One long trip here (about ${hi} min), ${hi-top} min more than the top pick.`;
 else s=`Everyone is ${lo}–${hi} min away.`;
 if(me){if(me.min<=x.tmin+2)s+=` One of your shortest trips${i===0&&filter==='for'?' too':''}.`;else if(me.min>=x.tmax-2&&n>2)s+=` You’d have one of the longer trips.`}
 s=s.replace(/([0-9]) (min|km)/g,'$1\u00a0$2');return `<div class="ai"><span class="orb">${META}</span><div>${s}<small>Meta AI · Based on trip times and distances only</small></div></div>`;
}
const venueTags=(v,kind)=>{const m={Football:'⚽ Football','Box cricket':'🏏 Box cricket',Badminton:'🏸 Badminton',Futsal:'⚽ Futsal','Cricket nets':'🏏 Nets',Pickleball:'🏓 Pickleball'};
 if(v.sp&&v.sp.length){const first={football:'Football',cricket:'Box cricket',badminton:'Badminton'}[kind];return [...v.sp].sort((a,b)=>(b===first)-(a===first)).map(s=>m[s]||s).slice(0,3)}
 if(v.k.includes('movie'))return ['🎬 Cinema'];if(v.k.includes('cafe'))return ['☕ Café'+(v.cu?' · '+v.cu.split(';')[0].replace(/_/g,' '):'')];return ['🍽️ Restaurant'+(v.cu?' · '+v.cu.split(';')[0].replace(/_/g,' '):'')]};
function venueBg(v){if(VREAL[v.id])return `url('img/venues/${v.id}.jpg')`;if(v.k.includes('football'))return `url('img/vph.svg')`; // real turf photo; a turf with no real photo (RSH) gets a plain placeholder
 const k=(S.W&&v.k.includes(S.W.kind)&&VPHOTO[S.W.kind])?S.W.kind:v.k.find(z=>VPHOTO[z]);if(k){const a=VPHOTO[k];let hsh=0;for(const ch of v.id)hsh=hsh*31+ch.charCodeAt(0);return `url('${a[Math.abs(hsh)%a.length]}')`}
 const kind=v.k[0],e={football:'⚽',cricket:'🏏',badminton:'🏸',cafe:'☕',food:'🍽️',movie:'🎬'}[kind],c={football:['#4cc27d','#16753f'],cricket:['#6fbf73','#2b6e3a'],badminton:['#6aa7f0','#2856a8'],cafe:['#c99a6b','#7a4f2c'],food:['#f0a35e','#b0502a'],movie:['#7d6bd6','#352b80']}[kind];
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="400" height="160"><defs><linearGradient id="g" x2="1" y2="1"><stop stop-color="${c[0]}"/><stop offset="1" stop-color="${c[1]}"/></linearGradient></defs><rect width="400" height="160" fill="url(#g)"/><text x="330" y="120" font-size="90" opacity=".9" text-anchor="middle">${e}</text></svg>`;
 return `url('data:image/svg+xml,${encodeURIComponent(svg)}')`}

/* ---------- create ---------- */
function whenPresets(){return [
 {id:'none',label:'Not set'},
 {...whenFrom(isoOf(nextDow(0))),id:'sun7',label:'Sun 7 AM'},
 {...whenFrom(isoOf(nextDow(6))),id:'sat7',label:'Sat 7 AM'},
 {id:'tod8',label:'Today 8 PM',full:'Today · 8:00 PM',day:'Today',time:'8:00 PM',peak:true},
 {id:'custom',label:'Pick…'}]}
function whenFrom(dtLocal){const d=new Date(dtLocal);if(isNaN(d))return null;const days=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],mo=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
 const hr=d.getHours(),wk=d.getDay()>0&&d.getDay()<6,peak=wk&&((hr>=8&&hr<11)||(hr>=17&&hr<21));const t=fmt(hr*60+d.getMinutes());
 return {id:'custom',iso:dtLocal,label:`${days[d.getDay()]} ${t}`,full:`${days[d.getDay()]}, ${d.getDate()} ${mo[d.getMonth()]} · ${t}`,day:`${days[d.getDay()]}, ${d.getDate()} ${mo[d.getMonth()]}`,time:t,peak}}
/* "Time to be there" — WhatsApp's own event date/time pattern (from Skanda's recording, 15 Dec): date pill opens an inline calendar,
   month title opens a month/year wheel, time pill opens an hour/minute/AM-PM wheel; everything below glides down */
const MONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'];
const p2=n=>String(n).padStart(2,'0'),fmtHM=d=>`${d.getHours()%12||12}:${p2(d.getMinutes())} ${d.getHours()<12?'AM':'PM'}`;
function wheelCol(items,idx,onPick,cls='',dis=null,o={}){const R=32,el=document.createElement('div');el.className='whc '+cls;el.innerHTML=items.map((t,j)=>`<div class="whi${dis&&dis(j)?' dis':''}">${t}</div>`).join('');
 const kids=el.children;let tm,ready=0,lo=0,hi=-1,cur=-1,raf=0;
 el._paint=()=>[...kids].forEach((c,j)=>c.classList.toggle('dis',!!(dis&&dis(j))));
 // iOS drum: rows near the middle are full size; further rows tilt away, shrink and fade (only the visible window is styled)
 const drum=()=>{raf=0;const p=el.scrollTop/R,a=Math.max(0,Math.floor(p)-6),b=Math.min(kids.length-1,Math.ceil(p)+6);
  for(let j=lo;j<=hi;j++)if(j<a||j>b){kids[j].style.transform='';kids[j].style.opacity=''}
  for(let j=a;j<=b;j++){const d=j-p,ad=Math.min(Math.abs(d),4);kids[j].style.transform=`rotateX(${-d*20}deg) scale(${1-ad*.07})`;kids[j].style.opacity=String(Math.max(0,1-ad*.24))}
  lo=a;hi=b;const i=Math.max(0,Math.min(items.length-1,Math.round(p)));if(i!==cur){if(cur>=0&&kids[cur])kids[cur].classList.remove('on');kids[i].classList.add('on');cur=i;ready&&o.onMove&&o.onMove(i)}};
 el._go=(i,smooth)=>{if(smooth)el.scrollTo({top:i*R,behavior:'smooth'});else{el.scrollTop=i*R;drum()}};
 requestAnimationFrame(()=>{el.scrollTop=idx*R;drum();setTimeout(()=>ready=1,60)});
 el.addEventListener('scroll',()=>{if(!raf)raf=requestAnimationFrame(drum);if(!ready)return;clearTimeout(tm);tm=setTimeout(()=>{const i=Math.max(0,Math.min(items.length-1,Math.round(el.scrollTop/R)));
   if(dis&&dis(i)){let k=-1;for(let d=1;d<items.length;d++){if(i+d<items.length&&!dis(i+d)){k=i+d;break}if(i-d>=0&&!dis(i-d)){k=i-d;break}}if(k>=0)el.scrollTo({top:k*R,behavior:'smooth'});return} // like iOS: a greyed row springs back to the first allowed one
   if(o.loop){const P=o.loop,mid=Math.floor(items.length/P/2)*P+(i%P);if(Math.abs(mid-i)>=P){el.scrollTop=mid*R;drum();onPick(mid);return}} // endless wheel: quietly re-centre on the same value
   onPick(i)},140)});
 el.addEventListener('click',e=>{const c=e.target.closest('.whi');if(c)el.scrollTo({top:[...kids].indexOf(c)*R,behavior:'smooth'})});return el}
function mountWhen(el,st){
 const wp=st.wp||(st.wp=(()=>{const n=nextHour();return {on:!!st.when,d:n,open:null,vy:n.getFullYear(),vm:n.getMonth()}})());
 const clamp=()=>{if(wp.d<TODAY0)wp.d=new Date(TODAY0.getFullYear(),TODAY0.getMonth(),TODAY0.getDate(),wp.d.getHours(),wp.d.getMinutes());if(wp.d<new Date())wp.d=nextHour()}; // never an arrive-by time that has already passed
 const sync=()=>{const d=wp.d;setTimeout(()=>st._onWhen&&st._onWhen());st.when=wp.on?whenFrom(`${d.getFullYear()}-${p2(d.getMonth()+1)}-${p2(d.getDate())}T${p2(d.getHours())}:${p2(d.getMinutes())}`):null;
  el.querySelector('.wdp').textContent=`${d.getDate()} ${MONTHS[d.getMonth()].slice(0,3)} ${d.getFullYear()}`;el.querySelector('.wtp').textContent=fmtHM(d);
  el.querySelector('.wdp').classList.toggle('act',wp.open==='cal'||wp.open==='my');el.querySelector('.wtp').classList.toggle('act',wp.open==='time')};
 el.innerHTML=`<div class="grow ${wp.on?'open':''}" id="wwg"><div><div class="it">Arrive by<span class="v wpills"><button class="tag g wdp"></button><button class="tag g wtp"></button></span></div>
  <div class="grow" id="wcal"><div><div class="wpk"></div><div class="wokr"><button class="wok" aria-label="Done"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></button></div></div></div><div class="grow" id="wtim"><div><div class="wpk"><div class="whs"><i></i></div></div><div class="wokr"><button class="wok" aria-label="Done"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></button></div></div></div></div></div>
  <div class="it"><span>Add a time</span><span class="sw ${wp.on?'on':''}" data-act="won"></span></div>`;
 const cal=el.querySelector('#wcal .wpk'),tim=el.querySelector('#wtim .whs');
 const drawCal=(anim)=>{const y=wp.vy,m=wp.vm,first=new Date(y,m,1).getDay(),n=new Date(y,m+1,0).getDate(),atMin=y===TODAY0.getFullYear()&&m===TODAY0.getMonth(),my=wp.open==='my';
  if(!cal.querySelector('.calh')){cal.innerHTML=`<div class="calh"><button class="calm"><b></b><span class="chev">›</span></button><button class="calar" data-mv="-1">‹</button><button class="calar" data-mv="1">›</button></div><div class="calb"></div>`;
   cal.querySelector('.calm').onclick=()=>{wp.open=wp.open==='my'?'cal':'my';sync();drawCal(true)};
   cal.querySelectorAll('[data-mv]').forEach(a=>a.onclick=()=>{if(a.classList.contains('dis')||wp.open==='my')return;const t=new Date(wp.vy,wp.vm+ +a.dataset.mv,1);wp.vy=t.getFullYear();wp.vm=t.getMonth();drawCal()})}
  const hd=cal.querySelector('.calh'),body=cal.querySelector('.calb');hd.querySelector('.calm b').textContent=`${MONTHS[m]} ${y}`;hd.querySelector('.calm').classList.toggle('act',my);hd.classList.toggle('my',my);
  hd.querySelector('[data-mv="-1"]').classList.toggle('dis',atMin);
  let html;
  if(my){body.innerHTML='<div class="whs"><i></i></div>';const ws=body.querySelector('.whs'),Y0=TODAY0.getFullYear(),M0=TODAY0.getMonth(),YRS=[...Array(10000)].map((_,i)=>i+1),YMAX=4001,REP=21,MID=10;
   const ML=[...Array(12*REP)].map((_,i)=>MONTHS[i%12]); // months loop, like the iOS wheel
   const setHead=()=>{hd.querySelector('.calm b').textContent=`${MONTHS[wp.vm]} ${wp.vy}`};
   const apply=()=>{wp.d=new Date(wp.vy,wp.vm,Math.min(wp.d.getDate(),new Date(wp.vy,wp.vm+1,0).getDate()),wp.d.getHours(),wp.d.getMinutes());clamp();sync();setHead()};
   const mc=wheelCol(ML,MID*12+m,i=>{wp.vm=i%12;apply()},'wm',j=>wp.vy===Y0&&j%12<M0||wp.vy<Y0,{loop:12});
   const yc=wheelCol(YRS,YRS.indexOf(y),i=>{wp.vy=YRS[i];if(wp.vy===Y0&&wp.vm<M0){wp.vm=M0;mc.scrollTo({top:(MID*12+M0)*32,behavior:'smooth'})}apply();mc._paint()},'wy',j=>YRS[j]<Y0||YRS[j]>YMAX);
   ws.appendChild(mc);ws.appendChild(yc)}
  else{let cells='';for(let i=0;i<first;i++)cells+='<span></span>';
   for(let dd=1;dd<=n;dd++){const dt=new Date(y,m,dd),past=dt<TODAY0,isT=+dt===+TODAY0,sel=wp.d.getFullYear()===y&&wp.d.getMonth()===m&&wp.d.getDate()===dd;
    cells+=`<button class="cd ${past?'past':''} ${isT?'today':''} ${sel?'sel':''}" data-d="${dd}" ${past?'disabled':''}>${dd}</button>`}
   body.innerHTML=`<div class="calg"><b>SUN</b><b>MON</b><b>TUE</b><b>WED</b><b>THU</b><b>FRI</b><b>SAT</b>${cells}</div>`;
   body.querySelectorAll('.cd[data-d]').forEach(c=>c.onclick=()=>{wp.d=new Date(y,m,+c.dataset.d,wp.d.getHours(),wp.d.getMinutes());clamp();sync();drawCal()})}
  if(anim){body.classList.remove('xf');void body.offsetWidth;body.classList.add('xf')}};
 const drawTime=()=>{tim.querySelectorAll('.whc').forEach(x=>x.remove());const d=wp.d,RH=21,RM=21,MIDH=10,MIDM=10;
  const H=[...Array(24*RH)].map((_,i)=>(i%12)||12),M=[...Array(60*RM)].map((_,i)=>p2(i%60));
  let h24=d.getHours(),mi=d.getMinutes();
  const set=()=>{wp.d=new Date(wp.d.getFullYear(),wp.d.getMonth(),wp.d.getDate(),h24,mi);sync()};
  const isToday=()=>+new Date(wp.d.getFullYear(),wp.d.getMonth(),wp.d.getDate())===+TODAY0,now=()=>new Date();
  const hDis=j=>isToday()&&(j%24)<now().getHours(),mDis=j=>isToday()&&h24===now().getHours()&&(j%60)<now().getMinutes(); // past times today are greyed and spring forward, like iOS minimumDate
  let ap;const hc=wheelCol(H,MIDH*24+h24,i=>{h24=i%24;mc._paint();const ci=Math.round(mc.scrollTop/32);if(mDis(ci)){if(now().getMinutes()===59){hc._go(Math.round(hc.scrollTop/32)+1,true);return}const k=ci-(ci%60)+now().getMinutes()+1;mc._go(k,true);mi=k%60}set()},'wh',hDis,{loop:24,onMove:i=>{const pm=(i%24)>=12;if(ap&&ap._pm!==pm){ap._pm=pm;ap._go(pm?1:0,true)}}}); // AM/PM flips as the hours roll past 12, like iOS
  const mc=wheelCol(M,MIDM*60+mi,i=>{mi=i%60;set()},'wmi',mDis,{loop:60});
  ap=wheelCol(['AM','PM'],h24>=12?1:0,i=>{const pm=i===1;ap._pm=pm;const cur=Math.round(hc.scrollTop/32);h24=cur%24;if((h24>=12)!==pm){hc._go(cur+(pm?12:-12),true);h24=(h24+12)%24}set()},'wap');ap._pm=h24>=12;
  tim.appendChild(hc);tim.appendChild(mc);tim.appendChild(ap)};
 const show=()=>{el.querySelector('#wwg').classList.toggle('open',wp.on);el.querySelector('#wcal').classList.toggle('open',wp.on&&(wp.open==='cal'||wp.open==='my'));el.querySelector('#wtim').classList.toggle('open',wp.on&&wp.open==='time');sync()};
 el.querySelector('.wdp').onclick=()=>{const was=wp.open==='cal'||wp.open==='my';wp.open=was?null:'cal';if(!was){wp.vy=wp.d.getFullYear();wp.vm=wp.d.getMonth();drawCal()}show()};
 el.querySelector('.wtp').onclick=()=>{wp.open=wp.open==='time'?null:'time';if(wp.open==='time')drawTime();show()};
 el.querySelectorAll('.wok').forEach(b=>b.onclick=e=>{e.stopPropagation();wp.open=null;show()}); // the green tick confirms and closes the picker
 el.querySelector('[data-act=won]').onclick=e=>{wp.on=!wp.on;e.currentTarget.classList.toggle('on',wp.on);if(!wp.on)wp.open=null;show()};
 if(wp.open==='cal'||wp.open==='my')drawCal();if(wp.open==='time')drawTime();show();
}
/* Maps-style: one search bar + a row of the main categories. Categories with real place data map to it; the rest (no data in this concept) fall back to a fair middle area — said plainly, never faked */
const CATS=[['football','⚽','Football','football'],['cricket','🏏','Cricket','cricket'],['boxcricket','🏏','Box cricket','cricket'],['tennis','🎾','Tennis','meet'],['badminton','🏸','Badminton','badminton'],
 ['cake','🎂','Cake shop','meet'],['bars','🍸','Bars','meet'],['pubs','🍺','Pubs','meet'],['party','🎉','Party halls','meet'],['cafe','☕','Café','cafe'],['food','🍽️','Restaurant','food'],['movie','🎬','Movie','movie']];
const CAT=Object.fromEntries(CATS.map(c=>[c[0],c]));
const CAT_WORDS={football:['football','turf','futsal','soccer','5s','7s'],cricket:['cricket','nets','cricket ground'],boxcricket:['box cricket'],tennis:['tennis','tennis court'],badminton:['badminton','shuttle'],
 cake:['cake shop','cake','bakery','pastry'],bars:['bar','bars','cocktails','drinks'],pubs:['pub','pubs','beer','brewery'],party:['party hall','party','banquet','birthday party'],
 cafe:['café','cafe'],food:['restaurant','food','dinner','lunch','pasta'],
 movie:['movie','cinema','film','imax','theatre']};
/* the wider category list for search (15 Dec): ~140 kinds of places people meet at, worldwide (no city-specific names). Only the six kinds with real place data
   (football, cricket, badminton, café, restaurant, movie) show places; everything else gets a fair middle area, said plainly. */
const MORE_CATS=`futsal|Futsal|football|five a side,5 a side
cricketnets|Cricket nets|cricket|nets practice,net practice
tt|Table tennis|meet|tt,ping pong
squash|Squash|meet|squash court
pickleball|Pickleball|meet|pickle ball
basketball|Basketball court|meet|basketball,hoops
volleyball|Volleyball court|meet|volleyball
swimming|Swimming pool|meet|swimming,pool,swim
gym|Gym|meet|fitness,workout,crossfit
yoga|Yoga studio|meet|yoga
climbing|Climbing wall|meet|bouldering,rock climbing
skating|Skating rink|meet|skating,ice skating,roller skating
gokart|Go-karting|meet|go kart,karting,gokarting
paintball|Paintball|meet|paint ball
bowling|Bowling alley|meet|bowling
snooker|Snooker & pool|meet|snooker,pool table,billiards
golf|Golf course|meet|golf
drivingrange|Driving range|meet|golf range
archery|Archery|meet|archery range
trampoline|Trampoline park|meet|trampoline
cycling|Cycling track|meet|cycling,cycle,bike ride
running|Running track|meet|running,jogging,run club
martialarts|Martial arts|meet|karate,boxing,mma,kickboxing
dance|Dance studio|meet|dance class,zumba
gamingcafe|Gaming café|meet|gaming,gaming cafe,ps5,playstation,lan,esports
vr|VR arcade|meet|vr,virtual reality
arcade|Arcade|meet|game zone,arcade games
escaperoom|Escape room|meet|escape,mystery room
lasertag|Laser tag|meet|laser
boardgames|Board game café|meet|board games,board game cafe,card games
karaoke|Karaoke|meet|karaoke bar,singing
comedy|Comedy club|meet|stand up,standup,open mic
livemusic|Live music venue|meet|live music,gig,concert
amusement|Amusement park|meet|theme park,rides
waterpark|Water park|meet|water park
coffee|Coffee shop|cafe|coffee shop,filter coffee
bakery|Bakery|meet|bakes,bread
dessert|Dessert shop|meet|desserts,sweets,waffles
icecream|Ice cream parlour|meet|ice cream,gelato,sundae
juice|Juice bar|meet|juice,smoothie,shakes
tea|Tea stall|meet|chai,tea point
streetfood|Street food|meet|chaat,pani puri,food street
foodcourt|Food court|meet|food court
finedining|Fine dining|food|fine dining
buffet|Buffet|food|buffet,all you can eat
biryani|Biryani place|food|biryani
pizza|Pizza place|food|pizza,pizzeria
burger|Burger joint|food|burger,burgers
southindian|South Indian|food|dosa,idli,meals,south indian
northindian|North Indian|food|north indian,thali,paneer
chinese|Chinese|food|chinese,noodles,indo chinese
momos|Momos|food|momo,dumplings
bbq|Barbecue|food|bbq,grill,barbeque
seafood|Seafood|food|fish,seafood
vegan|Vegan|food|vegan,plant based
brunch|Brunch spot|cafe|brunch
breakfast|Breakfast place|food|breakfast,tiffin
shawarma|Shawarma|food|shawarma,rolls
sweetshop|Sweet shop|meet|mithai,sweet shop
rooftop|Rooftop restaurant|food|rooftop,terrace dining
brewery|Microbrewery|meet|microbrewery,craft beer
lounge|Lounge|meet|lounge
winebar|Wine bar|meet|wine
cocktailbar|Cocktail bar|meet|cocktail bar
sportsbar|Sports bar|meet|sports bar,match screening,screening
nightclub|Nightclub|meet|club,clubbing,dance club
banquet|Banquet hall|meet|banquet,function hall
birthday|Birthday venue|meet|birthday venue
wedding|Wedding venue|meet|wedding,reception
communityhall|Community hall|meet|community hall
coworking|Co-working space|meet|coworking,co working,work space
meetingroom|Meeting room|meet|meeting room,meeting space
conference|Conference venue|meet|conference,seminar hall
studycafe|Study café|meet|study,study space,study cafe
theatre|Theatre (plays)|meet|plays,drama,stage show
museum|Museum|meet|museum
artgallery|Art gallery|meet|gallery,art,exhibition
library|Library|meet|library
bookstore|Bookstore|meet|books,bookshop,book store
planetarium|Planetarium|meet|planetarium,stars
zoo|Zoo|meet|zoo,animals
aquarium|Aquarium|meet|aquarium
park|Park|meet|park,garden
lake|Lake|meet|lake,lakeside
botanical|Botanical garden|meet|botanical garden
viewpoint|Viewpoint|meet|view point,sunset point,sunrise point
heritage|Heritage site|meet|fort,palace,heritage
temple|Temple|meet|temple
church|Church|meet|church
mosque|Mosque|meet|mosque,masjid
gurudwara|Gurudwara|meet|gurudwara
pottery|Pottery studio|meet|pottery,ceramics
workshop|Workshop space|meet|workshop,class,makerspace
musicclass|Music school|meet|music class,guitar class
mall|Mall|meet|mall,shopping mall
market|Market|meet|market,bazaar
fleamarket|Flea market|meet|flea market,pop up,popup market
supermarket|Supermarket|meet|grocery,supermarket
electronics|Electronics store|meet|electronics,gadgets
clothing|Clothing store|meet|clothes,fashion,apparel
sportsstore|Sports store|meet|sports shop
giftshop|Gift shop|meet|gifts,gift shop
florist|Florist|meet|flowers,flower shop
spa|Spa|meet|spa
salon|Salon|meet|salon,haircut,barber
massage|Massage centre|meet|massage
hospital|Hospital|meet|hospital
clinic|Clinic|meet|clinic,doctor
metro|Metro station|meet|metro,subway,underground
railway|Railway station|meet|railway,train station,station
busstand|Bus stand|meet|bus stand,bus stop
airport|Airport|meet|airport
parking|Parking|meet|parking
college|College|meet|college,campus,university
school|School|meet|school
office|Office|meet|office,workplace
petcafe|Pet café|meet|pet cafe,cat cafe,dog cafe
dogpark|Dog park|meet|dog park,pet park
hotel|Hotel|meet|hotel
hostel|Hostel|meet|hostel,backpacker
resort|Resort|meet|resort,day out
homestay|Homestay|meet|homestay
campsite|Campsite|meet|camping,campsite
farmhouse|Farmhouse|meet|farm house,farm stay
trek|Trekking spot|meet|trek,trekking,hike,hiking
picnic|Picnic spot|meet|picnic
beachside|Waterfall|meet|waterfall,falls
roadtrip|Road trip stop|meet|highway,dhaba,road trip
dhaba|Dhaba|food|dhaba
pg|Hostel / PG|meet|pg,paying guest
library2|Reading room|meet|reading room
chess|Chess club|meet|chess
cardrooms|Poker room|meet|poker
sportsclub|Sports club|meet|club house,clubhouse
stadium|Stadium|meet|stadium
church2|Prayer hall|meet|prayer hall`;
const MORE_IDS=new Set();MORE_CATS.split('\n').forEach(l=>{const [id,label,kind,syn]=l.split('|');if(CAT[id])return;MORE_IDS.add(id);CAT[id]=[id,'',label,kind];CAT_WORDS[id]=[label.toLowerCase(),...(syn?syn.split(','):[])]});
const CAT_GRP={football:'Sports',cricket:'Sports',boxcricket:'Sports',tennis:'Sports',badminton:'Sports',futsal:'Sports',cricketnets:'Sports',tt:'Sports',squash:'Sports',pickleball:'Sports',basketball:'Sports',volleyball:'Sports',swimming:'Sports',climbing:'Sports',skating:'Sports',golf:'Sports',drivingrange:'Sports',archery:'Sports',cycling:'Sports',running:'Sports',sportsclub:'Sports',stadium:'Sports',gym:'Fitness',yoga:'Fitness',martialarts:'Fitness',dance:'Fitness',gokart:'Games',paintball:'Games',bowling:'Games',snooker:'Games',trampoline:'Games',gamingcafe:'Games',vr:'Games',arcade:'Games',escaperoom:'Games',lasertag:'Games',boardgames:'Games',chess:'Games',cardrooms:'Games',movie:'Entertainment',karaoke:'Entertainment',comedy:'Entertainment',livemusic:'Entertainment',amusement:'Entertainment',waterpark:'Entertainment',theatre:'Entertainment',cake:'Food',food:'Food',coffee:'Food',cafe:'Food',bakery:'Food',dessert:'Food',icecream:'Food',juice:'Food',tea:'Food',streetfood:'Food',foodcourt:'Food',finedining:'Food',buffet:'Food',biryani:'Food',pizza:'Food',burger:'Food',southindian:'Food',northindian:'Food',chinese:'Food',momos:'Food',bbq:'Food',seafood:'Food',vegan:'Food',brunch:'Food',breakfast:'Food',shawarma:'Food',sweetshop:'Food',rooftop:'Food',dhaba:'Food',bars:'Drinks',pubs:'Drinks',brewery:'Drinks',lounge:'Drinks',winebar:'Drinks',cocktailbar:'Drinks',sportsbar:'Drinks',nightclub:'Drinks',party:'Events',banquet:'Events',birthday:'Events',wedding:'Events',communityhall:'Events',coworking:'Work and study',meetingroom:'Work and study',conference:'Work and study',studycafe:'Work and study',library:'Work and study',library2:'Work and study',office:'Work and study',museum:'Culture',artgallery:'Culture',bookstore:'Culture',planetarium:'Culture',heritage:'Culture',zoo:'Outdoors',aquarium:'Outdoors',park:'Outdoors',lake:'Outdoors',botanical:'Outdoors',viewpoint:'Outdoors',trek:'Outdoors',picnic:'Outdoors',beachside:'Outdoors',roadtrip:'Outdoors',campsite:'Outdoors',temple:'Worship',church:'Worship',mosque:'Worship',gurudwara:'Worship',church2:'Worship',pottery:'Classes',workshop:'Classes',musicclass:'Classes',mall:'Shopping',market:'Shopping',fleamarket:'Shopping',supermarket:'Shopping',electronics:'Shopping',clothing:'Shopping',sportsstore:'Shopping',giftshop:'Shopping',florist:'Shopping',spa:'Wellness',salon:'Wellness',massage:'Wellness',hospital:'Health',clinic:'Health',metro:'Transport',railway:'Transport',busstand:'Transport',airport:'Transport',parking:'Transport',college:'Education',school:'Education',petcafe:'Pets',dogpark:'Pets',hotel:'Stay',hostel:'Stay',resort:'Stay',homestay:'Stay',farmhouse:'Stay',pg:'Stay'}; /* the short group shown under each What-for result */
const pplN=n=>n+(n===1?' person':' people');
function kindSearch(q){const q0=q.trim();q=q0.toLowerCase();const out=[];
 const forms=[...new Set([q,q.replace(/ies$/,'y'),q.replace(/es$/,''),q.replace(/s$/,'')].filter(f=>f.length>0))]; /* one letter already lists what starts with it */ // plurals: “cafes”, “movies”, “bakeries” find their category
 Object.entries(CAT_WORDS).forEach(([k,ws])=>ws.forEach((w,wi)=>{const st=forms.some(f=>w.startsWith(f)),inc=forms.some(f=>f.length>2&&w.includes(f));if(st||inc)out.push([k,wi===0||!CAT[k][1]&&CAT[k][2].toLowerCase()===w?CAT[k][2]:w.replace(/^./,c=>c.toUpperCase()),(st?0:2)+(wi===0?0:1)])}));out.sort((a,b)=>a[2]-b[2]);for(const r of out)if(!CAT[r[0]][1]&&MORE_IDS.has(r[0]))r[1]=CAT[r[0]][2]; // newer categories always show their own name once
 const seen=new Set(),nk=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/s$/,''),res=out.filter(([k,t])=>!seen.has(nk(t))&&seen.add(nk(t))).slice(0,5);
 return res.length?res:[[null,q0.replace(/^./,c=>c.toUpperCase())]]}
function openWhereCreate(chatId){
 const v=S.viewer,c=S.chats[chatId];
 if(S.W&&S.W.status==='collecting'){toast('There’s already an @where running in this chat');const m=c.msgs.find(x=>x.id===S.W.msgId);return}
 const st={kind:null,cat:null,title:'',when:null /* Add a time is off by default; turning it on starts at the coming Sunday 7 AM */,everyone:true,people:new Set(c.members),gsize:c.members.length,outside:[],start:startOptions(v)[0]};
 const sh=openSheet(`<div class="shd"><button class="xb" data-close>${I.x}</button><span class="ttl">New @where<small>${esc(chatTitle(c,v))}</small></span><button class="sendb" data-act="send">Send</button></div>
 <div class="sbody" id="wb"></div>`);
 const sugg=k=>({football:'Sunday football',cricket:'Box cricket',badminton:'Badminton',cafe:'Coffee',food:'Dinner',movie:'Movie',meet:'Meet up'}[k]);
 const draw=()=>{
  const b=sh.querySelector('#wb'),sc=b.scrollTop;
  b.innerHTML=`<div class="note" style="margin:4px 4px 10px;font-size:14px;color:#3a3a3c">Find a place that’s fair for everyone. Each person shares where they’re starting from, and the group only sees trip times and distances. Nobody sees where anyone starts.</div>
  <div class="lbl">What for</div><label class="ksrch">${I.search}<input id="wq" placeholder="Search turfs, cafés, restaurants…" value="${esc(st.q||(st.kind?st.title:''))}" autocomplete="off"></label><div id="wqr"></div>
  <div class="kcl">Commonly searched</div><div class="kcats">${CATS.map(([id,e,l])=>`<button class="kind ${st.cat===id?'on':''}" data-k="${id}">${l}</button>`).join('')}</div>
  ${st.kind?`<div class="nmw ${st._nmIn?'':'nmin'}"><div><div class="lbl">Name <span style="font-size:13px">Optional</span></div><label class="ksrch nmf"><input id="wnm" value="${esc(st.name||'')}" placeholder="${esc(autoName(st.title,st.when))}" maxlength="40" autocomplete="off"></label></div></div>`:''}
  ${(()=>{const custom=st.term&&(!st.cat||st.term!==CAT[st.cat][2]),nodata=st.kind==='meet'&&st.cat!=='meet';if(!custom&&!nodata)return '';
   return `<div class="kterm">${custom?`Looking for <b>${esc(st.term)}</b>${st.cat?' · '+CAT[st.cat][2]:''}`:`<b>${esc(st.term)}</b>`}${nodata?' · no places for this in the concept yet, so we’ll find a fair middle area':''}</div>`})()}
  <div class="lbl">Arrive-by time <span style="font-size:13px">Optional</span></div><div class="grp wwhen" id="wwhen"></div><div class="abdef">When everyone arrives at destination. Used to estimate traffic and trip times.</div>
  <div class="lbl"><span>Close <b>@where</b> on</span></div><div class="grp"><button class="it" data-act="keep"><span style="flex:1" class="kv ${st.keep?'':'kph'}">${st.keep?keepLabel(st):'Choose when @where closes'}</span>${I.chev}</button></div>
  <div class="lbl">Send to <span id="wcount">${pplN((st.everyone?c.members.length:st.people.size)+st.outside.length)}</span></div>
  <div class="grp"><div class="it">Everyone in ${esc(chatTitle(c,v))}<span class="sw ${st.everyone?'on':''}" data-act="every"></span></div>
   <div class="grow ia ${st.everyone?'':'open'}" id="wppl"><div>${c.members.map(k=>`<button class="it ia" data-p="${k}">${av(k,36)}<span>${k===v?'You':P[k].n}</span><span class="ck ${st.people.has(k)?'on':''} ${k===v?'dis':''}"></span></button>`).join('')}</div></div>
   ${st.outside.map(k=>`<div class="it ia">${av(k,36)}<span style="flex:1">${P[k].n}<small>Not in this group · gets a private invite</small></span><button class="smallbtn" data-rm="${k}" style="background:var(--fill);color:#3a3a3c">Remove</button></div>`).join('')}
   <button class="it ia" data-act="outside"><span class="gic" style="background:#e7f7ec;color:var(--wadk)">${I.addp}</span>Add someone outside the group</button></div>
  <div class="grow ${st.everyone?'':'open'}" id="wjn"><div><div class="note">People you leave out can ask to join. You approve each request.</div></div></div>
  <div class="lbl">You’re starting from</div><div id="wsp">${startPickerHTML(v,st.start)}</div>
  <div class="amg sl" style="margin-top:12px"><button class="amr" data-act="skipme"><span class="slic">${I.clock}</span><span class="amn">Don’t share<small>Share later from the chat, or not at all</small></span><span class="rd ${st.skip?'on':''}"></span></button></div>
  <div class="note" style="display:flex;gap:8px">${I.lock.replace('<svg','<svg style="width:16px;height:16px;flex:none;margin-top:1px"')}<span>Nobody sees where anyone starts from, including you. Other members only see trip times and distances. Shared locations are deleted when the @where closes.</span></div>`;
  if(st.skip){b.querySelectorAll('#wsp .rd.on').forEach(x=>x.classList.remove('on'));b.querySelector('#wsp').classList.add('skipm')} // no start chosen: no pin on the map either // like making a poll without voting: the organiser can share later
  b.scrollTop=sc;
  {const kc=b.querySelector('.kcats'),on=kc&&kc.querySelector('.on');if(on&&(on.offsetLeft+on.offsetWidth>kc.scrollLeft+kc.clientWidth||on.offsetLeft<kc.scrollLeft))kc.scrollLeft=on.offsetLeft-20}
  st._nmIn=!!st.kind; // Name field slides in only the first time it appears
  const wq=b.querySelector('#wq'),wqr=b.querySelector('#wqr');
  const showQ=()=>{const q=(st.q||'').trim();if(!q){wqr.innerHTML='';return}
   const hits=kindSearch(q);
   wqr.innerHTML=`<div class="grp kres">${hits.map(([k,t])=>`<button class="it ia" data-qk="${k||''}" data-qt="${esc(t)}"><span class="kre">${I.search}</span><span style="flex:1">${esc(t)}${k&&CAT_GRP[k]?`<small>${CAT_GRP[k]}</small>`:''}</span></button>`).join('')}</div>`;
   wqr.querySelectorAll('[data-qk]').forEach(x=>x.onclick=()=>{const k=x.dataset.qk||null;st.cat=k;st.kind=k?CAT[k][3]:'meet';st.term=x.dataset.qt;st.title=st.term;st.q='';draw();check();window.storyAt&&storyAt(2);applyHints()})};
  wq.onfocus=()=>{if(!st.q&&st.kind)wq.select()}; // the picked thing shows here as if typed; typing replaces it
  wq.oninput=e=>{st.q=e.target.value;if(!st.q.trim()&&st.kind){unpick(()=>{const w=b.querySelector('#wq');w&&w.focus()});return}showQ()};showQ();
  // unselect: fold the Name field away first, then redraw
  const unpick=after=>{st.cat=null;st.kind=null;st.term='';st.title='';st.q='';const w=b.querySelector('.nmw');const go=()=>{const kc=b.querySelector('.kcats'),sl=kc.scrollLeft;draw();b.querySelector('.kcats').scrollLeft=sl;check();applyHints();after&&after()};
   b.querySelectorAll('.kcats .kind.on').forEach(k=>k.classList.remove('on'));const q=b.querySelector('#wq');if(q&&document.activeElement!==q)q.value='';if(w){w.classList.add('nmout');setTimeout(go,280)}else go()};
  b.querySelectorAll('.kcats [data-k]').forEach(x=>x.onclick=()=>{const c=CAT[x.dataset.k];st.q='';if(st.cat===c[0]){unpick();return}else{st.cat=c[0];st.kind=c[3];st.term=c[2];st.title=c[0]==='meet'?'Meet up':c[2]}; // tap a picked chip again to unselect it
const kc=b.querySelector('.kcats'),sl=kc.scrollLeft;draw();b.querySelector('.kcats').scrollLeft=sl;const on=b.querySelector('.kcats .kind.on');on&&on.classList.add('kpop');check();window.storyAt&&storyAt(2);applyHints()});
  const kvSet=()=>{const e=b.querySelector('.kv');if(e){e.textContent=st.keep?keepLabel(st):'Choose when @where closes';e.classList.toggle('kph',!st.keep)}};
  st._onWhen=()=>{if(st.keep&&st.keep.base==='meet'&&!st.when)st.keep=undefined; /* counted from the Arrive-by time, which was removed: choose again */kvSet();check();const nm=b.querySelector('#wnm');if(nm)nm.placeholder=autoName(st.title,st.when)};mountWhen(b.querySelector('#wwhen'),st);
  b.querySelector('[data-act=keep]').onclick=()=>keepSheet(st,()=>{kvSet();check()});
  b.querySelector('[data-act=every]').onclick=e=>{const sw=e.currentTarget;st.everyone=!st.everyone;if(st.everyone)st.people=new Set(c.members);sw.classList.toggle('on',st.everyone);b.querySelector('#wppl').classList.toggle('open',!st.everyone);b.querySelector('#wjn').classList.toggle('open',!st.everyone);b.querySelectorAll('[data-p] .ck').forEach(x=>x.classList.toggle('on',st.people.has(x.parentNode.dataset.p)));b.querySelector('#wcount').textContent=pplN((st.everyone?c.members.length:st.people.size)+st.outside.length);check()};
  b.querySelectorAll('[data-p]').forEach(x=>x.onclick=()=>{const k=x.dataset.p;if(k===v)return;st.people.has(k)?st.people.delete(k):st.people.add(k);draw();check()});
  b.querySelectorAll('[data-rm]').forEach(x=>x.onclick=()=>{st.outside=st.outside.filter(k=>k!==x.dataset.rm);draw()});
  b.querySelector('[data-act=outside]').onclick=()=>pickOutside(st,draw);
  bindStartPicker(b.querySelector('#wsp'),v,(s,q)=>{const was=st.skip;st.start=s;st.skip=false;if(q&&!was){check();return}draw()});
  {const nm=b.querySelector('#wnm');if(nm)nm.oninput=()=>{st.name=nm.value}} // optional name; empty = what it's for
  b.querySelector('[data-act=skipme]').onclick=()=>{st.skip=!st.skip;draw()};
  applyHints();
 };
 // Grey Send tapped: the button does WhatsApp's own white press flash, then the first missing part scrolls to eye level and flashes green once
 const nudgeMissing=()=>{const sb=sh.querySelector('.sendb'),b=sh.querySelector('#wb');sb.classList.remove('press');void sb.offsetWidth;sb.classList.add('press');
  let t,fl;if(!st.kind||!st.title.trim()){t=b.querySelector('.ksrch');fl=[t] /* only the search box: the chips are just suggestions */}
  else if(!(st.everyone||st.people.size>=2||st.outside.length>0)){t=b.querySelector('#wcount').closest('.lbl').nextElementSibling;fl=[t]}
  else if(!st.keep){t=b.querySelector('[data-act=keep]').closest('.grp');fl=[t]}
  if(!t)return;const br=b.getBoundingClientRect(),tr=t.getBoundingClientRect();const want=b.scrollTop+(tr.top+tr.height/2)-(br.top+br.height*.42);
  const to=Math.max(0,Math.min(b.scrollHeight-b.clientHeight,want)),far=Math.abs(to-b.scrollTop)>4;b.scrollTo({top:to,behavior:'smooth'});
  setTimeout(()=>fl.forEach(e=>{e.classList.remove('nudge');void e.offsetWidth;e.classList.add('nudge');setTimeout(()=>e.classList.remove('nudge'),900)}),far?380:60)};
 const check=()=>{sh.querySelector('.sendb').classList.toggle('on',!!st.kind&&!!st.title.trim()&&(st.everyone||st.people.size>=2||st.outside.length>0)&&!!st.keep);applyHints()};
 sh.refresh=()=>{};draw();check();window.storyAt&&storyAt(2);applyHints();
 sh.querySelector('.sendb').onclick=()=>{if(!sh.querySelector('.sendb.on')){nudgeMissing();return}sh._close();
  createWhere(chatId,v,{kind:st.kind,title:(st.name||'').trim()||autoName(st.title.trim(),st.when),what:st.title.trim(),when:st.when,keep:st.keep,invited:st.everyone?[...c.members]:[...st.people],outside:st.outside,start:st.skip?null:{...st.start,ic:undefined}})};
}
function pickOutside(st,redraw){
 /* layout + sizes from WhatsApp's real "Add members" sheet; contacts are the concept's own fictional people */
 const CT=[['O','Elton',null],['ajji','Ajji','peach'],['amma','Amma','peach'],['ananya','Ananya','pink'],['appa','Appa','lilac'],['harsha','Harsha','cyan'],['kiran','Kiran Sir','green'],['meghana','Meghana','lilac'],['nandini','Nandini Akka','pink'],['sneha','Sneha','cyan'],['tanvi','Tanvi','peach']];
 const FREQ=['O','amma','ananya','meghana'],sel=new Set(),cn=1500-(st.gsize||0) /* WhatsApp's group cap minus who's already in the group */,by=Object.fromEntries(CT.map(c=>[c[0],c]));
 const LINK=`<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M10 13.5a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1.2 1.2"/><path d="M14 10.5a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1.2-1.2"/></svg>`;
 const row=k=>{const [id,n,pal]=by[k],on=st.outside.includes(id);return `<button class="amr" data-o="${id}">${pal?defAv(40,pal):av(id,40)}<span class="amn">${n}${id==='O'&&!on?'':''}${on?'<small>Already added</small>':''}</span><span class="ck ${on?'on dis':''}"></span></button>`};
 const groups={};CT.forEach(c=>{const L=c[1][0].toUpperCase();(groups[L]=groups[L]||[]).push(c[0])});
 const sh=openSheet(`<div class="shd"><button class="xb" data-close>${I.x}</button><span class="ttl">Add people<small id="amc">0/${cn}</small></span><button class="sendb" data-act="add">Add</button></div>
 <div class="sbody amb"><label class="amsr">${I.search}<input placeholder="Name, number or @username" autocomplete="off"></label>
 <div class="amg"><button class="amr ami" data-act="new"><span class="amic">${I.addp}</span><span class="amn">New contact</span></button><button class="amr ami" data-act="link"><span class="amic">${LINK}</span><span class="amn">Invite via link or QR code</span></button></div>
 <div class="amh">Frequently contacted</div><div class="amg">${FREQ.map(row).join('')}</div>
 ${Object.keys(groups).sort().map(L=>`<div class="amh" id="am-${L}">${L}</div><div class="amg">${groups[L].map(row).join('')}</div>`).join('')}
 <div class="note" style="margin-top:14px">People you add get a private invite. They see this @where and its results, not the group chat.</div></div>
 <div class="amidx">${'ABCDEFGHIJKLMNOPQRSTUVWXYZ#'.split('').map(L=>`<span data-l="${L}">${L}</span>`).join('')}</div>`);
 const upd=()=>{sh.querySelector('#amc').textContent=`${sel.size}/${cn}`;sh.querySelector('[data-act=add]').classList.toggle('on',sel.size>0);sh.querySelectorAll('.amr[data-o]').forEach(r=>{if(!st.outside.includes(r.dataset.o))r.querySelector('.ck').classList.toggle('on',sel.has(r.dataset.o))});applyHints()};
 sh.querySelectorAll('.amr[data-o]').forEach(r=>r.onclick=()=>{const k=r.dataset.o;if(st.outside.includes(k))return;if(k!=='O'){scopePop();return}sel.has(k)?sel.delete(k):sel.add(k);upd()});
 sh.querySelector('[data-act=new]').onclick=()=>scopePop();
 sh.querySelector('[data-act=link]').onclick=()=>scopePop();
 {const q=sh.querySelector('.amsr input');q.readOnly=true;sh.querySelector('.amsr').onclick=e=>{e.preventDefault();q.blur();scopePop()}}
 sh.querySelector('[data-act=add]').onclick=()=>{if(!sel.size)return;sel.forEach(k=>st.outside.push(k));sh._close();redraw()};
 const body=sh.querySelector('.amb');sh.querySelectorAll('.amidx [data-l]').forEach(x=>x.onclick=()=>{const t=sh.querySelector('#am-'+x.dataset.l);if(t)body.scrollTo({top:t.offsetTop-8,behavior:'smooth'})});
 window.hintTarget&&applyHints();
}
/* start picker — same order as WhatsApp's Send location sheet: search, map, current location, saved (no nearby list: search and the map already cover it). No live location: @where only needs one start, once */
const STPIN=`<svg width="22" height="26" viewBox="0 0 22 26" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="11" cy="6" r="3.2" fill="currentColor"/><path d="M11 9.2v10"/><ellipse cx="11" cy="20.5" rx="7" ry="2.6"/></svg>`;
const STCUR=`<span class="slcur"><i></i></span>`;
function nearbyFor(k){const h=D.people[k].home;return D.venues.map(v=>[v,hav(h,v)]).sort((a,b)=>a[1]-b[1]).slice(0,5).map(x=>x[0])}
let START_ANIM=false; /* set for one render after a search pick, so the new row and pin ease in */
const pickedRowHTML=sel=>`<button class="amr" data-s="picked"><span class="slic pin" style="color:var(--wadk)">${STPIN}</span><span class="amn">${esc(sel.vid?sel.l:sel.sub)}<small>${sel.vid?esc(sel.sub):sel.l==='Pinned area'?'Area':'Pinned on map'}</small></span><span class="rd on"></span></button>`;
function startPickerHTML(k,sel){
 const o=startOptions(k),pt=startPt(k,sel),isCur=sel.type==='cur',isSaved=t=>sel.type===t;
 return `<label class="amsr slsr">${I.search}<input class="slq" placeholder="Search or enter an address" autocomplete="off"></label><div class="slres"></div>
 <div class="slmap ${START_ANIM?'slpin':''}" data-act="pinmap">${miniMap(pt.lat,pt.lon,180,400,{zoom:.75,pin:false})}<span class="slpn"><svg viewBox="-16 -41 32 42" width="32" height="42"><path d="M0 0c-9-10-15-17-15-24a15 15 0 0 1 30 0c0 7-6 14-15 24z" fill="#25d366" stroke="#fff" stroke-width="2"/><circle cy="-24" r="5.5" fill="#fff"/></svg></span><span class="slchip">${I.map}Pick on map</span></div>
 <div class="amg sl" style="margin-top:12px"><div class="grow slpk ${sel.type==='map'?'open':''}"><div>${sel.type==='map'?pickedRowHTML(sel):''}</div></div><button class="amr" data-s="cur">${STCUR}<span class="amn">Your current location<small>Accurate to 10 m · ${esc(o[0].sub)}</small></span><span class="rd ${isCur?'on':''}"></span></button></div>
 <div class="lbl">Saved</div><div class="amg sl">${o.filter(x=>x.type==='home'||x.type==='alt').map(x=>`<button class="amr" data-s="${x.type}"><span class="slic">${x.ic}</span><span class="amn">${x.l}<small>${esc(x.sub)}</small></span><span class="rd ${isSaved(x.type)?'on':''}"></span></button>`).join('')}</div>`}
function bindStartPicker(root,k,setSel){
  root.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{const v=venue(b.dataset.v);setSel({type:'map',l:v.n,sub:v.a,lat:v.lat,lon:v.lon,vid:v.id})});
 const m=root.querySelector('[data-act=pinmap]');if(m)m.onclick=()=>pickOnMap(k,s=>setSel(s));
 const q=root.querySelector('.slq'),res=root.querySelector('.slres');
 if(q)q.oninput=()=>{const t=q.value.trim().toLowerCase();if(!t){res.innerHTML='';return}
  const areas=MAP.labels.filter(([n])=>n.toLowerCase().includes(t)).slice(0,4).map(([n,x,y])=>({type:'map',l:'Pinned area',sub:n,lat:MAP.lat0-y/MAP.ky,lon:MAP.lon0+x/MAP.kx}));
  const vs=D.venues.filter(v=>v.n.toLowerCase().includes(t)).slice(0,4).map(v=>({type:'map',l:v.n,sub:v.a,lat:v.lat,lon:v.lon,vid:v.id}));
  const all=[...areas,...vs];res.innerHTML=`<div class="amg sl" style="margin-bottom:12px">${all.length?all.map((r,i)=>`<button class="amr" data-r="${i}"><span class="slic pin">${STPIN}</span><span class="amn">${esc(r.vid?r.l:r.sub)}<small>${r.vid?esc(r.sub):'Area'}</small></span></button>`).join(''):'<div class="amr"><span class="amn" style="color:#8a8a8e">No matches in this concept’s map</span></div>'}</div>`;
  res.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>pickRes(all[+b.dataset.r]))};
 /* any new start: the map glides while the searched-place row opens or closes, together, on the toggles' curve */
 const glide=s=>{if(root._busy)return;root._busy=1;
  const D=420,bz=t=>{let a=0,b=1,x=0;for(let n=0;n<22;n++){x=(a+b)/2;const u=1-x,X=3*u*u*x*.25+3*u*x*x*.3+x*x*x;if(X<t)a=x;else b=x}const u=1-x;return 3*u*u*x*.85+3*u*x*x+x*x*x}; /* cubic-bezier(.25,.85,.3,1), as .grow */
  root.querySelectorAll('.rd.on').forEach(r=>r.classList.remove('on'));
  const pk=root.querySelector('.slpk');
  if(s.type==='map'){pk.firstElementChild.innerHTML=pickedRowHTML(s);requestAnimationFrame(()=>pk.classList.add('open'))}
  else{pk.classList.remove('open');const r=root.querySelector(`[data-s="${s.type}"] .rd`);r&&r.classList.add('on')}
  const svg=root.querySelector('.slmap svg'),fin=()=>{root._busy=0;setSel(s,true)}; /* quiet: the rows and map are already in place, so no redraw (no jump) */
  const tp=s.lat!=null?s:startPt(k,s);
  if(!svg||!tp){setTimeout(fin,D);return}
  const vb=svg.viewBox.baseVal,W=vb.width,H=vb.height,fx=vb.x,fy=vb.y,pp=proj(tp.lat,tp.lon),tx=pp.x-W/2,ty=pp.y-H/2,t0=performance.now();
  const step=now=>{const t=Math.min(1,(now-t0)/D),e=bz(t);svg.setAttribute('viewBox',`${fx+(tx-fx)*e} ${fy+(ty-fy)*e} ${W} ${H}`);if(t<1)requestAnimationFrame(step);else fin()};
  requestAnimationFrame(step)};
 const pickRes=s=>{if(root._busy)return;q.blur();q.value='';
  const h=res.offsetHeight;res.style.cssText=`height:${h}px;overflow:hidden`;res.offsetHeight;res.style.transition='height .42s cubic-bezier(.25,.85,.3,1),opacity .2s';res.style.height='0px';res.style.opacity='0';glide(s)};
 root.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{if(b.dataset.s==='picked')return;const o=startOptions(k).find(o=>o.type===b.dataset.s);if(b.querySelector('.rd.on'))setSel(o);else glide(o)});
 START_ANIM=false;
}
function pickOnMap(k,done){
 const home=startPt(k,{type:'home'}),hp=proj(home.lat,home.lon);
 // iOS layout: blurred nav bar under the status bar, map edge to edge, a docked sheet at the bottom; pin sits in the middle of the map you can see
 const sh=openSheet(`${statusBar().replace(/ id="[^"]*"/g,'').replace('class="sb"','class="sb pmsb"')}<div class="pmnav"><button class="pmx" data-close>Cancel</button><b>Pick an area</b><span></span></div>
 <div class="pickmap mapbox"></div><div class="areaRing"></div><div class="cpin"><svg viewBox="0 0 40 52"><path d="M20 51C8 37 1 29 1 20a19 19 0 0 1 38 0c0 9-7 17-19 31z" fill="#25d366" stroke="#fff" stroke-width="2.5"/><circle cx="20" cy="20" r="7" fill="#fff"/></svg></div>
 <div class="pmsheet"><i class="grab"></i><div class="cap">Starting around</div><div id="pa">…</div><div class="cap">Only used for trip times. Nobody sees this pin.</div><button class="bigbtn" data-act="use">Use this area</button></div>`,{full:true});
 sh.classList.add('pmfull');
 const box=sh.querySelector('.pickmap');let cur=null;
 const near=()=>{const c=mv.center();let best=null,bd=1e9;MAP.labels.forEach(([n,x,y])=>{const d=Math.hypot(x-c.x,y-c.y);if(d<bd){bd=d;best=n}});
  cur={lat:MAP.lat0-c.y/MAP.ky,lon:MAP.lon0+c.x/MAP.kx,area:best};sh.querySelector('#pa').textContent=best};
 const keep=(W,H)=>{const nb=sh.querySelector('.pmnav').offsetHeight,sb=sh.querySelector('.pmsheet').offsetHeight,cy=H*.44;return [[0,0,W,nb+4],[0,H-sb-28,W,H],[W/2-64,cy-80,W/2+64,cy+64]]};
 const mv=mapView(box,{avoid:keep,onMove:(T,end)=>{sh.querySelector('.cpin').classList.toggle('lift',!end);if(end)near()}});
 requestAnimationFrame(()=>{mv.T.s=.9;const W=box.offsetWidth,H=box.offsetHeight;mv.T.tx=W/2-hp.x*.9;mv.T.ty=H*.44-hp.y*.9;mv.apply();near()});
 sh.querySelector('[data-act=use]').onclick=()=>{sh._close();done({type:'map',l:'Pinned area',sub:cur.area,lat:cur.lat,lon:cur.lon})};
}

/* ---------- lifecycle ---------- */
function createWhere(chatId,by,o){
 // a new @where closes the old one: its card freezes as it was (picked place, or cancelled) instead of mirroring the new one
 if(S.W){const O=S.W,c=S.chats[O.chat],m=c&&c.msgs.find(z=>z.id===O.msgId);stopSim&&stopSim();
  if(O.status==='collecting'||O.status==='decided'){if(O.status==='decided'&&O.picked)endWhere(by);else{O.status='cancelled';bumpCard(O.chat,O.msgId)}}
  if(m){m.kind='whereold';m.W=O}}
 S.W={id:'w1',chat:chatId,by,kind:o.kind,title:o.title,what:o.what,when:o.when,keep:o.keep,invited:o.invited,outside:o.outside,resp:{},status:'collecting',reminded:{},t:nowMin()};
 [...o.invited,...o.outside].forEach(k=>S.W.resp[k]={st:'pending'});
 S.W.resp[by]=o.start?{st:'shared',start:o.start,at:nowMin()}:{st:'pending'};
 const x=addMsg(chatId,{from:by,kind:'where'});S.W.msgId=x.id;
 o.outside.forEach(k=>{const d=dmId(by,k);if(!S.chats[d])mkChat(d,{kind:'dm',members:[by,k]});addMsg(d,{from:by,kind:'whereinv'})});
 window.storyAt&&storyAt(3);startSim();
}
function share(k,start){const W=S.W;if(W.removed&&W.removed.includes(k))return;if(!W.invited.includes(k)&&!W.outside.includes(k))W.invited.push(k);W.resp[k]={st:'shared',start,at:nowMin()};refreshAll();window.autoAnswered&&autoAnswered(k)}
/* ask-to-join: late joiners, rejoin after decline / stop sharing; the starter approves (17 Dec, option A) */
const REQ=()=>S.W.req||(S.W.req={});
function askJoin(k){REQ()[k]=nowMin();bumpCard(S.W.chat,S.W.msgId);if(S.W.auto&&k===S.viewer)setTimeout(()=>{if(S.W&&REQ()[k]!=null)approveJoin(k)},6000)}
function unAsk(k){delete REQ()[k];refreshAll()}
function approveJoin(k){const W=S.W;delete REQ()[k];if(!W.invited.includes(k)&&!W.outside.includes(k))W.invited.push(k);W.resp[k]={st:'pending',ok:1};(W.okd||(W.okd={}))[k]=1;refreshAll()}
function notNow(k){delete REQ()[k];refreshAll()}
/* location change after the pick: needs the starter's approval (17 Dec). Before the pick it applies at once */
const CHG=()=>S.W.chg||(S.W.chg={});
function askChange(k,start){CHG()[k]={start,at:nowMin()};bumpCard(S.W.chat,S.W.msgId);if(S.W.auto&&k===S.viewer)setTimeout(()=>{if(S.W&&CHG()[k])approveChg(k)},6000)}
function approveChg(k){const c=CHG()[k];if(!c)return;delete CHG()[k];share(k,c.start)}
function notNowChg(k){delete CHG()[k];refreshAll()}
function chgEffect(k){const W=S.W,p=venue(W.picked),c=CHG()[k],r=W.resp[k];if(!p||!c||!r)return '';const a=trip(p,k),o=r.start;r.start=c.start;const b=trip(p,k);r.start=o;return a&&b?(a.min===b.min?`Trip to ${esc(p.n)} stays ${a.min} min`:`Trip to ${esc(p.n)}: ${a.min} → ${b.min} min`):''}
function chgActs(W,v){return CHG()[v]?`<div class="rqme">Waiting for ${esc(P[W.by].n)} to approve your new location</div><div class="acts"><button data-wa="unchg">Cancel request</button></div>`:`<div class="acts"><button data-wa="chg">Change my location</button></div>`}
function joinActs(W,v){const r=W.resp[v],asked=REQ()[v]!=null,ok=W.okd&&W.okd[v];
 if(asked)return `<div class="rqme">Waiting for ${esc(P[W.by].n)} to approve</div><div class="acts"><button data-wa="unreq">Cancel request</button></div>`;
 if(ok&&r&&r.st==='pending')return `<div class="acts stack"><button data-wa="share">Share your starting location</button><button data-wa="places">See places</button></div>`;
 return `<div class="acts"><button data-wa="ask">${r&&r.st==='declined'?'Ask to join again':'Ask to join'}</button></div>`}
function reqRow(W,v){const j=Object.keys(REQ()).length,c=Object.keys(CHG()).length,n=j+c;if(W.by!==v||!n||W.status==='ended'||W.status==='cancelled')return '';const t=!c?`${j} ${j>1?'people':'person'} asked to join`:!j?`${c} location change${c>1?'s':''} to approve`:`${n} requests to approve`;return `<button class="rqrow" data-wa="view">${t}<span>›</span></button>`}
function decline(k){if(S.W.removed&&S.W.removed.includes(k))return;S.W.chg&&delete S.W.chg[k];S.W.resp[k]={st:'declined',at:nowMin()};refreshAll();window.autoAnswered&&autoAnswered(k)}

/* ---------- card in chat ---------- */
function whereStatus(v){
 const W=S.W,ins=allIn(),sh=sharedKeys(),dc=ins.filter(k=>W.resp[k]&&W.resp[k].st==='declined');
 return {ins,sh,dc,wait:ins.filter(k=>W.resp[k]&&W.resp[k].st==='pending')};
}
const WPREV={};
// one bubble for the whole plan: it changes in place (sharing → picked) and moves to the bottom when it does.
// @where only gives the facts; the organiser picks, and anyone who disagrees says so in the chat (no vote).
const whatTag=W=>W.what?' · '+esc(W.what):''; // small line always says what it's for
// No name typed: name it from what + day, e.g. "Football on Sunday" (the field's placeholder shows the same)
function autoName(what,when){what=String(what||'').trim();const d=whenDate(when);if(!d)return what+' plan';const t=new Date(),d0=new Date(d.getFullYear(),d.getMonth(),d.getDate()),t0=new Date(t.getFullYear(),t.getMonth(),t.getDate()),n=Math.round((d0-t0)/864e5);
 return n===0?what+' today':n===1?what+' tomorrow':n>1&&n<7?what+' on '+d.toLocaleDateString('en-GB',{weekday:'long'}):what+' on '+d.getDate()+' '+d.toLocaleDateString('en-GB',{month:'short'})}
function whenDate(w){if(!w)return null;if(w.iso)return new Date(w.iso);if(w.id==='sun7')return nextDow(0);if(w.id==='sat7')return nextDow(6);
 if(w.id==='tod8'){const d=new Date(TODAY0);d.setHours(20,0,0,0);return d}return null}
function endText(d){const days=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],mo=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];return `${days[d.getDay()]}, ${d.getDate()} ${mo[d.getMonth()]} · ${fmt(d.getHours()*60+d.getMinutes())}`}
// how long an @where lasts: the organiser picks what it counts from (the Arrive-by time, or when the place is picked) and how much later (a preset), or a custom date and time
const KOFF=[[3,'3 hours'],[24,'24 hours'],[168,'7 days']]; // 3 h: coffee, meeting, movie, a game; 24 h: plans that run late or move; 7 days: plans picked days ahead
const keepOf=o=>{const k={base:'auto',off:0,...(o.keep||{})};if(k.base==='custom'&&k.iso)return {base:'custom',iso:k.iso,off:0,cust:true};let base=k.base==='custom'?'auto':k.base,off=k.off,cust=!!k.cust;if(base==='auto')base=o.when?'meet':'pick';if(base==='meet'&&!o.when){base='pick';off=24;cust=false} // meet time removed: 1 day after the pick
 off=off||(base==='meet'?3:24);return {base,off,cust}};
const offLbl=h=>{const p=KOFF.find(x=>x[0]===h);if(p)return p[1];const d=Math.floor(h/24),r=h%24;return [d?`${d} day${d>1?'s':''}`:'',r?`${r} hour${r>1?'s':''}`:''].filter(Boolean).join(' ')};
const keepLabel=o=>{const k=keepOf(o);return k.base==='custom'?endText(new Date(k.iso)):`${offLbl(k.off)} after ${k.base==='meet'?'the Arrive-by time':'the place is picked'}`};
const NOW=()=>new Date();
function setEnd(W){const k=keepOf(W),m=whenDate(W.when);let d,why;
 if(k.base==='custom'){d=new Date(k.iso);why=''}
 else if(k.base==='meet'&&m){d=new Date(m.getTime()+k.off*36e5);why=`${offLbl(k.off)} after the Arrive-by time`}
 else{d=new Date(NOW().getTime()+k.off*36e5);why=`${offLbl(k.off)} after the place was picked`}
 W.ends=endText(d);W.endsWhy=why}
function keepSheet(o,done){
 const set=!!o.keep,k0=set?keepOf(o):null,dm=set&&k0.base==='custom';
 // nothing is pre-chosen: the organiser decides when locations are deleted. Without an Arrive-by time only one start point exists, so it is picked for them.
 let k=set?{base:dm?(o.when?null:'pick'):k0.base,off:dm?null:k0.off,date:dm}:{base:o.when?null:'pick',off:null,date:false};
 if(k.off!=null&&!KOFF.some(x=>x[0]===k.off))k.off=null;
 const B=[['meet','Arrive-by time'],['pick','Place is picked']],AT=whenDate(o.when);
 const sub=id=>id==='meet'?(AT?endText(AT):'Add Arrive-by time to use this'):'When you tap Pick on a place';
 const d0=dm?new Date(k0.iso):(()=>{const t=new Date(NOW().getTime()+864e5);t.setHours(18,0,0,0);return t})();
 const px={wp:{on:true,d:d0,open:null,vy:d0.getFullYear(),vm:d0.getMonth()}};
 const sh=openSheet(`<div class="shd"><button class="xb" data-close>${I.x}</button><span class="ttl">Close @where on</span><button class="sendb" data-act="ok">Done</button></div><div class="sbody">
 <div class="note" style="margin:0 4px 12px;text-align:left">When @where closes, shared locations are deleted. You can close it early or change it anytime.</div>
 <div class="lbl"><span>Close <b>@where</b> after</span></div><div class="grp" id="kcf">${B.map(([id,l])=>`<button class="it" data-kb="${id}" ${id==='meet'&&!o.when?'disabled':''}><span style="flex:1">${l}<small class="wsub">${sub(id)}</small></span><span class="ck"></span></button>`).join('')}</div>
 <div class="lbl" id="khl">How long after</div><div class="grp">${KOFF.map(([h,l])=>`<button class="it" data-ko="${h}"><span style="flex:1">${l}</span><span class="ck"></span></button>`).join('')}</div>
 <div class="lbl">Or close on a set date</div><div class="grp"><div class="kdt" id="kdt"></div></div>
 <div class="note ksum" style="margin:12px 4px 0;text-align:left"></div></div>`);
 const dt=sh.querySelector('#kdt');mountWhen(dt,px);const row=dt.querySelector('.it');row.firstChild.textContent='Custom';row.classList.add('kcrow');row.insertAdjacentHTML('beforeend','<span class="ck"></span>');
 const iso=()=>{const d=px.wp.d;return `${d.getFullYear()}-${p2(d.getMonth()+1)}-${p2(d.getDate())}T${p2(d.getHours())}:${p2(d.getMinutes())}`};
 const sync=()=>{sh.querySelectorAll('[data-kb]').forEach(b=>{const on=!k.date&&b.dataset.kb===k.base;b.classList.toggle('on',on);b.querySelector('.ck').classList.toggle('on',on)});sh.querySelector('#kcf').classList.toggle('kna',k.date);
  sh.querySelectorAll('[data-ko]').forEach(b=>{b.classList.toggle('kdis',!k.base);b.querySelector('.ck').classList.toggle('on',!k.date&&!!k.base&&+b.dataset.ko===k.off)});row.querySelector('.ck').classList.toggle('on',k.date);row.classList.toggle('kon',k.date);
  if(!k.date&&px.wp.open){px.wp.open=null;dt.querySelectorAll('.grow .grow').forEach(g=>g.classList.remove('open'));dt.querySelectorAll('.wpills .tag').forEach(t=>t.classList.remove('act'))}
  let ok,sum;
  if(k.date){const d=px.wp.d;ok=d>NOW();sum=ok?`<b>@where</b> closes on <b>${esc(endText(d))}</b>.`:'<span style="color:#c4302b">Pick a date and time after now.</span>'}
  else if(!k.base||k.off==null){ok=false;sum=!k.base?'Choose what to close it after, or a set date.':'Choose how long after.'}
  else{ok=true;sum=k.base==='meet'?(()=>{const W2={...o,keep:{base:'meet',off:k.off}};setEnd(W2);return `<b>@where</b> closes <b>${esc(W2.ends)}</b>, ${offLbl(k.off)} after the Arrive-by time.`})():`<b>@where</b> closes ${offLbl(k.off)} after the place is picked.`}
  sh.querySelector('#khl').textContent='How long after'; // the label finishes the sentence started above
  sh.querySelector('.ksum').innerHTML=sum;sh.querySelector('[data-act=ok]').classList.toggle('on',ok);applyHints()};
 px._onWhen=()=>{if(k.date)sync()};
 sh.querySelectorAll('[data-kb]').forEach(b=>b.onclick=()=>{if(b.disabled)return;k={...k,base:!k.date&&k.base===b.dataset.kb?null:b.dataset.kb,date:false};sync()}); /* tap a ticked row again to clear it; Done goes grey */ // a count-from choice means an amount, not a set date
 sh.querySelectorAll('[data-ko]').forEach(b=>b.onclick=()=>{if(!k.base)return;const v=+b.dataset.ko,un=!k.date&&k.off===v;k={...k,date:false,off:un?null:v};sync()}); /* how-long only works once a count-from is chosen (17 Dec) */
 row.addEventListener('click',e=>{if(k.date&&e.target.closest('.ck')){e.stopPropagation();e.preventDefault();k.date=false;sync();return}if(!k.date){e.stopPropagation();e.preventDefault();k.date=true;sync()}},true); // first tap ticks Custom; the boxes work once it's ticked
 sync();
 sh.querySelector('[data-act=ok]').onclick=e=>{if(!e.currentTarget.classList.contains('on'))return;o.keep=k.date?{base:'custom',iso:iso()}:{base:k.base,off:k.off};sh._close();done&&done()}}
function endWhere(by){const W=S.W;W.status='ended';W.resp=Object.fromEntries(Object.entries(W.resp).map(([k,r])=>[k,{st:r.st}]));W.range='';W.rank=0;
 bumpCard(W.chat,W.msgId);
 W.outside.forEach(k=>{const d=dmId(W.by,k),c=S.chats[d];if(!c)return;const inv=c.msgs.find(m=>m.kind==='whereinv');inv&&bumpCard(d,inv.id)})}
function pickedBlock(W){const p=venue(W.picked);if(!p)return '';
 return `<div class="wpk"><div class="wmap">${miniMap(p.lat,p.lon,128,288,{zoom:.6})}</div><div class="wpn">${esc(p.n)}</div><div class="wpa">${esc(p.ad||p.a||'Bengaluru')}</div>${(()=>{const v=S.viewer,d=whenDate(W.when),t=W.status==='decided'&&d&&W.resp[v]&&W.resp[v].st==='shared'&&trip(p,v);if(!t)return '';const l=new Date(d.getTime()-Math.ceil(t.min/5)*5*6e4);return `<div class="wlb">Leave by <b>${fmt(l.getHours()*60+l.getMinutes())}</b> <span class="wlm">· ${t.min} min</span></div>`})()}<div class="wpr">${esc(W.range||'').replace(/((?:about )?[\d–]+ min)/,'<b>$1</b>')}</div>${W.status==='decided'&&W.ends?`<div class="wend">Locations deleted ${esc(W.ends.replace(/, \d+ \w+ ·/,','))}</div>`:''}</div>`}
function bumpCard(chatId,msgId,line){const c=S.chats[chatId];if(!c)return;const i=c.msgs.findIndex(m=>m.id===msgId);if(i<0)return;const [x]=c.msgs.splice(i,1);
 for(let j=c.msgs.length-1;j>=0;j--)if(c.msgs[j].wsys)c.msgs.splice(j,1); // only the latest @where status line stays
 if(line)c.msgs.push({id:nid(),kind:'sys',wsys:1,text:line,day:'t',t:nowMin()});
 x.t=nowMin();x.day='t';c.msgs.push(x);
 c.members.forEach(k=>{if(k!==S.viewer&&k!==x.from)c.unread[k]=(c.unread[k]||0)+1});refreshAll()}
function whereCardHTML(x,v){
 const W=S.W;if(!W)return '';const st=whereStatus(v),me=W.resp[v],inv=W.invited.includes(v)||W.outside.includes(v);
 let acts='';
 if(W.status==='cancelled')acts=`<div class="acts"><button disabled style="color:#8a8a8e">Closed</button></div>`;
 else if(W.status==='decided')acts=(W.by!==v?(me&&me.st==='shared'?chgActs(W,v):joinActs(W,v)):'')+`<div class="acts"><button data-wa="dir">Directions</button><button data-wa="places">See places</button></div>`;
 else if(W.status==='ended')acts=`<div class="acts"><button data-wa="dir">Directions</button></div>`;
 else if(!inv)acts=joinActs(W,v);
 else if(!me||me.st==='pending')acts=`<div class="acts stack"><button data-wa="share">Share your starting location</button><button data-wa="places">See places</button>${W.by===v?'':'<button class="dec" data-wa="decline">Decline</button>'}</div>`; /* one action per row; like a poll, you can look before you answer; the organiser can't decline their own @where */
 else if(me.st==='declined')acts=joinActs(W,v);
 else acts=`<div class="acts stack"><button data-wa="places">See places</button><button data-wa="chg">Change my location</button></div>`;
 acts=reqRow(W,v)+acts;const pv=venue(W.picked);
 // share progress glides, softly, never past the end
 const shw=st.sh.length/st.ins.length*100,dcw=st.dc.length/st.ins.length*100,pr=WPREV[x.id];WPREV[x.id]={sh:[...st.sh],shw,dcw};
 const avs=st.sh.slice(0,3).map(k=>`<span class="pav${pr&&!pr.sh.includes(k)?' new':''}">${av(k,30)}</span>`).join('');
 const head=`<div class="top"><span class="wi">${I.where}</span><div><div class="k">@where${whatTag(W)}${W.status==='decided'?' · Picked':W.status==='ended'||W.status==='cancelled'?' · Closed':''}</div><div class="tt">${esc(W.title)}</div></div></div>
 ${W.status==='cancelled'||W.status==='ended'?'<div class="ln gone"><b>@where</b> closed. Shared locations deleted.</div>':''}${W.when?`<div class="ln">${I.clock}${esc(W.when.full)}</div>`:''}`;
 if((W.status==='decided'||W.status==='ended')&&pv)return `<div class="wc">${head}${pickedBlock(W)}${acts}</div>`;
 return `<div class="wc">${head}
 <button class="st go" data-wa="view"><span class="stack">${avs}${st.sh.length>3?`<span class="pav more">+${st.sh.length-3}</span>`:''}</span><span class="stx"><span class="st1">${st.sh.length} out of ${st.ins.length} location${st.ins.length>1?'s':''} shared<span class="chev"><svg viewBox="0 0 8 13" width="5" height="9" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 2.5 6 6.5l-4 4"/></svg></span></span>${st.wait.length||st.dc.length?`<span class="st2">${[st.wait.length?st.wait.length+' waiting':'',st.dc.length?`<span class="dcn">${st.dc.length} decline${st.dc.length>1?'s':''}</span>`:''].filter(Boolean).join(' <span class="gdot">·</span> ')}</span>`:''}</span></button>
 <div class="bar"><i class="sm" style="width:${shw}%" data-from="${pr?pr.shw:shw}"></i><i class="dc sm" style="width:${dcw}%" data-from="${pr?pr.dcw:dcw}"></i></div>
 ${acts}</div>`;
}
function whereInviteHTML(x,v){
 const W=S.W;if(!W)return '';const me=W.resp[v],by=W.by;
 if((W.status==='decided'||W.status==='ended')&&venue(W.picked))return `<div class="wc"><div class="top"><span class="wi">${I.where}</span><div><div class="k">@where${whatTag(W)} · ${W.status==='ended'?'Closed':'Picked'}</div><div class="tt">${esc(W.title)}</div></div></div>${W.status==='ended'?'<div class="ln gone"><b>@where</b> closed. Shared locations deleted.</div>':''}${W.when?`<div class="ln">${I.clock}${esc(W.when.full)}</div>`:''}${pickedBlock(W)}<div class="acts"><button data-wa="dir">Directions</button>${W.status==='ended'?'':'<button data-wa="places">See places</button>'}</div></div>`;
 let acts=W.status==='cancelled'?`<div class="acts"><button disabled style="color:#8a8a8e">Closed</button></div>`
  :x.from===v?`<div class="acts"><button data-wa="view">Details</button></div>`
  :me&&me.st==='shared'?`<div class="acts"><button data-wa="view">Details</button><button data-wa="places">See places</button></div>`
  :me&&me.st==='declined'?joinActs(W,v)
  :`<div class="acts stack"><button data-wa="share">Share your starting location</button><button class="dec" data-wa="decline">Decline</button></div>`;
 return `<div class="wc"><div class="top"><span class="wi">${I.where}</span><div><div class="k">@where${whatTag(W)} · Invite</div><div class="tt">${esc(W.title)}</div></div></div>${W.status==='cancelled'?'<div class="ln gone"><b>@where</b> closed. Shared locations deleted.</div>':''}
 <div class="ln">${I.people}${x.from===v?`You invited ${P[x.from===v?S.chats[CUR].members.find(z=>z!==v):by].n}`:`${P[by].n} invited you · from ${esc(S.chats[W.chat].name)}`}</div>
 ${W.when?`<div class="ln">${I.clock}${esc(W.when.full)}</div>`:''}
 ${x.from!==v?`<div class="ln" style="color:#6b6b70;font-size:13px">You’ll see this plan and its results, not the group chat.</div>`:''}
 ${acts}</div>`;
}
function placeMsgHTML(x,v){
 const p=x.v,W=S.W;
 return `<div class="wc" style="width:296px"><div style="height:140px;border-radius:12px;overflow:hidden;margin:2px 0 8px;position:relative">${miniMap(p.lat,p.lon,140,296,{zoom:.6})}</div>
 <div style="padding:0 6px"><div style="font-size:17px;font-weight:600">${esc(p.n)}</div><div style="font-size:13.5px;color:#6b6b70">${esc(p.ad||p.a||'Bengaluru')}</div>
 <div style="margin-top:6px"><span class="fromw">${I.where}Picked with @where · ${esc(x.range)}</span></div></div>
 <div class="acts stack"><button data-pa="dir">${I.dirs}Directions</button>${W&&W.by===S.viewer?`<button data-pa="people">${I.addp}Add or remove people</button><button data-pa="places">${I.map}Change place</button>`:`<button data-pa="people">${I.people}See who’s in</button><button data-pa="places">${I.map}See all places</button>`}</div></div>`;
}
function bindWhereCards(root){
 root.querySelectorAll('.wc').forEach(c=>{if(!c.querySelector('.wi'))return;const W=S.W;if(!W||(W.status!=='decided'&&W.status!=='ended'))return;c.classList.add('tapc');c.onclick=e=>{if(e.target.closest('button'))return;e.stopPropagation();whereDetails()}});
 root.querySelectorAll('[data-wa]').forEach(b=>b.onclick=e=>{e.stopPropagation();const a=b.dataset.wa,v=S.viewer;
  if(a==='ask'){askJoin(v);return}if(a==='unchg'){notNowChg(v);return}if(a==='chg'){startSheet(v,{title:'Change your start',change:true});return}if(a==='unreq'){unAsk(v);return}
  if(a==='share'||a==='join')startSheet(v,{title:a==='join'?'Join @where':'Share your start'});
  else if(a==='decline')alertBox('Decline this @where?','You can still join later while answers are coming in.',[['Cancel',''],['Decline','r',()=>{decline(v);sysMsgQuiet()}]]);
  else if(a==='view')whereDetails();
  else if(a==='places')placesScreen();
  else if(a==='dir')toast('Opens directions in Maps')});
 root.querySelectorAll('[data-pa]').forEach(b=>b.onclick=e=>{e.stopPropagation();const x=S.chats[CUR].msgs.find(m=>m.id===b.closest('.mw').dataset.id);
  if(b.dataset.pa==='dir')toast('Opens directions in Maps');
  else if(b.dataset.pa==='live')openSendLocation(CUR);
  else if(b.dataset.pa==='places')placesScreen();
  else if(b.dataset.pa==='people'){if(S.W.by===S.viewer)editWhere();else whereDetails()}
  else{const W=S.W;openEventCreate(CUR,{name:W.title,loc:x.v.n+(x.v.a?', '+x.v.a:''),when:W.when?{label:W.when.full,day:W.when.day,time:W.when.time}:null,kind:W.kind,fromWhere:x.range});window.storyAt&&storyAt(9)}});
}
function sysMsgQuiet(){}

/* ---------- share start sheet ---------- */
function startSheet(k,{title='Share your start',change=false}={}){
 let sel=(S.W.resp[k]&&S.W.resp[k].start)||startOptions(k)[0];
 const sh=openSheet(`<div class="shd"><button class="xb" data-close>${I.x}</button><span class="ttl">${title}</span><button class="sendb on" data-act="ok">${change?'Save':'Share'}</button></div><div class="sbody" id="ssb"></div>`);
 const draw=()=>{sh.querySelector('#ssb').innerHTML=`<div class="grp" style="padding:14px 16px;display:flex;gap:12px;align-items:center"><span class="wi" style="width:36px;height:44px;display:grid;place-items:center;flex:none;color:var(--wadk)">${I.where.replace('<svg','<svg style="width:26px;height:26px"')}</span><div><div style="font-size:13px;font-weight:600;color:var(--wadk)">@where</div><div style="font-weight:600">${esc(S.W.title)}</div>${S.W.when?`<div style="font-size:13.5px;color:#6b6b70">${esc(S.W.when.full)}</div>`:''}</div></div>
  <div class="lbl">Where are you starting from?</div><div id="ssp">${startPickerHTML(k,sel)}</div>
  <div class="lbl">Shared with the group</div><div class="grp"><div class="it ia"><span class="gic" style="background:#e7f7ec;color:var(--wadk)"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg></span><span>Trip time and distance</span></div></div>
  <div class="lbl">Used for routes</div><div class="grp"><div class="it ia"><span class="gic" style="background:#e8f0fe;color:#1a73e8">${I.map}</span><span>Google Maps<small>Receives starting location to work out routes and traffic.</small></span></div></div>
  <div class="lbl">Kept private</div><div class="grp"><div class="it ia"><span class="gic" style="background:#ffe3e1;color:#b3261e">${I.lock}</span><span>Where you start<small>Hidden from the group, Meta and Meta AI. Deleted when the @where closes.</small></span></div></div>`;

  bindStartPicker(sh.querySelector('#ssp'),k,(s,q)=>{sel=s;if(!q)draw()});applyHints()};
 draw();
 const go=()=>{sh._close();const ns={type:sel.type,l:sel.l,sub:sel.sub,lat:sel.lat,lon:sel.lon};if(change&&S.W.status==='decided'&&k!==S.W.by){askChange(k,ns);return}share(k,ns);toast(change?'Start updated · trips worked out again':'Shared · other members see only your trip times')};
 sh.querySelector('[data-act=ok]').onclick=()=>{if(S.gmaps&&S.gmaps[k])return go(); // asked once per person, like an iPhone permission
  alertBox('Allow Google Maps to use your starting location?','Google Maps uses your starting location to calculate routes and traffic to each place. It is not visible to the group or to Meta.',[['Don’t Allow',''],['Allow','p',()=>{(S.gmaps=S.gmaps||{})[k]=true;go()}]])};
}

/* ---------- details ---------- */
/* WhatsApp Poll votes style: grey dd/mm/yy + darker time, right-aligned */
const atTx=r=>typeof r.at==='number'?(d=>' · '+d.toLocaleDateString('en-GB',{day:'2-digit',month:'2-digit',year:'2-digit'})+' '+fmt(r.at))(dayPlus(Math.floor(r.at/1440))):'';
const sentAt=m=>{const d=dayPlus(Math.floor(m/1440));return `<span class="sat">${d.toLocaleDateString('en-GB',{day:'2-digit',month:'2-digit',year:'2-digit'})} <b>${fmt(m)}</b></span>`};
function whereDetails(){
 const el=layer('page',`${statusBar()}<div class="pbody" id="wd"></div><div class="phd"><button class="gbtn gl" data-act="back">${I.back}</button><span class="ttl">@where</span><span class="sp"></span><button class="gbtn gl" data-act="edit">${I.edit}</button></div>`);
 const draw=()=>{const W=S.W,v=S.viewer,st=whereStatus(v),me=W.resp[v],mine=W.by===v;
  const over=W.status==='cancelled'||W.status==='ended';el.querySelector('[data-act=edit]').hidden=!mine||over;
  const row=k=>{const r=W.resp[k];const out=W.outside.includes(k);
   const btn=r&&r.st==='shared'?`<span class="rs ok">${I.check}</span>`:r&&r.st==='declined'?`<span class="rs no">${I.x}</span>`:`<span class="rs wt">${W.status==='ended'?'Didn’t share':'Waiting…'}</span>`;
   const at=r&&r.st!=='pending'&&typeof r.at==='number'?sentAt(r.at):'';
   return `<div class="it ia">${av(k,40)}<span style="flex:1;min-width:0">${k===v?'You':P[k].n}${out?' <span class="tag y">Outside group</span>':''}</span>${at}${btn}</div>`};
  const order=[...st.sh,...st.wait,...st.dc];
  el.querySelector('#wd').innerHTML=`<div class="ptitle">${esc(W.title)}</div><div class="pk">${W.when?`<span>${esc(W.when.full)}</span>`:'<span>No time set</span>'}</div>
  ${W.status==='cancelled'?`<div class="waitbox" style="background:#ffe3e1;color:#7a1d16">${I.x}This @where was closed before a place was picked. Shared locations were deleted.</div>`:''}
  ${W.status==='ended'?`<div class="waitbox">${I.check}<span>This @where is closed. Shared locations were deleted. Only the place is kept.</span></div>`:''}
  ${W.status==='decided'&&W.ends?`<div class="waitbox">${I.clock}<span>Closes ${esc(W.ends)}${W.endsWhy?', '+W.endsWhy:''}. Shared locations are deleted then.${mine?' You can change the place until then.':''}</span>${mine?'<span class="trfa" data-act="keep">Change</span>':''}</div>`:''}
  ${W.status==='collecting'&&st.wait.length?`<div class="waitbox">${I.clock}<span>Places update as more people share.</span></div>`:''}
  ${W.outside.includes(v)?`<div class="grp"><div class="ghd">Sent to</div>${[W.by,v].map(row).join('')}<div class="it ia"><span class="av anondot" style="width:40px;height:40px"></span><span style="flex:1">Others in the group<small>Names stay hidden. You’re outside the group.</small></span></div>`:`<div class="grp"><div class="ghd">Sent to<span>${st.sh.length} out of ${st.ins.length} shared</span></div>${order.map(row).join('')}`}
   ${!mine&&W.status==='collecting'?'':''}</div>
  ${mine&&!over&&Object.keys(REQ()).length?`<div class="lbl">Asked to join · ${Object.keys(REQ()).length}</div><div class="grp">${Object.keys(REQ()).map(k=>`<div class="it ia">${av(k,40)}<span style="flex:1;min-width:0">${P[k].n}<small>${W.resp[k]&&W.resp[k].st==='declined'?'Declined, then asked again':W.status==='decided'?'Asked after the pick':'Not in this @where yet'}</small></span><button class="smallbtn rqno" data-np="${k}">Not now</button><button class="smallbtn rqok" data-ap="${k}">Approve</button></div>`).join('')}</div>`:''}
  ${mine&&!over&&Object.keys(CHG()).length?`<div class="lbl">Asked to change location · ${Object.keys(CHG()).length}</div><div class="grp">${Object.keys(CHG()).map(k=>`<div class="it ia">${av(k,40)}<span style="flex:1;min-width:0">${P[k].n}<small>${chgEffect(k)||'New starting location'}</small></span><button class="smallbtn rqno" data-nc="${k}">Not now</button><button class="smallbtn rqok" data-ac="${k}">Approve</button></div>`).join('')}</div>`:''}
  ${me&&me.st==='shared'&&!over?`<div class="lbl">Your starting location</div><div class="grp"><button class="it ia" data-act="chg"><span class="gic" style="background:var(--fill)">${I.locarrow}</span><span style="flex:1">${esc(startLabel(me.start))}<small>Only you can see this${W.status==='decided'&&!mine?` · Changes need ${esc(P[W.by].n)}’s approval`:''}</small></span><span class="chgl">Change</span><span class="chev">${I.chev}</span></button></div>`:''}
  ${!over?`<button class="bigbtn" data-act="places" ${st.sh.length<2?'disabled':''}>${st.sh.length<2?'Places show up when 2 people share':'See places'}</button>`:''}
  ${me&&me.st==='pending'&&W.status==='collecting'?`<button class="bigbtn" data-act="share">Share your starting location</button>`:''}
  ${me&&me.st==='shared'&&!mine&&(W.status==='collecting'||W.status==='decided')?`<button class="bigbtn red" data-act="leave">Stop sharing</button>`:''}
  ${mine&&(W.status==='collecting'||W.status==='decided')?`<button class="bigbtn red" data-act="close">Close @where now</button>`:''}
  <div class="note" style="display:flex;gap:8px;margin-top:16px">${I.lock.replace('<svg','<svg style="width:16px;height:16px;flex:none;margin-top:1px"')}<span>Nobody sees where anyone starts from, including you. Other members only see trip times and distances. Shared locations are deleted when the @where closes.</span></div>`;
  el.querySelectorAll('[data-ap]').forEach(b=>b.onclick=()=>approveJoin(b.dataset.ap));el.querySelectorAll('[data-ac]').forEach(b=>b.onclick=()=>approveChg(b.dataset.ac));el.querySelectorAll('[data-nc]').forEach(b=>b.onclick=()=>notNowChg(b.dataset.nc));el.querySelectorAll('[data-np]').forEach(b=>b.onclick=()=>notNow(b.dataset.np));
  el.querySelectorAll('[data-remind]').forEach(b=>b.onclick=()=>remind(b.dataset.remind));
  const on=(s,f)=>{const b=el.querySelector(s);if(b)b.onclick=f};
  on('[data-act=places]',()=>placesScreen());on('[data-act=share]',()=>startSheet(v));on('[data-act=chg]',()=>startSheet(v,{title:'Change your start',change:true}));
  on('[data-act=remall]',()=>st.wait.forEach(remind));
  on('[data-act=keep]',()=>keepSheet(W,()=>{setEnd(W);refreshAll()}));
  on('[data-act=leave]',()=>alertBox('Stop sharing your location?','Your location is deleted right away and you’ll count as a decline. To come back, '+P[W.by].n+' will need to approve it.',[['Cancel',''],['Stop sharing','r',()=>{decline(v)}]]));
  // one Close for the organiser, before or after a place is picked (closing early; it also closes on its own at the set time)
  on('[data-act=close]',()=>W.status==='decided'?alertBox('Close this @where now?','Everyone’s shared locations are deleted. The picked place stays in the chat.',[['Keep open',''],['Close','r',()=>{endWhere(v);popTo('chat')}]])
   :alertBox('Close this @where now?','No place has been picked yet. Everyone’s shared locations are deleted.',[['Keep open',''],['Close','r',()=>{W.status='cancelled';W.resp=Object.fromEntries(Object.entries(W.resp).map(([k,r])=>[k,{st:r.st}]));stopSim();bumpCard(W.chat,W.msgId);W.outside.forEach(k=>{const c=S.chats[dmId(W.by,k)];const inv=c&&c.msgs.find(m=>m.kind==='whereinv');inv&&bumpCard(dmId(W.by,k),inv.id)});pop()}]]));
  applyHints()};
 el.refresh=draw;draw();
 el.querySelector('[data-act=back]').onclick=pop;el.querySelector('[data-act=edit]').onclick=editWhere;
 push(el,'page');
}
function remind(k){S.W.reminded[k]=true;toast(`Reminder sent to ${P[k].n}`);simRemind(k);refreshAll();if(k==='T')window.storyAt&&storyAt(4)}
function editWhere(onlyTime){ // onlyTime: just the arrival time, from the places screen
 const W=S.W,c=S.chats[W.chat];let when=W.when,title=W.title;
 const canPeople=W.status!=='cancelled';
 const inv=new Set(W.invited),st={outside:[...W.outside],gsize:c.members.length};
 const nameOf=k=>k===S.viewer?'You':P[k].n;
 // same time picker as when creating it (Arrive by date + time, Add a time switch)
 const wd=W.when&&W.when.iso?new Date(W.when.iso):null;const ws={when:W.when,wp:{on:!!W.when,d:wd||nextHour(),open:null,vy:(wd||nextHour()).getFullYear(),vm:(wd||nextHour()).getMonth()}};
 const sh=openSheet(`<div class="shd"><button class="xb" data-close>${I.x}</button><span class="ttl">${onlyTime?'Arrive-by time':'Edit @where'}</span><button class="sendb on" data-act="ok">Save</button></div><div class="sbody" id="eb"></div>`);
 const draw=()=>{const ins=[...inv,...st.outside],notIn=c.members.filter(k=>!inv.has(k));
  if(onlyTime){sh.querySelector('#eb').innerHTML=`<div class="lbl">Arrive-by time <span style="font-size:13px">Optional</span></div><div class="grp wwhen" id="ewhen"></div><div class="abdef">When everyone arrives at destination. Used to estimate traffic and trip times. Everyone in the @where is informed.</div>`;mountWhen(sh.querySelector('#ewhen'),ws);return}
  sh.querySelector('#eb').innerHTML=`<div class="lbl">Name</div><div class="grp"><div class="it"><input class="tin" id="et" value="${esc(title)}"></div></div>
  <div class="lbl">Arrive-by time <span>Optional</span></div><div class="grp wwhen" id="ewhen"></div><div class="abdef">When everyone arrives at destination. Used to estimate traffic and trip times.</div>
  ${canPeople?`<div class="lbl">Send to <span>${pplN(ins.length)}</span></div><div class="grp">
   ${ins.map(k=>{const out=st.outside.includes(k),r=W.resp[k];return `<div class="it ia">${av(k,36)}<span style="flex:1;min-width:0">${nameOf(k)}${out?' <span class="tag y">Outside group</span>':''}${k===W.by?'':`<small>${!r?'Will get the @where':r.st==='shared'?'Shared'+atTx(r):r.st==='declined'?'Can’t make it'+atTx(r):'Waiting'}</small>`}</span>${k===W.by?'':`<button class="smallbtn" data-rm="${k}" style="background:#ffe9e7;color:#d70015">Remove</button>`}</div>`}).join('')}
   ${notIn.map(k=>`<button class="it ia" data-add="${k}">${av(k,36)}<span style="flex:1">${P[k].n}<small>In the group, not in this @where</small></span><span class="smallbtn">Add</span></button>`).join('')}
   <button class="it ia" data-act="outside"><span class="gic" style="background:#e7f7ec;color:var(--wadk)">${I.addp}</span>Add someone outside the group</button></div>
   <div class="note">Removing someone deletes their start and takes them out of the trip times.</div>`:''}`;
  sh.querySelector('#et').oninput=e=>title=e.target.value;mountWhen(sh.querySelector('#ewhen'),ws);
  sh.querySelectorAll('[data-rm]').forEach(b=>b.onclick=()=>{const k=b.dataset.rm;inv.delete(k);st.outside=st.outside.filter(x=>x!==k);draw()});
  sh.querySelectorAll('[data-add]').forEach(b=>b.onclick=()=>{inv.add(b.dataset.add);draw()});
  const o=sh.querySelector('[data-act=outside]');if(o)o.onclick=()=>pickOutside(st,draw)};
 draw();
 sh.querySelector('[data-act=ok]').onclick=()=>{const v=S.viewer,ch=[];if(title.trim()&&title.trim()!==W.title){W.title=title.trim();ch.push(`the name to “${esc(W.title)}”`)}
  when=ws.when;if((when&&when.full)!==(W.when&&W.when.full)){W.when=when;ch.push(when?`the time to ${esc(when.full)}`:'the time to “not set”');if(W.status==='decided')setEnd(W)}
  const before=[...W.invited,...W.outside],after=[...inv,...st.outside];
  const added=after.filter(k=>!before.includes(k)),removed=before.filter(k=>!after.includes(k));
  if(canPeople){W.removed=(W.removed||[]).filter(k=>!added.includes(k)).concat(removed);
   removed.forEach(k=>delete W.resp[k]);added.forEach(k=>W.resp[k]={st:'pending'});
   st.outside.filter(k=>!W.outside.includes(k)).forEach(k=>{const d=dmId(W.by,k);if(!S.chats[d])mkChat(d,{kind:'dm',members:[W.by,k]});addMsg(d,{from:W.by,kind:'whereinv'})});
   W.invited=[...inv];W.outside=[...st.outside];
   const list=a=>a.map(nameOf).join(', ');
   if(added.length)ch.push(`added ${list(added)} to the @where`);if(removed.length)ch.push(`removed ${list(removed)} from the @where`)}
  sh._close();ch.forEach(x=>sysMsg(W.chat,'',`<b>You</b> ${x.startsWith('added')||x.startsWith('removed')?x:'changed '+x+' in the @where'}`));refreshAll()};
}

/* ---------- places ---------- */
// smooth re-sorts: faces slide along their trip line and cards slide to their new rank (FLIP); new faces pop in, nothing jumps
var THZ=.6;
function flipSnap(b){const m={c:{},f:{},h:{},th:{},i:{}};b.querySelectorAll('.pcb').forEach((c,i)=>{const r=c.getBoundingClientRect(),id=c.dataset.v;m.c[id]=r.top;m.i[id]=i;m.th[id]=c.querySelector('.th');
 c.querySelectorAll('.face').forEach(f=>{const k=id+'|'+f.dataset.k;m.f[k]=f.getBoundingClientRect().left-r.left;m.h[k]=f.outerHTML})});return m}
function flipPlay(b,m){if(!m||!Object.keys(m.c).length)return;const E='cubic-bezier(.4,0,.2,1)',D=720;let moved=false; // gentle start and finish: no sudden jump
 b.querySelectorAll('.pcb').forEach(c=>{const id=c.dataset.v,oth=m.th[id],nth=c.querySelector('.th');
  if(oth&&nth){const had=!!oth.querySelector('.ptick');oth.innerHTML=nth.innerHTML;oth.className=nth.className;nth.replaceWith(oth);const t=oth.querySelector('.ptick');if(t&&had)t.style.animation='none'}}); // same photo element, and a tick that was already there doesn't fade in again
 b.querySelectorAll('.pcb').forEach((c,ci)=>{const r=c.getBoundingClientRect(),id=c.dataset.v,rk=m.i[id]-ci; // rk: how many places it changed rank by
  if(id in m.c){const dy=m.c[id]-r.top;
   if(Math.abs(dy)>1&&!rk){moved=true;c.animate([{translate:`0 ${dy}px`},{translate:'0 0'}],{duration:420,easing:E})} // same rank, just pushed by a card growing or shrinking: plain slide
   else if(Math.abs(dy)>1){moved=true;const cap=Math.abs(dy)>320,d0=cap?Math.sign(dy)*320:dy;c.animate(cap?[{translate:`0 ${d0}px`,opacity:0},{opacity:1,offset:.35},{translate:'0 0',opacity:1}]:[{translate:`0 ${dy}px`},{translate:'0 0'}],{duration:D,easing:E}); // long jumps start close by and fade in, so nothing streaks across the screen
    if(rk>0){c.style.zIndex=3;const l=c.animate([{scale:1,boxShadow:'0 0 0 rgba(0,0,0,0)'},{scale:1.02,boxShadow:'0 10px 26px rgba(0,0,0,.14)'},{scale:1,boxShadow:'0 0 0 rgba(0,0,0,0)'}],{duration:D,easing:'ease-in-out'});l.onfinish=l.oncancel=()=>c.style.zIndex=''} // rising card lifts and passes over
    else{c.style.zIndex=1;setTimeout(()=>c.style.zIndex='',D)}}}
  else{moved=true;c.animate([{opacity:0,translate:'0 10px'},{opacity:1,translate:'0 0'}],{duration:420,easing:E})}
  c.querySelectorAll('.face').forEach(f=>{const k=id+'|'+f.dataset.k;if(!(id in m.c))return;
   if(k in m.f){const dx=m.f[k]-(f.getBoundingClientRect().left-r.left);if(Math.abs(dx)>.5){moved=true;f.animate([{translate:`${dx}px 0`},{translate:'0 0'}],{duration:D,easing:E})}}
   else{moved=true;f.animate([{opacity:0},{opacity:1}],{duration:360,easing:'ease-out'})}}); // new face fades in, no pop
  if(id in m.c){const tr=c.querySelector('.track');Object.keys(m.h).filter(k=>k.startsWith(id+'|')&&!c.querySelector(`.face[data-k="${k.split('|')[1]}"]`)).forEach(k=>{
   const t=document.createElement('div');t.innerHTML=m.h[k];const g=t.firstChild;g.style.pointerEvents='none';tr.appendChild(g);
   g.animate([{opacity:1},{opacity:0}],{duration:300,easing:'ease-in',fill:'forwards'}).onfinish=()=>g.remove()})}});
 if(moved)b._busy=Date.now()+D}
function placesScreen(){if(S.viewer!=="K")S.sawPlaces=true;
 const W=S.W,v=S.viewer;
 const ui={filter:W.pri&&W.pri.length?'for':'fair',unit:'min',forK:[...(W.pri||[])],sel:[]}; /* priority belongs to whoever started the @where; everyone sees the same order */
 const el=layer('page places',`${statusBar()}<div class="pbody plb" id="plb"></div>
 <div class="phd"><button class="gbtn gl" data-act="back">${I.back}</button><span class="sp"></span><div id="ptl" hidden></div><span class="sp"></span><span style="width:44px"></span></div>
 <div class="pact" id="pact"></div>`);
 const liveFor=()=>ui.forK.filter(k=>sharedKeys().includes(k)); // only people who still share count
 const allPri=()=>ui.filter==='for'&&liveFor().length>0&&sharedKeys().every(k=>ui.forK.includes(k)); // everyone has priority = nobody does: keep the fairest order
 const effF=()=>allPri()||(ui.filter==='for'&&!liveFor().length)?'fair':ui.filter;
 const L=()=>rankVenues(effF(),ui.unit,liveFor(),ui.sel); // ticked places never drop out when new shares re-rank the list
 const face=k=>av(k,22);
 const draw=()=>{
  const st=whereStatus(v),list=L(),meS=W.resp[v]&&W.resp[v].st==='shared',b=el.querySelector('#plb'),sc=b.scrollTop;
  const old=flipSnap(b);
  const nm=k=>k===v?'you':P[k].n,fk=liveFor(),forLbl=fk.length===1?nm(fk[0]):fk.length===2?nm(fk[0])+' & '+nm(fk[1]):fk.length+' people';
  const F=[['for',ui.filter==='for'&&fk.length?`Priority: ${(t=>t.charAt(0).toUpperCase()+t.slice(1))(allPri()?'Everyone':fk.length>1?nm(fk[0])+' +'+(fk.length-1):forLbl)}<span class="fx" data-clr aria-label="Clear priority">${I.x}</span>`:`Priority<svg class="fcv" viewBox="0 0 12 12" aria-hidden="true"><path d="M3 4.5 6 7.5 9 4.5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>`]]; // the list is always fairest; this only tilts it towards chosen people
  b.innerHTML=`<div class="psticky"><div class="phrow"><div class="ptitle" id="ph">${W.status==='decided'?'Picked':'Fairest places'}</div>${W.by!==v?`<div class="useg sm" role="tablist" aria-label="Rank by"><button role="tab" data-u="min" aria-selected="${ui.unit!=='km'}">Time</button><button role="tab" data-u="km" aria-selected="${ui.unit==='km'}">Distance</button><i class="uth ${ui.unit==='km'?'r':''}"></i></div>`:''}</div>
  ${W.by===v?`<div class="ctrow"><div class="useg" role="tablist" aria-label="Rank by"><button role="tab" data-u="min" aria-selected="${ui.unit!=='km'}">Time</button><button role="tab" data-u="km" aria-selected="${ui.unit==='km'}">Distance</button><i class="uth ${ui.unit==='km'?'r':''}"></i></div>
  <div class="fchips" id="fch">${(W.by===v?F:[]).map(([k,l,ic])=>`<button class="fchip ${ui.filter===k?'on':''}" data-f="${k}">${l}</button>`).join('')}</div></div>`:''}</div>
  <div class="psub why">Smallest gap between everyone’s ${ui.unit==='km'?'distances':'trip times'}</div><div class="psub">Based on <span class="whol" data-who>${W.outside.includes(v)?'everyone who has shared':st.sh.length+' of '+st.ins.length+' people'}</span></div>${W.by!==v&&effF()==='for'?(()=>{const lk=liveFor(),out=W.outside.includes(v),who=out?(lk.includes(v)?(lk.length>1?'you and others':'you'):'some people'):(a=>a.length>2?a.slice(0,-1).join(', ')+' and '+a[a.length-1]:a.join(' and '))(lk.map(k=>k===v?'you':P[k].n));return `<div class="psub pri">${P[W.by].n} gave priority to ${who}</div>`})():''}
  ${(()=>{const w=W.when,mine=W.by===v;return `${!w&&!(mine&&(W.status==='collecting'||W.status==='decided'))?'':`<div class="trf"><span>${w?`Arrive by ${arrLbl(w)}`:'Arrive by time'}</span>${mine&&(W.status==='collecting'||W.status==='decided')?`<span class="trfa" data-addt>${w?'Change':'Add a time'}</span>`:''}</div>`}`})()}
  ${st.wait.length&&W.status==='collecting'?`<div class="waitbox">${I.clock}<span>Places update as more people share.</span></div>`:''}
  ${(()=>{const far=farOff();if(!far.length)return '';const me=far.includes(v);return `<div class="ai far"><span class="orb">${META}</span><div>${me?'Your trip is much longer than everyone else’s, so places are ranked for the others. Starting somewhere else?':`${far.map(k=>P[k].n).join(' and ')}${far.length>1?'’re':'’s'} trip is much longer than everyone else’s, so places are ranked for the rest of the group.`}<small>Meta AI · Based on trip times and distances only</small>${me?`<button class="smallbtn" data-act="chgstart">Change my start</button>`:''}</div></div>`})()}
  ${list[0]?aiLine(list[0],0,list,effF(),list[0].ts.find(t=>t.k===v),forLbl,ui.unit):''}
  ${(()=>{const far=farOff(),K=ui.unit==='km',U=K?'km':'min',step=K?5:10,mv=t=>K?Math.max(1,Math.round(t.km)):R5(t.min),sc=K?Math.max(15,Math.ceil(Math.max(0,...list.map(x=>x.khi))/5)*5):Math.max(40,Math.ceil(Math.max(0,...list.map(x=>R5(x.tmax)))/10)*10);const ticks=[];for(let t=0;t<sc;t+=step)ticks.push(t);
   return list.map((x,i)=>{const p=x.v,mt=x.ts.find(t=>t.k===v),lo=K?x.klo:R5(x.tmin),hi=K?x.khi:R5(x.tmax),pk=ui.sel.includes(p.id),dec=W.picked===p.id,stack={};
   const fs=[...x.ts].sort((a,b)=>(a.k===v)-(b.k===v)||mv(a)-mv(b));
   return `<div class="pc pcb ${pk||dec?'sel':''}" data-v="${p.id}"><div class="th" style="background-image:${venueBg(p)}">${pk?'<span class="ptick"></span>':''}</div>
   <div class="bd"><div class="top"><div class="nm"><span class="rkn">${i+1}</span>${esc(p.n)}</div></div><div class="meta"><span class="ar">${esc(p.a||'Bengaluru')}</span>${dec?' · <span class="tag g">Picked</span>':''}</div>
   <div class="evt">${K?'Everyone travels':'Everyone takes'} <b class="rngt">${lo===hi?'~'+lo:lo+'–'+hi} ${U}</b><span class="rgr"> · ${hi-lo} ${U} apart</span></div></div>
   <div class="full"><div class="track"><span class="axis"></span>${ticks.map(t=>`<span class="tk" style="left:${t/sc*100}%">${t}</span>`).join('')}<span class="tk end" style="left:100%">${sc}</span>
   ${(()=>{const g={};fs.forEach(t=>{const m=Math.min(sc,mv(t));(g[m]=g[m]||[]).push(t)});
     const anon=S.W.outside.includes(v); /* someone outside the group sees only a grey band for everyone's range (no names, no headcount) and their own dot */
     if(anon){const me=fs.find(t=>t.k===v);return `<span class="rband" style="left:${Math.min(sc,lo)/sc*100}%;width:${(Math.min(sc,hi)-Math.min(sc,lo))/sc*100}%" data-tip="${K?'Everyone travels':'Everyone takes'} ${lo===hi?'~'+lo:lo+'–'+hi} ${U}" aria-label="Everyone takes ${lo}–${hi} ${K?'kilometres':'minutes'}"></span>`+(me?`<button data-k="${v}" class="face me" style="left:${Math.min(sc,mv(me))/sc*100}%;z-index:9" data-tip="You · ${mv(me)} ${U}" aria-label="You, ${mv(me)} ${K?'kilometres':'minutes'}">${av(v,22)}</button>`:'')}
     return Object.entries(g).map(([m,arr])=>arr.map((t,j)=>{const off=(j-(arr.length-1)/2)*13;const hide=anon&&t.k!==v;const nm=t.k===v?'You':hide?'':P[t.k].n;
      return `<button data-k="${hide?'':t.k}" class="face ${t.k===v?'me':''} ${hide?'anon':''} ${far.includes(t.k)?'far':''}" style="left:calc(${m/sc*100}% + ${off}px);z-index:${t.k===v?9:2+j}" data-tip="${hide?'':esc(nm)+' · '}${mv(t)} ${U}${far.includes(t.k)?' · far off':''}" aria-label="${hide?'Someone':esc(nm)}, ${mv(t)} ${K?'kilometres':'minutes'}">${hide?'<span class="av anondot"></span>':av(t.k,22)}</button>`}).join('')).join('')})()}</div>
   <div class="mine2"><span>${mt?(K?`You: <b>${mt.km} km</b> · ${mt.min} min`:`You: <b>${mt.min} min</b> · ${mt.km} km`):'Share your starting location to see your trip'}</span>${pk?`<button class="pdl" data-det="${p.id}">Details${I.chev}</button>`:''}</div></div></div>`}).join('')})()}
  <div class="note" style="display:flex;gap:8px;margin:6px 4px 90px">${I.lock.replace('<svg','<svg style="width:16px;height:16px;flex:none;margin-top:1px"')}<span>No map of people. The group only sees trip times and distances, never where anyone starts from.</span></div>`;
  b.scrollTop=sc;flipPlay(b,old);
  b.querySelectorAll('.pcb .face').forEach(f=>f.onclick=e=>{e.stopPropagation();const on=!f.classList.contains('tip');b.querySelectorAll('.face.tip').forEach(x=>x.classList.remove('tip'));f.classList.toggle('tip',on)});
  const pa=el.querySelector('#pact');
  if(W.status==='decided'){const p=venue(W.picked);pa.innerHTML=`<button class="bigbtn sec" data-act="back2">Picked: ${esc(p.n)}</button>`}
  else if(W.status==='cancelled')pa.innerHTML='';
  else if(W.by!==v)pa.innerHTML=`<div class="note" style="text-align:center;width:100%">Whoever started the <b>@where</b> picks the place.</div>`;
  else{const c=ui.sel[0]&&venue(ui.sel[0]);pa.innerHTML=`<button class="bigbtn" data-act="pick" ${c?'':'disabled'}>${c?'Pick '+esc(c.n):'Choose a place to pick'}</button>`}
  bind();applyHints();
 };
 function bind(){
  el.querySelectorAll('[data-f]').forEach(b=>b.onclick=e=>{if(Date.now()-(el._tap||0)<600)return;chipTap(!!e.target.closest('[data-clr]'))});
  // the organiser taps anywhere on a place to choose it; everyone else (and Details) opens the place
  el.querySelectorAll('.pc').forEach(c=>c.onclick=()=>{if(Date.now()-(el._tap||0)<600)return;cardTap(c.dataset.v)});
  el.querySelectorAll('[data-u]').forEach(b=>b.onclick=()=>{if(Date.now()-(el._tap||0)<600)return;unitTap(b.dataset.u)});
  el.querySelectorAll('[data-addt]').forEach(b=>b.onclick=()=>{if(Date.now()-(el._tap||0)<600)return;editWhere(true)}); // organiser adds a meet-up time so trips allow for that hour's traffic
  el.querySelectorAll('[data-who]').forEach(b=>b.onclick=()=>{if(Date.now()-(el._tap||0)<600)return;whereDetails()}); // who shared, who's waiting, who declined
  el.querySelectorAll('[data-det]').forEach(b=>b.onclick=e=>{e.stopPropagation();if(Date.now()-(el._tap||0)<600)return;placeDetail(b.dataset.det,ui)});
  const on=(s,f)=>{const b=el.querySelector(s);if(b)b.onclick=f};
  on('[data-act=pick]',()=>pickPlace(ui.sel[0]));on('[data-act=back2]',()=>popTo('chat'));on('[data-act=chgstart]',()=>startSheet(v,{title:'Change your start',change:true}));
 }
 const unitTap=u=>{if(ui.unit===u)return;const was=ui.unit;ui.unit=u;draw();const th=el.querySelector('.uth');th&&th.animate([{transform:was==='km'?'translateX(100%)':'none'},{transform:u==='km'?'translateX(100%)':'none'}],{duration:320,easing:'cubic-bezier(.3,.9,.3,1)'})}; // Time | Distance
 const chipTap=clr=>{if(clr){ui.filter='fair';ui.forK=[];W.pri=[];draw()}else forSheet()};
 const cardTap=id=>{if(W.status==='collecting'&&W.by===v){ui.sel=ui.sel[0]===id?[]:[id];draw();window.storyAt&&storyAt(ui.sel.length?6:5)}else placeDetail(id,ui)};
 // friends' shares redraw the list every few seconds; a tap whose press and release land on different copies of a button gets no click,
 // so taps are read on release from the page itself (which never redraws), and the normal click is skipped when this already handled it
 {let pd=null;el.addEventListener('pointerdown',e=>{const f=e.target.closest('[data-f]'),d=e.target.closest('[data-det]'),c=e.target.closest('.pc'),w=e.target.closest('[data-who]'),at=e.target.closest('[data-addt]'),u=e.target.closest('[data-u]');pd=(f||d||c||w||at||u)&&!e.target.closest('.face')?{x:e.clientX,y:e.clientY,u:u&&u.dataset.u,at:!!at,w:!!w,f:!!f,clr:!!e.target.closest('[data-clr]'),det:d&&d.dataset.det,v:c&&c.dataset.v}:null});
  el.addEventListener('pointerup',e=>{const p=pd;pd=null;if(!p||Math.hypot(e.clientX-p.x,e.clientY-p.y)>10)return;el._tap=Date.now();if(p.u)unitTap(p.u);else if(p.at)editWhere(true);else if(p.w)whereDetails();else if(p.f)chipTap(p.clr);else if(p.det)placeDetail(p.det,ui);else if(p.v)cardTap(p.v)})}
 function forSheet(){const st=whereStatus(v);let pick=[...ui.forK];
  const sh=openSheet(`<div class="shd"><button class="xb" data-close>${I.x}</button><span class="ttl">Priority</span><button class="sendb on" data-act="ok">Done</button></div><div class="sbody">
  <div class="note" style="margin:0 18px 12px">Places are ranked to give these people the shortest trips, while keeping trip times fair for everyone else.</div>
  <div class="frow"><span>${st.sh.length} shared</span><button class="fclr" data-act="clr">Clear</button></div>
  <div class="grp">${st.sh.map(k=>`<button class="it ia" data-k="${k}">${av(k,36)}<span style="flex:1">${k===v?'You':P[k].n}</span><span class="ck ${pick.includes(k)?'on':''}"></span></button>`).join('')}</div><div class="note fall" style="margin:10px 18px 0"></div></div>`);
  const sync=()=>{const all=st.sh.every(k=>pick.includes(k));sh.querySelector('.fall').textContent=all?'Everyone has priority, so the list stays in the fairest order.':'';const cb=sh.querySelector('[data-act=clr]');cb.disabled=!pick.length;cb.textContent=!pick.length?'Clear':all?'Clear (all)':`Clear (${pick.length})`;sh.querySelectorAll('[data-k]').forEach(b=>b.querySelector('.ck').classList.toggle('on',pick.includes(b.dataset.k)))};sync();
  sh.querySelector('[data-act=clr]').onclick=()=>{pick=[];sync()};
  sh.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{const k=b.dataset.k;pick=pick.includes(k)?pick.filter(z=>z!==k):[...pick,k];sync()});
  sh.querySelector('[data-act=ok]').onclick=()=>{ui.forK=pick;W.pri=[...pick];ui.filter=pick.length?'for':'fair';sh._close();draw()}}
 el.querySelector('[data-act=back]').onclick=pop;
 el.refresh=()=>{const b=el.querySelector('#plb'),w=(b._busy||0)-Date.now();clearTimeout(b._rt);if(w>0)b._rt=setTimeout(()=>el.refresh(),w+40);else draw()};draw();
 push(el,'places');
 window.storyAt&&storyAt(5);
}
function placeDetail(id,ui){
 const W=S.W,v=S.viewer,p=venue(id);
 const el=layer('page',`${statusBar()}<div class="pbody pdbody"><div class="detail-hero" style="background-image:${venueBg(p)}"></div><div id="pdb"></div></div>
 <div class="pact" id="pdact"></div>
 <div class="phd"><button class="gbtn gl" data-act="back">${I.back}</button><span class="sp"></span><button class="gbtn gl" data-act="sh">${I.share}</button></div>`);
 const draw=()=>{const ks=sharedKeys(),ts=ks.map(k=>({k,...trip(p,k)})),mins=ts.map(t=>t.min),lo=Math.min(...mins),hi=Math.max(...mins),mt=ts.find(t=>t.k===v),sc=Math.max(40,hi+5);
  el.querySelector('#pdb').innerHTML=`<div class="ptitle">${esc(p.n)}</div><div class="pk">${venueTags(p,W.kind).map(t=>`<span class="tag g">${esc(t)}</span>`).join('')}</div>
  <div class="pmap">${miniMap(p.lat,p.lon,150,400,{zoom:.5})}<div class="pmapc">Only the place is shown, not anyone’s location.</div></div>
  <div class="grp"><div class="it ia" style="align-items:flex-start"><span class="gic" style="background:#e7f7ec;color:var(--wadk)">${I.locarrow}</span><span>${esc(p.ad||p.a||'Bengaluru')}</span></div></div>
  <div class="lbl">Trip times${W.when?' · '+esc(W.when.full):''}</div>
  <div class="grp tripl"><div class="it ia">${av(v,36)}<span style="flex:1">${mt?'Your trip<small>'+esc(startLabel(W.resp[v].start))+' · '+mt.km+' km</small>':'Your trip<small>Share your starting location to see it</small>'}</span><em><b>${mt?mt.min+' min':'—'}</b></em></div>
   </div><div class="lbl">Everyone’s trip · ${R5(lo)===R5(hi)?'~'+R5(lo):R5(lo)+'–'+R5(hi)} min</div><div class="grp">${W.outside.includes(v)?`<div class="it ia"><span class="av anondot" style="width:36px;height:36px"></span><span style="flex:1">Everyone else<small>Names stay hidden. You’re outside the group.</small></span><b style="font-weight:600">${R5(lo)===R5(hi)?'~'+R5(lo):R5(lo)+'–'+R5(hi)} min</b></div>`:[...ts].filter(t=>t.k!==v).sort((a,b)=>a.min-b.min).map(t=>`<div class="it ia">${av(t.k,36)}<span style="flex:1">${P[t.k].n}${farOff().includes(t.k)?'<small>Much longer trip · left out of the ranking</small>':''}</span><b style="font-weight:600">${R5(t.min)} min</b></div>`).join('')}</div>
  ${aiLine({ts,tmin:lo,tmax:hi,max:hi},1,[{tmax:rankVenues('fair','min').best}],'x',mt)}
`;
  // actions sit in the same pinned bottom bar as the places list
  const pk=W.status==='collecting'&&W.by===v?'Pick this place':W.status==='decided'&&W.by===v&&W.picked!==id?'Change to this place':'';
  el.querySelector('#pdact').innerHTML=`<button class="bigbtn sec" data-act="dir">Directions</button>${pk?`<button class="bigbtn" data-act="pick">${pk}</button>`:''}`;
  const on=(s,f)=>{const b=el.querySelector(s);if(b)b.onclick=f};
  on('[data-act=pick]',()=>pickPlace(id));on('[data-act=dir]',()=>toast('Opens directions in Maps'))};
 el.refresh=draw;draw();el.querySelector('[data-act=back]').onclick=pop;el.querySelector('[data-act=sh]').onclick=()=>scopePop();
 push(el,'page');
}
const arrLbl=w=>w.time?(w.day==='Today'?`${w.time} today`:`${w.time} · ${w.day}`):w.label;
function rangeFor(id){const p=venue(id),ms=sharedKeys().map(k=>trip(p,k).min);const lo=R5(Math.min(...ms)),hi=R5(Math.max(...ms));return lo===hi?`Everyone takes about ${lo} min`:`Everyone takes ${lo}–${hi} min`} // rounded so nobody can work out a friend's exact start
function pickPlace(id){
 const W=S.W,v=S.viewer,p=venue(id);
 const chg=W.status==='decided';alertBox(chg?`Change to ${p.n}?`:`Pick ${p.n}?`,chg?`Everyone in the @where is informed about the new place.`:`Everyone in the @where is informed.`,[['Cancel',''],[chg?'Change':'Pick','p',()=>{popTo('chat');doPick(id,v);window.storyAt&&storyAt(10)}]]); // no scripted friend reply after the pick
}
function doPick(id,by){ /* shared by the organiser's Pick button and Skanda's side running by itself on Aarav's and Elton's phones */
 const W=S.W,p=venue(id),v=S.viewer;
 W.status='decided';W.picked=id;stopSim();setEnd(W);W.range=rangeFor(id);{const L=rankVenues('fair','min'),r=L.findIndex(x=>(x.v||x).id===id);W.rank=r>=0?r+1:0;W.of=L.length}
 bumpCard(W.chat,W.msgId); /* the card itself says Picked; no extra grey line */
 if(v===W.by){const dk=Object.keys(W.resp).find(k=>k!==v&&W.resp[k].st==='declined');dk&&setTimeout(()=>{if(S.W===W&&W.status==='decided')askJoin(dk)},8000)} /* demo: someone who declined asks to join after the pick */
 W.outside.forEach(k=>{const d=dmId(W.by,k),c=S.chats[d];if(!c)return;const inv=c.msgs.find(m=>m.kind==='whereinv');inv&&bumpCard(d,inv.id)});
 W.resp=Object.fromEntries(Object.entries(W.resp).map(([k,r])=>[k,{st:r.st,start:r.start}]));
 if(by!==v&&W.resp[v]){const out=W.outside.includes(v),cid=out?dmId(W.by,v):W.chat,c=S.chats[cid]; /* the people who didn't pick hear about it like any message */
  banner({av:out?av(by,44):chatAv(c,v,44),title:P[by].n,sub:out?'':chatTitle(c,v),text:`@where: picked ${p.n}`,onTap:()=>{if(CUR===cid)popTo('chat');else{popTo('home');openChat(cid)}}})}
 refreshAll();
}
window.onEventCreated=(x,chatId)=>{const c=S.chats[chatId],W=S.W;let d=1500;
 c.members.filter(k=>k!==x.from).forEach(k=>{const r=W&&W.resp[k];const ans=r&&r.st==='declined'?'no':r&&r.st==='shared'?'going':k==='T'?'going':null;if(!ans)return;
  later(()=>{if(k===S.viewer)return;x.ev.rsvp[k]=ans;refreshAll()},d);d+=1100});
 window.storyAt&&storyAt(10);
};

/* ---------- simulation (friends reply on their own phones) ---------- */
const SCRIPT={ // friends answer the @where card quietly; no scripted chat replies
 R:{d:2500,start:'home'},N:{d:4800,start:'home'},D:{d:8000,start:'home'},P:{d:11500,decline:true},
 A:{d:16000,start:'alt'},O:{d:21000,start:'home'},K:{d:3500,start:'home'},T:{d:26000,start:'home'},
 C:{d:13500,start:'home'},M:{d:19000,start:'home'},H:{d:23500,start:'home'}};
let SIMT=[];
function startSim(){stopSim();const W=S.W;
 allIn().forEach(k=>{if(k===W.by)return;const s=SCRIPT[k];if(!s||s.never)return;SIMT.push(later(()=>simAct(k),s.d))})}
function stopSim(){SIMT.forEach(clearTimeout);SIMT=[]}
function simAct(k,force){
 const W=S.W;if(!W||W.status==='cancelled'||W.status==='decided')return;const r=W.resp[k];if(!r||r.st!=='pending')return;
 if(k===S.viewer){(S.deferred=S.deferred||{})[k]=1;return}
 const s=SCRIPT[k];const inGroup=S.chats[W.chat].members.includes(k);
 if(s.msg&&inGroup){typing(W.chat,k,1300);later(()=>{addMsg(W.chat,{from:k,text:s.msg});s.decline?decline(k):share(k,{...startOptions(k).find(o=>o.type===s.start),ic:undefined})},1400)}
 else{s.decline?decline(k):share(k,{...startOptions(k).find(o=>o.type===s.start),ic:undefined});if(s.dm){const d=dmId(W.by,k);S.chats[d]&&later(()=>addMsg(d,{from:k,text:s.dm}),600)}}
}
function simRemind(k){if(SCRIPT[k])SIMT.push(later(()=>simAct(k),5000))}
function simFlushDeferred(prev){const d=S.deferred||{};Object.keys(d).forEach(k=>{if(k!==S.viewer){delete d[k];SIMT.push(later(()=>simAct(k),3500))}})}
