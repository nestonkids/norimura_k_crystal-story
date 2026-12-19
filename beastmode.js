// ===== 動物が主人公のモードの土台 =====
// 鹿の物語(deer.js)と、獣の物語(kemono.js)で共通の部分です。
// それぞれの物語のデータ(story)を受け取って、本編と入れかえます。

// ----- 敵の強さ(2つの物語で同じ。名前と見た目は、物語ごとに決める) -----
// ふつうの敵は、場所1〜6の順に2体ずつ
const BEAST_ENEMY_POWER = [
  { hp: 28,  atk: 11, def: 2,  exp: 9,   gold: 7 },   { hp: 34,  atk: 13, def: 3,  exp: 11,  gold: 9 },
  { hp: 50,  atk: 20, def: 4,  exp: 21,  gold: 14 },  { hp: 62,  atk: 19, def: 6,  exp: 22,  gold: 15 },
  { hp: 72,  atk: 29, def: 8,  exp: 38,  gold: 24 },  { hp: 95,  atk: 30, def: 15, exp: 46,  gold: 28 },
  { hp: 125, atk: 40, def: 14, exp: 74,  gold: 42 },  { hp: 115, atk: 40, def: 12, exp: 72,  gold: 42 },
  { hp: 170, atk: 51, def: 18, exp: 118, gold: 62 },  { hp: 188, atk: 52, def: 20, exp: 128, gold: 66 },
  { hp: 225, atk: 62, def: 23, exp: 195, gold: 88 },  { hp: 260, atk: 66, def: 30, exp: 220, gold: 100 },
  // ここから先は、長編だけ
  { hp: 340, atk: 74, def: 32, exp: 300, gold: 115 },  { hp: 380, atk: 78, def: 34, exp: 340, gold: 125 },
  { hp: 440, atk: 84, def: 36, exp: 420, gold: 140 },  { hp: 480, atk: 88, def: 38, exp: 470, gold: 150 },
  { hp: 560, atk: 96, def: 40, exp: 600, gold: 175 },  { hp: 600, atk: 100, def: 42, exp: 660, gold: 190 },
  { hp: 700, atk: 108, def: 44, exp: 820, gold: 220 }, { hp: 750, atk: 112, def: 46, exp: 900, gold: 235 },
  { hp: 850, atk: 120, def: 48, exp: 1100, gold: 270 },{ hp: 900, atk: 124, def: 50, exp: 1200, gold: 290 }
];
// ぬしは、場所2〜6に1体ずつ
const BEAST_BOSS_POWER = [
  { hp: 600,  atk: 28, def: 5,  exp: 90,   gold: 90 },
  { hp: 1600, atk: 50, def: 14, exp: 230,  gold: 160 },
  { hp: 3000, atk: 70, def: 18, exp: 500,  gold: 260 },
  { hp: 5000, atk: 88, def: 24, exp: 950,  gold: 420 },
  { hp: 8500, atk: 104, def: 30, exp: 2500, gold: 1500 },
  // ここから先は、長編だけ
  { hp: 11000, atk: 116, def: 34, exp: 3500, gold: 1800 },
  { hp: 13500, atk: 126, def: 38, exp: 4500, gold: 2200 },
  { hp: 16500, atk: 136, def: 42, exp: 6000, gold: 2600 },
  { hp: 20000, atk: 146, def: 46, exp: 8000, gold: 3000 },
  { hp: 26000, atk: 158, def: 52, exp: 12000, gold: 6000 }
];

// ----- 地図の上の、物の置き場所(場所ごと) -----
function beastThings(index, place, story) {
  const chest = function (x, y, item, count) { return { x: x, y: y, type: "chest", item: item, count: count }; };
  const things = [];
  // ぬしと勝負する場所
  if (place.boss) {
    const spot = index === 5 ? { x: 10, y: 2 } : { x: 18, y: 6 };
    things.push(Object.assign({ type: "boss", enemy: "beastBoss" + index }, spot, place.boss.scene));
  }
  // 仲間になる動物
  const joinSpots = [{ x: 10, y: 9 }, { x: 3, y: 7 }, { x: 3, y: 9 }];
  if (place.join) {
    things.push(Object.assign({ type: "join", member: place.join.member, text: place.join.text }, joinSpots[index]));
  }
  // 話しかけられる動物
  const npcSpots = [{ x: 5, y: 4 }, { x: 16, y: 3 }, { x: 12, y: 8 }, { x: 2, y: 5 }, { x: 3, y: 4 }, { x: 3, y: 4 }];
  if (place.npc) things.push(Object.assign({ type: "npc", look: story.villager, text: place.npc }, npcSpots[index]));

  // 宿・店・宝箱
  const goods = ["herb", "honey", "water", "power", "guard", "life", "magic", "book"];
  const inns = [{ x: 8, y: 2 }, null, { x: 9, y: 1 }, { x: 1, y: 1 }, { x: 1, y: 1 }, { x: 9, y: 1 }];
  const shops = [{ x: 14, y: 4 }, null, { x: 7, y: 1 }, { x: 5, y: 2 }, { x: 3, y: 1 }, { x: 12, y: 1 }];
  const chests = [
    [chest(18, 1, "power", 1), chest(2, 11, "herb", 4)],
    [chest(18, 11, "life", 1), chest(1, 1, "herb", 4), chest(18, 1, "water", 3)],
    [chest(18, 1, "guard", 2), chest(1, 1, "honey", 2), chest(18, 11, "water", 3)],
    [chest(18, 11, "magic", 2), chest(18, 1, "honey", 3), chest(1, 11, "water", 4)],
    [chest(18, 11, "book", 1), chest(18, 1, "honey", 4), chest(1, 11, "water", 4)],
    [chest(18, 11, "book", 2), chest(18, 1, "honey", 5), chest(1, 11, "water", 5)]
  ];
  if (inns[index]) things.push(Object.assign({ type: "inn", price: [5, 0, 15, 30, 50, 0][index] }, inns[index]));
  if (shops[index]) {
    const list = index === 0 ? ["herb", "water"] : index === 2 ? goods.slice(0, 5) : goods;
    things.push(Object.assign({ type: "shop", goods: list, gear: [1, 0, 2, 3, 4, 5][index] }, shops[index]));
  }
  return things.concat(chests[index]);
}

// 長編(7か所より多い)用:本編の地図で、人や宝箱があった場所に置く
function longThings(index, place, story) {
  const original = MAPS[index].things;
  const boss = original.find(function (thing) { return thing.type === "boss"; });
  const spots = original.filter(function (thing) {
    return thing.type !== "boss" && thing.type !== "superpond" && thing.type !== "secretdoor";
  }).map(function (thing) { return { x: thing.x, y: thing.y }; });
  const things = [];
  if (place.boss) things.push(Object.assign({ type: "boss", enemy: "beastBoss" + index, x: boss.x, y: boss.y }, place.boss.scene));
  // 大事な順に、空いている場所へ置く(足りない分は置かない)
  const wanted = [];
  if (place.join) wanted.push({ type: "join", member: place.join.member, text: place.join.text });
  if (place.npc) wanted.push({ type: "npc", look: story.villager, text: place.npc });
  wanted.push({ type: "inn", price: index * 10 });
  wanted.push({ type: "shop", goods: ["herb", "honey", "water", "power", "guard", "life", "magic", "book"].slice(0, index === 0 ? 3 : 8), gear: index + 1 });
  wanted.push({ type: "chest", item: index < 5 ? "life" : "book", count: 2 });
  wanted.push({ type: "chest", item: "honey", count: 3 });
  wanted.push({ type: "chest", item: "water", count: 4 });
  wanted.forEach(function (thing, i) {
    if (spots[i]) things.push(Object.assign(thing, spots[i]));
  });
  return things;
}

// ----- 物語を組み立てる -----
function setupBeastMode(story) {
  // script.js などが、ここを見て動き方を変える
  window.GAME_MODE = {
    saveKey: story.saveKey,   // セーブは本編と別にする
    canRename: false,
    pets: false,
    clearMap: story.places.length - 1,  // この場所のぬしを静めると、クリア
    titleMessage: story.titleMessage,
    opening: story.opening,
    status: function () {
      let goal = "ぬしの心を晴らそう";
      if (game.map === 0) goal = "準備ができたら東(右)へ";
      else if (isBossCleared(game.map)) goal = game.map === MAPS.length - 1 ? story.cleared : "東(右)の出口へ進もう";
      return (game.round ? "【" + (game.round + 1) + "周目】" : "") + MAPS[game.map].name + "　お金 " + game.gold + "G\n目的：" + goal;
    },
    menuExtra: function () {
      const bosses = MAPS.map(function (map, i) { return i; }).slice(1, story.places.length);
      return "<span>晴らした場所 <b>" + bosses.filter(isBossCleared).length + "/" + bosses.length + "</b></span>";
    },
    onStep: function () { return false; },
    drawTitle: function (c, time, appear) { drawBeastTitle(c, time, appear, story); }
  };

  // 本編のデータを空っぽにする
  for (const id of Object.keys(MEMBERS)) if (id !== "hero") delete MEMBERS[id];
  for (const id of Object.keys(SKILLS)) delete SKILLS[id];
  for (const id of Object.keys(ENEMIES)) delete ENEMIES[id];
  for (const id of Object.keys(QUESTS)) delete QUESTS[id];

  Object.assign(MEMBERS, story.members);
  Object.assign(SKILLS, story.skills);
  for (const id of Object.keys(story.items)) ITEMS[id].name = story.items[id];

  // 敵とぬし。数値は上の表を使う
  let enemyNumber = 0;
  const places = story.places.map(function (place, index) {
    const ids = place.enemies.map(function (data) {
      const id = "beast" + enemyNumber;
      ENEMIES[id] = Object.assign({}, data, BEAST_ENEMY_POWER[enemyNumber]);
      enemyNumber++;
      return id;
    });
    if (place.boss) {
      ENEMIES["beastBoss" + index] = Object.assign({ boss: true }, place.boss.data, BEAST_BOSS_POWER[index - 1]);
    }
    return {
      name: place.name, colors: place.colors, sky: place.sky, music: place.music,
      enemies: ids, talk: place.talk || [], things: (story.places.length > 6 ? longThings : beastThings)(index, place, story),
      tiles: MAPS[index].tiles, dark: false  // 地形は本編の地図を借りる
    };
  });
  MAPS.length = 0;
  MAPS.push(...places);

  // 地面のかざりと、空中をただようもの
  SCENERY.length = 0;
  SCENERY.push(...story.scenery);
}

// ----- タイトル画面 -----
function drawBeastTitle(c, time, appear, story) {
  const sky = c.createLinearGradient(0, 0, 0, 352);
  sky.addColorStop(0, story.titleSky[0]);
  sky.addColorStop(1, story.titleSky[1]);
  box(c, sky, 0, 0, 480, 352);
  drawRays(c, 240, 200, time, "255,240,180");
  oval(c, "#fff4c0", 240, 200, 66);
  shape(c, story.titleSky[2], [0, 352, 0, 268, 110, 232, 240, 290, 370, 236, 480, 272, 480, 352]);
  box(c, "#10100c", 0, 318, 480, 34);

  // 仲間たち(2倍の大きさで、まん中が主人公)
  Object.keys(story.members).forEach(function (id, i) {
    c.save();
    c.translate(208 + [0, -92, 92, -176][i], i === 0 ? 248 : 262);
    c.scale(2, 2);
    drawPerson(c, story.members[id].look, 0, 0, "down", 0, "happy");
    c.restore();
  });
  drawSparks(c, time, "255,230,160");
  drawLogo(c, story.title, 240, 66, 48, story.ruby, time, appear);
  label(c, story.subtitle, 240, 118, 16, "#fff", "center");
}
