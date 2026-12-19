// ===== 勝ち抜き戦(戦い方の違う5人に、順番に挑む) =====
// react=気づくまでの秒、guard=ふせぐ確率、wait=切るまでの間、punish=すきをねらう確率、
// chain=続けて切る確率、tsuki=突きを出しやすさ、kasumi=霞の構えをとりやすさ、
// push=つばぜり合いで1秒に押す回数、ougi=奥義を使うか

const FOES = [
  { name: "若侍・一之進", short: "一之進", tag: "まだ若い。まずは、間合いを覚えよう。",
    color: "#3a8a50", shade: "#245c34",
    react: 0.24, guard: 0.2, wait: 1.6, punish: 0.1, chain: 0.05, tsuki: 0.01, kasumi: 0, push: 4, ougi: false },
  { name: "突きの名手・お蘭", short: "お蘭", tag: "遠くから突いてくる。はじくか、ふところへ。",
    color: "#c0489a", shade: "#84286a",
    react: 0.18, guard: 0.4, wait: 1.0, punish: 0.35, chain: 0.3, tsuki: 0.12, kasumi: 0, push: 5, ougi: false },
  { name: "剛剣・弥五郎", short: "弥五郎", tag: "連続で打ちこんでくる。ふせぎ続けるな。",
    color: "#c07828", shade: "#865018",
    react: 0.17, guard: 0.45, wait: 0.8, punish: 0.45, chain: 0.85, tsuki: 0.02, kasumi: 0, push: 8, ougi: false },
  { name: "霞の翁", short: "翁", tag: "霞の中から切ってくる。構えを見たら、動け。",
    color: "#8890a8", shade: "#586078",
    react: 0.13, guard: 0.65, wait: 0.9, punish: 0.6, chain: 0.4, tsuki: 0.02, kasumi: 4, push: 6, ougi: false },
  { name: "剣聖・無二", short: "無二", tag: "すべての型を使う。奥義に気をつけよ。",
    color: "#30283c", shade: "#181020",
    react: 0.1, guard: 0.8, wait: 0.5, punish: 0.85, chain: 0.6, tsuki: 0.05, kasumi: 1.5, push: 8, ougi: true }
];

let stage = 0;        // 何人目か(0から)
let banner = null;    // 相手の紹介 { title, sub, time }
let stats = { parry: 0, mikiri: 0, ougi: 0 };  // 赤の侍の記録

const BEST_KEY = "samurai-best";  // 勝ち抜いた人数の最高記録

function bestRecord() {
  return Number(localStorage.getItem(BEST_KEY)) || 0;
}

// いまの相手の名前(長いほう / 短いほう)
function fighterName(i) {
  if (i === 0) return "赤の侍";
  return mode === "rush" ? FOES[stage].name : "青の侍";
}
function shortName(i) {
  if (i === 0) return "赤";
  return mode === "rush" ? FOES[stage].short : "青";
}

// 勝ち抜き戦の、何人目かを始める
function startRush(number) {
  stage = number;
  start("rush");
  const foe = FOES[stage];
  fighters[1].color = foe.color;
  fighters[1].shade = foe.shade;
  banner = { title: "第" + (stage + 1) + "番　" + foe.name, sub: foe.tag, time: 2.6 };
  if (!serious) pause = 2.6;
  message = "";
}

// 勝負がついたあと:記録して、次に進むボタンを出す
function endMatch() {
  if (mode !== "rush") return;
  const next = document.getElementById("next");
  if (winner === 0) {
    if (stage + 1 > bestRecord()) localStorage.setItem(BEST_KEY, String(stage + 1));
    if (stage + 1 < FOES.length) {
      next.textContent = "次の相手へ";
      next.dataset.stage = stage + 1;
    } else {
      message = "天下一の剣士！";
      next.textContent = "はじめから挑む";
      next.dataset.stage = 0;
    }
  } else {
    next.textContent = "もう一度挑む";
    next.dataset.stage = stage;
  }
  showRecord();
}

// 勝ち抜き戦のボタンに、最高記録を出す
function showRecord() {
  const best = bestRecord();
  document.getElementById("rush").textContent = "勝ち抜き戦" + (best ? "（最高 " + best + " / " + FOES.length + "人）" : "");
}

// やめて、遊び方を選ぶ画面にもどる
function quitMatch() {
  mode = null;
  banner = null;
  message = "遊び方を選んでね";
  setWind(false);
}

// ----- 画面の下のボタン -----
showRecord();
document.getElementById("rush").addEventListener("click", function () {
  this.blur();
  startRush(0);
  showMenu(false);
});
document.getElementById("next").addEventListener("click", function () {
  this.blur();
  startRush(Number(this.dataset.stage));
  showMenu(false);
});
document.getElementById("quit").addEventListener("click", function () {
  this.blur();
  quitMatch();
  showMenu(true);
});
