// ===== 戦国武将モード =====
// 本編のプログラムはそのままで、登場人物・技・敵・地図を「戦国時代」に入れかえます。
// (歴史の人物をもとにした、作り話です)

// ----- このモードの決まり -----
// script.js などが、ここを見て動き方を変える
window.GAME_MODE = {
  saveKey: "hikari-sengoku-save",  // セーブは本編と別にする
  canRename: false,                // 武将の名前は変えられない
  pets: false,                     // モンスターは仲間にしない
  bossWord: "大将",                // 「ぬし」のかわりの呼び方
  clearMap: 5,                     // この場所の大将に勝つと、クリア
  titleMessage: "いざ、出陣！",
  status: function () {
    let goal = "敵の大将と勝負しよう";
    if (game.map === 0) goal = "準備ができたら東(右)へ";
    else if (isBossCleared(game.map)) goal = game.map === MAPS.length - 1 ? "天下に笑顔がもどった！" : "東(右)の出口へ進もう";
    return (game.round ? "【" + (game.round + 1) + "周目】" : "") + MAPS[game.map].name + "　お金 " + game.gold + "G　戦の勝ち " + (game.warWins || 0) + "回\n目的：" + goal;
  },
  menuExtra: function () {
    return "<span>戦の勝ち <b>" + (game.warWins || 0) + "</b></span>";
  },
  // 1歩あるくたびに呼ばれる。戦が起きたら true
  onStep: function () {
    return checkWar();
  }
};

// 本編のデータを空っぽにする
for (const id of Object.keys(MEMBERS)) if (id !== "hero") delete MEMBERS[id];
for (const id of Object.keys(SKILLS)) delete SKILLS[id];
for (const id of Object.keys(ENEMIES)) delete ENEMIES[id];
for (const id of Object.keys(QUESTS)) delete QUESTS[id];

// ----- 武将 -----
// 主人公の番号は、本編と同じ "hero" のまま使う
Object.assign(MEMBERS, {
  hero:      { name: "信長", color: "#c03030", hp: 46, mp: 14, atk: 13, def: 5, grow: { hp: 11, mp: 3, atk: 3, def: 2 } },
  hideyoshi: { name: "秀吉", hp: 38, mp: 22, atk: 9,  def: 4, grow: { hp: 9,  mp: 5, atk: 2, def: 2 } },
  ieyasu:    { name: "家康", hp: 60, mp: 14, atk: 13, def: 8, grow: { hp: 13, mp: 3, atk: 3, def: 3 } },
  toshiie:   { name: "利家", hp: 48, mp: 14, atk: 15, def: 6, grow: { hp: 11, mp: 2, atk: 4, def: 2 } },
  shingen:   { name: "信玄", hp: 58, mp: 18, atk: 15, def: 7, grow: { hp: 12, mp: 3, atk: 3, def: 2 } },
  kenshin:   { name: "謙信", hp: 50, mp: 22, atk: 15, def: 6, grow: { hp: 10, mp: 4, atk: 4, def: 2 } },
  masamune:  { name: "政宗", hp: 46, mp: 20, atk: 16, def: 5, grow: { hp: 10, mp: 4, atk: 4, def: 2 } }
});
MEMBERS.hero.look      = { body: "#b02828", hair: "#202020", style: "kabuto", crest: "sun" };
MEMBERS.hideyoshi.look = { body: "#d8a830", hair: "#5a3818", style: "spike" };
MEMBERS.ieyasu.look    = { body: "#2c6840", hair: "#303030", style: "kabuto", crest: "leaf" };
MEMBERS.toshiie.look   = { body: "#3060b0", hair: "#402818", style: "kabuto", crest: "horn" };
MEMBERS.shingen.look   = { body: "#a83820", hair: "#e8e8e8", style: "beard" };
MEMBERS.kenshin.look   = { body: "#e8e8f8", hair: "#404070", style: "long" };
MEMBERS.masamune.look  = { body: "#283058", hair: "#181818", style: "kabuto", crest: "moon" };

// ----- 技(その武将らしい技。level 以上で使える) -----
// 戦国武将モードには、弱点と属性はない
Object.assign(SKILLS, {
  hero: [
    { name: "かえん斬り",     mp: 4,  level: 2,  type: "attack",    power: 1.8 },
    { name: "てっぽう三段撃ち", mp: 7, level: 5,  type: "multi",     power: 0.9 },
    { name: "天下の号令",     mp: 8,  level: 10, type: "buffAtk" },
    { name: "炎の陣",         mp: 14, level: 14, type: "attackAll", power: 1.9 },
    { name: "天下布武",       mp: 20, level: 20, type: "attack",    power: 4.6 },
    { name: "敦盛の舞",       mp: 6,  level: 3,  type: "heal",      power: 45 },
    { name: "氷の一太刀",     mp: 7,  level: 7,  type: "attack",    power: 2.5 },
    { name: "楽市楽座",       mp: 14, level: 17, type: "healAll",   power: 130 }
  ],
  hideyoshi: [
    { name: "ぞうり温め",       mp: 4,  level: 1,  type: "heal",    power: 45 },
    { name: "さるとび打ち",     mp: 5,  level: 4,  type: "attack",  power: 2.1 },
    { name: "大ばんぶるまい",   mp: 10, level: 7,  type: "healAll", power: 60 },
    { name: "一夜城",           mp: 9,  level: 9,  type: "buffDef" },
    { name: "黄金のひょうたん", mp: 18, level: 17, type: "healAll", power: 180 },
    { name: "水攻め",           mp: 11, level: 12, type: "attackAll", power: 1.5 },
    { name: "人たらし",         mp: 9,  level: 14, type: "stun" },
    { name: "千成びょうたん",   mp: 16, level: 21, type: "multi",     power: 1.5 }
  ],
  ieyasu: [
    { name: "がまんの構え",   mp: 6,  level: 1,  type: "buffDef" },
    { name: "手作りの薬",     mp: 5,  level: 3,  type: "heal",      power: 55 },
    { name: "三河だましい",   mp: 6,  level: 5,  type: "attack",    power: 2.1 },
    { name: "地ならし",       mp: 9,  level: 11, type: "attackAll", power: 1.3 },
    { name: "天下泰平",       mp: 18, level: 18, type: "healAll",   power: 200 },
    { name: "弓の名手",       mp: 7,  level: 7,  type: "attack",    power: 2.3 },
    { name: "鳴くまで待とう", mp: 8,  level: 9,  type: "stun" },
    { name: "葵の大波",       mp: 16, level: 22, type: "attackAll", power: 2.6 }
  ],
  toshiie: [
    { name: "やり突き",       mp: 4,  level: 1,  type: "attack",    power: 1.9 },
    { name: "やりぶすま",     mp: 6,  level: 6,  type: "multi",     power: 1.0 },
    { name: "大なぎはらい",   mp: 10, level: 12, type: "attackAll", power: 1.6 },
    { name: "又左の一番槍",   mp: 14, level: 19, type: "attack",    power: 4.2 },
    { name: "かぶき者の気合", mp: 7,  level: 3,  type: "buffAtk" },
    { name: "炎の槍",         mp: 7,  level: 9,  type: "attack",    power: 2.6 },
    { name: "そろばん勘定",   mp: 8,  level: 15, type: "buffDef" },
    { name: "百万石の誇り",   mp: 18, level: 23, type: "healAll",   power: 220 }
  ],
  shingen: [
    { name: "風の如く",       mp: 6,  level: 1,  type: "multi",     power: 1.0 },
    { name: "火の如く",       mp: 10, level: 1,  type: "attackAll", power: 1.6 },
    { name: "山の如し",       mp: 9,  level: 1,  type: "buffDef" },
    { name: "林の如く",       mp: 10, level: 15, type: "healAll",   power: 90 },
    { name: "風林火山",       mp: 22, level: 21, type: "attackAll", power: 2.8 },
    { name: "軍配うち",       mp: 8,  level: 1,  type: "attack",    power: 2.4 },
    { name: "かくし湯",       mp: 9,  level: 17, type: "heal",      power: 180 },
    { name: "甲斐の大虎",     mp: 20, level: 24, type: "attack",    power: 5.0 }
  ],
  kenshin: [
    { name: "龍の太刀",       mp: 7,  level: 1,  type: "attack",    power: 2.5 },
    { name: "塩を送る",       mp: 10, level: 1,  type: "healAll",   power: 80 },
    { name: "車がかりの陣",   mp: 12, level: 16, type: "attackAll", power: 1.9 },
    { name: "越後の昇り龍",   mp: 20, level: 22, type: "attack",    power: 4.8 },
    { name: "毘沙門天の加護", mp: 9,  level: 1,  type: "buffAtk" },
    { name: "雪月花",         mp: 9,  level: 17, type: "multi",     power: 1.2 },
    { name: "かすみの陣",     mp: 9,  level: 19, type: "stun" },
    { name: "軍神の一太刀",   mp: 26, level: 26, type: "attack",    power: 6.0 }
  ],
  masamune: [
    { name: "三日月斬り",     mp: 6,  level: 1,  type: "attack",    power: 2.6 },
    { name: "六爪の舞",       mp: 9,  level: 1,  type: "multi",     power: 1.2 },
    { name: "ずんだもち",     mp: 8,  level: 10, type: "heal",      power: 120 },
    { name: "独眼竜の雷",     mp: 20, level: 20, type: "attackAll", power: 2.6 },
    { name: "伊達のいでたち", mp: 8,  level: 1,  type: "buffAtk" },
    { name: "松島の波",       mp: 12, level: 15, type: "attackAll", power: 1.8 },
    { name: "料理じまん",     mp: 16, level: 22, type: "healAll",   power: 230 },
    { name: "奥州の大竜",     mp: 26, level: 27, type: "attack",    power: 6.2 }
  ]
});

// ----- どうぐの名前を、和風にする -----
ITEMS.herb.name = "おにぎり";
ITEMS.honey.name = "兵糧丸";
ITEMS.water.name = "お茶";

// ----- 敵(黒いもやに取りつかれた者たち) -----
// look があると人の形、shape があると生き物の形でえがく
const ASHIGARU = { body: "#605848", hair: "#383028", style: "jingasa" };
const ARCHER   = { body: "#487048", hair: "#202818", style: "jingasa" };
const NINJA    = { body: "#282838", hair: "#282838", style: "ninja" };
const RIDER    = { body: "#783828", hair: "#282020", style: "kabuto", crest: "horn" };

Object.assign(ENEMIES, {
  ashigaru: { name: "もやもや足軽",   color: "#605848", look: ASHIGARU,     hp: 28,  atk: 11, def: 2,  exp: 9,   gold: 7 },
  tanuki:   { name: "いたずらダヌキ", color: "#a87848", shape: "rabbit",    hp: 34,  atk: 13, def: 3,  exp: 11,  gold: 9 },
  archer:   { name: "もやもや弓兵",   color: "#487048", look: ARCHER,       hp: 50,  atk: 20, def: 4,  exp: 21,  gold: 14 },
  boar:     { name: "あばれイノシシ", color: "#8a5a3a", shape: "bear",      hp: 62,  atk: 19, def: 6,  exp: 22,  gold: 15 },
  ninja:    { name: "もやもや忍者",   color: "#282838", look: NINJA,        hp: 72,  atk: 29, def: 8,  exp: 38,  gold: 24 },
  stone:    { name: "石がきおばけ",   color: "#9a9088", shape: "rock",      hp: 95,  atk: 30, def: 15, exp: 46,  gold: 28 },
  rider:    { name: "もやもや騎馬武者", color: "#783828", look: RIDER,      hp: 125, atk: 40, def: 14, exp: 74,  gold: 42 },
  crow:     { name: "山のカラス天ぐ", color: "#404058", shape: "bat",       hp: 115, atk: 40, def: 12, exp: 72,  gold: 42 },
  snowwolf: { name: "雪山のオオカミ", color: "#e8eef8", shape: "rabbit",    hp: 170, atk: 51, def: 18, exp: 118, gold: 62 },
  monk:     { name: "雪んこ足軽",     color: "#b8d0e8", look: { body: "#8098b8", hair: "#e8f0ff", style: "jingasa" }, hp: 188, atk: 52, def: 20, exp: 128, gold: 66 },
  shadow:   { name: "かげ武者",       color: "#5a4880", look: { body: "#483868", hair: "#201830", style: "kabuto", crest: "moon" }, hp: 225, atk: 62, def: 23, exp: 195, gold: 88 },
  armor:    { name: "からくり鎧",     color: "#a8b4c0", shape: "armor",     hp: 260, atk: 66, def: 30, exp: 220, gold: 100 },

  // ここから敵の大将
  imagawa: { name: "今川義元", color: "#7050a0", look: { body: "#7050a0", hair: "#282040", style: "kabuto", crest: "sun" },
             hp: 650, atk: 29, def: 5, exp: 90, gold: 90, boss: true, special: "大軍の波" },
  saito:   { name: "斎藤龍興", color: "#406878", look: { body: "#406878", hair: "#202830", style: "kabuto", crest: "horn" },
             hp: 1800, atk: 52, def: 14, exp: 230, gold: 160, boss: true, special: "城の石落とし" },
  takeda:  { name: "武田信玄", color: "#a83820", look: { body: "#a83820", hair: "#e8e8e8", style: "kabuto", crest: "horn" },
             hp: 3800, atk: 74, def: 18, exp: 500, gold: 260, boss: true, special: "風林火山" },
  uesugi:  { name: "上杉謙信", color: "#c8c8e8", look: { body: "#e8e8f8", hair: "#404070", style: "kabuto", crest: "moon" },
             hp: 6500, atk: 94, def: 24, exp: 950, gold: 420, boss: true, special: "車がかり" },
  shogun:  { name: "もやもや大将軍", color: "#4a2870", shape: "last",
             hp: 11000, atk: 110, def: 32, exp: 2500, gold: 1500, boss: true, special: "戦乱のうず" },

  // 続きの章
  pirate:   { name: "もやもや水軍",   color: "#305878", look: { body: "#305878", hair: "#182838", style: "jingasa" }, hp: 700, atk: 76, def: 32, exp: 300, gold: 120 },
  seacrab:  { name: "海のぬしガニ",   color: "#e86048", shape: "crab",  hp: 760, atk: 78, def: 42, exp: 330, gold: 125 },
  gunner:   { name: "もやもや鉄砲隊", color: "#683828", look: { body: "#683828", hair: "#281810", style: "jingasa" }, hp: 900, atk: 90, def: 36, exp: 430, gold: 150 },
  firebear: { name: "火の山のクマ",   color: "#a84830", shape: "bear",  hp: 1000, atk: 94, def: 40, exp: 470, gold: 160 },
  mouri:    { name: "毛利元就", color: "#386890", look: { body: "#386890", hair: "#e8e8e8", style: "kabuto", crest: "leaf" },
             hp: 14000, atk: 128, def: 38, exp: 4000, gold: 2000, boss: true, special: "三本の矢" },
  shimazu:  { name: "島津義弘", color: "#883028", look: { body: "#883028", hair: "#301810", style: "kabuto", crest: "horn" },
             hp: 17000, atk: 145, def: 44, exp: 6000, gold: 3000, boss: true, special: "火の山くずし" }
});

// ----- 地図 -----
// 地形は本編の地図を使い、置く人や宝箱を入れかえる
const HIRATE = { body: "#687058", hair: "#eee", style: "beard" };
const TOWNSMAN = { body: "#886848", hair: "#333", style: "short" };
const PRINCESS = { body: "#e87898", hair: "#282020", style: "long" };

const SENGOKU_PLACES = [
  {
    name: "尾張の城下町",
    colors: { ground: "#8cc858", wall: "#7a5030", grass: "#64a840" },
    sky: ["#80c0ff", "#fff0e0"], music: "village", enemies: ["ashigaru", "tanuki"], talk: [],
    things: [
      { x: 18, y: 1, type: "chest", item: "power", count: 1 },
      { x: 5, y: 4, type: "npc", look: HIRATE, text: "じい「若！　空に黒いもやがかかって以来、\n国じゅうの大名が、けんかをやめられなくなりましたぞ。」\nじい「もやを晴らせるのは、若だけかもしれませぬ。\nまずは草むらで、うでをみがきなされ。」" },
      { x: 8, y: 2, type: "inn", price: 5 },
      { x: 14, y: 4, type: "shop", goods: ["herb", "water"], gear: 1 },
      { x: 2, y: 11, type: "chest", item: "herb", count: 4 },
      { x: 10, y: 9, type: "join", member: "hideyoshi", text: "秀吉「お待ちしておりました！\nぞうりを、ふところで温めておきましたぞ。\nこのサル、どこまでもお供します！」\n★ 秀吉が仲間になった！" },
      { x: 4, y: 7, type: "npc", look: PRINCESS, text: "町の娘「歩いていると、とつぜん『戦』が起きることがあるそうです。\n敵のかまえをよく見て、作戦を選んでくださいね。\n突げきは弓に強く、弓は守りに強く、守りは突げきに強いのです。」" },
      { x: 12, y: 2, type: "npc", look: TOWNSMAN, text: "町人「敵の大将が力をためたら、次は大わざが来ます。\n『ぼうぎょ』で耐えなされ。」" }
    ]
  },
  {
    name: "桶狭間の森",
    colors: { ground: "#508848", wall: "#345a2c", grass: "#306c2c" },
    sky: ["#506878", "#b0c0c8"], music: "forest", enemies: ["archer", "boar", "tanuki"],
    talk: ["第1章　桶狭間", "雨の音がする。\n秀吉「今川の大軍が来ております！　数では、とてもかないません。」\n信長「ならば、雨にまぎれて、まっすぐ大将に会いに行くまで。」"],
    things: [
      { x: 18, y: 11, type: "chest", item: "life", count: 1 },
      { x: 3, y: 7, type: "join", member: "ieyasu", text: "家康「今川の家にあずけられて、ずっとがまんしてきました。\nこれからは、あなたと同じ道を行きましょう。」\n★ 家康が仲間になった！" },
      { x: 1, y: 1, type: "chest", item: "herb", count: 4 },
      { x: 18, y: 1, type: "chest", item: "water", count: 3 },
      { x: 16, y: 3, type: "npc", look: TOWNSMAN, text: "旅人「義元公は、和歌とまりが好きな、おだやかな方だった。\nもやのせいで、人が変わってしまわれたのだ。」" },
      { x: 18, y: 6, type: "boss", enemy: "imagawa", text: "今川義元「ほっほっほ……この大軍を見て、まだ来るでおじゃるか！」", after: "今川義元「はっ……まろは何をしておったのじゃ。\nまいった、まいった。道をあけよう。」\n★ 桶狭間の戦いに勝った！" }
    ]
  },
  {
    name: "美濃の稲葉山",
    colors: { ground: "#988a70", wall: "#4c4236", grass: "#786a58" },
    sky: ["#403830", "#a89078"], music: "dark", enemies: ["ninja", "stone"],
    talk: ["第2章　稲葉山城", "家康「けわしい山城ですね。正面からは、むずかしそうです。」\n秀吉「うら道なら、この秀吉におまかせを！」"],
    things: [
      { x: 18, y: 1, type: "chest", item: "guard", count: 2 },
      { x: 3, y: 9, type: "join", member: "toshiie", text: "利家「殿！　前田又左衛門利家、ただいま参上！\nこの槍で、道を切りひらきます。」\n★ 利家が仲間になった！" },
      { x: 9, y: 1, type: "inn", price: 15 },
      { x: 7, y: 1, type: "shop", goods: ["herb", "honey", "water", "power", "guard"], gear: 2 },
      { x: 1, y: 1, type: "chest", item: "honey", count: 2 },
      { x: 18, y: 11, type: "chest", item: "water", count: 3 },
      { x: 18, y: 6, type: "boss", enemy: "saito", text: "斎藤龍興「この山城は、だれにも落とせぬ！」", after: "斎藤龍興「まいった。わしより、そなたの方が\nこの国を笑顔にできそうじゃ。」\n★ 稲葉山城は「岐阜城」と名を改めた！" }
    ]
  },
  {
    name: "甲斐の山道",
    colors: { ground: "#d8c080", wall: "#8a6840", grass: "#b8a050" },
    sky: ["#ff9860", "#ffe0b0"], music: "desert", enemies: ["rider", "crow"],
    talk: ["第3章　甲斐の虎", "利家「ここから先は、武田の土地。日本一の騎馬隊がおります。」\n信長「虎が相手なら、知恵と勇気の両方がいるな。」"],
    things: [
      { x: 18, y: 11, type: "chest", item: "magic", count: 2 },
      { x: 1, y: 1, type: "inn", price: 30 },
      { x: 5, y: 2, type: "shop", goods: ["herb", "honey", "water", "power", "guard", "life", "magic"], gear: 3 },
      { x: 2, y: 5, type: "npc", look: TOWNSMAN, text: "村人「お館さまは、川の堤を作って村を守ってくれた方です。\nどうか、もとのやさしいお館さまに……。」" },
      { x: 18, y: 1, type: "chest", item: "honey", count: 3 },
      { x: 1, y: 11, type: "chest", item: "water", count: 4 },
      { x: 18, y: 6, type: "boss", enemy: "takeda", joins: "shingen", text: "武田信玄「風のように速く、火のように激しく。\nこの虎をこえてみよ！」", after: "武田信玄「わっはっは！　見事じゃ。\n負けたからには、力を貸そう。」\n★ 信玄が仲間になった！" }
    ]
  },
  {
    name: "越後の雪国",
    colors: { ground: "#e4f0fa", wall: "#7f9bb8", grass: "#bcd6ec" },
    sky: ["#90a8c8", "#f0f8ff"], music: "snow", enemies: ["snowwolf", "monk"],
    talk: ["第4章　越後の龍", "信玄「次は謙信か。わしと何度も川中島で戦った男よ。」\n信玄「あやつは、敵のわしに塩を送ってくれたこともある。\nほんとうは、まっすぐな男じゃ。」"],
    things: [
      { x: 18, y: 11, type: "chest", item: "book", count: 1 },
      { x: 1, y: 1, type: "inn", price: 50 },
      { x: 3, y: 1, type: "shop", goods: ["herb", "honey", "water", "power", "guard", "life", "magic", "book"], gear: 4 },
      { x: 18, y: 1, type: "chest", item: "honey", count: 4 },
      { x: 1, y: 11, type: "chest", item: "water", count: 4 },
      { x: 18, y: 6, type: "boss", enemy: "uesugi", joins: "kenshin", text: "上杉謙信「義を忘れ、ただ戦うのみ……。来い！」", after: "上杉謙信「目がさめた。義とは、人を守ること。\nこの力、そなたたちに預けよう。」\n★ 謙信が仲間になった！\n(6人いっぱいのときは、メニューの「編成」で入れかえ)" }
    ]
  },
  {
    name: "安土の城",
    colors: { ground: "#4a3f60", wall: "#201830", grass: "#382c50" },
    sky: ["#100820", "#603060"], music: "dark", enemies: ["shadow", "armor"],
    talk: ["最終章　天下の空", "秀吉「お城が、黒いもやに包まれております！」\n家康「もやの正体は、争いを大きくする『大将軍』のようです。」\n信長「みなの力で、空を晴らすぞ！」"],
    things: [
      { x: 18, y: 11, type: "chest", item: "book", count: 2 },
      { x: 9, y: 1, type: "inn", price: 0 },
      { x: 12, y: 1, type: "shop", goods: ["herb", "honey", "water", "power", "guard", "life", "magic", "book"], gear: 5 },
      { x: 18, y: 1, type: "chest", item: "honey", count: 5 },
      { x: 1, y: 11, type: "chest", item: "water", count: 5 },
      { x: 3, y: 4, type: "join", member: "masamune", text: "政宗「おくれて来たが、独眼竜の出番はこれからだ！」\n★ 政宗が仲間になった！\n(6人いっぱいのときは、メニューの「編成」で入れかえ)" },
      { x: 10, y: 2, type: "boss", enemy: "shogun", text: "大将軍「戦え……もっと争え……\nだれが一番強いか、決まるまで！」", after: "大将軍のもやが、朝日にとけていく。\n\n信長「一番を決める戦いは、もう終わりだ。\nこれからは、みなが笑って暮らす国をつくろう。」\n\n天下泰平！　あそんでくれてありがとう！" }
    ]
  },
  {
    name: "瀬戸内の海",
    colors: { ground: "#e8d8a0", wall: "#687890", grass: "#a8c070" },
    sky: ["#60b8f0", "#e0f8ff"], music: "sea", enemies: ["pirate", "seacrab"], talk: [],
    things: [
      { x: 9, y: 1, type: "inn", price: 60 },
      { x: 7, y: 1, type: "shop", goods: ["herb", "honey", "water", "power", "guard", "life", "magic", "book"], gear: 5 },
      { x: 3, y: 4, type: "npc", look: TOWNSMAN, text: "漁師「水ぎわでは、つりも、もぐりもできるぞ。\n気ばらしにどうじゃ。」" },
      { x: 18, y: 6, type: "boss", enemy: "mouri", text: "毛利元就「この海は、一そうも通さぬ！」", after: "毛利元就「まいった。そなたたちの『束の力』、見せてもらった。」\n★ 瀬戸内の海に勝った！" }
    ]
  },
  {
    name: "薩摩の火の山",
    colors: { ground: "#c89878", wall: "#684038", grass: "#a87050" },
    sky: ["#e86848", "#ffd8a0"], music: "desert", enemies: ["gunner", "firebear"], talk: [],
    things: [
      { x: 9, y: 1, type: "inn", price: 60 },
      { x: 12, y: 1, type: "shop", goods: ["herb", "honey", "water", "power", "guard", "life", "magic", "book"], gear: 5 },
      { x: 3, y: 4, type: "npc", look: TOWNSMAN, text: "村人「島津の殿さまは、兄弟なかよしで有名じゃ。\nもやさえなければ、気のいい方なのに。」" },
      { x: 18, y: 6, type: "boss", enemy: "shimazu", text: "島津義弘「ここから先は、一歩も行かせん！」", after: "島津義弘「見事じゃ！　胸のつかえが取れたわい。」\n★ 薩摩の勝負に勝った！" }
    ]
  }
];

// 本編の地図の地形を借りて、戦国の地図を作る
const BASE_TILES = SENGOKU_PLACES.map(function (place, index) { return MAPS[index].tiles; });
MAPS.length = 0;
SENGOKU_PLACES.forEach(function (place, index) {
  place.tiles = BASE_TILES[index];
  place.dark = false;
  MAPS.push(place);
});

// 地面のかざりと、空中をただようもの
SCENERY.length = 0;
SCENERY.push(
  { deco: "flower",  air: "petal" }, { deco: "flower",  air: "leaf" },  { deco: "stone", air: "dust" },
  { deco: "stone",   air: "leaf" },  { deco: "sparkle", air: "snow" },  { deco: "flower", air: "petal" },
  { deco: "sparkle", air: "petal" }, { deco: "stone",   air: "dust" }
);

// ----- タイトルと、はじめの話 -----
drawTitle = function (c, time) {
  const sky = c.createLinearGradient(0, 0, 0, 352);
  sky.addColorStop(0, "#301848");
  sky.addColorStop(1, "#ff9060");
  box(c, sky, 0, 0, 480, 352);
  oval(c, "#ffd860", 240, 210, 70);
  // 城
  shape(c, "#2a1830", [150, 300, 170, 240, 310, 240, 330, 300]);
  for (let i = 0; i < 3; i++) {
    const w = 130 - i * 34;
    const y = 240 - i * 38;
    box(c, "#e8e0d0", 240 - w / 2 + 10, y - 28, w - 20, 28);
    shape(c, "#2a1830", [240 - w / 2 - 14, y - 26, 240 - w / 2 + 12, y - 40, 240 + w / 2 - 12, y - 40, 240 + w / 2 + 14, y - 26]);
  }
  box(c, "#181028", 0, 300, 480, 52);
  ["shingen", "ieyasu", "hero", "hideyoshi", "kenshin"].forEach(function (id, i) {
    drawPerson(c, MEMBERS[id].look, 156 + i * 34, i === 2 ? 298 : 293, "down", 0);
  });
  label(c, "戦国武将モード", 240, 52, 34, "#ffe27a", "center");
  label(c, "〜 天下に笑顔を 〜", 240, 88, 16, "#fff", "center");
};

window.GAME_MODE.opening = [
    "これは、歴史の人物をもとにした、作り話です。",
    "戦国の世。ある日、空に黒いもやが広がり、\n大名たちは、けんかをやめられなくなった。",
    "尾張の若き大名、織田信長は立ち上がる。\n「敵をたおすのではない。もやを晴らして、仲間にするのだ！」",
    "まずは、じい(白いひげの人)に話しかけよう。"
];
