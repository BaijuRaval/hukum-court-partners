import { AudioManager } from './audio';
import { clearCardSpriteCache, drawCard, drawSuitIcon, roundRectPath } from './cardRenderer';
import { DEFAULT_SAVE, loadSaveData, persistSaveData, registerAutoSave } from './platform';
import {
  chooseAiCard,
  createDeck,
  evaluateTrickWinner,
  getLegalCards,
  isLegalPlay,
  shuffleDeck,
  sortHand,
} from './rules';
import {
  Card,
  GameHandleState,
  RoundPhase,
  SUIT_LABEL,
  SUIT_SYMBOL,
  SaveData,
  ScreenState,
  SeatIndex,
  Suit,
  Team,
  TrickPlay,
  nextSeat,
  seatToTeam,
} from './types';

interface FlyingCard {
  card: Card;
  faceUp: boolean;
  flipToBack?: boolean;
  baseW: number;
  baseH: number;
  startX: number;
  startY: number;
  startRot: number;
  startScale: number;
  endX: number;
  endY: number;
  endRot: number;
  endScale: number;
  arcHeight: number;
  easing: 'outQuart' | 'inOutCubic';
  elapsed: number;
  duration: number;
  delay: number;
  onArrive?: () => void;
  arrived: boolean;
}

interface CardHitRect {
  card: Card;
  index: number;
  cx: number;
  cy: number;
  w: number;
  h: number;
  rot: number;
  legal: boolean;
}

interface HandCardVisual {
  x: number;
  y: number;
  rot: number;
  scale: number;
}

interface TableLayout {
  w: number;
  h: number;
  topSafe: number;
  playerCardW: number;
  playerCardH: number;
  trickCardW: number;
  trickCardH: number;
  smallCardW: number;
  smallCardH: number;
  pileCardW: number;
  pileCardH: number;
  centerX: number;
  centerY: number;
  seatAnchor: Record<SeatIndex, { x: number; y: number }>;
  hukumPos: { x: number; y: number; w: number; h: number };
  trickSlot: Record<SeatIndex, { x: number; y: number; rot: number }>;
  wonPilePos: Record<SeatIndex, { x: number; y: number; rot: number }>;
  compact: boolean;
  isPortrait: boolean;
}

function easeOutCubic(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - c, 3);
}

function easeOutQuart(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - c, 4);
}

function easeInOutCubic(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

function easeInOutQuad(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c < 0.5 ? 2 * c * c : 1 - Math.pow(-2 * c + 2, 2) / 2;
}

export class HukumGame {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private audio: AudioManager;

  private feltImg: HTMLImageElement;
  private cardBackImg: HTMLImageElement;
  private feltCacheCanvas: HTMLCanvasElement | null = null;

  private layout: TableLayout;
  private dpr = 1;
  private rafId = 0;
  private lastTimestamp = 0;
  private paused = false;
  private animTime = 0;

  // Game State (hands won only — no points)
  private screen: ScreenState = 'title';
  private phase: RoundPhase = 'idle';
  private roundNumber = 1;
  private handNumber = 1;
  private hands: [Card[], Card[], Card[], Card[]] = [[], [], [], []];
  private dealtCounts: [number, number, number, number] = [0, 0, 0, 0];
  private hukumSuit: Suit | null = null;
  private trumpIndicatorCard: Card | null = null;
  private currentTurn: SeatIndex = 0;
  private roundStarter: SeatIndex = 0;
  private trick: TrickPlay[] = [];
  private trickWinnerSeat: SeatIndex | null = null;
  private teamAHands = 0;
  private teamBHands = 0;
  private seatWonHands: [number, number, number, number] = [0, 0, 0, 0];
  private displayedSeatWonHands: [number, number, number, number] = [0, 0, 0, 0];
  private roundWinner: Team | null = null;
  private playedCardIds = new Set<string>();

  // Timers & Smooth Animations
  private phaseTimer = 0;
  private trickResolveElapsed = 0;
  private aiThinkTimer = 0;
  private flyingCards: FlyingCard[] = [];
  private handCardVisuals = new Map<string, HandCardVisual>();
  private playerHitRects: CardHitRect[] = [];
  private hoveredCardId: string | null = null;
  private selectedCardIndex = -1;
  private shakeCardId: string | null = null;
  private shakeTimer = 0;

  // Persistence
  private saveData: SaveData = { ...DEFAULT_SAVE };
  private unsubscribeAutoSave: () => void = () => {};

  // Hardware gamepad edge detection
  private prevGamepadButtons: boolean[] = [];

  // DOM overlay elements
  private dom = {
    titleOverlay: document.getElementById('title-overlay')!,
    startBtn: document.getElementById('btn-start') as HTMLButtonElement,
    titleRecord: document.getElementById('title-record')!,
    roundOverlay: document.getElementById('round-overlay')!,
    roundTitle: document.getElementById('round-title')!,
    roundSubtitle: document.getElementById('round-subtitle')!,
    roundHandsA: document.getElementById('round-hands-a')!,
    roundHandsB: document.getElementById('round-hands-b')!,
    roundRecord: document.getElementById('round-record')!,
    nextRoundBtn: document.getElementById('btn-next-round') as HTMLButtonElement,
    leaveOverlay: document.getElementById('leave-overlay')!,
    keepBtn: document.getElementById('btn-keep-playing') as HTMLButtonElement,
    quitBtn: document.getElementById('btn-quit-title') as HTMLButtonElement,
  };

  private resizeHandler: () => void;

  constructor(
    canvas: HTMLCanvasElement,
    feltImg: HTMLImageElement,
    cardBackImg: HTMLImageElement
  ) {
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('Could not initialize 2D canvas context');
    }
    this.ctx = context;
    this.feltImg = feltImg;
    this.cardBackImg = cardBackImg;
    this.audio = new AudioManager(false);
    this.audio.init();

    this.layout = this.computeLayout(window.innerWidth, window.innerHeight);
    this.resizeHandler = () => this.handleResize();

    this.bindEvents();
    this.handleResize();

    // Hydrate saved record asynchronously without blocking startup
    void loadSaveData().then((loaded) => {
      this.saveData = loaded;
      this.audio.setMuted(loaded.muted);
      this.updateRecordDisplays();
      this.unsubscribeAutoSave = registerAutoSave(() => this.saveData);
    });
  }

  public startLoop(): void {
    this.lastTimestamp = performance.now();
    const step = (now: number) => {
      this.rafId = requestAnimationFrame(step);
      const rawDt = Math.min(0.05, Math.max(0, (now - this.lastTimestamp) / 1000));
      this.lastTimestamp = now;
      if (!this.paused) {
        this.pollGamepad();
        this.update(rawDt);
      }
      this.render();
    };
    this.rafId = requestAnimationFrame(step);
  }

  public destroy(): void {
    cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this.resizeHandler);
    this.unsubscribeAutoSave();
  }

  private showTitle(): void {
    this.screen = 'title';
    this.phase = 'idle';
    this.paused = false;
    this.lastTimestamp = performance.now();
    this.dom.leaveOverlay.classList.add('hidden');
    this.dom.roundOverlay.classList.add('hidden');
    this.dom.titleOverlay.classList.remove('hidden');
    this.updateRecordDisplays();
  }

  public pause(): void {
    this.paused = true;
  }

  public resume(): void {
    this.paused = false;
    this.lastTimestamp = performance.now();
  }

  public sim(seconds: number): void {
    const dt = 1 / 60;
    const steps = Math.max(1, Math.round(seconds / dt));
    for (let i = 0; i < steps; i++) {
      this.update(dt);
    }
    this.render();
  }

  public getState(): GameHandleState {
    const leadSuit = this.trick.length > 0 ? this.trick[0].card.suit : null;
    return {
      screen: this.screen,
      score: this.teamAHands,
      lives: Math.max(0, 13 - this.teamBHands),
      player: {
        seat: 0,
        cardsRemaining: this.hands[0].length,
        isTurn: this.phase === 'awaiting_play' && this.currentTurn === 0,
        selectedCardId:
          this.selectedCardIndex >= 0
            ? (this.hands[0][this.selectedCardIndex]?.id ?? null)
            : null,
      },
      round: this.roundNumber,
      handNumber: this.handNumber,
      phase: this.phase,
      hukumSuit: this.hukumSuit,
      leadSuit,
      currentTurn: this.currentTurn,
      teamAHands: this.teamAHands,
      teamBHands: this.teamBHands,
      seatWonHands: [
        this.seatWonHands[0],
        this.seatWonHands[1],
        this.seatWonHands[2],
        this.seatWonHands[3],
      ],
      remainingCards: [
        this.hands[0].length,
        this.hands[1].length,
        this.hands[2].length,
        this.hands[3].length,
      ],
      trickCardsPlayed: this.trick.length,
      roundWinner: this.roundWinner,
    };
  }

  public playFirstLegalCard(): boolean {
    if (this.screen !== 'playing' || this.phase !== 'awaiting_play' || this.currentTurn !== 0) {
      return false;
    }
    const leadSuit = this.trick.length > 0 ? this.trick[0].card.suit : null;
    const legal = getLegalCards(this.hands[0], leadSuit);
    if (legal.length === 0) return false;
    this.playCard(0, legal[0]);
    return true;
  }

  private bindEvents(): void {
    window.addEventListener('resize', this.resizeHandler);

    const unlockOnce = () => {
      this.audio.unlock();
    };
    window.addEventListener('pointerdown', unlockOnce, { once: true });
    window.addEventListener('keydown', unlockOnce, { once: true });

    // Android/browser Back button: never exit straight from a match
    history.replaceState({ root: true }, '');
    window.addEventListener('popstate', () => {
      if (this.screen === 'title') return;
      if (this.screen === 'playing') {
        if (this.dom.leaveOverlay.classList.contains('hidden')) {
          this.dom.leaveOverlay.classList.remove('hidden');
          this.pause();
        } else {
          this.dom.leaveOverlay.classList.add('hidden');
          this.resume();
        }
        history.pushState({ app: true }, '');
        return;
      }
      this.showTitle();
    });
    this.dom.keepBtn.addEventListener('click', () => {
      this.audio.unlock();
      this.audio.playSfx('ui_click');
      this.dom.leaveOverlay.classList.add('hidden');
      this.resume();
    });
    this.dom.quitBtn.addEventListener('click', () => {
      this.audio.unlock();
      this.audio.playSfx('ui_click');
      this.showTitle();
    });

    this.dom.startBtn.addEventListener('click', () => {
      this.audio.unlock();
      this.audio.playSfx('ui_click');
      this.startNewRound(true);
    });

    this.dom.nextRoundBtn.addEventListener('click', () => {
      this.audio.unlock();
      this.audio.playSfx('ui_click');
      this.roundNumber += 1;
      this.roundStarter = nextSeat(this.roundStarter);
      this.startNewRound(false);
    });

    this.canvas.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') return;
      const pt = this.getCanvasPoint(e);
      const hit = this.hitTestPlayerCard(pt.x, pt.y);
      this.hoveredCardId = hit ? hit.card.id : null;
      this.canvas.style.cursor =
        hit && this.phase === 'awaiting_play' && this.currentTurn === 0
          ? hit.legal
            ? 'pointer'
            : 'not-allowed'
          : 'default';
    });

    this.canvas.addEventListener('pointerleave', () => {
      this.hoveredCardId = null;
      this.canvas.style.cursor = 'default';
    });

    this.canvas.addEventListener('pointerdown', (e) => {
      this.audio.unlock();
      if (this.screen !== 'playing' || this.phase !== 'awaiting_play' || this.currentTurn !== 0) {
        return;
      }
      const pt = this.getCanvasPoint(e);
      const hit = this.hitTestPlayerCard(pt.x, pt.y);
      if (!hit) {
        return;
      }

      this.handleHumanCardClick(hit.card);
    });

    window.addEventListener('keydown', (e) => {
      if (e.key === 'm' || e.key === 'M') {
        const muted = this.audio.toggleMute();
        this.saveData.muted = muted;
        void persistSaveData(this.saveData);
        return;
      }

      if (this.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.audio.unlock();
        this.audio.playSfx('ui_click');
        this.startNewRound(true);
        return;
      }

      if (this.screen === 'gameover' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.audio.playSfx('ui_click');
        this.roundNumber += 1;
        this.roundStarter = nextSeat(this.roundStarter);
        this.startNewRound(false);
        return;
      }

      if (this.screen === 'playing' && this.phase === 'awaiting_play' && this.currentTurn === 0) {
        const hand = this.hands[0];
        if (hand.length === 0) return;

        if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
          e.preventDefault();
          this.selectedCardIndex =
            this.selectedCardIndex < 0 ? 0 : (this.selectedCardIndex + 1) % hand.length;
          this.hoveredCardId = hand[this.selectedCardIndex].id;
        } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
          e.preventDefault();
          this.selectedCardIndex =
            this.selectedCardIndex <= 0 ? hand.length - 1 : this.selectedCardIndex - 1;
          this.hoveredCardId = hand[this.selectedCardIndex].id;
        } else if (e.key === 'Escape') {
          this.hoveredCardId = null;
          this.selectedCardIndex = -1;
        } else if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          if (this.selectedCardIndex >= 0 && this.selectedCardIndex < hand.length) {
            this.handleHumanCardClick(hand[this.selectedCardIndex]);
          } else {
            this.playFirstLegalCard();
          }
        }
      }
    });
  }

  private pollGamepad(): void {
    if (!navigator.getGamepads) return;
    const pads = navigator.getGamepads();
    const pad = pads?.[0];
    if (!pad) return;

    const pressed = (idx: number) => Boolean(pad.buttons[idx]?.pressed);
    const justPressed = (idx: number) => pressed(idx) && !this.prevGamepadButtons[idx];

    if (this.screen === 'title' && justPressed(0)) {
      this.audio.unlock();
      this.startNewRound(true);
    } else if (this.screen === 'gameover' && justPressed(0)) {
      this.roundNumber += 1;
      this.roundStarter = nextSeat(this.roundStarter);
      this.startNewRound(false);
    } else if (
      this.screen === 'playing' &&
      this.phase === 'awaiting_play' &&
      this.currentTurn === 0
    ) {
      const hand = this.hands[0];
      if (hand.length > 0) {
        if (justPressed(15)) {
          this.selectedCardIndex =
            this.selectedCardIndex < 0 ? 0 : (this.selectedCardIndex + 1) % hand.length;
          this.hoveredCardId = hand[this.selectedCardIndex].id;
        } else if (justPressed(14)) {
          this.selectedCardIndex =
            this.selectedCardIndex <= 0 ? hand.length - 1 : this.selectedCardIndex - 1;
          this.hoveredCardId = hand[this.selectedCardIndex].id;
        } else if (justPressed(0)) {
          const card =
            this.selectedCardIndex >= 0 && this.selectedCardIndex < hand.length
              ? hand[this.selectedCardIndex]
              : getLegalCards(hand, this.trick[0]?.card.suit ?? null)[0];
          if (card) this.handleHumanCardClick(card);
        }
      }
    }

    this.prevGamepadButtons = pad.buttons.map((b) => Boolean(b.pressed));
  }

  private getCanvasPoint(e: PointerEvent): { x: number; y: number } {
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  }

  private hitTestPlayerCard(x: number, y: number): CardHitRect | null {
    for (let i = this.playerHitRects.length - 1; i >= 0; i--) {
      const r = this.playerHitRects[i];
      const dx = x - r.cx;
      const dy = y - r.cy;
      const cos = Math.cos(-r.rot);
      const sin = Math.sin(-r.rot);
      const lx = dx * cos - dy * sin;
      const ly = dx * sin + dy * cos;
      if (Math.abs(lx) <= r.w * 0.52 && Math.abs(ly) <= r.h * 0.52) {
        return r;
      }
    }
    return null;
  }

  private rebuildFeltCache(w: number, h: number): void {
    const off = document.createElement('canvas');
    off.width = Math.max(1, Math.floor(w * this.dpr));
    off.height = Math.max(1, Math.floor(h * this.dpr));
    const fctx = off.getContext('2d')!;
    fctx.scale(this.dpr, this.dpr);

    if (this.feltImg.complete && this.feltImg.naturalWidth > 0) {
      const imgRatio = this.feltImg.naturalWidth / this.feltImg.naturalHeight;
      const viewRatio = w / h;
      let drawW = w;
      let drawH = h;
      let ox = 0;
      let oy = 0;
      if (viewRatio > imgRatio) {
        drawH = w / imgRatio;
        oy = (h - drawH) * 0.5;
      } else {
        drawW = h * imgRatio;
        ox = (w - drawW) * 0.5;
      }
      fctx.drawImage(this.feltImg, ox, oy, drawW, drawH);
    } else {
      const grad = fctx.createRadialGradient(
        w * 0.5,
        h * 0.48,
        40,
        w * 0.5,
        h * 0.5,
        Math.max(w, h) * 0.72
      );
      grad.addColorStop(0, '#176646');
      grad.addColorStop(0.6, '#0d432e');
      grad.addColorStop(1, '#061f16');
      fctx.fillStyle = grad;
      fctx.fillRect(0, 0, w, h);
    }

    this.feltCacheCanvas = off;
  }

  private handleResize(): void {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.max(1, Math.floor(w * this.dpr));
    this.canvas.height = Math.max(1, Math.floor(h * this.dpr));
    this.canvas.style.width = `${w}px`;
    this.canvas.style.height = `${h}px`;
    clearCardSpriteCache();
    this.layout = this.computeLayout(w, h);
    this.rebuildFeltCache(w, h);
    this.snapHandCardVisuals();
    this.render();
  }

  private computeLayout(w: number, h: number): TableLayout {
    const compact = h < 500 || w < 640;
    const isPortrait = h > w * 1.1;
    const topSafe = isPortrait ? 48 : compact ? 12 : 22;

    // Reserve clean bottom strip for the horizontal Hukum plaque below the 2-row player hand
    const hukumH = isPortrait ? 42 : compact ? 32 : 44;
    const hukumW = isPortrait ? Math.min(220, w - 32) : compact ? 190 : 228;
    const hukumBottomMargin = isPortrait ? 16 : compact ? 5 : 10;
    const hukumHandGap = isPortrait ? 14 : compact ? 7 : 12;
    const bottomHukumReserve = hukumBottomMargin + hukumH + hukumHandGap;

    const usableH = Math.max(220, h - topSafe - bottomHukumReserve);

    const playerCardW = Math.max(
      54,
      Math.min(
        100,
        Math.min(
          w * (isPortrait ? 0.195 : 0.1),
          usableH * (isPortrait ? 0.19 : compact ? 0.175 : 0.165)
        )
      )
    );
    const playerCardH = Math.round(playerCardW * 1.4);

    const trickCardW = Math.max(
      52,
      Math.min(
        98,
        Math.min(
          w * (isPortrait ? 0.165 : 0.095),
          usableH * (isPortrait ? 0.17 : 0.16)
        )
      )
    );
    const trickCardH = Math.round(trickCardW * 1.4);

    const smallCardW = Math.round(playerCardW * (isPortrait ? 0.5 : 0.54));
    const smallCardH = Math.round(playerCardH * (isPortrait ? 0.5 : 0.54));

    const pileCardW = Math.round(smallCardW * 0.86);
    const pileCardH = Math.round(smallCardH * 0.86);

    const centerX = w * 0.5;
    const centerY = topSafe + usableH * (isPortrait ? 0.39 : 0.36);

    const trickOffsetX = Math.min(w * 0.15, trickCardW * 0.9);
    const trickOffsetY = Math.min(usableH * 0.095, trickCardH * 0.38);

    const sideMargin = Math.max(smallCardH * 0.5 + 8, w * (isPortrait ? 0.08 : 0.055));

    const seatAnchor: Record<SeatIndex, { x: number; y: number }> = {
      0: { x: centerX, y: h - bottomHukumReserve - playerCardH * 0.5 },
      1: { x: sideMargin, y: centerY },
      2: { x: centerX, y: topSafe + smallCardH * 0.44 + (compact ? 4 : 8) },
      3: { x: w - sideMargin, y: centerY },
    };

    const oppStep = compact ? 9 : 13;
    const partnerHalfW = 6 * oppStep + smallCardW * 0.5;
    const sideStep = oppStep * 0.85;
    const sideFanHalfH = Math.min(6 * sideStep, usableH * 0.18) + smallCardW * 0.5;
    const playerRowStepY = Math.round(
      playerCardH * (isPortrait ? 0.58 : compact ? 0.48 : 0.52)
    );

    // Always-visible Hukum indicator plaque centered cleanly below the bottom player's 2-row hand
    const hukumPos = {
      x: centerX,
      y: h - hukumBottomMargin - hukumH * 0.5,
      w: hukumW,
      h: hukumH,
    };

    // Won-hand stacks positioned directly in front of each respective player
    const wonPilePos: Record<SeatIndex, { x: number; y: number; rot: number }> = {
      // Seat 0 (You, Bottom): cleanly clear of the 2-row hand
      0: isPortrait
        ? {
            x: w - pileCardW * 0.5 - 18,
            y: seatAnchor[0].y - playerRowStepY - playerCardH * 0.5 - pileCardH * 0.5 - 12,
            rot: 0,
          }
        : {
            x: Math.min(w - pileCardW * 0.5 - 22, centerX + Math.min(w * 0.36, playerCardW * 4.0)),
            y: seatAnchor[0].y - playerRowStepY * 0.5,
            rot: 0,
          },
      // Seat 1 (P2, Left): directly in front of P2's hand (inward in landscape, above fan in narrow portrait)
      1: isPortrait
        ? {
            x: Math.max(pileCardW * 0.5 + 16, sideMargin + 10),
            y: Math.max(
              topSafe + smallCardH + pileCardH * 0.5 + 14,
              seatAnchor[1].y - sideFanHalfH - pileCardH * 0.5 - 12
            ),
            rot: 0,
          }
        : {
            x: sideMargin + smallCardH * 0.5 + pileCardH * 0.5 + (compact ? 16 : 26),
            y: centerY,
            rot: Math.PI * 0.5,
          },
      // Seat 2 (P3, Top): directly beside P3's hand on the right (symmetric with Hukum plaque on left)
      2: {
        x: Math.min(
          w - pileCardW * 0.5 - 16,
          centerX + partnerHalfW + pileCardW * 0.5 + (isPortrait ? 14 : compact ? 18 : 24)
        ),
        y: seatAnchor[2].y + smallCardH * 0.16,
        rot: 0,
      },
      // Seat 3 (P4, Right): directly in front of P4's hand (mirror of P2)
      3: isPortrait
        ? {
            x: Math.min(w - pileCardW * 0.5 - 16, w - sideMargin - 10),
            y: Math.max(
              topSafe + smallCardH + pileCardH * 0.5 + 14,
              seatAnchor[3].y - sideFanHalfH - pileCardH * 0.5 - 12
            ),
            rot: 0,
          }
        : {
            x: w - (sideMargin + smallCardH * 0.5 + pileCardH * 0.5 + (compact ? 16 : 26)),
            y: centerY,
            rot: -Math.PI * 0.5,
          },
    };

    return {
      w,
      h,
      topSafe,
      playerCardW,
      playerCardH,
      trickCardW,
      trickCardH,
      smallCardW,
      smallCardH,
      pileCardW,
      pileCardH,
      centerX,
      centerY,
      compact,
      isPortrait,
      seatAnchor,
      hukumPos,
      trickSlot: {
        0: { x: centerX, y: centerY + trickOffsetY, rot: -0.02 },
        1: { x: centerX - trickOffsetX, y: centerY, rot: 0.05 },
        2: { x: centerX, y: centerY - trickOffsetY, rot: 0.02 },
        3: { x: centerX + trickOffsetX, y: centerY, rot: -0.05 },
      },
      wonPilePos,
    };
  }

  private getPlayerRowStepY(): number {
    const { playerCardH, isPortrait, compact } = this.layout;
    return Math.round(playerCardH * (isPortrait ? 0.58 : compact ? 0.48 : 0.52));
  }

  private getPlayerCardTarget(
    index: number,
    total: number,
    card: Card,
    isMyTurn: boolean,
    legal: boolean
  ): HandCardVisual {
    const { w, playerCardW, playerCardH, seatAnchor, compact, isPortrait } = this.layout;
    const useTwoRows = total > 7;
    const topCount = useTwoRows ? Math.ceil(total / 2) : 0;
    const isTopRow = useTwoRows && index < topCount;
    const rowIndex = isTopRow ? index : index - topCount;
    const rowCount = useTwoRows ? (isTopRow ? topCount : total - topCount) : total;

    const horizontalPad = isPortrait ? 18 : compact ? 28 : 110;
    const maxFanWidth = Math.min(w - horizontalPad, playerCardW * 6.8);
    const idealStep = playerCardW * (isPortrait ? 0.72 : 0.82);
    const step =
      rowCount > 1 ? Math.min(idealStep, (maxFanWidth - playerCardW) / (rowCount - 1)) : 0;
    const totalW = step * (rowCount - 1);
    const startX = seatAnchor[0].x - totalW * 0.5;
    const rowStepY = this.getPlayerRowStepY();
    const baseY = isTopRow ? seatAnchor[0].y - rowStepY : seatAnchor[0].y;

    const norm = rowCount > 1 ? (rowIndex / (rowCount - 1)) * 2 - 1 : 0;
    const isHovered = this.hoveredCardId === card.id;

    const x = startX + rowIndex * step;
    const archY = norm * norm * (compact ? 4 : 7);
    let y = baseY + archY;
    const rot = norm * (compact ? 0.035 : 0.05);
    let scale = 1;

    if (isMyTurn && legal) {
      y -= isHovered ? 14 : 6;
      if (isHovered) scale = 1.03;
    } else if (isHovered && !isMyTurn) {
      y -= 6;
    }

    return { x, y, rot, scale };
  }

  private snapHandCardVisuals(): void {
    const hand =
      this.phase === 'dealing'
        ? this.hands[0].slice(0, this.dealtCounts[0])
        : this.hands[0];
    const isMyTurn = this.phase === 'awaiting_play' && this.currentTurn === 0;
    const leadSuit = this.trick.length > 0 ? this.trick[0].card.suit : null;

    this.handCardVisuals.clear();
    for (let i = 0; i < hand.length; i++) {
      const card = hand[i];
      const legal = isMyTurn ? isLegalPlay(card, hand, leadSuit) : true;
      this.handCardVisuals.set(
        card.id,
        this.getPlayerCardTarget(i, hand.length, card, isMyTurn, legal)
      );
    }
  }

  private updatePlayerHandVisuals(dt: number): void {
    const hand =
      this.phase === 'dealing'
        ? this.hands[0].slice(0, this.dealtCounts[0])
        : this.hands[0];
    const isMyTurn = this.phase === 'awaiting_play' && this.currentTurn === 0;
    const leadSuit = this.trick.length > 0 ? this.trick[0].card.suit : null;

    const smooth = 1 - Math.exp(-16 * dt);
    const activeIds = new Set<string>();

    for (let i = 0; i < hand.length; i++) {
      const card = hand[i];
      activeIds.add(card.id);

      const legal = isMyTurn ? isLegalPlay(card, hand, leadSuit) : true;
      const target = this.getPlayerCardTarget(i, hand.length, card, isMyTurn, legal);
      const cur = this.handCardVisuals.get(card.id);
      if (!cur) {
        this.handCardVisuals.set(card.id, { ...target });
      } else {
        cur.x += (target.x - cur.x) * smooth;
        cur.y += (target.y - cur.y) * smooth;
        cur.rot += (target.rot - cur.rot) * smooth;
        cur.scale += (target.scale - cur.scale) * smooth;
      }
    }

    for (const id of this.handCardVisuals.keys()) {
      if (!activeIds.has(id)) {
        this.handCardVisuals.delete(id);
      }
    }
  }

  public startNewRound(resetRoundCounter = false): void {
    if (resetRoundCounter) {
      this.roundNumber = 1;
      this.roundStarter = 0;
    }

    this.screen = 'playing';
    if ((history.state as { root?: boolean } | null)?.root) history.pushState({ app: true }, '');
    this.dom.titleOverlay.classList.add('hidden');
    this.dom.roundOverlay.classList.add('hidden');
    this.layout = this.computeLayout(window.innerWidth, window.innerHeight);

    this.teamAHands = 0;
    this.teamBHands = 0;
    this.seatWonHands = [0, 0, 0, 0];
    this.displayedSeatWonHands = [0, 0, 0, 0];
    this.handNumber = 1;
    this.trick = [];
    this.trickWinnerSeat = null;
    this.roundWinner = null;
    this.playedCardIds.clear();
    this.flyingCards = [];
    this.handCardVisuals.clear();
    this.hoveredCardId = null;
    this.selectedCardIndex = -1;
    this.trickResolveElapsed = 0;

    const deck = shuffleDeck(createDeck());
    this.trumpIndicatorCard = deck[51];
    this.hukumSuit = this.trumpIndicatorCard.suit;

    const rawHands: [Card[], Card[], Card[], Card[]] = [[], [], [], []];
    for (let i = 0; i < 52; i++) {
      rawHands[i % 4].push(deck[i]);
    }

    this.hands = [
      sortHand(rawHands[0], this.hukumSuit),
      sortHand(rawHands[1], this.hukumSuit),
      sortHand(rawHands[2], this.hukumSuit),
      sortHand(rawHands[3], this.hukumSuit),
    ];
    this.dealtCounts = [0, 0, 0, 0];

    const { centerX, centerY, seatAnchor, smallCardW, smallCardH, playerCardW, compact } =
      this.layout;
    const oppStep = compact ? 9 : 13;

    for (let i = 0; i < 52; i++) {
      const seat = (i % 4) as SeatIndex;
      const cardOrderInSeat = Math.floor(i / 4);
      const anchor = seatAnchor[seat];
      let endX = anchor.x;
      let endY = anchor.y;
      let endRot = 0;
      let endScale = 1;

      if (seat === 0) {
        const target = this.getPlayerCardTarget(
          cardOrderInSeat,
          13,
          this.hands[0][cardOrderInSeat],
          false,
          true
        );
        endX = target.x;
        endY = target.y;
        endRot = target.rot;
        endScale = playerCardW / smallCardW;
      } else if (seat === 2) {
        const offset = cardOrderInSeat - 6;
        endX = anchor.x + offset * oppStep;
        endY = anchor.y;
        endRot = offset * 0.025;
      } else if (seat === 1) {
        const offset = cardOrderInSeat - 6;
        endX = anchor.x;
        endY = anchor.y + offset * (oppStep * 0.85);
        endRot = Math.PI * 0.5 + offset * 0.02;
      } else {
        const offset = cardOrderInSeat - 6;
        endX = anchor.x;
        endY = anchor.y + offset * (oppStep * 0.85);
        endRot = -Math.PI * 0.5 - offset * 0.02;
      }

      const dealtCardForSeat0 = seat === 0 ? this.hands[0][cardOrderInSeat] : deck[i];

      this.flyingCards.push({
        card: dealtCardForSeat0,
        faceUp: false,
        baseW: smallCardW,
        baseH: smallCardH,
        startX: centerX,
        startY: centerY,
        startRot: 0,
        startScale: 1,
        endX,
        endY,
        endRot,
        endScale,
        arcHeight: compact ? 14 : 22,
        easing: 'outQuart',
        elapsed: 0,
        duration: 0.24,
        delay: i * 0.017,
        arrived: false,
        onArrive: () => {
          this.dealtCounts[seat] = Math.min(13, this.dealtCounts[seat] + 1);
          if (seat === 0) {
            this.handCardVisuals.set(dealtCardForSeat0.id, {
              x: endX,
              y: endY,
              rot: endRot,
              scale: 1,
            });
          }
          if (i % 4 === 0) {
            this.audio.playSfx('card_deal', 0.08);
          }
        },
      });
    }

    this.phase = 'dealing';
    this.phaseTimer = 1.2;
    this.currentTurn = this.roundStarter;
  }

  private handleHumanCardClick(card: Card): void {
    const leadSuit = this.trick.length > 0 ? this.trick[0].card.suit : null;
    if (!isLegalPlay(card, this.hands[0], leadSuit)) {
      this.shakeCardId = card.id;
      this.shakeTimer = 0.32;
      this.audio.playSfx('invalid');
      if (navigator.vibrate) {
        try {
          navigator.vibrate(18);
        } catch {
          // ignore
        }
      }
      return;
    }

    this.playCard(0, card);
  }

  private playCard(seat: SeatIndex, card: Card): void {
    const hand = this.hands[seat];
    const idx = hand.findIndex((c) => c.id === card.id);
    if (idx === -1) return;

    const { trickCardW, trickCardH, playerCardW, smallCardW, compact } = this.layout;
    let startX = this.layout.seatAnchor[seat].x;
    let startY = this.layout.seatAnchor[seat].y;
    let startRot = seat === 1 ? Math.PI * 0.5 : seat === 3 ? -Math.PI * 0.5 : 0;
    let startScale = smallCardW / trickCardW;

    if (seat === 0) {
      const vis = this.handCardVisuals.get(card.id);
      if (vis) {
        startX = vis.x;
        startY = vis.y;
        startRot = vis.rot;
        startScale = (playerCardW / trickCardW) * vis.scale;
      } else {
        const hit = this.playerHitRects.find((r) => r.card.id === card.id);
        if (hit) {
          startX = hit.cx;
          startY = hit.cy;
          startRot = hit.rot;
          startScale = playerCardW / trickCardW;
        }
      }
    }

    hand.splice(idx, 1);
    this.playedCardIds.add(card.id);
    this.hoveredCardId = null;
    this.selectedCardIndex = -1;

    const slot = this.layout.trickSlot[seat];
    const isTrumpPlay =
      this.hukumSuit !== null &&
      card.suit === this.hukumSuit &&
      this.trick.length > 0 &&
      this.trick[0].card.suit !== this.hukumSuit;

    this.audio.playSfx(isTrumpPlay ? 'trump_play' : 'card_play', 0.05);
    if (seat === 0 && navigator.vibrate) {
      try {
        navigator.vibrate(10);
      } catch {
        // ignore
      }
    }

    const playEntry: TrickPlay = { seat, card };

    this.flyingCards.push({
      card,
      faceUp: true,
      baseW: trickCardW,
      baseH: trickCardH,
      startX,
      startY,
      startRot,
      startScale,
      endX: slot.x,
      endY: slot.y,
      endRot: slot.rot,
      endScale: 1,
      arcHeight: compact ? 18 : 28,
      easing: 'outQuart',
      elapsed: 0,
      duration: 0.28,
      delay: 0,
      arrived: false,
      onArrive: () => {
        this.trick.push(playEntry);
        this.onCardArrivedInTrick();
      },
    });

    if (this.trick.length + 1 < 4) {
      this.currentTurn = nextSeat(seat);
      if (this.currentTurn !== 0) {
        this.aiThinkTimer = 0.44;
      }
    } else {
      this.phase = 'trick_resolve';
      this.phaseTimer = 99;
      this.trickResolveElapsed = 0;
    }
  }

  private onCardArrivedInTrick(): void {
    if (this.trick.length < 4) {
      return;
    }

    const winner = evaluateTrickWinner(this.trick, this.hukumSuit!);
    if (!winner) return;

    this.trickWinnerSeat = winner.seat;
    this.seatWonHands[winner.seat] += 1;
    const winningTeam = seatToTeam(winner.seat);

    if (winningTeam === 'A') {
      this.teamAHands += 1;
      this.audio.playSfx('trick_win');
    } else {
      this.teamBHands += 1;
      this.audio.playSfx('trick_lose');
    }

    this.phase = 'trick_resolve';
    this.phaseTimer = 0.78;
    this.trickResolveElapsed = 0;
  }

  private startTrickCollection(): void {
    const winnerSeat = this.trickWinnerSeat ?? 0;
    const target = this.layout.wonPilePos[winnerSeat];
    const { trickCardW, trickCardH, pileCardW, compact } = this.layout;
    const endScale = pileCardW / trickCardW;

    const collected = [...this.trick];
    this.trick = [];

    const lastIdx = collected.length - 1;
    collected.forEach((play, i) => {
      const slot = this.layout.trickSlot[play.seat];
      this.flyingCards.push({
        card: play.card,
        faceUp: true,
        flipToBack: true,
        baseW: trickCardW,
        baseH: trickCardH,
        startX: slot.x,
        startY: slot.y,
        startRot: slot.rot,
        startScale: 1,
        endX: target.x,
        endY: target.y,
        endRot: target.rot + (i - 1.5) * 0.05,
        endScale,
        arcHeight: compact ? 16 : 24,
        easing: 'inOutCubic',
        elapsed: 0,
        duration: 0.42,
        delay: i * 0.032,
        arrived: false,
        onArrive:
          i === lastIdx
            ? () => {
                this.displayedSeatWonHands[winnerSeat] = this.seatWonHands[winnerSeat];
              }
            : undefined,
      });
    });

    this.phase = 'trick_collect';
    this.phaseTimer = 0.56;
  }

  private finishHandAndContinue(): void {
    if (this.handNumber >= 13) {
      this.completeRound();
      return;
    }

    this.handNumber += 1;
    this.currentTurn = this.trickWinnerSeat ?? 0;
    this.trickWinnerSeat = null;
    this.phase = 'awaiting_play';
    if (this.currentTurn !== 0) {
      this.aiThinkTimer = 0.48;
    }
  }

  private completeRound(): void {
    this.phase = 'round_over';
    this.screen = 'gameover';
    this.roundWinner = this.teamAHands >= 7 ? 'A' : 'B';

    this.saveData.roundsPlayed += 1;
    if (this.roundWinner === 'A') {
      this.saveData.teamAWins += 1;
      this.audio.playSfx('round_win');
    } else {
      this.saveData.teamBWins += 1;
      this.audio.playSfx('round_lose');
    }
    void persistSaveData(this.saveData);

    const isTeamAWin = this.roundWinner === 'A';
    this.dom.roundTitle.textContent = isTeamAWin ? 'You won' : 'Opponent won';
    this.dom.roundTitle.className = isTeamAWin ? 'modal-title win' : 'modal-title lose';
    this.dom.roundSubtitle.textContent = isTeamAWin
      ? `You & Player 3 won ${this.teamAHands} of 13 hands.`
      : `Opponents won ${this.teamBHands} of 13 hands.`;
    this.dom.roundHandsA.textContent = `${this.teamAHands} Hands`;
    this.dom.roundHandsB.textContent = `${this.teamBHands} Hands`;
    this.updateRecordDisplays();
    this.dom.roundOverlay.classList.remove('hidden');
  }

  private update(dt: number): void {
    this.animTime += dt;

    if (this.shakeTimer > 0) {
      this.shakeTimer = Math.max(0, this.shakeTimer - dt);
      if (this.shakeTimer === 0) this.shakeCardId = null;
    }

    for (let i = this.flyingCards.length - 1; i >= 0; i--) {
      const fc = this.flyingCards[i];
      if (fc.delay > 0) {
        fc.delay -= dt;
        continue;
      }
      fc.elapsed += dt;
      if (fc.elapsed >= fc.duration) {
        if (!fc.arrived) {
          fc.arrived = true;
          fc.onArrive?.();
        }
        this.flyingCards.splice(i, 1);
      }
    }

    if (this.screen !== 'playing') return;

    this.updatePlayerHandVisuals(dt);

    if (this.phase === 'dealing') {
      this.phaseTimer -= dt;
      if (this.phaseTimer <= 0 && this.flyingCards.length === 0) {
        this.dealtCounts = [13, 13, 13, 13];
        this.phase = 'trump_reveal';
        this.phaseTimer = 1.15;
        this.audio.playSfx('trump_play');
      }
    } else if (this.phase === 'trump_reveal') {
      this.phaseTimer -= dt;
      if (this.phaseTimer <= 0) {
        this.phase = 'awaiting_play';
        if (this.currentTurn !== 0) {
          this.aiThinkTimer = 0.45;
        }
      }
    } else if (this.phase === 'awaiting_play') {
      if (this.currentTurn !== 0 && this.flyingCards.length === 0) {
        this.aiThinkTimer -= dt;
        if (this.aiThinkTimer <= 0) {
          const seat = this.currentTurn;
          const hand = this.hands[seat];
          if (hand.length > 0 && this.hukumSuit) {
            const chosen = chooseAiCard(
              seat,
              hand,
              this.trick,
              this.hukumSuit,
              this.playedCardIds
            );
            this.playCard(seat, chosen);
          }
        }
      }
    } else if (this.phase === 'trick_resolve') {
      if (this.flyingCards.length === 0 && this.trick.length === 4) {
        this.trickResolveElapsed += dt;
        this.phaseTimer -= dt;
        if (this.phaseTimer <= 0) {
          this.startTrickCollection();
        }
      }
    } else if (this.phase === 'trick_collect') {
      this.phaseTimer -= dt;
      if (this.phaseTimer <= 0 && this.flyingCards.length === 0) {
        this.finishHandAndContinue();
      }
    }
  }

  private updateRecordDisplays(): void {
    const rec =
      this.saveData.roundsPlayed > 0
        ? `Rounds Won · You ${this.saveData.teamAWins} – ${this.saveData.teamBWins} Opponents`
        : 'You & Partner vs Opponents · Win 7+ Hands';
    this.dom.titleRecord.textContent = rec;
    this.dom.roundRecord.textContent = `Rounds Won: You ${this.saveData.teamAWins} – ${this.saveData.teamBWins} Opponents`;
  }

  // ==================== RENDERING ====================

  private render(): void {
    const ctx = this.ctx;
    const { w, h } = this.layout;

    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    this.drawTableBackground(ctx, w, h);

    if (this.screen === 'title') {
      this.drawTitleShowcase(ctx);
      ctx.restore();
      return;
    }

    this.drawTableHukumIndicator(ctx);
    this.drawDealingDeck(ctx);
    this.drawWonHandPiles(ctx);
    this.drawTurnGlow(ctx);
    this.drawOpponentHands(ctx);
    this.drawCenterTrick(ctx);
    this.drawPlayerHand(ctx);
    this.drawFlyingCards(ctx);

    if (this.phase === 'trump_reveal' && this.trumpIndicatorCard && this.hukumSuit) {
      this.drawTrumpRevealOverlay(ctx);
    }

    ctx.restore();
  }

  private drawTableBackground(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number
  ): void {
    if (this.feltCacheCanvas) {
      ctx.drawImage(this.feltCacheCanvas, 0, 0, w, h);
    } else {
      ctx.fillStyle = '#0d432e';
      ctx.fillRect(0, 0, w, h);
    }
  }

  private drawTitleShowcase(ctx: CanvasRenderingContext2D): void {
    const { centerX, centerY, playerCardW, playerCardH } = this.layout;
    const showcaseCards: Card[] = [
      { id: 's_a', suit: 'spades', rank: 14 },
      { id: 'h_k', suit: 'hearts', rank: 13 },
      { id: 'd_q', suit: 'diamonds', rank: 12 },
      { id: 'c_j', suit: 'clubs', rank: 11 },
      { id: 's_10', suit: 'spades', rank: 10 },
    ];

    const fanY = centerY + Math.min(165, this.layout.h * 0.28);
    showcaseCards.forEach((c, idx) => {
      const offset = idx - 2;
      const sway = Math.sin(this.animTime * 1.4 + idx * 0.6) * 4;
      drawCard(ctx, c, {
        x: centerX + offset * (playerCardW * 0.58),
        y: fanY + Math.abs(offset) * 10 + sway,
        w: playerCardW,
        h: playerCardH,
        rotation: offset * 0.12,
        scale: 0.98,
        faceUp: true,
        isHukum: idx === 0,
        alpha: 0.92,
        cardBackImg: this.cardBackImg,
        dpr: this.dpr,
      });
    });
  }

  /**
   * Draws a crisp, always-visible horizontal Hukum (trump suit) plaque
   * centered cleanly below the bottom player's hand.
   */
  private drawTableHukumIndicator(ctx: CanvasRenderingContext2D): void {
    if (!this.hukumSuit || this.phase === 'dealing') return;
    const { x, y, w, h } = this.layout.hukumPos;
    const suit = this.hukumSuit;
    const isRed = suit === 'hearts' || suit === 'diamonds';
    const isCompactLandscape = this.layout.compact && !this.layout.isPortrait;

    ctx.save();
    ctx.translate(x, y);

    const halfW = w * 0.5;
    const halfH = h * 0.5;
    const radius = Math.min(14, h * 0.44);

    // Soft grounding shadow on the felt
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.48)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 3;
    roundRectPath(ctx, -halfW, -halfH, w, h, radius);
    const bgGrad = ctx.createLinearGradient(-halfW, -halfH, halfW, halfH);
    bgGrad.addColorStop(0, 'rgba(18, 48, 35, 0.96)');
    bgGrad.addColorStop(1, 'rgba(9, 24, 18, 0.98)');
    ctx.fillStyle = bgGrad;
    ctx.fill();
    ctx.restore();

    // Crisp gold outer and subtle inner trim
    roundRectPath(ctx, -halfW, -halfH, w, h, radius);
    ctx.strokeStyle = '#e8bf5a';
    ctx.lineWidth = 1.8;
    ctx.stroke();

    roundRectPath(ctx, -halfW + 3, -halfH + 3, w - 6, h - 6, Math.max(4, radius - 2.5));
    ctx.strokeStyle = 'rgba(232, 191, 90, 0.28)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Measure horizontal elements to center them cleanly inside the plaque
    const labelFont = `700 ${isCompactLandscape ? 10 : 12}px "Poppins", sans-serif`;
    const suitFont = `700 ${isCompactLandscape ? 12 : 14}px "Poppins", sans-serif`;
    const tileSize = Math.round(h - (isCompactLandscape ? 10 : 12));
    const gap = isCompactLandscape ? 8 : 10;

    ctx.font = labelFont;
    const labelW = ctx.measureText('HUKUM').width;
    ctx.font = suitFont;
    const suitName = SUIT_LABEL[suit];
    const suitW = ctx.measureText(suitName).width;

    const totalContentW = labelW + gap + tileSize + gap + suitW;
    let cursorX = -totalContentW * 0.5;

    // Left: "HUKUM" label
    ctx.fillStyle = '#f5d680';
    ctx.font = labelFont;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('HUKUM', cursorX, 0.5);
    cursorX += labelW + gap;

    // Center: Ivory mini-card medallion for maximum suit contrast
    const tileCenterX = cursorX + tileSize * 0.5;
    roundRectPath(
      ctx,
      cursorX,
      -tileSize * 0.5,
      tileSize,
      tileSize,
      isCompactLandscape ? 5 : 7
    );
    const tileGrad = ctx.createLinearGradient(0, -tileSize * 0.5, 0, tileSize * 0.5);
    tileGrad.addColorStop(0, '#fffdf7');
    tileGrad.addColorStop(1, '#efe4cc');
    ctx.fillStyle = tileGrad;
    ctx.fill();
    ctx.strokeStyle = '#d6a53a';
    ctx.lineWidth = 1.3;
    ctx.stroke();

    drawSuitIcon(
      ctx,
      suit,
      tileCenterX,
      0,
      tileSize * 0.68,
      isRed ? '#c42432' : '#18212b'
    );
    cursorX += tileSize + gap;

    // Right: Suit name
    ctx.fillStyle = '#fff5dc';
    ctx.font = suitFont;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(suitName, cursorX, 0.5);

    ctx.restore();
  }

  /**
   * Subtle diegetic felt glow behind the active player's hand (or trick winner's seat)
   * so turn order is clear without any text stat pills.
   */
  private drawTurnGlow(ctx: CanvasRenderingContext2D): void {
    let highlightSeat: SeatIndex | null = null;
    let isWinnerGlow = false;

    if (this.phase === 'awaiting_play') {
      highlightSeat = this.currentTurn;
    } else if (
      (this.phase === 'trick_resolve' || this.phase === 'trick_collect') &&
      this.trickWinnerSeat !== null
    ) {
      highlightSeat = this.trickWinnerSeat;
      isWinnerGlow = true;
    }

    if (highlightSeat === null) return;

    const { w, seatAnchor, playerCardW, playerCardH, smallCardW, smallCardH, compact } =
      this.layout;
    const anchor = seatAnchor[highlightSeat];
    const oppStep = compact ? 9 : 13;
    const pulse = 0.78 + 0.22 * Math.sin(this.animTime * 4.4);

    let gx = anchor.x;
    let gy = anchor.y;
    let rx = 100;
    let ry = 60;

    if (highlightSeat === 0) {
      gx = anchor.x;
      gy = anchor.y - playerCardH * 0.08;
      rx = Math.min(w * 0.42, playerCardW * 4.2);
      ry = playerCardH * 0.85;
    } else if (highlightSeat === 2) {
      rx = 6 * oppStep + smallCardW * 1.15;
      ry = smallCardH * 0.9;
    } else {
      rx = smallCardH * 0.9;
      ry = 6 * (oppStep * 0.85) + smallCardW * 1.15;
    }

    const r = Math.max(rx, ry);
    ctx.save();
    ctx.translate(gx, gy);
    ctx.scale(rx / r, ry / r);
    const grad = ctx.createRadialGradient(0, 0, r * 0.08, 0, 0, r);
    if (isWinnerGlow) {
      grad.addColorStop(0, `rgba(104, 232, 160, ${0.34 * pulse})`);
      grad.addColorStop(0.55, `rgba(104, 232, 160, ${0.14 * pulse})`);
      grad.addColorStop(1, 'rgba(104, 232, 160, 0)');
    } else {
      grad.addColorStop(0, `rgba(246, 206, 92, ${0.36 * pulse})`);
      grad.addColorStop(0.55, `rgba(246, 206, 92, ${0.14 * pulse})`);
      grad.addColorStop(1, 'rgba(246, 206, 92, 0)');
    }
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  private drawDealingDeck(ctx: CanvasRenderingContext2D): void {
    if (this.phase !== 'dealing') return;
    const pendingInDeck = this.flyingCards.filter((fc) => fc.delay > 0).length;
    if (pendingInDeck <= 0) return;

    const { centerX, centerY, smallCardW, smallCardH } = this.layout;
    const layers = Math.min(5, Math.ceil(pendingInDeck / 10));
    for (let i = 0; i < layers; i++) {
      drawCard(ctx, null, {
        x: centerX - i * 0.8,
        y: centerY - i * 1.4,
        w: smallCardW,
        h: smallCardH,
        faceUp: false,
        cardBackImg: this.cardBackImg,
        dpr: this.dpr,
      });
    }
  }

  /**
   * Draws each player's won-hand stack directly in front of the player who won those hands.
   */
  private drawWonHandPiles(ctx: CanvasRenderingContext2D): void {
    const { wonPilePos, pileCardW, pileCardH, compact } = this.layout;
    const seats: SeatIndex[] = [0, 1, 2, 3];

    for (const seat of seats) {
      const count = this.displayedSeatWonHands[seat];
      if (count <= 0) continue;

      const pos = wonPilePos[seat];
      const team = seatToTeam(seat);
      const teamColor = team === 'A' ? '#4bd48b' : '#e86a58';

      ctx.save();

      // Draw one staggered face-down card packet per won hand in front of this player
      const visibleStacks = Math.min(count, 13);
      for (let i = 0; i < visibleStacks; i++) {
        const dx = (i - (visibleStacks - 1) * 0.5) * (compact ? 2.2 : 3);
        const dy = -i * (compact ? 1.5 : 2);
        const jitterRot = (i % 2 === 0 ? 1 : -1) * 0.05 + (i - visibleStacks * 0.5) * 0.012;
        drawCard(ctx, null, {
          x: pos.x + dx,
          y: pos.y + dy,
          w: pileCardW,
          h: pileCardH,
          rotation: pos.rot + jitterRot,
          faceUp: false,
          cardBackImg: this.cardBackImg,
          dpr: this.dpr,
        });
      }

      // Crisp compact count badge anchored on the won-hand stack
      const badgeLabel = `${count}`;
      const r = compact ? 11 : 13;
      const bx = pos.x;
      const by = pos.y - Math.min(visibleStacks, 6) * (compact ? 1.2 : 1.5);

      ctx.beginPath();
      ctx.arc(bx, by, r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(8, 24, 18, 0.92)';
      ctx.fill();
      ctx.strokeStyle = teamColor;
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = '#fff5d8';
      ctx.font = `700 ${compact ? 11 : 13}px "Poppins", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(badgeLabel, bx, by + 0.5);

      ctx.restore();
    }
  }

  private drawOpponentHands(ctx: CanvasRenderingContext2D): void {
    const { smallCardW, smallCardH, seatAnchor, compact } = this.layout;
    const step = compact ? 9 : 13;

    // Seat 2 (Top - Partner)
    const count2 = this.phase === 'dealing' ? this.dealtCounts[2] : this.hands[2].length;
    for (let i = 0; i < count2; i++) {
      const offset = i - (count2 - 1) * 0.5;
      drawCard(ctx, null, {
        x: seatAnchor[2].x + offset * step,
        y: seatAnchor[2].y,
        w: smallCardW,
        h: smallCardH,
        rotation: offset * 0.025,
        faceUp: false,
        cardBackImg: this.cardBackImg,
        dpr: this.dpr,
      });
    }

    // Seat 1 (Left - West)
    const count1 = this.phase === 'dealing' ? this.dealtCounts[1] : this.hands[1].length;
    for (let i = 0; i < count1; i++) {
      const offset = i - (count1 - 1) * 0.5;
      drawCard(ctx, null, {
        x: seatAnchor[1].x,
        y: seatAnchor[1].y + offset * (step * 0.85),
        w: smallCardW,
        h: smallCardH,
        rotation: Math.PI * 0.5 + offset * 0.02,
        faceUp: false,
        cardBackImg: this.cardBackImg,
        dpr: this.dpr,
      });
    }

    // Seat 3 (Right - East)
    const count3 = this.phase === 'dealing' ? this.dealtCounts[3] : this.hands[3].length;
    for (let i = 0; i < count3; i++) {
      const offset = i - (count3 - 1) * 0.5;
      drawCard(ctx, null, {
        x: seatAnchor[3].x,
        y: seatAnchor[3].y + offset * (step * 0.85),
        w: smallCardW,
        h: smallCardH,
        rotation: -Math.PI * 0.5 - offset * 0.02,
        faceUp: false,
        cardBackImg: this.cardBackImg,
        dpr: this.dpr,
      });
    }
  }

  private drawCenterTrick(ctx: CanvasRenderingContext2D): void {
    const { trickCardW, trickCardH, trickSlot } = this.layout;
    const currentWinner =
      this.trick.length > 0 && this.hukumSuit
        ? evaluateTrickWinner(this.trick, this.hukumSuit)
        : null;
    const winEase = easeOutCubic(Math.min(1, this.trickResolveElapsed / 0.24));

    for (const play of this.trick) {
      const slot = trickSlot[play.seat];
      const isWinner =
        this.phase === 'trick_resolve' &&
        currentWinner?.seat === play.seat;

      drawCard(ctx, play.card, {
        x: slot.x,
        y: slot.y - (isWinner ? 7 * winEase : 0),
        w: trickCardW,
        h: trickCardH,
        rotation: slot.rot,
        scale: isWinner ? 1 + 0.07 * winEase : 1,
        faceUp: true,
        isHukum: play.card.suit === this.hukumSuit,
        highlight: isWinner ? 'winner' : 'none',
        cardBackImg: this.cardBackImg,
        dpr: this.dpr,
      });
    }
  }

  private drawPlayerHand(ctx: CanvasRenderingContext2D): void {
    const hand =
      this.phase === 'dealing'
        ? this.hands[0].slice(0, this.dealtCounts[0])
        : this.hands[0];

    this.playerHitRects = [];
    if (hand.length === 0) return;

    const { playerCardW, playerCardH } = this.layout;
    const isMyTurn =
      this.phase === 'awaiting_play' && this.currentTurn === 0;
    const leadSuit = this.trick.length > 0 ? this.trick[0].card.suit : null;

    for (let i = 0; i < hand.length; i++) {
      const card = hand[i];
      const legal = isMyTurn ? isLegalPlay(card, hand, leadSuit) : true;
      const isHovered = this.hoveredCardId === card.id;

      let vis = this.handCardVisuals.get(card.id);
      if (!vis) {
        vis = this.getPlayerCardTarget(i, hand.length, card, isMyTurn, legal);
        this.handCardVisuals.set(card.id, { ...vis });
      }

      let cx = vis.x;
      const cy = vis.y;
      const rot = vis.rot;

      if (this.shakeCardId === card.id && this.shakeTimer > 0) {
        cx += Math.sin(this.shakeTimer * 48) * 8;
      }

      drawCard(ctx, card, {
        x: cx,
        y: cy,
        w: playerCardW,
        h: playerCardH,
        rotation: rot,
        scale: vis.scale,
        faceUp: true,
        isHukum: card.suit === this.hukumSuit,
        highlight:
          isHovered && isMyTurn && legal
            ? 'hovered'
            : isMyTurn && legal
              ? 'playable'
              : 'none',
        dimmed: isMyTurn && !legal,
        cardBackImg: this.cardBackImg,
        dpr: this.dpr,
      });

      this.playerHitRects.push({
        card,
        index: i,
        cx,
        cy,
        w: playerCardW,
        h: playerCardH,
        rot,
        legal,
      });
    }
  }

  private drawFlyingCards(ctx: CanvasRenderingContext2D): void {
    for (const fc of this.flyingCards) {
      if (fc.delay > 0) continue;
      const rawT = Math.max(0, Math.min(1, fc.elapsed / fc.duration));
      const t = fc.easing === 'inOutCubic' ? easeInOutCubic(rawT) : easeOutQuart(rawT);

      const x = fc.startX + (fc.endX - fc.startX) * t;
      const arcY = -Math.sin(t * Math.PI) * fc.arcHeight;
      const y = fc.startY + (fc.endY - fc.startY) * t + arcY;
      const rot = fc.startRot + (fc.endRot - fc.startRot) * t;
      const scale = fc.startScale + (fc.endScale - fc.startScale) * t;

      let faceUp = fc.faceUp;
      let scaleX = 1;
      if (fc.flipToBack) {
        const cosFlip = Math.cos(rawT * Math.PI);
        faceUp = cosFlip >= 0;
        scaleX = Math.max(0.06, Math.abs(cosFlip));
      }

      drawCard(ctx, fc.card, {
        x,
        y,
        w: fc.baseW,
        h: fc.baseH,
        rotation: rot,
        scale,
        scaleX,
        faceUp,
        isHukum: faceUp && fc.card.suit === this.hukumSuit,
        cardBackImg: this.cardBackImg,
        dpr: this.dpr,
      });
    }
  }

  private drawTrumpRevealOverlay(ctx: CanvasRenderingContext2D): void {
    const { centerX, centerY, trickCardW, trickCardH } = this.layout;
    const suit = this.hukumSuit!;
    const card = this.trumpIndicatorCard!;
    const progress = 1 - this.phaseTimer / 1.15;
    const scaleIn = easeOutCubic(Math.min(1, progress * 3));
    const fadeOut = progress > 0.78 ? 1 - easeInOutQuad((progress - 0.78) / 0.22) : 1;

    ctx.save();
    ctx.globalAlpha = fadeOut;

    const plateW = Math.min(this.layout.w - 36, 340);
    const plateH = trickCardH + 88;
    roundRectPath(ctx, centerX - plateW * 0.5, centerY - plateH * 0.5, plateW, plateH, 18);
    ctx.fillStyle = 'rgba(10, 26, 20, 0.94)';
    ctx.fill();
    ctx.strokeStyle = '#e8bf5a';
    ctx.lineWidth = 2.2;
    ctx.stroke();

    ctx.fillStyle = '#f5d680';
    ctx.font = '700 15px "Poppins", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('HUKUM (TRUMP SUIT)', centerX, centerY - plateH * 0.5 + 26);

    drawCard(ctx, card, {
      x: centerX,
      y: centerY - 2,
      w: trickCardW,
      h: trickCardH,
      scale: (0.8 + scaleIn * 0.2) * 0.96,
      faceUp: true,
      isHukum: true,
      highlight: 'winner',
      cardBackImg: this.cardBackImg,
      dpr: this.dpr,
    });

    const isRed = suit === 'hearts' || suit === 'diamonds';
    ctx.fillStyle = isRed ? '#ff7c87' : '#fff6dc';
    ctx.font = '700 24px "Poppins", sans-serif';
    ctx.fillText(
      `${SUIT_SYMBOL[suit]} ${SUIT_LABEL[suit]}`,
      centerX,
      centerY + plateH * 0.5 - 24
    );

    ctx.restore();
  }
}
