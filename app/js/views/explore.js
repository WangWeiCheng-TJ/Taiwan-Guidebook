import { esc, clip, today } from '../util.js';
import { gpsDistance, fmtKm, sortByDistance } from '../geo.js';
import { cities } from '../data.js';
import { places } from '../state.js';
import { tr, localized, otherLang } from '../lang.js';
import { locationPanel, placeName, langTag, appealBadge } from './common.js';
import { renderTodayCard } from './trip.js';
import { stayHereRow } from './stay.js';
import { renderFoodBrowse } from './food.js';

/**
 * Explore tab (#/explore): today's plan card, "Take me back" to the stay here (stayHereRow), location panel,
 * the Places / Food switch (data-action="explore-view" data-view, one of EXPLORE_VIEWS; s.exploreView), city
 * filter chips, place cards, then the food browser (renderFoodBrowse).
 * Cards are sorted by distance when s.pos is set and link to #/place/<id>. They show the distance only from
 * GPS (gpsDistance). A picked city is no one's position: its own places come first, then the others by
 * distance from its centre.
 * A card shows the place's appeal badge (appealBadge), and a "Visited" badge when the log has an entry for the place.
 * Emits: data-action="city" data-city="<city_en|all>" (the filter key stays English; labels follow s.lang;
 * aria-pressed on the chosen one).
 * @param {import('../state.js').AppState} s
 * @returns {string}
 */
export function renderExplore(s) {
  const L = s.lang;
  const city = s.exploreCity;
  const sorted = sortByDistance(places().filter(p => city === 'all' || p.location.city_en === city), s.pos);
  const picked = s.pos?.source === 'pick' ? s.pos.city : null;
  const list = picked
    ? [...sorted.filter(p => p.location.city_en === picked), ...sorted.filter(p => p.location.city_en !== picked)]
    : sorted;
  const visited = new Set(s.log.map(e => e.placeId).filter(Boolean));
  const cityLabel = c => {
    const p = places().find(x => x.location.city_en === c);
    return p ? localized(p.location, 'city', L) : c;
  };
  const chips = ['all', ...cities(places())].map(c =>
    `<button class="chip ${c === city ? 'on' : ''}" data-action="city" data-city="${esc(c)}" aria-pressed="${c === city}">${c === 'all' ? tr(L, 'all') : esc(cityLabel(c))}</button>`
  ).join('');
  const other = otherLang(L);
  const show = EXPLORE_VIEWS.includes(s.exploreView) ? s.exploreView : 'all';
  const seg = EXPLORE_VIEWS.map(v =>
    `<button class="${v === show ? 'on' : ''}" data-action="explore-view" data-view="${v}" aria-pressed="${v === show}">${tr(L, `explore.${v}`)}</button>`
  ).join('');

  return `
    <h1>${tr(L, 'explore')}</h1>
    ${renderTodayCard(s, today())}
    ${stayHereRow(s)}
    ${locationPanel(s)}
    <div class="seg" role="group" aria-label="${esc(tr(L, 'explore.show'))}">${seg}</div>
    <div class="chips">${chips}</div>
    ${show === 'food' ? '' : placeCards(s, list, visited, other)}
    ${show === 'places' ? '' : renderFoodBrowse(s)}
  `;
}

/** Explore's segmented switch: places and food, places only, food only. */
export const EXPLORE_VIEWS = ['all', 'places', 'food'];

/**
 * The place cards, or a line saying there are none.
 * @param {import('../state.js').AppState} s
 * @param {import('../types.js').Place[]} list
 * @param {Set<string>} visited
 * @param {import('../lang.js').Lang} other
 * @returns {string}
 */
function placeCards(s, list, visited, other) {
  const L = s.lang;
  return `${list.map(p => {
      const d = gpsDistance(p, s.pos);
      return `<a class="card" href="#/place/${esc(p.id)}">
        <div class="row spread">
          <span class="title">${esc(placeName(p, L))}</span>
          <span>${appealBadge(p, 'place', L)}${visited.has(p.id) ? ` <span class="badge">${tr(L, 'visited')}</span>` : ''}</span>
        </div>
        <div class="meta"><span lang="${langTag(other)}">${esc(placeName(p, other))}</span> · ${esc(localized(p.location, 'district', L))}, ${esc(localized(p.location, 'city', L))}${d != null ? ` · <b>${fmtKm(d)}</b>` : ''}</div>
        <p>${esc(clip(localized(p, 'summary', L), 150))}</p>
      </a>`;
    }).join('') || `<p class="muted">${tr(L, 'noPlaces')}</p>`}`;
}
