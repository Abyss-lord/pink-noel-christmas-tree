/**
 * 传统圣诞歌曲 Web Audio 音乐盒引擎
 * 内置三首经典圣诞曲目循环播放，无需外链、零跨域风险；
 * 同时支持用户上传自定义音频文件 (MP3/WAV/OGG)。
 */

const NOTE_FREQ = {
  C3: 130.81, D3: 146.83, E3: 164.81, F3: 174.61, G3: 196.00, A3: 220.00, B3: 246.94,
  C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, Fs4: 369.99, G4: 392.00, Gs4: 415.30, A4: 440.00, Bb4: 466.16, B4: 493.88,
  C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, Fs5: 739.99, G5: 783.99, A5: 880.00, B5: 987.77,
  C6: 1046.50,
};

// [音符, 拍数, 可选和弦根音]
const SONGS = [
  {
    name: 'We Wish You a Merry Christmas',
    tempo: 138,
    notes: [
      ['G4', 1, 'G3'],
      ['C5', 1, 'C3'], ['C5', 0.5], ['D5', 0.5], ['C5', 0.5], ['B4', 0.5],
      ['A4', 1, 'F3'], ['A4', 1], ['A4', 1],
      ['D5', 1, 'D3'], ['D5', 0.5], ['E5', 0.5], ['D5', 0.5], ['C5', 0.5],
      ['B4', 1, 'G3'], ['G4', 1], ['G4', 1],
      ['E5', 1, 'C3'], ['E5', 0.5], ['F5', 0.5], ['E5', 0.5], ['D5', 0.5],
      ['C5', 1, 'A3'], ['A4', 1], ['G4', 0.5], ['G4', 0.5],
      ['A4', 1, 'F3'], ['D5', 1, 'G3'], ['B4', 1, 'G3'],
      ['C5', 2, 'C3'], ['G4', 1],
      // 第二段
      ['C5', 1, 'C3'], ['C5', 1], ['C5', 1],
      ['B4', 2, 'G3'], ['B4', 1],
      ['C5', 1, 'A3'], ['B4', 1], ['A4', 1],
      ['G4', 2, 'G3'], ['D5', 1],
      ['E5', 1, 'C3'], ['D5', 1], ['C5', 1],
      ['G5', 1, 'G3'], ['G4', 1], ['G4', 0.5], ['G4', 0.5],
      ['A4', 1, 'F3'], ['D5', 1, 'G3'], ['B4', 1, 'G3'],
      ['C5', 2.5, 'C3'], [null, 0.5],
    ],
  },
  {
    name: 'Jingle Bells',
    tempo: 150,
    notes: [
      ['E5', 1, 'C3'], ['E5', 1], ['E5', 2, 'C3'],
      ['E5', 1, 'C3'], ['E5', 1], ['E5', 2, 'C3'],
      ['E5', 1, 'C3'], ['G5', 1], ['C5', 1.5, 'C3'], ['D5', 0.5],
      ['E5', 4, 'C3'],
      ['F5', 1, 'F3'], ['F5', 1], ['F5', 1.5, 'F3'], ['F5', 0.5],
      ['F5', 1, 'C3'], ['E5', 1], ['E5', 1, 'C3'], ['E5', 0.5], ['E5', 0.5],
      ['E5', 1, 'D3'], ['D5', 1], ['D5', 1, 'G3'], ['E5', 1],
      ['D5', 2, 'G3'], ['G5', 2, 'G3'],
      // 重复副歌结尾
      ['E5', 1, 'C3'], ['E5', 1], ['E5', 2, 'C3'],
      ['E5', 1, 'C3'], ['E5', 1], ['E5', 2, 'C3'],
      ['E5', 1, 'C3'], ['G5', 1], ['C5', 1.5, 'C3'], ['D5', 0.5],
      ['E5', 4, 'C3'],
      ['F5', 1, 'F3'], ['F5', 1], ['F5', 1.5, 'F3'], ['F5', 0.5],
      ['F5', 1, 'C3'], ['E5', 1], ['E5', 1, 'C3'], ['E5', 0.5], ['E5', 0.5],
      ['G5', 1, 'G3'], ['G5', 1], ['F5', 1, 'G3'], ['D5', 1],
      ['C5', 3.5, 'C3'], [null, 0.5],
    ],
  },
  {
    name: 'Silent Night',
    tempo: 92,
    notes: [
      ['G4', 1.5, 'C3'], ['A4', 0.5], ['G4', 1], ['E4', 3, 'C3'],
      ['G4', 1.5, 'C3'], ['A4', 0.5], ['G4', 1], ['E4', 3, 'C3'],
      ['D5', 2, 'G3'], ['D5', 1], ['B4', 3, 'G3'],
      ['C5', 2, 'C3'], ['C5', 1], ['G4', 3, 'C3'],
      ['A4', 2, 'F3'], ['A4', 1], ['C5', 1.5, 'F3'], ['B4', 0.5], ['A4', 1],
      ['G4', 1.5, 'C3'], ['A4', 0.5], ['G4', 1], ['E4', 3, 'C3'],
      ['A4', 2, 'F3'], ['A4', 1], ['C5', 1.5, 'F3'], ['B4', 0.5], ['A4', 1],
      ['G4', 1.5, 'C3'], ['A4', 0.5], ['G4', 1], ['E4', 3, 'C3'],
      ['D5', 2, 'G3'], ['D5', 1], ['F5', 1.5, 'G3'], ['D5', 0.5], ['B4', 1],
      ['C5', 3, 'C3'], ['E5', 3, 'C3'],
      ['C5', 1.5, 'G3'], ['G4', 0.5], ['E4', 1], ['G4', 1.5, 'G3'], ['F4', 0.5], ['D4', 1],
      ['C4', 4, 'C3'], [null, 1],
    ],
  },
];

export class ChristmasMusicEngine {
  constructor(onTrackChange) {
    this.ctx = null;
    this.masterGain = null;
    this.reverbNode = null;
    this.isPlaying = false;
    this.songIndex = 0;
    this.noteIndex = 0;
    this.timerId = null;
    this.onTrackChange = onTrackChange || (() => {});

    // 自定义 MP3 音频
    this.customAudio = null;
    this.customName = '';
  }

  _ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.42;

      // 轻柔的教堂/大厅混响，让圣诞音乐盒更有氛围
      this.reverbNode = this._createReverb(1.8, 2.2);
      const dryGain = this.ctx.createGain();
      const wetGain = this.ctx.createGain();
      dryGain.gain.value = 0.72;
      wetGain.gain.value = 0.35;

      this.masterGain.connect(dryGain);
      this.masterGain.connect(this.reverbNode);
      this.reverbNode.connect(wetGain);
      dryGain.connect(this.ctx.destination);
      wetGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  _createReverb(seconds, decay) {
    const rate = this.ctx.sampleRate;
    const length = Math.floor(rate * seconds);
    const impulse = this.ctx.createBuffer(2, length, rate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      for (let i = 0; i < length; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, decay);
      }
    }
    const convolver = this.ctx.createConvolver();
    convolver.buffer = impulse;
    return convolver;
  }

  _playBellNote(freq, durationSec, volume = 0.34, isBass = false) {
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = isBass ? 'triangle' : 'sine';
    osc2.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    // 泛音营造温暖水晶八音盒/钢片琴音色
    osc2.frequency.setValueAtTime(freq * (isBass ? 2 : 3), now);

    const osc2Gain = this.ctx.createGain();
    osc2Gain.gain.setValueAtTime(isBass ? 0.08 : 0.12, now);
    osc2Gain.gain.exponentialRampToValueAtTime(0.001, now + Math.min(0.45, durationSec));

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + durationSec + 0.45);

    osc.connect(gain);
    osc2.connect(osc2Gain);
    osc2Gain.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc2.start(now);
    const stopTime = now + durationSec + 0.5;
    osc.stop(stopTime);
    osc2.stop(stopTime);
  }

  _scheduleNextNote() {
    if (!this.isPlaying || this.customAudio) return;

    const song = SONGS[this.songIndex];
    const [noteName, beats, bassName] = song.notes[this.noteIndex];
    const beatSec = 60 / song.tempo;
    const durSec = beats * beatSec;

    if (noteName && NOTE_FREQ[noteName]) {
      this._playBellNote(NOTE_FREQ[noteName], durSec, 0.32, false);
    }
    if (bassName && NOTE_FREQ[bassName]) {
      this._playBellNote(NOTE_FREQ[bassName], durSec * 1.4, 0.16, true);
    }

    this.noteIndex++;
    if (this.noteIndex >= song.notes.length) {
      this.noteIndex = 0;
      this.songIndex = (this.songIndex + 1) % SONGS.length;
      this.onTrackChange(this.getCurrentTrackName());
    }

    this.timerId = window.setTimeout(() => this._scheduleNextNote(), durSec * 1000);
  }

  getCurrentTrackName() {
    if (this.customAudio) return this.customName || '自定义圣诞音乐';
    return SONGS[this.songIndex].name;
  }

  play() {
    if (this.isPlaying) return;
    this.isPlaying = true;
    if (this.customAudio) {
      this.customAudio.play().catch(() => {});
      this.onTrackChange(this.getCurrentTrackName());
      return;
    }
    this._ensureContext();
    this.onTrackChange(this.getCurrentTrackName());
    this._scheduleNextNote();
  }

  pause() {
    this.isPlaying = false;
    if (this.timerId) {
      clearTimeout(this.timerId);
      this.timerId = null;
    }
    if (this.customAudio) {
      this.customAudio.pause();
    }
  }

  toggle() {
    if (this.isPlaying) {
      this.pause();
    } else {
      this.play();
    }
    return this.isPlaying;
  }

  nextSong() {
    if (this.customAudio) {
      // 切回内置圣诞歌曲
      this.customAudio.pause();
      URL.revokeObjectURL(this.customAudio.src);
      this.customAudio = null;
      this.customName = '';
    }
    this.songIndex = (this.songIndex + 1) % SONGS.length;
    this.noteIndex = 0;
    if (this.timerId) {
      clearTimeout(this.timerId);
      this.timerId = null;
    }
    this.onTrackChange(this.getCurrentTrackName());
    if (this.isPlaying) {
      this._ensureContext();
      this._scheduleNextNote();
    } else {
      this.play();
    }
  }

  loadCustomFile(file) {
    this.pause();
    if (this.customAudio) {
      URL.revokeObjectURL(this.customAudio.src);
    }
    const url = URL.createObjectURL(file);
    const audio = new Audio(url);
    audio.loop = true;
    audio.volume = 0.65;
    this.customAudio = audio;
    this.customName = file.name.replace(/\.[^.]+$/, '');
    this.play();
  }
}
