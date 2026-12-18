// Emberfall Codex — battle engine: turns, mana, combat, statuses, combos and the rival AI.
// Pure state transitions; render.js draws whatever this module produces.

import { CARD_BY_ID, buildDeck24, factionAdvantage } from './cards.js';
import { seededRng } from './rivals.js';

export const BOARD_LIMIT = 5;
export const HAND_LIMIT = 8;
export const MANA_CAP = 10;

let nextUid = 1;

function makeHero(name, faction, hp, deckCards) {
  return {
    name, faction, hp, maxHp: hp, armor: 0, mana: 0, manaMax: 0, fatigue: 0,
    deck: deckCards.slice(), hand: [], board: [], playedThisTurn: [],
  };
}

function shuffle(cards, rng) {
  const deck = cards.slice();
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

export function createBattle({ playerFaction, rival, seed, playerHp = 30, rivalHpBonus = 0, skill = 0.6 }) {
  const rng = seededRng(seed);
  const player = makeHero('You, Codex Duelist', playerFaction, playerHp, shuffle(buildDeck24(playerFaction, rng), rng));
  const foe = makeHero(rival.name, rival.faction, rival.hp + rivalHpBonus, shuffle(buildDeck24(rival.faction, rng), rng));
  const state = {
    rng, skill, turn: 0, active: 'player', over: null, log: [], floaters: [],
    sides: { player, rival: foe }, rival, stats: { played: 0, kills: 0, damageDealt: 0, combos: 0 },
  };
  drawCards(state, 'player', 4);
  drawCards(state, 'rival', 4);
  log(state, `⚔ ${rival.name} — ${rival.title}`, 'gold');
  log(state, `“${rival.taunt}”`);
  startTurn(state, 'player');
  return state;
}

export function log(state, text, cls = '') {
  state.log.push({ text, cls });
  if (state.log.length > 60) state.log.shift();
}

function floater(state, side, uid, text, color) {
  state.floaters.push({ side, uid, text, color });
}

export function drawCards(state, side, count) {
  const hero = state.sides[side];
  for (let i = 0; i < count; i++) {
    if (hero.deck.length === 0) {
      hero.fatigue += 1;
      damageHero(state, side, hero.fatigue, 'fatigue');
      log(state, `${hero.name} is out of cards — fatigue ${hero.fatigue}!`, 'bad');
      continue;
    }
    const card = hero.deck.pop();
    if (hero.hand.length >= HAND_LIMIT) {
      log(state, `${card.name} burned away — hand full.`, 'bad');
    } else {
      hero.hand.push(card);
    }
  }
}

export function startTurn(state, side) {
  const hero = state.sides[side];
  if (side === 'player') state.turn += 1;
  state.active = side;
  hero.manaMax = Math.min(MANA_CAP, hero.manaMax + 1);
  hero.mana = hero.manaMax;
  hero.playedThisTurn = [];
  // Status ticks: burning creatures smoulder, frozen ones thaw but cannot attack.
  for (const minion of hero.board.slice()) {
    if (minion.burning > 0) {
      minion.burning -= 1;
      damageMinion(state, side, minion, 2, 'burn');
      log(state, `🔥 ${minion.card.name} burns for 2.`, side === 'player' ? 'bad' : 'good');
    }
    if (minion.frozen) {
      minion.frozen = false;
      minion.exhausted = true;
      log(state, `❄ ${minion.card.name} thaws, too stiff to attack.`);
    } else {
      minion.exhausted = false;
    }
  }
  if (state.turn > 1 || side === 'rival') drawCards(state, side, 1);
  checkGameOver(state);
}

export function endTurn(state) {
  const next = state.active === 'player' ? 'rival' : 'player';
  startTurn(state, next);
  return next;
}

function summonMinion(state, side, card) {
  const hero = state.sides[side];
  if (hero.board.length >= BOARD_LIMIT) return null;
  const minion = {
    uid: nextUid++, card, atk: card.attack, hp: card.health, maxHp: card.health,
    exhausted: card.keyword !== 'swift', frozen: false, burning: 0,
    shieldUp: card.keyword === 'shield',
  };
  hero.board.push(minion);
  return minion;
}

export function damageHero(state, side, amount, source = '') {
  const hero = state.sides[side];
  const absorbed = Math.min(hero.armor, amount);
  hero.armor -= absorbed;
  hero.hp -= amount - absorbed;
  floater(state, side, 'hero', `-${amount}`, '#ff8a7a');
  if (source !== 'fatigue' && side === 'rival') state.stats.damageDealt += amount;
  checkGameOver(state);
  return amount - absorbed;
}

export function damageMinion(state, side, minion, amount, source = '') {
  if (minion.shieldUp && amount > 0) {
    minion.shieldUp = false;
    floater(state, side, minion.uid, 'AEGIS', '#bfe6ff');
    log(state, `✧ ${minion.card.name}'s Aegis absorbs the blow.`);
    return 0;
  }
  minion.hp -= amount;
  floater(state, side, minion.uid, `-${amount}`, '#ffb347');
  if (minion.hp <= 0) killMinion(state, side, minion);
  return amount;
}

function killMinion(state, side, minion) {
  const hero = state.sides[side];
  hero.board = hero.board.filter((m) => m.uid !== minion.uid);
  floater(state, side, minion.uid, '💀', '#ffffff');
  log(state, `💀 ${minion.card.name} is destroyed.`, side === 'rival' ? 'good' : 'bad');
  if (side === 'rival') state.stats.kills += 1;
}

function healHero(state, side, amount) {
  const hero = state.sides[side];
  const healed = Math.min(amount, hero.maxHp - hero.hp);
  hero.hp += healed;
  if (healed > 0) floater(state, side, 'hero', `+${healed}`, '#9fe8a8');
  return healed;
}

// Resolve a card effect. target is {side, uid} ('hero' uid for a hero) or null.
export function resolveEffect(state, side, card, target) {
  const foe = side === 'player' ? 'rival' : 'player';
  const hero = state.sides[side];
  const enemy = state.sides[foe];
  const n = card.effectAmount;
  switch (card.effectKind) {
    case 'damage': case 'freeze': {
      if (!target) break;
      if (target.uid === 'hero') damageHero(state, target.side, n);
      else {
        const minion = state.sides[target.side].board.find((m) => m.uid === target.uid);
        if (minion) {
          if (card.effectKind === 'freeze') { minion.frozen = true; log(state, `❄ ${minion.card.name} is frozen solid.`); }
          damageMinion(state, target.side, minion, n);
        }
      }
      break;
    }
    case 'damageAll':
      for (const minion of enemy.board.slice()) damageMinion(state, foe, minion, n);
      break;
    case 'freezeAll':
      for (const minion of enemy.board) minion.frozen = true;
      log(state, `❄ ${enemy.name}'s whole board freezes!`);
      break;
    case 'heal': healHero(state, side, n); break;
    case 'healAll':
      healHero(state, side, n);
      for (const minion of hero.board) minion.hp = Math.min(minion.maxHp, minion.hp + n);
      break;
    case 'draw': drawCards(state, side, n); break;
    case 'armor':
      hero.armor += n;
      floater(state, side, 'hero', `🛡+${n}`, '#9fd8ff');
      break;
    case 'buff':
      for (const minion of hero.board) { minion.atk += n; minion.hp += n; minion.maxHp += n; }
      log(state, `🚩 ${hero.name}'s creatures gain +${n}/+${n}.`, 'gold');
      break;
    case 'summon': {
      let summoned = 0;
      for (let i = 0; i < n; i++) {
        if (summonMinion(state, side, WISP_CARD)) summoned += 1;
      }
      if (summoned) log(state, `✦ ${summoned} Codex Wisp${summoned > 1 ? 's' : ''} materialise${summoned > 1 ? '' : 's'}.`);
      break;
    }
    case 'chain': {
      // Chain lightning: full damage to a random enemy creature (or hero), then jumps twice, fading.
      let amount = n;
      const hit = new Set();
      for (let jump = 0; jump < 3 && amount > 0; jump++) {
        const candidates = enemy.board.filter((m) => !hit.has(m.uid));
        if (candidates.length === 0) { damageHero(state, foe, amount); break; }
        const victim = candidates[Math.floor(state.rng() * candidates.length)];
        hit.add(victim.uid);
        log(state, `⚡ Lightning arcs into ${victim.card.name} for ${amount}.`);
        damageMinion(state, foe, victim, amount);
        amount -= 1;
      }
      break;
    }
    default: break;
  }
  checkGameOver(state);
}

const WISP_CARD = {
  id: 'wisp', name: 'Codex Wisp', faction: 'neutral', cost: 0, attack: 2, health: 2,
  keyword: null, effectKind: null, effectAmount: 0, glyph: '✦', rarity: 'common', type: 'creature',
};

export function canPlay(state, side, card) {
  const hero = state.sides[side];
  if (state.over || state.active !== side) return false;
  if (card.cost > hero.mana) return false;
  if (card.type === 'creature' && hero.board.length >= BOARD_LIMIT) return false;
  return true;
}

export function playCard(state, side, handIndex, target = null) {
  const hero = state.sides[side];
  const card = hero.hand[handIndex];
  if (!card || !canPlay(state, side, card)) return false;
  hero.hand.splice(handIndex, 1);
  hero.mana -= card.cost;
  log(state, `${side === 'player' ? '▶ You play' : `▶ ${hero.name} plays`} ${card.glyph} ${card.name} (${card.cost}◆).`,
    side === 'player' ? 'good' : 'bad');
  if (side === 'player') state.stats.played += 1;
  if (card.type === 'creature') summonMinion(state, side, card);
  if (card.effectKind) resolveEffect(state, side, card, target);
  // Codex Combo: second card of the same faction in a turn grants armor, third draws.
  const sameFaction = hero.playedThisTurn.filter((f) => f === card.faction).length;
  hero.playedThisTurn.push(card.faction);
  if (sameFaction === 1) {
    hero.armor += 2;
    if (side === 'player') state.stats.combos += 1;
    log(state, `✦ CODEX COMBO! ${hero.name} gains 2 armor.`, 'gold');
    floater(state, side, 'hero', 'COMBO 🛡+2', '#ffd166');
  } else if (sameFaction === 2) {
    drawCards(state, side, 1);
    log(state, `✦ TRIPLE COMBO! ${hero.name} draws a card.`, 'gold');
  }
  checkGameOver(state);
  return true;
}

export function legalAttackTargets(state, side) {
  const foe = side === 'player' ? 'rival' : 'player';
  const guards = state.sides[foe].board.filter((m) => m.card.keyword === 'guard');
  if (guards.length > 0) return guards.map((m) => ({ side: foe, uid: m.uid }));
  return [{ side: foe, uid: 'hero' }, ...state.sides[foe].board.map((m) => ({ side: foe, uid: m.uid }))];
}

export function attack(state, side, attackerUid, target) {
  const foe = side === 'player' ? 'rival' : 'player';
  const attacker = state.sides[side].board.find((m) => m.uid === attackerUid);
  if (!attacker || attacker.exhausted || attacker.atk <= 0 || state.over) return false;
  if (!legalAttackTargets(state, side).some((t) => t.uid === target.uid)) return false;
  attacker.exhausted = true;
  const advantage = factionAdvantage(attacker.card.faction, target.uid === 'hero'
    ? state.sides[foe].faction
    : state.sides[foe].board.find((m) => m.uid === target.uid)?.card.faction);
  const bonus = advantage ? 2 : 0;
  if (advantage) log(state, `⚖ Faction advantage! ${attacker.card.name} deals +2.`, 'gold');
  if (target.uid === 'hero') {
    log(state, `⚔ ${attacker.card.name} strikes ${state.sides[foe].name} for ${attacker.atk + bonus}.`,
      side === 'player' ? 'good' : 'bad');
    damageHero(state, foe, attacker.atk + bonus);
    if (attacker.card.keyword === 'burn') { /* heroes do not burn; the hit still lands */ }
    if (attacker.card.keyword === 'drain') healHero(state, side, attacker.atk + bonus);
  } else {
    const defender = state.sides[foe].board.find((m) => m.uid === target.uid);
    log(state, `⚔ ${attacker.card.name} attacks ${defender.card.name}.`);
    const dealt = damageMinion(state, foe, defender, attacker.atk + bonus);
    if (dealt > 0) {
      if (attacker.card.keyword === 'venom' && defender.hp > 0) killMinion(state, foe, defender);
      if (attacker.card.keyword === 'burn' && defender.hp > 0) defender.burning += 1;
      if (attacker.card.keyword === 'frost' && defender.hp > 0) defender.frozen = true;
      if (attacker.card.keyword === 'drain') healHero(state, side, dealt);
    }
    if (state.sides[foe].board.includes(defender)) {
      damageMinion(state, side, attacker, defender.atk);
    }
    if (defender.card.keyword === 'thorns' && attacker.hp > 0) {
      log(state, `🌵 Thorns sting ${attacker.card.name} for 2.`);
      damageMinion(state, side, attacker, 2);
    }
  }
  checkGameOver(state);
  return true;
}

export function checkGameOver(state) {
  if (state.over) return state.over;
  if (state.sides.rival.hp <= 0) state.over = 'player';
  else if (state.sides.player.hp <= 0) state.over = 'rival';
  if (state.over) {
    log(state, state.over === 'player' ? '🏆 Victory! The Codex turns a page.' : '💀 Defeat. The Codex closes… for now.', 'gold');
  }
  return state.over;
}

// ---- Rival AI: greedy mana curve, threat-aware removal, trade-or-face attacks.
// Skill scales how often it picks the best line instead of a random legal one.
export function* aiTakeTurn(state) {
  const side = 'rival';
  const hero = state.sides[side];
  const foe = state.sides.player;
  const smart = () => state.rng() < state.skill;

  // Play cards: highest cost first, removal aimed at the biggest threat (or lethal face).
  let guard = 0;
  while (!state.over && guard++ < 12) {
    const playable = hero.hand
      .map((card, index) => ({ card, index }))
      .filter(({ card }) => canPlay(state, side, card));
    if (playable.length === 0) break;
    playable.sort((a, b) => b.card.cost - a.card.cost);
    const pick = smart() ? playable[0] : playable[Math.floor(state.rng() * playable.length)];
    let target = null;
    if (pick.card.effectKind === 'damage' || pick.card.effectKind === 'freeze') {
      const threats = foe.board.slice().sort((a, b) => b.atk - a.atk);
      const lethal = pick.card.effectKind === 'damage' && pick.card.effectAmount >= foe.hp + foe.armor;
      if (lethal && smart()) target = { side: 'player', uid: 'hero' };
      else if (threats.length > 0) target = { side: 'player', uid: threats[0].uid };
      else target = { side: 'player', uid: 'hero' };
    }
    if (pick.card.type === 'spell' && pick.card.effectKind === 'damageAll' && foe.board.length === 0 && smart()) break;
    playCard(state, side, pick.index, target);
    yield `plays ${pick.card.name}`;
  }

  // Attacks: take winning trades and venom kills, respect guards, otherwise go face.
  guard = 0;
  while (!state.over && guard++ < 10) {
    const ready = hero.board.filter((m) => !m.exhausted && m.atk > 0);
    if (ready.length === 0) break;
    const attacker = ready[0];
    const targets = legalAttackTargets(state, side);
    let chosen = null;
    if (smart()) {
      const minionTargets = targets.filter((t) => t.uid !== 'hero')
        .map((t) => foe.board.find((m) => m.uid === t.uid));
      const winningTrade = minionTargets.find((d) =>
        (attacker.atk >= d.hp && attacker.hp > d.atk) || attacker.card.keyword === 'venom');
      const mustTrade = minionTargets.length > 0 && !targets.some((t) => t.uid === 'hero');
      if (winningTrade) chosen = { side: 'player', uid: winningTrade.uid };
      else if (mustTrade) chosen = { side: 'player', uid: minionTargets.sort((a, b) => a.hp - b.hp)[0].uid };
      else chosen = { side: 'player', uid: 'hero' };
    } else {
      chosen = targets[Math.floor(state.rng() * targets.length)];
    }
    attack(state, side, attacker.uid, chosen);
    yield `${attacker.card.name} attacks`;
  }
}

export function cardFromId(id) {
  return CARD_BY_ID[id];
}
