// Interactive phone guide (Guide page). Short demos played on a drawn phone, one tree of demos per brand.
// The questions that pick a demo (phone, model, OS version) live in js/pages/guide.js.
// Drawn to look like the real OS, with nothing personal: built-in apps only, no names. The iPhone shows the
// visitor's own time, date and battery, and the weather near the Cloudflare data centre that served the page.
// See docs/GUIDE-MOCKUPS.md before adding a brand. No innerHTML: SVG goes through DOMParser.
import { h } from './util.js';
import { tIn, phoneLocale, intlTag } from './i18n.js';

// Each phone shows the visitor's language only once it is translated from real screenshots in that language
// (LOCALES[…].phones in js/i18n.js); otherwise the whole phone, screens and narration, stays in English.
// t() here finds the phone from the key (ui.<skin>.*, demo.<skin>.*, ui.date.<skin>); keys several phones share
// (ui.wea.*, ui.city.*) pass the phone as the third argument, and without one they stay in English.
const SKIN_OF = /^(?:ui|demo)\.(?:date\.)?(ios|samsung|xiaomi|aosp)\b/;
const t = (key, params, skin) => tIn(phoneLocale(skin || SKIN_OF.exec(key)?.[1]), key, params);

/* ------------------------------------------------------------------ helpers */

const NS = 'http://www.w3.org/2000/svg';
const parser = new DOMParser();
/** Static SVG markup (written here, never from data) to an element. */
function svg(markup, cls = '', vb = '0 0 24 24') {
  const doc = parser.parseFromString(`<svg xmlns="${NS}" viewBox="${vb}" class="${cls}">${markup}</svg>`, 'image/svg+xml');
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
  touchid: [S('M7.5 9.5a5 5 0 0 1 9 1.5v2M5.5 12.5V11a6.5 6.5 0 0 1 11-4.7M9.5 19.5c1-1.8 1.5-3.7 1.5-6.5a1 1 0 0 1 2 0c0 3.2-.6 5.5-1.8 7.6M14.5 19.8c.6-1.5.9-3.2 1-5M7.5 17.5c.8-1.4 1.2-2.8 1.2-4.5', 1.3).replaceAll('#fff', '#ff375f'), '#fff'],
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

/* ------------------------------------------------------------------ live details: time, date, battery, weather */

// 12- or 24-hour clock, as the visitor's device prefers. The 12-hour iOS status bar shows no AM/PM.
const HOUR12 = (() => { try { return new Intl.DateTimeFormat(undefined, { hour: 'numeric' }).resolvedOptions().hour12 !== false; } catch { return true; } })();
// Weekday and month names come from Intl in the phone's language (phoneLocale): the 'ios' tag on the iPhone, 'android'
// on the Android phones (en-GB and en-US for English, as each phone writes them). The order of the parts comes from
// the catalogue (ui.date.*), so a language can rearrange them.
const dtfs = new Map();
function dname(d, opt, skin, kind = skin === 'ios' ? 'ios' : 'android') {
  const loc = intlTag(phoneLocale(skin), kind);
  const k = loc + JSON.stringify(opt);
  if (!dtfs.has(k)) dtfs.set(k, new Intl.DateTimeFormat(loc, opt));
  return dtfs.get(k).format(d);
}
/** Short weekday ("Thu"), on the iPhone's and Samsung's calendar icons (both written as en-GB in English). */
const dow = (d, skin) => dname(d, { weekday: 'short' }, skin, 'ios');
/** The iPhone calendar widget's weekday, in capitals ("THURSDAY"). */
const weekdayCaps = (d) => dname(d, { weekday: 'long' }, 'ios').toLocaleUpperCase(intlTag(phoneLocale('ios'), 'ios'));
/** The phone an element is drawn on, from its gm--<skin> class. */
const skinOf = (el) => /\bgm--(\w+)/.exec(el.closest('[class*="gm--"]')?.className || '')?.[1];
function clockText(d = new Date()) {
  const m = String(d.getMinutes()).padStart(2, '0');
  return HOUR12 ? `${d.getHours() % 12 || 12}:${m}` : `${String(d.getHours()).padStart(2, '0')}:${m}`;
}

let batt = null; // BatteryManager, where the browser offers one (Chromium). Safari and Firefox don't.
let battAsked = false;
const liveRoots = new Set();
let liveTimer = 0;

/** Fill every [data-live] element in root: time, day, date and battery. skin: the phone, for a page not yet on it. */
function paintLive(root, skin) {
  const d = new Date();
  root.querySelectorAll('[data-live]').forEach((el) => {
    const k = el.dataset.live;
    if (k === 'time') el.textContent = clockText(d);
    else if (k === 'dow') el.textContent = dow(d, skinOf(el) || skin);
    else if (k === 'weekday') el.textContent = weekdayCaps(d);
    else if (k === 'date') el.textContent = String(d.getDate());
    else if (k === 'xdate') el.textContent = xDate(d);
    else if (k === 'sdate') el.textContent = sDate(d);
    else if (k === 'glance') el.textContent = aDate(d);
    else if (k === 'batpct') el.textContent = batt ? `${Math.round(batt.level * 100)}%` : '';
    else if (k === 'bat') {
      const lvl = batt ? Math.round(batt.level * 100) : null;
      el.style.setProperty('--lvl', `${lvl ?? 100}%`);
      el.classList.toggle('gm-bat--low', lvl !== null && lvl <= 20);
      el.classList.toggle('gm-bat--nolvl', lvl === null);
      const n = el.querySelector('.gm-bat-n');
      if (n) n.textContent = lvl === null ? '' : el.classList.contains('gm-bat--se') ? `${lvl}%` : String(lvl);
    }
  });
}

/** Keep the time, date and battery in root current, once a second, until the returned function is called. */
export function startLive(root) {
  liveRoots.add(root);
  paintLive(root);
  if (!liveTimer) liveTimer = setInterval(() => liveRoots.forEach((r) => { if (r.isConnected) paintLive(r); }), 1000);
  if (!battAsked) {
    battAsked = true;
    navigator.getBattery?.().then((b) => {
      batt = b;
      const all = () => liveRoots.forEach(paintLive);
      b.addEventListener('levelchange', all);
      all();
    }).catch(() => { /* no battery info: a full battery with no number */ });
  }
  return () => {
    liveRoots.delete(root);
    if (!liveRoots.size) { clearInterval(liveTimer); liveTimer = 0; }
  };
}

// Weather near the Cloudflare data centre that served the page (/cdn-cgi/trace gives its airport code), else
// Kuala Lumpur. No browser geolocation. Weather data: Open-Meteo (no key; credited on the About page).
// Each city's name is ui.city.<colo> in the mockup catalogue.
const MY_COLOS = {
  KUL: [3.139, 101.687], JHB: [1.493, 103.741], PEN: [5.414, 100.329], KCH: [1.553, 110.359], BKI: [5.980, 116.074],
};
const cityName = (colo, skin) => t('ui.city.' + colo, null, skin);
let weatherP = null;
function loadWeather() {
  if (weatherP) return weatherP;
  weatherP = (async () => {
    let place = 'KUL';
    try {
      // Off Cloudflare (local preview) this path returns the app page instead, so check the body, not the status.
      const t = await (await fetch('/cdn-cgi/trace', { cache: 'no-store' })).text();
      const colo = /^colo=([A-Z]{3})$/m.exec(t)?.[1];
      const loc = /^loc=([A-Z]{2})$/m.exec(t)?.[1];
      if (loc === 'MY' && MY_COLOS[colo]) place = colo;
    } catch { /* Kuala Lumpur */ }
    const city = place; const [lat, lon] = MY_COLOS[place];
    try {
      const ctl = new AbortController();
      const to = setTimeout(() => ctl.abort(), 6000);
      const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code,is_day&daily=temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=1`, { signal: ctl.signal });
      clearTimeout(to);
      const j = await r.json();
      return { city, temp: Math.round(j.current.temperature_2m), code: j.current.weather_code, day: j.current.is_day === 1,
        hi: Math.round(j.daily.temperature_2m_max[0]), lo: Math.round(j.daily.temperature_2m_min[0]) };
    } catch { return { city }; }
  })();
  return weatherP;
}

/** WMO weather code to the iOS wording and an icon key. */
function wx(code, day) {
  const w = (k, ico) => [t('ui.ios.wx.' + k), ico];
  if (code === 0) return day ? w('sunny', 'sun') : w('clear', 'moon');
  if (code === 1) return day ? w('mostly_sunny', 'sun') : w('mostly_clear', 'moon');
  if (code === 2) return w('partly_cloudy', day ? 'partsun' : 'partmoon');
  if (code === 45 || code === 48) return w('foggy', 'fog');
  if (code >= 51 && code <= 57) return w('drizzle', 'rain');
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) return w(code === 65 || code === 82 ? 'heavy_rain' : code >= 80 ? 'showers' : 'rain', 'rain');
  if (code >= 95) return w('thunderstorms', 'storm');
  return w('cloudy', 'cloud');
}
const CLOUD = (c = '#fff', t = '') => `<path d="M7 19a4 4 0 0 1-.4-8 5.6 5.6 0 0 1 10.8-1.2A4.6 4.6 0 0 1 17.5 19z" fill="${c}" ${t}/>`;
const SUNG = (cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#ffd60a"/>`;
const WX_ICON = {
  sun: SUNG(12, 12, 5) + S('M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6', 1.8).replaceAll('#fff', '#ffd60a'),
  moon: F('M15.5 3.5a8.5 8.5 0 1 0 5 13.6A7.5 7.5 0 0 1 15.5 3.5z'),
  partsun: SUNG(9, 8.5, 4.2) + CLOUD('#fff', 'transform="translate(2 2) scale(.9)"'),
  partmoon: F('M11 2.8a5.5 5.5 0 1 0 3.3 8.8A4.9 4.9 0 0 1 11 2.8z') + CLOUD('#fff', 'transform="translate(2 2) scale(.9)"'),
  cloud: CLOUD(),
  fog: CLOUD('#fff', 'transform="translate(0 -3)"') + S('M5 19.5h14M7 22h10', 1.6),
  rain: CLOUD('#fff', 'transform="translate(0 -3)"') + S('M8 18.5l-1 2.5M12 18.5l-1 2.5M16 18.5l-1 2.5', 1.6).replaceAll('#fff', '#5ac8fa'),
  storm: CLOUD('#fff', 'transform="translate(0 -3)"') + F('M12.5 15.5l-3 4.5h2.5l-1 3.5 3.5-5h-2.5l1.2-3z', '#ffd60a'),
};

/* ------------------------------------------------------------------ iOS pages */

const SIG = () => svg('<rect x="1" y="15" width="3.6" height="5" rx="1"/><rect x="6.4" y="12" width="3.6" height="8" rx="1"/><rect x="11.8" y="8.5" width="3.6" height="11.5" rx="1"/><rect x="17.2" y="5" width="3.6" height="15" rx="1"/>', 'gm-sb-sig');
const WIFI = () => svg('<path d="M12 19.5l-3.3-3.6a4.8 4.8 0 0 1 6.6 0zM5.3 12.4a9.6 9.6 0 0 1 13.4 0l-2 2.1a6.8 6.8 0 0 0-9.4 0zM1.8 8.8a14.6 14.6 0 0 1 20.4 0l-2 2.1a11.8 11.8 0 0 0-16.4 0z"/>', 'gm-sb-wifi');

/**
 * Status bar: the visitor's time and battery (see startLive). v.se: the iPhone SE layout, with the carrier, signal
 * and Wi-Fi on the left, the time in the middle, and the battery percentage outside the icon. v.pct: the percentage
 * beside an outlined icon (HyperOS). v.wifiFirst: Wi-Fi before signal (One UI).
 */
function statusBar(v = {}) {
  const time = h('span', { class: 'gm-time', text: clockText(), dataset: { live: 'time' } });
  if (v.se) {
    return h('div', { class: 'gm-status gm-status--se' },
      h('span', { class: 'gm-sb-left' }, h('span', { class: 'gm-sb-dots' }, h('i'), h('i'), h('i'), h('i')), h('span', { class: 'gm-sb-carrier', text: t('ui.ios.carrier') }), WIFI()),
      time,
      h('span', { class: 'gm-sb-right' }, battery(true)));
  }
  return h('div', { class: 'gm-status' }, time,
    h('span', { class: 'gm-sb-right' }, ...(v.wifiFirst ? [WIFI(), SIG()] : [SIG(), WIFI()]), battery(!!v.pct)));
}

/** Battery: the real level where the browser shares it, else a full battery with no number. */
function battery(se) {
  const n = h('span', { class: 'gm-bat-n' });
  const ico = h('span', { class: 'gm-bat-ico' }, h('i'), se ? null : n);
  return h('span', { class: 'gm-bat' + (se ? ' gm-bat--se' : ''), dataset: { live: 'bat' } }, se ? n : null, ico);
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
    search ? h('div', { class: 'gm-search' }, svg(CS(10.5, 10.5, 6, 2.2, 'currentColor') + S('M15 15l5 5', 2.4).replaceAll('#fff', 'currentColor')), h('span', { text: t('ui.ios.search') }),
      svg(S('M12 3.5a2.5 2.5 0 0 1 2.5 2.5v5a2.5 2.5 0 0 1-5 0V6A2.5 2.5 0 0 1 12 3.5zM7 11a5 5 0 0 0 10 0M12 16v4', 1.8).replaceAll('#fff', 'currentColor'))) : null);
  el.scroller = scroller;
  return el;
}

// Home screen app tiles: built-in apps only, drawn full-bleed on a 60×60 grid (iOS 26+ look).
let gid = 0;
const lg = (stops, x2 = 0, y2 = 1) => { const id = `gmg${++gid}`; return [id, `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`]; };
const rg = (stops, cx = .5, cy = .5, r = .5) => { const id = `gmg${++gid}`; return [id, `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</radialGradient>`]; };
const tile = (markup, bg = '') => h('span', { class: 'gm-app', style: bg || null }, svg(markup, 'gm-app-full', '0 0 60 60'));
const bgRect = (fill) => `<rect width="60" height="60" fill="${fill}"/>`;

/** Clock face whose hands turn with the real time. CSS spins each hand; a negative delay sets it to now. */
function clockIcon() {
  const d = new Date();
  const s = d.getSeconds() + d.getMilliseconds() / 1000;
  const m = d.getMinutes() * 60 + s;
  const hr = (d.getHours() % 12) * 3600 + m;
  const ticks = Array.from({ length: 60 }, (_, n) => {
    const big = n % 5 === 0;
    return `<line x1="30" y1="${big ? 5.5 : 5.5}" x2="30" y2="${big ? 10 : 7.6}" stroke="${big ? '#1c1c1e' : '#9a9aa0'}" stroke-width="${big ? 1.3 : .5}" transform="rotate(${n * 6} 30 30)"/>`;
  }).join('');
  const num = (t, x, y) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="-apple-system,'SF Pro Text','Segoe UI',sans-serif" font-size="7" font-weight="500" fill="#1c1c1e">${t}</text>`;
  const hand = (cls, deg, dur, delay, body) => `<g class="gm-hand gm-hand--${cls}" style="transform:rotate(${deg}deg);animation-duration:${dur}s;animation-delay:-${delay}s">${body}</g>`;
  return tile(bgRect('#fff') + ticks + num(12, 30, 17.5) + num(3, 46, 32.5) + num(6, 30, 48) + num(9, 14, 32.5)
    + hand('h', hr / 120, 43200, hr, '<rect x="28.7" y="17" width="2.6" height="15" rx="1.3" fill="#1c1c1e"/>')
    + hand('m', m / 10, 3600, m, '<rect x="29" y="9.5" width="2" height="22.5" rx="1" fill="#1c1c1e"/>')
    + hand('s', s * 6, 60, s, '<rect x="29.6" y="7" width=".8" height="29" fill="#ff9500"/><circle cx="30" cy="30" r="1.6" fill="#ff9500"/>')
    + '<circle cx="30" cy="30" r=".6" fill="#fff"/>');
}

const APP = {
  phone: () => { const [g, d] = lg([[0, '#74ea84'], [1, '#26b947']]); return tile(`<defs>${d}</defs><rect width="60" height="60" fill="url(#${g})"/><path transform="translate(12.5 12.5) scale(1.45)" d="M7.2 4.5l2.4 2.9-1.4 2a10.5 10.5 0 0 0 6.4 6.4l2-1.4 2.9 2.4-1.4 2.4C11.5 19.6 4.4 12.5 4.8 5.9z" fill="#fff"/>`); },
  messages: () => { const [g, d] = lg([[0, '#74ea84'], [1, '#26b947']]); return tile(`<defs>${d}</defs><rect width="60" height="60" fill="url(#${g})"/><ellipse cx="30" cy="28.5" rx="19" ry="15.5" fill="#fff"/><path d="M15.5 45.5c3.6-1.2 6-3.2 7.4-5.8l4.6 2.2c-3 2.6-7.2 3.8-12 3.6z" fill="#fff"/>`); },
  calendar: () => h('span', { class: 'gm-app gm-app--white' },
    h('span', { class: 'gm-cal-day', dataset: { live: 'dow' }, text: dow(new Date(), 'ios') }),
    h('span', { class: 'gm-cal-num', dataset: { live: 'date' }, text: String(new Date().getDate()) })),
  clock: clockIcon,
  photos: () => tile(bgRect('#fff') + ['#f99d1c', '#fcd116', '#9fd357', '#43be6a', '#35b5e8', '#3c78ef', '#9d63d8', '#ef4f79']
    .map((c, n) => `<ellipse cx="30" cy="17.5" rx="6.4" ry="11.2" fill="${c}" opacity=".82" style="mix-blend-mode:multiply" transform="rotate(${n * 45} 30 30)"/>`).join('')),
  camera: () => { const [g, d] = lg([[0, '#ececef'], [1, '#a3a3a9']]); const [l, ld] = rg([[0, '#4a64c8'], [.55, '#1a2050'], [1, '#07080f']], .45, .4, .6);
    return tile(`<defs>${d}${ld}</defs><rect width="60" height="60" fill="url(#${g})"/><circle cx="30" cy="30" r="19" fill="#2c2c2e"/><circle cx="30" cy="30" r="17" fill="#48484a"/><circle cx="30" cy="30" r="13.5" fill="url(#${l})"/><ellipse cx="26" cy="25" rx="3.6" ry="2.4" fill="#fff" opacity=".75"/><circle cx="34" cy="35" r="2" fill="#7f9cff" opacity=".6"/>`); },
  notes: () => { const [g, d] = lg([[0, '#ffe066'], [1, '#f6c400']]);
    return tile(`<defs>${d}</defs><rect width="60" height="60" fill="#fdfdfd"/><rect width="60" height="17" fill="url(#${g})"/><line x1="4" y1="20" x2="56" y2="20" stroke="#c7c7cc" stroke-width="1" stroke-dasharray="1 2"/><path d="M4 31h52M4 41h52M4 51h52" stroke="#d8d8dc" stroke-width="1"/>`); },
  reminders: () => tile(bgRect('#fff') + [['#0a84ff', 16], ['#ff3b30', 30], ['#ff9500', 44]].map(([c, y]) => `<circle cx="13.5" cy="${y}" r="5" fill="#fff" stroke="${c}" stroke-width="1.6"/><circle cx="13.5" cy="${y}" r="2.8" fill="${c}"/><line x1="23" y1="${y}" x2="52" y2="${y}" stroke="#d1d1d6" stroke-width="1.2"/>`).join('')),
  safari: () => { const [g, d] = rg([[0, '#28d2ff'], [1, '#1c6cf0']], .5, .4, .6);
    const ticks = Array.from({ length: 36 }, (_, n) => `<line x1="30" y1="10" x2="30" y2="${n % 9 === 0 ? 13.5 : 12}" stroke="#fff" stroke-width=".7" transform="rotate(${n * 10} 30 30)"/>`).join('');
    return tile(`<defs>${d}</defs><rect width="60" height="60" fill="#fff"/><circle cx="30" cy="30" r="22" fill="url(#${g})"/>${ticks}<path d="M41 19L32.2 32.2 27.8 27.8z" fill="#ff3b30"/><path d="M19 41l8.8-13.2 4.4 4.4z" fill="#fff"/>`); },
  mail: () => { const [g, d] = lg([[0, '#2bb0ff'], [1, '#1366f0']]);
    return tile(`<defs>${d}</defs><rect width="60" height="60" fill="url(#${g})"/><rect x="9" y="17" width="42" height="27" rx="3.5" fill="#fff"/><path d="M10 18.5l20 14.5 20-14.5" fill="none" stroke="#b9d2f5" stroke-width="1.6"/>`); },
  maps: () => tile(`<rect width="60" height="60" fill="#f1eee4"/><path d="M36 0h24v24c-9 0-17-6-24-24z" fill="#9edb84"/><path d="M0 44l18 16H0z" fill="#f3a7c6"/><path d="M38 60l22-22v22z" fill="#f6cf49"/><path d="M20 0v60" stroke="#3b8bf6" stroke-width="7"/><path d="M0 30h60" stroke="#fff" stroke-width="3"/><circle cx="34" cy="33" r="10" fill="#fff"/><circle cx="34" cy="33" r="7.8" fill="#1f7cf5"/><path d="M34 27.5l4 9-4-2-4 2z" fill="#fff"/>`),
  wallet: () => tile(`<rect width="60" height="60" fill="#121212"/>` + [['#3478f6', 11], ['#ffcc00', 16], ['#34c759', 21], ['#ff6b3d', 26]].map(([c, y]) => `<rect x="9" y="${y}" width="42" height="12" rx="3" fill="${c}"/>`).join('') + `<path d="M9 31h14c2 0 3 4 7 4s5-4 7-4h14v14a3 3 0 0 1-3 3H12a3 3 0 0 1-3-3z" fill="#ebdccb"/>`),
  appstore: () => { const [g, d] = lg([[0, '#1cb8ff'], [1, '#0a5ff0']]);
    return tile(`<defs>${d}</defs><rect width="60" height="60" fill="url(#${g})"/><g stroke="#fff" stroke-width="4.6" stroke-linecap="round"><path d="M33.5 15L20 39M26.5 15L40 39M15 33.5h30"/></g>`); },
  settings: () => { const [g, d] = lg([[0, '#d9d9de'], [1, '#8c8c92']]);
    const spokes = [0, 120, 240].map((r) => `<rect x="28.8" y="19" width="2.4" height="11" rx="1.2" fill="#55555a" transform="rotate(${r} 30 30)"/>`).join('');
    return tile(`<defs>${d}</defs><rect width="60" height="60" fill="url(#${g})"/><circle cx="30" cy="30" r="20" fill="none" stroke="#5f5f64" stroke-width="5.5" stroke-dasharray="3.3 2.45"/><circle cx="30" cy="30" r="17.4" fill="#6e6e73"/><circle cx="30" cy="30" r="15" fill="#c9c9ce"/><circle cx="30" cy="30" r="12.5" fill="none" stroke="#8e8e93" stroke-width="2.4" stroke-dasharray="1.6 1.2"/>${spokes}<circle cx="30" cy="30" r="3.6" fill="#55555a"/><circle cx="30" cy="30" r="1.4" fill="#c9c9ce"/>`); },
  weather: () => { const [g, d] = lg([[0, '#2a86f2'], [1, '#7cc3fb']]); const [sg, sd] = rg([[0, '#fff3a0'], [1, '#ffcc00']]);
    return tile(`<defs>${d}${sd}</defs><rect width="60" height="60" fill="url(#${g})"/><circle cx="23" cy="22" r="9.5" fill="url(#${sg})"/><path d="M19 46a7 7 0 0 1-.8-14 10 10 0 0 1 19.3-2.4A8.3 8.3 0 0 1 39.5 46z" fill="#fff"/>`); },
  music: () => { const [g, d] = lg([[0, '#ff6c82'], [1, '#f9223c']]);
    return tile(`<defs>${d}</defs><rect width="60" height="60" fill="url(#${g})"/><path transform="translate(7 7) scale(1.9)" d="M9.5 6.5l8-1.8v10.3a2.3 2.3 0 1 1-1.5-2.2V8.3l-5 1.1v7.6A2.3 2.3 0 1 1 9.5 15z" fill="#fff"/>`); },
};
const appTile = (key, label) => h('div', { class: 'gm-tile', dataset: { k: key } }, APP[key](), h('span', { class: 'gm-tile-label', text: label }));

/** Weather widget: Kuala Lumpur until the live reading arrives (loadWeather), then the real values. */
function weatherWidget() {
  const city = h('span', { class: 'gm-w-cityname', text: cityName('KUL', 'ios') });
  const temp = h('span', { class: 'gm-w-temp', text: '31°' });
  const icoBox = h('span', { class: 'gm-w-ico' }, svg(WX_ICON.cloud));
  const cond = h('span', { class: 'gm-w-cond', text: t('ui.ios.wx.mostly_cloudy') });
  const hl = h('span', { class: 'gm-w-hl', text: t('ui.ios.wx.hi_lo', { hi: 33, lo: 25 }) });
  const w = h('div', { class: 'gm-widget gm-widget--weather' },
    h('span', { class: 'gm-w-city' }, city, svg(F('M20.5 3.5L3.5 11l7.5 1.8L12.8 20.5z'), 'gm-w-arrow')),
    temp, icoBox, cond, hl);
  loadWeather().then((r) => {
    city.textContent = cityName(r.city, 'ios');
    if (r.temp === undefined) return;
    const [text, key] = wx(r.code, r.day);
    temp.textContent = `${r.temp}°`;
    cond.textContent = text;
    hl.textContent = t('ui.ios.wx.hi_lo', { hi: r.hi, lo: r.lo });
    icoBox.replaceChildren(svg(WX_ICON[key]));
    w.classList.toggle('gm-widget--night', !r.day);
  });
  return w;
}

function homePage(v = {}) {
  const d = new Date();
  const cal = h('div', { class: 'gm-widget gm-widget--cal' },
    h('span', { class: 'gm-c-day', dataset: { live: 'weekday' }, text: weekdayCaps(d) }),
    h('span', { class: 'gm-c-num', dataset: { live: 'date' }, text: String(d.getDate()) }),
    h('span', { class: 'gm-c-none', text: t('ui.ios.no_events_today') }));
  const grid = [
    ['calendar', t('ui.ios.calendar')], ['clock', t('ui.ios.clock')], ['photos', t('ui.ios.photos')], ['camera', t('ui.ios.camera')],
    ['notes', t('ui.ios.notes')], ['reminders', t('ui.ios.reminders')], ['mail', t('ui.ios.mail')], ['maps', t('ui.ios.maps')],
    ['wallet', t('ui.ios.wallet')], ['appstore', t('ui.ios.app_store')], ['settings', t('ui.ios.settings')], ['weather', t('ui.ios.weather')],
  ].map(([k, l]) => appTile(k, l));
  const dock = ['phone', 'safari', 'messages', 'music'].map((k) => h('div', { class: 'gm-tile', dataset: { k } }, APP[k]()));
  return h('div', { class: 'gm-page gm-home' + (v.se ? ' gm-home--se' : '') },
    h('div', { class: 'gm-widgets' }, h('div', null, weatherWidget(), h('span', { class: 'gm-tile-label', text: t('ui.ios.weather') })), h('div', null, cal, h('span', { class: 'gm-tile-label', text: t('ui.ios.calendar') }))),
    h('div', { class: 'gm-grid' }, grid),
    // Page dots sit just above the dock.
    h('div', { class: 'gm-dots' }, h('i', { class: 'on' }), h('i'), h('i')),
    h('div', { class: 'gm-dock' }, dock));
}

function settingsPage(v = {}) {
  if (v.se) return settingsPageSE();
  return page({
    title: t('ui.ios.settings'), large: true, back: false, search: true,
    content: [
      group([
        h('div', { class: 'gm-row gm-account' }, h('span', { class: 'gm-avatar' }, svg(C(12, 9, 4, '#fff') + F('M4 21a8 7 0 0 1 16 0z'))),
          h('div', { class: 'gm-row-main' }, h('div', { class: 'gm-row-text' }, h('span', { class: 'gm-row-label gm-acc-name', text: t('ui.ios.your_name') }), h('span', { class: 'gm-row-sub', text: t('ui.ios.apple_account_icloud_and_more') })), CHEV())),
      ]),
      group([
        row({ ico: 'airplane', label: t('ui.ios.airplane_mode'), toggle: sw(false) }),
        row({ ico: 'wifi', label: t('ui.ios.wi_fi'), value: t('ui.ios.on') }),
        row({ ico: 'bluetooth', label: t('ui.ios.bluetooth'), value: t('ui.ios.on') }),
        row({ ico: 'cellular', label: t('ui.ios.mobile_service') }),
        row({ ico: 'hotspot', label: t('ui.ios.personal_hotspot') }),
        row({ ico: 'battery', label: t('ui.ios.battery') }),
        row({ ico: 'vpn', label: t('ui.ios.vpn'), toggle: sw(false) }),
      ]),
      group([
        row({ k: 'general', ico: 'general', label: t('ui.ios.general') }),
        row({ ico: 'access', label: t('ui.ios.accessibility') }),
        row({ ico: 'action', label: t('ui.ios.action_button') }),
        row({ ico: 'appearance', label: t('ui.ios.appearance') }),
        row({ ico: 'camera', label: t('ui.ios.camera') }),
        row({ ico: 'control', label: t('ui.ios.control_centre') }),
        row({ ico: 'display', label: t('ui.ios.display_and_brightness') }),
        row({ ico: 'homescreen', label: t('ui.ios.home_screen_and_app_library') }),
        row({ ico: 'search', label: t('ui.ios.search') }),
        row({ ico: 'siri', label: t('ui.ios.siri') }),
        row({ ico: 'standby', label: t('ui.ios.standby') }),
        row({ ico: 'wallpaper', label: t('ui.ios.wallpaper') }),
      ]),
      group([
        row({ k: 'notifications', ico: 'notif', label: t('ui.ios.notifications') }),
        row({ ico: 'sounds', label: t('ui.ios.sounds_and_haptics') }),
        row({ ico: 'focus', label: t('ui.ios.focus') }),
        row({ ico: 'screentime', label: t('ui.ios.screen_time') }),
      ]),
      group([
        row({ ico: 'faceid', label: t('ui.ios.face_id_and_passcode') }),
        row({ ico: 'sos', label: t('ui.ios.emergency_sos') }),
        row({ ico: 'privacy', label: t('ui.ios.privacy_and_security') }),
      ]),
      group([
        row({ ico: 'gamecenter', label: t('ui.ios.game_center') }),
        row({ ico: 'icloud', label: t('ui.ios.icloud') }),
        row({ ico: 'wallet', label: t('ui.ios.wallet_and_apple_pay') }),
      ]),
      group([row({ ico: 'apps', label: t('ui.ios.apps') })]),
    ],
  });
}

/** iPhone SE (Touch ID, Home button): no Action Button or VPN row, Touch ID instead of Face ID, Malaysian (en-GB) wording. */
function settingsPageSE() {
  return page({
    title: t('ui.ios.settings'), large: true, back: false, search: true,
    content: [
      group([
        h('div', { class: 'gm-row gm-account' }, h('span', { class: 'gm-avatar' }, svg(C(12, 9, 4, '#fff') + F('M4 21a8 7 0 0 1 16 0z'))),
          h('div', { class: 'gm-row-main' }, h('div', { class: 'gm-row-text' }, h('span', { class: 'gm-row-label gm-acc-name', text: t('ui.ios.your_name') }), h('span', { class: 'gm-row-sub', text: t('ui.ios.apple_account_icloud_and_more_2') })), CHEV())),
      ]),
      group([
        row({ ico: 'airplane', label: t('ui.ios.airplane_mode'), toggle: sw(false) }),
        row({ ico: 'wifi', label: t('ui.ios.wi_fi'), value: t('ui.ios.on') }),
        row({ ico: 'bluetooth', label: t('ui.ios.bluetooth'), value: t('ui.ios.on') }),
        row({ ico: 'cellular', label: t('ui.ios.mobile_service') }),
        row({ ico: 'hotspot', label: t('ui.ios.personal_hotspot'), value: t('ui.ios.off') }),
        row({ ico: 'battery', label: t('ui.ios.battery') }),
      ]),
      group([
        row({ k: 'general', ico: 'general', label: t('ui.ios.general') }),
        row({ ico: 'access', label: t('ui.ios.accessibility') }),
        row({ ico: 'appearance', label: t('ui.ios.appearance') }),
        row({ ico: 'camera', label: t('ui.ios.camera') }),
        row({ ico: 'control', label: t('ui.ios.control_centre') }),
        row({ ico: 'display', label: t('ui.ios.display_and_brightness') }),
        row({ ico: 'homescreen', label: t('ui.ios.home_screen_and_app_library') }),
        row({ ico: 'search', label: t('ui.ios.search') }),
        row({ ico: 'siri', label: t('ui.ios.siri') }),
        row({ ico: 'standby', label: t('ui.ios.standby') }),
        row({ ico: 'wallpaper', label: t('ui.ios.wallpaper') }),
      ]),
      group([
        row({ k: 'notifications', ico: 'notif', label: t('ui.ios.notifications') }),
        row({ ico: 'sounds', label: t('ui.ios.sounds_and_haptics') }),
        row({ ico: 'focus', label: t('ui.ios.focus') }),
        row({ ico: 'screentime', label: t('ui.ios.screen_time') }),
      ]),
      group([
        row({ ico: 'touchid', label: t('ui.ios.touch_id_and_passcode') }),
        row({ ico: 'sos', label: t('ui.ios.emergency_sos') }),
        row({ ico: 'privacy', label: t('ui.ios.privacy_and_security') }),
      ]),
      group([
        row({ ico: 'gamecenter', label: t('ui.ios.game_center') }),
        row({ ico: 'icloud', label: t('ui.ios.icloud') }),
        row({ ico: 'wallet', label: t('ui.ios.wallet') }),
      ]),
      group([row({ ico: 'apps', label: t('ui.ios.apps') })]),
    ],
  });
}

function generalPage() {
  return page({
    title: t('ui.ios.general'),
    content: [
      h('div', { class: 'gm-group gm-hero' },
        h('span', { class: 'gm-ico gm-ico--big', style: 'background:linear-gradient(#a1a1a6,#6e6e73)' }, svg(GEAR())),
        h('b', { text: t('ui.ios.general') }),
        h('p', { text: t('ui.ios.manage_your_overall_setup_and_preferences') })),
      group([
        row({ ico: 'about', label: t('ui.ios.about') }),
        row({ k: 'swu', ico: 'swupdate', label: t('ui.ios.software_update') }),
        row({ ico: 'storage', label: t('ui.ios.iphone_storage') }),
      ]),
      group([row({ ico: 'applecare', label: t('ui.ios.applecare_and_warranty') })]),
      group([
        row({ ico: 'airdrop', label: t('ui.ios.airdrop') }),
        row({ ico: 'airplay', label: t('ui.ios.airplay_and_continuity') }),
        row({ ico: 'pip', label: t('ui.ios.picture_in_picture') }),
        row({ ico: 'capture', label: t('ui.ios.screen_capture') }),
        row({ ico: 'carplay', label: t('ui.ios.carplay') }),
      ]),
    ],
  });
}

const IOS27_ICON = new URL('../assets/guide/ios-27.png', import.meta.url).href;

/** Software Update. mode: 'current' (up to date) or 'available' (older iOS, update offered). */
function softwareUpdatePage(mode) {
  const settingsRows = group([
    row({ label: t('ui.ios.automatic_updates'), value: t('ui.ios.on') }),
    row({ label: t('ui.ios.beta_updates'), value: t('ui.ios.off') }),
  ]);
  if (mode === 'current') {
    return page({ title: t('ui.ios.software_update'), content: [settingsRows, h('div', { class: 'gm-swu-ok', dataset: { k: 'version' } },
      h('span', { class: 'gm-swu-check' }, svg(S('M7 12.5l3.2 3.2L17 9', 2.4))),
      h('b', { text: t('ui.ios.ios_is_up_to_date') }),
      h('span', { class: 'gm-swu-ver', text: 'iOS 27.2.1' }),
      h('span', { class: 'gm-link', text: t('ui.ios.more_details') }))] });
  }
  // As iOS 27 shows an available update: the card holds Update Now and Update Tonight. After Update Now,
  // the size line becomes the time left, with a progress bar under it (see iosDownload).
  const card = h('div', { class: 'gm-group gm-swu-card' },
    h('div', { class: 'gm-swu-head' },
      h('img', { class: 'gm-swu-icon', src: IOS27_ICON, alt: '', width: 44, height: 44 }),
      h('div', { class: 'gm-swu-meta' },
        h('b', { text: 'iOS 27.2.1' }),
        h('span', { class: 'gm-swu-size', text: '1.4 GB' }),
        h('span', { class: 'gm-prog gm-swu-bar', hidden: true }, h('i')))),
    h('p', { text: t('ui.ios.this_update_provides_important_bug_fixes') }),
    h('span', { class: 'gm-link', text: t('ui.ios.learn_more') }),
    h('div', { class: 'gm-swu-actions', dataset: { k: 'actions' } },
      h('span', { class: 'gm-pill gm-pill--blue', dataset: { k: 'update' }, text: t('ui.ios.update_now') }),
      h('span', { class: 'gm-swu-tonight', text: t('ui.ios.update_tonight') })));
  const foot = h('div', { class: 'gm-foot gm-swu-foot', text: t('ui.ios.if_you_select_update_tonight_iphone') });
  return page({ title: t('ui.ios.software_update'), content: [settingsRows, card, foot] });
}

const APPLE_LOGO = F('M16.4 12.6c0-2.4 2-3.6 2.1-3.7-1.1-1.7-2.9-1.9-3.5-1.9-1.5-.2-2.9.9-3.7.9-.8 0-1.9-.9-3.2-.8-1.6 0-3.1 1-4 2.4-1.7 3-.4 7.4 1.2 9.8.8 1.2 1.8 2.5 3 2.4 1.2 0 1.7-.8 3.2-.8s1.9.8 3.2.8c1.3 0 2.1-1.2 2.9-2.4.9-1.4 1.3-2.7 1.3-2.8 0 0-2.5-1-2.5-3.9zM14 5.5c.7-.8 1.1-1.9 1-3-1 0-2.1.7-2.8 1.5-.6.7-1.2 1.8-1 2.9 1.1.1 2.1-.6 2.8-1.4z');

/** The restart while installing: black screen, logo, progress bar (see iosRestart). */
function restartPage() {
  return h('div', { class: 'gm-page gm-boot' },
    h('span', { class: 'gm-boot-logo' }, svg(APPLE_LOGO)),
    h('span', { class: 'gm-boot-bar' }, h('i')));
}

function updateDonePage() {
  return h('div', { class: 'gm-page gm-swdone' },
    h('div', { class: 'gm-swdone-body' },
      h('b', { text: t('ui.ios.software_update_complete') }),
      h('p', { text: t('ui.ios.your_iphone_has_been_updated_to') })),
    h('span', { class: 'gm-pill gm-pill--blue gm-swdone-btn', dataset: { k: 'continue' }, text: t('ui.ios.continue') }));
}

function notificationsPage(alertsOn, v = {}) {
  const mini = (label, sel, bars) => h('div', { class: 'gm-disp' + (sel ? ' gm-disp--sel' : '') },
    h('span', { class: 'gm-disp-phone' }, h('i', { text: '09:41' }), ...bars.map((cls) => h('b', { class: cls }))),
    h('span', { class: 'gm-disp-label', text: label }));
  const apps = [
    [t('ui.ios.calendar'), 'calendar', t('ui.ios.immediate')], [t('ui.ios.clock'), 'clock', t('ui.ios.immediate')], [t('ui.ios.mail'), 'mail', t('ui.ios.immediate')],
    [t('ui.ios.maps'), 'maps', t('ui.ios.notif_off')], [t('ui.ios.messages'), 'messages', t('ui.ios.immediate')], [t('ui.ios.music'), 'music', t('ui.ios.notif_off')],
    [t('ui.ios.phone'), 'phone', t('ui.ios.immediate')], [t('ui.ios.photos'), 'photos', t('ui.ios.immediate')], [t('ui.ios.reminders'), 'reminders', t('ui.ios.immediate')],
    [t('ui.ios.wallet'), 'wallet', t('ui.ios.immediate')], [t('ui.ios.weather'), 'weather', t('ui.ios.notif_off')],
  ].map(([l, k, s]) => h('div', { class: 'gm-row gm-row--app' }, h('span', { class: 'gm-app-sm' }, APP[k]()),
    h('div', { class: 'gm-row-main' }, h('div', { class: 'gm-row-text' }, h('span', { class: 'gm-row-label', text: l }), h('span', { class: 'gm-row-sub', text: s })), CHEV())));
  const gov = (k, label, on) => row({ label, toggle: sw(on, k) });
  return page({
    title: t('ui.ios.notifications'),
    content: [
      header(t('ui.ios.display_as')),
      // The SE draws its own Display As phones, with a Home button.
      h('div', { class: 'gm-group gm-disp-row' + (v.se ? ' gm-disp-row--se' : '') }, mini(t('ui.ios.count'), false, ['c']), mini(t('ui.ios.stack'), true, ['s']), mini(t('ui.ios.list'), false, ['l', 'l', 'l'])),
      h('div', { class: 'gm-foot', text: t('ui.ios.choose_the_default_for_how_notifications') }),
      group([
        row({ label: t('ui.ios.scheduled_summary'), value: t('ui.ios.notif_off') }),
        row({ label: t('ui.ios.show_previews'), value: t('ui.ios.always') }),
        row({ label: t('ui.ios.screen_sharing'), value: t('ui.ios.notifications_off') }),
      ]),
      // The SE has no Apple Intelligence options (Prioritise or Summarise), and no Announce Notifications row.
      // Apple Intelligence isn't offered in Malay or Chinese (Malaysia), so those iPhones have no Prioritise or Summarise rows.
      v.se ? group([row({ label: t('ui.ios.suggestion_notifications'), value: t('ui.ios.notif_on') })]) : group([
        row({ label: t('ui.ios.announce_notifications'), value: t('ui.ios.notif_off') }),
        ...(phoneLocale('ios') !== 'en' ? [] : [
          row({ label: t('ui.ios.prioritise_notifications'), value: t('ui.ios.notif_on') }),
          row({ label: t('ui.ios.summarise_notifications'), value: t('ui.ios.notif_off') }),
        ]),
        row({ label: t('ui.ios.suggestion_notifications'), value: t('ui.ios.notif_on') }),
      ]),
      header(t('ui.ios.notification_style')),
      group(apps),
      header(t('ui.ios.government_alerts')),
      group([
        // iOS defaults: AMBER, Emergency and Exercise on, Test off. The demo checks the three; Test Alert is optional.
        gov('amber', t('ui.ios.amber_alert'), alertsOn),
        gov('emergency', t('ui.ios.emergency_alert'), alertsOn),
        gov('exercise', t('ui.ios.exercise_alert'), alertsOn),
        gov('test', t('ui.ios.test_alert'), false),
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
  notif: (v) => notificationsPage(true, v),
  restart: restartPage,
  done: updateDonePage,
};

/* ------------------------------------------------------------------ the iPhone tree */

const IPHONE = {
  skin: 'ios',
  pages: null, // set below (PAGES)
  minimum: 'iOS 27.2',
  get demos() { return {
    check: {
      title: t('demo.ios.check_your_ios_version'),
      steps: [
        { page: 'home', tap: 'settings', say: t('demo.ios.open_settings') },
        { page: 'settings', scroll: 'general', tap: 'general', say: t('demo.ios.tap_general') },
        { page: 'general', tap: 'swu', say: t('demo.ios.tap_software_update') },
        { page: 'swu', mark: 'version', say: t('demo.ios.if_it_says_ios_is_up') },
      ],
      end: {
        q: t('demo.ios.what_does_your_iphone_show'),
        options: [
          { label: t('demo.ios.ios_27_2_or_newer'), go: 'alerts' },
          { label: t('demo.ios.older_or_an_update_is_offered'), go: 'update', at: 3 },
        ],
      },
    },
    update: {
      title: t('demo.ios.update_your_iphone'),
      steps: [
        { page: 'home', tap: 'settings', say: t('demo.ios.open_settings') },
        { page: 'settings', scroll: 'general', tap: 'general', say: t('demo.ios.tap_general') },
        { page: 'general', tap: 'swu', say: t('demo.ios.tap_software_update') },
        { page: 'swuAvail', tap: 'update', say: t('demo.ios.tap_update_now_connect_to_wi') },
        { page: 'swuAvail', action: 'download', ms: 7600, say: t('demo.ios.wait_while_the_update_downloads_the') },
        { page: 'restart', action: 'restart', ms: 5600, say: t('demo.ios.your_iphone_restarts_by_itself_to') },
        { page: 'done', tap: 'continue', say: t('demo.ios.when_it_says_software_update_complete') },
      ],
      end: {
        q: t('demo.ios.your_iphone_is_up_to_date'),
        note: t('demo.ios.no_update_offered_and_still_below'),
        options: [{ label: t('demo.ios.next_check_emergency_alerts'), go: 'alerts' }],
      },
    },
    alerts: {
      title: t('demo.ios.check_emergency_alerts'),
      steps: [
        { page: 'home', tap: 'settings', say: t('demo.ios.open_settings') },
        { page: 'settings', scroll: 'notifications', tap: 'notifications', say: t('demo.ios.scroll_down_and_tap_notifications') },
        { page: 'notif', scroll: 'test', mark: 'gov', say: t('demo.ios.scroll_to_the_bottom_to_government') },
        { page: 'notif', scroll: 'test', action: 'switches', check: ['amber', 'emergency', 'exercise'], optional: 'test', say: t('demo.ios.check_that_amber_emergency_and_exercise') },
      ],
      end: {
        q: t('demo.ios.youre_set'),
        note: t('demo.ios.keep_these_alerts_on_your_phone'),
        link: { href: '#/history', text: t('demo.ios.view_past_alerts') },
        options: [],
        // Troubleshooting under the end. An item is text, or [text, { label, go }] where go opens that demo.
        help: {
          q: t('demo.ios.dont_see_government_alerts'),
          items: [
            [t('demo.ios.check_that_your_iphone_is_on'), { label: t('demo.ios.check_ios_version'), go: 'check' }],
            t('demo.ios.make_sure_your_iphone_has_a'),
          ],
        },
      },
    },
  }; },
};
/* ------------------------------------------------------------------ Xiaomi / Redmi / POCO: HyperOS 3 */
// Drawn from screenshots of a Xiaomi phone on HyperOS 3 (Android 16, Malaysia, December 2026), and of the update
// screen on HyperOS 1, supplied for this site. Light or dark follows the site's theme. Nothing personal is drawn (no
// account name, Wi-Fi name or contacts) and no app artwork: the wallpaper is a plain gradient, other apps' icons are
// generic, and "Xiaomi HyperOS" is set as text. After the download, Installing and Restart now are not from a
// screenshot: one Japanese carrier manual (SoftBank) shows download and install, then restart now; the English
// labels and the button's "Installing N%" are unconfirmed.

const X_GLYPH = {
  phone: S('M8.5 4h7a1.5 1.5 0 0 1 1.5 1.5v13a1.5 1.5 0 0 1-1.5 1.5h-7A1.5 1.5 0 0 1 7 18.5v-13A1.5 1.5 0 0 1 8.5 4z', 2),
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
  batteryx: F('M5 8h12a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2z') + F('M20 10.5h1.5v3H20z'),
  wellbeing: C(12, 7.5, 3) + F('M12 20.5l-4.8-4.4a2.8 2.8 0 0 1 4.8-2.6 2.8 2.8 0 0 1 4.8 2.6z'),
  account: C(12, 8.8, 3.4) + F('M5.5 19.2c.8-3.4 3.4-5.3 6.5-5.3s5.7 1.9 6.5 5.3z'),
  more: C(7.5, 12, 1.6) + C(12, 12, 1.6) + C(16.5, 12, 1.6),
  feedback: F('M5 5h14a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1h-7l-4 3v-3H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z') + S('M10 9.3a2 2 0 1 1 2.6 1.9c-.4.2-.6.5-.6 1v.4', 1.6).replaceAll('#fff', '#2b7df5') + C(12, 14.2, .9, '#2b7df5'),
};
const xIcon = (glyph, bg) => h('span', { class: 'gm-ico gm-xico', style: `background:${bg}` }, svg(glyph));
const xi = (k, bg) => xIcon(X_GLYPH[k] || (ICONS[k] ? ICONS[k][0] : k), bg);
const XDOTS = () => svg(C(12, 5.5, 1.7, 'currentColor') + C(12, 12, 1.7, 'currentColor') + C(12, 18.5, 1.7, 'currentColor'), 'gm-xdots');
const XCHEV = () => svg(S('M9.5 6l6 6-6 6', 1.6).replaceAll('#fff', 'currentColor'), 'gm-chev');

function xRow({ k, ico, bg, label, sub, value, toggle, chev = true }) {
  return h('div', { class: 'gm-row gm-xrow' + (ico ? '' : ' gm-row--plain'), dataset: k ? { k } : undefined },
    ico ? xi(ico, bg) : null,
    h('div', { class: 'gm-row-main' },
      h('div', { class: 'gm-row-text' }, h('span', { class: 'gm-row-label', text: label }), sub ? h('span', { class: 'gm-row-sub', text: sub }) : null),
      value ? h('span', { class: 'gm-row-val', text: value }) : null,
      toggle != null ? toggle : (chev ? XCHEV() : null)));
}
/** HyperOS draws each card on its own, with rows inside it and no dividers. */
const xGroup = (rows, k) => h('div', { class: 'gm-xgroup', dataset: k ? { k } : undefined }, rows);
const xBack = () => h('span', { class: 'gm-xback' }, svg(S('M20 12H5M10.5 6.5L5 12l5.5 5.5', 1.7).replaceAll('#fff', 'currentColor')));

/**
 * HyperOS page: arrow back, a large title on the left that gives way to a small centred one on scroll.
 * large: false for pages that open on a picture instead (About phone); solidAt: where the small title appears.
 */
function xPage({ title, back = true, large = true, solidAt = 44, content, cls = '' }) {
  const big = large ? h('h2', { class: 'gm-xlarge', text: title }) : null;
  const scroller = h('div', { class: 'gm-scroll' }, big, content, h('div', { class: 'gm-bottom-space' }));
  const bar = h('div', { class: 'gm-xbar' }, back ? xBack() : null, h('span', { class: 'gm-bar-title', text: title || '' }));
  scroller.addEventListener('scroll', () => {
    bar.classList.toggle('gm-bar--solid', scroller.scrollTop > solidAt);
    if (big) big.style.opacity = String(Math.max(0, 1 - scroller.scrollTop / 50)); // the large title fades as it collapses
  });
  const el = h('div', { class: 'gm-page gm-xpage ' + cls }, scroller, bar);
  el.scroller = scroller;
  return el;
}

/** The home screen's date, as HyperOS writes it: "Thursday, Dec 3". */
const xDate = (d) => t('ui.date.xiaomi', { weekday: dname(d, { weekday: 'long' }, 'xiaomi'), month: dname(d, { month: 'short' }, 'xiaomi'), day: d.getDate() });

function xHome() {
  const d = new Date();
  const temp = h('span', { text: '31°C' });
  const wxIco = h('span', { class: 'gm-xwx-ico' }, svg(WX_ICON.partsun));
  loadWeather().then((r) => {
    if (r.temp === undefined) return;
    temp.textContent = `${r.temp}°C`;
    wxIco.replaceChildren(svg(WX_ICON[wx(r.code, r.day)[1]]));
  });
  const folder = (k, label, colors) => h('div', { class: 'gm-tile', dataset: { k } },
    h('span', { class: 'gm-app gm-xfolder' }, colors.map((c) => h('i', { style: `background:${c}` }))),
    h('span', { class: 'gm-tile-label', text: label }));
  const app = (k, label, node) => h('div', { class: 'gm-tile', dataset: { k } }, node, label ? h('span', { class: 'gm-tile-label', text: label }) : null);
  const gallery = h('span', { class: 'gm-app gm-app--white' }, svg(['#ff9500', '#ffcc00', '#34c759', '#5ac8fa', '#0a84ff', '#af52de', '#ff2d55', '#ff3b30'].map((c, i) => `<ellipse cx="12" cy="7.5" rx="2.8" ry="4.6" fill="${c}" opacity=".9" transform="rotate(${i * 45} 12 12)"/>`).join(''), 'gm-app-g'));
  const settings = h('span', { class: 'gm-app gm-xset-ico' }, svg(GEAR('#3a3a3c').replace('stroke="#fff"', 'stroke="#3a3a3c"'), 'gm-app-g'));
  const phoneApp = h('span', { class: 'gm-app gm-app--white' }, svg(F('M7.2 4.5l2.4 2.9-1.4 2a10.5 10.5 0 0 0 6.4 6.4l2-1.4 2.9 2.4-1.4 2.4C11.5 19.6 4.4 12.5 4.8 5.9z', '#2b7df5'), 'gm-app-g'));
  const msg = h('span', { class: 'gm-app gm-app--white' }, svg(F('M12 5c4.4 0 8 2.8 8 6.3s-3.6 6.3-8 6.3c-1 0-2-.1-2.9-.4L5 19l1.2-3.4A6 6 0 0 1 4 11.3C4 7.8 7.6 5 12 5z', '#3a7ff6'), 'gm-app-g'));
  const browser = h('span', { class: 'gm-app gm-app--white' }, svg(CS(12, 12, 7.5, 1.6, '#3a7ff6') + S('M4.5 12h15M12 4.5c2.6 2.6 2.6 12.4 0 15M12 4.5c-2.6 2.6-2.6 12.4 0 15', 1.4).replaceAll('#fff', '#3a7ff6'), 'gm-app-g'));
  const cam = h('span', { class: 'gm-app gm-xset-ico' }, svg(F('M4 8h3l1.6-2.2h6.8L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z', '#1c1c1e') + C(12, 13, 3.8, '#3b3b7a') + C(12, 13, 2, '#14142e'), 'gm-app-g'));
  const glyph = (d, w = 1.9) => svg(S(d, w).replaceAll('#fff', 'currentColor'));
  return h('div', { class: 'gm-page gm-home gm-xhome' },
    h('div', { class: 'gm-xglance' },
      h('span', { class: 'gm-xglance-date', dataset: { live: 'xdate' }, text: xDate(d) }),
      XDOTS(),
      h('span', { class: 'gm-xglance-wx' }, wxIco, temp)),
    h('div', { class: 'gm-xsearch' },
      glyph('M10.5 5a5.5 5.5 0 1 1 0 11 5.5 5.5 0 0 1 0-11zM15 15l4.5 4.5', 2.1), h('span'),
      glyph('M12 4a2.5 2.5 0 0 1 2.5 2.5v4.5a2.5 2.5 0 0 1-5 0V6.5A2.5 2.5 0 0 1 12 4zM7 11a5 5 0 0 0 10 0M12 16v3.5'),
      glyph('M4.5 8.5v-2a2 2 0 0 1 2-2h2M15.5 4.5h2a2 2 0 0 1 2 2v2M19.5 15.5v2a2 2 0 0 1-2 2h-2M8.5 19.5h-2a2 2 0 0 1-2-2v-2M12 9.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5z')),
    h('div', { class: 'gm-xgrid' },
      folder('f1', t('ui.xiaomi.tools'), ['#4285f4', '#ea4335', '#fbbc05', '#34a853', '#ff9500', '#5ac8fa', '#af52de', '#ff2d55', '#8e8e93']),
      folder('f2', t('ui.xiaomi.system_apps'), ['#3a7ff6', '#fff', '#ffb020', '#2fbf4f', '#ffcc00', '#ff3b30', '#e5e5ea', '#1c1c1e', '#1c1c1e']),
      app('gallery', t('ui.xiaomi.gallery'), gallery),
      app('settings', t('ui.xiaomi.settings'), settings)),
    h('div', { class: 'gm-xchev' }, glyph('M7 14l5-4.5 5 4.5', 1.8)),
    h('div', { class: 'gm-xdock' }, app('phone', null, phoneApp), app('msg', null, msg), app('browser', null, browser), app('cam', null, cam)));
}

function xSettings() {
  const W = 'var(--x-ico-w)'; // white icon tiles, which turn grey in dark mode
  return xPage({
    title: t('ui.xiaomi.settings'), back: false,
    content: [
      h('div', { class: 'gm-xsearchbox' }, svg(CS(10.5, 10.5, 6, 1.8, 'currentColor') + S('M15 15l5 5', 1.8).replaceAll('#fff', 'currentColor')), h('span', { text: t('ui.xiaomi.search_settings') })),
      xGroup([
        xRow({ k: 'about', ico: 'phone', bg: '#8d97a5', label: t('ui.xiaomi.about_phone') }),
        xRow({ ico: 'updater', bg: '#2b7df5', label: t('ui.xiaomi.system_apps_updater') }),
      ]),
      xGroup([
        xRow({ ico: 'wifi', bg: '#2b7df5', label: t('ui.xiaomi.wi_fi') }),
        xRow({ ico: 'bluetooth', bg: '#2b7df5', label: t('ui.xiaomi.bluetooth'), value: t('ui.xiaomi.off') }),
        xRow({ ico: 'mobile', bg: '#2fbf4f', label: t('ui.xiaomi.mobile_networks') }),
        xRow({ ico: 'inter', bg: W, label: t('ui.xiaomi.interconnectivity') }),
        xRow({ ico: 'vpn', bg: '#2b7df5', label: t('ui.xiaomi.vpn') }),
        xRow({ ico: 'hotspot', bg: '#8d97a5', label: t('ui.xiaomi.more_connectivity_options') }),
      ]),
      xGroup([xRow({ ico: 'hyperai', bg: W, label: t('ui.xiaomi.xiaomi_hyperai') })]),
      xGroup([
        xRow({ ico: 'lock', bg: '#2fbf4f', label: t('ui.xiaomi.lock_screen') }),
        xRow({ ico: 'notifx', bg: '#f5453d', label: t('ui.xiaomi.notifications_and_status_bar') }),
        xRow({ ico: 'home', bg: '#2b7df5', label: t('ui.xiaomi.home_screen') }),
        xRow({ ico: 'display', bg: '#ffb020', label: t('ui.xiaomi.display_and_brightness') }),
        xRow({ ico: 'sounds', bg: '#f5453d', label: t('ui.xiaomi.sound_and_vibration') }),
        xRow({ ico: 'brush', bg: '#7b6cf6', label: t('ui.xiaomi.personalization') }),
      ]),
      xGroup([
        xRow({ ico: 'finger', bg: '#2fbf4f', label: t('ui.xiaomi.fingerprints_face_data_and_screen_lock') }),
        xRow({ k: 'safety', ico: 'safety', bg: '#f5453d', label: t('ui.xiaomi.safety_and_emergency') }),
        xRow({ ico: 'shield', bg: '#2fbf4f', label: t('ui.xiaomi.security_and_privacy') }),
        xRow({ ico: 'appsx', bg: '#2b7df5', label: t('ui.xiaomi.apps') }),
        xRow({ ico: 'batteryx', bg: '#2fbf4f', label: t('ui.xiaomi.battery') }),
      ]),
      xGroup([
        xRow({ ico: 'wellbeing', bg: '#ffb020', label: t('ui.xiaomi.digital_wellbeing_and_parental_controls') }),
        xRow({ ico: 'account', bg: '#ff6a1a', label: t('ui.xiaomi.xiaomi_account') }),
        xRow({ ico: 'access', bg: '#2b7df5', label: t('ui.xiaomi.accessibility') }),
        xRow({ ico: 'more', bg: '#8d97a5', label: t('ui.xiaomi.additional_settings') }),
      ]),
      xGroup([
        xRow({ ico: 'location', bg: '#2b7df5', label: t('ui.xiaomi.location') }),
        xRow({ ico: 'feedback', bg: '#2b7df5', label: t('ui.xiaomi.feedback') }),
      ]),
    ],
  });
}

// About phone: a made-up device name and storage, no phone number, IMEI or addresses (docs/GUIDE-MOCKUPS.md §2).
function xAbout() {
  return xPage({
    title: t('ui.xiaomi.about_phone'), large: false, solidAt: 100, cls: 'gm-xabout',
    content: [
      h('div', { class: 'gm-xhero' },
        h('div', { class: 'gm-xmark', dataset: { k: 'hyperos' } },
          h('span', { class: 'gm-xword gm-xword--hero', text: 'Xiaomi HyperOS' }),
          h('span', { class: 'gm-xver', text: '3.0.305.0' }))),
      xGroup([xRow({ label: t('ui.xiaomi.device_name'), value: t('ui.xiaomi.xiaomi_phone') }), xRow({ label: t('ui.xiaomi.storage'), value: '98.4GB/256GB' })]),
      xGroup([xRow({ label: t('ui.xiaomi.os_version'), value: '3.0.305.0.WOAMIXM.C11', chev: false })]),
      xGroup([xRow({ label: t('ui.xiaomi.android_version'), value: '16 BP2A.250605.031.A3', chev: false })], 'androidv'),
      xGroup([xRow({ label: t('ui.xiaomi.android_security_update'), value: '2026-10-01', chev: false })]),
      xGroup([t('ui.xiaomi.detailed_info_and_specs'), t('ui.xiaomi.back_up_and_restore'), t('ui.xiaomi.support'), t('ui.xiaomi.repair_mode'), t('ui.xiaomi.factory_reset')].map((label) => xRow({ label }))),
      xGroup([xRow({ label: t('ui.xiaomi.certification') })]),
    ],
  });
}

/**
 * "An update is available": the blue card, then Download update. States: 'avail' and 'ready' (Restart now).
 * The download action (xiaomiDownload) shrinks the card's wordmark and fills the button with the progress.
 */
function xUpdate(v, step = {}) {
  const card = h('div', { class: 'gm-xcard' },
    svg(CS(300, 30, 146, 1.4, 'rgba(255,255,255,.2)') + CS(196, 134, 25, 1.8, 'rgba(255,255,255,.28)'), 'gm-xcard-deco', '0 0 240 330'),
    h('span', { class: 'gm-xcard-word', text: 'Xiaomi HyperOS' }),
    h('span', { class: 'gm-xcard-ver', text: '3.0.306.0.WOAMIXM 1.2 GB' }),
    h('b', { class: 'gm-xcard-apps', text: t('ui.xiaomi.updated_apps') }),
    h('span', { class: 'gm-xcard-icons' },
      h('i', { style: 'background:linear-gradient(#4fd88e,#22b46a)' }, svg(F('M7.5 5h7l3 3v11h-10z') + F('M14.5 5v3h3z', '#bff0d4'))),
      h('i', { style: 'background:linear-gradient(#ffb347,#ff7a2f)' }, svg([0, 72, 144, 216, 288].map((a) => `<ellipse cx="12" cy="8" rx="2.4" ry="4" fill="#fff" opacity=".92" transform="rotate(${a} 12 12)"/>`).join('')))),
    h('span', { class: 'gm-xcard-more' }, t('ui.xiaomi.learn_whats_new'), XCHEV()));
  const fill = h('i');
  const label = h('span', { text: t('ui.xiaomi.downloading_pct', { pct: 0 }) });
  const dl = h('span', { class: 'gm-xbtn', dataset: { k: 'dl' }, text: t('ui.xiaomi.download_update') });
  const prog = h('span', { class: 'gm-xbtn gm-xbtn--prog', hidden: true }, fill, label);
  const rs = h('span', { class: 'gm-xbtn', dataset: { k: 'restart' }, text: t('ui.xiaomi.restart_now'), hidden: true });
  const scroller = h('div', { class: 'gm-scroll' }, h('h2', { class: 'gm-xupd-title', text: t('ui.xiaomi.an_update_is_available') }), card, h('div', { class: 'gm-bottom-space' }));
  const el = h('div', { class: 'gm-page gm-xpage gm-xupd' }, scroller, h('div', { class: 'gm-xbar' }, xBack(), XDOTS()), dl, prog, rs);
  el.scroller = scroller;
  el.parts = { card, fill, label, dl, prog, rs };
  el.setState = (s) => {
    const ready = s === 'ready';
    dl.hidden = ready; prog.hidden = true; rs.hidden = !ready;
    card.classList.toggle('gm-xcard--small', ready);
  };
  if (step.state) el.setState(step.state);
  return el;
}

/** The restart: "Xiaomi HyperOS" fades in on black (set as text, not the logo artwork). */
function xRestart() {
  return h('div', { class: 'gm-page gm-boot gm-xboot' }, h('span', { class: 'gm-xboot-word', text: 'Xiaomi HyperOS' }));
}

/** After the restart, tapping the banner again: the new version's notes, and no update offered. */
function xDone() {
  const scroller = h('div', { class: 'gm-scroll' },
    h('div', { class: 'gm-xcur' },
      h('div', { class: 'gm-xmark', dataset: { k: 'uptodate' } },
        h('span', { class: 'gm-xword gm-xword--cur' }, 'Xiaomi Hyper', h('em', { text: 'OS' })),
        h('span', { class: 'gm-xver', text: '3.0.306.0.WOAMIXM.C11' }))),
    h('div', { class: 'gm-xnotes' },
      h('b', { text: t('ui.xiaomi.system') }),
      h('p', { text: t('ui.xiaomi.updated_the_security_patch_increased_system') }),
      h('span', { class: 'gm-xatt', text: t('ui.xiaomi.attention') }),
      h('p', { text: t('ui.xiaomi.system_updates_wont_delete_any_of') }),
      h('p', { text: t('ui.xiaomi.the_software_update_package_will_be') })),
    h('div', { class: 'gm-bottom-space' }));
  const el = h('div', { class: 'gm-page gm-xpage gm-xupd gm-xupd--done' }, scroller, h('div', { class: 'gm-xbar' }, xBack(), XDOTS()),
    h('span', { class: 'gm-xbtn gm-xbtn--grey', text: t('ui.xiaomi.xiaomi_community') }));
  el.scroller = scroller;
  return el;
}

function xSafety() {
  const card = (label, sub, k) => xGroup([xRow({ label, sub })], k);
  return xPage({
    title: t('ui.xiaomi.safety_and_emergency'),
    content: [
      h('span', { class: 'gm-xchip' }, h('i', null, svg(F('M10 5h4v5h5v4h-5v5h-4v-5H5v-4h5z', '#e8453c'))), t('ui.xiaomi.open_personal_safety')),
      card(t('ui.xiaomi.medical_information'), t('ui.xiaomi.name_blood_type_and_more')),
      card(t('ui.xiaomi.emergency_contacts'), t('ui.xiaomi.add_contacts')),
      card(t('ui.xiaomi.emergency_sos'), t('ui.xiaomi.on')),
      card(t('ui.xiaomi.emergency_location_service'), t('ui.xiaomi.on')),
      card(t('ui.xiaomi.crisis_alerts')),
      card(t('ui.xiaomi.earthquake_alerts'), t('ui.xiaomi.on')),
      card(t('ui.xiaomi.unknown_tracker_alerts')),
      card(t('ui.xiaomi.silence_notifications_while_driving'), t('ui.xiaomi.off')),
      card(t('ui.xiaomi.wireless_emergency_alerts'), null, 'wea'),
    ],
  });
}

/**
 * Wireless emergency alerts: Google's Material module, the same on Xiaomi and stock Android, as on the supplied
 * Malaysian screen. Every type is on by default except Test Alert.
 * samsung: the same module as Samsung draws it (supplied Galaxy screens): a subtitle under Allow alerts, the rows in
 * cards (gm-mcard), and Speak alert message at the end. The player and overlays only need .gm-msw and the data-k keys.
 */
function weaContent(skin) {
  const samsung = skin === 'samsung';
  const T = (key) => t(key, null, skin); // shared by three phones: each in its own language
  const msw = (key, on) => h('span', { class: 'gm-msw' + (on ? ' gm-on' : ''), dataset: { k: key } });
  const text = (label, sub) => h('div', null, h('span', { class: 'gm-mrow-label', text: label }), sub ? h('span', { class: 'gm-mrow-sub', text: sub }) : null);
  const r = (k, label, sub, on = true) => h('div', { class: 'gm-mrow' }, text(label, sub), msw(k, on));
  const link = (label, sub) => h('div', { class: 'gm-mrow gm-mrow--link' }, text(label, sub));
  const types = h('div', { dataset: { k: 'types' } },
    r('severe', T('ui.wea.severe_alert'), T('ui.wea.severe_threats_to_life_and_property')),
    r('amber', T('ui.wea.amber_alert'), T('ui.wea.missing_person_alerts')),
    r('shooter', T('ui.wea.active_shooter_alert'), T('ui.wea.active_shooter_threats')),
    r('test', T('ui.wea.test_alert'), T('ui.wea.receive_carrier_tests_and_monthly_tests'), false),
    r('exercise', T('ui.wea.exercise_alert'), T('ui.wea.receive_notifications_on_exercises_conducted')),
    r('allclear', T('ui.wea.informational_all_clear_alert'), T('ui.wea.receive_all_clear_alert_notifications')));
  const prefs = [
    r('vibration', T('ui.wea.vibration'), null),
    link(T('ui.wea.alert_reminder'), T('ui.wea.never')),
    r('fullvol', T('ui.wea.always_alert_at_full_volume'), T('ui.wea.ignore_do_not_disturb_and_other'), false),
  ];
  if (samsung) {
    return [
      h('div', { class: 'gm-mallow', dataset: { k: 'allow' } }, text(T('ui.wea.allow_alerts'), T('ui.wea.receive_wireless_emergency_alert_notifications')), msw('allow', true)),
      h('div', { class: 'gm-mhead', text: T('ui.wea.alerts') }),
      h('div', { class: 'gm-mcard' }, types, link(T('ui.wea.emergency_alert_history'))),
      h('div', { class: 'gm-mhead', text: T('ui.wea.alert_preferences') }),
      h('div', { class: 'gm-mcard' }, ...prefs, r('speak', T('ui.wea.speak_alert_message'), T('ui.wea.use_text_to_speech_to_speak'), false)),
    ];
  }
  return [
    h('div', { class: 'gm-mallow', dataset: { k: 'allow' } }, h('span', { text: T('ui.wea.allow_alerts') }), msw('allow', true)),
    h('div', { class: 'gm-mhead', text: T('ui.wea.alerts') }),
    types,
    link(T('ui.wea.emergency_alert_history')),
    h('div', { class: 'gm-mhead', text: T('ui.wea.alert_preferences') }),
    ...prefs,
  ];
}

function xWea() {
  return aPage({ title: t('ui.xiaomi.wireless_emergency_alerts'), cls: 'gm-awea gm-xwea', content: weaContent('xiaomi') });
}

const XIAOMI = {
  skin: 'xiaomi',
  pages: { home: xHome, settings: xSettings, about: xAbout, updater: xUpdate, restart: xRestart, done: xDone, safety: xSafety, wea: xWea },
  get demos() { return {
    check: {
      title: t('demo.xiaomi.check_your_android_version'),
      steps: [
        { page: 'home', tap: 'settings', say: t('demo.xiaomi.open_settings') },
        { page: 'settings', tap: 'about', say: t('demo.xiaomi.tap_about_phone_at_the_top') },
        { page: 'about', scroll: 'androidv', mark: 'androidv', say: t('demo.xiaomi.android_version_shows_your_version_only') },
      ],
      end: {
        q: t('demo.xiaomi.what_does_android_version_show'),
        options: [
          { label: t('demo.xiaomi.12_or_higher'), go: 'alerts' },
          { label: t('demo.xiaomi.11_or_lower'), go: 'update', at: 2 },
        ],
      },
    },
    update: {
      title: t('demo.xiaomi.update_your_phone'),
      steps: [
        { page: 'home', tap: 'settings', say: t('demo.xiaomi.open_settings') },
        { page: 'settings', tap: 'about', say: t('demo.xiaomi.tap_about_phone_at_the_top') },
        { page: 'about', tap: 'hyperos', say: t('demo.xiaomi.tap_the_xiaomi_hyperos_banner_your') },
        { page: 'updater', tap: 'dl', say: t('demo.xiaomi.if_an_update_is_available_tap') },
        { page: 'updater', action: 'download', ms: 7600, say: t('demo.xiaomi.wait_while_the_update_downloads_and') },
        { page: 'updater', state: 'ready', tap: 'restart', say: t('demo.xiaomi.tap_restart_now_to_finish') },
        { page: 'restart', action: 'restart', ms: 3800, say: t('demo.xiaomi.your_phone_restarts_this_can_take') },
        { page: 'done', mark: 'uptodate', say: t('demo.xiaomi.tap_the_xiaomi_hyperos_banner_again') },
      ],
      end: {
        q: t('demo.xiaomi.your_phone_is_up_to_date'),
        note: t('demo.xiaomi.no_update_offered_and_still_below'),
        options: [{ label: t('demo.xiaomi.next_check_wireless_emergency_alerts'), go: 'alerts' }],
      },
    },
    alerts: {
      title: t('demo.xiaomi.check_wireless_emergency_alerts'),
      steps: [
        { page: 'home', tap: 'settings', say: t('demo.xiaomi.open_settings') },
        { page: 'settings', scroll: 'safety', tap: 'safety', say: t('demo.xiaomi.scroll_down_and_tap_safety_and') },
        { page: 'safety', scroll: 'wea', tap: 'wea', say: t('demo.xiaomi.scroll_to_the_bottom_and_tap') },
        { page: 'wea', mark: 'allow', say: t('demo.xiaomi.make_sure_allow_alerts_is_on') },
        { page: 'wea', scroll: 'types', action: 'switches', check: ['severe', 'amber', 'shooter', 'exercise', 'allclear'], optional: 'test', say: t('demo.xiaomi.check_that_every_alert_type_is') },
      ],
      end: {
        q: t('demo.xiaomi.youre_set'),
        note: t('demo.xiaomi.keep_these_alerts_on_your_phone'),
        link: { href: '#/history', text: t('demo.xiaomi.view_past_alerts') },
        options: [],
        help: {
          q: t('demo.xiaomi.dont_see_wireless_emergency_alerts'),
          items: [
            t('demo.xiaomi.search_settings_for_emergency_alerts'),
            [t('demo.xiaomi.check_that_your_phone_is_on'), { label: t('demo.xiaomi.check_android_version'), go: 'check' }],
          ],
        },
      },
    },
  }; },
};

/* ------------------------------------------------------------------ Samsung Galaxy: One UI 9 */
// Drawn from screenshots of a Galaxy phone on One UI 9.0 (Android 17, Malaysia, December 2026), supplied for this site.
// That phone is a Galaxy Z Flip, whose screen is taller than most: sizes are the 818 px-wide screenshots × 0.35 (the
// 286 px Samsung screen), and layouts keep their top and bottom anchors instead of the Flip's height. Flip-only rows
// (Cover screen) are left out. Light or dark follows the site's theme; no dark screenshots were supplied, so the dark
// colours follow One UI's dark mode in general and are unconfirmed. Nothing personal is drawn (no account name or
// photo, no wallpaper, no third-party apps or Google logo), the model-specific build numbers and support link are left
// out, the One UI artwork on the update screen is drawn as plain colour, and "One UI 9.0" is set as text.
// Not from a screenshot: the boot screen ("Samsung Galaxy" as text on black). Samsung's help pages say the download
// starts by itself once an update is found ("you may need to tap Download now on some devices"), so no
// update-offered screen is drawn.

const S_GLYPH = {
  warranty: F('M12 19.5l-6.3-5.9a3.9 3.9 0 0 1 6.3-4.6 3.9 3.9 0 0 1 6.3 4.6z'),
  devices: F('M4.5 6.5h9a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1h-9a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1z') + F('M15.8 9.5h3.2a1 1 0 0 1 1 1V18a1 1 0 0 1-1 1h-3.2z'),
  ai: F('M10.5 4l1.7 4.8 4.8 1.7-4.8 1.7-1.7 4.8-1.7-4.8L4 10.5l4.8-1.7z') + F('M17 13.5l.9 2.6 2.6.9-2.6.9-.9 2.6-.9-2.6-2.6-.9 2.6-.9z'),
  modes: CS(12, 12, 7, 1.9) + S('M8.6 12.2l2.4 2.4 4.4-4.8', 1.9),
  sound: F('M4 9.5h3.5l4.5-4v13l-4.5-4H4z') + S('M15 9a4 4 0 0 1 0 6M17.7 6.5a7.5 7.5 0 0 1 0 11', 1.7),
  bell: F('M6 16.5v-5a6 6 0 0 1 12 0v5l1.6 1.8H4.4zM10 19.8a2 2 0 0 0 4 0z'),
  bat: F('M9.8 4h4.4v1.5h1.3a1 1 0 0 1 1 1V19a1 1 0 0 1-1 1h-7a1 1 0 0 1-1-1V6.5a1 1 0 0 1 1-1h1.3z'),
  picture: S('M5.5 5.5h13v13h-13z', 1.8) + F('M6.5 17.5l3.8-4.3 2.8 2.8 2-2 2.4 3.5z') + C(15, 9, 1.5),
  themes: F('M6 4.5h12v5.5H6z') + F('M11 10h2v2.5h-2z') + F('M10.4 12.5h3.2v7h-3.2z'),
  shield: F('M12 3.5l7 2.8V11c0 4.3-3 7.7-7 9-4-1.3-7-4.7-7-9V6.3z'),
  siren: F('M7.5 17.5V12a4.5 4.5 0 0 1 9 0v5.5z') + F('M5.5 18h13v2h-13z') + F('M11.2 10h1.6v4.5h-1.6z', '#e0393b'),
  sync: S('M18 10a6.3 6.3 0 0 0-11.2-2.4M6 14a6.3 6.3 0 0 0 11.2 2.4', 2) + S('M18.5 5.5V10H14M5.5 18.5V14H10', 2),
  advanced: C(12, 12, 7.3) + S('M12 8.8v6.4M8.8 12h6.4', 2.2).replaceAll('#fff', '#f5b43c'),
  wellbeing: CS(12, 12, 7, 1.9) + F('M12 15.8l-2.9-2.7a1.7 1.7 0 0 1 2.9-2 1.7 1.7 0 0 1 2.9 2z'),
  parental: C(9, 7.3, 2.3) + F('M5.5 18.5v-4.3a3.5 3.5 0 0 1 7 0v4.3z') + C(15.8, 11, 1.7) + F('M13.6 18.5v-2.6a2.2 2.2 0 0 1 4.4 0v2.6z'),
  care: CS(12, 12, 7.2, 1.9) + F('M10.2 8.3h3.6a.8.8 0 0 1 .8.8v5.8a.8.8 0 0 1-.8.8h-3.6a.8.8 0 0 1-.8-.8V9.1a.8.8 0 0 1 .8-.8z'),
  apps: C(8.6, 8.6, 2.5) + C(15.4, 8.6, 2.5) + C(8.6, 15.4, 2.5) + C(15.4, 15.4, 2.5),
  sliders: S('M5 7.5h14M5 12h14M5 16.5h14', 1.6) + C(9, 7.5, 1.9) + C(15, 12, 1.9) + C(10, 16.5, 1.9),
  update: F('M7.5 4h9a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-9a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1z') + S('M12 7.8v6M9.6 11.5L12 13.9l2.4-2.4M9.5 16.5h5', 1.7).replaceAll('#fff', '#3e82f6'),
  guide: F('M7.5 4h9a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-9a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1z') + S('M10.4 9.5a1.7 1.7 0 1 1 2.2 1.6c-.4.2-.6.5-.6.9v.6', 1.6).replaceAll('#fff', '#f5b43c') + C(12, 15, .9, '#f5b43c'),
  info: C(12, 7.4, 1.5) + F('M10.9 10.3h2.2v7.2h-2.2z'),
  location: F('M12 3.5a6 6 0 0 1 6 6c0 4.5-6 11-6 11s-6-6.5-6-11a6 6 0 0 1 6-6z') + C(12, 9.5, 2.2, '#8a5cf5'),
};
const sIcon = (k, bg) => h('span', { class: 'gm-ico gm-sico', style: `background:${bg}` }, svg(S_GLYPH[k] || X_GLYPH[k] || ICONS[k][0]));
const SDOTS = () => svg(C(12, 5.5, 1.8, 'currentColor') + C(12, 12, 1.8, 'currentColor') + C(12, 18.5, 1.8, 'currentColor'), 'gm-sdots');
const sChevron = () => svg(S('M14.5 4.5L7.5 12l7 7.5', 1.5).replaceAll('#fff', 'currentColor'), 'gm-sback');
/** The home screen's date, as One UI writes it: "Thu, December 3". */
const sDate = (d) => t('ui.date.samsung', { weekday: dname(d, { weekday: 'short' }, 'samsung'), month: dname(d, { month: 'long' }, 'samsung'), day: d.getDate() });

function sRow({ k, ico, bg, label, sub }) {
  return h('div', { class: 'gm-row gm-srow' + (ico ? '' : ' gm-row--plain'), dataset: k ? { k } : undefined },
    ico ? sIcon(ico, bg) : null,
    h('div', { class: 'gm-row-main' },
      h('div', { class: 'gm-row-text' }, h('span', { class: 'gm-row-label', text: label }), sub ? h('span', { class: 'gm-row-sub', text: sub }) : null)));
}
/** One UI groups rows into a rounded card with inset dividers. */
const sGroup = (rows, k) => h('div', { class: 'gm-sgroup', dataset: k ? { k } : undefined }, rows);

/** A One UI page whose title sits in the top bar beside a thin back arrow (short pages, such as Safety and emergency). */
function sPage({ title, content, cls = '' }) {
  const scroller = h('div', { class: 'gm-scroll' }, h('div', { class: 'gm-sbar-space' }), content, h('div', { class: 'gm-bottom-space' }));
  const bar = h('div', { class: 'gm-sbar' }, sChevron(), h('span', { class: 'gm-sbar-title', text: title }));
  scroller.addEventListener('scroll', () => bar.classList.toggle('gm-bar--solid', scroller.scrollTop > 4));
  const el = h('div', { class: 'gm-page gm-spage ' + cls }, scroller, bar);
  el.scroller = scroller;
  return el;
}

function sHome() {
  const d = new Date();
  const temp = h('b', { text: '31°' });
  const place = h('span', { text: cityName('KUL', 'samsung') });
  const wxIco = h('span', { class: 'gm-swx-ico' }, svg(WX_ICON.partsun));
  loadWeather().then((r) => {
    place.textContent = cityName(r.city, 'samsung');
    if (r.temp === undefined) return;
    temp.textContent = `${r.temp}°`;
    wxIco.replaceChildren(svg(WX_ICON[wx(r.code, r.day)[1]]));
  });
  const app = (k, label, node) => h('div', { class: 'gm-tile', dataset: { k } }, node, label ? h('span', { class: 'gm-tile-label', text: label }) : null);
  const sq = (glyph, cls = '') => h('span', { class: 'gm-app gm-sapp ' + cls }, glyph);
  const g = (markup) => svg(markup, 'gm-app-g');
  const hr = ((d.getHours() % 12) + d.getMinutes() / 60) * 30; const mn = d.getMinutes() * 6;
  const clock = g(CS(12, 12, 8.6, 1.2, '#c7c9cf') + `<g transform="rotate(${mn} 12 12)">${S('M12 12V5.5', 1.6).replaceAll('#fff', '#1c1c1e')}</g><g transform="rotate(${hr} 12 12)">${S('M12 12V8', 1.6).replaceAll('#fff', '#7b5cf0')}</g>` + C(12, 12, 1.1, '#1c1c1e'));
  const cal = h('span', { class: 'gm-app gm-sapp gm-scal' }, h('i', { dataset: { live: 'dow' }, text: dow(d, 'samsung') }), h('b', { dataset: { live: 'date' }, text: String(d.getDate()) }));
  const petals = g(['#ff9500', '#ffcc00', '#34c759', '#5ac8fa', '#0a84ff', '#af52de', '#ff2d55', '#ff3b30'].map((c, n) => `<ellipse cx="12" cy="7.5" rx="2.8" ry="4.6" fill="${c}" opacity=".9" transform="rotate(${n * 45} 12 12)"/>`).join(''));
  const glyph = (d2, w = 1.9) => svg(S(d2, w).replaceAll('#fff', 'currentColor'));
  return h('div', { class: 'gm-page gm-home gm-shome' },
    h('div', { class: 'gm-swx' }, wxIco, h('div', null, temp, h('span', { class: 'gm-swx-place' }, glyph('M12 20s-5.5-5.6-5.5-9.8a5.5 5.5 0 0 1 11 0C17.5 14.4 12 20 12 20zM12 8.4a1.8 1.8 0 1 1 0 3.6 1.8 1.8 0 0 1 0-3.6z', 1.6), place))),
    h('div', { class: 'gm-sclock' }, h('b', { dataset: { live: 'time' }, text: clockText(d) }), h('span', { dataset: { live: 'sdate' }, text: sDate(d) })),
    h('div', { class: 'gm-sgrid' },
      app('clock', t('ui.samsung.clock'), sq(clock)),
      app('calendar', t('ui.samsung.calendar'), cal),
      app('weather', t('ui.samsung.weather'), sq(g(WX_ICON.partsun), 'gm-sapp--wx')),
      app('gallery', t('ui.samsung.gallery'), sq(petals)),
      app('settings', t('ui.samsung.settings'), sq(g(GEAR('#b9bdc6')), 'gm-sapp--set')),
      app('contacts', t('ui.samsung.contacts'), sq(g(C(12, 9, 3.4, '#f08a24') + F('M5.5 19c1-3.4 3.6-5.2 6.5-5.2s5.5 1.8 6.5 5.2z', '#f08a24')))),
      app('files', t('ui.samsung.my_files'), sq(g(F('M3.5 7.2a1.5 1.5 0 0 1 1.5-1.5h4.2l2 2H19a1.5 1.5 0 0 1 1.5 1.5v8.5a1.5 1.5 0 0 1-1.5 1.5H5a1.5 1.5 0 0 1-1.5-1.5z', '#f5b43c')))),
      app('calc', t('ui.samsung.calculator'), sq(g(S('M8 5v6M5 8h6M13.5 8h5.5M5.5 15l4 4M9.5 15l-4 4M13.5 15.5h5.5M13.5 18.5h5.5', 1.8).replaceAll('#fff', '#2fae5a'))))),
    h('div', { class: 'gm-ssearch' },
      glyph('M10.5 5a5.5 5.5 0 1 1 0 11 5.5 5.5 0 0 1 0-11zM15 15l4.5 4.5', 2.1), h('span'),
      glyph('M12 4a2.5 2.5 0 0 1 2.5 2.5v4.5a2.5 2.5 0 0 1-5 0V6.5A2.5 2.5 0 0 1 12 4zM7 11a5 5 0 0 0 10 0M12 16v3.5'),
      glyph('M4.5 8.5v-2a2 2 0 0 1 2-2h2M15.5 4.5h2a2 2 0 0 1 2 2v2M19.5 15.5v2a2 2 0 0 1-2 2h-2M8.5 19.5h-2a2 2 0 0 1-2-2v-2M12 9.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5z')),
    h('div', { class: 'gm-sdock' },
      app('phone', null, sq(g(F('M7.2 4.5l2.4 2.9-1.4 2a10.5 10.5 0 0 0 6.4 6.4l2-1.4 2.9 2.4-1.4 2.4C11.5 19.6 4.4 12.5 4.8 5.9z', '#3e7cf0')))),
      app('msg', null, sq(g(F('M12 5c4.4 0 8 2.8 8 6.3s-3.6 6.3-8 6.3c-1 0-2-.1-2.9-.4L5 19l1.2-3.4A6 6 0 0 1 4 11.3C4 7.8 7.6 5 12 5z', '#4f86f2')))),
      app('cam', null, sq(g(F('M5 7.5h14a1.5 1.5 0 0 1 1.5 1.5v8A1.5 1.5 0 0 1 19 18.5H5A1.5 1.5 0 0 1 3.5 17V9A1.5 1.5 0 0 1 5 7.5z', '#f4f4f6') + C(12, 13, 3.6, '#1c1c1e') + C(12, 13, 1.6, '#4a4a6a') + C(6.5, 10, .8, '#ff3b30')), 'gm-sapp--cam')),
      app('browser', null, sq(g(CS(12, 12, 7.5, 1.6, '#6b5cf0') + S('M4.5 12h15M12 4.5c2.6 2.6 2.6 12.4 0 15M12 4.5c-2.6 2.6-2.6 12.4 0 15', 1.4).replaceAll('#fff', '#6b5cf0'))))));
}

function sSettings() {
  const scroller = h('div', { class: 'gm-scroll' },
    h('h2', { class: 'gm-slarge', text: t('ui.samsung.settings') }),
    h('div', { class: 'gm-sgroup gm-sacct' }, h('div', null, h('b', { text: t('ui.samsung.your_name') }), h('span', { text: t('ui.samsung.samsung_account') })), h('i')),
    sGroup([sRow({ ico: 'warranty', bg: '#5dbb46', label: t('ui.samsung.warranty_and_care') })]),
    sGroup([
      sRow({ ico: 'wifi', bg: '#3e82f6', label: t('ui.samsung.connections') }),
      sRow({ ico: 'devices', bg: '#3e82f6', label: t('ui.samsung.connected_devices') }),
    ]),
    sGroup([
      sRow({ ico: 'ai', bg: 'linear-gradient(135deg,#7b5cf5,#3e82f6)', label: t('ui.samsung.galaxy_ai') }),
      sRow({ ico: 'modes', bg: '#8a5cf5', label: t('ui.samsung.modes_and_routines') }),
      sRow({ ico: 'sound', bg: '#8a68f0', label: t('ui.samsung.sounds_and_vibration') }),
      sRow({ ico: 'bell', bg: '#ef6122', label: t('ui.samsung.notifications') }),
    ]),
    sGroup([
      sRow({ ico: 'display', bg: '#9fd23c', label: t('ui.samsung.display') }),
      sRow({ ico: 'bat', bg: '#4dbb47', label: t('ui.samsung.battery') }),
    ]),
    sGroup([
      sRow({ ico: 'picture', bg: '#ec5a86', label: t('ui.samsung.wallpaper_and_style') }),
      sRow({ ico: 'themes', bg: '#ec5a86', label: t('ui.samsung.themes') }),
      sRow({ ico: 'home', bg: '#3e82f6', label: t('ui.samsung.home_screen') }),
      sRow({ ico: 'lock', bg: '#3e7cf6', label: t('ui.samsung.lock_screen_and_aod') }),
    ]),
    sGroup([
      sRow({ ico: 'shield', bg: '#7b5cf0', label: t('ui.samsung.security_and_privacy') }),
      sRow({ ico: 'location', bg: '#8a5cf5', label: t('ui.samsung.location') }),
      sRow({ k: 'safety', ico: 'siren', bg: '#e0393b', label: t('ui.samsung.safety_and_emergency') }),
    ]),
    sGroup([sRow({ ico: 'sync', bg: '#3e82f6', label: t('ui.samsung.accounts_and_backup') })]),
    sGroup([sRow({ ico: 'advanced', bg: '#f5b43c', label: t('ui.samsung.advanced_features') })]),
    sGroup([
      sRow({ ico: 'wellbeing', bg: '#4dbb47', label: t('ui.samsung.digital_wellbeing') }),
      sRow({ ico: 'parental', bg: '#3e82f6', label: t('ui.samsung.parental_controls') }),
      sRow({ ico: 'care', bg: '#6c6fb7', label: t('ui.samsung.device_care') }),
      sRow({ ico: 'apps', bg: '#3e82f6', label: t('ui.samsung.apps') }),
    ]),
    sGroup([
      sRow({ ico: 'sliders', bg: '#6c6fb7', label: t('ui.samsung.general_management') }),
      sRow({ ico: 'access', bg: '#4dbb47', label: t('ui.samsung.accessibility') }),
    ]),
    sGroup([
      sRow({ k: 'swup', ico: 'update', bg: '#3e82f6', label: t('ui.samsung.software_update') }),
      sRow({ ico: 'guide', bg: '#f5b43c', label: t('ui.samsung.user_guide') }),
      sRow({ ico: 'info', bg: '#6c6fb7', label: t('ui.samsung.about_phone') }),
    ]),
    h('div', { class: 'gm-sbottom-space' }));
  const glyph = (d, w = 1.9) => svg(S(d, w).replaceAll('#fff', 'currentColor'));
  const el = h('div', { class: 'gm-page gm-spage gm-sset' }, scroller,
    h('div', { class: 'gm-ssearchpill' }, glyph('M10.5 5a5.5 5.5 0 1 1 0 11 5.5 5.5 0 0 1 0-11zM15 15l4.5 4.5', 1.6), h('span', { text: t('ui.samsung.search') }),
      glyph('M12 4a2.5 2.5 0 0 1 2.5 2.5v4.5a2.5 2.5 0 0 1-5 0V6.5A2.5 2.5 0 0 1 12 4zM7 11a5 5 0 0 0 10 0M12 16v3.5', 2)));
  el.scroller = scroller;
  return el;
}

/**
 * Software update: "One UI 9.0" over a soft glow, then Check for updates. States: 'menu' (the ⋮ menu open), 'info'
 * (the Software information sheet, with the Android version) and 'done' (after a check: "Your software is up to
 * date.", no button). Each state is drawn in full, so Back and jumps land on it.
 */
function sSwupd(v, step = {}) {
  const sub = h('span', { class: 'gm-ssub', text: t('ui.samsung.your_software_is_up_to_date'), hidden: true });
  const check = h('span', { class: 'gm-sbtn', dataset: { k: 'check' }, text: t('ui.samsung.check_for_updates') });
  const menu = h('div', { class: 'gm-smenu', hidden: true },
    h('span', { dataset: { k: 'info' }, text: t('ui.samsung.software_information') }), h('span', { text: t('ui.samsung.auto_download') }), h('span', { text: t('ui.samsung.last_update') }));
  const sheet = h('div', { class: 'gm-ssheet-wrap', hidden: true },
    h('div', { class: 'gm-ssheet' },
      h('b', { text: t('ui.samsung.software_information') }),
      h('ul', null,
        h('li', null, h('span', { dataset: { k: 'androidv' }, text: t('ui.samsung.android_version_17') })),
        h('li', { text: t('ui.samsung.security_patch_level_november_5_2026') })),
      h('span', { class: 'gm-ssheet-ok', text: t('ui.samsung.ok') })));
  const el = h('div', { class: 'gm-page gm-spage gm-sswu' },
    h('div', { class: 'gm-sglow' }),
    h('div', { class: 'gm-sswu-top' }, sChevron(), h('span', { class: 'gm-sdots-btn', dataset: { k: 'more' } }, SDOTS())),
    h('div', { class: 'gm-sswu-mid' }, h('div', { class: 'gm-smark', dataset: { k: 'uptodate' } }, h('span', { class: 'gm-sword', text: 'One UI 9.0' }), sub)),
    check, menu, sheet);
  el.setState = (s) => {
    el.querySelectorAll('.gm-pressed').forEach((e) => e.classList.remove('gm-pressed')); // the ⋮ tap, once its menu is open
    menu.hidden = s !== 'menu';
    sheet.hidden = s !== 'info';
    sub.hidden = s !== 'done';
    check.hidden = s === 'done';
  };
  if (step.state) el.setState(step.state);
  return el;
}

/**
 * The update itself: "Downloading update..." with a bar, the time left and Pause, then 'ready': "Update ready to
 * install", the caution notes, Schedule install and Install now. The download action (samsungDownload) fills the bar.
 */
function sUpdate(v, step = {}) {
  const li = (s) => h('li', { text: `• ${s}` });
  const title = h('h2', { text: t('ui.samsung.downloading_update') });
  const sub = h('p', { class: 'gm-supd-sub', text: t('ui.samsung.your_phone_will_restart_after_the'), hidden: true });
  const caution = h('div', { class: 'gm-supd-caution', dataset: { k: 'caution' }, hidden: true },
    h('h3', null, svg(S('M12 4.5l8.5 15h-17z', 1.6).replaceAll('#fff', 'currentColor') + S('M12 10v4.5', 1.6).replaceAll('#fff', 'currentColor') + C(12, 17, .9, 'currentColor')), t('ui.samsung.caution')),
    h('ul', null,
      li(t('ui.samsung.you_wont_be_able_to_use')),
      li(t('ui.samsung.some_settings_may_change_after_the')),
      li(t('ui.samsung.this_update_shouldnt_affect_your_personal'))));
  const hero = h('div', { class: 'gm-shero' }, h('i'));
  const scroller = h('div', { class: 'gm-scroll' }, hero,
    h('div', { class: 'gm-supd-body' }, title, sub,
      h('p', null, t('ui.samsung.security'), h('br'), t('ui.samsung.the_device_is_protected_with_improved')),
      h('p', null, t('ui.samsung.these_changes_may_vary_depending_on'), h('br'),
        t('ui.samsung.to_get_the_best_from_your')),
      h('p', null, t('ui.samsung.learn_more_at'), h('br'), h('u', { text: 'https://doc.samsungmobile.com' })),
      h('hr'),
      h('h3', { text: t('ui.samsung.update_information') }),
      h('ul', null, li(t('ui.samsung.one_ui_version_9_0')), li(t('ui.samsung.android_version_17_2')), li(t('ui.samsung.size_735_95_mb')), li(t('ui.samsung.security_patch_level_november_5_2026_2'))),
      caution),
    h('div', { class: 'gm-supd-space' }));
  const fill = h('i');
  const left = h('span', { text: t('ui.samsung.time_left', { time: '00:00:16' }) });
  const pct = h('span', { text: t('ui.samsung.pct', { pct: 0 }) });
  const dlPanel = h('div', { class: 'gm-supd-foot' }, h('span', { class: 'gm-sprog' }, fill), h('div', { class: 'gm-sprog-row' }, left, pct),
    h('span', { class: 'gm-sbtn gm-sbtn--grey', text: t('ui.samsung.pause') }));
  const readyPanel = h('div', { class: 'gm-supd-foot gm-supd-foot--ready', hidden: true },
    h('span', { class: 'gm-sbtn gm-sbtn--grey', text: t('ui.samsung.schedule_install') }), h('span', { class: 'gm-sbtn', dataset: { k: 'install' }, text: t('ui.samsung.install_now') }));
  const top = h('div', { class: 'gm-supd-top' });
  const el = h('div', { class: 'gm-page gm-spage gm-supd' }, scroller, top,
    h('span', { class: 'gm-shero-btn' }, sChevron()), h('span', { class: 'gm-shero-btn gm-shero-btn--r' }, SDOTS()),
    dlPanel, readyPanel);
  el.dark = true; // white status bar over the artwork, until the notes scroll under it
  scroller.addEventListener('scroll', () => {
    const under = scroller.scrollTop > hero.offsetHeight - 76;
    top.classList.toggle('on', under);
    el.closest('.gm-screen')?.classList.toggle('gm-screen--dark', !under);
  });
  el.scroller = scroller;
  el.parts = { title, fill, left, pct };
  el.setState = (s) => {
    const ready = s === 'ready';
    title.textContent = ready ? t('ui.samsung.update_ready_to_install') : t('ui.samsung.downloading_update');
    sub.hidden = !ready; caution.hidden = !ready;
    hero.classList.toggle('gm-shero--short', ready);
    dlPanel.hidden = ready; readyPanel.hidden = !ready;
  };
  if (step.state) el.setState(step.state);
  return el;
}

/** The restart: "Samsung Galaxy" fades in on black (set as text, not the logo). Not from a screenshot. */
function sRestart() {
  return h('div', { class: 'gm-page gm-boot gm-sboot' }, h('span', { class: 'gm-sboot-word', text: 'Samsung Galaxy' }));
}

function sSafety() {
  return sPage({
    title: t('ui.samsung.safety_and_emergency'),
    content: [
      sGroup([sRow({ label: t('ui.samsung.medical_info') }), sRow({ label: t('ui.samsung.emergency_contacts') })]),
      sGroup([sRow({ label: t('ui.samsung.emergency_sos') }), sRow({ label: t('ui.samsung.emergency_sharing') })]),
      sGroup([
        sRow({ label: t('ui.samsung.silence_notifications_while_driving') }),
        sRow({ label: t('ui.samsung.emergency_location_service') }),
        sRow({ k: 'wea', label: t('ui.samsung.wireless_emergency_alerts') }),
        sRow({ label: t('ui.samsung.crisis_alerts') }),
        sRow({ label: t('ui.samsung.earthquake_alerts') }),
        sRow({ label: t('ui.samsung.unknown_tracker_alerts') }),
      ]),
    ],
  });
}

/** Wireless emergency alerts as Samsung shows Google's module: the title stays in the bar beside a round back button. */
function sWea() {
  const scroller = h('div', { class: 'gm-scroll' }, h('div', { class: 'gm-sbar-space' }), weaContent('samsung'), h('div', { class: 'gm-bottom-space' }));
  const el = h('div', { class: 'gm-page gm-apage gm-awea gm-swea' }, scroller,
    h('div', { class: 'gm-sweabar' }, aBack(), h('span', { class: 'gm-bar-title', text: t('ui.samsung.wireless_emergency_alerts') })));
  el.scroller = scroller;
  return el;
}

const SAMSUNG = {
  skin: 'samsung',
  pages: { home: sHome, settings: sSettings, swupd: sSwupd, upd: sUpdate, restart: sRestart, done: (v) => sSwupd(v, { state: 'done' }), safety: sSafety, wea: sWea },
  get demos() { return {
    check: {
      title: t('demo.samsung.check_your_android_version'),
      steps: [
        { page: 'home', tap: 'settings', say: t('demo.samsung.open_settings') },
        { page: 'settings', scroll: 'swup', tap: 'swup', say: t('demo.samsung.scroll_down_and_tap_software_update') },
        { page: 'swupd', tap: 'more', say: t('demo.samsung.the_big_number_is_your_one') },
        { page: 'swupd', state: 'menu', tap: 'info', say: t('demo.samsung.tap_software_information') },
        { page: 'swupd', state: 'info', mark: 'androidv', say: t('demo.samsung.android_version_shows_your_version_e') },
      ],
      end: {
        q: t('demo.samsung.what_does_android_version_show'),
        options: [
          { label: t('demo.samsung.12_or_higher'), go: 'alerts' },
          { label: t('demo.samsung.11_or_lower'), go: 'update', at: 2 },
        ],
      },
    },
    update: {
      title: t('demo.samsung.update_your_phone'),
      steps: [
        { page: 'home', tap: 'settings', say: t('demo.samsung.open_settings') },
        { page: 'settings', scroll: 'swup', tap: 'swup', say: t('demo.samsung.scroll_down_and_tap_software_update') },
        { page: 'swupd', tap: 'check', say: t('demo.samsung.tap_check_for_updates_connect_to') },
        { page: 'upd', action: 'download', ms: 4800, say: t('demo.samsung.if_an_update_is_found_it') },
        { page: 'upd', state: 'ready', scroll: 'caution', tap: 'install', say: t('demo.samsung.when_it_says_update_ready_to') },
        { page: 'restart', action: 'restart', ms: 3800, say: t('demo.samsung.your_phone_restarts_and_installs_the') },
        { page: 'done', mark: 'uptodate', say: t('demo.samsung.open_software_update_and_tap_check') },
      ],
      end: {
        q: t('demo.samsung.your_phone_is_up_to_date'),
        note: t('demo.samsung.no_update_offered_and_still_below'),
        options: [{ label: t('demo.samsung.next_check_wireless_emergency_alerts'), go: 'alerts' }],
      },
    },
    alerts: {
      title: t('demo.samsung.check_wireless_emergency_alerts'),
      steps: [
        { page: 'home', tap: 'settings', say: t('demo.samsung.open_settings') },
        { page: 'settings', scroll: 'safety', tap: 'safety', say: t('demo.samsung.scroll_down_and_tap_safety_and') },
        { page: 'safety', tap: 'wea', say: t('demo.samsung.tap_wireless_emergency_alerts') },
        { page: 'wea', mark: 'allow', say: t('demo.samsung.make_sure_allow_alerts_is_on') },
        { page: 'wea', scroll: 'types', action: 'switches', check: ['severe', 'amber', 'shooter', 'exercise', 'allclear'], optional: 'test', say: t('demo.samsung.check_that_every_alert_type_is') },
      ],
      end: {
        q: t('demo.samsung.youre_set'),
        note: t('demo.samsung.keep_these_alerts_on_your_phone'),
        link: { href: '#/history', text: t('demo.samsung.view_past_alerts') },
        options: [],
        help: {
          q: t('demo.samsung.dont_see_wireless_emergency_alerts'),
          items: [
            t('demo.samsung.search_settings_for_emergency_alerts'),
            [t('demo.samsung.check_that_your_phone_is_on'), { label: t('demo.samsung.check_android_version'), go: 'check' }],
          ],
        },
      },
    },
  }; },
};

/* ------------------------------------------------------------------ Other Android: stock Android 16 (AOSP), Material 3 */
// Drawn from AOSP's Settings and Wireless emergency alerts layouts and the paths in Google's Android Help. Labels are
// stock Android's (English, UK); phone makers rename and move them. AOSP has no update screen of its own (each maker
// supplies one), so System update is a generic design. Follows the site's light or dark theme, like the iPhone.

/** The At a Glance date, as stock Android writes it: "Thu, 3 Dec". */
function aDate(d) {
  return t('ui.date.aosp', { weekday: dname(d, { weekday: 'short' }, 'aosp'), day: d.getDate(), month: dname(d, { month: 'short' }, 'aosp') });
}
// Glyphs drawn in currentColor, so one icon serves light and dark.
const G = (d, w = 1.8) => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const GF = (d) => `<path d="${d}" fill="currentColor"/>`;
const GC = (cx, cy, r, w = 1.8) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="currentColor" stroke-width="${w}"/>`;
const GD = (cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="currentColor"/>`;
const A_GLYPH = {
  network: G('M3.5 9a12 12 0 0 1 17 0M6.5 12.2a7.6 7.6 0 0 1 11 0M9.5 15.4a3.4 3.4 0 0 1 5 0') + GD(12, 18.6, 1.4),
  devices: G('M4 6.5h11v8H4zM2.5 17.5h14') + G('M18 9h3.5v9.5H18z', 1.6),
  apps: GC(7.5, 7.5, 2.6) + GC(16.5, 7.5, 2.6) + GC(7.5, 16.5, 2.6) + GC(16.5, 16.5, 2.6),
  notif: G('M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 1.5h-15zM10 20.5h4'),
  sound: G('M4 9.5h3.5L12 5.5v13l-4.5-4H4zM15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11'),
  display: GC(12, 12, 3.6) + G('M12 3.5v2M12 18.5v2M3.5 12h2M18.5 12h2M6 6l1.4 1.4M16.6 16.6L18 18M6 18l1.4-1.4M16.6 7.4L18 6'),
  wallpaper: G('M12 3.5a8.5 8.5 0 0 0 0 17c1.2 0 1.8-.8 1.8-1.7 0-1.2-1-1.5-1-2.6 0-1 .8-1.7 1.8-1.7h2a3.9 3.9 0 0 0 3.9-3.9C20.5 6.6 16.7 3.5 12 3.5z') + GD(7.8, 11, 1.2) + GD(10, 7.6, 1.2) + GD(14.2, 7.6, 1.2),
  storage: G('M4 6h16M4 12h16M4 18h10'),
  battery: G('M9 4.5h6M8 6h8a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1z') + GF('M8.8 12h6.4v6.2H8.8z'),
  system: GC(12, 12, 8.5) + G('M12 11v5.5') + GD(12, 8, 1.2),
  about: G('M8 3.5h8a1.5 1.5 0 0 1 1.5 1.5v14a1.5 1.5 0 0 1-1.5 1.5H8A1.5 1.5 0 0 1 6.5 19V5A1.5 1.5 0 0 1 8 3.5zM10.5 17.5h3'),
  security: G('M12 3.5l7 2.8V11c0 4.3-3 7.7-7 9-4-1.3-7-4.7-7-9V6.3z'),
  location: G('M12 20.5s-6-6.2-6-10.8a6 6 0 0 1 12 0c0 4.6-6 10.8-6 10.8z') + GC(12, 9.7, 2.2),
  accounts: GC(9, 9, 3.2) + G('M3.5 19c.8-3 3-4.6 5.5-4.6s4.7 1.6 5.5 4.6M15.5 6.5a3 3 0 0 1 0 5.6M17.5 14.6c1.6.6 2.7 2.1 3 4.4'),
  emergency: G('M12 4v16M5.1 8l13.8 8M5.1 16l13.8-8', 2.2),
  access: GD(12, 5, 1.8) + G('M5 9l7 1.5L19 9M12 10.5V15l-3 5M12 15l3 5'),
  update: G('M8 3.5h8a1.5 1.5 0 0 1 1.5 1.5v14a1.5 1.5 0 0 1-1.5 1.5H8A1.5 1.5 0 0 1 6.5 19V5A1.5 1.5 0 0 1 8 3.5zM12 8v6.5M9.3 12l2.7 2.7 2.7-2.7'),
  play: G('M6.5 4.5l12 7.5-12 7.5z'),
  done: GC(12, 12, 8.5) + G('M8.2 12.3l2.6 2.6 5-5.2'),
  search: GC(10.5, 10.5, 5.8, 2) + G('M15 15l5 5', 2.2),
  mic: G('M12 3.5a2.5 2.5 0 0 1 2.5 2.5v5a2.5 2.5 0 0 1-5 0V6A2.5 2.5 0 0 1 12 3.5zM7 11a5 5 0 0 0 10 0M12 16v4'),
};
const aIcon = (key, tone) => h('span', { class: `gm-aico gm-t-${tone}` }, svg(A_GLYPH[key]));

function aRow({ k, ico, tone = 'blue', label, sub, toggle, liveSub }) {
  return h('div', { class: 'gm-row gm-arow' + (ico ? '' : ' gm-arow--plain'), dataset: k ? { k } : undefined },
    ico ? aIcon(ico, tone) : null,
    h('div', { class: 'gm-row-main' },
      h('div', { class: 'gm-row-text' }, h('span', { class: 'gm-row-label', text: label }),
        sub != null || liveSub ? h('span', { class: 'gm-row-sub', text: sub || '', dataset: liveSub ? { live: liveSub } : undefined }) : null),
      toggle || null));
}
/** Android 16 groups rows into a card: rounded ends, small gaps between rows. */
const aGroup = (rows, k) => h('div', { class: 'gm-agroup', dataset: k ? { k } : undefined }, rows);
const aBack = () => h('span', { class: 'gm-aback' }, svg(G('M19 12H5.5M11 6l-6 6 6 6', 2)));

/** A Settings page: back arrow, large title that gives way to a small one on scroll. */
function aPage({ title, back = true, content, cls = '' }) {
  const big = h('h2', { class: 'gm-alarge', text: title });
  const scroller = h('div', { class: 'gm-scroll' }, big, content, h('div', { class: 'gm-bottom-space' }));
  const bar = h('div', { class: 'gm-abar' }, back ? aBack() : null, h('span', { class: 'gm-bar-title', text: title }));
  scroller.addEventListener('scroll', () => {
    bar.classList.toggle('gm-bar--solid', scroller.scrollTop > 40);
    big.style.opacity = String(Math.max(0, 1 - scroller.scrollTop / 60)); // the large title fades as it collapses
  });
  const el = h('div', { class: 'gm-page gm-apage ' + cls }, scroller, bar);
  el.scroller = scroller;
  return el;
}

/** Launcher icons: themed (one tone, like Material You's themed icons), so no maker's artwork is copied. */
function aApp(k, label, tone, glyph) {
  return h('div', { class: 'gm-tile', dataset: { k } }, h('span', { class: `gm-aapp gm-t-${tone}` }, glyph), label ? h('span', { class: 'gm-tile-label', text: label }) : null);
}
function aClockGlyph() {
  const d = new Date();
  const hr = ((d.getHours() % 12) + d.getMinutes() / 60) * 30; const mn = d.getMinutes() * 6;
  return svg(GC(12, 12, 8) + `<g transform="rotate(${hr} 12 12)">${G('M12 12V8', 2)}</g><g transform="rotate(${mn} 12 12)">${G('M12 12V6', 1.6)}</g>` + GD(12, 12, 1.1));
}
function aHome() {
  const d = new Date();
  const temp = h('span', { text: '31°C' });
  const wxIco = h('span', { class: 'gm-glance-ico' }, svg(WX_ICON.cloud));
  loadWeather().then((r) => {
    if (r.temp === undefined) return;
    temp.textContent = `${r.temp}°C`;
    wxIco.replaceChildren(svg(WX_ICON[wx(r.code, r.day)[1]]));
  });
  const cal = h('span', { class: 'gm-acal' }, h('i'), h('b', { dataset: { live: 'date' }, text: String(d.getDate()) }));
  return h('div', { class: 'gm-page gm-home gm-ahome' },
    h('div', { class: 'gm-glance' },
      h('span', { class: 'gm-glance-date', dataset: { live: 'glance' }, text: aDate(d) }),
      h('span', { class: 'gm-glance-wx' }, wxIco, temp)),
    h('div', { class: 'gm-agrid' },
      aApp('clock', t('ui.aosp.clock'), 'grey', aClockGlyph()),
      aApp('calendar', t('ui.aosp.calendar'), 'blue', cal),
      aApp('gallery', t('ui.aosp.gallery'), 'teal', svg(G('M4.5 5.5h15v13h-15z') + G('M4.5 16l4.5-4.5 3.5 3.5 2.5-2.5 4.5 4.5') + GD(15.5, 9, 1.4))),
      aApp('files', t('ui.aosp.files'), 'yellow', svg(G('M3.5 7a1.5 1.5 0 0 1 1.5-1.5h4l2 2h8A1.5 1.5 0 0 1 20.5 9v8.5A1.5 1.5 0 0 1 19 19H5a1.5 1.5 0 0 1-1.5-1.5z'))),
      aApp('contacts', t('ui.aosp.contacts'), 'orange', svg(GC(12, 9, 3.4) + G('M5.5 19c1-3.2 3.6-5 6.5-5s5.5 1.8 6.5 5'))),
      aApp('calc', t('ui.aosp.calculator'), 'purple', svg(G('M8 5v6M5 8h6M13.5 8h5.5M5.5 15.5l4 4M9.5 15.5l-4 4M13.5 15.5h5.5M13.5 19h5.5'))),
      aApp('recorder', t('ui.aosp.recorder'), 'red', svg(GD(12, 12, 4) + GC(12, 12, 7.5))),
      aApp('settings', t('ui.aosp.settings'), 'grey', svg(GEAR('currentColor')))),
    h('div', { class: 'gm-adock' },
      aApp('phone', null, 'green', svg(G('M7.2 4.5l2.4 2.9-1.4 2a10.5 10.5 0 0 0 6.4 6.4l2-1.4 2.9 2.4-1.4 2.4C11.5 19.6 4.4 12.5 4.8 5.9z'))),
      aApp('msg', null, 'blue', svg(G('M5 5.5h14a1 1 0 0 1 1 1V15a1 1 0 0 1-1 1H9l-4 3.5V6.5a1 1 0 0 1 1-1z'))),
      aApp('browser', null, 'teal', svg(GC(12, 12, 8) + G('M4 12h16M12 4c2.6 2.6 2.6 13.4 0 16M12 4c-2.6 2.6-2.6 13.4 0 16'))),
      aApp('cam', null, 'grey', svg(G('M4 8h3l1.6-2.2h6.8L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z') + GC(12, 13, 3.4)))),
    h('div', { class: 'gm-asearch' }, svg(A_GLYPH.search), h('span'), svg(A_GLYPH.mic)));
}

function aSettings() {
  return aPage({
    title: t('ui.aosp.settings'), back: false, cls: 'gm-aset',
    content: [
      h('div', { class: 'gm-asearchbox' }, svg(A_GLYPH.search), h('span', { text: t('ui.aosp.search_settings') })),
      aGroup([
        aRow({ ico: 'network', tone: 'blue', label: t('ui.aosp.network_and_internet'), sub: t('ui.aosp.mobile_wi_fi_hotspot') }),
        aRow({ ico: 'devices', tone: 'teal', label: t('ui.aosp.connected_devices'), sub: t('ui.aosp.bluetooth_pairing') }),
      ]),
      aGroup([
        aRow({ ico: 'apps', tone: 'orange', label: t('ui.aosp.apps'), sub: t('ui.aosp.recent_apps_default_apps') }),
        aRow({ ico: 'notif', tone: 'red', label: t('ui.aosp.notifications'), sub: t('ui.aosp.notification_history_conversations') }),
        aRow({ ico: 'sound', tone: 'purple', label: t('ui.aosp.sound_and_vibration'), sub: t('ui.aosp.volume_haptics_do_not_disturb') }),
        aRow({ ico: 'display', tone: 'yellow', label: t('ui.aosp.display'), sub: t('ui.aosp.dark_theme_font_size_brightness') }),
        aRow({ ico: 'wallpaper', tone: 'purple', label: t('ui.aosp.wallpaper_and_style'), sub: t('ui.aosp.colours_themed_icons_app_grid') }),
      ]),
      aGroup([
        aRow({ ico: 'storage', tone: 'teal', label: t('ui.aosp.storage'), sub: t('ui.aosp.45_used_70_gb_free') }),
        aRow({ ico: 'battery', tone: 'green', label: t('ui.aosp.battery'), liveSub: 'batpct' }),
        aRow({ k: 'system', ico: 'system', tone: 'grey', label: t('ui.aosp.system'), sub: t('ui.aosp.languages_gestures_time_backup') }),
        aRow({ k: 'about', ico: 'about', tone: 'blue', label: t('ui.aosp.about_phone'), sub: t('ui.aosp.android_phone') }),
      ]),
      aGroup([
        aRow({ ico: 'security', tone: 'green', label: t('ui.aosp.security_and_privacy'), sub: t('ui.aosp.app_security_device_lock_permissions') }),
        aRow({ ico: 'location', tone: 'teal', label: t('ui.aosp.location'), sub: t('ui.aosp.on') }),
        aRow({ ico: 'accounts', tone: 'orange', label: t('ui.aosp.passwords_and_accounts'), sub: t('ui.aosp.saved_passwords_autofill_synced_accounts') }),
        aRow({ k: 'emergency', ico: 'emergency', tone: 'red', label: t('ui.aosp.safety_and_emergency'), sub: t('ui.aosp.emergency_sos_medical_info_alerts') }),
      ]),
      aGroup([aRow({ ico: 'access', tone: 'purple', label: t('ui.aosp.accessibility'), sub: t('ui.aosp.display_interaction_audio') })]),
    ],
  });
}

// About phone: no phone number, IMEI or addresses are drawn (see docs/GUIDE-MOCKUPS.md, privacy rules).
function aAbout() {
  return aPage({
    title: t('ui.aosp.about_phone'),
    content: [
      aGroup([aRow({ label: t('ui.aosp.device_name'), sub: t('ui.aosp.android_phone') })]),
      aGroup([aRow({ label: t('ui.aosp.legal_information') }), aRow({ label: t('ui.aosp.regulatory_labels') }), aRow({ label: t('ui.aosp.safety_and_regulatory_manual') })]),
      aGroup([
        aRow({ label: t('ui.aosp.sim_status'), sub: t('ui.aosp.carrier') }),
        aRow({ label: t('ui.aosp.model'), sub: t('ui.aosp.android_phone') }),
        aRow({ k: 'androidv', label: t('ui.aosp.android_version'), sub: '16' }),
        aRow({ label: t('ui.aosp.battery_information') }),
      ]),
      aGroup([aRow({ label: t('ui.aosp.build_number'), sub: 'BP4A.251105.006' })]),
    ],
  });
}

function aVersion() {
  return aPage({
    title: t('ui.aosp.android_version'),
    content: [
      aGroup([
        aRow({ k: 'ver', label: t('ui.aosp.android_version'), sub: '16' }),
        aRow({ label: t('ui.aosp.android_security_update'), sub: t('ui.aosp.5_november_2026') }),
        aRow({ label: t('ui.aosp.google_play_system_update'), sub: t('ui.aosp.1_november_2026') }),
        aRow({ label: t('ui.aosp.baseband_version'), sub: 'g5400-00123-251020' }),
        aRow({ label: t('ui.aosp.kernel_version'), sub: '6.6.56-android16-11' }),
        aRow({ label: t('ui.aosp.build_number'), sub: 'BP4A.251105.006' }),
      ]),
    ],
  });
}

function aSystem() {
  return aPage({
    title: t('ui.aosp.system'),
    content: [
      aGroup([
        aRow({ label: t('ui.aosp.languages'), sub: t('ui.aosp.system_languages_app_languages_speech') }),
        aRow({ label: t('ui.aosp.keyboard'), sub: t('ui.aosp.on_screen_keyboard_tools') }),
        aRow({ label: t('ui.aosp.gestures') }),
        aRow({ label: t('ui.aosp.date_and_time'), sub: t('ui.aosp.gmt_08_00_malaysia_time') }),
      ]),
      aGroup([aRow({ k: 'swup', ico: 'update', tone: 'blue', label: t('ui.aosp.software_updates'), sub: t('ui.aosp.update_available') })]),
      aGroup([aRow({ label: t('ui.aosp.multiple_users') }), aRow({ label: t('ui.aosp.reset_options') })]),
    ],
  });
}

function aSwUpdates() {
  return aPage({
    title: t('ui.aosp.software_updates'),
    content: [aGroup([
      aRow({ k: 'sysupd', label: t('ui.aosp.system_update'), sub: t('ui.aosp.update_available') }),
      aRow({ label: t('ui.aosp.google_play_system_update'), sub: t('ui.aosp.1_november_2026') }),
    ])],
  });
}

/**
 * System update, in a generic design. States: 'avail' (Download and install), 'ready' (installed, Restart now).
 * The download action (aospDownload) moves 'avail' to 'ready' in place; a jump lands on the step's own state.
 */
function aSysUpdate(v, step = {}) {
  const head = h('h3', { text: t('ui.aosp.update_available') });
  const meta = h('p', { class: 'gm-asys-meta', text: 'Android 16 · 1.2 GB' });
  const label = h('span', { class: 'gm-asys-label', text: t('ui.aosp.downloading_pct', { pct: 0 }) });
  const bar = h('span', { class: 'gm-aprog' }, h('i'));
  const sub = h('span', { class: 'gm-asys-sub', text: t('ui.aosp.you_can_keep_using_your_phone') });
  const prog = h('div', { class: 'gm-asys-prog', hidden: true }, label, bar, sub);
  const dl = h('span', { class: 'gm-abtn', dataset: { k: 'dl' }, text: t('ui.aosp.download_and_install') });
  const rs = h('span', { class: 'gm-abtn', dataset: { k: 'restart' }, text: t('ui.aosp.restart_now'), hidden: true });
  const scroller = h('div', { class: 'gm-scroll' },
    h('span', { class: 'gm-asys-ico' }, svg(A_GLYPH.update)),
    head, meta,
    h('p', { text: t('ui.aosp.this_update_brings_the_latest_android') }),
    h('p', { class: 'gm-asys-tip', text: t('ui.aosp.connect_to_wi_fi_and_keep') }),
    prog, h('div', { class: 'gm-bottom-space' }));
  const el = h('div', { class: 'gm-page gm-apage gm-asys' }, scroller, h('div', { class: 'gm-abar' }, aBack()), dl, rs);
  el.scroller = scroller;
  el.parts = { head, meta, label, bar, sub, prog, dl, rs };
  el.setState = (s) => {
    const ready = s === 'ready';
    dl.hidden = ready; rs.hidden = !ready; prog.hidden = !ready;
    if (ready) {
      head.textContent = t('ui.aosp.restart_to_finish');
      label.textContent = t('ui.aosp.update_installed');
      bar.firstChild.style.transition = 'none'; bar.firstChild.style.width = '100%';
      sub.textContent = t('ui.aosp.restart_your_phone_to_finish_installing');
    }
  };
  if (step.state) el.setState(step.state);
  return el;
}

/** The restart: a plain boot animation on black (no maker's logo). */
function aRestart() {
  return h('div', { class: 'gm-page gm-boot gm-aboot' }, h('span', { class: 'gm-aboot-word', text: 'ANDROID' }));
}

function aDone() {
  const scroller = h('div', { class: 'gm-scroll' },
    h('div', { dataset: { k: 'uptodate' }, class: 'gm-asys-done' },
      h('span', { class: 'gm-asys-ico gm-asys-ico--ok' }, svg(A_GLYPH.done)),
      h('h3', { text: t('ui.aosp.your_system_is_up_to_date') })),
    aGroup([
      aRow({ label: t('ui.aosp.android_version'), sub: '16' }),
      aRow({ label: t('ui.aosp.android_security_update'), sub: t('ui.aosp.5_december_2026') }),
      aRow({ label: t('ui.aosp.last_checked_for_update'), sub: t('ui.aosp.just_now') }),
    ]),
    h('div', { class: 'gm-bottom-space' }));
  const el = h('div', { class: 'gm-page gm-apage gm-asys' }, scroller, h('div', { class: 'gm-abar' }, aBack()),
    h('span', { class: 'gm-abtn gm-abtn--tonal', text: t('ui.aosp.check_for_update') }));
  el.scroller = scroller;
  return el;
}

function aEmergency() {
  return aPage({
    title: t('ui.aosp.safety_and_emergency'),
    content: [
      aGroup([aRow({ label: t('ui.aosp.medical_information'), sub: t('ui.aosp.name_blood_type_and_more') }), aRow({ label: t('ui.aosp.emergency_contacts'), sub: t('ui.aosp.add_contacts') })]),
      aGroup([aRow({ label: t('ui.aosp.emergency_sos') }), aRow({ label: t('ui.aosp.emergency_location_service'), sub: t('ui.aosp.on') })]),
      aGroup([aRow({ label: t('ui.aosp.earthquake_alerts'), sub: t('ui.aosp.on') }), aRow({ label: t('ui.aosp.crisis_alerts') })]),
      aGroup([aRow({ k: 'wea', label: t('ui.aosp.wireless_emergency_alerts') })]),
    ],
  });
}

// Wireless emergency alerts: the same Material module as on the Xiaomi screen (see weaContent).
function aWea() {
  return aPage({ title: t('ui.aosp.wireless_emergency_alerts'), cls: 'gm-awea', content: weaContent('aosp') });
}

const AOSP = {
  skin: 'aosp',
  pages: {
    home: aHome, settings: aSettings, about: aAbout, version: aVersion, system: aSystem, swup: aSwUpdates,
    sysupd: aSysUpdate, restart: aRestart, done: aDone, emergency: aEmergency, wea: aWea,
  },
  get demos() { return {
    check: {
      title: t('demo.aosp.check_your_android_version'),
      steps: [
        { page: 'home', tap: 'settings', say: t('demo.aosp.open_settings') },
        { page: 'settings', scroll: 'about', tap: 'about', say: t('demo.aosp.scroll_down_and_tap_about_phone') },
        { page: 'about', scroll: 'androidv', tap: 'androidv', say: t('demo.aosp.tap_android_version') },
        { page: 'version', mark: 'ver', say: t('demo.aosp.android_version_shows_your_version_e') },
      ],
      end: {
        q: t('demo.aosp.what_does_android_version_show'),
        options: [
          { label: t('demo.aosp.12_or_higher'), go: 'alerts' },
          { label: t('demo.aosp.11_or_lower'), go: 'update', at: 1 },
        ],
      },
    },
    update: {
      title: t('demo.aosp.update_your_phone'),
      steps: [
        { page: 'home', tap: 'settings', say: t('demo.aosp.open_settings') },
        { page: 'settings', scroll: 'system', tap: 'system', say: t('demo.aosp.scroll_down_and_tap_system') },
        { page: 'system', tap: 'swup', say: t('demo.aosp.tap_software_updates') },
        { page: 'swup', tap: 'sysupd', say: t('demo.aosp.tap_system_update') },
        { page: 'sysupd', tap: 'dl', say: t('demo.aosp.if_an_update_is_available_tap') },
        { page: 'sysupd', action: 'download', ms: 8600, say: t('demo.aosp.wait_while_the_update_downloads_and') },
        { page: 'sysupd', state: 'ready', tap: 'restart', say: t('demo.aosp.tap_restart_now_to_finish') },
        { page: 'restart', action: 'restart', ms: 3800, say: t('demo.aosp.your_phone_restarts_this_can_take') },
        { page: 'done', mark: 'uptodate', say: t('demo.aosp.open_system_update_again_it_should') },
      ],
      end: {
        q: t('demo.aosp.your_phone_is_up_to_date'),
        note: t('demo.aosp.no_update_offered_and_still_below'),
        options: [{ label: t('demo.aosp.next_check_wireless_emergency_alerts'), go: 'alerts' }],
      },
    },
    alerts: {
      title: t('demo.aosp.check_wireless_emergency_alerts'),
      steps: [
        { page: 'home', tap: 'settings', say: t('demo.aosp.open_settings') },
        { page: 'settings', scroll: 'emergency', tap: 'emergency', say: t('demo.aosp.scroll_down_and_tap_safety_and') },
        { page: 'emergency', scroll: 'wea', tap: 'wea', say: t('demo.aosp.tap_wireless_emergency_alerts') },
        { page: 'wea', mark: 'allow', say: t('demo.aosp.make_sure_allow_alerts_is_on') },
        { page: 'wea', scroll: 'types', action: 'switches', check: ['severe', 'amber', 'shooter', 'exercise', 'allclear'], optional: 'test', say: t('demo.aosp.check_that_every_alert_type_is') },
      ],
      end: {
        q: t('demo.aosp.youre_set'),
        note: t('demo.aosp.keep_these_alerts_on_your_phone'),
        link: { href: '#/history', text: t('demo.aosp.view_past_alerts') },
        options: [],
        help: {
          q: t('demo.aosp.dont_see_wireless_emergency_alerts'),
          items: [
            t('demo.aosp.phone_makers_move_it_try_settings'),
            [t('demo.aosp.check_that_your_phone_is_on'), { label: t('demo.aosp.check_android_version'), go: 'check' }],
          ],
        },
      },
    },
  }; },
};

IPHONE.pages = PAGES;
const TREES = { iphone: IPHONE, samsung: SAMSUNG, xiaomi: XIAOMI, other: AOSP };

/* ------------------------------------------------------------------ player */

const easeInOut = (t) => (t < .5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

function ensureCss() {
  if (document.querySelector('link[data-gm-css]')) return;
  const href = new URL('../css/guide-mockup.css', import.meta.url).href;
  document.head.append(h('link', { rel: 'stylesheet', href, 'data-gm-css': true }));
}

/**
 * A drawn phone that plays one demo from a brand's tree. The Guide page drives it (js/pages/guide.js):
 * it owns the step text, buttons and overlays; this module owns the screens and their animations.
 * opts.frame: the phone's body (see frameFor in js/pages/guide.js). 'se' draws the iPhone SE screens.
 * @returns {null | { el: HTMLElement, screen: HTMLElement, demo: object, i: number,
 *   start(key: string, at?: number): void, go(n: number, animate?: boolean): void, advance(): void, stop(): void,
 *   destroy(): void }}
 */
export function createPhone(brand, demoKey, opts = {}) {
  const tree = TREES[brand];
  if (!tree || !tree.demos[demoKey]) return null;
  ensureCss();

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let timers = [];
  let frame = 0;
  const later = (fn, ms) => timers.push(setTimeout(fn, reduced ? 0 : ms));
  const stop = () => { timers.forEach(clearTimeout); timers = []; cancelAnimationFrame(frame); };

  const ios = tree.skin === 'ios';
  const aosp = tree.skin === 'aosp';
  const xiaomi = tree.skin === 'xiaomi';
  const samsung = tree.skin === 'samsung';
  const v = { se: ios && opts.frame === 'se', pct: xiaomi, wifiFirst: samsung };
  const stage = h('div', { class: 'gm-stage' });
  const screen = h('div', { class: 'gm-screen' }, stage, statusBar(v), h('div', { class: 'gm-island' }), h('div', { class: 'gm-homebar' }));
  const el = h('div', { class: `gm-phone gm--${tree.skin}`, 'aria-hidden': 'true', dataset: opts.frame ? { frame: opts.frame } : undefined }, screen);
  // Every phone keeps the visitor's time, date and battery current while they are on the page.
  const stopLive = startLive(el);

  let demo = null; let i = 0; let current = null;

  /** Start a demo of this brand at step `at`, without animating in. */
  function start(key, at = 0) {
    stop();
    demo = tree.demos[key];
    stage.replaceChildren(); current = null;
    go(at, false);
  }

  /** Show step n. Without animation (Back, jumps) it lands on the step's end state. */
  function go(n, animate = true) {
    stop();
    i = n;
    showPage(demo.steps[i], animate);
  }

  /** Tap feedback on the current target, then the next step. */
  function advance() {
    if (i >= demo.steps.length - 1) return;
    const step = demo.steps[i];
    const t = step.tap && current && current.querySelector(`[data-k="${step.tap}"]`);
    if (t) { t.classList.add('gm-pressed'); later(() => go(i + 1), 180); } else go(i + 1);
  }

  function showPage(step, animate) {
    const prev = demo.steps[i - 1];
    const samePage = animate && current && prev && prev.page === step.page;
    if (!samePage) {
      const next = tree.pages[step.page](v, step);
      paintLive(next, tree.skin);
      if (animate && current && !reduced) {
        const old = current;
        // Into and out of the restart, the screen fades; from the home screen an app zooms open.
        const boot = ['restart', 'done'].includes(step.page) || (prev && prev.page === 'restart');
        const kind = boot ? 'fade' : prev && prev.page === 'home' ? 'zoom' : 'push';
        // The app opens from its own icon.
        const icon = kind === 'zoom' && prev.tap && old.querySelector(`[data-k="${prev.tap}"]`);
        if (icon) {
          const a = icon.getBoundingClientRect(); const b = old.getBoundingClientRect();
          if (b.width) next.style.transformOrigin = `${((a.left + a.width / 2 - b.left) / b.width) * 100}% ${((a.top + a.height / 2 - b.top) / b.height) * 100}%`;
        }
        next.classList.add(`gm-${kind}-in`);
        old.classList.add(`gm-${kind}-out`);
        later(() => old.remove(), 450);
        stage.append(next);
      } else {
        stage.replaceChildren(next);
      }
      current = next;
      screen.classList.toggle('gm-screen--dark', step.page === 'home' || step.page === 'restart' || !!next.dark);
      screen.classList.toggle('gm-screen--boot', step.page === 'restart'); // no status bar while restarting
    }
    const pg = current;
    // A step can name a state of the page it stays on (the Android update screens: 'ready' after the install).
    if (samePage && step.state && pg.setState) pg.setState(step.state);
    const delay = samePage || !animate ? 150 : 480;
    // Back and jumps land on the end state of the step's scroll, without playing it.
    if (step.scroll) later(() => scrollTo(pg, step.scroll, animate), delay);
    const after = delay + (step.scroll && animate ? 1100 : 0);
    later(() => highlight(pg, step), after);
    if (step.action === 'switches') later(() => (step.flip ? flipSwitches(pg, step.flip) : checkSwitches(pg, step.check || [])), after);
    if (step.action === 'download') later(() => (ios ? iosDownload(pg) : aosp ? aospDownload(pg) : samsung ? samsungDownload(pg) : xiaomiDownload(pg)), after);
    if (step.action === 'restart') (ios ? iosRestart : androidRestart)(pg, after);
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

  function flipSwitches(pg, keys) {
    keys.forEach((k, n) => {
      later(() => pg.querySelector(`.gm-sw[data-k="${k}"], .gm-msw[data-k="${k}"]`)?.classList.add('gm-on'), 700 + n * 900);
    });
  }

  /** Switches that are already on: mark each as checked in turn, so the page's red box can walk down them. */
  function checkSwitches(pg, keys) {
    keys.forEach((k, n) => {
      later(() => pg.querySelector(`.gm-sw[data-k="${k}"], .gm-msw[data-k="${k}"]`)?.classList.add('gm-seen'), 700 + n * 900);
    });
  }

  /** iOS: the size line counts down the time left while the bar fills, then Preparing and Verifying. */
  function iosDownload(pg) {
    const meta = pg.querySelector('.gm-swu-size');
    const bar = pg.querySelector('.gm-swu-bar');
    if (!meta || !bar) return;
    pg.querySelector('.gm-swu-actions').hidden = true;
    pg.querySelector('.gm-swu-foot').hidden = true;
    bar.hidden = false;
    const fill = bar.firstChild;
    fill.style.transition = 'none';
    fill.style.width = '0%';
    meta.textContent = t('ui.ios.minutes_left', { count: 15 });
    later(() => { fill.style.transition = reduced ? 'none' : 'width 5.6s linear'; fill.style.width = '100%'; }, 60);
    for (let m = 14; m >= 1; m--) later(() => { meta.textContent = t('ui.ios.minutes_left', { count: m }); }, 60 + (15 - m) * 380);
    later(() => { meta.textContent = t('ui.ios.preparing_update'); }, 5900);
    later(() => { meta.textContent = t('ui.ios.verifying_update'); }, 6800);
  }

  /** The restart: the logo appears on black, then the install bar fills. */
  function iosRestart(pg, after) {
    const logo = pg.querySelector('.gm-boot-logo');
    const bar = pg.querySelector('.gm-boot-bar');
    const fill = bar.firstChild;
    logo.classList.remove('on'); bar.classList.remove('on');
    fill.style.transition = 'none'; fill.style.width = '0%';
    later(() => logo.classList.add('on'), after + 500);
    later(() => { bar.classList.add('on'); fill.style.transition = reduced ? 'none' : 'width 3.6s cubic-bezier(.4,0,.6,1)'; fill.style.width = '100%'; }, after + 1100);
  }

  /** Stock Android: download with a percentage, then two install stages, then Restart now. */
  function aospDownload(pg) {
    const p = pg.parts;
    if (!p) return;
    const fill = p.bar.firstChild;
    p.dl.hidden = true; p.rs.hidden = true; p.prog.hidden = false;
    p.head.textContent = t('ui.aosp.update_available');
    p.sub.textContent = t('ui.aosp.you_can_keep_using_your_phone');
    const fillTo = (pct, ms) => { fill.style.transition = reduced || !ms ? 'none' : `width ${ms}ms linear`; fill.style.width = `${pct}%`; };
    fillTo(0, 0);
    p.label.textContent = t('ui.aosp.downloading_pct', { pct: 0 });
    later(() => fillTo(100, 3900), 60);
    for (let n = 1; n <= 20; n++) later(() => { p.label.textContent = t('ui.aosp.downloading_pct', { pct: n * 5 }); }, 60 + n * 195);
    later(() => { fillTo(0, 0); p.label.textContent = t('ui.aosp.installing_step', { step: 1, total: 2 }); }, 4300);
    later(() => fillTo(100, 1700), 4360);
    later(() => { fillTo(0, 0); p.label.textContent = t('ui.aosp.installing_step', { step: 2, total: 2 }); }, 6200);
    later(() => fillTo(100, 1500), 6260);
    later(() => pg.setState('ready'), 7900);
  }

  /** Xiaomi: the wordmark shrinks to the card's corner and the button fills: Downloading, Installing, Restart now. */
  function xiaomiDownload(pg) {
    const p = pg.parts;
    if (!p) return;
    p.dl.hidden = true; p.rs.hidden = true; p.prog.hidden = false;
    p.card.classList.add('gm-xcard--small');
    const fillTo = (pct, ms) => { p.fill.style.transition = reduced || !ms ? 'none' : `width ${ms}ms linear`; p.fill.style.width = `${pct}%`; };
    fillTo(0, 0);
    p.label.textContent = t('ui.xiaomi.downloading_pct', { pct: 0 });
    later(() => fillTo(100, 4000), 60);
    for (let n = 1; n <= 20; n++) later(() => { p.label.textContent = t('ui.xiaomi.downloading_pct', { pct: n * 5 }); }, 60 + n * 200);
    later(() => { fillTo(0, 0); p.label.textContent = t('ui.xiaomi.installing_pct', { pct: 0 }); }, 4400);
    later(() => fillTo(100, 2400), 4460);
    for (let n = 1; n <= 10; n++) later(() => { p.label.textContent = t('ui.xiaomi.installing_pct', { pct: n * 10 }); }, 4460 + n * 240);
    later(() => pg.setState('ready'), 7100);
  }

  /** Samsung: the bar fills while the time left counts down, then Update ready to install. */
  function samsungDownload(pg) {
    const p = pg.parts;
    if (!p) return;
    pg.setState('dl');
    p.fill.style.transition = 'none'; p.fill.style.width = '0%';
    p.pct.textContent = t('ui.samsung.pct', { pct: 0 }); p.left.textContent = t('ui.samsung.time_left', { time: '00:00:16' });
    later(() => { p.fill.style.transition = reduced ? 'none' : 'width 4s linear'; p.fill.style.width = '100%'; }, 60);
    for (let n = 1; n <= 20; n++) {
      later(() => {
        p.pct.textContent = t('ui.samsung.pct', { pct: n * 5 });
        p.left.textContent = t('ui.samsung.time_left', { time: `00:00:${String(Math.round(16 * (1 - n / 20))).padStart(2, '0')}` });
      }, 60 + n * 200);
    }
    later(() => pg.setState('ready'), 4400);
  }

  /** Android restart: the boot word fades in on black. */
  function androidRestart(pg, after) {
    const word = pg.querySelector('.gm-aboot-word, .gm-xboot-word, .gm-sboot-word');
    if (!word) return;
    word.classList.remove('on');
    later(() => word.classList.add('on'), after + 400);
  }

  start(demoKey, 0);
  const destroy = () => { stop(); stopLive(); };
  return { el, screen, start, go, advance, stop, destroy, get i() { return i; }, get demo() { return demo; } };
}
