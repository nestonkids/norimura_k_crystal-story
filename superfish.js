// ===== 超・化け物と、ふしぎな池 =====
// はじまりの場所にある「ふしぎな池」で釣ると、超・化け物が必ずかかる。

let superPond = false;  // ふしぎな池で釣っているか

// 超・化け物(とても強い。釣れると、ごほうびが大きい)
const SUPER_FISH = [
  { name: "超・ぬまのナマズ神",   gold: 3000, size: [500, 800] },
  { name: "超・七色の大海ヘビ",   gold: 3500, size: [700, 999] },
  { name: "超・星のみこみダコ",   gold: 4000, size: [500, 900] },
  { name: "超・黄金のカッパ仙人", gold: 5000, size: [300, 500] },
  { name: "超・かみなりクラゲ帝", gold: 3200, size: [300, 700] },
  { name: "超・よろい大エビ将軍", gold: 3400, size: [400, 650] },
  { name: "超・竜宮のタツノ姫",   gold: 3800, size: [350, 600] },
  { name: "超・夜空のマンタ王",   gold: 4200, size: [600, 900] },
  { name: "超・虹ふきクジラ神",   gold: 4500, size: [800, 999] },
  { name: "超・氷の大海竜",       gold: 4800, size: [700, 999] },
  { name: "超・炎の大ダコ魔王",   gold: 5500, size: [600, 950] },
  { name: "超・まぼろしの白クジラ", gold: 8000, size: [900, 999] }
];

function pickSuperFish() {
  const base = SUPER_FISH[Math.floor(Math.random() * SUPER_FISH.length)];
  return Object.assign({ monster: true, super: true, weight: 1, limit: 1100 }, base);
}

// 池を、はじまりの場所に置く
MAPS[0].things.push({ x: 8, y: 9, type: "superpond" });

// まだ出てこないものか調べる(ふしぎな池と隠し入口は、クリア後にあらわれる)
function isHiddenThing(thing) {
  return (thing.type === "superpond" || thing.type === "secretdoor") && !afterUnlocked();
}

function openSuperPond() {
  heldDirection = null;
  superPond = true;
  showWindow("むらさき色に光る、ふしぎな池だ……。\n水の底で、とても大きなかげが動いている。\nここで釣れば、必ず「超・化け物」がかかる！(とても手ごわい)", [
    { label: "つりをする", action: castLine },
    { label: "はなれる", action: endFishing }
  ], endFishing);
}

// 地図の上の池の絵
function drawSuperPond(px, py, time) {
  const glow = 0.35 + 0.2 * Math.sin(time / 300);
  oval(ctx, "rgba(180,90,255," + glow + ")", px + 16, py + 18, 22, 17);
  oval(ctx, "#8a70b0", px + 16, py + 18, 16, 12);
  oval(ctx, "#2c1458", px + 16, py + 18, 13, 9);
  const ring = (time / 900) % 1;
  ctx.strokeStyle = "rgba(220,180,255," + (1 - ring) + ")";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.ellipse(px + 16, py + 18, 3 + ring * 10, 2 + ring * 6, 0, 0, Math.PI * 2);
  ctx.stroke();
  label(ctx, "？", px + 16, py - 2 + Math.sin(time / 250) * 2, 14, "#e8c8ff", "center");
}
