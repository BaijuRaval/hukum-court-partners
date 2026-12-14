import {
  Card,
  RANKS,
  SUITS,
  SeatIndex,
  Suit,
  TrickPlay,
  partnerOf,
  seatToTeam,
} from './types';

export function createDeck(): Card[] {
  const deck: Card[] = [];
  for (const suit of SUITS) {
    for (const rank of RANKS) {
      deck.push({
        id: `${suit}_${rank}`,
        suit,
        rank,
      });
    }
  }
  return deck;
}

export function shuffleDeck(deck: Card[], rng: () => number = Math.random): Card[] {
  const arr = [...deck];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

/**
 * Sorts a player's hand cleanly by suit (putting Hukum trump suit on the right
 * for instant visual clarity, and alternating black/red suits) and descending rank.
 */
export function sortHand(hand: Card[], hukumSuit: Suit | null): Card[] {
  const baseOrder: Suit[] = ['spades', 'hearts', 'clubs', 'diamonds'];
  const suitOrder = hukumSuit
    ? [...baseOrder.filter((s) => s !== hukumSuit), hukumSuit]
    : baseOrder;

  const orderMap = new Map<Suit, number>();
  suitOrder.forEach((s, idx) => orderMap.set(s, idx));

  return [...hand].sort((a, b) => {
    const sa = orderMap.get(a.suit) ?? 0;
    const sb = orderMap.get(b.suit) ?? 0;
    if (sa !== sb) return sa - sb;
    return b.rank - a.rank;
  });
}

/**
 * Returns the subset of cards in `hand` that are legal to play given `leadSuit`.
 * Rule: Must follow leadSuit if able; otherwise any card is legal.
 */
export function getLegalCards(hand: Card[], leadSuit: Suit | null): Card[] {
  if (!leadSuit) return [...hand];
  const matching = hand.filter((c) => c.suit === leadSuit);
  return matching.length > 0 ? matching : [...hand];
}

export function isLegalPlay(card: Card, hand: Card[], leadSuit: Suit | null): boolean {
  if (!leadSuit) return true;
  if (card.suit === leadSuit) return true;
  return !hand.some((c) => c.suit === leadSuit);
}

/**
 * Compares card B against current winning card A in a trick.
 * Returns true if B beats A.
 */
export function cardBeats(
  challenger: Card,
  currentBest: Card,
  leadSuit: Suit,
  hukumSuit: Suit
): boolean {
  const challengerTrump = challenger.suit === hukumSuit;
  const bestTrump = currentBest.suit === hukumSuit;

  if (challengerTrump && !bestTrump) return true;
  if (!challengerTrump && bestTrump) return false;
  if (challengerTrump && bestTrump) return challenger.rank > currentBest.rank;

  // Neither is trump: only lead suit cards can win
  const challengerLead = challenger.suit === leadSuit;
  const bestLead = currentBest.suit === leadSuit;
  if (challengerLead && !bestLead) return true;
  if (!challengerLead && bestLead) return false;
  if (challengerLead && bestLead) return challenger.rank > currentBest.rank;

  return false;
}

/**
 * Evaluates the current winning play in a (partial or complete) trick.
 */
export function evaluateTrickWinner(
  trick: TrickPlay[],
  hukumSuit: Suit
): TrickPlay | null {
  if (trick.length === 0) return null;
  const leadSuit = trick[0].card.suit;
  let best = trick[0];
  for (let i = 1; i < trick.length; i++) {
    if (cardBeats(trick[i].card, best.card, leadSuit, hukumSuit)) {
      best = trick[i];
    }
  }
  return best;
}

/**
 * Smart partnership AI for Players 2, 3, and 4.
 * - Follows suit strictly.
 * - Leads strong winners or safe low cards from long non-trump suits.
 * - Plays low when partner is already winning securely.
 * - Wins cheaply when opponents are winning (or trumps with lowest winning Hukum when void).
 */
export function chooseAiCard(
  seat: SeatIndex,
  hand: Card[],
  trick: TrickPlay[],
  hukumSuit: Suit,
  playedCardIds: ReadonlySet<string>
): Card {
  const leadSuit = trick.length > 0 ? trick[0].card.suit : null;
  const legal = getLegalCards(hand, leadSuit);

  if (legal.length === 1) {
    return legal[0];
  }

  // Case 1: Leading the trick
  if (trick.length === 0) {
    return chooseLeadCard(legal, hukumSuit, playedCardIds);
  }

  const currentWinner = evaluateTrickWinner(trick, hukumSuit)!;
  const myTeam = seatToTeam(seat);
  const partnerSeat = partnerOf(seat);
  const partnerIsWinning =
    currentWinner.seat === partnerSeat && seatToTeam(currentWinner.seat) === myTeam;
  const isLastToPlay = trick.length === 3;

  const followingSuit = legal[0].suit === leadSuit;

  // Case 2: Following the lead suit
  if (followingSuit) {
    const asc = [...legal].sort((a, b) => a.rank - b.rank);
    const winners = asc.filter((c) =>
      cardBeats(c, currentWinner.card, leadSuit!, hukumSuit)
    );

    if (partnerIsWinning) {
      // If we are last to play, or partner holds an Ace/King/Trump, play lowest
      const partnerSafe =
        isLastToPlay ||
        currentWinner.card.suit === hukumSuit ||
        currentWinner.card.rank >= 13;
      if (partnerSafe) {
        return asc[0];
      }
      // Partner's lead might be beaten by 4th seat: overtake only with a very high card (A/K)
      const highWinner = winners.find((c) => c.rank >= 13);
      return highWinner ?? asc[0];
    }

    // Opponent is currently winning
    if (winners.length > 0) {
      // 4th seat: win as cheaply as possible. 2nd/3rd seat: win high if 3rd, or cheapest strong winner
      if (isLastToPlay) {
        return winners[0];
      }
      return trick.length === 2 ? winners[winners.length - 1] : winners[0];
    }

    // Cannot beat current winner: play lowest card of lead suit
    return asc[0];
  }

  // Case 3: Void in lead suit (can trump or slough)
  const trumps = legal
    .filter((c) => c.suit === hukumSuit)
    .sort((a, b) => a.rank - b.rank);
  const nonTrumps = legal
    .filter((c) => c.suit !== hukumSuit)
    .sort((a, b) => a.rank - b.rank);

  if (partnerIsWinning) {
    // Don't waste trump on partner's winning trick; shed lowest off-suit card
    const partnerSafe =
      isLastToPlay ||
      currentWinner.card.suit === hukumSuit ||
      currentWinner.card.rank >= 12;
    if (partnerSafe && nonTrumps.length > 0) {
      return chooseSloughCard(nonTrumps);
    }
  }

  // Try to win with the lowest Hukum card that beats the current best
  const winningTrumps = trumps.filter((c) =>
    cardBeats(c, currentWinner.card, leadSuit!, hukumSuit)
  );
  if (winningTrumps.length > 0 && !partnerIsWinning) {
    return winningTrumps[0];
  }

  // Otherwise shed lowest non-trump, or lowest trump if hand is all trumps
  if (nonTrumps.length > 0) {
    return chooseSloughCard(nonTrumps);
  }
  return trumps[0];
}

function chooseLeadCard(
  hand: Card[],
  hukumSuit: Suit,
  playedCardIds: ReadonlySet<string>
): Card {
  // 1. Lead an Ace of a non-trump suit first (guaranteed winner unless trumped)
  const nonTrumpAces = hand.filter((c) => c.suit !== hukumSuit && c.rank === 14);
  if (nonTrumpAces.length > 0) {
    return nonTrumpAces[0];
  }

  // 2. Lead a King of a non-trump suit if its Ace has already been played
  const masterKings = hand.filter(
    (c) =>
      c.suit !== hukumSuit &&
      c.rank === 13 &&
      playedCardIds.has(`${c.suit}_14`)
  );
  if (masterKings.length > 0) {
    return masterKings[0];
  }

  // 3. If holding Ace of Hukum and at least 3 trumps, pull trumps
  const trumps = hand
    .filter((c) => c.suit === hukumSuit)
    .sort((a, b) => b.rank - a.rank);
  if (trumps.length >= 3 && trumps[0].rank === 14) {
    return trumps[0];
  }

  // 4. Lead a low-to-mid card from longest non-trump suit
  const bySuit = new Map<Suit, Card[]>();
  for (const c of hand) {
    if (c.suit === hukumSuit) continue;
    const list = bySuit.get(c.suit) ?? [];
    list.push(c);
    bySuit.set(c.suit, list);
  }

  let bestSuitCards: Card[] | null = null;
  for (const list of bySuit.values()) {
    if (!bestSuitCards || list.length > bestSuitCards.length) {
      bestSuitCards = list;
    }
  }

  if (bestSuitCards && bestSuitCards.length > 0) {
    const sorted = [...bestSuitCards].sort((a, b) => a.rank - b.rank);
    return sorted[0];
  }

  // 5. Only trumps left: lead highest if it's Ace/King, otherwise lowest
  return trumps[0].rank >= 13 ? trumps[0] : trumps[trumps.length - 1];
}

function chooseSloughCard(nonTrumps: Card[]): Card {
  // Prefer shedding lowest card (avoid breaking high singletons if possible)
  const sorted = [...nonTrumps].sort((a, b) => a.rank - b.rank);
  return sorted[0];
}
