// ===== おまけのゲームモード =====
// タイトル画面から遊べる、短いゲームが2つ。
//   ・つり大会        … 決まった回数だけ釣って、合計金額をきそう
//   ・大将れんぞく勝負 … ぬしと続けて戦って、何体に勝てるかをきそう
// 冒険のセーブデータは使わない(さいこう記録だけを、別に残す)

const ARCADE_KEY = "hikari-arcade-best";  // さいこう記録の名前
const TOURNEY_CASTS = 8;                  // つり大会で、さおをなげる回数
const TOURNEY_MAP = 6;                    // つり大会の場所(しおさいの海辺)

// 大将れんぞく勝負の決まり
const RUSH_PARTY = ["mina", "gal", "rin"];  // ソラといっしょに戦う仲間
const RUSH_LEVEL = 10;                      // はじめのレベル
const RUSH_LEVEL_UP = 4;                    // 1体に勝つごとに上がるレベル
const RUSH_HEAL = 0.5;                      // 勝つごとに回復する割合

// さいこう記録を読む
function arcadeBest() {
  try {
    return JSON.parse(localStorage.getItem(ARCADE_KEY)) || {};
  } catch (error) {
    return {};
  }
}

// 記録をこえたら残す。新記録なら true
function saveArcadeBest(name, score) {
  const best = arcadeBest();
  if (score <= (best[name] || 0)) return false;
  best[name] = score;
  try {
    localStorage.setItem(ARCADE_KEY, JSON.stringify(best));
  } catch (error) {
    console.warn("記録できませんでした", error);
  }
  return true;
}

// おまけモード用の、その場かぎりのデータを作る
function startArcade(mode) {
  game = newGame();
  game.arcade = mode;  // このしるしがあると、冒険のセーブはしない
  game.gold = 0;
  applyNames();
}

// ----- つり大会 -----

function showTourney() {
  showWindow("【つり大会】\nさおをなげられるのは" + TOURNEY_CASTS + "回。釣ったさかなの合計金額をきそうよ。\n大物・化け物・色ちがいは、高くなる！\nさいこう記録：" + (arcadeBest().fishing || 0) + "G", [
    { label: "はじめる", action: startTourney },
    { label: "もどる", action: showTitle }
  ], showTitle);
}

function startTourney() {
  startArcade("fishing");
  game.map = TOURNEY_MAP;
  game.visited[TOURNEY_MAP] = true;
  game.castsLeft = TOURNEY_CASTS;
  playMusic(MAPS[TOURNEY_MAP].music);
  castLine();
}

// 1回ぶんが終わったとき(fishing.js から呼ばれる)
function tourneyResult(text) {
  const summary = "\nのこり " + game.castsLeft + "回　合計 " + game.gold + "G";
  if (game.castsLeft > 0) {
    showWindow(text + summary, [
      { label: "次をなげる", action: castLine },
      { label: "やめる", action: finishTourney }
    ]);
  } else {
    showWindow(text + summary, [{ label: "結果を見る", action: finishTourney }]);
  }
}

function finishTourney() {
  fishingToken++;
  const score = game.gold;
  const isNew = saveArcadeBest("fishing", score);
  playEffect(isNew ? "level" : "win");
  showWindow("大会しゅうりょう！\n合計 " + score + "G" + (isNew ? "\n★ 新記録！" : "\nさいこう記録：" + (arcadeBest().fishing || 0) + "G"), [
    { label: "もう一回", action: startTourney },
    { label: "タイトルへ", action: showTitle }
  ], showTitle);
}

// ----- 大将れんぞく勝負 -----

// 戦う相手(本編の場所の順)
function rushBosses() {
  const bosses = [];
  for (let i = 1; i <= 7; i++) {
    for (const thing of MAPS[i].things) {
      if (thing.type === "boss") bosses.push({ enemy: thing.enemy, map: i });
    }
  }
  return bosses;
}

function showRush() {
  showWindow("【大将れんぞく勝負】\n決まった4人で、ぬしと続けて戦うよ。\n勝つとレベルが上がって、少し回復する。\nさいこう記録：" + (arcadeBest().rush || 0) + "体", [
    { label: "はじめる", action: startRush },
    { label: "もどる", action: showTitle }
  ], showTitle);
}

function startRush() {
  startArcade("rush");
  for (const id of RUSH_PARTY) game.party.push(createMember(id, 1));
  for (const member of game.party) rushLevel(member, RUSH_LEVEL - 1);
  healAll();
  game.gear = 3;
  game.items.herb = 5;
  game.items.water = 3;
  game.rushWins = 0;
  rushBattle();
}

function rushLevel(member, up) {
  member.level += up;
}

function rushBattle() {
  const next = rushBosses()[game.rushWins];
  game.map = next.map;
  windowBox.classList.add("hidden");
  updateStatus();
  startBattle([next.enemy], { text: "", after: "" });
}

// 勝負が終わったとき(battle.js から呼ばれる)
function rushResult(won) {
  battle = null;
  if (!won) {
    finishRush("みんな、つかれて動けなくなってしまった……");
    return;
  }
  game.rushWins++;
  if (game.rushWins >= rushBosses().length) {
    finishRush("すべての大将に勝った！　すごい！");
    return;
  }
  for (const member of game.party) {
    rushLevel(member, RUSH_LEVEL_UP);
    member.hp = Math.min(maxHp(member), Math.max(1, member.hp) + Math.round(maxHp(member) * RUSH_HEAL));
    member.mp = Math.min(maxMp(member), member.mp + Math.round(maxMp(member) * RUSH_HEAL));
  }
  showWindow(game.rushWins + "体に勝った！\nレベルが" + RUSH_LEVEL_UP + "上がって、少し回復した。", [
    { label: "次の大将へ", action: rushBattle },
    { label: "ここでやめる", action: function () { finishRush("ここまでにした。"); } }
  ]);
}

function finishRush(text) {
  const score = game.rushWins;
  const isNew = saveArcadeBest("rush", score);
  showWindow(text + "\n記録：" + score + "体" + (isNew ? "　★ 新記録！" : "　(さいこう " + (arcadeBest().rush || 0) + "体)"), [
    { label: "もう一回", action: startRush },
    { label: "タイトルへ", action: showTitle }
  ], showTitle);
}
