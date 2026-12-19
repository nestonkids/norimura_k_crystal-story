// ===== 別の世界の、特殊な釣り =====
// 宇宙・異世界・水の中・炎の中に池がある。世界ごとに、勝負のルールが違う。
//
// ルールの step は、勝負中に何度も呼ばれる。mod の中身を変えると、勝負の様子が変わる。
//   mod.reel=巻いているか  mod.damage=弱る速さの倍率  mod.tension=張る速さの倍率
//   mod.loose=ゆるむ速さの倍率  mod.state=下に出す文  mod.fail=負けたときの文

const SPECIAL_FISHING = [
  { // 宇宙
    title: "星つり",
    help: "流れ星が出たら、まくチャンス！　いつもより、ぐっと弱るよ。",
    pool: ["#181040", "#8878ff"], water: "rgba(30,0,90,0.6)",
    step: function (f, mod, now) {
      // ときどき流れ星。出ている間は、3倍弱る。無重力なので、糸はゆっくり張る
      if (!f.starAt) f.starAt = now + 2500;
      if (now > f.starAt + 1800) f.starAt = now + 2500 + Math.random() * 2500;
      mod.damage = 0.8;
      mod.tension = 0.85;
      mod.loose = 0.85;
      f.star = now >= f.starAt;
      if (f.star) {
        mod.damage = 2.5;
        mod.state = "★ 流れ星だ！　いま、まこう！";
      }
    },
    fish: [["ながれ星メダカ", "fish", "#ffe870"], ["月のうさぎウオ", "fish", "#f0f0ff"], ["土星リングエイ", "ray", "#e0a860"], ["銀河クジラ", "whale", "#6860e0"]]
  },
  { // 異世界
    title: "あべこべ釣り",
    help: "この世界は、あべこべ！　押すと糸がゆるみ、はなすと巻くよ。",
    pool: ["#ff80d0", "#80ffd0"], water: "rgba(200,60,180,0.4)",
    inverted: true,
    step: function (f, mod) {
      mod.reel = !mod.reel;
    },
    fish: [["さかさメダカ", "fish", "#ff70d0"], ["うらがえしフナ", "fish", "#50e8b0"], ["空とぶウナギ", "serpent", "#f0b030"], ["かがみの竜魚", "serpent", "#c0f0ff"]]
  },
  { // 水の中
    title: "深海釣り",
    help: "タコのスミで、糸のメーターが隠れることがある。手ごたえを思い出して！",
    pool: ["#02081c", "#2860a0"], water: "rgba(0,8,40,0.55)",
    step: function (f, mod, now) {
      // ときどきスミをはかれて、糸の張りぐあいが見えなくなる
      if (!f.inkAt) f.inkAt = now + 3000;
      if (now > f.inkAt + 1800) f.inkAt = now + 3000 + Math.random() * 3000;
      f.inked = now >= f.inkAt;
      if (f.inked) mod.state = "スミで、糸が見えない！";
    },
    fish: [["ちょうちんアンコウ", "fish", "#506080"], ["しんかいエビ", "shrimp", "#ff7860"], ["すきとおりクラゲ", "jelly", "#a0e0ff"], ["深海のぬし", "whale", "#304880"]]
  },
  { // 炎の中
    title: "マグマ釣り",
    help: "巻き続けると、糸が熱くなって燃えてしまう。こまめに、はなして冷まそう！",
    pool: ["#e83800", "#ffd040"], water: "rgba(230,70,0,0.6)",
    step: function (f, mod, now, dt) {
      f.heat = Math.max(0, Math.min(100, (f.heat || 0) + (mod.reel ? 38 : -55) * dt));
      mod.tension = 0.6;  // 糸は張りにくいかわりに、熱に気をつける
      mod.damage = 1.2;
      if (f.heat > 70) mod.state = "糸が熱い！　はなして冷まそう！";
      if (f.heat >= 100) mod.fail = "ジュッ！　糸が燃えてしまった……";
    },
    fish: [["ひのこメダカ", "fish", "#ff9020"], ["ようがんナマズ", "long", "#802818"], ["ほのおタツノ", "seahorse", "#ff5030"], ["不死鳥ウオ", "long", "#ffd020"]]
  }
];

// さかなの強さと値段(4種類の順に、めずらしくなる)
const SPECIAL_SIZES = [
  { weight: 45, gold: 60,   size: [8, 18],    limit: 1400 },
  { weight: 40, gold: 120,  size: [20, 45],   limit: 1200 },
  { weight: 13, gold: 350,  size: [50, 120],  limit: 1000 },
  { weight: 2,  gold: 1200, size: [150, 300], limit: 800 }
];

// ----- 世界に、池とさかなとルールを足す -----
WORLDS.forEach(function (world, i) {
  const map = MAPS[world.index];
  const rule = SPECIAL_FISHING[i];
  // 4つの世界は同じ地形を使っているので、写してから池を作る
  map.tiles = map.tiles.map(function (row, y) {
    return y === 7 || y === 8 ? row.slice(0, 5) + "~~~" + row.slice(8) : row;
  });
  map.fishRule = rule;
  FISH_BY_MAP[world.index] = rule.fish.map(function (data, n) {
    FISH_LOOKS[data[0]] = [data[1], data[2]];
    return Object.assign({ name: data[0] }, SPECIAL_SIZES[n]);
  });
});

// いまの勝負で使うルール(ふしぎな池では使わない)
function fishingRule() {
  return !superPond && MAPS[game.map].fishRule || null;
}

// ----- 池に近づいたとき(もぐることはできない) -----
const startFishingNormal = startFishing;
startFishing = function () {
  const rule = MAPS[game.map].fishRule;
  if (!rule) {
    startFishingNormal();
    return;
  }
  heldDirection = null;
  superPond = false;
  showWindow("ふしぎな池だ。ここでは「" + rule.title + "」ができる。\n" + rule.help, [
    { label: rule.title + "をする", action: castLine },
    { label: "やめる", action: closeWindow }
  ], closeWindow);
};

// ----- 池の絵 -----
const drawTileWithoutPool = drawTile;
drawTile = function (c, map, mx, my, px, py, time) {
  if (map.fishRule && map.tiles[my][mx] === "~") {
    const colors = map.fishRule.pool;
    box(c, colors[0], px, py, 32, 32);
    for (let i = 0; i < 2; i++) {
      const wave = Math.sin(time / 400 + mx * 2 + my + i * 3);
      oval(c, colors[1], px + 9 + i * 14 + wave * 3, py + 10 + i * 12, 4 + wave, 2);
    }
    return;
  }
  drawTileWithoutPool(c, map, mx, my, px, py, time);
};

// ----- 釣りの画面の色と、メーター -----
const drawFishingBackgroundNormal = drawFishingBackground;
drawFishingBackground = function (map, time) {
  drawFishingBackgroundNormal(map, time);
  const rule = fishingRule();
  if (!rule) return;
  box(ctx, rule.water, -8, WATER_Y, VIEW_W + 16, VIEW_H - WATER_Y + 8);
  // 流れ星
  if (fishing.star) {
    const x = 460 - (time / 3) % 420;
    const y = 20 + (460 - x) * 0.15;
    stroke(ctx, "rgba(255,240,150,0.7)", 4, [x, y, x + 60, y - 9]);
    oval(ctx, "#fff8c0", x, y, 7);
  }
};

const drawFishingGaugesNormal = drawFishingGauges;
drawFishingGauges = function (now) {
  drawFishingGaugesNormal(now);
  const rule = fishingRule();
  if (!rule) return;
  // スミ:糸の張りぐあいを隠す
  if (fishing.inked) {
    oval(ctx, "#100818", 310, 321, 130, 17);
    label(ctx, "？？？", 310, 326, 14, "#fff", "center");
  }
  // マグマ:糸の熱さのメーター
  if (fishing.heat !== undefined && rule === SPECIAL_FISHING[3]) {
    box(ctx, "rgba(20,10,30,0.8)", 60, 212, 360, 28);
    label(ctx, "糸のあつさ", 72, 231, 12);
    box(ctx, "#333", 176, 222, 232, 8);
    box(ctx, fishing.heat > 70 ? "#ff4020" : "#ffb020", 176, 222, 232 * fishing.heat / 100, 8);
  }
};
