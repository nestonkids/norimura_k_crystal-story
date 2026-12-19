// ===== タブレット・スマホ用の操作(見た目は duel-touch.css) =====

// 指で操作する端末なら、body に touch の目印を付ける
function useTouchLayout() {
  document.body.classList.add("touch");
}
if (window.matchMedia("(pointer: coarse)").matches) useTouchLayout();
window.addEventListener("touchstart", useTouchLayout, { once: true, passive: true });

document.querySelectorAll(".pad button").forEach(function (button) {
  const player = Number(button.parentElement.id.slice(3));  // pad0 → 0

  button.addEventListener("pointerdown", function (event) {
    // 指をすべらせて、となりのボタンへ移れるようにする
    if (button.hasPointerCapture && button.hasPointerCapture(event.pointerId)) button.releasePointerCapture(event.pointerId);
    button.classList.add("pressed");
    if (navigator.vibrate) navigator.vibrate(12);  // 押した手ごたえ(使える端末だけ)
  });
  button.addEventListener("pointerenter", function (event) {
    if (event.pointerType !== "touch" || button.dataset.key === "attack" || button.dataset.key === "ougi") return;
    button.classList.add("pressed");
    press(player, button.dataset.key, true);
  });
  for (const type of ["pointerup", "pointercancel", "pointerleave"]) {
    button.addEventListener(type, function () { button.classList.remove("pressed"); });
  }
});

// 画面をはなれた(ホームに戻った等)ときは、押しっぱなしにしない
window.addEventListener("blur", function () {
  fighters.forEach(function (f) {
    for (const key in f.keys) f.keys[key] = false;
  });
});
