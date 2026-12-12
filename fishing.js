// ===== 釣りのプログラム =====
// 水(青いマス)にぶつかると、つりができる。
// うきが動いた(ヒット！)瞬間に「ひく！」を押せば、さかなが釣れる。

// 場所ごとに釣れるさかな(weight=釣れやすさ、gold=売るお金、size=大きさの範囲(cm)、
// limit=ヒットしてから、にげるまでの時間(ミリ秒)。レアなさかなほど短い)
const FISH_BY_MAP = {
  0:  [ // はじまりの村
    { name: "メダカ",       weight: 40, gold: 4,   size: [3, 6],    limit: 1400 },
    { name: "フナ",         weight: 40, gold: 10,  size: [10, 25],  limit: 1200 },
    { name: "コイ",         weight: 16, gold: 40,  size: [30, 60],  limit: 1000 },
    { name: "金色のコイ",   weight: 4,  gold: 200, size: [40, 70],  limit: 700 }
  ],
  2:  [ // こだまのどうくつ
    { name: "ひかりドジョウ", weight: 45, gold: 15, size: [8, 20],  limit: 1300 },
    { name: "メクラエビ",   weight: 40, gold: 25,  size: [4, 9],    limit: 1100 },
    { name: "ほらあなナマズ", weight: 13, gold: 80, size: [40, 80], limit: 900 },
    { name: "水晶ウオ",     weight: 2,  gold: 300, size: [15, 30],  limit: 650 }
  ],
  3:  [ // かげろう砂漠
    { name: "オアシスフナ", weight: 45, gold: 30,  size: [10, 22],  limit: 1200 },
    { name: "さばくナマズ", weight: 40, gold: 50,  size: [30, 60],  limit: 1000 },
    { name: "ミラージュウオ", weight: 13, gold: 140, size: [20, 40], limit: 850 },
    { name: "たいようマグロ", weight: 2, gold: 400, size: [80, 140], limit: 650 }
  ],
  4:  [ // しろがね雪山
    { name: "こおりワカサギ", weight: 45, gold: 40, size: [8, 15],  limit: 1200 },
    { name: "ゆきイワナ",   weight: 40, gold: 70,  size: [20, 40],  limit: 1000 },
    { name: "オーロラマス", weight: 13, gold: 180, size: [40, 70],  limit: 850 },
    { name: "こおりのヌシ", weight: 2,  gold: 500, size: [90, 150], limit: 650 }
  ],
  6:  [ // しおさいの海辺
    { name: "アジ",         weight: 35, gold: 60,  size: [15, 30],  limit: 1200 },
    { name: "タイ",         weight: 30, gold: 120, size: [30, 60],  limit: 1000 },
    { name: "カツオ",       weight: 20, gold: 160, size: [40, 80],  limit: 900 },
    { name: "マグロ",       weight: 12, gold: 300, size: [80, 200], limit: 750 },
    { name: "にじいろクジラ", weight: 3, gold: 800, size: [300, 600], limit: 600 }
  ],
  9:  [ // ほしくずの谷
    { name: "ほしくずメダカ", weight: 45, gold: 100, size: [3, 8],  limit: 1100 },
    { name: "ながれぼしウオ", weight: 40, gold: 180, size: [20, 40], limit: 900 },
    { name: "ほしぞらエイ", weight: 13, gold: 400, size: [60, 120], limit: 750 },
    { name: "天のりゅうぐう", weight: 2, gold: 1200, size: [100, 200], limit: 600 }
  ],
  10: [ // ねがいの広場
    { name: "ねがいコイ",   weight: 45, gold: 150, size: [30, 60],  limit: 1000 },
    { name: "ひかりのタツノオトシゴ", weight: 40, gold: 250, size: [8, 20], limit: 850 },
    { name: "ゆめクラゲ",   weight: 13, gold: 600, size: [20, 50],  limit: 750 },
    { name: "ねがいのさかな", weight: 2, gold: 2000, size: [40, 100], limit: 600 }
  ]
};

// ときどき、さかなのかわりに「もの」が釣れる
const FISH_TREASURES = [
  { item: "herb", count: 2, text: "やくそう" },
  { item: "water", count: 1, text: "まほうの水" },
  { item: "honey", count: 1, text: "とくせいハチミツ" },
  { item: "power", count: 1, text: "ちからのたね" },
  { item: "life", count: 1, text: "いのちの実" }
];
const TREASURE_CHANCE = 0.08;

// 古い記録でも動くように、記録帳を用意する
function fishBook() {
  if (!game.fishBook) game.fishBook = {};
  return game.fishBook;
}

let fishingToken = 0;  // 古いタイマーを無視するための番号

// 水にぶつかったとき
function startFishing() {
  heldDirection = null;
  if (!FISH_BY_MAP[game.map]) {
    say("ここの水には、さかなはいないみたい。");
    return;
  }
  showWindow("水べだ。つりをする？", [
    { label: "つりをする", action: castLine },
    { label: "やめる", action: closeWindow }
  ], closeWindow);
}

// 釣り糸をたらして、ヒットを待つ
function castLine() {
  const token = ++fishingToken;
  let bitten = false;
  const fish = pickFish();

  showWindow("つりざおをなげた……\nうきを、じっと見つめよう。", [
    { label: "ひく！", action: pull },
    { label: "やめる", action: function () { fishingToken++; closeWindow(); } }
  ]);

  // 1.2〜4秒たつと、ヒットする
  setTimeout(function () {
    if (token !== fishingToken) return;
    bitten = true;
    playEffect("warn");
    messageBox.textContent = "ぐぐっ！　ヒット！\n今だ、ひこう！";
    // 時間がすぎると、にげられる
    setTimeout(function () {
      if (token !== fishingToken) return;
      fishingToken++;
      say("あっ、にげられてしまった……");
    }, fish.limit * (game.fast ? 1 : 1));
  }, 1200 + Math.random() * 2800);

  function pull() {
    if (token !== fishingToken) return;
    fishingToken++;
    if (!bitten) {
      say("はやすぎた！　さかなが、おどろいてにげてしまった。");
      return;
    }
    landFish(fish);
  }
}

// 釣れるさかなを、釣れやすさに応じて決める
function pickFish() {
  const list = FISH_BY_MAP[game.map];
  let total = 0;
  for (const fish of list) total += fish.weight;
  let roll = Math.random() * total;
  for (const fish of list) {
    roll -= fish.weight;
    if (roll < 0) return fish;
  }
  return list[0];
}

// 釣り上げたときの処理
function landFish(fish) {
  // さかなのかわりに、ものが釣れることもある
  if (Math.random() < TREASURE_CHANCE) {
    const treasure = FISH_TREASURES[Math.floor(Math.random() * FISH_TREASURES.length)];
    game.items[treasure.item] += treasure.count;
    playEffect("chest");
    say("なんと、" + treasure.text + "が釣れた！\n(" + treasure.text + "を" + treasure.count + "こ手に入れた)");
    return;
  }

  const size = Math.round(fish.size[0] + Math.random() * (fish.size[1] - fish.size[0]));
  // 大きいほど、高く売れる
  const rate = 0.7 + 0.6 * (size - fish.size[0]) / Math.max(1, fish.size[1] - fish.size[0]);
  const gold = Math.round(fish.gold * rate);
  game.gold += gold;

  const book = fishBook();
  const record = book[fish.name] || { count: 0, best: 0 };
  record.count++;
  const isNew = record.count === 1;
  const isBest = size > record.best;
  record.best = Math.max(record.best, size);
  book[fish.name] = record;

  playEffect("win");
  let text = fish.name + "が釣れた！　" + size + "cm\n" + gold + "G で売れた。";
  if (isNew) text += "\n★ はじめてのさかな！　ずかんに登録した。";
  else if (isBest) text += "\n★ じぶんの新記録！";

  // すべてのさかなをそろえたら、ごほうび(1回だけ)
  if (!game.fishDone && fishCount() === allFishNames().length) {
    game.fishDone = true;
    game.items.book += 3;
    text += "\n\n【つりめいじん】すべてのさかなをそろえた！\nたつじんの本を3こもらった！";
  }
  say(text);
}

// すべてのさかなの名前
function allFishNames() {
  const names = [];
  for (const key of Object.keys(FISH_BY_MAP)) {
    for (const fish of FISH_BY_MAP[key]) names.push(fish.name);
  }
  return names;
}

// ずかんに登録したさかなの数
function fishCount() {
  const book = fishBook();
  return allFishNames().filter(function (name) { return book[name]; }).length;
}

// メニューの「さかなずかん」
function showFishBook() {
  const book = fishBook();
  const names = allFishNames();
  const lines = names.map(function (name) {
    const record = book[name];
    return record
      ? "<div>" + name + "　<b>" + record.best + "</b>cm　×" + record.count + "</div>"
      : "<div>？？？？？</div>";
  });
  const back = function () { closeWindow(); openMenu(); };
  showWindow("", [{ label: "もどる", action: back }], back);
  windowBox.classList.add("full");
  messageBox.innerHTML = "<h2>さかなずかん　" + fishCount() + " / " + names.length +
    (game.fishDone ? "　★つりめいじん" : "") + "</h2>" +
    '<div class="card book">' + lines.join("") + "</div>";
}
