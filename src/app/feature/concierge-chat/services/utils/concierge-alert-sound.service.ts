import { inject, Injectable, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

/** Short UI beep for incoming concierge messages (no asset file required). */
@Injectable({
  providedIn: 'root',
})
export class ConciergeAlertSoundService {
  private readonly platformId = inject(PLATFORM_ID);
  private audioCtx: AudioContext | null = null;
  private lastPlayedAt = 0;
  private readonly minIntervalMs = 800;

  play(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    const now = Date.now();
    if (now - this.lastPlayedAt < this.minIntervalMs) {
      return;
    }
    this.lastPlayedAt = now;

    try {
      const AudioContextCtor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioContextCtor) {
        return;
      }

      this.audioCtx ??= new AudioContextCtor();
      const ctx = this.audioCtx;
      if (ctx.state === 'suspended') {
        void ctx.resume();
      }

      const oscillator = ctx.createOscillator();
      const gain = ctx.createGain();
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(880, ctx.currentTime);
      oscillator.frequency.exponentialRampToValueAtTime(660, ctx.currentTime + 0.12);
      gain.gain.setValueAtTime(0.0001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.08, ctx.currentTime + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.18);
      oscillator.connect(gain);
      gain.connect(ctx.destination);
      oscillator.start(ctx.currentTime);
      oscillator.stop(ctx.currentTime + 0.2);
    } catch {
      // Autoplay / AudioContext restrictions — fail silently.
    }
  }
}
