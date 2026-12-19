// ===== 侍の一騎打ちの絵 =====
// 体の形(姿勢)を数で持ち、目標の姿勢へ少しずつ近づけると、なめらかに動く。

const GROUND = 262;   // 地面の高さ

// 姿勢: hx,hy=手の位置(前が+) a=刀の角度(0=前、-90=上) lean=前かがみ low=腰を落とす front,back=足の位置
function pose(hx, hy, a, lean, low, front, back) {
  return { hx: hx, hy: hy, a: a, lean: lean, low: low, front: front, back: back };
}
const POSES = {
  stance:  pose(18, -58, -28, 2, 4, 17, -17),
  guard:   pose(20, -58, -86, -4, 9, 14, -22),
  stun:    pose(6, -42, 68, -13, 6, 8, -20),
  zanshin: pose(28, -46, 32, 7, 10, 26, -20),
  beaten:  pose(12, -30, 80, 12, 30, 18, -22),
  lock:    pose(30, -64, -62, 13, 10, 28, -26),
  kesa:     { ready: pose(-4, -100, -132, -6, 2, 8, -18),  after: pose(30, -44, 42, 14, 12, 30, -22) },
  gyaku:    { ready: pose(-2, -44, 146, 6, 10, 16, -20),   after: pose(20, -88, -56, 2, 4, 24, -18) },
  karatake: { ready: pose(2, -112, -106, -9, 0, 6, -16),   after: pose(32, -40, 46, 18, 18, 32, -24) },
  tsuki:    { ready: pose(-14, -64, -3, -8, 12, 6, -26),   after: pose(46, -66, 0, 18, 14, 40, -28) },
  kasumi:    { stance: pose(2, -90, -3, -3, 14, 22, -24), ready: pose(-16, -88, -12, -6, 16, 14, -24), after: pose(42, -52, 24, 16, 14, 40, -30) },
  dou:      { ready: pose(-16, -56, 176, -4, 10, 14, -18), after: pose(30, -50, -4, 8, 14, 22, -30) },
  nidan:     { ready: pose(-6, -58, 2, -2, 10, 20, -24),    after: pose(48, -58, 4, 17, 14, 42, -28) },
  sandan:    { ready: pose(-20, -74, -6, -10, 12, 4, -26),  after: pose(50, -76, -8, 24, 18, 50, -34) },
  ichimonji: { ready: pose(-20, -64, 184, -8, 12, 12, -22), after: pose(38, -64, 2, 12, 12, 34, -26) },
  tsubame:   { ready: pose(36, -36, 62, 16, 18, 32, -22),   after: pose(14, -98, -102, -4, 2, 20, -18) },
  ougi:      { ready: pose(-18, -40, 168, 18, 26, 28, -32),  after: pose(46, -76, -28, 20, 12, 48, -34) },
  nuki:      { ready: pose(-10, -46, 166, 6, 20, 16, -24),  after: pose(40, -44, 6, 20, 22, 36, -30) },
  issen:     { ready: pose(-12, -42, 162, 14, 24, 24, -28), after: pose(44, -74, -24, 16, 10, 46, -32) }
};

function targetPose(f) {
  if (winner !== null) return f.side === winner ? POSES.zanshin : POSES.beaten;
  if (lock) return POSES.lock;
  if (f.state === "windup") return POSES[f.form].ready;
  if (f.state === "recover") return POSES[f.form].after;
  if (f.state === "stun") return POSES.stun;
  if (isKasumi(f)) return POSES.kasumi.stance;
  if (f.guardTime > 0) return POSES.guard;
  return POSES.stance;
}

// 今の姿勢を、目標へ近づける(切るときは速く)
function animate(f, dt) {
  const goalPose = targetPose(f);
  const rate = f.state === "recover" ? 34 : f.state === "windup" ? 17 : winner !== null ? 5 : 12;
  const t = 1 - Math.exp(-rate * dt);
  if (!f.body) f.body = Object.assign({}, POSES.stance);
  for (const key in goalPose) f.body[key] += (goalPose[key] - f.body[key]) * t;

  // 刀の通ったあと(残像)を覚える
  const hand = { x: f.x + f.face * f.body.hx, y: GROUND + f.body.hy };
  const angle = f.body.a * Math.PI / 180;
  const tip = { x: hand.x + f.face * Math.cos(angle) * f.sword.length, y: hand.y + Math.sin(angle) * f.sword.length };
  const mid = { x: (hand.x + tip.x) / 2, y: (hand.y + tip.y) / 2 };
  f.trail = (f.trail || []).filter(function (p) { p.age += dt; return p.age < 0.14; });
  if (f.state === "recover") f.trail.push({ tip: tip, mid: mid, age: 0 });
}

// ----- かく道具 -----
function line(color, width, points) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(points[0], points[1]);
  for (let i = 2; i < points.length; i += 2) ctx.lineTo(points[i], points[i + 1]);
  ctx.stroke();
}
function fill(color, points) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(points[0], points[1]);
  for (let i = 2; i < points.length; i += 2) ctx.lineTo(points[i], points[i + 1]);
  ctx.closePath();
  ctx.fill();
}
function circle(color, x, y, r) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}
function box(color, x, y, w, h) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}
function text(value, x, y, size, color) {
  ctx.font = "900 " + size + "px 'Yu Mincho', 'Hiragino Mincho ProN', serif";
  ctx.textAlign = "center";
  ctx.lineJoin = "round";
  ctx.lineWidth = Math.max(4, size / 8);
  ctx.strokeStyle = "#180810";
  ctx.strokeText(value, x, y);
  ctx.fillStyle = color || "#fff";
  ctx.fillText(value, x, y);
}

// ----- 背景(画面より広くかいて、寄ったりゆれたりしても、すきまが出ないようにする) -----
function drawBackground(time) {
  const sky = ctx.createLinearGradient(0, 0, 0, 230);
  if (serious) {
    sky.addColorStop(0, "#03030a");
    sky.addColorStop(1, "#24365c");
  } else {
    sky.addColorStop(0, "#3a2454");
    sky.addColorStop(0.6, "#b05868");
    sky.addColorStop(1, "#ffa860");
  }
  box(sky, -80, -80, 640, 310);

  if (serious) {
    for (let i = 0; i < 40; i++) circle("rgba(255,255,255," + (0.3 + 0.3 * Math.sin(time * 2 + i)) + ")", (i * 97) % 480, (i * 53) % 130, 1);
    circle("rgba(200,220,255,0.08)", 240, 108, 96);
    circle("rgba(200,220,255,0.14)", 240, 108, 74);
    circle("#e6edff", 240, 108, 58);
    circle("#cfd8f4", 222, 92, 11);
    circle("#cfd8f4", 262, 124, 7);
  } else {
    circle("rgba(255,230,160,0.3)", 350, 140, 52);
    circle("#ffe8a0", 350, 140, 36);
  }
  // 雲
  for (let i = 0; i < 4; i++) {
    const x = (i * 170 + time * (6 + i * 2)) % 700 - 110;
    box(serious ? "rgba(20,28,56,0.75)" : "rgba(90,40,80,0.45)", x, 70 + i * 23, 120, 5);
    box(serious ? "rgba(20,28,56,0.55)" : "rgba(90,40,80,0.3)", x + 30, 77 + i * 23, 130, 3);
  }
  // 遠くの山と、五重の塔
  const far = serious ? "#10152a" : "#50305a";
  fill(far, [-80, 230, 70, 138, 190, 230]);
  fill(far, [260, 230, 420, 150, 560, 230]);
  for (let i = 0; i < 4; i++) fill(far, [398 - 24 + i * 3, 182 - i * 17, 398, 170 - i * 17, 398 + 24 - i * 3, 182 - i * 17]);
  box(far, 388, 130, 20, 60);
  line(far, 2, [398, 118, 398, 96]);

  // 地面
  box(serious ? "#10181c" : "#4c6030", -80, 230, 640, 180);
  box(serious ? "#1a2428" : "#9c7c50", -80, 248, 640, 32);
}

// 手前のすすきと、舞う葉
function drawFront(time) {
  for (let i = 0; i < 46; i++) {
    const x = i * 13 - 50;
    const sway = Math.sin(time * 1.8 + i * 0.6) * 8 - 3;
    const height = 18 + (i % 5) * 6 + (x < 60 || x > 420 ? 18 : 0);
    line(serious ? "#222c34" : "#384820", 2.5, [x, 328, x + sway * 0.4, 328 - height * 0.6, x + sway, 328 - height]);
  }
  for (let i = 0; i < 20; i++) {
    const x = 520 - (i * 67 + time * (60 + i % 4 * 25)) % 580;
    const y = 60 + (i * 43) % 220 + Math.sin(time * 3 + i) * 12;
    const turn = Math.sin(time * 6 + i) * 3.5;
    line(serious ? "#8a7450" : "#ffc4d4", 2.5, [x, y, x + 4, y + turn]);
  }
}

// ----- 侍 -----
// 武将の兜(x, y は頭のまんなか、face は向き)
function drawHelmet(helmet, x, y, face, color) {
  const main = color(helmet.color);
  const gold = color("#f0c030");
  const p = function (points) {  // 頭からの位置で点をならべる(前が+)
    return points.map(function (v, i) { return i % 2 === 0 ? x + v * face : y + v; });
  };
  if (helmet.crest === "eboshi") {
    // 将軍の烏帽子
    fill(main, p([-13, -7, -15, -30, -6, -38, 2, -32, 8, -20, 13, -7]));
    line(gold, 2, p([-13, -7, 13, -7]));
    return;
  }
  if (helmet.crest === "hood") {
    // 白い頭巾
    fill(main, p([-15, 8, -16, -8, -8, -17, 4, -17, 13, -8, 3, -6, -5, 0, -6, 12]));
    return;
  }
  // 鉢(丸い部分)と、首を守る板
  fill(main, p([-14, -4, -12, -13, -5, -19, 4, -19, 11, -13, 14, -4]));
  fill(main, p([-13, -5, -20, 8, -10, 6, -7, -4]));
  line(gold, 2, p([-13, -5, 15, -5]));
  if (helmet.crest === "moon") line(gold, 4, p([-14, -30, -4, -20, 6, -18, 16, -22, 22, -34]));
  if (helmet.crest === "horns") { line(gold, 3, p([2, -18, -8, -34])); line(gold, 3, p([6, -18, 16, -34])); }
  if (helmet.crest === "antler") { line(gold, 3, p([2, -18, -6, -28, -16, -34])); line(gold, 2.5, p([-6, -28, -4, -38])); line(gold, 3, p([7, -18, 14, -28, 24, -34])); line(gold, 2.5, p([14, -28, 12, -38])); }
  if (helmet.crest === "plate") fill(gold, p([1, -17, 4, -31, 13, -31, 11, -16]));
  if (helmet.crest === "sun") for (let i = 0; i < 7; i++) { const a = Math.PI * (0.12 + i * 0.127); line(gold, 2, p([Math.cos(a) * 14, -6 - Math.sin(a) * 14, Math.cos(a) * 30, -6 - Math.sin(a) * 30])); }
  if (helmet.crest === "mane") { for (let i = 0; i < 6; i++) line(color("#f8f4ec"), 4, p([-4 - i, -17 + i * 2, -18 - i * 2, -16 + i * 6])); line(gold, 3, p([2, -18, -4, -30])); line(gold, 3, p([7, -18, 15, -30])); }
}

function drawFighter(f, time, dark) {
  const d = f.face;
  const b = f.body || POSES.stance;
  const breathe = Math.sin(time * (serious ? 3.4 : 2.2) + f.side * 2) * 1.2;
  const walking = f.state === "ready" && f.guardTime === 0 && f.moving;
  const step = walking ? Math.sin(time * 15) * 7 : 0;
  const X = function (x) { return f.x + d * x; };
  const Y = function (y) { return GROUND + y; };
  const color = function (c) { return dark ? "#060308" : c; };

  const hip = { x: b.lean * 0.35, y: -42 + b.low * 0.55 };
  const neck = { x: b.lean, y: -78 + b.low * 0.8 + breathe * 0.6 };
  const head = { x: neck.x + b.lean * 0.15 + 1, y: neck.y - 15 };

  // 長い影
  ctx.fillStyle = "rgba(0,0,0,0.3)";
  ctx.beginPath();
  ctx.ellipse(f.x, GROUND + 3, 34, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  // 足とはかま
  for (const foot of [b.back - step, b.front + step]) {
    fill(color("#2c2438"), [X(hip.x - 9), Y(hip.y), X(hip.x + 9), Y(hip.y), X(foot + 10), Y(-6), X(foot - 10), Y(-6)]);
    line(color("#181420"), 6, [X(foot - 3), Y(-4), X(foot + 7), Y(-2)]);
  }
  // 腰の鞘
  line(color("#3a2418"), 6, [X(hip.x + 4), Y(hip.y - 6), X(hip.x - 34), Y(hip.y + 12)]);
  // 着物と、肩衣
  fill(color(f.color), [X(hip.x - 12), Y(hip.y + 2), X(neck.x - 17), Y(neck.y + 3), X(neck.x), Y(neck.y - 4), X(neck.x + 15), Y(neck.y + 3), X(hip.x + 12), Y(hip.y + 2)]);
  fill(color(f.shade), [X(hip.x - 12), Y(hip.y + 2), X(neck.x - 17), Y(neck.y + 3), X(neck.x - 6), Y(neck.y), X(hip.x - 2), Y(hip.y + 2)]);
  line(color("#efe6d4"), 3, [X(neck.x - 6), Y(neck.y), X(neck.x + 2), Y(neck.y + 16), X(neck.x + 8), Y(neck.y)]);
  line(color("#181420"), 5, [X(hip.x - 12), Y(hip.y), X(hip.x + 12), Y(hip.y)]);

  // 頭。はちまきの先は、風になびく
  circle(color("#f2c896"), X(head.x), Y(head.y), 12);
  circle(color("#221a26"), X(head.x - 3), Y(head.y - 7), 10.5);
  line(color("#221a26"), 6, [X(head.x - 8), Y(head.y - 14), X(head.x + 3), Y(head.y - 19)]);
  if (!f.helmet) line(color(f.color), 3.5, [X(head.x - 11), Y(head.y - 5), X(head.x + 11), Y(head.y - 5)]);
  if (f.helmet) drawHelmet(f.helmet, X(head.x), Y(head.y), f.face, color);
  const flutter = Math.sin(time * 9 + f.side) * 4;
  if (!f.helmet) line(color(f.color), 2.5, [X(head.x - 11), Y(head.y - 5), X(head.x - 23), Y(head.y - 3 + flutter), X(head.x - 33), Y(head.y + flutter * 1.6)]);
  if (!dark) {
    // 目とまゆ(よろけたら、目をつぶる)
    if (f.state === "stun" || (winner !== null && f.side !== winner)) {
      line("#201018", 2, [X(head.x + 3), Y(head.y), X(head.x + 9), Y(head.y + 1)]);
    } else {
      circle("#201018", X(head.x + 6), Y(head.y + 1), 1.8);
      line("#201018", 2, [X(head.x + 2), Y(head.y - 4), X(head.x + 10), Y(head.y - (serious ? 1 : 2.5))]);
    }
  }

  // 腕と刀
  const hand = { x: X(b.hx), y: Y(b.hy + breathe) };
  const dropped = winner !== null && f.side !== winner && b.low > 18;
  const shoulder = { x: X(neck.x), y: Y(neck.y + 8) };
  const elbow = { x: (shoulder.x + hand.x) / 2 - d * 4, y: (shoulder.y + hand.y) / 2 + 9 };
  if (dropped) {
    line(color(f.color), 9, [shoulder.x, shoulder.y, X(neck.x + 8), Y(-42), X(20), Y(-24)]);
    line(color(f.sword.color), 3.5, [X(22), Y(-1), X(22 + f.sword.length), Y(-3)]);
    return;
  }
  line(color(f.shade), 10, [shoulder.x - d * 6, shoulder.y, elbow.x - d * 4, elbow.y, hand.x - d * 4, hand.y + 2]);
  const angle = b.a * Math.PI / 180;
  const ax = d * Math.cos(angle);
  const ay = Math.sin(angle);
  line(color("#2a1a12"), 5.5, [hand.x - ax * 15, hand.y - ay * 15, hand.x + ax * 3, hand.y + ay * 3]);
  line(color("#d8a840"), 3, [hand.x + ax * 5 - ay * 6, hand.y + ay * 5 + ax * 6, hand.x + ax * 5 + ay * 6, hand.y + ay * 5 - ax * 6]);
  const length = f.sword.length;
  line(color("#8890a8"), 4.5, [hand.x + ax * 6, hand.y + ay * 6, hand.x + ax * length, hand.y + ay * length]);
  line(color(f.sword.color), 2, [hand.x + ax * 7, hand.y + ay * 7, hand.x + ax * (length - 2), hand.y + ay * (length - 2)]);
  // 刃を走る光
  if (!dark && serious) {
    const at = (time * 0.9 + f.side * 0.5) % 2;
    if (at < 1) circle("#fff", hand.x + ax * (8 + at * (length - 10)), hand.y + ay * (8 + at * (length - 10)), 2.2);
  }
  line(color(f.color), 9, [shoulder.x, shoulder.y, elbow.x, elbow.y, hand.x, hand.y]);
  circle(color("#f2c896"), hand.x, hand.y, 4.5);
}

// 霞:侍のまわりに、うすい霧がただよう
function drawMist(f, time, strength) {
  for (let i = 0; i < 9; i++) {
    const drift = Math.sin(time * 1.7 + i * 2.1) * 14;
    ctx.fillStyle = "rgba(225,235,255," + (strength * (0.1 + (i % 3) * 0.04)).toFixed(2) + ")";
    ctx.beginPath();
    ctx.ellipse(f.x + (i - 4) * 9 + drift, GROUND - 8 - (i * 23) % 92, 30 + (i % 4) * 7, 9, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

// 刀の残像
function drawTrail(f) {
  const trail = f.trail || [];
  for (let i = 1; i < trail.length; i++) {
    const a = trail[i - 1];
    const b = trail[i];
    const alpha = 0.75 * (1 - a.age / 0.14);
    fill("rgba(235,245,255," + alpha.toFixed(2) + ")", [a.mid.x, a.mid.y, a.tip.x, a.tip.y, b.tip.x, b.tip.y, b.mid.x, b.mid.y]);
  }
}

// ----- 画面全体 -----
function draw(time) {
  ctx.setTransform(canvas.width / 480, 0, 0, canvas.height / 320, 0, 0);
  if (mode === null) {
    drawBackground(time);
    drawFront(time);
    text("侍の一騎打ち", 240, 120, 52, "#ffe8a0");
    text(message, 240, 180, 20);
    return;
  }
  // 決着の瞬間は、影絵になる
  const shadow = winner !== null && endTime < 1.1;

  ctx.save();
  // 間合いが詰まるほど、寄る
  ctx.translate(view.x, GROUND - 40);
  ctx.scale(view.zoom, view.zoom);
  ctx.translate(-view.x, -(GROUND - 40));
  if (shake > 0) ctx.translate((Math.random() - 0.5) * shake * 30, (Math.random() - 0.5) * shake * 30);

  if (shadow) {
    box("#f4ead4", -80, -80, 640, 480);
    circle("#c8342c", 240, 122, 74);
    box("#060308", -80, GROUND + 2, 640, 120);
  } else {
    drawBackground(time);
    drawStuckSwords();  // 義輝との勝負では、地面に名刀が刺さっている
  }
  fighters.forEach(function (f) {
    const attacking = f.form === "kasumi" && f.state === "windup";
    // 霞斬りの構え中は、体がかすんで見えにくい
    ctx.globalAlpha = attacking && !shadow ? 0.4 : 1;
    drawFighter(f, time, shadow);
    ctx.globalAlpha = 1;
    if (!shadow && (attacking || isKasumi(f))) drawMist(f, time, attacking ? 1.6 : 1);
  });
  if (!shadow) fighters.forEach(drawTrail);

  // 火花と土けむり
  for (const p of particles) {
    ctx.globalAlpha = Math.max(0, Math.min(1, p.life / p.max * 1.5));
    if (p.kind === "spark") line("#ffe890", 2.2, [p.x, p.y, p.x - p.vx * 0.03, p.y - p.vy * 0.03]);
    else circle(serious ? "#66747c" : "#d8bc90", p.x, p.y, 3 + (1 - p.life / p.max) * 7);
    ctx.globalAlpha = 1;
  }
  if (!shadow) drawFront(time);
  drawCut();
  ctx.restore();

  // まわりを暗くして、まん中に目が行くようにする
  const near = Math.max(0, 1 - Math.abs(fighters[0].x - fighters[1].x) / 220);
  const dim = ctx.createRadialGradient(240, 180, 150 - (serious ? near * 60 : 0), 240, 180, 330);
  dim.addColorStop(0, "rgba(0,0,0,0)");
  dim.addColorStop(1, "rgba(0,0,0," + (serious ? 0.55 + near * 0.3 : 0.25) + ")");
  box(dim, 0, 0, 480, 320);

  drawHud(time);
}

function drawHud(time) {
  // 真剣勝負は、映画のような黒い帯
  if (serious) {
    box("#000", 0, 0, 480, 22);
    box("#000", 0, 298, 480, 22);
  }
  const top = serious ? 22 : 0;
  fighters.forEach(function (f, i) {
    const left = i === 0 ? 20 : 340;
    text(fighterName(i), left + 60, top + 24, mode === "rush" && i === 1 ? 14 : 17, i === 0 ? "#ffc0b0" : "#c0d8ff");
    for (let n = 0; n < goal(); n++) {
      const x = left + 60 + (n - (goal() - 1) / 2) * 28;
      circle("rgba(0,0,0,0.55)", x, top + 42, 9);
      if (n < f.points) circle("#ffd840", x, top + 42, 7);
    }
    box("rgba(0,0,0,0.55)", left + 8, top + 57, 104, 7);
    box(f.poise < 2 ? "#ff7060" : "#80e0ff", left + 9, top + 58, 102 * Math.max(0, f.poise) / poiseMax(f), 5);
    text(f.sword.name, left + 60, top + 82, 13, f.sword.color);
    text("構え", i === 0 ? left + 130 : left - 18, top + 65, 12, "#c8f0ff");
    // つばぜり合い中は、そのメーターと重ならないように、かくす
    if (!lock) drawKi(f, i, time);
  });

  // 型の名前
  fighters.forEach(function (f, i) {
    if (winner === null && !cutShowing() && f.form !== "ougi" && (f.state === "windup" || f.state === "recover")) {
      text(FORMS[f.form].name, i === 0 ? 84 : 396, 116, 24, i === 0 ? "#ffd0c0" : "#d0e4ff");
    }
    if (winner === null && !cutShowing() && isKasumi(f)) text("霞の構え", i === 0 ? 84 : 396, 116, 24, "#e0ecff");
  });

  // 奥義の構え:画面が暗くなり、文字が出る
  fighters.forEach(function (f, i) {
    if (winner === null && f.state === "windup" && f.form === "ougi") {
      box("rgba(10,0,20,0.4)", 0, 90, 480, 210);
      box(f.color, 0, 138, 480, 4);
      box(f.color, 0, 186, 480, 4);
      text("奥義・天翔一閃", i === 0 ? 180 : 300, 174, 34, "#ffe27a");
    }
  });
  // 相手の紹介
  if (banner) {
    box("rgba(10,4,16,0.82)", 0, 120, 480, 92);
    text(banner.title, 240, 162, 28, "#ffe8a0");
    text(banner.sub, 240, 196, 15, "#ffffff");
  }
  // 勝負のふりかえり
  if (winner !== null && endTime > 1.4) {
    text("はじき " + stats.parry + "　見切り " + stats.mikiri + "　奥義 " + stats.ougi, 240, 166, 17, "#ffffff");
    if (lastReward > 0) text("小判 ＋" + lastReward, 240, 190, 18, "#ffe27a");
  }

  // つばぜり合いのメーター
  if (lock) {
    const total = lock.power[0] + lock.power[1] + 8;
    const share = (lock.power[0] + 4) / total;
    text("つばぜり合い！　「きる」を連打！", 240, 270, 20, "#fff0a0");
    box("#180810", 118, 278, 244, 16);
    box("#d8483c", 120, 280, 240 * share, 12);
    box("#3c6cd0", 120 + 240 * share, 280, 240 * (1 - share), 12);
    box("#fff", 119 + 240 * share, 275, 3, 22);
  }

  // 決まった型の名前
  if (cutShowing()) {
    text(FORMS[cut.form].name, 240, 244, 30 + Math.max(0, 0.15 - cut.age) * 160, CUTS[cut.form].color);
  }
  if (flash > 0) box("rgba(255,255,255," + Math.min(1, flash).toFixed(2) + ")", 0, 0, 480, 320);

  if (message && !(winner !== null && endTime < 1.1)) {
    const high = cutShowing();
    text(message, 240, winner !== null || high ? 104 : 150, winner !== null ? 36 : high ? 36 : bigWord(message) ? 58 : 30, "#ffe8a0");
  }
}

// 型の演出が出ている間かどうか
function cutShowing() {
  return !!cut && cut.age < CUT_TIME;
}

// 奥義のゲージ:画面の下の左右に、大きく出す
function drawKi(f, i, time) {
  const width = 170;
  const x = i === 0 ? 14 : 480 - 14 - width;
  const y = serious ? 272 : 290;
  const full = f.ki >= 100;
  const blink = Math.sin(time * 10) > 0;
  box("rgba(10,4,16,0.85)", x - 4, y - 4, width + 8, 28);
  box(full ? "#ffe27a" : "#a08060", x - 2, y - 2, width + 4, 24);
  box("#281828", x, y, width, 20);
  box(full ? (blink ? "#ffd020" : "#ff7818") : "#d86820", x, y, width * f.ki / 100, 20);
  text(full ? "奥義が出せる！" : "奥義  " + Math.floor(f.ki) + "%", x + width / 2, y + 16, 16, "#ffffff");
}

function bigWord(value) {
  return value === "いざ" || value === "尋常に" || value === "勝負！" || value.endsWith("一本！");
}
