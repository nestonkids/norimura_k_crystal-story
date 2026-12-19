// ===== 画面の横の選択肢 =====
// 戦い・釣り・戦のときは、下の欄と同じ選択肢(こうげき など)を、ゲーム画面の横にも大きく出す。
// 横のボタンを押すと、下のボタンを押したのと同じになる。
// 画面の幅がせまい(スマホの縦向きなど)ときは、場所がないので出さない。

const SIDE_MIN_SCREEN = 600;  // これより幅がせまい画面では出さない
const SIDE_SPACE = 180;       // 横の選択肢に使う幅

const sideMenu = document.createElement("div");
sideMenu.id = "side-menu";
sideMenu.className = "hidden";
document.body.appendChild(sideMenu);

// ボタンを押しても、下のボタンの選択(キー操作の場所)が外れないようにする
sideMenu.addEventListener("mousedown", function (event) { event.preventDefault(); });

let sideShown = "";  // いま横に出しているボタン(同じなら作り直さない)

// 横にも出す場面かどうか
function needsSideMenu() {
  const fighting = battle || fishing || (typeof war !== "undefined" && war);
  // タブレットの縦向きは、下の選択肢のほうが指に近いので、横には出さない
  if (document.body.classList.contains("touch") && window.innerHeight > window.innerWidth) return false;
  return !!fighting && isWindowOpen() && choicesBox.children.length > 0 && window.innerWidth >= SIDE_MIN_SCREEN;
}

// 下の欄のボタンを、横にうつす
function copyChoices() {
  const originals = Array.from(choicesBox.children);
  const signature = originals.map(function (b) { return b.textContent; }).join("|");
  if (signature !== sideShown) {
    sideShown = signature;
    sideMenu.innerHTML = "";
    for (const original of originals) {
      const button = document.createElement("button");
      for (const child of original.childNodes) button.appendChild(child.cloneNode(true));
      sideMenu.appendChild(button);
    }
  }
  // 押したときは、今ある下のボタンを押す。選んでいるボタンには、しるしを付ける
  originals.forEach(function (original, i) {
    const button = sideMenu.children[i];
    button.onclick = function () { original.click(); };
    button.classList.toggle("now", original === document.activeElement);
  });
}

// ゲーム画面の横に置く。場所が足りないときは、ゲーム画面を少し左によせる
function placeSideMenu() {
  const game = document.getElementById("game");
  document.body.classList.remove("side-on");
  if (window.innerWidth - game.getBoundingClientRect().right < SIDE_SPACE) {
    document.body.classList.add("side-on");
  }
  const rect = game.getBoundingClientRect();
  const top = Math.max(8, rect.top);
  let bottom = window.innerHeight - 8;
  // タブレットの横向きでは、右下のメニューボタンに重ならないようにする
  const controls = document.getElementById("side").getBoundingClientRect();
  if (controls.left >= rect.right && controls.top > top) bottom = controls.top - 8;
  sideMenu.style.left = (rect.right + 8) + "px";
  sideMenu.style.top = top + "px";
  sideMenu.style.width = Math.min(220, window.innerWidth - rect.right - 16) + "px";
  sideMenu.style.maxHeight = (bottom - top) + "px";
  sideMenu.style.height = document.body.classList.contains("touch") ? sideMenu.style.maxHeight : "";
}

function updateSideMenu() {
  if (!needsSideMenu()) {
    sideMenu.classList.add("hidden");
    document.body.classList.remove("side-on");
    return;
  }
  copyChoices();
  sideMenu.classList.remove("hidden");
  // 横に選択肢があるときは、技の一覧で戦いの画面をかくさない
  if (battle && windowBox.classList.contains("full")) windowBox.classList.remove("full");
  placeSideMenu();
}

// 選択肢が変わったとき・画面の大きさが変わったときに合わせる
new MutationObserver(updateSideMenu).observe(choicesBox, { childList: true, subtree: true });
new MutationObserver(updateSideMenu).observe(windowBox, { attributes: true, attributeFilter: ["class"] });
choicesBox.addEventListener("focusin", updateSideMenu);
window.addEventListener("resize", updateSideMenu);
setInterval(updateSideMenu, 250);
