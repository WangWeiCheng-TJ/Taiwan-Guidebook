// What I don't eat: the dietary lines (diet.js), the #/phrases/diet page and its show card; and the emergency
// numbers at the top of the Tips tab.
import test from 'node:test';
import assert from 'node:assert/strict';
import { DIET_KEY, DIET_LINES, readDiet, setDiet, dietLines, dietSay } from '../../app/js/diet.js';
import { alignZhuyin } from '../../app/js/zhuyin.js';
import { state } from '../../app/js/state.js';
import { renderPhrases, renderTips, dietCard, EMERGENCY_NUMBERS } from '../../app/js/views/reference.js';
import { tr } from '../../app/js/lang.js';
import { guidebook } from '../fixtures.js';

const IDS = ['no-pork', 'no-beef', 'no-seafood', 'no-shellfish', 'no-peanuts', 'vegetarian', 'vegan', 'no-coriander', 'no-spicy'];

test('DIET_LINES: the nine lines, unique ids, every field filled', () => {
  assert.equal(DIET_KEY, 'tg.diet.v1');
  assert.deepEqual(DIET_LINES.map(d => d.id), IDS);
  for (const d of DIET_LINES) {
    for (const f of ['zh_TW', 'zhuyin', 'en', 'fr']) assert.ok(typeof d[f] === 'string' && d[f].trim(), `${d.id}.${f}`);
  }
});

test('DIET_LINES: every Zhuyin aligns with its Chinese, one syllable per character', () => {
  for (const d of DIET_LINES) {
    const a = alignZhuyin(d.zh_TW, d.zhuyin);
    assert.ok(a, `${d.id}: ${d.zh_TW} / ${d.zhuyin}`);
    assert.ok(a.every(x => x.syllable), `${d.id}: no punctuation in a line`);
  }
});

test('DIET_LINES: the Chinese says what the meaning says', () => {
  const zh = Object.fromEntries(DIET_LINES.map(d => [d.id, d.zh_TW]));
  assert.match(zh['no-pork'], /不吃豬肉/);
  assert.match(zh['no-beef'], /不吃牛肉/);
  assert.match(zh['no-seafood'], /不吃海鮮/);
  assert.match(zh['no-shellfish'], /蝦蟹.*過敏/);
  assert.match(zh['no-peanuts'], /花生過敏/);
  assert.match(zh.vegetarian, /蛋奶素/);
  assert.match(zh.vegan, /全素/);
  assert.match(zh['no-coriander'], /香菜/);
  assert.match(zh['no-spicy'], /不要辣/);
});

test('readDiet: known ids only, once each, in list order; damaged storage gives []', () => {
  assert.deepEqual(readDiet(['no-spicy', 'no-pork', 'no-spicy', 'bogus', 3]), ['no-pork', 'no-spicy']);
  for (const bad of [null, undefined, 'no-pork', { 0: 'no-pork' }, 42]) assert.deepEqual(readDiet(bad), [], String(bad));
});

test('setDiet: ticks and unticks in list order, unknown ids change nothing, input untouched', () => {
  const ids = ['no-spicy'];
  assert.deepEqual(setDiet(ids, 'no-pork', true), ['no-pork', 'no-spicy']);
  assert.deepEqual(ids, ['no-spicy']);
  assert.deepEqual(setDiet(['no-pork', 'no-spicy'], 'no-pork', false), ['no-spicy']);
  assert.deepEqual(setDiet(['no-pork'], 'no-pork', true), ['no-pork']);
  assert.deepEqual(setDiet(['no-pork'], 'bogus', true), ['no-pork']);
});

test('dietLines / dietSay: the ticked lines as one sentence for 🔊', () => {
  assert.deepEqual(dietLines(['no-spicy', 'no-pork']).map(d => d.id), ['no-pork', 'no-spicy']);
  assert.equal(dietSay(['no-spicy', 'no-pork']), '我不吃豬肉，不要辣。');
  assert.equal(dietSay([]), '');
});

const s = (over = {}) => ({ ...state, data: guidebook, lang: 'en', diet: [], ...over });

test('Phrases: a tile links to What I don\'t eat in every language', () => {
  for (const L of ['en', 'zh_TW', 'fr']) {
    const html = renderPhrases(s({ lang: L }));
    assert.ok(html.includes('href="#/phrases/diet"'), L);
    assert.ok(html.includes(tr(L, 'diet.title')), L);
  }
});

test('Diet page: a checkbox per line (ticked from state), Show to staff, the warning, ticked lines with Zhuyin', () => {
  const html = renderPhrases(s({ diet: ['no-pork'] }), 'diet');
  for (const id of IDS) assert.ok(html.includes(`data-change="diet" data-id="${id}"`), id);
  assert.equal((html.match(/type="checkbox"[^>]*checked/g) || []).length, 1);
  assert.match(html, /data-id="no-pork" checked/);
  assert.ok(html.includes('data-action="diet-big"'));
  assert.ok(html.includes(tr('en', 'diet.show')));
  assert.ok(html.includes(tr('en', 'diet.warn')));
  assert.match(html, /class="zy"/, 'the ticked line is broken down in Zhuyin');
  assert.ok(!renderPhrases(s(), 'diet').includes('class="zy"'), 'nothing ticked: no Zhuyin cards');
});

test('Diet page: the warning mentions hidden pork, bonito and lard in all three languages', () => {
  assert.match(tr('en', 'diet.warn'), /pork.*bonito.*lard/s);
  assert.match(tr('zh_TW', 'diet.warn'), /豬肉.*柴魚.*豬油/s);
  assert.match(tr('fr', 'diet.warn'), /porc.*bonite.*saindoux/s);
});

test('dietCard: every ticked line in Chinese, giant for up to two, meanings in the UI language', () => {
  const two = dietCard(['no-pork', 'no-spicy'], 'en');
  assert.equal((two.match(/class="big" lang="zh-TW"/g) || []).length, 2);
  assert.match(two, /No pork · Not spicy/);
  const many = dietCard(['no-pork', 'no-beef', 'no-peanuts'], 'fr');
  assert.equal((many.match(/class="mid" lang="zh-TW"/g) || []).length, 3);
  assert.match(many, /lang="fr"[^>]*>Pas de porc/);
  assert.ok(!dietCard(['no-pork'], 'zh_TW').includes('class="hint"'), 'the Chinese UI needs no meaning line');
  assert.equal(dietCard([], 'en'), '');
});

test('Tips: the emergency card comes first, with a tel: link per number', () => {
  const tipsState = L => ({ lang: L, data: { places: [], tips: [], apps: [], topics: [] } });
  assert.deepEqual(EMERGENCY_NUMBERS.map(e => e.n), ['110', '119', '112', '1990', '0800-011-765']);
  for (const L of ['en', 'zh_TW', 'fr']) {
    const html = renderTips(tipsState(L));
    for (const e of EMERGENCY_NUMBERS) {
      assert.match(e.tel, /^\d+$/, 'only digits after tel:');
      assert.ok(html.includes(`href="tel:${e.tel}"`), `${L} ${e.n}`);
      assert.ok(html.includes(tr(L, e.key)), `${L} ${e.key}`);
      assert.notEqual(tr(L, e.key), e.key, `${L} ${e.key} translated`);
    }
    assert.ok(html.indexOf('tel:110') < html.indexOf('class="tiles"'), `${L}: before the tiles`);
  }
});
