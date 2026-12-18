// EMBERWING procedural art: every pixel is painted with canvas paths at
// run time. Layered dusk sky, floating islands, five palette-swapped
// dragons with accessories, the sky-knight, suit glyphs told apart by
// shape, and a distinct painted scene inside every card.

import { SUITS } from './cards.js';

export function rr(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.arcTo(x + w, y, x + w, y + rad, rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.arcTo(x + w, y + h, x + w - rad, y + h, rad);
  ctx.lineTo(x + rad, y + h);
  ctx.arcTo(x, y + h, x, y + h - rad, rad);
  ctx.lineTo(x, y + rad);
  ctx.arcTo(x, y, x + rad, y, rad);
  ctx.closePath();
}

function vgrad(ctx, x, y, h, stops) {
  const g = ctx.createLinearGradient(x, y, x, y + h);
  for (const [at, color] of stops) g.addColorStop(at, color);
  return g;
}

function blob(ctx, cx, cy, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

// Deterministic pseudo-random from an integer, for stable star/ember fields.
function hash(n) {
  let x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

export function paintSky(ctx, w, h, t, mood = 'dusk') {
  const palettes = {
    dusk: [[0, '#160b33'], [0.34, '#3d1663'], [0.58, '#8a2a63'], [0.8, '#e05e3a'], [1, '#f7a83c']],
    night: [[0, '#05030f'], [0.45, '#150a2e'], [0.75, '#2c1450'], [1, '#4a1e4d']],
    dawn: [[0, '#1d2a5e'], [0.4, '#5e3a7d'], [0.72, '#d96a4e'], [1, '#ffd98a']],
  };
  ctx.fillStyle = vgrad(ctx, 0, 0, h, palettes[mood] || palettes.dusk);
  ctx.fillRect(0, 0, w, h);

  // Stars in the upper sky.
  for (let i = 0; i < 110; i++) {
    const sx = hash(i) * w;
    const sy = hash(i + 500) * h * 0.42;
    const tw = 0.35 + 0.65 * Math.abs(Math.sin(t * 0.001 + i));
    ctx.fillStyle = `rgba(255,244,214,${(0.75 * tw * (1 - sy / (h * 0.5))).toFixed(3)})`;
    const r = hash(i + 900) * 1.6 + 0.5;
    ctx.beginPath(); ctx.arc(sx, sy, r, 0, Math.PI * 2); ctx.fill();
  }

  // Low sun with a halo, left of centre so the dragon owns the right.
  const sunX = w * 0.36, sunY = h * 0.62, sunR = 74;
  const halo = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 300);
  halo.addColorStop(0, 'rgba(255,196,96,0.55)');
  halo.addColorStop(0.4, 'rgba(255,140,66,0.22)');
  halo.addColorStop(1, 'rgba(255,120,60,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(sunX - 300, sunY - 300, 600, 600);
  ctx.fillStyle = vgrad(ctx, sunX, sunY - sunR, sunR * 2, [[0, '#fff3c4'], [0.6, '#ffc46b'], [1, '#ff8a3c']]);
  ctx.beginPath(); ctx.arc(sunX, sunY, sunR, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(224,94,58,0.35)';
  for (let i = 0; i < 3; i++) ctx.fillRect(sunX - sunR, sunY + 18 + i * 20, sunR * 2, 5 + i * 2);

  // Far mountain silhouettes.
  ctx.fillStyle = 'rgba(46,20,80,0.75)';
  ctx.beginPath();
  ctx.moveTo(0, h * 0.78);
  const peaks = [0.06, 0.16, 0.26, 0.38, 0.5, 0.62, 0.74, 0.86, 0.97];
  peaks.forEach((p, i) => {
    ctx.lineTo(w * p, h * (0.78 - (0.1 + hash(i + 40) * 0.16)));
    ctx.lineTo(w * (p + 0.05), h * 0.78);
  });
  ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.closePath(); ctx.fill();

  paintIsland(ctx, w * 0.09, h * 0.34, 0.62, t, '#2c1850');
  paintIsland(ctx, w * 0.24, h * 0.2, 0.42, t + 900, '#371d63');
  paintIsland(ctx, w * 0.63, h * 0.16, 0.5, t + 1800, '#2c1850');
  paintIsland(ctx, w * 0.9, h * 0.68, 0.8, t + 2600, '#241243');

  // Cloud banks, three depths, drifting slowly.
  paintCloudBank(ctx, w, h * 0.86, t * 0.006, 'rgba(255,166,110,0.20)', 46);
  paintCloudBank(ctx, w, h * 0.94, t * 0.011 + 300, 'rgba(255,190,140,0.26)', 58);
  paintCloudBank(ctx, w, h * 1.02, t * 0.017 + 700, 'rgba(43,18,74,0.55)', 72);

  // Birds crossing the sun.
  ctx.strokeStyle = 'rgba(30,12,52,0.8)';
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    const bx = ((hash(i + 77) * w + t * 0.018 * (1 + i * 0.12)) % (w + 80)) - 40;
    const by = h * (0.24 + hash(i + 31) * 0.22) + Math.sin(t * 0.004 + i * 2) * 5;
    const flap = Math.sin(t * 0.012 + i * 1.7) * 4;
    ctx.beginPath();
    ctx.moveTo(bx - 9, by + flap);
    ctx.quadraticCurveTo(bx - 3, by - 4, bx, by);
    ctx.quadraticCurveTo(bx + 3, by - 4, bx + 9, by + flap);
    ctx.stroke();
  }

  // Rising embers.
  for (let i = 0; i < 42; i++) {
    const speed = 0.014 + hash(i + 210) * 0.03;
    const ex = hash(i + 120) * w + Math.sin(t * 0.0016 + i * 2.4) * 16;
    const ey = h - ((hash(i + 330) * h + t * speed) % (h + 30));
    const r = 1 + hash(i + 430) * 2.4;
    ctx.fillStyle = `rgba(255,${150 + Math.floor(hash(i) * 80)},70,${0.35 + hash(i + 60) * 0.5})`;
    ctx.beginPath(); ctx.arc(ex, ey, r, 0, Math.PI * 2); ctx.fill();
  }
}

function paintCloudBank(ctx, w, baseY, drift, color, puff) {
  ctx.fillStyle = color;
  for (let i = -2; i < 14; i++) {
    const cx = ((i * 137 + drift) % (w + 280)) - 140;
    const cy = baseY + Math.sin(i * 2.7) * 12;
    const r = puff * (0.75 + hash(i * 3 + Math.floor(baseY)) * 0.6);
    ctx.beginPath();
    ctx.ellipse(cx, cy, r * 1.7, r * 0.52, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + r * 0.8, cy - r * 0.22, r * 1.1, r * 0.42, 0, 0, Math.PI * 2);
    ctx.ellipse(cx - r * 0.85, cy - r * 0.12, r, r * 0.38, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

// A floating island: grassy cap, tapering rock, a lone pine or ruin.
export function paintIsland(ctx, cx, cy, scale, t, rock) {
  const bob = Math.sin(t * 0.0009 + cx) * 4;
  const y = cy + bob;
  const wHalf = 92 * scale;
  ctx.fillStyle = rock;
  ctx.beginPath();
  ctx.moveTo(cx - wHalf, y);
  ctx.quadraticCurveTo(cx - wHalf * 0.55, y + 58 * scale, cx - 8 * scale, y + 118 * scale);
  ctx.quadraticCurveTo(cx, y + 132 * scale, cx + 10 * scale, y + 116 * scale);
  ctx.quadraticCurveTo(cx + wHalf * 0.6, y + 54 * scale, cx + wHalf, y);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,170,100,0.20)';
  ctx.beginPath();
  ctx.moveTo(cx + wHalf * 0.25, y + 4);
  ctx.quadraticCurveTo(cx + wHalf * 0.6, y + 54 * scale, cx + 10 * scale, y + 116 * scale);
  ctx.quadraticCurveTo(cx + wHalf * 0.34, y + 60 * scale, cx + wHalf * 0.25, y + 4);
  ctx.fill();
  blob(ctx, cx, y, wHalf, 15 * scale, '#3f7d4e');
  blob(ctx, cx - wHalf * 0.3, y - 4 * scale, wHalf * 0.55, 11 * scale, '#55a05e');
  // Pine tree.
  const tx = cx - wHalf * 0.42, ty = y - 8 * scale;
  ctx.fillStyle = '#4a2f1d';
  ctx.fillRect(tx - 2.4 * scale, ty - 16 * scale, 4.8 * scale, 16 * scale);
  ctx.fillStyle = '#2c6e46';
  for (let i = 0; i < 3; i++) {
    const tw = (26 - i * 6) * scale, tyy = ty - (14 + i * 13) * scale;
    ctx.beginPath();
    ctx.moveTo(tx - tw / 2, tyy);
    ctx.lineTo(tx, tyy - 22 * scale);
    ctx.lineTo(tx + tw / 2, tyy);
    ctx.closePath(); ctx.fill();
  }
  // Tiny ruined arch on the other side.
  ctx.strokeStyle = 'rgba(232,214,180,0.85)';
  ctx.lineWidth = 4.5 * scale;
  ctx.beginPath();
  ctx.moveTo(cx + wHalf * 0.34, y - 2);
  ctx.lineTo(cx + wHalf * 0.34, y - 30 * scale);
  ctx.quadraticCurveTo(cx + wHalf * 0.52, y - 42 * scale, cx + wHalf * 0.68, y - 28 * scale);
  ctx.lineTo(cx + wHalf * 0.68, y - 2);
  ctx.stroke();
}

// Suit glyphs: flame, wing, peak, star — shape carries the suit, not colour alone.
export function paintSuitIcon(ctx, suit, cx, cy, size, color) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = color;
  const s = size;
  if (suit === 'ember') {
    ctx.beginPath();
    ctx.moveTo(0, -s);
    ctx.bezierCurveTo(s * 0.75, -s * 0.25, s * 0.62, s * 0.45, s * 0.34, s * 0.78);
    ctx.bezierCurveTo(s * 0.14, s * 1.0, -s * 0.14, s * 1.0, -s * 0.34, s * 0.78);
    ctx.bezierCurveTo(-s * 0.62, s * 0.45, -s * 0.75, -s * 0.25, 0, -s);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,240,200,0.9)';
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.28);
    ctx.bezierCurveTo(s * 0.34, s * 0.12, s * 0.3, s * 0.55, 0, s * 0.8);
    ctx.bezierCurveTo(-s * 0.3, s * 0.55, -s * 0.34, s * 0.12, 0, -s * 0.28);
    ctx.fill();
  } else if (suit === 'gale') {
    for (let i = 0; i < 3; i++) {
      const yy = -s * 0.62 + i * s * 0.58;
      const len = s * (1.05 - i * 0.24);
      ctx.beginPath();
      ctx.moveTo(-len, yy + s * 0.34);
      ctx.quadraticCurveTo(-len * 0.1, yy - s * 0.42, len, yy - s * 0.1);
      ctx.quadraticCurveTo(len * 0.2, yy + s * 0.3, -len * 0.55, yy + s * 0.5);
      ctx.closePath(); ctx.fill();
    }
  } else if (suit === 'stone') {
    ctx.beginPath();
    ctx.moveTo(-s, s * 0.82);
    ctx.lineTo(-s * 0.34, -s * 0.55);
    ctx.lineTo(-s * 0.05, -s * 0.05);
    ctx.lineTo(s * 0.3, -s * 0.92);
    ctx.lineTo(s, s * 0.82);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,248,225,0.95)';
    ctx.beginPath();
    ctx.moveTo(s * 0.3, -s * 0.92);
    ctx.lineTo(s * 0.48, -s * 0.5);
    ctx.lineTo(s * 0.3, -s * 0.38);
    ctx.lineTo(s * 0.14, -s * 0.52);
    ctx.closePath(); ctx.fill();
  } else {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const ang = -Math.PI / 2 + (i * Math.PI) / 5;
      const rad = i % 2 === 0 ? s : s * 0.45;
      const px = Math.cos(ang) * rad, py = Math.sin(ang) * rad;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

// The dragon: layered wings, plated belly, horns, accessory per opponent.
// Faces left, toward the player. cx/cy is the chest, scale 1 ≈ 430px wide.
export function paintDragon(ctx, cx, cy, scale, palette, accessory, t, opts = {}) {
  const s = scale;
  const bob = Math.sin(t * 0.0016) * 6 * s;
  const flap = Math.sin(t * 0.0022) * (opts.flap ?? 1);
  const hurt = opts.hurt ? Math.sin(t * 0.09) * 3 : 0;
  ctx.save();
  ctx.translate(cx + hurt, cy + bob);
  ctx.scale(s, s);

  // Perch island under the claws.
  ctx.fillStyle = '#2a1748';
  ctx.beginPath();
  ctx.moveTo(-150, 118);
  ctx.quadraticCurveTo(-90, 168, -16, 216);
  ctx.quadraticCurveTo(0, 228, 16, 214);
  ctx.quadraticCurveTo(96, 164, 152, 118);
  ctx.closePath(); ctx.fill();
  blob(ctx, 0, 118, 152, 20, '#3c2a5e');
  blob(ctx, -30, 112, 104, 15, '#4c3872');

  // Tail sweeping right with a spade tip.
  ctx.strokeStyle = palette.body;
  ctx.lineCap = 'round';
  ctx.lineWidth = 30;
  ctx.beginPath();
  ctx.moveTo(70, 66);
  ctx.bezierCurveTo(150, 84, 196, 52, 214, -6 + Math.sin(t * 0.002) * 8);
  ctx.stroke();
  ctx.lineWidth = 17;
  ctx.beginPath();
  ctx.moveTo(196, 30);
  ctx.bezierCurveTo(212, 8, 216, -4, 214, -14 + Math.sin(t * 0.002) * 8);
  ctx.stroke();
  ctx.fillStyle = palette.wing;
  const tipY = -16 + Math.sin(t * 0.002) * 8;
  ctx.beginPath();
  ctx.moveTo(214, tipY - 26);
  ctx.quadraticCurveTo(238, tipY + 2, 214, tipY + 22);
  ctx.quadraticCurveTo(192, tipY + 2, 214, tipY - 26);
  ctx.fill();

  // Far wing, darker, behind the body.
  paintWing(ctx, 26, -46, 0.82, palette.wing, flap * 0.7, true);

  // Cloak of stars behind the shoulders (Nyx).
  if (accessory === 'cloak') {
    ctx.fillStyle = '#241247';
    ctx.beginPath();
    ctx.moveTo(-58, -58);
    ctx.bezierCurveTo(30, -84, 96, -40, 104, 40);
    ctx.bezierCurveTo(70, 96, 6, 108, -44, 84);
    ctx.bezierCurveTo(-84, 30, -84, -30, -58, -58);
    ctx.fill();
    for (let i = 0; i < 16; i++) {
      ctx.fillStyle = `rgba(230,212,255,${0.5 + hash(i + 8) * 0.5})`;
      ctx.beginPath();
      ctx.arc(-50 + hash(i) * 140, -50 + hash(i + 40) * 130, 1.6 + hash(i + 80) * 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Body: chest to haunch.
  const bodyGrad = vgrad(ctx, 0, -90, 220, [[0, palette.body], [1, shade(palette.body, -38)]]);
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.moveTo(-84, -34);
  ctx.bezierCurveTo(-96, 30, -70, 92, -18, 112);
  ctx.bezierCurveTo(38, 128, 96, 104, 108, 48);
  ctx.bezierCurveTo(116, -6, 84, -58, 30, -76);
  ctx.bezierCurveTo(-24, -92, -72, -76, -84, -34);
  ctx.fill();

  // Plated belly.
  ctx.fillStyle = palette.belly;
  ctx.beginPath();
  ctx.moveTo(-78, -6);
  ctx.bezierCurveTo(-76, 52, -48, 96, -4, 108);
  ctx.bezierCurveTo(26, 112, 44, 96, 46, 66);
  ctx.bezierCurveTo(30, 22, -16, -22, -78, -6);
  ctx.fill();
  ctx.strokeStyle = 'rgba(90,50,20,0.35)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 5; i++) {
    const yy = 8 + i * 21;
    ctx.beginPath();
    ctx.moveTo(-72 + i * 4, yy);
    ctx.quadraticCurveTo(-16, yy + 13, 38 - i * 3, yy - 2);
    ctx.stroke();
  }

  // Back spines.
  ctx.fillStyle = palette.wing;
  for (let i = 0; i < 6; i++) {
    const px = -34 + i * 24;
    const py = -82 + Math.sin(i * 0.9) * 10 + i * 7;
    ctx.beginPath();
    ctx.moveTo(px - 10, py + 16);
    ctx.lineTo(px + 3, py - 20);
    ctx.lineTo(px + 14, py + 14);
    ctx.closePath(); ctx.fill();
  }

  // Stone armour plates (Brother Basalt).
  if (accessory === 'armor') {
    ctx.fillStyle = '#6b563e';
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 3; col++) {
        const px = -58 + col * 42 + (row % 2) * 18;
        const py = -34 + row * 40;
        rr(ctx, px, py, 38, 34, 9); ctx.fill();
        ctx.strokeStyle = 'rgba(255,220,160,0.5)';
        ctx.lineWidth = 2;
        rr(ctx, px, py, 38, 34, 9); ctx.stroke();
      }
    }
  }

  // Near wing, big membrane with finger struts.
  paintWing(ctx, 8, -58, 1.12, palette.wing, flap, false);

  // Legs and claws gripping the perch.
  ctx.fillStyle = shade(palette.body, -18);
  ctx.beginPath();
  ctx.ellipse(66, 92, 40, 34, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(-52, 96, 30, 26, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = palette.horn;
  for (const fx of [-78, -56, -34, 44, 68, 92]) {
    ctx.beginPath();
    ctx.moveTo(fx, 116);
    ctx.lineTo(fx + 7, 132);
    ctx.lineTo(fx + 15, 115);
    ctx.closePath(); ctx.fill();
  }
  // Forearm raised, claws out.
  ctx.strokeStyle = palette.body;
  ctx.lineWidth = 21;
  ctx.beginPath();
  ctx.moveTo(-66, 6);
  ctx.quadraticCurveTo(-118, 22, -128, 62 + Math.sin(t * 0.003) * 5);
  ctx.stroke();
  ctx.fillStyle = palette.horn;
  for (let i = 0; i < 3; i++) {
    const px = -140 + i * 13;
    const py = 66 + Math.sin(t * 0.003) * 5;
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(px - 4, py + 19);
    ctx.lineTo(px + 8, py + 4);
    ctx.closePath(); ctx.fill();
  }

  // Neck rising to the head.
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.moveTo(-88, -20);
  ctx.bezierCurveTo(-128, -58, -132, -104, -108, -138);
  ctx.bezierCurveTo(-92, -158, -60, -156, -48, -132);
  ctx.bezierCurveTo(-34, -96, -38, -52, -30, -18);
  ctx.bezierCurveTo(-52, 2, -76, 0, -88, -20);
  ctx.fill();
  ctx.fillStyle = palette.belly;
  ctx.beginPath();
  ctx.moveTo(-104, -44);
  ctx.bezierCurveTo(-118, -84, -114, -116, -98, -136);
  ctx.bezierCurveTo(-84, -112, -76, -72, -72, -34);
  ctx.bezierCurveTo(-84, -26, -98, -30, -104, -44);
  ctx.fill();

  // Flowing scarf (Sella).
  if (accessory === 'scarf') {
    ctx.fillStyle = '#ffd166';
    ctx.beginPath();
    ctx.moveTo(-96, -118);
    ctx.bezierCurveTo(-30, -104, 26, -122, 78, -96 + Math.sin(t * 0.004) * 9);
    ctx.bezierCurveTo(30, -84, -34, -82, -92, -96);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f4a950';
    ctx.beginPath();
    ctx.moveTo(-70, -100);
    ctx.bezierCurveTo(-16, -76, 30, -80, 64, -58 + Math.sin(t * 0.004 + 1) * 10);
    ctx.bezierCurveTo(22, -52, -30, -58, -66, -82);
    ctx.closePath(); ctx.fill();
  }

  paintDragonHead(ctx, -112, -146, palette, accessory, t);

  // A kite on a string, bobbing off the tail (Pip).
  if (accessory === 'kite') {
    const kx = 238 + Math.sin(t * 0.0024) * 14;
    const ky = -128 + Math.cos(t * 0.003) * 12;
    ctx.strokeStyle = 'rgba(255,240,210,0.75)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(214, tipY);
    ctx.quadraticCurveTo(248, -70, kx, ky + 26);
    ctx.stroke();
    ctx.fillStyle = '#ffcf5c';
    ctx.beginPath();
    ctx.moveTo(kx, ky - 34); ctx.lineTo(kx + 25, ky); ctx.lineTo(kx, ky + 40); ctx.lineTo(kx - 25, ky);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#e05e3a';
    ctx.beginPath();
    ctx.moveTo(kx, ky - 34); ctx.lineTo(kx + 25, ky); ctx.lineTo(kx, ky);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#ffcf5c';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(kx, ky + 40);
    ctx.quadraticCurveTo(kx - 12, ky + 66, kx + 6, ky + 88);
    ctx.stroke();
  }
  ctx.restore();
}

function paintWing(ctx, ox, oy, scale, color, flap, far) {
  ctx.save();
  ctx.translate(ox, oy);
  ctx.scale(scale, scale);
  ctx.rotate(-0.1 - flap * 0.13);
  ctx.fillStyle = far ? shade(color, -26) : color;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(46, -96, 118, -148, 196, -152);
  ctx.bezierCurveTo(168, -104, 172, -76, 196, -40);
  ctx.bezierCurveTo(158, -52, 140, -30, 150, 6);
  ctx.bezierCurveTo(116, -12, 96, 8, 96, 40);
  ctx.bezierCurveTo(58, 18, 24, 22, 0, 30);
  ctx.closePath();
  ctx.globalAlpha = far ? 0.85 : 0.96;
  ctx.fill();
  ctx.globalAlpha = 1;
  // Membrane shading + finger struts.
  ctx.fillStyle = 'rgba(255,190,120,0.16)';
  ctx.beginPath();
  ctx.moveTo(6, -4);
  ctx.bezierCurveTo(52, -88, 116, -134, 182, -144);
  ctx.bezierCurveTo(120, -104, 62, -52, 26, 12);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(30,10,40,0.45)';
  ctx.lineWidth = 4;
  for (const [tx, ty] of [[196, -152], [196, -40], [150, 6], [96, 40]]) {
    ctx.beginPath();
    ctx.moveTo(2, 2);
    ctx.quadraticCurveTo(tx * 0.55, ty * 0.72 - 16, tx, ty);
    ctx.stroke();
  }
  ctx.restore();
}

function paintDragonHead(ctx, hx, hy, palette, accessory, t) {
  ctx.save();
  ctx.translate(hx, hy);
  // Horns sweeping back.
  ctx.fillStyle = palette.horn;
  for (const [ox, oy, len, bend] of [[16, -26, 86, 30], [30, -12, 66, 24]]) {
    ctx.beginPath();
    ctx.moveTo(ox, oy);
    ctx.quadraticCurveTo(ox + len * 0.6, oy - bend, ox + len, oy - bend * 0.4);
    ctx.quadraticCurveTo(ox + len * 0.55, oy + 8, ox + 6, oy + 16);
    ctx.closePath(); ctx.fill();
  }
  // Ear fin.
  ctx.fillStyle = palette.wing;
  ctx.beginPath();
  ctx.moveTo(26, -6);
  ctx.quadraticCurveTo(66, -22, 78, 8);
  ctx.quadraticCurveTo(52, 22, 28, 18);
  ctx.closePath(); ctx.fill();
  // Skull and snout, facing left.
  const grad = vgrad(ctx, 0, -44, 96, [[0, palette.body], [1, shade(palette.body, -30)]]);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(38, -30);
  ctx.bezierCurveTo(6, -46, -34, -40, -58, -20);
  ctx.bezierCurveTo(-84, -12, -96, -2, -94, 8);
  ctx.bezierCurveTo(-92, 18, -70, 20, -48, 18);
  ctx.bezierCurveTo(-16, 26, 22, 24, 38, 8);
  ctx.bezierCurveTo(48, -6, 48, -20, 38, -30);
  ctx.fill();
  // Lower jaw with teeth.
  ctx.fillStyle = shade(palette.body, -16);
  ctx.beginPath();
  ctx.moveTo(-88, 16);
  ctx.bezierCurveTo(-52, 34, -6, 36, 30, 20);
  ctx.bezierCurveTo(18, 44, -30, 52, -62, 42);
  ctx.bezierCurveTo(-84, 36, -92, 26, -88, 16);
  ctx.fill();
  ctx.fillStyle = '#fff6dd';
  for (let i = 0; i < 5; i++) {
    const tx = -84 + i * 17;
    ctx.beginPath();
    ctx.moveTo(tx, 15);
    ctx.lineTo(tx + 5, 27);
    ctx.lineTo(tx + 11, 15);
    ctx.closePath(); ctx.fill();
  }
  for (let i = 0; i < 3; i++) {
    const tx = -70 + i * 20;
    ctx.beginPath();
    ctx.moveTo(tx, 38);
    ctx.lineTo(tx + 5, 27);
    ctx.lineTo(tx + 11, 38);
    ctx.closePath(); ctx.fill();
  }
  // Nostril smoke curls.
  ctx.strokeStyle = 'rgba(240,230,255,0.5)';
  ctx.lineWidth = 3.4;
  ctx.lineCap = 'round';
  for (let i = 0; i < 2; i++) {
    const ph = (t * 0.0006 + i * 0.5) % 1;
    ctx.globalAlpha = 0.55 * (1 - ph);
    ctx.beginPath();
    ctx.arc(-96 - ph * 26, -2 - ph * 30, 4 + ph * 9, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  blob(ctx, -82, 2, 4.5, 3.4, 'rgba(40,14,20,0.8)');
  // Brow ridge and glowing eye.
  ctx.fillStyle = shade(palette.body, -34);
  ctx.beginPath();
  ctx.moveTo(-44, -26);
  ctx.quadraticCurveTo(-18, -36, 2, -24);
  ctx.quadraticCurveTo(-20, -14, -44, -16);
  ctx.closePath(); ctx.fill();
  const glow = ctx.createRadialGradient(-22, -12, 1, -22, -12, 17);
  glow.addColorStop(0, palette.eye);
  glow.addColorStop(1, 'rgba(255,210,90,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(-22, -12, 17, 0, Math.PI * 2); ctx.fill();
  blob(ctx, -22, -12, 6.4, 7.4, palette.eye);
  blob(ctx, -23, -12, 2.2, 5.6, '#1c0d10');
  // Cheek spines.
  ctx.fillStyle = palette.wing;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(24 + i * 4, 8 + i * 12);
    ctx.lineTo(52 + i * 6, 14 + i * 12);
    ctx.lineTo(26 + i * 4, 22 + i * 12);
    ctx.closePath(); ctx.fill();
  }
  // The Ember Crown itself (Vorath).
  if (accessory === 'crown') {
    ctx.fillStyle = '#f7b733';
    ctx.beginPath();
    ctx.moveTo(-34, -38);
    ctx.lineTo(-30, -66); ctx.lineTo(-14, -46);
    ctx.lineTo(0, -74); ctx.lineTo(12, -46);
    ctx.lineTo(28, -64); ctx.lineTo(30, -36);
    ctx.quadraticCurveTo(0, -28, -34, -38);
    ctx.fill();
    ctx.fillStyle = '#e23b3b';
    blob(ctx, -2, -42, 6, 7.4, '#e23b3b');
    blob(ctx, -22, -40, 4, 5, '#2fd4c4');
    blob(ctx, 20, -40, 4, 5, '#b78cff');
    const shine = ctx.createRadialGradient(0, -56, 2, 0, -56, 46);
    shine.addColorStop(0, 'rgba(255,220,120,0.5)');
    shine.addColorStop(1, 'rgba(255,220,120,0)');
    ctx.fillStyle = shine;
    ctx.beginPath(); ctx.arc(0, -56, 46, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

// Darken/lighten a #rrggbb colour by an amount.
export function shade(hex, amount) {
  const n = parseInt(hex.slice(1), 16);
  const clamp = (v) => Math.max(0, Math.min(255, v));
  const r = clamp((n >> 16) + amount);
  const g = clamp(((n >> 8) & 0xff) + amount);
  const b = clamp((n & 0xff) + amount);
  return `rgb(${r},${g},${b})`;
}

// The player: a sky-knight bust, plumed helm, glowing visor, star emblem.
export function paintKnight(ctx, cx, cy, scale, t, opts = {}) {
  const s = scale;
  const bob = Math.sin(t * 0.0018 + 2) * 4 * s;
  ctx.save();
  ctx.translate(cx, cy + bob);
  ctx.scale(s, s);
  // Cape flowing behind.
  ctx.fillStyle = '#7c1f3d';
  ctx.beginPath();
  ctx.moveTo(-58, -18);
  ctx.bezierCurveTo(-104, 30, -98, 96, -62, 132);
  ctx.bezierCurveTo(-30, 104, -6, 108, 22, 128);
  ctx.bezierCurveTo(4, 70, -14, 8, -58, -18);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,150,120,0.25)';
  ctx.beginPath();
  ctx.moveTo(-58, -18);
  ctx.bezierCurveTo(-88, 34, -84, 88, -58, 120);
  ctx.bezierCurveTo(-44, 66, -46, 16, -58, -18);
  ctx.fill();
  // Pauldrons.
  for (const sideSign of [-1, 1]) {
    const px = sideSign * 56;
    const grad = vgrad(ctx, px, 6, 76, [[0, '#c8d4e8'], [0.55, '#7e90b4'], [1, '#4c5d80']]);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(px, 44, 40, 36, sideSign * 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,205,110,0.85)';
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.ellipse(px, 44, 40, 36, sideSign * 0.25, Math.PI * 1.05, Math.PI * 1.75);
    ctx.stroke();
  }
  // Breastplate with a star emblem.
  const plate = vgrad(ctx, 0, 10, 130, [[0, '#dbe6f7'], [0.5, '#93a7c9'], [1, '#57698f']]);
  ctx.fillStyle = plate;
  ctx.beginPath();
  ctx.moveTo(-46, 16);
  ctx.bezierCurveTo(-52, 70, -38, 116, 0, 132);
  ctx.bezierCurveTo(38, 116, 52, 70, 46, 16);
  ctx.bezierCurveTo(22, 2, -22, 2, -46, 16);
  ctx.fill();
  ctx.strokeStyle = 'rgba(52,66,96,0.55)';
  ctx.lineWidth = 2.6;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(-42 + i * 5, 62 + i * 22);
    ctx.quadraticCurveTo(0, 76 + i * 22, 42 - i * 5, 62 + i * 22);
    ctx.stroke();
  }
  paintSuitIcon(ctx, 'star', 0, 48, 17, '#f7b733');
  // Helmet dome, plume, visor.
  const helm = vgrad(ctx, 0, -96, 110, [[0, '#eef3fd'], [0.55, '#a9bcdc'], [1, '#64769c']]);
  ctx.fillStyle = helm;
  ctx.beginPath();
  ctx.moveTo(-40, 14);
  ctx.bezierCurveTo(-46, -44, -28, -84, 0, -88);
  ctx.bezierCurveTo(28, -84, 46, -44, 40, 14);
  ctx.bezierCurveTo(20, 26, -20, 26, -40, 14);
  ctx.fill();
  ctx.fillStyle = '#e05e3a';
  ctx.beginPath();
  ctx.moveTo(-4, -88);
  ctx.bezierCurveTo(6, -126, 44, -138, 76, -118 + Math.sin(t * 0.004) * 5);
  ctx.bezierCurveTo(44, -104, 16, -92, 4, -78);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f7a83c';
  ctx.beginPath();
  ctx.moveTo(0, -84);
  ctx.bezierCurveTo(16, -112, 46, -120, 66, -108 + Math.sin(t * 0.004) * 5);
  ctx.bezierCurveTo(38, -98, 14, -88, 6, -76);
  ctx.closePath(); ctx.fill();
  // Visor slit with two ember eyes.
  ctx.fillStyle = '#141c30';
  rr(ctx, -32, -38, 64, 17, 8); ctx.fill();
  const eyeGlow = opts.hurt ? '#ff5a4e' : '#ffc46b';
  blob(ctx, -15, -29.5, 5.4, 3.6, eyeGlow);
  blob(ctx, 15, -29.5, 5.4, 3.6, eyeGlow);
  ctx.strokeStyle = 'rgba(52,66,96,0.7)';
  ctx.lineWidth = 2.4;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 11, -14);
    ctx.lineTo(i * 11, 8);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(255,205,110,0.9)';
  ctx.lineWidth = 3.6;
  ctx.beginPath();
  ctx.moveTo(-40, 12);
  ctx.quadraticCurveTo(0, 26, 40, 12);
  ctx.stroke();
  ctx.restore();
}

// --- Card illustration scenes ---------------------------------------------
// One painter per card, clipped into the card's art window by the caller.

function sceneSky(ctx, x, y, w, h, suit) {
  const tones = {
    ember: ['#3d1030', '#8f2d12', '#e05e3a'],
    gale: ['#0a2e3d', '#0d5a63', '#2fa8a0'],
    stone: ['#2e1f10', '#7a4d12', '#c98a2e'],
    star: ['#160b33', '#4b2a86', '#8a5fd6'],
  }[suit];
  ctx.fillStyle = vgrad(ctx, x, y, h, [[0, tones[0]], [0.62, tones[1]], [1, tones[2]]]);
  ctx.fillRect(x, y, w, h);
  for (let i = 0; i < 22; i++) {
    ctx.fillStyle = `rgba(255,244,214,${0.25 + hash(i + x) * 0.55})`;
    ctx.beginPath();
    ctx.arc(x + hash(i + 3) * w, y + hash(i + 9) * h * 0.55, 0.8 + hash(i) * 1.3, 0, Math.PI * 2);
    ctx.fill();
  }
  // Distant ridge line.
  ctx.fillStyle = 'rgba(16,8,32,0.55)';
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  for (let i = 0; i <= 6; i++) {
    ctx.lineTo(x + (w / 6) * i, y + h * (0.78 - hash(i + 21) * 0.2));
  }
  ctx.lineTo(x + w, y + h);
  ctx.closePath(); ctx.fill();
}

function flameShape(ctx, cx, cy, size, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(cx, cy - size);
  ctx.bezierCurveTo(cx + size * 0.72, cy - size * 0.2, cx + size * 0.6, cy + size * 0.5, cx + size * 0.32, cy + size * 0.8);
  ctx.bezierCurveTo(cx + size * 0.12, cy + size, cx - size * 0.12, cy + size, cx - size * 0.32, cy + size * 0.8);
  ctx.bezierCurveTo(cx - size * 0.6, cy + size * 0.5, cx - size * 0.72, cy - size * 0.2, cx, cy - size);
  ctx.fill();
}

const CARD_SCENES = {
  ember_bolt(ctx, x, y, w, h, t) {
    const cx = x + w / 2, cy = y + h / 2;
    ctx.strokeStyle = '#ffd98a';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.3, y + 8);
    ctx.lineTo(cx + 4, cy - 6);
    ctx.lineTo(cx - 14, cy + 2);
    ctx.lineTo(cx + w * 0.26, y + h - 10);
    ctx.stroke();
    flameShape(ctx, cx, cy + 4, 34 + Math.sin(t * 0.01) * 3, '#ff7a2f');
    flameShape(ctx, cx, cy + 12, 19, '#ffc46b');
    flameShape(ctx, cx, cy + 18, 10, '#fff3c4');
  },
  cinder_rain(ctx, x, y, w, h, t) {
    const cx = x + w / 2;
    ctx.fillStyle = '#2a1748';
    ctx.beginPath();
    ctx.moveTo(x + 8, y + h);
    ctx.lineTo(cx - 26, y + h * 0.42);
    ctx.lineTo(cx + 26, y + h * 0.42);
    ctx.lineTo(x + w - 8, y + h);
    ctx.closePath(); ctx.fill();
    blob(ctx, cx, y + h * 0.42, 27, 8, '#ff7a2f');
    ctx.strokeStyle = '#ffb35c';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx - 6, y + h * 0.46);
    ctx.quadraticCurveTo(cx - 16, y + h * 0.72, cx - 30, y + h);
    ctx.moveTo(cx + 10, y + h * 0.46);
    ctx.quadraticCurveTo(cx + 22, y + h * 0.7, cx + 36, y + h);
    ctx.stroke();
    for (let i = 0; i < 26; i++) {
      const px = x + hash(i + 4) * w;
      const py = y + ((hash(i + 14) * h + t * 0.05 * (1 + hash(i))) % h);
      flameShape(ctx, px, py, 5 + hash(i + 2) * 6, i % 3 ? '#ff8a3c' : '#ffc46b');
    }
  },
  kindle(ctx, x, y, w, h, t) {
    const cx = x + w / 2, cy = y + h * 0.62;
    ctx.strokeStyle = '#5a3a1e';
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - 38, cy + 26); ctx.lineTo(cx + 30, cy + 12);
    ctx.moveTo(cx + 38, cy + 26); ctx.lineTo(cx - 30, cy + 12);
    ctx.stroke();
    flameShape(ctx, cx, cy - 8, 40 + Math.sin(t * 0.012) * 4, '#ff7a2f');
    flameShape(ctx, cx - 16, cy + 2, 24, '#f75c2e');
    flameShape(ctx, cx + 16, cy + 2, 24, '#f75c2e');
    flameShape(ctx, cx, cy + 4, 22, '#ffc46b');
    flameShape(ctx, cx, cy + 12, 11, '#fff3c4');
    for (let i = 0; i < 12; i++) {
      const py = cy - 30 - ((hash(i) * 40 + t * 0.03) % 46);
      blob(ctx, cx + Math.sin(i * 3 + t * 0.004) * 22, py, 2.2, 2.2, '#ffd98a');
    }
  },
  phoenix(ctx, x, y, w, h, t) {
    const cx = x + w / 2, cy = y + h * 0.52;
    const flap = Math.sin(t * 0.008) * 8;
    for (const sign of [-1, 1]) {
      ctx.fillStyle = sign < 0 ? '#e05e3a' : '#f75c2e';
      ctx.beginPath();
      ctx.moveTo(cx, cy - 6);
      ctx.bezierCurveTo(cx + sign * 44, cy - 46 - flap, cx + sign * 62, cy - 30 - flap, cx + sign * 64, cy - 6);
      ctx.bezierCurveTo(cx + sign * 44, cy - 2, cx + sign * 30, cy + 10, cx + sign * 12, cy + 12);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffb35c';
      ctx.beginPath();
      ctx.moveTo(cx, cy - 2);
      ctx.bezierCurveTo(cx + sign * 32, cy - 30 - flap, cx + sign * 46, cy - 20 - flap, cx + sign * 48, cy - 2);
      ctx.bezierCurveTo(cx + sign * 30, cy + 4, cx + sign * 16, cy + 10, cx, cy + 10);
      ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = '#ff8a3c';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 6, 15, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    blob(ctx, cx, cy - 24, 11, 11, '#ffa04e');
    ctx.fillStyle = '#ffd98a';
    ctx.beginPath();
    ctx.moveTo(cx + 8, cy - 26); ctx.lineTo(cx + 22, cy - 21); ctx.lineTo(cx + 8, cy - 17);
    ctx.closePath(); ctx.fill();
    blob(ctx, cx + 4, cy - 27, 2.6, 2.6, '#2a0e10');
    for (let i = -2; i <= 2; i++) {
      flameShape(ctx, cx + i * 9, cy + 40 + Math.abs(i) * 4, 15 - Math.abs(i) * 2, i % 2 ? '#f75c2e' : '#ffb35c');
    }
    flameShape(ctx, cx, cy - 42, 12, '#ffc46b');
  },
  inferno(ctx, x, y, w, h, t) {
    const cx = x + w / 2, cy = y + h * 0.58;
    ctx.fillStyle = '#f7b733';
    ctx.beginPath();
    ctx.moveTo(cx - 46, cy + 16);
    ctx.lineTo(cx - 40, cy - 30); ctx.lineTo(cx - 18, cy - 6);
    ctx.lineTo(cx, cy - 44); ctx.lineTo(cx + 18, cy - 6);
    ctx.lineTo(cx + 40, cy - 30); ctx.lineTo(cx + 46, cy + 16);
    ctx.quadraticCurveTo(cx, cy + 28, cx - 46, cy + 16);
    ctx.fill();
    blob(ctx, cx, cy + 8, 8, 9.6, '#e23b3b');
    blob(ctx, cx - 28, cy + 10, 5, 6, '#2fd4c4');
    blob(ctx, cx + 28, cy + 10, 5, 6, '#b78cff');
    for (let i = -3; i <= 3; i++) {
      flameShape(ctx, cx + i * 17, cy - 34 - (3 - Math.abs(i)) * 7, 13 + Math.sin(t * 0.01 + i) * 2.4,
        i % 2 ? '#ff7a2f' : '#ffc46b');
    }
    flameShape(ctx, cx, cy + 44, 20, '#f75c2e');
  },
  gust_blade(ctx, x, y, w, h, t) {
    const cx = x + w / 2, cy = y + h / 2;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.6 + Math.sin(t * 0.004) * 0.05);
    const blade = vgrad(ctx, 0, -52, 104, [[0, '#eafffb'], [0.6, '#8fe8dc'], [1, '#2fa8a0']]);
    ctx.fillStyle = blade;
    ctx.beginPath();
    ctx.moveTo(0, -56);
    ctx.quadraticCurveTo(15, -10, 9, 34);
    ctx.lineTo(-9, 34);
    ctx.quadraticCurveTo(-13, -14, 0, -56);
    ctx.fill();
    ctx.fillStyle = '#0d5a63';
    rr(ctx, -20, 34, 40, 9, 4); ctx.fill();
    ctx.fillStyle = '#123a44';
    rr(ctx, -5, 43, 10, 24, 4); ctx.fill();
    blob(ctx, 0, 71, 6.4, 6.4, '#2fd4c4');
    ctx.restore();
    ctx.strokeStyle = 'rgba(168,255,242,0.75)';
    ctx.lineWidth = 3.4;
    ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const yy = y + 20 + i * 26;
      ctx.beginPath();
      ctx.moveTo(x + 8, yy);
      ctx.bezierCurveTo(x + w * 0.4, yy - 14, x + w * 0.62, yy + 12, x + w - 10, yy - 4);
      ctx.stroke();
    }
  },
  sky_serpent(ctx, x, y, w, h, t) {
    const cx = x + w / 2, cy = y + h / 2;
    const sway = Math.sin(t * 0.005) * 5;
    ctx.strokeStyle = '#2fa8a0';
    ctx.lineCap = 'round';
    ctx.lineWidth = 17;
    ctx.beginPath();
    ctx.moveTo(cx - 52, cy + 34);
    ctx.bezierCurveTo(cx - 20, cy - 26, cx + 26, cy + 30, cx + 40 + sway, cy - 26);
    ctx.stroke();
    ctx.strokeStyle = '#a8fff2';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(cx - 52, cy + 38);
    ctx.bezierCurveTo(cx - 20, cy - 18, cx + 26, cy + 36, cx + 40 + sway, cy - 18);
    ctx.stroke();
    for (const [fx, fy] of [[-34, 6], [-2, 12], [28, 2]]) {
      ctx.fillStyle = '#ffd166';
      ctx.beginPath();
      ctx.moveTo(cx + fx, cy + fy - 8);
      ctx.quadraticCurveTo(cx + fx + 4, cy + fy - 30, cx + fx + 16, cy + fy - 26);
      ctx.quadraticCurveTo(cx + fx + 10, cy + fy - 12, cx + fx + 12, cy + fy - 2);
      ctx.closePath(); ctx.fill();
    }
    blob(ctx, cx + 44 + sway, cy - 32, 15, 12, '#35bdb0');
    ctx.fillStyle = '#ffd166';
    ctx.beginPath();
    ctx.moveTo(cx + 34 + sway, cy - 42);
    ctx.lineTo(cx + 26 + sway, cy - 58);
    ctx.lineTo(cx + 44 + sway, cy - 46);
    ctx.closePath(); ctx.fill();
    blob(ctx, cx + 48 + sway, cy - 35, 3.2, 3.2, '#0a2e3d');
    ctx.strokeStyle = '#ff8a9e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx + 58 + sway, cy - 28);
    ctx.lineTo(cx + 70 + sway, cy - 24);
    ctx.stroke();
  },
  tailwind(ctx, x, y, w, h, t) {
    for (let i = 0; i < 5; i++) {
      const fx = x + 24 + i * (w - 48) / 4 + Math.sin(t * 0.005 + i * 1.6) * 5;
      const fy = y + h * 0.3 + (i % 2) * 26 + Math.cos(t * 0.006 + i) * 6;
      ctx.save();
      ctx.translate(fx, fy);
      ctx.rotate(0.7 + Math.sin(t * 0.004 + i) * 0.18);
      ctx.fillStyle = i % 2 ? '#a8fff2' : '#2fd4c4';
      ctx.beginPath();
      ctx.moveTo(0, -30);
      ctx.bezierCurveTo(13, -12, 13, 14, 0, 30);
      ctx.bezierCurveTo(-13, 14, -13, -12, 0, -30);
      ctx.fill();
      ctx.strokeStyle = 'rgba(10,46,61,0.6)';
      ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(0, -28); ctx.lineTo(0, 34); ctx.stroke();
      ctx.restore();
    }
    ctx.strokeStyle = 'rgba(168,255,242,0.8)';
    ctx.lineWidth = 3.6;
    ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const yy = y + h - 16 - i * 13;
      ctx.beginPath();
      ctx.moveTo(x + 10, yy);
      ctx.lineTo(x + w - 34 - i * 18, yy);
      ctx.stroke();
    }
  },
  cyclone(ctx, x, y, w, h, t) {
    const cx = x + w / 2;
    for (let i = 0; i < 7; i++) {
      const yy = y + 14 + i * (h - 30) / 6;
      const rw = (w * 0.42) * (1 - i * 0.11) + Math.sin(t * 0.02 + i * 1.4) * 4;
      ctx.strokeStyle = i % 2 ? 'rgba(168,255,242,0.9)' : 'rgba(47,212,196,0.85)';
      ctx.lineWidth = 7 - i * 0.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.ellipse(cx + Math.sin(t * 0.01 + i) * 4, yy, rw, 9, 0, Math.PI * 0.08, Math.PI * 1.25);
      ctx.stroke();
    }
    for (let i = 0; i < 9; i++) {
      const ang = t * 0.006 + i * 2.4;
      blob(ctx, cx + Math.cos(ang) * w * 0.36, y + 18 + hash(i) * (h - 36), 3.2, 3.2, '#eafffb');
    }
  },
  zephyr_ward(ctx, x, y, w, h, t) {
    const cx = x + w / 2, cy = y + h * 0.78;
    const dome = ctx.createRadialGradient(cx, cy, 8, cx, cy, 62);
    dome.addColorStop(0, 'rgba(168,255,242,0.12)');
    dome.addColorStop(0.8, 'rgba(47,212,196,0.28)');
    dome.addColorStop(1, 'rgba(47,212,196,0.65)');
    ctx.fillStyle = dome;
    ctx.beginPath();
    ctx.arc(cx, cy, 62, Math.PI, 0);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#a8fff2';
    ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.arc(cx, cy, 62, Math.PI, 0); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, 46, Math.PI, 0); ctx.stroke();
    paintSuitIcon(ctx, 'gale', cx, cy - 34, 17, '#eafffb');
    blob(ctx, cx, cy + 4, 44, 9, 'rgba(10,46,61,0.65)');
    for (let i = 0; i < 6; i++) {
      const ang = Math.PI + (i / 5) * Math.PI;
      blob(ctx, cx + Math.cos(ang) * 62, cy + Math.sin(ang) * 62, 3.4, 3.4, '#eafffb');
    }
  },
  stone_guard(ctx, x, y, w, h) {
    const cx = x + w / 2, cy = y + h / 2;
    const grad = vgrad(ctx, cx, cy - 52, 104, [[0, '#a9bcdc'], [0.55, '#7e90b4'], [1, '#4c5d80']]);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(cx - 40, cy - 44);
    ctx.quadraticCurveTo(cx, cy - 58, cx + 40, cy - 44);
    ctx.bezierCurveTo(cx + 42, cy + 8, cx + 26, cy + 40, cx, cy + 56);
    ctx.bezierCurveTo(cx - 26, cy + 40, cx - 42, cy + 8, cx - 40, cy - 44);
    ctx.fill();
    ctx.strokeStyle = '#f2b13c';
    ctx.lineWidth = 4.4;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,227,161,0.8)';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(cx - 30, cy - 36);
    ctx.quadraticCurveTo(cx, cy - 46, cx + 30, cy - 36);
    ctx.bezierCurveTo(cx + 31, cy + 6, cx + 19, cy + 32, cx, cy + 45);
    ctx.bezierCurveTo(cx - 19, cy + 32, cx - 31, cy + 6, cx - 30, cy - 36);
    ctx.stroke();
    paintSuitIcon(ctx, 'stone', cx, cy - 2, 19, '#ffe3a1');
    blob(ctx, cx - 26, cy - 34, 3.6, 3.6, '#ffe3a1');
    blob(ctx, cx + 26, cy - 34, 3.6, 3.6, '#ffe3a1');
  },
  granite_golem(ctx, x, y, w, h, t) {
    const cx = x + w / 2, cy = y + h * 0.56;
    const rock = '#8a7a68', dark = '#5d4f3e', lite = '#b3a189';
    ctx.fillStyle = dark;
    rr(ctx, cx - 52, cy - 16, 24, 52, 10); ctx.fill();
    rr(ctx, cx + 28, cy - 16, 24, 52, 10); ctx.fill();
    ctx.fillStyle = rock;
    rr(ctx, cx - 34, cy - 44, 68, 66, 14); ctx.fill();
    ctx.fillStyle = lite;
    rr(ctx, cx - 34, cy - 44, 68, 20, 12); ctx.fill();
    ctx.strokeStyle = 'rgba(40,28,16,0.55)';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(cx - 20, cy - 20); ctx.lineTo(cx - 6, cy + 2); ctx.lineTo(cx - 16, cy + 18);
    ctx.moveTo(cx + 24, cy - 30); ctx.lineTo(cx + 12, cy - 8);
    ctx.stroke();
    ctx.fillStyle = rock;
    rr(ctx, cx - 20, cy - 74, 40, 34, 9); ctx.fill();
    ctx.fillStyle = lite;
    rr(ctx, cx - 20, cy - 74, 40, 12, 8); ctx.fill();
    const eye = 0.75 + Math.sin(t * 0.006) * 0.25;
    blob(ctx, cx - 9, cy - 56, 4.2, 4.2, `rgba(255,183,3,${eye})`);
    blob(ctx, cx + 9, cy - 56, 4.2, 4.2, `rgba(255,183,3,${eye})`);
    ctx.fillStyle = dark;
    rr(ctx, cx - 13, cy - 46, 26, 5, 2); ctx.fill();
    // Moss and a crystal heart.
    blob(ctx, cx - 26, cy - 70, 13, 7, '#55a05e');
    blob(ctx, cx + 30, cy - 40, 11, 6, '#55a05e');
    ctx.fillStyle = '#f2b13c';
    ctx.beginPath();
    ctx.moveTo(cx, cy - 26); ctx.lineTo(cx + 9, cy - 12); ctx.lineTo(cx, cy + 4); ctx.lineTo(cx - 9, cy - 12);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = dark;
    rr(ctx, cx - 30, cy + 20, 22, 30, 7); ctx.fill();
    rr(ctx, cx + 8, cy + 20, 22, 30, 7); ctx.fill();
  },
  quake(ctx, x, y, w, h, t) {
    const cx = x + w / 2, cy = y + h * 0.6;
    ctx.fillStyle = '#4c3872';
    ctx.beginPath();
    ctx.moveTo(x + 6, cy);
    ctx.lineTo(cx - 14, cy - 8);
    ctx.lineTo(cx - 4, cy + 14);
    ctx.lineTo(cx - 22, cy + 44);
    ctx.lineTo(x + 20, cy + 40);
    ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx + 12, cy - 10);
    ctx.lineTo(x + w - 6, cy - 2);
    ctx.lineTo(x + w - 18, cy + 42);
    ctx.lineTo(cx + 26, cy + 46);
    ctx.lineTo(cx + 6, cy + 12);
    ctx.closePath(); ctx.fill();
    blob(ctx, x + w * 0.26, cy - 4, w * 0.24, 9, '#55a05e');
    blob(ctx, x + w * 0.74, cy - 8, w * 0.24, 9, '#55a05e');
    ctx.strokeStyle = '#ffd98a';
    ctx.lineWidth = 3.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx + 2, cy - 46);
    ctx.lineTo(cx - 8, cy - 18);
    ctx.lineTo(cx + 4, cy - 16);
    ctx.lineTo(cx - 4, cy + 12);
    ctx.stroke();
    for (let i = 0; i < 3; i++) {
      const rad = 26 + i * 20 + Math.sin(t * 0.008 + i) * 3;
      ctx.strokeStyle = `rgba(255,217,138,${0.75 - i * 0.2})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(cx, cy + 16, rad, rad * 0.3, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    for (const [rx, ry] of [[-52, -34], [48, -44], [30, -18], [-34, -52]]) {
      ctx.fillStyle = '#8a7a68';
      ctx.beginPath();
      ctx.moveTo(cx + rx, cy + ry);
      ctx.lineTo(cx + rx + 11, cy + ry + 5);
      ctx.lineTo(cx + rx + 5, cy + ry + 15);
      ctx.lineTo(cx + rx - 6, cy + ry + 9);
      ctx.closePath(); ctx.fill();
    }
  },
  spring_mend(ctx, x, y, w, h, t) {
    const cx = x + w / 2;
    ctx.fillStyle = '#3c2a5e';
    ctx.beginPath();
    ctx.moveTo(x + 4, y + h);
    ctx.lineTo(x + 4, y + 26);
    ctx.quadraticCurveTo(cx, y + 6, x + w - 4, y + 26);
    ctx.lineTo(x + w - 4, y + h);
    ctx.lineTo(x + w - 34, y + h);
    ctx.lineTo(x + w - 34, y + 44);
    ctx.quadraticCurveTo(cx, y + 30, x + 34, y + 44);
    ctx.lineTo(x + 34, y + h);
    ctx.closePath(); ctx.fill();
    const fall = vgrad(ctx, cx, y + 26, h, [[0, 'rgba(200,245,255,0.95)'], [1, 'rgba(80,180,230,0.75)']]);
    ctx.fillStyle = fall;
    rr(ctx, cx - 15, y + 28, 30, h - 44, 12); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.8)';
    ctx.lineWidth = 2.6;
    for (let i = 0; i < 3; i++) {
      const lx = cx - 8 + i * 8;
      ctx.beginPath();
      ctx.moveTo(lx, y + 34);
      ctx.quadraticCurveTo(lx + Math.sin(t * 0.01 + i) * 3, y + h * 0.55, lx, y + h - 22);
      ctx.stroke();
    }
    blob(ctx, cx, y + h - 14, 46, 11, 'rgba(120,220,250,0.8)');
    blob(ctx, cx, y + h - 16, 30, 7, 'rgba(230,250,255,0.9)');
    for (let i = 0; i < 7; i++) {
      const lx = x + 14 + hash(i + 6) * (w - 28);
      const ly = y + 16 + hash(i + 16) * 40 + Math.sin(t * 0.005 + i * 2) * 4;
      ctx.fillStyle = i % 2 ? '#7ed491' : '#55a05e';
      ctx.beginPath();
      ctx.ellipse(lx, ly, 7, 3.6, hash(i) * 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
    paintSuitIcon(ctx, 'star', cx, y + 40, 10, 'rgba(255,255,255,0.9)');
  },
  bulwark(ctx, x, y, w, h) {
    const cx = x + w / 2, base = y + h - 8;
    ctx.fillStyle = '#5d4f3e';
    rr(ctx, cx - 58, base - 56, 34, 56, 5); ctx.fill();
    rr(ctx, cx + 24, base - 56, 34, 56, 5); ctx.fill();
    ctx.fillStyle = '#8a7a68';
    rr(ctx, cx - 34, base - 92, 68, 92, 6); ctx.fill();
    ctx.fillStyle = '#b3a189';
    for (let i = 0; i < 4; i++) rr(ctx, cx - 34 + i * 18, base - 104, 12, 14, 3), ctx.fill();
    for (let i = 0; i < 2; i++) {
      rr(ctx, cx - 58 + i * 20, base - 68, 12, 13, 3); ctx.fill();
      rr(ctx, cx + 24 + i * 20, base - 68, 12, 13, 3); ctx.fill();
    }
    ctx.strokeStyle = 'rgba(40,28,16,0.5)';
    ctx.lineWidth = 2.2;
    for (let row = 0; row < 4; row++) {
      ctx.beginPath();
      ctx.moveTo(cx - 34, base - 70 + row * 20);
      ctx.lineTo(cx + 34, base - 70 + row * 20);
      ctx.stroke();
    }
    ctx.fillStyle = '#2a1748';
    rr(ctx, cx - 12, base - 38, 24, 38, 10); ctx.fill();
    blob(ctx, cx, base - 66, 7, 9, '#ffd98a');
    ctx.fillStyle = '#e05e3a';
    ctx.beginPath();
    ctx.moveTo(cx, base - 104);
    ctx.lineTo(cx, base - 130);
    ctx.lineTo(cx + 26, base - 121);
    ctx.lineTo(cx, base - 112);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#3a2a18';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(cx, base - 104); ctx.lineTo(cx, base - 132); ctx.stroke();
  },
  starfall(ctx, x, y, w, h, t) {
    const cx = x + w * 0.62, cy = y + h * 0.62;
    const trail = ctx.createLinearGradient(x + 10, y + 6, cx, cy);
    trail.addColorStop(0, 'rgba(183,140,255,0)');
    trail.addColorStop(0.7, 'rgba(183,140,255,0.55)');
    trail.addColorStop(1, 'rgba(255,240,210,0.95)');
    ctx.strokeStyle = trail;
    ctx.lineWidth = 15;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x + 14, y + 8);
    ctx.lineTo(cx, cy);
    ctx.stroke();
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(x + 34, y + 6);
    ctx.lineTo(cx + 6, cy - 8);
    ctx.stroke();
    const glow = ctx.createRadialGradient(cx, cy, 2, cx, cy, 40);
    glow.addColorStop(0, 'rgba(255,246,220,0.95)');
    glow.addColorStop(0.45, 'rgba(183,140,255,0.55)');
    glow.addColorStop(1, 'rgba(183,140,255,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(cx, cy, 40, 0, Math.PI * 2); ctx.fill();
    paintSuitIcon(ctx, 'star', cx, cy, 21 + Math.sin(t * 0.01) * 2, '#fff3c4');
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2 + t * 0.001;
      blob(ctx, cx + Math.cos(ang) * 34, cy + Math.sin(ang) * 30, 2.6, 2.6, '#e6d4ff');
    }
  },
  astral_owl(ctx, x, y, w, h, t) {
    const cx = x + w / 2, cy = y + h * 0.54;
    ctx.strokeStyle = '#4a2f1d';
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x + 10, y + h - 18);
    ctx.quadraticCurveTo(cx, y + h - 30, x + w - 12, y + h - 22);
    ctx.stroke();
    for (const sign of [-1, 1]) {
      ctx.fillStyle = '#5b4396';
      ctx.beginPath();
      ctx.ellipse(cx + sign * 30, cy + 6, 17, 34, sign * 0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#8a5fd6';
      ctx.beginPath();
      ctx.ellipse(cx + sign * 27, cy, 11, 24, sign * 0.35, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#6d52b8';
    ctx.beginPath();
    ctx.ellipse(cx, cy, 30, 40, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d9ccff';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 14, 19, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    for (let i = 0; i < 9; i++) {
      paintSuitIcon(ctx, 'star', cx - 12 + (i % 3) * 12, cy + 2 + Math.floor(i / 3) * 13, 3.4, '#8a5fd6');
    }
    blob(ctx, cx, cy - 36, 24, 21, '#7a5fc4');
    ctx.fillStyle = '#5b4396';
    for (const sign of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx + sign * 12, cy - 52);
      ctx.lineTo(cx + sign * 22, cy - 70);
      ctx.lineTo(cx + sign * 26, cy - 48);
      ctx.closePath(); ctx.fill();
    }
    blob(ctx, cx - 10, cy - 37, 9.4, 9.4, '#fff6dd');
    blob(ctx, cx + 10, cy - 37, 9.4, 9.4, '#fff6dd');
    const blink = Math.sin(t * 0.002) > 0.97 ? 0.8 : 4.6;
    blob(ctx, cx - 10, cy - 37, 4.6, blink, '#2a1450');
    blob(ctx, cx + 10, cy - 37, 4.6, blink, '#2a1450');
    ctx.fillStyle = '#f2b13c';
    ctx.beginPath();
    ctx.moveTo(cx - 5, cy - 27); ctx.lineTo(cx + 5, cy - 27); ctx.lineTo(cx, cy - 18);
    ctx.closePath(); ctx.fill();
  },
  foresight(ctx, x, y, w, h, t) {
    const cx = x + w / 2, cy = y + h * 0.46;
    const orb = ctx.createRadialGradient(cx - 14, cy - 16, 4, cx, cy, 46);
    orb.addColorStop(0, 'rgba(255,255,255,0.95)');
    orb.addColorStop(0.35, 'rgba(183,140,255,0.75)');
    orb.addColorStop(1, 'rgba(75,42,134,0.92)');
    ctx.fillStyle = orb;
    ctx.beginPath(); ctx.arc(cx, cy, 44, 0, Math.PI * 2); ctx.fill();
    for (let i = 0; i < 12; i++) {
      const ang = t * 0.0012 + i * 2.1;
      const rad = 12 + hash(i) * 26;
      blob(ctx, cx + Math.cos(ang) * rad, cy + Math.sin(ang) * rad * 0.8, 2 + hash(i + 4) * 2, 2, '#fff6dd');
    }
    paintSuitIcon(ctx, 'star', cx, cy - 4, 13, 'rgba(255,246,220,0.95)');
    ctx.fillStyle = '#f2b13c';
    ctx.beginPath();
    ctx.moveTo(cx - 34, cy + 52);
    ctx.quadraticCurveTo(cx, cy + 34, cx + 34, cy + 52);
    ctx.lineTo(cx + 24, cy + 66);
    ctx.lineTo(cx - 24, cy + 66);
    ctx.closePath(); ctx.fill();
    blob(ctx, cx, cy + 50, 5.4, 6.4, '#b78cff');
  },
  eclipse(ctx, x, y, w, h, t) {
    const cx = x + w / 2, cy = y + h * 0.46;
    const corona = ctx.createRadialGradient(cx, cy, 30, cx, cy, 72);
    corona.addColorStop(0, 'rgba(255,220,150,0.85)');
    corona.addColorStop(0.55, 'rgba(255,150,80,0.32)');
    corona.addColorStop(1, 'rgba(255,120,60,0)');
    ctx.fillStyle = corona;
    ctx.beginPath(); ctx.arc(cx, cy, 72, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,227,161,0.85)';
    ctx.lineWidth = 2.6;
    for (let i = 0; i < 12; i++) {
      const ang = (i / 12) * Math.PI * 2 + Math.sin(t * 0.003) * 0.06;
      const r1 = 40, r2 = 56 + (i % 2) * 14;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(ang) * r1, cy + Math.sin(ang) * r1);
      ctx.lineTo(cx + Math.cos(ang) * r2, cy + Math.sin(ang) * r2);
      ctx.stroke();
    }
    blob(ctx, cx, cy, 38, 38, '#12081f');
    ctx.strokeStyle = '#ffe3a1';
    ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.arc(cx, cy, 38, 0, Math.PI * 2); ctx.stroke();
    blob(ctx, cx - 12, cy - 8, 3.4, 3.4, '#b78cff');
    blob(ctx, cx + 14, cy + 12, 2.6, 2.6, '#b78cff');
    paintSuitIcon(ctx, 'star', cx + 44, cy + 42, 9, '#e6d4ff');
    paintSuitIcon(ctx, 'star', cx - 48, cy + 34, 7, '#e6d4ff');
  },
  nova(ctx, x, y, w, h, t) {
    const cx = x + w / 2, cy = y + h / 2;
    const glow = ctx.createRadialGradient(cx, cy, 2, cx, cy, 66);
    glow.addColorStop(0, 'rgba(255,255,240,0.98)');
    glow.addColorStop(0.3, 'rgba(255,214,120,0.75)');
    glow.addColorStop(0.65, 'rgba(183,140,255,0.4)');
    glow.addColorStop(1, 'rgba(183,140,255,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(cx, cy, 66, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff6dd';
    ctx.beginPath();
    for (let i = 0; i < 16; i++) {
      const ang = (i / 16) * Math.PI * 2 + t * 0.0016;
      const rad = i % 2 === 0 ? 58 : 17;
      const px = cx + Math.cos(ang) * rad, py = cy + Math.sin(ang) * rad * 0.92;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fill();
    paintSuitIcon(ctx, 'star', cx, cy, 17, '#f7b733');
    for (let i = 0; i < 10; i++) {
      const ang = hash(i) * Math.PI * 2;
      const rad = 52 + hash(i + 8) * 20;
      blob(ctx, cx + Math.cos(ang) * rad, cy + Math.sin(ang) * rad * 0.85, 2.6, 2.6, '#e6d4ff');
    }
  },
};

export function paintCardArt(ctx, cardId, suit, x, y, w, h, t) {
  ctx.save();
  rr(ctx, x, y, w, h, 9);
  ctx.clip();
  sceneSky(ctx, x, y, w, h, suit);
  const scene = CARD_SCENES[cardId];
  if (scene) scene(ctx, x, y, w, h, t);
  else paintSuitIcon(ctx, suit, x + w / 2, y + h / 2, 30, SUITS[suit].glow);
  const sheen = ctx.createLinearGradient(x, y, x + w, y + h);
  sheen.addColorStop(0, 'rgba(255,255,255,0.14)');
  sheen.addColorStop(0.45, 'rgba(255,255,255,0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(x, y, w, h);
  ctx.restore();
  ctx.strokeStyle = 'rgba(30,16,48,0.65)';
  ctx.lineWidth = 2;
  rr(ctx, x, y, w, h, 9);
  ctx.stroke();
}
