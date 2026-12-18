// Rendering for TIDEBOUND: DOM battle scene, canvas abyss backdrop with
// god-rays, rising bubbles and drifting plankton, damage floaters, bursts.

import { SUITS, cardHtml, cardById } from './cards.js';
import { CHAMPIONS, championPortrait, heroPortrait, courtBackdrop } from './enemies.js';
import { currentIntent, intentLabel, cardBoost, canPlay } from './engine.js';

export const $ = (id) => document.getElementById(id);
const INTENT_ICONS = { attack: '⚔', heavy: '☠', guard: '🛡', charge: '▲', curse: '✦', heal: '✚' };

export function show(id) { $(id).classList.remove('hidden'); }
export function hide(id) { $(id).classList.add('hidden'); }
export function showOnlyScreen(id) {
  for (const s of ['title-screen', 'reward-screen', 'end-screen', 'battle']) hide(s);
  if (id) show(id);
  if (id === 'battle' || id === 'reward-screen') show('ribbon'); else hide('ribbon');
}

export function renderRunNodes(run) {
  $('run-nodes').innerHTML = CHAMPIONS.map((c, i) => {
    const cls = i < run.battleIndex ? 'done' : i === run.battleIndex ? 'now' : '';
    const boss = c.boss ? ' boss' : '';
    const glyph = i < run.battleIndex ? '✓' : c.boss ? '♛' : String(i + 1);
    const short = c.name.replace('Ser ', '').replace('Madame ', '').replace('Old Man ', '')
      .replace('Captain ', '').replace('Queen ', '');
    return `<div class="run-node ${cls}${boss}"><div class="orb"><span>${glyph}</span></div><label>${short}</label></div>`;
  }).join('');
  $('score-chip').textContent = `★ ${run.score}`;
  $('gold-chip').textContent = `● ${run.pearls}`;
}

function chipsHtml(list) {
  return list.filter(Boolean).map(([cls, text]) => `<span class="chip ${cls}">${text}</span>`).join('');
}

export function renderBattle(run, selected = -1) {
  const b = run.battle;
  if (!b) return;
  renderRunNodes(run);
  $('enemy-portrait').innerHTML = championPortrait(b.champ);
  $('enemy-name').textContent = b.champ.name;
  $('enemy-title').textContent = b.champ.title + (b.champ.boss ? ' · FINAL DUEL' : ` · Battle ${run.battleIndex + 1} of 5`);
  $('enemy-hp-fill').style.width = `${(100 * b.enemyHp) / b.enemyMaxHp}%`;
  $('enemy-hp-text').textContent = `♥ ${b.enemyHp} / ${b.enemyMaxHp}`;
  $('enemy-chips').innerHTML = chipsHtml([
    b.enemyBlock > 0 && ['block', `🛡 Block ${b.enemyBlock}`],
    b.enemyBurn > 0 && ['burn', `🔥 Burn ${b.enemyBurn}`],
    b.enemyChill > 0 && ['chill', `❄ Chill ${b.enemyChill}`],
    b.enemyWeak > 0 && ['weak', `✦ Weak ${b.enemyWeak}`],
    b.enemyStrength > 0 && ['strength', `▲ Strength +${b.enemyStrength}`],
  ]);
  const move = currentIntent(b);
  $('intent-icon').textContent = INTENT_ICONS[move.kind] || '⚔';
  $('intent-text').textContent = intentLabel(b);
  $('intent-bubble').classList.toggle('danger',
    (move.kind === 'heavy') || (move.kind === 'attack' && (move.dmg + b.enemyStrength) >= 12));

  const flow = b.tide === 'flow';
  $('tide-label').textContent = flow ? 'FLOW' : 'EBB';
  $('tide-label').className = flow ? 'flow' : 'ebb';
  $('tide-effect').textContent = flow ? '≋ Tide cards +2' : '▲ Ember cards +2';
  $('tide-next').textContent = flow ? 'next round: EBB' : 'next round: FLOW';
  $('tide-needle').style.transform = `translateY(-100%) rotate(${flow ? -90 : 90}deg)`;
  $('tide-core').textContent = flow ? '≋' : '▲';

  $('hero-portrait').innerHTML = heroPortrait();
  $('hero-hp-fill').style.width = `${(100 * run.heroHp) / run.heroMaxHp}%`;
  $('hero-hp-text').textContent = `♥ ${run.heroHp} / ${run.heroMaxHp}`;
  $('hero-chips').innerHTML = chipsHtml([
    b.heroBlock > 0 && ['block', `🛡 Block ${b.heroBlock}`],
    b.heroStrength > 0 && ['strength', `▲ Strength +${b.heroStrength}`],
    b.heroWeak > 0 && ['weak', `✦ Weak ${b.heroWeak}`],
    b.resonanceDone && ['strength', '♪ Resonance spent'],
  ]);
  const maxOrbs = Math.max(3, b.energy);
  $('energy-orbs').innerHTML = Array.from({ length: maxOrbs }, (_, i) =>
    `<span class="energy-orb${i < b.energy ? '' : ' spent'}">${i < b.energy ? '◆' : '◇'}</span>`).join('')
    + `<span id="energy-label">ENERGY ${b.energy}</span>`;

  $('draw-count').textContent = b.drawPile.length;
  $('discard-count').textContent = b.discard.length;
  $('battle-log').innerHTML = b.log.slice(-3).map((line) => `<div>${line}</div>`).join('');
  $('btn-end-turn').disabled = b.over;

  const hand = $('hand');
  const n = b.hand.length;
  hand.innerHTML = b.hand.map((id, i) => {
    const card = cardById(id);
    const mid = (n - 1) / 2;
    const rot = (i - mid) * 4.2;
    const lift = Math.abs(i - mid) * 7;
    const playable = canPlay(run, card);
    return `<button class="card suit-${card.suit} rarity-${card.rarity}${playable ? '' : ' unplayable'}${i === selected ? ' selected' : ''}"
      data-index="${i}" role="option" aria-label="${card.name}, cost ${card.cost}"
      style="transform: rotate(${rot}deg) translateY(${lift}px); animation-delay:${i * 70}ms">
      ${cardHtml(card, { boost: cardBoost(b, card), key: i + 1 })}</button>`;
  }).join('');
}

export function floater(x, y, text, cls = 'dmg') {
  const el = document.createElement('div');
  el.className = `floater ${cls}`;
  el.textContent = text;
  el.style.left = `${x}px`;
  el.style.top = `${y}px`;
  $('floaters').appendChild(el);
  setTimeout(() => el.remove(), 1300);
}
export function burst(x, y, colour, count = 16) {
  const layer = $('burst-layer');
  for (let i = 0; i < count; i++) {
    const dot = document.createElement('div');
    dot.className = 'burst-dot';
    const angle = (i / count) * Math.PI * 2 + Math.random() * 0.5;
    const dist = 46 + Math.random() * 96;
    dot.style.left = `${x}px`; dot.style.top = `${y}px`;
    dot.style.background = colour;
    dot.style.setProperty('--dx', `${Math.cos(angle) * dist}px`);
    dot.style.setProperty('--dy', `${Math.sin(angle) * dist - 34}px`);
    layer.appendChild(dot);
    setTimeout(() => dot.remove(), 780);
  }
}
export function banner(text) {
  const el = $('turn-banner');
  el.textContent = text;
  el.classList.remove('hidden');
  el.style.animation = 'none';
  void el.offsetWidth;
  el.style.animation = '';
  setTimeout(() => el.classList.add('hidden'), 1180);
}
export function toast(text) {
  const el = $('toast');
  el.textContent = text;
  el.classList.remove('hidden');
  el.style.animation = 'none';
  void el.offsetWidth;
  el.style.animation = '';
  setTimeout(() => el.classList.add('hidden'), 2250);
}
export function shakePortrait(id, cls, ms = 600) {
  const el = $(id);
  el.classList.remove(cls);
  void el.offsetWidth;
  el.classList.add(cls);
  setTimeout(() => el.classList.remove(cls), ms);
}

// ---------- abyss canvas backdrop ----------
export function startAbyss(canvas) {
  const ctx = canvas.getContext('2d');
  const bubbles = Array.from({ length: 64 }, () => ({
    x: Math.random() * 1280, y: Math.random() * 720,
    r: 1 + Math.random() * 4.6, v: 0.14 + Math.random() * 0.5, w: Math.random() * 6.28,
  }));
  const motes = Array.from({ length: 90 }, () => ({
    x: Math.random() * 1280, y: Math.random() * 720, r: 0.7 + Math.random() * 1.7,
    vx: -0.05 + Math.random() * 0.1, vy: -0.03 + Math.random() * 0.06,
  }));
  const kelp = [70, 210, 1080, 1210].map((x, i) => ({ x, h: 190 + i * 36, phase: i * 1.7 }));
  let t = 0;
  function frame() {
    t += 0.016;
    ctx.clearRect(0, 0, 1280, 720);
    // god-rays
    for (let i = 0; i < 5; i++) {
      const x = 130 + i * 270 + Math.sin(t * 0.24 + i * 1.9) * 42;
      const grad = ctx.createLinearGradient(x, 0, x + 190, 720);
      grad.addColorStop(0, 'rgba(140,235,250,0.13)');
      grad.addColorStop(1, 'rgba(140,235,250,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(x, -10); ctx.lineTo(x + 96, -10);
      ctx.lineTo(x + 290, 730); ctx.lineTo(x + 40, 730);
      ctx.closePath(); ctx.fill();
    }
    // distant court arches
    ctx.fillStyle = 'rgba(4,34,46,0.5)';
    for (const x of [60, 330, 600, 870, 1140]) {
      ctx.beginPath();
      ctx.moveTo(x, 720); ctx.lineTo(x, 330);
      ctx.quadraticCurveTo(x + 62, 228, x + 124, 330);
      ctx.lineTo(x + 124, 720); ctx.lineTo(x + 96, 720);
      ctx.lineTo(x + 96, 356);
      ctx.quadraticCurveTo(x + 62, 282, x + 28, 356);
      ctx.lineTo(x + 28, 720); ctx.closePath(); ctx.fill();
    }
    // swaying kelp silhouettes
    ctx.strokeStyle = 'rgba(10,74,62,0.75)';
    ctx.lineCap = 'round';
    for (const k of kelp) {
      ctx.lineWidth = 13;
      ctx.beginPath();
      ctx.moveTo(k.x, 726);
      ctx.bezierCurveTo(k.x - 26, 726 - k.h * 0.4,
        k.x + Math.sin(t * 0.8 + k.phase) * 30, 726 - k.h * 0.75,
        k.x + Math.sin(t * 0.8 + k.phase + 1) * 42, 726 - k.h);
      ctx.stroke();
    }
    // sandy court floor glow
    const floor = ctx.createRadialGradient(640, 780, 40, 640, 780, 640);
    floor.addColorStop(0, 'rgba(242,193,78,0.15)');
    floor.addColorStop(1, 'rgba(242,193,78,0)');
    ctx.fillStyle = floor;
    ctx.fillRect(0, 140, 1280, 580);
    // plankton motes + bubbles
    ctx.fillStyle = 'rgba(220,250,255,0.5)';
    for (const m of motes) {
      m.x += m.vx; m.y += m.vy;
      if (m.x < 0) m.x = 1280; if (m.x > 1280) m.x = 0;
      if (m.y < 0) m.y = 720; if (m.y > 720) m.y = 0;
      ctx.beginPath(); ctx.arc(m.x, m.y, m.r, 0, 6.29); ctx.fill();
    }
    ctx.strokeStyle = 'rgba(200,245,255,0.55)';
    ctx.lineWidth = 1.3;
    for (const b of bubbles) {
      b.y -= b.v; b.w += 0.03;
      if (b.y < -8) { b.y = 728; b.x = Math.random() * 1280; }
      ctx.beginPath();
      ctx.arc(b.x + Math.sin(b.w) * 5, b.y, b.r, 0, 6.29);
      ctx.stroke();
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

export function renderTitle(best, hasContinue, showcaseCards) {
  $('title-art').innerHTML = courtBackdrop('title');
  $('best-score').textContent = `Best score ★ ${best}`;
  $('btn-continue').classList.toggle('hidden', !hasContinue);
  $('title-cards').innerHTML = showcaseCards.map((card, i) =>
    `<div class="card suit-${card.suit} rarity-${card.rarity}" style="transform: rotate(${(i - 1) * 9}deg) translateY(${Math.abs(i - 1) * 16}px)">
      ${cardHtml(card)}</div>`).join('');
}

export function renderReward(run, choices, rewards) {
  renderRunNodes(run);
  const champ = CHAMPIONS[run.battleIndex];
  $('reward-eyebrow').textContent = `${champ.name.toUpperCase()} FELLED · +${rewards.pearls} PEARLS`;
  $('reward-title').textContent = 'Claim a card from the wreck';
  $('reward-sub').textContent = run.battleIndex + 1 < CHAMPIONS.length
    ? `Next: ${CHAMPIONS[run.battleIndex + 1].name}, ${CHAMPIONS[run.battleIndex + 1].title}. One card joins your deck.`
    : 'One card joins your deck.';
  $('reward-heal').textContent = rewards.heal ? `✚ The court’s mercy restores ${rewards.heal} HP` : '';
  $('reward-cards').innerHTML = choices.map((id, i) => {
    const card = cardById(id);
    return `<button class="card suit-${card.suit} rarity-${card.rarity}" data-reward="${i}"
      aria-label="Take ${card.name}">${cardHtml(card, { key: i + 1 })}</button>`;
  }).join('');
}

export function renderEnd(run, won, best) {
  $('end-art').innerHTML = courtBackdrop(won ? 'victory' : 'defeat');
  $('end-eyebrow').textContent = won ? 'THE COURT FALLS SILENT' : 'THE LANTERN GOES DARK';
  $('end-title').textContent = won ? '♛ VICTORY' : 'DEFEATED';
  $('end-sub').textContent = won
    ? 'Queen Pelagia bows to the little lantern. The Sunken Court is yours — the tide turns for you now.'
    : `${CHAMPIONS[run.battleIndex].name} keeps the gate. The court will wait for your next descent.`;
  $('end-stats').innerHTML = [
    [`★ ${run.score}`, 'Final score'],
    [`${run.battlesWon} / 5`, 'Champions felled'],
    [`${run.biggestHit}`, 'Biggest hit'],
    [`★ ${best}`, 'Best score'],
  ].map(([v, l]) => `<div class="stat-box"><b>${v}</b><label>${l}</label></div>`).join('');
}

export const HELP_HTML = `
  <p><b>Goal:</b> defeat the five champions of the Sunken Court in a row, ending with
  <b>Queen Pelagia</b>. Your HP carries between battles; after each win you draft
  <b>1 of 3</b> new cards into your deck.</p>
  <p><b>The tide turns every round.</b> On <b style="color:#2fd4e8">≋ FLOW</b>, Tide cards gain <b>+2</b>;
  on <b style="color:#ff7a3c">▲ EBB</b>, Ember cards gain <b>+2</b>. The dial (top-left) shows the tide
  and what comes next — plan your hand around it.</p>
  <p><b>Read the intent bubble</b> beside the champion: it always shows exactly what they will do.
  Guard before a heavy hit, race them down before they charge.</p>
  <p><b>Resonance ♪</b> — the second card of the same suit each turn draws you a card.
  Suits: <b style="color:#ff7a3c">▲ Ember</b> burns, <b style="color:#2fd4e8">≋ Tide</b> chills and guards,
  <b style="color:#5fd068">❧ Thorn</b> strikes many times, <b style="color:#b98cff">✦ Star</b> draws and hexes.</p>
  <p>Block absorbs damage and fades at round’s end. Burn ticks each enemy turn.
  Chill and Weak blunt enemy attacks. You have <b>3 Energy</b> and draw <b>5</b> each turn.</p>
  <div class="keys">
    <kbd>1 – 8</kbd><span>Play that card from your hand</span>
    <kbd>← → + Enter</kbd><span>Select and play a card</span>
    <kbd>Space</kbd><span>End turn</span>
    <kbd>H</kbd><span>This help</span>
    <kbd>M</kbd><span>Mute / unmute</span>
    <kbd>Esc</kbd><span>Pause</span>
  </div>`;

export const PAUSE_HTML = `
  <p>The duel waits beneath the waves. Your run is saved automatically after every battle.</p>
  <div class="keys">
    <kbd>Esc</kbd><span>Resume the duel</span>
    <kbd>H</kbd><span>How to play</span>
    <kbd>M</kbd><span>Mute / unmute</span>
  </div>
  <p><button id="btn-quit-title" class="big-btn small">Abandon run → Title</button></p>`;
