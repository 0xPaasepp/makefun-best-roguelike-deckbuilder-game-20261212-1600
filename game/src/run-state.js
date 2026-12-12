// Run state: the whole climb from the flooded door to the Hollow Crown.
// Holds the deck, gold, relics, map position and lifetime stats, plus the
// omen (event) table and shop stock generation.

import { RUN, clamp } from './config.js';
import { Rng } from './rng.js';
import { generateMap } from './map-gen.js';
import { CARD_BY_ID, makeCard, rollDraft, shopPrice, starterDeck } from './cards.js';
import { RELIC_BY_ID, relicPrice, rollRelics } from './relics.js';

export function createRun(seed) {
  const rng = new Rng(seed);
  const map = generateMap(rng.fork('map'));
  return {
    seed,
    rng,
    map,
    deck: starterDeck(),
    hp: RUN.playerMaxHp,
    maxHp: RUN.playerMaxHp,
    gold: RUN.startGold,
    relics: [],
    currentNodeId: null,
    floor: -1,
    roomsCleared: 0,
    removePrice: RUN.cardRemoveBasePrice,
    flags: { phoenixUsed: false },
    stats: { kills: 0, cardsPlayed: 0, goldEarned: 0, startedAt: Date.now() },
    over: false,
    victory: false,
  };
}

export function availableNodes(run) {
  if (!run.currentNodeId) return run.map.nodes.filter((n) => n.row === 0);
  const current = run.map.byId.get(run.currentNodeId);
  return current.next.map((id) => run.map.byId.get(id));
}

export function enterNode(run, nodeId) {
  const node = run.map.byId.get(nodeId);
  run.currentNodeId = nodeId;
  run.floor = node.row;
  node.visited = true;
  return node;
}

export function healRun(run, amount) {
  run.hp = clamp(run.hp + amount, 0, run.maxHp);
}

export function addRelic(run, relicId) {
  if (!run.relics.includes(relicId)) run.relics.push(relicId);
}

// After a won combat: settle HP/gold back into the run and roll the draft.
export function settleCombat(run, combat, rewards) {
  run.hp = combat.player.hp;
  run.gold += rewards.gold;
  run.stats.goldEarned += rewards.gold;
  run.stats.kills += combat.kills;
  run.roomsCleared += 1;
  if (run.relics.includes('saltamulet')) healRun(run, 4);
  const draftCount = run.relics.includes('catalogueye') ? 4 : 3;
  const luck = combat.kind === 'elite' ? 0.12 : combat.kind === 'boss' ? 0.3 : 0;
  return rollDraft(run.rng.fork(`draft:${run.roomsCleared}`), run.floor, draftCount, luck);
}

export function shopStock(run) {
  const rng = run.rng.fork(`shop:${run.currentNodeId}`);
  const cards = rollDraft(rng, run.floor, 5, 0.05).map((id) => ({
    id,
    price: shopPrice(CARD_BY_ID[id], rng),
    sold: false,
  }));
  const relicIds = rollRelics(rng, run.relics, 2);
  const relics = relicIds.map((id) => ({
    id,
    price: relicPrice(RELIC_BY_ID[id], rng),
    sold: false,
  }));
  return { cards, relics };
}

// ---- Omens: choice events with teeth -------------------------------------
// Each choice: label, detail, apply(run, rng) -> outcome text.
export const OMENS = [
  {
    id: 'floodedaltar',
    title: 'The Flooded Altar',
    body: 'A drowned altar hums beneath black water. Something golden glints between the stones, and something else watches from below.',
    choices: [
      { label: 'Reach into the water', detail: 'Gain 60 gold. Take 8 damage.',
        apply: (run) => { run.gold += 60; run.hp = Math.max(1, run.hp - 8); return 'Cold fingers close around your wrist — but you come up holding gold.'; } },
      { label: 'Pray to the drowned saint', detail: 'Heal 14 HP.',
        apply: (run) => { healRun(run, 14); return 'The water warms. Old wounds close like book covers.'; } },
      { label: 'Walk away', detail: 'Nothing happens.',
        apply: () => 'Some doors are better left submerged.' },
    ],
  },
  {
    id: 'marginnote',
    title: 'A Note in the Margin',
    body: 'In a book you do not remember opening, your own handwriting warns: "Do not trust the third shelf." Below it, a spell is drafted in haste.',
    choices: [
      { label: 'Learn the hasty spell', detail: 'Add a random uncommon card to your deck.',
        apply: (run, rng) => { const id = rollDraft(rng, run.floor, 1, 0.4)[0]; run.deck.push(makeCard(id)); return `You memorize ${CARD_BY_ID[id].name}. The handwriting fades.`; } },
      { label: 'Burn the page', detail: 'Remove a random starter card from your deck.',
        apply: (run, rng) => {
          const starters = run.deck.filter((c) => CARD_BY_ID[c.id].rarity === 'starter');
          if (starters.length) { const victim = rng.pick(starters); run.deck.splice(run.deck.indexOf(victim), 1); return `The page curls to ash. ${CARD_BY_ID[victim.id].name} is gone from your deck.`; }
          return 'There is nothing left to burn.';
        } },
    ],
  },
  {
    id: 'inkmerchantghost',
    title: 'The Pale Bookseller',
    body: 'A bookseller with too many fingers offers a relic wrapped in wet silk. "For the Warden," she says. "Half price. No questions."',
    choices: [
      { label: 'Pay 90 gold', detail: 'Gain a random relic.',
        apply: (run, rng) => {
          if (run.gold < 90) return 'She counts your coins and shakes her head.';
          run.gold -= 90;
          const id = rollRelics(rng, run.relics, 1)[0];
          if (id) { addRelic(run, id); return `Inside the silk: ${RELIC_BY_ID[id].name}.`; }
          return 'The silk is empty. She is already gone.';
        } },
      { label: 'Refuse politely', detail: 'Gain 5 max HP.',
        apply: (run) => { run.maxHp += 5; healRun(run, 5); return 'She bows, impressed, and presses a blessing into your palm.'; } },
    ],
  },
  {
    id: 'bellshaft',
    title: 'The Bell Shaft',
    body: 'A rope hangs into darkness. Far below, a bell the size of a house waits to be rung — or cut loose.',
    choices: [
      { label: 'Ring the bell', detail: 'Upgrade 2 random cards. Take 6 damage.',
        apply: (run, rng) => {
          const upgradable = run.deck.filter((c) => !c.upgraded);
          rng.shuffle(upgradable).slice(0, 2).forEach((c) => { c.upgraded = true; });
          run.hp = Math.max(1, run.hp - 6);
          return 'The toll rewrites your pages in a stronger hand. Your ears bleed a little.';
        } },
      { label: 'Cut the rope', detail: 'Gain 45 gold.',
        apply: (run) => { run.gold += 45; return 'The bell falls forever. The rope was threaded with gold wire.'; } },
    ],
  },
  {
    id: 'mirrorpool',
    title: 'The Mirror Pool',
    body: 'Your reflection stands a moment too long after you stop. It mouths a word you almost recognize.',
    choices: [
      { label: 'Trade places briefly', detail: 'Lose 10 HP. Gain a random rare card.',
        apply: (run, rng) => {
          run.hp = Math.max(1, run.hp - 10);
          const rares = rollDraft(rng, 12, 3, 0.9);
          const id = rares.find((c) => CARD_BY_ID[c].rarity === 'rare') || rares[0];
          run.deck.push(makeCard(id));
          return `You return with ${CARD_BY_ID[id].name} and a stranger's memories.`;
        } },
      { label: 'Shatter the surface', detail: 'Heal 10 HP.',
        apply: (run) => { healRun(run, 10); return 'The reflection breaks. So does the ache in your chest.'; } },
    ],
  },
];

export function rollOmen(run) {
  return run.rng.fork(`omen:${run.currentNodeId}`).pick(OMENS);
}

export function runSummary(run) {
  const seconds = Math.max(0, Math.floor((Date.now() - run.stats.startedAt) / 1000));
  return {
    floors: run.floor + 1,
    roomsCleared: run.roomsCleared,
    kills: run.stats.kills,
    deckSize: run.deck.length,
    relics: run.relics.length,
    gold: run.gold,
    minutes: Math.floor(seconds / 60),
    seconds: seconds % 60,
  };
}
