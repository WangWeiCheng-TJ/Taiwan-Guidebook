// GPX export: Explore's filtered places and food picks, or the "Want to go" list, as a GPX 1.1 file of
// waypoints that Organic Maps, OsmAnd and Google My Maps open offline.
// Pure: no DOM (main.js downloads the string as GPX_FILE).
// Contract tests: tests/core/gpx.test.js

import { localized } from './lang.js';
import { validLatLng } from './filter.js';
import { placeKey, foodKey } from './saved.js';

export const GPX_FILE = 'taiwan-guidebook.gpx';
export const GPX_TYPE = 'application/gpx+xml';

/** Waypoint symbols (Garmin names, which most apps map to an icon). */
export const GPX_SYM = { place: 'Scenic Area', food: 'Restaurant' };

/**
 * @typedef {Object} Waypoint
 * @property {number} lat
 * @property {number} lng
 * @property {string} name
 * @property {string} desc
 * @property {string} sym
 */

/**
 * Text made safe for XML content and attribute values. Characters XML 1.0 forbids (control codes) are dropped.
 * @param {unknown} s
 * @returns {string}
 */
export function xmlEsc(s) {
  return String(s ?? '')
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F￾￿]/g, '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&apos;');
}

/**
 * A GPX 1.1 document of the waypoints (none gives a valid empty file).
 * @param {Waypoint[]} points
 * @returns {string}
 */
export function gpxDoc(points) {
  const wpts = points.map(p => `  <wpt lat="${p.lat}" lon="${p.lng}"><name>${xmlEsc(p.name)}</name>`
    + `${p.desc ? `<desc>${xmlEsc(p.desc)}</desc>` : ''}<sym>${xmlEsc(p.sym)}</sym></wpt>`);
  return ['<?xml version="1.0" encoding="UTF-8"?>',
    '<gpx version="1.1" creator="Taiwan Guidebook" xmlns="http://www.topografix.com/GPX/1/1">',
    '  <metadata><name>Taiwan Guidebook</name></metadata>',
    ...wpts,
    '</gpx>', ''].join('\n');
}

/**
 * A place's waypoint, or null without a real coordinate. Desc: district, city and summary.
 * @param {import('./types.js').Place} p
 * @param {import('./lang.js').Lang} lang
 * @returns {Waypoint|null}
 */
export function placeWaypoint(p, lang) {
  const at = validLatLng(p?.location?.coordinates);
  if (!at) return null;
  const where = [localized(p.location, 'district', lang), localized(p.location, 'city', lang)].filter(Boolean).join(', ');
  return { ...at, name: localized(p, 'name', lang), desc: [where, localized(p, 'summary', lang)].filter(Boolean).join(' · '), sym: GPX_SYM.place };
}

/**
 * A food pick's waypoint, or null without coordinates. Name: the shop's name as on Google Maps. Desc: what to
 * order there, then its Chinese address (what a driver or a search needs).
 * @param {import('./types.js').FoodCity} c
 * @param {import('./types.js').FoodPick} pick
 * @param {import('./lang.js').Lang} lang
 * @returns {Waypoint|null}
 */
export function foodWaypoint(c, pick, lang) {
  const at = validLatLng(pick?.coordinates);
  if (!at) return null;
  return { ...at, name: pick.name, desc: [localized(pick, 'dish', lang), pick.address_zh || ''].filter(Boolean).join(' · '), sym: GPX_SYM.food };
}

/**
 * GPX of Explore's results: the places (in the order given), then the food picks that have coordinates.
 * @param {import('./types.js').Place[]} places   e.g. explorePlaces(s)
 * @param {import('./types.js').FoodCity[]} foodCities  e.g. exploreFood(s)
 * @param {import('./lang.js').Lang} lang
 * @returns {{ gpx: string, count: number }}
 */
export function buildExploreGpx(places, foodCities, lang) {
  const points = [
    ...(places || []).map(p => placeWaypoint(p, lang)),
    ...(foodCities || []).flatMap(c => (c.picks || []).map(p => foodWaypoint(c, p, lang))),
  ].filter(p => p !== null);
  return { gpx: gpxDoc(/** @type {Waypoint[]} */ (points)), count: points.length };
}

/**
 * GPX of the "Want to go" list, in the order saved. A key whose place or pick is gone, or has no coordinates, is left out.
 * @param {string[]} saved  saved keys (saved.js)
 * @param {import('./types.js').Place[]} places
 * @param {import('./types.js').FoodCity[]} foodCities
 * @param {import('./lang.js').Lang} lang
 * @returns {{ gpx: string, count: number }}
 */
export function buildSavedGpx(saved, places, foodCities, lang) {
  /** @type {Map<string, () => Waypoint|null>} */
  const byKey = new Map();
  for (const p of places || []) byKey.set(placeKey(p.id), () => placeWaypoint(p, lang));
  for (const c of foodCities || []) for (const p of c.picks || []) byKey.set(foodKey(c.city_en, p.id), () => foodWaypoint(c, p, lang));
  const points = (Array.isArray(saved) ? saved : []).map(k => byKey.get(k)?.() ?? null).filter(p => p !== null);
  return { gpx: gpxDoc(/** @type {Waypoint[]} */ (points)), count: points.length };
}
