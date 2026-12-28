/* Shared, fictional input. Units and field definitions are in data.md. */
globalThis.TripSeed = {
  "id": "spring-japan-01",
  "title": "日本春日漫游",
  "from": "2026-04-12",
  "to": "2026-04-18",
  "cities": ["大阪", "京都", "富士山", "东京"],
  "people": [{"id":"m","name":"小满"},{"id":"t","name":"阿拓"},{"id":"p","name":"桃子"},{"id":"s","name":"山野"}],
  "categories": {"food":"餐饮","stay":"住宿","ride":"交通","visit":"游玩","shop":"购物","other":"其他"},
  "currencies": {
    "CNY":{"name":"人民币","digits":2,"initial":"1.000000"},
    "JPY":{"name":"日元","digits":0,"initial":"0.048100"},
    "USD":{"name":"美元","digits":2,"initial":"7.210000"},
    "EUR":{"name":"欧元","digits":2,"initial":"7.830000"}
  },
  "events": [
    {"kind":"bill","date":"2026-04-12","city":"大阪","label":"关西机场接送","category":"ride","payer":"s","currency":"CNY","amount":"379.99","weights":[1,1,1,1]},
    {"kind":"bill","date":"2026-04-12","city":"大阪","label":"道顿堀大阪烧","category":"food","payer":"t","currency":"JPY","amount":"8620","weights":[1,1,1,1]},
    {"kind":"bill","date":"2026-04-12","city":"大阪","label":"难波公寓两晚","category":"stay","payer":"m","currency":"USD","amount":"186.45","weights":[1,1,1,1]},
    {"kind":"bill","date":"2026-04-13","city":"大阪","label":"海游馆门票","category":"visit","payer":"s","currency":"JPY","amount":"8100","weights":[1,1,0,1]},
    {"kind":"bill","date":"2026-04-14","city":"京都","label":"京都町屋民宿","category":"stay","payer":"p","currency":"EUR","amount":"278.36","weights":[1,1,1,1]},
    {"kind":"bill","date":"2026-04-14","city":"京都","label":"岚山小火车","category":"ride","payer":"s","currency":"JPY","amount":"3520","weights":[1,1,1,1]},
    {"kind":"bill","date":"2026-04-15","city":"京都","label":"清水寺御守","category":"shop","payer":"m","currency":"JPY","amount":"3600","weights":[0,1,2,0]},
    {"kind":"bill","date":"2026-04-15","city":"京都","label":"祇园怀石料理","category":"food","payer":"t","currency":"JPY","amount":"24800","weights":[2,2,1,2]},
    {"kind":"rate","currency":"JPY","rate":"0.046800"},
    {"kind":"bill","date":"2026-04-16","city":"富士山","label":"三岛站新干线","category":"ride","payer":"m","currency":"JPY","amount":"42360","weights":[1,1,1,1]},
    {"kind":"bill","date":"2026-04-16","city":"富士山","label":"河口湖温泉旅馆","category":"stay","payer":"s","currency":"JPY","amount":"55400","weights":[1,1,1,1]},
    {"kind":"bill","date":"2026-04-16","city":"富士山","label":"富士山环湖包车","category":"ride","payer":"t","currency":"CNY","amount":"880.00","weights":[1,1,1,1]},
    {"kind":"bill","date":"2026-04-17","city":"东京","label":"新宿花园酒店","category":"stay","payer":"m","currency":"USD","amount":"218.80","weights":[1,1,1,1]},
    {"kind":"bill","date":"2026-04-17","city":"东京","label":"浅草寺抹茶甜点","category":"food","payer":"p","currency":"JPY","amount":"4650","weights":[1,1,1,0]},
    {"kind":"bill","date":"2026-04-18","city":"东京","label":"东京晴空塔门票","category":"visit","payer":"s","currency":"JPY","amount":"10300","weights":[1,1,1,1]},
    {"kind":"bill","date":"2026-04-18","city":"东京","label":"涩谷烧肉晚餐","category":"food","payer":"t","currency":"JPY","amount":"16800","weights":[1,1,1,1]}
  ]
};
