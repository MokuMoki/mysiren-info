// Shared helpers. No framework. Every page module imports from here.
// Rules: verbatim alert text is only ever set via textContent (never trimmed or changed);
// all dates are formatted in Asia/Kuala_Lumpur, never with local Date getters.
// UI text comes from the i18n catalogues (js/i18n.js); dates follow the current locale.
import { t, has, intlLocale } from './i18n.js';

export const TZ = 'Asia/Kuala_Lumpur';

/** Create an element. attrs: {class, text, html? (never for alert text), on: {click: fn}, ...attributes} */
export function h(tag, attrs = {}, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'text') el.textContent = v;
    else if (k === 'on') for (const [ev, fn] of Object.entries(v)) el.addEventListener(ev, fn);
    else if (k === 'dataset') Object.assign(el.dataset, v);
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const c of children.flat()) {
    if (c == null || c === false) continue;
    el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
  return el;
}

// Formatters are built on first use for the current locale, and rebuilt if the locale changes.
const FORMATS = {
  date: { day: 'numeric', month: 'short', year: 'numeric' },
  dateShort: { day: 'numeric', month: 'short' },
  hm: { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' },
  hms: { hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' },
};
const fmtCache = {};
const fmt = (name) => (fmtCache[intlLocale() + name] ||= new Intl.DateTimeFormat(intlLocale(), { timeZone: TZ, ...FORMATS[name] }));

/** "28 Nov 2026" */
export const fmtDate = (iso) => fmt('date').format(new Date(iso));
/** "28 Nov" */
export const fmtDateShort = (iso) => fmt('dateShort').format(new Date(iso));
/** Time respecting precision: second/exact → 10:10:06, minute → 10:10, approx → ~18:00, date_only → '' */
export function fmtTime(iso, precision = 'minute') {
  const d = new Date(iso);
  if (precision === 'date_only') return '';
  if (precision === 'second' || precision === 'exact') return fmt('hms').format(d);
  if (precision === 'approx') return t('time.approx', { time: fmt('hm').format(d) });
  return fmt('hm').format(d);
}
/** "28 Nov 2026, 16:47" (time omitted for date_only) */
export function fmtDateTime(iso, precision = 'minute') {
  const time = fmtTime(iso, precision);
  return time ? t('time.date_time', { date: fmtDate(iso), time }) : fmtDate(iso);
}

/** Outlined pill in the tier colour. The words carry the meaning. */
export function tierBadge(tier, config) {
  const color = config.tiers[tier]?.color || '#999';
  const el = h('span', { class: 'badge', text: tier });
  el.style.color = color === '#999999' ? '#777' : color;
  el.style.borderColor = color;
  el.style.setProperty('--tier', color);
  return el;
}

/** Monospace verbatim block (white-space: pre-wrap). Text is never altered. */
export function verbatimBlock(text, extraClass = '') {
  return h('pre', { class: 'verbatim ' + extraClass, text });
}

/** A state's name: the catalogue's "state.<code>" if the locale has one, else site.config.json's. */
export const stateName = (code, config) => (has('state.' + code) ? t('state.' + code) : config.states[code] || code);

/** [code, name] for every state, in site.config.json order. */
export const stateEntries = (config) => Object.keys(config.states).map((c) => [c, stateName(c, config)]);

/** Area chips: "Nationwide", state names, or grey "Not stated". */
export function areaChips(alert, config) {
  const a = alert.area;
  if (a.scope === 'nationwide') return h('span', { class: 'chips' }, h('span', { class: 'chip', text: t('area.nationwide') }));
  if (!a.states.length) return h('span', { class: 'chips' }, h('span', { class: 'muted small', text: t('area.not_stated') }));
  return h('span', { class: 'chips' }, a.states.map((s) => h('span', { class: 'chip', text: stateName(s, config) })));
}

/** States an alert covers. Nationwide → all 16. */
export function alertStates(alert, config) {
  return alert.area.scope === 'nationwide' ? Object.keys(config.states) : alert.area.states;
}

/** Active = status active and now < expires_at. */
export const nowMs = () => Date.now();

export function isActive(alert, now = nowMs()) {
  return alert.status === 'active' && !!alert.expires_at && now < Date.parse(alert.expires_at);
}

export const alertHref = (id) => '#/alert/' + encodeURIComponent(id);

/** Short message at the bottom of the screen; also announced to screen readers. */
let toastEl, toastTimer;
export function toast(msg) {
  if (!toastEl) { toastEl = h('div', { class: 'toast', role: 'status', 'aria-live': 'polite' }); document.body.append(toastEl); }
  toastEl.textContent = msg;
  toastEl.classList.add('toast--show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('toast--show'), 1800);
}

/** Copies text. With a button, the button says "Copied"; with a toast key (e.g. 'toast.copied.link'), a toast says so. */
export async function copyText(text, btn, toastKey) {
  try {
    await navigator.clipboard.writeText(text);
    if (btn) { const o = btn.textContent; btn.textContent = t('common.copied'); setTimeout(() => (btn.textContent = o), 1500); }
    if (toastKey) toast(t(toastKey));
  } catch { if (toastKey) toast(t('toast.copy_failed')); }
}

export function setTitle(page) {
  document.title = page ? t('site.title', { page, site: t('site.name') }) : t('site.name');
}

/** Detect a phone brand key from the UA (sync guess). Help page does the full async detection. */
export function guessBrandSync() {
  const ua = navigator.userAgent;
  if (/iPhone|iPad|iPod/.test(ua)) return 'iphone';
  if (/SM-|Samsung/i.test(ua)) return 'samsung';
  if (/Redmi|POCO|Xiaomi|\bMi \d/i.test(ua)) return 'xiaomi';
  if (/Android/.test(ua)) return 'android';
  return null;
}

/** "5 minutes ago", "3 hours ago", "4 days ago". */
export function timeAgo(iso, now = nowMs()) {
  const s = Math.max(0, Math.round((now - Date.parse(iso)) / 1000));
  if (s < 60) return t('ago.now');
  if (s < 3600) return t('ago.minutes', { count: Math.floor(s / 60) });
  if (s < 86400) return t('ago.hours', { count: Math.floor(s / 3600) });
  return t('ago.days', { count: Math.floor(s / 86400) });
}

/** Page title with one short grey line under it, used on every page. */
export function pageHead(title, sub) {
  return h('header', { class: 'page-head' }, h('h1', { text: title }), sub ? h('p', { class: 'page-sub', text: sub }) : null);
}
