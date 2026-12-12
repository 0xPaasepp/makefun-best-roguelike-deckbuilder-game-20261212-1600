// Rendering helpers: pure string builders for cards, fighters, intents,
// the map and the top bar. main.js owns state and input; this file only
// knows how things look.

import { RARITY, ROOM, STATUS, TYPE_LABEL, formatSeed } from './config.js';
import { CARD_BY_ID, nameOf, statsOf, textOf } from './cards.js';
import { ENEMY_BY_ID } from './enemies.js';
import { RELIC_BY_ID } from './relics.js';
import { cardArtSvg, creatureSvg, iconSvg, wardenSvg } from './creatures.js';

export function esc(text) {
  return String(text).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
}

// Bold the numbers in card text so effects read at contact-sheet size.
function richText(text) {
  return esc(text).replace(/(\d+(?:×\d+)?)/g, '<b>$1</b>');
}

export function cardHtml(instance, opts = {}) {
  const def = CARD_BY_ID[instance.id];
  const stats = statsOf(instance);
  const rarity = RARITY[def.rarity];
  const cost = opts.costOverride !== undefined ? opts.costOverride : stats.cost;
  const classes = ['card'];
  if (opts.static) classes.push('static');
  if (opts.draft) classes.push('draft-choice');
  if (opts.selected) classes.push('selected');
  if (opts.unplayable) classes.push('unplayable');
  if (opts.sold) classes.push('sold');
  const style = `--frame:${rarity.frame};--glow:${rarity.glow};${opts.style || ''}`;
  const attrs = opts.action ? `data-action="${opts.action}"` : '';
  const keyHint = opts.keyHint ? `<div class="key-hint">${opts.keyHint}</div>` : '';
  const price = opts.price !== undefined
    ? `<div class="price-tag">${iconSvg('gold', 17)} ${opts.price}</div>` : '';
  return `<div class="${classes.join(' ')}" style="${style}" ${attrs}
      data-card-tip="${def.id}" role="button" aria-label="${esc(nameOf(instance))}">
    <div class="cost-gem"><span>${cost}</span></div>
    ${keyHint}
    <div class="card-name">${esc(nameOf(instance))}</div>
    <div class="art-window">${cardArtSvg(def, instance.uid)}</div>
    <div class="type-line">${TYPE_LABEL[def.type]} · ${rarity.label}</div>
    <div class="card-text">${richText(textOf(instance))}</div>
    ${price}
  </div>`;
}

export function statusChips(statuses) {
  const entries = Object.entries(statuses).filter(([, n]) => n > 0);
  if (!entries.length) return '<div class="status-row"></div>';
  const chips = entries.map(([id, n]) => {
    const def = STATUS[id];
    if (!def) return '';
    return `<span class="status-chip ${def.kind}" data-status-tip="${id}">${iconSvg(def.icon, 17)}${n}</span>`;
  }).join('');
  return `<div class="status-row">${chips}</div>`;
}

const INTENT_ICON = {
  attack: 'attack', defend: 'defend', buff: 'buff', debuff: 'debuff',
  summon: 'summon', heal: 'heal', charge: 'charge', unknown: 'question',
};

export function intentBadge(intent) {
  if (!intent) return '';
  const value = intent.value ? `<span>${esc(intent.value)}</span>` : '';
  return `<div class="intent-badge intent-${intent.kind}" data-intent-tip="${esc(intent.label)}">
    ${iconSvg(INTENT_ICON[intent.kind] || 'question', 25)}${value}
    <span class="intent-label">${esc(intent.label)}</span></div>`;
}

export function fighterHtml({ kind, enemy, player, style, targetable }) {
  const isPlayer = kind === 'player';
  const who = isPlayer ? player : enemy;
  const def = isPlayer ? null : ENEMY_BY_ID[enemy.species];
  const name = isPlayer ? 'The Warden' : enemy.name;
  const art = isPlayer ? wardenSvg('player') : creatureSvg(enemy.species, def.palette, enemy.uid);
  const hpPct = Math.max(0, Math.min(100, (who.hp / who.maxHp) * 100));
  const classes = ['fighter', isPlayer ? 'player' : 'enemy'];
  if (!isPlayer && enemy.tier === 'boss') classes.push('boss');
  if (!isPlayer && enemy.tier === 'elite') classes.push('elite');
  if (targetable) classes.push('targetable');
  if (!isPlayer && enemy.hp <= 0) classes.push('dead');
  const ward = who.ward > 0
    ? `<div class="ward-chip">${iconSvg('shield', 20)}${who.ward}</div>` : '';
  const intent = isPlayer ? '' : intentBadge(enemy.intent);
  const action = !isPlayer ? `data-action="enemy:${enemy.uid}"` : '';
  return `<div class="${classes.join(' ')}" style="${style || ''}" data-fighter="${isPlayer ? 'player' : enemy.uid}" ${action}>
    ${intent}
    ${art}
    ${ward}
    ${statusChips(who.statuses)}
    <div class="nameplate">
      <div class="fighter-name">${esc(name)}${!isPlayer && enemy.phase === 2 ? ' · Phase II' : ''}</div>
      <div class="hp-bar"><div class="hp-fill ${isPlayer ? 'player' : ''}" style="width:${hpPct}%"></div>
        <div class="hp-text">${iconSvg('hp', 16)} ${who.hp} / ${who.maxHp}</div></div>
    </div>
  </div>`;
}

export function topBarHtml(run, opts = {}) {
  const relics = run.relics.map((id) => {
    const relic = RELIC_BY_ID[id];
    return `<div class="relic-chip" data-relic-tip="${id}">${iconSvg(relic.icon, 23)}</div>`;
  }).join('');
  const floorLabel = run.floor < 0 ? 'The Door' : run.floor >= 12 ? 'The Crown' : `Floor ${run.floor + 1} / 13`;
  return `<div class="topbar">
    <div class="brand">GLOAMWARDEN</div>
    <span class="stat-chip hp">${iconSvg('hp', 19)} ${run.hp} / ${run.maxHp}</span>
    <span class="stat-chip gold">${iconSvg('gold', 19)} ${run.gold}</span>
    <span class="stat-chip floor">${iconSvg('map', 19)} ${floorLabel}</span>
    <div class="relic-bar">${relics}</div>
    <div class="spacer"></div>
    <span class="stat-chip" title="Run seed">Seed ${formatSeed(run.seed)}</span>
    ${opts.showMap ? `<button class="icon-btn" data-action="mapview">${iconSvg('map', 19)} Map</button>` : ''}
    <button class="icon-btn" data-action="deck">${iconSvg('deck', 19)} Deck ${run.deck.length}</button>
    <button class="icon-btn" data-action="mute" title="Toggle sound">${iconSvg('bell', 19)}</button>
  </div>`;
}

export function mapHtml(run, availableIds, interactive = true) {
  const { map } = run;
  const taken = new Set();
  let cursor = run.currentNodeId;
  while (cursor) {
    const node = map.byId.get(cursor);
    taken.add(cursor);
    cursor = node.prev.find((id) => map.byId.get(id).visited) || null;
  }
  const edges = [];
  for (const node of map.nodes) {
    for (const nextId of node.next) {
      const next = map.byId.get(nextId);
      let cls = 'map-edge';
      if (taken.has(node.id) && taken.has(nextId)) cls += ' taken';
      else if (node.id === run.currentNodeId && availableIds.includes(nextId)) cls += ' available';
      else if (!run.currentNodeId && availableIds.includes(node.id)) cls += ' available';
      edges.push(`<line class="${cls}" x1="${node.x * 100}" y1="${node.y * 100}" x2="${next.x * 100}" y2="${next.y * 100}" vector-effect="non-scaling-stroke"/>`);
    }
  }
  const nodes = map.nodes.map((node) => {
    const room = ROOM[node.type];
    const classes = ['map-node'];
    if (node.type === 'boss') classes.push('boss-node');
    if (node.visited) classes.push('visited');
    if (node.id === run.currentNodeId) classes.push('current');
    if (interactive && availableIds.includes(node.id)) classes.push('available');
    else if (!node.visited && node.id !== run.currentNodeId) classes.push('locked');
    const action = interactive && availableIds.includes(node.id) ? `data-action="node:${node.id}"` : '';
    const label = node.type === 'boss' || (interactive && availableIds.includes(node.id))
      ? `<div class="node-label">${room.label}</div>` : '';
    return `<div class="${classes.join(' ')}" style="left:${node.x * 100}%;top:${node.y * 100}%;color:${room.color}"
      data-room-tip="${node.type}" ${action}>${iconSvg(room.icon, node.type === 'boss' ? 38 : 25)}${label}</div>`;
  }).join('');
  const legend = Object.values(ROOM).map((room) =>
    `<div class="legend-row"><span style="color:${room.color}">${iconSvg(room.icon, 22)}</span>${room.label}</div>`).join('');
  return `<div class="map-screen">
    ${topBarHtml(run)}
    <div class="map-title">The Drowned Stacks</div>
    <div class="map-sub">Choose your next room — every path ends at the Hollow Crown.</div>
    <div class="map-legend"><h3>ROOMS</h3>${legend}</div>
    <div class="map-you">${wardenSvg('map')}<div class="you-label">THE WARDEN</div>
      <div style="font-size:14px;color:#b9c8e8;margin-top:3px">Deck of ${run.deck.length} pages</div></div>
    <div class="map-board">
      <svg class="map-edges" viewBox="0 0 100 100" preserveAspectRatio="none">${edges.join('')}</svg>
      ${nodes}
    </div>
  </div>`;
}

export function handHtml(combat, selectedIndex) {
  const count = combat.hand.length;
  const cards = combat.hand.map((entry, i) => {
    const def = CARD_BY_ID[entry.card.id];
    const stats = statsOf(entry.card);
    const cost = entry.free ? 0 : stats.cost;
    const mid = (count - 1) / 2;
    const rotate = (i - mid) * 4.6;
    const lift = Math.abs(i - mid) * 9;
    const unplayable = cost > combat.energy;
    return cardHtml(entry.card, {
      action: `card:${i}`,
      selected: i === selectedIndex,
      unplayable,
      costOverride: cost,
      keyHint: String(i + 1),
      style: `transform:rotate(${rotate}deg) translateY(${lift}px);z-index:${10 + i};`,
    });
  }).join('');
  return `<div class="hand">${cards}</div>`;
}

export function energyHtml(combat) {
  const orbs = [];
  const total = Math.max(combat.maxEnergy, combat.energy);
  for (let i = 0; i < total; i++) {
    orbs.push(`<div class="energy-orb ${i < combat.energy ? '' : 'spent'}"></div>`);
  }
  return `<div class="energy-hud">
    <div class="energy-orbs">${orbs.join('')}</div>
    <div class="energy-count">${combat.energy} / ${combat.maxEnergy}</div>
    <div class="energy-label">Ink</div>
  </div>`;
}

export function pileHtml(kind, count) {
  const isDraw = kind === 'draw';
  return `<div class="pile ${isDraw ? 'draw-pile' : 'discard-pile'}" data-action="pile:${kind}">
    <div class="pile-stack"><div><div class="pile-count">${count}</div>${iconSvg(isDraw ? 'deck' : 'discard', 26)}</div></div>
    <div class="pile-label">${isDraw ? 'Draw Pile' : 'Discard'}</div>
  </div>`;
}

export function summaryHtml(summary) {
  const cells = [
    [summary.floors, 'Floors Climbed'],
    [summary.kills, 'Haunts Banished'],
    [summary.deckSize, 'Pages in Deck'],
    [summary.relics, 'Relics Held'],
    [summary.gold, 'Gold Remaining'],
    [`${summary.minutes}:${String(summary.seconds).padStart(2, '0')}`, 'Time in the Stacks'],
  ];
  return `<div class="summary-grid">${cells.map(([value, label]) =>
    `<div class="summary-cell"><div class="value">${value}</div><div class="label">${label}</div></div>`).join('')}</div>`;
}
