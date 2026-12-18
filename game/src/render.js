// Emberfall Codex — every screen as HTML: title, campaign map, codex, battle table,
// victory and defeat. Cards are DOM so values, costs and keywords stay readable at thumbnail size.

import { FACTIONS, KEYWORDS, RARITY_COLOR, RARITY_GLYPH, describeCard, factionCards } from './cards.js';
import { MODES_3, RIVALS_12 } from './rivals.js';

export function esc(text) {
  return String(text).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

export function cardHtml(card, opts = {}) {
  const f = FACTIONS[card.faction];
  const atk = opts.atk ?? card.attack;
  const hp = opts.hp ?? card.health;
  const hurt = opts.hp !== undefined && opts.hp < (opts.maxHp ?? card.health);
  const statuses = (opts.statuses || []).map((s) => `<span class="status-chip" style="color:${s.color};border-color:${s.color}">${s.label}</span>`).join('');
  return `<div class="card rarity-${card.rarity} ${opts.cls || ''}" ${opts.attrs || ''}
      style="border-color:${f.color};background:linear-gradient(165deg, ${f.deep} 0%, #1a1426 78%)">
    <div class="cost"><span>${card.cost}</span></div>
    <div class="cname">${esc(card.name)}</div>
    <div class="art" style="background:radial-gradient(circle at 50% 38%, ${f.color}cc, ${f.deep} 78%)">${card.glyph}</div>
    <div class="ctype" style="color:${f.color}">${f.glyph} ${{ ember: 'EMBER', tide: 'TIDE', thorn: 'THORN', storm: 'STORM', stone: 'STONE', neutral: 'RELIC' }[card.faction]} · ${card.type.toUpperCase()}</div>
    <div class="ctext">${esc(describeCard(card))}</div>
    ${statuses ? `<div class="status-row">${statuses}</div>` : ''}
    <div class="stats">
      ${card.type === 'creature' ? `<div class="atk" title="Attack">⚔${atk}</div>` : '<div></div>'}
      <div class="rarity" style="color:${RARITY_COLOR[card.rarity]}" title="${card.rarity}">${RARITY_GLYPH[card.rarity]}</div>
      ${card.type === 'creature' ? `<div class="chp ${hurt ? 'hurt' : ''}" title="Health">♥${hp}</div>` : '<div></div>'}
    </div>
  </div>`;
}

function minionStatuses(minion) {
  const out = [];
  if (minion.frozen) out.push({ label: '❄ Frozen', color: '#9fd8ff' });
  if (minion.burning > 0) out.push({ label: `🔥 Burning ${minion.burning}`, color: '#ffb347' });
  if (minion.shieldUp) out.push({ label: '✧ Aegis', color: '#bfe6ff' });
  if (minion.card.keyword === 'guard') out.push({ label: '🛡 Guard', color: '#ffd166' });
  return out;
}

export function renderTitleScreen(save, selectedFaction) {
  const factions = ['ember', 'tide', 'thorn', 'storm', 'stone'].map((id) => {
    const f = FACTIONS[id];
    return `<div class="faction-chip ${id === selectedFaction ? 'sel' : ''}" data-action="faction" data-id="${id}"
        style="border-color:${f.color};background:linear-gradient(160deg, ${f.deep}, #171126)">
      <div class="fname" style="color:${f.color}">${f.glyph} ${f.name}</div>
      <div class="fdesc">${f.desc}</div>
      <div class="beats">⚖ beats ${FACTIONS[f.beats].glyph} ${FACTIONS[f.beats].name} (+2 dmg) · 16 cards</div>
    </div>`;
  }).join('');
  const rivals = RIVALS_12.map((r, i) => `<div class="rival-dot ${i < save.campaign ? 'beaten' : ''}">
      <div class="face">${i < save.campaign ? '🏆' : r.face}</div><div class="rname">${esc(r.name.split(',')[0])}</div></div>`).join('');
  const modes = MODES_3.map((m) => `<div class="mode-card" data-action="mode" data-id="${m.id}">
      <h3>${m.name}</h3><p>${m.blurb}</p><div class="stat">${m.stat}</div></div>`).join('');
  return `<div class="screen">
    <h1 class="logo">EMBERFALL CODEX</h1>
    <div class="tagline"><b>96</b> CARDS · <b>12</b> RIVALS · <b>5</b> FACTIONS · <b>3</b> MODES · <b>8</b> KEYWORDS</div>
    <div class="subtitle">A duelling card game of burning courts, drowned kings and one very opinionated book.
      Pick your faction, then a mode. Counter-wheel: 🔥&gt;🌿&gt;⛰️&gt;⚡&gt;🌊&gt;🔥</div>
    <div class="faction-strip">${factions}</div>
    <div class="mode-row">${modes}</div>
    <div class="rival-strip">${rivals}</div>
    <div class="title-foot">
      <div class="keys-hint"><b>1–8</b> play · <b>Space</b> end turn · <b>C</b> codex · <b>M</b> mute</div>
      <div>
        <button class="btn small" data-action="codex">📚 Codex &amp; Deck (${save.customDeck.length}/24)</button>
        <button class="btn small" data-action="help">❓ How to Play</button>
        <button class="btn small" data-action="mute">${save.muted ? '🔇 Sound Off' : '🔊 Sound On'}</button>
      </div>
      <div class="keys-hint">🏆 ${save.wins} wins · 💀 ${save.losses} losses · ♾️ best rung ${save.bestRung} · 🌅 streak ${save.dailyStreak}</div>
    </div>
  </div>`;
}

export function renderCampaignScreen(save, selectedFaction) {
  const cards = RIVALS_12.map((r, i) => {
    const locked = i > save.campaign;
    const beaten = i < save.campaign;
    const f = FACTIONS[r.faction];
    return `<div class="rival-card ${locked ? 'locked' : ''}" ${locked ? '' : `data-action="rival" data-id="${i}"`}>
      <div class="face">${locked ? '🔒' : r.face}</div>
      <h3>${beaten ? '🏆 ' : ''}${esc(r.name)}</h3>
      <p><i>${esc(r.title)}</i><br>“${esc(r.taunt)}”</p>
      <div class="meta" style="color:${f.color}">${f.glyph} ${f.name} · ♥ ${r.hp} HP · skill ${Math.round(r.skill * 100)}% · ${esc(r.style)}</div>
    </div>`;
  }).join('');
  return `<div class="screen">
    <div class="panel-title">📖 THE CAMPAIGN — 12 CHAPTERS</div>
    <div class="subtitle">You duel as ${FACTIONS[selectedFaction].glyph} ${FACTIONS[selectedFaction].name}.
      Beat a chapter to unlock the next. Faction advantage deals +2 damage — pick your counters wisely.</div>
    <div class="campaign-grid">${cards}</div>
    <div class="title-foot"><button class="btn" data-action="title">← Title</button>
      <div class="keys-hint">Progress: <b>${save.campaign}/12</b> chapters cleared</div></div>
  </div>`;
}

export function renderCodexScreen(save, filterFaction) {
  const cards = factionCards(filterFaction).map((card) => {
    const inDeck = save.customDeck.filter((id) => id === card.id).length;
    return cardHtml(card, {
      cls: inDeck ? 'playable' : '',
      attrs: `data-action="codex-card" data-id="${card.id}" title="Click to add/remove from your custom deck"`,
      statuses: inDeck ? [{ label: `✦ in deck ×${inDeck}`, color: '#ffd166' }] : [],
    });
  }).join('');
  const filters = Object.values(FACTIONS).map((f) =>
    `<button class="btn small" data-action="codex-filter" data-id="${f.id}" style="${f.id === filterFaction ? `border-color:${f.color};filter:brightness(1.5)` : ''}">${f.glyph} ${f.name} (16)</button>`).join('');
  return `<div class="screen">
    <div class="panel-title">📚 THE CODEX — 96 CARDS</div>
    <div class="subtitle">Click cards to build a custom 24-card deck (max 2 copies). At exactly 24 it replaces your faction deck in every mode.
      Keywords: ${Object.values(KEYWORDS).map((k) => k.label).join(' · ')}</div>
    <div class="filter-row">${filters}</div>
    <div class="codex-grid">${cards}</div>
    <div class="title-foot">
      <button class="btn" data-action="title">← Title</button>
      <div class="keys-hint">Custom deck: <b>${save.customDeck.length}/24</b> ${save.customDeck.length === 24 ? '· ✦ ACTIVE in all modes' : ''}</div>
      <button class="btn small" data-action="codex-clear">Clear deck</button>
    </div>
  </div>`;
}

function heroHtml(hero, side, opts = {}) {
  const f = FACTIONS[hero.faction];
  return `<div class="hero ${opts.cls || ''}" data-hero="${side}" ${opts.attrs || ''}>
    <div class="portrait" style="border-color:${f.color}">${opts.face}</div>
    <div><div class="hname">${esc(hero.name)}</div>
    <div class="hsub" style="color:${f.color}">${f.glyph} ${f.name}${opts.sub ? ` · ${opts.sub}` : ''}</div></div>
    ${hero.armor > 0 ? `<div class="armor-badge"><div class="ar">🛡${hero.armor}</div><div class="lbl">ARMOR</div></div>` : ''}
    <div class="hp-badge"><div class="hp">♥${hero.hp}</div><div class="lbl">/ ${hero.maxHp} LIFE</div></div>
  </div>`;
}

function manaHtml(hero) {
  let gems = '';
  for (let i = 0; i < 10; i++) gems += `<div class="gem ${i < hero.mana ? 'full' : ''}"></div>`;
  return `<div class="mana" title="Mana">${gems}<span class="mnum">${hero.mana}/${hero.manaMax}◆</span></div>`;
}

export function renderBattleTable(state, ui) {
  const { player, rival } = state.sides;
  const legalTargets = ui.legalTargets || [];
  const isTarget = (side, uid) => legalTargets.some((t) => t.side === side && t.uid === uid);

  const rivalBoard = rival.board.map((m) => cardHtml(m.card, {
    cls: `minion ${isTarget('rival', m.uid) ? 'targetable' : ''} ${ui.shakeUid === m.uid ? 'shake' : ''}`,
    atk: m.atk, hp: m.hp, maxHp: m.maxHp, statuses: minionStatuses(m),
    attrs: `data-minion="rival" data-uid="${m.uid}"`,
  })).join('') || '<div class="keys-hint">— no creatures —</div>';

  const playerBoard = player.board.map((m) => cardHtml(m.card, {
    cls: `minion ${!m.exhausted && m.atk > 0 && state.active === 'player' && !state.over ? 'ready' : 'exhausted'}
      ${ui.attackerUid === m.uid ? 'attacker' : ''} ${ui.shakeUid === m.uid ? 'shake' : ''}`,
    atk: m.atk, hp: m.hp, maxHp: m.maxHp, statuses: minionStatuses(m),
    attrs: `data-minion="player" data-uid="${m.uid}" title="${m.exhausted ? 'Exhausted' : 'Click, then click a target to attack'}"`,
  })).join('') || '<div class="keys-hint">— play a creature from your hand —</div>';

  const hand = player.hand.map((card, i) => {
    const playable = state.active === 'player' && !state.over && card.cost <= player.mana &&
      (card.type !== 'creature' || player.board.length < 5);
    return cardHtml(card, {
      cls: `${playable ? 'playable' : 'unaffordable'} ${ui.selectedHand === i ? 'selected' : ''} ${ui.dealtIndex === i ? 'dealt' : ''}`,
      attrs: `data-hand="${i}" title="Key ${i + 1}${playable ? ' — click to play' : ''}"`,
    });
  }).join('');

  const oppHand = rival.hand.map(() => '<div class="card-back">✦</div>').join('');
  const logLines = state.log.slice(-13).map((l) => `<div class="${l.cls}">${esc(l.text)}</div>`).join('');
  const hint = ui.hint || (state.active === 'player'
    ? 'Click a glowing card to play it · click a ready creature, then a target, to attack'
    : `${state.rival.name} is thinking…`);

  return `<div class="screen battle">
    <div style="display:flex;gap:16px;flex:1;min-height:0">
      <div style="flex:1;display:flex;flex-direction:column;min-width:0">
        <div class="hero-row">
          ${heroHtml(rival, 'rival', { face: state.rival.face, sub: state.rival.title,
            cls: isTarget('rival', 'hero') ? 'targetable' : '', attrs: 'data-target-hero="rival"' })}
          <div class="opp-hand">${oppHand}</div>
          <div class="pile"><div class="count">${rival.deck.length}</div>deck</div>
          ${manaHtml(rival)}
        </div>
        <div class="board">
          <div class="board-label" style="top:10px">${esc(state.rival.name.toUpperCase())}'S BOARD</div>
          <div class="board-row">${rivalBoard}</div>
          <div class="vs-line">⚔ TURN ${state.turn} · ${state.active === 'player' ? 'YOUR MOVE' : 'RIVAL TURN'} ⚔</div>
          <div class="board-row">${playerBoard}</div>
          <div class="board-label" style="bottom:10px">YOUR BOARD</div>
          ${ui.banner ? `<div class="turn-banner banner-anim">${esc(ui.banner)}</div>` : ''}
        </div>
        <div class="hero-row">
          ${heroHtml(player, 'player', { face: '🧙', sub: ui.modeLabel || '' })}
          ${manaHtml(player)}
          <div class="pile"><div class="count">${player.deck.length}</div>deck</div>
          <button class="btn primary" data-action="end-turn" ${state.active !== 'player' || state.over ? 'disabled' : ''}>End Turn ⏎</button>
          <button class="btn small" data-action="concede">🏳 Concede</button>
        </div>
        <div class="hand">${hand}</div>
        <div class="keys-hint" style="text-align:center;margin-top:4px">${esc(hint)} &nbsp;·&nbsp; <b>1–8</b> play · <b>Space</b> end turn · <b>Esc</b> cancel</div>
      </div>
      <div class="log"><h4>📜 DUEL LOG</h4>${logLines}</div>
    </div>
  </div>`;
}

export function renderEndScreen(state, ui) {
  const won = state.over === 'player';
  const s = state.stats;
  const rewards = ui.rewardCards.map((card) => cardHtml(card, { cls: 'dealt' })).join('');
  // Defeat mirrors victory's card row: the rival board still standing, plus
  // which faction counters this rival — a loss should teach the rematch.
  const fellers = state.sides.rival.board.map((m) => cardHtml(m.card, {
    atk: m.atk, hp: m.hp, maxHp: m.maxHp, statuses: minionStatuses(m),
  })).join('');
  const counter = Object.values(FACTIONS).find((f) => f.beats === state.rival.faction);
  return `<div class="screen">
    <div class="end-wrap">
      <div style="font-size:64px">${won ? '🏆' : '💀'}</div>
      <div class="end-title ${won ? 'win' : 'lose'}">${won ? 'VICTORY' : 'DEFEAT'}</div>
      <div class="end-sub">${won
        ? `${esc(state.rival.name)} bows over the Codex. “${esc(state.rival.taunt)}” — not today. ${ui.progressNote || ''}`
        : `${esc(state.rival.name)} closes the Codex on your fingers. “${esc(state.rival.taunt)}” Shuffle up and take the rematch.`}</div>
      <div class="stat-row">
        <div class="stat-box"><div class="num">${state.turn}</div><div class="lbl">TURNS</div></div>
        <div class="stat-box"><div class="num">${s.played}</div><div class="lbl">CARDS PLAYED</div></div>
        <div class="stat-box"><div class="num">${s.kills}</div><div class="lbl">CREATURES SLAIN</div></div>
        <div class="stat-box"><div class="num">${s.damageDealt}</div><div class="lbl">DAMAGE DEALT</div></div>
        <div class="stat-box"><div class="num">${s.combos}</div><div class="lbl">CODEX COMBOS</div></div>
        <div class="stat-box"><div class="num">${Math.max(0, state.sides.player.hp)}♥</div><div class="lbl">LIFE LEFT</div></div>
      </div>
      ${won ? `<div class="keys-hint" style="margin-top:20px">✦ The Codex rewards you — three pages turn themselves:</div>
      <div class="reward-row">${rewards}</div>`
        : `${fellers ? `<div class="keys-hint" style="margin-top:20px">⚔ The board that felled you — ${esc(state.rival.name)} stands at ♥${Math.max(0, state.sides.rival.hp)}:</div>
      <div class="reward-row">${fellers}</div>` : ''}
      <div class="keys-hint" style="margin-top:16px">📖 Codex counsel: ${counter.glyph} ${counter.name} beats ${FACTIONS[state.rival.faction].glyph} ${FACTIONS[state.rival.faction].name} for +2 damage — or rebuild your 24 in the Codex and take the rematch.</div>`}
      <div style="display:flex;gap:14px;margin-top:26px">
        <button class="btn primary" data-action="rematch">↻ Rematch</button>
        ${ui.nextLabel ? `<button class="btn primary" data-action="next">${esc(ui.nextLabel)}</button>` : ''}
        <button class="btn" data-action="title">Title Screen</button>
      </div>
    </div>
  </div>`;
}

export function renderHelpScreen() {
  return `<div class="screen">
    <div class="panel-title">❓ HOW TO DUEL</div>
    <div class="help-box">
      <p>🎯 <b>Goal:</b> reduce the rival hero's ♥ life to zero before they do the same to you.</p>
      <p>◆ <b>Mana:</b> you gain one mana crystal a turn (up to 10) and refill each turn. Cards cost ◆ shown top-left.</p>
      <p>🃏 <b>Playing:</b> click a glowing card (or press <b>1–8</b>). Creatures enter your board (max 5); spells with a target ask you to click one. <b>Space</b> ends your turn.</p>
      <p>⚔ <b>Attacking:</b> click one of your ready (green-ringed) creatures, then an enemy creature or hero. Creatures fight back with their ⚔. <b>🛡 Guard</b> creatures must be attacked first.</p>
      <p>⚖ <b>Faction wheel:</b> 🔥 Ember &gt; 🌿 Thorn &gt; ⛰️ Stone &gt; ⚡ Storm &gt; 🌊 Tide &gt; 🔥 Ember. Advantaged creatures deal <b>+2 damage</b>, even to heroes.</p>
      <p>✦ <b>Codex Combo:</b> play two cards of the same faction in one turn for +2 armor; a third draws a card.</p>
      <p>🔑 <b>Keywords:</b> ${Object.values(KEYWORDS).map((k) => `<b>${k.label}</b> — ${k.text}`).join(' ')}</p>
      <p>📖 <b>Modes:</b> Campaign (12 rivals), Endless Ladder (health carries over), Daily Seed (same duel for everyone today). Build a custom 24-card deck in the 📚 Codex.</p>
    </div>
    <div class="title-foot"><button class="btn" data-action="title">← Title</button>
      <div class="keys-hint">96 cards · 12 rivals · 5 factions · 3 modes · 8 keywords</div></div>
  </div>`;
}
