// Numbers & prices: Taiwanese Mandarin readings (numbers.js) and the #/phrases/numbers view.
import test from 'node:test';
import assert from 'node:assert/strict';
import { numberToZh, readNumber, cleanDigits, NUMBER_UNITS, NUMBER_MAX } from '../../app/js/numbers.js';
import { alignZhuyin } from '../../app/js/zhuyin.js';
import { state } from '../../app/js/state.js';
import { renderPhrases, numberResult, numberCard } from '../../app/js/views/reference.js';
import { guidebook } from '../fixtures.js';

test('numberToZh: Taiwanese readings, 兩 before 百 千 萬, one 零 per gap, 十 not 一十 at the start', () => {
  const cases = {
    0: '零', 1: '一', 2: '二', 10: '十', 11: '十一', 15: '十五', 20: '二十', 22: '二十二', 99: '九十九',
    100: '一百', 101: '一百零一', 110: '一百一十', 200: '兩百', 222: '兩百二十二', 307: '三百零七', 350: '三百五十',
    802: '八百零二', 1000: '一千', 1001: '一千零一', 1010: '一千零一十', 1020: '一千零二十', 2000: '兩千',
    2222: '兩千兩百二十二', 9999: '九千九百九十九', 10000: '一萬', 10001: '一萬零一', 10010: '一萬零一十',
    10500: '一萬零五百', 12000: '一萬兩千', 20000: '兩萬', 22000: '兩萬兩千', 100000: '十萬', 100100: '十萬零一百',
    101000: '十萬一千', 120000: '十二萬', 200000: '二十萬', 220000: '二十二萬', 999999: '九十九萬九千九百九十九',
  };
  for (const [n, zh] of Object.entries(cases)) assert.equal(numberToZh(Number(n)), zh, n);
});

test('numberToZh: only integers 0..999999', () => {
  for (const bad of [-1, 1.5, NUMBER_MAX + 1, NaN]) assert.throws(() => numberToZh(bad), RangeError, String(bad));
});

test('cleanDigits: 1 to 6 digits, separators and full-width digits allowed, leading zeros kept', () => {
  assert.equal(cleanDigits('350'), '350');
  assert.equal(cleanDigits(' 1,200 '), '1200');
  assert.equal(cleanDigits('３５０'), '350');
  assert.equal(cleanDigits('0912'), '0912');
  for (const bad of ['', '  ', 'abc', '12a', '1234567', '-5', '3.5']) assert.equal(cleanDigits(bad), null, JSON.stringify(bad));
});

test('readNumber: measure words, 兩 for 2 of something, 塊 for a price written 元', () => {
  assert.equal(readNumber('350', 'ntd').zh, '三百五十塊');
  assert.equal(readNumber('350', 'ntd').written, '350 元');
  assert.equal(readNumber('2', 'ntd').zh, '兩塊');
  assert.equal(readNumber('2', 'people').zh, '兩位');
  assert.equal(readNumber('2', 'items').zh, '兩個');
  assert.equal(readNumber('2', 'plain').zh, '二');
  assert.equal(readNumber('12', 'items').zh, '十二個');
  assert.equal(readNumber('3', 'people').zh, '三位');
  assert.equal(readNumber('0350', 'plain').digits, '350', 'leading zeros dropped for a quantity');
  assert.equal(readNumber('350', 'plain').written, '');
  assert.equal(readNumber('x', 'plain'), null);
  assert.equal(readNumber('5', 'kg'), null, 'unknown unit');
});

test('readNumber digits: each digit said, leading zeros kept, 一 keeps its first tone', () => {
  assert.equal(readNumber('307', 'digits').zh, '三零七');
  assert.equal(readNumber('0912', 'digits').zh, '零九一二');
  const r = readNumber('101', 'digits');
  assert.equal(r.zh, '一零一');
  assert.deepEqual(r.spoken, [1, 2, 1], 'counting: no 一 sandhi');
});

test('readNumber: the Zhuyin aligns, one syllable per character, for every unit', () => {
  for (const unit of NUMBER_UNITS) {
    for (const n of ['0', '2', '17', '350', '1001', '20000', '999999']) {
      const r = readNumber(n, unit);
      assert.ok(alignZhuyin(r.zh, r.zhuyin), `${unit} ${n}: ${r.zh} / ${r.zhuyin}`);
      assert.equal(r.spoken.length, [...r.zh].length);
    }
  }
});

test('readNumber: spoken tones follow sandhi (一百 yì, 一萬 yí, 五百 wú bǎi)', () => {
  assert.deepEqual(readNumber('100', 'plain').spoken, [4, 3]);
  assert.deepEqual(readNumber('10000', 'plain').spoken, [2, 4]);
  assert.deepEqual(readNumber('500', 'plain').spoken, [2, 3]);
  assert.deepEqual(readNumber('1', 'items').spoken, [2, 4], '一個 yí ge');
});

const s = (over = {}) => ({ ...state, data: guidebook, lang: 'en', numbers: { value: '', unit: 'plain' }, ...over });

test('Phrases: a tile links to Numbers & prices; the page has the field and unit chips', () => {
  for (const L of ['en', 'zh_TW', 'fr']) {
    assert.ok(renderPhrases(s({ lang: L })).includes('href="#/phrases/numbers"'), L);
  }
  const page = renderPhrases(s({ numbers: { value: '350', unit: 'ntd' } }), 'numbers');
  assert.match(page, /data-input="number"[^>]*value="350"/);
  assert.match(page, /<button class="chip on" data-action="number-unit" data-unit="ntd" aria-pressed="true">/);
  assert.equal((page.match(/data-action="number-unit"/g) || []).length, NUMBER_UNITS.length);
  assert.ok(page.includes('<div id="number-out">'));
});

test('numberResult: the reading with Zhuyin, Show, the written price; a line when empty or not a number', () => {
  const out = numberResult(s({ numbers: { value: '350', unit: 'ntd' } }));
  assert.ok(out.includes('NT$350'));
  assert.ok(out.includes('data-action="number-big"'));
  assert.ok(out.includes('<div class="han">塊</div>'));
  assert.ok(out.includes('350 元'));
  assert.ok(numberResult(s()).includes('Type a number'));
  assert.match(numberResult(s({ numbers: { value: 'abc', unit: 'plain' } })), /role="alert"/);
});

test('numberCard: the Chinese big, the digits, the meaning in the UI language', () => {
  const r = readNumber('307', 'digits');
  const card = numberCard(r, 'digits', 'fr');
  assert.ok(card.includes('<div class="big" lang="zh-TW">三零七</div>'));
  assert.ok(card.includes('<div class="mid" lang="zh-TW">307</div>'));
  assert.ok(card.includes('<div class="hint" lang="fr">N° 307, chiffre par chiffre</div>'));
});
