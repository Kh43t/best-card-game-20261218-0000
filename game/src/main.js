// EMBERWING entry point: game flow, input (mouse + full keyboard),
// animation playback of engine events, the dragon's stepped turn,
// persistence, and deterministic shot scenes for screenshots.

import { CARDS, SUITS, OPPONENTS } from './cards.js';
import { createRun, createDuel, playCard, attackWith, canPlay, beginEnemyTurn,
         beginPlayerTurn, nextEnemyAction, applyEnemyAction, computeIntent,
         rewardChoices, suggestMove, makeRng } from './engine.js';
import { drawGame, handCardRect, boardCardRect, W, H } from './render.js';
import { initAudio, setMuted, isMuted, sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shotMode = params.get('shot');
const shotSeed = Number(params.get('seed') || 7);

const ui = {
  screen: 'title', overlay: null, time: 0, hits: [], hover: null,
  run: createRun(shotSeed), duel: null, rewardChoices: [],
  selectedCreature: -1, targeting: false, busy: false,
  hint: null, hintText: null, hintUntil: 0,
  banner: null, floaters: [], particles: [], flashCard: null, flight: null,
  dragonHurtUntil: 0, knightHurtUntil: 0, dragonLunge: 0, knightLunge: 0,
  vignette: 0, shakeUntil: 0, muted: false,
  best: Number(localStorage.getItem('emberwing-best') || 0),
  ladderWins: Number(localStorage.getItem('emberwing-wins') || 0),
  hasContinue: !!localStorage.getItem('emberwing-continue'),
};

let enemyTimer = null;
let endTimer = null;
let flightAnim = null;

function saveContinue() {
  try {
    localStorage.setItem('emberwing-continue', JSON.stringify(ui.run));
    ui.hasContinue = true;
  } catch { /* storage unavailable: play on without it */ }
}
function clearContinue() {
  try { localStorage.removeItem('emberwing-continue'); } catch { /* ignore */ }
  ui.hasContinue = false;
}
function recordBest() {
  if (ui.run.score > ui.best) {
    ui.best = ui.run.score;
    try { localStorage.setItem('emberwing-best', String(ui.best)); } catch { /* ignore */ }
  }
}

function banner(text, { color = '#ffe3a1', fill = 'rgba(56,20,10,0.9)', duration = 1500, y = 318 } = {}) {
  ui.banner = { text, color, fill, duration, y, until: ui.time + duration };
}

function floater(text, x, y, color, size = 32) {
  ui.floaters.push({ text, x, y, color, size, life: 1, vy: -0.055 });
}

function burst(x, y, color, count = 22, speed = 0.24) {
  for (let i = 0; i < count; i++) {
    const ang = Math.random() * Math.PI * 2;
    const vel = (0.35 + Math.random() * 0.85) * speed;
    ui.particles.push({
      x, y, vx: Math.cos(ang) * vel, vy: Math.sin(ang) * vel - 0.06,
      r: 2 + Math.random() * 3.6, color, life: 0.65 + Math.random() * 0.5,
    });
  }
}

const ENEMY_POS = { x: 950, y: 205 };
const PLAYER_POS = { x: 128, y: 520 };

function creaturePos(who, index) {
  const count = (who === 'enemy' ? ui.duel.enemy : ui.duel.player).board.length;
  const rect = boardCardRect(who, index, Math.max(1, count));
  return { x: rect.x + rect.w / 2, y: rect.y + rect.h / 2 };
}

// Turn engine events into sound, damage numbers, particles and banners.
function drainEvents() {
  if (!ui.duel) return;
  const events = ui.duel.events.splice(0);
  for (const ev of events) {
    if (ev.type === 'damage') {
      const pos = ev.who === 'enemy' ? ENEMY_POS : PLAYER_POS;
      const label = ev.blocked >= ev.amount ? `🛡 blocked` : `-${ev.amount}`;
      floater(label, pos.x + (Math.random() * 50 - 25), pos.y - 40, ev.who === 'enemy' ? '#ffd166' : '#ff8a7a', ev.amount >= 9 ? 42 : 32);
      burst(pos.x, pos.y, ev.who === 'enemy' ? '#ffb35c' : '#ff8a7a', ev.amount >= 9 ? 34 : 20);
      if (ev.who === 'enemy') ui.dragonHurtUntil = ui.time + 420;
      else { ui.knightHurtUntil = ui.time + 420; ui.vignette = Math.min(0.55, ui.vignette + ev.amount * 0.035); }
      if (ev.amount >= 9) ui.shakeUntil = ui.time + 260;
      sfx.strike(ev.amount >= 9);
    } else if (ev.type === 'heal') {
      const pos = ev.who === 'enemy' ? ENEMY_POS : PLAYER_POS;
      floater(`+${ev.amount} ♥`, pos.x, pos.y - 46, '#7ed491', 30);
      burst(pos.x, pos.y, '#7ed491', 16, 0.16);
      sfx.heal();
    } else if (ev.type === 'shield') {
      const pos = ev.who === 'enemy' ? ENEMY_POS : PLAYER_POS;
      floater(`🛡 +${ev.amount}`, pos.x, pos.y - 46, '#9fd0ff', 28);
      sfx.shield();
    } else if (ev.type === 'resonance') {
      const suit = SUITS[ev.suit];
      banner(`${suit.name.toUpperCase()} RESONANCE!`, { color: suit.glow, fill: 'rgba(24,12,48,0.92)', duration: 1350 });
      burst(640, 318, suit.color, 36, 0.3);
      sfx.resonance();
    } else if (ev.type === 'burnTick' || ev.type === 'burnApplied') {
      const pos = ev.who === 'enemy' ? ENEMY_POS : PLAYER_POS;
      floater(`🔥 Burn ${ev.amount}`, pos.x, pos.y - 84, '#ff9d5c', 26);
      sfx.burn();
    } else if (ev.type === 'weakApplied') {
      const pos = ev.who === 'enemy' ? ENEMY_POS : PLAYER_POS;
      floater('◐ Weak!', pos.x, pos.y - 84, '#cdb2ff', 26);
    } else if (ev.type === 'summon') {
      sfx.summon();
      const side = ev.who === 'enemy' ? ui.duel.enemy : ui.duel.player;
      const pos = creaturePos(ev.who, Math.max(0, side.board.length - 1));
      burst(pos.x, pos.y, SUITS[CARDS[ev.cardId].suit].color, 24, 0.2);
    } else if (ev.type === 'creatureDamage') {
      const pos = creaturePos(ev.who, ev.index);
      floater(`-${ev.amount}`, pos.x, pos.y - 30, '#ffd166', 28);
      burst(pos.x, pos.y, '#ffb35c', 14, 0.18);
      sfx.creatureHit();
    } else if (ev.type === 'creatureDeath') {
      floater('💨 falls!', ev.who === 'enemy' ? 470 : 640, ev.who === 'enemy' ? 250 : 384, '#fdf3da', 24);
    } else if (ev.type === 'attack') {
      if (ev.who === 'enemy') ui.dragonLunge = -34;
      else ui.knightLunge = -18;
      setTimeout(() => { ui.dragonLunge = 0; ui.knightLunge = 0; }, 240);
    } else if (ev.type === 'draw' && ev.who === 'player') {
      sfx.draw();
    } else if (ev.type === 'ember') {
      floater(`+${ev.amount} Ember`, 128, 600, '#ffc46b', 24);
    } else if (ev.type === 'buff') {
      floater(`+${ev.amount} Attack!`, 640, 384, '#a8fff2', 26);
    }
  }
}

function startRun(continueRun = null) {
  ui.run = continueRun || createRun((Math.random() * 1e9) >>> 0);
  ui.overlay = null;
  startDuel();
}

function startDuel() {
  const seed = (ui.run.seed + ui.run.duelIndex * 7919) >>> 0;
  ui.duel = createDuel(ui.run, seed);
  ui.screen = 'duel';
  ui.selectedCreature = -1;
  ui.targeting = false;
  ui.busy = false;
  ui.hint = null;
  ui.hintText = null;
  saveContinue();
  const foe = ui.duel.foe;
  banner(ui.run.duelIndex === 4 ? 'FINAL DUEL — VORATH!' : foe.title.split('·')[1]?.trim() || foe.name,
    { duration: 1600, y: 300 });
  sfx.roar();
}

function finishDuelIfOver() {
  if (!ui.duel || !ui.duel.over || endTimer) return;
  ui.busy = true;
  const won = ui.duel.phase === 'won';
  if (won) {
    banner('DUEL WON!', { color: '#ffe3a1', duration: 1700 });
    burst(950, 220, '#ffd166', 70, 0.42);
    sfx.victory();
  } else {
    banner('YOU FALL…', { color: '#ff9d8a', fill: 'rgba(40,8,16,0.92)', duration: 1700 });
    sfx.defeat();
  }
  endTimer = setTimeout(() => {
    endTimer = null;
    ui.busy = false;
    recordBest();
    if (!won) {
      clearContinue();
      ui.screen = 'defeat';
      return;
    }
    if (ui.run.duelIndex >= OPPONENTS.length - 1) {
      ui.ladderWins += 1;
      try { localStorage.setItem('emberwing-wins', String(ui.ladderWins)); } catch { /* ignore */ }
      clearContinue();
      ui.screen = 'victory';
      for (let i = 0; i < 5; i++) burst(240 + i * 200, 180, ['#ffd166', '#ff8a5c', '#a8fff2', '#b78cff', '#7ed491'][i], 34, 0.34);
      return;
    }
    ui.run.playerHp = Math.min(ui.run.maxHp, ui.duel.player.hp + 10);
    ui.run.duelIndex += 1;
    ui.rewardChoices = rewardChoices(ui.run, makeRng((ui.run.seed + ui.run.duelIndex * 104729) >>> 0));
    ui.screen = 'reward';
    saveContinue();
    sfx.reward();
  }, 1750);
}

function playHandCard(index) {
  const duel = ui.duel;
  if (!duel || ui.busy || duel.phase !== 'player' || duel.over) return;
  if (!canPlay(duel, 'player', index)) {
    sfx.denied();
    const def = CARDS[duel.player.hand[index]];
    ui.hintText = def && def.kind === 'creature' && duel.player.board.length >= 3
      ? 'Your board is full (3 creatures).' : 'Not enough Ember for that card.';
    ui.hintUntil = ui.time + 2600;
    return;
  }
  const cardId = duel.player.hand[index];
  const rect = handCardRect(index, duel.player.hand.length);
  flightAnim = { cardId, x0: rect.x + rect.w / 2, y0: rect.y + rect.h / 2, start: ui.time, dur: 420 };
  ui.hint = null;
  ui.hintText = null;
  sfx.playCard();
  playCard(duel, 'player', index);
  drainEvents();
  finishDuelIfOver();
}

function chooseCreature(index) {
  const duel = ui.duel;
  if (!duel || ui.busy || duel.phase !== 'player' || duel.over) return;
  const creature = duel.player.board[index];
  if (!creature) return;
  if (!creature.ready) {
    sfx.denied();
    ui.hintText = `${CARDS[creature.id].name} is resting — it can attack next turn.`;
    ui.hintUntil = ui.time + 2600;
    return;
  }
  ui.selectedCreature = index;
  ui.targeting = true;
  sfx.click();
}

function attackTarget(target) {
  const duel = ui.duel;
  if (!duel || ui.selectedCreature < 0) return;
  const ok = attackWith(duel, 'player', ui.selectedCreature, target);
  if (!ok) {
    sfx.denied();
    ui.hintText = 'A Taunt creature blocks you — attack it first.';
    ui.hintUntil = ui.time + 2800;
    return;
  }
  ui.selectedCreature = -1;
  ui.targeting = false;
  drainEvents();
  finishDuelIfOver();
}

function endTurn() {
  const duel = ui.duel;
  if (!duel || ui.busy || duel.phase !== 'player' || duel.over) return;
  ui.selectedCreature = -1;
  ui.targeting = false;
  ui.hint = null;
  ui.hintText = null;
  ui.busy = true;
  sfx.endTurn();
  beginEnemyTurn(duel);
  drainEvents();
  if (duel.over) { finishDuelIfOver(); return; }
  const step = () => {
    enemyTimer = null;
    if (!ui.duel || ui.screen !== 'duel') { ui.busy = false; return; }
    const action = nextEnemyAction(duel);
    if (!action || duel.over) {
      beginPlayerTurn(duel);
      drainEvents();
      ui.busy = false;
      finishDuelIfOver();
      return;
    }
    if (action.kind === 'play') {
      const cardId = duel.enemy.hand[action.handIndex];
      ui.flashCard = { cardId, caption: `${duel.foe.name.split(',')[0]} plays`, until: ui.time + 980 };
      sfx.playCard();
    }
    applyEnemyAction(duel, action);
    drainEvents();
    if (duel.over) { finishDuelIfOver(); return; }
    enemyTimer = setTimeout(step, 760);
  };
  enemyTimer = setTimeout(step, 720);
}

function showHint() {
  if (ui.screen !== 'duel' || !ui.duel) return;
  const move = suggestMove(ui.duel);
  if (!move) return;
  ui.hint = move;
  ui.hintText = move.why;
  ui.hintUntil = ui.time + 5200;
  sfx.click();
}

function dispatch(hit) {
  initAudio();
  const id = hit.id;
  if (ui.overlay === 'help' && id !== 'closeHelp' && id !== 'help') return;
  if (ui.overlay === 'pause' && !['resume', 'help', 'restart', 'quitTitle'].includes(id)) return;
  switch (id) {
    case 'start': sfx.click(); startRun(); break;
    case 'continue': {
      sfx.click();
      try {
        const saved = JSON.parse(localStorage.getItem('emberwing-continue'));
        startRun(saved && saved.deck ? saved : null);
      } catch { startRun(); }
      break;
    }
    case 'help': ui.overlay = ui.overlay === 'help' ? null : 'help'; sfx.click(); break;
    case 'closeHelp': ui.overlay = null; sfx.click(); break;
    case 'sound':
      ui.muted = !ui.muted;
      setMuted(ui.muted);
      if (!ui.muted) sfx.click();
      break;
    case 'pause': if (ui.screen === 'duel') { ui.overlay = 'pause'; sfx.click(); } break;
    case 'resume': ui.overlay = null; sfx.click(); break;
    case 'restart': ui.overlay = null; startRun(); break;
    case 'quitTitle': ui.overlay = null; ui.screen = 'title'; ui.hasContinue = !!localStorage.getItem('emberwing-continue'); sfx.click(); break;
    case 'hint': showHint(); break;
    case 'hand': playHandCard(hit.data); break;
    case 'boardPlayer': chooseCreature(hit.data); break;
    case 'boardEnemy': if (ui.targeting) attackTarget({ board: hit.data }); break;
    case 'enemyHero': if (ui.targeting) attackTarget({ hero: true }); break;
    case 'endTurn': endTurn(); break;
    case 'reward': {
      const cardId = ui.rewardChoices[hit.data];
      if (cardId) {
        ui.run.deck.push(cardId);
        banner(`${CARDS[cardId].name} joins your deck!`, { duration: 1200, y: 300 });
        sfx.reward();
      }
      startDuel();
      break;
    }
    case 'skipReward': sfx.click(); startDuel(); break;
    case 'playAgain': sfx.click(); startRun(); break;
    default: break;
  }
}

function hitAt(mx, my) {
  for (let i = ui.hits.length - 1; i >= 0; i--) {
    const hit = ui.hits[i];
    if (mx >= hit.x && mx <= hit.x + hit.w && my >= hit.y && my <= hit.y + hit.h) return hit;
  }
  return null;
}

function canvasPos(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (W / rect.width),
    y: (event.clientY - rect.top) * (H / rect.height),
  };
}

canvas.addEventListener('mousemove', (event) => {
  const pos = canvasPos(event);
  const hit = hitAt(pos.x, pos.y);
  const changed = JSON.stringify(hit && { id: hit.id, data: hit.data }) !== JSON.stringify(ui.hover && { id: ui.hover.id, data: ui.hover.data });
  ui.hover = hit;
  canvas.style.cursor = hit ? 'pointer' : 'default';
  if (changed && hit && hit.id === 'hand') sfx.hover();
});
canvas.addEventListener('click', (event) => {
  const pos = canvasPos(event);
  const hit = hitAt(pos.x, pos.y);
  if (hit) dispatch(hit);
  else if (ui.targeting) { ui.targeting = false; ui.selectedCreature = -1; }
});

window.addEventListener('keydown', (event) => {
  const key = event.key;
  initAudio();
  if (key === 'h' || key === 'H') { ui.overlay = ui.overlay === 'help' ? null : 'help'; return; }
  if (key === 'm' || key === 'M') { ui.muted = !ui.muted; setMuted(ui.muted); return; }
  if (ui.overlay === 'help') { if (key === 'Escape' || key === 'Enter') ui.overlay = null; return; }
  if (key === 'p' || key === 'P') {
    if (ui.screen === 'duel') ui.overlay = ui.overlay === 'pause' ? null : 'pause';
    return;
  }
  if (ui.overlay === 'pause') {
    if (key === 'Escape') ui.overlay = null;
    if (key === 'r' || key === 'R') { ui.overlay = null; startRun(); }
    return;
  }
  if (key === 'Escape' && ui.targeting) { ui.targeting = false; ui.selectedCreature = -1; return; }
  if (ui.screen === 'title' && (key === 'Enter' || key === ' ')) { event.preventDefault(); startRun(); return; }
  if ((ui.screen === 'victory' || ui.screen === 'defeat') && (key === 'r' || key === 'R' || key === 'Enter')) { startRun(); return; }
  if (ui.screen === 'reward' && ['1', '2', '3'].includes(key)) {
    dispatch({ id: 'reward', data: Number(key) - 1 });
    return;
  }
  if (ui.screen !== 'duel' || !ui.duel) return;
  if (key >= '1' && key <= '7') { playHandCard(Number(key) - 1); return; }
  if (key === ' ' || key === 'Enter') { event.preventDefault(); endTurn(); return; }
  if (key === 'ArrowLeft' || key === 'ArrowRight') {
    const count = ui.duel.player.hand.length;
    if (count === 0) return;
    const current = ui.hover && ui.hover.id === 'hand' ? ui.hover.data : -1;
    const next = (current + (key === 'ArrowRight' ? 1 : -1) + count) % count;
    ui.hover = { id: 'hand', data: next };
    sfx.hover();
  }
});

// --- Deterministic shot scenes --------------------------------------------
// Real game state, sculpted to the moment worth showing: the cover is a
// mid-duel against the final dragon with a Resonance landing.

function setupShot(name) {
  ui.time = 1400;
  ui.best = 2480;
  if (name === 'title') {
    ui.screen = 'title';
    ui.hasContinue = false;
    return;
  }
  if (name === 'victory' || name === 'defeat') {
    ui.run = createRun(shotSeed);
    ui.run.duelIndex = name === 'victory' ? 4 : 3;
    ui.run.wins = name === 'victory' ? 5 : 3;
    ui.run.score = name === 'victory' ? 2640 : 1180;
    ui.run.damageDealt = name === 'victory' ? 196 : 121;
    ui.run.cardsPlayed = name === 'victory' ? 47 : 33;
    ui.screen = name;
    if (name === 'victory') {
      const colors = ['#ffd166', '#ff8a5c', '#a8fff2', '#b78cff', '#7ed491'];
      for (let i = 0; i < 90; i++) {
        ui.particles.push({
          x: 120 + (i * 137) % 1040, y: 60 + (i * 89) % 380,
          vx: 0, vy: 0, r: 2.4 + (i % 4), color: colors[i % 5], life: 1,
        });
      }
    }
    return;
  }
  // Cover: final duel, turn 6, Resonance just triggered.
  ui.run = createRun(shotSeed);
  ui.run.duelIndex = 4;
  ui.run.score = 1730;
  ui.run.wins = 4;
  ui.run.playerHp = 26;
  const duel = createDuel(ui.run, 424242);
  duel.turn = 6;
  duel.player.hp = 26;
  duel.player.shield = 6;
  duel.player.ember = 4;
  duel.player.maxEmber = 5;
  duel.player.hand = ['inferno', 'sky_serpent', 'stone_guard', 'starfall', 'phoenix'];
  duel.player.deck = ['ember_bolt', 'gust_blade', 'kindle', 'foresight', 'zephyr_ward', 'spring_mend', 'astral_owl', 'granite_golem', 'ember_bolt'];
  duel.player.discard = ['gust_blade', 'ember_bolt', 'kindle'];
  duel.player.board = [
    { id: 'granite_golem', atk: 2, hp: 5, maxHp: 7, swift: false, taunt: true, ready: true },
    { id: 'astral_owl', atk: 2, hp: 3, maxHp: 3, swift: false, taunt: false, ready: true },
  ];
  duel.enemy.hp = 34;
  duel.enemy.burn = 2;
  duel.enemy.hand = ['cyclone', 'zephyr_ward', 'astral_owl', 'bulwark'];
  duel.enemy.board = [
    { id: 'phoenix', atk: 4, hp: 2, maxHp: 3, swift: false, taunt: false, ready: true },
    { id: 'sky_serpent', atk: 3, hp: 2, maxHp: 2, swift: true, taunt: false, ready: true },
  ];
  duel.suitsPlayed = { 'player:ember': 2, 'player:gale': 1 };
  duel.log = [
    'You play Ember Bolt. VORATH is Burning 2.',
    'Ash Phoenix falls from the sky.',
    'Turn 6. Intent: Summoning — race it down.',
  ];
  duel.intent = computeIntent(duel);
  ui.duel = duel;
  ui.screen = 'duel';
  ui.banner = { text: 'EMBER RESONANCE +3', color: '#ffc46b', fill: 'rgba(56,20,10,0.92)', duration: 4000, x: 302, y: 432, size: 32, until: ui.time + 3600 };
  ui.floaters.push({ text: '-9', x: 824, y: 84, color: '#ffd166', size: 46, life: 1, vy: 0 });
  ui.floaters.push({ text: '🔥 Burn 2', x: 1062, y: 150, color: '#ff9d5c', size: 25, life: 1, vy: 0 });
  const colors = ['#ffb35c', '#ff7a2f', '#ffc46b'];
  for (let i = 0; i < 34; i++) {
    const ang = (i / 34) * Math.PI * 2;
    ui.particles.push({
      x: 302 + Math.cos(ang) * (120 + (i % 5) * 34), y: 432 + Math.sin(ang) * (36 + (i % 4) * 16),
      vx: 0, vy: 0, r: 2.2 + (i % 3), color: colors[i % 3], life: 0.95,
    });
  }
  for (let i = 0; i < 20; i++) {
    const ang = (i / 20) * Math.PI * 2;
    ui.particles.push({
      x: 950 + Math.cos(ang) * (40 + (i % 4) * 22), y: 205 + Math.sin(ang) * (30 + (i % 3) * 18),
      vx: 0, vy: 0, r: 2.4 + (i % 3), color: colors[i % 3], life: 0.95,
    });
  }
}

if (shotMode) setupShot(shotMode);

// --- Main loop --------------------------------------------------------------

let lastFrame = performance.now();
function frame(now) {
  const dt = Math.min(50, now - lastFrame);
  lastFrame = now;
  if (!shotMode) ui.time = now;
  // Particles and floaters.
  for (const p of ui.particles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 0.00012 * dt;
    if (!shotMode) p.life -= dt / 900;
  }
  ui.particles = ui.particles.filter((p) => p.life > 0);
  for (const f of ui.floaters) {
    f.y += f.vy * dt;
    if (!shotMode) f.life -= dt / 1250;
  }
  ui.floaters = ui.floaters.filter((f) => f.life > 0);
  ui.vignette = Math.max(0, ui.vignette - dt / 1400);
  if (ui.hintUntil && ui.time > ui.hintUntil) { ui.hintText = null; ui.hint = null; ui.hintUntil = 0; }
  if (flightAnim) {
    const k = Math.min(1, (ui.time - flightAnim.start) / flightAnim.dur);
    const ease = 1 - Math.pow(1 - k, 3);
    ui.flight = {
      cardId: flightAnim.cardId,
      x: flightAnim.x0 + (640 - flightAnim.x0) * ease,
      y: flightAnim.y0 + (330 - flightAnim.y0) * ease - Math.sin(k * Math.PI) * 60,
      scale: 1 - k * 0.35,
      rotate: Math.sin(k * Math.PI) * 0.14,
    };
    if (k >= 1) { flightAnim = null; ui.flight = null; }
  }
  ctx.save();
  if (ui.shakeUntil > ui.time && !shotMode) {
    const mag = (ui.shakeUntil - ui.time) / 260 * 7;
    ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
  }
  drawGame(ctx, ui);
  ctx.restore();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// A small handle for automated play-testing; harmless in normal play.
window.__emberwing = { ui, dispatch, playHandCard, endTurn, startRun };
