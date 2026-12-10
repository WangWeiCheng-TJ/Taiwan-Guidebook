// GPX export (app/js/gpx.js): a GPX 1.1 document of waypoints, XML-escaped, with real coordinates only; Explore's
// results or the "Want to go" list; the Export GPX button in the filter panel, and main.js downloading the file,
// driven in the fake browser.
import test from 'node:test';
import assert from 'node:assert/strict';
import { installDom, settle } from '../fake-dom.js';
import { guidebook, chihkan } from '../fixtures.js';

const dom = installDom({ hash: '#/explore', guidebook });
const { GPX_FILE, GPX_TYPE, GPX_SYM, xmlEsc, gpxDoc, placeWaypoint, foodWaypoint, buildExploreGpx, buildSavedGpx } =
  await import('../../app/js/gpx.js');
const { placeKey, foodKey } = await import('../../app/js/saved.js');
const { state } = await import('../../app/js/state.js');
const { tr } = await import('../../app/js/lang.js');
const { renderFilterPanel, exploreGpx, explorePlaces, exploreFood } = await import('../../app/js/views/explore.js');
const { mappableFood, emptyFilters } = await import('../../app/js/filter.js');
await import('../../app/js/main.js');
await settle();

const wpts = gpx => gpx.match(/<wpt [^>]*>[\s\S]*?<\/wpt>/g) || [];
const tainan = guidebook.food.find(c => c.picks.some(p => p.coordinates));
const pick = tainan.picks.find(p => p.coordinates);

/** A made-up place with every XML special character in its text. */
const nasty = {
  ...chihkan, id: 'nasty',
  name: { en: 'Tom & Jerry\'s <"Fort">', zh_TW: '湯姆&傑利', fr: 'Tom & Jerry' },
  summary: { en: 'a < b > c', zh_TW: '甲<乙', fr: 'x' },
};

test('gpxDoc: a GPX 1.1 document with the declaration, namespace and creator', () => {
  const gpx = gpxDoc([{ lat: 23.5, lng: 121.25, name: 'A', desc: 'B', sym: 'Restaurant' }]);
  assert.ok(gpx.startsWith('<?xml version="1.0" encoding="UTF-8"?>\n<gpx version="1.1" creator="Taiwan Guidebook" xmlns="http://www.topografix.com/GPX/1/1">'));
  assert.ok(gpx.trimEnd().endsWith('</gpx>'));
  assert.deepEqual(wpts(gpx), ['<wpt lat="23.5" lon="121.25"><name>A</name><desc>B</desc><sym>Restaurant</sym></wpt>']);
  // Tags balance
  for (const tag of ['gpx', 'wpt', 'name', 'desc', 'sym', 'metadata']) {
    assert.equal((gpx.match(new RegExp(`<${tag}[ >]`, 'g')) || []).length, (gpx.match(new RegExp(`</${tag}>`, 'g')) || []).length, tag);
  }
});

test('gpxDoc: no waypoints is still a valid, empty file; an empty desc is left out', () => {
  const gpx = gpxDoc([]);
  assert.match(gpx, /<gpx [^>]*>[\s\S]*<\/gpx>/);
  assert.equal(wpts(gpx).length, 0);
  assert.doesNotMatch(gpxDoc([{ lat: 1, lng: 2, name: 'n', desc: '', sym: 's' }]), /<desc>/);
});

test('xmlEsc escapes & < > " \' and drops control characters', () => {
  assert.equal(xmlEsc(`a&b<c>d"e'f`), 'a&amp;b&lt;c&gt;d&quot;e&apos;f');
  assert.equal(xmlEsc('&amp;'), '&amp;amp;', 'escaped once more, not left as is');
  assert.equal(xmlEsc('a\u0000b\u0007c\td\ne'), 'abc\td\ne');
  assert.equal(xmlEsc(null), '');
  assert.equal(xmlEsc(42), '42');
});

test('names and descriptions are escaped in the document', () => {
  const { gpx } = buildExploreGpx([nasty], [], 'en');
  assert.match(gpx, /<name>Tom &amp; Jerry&apos;s &lt;&quot;Fort&quot;&gt;<\/name>/);
  assert.match(gpx, /<desc>[^<]*a &lt; b &gt; c<\/desc>/);
  assert.doesNotMatch(gpx.replace(/&(amp|lt|gt|quot|apos);/g, ''), /&/, 'no bare ampersand');
  assert.match(buildExploreGpx([nasty], [], 'zh_TW').gpx, /<name>湯姆&amp;傑利<\/name>/);
});

test('placeWaypoint: the place\'s coordinates, name in the UI language, district and city first in desc', () => {
  const w = placeWaypoint(chihkan, 'en');
  assert.equal(w.lat, chihkan.location.coordinates.lat);
  assert.equal(w.lng, chihkan.location.coordinates.lng);
  assert.equal(w.name, chihkan.name.en);
  assert.equal(w.sym, GPX_SYM.place);
  assert.ok(w.desc.startsWith(`${chihkan.location.district_en}, ${chihkan.location.city_en}`));
  assert.equal(placeWaypoint(chihkan, 'zh_TW').name, chihkan.name.zh_TW);
  assert.equal(placeWaypoint({ ...chihkan, location: { ...chihkan.location, coordinates: { lat: NaN, lng: 1 } } }, 'en'), null);
});

test('foodWaypoint: the shop name, what to order and its Chinese address; none without coordinates', () => {
  const w = foodWaypoint(tainan, pick, 'en');
  assert.deepEqual([w.lat, w.lng], [pick.coordinates.lat, pick.coordinates.lng]);
  assert.equal(w.name, pick.name);
  assert.equal(w.sym, GPX_SYM.food);
  if (pick.address_zh) assert.ok(w.desc.includes(pick.address_zh));
  assert.equal(foodWaypoint(tainan, { ...pick, coordinates: undefined }, 'en'), null);
});

test('buildExploreGpx: every place, then the food picks with coordinates, at their positions', () => {
  const { gpx, count } = buildExploreGpx(guidebook.places, guidebook.food, 'en');
  const food = mappableFood(guidebook.food);
  assert.equal(count, guidebook.places.length + food.length);
  const list = wpts(gpx);
  assert.equal(list.length, count);
  const c = chihkan.location.coordinates;
  assert.ok(list.some(w => w.startsWith(`<wpt lat="${c.lat}" lon="${c.lng}">`)));
  assert.ok(list.every(w => /^<wpt lat="-?\d+(\.\d+)?" lon="-?\d+(\.\d+)?">/.test(w)));
  assert.equal(list.filter(w => w.includes('<sym>Restaurant</sym>')).length, food.length);
});

test('buildExploreGpx and buildSavedGpx: empty input gives a valid empty file', () => {
  for (const r of [buildExploreGpx([], [], 'en'), buildExploreGpx(undefined, undefined, 'en'),
    buildSavedGpx([], guidebook.places, guidebook.food, 'en'), buildSavedGpx(null, [], [], 'en')]) {
    assert.equal(r.count, 0);
    assert.match(r.gpx, /^<\?xml [\s\S]*<gpx [\s\S]*<\/gpx>\n$/);
  }
});

test('buildSavedGpx: the saved place and pick, in the order saved; unknown keys left out', () => {
  const keys = [foodKey(tainan.city_en, pick.id), 'place:no-such-place', placeKey(chihkan.id), 'food:Nowhere:x'];
  const { gpx, count } = buildSavedGpx(keys, guidebook.places, guidebook.food, 'en');
  assert.equal(count, 2);
  const list = wpts(gpx);
  assert.ok(list[0].includes('<sym>Restaurant</sym>'));
  assert.ok(list[1].includes(`<name>${xmlEsc(chihkan.name.en)}</name>`));
});

test('the filter panel has the Export GPX button with its hint, in every language', () => {
  for (const L of ['en', 'zh_TW', 'fr']) {
    const html = renderFilterPanel({ ...state, lang: L, filterOpen: true });
    assert.match(html, /data-action="export-gpx"/);
    assert.ok(html.includes(tr(L, 'gpx.export')), L);
    assert.ok(html.includes(tr(L, 'gpx.hint')), L);
  }
  assert.equal(tr('zh_TW', 'gpx.export'), '匯出 GPX');
  assert.equal(tr('fr', 'gpx.export'), 'Exporter GPX');
});

test('exploreGpx follows the Places / Food switch and the Saved toggle', () => {
  const s = { ...state, filters: emptyFilters(), exploreCity: 'all', pos: null, saved: [placeKey(chihkan.id)] };
  const places = explorePlaces(s).length;
  const food = mappableFood(exploreFood(s)).length;
  assert.equal(exploreGpx({ ...s, exploreView: 'all' }).count, places + food);
  assert.equal(exploreGpx({ ...s, exploreView: 'places' }).count, places);
  assert.equal(exploreGpx({ ...s, exploreView: 'food' }).count, food);
  assert.equal(exploreGpx({ ...s, filters: { ...emptyFilters(), saved: true } }).count, 1);
});

/** Click Export GPX with the download watched. */
async function exportGpx() {
  /** @type {Blob[]} */
  const downloads = [];
  const { createObjectURL, revokeObjectURL } = URL;
  URL.createObjectURL = b => { downloads.push(b); return 'blob:test'; };
  URL.revokeObjectURL = () => {};
  dom.view.listeners.click[0]({ target: dom.control({ action: 'export-gpx' }), preventDefault() {} });
  await settle();
  URL.createObjectURL = createObjectURL;
  URL.revokeObjectURL = revokeObjectURL;
  return downloads;
}

test('main.js: Export GPX downloads the file as GPX and says how many pins', async () => {
  state.filters = emptyFilters();
  state.exploreView = 'all';
  const downloads = await exportGpx();
  assert.equal(downloads.length, 1);
  assert.equal(downloads[0].type, GPX_TYPE);
  const text = await downloads[0].text();
  assert.match(text, /^<\?xml version="1\.0" encoding="UTF-8"\?>\n<gpx version="1\.1"/);
  assert.equal(dom.document.getElementById('toast').textContent, tr(state.lang, 'gpx.done', { n: wpts(text).length }));
  assert.equal(GPX_FILE, 'taiwan-guidebook.gpx');
});

test('main.js: nothing to export (Saved on, nothing saved) gives no file and a toast', async () => {
  state.saved = [];
  state.filters = { ...emptyFilters(), saved: true };
  const downloads = await exportGpx();
  assert.equal(downloads.length, 0);
  assert.equal(dom.document.getElementById('toast').textContent, tr(state.lang, 'gpx.none'));
  state.filters = emptyFilters();
});
