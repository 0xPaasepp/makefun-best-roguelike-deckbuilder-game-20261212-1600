// GLOAMWARDEN controller: screens, input, combat presentation, and the
// deterministic ?shot= staging used for the entry screenshots.
// Engine rules live in combat.js / run-state.js; this file only directs.

import { ROOM, STATUS, formatSeed } from './config.js';
import { seedFromLocation } from './rng.js';
import { CARD_BY_ID, makeCard } from './cards.js';
import { ENEMY_BY_ID, encounterFor, intentOf } from './enemies.js';
import { RELIC_BY_ID, rollRelics } from './relics.js';
import {
  addRelic, availableNodes, createRun, enterNode, healRun, rollOmen,
  runSummary, settleCombat, shopStock,
} from './run-state.js';
import {
  canPlay, combatRewards, endTurn, livingEnemies, playCard, startCombat,
} from './combat.js';
import { SoundBank } from './audio.js';
import { Particles } from './particles.js';
import { Backdrop } from './backdrop.js';
import { creatureSvg, iconSvg, wardenSvg } from './creatures.js';
import {
  cardHtml, energyHtml, esc, fighterHtml, handHtml, mapHtml, pileHtml,
  summaryHtml, topBarHtml,
} from './ui.js';

const params = new URLSearchParams(location.search);
const shotMode = params.get('shot');
const stage = document.getElementById('stage');
const screenEl = document.getElementById('screen');
const overlayEl = document.getElementById('overlay');
const floatersEl = document.getElementById('floaters');
const bannerEl = document.getElementById('banner');
const tooltipEl = document.getElementById('tooltip');

const backdrop = new Backdrop(document.getElementById('backdrop'));
const particles = new Particles(document.getElementById('particles'));
const sound = new SoundBank();
if (shotMode) {
  sound.enabled = false;
  particles.frozen = true;
}

const state = {
  screen: 'title',
  seed: seedFromLocation(location.search),
  run: null,
  combat: null,
  selectedCard: -1,
  log: [],
  draft: null,
  relicChoice: null,
  shop: null,
  omen: null,
  omenOutcome: null,
  roomMode: null,
  overlay: null,
  busy: false,
};

// ---------------------------------------------------------------- scaling
function fitStage() {
  const scale = Math.min(innerWidth / 1280, innerHeight / 720);
  stage.style.transform = `scale(${scale})`;
}
addEventListener('resize', fitStage);
fitStage();

// ------------------------------------------------------------- backdrop loop
let lastFrame = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;
  const mood = state.combat && state.combat.kind === 'boss' ? 'boss' : 'combat';
  backdrop.draw(shotMode ? 14.25 : now / 1000, mood);
  particles.update(shotMode ? 0 : dt);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// ---------------------------------------------------------------- helpers
function logLine(text) {
  state.log.push(text);
  if (state.log.length > 6) state.log.shift();
}

function showBanner(text, ms = 1300) {
  bannerEl.innerHTML = `<div class="banner-text">${esc(text)}</div>`;
  bannerEl.classList.add('show');
  setTimeout(() => bannerEl.classList.remove('show'), ms);
}

function stagePoint(element, yFraction = 0.32) {
  const stageRect = stage.getBoundingClientRect();
  const rect = element.getBoundingClientRect();
  const scale = stageRect.width / 1280;
  return {
    x: (rect.left + rect.width / 2 - stageRect.left) / scale,
    y: (rect.top + rect.height * yFraction - stageRect.top) / scale,
  };
}

function floater(target, text, cls, delay = 0) {
  const el = screenEl.querySelector(`[data-fighter="${target}"]`);
  if (!el) return;
  const point = stagePoint(el, 0.3);
  const div = document.createElement('div');
  div.className = `floater ${cls}`;
  div.textContent = text;
  div.style.left = `${point.x + (Math.random() - 0.5) * 46}px`;
  div.style.top = `${point.y}px`;
  div.style.animationDelay = `${delay}ms`;
  floatersEl.appendChild(div);
  setTimeout(() => div.remove(), 1250 + delay);
  return point;
}

function flashFighter(target, big) {
  const el = screenEl.querySelector(`[data-fighter="${target}"]`);
  if (!el) return;
  el.classList.add('hit-flash');
  if (big) el.classList.add('shake');
  setTimeout(() => el.classList.remove('hit-flash', 'shake'), 360);
}

// Turn engine events into floaters, particles, sound and log lines.
function presentEvents(events) {
  let delay = 0;
  for (const event of events) {
    delay += 70;
    switch (event.type) {
      case 'damage': {
        if (event.amount > 0) {
          const point = floater(event.target, `-${event.amount}`, event.amount >= 14 ? 'dmg big' : 'dmg', delay);
          if (point) particles.burst(point.x, point.y, {
            color: event.target === 'player' ? '#ff5d73' : '#ffd97a',
            count: event.amount >= 14 ? 30 : 17, speed: 300,
          });
          flashFighter(event.target, event.amount >= 12);
          sound.play(event.target === 'player' ? 'hurt' : event.amount >= 14 ? 'bigHit' : 'hit');
        }
        if (event.blocked > 0) floater(event.target, `Ward ${event.blocked}`, 'blocked', delay + 60);
        break;
      }
      case 'block': {
        const point = floater(event.target, `+${event.amount} Ward`, 'ward', delay);
        if (point) particles.ring(point.x, point.y + 60, '#7fd8ff');
        sound.play('block');
        break;
      }
      case 'heal': {
        const point = floater(event.target, `+${event.amount} HP`, 'heal', delay);
        if (point) particles.rise(point.x, point.y + 70);
        sound.play('heal');
        break;
      }
      case 'status': {
        const def = STATUS[event.status];
        if (def) floater(event.target, `${def.name} ${event.amount > 0 ? '+' : ''}${event.amount}`, 'status', delay);
        break;
      }
      case 'gold':
        floater('player', `+${event.amount} gold`, 'gold', delay);
        sound.play('gold');
        break;
      case 'energy':
        floater('player', `+${event.amount} Ink`, 'ward', delay);
        break;
      case 'playcard':
        sound.play('card');
        break;
      case 'draw':
        sound.play('draw');
        break;
      case 'power':
        sound.play('power');
        break;
      case 'death': {
        const point = floater(event.target, 'BANISHED', 'dmg big', delay);
        if (point) particles.burst(point.x, point.y, { color: '#e3ccff', count: 42, speed: 380, size: 5 });
        logLine(`${event.name} is banished.`);
        sound.play('death');
        break;
      }
      case 'summon':
        logLine(`${event.name} joins the fight!`);
        break;
      case 'enemymove':
        logLine(`${event.label}!`);
        break;
      case 'message':
        logLine(event.text);
        break;
      case 'shuffle':
        logLine('The discard pile is reshuffled into the deck.');
        break;
      default:
        break;
    }
  }
}

function drainEvents() {
  if (!state.combat) return;
  const events = state.combat.events.splice(0);
  render();
  presentEvents(events);
}

// ------------------------------------------------------------------ render
function render() {
  overlayEl.innerHTML = state.overlay ? overlayHtml() : '';
  switch (state.screen) {
    case 'title': screenEl.innerHTML = titleHtml(); break;
    case 'map': screenEl.innerHTML = mapHtml(state.run, availableNodes(state.run).map((n) => n.id)); break;
    case 'combat': screenEl.innerHTML = combatHtml(); break;
    case 'rest': screenEl.innerHTML = restHtml(); break;
    case 'shop': screenEl.innerHTML = shopHtml(); break;
    case 'event': screenEl.innerHTML = eventHtml(); break;
    case 'end': screenEl.innerHTML = endHtml(); break;
    default: screenEl.innerHTML = '';
  }
  if (state.draft || state.relicChoice) {
    overlayEl.innerHTML = (state.draft ? draftHtml() : relicChoiceHtml()) + overlayEl.innerHTML;
  }
}

function titleHtml() {
  return `<div class="title-screen">
    <div class="title-warden">${wardenSvg('title')}</div>
    <div class="title-boss">${creatureSvg('crown', ENEMY_BY_ID.crown.palette, 'title')}</div>
    <div class="title-crown">${iconSvg('crown', 86, '#ffd97a')}</div>
    <div class="game-title">GLOAMWARDEN</div>
    <div class="game-subtitle">DECK OF THE HOLLOW CROWN</div>
    <div class="title-tagline">The observatory-library drowned a century ago, but its pages still
      remember. Draft your deck, climb thirteen floors of haunted stacks, and unseat the Hollow Crown.</div>
    <div class="title-menu">
      <button class="btn btn-gold" data-action="start">Begin the Climb</button>
      <button class="btn btn-ghost" data-action="help">How to Play</button>
    </div>
    <div class="seed-line">RUN SEED <b>${formatSeed(state.seed)}</b> · add <b>?seed=123</b> to replay a climb</div>
  </div>`;
}

function enemyPositions(enemies) {
  const living = enemies;
  if (living.length === 1 && living[0].tier === 'boss') return [880];
  if (living.length === 1) return [900];
  if (living.length === 2) return [700, 1040];
  return [590, 880, 1140];
}

function combatHtml() {
  const { run, combat } = state;
  const displayRun = { ...run, hp: combat.player.hp, gold: run.gold + combat.goldEarned };
  const centers = enemyPositions(combat.enemies);
  const enemies = combat.enemies.map((enemy, i) => {
    const width = enemy.tier === 'boss' || enemy.tier === 'elite' ? 300 : 264;
    const selected = state.selectedCard >= 0;
    return fighterHtml({
      kind: 'enemy', enemy,
      style: `left:${centers[i] - width / 2}px;animation-delay:${i * 0.7}s`,
      targetable: selected && enemy.hp > 0,
    });
  }).join('');
  const log = state.log.map((line, i) =>
    `<div class="${i < state.log.length - 2 ? 'old' : ''}">${esc(line)}</div>`).join('');
  const floorName = combat.kind === 'boss' ? 'The Hollow Crown'
    : combat.kind === 'elite' ? `Elite · Floor ${run.floor + 1}` : `Floor ${run.floor + 1} of 13`;
  const prompt = state.selectedCard >= 0
    ? `<div class="target-prompt">Choose a target — Esc to cancel</div>` : '';
  return `<div class="combat">
    ${topBarHtml(displayRun, { showMap: true })}
    <div class="turn-banner">${floorName} · Turn ${combat.turn}</div>
    ${prompt}
    <div class="combat-log">${log}</div>
    ${fighterHtml({ kind: 'player', player: combat.player })}
    ${enemies}
    ${energyHtml(combat)}
    ${pileHtml('draw', combat.drawPile.length)}
    ${pileHtml('discard', combat.discardPile.length)}
    ${handHtml(combat, state.selectedCard)}
    <button class="btn btn-gold end-turn" data-action="endturn" ${combat.over ? 'disabled' : ''}>End Turn ⏎</button>
  </div>`;
}

function draftHtml() {
  const { draft } = state;
  const cards = draft.cards.map((id) =>
    cardHtml(makeCard(id), { static: true, draft: true, action: `draft:${id}` })).join('');
  return `<div class="dim"><div class="panel" style="width:${draft.cards.length > 3 ? 980 : 820}px">
    <h2>${draft.kind === 'elite' ? 'Elite Banished!' : 'Victory!'}</h2>
    <div class="reward-line"><span style="color:#ffd97a">${iconSvg('gold', 24)} +${draft.gold} gold</span>
      <span style="color:#aef7ec">Choose a page for your deck</span></div>
    <div class="draft-row">${cards}</div>
    <div class="center-row"><button class="btn btn-ghost" data-action="skip-draft">Skip — keep the deck lean</button></div>
  </div></div>`;
}

function relicChoiceHtml() {
  const choices = state.relicChoice.choices.map((id) => {
    const relic = RELIC_BY_ID[id];
    return `<button class="shop-relic" data-action="relic:${id}">
      <div style="color:#ffd97a">${iconSvg(relic.icon, 46)}</div>
      <div class="relic-name">${esc(relic.name)}</div>
      <div class="relic-text">${esc(relic.text)}</div>
      <div class="relic-price">${relic.rarity}</div></button>`;
  }).join('');
  return `<div class="dim"><div class="panel" style="width:920px">
    <h2>${esc(state.relicChoice.title)}</h2>
    <div class="sub">Choose one relic to carry up the stacks.</div>
    <div class="shop-relics">${choices}</div>
    <div class="center-row"><button class="btn btn-ghost" data-action="skip-relic">Leave them</button></div>
  </div></div>`;
}

function restHtml() {
  const { run } = state;
  if (state.roomMode === 'upgrade') {
    const cards = run.deck.filter((c) => !c.upgraded).map((c) =>
      cardHtml(c, { static: true, draft: true, action: `upgrade:${c.uid}` })).join('');
    return `<div class="room-screen">${topBarHtml(run)}<div class="panel room-panel">
      <h2>Rewrite a Page</h2><div class="sub">Choose a card to upgrade permanently.</div>
      <div class="deck-grid">${cards || '<p>No pages left to rewrite.</p>'}</div>
      <div class="center-row"><button class="btn btn-ghost" data-action="room-back">Back</button></div>
    </div></div>`;
  }
  const healAmount = Math.floor(run.maxHp * 0.3);
  return `<div class="room-screen">${topBarHtml(run)}<div class="panel" style="width:760px">
    <div class="omen-art">${iconSvg('flame', 64)}</div>
    <h2>A Dry Alcove</h2>
    <div class="sub">A candle still burns here, impossibly. The Warden may rest — once.</div>
    <div class="choice-list">
      <button class="choice-btn" data-action="rest-heal">
        <span><span class="choice-name">Rest by the candle</span>
        <div class="choice-detail">Heal ${healAmount} HP (30% of max).</div></span>
        <span class="choice-cost">+${healAmount} HP</span></button>
      <button class="choice-btn" data-action="rest-upgrade">
        <span><span class="choice-name">Rewrite a page</span>
        <div class="choice-detail">Upgrade a card in your deck, permanently.</div></span>
        <span class="choice-cost">Upgrade</span></button>
    </div>
  </div></div>`;
}

function shopHtml() {
  const { run, shop } = state;
  if (state.roomMode === 'remove') {
    const cards = run.deck.map((c) =>
      cardHtml(c, { static: true, draft: true, action: `remove:${c.uid}` })).join('');
    return `<div class="room-screen">${topBarHtml(run)}<div class="panel room-panel">
      <h2>Tear Out a Page</h2><div class="sub">Remove one card from your deck for ${run.removePrice} gold.</div>
      <div class="deck-grid">${cards}</div>
      <div class="center-row"><button class="btn btn-ghost" data-action="room-back">Back</button></div>
    </div></div>`;
  }
  const cards = shop.cards.map((item, i) => cardHtml(makeCard(item.id), {
    static: true, draft: !item.sold, sold: item.sold,
    action: item.sold ? '' : `shop-card:${i}`,
    price: item.sold ? undefined : item.price,
  })).join('');
  const relics = shop.relics.map((item, i) => {
    const relic = RELIC_BY_ID[item.id];
    return `<button class="shop-relic" data-action="shop-relic:${i}" ${item.sold || run.gold < item.price ? 'disabled' : ''}>
      <div style="color:#ffd97a">${iconSvg(relic.icon, 38)}</div>
      <div class="relic-name">${esc(relic.name)}</div>
      <div class="relic-text">${esc(relic.text)}</div>
      <div class="relic-price">${item.sold ? 'SOLD' : `${item.price} gold`}</div></button>`;
  }).join('');
  return `<div class="room-screen">${topBarHtml(run)}<div class="panel" style="width:1060px">
    <h2>The Ink Merchant</h2>
    <div class="sub">"Pages for the climb, Warden. Everything must go — the tide is coming in."</div>
    <div class="shop-row">${cards}</div>
    <div class="shop-relics">${relics}
      <button class="shop-relic" data-action="shop-remove" ${run.gold < run.removePrice ? 'disabled' : ''}>
        <div style="color:#ff8fa3">${iconSvg('discard', 38)}</div>
        <div class="relic-name">Page Removal</div>
        <div class="relic-text">Tear one card out of your deck forever.</div>
        <div class="relic-price">${run.removePrice} gold</div></button>
    </div>
    <div class="center-row"><button class="btn btn-gold" data-action="leave-room">Leave the Merchant</button></div>
  </div></div>`;
}

function eventHtml() {
  const { run, omen } = state;
  if (state.omenOutcome) {
    return `<div class="room-screen">${topBarHtml(run)}<div class="panel" style="width:760px">
      <h2>${esc(omen.title)}</h2>
      <div class="outcome-text">${esc(state.omenOutcome)}</div>
      <div class="center-row"><button class="btn btn-gold" data-action="leave-room">Climb On</button></div>
    </div></div>`;
  }
  const choices = omen.choices.map((choice, i) => `
    <button class="choice-btn" data-action="omen:${i}">
      <span><span class="choice-name">${esc(choice.label)}</span>
      <div class="choice-detail">${esc(choice.detail)}</div></span>
      <span class="choice-cost">→</span></button>`).join('');
  return `<div class="room-screen">${topBarHtml(run)}<div class="panel" style="width:780px">
    <div class="omen-art">${iconSvg('question', 60)}</div>
    <h2>${esc(omen.title)}</h2>
    <div class="omen-body">${esc(omen.body)}</div>
    <div class="choice-list">${choices}</div>
  </div></div>`;
}

function endHtml() {
  const { run } = state;
  const summary = runSummary(run);
  const won = run.victory;
  return `<div class="end-screen">
    <div style="color:${won ? '#ffd97a' : '#ff8fa3'};filter:drop-shadow(0 0 24px ${won ? 'rgba(232,182,76,0.6)' : 'rgba(198,58,78,0.6)'})">
      ${iconSvg(won ? 'crown' : 'skull', 84)}</div>
    <div class="end-title ${won ? '' : 'defeat'}">${won ? 'THE CROWN FALLS' : 'THE STACKS CLAIM YOU'}</div>
    <div class="end-sub">${won
      ? 'Dawn breaks over the observatory for the first time in a century.'
      : 'Your pages settle into the black water, waiting for the next Warden.'}</div>
    ${summaryHtml(summary)}
    <div class="center-row">
      <button class="btn btn-gold" data-action="again">Climb Again</button>
      <button class="btn btn-ghost" data-action="title">Title Screen</button>
    </div>
    <div class="seed-line">RUN SEED <b>${formatSeed(run.seed)}</b></div>
  </div>`;
}

function overlayHtml() {
  const { overlay, run } = state;
  if (overlay === 'help') {
    return `<div class="dim"><div class="panel" style="width:900px">
      <h2>How to Play</h2>
      <div class="sub">A roguelike deckbuilder in thirteen floors.</div>
      <div class="help-cols">
        <div><h3>The Climb</h3>
          <p>Pick a glowing room on the map. <b>Combat</b> drafts new pages,
          <b>Elites</b> guard relics, <b>Rest Sites</b> heal or upgrade,
          the <b>Ink Merchant</b> sells pages, <b>Omens</b> gamble, and the
          <b>Reliquary</b> holds a relic. Every path ends at the Hollow Crown.</p>
          <h3>Combat</h3>
          <p>You draw 5 pages a turn and spend <b>Ink</b> to play them.
          <b>Ward</b> absorbs damage but fades each turn. Enemies telegraph
          their <b>intent</b> above their heads — plan around the number.</p></div>
        <div><h3>Controls</h3>
          <p>Click a card, then click its target. Keys <kbd>1</kbd>–<kbd>9</kbd>
          select cards, <kbd>Enter</kbd> ends the turn, <kbd>M</kbd> views the
          map, <kbd>D</kbd> views your deck, <kbd>Esc</kbd> cancels.</p>
          <h3>Statuses</h3>
          <p><b>Scorch</b> burns at turn's end, <b>Venom</b> at its start,
          <b>Chill</b> dulls attacks, <b>Shaken</b> weakens, <b>Exposed</b>
          amplifies damage taken, <b>Might</b> empowers. Hover any icon to read it.</p></div>
      </div>
      <div class="center-row mt"><button class="btn btn-gold" data-action="close-overlay">Understood</button></div>
    </div></div>`;
  }
  if (overlay === 'deck' || overlay === 'pile:draw' || overlay === 'pile:discard') {
    let title = 'Your Deck';
    let cards = run ? run.deck : [];
    if (overlay === 'pile:draw' && state.combat) { title = 'Draw Pile (shuffled)'; cards = state.combat.drawPile; }
    if (overlay === 'pile:discard' && state.combat) { title = 'Discard Pile'; cards = state.combat.discardPile; }
    const sorted = cards.slice().sort((a, b) => CARD_BY_ID[a.id].name.localeCompare(CARD_BY_ID[b.id].name));
    return `<div class="dim"><div class="panel room-panel" style="width:1020px">
      <h2>${title} · ${cards.length} pages</h2>
      <div class="deck-grid">${sorted.map((c) => cardHtml(c, { static: true })).join('') || '<p>Empty.</p>'}</div>
      <div class="center-row"><button class="btn btn-gold" data-action="close-overlay">Close</button></div>
    </div></div>`;
  }
  if (overlay === 'mapview' && run) {
    return `<div class="dim" style="background:rgba(4,6,18,0.82)"><div style="position:absolute;inset:0">
      ${mapHtml(run, [], false)}
      <div class="center-row" style="position:absolute;bottom:22px;left:0;right:0;z-index:9">
        <button class="btn btn-gold" data-action="close-overlay">Back to the Fight</button></div>
    </div></div>`;
  }
  return '';
}

// --------------------------------------------------------------- run flow
function startRun(seed) {
  state.run = createRun(seed);
  state.combat = null;
  state.draft = null;
  state.relicChoice = null;
  state.log = [];
  state.screen = 'map';
  sound.play('turn');
  render();
}

function enterRoom(nodeId) {
  const run = state.run;
  const node = enterNode(run, nodeId);
  state.roomMode = null;
  state.omenOutcome = null;
  sound.play('select');
  if (node.type === 'combat' || node.type === 'elite' || node.type === 'boss') {
    const species = encounterFor(run.rng.fork(`enc:${nodeId}`), node.row, node.type);
    state.combat = startCombat(run, species, node.type);
    state.selectedCard = -1;
    state.log = [];
    const names = state.combat.enemies.map((e) => e.name).join(' and ');
    logLine(node.type === 'boss' ? 'The Hollow Crown turns its empty face toward you.'
      : `${names} ${state.combat.enemies.length > 1 ? 'bar' : 'bars'} the way.`);
    state.screen = 'combat';
    render();
    drainEvents();
    if (node.type === 'boss') showBanner('The Hollow Crown', 1500);
    if (node.type === 'elite') showBanner('Elite', 1000);
  } else if (node.type === 'rest') {
    state.screen = 'rest';
    render();
  } else if (node.type === 'shop') {
    state.shop = shopStock(run);
    state.screen = 'shop';
    render();
  } else if (node.type === 'event') {
    state.omen = rollOmen(run);
    state.screen = 'event';
    render();
  } else if (node.type === 'treasure') {
    state.screen = 'map';
    state.relicChoice = {
      title: 'The Reliquary',
      choices: rollRelics(run.rng.fork(`treasure:${nodeId}`), run.relics, 3),
      after: 'map',
    };
    render();
  }
}

function afterCombat() {
  const { run, combat } = state;
  if (!combat.victory) {
    run.hp = 0;
    run.over = true;
    run.victory = false;
    sound.play('defeat');
    showBanner('Defeat', 1600);
    setTimeout(() => { state.screen = 'end'; render(); }, shotMode ? 0 : 1500);
    return;
  }
  const rewards = combatRewards(run, combat);
  const draft = settleCombat(run, combat, rewards);
  sound.play('victory');
  if (combat.kind === 'boss') {
    run.over = true;
    run.victory = true;
    showBanner('Victory', 1600);
    setTimeout(() => { state.screen = 'end'; render(); }, shotMode ? 0 : 1500);
    return;
  }
  state.draft = { cards: draft, gold: rewards.gold, kind: combat.kind };
  render();
}

function finishDraft() {
  const kind = state.draft.kind;
  state.draft = null;
  if (kind === 'elite') {
    const count = state.run.relics.includes('drownedcrown') ? 4 : 3;
    state.relicChoice = {
      title: 'The Elite\'s Hoard',
      choices: rollRelics(state.run.rng.fork(`elite:${state.run.roomsCleared}`), state.run.relics, count),
      after: 'map',
    };
    render();
    return;
  }
  state.screen = 'map';
  render();
}

function doPlayCard(index, targetUid = null) {
  const { combat } = state;
  if (!combat || state.busy) return;
  const result = playCard(combat, index, targetUid);
  if (!result.ok) {
    sound.play('error');
    logLine(result.reason + '.');
    render();
    return;
  }
  state.selectedCard = -1;
  state.run.stats.cardsPlayed += 1;
  drainEvents();
  if (combat.over) {
    state.busy = true;
    setTimeout(() => { state.busy = false; afterCombat(); }, shotMode ? 0 : 950);
  }
}

function doEndTurn() {
  const { combat } = state;
  if (!combat || combat.over || state.busy || state.draft) return;
  state.selectedCard = -1;
  sound.play('turn');
  endTurn(combat);
  drainEvents();
  if (combat.over) {
    state.busy = true;
    setTimeout(() => { state.busy = false; afterCombat(); }, shotMode ? 0 : 950);
  }
}

function selectCard(index) {
  const { combat } = state;
  if (!combat || combat.over) return;
  const entry = combat.hand[index];
  if (!entry) return;
  const check = canPlay(combat, index);
  if (!check.ok) {
    sound.play('error');
    logLine(check.reason + '.');
    render();
    return;
  }
  const def = CARD_BY_ID[entry.card.id];
  if (def.target !== 'enemy' || livingEnemies(combat).length <= 1) {
    doPlayCard(index, livingEnemies(combat)[0]?.uid);
    return;
  }
  state.selectedCard = state.selectedCard === index ? -1 : index;
  sound.play('select');
  render();
}

// ------------------------------------------------------------------ input
function handleAction(action) {
  const [verb, arg] = action.split(/:(.*)/s).filter((s) => s !== undefined && s !== '');
  const run = state.run;
  switch (verb) {
    case 'start': sound.unlock(); startRun(state.seed); break;
    case 'again': sound.unlock(); state.seed = (Math.random() * 0xffffffff) >>> 0; startRun(state.seed); break;
    case 'title': state.screen = 'title'; state.combat = null; state.draft = null; render(); break;
    case 'help': state.overlay = 'help'; render(); break;
    case 'close-overlay': state.overlay = null; render(); break;
    case 'deck': if (run) { state.overlay = 'deck'; render(); } break;
    case 'mapview': if (run) { state.overlay = 'mapview'; render(); } break;
    case 'mute': sound.unlock(); sound.toggleMute(); break;
    case 'node': enterRoom(arg); break;
    case 'card': selectCard(Number(arg)); break;
    case 'enemy':
      if (state.selectedCard >= 0) doPlayCard(state.selectedCard, Number(arg));
      break;
    case 'endturn': doEndTurn(); break;
    case 'pile': state.overlay = `pile:${arg}`; render(); break;
    case 'draft':
      run.deck.push(makeCard(arg));
      sound.play('relic');
      finishDraft();
      break;
    case 'skip-draft': finishDraft(); break;
    case 'relic':
      addRelic(run, arg);
      sound.play('relic');
      state.relicChoice = null;
      state.screen = 'map';
      render();
      break;
    case 'skip-relic':
      state.relicChoice = null;
      state.screen = 'map';
      render();
      break;
    case 'rest-heal':
      healRun(run, Math.floor(run.maxHp * 0.3));
      sound.play('heal');
      state.screen = 'map';
      render();
      break;
    case 'rest-upgrade': state.roomMode = 'upgrade'; render(); break;
    case 'upgrade': {
      const card = run.deck.find((c) => c.uid === Number(arg));
      if (card) card.upgraded = true;
      sound.play('power');
      state.roomMode = null;
      state.screen = 'map';
      render();
      break;
    }
    case 'room-back': state.roomMode = null; render(); break;
    case 'shop-card': {
      const item = state.shop.cards[Number(arg)];
      if (item && !item.sold && run.gold >= item.price) {
        run.gold -= item.price;
        item.sold = true;
        run.deck.push(makeCard(item.id));
        sound.play('gold');
        render();
      } else sound.play('error');
      break;
    }
    case 'shop-relic': {
      const item = state.shop.relics[Number(arg)];
      if (item && !item.sold && run.gold >= item.price) {
        run.gold -= item.price;
        item.sold = true;
        addRelic(run, item.id);
        sound.play('relic');
        render();
      } else sound.play('error');
      break;
    }
    case 'shop-remove': state.roomMode = 'remove'; render(); break;
    case 'remove': {
      if (run.gold >= run.removePrice) {
        run.gold -= run.removePrice;
        run.removePrice += 25;
        run.deck = run.deck.filter((c) => c.uid !== Number(arg));
        sound.play('card');
      }
      state.roomMode = null;
      render();
      break;
    }
    case 'leave-room': state.screen = 'map'; state.omenOutcome = null; render(); break;
    case 'omen': {
      const choice = state.omen.choices[Number(arg)];
      state.omenOutcome = choice.apply(run, run.rng.fork(`omen-apply:${run.currentNodeId}`));
      sound.play('power');
      render();
      break;
    }
    default: break;
  }
}

document.addEventListener('click', (event) => {
  sound.unlock();
  const target = event.target.closest('[data-action]');
  if (target) handleAction(target.dataset.action);
});

document.addEventListener('keydown', (event) => {
  sound.unlock();
  if (event.key === 'Escape') {
    if (state.overlay) { state.overlay = null; render(); }
    else if (state.selectedCard >= 0) { state.selectedCard = -1; render(); }
    return;
  }
  if (state.overlay || state.draft || state.relicChoice) return;
  if (state.screen === 'title' && (event.key === 'Enter' || event.key === ' ')) {
    startRun(state.seed);
    return;
  }
  if (state.screen !== 'combat') return;
  if (/^[1-9]$/.test(event.key)) selectCard(Number(event.key) - 1);
  else if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); doEndTurn(); }
  else if (event.key === 'm' || event.key === 'M') { state.overlay = 'mapview'; render(); }
  else if (event.key === 'd' || event.key === 'D') { state.overlay = 'deck'; render(); }
});

// Tooltips for statuses, relics, rooms and intents.
document.addEventListener('mousemove', (event) => {
  const tipEl = event.target.closest('[data-status-tip],[data-relic-tip],[data-room-tip],[data-intent-tip]');
  if (!tipEl) { tooltipEl.hidden = true; return; }
  let html = '';
  if (tipEl.dataset.statusTip) {
    const def = STATUS[tipEl.dataset.statusTip];
    html = `<b>${def.name}</b> — ${def.text}`;
  } else if (tipEl.dataset.relicTip) {
    const relic = RELIC_BY_ID[tipEl.dataset.relicTip];
    html = `<b>${esc(relic.name)}</b> (${relic.rarity}) — ${esc(relic.text)}`;
  } else if (tipEl.dataset.roomTip) {
    html = `<b>${ROOM[tipEl.dataset.roomTip].label}</b>`;
  } else if (tipEl.dataset.intentTip) {
    html = `<b>Intent: ${esc(tipEl.dataset.intentTip)}</b> — this is what the enemy will do next turn.`;
  }
  tooltipEl.innerHTML = html;
  tooltipEl.hidden = false;
  const stageRect = stage.getBoundingClientRect();
  const scale = stageRect.width / 1280;
  const x = (event.clientX - stageRect.left) / scale;
  const y = (event.clientY - stageRect.top) / scale;
  tooltipEl.style.left = `${Math.min(980, x + 18)}px`;
  tooltipEl.style.top = `${Math.max(60, y - 10)}px`;
});

// ------------------------------------------------- deterministic shot staging
function walkToFloor(run, targetRow) {
  let guard = 0;
  while (run.floor < targetRow && guard++ < 40) {
    const options = availableNodes(run).slice()
      .sort((a, b) => Math.abs(a.x - 0.5) - Math.abs(b.x - 0.5));
    if (!options.length) break;
    enterNode(run, options[0].id);
    run.roomsCleared += 1;
  }
}

function stagedRun() {
  const run = createRun(7);
  walkToFloor(run, 4);
  run.relics = ['brasskey', 'emberquill', 'tidepearl'];
  run.gold = 147;
  run.hp = 54;
  run.deck.push(makeCard('quillstorm'), makeCard('bulwark'), makeCard('cinderscript', true), makeCard('foresight'));
  return run;
}

function stageCoverCombat(run) {
  const combat = startCombat(run, ['gargoyle', 'wraith'], 'combat');
  combat.turn = 3;
  combat.player.ward = 9;
  combat.player.statuses = { might: 1 };
  const [gargoyle, wraith] = combat.enemies;
  gargoyle.maxHp = 58; gargoyle.hp = 41; gargoyle.ward = 6;
  gargoyle.statuses = { scorch: 4, exposed: 2 };
  gargoyle.move = ENEMY_BY_ID.gargoyle.moves.find((m) => m.id === 'toll');
  gargoyle.intent = intentOf(gargoyle.move, gargoyle);
  wraith.maxHp = 34; wraith.hp = 27;
  wraith.statuses = { shaken: 1 };
  wraith.move = ENEMY_BY_ID.wraith.moves.find((m) => m.id === 'claw');
  wraith.intent = intentOf(wraith.move, wraith);
  combat.hand = ['crownfall', 'quillstorm', 'bulwark', 'cinderscript', 'foresight']
    .map((id, i) => ({ card: makeCard(id, id === 'cinderscript'), free: false }));
  combat.drawPile = Array.from({ length: 9 }, (_, i) => makeCard(i % 2 ? 'ward' : 'strike'));
  combat.discardPile = Array.from({ length: 4 }, () => makeCard('strike'));
  combat.energy = 3;
  combat.maxEnergy = 3;
  combat.events = [];
  return combat;
}

function stageShot(name) {
  if (name === 'map') {
    state.run = stagedRun();
    state.screen = 'map';
    render();
    return;
  }
  if (name === 'boss') {
    const run = createRun(7);
    walkToFloor(run, 12);
    run.relics = ['brasskey', 'inkstone', 'emberquill', 'wardenseal'];
    run.gold = 203;
    run.hp = 38;
    run.deck.push(makeCard('finaledition'), makeCard('fortress'), makeCard('needlework', true), makeCard('ghostform'), makeCard('echo'));
    const combat = startCombat(run, ['crown'], 'boss');
    combat.turn = 6;
    combat.player.ward = 7;
    combat.player.statuses = { might: 1, thorns: 3 };
    const crown = combat.enemies[0];
    crown.hp = 128;
    crown.phase = 2;
    crown.ward = 12;
    crown.statuses = { might: 2, scorch: 6, exposed: 2 };
    crown.move = ENEMY_BY_ID.crown.moves.find((m) => m.id === 'decree');
    crown.intent = intentOf(crown.move, crown);
    combat.hand = ['finaledition', 'fortress', 'needlework', 'ghostform', 'echo']
      .map((id) => ({ card: makeCard(id, id === 'needlework'), free: false }));
    combat.drawPile = Array.from({ length: 11 }, (_, i) => makeCard(i % 2 ? 'ward' : 'strike'));
    combat.discardPile = Array.from({ length: 6 }, () => makeCard('ward'));
    combat.energy = 3;
    combat.maxEnergy = 4;
    combat.events = [];
    state.run = run;
    state.combat = combat;
    state.log = ['The Hollow Crown cracks — phase two!', 'Drowned Decree!'];
    state.screen = 'combat';
    render();
    return;
  }
  // cover + draft share the staged mid-combat frame
  const run = stagedRun();
  state.run = run;
  state.combat = stageCoverCombat(run);
  state.log = ['Bell Gargoyle and Ink Wraith bar the way.', 'Cinder Script sets the Gargoyle smouldering.'];
  state.screen = 'combat';
  if (name === 'draft') {
    state.draft = { cards: ['crownfall', 'moonfall', 'tidecut'], gold: 38, kind: 'combat' };
  }
  render();
}

if (shotMode) stageShot(shotMode);
else render();

// Headless playtest hooks (also handy in devtools).
window.__gloam = {
  state,
  startRun,
  enterRoom,
  selectCard,
  doPlayCard,
  doEndTurn,
  handleAction,
};
