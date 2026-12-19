// ===== みんなでひっさつ！ =====
// 戦うたびにゲージがたまる。満タンになると、仲間全員で敵全体をこうげきできる。
// ゲージは、次の戦いにも持ちこされる。

const GAUGE_MAX = 100;
const GAUGE_ATTACK = 8;    // こうげきを当てると、たまる量
const GAUGE_DAMAGE = 12;   // こうげきを受けると、たまる量
const FINISHER_POWER = 1.8; // ひっさつの強さ
const CUTIN_TIME = 1100;   // 仲間がならぶ演出の長さ(ミリ秒)

let cutinStart = 0;  // 演出が始まった時刻

function gaugeFull() {
  return (game.gauge || 0) >= GAUGE_MAX;
}

function addGauge(amount) {
  const before = game.gauge || 0;
  game.gauge = Math.min(GAUGE_MAX, before + amount);
  if (before < GAUGE_MAX && game.gauge >= GAUGE_MAX) playEffect("level");  // たまったら音でお知らせ
}

// 動ける仲間
function fighters() {
  return game.party.filter(function (m) { return m.hp > 0; });
}

async function useFinisher() {
  game.gauge = 0;
  showWindow("みんなの力を、ひとつに……！", []);
  cutinStart = performance.now();
  playEffect("magic");
  await wait(CUTIN_TIME);

  playEffect("boom");
  flashScreen();
  battle.shake = performance.now() + 700;

  // 全員の「こうげき」を足して、敵みんなにぶつける
  const boost = battle.atkUp > 0 ? 1.35 : 1;
  const team = fighters();
  const total = team.reduce(function (sum, m) { return sum + attackPower(m); }, 0) * boost * FINISHER_POWER;
  const lines = ["みんなでひっさつ！！"];
  for (const target of livingEnemies()) {
    const spot = enemySpot(battle.enemies.indexOf(target));
    const damage = Math.max(1, Math.round(total - target.data.def * team.length));
    target.hp = Math.max(0, target.hp - damage);
    target.flash = performance.now() + 600;
    addEffect("burst", spot, 700, { color: "#ffe27a" });
    addPopup(spot.x, spot.y - 20, String(damage), "#ffe27a");
    lines.push(target.data.name + "に " + damage + " ダメージ！");
  }
  await tell(lines.join("\n"), 1400);
  nextTurn();
}

// ゲージと演出を、戦いの画面に重ねてえがく
function drawFinisher(time) {
  if (!battle) return;
  const full = gaugeFull();
  box(ctx, "rgba(0,0,0,0.6)", 6, 6, 112, 26);
  label(ctx, full ? "ひっさつ OK！" : "ひっさつ", 12, 17, 11, full ? "#ffe27a" : "#fff", "left");
  box(ctx, "#2a2a50", 12, 22, 100, 6);
  const color = full ? "hsl(" + (time / 4 % 360) + ",95%,65%)" : "#ffb030";  // 満タンは、にじ色
  box(ctx, color, 12, 22, (game.gauge || 0), 6);

  // 仲間が順番にとび出して、ならぶ
  const age = performance.now() - cutinStart;
  if (age >= CUTIN_TIME) return;
  box(ctx, "rgba(20,10,60,0.85)", 0, 96, VIEW_W, 140);
  const team = fighters();
  team.forEach(function (member, i) {
    const slide = Math.max(0, 1 - (age - i * 80) / 250);
    const x = VIEW_W / 2 - team.length * 36 + i * 72 - slide * 500;
    ctx.save();
    ctx.translate(x, 140);
    ctx.scale(2.2, 2.2);
    drawMember(ctx, member.id, 0, 0, "down", 0, "happy");  // モンスターの仲間も、ここでえがける
    ctx.restore();
  });
  label(ctx, "みんなでひっさつ！", VIEW_W / 2, 122, 26, "#ffe27a", "center");
}

const drawBattleWithoutFinisher = drawBattleScreen;
drawBattleScreen = function (time) {
  drawBattleWithoutFinisher(time);
  drawFinisher(time);
};
