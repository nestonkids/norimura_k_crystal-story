// ===== 長編モード(10章の物語) =====
// 物語のデータ(tale-〇〇.js)を読んで、beastmode.js の土台で組み立てる。
// どの物語を遊ぶかは、long.html?story=ninja のように、アドレスの後ろで決める。

// 場所の雰囲気(色・空・曲・かざり)
const LONG_LOOKS = {
  town:  { colors: { ground: "#8cc858", wall: "#7a5030", grass: "#64a840" }, sky: ["#80c0ff", "#fff0e0"], music: "village", scenery: { deco: "flower",  air: "petal" } },
  woods: { colors: { ground: "#508848", wall: "#345a2c", grass: "#306c2c" }, sky: ["#506878", "#b0c0c8"], music: "forest",  scenery: { deco: "flower",  air: "leaf" } },
  rocks: { colors: { ground: "#988a70", wall: "#4c4236", grass: "#786a58" }, sky: ["#403830", "#a89078"], music: "dark",    scenery: { deco: "stone",   air: "dust" } },
  sand:  { colors: { ground: "#d8c080", wall: "#8a6840", grass: "#b8a050" }, sky: ["#ff9860", "#ffe0b0"], music: "desert",  scenery: { deco: "stone",   air: "sand" } },
  snow:  { colors: { ground: "#e4f0fa", wall: "#7f9bb8", grass: "#bcd6ec" }, sky: ["#90a8c8", "#f0f8ff"], music: "snow",    scenery: { deco: "sparkle", air: "snow" } },
  sea:   { colors: { ground: "#e8d8a0", wall: "#687890", grass: "#a8c070" }, sky: ["#60b8f0", "#e0f8ff"], music: "sea",     scenery: { deco: "shell",   air: "bubble" } },
  night: { colors: { ground: "#4a3f60", wall: "#201830", grass: "#382c50" }, sky: ["#100820", "#603060"], music: "dark",    scenery: { deco: "crystal", air: "mote" } },
  sky:   { colors: { ground: "#d8d0f0", wall: "#8878b8", grass: "#b0c8f0" }, sky: ["#6070e0", "#ffd8f0"], music: "forest",  scenery: { deco: "sparkle", air: "star" } }
};

// どの物語も同じ、仲間の強さと、技の種類
const LONG_STATS = [
  { hp: 46, mp: 14, atk: 13, def: 5, grow: { hp: 11, mp: 3, atk: 3, def: 2 } },
  { hp: 38, mp: 24, atk: 11, def: 4, grow: { hp: 9,  mp: 5, atk: 3, def: 2 } },
  { hp: 62, mp: 14, atk: 14, def: 8, grow: { hp: 13, mp: 3, atk: 3, def: 3 } },
  { hp: 46, mp: 20, atk: 15, def: 5, grow: { hp: 10, mp: 4, atk: 4, def: 2 } }
];
// [MP, おぼえるレベル, 種類, 強さ]
const LONG_SKILLS = [
  [[4, 2, "attack", 1.8], [6, 3, "heal", 45], [7, 5, "multi", 0.9], [8, 9, "buffAtk"], [14, 13, "attackAll", 1.9], [20, 19, "attack", 4.6], [26, 28, "attackAll", 3.4]],
  [[4, 1, "heal", 50], [5, 4, "attack", 2.1], [10, 8, "healAll", 70], [9, 12, "stun"], [18, 19, "healAll", 200], [24, 27, "healAll", 360]],
  [[6, 1, "buffDef"], [6, 4, "attack", 2.2], [9, 10, "attackAll", 1.4], [14, 17, "attack", 4.0], [18, 24, "attack", 5.6]],
  [[6, 1, "attack", 2.5], [9, 6, "multi", 1.1], [11, 12, "attackAll", 1.8], [20, 20, "attackAll", 2.7], [26, 27, "attack", 6.0]]
];

const LONG_STORIES = {};  // tale-〇〇.js が、ここに物語を足す

// アドレスで選ばれた物語を組み立てる
function setupLongStory() {
  const id = new URLSearchParams(location.search).get("story");
  const tale = LONG_STORIES[id] || LONG_STORIES.ninja;
  const key = LONG_STORIES[id] ? id : "ninja";

  const members = {};
  const skills = {};
  tale.members.forEach(function (data, i) {
    const memberId = i === 0 ? "hero" : "ally" + i;
    members[memberId] = Object.assign({ name: data[0], color: data[1], look: { body: data[1], hair: data[2], style: data[3] } }, LONG_STATS[i]);
    skills[memberId] = LONG_SKILLS[i].map(function (s, n) {
      return { name: tale.skills[i][n], mp: s[0], level: s[1], type: s[2], power: s[3] };
    });
  });

  const colors = ["#c85848", "#5878c8", "#58a860", "#c89838", "#8860b0", "#48a0a8"];
  // chapters の1行:[場所, 雰囲気, はじめの会話, 敵1, 形1, 敵2, 形2, ぬし, ぬしの形, 勝負の前, 勝負の後]
  const places = tale.chapters.map(function (row, index) {
    const look = LONG_LOOKS[row[1]];
    const place = {
      name: row[0], colors: look.colors, sky: look.sky, music: look.music,
      talk: index === 0 ? [] : ["第" + index + "章　" + row[0], row[2]],
      enemies: [{ name: row[3], color: colors[index % 6], shape: row[4] }, { name: row[5], color: colors[(index + 3) % 6], shape: row[6] }]
    };
    if (index === 0) place.npc = row[2];
    if (index < 3) place.join = { member: "ally" + (index + 1), text: tale.joins[index] + "\n★ " + tale.members[index + 1][0] + "が仲間になった！" };
    if (row[7]) {
      place.boss = {
        data: { name: row[7], color: colors[(index + 1) % 6], shape: row[8], special: row[7] + "の大わざ" },
        scene: { text: row[9], after: row[10] }
      };
    }
    return place;
  });

  setupBeastMode({
    saveKey: "hikari-long-" + key + "-save",
    title: tale.title, ruby: "", subtitle: tale.subtitle, titleSky: tale.titleSky,
    titleMessage: tale.subtitle, cleared: "物語をやりとげた！",
    villager: { body: "#886848", hair: "#eee", style: "beard" },
    opening: tale.opening, items: tale.items, members: members, skills: skills,
    scenery: tale.chapters.map(function (row) { return LONG_LOOKS[row[1]].scenery; }),
    places: places
  });
  document.title = tale.title + " - 光晶伝説 ルミナスクリスタル";
}
