// ===== 剣豪将軍・足利義輝に挑む(非常に強い相手との勝負) =====
// parry=当たる直前にふせいで「はじく」確率。名刀は、一本ごとに持ちかえる(伝説がもと)

const SHOGUN = {
  name: "足利義輝", short: "義輝",
  color: "#5c2c7c", shade: "#381850", helmet: { color: "#181418", crest: "eboshi" },
  react: 0, guard: 1, parry: 1, wait: 0.05, punish: 1,
  chain: 0.95, tsuki: 0.15, kasumi: 1, push: 25, ougi: true,
  reward: 3000    // 勝ったときの小判
};

// ----- 義輝だけの反則級の力 -----
// speed=歩く速さ、windup=構えの時間、recover=切ったあとのすき(小さいほど速い)、ki=1秒にたまる気合
// このほかに、構えはくずれず、とどく太刀はすべてはじく(duel.js の strike)。
// つまり絶対に勝てない。このことは、ゲームの画面には出さない
const SHOGUN_CHEAT = { speed: 1.8, windup: 0.72, recover: 0.55, ki: 30 };

const SHOGUN_WINS_KEY = "samurai-shogun";  // 義輝に勝った回数
let shogunSword = 0;                       // 何本目の名刀か

// 義輝ゆかりの名刀(duelsword.js)
function shogunSwords() {
  return SWORDS.filter(function (sword) { return sword.yoshiteru; });
}

// 次の名刀に持ちかえる
function changeShogunSword() {
  const list = shogunSwords();
  const foe = fighters[1];
  foe.sword = list[shogunSword % list.length];
  foe.poise = poiseMax(foe);
  shogunSword++;
  SOUND.clang();
}

function startShogun() {
  start("shogun");
  const foe = fighters[1];
  foe.color = SHOGUN.color;
  foe.shade = SHOGUN.shade;
  foe.helmet = SHOGUN.helmet;
  foe.cheat = SHOGUN_CHEAT;
  foe.ki = 100;  // はじめから奥義が出せる
  shogunSword = Math.floor(Math.random() * shogunSwords().length);
  changeShogunSword();
  banner = { title: "剣豪将軍　足利義輝", sub: "天下無双の剣。心してかかれ。", time: 3 };
  if (!serious) pause = 3;
  message = "";
}

// 勝負がついたあと
function endShogun() {
  if (mode !== "shogun" || winner !== 0) return;
  localStorage.setItem(SHOGUN_WINS_KEY, String(shogunWins() + 1));
  message = "剣豪将軍を打ち破った！";
  showShogunRecord();
}

function shogunWins() {
  return Number(localStorage.getItem(SHOGUN_WINS_KEY)) || 0;
}

function showShogunRecord() {
  const wins = shogunWins();
  document.getElementById("shogun").textContent = "足利義輝に挑む" + (wins ? "（" + wins + "勝）" : "");
}

// 地面に刺さった名刀(義輝のうしろ)
function drawStuckSwords() {
  if (mode !== "shogun") return;
  // 義輝のまわりの、金色の気
  const foe = fighters[1];
  for (let i = 0; i < 3; i++) {
    const wave = Math.sin(performance.now() / 160 + i * 2);
    ctx.fillStyle = "rgba(255,214,80,0.13)";
    ctx.beginPath();
    ctx.ellipse(foe.x, GROUND - 52, 30 + i * 11 + wave * 3, 58 + i * 12 + wave * 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  [318, 346, 372, 404, 432].forEach(function (x, i) {
    const lean = (i % 2 === 0 ? 1 : -1) * (4 + i);
    const top = GROUND - 52 - (i % 3) * 7;
    line("#8890a8", 3, [x, GROUND - 6, x + lean * 0.7, top + 14]);       // 刃
    line("#d0a030", 6, [x + lean * 0.7 - 5, top + 14, x + lean * 0.7 + 5, top + 14]);  // つば
    line("#301c30", 4, [x + lean * 0.7, top + 13, x + lean, top]);       // 柄
  });
}

showShogunRecord();
document.getElementById("shogun").addEventListener("click", function () {
  this.blur();
  startShogun();
  showMenu(false);
});
