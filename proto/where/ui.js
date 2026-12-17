/* ui: chats, chat screen, composer, tray, long-press, swipe-reply, native poll + event */
'use strict';

/* ---------- doodle wallpaper (own drawing) ---------- */
(function(){
 const c='#d6cbbd',s=`fill="none" stroke="${c}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"`;
 const items=[
  `<circle cx="30" cy="30" r="11" ${s}/><path d="M30 19v6l5 4-2 6h-6l-2-6 5-4M19 31l6-2M41 31l-6-2" ${s}/>`,
  `<path d="M95 20l3 7 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z" ${s}/>`,
  `<path d="M160 22c4-6 14-3 12 5-1 5-12 12-12 12s-11-7-12-12c-2-8 8-11 12-5z" ${s}/>`,
  `<path d="M205 40h18a7 7 0 0 0 0-14 10 10 0 0 0-19-2 6 6 0 0 0 1 16z" ${s}/>`,
  `<rect x="22" y="80" width="16" height="26" rx="4" ${s}/><path d="M28 101h4" ${s}/>`,
  `<path d="M90 100V80l14-3v20M90 100a4 4 0 1 1-4-4 4 4 0 0 1 4 4zM104 97a4 4 0 1 1-4-4 4 4 0 0 1 4 4z" ${s}/>`,
  `<path d="M150 82h22l-3 22h-16zM172 86h4a4 4 0 0 1 0 8h-5" ${s}/>`,
  `<path d="M210 104l8-24 8 24M213 96h10" ${s}/>`,
  `<path d="M20 150l14-10 14 10v14H20z" ${s}/><path d="M30 164v-8h8v8" ${s}/>`,
  `<circle cx="95" cy="152" r="9" ${s}/><path d="M95 136v4M95 164v4M79 152h4M107 152h4" ${s}/>`,
  `<path d="M150 160c6-14 18-14 24 0M156 146a6 6 0 1 0 12 0 6 6 0 0 0-12 0" ${s}/>`,
  `<path d="M206 140l20 20M226 140l-20 20" ${s}/>`,
  `<path d="M24 214a10 10 0 1 0 20 0 10 10 0 0 0-20 0zM34 204v-6M30 198h8" ${s}/>`,
  `<path d="M86 200h20v16a6 6 0 0 1-6 6h-8a6 6 0 0 1-6-6zM106 205h4a3 3 0 0 1 0 7h-4" ${s}/>`,
  `<path d="M152 220l10-22 10 22zM162 210v4" ${s}/>`,
  `<path d="M204 212c0-8 22-8 22 0M215 204v-6M208 220h14" ${s}/>`];
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 240 240">${items.join('')}</svg>`;
 document.documentElement.style.setProperty('--doodle',`url("data:image/svg+xml,${encodeURIComponent(svg)}")`);
})();

/* ---------- chats ---------- */
const TABI={
 updates:'<svg viewBox="0 0 33.33 32.67" style="width:33.33px;height:32.67px" aria-hidden="true"><path d="M16.67 4.61 14.00 5.19 12.00 6.16 11.36 6.67 11.23 7.00 11.25 7.33 11.67 7.83 12.67 7.83 14.67 6.86 17.67 6.19 19.00 6.20 21.00 6.54 24.00 7.85 24.67 7.77 25.00 7.33 24.85 6.67 24.33 6.23 22.00 5.20 19.33 4.61 16.67 4.61ZM16.33 8.98 15.33 9.22 14.00 9.88 12.57 11.00 11.24 12.67 10.53 14.33 10.28 15.67 10.26 17.67 10.61 19.33 11.90 21.67 13.22 23.00 14.33 23.76 15.67 24.34 17.67 24.72 20.33 24.43 22.00 23.76 23.00 23.10 24.45 21.67 25.11 20.67 25.72 19.33 26.10 17.67 26.10 15.67 25.78 14.33 25.06 12.67 24.33 11.71 22.33 9.92 19.67 8.92 18.00 8.83 16.33 8.98ZM8.33 9.83 7.50 10.67 6.83 12.00 6.24 13.67 5.89 15.67 5.87 17.00 6.24 19.67 6.90 21.67 7.48 22.67 6.41 26.67 6.55 27.67 7.00 28.23 7.77 28.67 8.33 28.76 12.67 27.78 15.33 28.76 17.00 29.06 18.67 29.10 22.33 28.39 24.92 27.00 25.11 26.33 24.67 25.80 24.33 25.75 21.00 27.11 18.67 27.50 17.33 27.48 15.33 27.13 12.67 26.11 8.67 27.11 8.13 27.00 8.03 26.67 8.23 25.67 9.14 22.67 7.89 19.67 7.56 18.00 7.53 16.33 7.96 14.00 9.38 10.67 9.00 9.96 8.33 9.83ZM27.67 9.89 27.16 10.33 27.11 11.00 27.83 12.33 28.44 14.00 28.83 16.67 28.46 19.67 27.16 22.67 27.23 23.33 28.00 23.67 28.76 23.00 29.67 21.00 30.08 19.67 30.43 16.67 30.10 14.00 29.43 12.00 28.33 10.08 27.67 9.89ZM16.48 10.67 17.67 10.43 19.33 10.49 21.33 11.20 23.04 12.67 24.20 14.67 24.51 16.00 24.52 17.33 23.86 19.67 23.20 20.67 22.00 21.83 21.00 22.50 20.00 22.86 18.67 23.13 17.67 23.13 15.33 22.46 13.46 21.00 12.23 19.00 11.87 17.67 11.84 16.00 12.48 14.00 12.83 13.33 14.03 12.00 15.00 11.28 16.48 10.67Z" fill="currentColor" fill-rule="evenodd"/></svg>',
 calls:'<svg viewBox="0 0 30.00 32.67" style="width:30.00px;height:32.67px" aria-hidden="true"><path d="M6.67 5.65 5.49 6.33 3.95 8.00 3.31 9.67 3.15 11.33 3.31 13.00 3.98 15.33 5.31 18.00 6.95 20.33 9.00 22.62 10.85 24.33 13.33 26.12 15.67 27.35 18.00 28.08 20.00 28.20 21.67 28.02 23.12 27.33 24.67 25.78 25.33 24.50 25.35 23.33 25.00 22.58 24.15 21.67 20.67 19.29 19.67 19.08 19.00 19.20 16.00 20.45 14.02 19.00 11.75 16.67 10.74 15.00 10.78 14.67 12.17 12.33 12.33 11.33 12.00 10.44 9.12 6.33 8.00 5.63 6.67 5.65ZM6.86 7.33 7.67 7.21 8.16 7.67 10.74 11.33 10.46 12.33 9.26 14.33 9.18 15.00 9.55 16.33 10.52 17.67 12.38 19.67 15.00 21.78 16.33 22.04 17.33 21.75 19.33 20.77 20.00 20.76 20.33 20.94 22.67 22.56 23.81 23.67 23.71 24.33 22.65 25.67 21.33 26.47 19.67 26.61 18.00 26.46 16.00 25.76 14.67 25.09 12.33 23.49 8.17 19.33 7.17 18.00 5.82 15.67 5.15 14.00 4.78 12.33 4.77 10.33 5.20 9.00 5.69 8.33 6.86 7.33Z" fill="currentColor" fill-rule="evenodd"/></svg>',
 comm:'<svg viewBox="0 0 42.67 32.67" style="width:42.67px;height:32.67px" aria-hidden="true"><path d="M18.67 6.62 17.03 7.67 16.07 9.00 15.63 10.33 15.70 12.67 16.41 14.33 17.77 15.67 18.67 16.11 19.67 16.30 21.33 16.09 23.00 15.00 23.91 13.67 24.39 11.67 24.14 9.67 23.33 8.15 22.00 6.96 20.67 6.51 18.67 6.62ZM18.86 8.33 20.00 8.06 21.00 8.24 21.99 9.00 22.62 10.00 22.83 11.67 22.50 13.00 22.04 13.67 21.00 14.51 20.00 14.75 19.00 14.54 17.87 13.67 17.28 12.67 17.10 11.33 17.33 10.01 17.93 9.00 18.86 8.33ZM9.67 10.22 8.42 11.00 7.92 11.67 7.53 12.67 7.41 14.00 7.67 15.01 8.58 16.33 10.00 17.04 11.00 17.05 12.00 16.69 13.05 15.67 13.59 14.33 13.64 13.00 13.18 11.67 12.26 10.67 11.33 10.21 9.67 10.22ZM28.33 10.27 27.25 11.00 26.67 11.81 26.28 13.00 26.33 14.50 27.00 15.88 28.00 16.75 29.00 17.07 30.00 17.02 31.33 16.34 32.10 15.33 32.47 14.33 32.41 12.67 32.00 11.67 31.00 10.58 30.00 10.19 28.33 10.27ZM9.75 12.00 10.33 11.75 11.00 11.79 11.73 12.33 12.04 13.00 12.10 14.00 11.84 14.67 11.33 15.18 10.67 15.49 9.67 15.14 9.22 14.67 8.97 14.00 9.00 13.00 9.75 12.00ZM28.57 12.00 29.33 11.73 30.00 11.84 30.56 12.33 30.90 13.00 30.95 14.00 30.67 14.67 29.67 15.46 29.00 15.44 28.67 15.25 27.89 14.33 27.86 13.00 28.57 12.00ZM19.00 18.66 16.00 19.26 14.00 20.23 12.55 21.33 11.08 23.00 10.33 24.66 10.30 26.33 10.67 26.77 11.33 27.11 12.33 27.19 27.67 27.20 28.67 27.09 29.39 26.67 29.72 25.67 29.19 23.67 28.36 22.33 27.00 20.95 24.96 19.67 23.00 18.96 20.67 18.61 19.00 18.66ZM8.67 18.98 7.73 19.33 6.33 20.25 5.00 21.78 3.92 24.00 3.94 25.33 4.37 25.67 5.33 25.99 8.01 26.00 8.21 25.67 8.31 24.67 8.00 24.41 6.00 24.38 5.67 24.00 6.28 22.67 7.33 21.51 8.33 20.82 9.33 20.47 10.67 20.34 12.24 19.00 10.67 18.75 8.67 18.98ZM27.67 18.92 27.51 19.00 27.71 19.33 29.00 20.28 30.67 20.48 31.67 20.85 32.83 21.67 33.84 23.00 34.23 24.00 34.05 24.33 31.67 24.41 31.33 24.63 31.41 25.67 31.67 25.98 34.67 25.98 35.33 25.80 35.67 25.51 35.78 24.33 35.54 23.00 34.85 21.67 33.67 20.29 32.67 19.60 31.00 18.90 29.33 18.75 27.67 18.92ZM18.51 20.33 20.00 20.17 21.33 20.27 22.67 20.51 24.33 21.15 26.00 22.19 26.86 23.00 27.79 24.33 28.10 25.33 27.33 25.61 12.00 25.54 11.80 25.33 11.88 25.00 12.33 24.01 13.77 22.33 16.33 20.83 18.51 20.33Z" fill="currentColor" fill-rule="evenodd"/></svg>',
 chats:'<svg viewBox="0 0 39.33 32.67" style="width:39.33px;height:32.67px" aria-hidden="true"><path d="M13.33 5.98 11.67 6.32 9.74 7.00 7.01 8.67 5.90 9.67 4.87 11.00 4.14 12.33 3.67 13.78 3.58 17.00 4.26 19.33 5.32 21.00 6.33 22.11 8.95 24.00 8.72 24.67 7.01 27.33 7.08 28.00 7.67 28.45 9.00 28.37 10.67 27.75 14.67 25.49 17.00 25.39 19.00 25.04 21.17 24.33 22.57 23.67 24.46 22.33 25.67 21.12 26.67 19.62 27.43 17.67 27.69 15.67 27.33 13.26 26.33 11.16 24.49 9.00 22.00 7.29 19.33 6.29 17.00 5.89 13.33 5.98ZM23.67 5.88 23.42 6.00 25.32 7.33 26.71 8.67 28.17 10.67 29.15 13.00 29.50 15.67 29.43 17.00 29.06 18.67 27.99 21.00 26.06 23.33 23.51 25.33 24.33 25.58 27.15 27.33 28.67 28.02 30.00 28.43 31.33 28.36 31.78 27.67 31.67 27.10 29.84 24.33 29.82 24.00 32.15 22.33 33.68 20.67 34.76 18.67 35.18 17.33 35.07 17.00 33.00 15.16 31.54 13.00 30.82 11.00 30.52 8.00 30.33 7.71 27.00 6.30 25.33 5.96 23.67 5.88Z" fill="currentColor" fill-rule="evenodd"/></svg>'};
const ACTI={
 archive:'<svg viewBox="0 0 24 24"><rect x="3.5" y="4" width="17" height="4.2" rx="1.2" fill="currentColor"/><path d="M5 9.6h14v8.6a1.8 1.8 0 0 1-1.8 1.8H6.8A1.8 1.8 0 0 1 5 18.2z" fill="currentColor"/><rect x="9.6" y="11.6" width="4.8" height="1.8" rx=".9" fill="#187a4a"/></svg>',
 more:'<svg viewBox="0 0 24 24"><circle cx="5.5" cy="12" r="2" fill="currentColor"/><circle cx="12" cy="12" r="2" fill="currentColor"/><circle cx="18.5" cy="12" r="2" fill="currentColor"/></svg>',
 unread:'<svg viewBox="0 0 24 24"><path d="M11.5 4C6.8 4 3 7.3 3 11.4c0 1.9.8 3.6 2.2 4.9L4.6 20l4.2-1.9c.9.3 1.8.4 2.7.4 4.7 0 8.5-3.3 8.5-7.4" fill="currentColor"/><circle cx="18.2" cy="5.8" r="3.2" fill="currentColor"/></svg>',
 pin:'<svg viewBox="0 0 24 24"><path d="M14.6 3.4 20.6 9.4c.5.5.2 1.2-.5 1.3l-2.4.3-3.3 3.3.4 3.6c.1.7-.8 1.1-1.3.6L4.3 9.3c-.5-.5-.1-1.4.6-1.3l3.6.4 3.3-3.3.3-2.4c.1-.7.8-1 1.3-.5zM8.6 15.4 4 20" fill="currentColor" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/></svg>'};
const KBDI='<svg viewBox="0 0 24 24" style="width:24px;height:24px"><rect x="2.05" y="5.4" width="19.9" height="13.2" rx="5" fill="none" stroke="currentColor" stroke-width="2"/><rect x="5.0" y="7.9" width="2" height="2" rx=".45" fill="currentColor" opacity=".82"/><rect x="9.0" y="7.9" width="2" height="2" rx=".45" fill="currentColor" opacity=".82"/><rect x="13.0" y="7.9" width="2" height="2" rx=".45" fill="currentColor" opacity=".82"/><rect x="17.0" y="7.9" width="2" height="2" rx=".45" fill="currentColor" opacity=".82"/><rect x="5.0" y="10.9" width="2" height="2" rx=".45" fill="currentColor" opacity=".82"/><rect x="9.0" y="10.9" width="2" height="2" rx=".45" fill="currentColor" opacity=".82"/><rect x="13.0" y="10.9" width="2" height="2" rx=".45" fill="currentColor" opacity=".82"/><rect x="17.0" y="10.9" width="2" height="2" rx=".45" fill="currentColor" opacity=".82"/><rect x="6.9" y="14.35" width="10.2" height="1.9" rx=".95" fill="currentColor" opacity=".82"/></svg>'; // measured from the user's phone (tray open): 22x15pt outline, 2 rows of 4 keys + space bar
/* composer icons traced from the user's phone screenshot (3x), sized in pt */
const COMPI={stk:'<svg viewBox="0 0 21.00 22.00" style="width:21.00px;height:22.00px" aria-hidden="true"><path d="M9.33 1.98 6.67 2.23 5.40 2.67 3.92 3.67 2.87 5.00 2.22 6.67 2.01 8.67 1.98 12.67 2.23 15.33 2.91 17.00 3.67 17.99 5.00 19.07 5.67 19.38 7.00 19.77 9.33 19.99 12.33 19.75 13.33 19.42 15.00 18.42 18.00 15.61 19.00 14.32 19.71 12.67 20.00 10.23 19.78 7.00 19.40 5.67 18.67 4.45 17.99 3.67 16.51 2.67 15.33 2.25 13.33 2.01 9.33 1.98ZM7.30 3.33 9.00 3.16 13.00 3.16 15.67 3.56 16.67 4.13 17.67 5.08 18.50 6.67 18.77 8.67 18.62 10.33 18.35 11.00 17.33 11.39 14.67 11.60 13.33 12.24 12.85 12.67 12.23 13.33 11.60 14.67 11.31 17.67 11.00 18.31 10.67 18.55 8.00 18.73 6.67 18.50 5.67 18.08 4.67 17.29 3.88 16.33 3.23 14.33 3.18 8.33 3.52 6.33 4.67 4.58 6.33 3.52 7.30 3.33ZM15.50 12.67 18.33 12.40 18.49 12.67 18.20 13.33 17.55 14.33 14.67 17.14 12.67 18.42 12.46 18.00 12.52 16.33 12.86 14.67 13.67 13.50 14.67 12.86 15.50 12.67Z" fill="currentColor" fill-rule="evenodd"/></svg>',rup:'<svg viewBox="0 0 23.67 24.00" style="width:23.67px;height:24.00px" aria-hidden="true"><path d="M10.33 1.98 8.00 2.60 6.67 3.26 5.33 4.24 4.24 5.33 2.89 7.33 2.26 9.00 1.89 11.00 1.91 13.00 2.60 15.67 3.26 17.00 4.24 18.33 5.33 19.42 7.33 20.77 9.00 21.40 11.00 21.77 13.00 21.76 15.67 21.07 17.00 20.40 18.33 19.43 19.42 18.33 20.77 16.33 21.40 14.67 21.77 12.67 21.76 10.67 21.07 8.00 20.40 6.67 19.43 5.33 18.33 4.24 16.33 2.89 14.67 2.26 12.33 1.86 10.33 1.98ZM9.73 3.67 12.00 3.40 13.67 3.54 16.00 4.49 17.00 5.14 18.52 6.67 19.82 9.00 20.15 10.33 20.26 12.00 20.13 13.67 19.51 15.33 18.52 17.00 17.21 18.33 15.67 19.39 14.67 19.82 13.33 20.15 11.67 20.26 10.00 20.13 8.33 19.51 6.67 18.52 5.33 17.21 4.27 15.67 3.85 14.67 3.49 13.33 3.48 10.67 3.85 9.00 4.49 7.67 5.14 6.67 6.67 5.14 8.00 4.27 9.73 3.67ZM8.33 6.65 7.89 7.00 8.02 7.67 8.33 7.85 10.00 7.91 10.67 8.16 11.51 9.00 11.33 9.39 8.33 9.42 7.89 9.67 8.00 10.27 8.33 10.48 11.33 10.49 11.52 10.67 11.00 11.46 10.33 11.82 8.33 12.15 8.12 12.33 8.15 13.00 11.67 17.61 12.00 17.82 12.67 17.80 13.11 17.33 13.07 16.67 10.48 13.33 12.67 12.10 13.67 10.49 15.00 10.49 15.40 10.33 15.51 10.00 15.33 9.52 13.67 9.39 12.82 8.00 13.00 7.85 15.33 7.74 15.49 7.00 15.00 6.60 8.33 6.65Z" fill="currentColor" fill-rule="evenodd"/></svg>',cam:'<svg viewBox="0 0 26.33 22.00" style="width:26.33px;height:22.00px" aria-hidden="true"><path d="M10.67 1.92 10.00 2.22 8.00 4.08 3.67 4.25 3.00 4.53 2.23 5.33 1.86 7.00 1.86 16.67 1.90 17.67 2.33 18.77 3.00 19.42 4.67 19.81 22.00 19.81 23.67 19.42 24.41 18.67 24.78 17.33 24.80 7.00 24.43 5.33 23.67 4.54 23.00 4.25 18.67 4.11 18.00 3.71 16.67 2.25 16.00 1.92 10.67 1.92ZM11.54 3.33 15.00 3.29 15.94 3.67 17.67 5.38 18.67 5.54 22.00 5.55 23.00 6.05 23.37 7.00 23.38 16.67 23.19 17.67 22.67 18.20 22.00 18.38 4.67 18.37 4.00 18.20 3.48 17.67 3.28 16.33 3.28 7.33 3.46 6.33 4.00 5.77 4.67 5.55 8.67 5.46 9.33 5.08 10.68 3.67 11.54 3.33ZM13.33 6.65 11.67 6.92 10.00 7.89 9.29 8.67 8.55 10.00 8.24 11.67 8.57 13.67 9.67 15.38 11.00 16.38 12.00 16.77 13.33 16.89 14.67 16.77 15.67 16.38 17.00 15.38 18.07 13.67 18.41 12.00 18.10 10.00 17.00 8.22 16.33 7.62 15.00 6.92 13.33 6.65ZM19.67 7.21 18.88 8.00 18.90 8.67 19.67 9.43 20.33 9.43 21.10 8.67 21.10 8.00 20.33 7.21 19.67 7.21ZM11.90 8.33 13.00 8.05 14.67 8.25 16.00 9.17 16.79 10.33 17.08 12.00 16.75 13.33 15.67 14.75 14.33 15.46 12.67 15.52 11.67 15.17 10.55 14.33 9.89 13.33 9.56 11.67 9.85 10.33 10.67 9.15 11.90 8.33Z" fill="currentColor" fill-rule="evenodd"/></svg>',mic:'<svg viewBox="0 0 20 24" style="width:20px;height:24px" aria-hidden="true"><rect x="6.75" y="3.3" width="6.5" height="10.9" rx="3.25" fill="currentColor"/><path d="M4 11.3a6 5.4 0 0 0 12 0M10 16.7v4" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round"/></svg>'};
const META=`<svg viewBox="0 0 46 46"><defs><linearGradient id="mg" gradientUnits="userSpaceOnUse" x1="30" y1="10" x2="15" y2="37"><stop stop-color="#e24cf2"/><stop offset=".55" stop-color="#9a4bee"/><stop offset="1" stop-color="#4a47e8"/></linearGradient></defs>${[0,1,2,3,4,5,6].map(i=>{const a=i*360/7-90,r=10.6,x=23+r*Math.cos(a*Math.PI/180),y=23+r*Math.sin(a*Math.PI/180);return `<ellipse cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" rx="3.5" ry="4.75" fill="url(#mg)" transform="rotate(${(a+60).toFixed(1)} ${x.toFixed(2)} ${y.toFixed(2)})"/>`}).join('')}</svg>`;
const RUPF='<svg class="rupf" viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="#000"/><path d="M8.6 7.6h6.8M8.6 10.4h6.8M10.4 7.6c3.1 0 3.1 5.6 0 5.6H8.6l4.8 3.9" fill="none" stroke="#fff" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const CAMF='<svg viewBox="0 0 24 24" style="width:27px;height:27px"><path d="M3 8.6A1.9 1.9 0 0 1 4.9 6.7h2.6l1.6-2.2h5.8l1.6 2.2h2.6A1.9 1.9 0 0 1 21 8.6v9a1.9 1.9 0 0 1-1.9 1.9H4.9A1.9 1.9 0 0 1 3 17.6z" fill="#000"/><circle cx="12" cy="12.9" r="3.6" fill="#fff"/><circle cx="12" cy="12.9" r="2.2" fill="#000"/><circle cx="18.1" cy="9.4" r=".9" fill="#fff"/></svg>';
const KIND={football:['⚽','Football turf','Football'],cricket:['🏏','Box cricket','Box cricket'],badminton:['🏸','Badminton','Badminton'],
 cafe:['☕','Café','Café'],food:['🍽️','Restaurant','Restaurant'],movie:['🎬','Movie','Cinema'],meet:['📍','Just meet','Place']};
const dmId=(a,b)=>'dm:'+[a,b].sort().join('-');
function mkChat(id,o){S.chats[id]=Object.assign({id,msgs:[],unread:{},mention:{},typing:null,pinned:{},archived:{},muted:false},o);return S.chats[id]}
function seedChats(){
 const G=mkChat('G',{name:'Turf Boys ⚽',kind:'group',members:[...GROUP]});
 const m=(from,text,day,t,extra={})=>{if(day==='t'){t+=SEEDOFF;if(t<0){t+=1440;day='y'}} // live clock: today's seeded messages keep their gaps, ending just before now
  return {id:nid(),from,text,day,t,kind:'text',reacts:{},status:'read',...extra}};
 G.msgs.push(
  m('R','sunday game on?','y',21*60+4),
  m('R','need 1 more guy, someone get a friend','y',21*60+4),
  m('D','in','y',21*60+6),
  m('T','in','y',21*60+6),
  m('H','in','y',21*60+7),
  m('M','in but not rr nagar again 😭','y',21*60+9,{reacts:{N:'😂',R:'😂'}}),
  m('M','took me 50 min last time','y',21*60+9),
  m('R','lol','y',21*60+11),
  m('R','manav cries about distance every week','y',21*60+11),
  m('M','bro u live next to the turf ofc u wont cry','y',21*60+12),
  m('K','ok this time somewhere in the middle','y',21*60+20),
  m('P','so where we playing','t',17*60+41),
  m('D','somewhere middle pls. jp nagar to rr nagar is a whole trip','t',17*60+44),
  m('N','someone just pick a place 🙏','t',17*60+58),
  m('C','@Skanda you decide off this time','t',18*60+9,{mention:'K'}));
 {const gm=t=>G.msgs.find(x=>x.text&&x.text.startsWith(t));gm('bro u live').reply=gm('manav cries').id;gm('somewhere middle').reply=gm('so where we').id;gm('@Skanda you decide').reply=gm('ok this time').id}
 G.mention={K:1};G.unread={K:3,A:2,O:0,R:0,D:0,P:0,T:5,N:0,C:0,M:0,H:0};G.lastRead={K:G.msgs.length-4,A:G.msgs.length-3};
 const KO=mkChat(dmId('K','O'),{kind:'dm',members:['K','O']});
 KO.msgs.push(m('K','bro u free sunday morning? need an 8th for football','t',17*60+20),m('O','ya maybe where','t',17*60+31),m('K','deciding today will send','t',17*60+32));
 KO.unread={K:0,O:0};KO.oosFor=['K'];
 const KA=mkChat(dmId('K','A'),{kind:'dm',members:['K','A'],oos:true});
 KA.msgs.push(m('A','did you submit the studio thing','y',16*60+2),m('K','yes, last night 😮‍💨','y',16*60+40));
 const f=(owner,id,name,msgs,o={})=>{const c=mkChat(`f:${owner}:${id}`,{name,kind:o.group?'group':'dm',members:[owner],owner,filler:true,av:o.av,...o});
  c.msgs=msgs.map(([from,text,day,t])=>m(from,text,day,t));c.unread={[owner]:o.u||0};return c};
 f('K','amma','Amma',[['x','Dinner at 8, don’t be late','t',17*60+50]],{u:1,pal:'peach'});
 f('K','studio','Design Studio · 7th sem',[['x','Meghana: final crit moved to Thursday','t',16*60+12]],{group:true,u:4,muted:true,pal:'green'});
 f('K','appa','Appa',[['K','ok','y',13*60+5]],{pal:'lilac'});
 f('K','cous','Cousins 🏡',[['x','Ajji: 📷 Photo','y',20*60+44]],{group:true,pal:'peach'});
 f('A','amma','Amma',[['x','Call me when free','t',15*60+10]],{u:1,pal:'peach'});
 f('A','team','Office · Jayanagar team',[['x','Standup notes are in the doc','t',11*60+30]],{group:true,muted:true,u:12,pal:'cyan'});
 f('O','gym','Kengeri Gym',[['x','Gym closed on Sunday 2nd half','t',12*60]],{group:true,pal:'pink',u:2});
 f('O','amma','Amma',[['O','coming','t',9*60+20]],{pal:'peach'});
 f('O','batch','College batch ’26',[['x','Placement list is out!!','y',19*60]],{group:true,muted:true,u:31,pal:'lilac'});
 // more chats so the list scrolls like a real phone (all outside the concept)
 const PAL=['pink','green','cyan','peach','lilac'];let pi=0;
 const F=(owner,rows)=>rows.forEach(([id,name,from,text,day,t,o={}])=>f(owner,id,name,[[from,text,day,t]],{pal:PAL[pi++%5],...o}));
 F('K',[
  ['ananya','Ananya','x','sending the moodboard link in a bit','t',15*60+40,{u:2}],
  ['assoc','RR Nagar Apartment Assoc.','x','Secretary: Water supply off tomorrow 10 AM–2 PM','t',14*60+5,{group:true,muted:true,u:9}],
  ['kiran','Kiran Sir','x','Please share the portfolio PDF by Wednesday','t',13*60+22],
  ['meghana','Meghana','K','haha same','t',12*60+48],
  ['place','Placement Cell · 2027','x','Coordinator: 📄 Internship drive, January.pdf','t',11*60+30,{group:true,muted:true,u:23}],
  ['tanvi','Tanvi','x','🎤 0:21','t',10*60+15,{u:1}],
  ['gym','Gym buddies 💪','x','Sameer: leg day tomorrow, no excuses','y',21*60+30,{group:true}],
  ['harsha','Harsha','K','send the reference pics','y',18*60+2],
  ['uxblr','UX Bengaluru Meetup','x','Ritu: Slides from today’s talk 👇','y',9*60+40,{group:true,muted:true,u:41}],
  ['ajji','Ajji','x','📷 Photo',2,19*60+5],
  ['nandini','Nandini Akka','K','thank you akka ❤️',2,8*60+31],
  ['sneha','Sneha','x','did you see the prototype I sent?',3,22*60+14],
  ['school','School gang 🏫','x','Manoj: reunion in January?',3,20*60,{group:true,muted:true,u:6}],
  ['raju','Raju Electrician','x','Will come at 11 sir',4,9*60+2],
  ['pooja','Pooja','K','👍',5,17*60+45],
  ['trek','Kudremukh trek ⛰️','x','Varun: 📷 12 photos',6,21*60+10,{group:true}],
  ['sid','Siddharth','x','returned your book at the library desk',8,16*60],
  ['family','Family 👨‍👩‍👦','x','Appa: 📷 Photo',10,7*60+30,{group:true}],
  ['neha','Neha (Mysuru)','x','will be in Bengaluru next month!',14,19*60],
  ['physio','Dr. Lakshmi (Physio)','x','Continue the exercises for 2 more weeks',16,11*60],
  ['bhargav','Bhargav','K','ok bro',21,23*60+2],
 ]);
 F('A',[
  ['divya','Divya','x','reached?','t',17*60+12,{u:1}],
  ['bda','BDA Layout Residents','x','📷 Photo','t',13*60+40,{group:true,muted:true,u:17}],
  ['suresh','Suresh (Manager)','A','Will send by EOD','t',12*60+5],
  ['league','Office cricket league 🏏','x','Imran: nets at 7 tomorrow','t',10*60+22,{group:true}],
  ['bhavya','Bhavya','x','😂😂😂','y',22*60+10],
  ['appa','Appa','A','reached','y',19*60],
  ['akka','Akka','x','🎤 0:42','y',14*60+30,{u:1}],
  ['cgang','College gang','x','Sanjay: Goa plan dead?','y',12*60,{group:true,muted:true,u:64}],
  ['babu','Babu Mechanic','x','Bike ready by 5',2,15*60],
  ['swathi','Swathi','A','send the photos',3,21*60],
  ['cous','Cousins','x','Ajji: Good morning 🌸',4,6*60+50,{group:true}],
  ['ravi','Ravi Sir','x','Thanks Aarav',5,18*60+20],
  ['wed','Priya & Ganesh’s wedding 💍','x','Ganesh: 📍 Location',6,20*60,{group:true,muted:true}],
  ['deepa','Deepa','A','sure',9,13*60],
  ['murthy','Murthy (Insurance)','x','Premium due on the 20th',12,10*60],
  ['flat','Flatmates (old)','x','Sunil: 🚫 This message was deleted',18,22*60,{group:true}],
  ['tejas','Tejas','x','happy birthday macha 🎉',25,0*60+1],
 ]);
 F('O',[
  ['apoorva','Apoorva','x','where are you','t',16*60+30,{u:2}],
  ['ksn','Kengeri Satellite Town Nbrs','x','Power cut 2–4 PM today','t',12*60+12,{group:true,muted:true,u:8}],
  ['lab','Lab partners','x','Farhan: viva on Friday?','t',11*60,{group:true}],
  ['appa','Appa','O','ok pa','t',8*60+45],
  ['rakesh','Rakesh','x','online?','y',22*60+45],
  ['tuition','Tuition · Class 10','x','Parent: Ravi won’t come today','y',18*60,{group:true,u:1}],
  ['swim','Swimming 🏊','x','Coach: 6 AM sharp','y',7*60,{group:true,muted:true}],
  ['chaitra','Chaitra','x','😂',2,23*60],
  ['mys','Cousins Mysuru','x','📷 Photo',3,13*60,{group:true}],
  ['lohith','Lohith','O','done',4,17*60],
  ['dentist','Smile Dental Clinic','x','Appointment confirmed for Sat, 11 AM',5,10*60],
  ['shruti','Shruti','x','🎤 0:35',6,21*60],
  ['proj','Final-year project','x','Guide: submit the report draft',10,15*60,{group:true,muted:true,u:3}],
  ['uncle','Mama','x','🎤 1:05',14,9*60],
  ['gowtham','Gowtham','O','thanks da',20,20*60],
 ]);
 [['K','bhargav'],['K','physio'],['A','tejas'],['A','flat'],['O','gowtham'],['O','uncle']].forEach(([o,id])=>{S.chats[`f:${o}:${id}`].archived={[o]:true}});
}
const visibleChats=v=>Object.values(S.chats).filter(c=>c.filler?c.owner===v:c.members.includes(v));
const chatTitle=(c,v)=>c.kind==='dm'&&!c.filler?P[c.members.find(x=>x!==v)].n:c.name;
const chatAv=(c,v,size=56)=>{if(c.id==='G')return grpAv(size);if(c.filler)return defAv(size,c.pal,'',c.kind==='group');return av(c.members.find(x=>x!==v),size)};
const dayLbl=n=>{if(typeof n!=='number')return dayPlus(-3).toLocaleDateString('en-GB',{day:'2-digit',month:'2-digit',year:'2-digit'});const d=dayPlus(-1-n);return n<7?d.toLocaleDateString('en-GB',{weekday:'long'}):d.toLocaleDateString('en-GB',{day:'2-digit',month:'2-digit',year:'2-digit'})};
const lastMsg=c=>[...c.msgs].reverse().find(x=>x.kind!=='sys'||x.where)||c.msgs[c.msgs.length-1];
function preview(c,v){
 if(c.typing&&c.typing!==v)return `<i style="color:var(--wad)">${c.kind==='group'?P[c.typing].n+' is ':''}typing…</i>`;
 const x=lastMsg(c);if(!x)return '';
 let body=x.del?'🚫 This message was deleted':x.kind==='where'||x.kind==='whereinv'||x.kind==='whereold'?'@where: '+esc(x.W?x.W.title:S.W?S.W.title:'')
  :x.kind==='poll'?'📊 POLL: '+esc(x.poll.q):x.kind==='event'?'🗓️ '+esc(x.ev.name):x.kind==='place'?'📍 '+esc(x.v.n):esc(x.text||'');
 if(x.kind==='sys')return body;
 const who=x.from===v?`${I.dtick('r')}`:(c.kind==='group'&&x.from!=='x'?`${P[x.from]?P[x.from].n:''}: `:'');
 return who+body.replace(/@(\w+)/g,'<b class="pvm">@$1</b>');
}
function chatsScreen(){
 const v=S.viewer;
 const el=layer('home',`${statusBar()}
 <div class="cl"><div class="big">Chats</div>
  <label class="srch"><span>${I.search}</span><input id="q" placeholder="Ask Meta AI or Search" style="flex:1" readonly tabindex="-1"></label>
  <div class="chips">${['All','Unread','Favourites','Groups','Communities'].map((c,i)=>`<button class="chip ${i?'':'on'}" data-f="${c}">${c}<small></small></button>`).join('')}</div>
  <button class="arch" data-act="arch">${I.archive}Archived<span id="archn"></span></button>
  <div id="rows"></div></div>
 <div class="clhead"></div>
 <div class="cltop"><span class="mini">Chats</span><button class="gbtn gl" data-act="dots">${I.dots}</button><span class="sp"></span>
  <div class="pill gl"><button data-act="pay">${RUPF}</button><button data-act="cam">${CAMF}</button></div><button class="gplus" data-act="new">${I.plus}</button></div>
 <button class="metaai" data-act="meta">${META}</button>
 ${tabBar('chats')}`);
 let filter='All',q='';
 const cl=el.querySelector('.cl');
 const big=el.querySelector('.big'),sr=el.querySelector('.srch'),mini=el.querySelector('.cltop .mini'),hd=el.querySelector('.clhead');
 const ramp=(x,a,b)=>Math.max(0,Math.min(1,(x-a)/(b-a)));
 // iOS large-title + search collapse, measured from Skanda's screen recording
 const hdr=()=>{const s=Math.max(0,cl.scrollTop),c=Math.min(s,50),h=43-c*.86;
  big.style.transform=`translateY(${c}px)`;
  sr.style.transform=`translateY(${c}px)`;sr.style.clipPath=`inset(0 0 ${43-h}px 0 round ${Math.min(21.5,h/2)}px)`;
  sr.style.setProperty('--so',1-ramp(c,0,16));sr.style.opacity=1-ramp(c,40,50);
  big.style.opacity=1-ramp(s,118,150);
  hd.style.opacity=ramp(s,92,112);mini.style.opacity=ramp(s,100,120);
  cl.classList.toggle('scrolled',s>92)};
 cl.addEventListener('scroll',hdr,{passive:true});
 sr.addEventListener('click',e=>{e.preventDefault();scopePop()}); // search is outside this concept
 el.querySelectorAll('.chip').forEach(b=>b.onclick=()=>{if(b.dataset.f!=='All'){scopePop();return}el.querySelectorAll('.chip').forEach(x=>x.classList.toggle('on',x===b));filter=b.dataset.f;draw()});
 el.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b)return;const a=b.dataset.act;
  if(a==='arch')scopePop();
  else if(a==='meta')scopePop();
  else if(['dots','pay','cam','new'].includes(a))scopePop()});
 function draw(){
  let cs=visibleChats(v).filter(c=>!c.archived[v]);
  const un=cs.filter(c=>(c.unread[v]||0)>0).length,gr=cs.filter(c=>c.kind==='group').length;
  el.querySelector('[data-f=Unread] small').textContent=un||'';el.querySelector('[data-f=Groups] small').textContent=gr||'';
  el.querySelector('#archn').textContent=Object.values(S.chats).filter(c=>c.archived[v]).length||'';
  if(filter==='Unread')cs=cs.filter(c=>(c.unread[v]||0)>0||c.markU);
  if(filter==='Groups')cs=cs.filter(c=>c.kind==='group');
  if(filter==='Favourites')cs=cs.filter(c=>c.id==='G');
  if(filter==='Communities')cs=[];
  if(q)cs=cs.filter(c=>chatTitle(c,v).toLowerCase().includes(q));
  const key=x=>{const l=lastMsg(x);return l?(l.day==='t'?2e4:l.day==='y'?1e4:typeof l.day==='number'?1e4-(l.day-1)*1500:0)+l.t:0};
  cs.sort((a,b)=>(!!b.pinned[v]-!!a.pinned[v])||key(b)-key(a));
  const rows=el.querySelector('#rows');
  rows.innerHTML=cs.length?cs.map(c=>{const l=lastMsg(c),u=c.unread[v]||0,mn=c.mention&&c.mention[v];
   const tm=l?(l.day==='t'?fmt(l.t):l.day==='y'?'Yesterday':dayLbl(l.day)):'';
   return `<div class="row${locked(c)?' oc':''}" data-c="${c.id}"><div class="rowact l"><button style="background:#187a4a" data-ra="unread">${ACTI.unread}${u||c.markU?'Read':'Unread'}</button><button style="background:#68696c" data-ra="pin">${ACTI.pin}${c.pinned[v]?'Unpin':'Pin'}</button></div>
   <div class="rowact r"><button style="background:#68696c" data-ra="more">${ACTI.more}More</button><button style="background:#187a4a" data-ra="archive">${ACTI.archive}Archive</button></div>
   <div class="rowin">${chatAv(c,v)}<div class="bd"><div class="l1"><span class="nm">${esc(chatTitle(c,v))}</span><span class="tm ${u?'u':''}">${tm}</span></div>
   <div class="l2"><span class="pv">${preview(c,v)}</span><span class="bad">${c.pinned[v]?`<span class="pinic">${I.pin}</span>`:''}${c.muted?`<span class="mut"><i class="mutr"></i></span>`:''}${mn?`<span class="at">@</span>`:''}${u||c.markU?`<span class="ub">${u||''}</span>`:''}</span></div></div></div></div>`}).join('')
   :`<div class="empty"><b>${filter==='Communities'?'No communities':'No chats'}</b>${filter==='Communities'?'Outside the scope of this concept.':'Nothing here yet.'}</div>`;
  rows.querySelectorAll('.row').forEach(rowGestures);
  applyHints();
 }
 function rowGestures(row){
  const inn=row.querySelector('.rowin'),id=row.dataset.c;let sx=0,sy=0,dx=0,drag=false,lock=null,open=0;
  inn.addEventListener('pointerdown',e=>{sx=e.clientX;sy=e.clientY;dx=0;drag=true;lock=null;inn.style.transition='none'});
  inn.addEventListener('pointermove',e=>{if(!drag)return;const mx=e.clientX-sx,my=e.clientY-sy;
   if(lock===null&&(Math.abs(mx)>8||Math.abs(my)>8))lock=Math.abs(mx)>Math.abs(my)?'x':'y';
   if(lock==='x'){dx=Math.max(-160,Math.min(160,mx+open));inn.style.transform=`translateX(${dx}px)`;try{inn.setPointerCapture(e.pointerId)}catch(_){}}});
  const end=()=>{if(!drag)return;drag=false;inn.style.transition='';
   if(lock==='x'){open=dx<-60?-160:dx>60?160:0;inn.style.transform=open?`translateX(${open}px)`:''}};
  inn.addEventListener('pointerup',end);inn.addEventListener('pointercancel',end);
  inn.addEventListener('click',e=>{if(lock==='x'){e.stopPropagation();return}if(open){open=0;inn.style.transform='';return}const cc=S.chats[id];if(locked(cc)){outOfScope(inn);return}inn.classList.add('tapd');push(openChat(id),'chat',{id});setTimeout(()=>inn.classList.remove('tapd'),900)}); // iOS: the row turns grey a beat before the push
  row.querySelectorAll('[data-ra]').forEach(b=>b.onclick=()=>{const c=S.chats[id],a=b.dataset.ra;
   scopePop();setTimeout(()=>{open=0;inn.style.transition='transform .35s var(--spring)';inn.style.transform=''},450)});
 }
 el.refresh=draw;draw();
 return el;
}
function outOfScope(el){scopePop();if(el&&el.animate)el.animate([{transform:'translateX(0)'},{transform:'translateX(-8px)'},{transform:'translateX(7px)'},{transform:'translateX(-4px)'},{transform:'translateX(0)'}],{duration:360,easing:'ease-out'})}
function tabBar(on){
 const t=[['updates','Updates',TABI.updates],['calls','Calls',TABI.calls,2],['comm','Communities',TABI.comm],['chats','Chats',TABI.chats],['you','You','']];
 const tot=visibleChats(S.viewer).reduce((s,c)=>s+((c.unread[S.viewer]||0)&&!c.muted?1:0),0);
 return `<nav class="tabs gl">${t.map(([k,l,ic,b])=>`<button class="tab ${k===on?'on':''}" data-tab="${k}" style="left:${({updates:68.3,calls:138,comm:221.6,chats:302.2,you:369.8}[k]-18-36.15).toFixed(2)}px">${k==='you'?av(S.viewer,24,'youav'):ic}${l}${k==='chats'&&tot?`<span class="tb">${tot}</span>`:b?`<span class="tb">${b}</span>`:''}</button>`).join('')}</nav>`;
}
document.addEventListener('click',e=>{const t=e.target.closest('.tab');if(!t||!SCREEN.contains(t))return;const k=t.dataset.tab;
 if(k==='chats'){if(topLayer().kind!=='home')setRoot(chatsScreen(),'home');return}
 scopePop();return;
 const names={updates:'Updates',calls:'Calls',comm:'Communities',you:'You'};
 const el=layer('home',`${statusBar()}<div class="cl"><div class="big">${names[k]}</div><div class="empty" style="padding-top:60px"><b>Outside the scope of this concept</b>Only Chats and @where are built here. Tap Chats to go back.</div></div>${tabBar(k)}`);
 setRoot(el,'tab');
});

/* ---------- chat screen ---------- */
let CUR=null; // open chat id
function openChat(id,{instant=false}={}){
 const v=S.viewer,c=S.chats[id];CUR=id;
 const firstUnread=c.msgs.length-(c.unread[v]||0);
 c.unread[v]=0;c.markU=false;if(c.mention)c.mention[v]=0;
 const sub=c.kind==='group'?c.members.map(k=>k===v?null:P[k].n).filter(Boolean).sort().concat('You').join(', '):(c.filler?'':'last seen today at '+fmt(nowMin()-3));
 const el=layer('chat',`${statusBar()}<div class="wall"><div class="msgs"></div></div><div class="chd"></div>
 <div class="crow"><button class="gbtn gl" data-act="back">${I.back}</button>
  <button class="who" data-act="info">${chatAv(c,v,40)}<span class="tx"><b>${esc(chatTitle(c,v))}</b><small class="sub">${esc(sub)}</small></span></button>
  <div class="pill gl vpill" data-act="call"><button data-act="call">${I.vid}</button>${I.cdown}</div></div>
 <div class="comp"><div class="rbarw"></div><div class="crow2"><button class="cplus" data-act="plus">${I.plus}</button>
  <div class="field"><textarea rows="1" placeholder=""></textarea><button class="stk" data-act="stk">${COMPI.stk}</button></div>
  <span class="cics"><button class="cic" data-act="pay">${COMPI.rup}</button><button class="cic" data-act="cam">${COMPI.cam}</button></span><button class="mic" data-act="mic">${COMPI.mic}</button></div></div>
 <div class="cback"></div><div class="kb">${kbHTML()}</div>
 <div class="tray"><div class="grab"></div><div class="tgrid">${['Photos','Camera','Location','Contact','Document','Poll','Event','Payment','AI images'].map(n=>`<button class="tile" data-tile="${n}"><span class="ti">${tray[n]}</span>${n}</button>`).join('')}
  ${c.kind==='group'?`<button class="tile" data-tile="where"><span class="ti">${tray.Where}</span>@where<span class="nw">NEW</span></button>`:''}</div>
  <div class="recent">${['food1','cafe2','cricket1','badminton1'].map(n=>`<i style="background-image:url('img/v-${n}.jpg')"></i>`).join('')}</div></div>`);
 el.dataset.chat=id;
 const wall0=el.querySelector('.wall');wall0.style.paddingBottom='100px';const wall=wall0,msgs=el.querySelector('.msgs'),ta=el.querySelector('textarea'),comp=el.querySelector('.comp'),kb=el.querySelector('.kb'),tr=el.querySelector('.tray');
 let replyTo=null,kbOn=false,trayOn=false;
 const render=()=>{
  const atBottom=wall.scrollHeight-wall.scrollTop-wall.clientHeight<80;
  msgs.innerHTML=renderMsgs(c,v,firstUnread);
  msgs.querySelectorAll('.mw').forEach(bindMsg);
  bindCards(msgs);
  if(atBottom||render.first){wall.scrollTop=wall.scrollHeight}render.first=false;
  const s=el.querySelector('.sub');if(c.typing&&c.typing!==v){s.textContent=c.kind==='group'?P[c.typing].n+' is typing…':'typing…';s.classList.add('ty')}else{s.textContent=sub;s.classList.remove('ty')}
  applyHints();
 };render.first=true;
 /* keyboard and tray both lift the composer so its centre sits at y 582 (measured on the real phone) */
 const lift=()=>{const r=el.querySelector('.crow2');return Math.max(0,comp.offsetTop+r.offsetTop+r.offsetHeight-601)}; /* measured on the user's phone: text box bottom at 601 (centre 582), keyboard top 609, tray top ~612; anchored by the bottom so a taller box grows upward */
 const pad=()=>{comp.classList.toggle('up',kbOn||trayOn);el.classList.toggle('kbt',kbOn||trayOn);{const cb=el.querySelector('.cback'),f=el.querySelector('.crow2 .field'),r=el.querySelector('.crow2');if(cb&&f){const top=comp.offsetTop+r.offsetTop+(r.offsetHeight-f.offsetHeight)-((kbOn||trayOn)?lift():0);cb.style.height=(el.offsetHeight-top+11)+'px'}} /* cream reaches up with the text box as it grows, like the real app */wall.style.paddingBottom=(comp.offsetHeight+10+(kbOn||trayOn?lift():0))+'px'};
 const setKb=on=>{if(on&&!kbOn)kb.classList.remove('num');if(on&&trayOn)swapNow();kbOn=on;kb.classList.toggle('on',on);SCREEN.classList.toggle('kbup',on);if(on&&trayOn){trayOn=false;tr.classList.remove('on')}
  comp.style.transform=on||trayOn?`translateY(${-lift()}px)`:'';pad();if(on)wall.scrollTop=wall.scrollHeight;
  el.querySelector('.cplus').innerHTML=trayOn?KBDI:I.plus;if(on)kbCase()};
 const swapNow=()=>{el.classList.add('swap');clearTimeout(el._sw);el._sw=setTimeout(()=>el.classList.remove('swap'),700)}; // like iOS: the open panel drops out fast, then the other rises
 const setTray=on=>{if(on&&(kbOn||document.activeElement===ta))swapNow();trayOn=on;tr.classList.toggle('on',on);if(on&&kbOn){kbOn=false;kb.classList.remove('on')}if(on)ta.blur();
  el.querySelector('.cplus').innerHTML=on?KBDI:I.plus;comp.style.transform=on||kbOn?`translateY(${-lift()}px)`:'';pad();if(on)wall.scrollTo({top:wall.scrollHeight,behavior:'smooth'});applyHints()};
 const kbNext=()=>{const m=ta.value.match(/@(\w*)$/);if(!m)return null;const t=m[1];return 'where'.startsWith(t)&&t.length<5?'where'[t.length]:null};
 const kbMark=()=>{const nx=kbNext();kb.querySelectorAll('.k.kL:not(.fn)').forEach(k=>k.classList.toggle('ok',k.dataset.k===nx))};
 const kbCase=()=>{const v=ta.value;kb.classList.toggle('lc',v.length>0&&!/([.!?]\s*|\n)$/.test(v));kb.classList.toggle('has',v.length>0); // like iOS: return key lights up once there is text
  const w=(v.match(/[A-Za-z']+$/)||[''])[0],sg=kb.querySelector('.sug');let o;
  if(!w)o=v.trim()&&!/([.!?]\s*|\n)$/.test(v)?['I','the','and']:['I','The','I’m'];
  else{const lw=w.toLowerCase(),c=KBW.filter(x=>x.startsWith(lw)&&x!==lw).slice(0,2).map(x=>w[0]===w[0].toUpperCase()?x[0].toUpperCase()+x.slice(1):x);o=['“'+w+'”',...c];for(const f of KBW)if(o.length<3&&!o.includes(f)&&f[0]===lw[0]&&f!==lw)o.push(w[0]===w[0].toUpperCase()?f[0].toUpperCase()+f.slice(1):f);for(const f of ['I','the','and'])if(o.length<3)o.push(f)}
  sg.innerHTML=o.map((t,i)=>`<span data-s="${i&&t?esc(t):''}">${esc(t)}</span>`).join('');kbMark()};
 if(TOUCH)ta.setAttribute('inputmode','none'); // on the phone use this keyboard, not the system one, so it matches WhatsApp row for row
 el.refresh=render;el.setReply=m=>{replyTo=m;drawReply();ta.focus()};
 function drawReply(){const w=el.querySelector('.rbarw');if(!replyTo){w.innerHTML='';pad();return}
  w.innerHTML=`<div class="rbar"><div class="q"><b>${replyTo.from===v?'You':P[replyTo.from]?P[replyTo.from].n:''}</b><span>${esc(msgSnippet(replyTo))}</span></div><button data-act="norep">${I.x}</button></div>`;pad()}
 function sync(){const has=ta.value.length>0;/* like WhatsApp: even blank new lines count, send stays */const btn=el.querySelector('.mic,.send');
  if(has&&btn.classList.contains('mic'))btn.outerHTML=`<button class="send" data-act="send">${I.send}</button>`;
  if(!has&&btn.classList.contains('send'))btn.outerHTML=`<button class="mic" data-act="mic">${COMPI.mic}</button>`;
  el.querySelector('.crow2').classList.toggle('typ',has); // like WhatsApp: ₹ and camera fade, the box stretches to the send button
  const atB=wall.scrollHeight-wall.scrollTop-wall.clientHeight<40,old=ta.style.height;ta.style.transition='none';ta.style.height='';let nh=37;if(ta.value){ta.style.height='37px';nh=Math.min(141,Math.max(37,ta.scrollHeight))}ta.style.height=old||'37px';void ta.offsetHeight;ta.style.transition='';ta.style.height=nh+'px';ta.style.overflowY=nh>=141?'auto':'hidden';pad();if(atB)wall.scrollTop=wall.scrollHeight;clearTimeout(ta._g);ta._g=setTimeout(()=>{pad();if(atB)wall.scrollTo({top:wall.scrollHeight,behavior:'smooth'})},200);mention()} /* box grows a line at a time up to ~6 lines, then scrolls inside */ // empty box always goes back to one line (it could get stuck tall on the phone)
 function mention(){
  const old=el.querySelector('.mpop');old&&old.remove();
  const m=ta.value.slice(0,ta.selectionEnd).match(/(^|\s)@(\w*)$/);if(!m||c.kind!=='group')return;
  const qq=m[2].toLowerCase();
  const items=[];
  if('all'.startsWith(qq))items.push(`<button data-men="all">${chatAv(c,v,36)}<span style="flex:1"><b style="font-weight:600">@all</b><small>Everyone in this group</small></span></button>`);
  if('where'.startsWith(qq))items.push(`<button data-men="where" class="mwh"><span class="ico">${I.where}</span><span style="flex:1"><b style="font-weight:600">@where</b><small>Find a fair place to meet</small></span><span class="nb">NEW</span></button>`);
  c.members.filter(k=>k!==v&&P[k].n.toLowerCase().startsWith(qq)).forEach(k=>items.push(`<button data-men="${k}">${av(k,36)}<span style="flex:1">${P[k].n}</span></button>`)); // saved contacts: name only, no ~username
  if(!items.length)return;
  const pop=h(`<div class="mpop">${items.join('')}</div>`);comp.appendChild(pop);applyHints();
  pop.addEventListener('pointerdown',e=>e.preventDefault());
  pop.querySelectorAll('[data-men]').forEach(b=>b.onclick=()=>{if(b.dataset.men!=='where'){scopePop();return} // only @where is part of this concept
   const k=b.dataset.men,pos=ta.selectionEnd,before=ta.value.slice(0,pos).replace(/@\w*$/,''),after=ta.value.slice(pos);
   if(k==='where'){ta.value=(before+after).replace(/\s+$/,'');sync();setKb(false);ta.blur();openWhereCreate(id);return}
   ta.value=before+'@'+(k==='all'?'all':P[k].n)+' '+after;sync();ta.focus()});
 }
 function send(){const t=ta.value.trim();if(!t)return;
  const mn=c.members.find(k=>k!==v&&t.includes('@'+P[k].n));
  addMsg(id,{from:v,text:t,reply:replyTo&&replyTo.id,mention:mn});ta.value='';replyTo=null;drawReply();sync();
  maybeReact(id);
 }
 ta.addEventListener('input',()=>{sync();kbCase()});ta.addEventListener('focus',()=>{if(!trayOn)setKb(true)});ta.addEventListener('click',()=>setKb(true));
 ta.addEventListener('keydown',e=>{const pop=el.querySelector('.mpop');
  if(pop){const bs=[...pop.querySelectorAll('[data-men]')],i=bs.findIndex(b=>b.classList.contains('kf')); // arrow keys walk the @ list with a grey row, like WhatsApp on Mac
   if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();const n=e.key==='ArrowDown'?(i<0?0:Math.min(bs.length-1,i+1)):(i<=0?0:i-1);bs.forEach(b=>b.classList.remove('kf'));bs[n].classList.add('kf');bs[n].scrollIntoView({block:'nearest'});return}
   if(e.key==='Enter'){const w=i>=0?bs[i]:bs.find(b=>b.dataset.men==='where');if(w){e.preventDefault();w.click();return}} /* laptop Enter picks the highlighted row, else @where */
   if(e.key==='Escape'){e.preventDefault();pop.remove();return}}
  if(e.key==='Enter'){e.preventDefault();scopePop();return}
  if(e.key.length===1&&e.key!=='@'&&e.key!==kbNext()&&!e.metaKey&&!e.ctrlKey){e.preventDefault();scopePop()}});
 ta.addEventListener('paste',e=>{e.preventDefault();scopePop()});
 kb.addEventListener('pointerdown',e=>{e.preventDefault();const sp=e.target.closest('.sug [data-s]');if(sp){scopePop();return}if(false){ta.value=ta.value.replace(/[A-Za-z']+$/,'')+sp.dataset.s.replace('I’m',"I'm")+' ';sync();kbCase();return}const k=e.target.closest('.k');if(!k)return;const ch=k.dataset.k;if(ch==='123'||ch==='ABC'){kb.classList.toggle('num',ch==='123');return}const nx=kbNext();if(ch!=='@'&&ch!=='⌫'&&ch!==nx){scopePop();return} /* only @where can be typed: @, then w-h-e-r-e in order; no real messages in this concept */if(ch==='@'){ta.value+='@';kb.classList.remove('num');sync();kbCase();kbMark();return}if(ch===nx){ta.value+=ch;sync();kbCase();kbMark();return}
  if(ch==='⌫'){ta.value=ta.value.slice(0,-1);sync();kbCase();kbMark();return}else if(ch==='⏎')ta.value+='\n';else if(ch==='space')ta.value+=' ';else if(ch==='123'||ch==='⇧'||ch==='🌐'||ch==='emoji'||ch==='dict')return;else ta.value+=kb.classList.contains('lc')?ch:ch.toUpperCase();sync();kbCase()});
 wall.addEventListener('pointerdown',e=>{if(!e.target.closest('.m')){setKb(false);ta.blur();setTray(false)}});
 el.addEventListener('click',e=>{const b=e.target.closest('[data-act],[data-tile]');if(!b)return;
  if(b.dataset.tile){const n=b.dataset.tile;
   if(!['where','Event','Location'].includes(n)){scopePop();return} // out of concept: tray stays open
   setTray(false);
   if(n==='where')openWhereCreate(id);else if(n==='Event')openEventCreate(id);else openSendLocation(id);return}
  const a=b.dataset.act;
  if(a==='back'){setKb(false);pop();CUR=null}
  else if(a==='plus'){if(trayOn){setTray(false);setKb(true);ta.focus()}else setTray(true)}
  else if(a==='send')scopePop(); /* no real messages in this concept */
  else if(a==='norep'){replyTo=null;drawReply()}
  else if(a==='info')scopePop(); // group info is outside the concept
  else if(a==='mic'||a==='oos')scopePop();
  else if(['call','pay','cam','stk'].includes(a))scopePop()});
 // drag tray down
 let ty0=null;tr.addEventListener('pointerdown',e=>{if(e.target.closest('.tile'))return;ty0=e.clientY});
 tr.addEventListener('pointerup',e=>{if(ty0!==null&&e.clientY-ty0>40)setTray(false);ty0=null});
 render();requestAnimationFrame(()=>{pad();wall.scrollTop=wall.scrollHeight;requestAnimationFrame(()=>{wall.scrollTop=wall.scrollHeight})});
 return el;
}
const KBW='i,the,and,to,a,of,in,is,it,you,that,he,was,for,on,are,with,as,his,they,be,at,one,have,this,from,or,had,by,hot,but,some,what,there,we,can,out,other,were,all,your,when,up,use,how,said,an,each,she,which,do,their,time,if,will,way,about,many,then,them,would,write,like,so,these,her,long,make,thing,see,him,two,has,look,more,day,could,go,come,did,my,no,most,who,over,know,than,call,first,people,may,down,side,been,now,find,any,new,work,part,take,get,place,made,live,where,after,back,little,only,round,man,year,came,show,every,good,me,give,our,under,name,very,through,just,form,much,great,think,say,help,low,line,before,turn,cause,same,mean,move,right,boy,old,too,does,tell,set,three,want,well,also,play,small,end,put,home,read,hand,large,add,even,here,must,big,high,such,follow,act,why,ask,men,change,went,light,kind,off,need,house,try,us,again,point,mother,world,near,build,self,earth,father,head,stand,own,page,should,country,found,answer,school,grow,study,still,learn,plant,food,sun,four,thought,let,keep,eye,never,last,door,between,city,tree,cross,since,hard,start,might,story,saw,far,sea,draw,left,late,run,while,press,close,night,real,life,few,stop,open,seem,together,next,white,children,begin,got,walk,ok,okay,hey,hi,hello,huh,hurry,haha,hmm,yeah,yes,yep,nope,sure,thanks,thank,sorry,please,pls,tomorrow,today,tonight,later,soon,meet,meeting,match,football,cricket,coffee,dinner,lunch,movie,where,when,what,why,who,wait,coming,going,reached,reaching,leaving,let\'s,cool,nice,great,done,fine,maybe,guys,bro,how\'s,i\'ll,i\'m,can\'t,don\'t,won\'t,didn\'t,isn\'t,quick,quite,question,xbox,xl,zero,zone,zoom,join,joke,kick,kinda,very,venue,video,yesterday,young,yet'.split(',');
function kbHTML(){
 /* iOS 26 keyboard, positions in pt measured from the user's iPhone 17 Pro Max screenshot */
 const r=['qwertyuiop','asdfghjkl','zxcvbnm'],x0=[6.7,28,71.3],y=[52.3,108,164,220];
 const key=(k,x,yy,w,cls='',lbl)=>`<span class="k ${cls}" data-k="${k}" style="left:${x}px;top:${yy}px;width:${w}px">${lbl!==undefined?lbl:`<b>${k}</b>`}</span>`;
 let o=`<div class="sug"><span>I</span><span>The</span><span>I’m</span></div>`;
 r.forEach((row,i)=>[...row].forEach((k,j)=>o+=key(k,(x0[i]+j*43.33).toFixed(2),y[i],37,'kL')));
 o+=key('⇧',6.7,y[2],50,'fn kL','<svg class="shf" viewBox="0 0 24 24" width="24" height="24"><path d="M12 3.5 2.8 13H8v7.5h8V13h5.2z" fill="#000" stroke="#000" stroke-width="1.5" stroke-linejoin="round"/></svg>');
 o+=key('⌫',383.3,y[2],50.4,'fn ok','<svg viewBox="0 0 28 22" width="23" height="18"><path d="M9.2 2.5H24a2.5 2.5 0 0 1 2.5 2.5v12a2.5 2.5 0 0 1-2.5 2.5H9.2L2 11z" fill="none" stroke="#000" stroke-width="2.1" stroke-linejoin="round"/><path d="m12.8 7.2 6.6 7.6m0-7.6-6.6 7.6" stroke="#000" stroke-width="2.1" stroke-linecap="round"/></svg>');
 o+=key('123',6.7,y[3],48,'fn kL ok','<span style="font-size:18px">123</span>');
 o+=key('emoji',60.7,y[3],48,'fn','<svg viewBox="0 0 24 24" width="22" height="22"><circle cx="12" cy="12" r="10.2" fill="none" stroke="#000" stroke-width="1.55"/><ellipse cx="8.9" cy="9.3" rx="1.15" ry="1.55"/><ellipse cx="15.1" cy="9.3" rx="1.15" ry="1.55"/><path d="M6.3 12.7h11.4a5.7 5.7 0 0 1-11.4 0z"/><path d="M7.2 13.5h9.6" stroke="#fff" stroke-width="1.1"/></svg>');
 o+=key('space',114.7,y[3],210.6,'','<i class="kA">A</i>');
 o+=key('⏎',331.3,y[3],102.4,'fn','<svg viewBox="0 0 24 24" width="25" height="25"><path d="M20 5v7.5H5.5m0 0 4.2-4.2M5.5 12.5l4.2 4.2" fill="none" stroke="#a4a6ab" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>');
 /* iOS 123 page: only @ (and ABC, delete) work — this concept only types @where */
 const N1='1234567890',N2=['-','/',':',';','(',')','₹','&','@','“'],N3=['.',',','?','!','’'];
 [...N1].forEach((k,j)=>o+=key(k,(6.7+j*43.33).toFixed(2),y[0],37,'kN'));
 N2.forEach((k,j)=>o+=key(k,(6.7+j*43.33).toFixed(2),y[1],37,'kN'+(k==='@'?' ok':'')));
 o+=key('#+=',6.7,y[2],50,'fn kN','<span style="font-size:17px">#+=</span>');
 N3.forEach((k,j)=>o+=key(k,(66.4+j*62.95).toFixed(2),y[2],56.4,'kN'));
 o+=key('ABC',6.7,y[3],48,'fn kN ok','<span style="font-size:17px">ABC</span>');
 o+=`<span class="kic" style="left:28.5px;top:292.3px;width:27px;height:27px"><svg viewBox="0 0 24 24" width="27" height="27" fill="none" stroke="#000" stroke-width="1.25"><circle cx="12" cy="12" r="10.6"/><ellipse cx="12" cy="12" rx="4.9" ry="10.6"/><path d="M12 1.4v21.2M1.4 12h21.2M3.4 6.6h17.2M3.4 17.4h17.2"/></svg></span>`;
 o+=`<span class="kic" style="left:384.5px;top:291px;width:21px;height:29px"><svg viewBox="0 0 21 29" width="21" height="29" fill="none" stroke="#000" stroke-width="1.55" stroke-linecap="round"><rect x="6" y="1" width="9" height="17" rx="4.5"/><path d="M2 13.6a8.5 8.5 0 0 0 17 0M10.5 22.2v5.2M6.3 27.4h8.4"/></svg></span>`;
 return o;
}
const msgSnippet=x=>x.del?'This message was deleted':x.kind==='where'||x.kind==='whereold'?'@where: '+(x.W?x.W.title:S.W?S.W.title:''):x.kind==='poll'?'📊 '+x.poll.q:x.kind==='event'?'🗓️ '+x.ev.name:x.kind==='place'?'📍 '+x.v.n:x.text;

function renderMsgs(c,v,firstUnread){
 const E2E=`<div class="e2e"><svg viewBox="0 0 12 14" width="10" height="12"><path d="M3 6V4a3 3 0 0 1 6 0v2h.6c.8 0 1.4.6 1.4 1.4v4.2c0 .8-.6 1.4-1.4 1.4H2.4C1.6 13 1 12.4 1 11.6V7.4C1 6.6 1.6 6 2.4 6zm1.4 0h3.2V4a1.6 1.6 0 0 0-3.2 0z" fill="currentColor"/></svg> Messages and calls are end-to-end encrypted. Only people in this chat can read, listen to, or share them. <b>Learn more</b></div>`;
 /* group start, like the real app: creation date, encryption note, date you were added, intro card */
 let out=c.kind==='group'&&!c.filler?`<div class="day">Sat, 5 Dec</div>${E2E}<div class="day">Sun, 6 Dec</div>
  <div class="gintro">${grpAv(64)}<b>${v==='R'?'You added Skanda and 8 others':'Karthik added you'}</b><span>Group created 05/12/26 by ${v==='R'?'you':'Karthik'}</span>
  <button class="gdesc" data-act="oos"><svg viewBox="0 0 16 16" width="15" height="15"><path d="M2 14l1-3.6L11.2 2.2a1.2 1.2 0 0 1 1.7 0l.9.9a1.2 1.2 0 0 1 0 1.7L5.6 13z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>Add description</button>
  <button class="gpill" data-act="oos"><svg viewBox="0 0 16 16" width="16" height="16"><path d="M8 1.5v13M1.5 8h13" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>Add members</button>
  <button class="gpill" data-act="oos"><svg viewBox="0 0 18 18" width="17" height="17"><path d="M9.6 1.8h5.1c.8 0 1.5.7 1.5 1.5v5.1c0 .4-.2.8-.4 1.1l-6.9 6.9a1.5 1.5 0 0 1-2.1 0L1.6 11.2a1.5 1.5 0 0 1 0-2.1l6.9-6.9c.3-.3.7-.4 1.1-.4z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><circle cx="12.6" cy="5.4" r="1.2" fill="currentColor"/></svg>Add your member tag</button></div>`:E2E,lastDay=null,prev=null;
 c.msgs.forEach((x,i)=>{
  if(x.hidden&&x.hidden[v])return;
  if(x.day!==lastDay&&x.day!=='o'){out+=`<div class="day">${x.day==='y'?'Yesterday':'Today'}</div>`;lastDay=x.day;prev=null}
  if(i===firstUnread&&firstUnread<c.msgs.length&&firstUnread>0)out+=`<div class="unr">${c.msgs.length-firstUnread} unread message${c.msgs.length-firstUnread>1?'s':''}</div>`;
  if(x.kind==='sys'){out+=`<div class="sysl">${x.html||esc(x.text)}</div>`;prev=null;return}
  const o=x.from===v,next=c.msgs[i+1],runStart=!prev||prev.from!==x.from,runEnd=!next||next.from!==x.from||next.kind==='sys'||next.day!==x.day;
  prev=x;
  const grp=c.kind==='group'&&!o;
  const reacts=Object.values(x.reacts||{});
  const rx=reacts.length?`<span class="reacts" data-rx="${x.id}">${[...new Set(reacts)].slice(0,3).join('')}${reacts.length>1?`<small>${reacts.length}</small>`:''}</span>`:'';
  const tm=`<span class="mt">${x.star?`<span class="st">${I.star}</span>`:''}${fmt(x.t)}${o?I.dtick(x.status==='read'?'r':'d'):''}</span>`;
  let inner;
  if(x.del)inner=`<span class="del">🚫 ${o?'You deleted this message':'This message was deleted'}</span>${tm}`;
  else if(x.kind==='where')inner=whereCardHTML(x,v)+tm;
  else if(x.kind==='whereold'){const cur=S.W;S.W=x.W;inner=whereCardHTML(x,v)+tm;S.W=cur}
  else if(x.kind==='whereinv')inner=whereInviteHTML(x,v)+tm;
  else if(x.kind==='poll')inner=pollHTML(x,v)+tm;
  else if(x.kind==='event')inner=eventHTML(x,v)+tm;
  else if(x.kind==='place')inner=placeMsgHTML(x,v)+tm;
  else{
   const rq=x.reply?c.msgs.find(m=>m.id===x.reply):null;
   let t=esc(x.text);c.members.concat(['K','R','A','D','P','T','N','O']).forEach(k=>{t=t.split('@'+P[k].n).join(`<span class="mn"><i>@</i>${P[k].n}</span>`)});t=t.replace(/@all\b/g,'<span class="mn"><i>@</i>all</span>');
   inner=`${rq?`<span class="rq" data-goto="${rq.id}" style="--qc:${rq.from===v?'#9c7a43':P[rq.from]?P[rq.from].c:'#333'}"><b>${rq.from===v?'You':P[rq.from]?P[rq.from].n:''}</b><span>${esc(msgSnippet(rq))}</span></span>`:''}<span class="tx">${t}</span>${tm.replace('class="mt"','class="mt ms" aria-hidden="true"')}${tm.replace('class="mt"','class="mt ma"')}`;
  }
  const card=['where','whereinv','poll','event','place'].includes(x.kind)&&!x.del;
  out+=`<div class="mw ${o?'o':''} ${runStart?'first':''} ${runEnd&&x.kind!=='sys'&&!(['where','whereinv','poll','event','place','whereold'].includes(x.kind))?'end':''} ${reacts.length?'hasr':''}" data-id="${x.id}">${grp?`<span class="gav">${runEnd?av(x.from,30):''}</span>`:''}
  <div class="m ${card?'card':''} ${x.fresh?'new':''}">${grp&&runStart&&!card?`<div class="n" style="color:${P[x.from].c}">${P[x.from].n}</div>`:grp&&card&&runStart?`<div class="n" style="color:${P[x.from].c};padding:2px 4px 0">${P[x.from].n}</div>`:''}${inner}</div>${rx}<span class="rply">${I.reply}</span></div>`;
  x.fresh=false;
 });
 return out;
}
function bindMsg(mw){
 const id=mw.dataset.id,c=S.chats[CUR],x=c.msgs.find(m=>m.id===id),bub=mw.querySelector('.m'),rp=mw.querySelector('.rply');
 onLongPress(bub,()=>openFocus(mw,x));
 let sx=0,sy=0,dx=0,drag=false,lock=null;
 bub.addEventListener('pointerdown',e=>{if(e.target.closest('button,.po,[data-goto]'))return;sx=e.clientX;sy=e.clientY;drag=true;lock=null;dx=0;bub.style.transition='none'});
 bub.addEventListener('pointermove',e=>{if(!drag)return;const mx=e.clientX-sx,my=e.clientY-sy;if(lock===null&&(Math.abs(mx)>8||Math.abs(my)>8))lock=Math.abs(mx)>Math.abs(my)&&mx>0?'x':'y';
  if(lock==='x'){dx=Math.min(90,Math.max(0,mx));bub.style.transform=`translateX(${dx}px)`;rp.style.opacity=Math.min(1,dx/60);rp.style.transform=`scale(${.5+Math.min(.5,dx/120)})`;rp.style.left=(dx-36+(mw.querySelector('.gav')?36:0))+'px'}});
 const end=()=>{if(!drag)return;drag=false;bub.style.transition='';bub.style.transform='';rp.style.opacity=0;if(lock==='x'&&dx>60&&!x.del){topLayer().el.setReply&&topLayer().el.setReply(x)}};
 bub.addEventListener('pointerup',end);bub.addEventListener('pointercancel',end);
 const g=mw.querySelector('[data-goto]');if(g)g.onclick=()=>{const t=$(`.mw[data-id="${g.dataset.goto}"]`,topLayer().el);if(t){scrollToEl(t);t.querySelector('.m').animate([{filter:'brightness(.85)'},{filter:'none'}],{duration:900})}};
 const rx=mw.querySelector('[data-rx]');if(rx)rx.onclick=e=>{e.stopPropagation();scopePop()};
}
function reactionsSheet(x){
 const v=S.viewer;const rs=Object.entries(x.reacts||{});
 const sh=openSheet(`<div class="shd"><span class="ttl">${rs.length} reaction${rs.length>1?'s':''}</span><button class="xb" data-close>${I.x}</button></div>
 <div class="sbody"><div class="grp">${rs.map(([k,e])=>`<div class="it ia"${k===v?' data-k="me"':''}>${av(k,36)}<span style="flex:1">${k===v?'You<small>Tap to remove</small>':P[k].n}</span><span style="font-size:24px">${e}</span></div>`).join('')}</div></div>`);
 sh.querySelectorAll('.it').forEach((it,i)=>{if(rs[i][0]===v)it.onclick=()=>{delete x.reacts[v];sh._close();refreshAll()}});
}

/* long-press focus */
function openFocus(mw,x){
 if(x.del)return;
 if(SCREEN.querySelector('.focus'))return; // never stack two menus
 if(!mw.isConnected){mw=topLayer().el.querySelector(`.mw[data-id="${x.id}"]`);if(!mw)return} // the chat re-rendered mid-press: use the live bubble
 if(!mw.querySelector('.m').getBoundingClientRect().height)return;
 const v=S.viewer,o=x.from===v,bub=mw.querySelector('.m');
 const k=SCREEN.getBoundingClientRect().width/SCREEN.offsetWidth,sr=SCREEN.getBoundingClientRect(),r=bub.getBoundingClientRect();
 let top=(r.top-sr.top)/k,left=(r.left-sr.left)/k;const w=r.width/k,hgt=r.height/k;
 const items=o?[['Reply',I.reply],['Forward',I.fwd],['Copy',I.copy],['Info',I.info],[x.star?'Unstar':'Star',I.starO],['Pin',I.pin],['Delete',I.trash,'red']]
  :[['Reply',I.reply],['Reply privately',I.replyp],['Forward',I.fwd],['Copy',I.copy],['Ask Meta AI',I.sparkle],[x.star?'Unstar':'Star',I.starO],['Delete',I.trash,'red']];
 const menuH=items.length*47+6,H=SCREEN.offsetHeight;
 let shift=0;const need=top+hgt+10+menuH+40;if(need>H)shift=H-need;if(top+shift<130)shift=130-top;
 const f=h(`<div class="focus on"><div class="bk"></div></div>`);
 const cl=bub.cloneNode(true);cl.classList.add('clone');cl.classList.remove('new');Object.assign(cl.style,{left:left+'px',top:top+'px',width:w+'px',margin:0,maxWidth:'none',transform:'none'});
 f.appendChild(cl);
 const bar=h(`<div class="rbarx">${['👍','❤️','😂','😮','😢','🙏'].map(e=>`<button class="${x.reacts&&x.reacts[v]===e?'sel':''}">${e}</button>`).join('')}<button class="more">+</button></div>`);
 const bl=o?Math.max(10,left+w-330):Math.max(10,Math.min(left,440-340));
 Object.assign(bar.style,{left:bl+'px',top:(top+shift-62)+'px'});
 const menu=h(`<div class="mmenu">${items.map(([l,ic,cl2])=>`<button class="${cl2||''}" data-mi="${l}">${ic}${l}</button>`).join('')}</div>`);
 Object.assign(menu.style,{top:(top+shift+hgt+10)+'px'},o?{right:'14px'}:{left:Math.max(14,left)+'px'});
 f.appendChild(bar);f.appendChild(menu);SCREEN.appendChild(f);
 cl.style.transform='scale(.95)';requestAnimationFrame(()=>requestAnimationFrame(()=>{cl.style.transition='transform .45s cubic-bezier(.34,1.4,.5,1)';cl.style.transform=`translateY(${shift}px) scale(1.02)`}));
 const close=()=>{f.querySelector('.bk').style.opacity=0;cl.style.transform='none';bar.remove();menu.remove();setTimeout(()=>f.remove(),220)};
 f.querySelector('.bk').onclick=close;f.addEventListener('click',e=>{if(e.target===f||e.target.classList.contains('clone')||e.target.closest('.clone'))close()});
 bar.querySelectorAll('button').forEach(b=>b.onclick=()=>{if(b.classList.contains('more')){scopePop();return}
  x.reacts=x.reacts||{};if(x.reacts[v]===b.textContent)delete x.reacts[v];else x.reacts[v]=b.textContent;close();refreshAll()});
 menu.querySelectorAll('[data-mi]').forEach(b=>b.onclick=()=>{const a=b.dataset.mi;close();
  if(a==='Reply')topLayer().el.setReply&&topLayer().el.setReply(x);
  else if(a==='Copy'){try{navigator.clipboard.writeText(msgSnippet(x)).catch(()=>{})}catch(_){}toast('Copied')}
  else if(a==='Star'||a==='Unstar'){x.star=!x.star;refreshAll()}
  else if(a==='Delete'){alertBox('Delete message?','',[['Delete for me','',()=>{(x.hidden=x.hidden||{})[v]=true;refreshAll()}],...(o?[['Delete for everyone','r',()=>{x.del=true;refreshAll()}]]:[]),['Cancel','p']])}
  else if(a==='Info')toast('Read by everyone');
  else if(a==='Reply privately'){const id=dmId(v,x.from);if(S.chats[id]&&!S.chats[id].oos){pop();setTimeout(()=>push(openChat(id),'chat',{id}),300)}else scopePop()}
  else scopePop()});
}

/* ---------- message bus ---------- */
function addMsg(chatId,m){
 const c=S.chats[chatId];const x=Object.assign({id:nid(),day:'t',t:nowMin(),kind:'text',reacts:{},status:'dlv',fresh:true},m);
 c.msgs.push(x);if(c.typing===x.from)c.typing=null;
 // unread + banners for everyone not looking at this chat
 c.members.forEach(k=>{if(k===x.from)return;const looking=k===S.viewer&&CUR===chatId&&topLayer().kind==='chat';
  if(!looking){c.unread[k]=(c.unread[k]||0)+1;if(x.mention===k)(c.mention[k]=1)}});
 if(x.from===S.viewer)later(()=>{x.status='read';refreshAll()},1400);
 if(c.members.includes(S.viewer)&&x.from!==S.viewer&&!(CUR===chatId&&topLayer().kind==='chat')&&x.kind!=='sys'&&!m.quiet){
  banner({av:c.kind==='group'?chatAv(c,S.viewer,44):av(x.from,44),title:c.kind==='group'?P[x.from]?P[x.from].n:'':P[x.from].n,sub:c.kind==='group'?chatTitle(c,S.viewer):'',text:msgSnippet(x),
   onTap:()=>{gotoChat(chatId)}});
 }
 refreshAll();return x;
}
function sysMsg(chatId,text,html){const c=S.chats[chatId];const x={id:nid(),kind:'sys',text,html,day:'t',t:nowMin()};c.msgs.push(x);refreshAll();return x}
function typing(chatId,who,ms){const c=S.chats[chatId];c.typing=who;refreshAll();later(()=>{if(c.typing===who){c.typing=null;refreshAll()}},ms)}
function refreshAll(){S.stack.forEach(s=>s.el.refresh&&s.el.refresh());$$('.sheet.on').forEach(s=>s.refresh&&s.refresh())}
const locked=c=>c.filler||c.oos||(c.oosFor&&c.oosFor.includes(S.viewer));
function gotoChat(id){
 if(locked(S.chats[id])){scopePop();return}
 while(S.stack.length>1){const c=S.stack.pop();c.el.remove();c.shade&&c.shade.remove()}
 $$('.sheet').forEach(s=>s._close&&s._close());
 const t=topLayer();t.el.style.transform='';t.refresh&&t.refresh();
 if(t.kind!=='home')setRoot(chatsScreen(),'home');
 push(openChat(id),'chat',{id});
}
function maybeReact(chatId){
 const c=S.chats[chatId];if(c.kind!=='group')return;const x=c.msgs[c.msgs.length-1];
 const who=c.members.filter(k=>k!==S.viewer)[Math.floor(Math.random()*6)];
 later(()=>{x.reacts[who]=['👍','😂','🔥','👍'][Math.floor(Math.random()*4)];refreshAll()},2200+Math.random()*2000);
}

/* ---------- group info (shallow) ---------- */
function openGroupInfo(id){
 const c=S.chats[id],v=S.viewer;
 const el=layer('page',`${statusBar()}<div class="pbody" style="padding-top:110px;text-align:center">${chatAv(c,v,96).replace('av96','av56" style="width:96px;height:96px;margin:0 auto;font-size:40px')}
  <div class="ptitle" style="margin-top:12px">${esc(chatTitle(c,v))}</div><div class="pk" style="justify-content:center">${c.kind==='group'?'Group · '+c.members.length+' members':''}</div>
  ${c.kind==='group'?`<div class="lbl" style="text-align:left">${c.members.length} members</div><div class="grp" style="text-align:left">${c.members.map(k=>`<div class="it ia">${av(k,40)}<span>${k===v?'You':P[k].n}${k==='R'?'<small>Group admin</small>':''}</span></div>`).join('')}</div>`:''}</div>
  <div class="phd"><button class="gbtn gl" data-act="back">${I.back}</button></div>`);
 el.querySelector('[data-act=back]').onclick=pop;push(el,'page');
}

/* ---------- native poll ---------- */
// poll motion measured from Skanda's phone at 60 fps: tick snaps on/off instantly; bar grows ~300 ms with a slight overshoot (shrinks ~250 ms);
// voter photo pops in from a dot (~200 ms, tiny overshoot) and shrinks away on unvote. Bars are relative to how many people voted.
const POLLPREV={};
function pollRows(key,p,v,attr){
 const tot=new Set(p.opts.flatMap(o=>o.votes)).size,max=Math.max(1,tot);
 const prev=POLLPREV[key]||null;POLLPREV[key]=p.opts.map(o=>({w:o.votes.length/max*100,votes:[...o.votes]}));
 return p.opts.map((o,i)=>`<button class="po" ${attr(i)}><div class="l"><span class="rr ${o.votes.includes(v)?'on':''}"></span><span class="nm">${esc(o.t)}${o.sub?`<small>${esc(o.sub)}</small>`:''}</span>
  <span class="c">${(()=>{const pv=prev&&prev[i]?prev[i].votes:o.votes,gone=pv.filter(k=>!o.votes.includes(k)),ks=[...o.votes.slice(0,3),...gone].slice(0,3);
   return ks.length?`<span class="stack">${ks.map(k=>`<span class="pav${!o.votes.includes(k)?' gone':!pv.includes(k)?' new':''}">${av(k,20)}</span>`).join('')}</span>`:''})()}${o.votes.length}</span></div><div class="bb"><i style="width:${o.votes.length/max*100}%" data-from="${prev&&prev[i]?prev[i].w:o.votes.length/max*100}"></i></div></button>`).join('');
}
function pollHTML(x,v){
 const p=x.poll;
 return `<div class="poll">${p.fromWhere?`<div style="padding:2px 4px 6px"><span class="fromw">${I.where}from @where</span></div>`:''}<div class="q">${esc(p.q)}</div>
 <div class="hint2">${I.sel1}${p.multi?'Select one or more':'Select one'}</div>
 ${pollRows(x.id,p,v,i=>`data-po="${x.id}:${i}"`)}
 <button class="vv" data-vv="${x.id}">View votes${tot?'':''}</button></div>`;
}
function eventHTML(x,v){
 const e=x.ev,going=Object.entries(e.rsvp).filter(([,s])=>s==='going').map(([k])=>k);
 return `<div class="ev"><div class="cv" style="background-image:${e.cover}"></div><div class="bd"><span class="ci">${I.cal}</span><div><b>${esc(e.name)}</b><div class="dt">${esc(e.whenLabel)}</div>
 ${e.loc?`<div class="loc">${I.locarrow}${esc(e.loc)}</div>`:''}<div class="dt" style="margin-top:6px;display:flex;gap:6px;align-items:center"><span class="stack">${going.slice(0,4).map(k=>av(k,20)).join('')}</span>${going.length} going</div></div></div>
 <button class="ev bt" data-evx="${x.id}" style="width:calc(100% + 16px);margin:6px -8px 0;border-top:.5px solid rgba(0,0,0,.1)">${e.rsvp[v]==='going'?'✓ Going · View event':'View event'}</button></div>`;
}
function animPolls(root){
 root.querySelectorAll('.wc .bar i.sm[data-from]').forEach(i=>{const f=+i.dataset.from,t=parseFloat(i.style.width);i.removeAttribute('data-from');if(Math.abs(f-t)<.5)return;
  i.animate([{width:f+'%'},{width:t+'%'}],{duration:650,easing:'cubic-bezier(.33,0,.15,1)'})});
 root.querySelectorAll('.wc .pav.new').forEach(a=>{a.classList.remove('new');a.animate([{transform:'scale(.3)',opacity:0},{transform:'scale(1)',opacity:1}],{duration:420,delay:120,easing:'cubic-bezier(.25,.8,.3,1)',fill:'backwards'})});
 root.querySelectorAll('.po .bb i[data-from]').forEach(i=>{const f=+i.dataset.from,t=parseFloat(i.style.width);i.removeAttribute('data-from');if(Math.abs(f-t)<.5)return;
  const up=t>f;i.animate(up?[{width:f+'%'},{width:Math.min(t*1.025,t+2.5)+'%',offset:.62},{width:t+'%'}]:[{width:f+'%'},{width:t+'%'}],{duration:up?320:250,easing:up?'cubic-bezier(.2,.75,.3,1)':'cubic-bezier(.4,0,.2,1)'})});
 root.querySelectorAll('.po .pav.new').forEach(a=>{a.classList.remove('new');a.animate([{transform:'scale(.15)'},{transform:'scale(1.1)',offset:.7},{transform:'scale(1)'}],{duration:210,delay:16,easing:'ease-out',fill:'backwards'})});
 root.querySelectorAll('.po .pav.gone').forEach(a=>{a.animate([{transform:'scale(1)'},{transform:'scale(.15)',opacity:.6}],{duration:170,easing:'ease-in',fill:'forwards'}).onfinish=()=>a.remove()});
}
function bindCards(root){
 animPolls(root);
 root.querySelectorAll('[data-po]').forEach(b=>b.onclick=()=>{const [id,i]=b.dataset.po.split(':');const x=S.chats[CUR].msgs.find(m=>m.id===id);votePoll(x,+i,S.viewer);refreshAll()});
 root.querySelectorAll('[data-vv]').forEach(b=>b.onclick=()=>pollVotes(S.chats[CUR].msgs.find(m=>m.id===b.dataset.vv)));
 root.querySelectorAll('[data-evx]').forEach(b=>b.onclick=()=>eventDetails(S.chats[CUR].msgs.find(m=>m.id===b.dataset.evx)));
 window.bindWhereCards&&bindWhereCards(root);
}
function votePoll(x,i,k){const p=x.poll;if(!p.multi)p.opts.forEach((o,j)=>{if(j!==i)o.votes=o.votes.filter(z=>z!==k)});
 const o=p.opts[i];o.votes=o.votes.includes(k)?o.votes.filter(z=>z!==k):[...o.votes,k];window.onPollVote&&onPollVote(x)}
function pollVotes(x){
 const v=S.viewer,p=x.poll;
 const sh=openSheet(`<div class="shd"><span class="ttl">Poll votes</span><button class="xb" data-close>${I.x}</button></div><div class="sbody"><div class="ptitle" style="font-size:22px;margin:6px 4px 14px">${esc(p.q)}</div>
 ${p.opts.map(o=>`<div class="grp" style="margin-bottom:12px"><div class="ghd" style="font-size:17px">${esc(o.t)}<span>${o.votes.length} vote${o.votes.length===1?'':'s'}${o.votes.length&&o.votes.length===Math.max(...p.opts.map(z=>z.votes.length))?' ★':''}</span></div>
 ${o.votes.map(k=>`<div class="it ia">${av(k,36)}<span>${k===v?'You':P[k].n}</span></div>`).join('')}${o.by?`<div class="it" style="font-size:13px;color:#8a8a8e">Added by ${o.by===v?'you':P[o.by].n}</div>`:''}</div>`).join('')}</div>`);
}
function openPollCreate(chatId,pre){
 const sh=openSheet(`<div class="shd"><button class="xb" data-close>${I.x}</button><span class="ttl">Create poll</span><button class="sendb" data-act="send">Send</button></div>
 <div class="sbody"><div class="lbl">Question</div><div class="grp"><div class="it"><input class="tin" id="pq" placeholder="Ask question" value="${esc(pre?pre.q:'')}"></div></div>
 <div class="lbl">Options</div><div class="grp" id="opts"></div>
 <div class="grp" style="margin-top:18px"><div class="it">Allow multiple answers<span class="sw on" data-sw="multi"></span></div><div class="it">Allow others to add options<span class="sw on"></span></div><div class="it">Hide voter names<span class="sw"></span></div><div class="it">Set end time<span class="sw"></span></div></div></div>`);
 const opts=pre?pre.opts.map(o=>o.t):[];
 const draw=()=>{const g=sh.querySelector('#opts');const list=[...opts.filter(Boolean),''];
  g.innerHTML=list.map((o,i)=>`<div class="it"><input class="tin" data-o="${i}" placeholder="+ Add" value="${esc(o)}"><span style="color:#c4c4c7">≡</span></div>`).join('');
  g.querySelectorAll('input').forEach(inp=>inp.oninput=()=>{const i=+inp.dataset.o;opts[i]=inp.value;check();if(i===list.length-1&&inp.value){const pos=inp.selectionEnd;draw();const n=sh.querySelector(`[data-o="${i}"]`);n.focus();n.setSelectionRange(pos,pos)}})};
 const check=()=>sh.querySelector('.sendb').classList.toggle('on',!!sh.querySelector('#pq').value.trim()&&opts.filter(o=>o&&o.trim()).length>=2);
 sh.querySelector('#pq').oninput=check;draw();check();
 sh.querySelectorAll('.sw').forEach(s=>s.onclick=()=>s.classList.toggle('on'));
 sh.querySelector('.sendb').onclick=()=>{if(!sh.querySelector('.sendb.on'))return;
  addMsg(chatId,{from:S.viewer,kind:'poll',poll:{q:sh.querySelector('#pq').value.trim(),multi:sh.querySelector('[data-sw=multi]').classList.contains('on'),opts:opts.filter(o=>o&&o.trim()).map(t=>({t,votes:[]}))}});sh._close()};
}

/* ---------- native event ---------- */
const COVERS=['linear-gradient(135deg,#1f9d55,#0b5a2e)','linear-gradient(135deg,#f5b800,#e8742a)','linear-gradient(135deg,#3a8bf6,#7356cf)','linear-gradient(135deg,#ff6b6b,#be3d78)'];
function coverArt(kind){const e=(KIND[kind]||KIND.meet)[0];
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="600" height="300"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2fd27a"/><stop offset="1" stop-color="#0b6b3a"/></linearGradient></defs><rect width="600" height="300" fill="url(#g)"/>${Array.from({length:14},(_,i)=>`<circle cx="${(i*97)%600}" cy="${(i*61)%300}" r="${18+(i*7)%30}" fill="#fff" opacity=".07"/>`).join('')}<text x="300" y="195" font-size="130" text-anchor="middle">${e}</text></svg>`;
 return `url('data:image/svg+xml,${encodeURIComponent(svg)}')`}
function plus2h(t){const m=/(\d+):(\d+)\s*(AM|PM)/i.exec(t||'');if(!m)return t;let h=(+m[1]%12)+(m[3].toUpperCase()==='PM'?12:0)+2;h%=24;return `${h%12||12}:${m[2]} ${h<12?'AM':'PM'}`}
function openEventCreate(chatId,pre={}){
 const v=S.viewer;const st={name:pre.name||'',desc:pre.desc||'',loc:pre.loc||'',when:pre.when||null,kind:pre.kind||'meet',endT:false};
 const dflt=st.when||whenFrom(isoOf(nextHour()));
 const sh=openSheet(`<div class="shd"><button class="xb" data-close>${I.x}</button><span class="ttl">Create event</span><button class="sendb" data-act="save">Save</button></div>
 <div class="sbody"><div class="grp" style="overflow:hidden"><div style="height:150px;background:${coverArt(st.kind)} center/cover;position:relative"><button class="pill gl" style="position:absolute;right:10px;bottom:10px;height:34px;font-size:14px;font-weight:600" data-act="cover">Edit</button></div>
 <div class="it"><input class="tin big" id="en" placeholder="Event name" value="${esc(st.name)}"></div><div class="it"><input class="tin" id="ed" placeholder="Description (optional)" value="${esc(st.desc)}"></div></div>
 <div class="grp" style="margin-top:14px"><div class="it">Starts<span class="v" style="display:flex;gap:6px"><span class="tag g" style="font-size:15px;padding:6px 10px">${dflt.day}</span><span class="tag g" style="font-size:15px;padding:6px 10px">${dflt.time}</span></span></div><div class="grow" id="g-end"><div><div class="it">Ends<span class="v" style="display:flex;gap:6px"><span class="tag g" style="font-size:15px;padding:6px 10px">${dflt.day}</span><span class="tag g" style="font-size:15px;padding:6px 10px">${plus2h(dflt.time)}</span></span></div></div></div><div class="it">Include end time<span class="sw" data-g="g-end"></span></div></div>
 <div class="grp" style="margin-top:14px"><div class="it">${I.locarrow.replace('<svg','<svg style="width:20px;height:20px;color:var(--wadk)"')}<span style="flex:1">${st.loc?esc(st.loc)+(pre.fromWhere?`<small><span class="fromw">${I.where}from @where</span></small>`:''):'<span style="color:#a1a1a6">Add location (optional)</span>'}</span></div>
 <div class="it">${I.vid.replace('<svg','<svg style="width:20px;height:20px"')}<span style="flex:1">WhatsApp call link</span><span class="sw" data-g="g-call"></span></div><div class="grow" id="g-call"><div><div class="it">Call type<span class="sel">Video call <svg width="9" height="14" viewBox="0 0 9 14" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M1.5 5 4.5 2l3 3M1.5 9l3 3 3-3"/></svg></span></div><div class="it">Require approval to join<span class="sw"></span></div></div></div></div>
 <div class="grp" style="margin-top:14px"><div class="it">Reminder<span class="v">1 day before</span></div><div class="it">Host<span class="v">${P[v].n}</span></div><div class="it">Guests can bring another person<span class="sw"></span></div></div></div>`);
 const chk=()=>sh.querySelector('.sendb').classList.toggle('on',!!sh.querySelector('#en').value.trim());
 sh.querySelector('#en').oninput=chk;chk();sh.querySelectorAll('.sw').forEach(s=>s.onclick=()=>{const on=s.classList.toggle('on');if(s.dataset.g)sh.querySelector('#'+s.dataset.g).classList.toggle('open',on)});
 sh.querySelector('[data-act=cover]').onclick=()=>scopePop();
 sh.querySelector('.sendb').onclick=async()=>{if(!sh.querySelector('.sendb.on'))return;
  const name=sh.querySelector('#en').value.trim();sh._close();if(pre.fromWhere&&window.storyAt)storyAt(10);
  const sp=h(`<div class="hud"><div class="ic" style="background:none;display:grid;place-items:center"><svg viewBox="0 0 40 40" style="width:40px;height:40px;animation:spin 1s linear infinite"><circle cx="20" cy="20" r="16" fill="none" stroke="#25d366" stroke-width="4" stroke-dasharray="70 40" stroke-linecap="round"/></svg></div><b>Creating event</b></div>`);
  SCREEN.appendChild(sp);await sleep(900);sp.remove();await hud('Event saved',dflt.label,'');
  const x=addMsg(chatId,{from:v,kind:'event',ev:{name,desc:sh.querySelector('#ed').value,whenLabel:dflt.label,loc:st.loc,cover:coverArt(st.kind),rsvp:{[v]:'going'},host:v,fromWhere:pre.fromWhere}});
  window.onEventCreated&&onEventCreated(x,chatId);
 };
}
function eventDetails(x){
 const v=S.viewer,e=x.ev,c=S.chats[CUR];
 const el=layer('page',`${statusBar()}<div class="pbody"><div class="detail-hero" style="background-image:${e.cover}"></div><div class="ptitle"></div><div class="pk"></div><div id="evb"></div></div>
 <div class="phd"><button class="gbtn gl" data-act="back">${I.back}</button><span class="sp"></span><button class="gbtn gl" data-act="sh">${I.share}</button></div>`);
 const draw=()=>{const going=Object.entries(e.rsvp).filter(([,s])=>s==='going').map(([k])=>k),nr=c.members.filter(k=>!e.rsvp[k]),no=Object.entries(e.rsvp).filter(([,s])=>s==='no').map(([k])=>k);
  el.querySelector('.ptitle').textContent=e.name;el.querySelector('.pk').innerHTML=`${I.cal.replace('<svg','<svg style="width:18px;height:18px"')}${esc(e.whenLabel)}`;
  el.querySelector('#evb').innerHTML=`${e.loc?`<div class="grp"><div class="it">${I.locarrow.replace('<svg','<svg style="width:20px;height:20px;color:var(--wadk)"')}<span>${esc(e.loc)}${e.fromWhere?`<small>Picked with @where · ${esc(e.fromWhere)}</small>`:''}</span></div></div>`:''}
  <div style="display:flex;gap:10px;margin-top:14px"><button class="bigbtn" style="margin:0" data-rs="going">${e.rsvp[v]==='going'?'✓ Going':'Going'}</button><button class="bigbtn sec" style="margin:0" data-rs="no">${e.rsvp[v]==='no'?'✓ Not going':'Not going'}</button></div>
  <div class="lbl">Going · ${going.length}</div><div class="grp">${going.map(k=>`<div class="it ia">${av(k,36)}<span>${k===v?'You':P[k].n}${k===e.host?'<small>Creator</small>':''}</span></div>`).join('')}</div>
  ${nr.length?`<div class="lbl">Not responded · ${nr.length}</div><div class="grp">${nr.map(k=>`<div class="it ia">${av(k,36)}<span>${k===v?'You':P[k].n}</span></div>`).join('')}</div>`:''}
  ${no.length?`<div class="lbl">Not going · ${no.length}</div><div class="grp">${no.map(k=>`<div class="it ia">${av(k,36)}<span>${k===v?'You':P[k].n}</span></div>`).join('')}</div>`:''}
  <div class="grp" style="margin-top:14px"><div class="it">Reminder<span class="v">1 day before</span></div></div>`;
  el.querySelectorAll('[data-rs]').forEach(b=>b.onclick=()=>{e.rsvp[v]=b.dataset.rs;refreshAll()})};
 el.refresh=draw;draw();
 el.querySelector('[data-act=back]').onclick=pop;el.querySelector('[data-act=sh]').onclick=()=>scopePop();
 push(el,'page');
}

/* ---------- send location (shallow) ---------- */
function openSendLocation(chatId){
 openSheet(`<div class="shd"><button class="xb" data-close>${I.x}</button><span class="ttl">Send location</span><span style="width:44px"></span></div>
 <div class="sbody"><div style="height:220px;border-radius:22px;overflow:hidden;position:relative" id="slm"></div>
 <div class="grp" style="margin-top:14px"><div class="it ia"><span class="gic" style="background:#e7f7ec;color:var(--wadk)">${I.locarrow}</span>Share live location</div><div class="it ia"><span class="gic" style="background:#e7f7ec;color:var(--wadk)">${I.people}</span>Request location</div></div>
 <div class="note">Want a fair place for everyone instead? Use <a data-close onclick="setTimeout(()=>openWhereCreate('${chatId}'),400)">@where</a>.</div></div>`);
 const m=$('#slm');if(m&&window.miniMap)m.innerHTML=miniMap(D.people[S.viewer].home.lat,D.people[S.viewer].home.lon,220,440);
}
