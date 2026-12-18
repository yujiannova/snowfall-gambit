// Snowfall Gambit: three rounds, rotating seasonal trump, first to the courtyard.
import { buildDeck, shuffled, sortHand, legalPlays, trickWinner, trickPoints, trumpForRound, suitOf, label } from './deck.js';
import { rivalLead, rivalFollow } from './ai.js';
import { startSnow, cardEl, emptySlot } from './render.js';
import { sfx } from './audio.js';

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
let seed = Number(params.get('seed') || Date.now() % 100000);
const rand = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };

const state = { round: 1, myScore: 0, oppScore: 0, myTricks: 0, oppTricks: 0, hand: [], opp: [], led: null, leader: 'me', busy: true };
const trump = () => trumpForRound(state.round);

function hud(msg) {
  $('myScore').textContent = state.myScore; $('oppScore').textContent = state.oppScore;
  $('myTricks').textContent = state.myTricks; $('oppTricks').textContent = state.oppTricks;
  $('roundNo').textContent = state.round; $('season').textContent = trump().season;
  const t = $('trumpSuit'); t.textContent = trump().glyph; t.style.color = trump().color === '#b9770e' ? '#ffd98a' : '#ffb3c2';
  $('trumpName').textContent = `${trump().name[0] + trump().name.slice(1).toLowerCase()} is trump`;
  if (msg !== undefined) $('msg').textContent = msg;
}

function renderHands() {
  const legal = state.busy ? [] : legalPlays(state.hand, state.led);
  const mine = $('myHand'); mine.innerHTML = '';
  for (const card of state.hand) {
    const ok = legal.includes(card);
    const el = cardEl(card, { playable: ok, dim: !state.busy && !ok });
    if (ok) el.onclick = () => playMine(card);
    mine.appendChild(el);
  }
  const opp = $('oppHand'); opp.innerHTML = '';
  for (const _ of state.opp) opp.appendChild(cardEl(null, { back: true }));
}

function showSlot(who, card) {
  const slot = $(who === 'me' ? 'mySlot' : 'oppSlot');
  slot.innerHTML = ''; slot.appendChild(card ? cardEl(card) : emptySlot('—'));
}

function deal() {
  const deck = shuffled(buildDeck(), rand);
  state.hand = sortHand(deck.slice(0, 10));
  state.opp = sortHand(deck.slice(10, 20));
  state.myTricks = 0; state.oppTricks = 0; state.led = null;
  showSlot('me', null); showSlot('opp', null);
  sfx.deal();
  hud(`${trump().season} — ${trump().glyph} ${trump().name} is trump. ${state.leader === 'me' ? 'You lead.' : 'Rival leads.'}`);
  renderHands();
  if (state.leader === 'opp') setTimeout(rivalTurn, 800); else state.busy = false, renderHands();
}

function remove(hand, card) { hand.splice(hand.indexOf(card), 1); }

function playMine(card) {
  if (state.busy) return;
  state.busy = true; remove(state.hand, card); showSlot('me', card);
  card.suit === trump().id ? sfx.trump() : sfx.play();
  renderHands();
  if (state.led) setTimeout(() => resolveTrick(state.led, card, 'opp'), 650);
  else { state.led = card; hud(`You lead ${label(card.rank)}${suitOf(card).glyph}. Rival to answer…`); setTimeout(rivalTurn, 750); }
}

function rivalTurn() {
  const card = state.led ? rivalFollow(state.opp, state.led, trump().id) : rivalLead(state.opp, trump().id);
  remove(state.opp, card); showSlot('opp', card);
  card.suit === trump().id ? sfx.trump() : sfx.play();
  renderHands();
  if (state.led) setTimeout(() => resolveTrick(state.led, card, 'me'), 650);
  else {
    state.led = card; state.busy = false;
    hud(`Rival leads ${label(card.rank)}${suitOf(card).glyph} — follow suit if you can.`);
    renderHands();
  }
}

function resolveTrick(leadCard, followCard, leader) {
  const winnerSide = trickWinner(leadCard, followCard, trump().id);
  const winner = winnerSide === 'lead' ? leader : (leader === 'me' ? 'opp' : 'me');
  const pts = trickPoints([leadCard, followCard], trump().id);
  if (winner === 'me') { state.myScore += pts; state.myTricks++; sfx.win(); }
  else { state.oppScore += pts; state.oppTricks++; sfx.lose(); }
  state.leader = winner; state.led = null;
  hud(winner === 'me' ? `Your trick — +${pts} points.` : `Rival takes it — +${pts} points.`);
  renderHands();
  setTimeout(() => {
    showSlot('me', null); showSlot('opp', null);
    if (!state.hand.length) return endRound();
    if (state.leader === 'opp') rivalTurn();
    else { state.busy = false; hud('Your lead — trump tricks pay double.'); renderHands(); }
  }, 1050);
}

function endRound() {
  if (state.round >= 3) return endMatch();
  state.round++;
  hud(`Round ${state.round}: the season turns — ${trump().glyph} ${trump().name} is trump now.`);
  setTimeout(deal, 1400);
}

function endMatch() {
  const won = state.myScore > state.oppScore;
  $('endTitle').textContent = won ? '胜' : '负';
  $('endSub').textContent = won ? 'VICTORY — THE COURTYARD IS YOURS' : 'DEFEAT — SNOW COVERS THE TABLE';
  $('endText').innerHTML = `Final score — You <b>${state.myScore}</b> · Rival <b>${state.oppScore}</b><br>` +
    (won ? 'The lanterns bow to the listener of snow.' : '寒江翁 pours the tea. Shuffle and listen again.');
  $('endScreen').classList.remove('hidden');
}

function startMatch() {
  Object.assign(state, { round: 1, myScore: 0, oppScore: 0, leader: 'me', busy: true });
  $('titleScreen').classList.add('hidden'); $('endScreen').classList.add('hidden');
  deal();
}

$('startBtn').onclick = startMatch;
$('againBtn').onclick = startMatch;
startSnow($('snow'));
hud('');

// Screenshot states: deterministic tableaus of the real game.
const shot = params.get('shot');
if (shot === 'play' || shot === 'win' || shot === 'loss') {
  startMatch();
  if (shot === 'play') {
    // Rival has led the queen of plum; two of your cards are live answers.
    state.busy = false;
    const led = { suit: 'plum', rank: 12 };
    state.led = led; showSlot('opp', led);
    hud('Rival leads Q梅 — follow suit if you can. Trump 梅 pays double.');
    renderHands();
  } else {
    state.myScore = shot === 'win' ? 214 : 96;
    state.oppScore = shot === 'win' ? 128 : 187;
    hud(); endMatch();
  }
}
