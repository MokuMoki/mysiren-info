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
const SKIN_OF = /^(?:ui|demo)\.(?:date\.)?(ios|samsung|xiaomi|redmagic|aosp)\b/;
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
    else if (k === 'rdate') el.textContent = rDate(d);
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
  // The play button on white, like the video app's own icon, in MePipe blue (Nicholas's request).
  mepipe: () => { const [g, d] = lg([[0, '#5aa2ff'], [1, '#1d5ad8']]);
    return tile(`<defs>${d}</defs><rect width="60" height="60" fill="#fff"/><rect x="9" y="16" width="42" height="29" rx="9" fill="url(#${g})"/><path d="M25.5 23.2l12 7.3-12 7.3z" fill="#fff"/>`); },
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
  // The Easter egg MePipe (mePipe), after Weather; the SE's smaller screen has no room for it.
  if (!v.se) { const mp = appTile('mepipe', MEPIPE); mp.dataset.app = 'mepipe'; grid.push(mp); }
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

/* ------------------------------------------------------------------ iPhone Easter egg: MePipe */
// A made-up video app on the iPhone 11+ home screen (row 4, column 1, after Weather; not on the SE). Its layout follows
// the dark mode of a video app's iPhone screens that Nicholas supplied (Home, Shorts, Create, You), at his request;
// its icon and logo are a blue play button like that app's, also at his request (blue, never its red, name or
// wordmark); the name, other icons and art are original. Nothing in it is a real video: the titles are parodies of famous videos,
// the same in every language (never translated, like alert text), and the channels are made up. Nothing on Home opens;
// only the Shorts player moves, a rickroll whose 80s-style loop is original (drums, bass and chords, no real song's
// melody, nowhere near the alert tone), started by the visitor's own tap and muted with its speaker button.
const MEPIPE = 'MePipe';
let mpMuted = false; // the Shorts speaker button, for this visit only (never stored)

// The logo: a white play triangle on a blue rounded "play button", as on the home-screen icon.
const MP_MARK = '<rect x="1" y="5" width="22" height="15.4" rx="4.6" fill="#3d8bff"/><path d="M9.7 8.9l6.1 3.8-6.1 3.8z" fill="#fff"/>';
const W = (d, w = 1.8) => S(d, w);
const MPI = {
  bell: W('M6.5 16v-4.5a5.5 5.5 0 0 1 11 0V16l1.5 2h-14zM10 20.5a2.2 2.2 0 0 0 4 0'),
  search: CS(10.5, 10.5, 6, 1.8) + W('M15 15l5 5'),
  home: F('M12 3.6l8 6.7V20a1 1 0 0 1-1 1h-4.6v-6h-4.8v6H5a1 1 0 0 1-1-1v-9.7z'),
  shorts: W('M8.5 3.5h7a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2h-7a2 2 0 0 1-2-2v-13a2 2 0 0 1 2-2z') + F('M10.5 9.2l4.2 2.8-4.2 2.8z'),
  create: CS(12, 12, 9, 1.7) + W('M12 7.8v8.4M7.8 12h8.4'),
  you: CS(12, 12, 9.2, 1.6) + C(12, 10, 3.1) + F('M6.4 17.9a6.6 5.4 0 0 1 11.2 0 8.6 8.6 0 0 1-11.2 0z'),
  like: W('M7.5 11v9h-3v-9zM7.5 11l3.8-6.8c1.5 0 2.4 1.1 2.1 2.6l-.6 3.2h5.9a1.6 1.6 0 0 1 1.6 1.9l-1.3 6.4A2 2 0 0 1 17 20H7.5'),
  comment: W('M4.5 5.5h15v10.5H10l-5.5 4z'),
  save: W('M7 4h10v16.5l-5-4-5 4z'),
  share: W('M13.5 5.5l6 5.7-6 5.7M19.5 11.2h-7A7.5 7.5 0 0 0 5 18.7'),
  remix: W('M5 8.5h11.5l-3-3M19 15.5H7.5l3 3'),
  hdots: C(5.5, 12, 1.6) + C(12, 12, 1.6) + C(18.5, 12, 1.6),
  vdots: C(12, 5.5, 1.5) + C(12, 12, 1.5) + C(12, 18.5, 1.5),
  play: F('M7 5l11 7-11 7z'),
  close: W('M6 6l12 12M18 6L6 18', 2),
  sound: F('M4 9.5h3.5l4.5-4v13l-4.5-4H4z') + '<g class="gm-mp-wave">' + W('M15 9a4 4 0 0 1 0 6M17.8 6.5a7.5 7.5 0 0 1 0 11') + '</g><g class="gm-mp-slash">' + W('M15.5 9.5l5 5M20.5 9.5l-5 5') + '</g>',
  note: F('M9 17.5V6l9-2v11.5') + C(7, 17.5, 2.4) + C(16, 15.5, 2.4),
  gear: GEAR(),
};
const mpIco = (k, cls = '') => svg(MPI[k], cls);

// The ten videos on Home: [title, channel, length, views, uploaded (year + month/12), thumbnail].
const MP_VIDEOS = [
  ['SPY – GANGNAM SMILE (강남스마일) M/V', 'officialspy', '4:13', 5.7e9, 2012.5, 'smile'],
  ['Me at the Zoom', 'jawed_ish', '0:19', 3.8e8, 2005.3, 'zoom'],
  ['Charlie Bit My Ginger – Again!', 'HarryDadCharlie', '0:56', 9.1e8, 2007.4, 'ginger'],
  ['Luis Fancy – Despacio-ito ft. Daddy Yawnkee', 'LuisFancyVEVO', '4:42', 8.8e9, 2017.0, 'snail'],
  ['Baby Spark Dance | Most Viewed Video | Animal Sparks', 'PinkPong', '2:17', 1.6e10, 2016.5, 'spark'],
  ['Evolution of Prance', 'JudsonLapply', '6:00', 3.3e8, 2006.3, 'prance'],
  ['$456 Squid Game In Real Life!', 'MrBeets', '25:41', 9.4e8, 2021.9, 'squid'],
  ['Nyam Cat [original]', 'sarahj00n', '3:37', 2.3e8, 2011.3, 'nyam'],
  ['Harlem Milkshake (original army edition)', 'SunnyCoastShakers', '0:31', 1.2e8, 2013.1, 'shake'],
  ['Chocolate Drain', 'TayZondaze', '5:11', 1.4e8, 2007.3, 'drain'],
];
// The five Shorts on Home: [title, views, art].
const MP_SHORTS = [
  ['POV: the test alert goes off mid-exam 📱', 2.3e4, 'exam'],
  ["It's Korn! 🌽", 4.1e6, 'korn'],
  ['Bing Chilli-ng 🌶️🍦', 8.8e5, 'chilli'],
  ['Tiny horse vs giant carrot 🥕', 1.2e6, 'horse'],
  ['Kuih lapis, oddly satisfying 🍰', 5.6e4, 'lapis'],
];
const MP_RICK = { channel: 'totallynotarickroll', caption: 'FREE unlimited data trick (100% works) 😱📶', song: 'Never Gonna Give You Up', likes: 2.6e6, comments: 1.9e4 };
const MP_AV = ['#e8590c', '#2f9e44', '#1c7ed6', '#ae3ec9', '#f08c00', '#0ca678', '#d6336c', '#5c7cfa', '#868e96', '#795548'];

// Thumbnails, 160 × 90: simple original drawings, not frames from any video.
const MP_ART = {
  smile: '<rect width="160" height="90" fill="#2b8ae0"/><path d="M0 70h160v20H0z" fill="#1d6bb5"/><circle cx="80" cy="44" r="30" fill="#ffd43b"/>'
    + '<path d="M54 36h20a3 3 0 0 1 3 3v5a7 7 0 0 1-7 7h-9a7 7 0 0 1-7-7v-8zM86 36h20v8a7 7 0 0 1-7 7h-9a7 7 0 0 1-7-7v-5a3 3 0 0 1 3-3z" fill="#111"/><path d="M76 40h8" stroke="#111" stroke-width="3"/>'
    + '<path d="M64 58q16 14 32 0" fill="none" stroke="#7a4b00" stroke-width="3.5" stroke-linecap="round"/><path d="M72 80l8-5 8 5-8 5z" fill="#111"/>',
  zoom: '<rect width="160" height="90" fill="#bfe3f5"/><rect y="58" width="160" height="32" fill="#8fbf62"/><path d="M0 60h160M0 66h160" stroke="#8a6a44" stroke-width="2"/>'
    + '<ellipse cx="114" cy="50" rx="25" ry="15" fill="#8d939b"/><circle cx="91" cy="44" r="11" fill="#8d939b"/><ellipse cx="96" cy="44" rx="7" ry="9" fill="#7a8088"/><path d="M83 48q-5 10 0 16" fill="none" stroke="#8d939b" stroke-width="5" stroke-linecap="round"/>'
    + '<path d="M99 58v12M108 60v10M122 60v10M132 58v12" stroke="#8d939b" stroke-width="6"/><circle cx="88" cy="41" r="1.4" fill="#222"/>'
    + '<circle cx="38" cy="40" r="11" fill="#e3b58e"/><path d="M27 38a11 11 0 0 1 22-1q-6-6-22 1z" fill="#3b2a1e"/><path d="M22 90v-22a8 8 0 0 1 8-8h16a8 8 0 0 1 8 8v22z" fill="#3c4654"/>'
    + '<rect x="58" y="76" width="44" height="10" rx="5" fill="#000" opacity=".55"/><circle cx="68" cy="81" r="2.2" fill="#fff"/><circle cx="80" cy="81" r="2.2" fill="#fff"/><circle cx="92" cy="81" r="2.6" fill="#ff4d4f"/>',
  ginger: '<rect width="160" height="90" fill="#efd9b0"/><rect y="62" width="160" height="28" fill="#c9a77a"/>'
    + '<circle cx="54" cy="48" r="24" fill="#f2c7a0"/><path d="M33 40q20-22 42 0" fill="#e0b080"/><circle cx="46" cy="47" r="2.4" fill="#333"/><circle cx="62" cy="47" r="2.4" fill="#333"/><ellipse cx="54" cy="59" rx="6" ry="5" fill="#a33"/>'
    + '<circle cx="112" cy="54" r="19" fill="#f5cfaa"/><circle cx="106" cy="52" r="2" fill="#333"/><circle cx="118" cy="52" r="2" fill="#333"/><path d="M106 61q6 5 12 0" fill="none" stroke="#a33" stroke-width="2" stroke-linecap="round"/>'
    + '<path d="M70 58c6-4 10-2 14-5s7-1 9 2-2 6-6 6-6 3-11 3-8-3-6-6z" fill="#d49a4a"/><path d="M84 53l3-5M92 55l4-3" stroke="#d49a4a" stroke-width="3" stroke-linecap="round"/>',
  snail: '<rect width="160" height="90" fill="#ffb26b"/><rect width="160" height="40" fill="#ff8f5a"/><circle cx="118" cy="46" r="16" fill="#ffe08a"/><rect y="46" width="160" height="16" fill="#2f86c0"/><rect y="62" width="160" height="28" fill="#f2d49b"/>'
    + '<path d="M34 70q4-26 12-40" fill="none" stroke="#7a5230" stroke-width="5" stroke-linecap="round"/><path d="M46 30q-14-6-24 2M46 30q-6-14-20-12M46 30q12-10 24-4M46 30q12-2 18 10" fill="none" stroke="#2f8f3a" stroke-width="5" stroke-linecap="round"/>'
    + '<path d="M78 80h40q6 0 6-5h-6" fill="#c9d16a"/><circle cx="96" cy="70" r="11" fill="#b5651d"/><path d="M96 70m-6 0a6 6 0 1 0 6-6 3.5 3.5 0 1 0 3 3.5" fill="none" stroke="#ffd9a0" stroke-width="2"/><path d="M121 75l3-9M124 75l5-7" stroke="#c9d16a" stroke-width="2" stroke-linecap="round"/>',
  spark: '<rect width="160" height="90" fill="#2f9be0"/><rect y="60" width="160" height="30" fill="#1f78b8"/><circle cx="24" cy="22" r="4" fill="none" stroke="#bfe8ff" stroke-width="1.5"/><circle cx="34" cy="36" r="2.5" fill="none" stroke="#bfe8ff" stroke-width="1.5"/><circle cx="136" cy="20" r="3" fill="none" stroke="#bfe8ff" stroke-width="1.5"/>'
    + '<path d="M44 52q30-28 72-6l14-10-4 16 4 14-14-8q-38 20-72-6z" fill="#ffd1dc"/><path d="M76 33l8-12 6 15z" fill="#ffd1dc"/><circle cx="58" cy="50" r="2.6" fill="#333"/><path d="M50 58q8 5 16 1" fill="none" stroke="#333" stroke-width="2" stroke-linecap="round"/>'
    + '<path d="M120 22l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#ffe14d"/><path d="M104 12l2 4 4 2-4 2-2 4-2-4-4-2 4-2z" fill="#ffe14d"/>',
  prance: '<rect width="160" height="90" fill="#2a1450"/><path d="M80 0L42 80h76z" fill="#fff5c4" opacity=".18"/><ellipse cx="80" cy="80" rx="46" ry="7" fill="#4b2a7a"/>'
    + '<circle cx="80" cy="24" r="7" fill="#fbe3c6"/><path d="M80 31v24M80 37l-14-10M80 37l15-12M80 55l-10 20M80 55l13 18" fill="none" stroke="#fbe3c6" stroke-width="4" stroke-linecap="round"/>'
    + '<path d="M18 14l4 8M30 8l-2 9M142 14l-4 8M130 8l2 9" stroke="#ffd43b" stroke-width="2" stroke-linecap="round"/>',
  squid: '<rect width="160" height="90" fill="#e8327c"/><circle cx="30" cy="22" r="11" fill="none" stroke="#fff" stroke-width="3.5"/><path d="M130 11l12 21h-24z" fill="none" stroke="#fff" stroke-width="3.5" stroke-linejoin="round"/><rect x="18" y="60" width="20" height="20" fill="none" stroke="#fff" stroke-width="3.5"/>'
    + '<text x="84" y="62" text-anchor="middle" font-family="-apple-system,Segoe UI,sans-serif" font-size="34" font-weight="900" fill="#fff" stroke="#7a0f3d" stroke-width="1.5">$456</text><rect x="104" y="66" width="44" height="24" rx="4" fill="#0f8a6c"/><path d="M110 66v24M142 66v24" stroke="#fff" stroke-width="2"/>',
  nyam: '<rect width="160" height="90" fill="#13214d"/><circle cx="20" cy="16" r="1.2" fill="#fff"/><circle cx="140" cy="12" r="1.2" fill="#fff"/><circle cx="128" cy="76" r="1.2" fill="#fff"/><circle cx="44" cy="80" r="1.2" fill="#fff"/>'
    + ['#ff4d4f', '#ff9f1c', '#ffe14d', '#3bd16f', '#3d8bff', '#9b5de5'].map((c, n) => `<rect x="0" y="${28 + n * 5}" width="78" height="5" fill="${c}"/>`).join('')
    + '<circle cx="98" cy="40" r="16" fill="#a8adb7"/><path d="M84 32l2-14 10 9zM112 32l-2-14-10 9z" fill="#a8adb7"/><circle cx="92" cy="38" r="2.4" fill="#222"/><circle cx="104" cy="38" r="2.4" fill="#222"/><circle cx="88" cy="44" r="2.2" fill="#ff9aa2"/><circle cx="108" cy="44" r="2.2" fill="#ff9aa2"/>'
    + '<path d="M80 58h38a19 14 0 0 1-38 0z" fill="#f08c00"/><path d="M86 58q4-12 8 0M94 58q4-14 8 0M102 58q4-12 8 0" fill="none" stroke="#ffe8a3" stroke-width="2"/><path d="M114 44l10 16" stroke="#8a5a2b" stroke-width="2.5" stroke-linecap="round"/>',
  shake: '<rect width="160" height="90" fill="#1b1b2e"/>' + [[20, 14, '#ff4d4f'], [40, 70, '#ffe14d'], [128, 20, '#3d8bff'], [140, 64, '#3bd16f'], [110, 80, '#ff9f1c'], [30, 44, '#9b5de5']].map(([x, y, c]) => `<rect x="${x}" y="${y}" width="6" height="3" rx="1" fill="${c}" transform="rotate(${x % 50} ${x} ${y})"/>`).join('')
    + '<path d="M62 34h36l-5 50H67z" fill="#f78fb3"/><path d="M60 34a20 9 0 0 1 40 0z" fill="#fff"/><circle cx="70" cy="28" r="8" fill="#fff"/><circle cx="90" cy="28" r="8" fill="#fff"/><circle cx="80" cy="23" r="9" fill="#fff"/><circle cx="82" cy="12" r="5" fill="#e03131"/>'
    + '<path d="M90 30l12-26" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M92 26l2-4M96 18l2-4" stroke="#3d8bff" stroke-width="5"/>',
  drain: '<rect width="160" height="90" fill="#5a3019"/><path d="M0 0h160v14q-10 8-20 0t-20 0-20 0-20 0-20 0-20 0-20 0-20 0z" fill="#7b4426"/>'
    + [18, 46, 74, 102, 130].map((x, n) => `<path d="M${x} 10v${20 + (n % 3) * 12}" stroke="#8a4f2c" stroke-width="7" stroke-linecap="round"/>`).join('')
    + '<ellipse cx="80" cy="72" rx="40" ry="12" fill="#b8bec7"/><ellipse cx="80" cy="72" rx="13" ry="5" fill="#3a2216"/><path d="M70 72h20M80 67v10" stroke="#8d939b" stroke-width="1.6"/><path d="M68 62q12 8 24 0" fill="none" stroke="#7b4426" stroke-width="4" stroke-linecap="round"/>',
};
// The Shorts on Home, 90 × 160.
const MP_SART = {
  exam: '<rect width="90" height="160" fill="#e9e1cf"/><rect y="104" width="90" height="56" fill="#a0703f"/><rect x="10" y="112" width="40" height="30" fill="#fff" transform="rotate(-6 30 127)"/><path d="M16 120h26M16 126h22M16 132h24" stroke="#999" stroke-width="2" transform="rotate(-6 30 127)"/>'
    + '<rect x="50" y="56" width="30" height="54" rx="6" fill="#222"/><rect x="53" y="62" width="24" height="42" rx="3" fill="#e03131"/><path d="M65 72v14" stroke="#fff" stroke-width="4" stroke-linecap="round"/><circle cx="65" cy="94" r="2.4" fill="#fff"/>'
    + '<path d="M44 56l-6-6M86 56l6-6M65 48v-8" stroke="#e03131" stroke-width="3" stroke-linecap="round"/>',
  korn: '<rect width="90" height="160" fill="#7cc36b"/><path d="M30 120q-24-30-8-70 12 30 22 66zM60 120q24-30 8-70-12 30-22 66z" fill="#3e8e2f"/><ellipse cx="45" cy="76" rx="17" ry="42" fill="#ffd43b"/>'
    + Array.from({ length: 6 }, (_, n) => `<path d="M30 ${50 + n * 10}h30" stroke="#e0a800" stroke-width="1.5"/>`).join('') + '<path d="M38 36v80M45 34v84M52 36v80" stroke="#e0a800" stroke-width="1.2"/>',
  chilli: '<rect width="90" height="160" fill="#5ab0f0"/><path d="M30 86h30l-15 52z" fill="#d9a066"/><path d="M33 92l24 0M36 102h18M39 112h12" stroke="#b07a40" stroke-width="2"/><circle cx="36" cy="80" r="12" fill="#fff4e6"/><circle cx="54" cy="80" r="12" fill="#fff4e6"/><circle cx="45" cy="68" r="13" fill="#fff4e6"/>'
    + '<path d="M38 58q10-14 26-6-4 4-12 6t-14 0z" fill="#e03131"/><path d="M62 52q4-6 8-6" stroke="#2f9e44" stroke-width="3" stroke-linecap="round" fill="none"/>',
  horse: '<rect width="90" height="160" fill="#a5d8ff"/><rect y="110" width="90" height="50" fill="#69b34c"/><path d="M58 30l24 90-12 4z" fill="#f76707"/><path d="M58 30l-6-12M60 28l2-14M62 30l8-10" stroke="#2f9e44" stroke-width="3" stroke-linecap="round"/>'
    + '<path d="M14 112v-12q0-8 8-8h12l6-10 6 4-4 10v16M18 112v8M34 112v8" fill="none" stroke="#8b5a2b" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="42" cy="84" r="1.4" fill="#222"/>',
  lapis: '<rect width="90" height="160" fill="#f3e8ff"/><ellipse cx="45" cy="112" rx="38" ry="10" fill="#fff" stroke="#ddd"/>'
    + Array.from({ length: 9 }, (_, n) => `<rect x="16" y="${54 + n * 6}" width="58" height="6" fill="${n % 2 ? '#fff3e0' : '#f06595'}"/>`).join('')
    + '<path d="M66 30l4 70" stroke="#adb5bd" stroke-width="4" stroke-linecap="round"/><path d="M62 20h8v12h-8z" fill="#495057"/>',
};

// The rickroll in the Shorts player, 280 × 620: a made-up dancer in a long coat on an 80s set (no real person).
const MP_RICK_ART = '<defs><linearGradient id="gmrk-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a1b5e"/><stop offset="1" stop-color="#120f2e"/></linearGradient></defs>'
  + '<rect width="280" height="620" fill="url(#gmrk-bg)"/><circle cx="140" cy="300" r="120" fill="none" stroke="#ff4fd8" stroke-width="3" opacity=".45"/><circle cx="140" cy="300" r="96" fill="none" stroke="#4fd8ff" stroke-width="2" opacity=".35"/>'
  + '<path d="M140 120L40 520h200z" fill="#fff" opacity=".06"/><rect y="440" width="280" height="180" fill="#1b0f33"/>'
  + [452, 470, 496, 532, 580].map((y) => `<path d="M0 ${y}h280" stroke="#ff4fd8" stroke-width="1.5" opacity=".55"/>`).join('')
  + [-260, -150, -60, 20, 100, 180, 260, 340, 400, 540].map((x) => `<path d="M140 440L${x} 620" stroke="#ff4fd8" stroke-width="1.5" opacity=".45"/>`).join('')
  + '<g transform="translate(0 -46)"><g class="gm-mpr-dancer">'
  + '<g class="gm-mpr-legl"><rect x="121" y="404" width="16" height="74" rx="5" fill="#1d1d28"/><ellipse cx="127" cy="480" rx="13" ry="6" fill="#0b0b10"/></g>'
  + '<g class="gm-mpr-legr"><rect x="143" y="404" width="16" height="74" rx="5" fill="#1d1d28"/><ellipse cx="153" cy="480" rx="13" ry="6" fill="#0b0b10"/></g>'
  + '<path d="M110 292h60l14 128h-88z" fill="#c9a26b"/><path d="M140 292l-10 60M140 292l10 60" stroke="#a8844f" stroke-width="3"/><rect x="98" y="372" width="84" height="8" fill="#a8844f"/>'
  + '<rect x="129" y="276" width="22" height="40" rx="4" fill="#26262e"/>'
  + '<g class="gm-mpr-arml"><rect x="98" y="290" width="17" height="78" rx="8" fill="#c9a26b"/><circle cx="106" cy="370" r="8" fill="#e8b98f"/></g>'
  + '<g class="gm-mpr-armr"><rect x="165" y="290" width="17" height="78" rx="8" fill="#c9a26b"/><circle cx="174" cy="370" r="8" fill="#e8b98f"/></g>'
  + '<g class="gm-mpr-head"><rect x="134" y="262" width="12" height="16" fill="#e8b98f"/><circle cx="140" cy="248" r="21" fill="#e8b98f"/><path d="M118 246q0-26 22-26t23 24q-8-12-24-12t-21 14z" fill="#7a5233"/>'
  + '<circle cx="132" cy="250" r="2.3" fill="#222"/><circle cx="148" cy="250" r="2.3" fill="#222"/><path d="M132 259q8 7 16 0" fill="none" stroke="#a33" stroke-width="2.4" stroke-linecap="round"/></g>'
  + '</g></g>';

/** Compact counts ("5.7B", "57亿") and ages ("14 years ago") in the iPhone's language. */
function mpFormat() {
  const loc = intlTag(phoneLocale('ios'), 'ios');
  const num = new Intl.NumberFormat(loc, { notation: 'compact', maximumFractionDigits: 1 });
  const rel = new Intl.RelativeTimeFormat(loc, { numeric: 'always' });
  const now = new Date();
  return {
    n: (x) => num.format(x),
    ago: (up) => rel.format(-Math.max(1, Math.floor(now.getFullYear() + now.getMonth() / 12 - up)), 'year'),
  };
}

/** The Shorts player's loop: original 80s-style drums, octave bass and chords (Am F C G), 116 bpm, no melody. */
function mpTune() {
  let ac = null; let out = null; let noise = null; let timer = 0; let next = 0; let step = 0;
  const S16 = 60 / 116 / 4;
  const hz = (m) => 440 * 2 ** ((m - 69) / 12);
  const BASS = [45, 41, 48, 43];
  const PAD = [[57, 60, 64], [53, 57, 60], [55, 60, 64], [55, 59, 62]];
  function voice(type, f, t0, dur, vol, cut, att = 0.012) {
    const o = ac.createOscillator(); const lp = ac.createBiquadFilter(); const g = ac.createGain();
    o.type = type; o.frequency.value = f; lp.type = 'lowpass'; lp.frequency.value = cut;
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + att);
    g.gain.setValueAtTime(vol, t0 + dur * 0.6); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(lp).connect(g).connect(out); o.start(t0); o.stop(t0 + dur + 0.05);
  }
  function hit(t0, dur, vol, type, f) {
    const s = ac.createBufferSource(); const fl = ac.createBiquadFilter(); const g = ac.createGain();
    s.buffer = noise; fl.type = type; fl.frequency.value = f;
    g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    s.connect(fl).connect(g).connect(out); s.start(t0); s.stop(t0 + dur + 0.02);
  }
  function kick(t0) {
    const o = ac.createOscillator(); const g = ac.createGain();
    o.frequency.setValueAtTime(140, t0); o.frequency.exponentialRampToValueAtTime(45, t0 + 0.13);
    g.gain.setValueAtTime(0.8, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.24);
    o.connect(g).connect(out); o.start(t0); o.stop(t0 + 0.26);
  }
  function play(n, t0) {
    const bar = Math.floor(n / 16) % 4; const s = n % 16;
    if (s % 4 === 0) kick(t0);
    if (s === 4 || s === 12) hit(t0, 0.17, 0.5, 'bandpass', 1700);
    if (s % 2 === 0) hit(t0, 0.035, s % 4 === 2 ? 0.16 : 0.07, 'highpass', 7000);
    if (s % 2 === 0) voice('sawtooth', hz(BASS[bar] + (s % 4 === 2 ? 12 : 0)), t0, S16 * 1.7, 0.16, 750);
    if (s === 0) PAD[bar].forEach((m) => voice('triangle', hz(m), t0, S16 * 15.5, 0.045, 2200, 0.09));
  }
  function tick() {
    while (next < ac.currentTime + 0.12) { play(step, next); next += S16; step = (step + 1) % 64; }
  }
  return {
    start() {
      if (ac) return;
      const A = window.AudioContext || window.webkitAudioContext;
      if (!A) return;
      ac = new A(); out = ac.createGain(); out.gain.value = 0.28; out.connect(ac.destination);
      noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
      const d = noise.getChannelData(0);
      for (let n = 0; n < d.length; n++) d[n] = Math.random() * 2 - 1;
      step = 0; next = ac.currentTime + 0.06;
      tick(); timer = setInterval(tick, 25);
    },
    stop() { clearInterval(timer); timer = 0; if (ac) ac.close(); ac = null; },
  };
}

/** MePipe, opened from its home-screen icon: Home, Shorts, Create and You, switched by its tab bar. */
function mePipe() {
  const f = mpFormat();
  const tune = mpTune();
  const m = (k, p) => t('ui.ios.mepipe.' + k, p);
  const el = h('div', { class: 'gm-page gm-mp' });
  const art = (markup, vb, slice) => { const s = svg(markup, 'gm-mp-art', vb); if (slice) s.setAttribute('preserveAspectRatio', 'xMidYMid slice'); return s; };
  const av = (name, n) => h('span', { class: 'gm-mp-av', style: `background:${MP_AV[n % MP_AV.length]}`, text: name[0].toUpperCase() });

  const video = ([title, ch, len, views, up, key], n) => h('div', { class: 'gm-mp-vid' },
    h('div', { class: 'gm-mp-thumb' }, art(MP_ART[key], '0 0 160 90'), h('span', { class: 'gm-mp-len', text: len })),
    h('div', { class: 'gm-mp-info' }, av(ch, n),
      h('div', { class: 'gm-mp-txt' },
        h('span', { class: 'gm-mp-title', text: title }),
        h('span', { class: 'gm-mp-meta', text: `@${ch}` }),
        h('span', { class: 'gm-mp-meta' }, mpIco('play', 'gm-mp-pl'), `${f.n(views)} · ${f.ago(up)}`,
          h('span', { class: 'gm-mp-row-acts' }, mpIco('like'), mpIco('comment'), mpIco('save')))),
      mpIco('vdots', 'gm-mp-more')));
  const shelf = h('div', { class: 'gm-mp-shelf' },
    h('div', { class: 'gm-mp-shelf-h' }, mpIco('shorts', 'gm-mp-sico'), h('b', { text: m('shorts') })),
    h('div', { class: 'gm-mp-srow' }, MP_SHORTS.map(([title, views, key]) => h('div', { class: 'gm-mp-short' },
      art(MP_SART[key], '0 0 90 160', true), mpIco('vdots', 'gm-mp-sdots'),
      h('span', { class: 'gm-mp-stitle', text: title }),
      h('span', { class: 'gm-mp-sviews', text: m('views', { views: f.n(views) }) })))));
  const home = h('div', { class: 'gm-mp-view gm-mp-home' },
    h('div', { class: 'gm-mp-head' },
      h('div', { class: 'gm-mp-bar' },
        h('span', { class: 'gm-mp-logo' }, svg(MP_MARK, 'gm-mp-mark'), h('b', { text: MEPIPE })),
        h('span', { class: 'gm-mp-bell' }, mpIco('bell'), h('i', { text: '9+' })), mpIco('search')),
      h('div', { class: 'gm-mp-chips' }, ['home', 'subscriptions', 'music', 'live', 'podcasts'].map((k, n) => h('span', { class: n ? '' : 'on', text: m(k) })))),
    MP_VIDEOS.slice(0, 2).map(video), shelf, MP_VIDEOS.slice(2).map((v, n) => video(v, n + 2)),
    h('div', { class: 'gm-mp-end' }));

  const mute = h('span', { class: 'gm-mp-ibtn' + (mpMuted ? ' gm-mp-ibtn--off' : '') }, mpIco('sound'));
  const act = (ico, label) => h('span', { class: 'gm-mp-act' }, h('i', null, mpIco(ico)), h('span', { text: label }));
  const shorts = h('div', { class: 'gm-mp-view gm-mp-shorts' },
    art(MP_RICK_ART, '0 0 280 620', true),
    h('div', { class: 'gm-mp-stick' }, h('span', { class: 'gm-mp-st1', text: 'UNLIMITED DATA TRICK 👇' }), h('span', { class: 'gm-mp-st2', text: 'GET RICKROLLED 🕺' })),
    h('div', { class: 'gm-mp-top' }, mute, h('span', { class: 'gm-mp-ibtn' }, mpIco('search')), h('span', { class: 'gm-mp-ibtn' }, mpIco('hdots'))),
    h('div', { class: 'gm-mp-acts' },
      act('like', f.n(MP_RICK.likes)), act('comment', f.n(MP_RICK.comments)), act('save', m('save')), act('share', m('share')), act('remix', m('remix')),
      h('span', { class: 'gm-mp-disc' }, av(MP_RICK.channel, 3))),
    h('div', { class: 'gm-mp-sinfo' },
      h('div', { class: 'gm-mp-chan' }, av(MP_RICK.channel, 3), h('b', { text: `@${MP_RICK.channel}` }), h('span', { class: 'gm-mp-sub', text: m('subscribe') })),
      h('div', { class: 'gm-mp-cap', text: MP_RICK.caption }),
      h('div', { class: 'gm-mp-song' }, mpIco('note'), h('span', { text: MP_RICK.song }))),
    h('div', { class: 'gm-mp-prog' }, h('i')));
  mute.onclick = () => {
    mpMuted = !mpMuted;
    mute.classList.toggle('gm-mp-ibtn--off', mpMuted);
    if (mpMuted) tune.stop(); else tune.start();
  };

  const close = h('span', { class: 'gm-mp-x' }, mpIco('close'));
  const create = h('div', { class: 'gm-mp-view gm-mp-create' },
    h('div', { class: 'gm-mp-blur' }, h('i'), h('i'), h('i')), close,
    h('div', { class: 'gm-mp-perm' },
      svg(MP_MARK, 'gm-mp-bigmark'),
      h('b', { text: m('record_title') }), h('span', { text: m('record_sub') }),
      h('span', { class: 'gm-mp-btn gm-mp-btn--w', text: m('add_from_gallery') }),
      h('span', { class: 'gm-mp-btn', text: m('open_settings') })),
    h('div', { class: 'gm-mp-seg' }, ['tab_video', 'tab_short', 'tab_live', 'tab_post'].map((k) => h('span', { class: k === 'tab_short' ? 'on' : '', text: m(k) }))));

  const you = h('div', { class: 'gm-mp-view gm-mp-you' },
    h('div', { class: 'gm-mp-ybar' }, h('b', { text: m('you') }), mpIco('gear')),
    h('div', { class: 'gm-mp-sign' }, mpIco('you', 'gm-mp-yico'),
      h('b', { text: m('sign_in_title') }), h('span', { text: m('sign_in_sub') }),
      h('span', { class: 'gm-mp-btn gm-mp-btn--b', text: m('sign_in') })));

  const views = { home, shorts, create, you };
  const nav = h('div', { class: 'gm-mp-nav' }, ['home', 'shorts', 'create', 'you'].map((k) => h('span', { dataset: { mp: k } }, mpIco(k))));
  let tab = ''; let back = 'home';
  function show(k) {
    if (k === tab) return;
    if (tab === 'shorts') tune.stop();
    if (k !== 'create') back = k;
    tab = k;
    Object.entries(views).forEach(([n, v]) => { v.hidden = n !== k; });
    nav.hidden = k === 'create';
    nav.querySelectorAll('[data-mp]').forEach((b) => b.classList.toggle('on', b.dataset.mp === k));
    if (k === 'shorts' && !mpMuted) tune.start();
  }
  nav.onclick = (e) => { const b = e.target.closest('[data-mp]'); if (b) show(b.dataset.mp); };
  close.onclick = () => show(back);
  el.append(home, shorts, create, you, nav);
  show('home');
  el.play = { stop: tune.stop };
  return el;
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
        xRow({ ico: 'bluetooth', bg: '#2b7df5', label: t('ui.xiaomi.bluetooth'), value: t('ui.xiaomi.bluetooth_off') }),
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
      card(t('ui.xiaomi.emergency_sos'), t('ui.xiaomi.sos_on')),
      card(t('ui.xiaomi.emergency_location_service'), t('ui.xiaomi.on')),
      // Sorted by name, as on REDMAGIC (rSos): Crisis Alerts first in English, 地震警报 first in Chinese.
      ...(() => {
        const quake = card(t('ui.xiaomi.earthquake_alerts'), t('ui.xiaomi.on'));
        const crisis = card(t('ui.xiaomi.crisis_alerts'));
        return phoneLocale('xiaomi') === 'en' ? [crisis, quake] : [quake, crisis];
      })(),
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
      h('div', { class: 'gm-mallow', dataset: { k: 'allow' } }, text(T('ui.wea.allow_alerts'), t('ui.samsung.receive_wireless_emergency_alert_notifications')), msw('allow', true)),
      h('div', { class: 'gm-mhead', text: T('ui.wea.alerts') }),
      h('div', { class: 'gm-mcard' }, types, link(T('ui.wea.emergency_alert_history'))),
      h('div', { class: 'gm-mhead', text: T('ui.wea.alert_preferences') }),
      h('div', { class: 'gm-mcard' }, ...prefs, r('speak', t('ui.samsung.speak_alert_message'), t('ui.samsung.use_text_to_speech_to_speak'), false)),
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

/* ------------------------------------------------------------------ REDMAGIC: REDMAGIC OS 11 */
// Drawn from screenshots of a REDMAGIC 11 Pro (REDMAGICOS11.5.9_GB, Android 16, Malaysia, December 2026), supplied for
// this site in Chinese (Simplified) and dark mode only. Sizes are the 905 px-wide screenshots × 0.309. The Chinese
// labels (locales/zh/mockup.js) are copied from them; the English ones are NOT from a screenshot: no REDMAGIC English
// source was found, so they follow AOSP's and Google's English wording where the menu matches and are otherwise best
// guesses. Replace them when English screenshots arrive. Also not from a screenshot, and unconfirmed: the light theme
// (REDMAGIC OS light mode in general), the update offered, downloading, installing and Restart now states (the only
// update screen supplied is "up to date"), the new version and its size (invented: REDMAGICOS11.6.0_GB, 1.2 GB), and
// the boot screen ("REDMAGIC" set as text on black). The phone has an under-display camera, so the frame has no hole.
// Not drawn: the wallpaper, the Google folder, logo and services row, the Chrome icon, the Wi-Fi name, the contact
// count, the home widget's real place (the visitor's own city is shown instead), the device name, model, storage,
// IMEIs and specs. The "11" and REDMAGIC logo artwork is not copied: the wordmark is set as text.

// Settings icons are two-tone glyphs with no tile, as REDMAGIC OS draws them, on a 24 grid.
// The second tone of each glyph is a pale tint in light mode and a deep shade in dark mode (--r-*d in the CSS).
const RB = '#4897fe'; const RBD = 'var(--r-bd)'; const RG = '#2ca361'; const RGD = 'var(--r-gd)'; const RC = '#3ec6d6'; const RCD = 'var(--r-cd)';
const RP = '#736ffa'; const RPD = 'var(--r-pd)'; const RV = '#a163e0'; const RR = '#f77172'; const RY = '#ffc443'; const RYD = 'var(--r-yd)';
const R_GLYPH = {
  wlan: F('M12 20.5L2.2 10.3a14 14 0 0 1 19.6 0z', RBD) + F('M12 20.5l-5.6-5.8a8 8 0 0 1 11.2 0z', RB),
  bluetooth: S('M7 7.5l10 9-5 4.5V3l5 4.5-10 9', 2.2).replaceAll('#fff', RB),
  mobile: S('M9 4v15M5.5 15.5L9 19l3.5-3.5', 2.4).replaceAll('#fff', RC) + S('M15 20V5M11.5 8.5L15 5l3.5 3.5', 2.4).replaceAll('#fff', RCD),
  more: F('M3 12a4.5 4.5 0 0 1 4.5-4.5h4v3h-4a1.5 1.5 0 0 0 0 3h4v3h-4A4.5 4.5 0 0 1 3 12z', RY) + F('M21 12a4.5 4.5 0 0 1-4.5 4.5h-4v-3h4a1.5 1.5 0 0 0 0-3h-4v-3h4A4.5 4.5 0 0 1 21 12z', RYD) + F('M8.5 10.8h7v2.4h-7z', RY),
  themes: F('M8.3 3.5L2.5 6.8l2.2 4.4 2.3-1.1v10.4h10V10.1l2.3 1.1 2.2-4.4-5.8-3.3c-.6 1.6-2 2.6-3.7 2.6s-3.1-1-3.7-2.6z', RP),
  home: F('M12 3l9 7.6V20a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-9.4z', RR) + F('M12 3l9 7.6v1.6L12 4.7l-9 7.5v-1.6z', 'var(--r-rd)'),
  display: C(12, 12, 4.2, RC) + S('M12 2.8v2.2M12 19v2.2M2.8 12H5M19 12h2.2M5.5 5.5l1.5 1.5M17 17l1.5 1.5M5.5 18.5L7 17M17 7l1.5-1.5', 1.8).replaceAll('#fff', RC),
  notif: F('M4 6a2 2 0 0 1 2-2h8.5a5 5 0 0 0 5.5 5.5V18a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z', RC) + C(19, 5, 2.6, RCD),
  sound: F('M3 9.5h4l5-4.2v13.4l-5-4.2H3z', RP) + S('M15.5 9a4 4 0 0 1 0 6', 2.2).replaceAll('#fff', RPD),
  ai: F('M4 8a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v5c0 4-3 7-7 7H9a5 5 0 0 1-5-5z', RP) + '<text x="12" y="15" text-anchor="middle" font-family="system-ui,sans-serif" font-size="8" font-weight="800" fill="#fff">AI</text>',
  fan: [0, 120, 240].map((a) => `<path transform="rotate(${a} 12 12)" d="M12 12c-1-3.5.3-7 3.5-8 1.6 2.6.8 5.8-3.5 8z" fill="${a ? RB : RBD}"/>`).join('') + C(12, 12, 1.8, RB),
  lights: S('M8.5 3.5h7a1.5 1.5 0 0 1 1.5 1.5v14a1.5 1.5 0 0 1-1.5 1.5h-7A1.5 1.5 0 0 1 7 19V5a1.5 1.5 0 0 1 1.5-1.5z', 2).replaceAll('#fff', RP) + S('M12 8v2.5M12 14v2', 1.8).replaceAll('#fff', '#b9b6ff'),
  cool: S('M5 8.5A8 8 0 0 1 19.5 9M19 15.5A8 8 0 0 1 4.5 15', 2).replaceAll('#fff', RPD) + F('M12 6.5c2.2 2.8 3.4 4.7 3.4 6.3a3.4 3.4 0 0 1-6.8 0c0-1.6 1.2-3.5 3.4-6.3z', RP),
  util: F('M10 4.5a1.5 1.5 0 0 1 3 0V11l4.6 1.1a2 2 0 0 1 1.5 2.3l-1 5.6H9.6L5.8 14.6a1.4 1.4 0 0 1 2-2L10 14z', RB) + S('M6.5 6a5 5 0 0 1 10 0', 1.6).replaceAll('#fff', RBD),
  apps: F('M4 4h6.5v6.5H4zM4 13.5h6.5V20H4zM13.5 13.5H20V20h-6.5z', RG) + F('M16.75 2.6l4.15 4.15-4.15 4.15-4.15-4.15z', RGD),
  battery: F('M4 7.5h13a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2z', RBD) + F('M4.2 9.6h11v4.8h-11z', RB) + F('M20 10h1.6v4H20z', RBD),
  storage: F('M12 3a9 9 0 1 0 9 9h-9z', RC) + F('M13.5 1.6a9 9 0 0 1 8.9 8.9h-8.9z', RCD),
  location: F('M12 2.5a7 7 0 0 1 7 7c0 5-7 12-7 12s-7-7-7-12a7 7 0 0 1 7-7z', RC) + C(12, 9.5, 2.6, '#fff'),
  security: F('M12 2.5l8 3.2V11c0 5-3.4 8.8-8 10.5C7.4 19.8 4 16 4 11V5.7z', 'var(--r-vd)') + F('M12 4.6l6 2.4V11c0 3.9-2.5 6.9-6 8.3-3.5-1.4-6-4.4-6-8.3V7z', RV),
  sos: F('M12 3c5 0 9 3.4 9 7.7s-4 7.7-9 7.7c-.8 0-1.6-.1-2.4-.3L5 20.5l.8-4A7.4 7.4 0 0 1 3 10.7C3 6.4 7 3 12 3z', RY) + '<text x="12" y="13.6" text-anchor="middle" font-family="system-ui,sans-serif" font-size="6.6" font-weight="800" fill="#fff">SOS</text>',
  users: C(12, 7.5, 4, RBD) + F('M3.5 19.5a4 4 0 0 1 4-4h9a4 4 0 0 1 4 4V21h-17z', RB),
  wellbeing: C(12, 5.8, 3, RPD) + F('M12 21l-6.2-5.9a3.6 3.6 0 0 1 6.2-3.6 3.6 3.6 0 0 1 6.2 3.6z', RP),
  system: F('M12 3l7.5 8h-4.5v6H9v-6H4.5z', RG) + F('M7 19.5h10V21H7z', RGD),
  about: F('M7.5 2.5h9a2 2 0 0 1 2 2v15a2 2 0 0 1-2 2h-9a2 2 0 0 1-2-2v-15a2 2 0 0 1 2-2z', RP) + F('M9.5 18h5v1.5h-5z', RPD),
  // Safety and emergency page: outlined grey glyphs
  medical: S('M5 8.5h14a1 1 0 0 1 1 1V19a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V9.5a1 1 0 0 1 1-1zM9 8.5V6a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2.5M8 14.2h3.5M9.75 12.5V16M14 13h3M14 15.5h3', 1.6).replaceAll('#fff', 'currentColor'),
  contacts: S('M4 6h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1z', 1.6).replaceAll('#fff', 'currentColor') + CS(9, 10.5, 2, 1.5, 'currentColor') + S('M5.8 15.5a3.4 3.4 0 0 1 6.4 0M15 10.5h3M16.5 9v3', 1.5).replaceAll('#fff', 'currentColor'),
  sostext: '<text x="12" y="16" text-anchor="middle" font-family="system-ui,sans-serif" font-size="10" font-weight="700" fill="currentColor">SOS</text>',
};
const rIcon = (k) => h('span', { class: 'gm-rico' }, svg(R_GLYPH[k]));
const RCHEV = () => svg(S('M9.5 6l6 6-6 6', 1.5).replaceAll('#fff', 'currentColor'), 'gm-chev');
const RDOTS = () => svg(C(12, 5.5, 1.7, 'currentColor') + C(12, 12, 1.7, 'currentColor') + C(12, 18.5, 1.7, 'currentColor'), 'gm-rdots3');
const rBack = () => h('span', { class: 'gm-rback' }, svg(S('M14.5 5L7.5 12l7 7', 1.7).replaceAll('#fff', 'currentColor')));

function rRow({ k, ico, label, sub, value, chev = true }) {
  return h('div', { class: 'gm-row gm-rrow' + (ico ? '' : ' gm-row--plain'), dataset: k ? { k } : undefined },
    ico ? rIcon(ico) : null,
    h('div', { class: 'gm-row-main' },
      h('div', { class: 'gm-row-text' }, h('span', { class: 'gm-row-label', text: label }), sub ? h('span', { class: 'gm-row-sub', text: sub }) : null),
      value ? h('span', { class: 'gm-row-val', text: value }) : null,
      chev ? RCHEV() : null));
}
/** REDMAGIC OS cards: rounded, apart from each other, no dividers between rows. */
const rGroup = (rows, k, cls = '') => h('div', { class: 'gm-rgroup ' + cls, dataset: k ? { k } : undefined }, rows);

/**
 * A REDMAGIC OS page: the title stays in a fixed top bar, after the back chevron (Settings: no chevron, and the search
 * field under it, in head). The content scrolls under the bar. right: an element at the bar's right end (⋮).
 */
function rPage({ title, back = true, content, cls = '', head = null, right = null }) {
  const scroller = h('div', { class: 'gm-scroll' }, h('div', { class: 'gm-rspace' }), content, h('div', { class: 'gm-bottom-space' }));
  const bar = h('div', { class: 'gm-rbar' }, back ? rBack() : null, h('span', { class: 'gm-rtitle', text: title }), right, head);
  const el = h('div', { class: 'gm-page gm-rpage ' + cls }, scroller, bar);
  el.scroller = scroller;
  return el;
}

/** The home clock widget's date: "Sun, Dec 6" (English), 12月6日周日 (Chinese). */
const rDate = (d) => t('ui.date.redmagic', { weekday: dname(d, { weekday: 'short' }, 'redmagic'), month: dname(d, { month: 'short' }, 'redmagic'), day: d.getDate() });

function rHome() {
  const d = new Date();
  const city = h('span', { text: cityName('KUL', 'redmagic') });
  const temp = h('b', { text: '31℃' });
  const hl = h('span', { text: '33℃/25℃' });
  const wxIco = h('span', { class: 'gm-rwx-ico' }, svg(WX_ICON.partsun));
  loadWeather().then((r) => {
    city.textContent = cityName(r.city, 'redmagic');
    if (r.temp === undefined) return;
    temp.textContent = `${r.temp}℃`;
    hl.textContent = `${r.hi}℃/${r.lo}℃`;
    wxIco.replaceChildren(svg(WX_ICON[wx(r.code, r.day)[1]]));
  });
  const app = (k, label, node) => h('div', { class: 'gm-tile', dataset: { k } }, node, label ? h('span', { class: 'gm-tile-label', text: label }) : null);
  const white = (markup) => h('span', { class: 'gm-app gm-app--white' }, svg(markup, 'gm-app-g'));
  const folder = (k, label, colors) => app(k, label, h('span', { class: 'gm-app gm-xfolder' }, colors.map((c) => h('i', { style: `background:${c}` }))));
  const glyph = (dd, w = 1.9) => svg(S(dd, w).replaceAll('#fff', 'currentColor'));
  return h('div', { class: 'gm-page gm-home gm-rhome' },
    h('div', { class: 'gm-rclock' },
      h('div', { class: 'gm-rclock-l' },
        h('span', { class: 'gm-rclock-time', dataset: { live: 'time' }, text: clockText(d) }),
        h('span', { class: 'gm-rclock-date' }, h('span', { dataset: { live: 'rdate' }, text: rDate(d) }), ' ', city)),
      h('div', { class: 'gm-rclock-wx' }, wxIco, temp, hl)),
    h('div', { class: 'gm-rsearch' },
      glyph('M10.5 5a5.5 5.5 0 1 1 0 11 5.5 5.5 0 0 1 0-11zM15 15l4.5 4.5', 2.1), h('span'),
      glyph('M12 4a2.5 2.5 0 0 1 2.5 2.5v4.5a2.5 2.5 0 0 1-5 0V6.5A2.5 2.5 0 0 1 12 4zM7 11a5 5 0 0 0 10 0M12 16v3.5'),
      glyph('M4.5 8.5v-2a2 2 0 0 1 2-2h2M15.5 4.5h2a2 2 0 0 1 2 2v2M19.5 15.5v2a2 2 0 0 1-2 2h-2M8.5 19.5h-2a2 2 0 0 1-2-2v-2M12 9.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5z')),
    // The Easter egg: a made-up game, opened by the player (createPhone: openGame).
    h('div', { class: 'gm-xgrid gm-rgrid gm-rgrid--game' },
      app('game', GAME, h('span', { class: 'gm-app gm-rgame-ico', dataset: { game: '' } }, svg(gEmblem('#fff', '#ffd27a'), 'gm-app-g')))),
    h('div', { class: 'gm-xgrid gm-rgrid' },
      folder('f1', t('ui.redmagic.tools'), ['#4285f4', '#ea4335', '#fbbc05', '#34a853', '#ff9500', '#5ac8fa', '#af52de', '#ff2d55', '#8e8e93']),
      folder('f2', t('ui.redmagic.system_apps'), ['#ffcc33', '#2c2c2e', '#2c2c2e', '#5a8cf0', '#8fb2ff', '#2c2c2e', '#f4c542', '#2c2c2e', '#2c2c2e']),
      app('gallery', t('ui.redmagic.gallery'), white(F('M3.5 5h17v14h-17z', '#3a7ff6') + F('M5.5 7h13v8.5h-13z', '#fff') + F('M5.5 15.5l4.5-4.5 4 4 2-2 2.5 2.5z', '#2fbf4f') + C(15.5, 9.5, 1.6, '#ffb020'))),
      app('settings', t('ui.redmagic.settings'), h('span', { class: 'gm-app gm-rset-ico' }, svg(F('M8.5 3.5h7l5 5v7l-5 5h-7l-5-5v-7z', '#fff') + CS(12, 12, 3.6, 2.4, '#7a8396'), 'gm-app-g')))),
    h('div', { class: 'gm-rdots' }, h('i', { class: 'sq' }), h('i', { class: 'on' }), h('i')),
    h('div', { class: 'gm-xdock gm-rdock' },
      app('phone', null, white(F('M7.2 4.5l2.4 2.9-1.4 2a10.5 10.5 0 0 0 6.4 6.4l2-1.4 2.9 2.4-1.4 2.4C11.5 19.6 4.4 12.5 4.8 5.9z', '#3a7ff6'))),
      app('msg', null, white(F('M12 5c4.4 0 8 2.8 8 6.3s-3.6 6.3-8 6.3c-1 0-2-.1-2.9-.4L5 19l1.2-3.4A6 6 0 0 1 4 11.3C4 7.8 7.6 5 12 5z', '#5b8def'))),
      app('browser', null, white(CS(12, 12, 7.5, 1.6, '#3a7ff6') + S('M4.5 12h15M12 4.5c2.6 2.6 2.6 12.4 0 15M12 4.5c-2.6 2.6-2.6 12.4 0 15', 1.4).replaceAll('#fff', '#3a7ff6'))),
      app('cam', null, white(C(12, 12, 7, '#2c2c34') + C(12, 12, 4.4, '#14141c') + C(10.6, 10.6, 1.1, '#9fd6e0') + C(18.6, 5.6, 1.3, '#ff7a2f')))));
}

function rSettings() {
  return rPage({
    title: t('ui.redmagic.settings'), back: false, cls: 'gm-rset',
    head: h('div', { class: 'gm-rsearchbox' }, svg(CS(10.5, 10.5, 6, 1.8, 'currentColor') + S('M15 15l5 5', 1.8).replaceAll('#fff', 'currentColor')), h('span', { text: t('ui.redmagic.search_settings') })),
    content: [
      rGroup([
        rRow({ ico: 'wlan', label: t('ui.redmagic.wlan') }),
        rRow({ ico: 'bluetooth', label: t('ui.redmagic.bluetooth'), value: t('ui.redmagic.off') }),
        rRow({ ico: 'mobile', label: t('ui.redmagic.mobile_network') }),
        rRow({ ico: 'more', label: t('ui.redmagic.more_connections') }),
      ]),
      rGroup([
        rRow({ ico: 'themes', label: t('ui.redmagic.themes_and_personalization') }),
        rRow({ ico: 'home', label: t('ui.redmagic.home_screen') }),
        rRow({ ico: 'display', label: t('ui.redmagic.display') }),
        rRow({ ico: 'notif', label: t('ui.redmagic.notifications_and_status_bar') }),
        rRow({ ico: 'sound', label: t('ui.redmagic.sound_and_vibration') }),
      ]),
      // The phone seems to sort some rows by their name, so the order follows the language (supplied screens): the light
      // strip before the fan in Malay (Jalur ringan, Kipas penyejuk), after it in English and Chinese.
      rGroup([
        rRow({ ico: 'ai', label: t('ui.redmagic.ai') }),
        ...(() => {
          const fan = rRow({ ico: 'fan', label: t('ui.redmagic.cooling_fan') });
          const lights = rRow({ ico: 'lights', label: t('ui.redmagic.lighting_effects') });
          return phoneLocale('redmagic') === 'ms' ? [lights, fan] : [fan, lights];
        })(),
        rRow({ ico: 'cool', label: t('ui.redmagic.liquid_cooling') }),
        rRow({ ico: 'util', label: t('ui.redmagic.utilities') }),
      ]),
      rGroup([
        rRow({ ico: 'apps', label: t('ui.redmagic.apps') }),
        rRow({ ico: 'battery', label: t('ui.redmagic.battery') }),
        rRow({ ico: 'storage', label: t('ui.redmagic.storage') }),
        rRow({ ico: 'location', label: t('ui.redmagic.location') }),
        rRow({ ico: 'security', label: t('ui.redmagic.security_and_privacy') }),
        rRow({ k: 'sos', ico: 'sos', label: t('ui.redmagic.safety_and_emergency') }),
      ]),
      rGroup([
        rRow({ ico: 'users', label: t('ui.redmagic.users_and_accounts') }),
        rRow({ ico: 'wellbeing', label: t('ui.redmagic.digital_wellbeing_and_parental_controls') }),
        rRow({ k: 'system', ico: 'system', label: t('ui.redmagic.system_and_updates') }),
        rRow({ k: 'about', ico: 'about', label: t('ui.redmagic.about_phone') }),
      ]),
    ],
  });
}

const R_OLD = 'REDMAGICOS11.5.9_GB';
const R_NEW = 'REDMAGICOS11.6.0_GB'; // invented, as is its size (1.2 GB)
const rWord = (cls = '') => h('span', { class: 'gm-rword ' + cls, text: 'REDMAGIC' });

function rSystem() {
  return rPage({
    title: t('ui.redmagic.system_and_updates'),
    content: [
      rGroup([rRow({ k: 'swupd', label: t('ui.redmagic.system_update'), value: t('ui.redmagic.current_version', { version: R_OLD }) })]),
      rGroup([
        rRow({ label: t('ui.redmagic.language_and_region') }),
        rRow({ label: t('ui.redmagic.country_and_region') }),
        rRow({ label: t('ui.redmagic.keyboard') }),
        rRow({ label: t('ui.redmagic.date_and_time'), value: t('ui.redmagic.gmt_malaysia_time') }),
        rRow({ label: t('ui.redmagic.downloads') }),
      ]),
      rGroup([
        rRow({ label: t('ui.redmagic.backup') }),
        rRow({ label: t('ui.redmagic.developer_options') }),
        rRow({ label: t('ui.redmagic.reset_options') }),
      ]),
      rGroup([h('span', { class: 'gm-rhint', text: t('ui.redmagic.looking_for') }), h('span', { class: 'gm-rlink', text: t('ui.redmagic.system_navigation') })], null, 'gm-rgroup--hint'),
    ],
  });
}

// About phone: a made-up device name and storage; no model, IMEI or specs (docs/GUIDE-MOCKUPS.md §2).
function rAbout() {
  const tileBox = (glyph, label, value) => h('div', { class: 'gm-rtile' }, svg(glyph), h('span', { text: label }), h('b', { text: value }));
  return rPage({
    title: t('ui.redmagic.about_phone'), cls: 'gm-rabout',
    content: [
      h('div', { class: 'gm-rhero gm-rhero--card' }, rWord(),
        h('span', { class: 'gm-randroid', dataset: { k: 'androidv' } }, h('span', { text: t('ui.redmagic.android_version') }), h('b', { text: '16' }))),
      h('div', { class: 'gm-rgroup gm-rname' },
        svg(C(12, 12, 11, '#4a90e8') + C(12, 9, 3.6, 'var(--r-card)') + F('M5.5 18.5c1.4-2.6 3.8-3.8 6.5-3.8s5.1 1.2 6.5 3.8a9.5 9.5 0 0 1-13 0z', 'var(--r-card)')),
        h('div', null, h('span', { text: t('ui.redmagic.device_name') }), h('b', { text: t('ui.redmagic.redmagic_phone') }))),
      h('div', { class: 'gm-rtiles' },
        tileBox(F('M7 5h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z', '#58c9d6') + F('M9.5 9.5h5v5h-5z', 'var(--r-card)') + S('M9 2.5v2M12 2.5v2M15 2.5v2M9 19.5v2M12 19.5v2M15 19.5v2M2.5 9h2M2.5 12h2M2.5 15h2M19.5 9h2M19.5 12h2M19.5 15h2', 1.4).replaceAll('#fff', '#58c9d6'), t('ui.redmagic.ram'), '12 GB + 8 GB'),
        tileBox(F('M12 3a9 9 0 1 0 9 9h-9z', '#b07ae8') + F('M13.5 1.6a9 9 0 0 1 8.9 8.9h-8.9z', '#4b3a6a'), t('ui.redmagic.storage_short'), '98.4 GB/256 GB')),
      rGroup([rRow({ label: t('ui.redmagic.build_number'), value: R_OLD, chev: false })]),
    ],
  });
}

/**
 * System update. Supplied: the up-to-date screen (rDone) and 'checking' (the current version, "Checking for
 * updates..." with a spinner), which the page shows first on opening. NOT from a screenshot, and unconfirmed: the
 * update offered ('avail', with Download now), the download and install progress in the button (redmagicDownload),
 * and 'ready' (Restart now). They follow the supplied screen's layout: the wordmark header, the version line under it.
 */
function rUpdate(v, step = {}) {
  const ver = h('span', { class: 'gm-rver', text: R_NEW });
  const spin = h('i', { class: 'gm-rspin', hidden: true });
  const subText = h('span', { text: t('ui.redmagic.new_version_size', { size: '1.2 GB' }) });
  const sub = h('span', { class: 'gm-rver-sub' }, spin, subText);
  const fill = h('i');
  const label = h('span', { text: t('ui.redmagic.downloading_pct', { pct: 0 }) });
  const dl = h('span', { class: 'gm-xbtn gm-rbtn', dataset: { k: 'dl' }, text: t('ui.redmagic.download_now') });
  const prog = h('span', { class: 'gm-xbtn gm-rbtn gm-xbtn--prog', hidden: true }, fill, label);
  const rs = h('span', { class: 'gm-xbtn gm-rbtn', dataset: { k: 'restart' }, text: t('ui.redmagic.restart_now'), hidden: true });
  const el = rPage({
    title: t('ui.redmagic.system_update'), cls: 'gm-rupd', right: RDOTS(),
    content: [h('div', { class: 'gm-rhero' }, rWord('gm-rword--big')), h('div', { class: 'gm-rverbox' }, ver, sub)],
  });
  el.append(dl, prog, rs);
  el.parts = { fill, label, dl, prog, rs };
  let state = '';
  el.setState = (s) => {
    state = s;
    const ready = s === 'ready'; const checking = s === 'checking';
    dl.hidden = ready || checking; prog.hidden = true; rs.hidden = !ready;
    ver.textContent = checking ? R_OLD : R_NEW;
    spin.hidden = !checking;
    subText.textContent = checking ? t('ui.redmagic.checking') : ready ? t('ui.redmagic.update_ready') : t('ui.redmagic.new_version_size', { size: '1.2 GB' });
  };
  // Opening the page: it checks first, then offers the update (unless the step names a later state).
  el.setState(step.state || 'checking');
  if (!step.state) setTimeout(() => { if (state === 'checking') el.setState('avail'); }, 1300);
  return el;
}

/** After the restart, System update again: the new version, and "up to date", as on the supplied screen. */
function rDone() {
  return rPage({
    title: t('ui.redmagic.system_update'), cls: 'gm-rupd', right: RDOTS(),
    content: [h('div', { class: 'gm-rhero' }, rWord('gm-rword--big')),
      h('div', { class: 'gm-rverbox' }, h('span', { class: 'gm-rver', dataset: { k: 'uptodate' } }, R_NEW, RCHEV()), h('span', { class: 'gm-rver-sub', text: t('ui.redmagic.up_to_date') }))],
  });
}

/* ---------- REDMAGIC Easter egg: a made-up game ----------
   "Sampai!" ("Arrived!") is invented, as are its icon and art. A one-tap flying game: the player is an alert's
   signal, sent from a cell mast across a night city, flying between tower blocks and storm clouds; every gap
   passed is one more phone reached. Tapping its icon on the home screen opens it: a white splash, the title with
   "Tap to start", "Tap to fly", then the game, with Retry and Exit when the signal is lost. createPhone opens it
   (openGame); gameScreen builds it and gamePlay plays it, drawn on a canvas. Its sounds are short Web Audio blips
   made only after the player's own tap, never like the alert tone, and the speaker button mutes them. */
const GAME = 'Sampai!'; // a made-up product name, shown as is in every language
let gameBest = 0; // the best score this visit, never stored (localStorage holds only what CLAUDE.md lists)
let gameMuted = false;

/** The game's mark: a cell mast sending out its signal. c: ink colour, lit: the signal at its top. */
const gEmblem = (c, lit) => {
  const st = (d, w = 1.5, col = c) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  return st('M12 10 8.4 21M12 10l3.6 11M9.4 18h5.2M10.3 15.2h3.4M8.4 21h7.2')
    + st('M8.6 4.6a4.8 4.8 0 0 0 0 6.8M15.4 4.6a4.8 4.8 0 0 1 0 6.8', 1.5, lit)
    + st('M5.8 2.4a8 8 0 0 0 0 11.2M18.2 2.4a8 8 0 0 1 0 11.2', 1.5, lit)
    + C(12, 8, 1.9, lit);
};

const G_ICONS = {
  // A speaker, its sound waves, and the slash shown when muted (CSS shows one or the other).
  sound: F('M4 9.5h3.2L11.5 6v12l-4.3-3.5H4z')
    + '<path class="gm-gwave" d="M14.5 9.2a4 4 0 0 1 0 5.6M17 6.8a7.4 7.4 0 0 1 0 10.4" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>'
    + '<path class="gm-gslash" d="M14.5 9.5l5 5M19.5 9.5l-5 5" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>',
};

function gameScreen() {
  const word = (cls) => h('span', { class: 'gm-gword ' + cls, text: GAME.toUpperCase() });
  const canvas = h('canvas', { class: 'gm-gcanvas' });
  const score = h('span', { class: 'gm-gscore', hidden: true, text: '0' });
  const hint = h('span', { class: 'gm-ghint', hidden: true }, h('i', { class: 'gm-ghint-hand' }), t('ui.redmagic.game_hint'));
  const title = h('div', { class: 'gm-gtitle' },
    svg(gEmblem('#fff', '#7fe3ff'), 'gm-gemblem'), word(''),
    h('span', { class: 'gm-gtag', text: t('ui.redmagic.game_tagline') }),
    h('span', { class: 'gm-gtap', text: t('ui.redmagic.game_tap') }));
  const overN = h('b', { text: '0' }); const overBest = h('b', { text: '0' });
  const newBest = h('span', { class: 'gm-gnew', hidden: true, text: t('ui.redmagic.game_new_best') });
  // Spans, not buttons: the drawn phone is aria-hidden, so nothing in it takes keyboard focus.
  const retry = h('span', { class: 'gm-gbtn', text: t('ui.redmagic.game_retry') });
  const exit = h('span', { class: 'gm-gbtn gm-gbtn--ghost', text: t('ui.redmagic.game_exit') });
  const over = h('div', { class: 'gm-gover', hidden: true },
    h('span', { class: 'gm-gover-title', text: t('ui.redmagic.game_over') }),
    h('span', { class: 'gm-gover-row' }, h('span', { text: t('ui.redmagic.game_reached') }), overN),
    h('span', { class: 'gm-gover-row' }, h('span', { text: t('ui.redmagic.game_best') }), overBest),
    newBest,
    h('span', { class: 'gm-gover-btns' }, retry, exit));
  const mute = h('span', { class: 'gm-gmute' + (gameMuted ? ' gm-gmute--off' : '') }, svg(G_ICONS.sound));
  const splash = h('div', { class: 'gm-gsplash' }, svg(gEmblem('#0f1f4a', '#1a9fd0'), 'gm-gemblem'), word('gm-gword--ink'));
  const el = h('div', { class: 'gm-page gm-game' },
    canvas, score, hint, title, over, mute,
    h('span', { class: 'gm-gver', text: 'SP_Android_1.0.2' }),
    splash);
  el.dark = true;
  el.parts = { canvas, score, hint, title, over, overN, overBest, newBest, retry, exit, mute, splash };
  return el;
}

/** The game's sounds: short blips built with Web Audio when they play. The context is made on the first tap. */
function gameAudio() {
  let ac = null;
  const ctx = () => {
    if (gameMuted) return null;
    if (!ac) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return null; ac = new A(); }
    if (ac.state === 'suspended') ac.resume();
    return ac;
  };
  function tone(type, f0, f1, dur, vol, at = 0) {
    const a = ctx(); if (!a) return;
    const t0 = a.currentTime + at; const o = a.createOscillator(); const g = a.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t0); o.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g).connect(a.destination); o.start(t0); o.stop(t0 + dur + 0.03);
  }
  function noise(dur, vol) {
    const a = ctx(); if (!a) return;
    const buf = a.createBuffer(1, Math.ceil(a.sampleRate * dur), a.sampleRate); const d = buf.getChannelData(0);
    for (let n = 0; n < d.length; n++) d[n] = (Math.random() * 2 - 1) * (1 - n / d.length);
    const s = a.createBufferSource(); const f = a.createBiquadFilter(); const g = a.createGain();
    s.buffer = buf; f.type = 'lowpass'; f.frequency.value = 1100; g.gain.value = vol;
    s.connect(f).connect(g).connect(a.destination); s.start();
  }
  return {
    flap: () => tone('sine', 440, 820, 0.08, 0.12),
    point: () => { tone('triangle', 1047, 1047, 0.07, 0.09); tone('triangle', 1568, 1568, 0.13, 0.09, 0.07); },
    start: () => { tone('sine', 523, 523, 0.09, 0.09); tone('sine', 784, 784, 0.16, 0.09, 0.09); },
    hit: () => { noise(0.2, 0.22); tone('sine', 190, 55, 0.28, 0.22); },
    lost: () => tone('triangle', 700, 130, 0.55, 0.09, 0.25),
    close: () => { if (ac) ac.close(); ac = null; },
  };
}

/** Plays the game drawn by gameScreen on its canvas until stop(). onExit: the player tapped Exit. */
function gamePlay(g, onExit) {
  const p = g.parts; const cv = p.canvas; const cx = cv.getContext('2d');
  const sfx = gameAudio();
  const W = 280; const GROUND = 62; const BX = 80; const TW = 50; const SPACING = 172;
  let H = 620; let cw = 0; let chh = 0; let sky = null;
  let mode = 'title'; let live = false; let raf = 0; let last = 0; let tt = 0;
  let y = 0; let vy = 0; let score = 0; let towers = []; let pops = []; let trail = [];
  let bgX = 0; let world = 0; let shake = 0; let flash = 0; let deadFor = 0;
  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

  // The night city, made once: stars, a far skyline with a needle tower, and a near one with lit windows.
  const stars = Array.from({ length: 46 }, () => ({ x: rnd() * W, y: rnd() * 330, r: rnd() * 1.1 + .3, ph: rnd() * 6.3 }));
  const far = []; for (let x = 0; x < W * 2;) { const w = 18 + rnd() * 26; far.push({ x, w, h: 50 + rnd() * 90 }); x += w + 2; }
  const near = []; for (let x = 0; x < W * 2;) {
    const w = 22 + rnd() * 30; const bh = 34 + rnd() * 70; const lit = [];
    for (let wy = 8; wy < bh - 6; wy += 9) for (let wx = 4; wx < w - 4; wx += 7) if (rnd() < .28) lit.push([wx, wy]);
    near.push({ x, w, h: bh, lit }); x += w + 3;
  }

  function fit() {
    const w = cv.clientWidth || W; const hh = cv.clientHeight || 620;
    if (w === cw && hh === chh) return;
    cw = w; chh = hh; H = (W * hh) / w;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = Math.round(w * dpr); cv.height = Math.round(hh * dpr);
    sky = cx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#081230'); sky.addColorStop(.55, '#17306a'); sky.addColorStop(1, '#2f5596');
  }

  const show = (el, on) => { el.hidden = !on; };
  function reset() {
    y = H * .42; vy = 0; score = 0; towers = []; pops = []; trail = []; world = 0; deadFor = 0;
    p.score.textContent = '0';
  }
  function setMode(m) {
    mode = m;
    show(p.title, m === 'title'); show(p.hint, m === 'ready'); show(p.score, m === 'ready' || m === 'play' || m === 'dead');
    show(p.over, m === 'over');
  }
  function addTower(x) {
    const prev = towers.length ? towers[towers.length - 1].gy : H * .45;
    const gap = Math.max(124, 152 - score * 1.1);
    const lo = 70 + gap / 2; const hi = H - GROUND - 46 - gap / 2;
    const gy = Math.min(hi, Math.max(lo, prev + (rnd() * 2 - 1) * 150));
    const win = []; for (let k = 0; k < 60; k++) win.push(rnd() < .45);
    towers.push({ x, gy, gap, scored: false, win, blink: rnd() * 6, storm: 2 + rnd() * 5 });
  }
  function flapNow() { vy = -385; sfx.flap(); }
  function die() {
    if (mode !== 'play') return;
    mode = 'dead'; shake = .35; flash = .6; sfx.hit(); sfx.lost();
    if (score > gameBest) { gameBest = score; show(p.newBest, score > 0); } else show(p.newBest, false);
  }
  function overNow() {
    p.overN.textContent = String(score); p.overBest.textContent = String(gameBest);
    setMode('over');
  }

  // Input: a tap anywhere flaps; the title, Retry, Exit and the speaker have their own.
  function tap(e) {
    e.stopPropagation();
    if (e.button > 0) return;
    if (mode === 'title') { if (live) { sfx.start(); reset(); setMode('ready'); } return; }
    if (mode === 'ready') { setMode('play'); addTower(W + 40); flapNow(); return; }
    if (mode === 'play') flapNow();
  }
  const own = (el, fn) => {
    el.addEventListener('pointerdown', (e) => e.stopPropagation());
    el.addEventListener('click', (e) => { e.stopPropagation(); fn(); });
  };
  own(p.retry, () => { if (mode !== 'over') return; sfx.start(); reset(); setMode('ready'); });
  own(p.exit, () => { if (mode === 'over') onExit(); });
  own(p.mute, () => { gameMuted = !gameMuted; p.mute.classList.toggle('gm-gmute--off', gameMuted); });
  g.addEventListener('pointerdown', tap);
  g.addEventListener('click', (e) => e.stopPropagation());

  const hitRect = (x0, y0, x1, y1, r) => {
    const nx = Math.max(x0, Math.min(BX, x1)); const ny = Math.max(y0, Math.min(y, y1));
    return (BX - nx) ** 2 + (y - ny) ** 2 < r * r;
  };

  function update(dt) {
    tt += dt; shake = Math.max(0, shake - dt); flash = Math.max(0, flash - dt * 2.2);
    const speed = Math.min(165, 118 + score * 2.4);
    const move = mode === 'play' ? speed : mode === 'title' || mode === 'ready' ? 55 : 0;
    bgX += move * dt;
    if (mode === 'title' || mode === 'ready') {
      y = H * .42 + Math.sin(tt * 3) * 6;
    } else if (mode === 'play' || mode === 'dead') {
      vy = Math.min(vy + 1250 * dt, 560); y += vy * dt;
      if (y < 14) { y = 14; vy = 0; }
      const floor = H - GROUND - 7;
      if (y >= floor) { y = floor; vy = 0; if (mode === 'play') die(); }
    }
    if (mode === 'play') {
      world += speed * dt;
      for (const tw of towers) tw.x -= speed * dt;
      if (towers.length && towers[towers.length - 1].x < W - SPACING) addTower(towers[towers.length - 1].x + SPACING);
      towers = towers.filter((tw) => tw.x > -70);
      for (const tw of towers) {
        if (!tw.scored && tw.x + TW < BX - 6) {
          tw.scored = true; score++; p.score.textContent = String(score); sfx.point();
          pops.push({ x: tw.x + TW / 2, y: tw.gy, age: 0 });
        }
        const top = tw.gy - tw.gap / 2; const bot = tw.gy + tw.gap / 2;
        if (hitRect(tw.x - 3, -50, tw.x + TW + 3, top - 4, 7) || hitRect(tw.x, bot, tw.x + TW, H, 7)) die();
      }
    }
    if (mode === 'dead') {
      deadFor += dt;
      if (deadFor > 1.1) overNow();
    }
    for (const pp of pops) pp.age += dt;
    pops = pops.filter((pp) => pp.age < .9);
    if (mode === 'ready' || mode === 'play') trail.push({ x: BX, y });
    for (const tr of trail) tr.x -= (mode === 'play' ? speed : 55) * dt;
    if (trail.length > 14) trail.splice(0, trail.length - 14);
  }

  function drawCity() {
    const base = H - GROUND;
    cx.fillStyle = sky; cx.fillRect(0, 0, W, H);
    for (const s of stars) {
      cx.globalAlpha = .35 + .35 * Math.sin(tt * 1.6 + s.ph);
      cx.fillStyle = '#dfe9ff'; cx.beginPath(); cx.arc(((s.x - bgX * .02) % W + W) % W, s.y, s.r, 0, 6.29); cx.fill();
    }
    cx.globalAlpha = 1;
    // The moon, with a soft glow.
    const mg = cx.createRadialGradient(W - 58, 92, 4, W - 58, 92, 46);
    mg.addColorStop(0, 'rgba(255,248,220,.35)'); mg.addColorStop(1, 'rgba(255,248,220,0)');
    cx.fillStyle = mg; cx.fillRect(W - 110, 40, 104, 104);
    cx.fillStyle = '#f6f1d9'; cx.beginPath(); cx.arc(W - 58, 92, 15, 0, 6.29); cx.fill();
    // Far skyline and its needle tower.
    const fo = (bgX * .15) % (W * 2);
    cx.fillStyle = '#162a5e';
    for (const rep of [0, W * 2]) {
      for (const b of far) cx.fillRect(b.x - fo + rep, base - b.h, b.w, b.h);
      const nx = 170 - fo + rep;
      cx.fillRect(nx - 2, base - 196, 4, 196); cx.fillRect(nx - .6, base - 226, 1.2, 30);
      cx.beginPath(); cx.ellipse(nx, base - 172, 10, 7, 0, 0, 6.29); cx.fill();
    }
    // Near skyline with lit windows.
    const no = (bgX * .4) % (W * 2);
    for (const rep of [0, W * 2]) {
      for (const b of near) {
        const x = b.x - no + rep; if (x > W || x + b.w < 0) continue;
        cx.fillStyle = '#0e1b43'; cx.fillRect(x, base - b.h, b.w, b.h);
        cx.fillStyle = 'rgba(255,214,130,.55)';
        for (const [wx, wy] of b.lit) cx.fillRect(x + wx, base - b.h + wy, 2.4, 3);
      }
    }
  }

  // The cell mast the signal starts from: it stays behind as the city scrolls by.
  function drawMast() {
    const mx = 34 - world; if (mx < -40) return;
    const base = H - GROUND; const top = base - 150;
    cx.strokeStyle = '#8fa6d8'; cx.lineWidth = 2; cx.lineCap = 'round';
    cx.beginPath(); cx.moveTo(mx, top); cx.lineTo(mx - 14, base); cx.moveTo(mx, top); cx.lineTo(mx + 14, base);
    for (let k = 1; k < 6; k++) { const f = k / 6; const yy = top + f * 150; const hw = f * 14; cx.moveTo(mx - hw, yy); cx.lineTo(mx + hw, yy); }
    cx.stroke();
    cx.fillStyle = '#ff4d4d'; cx.globalAlpha = .55 + .45 * Math.sin(tt * 4);
    cx.beginPath(); cx.arc(mx, top - 3, 3, 0, 6.29); cx.fill(); cx.globalAlpha = 1;
    if (mode === 'title' || mode === 'ready') {
      for (let k = 0; k < 3; k++) {
        const ph = (tt * .9 + k / 3) % 1;
        cx.strokeStyle = `rgba(127,227,255,${(1 - ph) * .7})`; cx.lineWidth = 1.6;
        cx.beginPath(); cx.arc(mx, top - 3, 8 + ph * 34, -.7, .7); cx.stroke();
      }
    }
  }

  function drawTower(tw) {
    const base = H - GROUND; const top = tw.gy + tw.gap / 2; const x = tw.x;
    // The tower block: a wider roof slab, a lit window grid, and an antenna with a blinking light.
    cx.fillStyle = '#1c2d62'; cx.fillRect(x, top + 7, TW, base - top - 7);
    cx.fillStyle = '#26397c'; cx.fillRect(x, top + 7, 6, base - top - 7);
    cx.fillStyle = '#2e4590'; cx.fillRect(x - 3, top, TW + 6, 8);
    let n = 0;
    for (let wy = top + 16; wy < base - 8; wy += 13) {
      for (let c = 0; c < 4; c++) {
        cx.fillStyle = tw.win[n++ % tw.win.length] ? '#ffd98a' : '#2b3f7e';
        cx.fillRect(x + 10 + c * 9.5, wy, 5.5, 7);
      }
    }
    cx.strokeStyle = '#8fa6d8'; cx.lineWidth = 1.5;
    cx.beginPath(); cx.moveTo(x + TW - 12, top); cx.lineTo(x + TW - 12, top - 13); cx.stroke();
    cx.fillStyle = '#ff4d4d'; cx.globalAlpha = .5 + .5 * Math.sin(tt * 3.5 + tw.blink);
    cx.beginPath(); cx.arc(x + TW - 12, top - 14, 2.2, 0, 6.29); cx.fill(); cx.globalAlpha = 1;
    // The storm cloud over the gap: a column with a lumpy underside, which now and then flickers with lightning.
    const bot = tw.gy - tw.gap / 2 - 4; const l = x - 6; const r = x + TW + 6;
    const lit = ((tt + tw.blink) % tw.storm) < .12;
    const lumps = (col, dy) => {
      cx.fillStyle = col; cx.fillRect(l, -10, r - l, bot - 12 + dy + 10);
      for (let k = 0; k < 4; k++) { cx.beginPath(); cx.arc(l + 8 + k * ((r - l - 16) / 3), bot - 11 + dy, 11, 0, 6.29); cx.fill(); }
    };
    lumps(lit ? '#9fb0e0' : '#4a5a86', 2);
    lumps(lit ? '#6d7fb5' : '#2d3a5e', 0);
  }

  function drawRoad() {
    const base = H - GROUND;
    cx.fillStyle = '#0a1230'; cx.fillRect(0, base, W, GROUND);
    cx.fillStyle = '#34508f'; cx.fillRect(0, base, W, 3);
    cx.fillStyle = '#3b5288';
    const off = (mode === 'play' ? world : bgX) % 32;
    for (let x = -off; x < W; x += 32) cx.fillRect(x, base + 28, 18, 3);
  }

  function drawSignal() {
    trail.forEach((tr, k) => {
      const a = (k + 1) / trail.length;
      cx.fillStyle = `rgba(127,227,255,${a * .45})`; cx.beginPath(); cx.arc(tr.x, tr.y, 1.5 + a * 3.5, 0, 6.29); cx.fill();
    });
    cx.save(); cx.translate(BX, y);
    if (mode === 'play' || mode === 'dead') cx.rotate(Math.max(-.45, Math.min(.9, vy / 700)));
    const gl = cx.createRadialGradient(0, 0, 2, 0, 0, 26);
    gl.addColorStop(0, mode === 'dead' ? 'rgba(255,120,120,.5)' : 'rgba(127,227,255,.55)'); gl.addColorStop(1, 'rgba(127,227,255,0)');
    cx.fillStyle = gl; cx.fillRect(-26, -26, 52, 52);
    cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(0, 0, 6.5, 0, 6.29); cx.fill();
    cx.strokeStyle = mode === 'dead' ? '#ff8a8a' : '#7fe3ff'; cx.lineWidth = 2; cx.stroke();
    if (mode !== 'dead' && mode !== 'over') {
      const pulse = (tt * 2.2) % 1;
      for (let k = 0; k < 2; k++) {
        cx.strokeStyle = `rgba(191,243,255,${(.9 - k * .3) * (1 - pulse * .5)})`; cx.lineWidth = 2;
        cx.beginPath(); cx.arc(0, 0, 11 + k * 5 + pulse * 2, -.75, .75); cx.stroke();
      }
    }
    cx.restore();
  }

  // "+1" and a small phone lighting up, rising from each gap passed.
  function drawPops() {
    for (const pp of pops) {
      const a = 1 - pp.age / .9; const yy = pp.y - pp.age * 40;
      cx.globalAlpha = a;
      cx.fillStyle = '#7fe3ff'; cx.strokeStyle = '#fff'; cx.lineWidth = 1.5;
      cx.beginPath(); cx.rect(pp.x - 14, yy - 9, 10, 17); cx.fill(); cx.stroke();
      cx.fillStyle = '#fff'; cx.font = '700 13px system-ui, sans-serif'; cx.textBaseline = 'middle';
      cx.fillText('+1', pp.x + 1, yy);
    }
    cx.globalAlpha = 1;
  }

  function draw() {
    fit();
    const k = cv.width / W;
    cx.setTransform(k, 0, 0, k, 0, 0);
    if (shake > 0) cx.translate((Math.random() - .5) * 8 * shake / .35, (Math.random() - .5) * 8 * shake / .35);
    drawCity(); drawMast();
    for (const tw of towers) drawTower(tw);
    drawRoad(); drawPops(); drawSignal();
    if (flash > 0) { cx.fillStyle = `rgba(255,255,255,${flash * .6})`; cx.fillRect(-10, -10, W + 20, H + 20); }
  }

  function frame(now) {
    const dt = last ? Math.min(.034, (now - last) / 1000) : 0;
    last = now;
    update(dt); draw();
    raf = requestAnimationFrame(frame);
  }
  fit(); reset(); setMode('title');
  raf = requestAnimationFrame(frame);
  return {
    /** After the splash: the title takes taps. */
    ready() { live = true; },
    stop() { cancelAnimationFrame(raf); sfx.close(); },
  };
}

/** The restart: "REDMAGIC" fades in on black (set as text, not the logo artwork). Not from a screenshot. */
function rRestart() {
  return h('div', { class: 'gm-page gm-boot gm-rboot' }, h('span', { class: 'gm-rboot-word', text: 'REDMAGIC' }));
}

function rSos() {
  return rPage({
    title: t('ui.redmagic.safety_and_emergency'),
    content: [
      h('span', { class: 'gm-rchip' }, h('i', null, svg(F('M10 4h4v6h6v4h-6v6h-4v-6H4v-4h6z', '#e8453c'))), t('ui.redmagic.open_personal_safety')),
      rGroup([
        rRow({ ico: 'medical', label: t('ui.redmagic.medical_information'), sub: t('ui.redmagic.name_blood_type_and_more') }),
        rRow({ ico: 'contacts', label: t('ui.redmagic.emergency_contacts'), sub: t('ui.redmagic.add_contacts') }),
        rRow({ ico: 'sostext', label: t('ui.redmagic.emergency_sos'), sub: t('ui.redmagic.on') }),
        rRow({ label: t('ui.redmagic.emergency_location_service'), sub: t('ui.redmagic.on') }),
        // Sorted by name, as in rSettings: Crisis Alerts first in English; Amaran gempa bumi and 地震警报 first in Malay and Chinese.
        ...(() => {
          const quake = rRow({ label: t('ui.redmagic.earthquake_alerts'), sub: t('ui.redmagic.on') });
          const crisis = rRow({ label: t('ui.redmagic.crisis_alerts') });
          return phoneLocale('redmagic') === 'en' ? [crisis, quake] : [quake, crisis];
        })(),
        rRow({ label: t('ui.redmagic.unknown_tracker_alerts') }),
        rRow({ label: t('ui.redmagic.silence_notifications_while_driving'), sub: t('ui.redmagic.off') }),
      ], null, 'gm-rgroup--sos'),
      rGroup([rRow({ k: 'wea', label: t('ui.redmagic.wireless_emergency_alerts') })]),
    ],
  });
}

/** Wireless emergency alerts: Google's module, as on Xiaomi (weaContent), in the colours of the supplied screens. */
function rWea() {
  return aPage({ title: t('ui.redmagic.wireless_emergency_alerts'), cls: 'gm-awea gm-rwea', content: weaContent('redmagic') });
}

const REDMAGIC = {
  skin: 'redmagic',
  pages: { home: rHome, settings: rSettings, system: rSystem, about: rAbout, updater: rUpdate, restart: rRestart, done: rDone, sos: rSos, wea: rWea },
  get demos() { return {
    check: {
      title: t('demo.redmagic.check_your_android_version'),
      steps: [
        { page: 'home', tap: 'settings', say: t('demo.redmagic.open_settings') },
        { page: 'settings', scroll: 'about', tap: 'about', say: t('demo.redmagic.scroll_to_the_bottom_and_tap_about') },
        { page: 'about', mark: 'androidv', say: t('demo.redmagic.android_version_shows_your_version') },
      ],
      end: {
        q: t('demo.redmagic.what_does_android_version_show'),
        options: [
          { label: t('demo.redmagic.12_or_higher'), go: 'alerts' },
          { label: t('demo.redmagic.11_or_lower'), go: 'update', at: 1 },
        ],
      },
    },
    update: {
      title: t('demo.redmagic.update_your_phone'),
      steps: [
        { page: 'home', tap: 'settings', say: t('demo.redmagic.open_settings') },
        { page: 'settings', scroll: 'system', tap: 'system', say: t('demo.redmagic.scroll_down_and_tap_system') },
        { page: 'system', tap: 'swupd', say: t('demo.redmagic.tap_system_update') },
        { page: 'updater', tap: 'dl', say: t('demo.redmagic.if_an_update_is_offered') },
        { page: 'updater', action: 'download', ms: 7600, say: t('demo.redmagic.wait_while_the_update_downloads') },
        { page: 'updater', state: 'ready', tap: 'restart', say: t('demo.redmagic.tap_restart_now') },
        { page: 'restart', action: 'restart', ms: 3800, say: t('demo.redmagic.your_phone_restarts') },
        { page: 'done', mark: 'uptodate', say: t('demo.redmagic.open_system_update_again') },
      ],
      end: {
        q: t('demo.redmagic.your_phone_is_up_to_date'),
        note: t('demo.redmagic.no_update_offered_and_still_below'),
        options: [{ label: t('demo.redmagic.next_check_wireless_emergency_alerts'), go: 'alerts' }],
      },
    },
    alerts: {
      title: t('demo.redmagic.check_wireless_emergency_alerts'),
      steps: [
        { page: 'home', tap: 'settings', say: t('demo.redmagic.open_settings') },
        { page: 'settings', scroll: 'sos', tap: 'sos', say: t('demo.redmagic.scroll_down_and_tap_safety') },
        { page: 'sos', scroll: 'wea', tap: 'wea', say: t('demo.redmagic.tap_wireless_emergency_alerts') },
        { page: 'wea', mark: 'allow', say: t('demo.redmagic.make_sure_allow_alerts_is_on') },
        { page: 'wea', scroll: 'types', action: 'switches', check: ['severe', 'amber', 'shooter', 'exercise', 'allclear'], optional: 'test', say: t('demo.redmagic.check_that_every_alert_type_is') },
      ],
      end: {
        q: t('demo.redmagic.youre_set'),
        note: t('demo.redmagic.keep_these_alerts_on'),
        link: { href: '#/history', text: t('demo.redmagic.view_past_alerts') },
        options: [],
        help: {
          q: t('demo.redmagic.dont_see_wireless_emergency_alerts'),
          items: [
            t('demo.redmagic.search_settings_for_emergency_alerts'),
            [t('demo.redmagic.check_that_your_phone_is_on'), { label: t('demo.redmagic.check_android_version'), go: 'check' }],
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
// The month is written out ("December", "Disember"), except in Chinese, whose long form is "十二月" where the phone writes "12月".
const sDate = (d) => t('ui.date.samsung', { weekday: dname(d, { weekday: 'short' }, 'samsung'), month: dname(d, { month: phoneLocale('samsung') === 'zh' ? 'short' : 'long' }, 'samsung'), day: d.getDate() });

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
    h('div', { class: 'gm-sweabar' }, aBack(), h('span', { class: 'gm-bar-title', text: t('ui.samsung.wea_page_title') })));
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
// stock Android's (English, UK; Malay and Chinese from AOSP's own translations); phone makers rename and move them.
// AOSP has no update screen of its own (each maker supplies one), so System update is a generic design. Follows the
// site's light or dark theme, like the iPhone.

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
const TREES = { iphone: IPHONE, samsung: SAMSUNG, xiaomi: XIAOMI, redmagic: REDMAGIC, other: AOSP };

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
  const redmagic = tree.skin === 'redmagic';
  const v = { se: ios && opts.frame === 'se', pct: xiaomi || redmagic, wifiFirst: samsung || redmagic };
  const stage = h('div', { class: 'gm-stage' });
  const screen = h('div', { class: 'gm-screen' }, stage, statusBar(v), h('div', { class: 'gm-island' }), h('div', { class: 'gm-homebar' }), h('div', { class: 'gm-homehit' }));
  const el = h('div', { class: `gm-phone gm--${tree.skin}`, 'aria-hidden': 'true', dataset: opts.frame ? { frame: opts.frame } : undefined }, screen);
  // Every phone keeps the visitor's time, date and battery current while they are on the page.
  const stopLive = startLive(el);

  let demo = null; let i = 0; let current = null;

  // The home-screen Easter eggs, the REDMAGIC game (gameScreen, gamePlay) and the iPhone's MePipe (mePipe): one runs
  // until its Exit (the game's button, MePipe's home bar), or until anything that moves the demo (go, start, destroy)
  // closes it. Opening one pauses the Guide (opts.onGame(true)); its Exit lets it go on.
  let game = null; let gameTimers = [];
  const gLater = (fn, ms) => gameTimers.push(setTimeout(fn, ms));
  function closeGame() {
    gameTimers.forEach(clearTimeout); gameTimers = [];
    if (!game) return;
    game.play.stop(); game.remove(); game = null;
    screen.classList.remove('gm-screen--game', 'gm-screen--app');
  }
  /** Zoom an Easter egg open from its home-screen icon. */
  function zoomFrom(g, icon) {
    const a = icon.getBoundingClientRect(); const b = screen.getBoundingClientRect();
    if (!reduced && b.width) {
      g.style.transformOrigin = `${((a.left + a.width / 2 - b.left) / b.width) * 100}% ${((a.top + a.height / 2 - b.top) / b.height) * 100}%`;
      g.classList.add('gm-zoom-in');
    }
  }
  const exitApp = () => { go(i, false); if (opts.onGame) opts.onGame(false); };
  function openMePipe(icon) {
    if (game || !current) return;
    if (opts.onGame) opts.onGame(true);
    game = mePipe();
    zoomFrom(game, icon);
    stage.append(game);
    screen.classList.add('gm-screen--app');
  }
  // MePipe's way out, as on an iPhone: the home bar. The app shrinks away, then the step's Home screen is back.
  screen.querySelector('.gm-homehit').onclick = () => {
    if (!game || game.classList.contains('gm-mp-out')) return;
    game.play.stop();
    if (reduced) { exitApp(); return; }
    game.classList.remove('gm-zoom-in'); game.classList.add('gm-mp-out');
    gLater(exitApp, 280);
  };
  function openGame(icon) {
    if (game || !current) return;
    if (opts.onGame) opts.onGame(true);
    const g = gameScreen();
    game = g;
    zoomFrom(g, icon);
    stage.append(g);
    screen.classList.add('gm-screen--game');
    // Exit goes back to the step's Home screen, and the Guide resumes if it was playing.
    g.play = gamePlay(g, exitApp);
    gLater(() => { g.parts.splash.classList.add('gm-gout'); g.play.ready(); }, 1300);
  }

  /** Start a demo of this brand at step `at`, without animating in. */
  function start(key, at = 0) {
    stop(); closeGame();
    demo = tree.demos[key];
    stage.replaceChildren(); current = null;
    go(at, false);
  }

  /** Show step n. Without animation (Back, jumps) it lands on the step's end state. */
  function go(n, animate = true) {
    stop(); closeGame();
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
    // The home screen's game icon opens the game whenever it is tapped (REDMAGIC).
    const gi = pg.querySelector('[data-game]');
    if (gi) gi.closest('.gm-tile').onclick = () => openGame(gi);
    // And the iPhone's MePipe.
    const mp = pg.querySelector('[data-app="mepipe"]');
    if (mp) mp.onclick = () => openMePipe(mp.querySelector('.gm-app'));
    // A step can name a state of the page it stays on (the Android update screens: 'ready' after the install).
    if (samePage && step.state && pg.setState) pg.setState(step.state);
    const delay = samePage || !animate ? 150 : 480;
    // Back and jumps land on the end state of the step's scroll, without playing it.
    if (step.scroll) later(() => scrollTo(pg, step.scroll, animate), delay);
    const after = delay + (step.scroll && animate ? 1100 : 0);
    later(() => highlight(pg, step), after);
    if (step.action === 'switches') later(() => (step.flip ? flipSwitches(pg, step.flip) : checkSwitches(pg, step.check || [])), after);
    if (step.action === 'download') later(() => (ios ? iosDownload(pg) : aosp ? aospDownload(pg) : samsung ? samsungDownload(pg) : redmagic ? redmagicDownload(pg) : xiaomiDownload(pg)), after);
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

  /** REDMAGIC (not from a screenshot): the button fills: Downloading, Installing, then Restart now. */
  function redmagicDownload(pg) {
    const p = pg.parts;
    if (!p) return;
    pg.setState('avail'); // skips the check, should the visitor tap through it
    p.dl.hidden = true; p.rs.hidden = true; p.prog.hidden = false;
    const fillTo = (pct, ms) => { p.fill.style.transition = reduced || !ms ? 'none' : `width ${ms}ms linear`; p.fill.style.width = `${pct}%`; };
    fillTo(0, 0);
    p.label.textContent = t('ui.redmagic.downloading_pct', { pct: 0 });
    later(() => fillTo(100, 4000), 60);
    for (let n = 1; n <= 20; n++) later(() => { p.label.textContent = t('ui.redmagic.downloading_pct', { pct: n * 5 }); }, 60 + n * 200);
    later(() => { fillTo(0, 0); p.label.textContent = t('ui.redmagic.installing_pct', { pct: 0 }); }, 4400);
    later(() => fillTo(100, 2400), 4460);
    for (let n = 1; n <= 10; n++) later(() => { p.label.textContent = t('ui.redmagic.installing_pct', { pct: n * 10 }); }, 4460 + n * 240);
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
    const word = pg.querySelector('.gm-aboot-word, .gm-xboot-word, .gm-sboot-word, .gm-rboot-word');
    if (!word) return;
    word.classList.remove('on');
    later(() => word.classList.add('on'), after + 400);
  }

  start(demoKey, 0);
  const destroy = () => { stop(); closeGame(); stopLive(); };
  return { el, screen, start, go, advance, stop, destroy, get i() { return i; }, get demo() { return demo; } };
}
