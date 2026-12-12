// ===== ソラのおうち(クリア後のおたのしみ) =====
// はたけ・りょうり・おしゃべり・もようがえ。
// (画面の絵は homescene.js、会話の文章は hometalk.js)

// ----- データ -----

// やさい(minutes=育つまでの分数、seed=たねの値段、sell=1こ売る値段)
const CROPS = {
  carrot:     { name: "にんじん",   minutes: 1,  seed: 10,  sell: 12,  color: "#ff8c30" },
  tomato:     { name: "トマト",     minutes: 2,  seed: 15,  sell: 18,  color: "#f04040" },
  strawberry: { name: "いちご",     minutes: 3,  seed: 25,  sell: 30,  color: "#ff5080" },
  pumpkin:    { name: "かぼちゃ",   minutes: 5,  seed: 40,  sell: 55,  color: "#e8a020" },
  starflower: { name: "ほしの花",   minutes: 10, seed: 100, sell: 160, color: "#ffe860" }
};
const PLOT_COUNT = 6;          // はたけの数
const WATER_RATE = 0.6;        // 水やりをすると、育つ時間がこの割合になる

// 材料の名前(やさいと、釣ったさかな)
function foodName(id) {
  return id === "fish" ? "さかな" : CROPS[id].name;
}

// りょうり(need=材料、heart=なかよし度の上がり方、bonus=はじめて食べたときに全員が強くなる量)
const RECIPES = {
  soup:   { name: "にんじんスープ",   need: { carrot: 2 },                  heart: 8,  bonus: { hp: 10 } },
  salad:  { name: "トマトサラダ",     need: { tomato: 2, carrot: 1 },       heart: 12, bonus: { mp: 5 } },
  grill:  { name: "さかなのしおやき", need: { fish: 2 },                    heart: 12, bonus: { atk: 2 } },
  cake:   { name: "いちごケーキ",     need: { strawberry: 3 },              heart: 18, bonus: { mp: 8 } },
  gratin: { name: "かぼちゃグラタン", need: { pumpkin: 2, fish: 1 },        heart: 25, bonus: { def: 3 } },
  jelly:  { name: "ほしのゼリー",     need: { starflower: 1, strawberry: 2 }, heart: 40, bonus: { atk: 3, def: 3 } }
};

// 家具(買うと、部屋にかざられる)
const FURNITURE = {
  rug:       { name: "ふかふかじゅうたん", price: 200 },
  plant:     { name: "大きな植木ばち",     price: 300 },
  table:     { name: "みんなのテーブル",   price: 500 },
  bookshelf: { name: "本だな",             price: 800 },
  fireplace: { name: "あったかだんろ",     price: 1200 },
  aquarium:  { name: "水そう",             price: 2000 },
  telescope: { name: "ぼうえんきょう",     price: 3000 }
};

const HEART_POINT = 30;        // ハート1つ分のポイント
const HEART_MAX = 5;
const TALK_WAIT = 5 * 60000;   // おしゃべりでポイントが増えるのは5分に1回

let home = null;  // おうちにいるときの情報(いないときは null)

// おうちの記録を用意する(古いセーブデータでも動くように、足りないものは補う)
function homeData() {
  if (!game.home) game.home = {};
  const data = game.home;
  if (!data.plots) data.plots = new Array(PLOT_COUNT).fill(null);
  if (!data.pantry) data.pantry = {};
  if (!data.furniture) data.furniture = {};
  if (!data.hearts) data.hearts = {};
  if (!data.seen) data.seen = {};
  if (!data.talkedAt) data.talkedAt = {};
  if (!data.cooked) data.cooked = {};
  return data;
}

// 月のぬしをしずめた(ゲームをクリアした)ら、おうちに帰れる
function homeUnlocked() {
  return isBossCleared(7);
}

// ----- 出入り -----

function enterHome() {
  stopTapWalk();
  home = { popups: [], happyUntil: 0 };
  homeData();
  playMusic("village");
  startTransition("map", "ソラのおうち");
  if (!homeData().visited) {
    homeData().visited = true;
    homeSay("長い旅がおわって、ソラは自分の家をもった。\nはたけをたがやしたり、りょうりをしたり、\nのんびりすごそう。仲間をタップすると、おしゃべりできるよ。");
    return;
  }
  homeMenu();
}

function leaveHome() {
  home = null;
  playMusic(MAPS[game.map].music);
  closeWindow();
}

// おうちの中で、メッセージを出したら、おうちのメニューにもどる
function homeSay(text) {
  say(text, homeMenu);
}

function homeMenu() {
  saveGame();
  updateStatus();
  showWindow("なにをする？", [
    { label: "はたけ", action: farmMenu },
    { label: "りょうり", action: cookMenu },
    { label: "おしゃべり", action: talkMenu },
    { label: "もようがえ", action: decorateMenu },
    { label: "ひと休み", action: rest },
    { label: "出かける", action: leaveHome }
  ], leaveHome);
  home.idle = true;  // このメニューのときは、画面をタップして遊べる
}

function rest() {
  healAll();
  playEffect("heal");
  homeSay("ふかふかのベッドで、ひと休み。\nみんなのHPとMPが、すっかり回復した。");
}

// ----- はたけ -----

// そのはたけが育った割合(0〜1)
function growth(plot) {
  const need = CROPS[plot.crop].minutes * 60000 * (plot.watered ? WATER_RATE : 1);
  return Math.min(1, (Date.now() - plot.planted) / need);
}

// いちばん早く育つまでの、のこり時間(秒)
function nextHarvestSeconds() {
  let best = null;
  for (const plot of homeData().plots) {
    if (!plot || growth(plot) >= 1) continue;
    const need = CROPS[plot.crop].minutes * 60000 * (plot.watered ? WATER_RATE : 1);
    const left = Math.ceil((plot.planted + need - Date.now()) / 1000);
    if (best === null || left < best) best = left;
  }
  return best;
}

function farmMenu() {
  home.idle = false;
  const plots = homeData().plots;
  const ready = plots.filter(function (p) { return p && growth(p) >= 1; }).length;
  const empty = plots.filter(function (p) { return !p; }).length;
  const dry = plots.filter(function (p) { return p && !p.watered && growth(p) < 1; }).length;

  let text = "はたけ：あいている " + empty + "　/　しゅうかくできる " + ready;
  const left = nextHarvestSeconds();
  if (left !== null) text += "\nつぎのしゅうかくまで、あと " + Math.floor(left / 60) + "分" + (left % 60) + "秒";

  const options = [];
  if (ready) options.push({ label: "しゅうかくする（" + ready + "）", action: harvest });
  if (empty) options.push({ label: "たねをまく", action: seedMenu });
  if (dry) options.push({ label: "水やり", action: water });
  options.push({ label: "やさいを売る", action: sellMenu });
  options.push({ label: "もどる", action: homeMenu });
  showWindow(text, options, homeMenu);
}

function seedMenu() {
  const options = Object.keys(CROPS).map(function (id) {
    const crop = CROPS[id];
    return {
      label: crop.name + "（" + crop.seed + "G・" + crop.minutes + "分）",
      action: function () { plant(id); }
    };
  });
  options.push({ label: "もどる", action: farmMenu });
  showWindow("どのたねをまく？　あいているはたけ全部にまくよ。　お金 " + game.gold + "G", options, farmMenu);
}

// あいているはたけに、お金がたりるだけ、たねをまく
function plant(id) {
  const crop = CROPS[id];
  const plots = homeData().plots;
  let count = 0;
  for (let i = 0; i < PLOT_COUNT; i++) {
    if (!plots[i] && game.gold >= crop.seed) {
      game.gold -= crop.seed;
      plots[i] = { crop: id, planted: Date.now(), watered: false };
      count++;
    }
  }
  if (count === 0) {
    homeSay("お金がたりないみたい。\n釣りや戦いで、お金をためよう。");
    return;
  }
  playEffect("select");
  homeSay(crop.name + "のたねを、" + count + "か所にまいた。\n大きくなあれ！");
}

function water() {
  for (const plot of homeData().plots) {
    if (plot && !plot.watered && growth(plot) < 1) plot.watered = true;
  }
  home.wateredAt = performance.now();
  playEffect("heal");
  homeSay("じょうろで水をまいた。\nやさいが、うれしそうに葉をゆらした。(早く育つよ)");
}

function harvest() {
  const data = homeData();
  const got = {};
  for (let i = 0; i < PLOT_COUNT; i++) {
    const plot = data.plots[i];
    if (!plot || growth(plot) < 1) continue;
    // 水やりをしたはたけは、たくさんとれやすい
    const count = 1 + Math.floor(Math.random() * 2) + (plot.watered ? 1 : 0);
    got[plot.crop] = (got[plot.crop] || 0) + count;
    data.pantry[plot.crop] = (data.pantry[plot.crop] || 0) + count;
    data.plots[i] = null;
  }
  playEffect("chest");
  home.happyUntil = performance.now() + 2500;
  const lines = Object.keys(got).map(function (id) { return CROPS[id].name + " ×" + got[id]; });
  homeSay("しゅうかく！\n" + lines.join("、") + " がとれた。");
}

function sellMenu() {
  const pantry = homeData().pantry;
  const options = Object.keys(CROPS)
    .filter(function (id) { return pantry[id] > 0; })
    .map(function (id) {
      return {
        label: CROPS[id].name + " ×" + pantry[id] + " を全部売る（" + CROPS[id].sell * pantry[id] + "G）",
        action: function () {
          game.gold += CROPS[id].sell * pantry[id];
          pantry[id] = 0;
          playEffect("select");
          updateStatus();
          sellMenu();
        }
      };
    });
  const text = options.length ? "どれを売る？　お金 " + game.gold + "G" : "売れるやさいは、まだない。";
  options.push({ label: "もどる", action: farmMenu });
  showWindow(text, options, farmMenu);
}

// ----- りょうり -----

function canCook(recipe) {
  const pantry = homeData().pantry;
  return Object.keys(recipe.need).every(function (id) { return (pantry[id] || 0) >= recipe.need[id]; });
}

function cookMenu() {
  home.idle = false;
  const pantry = homeData().pantry;
  const stock = Object.keys(CROPS).concat("fish")
    .filter(function (id) { return pantry[id] > 0; })
    .map(function (id) { return foodName(id) + "×" + pantry[id]; });

  const options = Object.keys(RECIPES).map(function (key) {
    const recipe = RECIPES[key];
    const need = Object.keys(recipe.need).map(function (id) { return foodName(id) + recipe.need[id]; }).join("・");
    const mark = homeData().cooked[key] ? "✓ " : "★ ";
    return { label: mark + recipe.name + "（" + need + "）", action: function () { cook(key); } };
  });
  options.push({ label: "もどる", action: homeMenu });
  showWindow("なにを作る？(★ははじめての料理)\n材料：" + (stock.join("　") || "なし(はたけや釣りで集めよう)"), options, homeMenu);
}

function cook(key) {
  const recipe = RECIPES[key];
  const data = homeData();
  if (!canCook(recipe)) {
    say("材料がたりないみたい。", cookMenu);
    return;
  }
  for (const id of Object.keys(recipe.need)) data.pantry[id] -= recipe.need[id];

  const first = !data.cooked[key];
  data.cooked[key] = true;

  // みんなで食べる:全回復して、なかよし度が上がる
  for (const friend of homeFriends()) addHeart(friend.id, recipe.heart);
  healAll();
  home.happyUntil = performance.now() + 3500;
  home.meal = { until: performance.now() + 3500 };
  playEffect("level");

  let text = recipe.name + "ができた！\nみんなで「いただきます！」\nなかよし度が上がった。";
  // はじめて作った料理は、全員がずっと強くなる
  if (first) {
    const words = { hp: "さいだいHP", mp: "さいだいMP", atk: "こうげき", def: "ぼうぎょ" };
    for (const member of game.party.concat(game.reserve)) {
      member.bonus = member.bonus || {};
      for (const stat of Object.keys(recipe.bonus)) {
        member.bonus[stat] = (member.bonus[stat] || 0) + recipe.bonus[stat];
      }
    }
    const gains = Object.keys(recipe.bonus).map(function (stat) { return words[stat] + "+" + recipe.bonus[stat]; });
    text += "\n★ はじめての味！　全員の" + gains.join("、") + "！";
    healAll();
  }
  homeSay(text);
}

// ----- おしゃべり -----

// おうちにいる仲間(主人公以外)
function homeFriends() {
  return game.party.concat(game.reserve).filter(function (m) { return m.id !== "hero"; });
}

// モンスターの仲間は、種類ごとに別のなかよし度にする
function heartKey(id) {
  return id === "pet" ? "pet:" + game.pet : id;
}

function heartLevel(id) {
  return Math.min(HEART_MAX, Math.floor((homeData().hearts[heartKey(id)] || 0) / HEART_POINT));
}

function addHeart(id, points) {
  const hearts = homeData().hearts;
  const key = heartKey(id);
  hearts[key] = Math.min(HEART_MAX * HEART_POINT, (hearts[key] || 0) + points);
}

// まだ聞いていない、とくべつな会話の番号(なければ 0)
function newTalkLevel(id) {
  const seen = homeData().seen;
  for (const level of [1, 3, 5]) {
    if (heartLevel(id) >= level && !seen[heartKey(id) + ":" + level]) return level;
  }
  return 0;
}

function heartText(id) {
  return "♥".repeat(heartLevel(id)) + "♡".repeat(HEART_MAX - heartLevel(id));
}

function talkMenu() {
  home.idle = false;
  const options = homeFriends().map(function (friend) {
    return {
      label: MEMBERS[friend.id].name + " " + heartText(friend.id) + (newTalkLevel(friend.id) ? "　！" : ""),
      action: function () { talkWith(friend.id); }
    };
  });
  const text = options.length ? "だれと話す？(！は、とくべつな話があるしるし)" : "今は、だれもいないみたい。";
  options.push({ label: "もどる", action: homeMenu });
  showWindow(text, options, homeMenu);
}

function talkWith(id) {
  home.idle = false;
  const data = homeData();
  const name = MEMBERS[id].name;
  const fill = function (text) { return withNames(text).split("{名前}").join(name); };

  // おしゃべりすると、少しなかよくなる
  if (Date.now() - (data.talkedAt[heartKey(id)] || 0) > TALK_WAIT) {
    data.talkedAt[heartKey(id)] = Date.now();
    addHeart(id, 10);
    home.popups.push({ id: id, start: performance.now() });
  }

  const level = newTalkLevel(id);
  if (level) {
    data.seen[heartKey(id) + ":" + level] = true;
    const talks = id === "pet" ? HOME_PET_TALKS : HOME_TALKS[id];
    let text = talks[level].map(fill).join("\n");
    if (level === HEART_MAX) {
      game.items.book += 1;
      text += "\n\n★ たからものの思い出ができた！\n(たつじんの本を1こもらった)";
    }
    playEffect("level");
    homeSay(text);
    return;
  }
  const small = HOME_SMALL_TALKS[id];
  homeSay(fill(small[Math.floor(Math.random() * small.length)]));
}

// ----- もようがえ -----

function decorateMenu() {
  home.idle = false;
  const owned = homeData().furniture;
  const options = Object.keys(FURNITURE).map(function (id) {
    const item = FURNITURE[id];
    let label = item.name + "（" + item.price + "G）";
    if (owned[id] !== undefined) label = item.name + (owned[id] ? "：かざり中" : "：しまっている");
    return { label: label, action: function () { chooseFurniture(id); } };
  });
  options.push({ label: "もどる", action: homeMenu });
  showWindow("家具を買ったり、出し入れしたりできるよ。　お金 " + game.gold + "G", options, homeMenu);
}

function chooseFurniture(id) {
  const owned = homeData().furniture;
  const item = FURNITURE[id];
  if (owned[id] !== undefined) {
    owned[id] = !owned[id];
    decorateMenu();
    return;
  }
  if (game.gold < item.price) {
    say("お金がたりないみたい。", decorateMenu);
    return;
  }
  game.gold -= item.price;
  owned[id] = true;
  updateStatus();
  playEffect("chest");
  home.happyUntil = performance.now() + 2500;
  homeSay(item.name + "を、かざった！\n部屋がすてきになった。");
}

// ----- 画面のタップ -----

canvas.addEventListener("pointerdown", function (event) {
  if (!home || !home.idle || !isWindowOpen()) return;
  const rect = canvas.getBoundingClientRect();
  const x = (event.clientX - rect.left) / rect.width * VIEW_W;
  const y = (event.clientY - rect.top) / rect.height * VIEW_H;

  // 仲間をタップしたら、おしゃべり
  const friends = homeFriends();
  for (let i = 0; i < friends.length; i++) {
    const spot = friendSpot(i, friends.length, performance.now());
    if (Math.abs(x - spot.x) < 26 && Math.abs(y - spot.y) < 34) {
      startAudio();
      talkWith(friends[i].id);
      return;
    }
  }
  // はたけをタップしたら、はたけのメニュー
  if (y > GARDEN_Y) {
    startAudio();
    farmMenu();
  }
});
