// The owner's food picks: a section in Explore and a detail sheet.

import { esc } from '../util.js';
import { tr, localized } from '../lang.js';
import { foodFor, foodMapsLink } from '../data.js';
import { aiLinks, sayButton, appealBadge, heritageNote, saveButton } from './common.js';
import { filterFood, emptyFilters } from '../filter.js';
import { isSaved, foodKey } from '../saved.js';

export const FOOD_KINDS = ['taiwanese', 'hotpot', 'beef_noodles', 'ramen', 'japanese', 'international', 'sweets', 'drinks', 'bar'];

/**
 * Explore section: one collapsible block per city that has picks, open when Explore is filtered to that city.
 * Rows emit data-action="food-sheet" data-city data-id.
 * @param {import('../state.js').AppState} s
 * @returns {string}
 */
export function renderFoodSection(s) {
  const L = s.lang;
  return foodCities(s).map(c => {
    const name = localized(c, 'city', L);
    // Local specialties first, then by kind; a pick appears once.
    const toTry = c.to_try || [];
    const groups = [['local', c.picks.filter(p => p.local)], ...FOOD_KINDS.map(k => [k, c.picks.filter(p => p.kind === k && !p.local)])]
      .filter(([k, list]) => list.length || (k === 'local' && toTry.length));
    const label = k => (k === 'local' ? localLabel(c, L) : tr(L, `food.${k}`));
    return `<details class="food" ${s.exploreCity === c.city_en ? 'open' : ''}>
      <summary>🍜 ${tr(L, 'foodPicksIn', { city: esc(name) })} <span class="count">${c.picks.length}</span></summary>
      <p class="muted small">${tr(L, 'foodIntro')}</p>
      ${groups.map(([k, list]) => `
        <div class="food-kind${k === 'local' ? ' local' : ''}">${esc(label(k))}</div>
        ${list.map(p => pickRow(c, p, L, s.saved)).join('')}
        ${k === 'local' ? toTry.map(d => dishRow(c, d, L)).join('') : ''}`).join('')}
    </details>`;
  }).join('');
}

/**
 * The food cities Explore shows: all, or the one its city chip picked, with only the picks Explore's filters keep
 * (filterFood).
 * @param {import('../state.js').AppState} s
 * @returns {import('../data.js').FoodCity[]}
 */
function foodCities(s) {
  return filterFood(s.data.food || [], s.filters || emptyFilters(), s.exploreCity, s.pos, Array.isArray(s.saved) ? s.saved : []);
}

/**
 * A pick's row: opens its sheet (data-action="food-sheet"). A saved pick shows a ★ badge.
 * @param {import('../data.js').FoodCity} c
 * @param {import('../data.js').FoodPick} p
 * @param {import('../lang.js').Lang} L
 * @param {string[]} [saved]  the saved keys
 * @returns {string}
 */
function pickRow(c, p, L, saved = []) {
  const star = isSaved(saved, foodKey(c.city_en, p.id)) ? ` <span class="badge">★ ${tr(L, 'saved.on')}</span>` : '';
  return `<button class="phrase-row" data-action="food-sheet" data-city="${esc(c.city_en)}" data-id="${esc(p.id)}">
          <span><span class="zh-inline" lang="zh-TW">${esc(p.name)}</span>${p.dish ? ` <span class="muted small">${esc(localized(p, 'dish', L))}</span>` : ''}${p.appeal ? ` ${appealBadge(p, 'food', L)}` : ''}${star}</span><span class="chev" aria-hidden="true">›</span>
        </button>`;
}

/**
 * A dish with no shop yet (to_try): opens its sheet (data-action="dish-sheet").
 * @param {import('../data.js').FoodCity} c
 * @param {{ id: string, dish: Record<string, string> }} d
 * @param {import('../lang.js').Lang} L
 * @returns {string}
 */
function dishRow(c, d, L) {
  return `<button class="phrase-row" data-action="dish-sheet" data-city="${esc(c.city_en)}" data-id="${esc(d.id)}">
          <span><span class="zh-inline" lang="zh-TW">${esc(d.dish.zh_TW)}</span>${L === 'zh_TW' ? '' : ` <span class="muted small">${esc(localized(d, 'dish', L))}</span>`} <span class="badge warm">${tr(L, 'shopTbd')}</span></span><span class="chev" aria-hidden="true">›</span>
        </button>`;
}

/**
 * The kind filter chips that have something to show in these cities: 'all', 'local' (local picks or dishes to
 * try), then each of FOOD_KINDS with a pick that is not local.
 * @param {import('../data.js').FoodCity[]} cities
 * @returns {string[]}
 */
export function foodFilters(cities) {
  const has = k => cities.some(c => (k === 'local'
    ? c.picks.some(p => p.local) || (c.to_try || []).length
    : c.picks.some(p => p.kind === k && !p.local)));
  return ['all', ...['local', ...FOOD_KINDS].filter(has)];
}

/** Lower case, full-width folded, accents dropped: "Bœuf" and "boeuf" match, so do "ＡＢ" and "ab". */
const fold = v => String(v ?? '').normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/œ/g, 'oe').toLowerCase();

/**
 * Picks and dishes to try that match a search and a kind, city by city (cities with none are left out).
 * The search looks in the shop's name, the dish and hint in every language, the city and the kind's label in
 * the UI language; every word typed must be found. kind 'all' keeps every kind; 'local' keeps local picks and
 * the dishes to try; any other kind keeps its picks that are not local (as the groups of renderFoodSection).
 * @param {import('../data.js').FoodCity[]} cities
 * @param {string} query
 * @param {string} kind  a foodFilters() entry
 * @param {import('../lang.js').Lang} L
 * @returns {{ city: import('../data.js').FoodCity, picks: import('../data.js').FoodPick[], dishes: any[] }[]}
 */
export function matchFood(cities, query, kind, L) {
  const words = fold(query).split(/\s+/).filter(Boolean);
  const text = parts => fold(parts.flatMap(v => (v && typeof v === 'object' ? Object.values(v) : [v])).join(' '));
  const hit = hay => words.every(w => hay.includes(w));
  return cities.map(c => {
    const where = [c.city_en, c.city_zh, c.city_fr];
    const local = c.local_label ? localized(c, 'local_label', L) : tr(L, 'food.local');
    const picks = c.picks.filter(p => (kind === 'all' || (kind === 'local' ? p.local : p.kind === kind && !p.local))
      && hit(text([p.name, p.dish, p.hint, ...where, p.local ? local : tr(L, `food.${p.kind}`)])));
    const dishes = kind === 'all' || kind === 'local'
      ? (c.to_try || []).filter(d => hit(text([d.dish, ...where, local]))) : [];
    return { city: c, picks, dishes };
  }).filter(m => m.picks.length || m.dishes.length);
}

/**
 * Explore's food browser: a search field (data-input="food-search") and kind chips (data-action="food-kind"
 * data-kind, aria-pressed on the chosen one) over #food-results. main.js redraws only #food-results while the
 * traveler types, so the field keeps focus (and an IME its composition).
 * @param {import('../state.js').AppState} s
 * @returns {string}
 */
export function renderFoodBrowse(s) {
  const L = s.lang;
  const cities = foodCities(s);
  if (!cities.length) return '';
  const filters = foodFilters(cities);
  const kind = filters.includes(s.foodKind) ? s.foodKind : 'all';
  const label = k => (k === 'all' ? tr(L, 'foodBrowse.allKinds') : k === 'local' ? tr(L, 'food.local') : tr(L, `food.${k}`));
  return `<section class="food-browse" aria-labelledby="food-title">
    <h2 id="food-title">🍜 ${tr(L, 'foodBrowse.title')}</h2>
    <input type="search" data-input="food-search" value="${esc(s.foodQuery || '')}" placeholder="${esc(tr(L, 'foodBrowse.searchPh'))}"
      aria-label="${esc(tr(L, 'foodBrowse.search'))}" autocomplete="off" enterkeyhint="search">
    <div class="chips" role="group" aria-label="${esc(tr(L, 'foodBrowse.kinds'))}">${filters.map(k =>
      `<button class="chip ${k === kind ? 'on' : ''}" data-action="food-kind" data-kind="${esc(k)}" aria-pressed="${k === kind}">${esc(label(k))}</button>`).join('')}</div>
    <div id="food-results">${renderFoodResults(s)}</div>
    <p class="sr-status" id="food-status" role="status" aria-live="polite"></p>
  </section>`;
}

/**
 * What #food-results shows: with no search and kind 'all', the per-city blocks (renderFoodSection); else the
 * matches as one flat list, city by city, or a line saying nothing matches.
 * @param {import('../state.js').AppState} s
 * @returns {string}
 */
export function renderFoodResults(s) {
  const L = s.lang;
  const cities = foodCities(s);
  const kind = foodFilters(cities).includes(s.foodKind) ? s.foodKind : 'all';
  const query = s.foodQuery || '';
  if (!query.trim() && kind === 'all') return renderFoodSection(s);
  const found = matchFood(cities, query, kind, L);
  if (!found.length) return `<p class="muted">${tr(L, 'foodBrowse.none')}</p>`;
  return `<div class="card food-hits">${found.map(({ city, picks, dishes }) => `
    <div class="food-kind">${esc(localized(city, 'city', L))} <span class="count">${picks.length + dishes.length}</span></div>
    ${picks.map(p => pickRow(city, p, L, s.saved)).join('')}
    ${dishes.map(d => dishRow(city, d, L)).join('')}`).join('')}
  </div>`;
}

/**
 * How many rows #food-results lists for the screen-reader status: null when it shows the per-city blocks.
 * @param {import('../state.js').AppState} s
 * @returns {number|null}
 */
export function foodResultCount(s) {
  const cities = foodCities(s);
  const kind = foodFilters(cities).includes(s.foodKind) ? s.foodKind : 'all';
  const query = s.foodQuery || '';
  if (!query.trim() && kind === 'all') return null;
  return matchFood(cities, query, kind, s.lang).reduce((n, m) => n + m.picks.length + m.dishes.length, 0);
}

/**
 * Sheet body for one pick: name, kind, appeal badge, address (address_zh), hint, historical roots (heritage_note),
 * Navigate (Google Maps search), Show to driver, and "Ask AI about the menu" (data-action="ask-menu" data-city
 * data-id data-kind="pick"), and "Want to go" (saveButton, key foodKey(city_en, id)). The "no address" line shows
 * only for a pick without address_zh.
 * @param {import('../data.js').FoodCity} city
 * @param {import('../data.js').FoodPick} p
 * @param {import('../lang.js').Lang} L
 * @param {string[]} [saved]  the saved keys (AppState.saved)
 * @returns {string}
 */
export function foodSheet(city, p, L, saved = []) {
  const key = foodKey(city.city_en, p.id);
  const hint = localized(p, 'hint', L);
  return `
    <div class="big-name"><span lang="zh-TW">${esc(p.name)}</span> ${sayButton(p.name, L)}</div>
    ${p.dish ? `<div class="dish">${L === 'zh_TW' ? esc(p.dish.zh_TW) : `${esc(localized(p, 'dish', L))} (<span lang="zh-TW">${esc(p.dish.zh_TW)}</span>)`}</div>` : ''}
    <div class="muted">${esc(p.local ? localLabel(city, L) : tr(L, `food.${p.kind}`))} · ${esc(localized(city, 'city', L))}${p.appeal ? ` ${appealBadge(p, 'food', L)}` : ''}</div>
    ${p.address_zh ? `<p class="small">${tr(L, 'address')} <span lang="zh-TW">${esc(p.address_zh)}</span></p>` : ''}
    ${hint ? `<p>${esc(hint)}</p>` : ''}
    ${heritageNote(p, L)}
    <div class="row" style="margin-top:12px">
      <a class="btn primary" href="${esc(foodMapsLink(p, city))}" target="_blank" rel="noopener">${tr(L, 'navigate')}</a>
      <button class="btn" data-action="food-driver" data-city="${esc(city.city_en)}" data-id="${esc(p.id)}">${tr(L, 'driver')}</button>
      ${askMenuButton(city, p.id, 'pick', L)}
      ${saveButton(key, isSaved(saved, key), L)}
    </div>
    ${p.address_zh ? '' : `<p class="muted small">${tr(L, 'foodNoAddress')}</p>`}`;
}

/**
 * "Ask AI about the menu" button of a food sheet.
 * @param {import('../data.js').FoodCity} city
 * @param {string} id
 * @param {'pick'|'dish'} kind
 * @param {import('../lang.js').Lang} L
 * @returns {string}
 */
function askMenuButton(city, id, kind, L) {
  return `<button class="btn" data-action="ask-menu" data-city="${esc(city.city_en)}" data-id="${esc(id)}" data-kind="${kind}"><span aria-hidden="true">✦</span> ${tr(L, 'askMenu')}</button>`;
}

/**
 * What "Ask AI about the menu" tells the AI about a pick (data-kind="pick": its name, dish and hint) or a dish
 * with no shop chosen yet (data-kind="dish", a to_try entry: the dish only).
 * @param {import('../data.js').FoodCity[]|undefined} food
 * @param {string} city   city_en
 * @param {string} id
 * @param {string} kind   'pick' | 'dish'
 * @returns {import('../types.js').PhotoShop|null}  null when there is no such pick or dish
 */
export function menuShop(food, city, id, kind) {
  const c = foodFor(food, city);
  if (!c) return null;
  const where = { city_en: c.city_en, city_zh: c.city_zh, ...(c.city_fr ? { city_fr: c.city_fr } : {}) };
  if (kind === 'dish') {
    const d = (c.to_try || []).find(x => x.id === id);
    return d ? { ...where, dish: d.dish } : null;
  }
  const p = c.picks.find(x => x.id === id);
  if (!p) return null;
  return { ...where, name: p.name, ...(p.dish ? { dish: p.dish } : {}), ...(p.hint ? { hint: p.hint } : {}) };
}

/**
 * Sheet body after "Ask AI about the menu" copied its prompt: whether it was copied, the next steps, links to AI
 * chats, and the prompt itself (to select by hand when copying failed).
 * @param {string} prompt
 * @param {boolean} copied
 * @param {import('../lang.js').Lang} L
 * @returns {string}
 */
export function menuPromptSheet(prompt, copied, L) {
  return `
    ${copied ? `<p class="small">${tr(L, 'copied')}</p>` : `<p class="small muted">${tr(L, 'copyFailPreview')}</p>`}
    <p class="small">${tr(L, 'menuSteps')}</p>
    ${aiLinks(L)}
    <pre class="prompt">${esc(prompt)}</pre>`;
}

/**
 * Markup for the "Show to driver" big card of a pick: its name and Chinese address (the city when it has none),
 * the request, and an English gloss, each with its lang attribute (the UI around them may be English).
 * @param {import('../data.js').FoodCity} city
 * @param {import('../data.js').FoodPick} p
 * @returns {string}
 */
export function foodDriverCard(city, p) {
  return `<div class="big" lang="zh-TW">${esc(p.name)}</div>
    <div class="mid" lang="zh-TW">${esc(p.address_zh || city.city_zh)}</div>
    <div class="mid" lang="zh-TW">請帶我到這裡，謝謝。</div>
    <div class="hint" lang="en">"Please take me here, thank you."</div>`;
}

/**
 * What the pick's driver card's 🔊 reads aloud: the shop's name, then its address or else its city (a pause between).
 * @param {import('../data.js').FoodCity} city
 * @param {import('../data.js').FoodPick} p
 * @returns {string}
 */
export function foodDriverSay(city, p) {
  return [p.name, p.address_zh || city.city_zh].filter(Boolean).join('，');
}

/**
 * Sheet for a dish with no shop chosen yet: Navigate searches Google Maps for the dish in that city;
 * "Ask AI about the menu" (data-action="ask-menu" data-kind="dish") for when a shop is found.
 * @param {import('../data.js').FoodCity} city
 * @param {{ id: string, dish: { en: string, zh_TW: string } }} d
 * @param {import('../lang.js').Lang} L
 * @returns {string}
 */
export function dishSheet(city, d, L) {
  const q = encodeURIComponent(`${d.dish.zh_TW} ${city.city_zh}`);
  return `
    <div class="big-name"><span lang="zh-TW">${esc(d.dish.zh_TW)}</span> ${sayButton(d.dish.zh_TW, L)}</div>
    ${L === 'zh_TW' ? '' : `<div class="dish">${esc(localized(d, 'dish', L))}</div>`}
    <div class="muted">${esc(localLabel(city, L))} · ${esc(localized(city, 'city', L))}</div>
    <p>${tr(L, 'shopTbdIntro')}</p>
    <div class="row">
      <a class="btn primary" href="https://www.google.com/maps/search/?api=1&query=${q}" target="_blank" rel="noopener">${tr(L, 'findNearby')}</a>
      ${askMenuButton(city, d.id, 'dish', L)}
    </div>`;
}

/**
 * Label of the local-specialties group, e.g. "Tainan specialties" / "台南特色".
 * @param {import('../data.js').FoodCity} city
 * @param {import('../lang.js').Lang} L
 * @returns {string}
 */
function localLabel(city, L) {
  return city.local_label ? localized(city, 'local_label', L) : tr(L, 'food.local');
}

/**
 * Find a pick by city and id.
 * @param {import('../data.js').FoodCity[]|undefined} food
 * @param {string} city
 * @param {string} id
 * @returns {{ city: import('../data.js').FoodCity, pick: import('../data.js').FoodPick }|null}
 */
export function findPick(food, city, id) {
  const c = foodFor(food, city);
  const pick = c && c.picks.find(p => p.id === id);
  return pick ? { city: c, pick } : null;
}
