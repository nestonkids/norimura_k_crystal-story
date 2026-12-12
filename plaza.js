// ===== お楽しみ広場 =====
// レストラン … 食事で回復する／お店のお手伝い(注文を覚えて料理を出す)
// 遊び場     … 絵あわせ・たいこ・おみくじ

// ----- 料理 -----
// hp / mp は、回復する割合
const DISHES = [
  { id: "onigiri", name: "おにぎり",     price: 20,  hp: 0.3, mp: 0 },
  { id: "curry",   name: "カレー",       price: 50,  hp: 0.6, mp: 0.2 },
  { id: "ramen",   name: "ラーメン",     price: 60,  hp: 0.5, mp: 0.5 },
  { id: "sushi",   name: "おすし",       price: 90,  hp: 0.8, mp: 0.8 },
  { id: "pudding", name: "プリン",       price: 40,  hp: 0.1, mp: 0.6 },
  { id: "feast",   name: "ごちそう",     price: 160, hp: 1,   mp: 1 }
];

const SERVE_GUESTS = 5;     // お手伝いで来るお客さんの数
const SERVE_PAY = 12;       // 料理1品あたりのお礼
const SERVE_SHOW = 900;     // 注文を見せる時間(1品あたりミリ秒)
const TAIKO_BEATS = 10;     // たいこをたたく回数
const TAIKO_SPEED = 1500;   // 印が端から端まで動く時間(ミリ秒)

// いま広場で何をしているか(広場にいないときは null)
let plaza = null;

function openPlaza(message) {
  plaza = { scene: "square" };
  playMusic("village");
  showWindow(message || "お楽しみ広場へようこそ！", [
    { label: "レストラン", action: function () { openRestaurant(); } },
    { label: "絵あわせ", action: startPairs },
    { label: "たいこ", action: startTaiko },
    { label: "おみくじ", action: drawOmikuji },
    { label: "広場を出る", action: leavePlaza }
  ], leavePlaza);
}

function leavePlaza() {
  plaza = null;
  playMusic(MAPS[game.map].music);
  closeWindow();
}

// 広場の中で、最高記録を残す
function plazaRecord(name, score) {
  if (!game.plazaBest) game.plazaBest = {};
  if (score <= (game.plazaBest[name] || 0)) return false;
  game.plazaBest[name] = score;
  return true;
}

// ----- レストラン -----

function openRestaurant(message) {
  plaza = { scene: "restaurant", dish: null };
  updateStatus();
  showWindow((message || "いらっしゃいませ！") + "\nお金 " + game.gold + "G", [
    { label: "食事をする", action: showDishMenu },
    { label: "お手伝いをする", action: startServing },
    { label: "広場にもどる", action: function () { openPlaza(); } }
  ], function () { openPlaza(); });
}

function showDishMenu() {
  const options = DISHES.map(function (dish) {
    return {
      label: dish.name + "（" + dish.price + "G）",
      action: function () { eat(dish); }
    };
  });
  options.push({ label: "もどる", action: function () { openRestaurant(); } });
  showWindow("何を食べる？　お金 " + game.gold + "G", options, function () { openRestaurant(); });
  windowBox.classList.add("full");
}

function eat(dish) {
  if (game.gold < dish.price) {
    playEffect("warn");
    openRestaurant("お金が足りないみたい。お手伝いをすると、もらえるよ。");
    return;
  }
  game.gold -= dish.price;
  for (const member of game.party.concat(game.reserve)) {
    member.hp = Math.min(maxHp(member), member.hp + Math.ceil(maxHp(member) * dish.hp));
    member.mp = Math.min(maxMp(member), member.mp + Math.ceil(maxMp(member) * dish.mp));
  }
  playEffect("heal");
  saveGame();
  openRestaurant("みんなで" + dish.name + "を食べた！　おいしい！\n元気が出てきた。");
  plaza.dish = dish.id;
}

// ----- お店のお手伝い -----

function startServing() {
  plaza = { scene: "serve", guest: 0, earned: 0, correct: 0, order: [], tray: [], showing: false };
  nextGuest("お手伝い、よろしくね！　注文を覚えて、同じ順に出そう。");
}

function nextGuest(message) {
  const state = plaza;
  state.guest++;
  state.tray = [];
  // あとのお客さんほど、たくさん注文する
  const count = state.guest <= 2 ? 2 : state.guest <= 4 ? 3 : 4;
  state.order = [];
  for (let i = 0; i < count; i++) state.order.push(DISHES[Math.floor(Math.random() * (DISHES.length - 1))]);
  state.showing = true;
  showWindow(message + "\n" + state.guest + "人目の注文を、よく見てね。", [
    { label: "やめる", action: finishServing }
  ], finishServing);

  setTimeout(function () {
    // とちゅうでやめたときは、何もしない
    if (plaza !== state) return;
    state.showing = false;
    askDish();
  }, 800 + SERVE_SHOW * count);
}

function askDish() {
  const options = DISHES.slice(0, DISHES.length - 1).map(function (dish) {
    return { label: dish.name, action: function () { serveDish(dish); } };
  });
  options.push({ label: "やめる", action: finishServing });
  showWindow((plaza.tray.length + 1) + "品目は、どれ？", options, finishServing);
}

function serveDish(dish) {
  const state = plaza;
  const wanted = state.order[state.tray.length];
  state.tray.push(dish);

  if (dish !== wanted) {
    playEffect("warn");
    endGuest("お客さん「あれ、ちがうみたい……。」\n正しくは「" + wanted.name + "」だったよ。");
  } else if (state.tray.length < state.order.length) {
    askDish();
  } else {
    const pay = SERVE_PAY * state.order.length;
    game.gold += pay;
    state.earned += pay;
    state.correct++;
    playEffect("win");
    endGuest("お客さん「ありがとう！　おいしそう！」\nお礼に " + pay + "G もらった。");
  }
}

function endGuest(text) {
  updateStatus();
  saveGame();
  if (plaza.guest >= SERVE_GUESTS) {
    showWindow(text, [{ label: "つぎへ", action: finishServing }]);
  } else {
    showWindow(text, [
      { label: "次のお客さん", action: function () { nextGuest("いらっしゃいませ！"); } },
      { label: "やめる", action: finishServing }
    ], finishServing);
  }
}

function finishServing() {
  const state = plaza;
  const isNew = plazaRecord("serve", state.correct);
  game.served = (game.served || 0) + state.correct;
  saveGame();
  openRestaurant("おつかれさま！　" + state.correct + "人に料理を出して、" + state.earned + "G もらった。" + (isNew ? "\n★ 新記録！" : ""));
}

// ----- 絵あわせ(神経衰弱) -----

const PAIR_KINDS = ["dog", "cat", "rabbit", "chicken", "sheep", "horse"];

function startPairs() {
  // 同じ絵を2まいずつ用意して、まぜる
  const cards = PAIR_KINDS.concat(PAIR_KINDS);
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
  plaza = {
    scene: "pairs",
    cards: cards.map(function (kind) { return { kind: kind, open: false, done: false }; }),
    picked: [],   // いま表にしている札の番号
    turns: 0,
    cursor: 0,    // 矢印キーで選んでいる札
    finished: false
  };
  showWindow("同じ絵を2まいずつ、めくってそろえよう。\n札をタップするか、矢印キーと Enter でめくれるよ。", [
    { label: "やめる", action: function () { openPlaza(); } }
  ], function () { openPlaza(); });
}

// 札の場所(4れつ×3だん)
function cardRect(index) {
  return { x: 42 + (index % 4) * 102, y: 22 + Math.floor(index / 4) * 106, w: 90, h: 96 };
}

function flipCard(index) {
  const state = plaza;
  const card = state.cards[index];
  if (state.finished || state.picked.length >= 2 || card.open || card.done) return;
  card.open = true;
  state.picked.push(index);
  playEffect("select");
  if (state.picked.length < 2) return;

  state.turns++;
  const first = state.cards[state.picked[0]];
  if (first.kind === card.kind) {
    first.done = true;
    card.done = true;
    state.picked = [];
    playEffect("heal");
    if (state.cards.every(function (c) { return c.done; })) finishPairs();
  } else {
    // ちがったら、少し見せてから裏にもどす
    setTimeout(function () {
      first.open = false;
      card.open = false;
      state.picked = [];
    }, 900);
  }
}

function finishPairs() {
  const state = plaza;
  state.finished = true;
  // 少ない回数でそろえるほど、ごほうびが多い
  const prize = Math.max(10, 100 - (state.turns - 6) * 8);
  game.gold += prize;
  const isNew = plazaRecord("pairs", 100 - state.turns);
  game.plays = (game.plays || 0) + 1;
  playEffect("win");
  updateStatus();
  saveGame();
  showWindow(state.turns + "回で、ぜんぶそろった！\nごほうびに " + prize + "G もらった。" + (isNew ? "\n★ 新記録！" : ""), [
    { label: "もう一回", action: startPairs },
    { label: "広場にもどる", action: function () { openPlaza(); } }
  ], function () { openPlaza(); });
}

// ----- たいこ -----

function startTaiko() {
  plaza = { scene: "taiko", beat: 0, score: 0, start: performance.now(), text: "", hitAt: 0, finished: false };
  showWindow("印がまん中の輪に来たら「ドン！」\n全部で" + TAIKO_BEATS + "回。", [
    { label: "ドン！", action: hitTaiko },
    { label: "やめる", action: function () { openPlaza(); } }
  ], function () { openPlaza(); });
}

// 印の場所(0=左はし 0.5=まん中 1=右はし)
function taikoPosition() {
  const speed = TAIKO_SPEED - plaza.beat * 60;  // だんだん速くなる
  return ((performance.now() - plaza.start) % speed) / speed;
}

function hitTaiko() {
  playEffect("taiko");
  const far = Math.abs(taikoPosition() - 0.5);
  plaza.hitAt = performance.now();
  if (far < 0.05) {
    plaza.score += 2;
    plaza.text = "ぴったり！";
    playEffect("level");
  } else if (far < 0.13) {
    plaza.score += 1;
    plaza.text = "いいね！";
    playEffect("hit");
  } else {
    plaza.text = "おしい！";
    playEffect("select");
  }
  plaza.beat++;
  plaza.start = performance.now();
  if (plaza.beat >= TAIKO_BEATS) finishTaiko();
}

function finishTaiko() {
  const score = plaza.score;
  const prize = score * 4;
  plaza.finished = true;
  game.gold += prize;
  const isNew = plazaRecord("taiko", score);
  game.plays = (game.plays || 0) + 1;
  updateStatus();
  saveGame();
  showWindow("演奏おわり！　" + score + "点\nごほうびに " + prize + "G もらった。" + (isNew ? "\n★ 新記録！" : ""), [
    { label: "もう一回", action: startTaiko },
    { label: "広場にもどる", action: function () { openPlaza(); } }
  ], function () { openPlaza(); });
}

// ----- おみくじ(1日1回) -----

const FORTUNES = [
  { name: "大吉", weight: 2, gold: 100, text: "何をやってもうまくいきそう！" },
  { name: "中吉", weight: 3, gold: 50,  text: "いいことがありそう。" },
  { name: "小吉", weight: 3, gold: 30,  text: "小さな幸せが見つかるよ。" },
  { name: "吉",   weight: 4, gold: 20,  text: "のんびりいこう。" },
  { name: "末吉", weight: 2, gold: 10,  text: "これから、だんだん良くなる。" }
];

function drawOmikuji() {
  const today = new Date().toDateString();
  if (game.omikujiDay === today) {
    openPlaza("おみくじは1日1回。また明日ひいてね。");
    return;
  }
  let total = 0;
  for (const fortune of FORTUNES) total += fortune.weight;
  let roll = Math.random() * total;
  const fortune = FORTUNES.find(function (f) { roll -= f.weight; return roll < 0; }) || FORTUNES[0];

  game.omikujiDay = today;
  game.gold += fortune.gold;
  plaza = { scene: "omikuji", result: fortune.name };
  playEffect("chest");
  updateStatus();
  saveGame();
  showWindow("【" + fortune.name + "】　" + fortune.text + "\nおまけに " + fortune.gold + "G もらった。", [
    { label: "広場にもどる", action: function () { openPlaza(); } }
  ], function () { openPlaza(); });
}

// ----- 絵 -----

function drawPlazaScreen(time) {
  if (plaza.scene === "restaurant" || plaza.scene === "serve") drawRestaurant(time);
  else if (plaza.scene === "pairs") drawPairs();
  else if (plaza.scene === "taiko") drawTaiko(time);
  else drawSquare(time);
}

// 広場(ちょうちんと屋台)
function drawSquare(time) {
  const sky = ctx.createLinearGradient(0, 0, 0, 220);
  sky.addColorStop(0, "#28205c");
  sky.addColorStop(1, "#f09868");
  box(ctx, sky, 0, 0, VIEW_W, 220);
  box(ctx, "#a88860", 0, 220, VIEW_W, VIEW_H - 220);
  stroke(ctx, "#302018", 2, [0, 40, 160, 66, 320, 66, 480, 40]);
  for (let i = 0; i < 8; i++) {
    const x = 30 + i * 60;
    const y = 72 + Math.sin(time / 500 + i) * 3;
    oval(ctx, "rgba(255,200,100,0.25)", x, y, 22, 24);
    oval(ctx, i % 2 ? "#f04838" : "#ffd050", x, y, 12, 15);
  }
  ["#d84848", "#3878c8", "#48a058"].forEach(function (color, i) {
    const x = 40 + i * 150;
    box(ctx, "#6a4428", x, 150, 100, 90);
    for (let s = 0; s < 5; s++) box(ctx, s % 2 ? "#fff" : color, x - 8 + s * 23, 130, 23, 28);
  });
  drawPerson(ctx, MEMBERS.hero.look, 224, 268, "down", 0, "happy");

  if (plaza.scene === "omikuji") {
    box(ctx, "#f8f0dc", 190, 90, 100, 150);
    box(ctx, "#c8382c", 190, 90, 100, 22);
    label(ctx, "おみくじ", 240, 101, 13, "#fff", "center");
    label(ctx, plaza.result, 240, 170, 36, "#c8382c", "center");
  }
}

function drawRestaurant(time) {
  box(ctx, "#f0d8a8", 0, 0, VIEW_W, VIEW_H);
  box(ctx, "#a86838", 0, 236, VIEW_W, VIEW_H - 236);
  // のれん
  for (let i = 0; i < 6; i++) box(ctx, "#c83830", 60 + i * 60, 0, 56, 44 + Math.sin(time / 400 + i) * 2);
  label(ctx, "レストラン", 240, 20, 18, "#fff", "center");
  // カウンター
  box(ctx, "#8a5028", 0, 200, VIEW_W, 40);
  box(ctx, "#c88850", 0, 200, VIEW_W, 7);
  // 店の人
  drawBigPerson({ body: "#f8f8f8", hair: "#483020", style: "short" }, 40, 130, "happy");

  if (plaza.scene === "restaurant") {
    drawBigPerson(MEMBERS.hero.look, 320, 215, plaza.dish ? "happy" : undefined);
    if (plaza.dish) drawDish(plaza.dish, 240, 190, 2);
    return;
  }

  // お手伝い:お客さんと、注文
  const looks = [VILLAGER, GRANNY, WORKER, { body: "#e87898", hair: "#282020", style: "long" }, { body: "#4878c0", hair: "#c89040", style: "spike" }];
  drawBigPerson(looks[(plaza.guest - 1) % looks.length], 380, 125, undefined);
  label(ctx, plaza.guest + " / " + SERVE_GUESTS + "人目", 420, 64, 13, "#5a3820", "center");

  const count = plaza.order.length;
  box(ctx, "#fff", 240 - count * 44, 70, count * 88, 80);
  plaza.order.forEach(function (dish, i) {
    const x = 240 - count * 44 + 44 + i * 88;
    if (plaza.showing) {
      drawDish(dish.id, x, 102, 1.3);
      label(ctx, (i + 1) + "." + dish.name, x, 136, 11, "#5a3820", "center");
    } else {
      label(ctx, "？", x, 110, 30, "#b08860", "center");
    }
  });
  // おぼんに乗せた料理
  box(ctx, "#6a3818", 120, 262, 240, 56);
  plaza.tray.forEach(function (dish, i) { drawDish(dish.id, 154 + i * 58, 288, 1.1); });
}

function drawBigPerson(look, x, y, mood) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(2.4, 2.4);
  drawPerson(ctx, look, 0, 0, "down", 0, mood);
  ctx.restore();
}

// 料理の絵。(x, y) は器の中心
function drawDish(id, x, y, size) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size, size);
  oval(ctx, "rgba(0,0,0,0.18)", 0, 14, 24, 5);
  if (id === "onigiri") {
    shape(ctx, "#fff", [-16, 12, 0, -16, 16, 12]);
    box(ctx, "#283820", -7, 2, 14, 10);
  } else if (id === "curry") {
    oval(ctx, "#e8e8f0", 0, 6, 26, 11);
    oval(ctx, "#fff", -9, 2, 13, 8);
    oval(ctx, "#b87020", 8, 4, 15, 8);
    oval(ctx, "#e85828", 9, 1, 4, 3);
  } else if (id === "ramen") {
    shape(ctx, "#c83830", [-22, -2, 22, -2, 14, 14, -14, 14]);
    oval(ctx, "#f0c060", 0, -2, 22, 7);
    oval(ctx, "#fff", -8, -3, 6, 4);
    oval(ctx, "#f09820", -8, -3, 2.5);
    box(ctx, "#385838", 5, -9, 8, 9);
  } else if (id === "sushi") {
    box(ctx, "#a87040", -24, 6, 48, 6);
    ["#f06848", "#ffd850", "#f8a0a0"].forEach(function (color, i) {
      oval(ctx, "#fff", -15 + i * 15, 3, 7, 5);
      oval(ctx, color, -15 + i * 15, -1, 8, 4);
    });
  } else if (id === "pudding") {
    oval(ctx, "#e8e8f0", 0, 12, 22, 5);
    shape(ctx, "#ffd860", [-10, -10, 10, -10, 16, 12, -16, 12]);
    oval(ctx, "#8a4818", 0, -10, 10, 4);
    oval(ctx, "#e83848", 0, -15, 3.5);
  } else {
    oval(ctx, "#f8e8c0", 0, 8, 28, 10);
    oval(ctx, "#c06830", -8, 0, 11, 9);
    oval(ctx, "#48a048", 11, 1, 9, 8);
    oval(ctx, "#e84838", 2, 6, 6, 6);
    shape(ctx, "#fff8b0", [0, -22, 3, -14, 11, -13, 3, -10, 0, -3, -3, -10, -11, -13, -3, -14]);
  }
  ctx.restore();
}

function drawPairs() {
  box(ctx, "#2c6848", 0, 0, VIEW_W, VIEW_H);
  plaza.cards.forEach(function (card, i) {
    const r = cardRect(i);
    if (card.open || card.done) {
      box(ctx, card.done ? "#d8f0c0" : "#fff8e8", r.x, r.y, r.w, r.h);
      drawAnimal(card.kind, r.x + r.w / 2 - 4, r.y + r.h / 2 + 6, 1, true, 0);
    } else {
      box(ctx, "#c84848", r.x, r.y, r.w, r.h);
      box(ctx, "#e87870", r.x + 6, r.y + 6, r.w - 12, r.h - 12);
      label(ctx, "？", r.x + r.w / 2, r.y + r.h / 2, 30, "#fff", "center");
    }
    if (i === plaza.cursor && !plaza.finished) {
      ctx.strokeStyle = "#ffe27a";
      ctx.lineWidth = 4;
      ctx.strokeRect(r.x - 2, r.y - 2, r.w + 4, r.h + 4);
    }
  });
}

function drawTaiko(time) {
  drawSquare(time);
  box(ctx, "rgba(20,16,40,0.75)", 20, 96, 440, 70);
  ctx.strokeStyle = "#ffe27a";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(240, 131, 24, 0, Math.PI * 2);
  ctx.stroke();
  if (!plaza.finished) oval(ctx, "#ff7050", 40 + taikoPosition() * 400, 131, 17);

  // たいこ(たたくと、へこむ)
  const hit = performance.now() - plaza.hitAt < 150 ? 5 : 0;
  oval(ctx, "#8a3820", 240, 248, 62, 52);
  oval(ctx, "#f4e4c0", 240, 244 + hit, 50 - hit, 40 - hit);
  label(ctx, plaza.beat + " / " + TAIKO_BEATS + "　" + plaza.score + "点", 240, 184, 16, "#fff", "center");
  if (plaza.text) label(ctx, plaza.text, 240, 70, 26, "#ffe27a", "center");
}

// ----- 絵あわせの操作 -----

canvas.addEventListener("pointerdown", function (event) {
  if (!plaza || plaza.scene !== "pairs") return;
  const rect = canvas.getBoundingClientRect();
  const x = (event.clientX - rect.left) / rect.width * VIEW_W;
  const y = (event.clientY - rect.top) / rect.height * VIEW_H;
  for (let i = 0; i < plaza.cards.length; i++) {
    const r = cardRect(i);
    if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) {
      plaza.cursor = i;
      flipCard(i);
    }
  }
});

document.addEventListener("keydown", function (event) {
  if (!plaza || plaza.scene !== "pairs" || plaza.finished) return;
  const key = keyName(event);
  const direction = KEYS[key];
  const confirm = key === "Enter" || key === " " || key === "z";
  if (!direction && !confirm) return;
  // ウィンドウのボタンには、伝えない
  event.preventDefault();
  event.stopImmediatePropagation();
  if (direction) {
    const step = { left: -1, right: 1, up: -4, down: 4 }[direction];
    plaza.cursor = (plaza.cursor + step + 12) % 12;
  } else if (!event.repeat) {
    flipCard(plaza.cursor);
  }
}, true);
