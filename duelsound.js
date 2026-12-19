// ===== 侍の一騎打ちの音(音のファイルは使わず、その場で作る) =====

let audio = null;
let wind = null;   // 風の音(真剣勝負のとき)

function audioReady() {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state === "suspended") audio.resume();
    return audio;
  } catch (error) {
    return null;  // 音が出せない環境では、何もしない
  }
}

// 高さのある音。to を入れると、そこまで高さが変わる
function tone(frequency, length, type, volume, to, delay) {
  if (!audioReady()) return;
  const start = audio.currentTime + (delay || 0);
  const source = audio.createOscillator();
  const gain = audio.createGain();
  source.type = type;
  source.frequency.setValueAtTime(frequency, start);
  if (to) source.frequency.exponentialRampToValueAtTime(to, start + length);
  gain.gain.setValueAtTime(volume, start);
  gain.gain.exponentialRampToValueAtTime(0.001, start + length);
  source.connect(gain).connect(audio.destination);
  source.start(start);
  source.stop(start + length);
}

// ザッという音(雑音を、フィルターに通す)
function makeNoise(seconds) {
  const buffer = audio.createBuffer(1, Math.ceil(audio.sampleRate * seconds), audio.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const source = audio.createBufferSource();
  source.buffer = buffer;
  return source;
}

function swish(length, from, to, volume) {
  if (!audioReady()) return;
  const source = makeNoise(length);
  const filter = audio.createBiquadFilter();
  const gain = audio.createGain();
  filter.type = "bandpass";
  filter.Q.value = 2;
  filter.frequency.setValueAtTime(from, audio.currentTime);
  filter.frequency.exponentialRampToValueAtTime(to, audio.currentTime + length);
  gain.gain.setValueAtTime(volume, audio.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + length);
  source.connect(filter).connect(gain).connect(audio.destination);
  source.start();
}

const SOUND = {
  ready: function () { swish(0.12, 500, 900, 0.08); },
  slash: function () { swish(0.18, 3000, 700, 0.35); },
  clang: function () {
    for (const f of [1870, 2790, 4120]) tone(f, 0.45, "sine", 0.06, f * 0.98);
    swish(0.06, 5000, 4000, 0.25);
  },
  hit: function () {
    tone(120, 0.5, "sine", 0.35, 40);
    swish(0.3, 2200, 200, 0.4);
    tone(2400, 0.9, "sine", 0.05, 2350, 0.05);
  },
  drum: function () { tone(95, 0.7, "sine", 0.4, 45); swish(0.08, 300, 100, 0.25); },
  heart: function () { tone(62, 0.14, "sine", 0.3, 40); tone(52, 0.18, "sine", 0.22, 34, 0.16); },
  step: function () { swish(0.07, 700, 250, 0.08); }
};

// 風の音を、流し続ける / 止める
function setWind(on) {
  if (!on) {
    if (wind) wind.stop();
    wind = null;
    return;
  }
  if (wind || !audioReady()) return;
  const source = makeNoise(3);
  const filter = audio.createBiquadFilter();
  const gain = audio.createGain();
  const wave = audio.createOscillator();   // 風の強さを、ゆらす
  const depth = audio.createGain();
  source.loop = true;
  filter.type = "lowpass";
  filter.frequency.value = 420;
  gain.gain.value = 0.06;
  wave.frequency.value = 0.23;
  depth.gain.value = 0.04;
  wave.connect(depth).connect(gain.gain);
  source.connect(filter).connect(gain).connect(audio.destination);
  source.start();
  wave.start();
  wind = source;
}
