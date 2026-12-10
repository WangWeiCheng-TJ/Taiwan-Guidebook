// Phrases and tips: static reference content from the guidebook.

import { esc } from '../util.js';
import { tr, localized } from '../lang.js';
import { alignZhuyin, spokenTones } from '../zhuyin.js';
import { PHRASE_GROUPS, phrasesIn } from '../phrases.js';
import { PARTY_MIN, PARTY_MAX, withParty } from '../party.js';
import { phraseMeaning, langTag } from './common.js';
import { NUMBER_UNITS, readNumber } from '../numbers.js';
import { DIET_LINES, dietLines } from '../diet.js';

const TONE_MARK = { 1: '', 2: 'ˊ', 3: 'ˇ', 4: 'ˋ', 5: '˙' };

/**
 * @template T
 * @param {T[]} items
 * @param {(t: T) => string} key
 * @returns {[string, T[]][]} groups in first-seen order
 */
function groupBy(items, key) {
  /** @type {Map<string, T[]>} */
  const m = new Map();
  for (const it of items) {
    const k = key(it);
    if (!m.has(k)) m.set(k, []);
    m.get(k).push(it);
  }
  return [...m.entries()];
}

/**
 * Pronunciation block: each character over its Zhuyin, each symbol over its romanization, tone as a number.
 * Falls back to the raw Zhuyin string if it can't be aligned.
 * @param {{ zh_TW: string, zhuyin: string }} ph
 * @param {(number|null)[]|null} [tones]  the spoken tones, one per character, when the caller knows better than
 *   spokenTones() (numbers read digit by digit keep 一 in its first tone)
 * @returns {string}
 */
export function zhuyinBlock(ph, tones = null) {
  let aligned = null;
  try { aligned = alignZhuyin(ph.zh_TW, ph.zhuyin); } catch { aligned = null; }
  if (!aligned) return `<div class="zhbig">${esc(ph.zh_TW)}</div><div class="py">${esc(ph.zhuyin)}</div>`;
  // Zhuyin shows dictionary tones; the number under it is the tone actually spoken (after sandhi).
  let spoken = tones && tones.length === aligned.length ? tones : null;
  if (!spoken) {
    try { spoken = spokenTones(aligned); } catch { spoken = aligned.map(a => a.syllable?.tone ?? null); }
  }
  return `<div class="zy" lang="zh-TW">${aligned.map(({ char, syllable }, i) => syllable ? `
    <div class="zc say" data-action="say" data-say="${esc(sayText(aligned, spoken, i))}" role="button" tabindex="0">
      <div class="han">${esc(char)}</div>
      <div class="syl">${syllable.parts.map(p => `<span class="zp"><b>${esc(p.symbol)}</b><i>${esc(p.roman)}</i></span>`).join('')}<span class="zp tone"><b>${TONE_MARK[syllable.tone] || '&nbsp;'}</b><i>${spoken[i]}</i></span></div>
    </div>` : `<div class="zc punct"><div class="han">${esc(char)}</div></div>`).join('')}</div>`;
}

/**
 * What tapping character i says. Alone, a character is read in its dictionary tone, so a character
 * whose shown (spoken) tone differs is said together with the neighbour that changes it: the next
 * syllable for tone sandhi (你 → 你好, 不 → 不要), the syllable before for a light tone (謝 → 謝謝).
 * @param {import('../zhuyin.js').AlignedChar[]} aligned
 * @param {(number|null)[]} spoken  spokenTones(aligned)
 * @param {number} i  index of a syllable in aligned
 * @returns {string}
 */
function sayText(aligned, spoken, i) {
  const han = j => (aligned[j]?.syllable ? aligned[j].char : '');
  const own = aligned[i].syllable.tone;
  if (own === 5) return han(i - 1) + aligned[i].char;
  if (spoken[i] !== own) return aligned[i].char + han(i + 1);
  return aligned[i].char;
}

/**
 * Phrases tab (#/phrases): grouped by category; each card shows the meaning, then the Chinese
 * with Zhuyin broken down symbol by symbol.
 * Without a group (#/phrases): big category tiles linking to #/phrases/<group>.
 * With a group: that group's phrase cards, said for s.party people (withParty), with the party
 * control on top when any of them changes with the party size.
 * @param {import('../state.js').AppState} s
 * @param {string} [group]  a PHRASE_GROUPS id
 * @returns {string}
 */
export function renderPhrases(s, group) {
  const L = s.lang;
  if (group === NUMBERS_ROUTE) return renderNumbers(s);
  if (group === DIET_ROUTE) return renderDiet(s);
  const known = PHRASE_GROUPS.find(g => g.id === group);
  if (!known) {
    return `
      <h1>${tr(L, 'phrases')}</h1>
      <p class="muted small">${tr(L, 'pickCategory')}</p>
      <div class="tiles">${PHRASE_GROUPS.map((g, i) => `
        <a class="tile${i === 0 ? ' featured' : ''}" href="#/phrases/${g.id}">
          <span class="tile-icon">${g.icon}</span>
          <span class="tile-label">${tr(L, `cat.${g.id}`)}</span>
          <span class="tile-count">${phrasesIn(s.data.phrases, g.id).length}</span>
        </a>`).join('')}
        <a class="tile featured" href="#/phrases/${NUMBERS_ROUTE}">
          <span class="tile-icon">🔢</span>
          <span class="tile-label">${tr(L, 'numbers.title')}</span>
          <span class="tile-count" lang="zh-TW">350 → 三百五十</span>
        </a>
        <a class="tile featured" href="#/phrases/${DIET_ROUTE}">
          <span class="tile-icon">🥢</span>
          <span class="tile-label">${tr(L, 'diet.title')}</span>
          <span class="tile-count" lang="zh-TW">我不吃豬肉</span>
        </a>
      </div>`;
  }
  const list = phrasesIn(s.data.phrases, known.id);
  return `
    <div class="back"><a href="#/phrases" class="small">${tr(L, 'allCategories')}</a></div>
    <h1>${known.icon} ${tr(L, `cat.${known.id}`)}</h1>
    ${list.some(ph => ph.party) ? partyControl(L, s.party) : ''}
    <p class="muted small">${tr(L, 'phrasesIntro')} ${typeof speechSynthesis !== 'undefined' ? tr(L, 'tapToHear') : ''}<br>${tr(L, 'toneLegend')}</p>
    ${list.map(ph => phraseCardFull(withParty(ph, s.party), L)).join('')}
  `;
}

/**
 * Compact "People: − 2 +" control. The buttons are disabled at PARTY_MIN / PARTY_MAX. The count is not a live
 * region: each tap re-renders it, so main.js announces the new count instead.
 * Emits: data-action="party-dec" | "party-inc".
 * @param {import('../lang.js').Lang} L
 * @param {number} n  current party size
 * @returns {string}
 */
export function partyControl(L, n) {
  return `<div class="row party">
    <span class="muted small">${tr(L, 'party.label')}</span>
    <button class="btn small" data-action="party-dec" aria-label="${esc(tr(L, 'party.dec'))}" ${n <= PARTY_MIN ? 'disabled' : ''}>−</button>
    <b class="party-n">${esc(n)}</b>
    <button class="btn small" data-action="party-inc" aria-label="${esc(tr(L, 'party.inc'))}" ${n >= PARTY_MAX ? 'disabled' : ''}>+</button>
  </div>`;
}

/** #/phrases/numbers: the Numbers & prices helper, linked from a tile under the phrase categories. */
export const NUMBERS_ROUTE = 'numbers';

/**
 * Numbers & prices (#/phrases/numbers): a field for a number (data-input="number"), unit chips
 * (data-action="number-unit" data-unit, one of NUMBER_UNITS, aria-pressed on the chosen one) and #number-out
 * (numberResult). main.js redraws only #number-out while the traveler types, so the field keeps focus.
 * @param {import('../state.js').AppState} s
 * @returns {string}
 */
export function renderNumbers(s) {
  const L = s.lang;
  const { value, unit } = s.numbers;
  return `
    <div class="back"><a href="#/phrases" class="small">${tr(L, 'allCategories')}</a></div>
    <h1>🔢 ${tr(L, 'numbers.title')}</h1>
    <p class="muted small">${tr(L, 'numbers.intro')}</p>
    <label>${tr(L, 'numbers.input')}
      <input type="text" inputmode="numeric" pattern="[0-9]*" maxlength="6" autocomplete="off" data-input="number"
        value="${esc(value)}" placeholder="${esc(tr(L, 'numbers.ph'))}">
    </label>
    <p class="muted small">${tr(L, 'numbers.unit')}</p>
    <div class="chips" role="group" aria-label="${esc(tr(L, 'numbers.unit'))}">${NUMBER_UNITS.map(u =>
      `<button class="chip ${u === unit ? 'on' : ''}" data-action="number-unit" data-unit="${u}" aria-pressed="${u === unit}">${tr(L, `unit.${u}`)}</button>`).join('')}</div>
    <div id="number-out">${numberResult(s)}</div>
    <p class="muted small">${tr(L, 'numbers.note')}<br>${tr(L, 'toneLegend')}</p>`;
}

/**
 * The reading of the number typed: what it means, ▶ Play (data-action="say", only when speechSynthesis exists) and
 * Show (data-action="number-big"), then the Chinese with Zhuyin. A line instead when the field is empty or not a
 * number. Also #number-out's content when main.js redraws it.
 * @param {import('../state.js').AppState} s
 * @returns {string}
 */
export function numberResult(s) {
  const L = s.lang;
  const { value, unit } = s.numbers;
  if (!value.trim()) return `<p class="muted">${tr(L, 'numbers.empty')}</p>`;
  const r = readNumber(value, unit);
  if (!r) return `<p class="muted" role="alert">${tr(L, 'numbers.invalid')}</p>`;
  const canSpeak = typeof speechSynthesis !== 'undefined';
  return `<div class="card phrase">
    <div class="row spread">
      <span class="meta">${esc(numberMeaning(r, unit, L))}</span>
      <span class="row">
        ${canSpeak ? `<button class="btn small" data-action="say" data-say="${esc(r.zh)}">${tr(L, 'play')}</button>` : ''}
        <button class="btn small" data-action="number-big">${tr(L, 'show')}</button>
      </span>
    </div>
    ${zhuyinBlock({ zh_TW: r.zh, zhuyin: r.zhuyin }, r.spoken)}
    ${r.written ? `<p class="small muted">${tr(L, 'numbers.written', { w: `<span lang="zh-TW">${esc(r.written)}</span>` })}</p>` : ''}
  </div>`;
}

/**
 * What the number stands for, in the UI language: "NT$350", "3 people", "No. 307, digit by digit".
 * @param {import('../numbers.js').NumberReading} r
 * @param {import('../numbers.js').NumberUnit} unit
 * @param {import('../lang.js').Lang} L
 * @returns {string}
 */
export function numberMeaning(r, unit, L) {
  return tr(L, `numbers.mean.${unit}`, { n: r.digits });
}

/**
 * The big card for a number: the Chinese, the digits (as written on a tag for a price), and what it means.
 * @param {import('../numbers.js').NumberReading} r
 * @param {import('../numbers.js').NumberUnit} unit
 * @param {import('../lang.js').Lang} L
 * @returns {string}
 */
export function numberCard(r, unit, L) {
  return `<div class="big" lang="zh-TW">${esc(r.zh)}</div>
    <div class="mid" lang="zh-TW">${esc(r.written || r.digits)}</div>
    <div class="hint" lang="${langTag(L)}">${esc(numberMeaning(r, unit, L))}</div>`;
}

/** #/phrases/diet: the "What I don't eat" card, linked from a tile under the phrase categories. */
export const DIET_ROUTE = 'diet';

/**
 * A diet line's meaning in the UI language: the Chinese itself in the Chinese UI, else French or English.
 * @param {import('../diet.js').DietLine} d
 * @param {import('../lang.js').Lang} L
 * @returns {{ text: string, tag: string }}
 */
export function dietMeaning(d, L) {
  return L === 'zh_TW' ? { text: d.zh_TW, tag: 'zh-TW' } : L === 'fr' ? { text: d.fr, tag: 'fr' } : { text: d.en, tag: 'en' };
}

/**
 * What I don't eat (#/phrases/diet): a checkbox per DIET_LINES entry (data-change="diet" data-id, checked when in
 * s.diet), Show to staff (data-action="diet-big"), a warning about hidden pork, bonito and lard, then the ticked
 * lines with ▶ Play (data-action="say", only when speechSynthesis exists) and their Zhuyin.
 * @param {import('../state.js').AppState} s
 * @returns {string}
 */
export function renderDiet(s) {
  const L = s.lang;
  const canSpeak = typeof speechSynthesis !== 'undefined';
  const picked = dietLines(s.diet);
  return `
    <div class="back"><a href="#/phrases" class="small">${tr(L, 'allCategories')}</a></div>
    <h1>🥢 ${tr(L, 'diet.title')}</h1>
    <p class="muted small">${tr(L, 'diet.intro')}</p>
    <div class="card">${DIET_LINES.map(d => {
      const m = dietMeaning(d, L);
      return `
      <label class="row check" style="color:var(--text)">
        <input type="checkbox" data-change="diet" data-id="${esc(d.id)}" ${s.diet.includes(d.id) ? 'checked' : ''}>
        <span lang="${m.tag}">${esc(m.text)}</span>${L === 'zh_TW' ? '' : ` <span class="muted" lang="zh-TW">${esc(d.zh_TW)}</span>`}
      </label>`;
    }).join('')}
    </div>
    <p><button class="btn primary" data-action="diet-big">${tr(L, 'diet.show')}</button></p>
    <p class="muted small" role="note">⚠️ ${tr(L, 'diet.warn')}</p>
    ${picked.length ? `<h2>${tr(L, 'diet.picked')}</h2>
    <p class="muted small">${canSpeak ? `${tr(L, 'tapToHear')}<br>` : ''}${tr(L, 'toneLegend')}</p>` : ''}
    ${picked.map(d => {
      const m = dietMeaning(d, L);
      return `<div class="card phrase">
      <div class="row spread">
        <span class="meta" lang="${m.tag}">${esc(m.text)}</span>
        ${canSpeak ? `<button class="btn small" data-action="say" data-say="${esc(d.zh_TW)}">${tr(L, 'play')}</button>` : ''}
      </div>
      ${zhuyinBlock(d)}
    </div>`;
    }).join('')}`;
}

/**
 * The big card for the ticked diet lines: each line in Chinese (giant for one or two lines, a size smaller for more,
 * so the card stays readable without much scrolling), then their meanings in the UI language. "" for none.
 * @param {string[]} ids
 * @param {import('../lang.js').Lang} L
 * @returns {string}
 */
export function dietCard(ids, L) {
  const lines = dietLines(ids);
  if (!lines.length) return '';
  const size = lines.length <= 2 ? 'big' : 'mid';
  const hint = L === 'zh_TW' ? '' : `<div class="hint" lang="${langTag(L)}">${lines.map(d => esc(dietMeaning(d, L).text)).join(' · ')}</div>`;
  return `${lines.map(d => `<div class="${size}" lang="zh-TW">${esc(d.zh_TW)}</div>`).join('')}${hint}`;
}

/**
 * One phrase: meaning, buttons, then Chinese with Zhuyin and per-symbol pronunciation.
 * Emits: data-action="speak" (only when speechSynthesis exists) | "show-phrase", data-id = phrase id.
 * @param {import('../types.js').Phrase & { zhuyin: string }} ph
 * @param {import('../lang.js').Lang} L
 * @returns {string}
 */
export function phraseCardFull(ph, L) {
  const canSpeak = typeof speechSynthesis !== 'undefined';
  const meaning = phraseMeaning(ph, L);
  return `<div class="card phrase">
    <div class="row spread">
      <span class="meta" lang="${meaning.tag}">${esc(meaning.text)}</span>
      <span class="row">
        ${canSpeak ? `<button class="btn small" data-action="speak" data-id="${esc(ph.id)}">${tr(L, 'play')}</button>` : ''}
        <button class="btn small" data-action="show-phrase" data-id="${esc(ph.id)}">${tr(L, 'show')}</button>
      </span>
    </div>
    ${zhuyinBlock(ph)}
  </div>`;
}

/**
 * Markup for a phrase on the big card: the Chinese and its meaning (French in the French UI when the phrase
 * has it, else English), each with its lang attribute.
 * @param {import('../types.js').Phrase & { zhuyin: string }} ph
 * @param {import('../lang.js').Lang} [L]  UI language; English meaning when left out
 * @returns {string}
 */
export function phraseCard(ph, L) {
  const meaning = phraseMeaning(ph, L);
  return `<div class="big" lang="zh-TW">${esc(ph.zh_TW)}</div><div class="hint" lang="${meaning.tag}">${esc(meaning.text)}</div>`;
}

/**
 * What the device voice reads for a phrase (▶ Play and the big card's 🔊): its `tts` respelling when it has
 * one (for phrases the voice engine mispronounces), else the Chinese.
 * @param {import('../types.js').Phrase} ph
 * @returns {string}
 */
export function phraseSay(ph) {
  return ph.tts || ph.zh_TW;
}

/**
 * Tips grouped by category: one card per tip.
 * @param {import('../types.js').Tip[]} tips
 * @param {string} L
 * @returns {string}
 */
function tipGroups(tips, L) {
  return groupBy(tips, t => t.category).map(([cat, list]) => `
      <h2>${tr(L, `cat.${cat}`)}</h2>
      ${list.map(t => `<div class="card"><div class="title">${esc(localized(t, 'title', L))}</div><p>${esc(localized(t, 'body', L))}</p></div>`).join('')}
    `).join('');
}

/**
 * Tips tab (#/tips): two tiles linking to the recommended apps (#/apps) and the knowledge topics (#/learn),
 * then the general tips (scope "global"), then one section per city that has its own tips.
 * A tip's scope is a city_en string or a list of them (e.g. Taipei and New Taipei share a transit tip).
 * @param {import('../state.js').AppState} s
 * @returns {string}
 */
export function renderTips(s) {
  const L = s.lang;
  const tiles = [
    { href: '#/apps', icon: '📱', label: tr(L, 'apps.title'), n: (s.data.apps || []).length },
    { href: '#/learn', icon: '📖', label: tr(L, 'learn.title'), n: (s.data.topics || []).length },
  ];
  const scopesOf = t => [].concat(t.scope);
  const global = s.data.tips.filter(t => scopesOf(t).includes('global'));
  const cities = [...new Set(s.data.tips.filter(t => !scopesOf(t).includes('global')).flatMap(scopesOf))];
  const cityName = en => {
    const p = s.data.places.find(x => x.location.city_en === en);
    return p ? localized(p.location, 'city', L) : en;
  };
  return `
    <h1>${tr(L, 'tips')}</h1>
    ${emergencyCard(L)}
    <div class="tiles">${tiles.map(t => `
      <a class="tile" href="${t.href}">
        <span class="tile-icon">${t.icon}</span>
        <span class="tile-label">${t.label}</span>
        ${t.n ? `<span class="tile-count">${t.n}</span>` : ''}
      </a>`).join('')}
    </div>
    ${tipGroups(global, L)}
    ${cities.map(city => `
      <h1>${esc(cityName(city))}</h1>
      ${tipGroups(s.data.tips.filter(t => scopesOf(t).includes(city)), L)}
    `).join('')}
  `;
}

/** Emergency numbers on the Tips tab: what is shown, what is dialled (tel:) and the label key in lang.js. */
export const EMERGENCY_NUMBERS = Object.freeze([
  { n: '110', tel: '110', key: 'sos.police' },
  { n: '119', tel: '119', key: 'sos.fire' },
  { n: '112', tel: '112', key: 'sos.112' },
  { n: '1990', tel: '1990', key: 'sos.1990' },
  { n: '0800-011-765', tel: '0800011765', key: 'sos.tourism' },
]);

/**
 * The emergency card at the top of the Tips tab: one tel: link per EMERGENCY_NUMBERS entry, number first.
 * @param {import('../lang.js').Lang} L
 * @returns {string}
 */
export function emergencyCard(L) {
  return `<div class="card">
    <div class="title">🆘 ${tr(L, 'sos.title')}</div>
    <div class="row" style="margin-top:8px">${EMERGENCY_NUMBERS.map(e => `
      <a class="btn" href="tel:${e.tel}"><b>${e.n}</b> ${tr(L, e.key)}</a>`).join('')}
    </div>
  </div>`;
}
