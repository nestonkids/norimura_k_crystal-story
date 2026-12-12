// ===== もぐって、さかなをつかまえる =====
// 息がつづくあいだ水の中を泳いで、さかなにさわるとつかまえられる。
// 矢印キー・画面の矢印ボタン・画面のタップで泳ぐ。

// ----- 難しさの調整 -----
const DIVE_AIR = 20;           // 息がつづく秒数
const DIVE_SPEED = 130;        // 泳ぐ速さ
const DIVE_FISH_COUNT = 4;     // 一度に泳いでいるさかなの数
const DIVE_NEXT_WAIT = 2;      // つかまえたあと、次のさかなが出るまでの秒数
const DIVE_GOLD_RATE = 0.5;    // たくさんとれるので、お金は釣りの半分
const DIVE_CHEST_CHANCE = 0.35;   // 底に宝箱がある確率
const DIVE_MONSTER_CHANCE = 0.3;  // 化け物が泳いでいる確率

// 泳げる範囲
const DIVE_AREA = { left: 24, right: 456, top: 62, bottom: 326 };

let diving = null;  // もぐっているときの情報(もぐっていないときは null)

// ----- 貝(水の底にいて、にげない。しばらくさわっていると、とれる) -----
// weight が大きいほど、よく見つかる
const SHELLS = [
  { name: "アサリ",     weight: 30, gold: 10,  size: [3, 5],   shape: "clam",    color: "#b8a888" },
  { name: "シジミ",     weight: 24, gold: 8,   size: [1, 3],   shape: "clam",    color: "#584838" },
  { name: "ハマグリ",   weight: 18, gold: 24,  size: [5, 9],   shape: "clam",    color: "#e0c090" },
  { name: "サザエ",     weight: 14, gold: 50,  size: [6, 12],  shape: "spiral",  color: "#607858" },
  { name: "ホタテ",     weight: 14, gold: 45,  size: [8, 18],  shape: "scallop", color: "#f09880" },
  { name: "アワビ",     weight: 9,  gold: 140, size: [10, 22], shape: "abalone", color: "#886868" },
  { name: "しんじゅ貝", weight: 3,  gold: 320, size: [8, 16],  shape: "pearl",   color: "#a8b8d8" }
];
const SHELL_COUNT = 3;       // 底にいる貝の数
const SHELL_TIME = 0.8;      // とるのにかかる秒数
const SHELL_NEXT_WAIT = 4;   // とったあと、次の貝が出るまでの秒数

function newShell(index) {
  let total = 0;
  for (const shell of SHELLS) total += shell.weight;
  let roll = Math.random() * total;
  const shell = SHELLS.find(function (s) { roll -= s.weight; return roll < 0; }) || SHELLS[0];
  // 重ならないように、場所を3つに分ける
  return { shell: shell, x: 40 + index * 140 + Math.random() * 100, y: 322, hold: 0, wait: 0 };
}

function startDive() {
  fishing = null;
  diving = {
    x: 240, y: 90,
    target: null,       // タップした場所
    face: "right",
    air: DIVE_AIR,
    last: performance.now(),
    fishes: [],
    caught: [],         // つかまえたさかなの名前
    gold: 0,
    popups: [],
    notes: [],          // 特別なできごと(はじめて・ごほうびなど)
    bubble: null,       // さわると息がふえる泡
    bubbleWait: 7,
    chest: Math.random() < DIVE_CHEST_CHANCE ? { x: 60 + Math.random() * 360, y: 318 } : null,
    monster: null,
    hitUntil: 0,
    shells: []
  };
  for (let i = 0; i < SHELL_COUNT; i++) diving.shells.push(newShell(i));
  for (let i = 0; i < DIVE_FISH_COUNT; i++) diving.fishes.push(newDiveFish());

  if (Math.random() < DIVE_MONSTER_CHANCE) {
    const name = FISH_MONSTERS[Math.floor(Math.random() * FISH_MONSTERS.length)];
    diving.monster = { name: name, x: -80, y: 180 + Math.random() * 100, speed: 55 };
  }

  playMusic("sea");
  playEffect("select");
  showWindow("息がつづくあいだに、さかなにさわってつかまえよう！\n底の貝は、しばらくさわると、とれるよ。矢印か、画面のタップで泳げる。", [
    { label: "水面に上がる", action: finishDive }
  ], finishDive);
}

// 新しいさかなを1ぴき出す(めずらしいほど、速くにげる)
function newDiveFish() {
  const normal = pickNormalFish();
  let fish = normal;
  if (Math.random() < BIG_CHANCE) {
    fish = { name: "大物の" + normal.name, big: true, weight: normal.weight, gold: normal.gold * 3,
      size: [Math.round(normal.size[1] * 1.3), Math.round(normal.size[1] * 2)] };
  }
  fish = maybeShiny(fish);
  let speed = 60;
  let draw = 36;
  if (fish.weight < 30) { speed = 90; draw = 44; }
  if (fish.weight < 12) { speed = 125; draw = 50; }
  if (fish.big) { speed = 105; draw = 76; }

  // 画面の左右どちらかから出てくる
  const fromLeft = Math.random() < 0.5;
  return {
    fish: fish,
    x: fromLeft ? DIVE_AREA.left : DIVE_AREA.right,
    y: 130 + Math.random() * 180,
    vx: (fromLeft ? 1 : -1) * speed * 0.6,
    vy: Math.random() * 30 - 15,
    speed: speed,
    draw: draw,
    energy: 2,     // にげつづけられる時間(秒)
    wait: 0,       // 出てくるまでの時間
    rest: 0        // つかれて休む時間
  };
}

// ----- 動かす -----

function updateDive(time) {
  const d = diving;
  const now = performance.now();
  const step = Math.min(0.05, (now - d.last) / 1000);
  d.last = now;

  // 主人公:矢印を押していればそちらへ、なければタップした場所へ
  let dx = 0;
  let dy = 0;
  if (heldDirection) {
    [dx, dy] = heldVector();
    // ななめでも、同じ速さにする
    const length = Math.hypot(dx, dy) || 1;
    dx /= length;
    dy /= length;
    d.target = null;
  } else if (d.target) {
    const far = Math.hypot(d.target.x - d.x, d.target.y - d.y);
    if (far < 4) {
      d.target = null;
    } else {
      dx = (d.target.x - d.x) / far;
      dy = (d.target.y - d.y) / far;
    }
  }
  if (dx) d.face = dx > 0 ? "right" : "left";
  d.x = clamp(d.x + dx * DIVE_SPEED * step, DIVE_AREA.left, DIVE_AREA.right);
  d.y = clamp(d.y + dy * DIVE_SPEED * step, DIVE_AREA.top, DIVE_AREA.bottom);

  d.fishes.forEach(function (f, index) {
    if (f.wait > 0) {
      f.wait -= step;
      return;
    }
    swimDiveFish(f, step);
    if (Math.hypot(f.x - d.x, f.y - d.y) < 14 + f.draw * 0.28) {
      catchDiveFish(f);
      d.fishes[index] = newDiveFish();
      d.fishes[index].wait = DIVE_NEXT_WAIT;
    }
  });

  // 貝は、しばらくさわっていると、とれる
  d.shells.forEach(function (s, index) {
    if (s.wait > 0) {
      s.wait -= step;
    } else if (Math.hypot(s.x - d.x, s.y - d.y) < 28) {
      s.hold += step;
      if (s.hold >= SHELL_TIME) {
        catchDiveFish({ fish: s.shell });
        d.shells[index] = newShell(index);
        d.shells[index].wait = SHELL_NEXT_WAIT;
      }
    } else {
      s.hold = 0;
    }
  });

  // 息がふえる泡
  if (d.bubble) {
    d.bubble.y -= 30 * step;
    if (Math.hypot(d.bubble.x - d.x, d.bubble.y - d.y) < 28) {
      d.air = Math.min(DIVE_AIR, d.air + 5);
      addDivePopup("息 +5", d.x, d.y - 24, "#9ae8ff");
      playEffect("heal");
      d.bubble = null;
    } else if (d.bubble.y < DIVE_AREA.top) {
      d.bubble = null;
    }
  } else {
    d.bubbleWait -= step;
    if (d.bubbleWait <= 0) {
      d.bubbleWait = 8;
      d.bubble = { x: 40 + Math.random() * 400, y: DIVE_AREA.bottom };
    }
  }

  // 宝箱
  if (d.chest && Math.hypot(d.chest.x - d.x, d.chest.y - d.y) < 30) {
    d.chest = null;
    const gold = 30 + game.map * 20;
    game.gold += gold;
    d.gold += gold;
    d.notes.push("底の宝箱から " + gold + "G 見つけた！");
    const painting = gainPainting();
    if (painting) d.notes.unshift(painting);
    addDivePopup(gold + "G", d.x, d.y - 24, "#ffe27a");
    playEffect("chest");
  }

  // 化け物にぶつかると、びっくりして息がへる
  const m = d.monster;
  if (m) {
    m.x += m.speed * step;
    if (m.x > VIEW_W + 80 || m.x < -80) m.speed = -m.speed;
    if (now > d.hitUntil && Math.hypot(m.x - d.x, m.y + Math.sin(time / 400) * 20 - d.y) < 46) {
      d.hitUntil = now + 2000;
      d.air -= 5;
      addDivePopup("びっくり！　息 -5", d.x, d.y - 24, "#ff9090");
      playEffect("hurt");
    }
  }

  d.air -= step;
  if (d.air <= 0) {
    d.air = 0;
    finishDive();
  }
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

// さかなの泳ぎ。近づくと、にげる(つかれると少し休む)
function swimDiveFish(f, step) {
  const far = Math.hypot(f.x - diving.x, f.y - diving.y);
  let speed = f.speed * 0.6;

  if (f.rest > 0) {
    f.rest -= step;
    speed = f.speed * 0.25;
    if (f.rest <= 0) f.energy = 2;
  } else if (far < 85 && far > 0) {
    f.vx = (f.x - diving.x) / far;
    f.vy = (f.y - diving.y) / far;
    speed = f.speed * 1.55;
    f.energy -= step;
    if (f.energy <= 0) f.rest = 1.4;
  }

  const length = Math.hypot(f.vx, f.vy) || 1;
  f.x += f.vx / length * speed * step;
  f.y += f.vy / length * speed * step;

  // 端にぶつかったら、向きを変える
  if (f.x < DIVE_AREA.left || f.x > DIVE_AREA.right) f.vx = -f.vx;
  if (f.y < 110 || f.y > DIVE_AREA.bottom) f.vy = -f.vy;
  f.x = clamp(f.x, DIVE_AREA.left, DIVE_AREA.right);
  f.y = clamp(f.y, 110, DIVE_AREA.bottom);
}

function addDivePopup(text, x, y, color) {
  diving.popups.push({ text: text, x: x, y: y, color: color, start: performance.now() });
}

function catchDiveFish(f) {
  const fish = f.fish;
  const size = Math.round(fish.size[0] + Math.random() * (fish.size[1] - fish.size[0]));
  const result = recordFish(fish, size, DIVE_GOLD_RATE);
  diving.gold += result.gold;
  diving.caught.push(fish.name);
  if (result.isNew) diving.notes.push("★ はじめて：" + fish.name);
  if (result.bonus) diving.notes.push(result.bonus);
  addDivePopup(fish.name + " " + size + "cm", diving.x, diving.y - 24, fish.big ? "#ffe27a" : "#fff");
  playEffect("hit");
}

// 水面に上がって、結果を見る
function finishDive() {
  const d = diving;
  if (!d) return;
  const tired = d.air <= 0;
  diving = null;
  heldDirection = null;
  playMusic(MAPS[game.map].music);
  playEffect(d.caught.length ? "win" : "select");
  updateStatus();
  saveGame();

  let text = tired ? "ぷはーっ！　息がつづかなくなって、水面に上がった。\n" : "水面に上がった。\n";
  text += d.caught.length
    ? "さかなや貝を" + d.caught.length + "こつかまえた！　合わせて " + d.gold + "G"
    : "何も、とれなかった。" + (d.gold ? "　合わせて " + d.gold + "G" : "");
  if (d.notes.length) text += "\n" + d.notes.slice(0, 4).join("\n");
  showWindow(text, [
    { label: "もう一回もぐる", action: startDive },
    { label: "おわる", action: closeWindow }
  ], closeWindow);
}

// ----- えがく -----

function drawDiveScreen(time) {
  updateDive(time);
  if (!diving) return;
  const d = diving;
  const now = performance.now();

  const water = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  water.addColorStop(0, "#58b8e8");
  water.addColorStop(1, "#08204c");
  box(ctx, water, 0, 0, VIEW_W, VIEW_H);
  for (let i = 0; i < 4; i++) {
    const x = 90 + i * 115 + Math.sin(time / 900 + i) * 20;
    shape(ctx, "rgba(255,255,255,0.07)", [x, 0, x + 34, 0, x - 40, VIEW_H, x - 100, VIEW_H]);
  }
  // 水草と岩と砂
  box(ctx, "#b89c68", 0, 332, VIEW_W, 20);
  for (let i = 0; i < 9; i++) {
    const x = 20 + i * 57;
    const sway = Math.sin(time / 600 + i) * 7;
    stroke(ctx, "#1f8a58", 5, [x, 336, x + sway * 0.5, 310, x + sway, 294 - (i % 3) * 14]);
    if (i % 2) oval(ctx, "#2a4060", x + 26, 336, 22, 12);
  }
  if (d.chest) drawChest(ctx, d.chest.x - 16, d.chest.y - 16, false);

  // 貝と、とれるまでのゲージ
  for (const s of d.shells) {
    if (s.wait > 0) continue;
    drawShell(s.shell, s.x, s.y);
    if (s.hold > 0) drawBar(s.x - 20, s.y - 24, 40, s.hold / SHELL_TIME, "#ffe27a");
  }

  // さかな(頭が左向きの絵なので、右へ泳ぐときは裏返す)
  for (const f of d.fishes) {
    if (f.wait > 0) continue;
    drawSwimmer(f.fish.name, f.x, f.y, f.draw, f.rest > 0 ? "tired" : "normal", time, f.vx > 0);
  }
  if (d.monster) {
    const m = d.monster;
    const y = m.y + Math.sin(time / 400) * 20;
    oval(ctx, "rgba(160,60,220,0.25)", m.x, y, 60, 46);
    drawSwimmer(m.name, m.x, y, 90, "normal", time, m.speed > 0);
  }
  if (d.bubble) {
    oval(ctx, "rgba(200,245,255,0.55)", d.bubble.x, d.bubble.y, 13, 13);
    oval(ctx, "#fff", d.bubble.x - 4, d.bubble.y - 4, 3, 3);
  }

  drawDiver(d, time, now);

  // 出たての文字
  d.popups = d.popups.filter(function (p) { return now - p.start < 1200; });
  for (const p of d.popups) {
    label(ctx, p.text, clamp(p.x, 70, 410), p.y - (now - p.start) / 40, 14, p.color, "center");
  }

  // 息と、つかまえた数
  box(ctx, "rgba(15,15,45,0.8)", 8, 8, 250, 30);
  label(ctx, "息", 18, 23, 14);
  drawBar(48, 19, 196, d.air / DIVE_AIR, d.air < 7 ? "#ff6a6a" : "#6ad8ff");
  box(ctx, "rgba(15,15,45,0.8)", 352, 8, 120, 30);
  label(ctx, d.caught.length + "こ", 412, 23, 15, "#ffe27a", "center");
}

// 貝の絵
function drawShell(shell, x, y) {
  const color = shell.color;
  if (shell.shape === "spiral") {
    shape(ctx, color, [x - 15, y + 9, x - 2, y - 14, x + 15, y + 9]);
    for (let i = 0; i < 3; i++) stroke(ctx, "#c8d8b0", 2, [x - 10 + i * 3, y + 5 - i * 6, x + 10 - i * 3, y + 2 - i * 6]);
  } else if (shell.shape === "scallop") {
    shape(ctx, color, [x, y + 10, x - 16, y - 2, x - 11, y - 11, x, y - 14, x + 11, y - 11, x + 16, y - 2]);
    for (let i = -2; i <= 2; i++) stroke(ctx, "#ffe0d0", 1.5, [x, y + 8, x + i * 6, y - 10 + Math.abs(i)]);
  } else if (shell.shape === "abalone") {
    oval(ctx, color, x, y, 18, 11);
    oval(ctx, "#a89090", x - 2, y - 2, 12, 6);
    for (let i = 0; i < 4; i++) oval(ctx, "#282020", x - 8 + i * 6, y - 7 + Math.abs(i - 1), 1.8, 1.8);
  } else {
    oval(ctx, color, x, y, 14, 10);
    stroke(ctx, "rgba(0,0,0,0.3)", 1.5, [x - 12, y + 3, x, y + 6, x + 12, y + 3]);
    if (shell.shape === "pearl") {
      oval(ctx, "#fff", x, y - 6, 5, 5);
      oval(ctx, "rgba(255,255,255," + (0.3 + 0.3 * Math.sin(performance.now() / 200)) + ")", x, y - 6, 9, 9);
    }
  }
}

function drawSwimmer(name, x, y, size, mood, time, flip) {
  ctx.save();
  ctx.translate(x, y);
  if (flip) ctx.scale(-1, 1);
  drawFish(name, 0, 0, size, mood, time + x * 7, 1, 0);
  ctx.restore();
}

// 水中めがねをつけて泳ぐ主人公
function drawDiver(d, time, now) {
  const side = d.face === "right" ? 1 : -1;
  ctx.save();
  ctx.translate(d.x, d.y);
  ctx.rotate(side * 0.6);
  // ばた足
  const kick = Math.sin(time / 90) * 5;
  stroke(ctx, "#f5cba0", 5, [-4, 12, -5 + kick, 26]);
  stroke(ctx, "#f5cba0", 5, [4, 12, 5 - kick, 26]);
  drawPerson(ctx, MEMBERS.hero.look, -16, -16, d.face, 0, now < d.hitUntil ? "hurt" : undefined);
  stroke(ctx, "#283848", 2, [-8, -3, 8, -3]);
  oval(ctx, "rgba(160,230,255,0.6)", side * 3, -3, 7, 4);
  ctx.restore();

  for (let i = 0; i < 3; i++) {
    const rise = (time / 12 + i * 22) % 60;
    oval(ctx, "rgba(255,255,255,0.45)", d.x + side * 8 + Math.sin(rise / 8) * 4, d.y - 18 - rise, 2 + i, 2 + i);
  }
}

// ----- 操作 -----

// もぐっている間の矢印キー(ウィンドウのボタン選びより先に受けとる)
document.addEventListener("keydown", function (event) {
  if (!diving) return;
  const direction = KEYS[keyName(event)];
  if (!direction) return;
  event.preventDefault();
  event.stopImmediatePropagation();
  heldKeys.add(direction);
  heldDirection = direction;
}, true);

// タップやドラッグした場所へ泳ぐ
function swimToPointer(event) {
  if (!diving) return;
  const rect = canvas.getBoundingClientRect();
  diving.target = {
    x: (event.clientX - rect.left) / rect.width * VIEW_W,
    y: (event.clientY - rect.top) / rect.height * VIEW_H
  };
}
canvas.addEventListener("pointerdown", swimToPointer);
canvas.addEventListener("pointermove", function (event) {
  if (event.buttons) swimToPointer(event);
});
