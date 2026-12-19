// ===== 名刀屋 =====
// 勝つと小判がもらえて、その小判で名刀を買える。コンピュータの刀は、毎回ランダム。
// price=ねだん、windup=構えの時間の倍率(小さいほど速い)、recover=切ったあとのすきの倍率、
// reach=とどく長さの増減、power=ふせいだ相手の構えをくずす力の増減、poise=自分がふせげる回数の増減、
// parry=はじける時間の倍率、ki=奥義のたまりやすさの倍率、length=刀の見た目の長さ、color=刃の色

const SWORDS = [
  { name: "打刀",       price: 0,    note: "くせのない、ふつうの刀",
    windup: 1,    recover: 1,    reach: 0,   power: 0, poise: 0,  parry: 1,    ki: 1,   length: 56, color: "#f4f8ff" },
  { name: "正宗",       price: 200,  note: "奥義がたまりやすい。少し大ぶり",
    windup: 1.06, recover: 1,    reach: 0,   power: 0, poise: 0,  parry: 1,    ki: 1.5, length: 58, color: "#fff0b0" },
  { name: "村正",       price: 200,  note: "切るのが速い。守りはもろい",
    windup: 0.84, recover: 0.95, reach: 0,   power: 0, poise: -1, parry: 1,    ki: 1,   length: 55, color: "#ffc0d0" },
  { name: "虎徹",       price: 250,  note: "相手の構えをくずす。すきが大きい",
    windup: 1,    recover: 1.18, reach: 0,   power: 1, poise: 0,  parry: 1,    ki: 1,   length: 58, color: "#c8e0ff" },
  { name: "物干し竿",   price: 250,  note: "とても長い。出るのがおそい",
    windup: 1.18, recover: 1.1,  reach: 20,  power: 0, poise: 0,  parry: 1,    ki: 1,   length: 76, color: "#d8fff0" },
  { name: "小狐丸",     price: 300,  note: "短くて身軽。すきが小さい",
    windup: 0.92, recover: 0.82, reach: -14, power: 0, poise: 0,  parry: 1,    ki: 1,   length: 44, color: "#ffe0a0" },
  { name: "菊一文字",   price: 300,  note: "はじきやすい。守りの名刀",
    windup: 1.04, recover: 1,    reach: -2,  power: 0, poise: 1,  parry: 1.4,  ki: 1,   length: 56, color: "#e0d8ff" },
  { name: "村雨",       price: 450,  note: "水のように流れる。すきが小さい",
    windup: 0.95, recover: 0.84, reach: 0,   power: 0, poise: 0,  parry: 1.1,  ki: 1,   length: 58, color: "#90e8ff" },
  { name: "雷切",       price: 600,  note: "稲妻の速さ。少し長い",
    windup: 0.82, recover: 1,    reach: 6,   power: 0, poise: 0,  parry: 1,    ki: 1,   length: 60, color: "#fff860" },
  { name: "長曽祢",     price: 700,  note: "重い一撃。守りもかたい",
    windup: 1.08, recover: 1.05, reach: 2,   power: 1, poise: 1,  parry: 1,    ki: 1,   length: 60, color: "#d0c0b0" },
  { name: "童子切安綱", price: 900,  note: "鬼を切った名刀。長くて力強い",
    windup: 1,    recover: 1,    reach: 10,  power: 1, poise: 0,  parry: 1,    ki: 1.2, length: 66, color: "#ff9080" },
  { name: "三日月宗近", price: 1400, note: "美しい名刀。はじきと奥義にすぐれる",
    windup: 0.93, recover: 0.95, reach: 4,   power: 0, poise: 0,  parry: 1.35, ki: 1.5, length: 62, color: "#ffe870" },
  { name: "天叢雲剣",   price: 3000, note: "伝説の剣。すべてがすぐれる",
    windup: 0.86, recover: 0.86, reach: 12,  power: 1, poise: 1,  parry: 1.25, ki: 1.6, length: 68, color: "#b0ffe0" },

  // ----- 足利義輝ゆかりの名刀(言い伝えをふくむ) -----
  { name: "鬼丸国綱", price: 1200, note: "鬼を追いはらった伝説。力強い", yoshiteru: true,
    windup: 1, recover: 1, reach: 4, power: 1, poise: 0, parry: 1, ki: 1.2, length: 62, color: "#ffb0a0" },
  { name: "大典太光世", price: 1200, note: "はばの広い刀。守りがとてもかたい", yoshiteru: true,
    windup: 1.06, recover: 1.04, reach: 0, power: 0, poise: 2, parry: 1.1, ki: 1, length: 60, color: "#d8e8c0" },
  { name: "大般若長光", price: 1000, note: "はなやかな刀。奥義がたまりやすい", yoshiteru: true,
    windup: 1, recover: 1, reach: 6, power: 0, poise: 0, parry: 1, ki: 1.5, length: 62, color: "#ffd0f0" },
  { name: "大包平", price: 1100, note: "大きくて堂々。長くて重い", yoshiteru: true,
    windup: 1.1, recover: 1.06, reach: 14, power: 1, poise: 0, parry: 1, ki: 1, length: 70, color: "#e8f0ff" },
  { name: "二つ銘則宗", price: 800, note: "そりの美しい刀。はじきやすい", yoshiteru: true,
    windup: 1, recover: 1, reach: 2, power: 0, poise: 0, parry: 1.35, ki: 1, length: 60, color: "#c0f0ff" },
  { name: "不動国行", price: 800, note: "どっしり動じない。守りの刀", yoshiteru: true,
    windup: 1.02, recover: 1, reach: 0, power: 0, poise: 1, parry: 1.2, ki: 1, length: 57, color: "#c8c0ff" },
  { name: "九字兼定", price: 700, note: "九字が刻まれた刀。くずしが強い", yoshiteru: true,
    windup: 1, recover: 1.1, reach: 0, power: 1, poise: 0, parry: 1, ki: 1.2, length: 57, color: "#b0ffb0" },
  { name: "朝嵐兼光", price: 700, note: "朝の嵐のように速い", yoshiteru: true,
    windup: 0.86, recover: 1, reach: 0, power: 0, poise: 0, parry: 1, ki: 1, length: 58, color: "#a0e8ff" },
  { name: "綾小路定利", price: 600, note: "細身で軽い。すきが小さい", yoshiteru: true,
    windup: 0.94, recover: 0.84, reach: -2, power: 0, poise: 0, parry: 1, ki: 1, length: 54, color: "#ffe8d0" },
  { name: "最上光忠", price: 600, note: "つり合いのよい刀", yoshiteru: true,
    windup: 0.93, recover: 0.94, reach: 3, power: 0, poise: 0, parry: 1.1, ki: 1.1, length: 58, color: "#f0f0c0" },
  { name: "海老名宗近", price: 900, note: "気品のある刀。速くてはじきやすい", yoshiteru: true,
    windup: 0.9, recover: 0.95, reach: 0, power: 0, poise: 0, parry: 1.2, ki: 1.2, length: 58, color: "#f8d8ff" },
  { name: "骨喰藤四郎", price: 500, note: "短めの刀。とても身軽", yoshiteru: true,
    windup: 0.88, recover: 0.8, reach: -12, power: 0, poise: 0, parry: 1, ki: 1.2, length: 46, color: "#ffd8a0" },
  { name: "薬研藤四郎", price: 500, note: "短刀。いちばん速いが、とどきにくい", yoshiteru: true,
    windup: 0.74, recover: 0.74, reach: -24, power: 0, poise: 0, parry: 1.2, ki: 1.3, length: 34, color: "#d0ffff" }
];

// 三日月宗近と童子切安綱も、義輝ゆかりの刀
SWORDS.forEach(function (sword) {
  if (sword.name === "三日月宗近" || sword.name === "童子切安綱") sword.yoshiteru = true;
});

// コンピュータが使う刀(伝説の剣は使わない)
const CPU_SWORDS = SWORDS.filter(function (sword) { return sword.name !== "天叢雲剣"; });

// ----- 小判と、持っている刀を保存する -----
const SWORD_KEY = "samurai-sword";  // 使っている刀(赤, 青)
const OWNED_KEY = "samurai-owned";  // 持っている刀の番号
const KOBAN_KEY = "samurai-koban";  // 小判

let koban = Number(localStorage.getItem(KOBAN_KEY)) || 0;
let lastReward = 0;  // さっきの勝負でもらった小判

// 打刀は、はじめから持っている
const owned = String(localStorage.getItem(OWNED_KEY) || "0").split(",").map(Number)
  .filter(function (n) { return SWORDS[n]; });
if (owned.indexOf(0) < 0) owned.push(0);

function loadSwords() {
  const saved = String(localStorage.getItem(SWORD_KEY) || "").split(",").map(Number);
  return [0, 1].map(function (i) { return owned.indexOf(saved[i]) >= 0 ? saved[i] : 0; });
}
const chosenSword = loadSwords();

function saveArmory() {
  localStorage.setItem(SWORD_KEY, chosenSword.join(","));
  localStorage.setItem(OWNED_KEY, owned.join(","));
  localStorage.setItem(KOBAN_KEY, String(koban));
}

// i番目の侍が使う刀(コンピュータは、勝負ごとにランダム)
function swordFor(i) {
  if (i === 1 && mode !== "two") return CPU_SWORDS[Math.floor(Math.random() * CPU_SWORDS.length)];
  return SWORDS[chosenSword[i]];
}

// ----- 勝負がついたら、小判をもらう(ふたりで対戦では、もらえない) -----
function payKoban() {
  lastReward = 0;
  if (mode === "two") return;
  if (winner !== 0) lastReward = 10;                               // 負けても少しもらえる
  else if (mode === "rush") lastReward = Math.min(300, 40 + stage * 10);
  else if (mode === "shogun") lastReward = SHOGUN.reward;
  else lastReward = [30, 60, 120][mode];
  if (winner === 0 && mode === "rush" && FOES[stage].busho) lastReward += 300;  // 武将に勝ったごほうび
  koban += lastReward;
  saveArmory();
  showArmory();
}

// ----- 名刀屋の画面 -----
function makeButton(label, onClick) {
  const button = document.createElement("button");
  button.textContent = label;
  button.addEventListener("click", function () {
    button.blur();
    onClick();
  });
  return button;
}

function showArmory() {
  document.getElementById("shopopen").textContent =
    "名刀屋（小判 " + koban + "）　いまの刀：" + SWORDS[chosenSword[0]].name;
  document.getElementById("sword1").textContent = "青の刀（ふたりで対戦）：" + SWORDS[chosenSword[1]].name + " ▶";

  const list = document.getElementById("shop");
  list.textContent = "";
  const addHeading = function (words) {
    const heading = document.createElement("h3");
    heading.textContent = words;
    list.appendChild(heading);
  };
  const normal = SWORDS.filter(function (sword) { return !sword.yoshiteru; });
  const yoshiteru = SWORDS.filter(function (sword) { return sword.yoshiteru; });
  const collected = yoshiteru.filter(function (sword) { return owned.indexOf(SWORDS.indexOf(sword)) >= 0; }).length;

  addHeading("名刀");
  normal.concat(yoshiteru).forEach(function (sword) {
    const n = SWORDS.indexOf(sword);
    if (sword === yoshiteru[0]) addHeading("足利義輝ゆかりの名刀（言い伝えをふくむ）　" + collected + " / " + yoshiteru.length + "本");
    const have = owned.indexOf(n) >= 0;
    const item = document.createElement("div");
    item.className = "item";
    const label = document.createElement("span");
    label.textContent = sword.name + "　" + sword.note;
    label.style.color = sword.color;

    let button;
    if (chosenSword[0] === n) {
      button = makeButton("使っている", function () {});
      button.disabled = true;
    } else if (have) {
      button = makeButton("使う", function () {
        chosenSword[0] = n;
        saveArmory();
        showArmory();
      });
    } else {
      button = makeButton(sword.price + " 小判で買う", function () { buySword(n); });
      button.disabled = koban < sword.price;
    }
    item.appendChild(label);
    item.appendChild(button);
    list.appendChild(item);
  });
}

// 買ったら、そのまま持ちかえる
function buySword(n) {
  if (owned.indexOf(n) >= 0 || koban < SWORDS[n].price) return;
  koban -= SWORDS[n].price;
  owned.push(n);
  chosenSword[0] = n;
  SOUND.drum();
  saveArmory();
  showArmory();
}

document.getElementById("shopopen").addEventListener("click", function () {
  this.blur();
  document.getElementById("shop").classList.toggle("hidden");
});

// 青の刀は、持っている刀の中で順番に持ちかえる
document.getElementById("sword1").addEventListener("click", function () {
  this.blur();
  let n = chosenSword[1];
  do {
    n = (n + 1) % SWORDS.length;
  } while (owned.indexOf(n) < 0);
  chosenSword[1] = n;
  saveArmory();
  showArmory();
});

showArmory();
