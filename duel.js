// ===== 侍の一騎打ち(リアルタイムの剣の勝負) =====
// 近づいて「きる」と一本。相手は「ふせぐ」で止められる。先に3本とったほうの勝ち。
// (絵は duelart.js、音は duelsound.js)

const canvas = document.getElementById("screen");
const ctx = canvas.getContext("2d");
canvas.width = 960;   // こまかく、きれいにかく
canvas.height = 640;

const WIN_POINTS = 3;    // 勝ちに必要な本数
const SPEED = 130;       // 1秒で進む長さ
const REACH = 92;        // 刀がとどく長さ
const CLOSEST = 46;      // これ以上は近づけない
const PARRY_TIME = 0.16; // 当たる前、この間に構えると「はじき」になる
const POISE = 3;         // ふせげる回数(時間がたつと、もどる)

// コンピュータの強さ(react=気づくまでの秒、guard=ふせぐ確率、wait=切るまでの間、punish=すきをねらう確率)
const LEVELS = [
  { react: 0.24, guard: 0.15, wait: 1.8, punish: 0.05, chain: 0.03, tsuki: 0.02, kasumi: 0,   push: 4, ougi: false },
  { react: 0.16, guard: 0.45, wait: 1.0, punish: 0.4,  chain: 0.25, tsuki: 0.02, kasumi: 1.8, push: 6, ougi: false },
  { react: 0.09, guard: 0.85, wait: 0.4, punish: 0.95, chain: 0.57, tsuki: 0.02, kasumi: 2.9, push: 8, ougi: true }
];

// いま戦っているコンピュータの性格
function style() {
  if (mode === "shogun") return SHOGUN;  // duelshogun.js
  return mode === "rush" ? FOES[stage] : LEVELS[mode];
}

let mode = null;       // null=まだ始めていない / 0,1,2=ひとり / "rush"=勝ち抜き戦 / "two"=ふたり
let fighters = [];
let pause = 0;         // 一本のあとの、ひと休み(秒)
let message = "遊び方を選んでね";
let particles = [];    // 火花と土けむり
let hitStop = 0;       // 当たった瞬間に、時が止まる秒
let slow = 0;          // ゆっくりになる残り秒
let shake = 0;         // 画面のゆれ
let flash = 0;         // 白い光
let lock = null;       // つばぜり合い中の情報
let cut = null;        // 一本の演出(duelcuts.js)
let view = { x: 240, zoom: 1 };  // 画面の寄り
let callStep = 0;      // 「いざ、尋常に」の進み具合
let callTime = 0;      // 言葉を出しておく残り秒
let winner = null;

// ----- 真剣勝負(一太刀で決まる、はりつめた勝負) -----
let serious = false;   // 真剣勝負かどうか
let endTime = 0;       // 勝負がついてからの時間(秒)
let beatTime = 0;      // 次の心臓の音まで(秒)

function goal() { return serious ? 1 : mode === "rush" ? 2 : WIN_POINTS; }

// ----- 殺陣の型 -----
// windup=構えの秒、recover=切ったあとの秒、reach=とどく長さ、power=ふせいだ相手の構えをくずす力
// ready=構えの [手の前後, 手の高さ, 刀の前後, 刀の上下]、after=切ったあとの形(前が+、上が-)
const FORMS = {
  kesa:     { name: "袈裟斬り", windup: 0.26, recover: 0.38, reach: REACH, power: 1, ready: [-2, -96, -34, -30], after: [16, -58, 52, 18] },
  gyaku:    { name: "逆袈裟",   windup: 0.2,  recover: 0.38, reach: REACH, power: 1, ready: [-6, -44, -34, 22],  after: [16, -72, 40, -44] },
  karatake: { name: "唐竹割り", windup: 0.32, recover: 0.5,  reach: REACH, power: 2, ready: [0, -112, -10, -46], after: [26, -56, 38, 44] },
  tsuki:    { name: "突き",     windup: 0.3,  recover: 0.48, reach: 114,   power: 1, ready: [-10, -62, 44, -2],  after: [40, -64, 58, 0] },
  dou:      { name: "引き胴",   windup: 0.2,  recover: 0.4,  reach: 88,    power: 1, ready: [-12, -56, -46, 2],  after: [22, -52, 56, -2] }
};
Object.assign(FORMS, {
  nidan:     { name: "二段突き", windup: 0.18, recover: 0.4,  reach: 114, power: 1 },
  sandan:    { name: "三段突き", windup: 0.2,  recover: 0.55, reach: 122, power: 2 },
  ichimonji: { name: "横一文字", windup: 0.22, recover: 0.4,  reach: 100, power: 1 },
  tsubame:   { name: "燕返し",   windup: 0.16, recover: 0.52, reach: 100, power: 2 },
  nuki:      { name: "抜き胴",   windup: 0.18, recover: 0.45, reach: 84,  power: 1 },
  issen:     { name: "居合一閃", windup: 0.14, recover: 0.5,  reach: 112, power: 2 }
});

// ----- 霞の構え:「ふせぐ」を長く押すと構えに入り、「きる」で霞斬り -----
const KASUMI_TIME = 0.7;  // 構えに入るまでの秒
FORMS.kasumi = { name: "霞斬り", windup: 0.17, recover: 0.5, reach: 112, power: 1 };

function isKasumi(f) {
  return f.state === "ready" && f.guardTime >= KASUMI_TIME;
}

// 続けて「きる」を押すと出る型(最初の型によって変わる)
const CHAINS = {
  kasumi: ["gyaku", "karatake"],
  kesa:  ["gyaku", "karatake"],
  tsuki: ["nidan", "sandan"],
  dou:   ["ichimonji", "tsubame"],
  nuki:  ["gyaku", "karatake"],
  issen: ["gyaku", "karatake"]
};

// ----- 奥義:気合がたまると出せる大技。ふつうには、ふせげない -----
// 止め方は3つ:構えている間に切る / 当たる直前にふせいで「はじく」 / とどかない所まで下がる
FORMS.ougi = { name: "奥義・天翔一閃", windup: 0.6, recover: 0.6, reach: 190, power: 9 };
CHAINS.ougi = [];

// 気合のたまる量(100で満タン)
const KI = {
  second: 5,   // 戦っているだけで、1秒ごと
  swing: 5,    // 刀をふる
  block: 18,   // ふせいだ・ふせがれた
  parry: 60,   // はじいた
  mikiri: 50,  // 見切った
  lock: 40,    // つばぜり合いに勝った
  point: 20,   // 一本とった
  lost: 50,    // 一本とられた
  serious: 50  // 真剣勝負は短いので、はじめから少したまっている
};

function addKi(f, amount) {
  amount *= f.sword.ki;
  if (f.ki < 100 && f.ki + amount >= 100) SOUND.drum();  // たまった合図
  f.ki = Math.min(100, f.ki + amount);
}

// ----- どの型が出るか -----
// 押している方向(1=前 / -1=後ろ / 0=なし)
function direction(f) {
  return ((f.keys.right ? 1 : 0) - (f.keys.left ? 1 : 0)) * f.face;
}

// 続けて切るとき:前か後ろを押していると、別の型になる
const BRANCH = [
  { "1": "kiriage", "-1": "suisha" },        // 2太刀目
  { "1": "kabutowari", "-1": "tsukikage" }   // 3太刀目
];
function nextForm(f) {
  return BRANCH[f.chain][direction(f)] || CHAINS[f.opener][f.chain];
}

// 最初の一太刀
function openerFor(f, foe) {
  const way = direction(f);
  if (foe.state === "stun" && foe.stunBy === "parry") return "ryubi";    // はじいた相手に
  if (foe.state === "stun" && foe.stunBy === "lock") return "kuzushi";   // 押し勝った相手に
  if (f.gonosen > 0) return "gonosen";                                   // 見切ったすぐあと
  if (f.guardTime > 0) {                                                 // ふせぎながら
    if (way === 1) return "kagenuki";
    if (way === -1) return "makiuchi";
    return f.guardTime >= KASUMI_TIME ? "kasumi" : "nuki";
  }
  if (foe.state === "stun") return "issen";
  return way === 1 ? "tsuki" : way === -1 ? "dou" : "kesa";
}

// 型を出し始める
function startAttack(f, form) {
  f.form = form;
  f.state = "windup";
  f.timer = FORMS[form].windup * f.sword.windup * (serious ? 0.85 : 1) * (f.cheat ? f.cheat.windup : 1);
  f.queued = false;
  f.willChain = undefined;
  SOUND.ready();
}

// ----- 侍 -----
function newFighter(side, color, shade) {
  return {
    side: side,          // 0=左 / 1=右
    color: color,
    shade: shade,        // 着物のかげの色
    moving: false,       // 歩いているか
    hasty: false,        // 合図の前に、きろうとしたか
    face: side === 0 ? 1 : -1,
    x: side === 0 ? 150 : 330,
    points: 0,
    keys: { left: false, right: false, guard: false, attack: false, ougi: false },
    ki: 0,               // 気合(100で奥義)
    state: "ready",      // ready / windup / recover / stun
    form: "kesa",        // いま出している型
    opener: "kesa",      // 最初に出した型
    chain: 0,            // 何回続けて切ったか
    queued: false,       // 次の型を予約したか
    timer: 0,
    guardTime: 0,        // ふせぎ始めてからの時間(ふせいでいないときは 0)
    poise: POISE,
    brain: { think: 0, seen: 0, wantGuard: false, step: 0 }
  };
}

function start(newMode) {
  mode = newMode;
  stats = { parry: 0, mikiri: 0, ougi: 0 };
  banner = null;
  fighters = [newFighter(0, "#c8403a", "#8c2428"), newFighter(1, "#3a62c0", "#243c84")];
  // 名刀を持たせる(duelsword.js)
  fighters.forEach(function (f, i) {
    f.sword = swordFor(i);
    f.poise = poiseMax(f);
  });
  winner = null;
  if (serious) fighters.forEach(function (f) { f.ki = KI.serious; });
  particles = [];
  lock = null;
  cut = null;
  hitStop = slow = shake = flash = 0;
  view = { x: 240, zoom: 1 };
  callStep = 0;
  setWind(serious);
  SOUND.drum();
  endTime = 0;
  beatTime = 0;
  // 真剣勝負は、にらみ合いの長さが毎回ちがう
  pause = serious ? 2 + Math.random() * 1.5 : 1;
  message = serious ? "" : "はじめ！";
  document.getElementById("pad1").classList.toggle("hidden", mode !== "two");
}

// 一本のあと、もとの位置にもどる
function resetPlaces() {
  fighters.forEach(function (f, i) {
    Object.assign(f, { x: i === 0 ? 150 : 330, state: "ready", timer: 0, guardTime: 0, gonosen: 0, poise: poiseMax(f), chain: 0, queued: false, moving: false, hasty: false, trail: [] });
  });
}

// ふせげる回数の上限(刀で変わる)
function poiseMax(f) {
  return POISE + f.sword.poise;
}

function isGuarding(f) {
  return f.guardTime > 0;
}

// ----- コンピュータの考え方 -----
function think(cpu, foe, dt) {
  const level = style();
  const brain = cpu.brain;
  const distance = Math.abs(cpu.x - foe.x);
  const near = REACH + cpu.sword.reach;                  // 自分の刀がとどく長さ
  const kasumiReach = FORMS.kasumi.reach + cpu.sword.reach;
  cpu.keys = { left: false, right: false, guard: false, attack: false, ougi: false };

  // 強いほど、型を続けて出す
  if (cpu.state === "windup") {
    if (cpu.willChain === undefined) {
      cpu.willChain = Math.random() < level.chain;
      cpu.branch = [0, 0, 1, -1][Math.floor(Math.random() * 4)];  // 前・後ろ・そのまま
    }
    if (cpu.willChain) cpu.keys.attack = true;
    return;
  }

  // 次の型を予約しているときは、選んだ方向を押しておく
  if (cpu.state === "recover" && cpu.queued) {
    if (cpu.branch) cpu.keys[cpu.branch * cpu.face > 0 ? "right" : "left"] = true;
    return;
  }

  // 相手の奥義には:近ければ先に切る。そうでなければ、下がるか、直前にはじく
  if (foe.state === "windup" && foe.form === "ougi") {
    if (distance <= near) cpu.keys.attack = true;
    else if (foe.timer < 0.12 && Math.random() < level.guard) cpu.keys.guard = true;
    else if (level.guard > 0.5) cpu.keys.right = true;
    return;
  }
  // 気合がたまったら、ときどき奥義
  if (level.ougi && cpu.ki >= 100 && distance > 90 && distance < 180 && Math.random() < dt * 1.5) {
    cpu.keys.ougi = true;
    return;
  }

  // 相手が構えたのを見たら、少し遅れて、ふせぐか決める
  if (foe.state === "windup" && distance < FORMS[foe.form].reach + foe.sword.reach + 10) {
    if (brain.seen === 0) {
      brain.wantGuard = Math.random() < level.guard;
      brain.wantParry = Math.random() < (level.parry || 0);
      brain.wantDodge = Math.random() < level.guard * 0.5;
    }
    brain.seen += dt;
    if (brain.wantGuard && brain.wantParry && foe.timer > 0.12) return;
    if (brain.wantGuard && brain.seen >= level.react) {
      cpu.keys.guard = true;
      // 空ぶりしそうな遠さなら、抜き胴で返す
      if (cpu.guardTime > 0 && distance <= FORMS.nuki.reach + cpu.sword.reach && foe.form === "karatake" && Math.random() < level.punish * 0.2) cpu.keys.attack = true;
      return;
    }
    if (!brain.wantGuard && brain.wantDodge) cpu.keys.right = true;  // ときどき、下がってよける
    return;
  }
  brain.seen = 0;

  brain.think -= dt;
  const open = foe.state === "stun" || foe.state === "recover";
  if (level.kasumi > 0) {
    // 霞斬りがとどくぎりぎりの所で、ときどき構える
    if (!(brain.kasumi > 0) && !open && distance > 88 && distance <= kasumiReach - 4 && Math.random() < dt * level.kasumi) brain.kasumi = 1.2;
    if (brain.kasumi > 0) {
      brain.kasumi -= dt;
      cpu.keys.guard = true;
      // 構えが決まって、相手がとどく所に来たら、霞斬り
      if (cpu.guardTime >= KASUMI_TIME && distance <= kasumiReach - 4) {
        cpu.keys.attack = true;
        brain.kasumi = 0;
      }
      return;
    }
  }
  // すきを見つけるたびに、ねらうかどうかを1回だけ決める
  if (!open) brain.punish = null;
  else if (brain.punish === null || brain.punish === undefined) brain.punish = Math.random() < level.punish;
  if (open && brain.punish) {
    if (distance < near) cpu.keys.attack = true;  // すきを、ねらう
    else cpu.keys.left = true;
    return;
  }
  if (brain.think <= 0) {
    if (distance < near - 6) {
      cpu.keys.attack = true;
      brain.think = level.wait * (0.6 + Math.random());
      brain.step = Math.random() < 0.5 ? 1 : -1;
    } else if (distance < FORMS.tsuki.reach + cpu.sword.reach - 4 && Math.random() < level.tsuki) {
      cpu.keys.left = true;    // 少し遠くから、突き
      cpu.keys.attack = true;
      brain.think = level.wait;
    } else {
      cpu.keys.left = true;
    }
  } else if (distance > near + 24) {
    cpu.keys.left = true;
  } else if (distance < near) {
    cpu.keys[brain.step > 0 ? "right" : "left"] = true;  // 間合いをはかる
  }
}

// ----- 時間を進める -----
// ----- 始まる前の、にらみ合い -----
function waitStart(dt) {
  pause -= dt;
  // 真剣勝負は「いざ」「尋常に」「勝負！」と進む
  if (serious) {
    if (callStep === 0 && pause < 1.9) {
      callStep = 1;
      message = "いざ";
      SOUND.drum();
    } else if (callStep === 1 && pause < 1.1) {
      callStep = 2;
      message = "尋常に";
      SOUND.drum();
    } else if (callStep === 2 && pause < 0.45) {
      message = "";  // しん、と静まる
    }
    // 合図の前に「きる」を押すと、始まってすぐ、すきができる
    fighters.forEach(function (f, i) {
      if (!f.keys.attack) return;
      f.keys.attack = false;
      if (!f.hasty) message = shortName(i) + "、はやまった！";
      f.hasty = true;
    });
  }
  if (pause > 0) return;
  const hasty = fighters.map(function (f) { return f.hasty; });
  resetPlaces();
  // 義輝は、一本ごとに名刀を持ちかえる
  if (mode === "shogun" && fighters[0].points + fighters[1].points > 0) changeShogunSword();
  message = serious ? "勝負！" : "";
  callTime = serious ? 0.6 : 0;
  if (serious) SOUND.drum();
  fighters.forEach(function (f, i) {
    f.keys.attack = false;
    f.keys.ougi = false;
    if (hasty[i]) {
      f.state = "stun";
      f.stunBy = "break";
      f.timer = 0.7;
    }
  });
}

// ----- つばぜり合い:「きる」を多く押したほうが、押し勝つ -----
const LOCK_TIME = 1.6;

function startLock() {
  lock = { time: LOCK_TIME, power: [0, 0], cpu: 0 };
  fighters.forEach(function (f) {
    f.state = "ready";
    f.queued = false;
    f.keys.attack = false;
    f.guardTime = 0;
  });
  const middle = (fighters[0].x + fighters[1].x) / 2;
  fighters[0].x = middle - 30;
  fighters[1].x = middle + 30;
  SOUND.clang();
  shake = 0.3;
  sparks(middle, 196, 22);
}

function pushLock(dt) {
  fighters.forEach(function (f, i) {
    if (i === 1 && mode !== "two") {
      lock.cpu += dt * style().push;
      while (lock.cpu >= 1) {
        lock.cpu -= 1;
        lock.power[1]++;
      }
    } else if (f.keys.attack) {
      f.keys.attack = false;
      lock.power[i]++;
      sparks((fighters[0].x + fighters[1].x) / 2, 196, 4);
    }
  });
  shake = Math.max(shake, 0.08);
  lock.time -= dt;
  if (lock.time > 0) return;

  const difference = lock.power[0] - lock.power[1];
  lock = null;
  SOUND.clang();
  fighters.forEach(function (f) { f.x = Math.max(40, Math.min(440, f.x - f.face * 26)); });
  if (difference !== 0) {
    const loser = fighters[difference > 0 ? 1 : 0];
    loser.state = "stun";
    loser.stunBy = "lock";
    loser.timer = 0.8;
    message = shortName(difference > 0 ? 0 : 1) + "が、押し勝った！";
    addKi(fighters[difference > 0 ? 0 : 1], KI.lock);
    callTime = 0.7;
  }
}

// ----- 火花・土けむり・画面の寄り -----
function sparks(x, y, count) {
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 80 + Math.random() * 220;
    particles.push({ kind: "spark", x: x, y: y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 60, life: 0.45, max: 0.45 });
  }
}

function dust(x) {
  for (let i = 0; i < 4; i++) {
    particles.push({ kind: "dust", x: x + (Math.random() - 0.5) * 30, y: GROUND, vx: (Math.random() - 0.5) * 50, vy: -Math.random() * 25, life: 0.5, max: 0.5 });
  }
}

function moveParticles(dt) {
  for (const p of particles) {
    p.life -= dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (p.kind === "spark") p.vy += 420 * dt;
  }
  particles = particles.filter(function (p) { return p.life > 0; });
  // 出ている言葉は、少したつと消える
  if (callTime > 0) {
    callTime -= dt;
    if (callTime <= 0 && winner === null && pause <= 0) message = "";
  }
}

function moveView(dt) {
  const distance = Math.abs(fighters[0].x - fighters[1].x);
  const near = Math.max(0, Math.min(1, (190 - distance) / 130));
  const goalZoom = 1 + near * (serious ? 0.3 : 0.16) + (lock ? 0.12 : 0) + (winner !== null ? 0.12 : 0);
  const goalX = (fighters[0].x + fighters[1].x) / 2;
  const t = 1 - Math.exp(-4 * dt);
  view.zoom += (goalZoom - view.zoom) * t;
  view.x += (goalX - view.x) * t;
}

function update(dt) {
  if (mode === null) return;
  flash = Math.max(0, flash - dt * 3);
  shake = Math.max(0, shake - dt * 1.6);
  if (cut) cut.age += dt;  // 時が止まっていても、演出は進む
  if (banner) {
    banner.time -= dt;
    if (banner.time <= 0) banner = null;
  }
  // 当たった瞬間は、時が止まる
  if (hitStop > 0) {
    hitStop -= dt;
    return;
  }
  if (slow > 0) {
    slow -= dt;
    dt *= 0.35;
  }
  moveParticles(dt);
  moveView(dt);
  fighters.forEach(function (f) { animate(f, dt); });

  if (winner !== null) {
    endTime += dt;
    if (endTime > 2.4) showMenu(true);
    return;
  }
  // 真剣勝負では、心臓の音がひびく(近いほど速い)
  if (serious) {
    beatTime -= dt;
    if (beatTime <= 0) {
      SOUND.heart();
      beatTime = 0.45 + Math.abs(fighters[0].x - fighters[1].x) / 400;
    }
  }
  if (pause > 0) {
    waitStart(dt);
    return;
  }
  if (lock) {
    pushLock(dt);
    return;
  }
  if (mode !== "two") think(fighters[1], fighters[0], dt);

  fighters.forEach(function (f, i) {
    const foe = fighters[1 - i];
    if (!serious) f.poise = Math.min(poiseMax(f), f.poise + dt / 3);  // 真剣勝負では、もどらない
    if (f.form !== "ougi" || f.state === "ready") addKi(f, (f.cheat ? f.cheat.ki : KI.second) * dt);
    f.gonosen = Math.max(0, (f.gonosen || 0) - dt);
    // 切っている間に、もう一度押すと、次の型を予約する
    if ((f.state === "windup" || f.state === "recover") && f.keys.attack) {
      f.queued = true;
      f.keys.attack = false;
    }
    if (f.state === "stun" || f.state === "recover") {
      f.guardTime = 0;
      f.timer -= dt;
      if (f.state === "stun") f.queued = false;
      if (f.state === "recover" && f.queued && f.chain < CHAINS[f.opener].length && f.timer <= FORMS[f.form].recover * f.sword.recover - 0.14) {
        startAttack(f, nextForm(f));
        f.chain++;
      } else if (f.timer <= 0) {
        f.state = "ready";
      }
      return;
    }
    if (f.state === "windup") {
      f.timer -= dt;
      return;
    }
    // 自由に動けるとき
    f.chain = 0;
    f.queued = false;
    f.guardTime = f.keys.guard ? f.guardTime + dt : 0;
    f.moving = false;
    // 気合がたまっていれば、奥義
    if (f.keys.ougi) {
      f.keys.ougi = false;
      if (f.ki >= 100) {
        f.ki = 0;
        f.guardTime = 0;
        f.opener = "ougi";
        if (i === 0) stats.ougi++;
        startAttack(f, "ougi");
        SOUND.drum();
        return;
      }
    }
    // ふせぎながら「きる」と、抜き胴
    if (f.guardTime > 0 && f.keys.attack) {
      f.keys.attack = false;
      f.opener = openerFor(f, foe);
      f.gonosen = 0;
      f.guardTime = 0;
      startAttack(f, f.opener);
      return;
    }
    if (f.guardTime > 0) return;  // ふせいでいる間は、動けない
    const move = (f.keys.right ? 1 : 0) - (f.keys.left ? 1 : 0);
    let x = Math.max(40, Math.min(440, f.x + move * SPEED * (f.cheat ? f.cheat.speed : 1) * dt));
    // 相手を通りぬけない
    x = f.side === 0 ? Math.min(x, foe.x - CLOSEST) : Math.max(x, foe.x + CLOSEST);
    f.moving = x !== f.x;
    if (f.moving) {
      f.stride = (f.stride || 0) + dt;
      if (f.stride > 0.24) {
        f.stride = 0;
        SOUND.step();
        dust(f.x - f.face * 12);
      }
    }
    f.x = x;
    if (f.keys.attack) {
      f.keys.attack = false;
      // 出し方で型が変わる(openerFor)
      f.opener = openerFor(f, foe);
      f.gonosen = 0;
      startAttack(f, f.opener);
    }
  });

  strike();
}

// ----- 刀が当たるかどうか -----
function strike() {
  const [a, b] = fighters;
  // 2人がほぼ同時に切ると、刀がぶつかって、つばぜり合いになる
  if (a.state === "windup" && b.state === "windup" && a.form !== "ougi" && b.form !== "ougi" && Math.min(a.timer, b.timer) <= 0 &&
      Math.abs(a.timer - b.timer) < 0.09 && Math.abs(a.x - b.x) <= REACH) {
    startLock();
    return;
  }
  for (let i = 0; i < 2; i++) {
    const f = fighters[i];
    const foe = fighters[1 - i];
    if (f.state !== "windup" || f.timer > 0) continue;
    const form = FORMS[f.form];
    const distance = Math.abs(f.x - foe.x);
    const reach = form.reach + f.sword.reach;
    f.state = "recover";
    f.timer = form.recover * f.sword.recover * (f.cheat ? f.cheat.recover : 1);
    SOUND.slash();
    if (f.form !== "ougi") addKi(f, KI.swing);
    // 突きは、ふみこむ。引き胴は、切ってから、さっと下がる
    if (f.form === "dou" || f.form === "suisha" || f.form === "tsukikage") f.x = Math.max(40, Math.min(440, f.x - f.face * 34));
    dust(f.x);
    if (distance > reach) {
      // ぎりぎりで下がってかわすと「見切り」。相手のすきが長くなる
      const backing = foe.side === 0 ? foe.keys.left : foe.keys.right;
      if (backing && distance <= reach + 24) {
        f.timer += 0.3;
        slow = 0.45;
        message = "見切った！";
        addKi(foe, KI.mikiri);
        foe.gonosen = 0.6;
        if (foe.side === 0) stats.mikiri++;
        callTime = 0.5;
      }
      continue;
    }

    const contact = foe.x + foe.face * 24;
    // 義輝(cheat)は、どんなときでも、とどく太刀をかならずはじく(だから一本もとれない)
    if (foe.cheat) {
      foe.state = "ready";
      foe.guardTime = 0.01;
    }
    // 奥義は、相手の前まで一気に飛びこむ
    if (f.form === "ougi") f.x = Math.max(40, Math.min(440, foe.x - f.face * CLOSEST));
    if (!isGuarding(foe) || (f.form === "ougi" && foe.guardTime > PARRY_TIME * foe.sword.parry)) {
      givePoint(i);
      return;
    }
    if (foe.guardTime <= PARRY_TIME * foe.sword.parry) {
      f.state = "stun";
      f.stunBy = "parry";
      f.timer = 0.9;
      addKi(foe, KI.parry);
      if (foe.side === 0) stats.parry++;
      SOUND.clang();
      sparks(contact, 196, 26);
      hitStop = 0.12;
      slow = 0.4;
      flash = 0.35;
      shake = 0.4;
      message = "はじいた！";
      callTime = 0.6;
    } else {
      if (!foe.cheat) foe.poise -= form.power + f.sword.power;  // 義輝の構えは、くずれない
      addKi(f, KI.block);
      addKi(foe, KI.block);
      SOUND.clang();
      sparks(contact, 196, 10 * form.power);
      hitStop = 0.06;
      shake = 0.18 * form.power;
      foe.x = Math.max(40, Math.min(440, foe.x - foe.face * 14));
      if (foe.poise < 1) {
        foe.state = "stun";
        foe.stunBy = "break";
        foe.timer = 1;
        foe.poise = poiseMax(foe);
        SOUND.drum();
        message = "構えがくずれた！";
        callTime = 0.7;
      }
    }
  }
}

function givePoint(i) {
  const f = fighters[i];
  const foe = fighters[1 - i];
  const name = shortName(i);
  f.points++;
  // 奥義で一本とったときは、とった側にはたまらない
  if (f.form !== "ougi") addKi(f, KI.point);
  addKi(foe, KI.lost);  // とられたほうは、たくさんたまる
  foe.state = "stun";
  foe.stunBy = "hit";
  foe.timer = 2;
  SOUND.hit();
  // 型ごとの演出と音
  cut = { form: f.form, x: foe.x, d: f.face, age: 0 };
  CUTS[f.form].sound();
  flash = f.form === "issen" ? 0 : 0.9;
  shake = 0.6;
  callTime = 0;
  if (f.points >= goal()) {
    winner = i;
    endTime = 0;
    hitStop = 0.6;
    setWind(false);
    message = (serious ? "勝負あり！　" : "") + (mode === "rush" ? name : name + "の侍") + "の勝ち！";
    payKoban();
    endMatch();
    endShogun();
  } else {
    hitStop = 0.25;
    slow = 0.5;
    message = name + "、一本！";
    pause = 1.3;
    callStep = 2;
  }
}

// ----- 操作 -----
function press(player, key, down) {
  const f = fighters[player];
  if (!f || (player === 1 && mode !== "two")) return;
  f.keys[key] = down;
}

const KEY_TABLE = {
  a: [0, "left"], d: [0, "right"], f: [0, "attack"], g: [0, "guard"], h: [0, "ougi"],
  arrowleft: [1, "left"], arrowright: [1, "right"], k: [1, "attack"], l: [1, "guard"], ";": [1, "ougi"]
};
function onKey(event, down) {
  let key = event.key.toLowerCase();
  // ひとりのときは、矢印キーでも赤の侍を動かせる
  const entry = KEY_TABLE[key];
  if (!entry) return;
  event.preventDefault();
  const player = mode !== "two" && key.startsWith("arrow") ? 0 : entry[0];
  if (down && event.repeat && (entry[1] === "attack" || entry[1] === "ougi")) return;
  press(player, entry[1], down);
}
document.addEventListener("keydown", function (event) { onKey(event, true); });
document.addEventListener("keyup", function (event) { onKey(event, false); });

[0, 1].forEach(function (player) {
  document.querySelectorAll("#pad" + player + " button").forEach(function (button) {
    button.addEventListener("pointerdown", function (event) {
      event.preventDefault();
      press(player, button.dataset.key, true);
    });
    for (const type of ["pointerup", "pointercancel", "pointerleave"]) {
      button.addEventListener(type, function () {
        // 「きる」と「奥義」は、押した瞬間だけでよいので、はなしても消さない
        if (button.dataset.key !== "attack" && button.dataset.key !== "ougi") press(player, button.dataset.key, false);
      });
    }
  });
});
document.addEventListener("contextmenu", function (event) { event.preventDefault(); });

// 真剣勝負の切りかえ
const seriousButton = document.getElementById("serious");
seriousButton.addEventListener("click", function () {
  seriousButton.blur();
  serious = !serious;
  seriousButton.textContent = "真剣勝負：" + (serious ? "する（一太刀で決着）" : "しない（3本勝負）");
});

// 遊び方のボタンを出す / かくす(勝負中は「やめる」だけ)
function showMenu(show) {
  // 勝負中は、指で操作しやすい画面にする(duel-touch.css)
  document.body.classList.toggle("playing", !show);
  document.getElementById("duel").classList.toggle("two-players", mode === "two");
  if (!show) window.scrollTo(0, 0);
  document.getElementById("menu").classList.toggle("hidden", !show);
  document.getElementById("quit").classList.toggle("hidden", show);
  // 名刀屋は、勝負していないときだけ
  document.getElementById("armory").classList.toggle("hidden", !show);
  document.getElementById("next").classList.toggle("hidden", !show || mode !== "rush" || winner === null);
}

document.querySelectorAll("#menu button[data-mode]").forEach(function (button) {
  button.addEventListener("click", function () {
    button.blur();
    start(button.dataset.mode === "two" ? "two" : Number(button.dataset.mode));
    showMenu(false);
  });
});

// 全画面(使えない端末では、ボタンを出さない)
const fullButton = document.getElementById("full");
const page = document.getElementById("duel");
if (!page.requestFullscreen) fullButton.remove();
else fullButton.addEventListener("click", function () {
  fullButton.blur();
  if (document.fullscreenElement) document.exitFullscreen();
  else page.requestFullscreen();
});

// ----- くり返し -----
let last = performance.now();
function loop(now) {
  requestAnimationFrame(loop);
  update(Math.min(0.05, Math.max(0, (now - last) / 1000)));
  last = now;
  draw(now / 1000);
  // 奥義が出せるときは、ボタンを光らせる
  [0, 1].forEach(function (i) {
    const f = fighters[i];
    document.querySelector("#pad" + i + " .ougi").classList.toggle("full", !!f && f.ki >= 100);
  });
}
requestAnimationFrame(loop);
