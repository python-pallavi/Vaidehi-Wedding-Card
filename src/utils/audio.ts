/**
 * Joyful, auspicious traditional Maharashtrian wedding instrumental ensemble
 * synthesized with the Web Audio API + generated warm courtyard reverb.
 *
 * Musical palette (Raag Bhupali / D Major pentatonic — bright, pure, celebratory):
 * - Expressive Shehnai & sweet Bansuri flute call-and-response melody with gentle meend slides
 * - Shimmering Santoor / Sitar plucked arpeggio flourishes
 * - Whisper-soft warm Tanpura harmonic cushion (zero dark bass drones)
 * - Gentle acoustic Tabla / Dholki Keherwa rhythm
 * - Authentic, soothing cast-brass Mandir Ghanti (Indian temple bell) on click
 *
 * Strictly user-initiated (respects browser autoplay restrictions) with smooth fade-in/out.
 */

type MelodyVoice = 'shehnai' | 'bansuri' | 'rest';

interface MelodyNote {
  freq: number;
  voice: MelodyVoice;
  durationBeats: number;
  slideFrom?: number;
}

class RoyalWeddingAudio {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private dryBus: GainNode | null = null;
  private reverbNode: ConvolverNode | null = null;
  private reverbSend: GainNode | null = null;
  private tanpuraOscs: OscillatorNode[] = [];
  private loopTimer: number | null = null;
  private playing = false;
  private step = 0;
  private lastBellAt = 0;

  // Custom uploaded soundtrack state (single persistent audio element)
  private customAudio: HTMLAudioElement | null = null;
  private customUrl: string | null = null;
  private volume = 0.72;
  private loopEnabled = true;
  private duckFactor = 1.0;
  private duckRestoreTimer: number | null = null;
  private duckRaf: number | null = null;
  private listeners = new Set<(playing: boolean) => void>();

  // D Major / Raag Bhupali auspicious notes (Hz): Sa=D, Re=E, Ga=F#, Pa=A, Dha=B
  private readonly N = {
    D3: 146.83,
    A3: 220.0,
    D4: 293.66,
    E4: 329.63,
    Fs4: 369.99,
    A4: 440.0,
    B4: 493.88,
    D5: 587.33,
    E5: 659.25,
    Fs5: 739.99,
    A5: 880.0,
    B5: 987.77,
  };

  // 32-beat graceful celebratory wedding melody (Shehnai A-phrase, Bansuri B-phrase)
  private readonly melodyMap: Record<number, MelodyNote>;
  private readonly santoorSteps: number[];

  constructor() {
    const n = this.N;
    this.melodyMap = {
      // Phrase 1: Warm joyful Shehnai greeting (bars 1–2)
      0: { freq: n.Fs5, voice: 'shehnai', durationBeats: 2, slideFrom: n.E5 },
      2: { freq: n.E5, voice: 'shehnai', durationBeats: 1 },
      3: { freq: n.D5, voice: 'shehnai', durationBeats: 1.5 },
      5: { freq: n.E5, voice: 'shehnai', durationBeats: 1 },
      6: { freq: n.Fs5, voice: 'shehnai', durationBeats: 2, slideFrom: n.E5 },
      8: { freq: n.A5, voice: 'shehnai', durationBeats: 2.5, slideFrom: n.Fs5 },
      11: { freq: n.Fs5, voice: 'shehnai', durationBeats: 1 },
      12: { freq: n.E5, voice: 'shehnai', durationBeats: 2 },
      14: { freq: n.D5, voice: 'shehnai', durationBeats: 1.8 },

      // Phrase 2: Sweet airy Bansuri flute response (bars 3–4)
      16: { freq: n.D5, voice: 'bansuri', durationBeats: 1.5, slideFrom: n.B4 },
      18: { freq: n.E5, voice: 'bansuri', durationBeats: 1.5 },
      20: { freq: n.Fs5, voice: 'bansuri', durationBeats: 2, slideFrom: n.E5 },
      22: { freq: n.A5, voice: 'bansuri', durationBeats: 2 },
      24: { freq: n.B5, voice: 'bansuri', durationBeats: 1.5, slideFrom: n.A5 },
      26: { freq: n.A5, voice: 'bansuri', durationBeats: 1.5 },
      28: { freq: n.Fs5, voice: 'bansuri', durationBeats: 1.5 },
      30: { freq: n.E5, voice: 'bansuri', durationBeats: 1.5 },

      // Phrase 3: Celebratory Shehnai + Bansuri cadence (bars 5–6)
      32: { freq: n.A5, voice: 'shehnai', durationBeats: 2, slideFrom: n.Fs5 },
      34: { freq: n.Fs5, voice: 'shehnai', durationBeats: 1.5 },
      36: { freq: n.E5, voice: 'shehnai', durationBeats: 1.5 },
      38: { freq: n.D5, voice: 'shehnai', durationBeats: 2 },
      40: { freq: n.B4, voice: 'bansuri', durationBeats: 1.5, slideFrom: n.D5 },
      42: { freq: n.D5, voice: 'bansuri', durationBeats: 1.5 },
      44: { freq: n.E5, voice: 'bansuri', durationBeats: 2, slideFrom: n.D5 },
      46: { freq: n.D5, voice: 'bansuri', durationBeats: 2 },

      // Phrase 4: Peaceful Santoor breathing interlude before sweet resolution (bars 7–8)
      52: { freq: n.Fs5, voice: 'bansuri', durationBeats: 2, slideFrom: n.E5 },
      54: { freq: n.E5, voice: 'bansuri', durationBeats: 1.5 },
      56: { freq: n.D5, voice: 'shehnai', durationBeats: 3, slideFrom: n.B4 },
      60: { freq: n.A4, voice: 'bansuri', durationBeats: 2.5 },
    };

    // Sparkling gentle Santoor / Sitar accompaniment patterns (0 = rest for breathing space)
    this.santoorSteps = [
      n.D4, 0, n.A4, n.D5, n.Fs4, 0, n.A4, 0,
      n.E4, 0, n.B4, n.E5, n.A4, 0, n.Fs4, 0,
      n.D4, n.Fs4, n.A4, 0, n.D5, 0, n.B4, n.A4,
      n.E4, 0, n.Fs4, n.A4, n.D5, 0, n.A4, 0,
    ];
  }

  private ensureContext(): AudioContext | null {
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      if (!this.ctx) {
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      if (!this.reverbNode && this.ctx) {
        this.reverbNode = this.createWarmCourtyardReverb(this.ctx, 2.1, 2.4);
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  /**
   * Builds a soft, sunlit courtyard impulse response so instruments bloom naturally
   * instead of sounding dry or synthetic.
   */
  private createWarmCourtyardReverb(
    ctx: AudioContext,
    durationSec: number,
    decay: number,
  ): ConvolverNode {
    const sampleRate = ctx.sampleRate;
    const length = Math.floor(sampleRate * durationSec);
    const impulse = ctx.createBuffer(2, length, sampleRate);

    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      let prev = 0;
      for (let i = 0; i < length; i++) {
        const t = i / length;
        const env = Math.pow(1 - t, decay);
        // Gentle lowpass smoothing on noise tail for warm acoustic wood/stone reflection
        const raw = (Math.random() * 2 - 1) * env;
        prev = prev * 0.72 + raw * 0.28;
        data[i] = prev * 0.55;
      }
    }

    const convolver = ctx.createConvolver();
    convolver.buffer = impulse;
    const reverbOut = ctx.createGain();
    reverbOut.gain.setValueAtTime(0.32, ctx.currentTime);
    convolver.connect(reverbOut);
    reverbOut.connect(ctx.destination);
    return convolver;
  }

  public subscribe(listener: (playing: boolean) => void): () => void {
    this.listeners.add(listener);
    listener(this.playing);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emitState(): void {
    this.listeners.forEach((cb) => cb(this.playing));
  }

  private ensureCustomAudio(): HTMLAudioElement | null {
    if (typeof window === 'undefined' || typeof Audio === 'undefined') return null;
    if (!this.customAudio) {
      const el = new Audio();
      el.preload = 'auto';
      el.loop = this.loopEnabled;
      el.volume = this.volume * this.duckFactor;
      el.addEventListener('ended', () => {
        if (!el.loop && this.playing && this.customUrl) {
          this.playing = false;
          this.emitState();
        }
      });
      el.addEventListener('error', () => {
        // If custom audio fails to load, stay safe without crashing UI
        if (this.customUrl && this.playing) {
          this.playing = false;
          this.emitState();
        }
      });
      this.customAudio = el;
    }
    return this.customAudio;
  }

  private applyEffectiveVolume(): void {
    const effective = Math.max(0, Math.min(1, this.volume * this.duckFactor));
    if (this.customAudio) {
      this.customAudio.volume = effective;
    }
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      const targetGain = Math.max(0.0001, 0.34 * effective);
      try {
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setTargetAtTime(targetGain, now, 0.08);
      } catch {
        // Ignore ramp edge cases
      }
    }
  }

  private animateDuckFactor(target: number, durationMs: number): void {
    if (this.duckRaf !== null) {
      window.cancelAnimationFrame(this.duckRaf);
      this.duckRaf = null;
    }
    const start = this.duckFactor;
    const delta = target - start;
    if (Math.abs(delta) < 0.005 || durationMs <= 0) {
      this.duckFactor = target;
      this.applyEffectiveVolume();
      return;
    }
    const startedAt = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - startedAt) / durationMs);
      // Smooth cosine ease
      const eased = 0.5 - 0.5 * Math.cos(t * Math.PI);
      this.duckFactor = start + delta * eased;
      this.applyEffectiveVolume();
      if (t < 1) {
        this.duckRaf = window.requestAnimationFrame(tick);
      } else {
        this.duckRaf = null;
      }
    };
    this.duckRaf = window.requestAnimationFrame(tick);
  }

  /**
   * Smoothly lowers background music volume during important ritual sound effects
   * (such as the temple bell) and gently restores it afterward.
   */
  public duckBackgroundMusic(holdMs = 2400, duckTo = 0.22): void {
    if (!this.playing) return;
    this.animateDuckFactor(duckTo, 160);
    if (this.duckRestoreTimer !== null) {
      window.clearTimeout(this.duckRestoreTimer);
    }
    this.duckRestoreTimer = window.setTimeout(() => {
      this.duckRestoreTimer = null;
      this.animateDuckFactor(1.0, 950);
    }, holdMs);
  }

  public setVolume(next: number): void {
    const clamped = Math.max(0, Math.min(1, Number.isFinite(next) ? next : 0.72));
    this.volume = clamped;
    this.applyEffectiveVolume();
  }

  public getVolume(): number {
    return this.volume;
  }

  public setLoop(enabled: boolean): void {
    this.loopEnabled = enabled;
    if (this.customAudio) {
      this.customAudio.loop = enabled;
    }
  }

  public isLoopEnabled(): boolean {
    return this.loopEnabled;
  }

  /**
   * Sets or clears the primary uploaded background wedding soundtrack.
   * Preserves seamless playback when swapping tracks while already playing.
   */
  public setCustomTrack(url: string | null, resumeIfPlaying = true): void {
    const wasPlaying = this.playing;
    if (this.customUrl === url) return;

    // Stop previous engine cleanly before switching track source
    if (wasPlaying) {
      this.stopSynthOnly();
      if (this.customAudio) {
        this.customAudio.pause();
      }
    }

    this.customUrl = url;
    const el = this.ensureCustomAudio();
    if (el) {
      if (url) {
        el.src = url;
        el.loop = this.loopEnabled;
        el.volume = this.volume * this.duckFactor;
        el.load();
      } else {
        el.pause();
        el.removeAttribute('src');
        el.load();
      }
    }

    this.playing = false;
    if (wasPlaying && resumeIfPlaying) {
      this.start();
    } else {
      this.emitState();
    }
  }

  public hasCustomTrack(): boolean {
    return Boolean(this.customUrl);
  }

  private stopSynthOnly(): void {
    if (this.loopTimer !== null) {
      window.clearTimeout(this.loopTimer);
      this.loopTimer = null;
    }

    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      const oldMaster = this.masterGain;
      const oldOscs = [...this.tanpuraOscs];
      this.masterGain = null;
      this.dryBus = null;
      this.reverbSend = null;
      this.tanpuraOscs = [];

      try {
        oldMaster.gain.cancelScheduledValues(now);
        oldMaster.gain.setValueAtTime(Math.max(oldMaster.gain.value, 0.0001), now);
        oldMaster.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
        oldOscs.forEach((osc) => {
          try {
            osc.stop(now + 0.5);
          } catch {
            // Already stopped
          }
        });
        window.setTimeout(() => {
          try {
            oldMaster.disconnect();
          } catch {
            // Already disconnected
          }
        }, 600);
      } catch {
        // Ignore ramp edge cases
      }
    }
  }

  public start(): boolean {
    if (this.playing) return true;

    // 1) Primary: uploaded custom soundtrack if configured
    if (this.customUrl) {
      const el = this.ensureCustomAudio();
      if (!el) return false;
      el.loop = this.loopEnabled;
      el.volume = Math.max(0, Math.min(1, this.volume * this.duckFactor));
      if (el.src !== new URL(this.customUrl, window.location.href).href) {
        el.src = this.customUrl;
      }
      this.playing = true;
      this.emitState();
      const promise = el.play();
      if (promise !== undefined) {
        promise.catch(() => {
          this.playing = false;
          this.emitState();
        });
      }
      return true;
    }

    // 2) Fallback: joyful built-in Raag Bhupali Maharashtrian instrumental
    const ctx = this.ensureContext();
    if (!ctx) return false;

    const now = ctx.currentTime;
    const master = ctx.createGain();
    const targetGain = Math.max(0.0001, 0.34 * this.volume * this.duckFactor);
    master.gain.setValueAtTime(0.0001, now);
    master.gain.exponentialRampToValueAtTime(targetGain, now + 1.1);
    master.connect(ctx.destination);

    const dry = ctx.createGain();
    dry.gain.setValueAtTime(0.76, now);
    dry.connect(master);

    const wetSend = ctx.createGain();
    wetSend.gain.setValueAtTime(0.42, now);
    if (this.reverbNode) {
      wetSend.connect(this.reverbNode);
    }

    this.masterGain = master;
    this.dryBus = dry;
    this.reverbSend = wetSend;

    // Gentle sunlit Tanpura shimmer (D4 + A3 soft warm fifth — airy, peaceful, zero dark drone)
    this.startSoftTanpura(ctx, now);

    this.playing = true;
    this.step = 0;
    this.scheduleStep();
    this.emitState();
    return true;
  }

  private startSoftTanpura(ctx: AudioContext, now: number): void {
    if (!this.dryBus || !this.reverbSend) return;
    const tGain = ctx.createGain();
    tGain.gain.setValueAtTime(0.0001, now);
    tGain.gain.linearRampToValueAtTime(0.04, now + 1.6);

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(420, now);
    filter.Q.setValueAtTime(0.7, now);

    tGain.connect(filter);
    filter.connect(this.dryBus);
    filter.connect(this.reverbSend);

    const freqs = [this.N.A3, this.N.D4, this.N.A4 * 0.5];
    const oscs: OscillatorNode[] = [];

    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = idx === 1 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(f + (idx === 2 ? 0.35 : 0), now);
      g.gain.setValueAtTime(idx === 0 ? 0.45 : 0.28, now);
      osc.connect(g);
      g.connect(tGain);
      osc.start(now);
      oscs.push(osc);
    });

    this.tanpuraOscs = oscs;
  }

  public stop(): void {
    if (!this.playing) return;
    this.playing = false;

    if (this.customAudio && !this.customAudio.paused) {
      this.customAudio.pause();
    }

    this.stopSynthOnly();
    this.emitState();
  }

  public toggle(): boolean {
    if (this.playing) {
      this.stop();
      return false;
    }
    return this.start();
  }

  public isPlaying(): boolean {
    return this.playing;
  }

  /**
   * Authentic, soothing Indian cast-brass Mandir Ghanti (temple bell).
   * Warm golden fundamental (528 Hz) with delicate rounded bell harmonics
   * blooming through the courtyard reverb — serene, clear, never harsh or shrill.
   */
  public playTempleBell(): boolean {
    const nowMs = Date.now();
    if (nowMs - this.lastBellAt < 900) return false;
    this.lastBellAt = nowMs;

    const ctx = this.ensureContext();
    if (!ctx) return false;

    // Automatically dip background music softly while the auspicious temple bell resonates
    this.duckBackgroundMusic(2600, 0.22);

    const now = ctx.currentTime;
    const bellMaster = ctx.createGain();
    bellMaster.gain.setValueAtTime(0.0001, now);
    bellMaster.gain.linearRampToValueAtTime(0.24, now + 0.012);
    bellMaster.gain.exponentialRampToValueAtTime(0.0001, now + 3.6);

    const warmthFilter = ctx.createBiquadFilter();
    warmthFilter.type = 'lowpass';
    warmthFilter.frequency.setValueAtTime(2800, now);
    warmthFilter.frequency.exponentialRampToValueAtTime(1150, now + 3.0);

    bellMaster.connect(warmthFilter);
    warmthFilter.connect(ctx.destination);

    if (this.reverbNode) {
      const wet = ctx.createGain();
      wet.gain.setValueAtTime(0.55, now);
      warmthFilter.connect(wet);
      wet.connect(this.reverbNode);
    }

    // Cast-brass temple bell resonant series around warm 528 Hz
    const f0 = 528.0;
    const partials = [
      { ratio: 1.0, gain: 0.62, decay: 3.4 }, // Warm golden hum
      { ratio: 2.0, gain: 0.28, decay: 2.5 }, // Sweet octave ring
      { ratio: 2.756, gain: 0.14, decay: 1.8 }, // Classic minor-third bell shimmer
      { ratio: 3.0, gain: 0.09, decay: 1.4 }, // Fifth halo
      { ratio: 4.07, gain: 0.045, decay: 0.9 }, // Gentle sparkle on attack
    ];

    partials.forEach(({ ratio, gain, decay }) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f0 * ratio, now);
      // Slight natural chorus beat for real brass warmth
      if (ratio === 1.0) {
        const oscB = ctx.createOscillator();
        const gB = ctx.createGain();
        oscB.type = 'sine';
        oscB.frequency.setValueAtTime(f0 + 0.8, now);
        gB.gain.setValueAtTime(gain * 0.45, now);
        gB.gain.exponentialRampToValueAtTime(0.0001, now + decay);
        oscB.connect(gB);
        gB.connect(bellMaster);
        oscB.start(now);
        oscB.stop(now + decay + 0.12);
      }

      g.gain.setValueAtTime(gain, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + decay);
      osc.connect(g);
      g.connect(bellMaster);
      osc.start(now);
      osc.stop(now + decay + 0.12);
    });

    // Subtle soft wooden clapper tap at attack
    const tap = ctx.createOscillator();
    const tapG = ctx.createGain();
    tap.type = 'triangle';
    tap.frequency.setValueAtTime(1420, now);
    tap.frequency.exponentialRampToValueAtTime(620, now + 0.03);
    tapG.gain.setValueAtTime(0.0001, now);
    tapG.gain.linearRampToValueAtTime(0.08, now + 0.004);
    tapG.gain.exponentialRampToValueAtTime(0.0001, now + 0.04);
    tap.connect(tapG);
    tapG.connect(bellMaster);
    tap.start(now);
    tap.stop(now + 0.05);

    return true;
  }

  private playShehnaiNote(freq: number, durationSec: number, slideFrom?: number): void {
    if (!this.ctx || !this.dryBus || !this.reverbSend) return;
    const now = this.ctx.currentTime;

    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const vibrato = this.ctx.createOscillator();
    const vibGain = this.ctx.createGain();
    const formant = this.ctx.createBiquadFilter();
    const body = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    // Gentle double-reed blend (softened saw + rounded triangle)
    osc1.type = 'triangle';
    osc2.type = 'sawtooth';
    const osc2Gain = this.ctx.createGain();
    osc2Gain.gain.setValueAtTime(0.16, now);

    if (slideFrom) {
      osc1.frequency.setValueAtTime(slideFrom, now);
      osc1.frequency.exponentialRampToValueAtTime(freq, now + 0.13);
      osc2.frequency.setValueAtTime(slideFrom, now);
      osc2.frequency.exponentialRampToValueAtTime(freq, now + 0.13);
    } else {
      osc1.frequency.setValueAtTime(freq, now);
      osc2.frequency.setValueAtTime(freq, now);
    }

    // Expressive gentle gamak/vibrato
    vibrato.type = 'sine';
    vibrato.frequency.setValueAtTime(5.1, now);
    vibGain.gain.setValueAtTime(0.001, now);
    vibGain.gain.linearRampToValueAtTime(freq * 0.008, now + 0.22);
    vibrato.connect(vibGain);
    vibGain.connect(osc1.frequency);
    vibGain.connect(osc2.frequency);

    // Warm golden double-reed formant shaping (keeps it sweet & joyful, never piercing!)
    formant.type = 'bandpass';
    formant.frequency.setValueAtTime(Math.min(freq * 1.9, 1550), now);
    formant.Q.setValueAtTime(1.1, now);

    body.type = 'lowpass';
    body.frequency.setValueAtTime(2100, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.24, now + 0.12);
    gain.gain.setValueAtTime(0.2, now + Math.max(0.18, durationSec - 0.18));
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec + 0.34);

    osc1.connect(formant);
    osc2.connect(osc2Gain);
    osc2Gain.connect(formant);
    formant.connect(body);
    body.connect(gain);
    gain.connect(this.dryBus);
    gain.connect(this.reverbSend);

    osc1.start(now);
    osc2.start(now);
    vibrato.start(now);
    const stopAt = now + durationSec + 0.42;
    osc1.stop(stopAt);
    osc2.stop(stopAt);
    vibrato.stop(stopAt);
  }

  private playBansuriNote(freq: number, durationSec: number, slideFrom?: number): void {
    if (!this.ctx || !this.dryBus || !this.reverbSend) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const harmonic = this.ctx.createOscillator();
    const harmGain = this.ctx.createGain();
    const vibrato = this.ctx.createOscillator();
    const vibGain = this.ctx.createGain();
    const lowpass = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    harmonic.type = 'triangle';
    harmGain.gain.setValueAtTime(0.1, now);

    if (slideFrom) {
      osc.frequency.setValueAtTime(slideFrom, now);
      osc.frequency.exponentialRampToValueAtTime(freq, now + 0.11);
      harmonic.frequency.setValueAtTime(slideFrom * 2, now);
      harmonic.frequency.exponentialRampToValueAtTime(freq * 2, now + 0.11);
    } else {
      osc.frequency.setValueAtTime(freq, now);
      harmonic.frequency.setValueAtTime(freq * 2, now);
    }

    vibrato.type = 'sine';
    vibrato.frequency.setValueAtTime(4.8, now);
    vibGain.gain.setValueAtTime(0.001, now);
    vibGain.gain.linearRampToValueAtTime(freq * 0.006, now + 0.25);
    vibrato.connect(vibGain);
    vibGain.connect(osc.frequency);

    lowpass.type = 'lowpass';
    lowpass.frequency.setValueAtTime(1900, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.22, now + 0.11);
    gain.gain.setValueAtTime(0.17, now + Math.max(0.16, durationSec - 0.18));
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec + 0.35);

    osc.connect(lowpass);
    harmonic.connect(harmGain);
    harmGain.connect(lowpass);
    lowpass.connect(gain);
    gain.connect(this.dryBus);
    gain.connect(this.reverbSend);

    osc.start(now);
    harmonic.start(now);
    vibrato.start(now);
    const stopAt = now + durationSec + 0.42;
    osc.stop(stopAt);
    harmonic.stop(stopAt);
    vibrato.stop(stopAt);
  }

  private playSantoorPluck(freq: number): void {
    if (!this.ctx || !this.dryBus || !this.reverbSend) return;
    const now = this.ctx.currentTime;

    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const g2 = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(freq, now);

    // Subtle shimmering hammered-string double course
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * 2 + 0.6, now);
    g2.gain.setValueAtTime(0.16, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2600, now);
    filter.frequency.exponentialRampToValueAtTime(820, now + 0.72);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.15, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.05);

    osc1.connect(filter);
    osc2.connect(g2);
    g2.connect(filter);
    filter.connect(gain);
    gain.connect(this.dryBus);
    gain.connect(this.reverbSend);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 1.12);
    osc2.stop(now + 1.12);
  }

  private playSoftTablaBeat(accent: 'dha' | 'tin' | 'na'): void {
    if (!this.ctx || !this.dryBus) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    if (accent === 'dha') {
      // Soft rounded acoustic bayan + wooden warmth
      osc.type = 'sine';
      osc.frequency.setValueAtTime(165, now);
      osc.frequency.exponentialRampToValueAtTime(112, now + 0.14);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.11, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
    } else if (accent === 'na') {
      // Light tuned dayan ring (D4)
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(315, now);
      osc.frequency.exponentialRampToValueAtTime(293.66, now + 0.06);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.055, now + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
    } else {
      // Feather-soft tin tap
      osc.type = 'sine';
      osc.frequency.setValueAtTime(293.66, now);
      osc.frequency.exponentialRampToValueAtTime(255, now + 0.05);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.038, now + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.1);
    }

    osc.connect(gain);
    gain.connect(this.dryBus);
    osc.start(now);
    osc.stop(now + 0.28);
  }

  private scheduleStep(): void {
    if (!this.playing) return;

    const beatMs = 357; // Graceful celebratory ~84 BPM eighth-note swing
    const stepInPhrase = this.step % 64;
    const santoorFreq = this.santoorSteps[this.step % 32];
    const melody = this.melodyMap[stepInPhrase];

    if (santoorFreq > 0) {
      this.playSantoorPluck(santoorFreq);
    }

    if (melody) {
      const durSec = (melody.durationBeats * beatMs) / 1000;
      if (melody.voice === 'shehnai') {
        this.playShehnaiNote(melody.freq, durSec, melody.slideFrom);
      } else if (melody.voice === 'bansuri') {
        this.playBansuriNote(melody.freq, durSec, melody.slideFrom);
      }
    }

    // Gentle auspicious Keherwa tabla pulse
    const beatInBar = this.step % 8;
    if (beatInBar === 0) {
      this.playSoftTablaBeat('dha');
    } else if (beatInBar === 2 || beatInBar === 6) {
      this.playSoftTablaBeat('tin');
    } else if (beatInBar === 4) {
      this.playSoftTablaBeat('na');
    }

    this.step += 1;
    this.loopTimer = window.setTimeout(() => this.scheduleStep(), beatMs);
  }
}

export const weddingAudio = new RoyalWeddingAudio();
