// Heritage vs pure (appeal + heritage_note) on places and food picks, and a food pick's Chinese address.
import test from 'node:test';
import assert from 'node:assert/strict';
import { state } from '../../app/js/state.js';
import { tr, LANGS } from '../../app/js/lang.js';
import { foodFor, foodMapsLink } from '../../app/js/data.js';
import { APPEALS, appealBadge, heritageNote } from '../../app/js/views/common.js';
import { renderPlace } from '../../app/js/views/place.js';
import { renderExplore } from '../../app/js/views/explore.js';
import { foodSheet, foodDriverCard, foodDriverSay, renderFoodSection } from '../../app/js/views/food.js';
import { guidebook, chihkan } from '../fixtures.js';

const NOTE = { en: 'Opened in 1950.', zh_TW: '1950年開業。', fr: 'Ouvert en 1950.' };
const tainan = foodFor(guidebook.food, 'Tainan City');
const { address_zh: _a, appeal: _b, heritage_note: _c, ...plain } = tainan.picks[0];
const ADDRESS = '臺南市中西區民族路二段1號';
const s = (over = {}) => ({ ...state, data: guidebook, log: [], trip: null, pos: null, lang: 'en', exploreCity: 'all',
  exploreView: 'all', foodQuery: '', foodKind: 'all', ...over });

test('every appeal string exists in every language', () => {
  for (const L of LANGS) {
    for (const key of ['appeal.heritage', 'appeal.foodPure', 'appeal.placePure', 'appeal.noteTitle', 'address']) {
      assert.notEqual(tr(L, key), key, `${L}: ${key}`);
    }
  }
  assert.equal(tr('zh_TW', 'appeal.foodPure'), '單純好吃');
  assert.equal(tr('fr', 'appeal.placePure'), 'Plaisir & découverte');
});

test('appealBadge: warm for heritage; plain "Scenic & fun" on places, "Just delicious" on food; nothing otherwise', () => {
  assert.deepEqual(APPEALS, ['heritage', 'pure']);
  assert.equal(appealBadge({ appeal: 'heritage' }, 'food', 'en'), '<span class="badge warm">Historic roots</span>');
  assert.equal(appealBadge({ appeal: 'pure' }, 'place', 'en'), '<span class="badge">Scenic & fun</span>');
  assert.equal(appealBadge({ appeal: 'pure' }, 'food', 'zh_TW'), '<span class="badge">單純好吃</span>');
  assert.equal(appealBadge({}, 'food', 'en'), '');
  assert.equal(appealBadge({ appeal: 'other' }, 'place', 'en'), '');
});

test('heritageNote: a warm panel with the note in the UI language, escaped; nothing without a note', () => {
  assert.equal(heritageNote({ heritage_note: { ...NOTE, fr: 'A <b>' } }, 'fr'),
    '<div class="panel heritage-note"><b>Origines historiques</b><p>A &lt;b&gt;</p></div>');
  assert.ok(heritageNote({ heritage_note: NOTE }, 'zh_TW').includes('<p>1950年開業。</p>'));
  assert.equal(heritageNote({}, 'en'), '');
});

test('place page and Explore card show the appeal badge; the page shows the historical roots', () => {
  const place = { ...chihkan, appeal: 'heritage', heritage_note: NOTE };
  state.data = { ...guidebook, places: guidebook.places.map(p => (p.id === place.id ? place : p)) };
  const page = renderPlace({ ...state, lang: 'en' }, place.id);
  assert.ok(page.includes('<span class="badge warm">Historic roots</span>'));
  const note = page.indexOf('class="panel heritage-note"');
  assert.ok(note > 0 && note < page.indexOf('class="row place-actions"'), 'after the summary, before the buttons');
  const card = renderExplore(s({ data: state.data, exploreView: 'places' }));
  assert.ok(card.includes('<span class="badge warm">Historic roots</span>'));

  const { appeal: _x, heritage_note: _y, ...bare } = chihkan;
  state.data = { ...guidebook, places: guidebook.places.map(p => (p.id === bare.id ? bare : p)) };
  assert.ok(!renderPlace({ ...state, lang: 'en' }, bare.id).includes('heritage-note'));
  state.data = guidebook;
});

test('every bundled place has an appeal, and a heritage place its note in three languages', () => {
  for (const p of guidebook.places) {
    assert.ok(APPEALS.includes(p.appeal), p.id);
    if (p.appeal === 'heritage') for (const L of LANGS) assert.ok(p.heritage_note?.[L]?.trim(), `${p.id} ${L}`);
  }
});

test('food row and sheet: badge and historical roots of a heritage pick', () => {
  const pick = { ...plain, appeal: 'heritage', heritage_note: NOTE };
  const city = { ...tainan, picks: [pick] };
  const section = renderFoodSection(s({ data: { ...guidebook, food: [city] } }));
  assert.ok(section.includes('<span class="badge warm">Historic roots</span>'));
  const sheet = foodSheet(city, pick, 'en');
  assert.ok(sheet.includes('<span class="badge warm">Historic roots</span>'));
  assert.ok(sheet.includes('<div class="panel heritage-note"><b>Historical roots</b><p>Opened in 1950.</p></div>'));
  assert.ok(foodSheet(city, { ...plain, appeal: 'pure' }, 'en').includes('<span class="badge">Just delicious</span>'));
  assert.ok(!foodSheet(city, plain, 'en').includes('badge'));
});

test('food pick with address_zh: shown in the sheet, no "no address" line; on the driver card and in Navigate', () => {
  const pick = { ...plain, address_zh: ADDRESS };
  const sheet = foodSheet(tainan, pick, 'en');
  assert.ok(sheet.includes(`Address: <span lang="zh-TW">${ADDRESS}</span>`));
  assert.ok(!sheet.includes(tr('en', 'foodNoAddress')));
  assert.ok(foodDriverCard(tainan, pick).includes(`<div class="mid" lang="zh-TW">${ADDRESS}</div>`));
  assert.equal(foodDriverSay(tainan, pick), `${pick.name}，${ADDRESS}`);
  assert.ok(decodeURIComponent(foodMapsLink(pick, tainan)).endsWith(`${pick.name} ${ADDRESS}`));
  assert.ok(foodDriverCard(tainan, { ...pick, address_zh: '<i>' }).includes('&lt;i&gt;'));
});

test('food pick without address_zh: the city stands in, and the "no address" line stays', () => {
  assert.ok(foodSheet(tainan, plain, 'en').includes(tr('en', 'foodNoAddress')));
  assert.ok(foodDriverCard(tainan, plain).includes(`<div class="mid" lang="zh-TW">${tainan.city_zh}</div>`));
  assert.equal(foodDriverSay(tainan, plain), `${plain.name}，${tainan.city_zh}`);
  assert.ok(decodeURIComponent(foodMapsLink(plain, tainan)).endsWith(`${plain.name} ${tainan.city_zh}`));
});
