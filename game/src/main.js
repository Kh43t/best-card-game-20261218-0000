// TIDEBOUND — Duel of the Sunken Court. Game controller: screens, input,
// animation sequencing for card plays and enemy turns, run progression.

import { cardById, SUITS } from './cards.js';
import {
  newRun, startBattle, playCard, endTurn, rewardChoices, battleRewards,
  saveRun, loadRun, clearSavedRun, bestScore, recordBest, CHAMPIONS,
} from './engine.js';
import {
  $, show, hide, showOnlyScreen, renderBattle, renderTitle, renderReward,
  renderEnd, renderRunNodes, floater, burst, banner, toast, shakePortrait,
  startAbyss, HELP_HTML, PAUSE_HTML,
} from './render.js';
import { sfx, setMuted, muted, startPad } from './audio.js';

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let run = null;
let screen = 'title';
let selected = -1;
let busy = false;
let overlayMode = null;
let pendingRewards = null;
let pendingChoices = [];

function fitStage() {
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
  $('stage').style.transform = `scale(${scale})`;
}
window.addEventListener('resize', fitStage);

function showcase() {
  return ['abyssal-maw', 'comet-fall', 'kraken-grasp'].map(cardById);
}
function goTitle() {
  screen = 'title';
  showOnlyScreen('title-screen');
  renderTitle(bestScore(), !!loadRun(), showcase());
}
function beginRun(fresh) {
  run = fresh || newRun();
  screen = 'battle';
  showOnlyScreen('battle');
  startBattle(run);
  saveRun(run);
  renderBattle(run, selected);
  banner(`BATTLE ${run.battleIndex + 1}`);
  toast(`${CHAMPIONS[run.battleIndex].name} — ${CHAMPIONS[run.battleIndex].title}`);
  sfx.tideTurn(run.battle.tide === 'flow');
}

async function animateEvents(events, cardSuit) {
  for (const ev of events) {
    if (ev.kind === 'enemy-damage') {
      shakePortrait('enemy-portrait', 'hurt', 420);
      floater(640 + (Math.random() * 90 - 45), 210, ev.amount > 0 ? `-${ev.amount}` : 'BLOCKED',
        ev.amount >= 14 ? 'big' : 'dmg');
      burst(640, 220, SUITS[cardSuit || 'tide'].hue, ev.amount >= 14 ? 26 : 15);
      sfx.hit(ev.amount >= 14);
      renderBattle(run, selected);
      await wait(340);
    } else if (ev.kind === 'hero-damage') {
      shakePortrait('hero-portrait', 'hurt', 420);
      floater(150, 420, ev.amount > 0 ? `-${ev.amount}` : 'BLOCKED', 'hurt');
      burst(150, 440, '#ff5d5d', ev.heavy ? 24 : 13);
      sfx.hurt();
      renderBattle(run, selected);
      await wait(360);
    } else if (ev.kind === 'burn-tick') {
      floater(640, 180, `🔥 -${ev.amount}`, 'dmg');
      burst(640, 200, '#ff7a3c', 14);
      sfx.hit(false);
      renderBattle(run, selected);
      await wait(380);
    } else if (ev.kind === 'hero-block') {
      floater(150, 400, `🛡 +${ev.amount}`, 'good');
      sfx.block();
    } else if (ev.kind === 'enemy-block') {
      floater(640, 250, `🛡 +${ev.amount}`, 'info');
      sfx.block();
    } else if (ev.kind === 'heal') {
      floater(150, 390, `✚ +${ev.amount}`, 'good');
      burst(150, 430, '#8dff9a', 12);
      sfx.heal();
    } else if (ev.kind === 'enemy-heal') {
      floater(640, 240, `✚ +${ev.amount}`, 'good');
      sfx.heal();
    } else if (ev.kind === 'status') {
      floater(640, 300, ev.text, 'info');
      await wait(200);
    } else if (ev.kind === 'resonance') {
      floater(640, 430, `♪ RESONANCE — draw ${ev.drawn}`, 'good');
      burst(640, 470, SUITS[ev.suit].hue, 20);
      sfx.resonance();
      await wait(300);
    } else if (ev.kind === 'draw') {
      sfx.draw();
    } else if (ev.kind === 'enemy-move') {
      shakePortrait('enemy-portrait', 'attacking', 580);
      sfx.enemyMove();
      await wait(430);
    } else if (ev.kind === 'tide-turn') {
      banner(ev.tide === 'flow' ? '≋ FLOW' : '▲ EBB');
      sfx.tideTurn(ev.tide === 'flow');
      renderBattle(run, selected);
      await wait(520);
    }
  }
  renderBattle(run, selected);
}

async function tryPlay(index) {
  if (busy || screen !== 'battle' || !run || run.battle.over) return;
  const cardId = run.battle.hand[index];
  if (!cardId) return;
  const card = cardById(cardId);
  if (card.cost > run.battle.energy) {
    toast(`Not enough Energy — ${card.name} costs ${card.cost} ◆`);
    sfx.denied();
    return;
  }
  busy = true;
  const el = document.querySelector(`#hand .card[data-index="${index}"]`);
  if (el) el.classList.add('playing');
  sfx.playCard(card.suit);
  await wait(300);
  const events = playCard(run, index);
  selected = -1;
  renderBattle(run, selected);
  if (events) await animateEvents(events, card.suit);
  busy = false;
  if (run.battle.over) await finishBattle();
}

async function tryEndTurn() {
  if (busy || screen !== 'battle' || !run || run.battle.over) return;
  busy = true;
  selected = -1;
  sfx.click();
  const events = endTurn(run);
  renderBattle(run, selected);
  await animateEvents(events, null);
  busy = false;
  if (run.battle.over) await finishBattle();
}

async function finishBattle() {
  const b = run.battle;
  if (b.won) {
    run.battlesWon++;
    pendingRewards = battleRewards(run);
    run.pearls += pendingRewards.pearls;
    run.score += pendingRewards.score;
    shakePortrait('enemy-portrait', 'dying', 1150);
    burst(640, 230, '#f2c14e', 42);
    floater(640, 190, 'CHAMPION FELLED!', 'big');
    sfx.victory();
    await wait(1250);
    if (run.battleIndex >= CHAMPIONS.length - 1) {
      run.score += run.heroHp * 12 + run.pearls * 2;
      endRun(true);
      return;
    }
    run.heroHp = Math.min(run.heroMaxHp, run.heroHp + pendingRewards.heal);
    pendingChoices = rewardChoices(run);
    screen = 'reward';
    showOnlyScreen('reward-screen');
    renderReward(run, pendingChoices, pendingRewards);
    sfx.reward();
  } else {
    shakePortrait('hero-portrait', 'hurt', 900);
    floater(640, 320, 'THE LANTERN GOES DARK…', 'hurt');
    sfx.defeat();
    await wait(1300);
    endRun(false);
  }
}

function endRun(won) {
  screen = 'end';
  const best = recordBest(run.score);
  clearSavedRun();
  showOnlyScreen('end-screen');
  renderEnd(run, won, best);
  if (won) burst(640, 300, '#f2c14e', 50);
}

function claimReward(index) {
  if (screen !== 'reward') return;
  if (index >= 0 && pendingChoices[index]) {
    const card = cardById(pendingChoices[index]);
    run.deck.push(card.id);
    toast(`${card.name} joins your deck (${run.deck.length} cards)`);
  } else {
    run.pearls += 15;
    toast('+15 pearls');
  }
  sfx.reward();
  run.battleIndex++;
  saveRun(run);
  screen = 'battle';
  showOnlyScreen('battle');
  startBattle(run);
  renderBattle(run, selected);
  banner(run.battle.champ.boss ? '♛ FINAL DUEL' : `BATTLE ${run.battleIndex + 1}`);
  setTimeout(() => toast(`${CHAMPIONS[run.battleIndex].name} — ${CHAMPIONS[run.battleIndex].title}`), 650);
}

function openOverlay(mode) {
  overlayMode = mode;
  $('overlay-title').textContent = mode === 'help' ? 'How to Play' : 'Paused';
  $('overlay-body').innerHTML = mode === 'help' ? HELP_HTML : PAUSE_HTML;
  show('overlay');
  const quit = $('btn-quit-title');
  if (quit) quit.addEventListener('click', () => { closeOverlay(); goTitle(); });
}
function closeOverlay() { overlayMode = null; hide('overlay'); }

function toggleMute() {
  const now = setMuted(!muted);
  $('btn-mute').classList.toggle('off', now);
  toast(now ? 'Sound off' : 'Sound on ♪');
}

// ---------- deterministic screenshot staging (?shot=cover|title|reward|victory) ----------
function stageShot(kind) {
  if (kind === 'title') { goTitle(); return; }
  run = newRun(20261218);
  if (kind === 'cover') {
    run.battleIndex = 2; run.heroHp = 47; run.score = 1240; run.pearls = 63;
    run.deck = [...run.deck, 'magma-surge', 'riptide', 'coral-bulwark', 'constellation'];
    screen = 'battle';
    showOnlyScreen('battle');
    startBattle(run);
    const b = run.battle;
    b.turn = 3; b.tide = 'ebb'; b.enemyHp = 52; b.enemyBurn = 3; b.enemyChill = 1;
    b.heroBlock = 8; b.heroStrength = 1; b.energy = 3; b.moveIndex = 3;
    b.hand = ['magma-surge', 'ember-jab', 'shell-guard', 'thorn-volley', 'comet-fall', 'lantern-glow'];
    b.discard = ['tide-lash', 'star-spark', 'kelp-wrap'];
    b.log = ['Old Man Reef guards (+13 Block).', 'Burn sears Old Man Reef for 3.',
      'The tide EBBS — Ember cards +2.', 'Resonance! ember echoes — draw 1.'];
    b.resonanceDone = true;
    renderBattle(run, 3);
    const stageHit = () => {
      for (const [x, y, text, cls] of [[606, 182, '-15', 'big'], [718, 246, '🔥 Burn 3', 'info']]) {
        const el = document.createElement('div');
        el.className = `floater ${cls}`;
        el.textContent = text;
        el.style.left = `${x}px`;
        el.style.top = `${y}px`;
        el.style.animation = 'none';
        el.style.opacity = '1';
        document.getElementById('floaters').appendChild(el);
      }
      burst(640, 216, '#ff7a3c', 20);
    };
    stageHit();
    setInterval(() => burst(640, 216, '#ff7a3c', 14), 900);
  } else if (kind === 'reward') {
    run.battleIndex = 1; run.heroHp = 44; run.score = 980; run.pearls = 81;
    pendingRewards = { pearls: 27, heal: 8, score: 520 };
    pendingChoices = ['abyssal-maw', 'constellation', 'thorn-queen'];
    screen = 'reward';
    showOnlyScreen('reward-screen');
    renderReward(run, pendingChoices, pendingRewards);
  } else if (kind === 'victory') {
    run.battleIndex = 4; run.heroHp = 31; run.score = 3840; run.pearls = 142;
    run.battlesWon = 5; run.biggestHit = 28; run.cardsPlayed = 47;
    screen = 'end';
    showOnlyScreen('end-screen');
    renderEnd(run, true, Math.max(bestScore(), run.score));
  } else if (kind === 'defeat') {
    run.battleIndex = 3; run.score = 1610; run.battlesWon = 3; run.biggestHit = 19;
    screen = 'end';
    showOnlyScreen('end-screen');
    renderEnd(run, false, bestScore());
  }
}

// ---------- wiring ----------
function init() {
  fitStage();
  startAbyss($('abyss'));
  const params = new URLSearchParams(location.search);
  const shot = params.get('shot');
  if (shot) stageShot(shot); else goTitle();

  document.addEventListener('pointerdown', () => { sfx.unlock(); startPad(); }, { once: true });
  $('btn-new-run').addEventListener('click', () => { sfx.unlock(); startPad(); sfx.click(); beginRun(null); });
  $('btn-continue').addEventListener('click', () => {
    sfx.unlock(); startPad();
    const saved = loadRun();
    if (saved) beginRun(saved); else beginRun(null);
  });
  $('btn-how').addEventListener('click', () => openOverlay('help'));
  $('btn-help').addEventListener('click', () => openOverlay('help'));
  $('btn-mute').addEventListener('click', toggleMute);
  $('btn-pause').addEventListener('click', () => openOverlay('pause'));
  $('btn-overlay-close').addEventListener('click', closeOverlay);
  $('overlay').addEventListener('click', (e) => { if (e.target === $('overlay')) closeOverlay(); });
  $('btn-end-turn').addEventListener('click', tryEndTurn);
  $('btn-skip-reward').addEventListener('click', () => claimReward(-1));
  $('btn-again').addEventListener('click', () => beginRun(null));
  $('btn-to-title').addEventListener('click', goTitle);
  $('hand').addEventListener('click', (e) => {
    const el = e.target.closest('.card');
    if (el) tryPlay(Number(el.dataset.index));
  });
  $('reward-cards').addEventListener('click', (e) => {
    const el = e.target.closest('[data-reward]');
    if (el) claimReward(Number(el.dataset.reward));
  });

  document.addEventListener('keydown', (e) => {
    const key = e.key.toLowerCase();
    if (key === 'm') { toggleMute(); return; }
    if (key === 'h') { overlayMode === 'help' ? closeOverlay() : openOverlay('help'); return; }
    if (key === 'escape') {
      if (overlayMode) closeOverlay();
      else if (screen === 'battle') openOverlay('pause');
      return;
    }
    if (overlayMode) return;
    if (screen === 'title' && (key === 'enter' || key === ' ')) { e.preventDefault(); beginRun(null); return; }
    if (screen === 'end' && key === 'enter') { beginRun(null); return; }
    if (screen === 'reward' && ['1', '2', '3'].includes(key)) { claimReward(Number(key) - 1); return; }
    if (screen !== 'battle' || busy) return;
    if (key === ' ') { e.preventDefault(); tryEndTurn(); return; }
    if (/^[1-8]$/.test(key)) { tryPlay(Number(key) - 1); return; }
    if (key === 'arrowright' || key === 'arrowleft') {
      const n = run.battle.hand.length;
      if (!n) return;
      selected = selected < 0 ? 0
        : (selected + (key === 'arrowright' ? 1 : -1) + n) % n;
      renderBattle(run, selected);
      sfx.click();
      return;
    }
    if (key === 'enter' && selected >= 0) tryPlay(selected);
  });
}

init();
