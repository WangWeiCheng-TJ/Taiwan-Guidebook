# Backlog

The one place that tracks status: what is built, what is next, what waits for the owner. Design lives in [ARCHITECTURE.md](ARCHITECTURE.md), rules for implementers in [SPEC.md](SPEC.md). **City-specific data notes (places, food, free entry, transport) live in [notes/](notes/README.md), one file per city.** Newest status on top within each section. **(agy)** marks pure-logic items with a testable contract that a worker agent can implement (`.claude/skills/delegate-and-gate/SKILL.md`); everything else (research, data, UI) stays with the owner or Claude.

## Status

Built (on `main`; live at https://taiwan-guidebook.vercel.app and https://wangweicheng-tj.github.io/Taiwan-Guidebook/app/, both redeployed on every push to `main`, see Infra):

- Food for every city (Wave E, on `feat/pwa-poc`, not released): a `data/food/<city>.json` for all 19 cities and counties that have places. Keelung, Taoyuan, Kaohsiung, Yilan and Hualien have picks from the owner's notes; Changhua, Hsinchu City, Taichung and Chiayi City have a few Claude picks marked `"source": "claude:unverified"`; the other ten have `to_try` dishes only. Every pick has `appeal` (`heritage` / `pure`), and an `address_zh` where one is known. Checklist in [drafts/README.md](drafts/README.md#food-picks-for-the-new-cities).
- Iconic places (Wave I5, unreviewed, marked "pending owner review"): 14 more places in English, 繁中 and French, from 32 to 46: 故宮, 艋舺龍山寺, 北投溫泉博物館與地熱谷, 臺北101與象山 (Taipei); 野柳, 平溪與十分老街 (New Taipei); 安平古堡, 神農街 (Tainan); 蓮池潭龍虎塔, 佛光山佛陀紀念館 (Kaohsiung); 高美濕地 (Taichung); 宜蘭傳藝園區 (Yilan); 太魯閣與七星潭 (Hualien); 綠島白色恐怖紀念園區 (Taitung). Addresses were checked in a web search; coordinates are from memory except 安平古堡's (Taiwan.net.tw); history is from general knowledge. Each file lists its doubtful claims in `metadata.to_verify`.
- Places nationwide (unreviewed, marked "pending owner review"): Wave C (the five Keelung, Taoyuan, Kaohsiung, Yilan and Hualien drafts, plus North and Central Taiwan) and Wave D (Pingtung, Taitung, Penghu, Kinmen, Matsu, Orchid Island) cover all 22 cities and counties in `data/attractions/`. Checklist in [drafts/README.md](drafts/README.md).
- Knowledge topics and recommended apps: ten topics in `data/topics/` (folk religion and temples, Wenchang / Kuixing, temple architecture, layered history in architecture, ordering street food, tea and drinks; Wave H5 added night markets, outlying islands, Hakka culture and indigenous Austronesian Taiwan, pending owner review) and 10 apps in `data/apps.json`, in English, 繁中 and French. The topics are marked as Claude drafts whose sources are not yet checked.
- Numbers and prices helper (`#/phrases/numbers`): type up to six digits, see the number in large Chinese with zhuyin, hear it, show it big; read as a plain number, NT$ (塊), people, items or digit by digit, with 兩 before 百/千/萬 and measure words.
- Food picks: search (shop, dish, city, kind, in every language) and kind filter chips; a theme switch (auto, light, dark) in the top bar.
- French: a third UI and content language across the data (`fr` fields, optional, the French UI falls back to English), the build and the views.
- UI redesign: Taiwanese glass and ironwork look (tokens, cards, tab bar), with the contrast and tap-target rules of `tests/core/css.test.js` kept.
- POC: offline PWA, places with distance sort, place detail, show-to-driver, navigation links, trip log with export/import, phrases, tips, Ask AI (near me / plan a day).
- Itineraries (T1 to T3): `?trip=<https url>` links, paste an AI's plan back, the plan on My trip and Explore and in Ask AI prompts.
- Two languages: i18n building blocks (T4a) and the English / 繁中 switch for UI and content.
- Phrases: zhuyin with per-symbol romanization and spoken tones, category tiles, a most-used set, suggestions per place.
- Must-see reasons for all eight places.
- Food picks for Tainan, in Explore and Ask AI.
- Select any text, ask AI what it means (explain-selection).
- City picker when GPS isn't used.
- Ask AI about a photo: menu, sign, departure board, ticket machine or form, food label; "Ask AI about the menu" on food pick and dish sheets.
- My stay: the traveler's hotel (Chinese name and address, phone), one per city, on the device only; "Take me back" on My trip and Explore opens it on the show card.
- Full backup: one file with notes, plan and party size (version 2; older files still import), shared to the traveller's own chat or mail where the browser can share files, else downloaded; "Last backup 3 days ago · 5 notes since" on My trip; `navigator.storage.persist()` after the first saved note or plan.
- Party size: a People stepper on the phrase pages and Ask AI; templated phrases (兩, not 二) and "We are {n} people" in prompts, the prompt naming the party only after the traveler sets it. Still open: a `party` field for `two-tickets` and `table-for-two` in `data/phrases.json` (`{ zh_TW: '兩', zhuyin: 'ㄌㄧㄤˇ', pinyin: 'liǎng', en_one, en_other }`), owner to write; until then those phrases stay fixed at two.
- The place page: a photo with its credit (online only, when `photo` is complete), a collapsed OpenStreetMap iframe (online only), "Learn more" topics; the Tips tab links to Apps and Learn pages (no content yet, see Planned); SVG tab icons; bigger zhuyin on phones; tap to hear a place name or phrase.
- The show card reads aloud (second tap slower), turns 180°, keeps the screen awake.
- My stay, the full backup, Ask AI about a photo, the survival of notes across guide updates (above), and Ask later: every copied prompt kept in a list of 10 on the device, with a dot on Ask AI when questions copied offline can now be sent.
- "Taiwan through the places": one timeline across every place's events, under the eras of Taiwan's history (`#/learn/timeline`), with Copy for AI.
- A boot watchdog: when the app fails to start, a message and a Repair button (clears the service worker and caches, keeps the traveler's data).
- Accessibility and tap targets: aria-pressed chips, language tags on text only, announcements, 44px taps, contrast tokens, enforced by `tests/core/css.test.js`.
- `scripts/check_sources.py` (`npm run check:sources`): checks that the quotes in `docs/claims/<subject>.json` appear in their sources. No claims files exist yet; the script treats a missing folder as nothing to check.
- The trip log survives guide updates: a note keeps its place's name (also through export and import); a guide update names the logged or planned places it dropped.

Planned (design in [ARCHITECTURE.md](ARCHITECTURE.md)):

- More knowledge topics (the first ten are under Status).
- T4b: per-language data across schema, build, generator and app (not before it is planned; see SPEC.md, "Not in scope yet").
- A `story` content type linking several places.
- More UI and content languages (French is done).

## Feature ideas waiting for the owner

From a research pass over how other travel apps work (ranked by value, fit and risk). The ideas below were not built; each says what it needs from the owner. Ideas that were built are under Status.

- **Food pick location**: optional `address_zh`, a "near <landmark>" line, coordinates and a checked month per pick, so the driver card and "Eat nearby" work offline. Needs: the Chinese address and coordinates of the 13 Tainan picks, a near line in his own words, the checked month, the "Eat nearby" radius.
- **Know before you walk in**: an English line, meal slots, price band and practical tags (cash only, order sheet, queue) per pick. Needs: those fields for the 13 picks and 5 `to_try` dishes, the enum values, price band edges and slot boundaries, the English line.
- **Help sheet with tap-to-call numbers**: correct the emergency tip (VoLTE warning), add `tel:` buttons. Needs: the numbers and VoLTE wording checked against Taiwan.net.tw and the NCC or operators; whether to list 112, 1990 and 0800-011765 and whether 0800 numbers work from a roaming SIM; optional earthquake and typhoon tips from official sources.
- **How ordering works primer**: the steps at a small-eats counter (paper order sheet, pay first, small bills). Needs: the steps from his experience, an annotated order-sheet photo, any facts from the commercial source confirmed, and tip category or Learn topic.
- **Order card at the stall**: a show card with dish, count, measure word and modifiers. Needs: the measure word (one 份 or per dish), a dish line for picks without one, the modifier phrases with checked zhuyin, whether the count defaults to the party size or 1.
- **Browser-to-app handoff**: a banner and copy/paste to move a plan from Safari into the installed app. Needs: a test on an iPhone and an Android phone with a hosted URL (see Status) and which chat apps (WhatsApp, LINE) plan links go through.
- **"What I don't eat" card**: owner-checked diet lines (no pork, shellfish, vegan 全素...). Needs: each line (zh, zhuyin, en) checked by a native speaker (safety-critical), disclaimer wording, how far to go into allergies, a checked source for hidden-ingredient tips.
- **Ate here / want to go for food picks**: a log link per pick and a want-to-go list. Needs: approval of the `LogEntry` change (food ref, name snapshot) and whether the list goes into the export.
- **Opening hours with a checked date**: `hours`, closed days and a source per place, with a closed-day warning in the plan. Needs: hours, closing days and an official source for the 8 places with the check date, and a re-check cadence. (`always_open` for 兌悅門 exists.)
- **Eating-route day plan**: a "Food day" preset whose stops link to picks. Needs: approval of the `TripItem` change (food ref); works best after meal slots exist.
- **Save to an offline map app (KML/GPX)**: export places and the day plan for Organic Maps or OsmAnd. Needs: a try-out of Organic Maps on his phone (Taiwan offline walking and transit routing are unverified), the decision to recommend it in `data/apps.json`, and coordinates for any food pick that should appear.
- **Before-you-fly checklist and "ready offline" check**: a checklist and a status line on Explore. Needs: iOS and Android install wording, every factual line verified (Google Maps offline areas, Translate packs, the iOS storage rule), `data/apps.json`, where it appears, and a test on real phones (hosted URLs under Status).
- **Dish glossary with "contains" flags**: pork, beef, seafood, organ, blood and peanut flags per dish and an owner-picked glossary. Needs: 20 to 30 dishes with descriptions, each flag checked against a source (unknowns left empty), zhuyin if dishes get pronunciation blocks.
- **Show card taxi lines** (the rest of the show-card upgrade): a row of extra taxi phrases under the driver card. Needs: which lines, with wording and zhuyin (is "please use the meter" needed or rude), and a listening test of each place's name and address on a real phone, adding `tts` respellings where wrong.
- **Atomic app updates** (the rest of the boot watchdog item): serve shell files cache-first and update them as a set, with a hash of the SHELL files in `sw.js`. Needs: a decision to accept that every code commit updates the hash constant (by a test or written by the build).

## Needs the owner (decisions or review)

- **Review the two places marked "pending owner review"**: `duiyue-gate`, `tainan-coral-stone-house`. Once reviewed, the marker can be dropped from `metadata.generated_by`.
  - 兌悅門: the heritage question is resolved. The Ministry of Culture announced on 2023-01-11 that six gate and wall sites were merged into the national monument, renamed 臺灣府城城門及城垣殘蹟 (per a Tainan City Cultural Affairs Bureau report, added to the place's sources). The note in [notes/tainan.md](notes/tainan.md) already says so.
  - 硓𥑮石芳宅: still open are the build year (1926 or the 1930s), the house number (15 or 17) and the coordinates, which are approximated from 兌悅門. See [notes/tainan.md](notes/tainan.md).
- **Review the 14 Wave C places** listed in [drafts/README.md](drafts/README.md) (基隆廟口・奠濟宮, 大溪老街, 駁二・哈瑪星, 蘭陽博物館, 松園別館, 新竹都城隍廟, 北埔老街・金廣福, 龍騰斷橋・勝興車站, 霧峰林家, 宮原眼科, 日月潭・伊達邵, 北港朝天宮, 檜意森活村, 阿里山): in `data/attractions/` but written by Claude from general knowledge, sources not yet opened; each lists its doubtful claims in `metadata.to_verify`. Delete the stale copies in `docs/drafts/attractions/`.
- **Review the 14 Wave I5 places** (list under Status): written by Claude; addresses come from a web search, coordinates (except 安平古堡) and history from memory. Check each file's `metadata.to_verify` and the coordinates on a map before release; 太魯閣 trail status and 龍虎塔's reopening after the 2023 renovation change often. Free entry is set only for 北投溫泉博物館 (from a source); 佛光山, 龍山寺 and 綠島 are left unset until checked.
- **Check the Wave E food picks before releasing them** ([drafts/README.md](drafts/README.md#food-picks-for-the-new-cities)): the 10 `claude:unverified` picks (name, address, heritage note) and the addresses taken from netizen maps in the notes; delete what can't be confirmed.
- **Numbers helper usage**: confirm the Taiwanese usage it encodes (塊 vs 元, 兩 before 百/千/萬, how a 1 is read in bus and room numbers) and add a "please write it down" phrase with zhuyin.
- **Most-used phrase list** (8 phrases, `"top": true` in `data/phrases.json`).
- City items to decide: see [notes/tainan.md](notes/tainan.md), [notes/taipei.md](notes/taipei.md), [notes/changhua.md](notes/changhua.md).

## Phrases

- Done: situational "sightseeing" phrases (tickets, photos, closing time, English introduction) and food extras (table for two, English menu, recommendations); "useful here" skips generic phrases and skips ticket phrases at free places.
- 兌悅門 is open all day but still gets "what time do you close?": a place-level "always open" flag would fix it. The flag goes into the data by the owner; skipping closing-time phrases for it in `phrasesForPlace` is **(agy)**.
- Mispronunciations by the device voice: listen on a phone; add a `tts` respelling where needed.
- Zhuyin and per-symbol romanization were enlarged on phones; confirm on a real phone.

## Places

- `scripts/generate_spot.py` asks for must-see reasons, with stricter no-invention rules; its output is marked "pending owner review".
- Researched content (agy or Gemini) must be checked against sources before merging; `npm run check:sources` automates the quote check once claims files exist in `docs/claims/`.
- Knowledge topics: see Status, Planned.

## Food picks

- **奶酥（奶酥厚片／奶酥吐司／奶酥麵包）**：值得推薦給外國旅客的台灣限定口味（早餐店烤奶酥厚片、老麵包店奶酥麵包或人氣抹醬店），跨縣市待整理進推薦清單或專題介紹。
- **全球品牌的台灣特有種**：連鎖品牌在台灣才有、或在台灣特別有名的品項，值得推薦給外國旅客；跨縣市，待整理進推薦清單或專題介紹。「特有」是口語，有些品項亞洲其他地區也有，查證前不寫成「台灣限定」。吃法來自網路搜尋（2026-12-10），都是網友和媒體轉述，未經查證，不是官方建議。
  - 麥當勞：
    - 玉米濃湯：免費向店員要奶精球和黑胡椒粉加進去（有人給比例：小杯奶精 2、胡椒 1；大杯奶精 3、胡椒 1）；薯條泡湯（湯會變鹹）；麵包蓋在湯上當酥皮濃湯；加番茄醬當羅宋湯；淋在鐵板牛排或鐵板飯上。有一篇報導說日本、澳洲麥當勞沒有這品項，只有單一來源，待交叉確認。來源：[TVBS 食尚玩家](https://supertaste.tvbs.com.tw/food/336781)、[TVBS 食尚玩家](https://supertaste.tvbs.com.tw/food/332216)
    - 無敵豬肉滿福堡加蛋：官網上是兩層香煎豬肉片加太陽蛋和切達起司（[官網](https://www.mcdonalds.com/tw/zh-tw/product/mega-mcmuffin.html)）。夾薯餅是網友吃法，說薯餅讓堡不那麼乾，用薯餅小紙袋夾進去比較不弄髒手（[Dcard](https://www.dcard.tw/@luckyrabbit/post/261658069)）。早餐時段限定（官網寫上午 10:30 前，部分門市不供應）。
    - 豬肉蛋堡：待確認是麥當勞的單層豬肉滿福堡加蛋（[官網](https://www.mcdonalds.com/tw/zh-tw/product/sausage-mcmuffin-with-egg.html)），還是早餐店的豬肉蛋堡。
  - 肯德基蛋塔：烤箱回烤讓外皮回酥，再放一球冰淇淋（部落格分享，[momo](https://www.momoshop.com.tw/blog/food/116137/?amp=1)）。有報導說原味蛋撻改版為「超極酥」版本，日期不明，吃之前確認現行版本（[TVBS 食尚玩家](https://supertaste.tvbs.com.tw/esg/360245) 為相關報導）。
- Names are Chinese only; an English line per pick (what it is / what to order) would help European readers.
- Coordinates (`coordinates: {lat, lng}`, checked by the build to lie in Taiwan) are only on the 12 Tainan picks whose Google Maps coordinates are in [notes/tainan.md](notes/tainan.md) (柯家蚵嗲's is only the street corner). The other Tainan picks and all Taipei and New Taipei picks still need coordinates from a source (Google Maps or a geocoder run from the owner's terminal: Claude's sandbox had no web access in Wave G1); picks without them are left off the map and out of a radius.
- `vegetarian: true` is set only on tea, coffee and juice shops (Taipei: 果汁先生, VWI, SIMPLE KAFFA, 春山, 高記; Tainan: 木子樑室, 奉茶). Vegetarian restaurants and dessert shops need the owner's check.
- `address_zh`, `appeal` (`heritage` / `pure`) and `heritage_note` are filled in for Taipei, New Taipei, Tainan and the Wave E cities where known; addresses are not yet checked against a source (Google Maps, the shop's page).
- Ten cities (Hsinchu County, Miaoli, Nantou, Yunlin, Chiayi County, Pingtung, Taitung, Penghu, Kinmen, Lienchiang) have `to_try` dishes but no shop: picks wait for the owner.

## App

- Test on real phones: install from a URL under Status on an iPhone and an Android phone and open it offline; the other "on a real phone" checks (zhuyin size, device voices) can go along.
- Photos: all 46 places have a Wikimedia Commons `photo` (author and license read from the Commons API; Wave J6 added the 14 Wave I5 places). Owner: glance at the J6 picks (Shifen and Taroko especially) and swap any that show the wrong scene.
- Learn topic `taiwanese-breakfast-and-naisu` (Wave J6) is a draft pending owner review; its `metadata.to_verify` lists the unchecked claims and a Tainan naisu-toast shop candidate (吃甜甜 Eat sweet) not yet added as a food pick.

## Infra

- Hosting (since 2026-12-06): GitHub Pages deploys `main` from the branch (GitHub's built-in Pages workflow, no workflow file), and the Vercel project `taiwan-guidebook` is connected to the repo with root `app/` and no build step. Both redeploy on every push to `main`, so a release is public at once. The two origins keep separate on-device data (log, plan, stay).
- CI (GitHub Actions): deferred by the owner (2026-10-12).
- `scripts/generate_spot.py` writes straight to `data/attractions/` and runs the build, which bypasses notes-before-data: make it write a draft outside `data/` instead.
