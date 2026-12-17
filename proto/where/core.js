/* core: helpers, icons, people, state, navigation stack, sheets, overlays, gestures */
'use strict';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const h=(html)=>{const t=document.createElement('template');t.innerHTML=html.trim();return t.content.firstElementChild};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const TOUCH=matchMedia('(hover:none) and (pointer:coarse)').matches;
const D=window.DATA, MAP=window.MAP;

/* ---------- icons (own drawings in iOS-style line weight) ---------- */
const sv=(p,vb='0 0 24 24',extra='')=>`<svg viewBox="${vb}" ${extra} aria-hidden="true">${p}</svg>`;
const st=(d,w=1.8)=>`<path d="${d}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const I={
 back:sv(st('M15 4.5 7.5 12l7.5 7.5',2)),
 chev:sv(st('m9 5 7 7-7 7',2)),
 cdown:sv(st('m2.5 4.5 3.5 3.5 3.5-3.5',1.6),'0 0 12 12','class="cv"'),
 vid:sv(st('M2 8.5A2.5 2.5 0 0 1 4.5 6h8.5a2.5 2.5 0 0 1 2.5 2.5v7A2.5 2.5 0 0 1 13 18H4.5A2.5 2.5 0 0 1 2 15.5zM15.5 10.6l6-3.6v10l-6-3.6',1.6)),
 call:sv(st('M5 3.5h3.5l2 5-2.5 1.5a11 11 0 0 0 5.5 5.5l1.5-2.5 5 2V19a2 2 0 0 1-2 2A16.5 16.5 0 0 1 3 5.5a2 2 0 0 1 2-2z',1.7)),
 plus:sv(st('M12 4.5v15M4.5 12h15',2)),
 dots:sv('<circle cx="5.5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="18.5" cy="12" r="1.8"/>','0 0 24 24','fill="currentColor"'),
 stk:sv(st('M5 4.5h14v8.5l-6.5 6.5H5zM19 13h-4.5a2 2 0 0 0-2 2v4.5',1.7)),
 rup:sv('<circle cx="12" cy="12" r="9.3" fill="none" stroke="currentColor" stroke-width="1.7"/>'+st('M8.8 7.8h6.6M8.8 10.6h6.6M10.6 7.8c3 0 3 5.5 0 5.5H8.8l4.6 3.8',1.6)),
 cam:sv(st('M3.5 8.5A1.5 1.5 0 0 1 5 7h2.5l1.7-2.3h5.6L16.5 7H19a1.5 1.5 0 0 1 1.5 1.5v9A1.5 1.5 0 0 1 19 19H5a1.5 1.5 0 0 1-1.5-1.5z',1.7)+'<circle cx="12" cy="12.8" r="3.4" fill="none" stroke="currentColor" stroke-width="1.7"/>'),
 mic:sv('<rect x="9" y="2.8" width="6" height="11.2" rx="3" fill="currentColor"/>'+st('M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5v3.5',1.9)),
 send:'<svg viewBox="0 0 16 14" aria-hidden="true"><path d="M1.5 1.1c-.5-.3-1.1.2-.9.8L2.7 7 .6 12.1c-.2.6.4 1.1.9.8l13.6-5.4c.6-.2.6-1 0-1.2z" fill="currentColor"/><path d="M2.9 7h5.6" stroke="rgba(0,0,0,.14)" stroke-width=".7" stroke-linecap="round"/></svg>', // WhatsApp's paper plane, measured from Skanda's phone
 x:sv(st('M6 6l12 12M18 6 6 18',2.2)),
 search:sv('<circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2"/>'+st('m15.5 15.5 5 5',2)),
 archive:sv(st('M4.2 3.6h15.6a1.2 1.2 0 0 1 1.2 1.2v2.6a1.2 1.2 0 0 1-1.2 1.2H4.2A1.2 1.2 0 0 1 3 7.4V4.8a1.2 1.2 0 0 1 1.2-1.2zM4.6 8.6v9.2a1.8 1.8 0 0 0 1.8 1.8h11.2a1.8 1.8 0 0 0 1.8-1.8V8.6M9.6 12.2h4.8',1.6)),
 pin:sv(st('M14.5 3.5 20.5 9.5M9 15l-4.5 4.5M16 5l-6.5 4.5-3 0.5 8 8 .5-3L19.5 8',1.7)),
 mute:'<svg viewBox="0 0 24 24" aria-hidden="true"><defs><mask id="mutem"><rect width="24" height="24" fill="#fff"/><path d="M3.6 2.4 21 19.8" stroke="#000" stroke-width="4.6" stroke-linecap="round"/></mask></defs><g fill="currentColor" mask="url(#mutem)"><path d="M12 2.4c-.8 0-1.4.6-1.4 1.3v.5C7.8 4.9 6.1 7.3 6.1 10.3v3.4c0 1-.4 1.9-1.1 2.6l-.9 1c-.6.7-.1 1.7.8 1.7h14.2c.9 0 1.4-1 .8-1.7l-.9-1c-.7-.7-1.1-1.6-1.1-2.6v-3.4c0-3-1.7-5.4-4.5-6.1v-.5c0-.7-.6-1.3-1.4-1.3z"/><path d="M9.4 20.1h5.2a2.6 2.6 0 0 1-5.2 0z"/></g><path d="M3.9 2.7 20.7 19.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
 tick:sv(st('M1.5 7.5 4.3 10.8 11.7 1.3',2.25),'0 0 18 12','class="tk s"'),
 dtick:(c)=>sv(st('M1.5 7.5 4.3 10.8 11.7 1.3M8.5 9.3 9.8 10.8 16.7 1.3',2.25),'0 0 18 12',`class="tk ${c}"`), // measured from Skanda's phone: steep parallel ticks, 2nd short leg is a stub
 star:sv('<path d="m12 3.2 2.7 5.5 6 .9-4.4 4.2 1 6-5.3-2.8-5.4 2.8 1-6-4.3-4.2 6-.9z" fill="currentColor"/>'),
 starO:sv(st('m12 3.2 2.7 5.5 6 .9-4.4 4.2 1 6-5.3-2.8-5.4 2.8 1-6-4.3-4.2 6-.9z',1.6)),
 reply:sv(st('M10 5 4 11l6 6M4.5 11H14a6 6 0 0 1 6 6v1.5',1.8)),
 replyp:sv(st('M10 5 4 11l6 6M4.5 11H13M17 9.5a2.5 2.5 0 1 1 0 .1M14 18.5c.4-2 1.6-3 3-3s2.6 1 3 3',1.7)),
 fwd:sv(st('M14 5l6 6-6 6M19.5 11H10a6 6 0 0 0-6 6v1.5',1.8)),
 copy:sv(st('M8.5 8.5h11v11h-11zM15.5 8.5v-4h-11v11h4',1.7)),
 info:sv('<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.7"/>'+st('M12 11v5.5',1.9)+'<circle cx="12" cy="7.8" r="1.2" fill="currentColor"/>'),
 trash:sv(st('M4.5 6.5h15M9.5 6.5V4.5h5v2M6.5 6.5l1 13h9l1-13M10 10.5v6M14 10.5v6',1.7)),
 more:sv('<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.7"/><circle cx="8" cy="12" r="1.2" fill="currentColor"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/><circle cx="16" cy="12" r="1.2" fill="currentColor"/>'),
 people:sv('<circle cx="9" cy="8" r="3.3" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="16.5" cy="9" r="2.6" fill="none" stroke="currentColor" stroke-width="1.6"/>'+st('M3 19c.5-3.4 3-5.2 6-5.2s5.5 1.8 6 5.2M15 14c3 0 5.3 1.4 5.8 4.4',1.6)),
 person:sv('<circle cx="12" cy="8.5" r="4.2" fill="currentColor"/><path d="M3.5 21c.8-4.6 4.2-7 8.5-7s7.7 2.4 8.5 7z" fill="currentColor"/>'),
 where:sv('<g transform="rotate(0 12 12)"><path d="M3.2 3.2 7 7" stroke="#50a768" stroke-width="2.4" stroke-linecap="round"/><path d="M9.2 9.2 9.4 4.6 4.6 9.4z" fill="#50a768" stroke="#50a768" stroke-width="1.2" stroke-linejoin="round"/></g><g transform="rotate(90 12 12)"><path d="M3.2 3.2 7 7" stroke="#50a768" stroke-width="2.4" stroke-linecap="round"/><path d="M9.2 9.2 9.4 4.6 4.6 9.4z" fill="#50a768" stroke="#50a768" stroke-width="1.2" stroke-linejoin="round"/></g><g transform="rotate(180 12 12)"><path d="M3.2 3.2 7 7" stroke="#50a768" stroke-width="2.4" stroke-linecap="round"/><path d="M9.2 9.2 9.4 4.6 4.6 9.4z" fill="#50a768" stroke="#50a768" stroke-width="1.2" stroke-linejoin="round"/></g><g transform="rotate(270 12 12)"><path d="M3.2 3.2 7 7" stroke="#50a768" stroke-width="2.4" stroke-linecap="round"/><path d="M9.2 9.2 9.4 4.6 4.6 9.4z" fill="#50a768" stroke="#50a768" stroke-width="1.2" stroke-linejoin="round"/></g><circle cx="12" cy="12" r="2.3" fill="#50a768"/>'),
 locarrow:sv('<path d="M20.2 3.8 3.7 10.6c-.6.3-.6 1.2.1 1.4l6.6 2 2 6.6c.2.7 1.1.7 1.4.1z" fill="currentColor"/>'),
 map:sv(st('M3.5 6.5 9 4l6 2.5L20.5 4v13.5L15 20l-6-2.5L3.5 20zM9 4v13.5M15 6.5V20',1.6)),
 home:sv(st('M4 11 12 4l8 7v9h-5.5v-6h-5v6H4z',1.6)),
 work:sv(st('M3.5 8h17v11.5h-17zM9 8V5.5h6V8M3.5 13h17',1.6)),
 school:sv(st('M2.5 9.5 12 5l9.5 4.5L12 14zM6.5 11.5V16c0 1.5 2.5 3 5.5 3s5.5-1.5 5.5-3v-4.5M21.5 9.5v5',1.6)),
 gym:sv(st('M6.5 8v8M17.5 8v8M3.5 10v4M20.5 10v4M6.5 12h11',1.9)),
 lock:sv('<rect x="5" y="10.5" width="14" height="10" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.6"/>'+st('M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5',1.6)),
 cal:sv('<rect x="3.5" y="5" width="17" height="15" rx="3" fill="none" stroke="currentColor" stroke-width="1.6"/>'+st('M3.5 9.5h17M8 3v4M16 3v4M7.5 13h1M11.5 13h1M15.5 13h1M7.5 16.5h1M11.5 16.5h1',1.6)),
 clock:sv('<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.6"/>'+st('M12 7v5l3.5 2',1.7)),
 bell:sv(st('M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15zM10 20.5h4',1.6)),
 share:sv(st('M12 3.5v12M7.5 8 12 3.5 16.5 8M5.5 12v7.5h13V12',1.7)),
 edit:sv(st('M4 20h4L19.5 8.5a2.1 2.1 0 0 0-3-3L5 17zM14.5 7.5l3 3',1.7)),
 check:sv(st('m5 12.5 4.5 4.5L19 7.5',2.3)),
 kbd:sv('<rect x="2.5" y="6" width="19" height="12" rx="3" fill="none" stroke="currentColor" stroke-width="1.6"/>'+st('M6 10h.5M9.5 10h.5M13 10h.5M16.5 10h.5M7.5 14h9',1.8)),
 emoji:sv('<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="9" cy="10" r="1.1" fill="currentColor"/><circle cx="15" cy="10" r="1.1" fill="currentColor"/>'+st('M8 14c1 1.6 2.4 2.4 4 2.4s3-.8 4-2.4',1.6)),
 globe:sv('<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.6"/>'+st('M3 12h18M12 3c2.6 2.6 3.8 5.8 3.8 9s-1.2 6.4-3.8 9c-2.6-2.6-3.8-5.8-3.8-9S9.4 5.6 12 3z',1.5)),
 upd:sv('<circle cx="12" cy="12" r="8.6" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="12" cy="12" r="5" fill="none" stroke="currentColor" stroke-width="1.6"/>'),
 calls:sv(st('M6 3.5h3l1.8 4.6-2.3 1.4a10 10 0 0 0 5 5l1.4-2.3L19.5 14v3a2 2 0 0 1-2 2A14.5 14.5 0 0 1 4 5.5a2 2 0 0 1 2-2z',1.6)),
 comm:sv('<circle cx="12" cy="7.5" r="2.8" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="5.5" cy="10" r="2.2" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="18.5" cy="10" r="2.2" fill="none" stroke="currentColor" stroke-width="1.6"/>'+st('M7 18.5c.4-3 2.4-4.8 5-4.8s4.6 1.8 5 4.8M1.8 17c.3-2 1.6-3.2 3.5-3.4M22.2 17c-.3-2-1.6-3.2-3.5-3.4',1.6)),
 chats:sv('<path d="M4 18.5 5.2 15A8 8 0 1 1 8.5 18z" fill="currentColor"/><path d="M13 20.5a7 7 0 0 0 6.5-2.6l1.8 1.4-.9-3.3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>'),
 filt:sv(st('M4 7h16M7 12h10M10 17h4',1.9)),
 bolt:sv('<path d="M13 2.5 5 13.5h6l-1 8 8-11h-6z" fill="currentColor"/>'),
 route:sv(st('M6 19.5a2.5 2.5 0 1 1 0-.1M18 7a2.5 2.5 0 1 1 0-.1M6 17V12a3 3 0 0 1 3-3h4a3 3 0 0 0 3-3',1.7)),
 ruler:sv(st('M3.5 15.5 15.5 3.5l5 5-12 12zM7.5 11.5l2 2M10.5 8.5l2 2M13.5 5.5l2 2',1.6)),
 balance:sv(st('M12 4v16M5 20h14M6 7h12M6 7l-3 6a3 3 0 0 0 6 0zM18 7l-3 6a3 3 0 0 0 6 0z',1.6)),
 sum:sv(st('M17 5H7l6 7-6 7h10',1.8)),
 pollic:sv(st('M5 7h11M5 12h7M5 17h9',2.4)),
 sel1:sv('<circle cx="6" cy="6" r="5" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="12" cy="6" r="5" fill="none" stroke="currentColor" stroke-width="1.5"/>','0 0 18 12'),
 grid:sv(st('M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',1.6)),
 sparkle:sv('<path d="M12 2.5c.7 4.6 2.9 6.8 7.5 7.5-4.6.7-6.8 2.9-7.5 7.5-.7-4.6-2.9-6.8-7.5-7.5 4.6-.7 6.8-2.9 7.5-7.5z" fill="currentColor"/>'),
 qr:sv(st('M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 18h2v2h-2zM14 18h2M18 14h2',1.7)),
 addp:sv('<circle cx="10" cy="8" r="3.5" fill="none" stroke="currentColor" stroke-width="1.7"/>'+st('M3.5 19.5c.6-3.6 3.2-5.5 6.5-5.5 1.5 0 2.8.4 3.9 1.1M18 13v7M14.5 16.5h7',1.7)),
 dirs:sv('<path d="M12 2.5 21.5 12 12 21.5 2.5 12z" fill="currentColor"/>'+st('M9 13.5v-2.5h5M12.5 9l2 2-2 2',1.6).replace('currentColor','#fff')),
};
const tray={
 Photos:'<svg viewBox="0 0 30 30"><rect x="1.8" y="4.3" width="19" height="15" rx="3" fill="#0a7cff"/><rect x="6.2" y="8.7" width="22" height="17" rx="3" fill="#0a7cff" stroke="#fff" stroke-width="1.6"/><rect x="8.5" y="11" width="17.4" height="12.4" rx="1.6" fill="#fff"/><circle cx="13" cy="14.7" r="1.7" fill="#0a7cff"/><path d="M8.5 22.4l5.3-4.7 3.1 2.6 4.6-4.4 4.4 4.2v3.3H8.5z" fill="#0a7cff"/></svg>',
 Camera:'<svg viewBox="0 0 30 30"><path d="M3.8 7.4H8.6l1.6-2.6A1.6 1.6 0 0 1 11.6 4h6.8a1.6 1.6 0 0 1 1.4.8l1.6 2.6h4.8a3.1 3.1 0 0 1 3.1 3.1v12.6a3.1 3.1 0 0 1-3.1 3.1H3.8A3.1 3.1 0 0 1 .7 23.1V10.5a3.1 3.1 0 0 1 3.1-3.1z" fill="#3e484e"/><circle cx="15" cy="16.6" r="6.3" fill="#fff"/><circle cx="15" cy="16.6" r="4.2" fill="#3e484e"/><circle cx="25" cy="11" r="1.25" fill="#fff"/></svg>',
 Location:'<svg viewBox="0 0 30 30"><path d="M15 25.6s-8.3-7.6-8.3-13a8.3 8.3 0 0 1 16.6 0c0 5.4-8.3 13-8.3 13z" fill="#1bce9a"/><circle cx="15" cy="12.6" r="3.2" fill="#fff"/></svg>',
 Contact:'<svg viewBox="0 0 30 30"><circle cx="15" cy="15" r="10" fill="none" stroke="#666e72" stroke-width="2"/><circle cx="15" cy="12.3" r="3.9" fill="#666e72"/><path d="M8.2 21.9a9 9 0 0 0 13.6 0c-1.5-2.4-3.9-3.7-6.8-3.7s-5.3 1.3-6.8 3.7z" fill="#666e72"/></svg>',
 Document:'<svg viewBox="0 0 30 30"><path d="M7.8 3.5h8.7v6.1a2.1 2.1 0 0 0 2.1 2.1h5.6v12.8a2 2 0 0 1-2 2H7.8a2 2 0 0 1-2-2V5.5a2 2 0 0 1 2-2z" fill="#0a9de0"/><path d="M18.3 3.6l5.9 6.4h-4.3a1.6 1.6 0 0 1-1.6-1.6z" fill="#0a9de0"/></svg>',
 Poll:'<svg viewBox="0 0 30 30"><rect x="5.7" y="6.3" width="16" height="4.3" rx="2.15" fill="#ffba33"/><rect x="5.7" y="12.85" width="18.6" height="4.3" rx="2.15" fill="#ffba33"/><rect x="5.7" y="19.4" width="12" height="4.3" rx="2.15" fill="#ffba33"/></svg>',
 Event:'<svg viewBox="0 0 30 30"><rect x="2.65" y="3.7" width="24.7" height="22.6" rx="3.2" fill="#e8003c"/><rect x="4.6" y="9.2" width="20.8" height="15.2" rx="1.4" fill="#fff"/>'+[[12.2,12],[15.8,12],[19.4,12],[8.6,15.6],[12.2,15.6],[15.8,15.6],[19.4,15.6],[8.6,19.2],[12.2,19.2],[15.8,19.2],[19.4,19.2]].map(([x,y])=>'<rect x="'+x+'" y="'+y+'" width="2" height="2" rx=".4" fill="#e8003c"/>').join('')+'</svg>',
 Payment:'<svg viewBox="0 0 30 30"><circle cx="15" cy="15" r="13.35" fill="#00a896"/><path d="M10.6 9.4h8.8M10.6 12.9h8.8M12.9 9.4c3.9 0 3.9 6.8 0 6.8h-2.3l6.2 5.2" fill="none" stroke="#fff" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
 'AI images':'<svg viewBox="0 0 30 30"><rect x="4.9" y="8.2" width="16.8" height="16" rx="2.4" fill="#0a7cff"/><rect x="6.9" y="10.2" width="12.8" height="12" rx="1" fill="#fff"/><circle cx="10.6" cy="13.8" r="1.6" fill="#0a7cff"/><path d="M6.9 21.2l4.4-3.8 2.6 2.1 3.6-3.5 2.2 2.1v4.1H6.9z" fill="#0a7cff"/><path d="M22.4 3.8c.4 2.3 1.6 3.5 3.9 3.9-2.3.4-3.5 1.6-3.9 3.9-.4-2.3-1.6-3.5-3.9-3.9 2.3-.4 3.5-1.6 3.9-3.9z" fill="#0a7cff" stroke="#fff" stroke-width="1.4" stroke-linejoin="round"/></svg>',
 Where:'<svg viewBox="0 0 24 24" style="width:24px;height:24px"><g transform="rotate(0 12 12)"><path d="M3.2 3.2 7 7" stroke="#50a768" stroke-width="2.4" stroke-linecap="round"/><path d="M9.2 9.2 9.4 4.6 4.6 9.4z" fill="#50a768" stroke="#50a768" stroke-width="1.2" stroke-linejoin="round"/></g><g transform="rotate(90 12 12)"><path d="M3.2 3.2 7 7" stroke="#50a768" stroke-width="2.4" stroke-linecap="round"/><path d="M9.2 9.2 9.4 4.6 4.6 9.4z" fill="#50a768" stroke="#50a768" stroke-width="1.2" stroke-linejoin="round"/></g><g transform="rotate(180 12 12)"><path d="M3.2 3.2 7 7" stroke="#50a768" stroke-width="2.4" stroke-linecap="round"/><path d="M9.2 9.2 9.4 4.6 4.6 9.4z" fill="#50a768" stroke="#50a768" stroke-width="1.2" stroke-linejoin="round"/></g><g transform="rotate(270 12 12)"><path d="M3.2 3.2 7 7" stroke="#50a768" stroke-width="2.4" stroke-linecap="round"/><path d="M9.2 9.2 9.4 4.6 4.6 9.4z" fill="#50a768" stroke="#50a768" stroke-width="1.2" stroke-linejoin="round"/></g><circle cx="12" cy="12" r="2.3" fill="#50a768"/></svg>'};
// real WhatsApp tray glyphs, cut from Skanda's own iPhone (light mode, 15 Dec 2026); only @where stays ours
[['Photos','photos'],['Camera','camera'],['Location','location'],['Contact','contact'],['Document','document'],['Poll','poll'],['Event','event'],['Payment','payment'],['AI images','aiimages']].forEach(([k,f])=>tray[k]=`<img class="trimg" src="img/tray-${f}.png" alt="">`);

/* ---------- people ---------- */
const P={
 K:{n:'Skanda',c:'#1f9d55'},R:{n:'Karthik',c:'#0f7fd0'},A:{n:'Aarav',c:'#d9473f'},D:{n:'Somesh',c:'#7356cf'},
 P:{n:'Pranav',c:'#c97f00'},T:{n:'Shravan',c:'#be3d78'},N:{n:'Aakash',c:'#08857f'},C:{n:'Chirag',c:'#8a5a00'},M:{n:'Manav',c:'#3d6fb6'},H:{n:'Aanand',c:'#a1463a'},
 O:{n:'Elton',c:'#4f6475'}};
// the user's real football group: same areas, new names (first two letters of each real name); Elton is the 11th, outside the group
const GROUP=['K','R','A','D','P','T','N','C','M','H'];
const PHOTO={};
const PASTEL={pink:['#fde2ea','#e0628c'],green:['#d7f5df','#1da053'],cyan:['#d3f1f4','#17a2b0'],peach:['#fbe4d8','#d97a4e'],lilac:['#e9e3fb','#7a5fd0'],blue:['#dbe8fb','#3b7fd9']};
const DEFAV={K:'green',T:'pink',O:'cyan',R:'blue',C:'lilac',M:'peach',H:'cyan'};
const I_GROUP='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="8.5" cy="8.5" r="3.4" fill="currentColor"/><circle cx="16" cy="8.5" r="3" fill="currentColor" opacity=".85"/><path d="M2.5 19c.5-3.6 3-5.6 6-5.6s5.5 2 6 5.6zM14 13.6c.6-.2 1.3-.3 2-.3 2.9 0 5 1.8 5.5 5.7h-5.3c-.3-2.2-1-4-2.2-5.4z" fill="currentColor"/></svg>';
const defAv=(size,pal,cls='',group=false)=>`<span class="av av${size} ph ${cls}" style="--pb:${PASTEL[pal][0]};--pc:${PASTEL[pal][1]}">${group?I_GROUP:I.person}</span>`; // filled by photos.js when available: key -> url
const nameOf=(k,viewer)=>k===viewer?'You':P[k].n;
const av=(k,size=40,cls='')=>{const u=PHOTO[k];
 if(u)return `<span class="av av${size} ${cls}" style="background-image:url(${u})"></span>`;
 if(DEFAV[k]&&size<=30)return `<span class="av av${size} ph lt ${cls}" style="--pb:${PASTEL[DEFAV[k]][0]};--pc:${PASTEL[DEFAV[k]][1]}">${P[k].n[0]}</span>`; // in-chat: letter on pastel, like the real group chat
 if(DEFAV[k])return defAv(size,DEFAV[k],cls); // no photo: WhatsApp's pastel default
 return `<span class="av av${size} ${cls}" style="background-color:${P[k].c}">${P[k].n[0]}</span>`};
const grpAv=(size=56)=>PHOTO.group?`<span class="av av${size}" style="background-image:url(${PHOTO.group})"></span>`:`<span class="av av${size} grpav"><span style="font-size:${size*.46}px">⚽</span></span>`;

/* ---------- clock ---------- */
// live clock: the concept runs on the visitor's real date and time
const T0=Date.now(),D0=new Date(T0),BASE=D0.getHours()*60+D0.getMinutes();
const TODAY0=new Date(D0.getFullYear(),D0.getMonth(),D0.getDate());
const nowMin=()=>Math.floor((Date.now()-TODAY0)/60000); // minutes since the midnight the page opened on
const SEEDOFF=BASE-(18*60+16); // the seeded chats were written as if opened at 6:16 PM; shift today's messages so the latest landed minutes ago
const dayPlus=n=>new Date(TODAY0.getFullYear(),TODAY0.getMonth(),TODAY0.getDate()+n);
const nextDow=(dow,h=7)=>{const d=dayPlus(((dow-TODAY0.getDay()+7)%7)||7);d.setHours(h,0,0,0);return d}; // the coming Sun/Sat, never today
const nextHour=()=>{const d=new Date();d.setMinutes(0,0,0);d.setHours(d.getHours()+1);return d}; // live: today, next full hour (rolls to tomorrow after 11 PM), like iOS pickers
const isoOf=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}T${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`;
const fmt=(m)=>{m=((m%1440)+1440)%1440;let hh=Math.floor(m/60),mm=m%60;const ap=hh>=12?'PM':'AM';hh=hh%12||12;return `${hh}:${String(mm).padStart(2,'0')}\u202f${ap}`};
const fmtShort=(m)=>fmt(m).replace(/[\s\u202f][AP]M/,'');

/* ---------- state ---------- */
let S;
let uid=1;const nid=()=>'m'+(uid++);
function freshState(){
 return {viewer:'K',acted:{},stack:[],chats:{},W:null,timers:[],pins:{},hidden:{},story:0};
}

/* ---------- timers (cleared on reset) ---------- */
const later=(fn,ms)=>{const t=setTimeout(()=>{S.timers=S.timers.filter(x=>x!==t);fn()},ms);S.timers.push(t);return t};

/* ---------- screen + navigation ---------- */
let APP,SCREEN;
function layer(cls,html){const el=h(`<div class="layer ${cls}">${html}</div>`);return el}
function topLayer(){return S.stack[S.stack.length-1]}
function setRoot(el,kind,data){APP.querySelectorAll('.layer,.shade').forEach(e=>e.remove());S.stack=[{el,kind,data}];APP.appendChild(el);afterNav()}
/* iOS 26 push/pop, timed from Skanda's recording: ~0.3s, fast start, soft stop. The status bar never moves and the
   top bar doesn't slide: the new one fades in where it sits while the old one fades out. The page below slides 30% and dims. */
const NAVT=.27,NAVE='cubic-bezier(.2,.75,.25,1)',PIN='.sb,.crow,.cltop',HEAD='.crow,.cltop';
const pinSet=(L,x,tr)=>$$(PIN,L).forEach(n=>{n.style.transition=tr?`transform ${NAVT}s ${NAVE}`:'none';n.style.transform=x?`translateX(${x}px)`:''});
const headFade=(L,o,dur,delay=0)=>$$(HEAD,L).forEach(n=>{n.style.transition+=(n.style.transition?',':'')+`opacity ${dur}s ease ${delay}s`;n.style.opacity=o});
function push(el,kind,data,{instant=false}={}){$$('.oos',SCREEN).forEach(e=>e.remove());
 const prev=topLayer();const shade=h('<div class="shade"></div>');
 APP.appendChild(shade);APP.appendChild(el);el.classList.add('pushed');S.stack.push({el,kind,data,shade});
 const W=SCREEN.offsetWidth,PX=Math.round(W*.3);
 el.style.transform=`translateX(${W}px)`;
 if(instant){el.style.transform='';prev.el.style.transform='translateX(-30%)';shade.style.opacity=.1;afterNav();return}
 pinSet(el,-W,false);$$(HEAD,el).forEach(n=>n.style.opacity=0);void el.offsetWidth; // commit the start position, then slide on the very next frame
 requestAnimationFrame(()=>{
  const tr=`transform ${NAVT}s ${NAVE}`;el.style.transition=tr;prev.el.style.transition=tr;shade.style.transition=`opacity ${NAVT}s`;
  el.style.transform='translateX(0)';prev.el.style.transform='translateX(-30%)';shade.style.opacity=.1;
  pinSet(el,0,true);pinSet(prev.el,PX,true);headFade(el,1,.18);headFade(prev.el,0,.12);
  setTimeout(()=>{pinSet(prev.el,0,false);$$(HEAD,prev.el).forEach(n=>{n.style.opacity='';n.style.transition=''});$$(HEAD,el).forEach(n=>{n.style.transition='';n.style.opacity=''})},NAVT*1000+40)});
 afterNav();
}
function pop(){$$('.oos',SCREEN).forEach(e=>e.remove());
 if(S.stack.length<2)return;const cur=S.stack.pop(),prev=topLayer();
 const W=SCREEN.offsetWidth,PX=Math.round(W*.3),dragged=cur.el.style.transform&&!/\(0(px|%)?\)/.test(cur.el.style.transform)&&cur.el.style.transition==='none';
 const tr=`transform ${NAVT}s ${NAVE}`;
 if(!dragged){pinSet(prev.el,PX,false);$$(HEAD,prev.el).forEach(n=>n.style.opacity=0);void prev.el.offsetWidth}
 cur.el.style.transition=tr;prev.el.style.transition=tr;
 cur.el.style.transform=`translateX(${W}px)`;prev.el.style.transform='translateX(0)';
 if(!dragged){pinSet(cur.el,-W,true);pinSet(prev.el,0,true);headFade(cur.el,0,.12);headFade(prev.el,1,.18)}
 if(cur.shade){cur.shade.style.transition=`opacity ${NAVT}s`;cur.shade.style.opacity=0}
 setTimeout(()=>{cur.el.remove();cur.shade&&cur.shade.remove();$$(HEAD,prev.el).forEach(n=>{n.style.transition='';n.style.opacity=''});pinSet(prev.el,0,false)},NAVT*1000+40);
 if(prev.refresh)prev.refresh();
 afterNav();
}
function popTo(kind){while(S.stack.length>1&&topLayer().kind!==kind){const c=S.stack.pop();c.el.remove();c.shade&&c.shade.remove()}const t=topLayer();t.el.style.transform='';if(t.refresh)t.refresh();afterNav()}
/* swipe back: iOS 26 lets you swipe back from anywhere; also two-finger trackpad swipe */
function backDrag(){
 const cur=topLayer(),prev=S.stack[S.stack.length-2];cur.el.style.transition=prev.el.style.transition='none';if(cur.shade)cur.shade.style.transition='none';
 return {cur,prev,set(p){p=Math.max(0,Math.min(1,p));cur.el.style.transform=`translateX(${p*100}%)`;prev.el.style.transform=`translateX(${-30+p*30}%)`;if(cur.shade)cur.shade.style.opacity=.1*(1-p)},
  end(go){if(go){pop();return}const tr='transform .4s var(--spring)';cur.el.style.transition=prev.el.style.transition=tr;cur.el.style.transform='translateX(0)';prev.el.style.transform='translateX(-30%)';if(cur.shade){cur.shade.style.transition='opacity .4s';cur.shade.style.opacity=.1}}}}
const canBack=()=>S.stack.length>1&&!$('.sheet.on')&&!$('.focus.on')&&!$('.alert');
function edgeSwipe(){
 let c=null;
 SCREEN.addEventListener('pointerdown',e=>{if(!canBack())return;
  const r=SCREEN.getBoundingClientRect(),k=r.width/SCREEN.offsetWidth,x=(e.clientX-r.left)/k,edge=x<34;
  if(!edge&&e.target.closest('.mw .m,.mapbox,.tray,.kb,.fchips,.chips,input,textarea,.rng'))return;
  c={sx:e.clientX,sy:e.clientY,w:r.width,on:false,d:null,lv:0,lx:e.clientX,lt:performance.now()}},true);
 addEventListener('pointermove',e=>{if(!c)return;const dx=e.clientX-c.sx,dy=e.clientY-c.sy;
  if(!c.on){if(Math.abs(dx)<10&&Math.abs(dy)<10)return;if(dx>0&&dx>Math.abs(dy)*1.4){c.on=true;c.d=backDrag();window.__noClick=true}else{c=null;return}}
  const t=performance.now();c.lv=(e.clientX-c.lx)/Math.max(1,t-c.lt);c.lx=e.clientX;c.lt=t;c.d.set(dx/c.w)});
 addEventListener('pointerup',e=>{if(!c)return;if(c.on){const dx=e.clientX-c.sx;c.d.end(dx>c.w*.35||c.lv>.5);setTimeout(()=>window.__noClick=false,30)}c=null});
 // phone browsers send pointercancel (not pointerup) when they take a touch over; never leave a screen half-dragged
 const cancel=()=>{if(!c)return;if(c.on){c.d.end(false);setTimeout(()=>window.__noClick=false,30)}c=null};addEventListener('pointercancel',cancel);addEventListener('blur',cancel);document.addEventListener('visibilitychange',cancel);
 // trackpad two-finger swipe
 let w=null,wt;
 SCREEN.addEventListener('wheel',e=>{if(Math.abs(e.deltaX)<Math.abs(e.deltaY)*1.2&&!w)return;if(e.target.closest('.mapbox,.chips,.fchips'))return;
  if(!w){if(!canBack()||e.deltaX>=0)return;w={acc:0,d:backDrag(),wd:SCREEN.getBoundingClientRect().width}}
  e.preventDefault();w.acc=Math.max(0,w.acc-e.deltaX);w.d.set(w.acc/w.wd);clearTimeout(wt);
  wt=setTimeout(()=>{w.d.end(w.acc>w.wd*.3);w=null},110)},{passive:false});
}
/* phone-like scrolling with a mouse: drag, momentum, rubber band */
function dragScroll(){
 let st=null,raf;
 SCREEN.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'||e.button!==0)return;cancelAnimationFrame(raf);
  const sc=e.target.closest('.whc,.cl,.wall,.sbody,.pbody,.plist,.chips,.fchips,.mpop');if(!sc||e.target.closest('input,textarea,.kb,.mapbox,.sw'))return;
  const k=SCREEN.getBoundingClientRect().width/SCREEN.offsetWidth;
  st={sc,x:e.clientX,y:e.clientY,top:sc.scrollTop,left:sc.scrollLeft,hor:sc.matches('.chips,.fchips'),moved:false,k,v:0,lp:sc.matches('.chips,.fchips')?e.clientX:e.clientY,lt:performance.now(),ov:0}});
 addEventListener('pointermove',e=>{if(!st)return;const dx=e.clientX-st.x,dy=e.clientY-st.y;
  if(!st.moved){if(Math.abs(dx)<6&&Math.abs(dy)<6)return;
   if(st.hor?Math.abs(dy)>Math.abs(dx):Math.abs(dx)>Math.abs(dy)){st=null;return}
   if(!st.hor&&st.sc.matches('.sbody')&&st.sc.scrollTop<=0&&dy>0&&!st.sc.closest('.sheet.full')){st=null;return}
   st.moved=true;window.__noClick=true;st.sc.style.transition='none'}
  const p=st.hor?e.clientX:e.clientY,t=performance.now();st.v=(p-st.lp)/Math.max(1,t-st.lt)/st.k;st.lp=p;st.lt=t;
  const d=(st.hor?dx:dy)/st.k;
  if(st.hor){st.sc.scrollLeft=st.left-d;return}
  const max=st.sc.scrollHeight-st.sc.clientHeight,want=st.top-d;
  if(want<0){st.sc.scrollTop=0;st.ov=-want}else if(want>max){st.sc.scrollTop=max;st.ov=max-want}else{st.sc.scrollTop=want;st.ov=0}
  const r=st.ov?Math.sign(st.ov)*Math.pow(Math.abs(st.ov),.72)*1.1:0;st.sc.style.transform=r?`translateY(${r}px)`:''});
 addEventListener('pointerup',()=>{if(!st)return;const s0=st;st=null;if(!s0.moved)return;setTimeout(()=>window.__noClick=false,30);
  if(s0.ov){s0.sc.style.transition='transform .5s var(--spring)';s0.sc.style.transform='';return}
  let v=-s0.v*16;if(performance.now()-s0.lt>80)v=0;
  const step=()=>{if(Math.abs(v)<.4)return;if(s0.hor)s0.sc.scrollLeft+=v;else s0.sc.scrollTop+=v;v*=.95;raf=requestAnimationFrame(step)};step()});
 SCREEN.addEventListener('click',e=>{if(window.__noClick){e.stopPropagation();e.preventDefault();window.__noClick=false}},true);
}
/* touch-style pointer instead of an arrow (mouse/trackpad only) */
function touchCursor(){
 if(TOUCH)return;const c=h('<div class="tcur"></div>');SCREEN.appendChild(c);SCREEN.classList.add('nocur');
 const mv=e=>{const r=SCREEN.getBoundingClientRect(),k=r.width/SCREEN.offsetWidth;c.style.transform=`translate(${(e.clientX-r.left)/k-17}px,${(e.clientY-r.top)/k-17}px)`;c.classList.add('on')};
 SCREEN.addEventListener('pointermove',mv);SCREEN.addEventListener('pointerleave',()=>c.classList.remove('on'));
 SCREEN.addEventListener('pointerdown',()=>c.classList.add('dn'));addEventListener('pointerup',()=>c.classList.remove('dn'));
}

/* ---------- sheets ---------- */
function openSheet(html,{full=false,onClose}={}){
 const dim=h('<div class="sdim"></div>'),sh=h(`<div class="sheet ${full?'full':''}">${html}</div>`);
 SCREEN.appendChild(dim);SCREEN.appendChild(sh);
 // scale the page behind like iOS page sheets
 const base=topLayer().el;
 requestAnimationFrame(()=>requestAnimationFrame(()=>{dim.classList.add('on');sh.classList.add('on');
  if(!full&&$$('.sheet.on').length===1){base.style.transition='transform .5s var(--spring),border-radius .5s';base.style.transform='scale(.93) translateY(14px)';base.style.borderRadius='34px'}}));
 const close=()=>{sh.classList.remove('on');dim.classList.remove('on');
  if($$('.sheet.on').length===0){base.style.transform='';base.style.borderRadius=''}
  setTimeout(()=>{sh.remove();dim.remove()},520);onClose&&onClose()};
 sh._close=close;dim.addEventListener('click',close);
 // drag down to dismiss (from header area)
 let sy=0,sx=0,dy=0,drag=0,lv=0,lt=0,ly=0;
 if(!full){sh.addEventListener('pointerdown',e=>{if(e.target.closest('input,textarea,.sw,.kinds,.whc,.wpk'))return;const b=sh.querySelector('.sbody');if(b&&b.scrollTop>0&&!e.target.closest('.shd'))return;drag=1;sy=ly=e.clientY;sx=e.clientX;lt=performance.now()});
  addEventListener('pointermove',e=>{if(!drag)return;const d=e.clientY-sy;if(drag===1){if(Math.abs(d)<8)return;if(d<0||Math.abs(e.clientX-sx)>Math.abs(d)){drag=0;return}drag=2;window.__noClick=true;sh.style.transition='none'}
   const t=performance.now();lv=(e.clientY-ly)/Math.max(1,t-lt);ly=e.clientY;lt=t;dy=Math.max(0,d);sh.style.transform=`translateY(${dy}px)`;dim.style.opacity=.28*(1-dy/700)});
  addEventListener('pointerup',()=>{if(drag===2){setTimeout(()=>window.__noClick=false,30);sh.style.transition='';sh.style.transform='';dim.style.opacity='';if(dy>140||lv>.6)close()}drag=0;dy=0});
  addEventListener('pointercancel',()=>{if(drag===2){setTimeout(()=>window.__noClick=false,30);sh.style.transition='';sh.style.transform='';dim.style.opacity=''}drag=0;dy=0})}
 sh.querySelectorAll('[data-close]').forEach(b=>b.addEventListener('click',close));
 setTimeout(applyHints,60);
 return sh;
}
const closeTopSheet=()=>{const s=$$('.sheet.on').pop();s&&s._close()};

/* ---------- overlays ---------- */
let toastT;
function toast(msg){let t=$('.toast',SCREEN);if(!t){t=h('<div class="toast"></div>');SCREEN.appendChild(t)}t.textContent=msg;t.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('on'),1900)}
function alertBox(title,body,btns){
 const a=h(`<div class="alert"><div class="box"><b>${title}</b>${body?`<p>${body}</p>`:''}<div class="ab"></div></div></div>`);
 btns.forEach(([label,cls,fn])=>{const b=h(`<button class="${cls||''}">${label}</button>`);b.onclick=()=>{a.remove();fn&&fn()};a.querySelector('.ab').appendChild(b)});
 SCREEN.appendChild(a);
}
async function hud(title,sub,img){
 const x=h(`<div class="hud"><div class="ic" style="${img?`background-image:url(${img})`:''}"></div><b>${title}</b><small>${sub}</small></div>`);
 SCREEN.appendChild(x);await sleep(1300);x.style.transition='opacity .3s';x.style.opacity=0;await sleep(300);x.remove();
}
let bannerQ=[],bannerOn=false;
function banner(o){} /* no pop-up notifications on the phone (user, 16 Dec): news shows in the chat list and chat instead */
function nextBanner(){
 const o=bannerQ.shift();if(!o){bannerOn=false;return}bannerOn=true;
 const b=h(`<div class="banner">${o.av}<div class="bt"><b>${esc(o.title)}</b>${o.sub?`<small>${esc(o.sub)}</small>`:''}<span>${esc(o.text)}</span></div><div class="g2"></div></div>`);
 SCREEN.appendChild(b);requestAnimationFrame(()=>requestAnimationFrame(()=>b.classList.add('on')));
 let gone=false;const hide=()=>{if(gone)return;gone=true;b.classList.remove('on');setTimeout(()=>{b.remove();nextBanner()},450)};
 b.onclick=()=>{hide();o.onTap&&o.onTap()};
 let sy=null;b.addEventListener('pointerdown',e=>{sy=e.clientY});b.addEventListener('pointerup',e=>{if(sy!==null&&e.clientY-sy<-20){hide()}sy=null});
 setTimeout(hide,o.ms||3600);
}

/* ---------- long press helper ---------- */
function onLongPress(el,fn,{ms=420}={}){
 let t,sx,sy,fired=false;
 let t2;const rs=()=>{clearTimeout(t2);el.style.transition='transform .3s var(--spring)';el.style.transform=''};
 el.addEventListener('pointerdown',e=>{if(e.button>0)return;fired=false;sx=e.clientX;sy=e.clientY;t2=setTimeout(()=>{el.style.transition='transform .45s ease-out';el.style.transform='scale(.95)'},140);t=setTimeout(()=>{fired=true;rs();fn(e)},ms)});
 el.addEventListener('pointermove',e=>{if(Math.abs(e.clientX-sx)>8||Math.abs(e.clientY-sy)>8){clearTimeout(t);rs()}});
 ['pointerup','pointercancel','pointerleave'].forEach(n=>el.addEventListener(n,()=>{clearTimeout(t);if(!fired)rs()}));
 el.addEventListener('contextmenu',e=>{e.preventDefault();clearTimeout(t);if(!fired)fn(e)});
 el.addEventListener('click',e=>{if(fired){e.stopPropagation();e.preventDefault()}},true);
}

/* ---------- status bar ---------- */
let SBN=0;
function statusBar(){const n=++SBN;return `<div class="sb" id="sb"><span id="sbt">${fmtShort(nowMin())}</span><span class="r"><i class="sbi sig"></i><i class="sbi wifi"></i><svg class="batt" viewBox="0 0 31.3 15" style="width:31.3px;height:15px"><defs><mask id="bmk${n}" maskUnits="userSpaceOnUse"><rect width="31.3" height="15" fill="#fff"/><text x="13.6" y="11.25" text-anchor="middle" font-size="11.6" font-weight="700" fill="#000" font-family="-apple-system,system-ui" letter-spacing="-.1">80</text></mask><clipPath id="bcp${n}"><rect width="27.4" height="15" rx="7.5"/></clipPath></defs><g mask="url(#bmk${n})"><rect width="27.4" height="15" rx="7.5" opacity=".3"/><rect width="21.9" height="15" clip-path="url(#bcp${n})"/></g><rect x="28.9" y="5.3" width="1.8" height="4.4" rx=".9" opacity=".3"/></svg></span></div>`}
setInterval(()=>{const e=$('#sbt');if(e)e.textContent=fmtShort(nowMin())},1000);

/* ---------- story hints ---------- */
function applyHints(){
 $$('.hint').forEach(e=>e.classList.remove('hint','hintdark'));
 const f=window.hintTarget;if(!f)return;let v;try{v=f()}catch(_){return}if(!v)return;
 const vis=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&!e.closest('.layer[style*="-30%"]')};
 const el=v instanceof Element?v:$$(v,SCREEN).filter(vis)[0];
 if(el){el.classList.add('hint');el.style.setProperty('--hd',-(performance.now()%2000)+'ms');// one shared 2s clock: a redraw never restarts the pulse
  const m=(getComputedStyle(el).backgroundColor.match(/[\d.]+/g)||[]).map(Number);
  el.classList.toggle('hintdark',m.length>=3&&(m[3]===undefined||m[3]>0.5)&&m[0]+m[1]+m[2]<500);
  if(!el._dk){el._dk=1;setTimeout(()=>{el._dk=0;if(el.classList.contains('hint')){const n=(getComputedStyle(el).backgroundColor.match(/[\d.]+/g)||[]).map(Number);el.classList.toggle('hintdark',n.length>=3&&(n[3]===undefined||n[3]>0.5)&&n[0]+n[1]+n[2]<500)}},320)}}
}
function afterNav(){setTimeout(applyHints,80);window.renderGuide&&renderGuide()}

/* out-of-scope pop: red, shown right where you tapped */
let LASTTAP={x:220,y:480};
document.addEventListener('pointerdown',e=>{if(!SCREEN)return;const r=SCREEN.getBoundingClientRect(),k=r.width/SCREEN.offsetWidth;LASTKEY=false;LASTTAP={x:(e.clientX-r.left)/k,y:(e.clientY-r.top)/k}},true);
let LASTKEY=false;document.addEventListener('keydown',()=>{LASTKEY=true},true);document.addEventListener('paste',()=>{LASTKEY=true},true);
function scopePop(){
 $$('.oos',SCREEN).forEach(e=>e.remove());
 const W=SCREEN.offsetWidth,{x,y}=LASTTAP,below=y<170;
 const p=h(`<div class="oos ${below?'b':''}">Outside the scope of this concept</div>`);
 SCREEN.appendChild(p);
 /* typing on the open keyboard: a plain pill centred in the gap between the globe and the mic, no pointer tail */
 const kbE=$$('.kb.on',SCREEN).find(e=>e.offsetParent),kr=kbE&&kbE.getBoundingClientRect(),sr=SCREEN.getBoundingClientRect(),sk=sr.width/W;
 if(kr&&(LASTKEY||(y*sk+sr.top>=kr.top))){p.classList.add('kbp');const top=(kr.top-sr.top)/sk+305.8;p.style.left=((W-p.offsetWidth)/2)+'px';p.style.top=(top-p.offsetHeight/2)+'px';
  requestAnimationFrame(()=>p.classList.add('on'));const EV=['pointerdown','focusin','wheel','scroll','touchmove'];
  const kill=e=>{if(p._k)return;p._k=1;EV.forEach(n=>document.removeEventListener(n,kill,true));if(e&&!(e.target&&e.target.closest&&e.target.closest('.kb'))){p.remove();return}p.classList.remove('on');setTimeout(()=>p.remove(),120)};
  p._kill=kill;setTimeout(()=>EV.forEach(n=>document.addEventListener(n,kill,{capture:true,passive:true})),0);setTimeout(kill,1700);return}
 const w=p.offsetWidth,left=Math.max(10,Math.min(W-w-10,x-w/2));
 p.style.left=left+'px';p.style.top=(below?y+22:y-p.offsetHeight-22)+'px';p.style.setProperty('--ax',(x-left)+'px');
 requestAnimationFrame(()=>p.classList.add('on'));
 const EV=['pointerdown','keydown','focusin','wheel','scroll','touchmove'];
 const kill=e=>{if(p._k)return;p._k=1;EV.forEach(n=>document.removeEventListener(n,kill,true));if(e){p.remove();return} // any tap, scroll or key: gone at once, so it never trails onto the next screen
  p.classList.remove('on');setTimeout(()=>p.remove(),120)};
 p._kill=kill;setTimeout(()=>EV.forEach(n=>document.addEventListener(n,kill,{capture:true,passive:true})),0);
 setTimeout(kill,1700);
}
/* scroll only the nearest scrolling list, never the phone screen (scrollIntoView shifts hidden layers into view) */
function scrollToEl(t,block='center'){let p=t.parentElement;while(p&&!(p.scrollHeight>p.clientHeight&&/(auto|scroll)/.test(getComputedStyle(p).overflowY)))p=p.parentElement;if(!p)return;
 const pr=p.getBoundingClientRect(),tr=t.getBoundingClientRect(),off=tr.top-pr.top+p.scrollTop;
 p.scrollTo({top:block==='start'?off-8:off-(p.clientHeight-tr.height)/2,behavior:'smooth'})}

/* iOS 26 switch timeline (from the recording): press → lens while it slides (~230 ms) → frosted knob (~140 ms) → fades white */
document.addEventListener('pointerdown',e=>{const s=e.target.closest&&e.target.closest('.sw');if(s)s.classList.add('go')},true);
{const up=()=>document.querySelectorAll('.sw.go').forEach(s=>s.classList.remove('go'));document.addEventListener('pointerup',up,true);document.addEventListener('pointercancel',up,true)}
/* one continuous knob animation, keyframes measured from the recording at 60 fps (guests switch, no layout change) */
function swAnim(s){const on=s.classList.contains('on'),x0=on?0:26,x1=on?26:0,X=f=>x0+(x1-x0)*f;
 const G=on?[70,195,105]:[150,150,155],g=a=>`rgba(${G[0]},${G[1]},${G[2]},${a})`;
 const sh=(rim,ring,core,drop)=>`inset 0 0 0 .45px rgba(255,255,255,${rim}),inset 0 -2.6px .4px -1.05px rgba(255,255,255,${rim}),inset 0 0 0 3.2px rgba(238,246,240,${ring}),inset 0 0 1.6px .8px rgba(30,80,45,${core}),0 1.5px 3px rgba(0,0,0,${drop})`;
 const L=(a)=>`rgba(${on?'205,236,214':'225,225,229'},${a})`,D=(a)=>`rgba(${on?'110,165,125':'150,150,156'},${a})`;
 const K=[
  {offset:0, '--hl':0,   transform:`translateX(${X(0)}px) scale(1,1)`,       backgroundColor:'rgba(255,255,255,1)',  boxShadow:sh(0,0,0,.14)},
  {offset:.08, '--hl':0.2, transform:`translateX(${X(0)}px) scale(1.18,1.12)`, backgroundColor:'rgba(240,240,243,.85)',boxShadow:sh(.7,.25,.04,.16)},
  {offset:.16, '--hl':0.95, transform:`translateX(${X(.06)}px) scale(1.95,1.68)`,backgroundColor:D(.34),                boxShadow:sh(1,.1,.34,.22)},
  {offset:.34, '--hl':0.95, transform:`translateX(${X(.45)}px) scale(1.98,1.7)`, backgroundColor:D(.3),                 boxShadow:sh(1,.18,.3,.22)},
  {offset:.48, '--hl':0.9, transform:`translateX(${X(.85)}px) scale(1.9,1.62)`, backgroundColor:L(.3),                 boxShadow:sh(1,.45,.12,.21)},
  {offset:.57, '--hl':0.8, transform:`translateX(${X(1)}px) scale(1.7,1.5)`,    backgroundColor:L(.34),                boxShadow:sh(1,.55,.05,.19)},
  {offset:.65, '--hl':0.45, transform:`translateX(${X(1)}px) scale(1.2,1.14)`,   backgroundColor:L(.55),                boxShadow:sh(.95,.6,0,.16)},
  {offset:.74, '--hl':0.15, transform:`translateX(${X(1)}px) scale(1.02,1.02)`,  backgroundColor:L(.8),                 boxShadow:sh(.8,.4,0,.14)},
  {offset:.88, '--hl':0, transform:`translateX(${X(1)}px) scale(1,1)`,        backgroundColor:on?'rgba(232,246,236,1)':'rgba(249,249,250,1)',boxShadow:sh(.3,.1,0,.14)},
  {offset:1, '--hl':0,   transform:`translateX(${X(1)}px) scale(1,1)`,        backgroundColor:'rgba(255,255,255,1)',  boxShadow:sh(0,0,0,.14)}];
 if(!Element.prototype.animate)return;s.classList.add('wa');
 try{const an=s.animate(K,{duration:420,easing:'linear',pseudoElement:'::after'});an.onfinish=an.oncancel=()=>s.classList.remove('wa')}catch(_){s.classList.remove('wa')}}
document.addEventListener('click',e=>{const s=e.target.closest&&e.target.closest('.sw');if(!s)return;requestAnimationFrame(()=>swAnim(s))},true);

/* @where is always bold, wherever it shows up (labels, notes, alerts, toasts, cards) — one rule so no screen forgets it */
(()=>{const SKIP=/^(TEXTAREA|INPUT|SCRIPT|STYLE|B|STRONG|svg|SVG)$/;
 const fix=root=>{if(!root)return;const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.nodeValue.includes('@where')?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT}),list=[];let n;while(n=w.nextNode())list.push(n);
  list.forEach(t=>{const p=t.parentElement;if(!p||p.closest('textarea,input,b,strong,svg,.awb'))return;if(parseInt(getComputedStyle(p).fontWeight)>=600)return;
   const f=document.createDocumentFragment();t.nodeValue.split(/(@where)/).forEach(s=>{if(!s)return;if(s==='@where'){const b=document.createElement('b');b.className='awb';b.textContent=s;f.appendChild(b)}else f.appendChild(document.createTextNode(s))});if(/flex|grid/.test(getComputedStyle(p).display)){const w=document.createElement('span');w.appendChild(f);p.replaceChild(w,t)}else p.replaceChild(f,t)})}; /* in a flex row keep the sentence in one piece */
 const go=()=>{fix(document.body);new MutationObserver(ms=>{for(const m of ms){if(m.type==='characterData')fix(m.target.parentElement);else m.addedNodes.forEach(a=>a.nodeType===3?fix(a.parentElement):a.nodeType===1&&fix(a))}}).observe(document.body,{childList:true,subtree:true,characterData:true})};
 document.readyState==='loading'?document.addEventListener('DOMContentLoaded',go):go()})();
