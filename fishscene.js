// ===== 釣りの勝負の画面をえがくプログラム =====

// さかなの見た目。[形, 色]
// 形: fish=ふつうの魚 / long=ほそ長い / shrimp=エビ / ray=エイ / whale=クジラ / jelly=クラゲ / seahorse=タツノオトシゴ
const FISH_LOOKS = {
  "メダカ": ["fish", "#c8b060"], "フナ": ["fish", "#8c9a70"], "コイ": ["long", "#c86848"], "金色のコイ": ["long", "#f0c028"],
  "ひかりドジョウ": ["long", "#d8e870"], "どうくつエビ": ["shrimp", "#f0b8b0"], "ほらあなナマズ": ["long", "#6a5a6a"], "水晶ウオ": ["fish", "#a8ecf8"],
  "オアシスフナ": ["fish", "#60b890"], "さばくナマズ": ["long", "#c09050"], "ミラージュウオ": ["fish", "#e890d0"], "たいようマグロ": ["fish", "#ff8030"],
  "こおりワカサギ": ["fish", "#c8e8ff"], "ゆきイワナ": ["fish", "#90a8c8"], "オーロラマス": ["fish", "#70e0b0"], "こおりのヌシ": ["long", "#5890e0"],
  "アジ": ["fish", "#7898b0"], "タイ": ["fish", "#f06868"], "カツオ": ["fish", "#405890"], "マグロ": ["fish", "#303868"], "にじいろクジラ": ["whale", "#b080e0"],
  "ほしくずメダカ": ["fish", "#b0a0ff"], "ながれぼしウオ": ["long", "#70c8ff"], "ほしぞらエイ": ["ray", "#4848a0"], "天のりゅうぐう": ["long", "#f0f0ff"],
  "化けナマズ大王": ["long", "#503868"], "大海ヘビのウネル": ["serpent", "#2f9c78"], "ばけダコ入道": ["tako", "#d85878"], "いたずらカッパ": ["kappa", "#58a848"],
  "超・ぬまのナマズ神": ["long", "#7a2038"], "超・七色の大海ヘビ": ["serpent", "#9040e0"], "超・星のみこみダコ": ["tako", "#3040a8"], "超・黄金のカッパ仙人": ["kappa", "#e0a810"],
  "超・かみなりクラゲ帝": ["jelly", "#e8d020"], "超・よろい大エビ将軍": ["shrimp", "#b83018"], "超・竜宮のタツノ姫": ["seahorse", "#e850a0"], "超・夜空のマンタ王": ["ray", "#282878"],
  "超・虹ふきクジラ神": ["whale", "#20a8b8"], "超・氷の大海竜": ["serpent", "#60b8e8"], "超・炎の大ダコ魔王": ["tako", "#d83810"], "超・まぼろしの白クジラ": ["whale", "#d8d8e8"],
  "ねがいコイ": ["long", "#ff90a8"], "ひかりのタツノオトシゴ": ["seahorse", "#ffd860"], "ゆめクラゲ": ["jelly", "#c0a0f8"], "ねがいのさかな": ["fish", "#ffe890"]
};

const WATER_Y = 108;                   // 水面の高さ
const ROD_TIP = { x: 132, y: 42 };     // つりざおの先

// 釣りの画面全体
function drawFishingScreen(time) {
  const now = performance.now();
  const map = MAPS[game.map];
  ctx.save();
  if (fishing.shake > now) ctx.translate(Math.random() * 8 - 4, Math.random() * 8 - 4);

  drawFishingBackground(map, time);
  // ふしぎな池は、むらさき色で、ほかのさかなはいない
  if (superPond) box(ctx, "rgba(70,10,110,0.55)", -8, -8, VIEW_W + 16, VIEW_H + 16);
  else drawManyFish(time);
  const fish = fishPosition(time, now);
  drawAngler(now);
  drawFishingLine(fish, time, now);
  if (fishing.fish.super && fishing.phase !== "wait") {
    for (let i = 0; i < 3; i++) {
      oval(ctx, "rgba(255,60,200," + (0.1 + 0.08 * Math.sin(time / 120 + i)) + ")", fish.x, fish.y, fish.size * (0.6 + i * 0.2), fish.size * (0.45 + i * 0.15));
    }
  }
  // 化け物のまわりには、あやしい光
  if (fishing.fish.monster && fishing.phase === "fight") {
    oval(ctx, "rgba(160,60,220," + (0.22 + 0.1 * Math.sin(time / 150)) + ")", fish.x, fish.y, fish.size * 0.8, fish.size * 0.6);
  }
  if (fish.visible) drawFish(fishing.fish.name, fish.x, fish.y, fish.size, fish.mood, time, fish.alpha, fish.angle);
  drawFishingEffects(fish, time, now);
  if (fishing.phase === "fight") drawFishingGauges(now);

  ctx.restore();
}

// 水の中を泳ぐ、たくさんのさかな(遠くにいるので、うすくえがく)
const MANY_FISH = 14;

function drawManyFish(time) {
  const kinds = FISH_BY_MAP[game.map] || FISH_BY_MAP[0];  // 念のため
  for (let i = 0; i < MANY_FISH; i++) {
    const name = kinds[i % kinds.length].name;
    const toRight = i % 2 === 0;
    const speed = 0.02 + noise(i, 4, 1) * 0.035;
    // 画面の端まで行ったら、反対側からまた出てくる
    const along = (time * speed + noise(i, 2, 5) * 600) % (VIEW_W + 80) - 40;
    const x = toRight ? along : VIEW_W - along;
    const y = WATER_Y + 30 + (i * 37) % 190 + Math.sin(time / 500 + i) * 6;
    ctx.save();
    ctx.translate(x, y);
    if (toRight) ctx.scale(-1, 1);  // 絵は左向きなので、裏返す
    drawFish(name, 0, 0, 24 + noise(i, 7, 3) * 18, "normal", time + i * 300, 0.55, 0);
    ctx.restore();
  }
  // 群れがいっしょに取れたときは、手前にならべる
  if (fishing.phase === "caught" && fishing.school) {
    fishing.school.forEach(function (name, i) {
      drawFish(name, 90 + i * 100, 300 + Math.sin(time / 200 + i) * 6, 56, "normal", time, 1, 0);
    });
  }
}

// 空・遠くの山・水中
function drawFishingBackground(map, time) {
  const sky = ctx.createLinearGradient(0, 0, 0, WATER_Y);
  sky.addColorStop(0, map.sky[0]);
  sky.addColorStop(1, map.sky[1]);
  box(ctx, sky, -8, -8, VIEW_W + 16, WATER_Y + 8);
  for (let i = 0; i < 5; i++) {
    const x = i * 120 - 10;
    shape(ctx, map.colors.wall, [x - 80, WATER_Y, x, 45 + (i % 3) * 18, x + 90, WATER_Y]);
  }

  const water = ctx.createLinearGradient(0, WATER_Y, 0, VIEW_H);
  water.addColorStop(0, "#3fa0e0");
  water.addColorStop(1, "#0a2458");
  box(ctx, water, -8, WATER_Y, VIEW_W + 16, VIEW_H - WATER_Y + 8);

  // 水にさしこむ光
  for (let i = 0; i < 4; i++) {
    const x = 90 + i * 115 + Math.sin(time / 900 + i) * 20;
    shape(ctx, "rgba(255,255,255,0.07)", [x, WATER_Y, x + 30, WATER_Y, x - 30, VIEW_H, x - 90, VIEW_H]);
  }
  // 水面の波
  for (let i = 0; i < 16; i++) {
    const x = i * 32 + Math.sin(time / 300 + i) * 5;
    box(ctx, "rgba(255,255,255,0.7)", x, WATER_Y + Math.sin(time / 250 + i * 2) * 2, 20, 3);
  }
  // 水草と岩
  for (let i = 0; i < 9; i++) {
    const x = 20 + i * 57;
    const sway = Math.sin(time / 600 + i) * 7;
    stroke(ctx, "#1f7a50", 5, [x, VIEW_H, x + sway * 0.5, VIEW_H - 20, x + sway, VIEW_H - 36 - (i % 3) * 12]);
    if (i % 2) oval(ctx, "#1a3050", x + 26, VIEW_H - 4, 22, 11);
  }
  // あわ
  ctx.strokeStyle = "rgba(255,255,255,0.45)";
  ctx.lineWidth = 1;
  for (let i = 0; i < 12; i++) {
    const y = VIEW_H - ((time * (0.02 + noise(i, 1, 2) * 0.03) + i * 47) % (VIEW_H - WATER_Y));
    ctx.beginPath();
    ctx.arc(noise(i, 2, 3) * VIEW_W + Math.sin(time / 500 + i) * 6, y, 2 + noise(i, 3, 4) * 3, 0, Math.PI * 2);
    ctx.stroke();
  }
}

// さかなの位置と表情を、今のようすから決める
function fishPosition(time, now) {
  const fish = fishing.fish;
  const passed = now - fishing.changed;
  // 大きいさかなほど、大きくえがく
  const big = (fishing.size - fish.size[0]) / Math.max(1, fish.size[1] - fish.size[0]);
  const rank = fishStrength(fish).rank;
  const size = 80 * rank * (0.85 + big * 0.3);
  const swim = { x: 300 + Math.sin(time / 700) * 45, y: 205 + Math.sin(time / 430) * 14, size: size, visible: true, alpha: 1, angle: 0, mood: "normal" };

  if (fishing.phase === "wait") {
    // まだ正体は分からないので、かげだけが近づいてくる
    const near = Math.min(1, (now - fishing.start) / 3000);
    swim.x = 440 - near * 200 + Math.sin(time / 500) * 20;
    swim.mood = "shadow";
    swim.alpha = 0.35 + near * 0.25;
  } else if (fishing.phase === "bite") {
    swim.x = 190 + Math.sin(time / 40) * 6;
    swim.y = 160;
    swim.mood = "shadow";
    swim.alpha = 0.7;
  } else if (fishing.phase === "fight") {
    // 元気がへるほど、こちらに引きよせられる
    swim.x -= (1 - fishing.stamina / fishing.maxStamina) * 70;
    if (fishing.stamina < fishing.maxStamina * 0.3) swim.mood = "tired";
    if (fishing.rushing) {
      swim.x += Math.sin(time / 45) * 5;
      swim.mood = "angry";
    }
    if (fishing.rushUntil > now) {
      swim.x += Math.sin(time / 55) * 60;
      swim.y += Math.cos(time / 70) * 30;
      swim.angle = Math.sin(time / 90) * 0.35;
      swim.mood = "angry";
    }
    if (fishing.hurtUntil > now) {
      swim.x -= 14;
      swim.angle = Math.sin(time / 30) * 0.15;
      swim.mood = "hurt";
    }
  } else if (fishing.phase === "caught") {
    // 水の上へ飛び上がる
    const up = Math.min(1, passed / 700);
    swim.x = 300 - up * 60;
    swim.y = 210 - up * 135 - Math.sin(up * Math.PI) * 40;
    swim.angle = (1 - up) * 1.2;
    swim.mood = "happy";
    swim.visible = !fishing.treasure;
  } else {
    // にげていく
    const away = passed / 900;
    swim.x = 300 + away * 300;
    swim.alpha = Math.max(0, 1 - away);
    swim.visible = away < 1;
  }
  return swim;
}

// 桟橋の上の主人公と、つりざお
function drawAngler(now) {
  box(ctx, "#6a4020", 14, WATER_Y - 6, 8, 40);
  box(ctx, "#6a4020", 78, WATER_Y - 6, 8, 40);
  box(ctx, "#a87040", -8, WATER_Y - 14, 108, 12);
  box(ctx, "#c89060", -8, WATER_Y - 14, 108, 3);

  ctx.save();
  ctx.translate(20, WATER_Y - 14 - 58);
  ctx.scale(2, 2);
  let mood;
  if (fishing.phase === "caught") mood = "happy";
  else if (fishing.phase === "lost") mood = "tired";
  else if (fishing.phase === "fight" && fishing.tension > 70) mood = "hurt";
  drawPerson(ctx, MEMBERS.hero.look, 0, 0, "right", 0, mood);
  ctx.restore();

  // 糸が張るほど、さおがしなる
  const bend = fishing.phase === "fight" ? fishing.tension * 0.25 : fishing.phase === "bite" ? 12 : 0;
  stroke(ctx, "#5a3818", 4, [68, WATER_Y - 30, 104, 48 + bend * 0.3, ROD_TIP.x, ROD_TIP.y + bend]);
}

// つりざおの先から、うきやさかなまで糸を引く
function drawFishingLine(fish, time, now) {
  const tip = { x: ROD_TIP.x, y: ROD_TIP.y + (fishing.phase === "fight" ? fishing.tension * 0.25 : 0) };
  ctx.lineWidth = 2;

  if (fishing.phase === "wait" || fishing.phase === "bite") {
    // うき。ヒットすると沈んで、ゆれる
    const bite = fishing.phase === "bite";
    const x = 190 + (bite ? Math.sin(time / 30) * 4 : 0);
    const y = WATER_Y + (bite ? 12 : Math.sin(time / 350) * 2.5);
    stroke(ctx, "#fff", 1.5, [tip.x, tip.y, x, y - 8]);
    stroke(ctx, "rgba(255,255,255,0.6)", 1, [x, y, x, 150]);
    oval(ctx, "#fff", x, y, 6, 6);
    oval(ctx, "#e83838", x, y - 4, 6, 5);
    const ring = (time / 600) % 1;
    ctx.strokeStyle = "rgba(255,255,255," + (1 - ring) * 0.8 + ")";
    ctx.beginPath();
    ctx.ellipse(x, WATER_Y + 3, 8 + ring * (bite ? 34 : 18), 2 + ring * 5, 0, 0, Math.PI * 2);
    ctx.stroke();
    if (bite) label(ctx, "！", x, WATER_Y - 30, 34, "#ffe27a", "center");
  } else if (fishing.phase === "fight") {
    const danger = fishing.tension > 70;
    const color = danger ? "#ff5050" : fishing.tension > 45 ? "#ffd84a" : "#fff";
    const mouth = { x: fish.x - fish.size * 0.52, y: fish.y };
    // ゆるいほど、糸がたるむ
    const sag = Math.max(0, 60 - fishing.tension);
    const shiver = danger ? Math.sin(time / 20) * 3 : 0;
    ctx.strokeStyle = color;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo((tip.x + mouth.x) / 2 + shiver, (tip.y + mouth.y) / 2 + sag, mouth.x, mouth.y);
    ctx.stroke();
  } else {
    // 釣れた・にげられたあとは、糸がたれる
    stroke(ctx, "#fff", 1.5, [ROD_TIP.x, ROD_TIP.y, ROD_TIP.x + 8 + Math.sin(time / 300) * 6, ROD_TIP.y + 55]);
  }
}

// 色ちがいの色。さかなの名前ごとに、いつも同じ色になる
const SHINY_COLORS = ["#ff5ec4", "#22d8c8", "#ffd000", "#8a4dff", "#ff4848", "#38d048"];
function shinyColor(name) {
  let sum = 0;
  for (const letter of name) sum += letter.charCodeAt(0);
  return SHINY_COLORS[sum % SHINY_COLORS.length];
}

// 横から見たさかな。頭が左向き
function drawFish(name, x, y, size, mood, time, alpha, angle, target) {
  const g = target || ctx;  // かき先(ふつうは画面)
  const shiny = name.startsWith(SHINY_PREFIX);
  const plain = name.replace(SHINY_PREFIX, "").replace("大物の", "");
  let look = FISH_LOOKS[plain] || ["fish", "#80a0c0"];
  // 色ちがいは、もとと違うあざやかな色にする
  if (shiny) look = [look[0], shinyColor(plain)];
  const kind = look[0];
  const shadow = mood === "shadow";
  const color = shadow ? "#06183a" : look[1];
  const light = shadow ? color : "rgba(255,255,255,0.35)";
  const dark = shadow ? color : "rgba(0,0,0,0.28)";
  const flap = Math.sin(time / (mood === "angry" ? 60 : mood === "tired" ? 320 : 150)) * 8;

  g.save();
  g.translate(x, y);
  g.rotate(angle || 0);
  g.scale(size / 100, size / 100);
  g.globalAlpha = alpha;
  let eye = { x: -26, y: -7 };

  if (kind === "serpent") {
    for (let i = 7; i >= 1; i--) {
      oval(g, color, -30 + i * 13, Math.sin(time / 180 + i * 0.9) * 14, 16 - i, 17 - i);
    }
    oval(g, color, -34, 0, 24, 20);
    shape(g, "#ffd84a", [-34, -18, -24, -34, -18, -16]);
    eye = { x: -38, y: -6 };
  } else if (kind === "tako") {
    for (let i = -3; i <= 3; i++) stroke(g, color, 9, [i * 10, 8, i * 16 + flap, 34, i * 20 - flap, 50]);
    oval(g, color, 0, -10, 36, 34);
    oval(g, light, -16, -28, 9, 6);
    eye = { x: -12, y: -8 };
  } else if (kind === "kappa") {
    oval(g, color, 4, 18, 28, 24);
    oval(g, shadow ? color : "#c8a048", 22, 16, 14, 20);
    stroke(g, color, 9, [-10, 14, -34, 26 + flap]);
    stroke(g, color, 9, [4, 38, -6, 52 - flap]);
    stroke(g, color, 9, [16, 38, 26, 52 + flap]);
    oval(g, color, -10, -18, 26, 24);
    oval(g, shadow ? color : "#e8f8ff", -8, -42, 17, 6);
    shape(g, shadow ? color : "#e8b830", [-36, -14, -52, -6, -34, -2]);
    eye = { x: -20, y: -20 };
  } else if (kind === "jelly") {
    for (let i = -2; i <= 2; i++) {
      stroke(g, color, 5, [i * 13, 4, i * 13 + flap * 0.7, 26, i * 13 - flap * 0.5, 50]);
    }
    g.fillStyle = color;
    g.beginPath();
    g.arc(0, 6, 40, Math.PI, 0);
    g.fill();
    oval(g, light, -16, -18, 9, 6);
    eye = { x: -12, y: -8 };
  } else if (kind === "shrimp") {
    for (let i = 0; i < 5; i++) oval(g, color, -18 + i * 14, i * i * 1.6 - 4, 16 - i * 2, 18 - i * 2);
    shape(g, color, [42, 24, 60, 18 + flap, 54, 40]);
    stroke(g, color, 2, [-30, -14, -52, -34 + flap, -30, -46]);
    for (let i = 0; i < 4; i++) stroke(g, color, 3, [-16 + i * 12, 12, -20 + i * 12 + flap * 0.4, 28]);
    eye = { x: -26, y: -8 };
  } else if (kind === "seahorse") {
    stroke(g, color, 20, [0, -18, 10, 6, 0, 28]);
    stroke(g, color, 10, [0, 28, -4, 46, 12, 50, 16 + flap * 0.4, 38]);
    oval(g, color, -4, -30, 20, 17);
    stroke(g, color, 9, [-14, -28, -48, -20]);
    shape(g, color, [16, -8, 36, 2 + flap, 16, 18]);
    shape(g, color, [-8, -44, 4, -60, 10, -42]);
    eye = { x: -6, y: -34 };
  } else if (kind === "ray") {
    shape(g, color, [-50, 0, 0, -16, 16, -48 - flap, 30, -8, 44, 0, 30, 8, 16, 48 + flap, 0, 16]);
    stroke(g, color, 4, [40, 0, 68, flap, 82, -flap]);
    for (let i = 0; i < 6; i++) oval(g, light, -10 + (i * 17) % 40, -14 + (i * 11) % 28, 2.5);
    eye = { x: -30, y: -6 };
  } else if (kind === "whale") {
    shape(g, color, [30, 0, 62, -26 + flap, 54, 0, 62, 26 + flap]);
    oval(g, color, -6, 0, 50, 32);
    oval(g, shadow ? color : "#f8e8ff", -12, 17, 38, 13);
    if (!shadow) {
      ["#ff8080", "#ffd060", "#80e080", "#70c0ff"].forEach(function (band, i) {
        stroke(g, band, 3, [-4 + i * 9, -30 + i, 6 + i * 9, -6]);
      });
      stroke(g, "#d8f4ff", 3, [-24, -34, -30, -50 - flap * 0.5, -40, -46]);
      stroke(g, "#d8f4ff", 3, [-24, -34, -18, -52 + flap * 0.5, -8, -48]);
    }
    eye = { x: -34, y: -4 };
  } else {
    // ふつうの魚と、ほそ長い魚
    const long = kind === "long";
    const height = long ? 19 : 29;
    shape(g, color, [34, 0, 62, -22 + flap, 54, 0, 62, 22 + flap]);
    shape(g, color, [-10, -height + 2, 14, -height - 16, 22, -height + 6]);
    oval(g, color, 0, 0, long ? 52 : 46, height);
    oval(g, light, -2, height * 0.45, long ? 38 : 30, height * 0.35);
    stroke(g, dark, 3, [-14, -height * 0.6, -8, 0, -14, height * 0.6]);
    shape(g, dark, [-4, 6, 18, 14 + flap * 0.6, 14, 2]);
    for (let i = 0; i < 6; i++) oval(g, dark, 4 + (i % 3) * 11, -height * 0.45 + Math.floor(i / 3) * 9, 2.5);
    // ひげ
    if (long) {
      stroke(g, color, 2.5, [-44, 6, -60, 14 + flap * 0.5, -62, 26]);
      stroke(g, color, 2.5, [-38, 10, -48, 22, -44, 32 - flap * 0.5]);
    }
    eye = { x: long ? -32 : -26, y: -7 };
  }

  if (!shadow) drawFishFace(eye, mood, kind, g);
  g.restore();
  // 色ちがいのキラキラ(かげのときは出さない)
  if (shiny && !shadow) {
    for (let i = 0; i < 4; i++) {
      const sx = x + Math.cos(time / 300 + i * 1.6) * size * 0.55;
      const sy = y + Math.sin(time / 260 + i * 2.1) * size * 0.3;
      const r = 2 + Math.abs(Math.sin(time / 180 + i)) * 4;
      shape(g, "#fff8b0", [sx, sy - r, sx + r * 0.3, sy, sx, sy + r, sx - r * 0.3, sy]);
      shape(g, "#fff8b0", [sx - r, sy, sx, sy - r * 0.3, sx + r, sy, sx, sy + r * 0.3]);
    }
  }
}

// さかなの目と口
function drawFishFace(eye, mood, kind, target) {
  const g = target || ctx;  // かき先(ふつうは画面)
  const x = eye.x;
  const y = eye.y;
  if (mood === "hurt") {
    stroke(g, "#111", 3, [x - 7, y - 6, x + 3, y, x - 7, y + 6]);
  } else if (mood === "happy") {
    stroke(g, "#111", 3, [x - 7, y + 3, x, y - 5, x + 7, y + 3]);
  } else {
    oval(g, "#fff", x, y, 9);
    oval(g, "#111", x - 2, y + (mood === "tired" ? 2 : 0), 4.5);
    oval(g, "#fff", x - 3, y - 2, 1.5);
    if (mood === "angry") stroke(g, "#111", 4, [x - 10, y - 14, x + 9, y - 7]);
    if (mood === "tired") box(g, "rgba(0,0,0,0.6)", x - 9, y - 9, 18, 7);
  }
  if (kind === "fish" || kind === "long") {
    stroke(g, "#401820", 3, mood === "angry" || mood === "hurt" ? [-46, 9, -38, 5, -32, 10] : [-45, 6, -38, 10, -32, 7]);
  }
}

// 水しぶき・きらきら・数字
function drawFishingEffects(fish, time, now) {
  const passed = now - fishing.changed;

  if (fishing.phase === "caught") {
    // 水しぶき
    if (passed < 800) {
      for (let i = 0; i < 14; i++) {
        const rate = passed / 800;
        const x = 290 + (i - 7) * 13 * rate;
        const y = WATER_Y - Math.sin(rate * Math.PI) * (30 + (i % 4) * 14);
        oval(ctx, "rgba(220,245,255," + (1 - rate) + ")", x, y, 4);
      }
    }
    for (let i = 0; i < 8; i++) {
      const spin = i / 8 * Math.PI * 2 + time / 900;
      drawCrystal(ctx, (fishing.treasure ? 240 : fish.x) + Math.cos(spin) * 90, (fishing.treasure ? 70 : fish.y) + Math.sin(spin) * 46, 5, "#ffe880");
    }
    if (fishing.treasure) {
      drawChest(ctx, 224, 56 - Math.min(1, passed / 400) * 10);
    } else if (passed > 500) {
      label(ctx, fishing.fish.name + "　" + fishing.size + "cm", VIEW_W / 2, 160, 24, "#ffe27a", "center");
    }
  }

  if (fishing.phase === "fight") {
    label(ctx, fishing.fish.name, fish.x, fish.y - fish.size * 0.62 - 10, 13, "#fff", "center");
    if (fishing.rushing) label(ctx, "！！", fish.x + fish.size * 0.5, fish.y - fish.size * 0.4, 24, "#ff7060", "center");
  }

  // 浮かぶ数字
  fishing.popups = fishing.popups.filter(function (p) { return now - p.start < 900; });
  for (const p of fishing.popups) {
    label(ctx, p.text, fish.x, fish.y - 20 - (now - p.start) / 20, 28, p.color, "center");
  }
}

// 下の2本のゲージ(さかなの元気・糸の張りぐあい)
function drawFishingGauges(now) {
  box(ctx, "rgba(15,15,45,0.9)", 60, 276, 360, 68);
  ctx.strokeStyle = "#8c8ce0";
  ctx.lineWidth = 2;
  ctx.strokeRect(60, 276, 360, 68);

  const left = Math.max(0, Math.ceil(fishing.timeLeft));
  label(ctx, "のこり " + left + "秒", 240, 262, 16, left <= 8 ? "#ff8080" : "#fff", "center");
  label(ctx, "さかなの元気", 72, 293, 12);
  drawBar(176, 290, 232, fishing.stamina / fishing.maxStamina, "#ff6a6a");

  const danger = fishing.tension > 70;
  const color = danger ? (Math.floor(now / 160) % 2 ? "#ff3030" : "#ffa0a0") : fishing.tension > 45 ? "#ffd84a" : "#6ae07a";
  label(ctx, danger ? "糸が切れそう！" : "糸の張りぐあい", 72, 325, 12, danger ? "#ff9090" : "#fff");
  drawBar(176, 322, 232, fishing.tension / 100, color);
  box(ctx, "#fff", 176 + 232 * 0.7, 319, 2, 12);  // ここから右は危ない
}
