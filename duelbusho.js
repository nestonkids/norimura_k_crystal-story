// ===== 勝ち抜き戦の戦国武将(10人ごとに現れる) =====
// 名前は実在の武将。戦い方と持っている刀は、ゲーム用に考えたもの。
// sword=持つ刀、crest=兜のかざり、chain=続けて切る確率、tsuki=突きの出しやすさ、kasumi=霞の構えのとりやすさ

const BUSHO = [
  { name: "織田信長", short: "信長", tag: "天下布武。するどい攻めに気をつけよ。",
    color: "#30283c", shade: "#181020", helmet: "#282028", crest: "plate",  sword: "最上光忠",   chain: 0.6,  tsuki: 0.04, kasumi: 1 },
  { name: "豊臣秀吉", short: "秀吉", tag: "身軽で知恵者。すきをすぐに突いてくる。",
    color: "#c09020", shade: "#806010", helmet: "#3a2c18", crest: "sun",    sword: "大典太光世", chain: 0.5,  tsuki: 0.06, kasumi: 1 },
  { name: "徳川家康", short: "家康", tag: "守りがかたい。あせらず、くずせ。",
    color: "#386848", shade: "#204430", helmet: "#584020", crest: "horns",  sword: "大包平",     chain: 0.3,  tsuki: 0.02, kasumi: 2 },
  { name: "武田信玄", short: "信玄", tag: "動かざること山のごとし。重い一撃に注意。",
    color: "#b03028", shade: "#701c18", helmet: "#902820", crest: "mane",   sword: "虎徹",       chain: 0.55, tsuki: 0.02, kasumi: 1 },
  { name: "上杉謙信", short: "謙信", tag: "軍神。霞の構えからの一太刀を見のがすな。",
    color: "#e0e4ec", shade: "#a0a8bc", helmet: "#f4f4f8", crest: "hood",   sword: "雷切",       chain: 0.5,  tsuki: 0.03, kasumi: 3.5 },
  { name: "伊達政宗", short: "政宗", tag: "独眼竜。連続の打ちこみが速い。",
    color: "#283870", shade: "#141c44", helmet: "#181828", crest: "moon",   sword: "村正",       chain: 0.85, tsuki: 0.04, kasumi: 1 },
  { name: "真田幸村", short: "幸村", tag: "日本一の兵。突きが遠くまでとどく。",
    color: "#c02820", shade: "#801810", helmet: "#b02820", crest: "antler", sword: "物干し竿",   chain: 0.5,  tsuki: 0.14, kasumi: 1 },
  { name: "毛利元就", short: "元就", tag: "知略の将。はじきがうまい。",
    color: "#507890", shade: "#304c60", helmet: "#283848", crest: "plate",  sword: "菊一文字",   chain: 0.4,  tsuki: 0.03, kasumi: 2 },
  { name: "北条氏康", short: "氏康", tag: "守りの名将。攻めどきを見きわめよ。",
    color: "#6c5090", shade: "#44305c", helmet: "#3c2c50", crest: "horns",  sword: "不動国行",   chain: 0.45, tsuki: 0.03, kasumi: 1.5 },
  { name: "島津義弘", short: "義弘", tag: "鬼の勇将。一気に攻めてくる。",
    color: "#484850", shade: "#282830", helmet: "#202024", crest: "moon",   sword: "九字兼定",   chain: 0.8,  tsuki: 0.05, kasumi: 0.5 }
];

// number人目(0から)が、武将の番かどうか(10人目、20人目…)
function isBushoStage(number) {
  return number % 10 === 9;
}

// 武将を作る。後から出るほど強い。10人そろったら、また信長から
function makeBusho(number) {
  const order = Math.floor(number / 10);          // 何人目の武将か(0から)
  const busho = BUSHO[order % BUSHO.length];
  const power = Math.min(1, order / 6);
  return Object.assign({}, busho, {
    name: busho.name + (order >= BUSHO.length ? "・再" : ""),
    busho: true,
    react: 0.13 - 0.04 * power,
    guard: 0.68 + 0.2 * power,
    wait: 0.7 - 0.3 * power,
    punish: 0.65 + 0.3 * power,
    push: 7 + Math.round(2 * power),
    ougi: true
  });
}
