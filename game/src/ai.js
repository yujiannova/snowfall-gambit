// The rival, 寒江翁: readable habits you can counter. He leads his longest
// suit, saves trump for court cards, and ducks tricks he cannot win cheaply.
import { legalPlays, trickWinner } from './deck.js';

export function rivalLead(hand, trumpId) {
  const nonTrump = hand.filter((c) => c.suit !== trumpId);
  const pool = nonTrump.length ? nonTrump : hand;
  const bySuit = {};
  for (const c of pool) (bySuit[c.suit] ||= []).push(c);
  const longest = Object.values(bySuit).sort((a, b) => b.length - a.length)[0];
  // Lead low from length early; cash an ace when the suit is short.
  return longest.length >= 3 ? longest[longest.length - 1] : longest[0];
}

export function rivalFollow(hand, led, trumpId) {
  const legal = legalPlays(hand, led);
  const winners = legal.filter((c) => trickWinner(led, c, trumpId) === 'follow');
  const cheapWin = winners.sort((a, b) => a.rank - b.rank)[0];
  const worthTaking = led.rank >= 11 || led.suit === trumpId;
  if (cheapWin && (worthTaking || cheapWin.suit === led.suit)) return cheapWin;
  // Duck: shed the lowest card that is not trump.
  const shed = legal.filter((c) => c.suit !== trumpId).sort((a, b) => a.rank - b.rank)[0];
  return shed || legal.sort((a, b) => a.rank - b.rank)[0];
}
