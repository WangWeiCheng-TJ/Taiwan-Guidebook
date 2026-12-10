// Explore's interactive map (Map view): Leaflet and OpenStreetMap tiles, loaded from the network the first time the
// map is shown, never at boot. Offline the app works as before and the map box says it needs a connection.
// The service worker never caches other sites, so Leaflet is not precached. mapPoints() is pure; the rest uses the DOM.
// Contract tests: tests/core/filter.test.js

import { esc } from './util.js';
import { mappableFood } from './filter.js';

/** @typedef {import('./types.js').LatLng} LatLng */

const LEAFLET = 'https://unpkg.com/leaflet@1.9.4/dist/';
const LEAFLET_CSS_SRI = 'sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=';
const LEAFLET_JS_SRI = 'sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=';

/** Taiwan with Penghu, Kinmen and Matsu. */
export const TAIWAN_VIEW = Object.freeze({ center: { lat: 23.7, lng: 120.9 }, zoom: 7 });

/** Marker colours: jade for places, amber for food (the app's --accent and --warm). */
export const MARKER = Object.freeze({ place: '#0f5f5a', food: '#c9752a', pin: '#b3261e' });

/**
 * What the map shows.
 * @typedef {Object} MapPoints
 * @property {{ id: string, name: string, at: LatLng }[]} places   jade markers; a popup links to #/place/<id>
 * @property {{ city: string, id: string, name: string, at: LatLng }[]} food  amber markers (picks with coordinates)
 * @property {LatLng|null} center   the GPS position or the pin, drawn with the radius circle
 * @property {number} radiusKm
 * @property {boolean} pinMode      a tap on the map moves the pin
 * @property {string} fitKey        the map zooms to fit again only when this changes (the area, not the pin)
 */

/**
 * @param {import('./types.js').Place[]} places   filterPlaces()
 * @param {import('./types.js').FoodCity[]} food  filterFood()
 * @param {{ center: LatLng|null, radiusKm: number, pinMode: boolean, area: string, city: string, district: string,
 *           name: (p: import('./types.js').Place) => string }} opts
 * @returns {MapPoints}
 */
export function mapPoints(places, food, { center, radiusKm, pinMode, area, city, district, name }) {
  return {
    places: places.map(p => ({ id: p.id, name: name(p), at: p.location.coordinates })),
    food: mappableFood(food).map(({ city: c, pick, at }) => ({ city: c.city_en, id: pick.id, name: pick.name, at })),
    center,
    radiusKm,
    pinMode,
    fitKey: [area, city, district, area === 'gps' || area === 'pin' ? radiusKm : '', area === 'gps' && center ? 'gps' : ''].join('|'),
  };
}

/** @type {Promise<any>|null} */
let loading = null;
/** @type {any} the Leaflet map on screen */
let map = null;
/** @type {any} the markers and circle */
let layer = null;
let lastFit = '';
let fitNext = false;
/** The markers on screen were drawn for 'pin' mode: a tap moves the pin. */
let paintedPinMode = false;
/** @type {((at: LatLng) => void)|null} */
let onPick = null;
/** @type {{ center: any, zoom: number }|null} the view to keep when the map is drawn again */
let kept = null;

/**
 * Load Leaflet's stylesheet and script once (with SRI), resolving with window.L.
 * @returns {Promise<any>}
 */
export function loadLeaflet() {
  if (/** @type {any} */ (globalThis).L?.map) return Promise.resolve(/** @type {any} */ (globalThis).L);
  if (loading) return loading;
  loading = new Promise((resolve, reject) => {
    const css = document.createElement('link');
    Object.assign(css, { rel: 'stylesheet', href: `${LEAFLET}leaflet.css`, integrity: LEAFLET_CSS_SRI, crossOrigin: '' });
    document.head.appendChild(css);
    const js = document.createElement('script');
    Object.assign(js, { src: `${LEAFLET}leaflet.js`, integrity: LEAFLET_JS_SRI, crossOrigin: '', async: true });
    js.onload = () => (/** @type {any} */ (globalThis).L ? resolve(/** @type {any} */ (globalThis).L) : reject(new Error('no Leaflet')));
    js.onerror = () => reject(new Error('Leaflet did not load'));
    document.head.appendChild(js);
  }).catch(err => {
    loading = null; // try again next time (back online)
    throw err;
  });
  return loading;
}

/** The next draw zooms to fit the area (after a pin was typed). */
export function refitMap() {
  fitNext = true;
}

/**
 * Draw the map into el (a fresh element after each render of Explore), keeping the zoom and position the traveler
 * left it at unless the area changed.
 * @param {HTMLElement} el
 * @param {MapPoints} pts
 * @param {(at: LatLng) => void} pick  called with the tapped point in pin mode
 * @returns {Promise<void>}  rejects when Leaflet cannot be loaded
 */
export async function drawMap(el, pts, pick) {
  const L = await loadLeaflet();
  if (!el.isConnected) return; // Explore was drawn again (or left) while Leaflet loaded
  dropMap();
  onPick = pick;
  map = L.map(el, { zoomControl: true });
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  }).addTo(map);
  layer = L.layerGroup().addTo(map);
  map.on('click', (/** @type {any} */ e) => {
    if (paintedPinMode && onPick) onPick({ lat: round(e.latlng.lat), lng: round(e.latlng.lng) });
  });
  const refit = fitNext || pts.fitKey !== lastFit || !kept;
  // Start from where the traveler was (all Taiwan on the first open), then fly to the new area
  const from = kept || { center: L.latLng(TAIWAN_VIEW.center.lat, TAIWAN_VIEW.center.lng), zoom: TAIWAN_VIEW.zoom };
  map.setView(from.center, from.zoom, { animate: false });
  paintMap(pts);
  if (refit) fit(L, pts);
  // Remember the view as the traveler leaves it (read once the map is gone, it would be wrong)
  map.on('moveend', () => { kept = { center: map.getCenter(), zoom: map.getZoom() }; });
  kept = { center: map.getCenter(), zoom: map.getZoom() };
  fitNext = false;
  lastFit = pts.fitKey;
}

/** The map container Leaflet is drawn in, or null: main.js moves it into the next render of Explore. */
export function liveMapElement() {
  return map && map.getContainer().isConnected ? map.getContainer() : null;
}

/**
 * The map is already on screen (its element was kept across a render): redraw the markers, and fly to the new
 * area only when it changed.
 * @param {MapPoints} pts
 * @param {(at: LatLng) => void} pick
 */
export function updateMap(pts, pick) {
  const L = /** @type {any} */ (globalThis).L;
  if (!map || !L) return;
  onPick = pick;
  map.invalidateSize({ animate: false });
  const refit = fitNext || pts.fitKey !== lastFit;
  paintMap(pts);
  if (refit) fit(L, pts);
  fitNext = false;
  lastFit = pts.fitKey;
}

/**
 * Where "fit the area" goes: the radius circle, else the markers, else all Taiwan. Pure.
 * @param {MapPoints} pts
 * @returns {{ kind: 'circle', at: LatLng, meters: number } | { kind: 'markers', points: [number, number][] } | { kind: 'taiwan' }}
 */
export function fitTarget(pts) {
  if (pts.center) return { kind: 'circle', at: pts.center, meters: pts.radiusKm * 2000 };
  const points = /** @type {[number, number][]} */ ([...pts.places, ...pts.food].map(p => [p.at.lat, p.at.lng]));
  return points.length ? { kind: 'markers', points } : { kind: 'taiwan' };
}

/**
 * Leaflet options for the zoom: a smooth flight, or none when the traveler asked for reduced motion. Pure.
 * @param {boolean} reduced  prefers-reduced-motion: reduce
 * @param {{ padding: [number, number], maxZoom?: number }} base
 */
export function flightOptions(reduced, base) {
  return reduced ? { ...base, animate: false } : { ...base, duration: 0.85, easeLinearity: 0.25 };
}

const prefersReducedMotion = () => !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;

/** @param {number} x */
const round = x => Math.round(x * 1e5) / 1e5;

/**
 * Redraw the markers and radius circle on the map already on screen (a tap moved the pin): the view stays.
 * @param {MapPoints} pts
 */
export function paintMap(pts) {
  const L = /** @type {any} */ (globalThis).L;
  if (!map || !layer || !L) return;
  layer.clearLayers();
  paintedPinMode = pts.pinMode;
  for (const p of pts.places) {
    L.circleMarker([p.at.lat, p.at.lng], { radius: 8, color: '#ffffff', weight: 2, fillColor: MARKER.place, fillOpacity: 0.95 })
      .bindPopup(`<a href="#/place/${esc(encodeURIComponent(p.id))}"><b>${esc(p.name)}</b> ›</a>`)
      .addTo(layer);
  }
  for (const f of pts.food) {
    L.circleMarker([f.at.lat, f.at.lng], { radius: 7, color: '#ffffff', weight: 2, fillColor: MARKER.food, fillOpacity: 0.95 })
      .bindPopup(`<button type="button" class="linklike" data-action="food-sheet" data-city="${esc(f.city)}" data-id="${esc(f.id)}"><b lang="zh-TW">${esc(f.name)}</b> ›</button>`)
      .addTo(layer);
  }
  if (pts.center) {
    const c = [pts.center.lat, pts.center.lng];
    L.circle(c, { radius: pts.radiusKm * 1000, color: MARKER.pin, weight: 2, fillOpacity: 0.06, interactive: false }).addTo(layer);
    L.circleMarker(c, { radius: 6, color: MARKER.pin, weight: 3, fillColor: '#ffffff', fillOpacity: 1, interactive: false }).addTo(layer);
  }
}

/**
 * Fly to the radius circle, else to the markers, else back out to Taiwan (jumps instead when motion is reduced).
 * @param {any} L
 * @param {MapPoints} pts
 */
function fit(L, pts) {
  const reduced = prefersReducedMotion();
  const t = fitTarget(pts);
  if (t.kind === 'taiwan') {
    const c = [TAIWAN_VIEW.center.lat, TAIWAN_VIEW.center.lng];
    if (reduced) map.setView(c, TAIWAN_VIEW.zoom, { animate: false });
    else map.flyTo(c, TAIWAN_VIEW.zoom, { duration: 0.8 });
    return;
  }
  const bounds = t.kind === 'circle' ? L.latLng(t.at.lat, t.at.lng).toBounds(t.meters) : L.latLngBounds(t.points);
  const base = t.kind === 'circle' ? { padding: [12, 12] } : { padding: [24, 24], maxZoom: 15 };
  const opts = flightOptions(reduced, /** @type {any} */ (base));
  if (reduced) map.fitBounds(bounds, opts);
  else map.flyToBounds(bounds, opts);
}

/** Forget the map when Explore no longer shows it (its element is gone). */
export function dropMap() {
  if (!map) return;
  map.remove();
  map = null;
  layer = null;
}
