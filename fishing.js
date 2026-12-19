// ===== 釣りのプログラム =====
// 水(青いマス)にぶつかると、つりができる。
// うきが動いた(ヒット！)瞬間に「ひく！」を押すと、さかなとの勝負が始まる。
// さかなの元気を0にすれば勝ち。糸を張りすぎると切れてしまう。
// (画面の絵は fishscene.js)

// 場所ごとに釣れるさかな(weight=釣れやすさ、gold=売るお金、size=大きさの範囲(cm)、
// limit=ヒットしてから、にげるまでの時間(ミリ秒)。レアなさかなほど短い)
const FISH_BY_MAP = {
  0:  [ // はじまりの村
    { name: "メダカ",       weight: 40, gold: 4,   size: [3, 6],    limit: 1400 },
    { name: "フナ",         weight: 40, gold: 10,  size: [10, 25],  limit: 1200 },
    { name: "コイ",         weight: 16, gold: 40,  size: [30, 60],  limit: 1000 },
    { name: "金色のコイ",   weight: 4,  gold: 200, size: [40, 70],  limit: 700 }
  ],
  2:  [ // こだまのどうくつ
    { name: "ひかりドジョウ", weight: 45, gold: 15, size: [8, 20],  limit: 1300 },
    { name: "どうくつエビ", weight: 40, gold: 25,  size: [4, 9],    limit: 1100 },
    { name: "ほらあなナマズ", weight: 13, gold: 80, size: [40, 80], limit: 900 },
    { name: "水晶ウオ",     weight: 2,  gold: 300, size: [15, 30],  limit: 650 }
  ],
  3:  [ // かげろう砂漠
    { name: "オアシスフナ", weight: 45, gold: 30,  size: [10, 22],  limit: 1200 },
    { name: "さばくナマズ", weight: 40, gold: 50,  size: [30, 60],  limit: 1000 },
    { name: "ミラージュウオ", weight: 13, gold: 140, size: [20, 40], limit: 850 },
    { name: "たいようマグロ", weight: 2, gold: 400, size: [80, 140], limit: 650 }
  ],
  4:  [ // しろがね雪山
    { name: "こおりワカサギ", weight: 45, gold: 40, size: [8, 15],  limit: 1200 },
    { name: "ゆきイワナ",   weight: 40, gold: 70,  size: [20, 40],  limit: 1000 },
    { name: "オーロラマス", weight: 13, gold: 180, size: [40, 70],  limit: 850 },
    { name: "こおりのヌシ", weight: 2,  gold: 500, size: [90, 150], limit: 650 }
  ],
  6:  [ // しおさいの海辺
    { name: "アジ",         weight: 35, gold: 60,  size: [15, 30],  limit: 1200 },
    { name: "タイ",         weight: 30, gold: 120, size: [30, 60],  limit: 1000 },
    { name: "カツオ",       weight: 20, gold: 160, size: [40, 80],  limit: 900 },
    { name: "マグロ",       weight: 12, gold: 300, size: [80, 200], limit: 750 },
    { name: "にじいろクジラ", weight: 3, gold: 800, size: [300, 600], limit: 600 }
  ],
  9:  [ // ほしくずの谷
    { name: "ほしくずメダカ", weight: 45, gold: 100, size: [3, 8],  limit: 1100 },
    { name: "ながれぼしウオ", weight: 40, gold: 180, size: [20, 40], limit: 900 },
    { name: "ほしぞらエイ", weight: 13, gold: 400, size: [60, 120], limit: 750 },
    { name: "天のりゅうぐう", weight: 2, gold: 1200, size: [100, 200], limit: 600 }
  ],
  10: [ // ねがいの広場
    { name: "ねがいコイ",   weight: 45, gold: 150, size: [30, 60],  limit: 1000 },
    { name: "ひかりのタツノオトシゴ", weight: 40, gold: 250, size: [8, 20], limit: 850 },
    { name: "ゆめクラゲ",   weight: 13, gold: 600, size: [20, 50],  limit: 750 },
    { name: "ねがいのさかな", weight: 2, gold: 2000, size: [40, 100], limit: 600 }
  ]
};

// ときどき、さかなのかわりに「もの」が釣れる
const FISH_TREASURES = [
  { item: "herb", count: 2, text: "やくそう" },
  { item: "water", count: 1, text: "まほうの水" },
  { item: "honey", count: 1, text: "とくせいハチミツ" },
  { item: "power", count: 1, text: "ちからのたね" },
  { item: "life", count: 1, text: "いのちの実" }
];
const TREASURE_CHANCE = 0.08;

// ----- たまにかかる、大物と化け物 -----
const BIG_CHANCE = 0.07;      // 大物がかかる確率
const MONSTER_CHANCE = 0.025; // 化け物がかかる確率
const FISH_MONSTERS = ["化けナマズ大王", "大海ヘビのウネル", "ばけダコ入道", "いたずらカッパ"];

// ----- 色ちがいのさかな -----
const SHINY_CHANCE = 0.05;  // 色ちがいになる確率
const SHINY_GOLD = 4;       // 値段は何倍か
const SHINY_PREFIX = "色ちがいの";

// たまに、色ちがいにする(名前を変えるので、ずかんには別に記録される)
function maybeShiny(fish) {
  if (fish.monster || Math.random() >= SHINY_CHANCE) return fish;
  return Object.assign({}, fish, { name: SHINY_PREFIX + fish.name, shiny: true, gold: fish.gold * SHINY_GOLD });
}

// ----- さかなの群れ -----
const SCHOOL_CHANCE = 0.5;  // 釣れたとき、群れがいっしょに来る確率
const SCHOOL_MAX = 4;       // いっしょに取れる数の上限

// 群れのさかなを記録して、お知らせの文を返す(群れが来なければ "")
function catchSchool() {
  if (Math.random() >= SCHOOL_CHANCE) return "";
  const count = 1 + Math.floor(Math.random() * SCHOOL_MAX);
  const names = [];
  let gold = 0;
  const bonuses = [];
  for (let i = 0; i < count; i++) {
    const fish = maybeShiny(pickNormalFish());
    const size = Math.round(fish.size[0] + Math.random() * (fish.size[1] - fish.size[0]));
    const result = recordFish(fish, size, 1);
    gold += result.gold;
    names.push(fish.name);
    if (result.bonus) bonuses.push(result.bonus);
  }
  fishing.school = names;  // 画面にも出す
  return "\n群れも来た！　" + names.join("・") + "　(+" + gold + "G)" + (bonuses.length ? "\n" + bonuses.join("\n") : "");
}

// 古い記録でも動くように、記録帳を用意する
// 前の名前(記録の引きつぎだけに使う)
const OLD_SHRIMP = "\u30e1\u30af\u30e9\u30a8\u30d3";

function fishBook() {
  if (!game.fishBook) game.fishBook = {};
  // 名前を変えたエビの、前の記録を引きつぐ
  for (const key of Object.keys(game.fishBook)) {
    if (key.endsWith(OLD_SHRIMP)) {
      game.fishBook[key.replace(OLD_SHRIMP, "どうくつエビ")] = game.fishBook[key];
      delete game.fishBook[key];
    }
  }
  return game.fishBook;
}

let fishing = null;    // 釣り画面の情報(釣りをしていないときは null)
let fishingToken = 0;  // 古いタイマーを無視するための番号

// 水にぶつかったとき
function startFishing() {
  heldDirection = null;
  superPond = false;
  if (!FISH_BY_MAP[game.map]) {
    say("ここの水には、さかなはいないみたい。");
    return;
  }
  showWindow("水べだ。何をする？", [
    { label: "つりをする", action: castLine },
    { label: "もぐる", action: startDive },
    { label: "やめる", action: closeWindow }
  ], closeWindow);
}

// 釣り画面をとじて、地図にもどる
function endFishing() {
  superPond = false;
  fishingToken++;
  fishing = null;
  playMusic(MAPS[game.map].music);
  closeWindow();
}

// 結果を表示して、もう一回つるか選ぶ
function fishResult(text) {
  playMusic(MAPS[game.map].music);
  saveGame();
  // つり大会のときは、回数と合計を出す
  if (game.arcade) {
    tourneyResult(text);
    return;
  }
  showWindow(text, [
    { label: "もう一回つる", action: castLine },
    { label: "おわる", action: endFishing }
  ], endFishing);
}

// ----- ヒットを待つ -----

// 釣り糸をたらして、ヒットを待つ
function castLine() {
  if (game.arcade) game.castsLeft--;
  playEffect("splash");
  const token = ++fishingToken;
  const fish = pickFish();
  fishing = {
    phase: "wait",     // wait=待つ / bite=ヒット / fight=勝負 / caught=釣れた / lost=にげられた
    fish: fish,
    size: Math.round(fish.size[0] + Math.random() * (fish.size[1] - fish.size[0])),
    start: performance.now(),
    changed: performance.now(),  // phase が変わった時刻
    popups: [],
    shake: 0
  };

  showWindow("つりざおをなげた……\nうきを、じっと見つめよう。", [
    { label: "ひく！", action: pull },
    { label: "やめる", action: game.arcade ? finishTourney : endFishing }
  ]);

  // 0.8〜2.2秒たつと、ヒットする(さかなが多いので、早い)
  const biteWait = 800 + Math.random() * 1400;
  // その前に、フェイントが来ることがある(ここで引くと失敗)
  if (Math.random() < NIBBLE_CHANCE) {
    setTimeout(function () {
      if (token !== fishingToken) return;
      playEffect("select");
      messageBox.textContent = "ちょん……\nうきが、少しゆれた。";
    }, biteWait * (0.3 + Math.random() * 0.4));
  }
  setTimeout(function () {
    if (token !== fishingToken) return;
    setFishPhase("bite");
    playEffect("warn");
    messageBox.textContent = "ぐぐっ！　ヒット！\n今だ、ひこう！";
    // 時間がすぎると、にげられる
    setTimeout(function () {
      if (token !== fishingToken) return;
      fishingToken++;
      setFishPhase("lost");
      fishResult("あっ、にげられてしまった……");
    }, fish.limit * BITE_TIME_RATE);
  }, biteWait);

  function pull() {
    if (token !== fishingToken) return;
    fishingToken++;
    if (fishing.phase !== "bite") {
      setFishPhase("lost");
      fishResult("はやすぎた！　さかなが、おどろいてにげてしまった。");
      return;
    }
    // さかなのかわりに、ものが釣れることもある
    if (!superPond && Math.random() < TREASURE_CHANCE) {
      catchTreasure();
    } else {
      startFishFight();
    }
  }
}

function setFishPhase(phase) {
  fishing.phase = phase;
  fishing.changed = performance.now();
}

// ----- さかなとの勝負 -----

// ----- 難しさの調整(数を変えると、難しさが変わる) -----
const BITE_TIME_RATE = 0.7;   // ヒットしてから引ける時間(小さいほど難しい)
const NIBBLE_CHANCE = 0.6;    // ヒットの前に「ちょん」とフェイントする確率

// さかなの強さ(めずらしいさかなほど、元気で力も強い)
//   stamina=元気　power=糸の張りやすさ　turns=にげるまでの時間の長さ
//   surprise=合図なしで大あばれしやすさ　rank=絵の大きさ
function fishStrength(fish) {
  if (fish.super) return { stamina: 150, power: 1.3, turns: 32, surprise: 0.1, rank: 2 };
  if (fish.monster) return { stamina: 140, power: 1.25, turns: 30, surprise: 0.1, rank: 1.7 };
  if (fish.big)     return { stamina: 110, power: 1.2,  turns: 19, surprise: 0.08,  rank: 1.45 };
  if (fish.weight >= 30) return { stamina: 60,  power: 1.0,  turns: 6,  surprise: 0,    rank: 0.75 };
  if (fish.weight >= 12) return { stamina: 95,  power: 1.1,  turns: 14, surprise: 0.05, rank: 0.9 };
  return { stamina: 115, power: 1.2,  turns: 22, surprise: 0.08, rank: 1.3 };
}

async function startFishFight() {
  const fish = fishing.fish;
  const strength = fishStrength(fish);
  const token = ++fishingToken;
  Object.assign(fishing, {
    stamina: strength.stamina,
    maxStamina: strength.stamina,
    power: strength.power,
    tension: 30,       // 糸の張りぐあい(100で切れる)
    rushing: false,    // さかなが力をためているか
    slackTime: 0,      // 糸がゆるみきっている時間(秒)
    timeLeft: 20 + strength.turns,  // この秒数で、にげられる
    surprise: strength.surprise
  });
  setFishPhase("fight");

  const rare = fish.weight <= 4 || fish.big || fish.monster;
  playMusic(rare ? "boss" : "battle");
  startTransition(rare ? "boss" : "battle", fish.name);
  let intro = fish.name + "との勝負だ！";
  if (fish.big) intro = "すごい引きだ……！　" + intro;
  if (fish.monster) intro = "水面が大きくゆれた……！　化け物だ！\n" + intro;
  if (fish.super) {
    intro = "池全体が、うなりを上げた……！！\n超・化け物があらわれた！\n" + fish.name + "との勝負だ！";
    playEffect("boom");
  }
  const rule = typeof fishingRule === "function" ? fishingRule() : null;
  await tell(intro + "\n" + (rule ? rule.help : "ボタンを押している間、糸をまくよ。あばれたら、はなそう！"), rule ? 3500 : 1800);
  if (token !== fishingToken) return;
  runFishFight(token);
}

// ----- リアルタイムの勝負 -----
// 「まく」を押している間は、さかなの元気がへるけれど、糸が張る。はなすと、糸が休まる。

const REEL_DAMAGE = 17;     // まいているとき、1秒でへる元気
const REEL_TENSION = 30;    // まいているとき、1秒で張る量
const RUSH_TENSION = 90;    // あばれているときにまくと、1秒で張る量
const LOOSE_TENSION = 42;   // はなしているとき、1秒でゆるむ量
const SLACK_LIMIT = 3.5;    // ゆるみきったまま、この秒数で針が外れる

let reeling = false;  // 「まく」を押しているか

// 次に大あばれするまでの時間(ミリ秒)
function nextRushTime(now) {
  return now + 1500 + Math.random() * 2000;
}

function runFishFight(token) {
  reeling = false;
  const special = typeof fishingRule === "function" ? fishingRule() : null;
  showWindow(special ? special.help : "「まく」を押しっぱなしで巻く！(スペースキーでもOK)", [
    { label: "まく（長押し）", action: function () {} },
    { label: "にがす", action: function () {
      fishingToken++;
      setFishPhase("lost");
      fishResult(fishing.fish.name + "を、にがしてあげた。");
    } }
  ]);
  choicesBox.firstChild.style.touchAction = "none";

  let last = performance.now();
  let rushAt = nextRushTime(last);  // 次にあばれる時刻
  let popupTime = 0;
  let shownState = "";

  function step() {
    if (token !== fishingToken || !fishing) return;
    const now = performance.now();
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;

    // あばれる少し前に「力をためる」合図を出す(たまに、合図なしで来る)
    const rushNow = fishing.rushUntil > now;
    if (!rushNow && !fishing.rushing && now >= rushAt - 700) {
      if (Math.random() < fishing.surprise * 3) rushAt = now;
      else {
        fishing.rushing = true;
        playEffect("warn");
      }
    }
    if (!rushNow && now >= rushAt) {
      fishing.rushing = false;
      fishing.rushUntil = now + 1100;
      fishing.shake = now + 500;
      playEffect("hurt");
      rushAt = nextRushTime(now + 1100);
    }
    const rush = fishing.rushUntil > now;

    // 特別な場所のルール(specialfish.js)
    const rule = typeof fishingRule === "function" ? fishingRule() : null;
    const mod = { reel: reeling, damage: 1, tension: 1, loose: 1, state: "", fail: "" };
    if (rule) rule.step(fishing, mod, now, dt);

    if (mod.reel) {
      fishing.stamina = Math.max(0, fishing.stamina - REEL_DAMAGE * mod.damage * (rush ? 0.4 : 1) * dt);
      fishing.tension += (rush ? RUSH_TENSION : REEL_TENSION) * fishing.power * mod.tension * dt;
      popupTime += dt;
      if (popupTime > 0.45) {
        popupTime = 0;
        fishing.hurtUntil = now + 200;
        addFishPopup("まきまき！", "#fff");
        playEffect("select");
      }
    } else {
      fishing.tension -= LOOSE_TENSION * mod.loose * (rush ? 0.4 : 1) * dt;
      fishing.stamina = Math.min(fishing.maxStamina, fishing.stamina + 3 * dt);
    }
    fishing.tension = Math.max(0, Math.min(100, fishing.tension));
    fishing.slackTime = fishing.tension <= 0 ? fishing.slackTime + dt : 0;
    fishing.timeLeft -= dt;

    // いまの様子を、下の欄に出す(あべこべの世界では、押す・はなすが逆)
    const stop = rule && rule.inverted ? "押して！" : "はなして！";
    const go = rule && rule.inverted ? "はなして！" : "まいて！";
    const state = rush ? "大あばれ中！　" + stop : fishing.rushing ? "力をためている……！" :
      mod.state ? mod.state : fishing.slackTime > 1.5 ? "糸がゆるみすぎ！　" + go :
      "いまがチャンス！　" + (rule && rule.inverted ? "はなして巻こう！" : "まこう！");
    if (state !== shownState) {
      shownState = state;
      messageBox.textContent = state;
    }

    if (fishing.stamina <= 0) return finishFishFight(true, "");
    if (mod.fail) return finishFishFight(false, mod.fail);
    if (fishing.tension >= 100) return finishFishFight(false, "ブチッ！　糸が切れてしまった……\n(あばれたら、ボタンをはなそう)");
    if (fishing.slackTime >= SLACK_LIMIT) return finishFishFight(false, "糸がゆるみすぎて、針が外れてしまった……");
    if (fishing.timeLeft <= 0) return finishFishFight(false, "時間をかけすぎた！　さかなは、ふりきってにげてしまった。");
    requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

function finishFishFight(won, message) {
  fishingToken++;
  reeling = false;
  if (won) {
    catchFish();
    return;
  }
  setFishPhase("lost");
  playEffect("lose");
  fishResult(message);
}

// ----- 「まく」の操作(下のボタン・横のボタン・画面・キー) -----
function isFighting() {
  return !!fishing && fishing.phase === "fight";
}
document.addEventListener("pointerdown", function (event) {
  if (!isFighting()) return;
  const button = event.target.closest("button");
  if (event.target.id === "screen" || (button && button.textContent.indexOf("まく") === 0)) reeling = true;
});
for (const type of ["pointerup", "pointercancel", "blur"]) {
  window.addEventListener(type, function () { reeling = false; });
}
document.addEventListener("keydown", function (event) {
  if (isFighting() && [" ", "Enter", "z"].includes(event.key)) {
    event.preventDefault();
    reeling = true;
  }
});
document.addEventListener("keyup", function (event) {
  if ([" ", "Enter", "z"].includes(event.key)) reeling = false;
});

function addFishPopup(text, color) {
  fishing.popups.push({ text: text, color: color, start: performance.now() });
}

// ----- 釣れたとき -----

function catchTreasure() {
  // 半分の確率で、墨絵が入っている
  const painting = !game.arcade && Math.random() < 0.5 ? gainPainting() : "";
  if (painting) {
    setFishPhase("caught");
    fishing.treasure = true;
    playEffect("chest");
    fishResult("なんと、ぬれないはこが釣れた！\n" + painting);
    return;
  }
  const treasure = FISH_TREASURES[Math.floor(Math.random() * FISH_TREASURES.length)];
  game.items[treasure.item] += treasure.count;
  setFishPhase("caught");
  fishing.treasure = true;
  playEffect("chest");
  fishResult("なんと、" + treasure.text + "が釣れた！\n(" + treasure.text + "を" + treasure.count + "こ手に入れた)");
}

// かかる相手を決める。たまに、大物や化け物になる
function pickFish() {
  if (superPond) return pickSuperFish();  // ふしぎな池
  return maybeShiny(pickSizedFish());
}

// ふつうの大きさか、大物か、化け物か
function pickSizedFish() {
  const roll = Math.random();
  if (roll < MONSTER_CHANCE) {
    const name = FISH_MONSTERS[Math.floor(Math.random() * FISH_MONSTERS.length)];
    return { name: name, monster: true, weight: 1, gold: 800 + game.map * 300, size: [200, 500], limit: 1100 };
  }
  const fish = pickNormalFish();
  if (roll < MONSTER_CHANCE + BIG_CHANCE) {
    return { name: "大物の" + fish.name, big: true, weight: fish.weight, gold: fish.gold * 3,
      size: [Math.round(fish.size[1] * 1.3), Math.round(fish.size[1] * 2)], limit: fish.limit };
  }
  return fish;
}

// 釣れるさかなを、釣れやすさに応じて決める
function pickNormalFish() {
  const list = FISH_BY_MAP[game.map];
  let total = 0;
  for (const fish of list) total += fish.weight;
  let roll = Math.random() * total;
  for (const fish of list) {
    roll -= fish.weight;
    if (roll < 0) return fish;
  }
  return list[0];
}

// 勝負に勝って、釣り上げたときの処理
// つかまえたさかなを記録して、お金と料理の材料を受けとる(釣りと、もぐりで使う)
//   goldRate はお金の倍率
function recordFish(fish, size, goldRate) {
  // 大きいほど、高く売れる
  const rate = 0.7 + 0.6 * (size - fish.size[0]) / Math.max(1, fish.size[1] - fish.size[0]);
  const gold = Math.round(fish.gold * rate * goldRate);
  game.gold += gold;
  // りょうりの材料にも、のこる
  if (typeof homeData === "function") {
    const pantry = homeData().pantry;
    pantry.fish = (pantry.fish || 0) + (fish.monster ? 5 : fish.big ? 3 : 1);
  }

  const book = fishBook();
  const record = book[fish.name] || { count: 0, best: 0 };
  record.count++;
  const isNew = record.count === 1;
  const isBest = size > record.best;
  record.best = Math.max(record.best, size);
  book[fish.name] = record;

  // すべてのさかなをそろえたら、ごほうび(1回だけ)
  let bonus = "";
  if (!game.fishDone && fishCount() === allFishNames().length) {
    game.fishDone = true;
    game.items.book += 3;
    bonus = "【つりめいじん】すべてのさかなをそろえた！\nたつじんの本を3こもらった！";
  }
  return { gold: gold, isNew: isNew, isBest: isBest, bonus: bonus };
}

function catchFish() {
  const fish = fishing.fish;
  const size = fishing.size;
  setFishPhase("caught");

  const result = recordFish(fish, size, 1);

  playEffect("win");
  let text = fish.name + "が釣れた！　" + size + "cm\n" + result.gold + "G で売れた。";
  if (fish.big) text = "★ 大物！　★\n" + text;
  if (MAPS[game.map].secret && !fish.monster) text = "✦ ここでしか会えないさかなだ！ ✦\n" + text;
  if (fish.shiny) text = "✨ 色ちがいだ！　✨\n" + text;
  if (fish.monster) {
    const books = fish.super ? 3 : 1;
    game.items.book += books;
    text = "★ " + (fish.super ? "超・化け物" : "化け物") + "を釣り上げた！　★\n" + text + "\nおなかから、たつじんの本が" + books + "こ出てきた！";
    if (fish.super) {
      const painting = gainPainting();
      if (painting) text += "\n" + painting;
    }
  }
  if (result.isNew) text += "\n★ はじめてのさかな！　ずかんに登録して、墨絵もふえた。";
  else if (result.isBest) text += "\n★ じぶんの新記録！";
  if (result.bonus) text += "\n\n" + result.bonus;
  if (!fish.monster) text += catchSchool();
  updateStatus();
  fishResult(text);
}

// すべてのさかなの名前
function allFishNames() {
  const names = [];
  for (const key of Object.keys(FISH_BY_MAP)) {
    if (MAPS[key] && MAPS[key].secret) continue;  // 隠しステージのさかなは、数に入れない
    for (const fish of FISH_BY_MAP[key]) names.push(fish.name);
  }
  return names;
}

// 隠しステージだけのさかなの名前
function secretFishNames() {
  const names = [];
  for (const key of Object.keys(FISH_BY_MAP)) {
    if (MAPS[key] && MAPS[key].secret) {
      for (const fish of FISH_BY_MAP[key]) names.push(fish.name);
    }
  }
  return names;
}

// ずかんに登録したさかなの数
function fishCount() {
  const book = fishBook();
  return allFishNames().filter(function (name) { return book[name]; }).length;
}

// メニューの「さかなずかん」
function showFishBook() {
  const book = fishBook();
  const names = allFishNames();
  const lines = names.map(function (name) {
    const record = book[name];
    return record
      ? "<div>" + name + "　<b>" + record.best + "</b>cm　×" + record.count + "</div>"
      : "<div>？？？？？</div>";
  });
  // 大物と化け物の記録
  const specials = Object.keys(book)
    .filter(function (name) { return !names.includes(name) && !SHELLS.some(function (s) { return s.name === name; }); })
    .map(function (name) { return "<div>★" + name + "　<b>" + book[name].best + "</b>cm　×" + book[name].count + "</div>"; });
  // 貝の記録(もぐって、とったもの)
  const shellList = SHELLS.map(function (s) {
    const record = book[s.name];
    return record ? "<div>" + s.name + "　<b>" + record.best + "</b>cm　×" + record.count + "</div>" : "<div>？？？</div>";
  }).join("");
  const back = function () { closeWindow(); openMenu(); };
  showWindow("", [{ label: "もどる", action: back }], back);
  windowBox.classList.add("full");
  messageBox.innerHTML = (specials.length ? '<div class="card">大物・化け物・色ちがいの記録' + specials.join("") + "</div>" : "") +
    '<div class="card">貝の記録' + shellList + "</div><h2>さかなずかん　" + fishCount() + " / " + names.length +
    (game.fishDone ? "　★つりめいじん" : "") + "</h2>" +
    '<div class="card book">' + lines.join("") + "</div>";
}
