/**
 * Single shared background wedding music player + cast-brass Mandir Ghanti bell.
 *
 * - Uses ONE persistent HTMLAudioElement across the entire app lifetime (stored on window
 *   so duplicate instances can never be created across re-renders or module reloads).
 * - Uses ONLY the confirmed working Cloudflare Workers MP3 URL (zero old/fallback audio).
 * - Never restarts, reloads, or pauses playback when slides change, curtains open,
 *   animations run, or React effects clean up.
 * - Loops continuously and ducks volume smoothly only during the temple bell sound effect.
 */

import { PERMANENT_WEDDING_MUSIC_URL } from './musicStorage';

export interface AudioPlaybackSnapshot {
  playing: boolean;
  autoplayBlocked: boolean;
  error: string | null;
}

declare global {
  interface Window {
    __VAIDEHI_ANIRUDDHA_WEDDING_AUDIO__?: HTMLAudioElement;
    __VAIDEHI_ANIRUDDHA_AUDIO_ENGINE__?: RoyalWeddingAudio;
  }
}

function normalizeUrl(url: string | null): string | null {
  if (!url) return null;
  if (typeof window === 'undefined') return url;
  try {
    return new URL(url, window.location.href).href;
  } catch {
    return url;
  }
}

class RoyalWeddingAudio {
  private ctx: AudioContext | null = null;
  private reverbNode: ConvolverNode | null = null;
  private lastBellAt = 0;

  private audioEl: HTMLAudioElement | null = null;
  private listenersBound = false;
  private trackUrl: string | null = PERMANENT_WEDDING_MUSIC_URL;
  private playing = false;
  private autoplayBlocked = false;
  private userPaused = false;
  private playInFlight = false;
  private error: string | null = null;
  private volume = 0.78;
  private loopEnabled = true;

  private duckFactor = 1.0;
  private duckRestoreTimer: number | null = null;
  private duckRaf: number | null = null;
  private listeners = new Set<(state: AudioPlaybackSnapshot) => void>();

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

  public getTrackUrl(): string | null {
    return this.trackUrl;
  }

  public getAudioElement(): HTMLAudioElement | null {
    return this.ensureAudioElement();
  }

  public getSnapshot(): AudioPlaybackSnapshot {
    return {
      playing: this.playing,
      autoplayBlocked: this.autoplayBlocked,
      error: this.error,
    };
  }

  public subscribe(listener: (state: AudioPlaybackSnapshot) => void): () => void {
    this.listeners.add(listener);
    listener(this.getSnapshot());
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emitState(): void {
    const snap = this.getSnapshot();
    this.listeners.forEach((cb) => cb(snap));
  }

  private ensureAudioElement(): HTMLAudioElement | null {
    if (typeof window === 'undefined' || typeof Audio === 'undefined') return null;

    if (!this.audioEl) {
      const existing = window.__VAIDEHI_ANIRUDDHA_WEDDING_AUDIO__;
      const el = existing ?? new Audio();
      window.__VAIDEHI_ANIRUDDHA_WEDDING_AUDIO__ = el;
      this.audioEl = el;
    }

    const el = this.audioEl;
    if (!this.listenersBound) {
      this.listenersBound = true;
      el.preload = 'auto';
      el.loop = this.loopEnabled;
      el.volume = Math.max(0, Math.min(1, this.volume * this.duckFactor));

      const targetHref = normalizeUrl(this.trackUrl);
      if (targetHref && el.src !== targetHref) {
        el.src = this.trackUrl!;
      }

      el.addEventListener('playing', () => {
        this.playing = true;
        this.autoplayBlocked = false;
        this.error = null;
        this.emitState();
      });

      el.addEventListener('play', () => {
        if (!this.playing) {
          this.playing = true;
          this.autoplayBlocked = false;
          this.error = null;
          this.emitState();
        }
      });

      el.addEventListener('pause', () => {
        // Ignore transient pause fired at track boundary while auto-looping
        if (el.ended && this.loopEnabled && !this.userPaused && this.trackUrl) {
          return;
        }
        if (this.playing) {
          this.playing = false;
          this.emitState();
        }
      });

      el.addEventListener('ended', () => {
        if (this.loopEnabled && !this.userPaused && this.trackUrl) {
          el.currentTime = 0;
          void el.play().catch(() => {
            this.playing = false;
            this.emitState();
          });
          return;
        }
        this.playing = false;
        this.emitState();
      });

      el.addEventListener('error', () => {
        if (this.trackUrl) {
          this.playing = false;
          this.autoplayBlocked = false;
          this.error =
            'The background music file could not be loaded. Please check the audio URL or upload a replacement in Owner Edit Mode.';
          this.emitState();
        }
      });
    }

    return el;
  }

  private applyEffectiveVolume(): void {
    const effective = Math.max(0, Math.min(1, this.volume * this.duckFactor));
    if (this.audioEl) {
      this.audioEl.volume = effective;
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
   * Smoothly lowers background music volume during the temple bell sound effect
   * and gently restores it afterward without ever pausing playback.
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
    this.volume = Math.max(0, Math.min(1, Number.isFinite(next) ? next : 0.78));
    this.applyEffectiveVolume();
  }

  public getVolume(): number {
    return this.volume;
  }

  public setLoop(enabled: boolean): void {
    this.loopEnabled = enabled;
    if (this.audioEl) {
      this.audioEl.loop = enabled;
    }
  }

  public isLoopEnabled(): boolean {
    return this.loopEnabled;
  }

  /**
   * Updates the active audio source ONLY when the URL actually changes.
   * Never pauses, reloads, or resets playback if the normalized URL is identical.
   */
  public setTrackUrl(url: string | null, resumeIfPlaying = true): void {
    const currentNorm = normalizeUrl(this.trackUrl);
    const nextNorm = normalizeUrl(url);
    if (currentNorm === nextNorm) {
      // Keep the existing audio instance running uninterrupted
      return;
    }

    const wasPlaying = this.playing || Boolean(this.audioEl && !this.audioEl.paused);
    this.trackUrl = url;
    this.error = null;
    const el = this.ensureAudioElement();
    if (!el) return;

    if (url) {
      if (el.src !== nextNorm) {
        el.pause();
        el.src = url;
        el.loop = this.loopEnabled;
        el.volume = Math.max(0, Math.min(1, this.volume * this.duckFactor));
        el.load();
      }
      if (wasPlaying && resumeIfPlaying && !this.userPaused) {
        void this.start();
      } else if (!wasPlaying) {
        this.playing = false;
        this.emitState();
      }
    } else {
      el.pause();
      el.removeAttribute('src');
      el.load();
      this.playing = false;
      this.autoplayBlocked = false;
      this.emitState();
    }
  }

  public hasTrack(): boolean {
    return Boolean(this.trackUrl);
  }

  /**
   * Attempts automatic playback on page load without recreating or reloading the audio element.
   */
  public async tryAutoplay(): Promise<'playing' | 'blocked' | 'missing' | 'error'> {
    if (!this.trackUrl) return 'missing';
    if (this.userPaused) return 'blocked';

    const el = this.ensureAudioElement();
    if (!el) return 'error';
    if (!el.paused && this.playing) return 'playing';
    if (this.playInFlight) return 'playing';

    el.loop = this.loopEnabled;
    el.volume = Math.max(0, Math.min(1, this.volume * this.duckFactor));
    const resolved = normalizeUrl(this.trackUrl);
    if (resolved && el.src !== resolved) {
      el.src = this.trackUrl;
    }

    this.playInFlight = true;
    try {
      await el.play();
      this.playing = true;
      this.autoplayBlocked = false;
      this.error = null;
      this.emitState();
      return 'playing';
    } catch (err) {
      const name = err instanceof Error ? err.name : '';
      if (name === 'NotAllowedError') {
        this.playing = false;
        this.autoplayBlocked = true;
        this.emitState();
        return 'blocked';
      }
      if (name === 'AbortError') {
        // Play was superseded by another play() call on the same element — do not error out
        return !el.paused ? 'playing' : 'blocked';
      }
      this.playing = false;
      this.autoplayBlocked = false;
      this.error =
        'The background music file could not be loaded. Please check the audio URL or upload a replacement in Owner Edit Mode.';
      this.emitState();
      return 'error';
    } finally {
      this.playInFlight = false;
    }
  }

  public start(): boolean {
    if (!this.trackUrl) {
      this.error = 'No background music file is currently configured.';
      this.emitState();
      return false;
    }

    const el = this.ensureAudioElement();
    if (!el) return false;

    this.userPaused = false;

    // Never restart if already playing or a play() call is already in flight
    if (!el.paused || this.playInFlight) {
      if (!this.playing && !el.paused) {
        this.playing = true;
        this.autoplayBlocked = false;
        this.emitState();
      }
      return true;
    }

    el.loop = this.loopEnabled;
    el.volume = Math.max(0, Math.min(1, this.volume * this.duckFactor));
    const resolved = normalizeUrl(this.trackUrl);
    if (resolved && el.src !== resolved) {
      el.src = this.trackUrl;
    }

    this.playInFlight = true;
    const promise = el.play();
    if (promise !== undefined) {
      promise
        .then(() => {
          this.playing = true;
          this.autoplayBlocked = false;
          this.error = null;
          this.emitState();
        })
        .catch((err: unknown) => {
          const name = err instanceof Error ? err.name : '';
          if (name === 'AbortError') return;
          this.playing = false;
          if (name === 'NotAllowedError') {
            this.autoplayBlocked = true;
          } else {
            this.error =
              'The background music file could not be loaded. Please check the audio URL or upload a replacement in Owner Edit Mode.';
          }
          this.emitState();
        })
        .finally(() => {
          this.playInFlight = false;
        });
    } else {
      this.playInFlight = false;
    }
    return true;
  }

  public stop(): void {
    this.userPaused = true;
    if (this.audioEl && !this.audioEl.paused) {
      this.audioEl.pause();
    }
    this.playing = false;
    this.autoplayBlocked = false;
    this.emitState();
  }

  public toggle(): boolean {
    if (this.playing || (this.audioEl && !this.audioEl.paused)) {
      this.stop();
      return false;
    }
    return this.start();
  }

  public isPlaying(): boolean {
    return this.playing || Boolean(this.audioEl && !this.audioEl.paused);
  }

  /**
   * Authentic, soothing Indian cast-brass Mandir Ghanti (temple bell).
   * Warm golden fundamental (528 Hz) blooming through courtyard reverb.
   */
  public playTempleBell(): boolean {
    const nowMs = Date.now();
    if (nowMs - this.lastBellAt < 900) return false;
    this.lastBellAt = nowMs;

    const ctx = this.ensureContext();
    if (!ctx) return false;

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

    const f0 = 528.0;
    const partials = [
      { ratio: 1.0, gain: 0.62, decay: 3.4 },
      { ratio: 2.0, gain: 0.28, decay: 2.5 },
      { ratio: 2.756, gain: 0.14, decay: 1.8 },
      { ratio: 3.0, gain: 0.09, decay: 1.4 },
      { ratio: 4.07, gain: 0.045, decay: 0.9 },
    ];

    partials.forEach(({ ratio, gain, decay }) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f0 * ratio, now);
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
}

export const weddingAudio: RoyalWeddingAudio =
  typeof window !== 'undefined' && window.__VAIDEHI_ANIRUDDHA_AUDIO_ENGINE__
    ? window.__VAIDEHI_ANIRUDDHA_AUDIO_ENGINE__
    : (() => {
        const instance = new RoyalWeddingAudio();
        if (typeof window !== 'undefined') {
          window.__VAIDEHI_ANIRUDDHA_AUDIO_ENGINE__ = instance;
        }
        return instance;
      })();
