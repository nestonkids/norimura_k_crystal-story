// ===== 侍の一騎打ち(リアルタイムの剣の勝負) =====
// 近づいて「きる」と一本。相手は「ふせぐ」で止められる。先に3本とったほうの勝ち。

const canvas = document.getElementById("screen");
const ctx = canvas.getContext("2d");

const WIN_POINTS = 3;    // 勝ちに必要な本数
const SPEED = 130;       // 1秒で進む長さ
const REACH = 92;        // 刀がとどく長さ
const CLOSEST = 46;      // これ以上は近づけない
const WINDUP = 0.26;     // 構えてから、当たるまで(秒)
const RECOVER = 0.38;    // 切ったあと、動けない時間
const PARRY_TIME = 0.16; // 当たる前、この間に構えると「はじき」になる
const POISE = 3;         // ふせげる回数(時間がたつと、もどる)

// コンピュータの強さ(react=気づくまでの秒、guard=ふせぐ確率、wait=切るまでの間、punish=すきをねらう確率)
const LEVELS = [
  { react: 0.24, guard: 0.15, wait: 1.8, punish: 0.05 },
  { react: 0.16, guard: 0.45, wait: 1.0, punish: 0.4 },
  { react: 0.09, guard: 0.85, wait: 0.4, punish: 0.95 }
];

let mode = null;       // null=まだ始めていない / 0,1,2=ひとり / "two"=ふたり
let fighters = [];
let pause = 0;         // 一本のあとの、ひと休み(秒)
let message = "遊び方を選んでね";
let sparks = [];
let winner = null;

// ----- 音 -----
let audio = null;
function beep(frequency, length, type) {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const tone = audio.createOscillator();
    const volume = audio.createGain();
    tone.type = type || "square";
    tone.frequency.value = frequency;
    volume.gain.setValueAtTime(0.08, audio.currentTime);
    volume.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + length);
    tone.connect(volume).connect(audio.destination);
    tone.start();
    tone.stop(audio.currentTime + length);
  } catch (error) {
    // 音が出せない環境では、何もしない
  }
}

// ----- 侍 -----
function newFighter(side, color) {
  return {
    side: side,          // 0=左 / 1=右
    color: color,
    face: side === 0 ? 1 : -1,
    x: side === 0 ? 150 : 330,
    points: 0,
    keys: { left: false, right: false, guard: false, attack: false },
    state: "ready",      // ready / windup / recover / stun
    timer: 0,
    guardTime: 0,        // ふせぎ始めてからの時間(ふせいでいないときは 0)
    poise: POISE,
    brain: { think: 0, seen: 0, wantGuard: false, step: 0 }
  };
}

function start(newMode) {
  mode = newMode;
  fighters = [newFighter(0, "#c8403a"), newFighter(1, "#3a62c0")];
  winner = null;
  sparks = [];
  pause = 1;
  message = "はじめ！";
  document.getElementById("pad1").classList.toggle("hidden", mode !== "two");
}

// 一本のあと、もとの位置にもどる
function resetPlaces() {
  fighters.forEach(function (f, i) {
    Object.assign(f, { x: i === 0 ? 150 : 330, state: "ready", timer: 0, guardTime: 0, poise: POISE });
  });
}

function isGuarding(f) {
  return f.guardTime > 0;
}

// ----- コンピュータの考え方 -----
function think(cpu, foe, dt) {
  const level = LEVELS[mode];
  const brain = cpu.brain;
  const distance = Math.abs(cpu.x - foe.x);
  cpu.keys = { left: false, right: false, guard: false, attack: false };

  // 相手が構えたのを見たら、少し遅れて、ふせぐか決める
  if (foe.state === "windup" && distance < REACH + 10) {
    if (brain.seen === 0) {
      brain.wantGuard = Math.random() < level.guard;
      brain.wantDodge = Math.random() < level.guard * 0.5;
    }
    brain.seen += dt;
    if (brain.wantGuard && brain.seen >= level.react) {
      cpu.keys.guard = true;
      return;
    }
    if (!brain.wantGuard && brain.wantDodge) cpu.keys.right = true;  // ときどき、下がってよける
    return;
  }
  brain.seen = 0;

  brain.think -= dt;
  const open = foe.state === "stun" || foe.state === "recover";
  // すきを見つけるたびに、ねらうかどうかを1回だけ決める
  if (!open) brain.punish = null;
  else if (brain.punish === null || brain.punish === undefined) brain.punish = Math.random() < level.punish;
  if (open && brain.punish) {
    if (distance < REACH) cpu.keys.attack = true;  // すきを、ねらう
    else cpu.keys.left = true;
    return;
  }
  if (brain.think <= 0) {
    if (distance < REACH - 6) {
      cpu.keys.attack = true;
      brain.think = level.wait * (0.6 + Math.random());
      brain.step = Math.random() < 0.5 ? 1 : -1;
    } else {
      cpu.keys.left = true;
    }
  } else if (distance > REACH + 24) {
    cpu.keys.left = true;
  } else if (distance < REACH) {
    cpu.keys[brain.step > 0 ? "right" : "left"] = true;  // 間合いをはかる
  }
}

// ----- 時間を進める -----
function update(dt) {
  if (mode === null) return;
  for (const s of sparks) s.life -= dt;
  sparks = sparks.filter(function (s) { return s.life > 0; });
  if (winner !== null) return;
  if (pause > 0) {
    pause -= dt;
    if (pause <= 0) {
      resetPlaces();
      message = "";
    }
    return;
  }
  if (mode !== "two") think(fighters[1], fighters[0], dt);

  fighters.forEach(function (f, i) {
    const foe = fighters[1 - i];
    f.poise = Math.min(POISE, f.poise + dt / 3);
    if (f.state === "stun" || f.state === "recover") {
      f.guardTime = 0;
      f.timer -= dt;
      if (f.timer <= 0) f.state = "ready";
      return;
    }
    if (f.state === "windup") {
      f.timer -= dt;
      return;
    }
    // 自由に動けるとき
    f.guardTime = f.keys.guard ? f.guardTime + dt : 0;
    if (f.guardTime > 0) return;  // ふせいでいる間は、動けない
    const move = (f.keys.right ? 1 : 0) - (f.keys.left ? 1 : 0);
    let x = Math.max(40, Math.min(440, f.x + move * SPEED * dt));
    // 相手を通りぬけない
    x = f.side === 0 ? Math.min(x, foe.x - CLOSEST) : Math.max(x, foe.x + CLOSEST);
    f.x = x;
    if (f.keys.attack) {
      f.keys.attack = false;
      f.state = "windup";
      f.timer = WINDUP;
      beep(300, 0.08, "triangle");
    }
  });

  strike();
}

// ----- 刀が当たるかどうか -----
function strike() {
  const [a, b] = fighters;
  // 2人がほぼ同時に切ると、刀がぶつかって、引き分け
  if (a.state === "windup" && b.state === "windup" && Math.min(a.timer, b.timer) <= 0 &&
      Math.abs(a.timer - b.timer) < 0.09 && Math.abs(a.x - b.x) <= REACH) {
    fighters.forEach(function (f) {
      f.state = "recover";
      f.timer = 0.3;
      f.x = Math.max(40, Math.min(440, f.x - f.face * 30));
    });
    spark((a.x + b.x) / 2, "つばぜり合い！");
    return;
  }
  for (let i = 0; i < 2; i++) {
    const f = fighters[i];
    const foe = fighters[1 - i];
    if (f.state !== "windup" || f.timer > 0) continue;
    f.state = "recover";
    f.timer = RECOVER;
    if (Math.abs(f.x - foe.x) > REACH) continue;  // とどかなかった(空ぶり)

    if (!isGuarding(foe)) {
      f.points++;
      beep(880, 0.25);
      spark(foe.x, "");
      message = (i === 0 ? "赤" : "青") + "、一本！";
      pause = 1.3;
      foe.state = "stun";
      foe.timer = 2;
      if (f.points >= WIN_POINTS) {
        winner = i;
        message = (i === 0 ? "赤の侍" : "青の侍") + "の勝ち！";
        document.getElementById("menu").classList.remove("hidden");
      }
      return;
    }
    if (foe.guardTime <= PARRY_TIME) {
      f.state = "stun";
      f.timer = 0.9;
      spark((f.x + foe.x) / 2, "はじいた！");
    } else {
      foe.poise -= 1;
      spark((f.x + foe.x) / 2, "");
      foe.x = Math.max(40, Math.min(440, foe.x - foe.face * 14));
      if (foe.poise < 1) {
        foe.state = "stun";
        foe.timer = 1;
        foe.poise = POISE;
        spark(foe.x, "構えがくずれた！");
      }
    }
  }
}

function spark(x, text) {
  sparks.push({ x: x, text: text, life: 0.6 });
  if (text !== "") beep(1400, 0.12, "sawtooth");
  else beep(600, 0.08, "sawtooth");
}

// ----- 絵をかく -----
function line(color, width, points) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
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
  ctx.fill();
}

function circle(color, x, y, r) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function text(value, x, y, size, color) {
  ctx.font = "bold " + size + "px sans-serif";
  ctx.textAlign = "center";
  ctx.lineWidth = 4;
  ctx.strokeStyle = "#201020";
  ctx.strokeText(value, x, y);
  ctx.fillStyle = color || "#fff";
  ctx.fillText(value, x, y);
}

function drawBackground(time) {
  const sky = ctx.createLinearGradient(0, 0, 0, 230);
  sky.addColorStop(0, "#402858");
  sky.addColorStop(1, "#ff9860");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 480, 320);
  circle("#ffe8a0", 360, 120, 34);
  fill("#503050", [0, 230, 90, 140, 180, 230]);
  fill("#604060", [120, 230, 260, 160, 420, 230]);
  ctx.fillStyle = "#587038";
  ctx.fillRect(0, 230, 480, 90);
  ctx.fillStyle = "#a88858";
  ctx.fillRect(0, 248, 480, 30);
  // 舞う花びら
  for (let i = 0; i < 18; i++) {
    circle("#ffc0d0", (i * 71 + time * 30) % 500 - 10, (i * 47 + time * (20 + i % 4 * 6)) % 320, 2.5);
  }
}

function drawFighter(f, time) {
  const d = f.face;
  const x = f.x;
  const y = 262;
  const walking = f.state === "ready" && (f.keys.left || f.keys.right) && !isGuarding(f);
  const step = walking ? Math.sin(time * 14) * 7 : 0;
  const lean = f.state === "stun" ? -d * 8 : f.state === "recover" ? d * 8 : 0;

  circle("rgba(0,0,0,0.25)", x, y + 2, 22);
  // はかま・足
  line("#302838", 9, [x - 8, y - 30, x - 12 - step, y]);
  line("#302838", 9, [x + 8, y - 30, x + 12 + step, y]);
  fill("#383048", [x - 16, y - 18, x - 10, y - 48, x + 10, y - 48, x + 16, y - 18]);
  // 着物
  fill(f.color, [x - 14, y - 44, x - 12 + lean, y - 80, x + 12 + lean, y - 80, x + 14, y - 44]);
  line("#f0e8d8", 3, [x - 6 + lean, y - 78, x + lean * 0.5, y - 60, x + 6 + lean, y - 78]);
  // 頭とちょんまげ
  circle("#f4cc9c", x + lean, y - 93, 13);
  circle("#282028", x + lean - d * 3, y - 101, 10);
  line("#282028", 6, [x + lean - d * 8, y - 106, x + lean + d * 4, y - 112]);
  circle("#201018", x + lean + d * 6, y - 93, 2);
  line(f.color, 3, [x + lean - 12, y - 99, x + lean + 12, y - 99]);

  // 手と刀(ようすによって、向きが変わる)
  const hand = { x: x + d * 16 + lean, y: y - 58 };
  let tip = { x: hand.x + d * 38, y: hand.y - 24 };
  if (f.state === "windup") {
    hand.x = x - d * 2;
    hand.y = y - 96;
    tip = { x: hand.x - d * 34, y: hand.y - 30 };
  } else if (f.state === "recover") {
    tip = { x: hand.x + d * 52, y: hand.y + 18 };
  } else if (f.state === "stun") {
    tip = { x: hand.x + d * 18, y: hand.y + 42 };
  } else if (isGuarding(f)) {
    hand.x = x + d * 20;
    hand.y = y - 50;
    tip = { x: hand.x - d * 4, y: hand.y - 58 };
  }
  line(f.color, 8, [x + lean * 0.7, y - 70, hand.x, hand.y]);
  line("#e8f0ff", 4, [hand.x, hand.y, tip.x, tip.y]);
  line("#6a4020", 5, [hand.x, hand.y, hand.x - (tip.x - hand.x) * 0.25, hand.y - (tip.y - hand.y) * 0.25]);
  circle("#f4cc9c", hand.x, hand.y, 5);

  // 切った直後の、刀の光
  if (f.state === "recover" && f.timer > RECOVER - 0.12) {
    ctx.strokeStyle = "rgba(255,255,255,0.7)";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(x + d * 14, y - 62, 58, d > 0 ? -1.9 : Math.PI - 0.6, d > 0 ? 0.6 : Math.PI + 1.9);
    ctx.stroke();
  }
  if (f.state === "windup") text("！", x, y - 126, 20, "#ffe060");
  if (f.state === "stun") text("＠＠", x, y - 124, 14, "#c0e0ff");
}

function draw(time) {
  drawBackground(time);
  if (mode === null) {
    text("侍の一騎打ち", 240, 110, 44, "#ffe27a");
    text(message, 240, 170, 20);
    return;
  }
  fighters.forEach(function (f) { drawFighter(f, time); });
  // とった本数と、構えの残り
  fighters.forEach(function (f, i) {
    const left = i === 0 ? 24 : 350;
    text(i === 0 ? "赤の侍" : "青の侍", left + 52, 26, 16);
    for (let n = 0; n < WIN_POINTS; n++) circle(n < f.points ? "#ffd840" : "rgba(0,0,0,0.45)", left + 22 + n * 30, 46, 10);
    ctx.fillStyle = "rgba(0,0,0,0.45)";
    ctx.fillRect(left, 64, 104, 7);
    ctx.fillStyle = "#80e0ff";
    ctx.fillRect(left, 64, 104 * Math.max(0, f.poise) / POISE, 7);
  });
  for (const s of sparks) {
    for (let i = 0; i < 8; i++) {
      const r = (0.6 - s.life) * 70;
      const angle = i * Math.PI / 4;
      line("#fff0a0", 3, [s.x + Math.cos(angle) * r, 195 + Math.sin(angle) * r, s.x + Math.cos(angle) * (r + 9), 195 + Math.sin(angle) * (r + 9)]);
    }
    if (s.text) text(s.text, s.x, 135, 18, "#fff0a0");
  }
  if (message) text(message, 240, 112, winner !== null ? 34 : 30, "#ffe27a");
}

// ----- 操作 -----
function press(player, key, down) {
  const f = fighters[player];
  if (!f || (player === 1 && mode !== "two")) return;
  f.keys[key] = down;
}

const KEY_TABLE = {
  a: [0, "left"], d: [0, "right"], f: [0, "attack"], g: [0, "guard"],
  arrowleft: [1, "left"], arrowright: [1, "right"], k: [1, "attack"], l: [1, "guard"]
};
function onKey(event, down) {
  let key = event.key.toLowerCase();
  // ひとりのときは、矢印キーでも赤の侍を動かせる
  const entry = KEY_TABLE[key];
  if (!entry) return;
  event.preventDefault();
  const player = mode !== "two" && key.startsWith("arrow") ? 0 : entry[0];
  if (down && event.repeat && entry[1] === "attack") return;
  press(player, entry[1], down);
}
document.addEventListener("keydown", function (event) { onKey(event, true); });
document.addEventListener("keyup", function (event) { onKey(event, false); });

[0, 1].forEach(function (player) {
  document.querySelectorAll("#pad" + player + " button").forEach(function (button) {
    button.addEventListener("pointerdown", function (event) {
      event.preventDefault();
      press(player, button.dataset.key, true);
    });
    for (const type of ["pointerup", "pointercancel", "pointerleave"]) {
      button.addEventListener(type, function () {
        // 「きる」は、押した瞬間だけでよいので、はなしても消さない
        if (button.dataset.key !== "attack") press(player, button.dataset.key, false);
      });
    }
  });
});
document.addEventListener("contextmenu", function (event) { event.preventDefault(); });

document.querySelectorAll("#menu button").forEach(function (button) {
  button.addEventListener("click", function () {
    button.blur();
    start(button.dataset.mode === "two" ? "two" : Number(button.dataset.mode));
    document.getElementById("menu").classList.add("hidden");
  });
});

// ----- くり返し -----
let last = performance.now();
function loop(now) {
  requestAnimationFrame(loop);
  update(Math.min(0.05, Math.max(0, (now - last) / 1000)));
  last = now;
  draw(now / 1000);
}
requestAnimationFrame(loop);
