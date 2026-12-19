// ===== 画面をにぎやかにする演出 =====
// 地面のかざり・家・空中をただようもの・場面の切りかえ・曲の追加

// 場所の番号ごとの雰囲気(deco=地面のかざり、air=ただようもの)
const SCENERY = [
  { deco: "flower",  air: "petal" },   // 村
  { deco: "flower",  air: "leaf" },    // 森
  { deco: "crystal", air: "dust" },    // どうくつ
  { deco: "stone",   air: "sand" },    // 砂漠
  { deco: "sparkle", air: "snow" },    // 雪山
  { deco: "crystal", air: "mote" },    // 城
  { deco: "shell",   air: "bubble" },  // 海辺
  { deco: "sparkle", air: "star" }     // 天空
];

// ----- 地面のかざり -----
function drawDecoration(c, mapIndex, mx, my, px, py, time) {
  const tile = MAPS[mapIndex].tiles[my][mx];
  if (tile !== "." || noise(mx, my, 20) > 0.12) return;
  const x = px + 8 + noise(mx, my, 21) * 16;
  const y = py + 8 + noise(mx, my, 22) * 16;
  const deco = SCENERY[mapIndex].deco;

  if (deco === "flower") {
    const color = ["#ff8fb0", "#fff", "#ffd84a"][Math.floor(noise(mx, my, 23) * 3)];
    for (let i = 0; i < 5; i++) {
      oval(c, color, x + Math.cos(i * 1.26) * 3.5, y + Math.sin(i * 1.26) * 3.5, 2.6);
    }
    oval(c, "#f0a020", x, y, 2);
  } else if (deco === "crystal") {
    drawCrystal(c, x, y, 6, "#80c8f0");
    drawCrystal(c, x + 6, y + 2, 4, "#b090f0");
  } else if (deco === "stone") {
    oval(c, "#b09060", x, y, 6, 4);
    oval(c, "#cfb080", x - 2, y - 1, 3, 2);
  } else if (deco === "shell") {
    oval(c, "#ffc0b0", x, y, 5, 4);
    stroke(c, "#d08070", 1, [x, y + 4, x - 3, y - 2]);
    stroke(c, "#d08070", 1, [x, y + 4, x + 3, y - 2]);
  } else {
    // きらきら光る
    const size = 2 + Math.abs(Math.sin(time / 400 + mx * 3 + my)) * 4;
    stroke(c, "#fff", 1.5, [x - size, y, x + size, y]);
    stroke(c, "#fff", 1.5, [x, y - size, x, y + size]);
  }
}

// ----- 村の家(かべのマスを、屋根とかべにする) -----
function drawHouse(c, map, mx, my, px, py) {
  const isTop = my === 0 || map.tiles[my - 1][mx] !== "#";
  const isLeft = map.tiles[my][mx - 1] !== "#";
  const isRight = map.tiles[my][mx + 1] !== "#";

  if (isTop) {
    box(c, "#c0483c", px, py + 4, 32, 28);
    for (let row = 0; row < 3; row++) box(c, "#8a2c26", px, py + 11 + row * 8, 32, 2);
    box(c, "#e8786a", px, py + 4, 32, 3);
  } else {
    box(c, "#f0dcb0", px, py, 32, 32);
    box(c, "#8a5a2b", px, py + 29, 32, 3);
    if (isLeft || isRight) {
      // 窓
      box(c, "#8a5a2b", px + 7, py + 7, 18, 16);
      box(c, "#9fdcff", px + 9, py + 9, 14, 12);
      box(c, "#8a5a2b", px + 15, py + 9, 2, 12);
    } else {
      // ドア
      box(c, "#7a4a22", px + 8, py + 8, 16, 24);
      oval(c, "#ffd84a", px + 20, py + 21, 2);
    }
  }
}

// ----- 水ぎわの白い波 -----
function drawShore(c, map, mx, my, px, py, time) {
  if (map.tiles[my][mx] !== "~") return;
  const isLand = function (x, y) { return map.tiles[y] && map.tiles[y][x] && map.tiles[y][x] !== "~"; };
  const width = 3 + Math.sin(time / 350 + mx + my) * 1.2;
  const foam = "rgba(255,255,255,0.6)";
  if (isLand(mx, my - 1)) box(c, foam, px, py, 32, width);
  if (isLand(mx, my + 1)) box(c, foam, px, py + 32 - width, 32, width);
  if (isLand(mx - 1, my)) box(c, foam, px, py, width, 32);
  if (isLand(mx + 1, my)) box(c, foam, px + 32 - width, py, width, 32);
}

// ----- 空中をただようもの -----
function drawAir(c, mapIndex, time) {
  const kind = SCENERY[mapIndex].air;
  const count = kind === "snow" ? 60 : 22;
  const rising = kind === "bubble" || kind === "mote";

  for (let i = 0; i < count; i++) {
    const speed = 0.012 + noise(i, 2, 1) * 0.02;
    let y = (noise(i, 3, 2) * 400 + time * speed) % 380 - 14;
    if (rising) y = 352 - y;
    let x = (noise(i, 4, 3) * 520 + Math.sin(time / 900 + i) * 18) % 500 - 10;
    // 砂は横に流れる
    if (kind === "sand") x = (noise(i, 4, 3) * 520 + time * speed * 6) % 500 - 10;

    if (kind === "snow") oval(c, "rgba(255,255,255,0.9)", x, y, 1.5 + noise(i, 5, 4) * 2);
    else if (kind === "petal") oval(c, "rgba(255,190,210,0.85)", x, y, 3.5, 2);
    else if (kind === "leaf") oval(c, "rgba(170,220,90,0.8)", x, y, 4, 2);
    else if (kind === "sand") box(c, "rgba(255,240,190,0.7)", x, y, 7, 1.5);
    else if (kind === "dust") oval(c, "rgba(220,200,170,0.5)", x, y, 1.5);
    else if (kind === "mote") oval(c, "rgba(180,130,255,0.6)", x, y, 2.5);
    else if (kind === "bubble") {
      c.strokeStyle = "rgba(255,255,255,0.7)";
      c.lineWidth = 1;
      c.beginPath();
      c.arc(x, y, 3, 0, Math.PI * 2);
      c.stroke();
    } else {
      drawCrystal(c, x, y, 3 + Math.sin(time / 250 + i), "#ffe880");
    }
  }
}

// ----- 場面の切りかえ -----
let transition = null;  // いま表示している切りかえ演出

// kind: "map"=場所の名前を出す / "battle"=戦いの始まり / "boss"=ぬしの登場
function startTransition(kind, title) {
  transition = { kind: kind, title: title, start: performance.now() };
}

function drawTransition(c) {
  if (!transition) return;
  const length = { map: 1600, battle: 550, boss: 1300 }[transition.kind];
  const rate = (performance.now() - transition.start) / length;
  if (rate >= 1) {
    transition = null;
    return;
  }
  c.save();
  if (transition.kind === "map") {
    // 暗いところから明るくなって、場所の名前が出る
    box(c, "rgba(0,0,10," + Math.max(0, 1 - rate * 2.5) + ")", 0, 0, 480, 352);
    c.globalAlpha = Math.min(1, (1 - rate) * 3);
    box(c, "rgba(10,10,40,0.8)", 0, 140, 480, 62);
    box(c, "#d8c070", 0, 140, 480, 2);
    box(c, "#d8c070", 0, 200, 480, 2);
    label(c, transition.title, 240, 177, 28, "#ffe27a", "center");
  } else if (transition.kind === "battle") {
    // しまもようが左右に開く
    for (let i = 0; i < 11; i++) {
      const move = rate * rate * 480 * (i % 2 ? 1 : -1);
      box(c, "#10102a", move, i * 32, 480, 33);
    }
  } else {
    const flash = Math.floor(rate * 8) % 2 ? 0.55 : 0.35;
    box(c, "rgba(90,0,30," + flash * (1 - rate * rate) + ")", 0, 0, 480, 352);
    c.globalAlpha = Math.min(1, (1 - rate) * 4);
    const slide = Math.max(0, 1 - rate * 5) * 480;
    box(c, "rgba(10,0,20,0.85)", 0, 130, 480, 76);
    label(c, window.GAME_MODE && window.GAME_MODE.bossWord ? "敵の大将があらわれた！" : "ぬしがあらわれた！", 240 - slide, 152, 15, "#ff9090", "center");
    label(c, transition.title, 240 + slide, 184, 26, "#fff", "center");
  }
  c.restore();
}

// ----- 場所ごとの曲を追加 -----
// melody=メロディ、bass=低い音(4音ごと)。数字は音の高さ、null は休み
Object.assign(SONGS, {
  village: { speed: 240, melody: [4, 7, 12, 7, 9, null, 7, null, 5, 9, 12, 9, 7, null, 4, null, 2, 5, 9, 5, 7, null, 11, null, 12, 11, 9, 7, 4, null, null, null], bass: [0, 0, 5, 0, 2, 7, 5, 0] },
  forest:  { speed: 280, melody: [9, null, 12, 16, 14, null, 12, null, 7, null, 11, 14, 12, null, null, null, 5, 9, 12, null, 11, 9, 7, null, 9, null, 4, null, 9, null, null, null], bass: [-3, -3, 7, 0, 5, 7, -3, -3] },
  desert:  { speed: 220, melody: [4, 5, 8, 5, 4, null, 1, null, 4, 5, 8, 11, 8, null, 5, null, 11, 12, 11, 8, 5, 8, 5, 4, 1, 4, 5, 4, 4, null, null, null], bass: [-8, -8, -8, -7, -3, -7, -8, -8] },
  snow:    { speed: 330, melody: [16, null, 11, null, 12, null, 7, null, 9, 11, 12, null, 11, null, null, null, 14, null, 9, null, 11, null, 7, null, 5, 7, 9, null, 4, null, null, null], bass: [0, -3, 5, 4, 2, -5, 5, 0] },
  sea:     { speed: 260, melody: [0, 4, 7, null, 9, 7, 4, null, 5, 9, 12, null, 14, 12, 9, null, 7, 11, 14, null, 12, 11, 7, null, 9, 7, 5, 4, 0, null, null, null], bass: [0, 0, 5, 5, 7, 7, 5, 0] }
});

["village", "forest", "dark", "desert", "snow", "dark", "sea", "dark"].forEach(function (name, index) {
  MAPS[index].dark = MAPS[index].music === "dark";  // 暗い場所かどうかは曲と分けて覚える
  MAPS[index].music = name;
});
