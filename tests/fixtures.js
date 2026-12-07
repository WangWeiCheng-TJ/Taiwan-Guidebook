// Shared test data: the real built guidebook plus a few hand-made entries.
import { readFileSync } from 'node:fs';

/** @type {import('../app/js/types.js').Guidebook} */
export const guidebook = JSON.parse(readFileSync(new URL('../app/data/guidebook.json', import.meta.url), 'utf8'));
export const places = guidebook.places;

/** Dishes to try with no shop chosen yet. Tainan's real ones all have shops now, so the tests use these. */
export const sampleDishes = [
  { id: 'milkfish', dish: { en: 'Milkfish', zh_TW: '虱目魚', fr: 'Poisson-lait (chanos)' } },
  { id: 'fish-skin-soup', dish: { en: 'Fish skin soup', zh_TW: '魚皮湯', fr: 'Soupe de peau de poisson' } },
];

/** The guidebook with sampleDishes as Tainan's dishes to try */
export const guidebookWithDishes = {
  ...guidebook,
  food: guidebook.food.map(c => (c.city_en === 'Tainan City' ? { ...c, to_try: sampleDishes } : c)),
};

export const chihkan = places.find(p => p.id === 'chihkan-tower');
export const dadaocheng = places.find(p => p.id === 'dadaocheng-dihua-street');

/** Tainan Station, roughly 1 km from Chihkan Tower */
export const tainanStation = { lat: 22.9971, lng: 120.2127, source: 'gps', label: 'your location' };

/** @type {import('../app/js/types.js').LogEntry[]} */
export const sampleLog = [
  { id: 'b', date: '2026-11-03', placeId: 'lukang-longshan-temple', name: '', stars: 2, note: 'boring for me' },
  { id: 'c', date: '2026-11-03', placeId: null, name: 'Curry shop', stars: null, note: 'too salty' },
  { id: 'a', date: '2026-11-02', placeId: 'jiufen-gold-mountain', name: '', stars: 5, note: 'loved the views' },
];
