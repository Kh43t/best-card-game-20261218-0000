// Card catalogue for TIDEBOUND: four suits told apart by colour AND shape —
// Ember (triangle), Tide (wave), Thorn (leaf), Star (diamond).
// Every card carries its own procedural SVG illustration, painted below.

export const SUITS = {
  ember: { label: 'Ember', glyph: '▲', hue: '#ff7a3c', deep: '#8a2c0d', sky: ['#ffd9a0', '#ff8a4a', '#7a2408'] },
  tide:  { label: 'Tide',  glyph: '≋', hue: '#2fd4e8', deep: '#0d5a72', sky: ['#c9f6ff', '#2fa8c8', '#063d52'] },
  thorn: { label: 'Thorn', glyph: '❧', hue: '#5fd068', deep: '#1d5c2a', sky: ['#e2ffd2', '#5fb85e', '#173d22'] },
  star:  { label: 'Star',  glyph: '✦', hue: '#b98cff', deep: '#45257e', sky: ['#efe2ff', '#8a63d8', '#241047'] },
};

// fx keys: dmg, hits, pierce, block, draw, energy, heal, burn, chill, weak,
// strength, lifesteal, exhaust (card leaves the battle), tideBonus handled by engine.
export const CARDS = [
  // ---- starter deck cards ----
  { id: 'ember-jab', name: 'Ember Jab', suit: 'ember', cost: 1, type: 'Attack', rarity: 'common', art: 'flame-fist',
    text: 'Deal <b>7</b> damage.', fx: { dmg: 7 } },
  { id: 'tide-lash', name: 'Tide Lash', suit: 'tide', cost: 1, type: 'Attack', rarity: 'common', art: 'wave-whip',
    text: 'Deal <b>6</b> damage. Apply <b>1 Chill</b>.', fx: { dmg: 6, chill: 1 } },
  { id: 'shell-guard', name: 'Shell Guard', suit: 'tide', cost: 1, type: 'Guard', rarity: 'common', art: 'shell',
    text: 'Gain <b>8 Block</b>.', fx: { block: 8 } },
  { id: 'thorn-volley', name: 'Thorn Volley', suit: 'thorn', cost: 1, type: 'Attack', rarity: 'common', art: 'thorns',
    text: 'Deal <b>3</b> damage <b>twice</b>.', fx: { dmg: 3, hits: 2 } },
  { id: 'kelp-wrap', name: 'Kelp Wrap', suit: 'thorn', cost: 1, type: 'Guard', rarity: 'common', art: 'kelp',
    text: 'Gain <b>6 Block</b>. Heal <b>2</b>.', fx: { block: 6, heal: 2 } },
  { id: 'star-spark', name: 'Star Spark', suit: 'star', cost: 0, type: 'Attack', rarity: 'common', art: 'spark',
    text: 'Deal <b>4</b> damage. Draw <b>1</b>.', fx: { dmg: 4, draw: 1 } },
  { id: 'lantern-glow', name: 'Lantern Glow', suit: 'star', cost: 1, type: 'Skill', rarity: 'common', art: 'lantern',
    text: 'Draw <b>2</b> cards.', fx: { draw: 2 } },
  { id: 'cinder-brand', name: 'Cinder Brand', suit: 'ember', cost: 1, type: 'Skill', rarity: 'common', art: 'brand',
    text: 'Apply <b>3 Burn</b>. Burn ticks each enemy turn.', fx: { burn: 3 } },
  // ---- reward pool ----
  { id: 'magma-surge', name: 'Magma Surge', suit: 'ember', cost: 2, type: 'Attack', rarity: 'rare', art: 'magma',
    text: 'Deal <b>15</b> damage. Apply <b>2 Burn</b>.', fx: { dmg: 15, burn: 2 } },
  { id: 'riptide', name: 'Riptide', suit: 'tide', cost: 2, type: 'Attack', rarity: 'rare', art: 'riptide',
    text: 'Deal <b>11</b> damage, ignoring Block. <b>2 Chill</b>.', fx: { dmg: 11, pierce: true, chill: 2 } },
  { id: 'coral-bulwark', name: 'Coral Bulwark', suit: 'thorn', cost: 2, type: 'Guard', rarity: 'rare', art: 'coral',
    text: 'Gain <b>15 Block</b>.', fx: { block: 15 } },
  { id: 'constellation', name: 'Constellation', suit: 'star', cost: 2, type: 'Skill', rarity: 'rare', art: 'constellation',
    text: 'Draw <b>3</b>. Gain <b>1 Energy</b>.', fx: { draw: 3, energy: 1 } },
  { id: 'phoenix-plume', name: 'Phoenix Plume', suit: 'ember', cost: 2, type: 'Skill', rarity: 'rare', art: 'plume',
    text: 'Heal <b>9</b>. Gain <b>1 Strength</b>.', fx: { heal: 9, strength: 1 } },
  { id: 'abyssal-maw', name: 'Abyssal Maw', suit: 'tide', cost: 3, type: 'Attack', rarity: 'legend', art: 'maw',
    text: 'Deal <b>22</b> damage. Heal for <b>half</b> dealt.', fx: { dmg: 22, lifesteal: 0.5 } },
  { id: 'thorn-queen', name: 'Thorn Queen’s Kiss', suit: 'thorn', cost: 2, type: 'Attack', rarity: 'rare', art: 'rose',
    text: 'Deal <b>5</b> damage <b>3 times</b>.', fx: { dmg: 5, hits: 3 } },
  { id: 'eclipse', name: 'Eclipse', suit: 'star', cost: 2, type: 'Skill', rarity: 'rare', art: 'eclipse',
    text: 'Enemy is <b>Weak 2</b> and <b>Chilled 2</b>. Draw 1.', fx: { weak: 2, chill: 2, draw: 1 } },
  { id: 'boiling-sea', name: 'Boiling Sea', suit: 'ember', cost: 3, type: 'Attack', rarity: 'legend', art: 'boiling',
    text: 'Deal <b>13</b> damage. Apply <b>5 Burn</b>. Exhaust.', fx: { dmg: 13, burn: 5, exhaust: true } },
  { id: 'tidal-aegis', name: 'Tidal Aegis', suit: 'tide', cost: 2, type: 'Guard', rarity: 'rare', art: 'aegis',
    text: 'Gain <b>10 Block</b> and <b>1 Energy</b>.', fx: { block: 10, energy: 1 } },
  { id: 'briar-heart', name: 'Briar Heart', suit: 'thorn', cost: 1, type: 'Skill', rarity: 'rare', art: 'briar',
    text: 'Gain <b>2 Strength</b>. Attacks hit harder.', fx: { strength: 2 } },
  { id: 'comet-fall', name: 'Comet Fall', suit: 'star', cost: 3, type: 'Attack', rarity: 'legend', art: 'comet',
    text: 'Deal <b>26</b> damage, ignoring Block. Exhaust.', fx: { dmg: 26, pierce: true, exhaust: true } },
  { id: 'steam-vent', name: 'Steam Vent', suit: 'ember', cost: 0, type: 'Skill', rarity: 'common', art: 'steam',
    text: 'Gain <b>1 Energy</b>. Apply <b>1 Burn</b>.', fx: { energy: 1, burn: 1 } },
  { id: 'moonpool', name: 'Moonpool', suit: 'tide', cost: 1, type: 'Skill', rarity: 'common', art: 'moonpool',
    text: 'Heal <b>6</b>. Draw <b>1</b>.', fx: { heal: 6, draw: 1 } },
  { id: 'venom-urchin', name: 'Venom Urchin', suit: 'thorn', cost: 1, type: 'Attack', rarity: 'common', art: 'urchin',
    text: 'Deal <b>5</b> damage. Enemy <b>Weak 1</b>.', fx: { dmg: 5, weak: 1 } },
  { id: 'wish-upon', name: 'Wish Upon', suit: 'star', cost: 1, type: 'Skill', rarity: 'common', art: 'wish',
    text: 'Gain <b>7 Block</b>. Draw <b>1</b>.', fx: { block: 7, draw: 1 } },
  { id: 'kraken-grasp', name: 'Kraken Grasp', suit: 'tide', cost: 2, type: 'Attack', rarity: 'legend', art: 'kraken',
    text: 'Deal <b>9</b> damage <b>twice</b>. <b>1 Chill</b>.', fx: { dmg: 9, hits: 2, chill: 1 } },
  { id: 'ashen-crown', name: 'Ashen Crown', suit: 'ember', cost: 2, type: 'Skill', rarity: 'legend', art: 'crown',
    text: 'Gain <b>2 Strength</b> and <b>8 Block</b>.', fx: { strength: 2, block: 8 } },
];

export const STARTER_DECK = [
  'ember-jab', 'ember-jab', 'tide-lash', 'tide-lash', 'shell-guard', 'shell-guard',
  'thorn-volley', 'kelp-wrap', 'star-spark', 'lantern-glow', 'cinder-brand', 'ember-jab',
];

export const cardById = (id) => CARDS.find((c) => c.id === id);
export const REWARD_POOL = CARDS.filter((c) => !STARTER_DECK.includes(c.id) || c.rarity !== 'common')
  .map((c) => c.id);

// ---------- procedural card illustrations ----------
const R = (seed) => { let s = seed * 9301 + 49297; return () => ((s = (s * 9301 + 49297) % 233280) / 233280); };

function skyStops(suit, id) {
  const [a, b, c] = SUITS[suit].sky;
  return `<defs><linearGradient id="g${id}" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="${a}"/><stop offset=".55" stop-color="${b}"/>
    <stop offset="1" stop-color="${c}"/></linearGradient></defs>
    <rect width="200" height="120" fill="url(#g${id})"/>`;
}
function bubbles(seed, n, col = 'rgba(255,255,255,.55)') {
  const rnd = R(seed); let out = '';
  for (let i = 0; i < n; i++) {
    const x = 8 + rnd() * 184, y = 8 + rnd() * 104, r = 1.6 + rnd() * 4.4;
    out += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${r.toFixed(1)}" fill="none" stroke="${col}" stroke-width="1.3"/>`;
  }
  return out;
}
function waveBand(y, amp, col, op = 1) {
  return `<path d="M0 ${y} Q 25 ${y - amp} 50 ${y} T 100 ${y} T 150 ${y} T 200 ${y} V120 H0 Z" fill="${col}" opacity="${op}"/>`;
}
function flame(cx, cy, s, col) {
  return `<path d="M${cx} ${cy - 34 * s} C ${cx + 20 * s} ${cy - 8 * s} ${cx + 15 * s} ${cy + 16 * s} ${cx} ${cy + 24 * s}
    C ${cx - 15 * s} ${cy + 16 * s} ${cx - 20 * s} ${cy - 8 * s} ${cx} ${cy - 34 * s} Z" fill="${col}"/>`;
}
function star4(cx, cy, s, col) {
  return `<path d="M${cx} ${cy - 26 * s} L${cx + 6 * s} ${cy - 6 * s} L${cx + 26 * s} ${cy} L${cx + 6 * s} ${cy + 6 * s}
    L${cx} ${cy + 26 * s} L${cx - 6 * s} ${cy + 6 * s} L${cx - 26 * s} ${cy} L${cx - 6 * s} ${cy - 6 * s} Z" fill="${col}"/>`;
}
function leaf(cx, cy, s, rot, col) {
  return `<path transform="rotate(${rot} ${cx} ${cy})" d="M${cx} ${cy - 30 * s} Q ${cx + 20 * s} ${cy} ${cx} ${cy + 30 * s}
    Q ${cx - 20 * s} ${cy} ${cx} ${cy - 30 * s} Z" fill="${col}"/>
    <path transform="rotate(${rot} ${cx} ${cy})" d="M${cx} ${cy - 26 * s} V${cy + 26 * s}" stroke="rgba(0,0,0,.3)" stroke-width="2"/>`;
}

const PAINTERS = {
  'flame-fist': (s) => flame(100, 62, 1.5, '#e04e1a') + flame(100, 68, 1.0, '#ff9a3c') + flame(100, 74, 0.55, '#ffe08a') + bubbles(3, 6, 'rgba(255,220,170,.7)'),
  'wave-whip': () => waveBand(78, 16, '#0d6e8c') + waveBand(94, 13, '#084a61')
    + `<path d="M18 92 C 60 30 120 118 182 34" fill="none" stroke="#e8fbff" stroke-width="9" stroke-linecap="round"/>
       <path d="M18 92 C 60 30 120 118 182 34" fill="none" stroke="#2fd4e8" stroke-width="4" stroke-linecap="round"/>` + bubbles(5, 8),
  'shell': () => `<path d="M100 108 L34 62 A76 76 0 0 1 166 62 Z" fill="#f3dfae" stroke="#b98a2e" stroke-width="4"/>`
    + [58, 79, 100, 121, 142].map((x) => `<path d="M100 108 L${x} ${x === 100 ? 16 : 30}" stroke="#c9a24d" stroke-width="4"/>`).join('')
    + `<circle cx="100" cy="106" r="10" fill="#fff3d0" stroke="#b98a2e" stroke-width="3"/>` + waveBand(112, 6, '#0d6e8c', .8),
  'thorns': () => [46, 82, 118, 154].map((x, i) =>
    `<path d="M${x} 112 Q ${x + (i % 2 ? 16 : -16)} 62 ${x + (i % 2 ? 6 : -6)} 16" fill="none" stroke="#237a35" stroke-width="6" stroke-linecap="round"/>
     <path d="M${x} 74 l${i % 2 ? 20 : -20} -12 l-3 20 Z" fill="#e8ffd8"/>`).join('') + leaf(100, 40, .8, 24, '#5fd068'),
  'kelp': () => [40, 72, 104, 136, 164].map((x, i) =>
    `<path d="M${x} 120 C ${x - 18} 84 ${x + 18} 52 ${x + (i % 2 ? 10 : -10)} 12" fill="none" stroke="${i % 2 ? '#2e9e4a' : '#5fd068'}" stroke-width="11" stroke-linecap="round" opacity=".92"/>`).join('') + bubbles(9, 9),
  'spark': () => star4(100, 58, 1.7, '#fff3b0') + star4(100, 58, 1.05, '#b98cff') + star4(42, 30, .55, '#efe2ff')
    + star4(160, 84, .65, '#efe2ff') + star4(152, 26, .4, '#fff'),
  'lantern': () => `<path d="M100 4 v18" stroke="#3a2a10" stroke-width="5"/>
    <rect x="72" y="22" width="56" height="10" rx="4" fill="#3a2a10"/>
    <path d="M76 32 h48 l7 52 a10 10 0 0 1 -10 12 h-42 a10 10 0 0 1 -10 -12 Z" fill="#ffd970" stroke="#b98a2e" stroke-width="4"/>
    <circle cx="100" cy="62" r="17" fill="#fff7d6"/>` + flame(100, 64, .5, '#ff9a3c')
    + `<circle cx="100" cy="62" r="40" fill="none" stroke="rgba(255,217,112,.5)" stroke-width="10"/>` + bubbles(11, 5),
  'brand': () => `<circle cx="100" cy="60" r="42" fill="none" stroke="#7a2408" stroke-width="9"/>`
    + flame(100, 62, 1.05, '#e04e1a') + flame(100, 68, .62, '#ffd23c')
    + [30, 60, 90, 120, 150].map((a) => `<circle cx="${100 + 52 * Math.cos(a * Math.PI / 180)}" cy="${60 + 52 * Math.sin(a * Math.PI / 180)}" r="4" fill="#ff9a3c"/>`).join(''),
  'magma': () => waveBand(84, 12, '#7a2408') + waveBand(98, 9, '#e04e1a')
    + flame(58, 74, 1.1, '#ff7a3c') + flame(104, 66, 1.5, '#ff9a3c') + flame(148, 78, .95, '#e04e1a')
    + flame(104, 76, .8, '#ffe08a'),
  'riptide': () => `<path d="M100 108 a46 46 0 1 1 46 -46 a34 34 0 1 0 -34 34 a22 22 0 1 1 22 -22" fill="none" stroke="#e8fbff" stroke-width="11" stroke-linecap="round"/>
    <path d="M100 108 a46 46 0 1 1 46 -46" fill="none" stroke="#2fd4e8" stroke-width="5" stroke-linecap="round"/>` + bubbles(13, 10),
  'coral': () => [52, 86, 118, 150].map((x, i) =>
    `<path d="M${x} 118 V${58 + (i % 2) * 14} M${x} ${84 + (i % 2) * 8} l-20 -20 M${x} ${74 + (i % 2) * 8} l20 -22" stroke="${i % 2 ? '#ff8a7a' : '#ff6b8a'}" stroke-width="11" stroke-linecap="round" fill="none"/>`).join('')
    + waveBand(114, 5, '#0d5a72', .75) + bubbles(15, 6),
  'constellation': () => {
    const pts = [[34, 88], [66, 52], [98, 70], [128, 34], [164, 56], [150, 94]];
    return `<path d="M${pts.map((p) => p.join(' ')).join(' L')}" fill="none" stroke="rgba(239,226,255,.75)" stroke-width="2.5" stroke-dasharray="5 5"/>`
      + pts.map((p, i) => star4(p[0], p[1], i === 3 ? .95 : .6, '#fff3b0')).join('');
  },
  'plume': () => `<path d="M58 112 C 60 58 104 18 158 8 C 152 66 112 106 58 112 Z" fill="#ff7a3c"/>
    <path d="M64 106 C 92 72 120 44 150 16" fill="none" stroke="#ffe08a" stroke-width="5"/>
    <path d="M84 88 l26 -6 M100 66 l26 -8 M118 44 l24 -8" stroke="#c6502e" stroke-width="5" stroke-linecap="round"/>`
    + flame(52, 96, .6, '#ffd23c'),
  'maw': () => `<ellipse cx="100" cy="62" rx="78" ry="48" fill="#04222e"/>
    <path d="M26 52 Q100 118 174 52 Q100 84 26 52 Z" fill="#7a1f2b"/>`
    + [44, 66, 88, 110, 132, 154].map((x) => `<path d="M${x} 58 l8 22 l8 -22 Z" fill="#fff7e0"/>`).join('')
    + [56, 82, 108, 134].map((x) => `<path d="M${x} 88 l7 -18 l7 18 Z" fill="#f3dfae"/>`).join('')
    + `<circle cx="100" cy="66" r="9" fill="#ffd23c"/>` + bubbles(17, 7),
  'rose': () => `<path d="M100 118 C 96 88 104 74 100 56" stroke="#237a35" stroke-width="7" fill="none"/>`
    + leaf(80, 92, .75, -52, '#2e9e4a') + leaf(122, 84, .75, 52, '#5fd068')
    + [0, 60, 120, 180, 240, 300].map((a) =>
      `<ellipse cx="${100 + 21 * Math.cos(a * Math.PI / 180)}" cy="${40 + 21 * Math.sin(a * Math.PI / 180)}" rx="17" ry="13" fill="#e84a6b" transform="rotate(${a} ${100 + 21 * Math.cos(a * Math.PI / 180)} ${40 + 21 * Math.sin(a * Math.PI / 180)})"/>`).join('')
    + `<circle cx="100" cy="40" r="14" fill="#b81f45"/><circle cx="100" cy="40" r="7" fill="#ff8aa5"/>`,
  'eclipse': () => `<circle cx="100" cy="60" r="40" fill="#ffd970"/><circle cx="118" cy="50" r="36" fill="#241047"/>`
    + star4(38, 28, .5, '#efe2ff') + star4(166, 92, .6, '#efe2ff') + star4(160, 24, .38, '#fff'),
  'boiling': () => waveBand(76, 13, '#c6502e') + waveBand(94, 10, '#7a2408')
    + [36, 66, 100, 134, 164].map((x, i) => `<circle cx="${x}" cy="${66 - (i % 3) * 13}" r="${9 + (i % 3) * 4}" fill="rgba(255,220,170,.75)"/>`).join('')
    + flame(100, 52, .8, '#ff9a3c'),
  'aegis': () => `<path d="M100 10 L156 28 V62 C156 94 132 108 100 118 C68 108 44 94 44 62 V28 Z" fill="#0d6e8c" stroke="#c9f6ff" stroke-width="5"/>`
    + waveBand(72, 9, '#2fd4e8') + star4(100, 44, .8, '#e8fbff'),
  'briar': () => `<path d="M100 104 C 62 76 58 44 82 30 C 96 22 100 36 100 44 C 100 36 104 22 118 30 C 142 44 138 76 100 104 Z" fill="#e84a6b" stroke="#8a1f3a" stroke-width="4"/>`
    + `<path d="M34 96 C 70 58 130 58 166 24" fill="none" stroke="#237a35" stroke-width="7" stroke-linecap="round"/>`
    + [62, 100, 138].map((x, i) => `<path d="M${x} ${78 - i * 14} l14 -16 l2 18 Z" fill="#e8ffd8"/>`).join('') + leaf(100, 22, .6, 18, '#5fd068'),
  'comet': () => `<path d="M158 14 L62 86 L96 92 L84 58 Z" fill="rgba(185,140,255,.65)"/>
    <path d="M166 22 L84 96" stroke="#efe2ff" stroke-width="7" stroke-linecap="round"/>`
    + star4(66, 92, 1.15, '#fff3b0') + star4(66, 92, .65, '#b98cff')
    + star4(34, 30, .45, '#efe2ff') + star4(120, 104, .4, '#fff'),
  'steam': () => [62, 100, 138].map((x, i) =>
    `<path d="M${x} 104 C ${x - 16} 78 ${x + 16} 58 ${x} 26" fill="none" stroke="rgba(255,247,224,${.95 - i * .18})" stroke-width="10" stroke-linecap="round"/>`).join('')
    + waveBand(106, 7, '#7a2408'),
  'moonpool': () => `<circle cx="146" cy="32" r="19" fill="#fff7d6"/><circle cx="136" cy="26" r="16" fill="#2fa8c8"/>`
    + waveBand(78, 11, '#0d6e8c') + waveBand(95, 9, '#084a61')
    + `<ellipse cx="100" cy="88" rx="44" ry="8" fill="rgba(255,247,214,.65)"/>` + bubbles(19, 6),
  'urchin': () => {
    let spikes = '';
    for (let a = 0; a < 360; a += 24) {
      const r1 = 24, r2 = 52, t = a * Math.PI / 180;
      spikes += `<path d="M${100 + r1 * Math.cos(t)} ${62 + r1 * Math.sin(t)} L${100 + r2 * Math.cos(t)} ${62 + r2 * Math.sin(t)}" stroke="#241047" stroke-width="6" stroke-linecap="round"/>`;
    }
    return spikes + `<circle cx="100" cy="62" r="27" fill="#45257e"/><circle cx="91" cy="56" r="5" fill="#fff"/><circle cx="109" cy="56" r="5" fill="#fff"/>`;
  },
  'wish': () => star4(100, 52, 1.5, '#fff3b0') + star4(100, 52, .9, '#ffd970')
    + `<path d="M40 104 Q100 78 160 104" fill="none" stroke="#b98cff" stroke-width="6" stroke-linecap="round"/>`
    + star4(44, 88, .45, '#efe2ff') + star4(158, 86, .5, '#efe2ff'),
  'kraken': () => [38, 74, 112, 150, 178].map((x, i) =>
    `<path d="M${x} 122 C ${x - 26} 82 ${x + 24} 62 ${x + (i % 2 ? 14 : -14)} 22" fill="none" stroke="${i % 2 ? '#6d4bb8' : '#8a63d8'}" stroke-width="15" stroke-linecap="round"/>`).join('')
    + [58, 96, 134].map((x) => `<circle cx="${x}" cy="86" r="6" fill="#efe2ff"/><circle cx="${x - 8}" cy="64" r="5" fill="#efe2ff"/>`).join('') + bubbles(23, 8),
  'crown': () => `<path d="M38 96 L30 40 L72 68 L100 26 L128 68 L170 40 L162 96 Z" fill="#f2c14e" stroke="#b98a2e" stroke-width="5" stroke-linejoin="round"/>`
    + `<rect x="38" y="96" width="124" height="13" rx="5" fill="#b98a2e"/>`
    + `<circle cx="100" cy="76" r="10" fill="#e84a6b"/><circle cx="62" cy="82" r="7" fill="#2fd4e8"/><circle cx="138" cy="82" r="7" fill="#5fd068"/>`
    + flame(100, 34, .45, '#ff9a3c'),
};

let artSeq = 0;
export function cardArtSvg(card) {
  const id = ++artSeq;
  const paint = PAINTERS[card.art] || PAINTERS.spark;
  return `<svg viewBox="0 0 200 120" preserveAspectRatio="xMidYMid slice" aria-hidden="true">`
    + skyStops(card.suit, id) + paint() + `</svg>`;
}

export function cardHtml(card, opts = {}) {
  const suit = SUITS[card.suit];
  const boost = opts.boost ? `<span class="tide-boost">${suit.glyph} +${opts.boost} tide</span>` : '';
  const key = opts.key ? `<span class="card-key">${opts.key}</span>` : '';
  return `<div class="card-top"><span class="cost-gem"><span>${card.cost}</span></span>`
    + `<span class="card-name">${card.name}</span></div>`
    + `<div class="card-art">${cardArtSvg(card)}</div>`
    + `<div class="card-type"><span>${card.type} · ${card.rarity}</span>`
    + `<span class="suit-badge">${suit.glyph} ${suit.label}</span></div>`
    + `<div class="card-text">${card.text}</div>${boost}${key}`;
}
