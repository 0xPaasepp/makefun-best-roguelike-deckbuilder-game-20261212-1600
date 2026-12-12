// GLOAMWARDEN — shared constants: palette, layout, balance knobs.
// One place for every number the rest of the game agrees on.

export const GAME_TITLE = 'GLOAMWARDEN';
export const GAME_SUBTITLE = 'Deck of the Hollow Crown';
export const STAGE_W = 1280;
export const STAGE_H = 720;

export const PALETTE = {
  abyss: '#070b1d',
  deep: '#0d1430',
  indigo: '#1b2450',
  violet: '#3a2a6b',
  teal: '#1f7a78',
  tealBright: '#3fd8c8',
  gold: '#e8b64c',
  goldBright: '#ffd97a',
  parchment: '#f2e3c2',
  ink: '#10142b',
  crimson: '#c63a4e',
  crimsonBright: '#ff5d73',
  bone: '#e9e2d0',
  mist: 'rgba(160,190,230,0.16)',
};

export const RUN = {
  playerMaxHp: 72,
  startGold: 99,
  baseEnergy: 3,
  handSize: 5,
  floors: 13, // rows 0..11 of rooms, row 12 is the Hollow Crown
  columns: 6,
  restHealFraction: 0.3,
  cardRemoveBasePrice: 75,
};

export const RARITY = {
  starter: { label: 'Starter', frame: '#5a6b8c', glow: 'rgba(120,150,200,0.35)' },
  common: { label: 'Common', frame: '#8fa3bf', glow: 'rgba(160,190,230,0.4)' },
  uncommon: { label: 'Uncommon', frame: '#3fd8c8', glow: 'rgba(63,216,200,0.55)' },
  rare: { label: 'Rare', frame: '#e8b64c', glow: 'rgba(232,182,76,0.65)' },
};

export const TYPE_LABEL = { attack: 'Attack', skill: 'Skill', power: 'Power' };

// Status glossary. `kind` drives the icon colour; text is the tooltip line.
export const STATUS = {
  scorch: { name: 'Scorch', icon: 'flame', kind: 'bad', text: 'Takes damage equal to Scorch at the end of its turn, then Scorch halves.' },
  venom: { name: 'Venom', icon: 'drop', kind: 'bad', text: 'Takes damage equal to Venom at the start of its turn, then Venom drops by 1.' },
  chill: { name: 'Chill', icon: 'snow', kind: 'bad', text: 'Attacks deal 1 less damage per Chill (min 0). Fades by 1 each turn.' },
  shaken: { name: 'Shaken', icon: 'crack', kind: 'bad', text: 'Attacks deal 25% less damage. Fades by 1 each turn.' },
  exposed: { name: 'Exposed', icon: 'eye', kind: 'bad', text: 'Takes 50% more damage from attacks. Fades by 1 each turn.' },
  might: { name: 'Might', icon: 'fist', kind: 'good', text: 'Attacks deal +1 damage per Might.' },
  frail: { name: 'Frail', icon: 'shieldcrack', kind: 'bad', text: 'Gains 25% less Ward. Fades by 1 each turn.' },
  thorns: { name: 'Thorns', icon: 'thorn', kind: 'good', text: 'Attackers take damage equal to Thorns.' },
  regen: { name: 'Regrowth', icon: 'leaf', kind: 'good', text: 'Heals at the start of its turn, then Regrowth drops by 1.' },
  wardkeep: { name: 'Wardkeep', icon: 'anchor', kind: 'good', text: 'Ward does not fade at the start of the turn.' },
  ritual: { name: 'Ritual', icon: 'moon', kind: 'good', text: 'Gains Might at the end of its turn.' },
  intangible: { name: 'Intangible', icon: 'ghost', kind: 'good', text: 'Damage taken is reduced to 1. Fades by 1 each turn.' },
};

export const ROOM = {
  combat: { label: 'Combat', icon: 'swords', color: '#c63a4e' },
  elite: { label: 'Elite', icon: 'skull', color: '#ff5d73' },
  rest: { label: 'Rest Site', icon: 'flame', color: '#3fd8c8' },
  shop: { label: 'Ink Merchant', icon: 'coin', color: '#e8b64c' },
  event: { label: 'Omen', icon: 'question', color: '#b48ce8' },
  treasure: { label: 'Reliquary', icon: 'chest', color: '#ffd97a' },
  boss: { label: 'The Hollow Crown', icon: 'crown', color: '#ff5d73' },
};

export function clamp(value, lo, hi) {
  return Math.max(lo, Math.min(hi, value));
}

export function formatSeed(seed) {
  return String(seed >>> 0).padStart(6, '0');
}
