// ===== 技の属性と、敵の弱点 =====
// 敵の弱点の属性で攻撃すると、ダメージが2倍になる。
// 下の表を書きかえると、属性や弱点を自由に変えられます。

const WEAK_RATE = 2;  // 弱点をついたときのダメージの倍率

// 属性の名前と色
const ELEMENTS = {
  fire:   { name: "ほのお", color: "#ff8a3a" },
  ice:    { name: "こおり", color: "#9ae4ff" },
  water:  { name: "みず",   color: "#5aa8ff" },
  wind:   { name: "かぜ",   color: "#8ce88c" },
  earth:  { name: "だいち", color: "#e0b060" },
  light:  { name: "ひかり", color: "#ffe870" },
  shadow: { name: "かげ",   color: "#c090f0" }
};

// どの技が、どの属性か(ここにない技と、ふつうの「こうげき」は属性なし)
const SKILL_ELEMENTS = {
  // ソラ
  "ひかりぎり": "light", "ひかりの輪": "light", "たいようぎり": "fire", "にじいろぎり": "light",
  "ひかりのつるぎ": "light", "あさやけの波": "fire",
  // ミナ
  "ほしのしずく": "water",
  // ガル
  "大岩くだき": "earth", "じならし": "earth", "山びこアタック": "wind", "大地わり": "earth", "だいちのいかり": "earth",
  // リン
  "れんぞくうち": "wind", "矢のあめ": "wind", "ながれぼしの矢": "light", "ひゃくれんの矢": "wind",
  // ポポ
  "ほのおの玉": "fire", "こおりの雨": "ice", "ほし降らし": "light", "メテオ": "fire",
  // ルナ
  "ルナ・ブレイク": "ice",
  // ジン
  "かげぬい": "shadow", "ふたつのかげ": "shadow", "しっぷうざん": "wind", "ほしくだき": "earth"
};

// 敵ごとの弱点
const ENEMY_WEAKNESS = {
  // 村・森・どうくつ
  slime: ["fire"], rabbit: ["wind"], mush: ["fire"], bee: ["fire", "wind"], bat: ["light"], rock: ["water"],
  bossForest: ["fire"], bossCave: ["water"],
  // 砂漠・雪山(雪の敵は、ほのおに弱い)
  scorpion: ["water", "ice"], cactus: ["ice"], penguin: ["fire"], snowman: ["fire"],
  bossDesert: ["water", "ice"], bossSnow: ["fire"],
  // 城・海辺・天空
  ghost: ["light"], armor: ["earth"], bossLast: ["light"],
  crab: ["earth"], jelly: ["wind"], bossSea: ["earth", "wind"],
  cloud: ["wind"], star: ["shadow"], bossMoon: ["light"],
  // クリア後
  moonrabbit: ["shadow"], comet: ["ice"], moth: ["fire"], knight: ["earth"],
  stardust: ["shadow"], wishmush: ["fire"], dreamghost: ["light"], lightarmor: ["shadow"],
  bossGuard: ["earth"], bossStarDragon: ["ice"], bossWish: ["light"]
};

// 上の表を、技と敵のデータにくっつける
for (const owner of Object.keys(SKILLS)) {
  for (const skill of SKILLS[owner]) skill.element = SKILL_ELEMENTS[skill.name] || null;
}
for (const id of Object.keys(ENEMY_WEAKNESS)) ENEMIES[id].weak = ENEMY_WEAKNESS[id];

// その属性が、敵の弱点かどうか
function isWeak(enemyData, element) {
  return !!element && !!enemyData.weak && enemyData.weak.includes(element);
}

// 「弱点：ほのお・かぜ」という文章
function weaknessText(enemyData) {
  if (!enemyData.weak) return "";
  return "弱点：" + enemyData.weak.map(function (element) { return ELEMENTS[element].name; }).join("・");
}

// 村人が、弱点のことを教えてくれる
const tipVillager = MAPS[0].things.find(function (thing) { return thing.text && thing.text.includes("力をためはじめたら"); });
tipVillager.text += "\n村人「それから、敵には弱点がある。\nたとえば雪の敵には、ほのおの技が2倍きくぞ！」";
