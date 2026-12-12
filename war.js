// ===== 戦(いくさ) =====
// 戦国武将モードで歩いていると、ときどき起きる、軍と軍の勝負。
// 作戦は3つ。じゃんけんのように、強い・弱いがある。
//   突げき → 弓に強い　　弓 → 守りに強い　　守り → 突げきに強い

const WAR_PLANS = {
  charge: { name: "突げき", beats: "shoot" },
  shoot:  { name: "弓",     beats: "guard" },
  guard:  { name: "守り",   beats: "charge" }
};
const WAR_MIN_STEPS = 45;    // 前の戦から、この歩数は起きない
const WAR_CHANCE = 0.02;     // そのあと、1歩ごとに戦が起きる確率
const SCOUT_ACCURACY = 0.75; // ものみの知らせが当たる確率
const WAR_MAX_TURN = 10;

// 敵の軍の大将の名前(場所ごと)
const WAR_ENEMIES = ["となりの国の軍", "今川の先ぽう隊", "稲葉山の守備隊", "武田の騎馬隊", "上杉の軍勢", "もやもや軍団", "毛利の水軍", "島津の軍勢"];

let war = null;  // 戦の情報(戦をしていないときは null)

// 1歩あるくたびに、戦が起きるかを調べる
function checkWar() {
  game.warSteps = (game.warSteps || 0) + 1;
  if (game.warSteps < WAR_MIN_STEPS || Math.random() >= WAR_CHANCE) return false;
  startWar();
  return true;
}

async function startWar() {
  game.warSteps = 0;
  heldDirection = null;
  stopTapWalk();
  war = {
    enemyName: WAR_ENEMIES[game.map],
    ally: 100,
    enemy: 90 + game.map * 8,   // あとの場所ほど、敵の兵が多い
    enemyMax: 90 + game.map * 8,
    turn: 1,
    action: null,      // いま見せている作戦
    enemyAction: null,
    actionAt: 0,
    result: null
  };
  playMusic("boss");
  playEffect("horagai");
  startTransition("boss", war.enemyName);
  await tell("ほら貝の音がひびく！　戦じゃ！\n" + war.enemyName + "が、せめてきた！", 1500);
  askWarPlan();
}

// 敵の作戦を決めて、ものみの知らせを出し、こちらの作戦を選ぶ
function askWarPlan() {
  const keys = Object.keys(WAR_PLANS);
  war.next = keys[Math.floor(Math.random() * keys.length)];
  // ものみの知らせは、ときどき外れる
  let report = war.next;
  if (Math.random() >= SCOUT_ACCURACY) {
    const others = keys.filter(function (k) { return k !== war.next; });
    report = others[Math.floor(Math.random() * others.length)];
  }
  war.report = report;
  war.action = null;

  const options = keys.map(function (key) {
    const plan = WAR_PLANS[key];
    return {
      label: plan.name + "（" + WAR_PLANS[plan.beats].name + "に強い）",
      action: function () { warTurn(key); }
    };
  });
  options.push({ label: "退く", action: function () { finishWar("run"); } });
  showWindow(war.turn + "回目　ものみ「敵は、" + WAR_PLANS[report].name + "のかまえのようです！」\nこちらの作戦は？", options);
}

// 仲間の武将が多いほど、軍が強くなる
function warBonus() {
  return (game.party.length - 1) * 2;
}

async function warTurn(mine) {
  const theirs = war.next;
  war.action = mine;
  war.enemyAction = theirs;
  war.actionAt = performance.now();
  showWindow("", []);

  let toEnemy = 14;
  let toAlly = 14;
  let text;
  if (WAR_PLANS[mine].beats === theirs) {
    toEnemy = 30;
    toAlly = 7;
    text = "作戦が当たった！";
    playEffect("level");
  } else if (WAR_PLANS[theirs].beats === mine) {
    toEnemy = 8;
    toAlly = 28;
    text = "読まれていた……！";
    playEffect("hurt");
  } else {
    text = "互角のぶつかり合い！";
    playEffect("hit");
  }
  toEnemy += warBonus();
  war.enemy = Math.max(0, war.enemy - toEnemy);
  war.ally = Math.max(0, war.ally - toAlly);

  await tell("こちら「" + WAR_PLANS[mine].name + "」　敵「" + WAR_PLANS[theirs].name + "」\n" + text +
    "\n敵の兵 -" + toEnemy + "　味方の兵 -" + toAlly, 1700);

  if (war.enemy <= 0) finishWar("win");
  else if (war.ally <= 0) finishWar("lose");
  else if (war.turn >= WAR_MAX_TURN) finishWar("draw");
  else {
    war.turn++;
    askWarPlan();
  }
}

// 戦の終わり。win=勝ち / lose=負け / draw=引き分け / run=退く
function finishWar(result) {
  war.result = result;
  war.action = null;
  let text;

  if (result === "win") {
    game.warWins = (game.warWins || 0) + 1;
    const gold = 60 * (game.map + 1);
    const exp = Math.round(30 * (game.map + 1) * (game.map + 1) + 20);
    game.gold += gold;
    const ups = shareExp(exp);
    const item = ["herb", "water", "honey", "power", "guard", "life"][Math.floor(Math.random() * 6)];
    game.items[item]++;
    playEffect("win");
    text = "勝ちどきを上げよ！　戦に勝った！\n経験値 " + exp + "　" + gold + "G　" + ITEMS[item].name + "を手に入れた。";
    if (ups.length) text += "\nレベルアップ！　" + ups.join("、");
    // ときどき、墨絵も手に入る
    const painting = Math.random() < 0.3 ? gainPainting() : "";
    if (painting) text += "\n" + painting;
  } else if (result === "lose") {
    const lost = Math.floor(game.gold * 0.1);
    game.gold -= lost;
    playEffect("lose");
    text = "味方が、ちりぢりになってしまった……\n(みんな無事。お金を " + lost + "G 落とした)";
  } else if (result === "draw") {
    text = "日がくれた。今日の戦は、引き分けじゃ。";
  } else {
    text = "いったん、退いた。(退くのも、りっぱな作戦じゃ)";
  }

  say(text, function () {
    war = null;
    playMusic(MAPS[game.map].music);
    closeWindow();
  });
}

// 経験値をみんなに配る。レベルが上がった武将の一覧を返す
function shareExp(exp) {
  const ups = [];
  for (const member of game.party.concat(game.reserve)) {
    const before = member.level;
    member.exp += exp;
    while (member.exp >= needExp(member.level)) {
      member.exp -= needExp(member.level);
      member.level++;
    }
    if (member.level > before) {
      member.hp = maxHp(member);
      member.mp = maxMp(member);
      ups.push(MEMBERS[member.id].name + " Lv" + member.level);
    }
  }
  return ups;
}

// ----- 戦の画面 -----

// 小さな兵(flip は向き)
function drawSoldier(x, y, color, flip, raise) {
  box(ctx, "#4a3226", x - 3, y + 7, 2.5, 5);
  box(ctx, "#4a3226", x + 1, y + 7, 2.5, 5);
  shape(ctx, color, [x - 4, y, x + 4, y, x + 6, y + 8, x - 6, y + 8]);
  oval(ctx, "#f5cba0", x, y - 3, 4);
  shape(ctx, "#38302c", [x - 7, y - 4, x, y - 10, x + 7, y - 4]);
  stroke(ctx, "#8a6a40", 1.5, [x + flip * 6, y + 8, x + flip * (raise ? 12 : 7), y - (raise ? 8 : 14)]);
}

// のぼり旗
function drawBanner(x, y, color, mark, time) {
  stroke(ctx, "#5a3818", 3, [x, y + 40, x, y - 34]);
  const wave = Math.sin(time / 250 + x) * 3;
  shape(ctx, color, [x + 2, y - 34, x + 24 + wave, y - 30, x + 22 - wave, y + 6, x + 2, y + 4]);
  oval(ctx, mark, x + 13, y - 15, 6);
}

function drawWarScreen(time) {
  const now = performance.now();
  const map = MAPS[game.map];
  const passed = now - war.actionAt;
  const clash = war.action && passed < 1500 ? Math.sin(Math.PI * passed / 1500) : 0;

  ctx.save();
  if (clash > 0.7 && (war.action === "charge" || war.enemyAction === "charge")) {
    ctx.translate(Math.random() * 6 - 3, Math.random() * 6 - 3);
  }
  drawBackdrop(ctx, map, VIEW_W, VIEW_H);

  drawArmy(true, war.ally / 100, war.action, clash, time, now);
  drawArmy(false, war.enemy / war.enemyMax, war.enemyAction && war.action ? war.enemyAction : null, clash, time, now);

  // 兵の数のバー
  box(ctx, "rgba(15,15,45,0.85)", 8, 8, 214, 44);
  box(ctx, "rgba(15,15,45,0.85)", 258, 8, 214, 44);
  label(ctx, "味方の兵 " + war.ally, 18, 23, 13);
  drawBar(18, 38, 194, war.ally / 100, "#6ae07a");
  label(ctx, "敵の兵 " + war.enemy, 268, 23, 13);
  drawBar(268, 38, 194, war.enemy / war.enemyMax, "#ff6a6a");
  label(ctx, war.enemyName, 365, 66, 12, "#ffb0b0", "center");

  // 選んだ作戦を大きく出す
  if (war.action) {
    label(ctx, WAR_PLANS[war.action].name + "！", 120, 108, 28, "#8dff9a", "center");
    label(ctx, WAR_PLANS[war.enemyAction].name + "！", 360, 108, 28, "#ff9090", "center");
  }
  if (war.result === "win") label(ctx, "勝ちどき！", 240, 130, 40, "#ffe27a", "center");
  ctx.restore();
}

// 片方の軍をえがく(left=味方)
function drawArmy(left, rate, action, clash, time, now) {
  const flip = left ? 1 : -1;
  const center = left ? 100 : 380;
  const color = left ? "#b83838" : "#40407a";
  // 突げきは前に出る。守りは下がって盾をかまえる
  const move = action === "charge" ? clash * 90 : action === "guard" ? -clash * 14 : 0;
  const count = Math.ceil(Math.max(0, rate) * 24);
  const cheer = war.result === "win" && left;

  drawBanner(center - flip * 74, 200, color, left ? "#ffe27a" : "#fff", time);

  for (let i = 0; i < count; i++) {
    const column = i % 6;
    const row = Math.floor(i / 6);
    const x = center + flip * (30 - column * 18 + row * 5) + flip * move;
    const jump = cheer ? -Math.abs(Math.sin(time / 120 + i)) * 10 : 0;
    const march = action === "charge" && clash > 0 ? Math.sin(time / 50 + i) * 2 : Math.sin(time / 500 + i) * 0.8;
    const y = 208 + row * 27 + march + jump;
    drawSoldier(x, y, color, flip, cheer || action === "charge");
    if (action === "guard" && column === 0) box(ctx, "#a87840", x + flip * 7 - 3, y - 6, 6, 20);
  }

  // 弓矢が飛ぶ
  if (action === "shoot" && clash > 0) {
    const t = (now - war.actionAt) / 1500;
    for (let i = 0; i < 12; i++) {
      const rate2 = Math.min(1, Math.max(0, t * 1.8 - i * 0.04));
      if (rate2 <= 0 || rate2 >= 1) continue;
      const x = center + flip * (20 + rate2 * 250);
      const y = 215 + (i % 4) * 22 - Math.sin(rate2 * Math.PI) * 90;
      const tilt = (rate2 - 0.5) * 10;
      stroke(ctx, "#fff0c0", 2, [x - flip * 9, y - tilt, x + flip * 9, y + tilt]);
    }
  }

  // 大将
  const general = left ? MEMBERS.hero.look : { body: "#40407a", hair: "#202040", style: "kabuto", crest: "moon" };
  ctx.save();
  ctx.translate(center - flip * 50 - 28, 140);
  ctx.scale(1.75, 1.75);
  drawPerson(ctx, general, 0, 0, left ? "right" : "left", 0, war.result === "win" ? (left ? "happy" : "hurt") : undefined);
  ctx.restore();
}
