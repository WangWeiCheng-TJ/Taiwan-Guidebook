# Drafts waiting for owner review

Researched content that is not published yet. Nothing here goes into the app: the build reads `data/` only. A draft moves to `data/` after the owner has checked it against its sources (`CLAUDE.md`: researched facts are checked before merging).

## Attractions (Wave 4, 2026-12-07)

One place per city for five cities that have food notes but no attraction yet. Each file follows `schema/attraction.schema.json`, has English, 繁中 and French text, must-see items with reasons, a timeline and a `metadata.sources` list, and is marked `"generated_by": "Claude draft — pending owner review"`.

Written by Claude from general knowledge. **None of the source URLs has been opened yet**: they are where to check, not proof. Each file's `metadata.to_verify` lists the claims Claude was least sure of; the checklist below repeats them.

| Draft | City (`city_en`) | Check first |
|---|---|---|
| [keelung-miaokou-dianji.json](attractions/keelung-miaokou-dianji.json) | Keelung City | founding year (1873 or 1875), street number and coordinates, WWII damage and rebuilding, when stalls were numbered |
| [taoyuan-daxi-old-street.json](attractions/taoyuan-daxi-old-street.json) | Taoyuan City | origin of the name 大嵙崁, Lin Ben Yuan years in Daxi, years of the street rebuilding, bus terminal name, 大溪橋 details |
| [kaohsiung-pier2-hamasen.json](attractions/kaohsiung-pier2-hamasen.json) | Kaohsiung City | Takao Station (1900?), harbour works (1908–1912?), warehouses (1973?) and the fireworks story, 武德殿 year (1924?), light rail station names |
| [yilan-lanyang-museum.json](attractions/yilan-lanyang-museum.json) | Yilan County | opening date (2010), whether the visit starts on the top floor, when 烏石港 silted up, hours, closing day and ticket |
| [hualien-pine-garden.json](attractions/hualien-pine-garden.json) | Hualien County | build year (1942 or 1943), heritage designation, post-war use, number of storeys, whether the Pacific Poetry Festival is still held there |

For every draft also check:

- [ ] Coordinates: open them in a map; they were estimated, not looked up.
- [ ] Address, district and transport times.
- [ ] Hours and tickets. None of the drafts states them; `free_entry` is set only for 廟口 (temple and street) and 大溪老街 (a street, also `always_open`).
- [ ] The sources: open each URL, replace the ones that don't support the text, add the pages actually read.
- [ ] The French text (machine-quality; read it once).

## Moving a draft into the app

1. Fix what the check found, then delete `metadata.to_verify` (the build doesn't need it and it would be bundled) and change `metadata.generated_by` once the review is done.
2. Move the file to `data/attractions/` with the same name: the `id` must equal the file name.
3. `npm run build`, then `npm test`. `tests/core/mustsee.test.js` now also checks the new place: `must_see` names must equal `must_see_spots_en` / `_zh`, reasons 40 to 320 characters in English and 15 to 160 in Chinese.

## Unlocking food picks for these cities

The build refuses a `data/food/<city>.json` whose `city_en` no attraction uses (`check_food_cities` in `scripts/build_dataset.py`). Once a city's draft is in `data/attractions/`, that city can get a food file built from its notes in `docs/notes/` ([keelung](../notes/keelung.md), [taoyuan](../notes/taoyuan.md), [kaohsiung](../notes/kaohsiung.md), [yilan](../notes/yilan.md), [hualien](../notes/hualien.md)). Spell the city exactly as the place does:

| File | `city_en` | `city_zh` | `city_fr` |
|---|---|---|---|
| `data/food/keelung.json` | Keelung City | 基隆市 | Keelung |
| `data/food/taoyuan.json` | Taoyuan City | 桃園市 | Taoyuan |
| `data/food/kaohsiung.json` | Kaohsiung City | 高雄市 | Kaohsiung |
| `data/food/yilan.json` | Yilan County | 宜蘭縣 | Comté de Yilan |
| `data/food/hualien.json` | Hualien County | 花蓮縣 | Comté de Hualien |
