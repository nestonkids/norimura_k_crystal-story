// ===== 何回遊んでも楽しめる要素 =====
//   ・ミッション   … 達成すると、次のミッションが出る(終わりがない)
//   ・称号         … 遊んだ記録に応じて、もらえる
//   ・できごと     … 歩いていると、ときどき何かが起きる
//   ・2周目        … クリアしたら、敵を強くして、はじめから遊べる

// ----- 遊んだ記録を数える -----

function sum(list) {
  return list.reduce(function (total, n) { return total + n; }, 0);
}

// ミッションや称号で使う数。kind ごとに、今までの合計を返す
const STATS = {
  wins:    function () { return game.wins; },
  fish:    function () { return sum(Object.values(fishBook()).map(function (r) { return r.count; })); },
  species: function () { return Object.keys(fishBook()).length; },
  walked:  function () { return game.walked || 0; },
  served:  function () { return game.served || 0; },
  plays:   function () { return game.plays || 0; },
  growth:  function () { return sum(myAnimals().map(function (a) { return a.growth; })); },
  paint:   function () { return ownedPaintings().length; },
  level:   function () { return Math.max.apply(null, game.party.map(function (m) { return m.level; })); },
  events:  function () { return game.events || 0; },
  missions: function () { return game.missionsDone || 0; },
  round:   function () { return game.round || 0; }
};

// ----- ミッション -----

// need=1回のミッションでふやす数
const MISSION_KINDS = [
  { stat: "wins",   need: 4,   text: "戦いに勝つ" },
  { stat: "fish",   need: 3,   text: "魚や貝をとる" },
  { stat: "walked", need: 120, text: "歩く" },
  { stat: "served", need: 3,   text: "レストランでお客さんに料理を出す" },
  { stat: "plays",  need: 2,   text: "絵あわせか、たいこで遊ぶ" },
  { stat: "growth", need: 4,   text: "どうぶつを成長させる" }
];
const MISSION_COUNT = 3;   // 一度に出るミッションの数

// いま出ていないものから、1つ選んで作る
function newMission() {
  const used = game.missions.map(function (m) { return m.stat; });
  const choices = MISSION_KINDS.filter(function (k) { return !used.includes(k.stat); });
  const kind = choices[Math.floor(Math.random() * choices.length)];
  return { stat: kind.stat, start: STATS[kind.stat]() };
}

function myMissions() {
  if (!game.missions) game.missions = [];
  while (game.missions.length < MISSION_COUNT) game.missions.push(newMission());
  return game.missions;
}

function missionKind(mission) {
  return MISSION_KINDS.find(function (k) { return k.stat === mission.stat; });
}

function missionProgress(mission) {
  return Math.min(missionKind(mission).need, Math.max(0, STATS[mission.stat]() - mission.start));
}

function missionReady(mission) {
  return missionProgress(mission) >= missionKind(mission).need;
}

function showMissions(message) {
  const list = myMissions().map(function (mission) {
    const kind = missionKind(mission);
    return (missionReady(mission) ? "★ " : "・") + kind.text + "　" + missionProgress(mission) + " / " + kind.need;
  });
  const back = function () { closeWindow(); openMenu(); };
  const options = [];
  if (myMissions().some(missionReady)) options.push({ label: "ごほうびを受け取る", action: claimMissions });
  options.push({ label: "もどる", action: back });
  showWindow((message ? message + "\n" : "") + "ミッション(達成した数：" + (game.missionsDone || 0) + ")\n" + list.join("\n"), options, back);
  windowBox.classList.add("full");
}

function claimMissions() {
  let gold = 0;
  let books = 0;
  myMissions();
  for (let i = game.missions.length - 1; i >= 0; i--) {
    if (!missionReady(game.missions[i])) continue;
    game.missions.splice(i, 1);
    game.missionsDone = (game.missionsDone || 0) + 1;
    // 達成するほど、ごほうびがふえる。5回ごとに、たつじんの本
    gold += 60 + Math.min(game.missionsDone, 30) * 15;
    if (game.missionsDone % 5 === 0) books++;
  }
  game.gold += gold;
  game.items.book += books;
  myMissions();
  playEffect("win");
  saveGame();
  showMissions(gold + "G もらった！" + (books ? "　たつじんの本も" + books + "こ！" : "") + "\n新しいミッションが届いた。");
}

// ----- 称号 -----

const TITLES = [
  { name: "かけだし冒険者",   stat: "wins",     need: 10,   gold: 50 },
  { name: "うでききの戦士",   stat: "wins",     need: 100,  gold: 500 },
  { name: "伝説の勇者",       stat: "wins",     need: 500,  gold: 3000 },
  { name: "つり好き",         stat: "fish",     need: 10,   gold: 80 },
  { name: "海の名人",         stat: "fish",     need: 100,  gold: 800 },
  { name: "さかな博士",       stat: "species",  need: 30,   gold: 1000 },
  { name: "お散歩じょうず",   stat: "walked",   need: 1000, gold: 200 },
  { name: "大冒険家",         stat: "walked",   need: 10000, gold: 2000 },
  { name: "看板店員",         stat: "served",   need: 20,   gold: 300 },
  { name: "遊びの達人",       stat: "plays",    need: 20,   gold: 300 },
  { name: "どうぶつの親友",   stat: "growth",   need: 60,   gold: 500 },
  { name: "墨絵の目利き",     stat: "paint",    need: 10,   gold: 1000 },
  { name: "きたえた体",       stat: "level",    need: 30,   gold: 500 },
  { name: "ふしぎ好き",       stat: "events",   need: 30,   gold: 500 },
  { name: "ミッション王",     stat: "missions", need: 30,   gold: 1500 },
  { name: "何度でも冒険者",   stat: "round",    need: 1,    gold: 2000 }
];

// 条件をみたした称号を受け取る。新しくもらった名前を返す
function claimTitles() {
  if (!game.titles) game.titles = [];
  const got = [];
  for (const title of TITLES) {
    if (game.titles.includes(title.name) || STATS[title.stat]() < title.need) continue;
    game.titles.push(title.name);
    game.gold += title.gold;
    got.push(title.name + "(" + title.gold + "G)");
  }
  return got;
}

function showTitles() {
  const got = claimTitles();
  if (got.length) {
    playEffect("level");
    saveGame();
  }
  const list = TITLES.map(function (title) {
    if (game.titles.includes(title.name)) return "★ " + title.name;
    return "？　" + Math.min(title.need, STATS[title.stat]()) + " / " + title.need + "　" + TITLE_HINTS[title.stat];
  });
  const back = function () { closeWindow(); openMenu(); };
  showWindow("", [{ label: "もどる", action: back }], back);
  windowBox.classList.add("full");
  messageBox.innerHTML = "<h2>称号　" + game.titles.length + " / " + TITLES.length + "</h2>" +
    (got.length ? '<div class="card">新しい称号！　' + got.join("　") + "</div>" : "") +
    '<div class="card">' + list.map(function (line) { return "<div>" + line + "</div>"; }).join("") + "</div>";
}

const TITLE_HINTS = {
  wins: "勝った回数", fish: "とった数", species: "ずかんの種類", walked: "歩いた数",
  served: "料理を出した人数", plays: "遊んだ回数", growth: "どうぶつの成長", paint: "墨絵の数",
  level: "レベル", events: "できごとの数", missions: "ミッション達成", round: "2周目に行く"
};

// ----- 歩いているときの、できごと -----

const EVENT_MIN_STEPS = 35;   // 前のできごとから、この歩数は起きない
const EVENT_CHANCE = 0.025;   // そのあと、1歩ごとに起きる確率

// 1歩あるくたびに呼ばれる。何か起きたら true
function checkEvent() {
  game.walked = (game.walked || 0) + 1;
  game.eventSteps = (game.eventSteps || 0) + 1;
  if (game.eventSteps < EVENT_MIN_STEPS || Math.random() >= EVENT_CHANCE) return false;
  game.eventSteps = 0;
  game.events = (game.events || 0) + 1;
  heldDirection = null;
  stopTapWalk();
  const events = [eventTreasure, eventMerchant, eventQuiz, eventGolden];
  events[Math.floor(Math.random() * events.length)]();
  return true;
}

function eventTreasure() {
  const gold = 20 + Math.floor(Math.random() * 60) * (game.map + 1);
  game.gold += gold;
  playEffect("chest");
  say("足もとで、何かがキラッと光った！\n" + gold + "G 見つけた。");
}

function eventMerchant() {
  // 何が入っているか分からない、ふくろ
  const price = 40 + game.map * 20;
  showWindow("旅の商人「ふしぎなふくろはいかが？　" + price + "Gだよ。\n中身は、開けてからのお楽しみ！」\nお金 " + game.gold + "G", [
    {
      label: "買う",
      action: function () {
        if (game.gold < price) {
          say("旅の商人「おや、お金が足りないようだね。」");
          return;
        }
        game.gold -= price;
        const roll = Math.random();
        const id = roll < 0.05 ? "book" : roll < 0.25 ? "life" : roll < 0.5 ? "honey" : roll < 0.75 ? "water" : "herb";
        const count = id === "book" || id === "life" ? 1 : 3;
        game.items[id] += count;
        playEffect("chest");
        say("中には、" + ITEMS[id].name + "が" + count + "こ入っていた！");
      }
    },
    { label: "やめる", action: closeWindow }
  ], closeWindow);
}

// 計算クイズ
function eventQuiz() {
  const a = 3 + Math.floor(Math.random() * 10);
  const b = 3 + Math.floor(Math.random() * 10);
  const c = Math.floor(Math.random() * 20);
  const answer = a * b + c;
  // 答えと、まちがい2つを、まぜてならべる
  const choices = [answer, answer + a, answer - 1 - Math.floor(Math.random() * 3)];
  choices.sort(function () { return Math.random() - 0.5; });
  showWindow("クイズ好きの旅人「問題です！\n" + a + " × " + b + " + " + c + " は、いくつ？」", choices.map(function (choice) {
    return {
      label: String(choice),
      action: function () {
        if (choice === answer) {
          const gold = 50 + game.map * 30;
          game.gold += gold;
          playEffect("level");
          say("旅人「正解！　すごいね。これは、お礼だよ。」\n" + gold + "G もらった。");
        } else {
          playEffect("warn");
          say("旅人「ざんねん！　正しくは " + answer + " だよ。また会おうね。」");
        }
      }
    };
  }));
}

// めずらしい「きんぴかスライム」(お金と経験値が、たくさん)
function eventGolden() {
  const base = ENEMIES[MAPS[game.map].enemies ? MAPS[game.map].enemies[0] : Object.keys(ENEMIES)[0]] || ENEMIES[Object.keys(ENEMIES)[0]];
  ENEMIES.golden = {
    name: "きんぴかスライム", color: "#f8d020", shape: "slime",
    hp: Math.round(base.hp * 1.6), atk: base.atk, def: base.def + 2,
    exp: base.exp * 5, gold: base.gold * 8 + 50
  };
  startBattle(["golden"]);
}

// ----- 2周目 -----

const ROUND_POWER = 0.35;   // 1周ごとに、敵が強くなる割合

// 2周目からは、敵を強くして、もらえる物もふやす
function roundEnemy(enemy) {
  const round = game.round || 0;
  if (!round || enemy.hunt) return enemy;  // 大物は、仲間の強さに合わせてあるので、そのまま
  const power = 1 + ROUND_POWER * round;
  return Object.assign({}, enemy, {
    hp: Math.round(enemy.hp * power),
    atk: Math.round(enemy.atk * power),
    def: Math.round(enemy.def * power),
    exp: Math.round(enemy.exp * power),
    gold: Math.round(enemy.gold * (1 + 0.5 * round))
  });
}

// 物語をクリアしたか(本編は天空のにわ、戦国は安土の大将まで)
function storyCleared() {
  return isBossCleared(window.GAME_MODE ? window.GAME_MODE.clearMap : 7);
}

function askNextRound() {
  const next = (game.round || 0) + 1;
  showWindow((next + 1) + "周目を始める？\nお金・どうぐ・ずかん・墨絵・どうぶつ・称号は、そのまま。\nレベルと仲間と物語は、はじめからになるよ。\n敵は強くなって、もらえるお金と経験値がふえる！", [
    { label: "やめる", action: closeWindow },
    { label: "始める", action: startNextRound }
  ], closeWindow);
}

function startNextRound() {
  // 念のため、今の記録を別の場所にも残しておく
  try {
    localStorage.setItem(SAVE_KEY + "-backup", JSON.stringify(game));
  } catch (error) {
    console.warn("控えを残せませんでした", error);
  }
  const fresh = newGame();
  Object.assign(game, {
    map: fresh.map, x: fresh.x, y: fresh.y, face: fresh.face,
    party: fresh.party, reserve: [], pet: null,
    gear: 0, done: {}, visited: { 0: true }, quests: {}, steps: 0,
    round: (game.round || 0) + 1
  });
  applyNames();
  playEffect("level");
  playMusic(MAPS[0].music);
  updateStatus();
  startTransition("map", MAPS[0].name);
  say((game.round + 1) + "周目の冒険が始まった！\n敵は、前より強くなっている。がんばろう！");
}
