// ===== よみがえりの呪文 =====
// いまの冒険を、ひらがなの呪文にする。呪文を入れると、べつのタブレットやパソコンでも続きから遊べる。
// メニューの「せってい」→「よみがえりの呪文」で聞いて、タイトルの「呪文で復活」で入れる。
//
// 呪文に入るもの: 場所・仲間・レベル・経験値・たね・お金・そうび・どうぐ・お守り・宝箱やぬし・仲間のモンスター
// 入らないもの  : ずかん・墨絵・どうぶつ・おうち・称号・おねがい・付けた名前

// 呪文に使う文字(64しゅるい)。1文字で、0か1が6個分
const SPELL_LETTERS = "あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわがぎぐげござじずぜぞだでどばびぶべぼぱぴ";
const SPELL_VERSION = 1;
const CHARM_IDS = ["power", "guard", "luck"];
const BONUS_IDS = ["hp", "mp", "atk", "def"];

// ----- 数を、0と1の列にする(大きい数ほど長くなる) -----
function spellWriter() {
  const bits = [];
  return {
    bits: bits,
    number: function (value) {
      value = Math.max(0, Math.floor(value || 0));
      do {
        const part = value % 16;
        value = Math.floor(value / 16);
        bits.push(value > 0 ? 1 : 0);  // まだ続きがあるか
        for (let i = 3; i >= 0; i--) bits.push((part >> i) & 1);
      } while (value > 0);
    }
  };
}

function spellReader(bits) {
  let at = 0;
  return function () {
    let value = 0;
    let scale = 1;
    let more = 1;
    while (more) {
      if (at + 5 > bits.length || scale > 1e12) throw new Error("短すぎる");
      more = bits[at++];
      let part = 0;
      for (let i = 0; i < 4; i++) part = part * 2 + bits[at++];
      value += part * scale;
      scale *= 16;
    }
    return value;
  };
}

// はい/いいえの並びは、「同じものが何個続くか」で短くする
function writeFlags(out, flags) {
  const runs = [];
  let current = false;
  let count = 0;
  for (const flag of flags) {
    if (flag !== current) {
      runs.push(count);
      current = flag;
      count = 0;
    }
    count++;
  }
  if (current) runs.push(count);  // 最後が「いいえ」なら、書かなくてよい
  out.number(runs.length);
  for (const run of runs) out.number(run);
}

function readFlags(read, length) {
  const flags = [];
  const runs = read();
  for (let i = 0; i < runs; i++) {
    const run = read();
    if (flags.length + run > length) throw new Error("長すぎる");
    for (let n = 0; n < run; n++) flags.push(i % 2 === 1);
  }
  while (flags.length < length) flags.push(false);
  return flags;
}

// 宝箱・ぬしなどの目印の一覧(地図の順)
function allThingKeys() {
  const keys = [];
  MAPS.forEach(function (map, mapIndex) {
    for (const thing of map.things) keys.push(thingKey(thing, mapIndex));
  });
  return keys;
}

// まちがいを見つけるための数。ゲームの種類ごとに変わる
function spellCheck(bits) {
  let sum = 2166136261;
  const text = SAVE_KEY + ":" + bits.join("");
  for (let i = 0; i < text.length; i++) sum = Math.imul(sum ^ text.charCodeAt(i), 16777619) >>> 0;
  return sum % 262144;  // 3文字分
}

// 文字を、まぜる(back なら、もとにもどす)
function spellMix(numbers, seed, back) {
  let key = seed + 7;
  return numbers.map(function (n) {
    key = (key * 75 + 74) % 65537;
    return back ? (n - (key % 64) + 64) % 64 : (n + key % 64) % 64;
  });
}

// ----- 呪文を作る -----
function makeSpell() {
  const out = spellWriter();
  const ids = Object.keys(MEMBERS);
  const items = Object.keys(ITEMS);
  out.number(SPELL_VERSION);
  out.number(game.map);
  out.number(game.x);
  out.number(game.y);
  out.number(game.gold);
  out.number(game.gear);
  out.number(game.round || 0);
  out.number(game.wins);
  out.number((game.afterUnlocked ? 1 : 0) + (game.fast ? 2 : 0) + (game.noTiming ? 4 : 0));
  out.number(game.level === undefined ? 1 : game.level);
  out.number(game.pet ? Object.keys(ENEMIES).indexOf(game.pet) + 1 : 0);
  for (const id of items) out.number(game.items[id]);
  for (const id of CHARM_IDS) out.number(game.charms && game.charms[id]);
  for (const list of [game.party, game.reserve]) {
    out.number(list.length);
    for (const member of list) {
      out.number(ids.indexOf(member.id));
      out.number(member.level);
      out.number(member.exp);
      for (const key of BONUS_IDS) out.number(member.bonus && member.bonus[key]);
    }
  }
  writeFlags(out, allThingKeys().map(function (key) { return !!game.done[key]; }));
  writeFlags(out, MAPS.map(function (map, i) { return !!game.visited[i]; }));

  // 6個ずつ、文字にする
  const numbers = [];
  for (let i = 0; i < out.bits.length; i += 6) {
    let n = 0;
    for (let k = 0; k < 6; k++) n = n * 2 + (out.bits[i + k] || 0);
    numbers.push(n);
  }
  const full = [];
  for (const n of numbers) for (let k = 5; k >= 0; k--) full.push((n >> k) & 1);
  const check = spellCheck(full);
  const head = [check >> 12, (check >> 6) % 64, check % 64];
  return head.concat(spellMix(numbers, check, false)).map(function (n) { return SPELL_LETTERS[n]; }).join("");
}

// ----- 呪文を読む(まちがっていたら null) -----
function readSpell(text) {
  // 空白や改行はとばす。カタカナで入れても大丈夫
  const clean = text.replace(/[\s、。・]/g, "").replace(/[ァ-ヶ]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0x60); });
  const numbers = Array.from(clean).map(function (c) { return SPELL_LETTERS.indexOf(c); });
  if (numbers.length < 4 || numbers.length > 2000 || numbers.includes(-1)) return null;
  const check = numbers[0] * 4096 + numbers[1] * 64 + numbers[2];
  const bits = [];
  for (const n of spellMix(numbers.slice(3), check, true)) for (let k = 5; k >= 0; k--) bits.push((n >> k) & 1);
  if (spellCheck(bits) !== check) return null;

  try {
    const read = spellReader(bits);
    const ids = Object.keys(MEMBERS);
    if (read() !== SPELL_VERSION) return null;
    const data = newGame();
    data.map = read();
    data.x = read();
    data.y = read();
    data.gold = read();
    data.gear = read();
    const round = read();
    if (round) data.round = round;
    data.wins = read();
    const marks = read();
    data.afterUnlocked = !!(marks & 1);
    data.fast = !!(marks & 2);
    data.noTiming = !!(marks & 4);
    data.level = read() % 3;
    const pet = read();
    data.pet = pet ? Object.keys(ENEMIES)[pet - 1] : null;
    for (const id of Object.keys(ITEMS)) data.items[id] = read();
    data.charms = {};
    for (const id of CHARM_IDS) data.charms[id] = read();
    for (const list of [data.party, data.reserve]) {
      list.length = 0;
      const count = read();
      if (count > ids.length) return null;
      for (let i = 0; i < count; i++) {
        const member = { id: ids[read()], level: read(), exp: read(), hp: 0, mp: 0 };
        for (const key of BONUS_IDS) {
          const bonus = read();
          if (bonus) {
            member.bonus = member.bonus || {};
            member.bonus[key] = bonus;
          }
        }
        if (!member.id) return null;
        list.push(member);
      }
    }
    const keys = allThingKeys();
    readFlags(read, keys.length).forEach(function (flag, i) { if (flag) data.done[keys[i]] = true; });
    readFlags(read, MAPS.length).forEach(function (flag, i) { if (flag) data.visited[i] = true; });
    if (!MAPS[data.map] || !data.party.length) return null;
    return data;
  } catch (error) {
    return null;
  }
}

// ----- 呪文を聞く画面 -----
function showSpell() {
  const spell = makeSpell();
  // 読みやすいように、5文字ずつに区切る
  const groups = spell.match(/.{1,5}/g);
  const back = function () { closeWindow(); openMenu(); };
  showWindow("", [
    { label: "もどる", action: back },
    { label: "コピーする", action: function () {
      const done = function (word) { choicesBox.lastChild.textContent = word; };
      if (!navigator.clipboard) { done("コピーできないので、書き写してね"); return; }
      navigator.clipboard.writeText(spell).then(function () { done("コピーしたよ！"); },
        function () { done("コピーできないので、書き写してね"); });
    } }
  ], back);
  windowBox.classList.add("full");
  messageBox.innerHTML = "<h2>よみがえりの呪文(" + spell.length + "文字)</h2>" +
    '<div class="card spell">' + groups.map(function (g) { return "<span>" + g + "</span>"; }).join(" ") + "</div>" +
    "<p>書き写すか、コピーして、大切にしまってね。<br>タイトルの「呪文で復活」で入れると、ここから続けられるよ。<br>(ずかん・墨絵・どうぶつ・おうち・称号・名前は、呪文に入らないよ)</p>";
}

// ----- 呪文を入れる画面 -----
function askSpell(notice) {
  const input = document.createElement("input");
  input.id = "name-input";
  input.className = "spell-input";
  input.placeholder = "ここに呪文を入れる";

  showWindow(notice || "よみがえりの呪文を入れてね。\n(空白は、あっても無くても大丈夫)", [
    { label: "復活する", action: function () {
      const data = readSpell(input.value);
      if (!data) {
        const typed = input.value;
        askSpell("呪文がちがうようじゃ……。\nもう一度、たしかめておくれ。");
        choicesBox.querySelector("input").value = typed;
        return;
      }
      if (loadGame()) {
        showWindow("今の記録を、呪文の冒険で上書きする。\nよいかな？", [
          { label: "やめる", action: showTitle },
          { label: "上書きして復活", action: function () { reviveGame(data); } }
        ], showTitle);
      } else {
        reviveGame(data);
      }
    } },
    { label: "もどる", action: showTitle }
  ], showTitle);
  choicesBox.prepend(input);
  if (!isTouchScreen()) input.focus();
}

function reviveGame(data) {
  game = data;
  // 前の記録の、付けた名前は残す
  const old = loadGame();
  if (old) game.names = old.names;
  applyNames();
  // 体力は、満タンで復活する
  for (const member of game.party.concat(game.reserve)) {
    member.hp = maxHp(member);
    member.mp = maxMp(member);
  }
  // 別の世界にいたときは、村にもどる
  if (MAPS[game.map].world) {
    game.map = 0;
    game.x = 3;
    game.y = 6;
  }
  saveGame();
  updateStatus();
  playMusic(MAPS[game.map].music);
  playEffect("level");
  say("おお、よみがえったか！\n冒険の続きを、楽しむがよい。");
}
