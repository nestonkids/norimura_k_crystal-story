// ===== ふりがなを付けるプログラム =====

// 読み方の一覧。[漢字|よみ] の形で書きます。
// 同じ漢字で読み方がちがうときは「[上|あ]がった」のように、後ろの文字もいっしょに書きます。
// 新しい漢字を使ったら、ここに追加してください。
const READINGS = `
[勝利|しょうり] [会心|かいしん] [一撃|いちげき] [上|うえ] [上|あ]がった [上書|うわが]き [下|した] [左|ひだり] [右|みぎ]
[世界|せかい] [世界中|せかいじゅう] [人|ひと] [1人|ひとり] [回復|かいふく] [仕事|しごと] [仲間|なかま] [休|やす] [体|たい]
[使|つか] [元気|げんき] [先|さき] [入|はい] [手|て]に[入|い]れ [入口|いりぐち] [全員|ぜんいん] [具合|ぐあい] [冒険|ぼうけん]
[冬|ふゆ] [出|で] [出口|でぐち] [分|ぶん] [半分|はんぶん] [別|わか]れ [前|まえ] [力|ちから] [助|たす] [動|うご] [勝|か]っ
[包|つつ] [友|とも] [取|と] [引|ひ]き [受|う]け [名人|めいじん] [吹雪|ふぶ] [回数|かいすう] [国|くに] [城|しろ] [報告|ほうこく]
[場所|ばしょ] [声|こえ] [多|おお] [大|おお]わざ [大切|たいせつ] [大地|だいち] [大岩|おおいわ] [大王|だいおう] [大行進|だいこうしん]
[女王|じょおう] [子|こ] [守|まも] [宝箱|たからばこ] [実|み] [宿|やど] [宿屋|やどや] [店|みせ] [少|すこ] [少年|しょうねん] [山|やま]
[岩|いわ] [帰|かえ] [強|つよ] [強化|きょうか] [心|こころ] [忘|わす] [思|おも] [戦|たたか] [手|て] [持|も] [探|さが] [静|しず]
[敵|てき] [全体|ぜんたい] [旅|たび] [旅人|たびびと] [日|ひ] [明|あか] [昔|むかし] [春|はる] [晴|は] [最大|さいだい]
[最終章|さいしゅうしょう] [朝|あさ] [木|き] [木|こ]の[葉|は] [本|ほん] [本当|ほんとう] [村|むら] [村人|むらびと] [来|き]た
[来|く]る [東|ひがし] [森|もり] [楽|らく] [次|つぎ] [歌|うた] [止|と] [歩|ある] [気|き] [水|みず] [決定|けってい] [波|なみ] [泣|な]
[消|き] [準備|じゅんび] [照|て]ら [生|い]き [物|もの] [物語|ものがたり] [王|おう] [畑|はたけ] [白|しろ] [目的|もくてき] [眠|ねむ]
[矢印|やじるし] [砂漠|さばく] [礼|れい] [移動|いどう] [穴|あな] [立|た]ち [竜|りゅう] [章|しょう] [第|だい] [経験値|けいけんち]
[老人|ろうじん] [職人|しょくにん] [腹|はら] [舞|まい] [落|お]ち [葉|は] [行|い] [見|み] [言|い] [記録|きろく] [話|はな] [読|よ]
[負|ま] [足|た]り [身|み] [輪|わ] [農家|のうか] [通|とお] [速|はや] [進|すす] [遊|あそ] [運|はこ] [道|みち] [達成|たっせい]
[金|かね] [長老|ちょうろう] [開|あ] [集|あつ] [雪|ゆき] [雪山|ゆきやま] [風|かぜ] [音|おと] [食|く] [黒|くろ]
[海辺|うみべ] [海|うみ] [天空|てんくう] [空|そら] [月|つき] [潮|しお] [満|み]ち [引|ひ]き [目|め] [回|まわ] 3[回|かい] [虹|にじ] [橋|はし]
[夜|よる] [夜空|よぞら] [雲|くも] [泣|な] [弓|ゆみ] [寒|さむ] [連|つ]れて [矢|や] [星|ほし] [降|ふ] [鉄|てつ] [大合唱|だいがっしょう] [見|み]ている [名前|なまえ] [変|か]える [入力|にゅうりょく] [文字|もじ] [新|あたら]しい [技|わざ] [玉|たま] [知|し] [光|ひか] [迎|むか]
[登録|とうろく] [新記録|しんきろく] [釣|つ]れ [釣|つ]り [釣|つ]った [売|う]れ [待|ま]つ [待|ま]って [感|かん]じ [奥|おく] [悪|わる] [聞|き]いて [聞|き]い [小|ちい]さな [小|ちい]さい [金色|きんいろ] [水晶|すいしょう] [編成|へんせい] [階|かい] [登|のぼ] [町|まち] [谷|たに] [広場|ひろば] [住人|じゅうにん] [最後|さいご] [今|いま] [終|お]わり [記録|きろく] [倒|たお] [続|つづ] [番人|ばんにん] [自動|じどう] [閉|と]じ [戦|たたか]える [必要|ひつよう] [増|ふ]や [強|つよ]い [別|べつ] [願|ねが] [友達|ともだち] [会|あ] [向|む]こう [谷間|たにま] [反転|はんてん]
[声|こえ] [眠|ねむ] [粉|こな] [雨|あめ] [飛|と] [次々|つぎつぎ] [効|き] [追|お] [満ち引き|みちひき] [元|もと] [大|おお]ダコ [大|おお]うず
`;

// 一覧を「元の文」と「ふりがな付きの部品」に分けて覚える(長いものから順にさがす)
const WORDS = READINGS.trim().split(/\s+/).map(function (entry) {
  const parts = [];
  for (const m of entry.matchAll(/\[(.+?)\|(.+?)\]|([^\[\]]+)/g)) {
    parts.push(m[1] ? { text: m[1], ruby: m[2] } : { text: m[3] });
  }
  return { plain: parts.map(function (p) { return p.text; }).join(""), parts: parts };
}).sort(function (a, b) { return b.plain.length - a.plain.length; });

// 文章を部品に分ける。ruby があるものは、ふりがなを付ける
function splitReadings(text) {
  const result = [];
  let i = 0;
  while (i < text.length) {
    const word = WORDS.find(function (w) { return text.startsWith(w.plain, i); });
    if (word) {
      // 一覧の中身が書きかわらないように、コピーを入れる
      for (const part of word.parts) result.push({ text: part.text, ruby: part.ruby });
      i += word.plain.length;
    } else {
      const last = result[result.length - 1];
      if (last && !last.ruby) last.text += text[i];
      else result.push({ text: text[i] });
      i++;
    }
  }
  return result;
}

// 画面の文字(HTML)にふりがなを付ける
function addRuby(root) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes = [];
  if (root.nodeType === Node.TEXT_NODE) nodes.push(root);
  while (walker.nextNode()) nodes.push(walker.currentNode);

  for (const node of nodes) {
    if (!node.parentElement || node.parentElement.closest("ruby, script, style")) continue;
    const parts = splitReadings(node.textContent);
    if (!parts.some(function (p) { return p.ruby; })) continue;

    // ボタンの中などで文字がばらばらに並ばないように、1つの span にまとめる
    const span = document.createElement("span");
    for (const part of parts) {
      if (part.ruby) {
        const ruby = document.createElement("ruby");
        const reading = document.createElement("rt");
        reading.textContent = part.ruby;
        ruby.append(part.text, reading);
        span.append(ruby);
      } else {
        span.append(part.text);
      }
    }
    node.replaceWith(span);
  }
}

// 画面の文字が変わるたびに、自動でふりがなを付ける
new MutationObserver(function (changes) {
  for (const change of changes) {
    for (const node of change.addedNodes) addRuby(node);
  }
}).observe(document.body, { childList: true, subtree: true });
addRuby(document.body);
