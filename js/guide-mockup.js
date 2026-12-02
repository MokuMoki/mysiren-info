// Interactive phone guide (Guide page). A decision tree of short demos played on a drawn phone.
// Drawn to look like the real OS, with nothing personal: built-in apps only, 9:41, no names.
// See docs/GUIDE-MOCKUPS.md before adding a brand. No innerHTML: SVG goes through DOMParser.
import { h } from './util.js';

/* ------------------------------------------------------------------ helpers */

const NS = 'http://www.w3.org/2000/svg';
const parser = new DOMParser();
/** Static SVG markup (written here, never from data) to an element. */
function svg(markup, cls = '') {
  const doc = parser.parseFromString(`<svg xmlns="${NS}" viewBox="0 0 24 24" class="${cls}">${markup}</svg>`, 'image/svg+xml');
  return document.importNode(doc.documentElement, true);
}
const S = (d, w = 2) => `<path d="${d}" fill="none" stroke="#fff" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const F = (d, c = '#fff') => `<path d="${d}" fill="${c}"/>`;
const C = (cx, cy, r, c = '#fff') => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${c}"/>`;
const CS = (cx, cy, r, w = 2, c = '#fff', extra = '') => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${c}" stroke-width="${w}" ${extra}/>`;
const GEAR = (c = '#fff') => CS(12, 12, 7, 3.6, c, 'stroke-dasharray="2.3 1.37"') + CS(12, 12, 5, 1.6, c) + S('M12 12v-4M12 12l3.5 2M12 12l-3.5 2', 1.4).replaceAll('#fff', c);

// Settings row icons: [glyph markup, tile background]
const ICONS = {
  airplane: [F('M21 15.5v-2l-7.5-4.7V4a1.5 1.5 0 0 0-3 0v4.8L3 13.5v2l7.5-2.3v4.6L8.5 19.5V21l3.5-1 3.5 1v-1.5l-2-1.7v-4.6z'), '#ff9500'],
  wifi: [S('M3 9.5a13 13 0 0 1 18 0M6.2 13a8.5 8.5 0 0 1 11.6 0M9.4 16.4a4 4 0 0 1 5.2 0', 2.2) + C(12, 19.4, 1.6), '#0a84ff'],
  bluetooth: [S('M7 7.5l10 9-5 4.5V3l5 4.5-10 9', 1.9), '#0a84ff'],
  cellular: [S('M12 11v10M8.5 6.5a5 5 0 0 0 0 7M15.5 6.5a5 5 0 0 1 0 7M5.5 3.5a9.5 9.5 0 0 0 0 13M18.5 3.5a9.5 9.5 0 0 1 0 13', 1.8) + C(12, 10, 1.8), '#34c759'],
  hotspot: [S('M10 8.5H8a3.5 3.5 0 0 0 0 7h2M14 8.5h2a3.5 3.5 0 0 1 0 7h-2M9 12h6', 2), '#34c759'],
  battery: [F('M4 8.5h13a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2zM20 10.5h1.2v3H20z'), '#34c759'],
  vpn: [CS(12, 12, 8, 1.6) + S('M4 12h16M12 4c3.5 3.5 3.5 12.5 0 16M12 4c-3.5 3.5-3.5 12.5 0 16', 1.4), '#0a84ff'],
  general: [GEAR(), '#8e8e93'],
  access: [C(12, 5, 2) + S('M5 9l7 1.5L19 9M12 10.5V15l-3 5M12 15l3 5', 2), '#0a84ff'],
  action: [S('M5 12h8M10 8.5L13.5 12 10 15.5M17 6v12', 2), '#0a84ff'],
  appearance: [CS(12, 12, 7.5, 1.8) + F('M12 4.5a7.5 7.5 0 0 0 0 15z'), '#1c1c1e'],
  camera: [F('M4 8h3l1.6-2.2h6.8L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z') + C(12, 13, 3.6, '#8e8e93') + C(12, 13, 2.2), '#8e8e93'],
  control: [S('M7 8.5h10M7 15.5h10', 5) + C(8, 8.5, 1.6, '#8e8e93') + C(16, 15.5, 1.6, '#8e8e93'), '#8e8e93'],
  display: [C(12, 12, 3.6) + S('M12 3.5v2M12 18.5v2M3.5 12h2M18.5 12h2M6 6l1.4 1.4M16.6 16.6L18 18M6 18l1.4-1.4M16.6 7.4L18 6', 1.8), '#0a84ff'],
  homescreen: [S('M8 3h8a1.5 1.5 0 0 1 1.5 1.5v15A1.5 1.5 0 0 1 16 21H8a1.5 1.5 0 0 1-1.5-1.5v-15A1.5 1.5 0 0 1 8 3z', 1.6) + C(10, 8, 1) + C(14, 8, 1) + C(10, 12, 1) + C(14, 12, 1) + C(10, 16, 1) + C(14, 16, 1), '#0a84ff'],
  search: [CS(10.5, 10.5, 5.5, 2.2) + S('M15 15l4.5 4.5', 2.4), '#8e8e93'],
  siri: ['<defs><radialGradient id="sg" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="#9aa0b8"/><stop offset="1" stop-color="#1c1c2a"/></radialGradient></defs>' + C(12, 12, 8, 'url(#sg)'), '#fff'],
  standby: [S('M4.5 7.5h15a1.5 1.5 0 0 1 1.5 1.5v6a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 15V9a1.5 1.5 0 0 1 1.5-1.5z', 1.6) + CS(8, 12, 2.2, 1.4) + S('M13 10.5h5M13 13.5h3', 1.4), '#1c1c1e'],
  wallpaper: [CS(12, 7.5, 2.4, 1.4) + CS(12, 16.5, 2.4, 1.4) + CS(7.5, 12, 2.4, 1.4) + CS(16.5, 12, 2.4, 1.4) + CS(8.8, 8.8, 2.4, 1.4) + CS(15.2, 15.2, 2.4, 1.4) + CS(15.2, 8.8, 2.4, 1.4) + CS(8.8, 15.2, 2.4, 1.4), '#32ade6'],
  notif: [F('M6 16.5v-5a6 6 0 0 1 12 0v5l1.6 1.8H4.4zM10 19.8a2 2 0 0 0 4 0z') + C(17.5, 5.5, 2.6) , '#ff3b30'],
  sounds: [F('M3.5 9.5h3.5l4.5-4v13l-4.5-4H3.5z') + S('M15 9a4 4 0 0 1 0 6M17.8 6.5a7.5 7.5 0 0 1 0 11', 1.7), '#ff2d55'],
  focus: [F('M15.5 3.5a8.5 8.5 0 1 0 5 13.6A7.5 7.5 0 0 1 15.5 3.5z'), '#5e5ce6'],
  screentime: [S('M7 3.5h10M7 20.5h10', 1.8) + F('M8 4c0 4.5 3 5.2 3 8s-3 3.5-3 8h8c0-4.5-3-5.2-3-8s3-3.5 3-8z'), '#5e5ce6'],
  faceid: [S('M4 8V5.5A1.5 1.5 0 0 1 5.5 4H8M16 4h2.5A1.5 1.5 0 0 1 20 5.5V8M20 16v2.5a1.5 1.5 0 0 1-1.5 1.5H16M8 20H5.5A1.5 1.5 0 0 1 4 18.5V16M9 9v1.5M15 9v1.5M12 9v4h-1M9.5 15.5a4 4 0 0 0 5 0', 1.6), '#34c759'],
  sos: ['<text x="12" y="15.8" text-anchor="middle" font-family="-apple-system,Segoe UI,sans-serif" font-size="10" font-weight="800" fill="#fff">SOS</text>', '#ff3b30'],
  privacy: [F('M8 13V7.5a1.1 1.1 0 0 1 2.2 0V12V5.5a1.1 1.1 0 0 1 2.2 0V12V6.2a1.1 1.1 0 0 1 2.2 0V12.5V8.5a1.1 1.1 0 0 1 2.2 0v6.2c0 3.8-2.3 6.3-5.4 6.3-2.6 0-4.2-1.4-5.6-4.1L4.6 14a1.1 1.1 0 0 1 1.9-1.1z'), '#0a84ff'],
  gamecenter: [C(9, 10, 4.5, '#ff2d55') + C(15, 9, 4, '#ffcc00') + C(14, 15, 4.2, '#0a84ff') + C(9.5, 15.5, 3, '#34c759'), '#fff'],
  icloud: [F('M7 18a4 4 0 0 1-.6-8 5.5 5.5 0 0 1 10.6-1.5A4.8 4.8 0 0 1 17.5 18z', '#3a9bf0'), '#fff'],
  wallet: [F('M4 7h16v12H4z', '#1c1c1e') + F('M5 6h14v3H5z', '#34c759') + F('M5 8.5h14v3H5z', '#ffcc00') + F('M5 11h14v3H5z', '#ff9500') + F('M4 13.5h16V19H4z', '#e8d8c8'), '#1c1c1e'],
  apps: [F('M5 5h4v4H5z', '#ff9500') + F('M10 5h4v4h-4z', '#ff3b30') + F('M15 5h4v4h-4z', '#34c759') + F('M5 10h4v4H5z', '#0a84ff') + F('M10 10h4v4h-4z', '#ffcc00') + F('M15 10h4v4h-4z', '#af52de') + F('M5 15h4v4H5z', '#5ac8fa') + F('M10 15h4v4h-4z', '#ff2d55') + F('M15 15h4v4h-4z', '#8e8e93'), '#5e5ce6'],
  about: [S('M9 3.5h6a1.5 1.5 0 0 1 1.5 1.5v14a1.5 1.5 0 0 1-1.5 1.5H9A1.5 1.5 0 0 1 7.5 19V5A1.5 1.5 0 0 1 9 3.5z', 1.6) + S('M11 6h2', 1.4), '#8e8e93'],
  swupdate: [GEAR() + C(18.5, 5.5, 2.6, '#fff'), '#8e8e93'],
  storage: [F('M4 11h16v6H4z') + F('M6 7.5h12l2 3.5H4z', '#e5e5ea') + C(16.5, 14, 1, '#8e8e93'), '#8e8e93'],
  applecare: [F('M12 7.5c1.6-1.6 5-1.4 5 2.6 0 3.3-2.6 7.4-5 7.4s-5-4.1-5-7.4c0-4 3.4-4.2 5-2.6zM12 7.5c0-1.6 1-3 2.5-3.3-.2 1.6-1 2.8-2.5 3.3z', '#ff3b30'), '#fff'],
  airdrop: [CS(12, 12, 2, 1.6, '#0a84ff') + S('M8 15.5a5 5 0 1 1 8 0M5.5 18a8.5 8.5 0 1 1 13 0', 1.6).replaceAll('#fff', '#0a84ff'), '#fff'],
  airplay: [S('M7 17H5a1.5 1.5 0 0 1-1.5-1.5v-9A1.5 1.5 0 0 1 5 5h14a1.5 1.5 0 0 1 1.5 1.5v9A1.5 1.5 0 0 1 19 17h-2', 1.7) + F('M12 14l4 5H8z'), '#0a84ff'],
  pip: [S('M5 5h11a1.5 1.5 0 0 1 1.5 1.5V14', 1.8) + F('M8.5 10h11v9h-11z'), '#1c1c1e'],
  capture: [S('M4 8V5.5A1.5 1.5 0 0 1 5.5 4H8M16 4h2.5A1.5 1.5 0 0 1 20 5.5V8M20 16v2.5a1.5 1.5 0 0 1-1.5 1.5H16M8 20H5.5A1.5 1.5 0 0 1 4 18.5V16', 1.6) + CS(12, 12, 3, 1.6), '#8e8e93'],
  location: [F('M12 3.5a6 6 0 0 1 6 6c0 4.5-6 11-6 11s-6-6.5-6-11a6 6 0 0 1 6-6z') + C(12, 9.5, 2.2, '#2b7df5'), '#2b7df5'],
  carplay: [CS(12, 12, 7.5, 1.8) + F('M10 8.5l6 3.5-6 3.5z'), '#34c759'],
};
function icon(key) {
  const [g, bg] = ICONS[key];
  return h('span', { class: 'gm-ico', style: `background:${bg}` }, svg(g));
}

const CHEV = () => svg(S('M9.5 6l6 6-6 6', 2.2).replaceAll('#fff', 'currentColor'), 'gm-chev');
const sw = (on, key) => h('span', { class: 'gm-sw' + (on ? ' gm-on' : ''), dataset: key ? { k: key } : undefined });

/** A settings row. */
function row({ k, ico, label, sub, value, toggle, chev = true }) {
  return h('div', { class: 'gm-row' + (ico ? '' : ' gm-row--plain'), dataset: k ? { k } : undefined },
    ico ? icon(ico) : null,
    h('div', { class: 'gm-row-main' },
      h('div', { class: 'gm-row-text' }, h('span', { class: 'gm-row-label', text: label }), sub ? h('span', { class: 'gm-row-sub', text: sub }) : null),
      value ? h('span', { class: 'gm-row-val', text: value }) : null,
      toggle != null ? toggle : (chev ? CHEV() : null)));
}
const group = (rows, k) => h('div', { class: 'gm-group', dataset: k ? { k } : undefined }, rows);
const header = (text) => h('div', { class: 'gm-sec', text });

/* ------------------------------------------------------------------ iOS pages */

function statusBar() {
  return h('div', { class: 'gm-status' },
    h('span', { class: 'gm-time', text: '9:41' }),
    h('span', { class: 'gm-sb-right' },
      svg('<rect x="1" y="15" width="3.6" height="5" rx="1"/><rect x="6.4" y="12" width="3.6" height="8" rx="1"/><rect x="11.8" y="8.5" width="3.6" height="11.5" rx="1"/><rect x="17.2" y="5" width="3.6" height="15" rx="1"/>', 'gm-sb-sig'),
      svg('<path d="M12 19.5l-3.3-3.6a4.8 4.8 0 0 1 6.6 0zM5.3 12.4a9.6 9.6 0 0 1 13.4 0l-2 2.1a6.8 6.8 0 0 0-9.4 0zM1.8 8.8a14.6 14.6 0 0 1 20.4 0l-2 2.1a11.8 11.8 0 0 0-16.4 0z"/>', 'gm-sb-wifi'),
      h('span', { class: 'gm-sb-bat' }, h('span', { text: '100' }))));
}

/** A page with a top bar (back button + title), a scroller, and optional large title. */
function page({ title, large = false, back = true, content, search = false, cls = '' }) {
  const scroller = h('div', { class: 'gm-scroll' },
    large ? h('h2', { class: 'gm-large', text: title }) : h('div', { class: 'gm-bar-space' }),
    content,
    h('div', { class: 'gm-bottom-space' }));
  const barTitle = h('span', { class: 'gm-bar-title', text: title });
  const bar = h('div', { class: 'gm-bar' + (large ? '' : ' gm-bar--solid') },
    back ? h('span', { class: 'gm-back' }, svg(S('M14.5 5.5L8 12l6.5 6.5', 2.4).replaceAll('#fff', 'currentColor'))) : null,
    barTitle);
  if (large) {
    // Large title collapses into the bar as the list scrolls, like iOS.
    scroller.addEventListener('scroll', () => bar.classList.toggle('gm-bar--solid', scroller.scrollTop > 34));
  } else {
    scroller.addEventListener('scroll', () => bar.classList.toggle('gm-bar--frost', scroller.scrollTop > 4));
  }
  const el = h('div', { class: 'gm-page ' + cls }, scroller, bar,
    search ? h('div', { class: 'gm-search' }, svg(CS(10.5, 10.5, 6, 2.2, 'currentColor') + S('M15 15l5 5', 2.4).replaceAll('#fff', 'currentColor')), h('span', { text: 'Search' }),
      svg(S('M12 3.5a2.5 2.5 0 0 1 2.5 2.5v5a2.5 2.5 0 0 1-5 0V6A2.5 2.5 0 0 1 12 3.5zM7 11a5 5 0 0 0 10 0M12 16v4', 1.8).replaceAll('#fff', 'currentColor'))) : null);
  el.scroller = scroller;
  return el;
}

// Home screen app tiles: built-in apps only.
const APP = {
  calendar: () => h('span', { class: 'gm-app gm-app--white' }, h('span', { class: 'gm-cal-day', text: 'Wed' }), h('span', { class: 'gm-cal-num', text: '2' })),
  clock: () => h('span', { class: 'gm-app gm-app--white' }, svg(CS(12, 12, 9.5, .6, '#1c1c1e') + S('M12 12V6.5M12 12l3.5 2', 1.6).replaceAll('#fff', '#1c1c1e') + S('M12 12l-4 4.5', .7).replaceAll('#fff', '#ff9500') + C(12, 12, 1, '#1c1c1e'), 'gm-app-g')),
  photos: () => h('span', { class: 'gm-app gm-app--white' }, svg(['#ff9500', '#ffcc00', '#a5d65a', '#34c759', '#5ac8fa', '#0a84ff', '#af52de', '#ff3b30'].map((c, i) => `<ellipse cx="12" cy="7.3" rx="2.6" ry="4.6" fill="${c}" opacity=".85" transform="rotate(${i * 45} 12 12)"/>`).join(''), 'gm-app-g')),
  camera: () => h('span', { class: 'gm-app', style: 'background:linear-gradient(#d8d8dc,#9a9aa0)' }, svg(C(12, 12, 7, '#2c2c2e') + C(12, 12, 4.6, '#1a1a40') + C(12, 12, 2.6, '#3a3a70') + C(10.5, 10.5, 1, '#fff'), 'gm-app-g')),
  notes: () => h('span', { class: 'gm-app gm-app--white' }, h('span', { class: 'gm-notes-top' }), svg(S('M3 11.5h18M3 15.5h18M3 19.5h18', .5).replaceAll('#fff', '#c7c7cc'), 'gm-app-g')),
  reminders: () => h('span', { class: 'gm-app gm-app--white' }, svg(C(6, 7, 1.8, '#0a84ff') + C(6, 12, 1.8, '#ff3b30') + C(6, 17, 1.8, '#ff9500') + S('M10 7h9M10 12h9M10 17h9', .8).replaceAll('#fff', '#c7c7cc'), 'gm-app-g')),
  mail: () => h('span', { class: 'gm-app', style: 'background:linear-gradient(#5ac8fa,#0a6cff)' }, svg(F('M3.5 7h17v11h-17z', '#fff') + S('M3.5 7.3l8.5 6.5 8.5-6.5', 1).replaceAll('#fff', '#9ec5ef'), 'gm-app-g')),
  maps: () => h('span', { class: 'gm-app', style: 'background:linear-gradient(135deg,#f6f3e8 40%,#a6dc8a 40%,#a6dc8a 60%,#f6f3e8 60%)' }, svg(S('M11 0v24', 3).replaceAll('#fff', '#5aa0f5') + C(11, 13, 3.4, '#0a84ff') + F('M11 10.8l1.8 4-1.8-.9-1.8.9z', '#fff'), 'gm-app-g')),
  wallet: () => h('span', { class: 'gm-app', style: 'background:#1c1c1e' }, svg(F('M4 6h16v3H4z', '#ffcc00') + F('M4 8.5h16v3H4z', '#34c759') + F('M4 11h16v3H4z', '#ff9500') + F('M3.5 13.5h17V19h-17z', '#e8d8c8'), 'gm-app-g')),
  appstore: () => h('span', { class: 'gm-app', style: 'background:linear-gradient(#36b6ff,#0a6cff)' }, svg(S('M12 5l-5.5 10M12 5l5.5 10M5 15h14M9 11h6', 1.7), 'gm-app-g')),
  settings: () => h('span', { class: 'gm-app', style: 'background:linear-gradient(#c8c8cd,#7c7c82)' }, svg(GEAR('#e5e5ea').replaceAll('stroke="#fff"', 'stroke="#3a3a3c"'), 'gm-app-g')),
  weather: () => h('span', { class: 'gm-app', style: 'background:linear-gradient(#3c8ff0,#7ec0fa)' }, svg(C(10, 9, 3.5, '#ffd60a') + F('M8 18a3 3 0 0 1 0-6 4.5 4.5 0 0 1 8.6-.8A3.4 3.4 0 0 1 17 18z'), 'gm-app-g')),
  phone: () => h('span', { class: 'gm-app', style: 'background:linear-gradient(#6ee27a,#2fbf4f)' }, svg(F('M7.2 4.5l2.4 2.9-1.4 2a10.5 10.5 0 0 0 6.4 6.4l2-1.4 2.9 2.4-1.4 2.4C11.5 19.6 4.4 12.5 4.8 5.9z'), 'gm-app-g')),
  safari: () => h('span', { class: 'gm-app gm-app--white' }, svg(C(12, 12, 9, '#1a8cff') + F('M15.8 8.2l-2.5 5.1-5.1 2.5 2.5-5.1z', '#fff') + F('M15.8 8.2l-2.5 5.1-2.6-2.6z', '#ff3b30'), 'gm-app-g')),
  messages: () => h('span', { class: 'gm-app', style: 'background:linear-gradient(#6ee27a,#2fbf4f)' }, svg(F('M12 4.5c4.7 0 8.5 3 8.5 6.8s-3.8 6.8-8.5 6.8c-.9 0-1.8-.1-2.6-.3L5.5 19.5l1-3A6.5 6.5 0 0 1 3.5 11.3c0-3.8 3.8-6.8 8.5-6.8z'), 'gm-app-g')),
  music: () => h('span', { class: 'gm-app', style: 'background:linear-gradient(#ff6a7d,#fa2d48)' }, svg(F('M9.5 6.5l8-1.8v10.3a2.3 2.3 0 1 1-1.5-2.2V8.3l-5 1.1v7.6A2.3 2.3 0 1 1 9.5 15z'), 'gm-app-g')),
};
const appTile = (key, label) => h('div', { class: 'gm-tile', dataset: { k: key } }, APP[key](), h('span', { class: 'gm-tile-label', text: label }));

function homePage() {
  const weather = h('div', { class: 'gm-widget gm-widget--weather' },
    h('span', { class: 'gm-w-city', text: 'Kuala Lumpur' }),
    h('span', { class: 'gm-w-temp', text: '31°' }),
    h('span', { class: 'gm-w-cond', text: 'Mostly Cloudy' }),
    h('span', { class: 'gm-w-hl', text: 'H:33° L:25°' }));
  const cal = h('div', { class: 'gm-widget gm-widget--cal' },
    h('span', { class: 'gm-c-day', text: 'WEDNESDAY' }),
    h('span', { class: 'gm-c-num', text: '2' }),
    h('span', { class: 'gm-c-none', text: 'No events today' }));
  const grid = [
    ['calendar', 'Calendar'], ['clock', 'Clock'], ['photos', 'Photos'], ['camera', 'Camera'],
    ['notes', 'Notes'], ['reminders', 'Reminders'], ['mail', 'Mail'], ['maps', 'Maps'],
    ['wallet', 'Wallet'], ['appstore', 'App Store'], ['settings', 'Settings'], ['weather', 'Weather'],
  ].map(([k, l]) => appTile(k, l));
  const dock = ['phone', 'safari', 'messages', 'music'].map((k) => h('div', { class: 'gm-tile', dataset: { k } }, APP[k]()));
  return h('div', { class: 'gm-page gm-home' },
    h('div', { class: 'gm-widgets' }, h('div', null, weather, h('span', { class: 'gm-tile-label', text: 'Weather' })), h('div', null, cal, h('span', { class: 'gm-tile-label', text: 'Calendar' }))),
    h('div', { class: 'gm-grid' }, grid),
    h('div', { class: 'gm-dots' }, h('i', { class: 'on' }), h('i'), h('i')),
    h('div', { class: 'gm-dock' }, dock));
}

function settingsPage() {
  return page({
    title: 'Settings', large: true, back: false, search: true,
    content: [
      group([
        h('div', { class: 'gm-row gm-account' }, h('span', { class: 'gm-avatar' }, svg(C(12, 9, 4, '#fff') + F('M4 21a8 7 0 0 1 16 0z'))),
          h('div', { class: 'gm-row-main' }, h('div', { class: 'gm-row-text' }, h('span', { class: 'gm-row-label gm-acc-name', text: 'Your Name' }), h('span', { class: 'gm-row-sub', text: 'Apple Account, iCloud+, and more' })), CHEV())),
      ]),
      group([
        row({ ico: 'airplane', label: 'Airplane Mode', toggle: sw(false) }),
        row({ ico: 'wifi', label: 'Wi-Fi', value: 'On' }),
        row({ ico: 'bluetooth', label: 'Bluetooth', value: 'On' }),
        row({ ico: 'cellular', label: 'Cellular' }),
        row({ ico: 'hotspot', label: 'Personal Hotspot' }),
        row({ ico: 'battery', label: 'Battery' }),
        row({ ico: 'vpn', label: 'VPN', toggle: sw(false) }),
      ]),
      group([
        row({ k: 'general', ico: 'general', label: 'General' }),
        row({ ico: 'access', label: 'Accessibility' }),
        row({ ico: 'action', label: 'Action Button' }),
        row({ ico: 'appearance', label: 'Appearance' }),
        row({ ico: 'camera', label: 'Camera' }),
        row({ ico: 'control', label: 'Control Center' }),
        row({ ico: 'display', label: 'Display & Brightness' }),
        row({ ico: 'homescreen', label: 'Home Screen & App Library' }),
        row({ ico: 'search', label: 'Search' }),
        row({ ico: 'siri', label: 'Siri' }),
        row({ ico: 'standby', label: 'StandBy' }),
        row({ ico: 'wallpaper', label: 'Wallpaper' }),
      ]),
      group([
        row({ k: 'notifications', ico: 'notif', label: 'Notifications' }),
        row({ ico: 'sounds', label: 'Sounds & Haptics' }),
        row({ ico: 'focus', label: 'Focus' }),
        row({ ico: 'screentime', label: 'Screen Time' }),
      ]),
      group([
        row({ ico: 'faceid', label: 'Face ID & Passcode' }),
        row({ ico: 'sos', label: 'Emergency SOS' }),
        row({ ico: 'privacy', label: 'Privacy & Security' }),
      ]),
      group([
        row({ ico: 'gamecenter', label: 'Game Center' }),
        row({ ico: 'icloud', label: 'iCloud' }),
        row({ ico: 'wallet', label: 'Wallet & Apple Pay' }),
      ]),
      group([row({ ico: 'apps', label: 'Apps' })]),
    ],
  });
}

function generalPage() {
  return page({
    title: 'General',
    content: [
      h('div', { class: 'gm-group gm-hero' },
        h('span', { class: 'gm-ico gm-ico--big', style: 'background:linear-gradient(#a1a1a6,#6e6e73)' }, svg(GEAR())),
        h('b', { text: 'General' }),
        h('p', { text: 'Manage your overall setup and preferences for iPhone, such as software updates, device language, CarPlay, AirDrop, and more.' })),
      group([
        row({ ico: 'about', label: 'About' }),
        row({ k: 'swu', ico: 'swupdate', label: 'Software Update' }),
        row({ ico: 'storage', label: 'iPhone Storage' }),
      ]),
      group([row({ ico: 'applecare', label: 'AppleCare & Warranty' })]),
      group([
        row({ ico: 'airdrop', label: 'AirDrop' }),
        row({ ico: 'airplay', label: 'AirPlay & Continuity' }),
        row({ ico: 'pip', label: 'Picture in Picture' }),
        row({ ico: 'capture', label: 'Screen Capture' }),
        row({ ico: 'carplay', label: 'CarPlay' }),
      ]),
    ],
  });
}

/** Software Update. mode: 'current' (up to date) or 'available' (older iOS, update offered). */
function softwareUpdatePage(mode) {
  const settingsRows = group([
    row({ label: 'Automatic Updates', value: 'On' }),
    row({ label: 'Beta Updates', value: 'Off' }),
  ]);
  let body;
  if (mode === 'current') {
    body = h('div', { class: 'gm-swu-ok', dataset: { k: 'version' } },
      h('span', { class: 'gm-swu-check' }, svg(S('M7 12.5l3.2 3.2L17 9', 2.4))),
      h('b', { text: 'iOS is up to date' }),
      h('span', { class: 'gm-swu-ver', text: 'iOS 27.2.1' }),
      h('span', { class: 'gm-link', text: 'More Details' }));
  } else {
    body = h('div', { class: 'gm-swu-avail' },
      h('div', { class: 'gm-group gm-swu-card' },
        h('div', { class: 'gm-swu-head' },
          h('span', { class: 'gm-ico gm-ico--mid', style: 'background:linear-gradient(#a1a1a6,#6e6e73)' }, svg(GEAR())),
          h('div', null, h('b', { text: 'iOS 27.2.1' }), h('span', { class: 'gm-row-sub', text: 'Apple Inc.' }))),
        h('p', { text: 'This update provides important bug fixes and security updates for your iPhone.' }),
        h('span', { class: 'gm-link', text: 'Learn more…' })),
      h('div', { class: 'gm-swu-actions', dataset: { k: 'actions' } },
        h('span', { class: 'gm-pill gm-pill--blue', dataset: { k: 'update' }, text: 'Update Now' }),
        h('span', { class: 'gm-pill', text: 'Update Tonight' })),
      h('div', { class: 'gm-swu-progress', hidden: true },
        h('span', { class: 'gm-prog-label', text: 'Downloading…' }),
        h('span', { class: 'gm-prog' }, h('i')),
        h('span', { class: 'gm-row-sub gm-prog-sub', text: 'About 10 minutes remaining' })));
  }
  return page({ title: 'Software Update', content: [settingsRows, body] });
}

function notificationsPage(alertsOn) {
  const mini = (label, sel, bars) => h('div', { class: 'gm-disp' + (sel ? ' gm-disp--sel' : '') },
    h('span', { class: 'gm-disp-phone' }, h('i', { text: '09:41' }), ...bars.map((cls) => h('b', { class: cls }))),
    h('span', { class: 'gm-disp-label', text: label }));
  const apps = [
    ['Calendar', 'calendar', 'Immediate'], ['Clock', 'clock', 'Immediate'], ['Mail', 'mail', 'Immediate'],
    ['Maps', 'maps', 'Off'], ['Messages', 'messages', 'Immediate'], ['Music', 'music', 'Off'],
    ['Phone', 'phone', 'Immediate'], ['Photos', 'photos', 'Immediate'], ['Reminders', 'reminders', 'Immediate'],
    ['Wallet', 'wallet', 'Immediate'], ['Weather', 'weather', 'Off'],
  ].map(([l, k, s]) => h('div', { class: 'gm-row gm-row--app' }, h('span', { class: 'gm-app-sm' }, APP[k]()),
    h('div', { class: 'gm-row-main' }, h('div', { class: 'gm-row-text' }, h('span', { class: 'gm-row-label', text: l }), h('span', { class: 'gm-row-sub', text: s })), CHEV())));
  const gov = (label, on) => row({ label, toggle: sw(on, label) });
  return page({
    title: 'Notifications',
    content: [
      header('Display As'),
      h('div', { class: 'gm-group gm-disp-row' }, mini('Count', false, []), mini('Stack', true, ['s']), mini('List', false, ['l', 'l', 'l'])),
      h('div', { class: 'gm-foot', text: 'Choose the default for how notifications appear.' }),
      group([
        row({ label: 'Scheduled Summary', value: 'Off' }),
        row({ label: 'Show Previews', value: 'Always' }),
        row({ label: 'Screen Sharing', value: 'Notifications Off' }),
      ]),
      group([
        row({ label: 'Announce Notifications', value: 'Off' }),
        row({ label: 'Prioritize Notifications', value: 'On' }),
        row({ label: 'Summarize Notifications', value: 'Off' }),
        row({ label: 'Suggestion Notifications', value: 'On' }),
      ]),
      header('Notification Style'),
      group(apps),
      header('Government Alerts'),
      group([
        // iOS defaults: AMBER, Emergency and Exercise on; Test off.
        gov('AMBER Alert', true),
        gov('Emergency Alert', true),
        gov('Exercise Alert', true),
        gov('Test Alert', alertsOn),
      ], 'gov'),
    ],
  });
}

const PAGES = {
  home: homePage,
  settings: settingsPage,
  general: generalPage,
  swu: () => softwareUpdatePage('current'),
  swuAvail: () => softwareUpdatePage('available'),
  notif: () => notificationsPage(false),
};

/* ------------------------------------------------------------------ the iPhone tree */

const IPHONE = {
  skin: 'ios',
  pages: null, // set below (PAGES)
  minimum: 'iOS 27.2',
  model: {
    q: 'Which iPhone do you have?',
    note: 'MySiren alerts currently support iPhone 11 series and above, or iPhone SE (2020) and later.',
    options: [
      { label: 'iPhone 11 series and later', ok: true },
      { label: 'iPhone SE (2020) and later', ok: true },
      { label: 'Older devices', ok: false },
    ],
    unsupported: {
      q: 'This iPhone can’t receive MySiren alerts.',
      note: 'MySiren alerts need an iPhone 11 or newer, or an iPhone SE (2020) or newer, on iOS 27.2 or later. Older iPhones can’t install iOS 27.2.',
    },
  },
  start: {
    q: 'Do you know which iOS version your iPhone is on?',
    note: 'MySiren alerts need iOS 27.2 or later.',
    options: [
      { label: 'No, show me how to check', go: 'check' },
      { label: 'Yes, iOS 27.2 or newer', go: 'alerts' },
      { label: 'Yes, older than iOS 27.2', go: 'update' },
    ],
  },
  demos: {
    check: {
      title: 'Check your iOS version',
      steps: [
        { page: 'home', tap: 'settings', say: 'Open Settings.' },
        { page: 'settings', scroll: 'general', tap: 'general', say: 'Tap General.' },
        { page: 'general', tap: 'swu', say: 'Tap Software Update.' },
        { page: 'swu', mark: 'version', say: 'If it says “iOS is up to date”, the number under it is your version. If it offers an update instead, your iPhone is on an older version.' },
      ],
      end: {
        q: 'What does your iPhone show?',
        options: [
          { label: 'iOS 27.2 or newer', go: 'alerts' },
          { label: 'Older, or an update is offered', go: 'update', at: 3 },
        ],
      },
    },
    update: {
      title: 'Update your iPhone',
      steps: [
        { page: 'home', tap: 'settings', say: 'Open Settings.' },
        { page: 'settings', scroll: 'general', tap: 'general', say: 'Tap General.' },
        { page: 'general', tap: 'swu', say: 'Tap Software Update.' },
        { page: 'swuAvail', tap: 'update', say: 'Tap Update Now. Connect to Wi-Fi and a charger first.' },
        { page: 'swuAvail', action: 'download', say: 'Wait for the download. Your iPhone restarts by itself to install it.' },
      ],
      end: {
        q: 'After it restarts, turn on Emergency Alerts.',
        note: 'No update offered and still below iOS 27.2? Your iPhone may be too old: MySiren alerts need an iPhone 11 or newer.',
        options: [{ label: 'Next: check Emergency Alerts', go: 'alerts' }],
      },
    },
    alerts: {
      title: 'Turn on Emergency Alerts',
      steps: [
        { page: 'home', tap: 'settings', say: 'Open Settings.' },
        { page: 'settings', scroll: 'notifications', tap: 'notifications', say: 'Scroll down and tap Notifications.' },
        { page: 'notif', scroll: 'gov', mark: 'gov', say: 'Scroll to the bottom, to Government Alerts.' },
        { page: 'notif', action: 'switches', say: 'AMBER, Emergency and Exercise Alert are on by default: keep them on. Turn on Test Alert to receive test broadcasts too.' },
      ],
      end: {
        q: 'You’re set.',
        note: 'Keep Emergency Alert on. After the next test, check History to see if your phone received it.',
        link: { href: '#/history?tier=Test+Alert', text: 'Open History' },
        options: [],
      },
    },
  },
};
/* ------------------------------------------------------------------ Xiaomi HyperOS 3 (dark, as supplied) */

const xIcon = (key, bg) => h('span', { class: 'gm-ico gm-ico--x', style: `background:${bg}` }, svg(ICONS[key] ? ICONS[key][0] : key));
const X_GLYPH = {
  updater: F('M12 4.5l6 6.5h-3.8V19H9.8v-8H6z'),
  mobile: S('M9 19V6M6.5 8.5L9 6l2.5 2.5M15 5v13M12.5 15.5L15 18l2.5-2.5', 2.2),
  inter: C(8.5, 10, 3, '#7b6cf6') + C(15.5, 11, 2, '#3ec46d') + C(10.5, 15.5, 1.8, '#ff6b6b'),
  hyperai: CS(12, 12, 6.5, 2.2, '#8a7cf8') + CS(12, 12, 3, 2, '#ff8a5c'),
  lock: F('M7 11h10a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1v-7a1 1 0 0 1 1-1z') + S('M9 11V8.5a3 3 0 0 1 6 0V11', 2),
  notifx: F('M6 6h9v3a3 3 0 0 0 3 3v6a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1z') + C(18, 6.5, 2.2),
  home: F('M12 4.5l7.5 6.5V19a1 1 0 0 1-1 1H14v-5h-4v5H5.5a1 1 0 0 1-1-1v-8z'),
  brush: F('M6 4h12v6H6z') + F('M10.5 10h3v9a1.5 1.5 0 0 1-3 0z'),
  finger: S('M8 17c-1-1.5-1.5-3.2-1.5-5a5.5 5.5 0 0 1 11 0v1.5M12 12v3c0 1.6.5 3 1.3 4.2M9.5 12a2.5 2.5 0 0 1 5 0v2.5', 1.6),
  safety: F('M12 4.5a6 6 0 0 1 6 6V17h1.2v2.5H4.8V17H6v-6.5a6 6 0 0 1 6-6z'),
  shield: F('M12 3.5l7 2.8V11c0 4.3-3 7.7-7 9-4-1.3-7-4.7-7-9V6.3z') + S('M9 11.8l2.2 2.2 4-4.2', 1.8).replaceAll('#fff', '#2fbf4f'),
  appsx: F('M12 3.5l7.4 4.25v8.5L12 20.5l-7.4-4.25v-8.5z') + C(12, 12, 2.6, '#2b7df5'),
};
const xi = (k, bg) => xIcon(X_GLYPH[k] || k, bg);

function xRow({ k, ico, bg, label, sub, value, toggle, chev = true }) {
  return h('div', { class: 'gm-row gm-xrow' + (ico ? '' : ' gm-row--plain'), dataset: k ? { k } : undefined },
    ico ? xi(ico, bg) : null,
    h('div', { class: 'gm-row-main' },
      h('div', { class: 'gm-row-text' }, h('span', { class: 'gm-row-label', text: label }), sub ? h('span', { class: 'gm-row-sub', text: sub }) : null),
      value ? h('span', { class: 'gm-row-val', text: value }) : null,
      toggle != null ? toggle : (chev ? CHEV() : null)));
}
const xBack = () => h('span', { class: 'gm-xback' }, svg(S('M19 12H5.5M11 6l-6 6 6 6', 1.8).replaceAll('#fff', 'currentColor')));

/** HyperOS page: arrow back, large left title that becomes a small bar title on scroll. */
function xPage({ title, back = true, center = false, content, cls = '' }) {
  const scroller = h('div', { class: 'gm-scroll' },
    title ? h('h2', { class: 'gm-xlarge', text: title }) : h('div', { class: 'gm-xspace' }),
    content, h('div', { class: 'gm-bottom-space' }));
  const bar = h('div', { class: 'gm-xbar' + (center ? ' gm-xbar--center' : '') }, back ? xBack() : null, h('span', { class: 'gm-bar-title', text: title || '' }));
  scroller.addEventListener('scroll', () => bar.classList.toggle('gm-bar--solid', scroller.scrollTop > 44));
  const el = h('div', { class: 'gm-page gm-xpage ' + cls }, scroller, bar);
  el.scroller = scroller;
  return el;
}

function xHome() {
  const folder = (k, label, colors) => h('div', { class: 'gm-tile', dataset: { k } },
    h('span', { class: 'gm-app gm-xfolder' }, colors.map((c) => h('i', { style: `background:${c}` }))),
    h('span', { class: 'gm-tile-label', text: label }));
  const app = (k, label, node) => h('div', { class: 'gm-tile', dataset: { k } }, node, label ? h('span', { class: 'gm-tile-label', text: label }) : null);
  const gallery = h('span', { class: 'gm-app gm-app--white' }, svg(['#ff9500', '#ffcc00', '#34c759', '#5ac8fa', '#0a84ff', '#af52de', '#ff2d55', '#ff3b30'].map((c, i) => `<ellipse cx="12" cy="7.5" rx="2.8" ry="4.6" fill="${c}" opacity=".9" transform="rotate(${i * 45} 12 12)"/>`).join(''), 'gm-app-g'));
  const settings = h('span', { class: 'gm-app', style: 'background:linear-gradient(#e5e5ea,#a8a8ad)' }, svg(GEAR('#3a3a3c').replace('stroke="#fff"', 'stroke="#3a3a3c"'), 'gm-app-g'));
  const phoneApp = h('span', { class: 'gm-app gm-app--white' }, svg(F('M7.2 4.5l2.4 2.9-1.4 2a10.5 10.5 0 0 0 6.4 6.4l2-1.4 2.9 2.4-1.4 2.4C11.5 19.6 4.4 12.5 4.8 5.9z', '#2b7df5'), 'gm-app-g'));
  const msg = h('span', { class: 'gm-app gm-app--white' }, svg(F('M12 5c4.4 0 8 2.8 8 6.3s-3.6 6.3-8 6.3c-1 0-2-.1-2.9-.4L5 19l1.2-3.4A6 6 0 0 1 4 11.3C4 7.8 7.6 5 12 5z', '#3a7ff6'), 'gm-app-g'));
  const browser = h('span', { class: 'gm-app gm-app--white' }, svg(C(12, 12, 8, '#3a7ff6') + F('M15.5 8.5l-2 5-5 2 2-5z', '#fff'), 'gm-app-g'));
  const cam = h('span', { class: 'gm-app', style: 'background:linear-gradient(#e5e5ea,#b8b8bd)' }, svg(F('M4 8h3l1.6-2.2h6.8L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z', '#1c1c1e') + C(12, 13, 3.8, '#3b3b7a') + C(12, 13, 2, '#14142e'), 'gm-app-g'));
  return h('div', { class: 'gm-page gm-home gm-xhome' },
    h('div', { class: 'gm-xdate' }, h('span', { text: 'Wednesday, Dec 2' }), h('span', { class: 'gm-xweather', text: '29°C' })),
    h('div', { class: 'gm-xsearch' }, h('b', { text: 'G' }), h('span')),
    h('div', { class: 'gm-grid' },
      folder('f1', 'Google', ['#ea4335', '#fbbc05', '#34a853', '#4285f4', '#ea4335', '#4285f4', '#fbbc05', '#34a853', '#4285f4']),
      folder('f2', 'System apps', ['#3a7ff6', '#fff', '#ffb020', '#2fbf4f', '#ffcc00', '#ff3b30', '#e5e5ea', '#1c1c1e', '#1c1c1e']),
      app('gallery', 'Gallery', gallery),
      app('settings', 'Settings', settings)),
    h('div', { class: 'gm-xchev' }, '⌃'),
    h('div', { class: 'gm-dock gm-xdock' }, app('phone', null, phoneApp), app('msg', null, msg), app('browser', null, browser), app('cam', null, cam)));
}

function xSettings() {
  return xPage({
    title: 'Settings', back: false, center: true,
    content: [
      h('div', { class: 'gm-xsearchbox' }, svg(CS(10.5, 10.5, 6, 1.8, 'currentColor') + S('M15 15l5 5', 1.8).replaceAll('#fff', 'currentColor')), h('span', { text: 'Search settings' })),
      group([
        xRow({ k: 'about', ico: 'about', bg: '#9aa3b0', label: 'About phone' }),
        xRow({ ico: 'updater', bg: '#2b7df5', label: 'System apps updater' }),
      ]),
      group([
        xRow({ ico: 'wifi', bg: '#2b7df5', label: 'Wi-Fi', value: 'On' }),
        xRow({ ico: 'bluetooth', bg: '#2b7df5', label: 'Bluetooth', value: 'Off' }),
        xRow({ ico: 'mobile', bg: '#2fbf4f', label: 'Mobile networks' }),
        xRow({ ico: 'inter', bg: '#fff', label: 'Interconnectivity' }),
        xRow({ ico: 'vpn', bg: '#2b7df5', label: 'VPN' }),
        xRow({ ico: 'hotspot', bg: '#9aa3b0', label: 'More connectivity options' }),
      ]),
      group([xRow({ ico: 'hyperai', bg: '#fff', label: 'Xiaomi HyperAI' })]),
      group([
        xRow({ ico: 'lock', bg: '#2fbf4f', label: 'Lock screen' }),
        xRow({ ico: 'notifx', bg: '#f5453d', label: 'Notifications & status bar' }),
        xRow({ ico: 'home', bg: '#2b7df5', label: 'Home screen' }),
        xRow({ ico: 'display', bg: '#ffb020', label: 'Display & brightness' }),
        xRow({ ico: 'sounds', bg: '#f5453d', label: 'Sound & vibration' }),
        xRow({ ico: 'brush', bg: '#7b6cf6', label: 'Personalization' }),
      ]),
      group([
        xRow({ ico: 'finger', bg: '#2fbf4f', label: 'Fingerprints, face data, and screen lock' }),
        xRow({ k: 'safety', ico: 'safety', bg: '#f5453d', label: 'Safety & emergency' }),
        xRow({ ico: 'shield', bg: '#2fbf4f', label: 'Security & privacy' }),
        xRow({ ico: 'appsx', bg: '#2b7df5', label: 'Apps' }),
        xRow({ ico: 'battery', bg: '#2fbf4f', label: 'Battery' }),
      ]),
      group([
        xRow({ ico: 'access', bg: '#2b7df5', label: 'Accessibility' }),
        xRow({ ico: 'location', bg: '#2b7df5', label: 'Additional settings' }),
      ]),
    ],
  });
}

function xAbout() {
  return xPage({
    title: '', cls: 'gm-xabout',
    content: [
      h('div', { class: 'gm-xbrand', dataset: { k: 'hyperos' } }, h('span', { class: 'gm-xword', text: 'Xiaomi HyperOS' }), h('span', { class: 'gm-xver', text: '3.0.305.0' })),
      group([
        xRow({ label: 'Device name', value: 'Xiaomi phone' }),
        xRow({ label: 'Storage', value: '120GB/256GB' }),
      ]),
      group([xRow({ label: 'OS version', value: '3.0.305.0', chev: false })]),
      group([xRow({ k: 'android', label: 'Android version', value: '16', chev: false })], 'androidv'),
      group([xRow({ label: 'Android security update', value: '2026-10-01', chev: false })]),
      group([xRow({ label: 'Detailed info and specs' })]),
    ],
  });
}

function xUpdater() {
  return xPage({
    title: '', cls: 'gm-xupd',
    content: [
      h('div', { class: 'gm-xbrand gm-xbrand--upd' }, h('span', { class: 'gm-xword', text: 'Xiaomi HyperOS' }), h('span', { class: 'gm-xver', text: 'New version available' })),
      h('div', { class: 'gm-xnotes' },
        h('b', { text: 'System' }),
        h('p', { text: 'Updated the security patch. Increased system security.' }),
        h('b', { class: 'gm-xatt', text: 'Attention' }),
        h('p', { text: '• System updates won’t delete any of your data, but it’s a good idea to back it up before updating, just in case.' })),
      h('div', { class: 'gm-swu-actions gm-xactions' }, h('span', { class: 'gm-xbtn', dataset: { k: 'download' }, text: 'Download update' })),
      h('div', { class: 'gm-swu-progress gm-xprog', hidden: true },
        h('span', { class: 'gm-prog-label', text: 'Downloading…' }),
        h('span', { class: 'gm-prog' }, h('i')),
        h('span', { class: 'gm-row-sub gm-prog-sub', text: 'Keep your phone charged.' })),
    ],
  });
}

function xSafety() {
  return xPage({
    title: 'Safety & emergency',
    content: [
      h('span', { class: 'gm-xchip' }, h('i'), 'Open Personal Safety'),
      ...[['Medical information', 'Name, blood type and more'], ['Emergency contacts', 'Add contacts'], ['Emergency SOS', 'On'], ['Emergency Location Service', 'On'], ['Crisis Alerts', null], ['Earthquake alerts', 'On'], ['Unknown tracker alerts', null], ['Silence notifications while driving', 'Off']]
        .map(([l, s]) => group([xRow({ label: l, sub: s })])),
      group([xRow({ k: 'wea', label: 'Wireless emergency alerts' })]),
      h('div', { class: 'gm-xspacer' }),
    ],
  });
}

function xWea() {
  const msw = (key) => h('span', { class: 'gm-msw gm-on', dataset: { k: key } });
  const r = (label, sub) => h('div', { class: 'gm-mrow' }, h('div', null, h('span', { class: 'gm-mrow-label', text: label }), sub ? h('span', { class: 'gm-mrow-sub', text: sub }) : null), msw(label));
  return xPage({
    title: 'Wireless emergency alerts', cls: 'gm-wea',
    content: [
      h('div', { class: 'gm-mallow', dataset: { k: 'allow' } }, h('span', { text: 'Allow alerts' }), msw('allow')),
      h('div', { class: 'gm-mhead', text: 'Alerts' }),
      h('div', { dataset: { k: 'types' } },
        r('Severe Alert', 'Severe threats to life and property'),
        r('Amber Alert', 'Missing person alerts'),
        r('Active Shooter Alert', 'Active shooter threats'),
        r('Test Alert', 'Receive carrier tests and monthly tests from the safety alert system'),
        r('Exercise Alert', 'Receive notifications on exercises conducted'),
        r('Informational - All Clear Alert', 'Receive all clear alert notifications')),
      h('div', { class: 'gm-mrow gm-mrow--link' }, h('span', { class: 'gm-mrow-label', text: 'Emergency alert history' })),
    ],
  });
}

const XIAOMI = {
  skin: 'xiaomi',
  pages: { home: xHome, settings: xSettings, about: xAbout, updater: xUpdater, safety: xSafety, wea: xWea },
  start: {
    q: 'Do you know which Android version your phone is on?',
    note: 'MySiren alerts need Android 12 or later.',
    options: [
      { label: 'No, show me how to check', go: 'check' },
      { label: 'Yes, Android 12 or newer', go: 'alerts' },
      { label: 'Yes, older than Android 12', go: 'update' },
    ],
  },
  demos: {
    check: {
      title: 'Check your Android version',
      steps: [
        { page: 'home', tap: 'settings', say: 'Open Settings.' },
        { page: 'settings', tap: 'about', say: 'Tap About phone, at the top.' },
        { page: 'about', scroll: 'androidv', mark: 'androidv', say: 'Android version shows your version. Only the first number counts, e.g. 16. (OS version is the HyperOS version, not the Android one.)' },
      ],
      end: {
        q: 'What does Android version show?',
        options: [
          { label: '12 or higher', go: 'alerts' },
          { label: '11 or lower', go: 'update', at: 2 },
        ],
      },
    },
    update: {
      title: 'Update your phone',
      steps: [
        { page: 'home', tap: 'settings', say: 'Open Settings.' },
        { page: 'settings', tap: 'about', say: 'Tap About phone.' },
        { page: 'about', tap: 'hyperos', say: 'Tap the Xiaomi HyperOS banner to check for updates.' },
        { page: 'updater', tap: 'download', say: 'If an update is available, tap Download update. Connect to Wi-Fi and a charger first.' },
        { page: 'updater', action: 'download', say: 'Wait for the download. Your phone restarts by itself to install it.' },
      ],
      end: {
        q: 'After it restarts, check Wireless emergency alerts.',
        note: 'No update offered and still below Android 12? Your phone may be too old to receive MySiren alerts.',
        options: [{ label: 'Next: check Wireless emergency alerts', go: 'alerts' }],
      },
    },
    alerts: {
      title: 'Check Wireless emergency alerts',
      steps: [
        { page: 'home', tap: 'settings', say: 'Open Settings.' },
        { page: 'settings', scroll: 'safety', tap: 'safety', say: 'Scroll down and tap Safety & emergency.' },
        { page: 'safety', scroll: 'wea', tap: 'wea', say: 'Scroll to the bottom and tap Wireless emergency alerts.' },
        { page: 'wea', mark: 'allow', say: 'Make sure Allow alerts is on.' },
        { page: 'wea', scroll: 'types', mark: 'types', say: 'Check that every alert type is on, especially Severe, Test and Exercise Alert. Tap any switch that is off.' },
      ],
      end: {
        q: 'You’re set.',
        note: 'Emergency alert history, at the bottom of this page, lists alerts your phone received. After the next test, compare it with History.',
        link: { href: '#/history?tier=Test+Alert', text: 'Open History' },
        options: [],
      },
    },
  },
};

IPHONE.pages = PAGES;
const TREES = { iphone: IPHONE, xiaomi: XIAOMI };

/* ------------------------------------------------------------------ player */

const easeInOut = (t) => (t < .5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

function ensureCss() {
  if (document.querySelector('link[data-gm-css]')) return;
  const href = new URL('../css/guide-mockup.css', import.meta.url).href;
  document.head.append(h('link', { rel: 'stylesheet', href, 'data-gm-css': true }));
}

/** The interactive guide for a brand, or null if it has none. */
export function phoneWalkthrough(brand, opts = {}) {
  const tree = TREES[brand];
  if (!tree) return null;
  ensureCss();

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let timers = [];
  let frame = 0;
  const later = (fn, ms) => timers.push(setTimeout(fn, reduced ? 0 : ms));
  const stop = () => { timers.forEach(clearTimeout); timers = []; cancelAnimationFrame(frame); };

  const stage = h('div', { class: 'gm-stage' });
  const screen = h('div', { class: 'gm-screen' }, stage, statusBar(), h('div', { class: 'gm-island' }), h('div', { class: 'gm-homebar' }));
  const phone = h('div', { class: `gm-phone gm--${tree.skin}`, 'aria-hidden': 'true' }, screen);
  const panel = h('div', { class: 'gm-panel' });
  const root = h('div', { class: 'gm' }, panel, phone);

  let demo = null; let demoKey = ''; let i = 0; let current = null; let trail = [];

  // Stop timers when the guide leaves the page.
  const gone = new MutationObserver(() => { if (!root.isConnected) { stop(); gone.disconnect(); } });
  queueMicrotask(() => root.parentNode && gone.observe(document.body, { childList: true, subtree: true }));

  function optionButtons(opts) {
    return h('div', { class: 'gm-options' }, opts.map((o) => h('button', {
      class: 'gm-option', type: 'button',
      on: { click: () => startDemo(o.go, o.at || 0) },
    }, o.label)));
  }
  // Start over: back to this brand's first question. Not <brand>?: back to "Which phone do you have?".
  const startOver = (atStart = false) => h('div', { class: 'gm-links' },
    atStart ? null : h('button', { class: 'gm-restart', type: 'button', on: { click: showStart } }, '↺ Start over'),
    opts.restart ? h('button', { class: 'gm-restart', type: 'button', on: { click: () => { stop(); opts.restart(); } } }, `Not ${opts.label || 'this phone'}?`) : null);

  function question(...body) {
    stop();
    demo = null; trail = [];
    phone.hidden = true;
    root.classList.add('gm--question');
    panel.replaceChildren(...body.filter(Boolean));
  }

  function showStart() {
    const m = tree.model;
    if (!m) { showVersion(); return; }
    question(
      h('h3', { class: 'gm-q', text: m.q }),
      m.note ? h('p', { class: 'gm-note', text: m.note }) : null,
      h('div', { class: 'gm-options' }, m.options.map((o) => h('button', {
        class: 'gm-option', type: 'button',
        on: { click: () => (o.ok ? showVersion() : question(
          h('h3', { class: 'gm-q', text: m.unsupported.q }),
          h('p', { class: 'gm-note', text: m.unsupported.note }),
          startOver())) },
      }, o.label))),
      startOver(true));
  }

  function showVersion() {
    question(
      h('h3', { class: 'gm-q', text: tree.start.q }),
      tree.start.note ? h('p', { class: 'gm-note', text: tree.start.note }) : null,
      optionButtons(tree.start.options),
      startOver(!tree.model));
  }

  function startDemo(key, at) {
    stop();
    demoKey = key; demo = tree.demos[key];
    trail.push(demo.title);
    phone.hidden = false;
    root.classList.remove('gm--question');
    stage.replaceChildren(); current = null;
    go(at, false);
  }

  function shell(body) {
    panel.replaceChildren(
      trail.length > 1 ? h('div', { class: 'gm-trail' }, trail.map((t, n) => h('span', { class: n === trail.length - 1 ? 'on' : '', text: t }))) : '',
      ...body.filter(Boolean),
      startOver());
  }

  function go(n, animate = true) {
    stop();
    i = n;
    const step = demo.steps[i];
    const last = i === demo.steps.length - 1;
    showPage(step, animate);
    const caption = h('p', { class: 'gm-caption', 'aria-live': 'polite', text: step.say });
    const nav = h('div', { class: 'gm-nav' },
      h('button', { class: 'btn btn-sm', type: 'button', disabled: i === 0, on: { click: () => go(i - 1, false) } }, '‹ Back'),
      h('span', { class: 'gm-count', text: `Step ${i + 1} of ${demo.steps.length}` }),
      last ? null : h('button', { class: 'btn btn-sm', type: 'button', on: { click: () => advance() } }, 'Next ›'));
    const end = last ? h('div', { class: 'gm-end' },
      h('h3', { class: 'gm-q', text: demo.end.q }),
      demo.end.note ? h('p', { class: 'gm-note', text: demo.end.note }) : null,
      demo.end.link ? h('p', null, h('a', { href: demo.end.link.href, text: demo.end.link.text + ' ›' })) : null,
      optionButtons(demo.end.options)) : null;
    shell([h('h3', { class: 'gm-demo-title', text: demo.title }), caption, nav, end]);
  }

  /** Tap feedback on the current target, then the next step. */
  function advance() {
    const step = demo.steps[i];
    const t = step.tap && current && current.querySelector(`[data-k="${step.tap}"]`);
    if (t) { t.classList.add('gm-pressed'); later(() => go(i + 1), 180); } else go(i + 1);
  }

  function showPage(step, animate) {
    const prev = demo.steps[i - 1];
    const samePage = animate && current && prev && prev.page === step.page;
    if (!samePage) {
      const next = tree.pages[step.page]();
      if (animate && current && !reduced) {
        const old = current;
        const kind = prev && prev.page === 'home' ? 'zoom' : 'push';
        next.classList.add(`gm-${kind}-in`);
        old.classList.add(`gm-${kind}-out`);
        later(() => old.remove(), 450);
        stage.append(next);
      } else {
        stage.replaceChildren(next);
      }
      current = next;
      screen.classList.toggle('gm-screen--dark', tree.skin === 'xiaomi' || step.page === 'home');
    }
    const pg = current;
    const delay = samePage || !animate ? 150 : 480;
    // Back and jumps land on the end state of the step's scroll, without playing it.
    if (step.scroll) later(() => scrollTo(pg, step.scroll, animate), delay);
    const after = delay + (step.scroll && animate ? 1100 : 0);
    later(() => highlight(pg, step), after);
    if (step.action === 'switches') later(() => flipSwitches(pg), after);
    if (step.action === 'download') later(() => download(pg), after);
    if (!samePage && !step.scroll && pg.scroller && step.page === 'notif') pg.scroller.scrollTop = 0;
  }

  function scrollTo(pg, key, animate) {
    const sc = pg.scroller;
    const el = pg.querySelector(`[data-k="${key}"]`);
    if (!sc || !el) return;
    const top = el.getBoundingClientRect().top - sc.getBoundingClientRect().top + sc.scrollTop;
    const target = Math.max(0, Math.min(sc.scrollHeight - sc.clientHeight, top - sc.clientHeight * .42));
    if (!animate || reduced) { sc.scrollTop = target; return; }
    const from = sc.scrollTop; const dist = target - from;
    const dur = Math.min(1000, 350 + Math.abs(dist) * .6);
    const t0 = performance.now();
    const tick = (t) => {
      const p = Math.min(1, (t - t0) / dur);
      sc.scrollTop = from + dist * easeInOut(p);
      if (p < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
  }

  function highlight(pg, step) {
    pg.querySelectorAll('.gm-target, .gm-mark').forEach((e) => e.classList.remove('gm-target', 'gm-mark'));
    if (step.tap) {
      const t = pg.querySelector(`[data-k="${step.tap}"]`);
      if (t) {
        t.classList.add('gm-target');
        t.onclick = () => { if (demo.steps[i] === step) advance(); };
      }
    }
    if (step.mark) {
      const m = pg.querySelector(`[data-k="${step.mark}"]`);
      if (m) m.classList.add('gm-mark');
    }
  }

  function flipSwitches(pg) {
    ['Test Alert'].forEach((k, n) => {
      later(() => pg.querySelector(`.gm-sw[data-k="${k}"]`)?.classList.add('gm-on'), 350 + n * 550);
    });
  }

  function download(pg) {
    const actions = pg.querySelector('.gm-swu-actions');
    const prog = pg.querySelector('.gm-swu-progress');
    if (!actions || !prog) return;
    actions.hidden = true; prog.hidden = false;
    const bar = prog.querySelector('.gm-prog i');
    const label = prog.querySelector('.gm-prog-label');
    const sub = prog.querySelector('.gm-prog-sub');
    bar.style.width = '0%';
    later(() => { bar.style.width = '100%'; }, 100);
    later(() => { label.textContent = 'Preparing Update…'; sub.textContent = tree.skin === 'ios' ? 'Your iPhone will restart to install it.' : 'Your phone will restart to install it.'; }, 2600);
  }

  showStart();
  return root;
}
