// ===== ゲームを動かすプログラム(移動・会話・お店・メニュー) =====

const TILE = 32;                        // 1マスの大きさ
const WALK_TIME = 140;                  // 1マス歩く時間(ミリ秒)
// セーブデータの名前(戦国武将モードは、GAME_MODE で別の名前にする)
const SAVE_KEY = window.GAME_MODE ? window.GAME_MODE.saveKey : "hikari-crystal-save";
// 仲間の名前を変えられるか
const CAN_RENAME = !window.GAME_MODE || window.GAME_MODE.canRename;

const canvas = document.getElementById("screen");
const ctx = canvas.getContext("2d");

// 画面の大きさ(ゲーム内の座標)。実際には2倍の細かさでえがく
const VIEW_W = 480;
const VIEW_H = 352;
canvas.width = VIEW_W * 2;
canvas.height = VIEW_H * 2;
ctx.scale(2, 2);
const windowBox = document.getElementById("window");
const messageBox = document.getElementById("message");
const choicesBox = document.getElementById("choices");

let game = null;       // 冒険の記録(セーブされる内容)
let battle = null;     // 戦闘中の情報(戦闘していないときは null)
let canCancel = null;  // Xキーで戻るときの処理
let walk = null;       // 歩いている途中の情報
let heldDirection = null; // 押しつづけている方向

// ===== はじめ方と記録 =====

function newGame() {
  const data = {
    map: 0, x: 3, y: 6,
    party: [],
    gold: 30,
    items: {},
    gear: 0,      // そうびの強さ
    done: {},     // 開けた宝箱・しずめたボス・仲間になった人
    steps: 0,
    face: "down",
    quests: {},   // 受けたおねがい
    visited: {},  // 章の会話を見た場所
    names: {},    // 自分で付けた名前
    pet: null,    // 仲間のモンスターの種類
    wins: 0,      // 戦いに勝った回数
    fast: false,  // 戦いを速くするか
    reserve: [],  // 今はパーティに入っていない(おやすみ中の)仲間
    defeated: {}, // しずめたモンスターの数(ずかん用)
    towerBest: 0, // ちょうせんのとうの、さいこう記録(階)
    fishBook: {}, // 釣ったさかなの記録
    fishDone: false
  };
  for (const id of Object.keys(ITEMS)) data.items[id] = 0;
  data.items.herb = 3;
  data.party.push(createMember("hero", 1));
  return data;
}

// 仲間を1人作る
function createMember(id, level) {
  const member = { id: id, level: level, exp: 0 };
  member.hp = maxHp(member);
  member.mp = maxMp(member);
  return member;
}

// レベルから強さを計算する
function stat(member, key) {
  const base = MEMBERS[member.id];
  const bonus = (member.bonus && member.bonus[key]) || 0;  // たねや実で増えた分
  return base[key] + base.grow[key] * (member.level - 1) + bonus;
}
function maxHp(member) { return stat(member, "hp"); }
function maxMp(member) { return stat(member, "mp"); }
// お守り(after.js)の分も足す
function attackPower(member) { return stat(member, "atk") + (game ? game.gear * 4 + charmLevel("power") * 6 : 0); }
function defensePower(member) { return stat(member, "def") + (game ? game.gear * 3 + charmLevel("guard") * 5 : 0); }

// 次のレベルに必要な経験値
function needExp(level) {
  return level * level * 8 + 12;
}

// 冒険を記録する(ブラウザの localStorage に入れるので、ブラウザを閉じても残る)
// 戦闘の途中は記録しない(戦いの前の記録が残る)
function saveGame() {
  if (!game || battle || game.arcade) return;  // おまけモードは、冒険の記録に残さない
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(game));
  } catch (error) {
    console.warn("記録できませんでした", error);
  }
}

// ブラウザを閉じる・タブを切りかえる・スマホで画面を消すときにも、自動で記録する
window.addEventListener("beforeunload", saveGame);
window.addEventListener("pagehide", saveGame);
document.addEventListener("visibilitychange", function () {
  if (document.visibilityState === "hidden") saveGame();
});
// 20秒ごとにも、自動で記録する
setInterval(saveGame, 20000);

// セーブデータを読む。前の版の記録でも遊べるように、足りないものは補う
function loadGame() {
  try {
    const text = localStorage.getItem(SAVE_KEY);
    if (!text) return null;
    const saved = JSON.parse(text);
    const data = Object.assign(newGame(), saved);
    data.items = Object.assign(newGame().items, { herb: 0 }, saved.items);
    // 前の版の記録は、いまいる場所より前の会話を見たことにする
    if (!saved.visited) {
      for (let i = 0; i <= data.map; i++) data.visited[i] = true;
    }
    return data;
  } catch (error) {
    console.warn("記録を読めませんでした", error);
    return null;
  }
}

// ===== 名前 =====

const NAME_LENGTH = 6;  // 名前の長さ(文字数)の上限
const DEFAULT_NAMES = {};
for (const id of Object.keys(MEMBERS)) DEFAULT_NAMES[id] = MEMBERS[id].name;

// 記録されている名前を、仲間のデータに反映する
function applyNames() {
  for (const id of Object.keys(MEMBERS)) {
    if (id !== "pet") MEMBERS[id].name = (game && game.names[id]) || DEFAULT_NAMES[id];
  }
  setupPet();
}

// 物語の文章の中の名前を、自分で付けた名前に置きかえる
function withNames(text) {
  const pattern = new RegExp(Object.values(DEFAULT_NAMES).join("|"), "g");
  return text.replace(pattern, function (found) {
    const id = Object.keys(DEFAULT_NAMES).find(function (key) { return DEFAULT_NAMES[key] === found; });
    return MEMBERS[id].name;
  });
}

// 名前を入力する画面
function askName(id, next) {
  const first = id === "pet" ? ENEMIES[game.pet].name : DEFAULT_NAMES[id];
  const limit = id === "pet" ? 8 : NAME_LENGTH;
  const input = document.createElement("input");
  input.id = "name-input";
  input.maxLength = limit;
  input.value = MEMBERS[id].name;

  function decide(name) {
    // 画面の表示がくずれる記号は取りのぞく。空っぽなら、はじめの名前にする
    game.names[id] = name.replace(/[<>&"]/g, "").trim().slice(0, limit) || first;
    applyNames();
    next();
  }

  showWindow("「" + first + "」の名前を入力してね。(" + limit + "文字まで)", [
    { label: "この名前にする", action: function () { decide(input.value); } },
    { label: "はじめの名前にする", action: function () { decide(""); } }
  ]);
  choicesBox.prepend(input);
  if (!isTouchScreen()) {
    input.focus();
    input.select();
  }
}

// ===== 仲間のモンスター(1体だけ) =====

const PET_CHANCE = 0.25;         // モンスターが仲間になりたがる確率
const PET_CHANGE_CHANCE = 0.08;  // すでに1体いるとき、別のモンスターが来る確率

// (残りの技は skills8.js の PET_MORE_SKILLS)
SKILLS.pet = [
  { name: "ともだちアタック", mp: 4, level: 1, type: "attack", power: 1.8 },
  { name: "ぺろぺろ回復",     mp: 5, level: 6, type: "heal", power: 55 }
];
if (!window.GAME_MODE) SKILLS.pet.push(...PET_MORE_SKILLS);

// 仲間のモンスターのデータを作る。あとの場所のモンスターほど、少し強い
function setupPet() {
  delete MEMBERS.pet;
  if (!game || !game.pet) return;
  const enemy = ENEMIES[game.pet];
  const rank = MAPS.findIndex(function (map) { return map.enemies.includes(game.pet); });
  MEMBERS.pet = {
    name: game.names.pet || enemy.name,
    monster: enemy,
    hp: 40 + rank * 8, mp: 14, atk: 10 + rank, def: 4 + rank,
    grow: { hp: 10, mp: 3, atk: 3, def: 2 }
  };
}

// モンスターを仲間にする(前のモンスターとは入れかわる)
function addPet(enemyId) {
  game.party = game.party.filter(function (m) { return m.id !== "pet"; });
  game.reserve = game.reserve.filter(function (m) { return m.id !== "pet"; });
  game.pet = enemyId;
  delete game.names.pet;
  setupPet();
  addMember("pet");
}

// 戦えるのは6人まで。いっぱいのときは、おやすみ中の仲間になる(「編成」で入れかえられる)
const PARTY_LIMIT = 6;
function addMember(id) {
  const member = createMember(id, game.party[0].level);
  if (game.party.length < PARTY_LIMIT) {
    game.party.push(member);
    return true;
  }
  game.reserve.push(member);
  return false;
}

// 戦いのあと、モンスターが仲間になりたそうにする
function offerPet(enemyId) {
  const name = ENEMIES[enemyId].name;
  let text = name + "が、仲間になりたそうにこちらを見ている。";
  if (game.pet) text += "\n(仲間にできるのは1体だけ。" + MEMBERS.pet.name + "とはお別れになるよ)";

  showWindow(text, [
    {
      label: "仲間にする",
      action: function () {
        addPet(enemyId);
        playEffect("level");
        updateStatus();
        say(name + "が仲間になった！", function () { askName("pet", closeWindow); });
      }
    },
    { label: "ことわる", action: closeWindow }
  ]);
}

// ===== 会話・選択の画面 =====

// 文章とボタンを表示する。options は { label, action } の一覧
function showWindow(text, options, cancel) {
  heldDirection = null;
  if (window.GAME_MODE && window.GAME_MODE.bossWord) text = text.replace(/ぬし/g, window.GAME_MODE.bossWord);  // 戦国では「ぬし」を「大将」にする
  messageBox.textContent = text;
  choicesBox.innerHTML = "";
  for (const option of options) {
    const button = document.createElement("button");
    button.textContent = option.label;
    button.onclick = function () {
      startAudio();
      playEffect("select");
      option.action();
    };
    choicesBox.appendChild(button);
  }
  canCancel = cancel || null;
  windowBox.classList.remove("hidden", "full", "menu");
  if (choicesBox.firstChild) choicesBox.firstChild.focus({ preventScroll: true });
}

function closeWindow() {
  windowBox.classList.add("hidden");
  canCancel = null;
  updateStatus();
  saveGame();  // 話し終わる・お店を出るなど、ひと区切りごとに自動で記録する
}

// 「つぎへ」だけのメッセージ
function say(text, next) {
  showWindow(text, [{ label: "つぎへ", action: next || closeWindow }]);
}

// 何ページかの文章を順番に表示する
function sayPages(pages, after) {
  if (pages.length === 0) {
    (after || closeWindow)();
    return;
  }
  say(pages[0], function () { sayPages(pages.slice(1), after); });
}

function isWindowOpen() {
  return !windowBox.classList.contains("hidden");
}

// ===== マップ =====

function thingKey(thing, mapIndex) {
  const index = mapIndex === undefined ? game.map : mapIndex;
  return index + ":" + thing.x + ":" + thing.y;
}

// 通りぬけられる木か(secret.js がないモードでは、どの木も通れない)
function isTreeGap(x, y) {
  return typeof TREE_GAPS !== "undefined" && TREE_GAPS.some(function (gap) {
    return gap.map === game.map && gap.x === x && gap.y === y;
  });
}

// その場所にいる人や宝箱を調べる(すんだものは出さない)
function findThing(x, y) {
  return MAPS[game.map].things.find(function (thing) {
    return thing.x === x && thing.y === y && !game.done[thingKey(thing)] && !isHiddenThing(thing);
  });
}

// この場所のボスをもう静めたか
function isBossCleared(mapIndex) {
  return MAPS[mapIndex].things.every(function (thing) {
    return thing.type !== "boss" || game.done[thingKey(thing, mapIndex)];
  });
}

// 集めたクリスタルのかけらの数
function crystalCount() {
  let count = 0;
  for (let i = 1; i <= 5; i++) {
    if (isBossCleared(i)) count++;
  }
  return count;
}

// 1マス歩きはじめる
// そのマスに歩いて入れるか(かべ・木・水・人や物があると入れない)
function canStep(x, y) {
  const row = MAPS[game.map].tiles[y];
  const tile = row && row[x];
  return !!tile && tile !== "#" && (tile !== "T" || isTreeGap(x, y)) && tile !== "~" && !findThing(x, y);
}

function move(direction) {
  if (!game || battle || walk || isWindowOpen()) return;
  const map = MAPS[game.map];

  // 2つの方向キーを押しているときは、ななめに進む
  const [dx, dy] = heldVector();
  if (dx && dy) {
    const sideX = game.x + dx;
    const sideY = game.y + dy;
    const freeX = canStep(sideX, game.y);
    const freeY = canStep(game.x, sideY);
    if (canStep(sideX, sideY) && (freeX || freeY)) {
      game.face = dx < 0 ? "left" : "right";
      walk = { fromX: game.x, fromY: game.y, start: performance.now() };
      game.x = sideX;
      game.y = sideY;
      return;
    }
    // かべにぶつかるときは、進めるほうへすべる(人や出口には、そのまま向かう)
    const nextX = game.x + DIRECTIONS[direction][0];
    const nextY = game.y + DIRECTIONS[direction][1];
    const atExit = nextX < 0 || nextX >= map.tiles[0].length;
    if (!atExit && !canStep(nextX, nextY) && !findThing(nextX, nextY)) {
      if (DIRECTIONS[direction][0] && freeY) direction = dy < 0 ? "up" : "down";
      else if (DIRECTIONS[direction][1] && freeX) direction = dx < 0 ? "left" : "right";
    }
  }

  const x = game.x + DIRECTIONS[direction][0];
  const y = game.y + DIRECTIONS[direction][1];
  game.face = direction;

  // 木と木の間の、ぬけ道(secret.js)
  if (typeof throughTrees === "function" && throughTrees(direction)) return;

  // 左はし・右はしから、となりの場所へ移動する
  if (x < 0) {
    if (map.secret) changeMap(0, 1);  // 隠しステージからは、村へもどる
    else if (game.map > 0) changeMap(game.map - 1, map.tiles[0].length - 1);
    return;
  }
  if (x >= map.tiles[0].length) {
    if (!isBossCleared(game.map)) {
      say("もやもやが道をふさいでいる。\nこの場所のぬしを静めよう。");
    } else if (MAPS[game.map + 1] && !MAPS[game.map + 1].secret) {
      changeMap(game.map + 1, 0);
    }
    return;
  }

  const tile = map.tiles[y] && map.tiles[y][x];
  if (!tile || tile === "#" || (tile === "T" && !isTreeGap(x, y))) return;
  // 水にぶつかったら、つりができる
  if (tile === "~") {
    heldDirection = null;
    startFishing();
    return;
  }

  const thing = findThing(x, y);
  if (thing) {
    heldDirection = null;
    touch(thing);
    return;
  }

  walk = { fromX: game.x, fromY: game.y, start: performance.now() };
  game.x = x;
  game.y = y;
}

// 歩き終わったときの処理
function finishStep() {
  walk = null;
  game.steps++;
  const map = MAPS[game.map];
  // くさむらでは、ときどきモンスターが出る(前の戦いから4歩は出ない)
  if (map.tiles[game.y][game.x] === "," && game.steps > 4 && Math.random() < 0.11) {
    heldDirection = null;
    stopTapWalk();
    startRandomBattle();
  } else if (window.GAME_MODE && window.GAME_MODE.onStep()) {
    // 戦国武将モードでは、ときどき戦が起きる
    game.walked = (game.walked || 0) + 1;
  } else if (checkEvent()) {
    // 歩いていると、ときどき何かが起きる
  } else if (heldDirection) {
    move(heldDirection);
  } else {
    continueTapWalk();
  }
}

function changeMap(mapIndex, x) {
  stopTapWalk();
  game.map = mapIndex;
  game.x = x;
  game.y = 6;
  walk = null;
  heldDirection = null;
  playMusic(MAPS[mapIndex].music);
  updateStatus();
  startTransition("map", MAPS[mapIndex].name);

  // はじめて来た場所では、章の会話が流れる
  const first = !game.visited[mapIndex];
  game.visited[mapIndex] = true;
  saveGame();
  sayPages(first && MAPS[mapIndex].talk.length ? MAPS[mapIndex].talk.map(withNames) : ["【" + MAPS[mapIndex].name + "】にやってきた。"]);
}

// 人や物にぶつかったときの処理
function touch(thing) {
  if (thing.type === "secretdoor") {
    openSecretDoor();
  } else if (thing.type === "superpond") {
    openSuperPond();
  } else if (thing.type === "npc") {
    say(withNames(thing.text));
  } else if (thing.type === "inn") {
    openInn(thing);
  } else if (thing.type === "shop") {
    openShop(thing);
  } else if (thing.type === "quest") {
    talkQuest(thing.quest);
  } else if (thing.type === "tower") {
    openTower();
  } else if (thing.type === "chest") {
    game.done[thingKey(thing)] = true;
    game.items[thing.item] += thing.count;
    playEffect("chest");
    say("宝箱をあけた！\n" + ITEMS[thing.item].name + "を" + thing.count + "こ手に入れた。");
  } else if (thing.type === "join") {
    game.done[thingKey(thing)] = true;
    const inParty = addMember(thing.member);
    playEffect("level");
    // 仲間になったら、名前を決める(6人いっぱいのときは、おやすみ中になる)
    let text = withNames(thing.text);
    if (!inParty) text += "\n(いまは6人いっぱいなので、おやすみ中。\nメニューの「編成」で入れかえられるよ)";
    say(text, CAN_RENAME ? function () { askName(thing.member, closeWindow); } : closeWindow);
  } else if (thing.type === "boss") {
    // before があれば、その会話を流してから勝負する
    sayPages((thing.before || []).concat(thing.text).map(withNames), function () { startBattle([thing.enemy], thing); });
  }
}

// おねがいを聞く・報告する
function talkQuest(id) {
  const quest = QUESTS[id];
  const record = game.quests[id];

  if (!record) {
    showWindow(quest.ask, [
      {
        label: "引き受ける",
        action: function () {
          game.quests[id] = { count: 0, done: false };
          say("おねがい『" + quest.title + "』を引き受けた。\nすすみ具合はメニューで見られるよ。");
        }
      },
      { label: "あとで", action: closeWindow }
    ], closeWindow);
  } else if (record.done) {
    say("「このあいだは本当に助かったよ。ありがとう！」");
  } else if (record.count < quest.need) {
    say("「" + ENEMIES[quest.enemy].name + "は、あと " + (quest.need - record.count) + " 体だよ。たのんだよ！」");
  } else {
    record.done = true;
    game.items[quest.reward.item] += quest.reward.count;
    game.gold += quest.gold;
    playEffect("chest");
    say("「やってくれたんだね！　これはお礼だよ。」\n" +
      ITEMS[quest.reward.item].name + " ×" + quest.reward.count + " と " + quest.gold + "G をもらった！");
  }
}

// ===== 宿屋・お店 =====

function openInn(thing) {
  showWindow("休んでいきますか？（" + thing.price + "ゴールド）\n全員が元気になり、記録もされます。", [
    {
      label: "休む",
      action: function () {
        if (game.gold < thing.price) {
          say("ゴールドが足りないようです。");
          return;
        }
        game.gold -= thing.price;
        healAll();
        saveGame();
        playEffect("heal");
        say("ぐっすり眠って、元気いっぱい！\n（冒険を記録しました）");
      }
    },
    { label: "やめる", action: closeWindow }
  ], closeWindow);
}

function healAll() {
  for (const member of game.party) {
    member.hp = maxHp(member);
    member.mp = maxMp(member);
  }
}

function itemDetail(id) {
  const item = ITEMS[id];
  const words = { hp: "HP回復", mp: "MP回復", atk: "こうげき", def: "ぼうぎょ", maxhp: "最大HP", maxmp: "最大MP", level: "レベル" };
  return words[item.type] + "+" + item.power;
}

// 一度に買う数(99 は「買えるだけ」)
const SHOP_COUNTS = [1, 5, 10, 99];
let shopCount = 1;

function shopCountName() {
  return shopCount === 99 ? "買えるだけ" : shopCount + "こ";
}

function openShop(thing, notice, focusIndex) {
  const options = thing.goods.map(function (id, index) {
    const item = ITEMS[id];
    // まとめて買うときは、いくつ・いくらになるかも出す(お金が足りないときは、買える分だけ)
    const count = Math.max(1, Math.min(shopCount, Math.floor(game.gold / item.price)));
    const total = shopCount === 1 ? "" : "　→" + count + "こで" + item.price * count + "G";
    return {
      label: item.name + "（" + itemDetail(id) + "）" + item.price + "G／持 " + game.items[id] + total,
      action: function () { buy(thing, item.price, index, count, function () { game.items[id] += count; }); }
    };
  });

  if (game.gear < thing.gear) {
    const price = (game.gear + 1) * (game.gear + 1) * 40;
    const gearIndex = options.length;
    options.push({
      label: "全員のそうびを強化 +" + (game.gear + 1) + "　" + price + "G",
      action: function () { buy(thing, price, gearIndex, 1, function () { game.gear++; }); }
    });
  }
  const switchIndex = options.length;
  options.push({
    label: "一度に買う数：" + shopCountName() + "（押すと変わる）",
    action: function () {
      shopCount = SHOP_COUNTS[(SHOP_COUNTS.indexOf(shopCount) + 1) % SHOP_COUNTS.length];
      openShop(thing, "どうぐは、一度に" + shopCountName() + "買うよ。", switchIndex);
    }
  });
  options.push({ label: "お店を出る", action: closeWindow });

  updateStatus();
  showWindow((notice || "いらっしゃい！") + "　持っているお金：" + game.gold + "G", options, closeWindow);
  // 続けて買いやすいように、同じ品物を選んだままにする
  if (focusIndex !== undefined && choicesBox.children[focusIndex]) choicesBox.children[focusIndex].focus();
}

function buy(shop, price, index, count, getIt) {
  if (game.gold < price * count) {
    openShop(shop, "お金が足りないよ。", index);
    return;
  }
  game.gold -= price * count;
  getIt();
  openShop(shop, count > 1 ? count + "こ、まいどあり！" : "まいどあり！", index);
}

// ===== メニュー =====

function openMenu() {
  if (!game || battle || walk || isWindowOpen()) return;
  const options = [
    { label: "とじる", action: closeWindow },
    { label: "どうぐ", action: openFieldItems },
    { label: "おねがい", action: showQuests },
    { label: "ずかん", action: showBook },
    { label: "さかなずかん", action: showFishBook },
    { label: "編成", action: openFormation },
    { label: "戦いの速さ：" + (game.fast ? "はやい" : "ふつう"), action: function () { game.fast = !game.fast; closeWindow(); openMenu(); } },
    { label: "名前を変える", action: renameMenu },
    { label: "記録する", action: function () { saveGame(); say("冒険を記録しました。\n(ふだんも自動で記録されているよ)"); } },
    { label: "タイトルへ", action: confirmTitle }
  ];
  // 「記録する」の前に、墨絵ずかんを入れる
  options.splice(options.findIndex(function (o) { return o.label === "記録する"; }), 0, { label: "墨絵ずかん", action: showPaintings }, { label: "どうぶつ小屋", action: openRanch },
    { label: "お楽しみ広場", action: function () { openPlaza(); } });
  // ミッションと称号は、上のほうに出す
  const ready = myMissions().some(missionReady);
  options.splice(1, 0, { label: ready ? "★ミッション" : "ミッション", action: function () { showMissions(); } }, { label: "称号", action: showTitles });
  if (storyCleared()) options.splice(3, 0, { label: "次の周へ", action: askNextRound });
  options.splice(3, 0, { label: "博物館", action: function () { openMuseum(); } });
  if (afterUnlocked()) options.splice(3, 0, { label: "クリア後の遊び", action: function () { openAfter(); } });
  if (typeof homeUnlocked === "function" && homeUnlocked()) options.splice(1, 0, { label: "おうちに帰る", action: enterHome });
  // よみがえりの呪文(spell.js)
  options.push({ label: "よみがえりの呪文", action: showSpell });
  // むずかしさとタイミング(timing.js)
  options.push(...timingSettings());
  // 電車と飛行機(vehicle.js)
  if (typeof openVehicle === "function") {
    options.push({ label: "電車に乗る", action: function () { openVehicle("train"); } });
    options.push({ label: "飛行機に乗る", action: function () { openVehicle("plane"); } });
  }
  // 宇宙や異世界(worlds.js)
  if (typeof openWorlds === "function") options.push({ label: "別の世界へ", action: openWorlds });
  // 戦国武将モードには、おねがいと名前の変更がない
  if (window.GAME_MODE) {
    for (let i = options.length - 1; i >= 0; i--) {
      if (options[i].label === "おねがい" || options[i].label === "名前を変える") options.splice(i, 1);
    }
  }
  showMenu(groupMenu(options), closeWindow);
  messageBox.innerHTML = menuHtml();
}

// ボタンが多くて見づらいので、にているものは1つにまとめる
const MENU_GROUPS = [
  { label: "ぼうけん ▶", items: ["別の世界へ", "電車に乗る", "飛行機に乗る", "おねがい", "博物館", "お楽しみ広場", "どうぶつ小屋", "次の周へ"] },
  { label: "仲間 ▶",     items: ["編成", "名前を変える", "称号"] },
  { label: "ずかん ▶",   items: ["ずかん", "さかなずかん", "墨絵ずかん"] },
  { label: "せってい ▶", items: ["戦いの速さ", "むずかしさ", "タイミング", "よみがえりの呪文", "記録する", "タイトルへ"] }
];

function groupMenu(options) {
  const nameOf = function (option) { return option.label.split("：")[0]; };
  const inGroup = function (option) {
    return MENU_GROUPS.some(function (group) { return group.items.includes(nameOf(option)); });
  };
  const top = options.filter(function (option) { return !inGroup(option); });
  for (const group of MENU_GROUPS) {
    const list = options.filter(function (option) { return group.items.includes(nameOf(option)); });
    top.push({ label: group.label, action: function () { openSubMenu(group.label, list); } });
  }
  return top;
}

function openSubMenu(title, list) {
  const back = function () { closeWindow(); openMenu(); };
  const options = list.map(function (option) {
    // 切りかえる項目は、切りかえたあと、同じ画面のままにする
    if (option.value) {
      return { label: option.value(), action: function () { option.action(); openSubMenu(title, list); } };
    }
    if (option.label.indexOf("戦いの速さ") !== 0) return option;
    // 速さは切りかえたあと、同じ画面のままにする
    return {
      label: "戦いの速さ：" + (game.fast ? "はやい" : "ふつう"),
      action: function () { game.fast = !game.fast; openSubMenu(title, list); }
    };
  });
  showMenu(options.concat({ label: "もどる", action: back }), back);
  messageBox.innerHTML = "<h2>" + title.replace(" ▶", "") + "</h2>";
}

// メニューは画面全体を使い、大きなボタンを上にならべる
function showMenu(options, cancel) {
  showWindow("", options, cancel);
  windowBox.classList.add("full", "menu");
}

// メニューの中身(仲間ごとのカードと、冒険の記録)
function menuHtml() {
  const cards = game.party.map(function (m) {
    return '<div class="card">' +
      '<div class="card-name">' + MEMBERS[m.id].name + "<span>Lv " + m.level + "</span></div>" +
      barHtml("HP", m.hp, maxHp(m), "#6ae07a") +
      barHtml("MP", m.mp, maxMp(m), "#5ab0ff") +
      '<div class="card-stats">' +
        "<span>こうげき <b>" + attackPower(m) + "</b></span>" +
        "<span>ぼうぎょ <b>" + defensePower(m) + "</b></span>" +
        "<span>次のLvまで <b>" + (needExp(m.level) - m.exp) + "</b></span>" +
      "</div></div>";
  }).join("");

  // 仲間が多いときは2列にならべる
  const grid = game.party.length > 3 ? "cards two" : "cards";
  return '<h2>メニュー</h2><div class="' + grid + '">' + cards + "</div>" +
    '<div class="card card-stats">' +
      "<span>お金 <b>" + game.gold + "G</b></span>" +
      "<span>そうび <b>+" + game.gear + "</b></span>" +
      (window.GAME_MODE ? window.GAME_MODE.menuExtra() : "<span>かけら <b>" + crystalCount() + "/5</b></span>") +
      "<span>勝った回数 <b>" + game.wins + "</b></span>" +
    "</div>" + reserveHtml();
}

// おやすみ中の仲間の一覧
function reserveHtml() {
  if (game.reserve.length === 0) return "";
  const names = game.reserve.map(function (m) { return MEMBERS[m.id].name + " Lv" + m.level; });
  return '<div class="card card-stats"><span>おやすみ中：<b>' + names.join("、") + "</b></span></div>";
}

// 「HP 30/45」と、残りの量を表すバー
function barHtml(name, value, max, color) {
  return '<div class="bar-row"><span class="bar-name">' + name + "</span>" +
    '<span class="bar"><span style="width:' + (value / max * 100) + "%;background:" + color + '"></span></span>' +
    '<span class="bar-value">' + value + " / " + max + "</span></div>";
}

function renameMenu() {
  chooseMember("だれの名前を変える？", function (member) {
    askName(member.id, closeWindow);
  }, closeWindow);
}

function showQuests() {
  const lines = Object.keys(game.quests).map(function (id) {
    const quest = QUESTS[id];
    const record = game.quests[id];
    let state = ENEMIES[quest.enemy].name + " " + record.count + "/" + quest.need;
    if (record.count >= quest.need) state = "たのんだ人に報告しよう";
    if (record.done) state = "達成！";
    return "『" + quest.title + "』　" + state;
  });
  say(lines.length ? lines.join("\n") : "まだ、おねがいを受けていません。\nこまっている人に話しかけてみよう。");
}

// ===== ずかん(しずめたモンスターの記録) =====

function showBook() {
  const ids = Object.keys(ENEMIES);
  let found = 0;
  const lines = ids.map(function (id) {
    const count = game.defeated[id] || 0;
    if (count > 0) found++;
    const data = ENEMIES[id];
    return count > 0
      ? "<div>" + data.name + (data.boss ? "(" + ((window.GAME_MODE && window.GAME_MODE.bossWord) || "ぬし") + ")" : "") + "　<b>" + count + "</b>回<br><small>" + weaknessText(data) + "</small></div>"
      : "<div>？？？？？</div>";
  });
  const complete = found === ids.length ? "　★コンプリート！" : "";
  showWindow("", [{ label: "もどる", action: function () { closeWindow(); openMenu(); } }], function () { closeWindow(); openMenu(); });
  windowBox.classList.add("full");
  messageBox.innerHTML = "<h2>ずかん　" + found + " / " + ids.length + complete + "</h2>" +
    '<div class="card book">' + lines.join("") + "</div>";
}

// ===== 編成(戦う仲間を入れかえる) =====

function openFormation() {
  if (game.reserve.length === 0) {
    say("おやすみ中の仲間はいません。\n(戦えるのは" + PARTY_LIMIT + "人まで。\nあふれた仲間は、ここで入れかえられるよ)");
    return;
  }
  // 主人公(いちばん上)は、はずせない
  const options = [];
  game.party.forEach(function (member, index) {
    if (index === 0) return;
    options.push({
      label: MEMBERS[member.id].name + " Lv" + member.level + " とおやすみ中の仲間を入れかえる",
      action: function () { chooseReserve(index); }
    });
  });
  options.push({ label: "もどる", action: closeWindow });
  showWindow("だれを入れかえる？", options, closeWindow);
}

function chooseReserve(partyIndex) {
  const options = game.reserve.map(function (member, reserveIndex) {
    return {
      label: MEMBERS[member.id].name + " Lv" + member.level + " を入れる",
      action: function () {
        const out = game.party[partyIndex];
        game.party[partyIndex] = member;
        game.reserve[reserveIndex] = out;
        say(MEMBERS[member.id].name + "が入って、" + MEMBERS[out.id].name + "はおやすみになった。");
      }
    };
  });
  options.push({ label: "もどる", action: openFormation });
  showWindow("だれを入れる？", options, openFormation);
}

// ===== ちょうせんのとう =====
// 登るほど敵が強くなる。やられても、お金は減らない。

function openTower() {
  const best = game.towerBest;
  const options = [
    { label: "1階からちょうせん", action: function () { startTowerFloor(1); } }
  ];
  // 5階のぬしをたおした階の、次の階からも始められる
  const checkpoint = Math.floor(best / 5) * 5 + 1;
  if (checkpoint > 1) {
    options.push({ label: checkpoint + "階からちょうせん", action: function () { startTowerFloor(checkpoint); } });
  }
  options.push({ label: "やめる", action: closeWindow });
  showWindow("【ちょうせんのとう】\n登るほど、敵は強くなる。5階ごとに「ぬし」が待っていて、\nたおすとごほうびがもらえるぞ。\nさいこう記録：" + best + "階", options, closeWindow);
}

function startTowerFloor(floor) {
  closeWindow();
  const ids = towerEnemyIds(floor);
  startBattle(ids, null, { floor: floor, scale: towerScale(floor), boss: floor % 5 === 0 });
}

// とうの階をクリアしたとき
function towerCleared(floor) {
  game.towerBest = Math.max(game.towerBest, floor);
  let text = floor + "階クリア！";

  // 5階ごとのごほうび
  if (floor % 5 === 0) {
    const reward = TOWER_REWARDS[(floor / 5 - 1) % TOWER_REWARDS.length];
    game.items[reward.item] += reward.count;
    text += "\nぬしをたおした！　" + ITEMS[reward.item].name + "を" + reward.count + "こ手に入れた。";
  }

  // 次の階へ行く前に、少しだけ元気になる(5階ごとは全回復)
  for (const member of game.party) {
    const rate = floor % 5 === 0 ? 1 : 0.25;
    member.hp = Math.min(maxHp(member), Math.max(member.hp, 0) + Math.ceil(maxHp(member) * rate));
    member.mp = Math.min(maxMp(member), member.mp + Math.ceil(maxMp(member) * rate));
  }
  saveGame();
  showWindow(text + "\n(つぎは " + (floor + 1) + " 階)", [
    { label: "つぎの階へ", action: function () { startTowerFloor(floor + 1); } },
    { label: "ここでやめる", action: closeWindow }
  ]);
}

function confirmTitle() {
  showWindow("タイトルにもどりますか？\n(冒険は自動で記録されます)", [
    { label: "もどらない", action: closeWindow },
    { label: "タイトルへ", action: function () { saveGame(); showTitle(); } }
  ], closeWindow);
}

function openFieldItems() {
  chooseItem(chooseItemTarget, closeWindow);
}

// だれに使うかを選ぶ(1人か、みんな)
function chooseItemTarget(id) {
  const options = game.party.map(function (member) {
    return {
      label: MEMBERS[member.id].name + " HP" + member.hp + " MP" + member.mp,
      action: function () { chooseItemCount(id, [member]); }
    };
  });
  if (game.party.length > 1) {
    options.unshift({ label: "みんなに使う", action: function () { chooseItemCount(id, game.party); } });
  }
  options.push({ label: "もどる", action: openFieldItems });
  showWindow(ITEMS[id].name + " ×" + game.items[id] + "　だれに使う？", options, openFieldItems);
}

// 1こだけ使うか、まとめて使うかを選ぶ
function chooseItemCount(id, members) {
  if (game.items[id] === 1) {
    useItems(id, members, false);
    return;
  }
  const item = ITEMS[id];
  const allLabel = item.boost ? "ぜんぶ使う（" + game.items[id] + "こ）" : "いっぱいになるまで使う";
  const back = function () { chooseItemTarget(id); };
  showWindow(item.name + "を、どれだけ使う？", [
    { label: members.length > 1 ? "1こずつ使う" : "1こ使う", action: function () { useItems(id, members, false); } },
    { label: allLabel, action: function () { useItems(id, members, true); } },
    { label: "もどる", action: back }
  ], back);
}

// まだ回復できるか(たねや実は、いつでも使える)
function needsItem(id, member) {
  const type = ITEMS[id].type;
  if (type === "hp") return member.hp < maxHp(member);
  if (type === "mp") return member.mp < maxMp(member);
  return true;
}

// どうぐを使う。many なら、順番に1こずつ、なくなるか必要なくなるまで使う
function useItems(id, members, many) {
  const counts = members.map(function () { return 0; });
  let again = true;
  while (again) {
    again = false;
    members.forEach(function (member, i) {
      if (game.items[id] <= 0 || !needsItem(id, member)) return;
      useItem(id, member);
      counts[i]++;
      again = many;
    });
  }
  const lines = members.map(function (member, i) {
    if (counts[i] === 0) return "";
    const item = ITEMS[id];
    const words = { hp: "HPが回復した！", mp: "MPが回復した！", atk: "こうげきが", def: "ぼうぎょが", maxhp: "最大HPが", maxmp: "最大MPが", level: "レベルが" };
    const up = item.boost ? " " + item.power * counts[i] + " 上がった！" : "";
    return MEMBERS[member.id].name + "の" + words[item.type] + up + "（" + counts[i] + "こ）";
  }).filter(Boolean);
  if (lines.length === 0) {
    say("みんな元気だ。使わなくても大丈夫！");
    return;
  }
  playEffect(ITEMS[id].boost ? "level" : "heal");
  updateStatus();
  saveGame();
  say(lines.join("\n"));
}

function chooseItem(onPick, back) {
  // 戦闘中は、回復のどうぐだけを出す
  const options = Object.keys(ITEMS)
    .filter(function (id) { return game.items[id] > 0 && !(battle && ITEMS[id].boost); })
    .map(function (id) {
      return {
        label: ITEMS[id].name + " ×" + game.items[id] + "（" + itemDetail(id) + "）",
        action: function () { onPick(id); }
      };
    });
  const text = options.length ? "どのどうぐを使う？" : "使えるどうぐがない。";
  options.push({ label: "もどる", action: back });
  showWindow(text, options, back);
}

function chooseMember(question, onPick, back) {
  const options = game.party.map(function (member) {
    return {
      label: MEMBERS[member.id].name + " HP" + member.hp + " MP" + member.mp,
      action: function () { onPick(member); }
    };
  });
  options.push({ label: "もどる", action: back });
  showWindow(question, options, back);
}

// どうぐの効果(つかれて動けない仲間も、HP回復で起き上がる)
function useItem(id, member) {
  const item = ITEMS[id];
  game.items[id]--;
  if (item.type === "hp") {
    member.hp = Math.min(maxHp(member), member.hp + item.power);
  } else if (item.type === "mp") {
    member.mp = Math.min(maxMp(member), member.mp + item.power);
  } else if (item.type === "level") {
    member.level += item.power;
    member.hp = maxHp(member);
    member.mp = maxMp(member);
  } else {
    // たねや実：強さがずっと増える
    const key = { atk: "atk", def: "def", maxhp: "hp", maxmp: "mp" }[item.type];
    member.bonus = member.bonus || {};
    member.bonus[key] = (member.bonus[key] || 0) + item.power;
  }
}

function itemResult(id, member) {
  const item = ITEMS[id];
  const name = MEMBERS[member.id].name;
  const words = { atk: "こうげき力", def: "ぼうぎょ力", maxhp: "さいだいHP", maxmp: "さいだいMP" };
  if (item.type === "level") return name + "は Lv" + member.level + " になった！";
  if (item.boost) return name + "の" + words[item.type] + "が " + item.power + " 上がった！";
  return name + "に" + item.name + "を使った。";
}

// ===== 画面をえがく =====

function updateStatus() {
  const status = document.getElementById("status");
  if (!game) {
    status.textContent = "";
    return;
  }
  if (typeof home !== "undefined" && home) {
    status.textContent = "ソラのおうち　お金 " + game.gold + "G\nのんびりすごそう";
    return;
  }
  if (window.GAME_MODE) {
    status.textContent = window.GAME_MODE.status();
    return;
  }
  let goal = "ぬしを探して静めよう";
  if (game.map === 0) goal = "準備ができたら東(右)へ";
  else if (isBossCleared(game.map)) goal = !MAPS[game.map + 1] || MAPS[game.map + 1].secret ? "すべてを取りもどした！　ちょうせんのとうへ" : "東(右)の出口へ進もう";
  if (MAPS[game.map].secret && isBossCleared(game.map)) goal = "ゆっくり見てまわろう";

  status.textContent = (game.round ? "【" + (game.round + 1) + "周目】" : "") + MAPS[game.map].name + "　お金 " + game.gold + "G　かけら " + crystalCount() + "/5\n目的：" + goal;
}

// 毎フレーム呼ばれて、画面をえがきなおす
function frame(time) {
  requestAnimationFrame(frame);  // 先に予約しておくと、えがく途中で失敗しても止まらない
  if (!game) {
    drawTitle(ctx, time);
  } else if (battle) {
    drawBattleScreen(time);
  } else if (typeof ride !== "undefined" && ride) {
    drawRide(time);
  } else if (typeof museum !== "undefined" && museum) {
    drawMuseumScreen(time);
  } else if (typeof after !== "undefined" && after) {
    drawAfterScreen(time);
  } else if (typeof plaza !== "undefined" && plaza) {
    drawPlazaScreen(time);
  } else if (typeof ranch !== "undefined" && ranch) {
    drawRanch(time);
  } else if (typeof diving !== "undefined" && diving) {
    drawDiveScreen(time);
  } else if (typeof fishing !== "undefined" && fishing) {
    drawFishingScreen(time);
  } else if (typeof home !== "undefined" && home) {
    drawHomeScreen(time);
  } else if (typeof war !== "undefined" && war) {
    drawWarScreen(time);
  } else {
    drawField(time);
  }
  drawTransition(ctx);
}

// 主人公が画面の真ん中にくるように、地図のどこを映すかを決める
function cameraPosition(x, y) {
  const tiles = MAPS[game.map].tiles;
  return {
    x: Math.round(Math.max(0, Math.min(tiles[0].length * TILE - VIEW_W, x * TILE - VIEW_W / 2 + 16))),
    y: Math.round(Math.max(0, Math.min(tiles.length * TILE - VIEW_H, y * TILE - VIEW_H / 2 + 16)))
  };
}

function drawField(time) {
  // 歩いている途中の位置を計算する
  let x = game.x;
  let y = game.y;
  let step = 0;
  if (walk) {
    const rate = Math.min(1, (performance.now() - walk.start) / WALK_TIME);
    x = walk.fromX + (game.x - walk.fromX) * rate;
    y = walk.fromY + (game.y - walk.fromY) * rate;
    step = rate < 0.5 ? (game.steps % 2 ? 1 : -1) : 0;
    if (rate >= 1) finishStep();
    if (battle) return;
  }

  const map = MAPS[game.map];
  const width = map.tiles[0].length;
  const height = map.tiles.length;
  const camera = cameraPosition(x, y);
  const camX = camera.x;
  const camY = camera.y;

  for (let my = 0; my < height; my++) {
    for (let mx = 0; mx < width; mx++) {
      const px = mx * TILE - camX;
      const py = my * TILE - camY;
      drawTile(ctx, map, mx, my, px, py, time);
      drawShore(ctx, map, mx, my, px, py, time);
      drawDecoration(ctx, game.map, mx, my, px, py, time);
      if (game.map === 0 && map.tiles[my][mx] === "#") drawHouse(ctx, map, mx, my, px, py);
    }
  }

  for (const thing of map.things) {
    if (!game.done[thingKey(thing)] && !isHiddenThing(thing)) drawThing(thing, thing.x * TILE - camX, thing.y * TILE - camY, time);
  }

  if (tapGoal && tapPath.length > 0) {
    ctx.strokeStyle = "#ffe27a";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(tapGoal.x * TILE - camX + 16, tapGoal.y * TILE - camY + 16, 10 + Math.sin(time / 120) * 3, 0, Math.PI * 2);
    ctx.stroke();
  }

  drawPerson(ctx, MEMBERS.hero.look, Math.round(x * TILE - camX), Math.round(y * TILE - camY), game.face, step);

  // 暗い場所は、主人公のまわりだけ明るくする
  drawAir(ctx, game.map, time);

  if (map.dark) {
    const cx = x * TILE - camX + 16;
    const cy = y * TILE - camY + 16;
    const shade = ctx.createRadialGradient(cx, cy, 80, cx, cy, 300);
    shade.addColorStop(0, "rgba(0,0,20,0)");
    shade.addColorStop(1, "rgba(0,0,20,0.75)");
    box(ctx, shade, 0, 0, VIEW_W, VIEW_H);
  }

  drawMiniMap(map);
}

function drawThing(thing, px, py, time) {
  const bounce = Math.sin(time / 300 + thing.x) > 0.6 ? 1 : 0;
  if (thing.type === "secretdoor") {
    drawSecretDoor(px, py, time);
  } else if (thing.type === "superpond") {
    drawSuperPond(px, py, time);
  } else if (thing.type === "chest") {
    drawChest(ctx, px, py);
  } else if (thing.type === "inn" || thing.type === "shop") {
    drawSign(ctx, thing.type, px, py);
  } else if (thing.type === "boss") {
    drawMonster(ctx, ENEMIES[thing.enemy], px + 16, py + 10 + Math.sin(time / 300) * 2, 46);
  } else {
    const look = thing.member ? MEMBERS[thing.member].look : thing.look || VILLAGER;
    drawPerson(ctx, look, px, py - bounce, "down", 0);

    // おねがいがある人には「!」、報告できるときは「?」
    if (thing.type === "quest") {
      const record = game.quests[thing.quest];
      if (!record) label(ctx, "！", px + 16, py - 7, 16, "#ffe27a", "center");
      else if (!record.done && record.count >= QUESTS[thing.quest].need) label(ctx, "？", px + 16, py - 7, 16, "#7fe0ff", "center");
    }
  }
}

// 右上の小さな地図
function drawMiniMap(map) {
  const size = 4;
  const left = VIEW_W - map.tiles[0].length * size - 6;
  box(ctx, "rgba(0,0,0,0.55)", left - 2, 4, map.tiles[0].length * size + 4, map.tiles.length * size + 4);
  for (let y = 0; y < map.tiles.length; y++) {
    for (let x = 0; x < map.tiles[0].length; x++) {
      const tile = map.tiles[y][x];
      if (tile === "#" || tile === "T") continue;
      box(ctx, tile === "~" ? "#3d8bd9" : "rgba(255,255,255,0.4)", left + x * size, 6 + y * size, size, size);
    }
  }
  for (const thing of map.things) {
    if (game.done[thingKey(thing)] || isHiddenThing(thing)) continue;
    const color = thing.type === "boss" ? "#ff5050" : thing.type === "chest" ? "#ffd84a" : "#7fe0ff";
    box(ctx, color, left + thing.x * size, 6 + thing.y * size, size, size);
  }
  box(ctx, "#fff", left + game.x * size - 1, 5 + game.y * size, size + 2, size + 2);
}

// ===== タイトル画面 =====

function showTitle() {
  battle = null;
  fishing = null;
  home = null;
  if (typeof war !== "undefined") war = null;
  if (typeof diving !== "undefined") diving = null;
  if (typeof ranch !== "undefined") ranch = false;
  if (typeof plaza !== "undefined") plaza = null;
  if (typeof after !== "undefined") after = null;
  if (typeof museum !== "undefined") museum = null;
  game = null;
  walk = null;
  applyNames();
  updateStatus();
  playMusic("title");

  const options = [{
    label: "はじめから",
    action: function () {
      if (loadGame()) {
        showWindow("はじめから遊びますか？\n次に記録すると、前の記録は上書きされます。", [
          { label: "やめる", action: showTitle },
          { label: "はじめる", action: startNewGame }
        ], showTitle);
      } else {
        startNewGame();
      }
    }
  }];
  if (loadGame()) {
    options.unshift({
      label: "つづきから",
      action: function () {
        game = loadGame();
        applyNames();
        playMusic(MAPS[game.map].music);
        closeWindow();
      }
    });
  }
  // よみがえりの呪文を入れる(spell.js)
  options.push({ label: "呪文で復活", action: function () { askSpell(); } });
  if (window.GAME_MODE) {
    options.push({ label: "光晶伝説へ", action: function () { location.href = "index.html"; } });
  } else {
    // ボタンが多くならないように、物語とミニゲームは、まとめておく
    options.push({ label: "ほかの物語 ▶", action: showOtherStories });
    options.push({ label: "ミニゲーム ▶", action: showMiniGames });
  }
  showWindow(window.GAME_MODE ? window.GAME_MODE.titleMessage : "冒険をはじめよう。", options);
}

// 本編をクリアしたことがあるか。一度クリアしたら、はじめから遊んでも覚えておく
function mainStoryCleared() {
  const KEY = "hikari-main-cleared";
  if (localStorage.getItem(KEY)) return true;
  const saved = loadGame();
  if (!saved) return false;
  const cleared = !!saved.round || !!saved.afterUnlocked || MAPS[7].things.every(function (thing) {
    return thing.type !== "boss" || saved.done[thingKey(thing, 7)];
  });
  if (cleared) localStorage.setItem(KEY, "1");
  return cleared;
}

// ほかの物語を選ぶ
function showOtherStories() {
  const go = function (page) { return function () { location.href = page; }; };
  const options = [{ label: "戦国武将モード", action: go("sengoku.html") }];
  // 鹿の物語と獣の物語は、本編をクリアすると出てくる
  if (mainStoryCleared()) {
    options.push({ label: "鹿の物語", action: go("deer.html") }, { label: "獣の物語", action: go("kemono.html") });
  }
  options.push({ label: "長編の物語 ▶", action: showLongStories });
  options.push({ label: "もどる", action: showTitle });
  showWindow("どの物語を遊ぶ？", options, showTitle);
}

// ミニゲームを選ぶ
function showMiniGames() {
  showWindow("どれで遊ぶ？", [
    { label: "つり大会", action: showTourney },
    { label: "大将れんぞく勝負", action: showRush },
    { label: "ラムねっちん", action: function () { location.href = "ramune.html"; } },
    { label: "侍の一騎打ち", action: function () { location.href = "duel.html"; } },
    { label: "もどる", action: showTitle }
  ], showTitle);
}

// 長編の物語(long.html)を選ぶ
function showLongStories() {
  const options = [["忍びの道", "ninja"], ["大海原の宝", "pirate"], ["おかしの国", "sweets"], ["星めぐりの旅", "star"], ["時の旅人", "time"]].map(function (story) {
    return { label: story[0], action: function () { location.href = "long.html?story=" + story[1]; } };
  });
  options.push({ label: "もどる", action: showOtherStories });
  showWindow("どの長編を遊ぶ？(どれも全10章)", options, showOtherStories);
}

function startNewGame() {
  game = newGame();
  applyNames();
  playMusic(MAPS[0].music);
  updateStatus();
  if (CAN_RENAME) askName("hero", showOpening);
  else showOpening();
}

function showOpening() {
  // 戦国武将モードは、そちらのあらすじを流す
  if (window.GAME_MODE) {
    sayPages(window.GAME_MODE.opening);
    return;
  }
  sayPages([
    "この世界の朝は、5つのかけらでできた\n「ひかりのクリスタル」が運んでくる。",
    "ところがある日、もやもや大王があらわれて、\nかけらは黒くそまり、世界中にちらばってしまった。",
    "もやもやに取りつかれた生き物たちは、\nわれを忘れて、あばれはじめた──",
    "はじまりの村の少年ソラは、\nみんなの心を晴らすために立ち上がる。\n\nまずは長老(白いひげの人)に話しかけよう。"
  ].map(withNames));
}

// ===== 操作 =====

const DIRECTIONS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const KEYS = {
  ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right",
  w: "up", s: "down", a: "left", d: "right"
};

function keyName(event) {
  // 日本語入力がオンでも WASD で歩けるように、キーの場所で調べる
  if (event.target.tagName !== "INPUT" && /^Key[WASD]$/.test(event.code)) return event.code.slice(3).toLowerCase();
  return event.key.length === 1 ? event.key.toLowerCase() : event.key;
}

// キーボードで押している方向(2つ同時に押すと、ななめになる)
const heldKeys = new Set();

// 今、進みたい向き [横, たて]。何も押していなければ [0, 0]
function heldVector() {
  if (!heldDirection) return [0, 0];
  let dx = DIRECTIONS[heldDirection][0];
  let dy = DIRECTIONS[heldDirection][1];
  for (const direction of heldKeys) {
    if (dx === 0) dx = DIRECTIONS[direction][0];
    if (dy === 0) dy = DIRECTIONS[direction][1];
  }
  return [dx, dy];
}

function press(direction) {
  stopTapWalk();
  heldDirection = direction;
  move(direction);
}

document.addEventListener("keydown", function (event) {
  const key = keyName(event);
  const direction = KEYS[key];
  const confirmKey = key === "Enter" || key === " " || key === "z";
  startAudio();
  if (direction && event.target.tagName !== "INPUT") heldKeys.add(direction);

  // 名前の入力中は、Enter で決定するだけ(漢字の変換中の Enter は除く)
  if (event.target.tagName === "INPUT") {
    if (key === "Enter" && !event.isComposing && !event.repeat) {
      event.preventDefault();
      choicesBox.querySelector("button").click();
    }
    return;
  }
  if (direction || confirmKey) event.preventDefault();

  if (isWindowOpen()) {
    // ウィンドウが開いているときは、ボタンを選ぶ
    const buttons = Array.from(choicesBox.children);
    if (buttons.length === 0) return;
    const now = buttons.indexOf(document.activeElement);
    // キーの押しっぱなしで、勝手に進まないようにする
    if (event.repeat) return;
    if (direction) {
      const step = direction === "up" || direction === "left" ? -1 : 1;
      buttons[(now + step + buttons.length) % buttons.length].focus();
    } else if (confirmKey) {
      buttons[Math.max(0, now)].click();
    } else if ((key === "x" || key === "Escape") && canCancel) {
      canCancel();
    }
    return;
  }

  if (direction) {
    if (!event.repeat) press(direction);
  } else if (key === "x" || key === "Escape") {
    stopTapWalk();
    openMenu();
  }
});

document.addEventListener("keyup", function (event) {
  const direction = KEYS[keyName(event)];
  heldKeys.delete(direction);
  // まだ別の方向キーを押していれば、そちらへ歩きつづける
  if (direction === heldDirection) heldDirection = heldKeys.values().next().value || null;
});
// ほかの画面に移ったら、押していないことにする
window.addEventListener("blur", function () {
  heldKeys.clear();
  heldDirection = null;
});

// 画面のボタン(押しているあいだ歩く)
for (const button of document.querySelectorAll("#pad button")) {
  button.addEventListener("pointerdown", function (event) {
    event.preventDefault();
    startAudio();
    press(button.dataset.dir);
  });
  for (const type of ["pointerup", "pointerleave", "pointercancel"]) {
    button.addEventListener(type, function () { heldDirection = null; });
  }
}
document.getElementById("menu-button").onclick = function () {
  stopTapWalk();
  if (isWindowOpen() && canCancel) canCancel();
  else openMenu();
};

document.getElementById("sound-button").onclick = function () {
  soundOn = !soundOn;
  this.textContent = soundOn ? "音：あり" : "音：なし";
  startAudio();
  this.blur();
};

// このあとに読みこむファイル(タップ操作・おうち)もそろってから、ゲームを始める
document.addEventListener("DOMContentLoaded", function () {
  showTitle();
  requestAnimationFrame(frame);
});
