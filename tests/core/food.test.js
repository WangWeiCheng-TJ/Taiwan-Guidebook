import test from 'node:test';
import assert from 'node:assert/strict';
import { foodFor, foodMapsLink } from '../../app/js/data.js';
import { foodBlock, buildAskPrompt } from '../../app/js/prompt.js';
import { guidebook, guidebookWithDishes, places, sampleLog } from '../fixtures.js';

const tainan = foodFor(guidebookWithDishes.food, 'Tainan City');

test('foodFor and maps link', () => {
  assert.ok(tainan.picks.length > 10);
  assert.equal(foodFor(guidebook.food, 'Atlantis'), null);
  assert.equal(foodFor(undefined, 'Tainan City'), null);
  assert.match(foodMapsLink(tainan.picks[0], tainan), /^https:\/\/www\.google\.com\/maps\/search\/\?api=1&query=/);
  const pick = tainan.picks[0];
  assert.ok(decodeURIComponent(foodMapsLink({ ...pick, address_zh: undefined }, tainan)).endsWith(`${pick.name} 臺南市`));
  assert.ok(decodeURIComponent(foodMapsLink({ ...pick, address_zh: '臺南市中西區民族路二段1號' }, tainan)).endsWith(`${pick.name} 臺南市中西區民族路二段1號`));
});

test('foodBlock groups by kind and carries hints', () => {
  const b = foodBlock(tainan);
  assert.match(b, /^Places to eat that a local friend recommends in Tainan City/);
  assert.ok(b.includes('\n- Tainan specialties: 柯家蚵嗲 (oyster fritters; Oysters and chives go into a ladle of batter and are fried to order'
    + ' into a puffy, crisp fritter, the classic snack of the oyster towns. Eat it hot, straight from the paper bag); 府城黃家蝦捲 (shrimp rolls;'
    + ' A Michelin Bib Gourmand pick (2023 and 2025): the filling is shrimp with cabbage, no minced pork, in a thin batter fried to order so the'
    + ' skin stays light and crisp. Takeaway comes wrapped in bamboo leaves; reported open about 2:30–7 pm, closed Fridays and Saturdays)'));
  assert.ok(b.includes('- Taiwanese local food: 入街 (Closes early when sold out)'));
  assert.ok(b.indexOf('Tainan specialties') < b.indexOf('Taiwanese local food'));
  assert.ok(b.includes('- Local dishes I want to try, no shop chosen yet (recommend good places): 虱目魚 (milkfish); 魚皮湯 (fish skin soup)'));
  assert.ok(!b.includes('洁茂'));
  assert.ok(foodBlock({ city_en: 'X', city_zh: 'X', picks: [], to_try: [{ id: 'a', dish: { en: 'Milkfish', zh_TW: '虱目魚' } }] }).includes('虱目魚'));
  assert.equal(foodBlock(null), '');
  assert.equal(foodBlock({ city_en: 'X', city_zh: 'X', picks: [] }), '');
});

test('buildAskPrompt includes the picks only when given', () => {
  const ctx = { mode: 'plan', pos: null, radius: 3, area: 'city:Tainan City', customArea: '', day: 'tomorrow', question: null,
    includeLog: false, log: sampleLog, places, today: '2026-11-03' };
  assert.doesNotMatch(buildAskPrompt(ctx), /local friend/);
  const p = buildAskPrompt({ ...ctx, food: tainan });
  assert.ok(p.indexOf('Places from my guidebook') < p.indexOf('local friend'));
  assert.ok(p.indexOf('local friend') < p.indexOf('My question:'));
});
