// The card library: every bound page the Warden can carry.
// A card definition is data; combat.js interprets the effect fields:
//   dmg/hits   attack damage (per hit)      block   Ward gained
//   draw       cards drawn                  energy  Ink gained
//   heal       HP restored                  gold    gold conjured
//   statuses   [{ id, n, to }] to = target | all | self
//   power      ongoing effect id (see POWERS)
//   special    named rider resolved in combat.js
// `up` holds the upgraded (+) overrides, merged over the base numbers.

function card(id, name, cost, type, rarity, target, art, hue, text, fx, up) {
  return { id, name, cost, type, rarity, target, art, hue, text, fx, up: up || {} };
}

export const CARDS = [
  // ---- Starter pages ------------------------------------------------------
  card('strike', 'Ink Strike', 1, 'attack', 'starter', 'enemy', 'quill', 222,
    (s) => `Deal ${s.dmg} damage.`, { dmg: 6 }, { dmg: 9 }),
  card('ward', 'Ward Page', 1, 'skill', 'starter', 'self', 'shield', 190,
    (s) => `Gain ${s.block} Ward.`, { block: 5 }, { block: 8 }),
  card('bind', 'Binding Verse', 1, 'skill', 'starter', 'enemy', 'chain', 262,
    (s) => `Apply ${s.n} Shaken and ${s.n} Exposed.`,
    { statuses: [{ id: 'shaken', n: 1, to: 'target' }, { id: 'exposed', n: 1, to: 'target' }], n: 1 },
    { n: 2, statuses: [{ id: 'shaken', n: 2, to: 'target' }, { id: 'exposed', n: 2, to: 'target' }] }),
  card('lantern', 'Lantern Sigil', 0, 'skill', 'starter', 'self', 'lantern', 42,
    (s) => `Gain ${s.energy} Ink. Draw ${s.draw}. Exhaust.`,
    { energy: 1, draw: 1, exhaust: true }, { draw: 2 }),

  // ---- Common attacks -----------------------------------------------------
  card('quillstorm', 'Quillstorm', 1, 'attack', 'common', 'enemy', 'feathers', 210,
    (s) => `Deal ${s.dmg} damage ${s.hits} times.`, { dmg: 3, hits: 3 }, { dmg: 4 }),
  card('shelfslam', 'Shelf Slam', 2, 'attack', 'common', 'enemy', 'book', 28,
    (s) => `Deal ${s.dmg} damage.`, { dmg: 15 }, { dmg: 19 }),
  card('tidecut', 'Tide Cut', 1, 'attack', 'common', 'all', 'wave', 196,
    (s) => `Deal ${s.dmg} damage to ALL enemies.`, { dmg: 5 }, { dmg: 7 }),
  card('cinderscript', 'Cinder Script', 1, 'attack', 'common', 'enemy', 'flame', 14,
    (s) => `Deal ${s.dmg} damage. Apply ${s.n} Scorch.`,
    { dmg: 5, n: 3, statuses: [{ id: 'scorch', n: 3, to: 'target' }] },
    { dmg: 7, n: 5, statuses: [{ id: 'scorch', n: 5, to: 'target' }] }),
  card('frostbite', 'Frost Marginalia', 1, 'attack', 'common', 'enemy', 'snow', 205,
    (s) => `Deal ${s.dmg} damage. Apply ${s.n} Chill.`,
    { dmg: 6, n: 2, statuses: [{ id: 'chill', n: 2, to: 'target' }] },
    { dmg: 8, n: 3, statuses: [{ id: 'chill', n: 3, to: 'target' }] }),
  card('venomverse', 'Venom Verse', 1, 'attack', 'common', 'enemy', 'drop', 130,
    (s) => `Deal ${s.dmg} damage. Apply ${s.n} Venom.`,
    { dmg: 4, n: 4, statuses: [{ id: 'venom', n: 4, to: 'target' }] },
    { dmg: 6, n: 6, statuses: [{ id: 'venom', n: 6, to: 'target' }] }),
  card('echo', 'Echoing Blow', 0, 'attack', 'common', 'enemy', 'bell', 48,
    (s) => `Deal ${s.dmg} damage. Draw ${s.draw}.`, { dmg: 4, draw: 1 }, { dmg: 6 }),
  card('reckoning', 'Reckoning', 2, 'attack', 'common', 'enemy', 'scales', 350,
    (s) => `Deal ${s.dmg} damage. If the target is below half HP, deal ${s.bonus} more.`,
    { dmg: 10, bonus: 8, special: 'execute' }, { dmg: 13, bonus: 10 }),

  // ---- Common skills ------------------------------------------------------
  card('bulwark', 'Bulwark Folio', 1, 'skill', 'common', 'self', 'wall', 186,
    (s) => `Gain ${s.block} Ward.`, { block: 9 }, { block: 12 }),
  card('secondwind', 'Second Wind', 1, 'skill', 'common', 'self', 'wind', 160,
    (s) => `Gain ${s.block} Ward. Draw ${s.draw}.`, { block: 5, draw: 2 }, { block: 7, draw: 3 }),
  card('catalogue', 'Catalogue', 0, 'skill', 'common', 'self', 'index', 230,
    (s) => `Draw ${s.draw}. Exhaust.`, { draw: 2, exhaust: true }, { draw: 3, exhaust: false }),
  card('saltcircle', 'Salt Circle', 1, 'skill', 'common', 'self', 'circle', 176,
    (s) => `Gain ${s.block} Ward and ${s.n} Thorns.`,
    { block: 6, n: 2, statuses: [{ id: 'thorns', n: 2, to: 'self' }] },
    { block: 8, n: 3, statuses: [{ id: 'thorns', n: 3, to: 'self' }] }),
  card('glare', 'Gloam Glare', 1, 'skill', 'common', 'all', 'eye', 280,
    (s) => `Apply ${s.n} Shaken to ALL enemies.`,
    { n: 2, statuses: [{ id: 'shaken', n: 2, to: 'all' }] },
    { n: 3, statuses: [{ id: 'shaken', n: 3, to: 'all' }] }),
  card('mend', 'Mended Binding', 1, 'skill', 'common', 'self', 'thread', 96,
    (s) => `Heal ${s.heal} HP. Exhaust.`, { heal: 6, exhaust: true }, { heal: 9 }),

  // ---- Uncommon attacks ---------------------------------------------------
  card('moonfall', 'Moonfall Marginal', 2, 'attack', 'uncommon', 'all', 'moon', 252,
    (s) => `Deal ${s.dmg} damage to ALL enemies. Apply ${s.n} Exposed to ALL.`,
    { dmg: 9, n: 1, statuses: [{ id: 'exposed', n: 1, to: 'all' }] },
    { dmg: 12, n: 2, statuses: [{ id: 'exposed', n: 2, to: 'all' }] }),
  card('siphon', 'Siphon of Hours', 1, 'attack', 'uncommon', 'enemy', 'hourglass', 318,
    (s) => `Deal ${s.dmg} damage. Heal HP equal to half the damage dealt.`,
    { dmg: 8, special: 'siphon' }, { dmg: 11 }),
  card('wardbreaker', 'Wardbreaker', 1, 'attack', 'uncommon', 'enemy', 'hammer', 20,
    (s) => `Deal damage equal to your Ward (now shown on the card). Exhaust.`,
    { dmg: 0, special: 'wardslam', exhaust: true }, { exhaust: false }),
  card('pyre', 'Pyre of Drafts', 2, 'attack', 'uncommon', 'enemy', 'pyre', 8,
    (s) => `Deal ${s.dmg} damage. Double the target's Scorch.`,
    { dmg: 7, special: 'doublescorch' }, { dmg: 10 }),
  card('glacier', 'Glacier Hymn', 2, 'attack', 'uncommon', 'all', 'glacier', 200,
    (s) => `Deal ${s.dmg} damage to ALL enemies. Apply ${s.n} Chill to ALL.`,
    { dmg: 8, n: 2, statuses: [{ id: 'chill', n: 2, to: 'all' }] },
    { dmg: 10, n: 3, statuses: [{ id: 'chill', n: 3, to: 'all' }] }),
  card('needlework', 'Needlework', 1, 'attack', 'uncommon', 'enemy', 'needle', 150,
    (s) => `Deal ${s.dmg} damage ${s.hits} times. Each hit applies 1 Venom.`,
    { dmg: 2, hits: 4, special: 'venomhits' }, { hits: 6 }),
  card('starfall', 'Starfall Edict', 3, 'attack', 'uncommon', 'enemy', 'star', 46,
    (s) => `Deal ${s.dmg} damage.`, { dmg: 26 }, { dmg: 32 }),
  card('riptide', 'Riptide Chapter', 1, 'attack', 'uncommon', 'all', 'spiral', 190,
    (s) => `Deal ${s.dmg} damage to ALL enemies. Draw ${s.draw}.`,
    { dmg: 6, draw: 1 }, { dmg: 8, draw: 2 }),

  // ---- Uncommon skills ----------------------------------------------------
  card('inkwell', 'Bottomless Inkwell', 0, 'skill', 'uncommon', 'self', 'inkwell', 240,
    (s) => `Gain ${s.energy} Ink. Exhaust.`, { energy: 2, exhaust: true }, { energy: 3 }),
  card('fortress', 'Fortress of Shelves', 2, 'skill', 'uncommon', 'self', 'fortress', 182,
    (s) => `Gain ${s.block} Ward.`, { block: 16 }, { block: 20 }),
  card('foresight', 'Foresight', 1, 'skill', 'uncommon', 'self', 'crystal', 268,
    (s) => `Draw ${s.draw}. Gain ${s.energy} Ink. Retain.`,
    { draw: 2, energy: 1, retain: true }, { draw: 3 }),
  card('wardkeep', 'Anchored Ward', 1, 'skill', 'uncommon', 'self', 'anchor', 198,
    (s) => `Gain ${s.block} Ward. Your Ward no longer fades this combat.`,
    { block: 6, statuses: [{ id: 'wardkeep', n: 1, to: 'self' }] }, { block: 10 }),
  card('transcribe', 'Transcribe', 1, 'skill', 'uncommon', 'self', 'copy', 220,
    (s) => `Draw ${s.draw}. Cards drawn this way cost 0 this turn.`,
    { draw: 3, special: 'freedraw' }, { draw: 4 }),
  card('goldleaf', 'Goldleaf', 0, 'skill', 'uncommon', 'self', 'coin', 44,
    (s) => `Gain ${s.gold} gold. Exhaust. Innate.`,
    { gold: 18, exhaust: true, innate: true }, { gold: 28 }),

  // ---- Powers -------------------------------------------------------------
  card('mightrite', 'Rite of Might', 1, 'power', 'uncommon', 'self', 'fist', 356,
    (s) => `Gain ${s.n} Might.`,
    { n: 2, statuses: [{ id: 'might', n: 2, to: 'self' }] },
    { n: 3, statuses: [{ id: 'might', n: 3, to: 'self' }] }),
  card('emberaura', 'Ember Aura', 1, 'power', 'uncommon', 'self', 'aura', 16,
    (s) => `At the end of your turn, apply ${s.n} Scorch to ALL enemies.`,
    { n: 2, power: 'emberaura' }, { n: 3 }),
  card('tideheart', 'Tideheart', 2, 'power', 'rare', 'self', 'heart', 192,
    (s) => `At the start of your turn, gain ${s.energy} Ink and draw ${s.draw}.`,
    { energy: 1, draw: 1, power: 'tideheart' }, { cost: 1 }),
  card('thornmantle', 'Thorn Mantle', 1, 'power', 'common', 'self', 'thorn', 110,
    (s) => `Gain ${s.n} Thorns.`,
    { n: 3, statuses: [{ id: 'thorns', n: 3, to: 'self' }] },
    { n: 5, statuses: [{ id: 'thorns', n: 5, to: 'self' }] }),
  card('regrowth', 'Regrowth Verse', 1, 'power', 'uncommon', 'self', 'leaf', 120,
    (s) => `Gain ${s.n} Regrowth.`,
    { n: 3, statuses: [{ id: 'regen', n: 3, to: 'self' }] },
    { n: 5, statuses: [{ id: 'regen', n: 5, to: 'self' }] }),
  card('wardensigil', 'Warden Sigil', 1, 'power', 'uncommon', 'self', 'sigil', 206,
    (s) => `At the start of your turn, gain ${s.block} Ward.`,
    { block: 4, power: 'wardensigil' }, { block: 6 }),

  // ---- Rare finishers -----------------------------------------------------
  card('crownfall', 'Crownfall', 3, 'attack', 'rare', 'enemy', 'crown', 44,
    (s) => `Deal ${s.dmg} damage. Apply ${s.n} Exposed and ${s.n} Shaken.`,
    { dmg: 24, n: 2, statuses: [{ id: 'exposed', n: 2, to: 'target' }, { id: 'shaken', n: 2, to: 'target' }] },
    { dmg: 30, n: 3, statuses: [{ id: 'exposed', n: 3, to: 'target' }, { id: 'shaken', n: 3, to: 'target' }] }),
  card('deluge', 'The Deluge', 3, 'attack', 'rare', 'all', 'deluge', 202,
    (s) => `Deal ${s.dmg} damage to ALL enemies ${s.hits} times.`,
    { dmg: 8, hits: 2 }, { dmg: 10 }),
  card('phoenix', 'Phoenix Marginalia', 2, 'skill', 'rare', 'self', 'phoenix', 24,
    (s) => `Heal ${s.heal} HP. Gain ${s.energy} Ink. Draw ${s.draw}. Exhaust.`,
    { heal: 12, energy: 1, draw: 2, exhaust: true }, { heal: 16, draw: 3 }),
  card('unwritten', 'The Unwritten Page', 0, 'skill', 'rare', 'self', 'blank', 0,
    (s) => `Draw ${s.draw}. Gain ${s.energy} Ink. Exhaust. Innate.`,
    { draw: 3, energy: 1, exhaust: true, innate: true }, { draw: 4, energy: 2 }),
  card('ghostform', 'Ghost of the Stacks', 2, 'power', 'rare', 'self', 'ghost', 258,
    (s) => `Gain ${s.n} Intangible.`,
    { n: 2, statuses: [{ id: 'intangible', n: 2, to: 'self' }] },
    { n: 3, statuses: [{ id: 'intangible', n: 3, to: 'self' }] }),
  card('finaledition', 'Final Edition', 2, 'attack', 'rare', 'enemy', 'tome', 36,
    (s) => `Deal ${s.dmg} damage. Draw ${s.draw}. Gain ${s.energy} Ink.`,
    { dmg: 14, draw: 2, energy: 1 }, { dmg: 18, draw: 3 }),
];

export const CARD_BY_ID = Object.fromEntries(CARDS.map((c) => [c.id, c]));

// A card instance in a deck: { uid, id, upgraded }.
let nextUid = 1;
export function makeCard(id, upgraded = false) {
  return { uid: nextUid++, id, upgraded: Boolean(upgraded) };
}

export function statsOf(instance) {
  const def = CARD_BY_ID[instance.id];
  const stats = { ...def.fx, cost: def.cost };
  if (instance.upgraded) Object.assign(stats, def.up);
  if (stats.cost === undefined) stats.cost = def.cost;
  return stats;
}

export function nameOf(instance) {
  const def = CARD_BY_ID[instance.id];
  return def.name + (instance.upgraded ? '+' : '');
}

export function textOf(instance) {
  const def = CARD_BY_ID[instance.id];
  return def.text(statsOf(instance));
}

export function starterDeck() {
  return [
    makeCard('strike'), makeCard('strike'), makeCard('strike'), makeCard('strike'),
    makeCard('ward'), makeCard('ward'), makeCard('ward'), makeCard('ward'),
    makeCard('bind'), makeCard('lantern'),
  ];
}

export function rewardPool() {
  return CARDS.filter((c) => c.rarity !== 'starter');
}

// Roll a draft of `count` distinct cards with rarity weights that climb
// with the floor; elites and the boss guarantee better pages.
export function rollDraft(rng, floor, count = 3, luck = 0) {
  const rareChance = 0.04 + floor * 0.008 + luck;
  const uncommonChance = 0.34 + luck;
  const chosen = [];
  let guard = 0;
  while (chosen.length < count && guard++ < 200) {
    const roll = rng.next();
    const rarity = roll < rareChance ? 'rare' : roll < rareChance + uncommonChance ? 'uncommon' : 'common';
    const pool = rewardPool().filter((c) => c.rarity === rarity && !chosen.includes(c.id));
    if (!pool.length) continue;
    chosen.push(rng.pick(pool).id);
  }
  return chosen;
}

export function shopPrice(def, rng) {
  const base = { common: 48, uncommon: 82, rare: 150, starter: 40 }[def.rarity];
  return Math.round(base * (0.9 + rng.next() * 0.25));
}
