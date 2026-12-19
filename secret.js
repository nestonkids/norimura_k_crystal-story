// ===== 隠しステージ「まぼろしの森」 =====
// 本編をクリアすると、はじまりの村の左上のすみに、光る入口があらわれる。
// 地図の一覧のいちばん後ろに置き、ふつうの出口からは行けないようにする(secret のしるし)。

Object.assign(ENEMIES, {
  phantomfox:  { name: "まぼろしギツネ", color: "#d8a8ff", shape: "rabbit", hp: 2600, atk: 258, def: 110, exp: 4200, gold: 480 },
  phantomtree: { name: "ねむりの大キノコ", color: "#60d0b0", shape: "mush",  hp: 3000, atk: 264, def: 118, exp: 4600, gold: 520 },
  bossPhantom: { name: "まぼろしの番人", color: "#b070ff", shape: "dragon", hp: 40000, atk: 215, def: 90,
                 exp: 80000, gold: 30000, boss: true, special: "まぼろしの大うず" }
});

const SECRET_MAP_INDEX = MAPS.length;

MAPS.push({
  name: "まぼろしの森",
  secret: true,
  colors: { ground: "#4a5890", wall: "#2a2458", grass: "#38406c" },
  sky: ["#0c0830", "#7058b0"],
  music: "forest",
  enemies: ["phantomfox", "phantomtree"],
  talk: ["隠しステージ　まぼろしの森", "地図にない森だ。\n木々が、ほのかに光っている……。\n(左の出口から、村へもどれるよ)"],
  tiles: flipTilesY(MAPS[1].tiles),  // ささやきの森を、上下さかさまにした地形
  things: MAPS[1].things
    .filter(function (thing) { return thing.type === "chest"; })
    .map(function (thing, i) {
      // 宝箱は、森と同じ場所(上下さかさま)に、よいものを入れる
      const prize = ["book", "elixir", "moonwater", "life"][i % 4];
      return { x: thing.x, y: MAPS[1].tiles.length - 1 - thing.y, type: "chest", item: prize, count: 5 };
    })
    .concat([{
      x: 18, y: 6, type: "boss", enemy: "bossPhantom",
      text: "まぼろしの番人「よくぞ見つけた。\nこの森のことは、だれも知らないはずだったのに。」",
      after: "まぼろしの番人「見事だ。\nおまえたちこそ、本当の光の勇者だ。」\n★ 隠しステージをクリアした！"
    }])
});

SCENERY.push({ deco: "crystal", air: "mote" });

// ----- 入口(はじまりの村の左上) -----
MAPS[0].things.push({ x: 1, y: 1, type: "secretdoor" });

// 村人が、入口のヒントを教えてくれる
MAPS[0].things.find(function (thing) { return thing.text && thing.text.includes("敵には弱点がある"); }).text +=
  "\n村人「そうそう、空に月をむかえた者には、\n村の左上のすみが、光って見えるそうじゃ。」";

function openSecretDoor() {
  heldDirection = null;
  showWindow("木のかげに、光るうずまきがある……。\n中から、とても強い気配がする。", [
    { label: "入ってみる", action: function () { closeWindow(); changeMap(SECRET_MAP_INDEX, 0); } },
    { label: "やめる", action: closeWindow }
  ], closeWindow);
}

// 入口の絵(光るうずまき)
function drawSecretDoor(px, py, time) {
  oval(ctx, "rgba(120,220,255," + (0.3 + 0.2 * Math.sin(time / 250)) + ")", px + 16, py + 18, 14, 14);
  for (let i = 0; i < 4; i++) {
    const angle = time / 300 + i * Math.PI / 2;
    oval(ctx, "#fff", px + 16 + Math.cos(angle) * 8, py + 18 + Math.sin(angle) * 8, 2);
  }
}
