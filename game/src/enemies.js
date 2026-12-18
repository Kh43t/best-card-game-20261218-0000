// The five champions of the Sunken Court, their readable move patterns,
// and their procedural SVG portraits. Intent is always telegraphed so the
// player can plan a counter — that readability is the heart of the duel.

// move kinds: attack (dmg), guard (block), charge (strength + telegraphs a
// heavy hit next), heavy (dmg), curse (weakens the hero), heal, summon-burn.
export const CHAMPIONS = [
  {
    id: 'crab-knight', name: 'Ser Brineclaw', title: 'Knight of the Shallows', hp: 50, portrait: 'crab',
    intro: '“Halt, diver. The court recognises no lantern but its own.”',
    pattern: [
      { kind: 'attack', dmg: 8, label: 'Snaps for 8' },
      { kind: 'guard', block: 10, label: 'Raises shell · 10 Block' },
      { kind: 'attack', dmg: 11, label: 'Claw slam for 11' },
      { kind: 'attack', dmg: 7, hits: 2, label: 'Double snap 7 ×2' },
    ],
  },
  {
    id: 'eel-oracle', name: 'Madame Volta', title: 'Oracle of the Deep Current', hp: 62, portrait: 'eel',
    intro: '“I have seen your hand, child. I have seen it drown.”',
    pattern: [
      { kind: 'curse', weak: 1, label: 'Hexes you · Weak 1' },
      { kind: 'attack', dmg: 12, label: 'Arc bite for 12' },
      { kind: 'charge', strength: 2, label: 'Coils · +2 Strength' },
      { kind: 'attack', dmg: 9, hits: 2, label: 'Twin arcs 9 ×2' },
    ],
  },
  {
    id: 'coral-golem', name: 'Old Man Reef', title: 'Warden of the Coral Gate', hp: 82, portrait: 'golem',
    intro: '“A thousand years I have held this gate. You are weather.”',
    pattern: [
      { kind: 'guard', block: 13, label: 'Reef wall · 13 Block' },
      { kind: 'attack', dmg: 14, label: 'Boulder fist for 14' },
      { kind: 'heal', heal: 8, label: 'Regrows · heals 8' },
      { kind: 'heavy', dmg: 20, label: 'Gate slam for 20!' },
    ],
  },
  {
    id: 'drowned-duelist', name: 'Captain Sorrow', title: 'Duelist of the Drowned Fleet', hp: 76, portrait: 'duelist',
    intro: '“En garde. The sea keeps what it wins — ask my crew.”',
    pattern: [
      { kind: 'attack', dmg: 7, hits: 3, label: 'Flurry 7 ×3' },
      { kind: 'guard', block: 12, label: 'Parries · 12 Block' },
      { kind: 'charge', strength: 2, label: 'Salutes · +2 Strength' },
      { kind: 'heavy', dmg: 22, label: 'Killing thrust for 22!' },
    ],
  },
  {
    id: 'deep-queen', name: 'Queen Pelagia', title: 'Sovereign of the Sunken Court', hp: 112, portrait: 'queen', boss: true,
    intro: '“Little lantern. Come and be extinguished beautifully.”',
    pattern: [
      { kind: 'attack', dmg: 13, label: 'Tidal sceptre for 13' },
      { kind: 'curse', weak: 2, label: 'Royal decree · Weak 2' },
      { kind: 'attack', dmg: 10, hits: 2, label: 'Twin maelstroms 10 ×2' },
      { kind: 'guard', block: 16, label: 'Court shield · 16 Block' },
      { kind: 'heavy', dmg: 25, label: 'DROWNING WAVE for 25!' },
    ],
  },
];

const eye = (x, y, r = 6, col = '#fff7e0') =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${col}"/><circle cx="${x}" cy="${y}" r="${r * 0.45}" fill="#12242c"/>`;

const PORTRAITS = {
  crab: () => `
    <path d="M60 210 Q40 130 92 104 M240 210 Q260 130 208 104" stroke="#c6502e" stroke-width="17" fill="none" stroke-linecap="round"/>
    <circle cx="52" cy="96" r="40" fill="#e0653a"/><path d="M52 96 L14 66 A44 44 0 0 1 90 62 Z" fill="#f0834f"/>
    <circle cx="248" cy="96" r="40" fill="#e0653a"/><path d="M248 96 L286 66 A44 44 0 0 0 210 62 Z" fill="#f0834f"/>
    <ellipse cx="150" cy="168" rx="88" ry="62" fill="#d95a33"/>
    <path d="M70 150 Q150 108 230 150 Q150 132 70 150Z" fill="#f0834f"/>
    <path d="M86 196 Q150 172 214 196" stroke="#a83e1e" stroke-width="7" fill="none"/>
    <path d="M118 116 v-34 M182 116 v-34" stroke="#a83e1e" stroke-width="8" stroke-linecap="round"/>
    ${eye(118, 74, 13)}${eye(182, 74, 13)}
    <path d="M104 58 l28 12 M196 58 l-28 12" stroke="#7a2408" stroke-width="8" stroke-linecap="round"/>
    <path d="M126 206 q24 14 48 0" stroke="#7a2408" stroke-width="7" fill="none" stroke-linecap="round"/>
    <path d="M150 96 l-16 -34 h32 Z" fill="#f2c14e"/><circle cx="150" cy="58" r="8" fill="#2fd4e8"/>
    ${[86, 116, 150, 184, 214].map((x) => `<path d="M${x} 224 l-8 22 M${x} 224 l8 22" stroke="#c6502e" stroke-width="9" stroke-linecap="round"/>`).join('')}`,
  eel: () => `
    <path d="M96 246 C 60 176 150 150 128 96 C 112 56 150 30 196 44 C 236 56 238 104 206 124" fill="none" stroke="#1d9e8c" stroke-width="42" stroke-linecap="round"/>
    <path d="M96 246 C 60 176 150 150 128 96 C 112 56 150 30 196 44" fill="none" stroke="#2fd4b8" stroke-width="15" stroke-linecap="round" opacity=".65"/>
    <ellipse cx="208" cy="86" rx="42" ry="36" fill="#25b39c" transform="rotate(24 208 86)"/>
    <path d="M232 108 q26 10 30 30 q-24 4 -40 -12Z" fill="#0d6e5c"/>
    ${eye(196, 72, 10, '#ffe08a')}
    <path d="M182 52 l30 10" stroke="#0d4a3e" stroke-width="7" stroke-linecap="round"/>
    ${[0, 1, 2].map((i) => `<path d="M${222 + i * 9} ${112 + i * 3} l4 15 l7 -13Z" fill="#fff7e0"/>`).join('')}
    <path d="M128 96 q-44 -6 -58 -44 q40 -8 58 20Z" fill="#b98cff" opacity=".9"/>
    <path d="M104 196 q-40 4 -58 -30 q36 -12 56 8Z" fill="#b98cff" opacity=".8"/>
    ${[[70, 60], [250, 170], [46, 150], [268, 60]].map((p) =>
      `<path d="M${p[0]} ${p[1]} l7 16 l-13 3 l11 11 l-17 -2" fill="none" stroke="#ffe08a" stroke-width="4" stroke-linejoin="round"/>`).join('')}
    <circle cx="150" cy="36" r="9" fill="#f2c14e"/><path d="M150 45 v16" stroke="#f2c14e" stroke-width="5"/>`,
  golem: () => `
    <path d="M62 246 L78 128 Q150 92 222 128 L238 246Z" fill="#5a6e63"/>
    <path d="M78 128 Q150 92 222 128 L214 176 Q150 148 86 176Z" fill="#71867a"/>
    <rect x="104" y="52" width="92" height="76" rx="20" fill="#667c6f"/>
    <path d="M104 74 h92 M150 52 v76" stroke="#46564c" stroke-width="6"/>
    ${eye(128, 92, 9, '#8dff9a')}${eye(172, 92, 9, '#8dff9a')}
    <path d="M112 78 l32 8 M188 78 l-32 8" stroke="#2e3d34" stroke-width="8" stroke-linecap="round"/>
    <rect x="128" y="112" width="44" height="9" rx="4" fill="#2e3d34"/>
    ${[[70, 120], [96, 96], [204, 96], [232, 124], [150, 40]].map((p, i) => {
      const col = i % 2 ? '#ff8a7a' : '#ff6b8a';
      return `<path d="M${p[0]} ${p[1]} v-34 M${p[0]} ${p[1] - 18} l-18 -18 M${p[0]} ${p[1] - 24} l18 -20" stroke="${col}" stroke-width="13" stroke-linecap="round" fill="none"/>
      <circle cx="${p[0]}" cy="${p[1] - 36}" r="7" fill="#ffe3da"/>
      <circle cx="${p[0] - 19}" cy="${p[1] - 38}" r="5.5" fill="#ffe3da"/>
      <circle cx="${p[0] + 19}" cy="${p[1] - 46}" r="5.5" fill="#ffe3da"/>`;
    }).join('')}
    <path d="M62 170 q-34 26 -26 66 M238 170 q34 26 26 66" stroke="#5a6e63" stroke-width="30" fill="none" stroke-linecap="round"/>
    <circle cx="150" cy="206" r="17" fill="#5fd068"/><circle cx="150" cy="206" r="8" fill="#d8ffd0"/>
    ${[[104, 196], [196, 196], [122, 232], [180, 232]].map((p) =>
      `<path d="M${p[0]} ${p[1]} q6 -18 20 -20 q0 16 -12 24Z" fill="#2e9e4a"/>`).join('')}`,
  duelist: () => `
    <path d="M96 246 L112 150 h76 l16 96Z" fill="#27355e"/>
    <path d="M112 150 L150 196 L188 150 L176 138 h-52Z" fill="#e8e2d0"/>
    <path d="M150 196 v50" stroke="#f2c14e" stroke-width="6"/>
    ${[212, 228].map((y) => `<circle cx="138" cy="${y}" r="4.5" fill="#f2c14e"/><circle cx="162" cy="${y}" r="4.5" fill="#f2c14e"/>`).join('')}
    <circle cx="150" cy="104" r="44" fill="#cfe8dd"/>
    <path d="M106 96 a44 44 0 0 1 88 0 l4 -6 a52 20 0 0 0 -96 0Z" fill="#1c2947"/>
    <ellipse cx="150" cy="66" rx="76" ry="17" fill="#1c2947"/>
    <path d="M196 58 q34 -30 52 -26 q-8 26 -40 38Z" fill="#2fd4e8"/>
    ${eye(134, 104, 7)}<circle cx="168" cy="104" r="13" fill="#12242c"/><path d="M168 91 v-24" stroke="#12242c" stroke-width="5"/>
    <path d="M132 132 q18 10 36 0" stroke="#5a7a6e" stroke-width="6" fill="none" stroke-linecap="round"/>
    <path d="M112 158 q-44 20 -52 58" stroke="#27355e" stroke-width="24" fill="none" stroke-linecap="round"/>
    <path d="M190 156 L262 84" stroke="#dfe9ee" stroke-width="7" stroke-linecap="round"/>
    <path d="M262 84 l16 -18" stroke="#fff" stroke-width="4" stroke-linecap="round"/>
    <circle cx="188" cy="158" r="13" fill="none" stroke="#f2c14e" stroke-width="6"/>
    <path d="M96 246 h108" stroke="#f2c14e" stroke-width="7"/>`,
  queen: () => `
    <path d="M150 246 C 104 196 96 150 118 116 h64 C 204 150 196 196 150 246Z" fill="#14586e"/>
    ${[0, 1, 2, 3].map((i) => `<path d="M${112 + i * 6} ${150 + i * 22} Q150 ${168 + i * 22} ${188 - i * 6} ${150 + i * 22}" fill="none" stroke="#2fd4e8" stroke-width="5" opacity="${.85 - i * .16}"/>`).join('')}
    <path d="M118 128 q-52 8 -70 52 q44 10 70 -22Z M182 128 q52 8 70 52 q-44 10 -70 -22Z" fill="#0d4256"/>
    <path d="M124 118 q26 -14 52 0 l-6 26 q-20 10 -40 0Z" fill="#f2c14e"/>
    <circle cx="150" cy="82" r="40" fill="#bfe3ea"/>
    <path d="M110 84 q-16 -58 40 -66 q56 8 40 66 q4 -34 -14 -46 q-26 -16 -52 0 q-18 12 -14 46Z" fill="#0d5a72"/>
    ${[118, 136, 164, 182].map((x, i) => `<path d="M${x} ${52 + (i % 2) * 8} q${i < 2 ? -16 : 16} 44 ${i < 2 ? -8 : 8} 84" fill="none" stroke="#12849c" stroke-width="11" stroke-linecap="round"/>`).join('')}
    <path d="M116 40 L108 8 L136 28 L150 2 L164 28 L192 8 L184 40Z" fill="#f2c14e" stroke="#b98a2e" stroke-width="4" stroke-linejoin="round"/>
    <circle cx="150" cy="30" r="8" fill="#e84a6b"/><circle cx="124" cy="34" r="5.5" fill="#2fd4e8"/><circle cx="176" cy="34" r="5.5" fill="#2fd4e8"/>
    ${eye(135, 82, 7.5, '#c9f6ff')}${eye(165, 82, 7.5, '#c9f6ff')}
    <path d="M122 68 l24 7 M178 68 l-24 7" stroke="#0d4256" stroke-width="6" stroke-linecap="round"/>
    <path d="M138 106 q12 8 24 0" stroke="#a83e5e" stroke-width="6" fill="none" stroke-linecap="round"/>
    <path d="M196 150 L238 62" stroke="#b98a2e" stroke-width="8" stroke-linecap="round"/>
    <circle cx="242" cy="52" r="17" fill="#2fd4e8"/><circle cx="242" cy="52" r="8" fill="#e8fbff"/>
    ${[[52, 60], [262, 120], [40, 150]].map((p) =>
      `<path d="M${p[0]} ${p[1]} q10 -16 22 -18 q-2 16 -14 24Z" fill="#5fd068"/>`).join('')}`,
};

export function championPortrait(champ) {
  const paint = PORTRAITS[champ.portrait] || PORTRAITS.crab;
  return `<svg viewBox="0 0 300 252" aria-hidden="true">${paint()}</svg>`;
}

export function heroPortrait() {
  return `<svg viewBox="0 0 160 160" aria-hidden="true">
    <circle cx="80" cy="80" r="72" fill="rgba(13,90,107,.35)"/>
    <path d="M44 148 L56 92 h48 l12 56Z" fill="#8a5a2b"/>
    <path d="M56 92 L80 118 L104 92 L96 82 h-32Z" fill="#f3dfae"/>
    <circle cx="80" cy="58" r="30" fill="#e8b98a"/>
    <path d="M50 54 a30 30 0 0 1 60 0 l3 -4 a38 14 0 0 0 -66 0Z" fill="#5a3d1a"/>
    <ellipse cx="80" cy="38" rx="46" ry="11" fill="#6e4a20"/>
    <circle cx="80" cy="30" r="10" fill="#ffd970"/><circle cx="80" cy="30" r="4.5" fill="#fff7d6"/>
    ${eye(69, 58, 4.5)}${eye(91, 58, 4.5)}
    <path d="M70 74 q10 7 20 0" stroke="#8a5a2b" stroke-width="4.5" fill="none" stroke-linecap="round"/>
    <path d="M104 100 q30 6 34 34" stroke="#8a5a2b" stroke-width="15" fill="none" stroke-linecap="round"/>
    <rect x="126" y="118" width="24" height="30" rx="5" fill="#ffd970" stroke="#b98a2e" stroke-width="3.5"/>
    <circle cx="138" cy="133" r="7" fill="#fff7d6"/>
    <path d="M56 100 q-24 12 -26 38" stroke="#8a5a2b" stroke-width="15" fill="none" stroke-linecap="round"/>
  </svg>`;
}

// Wide painted backdrop for title / end screens: sunken court arches,
// god-rays, the throne silhouette and drifting court banners.
export function courtBackdrop(mood = 'title') {
  const warm = mood === 'victory';
  const dead = mood === 'defeat';
  const ray = dead ? 'rgba(120,140,150,.10)' : warm ? 'rgba(255,217,112,.20)' : 'rgba(120,230,245,.16)';
  const arch = dead ? '#0a2029' : '#08303f';
  const glow = dead ? '#39525c' : warm ? '#ffd970' : '#2fd4e8';
  const arches = [90, 330, 570, 810, 1050].map((x) =>
    `<path d="M${x} 720 V300 Q${x + 70} 190 ${x + 140} 300 V720 h-34 V330 Q${x + 70} 248 ${x + 34} 330 V720Z" fill="${arch}" opacity=".82"/>`).join('');
  const banners = [8, 1208].map((x) =>
    `<path d="M${x} 120 h64 v150 l-32 -30 l-32 30Z" fill="${dead ? '#22333b' : '#7a1f3a'}" opacity=".92"/>
     <circle cx="${x + 32}" cy="176" r="17" fill="none" stroke="#f2c14e" stroke-width="4"/>
     <path d="M${x + 18} 176 q14 -12 28 0 q-14 12 -28 0Z" fill="#f2c14e"/>`).join('');
  const rays = [180, 460, 740, 1020].map((x) =>
    `<path d="M${x} -20 L${x + 90} -20 L${x + 260} 720 L${x + 60} 720Z" fill="${ray}"/>`).join('');
  return `<svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    ${rays}${arches}${banners}
    <ellipse cx="1035" cy="640" rx="300" ry="86" fill="rgba(2,16,21,.55)"/>
    <path d="M950 648 L972 470 h126 l22 178Z" fill="${arch}"/>
    <path d="M972 470 L1035 372 L1098 470Z" fill="${arch}"/>
    <circle cx="1035" cy="430" r="34" fill="${glow}" opacity="${dead ? .35 : .9}"/>
    <circle cx="1035" cy="430" r="58" fill="none" stroke="${glow}" stroke-width="3" opacity=".4"/>
    <path d="M880 700 Q1035 648 1190 700 V720 H880Z" fill="rgba(2,16,21,.8)"/>
    ${[140, 420, 700, 1150].map((x, i) =>
      `<path d="M${x} 720 C ${x - 22} 640 ${x + 24} 600 ${x + (i % 2 ? 14 : -14)} 548" fill="none" stroke="#14586e" stroke-width="13" stroke-linecap="round" opacity=".8"/>`).join('')}
  </svg>`;
}
