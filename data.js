// ===== ゲームのデータ =====
// ここの文章や数字を変えると、自分だけの物語にできます。

// 仲間のデータ(hp・mp・atk・def は レベル1の強さ、grow はレベルアップで増える量)
const MEMBERS = {
  hero: { name: "ソラ", color: "#e0453a", hp: 45, mp: 12, atk: 12, def: 5, grow: { hp: 11, mp: 3, atk: 3, def: 2 } },
  mina: { name: "ミナ", color: "#e86bb0", hp: 36, mp: 24, atk: 8, def: 4, grow: { hp: 8, mp: 5, atk: 2, def: 2 } },
  gal:  { name: "ガル", color: "#3a6fd0", hp: 62, mp: 8, atk: 15, def: 7, grow: { hp: 14, mp: 2, atk: 3, def: 2 } },
  rin:  { name: "リン", hp: 42, mp: 18, atk: 13, def: 5, grow: { hp: 10, mp: 3, atk: 3, def: 2 } },
  popo: { name: "ポポ", hp: 32, mp: 32, atk: 9, def: 3, grow: { hp: 7, mp: 6, atk: 3, def: 1 } }
};

// とくぎ(level 以上になると使える)
// multi=3回こうげき / buffAtk=全員の力アップ / buffDef=全員の守りアップ / stun=敵を眠らせる
// type: attack=1体を攻撃 / attackAll=全体を攻撃 / heal=1人回復 / healAll=全員回復
const SKILLS = {
  hero: [
    { name: "ひかりぎり", mp: 4, level: 2, type: "attack", power: 1.8 },
    { name: "ひかりの輪",   mp: 7, level: 5, type: "attackAll", power: 1.2 },
    { name: "たいようぎり", mp: 9, level: 8, type: "attack", power: 3.0 },
    { name: "ゆうきの声",   mp: 8, level: 11, type: "buffAtk" },
    { name: "にじいろぎり", mp: 16, level: 18, type: "attack", power: 4.5 }
  ],
  mina: [
    { name: "いやしの歌", mp: 4, level: 1, type: "heal", power: 45 },
    { name: "ほしのしずく", mp: 5, level: 4, type: "attack", power: 2.2 },
    { name: "にじの歌", mp: 10, level: 7, type: "healAll", power: 60 },
    { name: "まもりの歌",   mp: 8, level: 10, type: "buffDef" },
    { name: "大合唱",       mp: 18, level: 17, type: "healAll", power: 180 }
  ],
  gal: [
    { name: "大岩くだき", mp: 4, level: 1, type: "attack", power: 1.7 },
    { name: "じならし",       mp: 6, level: 6, type: "attackAll", power: 1.1 },
    { name: "山びこアタック", mp: 8, level: 9, type: "attack", power: 2.8 },
    { name: "鉄のかべ",     mp: 7, level: 13, type: "buffDef" },
    { name: "大地わり",     mp: 14, level: 19, type: "attackAll", power: 2.2 }
  ],
  rin: [
    { name: "れんぞくうち", mp: 5, level: 1, type: "multi", power: 0.9 },
    { name: "矢のあめ",     mp: 8, level: 12, type: "attackAll", power: 1.5 },
    { name: "おうえん",     mp: 7, level: 16, type: "buffAtk" },
    { name: "ながれぼしの矢", mp: 13, level: 21, type: "attack", power: 4.2 }
  ],
  popo: [
    { name: "ほのおの玉",   mp: 6, level: 1, type: "attack", power: 2.4 },
    { name: "ねむりの粉",   mp: 7, level: 1, type: "stun" },
    { name: "こおりの雨",   mp: 11, level: 15, type: "attackAll", power: 1.8 },
    { name: "ほし降らし",   mp: 20, level: 22, type: "attackAll", power: 2.8 }
  ]
};

// どうぐ
const ITEMS = {
  herb:  { name: "やくそう", price: 10, type: "hp", power: 50 },
  honey: { name: "とくせいハチミツ", price: 40, type: "hp", power: 150 },
  water: { name: "まほうの水", price: 30, type: "mp", power: 25 },

  // 使うと、ずっと強くなれるアイテム(移動中だけ使える)
  power:  { name: "ちからのたね",   price: 150, type: "atk",   power: 4,  boost: true },
  guard:  { name: "まもりのたね",   price: 150, type: "def",   power: 3,  boost: true },
  life:   { name: "いのちの実",     price: 180, type: "maxhp", power: 20, boost: true },
  magic:  { name: "ふしぎの実",     price: 180, type: "maxmp", power: 6,  boost: true },
  book:   { name: "たつじんの本",   price: 600, type: "level", power: 1,  boost: true }
};

// モンスター(もやもやに取りつかれた生き物たち)
const ENEMIES = {
  slime:   { name: "ぷるぷる",     color: "#5ccc6a", hp: 28,  atk: 11, def: 2,  exp: 8,   gold: 6 },
  rabbit:  { name: "あばれウサギ", color: "#e8d8d0", hp: 34,  atk: 13, def: 3,  exp: 11,  gold: 8 },
  mush:    { name: "おこりキノコ", color: "#d9574a", hp: 52,  atk: 19, def: 5,  exp: 20,  gold: 14 },
  bee:     { name: "ぶんぶんバチ", color: "#f2c230", hp: 44,  atk: 22, def: 4,  exp: 22,  gold: 15 },
  bat:     { name: "いたずらコウモリ", color: "#7a5aa8", hp: 70,  atk: 28, def: 8,  exp: 36,  gold: 22 },
  rock:    { name: "ごろごろ岩",   color: "#9a9088", hp: 95,  atk: 30, def: 15, exp: 45,  gold: 28 },
  scorpion:{ name: "すなサソリ",   color: "#c07838", hp: 115, atk: 40, def: 14, exp: 70,  gold: 40 },
  cactus:  { name: "おどりサボテン", color: "#3f9e5a", hp: 135, atk: 38, def: 12, exp: 75,  gold: 44 },
  penguin: { name: "すべりペンギン", color: "#46618c", hp: 165, atk: 50, def: 18, exp: 115, gold: 60 },
  snowman: { name: "ゆきだるまん", color: "#eef6ff", hp: 190, atk: 52, def: 20, exp: 130, gold: 66 },
  ghost:   { name: "かげぼうし",   color: "#8d86b8", hp: 220, atk: 62, def: 22, exp: 190, gold: 85 },
  armor:   { name: "からっぽよろい", color: "#a8b4c0", hp: 260, atk: 66, def: 30, exp: 220, gold: 100 },

  crab:    { name: "はさみガニ",   color: "#e8604a", hp: 330, atk: 98,  def: 44, exp: 380, gold: 140 },
  jelly:   { name: "ふわふわクラゲ", color: "#b8a0f0", hp: 300, atk: 104, def: 30, exp: 360, gold: 135 },
  cloud:   { name: "いじけ雲",     color: "#c8d0e8", hp: 430, atk: 124, def: 46, exp: 600, gold: 180 },
  star:    { name: "まいご星",     color: "#ffd84a", hp: 390, atk: 132, def: 52, exp: 640, gold: 200 },

  // ここからボス
  bossForest: { name: "森のぬし もりクマ",   color: "#9a6a3c", hp: 360,  atk: 24, def: 5,  exp: 90,   gold: 80,  boss: true },
  bossCave:   { name: "どうくつ王 ゴーレム", color: "#8f7f70", hp: 1000, atk: 42, def: 14, exp: 220,  gold: 150, boss: true },
  bossDesert: { name: "すなあらしの竜",      color: "#d08a2a", hp: 2300, atk: 60, def: 18, exp: 480,  gold: 250, boss: true },
  bossSnow:   { name: "こおりの女王",        color: "#8fd4f0", hp: 4000, atk: 76, def: 24, exp: 900,  gold: 400, boss: true },
  bossLast:   { name: "もやもや大王",        color: "#5b3c88", hp: 5500, atk: 87, def: 32, exp: 2000, gold: 999, boss: true },
  bossSea:    { name: "うずしおダコ",   color: "#d05890", hp: 9000,  atk: 128, def: 45, exp: 5000, gold: 1500, boss: true },
  bossMoon:   { name: "ひとりぼっちの月", color: "#e8e0a0", hp: 12000, atk: 140, def: 55, exp: 9000, gold: 3000, boss: true }
};

// ===== マップ =====
// # かべ  . 道  , くさむら(モンスターが出る)  ~ 水  T 木
// 左はしの出口で前の場所へ、右はしの出口で次の場所へ進みます。
// things の type:
//   npc=話すだけ / inn=宿屋 / shop=お店 / chest=宝箱 / boss=ボス / join=仲間になる
const MAPS = [
  {
    name: "はじまりの村",
    colors: { ground: "#7ec850", wall: "#8a5a2b", grass: "#5aa83a" },
    enemies: ["slime", "rabbit"],
    tiles: [
      "TTTTTTTTTTTTTTTTTTTT",
      "T.....T.......,,,,,T",
      "T.###...........,,,T",
      "T.###.....###.....,T",
      "T.........###......T",
      "T..................T",
      "...................." ,
      "T..................T",
      "T..~~~.......,,,,,,T",
      "T..~~~......,,,,,,,T",
      "T..~~~......,,,,,,,T",
      "T...........,,,,,,,T",
      "TTTTTTTTTTTTTTTTTTTT"
    ],
    things: [
      { x: 18, y: 1, type: "chest", item: "power", count: 1 },
      { x: 5, y: 4, type: "npc", text: "長老「ソラよ、5つの国を照らすクリスタルが、もやもや大王に黒くそめられてしまった。\n東へ進み、クリスタルのかけらを取りもどしておくれ。」\n長老「まずは村のくさむらで、うでをみがくとよいぞ。」" },
      { x: 8, y: 2, type: "inn", price: 5 },
      { x: 14, y: 4, type: "shop", goods: ["herb", "water"], gear: 1 },
      { x: 2, y: 11, type: "chest", item: "herb", count: 3 }
    ]
  },
  {
    name: "ささやきの森",
    colors: { ground: "#4f8f45", wall: "#35602c", grass: "#2f7030" },
    enemies: ["mush", "bee", "rabbit"],
    tiles: [
      "TTTTTTTTTTTTTTTTTTTT",
      "T,,,,TT......TT,,,,T",
      "T,,,,TT.TTTT.TT,,,,T",
      "T,,.....TTTT.......T",
      "TTT.TTTTT,,,,TTTTT.T",
      "T...T,,,,,,,,,,,,T.T",
      "..TTT,,TTTTTTT,,.T..",
      "T.T..,,T,,,,,T,,.T.T",
      "T.T.TTTT,,,,,T,,.T.T",
      "T.....,,,,TTTT,,...T",
      "TTTTT.TTT,,,,,,TTTTT",
      "T,,,,.....TTTT,,,,,T",
      "TTTTTTTTTTTTTTTTTTTT"
    ],
    things: [
      { x: 18, y: 11, type: "chest", item: "life", count: 1 },
      { x: 3, y: 7, type: "join", member: "mina", text: "ミナ「あなたもクリスタルをさがしているの？\nわたしの歌は、きずをいやせるのよ。いっしょに行くわ！」\n★ ミナが仲間になった！" },
      { x: 1, y: 1, type: "chest", item: "herb", count: 4 },
      { x: 18, y: 1, type: "chest", item: "water", count: 2 },
      { x: 18, y: 6, type: "boss", enemy: "bossForest", text: "もりクマ「グルル……森がくるしい……だれも通さないぞ！」", after: "もりクマ「ふう、すっきりした。ありがとう。\nこのかけらを持っていきなさい。」\n★ みどりのかけらを手に入れた！" }
    ]
  },
  {
    name: "こだまのどうくつ",
    colors: { ground: "#8c7b6b", wall: "#463a31", grass: "#6d5d50" },
    enemies: ["bat", "rock"],
    tiles: [
      "####################",
      "#,,,,#.....#,,,,,,,#",
      "#,##,#.###.#,#####,#",
      "#,##...#,,....#,,,,#",
      "#,#####~~~~##.#,####",
      "#,,,,,#~~~~#,.,,,,,#",
      "..###.#####,,####...",
      "#.#,,.,,,,#,,#,,,#.#",
      "#.#,####,,...#,#,#.#",
      "#...#,,,,####..#...#",
      "###.#,##,,,,,,,#####",
      "#,,.......####,,,,,#",
      "####################"
    ],
    things: [
      { x: 18, y: 1, type: "chest", item: "guard", count: 2 },
      { x: 3, y: 9, type: "join", member: "gal", text: "ガル「道にまよって、はらぺこだったんだ。たすかったぜ。\nおれの力もかしてやる！」\n★ ガルが仲間になった！" },
      { x: 9, y: 1, type: "inn", price: 15 },
      { x: 7, y: 1, type: "shop", goods: ["herb", "honey", "water", "power", "guard"], gear: 2 },
      { x: 1, y: 1, type: "chest", item: "honey", count: 2 },
      { x: 18, y: 11, type: "chest", item: "water", count: 3 },
      { x: 18, y: 6, type: "boss", enemy: "bossCave", text: "ゴーレム「ゴゴゴ……ココハ……トオサヌ……」", after: "ゴーレム「メガ サメタ。レイヲ イウ。」\n★ ちゃいろのかけらを手に入れた！" }
    ]
  },
  {
    name: "かげろう砂漠",
    colors: { ground: "#e8c878", wall: "#b08850", grass: "#d0a850" },
    enemies: ["scorpion", "cactus"],
    tiles: [
      "####################",
      "#.....,,,,,,,,,,,,,#",
      "#.###.,,,,###,,,,,,#",
      "#.###.,,,,###,,,,,,#",
      "#.....,,,,,,,,,,##,#",
      "#.....,,,,,,,,,,##,#",
      "....................",
      "#,,,,,,,,~~~~,,,,,,#",
      "#,,##,,,~~~~~~,,,,,#",
      "#,,##,,,,~~~~,,##,,#",
      "#,,,,,,,,,,,,,,##,,#",
      "#,,,,,,,,,,,,,,,,,,#",
      "####################"
    ],
    things: [
      { x: 18, y: 11, type: "chest", item: "magic", count: 2 },
      { x: 1, y: 1, type: "inn", price: 30 },
      { x: 5, y: 2, type: "shop", goods: ["herb", "honey", "water", "power", "guard", "life", "magic"], gear: 3 },
      { x: 2, y: 5, type: "npc", text: "旅人「この先の竜は、とても強いわ。\nお店でそうびを強くして、ハチミツを多めに持っていくといいわよ。」" },
      { x: 18, y: 1, type: "chest", item: "honey", count: 3 },
      { x: 1, y: 11, type: "chest", item: "water", count: 4 },
      { x: 18, y: 6, type: "boss", enemy: "bossDesert", text: "竜「すなよ、うずまけ！　わしの前を通れると思うな！」", after: "竜「わしとしたことが、もやもやに負けておったか。」\n★ きいろのかけらを手に入れた！" }
    ]
  },
  {
    name: "しろがね雪山",
    colors: { ground: "#e4f0fa", wall: "#7f9bb8", grass: "#bcd6ec" },
    enemies: ["penguin", "snowman"],
    tiles: [
      "####################",
      "#...#,,,,,,#,,,,,,,#",
      "#...#,####,#,#####,#",
      "#...,,#,,,,,,#,,,,,#",
      "##.####,####,#,###,#",
      "#,.,,,,,#~~#,,,#,,,#",
      "..####,,#~~#,###,...",
      "#,#,,,,,####,,,,,#.#",
      "#,#,####,,,,,###,#.#",
      "#,,,#,,,,###,,,#,,,#",
      "#,###,##,,,#,#,###,#",
      "#,,,,,,,,#,,,#,,,,,#",
      "####################"
    ],
    things: [
      { x: 18, y: 11, type: "chest", item: "book", count: 1 },
      { x: 1, y: 1, type: "inn", price: 50 },
      { x: 3, y: 1, type: "shop", goods: ["herb", "honey", "water", "power", "guard", "life", "magic", "book"], gear: 4 },
      { x: 18, y: 1, type: "chest", item: "honey", count: 4 },
      { x: 1, y: 11, type: "chest", item: "water", count: 4 },
      { x: 18, y: 6, type: "boss", enemy: "bossSnow", text: "女王「すべてをこおらせてしまえば、かなしいこともなくなるのです……」", after: "女王「あたたかい……。わたしは大切なことをわすれていました。」\n★ あおいかけらを手に入れた！" }
    ]
  },
  {
    name: "よやみの城",
    colors: { ground: "#4a3f6b", wall: "#1f1838", grass: "#382c58" },
    enemies: ["ghost", "armor"],
    tiles: [
      "####################",
      "#,,,,,,,#....#,,,,,#",
      "#,#####,#....#,###,#",
      "#,#,,,#,##..##,#,,,#",
      "#,#,#,#,,,..,,,#,#,#",
      "#,,,#,,,##..####,#,#",
      "..#######,..,,,,,...",
      "#.#,,,,,#,..#####,,#",
      "#.#,###,,,..#,,,,,##",
      "#...#,#####,,,###,,#",
      "###,,,#,,,,,##,,,#,#",
      "#,,,#,,,###,,,,#,,,#",
      "####################"
    ],
    things: [
      { x: 18, y: 11, type: "chest", item: "book", count: 2 },
      { x: 9, y: 1, type: "inn", price: 0 },
      { x: 12, y: 1, type: "shop", goods: ["herb", "honey", "water", "power", "guard", "life", "magic", "book"], gear: 5 },
      { x: 18, y: 1, type: "chest", item: "honey", count: 5 },
      { x: 1, y: 11, type: "chest", item: "water", count: 5 },
      { x: 10, y: 2, type: "boss", enemy: "bossLast", text: "大王「よくぞ来た。ひかりなど、すべてもやもやで包んでやろう！」", after: "大王「ああ……わたしは、さびしかっただけなのかもしれない。」\n\n5つのかけらが集まり、クリスタルがかがやきを取りもどした！\n世界に明るい朝がやってきた。\n\nところが、夜になっても月が出てこない……\n★ 東の道から、海辺へ行けるようになった！" }
    ]
  },
  {
    name: "しおさいの海辺",
    colors: { ground: "#ecd9a0", wall: "#8a6a50", grass: "#d8c078" },
    enemies: ["crab", "jelly"],
    tiles: [
      "####################",
      "#....,,,,,,~~~~~~~~#",
      "#....,,,,,,,~~~~~~~#",
      "#....,,,,,,,,,~~~~~#",
      "#.....,,##,,,,,,~~~#",
      "#.....,,##,,,,,,,,,#",
      "....................",
      "#,,,,,,,,,,,,##,,,,#",
      "#,,~~,,,,,,,,##,,,,#",
      "#,~~~~,,,##,,,,,,,,#",
      "#,,~~,,,,##,,,,~~,,#",
      "#,,,,,,,,,,,,,~~~~,#",
      "####################"
    ],
    things: [
      { x: 1, y: 1, type: "inn", price: 80 },
      { x: 3, y: 1, type: "shop", goods: ["herb", "honey", "water", "power", "guard", "life", "magic", "book"], gear: 6 },
      { x: 18, y: 11, type: "chest", item: "book", count: 2 },
      { x: 1, y: 11, type: "chest", item: "honey", count: 6 },
      { x: 4, y: 4, type: "npc", text: "りょうし「月が出ないから、潮の満ち引きがおかしいんだ。\nこの先の大ダコが、空への道を知っているらしいぞ。」" },
      { x: 18, y: 6, type: "boss", enemy: "bossSea", text: "うずしおダコ「ぐるぐるぐる……目が回って、止まれないのだー！」", after: "うずしおダコ「やっと止まれたのだ。お礼に、虹の橋をかけるのだ！」\n★ 天空へ行けるようになった！" }
    ]
  },
  {
    name: "天空のにわ",
    colors: { ground: "#d8e4ff", wall: "#8890d0", grass: "#b8c8f8" },
    enemies: ["cloud", "star"],
    tiles: [
      "####################",
      "#....#,,,,,,,,,,,,,#",
      "#....#,####,,####,,#",
      "#....,,#,,,,,,,,#,,#",
      "#....,,#,,####,,#,,#",
      "##.###,#,,#,,#,,,,,#",
      "......,,,,,,,,,,,..#",
      "#,###,,#,,#,,#,,,,,#",
      "#,#,,,,#,,####,,#,,#",
      "#,#,###,,,,,,,,,#,,#",
      "#,,,#,,,####,,###,,#",
      "#,,,,,,,,,,,,,,,,,,#",
      "####################"
    ],
    things: [
      { x: 1, y: 1, type: "inn", price: 0 },
      { x: 3, y: 1, type: "shop", goods: ["herb", "honey", "water", "power", "guard", "life", "magic", "book"], gear: 7 },
      { x: 18, y: 1, type: "chest", item: "book", count: 3 },
      { x: 1, y: 11, type: "chest", item: "honey", count: 8 },
      { x: 18, y: 11, type: "chest", item: "water", count: 8 },
      { x: 17, y: 6, type: "boss", enemy: "bossMoon", text: "月「だれも、夜のわたしを見てくれない。\nそれなら、もう光らなくていい……」", after: "月「わたしを、むかえに来てくれたのですね。」\n\n夜空に、まんまるの月がもどってきた。\nソラたちは、いつまでもそれを見上げていた。\n\nゲームクリア！ あそんでくれてありがとう！" }
    ]
  }
];
