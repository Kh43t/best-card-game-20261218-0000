// EMBERWING duel engine: pure rules, no DOM, so the same code that runs
// the browser game also runs the headless balance simulation in Node.
// Every action appends visual events the renderer plays back as animation.

import { CARDS, OPPONENTS, REWARD_POOL, STARTER_DECK, PLAYER_MAX_HP,
         HAND_LIMIT, BOARD_LIMIT, SHIELD_CAP } from './cards.js';

export function makeRng(seed) {
  let a = (seed >>> 0) || 1;
  return function next() {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffled(ids, rng) {
  const deck = ids.slice();
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

function freshSide(name, hp, ember) {
  return {
    name, hp, maxHp: hp, shield: 0, ember, maxEmber: ember,
    hand: [], deck: [], discard: [], board: [], burn: 0, weak: false,
  };
}

export function createRun(seed) {
  return {
    seed, duelIndex: 0, playerHp: PLAYER_MAX_HP, maxHp: PLAYER_MAX_HP,
    deck: STARTER_DECK.slice(), score: 0, wins: 0, damageDealt: 0,
    cardsPlayed: 0, turnsTaken: 0,
  };
}

export function rewardChoices(run, rng) {
  const pool = shuffled(REWARD_POOL, rng);
  return pool.slice(0, 3);
}

export function createDuel(run, seed) {
  const rng = makeRng(seed);
  const foe = OPPONENTS[run.duelIndex];
  const player = freshSide('You, the Sky-Knight', run.playerHp, 3);
  player.maxHp = run.maxHp;
  player.deck = shuffled(run.deck, rng);
  const enemy = freshSide(foe.name, foe.hp, foe.ember);
  enemy.deck = shuffled(foe.deck, rng);
  const state = {
    rng, run, foe, turn: 1, phase: 'player',
    player, enemy, suitsPlayed: {}, resonanceDone: {},
    log: [`${foe.name} circles above the clouds. Your move, Sky-Knight.`],
    events: [], intent: null, over: false,
  };
  drawCards(state, 'player', 5);
  drawCards(state, 'enemy', 4);
  state.intent = computeIntent(state);
  state.events.length = 0;
  return state;
}

export function sideOf(state, who) {
  return who === 'player' ? state.player : state.enemy;
}
export function foeOf(state, who) {
  return who === 'player' ? state.enemy : state.player;
}
function foeName(who) {
  return who === 'player' ? 'enemy' : 'player';
}

function say(state, line) {
  state.log.push(line);
  if (state.log.length > 6) state.log.shift();
}

export function drawCards(state, who, count) {
  const side = sideOf(state, who);
  let drawn = 0;
  for (let i = 0; i < count; i++) {
    if (side.deck.length === 0) {
      if (side.discard.length === 0) break;
      side.deck = shuffled(side.discard, state.rng);
      side.discard = [];
    }
    if (side.hand.length >= HAND_LIMIT) break;
    side.hand.push(side.deck.pop());
    drawn++;
  }
  if (drawn > 0) state.events.push({ type: 'draw', who, count: drawn });
  return drawn;
}

function checkOver(state) {
  if (state.over) return true;
  if (state.enemy.hp <= 0) {
    state.over = true; state.phase = 'won';
    state.run.wins += 1;
    state.run.score += 150 + Math.max(0, state.player.hp) * 2;
    say(state, `${state.foe.name} spirals down through the clouds. Duel won!`);
    return true;
  }
  if (state.player.hp <= 0) {
    state.over = true; state.phase = 'lost';
    say(state, 'Your wings fold. The sky goes dark.');
    return true;
  }
  return false;
}

// Damage to a hero, shield first. Returns hp actually lost.
export function damageHero(state, targetWho, amount, sourceWho) {
  if (amount <= 0) return 0;
  const target = sideOf(state, targetWho);
  const blocked = Math.min(target.shield, amount);
  target.shield -= blocked;
  const lost = amount - blocked;
  target.hp = Math.max(0, target.hp - lost);
  state.events.push({ type: 'damage', who: targetWho, amount, blocked, lost });
  if (sourceWho === 'player') {
    state.run.damageDealt += amount;
    state.run.score += amount;
  }
  checkOver(state);
  return lost;
}

function damageCreature(state, ownerWho, index, amount) {
  const side = sideOf(state, ownerWho);
  const creature = side.board[index];
  if (!creature || amount <= 0) return;
  creature.hp -= amount;
  state.events.push({ type: 'creatureDamage', who: ownerWho, index, amount, cardId: creature.id });
  if (creature.hp <= 0) {
    side.board.splice(index, 1);
    side.discard.push(creature.id);
    state.events.push({ type: 'creatureDeath', who: ownerWho, cardId: creature.id });
    say(state, `${CARDS[creature.id].name} falls from the sky.`);
    if (ownerWho === 'enemy') state.run.score += 15;
  }
}

function gainShield(state, who, amount) {
  const side = sideOf(state, who);
  const before = side.shield;
  side.shield = Math.min(SHIELD_CAP, side.shield + amount);
  if (side.shield > before) state.events.push({ type: 'shield', who, amount: side.shield - before });
}

function healHero(state, who, amount) {
  const side = sideOf(state, who);
  const before = side.hp;
  side.hp = Math.min(side.maxHp, side.hp + amount);
  if (side.hp > before) state.events.push({ type: 'heal', who, amount: side.hp - before });
}

// Weak halves the next damage its owner deals, then fades.
function applyWeak(state, who, amount) {
  const side = sideOf(state, who);
  if (!side.weak || amount <= 0) return amount;
  side.weak = false;
  state.events.push({ type: 'weakFades', who });
  return Math.ceil(amount / 2);
}

function triggerResonance(state, who, suit) {
  state.events.push({ type: 'resonance', who, suit });
  const enemyWho = foeName(who);
  if (suit === 'ember') damageHero(state, enemyWho, 3, who);
  else if (suit === 'gale') drawCards(state, who, 1);
  else if (suit === 'stone') gainShield(state, who, 5);
  else if (suit === 'star') healHero(state, who, 3);
  say(state, `${suit[0].toUpperCase() + suit.slice(1)} Resonance!`);
}

export function canPlay(state, who, handIndex) {
  const side = sideOf(state, who);
  const id = side.hand[handIndex];
  if (!id || state.over) return false;
  const def = CARDS[id];
  if (def.cost > side.ember) return false;
  if (def.kind === 'creature' && side.board.length >= BOARD_LIMIT) return false;
  return true;
}

export function playCard(state, who, handIndex) {
  if (!canPlay(state, who, handIndex)) return false;
  const side = sideOf(state, who);
  const enemyWho = foeName(who);
  const enemy = foeOf(state, who);
  const id = side.hand.splice(handIndex, 1)[0];
  const def = CARDS[id];
  side.ember -= def.cost;
  if (who === 'player') state.run.cardsPlayed += 1;
  state.events.push({ type: 'play', who, cardId: id });
  say(state, `${who === 'player' ? 'You play' : state.foe.name + ' plays'} ${def.name}.`);

  if (def.kind === 'creature') {
    side.board.push({
      id, atk: def.atk, hp: def.hp, maxHp: def.hp,
      swift: !!def.swift, taunt: !!def.taunt, ready: !!def.swift,
    });
    state.events.push({ type: 'summon', who, cardId: id });
  } else {
    side.discard.push(id);
  }

  if (def.dmg) damageHero(state, enemyWho, applyWeak(state, who, def.dmg), who);
  if (!state.over && def.aoe) {
    damageHero(state, enemyWho, applyWeak(state, who, def.aoe), who);
    for (let i = enemy.board.length - 1; i >= 0; i--) damageCreature(state, enemyWho, i, def.aoe);
  }
  if (!state.over && def.aoeCreatures) {
    for (let i = enemy.board.length - 1; i >= 0; i--) damageCreature(state, enemyWho, i, def.aoeCreatures);
  }
  if (!state.over && def.burn) {
    enemy.burn += def.burn;
    state.events.push({ type: 'burnApplied', who: enemyWho, amount: def.burn });
    say(state, `${enemy.name} is Burning ${enemy.burn}.`);
  }
  if (!state.over && def.weak) {
    enemy.weak = true;
    state.events.push({ type: 'weakApplied', who: enemyWho });
    say(state, `${enemy.name} is Weak: next damage halved.`);
  }
  if (def.shield) gainShield(state, who, def.shield);
  if (def.heal) healHero(state, who, def.heal);
  if (def.ember) {
    side.ember += def.ember;
    state.events.push({ type: 'ember', who, amount: def.ember });
  }
  if (def.buffAtk) {
    for (const c of side.board) c.atk += def.buffAtk;
    state.events.push({ type: 'buff', who, amount: def.buffAtk });
  }
  if (def.draw) drawCards(state, who, def.draw);

  // Resonance: the second card of a suit in one turn sings.
  if (!state.over) {
    const seen = (state.suitsPlayed[who + ':' + def.suit] || 0) + 1;
    state.suitsPlayed[who + ':' + def.suit] = seen;
    if (seen === 2 && !state.resonanceDone[who + ':' + def.suit]) {
      state.resonanceDone[who + ':' + def.suit] = true;
      triggerResonance(state, who, def.suit);
    }
  }
  checkOver(state);
  return true;
}

// target: { hero: true } or { board: index }
export function attackWith(state, who, boardIndex, target) {
  const side = sideOf(state, who);
  const enemyWho = foeName(who);
  const enemy = foeOf(state, who);
  const creature = side.board[boardIndex];
  if (!creature || !creature.ready || state.over) return false;
  const tauntIndex = enemy.board.findIndex((c) => c.taunt);
  if (tauntIndex >= 0 && !(target.board === tauntIndex)) return false;
  creature.ready = false;
  const power = applyWeak(state, who, creature.atk);
  state.events.push({ type: 'attack', who, index: boardIndex, cardId: creature.id, target });
  if (target.hero) {
    damageHero(state, enemyWho, power, who);
    say(state, `${CARDS[creature.id].name} strikes ${enemy.name} for ${power}.`);
  } else {
    const defender = enemy.board[target.board];
    if (!defender) return false;
    const retaliation = defender.atk;
    damageCreature(state, enemyWho, target.board, power);
    const myIndex = side.board.indexOf(creature);
    if (myIndex >= 0 && retaliation > 0) damageCreature(state, who, myIndex, retaliation);
    say(state, `${CARDS[creature.id].name} dives at ${CARDS[defender.id].name}.`);
  }
  checkOver(state);
  return true;
}

function startTurn(state, who) {
  const side = sideOf(state, who);
  state.suitsPlayed = {};
  state.resonanceDone = {};
  if (side.burn > 0) {
    const amount = side.burn;
    side.burn = Math.max(0, side.burn - 1);
    state.events.push({ type: 'burnTick', who, amount });
    say(state, `Burn sears ${side.name} for ${amount}.`);
    damageHero(state, who, amount, foeName(who));
    if (state.over) return;
  }
  side.maxEmber = Math.min(6, side.maxEmber + (state.turn > 1 ? 1 : 0));
  side.ember = side.maxEmber;
  for (const c of side.board) c.ready = true;
  drawCards(state, who, 1);
}

// --- Enemy AI -------------------------------------------------------------
// One decision at a time, so the UI can animate each step and the intent
// preview can simulate the whole turn on a clone.

function scoreEnemyCard(state, id) {
  const def = CARDS[id];
  const me = state.enemy;
  const foe = state.player;
  let score = 0;
  const heroDamage = (def.dmg || 0) + (def.aoe || 0);
  if (heroDamage >= foe.hp + foe.shield && heroDamage > 0) score += 100;
  score += heroDamage * 1.6;
  if (def.kind === 'creature') {
    if (me.board.length >= BOARD_LIMIT) return -1;
    score += def.atk * 1.5 + def.hp * 0.9 + (def.taunt ? 2 : 0) + (def.swift ? 1.5 : 0);
  }
  if (def.shield) score += def.shield * (me.hp < me.maxHp * 0.45 ? 0.9 : 0.45);
  if (def.heal) score += me.hp < me.maxHp - 4 ? def.heal * 0.9 : 0.5;
  if (def.burn) score += def.burn * 1.4;
  if (def.weak) score += 3;
  if (def.draw) score += def.draw * 1.6;
  if (def.ember) score += 2.2;
  if (def.buffAtk) score += me.board.length * 2.2;
  if (def.aoeCreatures) score += foe.board.length * 3;
  if (def.aoe) score += foe.board.length * 1.5;
  return score - def.cost * 0.4;
}

export function nextEnemyAction(state) {
  if (state.over) return null;
  const me = state.enemy;
  let bestIndex = -1;
  let bestScore = 1.2;
  for (let i = 0; i < me.hand.length; i++) {
    if (!canPlay(state, 'enemy', i)) continue;
    const score = scoreEnemyCard(state, me.hand[i]);
    if (score > bestScore) { bestScore = score; bestIndex = i; }
  }
  if (bestIndex >= 0) return { kind: 'play', handIndex: bestIndex };

  const foe = state.player;
  const tauntIndex = foe.board.findIndex((c) => c.taunt);
  for (let i = 0; i < me.board.length; i++) {
    const creature = me.board[i];
    if (!creature.ready) continue;
    if (tauntIndex >= 0) return { kind: 'attack', boardIndex: i, target: { board: tauntIndex } };
    let trade = -1;
    for (let j = 0; j < foe.board.length; j++) {
      const target = foe.board[j];
      if (creature.atk >= target.hp && target.atk >= 3 && creature.hp > target.atk) trade = j;
    }
    if (trade >= 0) return { kind: 'attack', boardIndex: i, target: { board: trade } };
    return { kind: 'attack', boardIndex: i, target: { hero: true } };
  }
  return null;
}

export function applyEnemyAction(state, action) {
  if (!action) return false;
  if (action.kind === 'play') return playCard(state, 'enemy', action.handIndex);
  return attackWith(state, 'enemy', action.boardIndex, action.target);
}

function cloneState(state) {
  const copy = JSON.parse(JSON.stringify({
    turn: state.turn, phase: state.phase, over: state.over,
    player: state.player, enemy: state.enemy,
    suitsPlayed: {}, resonanceDone: {}, log: [],
    run: { ...state.run }, foe: state.foe,
  }));
  copy.rng = makeRng(987654321);
  copy.events = [];
  copy.intent = null;
  return copy;
}

// What the dragon plans to do next turn, shown to the player as a
// readable, counterable intent: shield up against a strike, clear the
// board before a summon, push damage through a guard.
export function computeIntent(state) {
  if (state.over) return null;
  const sim = cloneState(state);
  sim.enemy.maxEmber = Math.min(6, sim.enemy.maxEmber + (state.turn > 1 ? 1 : 0));
  sim.enemy.ember = sim.enemy.maxEmber;
  for (const c of sim.enemy.board) c.ready = true;
  const hpBefore = sim.player.hp + sim.player.shield;
  let summons = 0;
  let shieldGain = 0;
  let guard = 0;
  while (!sim.over && guard++ < 24) {
    const before = sim.enemy.board.length;
    const shieldBefore = sim.enemy.shield;
    const action = nextEnemyAction(sim);
    if (!action) break;
    if (!applyEnemyAction(sim, action)) break;
    if (sim.enemy.board.length > before) summons += 1;
    if (sim.enemy.shield > shieldBefore) shieldGain += sim.enemy.shield - shieldBefore;
  }
  const dmg = Math.max(0, hpBefore - (sim.player.hp + sim.player.shield));
  let kind = 'scheme';
  let text = 'Intent: Scheming…';
  if (dmg >= 6) { kind = 'strike'; text = `Intent: Strike ~${dmg}`; }
  else if (summons > 0) { kind = 'summon'; text = 'Intent: Summoning'; }
  else if (shieldGain >= 6) { kind = 'guard'; text = `Intent: Guard +${shieldGain}`; }
  else if (dmg > 0) { kind = 'strike'; text = `Intent: Strike ~${dmg}`; }
  return { kind, dmg, summons, shieldGain, text };
}

// Full turn handover. The UI calls beginEnemyTurn, then steps
// nextEnemyAction/applyEnemyAction with pauses, then beginPlayerTurn.
// The simulation calls runEnemyTurn for the same thing without pauses.
export function beginEnemyTurn(state) {
  if (state.over) return;
  state.phase = 'enemy';
  say(state, `${state.foe.name} beats its wings…`);
  startTurn(state, 'enemy');
}

export function beginPlayerTurn(state) {
  if (state.over) return;
  state.turn += 1;
  state.run.turnsTaken += 1;
  state.phase = 'player';
  startTurn(state, 'player');
  if (!state.over) {
    state.intent = computeIntent(state);
    say(state, `Turn ${state.turn}. ${state.intent ? state.intent.text + '.' : ''}`);
  }
}

export function runEnemyTurn(state) {
  beginEnemyTurn(state);
  let guard = 0;
  while (!state.over && guard++ < 24) {
    const action = nextEnemyAction(state);
    if (!action) break;
    if (!applyEnemyAction(state, action)) break;
  }
  beginPlayerTurn(state);
}

// A readable hint for the player: the strongest obvious move right now.
export function suggestMove(state) {
  if (state.over || state.phase !== 'player') return null;
  const me = state.player;
  const foe = state.enemy;
  for (let i = 0; i < me.hand.length; i++) {
    if (!canPlay(state, 'player', i)) continue;
    const def = CARDS[me.hand[i]];
    const dmg = (def.dmg || 0) + (def.aoe || 0);
    if (dmg >= foe.hp + foe.shield && dmg > 0) return { kind: 'play', handIndex: i, why: 'Lethal! Play this to finish the duel.' };
  }
  const tauntIndex = foe.board.findIndex((c) => c.taunt);
  for (let i = 0; i < me.board.length; i++) {
    const c = me.board[i];
    if (!c.ready) continue;
    if (tauntIndex >= 0) return { kind: 'attack', boardIndex: i, why: 'A Taunt blocks you: dive at the golem first.' };
    if (c.atk >= foe.hp + foe.shield) return { kind: 'attack', boardIndex: i, why: 'Your creature can end this. Attack the hero!' };
  }
  if (state.intent && state.intent.kind === 'strike' && state.intent.dmg >= 8 && me.shield < 5) {
    for (let i = 0; i < me.hand.length; i++) {
      if (canPlay(state, 'player', i) && CARDS[me.hand[i]].shield) {
        return { kind: 'play', handIndex: i, why: `A strike of ~${state.intent.dmg} is coming. Raise Shield.` };
      }
    }
  }
  let best = -1;
  let bestScore = 0;
  for (let i = 0; i < me.hand.length; i++) {
    if (!canPlay(state, 'player', i)) continue;
    const def = CARDS[me.hand[i]];
    const seen = state.suitsPlayed['player:' + def.suit] || 0;
    let score = (def.dmg || 0) * 1.6 + (def.aoe || 0) * 2 + (def.shield || 0) * 0.6
      + (def.draw || 0) * 1.8 + (def.heal || 0) + (seen === 1 ? 4 : 0);
    if (def.kind === 'creature') score += def.atk * 1.5 + def.hp;
    if (score > bestScore) { bestScore = score; best = i; }
  }
  if (best >= 0) {
    const def = CARDS[me.hand[best]];
    const seen = state.suitsPlayed['player:' + def.suit] || 0;
    return { kind: 'play', handIndex: best,
             why: seen === 1 ? `${def.name} completes ${def.suit} Resonance!` : `${def.name} is your strongest play.` };
  }
  for (let i = 0; i < me.board.length; i++) {
    if (me.board[i].ready) return { kind: 'attack', boardIndex: i, why: 'Attack with your ready creature.' };
  }
  return { kind: 'end', why: 'Nothing left to play. End the turn.' };
}
