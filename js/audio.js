/**
 * Romantic Ambient Music Synthesizer (Web Audio API)
 * Generates gentle harp/piano arpeggios so background music works offline
 * without relying on external MP3 URLs that can expire.
 */
// Second of the song where playback begins (e.g. 65 = 1:05). It also loops back to here.
const SONG_START_SECONDS = 0; // assets/music/mot-doi.mp3 is already cut to start at 1:17 of the song

class WeddingAudioEngine {
  constructor() {
    this.ctx = null;
    this.isPlaying = false;
    this.timer = null;
    this.step = 0;
    // Background song: drop an mp3 at this path. The synthesized melody is the fallback.
    this.song = new Audio('assets/music/mot-doi.mp3?v=2');
    this.song.addEventListener('loadedmetadata', () => {
      if (SONG_START_SECONDS < this.song.duration) this.song.currentTime = SONG_START_SECONDS;
    });
    this.song.addEventListener('ended', () => {
      this.song.currentTime = SONG_START_SECONDS < this.song.duration ? SONG_START_SECONDS : 0;
      if (this.isPlaying) this.song.play();
    });
    this.song.preload = 'auto';
    this.songFailed = false;
    this.song.addEventListener('error', () => {
      this.songFailed = true;
      if (this.isPlaying && !this.timer) this.startSynth();
    });
    // Gentle Cmaj7 -> Am9 -> Fmaj7 -> G6 romantic progression
    this.chords = [
      [261.63, 329.63, 392.00, 493.88, 523.25],
      [220.00, 261.63, 329.63, 392.00, 493.88],
      [174.61, 220.00, 261.63, 329.63, 440.00],
      [196.00, 246.94, 293.66, 392.00, 493.88],
    ];
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  playNote(freq, duration = 1.6, volume = 0.055) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const oscHarmonic = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    oscHarmonic.type = 'triangle';
    oscHarmonic.frequency.setValueAtTime(freq * 2, now);

    const harmonicGain = this.ctx.createGain();
    harmonicGain.gain.setValueAtTime(0.18, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    oscHarmonic.connect(harmonicGain);
    harmonicGain.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    oscHarmonic.start(now);
    osc.stop(now + duration + 0.05);
    oscHarmonic.stop(now + duration + 0.05);
  }

  playChimeBurst() {
    this.ensureContext();
    if (!this.ctx) return;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      setTimeout(() => this.playNote(n, 1.4, 0.06), idx * 95);
    });
  }

  start() {
    if (this.isPlaying) return;
    this.isPlaying = true;
    if (this.songFailed) {
      this.startSynth();
      return;
    }
    this.song.play().catch((err) => {
      if (err.name === 'NotSupportedError' && this.isPlaying && !this.timer) this.startSynth();
    });
  }

  startSynth() {
    this.ensureContext();
    if (!this.ctx) return;
    const tick = () => {
      if (!this.isPlaying) return;
      const chordIdx = Math.floor(this.step / 5) % this.chords.length;
      const noteIdx = this.step % 5;
      const freq = this.chords[chordIdx][noteIdx];
      this.playNote(freq, 1.9, 0.045);
      this.step += 1;
    };
    tick();
    this.timer = setInterval(tick, 460);
  }

  stop() {
    this.isPlaying = false;
    this.song.pause();
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  toggle() {
    if (this.isPlaying) {
      this.stop();
    } else {
      this.start();
    }
    return this.isPlaying;
  }
}

window.WeddingAudioEngine = WeddingAudioEngine;
