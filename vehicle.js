// ===== 乗り物(電車と飛行機) =====
// メニューの「ぼうけん」から、行ったことのある場所へ移動できる。
//   電車   … 地上の場所(はじまりの村〜しおさいの海辺)
//   飛行機 … はじまりの村と、空や月の場所(天空のにわ〜ねがいの広場)

const VEHICLES = {
  train: { name: "電車",   places: [0, 1, 2, 3, 4, 5, 6] },
  plane: { name: "飛行機", places: [0, 7, 8, 9, 10] }
};
const RIDE_TIME = 2600;  // 乗っている時間(ミリ秒)

let ride = null;  // 乗っている乗り物(乗っていないときは null)

// 行き先を選ぶ
function openVehicle(kind) {
  const vehicle = VEHICLES[kind];
  const options = vehicle.places
    .filter(function (index) { return index !== game.map && (index === 0 || game.visited[index]); })
    .map(function (index) {
      return { label: MAPS[index].name, action: function () { startRide(kind, index); } };
    });
  const text = options.length ? vehicle.name + "で、どこへ行く？" : "まだ" + vehicle.name + "で行ける場所がないよ。\n先へ進んでみよう。";
  options.push({ label: "やめる", action: closeWindow });
  showWindow(text, options, closeWindow);
}

async function startRide(kind, to) {
  ride = { kind: kind, start: performance.now() };
  showWindow(MAPS[to].name + "へ出発！", []);  // ボタンを出さないので、着くまで歩けない
  playEffect("select");
  await wait(RIDE_TIME);
  ride = null;
  closeWindow();
  changeMap(to, 0);  // 左はしの入口に着く
}

// 乗っているあいだの絵
function drawRide(time) {
  const rate = (performance.now() - ride.start) / RIDE_TIME;  // 0(出発) → 1(到着)
  const x = -200 + rate * 880;  // 左から右へ走りぬける

  const sky = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  sky.addColorStop(0, "#60b0f0");
  sky.addColorStop(1, "#d8f4ff");
  box(ctx, sky, 0, 0, VIEW_W, VIEW_H);
  // 後ろへ流れる雲
  for (let i = 0; i < 5; i++) {
    const cx = 560 - (time / 8 + i * 130) % 640;
    oval(ctx, "rgba(255,255,255,0.85)", cx, 40 + i * 37 % 110, 34, 14);
  }
  if (ride.kind === "train") drawTrain(x, time);
  else drawPlane(x, 170 - rate * 90 + Math.sin(time / 200) * 4);
}

function drawTrain(x, time) {
  box(ctx, "#70b850", 0, 260, VIEW_W, VIEW_H - 260);
  box(ctx, "#605048", 0, 268, VIEW_W, 8);  // 線路
  // 3両の電車(右が先頭)
  for (let car = 0; car < 3; car++) {
    const left = x - car * 108;
    box(ctx, "#e8e8f0", left, 200, 100, 56);
    box(ctx, "#2f9a50", left, 236, 100, 10);
    for (let w = 0; w < 3; w++) box(ctx, "#80c8f0", left + 10 + w * 30, 208, 22, 20);
    for (const wheel of [20, 80]) oval(ctx, "#303038", left + wheel, 260, 9);
  }
  // 先頭の窓から、主人公が顔を出す
  drawPerson(ctx, MEMBERS.hero.look, Math.round(x + 66), 202 + Math.round(Math.sin(time / 80)), "right", 0, "happy");
}

function drawPlane(x, y) {
  shape(ctx, "#c83838", [x - 66, y - 6, x - 84, y - 46, x - 56, y - 46, x - 34, y - 6]);  // 尾翼
  oval(ctx, "#f4f4fa", x, y, 74, 22);                                                     // 胴
  shape(ctx, "#c83838", [x - 6, y + 6, x + 26, y + 6, x - 28, y + 58, x - 46, y + 58]);   // つばさ
  for (let w = 0; w < 3; w++) oval(ctx, "#80c8f0", x - 30 + w * 22, y - 5, 6);
  drawPerson(ctx, MEMBERS.hero.look, Math.round(x + 34), Math.round(y - 24), "right", 0, "happy");
}
