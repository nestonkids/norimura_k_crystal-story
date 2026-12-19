// ===== タブレットで遊びやすくする =====
// ・十字キー:指をすべらせて向きを変えられる。ななめにも進める
// ・「つぎへ」は、画面やメッセージのどこをタップしても進める
// ・戦いや釣りのときは、使わない十字キーをかくす(まちがって押さないように)
// ・「全画面」ボタン

// ----- 十字キー(8方向) -----

const pad = document.getElementById("pad");
let padPointer = null;   // 十字キーをさわっている指
let padKeys = [];        // その指で押している向き

// 四すみに、ななめの目印を置く
[["↖", 1, 1], ["↗", 3, 1], ["↙", 1, 2], ["↘", 3, 2]].forEach(function (mark) {
  const corner = document.createElement("span");
  corner.className = "pad-corner";
  corner.textContent = mark[0];
  corner.style.gridColumn = mark[1];
  corner.style.gridRow = mark[2];
  pad.appendChild(corner);
});

// 指の場所から、押している向きを調べる(まん中の近くは null)
function padDirections(event) {
  const rect = pad.getBoundingClientRect();
  // 十字キーは3列2段。「下」ボタンのあたりを中心にする
  const x = event.clientX - (rect.left + rect.width / 2);
  const y = event.clientY - (rect.top + rect.height / 2);
  const under = document.elementFromPoint(event.clientX, event.clientY);
  const button = under && under.closest("#pad button");
  if (button) return [button.dataset.dir];  // ボタンの上なら、そのまま

  if (Math.hypot(x, y) < 12) return null;
  const list = [];
  if (Math.abs(x) > rect.width / 8) list.push(x < 0 ? "left" : "right");
  if (Math.abs(y) > rect.height / 8) list.push(y < 0 ? "up" : "down");
  return list.length ? list : null;
}

function setPadDirections(list) {
  if (list.join() === padKeys.join()) return;
  for (const key of padKeys) heldKeys.delete(key);
  padKeys = list;
  for (const key of padKeys) heldKeys.add(key);
  press(padKeys[0]);
}

function releasePad(event) {
  if (event.pointerId !== padPointer) return;
  padPointer = null;
  for (const key of padKeys) heldKeys.delete(key);
  padKeys = [];
  heldDirection = null;
}

pad.addEventListener("pointerdown", function (event) {
  event.preventDefault();
  startAudio();
  padPointer = event.pointerId;
  padKeys = [];
  const list = padDirections(event);
  if (list) setPadDirections(list);
});

document.addEventListener("pointermove", function (event) {
  if (event.pointerId !== padPointer) return;
  const list = padDirections(event);
  // すき間や、まん中では、そのまま歩きつづける
  if (list) setPadDirections(list);
});

document.addEventListener("pointerup", releasePad);
document.addEventListener("pointercancel", releasePad);

// ----- どこをタップしても「つぎへ」 -----

let tapCanAdvance = false;  // さわり始めたときに「つぎへ」が出ていたか

// ボタンが「つぎへ」1つだけのとき、そのボタンを返す
function nextButton() {
  if (!isWindowOpen() || choicesBox.children.length !== 1) return null;
  const button = choicesBox.firstElementChild;
  return button.textContent === "つぎへ" ? button : null;
}

document.addEventListener("pointerdown", function (event) {
  tapCanAdvance = !!nextButton() && !event.target.closest("button, input");
}, true);

for (const area of [canvas, document.getElementById("panel")]) {
  area.addEventListener("click", function (event) {
    if (!tapCanAdvance || event.target.closest("button, input")) return;
    tapCanAdvance = false;
    const button = nextButton();
    if (button) button.click();
  });
}

// ----- 戦いや釣りのときは、十字キーをかくす -----

setInterval(function () {
  const fighting = battle || fishing || (typeof war !== "undefined" && war);
  document.body.classList.toggle("fighting", !!fighting);
}, 200);

// 戦いや釣りで長押ししても、右クリックのメニューが出ないようにする
document.addEventListener("contextmenu", function (event) {
  if (document.body.classList.contains("fighting")) event.preventDefault();
});

// ----- 全画面ボタン -----

const page = document.documentElement;
const enterFull = page.requestFullscreen || page.webkitRequestFullscreen;

if (enterFull) {
  const button = document.createElement("button");
  button.id = "full-button";
  button.textContent = "全画面";
  button.onclick = function () {
    if (document.fullscreenElement || document.webkitFullscreenElement) {
      (document.exitFullscreen || document.webkitExitFullscreen).call(document);
    } else {
      enterFull.call(page);
    }
  };
  document.getElementById("side").appendChild(button);
}
