// ===== ラムねっちんのビー玉キャッチ =====
// 60秒のあいだに、落ちてくるビー玉を集めるミニゲーム。
// 続けて取るとコンボ。10コンボで「しゅわしゅわタイム」(点が2倍・かみなりも平気)。

const canvas = document.getElementById("screen");
const c = canvas.getContext("2d");

const TIME_LIMIT = 60;     // 遊ぶ時間(秒)
const SPEED = 320;         // ラムねっちんの速さ
const FEVER_COMBO = 10;    // しゅわしゅわタイムになるコンボ数
const FEVER_TIME = 7;      // しゅわしゅわタイムの長さ(秒)
const BEST_KEY = "hikari-ramune-best";

let playing = false;
let x, score, combo, lives, timeLeft, fever, things, popups, spawnWait, message;
const held = { left: false, right: false };

function best() {
  return Number(localStorage.getItem(BEST_KEY)) || 0;
}

function reset() {
  x = 240;
  score = 0;
  combo = 0;
  lives = 3;
  timeLeft = TIME_LIMIT;
  fever = 0;
  things = [];
  popups = [];
  spawnWait = 0;
}

function start() {
  if (playing) return;
  reset();
  playing = true;
}

function finish() {
  playing = false;
  const isNew = score > best();
  if (isNew) localStorage.setItem(BEST_KEY, score);
  message = (lives > 0 ? "時間いっぱい！" : "びっくりして目が回った〜") + (isNew ? "　★新記録！" : "");
}

// 上から、ビー玉・金のビー玉・かみなり雲のどれかを落とす
function spawn() {
  const r = Math.random();
  const type = r < 0.22 ? "cloud" : r < 0.29 ? "gold" : "marble";
  const speed = 130 + (TIME_LIMIT - timeLeft) * 3 + Math.random() * 60;  // だんだん速くなる
  things.push({ type: type, x: 30 + Math.random() * 420, y: -20, speed: speed,
                color: "hsl(" + Math.floor(Math.random() * 360) + ",80%,65%)" });
}

// 当たったときの処理
function hit(thing) {
  if (thing.type === "cloud") {
    if (fever > 0) return;  // しゅわしゅわタイムは平気
    lives--;
    combo = 0;
    popups.push({ text: "ビリッ！", x: x, y: 380, life: 0.8 });
    return;
  }
  combo++;
  const point = (thing.type === "gold" ? 50 : 10) * (fever > 0 ? 2 : 1) + combo;
  score += point;
  popups.push({ text: "+" + point, x: thing.x, y: 390, life: 0.8 });
  if (combo % FEVER_COMBO === 0) fever = FEVER_TIME;
}

function update(dt) {
  if (held.left) x -= SPEED * dt;
  if (held.right) x += SPEED * dt;
  x = Math.max(30, Math.min(450, x));

  timeLeft -= dt;
  fever = Math.max(0, fever - dt);
  spawnWait -= dt;
  if (spawnWait <= 0) {
    spawn();
    spawnWait = fever > 0 ? 0.2 : 0.5;
  }

  for (const thing of things) {
    thing.y += thing.speed * dt;
    if (!thing.done && thing.y > 385 && thing.y < 440 && Math.abs(thing.x - x) < 38) {
      thing.done = true;
      hit(thing);
    } else if (!thing.done && thing.y > 500) {
      thing.done = true;
      if (thing.type !== "cloud") combo = 0;  // ビー玉を落とすと、コンボが切れる
    }
  }
  things = things.filter(function (thing) { return !thing.done; });
  for (const popup of popups) {
    popup.y -= 50 * dt;
    popup.life -= dt;
  }
  popups = popups.filter(function (p) { return p.life > 0; });

  if (timeLeft <= 0 || lives <= 0) finish();
}

// ----- ここから絵 -----
function circle(px, py, r, color) {
  c.fillStyle = color;
  c.beginPath();
  c.arc(px, py, r, 0, Math.PI * 2);
  c.fill();
}

function text(words, px, py, size, color) {
  c.font = "bold " + size + "px sans-serif";
  c.textAlign = "center";
  c.lineWidth = 4;
  c.strokeStyle = "#123";
  c.strokeText(words, px, py);
  c.fillStyle = color;
  c.fillText(words, px, py);
}

// ラムねっちん:ラムネのびんに、顔と手足
function drawRamunetchin(px, py) {
  circle(px, py + 46, 26, "rgba(0,0,0,0.2)");
  c.fillStyle = fever > 0 ? "hsl(" + (performance.now() / 5 % 360) + ",90%,75%)" : "#8fe0e8";
  c.beginPath();
  c.roundRect(px - 24, py - 8, 48, 52, 16);  // 胴
  c.roundRect(px - 12, py - 34, 24, 34, 8);  // 首
  c.fill();
  c.fillStyle = "#2a7ad0";
  c.fillRect(px - 14, py - 40, 28, 9);       // ふた
  circle(px, py - 16, 8, "#e8ffff");         // 首のビー玉
  for (const side of [-1, 1]) {
    circle(px + side * 9, py + 14, 3.5, "#123");      // 目
    circle(px + side * 15, py + 22, 3.5, "#ffa0b0");  // ほっぺ
    circle(px + side * 29, py + 18, 6, "#8fe0e8");    // 手
    circle(px + side * 12, py + 45, 6, "#2a7ad0");    // 足
  }
  c.strokeStyle = "#123";
  c.lineWidth = 2;
  c.beginPath();
  c.arc(px, py + 20, 6, 0.1, Math.PI - 0.1);  // 口
  c.stroke();
}

function draw(time) {
  const sky = c.createLinearGradient(0, 0, 0, 480);
  sky.addColorStop(0, fever > 0 ? "#6040c0" : "#3090e0");
  sky.addColorStop(1, "#c0f0ff");
  c.fillStyle = sky;
  c.fillRect(0, 0, 480, 480);
  // あわ
  for (let i = 0; i < 25; i++) {
    const y = 480 - (time / (15 + i % 7 * 4) + i * 97) % 500;
    circle((i * 137) % 480, y, 2 + i % 4, "rgba(255,255,255,0.4)");
  }
  c.fillStyle = "#e8d090";
  c.fillRect(0, 450, 480, 30);

  for (const thing of things) {
    if (thing.type === "cloud") {
      circle(thing.x - 14, thing.y, 13, "#556");
      circle(thing.x + 14, thing.y, 13, "#556");
      circle(thing.x, thing.y - 8, 17, "#667");
      text("⚡", thing.x, thing.y + 22, 20, "#ff4");
    } else {
      circle(thing.x, thing.y, thing.type === "gold" ? 16 : 12, thing.type === "gold" ? "#ffd020" : thing.color);
      circle(thing.x - 4, thing.y - 4, 4, "#fff");
    }
  }
  drawRamunetchin(x, 400);
  for (const p of popups) text(p.text, p.x, p.y, 20, "#fff");

  if (playing) {
    text("点 " + score, 70, 30, 20, "#fff");
    text("のこり " + Math.ceil(timeLeft) + "秒", 240, 30, 20, "#fff");
    text("♥".repeat(lives), 420, 30, 22, "#ff6080");
    if (combo > 1) text(combo + " コンボ", 240, 62, 18, "#ffe27a");
    if (fever > 0) text("しゅわしゅわタイム！", 240, 100, 28, "#ffe27a");
  } else {
    text("ラムねっちんの", 240, 110, 30, "#fff");
    text("ビー玉キャッチ", 240, 160, 44, "#ffe27a");
    if (message) text(message, 240, 220, 22, "#fff");
    if (message) text("今回 " + score + "点", 240, 260, 28, "#fff");
    text("さいこう記録 " + best() + "点", 240, 300, 18, "#fff");
    text("スタートを押してね", 240, 340, 18, "#fff");
  }
}

// ----- 操作 -----
const KEYS = { ArrowLeft: "left", ArrowRight: "right", KeyA: "left", KeyD: "right" };
document.addEventListener("keydown", function (event) {
  if (KEYS[event.code]) held[KEYS[event.code]] = true;
  if (event.code === "Space" || event.code === "Enter") {
    event.preventDefault();
    start();
  }
});
document.addEventListener("keyup", function (event) {
  if (KEYS[event.code]) held[KEYS[event.code]] = false;
});
for (const side of ["left", "right"]) {
  const button = document.getElementById(side);
  button.style.touchAction = "none";
  button.addEventListener("pointerdown", function () { held[side] = true; });
  for (const type of ["pointerup", "pointerleave", "pointercancel"]) {
    button.addEventListener(type, function () { held[side] = false; });
  }
}
document.getElementById("start").onclick = function () {
  start();
  this.blur();
};

// 画面をなぞる(マウスなら押しながら動かす)と、その場所へ動く
canvas.style.touchAction = "none";
function follow(event) {
  if (!playing || (event.type === "pointermove" && event.buttons === 0)) return;
  const rect = canvas.getBoundingClientRect();
  x = Math.max(30, Math.min(450, (event.clientX - rect.left) / rect.width * canvas.width));
}
canvas.addEventListener("pointerdown", follow);
canvas.addEventListener("pointermove", follow);

// 長押ししても、メニューや文字の選択が出ないようにする
document.body.style.userSelect = "none";
document.body.style.webkitUserSelect = "none";
document.body.style.webkitTouchCallout = "none";
document.addEventListener("contextmenu", function (event) { event.preventDefault(); });

// ----- くり返し -----
let last = 0;
function loop(time) {
  const dt = Math.min(0.05, (time - last) / 1000);
  last = time;
  if (playing) update(dt);
  draw(time);
  requestAnimationFrame(loop);
}
reset();
requestAnimationFrame(loop);
