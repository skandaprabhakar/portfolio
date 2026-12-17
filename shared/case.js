/* Renders a case study from window.CASE, in UX Anudeep's format: headline + live prototype, why this
   project, official vs mine (concept), 3–4 decision stories, what went wrong, result and next, then
   everything else folded at the bottom. One renderer for every project. */
(function(){
const C=window.CASE, DRAFT=window.DRAFT!==false;
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
// **bold**, [X] placeholders, `code`
const t=s=>esc(s).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/\[(X|N|X%|X min|N\/5)\]/g,'<span class="ph" title="Fill in after testing">[$1]</span>');
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;const j=(n=1.6)=>(rnd()-.5)*2*n;
function wob(x,y,w,h){const p=[[x+j(),y+j()],[x+w+j(),y+j()],[x+w+j(),y+h+j()],[x+j(),y+h+j()]];let d=`M${p[0]}`;for(let i=1;i<=4;i++){const a=p[i-1],b=p[i%4];d+=` Q${(a[0]+b[0])/2+j(2)},${(a[1]+b[1])/2+j(2)} ${b}`}return d}
function sketch(sp){seed=sp.seed||7;const lap=sp.frame==='laptop';const W=lap?460:300,H=lap?300:430;
 let o=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(sp.alt||'Wireframe sketch')}" font-family="var(--f-hand)" fill="none" stroke="#2b2b2b" stroke-linecap="round">`;
 o+=lap?`<path d="${wob(8,8,370,240)}" stroke-width="2.2"/><path d="M-4 258 L392 258 L372 248 L18 248 Z" stroke-width="1.8"/>`:`<path d="${wob(8,8,200,412)}" stroke-width="2.4"/><path d="M90 20 h28" stroke-width="3"/>`;
 for(const it of sp.items){const [k,...a]=it;
  if(k==='box')o+=`<path d="${wob(a[0],a[1],a[2],a[3])}" stroke-width="1.6" ${a[5]==='fill'?'fill="#f1ece2"':''}/>`+(a[4]?`<text x="${a[0]+6}" y="${a[1]+Math.min(a[3]-5,17)}" fill="#2b2b2b" stroke="none" font-size="15">${esc(a[4])}</text>`:'');
  if(k==='hot')o+=`<path d="${wob(a[0],a[1],a[2],a[3])}" stroke-width="2" fill="#ffd9d4" stroke="#b3262c"/>`+(a[4]?`<text x="${a[0]+6}" y="${a[1]+Math.min(a[3]-5,17)}" fill="#7a1a1e" stroke="none" font-size="15">${esc(a[4])}</text>`:'');
  if(k==='text')o+=`<text x="${a[0]}" y="${a[1]}" fill="#2b2b2b" stroke="none" font-size="${a[3]||15}">${esc(a[2])}</text>`;
  if(k==='lines'){for(let i=0;i<a[3];i++)o+=`<path d="M${a[0]} ${a[1]+i*9+j(.6)} q${a[2]/2} ${j(1.2)} ${a[2]*(i===a[3]-1?.6:1)} ${j(.8)}" stroke-width="1.1" stroke="#777"/>`}
  if(k==='x')o+=`<path d="${wob(a[0],a[1],a[2],a[3])}" stroke-width="1.4"/><path d="M${a[0]} ${a[1]} L${a[0]+a[2]} ${a[1]+a[3]} M${a[0]+a[2]} ${a[1]} L${a[0]} ${a[1]+a[3]}" stroke-width="1" stroke="#999"/>`;
  if(k==='pill')o+=`<rect x="${a[0]}" y="${a[1]}" width="${a[2]}" height="18" rx="9" stroke-width="1.4" ${a[4]==='dash'?'stroke-dasharray="4 3" stroke="#9a6400"':''}/><text x="${a[0]+7}" y="${a[1]+13.5}" fill="#2b2b2b" stroke="none" font-size="13">${esc(a[3])}</text>`;
  if(k==='strike')o+=`<path d="M${a[0]} ${a[1]} q${a[2]/2} ${j(4)} ${a[2]} ${j(3)}" stroke="#b3262c" stroke-width="2.4"/>`;
  if(k==='arrow')o+=`<path d="M${a[0]} ${a[1]} Q${(a[0]+a[2])/2+12} ${(a[1]+a[3])/2-10} ${a[2]} ${a[3]}" stroke="#9a3b1c" stroke-width="1.5"/><path d="M${a[2]-6} ${a[3]-3} L${a[2]} ${a[3]} L${a[2]-2} ${a[3]-8}" stroke="#9a3b1c" stroke-width="1.5"/>`;
  if(k==='note'){const lines=a[2].split('|');const w=lap?78:84,h=10+lines.length*15;o+=`<g transform="rotate(${j(3)} ${a[0]} ${a[1]})"><path d="${wob(a[0],a[1],w,h)}" fill="#fff4a8" stroke="#d8c44a" stroke-width="1"/>${lines.map((l,i)=>`<text x="${a[0]+5}" y="${a[1]+16+i*15}" fill="#5a4400" stroke="none" font-size="14">${esc(l)}</text>`).join('')}</g>`}
 }
 return o+'</svg>'}
function emotion(E){const W=760,H=260,L=40,R=60,T=24,B=52;const n=E.steps.length,sx=i=>L+i*(W-L-R)/(n-1),sy=v=>T+(2-v)/4*(H-T-B);
 const path=a=>a.map((v,i)=>(i?'L':'M')+sx(i).toFixed(1)+' '+sy(v).toFixed(1)).join(' ');
 let o=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Emotion map: ${esc(E.alt||'')}"><g font-family="var(--f-body)" font-size="11" fill="var(--soft)">`;
 [2,0,-2].forEach(v=>{o+=`<line x1="${L}" x2="${W-R}" y1="${sy(v)}" y2="${sy(v)}" stroke="var(--line)" ${v?'':'stroke-dasharray="3 3"'}/><text x="${L-8}" y="${sy(v)+4}" text-anchor="end">${v>0?'😊':v<0?'😟':'😐'}</text>`});
 E.steps.forEach((s,i)=>{o+=`<text x="${sx(i)}" y="${H-B+20}" text-anchor="middle" fill="var(--ink-2)">${esc(s)}</text>`});
 o+=`</g><path d="${path(E.before)}" fill="none" stroke="#9aa0a6" stroke-width="2.5" stroke-dasharray="6 5"/><path d="${path(E.after)}" fill="none" stroke="var(--brand)" stroke-width="3"/>`;
 E.before.forEach((v,i)=>o+=`<circle cx="${sx(i)}" cy="${sy(v)}" r="4" fill="#fff" stroke="#9aa0a6" stroke-width="2"/>`);
 E.after.forEach((v,i)=>o+=`<circle cx="${sx(i)}" cy="${sy(v)}" r="5" fill="var(--brand)"/>`);
 (E.notes||[]).forEach(([i,txt,up])=>{const y=sy(E.before[i])+(up?-14:22);o+=`<text x="${sx(i)}" y="${y}" text-anchor="${i===n-1?'end':i===0?'start':'middle'}" font-family="var(--f-hand)" font-size="16" fill="#9a3b1c">${esc(txt)}</text>`});
 o+=`<g font-family="var(--f-body)" font-size="12"><line x1="${L}" x2="${L+28}" y1="${H-10}" y2="${H-10}" stroke="#9aa0a6" stroke-width="2.5" stroke-dasharray="6 5"/><text x="${L+34}" y="${H-6}" fill="var(--ink-2)">${esc(E.beforeLabel||'Today')}</text><line x1="${L+170}" x2="${L+198}" y1="${H-10}" y2="${H-10}" stroke="var(--brand)" stroke-width="3"/><text x="${L+204}" y="${H-6}" fill="var(--ink-2)">${esc(E.afterLabel||'My redesign')}</text></g></svg>`;
 return o}
/* ---------- Page order (UX Anudeep's format) ----------
   1 headline + the live prototype + try it      (the scan: 30 seconds)
   2 why I chose this project, 2–3 lines with the number
   3 official vs mine (concept): the whole flow, side by side
   4 3–4 decision stories, one after another: title, hook, before, decision, after, result.
     Rough sketches sit inside a story's "before", not in their own wireframe section.
   5 what went wrong along the way (the messy part)
   6 result and what's next
   7 everything else, folded: decision log, scope, emotion map, UX basics, AI rules, test plan, video script */
const P=(window.STORIES_OLD||{})[C.id]||(window.STORIES||{})[C.id]||{};
const cmpLabel=P.cmpLabel||'Official vs Mine (concept)', offL=P.todayLabel||'Official', mineL=P.mineLabel||'Mine (concept)';
const sec=(id,n,title,lead,body,cls='')=>`<section class="s ${cls}" id="${id}"><span class="num">${n}</span><h2>${title}</h2>${lead?`<p class="lead">${t(lead)}</p>`:''}${body}</section>`;
const ul=a=>`<ul>${a.map(x=>`<li>${t(x)}</li>`).join('')}</ul>`;
const fold=(id,title,sub,body)=>`<details class="more card" id="${id}"><summary><b>${title}</b>${sub?`<small>${t(sub)}</small>`:''}</summary><div class="mbody">${body}</div></details>`;
const stories=C.stories.slice(0,4), iterAt=C.iterStory??0;
const sketches=`<div class="tried"><b class="tl">What I tried first, and threw away</b><div class="iters">${C.iterations.map(it=>`<div class="card iter"><h3>${esc(it.name)}</h3>${sketch(it.sketch)}<div class="qs">${it.questions.map(q=>'? '+esc(q)).join('<br>')}</div><p class="mv"><b>Why I moved on:</b> ${t(it.moved)}</p></div>`).join('')}</div></div>`;
const short=s=>s.replace(/\*\*/g,'');

const S=[];
// 2 · why
const W=P.why||{};
S.push(['why','Why this project',sec('why','Why this project',t(C.problem.title),'',
 `<div class="whyrow card">${window.donut?donut(W.pct,{size:112,color:P.color}):''}<div><p class="big">${t(W.big||'')} <span>${t(W.of||'')}</span></p><p>${t(W.says||'')}.</p><small>Source: ${t(W.src||'')}</small></div></div>
  <div class="prose why2"><p>${t(C.scan.problem)}</p></div>`)]);
// 3 · official vs mine
S.push(['compare',cmpLabel,sec('compare',cmpLabel,C.id==='flipsahi'?'What changes, step by step':'The same steps, official and mine',
 C.id==='flipsahi'?'There’s no official app to redraw, so the left column is how people check a pack today.':`Left: my greyscale redraw of the official app, simplified. Right: my concept. Open both live to click through them side by side.`,
 `<div class="vs"><div class="vh off">${esc(offL)}</div><div class="vh mine">${esc(mineL)}</div>${(P.diffs||[]).map((d,i)=>`<div class="vc off" data-l="${esc(offL)}"><span class="i">${i+1}</span>${t(d[0])}</div><div class="vc mine" data-l="${esc(mineL)}"><span class="i">${i+1}</span>${t(d[1])}</div>`).join('')}</div>
  <p class="vsgo"><a class="btn btn-primary" href="../compare.html#${C.id}">Open both live, side by side →</a></p>`)]);
// 4 · decision stories
stories.forEach((s,i)=>S.push(['d'+(i+1),short(s.title),sec('d'+(i+1),`Decision ${i+1} of ${stories.length}`,t(s.title),'',
 `<p class="hk">${t(s.hook)}</p>
  <div class="step before"><b>Before</b><div>${t(s.before)}</div></div>${i===iterAt?sketches:''}
  <div class="step decision"><b>Decision</b><div>${t(s.decision)}</div></div>
  <div class="step after"><b>After</b><div>${t(s.after)}</div></div>
  <div class="step res"><b>Result</b><div>${t(s.result)}</div></div>
  ${s.cost?`<p class="cost"><b>What I gave up:</b> ${t(s.cost)}</p>`:''}`,'story')]));
// 5 · messy
S.push(['messy','What went wrong',sec('messy','What went wrong',t(C.messy.title),'',`<div class="card messy prose">${C.messy.text.map(p=>`<p>${t(p)}</p>`).join('')}</div>`)]);
// 6 · result and next
S.push(['result','Result and next',sec('result','Result and what’s next','Where it stands now','Numbers in amber are blanks I fill in after testing with real people. I haven’t made any up.',
 `<div class="card resbox"><p>${t(C.scan.result)}</p></div>
  <div class="tw"><table class="t"><thead><tr><th>What I’ll measure</th><th>Target / result</th></tr></thead><tbody>${C.metrics.map(m=>`<tr><td><b>${t(m[0])}</b><br><span class="soft">${t(m[1])}</span></td><td>${t(m[3])}</td></tr>`).join('')}</tbody></table></div>
  <h3 class="h3">What I’d do next</h3><div class="prose">${ul(C.next)}</div>`)]);
// 7 · everything else
const more=[
 fold('m-log','Full decision log',`${C.decisions.length} decisions, including what I chose not to do`,`<p class="lead sm">${t('**S** = strategic (changes what the product is). **M** = micro (changes how one screen works). The struck-out column is the option I turned down.')}</p><div class="filters"><button class="chip" aria-pressed="true" data-f="all">All ${C.decisions.length}</button><button class="chip" aria-pressed="false" data-f="S">Strategic</button><button class="chip" aria-pressed="false" data-f="M">Micro</button></div><div class="tw"><table class="t" id="dl"><thead><tr><th></th><th>I chose</th><th>Instead of</th><th>Because</th></tr></thead><tbody>${C.decisions.map(d=>`<tr data-k="${d[0]}"><td><span class="st ${d[0]}" title="${d[0]==='S'?'Strategic':'Micro'}">${d[0]}</span></td><td>${t(d[1])}</td><td class="not">${t(d[2])}</td><td>${t(d[3])}</td></tr>`).join('')}</tbody></table></div>`),
 fold('m-evidence','All the evidence','Every source, and what it shows',`<div class="prose">${C.problem.text.map(p=>`<p>${t(p)}</p>`).join('')}</div><div class="tw"><table class="t"><thead><tr><th>Evidence</th><th>What it shows</th><th>Kind</th></tr></thead><tbody>${C.problem.evidence.map(e=>`<tr><td>${t(e[0])}</td><td>${t(e[1])}</td><td><span class="tag ${e[2]==='checked'?'ok':e[2]==='to check'?'warn':'mute'}">${esc(e[2])}</span></td></tr>`).join('')}</tbody></table></div>`),
 fold('m-scope','Scope','The ideal version, what I built, and the one-day version',`<p class="lead sm">${t(C.scope.lead)}</p><div class="three"><div class="card"><h3>North star</h3>${ul(C.scope.north)}</div><div class="card ship"><h3>What I built</h3>${ul(C.scope.shipped)}</div><div class="card"><h3>If I had one day</h3>${ul(C.scope.oneday)}</div></div>`),
 fold('m-emotion','Emotion map',t(C.emotion.title),`<p class="lead sm">${t(C.emotion.lead)}</p><div class="card emo">${emotion(C.emotion)}</div>`),
 fold('m-ai','The AI: what it does and never does',t(C.ai.title),`<p class="lead sm">${t(C.ai.lead)}</p><div class="two"><div class="card"><h3>What the AI does</h3>${ul(C.ai.does)}</div><div class="card"><h3>What it never does</h3>${ul(C.ai.doesnt)}</div></div><h3 class="h3">AI persona test</h3><p class="lead sm">${t(C.ai.personaLead)}</p><div class="pgrid">${C.ai.personas.map(p=>`<div class="card persona"><div class="who">${t(p.who)}</div><div class="task">Task: ${t(p.task)}</div><dl><dt>Found</dt><dd>${t(p.found)}</dd><dt>Changed</dt><dd>${t(p.change)}</dd></dl></div>`).join('')}</div>`),
 fold('m-ux','UX basics, in the work','Affordance, signifier, feedback, constraint',`<div class="tw"><table class="t"><thead><tr><th>Principle</th><th>In the screens</th><th>In the AI</th></tr></thead><tbody>${C.ux.map(r=>`<tr><td><b>${t(r[0])}</b></td><td>${t(r[1])}</td><td>${t(r[2])}</td></tr>`).join('')}</tbody></table></div>`),
 fold('m-test','Test plan','How I’ll test it with 5 people',`<div class="tw"><table class="t"><thead><tr><th>Metric</th><th>Why it matters</th><th>How I’d measure it</th><th>Target / result</th></tr></thead><tbody>${C.metrics.map(m=>`<tr><td><b>${t(m[0])}</b></td><td>${t(m[1])}</td><td>${t(m[2])}</td><td>${t(m[3])}</td></tr>`).join('')}</tbody></table></div><h3 class="h3">Test tasks (5 people, on their own phones)</h3><ol class="prose">${C.tests.map(x=>`<li style="margin-bottom:6px">${t(x)}</li>`).join('')}</ol><p class="soft sm">The <a href="../test-kit.html">test kit</a> has these tasks and a sheet to log results.</p>`),
 fold('m-video','2-minute video script',t(C.video.title||'Phone-in-hand video script'),`<p class="lead sm">Filmed over the shoulder, one take per scene, the prototype on a real phone. My own words when recording.</p><div class="tw"><table class="t"><thead><tr><th style="width:80px">Time</th><th>On screen</th><th>I say</th></tr></thead><tbody>${C.video.shots.map(s=>`<tr><td><b>${esc(s[0])}</b></td><td>${t(s[1])}</td><td>${t(s[2])}</td></tr>`).join('')}</tbody></table></div>`)
].join('');
S.push(['more','Everything else',sec('more','Everything else','The detail, if you want it','The case study is the part above. This is the full working: open any section.',`<div class="mores">${more}</div>`)]);

const others=[['cricheroes','CricHeroes AI game finder'],['flipsahi','FlipSahi']].filter(o=>o[0]!==C.id);
const phoneProto=`<div class="hdev"><div class="bez"><div class="clip"><iframe src="${C.proto.href}" title="${esc(C.title)}: working prototype" loading="lazy"></iframe></div></div><small>Live prototype. Tap around in it.</small></div>`;
document.title=C.title+' · Skanda Prabhakar';document.body.dataset.brand=C.brand;
document.body.innerHTML=`${DRAFT?'<div class="draft">Draft, written with AI help. Before sharing, rewrite every line in your own words and fill the amber [X] blanks from real tests. Then set DRAFT=false.</div>':''}
<nav class="nav"><a class="me" href="../index.html">Skanda<i>.</i></a><a href="../index.html#work">All work</a></nav>
<div class="wrap"><aside class="toc" aria-label="On this page">${S.map(s=>`<a href="#${s[0]}">${esc(s[1])}</a>`).join('')}</aside><main>
<header class="hero hero2"><div class="htxt"><span class="kicker">${esc(C.kicker)}</span><h1>${t(C.title)}</h1><p class="hook">${t(C.hook)}</p>
<div class="hgo"><a class="btn btn-primary" href="${C.proto.href}">Try it full screen →</a><a class="btn btn-ghost" href="../compare.html#${C.id}">${esc(cmpLabel)}, live</a></div>
<div class="tryq card"><div class="q" data-qr="${C.proto.href}"></div><div><b>Try it on your phone</b><small>${t(C.proto.note)}</small></div></div>
<div class="meta">${C.meta.map(m=>`<div><span>${esc(m[0])}</span><b>${t(m[1])}</b></div>`).join('')}</div>
<div class="formats"><span>Also as:</span><a href="../deck.html#${C.id}">Deck</a><a href="../deck.html#${C.id}-talk">Talk script</a><a href="#m-video" data-open="m-video">2-min video (script; not filmed yet)</a></div>
<div class="dlist"><span>The ${stories.length} decisions:</span><ol>${stories.map((s,i)=>`<li><a href="#d${i+1}">${t(s.title)}</a></li>`).join('')}</ol></div></div>${phoneProto}</header>
${S.map(s=>s[2]).join('')}
<div class="foot">${others.map(o=>`<a href="${o[0]}.html">${esc(o[1])} →</a>`).join('')}</div></main></div>`;
// fit the live prototype into the phone frame
function fitHero(){const c=document.querySelector('.hdev .clip'),f=c&&c.querySelector('iframe');if(!f)return;const w=Math.min(300,c.parentElement.parentElement.clientWidth-20);const s=w/390;f.style.width='390px';f.style.height='800px';f.style.transform=`scale(${s})`;c.style.width=390*s+'px';c.style.height=800*s+'px'}
fitHero();addEventListener('resize',fitHero);
if(window.drawQR)document.querySelectorAll('[data-qr]').forEach(el=>drawQR(el,el.dataset.qr));
document.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{document.querySelectorAll('[data-f]').forEach(x=>x.setAttribute('aria-pressed',x===b));document.querySelectorAll('#dl tbody tr').forEach(r=>r.hidden=b.dataset.f!=='all'&&r.dataset.k!==b.dataset.f)});
const openFold=id=>{const d=document.getElementById(id);if(d&&d.tagName==='DETAILS')d.open=true};
document.querySelectorAll('[data-open]').forEach(a=>a.addEventListener('click',()=>openFold(a.dataset.open)));
if(location.hash)openFold(location.hash.slice(1));
const links=[...document.querySelectorAll('.toc a')];const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)links.forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#'+e.target.id))}),{rootMargin:'-30% 0px -60% 0px'});document.querySelectorAll('section.s').forEach(s=>io.observe(s));
})();
