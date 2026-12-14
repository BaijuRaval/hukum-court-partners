export type Suit = 'spades' | 'hearts' | 'diamonds' | 'clubs';

// 2..10, 11=J, 12=Q, 13=K, 14=A
export type Rank = 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14;

export interface Card {
  id: string;
  suit: Suit;
  rank: Rank;
}

// 0 = Player 1 (Bottom, Human, Team A)
// 1 = Player 2 (Left, AI, Team B)
// 2 = Player 3 (Top, AI Partner, Team A)
// 3 = Player 4 (Right, AI, Team B)
export type SeatIndex = 0 | 1 | 2 | 3;

export type Team = 'A' | 'B';

export type ScreenState = 'title' | 'playing' | 'gameover';

export type RoundPhase =
  | 'idle'
  | 'dealing'
  | 'trump_reveal'
  | 'awaiting_play'
  | 'trick_resolve'
  | 'trick_collect'
  | 'round_over';

export interface TrickPlay {
  seat: SeatIndex;
  card: Card;
}

export interface SaveData {
  schemaVersion: number;
  roundsPlayed: number;
  teamAWins: number;
  teamBWins: number;
  muted: boolean;
}

export interface GameHandleState {
  screen: ScreenState;
  score: number;
  lives: number;
  player: {
    seat: SeatIndex;
    cardsRemaining: number;
    isTurn: boolean;
    selectedCardId: string | null;
  };
  round: number;
  handNumber: number;
  phase: RoundPhase;
  hukumSuit: Suit | null;
  leadSuit: Suit | null;
  currentTurn: SeatIndex;
  teamAHands: number;
  teamBHands: number;
  seatWonHands: [number, number, number, number];
  remainingCards: [number, number, number, number];
  trickCardsPlayed: number;
  roundWinner: Team | null;
}

export interface GameHandle {
  state: GameHandleState;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  playLegalCard?(): boolean;
  startRound?(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        get<T = unknown>(key: string, defaultValue?: T): Promise<T>;
        set(key: string, value: unknown): Promise<void>;
        delete(key: string): Promise<void>;
        onAutoSave?: (
          callback: () => Record<string, unknown>,
          options?: { intervalMs?: number }
        ) => () => void;
      };
      gamepad?: {
        setControls?: (config: unknown) => void;
      };
    };
  }
}

export const SUITS: readonly Suit[] = ['spades', 'hearts', 'clubs', 'diamonds'];
export const RANKS: readonly Rank[] = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14];

export const SUIT_SYMBOL: Record<Suit, string> = {
  spades: '♠',
  hearts: '♥',
  diamonds: '♦',
  clubs: '♣',
};

export const SUIT_LABEL: Record<Suit, string> = {
  spades: 'Spades',
  hearts: 'Hearts',
  diamonds: 'Diamonds',
  clubs: 'Clubs',
};

export const SUIT_COLOR: Record<Suit, string> = {
  spades: '#18212b',
  hearts: '#c42432',
  diamonds: '#c42432',
  clubs: '#18212b',
};

export const RANK_LABEL: Record<Rank, string> = {
  2: '2',
  3: '3',
  4: '4',
  5: '5',
  6: '6',
  7: '7',
  8: '8',
  9: '9',
  10: '10',
  11: 'J',
  12: 'Q',
  13: 'K',
  14: 'A',
};

export const SEAT_NAMES: Record<SeatIndex, string> = {
  0: 'Player 1 (You)',
  1: 'Player 2',
  2: 'Player 3 (Partner)',
  3: 'Player 4',
};

export const SEAT_SHORT_NAMES: Record<SeatIndex, string> = {
  0: 'You',
  1: 'P2 · West',
  2: 'P3 · Partner',
  3: 'P4 · East',
};

export function seatToTeam(seat: SeatIndex): Team {
  return seat === 0 || seat === 2 ? 'A' : 'B';
}

export function partnerOf(seat: SeatIndex): SeatIndex {
  return ((seat + 2) % 4) as SeatIndex;
}

export function nextSeat(seat: SeatIndex): SeatIndex {
  return ((seat + 1) % 4) as SeatIndex;
}
