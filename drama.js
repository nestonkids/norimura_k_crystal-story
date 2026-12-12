// ===== 緊張感を出す演出 =====
// 戦いの画面に、危ないときの赤いふち・大将の大わざの予告・会心の光を重ねる。
// 音の緊張(sound.js の tensionLevel)も、ここで切りかえる

const DANGER_HP = 0.35;  // 仲間のHPがこの割合より少ないと、ピンチ

let dramaFlash = 0;      // 画面が白く光り終わる時刻

// 画面を一瞬、光らせる
function flashScreen() {
  dramaFlash = performance.now() + 180;
}

function inDanger() {
  return game.party.some(function (m) { return m.hp > 0 && m.hp < maxHp(m) * DANGER_HP; });
}

// 画面のまわりを、色でふちどる
function drawEdge(color, strength) {
  const edge = ctx.createRadialGradient(240, 176, 130, 240, 176, 300);
  edge.addColorStop(0, "rgba(" + color + ",0)");
  edge.addColorStop(1, "rgba(" + color + "," + strength + ")");
  box(ctx, edge, 0, 0, VIEW_W, VIEW_H);
}

function drawDrama(time) {
  if (!battle) return;
  const boss = battle.enemies.some(function (e) { return e.data.boss && e.hp > 0; });
  const charging = boss && battle.charging;

  // 大将との戦いは、まわりを暗くする
  if (boss) drawEdge("10,0,30", 0.45);
  if (inDanger()) drawEdge("220,20,20", 0.3 + 0.2 * Math.sin(time / 130));
  if (charging) {
    drawEdge("170,40,220", 0.3 + 0.2 * Math.sin(time / 90));
    label(ctx, "大わざが来る！　ぼうぎょ！", 240, 232, 20, "#ffd0ff", "center");
  }
  if (performance.now() < dramaFlash) box(ctx, "rgba(255,255,255,0.35)", 0, 0, VIEW_W, VIEW_H);
}

// 戦いの画面をえがいたあとに、演出を重ねる
const drawBattleWithoutDrama = drawBattleScreen;
drawBattleScreen = function (time) {
  drawBattleWithoutDrama(time);
  drawDrama(time);
};

// 大将があらわれるときは、専用の音
const startTransitionWithoutSound = startTransition;
startTransition = function (kind, title) {
  if (kind === "boss") playEffect("boss");
  startTransitionWithoutSound(kind, title);
};

// ピンチや、大わざの前は、音楽を緊張させる
setInterval(function () {
  tensionLevel = game && battle && (inDanger() || battle.charging) ? 1 : 0;
}, 200);
