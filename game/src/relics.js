// Relics: permanent run-wide blessings pried from the reliquaries.
// Hooks are resolved in combat.js / run-state.js by id.

export const RELICS = [
  { id: 'brasskey', name: 'Brass Stack-Key', icon: 'key', rarity: 'common',
    text: 'Start each combat with 8 Ward.' },
  { id: 'inkstone', name: 'Inkstone Heart', icon: 'gem', rarity: 'rare',
    text: 'Gain 1 extra Ink at the start of each turn.' },
  { id: 'tidepearl', name: 'Tide Pearl', icon: 'pearl', rarity: 'common',
    text: 'Draw 1 extra card on the first turn of combat.' },
  { id: 'emberquill', name: 'Ember Quill', icon: 'feather', rarity: 'uncommon',
    text: 'Your attacks apply 1 Scorch.' },
  { id: 'saltamulet', name: 'Salt Amulet', icon: 'amulet', rarity: 'common',
    text: 'Heal 4 HP after each combat.' },
  { id: 'gildedmargin', name: 'Gilded Margin', icon: 'coin', rarity: 'uncommon',
    text: 'Gain 25% more gold from combat.' },
  { id: 'hollowbell', name: 'Hollow Bell', icon: 'bell', rarity: 'uncommon',
    text: 'Start each combat with 1 Might.' },
  { id: 'frostlens', name: 'Frost Lens', icon: 'lens', rarity: 'uncommon',
    text: 'The first Skill you play each turn draws 1 card.' },
  { id: 'wardenseal', name: 'Warden Seal', icon: 'seal', rarity: 'rare',
    text: 'Your Ward no longer fades between turns.' },
  { id: 'phoenixash', name: 'Phoenix Ash', icon: 'ash', rarity: 'rare',
    text: 'The first time you would die, revive at 30% HP instead.' },
  { id: 'catalogueye', name: 'Catalogue Eye', icon: 'eye', rarity: 'common',
    text: 'Card drafts offer 4 pages instead of 3.' },
  { id: 'drownedcrown', name: 'Drowned Circlet', icon: 'circlet', rarity: 'rare',
    text: 'Boss and Elite rooms grant an extra relic choice.' },
  { id: 'venomvial', name: 'Venom Vial', icon: 'vial', rarity: 'common',
    text: 'Start each combat by applying 3 Venom to ALL enemies.' },
  { id: 'stormpage', name: 'Storm Page', icon: 'bolt', rarity: 'uncommon',
    text: 'Whenever you play 3 cards in a turn, deal 6 damage to ALL enemies.' },
];

export const RELIC_BY_ID = Object.fromEntries(RELICS.map((r) => [r.id, r]));

export function rollRelics(rng, owned, count = 1) {
  const pool = RELICS.filter((r) => !owned.includes(r.id));
  return rng.shuffle(pool).slice(0, count).map((r) => r.id);
}

export function relicPrice(relic, rng) {
  const base = { common: 120, uncommon: 180, rare: 260 }[relic.rarity];
  return Math.round(base * (0.9 + rng.next() * 0.2));
}
