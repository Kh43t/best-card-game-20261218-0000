// EMBERWING renderer: paints every screen on one 1280x720 canvas and
// registers clickable regions into ui.hits for the input layer.
// Layout rule learned the hard way: the player's hand is never overlapped
// or clipped, the opponent's hand and life total are always on screen,
// and every card's cost, suit and text stays readable at thumbnail size.

import { CARDS, SUITS, OPPONENTS } from './cards.js';
import { rr, paintSky, paintDragon, paintKnight, paintSuitIcon, paintCardArt, shade } from './art.js';

export const W = 1280;
export const H = 720;

const SERIF = 'Georgia, "Times New Roman", serif';
const CREAM = '#fdf3da';
const GOLD = '#f7c65c';

export function handLayout(count) {
  const gap = 12;
  // The hand always fits between the knight plate and the deck column:
  // five cards at full size, six or seven shrink instead of overlapping.
  const w = Math.min(150, Math.floor((800 - (count - 1) * gap) / Math.max(1, count)));
  const h = Math.round(w * 1.387);
  const total = count * w + (count - 1) * gap;
  const x0 = Math.round(640 - total / 2);
  const y = H - 12 - h;
  return { w, h, gap, x0, y };
}

export function handCardRect(index, count) {
  const layout = handLayout(count);
  return { x: layout.x0 + index * (layout.w + layout.gap), y: layout.y, w: layout.w, h: layout.h };
}

export function boardLayout(who, count) {
  const w = 106, h = 128, gap = 16;
  const total = Math.max(1, count) * w + (Math.max(1, count) - 1) * gap;
  const cx = who === 'enemy' ? 470 : 640;
  const y = who === 'enemy' ? 212 : 348;
  return { w, h, gap, x0: Math.round(cx - total / 2), y, cx };
}

export function boardCardRect(who, index, count) {
  const layout = boardLayout(who, count);
  return { x: layout.x0 + index * (layout.w + layout.gap), y: layout.y, w: layout.w, h: layout.h };
}

function text(ctx, str, x, y, { size = 16, color = CREAM, align = 'left', weight = 'normal', font = SERIF, shadow = true } = {}) {
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  if (shadow) {
    ctx.fillStyle = 'rgba(10,4,24,0.75)';
    ctx.fillText(str, x + 1.6, y + 1.6);
  }
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

function fitFont(ctx, str, maxWidth, size, weight = 'bold') {
  let s = size;
  ctx.font = `${weight} ${s}px ${SERIF}`;
  while (ctx.measureText(str).width > maxWidth && s > 9) {
    s -= 1;
    ctx.font = `${weight} ${s}px ${SERIF}`;
  }
  return s;
}

function wrapLines(ctx, str, maxWidth, size) {
  ctx.font = `${size}px ${SERIF}`;
  const words = str.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const trial = line ? line + ' ' + word : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else line = trial;
  }
  if (line) lines.push(line);
  return lines;
}

function panel(ctx, x, y, w, h, { fill = 'rgba(22,10,44,0.82)', stroke = 'rgba(247,198,92,0.55)', r = 14 } = {}) {
  ctx.fillStyle = fill;
  rr(ctx, x, y, w, h, r);
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 2;
  rr(ctx, x, y, w, h, r);
  ctx.stroke();
}

function button(ctx, ui, id, x, y, w, h, label, { primary = false, size = 19, data = null } = {}) {
  const hovered = ui.hover && ui.hover.id === id && ui.hover.data === data;
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  if (primary) {
    grad.addColorStop(0, hovered ? '#ffb35c' : '#f78a3c');
    grad.addColorStop(1, hovered ? '#e05e3a' : '#c74a26');
  } else {
    grad.addColorStop(0, hovered ? 'rgba(96,64,150,0.95)' : 'rgba(56,34,96,0.92)');
    grad.addColorStop(1, hovered ? 'rgba(70,44,120,0.95)' : 'rgba(38,22,72,0.92)');
  }
  ctx.fillStyle = grad;
  rr(ctx, x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = primary ? '#ffe3a1' : 'rgba(247,198,92,0.7)';
  ctx.lineWidth = 2.2;
  rr(ctx, x, y, w, h, 12);
  ctx.stroke();
  text(ctx, label, x + w / 2, y + h / 2 + 1, { size, align: 'center', weight: 'bold', color: primary ? '#fff8e8' : CREAM });
  ui.hits.push({ id, x, y, w, h, data });
}

// One full card face: cost gem, name, painted art, suit, rules text,
// and attack/health badges for creatures. Readable at a glance.
export function drawCard(ctx, cardId, x, y, w, h, opts = {}) {
  const def = CARDS[cardId];
  const suit = SUITS[def.suit];
  const t = opts.t || 0;
  ctx.save();
  if (opts.lift) y -= opts.lift;
  if (opts.rotate) {
    ctx.translate(x + w / 2, y + h / 2);
    ctx.rotate(opts.rotate);
    ctx.translate(-w / 2, -h / 2);
    x = 0; y = 0;
  }
  // Drop shadow.
  ctx.fillStyle = 'rgba(8,3,20,0.5)';
  rr(ctx, x + 4, y + 7, w, h, 13);
  ctx.fill();
  // Frame in suit colour, parchment body.
  const frame = ctx.createLinearGradient(x, y, x, y + h);
  frame.addColorStop(0, suit.color);
  frame.addColorStop(0.5, suit.deep);
  frame.addColorStop(1, shade(suit.deep.startsWith('#') ? suit.deep : '#333333', -16));
  ctx.fillStyle = frame;
  rr(ctx, x, y, w, h, 13);
  ctx.fill();
  ctx.strokeStyle = opts.selected ? '#ffffff' : 'rgba(255,240,210,0.85)';
  ctx.lineWidth = opts.selected ? 3.6 : 2;
  rr(ctx, x, y, w, h, 13);
  ctx.stroke();
  if (opts.playable) {
    ctx.strokeStyle = `rgba(255,227,161,${0.55 + Math.sin(t * 0.006) * 0.35})`;
    ctx.lineWidth = 3;
    rr(ctx, x - 3, y - 3, w + 6, h + 6, 16);
    ctx.stroke();
  }
  const pad = Math.round(w * 0.055);
  const innerX = x + pad, innerW = w - pad * 2;
  const body = ctx.createLinearGradient(x, y, x, y + h);
  body.addColorStop(0, '#fdf3da');
  body.addColorStop(1, '#f3ddae');
  ctx.fillStyle = body;
  rr(ctx, innerX, y + pad, innerW, h - pad * 2, 9);
  ctx.fill();

  // Name banner, fitted between the cost gem and the hotkey badge.
  const nameSize = fitFont(ctx, def.name, innerW - 56, Math.round(w * 0.108));
  text(ctx, def.name, x + w / 2 + 7, y + pad + 13, { size: nameSize, align: 'center', weight: 'bold', color: '#33200e', shadow: false });

  // Art window.
  const artY = y + pad + 27;
  const artH = Math.round(h * 0.4);
  paintCardArt(ctx, cardId, def.suit, innerX + 3, artY, innerW - 6, artH, t);

  // Suit line: shape icon + suit + kind, fitted to the card width.
  const suitY = artY + artH + 14;
  paintSuitIcon(ctx, def.suit, innerX + 13, suitY, 9, suit.deep);
  const kindLabel = def.kind === 'creature' ? 'Creature' : def.kind[0].toUpperCase() + def.kind.slice(1);
  const suitLabel = `${suit.name} · ${kindLabel}`;
  const suitSize = fitFont(ctx, suitLabel, innerW - 36, Math.round(w * 0.092));
  text(ctx, suitLabel, innerX + 27, suitY + 1, { size: suitSize, weight: 'bold', color: suit.deep, shadow: false });

  // Rules text, sized so every line fits above the card's bottom edge.
  let textSize = Math.round(w * 0.096);
  let lines = wrapLines(ctx, def.text, innerW - 12, textSize);
  const textRoom = h - (suitY - y) - 26;
  while ((lines.length > 3 || lines.length * (textSize + 3) > textRoom) && textSize > 9) {
    textSize -= 1;
    lines = wrapLines(ctx, def.text, innerW - 12, textSize);
  }
  lines.slice(0, 4).forEach((line, i) => {
    text(ctx, line, x + w / 2, suitY + 20 + i * (textSize + 3), { size: textSize, align: 'center', color: '#43301a', shadow: false });
  });
  // Big cards (reward draft, enemy reveal) carry their suit's Resonance
  // rule in the spare parchment, teaching the combo system at a glance.
  if (h >= 230) {
    const flavor = {
      ember: 'Resonance: deal 3 damage',
      gale: 'Resonance: draw a card',
      stone: 'Resonance: gain 5 Shield',
      star: 'Resonance: heal 3',
    }[def.suit];
    ctx.strokeStyle = 'rgba(122,77,18,0.4)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(innerX + 14, y + h - 40);
    ctx.lineTo(innerX + innerW - 14, y + h - 40);
    ctx.stroke();
    paintSuitIcon(ctx, def.suit, x + w / 2 - ctx.measureText(flavor).width / 2 - 16, y + h - 24, 8, suit.deep);
    text(ctx, flavor, x + w / 2 + 6, y + h - 23, { size: 13.5, align: 'center', weight: 'bold', color: suit.deep, shadow: false });
  }

  // Cost gem, top-left, big enough to read across the table.
  const gemR = Math.round(w * 0.135);
  const gemX = x + gemR + 2, gemY = y + gemR + 2;
  const gemGrad = ctx.createRadialGradient(gemX - 5, gemY - 6, 2, gemX, gemY, gemR);
  gemGrad.addColorStop(0, '#fff3c4');
  gemGrad.addColorStop(0.55, '#f7a83c');
  gemGrad.addColorStop(1, '#c25e14');
  ctx.fillStyle = gemGrad;
  ctx.beginPath(); ctx.arc(gemX, gemY, gemR, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#7a3c0c';
  ctx.lineWidth = 2.4;
  ctx.stroke();
  text(ctx, String(def.cost), gemX, gemY + 1, { size: Math.round(gemR * 1.25), align: 'center', weight: 'bold', color: '#4a2406', shadow: false });

  // Creature badges.
  if (def.kind === 'creature') {
    badge(ctx, x + 19, y + h - 19, 17, '#e05e3a', String(def.atk), '⚔');
    badge(ctx, x + w - 19, y + h - 19, 17, '#3f9e4d', String(def.hp), '♥');
  }
  if (opts.hotkey) {
    ctx.fillStyle = 'rgba(22,10,44,0.88)';
    ctx.beginPath(); ctx.arc(x + w - 15, y + 15, 12, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 1.8;
    ctx.stroke();
    text(ctx, String(opts.hotkey), x + w - 15, y + 16, { size: 14, align: 'center', weight: 'bold', color: GOLD, shadow: false });
  }
  if (opts.dim) {
    ctx.fillStyle = 'rgba(16,8,34,0.45)';
    rr(ctx, x, y, w, h, 13);
    ctx.fill();
  }
  ctx.restore();
}

function badge(ctx, cx, cy, r, color, value, glyph) {
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(255,246,220,0.9)';
  ctx.lineWidth = 2.2;
  ctx.stroke();
  text(ctx, value, cx, cy + 1, { size: Math.round(r * 1.05), align: 'center', weight: 'bold', color: '#ffffff', shadow: false });
  if (glyph) text(ctx, glyph, cx, cy - r - 8, { size: 11, align: 'center', color: '#ffffff' });
}

export function drawCardBack(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(8,3,20,0.45)';
  rr(ctx, x + 3, y + 5, w, h, 9);
  ctx.fill();
  const grad = ctx.createLinearGradient(x, y, x + w, y + h);
  grad.addColorStop(0, '#4b2a86');
  grad.addColorStop(0.55, '#2c1450');
  grad.addColorStop(1, '#160b33');
  ctx.fillStyle = grad;
  rr(ctx, x, y, w, h, 9);
  ctx.fill();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 2;
  rr(ctx, x, y, w, h, 9);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(247,198,92,0.55)';
  ctx.lineWidth = 1.4;
  rr(ctx, x + 5, y + 5, w - 10, h - 10, 6);
  ctx.stroke();
  paintSuitIcon(ctx, 'ember', x + w / 2, y + h / 2 - 4, Math.min(w, h) * 0.26, '#f7a83c');
  paintSuitIcon(ctx, 'star', x + w / 2, y + h - 14, 6, '#e6d4ff');
}

// A summoned creature on the board: mini card with live attack/health.
function drawCreature(ctx, ui, who, creature, rect, index) {
  const def = CARDS[creature.id];
  const suit = SUITS[def.suit];
  const { x, y, w, h } = rect;
  const selected = ui.selectedCreature === index && who === 'player';
  const targetable = ui.targeting && who === 'enemy';
  if (creature.ready && who === 'player' && ui.duel.phase === 'player') {
    ctx.strokeStyle = `rgba(126,255,160,${0.6 + Math.sin(ui.time * 0.008) * 0.35})`;
    ctx.lineWidth = 3.4;
    rr(ctx, x - 4, y - 4, w + 8, h + 8, 15);
    ctx.stroke();
  }
  if (targetable) {
    ctx.strokeStyle = `rgba(255,110,90,${0.65 + Math.sin(ui.time * 0.01) * 0.35})`;
    ctx.lineWidth = 3.4;
    rr(ctx, x - 4, y - 4, w + 8, h + 8, 15);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(8,3,20,0.5)';
  rr(ctx, x + 3, y + 6, w, h, 12);
  ctx.fill();
  const frame = ctx.createLinearGradient(x, y, x, y + h);
  frame.addColorStop(0, suit.color);
  frame.addColorStop(1, suit.deep);
  ctx.fillStyle = frame;
  rr(ctx, x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = selected ? '#ffffff' : 'rgba(255,240,210,0.85)';
  ctx.lineWidth = selected ? 3.4 : 2;
  rr(ctx, x, y, w, h, 12);
  ctx.stroke();
  paintCardArt(ctx, creature.id, def.suit, x + 6, y + 6, w - 12, h - 52, ui.time);
  const nameSize = fitFont(ctx, def.name, w - 10, 13.5);
  text(ctx, def.name, x + w / 2, y + h - 37, { size: nameSize, align: 'center', weight: 'bold', color: '#fff8e8' });
  badge(ctx, x + 16, y + h - 13, 14, '#e05e3a', String(creature.atk));
  badge(ctx, x + w - 16, y + h - 13, 14, creature.hp < creature.maxHp ? '#d64545' : '#3f9e4d', String(creature.hp));
  if (creature.taunt) {
    ctx.fillStyle = 'rgba(22,10,44,0.9)';
    rr(ctx, x + w / 2 - 30, y - 11, 60, 20, 9);
    ctx.fill();
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 1.6;
    rr(ctx, x + w / 2 - 30, y - 11, 60, 20, 9);
    ctx.stroke();
    text(ctx, '🛡 TAUNT', x + w / 2, y - 1, { size: 11.5, align: 'center', weight: 'bold', color: GOLD, shadow: false });
  }
  if (!creature.ready && who === 'player') {
    text(ctx, 'resting', x + w / 2, y + 16, { size: 11.5, align: 'center', weight: 'bold', color: 'rgba(253,243,218,0.85)' });
  }
  ui.hits.push({ id: who === 'player' ? 'boardPlayer' : 'boardEnemy', x, y, w, h, data: index });
}

function hpBar(ctx, x, y, w, h, hp, maxHp, colorA, colorB) {
  ctx.fillStyle = 'rgba(10,4,24,0.72)';
  rr(ctx, x, y, w, h, h / 2);
  ctx.fill();
  const frac = Math.max(0, Math.min(1, hp / maxHp));
  if (frac > 0) {
    const grad = ctx.createLinearGradient(x, y, x + w, y);
    grad.addColorStop(0, colorA);
    grad.addColorStop(1, colorB);
    ctx.fillStyle = grad;
    rr(ctx, x + 2, y + 2, Math.max(h - 4, (w - 4) * frac), h - 4, (h - 4) / 2);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(255,240,210,0.6)';
  ctx.lineWidth = 1.6;
  rr(ctx, x, y, w, h, h / 2);
  ctx.stroke();
  text(ctx, `${hp} / ${maxHp}`, x + w / 2, y + h / 2 + 1, { size: Math.round(h * 0.72), align: 'center', weight: 'bold', color: '#ffffff' });
}

function statusChips(ctx, side, x, y) {
  let cx = x;
  const chip = (label, bg, fg) => {
    ctx.font = `bold 14px ${SERIF}`;
    const w = ctx.measureText(label).width + 18;
    ctx.fillStyle = bg;
    rr(ctx, cx, y, w, 24, 12);
    ctx.fill();
    text(ctx, label, cx + w / 2, y + 13, { size: 14, align: 'center', weight: 'bold', color: fg, shadow: false });
    cx += w + 7;
    return w;
  };
  if (side.shield > 0) chip(`🛡 Shield ${side.shield}`, 'rgba(70,140,220,0.92)', '#ffffff');
  if (side.burn > 0) chip(`🔥 Burn ${side.burn}`, 'rgba(224,94,58,0.94)', '#ffffff');
  if (side.weak) chip('◐ Weak', 'rgba(139,92,246,0.94)', '#ffffff');
  return cx - x;
}

function drawTopBar(ctx, ui) {
  ctx.fillStyle = 'rgba(16,7,36,0.78)';
  ctx.fillRect(0, 0, W, 46);
  ctx.fillStyle = 'rgba(247,198,92,0.5)';
  ctx.fillRect(0, 46, W, 2);
  text(ctx, 'EMBERWING', 18, 24, { size: 21, weight: 'bold', color: GOLD });
  // Ladder pips: five dragons, filled as they fall.
  for (let i = 0; i < OPPONENTS.length; i++) {
    const cx = 196 + i * 40;
    const done = i < ui.run.duelIndex || (ui.screen === 'victory');
    const current = i === ui.run.duelIndex && ui.screen === 'duel';
    ctx.beginPath();
    ctx.arc(cx, 23, 14, 0, Math.PI * 2);
    ctx.fillStyle = done ? '#f7a83c' : current ? 'rgba(247,198,92,0.35)' : 'rgba(90,70,140,0.5)';
    ctx.fill();
    ctx.strokeStyle = current ? '#ffffff' : 'rgba(247,198,92,0.8)';
    ctx.lineWidth = current ? 2.6 : 1.6;
    ctx.stroke();
    text(ctx, done ? '✓' : String(i + 1), cx, 24, { size: 14, align: 'center', weight: 'bold', color: done ? '#4a2406' : CREAM, shadow: false });
  }
  text(ctx, `Score ${ui.run.score}`, 430, 24, { size: 19, weight: 'bold', color: CREAM });
  if (ui.best > 0) text(ctx, `Best ${ui.best}`, 560, 24, { size: 15, color: 'rgba(253,243,218,0.75)' });
  if (ui.duel && ui.screen === 'duel') {
    text(ctx, ui.duel.foe.title, 700, 24, { size: 16, color: 'rgba(253,243,218,0.9)' });
  }
  button(ctx, ui, 'hint', 1010, 7, 78, 33, '💡 Hint', { size: 15 });
  button(ctx, ui, 'help', 1096, 7, 52, 33, '?', { size: 18 });
  button(ctx, ui, 'sound', 1156, 7, 52, 33, ui.muted ? '🔇' : '🔊', { size: 16 });
  button(ctx, ui, 'pause', 1216, 7, 52, 33, '❚❚', { size: 15 });
}

function drawDuel(ctx, ui) {
  const duel = ui.duel;
  const foe = duel.foe;
  paintSky(ctx, W, H, ui.time, 'dusk');

  // The dragon, huge on the right; the knight, bottom-left.
  const dragonHurt = ui.dragonHurtUntil > ui.time;
  paintDragon(ctx, 1035 + (ui.dragonLunge || 0), 212, 0.94, foe.palette, foe.accessory, ui.time,
    { hurt: dragonHurt, flap: ui.dragonFlap ?? 1 });
  ui.hits.push({ id: 'enemyHero', x: 850, y: 60, w: 400, h: 360, data: null });
  paintKnight(ctx, 122, 548 + (ui.knightLunge || 0), 0.6, ui.time, { hurt: ui.knightHurtUntil > ui.time });

  drawTopBar(ctx, ui);

  // Battle log, top-left, readable, clear of the opponent's hand.
  panel(ctx, 14, 56, 282, 78, { fill: 'rgba(18,8,40,0.72)' });
  const logLines = duel.log.slice(-3);
  logLines.forEach((line, i) => {
    const size = fitFont(ctx, line, 258, 14.5, 'normal');
    text(ctx, line, 26, 76 + i * 21, { size, color: i === logLines.length - 1 ? CREAM : 'rgba(253,243,218,0.62)' });
  });

  // Opponent's hand: card backs, always visible.
  const enemyCount = duel.enemy.hand.length;
  const backW = 62, backH = 88, backGap = 8;
  const backsTotal = enemyCount * backW + Math.max(0, enemyCount - 1) * backGap;
  const backsX = Math.round(470 - backsTotal / 2);
  for (let i = 0; i < enemyCount; i++) {
    drawCardBack(ctx, backsX + i * (backW + backGap), 56, backW, backH);
  }
  text(ctx, `${foe.name.split(',')[0]}'s hand · ${enemyCount}`, 470, 158, { size: 14.5, align: 'center', weight: 'bold', color: 'rgba(253,243,218,0.92)' });

  // Readable, counterable intent.
  if (duel.intent && duel.phase === 'player' && !duel.over) {
    const intent = duel.intent;
    const icons = { strike: '⚔', summon: '🐉', guard: '🛡', scheme: '✦' };
    const colors = { strike: 'rgba(160,38,30,0.92)', summon: 'rgba(75,42,134,0.92)', guard: 'rgba(30,84,140,0.92)', scheme: 'rgba(56,34,96,0.92)' };
    ctx.font = `bold 18px ${SERIF}`;
    const label = `${icons[intent.kind]} ${intent.text}`;
    const w = ctx.measureText(label).width + 40;
    const x = 470 - w / 2, y = 172;
    ctx.fillStyle = colors[intent.kind];
    rr(ctx, x, y, w, 36, 18);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,240,210,0.85)';
    ctx.lineWidth = 2;
    rr(ctx, x, y, w, 36, 18);
    ctx.stroke();
    text(ctx, label, 470, y + 19, { size: 18, align: 'center', weight: 'bold', color: '#ffffff' });
  }

  // Boards. No labels crowding the rows: the intent pill names the
  // enemy side, and an empty player board explains itself.
  duel.enemy.board.forEach((creature, i) => {
    drawCreature(ctx, ui, 'enemy', creature, boardCardRect('enemy', i, duel.enemy.board.length), i);
  });
  const playerBoard = boardLayout('player', duel.player.board.length);
  if (duel.player.board.length === 0) {
    text(ctx, 'Summon creatures here — they fight for you every turn', playerBoard.cx, playerBoard.y + 54,
      { size: 15, align: 'center', color: 'rgba(253,243,218,0.6)' });
  }
  duel.player.board.forEach((creature, i) => {
    drawCreature(ctx, ui, 'player', creature, boardCardRect('player', i, duel.player.board.length), i);
  });

  // Enemy life plate under the dragon.
  panel(ctx, 818, 426, 448, 60, { fill: 'rgba(30,10,30,0.85)' });
  const nameSize = fitFont(ctx, foe.name, 250, 19);
  text(ctx, foe.name, 834, 446, { size: nameSize, weight: 'bold', color: '#ffd9a0' });
  statusChips(ctx, duel.enemy, 834 + Math.min(262, ctx.measureText(foe.name).width + 16), 434);
  hpBar(ctx, 834, 458, 416, 20, duel.enemy.hp, duel.enemy.maxHp, '#e23b3b', '#f78a3c');

  // Player plate: life, shield, ember gems.
  panel(ctx, 14, 626, 216, 82, { fill: 'rgba(14,26,44,0.88)' });
  text(ctx, '♥ Sky-Knight', 26, 643, { size: 15.5, weight: 'bold', color: '#cfe8ff' });
  statusChips(ctx, duel.player, 128, 632);
  hpBar(ctx, 26, 654, 192, 19, duel.player.hp, duel.player.maxHp, '#3f9e4d', '#7ed491');
  for (let i = 0; i < duel.player.maxEmber; i++) {
    const gx = 34 + i * 27, gy = 691;
    const lit = i < duel.player.ember;
    const grad = ctx.createRadialGradient(gx - 3, gy - 4, 1, gx, gy, 11);
    grad.addColorStop(0, lit ? '#fff3c4' : '#5a4a6e');
    grad.addColorStop(1, lit ? '#e06a1e' : '#33264a');
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.arc(gx, gy, 10.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = lit ? '#ffe3a1' : 'rgba(253,243,218,0.35)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }
  text(ctx, `Ember ${duel.player.ember}/${duel.player.maxEmber}`, 218, 692, { size: 13.5, align: 'right', weight: 'bold', color: '#ffc46b' });

  // Deck, discard, end turn.
  const deckX = 1058, pileY = 556, pileW = 92, pileH = 128;
  if (duel.player.deck.length > 0) drawCardBack(ctx, deckX, pileY, pileW, pileH);
  else {
    panel(ctx, deckX, pileY, pileW, pileH, { fill: 'rgba(22,10,44,0.5)' });
    text(ctx, 'empty', deckX + pileW / 2, pileY + pileH / 2, { size: 14, align: 'center', color: 'rgba(253,243,218,0.6)' });
  }
  text(ctx, `Deck ${duel.player.deck.length}`, deckX + pileW / 2, pileY + pileH + 14, { size: 14, align: 'center', weight: 'bold' });
  const discardTop = duel.player.discard[duel.player.discard.length - 1];
  if (discardTop) drawCard(ctx, discardTop, 1164, pileY, pileW, pileH, { t: ui.time, dim: true });
  else {
    panel(ctx, 1164, pileY, pileW, pileH, { fill: 'rgba(22,10,44,0.5)' });
    text(ctx, 'discard', 1164 + pileW / 2, pileY + pileH / 2, { size: 14, align: 'center', color: 'rgba(253,243,218,0.6)' });
  }
  text(ctx, `Discard ${duel.player.discard.length}`, 1164 + pileW / 2, pileY + pileH + 14, { size: 14, align: 'center', weight: 'bold' });
  const canEnd = duel.phase === 'player' && !duel.over && !ui.busy;
  button(ctx, ui, 'endTurn', 1052, 494, 214, 52, canEnd ? 'End Turn  ⏎' : 'Dragon acts…', { primary: canEnd, size: 20 });

  // Turn + resonance tracker above the hand.
  const suitsSeen = ['ember', 'gale', 'stone', 'star'].map((suit) => {
    const count = duel.suitsPlayed['player:' + suit] || 0;
    return { suit, count };
  });
  text(ctx, `Turn ${duel.turn}`, 252, 486, { size: 16, weight: 'bold', color: CREAM });
  let trackerX = 340;
  for (const { suit, count } of suitsSeen) {
    paintSuitIcon(ctx, suit, trackerX, 486, 10, count >= 2 ? SUITS[suit].glow : count === 1 ? SUITS[suit].color : 'rgba(253,243,218,0.35)');
    if (count === 1) text(ctx, 'one more = Resonance', trackerX + 14, 486, { size: 12.5, color: SUITS[suit].glow });
    trackerX += count === 1 ? 168 : 34;
  }

  // The player's hand: full cards, no overlap, never clipped.
  const hand = duel.player.hand;
  hand.forEach((cardId, i) => {
    const rect = handCardRect(i, hand.length);
    const def = CARDS[cardId];
    const playable = duel.phase === 'player' && !duel.over && !ui.busy
      && def.cost <= duel.player.ember
      && !(def.kind === 'creature' && duel.player.board.length >= 3);
    const hovered = ui.hover && ui.hover.id === 'hand' && ui.hover.data === i;
    const hinted = ui.hint && ui.hint.kind === 'play' && ui.hint.handIndex === i;
    drawCard(ctx, cardId, rect.x, rect.y, rect.w, rect.h, {
      t: ui.time, playable, dim: !playable && duel.phase === 'player',
      lift: hovered ? 16 : hinted ? 10 + Math.sin(ui.time * 0.008) * 4 : 0,
      selected: hinted, hotkey: i + 1,
    });
    ui.hits.push({ id: 'hand', x: rect.x, y: rect.y - (hovered ? 16 : 0), w: rect.w, h: rect.h, data: i });
  });

  if (ui.hintText) {
    ctx.font = `bold 16px ${SERIF}`;
    const w = Math.min(760, ctx.measureText(ui.hintText).width + 44);
    panel(ctx, 640 - w / 2, 452, w, 34, { fill: 'rgba(20,44,30,0.92)', stroke: 'rgba(126,255,160,0.7)' });
    text(ctx, `💡 ${ui.hintText}`, 640, 470, { size: 16, align: 'center', weight: 'bold', color: '#d8ffe2' });
  }
  if (ui.targeting) {
    panel(ctx, 440, 452, 400, 34, { fill: 'rgba(90,24,20,0.92)', stroke: 'rgba(255,150,120,0.8)' });
    text(ctx, 'Choose a target: the dragon or a creature (Esc cancels)', 640, 470, { size: 15.5, align: 'center', weight: 'bold', color: '#ffe8dd' });
  }
}

function drawBanner(ctx, ui) {
  if (!ui.banner || ui.banner.until <= ui.time) return;
  const remain = ui.banner.until - ui.time;
  const elapsed = ui.banner.duration - remain;
  const alpha = Math.min(1, remain / 240, elapsed / 140);
  const scale = 1 + Math.max(0, (180 - elapsed) / 180) * 0.1;
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  ctx.translate(ui.banner.x || 640, ui.banner.y || 318);
  ctx.scale(scale, scale);
  const size = ui.banner.size || 40;
  ctx.font = `bold ${size}px ${SERIF}`;
  const w = ctx.measureText(ui.banner.text).width + 60;
  panel(ctx, -w / 2, -(size / 2 + 14), w, size + 28, { fill: ui.banner.fill || 'rgba(56,20,10,0.9)', stroke: GOLD, r: 18 });
  text(ctx, ui.banner.text, 0, 2, { size, align: 'center', weight: 'bold', color: ui.banner.color || '#ffe3a1' });
  ctx.restore();
}

function drawFloatersAndParticles(ctx, ui) {
  for (const p of ui.particles) {
    ctx.globalAlpha = Math.max(0, p.life);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  for (const f of ui.floaters) {
    ctx.globalAlpha = Math.max(0, Math.min(1, f.life * 1.6));
    text(ctx, f.text, f.x, f.y, { size: f.size || 30, align: 'center', weight: 'bold', color: f.color });
  }
  ctx.globalAlpha = 1;
  if (ui.flashCard && ui.flashCard.until > ui.time) {
    const cardId = ui.flashCard.cardId;
    panel(ctx, 66, 150, 196, 316, { fill: 'rgba(22,10,44,0.88)' });
    text(ctx, ui.flashCard.caption, 164, 172, { size: 14.5, align: 'center', weight: 'bold', color: '#ffd9a0' });
    drawCard(ctx, cardId, 84, 190, 160, 222, { t: ui.time });
  }
  if (ui.flight) {
    const f = ui.flight;
    drawCard(ctx, f.cardId, f.x - 75 * f.scale, f.y - 104 * f.scale, 150 * f.scale, 208 * f.scale, { t: ui.time, rotate: f.rotate || 0 });
  }
}

function drawTitle(ctx, ui) {
  paintSky(ctx, W, H, ui.time, 'dawn');
  const boss = OPPONENTS[4];
  paintDragon(ctx, 1006, 330, 1.02, boss.palette, 'crown', ui.time, {});
  paintKnight(ctx, 218, 420, 0.92, ui.time, {});
  // Sample cards fanned at centre-bottom.
  const samples = ['phoenix', 'sky_serpent', 'nova'];
  samples.forEach((id, i) => {
    drawCard(ctx, id, 436 + i * 152, 452 - (i === 1 ? 20 : 0), 138, 191,
      { t: ui.time, rotate: (i - 1) * 0.05 });
  });
  text(ctx, 'EMBERWING', 640, 108, { size: 92, align: 'center', weight: 'bold', color: '#ffe3a1' });
  text(ctx, 'D R A G O N   C A R D   D U E L', 640, 168, { size: 25, align: 'center', weight: 'bold', color: CREAM });
  text(ctx, 'Five dragons guard the Ember Crown. Read their intent,',
    596, 200, { size: 17.5, align: 'center', color: 'rgba(253,243,218,0.94)' });
  text(ctx, 'chain your suits into Resonance, and take the sky.',
    596, 224, { size: 17.5, align: 'center', color: 'rgba(253,243,218,0.94)' });
  const suits = ['ember', 'gale', 'stone', 'star'];
  suits.forEach((suit, i) => {
    const cx = 520 + i * 80;
    paintSuitIcon(ctx, suit, cx, 252, 17, SUITS[suit].color);
    text(ctx, SUITS[suit].name, cx, 282, { size: 14.5, align: 'center', weight: 'bold', color: SUITS[suit].glow });
  });
  button(ctx, ui, 'start', 500, 312, 280, 58, '⚔  Start the Ladder', { primary: true, size: 22 });
  if (ui.hasContinue) button(ctx, ui, 'continue', 500, 380, 280, 48, 'Continue Run', { size: 18 });
  button(ctx, ui, ui.hasContinue ? 'help' : 'help', 500, ui.hasContinue ? 438 : 380, 280, 48, 'How to Play', { size: 18 });
  if (ui.best > 0) text(ctx, `Best score ${ui.best} · Ladder wins ${ui.ladderWins || 0}`, 640, 668, { size: 16, align: 'center', color: 'rgba(253,243,218,0.9)' });
  text(ctx, 'Mouse or keys 1–7 play cards · Space ends turn · H help · M mute', 640, 694,
    { size: 14.5, align: 'center', color: 'rgba(253,243,218,0.75)' });
}

function drawHelp(ctx, ui) {
  ctx.fillStyle = 'rgba(8,3,20,0.72)';
  ctx.fillRect(0, 0, W, H);
  panel(ctx, 240, 66, 800, 588, { fill: 'rgba(24,12,48,0.97)' });
  text(ctx, 'How to Play EMBERWING', 640, 108, { size: 34, align: 'center', weight: 'bold', color: GOLD });
  const rows = [
    ['Goal', 'Climb the ladder of five dragons and defeat VORATH, the Ember Dragon. Your life carries between duels; win to heal 10 and draft a new card.'],
    ['Your turn', 'Spend Ember (gems, bottom-left) to play cards: click a card or press its number key 1–7. Ember refills and grows each turn, up to 6.'],
    ['Creatures', 'Summoned creatures fight beside you. Click a glowing creature, then click the dragon or an enemy creature. Taunt must be attacked first; Swift attacks at once.'],
    ['Resonance', 'Play two cards of the same suit in one turn to trigger its Resonance: Ember deals 3, Gale draws, Stone shields 5, Star heals 3.'],
    ['Intent', 'The banner over the enemy board shows what the dragon plans next — Strike, Summon or Guard. Shield up, clear the board, or race it down.'],
    ['Status', 'Shield absorbs damage first. Burn sears its owner each turn. Weak halves the next damage its owner deals.'],
    ['Keys', '1–7 play card · ←/→ choose · Enter confirm · Space end turn · H help · P pause · M mute · R restart.'],
  ];
  let y = 152;
  for (const [head, body] of rows) {
    text(ctx, head, 286, y, { size: 17, weight: 'bold', color: GOLD });
    const lines = wrapLines(ctx, body, 520, 15.5);
    lines.forEach((line, i) => text(ctx, line, 430, y + i * 20, { size: 15.5, color: CREAM }));
    y += Math.max(34, lines.length * 20 + 14);
  }
  const suits = ['ember', 'gale', 'stone', 'star'];
  suits.forEach((suit, i) => {
    const cx = 430 + i * 140;
    paintSuitIcon(ctx, suit, cx, 578, 15, SUITS[suit].color);
    text(ctx, SUITS[suit].name, cx, 604, { size: 14, align: 'center', weight: 'bold', color: SUITS[suit].glow });
  });
  button(ctx, ui, 'closeHelp', 545, 618, 190, 0.1 + 44, 'Close  (H)', { primary: true, size: 18 });
}

function drawReward(ctx, ui) {
  paintSky(ctx, W, H, ui.time, 'dawn');
  const next = OPPONENTS[ui.run.duelIndex];
  paintDragon(ctx, 1090, 300, 0.72, next.palette, next.accessory, ui.time, {});
  paintKnight(ctx, 168, 430, 0.8, ui.time, {});
  text(ctx, 'DUEL WON!', 640, 96, { size: 58, align: 'center', weight: 'bold', color: '#ffe3a1' });
  text(ctx, `You heal 10 (now ${ui.run.playerHp}/${ui.run.maxHp}). Draft one card into your deck — next: ${next.name}.`,
    640, 146, { size: 18.5, align: 'center', color: CREAM });
  ui.rewardChoices.forEach((cardId, i) => {
    const x = 322 + i * 224, y = 196;
    const hovered = ui.hover && ui.hover.id === 'reward' && ui.hover.data === i;
    drawCard(ctx, cardId, x, y, 196, 272, { t: ui.time, playable: hovered, lift: hovered ? 12 : 0, hotkey: i + 1 });
    ui.hits.push({ id: 'reward', x, y: y - (hovered ? 12 : 0), w: 196, h: 272, data: i });
  });
  button(ctx, ui, 'skipReward', 545, 510, 190, 48, 'Skip Draft', { size: 17 });
  text(ctx, `Score ${ui.run.score} · Deck ${ui.run.deck.length} cards`, 640, 596, { size: 16, align: 'center', color: 'rgba(253,243,218,0.9)' });
}

function drawEnd(ctx, ui, won) {
  paintSky(ctx, W, H, ui.time, won ? 'dawn' : 'night');
  const boss = OPPONENTS[4];
  if (won) {
    paintDragon(ctx, 1010, 470, 0.78, boss.palette, 'crown', ui.time, { flap: 0.25 });
    paintKnight(ctx, 262, 400, 1.0, ui.time, {});
    // The Ember Crown, won.
    ctx.save();
    ctx.translate(640, 238 + Math.sin(ui.time * 0.003) * 7);
    const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, 130);
    glow.addColorStop(0, 'rgba(255,220,120,0.65)');
    glow.addColorStop(1, 'rgba(255,180,80,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(0, 0, 130, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f7b733';
    ctx.beginPath();
    ctx.moveTo(-86, 34);
    ctx.lineTo(-76, -42); ctx.lineTo(-38, 2);
    ctx.lineTo(0, -66); ctx.lineTo(38, 2);
    ctx.lineTo(76, -42); ctx.lineTo(86, 34);
    ctx.quadraticCurveTo(0, 56, -86, 34);
    ctx.fill();
    ctx.fillStyle = '#e23b3b';
    ctx.beginPath(); ctx.ellipse(0, 22, 13, 16, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2fd4c4';
    ctx.beginPath(); ctx.ellipse(-52, 26, 9, 11, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#b78cff';
    ctx.beginPath(); ctx.ellipse(52, 26, 9, 11, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    text(ctx, 'VICTORY!', 640, 104, { size: 76, align: 'center', weight: 'bold', color: '#ffe3a1' });
    text(ctx, 'VORATH falls. The Ember Crown is yours, Sky-Knight.', 640, 156, { size: 20, align: 'center', color: CREAM });
  } else {
    paintDragon(ctx, 880, 320, 1.06, OPPONENTS[ui.run.duelIndex].palette, OPPONENTS[ui.run.duelIndex].accessory, ui.time, {});
    paintKnight(ctx, 192, 520, 0.78, ui.time, { hurt: true });
    text(ctx, 'DEFEAT', 470, 130, { size: 76, align: 'center', weight: 'bold', color: '#ff9d8a' });
    text(ctx, `${OPPONENTS[ui.run.duelIndex].name} keeps the sky… this time.`, 470, 186, { size: 19, align: 'center', color: CREAM });
  }
  const stats = [
    ['Final score', ui.run.score],
    ['Duels won', `${ui.run.wins} / 5`],
    ['Damage dealt', ui.run.damageDealt],
    ['Cards played', ui.run.cardsPlayed],
    ['Best score', Math.max(ui.best, ui.run.score)],
  ];
  const panelX = won ? 470 : 300;
  panel(ctx, panelX, 356, 340, 196, { fill: 'rgba(22,10,44,0.88)' });
  stats.forEach(([label, value], i) => {
    text(ctx, label, panelX + 28, 388 + i * 34, { size: 17, color: 'rgba(253,243,218,0.85)' });
    text(ctx, String(value), panelX + 312, 388 + i * 34, { size: 19, align: 'right', weight: 'bold', color: GOLD });
  });
  button(ctx, ui, 'playAgain', panelX + 10, 574, 320, 56, won ? '⚔  Climb Again' : '⚔  Retry the Ladder', { primary: true, size: 21 });
  button(ctx, ui, 'quitTitle', panelX + 70, 642, 200, 44, 'Title Screen', { size: 16 });
}

function drawPause(ctx, ui) {
  ctx.fillStyle = 'rgba(8,3,20,0.66)';
  ctx.fillRect(0, 0, W, H);
  panel(ctx, 440, 196, 400, 330, { fill: 'rgba(24,12,48,0.97)' });
  text(ctx, 'Paused', 640, 248, { size: 40, align: 'center', weight: 'bold', color: GOLD });
  button(ctx, ui, 'resume', 520, 292, 240, 52, 'Resume  (P)', { primary: true, size: 19 });
  button(ctx, ui, 'help', 520, 358, 240, 48, 'How to Play', { size: 17 });
  button(ctx, ui, 'restart', 520, 418, 240, 48, 'Restart Run', { size: 17 });
  button(ctx, ui, 'quitTitle', 520, 478, 240, 0.1 + 44, 'Quit to Title', { size: 17 });
}

export function drawGame(ctx, ui) {
  ui.hits = [];
  if (ui.screen === 'title') drawTitle(ctx, ui);
  else if (ui.screen === 'duel') drawDuel(ctx, ui);
  else if (ui.screen === 'reward') drawReward(ctx, ui);
  else if (ui.screen === 'victory') drawEnd(ctx, ui, true);
  else if (ui.screen === 'defeat') drawEnd(ctx, ui, false);
  drawFloatersAndParticles(ctx, ui);
  drawBanner(ctx, ui);
  if (ui.overlay === 'help') drawHelp(ctx, ui);
  else if (ui.overlay === 'pause') drawPause(ctx, ui);
  if (ui.vignette > 0) {
    const grad = ctx.createRadialGradient(640, 360, 320, 640, 360, 780);
    grad.addColorStop(0, 'rgba(180,20,20,0)');
    grad.addColorStop(1, `rgba(180,20,20,${Math.min(0.5, ui.vignette)})`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);
  }
}
