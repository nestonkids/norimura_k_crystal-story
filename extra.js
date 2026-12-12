// ===== クリア後のおまけ(新しい仲間・技・ステージ・どうぐ) =====
// 月をむかえに行ったあと(ゲームクリア後)に遊べる冒険のデータです。
// data.js や story.js と同じ形で書いてあるので、まねして増やせます。

// ----- 新しいどうぐ -----
ITEMS.elixir    = { name: "エリクサー",   price: 120, type: "hp", power: 999 };
ITEMS.moonwater = { name: "つきのしずく", price: 90,  type: "mp", power: 80 };

// ----- 新しい仲間 -----
MEMBERS.luna = { name: "ルナ", hp: 40, mp: 34, atk: 10, def: 4, grow: { hp: 9, mp: 6, atk: 3, def: 2 } };
MEMBERS.jin  = { name: "ジン", hp: 50, mp: 14, atk: 16, def: 6, grow: { hp: 11, mp: 3, atk: 4, def: 2 } };
MEMBERS.luna.look = { body: "#6a78e8", hair: "#e8e8ff", style: "long" };
MEMBERS.jin.look  = { body: "#2c2c3c", hair: "#c03030", style: "spike" };

// ----- 新しい技(新しい仲間) -----
SKILLS.luna = [
  { name: "つきのひかり",     mp: 5,  level: 1,  type: "heal", power: 70 },
  { name: "ひかりのベール",   mp: 9,  level: 8,  type: "buffDef" },
  { name: "つきのしずく雨",   mp: 12, level: 15, type: "healAll", power: 90 },
  { name: "ルナ・ブレイク",   mp: 16, level: 20, type: "attackAll", power: 2.4 },
  { name: "ふっかつの月",     mp: 26, level: 26, type: "healAll", power: 300 }
];
SKILLS.jin = [
  { name: "かげぬい",         mp: 4,  level: 1,  type: "attack", power: 2.0 },
  { name: "ふたつのかげ",     mp: 7,  level: 1,  type: "multi", power: 1.1 },
  { name: "しのびの舞",       mp: 9,  level: 10, type: "buffAtk" },
  { name: "しっぷうざん",     mp: 13, level: 18, type: "attackAll", power: 2.0 },
  { name: "ほしくだき",       mp: 18, level: 25, type: "attack", power: 5.5 }
];

// ----- 新しい技(これまでの仲間・高いレベルでおぼえる) -----
SKILLS.hero.push(
  { name: "ひかりのつるぎ", mp: 22, level: 24, type: "attack", power: 6.0 },
  { name: "あさやけの波",   mp: 28, level: 30, type: "attackAll", power: 3.5 }
);
SKILLS.mina.push({ name: "いのりの歌",   mp: 24, level: 23, type: "healAll", power: 350 });
SKILLS.gal.push({ name: "だいちのいかり", mp: 18, level: 24, type: "attack", power: 5.8 });
SKILLS.rin.push({ name: "ひゃくれんの矢", mp: 18, level: 26, type: "multi", power: 1.5 });
SKILLS.popo.push({ name: "メテオ",       mp: 30, level: 27, type: "attackAll", power: 4.0 });

// ----- 新しいモンスター -----
// shape は、すでにある絵の形を使い回しています
Object.assign(ENEMIES, {
  moonrabbit: { name: "つきウサギ",     color: "#f5efb0", shape: "rabbit", hp: 1250, atk: 180, def: 61, exp: 1300, gold: 220 },
  comet:      { name: "コメットくん",   color: "#8ad0ff", shape: "star",   hp: 1150, atk: 192, def: 55, exp: 1370, gold: 230 },
  moth:       { name: "ひかりガ",       color: "#e8f0a0", shape: "bee",    hp: 1440, atk: 198, def: 66, exp: 1630, gold: 250 },
  knight:     { name: "ムーンナイト",   color: "#c8c8e8", shape: "armor",  hp: 1560, atk: 204, def: 83, exp: 1690, gold: 260 },
  stardust:   { name: "ほしくずスライム", color: "#a090ff", shape: "slime", hp: 1680, atk: 216, def: 77, exp: 2210, gold: 300 },
  wishmush:   { name: "ねがいキノコ",   color: "#ffb0e0", shape: "mush",   hp: 1820, atk: 222, def: 83, exp: 2340, gold: 320 },
  dreamghost: { name: "ゆめのかげ",     color: "#6a60a0", shape: "ghost",  hp: 2160, atk: 240, def: 94, exp: 3120, gold: 380 },
  lightarmor: { name: "ひかりのよろい", color: "#ffe8a0", shape: "armor",  hp: 2280, atk: 246, def: 105, exp: 3250, gold: 400 },

  // クリア後のボス
  bossGuard:  { name: "月のばんにん ムーンガーディアン", color: "#b8b8e0", shape: "golem",  hp: 12000, atk: 148, def: 56, exp: 12000, gold: 4000,  boss: true, special: "つきのいかり" },
  bossStarDragon: { name: "ほしくいドラゴン",           color: "#6a8aff", shape: "dragon", hp: 19000, atk: 168, def: 66, exp: 20000, gold: 6000,  boss: true, special: "りゅうせいぐん" },
  bossWish:   { name: "ねがいのかげ ネガイ",            color: "#f0d060", shape: "last",   hp: 26000, atk: 190, def: 78, exp: 40000, gold: 10000, boss: true, special: "ひかりとやみの波" }
});

// ----- 新しいおねがい -----
Object.assign(QUESTS, {
  moonrabbit: {
    title: "月のうさぎのおもちつき", enemy: "moonrabbit", need: 5, reward: { item: "life", count: 3 }, gold: 1000,
    ask: "月の住人「つきウサギが、おもちつきを止めてくれないんだ。\n5ひき、落ちつかせてくれないか？」"
  },
  wishmush: {
    title: "ねがいキノコの大はんらん", enemy: "wishmush", need: 5, reward: { item: "book", count: 3 }, gold: 1500,
    ask: "星ひろいの少女「ねがいキノコが、星くずを食べつくしちゃう！\n5体、しずめてほしいの。」"
  },
  dreamghost: {
    title: "ゆめのかげをはらって", enemy: "dreamghost", need: 6, reward: { item: "power", count: 3 }, gold: 2500,
    ask: "ねむれない旅人「ゆめのかげが出てきて、ねむれないんだ。\n6体、はらってくれ。」"
  }
});

// ----- 新しいステージ -----
// 地形を左右・上下にひっくり返す(同じ形のマップを、ちがう場所に見せるため)
function flipTilesX(tiles) {
  return tiles.map(function (row) { return row.split("").reverse().join(""); });
}
function flipTilesY(tiles) {
  return tiles.slice().reverse();
}

const MOON_LOOK = { body: "#b0b8f0", hair: "#fff", style: "beard" };
const STAR_GIRL = { body: "#f0a0d0", hair: "#6a3a60", style: "long" };
const TRAVELER  = { body: "#6a8a9a", hair: "#333", style: "short" };

// 1) つきのみやこ(ここに「ちょうせんのとう」がある)
const MAP_MOON_CITY = {
  name: "つきのみやこ",
  colors: { ground: "#e8e4f8", wall: "#8a84b8", grass: "#c8c0f0" },
  sky: ["#202060", "#b0a8f0"],
  music: "snow",
  talk: [
    "おまけの章　つきのみやこ",
    "ソラ「月の中に、こんな町があったなんて！」\nルナ「……おかえりなさい。月をむかえに来てくれた人たち。」\nソラ「だれかいる！」",
    "この先には、まだ見ぬ強いモンスターがいるらしい。\n町の「ちょうせんのとう」で、うでだめしもできるぞ。"
  ],
  enemies: ["moonrabbit", "comet", "moth"],
  tiles: [
    "####################",
    "#.....#,,,,,,,,,,,,#",
    "#.....#,,,,,,,,,,,,#",
    "#.....,,,##,,,,,,,,#",
    "#######,,##,,####,,#",
    "#,,,,,,,,,,,,#,,,,,#",
    "....................",
    "#,,,####,,,,,#,,,,,#",
    "#,,,#,,,,,,,,#,,,,,#",
    "#,,,#,,####,,,,,,,,#",
    "#,,,,,,#,,#,,,,,,,,#",
    "#,,,,,,#,,#,,,,,,,,#",
    "####################"
  ],
  things: [
    { x: 1, y: 1, type: "inn", price: 100 },
    { x: 3, y: 1, type: "shop", goods: ["herb", "honey", "elixir", "water", "moonwater", "power", "guard", "life", "magic", "book"], gear: 8 },
    { x: 1, y: 3, type: "tower", look: MOON_LOOK },
    { x: 4, y: 3, type: "join", member: "luna", text: "ルナ「わたし、月で生まれたの。\nあなたたちが月をむかえに来てくれたから、お礼をしたいわ。\nいっしょに行かせて！」\n★ ルナが仲間になった！" },
    { x: 18, y: 1, type: "chest", item: "elixir", count: 3 },
    { x: 1, y: 11, type: "chest", item: "moonwater", count: 4 },
    { x: 18, y: 11, type: "chest", item: "book", count: 3 },
    { x: 5, y: 5, type: "quest", quest: "moonrabbit", look: MOON_LOOK },
    { x: 12, y: 3, type: "npc", look: TRAVELER, text: "旅人「この町の「ちょうせんのとう」は、登るほど敵が強くなるんだ。\n5階ごとに強いぬしがいて、ごほうびももらえるぞ。\nモンスターのずかんも、メニューで見られるよ。」" },
    { x: 18, y: 6, type: "boss", enemy: "bossGuard", text: "ムーンガーディアン「ここから先は……月のひみつ。\nとおりたければ、力を見せろ！」", after: "ムーンガーディアン「みごとだ。ひかりの力を感じた。\n谷の奥には、ほしを食べる竜がいる。気をつけよ。」\n★ 東の道から、ほしくずの谷へ行けるようになった！" }
  ]
};

// 2) ほしくずの谷(どうくつの地形を左右反転)
const caveMap = MAPS[2];
const MAP_STARDUST = {
  name: "ほしくずの谷",
  colors: { ground: "#3a3a68", wall: "#1a1a3a", grass: "#5a58a0" },
  sky: ["#080828", "#4a50a0"],
  music: "dark",
  talk: [
    "おまけの章　ほしくずの谷",
    "ジン「……だれだ。……ああ、月の町から来たのか。」\nソラ「ここは、星のかけらがいっぱいだ。」"
  ],
  enemies: ["stardust", "wishmush", "knight"],
  tiles: flipTilesX(caveMap.tiles),
  things: [
    { x: 9, y: 1, type: "inn", price: 150 },
    { x: 7, y: 1, type: "shop", goods: ["herb", "honey", "elixir", "water", "moonwater", "power", "guard", "life", "magic", "book"], gear: 9 },
    { x: 3, y: 9, type: "join", member: "jin", text: "ジン「おれは、かげのように生きてきた。\nだが、あんたたちのまぶしさは悪くない。\nいっしょに行こう。」\n★ ジンが仲間になった！" },
    { x: 18, y: 1, type: "chest", item: "elixir", count: 3 },
    { x: 1, y: 1, type: "chest", item: "moonwater", count: 4 },
    { x: 18, y: 11, type: "chest", item: "book", count: 3 },
    { x: 5, y: 7, type: "quest", quest: "wishmush", look: STAR_GIRL },
    { x: 18, y: 6, type: "boss", enemy: "bossStarDragon", text: "ほしくいドラゴン「ガオオ……星をたべても、まだおなかがすくのだ！」", after: "ほしくいドラゴン「ふう……なんだか、おなかがいっぱいになった。\n本当にほしかったのは、友だちだったのかもしれない。」\n★ 東の道から、ねがいの広場へ行けるようになった！" }
  ].map(function (thing) {
    // 左右反転にあわせて、x 座標もひっくり返す
    return Object.assign({}, thing, { x: caveMap.tiles[0].length - 1 - thing.x });
  })
};

// 3) ねがいの広場(さばくの地形を上下反転)
const desertMap = MAPS[3];
const MAP_WISH = {
  name: "ねがいの広場",
  colors: { ground: "#f8ecc0", wall: "#c0a060", grass: "#ffe090" },
  sky: ["#ff9ad0", "#ffe8a8"],
  music: "desert",
  talk: [
    "おまけの章　ねがいの広場",
    "ルナ「ここは、みんなのねがいが集まる場所……」\nジン「どこかから、泣いているような声がする。」\nソラ「最後に、行ってみよう。」"
  ],
  enemies: ["dreamghost", "lightarmor", "knight"],
  tiles: flipTilesY(desertMap.tiles),
  things: [
    { x: 1, y: 1, type: "inn", price: 200 },
    { x: 5, y: 2, type: "shop", goods: ["herb", "honey", "elixir", "water", "moonwater", "power", "guard", "life", "magic", "book"], gear: 10 },
    { x: 18, y: 11, type: "chest", item: "book", count: 4 },
    { x: 18, y: 1, type: "chest", item: "elixir", count: 5 },
    { x: 1, y: 11, type: "chest", item: "moonwater", count: 6 },
    { x: 3, y: 4, type: "quest", quest: "dreamghost", look: TRAVELER },
    { x: 1, y: 5, type: "npc", look: STAR_GIRL, text: "星ひろいの少女「ここのぬしは、ひとりぼっちのねがいのかげ。\nだれにも聞いてもらえなかった、小さなねがいなの。」" },
    { x: 18, y: 6, type: "boss", enemy: "bossWish", text: "ネガイ「だれか……ぼくのねがいを……聞いて……」", after: "ネガイ「ありがとう。聞いてくれて。\nぼくのねがいは、『みんなと遊びたい』だけだったんだ。」\n\nひかりの広場に、あたたかな風がふいた。\nソラたちの冒険は、ほんとうにほんとうの、おしまい。\n\nすべてのぬしをしずめた！　あそんでくれてありがとう！\n（「ちょうせんのとう」や「ずかん」で、まだまだ遊べるよ）" }
  ].map(function (thing) {
    // 上下反転にあわせて、y 座標もひっくり返す
    return Object.assign({}, thing, { y: desertMap.tiles.length - 1 - thing.y });
  })
};

// 3つのステージを、マップの一覧のうしろにくわえる(7・8・9番目)
for (const map of [MAP_MOON_CITY, MAP_STARDUST, MAP_WISH]) {
  MAPS.push(map);
}
MAPS[8].dark = false;
MAPS[9].dark = true;
MAPS[10].dark = false;

// 場所ごとのかざり(effects.js の SCENERY に追加)
SCENERY.push(
  { deco: "sparkle", air: "star" },
  { deco: "crystal", air: "mote" },
  { deco: "flower",  air: "star" }
);

// ----- 天空のにわの出口を開ける -----
// いちばん右はしを道にして、月のぬしをしずめたら東へ進めるようにする
const skyRow = MAPS[7].tiles[6];
MAPS[7].tiles[6] = skyRow.slice(0, skyRow.length - 1) + ".";

// 月のぬしをしずめたあとの会話を、続きがあることが分かる文にする
const moonBoss = MAPS[7].things.find(function (thing) { return thing.type === "boss"; });
moonBoss.after = moonBoss.after.replace(
  "ゲームクリア！ あそんでくれてありがとう！",
  "ゲームクリア！　おめでとう！\n\n……ふと見ると、月のむこうに光る道がのびている。\n★ 東の道から、つきのみやこへ行けるようになった！\n（ここからは、クリア後のおまけの冒険だよ）\n\n★ メニューの「おうちに帰る」が使えるようになった！"
);

// ===== ちょうせんのとう =====
// 登るほど敵が強くなる。5階ごとにぬしがいて、ごほうびをもらえる。

// とうに出てくる、ふつうの敵と、ぬし(5階ごとに順番に出る)
const TOWER_ENEMIES = ["cloud", "star", "crab", "jelly", "moonrabbit", "comet", "moth", "knight", "stardust", "wishmush", "dreamghost", "lightarmor"];
const TOWER_BOSSES = ["bossSea", "bossMoon", "bossGuard", "bossStarDragon", "bossWish"];
// 5階ごとのごほうび
const TOWER_REWARDS = [
  { item: "book", count: 1 }, { item: "power", count: 2 }, { item: "guard", count: 2 },
  { item: "life", count: 2 },  { item: "magic", count: 2 }
];

// その階の敵の強さの倍率(1階で 0.8 倍、1階ごとに 0.1 ずつ増える)
function towerScale(floor) {
  return 0.8 + (floor - 1) * 0.1;
}

// その階に出てくる敵の種類の一覧を決める
function towerEnemyIds(floor) {
  if (floor % 5 === 0) return [TOWER_BOSSES[(floor / 5 - 1) % TOWER_BOSSES.length]];
  const count = 1 + Math.floor(Math.random() * Math.min(3, game.party.length));
  const ids = [];
  for (let i = 0; i < count; i++) {
    ids.push(TOWER_ENEMIES[Math.floor(Math.random() * TOWER_ENEMIES.length)]);
  }
  return ids;
}

// 敵のデータを、倍率に合わせて強くした「コピー」を作る(元のデータは変えない)
function scaleEnemy(data, scale) {
  return Object.assign({}, data, {
    hp: Math.round(data.hp * scale),
    atk: Math.round(data.atk * (0.85 + 0.15 * scale)),
    def: Math.round(data.def * (0.9 + 0.1 * scale)),
    exp: Math.round(data.exp * scale),
    gold: Math.round(data.gold * scale)
  });
}
