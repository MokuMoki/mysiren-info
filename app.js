// MySiren Info: data loading, hash routing, Live / History / Detail pages.
import {
  h, pageHead, fmtDate, fmtDateShort, fmtTime, fmtDateTime, tierBadge, verbatimBlock, areaChips,
  isActive, alertHref, copyText, setTitle, stateName, stateEntries,
} from './js/util.js';
import { t, tn, has, localized, loadNamespaces, setLocale, pickLocale, saveLocale, translateDom, locale, LOCALES, messageLanguage } from './js/i18n.js';
import { createMap } from './js/map.js';
import { metooButton, metooCount } from './js/metoo.js';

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
  showUpdated();
}

function showUpdated() {
  const u = ctx.data?.updated_at;
  if (u) document.getElementById('updated').textContent = t('footer.updated', { date: fmtDate(u), time: fmtTime(u, 'minute') });
  const v = ctx.config?.version, el = document.getElementById('version');
  if (v && el) {
    el.textContent = t('footer.version', { version: v });
    el.href = `https://github.com/MokuMoki/mysiren-info/releases/tag/v${v}`;
    el.hidden = false;
  }
  showCommits();
}

// version.json is written at deploy time (see docs/DEPLOY.md): { "commit": sha, "data_commit": sha }.
// Missing locally or before the deploy pipeline exists, in which case only the UI version shows.
let commits;
async function showCommits() {
  commits ??= fetch('/version.json', { cache: 'no-store' }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
  const v = await commits;
  const repo = 'https://github.com/MokuMoki/mysiren-info/commit/';
  for (const [id, key, sha] of [['commit-site', 'footer.commit_site', v?.commit], ['commit-data', 'footer.commit_data', v?.data_commit]]) {
    const el = document.getElementById(id);
    if (!el || !/^[0-9a-f]{7,40}$/.test(sha || '')) continue;
    el.textContent = t(key, { commit: sha.slice(0, 7) });
    el.href = repo + sha;
    el.hidden = false;
  }
}

const byId = (id) => ctx.alerts.find((a) => a.id === id);

/** Related alerts both ways: [{alert, label}]. Labels: rel.out.<relation> and rel.in.<relation>. */
const relLabel = (dir, relation) => (has(`rel.${dir}.${relation}`) ? t(`rel.${dir}.${relation}`) : relation);
function relatedOf(a) {
  const out = [];
  for (const r of a.related || []) { const o = byId(r.id); if (o) out.push({ alert: o, label: relLabel('out', r.relation) }); }
  for (const o of ctx.alerts) for (const r of o.related || []) if (r.id === a.id) out.push({ alert: o, label: relLabel('in', r.relation) });
  return out;
}

async function openPreview(alert) {
  await loadNamespaces(['preview']);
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
    item(t('menu.open'), () => ctx.navigate(alertHref(alert.id))),
    item(t('menu.copy_message'), () => copyText(alert.message.verbatim, null, 'toast.copied.message')),
    item(t('menu.copy_link'), () => copyText(location.origin + '/' + alertHref(alert.id), null, 'toast.copied.link')),
    item(t('menu.json'), () => showJson(alert)),
    item(t('menu.preview'), () => openPreview(alert)),
  );
  const trig = h('button', { type: 'button', class: 'menu-trigger', 'aria-label': t('menu.more'), 'aria-haspopup': 'menu', text: '•••' });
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
      h('button', { type: 'button', class: 'btn btn-sm', text: t('common.copy'), on: { click: (e) => copyText(pre.textContent, e.target) } }),
      h('button', { type: 'button', class: 'btn btn-sm', text: t('common.close'), on: { click: () => dlg.close() } })),
    pre);
  dlg.addEventListener('close', () => dlg.remove());
  document.body.append(dlg);
  dlg.showModal();
}

// Live: the message cut to 3 lines, the last ending in "… View full message". Display only; the text itself is never changed.
function clampedMessage(alert) {
  const full = alert.message.verbatim;
  const text = document.createTextNode(full);
  const more = h('span', { hidden: true }, '… ', h('a', { href: alertHref(alert.id), text: t('row.view_full') }));
  const pre = h('pre', { class: 'verbatim verbatim--clamp' }, text, more);
  const fit = () => {
    if (!pre.isConnected) return;
    const max = parseFloat(getComputedStyle(pre).lineHeight) * 3.5; // under 4 lines
    text.data = full; more.hidden = true;
    if (pre.offsetHeight <= max) return;
    more.hidden = false;
    let lo = 0, hi = full.length; // longest prefix that still fits with the link
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      text.data = full.slice(0, mid);
      if (pre.offsetHeight <= max) lo = mid; else hi = mid - 1;
    }
    text.data = full.slice(0, lo).replace(/\s+$/, '');
  };
  requestAnimationFrame(fit);
  new ResizeObserver(() => fit()).observe(document.body);
  return pre;
}

// History rows: tier pill | alert id | date | area | menu. Clicking a row opens the alert.
// Live passes withMessage so active alerts also show their full verbatim text under the row.
function alertRow(alert, { withMessage = false } = {}) {
  const active = isActive(alert);
  const time = fmtTime(alert.issued_at, alert.time_precision);
  const row = h('div', { class: 'arow', role: 'row' },
    h('div', { class: 'icon' }, active ? h('span', { class: 'dot-live', title: t('row.active') }) : h('span', { class: 'dot-check', title: t('row.ended') })),
    h('div', { class: 'aid' }, h('a', { href: alertHref(alert.id), text: alert.id }),
      // First two lines of the verbatim text; CSS cuts it off with an ellipsis. The text itself is never changed.
      withMessage ? null : h('pre', { class: 'verbatim apreview', text: alert.message.verbatim })),
    h('div', { class: 'tier' }, tierBadge(alert.tier, ctx.config)),
    h('div', { class: 'when' }, fmtDate(alert.issued_at), time ? h('small', { text: t('time.myt', { time }) }) : null),
    h('div', { class: 'area' }, areaChips(alert, ctx.config)),
    menu(alert),
  );
  if (withMessage) {
    row.append(h('div', { class: 'msg' }, clampedMessage(alert),
      h('div', { class: 'row-actions' }, metooCount(alert, ctx.config))));
  }
  row.addEventListener('click', (e) => {
    if (getSelection()?.toString()) return; // let people select text
    if (e.target.closest('button, a, .metoo, .msg')) return;
    ctx.navigate(alertHref(alert.id));
  });
  return row;
}

function listHead() {
  return h('div', { class: 'alist-head', role: 'row' },
    h('div', {}), h('div', { text: t('list.alert') }), h('div', { text: t('list.tier') }), h('div', { text: t('list.when') }), h('div', { text: t('list.area') }), h('div', {}));
}

// ---------- Live ----------
function renderLive(root) {
  setTitle(t('live.tab'));
  const status = h('div', { class: 'status-line' });
  const mapEl = h('div', { class: 'map', role: 'region', 'aria-label': t('map.aria') });
  const legend = h('div', { class: 'map-legend' });
  const note = h('p', { class: 'live-note muted' });
  const faqLink = (s) => h('a', { href: '#/faq?q=how_fast', text: s });
  const list = h('div', { class: 'alist' });
  root.append(h('div', { class: 'wrap' }, pageHead(t('live.title'), t('live.sub')), status, note, mapEl, legend, list));
  const map = createMap(mapEl, ctx);

  function paint() {
    const active = ctx.alerts.filter((a) => isActive(a));
    status.replaceChildren();
    if (!active.length) {
      const last = ctx.alerts.find((a) => a.area.scope === 'nationwide');
      status.append(h('span', { class: 'dot-ok', 'aria-hidden': 'true' }), h('strong', { text: t('live.none') }));
      if (last) status.append(h('a', { class: 'muted status-sub', href: alertHref(last.id), text: t('live.last', { when: fmtDateTime(last.issued_at, last.time_precision) }) }));
      legend.textContent = t('live.legend.none');
      note.replaceChildren(...[].concat(tn('live.note', { faq: faqLink })));
    } else {
      const since = active.map((a) => a.issued_at).sort()[0];
      const sa = active.find((a) => a.issued_at === since);
      status.append(h('span', { class: 'dot-live', 'aria-hidden': 'true' }),
        h('strong', { text: t('live.count', { count: active.length }) }),
        h('span', { class: 'muted', text: t('live.since', { time: fmtTime(since, sa.time_precision) || fmtDate(since) }) }));
      legend.textContent = t('live.legend.active');
      const ends = active.map((a) => a.expires_at).filter(Boolean).sort()[0];
      note.replaceChildren(...[].concat(ends
        ? tn('live.note_active', { time: fmtTime(ends, 'minute'), faq: faqLink })
        : tn('live.note', { faq: faqLink })));
    }
    map.update({ alerts: active, metoo: null });
    list.replaceChildren();
    if (active.length) {
      list.append(listHead(), ...active.map((a) => alertRow(a, { withMessage: true })));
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
  setTitle(t('history.tab'));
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

  const search = h('input', { type: 'search', placeholder: t('history.search'), 'aria-label': t('history.search'), value: text });
  let deb;
  search.addEventListener('input', () => { clearTimeout(deb); deb = setTimeout(() => setQ({ q: search.value.trim() }), 300); });
  const stateSel = h('select', { 'aria-label': t('history.state') }, h('option', { value: '', text: t('history.all_states') }),
    stateEntries(ctx.config).map(([c, n]) => h('option', { value: c, text: n, selected: c === st })));
  stateSel.addEventListener('change', () => setQ({ state: stateSel.value }));
  // Tier names are the official English names in every language (CLAUDE.md rule 4).
  const tierSel = h('select', { 'aria-label': t('history.tier') }, h('option', { value: '', text: t('history.all_tiers') }),
    Object.keys(ctx.config.tiers).map((name) => h('option', { value: name, text: name, selected: name === tier })));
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

  const list = h('div', { class: 'alist', role: 'table', 'aria-label': t('history.table') });
  if (!slice.length) {
    list.append(h('div', { class: 'empty' }, tn('history.empty', { clear: (s) => h('a', { href: '#/history', text: s }) })));
  } else list.append(listHead(), ...slice.map((a) => alertRow(a)));

  const link = (label, p, on) => on
    ? h('a', { href: '#/history?' + (() => { const x = new URLSearchParams(q); x.set('page', p); return x; })(), text: label })
    : h('span', { class: 'off', text: label });
  const pager = h('div', { class: 'pager' }, link(t('history.newer'), pg - 1, pg > 1), ' · ', t('history.page', { page: pg, pages }), ' · ', link(t('history.older'), pg + 1, pg < pages));

  root.append(h('div', { class: 'wrap' },
    pageHead(t('history.title'), t('history.sub')),
    h('div', { class: 'filters' },
      search, stateSel, tierSel),
    list, pager));
  if (text) { search.focus(); search.setSelectionRange(text.length, text.length); }
}

// ---------- Detail ----------
// Chain-link icon for Copy link (static markup).
function linkIcon() {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24'); svg.setAttribute('width', '16'); svg.setAttribute('height', '16'); svg.setAttribute('aria-hidden', 'true');
  for (const d of ['M10 14a5 5 0 0 0 7.1 0l3-3a5 5 0 0 0-7.1-7.1l-1.7 1.7', 'M14 10a5 5 0 0 0-7.1 0l-3 3a5 5 0 0 0 7.1 7.1l1.7-1.7']) {
    const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    p.setAttribute('d', d); p.setAttribute('fill', 'none'); p.setAttribute('stroke', 'currentColor'); p.setAttribute('stroke-width', '2'); p.setAttribute('stroke-linecap', 'round');
    svg.append(p);
  }
  return svg;
}

// Notes: one point per line; bare https:// links become clickable (text stays text).
function linkify(text) {
  return text.split(/(https:\/\/[^\s);,）；，。]+)/).map((part, i) => (i % 2
    ? h('a', { href: part, target: '_blank', rel: 'noopener', text: part.replace(/^https:\/\/(www\.)?/, '').split('/')[0] })
    : part));
}

function renderDetail(root, id) {
  const a = byId(id);
  if (!a) {
    setTitle(t('detail.not_found.tab'));
    root.append(h('div', { class: 'wrap' }, h('h1', { text: t('detail.not_found') }), h('p', {}, h('a', { href: '#/history', text: t('detail.back_to_history') }))));
    return;
  }
  setTitle(t('detail.tab', { tier: a.tier, date: fmtDate(a.issued_at) }));
  const active = isActive(a);

  // Message with EN / BM tabs. Each tab shows that part's own text; the text is never translated.
  // The tab opened first is in the visitor's language where the alert has it (Malay → BM), else English, else
  // the only part. Chinese visitors get English (LOCALES[…].message in js/i18n.js).
  const parts = a.message.parts?.length ? a.message.parts : null;
  const firstPart = () => {
    const at = (lang) => parts.findIndex((p) => p.language === lang);
    for (const lang of [messageLanguage(), 'en']) if (at(lang) >= 0) return at(lang);
    return 0;
  };
  const msgBox = h('div', { class: 'verbatim-box' });
  const langLabel = (code) => (has('lang.short.' + code) ? t('lang.short.' + code) : code.toUpperCase());
  let tabs = null;
  let shown = null;
  const show = (i) => {
    shown = parts ? parts[i] : { verbatim: a.message.verbatim };
    msgBox.replaceChildren(verbatimBlock(shown.verbatim)); // only the message inside the quote block
    tabs?.querySelectorAll('button').forEach((b, j) => b.setAttribute('aria-selected', String(i === j)));
  };
  if (parts && parts.length > 1) {
    tabs = h('div', { class: 'tabs', role: 'tablist' }, parts.map((p, i) =>
      h('button', { type: 'button', role: 'tab', text: langLabel(p.language), on: { click: () => show(i) } })));
  }
  show(parts ? firstPart() : 0);

  const ch = a.channel || {};
  const NA = t('common.na'); // every field is always shown, so entries look the same
  const submitHref = (view) => '#/submit/' + view + '?alert=' + encodeURIComponent(a.id);
  const keyed = (prefix, v) => (v && has(prefix + v) ? t(prefix + v) : NA);
  const reps = a.reports || [];
  const logs = reps.filter((r) => r.evidence?.endsWith('.txt')).length;
  const shots = reps.filter((r) => r.evidence && !r.evidence.endsWith('.txt')).length;
  // Verification status, from the strongest evidence held (an alert always has at least one screenshot or log).
  const status = t(logs ? 'verify.dump'
    : a.message.verified ? 'verify.device'
    : shots >= 2 ? 'verify.multiple'
    : 'verify.single');
  const kinds = [shots && t('count.screenshots', { count: shots }), logs && t('count.logs', { count: logs })].filter(Boolean);
  const evidence = reps.length
    ? (kinds.length ? t('detail.evidence', { reports: t('count.reports', { count: reps.length }), kinds: kinds.join(t('common.list_sep')) }) : t('count.reports', { count: reps.length }))
    : NA;
  const statusText = active
    ? (a.expires_at ? t('detail.status.active_until', { when: fmtDateTime(a.expires_at, 'minute') }) : t('detail.status.active'))
    : (a.ended_at ? t('detail.status.ended_at', { when: fmtDateTime(a.ended_at, 'minute') }) : t('detail.status.ended'));
  // Details in four groups; every field is always shown so entries line up.
  const groups = [
    ['general', [
      ['tier', tierBadge(a.tier, ctx.config)],
      ['status', statusText],
      ['timestamp', t('time.myt', { time: fmtDateTime(a.issued_at, a.time_precision) })],
      ['issuer', localized(a.issuer) || NA],
      ['reason', localized(a.reason) || NA],
    ]],
    ['location', [
      ['area', h('span', {}, areaChips(a, ctx.config))],
      ['districts', a.area.scope === 'nationwide' ? t('area.nationwide') : a.area.districts?.length ? a.area.districts.map(localized).join(t('common.list_sep')) : NA],
    ]],
    ['broadcast', [
      ['channel', ch.cbs_message_id != null ? String(ch.cbs_message_id) : NA],
      ['serial', ch.serial_number != null ? (ch.geographical_scope ? t('detail.serial_scope', { serial: ch.serial_number, scope: ch.geographical_scope }) : String(ch.serial_number)) : NA],
      ['code', ch.message_code != null ? (ch.update_number != null ? t('detail.code_update', { code: ch.message_code, update: ch.update_number }) : String(ch.message_code)) : NA],
      ['ios_setting', localized(ch.ios_setting) || NA],
    ]],
    ['verification', [
      ['verified', logs ? status
        : h('span', {}, status, h('br'), tn('detail.submit_more', {
          shots: (s) => h('a', { href: submitHref('screenshot'), text: s }),
          dump: (s) => h('a', { href: submitHref('raw'), text: s }),
        }))],
      ['time', keyed('precision.', a.time_precision)],
      ['area_confidence', keyed('confidence.', a.area.confidence)],
      ['evidence', evidence],
    ]],
  ];
  const dl = h('div', { class: 'kv-groups' }, groups.map(([group, rows]) => h('section', { class: 'kv-group' },
    h('h3', { text: t('detail.group.' + group) }),
    h('dl', { class: 'kv' }, rows.flatMap(([k, v]) => [h('dt', { text: t('detail.field.' + k) }), h('dd', {}, v)])))));

  const mapEl = h('div', { class: 'map' });
  const reports = a.reports?.length ? h('table', { class: 'reports' },
    h('thead', {}, h('tr', {}, ['received', 'device', 'carrier', 'header', 'evidence'].map((k) => h('th', { text: t('reports.' + k) })))),
    h('tbody', {}, a.reports.map((r) => h('tr', {},
      h('td', { text: fmtTime(r.received_at, 'minute') }),
      h('td', { text: localized(r.device) || '—' }),
      h('td', { text: r.carrier || '—' }),
      h('td', { text: r.header_as_displayed || '—' }),
      h('td', {}, r.evidence ? h('a', { href: '/' + r.evidence, target: '_blank', rel: 'noopener', text: t(r.evidence.endsWith('.txt') ? 'reports.log' : 'reports.screenshot') }) : '—'))))) : h('p', { class: 'muted', text: t('reports.none') });

  // Shown only when the map has "I got this too" dots.
  const dotsNote = h('span', { class: 'small muted', hidden: true, text: t('detail.dots_note') });
  const rel = relatedOf(a);
  const pageUrl = location.origin + '/' + alertHref(a.id);

  root.append(h('div', { class: 'wrap' },
    h('p', { class: 'back-link' }, h('a', { href: '#/history', text: t('detail.back') })),
    h('div', { class: 'detail-head' },
      h('div', { class: 'detail-title' },
        active ? h('span', { class: 'dot-live' }) : h('span', { class: 'ended-label', text: t('detail.ended') }),
        h('h1', { text: a.tier })),
      h('button', { type: 'button', class: 'btn btn-icon', on: { click: () => copyText(pageUrl, null, 'toast.copied.link') } }, linkIcon(), t('detail.copy_link'))),
    h('div', { class: 'detail-id muted', text: a.id }),
    h('h2', { text: t('detail.message') }), tabs, msgBox,
    h('div', { class: 'msg-foot' },
      h('div', { class: 'actions' },
        h('button', { type: 'button', class: 'btn', text: t('detail.copy_message'), on: { click: () => copyText(shown.verbatim, null, 'toast.copied.message') } }),
        h('button', { type: 'button', class: 'btn', text: t('detail.preview'), on: { click: () => openPreview(a) } }))),
    dl,
    h('h2', { text: t('detail.where') }),
    h('div', { class: 'metoo-slot' }, metooButton(a, ctx.config, { onCounts: (c) => { map.update({ metoo: c }); dotsNote.hidden = !c.total; } }), dotsNote),
    mapEl,
    h('h2', { text: t('detail.reports') }), reports,
    h('div', { class: 'actions actions--end' }, h('a', { class: 'btn', href: '#/submit?alert=' + encodeURIComponent(a.id), text: t('detail.submit_evidence') })),
    // Source titles are credits, shown in their own language.
    a.sources?.length ? [h('h2', { text: t('detail.sources') }), h('ul', {}, a.sources.map((s) =>
      h('li', {}, s.url ? h('a', { href: s.url, rel: 'noopener', target: '_blank', text: s.title || s.url }) : (s.title || s.type))))] : null,
    rel.length ? [h('h2', { text: t('detail.related') }), h('ul', {}, rel.map(({ alert: o, label }) =>
      h('li', {}, tn('detail.related_item', {
        label,
        link: h('a', { href: alertHref(o.id), text: t('detail.related_link', { tier: o.tier, when: fmtDateTime(o.issued_at, o.time_precision) }) }),
      }))))] : null,
    localized(a.notes) ? [h('h2', { text: t('detail.notes') }), h('ul', { class: 'notes muted' }, localized(a.notes).split(/\n/).filter(Boolean).map((n) => h('li', {}, linkify(n))))] : null,
  ));
  // Detail map always shows this alert's area (ended or not), so readers see where it reached.
  const map = createMap(mapEl, ctx, { interactive: false });
  map.update({ alerts: [a] });
  return () => map.destroy();
}

// ---------- router ----------
// Lazy pages, and the i18n namespaces each needs (loaded first, so a page can call t() as it renders).
const PAGES = {
  guide: [() => import('./js/pages/guide.js'), ['guide', 'mockup']],
  submit: [() => import('./js/pages/submit.js'), ['submit']],
  faq: [() => import('./js/pages/faq.js'), ['faq']],
  about: [() => import('./js/pages/about.js'), ['about']],
};

async function route(opts) {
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
      const [load, namespaces] = PAGES[name];
      const [mod] = await Promise.all([load(), loadNamespaces(namespaces)]);
      if (seq !== renderSeq) return;
      c = mod.render(root, ctx, segs.slice(1));
    } else { ctx.navigate('#/live'); return; }
    if (seq !== renderSeq) { if (typeof c === 'function') c(); return; }
    main.replaceChildren(root);
    cleanup = typeof c === 'function' ? c : null;
  } catch (err) {
    console.error(err);
    main.replaceChildren(h('div', { class: 'wrap' }, h('p', { text: t('error.page') })));
  }
  if (name !== 'history' && !opts?.keepScroll) window.scrollTo(0, 0);
}

/** Theme menu in the top bar: System / Light / Dark. js/theme-init.js applies and saves the choice. */
function setupThemeMenu() {
  const theme = window.mysirenTheme;
  const btn = document.querySelector('.theme-btn');
  const pop = document.getElementById('theme-menu');
  if (!theme || !btn || !pop) return;
  const items = [...pop.querySelectorAll('[data-mode]')];
  const sync = () => {
    const mode = theme.get();
    items.forEach((b) => b.setAttribute('aria-checked', String(b.dataset.mode === mode)));
    btn.setAttribute('aria-label', t('theme.button', { mode: t('theme.' + mode) }));
  };
  const close = (focus) => {
    if (pop.hidden) return;
    pop.hidden = true;
    btn.setAttribute('aria-expanded', 'false');
    if (focus) btn.focus();
  };
  const open = () => {
    pop.hidden = false;
    btn.setAttribute('aria-expanded', 'true');
    (items.find((b) => b.getAttribute('aria-checked') === 'true') || items[0]).focus();
  };
  btn.addEventListener('click', () => (pop.hidden ? open() : close()));
  pop.addEventListener('click', (e) => {
    const item = e.target.closest('[data-mode]');
    if (!item) return;
    theme.set(item.dataset.mode);
    sync();
    close(true);
  });
  pop.addEventListener('keydown', (e) => {
    const i = items.indexOf(document.activeElement);
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      items[(i + (e.key === 'ArrowDown' ? 1 : items.length - 1)) % items.length].focus();
    } else if (e.key === 'Escape') close(true);
    else if (e.key === 'Tab') close(false);
  });
  document.addEventListener('click', (e) => { if (!e.target.closest('.theme-wrap')) close(false); });
  window.addEventListener('hashchange', () => close(false));
  document.addEventListener('mysiren:locale', sync);
  sync();
}

/**
 * Language switch in the footer: English · Melayu · 华语, each in its own language and script, with a chip that
 * slides to the one in use. A pick is saved (localStorage 'lang', CLAUDE.md rule 7); until then the browser's
 * languages decide (pickLocale in js/i18n.js).
 */
function setupLangSwitch() {
  const group = document.getElementById('lang-switch');
  if (!group) return;
  const thumb = h('span', { class: 'lang-thumb', 'aria-hidden': 'true' });
  const buttons = Object.entries(LOCALES).map(([code, l]) => h('button', {
    type: 'button', role: 'radio', lang: l.lang, text: l.name, dataset: { code },
    on: { click: () => choose(code) },
  }));
  const place = () => {
    const b = buttons.find((x) => x.dataset.code === locale());
    if (!b || !b.offsetWidth) return;
    thumb.style.width = b.offsetWidth + 'px';
    thumb.style.transform = `translateX(${b.offsetLeft}px)`;
  };
  const sync = () => {
    buttons.forEach((b) => {
      const on = b.dataset.code === locale();
      b.setAttribute('aria-checked', String(on));
      b.tabIndex = on ? 0 : -1;
    });
    place();
  };
  async function choose(code, focus) {
    if (code === locale()) return;
    saveLocale(code);
    buttons.forEach((b) => b.setAttribute('aria-checked', String(b.dataset.code === code)));
    const b = buttons.find((x) => x.dataset.code === code);
    thumb.style.width = b.offsetWidth + 'px';
    thumb.style.transform = `translateX(${b.offsetLeft}px)`; // slides now; the page follows once loaded
    if (focus) b.focus();
    await changeLocale(code);
  }
  group.addEventListener('keydown', (e) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const i = buttons.findIndex((b) => b.dataset.code === locale());
    choose(buttons[(i + step + buttons.length) % buttons.length].dataset.code, true);
  });
  group.replaceChildren(thumb, ...buttons);
  group.hidden = false;
  sync();
  // Width changes when fonts load or the window resizes; the chip moves without animating then.
  new ResizeObserver(() => { group.classList.remove('ready'); place(); requestAnimationFrame(() => group.classList.add('ready')); }).observe(group);
  document.addEventListener('mysiren:locale', sync);
}

/** Switch the whole page to another language: catalogues, the static shell, the footer and the current page. */
async function changeLocale(code) {
  try {
    await setLocale(code);
  } catch (err) {
    console.error(err);
    return;
  }
  translateDom(document);
  showUpdated();
  document.dispatchEvent(new Event('mysiren:locale'));
  if (ctx.config) route({ keepScroll: true });
}

async function start() {
  // Strings first: the shell (index.html) carries English as a no-JS fallback and is re-labelled from the catalogue.
  try {
    await setLocale(pickLocale());
    translateDom(document);
  } catch (err) {
    console.error(err);
  }
  const btn = document.querySelector('.menu-btn');
  btn.addEventListener('click', () => {
    const open = document.getElementById('nav').classList.toggle('open');
    btn.setAttribute('aria-expanded', String(open));
  });
  setupThemeMenu();
  setupLangSwitch();
  try {
    ctx.config = await (await fetch('/site.config.json', { cache: 'no-cache' })).json();
    await loadData();
  } catch (err) {
    console.error(err);
    main.replaceChildren(h('div', { class: 'wrap' }, h('p', {}, tn('error.data', { json: (s) => h('a', { href: '/data/alerts.json', text: s }) }))));
    return;
  }
  window.addEventListener('hashchange', route);
  route();
}

// exposed for debugging only
export { ctx, stateName };
start();
