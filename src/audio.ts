import { Howl, Howler } from 'howler';

export type SfxName =
  | 'card_deal'
  | 'card_play'
  | 'trump_play'
  | 'trick_win'
  | 'trick_lose'
  | 'invalid'
  | 'round_win'
  | 'round_lose'
  | 'ui_click';

const SFX_VOLUMES: Record<SfxName, number> = {
  card_deal: 0.36,
  card_play: 0.65,
  trump_play: 0.72,
  trick_win: 0.65,
  trick_lose: 0.55,
  invalid: 0.55,
  round_win: 0.75,
  round_lose: 0.65,
  ui_click: 0.45,
};

export class AudioManager {
  private bgm: Howl | null = null;
  private sfx = new Map<SfxName, Howl>();
  private unlocked = false;
  private muted = false;
  private bgmStarted = false;

  constructor(initialMuted = false) {
    this.muted = initialMuted;
    Howler.mute(initialMuted);
  }

  public init(): void {
    this.bgm = new Howl({
      src: ['assets/audio/bgm_parlor.mp3'],
      loop: true,
      volume: 0.24,
      preload: true,
    });

    (Object.keys(SFX_VOLUMES) as SfxName[]).forEach((name) => {
      this.sfx.set(
        name,
        new Howl({
          src: [`assets/audio/${name}.wav`],
          volume: SFX_VOLUMES[name],
          preload: true,
        })
      );
    });
  }

  public unlock(): void {
    if (this.unlocked) return;
    this.unlocked = true;
    try {
      const ctx = Howler.ctx;
      if (ctx && ctx.state === 'suspended') {
        void ctx.resume();
      }
    } catch {
      // ignore
    }
    this.startBgm();
  }

  public startBgm(): void {
    if (!this.bgm || this.bgmStarted) return;
    this.bgmStarted = true;
    if (!this.muted) {
      try {
        this.bgm.play();
      } catch {
        // ignore autoplay errors before gesture
      }
    }
  }

  public playSfx(name: SfxName, rateJitter = 0): void {
    if (this.muted || !this.unlocked) return;
    const howl = this.sfx.get(name);
    if (!howl) return;
    try {
      const id = howl.play();
      if (rateJitter > 0) {
        const rate = 1 + (Math.random() * 2 - 1) * rateJitter;
        howl.rate(rate, id);
      }
    } catch {
      // ignore
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    Howler.mute(muted);
    if (!muted && this.unlocked && this.bgm && !this.bgm.playing()) {
      try {
        this.bgm.play();
      } catch {
        // ignore
      }
    }
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }
}
