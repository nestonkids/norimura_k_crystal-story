// ===== 動物の絵 =====
// 鹿の物語・獣の物語で、人のかわりに動物をえがきます。
// art.js の drawPerson から呼ばれます(32×32の大きさ)。

function drawBeast(c, look, px, py, face, step, mood) {
  const kind = look.animal;
  const body = look.body;
  const light = look.belly || "#f4e8d0";
  const shift = face === "left" ? -3 : face === "right" ? 3 : 0;
  const hx = px + 16 + shift;  // 頭の中心

  oval(c, "rgba(0,0,0,0.3)", px + 16, py + 29, 11, 3);

  // しっぽ(胴の後ろにえがく)
  const tail = face === "left" ? 1 : -1;
  if (kind === "squirrel") oval(c, look.accent || body, px + 16 + tail * 11, py + 16, 6, 10);
  else if (kind === "fox" || kind === "wolf") {
    oval(c, body, px + 16 + tail * 11, py + 20, 5, 7);
    oval(c, light, px + 16 + tail * 12, py + 15, 3, 3);
  } else if (kind === "lion") {
    stroke(c, body, 2, [px + 16, py + 22, px + 16 + tail * 13, py + 16]);
    oval(c, look.accent, px + 16 + tail * 13, py + 16, 3, 3);
  }

  // 足(歩くと、かわりばんこに短くなる)
  box(c, look.hoof || body, px + 9, py + 23, 4, step === 1 ? 4 : 7);
  box(c, look.hoof || body, px + 19, py + 23, 4, step === -1 ? 4 : 7);

  // 胴。カメは、こうらを背負っている
  if (kind === "turtle") oval(c, look.accent, px + 16, py + 20, 13, 10);
  oval(c, body, px + 16, py + 21, 9, 7);
  oval(c, light, px + 16, py + 23, 5, 4);

  // 耳と角
  for (const side of [-1, 1]) {
    if (kind === "rabbit") {
      oval(c, body, hx + side * 4, py, 3, 9);
      oval(c, "#f0a0b0", hx + side * 4, py, 1.3, 6);
    } else if (kind === "deer") {
      oval(c, body, hx + side * 9, py + 8, 4.5, 2.5);
      if (look.antler) {
        stroke(c, look.antler, 2, [hx + side * 4, py + 5, hx + side * 7, py - 3, hx + side * 6, py - 7]);
        stroke(c, look.antler, 1.5, [hx + side * 7, py - 2, hx + side * 11, py - 5]);
      }
    } else if (kind === "bear" || kind === "lion") {
      if (kind === "lion" && side === -1) oval(c, look.accent, hx, py + 12, 12, 12);  // たてがみ
      oval(c, body, hx + side * 7, py + 5, 3.5);
    } else if (kind !== "turtle") {
      shape(c, body, [hx + side * 2, py + 6, hx + side * 8, py - 2, hx + side * 9, py + 10]);
    }
  }

  // 頭
  oval(c, body, hx, py + 12, 9, 8);
  if (face === "up") return;

  // 鼻先
  oval(c, light, hx, py + 16, 5, 3.5);
  oval(c, "#332018", hx, py + 14.5, 2, 1.5);

  // 目
  const blink = (performance.now() + px * 7) % 3600 < 130;
  for (const side of [-1, 1]) {
    const x = hx + side * 4;
    const y = py + 10.5;
    if (mood === "hurt") {
      stroke(c, "#222", 1.5, [x + side * 2, y - 2, x - side, y, x + side * 2, y + 2]);
    } else if (mood === "happy") {
      stroke(c, "#222", 1.5, [x - 2, y + 1, x, y - 1.5, x + 2, y + 1]);
    } else if (mood === "tired" || blink) {
      box(c, "#222", x - 2, y, 4, 1.5);
    } else {
      oval(c, "#222", x, y, 1.6, 2.2);
      box(c, "#fff", x, y - 1.5, 1, 1);
    }
  }
}
