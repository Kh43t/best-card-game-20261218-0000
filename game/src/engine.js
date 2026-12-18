// TIDEBOUND combat engine: pure state transitions, no DOM.
// The tide alternates Flow -> Ebb each round. On Flow, Tide cards gain +2;
// on Ebb, Ember cards gain +2. Playing a second card of a suit in one turn
// triggers Resonance (draw 1). Enemy intent is always known in advance.

import { CARDS, STARTER_DECK, REWARD_POOL, cardById } from './cards.js';
import { CHAMPIONS } from './enemies.js';

export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => {
    s ^= s << 13; s ^= s >>> 17; s ^= s << 5; s >>>= 0;
    return s / 4294967296;
  };
}
export function shuffled(list, rng) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export const HERO_MAX_HP = 60;
export const ENERGY_PER_TURN = 3;
export const HAND_DRAW = 5;
export const HAND_MAX = 8;
export const TIDE_BONUS = 2;

export function newRun(seed = Date.now()) {
  return {
    seed, rng: makeRng(seed),
    battleIndex: 0, heroHp: HERO_MAX_HP, heroMaxHp: HERO_MAX_HP,
    deck: [...STARTER_DECK], score: 0, pearls: 0,
    cardsPlayed: 0, turnsTaken: 0, biggestHit: 0, battlesWon: 0,
    phase: 'battle', battle: null,
  };
}

export function startBattle(run) {
  const champ = CHAMPIONS[run.battleIndex];
  const battle = {
    champ, turn: 1, tide: run.battleIndex % 2 === 0 ? 'flow' : 'ebb',
    heroBlock: 0, heroWeak: 0, heroStrength: 0,
    enemyHp: champ.hp, enemyMaxHp: champ.hp, enemyBlock: 0,
    enemyBurn: 0, enemyChill: 0, enemyWeak: 0, enemyStrength: 0,
    energy: ENERGY_PER_TURN, moveIndex: 0,
    drawPile: shuffled(run.deck, run.rng), hand: [], discard: [], exhausted: [],
    suitsThisTurn: {}, resonanceDone: false, over: false, won: false,
    log: [champ.intro],
  };
  run.battle = battle;
  drawCards(run, HAND_DRAW);
  return battle;
}

export function currentIntent(battle) {
  return battle.champ.pattern[battle.moveIndex % battle.champ.pattern.length];
}
export function intentLabel(battle) {
  const move = currentIntent(battle);
  if (move.kind === 'attack' || move.kind === 'heavy') {
    const each = Math.max(0, move.dmg + battle.enemyStrength - battle.enemyChill
      - (battle.enemyWeak > 0 ? 3 : 0));
    return move.hits ? `Attacks ${each} ×${move.hits}` : `Attacks for ${each}`;
  }
  return move.label;
}
export function tideSuit(battle) { return battle.tide === 'flow' ? 'tide' : 'ember'; }
export function cardBoost(battle, card) {
  return card.suit === tideSuit(battle) && (card.fx.dmg || card.fx.block) ? TIDE_BONUS : 0;
}
export function canPlay(run, card) {
  const b = run.battle;
  return !!b && !b.over && card.cost <= b.energy;
}

export function drawCards(run, n) {
  const b = run.battle; let drawn = 0;
  for (let i = 0; i < n; i++) {
    if (b.hand.length >= HAND_MAX) break;
    if (b.drawPile.length === 0) {
      if (b.discard.length === 0) break;
      b.drawPile = shuffled(b.discard, run.rng);
      b.discard = [];
      b.log.push('Discard shuffled back into the deck.');
    }
    b.hand.push(b.drawPile.pop());
    drawn++;
  }
  return drawn;
}

function damageEnemy(run, amount, pierce) {
  const b = run.battle;
  let dealt = amount;
  if (!pierce && b.enemyBlock > 0) {
    const absorbed = Math.min(b.enemyBlock, dealt);
    b.enemyBlock -= absorbed;
    dealt -= absorbed;
  }
  b.enemyHp = Math.max(0, b.enemyHp - dealt);
  run.biggestHit = Math.max(run.biggestHit, dealt);
  if (b.enemyHp <= 0) { b.over = true; b.won = true; }
  return dealt;
}
function damageHero(run, amount) {
  const b = run.battle;
  let dealt = amount;
  if (b.heroBlock > 0) {
    const absorbed = Math.min(b.heroBlock, dealt);
    b.heroBlock -= absorbed;
    dealt -= absorbed;
  }
  run.heroHp = Math.max(0, run.heroHp - dealt);
  if (run.heroHp <= 0) { b.over = true; b.won = false; }
  return dealt;
}

// Plays hand[index]; returns an event list the renderer animates.
export function playCard(run, index) {
  const b = run.battle;
  const cardId = b.hand[index];
  const card = cardById(cardId);
  if (!card || !canPlay(run, card)) return null;
  b.hand.splice(index, 1);
  b.energy -= card.cost;
  run.cardsPlayed++;
  const events = [{ kind: 'played', card }];
  const boost = cardBoost(b, card);
  const fx = card.fx;
  if (fx.dmg) {
    const hits = fx.hits || 1;
    for (let h = 0; h < hits && !b.over; h++) {
      const raw = fx.dmg + b.heroStrength + (h === 0 ? boost : 0)
        - (b.heroWeak > 0 ? 2 : 0);
      const dealt = damageEnemy(run, Math.max(0, raw), fx.pierce);
      events.push({ kind: 'enemy-damage', amount: dealt, card });
      if (fx.lifesteal && dealt > 0) {
        const healed = Math.min(run.heroMaxHp - run.heroHp, Math.floor(dealt * fx.lifesteal));
        if (healed > 0) { run.heroHp += healed; events.push({ kind: 'heal', amount: healed }); }
      }
    }
  }
  if (fx.block) {
    const gained = fx.block + (fx.dmg ? 0 : boost);
    b.heroBlock += gained;
    events.push({ kind: 'hero-block', amount: gained });
  }
  if (fx.burn) { b.enemyBurn += fx.burn; events.push({ kind: 'status', text: `🔥 Burn ${b.enemyBurn}` }); }
  if (fx.chill) { b.enemyChill += fx.chill; events.push({ kind: 'status', text: `❄ Chill ${b.enemyChill}` }); }
  if (fx.weak) { b.enemyWeak += fx.weak; events.push({ kind: 'status', text: `✦ Weak ${b.enemyWeak}` }); }
  if (fx.strength) { b.heroStrength += fx.strength; events.push({ kind: 'status', text: `▲ Strength +${b.heroStrength}` }); }
  if (fx.heal) {
    const healed = Math.min(run.heroMaxHp - run.heroHp, fx.heal);
    run.heroHp += healed;
    if (healed > 0) events.push({ kind: 'heal', amount: healed });
  }
  if (fx.energy) { b.energy += fx.energy; events.push({ kind: 'status', text: `+${fx.energy} Energy` }); }
  if (fx.draw) {
    const drawn = drawCards(run, fx.draw);
    if (drawn) events.push({ kind: 'draw', amount: drawn });
  }
  // Resonance: second card of the same suit this turn draws a card.
  b.suitsThisTurn[card.suit] = (b.suitsThisTurn[card.suit] || 0) + 1;
  if (b.suitsThisTurn[card.suit] === 2 && !b.resonanceDone && !b.over) {
    b.resonanceDone = true;
    const drawn = drawCards(run, 1);
    events.push({ kind: 'resonance', suit: card.suit, drawn });
    b.log.push(`Resonance! ${card.suit} echoes — draw ${drawn}.`);
  }
  if (fx.exhaust) b.exhausted.push(cardId); else b.discard.push(cardId);
  b.log.push(`You play ${card.name}.`);
  return events;
}

// Enemy acts on its telegraphed intent, statuses tick, tide turns.
export function endTurn(run) {
  const b = run.battle;
  if (!b || b.over) return [];
  const events = [];
  b.discard.push(...b.hand);
  b.hand = [];
  // Burn ticks before the champion moves.
  if (b.enemyBurn > 0) {
    const dealt = damageEnemy(run, b.enemyBurn, true);
    events.push({ kind: 'burn-tick', amount: dealt });
    b.log.push(`Burn sears ${b.champ.name} for ${dealt}.`);
    b.enemyBurn = Math.max(0, b.enemyBurn - 1);
    if (b.over) return events;
  }
  const move = currentIntent(b);
  b.moveIndex++;
  events.push({ kind: 'enemy-move', move });
  if (move.kind === 'attack' || move.kind === 'heavy') {
    const hits = move.hits || 1;
    for (let h = 0; h < hits && !b.over; h++) {
      const raw = move.dmg + b.enemyStrength - b.enemyChill - (b.enemyWeak > 0 ? 3 : 0);
      const dealt = damageHero(run, Math.max(0, raw));
      events.push({ kind: 'hero-damage', amount: dealt, heavy: move.kind === 'heavy' });
    }
    b.log.push(`${b.champ.name} strikes!`);
  } else if (move.kind === 'guard') {
    b.enemyBlock += move.block;
    events.push({ kind: 'enemy-block', amount: move.block });
    b.log.push(`${b.champ.name} guards (+${move.block} Block).`);
  } else if (move.kind === 'charge') {
    b.enemyStrength += move.strength;
    events.push({ kind: 'status', text: `${b.champ.name} +${move.strength} Strength` });
    b.log.push(`${b.champ.name} gathers power.`);
  } else if (move.kind === 'curse') {
    b.heroWeak += move.weak;
    events.push({ kind: 'status', text: `You are Weak ${b.heroWeak}` });
    b.log.push(`${b.champ.name} hexes you.`);
  } else if (move.kind === 'heal') {
    const healed = Math.min(b.enemyMaxHp - b.enemyHp, move.heal);
    b.enemyHp += healed;
    events.push({ kind: 'enemy-heal', amount: healed });
    b.log.push(`${b.champ.name} regrows ${healed} HP.`);
  }
  if (b.over) return events;
  // New round: block fades, weak/chill decay, tide turns, fresh hand.
  b.turn++;
  run.turnsTaken++;
  b.heroBlock = 0;
  b.enemyBlock = 0;
  b.heroWeak = Math.max(0, b.heroWeak - 1);
  b.enemyWeak = Math.max(0, b.enemyWeak - 1);
  b.enemyChill = Math.max(0, b.enemyChill - 1);
  b.tide = b.tide === 'flow' ? 'ebb' : 'flow';
  b.energy = ENERGY_PER_TURN;
  b.suitsThisTurn = {};
  b.resonanceDone = false;
  drawCards(run, HAND_DRAW);
  events.push({ kind: 'tide-turn', tide: b.tide });
  b.log.push(b.tide === 'flow' ? 'The tide FLOWS — Tide cards +2.' : 'The tide EBBS — Ember cards +2.');
  return events;
}

export function rewardChoices(run, n = 3) {
  const pool = shuffled(REWARD_POOL, run.rng);
  const picks = [];
  for (const id of pool) {
    if (picks.length >= n) break;
    if (!picks.includes(id)) picks.push(id);
  }
  return picks;
}

export function battleRewards(run) {
  const champ = CHAMPIONS[run.battleIndex];
  const pearls = 18 + run.battleIndex * 9 + (champ.boss ? 40 : 0);
  const heal = champ.boss ? 0 : 8;
  const score = 300 + run.battleIndex * 220 + Math.max(0, 160 - run.battle.turn * 14);
  return { pearls, heal, score };
}

export function saveRun(run) {
  try {
    localStorage.setItem('tidebound-run', JSON.stringify({
      seed: run.seed, battleIndex: run.battleIndex, heroHp: run.heroHp,
      deck: run.deck, score: run.score, pearls: run.pearls,
      cardsPlayed: run.cardsPlayed, turnsTaken: run.turnsTaken,
      biggestHit: run.biggestHit, battlesWon: run.battlesWon,
    }));
  } catch { /* storage unavailable: play on without saving */ }
}
export function loadRun() {
  try {
    const raw = localStorage.getItem('tidebound-run');
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (!data || !Array.isArray(data.deck) || data.battleIndex >= CHAMPIONS.length) return null;
    const run = newRun(data.seed);
    Object.assign(run, data, { rng: makeRng(data.seed + data.battleIndex * 7919) });
    return run;
  } catch { return null; }
}
export function clearSavedRun() {
  try { localStorage.removeItem('tidebound-run'); } catch { /* ignore */ }
}
export function bestScore() {
  try { return Number(localStorage.getItem('tidebound-best') || 0); } catch { return 0; }
}
export function recordBest(score) {
  const best = Math.max(bestScore(), score);
  try { localStorage.setItem('tidebound-best', String(best)); } catch { /* ignore */ }
  return best;
}
export { CARDS, CHAMPIONS, cardById };
