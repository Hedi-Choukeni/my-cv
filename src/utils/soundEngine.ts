import type { SceneMode } from '../types/portfolio';

/**
 * Lightweight, zero-dependency procedural Web Audio engine.
 * Starts muted by default until the visitor explicitly enables audio.
 */
class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private ambientGain: GainNode | null = null;
  private ambientNodes: AudioNode[] = [];
  private birdInterval: number | null = null;
  private enabled = false;
  private currentScene: SceneMode = 'exterior';
  private lastFootstepTime = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.enabled ? 0.5 : 0;
      this.masterGain.connect(this.ctx.destination);

      this.ambientGain = this.ctx.createGain();
      this.ambientGain.gain.value = 0.16;
      this.ambientGain.connect(this.masterGain);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public setEnabled(enabled: boolean): void {
    this.enabled = enabled;
    if (enabled) {
      const ctx = this.ensureContext();
      if (ctx && this.masterGain) {
        this.masterGain.gain.setTargetAtTime(0.55, ctx.currentTime, 0.12);
        this.startAmbient(this.currentScene);
      }
    } else {
      if (this.ctx && this.masterGain) {
        this.masterGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.08);
      }
      this.stopAmbient();
    }
  }

  public setScene(scene: SceneMode): void {
    this.currentScene = scene;
    if (this.enabled) {
      this.startAmbient(scene);
    }
  }

  private stopAmbient(): void {
    if (this.birdInterval !== null) {
      window.clearInterval(this.birdInterval);
      this.birdInterval = null;
    }
    for (const node of this.ambientNodes) {
      try {
        if ('stop' in node && typeof (node as OscillatorNode).stop === 'function') {
          (node as OscillatorNode).stop();
        }
        node.disconnect();
      } catch {
        // Ignore already stopped nodes
      }
    }
    this.ambientNodes = [];
  }

  private startAmbient(scene: SceneMode): void {
    this.stopAmbient();
    const ctx = this.ensureContext();
    if (!ctx || !this.ambientGain || !this.enabled) return;

    if (scene === 'exterior') {
      // Soft breeze filtered pink/white noise
      const bufferSize = ctx.sampleRate * 2;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      let b0 = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.96 * b0 + white * 0.04;
        output[i] = b0 * 0.45;
      }

      const noise = ctx.createBufferSource();
      noise.buffer = noiseBuffer;
      noise.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 420;

      const breezeGain = ctx.createGain();
      breezeGain.gain.value = 0.22;

      noise.connect(filter);
      filter.connect(breezeGain);
      breezeGain.connect(this.ambientGain);
      noise.start();
      this.ambientNodes.push(noise, filter, breezeGain);

      // Gentle periodic birdsong chirps
      this.playBirdChirp();
      this.birdInterval = window.setInterval(() => {
        if (this.enabled && this.currentScene === 'exterior' && Math.random() > 0.35) {
          this.playBirdChirp();
        }
      }, 4200);
    } else {
      // Cozy warm bedroom ambient pad (soft sine/triangle fifth interval)
      const freqs = [196, 293.66]; // G3 + D4 warm cozy pad
      for (const f of freqs) {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.value = f;

        const padGain = ctx.createGain();
        padGain.gain.value = 0.045;

        osc.connect(padGain);
        padGain.connect(this.ambientGain);
        osc.start();
        this.ambientNodes.push(osc, padGain);
      }
    }
  }

  private playBirdChirp(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || !this.enabled) return;

    const now = ctx.currentTime;
    const chirps = Math.random() > 0.5 ? 2 : 3;
    for (let i = 0; i < chirps; i++) {
      const start = now + i * 0.13;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const base = 1900 + Math.random() * 900;
      osc.frequency.setValueAtTime(base, start);
      osc.frequency.exponentialRampToValueAtTime(base * 1.38, start + 0.06);
      osc.frequency.exponentialRampToValueAtTime(base * 0.95, start + 0.11);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(0.04, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.11);

      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(start);
      osc.stop(start + 0.12);
    }
  }

  public playFootstep(isRunning: boolean, surface: 'grass' | 'wood'): void {
    if (!this.enabled) return;
    const nowMs = performance.now();
    const minGap = isRunning ? 260 : 390;
    if (nowMs - this.lastFootstepTime < minGap) return;
    this.lastFootstepTime = nowMs;

    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    if (surface === 'grass') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(115 + Math.random() * 25, t);
      osc.frequency.exponentialRampToValueAtTime(48, t + 0.07);
      gain.gain.setValueAtTime(0.045, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.075);
    } else {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(165 + Math.random() * 30, t);
      osc.frequency.exponentialRampToValueAtTime(68, t + 0.055);
      gain.gain.setValueAtTime(0.055, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);
    }

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(t);
    osc.stop(t + 0.08);
  }

  public playDoorOpen(): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const t = ctx.currentTime;
    // Soft latch click
    const click = ctx.createOscillator();
    const clickGain = ctx.createGain();
    click.type = 'triangle';
    click.frequency.setValueAtTime(420, t);
    click.frequency.exponentialRampToValueAtTime(180, t + 0.06);
    clickGain.gain.setValueAtTime(0.12, t);
    clickGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);
    click.connect(clickGain);
    clickGain.connect(this.masterGain);
    click.start(t);
    click.stop(t + 0.08);

    // Warm whoosh / creak swell
    const swell = ctx.createOscillator();
    const swellGain = ctx.createGain();
    swell.type = 'sine';
    swell.frequency.setValueAtTime(180, t + 0.06);
    swell.frequency.linearRampToValueAtTime(240, t + 0.45);
    swellGain.gain.setValueAtTime(0.0001, t + 0.06);
    swellGain.gain.linearRampToValueAtTime(0.08, t + 0.18);
    swellGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.55);
    swell.connect(swellGain);
    swellGain.connect(this.masterGain);
    swell.start(t + 0.06);
    swell.stop(t + 0.58);
  }

  public playInteract(): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const notes = [523.25, 659.25, 783.99]; // C5 - E5 - G5 warm triad
    const now = ctx.currentTime;
    notes.forEach((freq, idx) => {
      const t = now + idx * 0.045;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.09, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.24);
      osc.connect(gain);
      gain.connect(this.masterGain!);
      osc.start(t);
      osc.stop(t + 0.25);
    });
  }

  public playUIClose(): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, t);
    osc.frequency.exponentialRampToValueAtTime(340, t + 0.11);
    gain.gain.setValueAtTime(0.07, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(t);
    osc.stop(t + 0.13);
  }

  public playCompletionFanfare(): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const notes = [523.25, 659.25, 783.99, 1046.5];
    const now = ctx.currentTime;
    notes.forEach((freq, idx) => {
      const t = now + idx * 0.085;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.11, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.45);
      osc.connect(gain);
      gain.connect(this.masterGain!);
      osc.start(t);
      osc.stop(t + 0.46);
    });
  }
}

export const soundEngine = new SoundEngine();
