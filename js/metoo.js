// "I got this too": Abacus counters, one per alert per state.
// GET {base}/hit/{ns}/{alert_id}__{state}  adds one; /get/ reads without adding (404 = never hit = 0).
// If Abacus fails (network / 5xx), the feature hides itself silently.
import { h } from './util.js';

export const OUTSIDE = 'OUTSIDE';
const lsKey = (id) => 'metoo:' + id;

function url(cfg, op, alertId, state) {
  const key = cfg.abacus.key_format.replace('{alert_id}', alertId).replace('{state_code}', state);
  return `${cfg.abacus.base_url}/${op}/${encodeURIComponent(cfg.abacus.namespace)}/${encodeURIComponent(key)}`;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function call(cfg, op, alertId, state) {
  for (let attempt = 0; ; attempt++) {
    const r = await fetch(url(cfg, op, alertId, state), { cache: 'no-store' });
    if (r.status === 404) return 0;
    if (r.status === 429 && attempt < 4) { await sleep(800 * (attempt + 1)); continue; } // rate limited: back off
    if (!r.ok) throw new Error('abacus ' + r.status);
    const j = await r.json();
    return typeof j.value === 'number' ? Math.max(0, j.value) : 0;
  }
}

// Abacus rate-limits bursts, so read the 17 counters at most 4 at a time.
let running = 0;
const waiting = [];
async function limited(fn) {
  if (running >= 4) await new Promise((r) => waiting.push(r));
  running++;
  try { return await fn(); } finally { running--; waiting.shift()?.(); }
}

const cache = new Map();
/** Returns {byState: {code: n}, total} or null if Abacus is unavailable. Cached per page load (60 s). */
export async function getCounts(cfg, alertId) {
  const c = cache.get(alertId);
  if (c && Date.now() - c.t < 60000) return c.p;
  const codes = [...Object.keys(cfg.states), OUTSIDE];
  const p = Promise.all(codes.map((s) => limited(() => call(cfg, 'get', alertId, s))))
    .then((vals) => {
      const byState = Object.fromEntries(codes.map((s, i) => [s, vals[i]]));
      const total = Object.keys(cfg.states).reduce((n, s) => n + byState[s], 0);
      return { byState, total };
    })
    .catch(() => null);
  cache.set(alertId, { t: Date.now(), p });
  return p;
}

const already = (id) => { try { return !!localStorage.getItem(lsKey(id)); } catch { return false; } };

/** Builds the Me too widget. Hidden until counts load; stays hidden if Abacus fails. */
export function metooWidget(alert, cfg, { onCounts } = {}) {
  const box = h('div', { class: 'metoo', hidden: true });
  const countLine = h('span', { class: 'muted small' });
  const picker = h('div', { class: 'metoo-picker', hidden: true },
    h('div', { class: 'small muted', text: 'Where were you when you received it?' }),
    [...Object.entries(cfg.states), [OUTSIDE, 'Outside Malaysia']].map(([code, name]) =>
      h('button', { type: 'button', class: 'chip', text: name, on: { click: () => report(code) } })),
  );
  const btn = h('button', { type: 'button', class: 'btn btn-sm', text: 'I got this too' });
  const showCount = (total) => {
    countLine.textContent = total === 1 ? '1 person reported receiving this' : `${total} people reported receiving this`;
  };
  const setDone = () => { btn.disabled = true; btn.textContent = 'You reported this'; picker.hidden = true; };

  btn.addEventListener('click', (e) => { e.stopPropagation(); picker.hidden = !picker.hidden; });
  picker.addEventListener('click', (e) => e.stopPropagation());

  async function report(code) {
    picker.hidden = true;
    btn.disabled = true;
    try {
      await call(cfg, 'hit', alert.id, code);
      try { localStorage.setItem(lsKey(alert.id), code); } catch { /* private mode */ }
      cache.delete(alert.id);
      const c = await getCounts(cfg, alert.id);
      if (!c) { box.hidden = true; return; }
      showCount(c.total);
      onCounts?.(c);
      setDone();
      countLine.textContent = 'Thanks. ' + countLine.textContent + '.';
    } catch { box.hidden = true; }
  }

  box.append(h('div', { class: 'metoo-row' }, btn, countLine), picker,
    h('div', { class: 'small muted', text: 'Self-reported, not verified. One tap per browser, as a courtesy rather than a lock.' }));

  getCounts(cfg, alert.id).then((c) => {
    if (!c) return;
    box.hidden = false;
    showCount(c.total);
    if (already(alert.id)) setDone();
    onCounts?.(c);
  });
  return box;
}
