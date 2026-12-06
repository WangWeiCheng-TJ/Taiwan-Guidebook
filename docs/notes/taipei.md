# 臺北・新北

## 交通：優先搭捷運，其次才是公車

- 已決定：放進 `data/tips.json` 的城市專屬 tip（`scope: ["Taipei City", "New Taipei City"]`），Tips 頁在通用 tip 之後顯示。
- 各景點的 `transportation_zh` / `transportation_en` 維持原樣（九份、淡水紅毛城、迪化街都已是捷運在前、公車在後）。

## 要不要收費（`free_entry`）
- 大稻埕迪化街：街區，免費（程式已經把歷史街區當免費處理）。
- 淡水紅毛城、九份（含黃金博物館）：待填。

## Google 地圖清單（2026-11-10 匯入，待整理）

原始材料，還沒整理，也還沒進 `data/`。來自作者自己的 Google 地圖儲存清單，已略過私人清單、公司、住家地址、只有地址或座標的項目。「已在資料中」是跟 `data/food/*.json`、`data/attractions/*.json` 比對的結果。

- **waku waku pasta**：日式西餐廳；新
  - [Google 地圖](https://www.google.com/maps/search/?api=1&query=waku%20waku%20pasta%2025.0538231,121.5191253)，座標 25.0538231, 121.5191253
- **艋舺龍山寺**：宗教場所；新
  - [Google 地圖](https://www.google.com/maps/search/?api=1&query=%E8%89%8B%E8%88%BA%E9%BE%8D%E5%B1%B1%E5%AF%BA%2025.0373106,121.4998654)，座標 25.0373106, 121.4998654
- **行天宮**：宗教聖地；新
  - [Google 地圖](https://www.google.com/maps/search/?api=1&query=%E8%A1%8C%E5%A4%A9%E5%AE%AE%2025.0628658,121.5338733)，座標 25.0628658, 121.5338733
- **熙岸珈琲所**：外帶咖啡專賣店；新
  - [Google 地圖](https://www.google.com/maps/search/?api=1&query=%E7%86%99%E5%B2%B8%E7%8F%88%E7%90%B2%E6%89%80%2025.0432815,121.5452292)，座標 25.0432815, 121.5452292
- **tinytail 華山店**：咖啡店；新
  - [Google 地圖](https://www.google.com/maps/search/?api=1&query=tinytail%20%E8%8F%AF%E5%B1%B1%E5%BA%97%2025.0477149,121.5283628)，座標 25.0477149, 121.5283628
- **起司日和by慢慢弄**：小菜；新
  - [Google 地圖](https://www.google.com/maps/search/?api=1&query=%E8%B5%B7%E5%8F%B8%E6%97%A5%E5%92%8Cby%E6%85%A2%E6%85%A2%E5%BC%84%2025.0625299,121.5451088)，座標 25.0625299, 121.5451088
- **Panino Garage 歐式佛卡夏三明治**：三文治；新
  - 筆記：Mordatella
  - [Google 地圖](https://www.google.com/maps/search/?api=1&query=Panino%20Garage%20%E6%AD%90%E5%BC%8F%E4%BD%9B%E5%8D%A1%E5%A4%8F%E4%B8%89%E6%98%8E%E6%B2%BB%2025.0435221,121.5471254)，座標 25.0435221, 121.5471254
- **順園小館**：中國菜；新
  - [Google 地圖](https://www.google.com/maps/search/?api=1&query=%E9%A0%86%E5%9C%92%E5%B0%8F%E9%A4%A8%2025.012306,121.535557)，座標 25.012306, 121.535557
- **金魚日本料理**：日本菜；新
  - [Google 地圖](https://www.google.com/maps/search/?api=1&query=%E9%87%91%E9%AD%9A%E6%97%A5%E6%9C%AC%E6%96%99%E7%90%86%2025.0368928,121.5562701)，座標 25.0368928, 121.5562701
- **Post Coffee**：類別不明；永久歇業、想去，還沒去過、新
  - [Google 地圖](https://www.google.com/maps/search/?api=1&query=Post%20Coffee%2025.0421449,121.54081)，座標 25.0421449, 121.54081

## Threads @zeke_6973 食記（2026-12-06 匯入，待整理）

原始材料，還沒查證，也還沒進 `data/`。評語是摘要，不是原文。三個來源：

- Threads 帳號 [@zeke_6973](https://www.threads.com/@zeke_6973)（2026 年秋天來臺北的交換生，自稱「饕餮熊」，網友叫他拉拉熊）2026-09-04 到 2026-12-06 的貼文。
- 網友做的地圖 [美食地圖・跟拉拉熊一起吃](https://2xin15.github.io/lala-food/)（資料日期 2026-12-06）：把他的貼文對到 Google 地點，店名和地址主要來自這裡。地圖另有約 300 家「想去」的店，沒有記在這裡。
- 網友整理的 [Google 雲端硬碟資料夾](https://drive.google.com/drive/folders/1U4J2NoFdQkzSK6QY_MCfjruDa92xIfBh)（試算表「美食清單」，到 2026-11-25，191 筆），有幾家是從照片招牌認出來的。

兩份網友資料偶爾對不上（例如同一篇貼文對到不同分店），這種會註明。標「店名不明」的是貼文、照片都看不出店名的。

### 他自己推薦的（2026-11-30 回覆網友）
[貼文](https://www.threads.com/@zeke_6973/post/DgXn5vsoESg)：牛肉麵最喜歡竣師父，其次十一香；鼎泰豐推排骨蛋炒飯、小籠包、芋泥小籠包，市政府 A13 店排隊較快。滷肉飯推基隆天一香、臺北富霸王、臺南鬍鬚忠（牛肉滷肉飯）。冰推臺南榮興水果店、通化夜市九份芋圓（點刀削冰）、御品元冰火湯圓。夾娃娃機店大多很難夾。

### 景美・木柵（文山區）
- **十一香牛肉麵（景美店）**，景美街5巷2之1號（景美捷運站 2 號出口旁）：他最常吃的店。半筋半肉 220、小菜 40，乾拌半筋半肉麵也推，加辣椒油和榨菜碎；中午別家沒開就吃這家。[貼文](https://www.threads.com/@zeke_6973/post/Dd8P6hLoCDe) [貼文](https://www.threads.com/@zeke_6973/post/Dd8QDK7IEGd) [貼文](https://www.threads.com/@zeke_6973/post/Dd_T2fQAXTU) [貼文](https://www.threads.com/@zeke_6973/post/DfEObM2ID6l)
- **正騰和脆皮炸雞（景美店）**，景美街90號：皮薄脆、肉醃過很嫩，CP 值高；留言推雞翅。[貼文](https://www.threads.com/@zeke_6973/post/DdWXQF3AQyB)
- **穀香雞肉飯**，景美街100號：椒麻口水雞肉飯 130，米飯粒粒分明有嚼勁。[貼文](https://www.threads.com/@zeke_6973/post/DdbKBl3oEwV)
- **果汁先生／景美好汁味**，景美街42號：蘋果牛奶、蘋果鳳梨牛奶，他封為景美必喝。[貼文](https://www.threads.com/@zeke_6973/post/Dd8tQDZAVPs)
- **小六越南小吃**，景美街104號：口味正宗，涼拌菜酸甜開胃（他本人不愛越南菜）。[貼文](https://www.threads.com/@zeke_6973/post/Dd6guqqAcZs)
- **楊家手工水餃**（他寫楊記），景後街176號：水餃偏小，高麗菜或韭菜，可 5／10／15 顆混口味，皮軟Q、餡鮮甜。[貼文](https://www.threads.com/@zeke_6973/post/Dd6guqqAcZs)
- **阿華熱炒**（景美夜市）：好吃的濕炒，店裡很熱，建議外帶。[貼文](https://www.threads.com/@zeke_6973/post/Dd6guqqAcZs)
- **十字路口雞腿**（景美夜市，正式店名待確認）：雞腿很好吃。[貼文](https://www.threads.com/@zeke_6973/post/Dd6guqqAcZs)
- **小旺仔蛋餅**（景美）：60 元，餅皮脆。[貼文](https://www.threads.com/@zeke_6973/post/Dd8tQDZAVPs)
- **金羅洲麵食館**（景美，店名來自試算表）：重慶口味，小辣也很麻很辣。[貼文](https://www.threads.com/@zeke_6973/post/DeO3Ha9gdJ-)（地圖網站對到的是景美街1-8號的樂食蜀川味麵館，待核對）
- **東京廚房**，景華街24號：咖哩飯、漢堡排、歐姆蛋，不錯吃。[貼文](https://www.threads.com/@zeke_6973/post/DdWH46gAaC8)
- **景美同一家牛排**，景美街（小攤）：好吃、便宜、新鮮，附冰蜂蜜紅茶和玉米湯；他說比貴族世家和別家牛排都好。[貼文](https://www.threads.com/@zeke_6973/post/DejkOcMAZmF) [貼文](https://www.threads.com/@zeke_6973/post/Debq2BpAS6A)
- **景美上海生煎包**，景文街55號：生煎包、豆沙包都好吃。[貼文](https://www.threads.com/@zeke_6973/post/DeyrgVFoMSR)
- **台灣第一家鹹酥雞**，景文街137號：千頁豆腐整塊現切、加九層塔。[貼文](https://www.threads.com/@zeke_6973/post/Dejh42fAeh5)
- **MINT PASTA 綠薄荷麵食坊**，景興路274之2號（供餐到 21:00）：奶醬義大利麵，奶香濃、出餐快。[貼文](https://www.threads.com/@zeke_6973/post/DdX5mFNoMXq)
- **木柵製冰所**，木新路二段295-1號：最豪華的冰才 90 元，可免費加一次煉乳，第一口就驚豔。[貼文](https://www.threads.com/@zeke_6973/post/DdYgp12oC-z)
- 有貼文、沒寫評語：再福排骨（景文街41號）[貼文](https://www.threads.com/@zeke_6973/post/DgOfmC6AU9i)、景美大橋頭魯肉飯（景後街135號）[貼文](https://www.threads.com/@zeke_6973/post/DgNjQoSAWu2)、利庵咖哩景美店（景興路282巷3號）[貼文](https://www.threads.com/@zeke_6973/post/DgLFPh4gYOW)、REALHOMIE BREAKFAST 景興店（景興路111號）[貼文](https://www.threads.com/@zeke_6973/post/Df7cIM_gW9R)、摩根安娜（木柵路一段38之1號）[貼文](https://www.threads.com/@zeke_6973/post/DgNi1MwAfh-)、米樂早餐店（試院路58-2號）[貼文](https://www.threads.com/@zeke_6973/post/DgO5CeeIPP0)。

### 公館・臺大
- **延三溫體牛－黃記**，羅斯福路三段244巷11號：牛肉炒飯鍋氣足、小米辣的鮮辣，想再來吃牛肉炒麵。[貼文](https://www.threads.com/@zeke_6973/post/Deg2523AQhO)
- **小川西堂**（北方清燉牛肉麵、泡饃），羅斯福路三段244巷13號：臺大附近的牛肉麵，也不錯吃。[貼文](https://www.threads.com/@zeke_6973/post/DfHd7_wgb3Y) [貼文](https://www.threads.com/@zeke_6973/post/DfHgSpWAbbe)（試算表標店名待確認）
- **Mr. 雪腐 公館店**，羅斯福路三段244巷21號：綿綿冰，多種口味。[貼文](https://www.threads.com/@zeke_6973/post/DegvUVtgbZy)
- **臺一牛奶大王**，新生南路三段82號：牛奶冰，好看又好吃。[貼文](https://www.threads.com/@zeke_6973/post/De3-qNyoLlw)
- **飲冰室**，羅斯福路三段283巷6號。[貼文](https://www.threads.com/@zeke_6973/post/DdYYpncIP00)

### 大安・信義
- **竣師父牛肉麵**：他最喜歡的牛肉麵。椒麻牛肉乾拌麵 140 加溏心蛋；皮蛋乾麵、牛燥乾麵最好吃；紅油香但辣，乾麵加溫泉蛋。[貼文](https://www.threads.com/@zeke_6973/post/Dey0NbwAbaq) [貼文](https://www.threads.com/@zeke_6973/post/Dey0xPwgal0) [貼文](https://www.threads.com/@zeke_6973/post/Df689tIIAOJ) [貼文](https://www.threads.com/@zeke_6973/post/Df69oI8oOiE) 地圖網站對到大安店（大安路一段52巷24號），試算表說招牌是敦化店，分店待核對。
- **Patty Addy Burger**，大安路一段51巷23號：聽說是「臺北 T0 級」漢堡，外帶也好吃。[貼文](https://www.threads.com/@zeke_6973/post/De0t5sdIDI-)
- **天下三絕麵食館**，仁愛路四段27巷3號：必比登推薦；湯濃、肉軟爛入味，豬腳帶酒香，請客會選這家。[貼文](https://www.threads.com/@zeke_6973/post/De6fvK5oAMK)
- **溫度**，信義路四段60-100號（店面小）：限定布丁（青提、香草冰淇淋、手作布丁、酒）。[貼文](https://www.threads.com/@zeke_6973/post/De6amiqIGIU)
- **紅葉蛋糕 仁愛總店**，仁愛路三段26-5號：黑森林、黑芝麻卷，很喜歡傳統蛋糕的味道。[貼文](https://www.threads.com/@zeke_6973/post/DeJVyStIIhi)
- **伊禾白湯**，光復南路519巷9號：要抽號碼，他 14:30 到現場、等了約三小時仍覺得值得；捲麵有麥香，堅果奶酪好吃。[貼文](https://www.threads.com/@zeke_6973/post/DerrZ3QAYn5) [貼文](https://www.threads.com/@zeke_6973/post/DetQdscoMTu) [貼文](https://www.threads.com/@zeke_6973/post/DetkdHEIEno)
- **柑橘 Shinn**，仁愛路四段228-6號：第一次排伊禾白湯時來不及，12 月去吃了。[貼文](https://www.threads.com/@zeke_6973/post/DetGai5oO3A) [貼文](https://www.threads.com/@zeke_6973/post/DghwZaooA2_)
- **Curry Lab. Tokyo**（泰順街40巷2號；另有大安店，信義路三段166巷4-1號）：日本兄妹開的，咖哩不重香料，雞肉加豬肉、歐姆蛋、起司，加蛋是關鍵。[貼文](https://www.threads.com/@zeke_6973/post/DfMbtCUoJ_N) [貼文](https://www.threads.com/@zeke_6973/post/DfMczE-IJ3W)
- **農粹日式咖哩**，信義路四段30巷3號：可免費加飯加醬，高中生很多，沒想像中好，他寧願吃 Curry Lab Tokyo。[貼文](https://www.threads.com/@zeke_6973/post/DfUSS7YgZ21)
- **陸光大姐**，和平東路二段133號：眷村熱炒，花椒炸蛋很香，雪菜炒年糕有嚼勁。[貼文](https://www.threads.com/@zeke_6973/post/Df4DMN5oP4e) [貼文](https://www.threads.com/@zeke_6973/post/Df4D2FcIPn9)
- **李家餐廳（Leega，韓式）**，樂業街68號（六張犁）：釜山豬肉湯飯，肉嫩湯清，一個人吃也方便。[貼文](https://www.threads.com/@zeke_6973/post/DfrplLFgY_w) [貼文](https://www.threads.com/@zeke_6973/post/DfrqJsYgdqR)
- **白家通化十全排骨**，通化街62號（地圖也存了永吉路30巷112號的信義店）：十全排骨湯、香拌麵線、滷肉飯。[貼文](https://www.threads.com/@zeke_6973/post/De_vhjiAVUA)
- **香港澳華燒鵝**，通化街38巷21號：脆皮燒肉和燒鵝最好吃，炒牛河普通。[貼文](https://www.threads.com/@zeke_6973/post/DgC3XduoLCe)
- **御品元冰火湯圓**，通化街39巷50弄31號：熱湯圓配冰，不甜膩；吃完湯圓，冰可加檸檬汁和桂花蜜。[貼文](https://www.threads.com/@zeke_6973/post/DgCn824oJiJ)
- **通化夜市九份芋圓**，臨江街87號：他推薦，一定要點刀削冰。[貼文](https://www.threads.com/@zeke_6973/post/DfuyBwegW2V)
- 通化夜市：炸蛋蔥油餅是那晚最好吃的（攤名不明）；也吃了紅花鹽水雞。[貼文](https://www.threads.com/@zeke_6973/post/DeJw_MRgQQB)
- **極品鹹水雞**（永春捷運站附近；地圖存了永吉路30巷107號、忠孝東路五段472號兩家）：胡椒味很重，雞肉有彈性，他一直想再吃。[貼文](https://www.threads.com/@zeke_6973/post/De3_DxXgUaC) [貼文](https://www.threads.com/@zeke_6973/post/Dfrs9g4gaGG)
- **亞尼克**（YTM 科技大樓站，復興南路二段215號）：巧克力生乳捲，買到折價 392（原價 585），好吃。[貼文](https://www.threads.com/@zeke_6973/post/DecJuYWgQGO)
- **甜滿**，永康街31巷10號：排隊買的香蔥牛軋餅，餅乾鬆脆、夾心軟，平常不吃蔥也喜歡。[貼文](https://www.threads.com/@zeke_6973/post/DfCQi0HgZAZ)（試算表認為是「菓實 Atelier Lotus」，待核對）
- **山海豆花 MATA Tofu**（永康街63號；他吃的是板橋車站快閃店）：花生酥豆花。[貼文](https://www.threads.com/@zeke_6973/post/Dfw6jF2oFXe)
- **芋香園**，大安路一段52巷20號：芋頭西米露，吃得到芋頭顆粒。[貼文](https://www.threads.com/@zeke_6973/post/DeyxjSZgeo2)（試算表照片攤名讀作「紫香園」，待核對）
- **Café & Meal MUJI 統一時代店**，忠孝東路五段8號 B2：推冰淇淋奶茶、布丁、愛文芒果乾、酸奶洋蔥洋芋片，限時 90 分鐘。[貼文](https://www.threads.com/@zeke_6973/post/De_cYaJoB9T) [貼文](https://www.threads.com/@zeke_6973/post/De_ddkgoDNO)
- **BURNT BURGER SOCIAL CLUB**，基隆路一段147巷54號：花生、藍莓、芝麻葉、培根、墨西哥辣椒的大漢堡，口感厚重。[貼文](https://www.threads.com/@zeke_6973/post/De_niX-oNXg)
- **鼎泰豐**（101 店、A13 店）：很喜歡；推薦 A13 店。[貼文](https://www.threads.com/@zeke_6973/post/DdNs2StIK_R) [貼文](https://www.threads.com/@zeke_6973/post/DfmcpW9E4ao)
- **Mo-Mo-Paradise 復興牧場**，復興南路一段42號：份量、服務都好；後來覺得一番地壽喜燒的肉更好吃。[貼文](https://www.threads.com/@zeke_6973/post/Dfy1lKFoNwk)
- **VWI by CHADWANG**，忠孝東路三段251巷4弄16號：可選豆、聞香，手沖配店員手作甜點（偏甜），似乎不限時。[貼文](https://www.threads.com/@zeke_6973/post/Ded4XFrIAvP) [貼文](https://www.threads.com/@zeke_6973/post/Ded42ZHINwS)
- **SIMPLE KAFFA 興波咖啡**（新光三越 Diamond Towers，忠孝東路三段268號）：茶香咖啡，茶、奶、咖啡融合得好。[貼文](https://www.threads.com/@zeke_6973/post/Ded42ZHINwS)
- **GLÖ FROYO 忠孝敦化店**（東區地下街）：自選冷凍優格冰淇淋，配料好，冰淇淋偏清爽。[貼文](https://www.threads.com/@zeke_6973/post/DeJj1kQAbrJ)
- **Draft Land 信義**，松高路19號：請店員推薦甜、低酒精的調酒（Tea 1）。[貼文](https://www.threads.com/@zeke_6973/post/DdbimXtgaZ0)
- **春山茶水舖**，復興南路二段323號：好喝，要點很低的甜度。[貼文](https://www.threads.com/@zeke_6973/post/Df44ByygWy1)
- 有貼文、沒寫評語：佐藤咖哩復興店 [貼文](https://www.threads.com/@zeke_6973/post/DgLIoU2AXVm)、暖男炸雞永吉店 [貼文](https://www.threads.com/@zeke_6973/post/DgSn2MYE3ac)、金仙魯肉飯松山店 [貼文](https://www.threads.com/@zeke_6973/post/DfrxzNhAclw)、60+ Tea Shop 師大店 [貼文](https://www.threads.com/@zeke_6973/post/DgPtwC2IJ3x)、烏弄原生茶飲（松山店 [貼文](https://www.threads.com/@zeke_6973/post/DfruWFIAZb_)）。

### 中山・大同・大稻埕
- **麒麟創作拉麵坊**，中山北路一段140巷25號：限量叉燒飯好吃，湯頭偏濃偏鹹，下次想點清淡口味。[貼文](https://www.threads.com/@zeke_6973/post/DeY8Oo0oAVR) [貼文](https://www.threads.com/@zeke_6973/post/DeZfa3KAWvF)
- **木麒麟拉麵**，同一條巷子 18 號，就在麒麟對面，容易走錯：竹莢魚湯麵普通（他不太吃魚）。[貼文](https://www.threads.com/@zeke_6973/post/DeWWbKJoFSS)
- **福大蒸餃館**，中山北路一段140巷11號：蒸餃皮薄有韌性，紅油抄手麻醬香。[貼文](https://www.threads.com/@zeke_6973/post/DeWjrBFgc_d)
- **池音 雞白湯ラーメン**，赤峰街23巷25號：他在臺北吃過最好吃的日式拉麵，值得排 30 分鐘；肉飯加美乃滋也好吃。[貼文](https://www.threads.com/@zeke_6973/post/DeMQ86gAfSi) [貼文](https://www.threads.com/@zeke_6973/post/DeMR3NVgS-O)
- **富霸王豬腳**，南京東路二段115巷20號：前一天留言區很多人推，隔天去吃，非常滿意（他說是黃仁勳愛店）；也是他推的臺北滷肉飯。[貼文](https://www.threads.com/@zeke_6973/post/DfAX_YmgfHq) [貼文](https://www.threads.com/@zeke_6973/post/DfCD56KILdc)（試算表因照片沒店名，標為待確認）
- **金豬食堂**，南京東路一段29號：韓式烤肉全程代烤，套餐的辛拉麵湯也好。[貼文](https://www.threads.com/@zeke_6973/post/Df4klWwoFud)
- **台北中山阿城鵝肉 吉林總店**，吉林路105號：煙燻鵝肉（也可選白切），鵝肉拼盤最好吃，乾麵好吃略鹹，鵝腸普通；要排隊、店內吵。[貼文](https://www.threads.com/@zeke_6973/post/Df9vCIUIAG9) [貼文](https://www.threads.com/@zeke_6973/post/Df9vK2QIAOn)
- **金孫韓廚 義大利麵（中山店）**，中山北路二段26巷15-1號：第一次去遇到店休，之後再去。[貼文](https://www.threads.com/@zeke_6973/post/DfOrnMsoNPR) [貼文](https://www.threads.com/@zeke_6973/post/DfSWMcJAUYx)
- **waku waku kitchen**，承德路一段87號：薄底窯烤披薩，辣豬肉鳳梨口味，上桌不切、給剪刀；草莓奶蓋抹茶不錯，其他普通。[貼文](https://www.threads.com/@zeke_6973/post/DfO1a65ICE6)
- **老牌張豬腳飯**，民族西路296號：腿庫飯好吃，竹筍湯很鮮。[貼文](https://www.threads.com/@zeke_6973/post/Dft3N0woOTF)
- **大橋頭米糕**，延平北路三段41號。[貼文](https://www.threads.com/@zeke_6973/post/Dft7O00oJu_)
- **Mikkeller Taipei 米凱樂**，南京西路241號（大稻埕）：果味精釀，可選大小杯，喝了「芒種」。[貼文](https://www.threads.com/@zeke_6973/post/De3-WYFIILo)
- **川渝小吃坊**，南京西路18巷6弄8之1號。[貼文](https://www.threads.com/@zeke_6973/post/DgP0JkCoE5L)
- 大稻埕的飯店（店名不明）：滷肉飯、肉飯都加蛋，兩碗 180，好吃但對他偏膩。[貼文](https://www.threads.com/@zeke_6973/post/DdgHmnNIFtK)

### 中正・臺北車站・西門
- **圖南社 Tunan Society**（原 Sunday Morning），中華路二段75巷19-1號（小南門）：網友說是臺北第一的烤蔬菜店；日式咖哩、蘋果酒（加了八角、肉桂）也很好，一定回訪。[貼文](https://www.threads.com/@zeke_6973/post/DfZpmr4gVGE)
- **楓悅烘焙坊**，廣州街10-1號：晚上 7 點後打折，兩個鹹麵包加布丁 95，划算。[貼文](https://www.threads.com/@zeke_6973/post/DfZh9C3AWmz)
- **劉山東小吃店**，開封街一段14巷2號：牛肉麵，牛肉軟嫩入味，加酸菜換口味。[貼文](https://www.threads.com/@zeke_6973/post/DdvrLp5IJFn)
- **一番地壽喜燒 開封店**，開封街一段48號：肉比 Mo-Mo-Paradise 好吃，但 Mo-Mo 裝潢、冷氣較好。[貼文](https://www.threads.com/@zeke_6973/post/DgAR1N7oLOv) [貼文](https://www.threads.com/@zeke_6973/post/DgASBfEIIxT)
- **西門金鋒魯肉飯**，昆明街89號：他原本要吃的是金峰本店，吃錯成這家。[貼文](https://www.threads.com/@zeke_6973/post/DdtJj65oKza) [貼文](https://www.threads.com/@zeke_6973/post/DfCRmh8AShr)
- **Popeyes 許昌店**，許昌街30號：炸雞沾馬鈴薯泥，絕配。[貼文](https://www.threads.com/@zeke_6973/post/Dgcd-uxIH4z)
- **Auntie Anne's 臺北車站**：裹白砂糖的麵包條，好吃但非常甜。[貼文](https://www.threads.com/@zeke_6973/post/DfWwBOygbNv)
- 臺北車站的排骨便當 100 元（店名不明）。[貼文](https://www.threads.com/@zeke_6973/post/DdfzubooIBl)

### 士林・北投
- **家鄉碳烤香雞排 士林店**，基河路1號：先炸再烤、刷甜醬，不油。[貼文](https://www.threads.com/@zeke_6973/post/DehAMOAAT9Z)（店名是試算表從照片招牌認出的；地圖網站另對到豪大大雞排，以試算表為準）
- **亞米亞米**（士林夜市）：老式奶茶的味道，排了 20–30 分鐘。[貼文](https://www.threads.com/@zeke_6973/post/DehAMOAAT9Z)
- **陳季炸雞 北投店**，公舘路5號（地圖也存了石牌店）：甜不辣、魷魚有咬勁，雞腿香嫩，份量多。[貼文](https://www.threads.com/@zeke_6973/post/Df1xHLDIHYU)
- **北投高記茶莊總店**，清江路25巷54號：大杯紅茶真的很大杯。[貼文](https://www.threads.com/@zeke_6973/post/Df1xHLDIHYU)
- **北投炸蛋蔥油餅**，光明路218號。[貼文](https://www.threads.com/@zeke_6973/post/DgL11YjgUZ9)

### 新北
- **店小二魯肉飯**，三重大同北路27號：第一次下午 3 點去還排 15 人以上沒吃到，後來再去。[貼文](https://www.threads.com/@zeke_6973/post/De93gVWgb_-) [貼文](https://www.threads.com/@zeke_6973/post/DgPyk7AINXl)
- **五燈獎豬腳飯**，三重正義北路38號：他第一次吃到的是連鎖分店，不是這家本店。[貼文](https://www.threads.com/@zeke_6973/post/DfCRmh8AShr) [貼文](https://www.threads.com/@zeke_6973/post/DgXkUPpoH8r)
- **霸味薑母鴨**，三重重陽路一段100號。[貼文](https://www.threads.com/@zeke_6973/post/DgNNSziIOCq)
- 重新橋觀光市集的煎餃（攤名不明）：10 顆 60，好吃便宜；市集 14:00（平日 12:00）收攤。[貼文](https://www.threads.com/@zeke_6973/post/DfwXbGfIKlG)
- **阿爸の芋圓 樂華店**，永和保平路18巷1號：芝麻冰淇淋、芋圓、甘蔗冰，加雙倍配料。[貼文](https://www.threads.com/@zeke_6973/post/DewPlD3IJ_-)
- **天使雞排 樂華店**，永和保平路19號：皮薄肉厚、外皮酥脆。[貼文](https://www.threads.com/@zeke_6973/post/DfPHDxGoFEl)
- **深坑黑豬肉鍋貼水餃**，深坑埔新街119號：黑豬肉煎餃 5 顆 50；同一篇的牛肉炒麵 100 不確定是不是同一家。[貼文](https://www.threads.com/@zeke_6973/post/DeHOZpqD60w)
- **阿輝牛肉城**，新店中興路三段225號：新店的排隊店。[貼文](https://www.threads.com/@zeke_6973/post/DgPqPv1oP2k)
- **阿豆仔**，中和民安街5號：綠豆沙，不太甜。[貼文](https://www.threads.com/@zeke_6973/post/DdbNTZ1ATId)（試算表照片讀到的招牌是「双胞胎」，待核對）
- **REALHOMIE BREAKFAST 板橋總店**，板橋仁化街179號：麵包是菠蘿包的大漢堡。[貼文](https://www.threads.com/@zeke_6973/post/DeyPUYxIDiw)（地圖網站對到這家，試算表標待確認）
- **黑殿飯店**（淡水）：炸排飯，他說臺灣的炸物都好吃。[貼文](https://www.threads.com/@zeke_6973/post/DdjMzRqgTPU)
- **朝日夫婦**，淡水中正路233-3號：在河邊吃刨冰吹冷氣。[貼文](https://www.threads.com/@zeke_6973/post/Ddi0m1voFrE)

### 連鎖和其他
- **胖老爹**：杏鮑菇 55 元，他在臺灣吃過最好吃的炸物；比德克士好。[貼文](https://www.threads.com/@zeke_6973/post/DeHNt74j5IM)
- **派克雞排**：想念。[貼文](https://www.threads.com/@zeke_6973/post/DdjcVfsgcs3)
- **義美**：霜淇淋份量大、奶味清淡；冰淇淋餅乾是某天最喜歡的一樣。[貼文](https://www.threads.com/@zeke_6973/post/DdoRD6cAahb)
- **迷客夏**：芋頭鮮奶、仙草鮮奶、嫩仙草凍奶他天天喝。[貼文](https://www.threads.com/@zeke_6973/post/DfSIKJagVos) [貼文](https://www.threads.com/@zeke_6973/post/DgH3ExRIP-3)
- **甘蔗媽媽**（地圖存了永康店）：甘蔗加茶，清甜。[貼文](https://www.threads.com/@zeke_6973/post/DeJyGojgWCl)
- **陳耀訓**蛋黃酥：當天現場賣完，只能憑預訂取貨，要先預訂。[貼文](https://www.threads.com/@zeke_6973/post/DdoRtTqAUdz)
- 一句帶過的：八方雲集排骨麵 105 [貼文](https://www.threads.com/@zeke_6973/post/Dd-8TkBoH-x)、一蘭臺北本店（後來說普通）[貼文](https://www.threads.com/@zeke_6973/post/DeBn38boGRY)、24 小時永和豆漿 [貼文](https://www.threads.com/@zeke_6973/post/De9qXQGAfHl)、錢都的冰淇淋和果汁喝到飽 [貼文](https://www.threads.com/@zeke_6973/post/DfRl79zAV7s)、爭鮮（醋飯偏酸）[貼文](https://www.threads.com/@zeke_6973/post/DfXAVcdAfpr)、貴族世家 [貼文](https://www.threads.com/@zeke_6973/post/DfwU-15IASS)、麥當勞（每週四吃雙層豬肉滿福堡加蛋夾薯餅；酪梨滿福堡不如原版）[貼文](https://www.threads.com/@zeke_6973/post/DfV7TfhgT5H)、德克士 [貼文](https://www.threads.com/@zeke_6973/post/De8-Hw9IE2V)、摩斯（他還是比較喜歡麥當勞）[貼文](https://www.threads.com/@zeke_6973/post/DegadBxIPwF)。

### 店名不明
- 南港捷運站內的柑橘鮮奶油三明治：奶油多但不膩；留言說冬天有草莓口味。[貼文](https://www.threads.com/@zeke_6973/post/DdWWzJPgZuJ)
- 雞腿麵、紅油抄手、冬瓜茶加青檸：抄手最合口味。[貼文](https://www.threads.com/@zeke_6973/post/DdaqD2eILWM)
- 排骨炒飯和鮮蝦紅油抄手：排骨外酥內多汁，每顆抄手都有蝦仁，紅油香不辣。[貼文](https://www.threads.com/@zeke_6973/post/DetMfhRoPP2) [貼文](https://www.threads.com/@zeke_6973/post/DetO_szoC1H)
- 夫妻店：上菜要等 45 分鐘左右，嘴邊肉好吃。[貼文](https://www.threads.com/@zeke_6973/post/DgSLLJ_k2vH)
- 吃不慣或覺得普通的：麻油雞 [貼文](https://www.threads.com/@zeke_6973/post/Dev9cMPIDUv)、泰式小店（後來說只是不難吃）[貼文](https://www.threads.com/@zeke_6973/post/De6MZQLIHDa)、四人吃 3000 的火鍋 [貼文](https://www.threads.com/@zeke_6973/post/DefGRVagZqH)。

### 地圖標「已去過」、沒對到貼文
寶杏堂手切滷肉飯（木新路三段179號）、碰麵麵食館（吳興街24號）、明日麵包（吳興街156巷2弄30號）、libreadry 巢屋（仁愛路四段345巷4弄28號）、新店的肥貓不餓、土城的阿城鵝肉總店。
