// Explore's filters (app/js/filter.js), the map's points (app/js/mapview.js) and the filter panel in Explore.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { state } from '../../app/js/state.js';
import { PLACE_GROUPS, FOOD_GROUPS, ERA_FILTERS, APPEAL_FILTERS, AREA_MODES, RADII, FILTER_DIMS, emptyFilters, toggleChip,
  activeCount, areaCenter, validLatLng, parsePin, placeMatches, filterPlaces, pickMatches, inFoodGroup, filterFood,
  mappableFood } from '../../app/js/filter.js';
import { mapPoints, fitTarget, flightOptions, TAIWAN_VIEW, MARKER } from '../../app/js/mapview.js';
import { ERA_KEYS } from '../../app/js/timeline.js';
import { km } from '../../app/js/geo.js';
import { FOOD_KINDS } from '../../app/js/views/food.js';
import { renderExplore, renderFilterPanel, renderExploreNotes, renderExploreResults, renderMapCount, explorePlaces,
  exploreFood } from '../../app/js/views/explore.js';
import { tr, LANGS } from '../../app/js/lang.js';
import { guidebook, places, chihkan, tainanStation } from '../fixtures.js';

state.data = guidebook;
const food = guidebook.food;
const F = (over = {}) => ({ ...emptyFilters(), ...over });
const s = (over = {}) => ({ ...state, data: guidebook, log: [], trip: null, pos: null, lang: 'en', exploreCity: 'all',
  exploreView: 'all', foodQuery: '', foodKind: 'all', filters: emptyFilters(), filterOpen: false, exploreLayout: 'list', ...over });
const ids = list => list.map(p => p.id).sort();
const pickIds = cities => cities.flatMap(c => c.picks.map(p => `${c.city_en}/${p.id}`)).sort();
const allPickIds = pickIds(food);
const schema = JSON.parse(readFileSync(new URL('../../schema/attraction.schema.json', import.meta.url), 'utf8'));
const findEnum = (o, key) => {
  if (!o || typeof o !== 'object') return null;
  if (o[key]?.enum) return o[key].enum;
  for (const v of Object.values(o)) { const r = findEnum(v, key); if (r) return r; }
  return null;
};

/** A food city of one hand-made pick, for the fields no real pick has yet (coordinates, vegetarian, eras). */
const oneCity = (pick, extra = {}) => [{ city_en: 'Tainan City', city_zh: '臺南市', picks: [{ id: 'x', name: '測試', kind: 'taiwanese', ...pick }], ...extra }];

// ---------- Groups ----------

test('kind of place: the four groups cover every schema category exactly once', () => {
  const cats = Object.values(PLACE_GROUPS).flat();
  assert.deepEqual([...cats].sort(), [...findEnum(schema, 'category')].sort());
  assert.equal(new Set(cats).size, cats.length);
  assert.deepEqual(Object.keys(PLACE_GROUPS), ['historical', 'culture', 'temple', 'nature']);
  assert.deepEqual(PLACE_GROUPS.temple, ['temple_shrine']);
  assert.deepEqual(PLACE_GROUPS.nature, ['natural_cultural_landscape']);
});

test('kind of food: the groups cover every FOOD_KINDS kind and local specialties exactly once', () => {
  const kinds = Object.values(FOOD_GROUPS).flat();
  assert.deepEqual([...kinds].sort(), [...FOOD_KINDS, 'local'].sort());
  assert.equal(new Set(kinds).size, kinds.length);
  assert.deepEqual(Object.keys(FOOD_GROUPS), ['street', 'restaurant', 'sweets_drinks']);
});

test('era chips are the schema eras (ERA_KEYS) in their order; appeal and area choices are fixed', () => {
  assert.deepEqual([...ERA_FILTERS], Object.values(ERA_KEYS));
  assert.deepEqual([...findEnum(schema, 'eras') || schema.properties?.eras?.items?.enum || Object.keys(ERA_KEYS)].sort(), Object.keys(ERA_KEYS).sort());
  assert.deepEqual([...APPEAL_FILTERS], ['heritage', 'pure']);
  assert.deepEqual([...AREA_MODES], ['all', 'gps', 'city', 'pin']);
  assert.deepEqual([...RADII], [1, 3, 5, 10, 25, 50]);
  assert.ok(RADII.includes(emptyFilters().radiusKm));
});

test('inFoodGroup: a local pick is street food only, whatever its kind', () => {
  assert.ok(inFoodGroup({ id: 'a', name: 'a', kind: 'taiwanese' }, 'street'));
  assert.ok(inFoodGroup({ id: 'a', name: 'a', kind: 'hotpot', local: true }, 'street'));
  assert.ok(!inFoodGroup({ id: 'a', name: 'a', kind: 'hotpot', local: true }, 'restaurant'));
  assert.ok(inFoodGroup({ id: 'a', name: 'a', kind: 'ramen' }, 'restaurant'));
  assert.ok(inFoodGroup({ id: 'a', name: 'a', kind: 'bar' }, 'sweets_drinks'));
  assert.ok(!inFoodGroup({ id: 'a', name: 'a', kind: 'bar' }, 'nope'));
});

// ---------- Chips and count ----------

test('toggleChip: on, off, in the fixed order; an unknown group or value changes nothing', () => {
  let f = toggleChip(emptyFilters(), 'cats', 'nature');
  f = toggleChip(f, 'cats', 'historical');
  assert.deepEqual(f.cats, ['historical', 'nature']);
  assert.deepEqual(toggleChip(f, 'cats', 'nature').cats, ['historical']);
  const before = emptyFilters();
  assert.equal(toggleChip(before, 'cats', 'pizza'), before);
  assert.equal(toggleChip(before, 'colour', 'red'), before);
  assert.deepEqual(toggleChip(before, 'eras', 'qing').eras, ['qing']);
  assert.deepEqual(Object.keys(FILTER_DIMS), ['cats', 'foods', 'eras', 'appeal']);
});

test('activeCount: one per chip, one for vegetarian, one for an area other than all Taiwan', () => {
  assert.equal(activeCount(emptyFilters(), 'all'), 0);
  assert.equal(activeCount(F({ cats: ['temple', 'nature'], eras: ['qing'] }), 'all'), 3);
  assert.equal(activeCount(F({ veg: true, appeal: ['heritage'] }), 'all'), 2);
  assert.equal(activeCount(F(), 'Tainan City'), 1, 'a picked city is an area');
  assert.equal(activeCount(F({ area: 'pin' }), 'all'), 1);
});

// ---------- Places ----------

test('no filter keeps every place in its order', () => {
  assert.deepEqual(filterPlaces(places, emptyFilters(), 'all', null), places);
});

test('kind of place: chips in one group add up; a place passes on its category', () => {
  const temples = filterPlaces(places, F({ cats: ['temple'] }), 'all', null);
  assert.ok(temples.length > 0);
  assert.ok(temples.every(p => p.category === 'temple_shrine'));
  assert.deepEqual(ids(temples), ids(places.filter(p => p.category === 'temple_shrine')));
  const both = filterPlaces(places, F({ cats: ['temple', 'nature'] }), 'all', null);
  assert.deepEqual(ids(both), ids(places.filter(p => ['temple_shrine', 'natural_cultural_landscape'].includes(p.category))));
  const hist = filterPlaces(places, F({ cats: ['historical'] }), 'all', null);
  assert.ok(hist.every(p => PLACE_GROUPS.historical.includes(p.category)));
});

test('era: a place passes when one of its eras is chosen; groups combine with AND', () => {
  for (const [name, key] of Object.entries(ERA_KEYS)) {
    const got = filterPlaces(places, F({ eras: [key] }), 'all', null);
    assert.deepEqual(ids(got), ids(places.filter(p => (p.eras || []).includes(name))), key);
  }
  const qingTemples = filterPlaces(places, F({ eras: ['qing'], cats: ['temple'] }), 'all', null);
  assert.ok(qingTemples.every(p => p.category === 'temple_shrine' && p.eras.includes('Qing Dynasty (1683–1895)')));
});

test('appeal: heritage or pure, as the place says', () => {
  const heritage = filterPlaces(places, F({ appeal: ['heritage'] }), 'all', null);
  assert.deepEqual(ids(heritage), ids(places.filter(p => p.appeal === 'heritage')));
  const both = filterPlaces(places, F({ appeal: ['heritage', 'pure'] }), 'all', null);
  assert.deepEqual(ids(both), ids(places.filter(p => p.appeal === 'heritage' || p.appeal === 'pure')));
});

test('city and district: the city chip, then a district of it in city mode', () => {
  const tainan = filterPlaces(places, F({ area: 'city' }), 'Tainan City', null);
  assert.ok(tainan.length > 1);
  assert.ok(tainan.every(p => p.location.city_en === 'Tainan City'));
  const district = chihkan.location.district_en;
  const inDistrict = filterPlaces(places, F({ area: 'city', district }), 'Tainan City', null);
  assert.ok(inDistrict.some(p => p.id === chihkan.id));
  assert.ok(inDistrict.every(p => p.location.district_en === district && p.location.city_en === 'Tainan City'));
  // a district left over from city mode does nothing in another mode
  assert.deepEqual(filterPlaces(places, F({ district }), 'Tainan City', null), tainan);
});

test('near me: only places within the radius of the GPS position; a picked city is not a point', () => {
  for (const r of [1, 3, 10]) {
    const got = filterPlaces(places, F({ area: 'gps', radiusKm: r }), 'all', tainanStation);
    assert.deepEqual(ids(got), ids(places.filter(p => km(tainanStation, p.location.coordinates) <= r)), `${r} km`);
  }
  assert.ok(filterPlaces(places, F({ area: 'gps', radiusKm: 3 }), 'all', tainanStation).some(p => p.id === chihkan.id));
  const picked = { lat: 23, lng: 120.2, source: 'pick', label: 'Tainan City', city: 'Tainan City' };
  assert.equal(areaCenter(F({ area: 'gps' }), picked), null);
  assert.equal(filterPlaces(places, F({ area: 'gps', radiusKm: 1 }), 'all', picked).length, places.length, 'not limited until GPS');
  assert.equal(filterPlaces(places, F({ area: 'gps', radiusKm: 1 }), 'all', null).length, places.length);
});

test('custom pin: the radius is measured from the pin, whatever the GPS says', () => {
  const pin = { lat: chihkan.location.coordinates.lat, lng: chihkan.location.coordinates.lng };
  const got = filterPlaces(places, F({ area: 'pin', pin, radiusKm: 5 }), 'all', null);
  assert.ok(got.some(p => p.id === chihkan.id));
  assert.ok(got.every(p => km(pin, p.location.coordinates) <= 5));
  assert.deepEqual(areaCenter(F({ area: 'pin', pin }), tainanStation), pin);
  assert.equal(areaCenter(F({ area: 'pin', pin: null }), tainanStation), null);
  assert.equal(areaCenter(F({ area: 'all', pin }), tainanStation), null, 'a pin counts only in pin mode');
  assert.equal(placeMatches(chihkan, F({ area: 'pin', pin: { lat: 25.03, lng: 121.56 }, radiusKm: 1 }), 'all', { lat: 25.03, lng: 121.56 }), false);
});

// ---------- Food ----------

test('no filter returns the same food cities (the per-city blocks are unchanged)', () => {
  const got = filterFood(food, emptyFilters(), 'all', null);
  assert.equal(got.length, food.length);
  got.forEach((c, i) => assert.equal(c, food[i]));
  assert.deepEqual(filterFood(food, emptyFilters(), 'Tainan City', null).map(c => c.city_en), ['Tainan City']);
});

test('kind of food: street food is local picks and Taiwanese; restaurants, sweets & drinks by kind', () => {
  const street = filterFood(food, F({ foods: ['street'] }), 'all', null);
  assert.ok(street.length > 0);
  for (const c of street) for (const p of c.picks) assert.ok(p.local || p.kind === 'taiwanese', p.id);
  const want = food.flatMap(c => c.picks.filter(p => p.local || p.kind === 'taiwanese').map(p => `${c.city_en}/${p.id}`)).sort();
  assert.deepEqual(pickIds(street), want);
  const sweets = filterFood(food, F({ foods: ['sweets_drinks'] }), 'all', null);
  for (const c of sweets) for (const p of c.picks) assert.ok(!p.local && ['sweets', 'drinks', 'bar'].includes(p.kind), p.id);
  const two = filterFood(food, F({ foods: ['restaurant', 'sweets_drinks'] }), 'all', null);
  assert.equal(pickIds(two).length, food.reduce((n, c) => n + c.picks.filter(p => !p.local && [...FOOD_GROUPS.restaurant, ...FOOD_GROUPS.sweets_drinks].includes(p.kind)).length, 0));
  // dishes to try are local specialties: kept with street food, not with restaurants
  assert.ok(street.some(c => (c.to_try || []).length) === food.some(c => (c.to_try || []).length));
  assert.ok(filterFood(food, F({ foods: ['restaurant'] }), 'all', null).every(c => !(c.to_try || []).length));
});

test('vegetarian: only picks marked vegetarian: true; nothing is guessed from the dish', () => {
  const real = filterFood(food, F({ veg: true }), 'all', null);
  assert.deepEqual(pickIds(real), food.flatMap(c => c.picks.filter(p => p.vegetarian === true).map(p => `${c.city_en}/${p.id}`)).sort());
  assert.equal(pickMatches({ id: 'v', name: '素食', kind: 'taiwanese', dish: { en: 'vegetarian noodles', zh_TW: '素麵' } }, F({ veg: true }), null), false);
  assert.equal(pickMatches({ id: 'v', name: 'v', kind: 'taiwanese', vegetarian: 'yes' }, F({ veg: true }), null), false);
  assert.equal(pickMatches({ id: 'v', name: 'v', kind: 'taiwanese', vegetarian: true }, F({ veg: true }), null), true);
  assert.ok(filterFood(food, F({ veg: true }), 'all', null).every(c => !(c.to_try || []).length), 'a dish to try has no flag');
});

test('era: food without eras is not filtered by it; a pick with eras must share one', () => {
  assert.deepEqual(pickIds(filterFood(food, F({ eras: ['qing'] }), 'all', null)), allPickIds);
  assert.equal(pickMatches({ id: 'a', name: 'a', kind: 'taiwanese', eras: ['Japanese Colonial Era (1895–1945)'] }, F({ eras: ['qing'] }), null), false);
  assert.equal(pickMatches({ id: 'a', name: 'a', kind: 'taiwanese', eras: ['Qing Dynasty (1683–1895)'] }, F({ eras: ['qing'] }), null), true);
});

test('appeal applies to picks as well', () => {
  const got = filterFood(food, F({ appeal: ['heritage'] }), 'all', null);
  assert.deepEqual(pickIds(got), food.flatMap(c => c.picks.filter(p => p.appeal === 'heritage').map(p => `${c.city_en}/${p.id}`)).sort());
});

test('radius: only picks with coordinates inside it; no coordinates, no dishes to try', () => {
  const center = { lat: 23, lng: 120.2 };
  const near = { lat: 23.001, lng: 120.2 };
  const far = { lat: 24, lng: 121 };
  const pinF = F({ area: 'pin', pin: center, radiusKm: 1 });
  assert.equal(pickMatches({ id: 'a', name: 'a', kind: 'taiwanese', coordinates: near }, pinF, center), true);
  assert.equal(pickMatches({ id: 'a', name: 'a', kind: 'taiwanese', coordinates: far }, pinF, center), false);
  assert.equal(pickMatches({ id: 'a', name: 'a', kind: 'taiwanese' }, pinF, center), false);
  const city = oneCity({ coordinates: near }, { to_try: [{ id: 'd', dish: { en: 'x', zh_TW: 'x' } }] });
  const got = filterFood(city, pinF, 'all', null);
  assert.equal(got[0].picks.length, 1);
  assert.deepEqual(got[0].to_try, []);
  // a real pick without coordinates is never inside a radius
  assert.deepEqual(filterFood(food, F({ area: 'gps', radiusKm: 50 }), 'all', tainanStation)
    .flatMap(c => c.picks).filter(p => !validLatLng(p.coordinates)), []);
  // in city mode a pick needs no coordinates
  assert.ok(filterFood(food, F({ area: 'city', district: 'West Central District' }), 'Tainan City', null).length === 1);
});

test('mappableFood: picks with coordinates only', () => {
  const at = { lat: 23, lng: 120.2 };
  assert.deepEqual(mappableFood(oneCity({ coordinates: at })).map(m => m.at), [at]);
  assert.deepEqual(mappableFood(oneCity({})), []);
  assert.deepEqual(mappableFood(oneCity({ coordinates: { lat: 'x', lng: 1 } })), []);
});

// ---------- Pins ----------

test('parsePin: two fields, or "lat, lng" in one; a bad or out-of-range value is null', () => {
  assert.deepEqual(parsePin('25.033', '121.5654'), { lat: 25.033, lng: 121.5654 });
  assert.deepEqual(parsePin('25.033, 121.5654'), { lat: 25.033, lng: 121.5654 });
  assert.deepEqual(parsePin(' 25.033 121.5654 ', ''), { lat: 25.033, lng: 121.5654 });
  assert.deepEqual(parsePin('25.0330123456', '121.1'), { lat: 25.033012, lng: 121.1 });
  assert.deepEqual(parsePin('-33.9', '+151.2'), { lat: -33.9, lng: 151.2 });
  for (const [a, b] of [['', ''], ['abc', '121'], ['95', '121'], ['25', '190'], ['25'], ['1e3', '2'], ['25,1', '121,2']]) {
    assert.equal(parsePin(a, b), null, `${a} | ${b}`);
  }
  assert.equal(validLatLng({ lat: NaN, lng: 1 }), null);
  assert.equal(validLatLng(null), null);
});

// ---------- Map points ----------

test('mapPoints: places as jade markers, picks with coordinates as amber; the fit key ignores the pin', () => {
  const name = p => p.name.en;
  const opts = { center: null, radiusKm: 5, pinMode: false, area: 'all', city: 'all', district: '', name };
  const pts = mapPoints(places.slice(0, 3), oneCity({ coordinates: { lat: 23, lng: 120.2 } }), opts);
  assert.deepEqual(pts.places.map(p => p.id), places.slice(0, 3).map(p => p.id));
  assert.deepEqual(pts.places[0].at, places[0].location.coordinates);
  assert.equal(pts.places[0].name, places[0].name.en);
  assert.deepEqual(pts.food, [{ city: 'Tainan City', id: 'x', name: '測試', at: { lat: 23, lng: 120.2 } }]);
  const a = mapPoints([], [], { ...opts, area: 'pin', center: { lat: 23, lng: 120 }, pinMode: true });
  const b = mapPoints([], [], { ...opts, area: 'pin', center: { lat: 24, lng: 121 }, pinMode: true });
  assert.equal(a.fitKey, b.fitKey, 'moving the pin keeps the view');
  assert.notEqual(a.fitKey, mapPoints([], [], { ...opts, area: 'pin', radiusKm: 10, center: { lat: 23, lng: 120 } }).fitKey);
  assert.notEqual(mapPoints([], [], opts).fitKey, mapPoints([], [], { ...opts, area: 'city', city: 'Tainan City' }).fitKey);
  assert.ok(Math.abs(TAIWAN_VIEW.center.lat - 23.7) < 1);
  assert.deepEqual(Object.keys(MARKER), ['place', 'food', 'pin']);
});

// ---------- Explore ----------

test('Explore: the filter bar, closed panel, no count and no Reset by default; List pressed', () => {
  const html = renderExplore(s());
  assert.match(html, /data-action="filter-toggle" aria-expanded="false" aria-controls="filter-panel">☰ Filters<\/button>/);
  assert.ok(!html.includes('data-action="filter-reset"'));
  assert.ok(!html.includes('data-action="filter-chip"'));
  assert.match(html, /data-action="explore-layout" data-layout="list" aria-pressed="true"/);
  assert.ok(!html.includes('id="explore-map"'));
  assert.ok(html.includes('<div id="explore-results">'));
  assert.equal(renderFilterPanel(s()), '');
});

test('Explore: the open panel has every chip, each with aria-pressed; the badge counts what is on', () => {
  const html = renderExplore(s({ filterOpen: true, filters: F({ cats: ['temple'], eras: ['qing'] }) }));
  assert.match(html, /aria-expanded="true"/);
  assert.match(html, /☰ Filters <span class="count">2<\/span>/);
  assert.ok(html.includes('data-action="filter-reset"'));
  const chips = [...html.matchAll(/data-action="filter-chip" data-dim="(\w+)" data-value="([\w-]+)" aria-pressed="(true|false)"/g)];
  assert.equal(chips.length, Object.keys(PLACE_GROUPS).length + Object.keys(FOOD_GROUPS).length + APPEAL_FILTERS.length + ERA_FILTERS.length);
  assert.deepEqual(chips.filter(m => m[3] === 'true').map(m => `${m[1]}:${m[2]}`), ['cats:temple', 'eras:qing']);
  assert.match(html, /data-action="filter-veg" aria-pressed="false"/);
  assert.equal((html.match(/data-action="area-mode"/g) || []).length, AREA_MODES.length);
  assert.match(html, /data-mode="all" aria-pressed="true"/);
  // the Places switch hides the food chips, the Food switch the kind of place chips
  assert.ok(!renderFilterPanel(s({ filterOpen: true, exploreView: 'places' })).includes('data-dim="foods"'));
  assert.ok(!renderFilterPanel(s({ filterOpen: true, exploreView: 'food' })).includes('data-dim="cats"'));
});

test('Explore: the panel\'s labels are in every UI language', () => {
  for (const L of LANGS) {
    const html = renderFilterPanel(s({ lang: L, filterOpen: true }));
    for (const key of ['area.title', 'area.all', 'area.gps', 'area.city', 'area.pin', 'filter.cats', 'filter.place.historical',
      'filter.place.culture', 'filter.place.temple', 'filter.place.nature', 'filter.foods', 'filter.food.street', 'filter.food.restaurant',
      'filter.food.sweets_drinks', 'filter.veg', 'filter.eras', 'filter.appeal']) {
      assert.notEqual(tr(L, key), key, `${L} ${key}`);
      assert.ok(html.includes(tr(L, key).replace(/&/g, '&amp;')), `${L} ${key}`);
    }
  }
  assert.equal(tr('en', 'filter.food.street'), 'Street food');
  assert.equal(tr('zh_TW', 'area.all'), '全台灣');
  assert.equal(tr('fr', 'area.gps'), 'Près de moi');
});

test('Explore: the area details follow the mode (radius, pin form, district picker)', () => {
  const gps = renderFilterPanel(s({ filterOpen: true, filters: F({ area: 'gps', radiusKm: 10 }) }));
  assert.equal((gps.match(/data-action="radius-km"/g) || []).length, RADII.length);
  assert.match(gps, /data-km="10" aria-pressed="true">10 km/);
  assert.ok(!gps.includes('data-form="pin"'));
  const pin = renderFilterPanel(s({ filterOpen: true, filters: F({ area: 'pin', pin: { lat: 25.03, lng: 121.56 } }) }));
  assert.match(pin, /<form class="pin-form" data-form="pin">/);
  assert.match(pin, /name="lat"[^>]*value="25.03"/);
  assert.match(pin, /name="lng"[^>]*value="121.56"/);
  const noCity = renderFilterPanel(s({ filterOpen: true, filters: F({ area: 'city' }) }));
  assert.ok(noCity.includes(tr('en', 'area.chooseCity')));
  const city = renderFilterPanel(s({ filterOpen: true, exploreCity: 'Tainan City', filters: F({ area: 'city', district: chihkan.location.district_en }) }));
  assert.match(city, /<select data-change="district">/);
  assert.ok(city.includes(`<option value="${chihkan.location.district_en}" selected>`));
});

test('Explore: the city chips show in All Taiwan and City modes, not around a point', () => {
  assert.ok(renderExplore(s({ filters: F({ area: 'city' }), exploreCity: 'Tainan City' })).includes('data-action="city"'));
  assert.ok(!renderExplore(s({ filters: F({ area: 'gps' }) })).includes('data-action="city"'));
  assert.ok(!renderExplore(s({ filters: F({ area: 'pin' }) })).includes('data-action="city"'));
});

test('Explore: the notes say what a filter cannot cover', () => {
  assert.equal(renderExploreNotes(s()), '');
  assert.ok(renderExploreNotes(s({ filters: F({ area: 'gps' }) })).includes(tr('en', 'area.noGps')));
  assert.ok(renderExploreNotes(s({ filters: F({ area: 'pin' }) })).includes(tr('en', 'area.noPin')));
  const gps = renderExploreNotes(s({ pos: tainanStation, filters: F({ area: 'gps' }) }));
  assert.ok(gps.includes(tr('en', 'area.foodNote')));
  assert.ok(!renderExploreNotes(s({ pos: tainanStation, exploreView: 'places', filters: F({ area: 'gps' }) })).includes(tr('en', 'area.foodNote')));
  assert.ok(renderExploreNotes(s({ filters: F({ eras: ['qing'] }) })).includes(tr('en', 'filter.eraFoodNote')));
  assert.ok(renderExploreNotes(s({ filters: F({ veg: true }) })).includes(tr('en', 'filter.vegNote')));
});

test('Explore: the cards and food follow the filters; an empty result says so', () => {
  const temples = explorePlaces(s({ filters: F({ cats: ['temple'] }) }));
  assert.deepEqual(ids(temples), ids(places.filter(p => p.category === 'temple_shrine')));
  const html = renderExploreResults(s({ exploreView: 'places', filters: F({ cats: ['temple'] }) }));
  assert.equal((html.match(/class="card" href="#\/place\//g) || []).length, temples.length);
  const none = renderExploreResults(s({ filters: F({ area: 'pin', pin: { lat: 0, lng: 0 }, radiusKm: 1 }) }));
  assert.ok(none.includes(tr('en', 'filter.noPlaces')));
  assert.ok(none.includes(tr('en', 'foodBrowse.none')), 'food left out entirely: said, not a silent gap');
  assert.deepEqual(exploreFood(s({ filters: F({ foods: ['sweets_drinks'] }) })).flatMap(c => c.picks).filter(p => p.local || !FOOD_GROUPS.sweets_drinks.includes(p.kind)), []);
});

test('Explore: in pin mode the cards are sorted by and show the distance from the pin', () => {
  const pin = { ...chihkan.location.coordinates };
  const st = s({ exploreView: 'places', filters: F({ area: 'pin', pin, radiusKm: 50 }) });
  const list = explorePlaces(st);
  assert.equal(list[0].id, chihkan.id);
  for (let i = 1; i < list.length; i++) assert.ok(km(pin, list[i - 1].location.coordinates) <= km(pin, list[i].location.coordinates));
  assert.match(renderExploreResults(st), /<b>0 m<\/b>/);
});

test('Explore: Map view has the map box and its legend; the box starts with a loading line', () => {
  const html = renderExplore(s({ exploreLayout: 'map' }));
  assert.match(html, /<div class="map-box" id="explore-map" role="region" aria-label="Map of the places shown"><p class="muted small">Loading the map…<\/p><\/div>/);
  assert.match(html, /class="swatch place"/);
  assert.match(html, /class="swatch food"/);
  assert.match(html, /data-layout="map" aria-pressed="true"/);
  assert.ok(renderExplore(s({ exploreLayout: 'map', filters: F({ area: 'pin' }) })).includes(tr('en', 'map.pinHint')));
});

test('Explore: the map legend counts the place and food markers mapPoints plots, and follows the filters', () => {
  for (const st of [s({ exploreLayout: 'map' }), s({ exploreLayout: 'map', filters: F({ area: 'pin', pin: { ...chihkan.location.coordinates }, radiusKm: 1 }) })]) {
    const pts = mapPoints(explorePlaces(st), exploreFood(st), { center: null, radiusKm: 1, pinMode: false, area: 'all', city: 'all', district: '', name: p => p.id });
    const line = tr('en', 'map.count', { places: pts.places.length, food: pts.food.length });
    assert.equal(renderMapCount(st), line);
    assert.ok(renderExplore(st).includes(`<span id="map-count">${line}</span>`));
  }
  const all = s({ exploreLayout: 'map' });
  assert.equal(explorePlaces(all).length, guidebook.places.length);
  for (const L of LANGS) assert.doesNotMatch(renderMapCount({ ...all, lang: L }), /\{/, L);
});

test('main.js redraws the map count when the pin moves, and toasts when a new service worker takes over', () => {
  const main = readFileSync(new URL('../../app/js/main.js', import.meta.url), 'utf8');
  assert.match(main, /function movePin[\s\S]*?\['map-count', renderMapCount\]/);
  assert.match(main, /controllerchange[\s\S]*?app\.updated/);
});

test('mapview.js does not load Leaflet at import, nor at boot: only main.js mountMap calls drawMap', () => {
  const src = readFileSync(new URL('../../app/js/mapview.js', import.meta.url), 'utf8');
  const top = src.replace(/(export )?(async )?function[\s\S]*?\n}\n/g, '');
  assert.ok(!/document\.|createElement/.test(top), 'no DOM at module level');
  assert.match(src, /integrity/);
  const main = readFileSync(new URL('../../app/js/main.js', import.meta.url), 'utf8');
  assert.match(main, /function mountMap\(\)[\s\S]*?isOffline\(\)[\s\S]*?map\.offline/);
  const index = readFileSync(new URL('../../app/index.html', import.meta.url), 'utf8');
  assert.ok(!/leaflet/i.test(index), 'index.html does not load Leaflet');
});

test('map zoom: fitTarget picks circle, markers or Taiwan; flightOptions flies unless motion is reduced', () => {
  const base = { places: [], food: [], center: null, radiusKm: 1, pinMode: false, fitKey: 'k' };
  assert.deepEqual(fitTarget(base), { kind: 'taiwan' });
  const at = { lat: 23, lng: 120.2 };
  assert.deepEqual(fitTarget({ ...base, places: [{ id: 'a', name: 'A', at }] }), { kind: 'markers', points: [[23, 120.2]] });
  assert.deepEqual(fitTarget({ ...base, center: at, radiusKm: 3 }), { kind: 'circle', at, meters: 6000 });
  const pad = { padding: [24, 24], maxZoom: 15 };
  const fly = flightOptions(false, pad);
  assert.ok(fly.duration > 0 && fly.easeLinearity && !('animate' in fly));
  assert.equal(flightOptions(true, pad).animate, false);
  assert.ok(!('duration' in flightOptions(true, pad)));
});

test('map zoom: updateMap flies only when the fit key changed; main.js keeps the live map element across renders', () => {
  const src = readFileSync(new URL('../../app/js/mapview.js', import.meta.url), 'utf8');
  assert.match(src, /export function updateMap[\s\S]*?pts\.fitKey !== lastFit[\s\S]*?fit\(L, pts\)/);
  assert.match(src, /prefers-reduced-motion: reduce/);
  assert.match(src, /flyToBounds/);
  const main = readFileSync(new URL('../../app/js/main.js', import.meta.url), 'utf8');
  assert.match(main, /liveMapElement\(\)[\s\S]*?replaceWith\(liveMap\)/);
  assert.match(main, /el === liveMapElement\(\)\) return updateMap/);
});

test('sw.js precaches filter.js and mapview.js', () => {
  const sw = readFileSync(new URL('../../app/sw.js', import.meta.url), 'utf8');
  assert.ok(sw.includes("'js/filter.js'") && sw.includes("'js/mapview.js'"));
  assert.ok(!/unpkg|leaflet/i.test(sw), 'Leaflet is never precached');
});
