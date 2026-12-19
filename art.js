// ===== 絵をえがくプログラム =====
// 画像ファイルは使わず、四角・丸・三角を組み合わせてえがいています。

// ----- 基本の部品 -----
function box(c, color, x, y, w, h) {
  c.fillStyle = color;
  c.fillRect(x, y, w, h);
}

function oval(c, color, x, y, rx, ry) {
  c.fillStyle = color;
  c.beginPath();
  c.ellipse(x, y, rx, ry === undefined ? rx : ry, 0, 0, Math.PI * 2);
  c.fill();
}

// points は [x, y, x, y, ...] の順
function shape(c, color, points) {
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(points[0], points[1]);
  for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
  c.closePath();
  c.fill();
}

function label(c, text, x, y, size, color, align) {
  c.font = "bold " + size + "px 'Meiryo', sans-serif";
  c.textAlign = align || "left";
  c.textBaseline = "middle";
  c.lineWidth = 3;
  c.strokeStyle = "#10102a";
  c.strokeText(text, x, y);
  c.fillStyle = color || "#fff";
  c.fillText(text, x, y);

  // 漢字の上に、小さくふりがなを書く
  let left = x;
  if (c.textAlign === "center") left = x - c.measureText(text).width / 2;
  for (const part of splitReadings(text)) {
    const width = c.measureText(part.text).width;
    if (part.ruby) {
      c.save();
      c.font = "bold " + Math.max(8, Math.round(size * 0.5)) + "px 'Meiryo', sans-serif";
      c.textAlign = "center";
      c.lineWidth = 2;
      c.strokeText(part.ruby, left + width / 2, y - size * 0.72);
      c.fillText(part.ruby, left + width / 2, y - size * 0.72);
      c.restore();
    }
    left += width;
  }
}

// マスごとに決まった「でたらめな数」(地面の模様を毎回同じにするため)
function noise(x, y, n) {
  return Math.abs(Math.sin(x * 12.9898 + y * 78.233 + n * 37.7) * 43758.5453) % 1;
}

// ----- 地形 -----
function drawTile(c, map, mx, my, px, py, time) {
  const tile = map.tiles[my][mx];
  const colors = map.colors;
  box(c, colors.ground, px, py, 32, 32);

  // 地面の小石や草の点
  for (let i = 0; i < 4; i++) {
    const dot = i % 2 ? "rgba(255,255,255,0.14)" : "rgba(0,0,0,0.12)";
    box(c, dot, px + noise(mx, my, i) * 28, py + noise(my, mx, i + 5) * 28, 3, 3);
  }

  if (tile === ",") {
    box(c, colors.grass, px, py, 32, 32);
    const sway = Math.sin(time / 500 + mx + my) * 1.5;
    c.strokeStyle = "rgba(0,0,0,0.28)";
    c.lineWidth = 2;
    for (let i = 0; i < 4; i++) {
      const x = px + 5 + (i % 2) * 15 + noise(mx, my, i) * 6;
      const y = py + 13 + Math.floor(i / 2) * 15;
      c.beginPath();
      c.moveTo(x - 4 + sway, y - 7);
      c.lineTo(x, y);
      c.lineTo(x + 4 + sway, y - 8);
      c.stroke();
    }
  } else if (tile === "#") {
    // レンガ風のかべ
    box(c, colors.wall, px, py, 32, 32);
    box(c, "rgba(255,255,255,0.18)", px, py, 32, 3);
    box(c, "rgba(0,0,0,0.35)", px, py + 15, 32, 2);
    box(c, "rgba(0,0,0,0.35)", px, py + 30, 32, 2);
    box(c, "rgba(0,0,0,0.35)", px + 10, py, 2, 15);
    box(c, "rgba(0,0,0,0.35)", px + 22, py + 15, 2, 15);
  } else if (tile === "~") {
    box(c, "#2f7fd0", px, py, 32, 32);
    const wave = (time / 90 + mx * 7 + my * 11) % 32;
    box(c, "rgba(255,255,255,0.45)", px + wave * 0.6, py + 8, 11, 2);
    box(c, "rgba(255,255,255,0.3)", px + 20 - wave * 0.5, py + 22, 11, 2);
  } else if (tile === "T") {
    oval(c, "rgba(0,0,0,0.25)", px + 16, py + 28, 12, 4);
    box(c, "#6b4423", px + 13, py + 19, 6, 10);
    shape(c, "#1d5c30", [px + 16, py - 2, px + 30, py + 22, px + 2, py + 22]);
    shape(c, "#2d7a42", [px + 16, py - 2, px + 24, py + 12, px + 8, py + 12]);
  }
}

// ----- 人 -----
// look は { body:服の色, hair:髪の色, style:髪型 }
// step は歩きの足(0 / 1 / -1)、face は向き
function drawPerson(c, look, px, py, face, step, mood) {
  // 動物は、beast-art.js でえがく
  if (look.animal) {
    drawBeast(c, look, px, py, face, step, mood);
    return;
  }
  oval(c, "rgba(0,0,0,0.3)", px + 16, py + 29, 10, 3);
  // 足
  box(c, "#4a3226", px + 10, py + 25, 5, step === 1 ? 3 : 5);
  box(c, "#4a3226", px + 17, py + 25, 5, step === -1 ? 3 : 5);
  // 体と手
  shape(c, look.body, [px + 10, py + 17, px + 22, py + 17, px + 25, py + 27, px + 7, py + 27]);
  oval(c, "#f5cba0", px + 7, py + 22, 2.5);
  oval(c, "#f5cba0", px + 25, py + 22, 2.5);
  // 頭
  oval(c, "#f5cba0", px + 16, py + 11, 9);
  // 髪
  c.fillStyle = look.hair;
  c.beginPath();
  c.arc(px + 16, py + 10, 10, Math.PI, 0);
  c.fill();
  if (face === "up") oval(c, look.hair, px + 16, py + 11, 10, 9);
  if (look.style === "long") {
    box(c, look.hair, px + 6, py + 9, 4, 12);
    box(c, look.hair, px + 22, py + 9, 4, 12);
  } else if (look.style === "spike") {
    shape(c, look.hair, [px + 8, py + 5, px + 12, py - 2, px + 15, py + 3, px + 20, py - 3, px + 24, py + 6]);
  } else if (look.style === "beard") {
    oval(c, look.hair, px + 16, py + 18, 6, 3);
  } else if (look.style === "kabuto") {
    drawKabuto(c, look, px, py);
  } else if (look.style === "jingasa") {
    shape(c, "#2c2420", [px + 2, py + 8, px + 16, py - 5, px + 30, py + 8]);
    box(c, "#c8a860", px + 13, py + 1, 6, 2);
  } else if (look.style === "ninja") {
    box(c, look.hair, px + 6, py + 5, 20, 4);
    box(c, look.hair, px + 7, py + 14, 18, 7);
  }
  // 顔(向いている方向に寄せる)
  if (face === "up") return;
  const shift = face === "left" ? -3 : face === "right" ? 3 : 0;
  const blink = (performance.now() + px * 7) % 3600 < 130;

  for (const side of [-1, 1]) {
    const x = px + 16 + side * 3.5 + shift;
    const y = py + 11.5;
    if (mood === "hurt") {
      stroke(c, "#222", 1.5, [x + side * 2, y - 2, x - side, y, x + side * 2, y + 2]);
    } else if (mood === "happy") {
      stroke(c, "#222", 1.5, [x - 2, y + 1, x, y - 1.5, x + 2, y + 1]);
    } else if (mood === "tired" || blink) {
      box(c, "#222", x - 2, y, 4, 1.5);
    } else {
      oval(c, "#222", x, y, 1.6, 2.2);
      box(c, "#fff", x, y - 1.5, 1, 1);
    }
    oval(c, "rgba(255,110,110,0.45)", px + 16 + side * 6.5 + shift, py + 15, 2, 1.3);
  }

  // 口
  const mx = px + 16 + shift;
  if (mood === "happy") {
    c.fillStyle = "#7a2030";
    c.beginPath();
    c.arc(mx, py + 15, 2.8, 0, Math.PI);
    c.fill();
  } else if (mood === "hurt") {
    oval(c, "#7a2030", mx, py + 16.5, 1.6, 2);
  } else if (mood === "tired") {
    stroke(c, "#7a2030", 1.2, [mx - 2, py + 17, mx, py + 16, mx + 2, py + 17]);
  } else {
    stroke(c, "#7a2030", 1.2, [mx - 2, py + 15.5, mx, py + 17, mx + 2, py + 15.5]);
  }
}

// 兜(かぶと)。crest は前立て(かざり)の形
function drawKabuto(c, look, px, py) {
  c.fillStyle = look.hair;
  c.beginPath();
  c.arc(px + 16, py + 8, 11.5, Math.PI, 0);
  c.fill();
  box(c, look.body, px + 4, py + 6, 24, 3);
  box(c, look.hair, px + 4, py + 9, 4, 8);
  box(c, look.hair, px + 24, py + 9, 4, 8);
  const gold = "#ffd84a";
  if (look.crest === "moon") {
    stroke(c, gold, 2.5, [px + 6, py - 7, px + 10, py + 1, px + 19, py + 3, px + 27, py - 2]);
  } else if (look.crest === "horn") {
    stroke(c, gold, 2.5, [px + 12, py + 2, px + 7, py - 7]);
    stroke(c, gold, 2.5, [px + 20, py + 2, px + 25, py - 7]);
  } else if (look.crest === "leaf") {
    shape(c, gold, [px + 16, py - 8, px + 21, py - 1, px + 16, py + 3, px + 11, py - 1]);
  } else {
    oval(c, gold, px + 16, py - 1, 5);
  }
}

// ----- 看板・宝箱 -----
function drawChest(c, px, py) {
  oval(c, "rgba(0,0,0,0.3)", px + 16, py + 28, 13, 3);
  box(c, "#8a4f22", px + 4, py + 13, 24, 15);
  box(c, "#b06a30", px + 4, py + 8, 24, 8);
  box(c, "#ffd84a", px + 4, py + 15, 24, 3);
  box(c, "#ffd84a", px + 13, py + 14, 6, 8);
  box(c, "#5a3414", px + 15, py + 17, 2, 3);
}

function drawSign(c, type, px, py) {
  box(c, "#6b4423", px + 14, py + 20, 4, 11);
  box(c, "#f4e3b0", px + 2, py + 1, 28, 23);
  box(c, type === "inn" ? "#2f5fb0" : "#b04a2f", px + 4, py + 3, 24, 19);
  label(c, type === "inn" ? "宿" : "店", px + 16, py + 15, 13, "#fff", "center");
}

// 5つのかけら・クリスタル
function drawCrystal(c, x, y, size, color) {
  shape(c, color, [x, y - size, x + size * 0.6, y, x, y + size, x - size * 0.6, y]);
  shape(c, "rgba(255,255,255,0.45)", [x, y - size, x - size * 0.6, y, x, y]);
}

// ----- モンスター -----
// (x, y) は中心、size は大きさ。kind ごとに形がちがいます。
function drawMonster(c, enemy, x, y, size, mood) {
  c.save();
  c.translate(x, y);
  c.scale(size / 100, size / 100);
  // 人の形の敵(戦国武将モード)
  if (enemy.look) {
    c.scale(3, 3);
    drawPerson(c, enemy.look, -16, -16, "down", 0, mood === "sleep" ? "tired" : mood);
    c.restore();
    return;
  }
  const color = enemy.color;
  const dark = "rgba(0,0,0,0.3)";
  const kind = enemy.shape;
  let eyeY = -2;
  oval(c, dark, 0, 44, 36, 7);

  if (kind === "slime") {
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(-40, 40);
    c.quadraticCurveTo(-42, -2, -4, -22);
    c.quadraticCurveTo(2, -40, 8, -22);
    c.quadraticCurveTo(44, -2, 40, 40);
    c.fill();
    eyeY = 10;
  } else if (kind === "rabbit") {
    oval(c, color, -15, -32, 8, 24);
    oval(c, color, 15, -32, 8, 24);
    oval(c, "#f0a0b0", -15, -32, 3, 16);
    oval(c, "#f0a0b0", 15, -32, 3, 16);
    oval(c, color, 0, 12, 32, 30);
  } else if (kind === "mush") {
    box(c, "#f3e3c3", -20, -2, 40, 44);
    oval(c, color, 0, -12, 44, 26);
    oval(c, "#fff", -20, -20, 7);
    oval(c, "#fff", 14, -28, 6);
    oval(c, "#fff", 27, -8, 5);
    eyeY = 14;
  } else if (kind === "bee") {
    oval(c, "rgba(220,240,255,0.8)", -30, -18, 20, 14);
    oval(c, "rgba(220,240,255,0.8)", 30, -18, 20, 14);
    oval(c, color, 0, 8, 28, 32);
    box(c, "#33281c", -26, 14, 52, 7);
    box(c, "#33281c", -18, 28, 36, 6);
    shape(c, "#33281c", [-5, 39, 5, 39, 0, 50]);
  } else if (kind === "bat") {
    shape(c, color, [-14, -4, -50, -26, -44, 6, -34, 0, -26, 16, -12, 14]);
    shape(c, color, [14, -4, 50, -26, 44, 6, 34, 0, 26, 16, 12, 14]);
    shape(c, color, [-20, -10, -16, -34, -4, -18]);
    shape(c, color, [20, -10, 16, -34, 4, -18]);
    oval(c, color, 0, 4, 24, 26);
  } else if (kind === "rock") {
    shape(c, color, [-40, 38, -36, -4, -14, -26, 20, -22, 40, 2, 36, 40]);
    shape(c, dark, [4, -22, 20, -22, 40, 2, 36, 40, 18, 40]);
  } else if (kind === "scorpion") {
    for (let i = 0; i < 3; i++) {
      box(c, color, -46, 8 + i * 11, 20, 5);
      box(c, color, 26, 8 + i * 11, 20, 5);
    }
    oval(c, color, 20, -20, 9);
    oval(c, color, 30, -32, 8);
    shape(c, "#7a3010", [24, -40, 40, -38, 18, -50]);
    oval(c, color, -36, -4, 12);
    oval(c, color, 0, 14, 30, 24);
    eyeY = 8;
  } else if (kind === "cactus") {
    box(c, color, -42, -8, 12, 28);
    box(c, color, -42, 10, 28, 12);
    box(c, color, 30, -20, 12, 30);
    box(c, color, 14, 0, 28, 12);
    box(c, color, -18, -24, 36, 66);
    oval(c, color, 0, -24, 18);
    oval(c, "#f06a9a", 8, -42, 7);
  } else if (kind === "penguin") {
    oval(c, color, 0, 4, 32, 40);
    oval(c, "#f4f8ff", 0, 14, 22, 28);
    shape(c, color, [-30, -2, -46, 24, -28, 18]);
    shape(c, color, [30, -2, 46, 24, 28, 18]);
    shape(c, "#f0a020", [-8, 8, 8, 8, 0, 18]);
    box(c, "#f0a020", -20, 40, 14, 6);
    box(c, "#f0a020", 6, 40, 14, 6);
    eyeY = -6;
  } else if (kind === "snowman") {
    oval(c, color, 0, 22, 32, 24);
    oval(c, color, 0, -12, 23);
    box(c, "#d04040", -22, 5, 44, 8);
    box(c, "#303050", -16, -48, 32, 18);
    box(c, "#303050", -24, -32, 48, 5);
    shape(c, "#f08020", [-2, -6, 16, -2, -2, 0]);
    eyeY = -16;
  } else if (kind === "ghost") {
    c.fillStyle = color;
    c.beginPath();
    c.arc(0, -6, 32, Math.PI, 0);
    c.lineTo(32, 40);
    c.lineTo(18, 28);
    c.lineTo(6, 42);
    c.lineTo(-8, 28);
    c.lineTo(-20, 42);
    c.lineTo(-32, 30);
    c.fill();
  } else if (kind === "armor") {
    box(c, color, -26, 6, 52, 34);
    oval(c, color, -30, 12, 12);
    oval(c, color, 30, 12, 12);
    oval(c, color, 0, -16, 24);
    box(c, "#1a1a28", -17, -22, 34, 14);
    shape(c, "#c03050", [-4, -40, 22, -50, 6, -36]);
    box(c, "#ffd84a", -4, 14, 8, 20);
    eyeY = -15;
  } else if (kind === "bear") {
    oval(c, color, -24, -30, 12);
    oval(c, color, 24, -30, 12);
    oval(c, color, 0, 8, 40, 38);
    oval(c, "#d8b080", 0, 14, 16, 12);
    oval(c, "#222", 0, 9, 5, 4);
    shape(c, "#4a8a30", [-8, -34, 0, -50, 12, -36]);
    eyeY = -8;
  } else if (kind === "golem") {
    box(c, color, -48, -4, 18, 40);
    box(c, color, 30, -4, 18, 40);
    box(c, color, -30, -8, 60, 50);
    box(c, color, -20, -42, 40, 34);
    box(c, dark, -30, 12, 60, 4);
    drawCrystal(c, 0, 26, 10, "#d08840");
    eyeY = -26;
  } else if (kind === "dragon") {
    shape(c, "#a05a18", [-18, 0, -50, -34, -46, 10, -20, 18]);
    shape(c, "#a05a18", [18, 0, 50, -34, 46, 10, 20, 18]);
    oval(c, color, 0, 18, 28, 26);
    shape(c, "#fff0c0", [-16, -30, -24, -50, -6, -36]);
    shape(c, "#fff0c0", [16, -30, 24, -50, 6, -36]);
    oval(c, color, 0, -16, 25, 22);
    oval(c, "#f6d27a", 0, 24, 15, 18);
    eyeY = -20;
  } else if (kind === "queen") {
    shape(c, "#5090d0", [0, -10, 40, 44, -40, 44]);
    shape(c, "#d8f4ff", [0, -4, 14, 44, -14, 44]);
    oval(c, "#e8f8ff", 0, -14, 22);
    shape(c, color, [-22, -26, -22, -50, -10, -36, 0, -52, 10, -36, 22, -50, 22, -26]);
    eyeY = -14;
  } else if (kind === "crab") {
    for (const side of [-1, 1]) {
      box(c, color, side * 22 - 6, 0, 24 , 8);
      oval(c, color, side * 40, -10, 13, 15);
      shape(c, "#7a2818", [side * 40, -12, side * 36, -28, side * 46, -26]);
      for (let i = 0; i < 3; i++) box(c, color, side * (18 + i * 8) - 3, 30, 6, 14);
    }
    oval(c, color, 0, 16, 34, 24);
    eyeY = 8;
  } else if (kind === "jelly") {
    for (let i = -2; i <= 2; i++) box(c, color, i * 11 - 3, 4, 6, 34 + (i % 2) * 8);
    oval(c, color, 0, -8, 34, 28);
    oval(c, "rgba(255,255,255,0.5)", -14, -20, 8, 5);
  } else if (kind === "cloud") {
    for (const p of [[-24, 8, 20], [0, -8, 28], [24, 8, 22], [0, 16, 26]]) oval(c, color, p[0], p[1], p[2]);
    eyeY = 4;
  } else if (kind === "star" || kind === "moon") {
    if (kind === "star") {
      const points = [];
      for (let i = 0; i < 10; i++) {
        const a = i / 10 * Math.PI * 2 - Math.PI / 2;
        const r = i % 2 ? 24 : 48;
        points.push(Math.cos(a) * r, Math.sin(a) * r + 2);
      }
      shape(c, color, points);
    } else {
      oval(c, "rgba(255,250,180,0.25)", 0, 0, 50);
      oval(c, color, 0, 0, 40);
      oval(c, "#cfc680", -22, -18, 7);
      oval(c, "#cfc680", 22, 16, 9);
      oval(c, "#cfc680", -16, 24, 5);
    }
  } else if (kind === "octopus") {
    for (let i = 0; i < 6; i++) {
      const x = -40 + i * 16;
      oval(c, color, x, 28, 8, 17);
      oval(c, color, x + (i < 3 ? -5 : 5), 42, 8, 6);
    }
    oval(c, color, 0, -8, 34, 36);
    oval(c, "#f090b8", -16, -28, 8, 5);
    eyeY = -6;
  } else {
    // もやもや大王
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2;
      oval(c, "rgba(60,30,100,0.65)", Math.cos(a) * 34, Math.sin(a) * 30, 17);
    }
    oval(c, color, 0, 2, 36);
    shape(c, "#ffd84a", [-24, -26, -26, -48, -10, -36, 0, -50, 10, -36, 26, -48, 24, -26]);
  }

  // 目と口
  const glow = kind === "golem" || kind === "armor" || kind === "last";
  drawFace(c, mood || FACES[kind] || "normal", eyeY, glow, !["penguin", "bear", "snowman"].includes(kind));
  c.restore();
}

// 仲間をえがく(モンスターの仲間は、モンスターの絵)
function drawMember(c, id, px, py, face, step, mood) {
  const member = MEMBERS[id];
  if (member.monster) {
    drawMonster(c, member.monster, px + 16, py + 17, 30, mood === "tired" ? "sleep" : mood);
  } else {
    drawPerson(c, member.look, px, py, face, step, mood);
  }
}

// ----- 表情 -----
// モンスターごとの、ふだんの表情(ここにないものは normal)
const FACES = {
  slime: "smile", jelly: "smile", star: "smile", cactus: "smile", penguin: "smile",
  mush: "angry", bee: "angry", rabbit: "angry", scorpion: "angry", crab: "angry",
  bear: "angry", golem: "angry", dragon: "angry", last: "angry", octopus: "dizzy",
  cloud: "sad", moon: "sad", queen: "sad", ghost: "sad"
};

// 線を1本引く。points は [x, y, x, y, ...]
function stroke(c, color, width, points) {
  c.strokeStyle = color;
  c.lineWidth = width;
  c.lineCap = "round";
  c.lineJoin = "round";
  c.beginPath();
  c.moveTo(points[0], points[1]);
  for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
  c.stroke();
}

// mood: normal / smile / angry / sad / dizzy / hurt / happy / sleep
function drawFace(c, mood, eyeY, glow, hasMouth) {
  const ink = "#222";
  const mouthY = eyeY + 15;
  // ときどき、まばたきする
  const blink = performance.now() % 3600 < 130;

  for (const side of [-1, 1]) {
    const x = side * 11;
    // 目の後ろを白くして、どんな色の体でも見えるようにする
    oval(c, glow ? "#ffe860" : "#fff", x, eyeY, 8, glow ? 6 : 9);

    if (mood === "hurt") {
      stroke(c, ink, 3, [x + side * 5, eyeY - 5, x - side * 4, eyeY, x + side * 5, eyeY + 5]);
    } else if (mood === "happy") {
      stroke(c, ink, 3, [x - 5, eyeY + 2, x, eyeY - 4, x + 5, eyeY + 2]);
    } else if (mood === "sleep" || blink) {
      stroke(c, ink, 3, [x - 5, eyeY + 1, x + 5, eyeY + 1]);
    } else if (mood === "dizzy") {
      stroke(c, ink, 2.5, [x - 4, eyeY - 4, x + 4, eyeY + 4]);
      stroke(c, ink, 2.5, [x + 4, eyeY - 4, x - 4, eyeY + 4]);
    } else {
      // 黒目と、きらりと光る点
      oval(c, ink, x - side, eyeY + 2, 4.5, 5.5);
      oval(c, "#fff", x - side + 1.5, eyeY - 0.5, 1.8);
    }

    // まゆげ
    if (mood === "angry") stroke(c, ink, 3.5, [side * 3, eyeY - 8, side * 19, eyeY - 15]);
    if (mood === "sad") stroke(c, ink, 3, [side * 4, eyeY - 15, side * 18, eyeY - 9]);

    // ほっぺ・なみだ
    if (mood === "smile" || mood === "happy") oval(c, "rgba(255,110,130,0.6)", side * 20, eyeY + 10, 5, 3);
    if (mood === "sad" && side === 1) oval(c, "#7fd0ff", x + 5, eyeY + 12, 3, 5);
  }

  if (!hasMouth) return;
  if (mood === "smile" || mood === "happy") {
    // 開いた笑顔の口
    c.fillStyle = "#7a2030";
    c.beginPath();
    c.arc(0, mouthY - 3, mood === "happy" ? 9 : 7, 0, Math.PI);
    c.fill();
  } else if (mood === "angry") {
    // への字の口と、きば
    stroke(c, ink, 3, [-8, mouthY + 4, 0, mouthY - 1, 8, mouthY + 4]);
    shape(c, "#fff", [-6, mouthY + 3, -3, mouthY + 8, -2, mouthY + 1]);
  } else if (mood === "sad") {
    stroke(c, ink, 3, [-6, mouthY + 4, 0, mouthY, 6, mouthY + 4]);
  } else if (mood === "hurt") {
    oval(c, "#7a2030", 0, mouthY + 2, 5, 6);
  } else if (mood === "dizzy") {
    stroke(c, ink, 3, [-9, mouthY + 2, -4, mouthY - 2, 1, mouthY + 2, 6, mouthY - 2, 10, mouthY + 1]);
  } else {
    stroke(c, ink, 3, [-5, mouthY + 1, 5, mouthY + 1]);
  }
}

// ----- 背景 -----
// 戦闘の背景(空・遠くの山・地面)
function drawBackdrop(c, map, width, height) {
  const sky = c.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, map.sky[0]);
  sky.addColorStop(1, map.sky[1]);
  box(c, sky, 0, 0, width, height);
  for (let i = 0; i < 6; i++) {
    const x = i * 100 - 20;
    shape(c, map.colors.wall, [x - 70, 200, x + 20, 100 + (i % 3) * 30, x + 110, 200]);
  }
  box(c, map.colors.ground, 0, 195, width, height - 195);
  box(c, "rgba(0,0,0,0.18)", 0, 195, width, 5);
  oval(c, "rgba(255,255,255,0.12)", width / 2, 215, width * 0.45, 22);
  // 流れる雲
  const drift = performance.now() / 120;
  for (let i = 0; i < 3; i++) {
    const x = (i * 210 + drift * (0.3 + i * 0.1)) % (width + 140) - 70;
    for (const part of [[0, 0, 22], [22, 4, 17], [-22, 5, 16]]) {
      oval(c, "rgba(255,255,255,0.16)", x + part[0], 30 + i * 22 + part[1], part[2], part[2] * 0.55);
    }
  }
  const edge = c.createRadialGradient(width / 2, height / 2, 160, width / 2, height / 2, 340);
  edge.addColorStop(0, "rgba(0,0,0,0)");
  edge.addColorStop(1, "rgba(0,0,0,0.45)");
  box(c, edge, 0, 0, width, height);
}

// タイトル画面
function drawTitle(c, time) {
  const sky = c.createLinearGradient(0, 0, 0, 352);
  sky.addColorStop(0, "#0d0b2e");
  sky.addColorStop(1, "#5a3c86");
  box(c, sky, 0, 0, 480, 352);
  for (let i = 0; i < 60; i++) {
    const twinkle = 0.4 + 0.6 * Math.abs(Math.sin(time / 700 + i));
    box(c, "rgba(255,255,255," + twinkle + ")", noise(i, 1, 2) * 480, noise(1, i, 3) * 220, 2, 2);
  }
  shape(c, "#2a1d55", [0, 352, 0, 270, 90, 210, 190, 290, 300, 200, 420, 285, 480, 240, 480, 352]);
  shape(c, "#181238", [0, 352, 0, 310, 140, 280, 280, 320, 400, 295, 480, 315, 480, 352]);

  const float = Math.sin(time / 600) * 6;
  const light = c.createRadialGradient(240, 170 + float, 5, 240, 170 + float, 90);
  light.addColorStop(0, "rgba(255,240,170,0.8)");
  light.addColorStop(1, "rgba(255,240,170,0)");
  box(c, light, 140, 70, 200, 200);
  drawCrystal(c, 240, 170 + float, 50, "#7fe0ff");

  label(c, "光晶伝説 ルミナスクリスタル", 240, 60, 28, "#ffe27a", "center");
  label(c, "8つの場所をめぐる冒険", 240, 95, 14, "#fff", "center");
  ["mina", "rin", "hero", "popo", "gal"].forEach(function (id, i) {
    drawPerson(c, MEMBERS[id].look, 156 + i * 34, i === 2 ? 290 : 285, "down", 0);
  });
}
