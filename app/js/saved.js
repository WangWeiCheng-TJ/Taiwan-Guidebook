// "Want to go": the places and food picks the traveler saved, as keys ("place:<id>", "food:<city_en>:<id>").
// Pure: no DOM, no storage (main.js writes SAVED_KEY). Explore's Saved filter keeps only these (filter.js);
// the backup file carries them (backup.js).
// Contract tests: tests/core/saved.test.js

export const SAVED_KEY = 'tg.saved.v1';

/** At most this many keys are kept (a damaged or hand-edited file cannot fill the storage). */
export const SAVED_MAX = 1000;

const KEY_RE = /^(place:[^:\s][^:]*|food:[^:\s][^:]*:[^:\s][^:]*)$/;

/**
 * The key of a place.
 * @param {string} id
 * @returns {string}
 */
export function placeKey(id) {
  return `place:${id}`;
}

/**
 * The key of a food pick: its city too, since pick ids are only unique within a city.
 * @param {string} city  city_en
 * @param {string} id
 * @returns {string}
 */
export function foodKey(city, id) {
  return `food:${city}:${id}`;
}

/**
 * Is this a well-formed key?
 * @param {unknown} key
 * @returns {key is string}
 */
export function validKey(key) {
  return typeof key === 'string' && key.length <= 200 && KEY_RE.test(key);
}

/**
 * Saved keys from storage or a file, re-validated: well-formed keys only, each once, in their order, at most
 * SAVED_MAX. Anything else (damaged storage, not an array) gives [].
 * @param {unknown} raw  readJSON(SAVED_KEY, [])
 * @returns {string[]}
 */
export function readSaved(raw) {
  if (!Array.isArray(raw)) return [];
  return [...new Set(raw.filter(validKey))].slice(0, SAVED_MAX);
}

/**
 * Is the key saved?
 * @param {string[]} list
 * @param {string} key
 * @returns {boolean}
 */
export function isSaved(list, key) {
  return Array.isArray(list) && list.includes(key);
}

/**
 * The list with the key saved (added at the end) or, when it was saved, removed. A malformed key changes nothing.
 * @param {string[]} list
 * @param {string} key
 * @returns {string[]}  a new array
 */
export function toggleSaved(list, key) {
  const clean = readSaved(list);
  if (!validKey(key)) return clean;
  return clean.includes(key) ? clean.filter(k => k !== key) : [...clean, key].slice(0, SAVED_MAX);
}

/**
 * The phone's list with the keys of an imported file added after it (a key already saved is not repeated).
 * Nothing is removed: an import only adds.
 * @param {string[]} existing
 * @param {unknown} incoming  the file's saved array (re-validated)
 * @returns {string[]}  a new array
 */
export function mergeSaved(existing, incoming) {
  return readSaved([...readSaved(existing), ...readSaved(incoming)]);
}
