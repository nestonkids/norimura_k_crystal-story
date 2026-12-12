// ===== 見た目・物語・おねがい のデータ =====
// data.js のデータに、追加の情報をくっつけています。

// 仲間の見た目
MEMBERS.hero.look = { body: "#e0453a", hair: "#6a3a18", style: "spike" };
MEMBERS.mina.look = { body: "#e86bb0", hair: "#f0b030", style: "long" };
MEMBERS.gal.look  = { body: "#3a6fd0", hair: "#503020", style: "beard" };
MEMBERS.rin.look  = { body: "#3aa860", hair: "#2a2a50", style: "long" };
MEMBERS.popo.look = { body: "#8a50c0", hair: "#f08040", style: "spike" };

// モンスターの形
const SHAPES = {
  slime: "slime", rabbit: "rabbit", mush: "mush", bee: "bee", bat: "bat", rock: "rock",
  scorpion: "scorpion", cactus: "cactus", penguin: "penguin", snowman: "snowman",
  ghost: "ghost", armor: "armor", bossForest: "bear", bossCave: "golem",
  bossDesert: "dragon", bossSnow: "queen", bossLast: "last",
  crab: "crab", jelly: "jelly", cloud: "cloud", star: "star", bossSea: "octopus", bossMoon: "moon"
};
for (const id of Object.keys(SHAPES)) ENEMIES[id].shape = SHAPES[id];

// ボスの「ためこうげき」の名前
ENEMIES.bossForest.special = "大地ゆらし";
ENEMIES.bossCave.special = "いわなだれ";
ENEMIES.bossDesert.special = "すなあらし";
ENEMIES.bossSnow.special = "ふぶきの舞";
ENEMIES.bossLast.special = "よやみの波";
ENEMIES.bossSea.special = "大うずまき";
ENEMIES.bossMoon.special = "月のなみだ";

// 場所ごとの空の色・曲・章の会話(はじめて来たときに流れる)
const CHAPTERS = [
  { sky: ["#6fb8ff", "#d8f0ff"], music: "field", talk: [] },
  { sky: ["#3d7a60", "#b8e0b0"], music: "field", talk: [
    "第1章　ささやきの森",
    "木の葉が、くるしそうにざわめいている。\nソラ「森全体が、もやもやしてる……」\nソラ「どこかで、だれかが歌っている声がするぞ。」" ] },
  { sky: ["#1c1612", "#6a5848"], music: "dark", talk: [
    "第2章　こだまのどうくつ",
    "ミナ「くらいね……。声がひびくわ。」\nソラ「おーい！」\n（おーい……おーい……）\n（……はらへった……）\nミナ「いま、ちがう声がしなかった？」" ] },
  { sky: ["#ff9c50", "#ffe8a8"], music: "field", talk: [
    "第3章　かげろう砂漠",
    "ガル「あっちい！　どうくつの次は砂漠かよ。」\nミナ「でも、かけらはあと3つ。がんばりましょう。」\nソラ「長老の言っていたとおりだ。進むほど、もやもやがこい。」" ] },
  { sky: ["#8aa8d0", "#f0f8ff"], music: "field", talk: [
    "第4章　しろがね雪山",
    "ミナ「見て、山の上だけ、ずっと吹雪いているわ。」\nガル「だれかが、泣いてるみたいな風の音だな。」\nソラ「行こう。きっと、こまっている人がいる。」" ] },
  { sky: ["#0c0820", "#503878"], music: "dark", talk: [
    "第5章　よやみの城",
    "ソラ「ここが、もやもや大王の城……」\nミナ「ソラ。あなたと旅ができて、よかった。」\nガル「おいおい、お別れみたいに言うなって。\n帰ったら、みんなで腹いっぱい食うんだからな！」" ] },
  { sky: ["#40a8e0", "#c0f0f0"], music: "field", talk: [
    "第6章　しおさいの海辺",
    "ミナ「大王は元にもどったのに、月が出ないなんて……」\nソラ「まだ、どこかで泣いている人がいるんだ。」" ] },
  { sky: ["#101850", "#7080d0"], music: "dark", talk: [
    "最終章　天空のにわ",
    "ガル「うおお、雲の上だ！」\nソラ「あそこに、月がいる。行こう、みんな！」" ] }
];
CHAPTERS.forEach(function (chapter, index) {
  MAPS[index].sky = chapter.sky;
  MAPS[index].music = chapter.music;
  MAPS[index].talk = chapter.talk;
});

// おねがい(サブクエスト):指定のモンスターのもやもやを晴らすと、ごほうび
const QUESTS = {
  slime: {
    title: "畑を守れ", enemy: "slime", need: 3, reward: { item: "power", count: 1 }, gold: 30,
    ask: "農家「くさむらのぷるぷるが、畑に入りこんでこまっとる。\n3びき、もやもやを晴らしてくれんか？」"
  },
  mush: {
    title: "キノコのおこりんぼ", enemy: "mush", need: 4, reward: { item: "life", count: 2 }, gold: 80,
    ask: "きこり「おこりキノコのせいで仕事にならないんだ。\n4体しずめてくれたら、お礼をするよ。」"
  },
  rock: {
    title: "道ふさぎの岩", enemy: "rock", need: 4, reward: { item: "guard", count: 2 }, gold: 150,
    ask: "あなほり職人「ごろごろ岩が道をふさぐんだよ。\n4体おとなしくさせてくれ！」"
  },
  cactus: {
    title: "おどりを止めて", enemy: "cactus", need: 4, reward: { item: "book", count: 1 }, gold: 200,
    ask: "おどり子「サボテンがおどりすぎて、ステージが穴だらけ。\n4体、落ちつかせてちょうだい。」"
  },
  snowman: {
    title: "雪だるまの大行進", enemy: "snowman", need: 5, reward: { item: "book", count: 2 }, gold: 400,
    ask: "雪かき名人「ゆきだるまんが道に雪をまきちらすのさ。\n5体しずめてくれ。」"
  }
};

// 町の人を追加(look は見た目)
const VILLAGER = { body: "#7a52b3", hair: "#444", style: "short" };
const GRANNY = { body: "#807060", hair: "#ddd", style: "long" };
const WORKER = { body: "#4f8a50", hair: "#7a4a20", style: "short" };

MAPS[0].things.push(
  { x: 10, y: 9, type: "quest", quest: "slime", look: WORKER },
  { x: 4, y: 7, type: "npc", look: GRANNY, text: "おばあさん「くさむらを歩くと、モンスターが出るよ。\nあぶなくなったら『宿』で休みなさい。記録もしてくれるからね。」" },
  { x: 12, y: 2, type: "npc", look: VILLAGER, text: "村人「敵が力をためはじめたら、次は大わざが来るぞ。\n『ぼうぎょ』をすれば、ぐっと楽になる。」" }
);
MAPS[1].things.push(
  { x: 1, y: 5, type: "quest", quest: "mush", look: WORKER },
  { x: 16, y: 3, type: "npc", look: VILLAGER, text: "旅人「森のぬしは、もともと心のやさしいクマなんだ。\nどうか、もとにもどしてやってくれ。」" }
);
MAPS[2].things.push({ x: 5, y: 7, type: "quest", quest: "rock", look: WORKER });
MAPS[3].things.push({ x: 3, y: 4, type: "quest", quest: "cactus", look: { body: "#d04070", hair: "#222", style: "long" } });
MAPS[4].things.push(
  { x: 3, y: 3, type: "quest", quest: "snowman", look: WORKER },
  { x: 1, y: 2, type: "npc", look: GRANNY, text: "山の老人「女王さまは昔、春がだいすきだった。\n大切な友だちと別れてから、冬をおわらせなくなったのじゃ。」" }
);

// 新しい仲間
MAPS[3].things.push({ x: 4, y: 4, type: "join", member: "rin",
  text: "リン「あなたたち、あの竜のところへ行くの？\n弓なら、まかせて。いっしょに行くよ！」\n★ リンが仲間になった！" });
MAPS[4].things.push({ x: 3, y: 2, type: "join", member: "popo",
  text: "ポポ「ぼく、まほうつかいの見ならいなんだ。\n寒くて動けなかったの。連れていって！」\n★ ポポが仲間になった！" });

// 前からいる人の見た目
MAPS[0].things.find(function (t) { return t.type === "npc" && t.x === 5; }).look = { body: "#c8a860", hair: "#eee", style: "beard" };
