// ===== 音を鳴らすプログラム =====
// 音のファイルは使わず、ブラウザの機能(Web Audio)で音を作っています。

let audio = null;       // 音を作る装置
let soundOn = true;     // 音を出すかどうか
let musicName = "";     // いま流している曲
let musicStep = 0;      // 曲の何番目の音か

// 曲のデータ。数字は音の高さ(0=ド)、null は休み
const SONGS = {
  title:  { speed: 300, notes: [0, 4, 7, 12, 11, 7, 9, null, 5, 9, 12, 16, 14, 11, 7, null] },
  field:  { speed: 250, notes: [0, null, 4, 7, 9, 7, 4, null, 5, null, 9, 12, 7, 4, 2, null] },
  dark:   { speed: 340, notes: [-3, null, 0, 4, 3, null, 0, null, -4, null, 0, 3, 2, null, -1, null] },
  battle: { speed: 160, notes: [-3, 0, 4, 0, -3, 0, 5, 4, -5, -1, 2, -1, -4, 0, 4, 2] },
  boss:   { speed: 140, notes: [-3, -3, 0, -3, 3, -3, 2, -1, -4, -4, 0, -4, 4, 3, 2, -1] }
};

// 効果音のデータ。[高さ(Hz), 始まる時間(秒), 長さ(秒)] の一覧
const EFFECTS = {
  select: [[660, 0, 0.06]],
  hit:    [[180, 0, 0.08], [110, 0.05, 0.1]],
  magic:  [[520, 0, 0.1], [780, 0.08, 0.1], [1040, 0.16, 0.15]],
  heal:   [[440, 0, 0.12], [554, 0.1, 0.12], [659, 0.2, 0.2]],
  hurt:   [[140, 0, 0.12], [90, 0.08, 0.15]],
  chest:  [[523, 0, 0.1], [659, 0.1, 0.1], [784, 0.2, 0.1], [1046, 0.3, 0.25]],
  win:    [[523, 0, 0.12], [523, 0.15, 0.12], [523, 0.3, 0.12], [698, 0.45, 0.4]],
  level:  [[392, 0, 0.1], [523, 0.1, 0.1], [659, 0.2, 0.1], [784, 0.3, 0.35]],
  warn:   [[220, 0, 0.18], [233, 0.2, 0.18]],
  lose:   [[330, 0, 0.25], [262, 0.25, 0.25], [196, 0.5, 0.5]]
};

// ブラウザの決まりで、何か操作したあとでないと音は出せない
function startAudio() {
  if (!audio) {
    const AudioClass = window.AudioContext || window.webkitAudioContext;
    if (AudioClass) audio = new AudioClass();
  }
  if (audio && audio.state === "suspended") audio.resume();
}

// 音を1つ鳴らす
function beep(freq, delay, length, type, volume) {
  if (!audio || !soundOn) return;
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  const start = audio.currentTime + delay;
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(volume, start);
  gain.gain.exponentialRampToValueAtTime(0.001, start + length);
  osc.connect(gain);
  gain.connect(audio.destination);
  osc.start(start);
  osc.stop(start + length);
}

function playEffect(name) {
  for (const note of EFFECTS[name]) {
    beep(note[0], note[1], note[2], "square", 0.05);
  }
}

function playMusic(name) {
  if (musicName !== name) {
    musicName = name;
    musicStep = 0;
  }
}

// 曲を1音ずつ進める
function musicLoop() {
  const song = SONGS[musicName];
  if (song) {
    const notes = song.melody || song.notes;
    const note = notes[musicStep % notes.length];
    const pitch = function (n) { return 261.6 * Math.pow(2, n / 12); };
    if (note !== null) {
      beep(pitch(note), 0, song.speed / 600, "triangle", 0.06);
    }
    // 4音ごとに低い音と和音をそえる
    if (musicStep % 4 === 0) {
      const root = song.bass ? song.bass[(musicStep / 4) % song.bass.length] : note;
      if (root !== null) {
        beep(pitch(root) / 4, 0, song.speed / 300, "triangle", 0.08);
        if (song.bass) beep(pitch(root + 7) / 2, 0, song.speed / 250, "sine", 0.03);
      }
    }
    musicStep++;
  }
  setTimeout(musicLoop, song ? song.speed : 300);
}

musicLoop();
