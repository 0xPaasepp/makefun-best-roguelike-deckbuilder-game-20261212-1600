// The things that haunt the drowned stacks. Each enemy is data plus a
// move table; combat.js picks moves and shows them as intents.
// Move kinds: attack {dmg,hits} defend {block} buff {statuses}
//             debuff {statuses} summon {species} charge (telegraph)
//             heal {heal} mixed {dmg, block/statuses}

function foe(id, name, hp, tier, art, palette, moves, flavor) {
  return { id, name, hp, tier, art, palette, moves, flavor };
}

export const ENEMIES = [
  foe('acolyte', 'Drowned Acolyte', [38, 44], 'normal', 'acolyte',
    { body: '#274b5e', robe: '#16303f', accent: '#3fd8c8', eye: '#aef7ec' },
    [
      { id: 'splash', kind: 'attack', dmg: 7, weight: 3, label: 'Brine Lash' },
      { id: 'pray', kind: 'defend', block: 8, weight: 2, label: 'Drowned Prayer' },
      { id: 'curse', kind: 'debuff', statuses: [{ id: 'frail', n: 2 }], weight: 2, label: 'Silt Curse' },
    ],
    'It still turns pages that dissolved a century ago.'),
  foe('wraith', 'Ink Wraith', [30, 36], 'normal', 'wraith',
    { body: '#241b4a', robe: '#150f30', accent: '#8f7bff', eye: '#d9ccff' },
    [
      { id: 'claw', kind: 'attack', dmg: 5, hits: 2, weight: 3, label: 'Ink Claws' },
      { id: 'shriek', kind: 'debuff', statuses: [{ id: 'shaken', n: 2 }], weight: 2, label: 'Margin Shriek' },
      { id: 'fade', kind: 'buff', statuses: [{ id: 'intangible', n: 1 }], weight: 1, label: 'Fade' },
    ],
    'A footnote that learned to hate its author.'),
  foe('moth', 'Candle Moth', [24, 30], 'normal', 'moth',
    { body: '#5e3a1e', robe: '#3d2513', accent: '#ffb64c', eye: '#ffe9b0' },
    [
      { id: 'singe', kind: 'attack', dmg: 6, weight: 3, label: 'Singe' },
      { id: 'flare', kind: 'mixed', dmg: 4, statuses: [{ id: 'scorch', n: 2, to: 'player' }], weight: 2, label: 'Flare Wing' },
      { id: 'kindle', kind: 'buff', statuses: [{ id: 'might', n: 1 }], weight: 2, label: 'Kindle' },
    ],
    'Drawn to every lit window in the flooded dark.'),
  foe('revenant', 'Paper Revenant', [42, 50], 'normal', 'revenant',
    { body: '#6b6250', robe: '#47402f', accent: '#e8d9ae', eye: '#fff3c4' },
    [
      { id: 'fold', kind: 'attack', dmg: 9, weight: 3, label: 'Paper Fold' },
      { id: 'swarm', kind: 'attack', dmg: 3, hits: 3, weight: 2, label: 'Page Swarm' },
      { id: 'armor', kind: 'defend', block: 10, weight: 2, label: 'Layered Vellum' },
    ],
    'Every sheet is a page torn from its own obituary.'),
  foe('leech', 'Lantern Leech', [34, 40], 'normal', 'leech',
    { body: '#4a1f33', robe: '#2e1220', accent: '#ff5d73', eye: '#ffc2cc' },
    [
      { id: 'drain', kind: 'mixed', dmg: 6, healSelf: 4, weight: 3, label: 'Drain Light' },
      { id: 'latch', kind: 'debuff', statuses: [{ id: 'venom', n: 3 }], weight: 2, label: 'Latch' },
      { id: 'pulse', kind: 'attack', dmg: 8, weight: 2, label: 'Glow Pulse' },
    ],
    'It drinks the light first. Then it drinks you.'),
  foe('gargoyle', 'Bell Gargoyle', [52, 60], 'normal', 'gargoyle',
    { body: '#3c4457', robe: '#262c3a', accent: '#9fb4d8', eye: '#cfe2ff' },
    [
      { id: 'toll', kind: 'attack', dmg: 11, weight: 3, label: 'Tolling Blow' },
      { id: 'stone', kind: 'defend', block: 12, weight: 2, label: 'Stone Sleep' },
      { id: 'peal', kind: 'mixed', dmg: 5, statuses: [{ id: 'exposed', n: 1, to: 'player' }], weight: 2, label: 'Cracked Peal' },
    ],
    'It rang once for the flood. It has not stopped.'),
  foe('knight', 'Mirror Knight', [56, 64], 'normal', 'knight',
    { body: '#4d5a73', robe: '#2c3547', accent: '#cfe2ff', eye: '#ffffff' },
    [
      { id: 'lance', kind: 'attack', dmg: 12, weight: 3, label: 'Mirror Lance' },
      { id: 'reflect', kind: 'buff', statuses: [{ id: 'thorns', n: 3 }], weight: 2, label: 'Polished Guard' },
      { id: 'stance', kind: 'mixed', dmg: 6, block: 8, weight: 2, label: 'Duelist Stance' },
    ],
    'Its shield shows your face, older and drowned.'),
  foe('husk', 'Choir Husk', [40, 48], 'normal', 'husk',
    { body: '#54406b', robe: '#352747', accent: '#c9a6ff', eye: '#ecd9ff' },
    [
      { id: 'hymn', kind: 'buff', statuses: [{ id: 'ritual', n: 1 }], weight: 2, label: 'Hollow Hymn' },
      { id: 'note', kind: 'attack', dmg: 8, weight: 3, label: 'Sour Note' },
      { id: 'chorus', kind: 'summon', species: 'moth', weight: 1, label: 'Call the Choir' },
    ],
    'The hymn continues. The singers did not.'),
  foe('serpent', 'Shelf Serpent', [46, 54], 'normal', 'serpent',
    { body: '#1e5e4a', robe: '#123a2d', accent: '#5ee8b0', eye: '#d2ffe9' },
    [
      { id: 'coil', kind: 'attack', dmg: 7, hits: 2, weight: 3, label: 'Coil Crush' },
      { id: 'venom', kind: 'debuff', statuses: [{ id: 'venom', n: 4 }], weight: 2, label: 'Binding Venom' },
      { id: 'shed', kind: 'heal', heal: 10, weight: 1, label: 'Shed the Binding' },
    ],
    'It nests between atlases of seas that no longer exist.'),
  foe('indexer', 'The Indexer', [88, 96], 'elite', 'indexer',
    { body: '#6b2a3a', robe: '#421824', accent: '#ff8fa3', eye: '#ffd6dd' },
    [
      { id: 'catalog', kind: 'mixed', dmg: 8, statuses: [{ id: 'frail', n: 2, to: 'player' }], weight: 3, label: 'Catalogue Weakness' },
      { id: 'stamp', kind: 'attack', dmg: 14, weight: 3, label: 'Final Stamp' },
      { id: 'shelve', kind: 'defend', block: 16, weight: 2, label: 'Shelve Itself' },
      { id: 'crossref', kind: 'buff', statuses: [{ id: 'might', n: 2 }], weight: 2, label: 'Cross-Reference' },
    ],
    'Every Warden who fell is filed under D.'),
  foe('abbess', 'Abbess of Salt', [96, 104], 'elite', 'abbess',
    { body: '#71563a', robe: '#4a3823', accent: '#ffd97a', eye: '#fff0c2' },
    [
      { id: 'brine', kind: 'attack', dmg: 9, hits: 2, weight: 3, label: 'Brine Rosary' },
      { id: 'pillar', kind: 'defend', block: 18, weight: 2, label: 'Pillar of Salt' },
      { id: 'sermon', kind: 'debuff', statuses: [{ id: 'shaken', n: 2 }, { id: 'exposed', n: 1 }], weight: 2, label: 'Salt Sermon' },
      { id: 'blessing', kind: 'buff', statuses: [{ id: 'regen', n: 4 }], weight: 1, label: 'Bitter Blessing' },
    ],
    'She preserved the library. She preserved it in brine.'),
  foe('crown', 'The Hollow Crown', [210, 210], 'boss', 'crown',
    { body: '#2a1e52', robe: '#170f33', accent: '#e8b64c', eye: '#ffe9a8' },
    [
      { id: 'decree', kind: 'attack', dmg: 13, weight: 3, label: 'Drowned Decree' },
      { id: 'levy', kind: 'mixed', dmg: 7, statuses: [{ id: 'frail', n: 2, to: 'player' }], weight: 2, label: 'Levy of Ink' },
      { id: 'court', kind: 'summon', species: 'wraith', weight: 1, label: 'Summon the Court' },
      { id: 'aegis', kind: 'defend', block: 20, weight: 2, label: 'Aegis of Shelves' },
      { id: 'coronation', kind: 'charge', weight: 2, label: 'Coronation' },
      { id: 'sunder', kind: 'attack', dmg: 30, weight: 0, label: 'Sunder the Stacks' },
    ],
    'The crown remembers a king. The king remembers nothing.'),
];

export const ENEMY_BY_ID = Object.fromEntries(ENEMIES.map((e) => [e.id, e]));

const NORMAL_POOL_EARLY = ['acolyte', 'moth', 'wraith', 'leech'];
const NORMAL_POOL_MID = ['acolyte', 'wraith', 'revenant', 'gargoyle', 'husk', 'serpent'];
const NORMAL_POOL_LATE = ['revenant', 'gargoyle', 'knight', 'husk', 'serpent', 'wraith'];

// Encounter composition by floor: early rooms are gentle, late rooms pair
// heavy hitters with debuffers. Elites and the boss are fixed species.
export function encounterFor(rng, floor, kind) {
  if (kind === 'boss') return ['crown'];
  if (kind === 'elite') return [rng.pick(['indexer', 'abbess'])];
  const pool = floor <= 2 ? NORMAL_POOL_EARLY : floor <= 7 ? NORMAL_POOL_MID : NORMAL_POOL_LATE;
  if (floor === 0) return [rng.pick(['acolyte', 'moth'])];
  const count = floor <= 1 ? 1 : rng.weighted([
    { item: 1, weight: 3 }, { item: 2, weight: 5 }, { item: 3, weight: floor >= 6 ? 2 : 1 },
  ]);
  const group = [];
  for (let i = 0; i < count; i++) group.push(rng.pick(pool));
  return group;
}

export function scaleHp(def, floor, rng) {
  const [lo, hi] = def.hp;
  const base = rng.int(lo, hi);
  const growth = def.tier === 'boss' ? 0 : Math.floor(floor * 1.6);
  return base + growth;
}

// Pick the next intent. Rules keep fights fair: no repeat debuff three
// times, summons stop at three enemies, the boss charges before Sunder
// and enrages below half HP (phase two).
export function chooseMove(def, enemy, combat, rng) {
  if (def.id === 'crown') {
    if (enemy.charged) return def.moves.find((m) => m.id === 'sunder');
    if (enemy.turn === 0) return def.moves.find((m) => m.id === 'decree');
  }
  const entries = [];
  for (const move of def.moves) {
    let weight = move.weight;
    if (weight <= 0) continue;
    if (move.kind === 'summon' && combat.enemies.filter((e) => e.hp > 0).length >= 3) continue;
    if (move.kind === 'summon' && enemy.summoned) weight = 0.4;
    if (enemy.lastMoveId === move.id) weight *= 0.35;
    if (move.kind === 'heal' && enemy.hp > enemy.maxHp * 0.6) continue;
    if (def.id === 'crown' && enemy.hp <= enemy.maxHp / 2 && move.id === 'coronation') weight *= 1.8;
    entries.push({ item: move, weight });
  }
  return rng.weighted(entries);
}

export function intentOf(move, enemy) {
  if (!move) return { kind: 'unknown', label: '?', value: '' };
  const might = enemy.statuses.might || 0;
  const chill = enemy.statuses.chill || 0;
  switch (move.kind) {
    case 'attack':
    case 'mixed': {
      if (move.dmg) {
        let per = Math.max(0, move.dmg + might - chill);
        if (enemy.statuses.shaken) per = Math.floor(per * 0.75);
        const hits = move.hits || 1;
        return { kind: 'attack', label: move.label, value: hits > 1 ? `${per}×${hits}` : `${per}`, per, hits };
      }
      return { kind: 'debuff', label: move.label, value: '' };
    }
    case 'defend': return { kind: 'defend', label: move.label, value: `${move.block}` };
    case 'buff': return { kind: 'buff', label: move.label, value: '' };
    case 'debuff': return { kind: 'debuff', label: move.label, value: '' };
    case 'summon': return { kind: 'summon', label: move.label, value: '' };
    case 'heal': return { kind: 'heal', label: move.label, value: `${move.heal}` };
    case 'charge': return { kind: 'charge', label: move.label, value: '!' };
    default: return { kind: move.kind, label: move.label, value: '' };
  }
}
