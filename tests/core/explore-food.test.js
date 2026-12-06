// Explore: the Places / Food switch, and the food browser (search field and kind chips).
import test from 'node:test';
import assert from 'node:assert/strict';
import { state } from '../../app/js/state.js';
import { renderExplore } from '../../app/js/views/explore.js';
import { renderFoodBrowse, renderFoodResults, renderFoodSection, matchFood, foodFilters, foodResultCount, FOOD_KINDS } from '../../app/js/views/food.js';
import { guidebook } from '../fixtures.js';

state.data = guidebook;
const s = (over = {}) => ({ ...state, data: guidebook, log: [], trip: null, pos: null, lang: 'en', exploreCity: 'all',
  exploreView: 'all', foodQuery: '', foodKind: 'all', ...over });
const food = guidebook.food;
const pickCount = food.reduce((n, c) => n + c.picks.length, 0);
const rows = html => (html.match(/data-action="(food|dish)-sheet"/g) || []).length;

test('Explore switch: All shows places and food, Places only places, Food only food; the chosen one is pressed', () => {
  const all = renderExplore(s());
  assert.match(all, /<button class="on" data-action="explore-view" data-view="all" aria-pressed="true">/);
  assert.ok(all.includes('class="card" href="#/place/') && all.includes('data-input="food-search"'));
  const places = renderExplore(s({ exploreView: 'places' }));
  assert.ok(places.includes('class="card" href="#/place/'));
  assert.ok(!places.includes('data-input="food-search"') && !places.includes('food-sheet'));
  const onlyFood = renderExplore(s({ exploreView: 'food' }));
  assert.ok(!onlyFood.includes('class="card" href="#/place/'));
  assert.ok(onlyFood.includes('data-input="food-search"'));
  assert.match(onlyFood, /data-view="food" aria-pressed="true"/);
  assert.equal((onlyFood.match(/data-action="explore-view"/g) || []).length, 3);
});

test('food browser: with no search and kind All, the results are the per-city blocks as before', () => {
  assert.equal(renderFoodResults(s()), renderFoodSection(s()));
  assert.equal(foodResultCount(s()), null);
  const browse = renderFoodBrowse(s());
  assert.ok(browse.includes('<div id="food-results">'));
  assert.match(browse, /<button class="chip on" data-action="food-kind" data-kind="all" aria-pressed="true">/);
});

test('food filters: All, then only the kinds with picks in the cities shown', () => {
  const filters = foodFilters(food);
  assert.equal(filters[0], 'all');
  for (const k of filters.slice(1)) assert.ok(k === 'local' || FOOD_KINDS.includes(k), k);
  const newTaipei = food.filter(c => c.city_en === 'New Taipei City');
  for (const k of foodFilters(newTaipei).slice(1)) {
    assert.ok(newTaipei[0].picks.some(p => (k === 'local' ? p.local : p.kind === k && !p.local)), k);
  }
});

test('food kind: a kind chip lists that kind only, the same picks as its group in the per-city blocks', () => {
  for (const k of foodFilters(food).filter(k => k !== 'all' && k !== 'local')) {
    const want = food.reduce((n, c) => n + c.picks.filter(p => p.kind === k && !p.local).length, 0);
    assert.equal(rows(renderFoodResults(s({ foodKind: k }))), want, k);
    assert.equal(foodResultCount(s({ foodKind: k })), want, k);
  }
  const html = renderFoodBrowse(s({ foodKind: 'sweets' }));
  assert.match(html, /data-kind="sweets" aria-pressed="true"/);
});

test('food search: shop name, dish in any language, city; every word must match; accents and case ignored', () => {
  const pick = food.find(c => c.city_en === 'New Taipei City').picks.find(p => p.id === 'aba-taro-balls-lehua');
  const ids = q => matchFood(food, q, 'all', 'en').flatMap(m => m.picks.map(p => p.id));
  assert.ok(ids('阿爸').includes(pick.id), 'Chinese shop name');
  assert.ok(ids('TARO').includes(pick.id), 'English dish, any case');
  assert.ok(ids('芋圓').includes(pick.id), 'Chinese dish');
  assert.ok(ids('glace sesame').includes(pick.id), 'French dish, accents folded');
  assert.ok(ids('taro nouveau').includes(pick.id), 'French city name');
  assert.ok(!ids('taro tainan').includes(pick.id), 'every word must match');
  assert.deepEqual(ids('zzzz-nothing'), []);
  assert.ok(renderFoodResults(s({ foodQuery: 'zzzz-nothing' })).includes('No food picks match.'));
  assert.equal(foodResultCount(s({ foodQuery: 'zzzz-nothing' })), 0);
});

test('food search: limited to the city chip; an empty search with a kind lists them all', () => {
  const tainan = s({ exploreCity: 'Tainan City', foodQuery: ' ' });
  assert.equal(renderFoodResults(tainan), renderFoodSection(tainan), 'blank search is no search');
  const n = foodResultCount(s({ exploreCity: 'Tainan City', foodQuery: 'a' }));
  const all = foodResultCount(s({ foodQuery: 'a' }));
  assert.ok(n > 0 && n < all);
  assert.ok(pickCount > 0);
});

test('food search: a kind chip no longer offered in the city counts as All', () => {
  const kinds = foodFilters(food.filter(c => c.city_en === 'New Taipei City'));
  const missing = FOOD_KINDS.find(k => !kinds.includes(k));
  if (!missing) return;
  const html = renderFoodBrowse(s({ exploreCity: 'New Taipei City', foodKind: missing }));
  assert.match(html, /data-kind="all" aria-pressed="true"/);
});
