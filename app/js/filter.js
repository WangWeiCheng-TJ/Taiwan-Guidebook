// Explore's filters: kind of place, kind of food, era, appeal and area (all Taiwan, near me, a city, a custom pin).
// Pure: no DOM, no state. Within one group the chips add up (Temple or Nature); across groups they all apply.
// Contract tests: tests/core/filter.test.js

import { km } from './geo.js';
import { ERA_KEYS } from './timeline.js';
import { placeKey, foodKey } from './saved.js';

/** @typedef {import('./types.js').Place} Place */
/** @typedef {import('./types.js').FoodCity} FoodCity */
/** @typedef {import('./types.js').FoodPick} FoodPick */
/** @typedef {import('./types.js').LatLng} LatLng */

/** Kind of place chips: each covers some of the schema's categories (schema/attraction.schema.json). */
export const PLACE_GROUPS = Object.freeze({
  historical: ['historical_fortress', 'colonial_architecture', 'industrial_heritage'],
  culture: ['historic_street_district', 'indigenous_cultural_site', 'memorial_museum', 'traditional_residence'],
  temple: ['temple_shrine'],
  nature: ['natural_cultural_landscape'],
});

/**
 * Kind of food chips: each covers some FOOD_KINDS (app/js/views/food.js). 'local' is a pick's local flag (the
 * city's specialties), not a kind; a dish to try (no shop yet) is a local specialty too.
 */
export const FOOD_GROUPS = Object.freeze({
  street: ['taiwanese', 'local'],
  restaurant: ['hotpot', 'beef_noodles', 'ramen', 'japanese', 'international'],
  sweets_drinks: ['sweets', 'drinks', 'bar'],
});

/** Era chips: the keys of the schema's eras (ERA_KEYS), in their order. */
export const ERA_FILTERS = Object.freeze(Object.values(ERA_KEYS));

/** Appeal chips: a place's or a pick's appeal. */
export const APPEAL_FILTERS = Object.freeze(['heritage', 'pure']);

/** Area modes: all Taiwan, around the GPS position, one city (and district), around a pin set on the map. */
export const AREA_MODES = Object.freeze(['all', 'gps', 'city', 'pin']);

/** Radius choices for 'gps' and 'pin', in km. */
export const RADII = Object.freeze([1, 3, 5, 10, 25, 50]);

/**
 * Explore's filter choices (AppState.filters; not persisted).
 * @typedef {Object} Filters
 * @property {string[]} cats     PLACE_GROUPS keys
 * @property {string[]} foods    FOOD_GROUPS keys
 * @property {boolean} veg       only picks marked vegetarian: true in the data (nothing is guessed)
 * @property {boolean} saved     only the places and picks the traveler saved (AppState.saved, saved.js)
 * @property {string[]} eras     ERA_FILTERS entries
 * @property {string[]} appeal   APPEAL_FILTERS entries
 * @property {'all'|'gps'|'city'|'pin'} area
 * @property {number} radiusKm   one of RADII
 * @property {string} district   district_en in 'city' mode; '' = the whole city
 * @property {LatLng|null} pin   the custom pin ('pin' mode)
 */

/** @returns {Filters} nothing filtered */
export function emptyFilters() {
  return { cats: [], foods: [], veg: false, saved: false, eras: [], appeal: [], area: 'all', radiusKm: 5, district: '', pin: null };
}

/**
 * The chip lists a chip toggles in (data-dim), with the values each allows.
 * @type {Record<'cats'|'foods'|'eras'|'appeal', readonly string[]>}
 */
export const FILTER_DIMS = Object.freeze({
  cats: Object.keys(PLACE_GROUPS),
  foods: Object.keys(FOOD_GROUPS),
  eras: ERA_FILTERS,
  appeal: APPEAL_FILTERS,
});

/**
 * Filters with one chip switched on or off. An unknown group or value leaves them as they are.
 * @param {Filters} f
 * @param {string} dim    a FILTER_DIMS key
 * @param {string} value
 * @returns {Filters}  a new object
 */
export function toggleChip(f, dim, value) {
  const allowed = FILTER_DIMS[/** @type {keyof typeof FILTER_DIMS} */ (dim)];
  if (!allowed || !allowed.includes(value)) return f;
  const list = /** @type {string[]} */ (f[/** @type {keyof typeof FILTER_DIMS} */ (dim)]);
  const next = list.includes(value) ? list.filter(v => v !== value) : [...list, value];
  return { ...f, [dim]: allowed.filter(v => next.includes(v)) };
}

/**
 * How many filters are on, for the badge on the Filters button: one per chip, one for vegetarian, one for Saved,
 * one for an area other than all Taiwan (a picked city counts as an area).
 * @param {Filters} f
 * @param {string} city  Explore's city ("all" or a city_en)
 * @returns {number}
 */
export function activeCount(f, city) {
  return f.cats.length + f.foods.length + f.eras.length + f.appeal.length + (f.veg ? 1 : 0) + (f.saved ? 1 : 0)
    + (f.area !== 'all' || city !== 'all' ? 1 : 0);
}

/**
 * The point the radius is measured from: the GPS position in 'gps' mode (not a picked city: that is an area,
 * see gpsDistance), the pin in 'pin' mode; null otherwise or when there is none yet (the area is not limited then).
 * @param {Filters} f
 * @param {import('./types.js').Pos|null} pos
 * @returns {LatLng|null}
 */
export function areaCenter(f, pos) {
  if (f.area === 'gps') return pos && pos.source === 'gps' ? { lat: pos.lat, lng: pos.lng } : null;
  if (f.area === 'pin') return validLatLng(f.pin);
  return null;
}

/**
 * A real coordinate, or null.
 * @param {unknown} p
 * @returns {LatLng|null}
 */
export function validLatLng(p) {
  if (!p || typeof p !== 'object') return null;
  const { lat, lng } = /** @type {any} */ (p);
  return Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180 ? { lat, lng } : null;
}

/**
 * A pin typed by the traveler: "25.03", "121.56" → { lat: 25.03, lng: 121.56 }. Also takes a comma after the
 * latitude, and both in the first field ("25.03, 121.56", as copied from a map app). Rounded to 6 decimals.
 * @param {string} lat
 * @param {string} [lng]
 * @returns {LatLng|null}  null when it is not a coordinate
 */
export function parsePin(lat, lng = '') {
  const b = String(lng ?? '').trim();
  const parts = (b ? [String(lat ?? ''), b] : String(lat ?? '').split(/[\s,]+/)).map(v => v.trim().replace(/,$/, '')).filter(Boolean);
  if (parts.length !== 2 || !parts.every(v => /^[-+]?\d+(\.\d+)?$/.test(v))) return null;
  const [y, x] = parts.map(v => Math.round(Number(v) * 1e6) / 1e6);
  return validLatLng({ lat: y, lng: x });
}

/**
 * The guide's schema eras a filter's era keys stand for.
 * @param {string[]} keys
 * @returns {Set<string>}
 */
function eraNames(keys) {
  return new Set(Object.entries(ERA_KEYS).filter(([, k]) => keys.includes(k)).map(([name]) => name));
}

/**
 * Does a place pass the filters? The area's city (and district) comes from Explore's city; the radius from center.
 * @param {Place} p
 * @param {Filters} f
 * @param {string} city   "all" or a city_en
 * @param {LatLng|null} center  areaCenter()
 * @param {string[]} [saved]  the saved keys (saved.js), used when f.saved is on
 * @returns {boolean}
 */
export function placeMatches(p, f, city, center, saved = []) {
  if (f.saved && !saved.includes(placeKey(p.id))) return false;
  if (f.cats.length && !f.cats.some(g => (PLACE_GROUPS[/** @type {keyof typeof PLACE_GROUPS} */ (g)] || []).includes(p.category))) return false;
  if (f.eras.length) {
    const want = eraNames(f.eras);
    if (!(p.eras || []).some(e => want.has(e))) return false;
  }
  if (f.appeal.length && !f.appeal.includes(/** @type {string} */ (p.appeal))) return false;
  if (city !== 'all' && p.location.city_en !== city) return false;
  if (f.area === 'city' && f.district && p.location.district_en !== f.district) return false;
  if (center && km(center, p.location.coordinates) > f.radiusKm) return false;
  return true;
}

/**
 * The places that pass the filters, in their order.
 * @param {Place[]} places
 * @param {Filters} f
 * @param {string} city
 * @param {import('./types.js').Pos|null} pos
 * @param {string[]} [saved]  the saved keys, for the Saved filter
 * @returns {Place[]}
 */
export function filterPlaces(places, f, city, pos, saved = []) {
  const center = areaCenter(f, pos);
  return places.filter(p => placeMatches(p, f, city, center, saved));
}

/**
 * Is a food filter on that a dish to try or a pick without coordinates cannot be checked against?
 * @param {Filters} f
 * @param {LatLng|null} center
 */
const radiusOn = (f, center) => center !== null && (f.area === 'gps' || f.area === 'pin');

/**
 * Does a pick pass the filters? Food is matched only on what the data says:
 * - vegetarian: only a pick with vegetarian: true;
 * - eras: a pick with its own eras must share one; a pick without eras is not dated, so it stays (the view says so);
 * - radius: only a pick with coordinates within it (few picks have them yet: the view says the radius covers places
 *   with coordinates);
 * - district: picks have no district, so a district keeps the whole city's picks.
 * @param {FoodPick & { coordinates?: LatLng, vegetarian?: boolean, eras?: string[] }} p
 * @param {Filters} f
 * @param {LatLng|null} center
 * @returns {boolean}
 */
export function pickMatches(p, f, center) {
  if (f.foods.length && !f.foods.some(g => inFoodGroup(p, g))) return false;
  if (f.veg && p.vegetarian !== true) return false;
  if (f.eras.length && Array.isArray(p.eras) && p.eras.length) {
    const want = eraNames(f.eras);
    if (!p.eras.some(e => want.has(e))) return false;
  }
  if (f.appeal.length && !f.appeal.includes(/** @type {string} */ (p.appeal))) return false;
  if (radiusOn(f, center)) {
    const at = validLatLng(p.coordinates);
    if (!at || km(center, at) > f.radiusKm) return false;
  }
  return true;
}

/**
 * Is a pick in a FOOD_GROUPS group? A local pick is in 'street' only (it is listed under the local specialties,
 * not its kind).
 * @param {FoodPick} p
 * @param {string} group
 * @returns {boolean}
 */
export function inFoodGroup(p, group) {
  const kinds = FOOD_GROUPS[/** @type {keyof typeof FOOD_GROUPS} */ (group)] || [];
  if (p.local) return kinds.includes('local');
  return kinds.includes(p.kind);
}

/**
 * The food cities with only the picks (and dishes to try) that pass the filters; cities left with none are dropped.
 * A city with nothing filtered out is returned as it is. A dish to try has no shop, kind, appeal or coordinates:
 * it stays only while no filter it cannot pass is on (a food group other than street, vegetarian, appeal, radius,
 * Saved: a dish to try cannot be saved).
 * @param {FoodCity[]} food
 * @param {Filters} f
 * @param {string} city   "all" or a city_en
 * @param {import('./types.js').Pos|null} pos
 * @param {string[]} [saved]  the saved keys, for the Saved filter
 * @returns {FoodCity[]}
 */
export function filterFood(food, f, city, pos, saved = []) {
  const center = areaCenter(f, pos);
  const dishesOk = (!f.foods.length || f.foods.includes('street')) && !f.veg && !f.saved && !f.appeal.length && !radiusOn(f, center);
  return (food || [])
    .filter(c => city === 'all' || c.city_en === city)
    .map(c => {
      const picks = c.picks.filter(p => pickMatches(p, f, center) && (!f.saved || saved.includes(foodKey(c.city_en, p.id))));
      const toTry = dishesOk ? c.to_try || [] : [];
      if (picks.length === c.picks.length && toTry.length === (c.to_try || []).length) return c;
      return { ...c, picks, ...(c.to_try ? { to_try: toTry } : {}) };
    })
    .filter(c => c.picks.length || (c.to_try || []).length);
}

/**
 * Picks with coordinates, for the map (amber markers).
 * @param {FoodCity[]} food  filterFood()
 * @returns {{ city: FoodCity, pick: FoodPick, at: LatLng }[]}
 */
export function mappableFood(food) {
  return food.flatMap(c => c.picks.flatMap(p => {
    const at = validLatLng(/** @type {any} */ (p).coordinates);
    return at ? [{ city: c, pick: p, at }] : [];
  }));
}
