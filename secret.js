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

// 通りぬけられる木。見た目はふつうの木だけど、するっと歩いて入れる
const TREE_GAPS = [
  { map: 0, x: GROVE_DOOR_X, y: 0 },                 // 村のいちばん上
  { map: GROVE_MAP_INDEX, x: GROVE_DOOR_X, y: 12 }   // 里のいちばん下
];

// 木の中を通りぬけて、地図の外に出たら、となりへ(script.js の move から呼ばれる)
function throughTrees(direction) {
  if (game.x !== GROVE_DOOR_X) return false;
  if (game.map === 0 && game.y === 0 && direction === "up") {
    moveThrough(GROVE_MAP_INDEX, 12);
    return true;
  }
  if (game.map === GROVE_MAP_INDEX && game.y === 12 && direction === "down") {
    moveThrough(0, 0);
    return true;
  }
  return false;
}

function moveThrough(mapIndex, y) {
  changeMap(mapIndex, GROVE_DOOR_X);
  game.y = y;
  saveGame();
}
