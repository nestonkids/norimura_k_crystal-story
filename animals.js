// ===== どうぶつを育てる =====
// メニューの「どうぶつ小屋」で、どうぶつをむかえて育てる。
// ごはんをあげたり、なでたりすると大きくなる。大人になると、おくりものをくれる。
// (お腹がすいても元気がなくなることはなく、成長が止まるだけ)

// price=むかえるのに必要なお金　gift=おくりもの　gold / item=もらえるもの
const ANIMALS = {
  dog:     { name: "いぬ",     price: 100, color: "#c89058", gift: "ほりだした宝物",   gold: 60 },
  cat:     { name: "ねこ",     price: 100, color: "#e8a860", gift: "見つけたくすり草", item: "herb" },
  rabbit:  { name: "うさぎ",   price: 150, color: "#f4f0ec", gift: "あまい木の実",     item: "honey" },
  chicken: { name: "にわとり", price: 200, color: "#fff8e8", gift: "たまご",           gold: 90 },
  sheep:   { name: "ひつじ",   price: 400, color: "#f4ece0", gift: "ふわふわの毛",     gold: 170 },
  horse:   { name: "うま",     price: 800, color: "#8c5a34", gift: "草原で拾った宝",   gold: 320 }
};

// ----- 時間や成長の決まり -----
const ANIMAL_HUNGRY_TIME = 60 * 1000;      // ごはんのあと、お腹がすくまで
const ANIMAL_PET_TIME = 30 * 1000;         // なでて、また喜ぶまで
const ANIMAL_GIFT_TIME = 3 * 60 * 1000;    // おくりものができるまで
const ANIMAL_FOOD_PRICE = 5;               // ごはん1回のお金(1ぴきにつき)
const ANIMAL_CHILD = 6;                    // この成長で「こども」
const ANIMAL_ADULT = 15;                   // この成長で「おとな」

let ranch = false;      // どうぶつ小屋にいるか
let ranchHearts = 0;    // ハートを出し終える時刻

// 飼っているどうぶつの一覧(古い記録でも動くように用意する)
function myAnimals() {
  if (!game.animals) game.animals = [];
  return game.animals;
}

function animalStage(animal) {
  if (animal.growth >= ANIMAL_ADULT) return "おとな";
  return animal.growth >= ANIMAL_CHILD ? "こども" : "あかちゃん";
}

function isHungry(animal) {
  return Date.now() - animal.fedAt >= ANIMAL_HUNGRY_TIME;
}

function hasGift(animal) {
  return animal.growth >= ANIMAL_ADULT && Date.now() - animal.giftAt >= ANIMAL_GIFT_TIME;
}

// 成長させる。段階が変わったら、お知らせの文を返す
function growAnimal(animal, amount) {
  const before = animalStage(animal);
  animal.growth += amount;
  const after = animalStage(animal);
  if (before === after) return "";
  // 大人になった時から、おくりものの時間をはかる
  if (after === "おとな") animal.giftAt = Date.now();
  return "\n★ " + ANIMALS[animal.kind].name + "が「" + after + "」になった！";
}

// ----- 小屋のメニュー -----

function openRanch() {
  ranch = true;
  ranchMenu("どうぶつ小屋にようこそ。");
}

function leaveRanch() {
  ranch = false;
  closeWindow();
}

function ranchMenu(message) {
  updateStatus();  // 上に出ているお金を新しくする
  const count = myAnimals().length;
  const options = [];
  if (count) {
    options.push(
      { label: "ごはんをあげる", action: feedAnimals },
      { label: "なでる", action: petAnimals },
      { label: "おくりものをもらう", action: receiveGifts }
    );
  }
  if (count < Object.keys(ANIMALS).length) options.push({ label: "どうぶつをむかえる", action: adoptMenu });
  options.push({ label: "小屋を出る", action: leaveRanch });
  const text = count ? message : message + "\nまずは、どうぶつをむかえよう。";
  showWindow(text + "\nお金 " + game.gold + "G", options, leaveRanch);
}

function adoptMenu() {
  const options = Object.keys(ANIMALS)
    .filter(function (kind) { return !myAnimals().some(function (a) { return a.kind === kind; }); })
    .map(function (kind) {
      const data = ANIMALS[kind];
      return {
        label: data.name + "（" + data.price + "G）",
        action: function () { adopt(kind); }
      };
    });
  const back = function () { ranchMenu("どうする？"); };
  options.push({ label: "もどる", action: back });
  showWindow("どの子をむかえる？　お金 " + game.gold + "G", options, back);
}

function adopt(kind) {
  const data = ANIMALS[kind];
  if (game.gold < data.price) {
    playEffect("warn");
    ranchMenu("お金が足りないみたい。");
    return;
  }
  game.gold -= data.price;
  // fedAt などが 0 だと、すぐにお世話ができる
  myAnimals().push({ kind: kind, growth: 0, fedAt: 0, petAt: 0, giftAt: Date.now() });
  playEffect("level");
  saveGame();
  ranchMenu(data.name + "のあかちゃんが、やってきた！");
}

function feedAnimals() {
  const hungry = myAnimals().filter(isHungry);
  if (!hungry.length) {
    ranchMenu("みんな、お腹はいっぱい。");
    return;
  }
  let fed = 0;
  let news = "";
  for (const animal of hungry) {
    if (game.gold < ANIMAL_FOOD_PRICE) break;
    game.gold -= ANIMAL_FOOD_PRICE;
    animal.fedAt = Date.now();
    news += growAnimal(animal, 2);
    fed++;
  }
  playEffect(fed ? "heal" : "warn");
  saveGame();
  ranchMenu(fed ? fed + "ひきが、おいしそうに食べた。" + news : "お金が足りないみたい。");
}

function petAnimals() {
  const ready = myAnimals().filter(function (a) { return Date.now() - a.petAt >= ANIMAL_PET_TIME; });
  ranchHearts = performance.now() + 1500;
  playEffect("select");
  let news = "";
  for (const animal of ready) {
    animal.petAt = Date.now();
    news += growAnimal(animal, 1);
  }
  saveGame();
  ranchMenu(ready.length ? "みんな、うれしそう！" + news : "もう、まんぞくしているよ。少したってから、また、なでよう。");
}

function receiveGifts() {
  const ready = myAnimals().filter(hasGift);
  if (!ready.length) {
    const hasAdult = myAnimals().some(function (a) { return a.growth >= ANIMAL_ADULT; });
    ranchMenu(hasAdult ? "おくりものは、まだみたい。" : "おくりものは、大人になってから。");
    return;
  }
  const lines = [];
  for (const animal of ready) {
    const data = ANIMALS[animal.kind];
    animal.giftAt = Date.now();
    if (data.item) {
      game.items[data.item]++;
      lines.push(data.name + "：" + data.gift + "(" + ITEMS[data.item].name + ")");
    } else {
      game.gold += data.gold;
      lines.push(data.name + "：" + data.gift + "(" + data.gold + "G)");
    }
  }
  playEffect("chest");
  saveGame();
  ranchMenu("おくりものをもらった！\n" + lines.join("　"));
}

// ----- 小屋の絵 -----

function drawRanch(time) {
  const sky = ctx.createLinearGradient(0, 0, 0, 120);
  sky.addColorStop(0, "#8ad0ff");
  sky.addColorStop(1, "#e8f8ff");
  box(ctx, sky, 0, 0, VIEW_W, 120);
  box(ctx, "#8cc858", 0, 110, VIEW_W, VIEW_H - 110);
  // 小屋とさく
  box(ctx, "#c89060", 20, 58, 100, 70);
  shape(ctx, "#a84838", [10, 62, 70, 22, 130, 62]);
  box(ctx, "#5a3820", 55, 88, 30, 40);
  for (let x = 140; x < VIEW_W; x += 34) box(ctx, "#b88858", x, 96, 8, 34);
  box(ctx, "#d0a070", 136, 104, VIEW_W - 136, 6);

  const now = performance.now();
  myAnimals().forEach(function (animal, i) {
    const data = ANIMALS[animal.kind];
    // 2だんに分けて、ゆっくり行ったり来たりする
    const column = i % 3;
    const move = Math.sin(time / 1600 + i * 2);
    const x = 90 + column * 150 + move * 34;
    const y = 190 + Math.floor(i / 3) * 105;
    const size = animal.growth >= ANIMAL_ADULT ? 1.25 : animal.growth >= ANIMAL_CHILD ? 0.95 : 0.7;
    drawAnimal(animal.kind, x, y, size, Math.cos(time / 1600 + i * 2) > 0, time + i * 500);

    label(ctx, data.name + "（" + animalStage(animal) + "）", x, y + 34, 12, "#fff", "center");
    if (hasGift(animal)) label(ctx, "おくりもの！", x, y - 46, 12, "#ffe27a", "center");
    else if (isHungry(animal)) label(ctx, "お腹すいた", x, y - 46, 12, "#ffd0a0", "center");
    if (now < ranchHearts) drawHeart(x + 46, y - 30 - (1500 - (ranchHearts - now)) / 60);
  });
}

function drawHeart(x, y) {
  oval(ctx, "#ff6080", x - 4, y, 5);
  oval(ctx, "#ff6080", x + 4, y, 5);
  shape(ctx, "#ff6080", [x - 9, y + 2, x + 9, y + 2, x, y + 12]);
}

// どうぶつ1ぴき。(x, y) は体の中心。right なら右向き
function drawAnimal(kind, x, y, size, right, time) {
  const color = ANIMALS[kind].color;
  const step = Math.sin(time / 160) * 3;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(right ? size : -size, size);
  oval(ctx, "rgba(0,0,0,0.18)", 0, 24, 26, 6);

  if (kind === "chicken") {
    stroke(ctx, "#e89820", 3, [-5, 12, -5 + step, 24]);
    stroke(ctx, "#e89820", 3, [6, 12, 6 - step, 24]);
    oval(ctx, color, -2, 4, 18, 15);
    shape(ctx, color, [-16, 0, -30, -14, -12, -8]);
    oval(ctx, color, 12, -12, 10, 10);
    oval(ctx, "#e83838", 10, -23, 5, 5);
    shape(ctx, "#f0a020", [20, -14, 30, -10, 20, -6]);
    oval(ctx, "#222", 15, -14, 2);
    ctx.restore();
    return;
  }

  const leg = kind === "horse" ? 8 : 0;  // 馬は足が長い
  [-14, -5, 7, 15].forEach(function (lx, i) {
    stroke(ctx, kind === "sheep" ? "#584838" : color, 5, [lx, 8, lx + (i % 2 ? step : -step), 22 + leg / 2]);
  });
  if (kind === "sheep") {
    for (let i = 0; i < 8; i++) oval(ctx, color, Math.cos(i * 0.8) * 16, Math.sin(i * 0.8) * 9, 11);
    oval(ctx, color, 0, 0, 18, 13);
    oval(ctx, "#584838", 22, -6, 10, 11);
    oval(ctx, color, 20, -17, 9, 5);
    oval(ctx, "#fff", 25, -8, 2.5);
    ctx.restore();
    return;
  }

  oval(ctx, color, 0, 3, 22, 13);
  // しっぽ
  if (kind === "cat") stroke(ctx, color, 5, [-20, 0, -30, -8, -28, -22]);
  else if (kind === "rabbit") oval(ctx, "#fff", -23, -1, 7);
  else if (kind === "horse") stroke(ctx, "#402818", 8, [-21, -2, -31, 8, -30, 20]);
  else stroke(ctx, color, 6, [-20, 0, -30, -12 + step]);

  const hy = kind === "horse" ? -20 : -10;
  if (kind === "horse") stroke(ctx, color, 14, [12, 0, 20, -16]);
  // 耳
  if (kind === "rabbit") {
    oval(ctx, color, 14, hy - 18, 4, 14);
    oval(ctx, color, 23, hy - 18, 4, 14);
    oval(ctx, "#f0a8b0", 23, hy - 18, 1.8, 9);
  } else if (kind === "dog") {
    oval(ctx, "#8c5a34", 10, hy - 3, 6, 11);
  } else {
    shape(ctx, color, [10, hy - 6, 13, hy - 20, 20, hy - 9]);
    shape(ctx, color, [21, hy - 9, 27, hy - 20, 30, hy - 5]);
  }
  oval(ctx, color, 20, hy, 13, 12);
  if (kind === "horse") {
    oval(ctx, color, 30, hy + 5, 10, 8);
    stroke(ctx, "#402818", 6, [13, hy - 10, 6, hy + 6, 4, hy + 16]);
  }
  oval(ctx, "#222", 24, hy - 2, 2.5);
  oval(ctx, "#d06070", kind === "horse" ? 38 : 32, hy + 4, 2.5);
  if (kind === "cat") {
    stroke(ctx, "#806040", 1, [28, hy + 4, 42, hy + 1]);
    stroke(ctx, "#806040", 1, [28, hy + 6, 42, hy + 8]);
  }
  ctx.restore();
}
