// ===== 増えた殺陣の型(性能・姿勢・切った時の演出) =====
// 出し方は duel.js の nextForm(続けて切る) と openerFor(最初の一太刀) で決まる

// ----- 性能:windup=構えの秒、recover=切ったあとの秒、reach=とどく長さ、power=構えをくずす力 -----
Object.assign(FORMS, {
  // 続けて切る途中で、前か後ろを押すと出る型
  kiriage:    { name: "切り上げ",   windup: 0.2,  recover: 0.4,  reach: 96,  power: 1 },
  suisha:     { name: "水車斬り",   windup: 0.22, recover: 0.45, reach: 100, power: 1 },
  kabutowari: { name: "兜割り",     windup: 0.34, recover: 0.6,  reach: 92,  power: 3 },
  tsukikage:  { name: "月影",       windup: 0.24, recover: 0.45, reach: 108, power: 1 },
  // 好機に出せる型
  ryubi:      { name: "龍尾返し",   windup: 0.16, recover: 0.45, reach: 112, power: 2 },  // はじいたあと
  gonosen:    { name: "後の先",     windup: 0.12, recover: 0.45, reach: 112, power: 1 },  // 見切ったあと
  kuzushi:    { name: "崩し打ち",   windup: 0.18, recover: 0.5,  reach: 104, power: 2 },  // 押し勝ったあと
  // ふせぎながら、前か後ろ+きる
  kagenuki:   { name: "影抜き",     windup: 0.2,  recover: 0.45, reach: 106, power: 1 },
  makiuchi:   { name: "巻き打ち",   windup: 0.24, recover: 0.4,  reach: 96,  power: 2 }
});
for (const key of ["ryubi", "gonosen", "kuzushi", "kagenuki", "makiuchi"]) CHAINS[key] = ["gyaku", "karatake"];

// ----- 姿勢 -----
Object.assign(POSES, {
  kiriage:    { ready: pose(6, -34, 120, 14, 22, 26, -20),    after: pose(26, -102, -80, -4, 2, 22, -18) },
  suisha:     { ready: pose(-10, -96, -160, -6, 8, 8, -22),   after: pose(22, -40, 100, 10, 16, 20, -30) },
  kabutowari: { ready: pose(-8, -114, -150, -12, 0, 4, -16),  after: pose(34, -30, 62, 24, 30, 36, -28) },
  tsukikage:  { ready: pose(20, -96, -20, -8, 6, 14, -20),    after: pose(10, -48, 40, -6, 12, 18, -34) },
  ryubi:      { ready: pose(-6, -36, 170, 8, 22, 18, -26),    after: pose(36, -90, -40, 14, 10, 40, -28) },
  gonosen:    { ready: pose(4, -78, -60, -10, 14, 8, -28),    after: pose(46, -54, 14, 18, 16, 46, -30) },
  kuzushi:    { ready: pose(8, -70, -110, 12, 16, 24, -24),   after: pose(40, -52, 30, 22, 22, 42, -28) },
  kagenuki:   { ready: pose(-14, -34, 160, 20, 32, 28, -30),  after: pose(48, -62, -12, 24, 24, 50, -36) },
  makiuchi:   { ready: pose(12, -102, 190, -2, 6, 14, -20),   after: pose(34, -48, 24, 12, 14, 30, -24) }
});

// ----- 色と音 -----
Object.assign(CUTS, {
  kiriage:    { color: "#a0ffb0", sound: function () { swish(0.3, 500, 3800, 0.3); } },
  suisha:     { color: "#70c8ff", sound: function () { swish(0.6, 800, 2400, 0.3); } },
  kabutowari: { color: "#ffa020", sound: function () { tone(55, 1, "sine", 0.5, 25); swish(0.45, 1600, 80, 0.45); } },
  tsukikage:  { color: "#fff4b0", sound: function () { tone(660, 0.9, "sine", 0.12, 990); swish(0.3, 2000, 700, 0.2); } },
  ryubi:      { color: "#60ffd0", sound: function () { swish(0.5, 300, 5000, 0.35); tone(220, 0.6, "sawtooth", 0.1, 880); } },
  gonosen:    { color: "#ffffff", sound: function () { tone(2600, 0.5, "sine", 0.14, 2400); tone(90, 0.5, "sine", 0.3, 40, 0.1); } },
  kuzushi:    { color: "#ff7070", sound: function () { tone(120, 0.4, "square", 0.14, 50); swish(0.3, 2000, 300, 0.35); } },
  kagenuki:   { color: "#c080ff", sound: function () { swish(0.4, 4000, 400, 0.3); tone(330, 0.5, "triangle", 0.1, 110, 0.05); } },
  makiuchi:   { color: "#ffd0a0", sound: function () { swish(0.45, 700, 2600, 0.3); tone(440, 0.3, "triangle", 0.1, 220, 0.15); } }
});

// ----- 切った時の演出 -----
// 円の一部をえがく太刀(start から end までの角度)
function arcBlade(color, width, x, y, radius, start, end, d) {
  const points = [];
  for (let i = 0; i <= 16; i++) {
    const angle = start + (end - start) * i / 16;
    points.push(x + d * Math.cos(angle) * radius, y + Math.sin(angle) * radius);
  }
  blade(color, width, points);
}

Object.assign(CUT_ART, {
  kiriage: function (c, x, d, age, grow, thin) {
    // 足元から天へ、まっすぐ切り上げる
    blade(c, 11 * thin, [x - d * 30, GROUND, x - d * 30 + d * 60 * grow, GROUND - 260 * grow]);
    scatter("#c8ffc0", x, CUT_Y + 40, age, 22, -140);
  },
  suisha: function (c, x, d, age, grow, thin) {
    // 水車のように回る太刀と、水しぶき
    arcBlade(c, 9 * thin, x, CUT_Y, 70, age * 14, age * 14 + 5 * grow, d);
    arcBlade("#ffffff", 4 * thin, x, CUT_Y, 48, age * 14 + 2, age * 14 + 2 + 4 * grow, d);
    scatter("#a0e0ff", x, CUT_Y, age, 30, 200);
  },
  kabutowari: function (c, x, d, age, grow, thin) {
    // 天から落ちる重い一撃と、地面をゆらす波
    box("rgba(255,150,30," + (0.4 * thin).toFixed(2) + ")", -80, -80, 640, 480);
    blade(c, 18 * thin, [x, -10, x, -10 + (GROUND + 10) * grow]);
    for (let i = 0; i < 3; i++) ring(c, x, GROUND, age - i * 0.12);
    scatter("#c89050", x, GROUND, age, 30, 300);
  },
  tsukikage: function (c, x, d, age, grow, thin) {
    // 夜になり、まるい月の形を切る
    box("rgba(10,16,50," + (0.55 * thin).toFixed(2) + ")", -80, -80, 640, 480);
    arcBlade(c, 12 * thin, x, CUT_Y, 80, -2.4, -2.4 + 6.2 * Math.min(1, age / 0.25), d);
    scatter("#fff4b0", x, CUT_Y, age, 18, 20);
  },
  ryubi: function (c, x, d, age, grow, thin) {
    // 下から龍のしっぽのように、うねって昇る
    const points = [];
    for (let i = 0; i <= 18 * Math.min(1, age / 0.18); i++) {
      points.push(x + d * (-110 + i * 11) + Math.sin(i * 0.8) * 12, GROUND - i * 9 + Math.sin(i * 0.9) * 22);
    }
    if (points.length > 2) blade(c, 12 * thin, points);
    scatter("#90ffe0", x, CUT_Y, age, 28, -60);
  },
  gonosen: function (c, x, d, age, grow, thin) {
    // 一瞬白くなり、細い一本の線
    box("rgba(255,255,255," + Math.max(0, 0.8 - age * 3).toFixed(2) + ")", -80, -80, 640, 480);
    blade(c, 5 * thin, [x - d * 240, CUT_Y - 20, x - d * 240 + d * 480 * grow, CUT_Y + 20]);
    ring(c, x, CUT_Y, age - 0.1);
    ring(c, x, CUT_Y, age - 0.24);
  },
  kuzushi: function (c, x, d, age, grow, thin) {
    // 短い太刀が三方向から打ちこまれる
    blade(c, 10 * thin, [x - 60, CUT_Y - 60, x - 60 + 120 * grow, CUT_Y - 60 + 120 * grow]);
    blade(c, 10 * thin, [x + 60, CUT_Y - 60, x + 60 - 120 * grow, CUT_Y - 60 + 120 * grow]);
    blade("#ffffff", 7 * thin, [x - d * 90, CUT_Y, x - d * 90 + d * 180 * grow, CUT_Y]);
    scatter("#ff9080", x, CUT_Y, age, 26, 120);
  },
  kagenuki: function (c, x, d, age, grow, thin) {
    // 影が走りぬけたあとに、むらさきの線
    for (let i = 0; i < 4; i++) {
      const px = x - d * 150 + d * Math.min(1, age / 0.2) * (60 + i * 55);
      ctx.fillStyle = "rgba(30,10,50," + (0.45 * thin).toFixed(2) + ")";
      ctx.beginPath();
      ctx.ellipse(px, CUT_Y + 10, 16, 46, d * 0.3, 0, Math.PI * 2);
      ctx.fill();
    }
    blade(c, 8 * thin, [x - d * 160, CUT_Y + 26, x - d * 160 + d * 320 * grow, CUT_Y - 6]);
  },
  makiuchi: function (c, x, d, age, grow, thin) {
    // 大きく巻いて打ちこむ、うずまきの太刀
    const points = [];
    for (let i = 0; i <= 30 * Math.min(1, age / 0.2); i++) {
      const angle = -3 + i * 0.3;
      const radius = 90 - i * 2.4;
      points.push(x + d * Math.cos(angle) * radius, CUT_Y + Math.sin(angle) * radius);
    }
    if (points.length > 2) blade(c, 8 * thin, points);
    scatter("#ffe0c0", x, CUT_Y, age, 16, 80);
  }
});
