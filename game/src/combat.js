// Combat engine: pure state transitions, no DOM. Every function mutates
// the combat object and appends presentation events ({type, ...}) that
// ui.js turns into floating numbers, particles and sound. Because the
// engine is pure, the headless playtest can drive it directly.

import { RUN, clamp } from './config.js';
import { CARD_BY_ID, statsOf } from './cards.js';
import { ENEMY_BY_ID, chooseMove, intentOf, scaleHp } from './enemies.js';

let nextEnemyUid = 1;

function emit(combat, event) {
  combat.events.push(event);
}

export function makeEnemy(speciesId, floor, rng) {
  const def = ENEMY_BY_ID[speciesId];
  const maxHp = scaleHp(def, floor, rng);
  return {
    uid: nextEnemyUid++,
    species: speciesId,
    name: def.name,
    tier: def.tier,
    hp: maxHp,
    maxHp,
    ward: 0,
    statuses: {},
    move: null,
    intent: null,
    lastMoveId: null,
    turn: 0,
    charged: false,
    summoned: false,
    phase: 1,
  };
}

export function livingEnemies(combat) {
  return combat.enemies.filter((e) => e.hp > 0);
}

export function addStatus(combat, who, id, n) {
  if (!n) return;
  who.statuses[id] = (who.statuses[id] || 0) + n;
  if (who.statuses[id] <= 0) delete who.statuses[id];
  emit(combat, { type: 'status', target: who === combat.player ? 'player' : who.uid, status: id, amount: n });
}

function gainWard(combat, who, amount) {
  let value = amount;
  if (who.statuses.frail) value = Math.floor(value * 0.75);
  if (value <= 0) return;
  who.ward += value;
  emit(combat, { type: 'block', target: who === combat.player ? 'player' : who.uid, amount: value });
}

function heal(combat, who, amount) {
  const before = who.hp;
  who.hp = clamp(who.hp + amount, 0, who.maxHp);
  if (who.hp > before) {
    emit(combat, { type: 'heal', target: who === combat.player ? 'player' : who.uid, amount: who.hp - before });
  }
}

// Attack damage pipeline: Might/Chill/Shaken on the attacker, Exposed and
// Intangible on the defender, Ward absorbs before HP. Returns HP damage.
export function dealAttackDamage(combat, attacker, defender, raw) {
  let value = raw + (attacker.statuses.might || 0) - (attacker.statuses.chill || 0);
  if (attacker.statuses.shaken) value = Math.floor(value * 0.75);
  value = Math.max(0, value);
  if (defender.statuses.exposed) value = Math.floor(value * 1.5);
  return applyDamage(combat, defender, value, attacker);
}

// Untyped damage (Scorch, Venom, Thorns): ignores Might/Exposed.
export function applyDamage(combat, defender, value, attacker = null) {
  if (defender.hp <= 0 || value <= 0) return 0;
  let remaining = value;
  if (defender.statuses.intangible) remaining = Math.min(remaining, 1);
  const blocked = Math.min(defender.ward, remaining);
  defender.ward -= blocked;
  const hpDamage = remaining - blocked;
  defender.hp = Math.max(0, defender.hp - hpDamage);
  emit(combat, {
    type: 'damage',
    target: defender === combat.player ? 'player' : defender.uid,
    amount: hpDamage,
    blocked,
  });
  if (attacker && defender.statuses.thorns && hpDamage + blocked > 0) {
    applyDamage(combat, attacker, defender.statuses.thorns, null);
  }
  if (defender.hp <= 0 && defender !== combat.player) {
    emit(combat, { type: 'death', target: defender.uid, name: defender.name });
    combat.kills += 1;
  }
  if (defender === combat.player && defender.hp <= 0) checkPlayerDeath(combat);
  return hpDamage;
}

function checkPlayerDeath(combat) {
  if (combat.relics.includes('phoenixash') && !combat.runFlags.phoenixUsed) {
    combat.runFlags.phoenixUsed = true;
    combat.player.hp = Math.ceil(combat.player.maxHp * 0.3);
    emit(combat, { type: 'message', text: 'Phoenix Ash flares — the Warden rises!' });
    emit(combat, { type: 'heal', target: 'player', amount: combat.player.hp });
    return;
  }
  combat.over = true;
  combat.victory = false;
  emit(combat, { type: 'defeat' });
}

function checkVictory(combat) {
  if (!combat.over && livingEnemies(combat).length === 0) {
    combat.over = true;
    combat.victory = true;
    emit(combat, { type: 'victory' });
  }
}

export function drawCards(combat, count, free = false) {
  let drawn = 0;
  for (let i = 0; i < count; i++) {
    if (combat.drawPile.length === 0) {
      if (combat.discardPile.length === 0) break;
      combat.drawPile = combat.rng.shuffle(combat.discardPile);
      combat.discardPile = [];
      emit(combat, { type: 'shuffle' });
    }
    const card = combat.drawPile.pop();
    combat.hand.push({ card, free });
    drawn += 1;
  }
  if (drawn) emit(combat, { type: 'draw', amount: drawn });
  return drawn;
}

function chooseIntents(combat) {
  for (const enemy of livingEnemies(combat)) {
    const def = ENEMY_BY_ID[enemy.species];
    enemy.move = chooseMove(def, enemy, combat, combat.rng);
    enemy.intent = intentOf(enemy.move, enemy);
  }
}

export function startCombat(run, speciesList, kind) {
  const rng = run.rng.fork(`combat:${run.floor}:${run.roomsCleared}`);
  const combat = {
    kind,
    floor: run.floor,
    rng,
    relics: run.relics.slice(),
    runFlags: run.flags,
    player: {
      hp: run.hp,
      maxHp: run.maxHp,
      ward: 0,
      statuses: {},
      powers: {},
    },
    enemies: speciesList.map((id) => makeEnemy(id, run.floor, rng)),
    drawPile: [],
    hand: [],
    discardPile: [],
    exhaustPile: [],
    powersInPlay: [],
    energy: RUN.baseEnergy,
    maxEnergy: RUN.baseEnergy + (run.relics.includes('inkstone') ? 1 : 0),
    turn: 1,
    cardsPlayedThisTurn: 0,
    firstSkillPlayed: false,
    goldEarned: 0,
    kills: 0,
    over: false,
    victory: false,
    events: [],
  };
  combat.energy = combat.maxEnergy;

  // Innate pages open in hand; the rest shuffles into the draw pile.
  const innate = run.deck.filter((c) => statsOf(c).innate);
  const rest = run.deck.filter((c) => !statsOf(c).innate);
  combat.drawPile = rng.shuffle(rest);
  for (const card of innate) combat.hand.push({ card, free: false });

  if (run.relics.includes('brasskey')) gainWard(combat, combat.player, 8);
  if (run.relics.includes('hollowbell')) addStatus(combat, combat.player, 'might', 1);
  if (run.relics.includes('venomvial')) {
    for (const enemy of combat.enemies) addStatus(combat, enemy, 'venom', 3);
  }
  const opening = RUN.handSize + (run.relics.includes('tidepearl') ? 1 : 0);
  drawCards(combat, Math.max(0, opening - combat.hand.length));
  chooseIntents(combat);
  emit(combat, { type: 'combatstart', kind });
  return combat;
}

export function cardCost(combat, handEntry) {
  if (handEntry.free) return 0;
  return statsOf(handEntry.card).cost;
}

export function canPlay(combat, handIndex) {
  if (combat.over) return { ok: false, reason: 'Combat is over' };
  const entry = combat.hand[handIndex];
  if (!entry) return { ok: false, reason: 'No such card' };
  if (cardCost(combat, entry) > combat.energy) return { ok: false, reason: 'Not enough Ink' };
  return { ok: true };
}

function resolveStatuses(combat, stats, target) {
  for (const application of stats.statuses || []) {
    if (application.to === 'self') addStatus(combat, combat.player, application.id, application.n);
    else if (application.to === 'all') {
      for (const enemy of livingEnemies(combat)) addStatus(combat, enemy, application.id, application.n);
    } else if (target && target.hp > 0) addStatus(combat, target, application.id, application.n);
  }
}

// Play the hand card at handIndex. targetUid is required for single-target
// cards; self/AoE cards ignore it. Returns { ok, reason }.
export function playCard(combat, handIndex, targetUid = null) {
  const check = canPlay(combat, handIndex);
  if (!check.ok) return check;
  const entry = combat.hand[handIndex];
  const def = CARD_BY_ID[entry.card.id];
  const stats = statsOf(entry.card);
  let target = null;
  if (def.target === 'enemy') {
    target = combat.enemies.find((e) => e.uid === targetUid && e.hp > 0) || livingEnemies(combat)[0];
    if (!target) return { ok: false, reason: 'No target' };
  }

  combat.energy -= cardCost(combat, entry);
  combat.hand.splice(handIndex, 1);
  combat.cardsPlayedThisTurn += 1;
  emit(combat, { type: 'playcard', cardId: def.id, name: def.name, target: target ? target.uid : 'player' });

  // --- Damage -------------------------------------------------------------
  let totalDealt = 0;
  const targets = def.target === 'all' ? livingEnemies(combat) : target ? [target] : [];
  if (stats.dmg !== undefined || stats.special === 'wardslam') {
    const hits = stats.hits || 1;
    for (const victim of targets) {
      for (let hit = 0; hit < hits && victim.hp > 0; hit++) {
        let raw = stats.special === 'wardslam' ? combat.player.ward : stats.dmg;
        if (stats.special === 'execute' && hit === 0 && victim.hp < victim.maxHp / 2) raw += stats.bonus;
        totalDealt += dealAttackDamage(combat, combat.player, victim, raw);
        if (stats.special === 'venomhits') addStatus(combat, victim, 'venom', 1);
        if (combat.relics.includes('emberquill')) addStatus(combat, victim, 'scorch', 1);
      }
    }
  }
  if (stats.special === 'doublescorch' && target && target.hp > 0) {
    addStatus(combat, target, 'scorch', target.statuses.scorch || 0);
  }
  if (stats.special === 'siphon' && totalDealt > 0) {
    heal(combat, combat.player, Math.floor(totalDealt / 2));
  }

  // --- Ward, statuses, economy --------------------------------------------
  if (stats.block) gainWard(combat, combat.player, stats.block);
  resolveStatuses(combat, stats, target);
  if (stats.power) {
    combat.player.powers[stats.power] = (combat.player.powers[stats.power] || 0) + (stats.n || stats.block || 1);
    emit(combat, { type: 'power', power: stats.power });
  }
  if (stats.energy) {
    combat.energy += stats.energy;
    emit(combat, { type: 'energy', amount: stats.energy });
  }
  if (stats.heal) heal(combat, combat.player, stats.heal);
  if (stats.gold) {
    combat.goldEarned += stats.gold;
    emit(combat, { type: 'gold', amount: stats.gold });
  }
  if (stats.draw) drawCards(combat, stats.draw, stats.special === 'freedraw');

  if (def.type === 'skill' && !combat.firstSkillPlayed) {
    combat.firstSkillPlayed = true;
    if (combat.relics.includes('frostlens')) drawCards(combat, 1);
  }
  if (combat.cardsPlayedThisTurn === 3 && combat.relics.includes('stormpage')) {
    emit(combat, { type: 'message', text: 'The Storm Page crackles!' });
    for (const enemy of livingEnemies(combat)) applyDamage(combat, enemy, 6, null);
  }

  // --- Where the page goes --------------------------------------------------
  if (def.type === 'power') combat.powersInPlay.push(entry.card);
  else if (stats.exhaust) combat.exhaustPile.push(entry.card);
  else combat.discardPile.push(entry.card);

  checkVictory(combat);
  return { ok: true };
}

const DECAYING = ['shaken', 'exposed', 'frail', 'intangible', 'chill'];

function decayStatuses(combat, who) {
  for (const id of DECAYING) {
    if (who.statuses[id]) {
      who.statuses[id] -= 1;
      if (who.statuses[id] <= 0) delete who.statuses[id];
    }
  }
}

function tickScorch(combat, who) {
  const scorch = who.statuses.scorch || 0;
  if (scorch > 0 && who.hp > 0) {
    emit(combat, { type: 'message', text: `Scorch burns ${who === combat.player ? 'the Warden' : who.name} for ${scorch}.` });
    applyDamage(combat, who, scorch, null);
    who.statuses.scorch = Math.floor(scorch / 2);
    if (who.statuses.scorch <= 0) delete who.statuses.scorch;
  }
}

function tickTurnStart(combat, who) {
  const venom = who.statuses.venom || 0;
  if (venom > 0 && who.hp > 0) {
    applyDamage(combat, who, venom, null);
    who.statuses.venom = venom - 1;
    if (who.statuses.venom <= 0) delete who.statuses.venom;
  }
  if (who.statuses.regen && who.hp > 0) {
    heal(combat, who, who.statuses.regen);
    who.statuses.regen -= 1;
    if (who.statuses.regen <= 0) delete who.statuses.regen;
  }
}

function executeMove(combat, enemy) {
  const move = enemy.move;
  if (!move || enemy.hp <= 0 || combat.over) return;
  enemy.lastMoveId = move.id;
  emit(combat, { type: 'enemymove', target: enemy.uid, label: move.label, kind: move.kind });
  const player = combat.player;
  if (move.dmg) {
    const hits = move.hits || 1;
    for (let i = 0; i < hits && player.hp > 0; i++) {
      dealAttackDamage(combat, enemy, player, move.dmg);
    }
  }
  if (move.block) gainWard(combat, enemy, move.block);
  if (move.heal) heal(combat, enemy, move.heal);
  if (move.healSelf) heal(combat, enemy, move.healSelf);
  for (const application of move.statuses || []) {
    const toPlayer = move.kind === 'debuff' || application.to === 'player';
    addStatus(combat, toPlayer ? player : enemy, application.id, application.n);
  }
  if (move.kind === 'summon') {
    const ally = makeEnemy(move.species, combat.floor, combat.rng);
    combat.enemies.push(ally);
    enemy.summoned = true;
    emit(combat, { type: 'summon', target: ally.uid, name: ally.name });
  }
  if (move.kind === 'charge') {
    enemy.charged = true;
    emit(combat, { type: 'message', text: `${enemy.name} gathers the drowned court...` });
  }
  if (move.id === 'sunder') enemy.charged = false;
  if (enemy.species === 'crown' && enemy.phase === 1 && enemy.hp <= enemy.maxHp / 2) {
    enemy.phase = 2;
    addStatus(combat, enemy, 'might', 2);
    emit(combat, { type: 'message', text: 'The Hollow Crown cracks — phase two!' });
  }
}

// End the player turn: discard, enemies act in order, new player turn.
export function endTurn(combat) {
  if (combat.over) return { ok: false, reason: 'Combat is over' };
  emit(combat, { type: 'endturn' });

  const kept = [];
  for (const entry of combat.hand) {
    if (statsOf(entry.card).retain) kept.push(entry);
    else combat.discardPile.push(entry.card);
  }
  combat.hand = kept;

  const aura = combat.player.powers.emberaura || 0;
  if (aura) for (const enemy of livingEnemies(combat)) addStatus(combat, enemy, 'scorch', aura);
  tickScorch(combat, combat.player);
  decayStatuses(combat, combat.player);
  checkVictory(combat);
  if (combat.over) return { ok: true };

  for (const enemy of combat.enemies.slice()) {
    if (combat.over) break;
    if (enemy.hp <= 0) continue;
    enemy.ward = 0;
    tickTurnStart(combat, enemy);
    if (enemy.hp <= 0) continue;
    executeMove(combat, enemy);
    if (enemy.statuses.ritual) addStatus(combat, enemy, 'might', enemy.statuses.ritual);
    tickScorch(combat, enemy);
    decayStatuses(combat, enemy);
    enemy.turn += 1;
  }
  checkVictory(combat);
  if (combat.over) return { ok: true };

  // New player turn.
  combat.turn += 1;
  combat.cardsPlayedThisTurn = 0;
  combat.firstSkillPlayed = false;
  if (!combat.player.statuses.wardkeep && !combat.relics.includes('wardenseal')) {
    combat.player.ward = 0;
  }
  tickTurnStart(combat, combat.player);
  if (combat.over) return { ok: true };
  combat.energy = combat.maxEnergy + (combat.player.powers.tideheart ? 1 : 0);
  if (combat.player.powers.wardensigil) gainWard(combat, combat.player, combat.player.powers.wardensigil);
  const drawCount = RUN.handSize + (combat.player.powers.tideheart ? 1 : 0);
  drawCards(combat, drawCount);
  chooseIntents(combat);
  emit(combat, { type: 'newturn', turn: combat.turn });
  return { ok: true };
}

// Gold and healing settled when the Warden walks out of the room.
export function combatRewards(run, combat) {
  const base = combat.kind === 'boss' ? 120 : combat.kind === 'elite' ? 65 : 22 + run.floor * 3;
  let gold = Math.round(base * (0.85 + combat.rng.next() * 0.4)) + combat.goldEarned;
  if (run.relics.includes('gildedmargin')) gold = Math.round(gold * 1.25);
  return { gold };
}
