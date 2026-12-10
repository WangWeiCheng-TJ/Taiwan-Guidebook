import { esc, clip, today } from '../util.js';
import { gpsDistance, fmtKm, km } from '../geo.js';
import { cities, districtsOf } from '../data.js';
import { places } from '../state.js';
import { tr, localized, otherLang } from '../lang.js';
import { locationPanel, placeName, langTag, appealBadge, cityName } from './common.js';
import { renderTodayCard } from './trip.js';
import { stayHereRow } from './stay.js';
import { renderFoodBrowse } from './food.js';
import { isSaved, placeKey } from '../saved.js';
import { buildExploreGpx, buildSavedGpx } from '../gpx.js';
import { emptyFilters, filterPlaces, filterFood, areaCenter, activeCount, PLACE_GROUPS, FOOD_GROUPS, ERA_FILTERS,
  APPEAL_FILTERS, AREA_MODES, RADII, mappableFood } from '../filter.js';

/**
 * Explore tab (#/explore): today's plan card, "Take me back" to the stay here (stayHereRow), location panel,
 * the Places / Food switch (data-action="explore-view" data-view, one of EXPLORE_VIEWS; s.exploreView), the filter
 * bar (Filters with the number on, Reset, List / Map), the filter panel when open, city filter chips, the map in
 * Map view (#explore-map, drawn by main.js with mapview.js), then #explore-results: place cards and the food browser
 * (renderFoodBrowse).
 * Cards are sorted by distance when s.pos is set and link to #/place/<id>. They show the distance only from
 * GPS (gpsDistance), or from the pin in 'pin' mode. A picked city is no one's position: its own places come first,
 * then the others by distance from its centre.
 * A card shows the place's appeal badge (appealBadge), and a "Visited" badge when the log has an entry for the place.
 * Emits: data-action="city" data-city="<city_en|all>" (the filter key stays English; labels follow s.lang;
 * aria-pressed on the chosen one); data-action="filter-saved" (the Saved toggle in the filter bar, aria-pressed:
 * only the places and picks saved with "Want to go", in the list and on the map); the filter controls listed at
 * renderFilterPanel. A saved place's card shows a ★ badge.
 * @param {import('../state.js').AppState} s
 * @returns {string}
 */
export function renderExplore(s) {
  const L = s.lang;
  const f = filtersOf(s);
  const city = s.exploreCity;
  const cityLabel = c => cityName(c, L);
  const chips = ['all', ...cities(places())].map(c =>
    `<button class="chip ${c === city ? 'on' : ''}" data-action="city" data-city="${esc(c)}" aria-pressed="${c === city}">${c === 'all' ? tr(L, 'all') : esc(cityLabel(c))}</button>`
  ).join('');
  const show = EXPLORE_VIEWS.includes(s.exploreView) ? s.exploreView : 'all';
  const seg = EXPLORE_VIEWS.map(v =>
    `<button class="${v === show ? 'on' : ''}" data-action="explore-view" data-view="${v}" aria-pressed="${v === show}">${tr(L, `explore.${v}`)}</button>`
  ).join('');
  const layout = s.exploreLayout === 'map' ? 'map' : 'list';
  const layoutSeg = ['list', 'map'].map(v =>
    `<button class="${v === layout ? 'on' : ''}" data-action="explore-layout" data-layout="${v}" aria-pressed="${v === layout}">${tr(L, `explore.${v}`)}</button>`
  ).join('');
  const n = activeCount(f, city);

  return `
    <h1>${tr(L, 'explore')}</h1>
    ${renderTodayCard(s, today())}
    ${stayHereRow(s)}
    ${locationPanel(s)}
    <div class="seg" role="group" aria-label="${esc(tr(L, 'explore.show'))}">${seg}</div>
    <div class="filter-bar">
      <button class="btn small" data-action="filter-toggle" aria-expanded="${!!s.filterOpen}" aria-controls="filter-panel">☰ ${tr(L, 'filter.button')}${n ? ` <span class="count">${n}</span>` : ''}</button>
      <button class="btn small${f.saved ? ' save-on' : ''}" data-action="filter-saved" aria-pressed="${!!f.saved}"><span aria-hidden="true">${f.saved ? '★' : '☆'}</span> ${tr(L, 'saved.filter')}${savedOf(s).length ? ` <span class="count">${savedOf(s).length}</span>` : ''}</button>
      ${n ? `<button class="btn small" data-action="filter-reset">${tr(L, 'filter.reset')}</button>` : ''}
      <div class="seg" role="group" aria-label="${esc(tr(L, 'explore.layout'))}">${layoutSeg}</div>
    </div>
    <div id="filter-panel">${renderFilterPanel(s)}</div>
    ${f.area === 'all' || f.area === 'city' ? `<div class="chips">${chips}</div>` : ''}
    <div id="explore-notes">${renderExploreNotes(s)}</div>
    ${layout === 'map' ? renderMapBox(s) : ''}
    <div id="explore-results">${renderExploreResults(s)}</div>
  `;
}

/** Explore's segmented switch: places and food, places only, food only. */
export const EXPLORE_VIEWS = ['all', 'places', 'food'];

/**
 * The state's filters (a view model made without them, as in older tests, has none set).
 * @param {import('../state.js').AppState} s
 * @returns {import('../filter.js').Filters}
 */
export function filtersOf(s) {
  return s.filters || emptyFilters();
}

/**
 * The saved keys (a view model made without them, as in older tests, has none).
 * @param {import('../state.js').AppState} s
 * @returns {string[]}
 */
export function savedOf(s) {
  return Array.isArray(s.saved) ? s.saved : [];
}

/**
 * The filter panel, or "" when it is closed. Emits:
 * - data-action="filter-chip" data-dim="cats|foods|eras|appeal" data-value (aria-pressed)
 * - data-action="filter-veg" (aria-pressed)
 * - data-action="area-mode" data-mode="all|gps|city|pin" (aria-pressed)
 * - data-action="radius-km" data-km (aria-pressed), in 'gps' and 'pin' modes
 * - data-change="district" (a select), in 'city' mode with a city picked
 * - form data-form="pin" with fields lat and lng, in 'pin' mode
 * - data-action="export-gpx" (downloads exploreGpx as GPX_FILE)
 * @param {import('../state.js').AppState} s
 * @returns {string}
 */
export function renderFilterPanel(s) {
  if (!s.filterOpen) return '';
  const L = s.lang;
  const f = filtersOf(s);
  const chip = (dim, value, label, on) =>
    `<button class="chip ${on ? 'on' : ''}" data-action="filter-chip" data-dim="${dim}" data-value="${esc(value)}" aria-pressed="${on}">${esc(label)}</button>`;
  const group = (id, title, body) => `<div class="filter-group" role="group" aria-labelledby="fg-${id}">
      <div class="filter-title" id="fg-${id}">${esc(title)}</div>
      <div class="chips">${body}</div>
    </div>`;
  const show = EXPLORE_VIEWS.includes(s.exploreView) ? s.exploreView : 'all';
  const veg = `<button class="chip ${f.veg ? 'on' : ''}" data-action="filter-veg" aria-pressed="${f.veg}">${tr(L, 'filter.veg')}</button>`;
  return `<section class="panel filter-panel" aria-label="${esc(tr(L, 'filter.label'))}">
    ${group('area', tr(L, 'area.title'), AREA_MODES.map(m =>
      `<button class="chip ${f.area === m ? 'on' : ''}" data-action="area-mode" data-mode="${m}" aria-pressed="${f.area === m}">${esc(tr(L, `area.${m}`))}</button>`).join(''))}
    ${renderAreaDetail(s)}
    ${show === 'food' ? '' : group('cats', tr(L, 'filter.cats'), Object.keys(PLACE_GROUPS).map(g => chip('cats', g, tr(L, `filter.place.${g}`), f.cats.includes(g))).join(''))}
    ${show === 'places' ? '' : group('foods', tr(L, 'filter.foods'), Object.keys(FOOD_GROUPS).map(g => chip('foods', g, tr(L, `filter.food.${g}`), f.foods.includes(g))).join('') + veg)}
    ${group('appeal', tr(L, 'filter.appeal'), APPEAL_FILTERS.map(a => chip('appeal', a, tr(L, a === 'heritage' ? 'appeal.heritage' : 'appeal.placePure'), f.appeal.includes(a))).join(''))}
    ${group('eras', tr(L, 'filter.eras'), ERA_FILTERS.map(e => chip('eras', e, tr(L, `era.${e}`), f.eras.includes(e))).join(''))}
    <div class="filter-group">
      <button class="btn small" data-action="export-gpx" aria-describedby="gpx-hint"><span aria-hidden="true">⤓</span> ${tr(L, 'gpx.export')}</button>
      <p class="muted small" id="gpx-hint">${tr(L, 'gpx.hint')}</p>
    </div>
  </section>`;
}

/**
 * The GPX file of what Explore shows (data-action="export-gpx"): with the Saved toggle on, the whole "Want to go"
 * list (buildSavedGpx); otherwise the filtered places and food picks, as the Places / Food switch says.
 * @param {import('../state.js').AppState} s
 * @returns {{ gpx: string, count: number }}
 */
export function exploreGpx(s) {
  const L = s.lang;
  if (filtersOf(s).saved) return buildSavedGpx(savedOf(s), places(), s.data?.food || [], L);
  const show = EXPLORE_VIEWS.includes(s.exploreView) ? s.exploreView : 'all';
  return buildExploreGpx(show === 'food' ? [] : explorePlaces(s), show === 'places' ? [] : exploreFood(s), L);
}

/**
 * Under the area modes: the radius chips ('gps', 'pin'), the pin form ('pin'), the district picker ('city').
 * @param {import('../state.js').AppState} s
 * @returns {string}
 */
function renderAreaDetail(s) {
  const L = s.lang;
  const f = filtersOf(s);
  if (f.area === 'gps' || f.area === 'pin') {
    const radii = `<div class="chips" role="group" aria-label="${esc(tr(L, 'area.radius'))}"><span class="filter-title">${tr(L, 'area.radius')}</span>${RADII.map(r =>
      `<button class="chip ${f.radiusKm === r ? 'on' : ''}" data-action="radius-km" data-km="${r}" aria-pressed="${f.radiusKm === r}">${r} km</button>`).join('')}</div>`;
    if (f.area === 'gps') return radii;
    const pin = f.pin;
    return `${radii}
      <form class="pin-form" data-form="pin">
        <label>${tr(L, 'area.lat')} <input name="lat" inputmode="decimal" autocomplete="off" value="${pin ? esc(pin.lat) : ''}" placeholder="25.0330"></label>
        <label>${tr(L, 'area.lng')} <input name="lng" inputmode="decimal" autocomplete="off" value="${pin ? esc(pin.lng) : ''}" placeholder="121.5654"></label>
        <button class="btn small" type="submit">${tr(L, 'area.setPin')}</button>
      </form>`;
  }
  if (f.area === 'city') {
    if (s.exploreCity === 'all') return `<p class="muted small">${tr(L, 'area.chooseCity')}</p>`;
    const options = districtsOf(places(), s.exploreCity).map(d => {
      const p = places().find(x => x.location.city_en === s.exploreCity && x.location.district_en === d);
      return `<option value="${esc(d)}" ${d === f.district ? 'selected' : ''}>${esc(p ? localized(p.location, 'district', L) : d)}</option>`;
    }).join('');
    return `<label class="locate-pick">${tr(L, 'area.district')}
      <select data-change="district"><option value="">${tr(L, 'area.allDistricts')}</option>${options}</select>
    </label>`;
  }
  return '';
}

/**
 * Lines that explain what the filters cannot do: no GPS or pin yet, food without coordinates, food without eras,
 * vegetarian only where the data says so.
 * @param {import('../state.js').AppState} s
 * @returns {string}
 */
export function renderExploreNotes(s) {
  const L = s.lang;
  const f = filtersOf(s);
  const center = areaCenter(f, s.pos);
  const food = EXPLORE_VIEWS.includes(s.exploreView) && s.exploreView !== 'places';
  const notes = [];
  if (f.area === 'gps' && !center) notes.push('area.noGps');
  if (f.area === 'pin' && !center) notes.push('area.noPin');
  if (center && food) notes.push('area.foodNote');
  if (f.eras.length && food) notes.push('filter.eraFoodNote');
  if (f.veg && food) notes.push('filter.vegNote');
  if (f.saved && !savedOf(s).length) notes.push('saved.none');
  return notes.map(k => `<p class="muted small">${tr(L, k)}</p>`).join('');
}

/**
 * The map box (Map view): main.js draws the map into it, or says it needs a connection.
 * @param {import('../state.js').AppState} s
 * @returns {string}
 */
function renderMapBox(s) {
  const L = s.lang;
  const f = filtersOf(s);
  return `<div class="map-box" id="explore-map" role="region" aria-label="${esc(tr(L, 'map.label'))}"><p class="muted small">${tr(L, 'map.loading')}</p></div>
    <p class="map-legend small"><span class="swatch place" aria-hidden="true"></span> ${tr(L, 'map.legendPlaces')}
      <span class="swatch food" aria-hidden="true"></span> ${tr(L, 'map.legendFood')}${f.area === 'pin' ? ` · ${tr(L, 'map.pinHint')}` : ''}
      <br><span id="map-count">${renderMapCount(s)}</span></p>`;
}

/**
 * How many markers the map plots: the filtered places, and the filtered food picks that have coordinates
 * (main.js currentMapPoints draws the same lists).
 * @param {import('../state.js').AppState} s
 * @returns {string}
 */
export function renderMapCount(s) {
  return tr(s.lang, 'map.count', { places: explorePlaces(s).length, food: mappableFood(exploreFood(s)).length });
}

/**
 * The places that pass Explore's filters, in the order the cards list them.
 * @param {import('../state.js').AppState} s
 * @returns {import('../types.js').Place[]}
 */
export function explorePlaces(s) {
  const f = filtersOf(s);
  const center = areaCenter(f, s.pos);
  const kept = filterPlaces(places(), f, s.exploreCity, s.pos, savedOf(s));
  const from = f.area === 'pin' && center ? center : s.pos;
  const sorted = from ? [...kept].sort((a, b) => km(from, a.location.coordinates) - km(from, b.location.coordinates)) : kept;
  const picked = !center && s.pos?.source === 'pick' ? s.pos.city : null;
  return picked
    ? [...sorted.filter(p => p.location.city_en === picked), ...sorted.filter(p => p.location.city_en !== picked)]
    : sorted;
}

/**
 * The food cities that pass Explore's filters (filterFood).
 * @param {import('../state.js').AppState} s
 * @returns {import('../types.js').FoodCity[]}
 */
export function exploreFood(s) {
  return filterFood(s.data?.food || [], filtersOf(s), s.exploreCity, s.pos, savedOf(s));
}

/**
 * #explore-results: the place cards and the food browser, as the Places / Food switch says.
 * @param {import('../state.js').AppState} s
 * @returns {string}
 */
export function renderExploreResults(s) {
  const L = s.lang;
  const show = EXPLORE_VIEWS.includes(s.exploreView) ? s.exploreView : 'all';
  const visited = new Set(s.log.map(e => e.placeId).filter(Boolean));
  const filtered = activeCount(filtersOf(s), 'all') > 0;
  let food = '';
  if (show !== 'places') {
    food = renderFoodBrowse(s);
    // Food the filters left out entirely: say so, rather than a silent gap
    if (!food && filtered && filterFood(s.data?.food || [], emptyFilters(), s.exploreCity, null).length) {
      food = `<section class="food-browse"><h2>🍜 ${tr(L, 'foodBrowse.title')}</h2><p class="muted">${tr(L, 'foodBrowse.none')}</p></section>`;
    }
  }
  return `${show === 'food' ? '' : placeCards(s, explorePlaces(s), visited, otherLang(L), filtered)}${food}`;
}

/**
 * The place cards, or a line saying there are none.
 * @param {import('../state.js').AppState} s
 * @param {import('../types.js').Place[]} list
 * @param {Set<string>} visited
 * @param {import('../lang.js').Lang} other
 * @param {boolean} filtered  filters are on: an empty list says none match
 * @returns {string}
 */
function placeCards(s, list, visited, other, filtered) {
  const L = s.lang;
  const f = filtersOf(s);
  const pin = f.area === 'pin' ? areaCenter(f, s.pos) : null;
  return `${list.map(p => {
      const d = pin ? km(pin, p.location.coordinates) : gpsDistance(p, s.pos);
      return `<a class="card" href="#/place/${esc(p.id)}">
        <div class="row spread">
          <span class="title">${esc(placeName(p, L))}</span>
          <span>${appealBadge(p, 'place', L)}${visited.has(p.id) ? ` <span class="badge">${tr(L, 'visited')}</span>` : ''}${isSaved(savedOf(s), placeKey(p.id)) ? ` <span class="badge">★ ${tr(L, 'saved.on')}</span>` : ''}</span>
        </div>
        <div class="meta"><span lang="${langTag(other)}">${esc(placeName(p, other))}</span> · ${esc(localized(p.location, 'district', L))}, ${esc(localized(p.location, 'city', L))}${d != null ? ` · <b>${fmtKm(d)}</b>` : ''}</div>
        <p>${esc(clip(localized(p, 'summary', L), 150))}</p>
      </a>`;
    }).join('') || `<p class="muted">${tr(L, filtered ? 'filter.noPlaces' : 'noPlaces')}</p>`}`;
}
