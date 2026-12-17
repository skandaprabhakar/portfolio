/* One place for the numbers and one-liners that the intro, the home page, the Today-vs-Mine pages
   and the decks all show. Change a number here and it changes everywhere.
   pct:null means "not counted yet": it draws an amber dashed ring with [X]% so nothing is made up. */
window.STORIES = {
  whatsapp: {
    n: '01', kind: 'New feature', name: 'WhatsApp @where', brand: 'wa', color: '#128c4b',
    title: 'To help find a fair place to\u00a0meet for the whole group',
    sub: true,
    why: { pct: null, big: 'Blank', of: 'is what WhatsApp Events gives you for “where”:',
           says: 'an optional location box the host fills in by hand. Who and when are solved; where is still argued in the chat',
           src: 'WhatsApp iOS 2.26.48, Dec 2026' },
    skim: ['A group wants to meet, argues about where, and someone always ends up with the long trip.',
           'Type @where in a group: everyone shares only a starting point, Meta AI ranks places by the smallest gap between trip times, the starter picks, and every location is deleted when the @where closes.',
           'Working phone prototype seen from 3 sides (starter, member, someone outside the group), with 330+ logged design iterations.'],
    proto: 'proto/where/index.html', work: 'work/whatsapp.html', size: 'phone',
    concept: 'Concept, not made by or for WhatsApp or Meta'
  }
};
window.STORY_ORDER = ['whatsapp'];
/* Earlier projects (CricHeroes, FlipSahi) were dropped on 7 Dec 2026. Their data is in scratchpad backup stories-before-wa.js. */
window.STORIES_OLD = {
  flipsahi: {
    n: '02', kind: 'New product', name: 'FlipSahi', brand: 'flip', color: '#e3262d',
    title: 'See the other side of the pack before you buy',
    why: { pct: null, big: '[N] of [N]', of: 'front-of-pack claims I checked on a shelf',
           says: 'don’t hold up once you read the back label',
           src: 'Your shelf check: count it, then fill in pct here' },
    skim: ['The front says “high protein” or “sulphate-free”. The back often says something else, in small print.',
           'A new app for any packaged product: scan or search, and see each claim checked against the label, with the rule shown.',
           'Working phone prototype across food, personal care and household. [N/5] testers could explain why a claim failed.'],
    proto: 'proto/flipsahi.html', today: 'proto/flipsahi-today.html', work: 'work/flipsahi.html', size: 'phone',
    todayLabel: 'How people check today', mineLabel: 'FlipSahi (concept)', cmpLabel: 'Without vs with FlipSahi',
    diffs: [
      ['Read the front, flip the pack, find the tiny table.', 'One scan: every front claim next to the label line it depends on.'],
      ['“Free from” means knowing every name an ingredient goes by.', 'The app searches the ingredient list for all of them and shows the line it found.'],
      ['Google gives five answers that disagree.', 'A verdict per claim: holds, partly, doesn’t hold, or can’t check.'],
      ['Reviews talk about taste or smell, not the claim.', 'Compare up to 3 from the same aisle: claims that hold, price per 100 g, gaps on the label.']
    ]
  },
  cricheroes: {
    n: '01', kind: 'AI-led redesign', name: 'CricHeroes', brand: 'cric', color: '#0f6b4f',
    title: 'An AI that finds you a game, and says why',
    why: { pct: null, big: '[X]%', of: 'of 720 CricHeroes reviews',
           says: 'ask for a way to find players or games nearby. People have asked since 2018',
           src: 'Your 720-review read: count the share, then fill in pct here' },
    skim: ['Short a player? It’s sorted in group chats. The app’s “Looking for” posts go stale and nearby search broke in Oct 2026.',
           'A redesign around a built-in AI: plain words become filters you can check, games are ranked with a reason for each, on a map and a list.',
           'Working phone prototype of the player side. [N/5] testers sent a join request in under [X min].'],
    proto: 'proto/cricheroes.html', today: 'proto/cricheroes-today.html', work: 'work/cricheroes.html', size: 'phone',
    todayLabel: 'Official app', mineLabel: 'Mine (concept)', cmpLabel: 'Official vs Mine (concept)',
    diffs: [
      ['“Looking for” posts don’t say the ground, fee or time.', 'Every game card shows the need, fee, distance and time.'],
      ['Old posts stay up; you can’t tell what’s still open.', 'Full games turn grey and offer a waitlist.'],
      ['Nearby search shows only past tournaments (Oct 2026).', 'A map and list of games one player short, this week.'],
      ['Nothing tells you which game suits you.', 'The AI ranks games and says why: your role is needed, how far, whether it really happens.'],
      ['Strangers can’t tell who turns up or pays.', '“Happened as listed 22 of 23 times” and your stats introduce you.']
    ]
  }
};


/* Donut for one share. On a red background pass onRed:true. */
window.donut = function (pct, o) {
  o = o || {}; const r = 42, c = 2 * Math.PI * r, size = o.size || 120;
  const track = o.onRed ? 'rgba(255,255,255,.22)' : 'var(--wash,#f2eee7)';
  const arc = o.onRed ? '#fff' : (o.color || 'var(--thread,#c8323a)');
  const txt = o.onRed ? '#fff' : 'var(--ink,#17191b)';
  if (pct == null) {
    return `<svg class="donut" viewBox="0 0 100 100" width="${size}" height="${size}" role="img" aria-label="Not counted yet">
      <circle cx="50" cy="50" r="${r}" fill="none" stroke="${o.onRed ? 'rgba(255,214,120,.9)' : '#9a6400'}" stroke-width="9" stroke-dasharray="5 5"/>
      <text x="50" y="56" text-anchor="middle" font-family="Space Grotesk,system-ui,sans-serif" font-weight="700" font-size="19" fill="${o.onRed ? '#ffe39a' : '#9a6400'}">[X]%</text></svg>`;
  }
  const len = c * pct / 100;
  return `<svg class="donut" viewBox="0 0 100 100" width="${size}" height="${size}" role="img" aria-label="${pct}%">
    <circle cx="50" cy="50" r="${r}" fill="none" stroke="${track}" stroke-width="9"/>
    <circle class="arc" cx="50" cy="50" r="${r}" fill="none" stroke="${arc}" stroke-width="9" stroke-linecap="round"
      stroke-dasharray="${len} ${c}" style="--len:${len};--c:${c}" transform="rotate(-90 50 50)"/>
    <text x="50" y="57" text-anchor="middle" font-family="Space Grotesk,system-ui,sans-serif" font-weight="700" font-size="22" fill="${txt}">${pct}%</text></svg>`;
};

/* QR code to a page of this site. Needs the site to be online: a file:// address can't open on a phone. */
window.drawQR = function (el, rel) {
  const url = new URL(rel, location.href).href;
  if (location.protocol === 'file:') { el.innerHTML = '<div class="qr-off">QR code appears once the site is online</div>'; return; }
  const go = () => { el.innerHTML = ''; try { new QRCode(el, { text: url, width: 132, height: 132, colorDark: '#17191b', colorLight: el.dataset.qrLight || '#ffffff', correctLevel: QRCode.CorrectLevel.M }); } catch (e) { el.textContent = url; } };
  if (window.QRCode) return go();
  let s = document.querySelector('script[data-qr]');
  if (!s) { s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js'; s.dataset.qr = '1'; document.head.appendChild(s); }
  s.addEventListener('load', go); s.addEventListener('error', () => { el.innerHTML = '<div class="qr-off">' + url + '</div>'; });
};
