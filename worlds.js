// ===== 別の世界(宇宙・異世界・水の中・炎の中) =====
// メニューの「ぼうけん」→「別の世界へ」から行ける。左はしの出口から、村へもどれる。
// 敵の強さは、戦うたびに今の仲間に合わせるので、いつ行っても手ごたえがある。

// ----- 通れないもの(木のかわり)の絵 -----
function drawAsteroid(c, px, py) {
  oval(c, "#8a8098", px + 16, py + 16, 13, 12);
  oval(c, "#5c5470", px + 11, py + 13, 4);
  oval(c, "#5c5470", px + 20, py + 21, 3);
}
function drawCrystalRock(c, px, py, time) {
  drawCrystal(c, px + 16, py + 17, 13, "hsl(" + (time / 20 + px) % 360 + ",70%,70%)");
}
function drawCoral(c, px, py, time) {
  const sway = Math.sin(time / 500 + px) * 2;
  stroke(c, "#ff7a90", 5, [px + 16, py + 30, px + 16 + sway, py + 6]);
  stroke(c, "#ff7a90", 4, [px + 16, py + 22, px + 7 + sway, py + 10]);
  stroke(c, "#ff9ab0", 4, [px + 16, py + 18, px + 26 + sway, py + 8]);
}
function drawLava(c, px, py, time) {
  oval(c, "#d83818", px + 16, py + 17, 15, 13);
  oval(c, "#ffa020", px + 16, py + 17, 9, 7);
  oval(c, "#ffe060", px + 12 + Math.sin(time / 300 + px) * 5, py + 15, 3);
}

// ----- 4つの世界 -----
const WORLDS = [
  {
    label: "宇宙へ(ロケット)", ride: "rocket", name: "星の海の宇宙",
    colors: { ground: "#1c1c48", wall: "#383868", grass: "#2c2c68" }, sky: ["#000010", "#282870"],
    music: "dark", deco: "sparkle", air: "star", prop: drawAsteroid,
    talk: "ロケットが宇宙についた！\n体がふわふわする……。",
    enemies: [["うちゅうクラゲ", "#90f0c0", "ghost"], ["ほしくずロボ", "#b0c0d0", "armor"]],
    boss: ["銀河の王", "#8060e0", "dragon", "ビッグバン"],
    npc: "宇宙飛行士「ようこそ宇宙へ！\n奥にいる銀河の王は、たいくつしているんだ。」"
  },
  {
    label: "異世界へ(ふしぎな扉)", ride: "portal", name: "さかさまの異世界",
    colors: { ground: "#b890d8", wall: "#604888", grass: "#90d0c0" }, sky: ["#ff90d0", "#90ffd0"],
    music: "desert", deco: "crystal", air: "mote", prop: drawCrystalRock,
    talk: "扉をくぐると、空が下にあるような\nふしぎな世界だった。",
    enemies: [["まぜこぜスライム", "#ff80e0", "slime"], ["あべこべ岩", "#70e0d0", "rock"]],
    boss: ["異世界の番人", "#e0a030", "golem", "せかいがえし"],
    npc: "ふしぎな人「こんにちは、と、さようなら。\nこの世界では、同じ意味なのです。」"
  },
  {
    label: "水の中へ(せんすいかん)", ride: "sub", name: "深い海の底",
    colors: { ground: "#2878a0", wall: "#185068", grass: "#208878" }, sky: ["#0860a0", "#04203c"],
    music: "sea", deco: "shell", air: "bubble", prop: drawCoral, tint: "rgba(30,120,220,0.22)",
    talk: "せんすいかんで、海の底についた。\nふしぎなあわのおかげで、息ができる！",
    enemies: [["しんかいクラゲ", "#c0a0ff", "ghost"], ["かたいカニ", "#f07050", "crab"]],
    boss: ["海底の大ダコ", "#c04878", "octopus", "うずしお"],
    npc: "人魚「大ダコさんは、宝物をひとりじめしているの。\nお話ししてあげて。」"
  },
  {
    label: "炎の中へ(耐熱カプセル)", ride: "capsule", name: "燃える炎の世界",
    colors: { ground: "#803020", wall: "#401810", grass: "#b04820" }, sky: ["#400808", "#ff7020"],
    music: "desert", deco: "stone", air: "dust", prop: drawLava, tint: "rgba(255,90,0,0.14)", ember: true,
    talk: "まわりは一面の炎！\n耐熱のマントのおかげで、あつくない。",
    enemies: [["ひのたまくん", "#ff9030", "slime"], ["ようがんサソリ", "#e04020", "scorpion"]],
    boss: ["炎の竜", "#f04810", "dragon", "だいふんか"],
    npc: "火の妖精「炎の竜は、本当はさびしがり屋。\n遊び相手をさがしているよ。」"
  }
];

// 4つの世界で共通の地形(T は、世界ごとの「通れないもの」になる)
const WORLD_TILES = [
  "TTTTTTTTTTTTTTTTTTTT",
  "T.....T.....,,,,,,,T",
  "T..TT.......T,,,,,,T",
  "T..T....TT.....,,,,T",
  "T.......TT.........T",
  "T..................T",
  "...................T",
  "T..................T",
  "T,,,,....T....TT...T",
  "T,,,,,,..T....T....T",
  "T,,,,,,.....T......T",
  "T,,,,,,..........T.T",
  "TTTTTTTTTTTTTTTTTTTT"
];

// 地図の一覧のうしろに足す
WORLDS.forEach(function (world) {
  const ids = world.enemies.map(function (data, i) {
    const id = world.ride + i;
    ENEMIES[id] = { name: data[0], color: data[1], shape: data[2], hp: 30, atk: 10, def: 2, exp: 10, gold: 10 };
    return id;
  });
  const bossId = world.ride + "Boss";
  ENEMIES[bossId] = { name: world.boss[0], color: world.boss[1], shape: world.boss[2], special: world.boss[3],
                      hp: 300, atk: 15, def: 4, exp: 100, gold: 200, boss: true };
  world.index = MAPS.length;
  MAPS.push({
    name: world.name, secret: true, world: world, prop: world.prop,
    colors: world.colors, sky: world.sky, music: world.music, enemies: ids,
    talk: [world.name, world.talk + "\n(左はしの出口から、村へもどれるよ)"],
    tiles: WORLD_TILES,
    things: [
      { x: 3, y: 4, type: "npc", look: { body: "#d0d8f0", hair: "#506090", style: "short" }, text: world.npc },
      { x: 2, y: 1, type: "inn", price: 0 },
      { x: 18, y: 1, type: "chest", item: "life", count: 2 },
      { x: 18, y: 10, type: "chest", item: "power", count: 2 },
      { x: 17, y: 6, type: "boss", enemy: bossId,
        text: world.boss[0] + "「よく来たな。\nわたしと勝負してみるか？」",
        after: world.boss[0] + "「まいった！　また遊びに来てくれ。」\n★ " + world.name + "をクリアした！" }
    ]
  });
  SCENERY.push({ deco: world.deco, air: world.air });
});

// ----- 敵の強さを、今の仲間に合わせる -----
function setWorldPower(map) {
  const average = function (get) {
    return game.party.reduce(function (sum, m) { return sum + get(m); }, 0) / game.party.length;
  };
  const atk = average(attackPower);
  const def = average(defensePower);
  const hp = average(maxHp);
  const level = average(function (m) { return m.level; });
  for (const id of map.enemies.concat(map.world.ride + "Boss")) {
    const enemy = ENEMIES[id];
    const boss = !!enemy.boss;
    enemy.hp = Math.round(boss ? atk * game.party.length * 14 : atk * 2.2);
    enemy.atk = Math.round(def * 0.5 + hp * (boss ? 0.19 : 0.14));
    enemy.def = Math.round(atk * 0.22);
    enemy.exp = Math.round((level * level * 1.5 + 20) * (boss ? 8 : 1));
    enemy.gold = Math.round((level * 8 + 20) * (boss ? 20 : 1));
  }
}

// 戦いが始まる前に、強さを決める
const startBattleWithoutWorlds = startBattle;
startBattle = function (ids, bossThing, tower) {
  const map = MAPS[game.map];
  if (map.world && !tower) setWorldPower(map);
  return startBattleWithoutWorlds(ids, bossThing, tower);
};

// ----- 行き先を選ぶ -----
function openWorlds() {
  const options = WORLDS.filter(function (world) { return world.index !== game.map; }).map(function (world) {
    return { label: world.label, action: function () { startRide(world.ride, world.index); } };
  });
  options.push({ label: "やめる", action: closeWindow });
  showWindow("どの世界へ行く？\n(敵の強さは、仲間の強さに合わせて変わるよ)", options, closeWindow);
}

// ----- 通れないもの・空気の色を、世界ごとに変える -----
const drawTileWithoutWorlds = drawTile;
drawTile = function (c, map, mx, my, px, py, time) {
  if (map.prop && map.tiles[my][mx] === "T") {
    box(c, map.colors.ground, px, py, 32, 32);
    map.prop(c, px, py, time);
    return;
  }
  drawTileWithoutWorlds(c, map, mx, my, px, py, time);
};

const drawAirWithoutWorlds = drawAir;
drawAir = function (c, mapIndex, time) {
  drawAirWithoutWorlds(c, mapIndex, time);
  const world = MAPS[mapIndex].world;
  if (!world) return;
  if (world.tint) box(c, world.tint, 0, 0, VIEW_W, VIEW_H);
  if (world.ember) {
    // 下から舞い上がる火の粉
    for (let i = 0; i < 30; i++) {
      const y = VIEW_H - (time / (12 + i % 7 * 3) + i * 61) % VIEW_H;
      oval(c, i % 2 ? "#ffd040" : "#ff6020", (i * 97) % VIEW_W + Math.sin(time / 500 + i) * 10, y, 1.5 + i % 3);
    }
  }
};

// ----- 移動中の絵 -----
const drawRideWithoutWorlds = drawRide;
drawRide = function (time) {
  if (ride.kind === "train" || ride.kind === "plane") {
    drawRideWithoutWorlds(time);
    return;
  }
  const rate = (performance.now() - ride.start) / RIDE_TIME;  // 0(出発) → 1(到着)
  const back = { rocket: "#05051c", portal: "#30104c", sub: "#08487c", capsule: "#501008" }[ride.kind];
  box(ctx, back, 0, 0, VIEW_W, VIEW_H);

  if (ride.kind === "portal") {
    // ぐるぐる回る光の輪
    for (let i = 8; i > 0; i--) {
      oval(ctx, "hsl(" + (i * 40 + time / 6) % 360 + ",80%,60%)", 240 + Math.sin(time / 200 + i) * i * 3, 176, i * 18 * (0.6 + rate));
    }
    drawPerson(ctx, MEMBERS.hero.look, 224, 160, "down", 0, "happy");
    return;
  }
  for (let i = 0; i < 40; i++) {
    const y = (i * 83 + time / (ride.kind === "rocket" ? 3 : -8)) % VIEW_H;
    oval(ctx, "rgba(255,255,255,0.7)", (i * 137) % VIEW_W, (y + VIEW_H) % VIEW_H, ride.kind === "sub" ? 2 + i % 4 : 1.5);
  }
  // 乗り物(ロケットは上へ、せんすいかんとカプセルは下へ)
  const y = ride.kind === "rocket" ? 380 - rate * 420 : -40 + rate * 420;
  if (ride.kind === "rocket") {
    shape(ctx, "#ff9030", [222, y + 46, 258, y + 46, 240, y + 90 + Math.sin(time / 40) * 8]);
    shape(ctx, "#d83838", [216, y + 14, 192, y + 52, 216, y + 46]);
    shape(ctx, "#d83838", [264, y + 14, 288, y + 52, 264, y + 46]);
    shape(ctx, "#d83838", [216, y - 30, 240, y - 66, 264, y - 30]);
  }
  oval(ctx, ride.kind === "sub" ? "#f0c020" : "#e8e8f4", 240, y + 8, 28, 42);
  oval(ctx, "#80c8f0", 240, y, 19);
  drawPerson(ctx, MEMBERS.hero.look, 224, Math.round(y) - 14, "down", 0, "happy");
};
