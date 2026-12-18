// Deck of the four gentlemen: plum, orchid, bamboo, chrysanthemum.
export const SUITS = [
  { id: 'plum', glyph: '梅', name: 'PLUM', color: '#c0392b', season: 'Winter' },
  { id: 'orchid', glyph: '兰', name: 'ORCHID', color: '#7d3c98', season: 'Spring' },
  { id: 'bamboo', glyph: '竹', name: 'BAMBOO', color: '#1e8449', season: 'Summer' },
  { id: 'chrys', glyph: '菊', name: 'CHRYSANTHEMUM', color: '#b9770e', season: 'Autumn' },
];
export const RANK_LABEL = { 11: 'J', 12: 'Q', 13: 'K', 14: 'A' };
export const label = (r) => RANK_LABEL[r] || String(r);

// Trump rotates with the season each round: winter plum, spring orchid, summer bamboo.
export const trumpForRound = (round) => SUITS[(round - 1) % SUITS.length];

export function buildDeck() {
  const deck = [];
  for (const suit of SUITS) for (let rank = 2; rank <= 14; rank++) deck.push({ suit: suit.id, rank });
  return deck;
}

export function shuffled(deck, rand) {
  const a = [...deck];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export const suitOf = (card) => SUITS.find((s) => s.id === card.suit);
export const sortHand = (hand) =>
  hand.sort((a, b) => SUITS.findIndex((s) => s.id === a.suit) - SUITS.findIndex((s) => s.id === b.suit) || b.rank - a.rank);

// Cards the holder may legally play against a led card (follow suit if able).
export function legalPlays(hand, led) {
  if (!led) return [...hand];
  const follow = hand.filter((c) => c.suit === led.suit);
  return follow.length ? follow : [...hand];
}

// Who wins a trick: trump beats led suit, higher rank wins within a suit.
export function trickWinner(leadCard, followCard, trumpId) {
  if (followCard.suit === leadCard.suit) return followCard.rank > leadCard.rank ? 'follow' : 'lead';
  if (followCard.suit === trumpId) return 'follow';
  return 'lead';
}

// A trick pays 10, a trump-decided trick pays 20, court cards add their face bonus.
export function trickPoints(cards, trumpId) {
  let pts = cards.some((c) => c.suit === trumpId) ? 20 : 10;
  for (const c of cards) if (c.rank >= 12) pts += c.rank - 10;
  return pts;
}
