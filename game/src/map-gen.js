// Branching map generation: a lattice of rooms climbing to the boss.
// Pure module (no DOM) so it can be unit-checked headlessly: every node
// must reach the Hollow Crown, and every edge must climb exactly one row.

import { RUN } from './config.js';

const TYPE_WEIGHTS = [
  { item: 'combat', weight: 46 },
  { item: 'event', weight: 18 },
  { item: 'elite', weight: 13 },
  { item: 'rest', weight: 12 },
  { item: 'shop', weight: 11 },
];

function assignType(rng, row, rows) {
  if (row === 0) return 'combat';
  if (row === rows - 1) return 'boss';
  if (row === rows - 2) return 'rest'; // a breath before the Crown
  if (row === Math.floor(rows / 2)) return 'treasure';
  if (row < 3) {
    return rng.weighted([
      { item: 'combat', weight: 62 },
      { item: 'event', weight: 22 },
      { item: 'shop', weight: 8 },
      { item: 'rest', weight: 8 },
    ]);
  }
  return rng.weighted(TYPE_WEIGHTS);
}

// Build the map. Nodes carry grid (row, col) plus a jittered display
// position in 0..1 space; edges point from a node to the row above.
export function generateMap(rng) {
  const rows = RUN.floors;
  const cols = RUN.columns;
  const nodes = [];
  const byId = new Map();

  for (let row = 0; row < rows; row++) {
    const isBossRow = row === rows - 1;
    const count = isBossRow ? 1 : row === 0 ? 4 : rng.int(3, 5);
    const columns = isBossRow
      ? [Math.floor(cols / 2)]
      : rng.shuffle([...Array(cols).keys()]).slice(0, count).sort((a, b) => a - b);
    for (const col of columns) {
      const node = {
        id: `r${row}c${col}`,
        row,
        col,
        type: assignType(rng, row, rows),
        next: [],
        prev: [],
        visited: false,
        // Display position: x spreads columns, y climbs; jitter is small
        // so paths stay readable at contact-sheet size.
        x: isBossRow ? 0.5 : (col + 0.5) / cols + (rng.next() - 0.5) * 0.045,
        y: 1 - row / (rows - 1),
      };
      nodes.push(node);
      byId.set(node.id, node);
    }
  }

  const rowsOf = (r) => nodes.filter((n) => n.row === r);
  for (let row = 0; row < rows - 1; row++) {
    const here = rowsOf(row);
    const above = rowsOf(row + 1);
    for (const node of here) {
      // Connect to the nearest node(s) above: always the closest, plus
      // neighbours within reach so routes genuinely branch and merge.
      const sorted = above.slice().sort(
        (a, b) => Math.abs(a.col - node.col) - Math.abs(b.col - node.col),
      );
      const targets = [sorted[0]];
      for (const candidate of sorted.slice(1)) {
        if (Math.abs(candidate.col - node.col) <= 1 && rng.chance(0.55)) {
          targets.push(candidate);
        }
      }
      for (const target of targets) {
        if (!node.next.includes(target.id)) node.next.push(target.id);
        if (!target.prev.includes(node.id)) target.prev.push(node.id);
      }
    }
    // Any node above with no way in gets adopted by its nearest below.
    for (const target of above) {
      if (target.prev.length === 0) {
        const nearest = here.slice().sort(
          (a, b) => Math.abs(a.col - target.col) - Math.abs(b.col - target.col),
        )[0];
        nearest.next.push(target.id);
        target.prev.push(nearest.id);
      }
    }
  }

  // Guarantee the full room vocabulary on every seed: if a type never
  // rolled, convert a mid-climb combat node into it.
  for (const required of ['elite', 'shop', 'event', 'rest']) {
    if (!nodes.some((n) => n.type === required)) {
      const candidates = nodes.filter(
        (n) => n.type === 'combat' && n.row >= 3 && n.row <= rows - 3,
      );
      if (candidates.length) rng.pick(candidates).type = required;
    }
  }

  return { nodes, byId, rows, cols, bossId: rowsOf(rows - 1)[0].id };
}

export function reachableFrom(map, startId) {
  const seen = new Set();
  const stack = [startId];
  while (stack.length) {
    const id = stack.pop();
    if (seen.has(id)) continue;
    seen.add(id);
    const node = map.byId.get(id);
    if (node) stack.push(...node.next);
  }
  return seen;
}

// Structural invariants, exercised by the headless check for seeds 1..50.
export function validateMap(map) {
  const problems = [];
  for (const node of map.nodes) {
    if (node.type !== 'boss' && node.next.length === 0) {
      problems.push(`${node.id} is a dead end`);
    }
    for (const nextId of node.next) {
      const next = map.byId.get(nextId);
      if (!next) problems.push(`${node.id} points at missing ${nextId}`);
      else if (next.row !== node.row + 1) problems.push(`${node.id} -> ${nextId} skips a row`);
    }
    if (!reachableFrom(map, node.id).has(map.bossId)) {
      problems.push(`${node.id} cannot reach the boss`);
    }
  }
  const types = new Set(map.nodes.map((n) => n.type));
  for (const required of ['combat', 'elite', 'rest', 'shop', 'event', 'treasure', 'boss']) {
    if (!types.has(required)) problems.push(`map has no ${required} room`);
  }
  return problems;
}
