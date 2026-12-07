// i18n: string catalogues, lookup, plurals, rich text and locale-aware Intl settings.
// Catalogues live in locales/<code>/<namespace>.js, one flat { key: string } object per file (see docs/I18N.md).
// English is the source and the fallback: a key missing from another locale shows the English text.
// Safe to import outside a browser (tests/cblog.test.mjs imports js/pages/submit.js under Node): nothing here
// touches the DOM until a function that needs it is called.
//
// Never translated (kept exactly as stored or sent): alert message text and its language parts, tier names,
// evidence and source credits, broadcast dump data, and the MySiren commands. See docs/I18N.md.

// Namespaces: core is loaded at start; the others with the page or feature that uses them.
const NAMESPACES = ['core', 'submit', 'faq', 'about', 'guide', 'mockup', 'preview'];
// The Guide's drawn phones, by skin (js/guide-mockup.js).
export const PHONES = ['ios', 'samsung', 'xiaomi', 'redmagic', 'aosp'];

/**
 * Locales the site offers, in the order the footer's language switch shows them.
 * name: the language's own name, never translated. lang: the <html lang> tag.
 * intl: BCP 47 tags for Intl formatting. site: dates and times on the site; ios / android: the date wording the
 * drawn phones use (a phone in that language), which for English follows each OS's own default.
 * ns: the namespace files that exist in locales/<code>/ (the rest fall back to English, without a request).
 * Add a file to ns as it is translated. Malay and Chinese have every namespace, approved by Nicholas in
 * December 2026 (docs/I18N.md).
 * phones: the Guide's drawn phones shown in this language. A phone joins the list only once its screens are
 * translated from real screenshots in that language; until then it shows in English, screens and narration
 * together (phoneLocale). The iPhone, Samsung, Xiaomi and REDMAGIC are done in both; Other Android (aosp) has
 * no screenshots of its own and stays English (docs/I18N.md).
 * message: the language of the alert message tab opened first, when the alert has that part (else English,
 * else the only part). Chinese opens English: alerts are broadcast in English and Malay only.
 */
export const LOCALES = {
  en: { name: 'English', lang: 'en', intl: { site: 'en-GB', ios: 'en-GB', android: 'en-US' }, ns: NAMESPACES, phones: PHONES, message: 'en' },
  ms: { name: 'Melayu', lang: 'ms', intl: { site: 'ms-MY', ios: 'ms-MY', android: 'ms-MY' }, ns: NAMESPACES, phones: ['ios', 'redmagic', 'samsung', 'xiaomi'], message: 'ms' },
  zh: { name: '华语', lang: 'zh-Hans', intl: { site: 'zh-Hans-MY', ios: 'zh-Hans-MY', android: 'zh-Hans-MY' }, ns: NAMESPACES, phones: ['ios', 'redmagic', 'samsung', 'xiaomi'], message: 'en' },
};
export const DEFAULT_LOCALE = 'en';
/** localStorage key for a language picked in the footer (CLAUDE.md rule 7). Nothing is saved until one is picked. */
const STORE_KEY = 'lang';

let current = DEFAULT_LOCALE;
const dicts = {}; // locale → merged { key: string }
const loaded = new Set(); // "<locale>/<ns>"
const warned = new Set();

/** The current locale code, e.g. 'en'. */
export const locale = () => current;

/**
 * Intl locale tag for dates and numbers. kind: 'site' (default), 'ios' or 'android'. ns: the namespace whose text
 * surrounds the date (default core for site, mockup for the phones). Until that namespace is translated, its text
 * shows in English, so the date does too: a page never mixes Malay dates into English sentences.
 */
export function intlLocale(kind = 'site', ns = kind === 'site' ? 'core' : 'mockup') {
  const code = LOCALES[current].ns.includes(ns) ? current : DEFAULT_LOCALE;
  return LOCALES[code].intl[kind] || LOCALES[code].intl.site;
}

/** Intl tag of a given locale. kind: 'site', 'ios' or 'android'. */
export const intlTag = (code, kind = 'site') => LOCALES[code].intl[kind] || LOCALES[code].intl.site;

/** The locale a drawn phone shows: the current one if that phone is translated in it (LOCALES[…].phones), else English. */
export const phoneLocale = (skin) => (LOCALES[current].phones.includes(skin) ? current : DEFAULT_LOCALE);

/** The alert message language to open first for the current locale ('en' or 'ms'). */
export const messageLanguage = () => LOCALES[current].message;

/** The locale for a list of language tags (navigator.languages), e.g. 'zh-TW' → 'zh', 'ms-MY' → 'ms', or null. */
export function matchLocale(tags) {
  for (const tag of tags || []) {
    const base = String(tag).toLowerCase().split(/[-_]/)[0];
    if (LOCALES[base]) return base;
  }
  return null;
}

/**
 * The locale to show: the language picked in the footer, if any; else the first of the browser's languages
 * that the site offers; else English.
 */
export function pickLocale() {
  let saved = null;
  try { saved = localStorage.getItem(STORE_KEY); } catch { /* storage blocked, or not a browser */ }
  if (LOCALES[saved]) return saved;
  const nav = typeof navigator === 'undefined' ? [] : navigator.languages?.length ? navigator.languages : [navigator.language];
  return matchLocale(nav) || DEFAULT_LOCALE;
}

/** Remember a language the visitor picked (only then: a browser-language match saves nothing). */
export function saveLocale(code) {
  try { localStorage.setItem(STORE_KEY, code); } catch { /* storage blocked: the choice lasts for this page */ }
}

async function loadOne(code, ns) {
  const id = `${code}/${ns}`;
  if (loaded.has(id) || !LOCALES[code].ns.includes(ns)) return;
  let mod;
  try { mod = await import(`../locales/${code}/${ns}.js`); } catch (err) {
    if (code === DEFAULT_LOCALE) throw err;
    return; // a locale may not have every namespace yet: English fills in
  }
  Object.assign((dicts[code] ||= {}), mod.default);
  loaded.add(id);
}

/** Load namespaces for the current locale (and English, the fallback). Call before rendering what uses them. */
export async function loadNamespaces(names) {
  for (const ns of names) if (!NAMESPACES.includes(ns)) throw new Error('Unknown i18n namespace: ' + ns);
  const codes = current === DEFAULT_LOCALE ? [current] : [current, DEFAULT_LOCALE];
  await Promise.all(names.flatMap((ns) => codes.map((c) => loadOne(c, ns))));
}

/** Switch locale. Reloads the namespaces already in use, and sets <html lang>. */
export async function setLocale(code) {
  if (!LOCALES[code]) throw new Error('Unknown locale: ' + code);
  const used = [...new Set([...loaded].map((id) => id.split('/')[1]))];
  current = code;
  await loadNamespaces(used.length ? used : ['core']);
  // <html lang> names the language most of the page is in: English until the locale's core text exists.
  const main = LOCALES[code].ns.includes('core') ? code : DEFAULT_LOCALE;
  if (typeof document !== 'undefined') document.documentElement.lang = LOCALES[main].lang;
}

/** Register a catalogue directly (tests, or a page that bundles its own). */
export function addMessages(code, messages) {
  Object.assign((dicts[code] ||= {}), messages);
}

/** [value, locale it came from]: the given locale's (default: current), else English. */
function raw(key, code = current) {
  const own = dicts[code]?.[key];
  if (own !== undefined) return [own, code];
  const v = dicts[DEFAULT_LOCALE]?.[key];
  if (v === undefined && !warned.has(key)) {
    warned.add(key);
    if (typeof console !== 'undefined') console.warn('i18n: missing key', key);
  }
  return [v, DEFAULT_LOCALE];
}

/** True when the key exists in the current locale or in English. */
export const has = (key) => (dicts[current]?.[key] ?? dicts[DEFAULT_LOCALE]?.[key]) !== undefined;

const pluralRules = {};
/**
 * Plural form: a catalogue value may be an object such as { one: '1 alert', other: '{count} alerts' }.
 * The form is chosen with Intl.PluralRules from params.count, in the language the text came from (an English
 * fallback keeps English rules). An exact match ("=0") wins over the rule.
 */
function pickForm([v, code], params) {
  if (typeof v !== 'object' || v === null) return v;
  const n = Number(params?.count);
  if (`=${n}` in v) return v[`=${n}`];
  const pr = (pluralRules[code] ||= new Intl.PluralRules(LOCALES[code].intl.site));
  return v[pr.select(n)] ?? v.other;
}

/** "{name}" placeholders filled from params; a missing param is left as written. */
function fill(s, params) {
  if (!params) return s;
  return s.replace(/\{(\w+)\}/g, (m, k) => (params[k] == null ? m : String(params[k])));
}

/**
 * Translate a key to a string. params fill "{name}" placeholders; params.count also picks a plural form.
 * A missing key returns the key itself (and warns once), so gaps show up instead of failing.
 */
export function t(key, params) {
  const v = pickForm(raw(key), params);
  return v == null ? key : fill(String(v), params);
}

/** t() in a given locale (falling back to English), e.g. a drawn phone that isn't translated yet. */
export function tIn(code, key, params) {
  const v = pickForm(raw(key, code), params);
  return v == null ? key : fill(String(v), params);
}

/**
 * Translate a key into a list of strings and nodes, for sentences with links or other markup inside them.
 * In the catalogue, "<name>text</name>" calls params.name(text) and uses the node it returns; "{name}" takes
 * params.name as is (a string, number, node, or array of them). h() flattens the list, so:
 *   h('p', null, tn('faq.data', { json: (s) => link(url, s) }))
 * Catalogue text is only ever turned into text nodes here, never parsed as HTML.
 */
export function tn(key, params = {}) {
  const v = pickForm(raw(key), params);
  return rich(v == null ? key : String(v), params);
}

/** The rich-text part of tn() for a string that is already translated. */
export function rich(s, params = {}) {
  const out = [];
  const re = /<(\w+)>([\s\S]*?)<\/\1>|\{(\w+)\}/g;
  let last = 0;
  for (let m; (m = re.exec(s));) {
    if (m.index > last) out.push(s.slice(last, m.index));
    if (m[1]) {
      const fn = params[m[1]];
      out.push(typeof fn === 'function' ? fn(m[2]) : m[2]);
    } else {
      const p = params[m[3]];
      out.push(p == null ? m[0] : p);
    }
    last = re.lastIndex;
  }
  if (last < s.length) out.push(s.slice(last));
  return out.flat();
}

/**
 * Pick the current locale's text from a data field that may be translated: a plain string (one language,
 * shown as is) or an object { en: '…', ms: '…' }. Used for alerts.json fields such as reason and notes.
 * Not for alert message text, which keeps its own language parts and is never swapped.
 */
export function localized(value) {
  if (value == null || typeof value !== 'object') return value;
  return value[current] ?? value[DEFAULT_LOCALE] ?? Object.values(value)[0];
}

/** Apply data-i18n attributes in static HTML: data-i18n="key" sets the text, data-i18n-<attr>="key" an attribute. */
export function translateDom(root) {
  root.querySelectorAll('*').forEach((el) => {
    for (const { name, value } of [...el.attributes]) {
      if (name === 'data-i18n') el.textContent = t(value);
      else if (name.startsWith('data-i18n-')) el.setAttribute(name.slice(10), t(value));
    }
  });
}
