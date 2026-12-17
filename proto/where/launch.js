/* App launch, timed from a real iPhone recording of opening WhatsApp: a white splash with the logo,
   then the chat list fades in. The splash is in index.html so it shows on the very first frame (no blank wait);
   this only fades it out once the app has drawn. Only opacity/transform animate, so it stays smooth. */
(function(){
 const L=document.getElementById('launch');if(!L)return;
 const sb=L.querySelector('.lsb');if(sb&&typeof statusBar==='function')sb.innerHTML=statusBar();
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const HOLD=1000,t0=performance.now(); // splash stays a full second once the app is ready, then fades
 const go=()=>{const wait=Math.max(0,HOLD-(performance.now()-t0));setTimeout(()=>{
  const mark=L.querySelector('.lmark');
  if(!reduce&&mark)mark.animate([{transform:'scale(1)'},{transform:'scale(1.08)'}],{duration:260,easing:'ease-in',fill:'forwards'});
  L.animate([{opacity:1},{opacity:0}],{duration:300,easing:'ease-out',fill:'forwards'}).onfinish=()=>L.remove()},wait)};
 requestAnimationFrame(()=>requestAnimationFrame(go)); // after the chat list has painted underneath
})();
/* switching phones in the side box: the same press motion as the portfolio card buttons (whatsapp.com recording):
   a green dome rises from the bottom and covers the screen, the phone changes underneath with the white logo on top,
   then the dome keeps rising out the top so the new phone shows from below */
window.replayLaunch=function(swap){const scr=document.getElementById('screen');if(!scr){swap();return}
 if(matchMedia('(prefers-reduced-motion: reduce)').matches){swap();return}
 const D=document.createElement('div');D.className='swdome';
 const L=document.createElement('div');L.className='launch inv clear';L.innerHTML='<div class="lsb"></div><img class="lmark" src="img/wa-logo-white.png" alt=""><img class="lby" src="img/from-meta-white.png" alt="from Meta">';
 scr.appendChild(D);scr.appendChild(L);L.style.opacity=0;
 const up=D.animate([{transform:'translateY(0)'},{transform:'translateY(-67.5%)'}],{duration:340,easing:'cubic-bezier(.45,0,.2,1)',fill:'forwards'});
 up.onfinish=()=>{swap();const sb=L.querySelector('.lsb');if(sb&&typeof statusBar==='function')sb.innerHTML=statusBar();
  L.animate([{opacity:0},{opacity:1}],{duration:160,easing:'ease-out',fill:'forwards'});
  setTimeout(()=>{L.animate([{opacity:1},{opacity:0}],{duration:120,easing:'ease-in',fill:'forwards'}).onfinish=()=>{L.remove();
   D.animate([{transform:'translateY(-67.5%)'},{transform:'translateY(-175%)'}],{duration:360,easing:'cubic-bezier(.45,0,.2,1)',fill:'forwards'}).onfinish=()=>D.remove()}},560)}};
