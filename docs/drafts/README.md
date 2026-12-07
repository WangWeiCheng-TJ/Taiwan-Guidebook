# Drafts waiting for owner review

Researched content that is not published yet. Nothing here goes into the app: the build reads `data/` only.

## Attractions

**Wave C (2026-12-07): the five Wave 4 drafts are now in `data/attractions/`**, at the owner's request, together with nine new places for North and Central Taiwan. They are still unreviewed: each keeps `"generated_by": "Claude draft — pending owner review"` (the app marks such places as drafts) and its `metadata.to_verify` list. The copies left in [attractions/](attractions/) are stale and can be deleted (`git rm docs/drafts/attractions/*.json`); edit the files in `data/attractions/`.

Written by Claude from general knowledge. **None of the source URLs has been opened yet**: they are where to check, not proof.

| Place (`data/attractions/`) | City (`city_en`) | Check first |
|---|---|---|
| keelung-miaokou-dianji.json | Keelung City | founding year (1873 or 1875), street number and coordinates, WWII damage and rebuilding, when stalls were numbered |
| taoyuan-daxi-old-street.json | Taoyuan City | origin of the name 大嵙崁, Lin Ben Yuan years in Daxi, years of the street rebuilding, bus terminal name, 大溪橋 details |
| kaohsiung-pier2-hamasen.json | Kaohsiung City | Takao Station (1900?), harbour works (1908–1912?), warehouses (1973?) and the fireworks story, 武德殿 year (1924?), light rail station names |
| yilan-lanyang-museum.json | Yilan County | opening date (2010), whether the visit starts on the top floor, when 烏石港 silted up, hours, closing day and ticket; `appeal` heritage or pure |
| hualien-pine-garden.json | Hualien County | build year (1942 or 1943), heritage designation, post-war use, number of storeys, whether the Pacific Poetry Festival is still held there |
| hsinchu-city-god-temple.json | Hsinchu City | year of the promotion to 都城隍, the "highest-ranked in Taiwan" claim, designation level, procession date |
| beipu-old-street.json | Hsinchu County | 金廣福 founding year (1834 or 1835), whether the halls can be visited, 1907 北埔事件 details, 獅山線 bus |
| longteng-broken-bridge.json | Miaoli County | bridge and station build years, Shengxing altitude, rail bike start year, address (no street number) |
| wufeng-lin-family-mansion.json | Taichung City | 1858 as the start year, 萊園 access inside 明台高中, the Fuzhou-style stage claim, tours and tickets |
| taichung-miyahara.json | Taichung City | post-war use, which storm took the roof, shop opening year (2012?), any heritage designation |
| sun-moon-lake-ita-thao.json | Nantou County | 1934 dam and the 20 m rise, 卜吉社 relocation, Lalu renaming (1999?), Thao rite timing, bus 6670 |
| beigang-chaotian-temple.json | Yunlin County | 1694 and 樹璧, 1908–1912 rebuilding, procession dates, buses from Chiayi |
| chiayi-hinoki-village.json | Chiayi City | build years, which buildings are 市定古蹟 vs 歷史建築, opening year (2013?), the sawmill claim |
| alishan-forest.json | Chiayi County | 1912 and the survey years, logging ban year, Sacred Tree dates, full railway reopening (2024), bus lines, entry fee |

For every place also check:

- [ ] Coordinates: open them in a map; they were estimated, not looked up.
- [ ] Address, district and transport times.
- [ ] Hours and tickets. None states them; `free_entry` is set only where the place is a street, a temple, a village or a free shop.
- [ ] The sources: open each URL, replace the ones that don't support the text, add the pages actually read.
- [ ] The French text (machine-quality; read it once).

Once a place is reviewed: fix what the check found, delete `metadata.to_verify` and drop "pending owner review" from `metadata.generated_by`.

## Food picks for the new cities

The build refuses a `data/food/<city>.json` whose `city_en` no attraction uses (`check_food_cities` in `scripts/build_dataset.py`). Every city above now has a place, so each can get a food file built from its notes in `docs/notes/`. Spell the city exactly as the place does:

| File | `city_en` | `city_zh` | `city_fr` |
|---|---|---|---|
| `data/food/keelung.json` | Keelung City | 基隆市 | Keelung |
| `data/food/taoyuan.json` | Taoyuan City | 桃園市 | Taoyuan |
| `data/food/kaohsiung.json` | Kaohsiung City | 高雄市 | Kaohsiung |
| `data/food/yilan.json` | Yilan County | 宜蘭縣 | Comté de Yilan |
| `data/food/hualien.json` | Hualien County | 花蓮縣 | Comté de Hualien |
| `data/food/hsinchu-city.json` | Hsinchu City | 新竹市 | Hsinchu |
| `data/food/hsinchu-county.json` | Hsinchu County | 新竹縣 | Comté de Hsinchu |
| `data/food/miaoli.json` | Miaoli County | 苗栗縣 | Comté de Miaoli |
| `data/food/taichung.json` | Taichung City | 臺中市 | Taichung |
| `data/food/nantou.json` | Nantou County | 南投縣 | Comté de Nantou |
| `data/food/yunlin.json` | Yunlin County | 雲林縣 | Comté de Yunlin |
| `data/food/chiayi-city.json` | Chiayi City | 嘉義市 | Chiayi |
| `data/food/chiayi-county.json` | Chiayi County | 嘉義縣 | Comté de Chiayi |
