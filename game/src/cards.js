// EMBERWING card catalogue: four suits told apart by colour AND shape,
// twenty original cards, the five dragon opponents of the sky ladder,
// and the decks everyone starts from. Pure data, no DOM.

export const SUITS = {
  ember: { name: 'Ember', shape: 'flame', color: '#ff7a2f', deep: '#8f2d12', glow: '#ffc46b',
           resonance: 'Ember Resonance: deal 3 damage to the enemy hero.' },
  gale:  { name: 'Gale', shape: 'wing', color: '#2fd4c4', deep: '#0d5a63', glow: '#a8fff2',
           resonance: 'Gale Resonance: draw a card.' },
  stone: { name: 'Stone', shape: 'peak', color: '#f2b13c', deep: '#7a4d12', glow: '#ffe3a1',
           resonance: 'Stone Resonance: gain 5 Shield.' },
  star:  { name: 'Star', shape: 'star', color: '#b78cff', deep: '#4b2a86', glow: '#e6d4ff',
           resonance: 'Star Resonance: heal 3.' },
};

// kind: strike (damage to enemy hero), spell (mixed), guard, creature.
// fx fields the engine understands: dmg, aoe (all enemy creatures + hero),
// burn, weak, shield, heal, draw, ember, buffAtk, summonAtk/Hp via atk/hp.
export const CARDS = {
  ember_bolt:   { name: 'Ember Bolt', suit: 'ember', cost: 1, kind: 'strike', dmg: 6,
                  text: 'Deal 6 damage.' },
  cinder_rain:  { name: 'Cinder Rain', suit: 'ember', cost: 2, kind: 'spell', aoe: 3,
                  text: 'Deal 3 damage to the enemy hero and all their creatures.' },
  kindle:       { name: 'Kindle', suit: 'ember', cost: 0, kind: 'spell', ember: 1, draw: 1,
                  text: 'Gain 1 Ember. Draw a card.' },
  phoenix:      { name: 'Ash Phoenix', suit: 'ember', cost: 3, kind: 'creature', atk: 4, hp: 3, dmg: 2,
                  text: 'Summon. When it arrives, deal 2 damage.' },
  inferno:      { name: 'Inferno Crown', suit: 'ember', cost: 3, kind: 'strike', dmg: 9, burn: 3,
                  text: 'Deal 9 damage. Apply Burn 3.' },

  gust_blade:   { name: 'Gust Blade', suit: 'gale', cost: 1, kind: 'strike', dmg: 4, draw: 1,
                  text: 'Deal 4 damage. Draw a card.' },
  sky_serpent:  { name: 'Sky Serpent', suit: 'gale', cost: 2, kind: 'creature', atk: 3, hp: 2, swift: true,
                  text: 'Summon. Swift: can attack at once.' },
  tailwind:     { name: 'Tailwind', suit: 'gale', cost: 1, kind: 'spell', buffAtk: 1, draw: 1,
                  text: 'Your creatures gain +1 Attack. Draw a card.' },
  cyclone:      { name: 'Cyclone Snare', suit: 'gale', cost: 2, kind: 'strike', dmg: 5, weak: true,
                  text: 'Deal 5 damage. Apply Weak.' },
  zephyr_ward:  { name: 'Zephyr Ward', suit: 'gale', cost: 1, kind: 'guard', shield: 6, draw: 1,
                  text: 'Gain 6 Shield. Draw a card.' },

  stone_guard:  { name: 'Stone Guard', suit: 'stone', cost: 1, kind: 'guard', shield: 8,
                  text: 'Gain 8 Shield.' },
  granite_golem:{ name: 'Granite Golem', suit: 'stone', cost: 3, kind: 'creature', atk: 2, hp: 7, taunt: true,
                  text: 'Summon. Taunt: enemies must attack it first.' },
  quake:        { name: 'Skyquake', suit: 'stone', cost: 2, kind: 'spell', aoeCreatures: 4, shield: 4,
                  text: 'Deal 4 damage to all enemy creatures. Gain 4 Shield.' },
  spring_mend:  { name: 'Spring Mend', suit: 'stone', cost: 2, kind: 'spell', heal: 7,
                  text: 'Heal 7.' },
  bulwark:      { name: 'Aegis Bulwark', suit: 'stone', cost: 2, kind: 'guard', shield: 13,
                  text: 'Gain 13 Shield.' },

  starfall:     { name: 'Starfall', suit: 'star', cost: 2, kind: 'strike', dmg: 7,
                  text: 'Deal 7 damage.' },
  astral_owl:   { name: 'Astral Owl', suit: 'star', cost: 2, kind: 'creature', atk: 2, hp: 3, draw: 1,
                  text: 'Summon. When it arrives, draw a card.' },
  foresight:    { name: 'Foresight', suit: 'star', cost: 1, kind: 'spell', draw: 2,
                  text: 'Draw 2 cards.' },
  eclipse:      { name: 'Eclipse Hex', suit: 'star', cost: 2, kind: 'spell', weak: true, burn: 2, draw: 1,
                  text: 'Apply Weak and Burn 2. Draw a card.' },
  nova:         { name: 'Nova Lance', suit: 'star', cost: 4, kind: 'strike', dmg: 12,
                  text: 'Deal 12 damage.' },
};

export const CARD_IDS = Object.keys(CARDS);

export function cardDef(id) {
  return CARDS[id];
}

// The deck the sky-knight starts the ladder with: fourteen cards, all suits.
export const STARTER_DECK = [
  'ember_bolt', 'ember_bolt', 'kindle',
  'gust_blade', 'gust_blade', 'sky_serpent', 'zephyr_ward',
  'stone_guard', 'stone_guard', 'granite_golem', 'spring_mend',
  'starfall', 'foresight', 'astral_owl',
];

// Cards offered as a choice of three after each won duel.
export const REWARD_POOL = [
  'cinder_rain', 'phoenix', 'inferno', 'tailwind', 'cyclone',
  'quake', 'bulwark', 'eclipse', 'nova', 'ember_bolt',
  'sky_serpent', 'granite_golem', 'starfall', 'spring_mend',
];

// Five dragons guard the Ember Crown, weakest first. Each has a palette
// for the procedural painter and a themed deck the AI pilots.
export const OPPONENTS = [
  { name: 'Pip the Kite-Rider', title: 'Duel 1 · The Breezy Gate', hp: 27, ember: 3,
    palette: { body: '#3fa7a0', belly: '#cfe8d8', wing: '#2b7f8c', horn: '#e8f4e2', eye: '#ffe27a' },
    accessory: 'kite',
    deck: ['gust_blade', 'gust_blade', 'sky_serpent', 'zephyr_ward', 'ember_bolt',
           'gust_blade', 'sky_serpent', 'stone_guard', 'foresight', 'ember_bolt',
           'zephyr_ward', 'tailwind', 'gust_blade', 'sky_serpent'] },
  { name: 'Sella of the Gale', title: 'Duel 2 · Mistral Terraces', hp: 34, ember: 3,
    palette: { body: '#2e8f86', belly: '#d9f2e4', wing: '#1f6f7d', horn: '#f2f7e8', eye: '#ffd166' },
    accessory: 'scarf',
    deck: ['gust_blade', 'cyclone', 'sky_serpent', 'sky_serpent', 'zephyr_ward',
           'tailwind', 'ember_bolt', 'gust_blade', 'astral_owl', 'cyclone',
           'zephyr_ward', 'starfall', 'sky_serpent', 'foresight'] },
  { name: 'Brother Basalt', title: 'Duel 3 · The Floating Bastion', hp: 38, ember: 3,
    palette: { body: '#8a6a4a', belly: '#e6d3ae', wing: '#6e5136', horn: '#f4e6c4', eye: '#ffb703' },
    accessory: 'armor',
    deck: ['stone_guard', 'granite_golem', 'bulwark', 'quake', 'ember_bolt',
           'stone_guard', 'granite_golem', 'spring_mend', 'starfall', 'quake',
           'bulwark', 'phoenix', 'stone_guard', 'inferno'] },
  { name: 'Nyx the Star-Reader', title: 'Duel 4 · Observatory of Ash', hp: 38, ember: 4,
    palette: { body: '#5b4396', belly: '#d9ccff', wing: '#3d2a6e', horn: '#efe6ff', eye: '#a8fff2' },
    accessory: 'cloak',
    deck: ['starfall', 'eclipse', 'astral_owl', 'foresight', 'cyclone',
           'starfall', 'eclipse', 'phoenix', 'zephyr_ward', 'nova',
           'astral_owl', 'gust_blade', 'bulwark', 'foresight'] },
  { name: 'VORATH, the Ember Dragon', title: 'Final Duel · Throne of Cinders', hp: 47, ember: 4,
    palette: { body: '#b23a1e', belly: '#ffd9a0', wing: '#7c2413', horn: '#ffe9c4', eye: '#ffe27a' },
    accessory: 'crown',
    deck: ['inferno', 'phoenix', 'ember_bolt', 'cinder_rain', 'starfall',
           'granite_golem', 'cyclone', 'bulwark', 'phoenix', 'ember_bolt',
           'eclipse', 'cinder_rain', 'nova', 'stone_guard', 'inferno'] },
];

export const PLAYER_MAX_HP = 44;
export const HAND_LIMIT = 7;
export const BOARD_LIMIT = 3;
export const SHIELD_CAP = 24;
