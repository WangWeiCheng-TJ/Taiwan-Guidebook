// French content: every text a traveler reads in the content (places, phrases, tips, food) has a French
// translation, the zh fields are complete, and the French UI shows the French (falling back to English).
import test from 'node:test';
import assert from 'node:assert/strict';
import { state } from '../../app/js/state.js';
import { esc } from '../../app/js/util.js';
import { renderPlace } from '../../app/js/views/place.js';
import { phraseCard, phraseCardFull, renderTips } from '../../app/js/views/reference.js';
import { foodSheet, dishSheet, renderFoodSection } from '../../app/js/views/food.js';
import { phraseMeaning } from '../../app/js/views/common.js';
import { withParty } from '../../app/js/party.js';
import { foodFor } from '../../app/js/data.js';
import { guidebook, chihkan, sampleDishes } from '../fixtures.js';

state.data = guidebook;
const s = (over = {}) => ({ ...state, data: guidebook, ...over });
const isText = v => typeof v === 'string' && v.trim().length > 0;

// ---------- the data is trilingual ----------

for (const p of guidebook.places) {
  test(`${p.id}: French and Chinese for every text field`, () => {
    for (const key of ['name', 'summary', 'historical_narrative']) {
      assert.ok(isText(p[key].fr), `${key}.fr`);
      assert.ok(isText(p[key].zh_TW), `${key}.zh_TW`);
    }
    assert.ok(isText(p.location.city_fr), 'location.city_fr');
    assert.ok(isText(p.location.district_fr), 'location.district_fr');
    p.timeline.forEach((ev, i) => assert.ok(isText(ev.event_fr), `timeline ${i + 1} event_fr`));
    // Every _en text field of the guide and of cultural_significance has _zh and _fr; the plain English
    // best_time_to_visit has best_time_to_visit_zh and _fr.
    for (const obj of [p.cultural_significance, p.foreign_visitor_guide]) {
      for (const k of Object.keys(obj).filter(k => k.endsWith('_en'))) {
        const base = k.slice(0, -3);
        if (Array.isArray(obj[k])) {
          assert.equal(obj[`${base}_zh`]?.length, obj[k].length, `${base}_zh`);
          assert.equal(obj[`${base}_fr`]?.length, obj[k].length, `${base}_fr`);
        } else {
          assert.ok(isText(obj[`${base}_zh`]), `${base}_zh`);
          assert.ok(isText(obj[`${base}_fr`]), `${base}_fr`);
        }
      }
    }
    const g = p.foreign_visitor_guide;
    if (g.best_time_to_visit) {
      assert.ok(isText(g.best_time_to_visit_zh), 'best_time_to_visit_zh');
      assert.ok(isText(g.best_time_to_visit_fr), 'best_time_to_visit_fr');
    }
    (g.must_see || []).forEach((m, i) => {
      assert.ok(isText(m.name.fr), `must_see ${i + 1} name.fr`);
      assert.equal(m.name.fr, g.must_see_spots_fr[i], `must_see ${i + 1} name.fr = must_see_spots_fr`);
      if (m.why) assert.ok(isText(m.why.fr), `must_see ${i + 1} why.fr`);
    });
  });
}

test('every phrase has a French meaning', () => {
  for (const ph of guidebook.phrases) assert.ok(isText(ph.fr), ph.id);
});

test('every tip has a French title and body (and Chinese ones)', () => {
  for (const t of guidebook.tips) {
    for (const key of ['title_zh', 'body_zh', 'title_fr', 'body_fr']) assert.ok(isText(t[key]), `${t.id} ${key}`);
  }
});

test('every food city, label, dish and hint has French', () => {
  for (const c of guidebook.food) {
    assert.ok(isText(c.city_fr), `${c.city_en} city_fr`);
    const place = guidebook.places.find(p => p.location.city_en === c.city_en);
    assert.equal(c.city_fr, place.location.city_fr, `${c.city_en}: city_fr as the places'`);
    if (c.local_label) assert.ok(isText(c.local_label.fr), `${c.city_en} local_label.fr`);
    for (const p of c.picks) {
      if (p.dish) assert.ok(isText(p.dish.fr), `${p.id} dish.fr`);
      if (p.hint) assert.ok(isText(p.hint.fr), `${p.id} hint.fr`);
    }
    for (const d of c.to_try || []) assert.ok(isText(d.dish.fr), `${d.id} dish.fr`);
  }
});

// ---------- the French UI shows it ----------

test('place page (French UI): French name, summary, story, timeline, guide and must-see', () => {
  const out = renderPlace(s({ lang: 'fr' }), chihkan.id);
  const g = chihkan.foreign_visitor_guide;
  const c = chihkan.cultural_significance;
  for (const text of [chihkan.name.fr, chihkan.summary.fr, chihkan.historical_narrative.fr, chihkan.timeline[0].event_fr,
    chihkan.location.city_fr, g.transportation_fr, g.best_time_to_visit_fr, g.etiquette_tips_fr,
    c.why_it_matters_fr, g.must_see[0].name.fr, g.must_see[0].why.fr]) {
    assert.ok(out.includes(esc(text)), text.slice(0, 60));
  }
  assert.ok(!out.includes(esc(chihkan.summary.en)), 'not the English summary');
  // The Chinese name stays under the French title
  assert.ok(out.includes(`<div class="zh" lang="zh-TW">${chihkan.name.zh_TW}</div>`));
});

test('place page (Chinese UI): the best time to visit is in Chinese', () => {
  const out = renderPlace(s({ lang: 'zh_TW' }), chihkan.id);
  assert.ok(out.includes(esc(chihkan.foreign_visitor_guide.best_time_to_visit_zh)));
  assert.ok(!out.includes(esc(chihkan.foreign_visitor_guide.best_time_to_visit)));
});

test('place page (French UI): useful phrases show their French meaning, marked fr', () => {
  const out = renderPlace(s({ lang: 'fr' }), chihkan.id);
  const rows = [...out.matchAll(/<button class="phrase-row" data-action="phrase-sheet"[\s\S]*?<\/button>/g)].map(m => m[0]);
  assert.ok(rows.length > 0);
  for (const r of rows) assert.match(r, /<span class="muted small" lang="fr">/);
});

test('phrase cards: French in the French UI, English otherwise and when a phrase has no French', () => {
  const hello = guidebook.phrases.find(p => p.id === 'hello');
  assert.match(phraseCardFull(hello, 'fr'), new RegExp(`<span class="meta" lang="fr">${esc(hello.fr)}</span>`));
  assert.match(phraseCardFull(hello, 'en'), /<span class="meta" lang="en">Hello<\/span>/);
  assert.equal(phraseCard(hello, 'fr'), `<div class="big" lang="zh-TW">你好</div><div class="hint" lang="fr">${esc(hello.fr)}</div>`);
  const noFr = { ...hello, fr: undefined };
  assert.match(phraseCardFull(noFr, 'fr'), /<span class="meta" lang="en">Hello<\/span>/);
  assert.deepEqual(phraseMeaning(noFr, 'fr'), { text: 'Hello', tag: 'en' });
  assert.deepEqual(phraseMeaning(hello, 'zh_TW'), { text: 'Hello', tag: 'en' });
});

test('withParty: the French changes with the party size when the phrase has French party forms', () => {
  const tickets = {
    id: 't', category: 'sightseeing', en: 'Two tickets, please', fr: 'Deux billets, s’il vous plaît',
    zh_TW: '請給我兩張票', zhuyin: 'ㄑㄧㄥˇ ㄍㄟˇ ㄨㄛˇ ㄌㄧㄤˇ ㄓㄤ ㄆㄧㄠˋ', pinyin: 'qǐng gěi wǒ liǎng zhāng piào',
    party: { zh_TW: '兩', zhuyin: 'ㄌㄧㄤˇ', pinyin: 'liǎng', en_one: 'One ticket, please', en_other: '{N} tickets, please',
      fr_one: 'Un billet, s’il vous plaît', fr_other: '{N} billets, s’il vous plaît' },
  };
  assert.equal(withParty(tickets, 1).fr, 'Un billet, s’il vous plaît');
  assert.equal(withParty(tickets, 3).fr, 'Trois billets, s’il vous plaît');
  assert.equal(withParty(tickets, 10).fr, 'Dix billets, s’il vous plaît');
  assert.equal(withParty(tickets, 3).en, 'Three tickets, please');
  // Without French party forms the French is left as it is
  const { fr_one, fr_other, ...party } = tickets.party;
  assert.equal(withParty({ ...tickets, party }, 3).fr, tickets.fr);
});

test('tips (French UI): French titles and bodies, French city names', () => {
  const out = renderTips(s({ lang: 'fr' }));
  for (const t of guidebook.tips) {
    assert.ok(out.includes(esc(t.title_fr)), t.id);
    assert.ok(out.includes(esc(t.body_fr)), t.id);
  }
  const taipei = guidebook.places.find(p => p.location.city_en === 'Taipei City');
  assert.ok(out.includes(esc(taipei.location.city_fr)));
});

test('food (French UI): French dish, hint, label and city; the Chinese dish name stays', () => {
  const tainan = foodFor(guidebook.food, 'Tainan City');
  const pick = tainan.picks.find(p => p.dish && p.hint);
  const sheet = foodSheet(tainan, pick, 'fr');
  assert.ok(sheet.includes(`<div class="dish">${esc(pick.dish.fr)} (<span lang="zh-TW">${esc(pick.dish.zh_TW)}</span>)</div>`));
  assert.ok(sheet.includes(`<p>${esc(pick.hint.fr)}</p>`));
  assert.ok(sheet.includes(esc(tainan.city_fr)));
  assert.ok(sheet.includes(esc(tainan.local_label.fr)), 'a local pick shows the French label');

  const dish = sampleDishes[0];
  assert.ok(dishSheet(tainan, dish, 'fr').includes(`<div class="dish">${esc(dish.dish.fr)}</div>`));

  const section = renderFoodSection(s({ lang: 'fr', exploreCity: 'Tainan City' }));
  assert.ok(section.includes(esc(tainan.city_fr)));
  assert.ok(section.includes(esc(tainan.local_label.fr)));
  assert.ok(section.includes(`<span class="muted small">${esc(pick.dish.fr)}</span>`));

  // A pick without French shows the English
  const plain = { ...pick, dish: { en: 'Fritters', zh_TW: '蚵嗲' }, hint: { en: 'Early.', zh_TW: '早。' } };
  const out = foodSheet(tainan, plain, 'fr');
  assert.ok(out.includes('<div class="dish">Fritters (<span lang="zh-TW">蚵嗲</span>)</div>'));
  assert.ok(out.includes('<p>Early.</p>'));
});
