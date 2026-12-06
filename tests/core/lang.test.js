import test from 'node:test';
import assert from 'node:assert/strict';
import { initialLang, tr, trMsg, localized, localizedList, otherLang, nextLang, LANGS } from '../../app/js/lang.js';
import { buildAskPrompt, defaultQuestion } from '../../app/js/prompt.js';
import { places, chihkan, guidebook, sampleLog } from '../fixtures.js';

test('initialLang: saved choice, else browser language', () => {
  assert.equal(initialLang('zh_TW', 'en-GB'), 'zh_TW');
  assert.equal(initialLang('fr', 'zh-TW'), 'fr');
  assert.equal(initialLang('en', 'fr-FR'), 'en');
  assert.equal(initialLang('de', 'zh-TW'), 'zh_TW');
  assert.equal(initialLang(null, 'zh-HK'), 'zh_TW');
  assert.equal(initialLang(null, 'fr-CA'), 'fr');
  assert.equal(initialLang(null, 'FR'), 'fr');
  assert.equal(initialLang(null, 'de-DE'), 'en');
  assert.equal(initialLang(undefined), 'en');
});

test('tr fills placeholders and falls back to English, then the key', () => {
  assert.equal(tr('en', 'away', { d: '2 km' }), '2 km away');
  assert.equal(tr('zh_TW', 'away', { d: '2 km' }), '距離 2 km');
  assert.equal(tr('fr', 'away', { d: '2 km' }), 'à 2 km');
  assert.equal(tr('zh_TW', 'no-such-key'), 'no-such-key');
  assert.equal(tr('fr', 'no-such-key'), 'no-such-key');
});

test('nextLang cycles the switch through every language; otherLang is the second name\'s language', () => {
  assert.deepEqual(LANGS, ['en', 'zh_TW', 'fr']);
  assert.equal(nextLang('en'), 'zh_TW');
  assert.equal(nextLang('zh_TW'), 'fr');
  assert.equal(nextLang('fr'), 'en');
  // The switch shows the language it goes to
  for (const L of LANGS) assert.equal(tr(L, 'switchTo'), { en: '中文', zh_TW: 'FR', fr: 'EN' }[L], L);
  assert.equal(otherLang('en'), 'zh_TW');
  assert.equal(otherLang('fr'), 'zh_TW', 'French UI: the Chinese name, not the English one again');
  assert.equal(otherLang('zh_TW'), 'en');
});

/** UI string keys of one table in lang.js's STRINGS, read from the source (comments skipped). */
async function tableKeys(lang) {
  const src = (await import('node:fs')).readFileSync(new URL('../../app/js/lang.js', import.meta.url), 'utf8');
  const body = src.split(`\n  ${lang}: {`)[1].split('\n  },')[0];
  // Every key, also the second and later ones on a line ("brand: '…', offline: '…'")
  return [...body.matchAll(/(?:^\s+|,\s+)(?:'([^']+)'|(\w+)):\s/gm)].map(m => m[1] || m[2]);
}

test('every English UI string has a Chinese and a French translation, and no others', async () => {
  const en = await tableKeys('en');
  assert.ok(en.length > 100);
  for (const L of ['zh_TW', 'fr']) {
    const keys = await tableKeys(L);
    assert.deepEqual(en.filter(k => !keys.includes(k)), [], `${L}: missing`);
    assert.deepEqual(keys.filter(k => !en.includes(k)), [], `${L}: not in English`);
  }
});

test('French strings keep the English placeholders and HTML tags', async () => {
  const marks = s => [...s.matchAll(/\{\w+\}|<\/?[a-z][^>]*>/g)].map(m => m[0]).sort();
  for (const key of await tableKeys('en')) assert.deepEqual(marks(tr('fr', key)), marks(tr('en', key)), key);
});

test('trMsg translates known messages only', () => {
  assert.equal(trMsg('zh_TW', 'Add a rating or a note.'), '請給個評分或寫一句筆記。');
  assert.equal(trMsg('zh_TW', 'Day 1, stop 2: something new.'), 'Day 1, stop 2: something new.');
  assert.equal(trMsg('en', 'Add a rating or a note.'), 'Add a rating or a note.');
  assert.equal(trMsg('fr', 'Add a rating or a note.'), 'Ajoutez une évaluation ou une note.');
  assert.equal(trMsg('fr', 'Could not load the trip (HTTP 404).'), 'Impossible de charger le voyage (HTTP 404).');
  assert.equal(trMsg('fr', 'Day 2, stop 3: time must be HH:MM, like 09:30.'),
    'Jour 2, étape 3 : time doit être au format HH:MM, par ex. 09:30.');
  assert.equal(trMsg('fr', 'Day 1: must be an object.'), 'Jour 1 : doit être un objet.');
  assert.equal(trMsg('fr', 'Day 1, stop 2: something new.'), 'Day 1, stop 2: something new.');
});

test('localized reads maps, paired fields and plain strings', () => {
  assert.equal(localized(chihkan, 'name', 'zh_TW'), '赤崁樓');
  assert.equal(localized(chihkan.location, 'city', 'zh_TW'), '臺南市');
  assert.equal(localized(chihkan.location, 'city', 'en'), 'Tainan City');
  const g = chihkan.foreign_visitor_guide;
  // Plain string = the English; its _zh / _fr siblings are the translations
  assert.equal(localized(g, 'best_time_to_visit', 'en'), g.best_time_to_visit);
  assert.equal(localized(g, 'best_time_to_visit', 'zh_TW'), g.best_time_to_visit_zh);
  assert.equal(localized({ best: 'Evening' }, 'best', 'zh_TW'), 'Evening', 'untranslated plain string: as is');
  assert.deepEqual(localizedList(g, 'must_see_spots', 'zh_TW'), g.must_see_spots_zh);
  assert.equal(localized(chihkan.timeline[0], 'event', 'zh_TW'), chihkan.timeline[0].event_zh);
  assert.equal(localized(null, 'x', 'en'), '');
  const tip = guidebook.tips[0];
  assert.equal(localized(tip, 'title', 'zh_TW'), tip.title_zh);
  assert.equal(localized({ title_en: 'Only English' }, 'title', 'zh_TW'), 'Only English');
});

test('localized and localizedList read French from maps and _fr fields, else fall back to English', () => {
  assert.equal(localized({ name: { en: 'Temple', zh_TW: '廟', fr: 'Temple (fr)' } }, 'name', 'fr'), 'Temple (fr)');
  assert.equal(localized({ name: { en: 'Temple', zh_TW: '廟' } }, 'name', 'fr'), 'Temple');
  assert.equal(localized({ title_en: 'T', title_zh: '標', title_fr: 'Titre' }, 'title', 'fr'), 'Titre');
  assert.equal(localized({ title_en: 'T', title_zh: '標' }, 'title', 'fr'), 'T');
  assert.equal(localized({ title_en: 'T', title_zh: '標', title_fr: '' }, 'title', 'fr'), 'T', 'an empty French string is no French');
  assert.equal(localized({ best: 'Evening', best_fr: 'Le soir' }, 'best', 'fr'), 'Le soir');
  assert.equal(localized({ best: 'Evening', best_fr: 'Le soir' }, 'best', 'en'), 'Evening');
  assert.deepEqual(localizedList({ spots_en: ['a'], spots_zh: ['甲'], spots_fr: ['à'] }, 'spots', 'fr'), ['à']);
  assert.deepEqual(localizedList({ spots_en: ['a'], spots_zh: ['甲'] }, 'spots', 'fr'), ['a']);
  assert.deepEqual(localizedList({ spots: { en: ['a'], fr: ['à'] } }, 'spots', 'fr'), ['à']);

  // The real data, French UI
  assert.equal(localized(chihkan, 'name', 'fr'), chihkan.name.fr);
  assert.equal(localized(chihkan, 'historical_narrative', 'fr'), chihkan.historical_narrative.fr);
  assert.equal(localized(chihkan.location, 'city', 'fr'), chihkan.location.city_fr);
  assert.equal(localized(chihkan.timeline[0], 'event', 'fr'), chihkan.timeline[0].event_fr);
  const g = chihkan.foreign_visitor_guide;
  assert.equal(localized(g, 'best_time_to_visit', 'fr'), g.best_time_to_visit_fr);
  assert.equal(localized(g, 'transportation', 'fr'), g.transportation_fr);
  assert.equal(localized(chihkan.cultural_significance, 'why_it_matters', 'fr'), chihkan.cultural_significance.why_it_matters_fr);
  const tip = guidebook.tips[0];
  assert.equal(localized(tip, 'body', 'fr'), tip.body_fr);
});

test('Chinese UI: Chinese default question and a reply-language line', () => {
  assert.match(defaultQuestion('plan', 'tomorrow', "Da'an", 'zh_TW'), /^請幫我規劃明天在 Da'an 的行程/);
  const ctx = { mode: 'plan', pos: null, radius: 3, area: '', customArea: "Da'an", day: 'tomorrow', question: null,
    includeLog: true, log: sampleLog, places, today: '2026-11-03', lang: 'zh_TW' };
  const p = buildAskPrompt(ctx);
  assert.match(p, /My question: 請幫我規劃/);
  assert.match(p, /Please reply in Traditional Chinese \(Taiwan\)\.$/);
  assert.doesNotMatch(buildAskPrompt({ ...ctx, lang: 'en' }), /Traditional Chinese/);
});

test('French UI: French default questions and a reply-language line', () => {
  assert.match(defaultQuestion('near', 'today', '', 'fr'), /^Que faire dans les prochaines heures autour d’ici \?/);
  assert.equal(defaultQuestion('plan', 'tomorrow', "Da'an", 'fr'),
    'Proposez-moi un programme pour demain à Da\'an : quelques lieux dans un ordre de marche logique, et un endroit où manger. Tenez compte de ce que j’aime et de ce que je n’aime pas.');
  assert.match(defaultQuestion('plan', 'today', '', 'fr'), /^Proposez-moi un programme pour aujourd’hui : /);
  const ctx = { mode: 'plan', pos: null, radius: 3, area: '', customArea: "Da'an", day: 'tomorrow', question: null,
    includeLog: true, log: sampleLog, places, today: '2026-11-03', lang: 'fr' };
  const p = buildAskPrompt(ctx);
  assert.match(p, /My question: Proposez-moi un programme pour demain/);
  assert.match(p, /\n\nPlease reply in French\.$/);
  assert.doesNotMatch(p, /Traditional Chinese/);
  assert.match(buildAskPrompt({ ...ctx, wantPlan: true }), /Please reply in French\.\n\n/, 'before the plan request');
});
