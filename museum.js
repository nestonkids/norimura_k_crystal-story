// ===== 博物館 =====
// これまでに集めたものが、展示される。展示がふえると、館長からごほうびがもらえる。
// 展示品をタップする(または下の名前を選ぶ)と、大きく見られる。

const MUSEUM_PAGE = 8;  // 1つの画面にならべる数(4つ×2段)

// 展示の数がこれ以上になると、ごほうび。count: 0 は「全部」
const MUSEUM_PRIZES = [
  { count: 10, gold: 300 },
  { count: 30, gold: 1000 },
  { count: 50, gold: 3000 },
  { count: 0, gold: 10000 }
];

// いま見ている展示室(博物館にいないときは null)
let museum = null;

const museumPictures = {};  // 墨絵の小さい絵は、1回だけかいて覚えておく

function paintingPicture(index) {
  if (!museumPictures[index]) {
    const picture = document.createElement("canvas");
    picture.width = 300;
    picture.height = 360;
    const c = picture.getContext("2d");
    c.lineCap = "round";
    PAINTINGS[index].draw(c);
    museumPictures[index] = picture;
  }
  return museumPictures[index];
}

// 大将(地図にいるボス)の一覧
function museumBosses() {
  const ids = [];
  for (const map of MAPS) {
    for (const thing of map.things) {
      if (thing.type === "boss" && !ids.includes(thing.enemy)) ids.push(thing.enemy);
    }
  }
  return ids;
}

// 展示室の一覧。items() は { name, have, info, draw(x, y) } の一覧を返す
const MUSEUM_HALLS = [
  { name: "さかなの間", items: function () {
    const caught = caughtFish();
    const book = fishBook();
    return paintableFish().map(function (name) {
      const record = book[name];
      return {
        name: name,
        have: caught.includes(name),
        info: record ? "いちばん大きいもの " + record.best + "cm" : "色ちがいや大物を、つかまえた記録がある。",
        draw: function (x, y, time) { drawFish(name, x, y, 62, "normal", time, 1, 0); }
      };
    });
  } },
  { name: "貝の間", items: function () {
    return SHELLS.map(function (shell) {
      const record = fishBook()[shell.name];
      return {
        name: shell.name,
        have: !!record,
        info: record ? "いちばん大きいもの " + record.best + "cm" : "",
        draw: function (x, y) {
          ctx.save();
          ctx.translate(x, y);
          ctx.scale(1.6, 1.6);
          drawShell(shell, 0, 0);
          ctx.restore();
        }
      };
    });
  } },
  { name: "虫の間", items: function () {
    const book = game.bugBook || {};
    return BUGS.map(function (bug) {
      return {
        name: bug.name,
        have: !!book[bug.name],
        info: "観察した数 " + (book[bug.name] || 0) + "ひき(クリア後の虫とりで会える)",
        draw: function (x, y) { drawBug(bug, x, y + 5, 0); }
      };
    });
  } },
  { name: "墨絵の間", items: function () {
    return PAINTINGS.map(function (painting, index) {
      return {
        name: painting.name,
        have: ownedPaintings().includes(index),
        info: "墨絵「" + painting.name + "」",
        draw: function (x, y) {
          box(ctx, "#5a3848", x - 31, y - 36, 62, 72);
          box(ctx, "#f4ecd8", x - 28, y - 33, 56, 66);
          ctx.drawImage(paintingPicture(index), x - 27, y - 32, 54, 65);
        }
      };
    });
  } },
  { name: "大物の間", items: function () {
    return HUNTS.map(function (hunt) {
      return {
        name: hunt.name,
        have: drops()[hunt.id] !== undefined,
        info: "落とし物「" + hunt.drop + "」(クリア後の大物狩りで会える)",
        draw: function (x, y) { drawMonster(ctx, ENEMIES[hunt.id], x, y, 62); }
      };
    });
  } },
  { name: "大将の間", items: function () {
    return museumBosses().map(function (id) {
      return {
        name: ENEMIES[id].name,
        have: !!game.defeated[id],
        info: "心を通わせた日のことを、ここに記しておく。",
        draw: function (x, y) { drawMonster(ctx, ENEMIES[id], x, y, 62); }
      };
    });
  } }
];

// 全部の展示室を合わせた [集めた数, 全部の数]
function museumCount() {
  let have = 0;
  let total = 0;
  for (const hall of MUSEUM_HALLS) {
    const items = hall.items();
    total += items.length;
    have += items.filter(function (item) { return item.have; }).length;
  }
  return [have, total];
}

// ごほうびを受け取る。お知らせの文を返す
function claimMuseumPrizes() {
  const count = museumCount();
  let text = "";
  let next = game.museumPrize || 0;
  while (next < MUSEUM_PRIZES.length && count[0] >= (MUSEUM_PRIZES[next].count || count[1])) {
    const prize = MUSEUM_PRIZES[next];
    game.gold += prize.gold;
    text += "\n館長「展示が" + (prize.count || count[1]) + "こになった！　お礼に " + prize.gold + "G をどうぞ。」";
    next++;
  }
  game.museumPrize = next;
  if (text) {
    playEffect("level");
    updateStatus();
    saveGame();
  }
  return text;
}

// 博物館の入口(展示室をえらぶ)
function openMuseum() {
  museum = { hall: null, page: 0, items: [] };
  playMusic("village");
  const prize = claimMuseumPrizes();
  const count = museumCount();
  const options = MUSEUM_HALLS.map(function (hall, index) {
    const items = hall.items();
    const have = items.filter(function (item) { return item.have; }).length;
    return {
      label: hall.name + " " + have + "/" + items.length,
      action: function () { showHall(index, 0); }
    };
  });
  options.push({ label: "出る", action: leaveMuseum });
  showWindow("博物館へようこそ！　展示 " + count[0] + " / " + count[1] + prize, options, leaveMuseum);
}

function leaveMuseum() {
  museum = null;
  playMusic(MAPS[game.map].music);
  closeWindow();
}

// 展示室を見る
function showHall(index, page) {
  const hall = MUSEUM_HALLS[index];
  const items = hall.items();
  const pages = Math.ceil(items.length / MUSEUM_PAGE);
  page = (page + pages) % pages;
  museum = { hall: index, page: page, items: items.slice(page * MUSEUM_PAGE, (page + 1) * MUSEUM_PAGE) };

  const options = [];
  if (pages > 1) {
    options.push({ label: "つぎの展示", action: function () { showHall(index, page + 1); } });
    options.push({ label: "まえの展示", action: function () { showHall(index, page - 1); } });
  }
  for (const item of museum.items) {
    if (item.have) options.push({ label: item.name, action: function () { showExhibit(item); } });
  }
  options.push({ label: "もどる", action: openMuseum });
  showWindow(hall.name + "　" + (page + 1) + " / " + pages + "\n展示をタップすると、大きく見られるよ。", options, openMuseum);
}

// 展示品を大きく見る
function showExhibit(item) {
  const hall = museum.hall;
  const page = museum.page;
  museum.big = item;
  const back = function () { showHall(hall, page); };
  showWindow(item.name + "\n" + item.info, [{ label: "もどる", action: back }], back);
}

// ----- 絵 -----

// 展示ケースの場所
function caseRect(i) {
  return { x: 14 + (i % 4) * 115, y: 74 + Math.floor(i / 4) * 138, w: 107, h: 110 };
}

function drawMuseumRoom() {
  box(ctx, "#6a2c38", 0, 0, VIEW_W, 260);
  for (let i = 0; i < 12; i++) box(ctx, "rgba(255,255,255,0.05)", i * 42, 0, 18, 260);
  box(ctx, "#8a6038", 0, 260, VIEW_W, VIEW_H - 260);
  for (let i = 0; i < 6; i++) box(ctx, "#70482c", 0, 270 + i * 16, VIEW_W, 2);
  box(ctx, "#d8c070", 0, 52, VIEW_W, 3);
}

function drawMuseumScreen(time) {
  drawMuseumRoom();

  if (museum.hall === null) {
    // 入口:大きな柱と、館長
    label(ctx, "ひかりの博物館", 240, 30, 24, "#ffe27a", "center");
    [50, 140, 340, 430].forEach(function (x) {
      box(ctx, "#e8dcc0", x - 18, 70, 36, 200);
      box(ctx, "#c8b890", x - 24, 60, 48, 14);
      box(ctx, "#c8b890", x - 24, 266, 48, 14);
    });
    ctx.save();
    ctx.translate(208, 190);
    ctx.scale(2, 2);
    drawPerson(ctx, MEMBERS.hero.look, 0, 0, "down", 0, "happy");
    ctx.restore();
    return;
  }

  label(ctx, MUSEUM_HALLS[museum.hall].name, 240, 30, 20, "#ffe27a", "center");

  if (museum.big) {
    // 1つを大きく
    box(ctx, "rgba(255,240,200,0.18)", 120, 70, 240, 230);
    box(ctx, "#d8c070", 120, 300, 240, 10);
    ctx.save();
    ctx.translate(240, 185);
    ctx.scale(2.6, 2.6);
    ctx.translate(-240, -185);
    museum.big.draw(240, 185, time);
    ctx.restore();
    label(ctx, museum.big.name, 240, 330, 18, "#fff", "center");
    return;
  }

  museum.items.forEach(function (item, i) {
    const r = caseRect(i);
    box(ctx, "rgba(255,240,200,0.16)", r.x, r.y, r.w, r.h - 20);
    box(ctx, "#d8c070", r.x, r.y + r.h - 20, r.w, 4);
    if (item.have) {
      item.draw(r.x + r.w / 2, r.y + 45, time);
    } else {
      label(ctx, "？", r.x + r.w / 2, r.y + 46, 36, "#b89898", "center");
    }
    label(ctx, item.have ? item.name : "？？？", r.x + r.w / 2, r.y + r.h - 4, item.name.length > 8 ? 9 : 12, "#fff", "center");
  });
}

canvas.addEventListener("pointerdown", function (event) {
  if (!museum || museum.hall === null || museum.big) return;
  const rect = canvas.getBoundingClientRect();
  const x = (event.clientX - rect.left) / rect.width * VIEW_W;
  const y = (event.clientY - rect.top) / rect.height * VIEW_H;
  museum.items.forEach(function (item, i) {
    const r = caseRect(i);
    if (item.have && x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) showExhibit(item);
  });
});
