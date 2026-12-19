// ===== 一本が決まったときの演出(型ごとに違う) =====
// cut = { form: 型, x: 当たった侍の位置, d: 切った向き(1=右へ / -1=左へ), age: たった秒 }

const CUT_TIME = 1.2;   // 演出が出ている秒
const CUT_Y = 196;      // 切る高さ

// 色と、合いの手の音
const CUTS = {
  kesa:      { color: "#ffffff", sound: function () { swish(0.3, 3400, 500, 0.3); } },
  gyaku:     { color: "#80d8ff", sound: function () { swish(0.35, 600, 4200, 0.3); } },
  karatake:  { color: "#ffd040", sound: function () { tone(70, 0.8, "sine", 0.45, 28); swish(0.4, 1200, 90, 0.4); } },
  tsuki:     { color: "#c8f0ff", sound: function () { tone(1500, 0.25, "triangle", 0.18, 3000); } },
  nidan:     { color: "#90f0d0", sound: function () { tone(1500, 0.15, "triangle", 0.18, 2600); tone(1900, 0.2, "triangle", 0.18, 3200, 0.14); } },
  sandan:    { color: "#ffb0ff", sound: function () { for (let i = 0; i < 3; i++) tone(1400 + i * 500, 0.18, "triangle", 0.18, 2600 + i * 600, i * 0.12); } },
  dou:       { color: "#a8f070", sound: function () { swish(0.25, 1800, 900, 0.3); tone(523, 0.3, "triangle", 0.12, 392, 0.08); } },
  ichimonji: { color: "#ff8060", sound: function () { swish(0.5, 5000, 300, 0.4); tone(110, 0.5, "sawtooth", 0.1, 55); } },
  tsubame:   { color: "#b0a0ff", sound: function () { tone(2200, 0.18, "sine", 0.14, 3600); tone(3600, 0.25, "sine", 0.14, 1800, 0.18); swish(0.3, 2500, 800, 0.2); } },
  kasumi:    { color: "#dce8ff", sound: function () { swish(0.9, 300, 1400, 0.3); tone(880, 1, "sine", 0.08, 660, 0.1); } },
  ougi:      { color: "#ffe27a", sound: function () { tone(60, 1.2, "sine", 0.45, 30); swish(0.7, 500, 6000, 0.35); tone(1760, 1.2, "triangle", 0.12, 1760, 0.15); } },
  nuki:      { color: "#70f0f0", sound: function () { swish(0.45, 900, 3000, 0.3); } },
  issen:     { color: "#fff0b0", sound: function () { tone(3100, 1.4, "sine", 0.1, 3060); tone(80, 0.9, "sine", 0.35, 35, 0.12); } }
};

// ----- 部品 -----
// ふちの付いた太い線(明るい背景でも、暗い背景でも見える)
function blade(color, width, points) {
  if (width < 0.5) return;
  line("#180810", width + 3, points);
  line(color, width, points);
}

// 広がる輪
function ring(color, x, y, age) {
  if (age < 0 || age > 0.6) return;
  ctx.strokeStyle = "#180810";
  ctx.lineWidth = 9 * (1 - age / 0.6) + 2;
  ctx.beginPath();
  ctx.arc(x, y, 8 + age * 130, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = color;
  ctx.lineWidth = 9 * (1 - age / 0.6);
  ctx.stroke();
}

// まわりへ飛び散る小さなもの(花びら・葉・星)
function scatter(color, x, y, age, count, gravity) {
  for (let i = 0; i < count; i++) {
    const angle = i * 2.4;
    const speed = 50 + (i * 37) % 130;
    const px = x + Math.cos(angle) * speed * age;
    const py = y + Math.sin(angle) * speed * age + gravity * age * age;
    const turn = age * 14 + i;
    fill(color, [px + Math.cos(turn) * 5, py + Math.sin(turn) * 5, px - Math.sin(turn) * 2.5, py + Math.cos(turn) * 2.5, px - Math.cos(turn) * 5, py - Math.sin(turn) * 5, px + Math.sin(turn) * 2.5, py - Math.cos(turn) * 2.5]);
  }
}

// ----- 型ごとの演出 -----
// grow=線がのびる割合(0→1)、thin=だんだん細くなる割合(1→0)
const CUT_ART = {
  kesa: function (c, x, d, age, grow, thin) {
    blade(c, 9 * thin, [x - d * 80, CUT_Y - 90, x - d * 80 + d * 160 * grow, CUT_Y - 90 + 160 * grow]);
    scatter("#ffb8cc", x, CUT_Y, age, 22, 90);
  },
  gyaku: function (c, x, d, age, grow, thin) {
    blade(c, 9 * thin, [x - d * 80, CUT_Y + 70, x - d * 80 + d * 160 * grow, CUT_Y + 70 - 160 * grow]);
    // 下から舞い上がる風
    for (let i = 0; i < 5; i++) {
      const y = CUT_Y + 60 - age * 220 - i * 16;
      blade(c, 3 * thin, [x - 34 + i * 5, y, x, y - 14, x + 34 - i * 5, y]);
    }
  },
  karatake: function (c, x, d, age, grow, thin) {
    box("rgba(255,220,80," + (0.55 * thin).toFixed(2) + ")", x - 22 * thin, -40, 44 * thin, GROUND + 40);
    blade(c, 13 * thin, [x, 20, x, 20 + (GROUND - 20) * grow]);
    // 地面のひび
    for (const side of [-1, 1]) {
      blade("#ffd040", 4 * thin, [x, GROUND, x + side * 30 * grow, GROUND + 8, x + side * 52 * grow, GROUND + 3, x + side * 90 * grow, GROUND + 16]);
    }
    scatter("#d8b070", x, GROUND, age, 14, 260);
  },
  tsuki: function (c, x, d, age, grow, thin) {
    blade(c, 6 * thin, [x - d * 130, CUT_Y, x - d * 130 + d * 190 * grow, CUT_Y]);
    ring(c, x, CUT_Y, age);
  },
  nidan: function (c, x, d, age, grow, thin) {
    for (let i = 0; i < 2; i++) {
      const y = CUT_Y - 14 + i * 28;
      blade(c, 5 * thin, [x - d * 120, y, x - d * 120 + d * 175 * grow, y]);
      ring(c, x + d * i * 8, y, age - i * 0.14);
    }
  },
  sandan: function (c, x, d, age, grow, thin) {
    for (let i = 0; i < 3; i++) {
      const y = CUT_Y - 30 + i * 30;
      blade(c, 5 * thin, [x - d * 130, y, x - d * 130 + d * 200 * grow, y]);
      ring(c, x + d * i * 10, y, age - i * 0.12);
    }
    scatter("#ffe060", x, CUT_Y, age, 24, 40);
  },
  dou: function (c, x, d, age, grow, thin) {
    blade(c, 8 * thin, [x + d * 60, CUT_Y + 8, x + d * 60 - d * 130 * grow, CUT_Y + 8]);
    scatter("#78c048", x, CUT_Y, age, 26, 150);
  },
  ichimonji: function (c, x, d, age, grow, thin) {
    // 画面をまっ二つにする一本線と、上下の帯
    const reach = 640 * grow;
    const from = d > 0 ? -80 : 560;
    box("rgba(255,110,70," + (0.3 * thin).toFixed(2) + ")", -80, CUT_Y - 34 * thin, 640, 68 * thin);
    blade(c, 11 * thin, [from, CUT_Y, from + d * reach, CUT_Y]);
    blade("#ffffff", 3 * thin, [from, CUT_Y - 12, from + d * reach, CUT_Y - 12]);
    blade("#ffffff", 3 * thin, [from, CUT_Y + 12, from + d * reach, CUT_Y + 12]);
  },
  tsubame: function (c, x, d, age, grow, thin) {
    // 下へ切って、すぐ返して上へ(V の字)
    const second = Math.max(0, Math.min(1, (age - 0.14) / 0.12));
    blade(c, 8 * thin, [x - d * 70, CUT_Y - 80, x - d * 70 + d * 70 * grow, CUT_Y - 80 + 130 * grow]);
    if (second > 0) blade(c, 8 * thin, [x, CUT_Y + 50, x + d * 70 * second, CUT_Y + 50 - 130 * second]);
    // 飛んでいくツバメ
    for (let i = 0; i < 4; i++) {
      const px = x + d * (age * (150 + i * 40) + i * 8);
      const py = CUT_Y - 30 - age * (60 + i * 35) + i * 14;
      const flap = Math.sin(age * 30 + i) * 6;
      line("#180c28", 4, [px - 11, py - flap, px, py, px + 11, py - flap]);
      line("#180c28", 3, [px, py, px - d * 8, py + 6]);
    }
  },
  kasumi: function (c, x, d, age, grow, thin) {
    // 霧が画面に広がり、その中を三日月の太刀が抜ける
    for (let i = 0; i < 14; i++) {
      ctx.fillStyle = "rgba(225,235,255," + (0.26 * thin).toFixed(2) + ")";
      ctx.beginPath();
      ctx.ellipse(x + Math.sin(i * 2.7) * 190 + d * age * (30 + (i % 4) * 20), CUT_Y - 70 + (i * 41) % 150, 70 + age * 60, 14 + (i % 3) * 5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    const points = [];
    for (let i = 0; i <= 14 * grow; i++) {
      const angle = -2 + i * 0.25;
      points.push(x + d * Math.cos(angle) * 74, CUT_Y + Math.sin(angle) * 74);
    }
    if (points.length > 2) blade(c, 10 * thin, points);
  },
  ougi: function (c, x, d, age, grow, thin) {
    // 夜空のように暗くなり、金色の十文字と、光の羽が広がる
    box("rgba(10,0,30," + (0.6 * thin).toFixed(2) + ")", -80, -80, 640, 480);
    blade(c, 14 * thin, [x - d * 220, CUT_Y + 90, x - d * 220 + d * 440 * grow, CUT_Y + 90 - 180 * grow]);
    blade("#ffffff", 8 * thin, [x - d * 220, CUT_Y - 90, x - d * 220 + d * 440 * grow, CUT_Y - 90 + 180 * grow]);
    for (let i = 0; i < 3; i++) ring(c, x, CUT_Y, age - i * 0.16);
    scatter("#fff0a0", x, CUT_Y, age, 40, 30);
  },
  nuki: function (c, x, d, age, grow, thin) {
    blade(c, 8 * thin, [x - d * 90, CUT_Y + 14, x - d * 90 + d * 190 * grow, CUT_Y + 2]);
    // 走り抜ける風
    for (let i = 0; i < 9; i++) {
      const px = x - d * 150 + d * (age * 520 + (i * 47) % 90);
      const py = CUT_Y - 50 + i * 14;
      blade(c, 2.5 * thin, [px, py, px + d * 46, py]);
    }
  },
  issen: function (c, x, d, age, grow, thin) {
    // いったん真っ暗になり、一すじの光が走る
    box("rgba(0,0,0," + (age < 0.5 ? 0.85 : Math.max(0, 0.85 - (age - 0.5) * 2)).toFixed(2) + ")", -80, -80, 640, 480);
    if (age > 0.12) {
      const length = Math.min(1, (age - 0.12) / 0.06);
      line("rgba(255,240,170,0.5)", 14 * thin, [x - 260, CUT_Y + 30, x - 260 + 520 * length, CUT_Y + 30 - 80 * length]);
      line("#ffffff", 3, [x - 260, CUT_Y + 30, x - 260 + 520 * length, CUT_Y + 30 - 80 * length]);
    }
    if (age > 0.4) scatter(c, x, CUT_Y, age - 0.4, 30, 60);
  }
};

function drawCut() {
  if (!cut || cut.age > CUT_TIME) return;
  const grow = Math.min(1, cut.age / 0.09);
  const thin = Math.max(0, 1 - cut.age / CUT_TIME);
  CUT_ART[cut.form](CUTS[cut.form].color, cut.x, cut.d, cut.age, grow, thin);
}
