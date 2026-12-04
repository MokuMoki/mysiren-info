// Malaysia map: two SVG panels (Peninsular, Borneo), the same design as airquality.mokumoki.dev.
// Shapes come from assets/malaysia-states.json (geoBoundaries / OpenStreetMap, ODbL), pre-projected.
// No map library and no tiles.
import { h, tierBadge, alertHref, alertStates, timeAgo, stateName } from './util.js';
import { t, tn, localized } from './i18n.js';

const SVG = 'http://www.w3.org/2000/svg';
const s = (tag, attrs = {}) => {
  const el = document.createElementNS(SVG, tag);
  for (const [k, v] of Object.entries(attrs)) if (v != null) el.setAttribute(k, v);
  return el;
};

let assetPromise;
const loadAsset = () => (assetPromise ||= fetch('/assets/malaysia-states.json').then((r) => r.json()));

function project(lon, lat, p) {
  const kx = Math.cos((p.lat0 * Math.PI) / 180) * p.units_per_degree;
  return [(lon - p.lon_origin) * kx, (p.lat_origin - lat) * p.units_per_degree];
}

function geometryPath(geom, p) {
  const polys = geom.type === 'Polygon' ? [geom.coordinates] : geom.type === 'MultiPolygon' ? geom.coordinates : [];
  return polys.map((rings) => rings.map((ring) => 'M' + ring.map(([x, y]) => project(x, y, p).map((n) => n.toFixed(1)).join(' ')).join('L') + 'Z').join('')).join('');
}

const PANELS = ['peninsular', 'borneo']; // labels: map.panel.<panel>
let uid = 0;

/**
 * createMap(el, ctx) → { update({alerts, metoo}), destroy() }
 * alerts: alerts to paint (red fill). metoo: {byState} counts or null.
 */
export function createMap(el, ctx, { interactive = true } = {}) {
  const id = 'm' + ++uid;
  el.classList.add('map');
  const panelsEl = h('div', { class: 'map-panels' });
  const info = h('div', { class: 'map-info', hidden: true });
  const attrib = h('div', { class: 'map-attrib' }, tn('map.attrib', {
    osm: (s) => h('a', { href: 'https://www.openstreetmap.org/copyright', target: '_blank', rel: 'noopener', text: s }),
    link: (s) => h('a', { href: 'https://www.geoboundaries.org', target: '_blank', rel: 'noopener', text: s }),
  }));
  el.append(panelsEl, info, attrib);
  if (!interactive) el.dataset.static = 'true';
  info.addEventListener('click', (e) => e.stopPropagation());
  let asset = null, state = { alerts: [], metoo: null }, dead = false, selected = null;
  const regionEls = {}; // iso → {g, path, panel}
  const layers = {}; // panel → overlay <g>

  const row = (a) => h('div', { class: 'map-info__row' },
    h('div', { class: 'map-info__meta' }, tierBadge(a.tier, ctx.config),
      h('span', { class: 'small muted', text: timeAgo(a.issued_at) })),
    h('div', { class: 'map-info__id' }, h('a', { href: alertHref(a.id), text: a.id })));

  function showInfo(iso) {
    selected = iso;
    const name = stateName(iso, ctx.config);
    const hits = state.alerts.filter((a) => alertStates(a, ctx.config).includes(iso));
    const last = hits.length ? null : ctx.alerts.find((a) => alertStates(a, ctx.config).includes(iso));
    const n = state.metoo?.byState?.[iso];
    info.replaceChildren(
      h('div', { class: 'map-info__head' }, h('strong', { text: name }),
        h('button', { type: 'button', class: 'map-info__close', 'aria-label': t('common.close'), text: '×', on: { click: (e) => { e.stopPropagation(); hideInfo(); } } })),
      ...hits.map(row),
      ...(last ? [h('div', { class: 'small muted', text: t('map.no_active') }), h('div', { class: 'small muted', text: t('map.last') }), row(last)] : []),
      ...(!hits.length && !last ? [h('div', { class: 'small muted', text: t('map.none') })] : []),
      ...(n ? [h('div', { class: 'small muted', text: t('map.metoo_state', { count: n }) })] : []),
    );
    info.hidden = false;
    for (const [k, r] of Object.entries(regionEls)) r.g.dataset.active = String(k === iso);
    place(regionEls[iso].g);
  }

  // Put the pop-up over the state: centred on it, kept inside the map box.
  function place(g) {
    const box = el.getBoundingClientRect(), r = g.getBoundingClientRect();
    const w = info.offsetWidth, ht = info.offsetHeight;
    let x = r.left + r.width / 2 - box.left - w / 2;
    let y = r.top + r.height / 2 - box.top - ht / 2;
    x = Math.max(0, Math.min(x, box.width - w));
    y = Math.max(0, Math.min(y, box.height - ht));
    info.style.left = x + 'px';
    info.style.top = y + 'px';
  }
  function hideInfo() {
    selected = null; info.hidden = true;
    for (const r of Object.values(regionEls)) r.g.dataset.active = 'false';
  }

  function build() {
    const p = asset.projection;
    for (const panel of PANELS) {
      const label = t('map.panel.' + panel);
      const [vx, vy, vw, vh] = asset.panels[panel].viewBox;
      const svg = s('svg', { class: 'map-svg', viewBox: `${vx} ${vy} ${vw} ${vh}`, preserveAspectRatio: 'xMidYMid meet', role: 'img', 'aria-label': label });
      const defs = s('defs');
      const pat = s('pattern', { id: `${id}-hatch`, width: 8, height: 8, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' });
      pat.append(s('rect', { width: 8, height: 8, class: 'map-hatch-bg' }), s('line', { x1: 0, y1: 0, x2: 0, y2: 8, class: 'map-hatch-line' }));
      defs.append(pat);
      svg.append(defs);
      for (const shape of Object.values(asset.regions)) {
        if (shape.panel !== panel) continue;
        const g = s('g', interactive
          ? { class: 'map-region', 'data-iso': shape.iso, 'data-active': 'false', tabindex: '0', role: 'button', 'aria-label': stateName(shape.iso, ctx.config) }
          : { class: 'map-region', 'data-iso': shape.iso, 'data-active': 'false' });
        const path = s('path', { d: shape.path, 'fill-rule': 'evenodd', 'vector-effect': 'non-scaling-stroke' });
        g.append(path);
        const open = (e) => { e.stopPropagation(); selected === shape.iso ? hideInfo() : showInfo(shape.iso); };
        if (interactive) g.addEventListener('click', open);
        if (interactive) g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(e); } });
        svg.append(g);
        regionEls[shape.iso] = { g, path, shape };
      }
      layers[panel] = s('g', { class: 'map-overlay' });
      svg.append(layers[panel]);
      panelsEl.append(h('div', { class: 'map-panel', 'data-panel': panel }, svg));
    }
    if (interactive) el.addEventListener('click', hideInfo);
    paint();
  }

  function paint() {
    if (!asset || dead) return;
    const p = asset.projection;
    const by = {};
    for (const a of state.alerts) for (const st of alertStates(a, ctx.config)) (by[st] ||= []).push(a);
    for (const [iso, r] of Object.entries(regionEls)) {
      const hit = by[iso];
      const unconfirmed = hit && hit.every((a) => a.area.confidence === 'unconfirmed');
      r.g.dataset.alert = hit ? (unconfirmed ? 'unconfirmed' : 'true') : 'false';
      r.path.style.fill = hit ? (unconfirmed ? `url(#${id}-hatch)` : '#d9534f') : '';
    }
    for (const [panel, g] of Object.entries(layers)) {
      g.replaceChildren();
      const [vx, vy, vw, vh] = asset.panels[panel].viewBox;
      const inPanel = ([x, y]) => x >= vx && x <= vx + vw && y >= vy && y <= vy + vh;
      for (const a of state.alerts) {
        if (a.area.geometry) {
          g.append(s('path', { d: geometryPath(a.area.geometry, p), class: 'map-area' + (a.area.confidence === 'unconfirmed' ? ' map-area--unconfirmed' : ''), 'vector-effect': 'non-scaling-stroke', 'fill-rule': 'evenodd' }));
        }
        for (const rep of a.reports || []) {
          if (!rep.location) continue;
          const pt = project(rep.location.lng, rep.location.lat, p);
          if (!inPanel(pt)) continue;
          const c = s('circle', { cx: pt[0], cy: pt[1], r: vw / 120, class: 'map-pin' });
          c.append(s('title'));
          c.firstChild.textContent = localized(rep.location.label) || t('map.report');
          g.append(c);
        }
      }
      if (state.metoo) {
        for (const [iso, n] of Object.entries(state.metoo.byState)) {
          const shape = asset.regions[Object.keys(asset.regions).find((k) => asset.regions[k].iso === iso)];
          if (!n || !shape || shape.panel !== panel) continue;
          const r = Math.min(vw / 18, vw / 140 * (1.5 + Math.sqrt(n)));
          const c = s('circle', { cx: shape.centroid[0], cy: shape.centroid[1], r, class: 'map-metoo' });
          c.append(s('title'));
          c.firstChild.textContent = t('map.metoo_dot', { count: n });
          g.append(c);
        }
      }
    }
    if (selected) showInfo(selected);
  }

  loadAsset().then((a) => { if (!dead) { asset = a; build(); } }).catch(() => {
    el.append(h('p', { class: 'muted', text: t('map.failed') }));
  });

  return {
    update(next) { state = { ...state, ...next }; paint(); },
    destroy() { dead = true; },
  };
}
