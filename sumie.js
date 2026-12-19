// ===== 墨絵あつめ =====
// 墨でかいた絵を集める。メニューの「墨絵ずかん」で大きく見られる。
// 手に入る場所:大将に勝つ／もぐって宝箱を開ける／釣りの落としもの／戦に勝つ

const INK = "#1c1a18";                    // 濃い墨
const INK_MID = "rgba(28,26,24,0.55)";    // うすい墨
const INK_LIGHT = "rgba(28,26,24,0.22)";  // もっとうすい墨

// 墨絵の一覧。draw は 300×360 の紙に絵をかく
const PAINTINGS = [
  { name: "富士の山", draw: function (c) {
    shape(c, INK_LIGHT, [20, 280, 125, 110, 140, 120, 160, 108, 280, 280]);
    stroke(c, INK, 5, [20, 280, 125, 110, 140, 120, 160, 108, 280, 280]);
    stroke(c, INK_MID, 3, [98, 154, 118, 140, 134, 168, 152, 140, 170, 162, 190, 150]);
    for (let i = 0; i < 4; i++) oval(c, INK_LIGHT, 40 + i * 70, 290 + (i % 2) * 14, 50, 9);
    oval(c, "#c8382c", 232, 70, 22);
  } },
  { name: "風にゆれる竹", draw: function (c) {
    [[90, 1], [150, 0.7], [205, 0.4]].forEach(function (bamboo) {
      const color = "rgba(28,26,24," + bamboo[1] + ")";
      for (let i = 0; i < 6; i++) {
        stroke(c, color, 11, [bamboo[0] + i * 3, 330 - i * 48, bamboo[0] + (i + 1) * 3, 330 - i * 48 - 43]);
      }
      for (let i = 0; i < 6; i++) {
        const x = bamboo[0] + i * 3 + 8;
        const y = 270 - i * 42;
        shape(c, color, [x, y, x + 34, y - 8, x + 56, y + 8, x + 28, y + 6]);
      }
    });
  } },
  { name: "滝をのぼる鯉", draw: function (c) {
    for (let i = 0; i < 9; i++) stroke(c, INK_LIGHT, 8, [40 + i * 28, 30, 34 + i * 28 + (i % 3) * 8, 320]);
    stroke(c, INK_MID, 46, [140, 250, 158, 200, 150, 145]);
    oval(c, INK_MID, 150, 130, 27, 34);
    shape(c, INK, [138, 260, 100, 310, 145, 288, 185, 312]);
    shape(c, INK, [126, 190, 84, 214, 130, 222]);
    for (let i = 0; i < 4; i++) stroke(c, INK, 2, [136, 180 + i * 18, 152, 190 + i * 18, 170, 180 + i * 18]);
    oval(c, "#fff", 139, 122, 7);
    oval(c, "#fff", 163, 122, 7);
    oval(c, INK, 139, 120, 4);
    oval(c, INK, 163, 120, 4);
    stroke(c, INK, 2, [136, 100, 108, 78]);
    stroke(c, INK, 2, [166, 100, 194, 78]);
  } },
  { name: "月と梅", draw: function (c) {
    oval(c, INK_LIGHT, 190, 110, 66);
    oval(c, "#f4ecd8", 200, 102, 58);
    stroke(c, INK, 14, [30, 320, 90, 250, 100, 190]);
    stroke(c, INK, 9, [95, 230, 180, 200, 250, 130]);
    stroke(c, INK, 5, [100, 195, 80, 130, 120, 90]);
    [[120, 90], [78, 140], [180, 200], [214, 168], [250, 130], [140, 214], [112, 112]].forEach(function (p) {
      for (let i = 0; i < 5; i++) oval(c, "#c8485c", p[0] + Math.cos(i * 1.26) * 7, p[1] + Math.sin(i * 1.26) * 7, 5);
      oval(c, INK, p[0], p[1], 2.5);
    });
  } },
  { name: "竹やぶの虎", draw: function (c) {
    for (let i = 0; i < 4; i++) stroke(c, INK_LIGHT, 9, [40 + i * 70, 30, 55 + i * 70, 320]);
    oval(c, INK_LIGHT, 165, 260, 100, 55);
    oval(c, "#e8dcc0", 130, 190, 72, 66);
    shape(c, INK, [68, 160, 70, 104, 112, 130]);
    shape(c, INK, [192, 160, 190, 104, 148, 130]);
    stroke(c, INK, 4, [58, 190, 62, 150, 90, 128, 130, 122, 170, 128, 198, 150, 202, 190]);
    stroke(c, INK, 7, [130, 128, 130, 154]);
    stroke(c, INK, 5, [110, 134, 118, 154]);
    stroke(c, INK, 5, [150, 134, 142, 154]);
    [-1, 1].forEach(function (side) {
      oval(c, INK, 130 + side * 30, 182, 11, 8);
      oval(c, "#fff", 130 + side * 27, 179, 3);
      for (let i = 0; i < 3; i++) stroke(c, INK, 2, [130 + side * 20, 214 + i * 7, 130 + side * 84, 204 + i * 14]);
      stroke(c, INK, 5, [130 + side * 68, 190, 130 + side * 46, 196]);
    });
    shape(c, INK, [120, 204, 140, 204, 130, 216]);
    stroke(c, INK, 3, [112, 232, 130, 222, 148, 232]);
    stroke(c, INK_MID, 16, [235, 262, 272, 220, 256, 168]);
  } },
  { name: "雲をよぶ龍", draw: function (c) {
    for (let i = 0; i < 7; i++) oval(c, INK_LIGHT, 40 + (i * 97) % 240, 50 + i * 44, 52, 20);
    const body = [];
    for (let i = 0; i <= 12; i++) body.push(150 + Math.sin(i * 0.8) * 82, 320 - i * 18);
    stroke(c, INK_MID, 30, body);
    stroke(c, INK, 4, body);
    const hx = body[body.length - 2];
    const hy = body[body.length - 1];
    oval(c, INK, hx, hy - 6, 28, 22);
    stroke(c, INK, 4, [hx - 8, hy - 24, hx - 30, hy - 56]);
    stroke(c, INK, 4, [hx + 8, hy - 24, hx + 30, hy - 56]);
    oval(c, "#fff", hx - 9, hy - 10, 5);
    oval(c, "#fff", hx + 9, hy - 10, 5);
    oval(c, INK, hx - 9, hy - 10, 2);
    oval(c, INK, hx + 9, hy - 10, 2);
    stroke(c, INK, 2, [hx - 16, hy + 4, hx - 52, hy + 14, hx - 62, hy + 36]);
    stroke(c, INK, 2, [hx + 16, hy + 4, hx + 52, hy + 14, hx + 62, hy + 36]);
  } },
  { name: "川の小舟", draw: function (c) {
    shape(c, INK_LIGHT, [0, 170, 60, 80, 110, 150, 170, 60, 250, 160, 300, 120, 300, 180, 0, 180]);
    for (let i = 0; i < 6; i++) stroke(c, INK_MID, 2, [30 + (i * 53) % 190, 210 + i * 20, 90 + (i * 53) % 190, 210 + i * 20]);
    shape(c, INK, [80, 236, 230, 236, 200, 262, 108, 262]);
    stroke(c, INK, 3, [150, 236, 150, 190]);
    shape(c, INK, [128, 196, 150, 178, 172, 196]);
    stroke(c, INK_MID, 3, [190, 220, 240, 290]);
  } },
  { name: "雪の松", draw: function (c) {
    box(c, INK_LIGHT, 0, 0, 300, 360);
    oval(c, "#f4ecd8", 150, 350, 210, 62);
    stroke(c, INK, 18, [150, 312, 140, 230, 168, 160, 150, 90]);
    [[95, 220, 60], [210, 170, 66], [110, 130, 52], [165, 80, 46]].forEach(function (p) {
      for (let i = -5; i <= 5; i++) stroke(c, INK, 2, [p[0] + i * 4, p[1] + 14, p[0] + i * 12, p[1] - 8]);
      oval(c, "#f8f4ea", p[0], p[1] - 10, p[2] * 0.8, 11);
    });
    for (let i = 0; i < 40; i++) oval(c, "#fff", (i * 83) % 300, (i * 137) % 340, 2.5);
  } },
  { name: "のんきなタコ", draw: function (c) {
    for (let i = -3; i <= 3; i++) stroke(c, INK_MID, 14, [150 + i * 16, 210, 150 + i * 34, 270, 150 + i * 36 + (i % 2) * 26, 312]);
    oval(c, INK_MID, 150, 150, 72, 80);
    oval(c, "#f4ecd8", 124, 160, 15);
    oval(c, "#f4ecd8", 176, 160, 15);
    oval(c, INK, 127, 163, 7);
    oval(c, INK, 173, 163, 7);
    oval(c, INK, 150, 190, 12, 9);
  } },
  { name: "空をまう鶴", draw: function (c) {
    oval(c, "#c8382c", 222, 90, 40);
    shape(c, INK_LIGHT, [150, 180, 30, 90, 56, 150, 24, 140, 70, 190]);
    shape(c, INK_LIGHT, [150, 180, 270, 110, 244, 168, 278, 164, 224, 205]);
    stroke(c, INK, 4, [30, 90, 90, 140, 150, 180, 214, 146, 270, 110]);
    oval(c, INK_MID, 150, 192, 34, 18);
    stroke(c, INK, 6, [172, 188, 196, 150, 190, 118]);
    oval(c, INK, 190, 114, 9);
    oval(c, "#c8382c", 191, 107, 5);
    stroke(c, INK, 3, [196, 116, 224, 122]);
    stroke(c, INK, 2, [138, 206, 100, 272]);
    stroke(c, INK, 2, [152, 208, 124, 280]);
  } }
];

// ----- 手に入れる -----

// 持っている墨絵の番号の一覧
function ownedPaintings() {
  if (!game.paintings) game.paintings = [];
  return game.paintings;
}

// まだ持っていない墨絵を1まい手に入れる。お知らせの文を返す(全部あれば "")
function gainPainting() {
  const owned = ownedPaintings();
  const missing = PAINTINGS.map(function (p, i) { return i; }).filter(function (i) { return !owned.includes(i); });
  if (missing.length === 0) return "";
  const index = missing[Math.floor(Math.random() * missing.length)];
  owned.push(index);
  return "墨絵「" + PAINTINGS[index].name + "」を手に入れた！";
}

// ----- さかなの墨絵 -----
// つかまえたことがあるさかなは、墨絵になって自動でふえる

// 墨絵にできるさかな(ふつうのさかなと、化け物)
function paintableFish() {
  const names = allFishNames().concat(FISH_MONSTERS, SUPER_FISH.map(function (f) { return f.name; }));
  // 隠しステージのさかなは、つかまえたものだけ(まだのものは、ひみつ)
  const book = fishBook();
  return names.concat(secretFishNames().filter(function (name) { return book[name]; }));
}

// つかまえたことがあるか(大物や色ちがいでもよい)
function caughtFish() {
  const book = fishBook();
  return paintableFish().filter(function (name) {
    return [name, "大物の" + name, SHINY_PREFIX + name, SHINY_PREFIX + "大物の" + name].some(function (key) { return book[key]; });
  });
}

// さかなの絵をかいて、色を墨の濃さに変える
function inkFish(name) {
  const layer = document.createElement("canvas");
  layer.width = 600;
  layer.height = 400;
  const g = layer.getContext("2d");
  g.scale(2, 2);
  g.lineCap = "round";
  drawFish(name, 150, 100, 170, "normal", 0, 1, -0.25, g);

  const image = g.getImageData(0, 0, layer.width, layer.height);
  const data = image.data;
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] === 0) continue;
    // 明るさを調べる(0=黒、1=白)
    const light = (data[i] * 0.3 + data[i + 1] * 0.6 + data[i + 2] * 0.1) / 255;
    if (light > 0.98) {
      // まっ白(目など)は、紙の色
      data[i] = 244; data[i + 1] = 236; data[i + 2] = 216;
    } else {
      data[i] = 28; data[i + 1] = 26; data[i + 2] = 24;
      data[i + 3] = Math.round(data[i + 3] * (0.25 + 0.75 * (1 - light)));
    }
  }
  g.putImageData(image, 0, 0);
  return layer;
}

// さかなの墨絵を、紙にかく
function drawFishPainting(c, name) {
  for (let i = 0; i < 6; i++) {
    const x = 20 + (i * 97) % 200;
    stroke(c, INK_LIGHT, 3, [x, 60 + i * 52, x + 40, 52 + i * 52, x + 80, 60 + i * 52]);
  }
  c.drawImage(inkFish(name), 0, 80, 300, 200);
  // 名前は、たてに書く
  c.fillStyle = INK;
  c.font = "20px serif";
  c.textAlign = "center";
  c.textBaseline = "middle";
  Array.from(name).forEach(function (letter, i) {
    c.fillText(letter === "ー" ? "｜" : letter, 30, 28 + i * 22);
  });
}

// さかなの墨絵の一覧
function showFishPaintings() {
  const options = caughtFish().map(function (name) {
    return {
      label: name,
      action: function () {
        showScroll(function (c) { drawFishPainting(c, name); }, showFishPaintings);
      }
    };
  });
  options.push({ label: "もどる", action: showPaintings });
  showWindow("さかなの墨絵　" + caughtFish().length + " / " + paintableFish().length + "\n釣るか、もぐって取ると、ふえるよ。", options, showPaintings);
  windowBox.classList.add("full");
}

// ----- 見る -----

// 墨絵ずかん(メニューから開く)
function showPaintings() {
  const owned = ownedPaintings();
  const back = function () { closeWindow(); openMenu(); };
  const options = PAINTINGS.map(function (painting, index) {
    const have = owned.includes(index);
    return {
      label: have ? painting.name : "？？？",
      action: function () { if (have) showScroll(PAINTINGS[index].draw, showPaintings); }
    };
  });
  options.push({ label: "さかなの墨絵（" + caughtFish().length + "まい）", action: showFishPaintings });
  options.push({ label: "もどる", action: back });
  showWindow("墨絵ずかん　" + owned.length + " / " + PAINTINGS.length + "\n大将に勝つ・水の底の宝箱・釣り・戦で手に入るよ。", options, back);
  windowBox.classList.add("full");
}

// 掛け軸にして、大きく見せる。draw は絵をかく関数、back はもどり先
function showScroll(draw, back) {
  showWindow("", [{ label: "もどる", action: back }], back);
  windowBox.classList.add("full");

  const picture = document.createElement("canvas");
  picture.className = "painting";
  picture.width = 680;
  picture.height = 880;
  const c = picture.getContext("2d");
  c.scale(2, 2);
  // 掛け軸の布と、上下の軸
  box(c, "#5a3848", 0, 10, 340, 420);
  box(c, "#f4ecd8", 20, 40, 300, 360);
  box(c, "#2c1c14", 0, 4, 340, 10);
  box(c, "#2c1c14", 0, 426, 340, 10);
  // 絵(紙からはみ出さないようにする)
  c.save();
  c.translate(20, 40);
  c.beginPath();
  c.rect(0, 0, 300, 360);
  c.clip();
  c.lineCap = "round";
  draw(c);
  // 赤いはんこ
  box(c, "#c8382c", 252, 312, 30, 30);
  // はんこの字は、ふりがなを付けずにかく
  c.fillStyle = "#fff";
  c.font = "18px serif";
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.fillText("墨", 267, 328);
  c.restore();
  messageBox.appendChild(picture);
}
