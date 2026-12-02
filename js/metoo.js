// "I got this too": Abacus counters, one per alert per state.
// GET {base}/hit/{ns}/{alert_id}__{state}  adds one; /get/ reads without adding (404 = never hit = 0).
// A third counter {alert_id}__ALL holds the total, so an alert nobody reported costs one request, not 17.
// If Abacus fails (network / 5xx), the feature hides itself silently.
import { h, alertHref, alertStates, isActive, nowMs, toast } from './util.js';

export const OUTSIDE = 'OUTSIDE';
const ALL = 'ALL';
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
  const zero = () => ({ byState: Object.fromEntries(codes.map((s) => [s, 0])), total: 0 });
  // Read the total first; only fetch the per-state counters when someone has reported.
  const p = limited(() => call(cfg, 'get', alertId, ALL)).then((all) => !all ? zero() : Promise.all(codes.map((s) => limited(() => call(cfg, 'get', alertId, s))))
    .then((vals) => {
      const byState = Object.fromEntries(codes.map((s, i) => [s, vals[i]]));
      const total = Object.keys(cfg.states).reduce((n, s) => n + byState[s], 0);
      return { byState, total };
    }))
    .catch(() => null);
  cache.set(alertId, { t: Date.now(), p });
  return p;
}

const already = (id) => { try { return !!localStorage.getItem(lsKey(id)); } catch { return false; } };

const WEEK = 7 * 864e5;
/** Reports are taken while the alert is live and for 7 days after it was issued. */
export const canReport = (alert) => isActive(alert) || nowMs() - Date.parse(alert.issued_at) < WEEK;
const people = (n) => (n === 1 ? '1 person got this' : `${n} people got this`);

/** Live row: a quiet "N people got this" link, or nothing while the count is 0 or Abacus is down. */
export function metooCount(alert, cfg) {
  const a = h('a', { class: 'small muted', href: alertHref(alert.id), hidden: true });
  getCounts(cfg, alert.id).then((c) => { if (c?.total) { a.textContent = people(c.total); a.hidden = false; } });
  return a;
}

/**
 * Alert page: one button "I got this too · N" that opens a small dialog with a state dropdown.
 * Hidden if Abacus fails. After 7 days the button gives way to a plain count.
 */
export function metooButton(alert, cfg, { onCounts } = {}) {
  const wrap = h('span', { class: 'metoo', hidden: true });
  const btn = h('button', { type: 'button', class: 'btn' });
  const closed = h('span', { class: 'muted small' });
  let total = 0;
  const label = () => {
    if (already(alert.id)) { btn.textContent = `✓ You reported · ${total}`; btn.disabled = true; }
    else btn.textContent = `I got this too · ${total}`;
  };

  const targets = alertStates(alert, cfg);
  const select = h('select', { class: 'metoo-select', required: true },
    h('option', { value: '', text: 'Choose a state…' }),
    [...Object.entries(cfg.states), [OUTSIDE, 'Outside Malaysia']].map(([code, name]) => h('option', { value: code, text: name })));
  if (targets.length === 1) select.value = targets[0];
  const send = h('button', { type: 'submit', class: 'btn btn-primary', text: 'Send' });
  const err = h('p', { class: 'small', hidden: true, text: 'Could not send. Please try again later.' });
  const dlg = h('dialog', { class: 'metoo-dialog' },
    h('form', { method: 'dialog' },
      h('h3', { text: 'I got this alert too' }),
      h('label', { class: 'small' }, 'Where were you when it arrived?', select),
      err,
      h('p', { class: 'small muted', text: 'Self-reported, not verified. One report per browser, as a courtesy rather than a lock.' }),
      h('div', { class: 'actions' },
        h('button', { type: 'button', class: 'btn', text: 'Cancel', on: { click: () => dlg.close() } }), send)));
  dlg.querySelector('form').addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!select.value) return;
    send.disabled = true; err.hidden = true;
    try {
      await call(cfg, 'hit', alert.id, select.value);
      await call(cfg, 'hit', alert.id, ALL);
      try { localStorage.setItem(lsKey(alert.id), select.value); } catch { /* private mode */ }
      cache.delete(alert.id);
      const c = await getCounts(cfg, alert.id);
      total = c ? c.total : total + 1;
      if (c) onCounts?.(c);
      label();
      dlg.close();
      toast('Thanks, your report was added');
    } catch { err.hidden = false; } finally { send.disabled = false; }
  });
  btn.addEventListener('click', () => { document.body.append(dlg); dlg.showModal(); select.focus(); });
  dlg.addEventListener('close', () => dlg.remove());

  getCounts(cfg, alert.id).then((c) => {
    if (!c) return;
    total = c.total;
    onCounts?.(c);
    if (canReport(alert)) { label(); wrap.append(btn); }
    else if (total) { closed.textContent = people(total); wrap.append(closed); }
    else return;
    wrap.hidden = false;
  });
  return wrap;
}
