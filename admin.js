// ===== 管理者用ボタン =====
// 2次方程式をといて、2つの解を入れると、管理者メニューが開く。
// ※ ブラウザで動くゲームなので、本当の鍵ではなく「クイズのパスワード」です

const ADMIN_MAX_LEVEL = 99;
let adminUnlocked = false;  // 一度正解したら、ページを閉じるまで開いたまま

document.getElementById("admin-button").onclick = function () {
  startAudio();
  // 戦い・釣り・戦の間や、ほかのウィンドウが開いているときは使えない
  if (battle || fishing || diving || (typeof war !== "undefined" && war)) return;
  if (!game) {
    showWindow("管理者メニューは、ゲームを始めてから使えます。", [{ label: "もどる", action: showTitle }], showTitle);
    return;
  }
  if (isWindowOpen()) return;
  stopTapWalk();
  if (adminUnlocked) adminMenu();
  else askPassword();
};

// -9〜9 の、0ではない整数
function randomRoot() {
  const number = Math.floor(Math.random() * 9) + 1;
  return Math.random() < 0.5 ? -number : number;
}

// 解が a と b になる2次方程式の式を作る
function quadraticText(a, b) {
  const p = -(a + b);
  const q = a * b;
  let text = "x²";
  if (p !== 0) text += (p > 0 ? " + " : " − ") + (Math.abs(p) === 1 ? "" : Math.abs(p)) + "x";
  text += (q > 0 ? " + " : " − ") + Math.abs(q);
  return text + " = 0";
}

// 入力された文字を数にする(全角の数字やマイナスでもよい)
function readNumber(text) {
  const half = text.normalize("NFKC").replace(/[−ー―‐]/g, "-").trim();
  return half === "" ? NaN : Number(half);
}

function askPassword(message) {
  const a = randomRoot();
  let b = randomRoot();
  while (b === a) b = randomRoot();

  const inputs = [1, 2].map(function (n) {
    const input = document.createElement("input");
    input.className = "answer-input";
    input.maxLength = 4;
    input.placeholder = "解" + n;
    return input;
  });

  showWindow((message || "管理者用パスワード") + "\n次の方程式の解を2つ入れてね。\n" + quadraticText(a, b), [
    {
      label: "決定",
      action: function () {
        const x = readNumber(inputs[0].value);
        const y = readNumber(inputs[1].value);
        if ((x === a && y === b) || (x === b && y === a)) {
          adminUnlocked = true;
          playEffect("level");
          adminMenu();
        } else {
          playEffect("warn");
          askPassword("ちがいます。新しい問題です。");
        }
      }
    },
    { label: "やめる", action: closeWindow }
  ], closeWindow);
  choicesBox.prepend(inputs[0], inputs[1]);
  if (!isTouchScreen()) inputs[0].focus();
}

// 管理者メニュー
function adminMenu(message) {
  const options = [
    { label: "レベルを5上げる", action: adminLevelUp },
    { label: "全回復", action: adminHeal },
    { label: "お金 +10000", action: function () { game.gold += 10000; adminDone("お金を10000G ふやした。"); } },
    { label: "どうぐを10こに", action: adminItems },
    { label: "好きな場所へ移動", action: adminWarp }
  ];
  if (window.GAME_MODE && typeof startWar === "function") {
    options.push({ label: "戦を起こす", action: function () { closeWindow(); startWar(); } });
  }
  options.push({ label: "クリア後の遊びを開く", action: function () { game.afterUnlocked = true; adminDone("クリア後の遊びを開いた。"); } });
  options.push({ label: "とじる", action: closeWindow });
  showWindow(message || "管理者メニュー", options, closeWindow);
  windowBox.classList.add("full");
}

// 何かしたあと、記録して管理者メニューにもどる
function adminDone(message) {
  updateStatus();
  saveGame();
  adminMenu("管理者メニュー\n" + message);
}

function adminHeal() {
  for (const member of game.party.concat(game.reserve)) {
    member.hp = maxHp(member);
    member.mp = maxMp(member);
  }
  adminDone("みんな元気になった。");
}

function adminLevelUp() {
  for (const member of game.party.concat(game.reserve)) {
    member.level = Math.min(ADMIN_MAX_LEVEL, member.level + 5);
    member.hp = maxHp(member);
    member.mp = maxMp(member);
  }
  adminDone("みんなのレベルが5上がった。");
}

function adminItems() {
  for (const id of Object.keys(ITEMS)) game.items[id] = Math.max(game.items[id] || 0, 10);
  adminDone("どうぐを10こずつにした。");
}

function adminWarp() {
  const options = MAPS.map(function (map, index) {
    return {
      label: map.name,
      action: function () {
        closeWindow();
        changeMap(index, 0);
      }
    };
  });
  options.push({ label: "もどる", action: function () { adminMenu(); } });
  showWindow("どこへ移動する？", options, adminMenu);
  windowBox.classList.add("full");
}
