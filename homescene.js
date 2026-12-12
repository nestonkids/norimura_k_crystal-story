// ===== おうちの画面をえがくプログラム =====

const FLOOR_Y = 118;   // かべと床のさかい目
const GARDEN_Y = 262;  // はたけがはじまる高さ

function drawHomeScreen(time) {
  const now = performance.now();
  const owned = homeData().furniture;
  drawRoom(time, owned);
  if (owned.rug) drawRug();
  if (owned.bookshelf) drawBookshelf();
  if (owned.fireplace) drawFireplace(time);
  if (owned.aquarium) drawAquarium(time);
  if (owned.telescope) drawTelescope();
  if (owned.plant) drawPlant(time);
  drawResidents(time, now);
  if (owned.table) drawTable(now);
  drawGarden(time, now);
}

// 本当の時刻に合わせた、窓の外の空の色
function skyColors() {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 10) return { top: "#8cc8ff", bottom: "#ffe0c0", night: false };
  if (hour >= 10 && hour < 16) return { top: "#58a8f8", bottom: "#c8ecff", night: false };
  if (hour >= 16 && hour < 19) return { top: "#7060b0", bottom: "#ffa060", night: false };
  return { top: "#0c1030", bottom: "#303870", night: true };
}

function drawRoom(time, owned) {
  // かべ
  box(ctx, "#f0dcb4", 0, 0, VIEW_W, FLOOR_Y);
  for (let x = 0; x < VIEW_W; x += 40) box(ctx, "rgba(200,160,100,0.25)", x, 0, 3, FLOOR_Y);
  box(ctx, "#8a5a2b", 0, FLOOR_Y - 6, VIEW_W, 6);
  // 床の板
  box(ctx, "#c08850", 0, FLOOR_Y, VIEW_W, GARDEN_Y - FLOOR_Y);
  for (let y = FLOOR_Y; y < GARDEN_Y; y += 24) {
    box(ctx, "rgba(0,0,0,0.15)", 0, y, VIEW_W, 2);
    for (let x = (y % 48) * 2; x < VIEW_W; x += 120) box(ctx, "rgba(0,0,0,0.15)", x, y, 2, 24);
  }

  // 窓
  const sky = skyColors();
  const gradient = ctx.createLinearGradient(0, 16, 0, 90);
  gradient.addColorStop(0, sky.top);
  gradient.addColorStop(1, sky.bottom);
  box(ctx, "#8a5a2b", 186, 12, 108, 82);
  box(ctx, gradient, 192, 18, 96, 70);
  if (sky.night) {
    oval(ctx, "#fff4b0", 264, 36, 11);
    for (let i = 0; i < 12; i++) {
      const size = 1 + Math.abs(Math.sin(time / 500 + i)) * 1.5;
      oval(ctx, "#fff", 196 + noise(i, 1, 1) * 86, 22 + noise(i, 2, 2) * 46, size);
    }
  } else {
    oval(ctx, "#fff8c0", 264, 36, 11);
    const drift = (time / 90) % 120;
    oval(ctx, "rgba(255,255,255,0.85)", 196 + drift * 0.7, 48, 14, 7);
  }
  shape(ctx, "#5aa850", [192, 88, 226, 66, 262, 88]);
  shape(ctx, "#4a9848", [236, 88, 268, 70, 288, 88]);
  box(ctx, "#8a5a2b", 238, 18, 4, 70);
  // カーテン
  shape(ctx, "#e86878", [178, 8, 206, 8, 194, 56, 180, 96]);
  shape(ctx, "#e86878", [302, 8, 274, 8, 286, 56, 300, 96]);
  box(ctx, "#8a5a2b", 174, 6, 132, 5);

  // 夜は部屋を少し暗くする(だんろがあると、あたたかい色になる)
  if (sky.night) box(ctx, owned.fireplace ? "rgba(80,30,0,0.2)" : "rgba(10,10,50,0.25)", 0, 0, VIEW_W, GARDEN_Y);
}

function drawRug() {
  oval(ctx, "#b84858", 240, 196, 150, 46);
  oval(ctx, "#e8b860", 240, 196, 128, 37);
  oval(ctx, "#c85868", 240, 196, 100, 27);
}

function drawBookshelf() {
  box(ctx, "#6a4020", 20, 24, 76, 100);
  const colors = ["#e05050", "#5080e0", "#50b060", "#e8b040", "#9060c0"];
  for (let row = 0; row < 3; row++) {
    for (let i = 0; i < 8; i++) {
      const height = 20 + noise(i, row, 3) * 6;
      box(ctx, colors[(i + row * 2) % colors.length], 25 + i * 8.5, 54 + row * 32 - height, 7, height);
    }
    box(ctx, "#a87040", 20, 54 + row * 32, 76, 4);
  }
}

function drawFireplace(time) {
  box(ctx, "#a86050", 374, 46, 92, 76);
  box(ctx, "#8a5a2b", 368, 40, 104, 8);
  box(ctx, "#2a1810", 394, 70, 52, 52);
  for (let i = 0; i < 3; i++) {
    const x = 406 + i * 14;
    const height = 24 + Math.sin(time / 110 + i * 2) * 7;
    shape(ctx, "#ff8020", [x - 10, 118, x, 118 - height, x + 10, 118]);
    shape(ctx, "#ffe040", [x - 5, 118, x, 118 - height * 0.55, x + 5, 118]);
  }
  box(ctx, "#6a4020", 398, 114, 44, 7);
}

// 水そうには、釣ったことのあるさかなが泳ぐ
function drawAquarium(time) {
  const left = 108;
  box(ctx, "#6a4020", left, 92, 68, 30);
  box(ctx, "rgba(90,180,240,0.9)", left, 46, 68, 46);
  const book = fishBook();
  const names = Object.keys(book).slice(-3);
  names.forEach(function (name, i) {
    const x = left + 34 + Math.sin(time / (900 + i * 250) + i * 2) * 20;
    const flip = Math.cos(time / (900 + i * 250) + i * 2) > 0 ? -1 : 1;
    ctx.save();
    ctx.translate(x, 58 + i * 12);
    ctx.scale(flip, 1);
    drawFish(name, 0, 0, 20, "normal", time + i * 200, 1, 0);
    ctx.restore();
  });
  if (names.length === 0) label(ctx, "からっぽ", left + 34, 68, 9, "#fff", "center");
  ctx.strokeStyle = "#e8f8ff";
  ctx.lineWidth = 2;
  ctx.strokeRect(left, 46, 68, 46);
}

function drawTelescope() {
  stroke(ctx, "#6a4020", 4, [330, 90, 316, 130]);
  stroke(ctx, "#6a4020", 4, [330, 90, 344, 130]);
  stroke(ctx, "#4860a0", 13, [318, 100, 352, 70]);
  stroke(ctx, "#e8c060", 15, [350, 72, 356, 66]);
}

function drawPlant(time) {
  const sway = Math.sin(time / 900) * 3;
  shape(ctx, "#b86040", [18, 208, 52, 208, 46, 236, 24, 236]);
  for (const leaf of [[0, -24, 12, 20], [-14, -12, 14, 9], [14, -12, 14, 9], [-8, -36, 9, 13], [10, -34, 9, 13]]) {
    oval(ctx, "#3a9848", 35 + leaf[0] + sway, 208 + leaf[1], leaf[2], leaf[3]);
  }
}

// 仲間が立っている場所(ゆっくり歩きまわる)
function friendSpot(index, count, now) {
  const step = (VIEW_W - 90) / Math.max(1, count);
  const x = 45 + step * index + step / 2 + Math.sin(now / (2200 + index * 330) + index) * 14;
  const y = 150 + (index % 2) * 32;
  return { x: x, y: y };
}

// 主人公と仲間たち
function drawResidents(time, now) {
  const happy = home.happyUntil > now;
  const friends = homeFriends();
  const people = friends.map(function (member, i) {
    const spot = friendSpot(i, friends.length, now);
    const moving = Math.cos(now / (2200 + i * 330) + i);
    return { member: member, x: spot.x, y: spot.y, face: Math.abs(moving) < 0.4 ? "down" : moving > 0 ? "right" : "left", index: i };
  });
  people.push({ member: game.party[0], x: 185, y: 240, face: "down", index: 9 });
  people.sort(function (a, b) { return a.y - b.y; });

  for (const person of people) {
    const hop = happy ? -Math.abs(Math.sin(time / 130 + person.index)) * 9 : 0;
    ctx.save();
    ctx.translate(person.x - 24, person.y - 28 + hop);
    ctx.scale(1.5, 1.5);
    drawMember(ctx, person.member.id, 0, 0, person.face, 0, happy ? "happy" : undefined);
    ctx.restore();
    if (person.member.id === "hero") continue;
    label(ctx, MEMBERS[person.member.id].name, person.x, person.y + 25, 9, "#fff", "center");
    // とくべつな話があるときは「！」
    if (newTalkLevel(person.member.id)) label(ctx, "！", person.x, person.y - 38 + Math.sin(time / 200) * 2, 18, "#ffe27a", "center");
  }

  // なかよくなったときのハート
  home.popups = home.popups.filter(function (p) { return now - p.start < 1200; });
  for (const popup of home.popups) {
    const person = people.find(function (p) { return p.member.id === popup.id; });
    if (person) label(ctx, "♥", person.x, person.y - 30 - (now - popup.start) / 40, 22, "#ff6090", "center");
  }
}

function drawTable(now) {
  box(ctx, "#6a4020", 318, 240, 7, 20);
  box(ctx, "#6a4020", 415, 240, 7, 20);
  oval(ctx, "#a87040", 370, 238, 66, 18);
  oval(ctx, "#c89060", 370, 235, 62, 15);
  // 食事のあいだは、お皿がならぶ
  if (home.meal && home.meal.until > now) {
    for (let i = 0; i < 4; i++) {
      const x = 332 + i * 25;
      oval(ctx, "#fff", x, 234 + (i % 2) * 5, 11, 5);
      oval(ctx, ["#ff9040", "#f05070", "#ffe060", "#70c060"][i], x, 232 + (i % 2) * 5, 6, 3);
      stroke(ctx, "rgba(255,255,255,0.7)", 1.5, [x, 224, x + Math.sin(now / 150 + i) * 3, 216, x, 208]);
    }
  }
}

// はたけ(6つ)
function drawGarden(time, now) {
  box(ctx, "#70b848", 0, GARDEN_Y, VIEW_W, VIEW_H - GARDEN_Y);
  box(ctx, "#8a5a2b", 0, GARDEN_Y, VIEW_W, 5);
  const plots = homeData().plots;
  plots.forEach(function (plot, i) {
    const x = 14 + i * 77;
    const wet = plot && plot.watered;
    box(ctx, wet ? "#5a3820" : "#9a6a3c", x, 292, 66, 48);
    for (let row = 0; row < 3; row++) box(ctx, "rgba(0,0,0,0.2)", x + 3, 300 + row * 14, 60, 3);
    if (!plot) return;
    const rate = growth(plot);
    const crop = CROPS[plot.crop];
    for (let k = 0; k < 3; k++) {
      const px = x + 13 + k * 20;
      const sway = Math.sin(time / 400 + i + k) * 1.5;
      const height = 6 + rate * 14;
      stroke(ctx, "#2f8030", 2.5, [px, 328, px + sway, 328 - height]);
      oval(ctx, "#48a848", px - 4 + sway, 328 - height, 5, 3);
      oval(ctx, "#48a848", px + 4 + sway, 328 - height, 5, 3);
      if (rate >= 1) {
        if (plot.crop === "starflower") drawCrystal(ctx, px + sway, 328 - height - 6, 8, crop.color);
        else oval(ctx, crop.color, px + sway, 328 - height - 3, 7, 7);
      }
    }
    if (rate >= 1) label(ctx, "！", x + 33, 281 + Math.sin(time / 200 + i) * 2, 18, "#ffe27a", "center");
  });

  // 水やりの直後は、しずくがふる
  if (home.wateredAt && now - home.wateredAt < 1200) {
    for (let i = 0; i < 40; i++) {
      const y = 270 + ((now - home.wateredAt) / 6 + i * 23) % 66;
      box(ctx, "rgba(150,220,255,0.9)", 20 + (i * 47) % 450, y, 2, 6);
    }
  }
}
