// ===== タイトル画面 =====
// 本編は「光る夜空とクリスタル」、戦国武将モードは「燃える夕日と城」。
// タイトルが出るたびに、ロゴが大きく現れる。

let titleStart = 0;  // タイトルが出た時刻
let titleLast = 0;   // 前にえがいた時刻

const TITLE_FONT = "'Yu Mincho', 'Hiragino Mincho ProN', 'MS Mincho', serif";

// 金色の大きな文字。scale は大きさの倍率、ruby は上に書くふりがな
function drawLogo(c, text, x, y, size, ruby, time, scale) {
  c.save();
  c.translate(x, y);
  c.scale(scale, scale);
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.lineJoin = "round";
  c.font = "900 " + size + "px " + TITLE_FONT;

  // 光と、二重のふちどり
  c.shadowColor = window.GAME_MODE ? "#ff4020" : "#60c0ff";
  c.shadowBlur = 24;
  c.strokeStyle = "#120824";
  c.lineWidth = 9;
  c.strokeText(text, 0, 0);
  c.shadowBlur = 0;
  c.strokeStyle = window.GAME_MODE ? "#8a1810" : "#2848a8";
  c.lineWidth = 4;
  c.strokeText(text, 0, 0);

  const gold = c.createLinearGradient(0, -size / 2, 0, size / 2);
  gold.addColorStop(0, "#fffbe0");
  gold.addColorStop(0.45, "#ffd850");
  gold.addColorStop(0.55, "#c88818");
  gold.addColorStop(1, "#fff0a0");
  c.fillStyle = gold;
  c.fillText(text, 0, 0);

  // 光のすじが、文字の上を通りすぎる
  const width = c.measureText(text).width;
  const sweep = (time % 3500) / 900 * width - width;
  if (sweep < width) {
    const shine = c.createLinearGradient(sweep - 30, -20, sweep + 30, 20);
    shine.addColorStop(0, "rgba(255,255,255,0)");
    shine.addColorStop(0.5, "rgba(255,255,255,0.95)");
    shine.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = shine;
    c.fillText(text, 0, 0);
  }

  if (ruby) {
    c.font = "bold " + Math.round(size * 0.26) + "px " + TITLE_FONT;
    c.lineWidth = 3;
    c.strokeStyle = "#120824";
    c.strokeText(ruby, 0, -size * 0.66);
    c.fillStyle = "#ffe8a0";
    c.fillText(ruby, 0, -size * 0.66);
  }
  c.restore();
}

// 中心から広がる、回る光のすじ
function drawRays(c, x, y, time, color) {
  c.save();
  c.translate(x, y);
  c.rotate(time / 9000);
  const fade = c.createRadialGradient(0, 0, 10, 0, 0, 340);
  fade.addColorStop(0, "rgba(" + color + ",0.4)");
  fade.addColorStop(1, "rgba(" + color + ",0)");
  for (let i = 0; i < 12; i++) {
    c.rotate(Math.PI / 6);
    shape(c, fade, [0, 0, 340, -34, 340, 34]);
  }
  c.restore();
}

// 下から上へ、ゆっくりのぼる光のつぶ
function drawSparks(c, time, color) {
  for (let i = 0; i < 36; i++) {
    const y = 360 - ((time / (18 + noise(i, 2, 4) * 30) + noise(i, 7, 1) * 400) % 380);
    const x = noise(i, 3, 8) * 480 + Math.sin(time / 800 + i) * 12;
    oval(c, "rgba(" + color + "," + (0.35 + 0.55 * Math.abs(Math.sin(time / 300 + i))) + ")", x, y, 1 + noise(i, 9, 2) * 1.8);
  }
}

// 仲間の後ろ姿(逆光の影)
function drawHeroes(c, ids, y) {
  ids.forEach(function (id, i) {
    const x = 156 + i * 34;
    oval(c, "rgba(0,0,0,0.45)", x + 16, y + 31, 15, 5);
    drawPerson(c, MEMBERS[id].look, x, y - (i === 2 ? 8 : 0), "up", 0);
  });
}

function drawStoryTitle(c, time, appear) {
  const sky = c.createLinearGradient(0, 0, 0, 352);
  sky.addColorStop(0, "#04041a");
  sky.addColorStop(0.55, "#1c1c5c");
  sky.addColorStop(1, "#8a4890");
  box(c, sky, 0, 0, 480, 352);

  for (let i = 0; i < 90; i++) {
    const twinkle = 0.3 + 0.7 * Math.abs(Math.sin(time / 700 + i));
    box(c, "rgba(255,255,255," + twinkle + ")", noise(i, 1, 2) * 480, noise(1, i, 3) * 230, i % 9 ? 1.5 : 3, i % 9 ? 1.5 : 3);
  }
  // オーロラ
  ["80,255,200", "110,160,255", "210,120,255"].forEach(function (color, band) {
    c.beginPath();
    for (let x = 0; x <= 480; x += 24) {
      const y = 60 + band * 32 + Math.sin(x / 90 + time / 1600 + band * 2) * 26;
      if (x === 0) c.moveTo(x, y);
      else c.lineTo(x, y);
    }
    c.strokeStyle = "rgba(" + color + ",0.13)";
    c.lineWidth = 34;
    c.stroke();
  });
  // 流れ星
  const fall = (time % 4200) / 700;
  if (fall < 1) {
    const x = 470 - fall * 260;
    const y = 10 + fall * 110;
    stroke(c, "rgba(255,255,255," + (1 - fall) + ")", 2, [x, y, x + 50, y - 21]);
  }

  const float = Math.sin(time / 600) * 5;
  drawRays(c, 240, 200 + float, time, "160,220,255");
  const light = c.createRadialGradient(240, 200 + float, 5, 240, 200 + float, 110);
  light.addColorStop(0, "rgba(220,250,255,0.95)");
  light.addColorStop(1, "rgba(120,200,255,0)");
  box(c, light, 120, 80, 240, 240);
  drawCrystal(c, 240, 200 + float, 54, "#70d8ff");
  drawCrystal(c, 186, 222 - float, 18, "#c890ff");
  drawCrystal(c, 294, 222 - float, 18, "#90ffc8");

  // 山と、がけ
  shape(c, "#2c1c5c", [0, 352, 0, 262, 80, 200, 150, 268, 220, 248, 330, 280, 390, 196, 480, 260, 480, 352]);
  shape(c, "#160e38", [0, 352, 0, 296, 110, 262, 180, 300, 300, 302, 390, 260, 480, 296, 480, 352]);
  shape(c, "#090618", [0, 352, 100, 322, 150, 300, 330, 300, 380, 322, 480, 352]);
  drawHeroes(c, ["mina", "rin", "hero", "popo", "gal"], 274);
  drawSparks(c, time, "200,230,255");

  label(c, "― 失われた光を取りもどす冒険 ―", 240, 338, 13, "#d8e0ff", "center");
  drawLogo(c, "ひかりの", 240, 38, 24, "", time, appear);
  drawLogo(c, "クリスタル物語", 240, 88, 46, "", time, appear);
  // 「物語」のふりがな
  c.save();
  c.font = "900 46px " + TITLE_FONT;
  const right = 240 + c.measureText("クリスタル物語").width / 2 * appear;
  const kanji = c.measureText("物語").width * appear;
  c.restore();
  label(c, "ものがたり", right - kanji / 2, 57, 11, "#ffe8a0", "center");
}

function drawSengokuTitle(c, time, appear) {
  const sky = c.createLinearGradient(0, 0, 0, 352);
  sky.addColorStop(0, "#12040c");
  sky.addColorStop(0.5, "#6a1020");
  sky.addColorStop(1, "#ff8030");
  box(c, sky, 0, 0, 480, 352);

  drawRays(c, 240, 220, time, "255,190,80");
  oval(c, "#ffb840", 240, 220, 92);
  oval(c, "#ffe080", 240, 220, 72);

  // 城
  shape(c, "#160810", [130, 305, 162, 246, 318, 246, 350, 305]);
  for (let i = 0; i < 3; i++) {
    const w = 140 - i * 36;
    const y = 246 - i * 34;
    box(c, "#2a101c", 240 - w / 2 + 12, y - 26, w - 24, 26);
    shape(c, "#160810", [240 - w / 2 - 18, y - 22, 240 - w / 2 + 14, y - 36, 240 + w / 2 - 14, y - 36, 240 + w / 2 + 18, y - 22]);
    for (let n = 0; n < 3 - i; n++) box(c, "#ffc860", 240 - (3 - i) * 9 + n * 18 + 4, y - 18, 6, 9);
  }
  // はためく、のぼり旗
  [36, 82, 398, 444].forEach(function (x, i) {
    const wave = Math.sin(time / 280 + i) * 4;
    stroke(c, "#100408", 4, [x, 320, x, 150 + (i % 3 ? 20 : 0)]);
    const top = 154 + (i % 3 ? 20 : 0);
    shape(c, i % 2 ? "#181828" : "#c02828", [x + 2, top, x + 30 + wave, top + 4, x + 30 - wave, top + 100, x + 2, top + 96]);
    oval(c, "#ffd860", x + 16, top + 30, 8);
  });
  box(c, "#0c0408", 0, 305, 480, 47);
  drawHeroes(c, ["shingen", "ieyasu", "hero", "hideyoshi", "kenshin"], 280);
  drawSparks(c, time, "255,170,60");

  label(c, "〜 天下に笑顔を 〜", 240, 339, 14, "#ffe8c0", "center");
  drawLogo(c, "戦国武将", 240, 66, 58, "せんごくぶしょう", time, appear);
  drawLogo(c, "モ ー ド", 240, 116, 22, "", time, appear);
}

drawTitle = function (c, time) {
  // しばらくタイトルをえがいていなかったら、登場の動きをはじめから
  if (time - titleLast > 400) titleStart = time;
  titleLast = time;
  const age = Math.max(0, time - titleStart);
  const appear = 1 + Math.pow(Math.max(0, 1 - age / 800), 3) * 1.4;

  c.save();
  if (window.GAME_MODE) drawSengokuTitle(c, time, appear);
  else drawStoryTitle(c, time, appear);
  // はじめは、まっ暗から明るくなる
  if (age < 600) box(c, "rgba(0,0,0," + (1 - age / 600) + ")", 0, 0, 480, 352);
  c.restore();
};
