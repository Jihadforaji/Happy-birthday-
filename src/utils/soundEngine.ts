/**
 * Lightweight Web Audio procedural sound engine.
 * Zero external audio files, overlap-safe, unlocks cleanly after first user gesture.
 */

interface MelodyNote {
  freq: number;
  time: number;
  dur: number;
  meow?: boolean;
}

// "Happy Birthday to You" in C major (approx 12.6s playful tempo)
const BIRTHDAY_MELODY: MelodyNote[] = [
  // Happy birthday to you (0.0 - 2.6)
  { freq: 392.0, time: 0.0, dur: 0.28 },
  { freq: 392.0, time: 0.34, dur: 0.22 },
  { freq: 440.0, time: 0.62, dur: 0.45 },
  { freq: 392.0, time: 1.15, dur: 0.45 },
  { freq: 523.25, time: 1.68, dur: 0.48, meow: true },
  { freq: 493.88, time: 2.24, dur: 0.65 },

  // Happy birthday to you (3.0 - 5.6)
  { freq: 392.0, time: 3.05, dur: 0.28 },
  { freq: 392.0, time: 3.39, dur: 0.22 },
  { freq: 440.0, time: 3.67, dur: 0.45 },
  { freq: 392.0, time: 4.2, dur: 0.45 },
  { freq: 587.33, time: 4.73, dur: 0.48, meow: true },
  { freq: 523.25, time: 5.29, dur: 0.65 },

  // Happy birthday dear Lamisa (6.0 - 8.9)
  { freq: 392.0, time: 6.08, dur: 0.28 },
  { freq: 392.0, time: 6.42, dur: 0.22 },
  { freq: 783.99, time: 6.7, dur: 0.48, meow: true },
  { freq: 659.25, time: 7.26, dur: 0.45 },
  { freq: 523.25, time: 7.78, dur: 0.4 },
  { freq: 493.88, time: 8.24, dur: 0.42 },
  { freq: 440.0, time: 8.72, dur: 0.52 },

  // Happy birthday to you (9.4 - 12.4)
  { freq: 698.46, time: 9.35, dur: 0.28 },
  { freq: 698.46, time: 9.69, dur: 0.22 },
  { freq: 659.25, time: 9.97, dur: 0.46 },
  { freq: 523.25, time: 10.52, dur: 0.46 },
  { freq: 587.33, time: 11.06, dur: 0.48, meow: true },
  { freq: 523.25, time: 11.62, dur: 0.95, meow: true },
];

export const SONG_DURATION_SEC = 12.6;

class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private muted = false;
  private lastPopTime = 0;
  private lastStepTime = 0;
  private songTimerIds: number[] = [];
  private songIntervalId: number | null = null;
  private songPlaying = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.45;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public unlock() {
    this.ensureContext();
  }

  public setMuted(nextMuted: boolean) {
    this.muted = nextMuted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(nextMuted ? 0 : 0.45, this.ctx.currentTime, 0.04);
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public playPop(pitch = 1) {
    const nowMs = performance.now();
    if (nowMs - this.lastPopTime < 55) return;
    this.lastPopTime = nowMs;

    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.muted) return;

    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(380 * pitch, t);
    osc.frequency.exponentialRampToValueAtTime(680 * pitch, t + 0.075);

    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.24, t + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.13);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(t);
    osc.stop(t + 0.14);
  }

  public playFootstep() {
    const nowMs = performance.now();
    if (nowMs - this.lastStepTime < 120) return;
    this.lastStepTime = nowMs;

    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.muted) return;

    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(190 + Math.random() * 60, t);
    osc.frequency.exponentialRampToValueAtTime(90, t + 0.06);

    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.11, t + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.07);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(t);
    osc.stop(t + 0.08);
  }

  public playMeow(pitch = 1.0) {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.muted) return;

    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(520 * pitch, t);
    osc.frequency.exponentialRampToValueAtTime(790 * pitch, t + 0.11);
    osc.frequency.exponentialRampToValueAtTime(620 * pitch, t + 0.28);
    osc.frequency.exponentialRampToValueAtTime(480 * pitch, t + 0.42);

    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1100 * pitch, t);
    filter.frequency.exponentialRampToValueAtTime(1700 * pitch, t + 0.14);
    filter.frequency.exponentialRampToValueAtTime(950 * pitch, t + 0.4);
    filter.Q.value = 2.4;

    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.32, t + 0.05);
    gain.gain.setValueAtTime(0.26, t + 0.2);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.44);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    osc.start(t);
    osc.stop(t + 0.46);
  }

  public playSparkleChime(ascending = true) {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.muted) return;

    const notes = ascending ? [523.25, 659.25, 783.99, 1046.5] : [783.99, 659.25, 587.33, 523.25];
    const t0 = ctx.currentTime;
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const t = t0 + i * 0.075;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.2, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.42);
      osc.connect(gain);
      gain.connect(this.masterGain!);
      osc.start(t);
      osc.stop(t + 0.45);
    });
  }

  public playGiftExplosion() {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.muted) return;

    const t = ctx.currentTime;

    // Warm confetti boom
    const boomOsc = ctx.createOscillator();
    const boomGain = ctx.createGain();
    boomOsc.type = 'sine';
    boomOsc.frequency.setValueAtTime(160, t);
    boomOsc.frequency.exponentialRampToValueAtTime(42, t + 0.35);
    boomGain.gain.setValueAtTime(0.45, t);
    boomGain.gain.exponentialRampToValueAtTime(0.001, t + 0.38);
    boomOsc.connect(boomGain);
    boomGain.connect(this.masterGain);
    boomOsc.start(t);
    boomOsc.stop(t + 0.4);

    // Filtered noise burst for sparkle pop
    const bufferSize = Math.floor(ctx.sampleRate * 0.35);
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i += 1) {
      output[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufferSize, 1.8);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 1400;
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.18, t);
    nGain.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(this.masterGain);
    noise.start(t);

    // Ascending magical fanfare
    const fanfare = [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.5];
    fanfare.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx % 2 === 0 ? 'triangle' : 'sine';
      const st = t + 0.08 + idx * 0.065;
      osc.frequency.setValueAtTime(f, st);
      gain.gain.setValueAtTime(0.001, st);
      gain.gain.linearRampToValueAtTime(0.18, st + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, st + 0.6);
      osc.connect(gain);
      gain.connect(this.masterGain!);
      osc.start(st);
      osc.stop(st + 0.64);
    });

    // Happy meow right after burst
    window.setTimeout(() => this.playMeow(1.18), 320);
  }

  public playCandleBlow() {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.muted) return;

    const t = ctx.currentTime;
    const bufferSize = Math.floor(ctx.sampleRate * 0.65);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i += 1) {
      const env = Math.sin((i / bufferSize) * Math.PI);
      data[i] = (Math.random() * 2 - 1) * env * 0.4;
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(750, t);
    filter.frequency.linearRampToValueAtTime(420, t + 0.6);
    filter.Q.value = 1.1;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.32, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.65);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    source.start(t);

    window.setTimeout(() => this.playSparkleChime(true), 420);
  }

  public playFireworkPop() {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.muted) return;

    const t = ctx.currentTime;
    const bufferSize = Math.floor(ctx.sampleRate * 0.28);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i += 1) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufferSize, 2.2);
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2200 + Math.random() * 900, t);
    filter.frequency.exponentialRampToValueAtTime(300, t + 0.26);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.22, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.28);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    source.start(t);
  }

  public playHugChime() {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.muted) return;

    this.playMeow(1.08);
    const chord = [523.25, 659.25, 783.99, 987.77];
    const t0 = ctx.currentTime + 0.08;
    chord.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t0 + idx * 0.06);
      gain.gain.setValueAtTime(0.001, t0 + idx * 0.06);
      gain.gain.linearRampToValueAtTime(0.14, t0 + idx * 0.06 + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + idx * 0.06 + 0.9);
      osc.connect(gain);
      gain.connect(this.masterGain!);
      osc.start(t0 + idx * 0.06);
      osc.stop(t0 + idx * 0.06 + 0.95);
    });
  }

  public stopBirthdaySong() {
    this.songPlaying = false;
    for (const id of this.songTimerIds) {
      window.clearTimeout(id);
    }
    this.songTimerIds = [];
    if (this.songIntervalId !== null) {
      window.clearInterval(this.songIntervalId);
      this.songIntervalId = null;
    }
  }

  public playBirthdaySong(
    onProgress?: (elapsedSec: number) => void,
    onComplete?: () => void,
  ) {
    this.stopBirthdaySong();
    const ctx = this.ensureContext();
    this.songPlaying = true;
    const startWall = performance.now();

    if (ctx && this.masterGain && !this.muted) {
      const t0 = ctx.currentTime + 0.06;
      for (const note of BIRTHDAY_MELODY) {
        // Music-box chime voice
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        const nt = t0 + note.time;
        osc.frequency.setValueAtTime(note.freq, nt);
        gain.gain.setValueAtTime(0.001, nt);
        gain.gain.linearRampToValueAtTime(0.24, nt + 0.025);
        gain.gain.exponentialRampToValueAtTime(0.001, nt + note.dur + 0.25);
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(nt);
        osc.stop(nt + note.dur + 0.3);

        // Soft sparkle harmonic
        const bell = ctx.createOscillator();
        const bGain = ctx.createGain();
        bell.type = 'sine';
        bell.frequency.setValueAtTime(note.freq * 2, nt);
        bGain.gain.setValueAtTime(0.001, nt);
        bGain.gain.linearRampToValueAtTime(0.06, nt + 0.015);
        bGain.gain.exponentialRampToValueAtTime(0.001, nt + note.dur * 0.85);
        bell.connect(bGain);
        bGain.connect(this.masterGain);
        bell.start(nt);
        bell.stop(nt + note.dur + 0.05);

        // Playful soft cat "mew" accent on key phrase peaks
        if (note.meow) {
          const id = window.setTimeout(() => {
            if (this.songPlaying && !this.muted) {
              this.playMeow(Math.min(1.35, Math.max(0.88, note.freq / 523.25)));
            }
          }, Math.max(0, note.time * 1000));
          this.songTimerIds.push(id);
        }
      }
    }

    this.songIntervalId = window.setInterval(() => {
      if (!this.songPlaying) return;
      const elapsed = (performance.now() - startWall) / 1000;
      onProgress?.(Math.min(SONG_DURATION_SEC, elapsed));
      if (elapsed >= SONG_DURATION_SEC) {
        this.stopBirthdaySong();
        onProgress?.(SONG_DURATION_SEC);
        onComplete?.();
      }
    }, 120);
  }
}

export const soundEngine = new SoundEngine();
