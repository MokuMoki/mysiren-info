// Leaflet map of Malaysia. Leaflet (global L) is loaded from unpkg in index.html.
import { h, tierBadge, fmtDateTime, alertHref, alertStates } from './util.js';

let geoPromise;
const loadGeo = () => (geoPromise ||= fetch('/assets/my-states.geojson').then((r) => r.json()));

/** Rough label point per state: centre of the bbox of its largest polygon. */
function centroids(geo) {
  const out = {};
  for (const f of geo.features) {
    const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
    let best = null, bestArea = -1;
    for (const p of polys) {
      let [x0, y0, x1, y1] = [180, 90, -180, -90];
      for (const [x, y] of p[0]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      const a = (x1 - x0) * (y1 - y0);
      if (a > bestArea) { bestArea = a; best = [(y0 + y1) / 2, (x0 + x1) / 2]; }
    }
    out[f.properties.shapeISO] = best;
  }
  return out;
}

/**
 * createMap(el, ctx) → { update({alerts, metoo}), destroy() }
 * alerts: alerts to paint as active (red fill). metoo: {byState} counts or null.
 */
export function createMap(el, ctx) {
  const L = window.L;
  if (!L) { el.append(h('p', { class: 'muted', text: 'Map could not load.' })); return { update() {}, destroy() {} }; }
  // No basemap tiles: CARTO's free tiles now need an API key, and the wireframe shows outlines only.
  const map = L.map(el, { zoomSnap: 0.25, scrollWheelZoom: false, attributionControl: true, minZoom: 4, maxZoom: 11 });
  map.attributionControl.setPrefix(false);
  map.attributionControl.addAttribution('Boundaries: <a href="https://www.geoboundaries.org">geoBoundaries</a> (OSM, ODbL)');
  const BOUNDS = [[0.85, 99.6], [7.4, 119.3]];
  const overlay = L.layerGroup().addTo(map);
  let statesLayer, centres, state = { alerts: [], metoo: null }, dead = false, fitted = false;

  // The element may not be in the DOM yet; fit once it has a real size.
  const ro = new ResizeObserver(() => {
    if (!el.clientWidth || !el.clientHeight) return;
    map.invalidateSize();
    if (!fitted) { fitted = true; map.fitBounds(BOUNDS); }
  });
  ro.observe(el);

  function popup(alerts) {
    const box = h('div', { class: 'map-pop' });
    for (const a of alerts) box.append(h('div', {}, tierBadge(a.tier, ctx.config), ' ',
      h('span', { class: 'small', text: fmtDateTime(a.issued_at, a.time_precision) }), ' ',
      h('a', { href: alertHref(a.id), text: 'View alert' })));
    return box;
  }

  function paint() {
    if (!statesLayer || dead) return;
    const byState = {};
    for (const a of state.alerts) for (const s of alertStates(a, ctx.config)) (byState[s] ||= []).push(a);
    statesLayer.eachLayer((lyr) => {
      const code = lyr.feature.properties.shapeISO;
      const hit = byState[code];
      const unconfirmed = hit && hit.every((a) => a.area.confidence === 'unconfirmed');
      lyr.setStyle(hit
        ? { color: '#d9534f', weight: 2, fillColor: '#d9534f', fillOpacity: unconfirmed ? 0.15 : 0.3, dashArray: unconfirmed ? '6 4' : null }
        : { color: '#ccc', weight: 1, fillOpacity: 0, dashArray: null });
      lyr.unbindPopup();
      if (hit) lyr.bindPopup(() => popup(hit));
    });
    overlay.clearLayers();
    for (const a of state.alerts) {
      if (a.area.geometry) {
        const unc = a.area.confidence === 'unconfirmed';
        L.geoJSON(a.area.geometry, { style: { color: '#d9534f', weight: 2, fillColor: '#d9534f', fillOpacity: unc ? 0.15 : 0.3, dashArray: unc ? '6 4' : null } })
          .bindPopup(() => popup([a])).addTo(overlay);
      }
      for (const r of a.reports || []) if (r.location) {
        L.circleMarker([r.location.lat, r.location.lng], { radius: 4, color: '#777', weight: 1, fillColor: '#999', fillOpacity: 0.9 })
          .bindTooltip(r.location.label || 'Report').addTo(overlay);
      }
    }
    if (state.metoo) {
      for (const [code, n] of Object.entries(state.metoo.byState)) {
        if (!n || !centres[code]) continue;
        const r = Math.min(24, 5 + Math.sqrt(n) * 2.5);
        L.circleMarker(centres[code], { radius: r, color: '#fff', weight: 1, fillColor: '#555', fillOpacity: 0.55, interactive: true })
          .bindTooltip(`${n} self-reported`).addTo(overlay);
      }
    }
  }

  loadGeo().then((geo) => {
    if (dead) return;
    centres = centroids(geo);
    statesLayer = L.geoJSON(geo, { style: { color: '#ccc', weight: 1, fillOpacity: 0 } }).addTo(map);
    statesLayer.bringToBack();
    paint();
  }).catch(() => {});

  return {
    update(next) { state = { ...state, ...next }; paint(); },
    destroy() { dead = true; ro.disconnect(); map.remove(); },
  };
}
