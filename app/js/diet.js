// "What I don't eat": dietary lines in Taiwanese Mandarin, which ones the traveler ticked, and what the show card
// says. Pure: no DOM, no storage (main.js writes DIET_KEY).
// Contract tests: tests/core/diet.test.js

export const DIET_KEY = 'tg.diet.v1';

/**
 * @typedef {Object} DietLine
 * @property {string} id
 * @property {string} zh_TW   what the staff reads
 * @property {string} zhuyin  one syllable per Han character (dictionary tones), as in phrases
 * @property {string} en
 * @property {string} fr
 */

/**
 * The lines, in the order they are listed and shown. 蛋奶素 (lacto-ovo) and 全素 (no animal products and, in
 * Taiwan's Buddhist sense, no 五辛: garlic, onion, leek, scallion) are the words on Taiwanese vegetarian menus.
 * @type {readonly DietLine[]}
 */
export const DIET_LINES = Object.freeze([
  { id: 'no-pork', zh_TW: '我不吃豬肉', zhuyin: 'ㄨㄛˇ ㄅㄨˋ ㄔ ㄓㄨ ㄖㄡˋ', en: 'No pork', fr: 'Pas de porc' },
  { id: 'no-beef', zh_TW: '我不吃牛肉', zhuyin: 'ㄨㄛˇ ㄅㄨˋ ㄔ ㄋㄧㄡˊ ㄖㄡˋ', en: 'No beef', fr: 'Pas de bœuf' },
  { id: 'no-seafood', zh_TW: '我不吃海鮮', zhuyin: 'ㄨㄛˇ ㄅㄨˋ ㄔ ㄏㄞˇ ㄒㄧㄢ', en: 'No seafood', fr: 'Pas de fruits de mer' },
  { id: 'no-shellfish', zh_TW: '我對蝦蟹貝類過敏', zhuyin: 'ㄨㄛˇ ㄉㄨㄟˋ ㄒㄧㄚ ㄒㄧㄝˋ ㄅㄟˋ ㄌㄟˋ ㄍㄨㄛˋ ㄇㄧㄣˇ',
    en: 'Shellfish allergy (shrimp, crab, clams)', fr: 'Allergie aux crustacés et coquillages' },
  { id: 'no-peanuts', zh_TW: '我對花生過敏', zhuyin: 'ㄨㄛˇ ㄉㄨㄟˋ ㄏㄨㄚ ㄕㄥ ㄍㄨㄛˋ ㄇㄧㄣˇ',
    en: 'Peanut allergy', fr: 'Allergie aux arachides' },
  { id: 'vegetarian', zh_TW: '我吃蛋奶素', zhuyin: 'ㄨㄛˇ ㄔ ㄉㄢˋ ㄋㄞˇ ㄙㄨˋ',
    en: 'Vegetarian (eggs and dairy OK)', fr: 'Végétarien (œufs et laitages OK)' },
  { id: 'vegan', zh_TW: '我吃全素', zhuyin: 'ㄨㄛˇ ㄔ ㄑㄩㄢˊ ㄙㄨˋ',
    en: 'Vegan: no meat, eggs, dairy, garlic or onion', fr: 'Végan : ni viande, ni œufs, ni laitages, ni ail ni oignon' },
  { id: 'no-coriander', zh_TW: '不要香菜', zhuyin: 'ㄅㄨˋ ㄧㄠˋ ㄒㄧㄤ ㄘㄞˋ', en: 'No coriander', fr: 'Sans coriandre' },
  { id: 'no-spicy', zh_TW: '不要辣', zhuyin: 'ㄅㄨˋ ㄧㄠˋ ㄌㄚˋ', en: 'Not spicy', fr: 'Pas épicé' },
]);

const IDS = DIET_LINES.map(d => d.id);

/**
 * The ticked ids from storage: known ids only, each once, in DIET_LINES order. Anything else (damaged storage,
 * not an array) gives [].
 * @param {unknown} raw  readJSON(DIET_KEY, [])
 * @returns {string[]}
 */
export function readDiet(raw) {
  if (!Array.isArray(raw)) return [];
  return IDS.filter(id => raw.includes(id));
}

/**
 * The ticked ids with `id` ticked (on) or not, in DIET_LINES order. An unknown id changes nothing.
 * @param {string[]} ids
 * @param {string} id
 * @param {boolean} on
 * @returns {string[]}
 */
export function setDiet(ids, id, on) {
  if (!IDS.includes(id)) return readDiet(ids);
  return IDS.filter(x => (x === id ? on : ids.includes(x)));
}

/**
 * The lines for these ids, in DIET_LINES order.
 * @param {string[]} ids
 * @returns {DietLine[]}
 */
export function dietLines(ids) {
  return DIET_LINES.filter(d => ids.includes(d.id));
}

/**
 * What the show card's 🔊 reads: the ticked lines as one sentence ("我不吃豬肉，不要辣。"); "" for none.
 * @param {string[]} ids
 * @returns {string}
 */
export function dietSay(ids) {
  const lines = dietLines(ids);
  return lines.length ? `${lines.map(d => d.zh_TW).join('，')}。` : '';
}
