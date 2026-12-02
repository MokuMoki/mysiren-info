// MySiren Info: data loading, hash routing, Live / History / Detail pages.
import {
  h, fmtDate, fmtDateShort, fmtTime, fmtDateTime, tierBadge, verbatimBlock, areaChips,
  isActive, alertHref, copyText, setTitle, stateName,
} from './js/util.js';
import { createMap } from './js/map.js';
import { metooWidget, getCounts } from './js/metoo.js';

const main = document.getElementById('main');
const ctx = { config: null, data: null, alerts: [], query: new URLSearchParams(), navigate: (hash) => { location.hash = hash; } };
let cleanup = null;
let renderSeq = 0;

// ---------- data ----------
async function loadData() {
  const r = await fetch(ctx.config.data_url + '?v=' + Date.now(), { cache: 'no-store' });
  if (!r.ok) throw new Error('alerts.json ' + r.status);
  ctx.data = await r.json();
  ctx.alerts = ctx.data.alerts;
  const u = ctx.data.updated_at;
  document.getElementById('updated').textContent = `Updated ${fmtDateShort(u)}, ${fmtTime(u, 'minute')}`;
}

const byId = (id) => ctx.alerts.find((a) => a.id === id);

/** Related alerts both ways: [{alert, label}] */
const REL_OUT = { update_of: 'Update of', cancels: 'Cancels', all_clear_for: 'All clear for', announces: 'Announces', test_for: 'Test for' };
const REL_IN = { update_of: 'Updated by', cancels: 'Cancelled by', all_clear_for: 'All clear', announces: 'Announced by', test_for: 'Tested by' };
function relatedOf(a) {
  const out = [];
  for (const r of a.related || []) { const t = byId(r.id); if (t) out.push({ alert: t, label: REL_OUT[r.relation] || r.relation }); }
  for (const o of ctx.alerts) for (const r of o.related || []) if (r.id === a.id) out.push({ alert: o, label: REL_IN[r.relation] || r.relation });
  return out;
}

async function openPreview(alert) {
  const m = await import('./js/preview.js');
  m.openPreview(alert, ctx);
}

// ---------- shared row (History + Live active list) ----------
function menu(alert) {
  const wrap = h('div', { class: 'menu-wrap' });
  const pop = h('div', { class: 'menu-pop', hidden: true, role: 'menu' });
  const close = () => { pop.hidden = true; document.removeEventListener('click', close); };
  const item = (text, fn) => h('button', { type: 'button', role: 'menuitem', text, on: { click: (e) => { e.stopPropagation(); close(); fn(e); } } });
  pop.append(
    item('Open', () => ctx.navigate(alertHref(alert.id))),
    item('Copy link', () => copyText(location.origin + '/' + alertHref(alert.id))),
    item('View JSON', () => showJson(alert)),
    item('Preview', () => openPreview(alert)),
  );
  const trig = h('button', { type: 'button', class: 'menu-trigger', 'aria-label': 'More actions', 'aria-haspopup': 'menu', text: '•••' });
  trig.addEventListener('click', (e) => {
    e.stopPropagation();
    const wasHidden = pop.hidden;
    document.dispatchEvent(new Event('click'));
    if (wasHidden) { pop.hidden = false; setTimeout(() => document.addEventListener('click', close), 0); }
  });
  wrap.append(trig, pop);
  return wrap;
}

function showJson(alert) {
  const pre = h('pre', { class: 'verbatim json-view', text: JSON.stringify(alert, null, 2) });
  const dlg = h('dialog', { class: 'json-dialog' },
    h('div', { class: 'actions' },
      h('strong', { text: alert.id }),
      h('button', { type: 'button', class: 'btn btn-sm', text: 'Copy', on: { click: (e) => copyText(pre.textContent, e.target) } }),
      h('button', { type: 'button', class: 'btn btn-sm', text: 'Close', on: { click: () => dlg.close() } })),
    pre);
  dlg.addEventListener('close', () => dlg.remove());
  document.body.append(dlg);
  dlg.showModal();
}

function alertRow(alert, { open = false } = {}) {
  const active = isActive(alert);
  const t = fmtTime(alert.issued_at, alert.time_precision);
  const msg = h('div', { class: 'msg' }, verbatimBlock(alert.message.verbatim));
  const row = h('div', { class: 'arow' + (open ? ' open' : ''), role: 'row' },
    h('div', { class: 'icon' }, active ? h('span', { class: 'dot-live', title: 'Active' }) : h('span', { class: 'dot-check', title: 'Ended' })),
    h('div', { class: 'tier' }, tierBadge(alert.tier, ctx.config), h('a', { class: 'id', href: alertHref(alert.id), text: alert.id, on: { click: (e) => e.stopPropagation() } })),
    msg,
    h('div', { class: 'when' }, fmtDate(alert.issued_at), t ? h('small', { text: t + ' MYT' }) : null),
    h('div', { class: 'area' }, areaChips(alert, ctx.config)),
    menu(alert),
  );
  let built = false;
  const buildActions = () => {
    if (built) return; built = true;
    const actions = h('div', { class: 'row-actions' },
      h('button', { type: 'button', class: 'btn btn-sm', text: 'Copy', on: { click: (e) => { e.stopPropagation(); copyText(alert.message.verbatim, e.target); } } }),
      h('a', { class: 'btn btn-sm', href: alertHref(alert.id), text: 'Details', on: { click: (e) => e.stopPropagation() } }),
      metooWidget(alert, ctx.config));
    msg.append(actions);
  };
  if (open) buildActions();
  row.addEventListener('click', (e) => {
    if (getSelection()?.toString()) return; // let people select text
    if (e.target.closest('button, a, .metoo')) return;
    row.classList.toggle('open');
    buildActions();
  });
  return row;
}

function listHead() {
  return h('div', { class: 'alist-head', role: 'row' },
    h('div', {}), h('div', { text: 'Alert' }), h('div', { text: 'Message' }), h('div', { text: 'Date and time' }), h('div', { text: 'Area' }), h('div', {}));
}

// ---------- Live ----------
function renderLive(root) {
  setTitle('Live');
  const status = h('div', { class: 'status-line' });
  const mapEl = h('div', { class: 'map', role: 'region', 'aria-label': 'Map of Malaysia' });
  const legend = h('div', { class: 'map-legend' });
  const list = h('div', { class: 'alist' });
  root.append(h('div', { class: 'wrap' }, status, mapEl, legend, list));
  const map = createMap(mapEl, ctx);

  function paint() {
    const active = ctx.alerts.filter((a) => isActive(a));
    status.replaceChildren();
    if (!active.length) {
      const last = ctx.alerts.find((a) => a.area.scope === 'nationwide');
      status.append(h('span', { class: 'dot-ok', 'aria-hidden': 'true' }), h('strong', { text: 'No active alert' }));
      if (last) status.append(h('a', { class: 'muted status-sub', href: alertHref(last.id), text: `Last nationwide alert: ${fmtDateTime(last.issued_at, last.time_precision)}` }));
      legend.textContent = 'Click on a state for more info.';
    } else {
      const since = active.map((a) => a.issued_at).sort()[0];
      const sa = active.find((a) => a.issued_at === since);
      status.append(h('span', { class: 'dot-live', 'aria-hidden': 'true' }),
        h('strong', { text: active.length === 1 ? '1 active alert' : `${active.length} active alerts` }),
        h('span', { class: 'muted', text: 'since ' + (fmtTime(since, sa.time_precision) || fmtDate(since)) }));
      legend.textContent = 'Red: states with an active alert. Striped: area not confirmed. Grey dots: “I got this too” reports (self-reported, not verified).';
    }
    map.update({ alerts: active, metoo: null });
    list.replaceChildren();
    if (active.length) {
      list.append(listHead(), ...active.map((a) => alertRow(a, { open: true })));
      // Me too crowd dots for the newest active alert
      getCounts(ctx.config, active[0].id).then((c) => c && map.update({ metoo: c }));
    }
  }
  paint();
  const timer = setInterval(async () => {
    try { await loadData(); paint(); } catch { /* keep last data */ }
  }, (ctx.config.live_refetch_seconds || 60) * 1000);
  return () => { clearInterval(timer); map.destroy(); };
}

// ---------- History ----------
function renderHistory(root) {
  setTitle('History');
  const q = ctx.query;
  const text = q.get('q') || '', st = q.get('state') || '', tier = q.get('tier') || '';
  const page = Math.max(1, parseInt(q.get('page') || '1', 10) || 1);
  const setQ = (changes) => {
    const p = new URLSearchParams(ctx.query);
    for (const [k, v] of Object.entries(changes)) v ? p.set(k, v) : p.delete(k);
    if (!('page' in changes)) p.delete('page');
    const s = p.toString();
    ctx.navigate('#/history' + (s ? '?' + s : ''));
  };

  const search = h('input', { type: 'search', placeholder: 'Search message text', 'aria-label': 'Search message text', value: text });
  let deb;
  search.addEventListener('input', () => { clearTimeout(deb); deb = setTimeout(() => setQ({ q: search.value.trim() }), 300); });
  const stateSel = h('select', { 'aria-label': 'State' }, h('option', { value: '', text: 'All states' }),
    Object.entries(ctx.config.states).map(([c, n]) => h('option', { value: c, text: n, selected: c === st })));
  stateSel.addEventListener('change', () => setQ({ state: stateSel.value }));
  const tierSel = h('select', { 'aria-label': 'Tier' }, h('option', { value: '', text: 'All tiers' }),
    Object.keys(ctx.config.tiers).map((t) => h('option', { value: t, text: t, selected: t === tier })));
  tierSel.addEventListener('change', () => setQ({ tier: tierSel.value }));

  const needle = text.toLowerCase();
  const rows = ctx.alerts.filter((a) => {
    if (tier && a.tier !== tier) return false;
    if (st && !(a.area.scope === 'nationwide' || a.area.states.includes(st))) return false;
    if (needle) {
      const hay = [a.message.verbatim, ...(a.message.parts || []).map((p) => p.verbatim)].join('\n').toLowerCase();
      if (!hay.includes(needle)) return false;
    }
    return true;
  });
  const size = ctx.config.history_page_size || 20;
  const pages = Math.max(1, Math.ceil(rows.length / size));
  const pg = Math.min(page, pages);
  const slice = rows.slice((pg - 1) * size, pg * size);

  const list = h('div', { class: 'alist', role: 'table', 'aria-label': 'Alerts' });
  if (!slice.length) {
    list.append(h('div', { class: 'empty' }, 'No alerts match these filters. ',
      h('a', { href: '#/history', text: 'Clear filters' })));
  } else list.append(listHead(), ...slice.map((a) => alertRow(a)));

  const link = (label, p, on) => on
    ? h('a', { href: '#/history?' + (() => { const x = new URLSearchParams(q); x.set('page', p); return x; })(), text: label })
    : h('span', { class: 'off', text: label });
  const pager = h('div', { class: 'pager' }, link('‹ Newer', pg - 1, pg > 1), ' · ', `Page ${pg} of ${pages}`, ' · ', link('Older ›', pg + 1, pg < pages));

  root.append(h('div', { class: 'wrap' },
    h('div', { class: 'filters' },
      h('a', { class: 'btn', href: '#/submit', text: 'Report a new alert', style: 'margin-right:auto' }),
      search, stateSel, tierSel),
    list, pager));
  if (text) { search.focus(); search.setSelectionRange(text.length, text.length); }
}

// ---------- Detail ----------
function renderDetail(root, id) {
  const a = byId(id);
  if (!a) {
    setTitle('Not found');
    root.append(h('div', { class: 'wrap' }, h('h1', { text: 'Alert not found' }), h('p', {}, h('a', { href: '#/history', text: 'Back to History' }))));
    return;
  }
  setTitle(`${a.tier}, ${fmtDate(a.issued_at)}`);
  const active = isActive(a);

  // Message with EN / BM tabs
  const parts = a.message.parts?.length ? a.message.parts : null;
  const msgBox = h('div', { class: 'verbatim-box' });
  const LANG = { en: 'EN', ms: 'BM', zh: 'ZH', ta: 'TA' };
  let tabs = null;
  const show = (i) => {
    const p = parts ? parts[i] : { verbatim: a.message.verbatim };
    msgBox.replaceChildren(verbatimBlock(p.verbatim),
      parts && p.cbs_message_id ? h('div', { class: 'small muted', style: 'margin-top:8px', text: `Channel ${p.cbs_message_id}${p.received_at ? ' · received ' + fmtTime(p.received_at, 'second') : ''}` }) : null,
      h('div', { class: 'actions' }, h('button', { type: 'button', class: 'btn btn-sm', text: 'Copy', on: { click: (e) => copyText(p.verbatim, e.target) } })));
    tabs?.querySelectorAll('button').forEach((b, j) => b.setAttribute('aria-selected', String(i === j)));
  };
  if (parts && parts.length > 1) {
    tabs = h('div', { class: 'tabs', role: 'tablist' }, parts.map((p, i) =>
      h('button', { type: 'button', role: 'tab', text: LANG[p.language] || p.language.toUpperCase(), on: { click: () => show(i) } })));
  }
  show(0);

  const ch = a.channel || {};
  const kv = [
    ['Tier', tierBadge(a.tier, ctx.config)],
    ['Received', fmtDateTime(a.issued_at, a.time_precision) + ' MYT'],
    ['Status', active ? 'Active' + (a.expires_at ? ', until ' + fmtDateTime(a.expires_at, 'minute') : '') : 'Ended' + (a.ended_at ? ' ' + fmtDateTime(a.ended_at, 'minute') : '')],
    ['Area', h('span', {}, areaChips(a, ctx.config), ' ', a.area.description,
      a.area.confidence ? h('span', { class: 'muted small', text: ` (${a.area.confidence})` }) : null)],
    a.area.districts?.length ? ['Districts', a.area.districts.join(', ')] : null,
    a.reason ? ['Reason', a.reason] : null,
    a.issuer ? ['Issuer', a.issuer] : null,
    ch.cbs_message_id != null ? ['Channel', String(ch.cbs_message_id)] : null,
    ch.serial_number != null ? ['Serial number', `${ch.serial_number}${ch.geographical_scope ? ' · scope ' + ch.geographical_scope : ''}`] : null,
    ch.message_code != null ? ['Message code', `${ch.message_code}${ch.update_number != null ? ' · update ' + ch.update_number : ''}`] : null,
    ch.ios_setting ? ['iOS setting', ch.ios_setting] : null,
    ['Text checked', a.message.verified ? 'Yes, character by character' : 'Not yet verified on a device'],
  ].filter(Boolean);
  const dl = h('dl', { class: 'kv' }, kv.flatMap(([k, v]) => [h('dt', { text: k }), h('dd', {}, v)]));

  const mapEl = h('div', { class: 'map' });
  const reports = a.reports?.length ? h('table', { class: 'reports' },
    h('thead', {}, h('tr', {}, ['Received', 'Device', 'Carrier', 'Header shown', 'Evidence'].map((t) => h('th', { text: t })))),
    h('tbody', {}, a.reports.map((r) => h('tr', {},
      h('td', { text: fmtTime(r.received_at, 'minute') }),
      h('td', { text: r.device || '—' }),
      h('td', { text: r.carrier || '—' }),
      h('td', { text: r.header_as_displayed || '—' }),
      h('td', {}, r.evidence ? h('a', { href: '/' + r.evidence, target: '_blank', rel: 'noopener', text: r.evidence.endsWith('.txt') ? 'Log' : 'Screenshot' }) : '—'))))) : h('p', { class: 'muted', text: 'No reports yet.' });

  const rel = relatedOf(a);
  const pageUrl = location.origin + '/' + alertHref(a.id);

  root.append(h('div', { class: 'wrap' },
    h('p', { class: 'small' }, h('a', { href: '#/history', text: '‹ History' })),
    h('div', { class: 'detail-head' },
      active ? h('span', { class: 'dot-live' }) : h('span', { class: 'ended-label', text: 'ENDED' }),
      h('h1', { text: a.tier }), h('span', { class: 'muted', text: a.id })),
    h('h2', { text: 'Message' }), tabs, msgBox,
    h('div', { class: 'actions' },
      h('button', { type: 'button', class: 'btn', text: 'Preview', on: { click: () => openPreview(a) } }),
      h('a', { class: 'btn', href: '#/submit?alert=' + encodeURIComponent(a.id), text: 'Submit evidence' }),
      h('button', { type: 'button', class: 'btn', text: 'Copy link', on: { click: (e) => copyText(pageUrl, e.target) } })),
    metooWidget(a, ctx.config, { onCounts: (c) => map.update({ metoo: c }) }),
    dl,
    h('h2', { text: 'Where it was received' }), mapEl,
    h('div', { class: 'map-legend', text: 'Red: area of this alert. Grey dots: “I got this too” reports (self-reported, not verified).' }),
    h('h2', { text: 'Reports' }), reports,
    rel.length ? [h('h2', { text: 'Related alerts' }), h('ul', {}, rel.map(({ alert: o, label }) =>
      h('li', {}, label + ': ', h('a', { href: alertHref(o.id), text: `${o.tier}, ${fmtDateTime(o.issued_at, o.time_precision)}` }))))] : null,
    a.sources?.length ? [h('h2', { text: 'Sources' }), h('ul', {}, a.sources.map((s) =>
      h('li', {}, s.url ? h('a', { href: s.url, rel: 'noopener', target: '_blank', text: s.title || s.url }) : (s.title || s.type))))] : null,
    a.notes ? [h('h2', { text: 'Notes' }), h('p', { class: 'muted', text: a.notes })] : null,
  ));
  // Detail map always shows this alert's area (ended or not), so readers see where it reached.
  const map = createMap(mapEl, ctx, { interactive: false });
  map.update({ alerts: [a] });
  return () => map.destroy();
}

// ---------- router ----------
const PAGES = {
  help: () => import('./js/pages/help.js'),
  submit: () => import('./js/pages/submit.js'),
  about: () => import('./js/pages/about.js'),
};

async function route() {
  const seq = ++renderSeq;
  const raw = location.hash.replace(/^#\/?/, '');
  const [path, qs = ''] = raw.split('?');
  const segs = path.split('/').filter(Boolean).map(decodeURIComponent);
  const name = segs[0] || 'live';
  ctx.query = new URLSearchParams(qs);

  if (cleanup) { try { cleanup(); } catch { /* ignore */ } cleanup = null; }
  document.querySelectorAll('.nav a').forEach((a) => {
    const cur = a.dataset.route === name || (name === 'alert' && a.dataset.route === 'history');
    cur ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
  });
  document.getElementById('nav').classList.remove('open');

  const root = h('div', { class: 'page page-' + name });
  try {
    let c;
    if (name === 'live') c = renderLive(root);
    else if (name === 'history') c = renderHistory(root);
    else if (name === 'alert') c = renderDetail(root, segs[1] || '');
    else if (PAGES[name]) {
      const mod = await PAGES[name]();
      if (seq !== renderSeq) return;
      c = mod.render(root, ctx, segs.slice(1));
    } else { ctx.navigate('#/live'); return; }
    if (seq !== renderSeq) { if (typeof c === 'function') c(); return; }
    main.replaceChildren(root);
    cleanup = typeof c === 'function' ? c : null;
  } catch (err) {
    console.error(err);
    main.replaceChildren(h('div', { class: 'wrap' }, h('p', { text: 'Something went wrong showing this page.' })));
  }
  if (name !== 'history') window.scrollTo(0, 0);
}

async function start() {
  const btn = document.querySelector('.menu-btn');
  btn.addEventListener('click', () => {
    const open = document.getElementById('nav').classList.toggle('open');
    btn.setAttribute('aria-expanded', String(open));
  });
  try {
    ctx.config = await (await fetch('/site.config.json', { cache: 'no-cache' })).json();
    await loadData();
  } catch (err) {
    console.error(err);
    main.replaceChildren(h('div', { class: 'wrap' }, h('p', {}, 'Could not load the alert data. ', h('a', { href: '/data/alerts.json', text: 'Open the raw JSON' }))));
    return;
  }
  window.addEventListener('hashchange', route);
  route();
}

// exposed for debugging only
export { ctx, stateName };
start();
