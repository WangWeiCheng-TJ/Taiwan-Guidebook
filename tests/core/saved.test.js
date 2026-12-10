// "Want to go" (app/js/saved.js): the keys, toggling and re-validation; the Save button on a place page and a
// food sheet; Explore's Saved toggle (list and map, places and food); the backup file carrying the keys (old files
// without them still import); and main.js persisting them under tg.saved.v1, driven in the fake browser.
import test from 'node:test';
import assert from 'node:assert/strict';
import { installDom, settle } from '../fake-dom.js';
import { guidebook, sampleLog } from '../fixtures.js';

const dom = installDom({ hash: '#/explore', guidebook });
dom.store.set('tg.saved.v1', JSON.stringify(['place:chihkan-tower', 'junk', 42, 'place:chihkan-tower']));

const { SAVED_KEY, SAVED_MAX, placeKey, foodKey, validKey, readSaved, isSaved, toggleSaved, mergeSaved } =
  await import('../../app/js/saved.js');
const { emptyFilters, filterPlaces, filterFood, activeCount, mappableFood } = await import('../../app/js/filter.js');
const { backupPayload, backupSaved, backupExtras } = await import('../../app/js/backup.js');
const { EXPORT_TYPE, mergeImport } = await import('../../app/js/triplog.js');
const { renderExplore, renderExploreResults, renderMapCount, renderExploreNotes, explorePlaces, exploreFood } =
  await import('../../app/js/views/explore.js');
const { renderPlace } = await import('../../app/js/views/place.js');
const { foodSheet } = await import('../../app/js/views/food.js');
const { foodFor } = await import('../../app/js/data.js');
const { tr } = await import('../../app/js/lang.js');
const { state } = await import('../../app/js/state.js');
await import('../../app/js/main.js');
await settle();

const places = guidebook.places;
const tainan = foodFor(guidebook.food, 'Tainan City');
const pick = tainan.picks[0];
const pickKey = foodKey('Tainan City', pick.id);
const vm = (over = {}) => ({ ...state, data: guidebook, filters: emptyFilters(), exploreCity: 'all', exploreView: 'all',
  exploreLayout: 'list', pos: null, saved: [], ...over });

// ---------- Pure logic ----------

test('keys: place:<id> and food:<city_en>:<id>; the storage key', () => {
  assert.equal(SAVED_KEY, 'tg.saved.v1');
  assert.equal(placeKey('chihkan-tower'), 'place:chihkan-tower');
  assert.equal(foodKey('Tainan City', 'a-xing'), 'food:Tainan City:a-xing');
  for (const k of ['place:x', 'food:Tainan City:a']) assert.ok(validKey(k), k);
  for (const k of ['place:', 'food:Tainan City', 'food::a', 'dish:x', '', 42, null, 'place:' + 'x'.repeat(300)]) assert.ok(!validKey(k), String(k));
});

test('toggleSaved adds at the end and removes; isSaved; a malformed key changes nothing', () => {
  let list = toggleSaved([], 'place:a');
  list = toggleSaved(list, 'food:Tainan City:b');
  assert.deepEqual(list, ['place:a', 'food:Tainan City:b']);
  assert.ok(isSaved(list, 'place:a'));
  assert.ok(!isSaved(list, 'place:z'));
  assert.ok(!isSaved(undefined, 'place:a'));
  const before = list;
  assert.deepEqual(toggleSaved(list, 'place:a'), ['food:Tainan City:b']);
  assert.deepEqual(before, ['place:a', 'food:Tainan City:b'], 'a new array: the old one is untouched');
  assert.deepEqual(toggleSaved(list, 'bogus'), list);
});

test('readSaved re-validates storage: known shapes only, each once, at most SAVED_MAX', () => {
  for (const junk of [null, 'place:a', { a: 1 }, 7]) assert.deepEqual(readSaved(junk), []);
  assert.deepEqual(readSaved(['place:a', 'place:a', 3, 'nope', 'food:X:y']), ['place:a', 'food:X:y']);
  const many = Array.from({ length: SAVED_MAX + 5 }, (_, i) => `place:p${i}`);
  assert.equal(readSaved(many).length, SAVED_MAX);
});

test('mergeSaved keeps the phone\'s order and adds the file\'s new keys after it, never removes', () => {
  assert.deepEqual(mergeSaved(['place:a', 'place:b'], ['place:b', 'food:X:c', 'junk']), ['place:a', 'place:b', 'food:X:c']);
  assert.deepEqual(mergeSaved(['place:a'], undefined), ['place:a']);
  assert.deepEqual(mergeSaved([], 'not an array'), []);
});

// ---------- Explore: the Saved filter, list and map ----------

test('filterPlaces and filterFood keep only saved ones when the Saved filter is on', () => {
  const f = { ...emptyFilters(), saved: true };
  const saved = [placeKey('chihkan-tower'), pickKey];
  assert.deepEqual(filterPlaces(places, f, 'all', null, saved).map(p => p.id), ['chihkan-tower']);
  assert.deepEqual(filterPlaces(places, emptyFilters(), 'all', null, saved), places, 'off: everything');
  const food = filterFood(guidebook.food, f, 'all', null, saved);
  assert.deepEqual(food.map(c => c.city_en), ['Tainan City']);
  assert.deepEqual(food[0].picks.map(p => p.id), [pick.id]);
  assert.deepEqual(food[0].to_try || [], [], 'a dish to try cannot be saved');
  assert.deepEqual(filterPlaces(places, f, 'all', null), [], 'on with nothing saved: nothing');
  assert.equal(activeCount(f, 'all'), 1, 'Saved counts on the Filters badge');
});

test('Explore: the Saved toggle is in the filter bar, pressed when on, with the number saved', () => {
  const off = renderExplore(vm({ saved: [placeKey('chihkan-tower')] }));
  assert.match(off, /<button class="btn small" data-action="filter-saved" aria-pressed="false"><span aria-hidden="true">☆<\/span> Saved <span class="count">1<\/span><\/button>/);
  const on = renderExplore(vm({ filters: { ...emptyFilters(), saved: true }, saved: [placeKey('chihkan-tower')], lang: 'zh_TW' }));
  assert.match(on, /class="btn small save-on" data-action="filter-saved" aria-pressed="true"><span aria-hidden="true">★<\/span> 想去清單/);
  assert.match(renderExplore(vm({ lang: 'fr' })), /data-action="filter-saved"[^>]*>.*Favoris/);
});

test('Explore with Saved on: only saved places and picks in the list, and on the map (Map view)', () => {
  const s = vm({ filters: { ...emptyFilters(), saved: true }, saved: [placeKey('chihkan-tower'), pickKey], exploreLayout: 'map' });
  assert.deepEqual(explorePlaces(s).map(p => p.id), ['chihkan-tower']);
  assert.deepEqual(exploreFood(s).flatMap(c => c.picks.map(p => p.id)), [pick.id]);
  const html = renderExploreResults(s);
  assert.match(html, /href="#\/place\/chihkan-tower"/);
  assert.equal((html.match(/class="card" href=/g) || []).length, 1);
  assert.match(html, /★ Saved/, 'the card says it is saved');
  assert.equal((html.match(/data-action="food-sheet"/g) || []).length, 1);
  const mapped = mappableFood(exploreFood(s)).length;
  assert.equal(renderMapCount(s), tr('en', 'map.count', { places: 1, food: mapped }));
  assert.match(renderExplore(s), /id="explore-map"/);
});

test('Explore with Saved on and nothing saved: a note says how to save', () => {
  const s = vm({ filters: { ...emptyFilters(), saved: true } });
  assert.match(renderExploreNotes(s), new RegExp(tr('en', 'saved.none').replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  assert.match(renderExploreResults(s), new RegExp(tr('en', 'filter.noPlaces')));
  assert.equal(renderExploreNotes(vm({ filters: { ...emptyFilters(), saved: true }, saved: ['place:x'] })), '');
});

// ---------- The Save button ----------

test('place page: a Save button with aria-pressed, ★ Saved when saved, in every language', () => {
  const off = renderPlace(vm(), 'chihkan-tower');
  assert.match(off, /<button class="btn" type="button" data-action="save" data-key="place:chihkan-tower" aria-pressed="false"><span aria-hidden="true">☆<\/span> Save<\/button>/);
  const on = renderPlace(vm({ saved: ['place:chihkan-tower'] }), 'chihkan-tower');
  assert.match(on, /class="btn save-on" type="button" data-action="save" data-key="place:chihkan-tower" aria-pressed="true"><span aria-hidden="true">★<\/span> Saved/);
  assert.match(renderPlace(vm({ lang: 'zh_TW' }), 'chihkan-tower'), /aria-pressed="false"><span aria-hidden="true">☆<\/span> 想去</);
  assert.match(renderPlace(vm({ lang: 'fr', saved: ['place:chihkan-tower'] }), 'chihkan-tower'), /★<\/span> Enregistré</);
  for (const L of ['en', 'zh_TW', 'fr']) {
    for (const k of ['saved.off', 'saved.on', 'saved.filter', 'saved.added', 'saved.removed', 'saved.none', 'saved.imported']) {
      assert.notEqual(tr(L, k), k, `${L} ${k}`);
    }
  }
});

test('food sheet: a Save button keyed by city and pick', () => {
  const key = pickKey.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  assert.match(foodSheet(tainan, pick, 'en'), new RegExp(`data-action="save" data-key="${key}" aria-pressed="false"`));
  assert.match(foodSheet(tainan, pick, 'en', [pickKey]), new RegExp(`class="btn save-on" type="button" data-action="save" data-key="${key}" aria-pressed="true"`));
});

// ---------- Backup ----------

test('backup round-trip: the file carries the saved keys, the other phone merges them', () => {
  const file = JSON.parse(JSON.stringify(backupPayload(sampleLog, new Date('2026-11-10T00:00:00Z'), { party: 2, saved: ['place:a', pickKey, 'junk'] })));
  assert.equal(file.type, EXPORT_TYPE);
  assert.equal(file.version, 2);
  assert.deepEqual(file.saved, ['place:a', pickKey]);
  assert.deepEqual(mergeImport([], file).added, sampleLog.length, 'the notes import as before');
  assert.deepEqual(backupExtras(file), { trip: null, party: 2, badTrip: false });
  assert.deepEqual(mergeSaved(['place:b'], backupSaved(file)), ['place:b', 'place:a', pickKey]);
  assert.deepEqual(backupPayload([], new Date(0)).saved, []);
});

test('older backup files (no saved, version 1, bare array) still import, with no saved keys', () => {
  for (const old of [{ type: EXPORT_TYPE, version: 2, entries: sampleLog, trip: null, party: null },
    { type: EXPORT_TYPE, entries: sampleLog }, [...sampleLog], null, 'text', { saved: 'place:a' }]) {
    assert.deepEqual(backupSaved(old), []);
  }
});

// ---------- main.js: persistence, the toggle, export and import ----------

const stored = key => JSON.parse(dom.store.get(key) ?? 'null');
const click = (dataset, props) => {
  const el = dom.control(dataset, props);
  dom.view.listeners.click[0]({ target: el, preventDefault() {} });
  return el;
};

test('the saved list is read back from storage, re-validated', () => {
  assert.deepEqual(state.saved, ['place:chihkan-tower']);
});

test('Save toggles, persists under tg.saved.v1, flips the button in place and announces', async () => {
  dom.location.hash = '#/place/chihkan-tower';
  await settle();
  assert.match(dom.view.innerHTML, /data-key="place:chihkan-tower" aria-pressed="true"/);
  const el = click({ action: 'save', key: 'place:chihkan-tower' });
  assert.deepEqual(stored('tg.saved.v1'), []);
  assert.equal(el.getAttribute('aria-pressed'), 'false');
  assert.equal(el.className, 'btn');
  assert.match(el.innerHTML, /☆<\/span> Save/);
  assert.equal(dom.document.getElementById('announce').textContent, tr('en', 'saved.removed'));
  const again = click({ action: 'save', key: pickKey });
  assert.deepEqual(stored('tg.saved.v1'), [pickKey]);
  assert.equal(again.getAttribute('aria-pressed'), 'true');
  assert.equal(again.className, 'btn save-on');
  assert.equal(dom.document.getElementById('announce').textContent, tr('en', 'saved.added'));
});

test('the Saved toggle on Explore filters the list, and Reset clears it', async () => {
  dom.location.hash = '#/explore';
  await settle();
  click({ action: 'filter-saved' });
  assert.equal(state.filters.saved, true);
  assert.match(dom.view.innerHTML, /data-action="filter-saved" aria-pressed="true"/);
  assert.doesNotMatch(dom.view.innerHTML, /class="card" href=/, 'no place saved now');
  click({ action: 'filter-reset' });
  assert.equal(state.filters.saved, false);
});

test('Export puts the saved keys in the file; Import merges a file\'s keys and says how many', async () => {
  const downloads = [];
  const { createObjectURL, revokeObjectURL } = URL;
  URL.createObjectURL = b => { downloads.push(b); return 'blob:test'; };
  URL.revokeObjectURL = () => {};
  click({ action: 'export' });
  await settle();
  URL.createObjectURL = createObjectURL;
  URL.revokeObjectURL = revokeObjectURL;
  const file = JSON.parse(await downloads[0].text());
  assert.deepEqual(file.saved, [pickKey]);

  const input = { dataset: { change: 'import' }, value: 'x',
    files: [{ text: async () => JSON.stringify({ type: EXPORT_TYPE, version: 2, entries: [], saved: [pickKey, 'place:dadaocheng-dihua-street'] }) }] };
  await dom.view.listeners.change[0]({ target: input });
  await settle();
  assert.deepEqual(stored('tg.saved.v1'), [pickKey, 'place:dadaocheng-dihua-street']);
  assert.match(dom.document.getElementById('toast').textContent, new RegExp(tr('en', 'saved.imported', { n: 1 }).replace(/[()]/g, '\\$&')));

  const old = { dataset: { change: 'import' }, value: 'x', files: [{ text: async () => JSON.stringify({ type: EXPORT_TYPE, entries: [] }) }] };
  await dom.view.listeners.change[0]({ target: old });
  await settle();
  assert.deepEqual(stored('tg.saved.v1'), [pickKey, 'place:dadaocheng-dihua-street'], 'an old file changes nothing');
});
