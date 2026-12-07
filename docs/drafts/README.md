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

**Wave E (2026-12-07): every city with a place now has a `data/food/<city>.json`** (19 files). `city_en`, `city_zh` and `city_fr` are spelled as the places' (`check_food_cities` in `scripts/build_dataset.py` enforces it).

- Keelung, Taoyuan, Kaohsiung, Yilan and Hualien: picks from the owner's notes in `docs/notes/` (`"source": "threads:@zeke_6973"`; 牛巴達 `"owner:google-maps"`). Names and addresses are as in the notes, which come from netizen maps and are not checked yet. Open: 米栗豆 or 米粿豆 (Kaohsiung); 丹丹漢堡 and 烏弄原生茶飲 have no branch; 牛巴達 has coordinates but no address. The 忠貞 米干 heritage note (Yunnan–Burma troops, 忠貞新村) is Claude's.
- Changhua, Hsinchu City, Taichung and Chiayi City: a few well-known shops written by Claude from general knowledge, marked `"source": "claude:unverified"`. **Check each name, address and heritage note on Google Maps or the shop's page before a release, or delete the pick:**
  - [ ] 阿璋肉圓, 貓鼠麵, 玉珍齋 (heritage: Qing-era Lukang bakery), 阿振肉包
  - [ ] 新復珍商行 (heritage: late-Qing bakery, 竹塹餅)
  - [ ] 宮原眼科 (heritage: 1920s eye clinic of Miyahara Takeo), 第四信用合作社, 春水堂 四維創始店
  - [ ] 噴水雞肉飯, 林聰明沙鍋魚頭
- Hsinchu County, Miaoli, Nantou, Yunlin, Chiayi County, Pingtung, Taitung, Penghu, Kinmen and Lienchiang: no shop yet, only `to_try` dishes (regional specialties). Add picks when the owner has some.
- The Paopao ice (Keelung) and 宮原眼科 heritage notes, and the seasons in `to_try` (Dahu strawberries, Donggang tuna, flying fish), are Claude's too: check them with the list above.
