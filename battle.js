// ===== 戦闘のプログラム =====

// 少し待つ(戦いのようすを1つずつ見せるため)
function wait(ms) {
  return new Promise(function (resolve) {
    setTimeout(resolve, game && game.fast ? ms * 0.45 : ms);
  });
}

// 戦いの出来事を表示して、少し待つ(この間はボタンを出さない)
async function tell(text, ms) {
  showWindow(text, []);
  await wait(ms || 800);
}

// ----- 戦闘をはじめる -----

// くさむらの戦い。仲間の人数まで(多くて3体)、敵がいっしょに出てくる
function startRandomBattle() {
  const list = MAPS[game.map].enemies;
  const count = 1 + Math.floor(Math.random() * Math.min(3, game.party.length));
  const ids = [];
  for (let i = 0; i < count; i++) {
    ids.push(list[Math.floor(Math.random() * list.length)]);
  }
  startBattle(ids);
}

// tower は「ちょうせんのとう」の戦いのときだけ渡す { floor, scale, boss }
async function startBattle(ids, bossThing, tower) {
  battle = {
    enemies: ids.map(function (id) {
      // とうでは、階に合わせて強くしたコピーを使う
      // 2周目からは、敵が強くなる(fun.js の roundEnemy)
      const data = tower ? scaleEnemy(ENEMIES[id], tower.scale) : roundEnemy(ENEMIES[id]);
      return { id: id, data: data, hp: data.hp, flash: 0 };
    }),
    bossThing: bossThing || null,
    tower: tower || null,
    turn: 0,          // いま行動する仲間の番号
    guarding: {},     // ぼうぎょしている仲間
    charging: false,  // ボスが力をためているか
    round: 0,
    active: null,     // コマンドを選んでいる仲間
    popups: [],       // 画面に浮かぶ数字
    shake: 0,         // 画面がゆれる時間
    flash: {},        // ダメージを受けた仲間
    effects: [],      // 再生中のモーション
    won: 0,           // 勝った時刻(仲間が喜んでとびはねる)
    atkUp: 0,         // 力アップが続くターン数
    defUp: 0          // 守りアップが続くターン数
  };
  walk = null;
  heldDirection = null;
  const isBoss = bossThing || (tower && tower.boss);
  playMusic(isBoss ? "boss" : "battle");
  startTransition(isBoss ? "boss" : "battle", battle.enemies[0].data.name);
  const names = battle.enemies.map(function (e) { return e.data.name; });
  const floorText = tower ? "【" + tower.floor + "階】" : "";
  await tell(floorText + names.join("と") + "があらわれた！", 1000);
  askCommand();
}

function livingEnemies() {
  return battle.enemies.filter(function (e) { return e.hp > 0; });
}

// ----- 味方の番 -----

function askCommand() {
  // 動けない仲間は飛ばす
  while (battle.turn < game.party.length && game.party[battle.turn].hp <= 0) {
    battle.turn++;
  }
  if (battle.turn >= game.party.length) {
    enemyTurn();
    return;
  }

  const member = game.party[battle.turn];
  battle.active = member;
  battle.guarding[member.id] = false;

  const options = [
    {
      label: "こうげき",
      action: function () {
        chooseEnemy(function (target) { attack(member, target, 1, "こうげき"); });
      }
    },
    { label: "とくぎ", action: function () { chooseSkill(member); } },
    { label: "どうぐ", action: chooseBattleItem },
    {
      label: "ぼうぎょ",
      action: async function () {
        battle.guarding[member.id] = true;
        member.mp = Math.min(maxMp(member), member.mp + 2);
        showWindow("", []);
        addEffect("aura", partyCenter(member), 500);
        await tell(MEMBERS[member.id].name + "は身を守った。(MPが少し回復)", 600);
        nextTurn();
      }
    }
  ];
  if (!battle.bossThing) {
    options.push({ label: "にげる", action: runAway });
  }

  // ゲージが満タンなら、ひっさつを選べる(finisher.js)
  if (gaugeFull()) options.unshift({ label: "★みんなでひっさつ！", action: useFinisher });

  let text = MEMBERS[member.id].name + "はどうする？";
  if (battle.charging) text = "ぬしが力をためている！　ぼうぎょのチャンス！\n" + text;
  showWindow(text, options);
}

// ねらう敵を選ぶ(1体だけなら自動)
function chooseEnemy(onPick) {
  const alive = livingEnemies();
  if (alive.length === 1) {
    onPick(alive[0]);
    return;
  }
  const options = alive.map(function (e) {
    return {
      label: (battle.enemies.indexOf(e) + 1) + "：" + e.data.name + "（HP " + e.hp + "）",
      action: function () { onPick(e); }
    };
  });
  options.push({ label: "もどる", action: askCommand });
  showWindow("だれをねらう？", options, askCommand);
}

// 敵にダメージをあたえる
function damageEnemy(member, target, power, element) {
  const critical = Math.random() < 0.08;
  const random = 0.9 + Math.random() * 0.2;
  const boost = battle.atkUp > 0 ? 1.35 : 1;
  let damage = Math.max(1, Math.round((attackPower(member) * boost * power - target.data.def) * random));
  if (critical) damage = Math.round(damage * 1.6);
  const weak = isWeak(target.data, element);  // 弱点をついたら2倍
  if (weak) damage *= WEAK_RATE;
  target.hp = Math.max(0, target.hp - damage);
  target.flash = performance.now() + 350;
  addGauge(GAUGE_ATTACK);
  // 会心や弱点は、専用の音と光
  if (critical) {
    playEffect("critical");
    flashScreen();
  } else if (weak) {
    playEffect("weak");
  }
  const spot = enemySpot(battle.enemies.indexOf(target));
  const color = weak ? ELEMENTS[element].color : critical ? "#ffe27a" : "#fff";
  addPopup(spot.x, spot.y - 20, String(damage), color);
  if (weak) addPopup(spot.x, spot.y - 48, "弱点！", color);
  return { damage: damage, critical: critical, weak: weak };
}

async function attack(member, target, power, actionName, element) {
  showWindow(MEMBERS[member.id].name + "の" + actionName + "！", []);
  const special = power > 1;
  const spot = enemySpot(battle.enemies.indexOf(target));

  // とくぎのときは、先に力をためる
  if (special) {
    playEffect("magic");
    await play("aura", partyCenter(member), 400);
  }
  // タイミングよく押すと、強くなる(timing.js)
  const rating = await timingChance(spot, MEMBERS[member.id].name + "の" + actionName + "！", "#ffffff");
  power *= [1, 1.2, 1.4][rating];

  // 敵に飛びかかって、当たった瞬間にダメージ
  addEffect("dash", spot, 520, { member: member });
  await wait(240);
  playEffect("hit");
  addEffect("slash", spot, 300, { big: special });
  if (special) addEffect("burst", spot, 500, { color: element ? ELEMENTS[element].color : "#ffe27a" });
  const result = damageEnemy(member, target, power, element);
  let text = MEMBERS[member.id].name + "の" + actionName + "！\n";
  if (result.weak) text += "弱点をついた！ ";
  if (result.critical) text += "会心の一撃！ ";
  text += target.data.name + "に " + result.damage + " ダメージ。";
  if (target.hp === 0) text += "\n" + target.data.name + "のもやもやが晴れた！";
  await tell(text);
  nextTurn();
}

function chooseSkill(member) {
  const options = SKILLS[member.id]
    .filter(function (skill) { return member.level >= skill.level; })
    .sort(function (a, b) { return a.level - b.level; })
    .map(function (skill) {
      return {
        label: (livingEnemies().some(function (e) { return isWeak(e.data, skill.element); }) ? "◎弱点 " : "") +
          skill.name + "（MP" + skill.mp + "・" + (skill.element ? ELEMENTS[skill.element].name + "・" : "") + skillHint(skill) + "）",
        action: function () { useSkill(member, skill); }
      };
    });
  const text = options.length ? "どのとくぎを使う？　のこりMP " + member.mp : "まだとくぎをおぼえていない。";
  options.push({ label: "もどる", action: askCommand });
  showWindow(text, options, askCommand);
  // 技が多いときは、画面いっぱいに2列でならべる
  if (options.length > 5) windowBox.classList.add("full");
}

function skillHint(skill) {
  return {
    attack: "敵1体", attackAll: "敵全体", multi: "3回こうげき", stun: "眠らせる",
    heal: "1人回復", healAll: "全員回復", buffAtk: "力アップ", buffDef: "守りアップ"
  }[skill.type];
}

function useSkill(member, skill) {
  if (member.mp < skill.mp) {
    showWindow("MPが足りない！", [{ label: "もどる", action: askCommand }], askCommand);
    return;
  }
  const name = MEMBERS[member.id].name;
  // レベルが上がると回復量も増える
  const heal = skill.power + member.level * 4;

  // 相手を決めたら、MPを使う
  async function finish(text, sound, apply) {
    member.mp -= skill.mp;
    showWindow(name + "の" + skill.name + "！", []);
    playEffect(sound);
    await play("aura", partyCenter(member), 450);
    apply();
    await tell(name + "の" + skill.name + "！\n" + text);
    nextTurn();
  }

  if (skill.type === "attack") {
    chooseEnemy(function (target) {
      member.mp -= skill.mp;
      attack(member, target, skill.power, skill.name, skill.element);
    });
  } else if (skill.type === "attackAll") {
    const hitWeak = livingEnemies().some(function (e) { return isWeak(e.data, skill.element); });
    finish((hitWeak ? "弱点をついた！ " : "") + "敵全体にダメージ！", "magic", function () {
      const color = skill.element ? ELEMENTS[skill.element].color : "#ff9a4a";
      for (const target of livingEnemies()) {
        addEffect("burst", enemySpot(battle.enemies.indexOf(target)), 550, { color: color });
        damageEnemy(member, target, skill.power, skill.element);
      }
    });
  } else if (skill.type === "heal") {
    chooseMember("だれを回復する？", function (target) {
      finish(MEMBERS[target.id].name + "が回復した。", "heal", function () { healMember(target, heal); });
    }, askCommand);
  } else if (skill.type === "multi") {
    // ねらった敵に3回。たおれたら、次の敵へ
    finish("矢が次々と飛んでいく！", "hit", function () {
      for (let i = 0; i < 3 && livingEnemies().length > 0; i++) {
        const target = livingEnemies()[0];
        addEffect("slash", enemySpot(battle.enemies.indexOf(target)), 250 + i * 150);
        damageEnemy(member, target, skill.power, skill.element);
      }
    });
  } else if (skill.type === "stun") {
    chooseEnemy(function (target) {
      // ぬしには半分の確率でしか効かない
      const success = !target.data.boss || Math.random() < 0.5;
      finish(target.data.name + (success ? "はうとうとしている！" : "には効かなかった。"), "magic", function () {
        if (success) target.asleep = true;
      });
    });
  } else if (skill.type === "buffAtk") {
    finish("みんなの力がわいてきた！(3ターン)", "level", function () {
      battle.atkUp = 3;
      for (const target of game.party) addEffect("aura", partyCenter(target), 600);
    });
  } else if (skill.type === "buffDef") {
    finish("みんなの守りがかたくなった！(3ターン)", "level", function () {
      battle.defUp = 3;
      for (const target of game.party) addEffect("aura", partyCenter(target), 600);
    });
  } else {
    finish("みんなが回復した。", "heal", function () {
      for (const target of game.party) healMember(target, heal);
    });
  }
}

function healMember(target, amount) {
  target.hp = Math.min(maxHp(target), target.hp + amount);
  const spot = partySpot(game.party.indexOf(target));
  addPopup(spot.x + cardWidth() / 2, spot.y + 10, "+" + amount, "#8dff9a");
  addEffect("heal", partyCenter(target), 700);
}

function chooseBattleItem() {
  chooseItem(function (id) {
    chooseMember("だれに使う？", async function (target) {
      showWindow(ITEMS[id].name + "を使った！", []);
      useItem(id, target);
      playEffect("heal");
      addEffect("heal", partyCenter(target), 700);
      await tell(ITEMS[id].name + "を" + MEMBERS[target.id].name + "に使った。");
      nextTurn();
    }, chooseBattleItem);
  }, askCommand);
}

async function runAway() {
  await tell("うまくにげきれた！", 700);
  endBattle();
  closeWindow();
}

function nextTurn() {
  if (livingEnemies().length === 0) {
    winBattle();
    return;
  }
  battle.turn++;
  askCommand();
}

// ----- 敵の番 -----

async function enemyTurn() {
  battle.active = null;
  battle.round++;

  for (const enemy of livingEnemies()) {
    const alive = game.party.filter(function (m) { return m.hp > 0; });
    if (alive.length === 0) break;
    const data = enemy.data;

    // 眠っている敵は、1回休み
    if (enemy.asleep) {
      enemy.asleep = false;
      await tell(data.name + "は眠っている。", 700);
      continue;
    }

    if (data.boss && battle.charging) {
      // ためた力で全員を攻撃
      battle.charging = false;
      await enemyAttack(enemy, data.name + "の「" + data.special + "」！", alive, data.atk * 1.15, true);
    } else if (data.boss && battle.round % 4 === 3) {
      battle.charging = true;
      playEffect("warn");
      await tell(data.name + "は力をためはじめた……！", 1100);
    } else {
      // 敵が多いときは、1体ずつの力を少し弱くする
      const weaken = [1, 1, 0.8, 0.65][battle.enemies.length];
      const target = alive[Math.floor(Math.random() * alive.length)];
      await enemyAttack(enemy, data.name + "のこうげき！", [target], data.atk * weaken);

      // 仲間が4人以上のときは、ぬしは2回こうげきする
      const others = game.party.filter(function (m) { return m.hp > 0; });
      if (data.boss && game.party.length >= 4 && others.length > 0) {
        const second = others[Math.floor(Math.random() * others.length)];
        await enemyAttack(enemy, data.name + "の追いうち！", [second], data.atk * 0.8);
      }
    }
  }

  if (game.party.every(function (m) { return m.hp <= 0; })) {
    loseBattle();
    return;
  }
  battle.atkUp--;
  battle.defUp--;
  battle.turn = 0;
  askCommand();
}

async function enemyAttack(enemy, title, targets, power, big) {
  const lines = [title];
  showWindow(title, []);
  // タイミングよく押すと、ダメージがへる(timing.js)
  const rating = await timingChance(partyCenter(targets[0]), title, "#ff6060");
  showWindow(title, []);
  // 敵が前に飛び出してくる
  enemy.attackStart = performance.now();
  await wait(big ? 450 : 260);
  playEffect(big ? "boom" : "hurt");
  if (big) flashScreen();
  battle.shake = performance.now() + (big ? 600 : 300);
  for (const target of targets) {
    addEffect(big ? "burst" : "slash", partyCenter(target), 400, { color: "#ff5050" });
    let damage = Math.max(1, Math.round((power - defensePower(target) / 2) * (0.85 + Math.random() * 0.3)));
    if (battle.defUp > 0) damage = Math.ceil(damage * 0.65);
    if (battle.guarding[target.id]) damage = Math.ceil(damage * 0.4);
    damage = Math.ceil(damage * [1, 0.75, 0.5][rating]);
    target.hp = Math.max(0, target.hp - damage);
    battle.flash[target.id] = performance.now() + 350;
    addGauge(GAUGE_DAMAGE);
    const spot = partySpot(game.party.indexOf(target));
    addPopup(spot.x + cardWidth() / 2, spot.y + 10, String(damage), "#ff8080");
    lines.push(MEMBERS[target.id].name + "は " + damage + " ダメージを受けた。");
    if (target.hp === 0) lines.push(MEMBERS[target.id].name + "はつかれて動けない！");
  }
  await tell(lines.join("\n"), 900);
}

// ----- 戦いの終わり -----

function endBattle() {
  battle = null;
  game.steps = 0;
  playMusic(MAPS[game.map].music);
  updateStatus();
}

function winBattle() {
  // 大将れんぞく勝負は、arcade.js で続きを進める
  if (game.arcade) {
    playEffect("win");
    battle.won = performance.now();
    rushResult(true);
    return;
  }
  const bossThing = battle.bossThing;
  const tower = battle.tower;
  let exp = 0;
  let gold = 0;
  for (const enemy of battle.enemies) {
    exp += enemy.data.exp;
    gold += enemy.data.gold;
    // ずかんに、しずめた数を記録する
    game.defeated[enemy.id] = (game.defeated[enemy.id] || 0) + 1;
    // おねがいの数を数える
    for (const id of Object.keys(game.quests)) {
      if (QUESTS[id].enemy === enemy.id) game.quests[id].count++;
    }
  }
  gold += Math.round(gold * charmLevel("luck") * 0.1);  // 福のお守り
  game.gold += gold;
  game.wins++;
  battle.active = null;
  playEffect("win");
  battle.won = performance.now();

  const lines = ["勝利！　経験値 " + exp + "　" + gold + "G を手に入れた。"];
  // 大物狩りの落とし物
  const dropText = huntDrop(battle.enemies);
  if (dropText) lines.push(dropText);

  // 経験値を配ってレベルアップ
  const levelUps = [];   // レベルが上がった仲間
  const newSkills = [];  // 新しくおぼえた技
  for (const member of game.party) {
    const before = member.level;
    member.exp += exp;
    while (member.exp >= needExp(member.level)) {
      member.exp -= needExp(member.level);
      member.level++;
    }
    const name = MEMBERS[member.id].name;
    if (member.level > before) {
      member.hp = maxHp(member);
      member.mp = maxMp(member);
      levelUps.push(name + " Lv" + member.level);
      for (const skill of SKILLS[member.id]) {
        if (skill.level > before && skill.level <= member.level) {
          newSkills.push(name + "「" + skill.name + "」");
        }
      }
    } else if (member.hp === 0) {
      member.hp = 1;
    }
  }

  // おやすみ中の仲間にも、経験値が半分入る(レベルが追いつけるように)
  for (const member of game.reserve) {
    member.exp += Math.floor(exp / 2);
    while (member.exp >= needExp(member.level)) {
      member.exp -= needExp(member.level);
      member.level++;
    }
    member.hp = maxHp(member);
    member.mp = maxMp(member);
  }

  if (levelUps.length) lines.push("レベルアップ！　" + levelUps.join("、"));
  if (newSkills.length) lines.push("新しい技：" + newSkills.join("、"));

  // ふつうの戦いのあとは、ときどきモンスターが仲間になりたがる(とうの中ではなし)
  const friend = battle.enemies[Math.floor(Math.random() * battle.enemies.length)].id;
  const chance = game.pet ? PET_CHANGE_CHANCE : PET_CHANCE;
  const petsAllowed = !window.GAME_MODE || window.GAME_MODE.pets;
  const wantsToJoin = petsAllowed && friend !== "golden" && !ENEMIES[friend].hunt && !bossThing && !tower && friend !== game.pet && Math.random() < chance;

  say(lines.join("\n"), function () {
    endBattle();
    if (tower) {
      towerCleared(tower.floor);
      return;
    }
    if (wantsToJoin) {
      offerPet(friend);
      return;
    }
    if (!bossThing) {
      closeWindow();
      return;
    }
    // ぬしを静めたら、全回復して記録
    game.done[thingKey(bossThing)] = true;
    healAll();
    saveGame();
    updateStatus();
    playEffect("level");
    // 勝負のあと、仲間になる大将もいる
    if (bossThing.joins) addMember(bossThing.joins);
    // story があれば、続けて流す
    // 大将に勝つと、墨絵が1まいもらえる
    const painting = gainPainting();
    sayPages([bossThing.after].concat(bossThing.story || [], painting ? [painting] : []).map(withNames));
  });
}

// 負けたら、お金が半分になって、この場所の入口からやり直し
function loseBattle() {
  playEffect("lose");
  if (game.arcade) {
    rushResult(false);
    return;
  }
  const tower = battle.tower;
  const hunting = battle.enemies[0].data.hunt;
  say("みんな、つかれて動けなくなってしまった……", function () {
    endBattle();
    // 大物狩りで負けても、お金はへらない
    if (hunting) {
      healAll();
      say("ざんねん！　強くなって、また挑戦しよう。\n(お金は、へらなかったよ)");
      return;
    }
    // とうの中なら、お金はへらずに、とうの入口にもどるだけ
    if (tower) {
      healAll();
      say("ざんねん！　" + tower.floor + "階でたおれてしまった。\nさいこう記録：" + game.towerBest + "階\n(お金は、へらなかったよ)");
      return;
    }
    game.gold = Math.floor(game.gold / 2);
    healAll();
    const start = MAPS[game.map].start || { x: 0, y: 6 };  // 木の間から入る場所は、入口がちがう
    game.x = start.x;
    game.y = start.y;
    updateStatus();
    say("気がつくと、この場所の入口にいた。\n（持っていたお金が半分になった）");
  });
}

// ----- 戦闘画面をえがく -----

function enemySpot(index) {
  const count = battle.enemies.length;
  return { x: VIEW_W * (index + 1) / (count + 1), y: 165 };
}

// カード1枚の横はば
function cardWidth() {
  return Math.min(148, Math.floor(VIEW_W / game.party.length) - 6);
}

function partySpot(index) {
  const step = cardWidth() + 6;
  return { x: (VIEW_W - game.party.length * step) / 2 + index * step + 3, y: 262 };
}

function addPopup(x, y, text, color) {
  battle.popups.push({ x: x, y: y, text: text, color: color, start: performance.now() });
}

function drawBattleScreen(time) {
  const now = performance.now();
  ctx.save();
  if (battle.shake > now) ctx.translate(Math.random() * 8 - 4, Math.random() * 8 - 4);
  drawBackdrop(ctx, MAPS[game.map], VIEW_W, VIEW_H);

  // 敵
  battle.enemies.forEach(function (enemy, index) {
    // もやもやが晴れた敵は、ゆっくり消えていく
    if (enemy.hp <= 0 && !enemy.defeatedAt) enemy.defeatedAt = now;
    const gone = enemy.defeatedAt ? (now - enemy.defeatedAt) / 800 : 0;
    if (gone >= 1) return;
    const spot = enemySpot(index);
    const size = enemy.data.boss ? 160 : 96;
    const float = Math.sin(time / 350 + index * 2) * 4;

    if (enemy.data.boss && battle.charging) {
      oval(ctx, "rgba(255,80,60," + (0.3 + 0.2 * Math.sin(time / 90)) + ")", spot.x, spot.y - 20, 95);
    }
    // ダメージを受けた直後は点滅する
    if (!(enemy.flash > now && Math.floor(now / 60) % 2)) {
      // こうげき中は前に出て大きくなる。ダメージを受けるとのけぞる
      const rush = enemy.attackStart ? Math.sin(Math.PI * Math.min(1, (now - enemy.attackStart) / 500)) : 0;
      const knock = enemy.flash > now ? Math.sin(now / 25) * 7 : 0;
      const breathe = 1 + Math.sin(time / 300 + index) * 0.025;
      const y = spot.y - (enemy.data.boss ? 28 : 0) + float + rush * 45 - gone * 30;
      ctx.globalAlpha = 1 - gone;
      // もやもやが晴れたら笑顔、ダメージで痛そう、眠り、こうげき中は怒り顔
      let mood;
      if (enemy.hp <= 0 && !(enemy.flash > now)) mood = "happy";
      else if (enemy.flash > now) mood = "hurt";
      else if (enemy.asleep) mood = "sleep";
      else if (rush > 0.05) mood = "angry";
      drawMonster(ctx, enemy.data, spot.x + knock, y, size * breathe * (1 + rush * 0.25), mood);
      ctx.globalAlpha = 1;
    }
    // 晴れていくもやもや
    if (gone > 0) {
      for (let i = 0; i < 8; i++) {
        const angle = i / 8 * Math.PI * 2;
        oval(ctx, "rgba(110,70,170," + (1 - gone) * 0.7 + ")",
          spot.x + Math.cos(angle) * (20 + gone * 60), spot.y + Math.sin(angle) * 30 - gone * 60, 12 * (1 - gone) + 3);
      }
      return;
    }
    // ボスが力をためているときは、光の粒が集まる
    if (enemy.data.boss && battle.charging) {
      for (let i = 0; i < 12; i++) {
        const rate = 1 - ((now / 700 + i / 12) % 1);
        const angle = i * 2.4;
        oval(ctx, "#ffb060", spot.x + Math.cos(angle) * rate * 130, spot.y - 25 + Math.sin(angle) * rate * 110, 4);
      }
    }

    if (enemy.asleep) label(ctx, "Zzz", spot.x + 34, spot.y - 40, 18, "#c0e0ff", "center");

    const top = enemy.data.boss ? 18 : 88;
    label(ctx, (battle.enemies.length > 1 ? (index + 1) + "：" : "") + enemy.data.name, spot.x, top, 13, "#fff", "center");
    drawBar(spot.x - 55, top + 10, 110, enemy.hp / enemy.data.hp, "#ff6a6a");
    if (enemy.data.weak) {
      label(ctx, weaknessText(enemy.data), spot.x, top + 25, 10, ELEMENTS[enemy.data.weak[0]].color, "center");
    }
  });

  // 味方
  game.party.forEach(function (member, index) {
    const spot = partySpot(index);
    const lift = battle.active === member ? -8 : 0;
    const hurt = (battle.flash[member.id] || 0) > now;
    const width = cardWidth();
    const narrow = width < 120;
    const tiny = width < 80;  // 6人のときは、絵の下に名前
    const top = spot.y + lift;
    box(ctx, hurt ? "rgba(150,30,30,0.9)" : "rgba(15,15,45,0.88)", spot.x, top, width, 80);
    ctx.strokeStyle = battle.active === member ? "#ffe27a" : "#8c8ce0";
    ctx.lineWidth = 2;
    ctx.strokeRect(spot.x, top, width, 80);

    // 飛びかかっている間は、カードの中には描かない
    const away = battle.effects.some(function (e) { return e.type === "dash" && e.member === member; });
    const hop = battle.won && member.hp > 0 ? -Math.abs(Math.sin((now - battle.won) / 130 + index)) * 10 : 0;
    ctx.globalAlpha = member.hp > 0 ? 1 : 0.35;
    const faceX = tiny ? spot.x + width / 2 - 16 : spot.x + (narrow ? 2 : 6);
    // 仲間の表情
    let mood;
    if (member.hp <= 0 || member.hp < maxHp(member) * 0.25) mood = "tired";
    if (hurt) mood = "hurt";
    if (battle.won && member.hp > 0) mood = "happy";
    if (!away) drawMember(ctx, member.id, faceX, top + (tiny ? -4 : narrow ? 3 : 6) + hop, "down", 0, mood);
    ctx.globalAlpha = 1;

    if (tiny) {
      label(ctx, MEMBERS[member.id].name, spot.x + width / 2, top + 34, 9, "#fff", "center");
    } else if (narrow) {
      label(ctx, MEMBERS[member.id].name, spot.x + 36, top + 13, 11);
      label(ctx, "Lv" + member.level, spot.x + 36, top + 27, 10);
    } else {
      label(ctx, MEMBERS[member.id].name + " Lv" + member.level, spot.x + 42, top + 17, 12);
    }
    const inner = width - (narrow ? 8 : 16);
    const left = spot.x + (narrow ? 4 : 8);
    label(ctx, "HP " + member.hp + "/" + maxHp(member), left, top + (tiny ? 49 : 43), narrow ? 10 : 11);
    drawBar(left, top + (tiny ? 53 : 50), inner, member.hp / maxHp(member), "#6ae07a");
    label(ctx, "MP " + member.mp + "/" + maxMp(member), left, top + (tiny ? 66 : 65), narrow ? 10 : 11);
    drawBar(left, top + 72, inner, member.mp / maxMp(member), "#5ab0ff");

    // ぼうぎょ中は、たてのバリア
    if (battle.guarding[member.id] && member.hp > 0) {
      ctx.strokeStyle = "rgba(127,224,255," + (0.6 + 0.3 * Math.sin(now / 150)) + ")";
      ctx.lineWidth = 4;
      ctx.strokeRect(spot.x - 2, spot.y - 3, width + 4, 86);
    }
  });

  drawEffects(now);
  if (battle.atkUp > 0) label(ctx, "力アップ", 8, 250, 12, "#ffb060");
  if (battle.defUp > 0) label(ctx, "守りアップ", 80, 250, 12, "#7fe0ff");

  // 浮かぶ数字
  battle.popups = battle.popups.filter(function (p) { return now - p.start < 800; });
  for (const p of battle.popups) {
    label(ctx, p.text, p.x, p.y - (now - p.start) / 25, 24, p.color, "center");
  }
  ctx.restore();
}

function drawBar(x, y, width, rate, color) {
  box(ctx, "#222", x, y, width, 6);
  box(ctx, color, x, y, Math.max(0, width * rate), 6);
}

// ----- モーション -----

// 仲間のカードにある顔の位置
function partyCenter(member) {
  const spot = partySpot(game.party.indexOf(member));
  return { x: spot.x + 22, y: spot.y + 22 };
}

// モーションを始める。type の種類は drawEffects を見てください
function addEffect(type, spot, length, extra) {
  const speed = game.fast ? 0.45 : 1;  // 「はやい」のときは動きも速くする
  const effect = { type: type, x: spot.x, y: spot.y, start: performance.now(), length: length * speed };
  battle.effects.push(Object.assign(effect, extra));
}

// モーションを始めて、終わるまで待つ
function play(type, spot, length) {
  addEffect(type, spot, length);
  return wait(length);
}

function drawEffects(now) {
  battle.effects = battle.effects.filter(function (e) { return now - e.start < e.length; });

  for (const e of battle.effects) {
    const rate = (now - e.start) / e.length;  // 0(始まり) → 1(終わり)
    ctx.save();

    if (e.type === "dash") {
      // 仲間が飛びかかって、もどってくる
      const from = partyCenter(e.member);
      const go = Math.sin(Math.PI * rate);
      const x = from.x + (e.x - from.x) * go;
      const y = from.y + (e.y + 20 - from.y) * go - Math.sin(Math.PI * go) * 30;
      ctx.translate(x, y);
      ctx.scale(1 + go, 1 + go);
      drawMember(ctx, e.member.id, -16, -16, "up", Math.floor(now / 80) % 2 ? 1 : -1);
    } else if (e.type === "slash") {
      // ななめに走る光の線
      const size = e.big ? 70 : 42;
      ctx.globalAlpha = 1 - rate;
      ctx.strokeStyle = e.color || "#fff";
      ctx.lineWidth = e.big ? 9 : 5;
      ctx.lineCap = "round";
      ctx.beginPath();
      const end = Math.min(1, rate * 2.5);
      ctx.moveTo(e.x + size, e.y - size);
      ctx.lineTo(e.x + size - size * 2 * end, e.y - size + size * 2 * end);
      ctx.stroke();
    } else if (e.type === "burst") {
      // 広がる輪と星
      ctx.globalAlpha = 1 - rate;
      ctx.strokeStyle = e.color;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(e.x, e.y, 10 + rate * 60, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 10; i++) {
        const angle = i / 10 * Math.PI * 2;
        drawCrystal(ctx, e.x + Math.cos(angle) * rate * 80, e.y + Math.sin(angle) * rate * 80, 8, e.color);
      }
    } else if (e.type === "aura") {
      // 下から上がる光
      ctx.globalAlpha = 1 - rate * 0.7;
      for (let i = 0; i < 9; i++) {
        const up = (rate * 2 + i / 9) % 1;
        oval(ctx, "#ffe27a", e.x - 20 + (i * 17) % 42, e.y + 20 - up * 55, 3);
      }
    } else if (e.type === "heal") {
      ctx.globalAlpha = 1 - rate;
      for (let i = 0; i < 6; i++) {
        label(ctx, "+", e.x - 12 + (i * 23) % 100, e.y + 30 - rate * 45 - (i % 3) * 9, 18, "#8dff9a", "center");
      }
    }
    ctx.restore();
  }
}
