// ===== タブレット・スマホで遊ぶためのプログラム =====
// ・地図をタップすると、その場所まで自動で歩く
// ・指でさわる画面では、ボタンを大きくする

let tapPath = [];    // これから歩く方向の一覧
let tapGoal = null;  // タップした場所(目印を出す)

// ----- 指でさわる画面かどうか -----

// さわる画面なら、body に touch というしるしを付けて、見た目を切りかえる
function useTouchLayout() {
  if (document.body.classList.contains("touch")) return;
  document.body.classList.add("touch");
  document.getElementById("hint").textContent = "地図をタップすると歩けるよ　(冒険は自動で記録されます)";
}

function isTouchScreen() {
  return document.body.classList.contains("touch");
}

if (window.matchMedia("(pointer: coarse)").matches) useTouchLayout();
document.addEventListener("pointerdown", function (event) {
  if (event.pointerType === "touch") useTouchLayout();
});
// iPad などは、指をはなしたときにも音の準備をする
document.addEventListener("touchend", startAudio);

// 長押ししたときのメニューが出ないようにする(名前の入力欄はのぞく)
document.addEventListener("contextmenu", function (event) {
  if (isTouchScreen() && event.target.tagName !== "INPUT") event.preventDefault();
});

// ----- タップで歩く -----

function stopTapWalk() {
  tapPath = [];
  tapGoal = null;
}

// 1歩分すすむ(歩き終わるたびに、script.js から呼ばれる)
function continueTapWalk() {
  if (tapPath.length === 0 || !game || battle || isWindowOpen()) {
    stopTapWalk();
    return;
  }
  move(tapPath.shift());
}

// 今いる場所から、タップした場所までの道順をさがす。行けないときは null
function findPath(targetX, targetY) {
  const tiles = MAPS[game.map].tiles;
  const targetTile = tiles[targetY] && tiles[targetY][targetX];
  if (!targetTile || targetTile === "#" || targetTile === "T") return null;
  const toWater = targetTile === "~";  // 水をタップしたら、水べまで行って釣り

  const queue = [{ x: game.x, y: game.y, path: [] }];
  const visited = {};
  visited[game.x + "," + game.y] = true;

  // 近い場所から順に調べていく
  for (let i = 0; i < queue.length; i++) {
    const now = queue[i];
    for (const direction of Object.keys(DIRECTIONS)) {
      const x = now.x + DIRECTIONS[direction][0];
      const y = now.y + DIRECTIONS[direction][1];
      const tile = tiles[y] && tiles[y][x];
      if (!tile || visited[x + "," + y]) continue;
      const path = now.path.concat(direction);

      if (toWater && tile === "~") return path;
      // タップした場所に着いた(人や宝箱なら、ぶつかって話す・開ける)
      if (!toWater && x === targetX && y === targetY) return path;
      // 通れないマスや、人・物があるマスは、通りぬけない
      if (tile === "#" || tile === "T" || tile === "~" || findThing(x, y)) continue;

      visited[x + "," + y] = true;
      queue.push({ x: x, y: y, path: path });
    }
  }
  return null;
}

canvas.addEventListener("pointerdown", function (event) {
  event.preventDefault();
  startAudio();
  if (!game || battle || isWindowOpen()) return;

  // タップした位置が、地図のどのマスかを計算する
  const rect = canvas.getBoundingClientRect();
  const camera = cameraPosition(game.x, game.y);
  const x = Math.floor(((event.clientX - rect.left) / rect.width * VIEW_W + camera.x) / TILE);
  const y = Math.floor(((event.clientY - rect.top) / rect.height * VIEW_H + camera.y) / TILE);

  const map = MAPS[game.map];
  const width = map.tiles[0].length;
  const onSelf = x === game.x && y === game.y;
  const path = onSelf ? [] : findPath(x, y);
  if (!path) return;

  // 左はし・右はしの出口をタップしたら、となりの場所まで進む
  if (map.tiles[y][x] !== "~" && !findThing(x, y)) {
    if (x === 0) path.push("left");
    if (x === width - 1) path.push("right");
  }
  if (path.length === 0) return;

  tapPath = path;
  tapGoal = { x: x, y: y };
  if (!walk) continueTapWalk();
});

// 画面のボタンは、指をすべらせて方向を変えられるようにする
// (指で押すと、動かしても最初のボタンに知らせが来るので、指の下にあるボタンを調べる)
document.getElementById("pad").addEventListener("pointermove", function (event) {
  if (event.pointerType !== "touch" || event.buttons === 0) return;
  const under = document.elementFromPoint(event.clientX, event.clientY);
  // ボタンのすき間では、そのまま歩きつづける
  if (under && under.closest("#pad button")) {
    const direction = under.closest("#pad button").dataset.dir;
    if (direction !== heldDirection) press(direction);
  }
});
