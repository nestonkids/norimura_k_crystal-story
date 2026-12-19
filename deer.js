// ===== 鹿の物語(鹿が主人公のモード) =====
// 土台は beastmode.js。ここには、この物語のデータを書きます。

(function () {
  const DEER = { animal: "deer", body: "#b8793e", antler: "#f0e0b0", hoof: "#5a3a20" };
  const DOE = { animal: "deer", body: "#c89868", hoof: "#5a3a20" };
  const skill = function (name, mp, level, type, power) { return { name: name, mp: mp, level: level, type: type, power: power }; };

  setupBeastMode({
    saveKey: "hikari-deer-save",
    title: "鹿の物語",
    ruby: "しかのものがたり",
    subtitle: "〜 森の朝を取りもどせ 〜",
    titleSky: ["#103048", "#a8d890", "#1c4028"],
    titleMessage: "森へ出かけよう。",
    cleared: "森に朝がもどった！",
    villager: DOE,
    opening: [
      "ある秋の日、森の奥から黒いきりがあふれ出し、\n生き物たちは、おこりっぽくなってしまった。",
      "わか鹿のコハクは、生えたばかりの角をふって言った。\n「ぼくが、森の朝を取りもどす！」",
      "まずは、まわりの鹿に話しかけてみよう。"
    ],
    items: { herb: "どんぐり", honey: "はちみつ", water: "わき水" },
    members: {
      hero:   { name: "コハク",   color: "#c88840", hp: 46, mp: 14, atk: 13, def: 5, grow: { hp: 11, mp: 3, atk: 3, def: 2 }, look: DEER },
      kurumi: { name: "クルミ",   color: "#d87030", hp: 38, mp: 22, atk: 11, def: 4, grow: { hp: 9,  mp: 5, atk: 3, def: 2 }, look: { animal: "squirrel", body: "#d87838", accent: "#a85020" } },
      yuki:   { name: "ユキ",     color: "#8090c0", hp: 42, mp: 24, atk: 12, def: 5, grow: { hp: 10, mp: 5, atk: 3, def: 2 }, look: { animal: "rabbit", body: "#f0f0f8", belly: "#ffffff" } },
      gen:    { name: "ゲンじい", color: "#408850", hp: 62, mp: 16, atk: 13, def: 9, grow: { hp: 13, mp: 3, atk: 3, def: 3 }, look: { animal: "turtle", body: "#78a858", accent: "#40683c" } }
    },
    skills: {
      hero: [
        skill("角づき", 4, 2, "attack", 1.8), skill("森の歌", 6, 3, "heal", 45), skill("はねとび連げり", 7, 5, "multi", 0.9),
        skill("おたけび", 8, 9, "buffAtk"), skill("落ち葉あらし", 14, 13, "attackAll", 1.9), skill("光る大角", 20, 19, "attack", 4.6)
      ],
      kurumi: [
        skill("どんぐりつぶて", 4, 1, "multi", 0.8), skill("木の実のおべんとう", 10, 7, "healAll", 60),
        skill("くすぐりしっぽ", 9, 12, "stun"), skill("どんぐりの雨", 12, 15, "attackAll", 1.8), skill("秋のごちそう", 18, 22, "healAll", 190)
      ],
      yuki: [
        skill("なめてあげる", 4, 1, "heal", 55), skill("月のはねげり", 6, 5, "attack", 2.3),
        skill("みんなで昼ね", 12, 10, "healAll", 90), skill("雪けむり", 11, 14, "attackAll", 1.6), skill("満月の願い", 18, 20, "healAll", 220)
      ],
      gen: [
        skill("こうらの守り", 6, 1, "buffDef"), skill("どっしり体当たり", 6, 4, "attack", 2.1),
        skill("長生きの知恵", 7, 9, "heal", 110), skill("地ひびき", 12, 14, "attackAll", 1.7), skill("万年の一撃", 18, 21, "attack", 4.4)
      ]
    },
    scenery: [
      { deco: "flower", air: "leaf" }, { deco: "flower", air: "petal" }, { deco: "stone", air: "leaf" },
      { deco: "stone", air: "dust" }, { deco: "sparkle", air: "snow" }, { deco: "sparkle", air: "petal" }
    ],
    places: [
      {
        name: "こもれびの森",
        colors: { ground: "#8cc858", wall: "#7a5030", grass: "#64a840" },
        sky: ["#80c0ff", "#f0ffe0"], music: "village",
        enemies: [{ name: "もやもやキノコ", color: "#c85040", shape: "mush" }, { name: "いたずらウサギ", color: "#b0a0a0", shape: "rabbit" }],
        join: { member: "kurumi", text: "クルミ「コハク！　ひとりで行くなんて、水くさいよ。\nどんぐりを、たくさん持っていくね！」\n★ クルミが仲間になった！" },
        npc: "母鹿「くさむらを歩くと、きりに包まれた子たちが出てくるわ。\nつかれたら『宿』で休むのよ。」"
      },
      {
        name: "きりの谷",
        colors: { ground: "#709878", wall: "#3c5844", grass: "#507858" },
        sky: ["#607888", "#c8d8d0"], music: "forest",
        enemies: [{ name: "きりおばけ", color: "#d0d8e8", shape: "ghost" }, { name: "おこりんぼバチ", color: "#f0c020", shape: "bee" }],
        talk: ["第1章　きりの谷", "クルミ「前が見えないよ……。」\nコハク「耳をすまそう。水の音のほうへ進むんだ。」"],
        join: { member: "yuki", text: "ユキ「足をくじいて、動けなかったの。\n助けてくれてありがとう。けがは、わたしが治すね。」\n★ ユキが仲間になった！" },
        npc: "旅の鹿「谷のクマは、はちみつ好きの、のんびり屋だったんだ。」",
        boss: {
          data: { name: "きりのぬしグマ", color: "#8a5a3a", shape: "bear", special: "きりの大なぎ" },
          scene: { text: "ぬし「グオオ……わしのはちみつを、とりに来たな！」", after: "ぬし「はて、わしは何をおこっておったのかのう。」\n★ 谷のきりが晴れた！" }
        }
      },
      {
        name: "がけの岩場",
        colors: { ground: "#b0a080", wall: "#5c4c3c", grass: "#8a7858" },
        sky: ["#705840", "#e0c098"], music: "dark",
        enemies: [{ name: "やまコウモリ", color: "#584868", shape: "bat" }, { name: "ころころ岩", color: "#9a9088", shape: "rock" }],
        talk: ["第2章　がけの岩場", "ユキ「高いがけ……。」\nコハク「鹿の足なら、のぼれる。ぼくについてきて！」"],
        join: { member: "gen", text: "ゲンじい「ほっほ、ひっくり返って、困っておったのじゃ。\n礼に、このこうらで、みなを守ってやろう。」\n★ ゲンじいが仲間になった！" },
        boss: {
          data: { name: "岩の番人", color: "#8a9088", shape: "golem", special: "がけくずし" },
          scene: { text: "岩の番人「ここは、とおさぬ……。」", after: "岩の番人「目がさめた。道をあけよう。」\n★ 岩場を通れるようになった！" }
        }
      },
      {
        name: "かれ草の原",
        colors: { ground: "#d8c080", wall: "#8a6840", grass: "#b8a050" },
        sky: ["#ff9860", "#ffe0b0"], music: "desert",
        enemies: [{ name: "はさみサソリ", color: "#c86030", shape: "scorpion" }, { name: "とげサボテン", color: "#58a050", shape: "cactus" }],
        talk: ["第3章　かれ草の原", "ゲンじい「ここは昔、花の原っぱじゃった。\nきりのせいで、水が止まってしまったのじゃな。」"],
        npc: "年より鹿「原っぱの大バチは、花がかれて悲しんでおるのじゃ。」",
        boss: {
          data: { name: "女王バチ", color: "#f0c020", shape: "bee", special: "はちの大群" },
          scene: { text: "女王バチ「花をかえせ！　ブンブン！」", after: "女王バチ「あなたたちのせいでは、なかったのね。」\n★ 原っぱに水がもどった！" }
        }
      },
      {
        name: "雪の峠",
        colors: { ground: "#e4f0fa", wall: "#7f9bb8", grass: "#bcd6ec" },
        sky: ["#90a8c8", "#f0f8ff"], music: "snow",
        enemies: [{ name: "雪だるまん", color: "#f0f8ff", shape: "snowman" }, { name: "すべりペンギン", color: "#384868", shape: "penguin" }],
        talk: ["第4章　雪の峠", "クルミ「さむい！」\nコハク「ぼくの毛にくっついて。あと少しだ。」"],
        boss: {
          data: { name: "白い大鹿", color: "#e8f0ff", look: { animal: "deer", body: "#e8f0ff", antler: "#80c0f0", hoof: "#607890" }, special: "ふぶきの角" },
          scene: { text: "白い大鹿「若き鹿よ。その角で、何を守る。」\nコハク「友だちと、森の朝を！」", after: "白い大鹿「よい答えだ。\nきりは『さびしがりの竜』から出ている。行きなさい。」\n★ 峠をこえた！" }
        }
      },
      {
        name: "夜明けの丘",
        colors: { ground: "#4a5860", wall: "#1c2830", grass: "#38484c" },
        sky: ["#100820", "#804870"], music: "dark",
        enemies: [{ name: "かげコウモリ", color: "#403060", shape: "bat" }, { name: "よろいの影", color: "#a8b4c0", shape: "armor" }],
        talk: ["最終章　夜明けの丘", "ユキ「あの大きなかげが、きりの竜……。」\nコハク「こわがらせに来たんじゃない。話をしに行こう。」"],
        boss: {
          data: { name: "きりの竜", color: "#605090", shape: "dragon", special: "黒いきり" },
          scene: {
            text: "きりの竜「ひとりは、いやだ……。\nみんな、きりの中で、まよってしまえ！」",
            after: "きりが晴れて、竜は小さくなった。\nコハク「いっしょに、朝を見よう。」\n\n森に朝がもどった！　あそんでくれてありがとう！"
          }
        }
      }
    ]
  });
})();
