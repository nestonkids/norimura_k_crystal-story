// ===== 獣の物語(獣が主人公のモード) =====
// 土台は beastmode.js。ここには、この物語のデータを書きます。

(function () {
  const WOLF = { animal: "wolf", body: "#7888a0", belly: "#e8e8f0" };
  const CUB = { animal: "wolf", body: "#a89888", belly: "#f0e8e0" };
  const skill = function (name, mp, level, type, power) { return { name: name, mp: mp, level: level, type: type, power: power }; };

  setupBeastMode({
    saveKey: "hikari-kemono-save",
    title: "獣の物語",
    ruby: "けもののものがたり",
    subtitle: "〜 ほえろ、百獣の大地 〜",
    titleSky: ["#280818", "#f89048", "#4a2418"],
    titleMessage: "大地へかけ出そう。",
    cleared: "大地に月がもどった！",
    villager: CUB,
    opening: [
      "百の獣が暮らす大地から、ある夜、月が消えた。\n獣たちは不安になり、なわばり争いを始めた。",
      "はぐれオオカミのガロは、夜空を見上げた。\n「月をさがす。ひとりで……いや、仲間とだ。」",
      "まずは、子オオカミに話しかけてみよう。"
    ],
    items: { herb: "ほしにく", honey: "はちのす", water: "岩清水" },
    members: {
      hero: { name: "ガロ", color: "#7888a0", hp: 48, mp: 14, atk: 14, def: 5, grow: { hp: 11, mp: 3, atk: 3, def: 2 }, look: WOLF },
      kon:  { name: "コン", color: "#e08830", hp: 40, mp: 24, atk: 11, def: 4, grow: { hp: 9,  mp: 5, atk: 3, def: 2 }, look: { animal: "fox", body: "#e88830", belly: "#fff4e0" } },
      don:  { name: "ドン", color: "#8a5a30", hp: 64, mp: 12, atk: 15, def: 8, grow: { hp: 14, mp: 2, atk: 3, def: 3 }, look: { animal: "bear", body: "#8a5a38", belly: "#d8b890" } },
      leo:  { name: "レオ", color: "#d8a030", hp: 52, mp: 18, atk: 16, def: 6, grow: { hp: 11, mp: 3, atk: 4, def: 2 }, look: { animal: "lion", body: "#e8b048", accent: "#a85820" } }
    },
    skills: {
      hero: [
        skill("かみつき", 4, 2, "attack", 1.9), skill("きずなめ", 6, 3, "heal", 45), skill("つめの連撃", 7, 5, "multi", 0.9),
        skill("遠ぼえ", 8, 9, "buffAtk"), skill("群れの突進", 14, 13, "attackAll", 1.9), skill("銀のきば", 20, 19, "attack", 4.7)
      ],
      kon: [
        skill("きつね火", 4, 1, "attack", 2.0), skill("薬草しらべ", 6, 4, "heal", 60), skill("化かしの術", 9, 8, "stun"),
        skill("火の輪", 11, 12, "attackAll", 1.6), skill("秘伝の薬湯", 16, 18, "healAll", 170)
      ],
      don: [
        skill("ふんばる", 6, 1, "buffDef"), skill("大ぶりパンチ", 6, 4, "attack", 2.3),
        skill("はちみつ分け", 10, 9, "healAll", 75), skill("地面たたき", 12, 14, "attackAll", 1.8), skill("山くずし", 18, 21, "attack", 4.6)
      ],
      leo: [
        skill("王者のきば", 7, 1, "attack", 2.6), skill("たてがみの風", 9, 1, "multi", 1.1), skill("百獣の号令", 9, 10, "buffAtk"),
        skill("太陽のほえ声", 16, 16, "attackAll", 2.4), skill("黄金のつめ", 24, 23, "attack", 5.6)
      ]
    },
    scenery: [
      { deco: "flower", air: "petal" }, { deco: "flower", air: "leaf" }, { deco: "stone", air: "dust" },
      { deco: "stone", air: "dust" }, { deco: "sparkle", air: "snow" }, { deco: "sparkle", air: "petal" }
    ],
    places: [
      {
        name: "はじまりの草原",
        colors: { ground: "#c0c860", wall: "#7a5030", grass: "#98a840" },
        sky: ["#80b0f0", "#fff0d0"], music: "village",
        enemies: [{ name: "あれ地ウサギ", color: "#b8a088", shape: "rabbit" }, { name: "ぷるぷる泥", color: "#988058", shape: "slime" }],
        join: { member: "kon", text: "コン「月さがし？　おもしろそうじゃん。\n化かし合いなら、まかせてよ。」\n★ コンが仲間になった！" },
        npc: "子オオカミ「くさむらには、気が立った生き物がいるよ。\nけがをしたら『宿』で休んでね。」"
      },
      {
        name: "くまの森",
        colors: { ground: "#508848", wall: "#345a2c", grass: "#306c2c" },
        sky: ["#506878", "#b0c8b8"], music: "forest",
        enemies: [{ name: "毒キノコ", color: "#8850a0", shape: "mush" }, { name: "あばれバチ", color: "#e8a820", shape: "bee" }],
        talk: ["第1章　くまの森", "コン「この森の大将は、力じまんのイノシシらしいよ。」\nガロ「力くらべなら、受けて立つ。」"],
        join: { member: "don", text: "ドン「おいら、ハチに追いかけられてたんだ。\n助かったよ。力仕事なら、まかせて！」\n★ ドンが仲間になった！" },
        npc: "旅のキツネ「月が消えてから、大将はねむれなくて、いらいらしてるんだ。」",
        boss: {
          data: { name: "大イノシシのゴウ", color: "#705040", shape: "bear", special: "まっしぐら" },
          scene: { text: "ゴウ「おれの森に、勝手に入るな！」", after: "ゴウ「……強いな。月のことなら、南の岩山で聞け。」\n★ 森を通れるようになった！" }
        }
      },
      {
        name: "ししの岩山",
        colors: { ground: "#c8a878", wall: "#684c34", grass: "#a88858" },
        sky: ["#905830", "#f0c890"], music: "dark",
        enemies: [{ name: "岩ころがし", color: "#a89078", shape: "rock" }, { name: "夜コウモリ", color: "#483858", shape: "bat" }],
        talk: ["第2章　ししの岩山", "ドン「てっぺんに、王様がいるんだって。」\nガロ「王なら、月が消えたわけを知っているかもしれない。」"],
        join: { member: "leo", text: "レオ「王などと呼ばれても、月ひとつ守れなかった。\nわたしも、ただの仲間として行こう。」\n★ レオが仲間になった！" },
        boss: {
          data: { name: "石の守り神", color: "#a09080", shape: "golem", special: "岩くずれ" },
          scene: { text: "守り神「力なきものは、王に会えぬ。」", after: "守り神「みとめよう。王は、おくにおられる。」\n★ 岩山の門が開いた！" }
        }
      },
      {
        name: "かわきの砂地",
        colors: { ground: "#e8cc88", wall: "#98704c", grass: "#c8a860" },
        sky: ["#ff8850", "#ffe0a0"], music: "desert",
        enemies: [{ name: "砂サソリ", color: "#d07838", shape: "scorpion" }, { name: "歩くサボテン", color: "#60a058", shape: "cactus" }],
        talk: ["第3章　かわきの砂地", "レオ「月の光がないと、夜の露もおりぬ。\n大地がかわいていく……。」"],
        npc: "子オオカミ「大ガニのおじさん、水たまりがなくなって、おこってるよ。」",
        boss: {
          data: { name: "砂の大ガニ", color: "#d85830", shape: "crab", special: "大ばさみ" },
          scene: { text: "大ガニ「水をよこせ！　カチカチ！」", after: "大ガニ「すまん。のどがかわいて、どうかしていた。」\n★ 砂地をこえた！" }
        }
      },
      {
        name: "こおりの山",
        colors: { ground: "#e4f0fa", wall: "#7f9bb8", grass: "#bcd6ec" },
        sky: ["#607898", "#e0f0ff"], music: "snow",
        enemies: [{ name: "雪だるまん", color: "#f0f8ff", shape: "snowman" }, { name: "こおりおばけ", color: "#b0d8f8", shape: "ghost" }],
        talk: ["第4章　こおりの山", "コン「ガロ、昔はこの山の群れにいたんでしょ？」\nガロ「……ああ。けんかをして、飛び出した。」"],
        boss: {
          data: { name: "銀の長オオカミ", color: "#d8e0f0", look: { animal: "wolf", body: "#d8e0f0", belly: "#ffffff" }, special: "ふぶきの遠ぼえ" },
          scene: { text: "長「群れをすてた者が、何をしに来た。」\nガロ「あやまりに。そして、月を取りもどしに。」", after: "長「……大きくなったな。\n月は、空の大ダコが、かかえこんでいる。」\n★ 山をこえた！" }
        }
      },
      {
        name: "月見の頂",
        colors: { ground: "#4a4468", wall: "#1c1830", grass: "#383458" },
        sky: ["#080820", "#484088"], music: "dark",
        enemies: [{ name: "かげコウモリ", color: "#302850", shape: "bat" }, { name: "星くず岩", color: "#8880b8", shape: "rock" }],
        talk: ["最終章　月見の頂", "ドン「月だ！　でっかいタコが、だきついてる！」\nレオ「行くぞ、みなの者。いや……みんな！」"],
        boss: {
          data: { name: "月だき大ダコ", color: "#c85888", shape: "octopus", special: "まっ黒すみ" },
          scene: {
            text: "大ダコ「この光は、わたしのもの。\n暗い海の底は、もういやなの！」",
            after: "ガロ「ひとりじめしなくても、月はおまえも照らす。」\n大ダコは、そっと月をはなした。\n\n大地に月がもどった！　あそんでくれてありがとう！"
          }
        }
      }
    ]
  });
})();
