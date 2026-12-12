// ===== クリア後の遊び =====
// ・大物狩り  … 大物モンスターを落ち着かせて、落とし物をもらう。落とし物で「お守り」を作る
// ・虫とり    … 時間内にあみで虫をつかまえる(観察したら、逃がしてあげる)
// ・宝さがし  … かぎられた回数で、うまった宝をほり当てる

// クリア後の遊びが使えるか(2周目以降と、管理者が開いたときもOK)
function afterUnlocked() {
  return storyCleared() || !!game.round || !!game.afterUnlocked;
}

// いま遊んでいる内容(遊んでいないときは null)
let after = null;

function openAfter(message) {
  after = { scene: "camp" };
  playMusic("forest");
  showWindow(message || "クリア後の遊び。何をする？", [
    { label: "大物狩り", action: showHunt },
    { label: "虫とり", action: startBugs },
    { label: "宝さがし", action: startDig },
    { label: "お守り作り", action: showCharms },
    { label: "もどる", action: leaveAfter }
  ], leaveAfter);
}

function leaveAfter() {
  after = null;
  playMusic(MAPS[game.map].music);
  closeWindow();
}

// ===== 大物狩り =====

// star が多いほど強い
const HUNTS = [
  { id: "huntBear",   name: "山のぬしグマ",   shape: "bear",     color: "#8a5a30", star: 1, drop: "大きなつめあと石", special: "大地ゆらし" },
  { id: "huntBee",    name: "女王バチ",       shape: "bee",      color: "#f0c020", star: 1, drop: "金色のはちみつ",   special: "はちの大群" },
  { id: "huntCrab",   name: "よろい大ガニ",   shape: "crab",     color: "#d85030", star: 2, drop: "ぬけがらのこうら", special: "大ばさみ" },
  { id: "huntOcto",   name: "海の大ダコ",     shape: "octopus",  color: "#c85888", star: 2, drop: "にじ色のすみつぼ", special: "すみふぶき" },
  { id: "huntGolem",  name: "古代の石巨人",   shape: "golem",    color: "#8a9088", star: 3, drop: "古代の石",         special: "岩くずれ" },
  { id: "huntDragon", name: "空の王者ドラゴン", shape: "dragon", color: "#4878d0", star: 3, drop: "空色のうろこ",     special: "大空の息吹" }
];

// ずかんなどで困らないように、敵のデータを先に用意しておく(強さは戦う直前に決める)
for (const hunt of HUNTS) {
  ENEMIES[hunt.id] = {
    name: hunt.name, shape: hunt.shape, color: hunt.color, special: hunt.special,
    hp: 100, atk: 10, def: 5, exp: 10, gold: 10, boss: true, hunt: true
  };
}

function average(list) {
  return list.reduce(function (a, b) { return a + b; }, 0) / list.length;
}

// 今の仲間の強さに合わせて、大物の強さを決める(いつでも手ごたえがあるように)
function setHuntPower(hunt) {
  const atk = average(game.party.map(attackPower));
  const def = average(game.party.map(defensePower));
  const hp = average(game.party.map(maxHp));
  const level = average(game.party.map(function (m) { return m.level; }));
  const enemy = ENEMIES[hunt.id];
  enemy.hp = Math.round(atk * game.party.length * (12 + hunt.star * 6));
  enemy.atk = Math.round(def * 0.5 + hp * (0.12 + hunt.star * 0.03));
  enemy.def = Math.round(atk * 0.2);
  enemy.exp = Math.round(level * level * hunt.star * 2 + 50);
  enemy.gold = 100 * hunt.star + Math.round(level * 5);
}

function drops() {
  if (!game.drops) game.drops = {};
  return game.drops;
}

function showHunt() {
  const options = HUNTS.map(function (hunt) {
    return {
      label: "★".repeat(hunt.star) + " " + hunt.name,
      action: function () { startHunt(hunt); }
    };
  });
  const back = function () { openAfter(); };
  options.push({ label: "もどる", action: back });
  showWindow("どの大物を狩る？(★が多いほど強い)\n勝つと、落とし物がもらえる。", options, back);
  windowBox.classList.add("full");
}

function startHunt(hunt) {
  after = null;
  for (const member of game.party) {
    if (member.hp <= 0) member.hp = 1;
  }
  setHuntPower(hunt);
  windowBox.classList.add("hidden");
  startBattle([hunt.id]);
}

// 狩りに勝ったときの落とし物(battle.js から呼ばれる)。お知らせの文を返す
function huntDrop(enemies) {
  const hunt = HUNTS.find(function (h) { return h.id === enemies[0].id; });
  if (!hunt) return "";
  // ときどき2こ落とす
  const count = Math.random() < 0.3 ? 2 : 1;
  drops()[hunt.id] = (drops()[hunt.id] || 0) + count;
  game.hunts = (game.hunts || 0) + 1;
  return "落とし物「" + hunt.drop + "」を" + count + "こ手に入れた！";
}

// ===== お守り作り =====

const CHARM_MAX = 5;
// use は、材料になる落とし物をくれる大物
const CHARMS = [
  { id: "power", name: "力のお守り",   effect: "こうげき +6", use: ["huntBear", "huntDragon"] },
  { id: "guard", name: "守りのお守り", effect: "ぼうぎょ +5", use: ["huntCrab", "huntGolem"] },
  { id: "luck",  name: "福のお守り",   effect: "戦いのお金 +10%", use: ["huntBee", "huntOcto"] }
];

// お守りの段階(script.js と battle.js からも使う)
function charmLevel(id) {
  return (game && game.charms && game.charms[id]) || 0;
}

// 次の段階に必要なもの
function charmCost(charm) {
  const next = charmLevel(charm.id) + 1;
  return { count: next, gold: next * 300 };
}

function showCharms(message) {
  const lines = CHARMS.map(function (charm) {
    const level = charmLevel(charm.id);
    if (level >= CHARM_MAX) return charm.name + " Lv" + level + "(最大)";
    const cost = charmCost(charm);
    const need = charm.use.map(function (id) {
      const hunt = HUNTS.find(function (h) { return h.id === id; });
      return hunt.drop + " " + (drops()[id] || 0) + "/" + cost.count;
    });
    return charm.name + " Lv" + level + "(1段階で" + charm.effect + ")\n　" + need.join("　") + "　" + cost.gold + "G";
  });
  const options = CHARMS.filter(function (charm) { return charmLevel(charm.id) < CHARM_MAX; }).map(function (charm) {
    return { label: charm.name + "を作る", action: function () { makeCharm(charm); } };
  });
  const back = function () { openAfter(); };
  options.push({ label: "もどる", action: back });
  showWindow((typeof message === "string" ? message + "\n" : "") + lines.join("\n") + "\nお金 " + game.gold + "G", options, back);
  windowBox.classList.add("full");
}

function makeCharm(charm) {
  const cost = charmCost(charm);
  const enough = game.gold >= cost.gold && charm.use.every(function (id) { return (drops()[id] || 0) >= cost.count; });
  if (!enough) {
    playEffect("warn");
    showCharms("材料かお金が足りないよ。");
    return;
  }
  game.gold -= cost.gold;
  for (const id of charm.use) drops()[id] -= cost.count;
  if (!game.charms) game.charms = {};
  game.charms[charm.id] = charmLevel(charm.id) + 1;
  playEffect("level");
  saveGame();
  showCharms(charm.name + "が Lv" + game.charms[charm.id] + " になった！");
}

// ===== 虫とり =====

const BUG_TIME = 20;   // 秒
const BUG_COUNT = 5;   // 一度に飛んでいる数
// weight が大きいほど、よく出る。speed=速さ
const BUGS = [
  { name: "モンシロチョウ", weight: 24, speed: 45,  gold: 5,   color: "#ffffff", type: "fly" },
  { name: "アゲハ",         weight: 18, speed: 60,  gold: 10,  color: "#f8d030", type: "fly" },
  { name: "テントウムシ",   weight: 18, speed: 30,  gold: 8,   color: "#e83030", type: "beetle" },
  { name: "セミ",           weight: 14, speed: 55,  gold: 12,  color: "#807050", type: "fly" },
  { name: "トンボ",         weight: 12, speed: 110, gold: 25,  color: "#40b0d8", type: "dragonfly" },
  { name: "カブトムシ",     weight: 8,  speed: 65,  gold: 50,  color: "#6a3818", type: "beetle" },
  { name: "クワガタ",       weight: 6,  speed: 75,  gold: 70,  color: "#282020", type: "beetle" },
  { name: "ホタル",         weight: 5,  speed: 90,  gold: 60,  color: "#d8ff70", type: "firefly" },
  { name: "金色のカブトムシ", weight: 1, speed: 140, gold: 400, color: "#ffd000", type: "beetle" }
];

function newBug() {
  let total = 0;
  for (const bug of BUGS) total += bug.weight;
  let roll = Math.random() * total;
  const bug = BUGS.find(function (b) { roll -= b.weight; return roll < 0; }) || BUGS[0];
  const angle = Math.random() * Math.PI * 2;
  return { bug: bug, x: 30 + Math.random() * 420, y: 40 + Math.random() * 270, angle: angle };
}

function startBugs() {
  after = { scene: "bugs", x: 240, y: 180, time: BUG_TIME, last: performance.now(), bugs: [], caught: [], gold: 0, swing: 0, text: "" };
  for (let i = 0; i < BUG_COUNT; i++) after.bugs.push(newBug());
  showWindow("虫をタップするか、矢印キーであみを動かして「あみをふる」！", [
    { label: "あみをふる", action: swingNet },
    { label: "やめる", action: finishBugs }
  ], finishBugs);
}

function swingNet() {
  const state = after;
  if (!state || state.scene !== "bugs") return;
  if (performance.now() - state.swing < 500) return;  // ふった直後は、まだふれない
  state.swing = performance.now();
  const index = state.bugs.findIndex(function (b) { return Math.hypot(b.x - state.x, b.y - state.y) < 34; });
  if (index < 0) {
    playEffect("select");
    return;
  }
  const bug = state.bugs[index].bug;
  if (!game.bugBook) game.bugBook = {};
  state.text = bug.name + (game.bugBook[bug.name] ? "" : "(はじめて！)");
  game.bugBook[bug.name] = (game.bugBook[bug.name] || 0) + 1;
  game.gold += bug.gold;
  state.gold += bug.gold;
  state.caught.push(bug.name);
  state.bugs[index] = newBug();
  playEffect("hit");
}

function updateBugs() {
  const state = after;
  const now = performance.now();
  const step = Math.min(0.05, (now - state.last) / 1000);
  state.last = now;
  if (heldDirection) {
    const [dx, dy] = heldVector();
    state.x = clamp(state.x + dx * 220 * step, 10, 470);
    state.y = clamp(state.y + dy * 220 * step, 10, 340);
  }
  for (const b of state.bugs) {
    // ふらふら飛んで、端ではね返る
    b.angle += (Math.random() - 0.5) * 4 * step;
    b.x += Math.cos(b.angle) * b.bug.speed * step;
    b.y += Math.sin(b.angle) * b.bug.speed * step;
    if (b.x < 20 || b.x > 460) b.angle = Math.PI - b.angle;
    if (b.y < 30 || b.y > 320) b.angle = -b.angle;
    b.x = clamp(b.x, 20, 460);
    b.y = clamp(b.y, 30, 320);
  }
  state.time -= step;
  if (state.time <= 0) finishBugs();
}

function finishBugs() {
  const state = after;
  if (!state || state.scene !== "bugs") return;
  if (performance.now() - state.swing < 500) return;  // ふった直後は、まだふれない
  after = { scene: "camp" };
  heldDirection = null;
  updateStatus();
  saveGame();
  const kinds = Object.keys(game.bugBook || {}).length;
  showWindow("虫を" + state.caught.length + "ひきつかまえて、逃がしてあげた。\n観察のごほうび " + state.gold + "G\n虫の図鑑 " + kinds + " / " + BUGS.length + "種類", [
    { label: "もう一回", action: startBugs },
    { label: "もどる", action: function () { openAfter(); } }
  ], function () { openAfter(); });
}

// ===== 宝さがし =====

const DIG_COLS = 6;
const DIG_ROWS = 4;
const DIG_TRIES = 6;  // ほれる回数

function startDig() {
  after = {
    scene: "dig",
    treasure: Math.floor(Math.random() * DIG_COLS * DIG_ROWS),
    dug: {},        // ほった場所 → 宝までの距離
    tries: DIG_TRIES,
    cursor: 0,
    done: false
  };
  showWindow("宝がどこかにうまっている。" + DIG_TRIES + "回までほれるよ。\n数字は、宝まで何マスか(たて＋よこ)。", [
    { label: "やめる", action: function () { openAfter(); } }
  ], function () { openAfter(); });
}

function digRect(index) {
  return { x: 36 + (index % DIG_COLS) * 68, y: 40 + Math.floor(index / DIG_COLS) * 68, w: 64, h: 64 };
}

function dig(index) {
  const state = after;
  if (state.done || state.dug[index] !== undefined) return;
  const far = Math.abs(index % DIG_COLS - state.treasure % DIG_COLS) +
    Math.abs(Math.floor(index / DIG_COLS) - Math.floor(state.treasure / DIG_COLS));
  state.dug[index] = far;
  state.tries--;
  playEffect("hit");
  if (far === 0) finishDig(true);
  else if (state.tries <= 0) finishDig(false);
}

function finishDig(found) {
  const state = after;
  state.done = true;
  let text = "ざんねん！　宝は見つからなかった。";
  if (found) {
    // 早く見つけるほど、ごほうびが多い
    const gold = 100 + state.tries * 80;
    game.gold += gold;
    game.digs = (game.digs || 0) + 1;
    text = "宝を見つけた！　" + gold + "G！";
    const painting = gainPainting();
    if (painting) text += "\n" + painting;
    else if (Math.random() < 0.3) {
      game.items.book++;
      text += "\nたつじんの本も入っていた！";
    }
    playEffect("chest");
  } else {
    playEffect("warn");
  }
  updateStatus();
  saveGame();
  showWindow(text, [
    { label: "もう一回", action: startDig },
    { label: "もどる", action: function () { openAfter(); } }
  ], function () { openAfter(); });
}

// ===== 絵 =====

function drawAfterScreen(time) {
  if (after.scene === "bugs") {
    updateBugs();
    if (after.scene === "bugs") {
      drawBugs(time);
      return;
    }
  }
  if (after.scene === "dig") {
    drawDig();
    return;
  }
  drawCamp(time);
}

function drawMeadow(time) {
  box(ctx, "#78b848", 0, 0, VIEW_W, VIEW_H);
  for (let i = 0; i < 60; i++) {
    const x = noise(i, 3, 1) * VIEW_W;
    const y = noise(i, 1, 7) * VIEW_H;
    stroke(ctx, "#5c9c38", 2, [x, y, x + Math.sin(time / 500 + i) * 3, y - 10]);
    if (i % 7 === 0) oval(ctx, i % 2 ? "#fff" : "#ffd850", x + 8, y, 3);
  }
}

// たき火のあるキャンプ
function drawCamp(time) {
  const sky = ctx.createLinearGradient(0, 0, 0, 200);
  sky.addColorStop(0, "#182858");
  sky.addColorStop(1, "#486898");
  box(ctx, sky, 0, 0, VIEW_W, 200);
  for (let i = 0; i < 40; i++) oval(ctx, "#fff", noise(i, 2, 9) * VIEW_W, noise(i, 5, 2) * 160, 1.2);
  box(ctx, "#385838", 0, 200, VIEW_W, VIEW_H - 200);
  shape(ctx, "#c89058", [50, 260, 120, 150, 190, 260]);
  shape(ctx, "#583820", [105, 260, 120, 200, 135, 260]);
  const flicker = Math.sin(time / 90) * 5;
  oval(ctx, "rgba(255,160,40,0.25)", 280, 260, 60, 40);
  shape(ctx, "#ff7028", [262, 272, 280, 222 + flicker, 298, 272]);
  shape(ctx, "#ffd040", [270, 272, 280, 244 - flicker, 290, 272]);
  stroke(ctx, "#583820", 8, [255, 278, 305, 270]);
  stroke(ctx, "#583820", 8, [255, 270, 305, 278]);
  ctx.save();
  ctx.translate(340, 220);
  ctx.scale(2, 2);
  drawPerson(ctx, MEMBERS.hero.look, 0, 0, "left", 0, "happy");
  ctx.restore();
}

function drawBug(bug, x, y, time) {
  const flap = Math.abs(Math.sin(time / 60 + x)) * 6;
  if (bug.type === "fly") {
    oval(ctx, bug.color, x - 6, y, 3 + flap, 8);
    oval(ctx, bug.color, x + 6, y, 3 + flap, 8);
    oval(ctx, "#403020", x, y, 2.5, 9);
  } else if (bug.type === "dragonfly") {
    oval(ctx, "rgba(230,250,255,0.8)", x - 10, y - 4, 10, 2 + flap / 3);
    oval(ctx, "rgba(230,250,255,0.8)", x + 10, y - 4, 10, 2 + flap / 3);
    oval(ctx, bug.color, x, y + 4, 3, 13);
    oval(ctx, "#203040", x, y - 9, 5);
  } else if (bug.type === "firefly") {
    oval(ctx, "rgba(220,255,120," + (0.25 + flap / 14) + ")", x, y + 4, 16, 16);
    oval(ctx, "#302820", x, y - 2, 5, 7);
    oval(ctx, bug.color, x, y + 5, 4, 4);
  } else {
    for (let i = -1; i <= 1; i++) stroke(ctx, "#201810", 2, [x - 13, y + i * 7, x, y + i * 3, x + 13, y + i * 7]);
    oval(ctx, bug.color, x, y, 9, 12);
    oval(ctx, "#181008", x, y - 11, 6, 5);
    if (bug.name === "テントウムシ") {
      [[-4, -2], [4, -2], [-3, 5], [3, 5]].forEach(function (p) { oval(ctx, "#181008", x + p[0], y + p[1], 2); });
    } else if (bug.name === "クワガタ") {
      stroke(ctx, "#181008", 3, [x - 3, y - 13, x - 9, y - 21, x - 3, y - 25]);
      stroke(ctx, "#181008", 3, [x + 3, y - 13, x + 9, y - 21, x + 3, y - 25]);
    } else {
      stroke(ctx, "#181008", 3.5, [x, y - 13, x, y - 23, x - 5, y - 27]);
      stroke(ctx, "#181008", 3, [x, y - 23, x + 5, y - 27]);
    }
  }
}

function drawBugs(time) {
  drawMeadow(time);
  for (const b of after.bugs) drawBug(b.bug, b.x, b.y, time);
  // あみ(ふった直後は大きくなる)
  const swing = performance.now() - after.swing < 180 ? 8 : 0;
  stroke(ctx, "#8a5828", 5, [after.x + 20, after.y + 22, after.x + 48, after.y + 56]);
  ctx.strokeStyle = "#fff";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(after.x, after.y, 30 + swing, 0, Math.PI * 2);
  ctx.stroke();
  box(ctx, "rgba(15,15,45,0.8)", 8, 8, 200, 28);
  label(ctx, "のこり " + Math.ceil(after.time) + "秒　" + after.caught.length + "ひき", 18, 22, 14);
  if (after.text && performance.now() - after.swing < 1200) label(ctx, after.text, 240, 60, 20, "#ffe27a", "center");
}

function drawDig() {
  box(ctx, "#c8a060", 0, 0, VIEW_W, VIEW_H);
  label(ctx, "のこり " + after.tries + "回", 240, 20, 16, "#fff", "center");
  for (let i = 0; i < DIG_COLS * DIG_ROWS; i++) {
    const r = digRect(i);
    const far = after.dug[i];
    box(ctx, far === undefined ? "#a87840" : "#6a4420", r.x, r.y, r.w, r.h);
    if (far === 0) drawChest(ctx, r.x + 16, r.y + 16, false);
    else if (far !== undefined) label(ctx, String(far), r.x + 32, r.y + 34, 26, far <= 2 ? "#ff9060" : "#a0d8ff", "center");
    else if (after.done && i === after.treasure) drawChest(ctx, r.x + 16, r.y + 16, false);
    else oval(ctx, "#c89858", r.x + 32, r.y + 40, 22, 10);
    if (i === after.cursor && !after.done) {
      ctx.strokeStyle = "#ffe27a";
      ctx.lineWidth = 3;
      ctx.strokeRect(r.x, r.y, r.w, r.h);
    }
  }
}

// ===== 操作 =====

canvas.addEventListener("pointerdown", function (event) {
  if (!after) return;
  const rect = canvas.getBoundingClientRect();
  const x = (event.clientX - rect.left) / rect.width * VIEW_W;
  const y = (event.clientY - rect.top) / rect.height * VIEW_H;
  if (after.scene === "bugs") {
    after.x = x;
    after.y = y;
    swingNet();
  } else if (after.scene === "dig") {
    for (let i = 0; i < DIG_COLS * DIG_ROWS; i++) {
      const r = digRect(i);
      if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) {
        after.cursor = i;
        dig(i);
        break;
      }
    }
  }
});

document.addEventListener("keydown", function (event) {
  if (!after || (after.scene !== "bugs" && after.scene !== "dig") || after.done) return;
  const key = keyName(event);
  const direction = KEYS[key];
  const confirm = key === "Enter" || key === " " || key === "z";
  if (!direction && !confirm) return;
  // ウィンドウのボタンには、伝えない
  event.preventDefault();
  event.stopImmediatePropagation();
  if (after.scene === "bugs") {
    if (direction) {
      heldKeys.add(direction);
      heldDirection = direction;
    } else if (!event.repeat) {
      swingNet();
    }
  } else if (direction) {
    const step = { left: -1, right: 1, up: -DIG_COLS, down: DIG_COLS }[direction];
    const total = DIG_COLS * DIG_ROWS;
    after.cursor = (after.cursor + step + total) % total;
  } else if (!event.repeat) {
    dig(after.cursor);
  }
}, true);
