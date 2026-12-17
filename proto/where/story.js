/* story path, guide panel, viewer switch, boot */
'use strict';
const LINES={
 K:['Open the Turf Boys ⚽ chat','Type @ and choose @where (or tap +)','Pick what it’s for, check who’s in, Send','Other members share where they’re starting from','Open the fair places','Try Priority, then choose a place and pick it'],
 A:['Skanda starts an @where: open Turf Boys ⚽','Tap “Share your starting location”','Choose where you’re starting (try Office)','See places: only your trip and the group’s range','Skanda picks a place: see when to leave'],
 O:['Skanda invites you privately: open your chat with him','Tap “Share your starting location” (you’re not in the group)','See places: only your trip and the group’s range','Skanda picks a place: it comes to this chat with when to leave']};
const STEP2LINE=[0,1,2,3,4,5,5,5,6,6,7];
function storyAt(n){if(S.viewer!=='K')return;if(n>S.story){S.story=n;renderGuide();setTimeout(applyHints,60)}}
window.hintTarget=function(){
 const v=S.viewer,sheet=$('.sheet.on'),top=topLayer(),W=S.W;
 if($('.alert'))return $('.alert .ab button.p, .alert .ab button.r');
 {const ap=$('.sheet.on .amb');if(ap){const r=$('.amr[data-o=O]',ap);if(!r||$('.ck.dis',r))return null;return $('.ck.on',r)?'.sheet.on [data-act=add]':'.sheet.on .amr[data-o=O]'}} // Add people: only Elton is real
 if(v==='K'){const n=S.story;
  if(n===0)return top.kind==='home'?'.row[data-c="G"] .rowin':null;
  if(n===1){if($('.mpop [data-men=where]'))return '.mpop [data-men=where]';if($('.tray.on'))return '.tray.on [data-tile=where]';return top.kind==='chat'?'.cplus':null}
  if(n===2&&sheet){const ks=$('.sheet.on .ksum');if(ks){const s2=ks.closest('.sheet');return $('[data-act=ok].on',s2)||(!$('[data-kb].on',s2)?$('[data-kb=meet]:not([disabled])',s2)||$('[data-kb=pick]',s2):$('[data-ko="3"]',s2))}
   if(!$('.kind.on',sheet)&&!$('.nmw',sheet))return '.kind[data-k=football]'; /* something picked from search counts too: the Name field only shows once a kind is chosen */return $('.kv.kph',sheet)?'.sheet.on [data-act=keep]':'.sheet.on .sendb.on'} // the close time has to be chosen before Send
  if(n===3||n===4){if(top.kind==='page'&&$('[data-act=places]',top.el))return '[data-act=places]';return top.kind==='chat'?'.wc [data-wa=places]':null}
  if(n===5||n===6){if(top.kind!=='places')return null;if($('[data-act=pick]:not([disabled])',top.el))return '[data-act=pick]';return $('.pcb',top.el)}
  return null}
 if(!W){return null}
 if(v==='A'||v==='O'){const chat=v==='A'?'G':dmId('K','O'),r=W.resp[v];
  if(top.kind==='home')return `.row[data-c="${chat}"] .rowin`;
  if(top.kind==='page'&&$('[data-rs=going]',top.el)){const e=findEv(chat);return e&&e.ev.rsvp[v]!=='going'?$('[data-rs=going]',top.el):null}
  if(sheet){if(!$('.slsr',sheet))return null;if(v==='A'&&!$('[data-s=alt] .rd.on',sheet))return '.sheet.on [data-s=alt]';return '.sheet.on [data-act=ok]'}
  if(top.kind==='places'&&W.status==='decided')return $('[data-act=back]',top.el);
  if(top.kind!=='chat'||CUR!==chat)return null;
  if(W.status==='decided'||W.status==='ended')return null;
  if(W.status!=='collecting')return null;
  if(!r||r.st==='pending')return '.wc [data-wa=share]';
  return r.st==='shared'&&!S.sawPlaces?'.wc [data-wa=places]':null}
 return null;
};
/* ---------- Aarav's and Elton's phones: Skanda's side runs by itself ---------- */
// The @where is started by Skanda a moment after you open their phone, picked once they've answered, then turned into an event (Elton gets his copy privately).
const findEv=chat=>{const c=S.chats[chat];return c&&[...c.msgs].reverse().find(m=>m.kind==='event')};
function autoWhere(){if(S.W||S.viewer==='K')return;const c=S.chats.G;
 createWhere('G','K',{kind:'football',title:'Sunday football',what:'Football',when:whenPresets().find(w=>w.id==='sun7'),keep:null,invited:[...c.members],outside:['O'],start:{...startOptions('K').find(o=>o.type==='home'),ic:undefined}});
 S.W.auto=true;refreshAll()}
window.autoAnswered=k=>{const W=S.W;if(!W||!W.auto||k!==S.viewer||W.status!=='collecting'||W.autoPickT)return;
 W.autoPickT=later(()=>{if(W!==S.W||W.status!=='collecting')return;
  allIn().forEach(x=>{const r=W.resp[x];if(x!==S.viewer&&r&&r.st==='pending'&&SCRIPT[x]&&!SCRIPT[x].decline)share(x,{...startOptions(x).find(o=>o.type===SCRIPT[x].start),ic:undefined})}); /* the rest answer before Skanda picks */
  const L=rankVenues('fair','min'),best=L[0]&&(L[0].v||L[0]);if(!best)return;doPick(best.id,'K');
  },14000)};
function autoEvent(p){const W=S.W;if(!W||W.status!=='decided')return;
 const ev={name:W.title,desc:'',whenLabel:W.when?W.when.full:'',loc:p.n+(p.a?', '+p.a:''),cover:coverArt(W.kind),rsvp:{K:'going'},host:'K',fromWhere:W.range};
 const x=addMsg('G',{from:'K',kind:'event',ev});window.onEventCreated&&onEventCreated(x,'G');
 W.outside.forEach(k=>{const d=dmId('K',k);if(S.chats[d])addMsg(d,{from:'K',kind:'event',ev})}); /* same event, so RSVPs stay in step */
 refreshAll()}
/* dark mode: per person (moon on each row) + one switch for all; Aarav starts dark as before (user, 16 Dec) */
const DARK={K:false,A:true,O:false};
const MOON='<svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="M20.6 13.4A8.4 8.4 0 1 1 10.6 3.4a6.6 6.6 0 0 0 10 10z"/></svg>'; /* soft, round-tipped crescent (user: the old one was too sharp) */
function syncDk(){[$("#pov"),$("#msheet")].forEach(p=>{if(!p)return;p.querySelectorAll("[data-dk]").forEach(d=>{d.classList.toggle("on",!!DARK[d.dataset.dk]);d.setAttribute("aria-checked",!!DARK[d.dataset.dk])});const a=p.querySelector("[data-dkall]");a&&a.classList.toggle("on",Object.values(DARK).every(Boolean))})}
function applyDark(){const d=!!DARK[S.viewer];SCREEN.classList.toggle("dark",d);$("#pov")&&$("#pov").classList.toggle("dark",d);syncDk()}
function renderPov(){const p=$("#pov");if(!p)return;const v=S.viewer;if(p.querySelector(".povhl")){p.querySelectorAll("[data-v]").forEach(x=>x.setAttribute("aria-pressed",x.dataset.v===v));return} /* built once, so the highlight slide isn't cut short by a redraw */p.innerHTML=[["K","Skanda","Starts <strong>@where</strong>"],["A","Aarav","Inside Group Chat"],["O","Elton","Outside Group Chat"]].map(([k,n,s])=>`<button data-v="${k}" aria-pressed="${v===k}">${av(k,40)}<span><b>${n}</b><small>${s}</small></span><span class="dk" data-dk="${k}" role="switch" title="Dark mode for ${n.replace('You · ','')}">${MOON}</span></button>`).join("")+'<div class="povall"><span>Dark mode for all</span><span class="sw" data-dkall></span></div><i class="povhl" aria-hidden="true"></i>';syncDk();
 p.querySelectorAll("[data-dk]").forEach(d=>d.onclick=e=>{e.stopPropagation();DARK[d.dataset.dk]=!DARK[d.dataset.dk];applyDark()});p.querySelector("[data-dkall]").onclick=()=>{const all=Object.values(DARK).every(Boolean);Object.keys(DARK).forEach(k=>DARK[k]=!all);applyDark()};const hl=p.querySelector(".povhl"),mv=(b,anim)=>{hl.style.transition=anim?"":"none";hl.style.transform=`translateY(${b.offsetTop-6}px)`;hl.style.height=b.offsetHeight+"px"};{const cur=p.querySelector(`[data-v="${v}"]`);cur&&requestAnimationFrame(()=>mv(cur,false))}
 p.querySelectorAll("[data-v]").forEach(b=>b.onclick=()=>{if(b.dataset.v===S.viewer)return;mv(b,true);const k=b.dataset.v;wipeSwitch(k);p.querySelectorAll("[data-v]").forEach(x=>x.setAttribute("aria-pressed",x===b))})}
function placePov(){const p=$("#pov"),d=$(".devwrap");if(!p||!d)return;const r=d.getBoundingClientRect().right,w=p.getBoundingClientRect().width||230,W=document.documentElement.clientWidth;p.style.left=Math.round(r+(W-r-w)*.4)+"px";p.style.right="auto";
 }
addEventListener("resize",placePov);addEventListener("load",placePov);setTimeout(placePov,300);
function renderGuide(){renderPov();placePov();
 const g=$('#guide'),v=S.viewer,W=S.W;
 const cur=v==='K'?STEP2LINE[Math.min(S.story,STEP2LINE.length-1)]:-1;
 const note=v==='K'?(S.story>=10?'Done. Now open Aarav’s or Elton’s phone above to see the same @where from their side.':'')
  :!W?'Start an @where as Skanda first (switch to “You”), then come back to this phone.'
  :v==='O'&&!W.outside.includes('O')?'Elton wasn’t added. On Skanda’s phone, add “someone outside the group” when you create the @where.':'';
 g.innerHTML=`<button class="g-close xb" data-g="close">${I.x}</button>
 <div class="g-card g-viewer"><div class="g-k">Viewing as</div><div class="seg">${[['K','You · Skanda'],['A','Aarav'],['O','Elton']].map(([k,l])=>`<button data-v="${k}" aria-pressed="${v===k}">${l}</button>`).join('')}</div>
  ${v!=='K'&&!W?`<small>Start an @where on your phone first.</small>`:''}
  <button class="g-btn" data-g="reset" style="margin-top:12px">Start over</button></div>`;
 g.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>setViewer(b.dataset.v));
 g.querySelector('[data-g=reset]').onclick=()=>location.reload();
 g.querySelector('[data-g=close]').onclick=()=>g.classList.remove('on');
}
/* switching phones: the old screen (and the old box) is copied on top and shrinks into the top-left corner, so the new one sweeps in from the bottom-right */
function wipeSwitch(k){if(matchMedia('(prefers-reduced-motion: reduce)').matches){setViewer(k);return}
 const E='cubic-bezier(.45,0,.2,1)',dk=!!DARK[k],L=document.createElement('div');L.className='launch inv'+(dk?' night':''); /* Aarav's phone is in dark mode: the real dark splash */
 L.innerHTML='<div class="lsb">'+statusBar()+'</div><img class="lmark" src="img/wa-logo-white.png" alt=""><img class="lby" src="img/from-meta-'+(dk?'dark':'white')+'.png" alt="from Meta"><i class="lhb"></i>';
 SCREEN.appendChild(L);
 const pv=$('#pov');let B=null;if(pv&&pv.offsetWidth){const r=pv.getBoundingClientRect();B=document.createElement('div');B.className='povsplash'+(dk?' night':'');B.innerHTML='<img src="img/wa-logo-white.png" alt="">';B.style.cssText=`left:${r.left-4}px;top:${r.top-4}px;width:${r.width+8}px;height:${r.height+8}px` /* the iPhone-like frame is part of the sweeping layer, so it comes and goes with the sweep */;document.body.appendChild(B);
  B.animate([{clipPath:'circle(0% at 100% 100%)'},{clipPath:'circle(150% at 100% 100%)'}],{duration:270,easing:E,fill:'forwards'})} /* the side box gets the same sweep, logo only */
 L.animate([{clipPath:'circle(0% at 100% 100%)'},{clipPath:'circle(150% at 100% 100%)'}],{duration:270,easing:E,fill:'forwards'}).onfinish=()=>{
  window._wiping=true;setViewer(k);window._wiping=false;
  setTimeout(()=>{L.animate([{clipPath:'circle(150% at 0 0)'},{clipPath:'circle(0% at 0 0)'}],{duration:270,easing:E,fill:'forwards'}).onfinish=()=>L.remove();if(B)B.animate([{clipPath:'circle(150% at 0 0)'},{clipPath:'circle(0% at 0 0)'}],{duration:270,easing:E,fill:'forwards'}).onfinish=()=>B.remove()},140)}}
function setViewer(k){
 if(k===S.viewer)return;const prev=S.viewer;
 const quiet=window._wiping; /* the corner wipe covers the swap: no screen fade */
 if(!quiet){SCREEN.classList.remove('fade-swap');void SCREEN.offsetWidth;SCREEN.classList.add('fade-swap')}
 setTimeout(()=>{S.viewer=k;CUR=null;SCREEN.classList.toggle('dark',!!DARK[k]);$('#pov')&&$('#pov').classList.toggle('dark',!!DARK[k]); /* Aarav's phone is in dark mode */$$('.sheet,.sdim,.focus,.alert,.banner,.hud',SCREEN).forEach(e=>e.remove());bannerQ=[];bannerOn=false;
  setRoot(chatsScreen(),'home');simFlushDeferred(prev);renderGuide();if(!S.W&&k!=='K')later(autoWhere,1800)},quiet?0:200);
 $('#guide').classList.remove('on');
}
function fit(){
 const dw=$('.devwrap');if(innerWidth<=820){dw.style.transform='';dw.style.margin='';return}
 const s=Math.min(1,(innerHeight-24)/972,(innerWidth-24)/456);const k=Math.max(.5,s);
 dw.style.transform=`scale(${k})`;dw.style.margin=`${-972*(1-k)/2}px ${-456*(1-k)/2}px`;
}
function boot(){
 APP=$('#app');SCREEN=$('#screen');S=freshState();seedChats();
 if(new URLSearchParams(location.search).has('nohint'))document.body.classList.add('nohint');
 fit();addEventListener('resize',fit);
 setRoot(chatsScreen(),'home');edgeSwipe();dragScroll();renderGuide();
 $('#mtop').onclick=()=>$('#guide').classList.add('on');

}
// story hooks into navigation
const _openChat=openChat;openChat=function(id,o){const el=_openChat(id,o);if(id==='G')storyAt(1);return el};
document.addEventListener('DOMContentLoaded',boot);

/* mobile view switcher (17 Dec, option A): red chip bottom-right -> bottom sheet with the 3 people */
(function(){const L=[["K","Skanda","Starts <strong>@where</strong>"],["A","Aarav","Inside Group Chat"],["O","Elton","Outside Group Chat"]];
 const c=document.createElement("button");c.id="mchip";c.type="button";const host=document.getElementById("screen")||document.body;host.appendChild(c);const cn=document.createElement("i");cn.id="mcon";cn.textContent="Concept by Skanda";host.appendChild(cn);
 const sh=document.createElement("div");sh.id="msheet";sh.innerHTML='<div class="msbg"></div><div class="mspan"><i class="msgrab"></i><div class="mshd">View as</div>'+L.map(([k,n,s])=>`<button data-mv="${k}"><span class="msav"></span><span><b>${n}</b><small>${s}</small></span><span class="dk" data-dk="${k}" role="switch" title="Dark mode for ${n}">${MOON}</span></button>`).join("")+'<div class="povall"><span>Dark mode for all</span><span class="sw" data-dkall></span></div></div>';host.appendChild(sh);
 const draw=()=>{const v=S.viewer;c.innerHTML=`${av(v,20)}<span><i style="font-style:normal;font-weight:400;color:#6b6b70">Viewing as</i> ${P[v].n.split(" ")[0]}</span><svg viewBox="0 0 10 6" width="10" height="6"><path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;sh.querySelectorAll("[data-mv]").forEach(b=>{b.setAttribute("aria-pressed",b.dataset.mv===v);b.querySelector(".msav").innerHTML=av(b.dataset.mv,40)})};
 const close=()=>sh.classList.remove("on");
 c.onclick=()=>{draw();syncDk();sh.classList.add("on")};sh.querySelector(".msbg").onclick=close;
 sh.querySelectorAll("[data-dk]").forEach(d=>d.onclick=e=>{e.stopPropagation();DARK[d.dataset.dk]=!DARK[d.dataset.dk];applyDark()});sh.querySelector("[data-dkall]").onclick=()=>{const all=Object.values(DARK).every(Boolean);Object.keys(DARK).forEach(k=>DARK[k]=!all);applyDark()};
 sh.querySelectorAll("[data-mv]").forEach(b=>b.onclick=()=>{close();const k=b.dataset.mv;if(k!==S.viewer)setTimeout(()=>{wipeSwitch(k);setTimeout(draw,1600)},260)});
 setTimeout(draw,0);window.addEventListener("load",draw)})();

/* DEV shortcut (17 Dec, user asked): purple button jumps to Skanda's phone, @where sent, locations coming in. REMOVE before sharing the portfolio */
(function(){const b=document.createElement("button");b.id="devjump";b.type="button";b.textContent="Skip to sharing";document.body.appendChild(b);
 const go=()=>{if(!S.W){const c=S.chats.G;createWhere('G','K',{kind:'football',title:'Sunday football',what:'Football',when:whenPresets().find(w=>w.id==='sun7'),keep:null,invited:[...c.members],outside:['O'],start:{...startOptions('K').find(o=>o.type==='home'),ic:undefined}})}
  const W=S.W;W.invited.filter(k=>k!=='K').slice(0,5).forEach(k=>{const r=W.resp[k];if(!r||r.st==='pending')share(k,{...(startOptions(k).find(o=>SCRIPT[k]&&o.type===SCRIPT[k].start)||startOptions(k)[0]),ic:undefined})});
  refreshAll();try{popTo('chats')}catch(e){}setTimeout(()=>{const r=document.querySelector('.row[data-c="G"] .rowin');r&&r.click();setTimeout(()=>{const t=document.querySelector('.layer.chat .tray'),sc=SCREEN.getBoundingClientRect();if(t&&t.getBoundingClientRect().top<sc.bottom-40){const w=document.querySelector('.layer.chat .wall');w&&['pointerdown','pointerup','click'].forEach(n=>w.dispatchEvent(new MouseEvent(n,{bubbles:true})))}},700)},350)};
 b.onclick=()=>{if(S.viewer!=='K'){wipeSwitch('K');setTimeout(go,1300)}else go()}})();
