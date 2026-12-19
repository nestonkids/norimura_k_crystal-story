// ===== 隠しステージ「まぼろしの森」 =====
// 本編をクリアすると、はじまりの村の左上のすみに、光る入口があらわれる。
// 地図の一覧のいちばん後ろに置き、ふつうの出口からは行けないようにする(secret のしるし)。

Object.assign(ENEMIES, {
  phantomfox:  { name: "まぼろしギツネ", color: "#d8a8ff", shape: "rabbit", hp: 2600, atk: 258, def: 110, exp: 4200, gold: 480 },
  phantomtree: { name: "ねむりの大キノコ", color: "#60d0b0", shape: "mush",  hp: 3000, atk: 264, def: 118, exp: 4600, gold: 520 },
  bossPhantom: { name: "まぼろしの番人", color: "#b070ff", shape: "dragon", hp: 40000, atk: 215, def: 90,
                 exp: 80000, gold: 30000, boss: true, special: "まぼろしの大うず" }
});

const SECRET_MAP_INDEX = MAPS.length;

MAPS.push({
  name: "まぼろしの森",
  secret: true,
  colors: { ground: "#4a5890", wall: "#2a2458", grass: "#38406c" },
  sky: ["#0c0830", "#7058b0"],
  music: "forest",
  enemies: ["phantomfox", "phantomtree"],
  talk: ["隠しステージ　まぼろしの森", "地図にない森だ。\n木々が、ほのかに光っている……。\n(左の出口から、村へもどれるよ)"],
  tiles: flipTilesY(MAPS[1].tiles),  // ささやきの森を、上下さかさまにした地形
  things: MAPS[1].things
    .filter(function (thing) { return thing.type === "chest"; })
    .map(function (thing, i) {
      // 宝箱は、森と同じ場所(上下さかさま)に、よいものを入れる
      const prize = ["book", "elixir", "moonwater", "life"][i % 4];
      return { x: thing.x, y: MAPS[1].tiles.length - 1 - thing.y, type: "chest", item: prize, count: 5 };
    })
    .concat([{
      x: 18, y: 6, type: "boss", enemy: "bossPhantom",
      text: "まぼろしの番人「よくぞ見つけた。\nこの森のことは、だれも知らないはずだったのに。」",
      after: "まぼろしの番人「見事だ。\nおまえたちこそ、本当の光の勇者だ。」\n★ 隠しステージをクリアした！"
    }])
});

// 右下に、小さな池を作る(つりができる)
const phantomRow = MAPS[SECRET_MAP_INDEX].tiles[9];
MAPS[SECRET_MAP_INDEX].tiles[9] = phantomRow.slice(0, 14) + "~~~" + phantomRow.slice(17);

SCENERY.push({ deco: "crystal", air: "mote" });

// ----- 入口(はじまりの村の左上) -----
MAPS[0].things.push({ x: 1, y: 1, type: "secretdoor" });

// 村人が、入口のヒントを教えてくれる
MAPS[0].things.find(function (thing) { return thing.text && thing.text.includes("敵には弱点がある"); }).text +=
  "\n村人「そうそう、空に月をむかえた者には、\n村の左上のすみが、光って見えるそうじゃ。」";

function openSecretDoor() {
  heldDirection = null;
  showWindow("木のかげに、光るうずまきがある……。\n中から、とても強い気配がする。", [
    { label: "入ってみる", action: function () { closeWindow(); changeMap(SECRET_MAP_INDEX, 0); } },
    { label: "やめる", action: closeWindow }
  ], closeWindow);
}

// 入口の絵(光るうずまき)
function drawSecretDoor(px, py, time) {
  oval(ctx, "rgba(120,220,255," + (0.3 + 0.2 * Math.sin(time / 250)) + ")", px + 16, py + 18, 14, 14);
  for (let i = 0; i < 4; i++) {
    const angle = time / 300 + i * Math.PI / 2;
    oval(ctx, "#fff", px + 16 + Math.cos(angle) * 8, py + 18 + Math.sin(angle) * 8, 2);
  }
}

// ===== 隠しステージ「木かげの里」 =====
// はじめから行ける。はじまりの村の上の木の列に、1本だけ、するっと通りぬけられる木がある。
// 見た目はほかの木と同じで、ヒントは出さない。

const GROVE_DOOR_X = 9;  // ぬけ道の、左から何マス目か

Object.assign(ENEMIES, {
  bossGrove: { name: "古木の精", color: "#70b050", shape: "mush", hp: 900, atk: 34, def: 10,
               exp: 400, gold: 500, boss: true, special: "このはの大うず" }
});

const GROVE_MAP_INDEX = MAPS.length;

MAPS.push({
  name: "木かげの里",
  secret: true,
  start: { x: 9, y: 11 },
  colors: { ground: "#9ad870", wall: "#6a4a28", grass: "#70b850" },
  sky: ["#a0e0c0", "#f8ffe0"],
  music: "village",
  enemies: ["slime", "rabbit"],
  talk: ["隠しステージ　木かげの里", "木々の間をぬけると、小さな里があった。\n(下の木の間から、村へもどれるよ)"],
  tiles: [
    "TTTTTTTTTTTTTTTTTTTT",
    "T........TT........T",
    "T..TT..........TT..T",
    "T..T............T..T",
    "T.......~~~~.......T",
    "T......~~~~~~......T",
    "T.......~~~~.......T",
    "T..................T",
    "T..T............T..T",
    "T..TT..........TT..T",
    "T,,,,,........,,,,,T",
    "T,,,,,,......,,,,,,T",
    "TTTTTTTTTTTTTTTTTTTT"
  ],
  things: [
    { x: 2, y: 1, type: "chest", item: "life", count: 2 },
    { x: 17, y: 1, type: "chest", item: "magic", count: 2 },
    { x: 2, y: 7, type: "chest", item: "power", count: 2 },
    { x: 17, y: 7, type: "chest", item: "book", count: 1 },
    { x: 5, y: 3, type: "inn", price: 0 },
    { x: 13, y: 3, type: "npc", look: { body: "#60a060", hair: "#e8f0d0", style: "long" },
      text: "里の人「まあ、お客さんなんて何年ぶりかしら。\nゆっくりしていってね。宿はただですよ。\n奥の古木の精は、うでくらべが大好きなの。」" },
    { x: 9, y: 2, type: "boss", enemy: "bossGrove",
      text: "古木の精「ほう、木の間を見つけたか。\nひとつ、うでくらべをしよう。」",
      after: "古木の精「まいった、まいった。\nまた、いつでもおいで。」" }
  ]
});

SCENERY.push({ deco: "flower", air: "leaf" });

// ===== 隠しステージの中の隠しステージ =====
// 木かげの里の木の中に「星の花畑」、星の花畑の木の中に「虹の社」がある。どれもヒントはなし。

Object.assign(ENEMIES, {
  starbug:     { name: "星あつめバチ",   color: "#ffd860", shape: "bee",    hp: 160,  atk: 36,  def: 12, exp: 110,  gold: 70 },
  flowerling:  { name: "花ぼうし",       color: "#ff90c0", shape: "mush",   hp: 190,  atk: 34,  def: 16, exp: 120,  gold: 75 },
  rainbowdrop: { name: "にじのしずく",   color: "#80e0ff", shape: "slime",  hp: 480,  atk: 64,  def: 26, exp: 420,  gold: 160 },
  shrinefox:   { name: "社の白ギツネ",   color: "#f8f8ff", shape: "rabbit", hp: 520,  atk: 70,  def: 24, exp: 460,  gold: 180 },
  bossStar:    { name: "花畑の主",       color: "#ff70b0", shape: "bee",    hp: 2600, atk: 55,  def: 20, exp: 2000, gold: 2000, boss: true, special: "花ふぶき" },
  bossRainbow: { name: "虹の守り神",     color: "#90ffd0", shape: "dragon", hp: 9000, atk: 100, def: 40, exp: 9000, gold: 9000, boss: true, special: "七色の光" }
});

const STAR_MAP_INDEX = MAPS.length;
const RAINBOW_MAP_INDEX = STAR_MAP_INDEX + 1;

MAPS.push({
  name: "星の花畑",
  secret: true,
  start: { x: 3, y: 11 },
  colors: { ground: "#5868a8", wall: "#38306c", grass: "#4c5890" },
  sky: ["#101040", "#8878c0"],
  music: "snow",
  enemies: ["starbug", "flowerling"],
  talk: ["隠しステージの、そのまた奥　星の花畑", "里の木の向こうに、夜の花畑が広がっていた。"],
  tiles: [
    "TTTTTTTTTTTTTTTTTTTT",
    "T..,,,,.......T....T",
    "T..,,,,....TT......T",
    "T......T...TT..,,,,T",
    "T..TT..........,,,,T",
    "T..TT....~~....,,,,T",
    "T.......~~~~.......T",
    "T,,,,....~~....TT..T",
    "T,,,,..........TT..T",
    "T,,,,..TT...T......T",
    "T......TT....,,,,..T",
    "T............,,,,..T",
    "TTTTTTTTTTTTTTTTTTTT"
  ],
  things: [
    { x: 1, y: 1, type: "chest", item: "life", count: 3 },
    { x: 18, y: 11, type: "chest", item: "book", count: 2 },
    { x: 1, y: 6, type: "inn", price: 0 },
    { x: 9, y: 2, type: "boss", enemy: "bossStar",
      text: "花畑の主「里の木の奥まで来るなんて。\n花をふまないか、ためさせてもらうわ。」",
      after: "花畑の主「やさしい足どりね。\nゆっくり見ていって。」" }
  ]
});

MAPS.push({
  name: "虹の社",
  secret: true,
  start: { x: 15, y: 11 },
  colors: { ground: "#f0e0f8", wall: "#a05890", grass: "#d8c0f0" },
  sky: ["#ff90a0", "#a0e8ff"],
  music: "forest",
  enemies: ["rainbowdrop", "shrinefox"],
  talk: ["いちばん奥の隠しステージ　虹の社", "虹のかかる、しずかな社だ。\nここまで来た人は、ほとんどいない。"],
  tiles: [
    "TTTTTTTTTTTTTTTTTTTT",
    "T........T.........T",
    "T..~~~...T...~~~...T",
    "T..~~~.......~~~...T",
    "T..................T",
    "T....TT......TT....T",
    "T..................T",
    "T....TT......TT....T",
    "T..................T",
    "T,,,,,........,,,,,T",
    "T,,,,,..T..T..,,,,,T",
    "T,,,,,........,,,,,T",
    "TTTTTTTTTTTTTTTTTTTT"
  ],
  things: [
    { x: 1, y: 1, type: "chest", item: "power", count: 5 },
    { x: 18, y: 1, type: "chest", item: "guard", count: 5 },
    { x: 1, y: 8, type: "chest", item: "magic", count: 5 },
    { x: 18, y: 8, type: "chest", item: "book", count: 5 },
    { x: 9, y: 4, type: "boss", enemy: "bossRainbow",
      text: "虹の守り神「木の奥の、奥の、奥。\nよくぞたどり着いた。力を見せてみよ。」",
      after: "虹の守り神「見事。そなたは、かくれんぼの名人じゃ。」\n★ すべての隠し場所を見つけた！" }
  ]
});

SCENERY.push({ deco: "sparkle", air: "star" }, { deco: "flower", air: "petal" });

// 木の間のつながり。from の上の端と、to の下の端が、x の列でつながる
const TREE_LINKS = [
  { from: 0,               to: GROVE_MAP_INDEX,   x: GROVE_DOOR_X },
  { from: GROVE_MAP_INDEX, to: STAR_MAP_INDEX,    x: 3 },
  { from: STAR_MAP_INDEX,  to: RAINBOW_MAP_INDEX, x: 15 }
];

// 通りぬけられる木。見た目はふつうの木だけど、するっと歩いて入れる
const TREE_GAPS = [];
for (const link of TREE_LINKS) {
  TREE_GAPS.push({ map: link.from, x: link.x, y: 0 }, { map: link.to, x: link.x, y: 12 });
}

// 木の中を通りぬけて、地図の外に出たら、となりへ(script.js の move から呼ばれる)
function throughTrees(direction) {
  for (const link of TREE_LINKS) {
    if (game.x !== link.x) continue;
    if (game.map === link.from && game.y === 0 && direction === "up") {
      moveThrough(link.to, link.x, 12);
      return true;
    }
    if (game.map === link.to && game.y === 12 && direction === "down") {
      moveThrough(link.from, link.x, 0);
      return true;
    }
  }
  return false;
}

function moveThrough(mapIndex, x, y) {
  changeMap(mapIndex, x);
  game.y = y;
  saveGame();
}

// ===== 隠しステージだけで釣れるさかな =====
// それぞれの水べに、4種類ずつ。weight などの意味は fishing.js と同じ。
Object.assign(FISH_BY_MAP, {
  [SECRET_MAP_INDEX]: [  // まぼろしの森
    { name: "まぼろしメダカ",   weight: 45, gold: 800,  size: [4, 9],     limit: 1000 },
    { name: "むらさきウナギ",   weight: 40, gold: 1200, size: [50, 100],  limit: 850 },
    { name: "きりかくれエイ",   weight: 13, gold: 2500, size: [80, 160],  limit: 750 },
    { name: "まぼろしの竜魚",   weight: 2,  gold: 6000, size: [150, 300], limit: 600 }
  ],
  [GROVE_MAP_INDEX]: [   // 木かげの里
    { name: "このはウオ",       weight: 45, gold: 20,   size: [8, 18],    limit: 1400 },
    { name: "どんぐりフナ",     weight: 40, gold: 35,   size: [12, 28],   limit: 1200 },
    { name: "こもれびゴイ",     weight: 13, gold: 120,  size: [35, 65],   limit: 1000 },
    { name: "里のぬしナマズ",   weight: 2,  gold: 500,  size: [90, 140],  limit: 700 }
  ],
  [STAR_MAP_INDEX]: [    // 星の花畑
    { name: "はなびらウオ",     weight: 45, gold: 100,  size: [6, 14],    limit: 1200 },
    { name: "ほたるエビ",       weight: 40, gold: 160,  size: [5, 12],    limit: 1000 },
    { name: "星くずタツノ",     weight: 13, gold: 450,  size: [10, 25],   limit: 850 },
    { name: "月見クジラ",   weight: 2,  gold: 1500, size: [100, 180], limit: 650 }
  ],
  [RAINBOW_MAP_INDEX]: [ // 虹の社
    { name: "にじメダカ",       weight: 45, gold: 300,  size: [4, 10],    limit: 1100 },
    { name: "社のしろゴイ",     weight: 40, gold: 500,  size: [40, 80],   limit: 950 },
    { name: "虹のはごろもクラゲ", weight: 13, gold: 1200, size: [25, 60], limit: 800 },
    { name: "虹色の神さま魚",   weight: 2,  gold: 4000, size: [120, 250], limit: 600 }
  ]
});

// さかなの見た目(fishscene.js の形と色)
Object.assign(FISH_LOOKS, {
  "まぼろしメダカ": ["fish", "#d8a8ff"], "むらさきウナギ": ["serpent", "#7840b0"], "きりかくれエイ": ["ray", "#8890b8"], "まぼろしの竜魚": ["serpent", "#c060f0"],
  "このはウオ": ["fish", "#60b848"], "どんぐりフナ": ["fish", "#a87840"], "こもれびゴイ": ["long", "#c8d850"], "里のぬしナマズ": ["long", "#506838"],
  "はなびらウオ": ["fish", "#ff98c8"], "ほたるエビ": ["shrimp", "#d8f060"], "星くずタツノ": ["seahorse", "#90a8ff"], "月見クジラ": ["whale", "#e8d890"],
  "にじメダカ": ["fish", "#50e0d0"], "社のしろゴイ": ["long", "#f8f0f0"], "虹のはごろもクラゲ": ["jelly", "#ffa0e8"], "虹色の神さま魚": ["long", "#ffb828"]
});
