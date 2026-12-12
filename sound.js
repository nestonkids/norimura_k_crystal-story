// ===== 音を鳴らすプログラム =====
// 音のファイルは使わず、ブラウザの機能(Web Audio)で楽器の音を作っています。
//   楽器(金管・弦・低音・太鼓など)を作る → 曲と効果音は、楽器を組み合わせて鳴らす

let audio = null;       // 音を作る装置
let soundOn = true;     // 音を出すかどうか
let musicName = "";     // いま流している曲
let musicStep = 0;      // 曲の何番目の音か
let musicTime = 0;      // 次の音を鳴らす時刻
let mixer = null;       // 音をまとめる部分(音量・ひびき)
let tensionLevel = 0;   // 緊張の度合い 0=ふつう 1=ピンチ(drama.js が変える)

// ----- 曲のデータ -----
// melody=メロディ、bass=低い音(4音ごと)。数字は音の高さ(0=ド)、null は休み
// speed=1音の長さ(ミリ秒)。effects.js で、場所の曲が足される
const SONGS = {
  // はじまり:ゆったりと大きく
  title: { speed: 290, bass: [-12, -16, -9, -14, -12, -16, -17, -14],
    melody: [0, null, 7, null, 12, null, 11, 7, 8, null, null, 12, 15, null, 14, null,
             15, null, 12, null, 19, null, 17, 15, 14, null, 10, null, 14, null, null, null,
             12, null, 15, null, 19, null, 24, null, 20, null, 19, 17, 15, null, 12, null,
             7, null, 11, 14, 19, null, 17, 14, 14, null, 17, null, 19, null, null, null] },
  field: { speed: 250, bass: [0, -5, -3, -7, 0, -5, -7, -5],
    melody: [0, null, 4, 7, 12, null, 11, 7, 7, null, 2, null, 11, 9, 7, null,
             9, null, 12, 16, 14, null, 12, 9, 9, null, 5, null, 12, null, null, null,
             0, 4, 7, null, 16, null, 14, 12, 11, null, 14, null, 19, null, 17, null,
             17, null, 16, 12, 9, null, 12, null, 14, null, 11, null, 7, null, null, null] },
  dark: { speed: 340, bass: [-15, -15, -14, -15, -19, -19, -20, -17],
    melody: [-3, null, null, 0, 4, null, 3, null, -2, null, null, 1, 5, null, 4, null,
             -3, null, 0, null, 9, null, 8, null, -4, null, null, null, -1, null, null, null] },
  // ふつうの戦い:走るようなリズム
  battle: { speed: 140, bass: [-15, -15, -19, -17, -15, -15, -14, -13],
    melody: [-3, null, 0, 4, 9, null, 7, 4, 5, 4, 0, null, 4, null, -3, null,
             -7, null, -3, 0, 5, null, 4, 0, -5, null, -1, 2, 7, null, 5, 2,
             9, 9, null, 7, 9, null, 12, null, 11, 9, 7, null, 4, null, 7, null,
             10, 10, null, 9, 10, null, 14, null, 11, null, 8, null, 11, 14, 16, null] },
  // 大将との戦い:重く、せまってくる
  boss: { speed: 135, bass: [-19, -19, -18, -19, -19, -15, -14, -13],
    melody: [5, null, null, 5, 8, null, 5, null, 12, null, 11, 8, 5, null, null, null,
             5, null, null, 5, 8, null, 12, null, 13, null, 12, 8, 6, null, null, null,
             17, null, 15, 13, 12, null, 8, null, 13, null, 12, 8, 5, null, 8, null,
             14, null, 12, 10, 15, null, 14, 12, 17, null, null, 16, 16, null, null, null] }
};

// 曲ごとの伴奏。
//   lead=メロディの楽器　pad=弦の和音の大きさ　run=低音をきざむか
//   drums=太鼓の叩き方(16音ぶん。B=大太鼓 s=小太鼓 h=軽い音 .=なし)
const STYLES = {
  title:   { lead: "brass",  pad: 0.05,  drums: "B.......B...B.B." },
  field:   { lead: "strings", pad: 0.035, drums: "B.h...h.B.h...h." },
  dark:    { lead: "bell",   pad: 0.05,  drums: "B..............." },
  battle:  { lead: "brass",  pad: 0.035, drums: "B.h.s.h.B.B.s.hh", run: true },
  boss:    { lead: "brass",  pad: 0.055, drums: "B..Bs..BB.B.s.ss", run: true },
  village: { lead: "bell",   pad: 0.03,  drums: "................" },
  forest:  { lead: "strings", pad: 0.035, drums: "....h.......h..." },
  desert:  { lead: "strings", pad: 0.035, drums: "B..h..B...h.B.h." },
  snow:    { lead: "bell",   pad: 0.045, drums: "................" },
  sea:     { lead: "strings", pad: 0.04,  drums: "B.......h......." }
};

// ----- 音の準備 -----

// ブラウザの決まりで、何か操作したあとでないと音は出せない
function startAudio() {
  if (!audio) {
    const AudioClass = window.AudioContext || window.webkitAudioContext;
    if (AudioClass) audio = new AudioClass();
  }
  if (audio && audio.state === "suspended") audio.resume();
}

// 別の画面を見ているあいだは、音を止める
document.addEventListener("visibilitychange", function () {
  if (!audio) return;
  if (document.hidden) audio.suspend();
  else audio.resume();
});

// 音をまとめる部分を作る(音が大きくなりすぎないようにして、ひびきを付ける)
function getMixer() {
  if (mixer && mixer.context === audio) return mixer;

  const press = audio.createDynamicsCompressor();
  press.threshold.value = -16;
  press.ratio.value = 6;
  press.connect(audio.destination);

  const master = audio.createGain();
  master.gain.value = 0.9;
  master.connect(press);

  // 広いホールのようなひびき(だんだん小さくなる雑音から作る)
  const length = Math.floor(audio.sampleRate * 1.8);
  const room = audio.createBuffer(2, length, audio.sampleRate);
  for (let channel = 0; channel < 2; channel++) {
    const data = room.getChannelData(channel);
    for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, 3);
  }
  const reverb = audio.createConvolver();
  reverb.buffer = room;
  const wet = audio.createGain();
  wet.gain.value = 0.28;
  reverb.connect(wet);
  wet.connect(master);

  // 太鼓などで使う雑音
  const noiseBuffer = audio.createBuffer(1, audio.sampleRate, audio.sampleRate);
  const noiseData = noiseBuffer.getChannelData(0);
  for (let i = 0; i < noiseData.length; i++) noiseData[i] = Math.random() * 2 - 1;

  mixer = { context: audio, master: master, reverb: reverb, noise: noiseBuffer };
  return mixer;
}

// ----- 楽器 -----

function pitch(n) {
  return 261.6 * Math.pow(2, n / 12);
}

// 音の大きさの変化を付けて、出口につなぐ
function envelope(start, attack, length, volume, wet) {
  const out = getMixer();
  const gain = audio.createGain();
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.linearRampToValueAtTime(volume, start + attack);
  gain.gain.exponentialRampToValueAtTime(0.001, start + length);
  gain.connect(out.master);
  if (wet) gain.connect(out.reverb);
  return gain;
}

// 1つの波の音。slide を指定すると、高さが変化する
function tone(type, freq, start, length, target, slide, detune) {
  const osc = audio.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  if (slide) osc.frequency.exponentialRampToValueAtTime(slide, start + length);
  if (detune) osc.detune.value = detune;
  osc.connect(target);
  osc.start(start);
  osc.stop(start + length + 0.05);
}

// 金管楽器:少しずれた2つの音を、だんだん明るくする
function brass(freq, start, length, volume) {
  const gain = envelope(start, 0.04, length, volume, true);
  const filter = audio.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(500, start);
  filter.frequency.linearRampToValueAtTime(2600, start + 0.09);
  filter.frequency.linearRampToValueAtTime(1100, start + length);
  filter.connect(gain);
  tone("sawtooth", freq, start, length, filter, 0, -7);
  tone("sawtooth", freq, start, length, filter, 0, 7);
}

// 弦楽器:ゆっくり大きくなる
function strings(freq, start, length, volume) {
  const gain = envelope(start, Math.min(0.25, length / 3), length, volume, true);
  const filter = audio.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 1600;
  filter.connect(gain);
  tone("sawtooth", freq, start, length, filter, 0, -12);
  tone("sawtooth", freq, start, length, filter, 0, 12);
}

// 鈴のような音
function bell(freq, start, length, volume) {
  tone("sine", freq * 2, start, length, envelope(start, 0.005, length, volume, true));
  tone("sine", freq * 5.4, start, length / 2, envelope(start, 0.005, length / 2, volume / 4, true));
}

// 低い音
function bass(freq, start, length, volume) {
  const gain = envelope(start, 0.01, length, volume, false);
  const filter = audio.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 420;
  filter.connect(gain);
  tone("sawtooth", freq, start, length, filter);
  tone("sine", freq / 2, start, length, gain);
}

// 雑音(type と freq で、音の色を変える)
function noiseHit(start, length, volume, type, freq, slide, wet) {
  const source = audio.createBufferSource();
  source.buffer = getMixer().noise;
  source.loop = true;
  const filter = audio.createBiquadFilter();
  filter.type = type;
  filter.frequency.setValueAtTime(freq, start);
  if (slide) filter.frequency.exponentialRampToValueAtTime(slide, start + length);
  source.connect(filter);
  filter.connect(envelope(start, 0.004, length, volume, wet));
  source.start(start);
  source.stop(start + length + 0.05);
}

// 大太鼓
function drum(start, volume) {
  tone("sine", 130, start, 0.35, envelope(start, 0.004, 0.35, volume, true), 42);
  noiseHit(start, 0.09, volume * 0.35, "lowpass", 900, 0, true);
}

// 小太鼓
function snare(start, volume) {
  noiseHit(start, 0.16, volume, "highpass", 1400, 0, true);
  tone("triangle", 190, start, 0.1, envelope(start, 0.004, 0.1, volume * 0.6, false), 110);
}

// ----- 効果音 -----
// それぞれ、始まる時刻 t を受け取って鳴らす

const EFFECTS = {
  select: function (t) {
    tone("sine", 880, t, 0.07, envelope(t, 0.003, 0.07, 0.09, false), 1320);
  },
  // こうげき:風を切る音と、ずしんという音
  hit: function (t) {
    noiseHit(t, 0.12, 0.22, "bandpass", 3200, 500, false);
    drum(t + 0.05, 0.4);
  },
  critical: function (t) {
    noiseHit(t, 0.18, 0.3, "bandpass", 5200, 600, true);
    drum(t + 0.04, 0.6);
    bell(pitch(19), t + 0.06, 0.6, 0.09);
    brass(pitch(-12), t + 0.04, 0.35, 0.13);
  },
  weak: function (t) {
    [12, 19, 24].forEach(function (n, i) { bell(pitch(n), t + i * 0.05, 0.45, 0.09); });
    drum(t + 0.03, 0.35);
  },
  magic: function (t) {
    noiseHit(t, 0.55, 0.14, "bandpass", 300, 4200, true);
    [0, 7, 12, 16, 19, 24].forEach(function (n, i) { bell(pitch(n), t + 0.06 * i, 0.5, 0.07); });
    drum(t + 0.4, 0.3);
  },
  heal: function (t) {
    [0, 4, 7, 12].forEach(function (n, i) {
      bell(pitch(n), t + i * 0.09, 0.8, 0.08);
      strings(pitch(n), t + i * 0.09, 0.9, 0.025);
    });
  },
  hurt: function (t) {
    drum(t, 0.55);
    noiseHit(t, 0.22, 0.2, "lowpass", 1100, 120, false);
    tone("sawtooth", 160, t, 0.2, envelope(t, 0.003, 0.2, 0.07, false), 55);
  },
  // 大将の大わざ
  boom: function (t) {
    drum(t, 0.8);
    drum(t + 0.09, 0.55);
    noiseHit(t, 1.1, 0.3, "lowpass", 1800, 60, true);
    tone("sine", 70, t, 0.9, envelope(t, 0.01, 0.9, 0.4, false), 28);
  },
  // 大将があらわれる
  boss: function (t) {
    noiseHit(t, 0.9, 0.18, "lowpass", 200, 3500, true);
    drum(t + 0.85, 0.8);
    [-24, -17, -12, -11].forEach(function (n) { brass(pitch(n), t + 0.85, 1.3, 0.11); });
    noiseHit(t + 0.85, 1.3, 0.12, "highpass", 5000, 0, true);
  },
  // ほら貝(戦の始まり)
  horagai: function (t) {
    [0, 1.0].forEach(function (when, i) {
      const length = i ? 1.6 : 0.9;
      tone("sawtooth", 196, t + when, length, envelope(t + when, 0.25, length, 0.08, true), 262);
      tone("sine", 131, t + when, length, envelope(t + when, 0.25, length, 0.2, true), 175);
      drum(t + when, 0.5);
    });
    [2.1, 2.3, 2.45, 2.6].forEach(function (when) { drum(t + when, 0.5); });
  },
  taiko: function (t) {
    drum(t, 0.8);
  },
  splash: function (t) {
    noiseHit(t, 0.45, 0.2, "bandpass", 2400, 300, true);
    tone("sine", 520, t + 0.05, 0.12, envelope(t + 0.05, 0.005, 0.12, 0.08, false), 180);
  },
  // 緊張:心臓の音
  heart: function (t) {
    drum(t, 0.35);
    drum(t + 0.16, 0.25);
  },
  chest: function (t) {
    [0, 4, 7, 12].forEach(function (n, i) { bell(pitch(n), t + i * 0.08, 0.6, 0.09); });
    brass(pitch(0), t + 0.3, 0.5, 0.05);
  },
  // 勝利のファンファーレ
  win: function (t) {
    [[0, 0, 0.14], [0, 0.16, 0.14], [0, 0.32, 0.14], [5, 0.48, 0.3], [3, 0.8, 0.16], [5, 0.97, 0.16], [7, 1.14, 0.9]].forEach(function (note) {
      brass(pitch(note[0]), t + note[1], note[2], 0.11);
      brass(pitch(note[0] - 12), t + note[1], note[2], 0.07);
    });
    [0, 0.48, 1.14].forEach(function (when) { drum(t + when, 0.45); });
    noiseHit(t + 1.14, 1.0, 0.1, "highpass", 5500, 0, true);
  },
  level: function (t) {
    [-5, 0, 4, 7, 12].forEach(function (n, i) {
      brass(pitch(n), t + i * 0.09, i === 4 ? 0.7 : 0.14, 0.08);
      bell(pitch(n + 12), t + i * 0.09, 0.5, 0.05);
    });
  },
  // 危険の合図
  warn: function (t) {
    [0, 0.24].forEach(function (when) {
      brass(pitch(-12), t + when, 0.22, 0.12);
      brass(pitch(-11), t + when, 0.22, 0.12);
      drum(t + when, 0.4);
    });
  },
  lose: function (t) {
    [[3, 0], [0, 0.4], [-4, 0.8], [-9, 1.25]].forEach(function (note) {
      strings(pitch(note[0]), t + note[1], 1.2, 0.07);
      strings(pitch(note[0] - 12), t + note[1], 1.2, 0.06);
    });
    drum(t + 1.25, 0.6);
  }
};

function playEffect(name) {
  if (!audio || !soundOn || !EFFECTS[name]) return;
  EFFECTS[name](audio.currentTime + 0.01);
}

// ----- 曲 -----

function playMusic(name) {
  if (musicName !== name) {
    musicName = name;
    musicStep = 0;
  }
}

// 曲の1音ぶんを、時刻 t に鳴らす。length は1音の長さ(秒)
function playStep(name, step, t, length) {
  const song = SONGS[name];
  const style = STYLES[name] || STYLES.field;
  const notes = song.melody || song.notes;
  const note = notes[step % notes.length];
  const root = song.bass ? song.bass[Math.floor(step / 4) % song.bass.length] : 0;
  const low = root > -8 ? root - 12 : root;  // 低音が高くなりすぎないようにする

  // メロディ
  if (note !== null) {
    if (style.lead === "brass") brass(pitch(note), t, length * 1.8, 0.075);
    else if (style.lead === "bell") bell(pitch(note), t, length * 3, 0.06);
    else strings(pitch(note), t, length * 2.4, 0.055);
  }
  // 弦の和音(8音ごと)
  if (step % 8 === 0) {
    [low + 12, low + 19, low + 24].forEach(function (n) { strings(pitch(n), t, length * 8.5, style.pad); });
  }
  // 低音。戦いの曲では、細かくきざむ
  if (style.run) {
    if (step % 2 === 0 || tensionLevel) bass(pitch(low), t, length * 0.9, step % 4 === 0 ? 0.13 : 0.08);
  } else if (step % 4 === 0) {
    bass(pitch(low), t, length * 3.5, 0.09);
  }
  // 太鼓
  const beat = style.drums[step % style.drums.length];
  if (beat === "B") drum(t, style.run ? 0.34 : 0.22);
  else if (beat === "s") snare(t, 0.11);
  else if (beat === "h") noiseHit(t, 0.05, 0.05, "highpass", 7000, 0, false);
  // 大きな区切りで、シンバル
  if (style.run && step % 64 === 0) noiseHit(t, 1.4, 0.09, "highpass", 4500, 0, true);
  // ピンチのときは、心臓の音
  if (tensionLevel && step % 8 === 0) EFFECTS.heart(t);
}

// 少し先の音まで、前もって予定に入れておく
function musicLoop() {
  if (!audio || !soundOn || !SONGS[musicName] || audio.state !== "running") return;
  if (musicTime < audio.currentTime) musicTime = audio.currentTime + 0.05;
  while (musicTime < audio.currentTime + 0.25) {
    // ピンチのときは、テンポが速くなる
    const length = SONGS[musicName].speed / 1000 * (tensionLevel ? 0.86 : 1);
    playStep(musicName, musicStep, musicTime, length);
    musicTime += length;
    musicStep++;
  }
}

setInterval(musicLoop, 50);
