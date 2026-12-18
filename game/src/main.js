// Emberfall Codex — boot, screen flow, mouse + keyboard input, AI pacing, save data,
// and deterministic ?shot= staging so screenshots are real renders of this exact code.

import { CARD_BY_ID, CARD_POOL_96, cardNeedsTarget } from './cards.js';
import { DIFFICULTIES, RIVALS_12, dailySeed, seededRng } from './rivals.js';
import { aiTakeTurn, attack, canPlay, createBattle, endTurn, legalAttackTargets, playCard } from './engine.js';
import {
  renderBattleTable, renderCampaignScreen, renderCodexScreen, renderEndScreen, renderHelpScreen, renderTitleScreen,
} from './render.js';
import { isMuted, sfx, startAmbience, toggleMute } from './audio.js';

const stage = document.getElementById('stage');
const statusLine = document.getElementById('status');
const params = new URLSearchParams(location.search);

const save = loadSave();
let screen = 'title';
let selectedFaction = save.faction || 'ember';
let codexFilter = 'ember';
let battle = null;
let battleMeta = null; // {mode, rivalIndex, rung, seed}
let ui = freshUi();

function freshUi() {
  return { selectedHand: null, attackerUid: null, legalTargets: [], hint: null, banner: null, shakeUid: null, dealtIndex: null };
}

function loadSave() {
  const fallback = { campaign: 0, wins: 0, losses: 0, bestRung: 0, dailyStreak: 0, lastDailyWin: '', customDeck: [], faction: 'ember', muted: false };
  try {
    return { ...fallback, ...JSON.parse(localStorage.getItem('emberfall-codex') || '{}') };
  } catch { return fallback; }
}

function persist() {
  save.faction = selectedFaction;
  save.muted = isMuted();
  try { localStorage.setItem('emberfall-codex', JSON.stringify(save)); } catch { /* private mode */ }
}

function fitStage() {
  const scale = Math.min(innerWidth / 1280, innerHeight / 720);
  stage.style.transform = `translate(-50%, -50%) scale(${scale})`;
}
addEventListener('resize', fitStage);
fitStage();

function draw() {
  if (screen === 'title') stage.innerHTML = renderTitleScreen(save, selectedFaction);
  else if (screen === 'campaign') stage.innerHTML = renderCampaignScreen(save, selectedFaction);
  else if (screen === 'codex') stage.innerHTML = renderCodexScreen(save, codexFilter);
  else if (screen === 'help') stage.innerHTML = renderHelpScreen();
  else if (screen === 'battle') stage.innerHTML = renderBattleTable(battle, { ...ui, modeLabel: battleMeta.label });
  else if (screen === 'end') stage.innerHTML = renderEndScreen(battle, endUi());
  statusLine.textContent = `Emberfall Codex — ${screen} screen`;
}

function endUi() {
  const rng = seededRng(battleMeta.seed * 7 + battle.turn);
  const rewards = [];
  const pool = CARD_POOL_96.filter((c) => c.rarity === 'epic' || c.rarity === 'legendary');
  while (rewards.length < 3) {
    const card = pool[Math.floor(rng() * pool.length)];
    if (!rewards.includes(card)) rewards.push(card);
  }
  let nextLabel = null;
  let progressNote = '';
  if (battle.over === 'player' && battleMeta.mode === 'campaign' && battleMeta.rivalIndex < 11) {
    nextLabel = `Next Chapter: ${RIVALS_12[battleMeta.rivalIndex + 1].name} →`;
    progressNote = `Chapter ${battleMeta.rivalIndex + 2} unlocked.`;
  }
  if (battle.over === 'player' && battleMeta.mode === 'ladder') {
    nextLabel = `Climb to Rung ${battleMeta.rung + 1} →`;
    progressNote = `You carry ${Math.max(1, battle.sides.player.hp)}♥ up the ladder.`;
  }
  return { rewardCards: rewards, nextLabel, progressNote };
}

function startBattle(meta) {
  battleMeta = meta;
  const difficulty = DIFFICULTIES[1];
  battle = createBattle({
    playerFaction: selectedFaction,
    rival: meta.rival,
    seed: meta.seed,
    playerHp: meta.playerHp ?? 30,
    rivalHpBonus: (meta.rivalHpBonus ?? 0) + difficulty.rivalHpBonus,
    skill: Math.min(0.98, meta.rival.skill * difficulty.skillScale + (meta.skillBonus ?? 0)),
  });
  if (save.customDeck.length === 24) {
    const rng = seededRng(meta.seed ^ 0x9e37);
    const deck = save.customDeck.map((id) => CARD_BY_ID[id]).filter(Boolean);
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    battle.sides.player.deck = deck;
    battle.sides.player.hand = deck.splice(deck.length - 4, 4);
    battle.log.push({ text: '✦ Your custom 24-card Codex deck is shuffled and ready.', cls: 'gold' });
  }
  ui = freshUi();
  ui.banner = '⚔ DUEL! ⚔';
  screen = 'battle';
  draw();
  sfx.deal();
  setTimeout(() => { ui.banner = null; if (screen === 'battle') draw(); }, 1300);
}

function startMode(mode) {
  sfx.click();
  startAmbience();
  if (mode === 'campaign') { screen = 'campaign'; draw(); return; }
  if (mode === 'ladder') {
    const rung = 1;
    startBattle({
      mode, rung, rivalIndex: 0, rival: RIVALS_12[0], seed: (Date.now() % 100000) + rung,
      label: `♾️ Endless Ladder · Rung ${rung}`,
    });
    return;
  }
  if (mode === 'daily') {
    const seed = dailySeed();
    const rivalIndex = seed % 12;
    startBattle({
      mode, rivalIndex, rival: RIVALS_12[rivalIndex], seed,
      label: `🌅 Daily Seed ${seed} · same duel for everyone`,
    });
  }
}

function finishBattleIfOver() {
  if (!battle.over) return false;
  const won = battle.over === 'player';
  if (won) { save.wins += 1; sfx.victory(); } else { save.losses += 1; sfx.defeat(); }
  if (won && battleMeta.mode === 'campaign') {
    save.campaign = Math.max(save.campaign, Math.min(12, battleMeta.rivalIndex + 1));
  }
  if (battleMeta.mode === 'ladder') save.bestRung = Math.max(save.bestRung, battleMeta.rung);
  if (won && battleMeta.mode === 'daily') {
    const today = String(dailySeed());
    if (save.lastDailyWin !== today) { save.dailyStreak += 1; save.lastDailyWin = today; }
  }
  persist();
  setTimeout(() => { screen = 'end'; draw(); }, 900);
  return true;
}

async function runRivalTurn() {
  ui = freshUi();
  ui.banner = `${battle.rival.face} RIVAL TURN`;
  draw();
  await wait(850);
  ui.banner = null;
  for (const _action of aiTakeTurn(battle)) {
    draw();
    sfx.attack();
    await wait(720);
    if (battle.over) break;
  }
  if (finishBattleIfOver()) { draw(); return; }
  endTurn(battle);
  ui.banner = '⚔ YOUR TURN';
  ui.dealtIndex = battle.sides.player.hand.length - 1;
  draw();
  sfx.turn();
  await wait(800);
  ui.banner = null;
  ui.dealtIndex = null;
  draw();
}

function wait(ms) { return new Promise((resolve) => setTimeout(resolve, ms)); }

function tryPlayHand(index) {
  if (!battle || battle.active !== 'player' || battle.over) return;
  const card = battle.sides.player.hand[index];
  if (!card) return;
  if (!canPlay(battle, 'player', card)) {
    ui.hint = card.cost > battle.sides.player.mana
      ? `Not enough mana — ${card.name} costs ${card.cost}◆, you have ${battle.sides.player.mana}◆.`
      : 'Your board is full (5 creatures).';
    sfx.hurt();
    draw();
    return;
  }
  if (cardNeedsTarget(card)) {
    ui.selectedHand = index;
    ui.attackerUid = null;
    const foe = battle.sides.rival;
    ui.legalTargets = card.effectKind === 'freeze'
      ? foe.board.map((m) => ({ side: 'rival', uid: m.uid }))
      : [{ side: 'rival', uid: 'hero' }, ...foe.board.map((m) => ({ side: 'rival', uid: m.uid }))];
    if (ui.legalTargets.length === 0) { ui.hint = 'No legal target for that spell.'; ui.selectedHand = null; }
    else ui.hint = `🎯 Choose a target for ${card.glyph} ${card.name} (Esc to cancel).`;
    draw();
    return;
  }
  const before = battle.log.length;
  if (playCard(battle, 'player', index)) {
    afterPlayerAction(card, before);
  }
}

function afterPlayerAction(card, logBefore) {
  ui = freshUi();
  if (card.type === 'spell') sfx.spell(); else sfx.play();
  if (battle.log.slice(logBefore).some((l) => l.text.includes('COMBO'))) sfx.combo();
  draw();
  finishBattleIfOver();
}

function clickTarget(side, uid) {
  if (ui.selectedHand !== null) {
    const card = battle.sides.player.hand[ui.selectedHand];
    const before = battle.log.length;
    if (playCard(battle, 'player', ui.selectedHand, { side, uid })) afterPlayerAction(card, before);
    return;
  }
  if (ui.attackerUid !== null) {
    const attackerUid = ui.attackerUid;
    ui = freshUi();
    ui.shakeUid = uid === 'hero' ? null : uid;
    if (attack(battle, 'player', attackerUid, { side, uid })) sfx.attack();
    draw();
    setTimeout(() => { ui.shakeUid = null; if (screen === 'battle') draw(); }, 340);
    finishBattleIfOver();
  }
}

stage.addEventListener('click', (event) => {
  const el = event.target.closest('[data-action], [data-hand], [data-minion], [data-target-hero]');
  if (!el) return;
  startAmbience();
  if (el.dataset.hand !== undefined && screen === 'battle') { tryPlayHand(Number(el.dataset.hand)); return; }
  if (el.dataset.minion && screen === 'battle') {
    const side = el.dataset.minion;
    const uid = Number(el.dataset.uid);
    if (side === 'rival' && (ui.selectedHand !== null || ui.attackerUid !== null)) { clickTarget('rival', uid); return; }
    if (side === 'player' && battle.active === 'player' && !battle.over) {
      const minion = battle.sides.player.board.find((m) => m.uid === uid);
      if (minion && !minion.exhausted && minion.atk > 0) {
        ui.attackerUid = uid;
        ui.selectedHand = null;
        ui.legalTargets = legalAttackTargets(battle, 'player');
        const guards = battle.sides.rival.board.some((m) => m.card.keyword === 'guard');
        ui.hint = `⚔ ${minion.card.name} ready — click ${guards ? 'a 🛡 Guard creature' : 'an enemy creature or the rival hero'} to attack.`;
        sfx.click();
        draw();
      } else if (minion) {
        ui.hint = minion.frozen ? `❄ ${minion.card.name} is frozen.` : `${minion.card.name} is exhausted this turn.`;
        draw();
      }
    }
    return;
  }
  if (el.dataset.targetHero && screen === 'battle') {
    if (ui.selectedHand !== null || ui.attackerUid !== null) clickTarget('rival', 'hero');
    return;
  }
  const action = el.dataset.action;
  const id = el.dataset.id;
  if (action === 'faction') { selectedFaction = id; persist(); sfx.click(); draw(); }
  else if (action === 'mode') startMode(id);
  else if (action === 'rival') {
    const rivalIndex = Number(id);
    startBattle({
      mode: 'campaign', rivalIndex, rival: RIVALS_12[rivalIndex],
      seed: (Date.now() % 100000) + rivalIndex * 131,
      label: `📖 Chapter ${rivalIndex + 1}/12`,
    });
  } else if (action === 'title') { screen = 'title'; battle = null; sfx.click(); draw(); }
  else if (action === 'codex') { screen = 'codex'; sfx.click(); draw(); }
  else if (action === 'help') { screen = 'help'; sfx.click(); draw(); }
  else if (action === 'codex-filter') { codexFilter = id; sfx.click(); draw(); }
  else if (action === 'codex-card') {
    const copies = save.customDeck.filter((x) => x === id).length;
    if (copies >= 2 || save.customDeck.length >= 24) {
      save.customDeck = save.customDeck.filter((x) => x !== id);
    } else save.customDeck.push(id);
    persist(); sfx.click(); draw();
  } else if (action === 'codex-clear') { save.customDeck = []; persist(); draw(); }
  else if (action === 'mute') { toggleMute(); persist(); draw(); }
  else if (action === 'end-turn' && battle?.active === 'player' && !battle.over) {
    endTurn(battle);
    draw();
    runRivalTurn();
  } else if (action === 'concede' && battle && !battle.over) {
    battle.sides.player.hp = 0;
    battle.over = 'rival';
    battle.log.push({ text: '🏳 You concede the duel.', cls: 'bad' });
    draw();
    finishBattleIfOver();
  } else if (action === 'rematch') {
    startBattle({ ...battleMeta, seed: battleMeta.seed + 1, playerHp: battleMeta.mode === 'ladder' ? 30 : battleMeta.playerHp });
  } else if (action === 'next') {
    if (battleMeta.mode === 'campaign') {
      const rivalIndex = battleMeta.rivalIndex + 1;
      startBattle({
        mode: 'campaign', rivalIndex, rival: RIVALS_12[rivalIndex],
        seed: (Date.now() % 100000) + rivalIndex * 131,
        label: `📖 Chapter ${rivalIndex + 1}/12`,
      });
    } else if (battleMeta.mode === 'ladder') {
      const rung = battleMeta.rung + 1;
      const rivalIndex = (rung - 1) % 12;
      startBattle({
        mode: 'ladder', rung, rivalIndex, rival: RIVALS_12[rivalIndex],
        seed: (Date.now() % 100000) + rung * 977,
        playerHp: Math.max(8, battle.sides.player.hp),
        rivalHpBonus: (rung - 1) * 2, skillBonus: Math.min(0.3, (rung - 1) * 0.03),
        label: `♾️ Endless Ladder · Rung ${rung}`,
      });
    }
  }
});

addEventListener('keydown', (event) => {
  if (screen === 'battle' && battle) {
    if (event.key >= '1' && event.key <= '8') tryPlayHand(Number(event.key) - 1);
    else if (event.key === ' ' && battle.active === 'player' && !battle.over) {
      event.preventDefault();
      endTurn(battle);
      draw();
      runRivalTurn();
    } else if (event.key === 'Escape') { ui = freshUi(); draw(); }
  } else if (event.key === 'c' || event.key === 'C') { screen = 'codex'; draw(); }
  else if (event.key === 'h' || event.key === 'H') { screen = 'help'; draw(); }
  else if (event.key === 'm' || event.key === 'M') { toggleMute(); persist(); draw(); }
  else if (event.key === 'Escape') { screen = 'title'; draw(); }
});

// ---- Screenshot staging: ?shot=title|battle|victory|defeat|codex|campaign&seed=N ----
// Builds a rich, legal mid-duel position through the same state the engine produces.
function stageShot(kind, seed) {
  if (kind === 'codex') { screen = 'codex'; codexFilter = 'storm'; draw(); return; }
  if (kind === 'campaign') { save.campaign = Math.max(save.campaign, 5); screen = 'campaign'; draw(); return; }
  if (kind === 'title') { save.campaign = Math.max(save.campaign, 5); save.wins = Math.max(save.wins, 23); save.bestRung = Math.max(save.bestRung, 7); screen = 'title'; draw(); return; }
  selectedFaction = 'storm';
  const rival = RIVALS_12[7]; // Mother Magma, Ember Court
  battleMeta = { mode: 'campaign', rivalIndex: 7, rival, seed, label: '📖 Chapter 8/12' };
  battle = createBattle({ playerFaction: 'storm', rival, seed, skill: rival.skill });
  const P = battle.sides.player;
  const R = battle.sides.rival;
  const minion = (id, atk, hp, extra = {}) => {
    const card = CARD_BY_ID[id];
    return { uid: 9000 + minion.seq++, card, atk, hp, maxHp: card.health,
      exhausted: false, frozen: false, burning: 0, shieldUp: card.keyword === 'shield', ...extra };
  };
  minion.seq = 1;
  battle.turn = 7;
  P.hp = 21; P.armor = 4; P.mana = 6; P.manaMax = 7;
  R.hp = 17; R.armor = 2; R.mana = 0; R.manaMax = 7;
  P.board = [
    minion('storm-8', 4, 6),                                  // Static Golem, ready
    minion('storm-9', 6, 3),                                  // Zephyr Blade, ready
    minion('neutral-10', 2, 6),                               // Mirror Shield, Aegis up
    minion('storm-4', 2, 4, { exhausted: true }),             // Storm Oracle, just played
  ];
  R.board = [
    minion('ember-4', 2, 5),                                  // Ember Warden, Guard
    minion('ember-6', 4, 3, { burning: 1 }),                 // Magma Golem, burning
    minion('ember-8', 5, 2, { frozen: true }),                // Wildfire Djinn, frozen
  ];
  P.hand = ['storm-12', 'neutral-4', 'storm-10', 'neutral-1', 'storm-14'].map((id) => CARD_BY_ID[id]);
  R.hand = ['ember-13', 'ember-14', 'neutral-12'].map((id) => CARD_BY_ID[id]);
  P.deck = P.deck.slice(0, 11);
  R.deck = R.deck.slice(0, 12);
  battle.log = [
    { text: '⚔ Mother Magma — Chapter VIII · The Caldera Throne', cls: 'gold' },
    { text: '▶ You play ⚡ Lightning Djinn (5◆).', cls: 'good' },
    { text: '⚡ Lightning arcs into Pyre Hound for 2.' },
    { text: '💀 Pyre Hound is destroyed.', cls: 'good' },
    { text: '✦ CODEX COMBO! You, Codex Duelist gains 2 armor.', cls: 'gold' },
    { text: '▶ Mother Magma plays 🌋 Magma Golem (4◆).', cls: 'bad' },
    { text: '⚔ Wildfire Djinn attacks Static Golem.' },
    { text: '🌵 Thorns sting Wildfire Djinn for 2.' },
    { text: '❄ Frost Shard freezes Wildfire Djinn solid.' },
    { text: '⚖ Faction advantage! Zephyr Blade deals +2.', cls: 'gold' },
    { text: '⚔ Zephyr Blade strikes Mother Magma for 8.', cls: 'good' },
  ];
  battle.stats = { played: 11, kills: 5, damageDealt: 19, combos: 3 };
  ui = freshUi();
  if (kind === 'victory' || kind === 'defeat') {
    battle.over = kind === 'victory' ? 'player' : 'rival';
    battle.turn = 11;
    if (kind === 'victory') { R.hp = 0; P.hp = 9; } else { P.hp = 0; R.hp = 6; }
    battle.stats = { played: 17, kills: 9, damageDealt: 38, combos: 4 };
    screen = 'end';
  } else {
    screen = 'battle';
  }
  draw();
}

const shot = params.get('shot');
if (shot) stageShot(shot, Number(params.get('seed') || 7));
else draw();
