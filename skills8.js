// ===== 技を1人8こにする =====
// data.js と extra.js の技に足して、どの仲間も8こおぼえるようにする。
// level は、おぼえるレベル。element は属性(弱点をつくと2倍)

// ソラ
SKILLS.hero.push(
  { name: "ひかりのいやし", mp: 6,  level: 3,  type: "heal", power: 40 }
);
// ミナ
SKILLS.mina.push(
  { name: "こもりうた",     mp: 7,  level: 13, type: "stun" },
  { name: "ゆうやけの歌",   mp: 9,  level: 15, type: "buffAtk" }
);
// ガル
SKILLS.gal.push(
  { name: "気合いの雄たけび", mp: 7,  level: 3,  type: "buffAtk" },
  { name: "岩なげ",           mp: 9,  level: 16, type: "attack", power: 3.4, element: "earth" }
);
// リン
SKILLS.rin.push(
  { name: "ほのおの矢",     mp: 6,  level: 4,  type: "attack", power: 2.2, element: "fire" },
  { name: "やすらぎの草笛", mp: 8,  level: 7,  type: "heal",   power: 70 },
  { name: "こおりの矢",     mp: 9,  level: 9,  type: "attack", power: 2.8, element: "ice" }
);
// ポポ
SKILLS.popo.push(
  { name: "みずでっぽう", mp: 6,  level: 4,  type: "attack",  power: 2.3, element: "water" },
  { name: "かぜの刃",     mp: 8,  level: 8,  type: "multi",   power: 1.0, element: "wind" },
  { name: "まほうの盾",   mp: 9,  level: 11, type: "buffDef" }
);
// ルナ
SKILLS.luna.push(
  { name: "三日月の矢",   mp: 7,  level: 4,  type: "attack", power: 2.4, element: "light" },
  { name: "おやすみの月", mp: 8,  level: 11, type: "stun" },
  { name: "満月の光",     mp: 20, level: 23, type: "attack", power: 4.8, element: "light" }
);
// ジン
SKILLS.jin.push(
  { name: "けむり玉",   mp: 7,  level: 4,  type: "stun" },
  { name: "かわりみ",   mp: 8,  level: 7,  type: "buffDef" },
  { name: "よるの大波", mp: 22, level: 28, type: "attackAll", power: 3.2, element: "shadow" }
);
// ともだちになったモンスター(SKILLS.pet は script.js にあるので、あとで足す)
const PET_MORE_SKILLS = [
  { name: "げんきの鳴き声", mp: 6,  level: 3,  type: "buffAtk" },
  { name: "じゃれつき",     mp: 5,  level: 9,  type: "multi",     power: 1.0 },
  { name: "まるくなる",     mp: 6,  level: 12, type: "buffDef" },
  { name: "どろんこアタック", mp: 9, level: 15, type: "attack",   power: 3.0 },
  { name: "みんなで大あばれ", mp: 14, level: 19, type: "attackAll", power: 2.0 },
  { name: "とっておきの回復", mp: 18, level: 23, type: "healAll",  power: 220 }
];
