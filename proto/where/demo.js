/* Home-card demo loop (?demo=1): plays the real prototype by itself with a fake finger, then reloads. Not used on the full prototype. */
(function(){if(!/[?&]demo=1/.test(location.search))return;
const L=m=>{const d=document.documentElement;d.dataset.dl=(d.dataset.dl||'')+' | '+m};const sl=ms=>new Promise(r=>setTimeout(r,ms));
const $=s=>{const a=[...document.querySelectorAll(s)].filter(e=>e.offsetParent!==null||getComputedStyle(e).position==='fixed');return a[a.length-1]};
const f=document.createElement('div');f.id='dfinger';document.body.appendChild(f);
const css=document.createElement('style');css.textContent='#dfinger{position:fixed;z-index:5000;width:44px;height:44px;margin:-22px 0 0 -22px;border-radius:50%;background:rgba(0,0,0,.22);border:2px solid rgba(255,255,255,.85);box-shadow:0 2px 10px rgba(0,0,0,.25);opacity:0;transform:scale(1.25);transition:opacity .25s,transform .18s,left .45s cubic-bezier(.3,0,.2,1),top .45s cubic-bezier(.3,0,.2,1);pointer-events:none}#dfinger.on{opacity:1;transform:scale(1)}#dfinger.dn{transform:scale(.8);background:rgba(0,0,0,.35)}#devjump,#mchip,#mcon,.guide,.hintbox{display:none!important}';document.head.appendChild(css);
async function tap(sel,first){L("step "+sel+" "+Math.round(performance.now()));const e=first?document.querySelector(sel):$(sel);if(!e)throw new Error('demo: missing '+sel);e.scrollIntoView&&e.scrollIntoView({block:'nearest'});const r=e.getBoundingClientRect();f.style.left=(r.left+r.width/2)+'px';f.style.top=(r.top+r.height/2)+'px';f.classList.add('on');await sl(520);f.classList.add('dn');await sl(150);e.click();f.classList.remove('dn');await sl(220);f.classList.remove('on');}
async function run(){
 await sl(3600);
 await tap('.row[data-c="G"] .rowin');await sl(1100);
 const c=S.chats.G;createWhere('G','K',{kind:'football',title:'Sunday football',what:'Football',when:whenPresets().find(w=>w.id==='sun7'),keep:null,invited:[...c.members],outside:[],start:{...startOptions('K').find(o=>o.type==='home'),ic:undefined}});refreshAll();await sl(1600);
 const W=S.W;for(const k of W.invited.filter(k=>k!=='K').slice(0,5)){const r=W.resp[k];if(!r||r.st==='pending'){share(k,{...(startOptions(k).find(o=>SCRIPT[k]&&o.type===SCRIPT[k].start)||startOptions(k)[0]),ic:undefined});refreshAll();await sl(750)}}
 await sl(900);
 await tap('.wc [data-wa=places]');await sl(2600);
 await tap('.pcb',1);await sl(700);
 await tap('[data-act=pick]:not([disabled])');await sl(900);
 const ok=$('.alert .ab .p');if(ok){await tap('.alert .ab .p')}
 await sl(1200);try{if(document.querySelector('.layer.places'))popTo('chat')}catch(e){}
 await sl(5000);L("reload");location.reload();}
addEventListener('load',()=>run().catch(e=>{L("ERR "+e);setTimeout(()=>location.reload(),3000)}));
})();
