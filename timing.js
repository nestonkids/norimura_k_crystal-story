// ===== 腕前が出る仕組み(タイミングと、むずかしさ) =====
// ・タイミングこうげき … 縮む輪が、金の輪に重なる瞬間に押すと、ダメージがふえる
// ・ジャストガード     … 敵のこうげきに合わせて押すと、受けるダメージがへる
// ・むずかしさ         … やさしい / ふつう / むずかしい(メニューの「せってい」)
// 押さなくても、損はしない。

const RING_TIME = 650;     // 輪が重なるまでの時間(ミリ秒)
const PERFECT_GAP = 90;    // 「ぴったり」になる、ずれの幅
const GOOD_GAP = 200;      // 「いいね」になる、ずれの幅

// むずかしさごとの、敵の強さと、ごほうび
const LEVELS = [
  { name: "やさしい",   hp: 0.8, atk: 0.75, reward: 1 },
  { name: "ふつう",     hp: 1,   atk: 1,    reward: 1 },
  { name: "むずかしい", hp: 1.4, atk: 1.25, reward: 1.4 }
];

let ring = null;  // いま出ている輪(出ていないときは null)

function gameLevel() {
  return game.level === undefined ? 1 : game.level;
}

// 輪を出して、押すのを待つ。結果は 2=ぴったり / 1=いいね / 0=なし
// spot は輪を出す場所、title は下の欄に出す文
function timingChance(spot, title, color) {
  if (game.noTiming) return Promise.resolve(0);
  return new Promise(function (resolve) {
    const current = { spot: spot, color: color, start: performance.now(), pressed: null };
    ring = current;

    function press() {
      if (current.pressed !== null) return;  // 押せるのは1回だけ
      current.pressed = performance.now() - current.start;
    }
    current.press = press;
    showWindow(title + "\n輪が重なる瞬間に「いま！」(画面タップ・スペースでもOK)", [{ label: "いま！", action: press }]);

    setTimeout(function () {
      const gap = current.pressed === null ? Infinity : Math.abs(current.pressed - RING_TIME);
      const rating = gap <= PERFECT_GAP ? 2 : gap <= GOOD_GAP ? 1 : 0;
      ring = null;
      if (battle && rating > 0) {
        addPopup(spot.x, spot.y - 40, rating === 2 ? "ぴったり！" : "いいね！", rating === 2 ? "#ffe27a" : "#8dff9a");
        playEffect(rating === 2 ? "critical" : "select");
        addGauge(rating * 3);  // うまく押すと、ひっさつゲージもたまる
      }
      resolve(rating);
    }, RING_TIME + GOOD_GAP);
  });
}

// 画面か「いま！」ボタン(下・横)に、指が触れた瞬間に反応する
document.addEventListener("pointerdown", function (event) {
  if (!ring) return;
  const button = event.target.closest("button");
  if (event.target === canvas || (button && button.textContent === "いま！")) ring.press();
});

// 輪を、戦いの画面に重ねてえがく
function drawRing() {
  if (!battle || !ring) return;
  const rate = (performance.now() - ring.start) / RING_TIME;  // 1で、ぴったり重なる
  const x = ring.spot.x;
  const y = ring.spot.y;
  const circle = function (radius, color, width) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.stroke();
  };
  circle(26, "#ffd850", 5);                                    // 目標の輪
  if (rate < 1.3) circle(Math.max(4, 26 + (1 - rate) * 70), ring.color, 4);  // 縮む輪
  if (ring.pressed !== null) circle(34, "#fff", 2);
}

const drawBattleWithoutRing = drawBattleScreen;
drawBattleScreen = function (time) {
  drawBattleWithoutRing(time);
  drawRing();
};

// ----- むずかしさを、敵の強さに反映する(ちょうせんのとうは、そのまま) -----
const roundEnemyWithoutLevel = roundEnemy;
roundEnemy = function (enemy) {
  const data = roundEnemyWithoutLevel(enemy);
  const level = LEVELS[gameLevel()];
  return Object.assign({}, data, {
    hp: Math.round(data.hp * level.hp),
    atk: Math.round(data.atk * level.atk),
    exp: Math.round(data.exp * level.reward),
    gold: Math.round(data.gold * level.reward)
  });
};

// ----- メニューの「せってい」に出す項目 -----
function timingSettings() {
  return [
    {
      value: function () { return "むずかしさ：" + LEVELS[gameLevel()].name; },
      action: function () { game.level = (gameLevel() + 1) % LEVELS.length; saveGame(); }
    },
    {
      value: function () { return "タイミング：" + (game.noTiming ? "なし" : "あり"); },
      action: function () { game.noTiming = !game.noTiming; saveGame(); }
    }
  ].map(function (option) {
    option.label = option.value();
    return option;
  });
}
