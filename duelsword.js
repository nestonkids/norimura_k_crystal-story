// ===== 名刀えらび =====
// windup=構えの時間の倍率(小さいほど速い)、recover=切ったあとのすきの倍率、reach=とどく長さの増減、
// power=ふせいだ相手の構えをくずす力の増減、poise=自分がふせげる回数の増減、
// parry=はじける時間の倍率、ki=奥義のたまりやすさの倍率、length=刀の見た目の長さ、color=刃の色

const SWORDS = [
  { name: "打刀",     note: "くせのない、ふつうの刀",
    windup: 1,    recover: 1,    reach: 0,   power: 0, poise: 0,  parry: 1,   ki: 1,   length: 56, color: "#f4f8ff" },
  { name: "正宗",     note: "奥義がたまりやすい。少し大ぶり",
    windup: 1.06, recover: 1,    reach: 0,   power: 0, poise: 0,  parry: 1,   ki: 1.5, length: 58, color: "#fff0b0" },
  { name: "村正",     note: "切るのが速い。守りはもろい",
    windup: 0.84, recover: 0.95, reach: 0,   power: 0, poise: -1, parry: 1,   ki: 1,   length: 55, color: "#ffc0d0" },
  { name: "虎徹",     note: "相手の構えをくずす。すきが大きい",
    windup: 1,    recover: 1.18, reach: 0,   power: 1, poise: 0,  parry: 1,   ki: 1,   length: 58, color: "#c8e0ff" },
  { name: "物干し竿", note: "とても長い。出るのがおそい",
    windup: 1.18, recover: 1.1,  reach: 20,  power: 0, poise: 0,  parry: 1,   ki: 1,   length: 76, color: "#d8fff0" },
  { name: "小狐丸",   note: "短くて身軽。すきが小さい",
    windup: 0.92, recover: 0.82, reach: -14, power: 0, poise: 0,  parry: 1,   ki: 1,   length: 44, color: "#ffe0a0" },
  { name: "菊一文字", note: "はじきやすい。守りの名刀",
    windup: 1.04, recover: 1,    reach: -2,  power: 0, poise: 1,  parry: 1.4, ki: 1,   length: 56, color: "#e0d8ff" }
];

const SWORD_KEY = "samurai-sword";  // 選んだ刀(赤, 青)

function loadSwords() {
  const saved = String(localStorage.getItem(SWORD_KEY) || "").split(",").map(Number);
  return [0, 1].map(function (i) { return SWORDS[saved[i]] ? saved[i] : 0; });
}
const chosenSword = loadSwords();

// i番目の侍が使う刀(コンピュータは、いつも打刀)
function swordFor(i) {
  if (i === 1 && mode !== "two") return SWORDS[0];
  return SWORDS[chosenSword[i]];
}

// ----- 刀を選ぶボタン(押すたびに、次の刀になる。次の勝負から使う) -----
function showSwordButton(i) {
  const sword = SWORDS[chosenSword[i]];
  const button = document.getElementById("sword" + i);
  button.textContent = (i === 0 ? "赤" : "青") + "の刀：" + sword.name + " ▶";
  const note = document.createElement("small");
  note.textContent = sword.note;
  button.appendChild(document.createElement("br"));
  button.appendChild(note);
}

[0, 1].forEach(function (i) {
  showSwordButton(i);
  document.getElementById("sword" + i).addEventListener("click", function () {
    this.blur();
    chosenSword[i] = (chosenSword[i] + 1) % SWORDS.length;
    localStorage.setItem(SWORD_KEY, chosenSword.join(","));
    showSwordButton(i);
  });
});
