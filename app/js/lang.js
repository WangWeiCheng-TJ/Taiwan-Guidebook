// UI language: string table, content accessors, initial choice. Pure except nothing (no DOM).

import { t, tList } from './i18n.js';

/** @typedef {'en'|'zh_TW'|'fr'} Lang */

/** UI languages, in the order the top bar's switch cycles through them. */
export const LANGS = /** @type {const} */ (['en', 'zh_TW', 'fr']);
export const LANG_KEY = 'tg.lang.v1';

/**
 * Language to start with: the saved choice, else Chinese for a zh-* browser, French for a fr-* one, else English.
 * @param {unknown} stored     value read from storage
 * @param {string} [navLang]   navigator.language
 * @returns {Lang}
 */
export function initialLang(stored, navLang = '') {
  if (LANGS.includes(/** @type {any} */ (stored))) return /** @type {Lang} */ (stored);
  const nav = navLang.toLowerCase();
  if (nav.startsWith('zh')) return 'zh_TW';
  if (nav.startsWith('fr')) return 'fr';
  return 'en';
}

const STRINGS = {
  en: {
    // switchTo, switchLabel: the language the switch goes to next (nextLang): en → zh_TW → fr → en
    brand: 'Taiwan Guidebook', offline: 'Offline', switchTo: '中文', switchLabel: '中文: switch to Chinese', loading: 'Loading…',
    loadFail: 'Could not load the guide. Connect to the internet once so it can be saved for offline use.',
    // bootFail, bootRepair, bootOffline: index.html's boot watchdog holds copies (it runs when lang.js does not load)
    bootFail: "The app didn't start.",
    bootRepair: 'Repair',
    bootOffline: 'Repair needs an internet connection. It appears here once you are online.',
    'tab.explore': 'Explore', 'tab.log': 'My trip', 'tab.ask': 'Ask AI', 'tab.phrases': 'Phrases', 'tab.tips': 'Tips',
    navLabel: 'Sections',
    distancesFrom: 'Distances from <b>{label}</b>', inCity: "I'm in <b>{label}</b>", update: 'Update', change: 'Change', useLocation: 'Use my location', nearPick: "or I'm in…",
    choosePlace: 'Choose a city', yourLocation: 'your location', locating: 'Finding your location…',
    noGeo: 'Location is not available on this device.', geoFail: 'Could not get your location. Pick a place instead.',
    explore: 'Explore', all: 'All', visited: 'Visited', noPlaces: 'No places yet.',
    allPlaces: '‹ All places', away: '{d} away', since: 'Since {y}', minutes: '~{n} min', navigate: 'Navigate',
    driver: 'Show to driver', wasHere: 'I was here', copyAi: 'Copy for AI', appleMaps: 'Open in Apple Maps',
    yourNotes: 'Your notes', dontMiss: "Don't miss", tapWhy: 'Tap one to see why.', etiquette: 'Etiquette', bestTime: 'Best time', gettingThere: 'Getting there',
    story: 'The story', whyMatters: 'Why it matters.', lookFor: 'Look for.', timeline: 'Timeline', notFound: 'Place not found.', back: 'Back',
    copiedPlace: 'Copied. Paste it into your AI app and add your question.', copyFail: 'Copy failed.',
    myTrip: 'My trip', notes: 'Notes', notesIntro: "Saved only on this phone. Ask AI adds these notes to your question, so it learns what you like and what you don't.",
    date: 'Date', where: 'Where', elsewhere: 'Somewhere else (type below)', nameLabel: 'Name of the place, food, or activity',
    namePh: 'e.g. Curry shop near Yongkang St.', rating: 'Rating (optional)', note: 'Note', notePh: 'e.g. Too salty for me. Loved the old street.',
    save: 'Save', saved: 'Saved.', nothingLogged: 'Nothing logged yet.', dayN: 'day {n}', backup: 'Backup',
    backupIntro: 'One file with your notes, your plan and your party size: send it to your own chat or mail, or move it to another phone. My stay is not in it.',
    export: 'Export', import: 'Import',
    deleteNote: 'Delete this note?', imported: 'Imported {n} new note(s).', badImport: 'That file is not a trip log export.',
    'backup.never': 'No backup yet', 'backup.today': 'Last backup today', 'backup.yesterday': 'Last backup yesterday',
    'backup.daysAgo': 'Last backup {n} days ago', 'backup.notes1': '1 note', 'backup.notesN': '{n} notes',
    'backup.since0': 'no new notes since', 'backup.since1': '1 note since', 'backup.sinceN': '{n} notes since',
    'backup.shareTitle': 'Taiwan trip backup {d}',
    'backup.planConfirm': 'The file has a plan, “{t}”. Replace your plan “{old}” with it?',
    'backup.badPlan': 'The plan in the file could not be read.',
    starN: '{n} of 5 stars', deleteEntry: 'Delete note: {name}',
    storageFail: 'Could not save on this device (storage blocked or full).',
    myPlan: 'My plan', pasteIntro: 'In <a href="#/ask">Ask AI</a>, tick <b>Ask for a plan I can paste back</b>, send it to your AI, then paste its whole answer here.',
    pastePh: "Paste the AI's answer here", loadPlan: 'Load plan', cancel: 'Cancel', replacePlan: 'Replace plan', removePlan: 'Remove plan',
    days: '{n} day(s)', today: 'today', nothingPlanned: 'Nothing planned for this day.', notInGuide: 'not in guidebook',
    todaysPlan: "Today's plan", planLoaded: 'Plan loaded: {t}', removePlanConfirm: 'Remove this plan from the phone?',
    askTitle: 'Ask AI', askIntro: 'Builds a question with your trip notes and guidebook places. Copy it, then paste into ChatGPT, Claude, Gemini or any AI you use.',
    nearMe: 'Near me now', planDay: 'Plan a day', within: 'Within', when: 'When', tomorrow: 'Tomorrow', todayOpt: 'Today',
    area: 'Area', typeArea: 'Type an area…', areaName: 'Area name', areaPh: "e.g. Da'an District, Taipei",
    yourQuestion: 'Your question', includeNotes: 'Include my trip notes ({n})', wantPlan: 'Ask for a plan I can paste back',
    copyQuestion: 'Copy question', thenOpen: 'Then open:', preview: 'Preview',
    copied: 'Copied. Now paste it into your AI app.', copyFailPreview: 'Copy failed. Select the preview text instead.',
    // Ask AI about a photo (the prompt asks the AI; the app itself says nothing about any food)
    photoMode: 'About a photo',
    photoIntro: 'Take a photo of a menu, a sign or a timetable. Copy the question, paste it into your AI app, attach the photo and send.',
    photoWhat: 'What is in the photo?',
    'photo.menu': 'Menu', 'photo.menu.hint': 'Every dish in English, what to look out for, what to order',
    'photo.sign': 'Sign or notice', 'photo.sign.hint': 'What it says and what it means for you',
    'photo.board': 'Departure board or timetable', 'photo.board.hint': 'Which train or bus to take, and from where',
    'photo.machine': 'Ticket machine or form', 'photo.machine.hint': 'What to press or write, step by step',
    'photo.label': 'Food label or ingredients', 'photo.label.hint': 'What it is and what is in it',
    photoNote: 'Anything the AI should know? (optional)', photoNotePh: "e.g. I don't eat pork. Going to Tamsui.",
    photoCopied: 'Copied. Paste it into your AI app, attach your photo and send.',
    askMenu: 'Ask AI about the menu',
    menuSteps: 'Take a photo of the menu, open your AI app, paste the question, attach the photo and send.',
    // Ask later: every copied prompt, kept on the device (asklater.js)
    'later.title': 'Ask later',
    'later.intro': 'Questions you copied, newest first, kept only on this phone. Copy one again when you have signal. They can hold your trip notes: Clear all removes them.',
    'later.clear': 'Clear all', 'later.clearConfirm': 'Remove every question in Ask later from this phone?', 'later.cleared': 'Ask later is empty.',
    'later.copy': 'Copy', 'later.copyLabel': 'Copy: {t}', 'later.deleteLabel': 'Delete: {t}', 'later.removed': 'Removed from Ask later.',
    'later.waiting': 'copied offline', 'later.showAll': 'Show all {n}', 'later.showFewer': 'Show fewer',
    'later.near': 'Near me: {t}', 'later.plan': 'Plan: {t}', 'later.photo': 'Photo: {t}', 'later.menu': 'Menu: {t}',
    'later.place': 'About {t}', 'later.explain': 'About {t}',
    'later.online1': 'Back online. 1 question you copied offline is waiting in Ask AI.',
    'later.onlineN': 'Back online. {n} questions you copied offline are waiting in Ask AI.',
    'later.tabWaiting': '{tab}, {n} waiting',
    'later.keptOffline': 'Copied. No connection now: it stays in Ask AI, under Ask later.',
    phrases: 'Phrases', phrasesIntro: "Tap <b>Show</b> to display it big for the person you're talking to.", play: '▶ Play', show: 'Show',
    toneLegend: 'Numbers are the tones as spoken: 1 high · 2 rising · 3 low · 4 falling · 5 light',
    pickCategory: 'What do you need to say?', allCategories: '‹ All categories', usefulHere: 'Useful here', morePhrases: 'More phrases ›',
    'cat.top': 'Most used', 'cat.sightseeing': 'Sightseeing', 'cat.basics': 'Basics', 'cat.food': 'Food', 'cat.transport': 'Transport', 'cat.shopping': 'Shopping', 'cat.emergency': 'Emergency',
    tips: 'Good to know', 'cat.safety': 'Safety', 'cat.daily-life': 'Daily life', 'cat.money': 'Money', 'cat.culture': 'Culture',
    foodPicksIn: 'Food picks in {city}', foodPick: 'Food pick', foodIntro: 'Places the guide’s author likes. Navigate searches Google Maps by name.',
    foodNoAddress: 'No address in the guide: Navigate looks it up on Google Maps.', address: 'Address:',
    'appeal.heritage': 'Historic roots', 'appeal.foodPure': 'Just delicious', 'appeal.placePure': 'Scenic & fun', 'appeal.noteTitle': 'Historical roots',
    shopTbd: 'shop TBD', shopTbdIntro: 'A local dish worth trying. The author hasn’t picked a shop yet: look for one nearby, or ask AI.', findNearby: 'Find nearby',
    'food.local': 'Local specialties', 'food.taiwanese': 'Taiwanese local food', 'food.hotpot': 'Hot pot', 'food.beef_noodles': 'Beef noodles', 'food.ramen': 'Ramen', 'food.japanese': 'Japanese',
    'food.international': 'International', 'food.sweets': 'Desserts', 'food.drinks': 'Drinks & coffee', 'food.bar': 'Bar',
    // Explore: the Places / Food switch and the food browser
    'explore.show': 'Show', 'explore.all': 'All', 'explore.places': 'Places', 'explore.food': 'Food',
    'foodBrowse.title': 'Food picks', 'foodBrowse.search': 'Search food picks', 'foodBrowse.searchPh': 'Shop, dish or city…',
    'foodBrowse.kinds': 'Kind of food', 'foodBrowse.allKinds': 'All', 'foodBrowse.none': 'No food picks match.',
    'foodBrowse.results1': '1 food pick', 'foodBrowse.resultsN': '{n} food picks',
    // Explore: the filter panel, the area and the map
    'filter.button': 'Filters', 'filter.reset': 'Reset', 'filter.label': 'Filter places and food', 'filter.cleared': 'Filters reset.',
    'filter.cats': 'Kind of place', 'filter.place.historical': 'Historic sites', 'filter.place.culture': 'Culture',
    'filter.place.temple': 'Temples', 'filter.place.nature': 'Nature',
    'filter.foods': 'Kind of food', 'filter.food.street': 'Street food', 'filter.food.restaurant': 'Restaurants',
    'filter.food.sweets_drinks': 'Sweets & drinks', 'filter.veg': 'Vegetarian',
    // "Want to go": the Save button on a place page and a food sheet, and Explore's Saved toggle
    'saved.off': 'Save', 'saved.on': 'Saved', 'saved.filter': 'Saved',
    'saved.added': 'Saved to your want-to-go list.', 'saved.removed': 'Removed from your want-to-go list.',
    'saved.none': 'Nothing saved yet. Tap ☆ Save on a place or a food pick to keep it here.',
    'saved.imported': '{n} saved place(s) added.',
    // GPX export (gpx.js): the button in Explore's filter panel
    'gpx.export': 'Export GPX', 'gpx.hint': 'Opens in Organic Maps, OsmAnd or Google My Maps, offline too.',
    'gpx.done': '{n} pin(s) exported.', 'gpx.none': 'Nothing with a map position to export.',
    'filter.eras': 'Era', 'filter.appeal': 'Why go',
    'filter.eraFoodNote': 'The era filter applies to places. Food picks have no era, so they are not filtered by it.',
    'filter.vegNote': 'Vegetarian shows only picks the guide marks as vegetarian.',
    'area.title': 'Area', 'area.all': 'All Taiwan', 'area.gps': 'Near me', 'area.city': 'City & district', 'area.pin': 'Custom pin',
    'area.radius': 'Within', 'area.district': 'District', 'area.allDistricts': 'Whole city', 'area.chooseCity': 'Choose a city below.',
    'area.noGps': 'No location yet: tap Use my location. Until then, all of Taiwan is shown.',
    'area.noPin': 'No pin yet: tap the map or type coordinates. Until then, all of Taiwan is shown.',
    'area.lat': 'Latitude', 'area.lng': 'Longitude', 'area.setPin': 'Set pin', 'area.badPin': 'Not a coordinate. Example: 25.0330, 121.5654',
    'area.foodNote': 'The radius and the map cover places with coordinates; food picks without coordinates are left out.',
    'explore.layout': 'View as', 'explore.list': 'List', 'explore.map': 'Map',
    'map.label': 'Map of the places shown', 'map.loading': 'Loading the map…',
    'map.offline': 'The map needs an internet connection. The list below works offline.',
    'map.fail': 'The map could not load. The list below still works.', 'map.pinHint': 'Tap the map to move the pin.',
    'map.legendPlaces': 'Places', 'map.legendFood': 'Food picks', 'map.count': '{places} places · {food} food on the map',
    'app.updated': 'A new version of the app is ready: reload to use it.', 'filter.noPlaces': 'No places match these filters.',
    // the top bar's theme switch
    'theme.auto': 'Auto', 'theme.light': 'Light', 'theme.dark': 'Dark',
    'theme.label': 'Theme: {mode}. Switch to {next}', 'theme.now': 'Theme: {mode}',
    // Numbers & prices (#/phrases/numbers)
    'numbers.title': 'Numbers & prices',
    'numbers.intro': 'Type a price, a bus or room number, or how many: see how it is said, hear it, or show it big.',
    'numbers.input': 'Number (0 to 999999)', 'numbers.ph': 'e.g. 350', 'numbers.unit': 'Say it as',
    'unit.plain': 'Number', 'unit.ntd': 'Price (NT$)', 'unit.people': 'People', 'unit.items': 'Items', 'unit.digits': 'Digit by digit (bus, room)',
    'numbers.empty': 'Type a number to see how it is said.',
    'numbers.invalid': 'Use digits only: up to 6 of them (0 to 999999).',
    'numbers.mean.plain': '{n}', 'numbers.mean.ntd': 'NT${n}', 'numbers.mean.people': '{n} people',
    'numbers.mean.items': '{n} items', 'numbers.mean.digits': 'No. {n}, digit by digit',
    'numbers.written': 'Written {w}',
    'numbers.note': '兩 (liǎng) replaces 二 before 百, 千, 萬 and a measure word. 塊 is the everyday word for NT dollars; price tags write 元.',
    // What I don't eat (#/phrases/diet)
    'diet.title': 'What I don’t eat',
    'diet.intro': 'Tick what you don’t eat, then show it to the staff when you order. Your choice stays on this device.',
    'diet.show': 'Show to staff (給店員看)', 'diet.none': 'Tick at least one line first.', 'diet.picked': 'Your lines',
    'diet.warn': 'Taiwanese broths and sauces often hold hidden pork, bonito (fish) flakes or lard, even in dishes that look meat-free. With a severe allergy, ask again and check before eating.',
    // Emergency numbers (top of #/tips)
    'sos.title': 'Emergency: tap to call',
    'sos.police': 'Police', 'sos.fire': 'Ambulance & fire', 'sos.112': 'Emergency (mobile)',
    'sos.1990': 'Foreigners in Taiwan hotline', 'sos.tourism': '24h tourism hotline',
    listen: 'Listen', noSpeech: 'This device can’t play speech.', tapToHear: 'Tap a character to hear it.',
    askAbout: '✦ Ask AI: “{t}”', explainTitle: 'Ask AI', explainCopied: 'Copied. Paste it into your AI app.',
    guideUpdated: 'Guide updated.', tapClose: 'Tap Close to close the card', close: 'Close', bigCard: 'Large text to show',
    guideGone: 'Guide updated: {names} is no longer in the guide.',
    guideGoneMany: 'Guide updated: {names} are no longer in the guide.',
    guideGoneMore: 'Guide updated: {names} and {n} more are no longer in the guide.',
    listSep: ', ',
    bigSay: 'Read aloud', bigFlip: 'Turn 180°',
    // party size
    'party.label': 'People:',
    'party.dec': 'One person fewer',
    'party.inc': 'One person more',
    'party.now': 'People: {n}',
    // My stay (My trip, Explore)
    'stay.title': 'My stay',
    'stay.intro': 'Where you are sleeping, ready to show a taxi driver. Kept on this device only: never in Ask AI questions or in the export.',
    'stay.name': "Hotel's name in Chinese",
    'stay.namePh': 'Paste it from your booking or the hotel card',
    'stay.address': 'Address in Chinese',
    'stay.addressPh': 'Paste the Chinese address, e.g. 臺南市中西區…',
    'stay.phone': 'Phone (optional)',
    'stay.phonePh': 'e.g. 06-221-0000',
    'stay.city': 'City (optional; else read from the address)',
    'stay.cityNone': 'Not set',
    'stay.save': 'Save stay',
    'stay.saved': 'Saved on this device.',
    'stay.add': 'Add a stay',
    'stay.edit': 'Edit',
    'stay.editLabel': 'Edit stay: {name}',
    'stay.remove': 'Remove',
    'stay.removeLabel': 'Remove stay: {name}',
    'stay.removeConfirm': 'Remove this stay from the phone?',
    'stay.replaceConfirm': 'You already have a stay in {city}: {name}. Replace it?',
    'stay.back': 'Take me back',
    'stay.backTo': 'Take me back: {name}',
    'stay.yours': 'Your stay: {name}',
    // apps and learn
    'apps.title': 'Recommended apps', 'apps.intro': 'Apps that make a trip in Taiwan easier. Install them before you go: app stores need a connection.',
    'apps.open': 'Official page ›', 'apps.none': 'No apps listed yet.', 'apps.ios': 'iOS', 'apps.android': 'Android',
    'apps.cat.getting-around': 'Getting around', 'apps.cat.taxi': 'Taxis', 'apps.cat.trains': 'Trains', 'apps.cat.messaging': 'Messaging',
    'apps.cat.language': 'Language', 'apps.cat.weather': 'Weather', 'apps.cat.food': 'Food',
    'learn.title': 'Learn about Taiwan', 'learn.intro': 'Short background reads that help you make sense of what you see.',
    'learn.all': '‹ All topics', 'learn.none': 'No topics yet.', 'learn.notFound': 'Topic not found.', 'learn.more': 'Learn more',
    'learn.places': 'Places', 'learn.sources': 'Sources', 'learn.pending': 'Draft: the guide’s author has not checked this yet.',
    'learn.backTips': '‹ Good to know',
    'timeline.title': 'Taiwan through the places', 'timeline.back': '‹ Learn about Taiwan',
    'timeline.summary': 'The events of every place in this guide on one timeline: how they fit into Taiwan’s history.',
    'timeline.intro': 'Every place’s timeline in one, era by era. Tap a place to open it.',
    'timeline.none': 'No timeline events yet.', 'timeline.other': 'Other times', 'timeline.all': 'All places on one timeline ›',
    'era.prehistoric': 'Prehistoric & Indigenous', 'era.dutch-spanish': 'Dutch & Spanish Era (1624–1662)',
    'era.tungning': 'Kingdom of Tungning (1661–1683)', 'era.qing': 'Qing Dynasty (1683–1895)',
    'era.japanese': 'Japanese Colonial Era (1895–1945)', 'era.modern': 'Post-WWII & Modern Era (1945–present)',
    'photo.credit': 'Photo: {author}', 'map.title': 'Map', 'map.of': 'Map of {name}', 'map.open': 'Open in OpenStreetMap',
    'map.online': 'The map needs an internet connection.',
  },
  zh_TW: {
    brand: '台灣旅遊手冊', offline: '離線', switchTo: 'FR', switchLabel: 'FR：切換成法文', loading: '載入中…',
    loadFail: '無法載入手冊。請先連上網路一次，之後就能離線使用。',
    bootFail: 'App 沒有順利啟動。',
    bootRepair: '修復',
    bootOffline: '修復需要網路連線，連上網路後會出現在這裡。',
    'tab.explore': '探索', 'tab.log': '我的旅程', 'tab.ask': '問 AI', 'tab.phrases': '常用語', 'tab.tips': '須知',
    navLabel: '分頁',
    distancesFrom: '距離以 <b>{label}</b> 計算', inCity: '我在 <b>{label}</b>', update: '更新', change: '更換', useLocation: '使用我的位置', nearPick: '或選擇我在哪個城市…',
    choosePlace: '選擇城市', yourLocation: '目前位置', locating: '正在取得位置…',
    noGeo: '這台裝置無法使用定位。', geoFail: '無法取得位置，請改選一個地點。',
    explore: '探索', all: '全部', visited: '去過', noPlaces: '目前還沒有景點。',
    allPlaces: '‹ 所有景點', away: '距離 {d}', since: '建於 {y}', minutes: '約 {n} 分鐘', navigate: '導航',
    driver: '給司機看', wasHere: '我去過', copyAi: '複製給 AI', appleMaps: '用 Apple 地圖開啟',
    yourNotes: '我的筆記', dontMiss: '必看', tapWhy: '點一下看為什麼值得看。', etiquette: '參訪禮儀', bestTime: '最佳時段', gettingThere: '交通方式',
    story: '歷史故事', whyMatters: '為什麼重要：', lookFor: '看點：', timeline: '年表', notFound: '找不到這個景點。', back: '返回',
    copiedPlace: '已複製。貼到你的 AI，再加上你的問題。', copyFail: '複製失敗。',
    myTrip: '我的旅程', notes: '筆記', notesIntro: '只存在這支手機上。問 AI 時會附上這些筆記，讓 AI 知道你喜歡和不喜歡什麼。',
    date: '日期', where: '地點', elsewhere: '其他地方（在下方輸入）', nameLabel: '地點、食物或活動名稱',
    namePh: '例如：永康街附近的咖哩店', rating: '評分（可不填）', note: '筆記', notePh: '例如：對我來說太鹹。老街很喜歡。',
    save: '儲存', saved: '已儲存。', nothingLogged: '還沒有紀錄。', dayN: '第 {n} 天', backup: '備份',
    backupIntro: '筆記、行程和人數存成一個檔案：傳到自己的聊天室或信箱，或搬到另一支手機。不含「我的住宿」。',
    export: '匯出', import: '匯入',
    deleteNote: '刪除這則筆記？', imported: '已匯入 {n} 則新筆記。', badImport: '這不是旅程筆記的匯出檔。',
    'backup.never': '還沒備份過', 'backup.today': '上次備份：今天', 'backup.yesterday': '上次備份：昨天',
    'backup.daysAgo': '上次備份：{n} 天前', 'backup.notes1': '1 則筆記', 'backup.notesN': '{n} 則筆記',
    'backup.since0': '之後沒有新筆記', 'backup.since1': '之後新增 1 則筆記', 'backup.sinceN': '之後新增 {n} 則筆記',
    'backup.shareTitle': '台灣旅程備份 {d}',
    'backup.planConfirm': '檔案裡有行程「{t}」。要用它取代目前的行程「{old}」嗎？',
    'backup.badPlan': '檔案裡的行程無法讀取。',
    starN: '{n} 顆星（滿分 5 顆）', deleteEntry: '刪除筆記：{name}',
    storageFail: '無法儲存在這台裝置上（儲存空間被封鎖或已滿）。',
    myPlan: '我的行程', pasteIntro: '在<a href="#/ask">問 AI</a>勾選<b>請 AI 給我可以貼回來的行程</b>，送給你的 AI，再把它的完整回答貼在這裡。',
    pastePh: '把 AI 的回答貼在這裡', loadPlan: '載入行程', cancel: '取消', replacePlan: '換一份行程', removePlan: '移除行程',
    days: '{n} 天', today: '今天', nothingPlanned: '這天沒有安排。', notInGuide: '不在手冊中',
    todaysPlan: '今天的行程', planLoaded: '已載入行程：{t}', removePlanConfirm: '要從手機移除這份行程嗎？',
    askTitle: '問 AI', askIntro: '把你的旅程筆記和手冊裡的景點組成一個問題。複製後貼到 ChatGPT、Claude、Gemini 或任何你用的 AI。',
    nearMe: '我附近', planDay: '規劃一天', within: '範圍', when: '時間', tomorrow: '明天', todayOpt: '今天',
    area: '區域', typeArea: '自行輸入區域…', areaName: '區域名稱', areaPh: '例如：台北市大安區',
    yourQuestion: '你的問題', includeNotes: '附上我的旅程筆記（{n}）', wantPlan: '請 AI 給我可以貼回來的行程',
    copyQuestion: '複製問題', thenOpen: '接著打開：', preview: '預覽',
    copied: '已複製，現在貼到你的 AI。', copyFailPreview: '複製失敗，請直接選取預覽的文字。',
    // Ask AI about a photo
    photoMode: '問照片',
    photoIntro: '拍下菜單、告示或時刻表。複製問題，貼到你的 AI，附上照片後送出。',
    photoWhat: '照片裡是什麼？',
    'photo.menu': '菜單', 'photo.menu.hint': '每道菜的英文和內容、要留意的食材、建議怎麼點',
    'photo.sign': '告示或標誌', 'photo.sign.hint': '寫了什麼、對你有什麼影響',
    'photo.board': '時刻表或發車看板', 'photo.board.hint': '該搭哪一班車、在哪裡上車',
    'photo.machine': '售票機或表單', 'photo.machine.hint': '一步一步告訴你按哪裡、填什麼',
    'photo.label': '食品標示或成分', 'photo.label.hint': '這是什麼、裡面有什麼',
    photoNote: '有什麼想讓 AI 知道的嗎？（可不填）', photoNotePh: '例如：我不吃豬肉。要去淡水。',
    photoCopied: '已複製。貼到你的 AI，附上照片後送出。',
    askMenu: '問 AI 這裡的菜單',
    menuSteps: '拍下菜單，打開你的 AI，貼上問題、附上照片後送出。',
    // Ask later
    'later.title': '稍後再問',
    'later.intro': '你複製過的問題，最新的在最上面，只存在這支手機。有網路時再複製一次。問題裡可能有你的旅程筆記，按「全部清除」就會刪掉。',
    'later.clear': '全部清除', 'later.clearConfirm': '要從這支手機刪除「稍後再問」裡的所有問題嗎？', 'later.cleared': '「稍後再問」已清空。',
    'later.copy': '複製', 'later.copyLabel': '複製：{t}', 'later.deleteLabel': '刪除：{t}', 'later.removed': '已從「稍後再問」刪除。',
    'later.waiting': '離線時複製', 'later.showAll': '顯示全部 {n} 個', 'later.showFewer': '收起',
    'later.near': '附近：{t}', 'later.plan': '規劃：{t}', 'later.photo': '照片：{t}', 'later.menu': '菜單：{t}',
    'later.place': '關於{t}', 'later.explain': '關於「{t}」',
    'later.online1': '恢復連線了。你離線時複製的 1 個問題在「問 AI」等你。',
    'later.onlineN': '恢復連線了。你離線時複製的 {n} 個問題在「問 AI」等你。',
    'later.tabWaiting': '{tab}，{n} 個問題等你問',
    'later.keptOffline': '已複製。現在沒有網路，問題會留在「問 AI」的「稍後再問」。',
    phrases: '常用語', phrasesIntro: '點<b>顯示</b>，把字放大給對方看。', play: '▶ 播放', show: '顯示',
    toneLegend: '數字是實際唸的聲調：1 一聲 · 2 二聲 · 3 三聲 · 4 四聲 · 5 輕聲',
    pickCategory: '你想說什麼？', allCategories: '‹ 所有類別', usefulHere: '這裡用得到的話', morePhrases: '更多常用語 ›',
    'cat.top': '最常用', 'cat.sightseeing': '參觀', 'cat.basics': '基本', 'cat.food': '餐飲', 'cat.transport': '交通', 'cat.shopping': '購物', 'cat.emergency': '緊急',
    tips: '旅遊須知', 'cat.safety': '安全', 'cat.daily-life': '日常生活', 'cat.money': '金錢', 'cat.culture': '文化',
    foodPicksIn: '{city}美食推薦', foodPick: '美食推薦', foodIntro: '手冊作者喜歡的店。導航會用店名在 Google 地圖搜尋。',
    foodNoAddress: '手冊裡沒有地址，導航會用店名在 Google 地圖搜尋。', address: '地址：',
    'appeal.heritage': '歷史淵源', 'appeal.foodPure': '單純好吃', 'appeal.placePure': '好看好玩', 'appeal.noteTitle': '歷史由來',
    shopTbd: '店家待補', shopTbdIntro: '值得一試的在地小吃，作者還沒選定店家：可以搜尋附近的店，或問 AI。', findNearby: '搜尋附近',
    'food.local': '當地特色', 'food.taiwanese': '台灣小吃', 'food.hotpot': '火鍋', 'food.beef_noodles': '牛肉麵', 'food.ramen': '拉麵', 'food.japanese': '日式',
    'food.international': '異國料理', 'food.sweets': '甜點', 'food.drinks': '飲料・咖啡', 'food.bar': '酒吧',
    // Explore: the Places / Food switch and the food browser
    'explore.show': '顯示', 'explore.all': '全部', 'explore.places': '景點', 'explore.food': '美食',
    'foodBrowse.title': '美食推薦', 'foodBrowse.search': '搜尋美食推薦', 'foodBrowse.searchPh': '店名、菜色或城市…',
    'foodBrowse.kinds': '美食類別', 'foodBrowse.allKinds': '全部', 'foodBrowse.none': '沒有符合的美食推薦。',
    'foodBrowse.results1': '1 家美食推薦', 'foodBrowse.resultsN': '{n} 家美食推薦',
    // Explore: the filter panel, the area and the map
    'filter.button': '篩選', 'filter.reset': '重設', 'filter.label': '篩選景點與美食', 'filter.cleared': '已重設篩選。',
    'filter.cats': '景點類型', 'filter.place.historical': '歷史古蹟', 'filter.place.culture': '人文',
    'filter.place.temple': '宮廟', 'filter.place.nature': '自然',
    'filter.foods': '美食類型', 'filter.food.street': '小吃', 'filter.food.restaurant': '餐廳',
    'filter.food.sweets_drinks': '甜點飲料', 'filter.veg': '素食',
    'saved.off': '想去', 'saved.on': '已想去', 'saved.filter': '想去清單',
    'saved.added': '已加入想去清單。', 'saved.removed': '已從想去清單移除。',
    'saved.none': '還沒有想去的地方。在景點或美食頁點 ☆ 想去，就會出現在這裡。',
    'saved.imported': '已加入 {n} 個想去的地方。',
    'gpx.export': '匯出 GPX', 'gpx.hint': '可用 Organic Maps、OsmAnd 或 Google 我的地圖開啟，離線也能用。',
    'gpx.done': '已匯出 {n} 個地點。', 'gpx.none': '沒有可匯出的地圖位置。',
    'filter.eras': '時代', 'filter.appeal': '看點',
    'filter.eraFoodNote': '時代篩選只套用在景點。美食推薦沒有標時代，所以不受影響。',
    'filter.vegNote': '素食只列出指南標明為素食的店家。',
    'area.title': '範圍', 'area.all': '全台灣', 'area.gps': '我附近', 'area.city': '縣市與區', 'area.pin': '自訂地點',
    'area.radius': '半徑', 'area.district': '區', 'area.allDistricts': '全區', 'area.chooseCity': '請在下方選擇縣市。',
    'area.noGps': '還沒有你的位置：請按「使用我的位置」。在那之前顯示全台灣。',
    'area.noPin': '還沒有地點：點地圖或輸入座標。在那之前顯示全台灣。',
    'area.lat': '緯度', 'area.lng': '經度', 'area.setPin': '設定地點', 'area.badPin': '這不是座標。例如：25.0330, 121.5654',
    'area.foodNote': '半徑與地圖只涵蓋有座標的地點；沒有座標的美食推薦不會列出。',
    'explore.layout': '檢視方式', 'explore.list': '列表', 'explore.map': '地圖',
    'map.label': '目前景點的地圖', 'map.loading': '地圖載入中…',
    'map.offline': '地圖需要網路連線。下方列表離線也能用。',
    'map.fail': '地圖無法載入。下方列表仍可使用。', 'map.pinHint': '點地圖可移動地點。',
    'map.legendPlaces': '景點', 'map.legendFood': '美食推薦', 'map.count': '地圖上有 {places} 個景點、{food} 家美食',
    'app.updated': 'App 有新版本：重新整理即可使用。', 'filter.noPlaces': '沒有符合篩選條件的景點。',
    // the top bar's theme switch
    'theme.auto': '自動', 'theme.light': '淺色', 'theme.dark': '深色',
    'theme.label': '外觀：{mode}。切換成{next}', 'theme.now': '外觀：{mode}',
    // Numbers & prices (#/phrases/numbers)
    'numbers.title': '數字與價錢',
    'numbers.intro': '輸入價錢、公車或房間號碼、人數：看中文怎麼說、聽發音，或放大給對方看。',
    'numbers.input': '數字（0 到 999999）', 'numbers.ph': '例如：350', 'numbers.unit': '說成',
    'unit.plain': '數字', 'unit.ntd': '價錢（元）', 'unit.people': '人數', 'unit.items': '個數', 'unit.digits': '逐字唸（公車、房號）',
    'numbers.empty': '輸入數字，看它怎麼說。',
    'numbers.invalid': '只能輸入數字，最多 6 位（0 到 999999）。',
    'numbers.mean.plain': '{n}', 'numbers.mean.ntd': '{n} 元', 'numbers.mean.people': '{n} 位',
    'numbers.mean.items': '{n} 個', 'numbers.mean.digits': '{n} 號（逐字唸）',
    'numbers.written': '寫作 {w}',
    'numbers.note': '在百、千、萬和量詞前，「二」說成「兩」。口語說價錢用「塊」，價目表寫「元」。',
    // What I don't eat (#/phrases/diet)
    'diet.title': '我不吃的食物',
    'diet.intro': '勾選不吃的東西，點餐時給店員看。選擇只存在這台裝置上。',
    'diet.show': '給店員看', 'diet.none': '請先勾選至少一項。', 'diet.picked': '已勾選的句子',
    'diet.warn': '台灣的湯頭和醬料常含看不出來的豬肉、柴魚或豬油，看似無肉的菜也可能有。嚴重過敏者請再次確認後再吃。',
    // Emergency numbers (top of #/tips)
    'sos.title': '緊急電話：點一下就撥',
    'sos.police': '報案', 'sos.fire': '救護車與消防', 'sos.112': '手機緊急求救',
    'sos.1990': '外來人士在臺生活諮詢熱線', 'sos.tourism': '觀光 24 小時旅遊諮詢',
    listen: '聽發音', noSpeech: '這台裝置無法播放語音。', tapToHear: '點單一個字可以聽它的發音。',
    askAbout: '✦ 問 AI：「{t}」', explainTitle: '問 AI', explainCopied: '已複製，貼到你的 AI 就可以問了。',
    guideUpdated: '手冊已更新。', tapClose: '點「關閉」收起字卡', close: '關閉', bigCard: '放大給對方看的字卡',
    guideGone: '手冊已更新：{names}已不在手冊中。',
    guideGoneMany: '手冊已更新：{names}已不在手冊中。',
    guideGoneMore: '手冊已更新：{names}和另外 {n} 個地方已不在手冊中。',
    listSep: '、',
    bigSay: '唸出來', bigFlip: '轉 180°',
    // party size
    'party.label': '人數：',
    'party.dec': '少一人',
    'party.inc': '多一人',
    'party.now': '人數：{n}',
    // My stay (My trip, Explore)
    'stay.title': '我的住宿',
    'stay.intro': '你住的地方，隨時可以給計程車司機看。只存在這台裝置上：不會放進問 AI 的問題，也不會匯出。',
    'stay.name': '飯店中文名稱',
    'stay.namePh': '從訂房確認信或飯店名片貼上',
    'stay.address': '中文地址',
    'stay.addressPh': '貼上中文地址，例如：臺南市中西區…',
    'stay.phone': '電話（選填）',
    'stay.phonePh': '例如：06-221-0000',
    'stay.city': '城市（選填；沒選就從地址判斷）',
    'stay.cityNone': '不指定',
    'stay.save': '儲存住宿',
    'stay.saved': '已存在這台裝置上。',
    'stay.add': '新增住宿',
    'stay.edit': '編輯',
    'stay.editLabel': '編輯住宿：{name}',
    'stay.remove': '移除',
    'stay.removeLabel': '移除住宿：{name}',
    'stay.removeConfirm': '要從手機移除這筆住宿嗎？',
    'stay.replaceConfirm': '你在{city}已經有住宿：{name}。要取代它嗎？',
    'stay.back': '帶我回住處',
    'stay.backTo': '帶我回住處：{name}',
    'stay.yours': '你的住宿：{name}',
    // apps and learn
    'apps.title': '推薦 App', 'apps.intro': '讓在台灣旅行更順手的 App。出發前先裝好：下載 App 需要網路。',
    'apps.open': '官方網頁 ›', 'apps.none': '還沒有推薦的 App。', 'apps.ios': 'iOS', 'apps.android': 'Android',
    'apps.cat.getting-around': '交通導航', 'apps.cat.taxi': '計程車', 'apps.cat.trains': '火車', 'apps.cat.messaging': '通訊',
    'apps.cat.language': '語言', 'apps.cat.weather': '天氣', 'apps.cat.food': '美食',
    'learn.title': '認識台灣', 'learn.intro': '簡短的背景知識，幫你看懂眼前的景點。',
    'learn.all': '‹ 所有主題', 'learn.none': '目前還沒有主題。', 'learn.notFound': '找不到這個主題。', 'learn.more': '延伸閱讀',
    'learn.places': '相關景點', 'learn.sources': '資料來源', 'learn.pending': '草稿：手冊作者還沒有審閱這篇。',
    'learn.backTips': '‹ 旅遊須知',
    'timeline.title': '從景點看台灣', 'timeline.back': '‹ 認識台灣',
    'timeline.summary': '把手冊裡每個景點的大事放在同一條時間軸上，看它們怎麼串起台灣的歷史。',
    'timeline.intro': '每個景點的年表合在一起，依時期排列。點景點名稱就能打開它。',
    'timeline.none': '目前還沒有年表。', 'timeline.other': '其他時期', 'timeline.all': '所有景點的年表 ›',
    'era.prehistoric': '史前與原住民族', 'era.dutch-spanish': '荷西時期（1624–1662）',
    'era.tungning': '明鄭時期（1661–1683）', 'era.qing': '清治時期（1683–1895）',
    'era.japanese': '日治時期（1895–1945）', 'era.modern': '戰後與現代（1945–今）',
    'photo.credit': '照片：{author}', 'map.title': '地圖', 'map.of': '{name}的地圖', 'map.open': '用 OpenStreetMap 開啟',
    'map.online': '地圖需要網路連線。',
  },
  // French: a space before : ; ? ! and inside « », apostrophes as ’ (no straight quotes to escape here or in index.html)
  fr: {
    brand: 'Guide de Taïwan', offline: 'Hors ligne', switchTo: 'EN', switchLabel: 'EN : passer en anglais', loading: 'Chargement…',
    loadFail: 'Impossible de charger le guide. Connectez-vous une fois à Internet pour qu’il soit enregistré et utilisable hors ligne.',
    bootFail: 'L’app n’a pas démarré.',
    bootRepair: 'Réparer',
    bootOffline: 'La réparation nécessite une connexion Internet. Elle apparaîtra ici une fois en ligne.',
    'tab.explore': 'Explorer', 'tab.log': 'Mon voyage', 'tab.ask': 'Aide IA', 'tab.phrases': 'Phrases', 'tab.tips': 'Infos',
    navLabel: 'Sections',
    distancesFrom: 'Distances depuis <b>{label}</b>', inCity: 'Je suis à <b>{label}</b>', update: 'Actualiser', change: 'Changer', useLocation: 'Utiliser ma position', nearPick: 'ou je suis à…',
    choosePlace: 'Choisir une ville', yourLocation: 'votre position', locating: 'Recherche de votre position…',
    noGeo: 'La localisation n’est pas disponible sur cet appareil.', geoFail: 'Impossible d’obtenir votre position. Choisissez plutôt un lieu.',
    explore: 'Explorer', all: 'Tout', visited: 'Visité', noPlaces: 'Aucun lieu pour l’instant.',
    allPlaces: '‹ Tous les lieux', away: 'à {d}', since: 'Depuis {y}', minutes: '~{n} min', navigate: 'Itinéraire',
    driver: 'Montrer au chauffeur', wasHere: 'J’y étais', copyAi: 'Copier pour l’IA', appleMaps: 'Ouvrir dans Plans (Apple)',
    yourNotes: 'Vos notes', dontMiss: 'À ne pas manquer', tapWhy: 'Touchez-en un pour savoir pourquoi.', etiquette: 'Savoir-vivre', bestTime: 'Meilleur moment', gettingThere: 'Comment y aller',
    story: 'L’histoire', whyMatters: 'Pourquoi c’est important.', lookFor: 'À observer.', timeline: 'Chronologie', notFound: 'Lieu introuvable.', back: 'Retour',
    copiedPlace: 'Copié. Collez-le dans votre app d’IA et ajoutez votre question.', copyFail: 'Échec de la copie.',
    myTrip: 'Mon voyage', notes: 'Notes', notesIntro: 'Enregistrées uniquement sur ce téléphone. Demander à l’IA ajoute ces notes à votre question, pour qu’elle sache ce que vous aimez ou non.',
    date: 'Date', where: 'Lieu', elsewhere: 'Ailleurs (à saisir ci-dessous)', nameLabel: 'Nom du lieu, du plat ou de l’activité',
    namePh: 'ex. Restaurant de curry près de Yongkang St.', rating: 'Évaluation (facultatif)', note: 'Note', notePh: 'ex. Trop salé pour moi. J’ai adoré la vieille rue.',
    save: 'Enregistrer', saved: 'Enregistré.', nothingLogged: 'Rien de noté pour l’instant.', dayN: 'jour {n}', backup: 'Sauvegarde',
    backupIntro: 'Un seul fichier avec vos notes, votre programme et le nombre de personnes : envoyez-le dans votre propre messagerie ou par e-mail, ou transférez-le sur un autre téléphone. Mon hébergement n’y figure pas.',
    export: 'Exporter', import: 'Importer',
    deleteNote: 'Supprimer cette note ?', imported: '{n} nouvelle(s) note(s) importée(s).', badImport: 'Ce fichier n’est pas un export du carnet de voyage.',
    'backup.never': 'Aucune sauvegarde pour l’instant', 'backup.today': 'Dernière sauvegarde aujourd’hui', 'backup.yesterday': 'Dernière sauvegarde hier',
    'backup.daysAgo': 'Dernière sauvegarde il y a {n} jours', 'backup.notes1': '1 note', 'backup.notesN': '{n} notes',
    'backup.since0': 'aucune nouvelle note depuis', 'backup.since1': '1 note depuis', 'backup.sinceN': '{n} notes depuis',
    'backup.shareTitle': 'Sauvegarde du voyage à Taïwan {d}',
    'backup.planConfirm': 'Le fichier contient un programme, « {t} ». Remplacer votre programme « {old} » par celui-ci ?',
    'backup.badPlan': 'Le programme du fichier est illisible.',
    starN: '{n} étoile(s) sur 5', deleteEntry: 'Supprimer la note : {name}',
    storageFail: 'Impossible d’enregistrer sur cet appareil (stockage bloqué ou plein).',
    myPlan: 'Mon programme', pasteIntro: 'Dans <a href="#/ask">Demander à l’IA</a>, cochez <b>Demander un programme à recoller ici</b>, envoyez la question à votre IA, puis collez ici sa réponse complète.',
    pastePh: 'Collez ici la réponse de l’IA', loadPlan: 'Charger le programme', cancel: 'Annuler', replacePlan: 'Remplacer le programme', removePlan: 'Supprimer le programme',
    days: '{n} jour(s)', today: 'aujourd’hui', nothingPlanned: 'Rien de prévu ce jour-là.', notInGuide: 'absent du guide',
    todaysPlan: 'Programme du jour', planLoaded: 'Programme chargé : {t}', removePlanConfirm: 'Supprimer ce programme du téléphone ?',
    askTitle: 'Demander à l’IA', askIntro: 'Prépare une question avec vos notes de voyage et les lieux du guide. Copiez-la, puis collez-la dans ChatGPT, Claude, Gemini ou l’IA de votre choix.',
    nearMe: 'Autour de moi', planDay: 'Planifier une journée', within: 'Dans un rayon de', when: 'Quand', tomorrow: 'Demain', todayOpt: 'Aujourd’hui',
    area: 'Zone', typeArea: 'Saisir une zone…', areaName: 'Nom de la zone', areaPh: 'ex. district de Da’an, Taipei',
    yourQuestion: 'Votre question', includeNotes: 'Inclure mes notes de voyage ({n})', wantPlan: 'Demander un programme à recoller ici',
    copyQuestion: 'Copier la question', thenOpen: 'Puis ouvrez :', preview: 'Aperçu',
    copied: 'Copié. Collez-le maintenant dans votre app d’IA.', copyFailPreview: 'Échec de la copie. Sélectionnez plutôt le texte de l’aperçu.',
    // Ask AI about a photo
    photoMode: 'À propos d’une photo',
    photoIntro: 'Prenez en photo un menu, un panneau ou des horaires. Copiez la question, collez-la dans votre app d’IA, joignez la photo et envoyez.',
    photoWhat: 'Que montre la photo ?',
    'photo.menu': 'Menu', 'photo.menu.hint': 'Chaque plat traduit, les points d’attention, quoi commander',
    'photo.sign': 'Panneau ou avis', 'photo.sign.hint': 'Ce qu’il dit et ce que cela implique pour vous',
    'photo.board': 'Tableau des départs ou horaires', 'photo.board.hint': 'Quel train ou bus prendre, et d’où',
    'photo.machine': 'Distributeur de billets ou formulaire', 'photo.machine.hint': 'Sur quoi appuyer ou quoi écrire, étape par étape',
    'photo.label': 'Étiquette ou ingrédients', 'photo.label.hint': 'Ce que c’est et ce qu’il contient',
    photoNote: 'Quelque chose que l’IA devrait savoir ? (facultatif)', photoNotePh: 'ex. Je ne mange pas de porc. Je vais à Tamsui.',
    photoCopied: 'Copié. Collez-le dans votre app d’IA, joignez votre photo et envoyez.',
    askMenu: 'Demander à l’IA pour le menu',
    menuSteps: 'Prenez le menu en photo, ouvrez votre app d’IA, collez la question, joignez la photo et envoyez.',
    // Ask later
    'later.title': 'À demander plus tard',
    'later.intro': 'Les questions que vous avez copiées, les plus récentes en premier, gardées uniquement sur ce téléphone. Copiez-en une à nouveau quand vous avez du réseau. Elles peuvent contenir vos notes de voyage : Tout effacer les supprime.',
    'later.clear': 'Tout effacer', 'later.clearConfirm': 'Supprimer de ce téléphone toutes les questions de « À demander plus tard » ?', 'later.cleared': '« À demander plus tard » est vide.',
    'later.copy': 'Copier', 'later.copyLabel': 'Copier : {t}', 'later.deleteLabel': 'Supprimer : {t}', 'later.removed': 'Retiré de « À demander plus tard ».',
    'later.waiting': 'copiée hors ligne', 'later.showAll': 'Tout afficher ({n})', 'later.showFewer': 'Afficher moins',
    'later.near': 'Autour de moi : {t}', 'later.plan': 'Programme : {t}', 'later.photo': 'Photo : {t}', 'later.menu': 'Menu : {t}',
    'later.place': 'À propos de {t}', 'later.explain': 'À propos de « {t} »',
    'later.online1': 'De nouveau en ligne. 1 question copiée hors ligne vous attend dans Demander à l’IA.',
    'later.onlineN': 'De nouveau en ligne. {n} questions copiées hors ligne vous attendent dans Demander à l’IA.',
    'later.tabWaiting': '{tab}, {n} en attente',
    'later.keptOffline': 'Copié. Pas de connexion pour l’instant : la question reste dans Demander à l’IA, sous À demander plus tard.',
    phrases: 'Phrases utiles', phrasesIntro: 'Touchez <b>Afficher</b> pour la montrer en grand à votre interlocuteur.', play: '▶ Écouter', show: 'Afficher',
    toneLegend: 'Les chiffres indiquent les tons tels qu’ils sont prononcés : 1 haut · 2 montant · 3 bas · 4 descendant · 5 neutre',
    pickCategory: 'Que voulez-vous dire ?', allCategories: '‹ Toutes les catégories', usefulHere: 'Utile ici', morePhrases: 'Plus de phrases ›',
    'cat.top': 'Les plus utilisées', 'cat.sightseeing': 'Visites', 'cat.basics': 'Bases', 'cat.food': 'Repas', 'cat.transport': 'Transports', 'cat.shopping': 'Achats', 'cat.emergency': 'Urgences',
    tips: 'Bon à savoir', 'cat.safety': 'Sécurité', 'cat.daily-life': 'Vie quotidienne', 'cat.money': 'Argent', 'cat.culture': 'Culture',
    foodPicksIn: 'Bonnes adresses à {city}', foodPick: 'Bonne adresse', foodIntro: 'Des adresses qu’aime l’auteur du guide. Itinéraire les recherche par leur nom dans Google Maps.',
    foodNoAddress: 'Pas d’adresse dans le guide : Itinéraire la recherche dans Google Maps.', address: 'Adresse :',
    'appeal.heritage': 'Origines historiques', 'appeal.foodPure': 'Simplement bon', 'appeal.placePure': 'Plaisir & découverte', 'appeal.noteTitle': 'Origines historiques',
    shopTbd: 'adresse à trouver', shopTbdIntro: 'Un plat local à goûter. L’auteur n’a pas encore choisi d’adresse : cherchez-en une à proximité, ou demandez à l’IA.', findNearby: 'Chercher à proximité',
    'food.local': 'Spécialités locales', 'food.taiwanese': 'Cuisine taïwanaise', 'food.hotpot': 'Hot pot', 'food.beef_noodles': 'Nouilles au bœuf', 'food.ramen': 'Ramen', 'food.japanese': 'Japonais',
    'food.international': 'International', 'food.sweets': 'Desserts', 'food.drinks': 'Boissons et cafés', 'food.bar': 'Bar',
    // Explore: the Places / Food switch and the food browser
    'explore.show': 'Afficher', 'explore.all': 'Tout', 'explore.places': 'Lieux', 'explore.food': 'Cuisine',
    'foodBrowse.title': 'Bonnes adresses', 'foodBrowse.search': 'Rechercher une bonne adresse', 'foodBrowse.searchPh': 'Adresse, plat ou ville…',
    'foodBrowse.kinds': 'Type de cuisine', 'foodBrowse.allKinds': 'Tout', 'foodBrowse.none': 'Aucune bonne adresse ne correspond.',
    'foodBrowse.results1': '1 bonne adresse', 'foodBrowse.resultsN': '{n} bonnes adresses',
    // Explore: the filter panel, the area and the map
    'filter.button': 'Filtres', 'filter.reset': 'Réinitialiser', 'filter.label': 'Filtrer les lieux et la cuisine', 'filter.cleared': 'Filtres réinitialisés.',
    'filter.cats': 'Type de lieu', 'filter.place.historical': 'Sites historiques', 'filter.place.culture': 'Culture',
    'filter.place.temple': 'Temples', 'filter.place.nature': 'Nature',
    'filter.foods': 'Type de cuisine', 'filter.food.street': 'Cuisine de rue', 'filter.food.restaurant': 'Restaurants',
    'filter.food.sweets_drinks': 'Douceurs et boissons', 'filter.veg': 'Végétarien',
    'saved.off': 'Enregistrer', 'saved.on': 'Enregistré', 'saved.filter': 'Favoris',
    'saved.added': 'Ajouté à vos favoris.', 'saved.removed': 'Retiré de vos favoris.',
    'saved.none': 'Aucun favori pour l’instant. Touchez ☆ Enregistrer sur un lieu ou une bonne adresse pour le retrouver ici.',
    'saved.imported': '{n} favori(s) ajouté(s).',
    'gpx.export': 'Exporter GPX', 'gpx.hint': 'S’ouvre dans Organic Maps, OsmAnd ou Google My Maps, même hors ligne.',
    'gpx.done': '{n} point(s) exporté(s).', 'gpx.none': 'Rien à exporter avec une position sur la carte.',
    'filter.eras': 'Époque', 'filter.appeal': 'Pourquoi y aller',
    'filter.eraFoodNote': 'Le filtre d’époque s’applique aux lieux. Les bonnes adresses n’ont pas d’époque : elles ne sont pas filtrées.',
    'filter.vegNote': 'Végétarien n’affiche que les adresses que le guide indique comme végétariennes.',
    'area.title': 'Zone', 'area.all': 'Tout Taïwan', 'area.gps': 'Près de moi', 'area.city': 'Ville et district', 'area.pin': 'Point personnalisé',
    'area.radius': 'Dans un rayon de', 'area.district': 'District', 'area.allDistricts': 'Toute la ville', 'area.chooseCity': 'Choisissez une ville ci-dessous.',
    'area.noGps': 'Pas encore de position : touchez Utiliser ma position. En attendant, tout Taïwan est affiché.',
    'area.noPin': 'Pas encore de point : touchez la carte ou saisissez des coordonnées. En attendant, tout Taïwan est affiché.',
    'area.lat': 'Latitude', 'area.lng': 'Longitude', 'area.setPin': 'Placer le point', 'area.badPin': 'Ce ne sont pas des coordonnées. Exemple : 25.0330, 121.5654',
    'area.foodNote': 'Le rayon et la carte couvrent les lieux qui ont des coordonnées ; les bonnes adresses sans coordonnées sont laissées de côté.',
    'explore.layout': 'Afficher en', 'explore.list': 'Liste', 'explore.map': 'Carte',
    'map.label': 'Carte des lieux affichés', 'map.loading': 'Chargement de la carte…',
    'map.offline': 'La carte a besoin d’une connexion Internet. La liste ci-dessous fonctionne hors ligne.',
    'map.fail': 'La carte n’a pas pu se charger. La liste ci-dessous fonctionne toujours.', 'map.pinHint': 'Touchez la carte pour déplacer le point.',
    'map.legendPlaces': 'Lieux', 'map.legendFood': 'Bonnes adresses', 'map.count': '{places} lieux · {food} adresses sur la carte',
    'app.updated': 'Une nouvelle version de l’app est prête : rechargez pour l’utiliser.', 'filter.noPlaces': 'Aucun lieu ne correspond à ces filtres.',
    // the top bar's theme switch
    'theme.auto': 'Auto', 'theme.light': 'Clair', 'theme.dark': 'Sombre',
    'theme.label': 'Thème : {mode}. Passer en {next}', 'theme.now': 'Thème : {mode}',
    // Numbers & prices (#/phrases/numbers)
    'numbers.title': 'Nombres et prix',
    'numbers.intro': 'Saisissez un prix, un numéro de bus ou de chambre, ou une quantité : voyez comment le dire, écoutez-le ou montrez-le en grand.',
    'numbers.input': 'Nombre (0 à 999999)', 'numbers.ph': 'ex. 350', 'numbers.unit': 'Le dire comme',
    'unit.plain': 'Nombre', 'unit.ntd': 'Prix (NT$)', 'unit.people': 'Personnes', 'unit.items': 'Objets', 'unit.digits': 'Chiffre par chiffre (bus, chambre)',
    'numbers.empty': 'Saisissez un nombre pour voir comment il se dit.',
    'numbers.invalid': 'Uniquement des chiffres : 6 au plus (0 à 999999).',
    'numbers.mean.plain': '{n}', 'numbers.mean.ntd': '{n} NT$', 'numbers.mean.people': '{n} personnes',
    'numbers.mean.items': '{n} objets', 'numbers.mean.digits': 'N° {n}, chiffre par chiffre',
    'numbers.written': 'Écrit {w}',
    'numbers.note': '兩 (liǎng) remplace 二 devant 百, 千, 萬 et un classificateur. 塊 est le mot courant pour le dollar taïwanais ; les étiquettes de prix écrivent 元.',
    // What I don't eat (#/phrases/diet)
    'diet.title': 'Ce que je ne mange pas',
    'diet.intro': 'Cochez ce que vous ne mangez pas, puis montrez-le au personnel en commandant. Votre choix reste sur cet appareil.',
    'diet.show': 'Montrer au personnel (給店員看)', 'diet.none': 'Cochez d’abord au moins une ligne.', 'diet.picked': 'Vos phrases',
    'diet.warn': 'Les bouillons et sauces taïwanais contiennent souvent du porc, de la bonite séchée ou du saindoux cachés, même dans des plats qui semblent sans viande. En cas d’allergie grave, redemandez et vérifiez avant de manger.',
    // Emergency numbers (top of #/tips)
    'sos.title': 'Urgences : touchez pour appeler',
    'sos.police': 'Police', 'sos.fire': 'Urgences médicales et pompiers', 'sos.112': 'Numéro d’urgence (mobile)',
    'sos.1990': 'Ligne d’assistance aux étrangers', 'sos.tourism': 'Hotline tourisme 24 h/24',
    listen: 'Écouter', noSpeech: 'Cet appareil ne peut pas lire la synthèse vocale.', tapToHear: 'Touchez un caractère pour l’entendre.',
    askAbout: '✦ Demander à l’IA : « {t} »', explainTitle: 'Demander à l’IA', explainCopied: 'Copié. Collez-le dans votre app d’IA.',
    guideUpdated: 'Guide mis à jour.', tapClose: 'Touchez Fermer pour fermer la carte', close: 'Fermer', bigCard: 'Texte en grand à montrer',
    guideGone: 'Guide mis à jour : {names} ne figure plus dans le guide.',
    guideGoneMany: 'Guide mis à jour : {names} ne figurent plus dans le guide.',
    guideGoneMore: 'Guide mis à jour : {names} et {n} autre(s) ne figurent plus dans le guide.',
    listSep: ', ',
    bigSay: 'Lire à voix haute', bigFlip: 'Pivoter de 180°',
    // party size
    'party.label': 'Personnes :',
    'party.dec': 'Une personne de moins',
    'party.inc': 'Une personne de plus',
    'party.now': 'Personnes : {n}',
    // My stay (My trip, Explore)
    'stay.title': 'Mon hébergement',
    'stay.intro': 'Là où vous dormez, prêt à montrer à un chauffeur de taxi. Conservé uniquement sur cet appareil : jamais dans les questions à l’IA ni dans l’export.',
    'stay.name': 'Nom de l’hôtel en chinois',
    'stay.namePh': 'Collez-le depuis votre réservation ou la carte de l’hôtel',
    'stay.address': 'Adresse en chinois',
    'stay.addressPh': 'Collez l’adresse en chinois, ex. 臺南市中西區…',
    'stay.phone': 'Téléphone (facultatif)',
    'stay.phonePh': 'ex. 06-221-0000',
    'stay.city': 'Ville (facultatif ; sinon déduite de l’adresse)',
    'stay.cityNone': 'Non précisée',
    'stay.save': 'Enregistrer l’hébergement',
    'stay.saved': 'Enregistré sur cet appareil.',
    'stay.add': 'Ajouter un hébergement',
    'stay.edit': 'Modifier',
    'stay.editLabel': 'Modifier l’hébergement : {name}',
    'stay.remove': 'Supprimer',
    'stay.removeLabel': 'Supprimer l’hébergement : {name}',
    'stay.removeConfirm': 'Supprimer cet hébergement du téléphone ?',
    'stay.replaceConfirm': 'Vous avez déjà un hébergement à {city} : {name}. Le remplacer ?',
    'stay.back': 'Me ramener',
    'stay.backTo': 'Me ramener : {name}',
    'stay.yours': 'Votre hébergement : {name}',
    // apps and learn
    'apps.title': 'Applis recommandées', 'apps.intro': 'Des applis qui facilitent un voyage à Taïwan. Installez-les avant de partir : les boutiques d’applis nécessitent une connexion.',
    'apps.open': 'Page officielle ›', 'apps.none': 'Aucune appli pour l’instant.', 'apps.ios': 'iOS', 'apps.android': 'Android',
    'apps.cat.getting-around': 'Se déplacer', 'apps.cat.taxi': 'Taxis', 'apps.cat.trains': 'Trains', 'apps.cat.messaging': 'Messagerie',
    'apps.cat.language': 'Langue', 'apps.cat.weather': 'Météo', 'apps.cat.food': 'Cuisine',
    'learn.title': 'Découvrir Taïwan', 'learn.intro': 'De courtes lectures de contexte pour mieux comprendre ce que vous voyez.',
    'learn.all': '‹ Tous les sujets', 'learn.none': 'Aucun sujet pour l’instant.', 'learn.notFound': 'Sujet introuvable.', 'learn.more': 'En savoir plus',
    'learn.places': 'Lieux', 'learn.sources': 'Sources', 'learn.pending': 'Brouillon : l’auteur du guide ne l’a pas encore vérifié.',
    'learn.backTips': '‹ Bon à savoir',
    'timeline.title': 'Taïwan à travers ses lieux', 'timeline.back': '‹ Découvrir Taïwan',
    'timeline.summary': 'Les événements de chaque lieu du guide sur une seule chronologie : comment ils s’inscrivent dans l’histoire de Taïwan.',
    'timeline.intro': 'Les chronologies de tous les lieux réunies, période par période. Touchez un lieu pour l’ouvrir.',
    'timeline.none': 'Aucun événement pour l’instant.', 'timeline.other': 'Autres périodes', 'timeline.all': 'Tous les lieux sur une chronologie ›',
    'era.prehistoric': 'Préhistoire et peuples autochtones', 'era.dutch-spanish': 'Période hollandaise et espagnole (1624–1662)',
    'era.tungning': 'Royaume de Tungning (1661–1683)', 'era.qing': 'Dynastie Qing (1683–1895)',
    'era.japanese': 'Période coloniale japonaise (1895–1945)', 'era.modern': 'Après-guerre et époque moderne (depuis 1945)',
    'photo.credit': 'Photo : {author}', 'map.title': 'Carte', 'map.of': 'Carte de {name}', 'map.open': 'Ouvrir dans OpenStreetMap',
    'map.online': 'La carte nécessite une connexion Internet.',
  },
};

// Messages produced by pure modules (in English) that the UI shows as toasts.
const MESSAGES_ZH = {
  'Pick a place or type a name.': '請選擇地點或輸入名稱。',
  'Add a rating or a note.': '請給個評分或寫一句筆記。',
  "Paste the hotel's name.": '請貼上飯店名稱。',
  "Paste the hotel's address in Chinese.": '請貼上飯店的中文地址。',
  'The address has no Chinese in it. Paste the Chinese one: that is what a driver reads.': '地址裡沒有中文。請貼上中文地址：司機看的是中文。',
  'Check the phone number, or leave it empty.': '請檢查電話號碼，或留空。',
  'No plan found in the text.': '在這段文字裡找不到行程。',
  'The plan is not valid JSON.': '行程的格式不正確（不是有效的 JSON）。',
  'The trip file is not valid JSON.': '行程檔的格式不正確（不是有效的 JSON）。',
  'Could not load the trip. Check your connection.': '無法載入行程，請檢查網路連線。',
  'Could not load the trip.': '無法載入行程。',
  'The trip must be a JSON object.': '行程必須是一個 JSON 物件。',
  'The trip must have a title.': '行程必須有標題（title）。',
  'The trip must have at least one day.': '行程至少要有一天。',
};

// parseTrip's messages about one day or stop: "Day 2: …", "Day 2, stop 3: …".
const DETAIL_ZH = {
  'must be an object.': '格式不正確（必須是物件）。',
  'needs a place id or a name.': '需要地點 id（place）或名稱（name）。',
  'date must be YYYY-MM-DD, like 2026-11-04.': '日期必須是 YYYY-MM-DD，例如 2026-11-04。',
  'items must be a list.': 'items 必須是清單。',
  'title must be text.': 'title 必須是文字。',
  'place must be text.': 'place 必須是文字。',
  'name must be text.': 'name 必須是文字。',
  'time must be HH:MM, like 09:30.': '時間必須是 HH:MM，例如 09:30。',
  'note must be text.': 'note 必須是文字。',
};

/**
 * Chinese for a message with a number in it, or undefined.
 * @param {string} msg
 * @returns {string|undefined}
 */
function patternZh(msg) {
  const http = /^Could not load the trip \(HTTP (\d+)\)\.$/.exec(msg);
  if (http) return `無法載入行程（HTTP ${http[1]}）。`;
  const day = /^Day (\d+)(?:, stop (\d+))?: (.+)$/.exec(msg);
  if (day && DETAIL_ZH[day[3]]) return `第 ${day[1]} 天${day[2] ? `第 ${day[2]} 站` : ''}：${DETAIL_ZH[day[3]]}`;
  return undefined;
}

const MESSAGES_FR = {
  'Pick a place or type a name.': 'Choisissez un lieu ou saisissez un nom.',
  'Add a rating or a note.': 'Ajoutez une évaluation ou une note.',
  "Paste the hotel's name.": 'Collez le nom de l’hôtel.',
  "Paste the hotel's address in Chinese.": 'Collez l’adresse de l’hôtel en chinois.',
  'The address has no Chinese in it. Paste the Chinese one: that is what a driver reads.': 'L’adresse ne contient pas de chinois. Collez l’adresse en chinois : c’est celle que lit le chauffeur.',
  'Check the phone number, or leave it empty.': 'Vérifiez le numéro de téléphone, ou laissez le champ vide.',
  'No plan found in the text.': 'Aucun programme trouvé dans le texte.',
  'The plan is not valid JSON.': 'Le programme n’est pas un JSON valide.',
  'The trip file is not valid JSON.': 'Le fichier du voyage n’est pas un JSON valide.',
  'Could not load the trip. Check your connection.': 'Impossible de charger le voyage. Vérifiez votre connexion.',
  'Could not load the trip.': 'Impossible de charger le voyage.',
  'The trip must be a JSON object.': 'Le voyage doit être un objet JSON.',
  'The trip must have a title.': 'Le voyage doit avoir un titre (title).',
  'The trip must have at least one day.': 'Le voyage doit comporter au moins un jour.',
};

const DETAIL_FR = {
  'must be an object.': 'doit être un objet.',
  'needs a place id or a name.': 'il faut un id de lieu (place) ou un nom (name).',
  'date must be YYYY-MM-DD, like 2026-11-04.': 'date doit être au format YYYY-MM-DD, par ex. 2026-11-04.',
  'items must be a list.': 'items doit être une liste.',
  'title must be text.': 'title doit être du texte.',
  'place must be text.': 'place doit être du texte.',
  'name must be text.': 'name doit être du texte.',
  'time must be HH:MM, like 09:30.': 'time doit être au format HH:MM, par ex. 09:30.',
  'note must be text.': 'note doit être du texte.',
};

/**
 * French for a message with a number in it, or undefined.
 * @param {string} msg
 * @returns {string|undefined}
 */
function patternFr(msg) {
  const http = /^Could not load the trip \(HTTP (\d+)\)\.$/.exec(msg);
  if (http) return `Impossible de charger le voyage (HTTP ${http[1]}).`;
  const day = /^Day (\d+)(?:, stop (\d+))?: (.+)$/.exec(msg);
  if (day && DETAIL_FR[day[3]]) return `Jour ${day[1]}${day[2] ? `, étape ${day[2]}` : ''} : ${DETAIL_FR[day[3]]}`;
  return undefined;
}

/** Per language: known messages, and the function for messages with numbers in them. English has none. */
const MESSAGES = {
  zh_TW: { known: MESSAGES_ZH, pattern: patternZh },
  fr: { known: MESSAGES_FR, pattern: patternFr },
};

/**
 * A UI string with {name} placeholders filled. Falls back to English, then to the key itself.
 * Values are inserted as is: escape data before passing it in when the result goes into HTML.
 * @param {Lang} lang
 * @param {string} key
 * @param {Record<string, string|number>} [vars]
 * @returns {string}
 */
export function tr(lang, key, vars = {}) {
  const s = STRINGS[lang]?.[key] ?? STRINGS.en[key] ?? key;
  return s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));
}

/**
 * Translate a known English message from a pure module; unknown messages stay English.
 * @param {Lang} lang
 * @param {string} msg
 * @returns {string}
 */
export function trMsg(lang, msg) {
  const m = MESSAGES[lang];
  return m ? m.known[msg] ?? m.pattern(msg) ?? msg : msg;
}

/**
 * The per-language map of a content field: obj[key] when it is a map (or a list), else the paired fields
 * obj[key + '_en' | '_zh' | '_fr'], with a plain-string obj[key] standing for the English
 * (best_time_to_visit: English in obj[key], the translations in best_time_to_visit_zh / _fr).
 * @param {Record<string, any>} obj
 * @param {string} key
 * @returns {any}
 */
function contentMap(obj, key) {
  const v = obj[key];
  if (v != null && typeof v === 'object') return v;
  return { en: obj[`${key}_en`] ?? v, zh_TW: obj[`${key}_zh`], fr: obj[`${key}_fr`] };
}

/**
 * Content text in the chosen language. Works with both data formats:
 * - per-language map:  obj[key] = { en, zh_TW, fr }      (name, summary, historical_narrative, must_see items)
 * - paired fields:     obj[key + '_en'], obj[key + '_zh'], obj[key + '_fr'] (timeline, tips, guide, food cities)
 * - plain string:      obj[key] is the English; its _zh / _fr siblings, when present, the translations
 * Falls back to English, then any language.
 * @param {Record<string, any>|null|undefined} obj
 * @param {string} key
 * @param {Lang} lang
 * @returns {string}
 */
export function localized(obj, key, lang) {
  if (!obj) return '';
  return t(contentMap(obj, key), lang);
}

/**
 * List version of localized(), e.g. must_see_spots.
 * @param {Record<string, any>|null|undefined} obj
 * @param {string} key
 * @param {Lang} lang
 * @returns {string[]}
 */
export function localizedList(obj, key, lang) {
  if (!obj) return [];
  return tList(contentMap(obj, key), lang);
}

/**
 * The language the top bar's switch goes to: the next one in LANGS, round (en → zh_TW → fr → en).
 * Its label is tr(lang, 'switchTo').
 * @param {Lang} lang
 * @returns {Lang}
 */
export function nextLang(lang) {
  return LANGS[(LANGS.indexOf(lang) + 1) % LANGS.length];
}

/**
 * The language of the second name under a place or app name: Chinese, the one a traveler needs on the street,
 * in every UI but the Chinese one, which shows English. Not the switch's target: that is nextLang.
 * @param {Lang} lang
 * @returns {'en'|'zh_TW'}
 */
export function otherLang(lang) {
  return lang === 'zh_TW' ? 'en' : 'zh_TW';
}
