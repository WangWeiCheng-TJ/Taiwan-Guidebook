// Numbers and prices said in Taiwanese Mandarin, with Zhuyin. Pure: no DOM.
// Contract tests: tests/core/numbers.test.js

import { alignZhuyin, spokenTones } from './zhuyin.js';

/** What the number counts. 'digits' reads it digit by digit, as for a bus, room or phone number. */
export const NUMBER_UNITS = /** @type {const} */ (['plain', 'ntd', 'people', 'items', 'digits']);

/** @typedef {typeof NUMBER_UNITS[number]} NumberUnit */

export const NUMBER_MAX = 999999;

const DIGITS = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九'];

/** Dictionary Zhuyin of every character a reading can hold. */
const ZHUYIN = {
  零: 'ㄌㄧㄥˊ', 一: 'ㄧ', 二: 'ㄦˋ', 兩: 'ㄌㄧㄤˇ', 三: 'ㄙㄢ', 四: 'ㄙˋ', 五: 'ㄨˇ', 六: 'ㄌㄧㄡˋ', 七: 'ㄑㄧ',
  八: 'ㄅㄚ', 九: 'ㄐㄧㄡˇ', 十: 'ㄕˊ', 百: 'ㄅㄞˇ', 千: 'ㄑㄧㄢ', 萬: 'ㄨㄢˋ',
  塊: 'ㄎㄨㄞˋ', 位: 'ㄨㄟˋ', 個: 'ㄍㄜˋ',
};

/** The measure word after the number, by unit ('' for none). NTD is 塊 when spoken; price tags write 元. */
const MEASURE = { plain: '', ntd: '塊', people: '位', items: '個', digits: '' };

/**
 * A section of four digits (0..9999) in Chinese, no leading 零. 2 before 千 and 百 is 兩; before 十 and as the last
 * digit it is 二. A run of zeros between two digits is one 零. 10..19 at the start of the whole number is 十…, not 一十….
 * @param {number} n     0..9999
 * @param {boolean} lead  this section starts the number (so 1x reads 十x)
 * @returns {string}
 */
function section(n, lead) {
  const ds = [Math.floor(n / 1000), Math.floor(n / 100) % 10, Math.floor(n / 10) % 10, n % 10];
  const units = ['千', '百', '十', ''];
  let out = '';
  let zero = false;
  for (let i = 0; i < 4; i++) {
    const d = ds[i];
    if (!d) { if (out) zero = true; continue; }
    if (zero) { out += '零'; zero = false; }
    const word = d === 2 && i < 2 ? '兩' : DIGITS[d];
    out += i === 2 && d === 1 && lead && !out ? '十' : word + units[i];
  }
  return out;
}

/**
 * An integer 0..999999 in Taiwanese Mandarin: 350 三百五十, 2000 兩千, 10001 一萬零一, 15 十五, 110 一百一十,
 * 20000 兩萬, 220000 二十二萬.
 * @param {number} n
 * @returns {string}
 */
export function numberToZh(n) {
  if (!Number.isInteger(n) || n < 0 || n > NUMBER_MAX) throw new RangeError(`not 0..${NUMBER_MAX}: ${n}`);
  if (n === 0) return '零';
  const high = Math.floor(n / 10000);
  const low = n % 10000;
  let out = '';
  if (high) out = (high === 2 ? '兩' : section(high, true)) + '萬';
  if (low) out += (high && low < 1000 ? '零' : '') + section(low, !high);
  return out;
}

/**
 * The reading with a measure word: 2 alone before one is 兩 (兩塊, 兩位, 兩個), not 二.
 * @param {number} n
 * @param {NumberUnit} unit
 * @returns {string}
 */
function withMeasure(n, unit) {
  const m = MEASURE[unit];
  if (!m) return numberToZh(n);
  return (n === 2 ? '兩' : numberToZh(n)) + m;
}

/**
 * The digits typed, 0..999999: 1 to 6 digits (full-width ones too); spaces and thousands commas are dropped. null
 * for anything else (a sign, a decimal point, a letter, a seventh digit). Leading zeros are kept (a room number may
 * have them).
 * @param {string} raw
 * @returns {string|null}
 */
export function cleanDigits(raw) {
  const d = String(raw ?? '').replace(/[\s,]/g, '').replace(/[０-９]/g, c => String.fromCharCode(c.charCodeAt(0) - 0xfee0));
  return /^\d{1,6}$/.test(d) ? d : null;
}

/**
 * @typedef {Object} NumberReading
 * @property {string} digits   the digits read (leading zeros kept only for 'digits')
 * @property {string} zh       the Chinese said, e.g. "三百五十塊"
 * @property {string} zhuyin   one syllable per character, space separated (dictionary tones)
 * @property {(1|2|3|4|5|null)[]} spoken  the tones as said, one per character (tone sandhi)
 * @property {string} written  how it is written on a tag or sign, e.g. "350 元"; "" when the same as the digits
 */

/**
 * The whole reading for a typed number and a unit, or null when the input is not 1 to 6 digits.
 * 'digits' says each digit (三零七 for bus 307); 一 then keeps its first tone, as when counting.
 * @param {string} raw
 * @param {NumberUnit} unit
 * @returns {NumberReading|null}
 */
export function readNumber(raw, unit) {
  const typed = cleanDigits(raw);
  if (typed === null || !NUMBER_UNITS.includes(unit)) return null;
  const digits = unit === 'digits' ? typed : String(Number(typed));
  const zh = unit === 'digits' ? [...digits].map(d => DIGITS[Number(d)]).join('') : withMeasure(Number(digits), unit);
  const zhuyin = [...zh].map(c => ZHUYIN[c]).join(' ');
  const aligned = alignZhuyin(zh, zhuyin);
  const spoken = spokenTones(aligned);
  if (unit === 'digits') aligned.forEach((a, i) => { if (a.char === '一') spoken[i] = 1; });
  return { digits, zh, zhuyin, spoken, written: unit === 'ntd' ? `${digits} 元` : '' };
}
