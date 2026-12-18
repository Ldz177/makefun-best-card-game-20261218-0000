// Emberfall Codex — the 96-card pool: 5 factions of 16 cards plus 16 neutral relics and spells.
// Every card is hand-named here; stats, keywords and effects are data the engine reads.

export const FACTIONS = {
  ember: { id: 'ember', name: 'Ember Court', glyph: '🔥', color: '#e25822', deep: '#571f0c', beats: 'thorn',
    desc: 'Burn everything. Direct damage, burning hits and a phoenix that refuses to stay dead.' },
  tide: { id: 'tide', name: 'Tidebound', glyph: '🌊', color: '#1f8fe0', deep: '#0c2c47', beats: 'ember',
    desc: 'Freeze, heal and drown. The tide always comes back, and so do its creatures.' },
  thorn: { id: 'thorn', name: 'Thornwild', glyph: '🌿', color: '#3fae5a', deep: '#123d20', beats: 'stone',
    desc: 'Venom, thorns and roots that crack mountains. Small things, patiently lethal.' },
  storm: { id: 'storm', name: 'Stormcallers', glyph: '⚡', color: '#8b5cf6', deep: '#2c1757', beats: 'tide',
    desc: 'Swift strikes and chain lightning. Hit first, hit twice, leave before the thunder.' },
  stone: { id: 'stone', name: 'Deepstone', glyph: '⛰️', color: '#c98f3d', deep: '#45300f', beats: 'storm',
    desc: 'Guards, armor and giants. The mountain does not move; everything else breaks on it.' },
  neutral: { id: 'neutral', name: 'Relics & Spells', glyph: '✦', color: '#9a8fb0', deep: '#2a2438', beats: null,
    desc: 'Wandering blades, war horns and pages torn from the Codex itself.' },
};

export const KEYWORDS = {
  guard:  { label: '🛡 Guard',  text: 'Enemies must attack this first.' },
  swift:  { label: '💨 Swift',  text: 'Can attack the turn it is played.' },
  venom:  { label: '☠ Venom',  text: 'Destroys any creature it damages.' },
  shield: { label: '✧ Aegis',  text: 'Ignores the first damage it takes.' },
  burn:   { label: '🔥 Burning', text: 'Its hits set targets burning (+2 at turn start).' },
  drain:  { label: '🩸 Drain',  text: 'Damage it deals heals your hero.' },
  thorns: { label: '🌵 Thorns', text: 'Attackers take 2 damage back.' },
  frost:  { label: '❄ Frostbite', text: 'Its hits freeze the target for a turn.' },
};

// Card rows: [name, cost, attack, health, keyword, effectKind, effectAmount, glyph]
// attack/health 0/0 marks a spell. effectKind is a battlecry on creatures, the spell itself on spells.
const EMBER_COURT_16 = [
  ['Cinder Imp', 1, 2, 1, 'burn', null, 0, '👺'],
  ['Spark Sprite', 1, 1, 2, 'swift', null, 0, '✨'],
  ['Ashen Duelist', 2, 3, 2, null, 'damage', 1, '🗡️'],
  ['Pyre Hound', 2, 2, 3, 'burn', null, 0, '🐺'],
  ['Ember Warden', 3, 2, 5, 'guard', null, 0, '🛡️'],
  ['Ashfall Archer', 3, 3, 3, null, 'damage', 2, '🏹'],
  ['Magma Golem', 4, 4, 5, 'thorns', null, 0, '🌋'],
  ['Flame Oracle', 4, 3, 4, null, 'draw', 1, '🔮'],
  ['Wildfire Djinn', 5, 5, 4, 'swift', null, 0, '🧞'],
  ['Warbrand Captain', 5, 4, 6, null, 'buff', 1, '⚔️'],
  ['Obsidian Ram', 6, 6, 6, 'guard', null, 0, '🐏'],
  ['Emberforge Smith', 3, 2, 4, null, 'armor', 3, '🔨'],
  ['Scorched Herald', 6, 5, 7, 'burn', 'damageAll', 1, '📯'],
  ['Furnace Titan', 8, 8, 9, 'guard', null, 0, '👹'],
  ['Cinder Phoenix', 7, 6, 5, 'swift', 'damageAll', 2, '🦅'],
  ['Heart of the Pyre', 5, 0, 0, null, 'damageAll', 3, '❤️‍🔥'],
];

const TIDEBOUND_16 = [
  ['Brine Sprite', 1, 1, 2, 'frost', null, 0, '💧'],
  ['Coral Guard', 2, 1, 5, 'guard', null, 0, '🪸'],
  ['Mist Archer', 2, 2, 2, null, 'freeze', 1, '🌫️'],
  ['Abyssal Eel', 3, 3, 3, 'venom', null, 0, '🐍'],
  ['Tidecaller', 3, 2, 4, null, 'heal', 4, '🐚'],
  ['Pearl Knight', 4, 3, 6, 'shield', null, 0, '🦪'],
  ['Fog Wraith', 4, 4, 3, 'frost', null, 0, '👻'],
  ['Current Dancer', 4, 3, 4, 'swift', 'draw', 1, '💃'],
  ['Kraken Spawn', 5, 4, 6, 'thorns', null, 0, '🦑'],
  ['Siren of the Shoals', 5, 3, 5, null, 'freezeAll', 1, '🧜‍♀️'],
  ['Bubble Golem', 5, 3, 8, 'guard', null, 0, '🫧'],
  ['Glass Jellyfish', 6, 5, 5, 'venom', null, 0, '🪼'],
  ['Monsoon Herald', 6, 5, 6, null, 'healAll', 3, '🌧️'],
  ['Leviathan Calf', 7, 7, 8, 'guard', null, 0, '🐋'],
  ['The Drowned King', 8, 7, 9, 'drain', 'freezeAll', 1, '👑'],
  ['Heart of the Deep', 5, 0, 0, null, 'healAll', 6, '💙'],
];

const THORNWILD_16 = [
  ['Moss Sprite', 1, 1, 3, 'thorns', null, 0, '🍄'],
  ['Bramble Wolf', 2, 3, 2, 'swift', null, 0, '🐺'],
  ['Thorn Archer', 2, 2, 3, 'venom', null, 0, '🏹'],
  ['Spore Shaman', 3, 2, 4, null, 'summon', 2, '🍄‍🟫'],
  ['Vine Strangler', 3, 3, 4, 'guard', null, 0, '🌱'],
  ['Sap Golem', 4, 2, 7, 'guard', 'heal', 3, '🌳'],
  ['Briar Witch', 4, 4, 3, 'venom', null, 0, '🧙‍♀️'],
  ['Elder Stag', 5, 5, 5, 'swift', null, 0, '🦌'],
  ['Pollen Dancer', 4, 3, 4, null, 'buff', 1, '🦋'],
  ['Nightshade Assassin', 5, 5, 3, 'venom', 'damage', 2, '🥷'],
  ['Thistle Knight', 5, 4, 6, 'thorns', null, 0, '🌵'],
  ['Grove Keeper', 6, 4, 8, 'guard', 'healAll', 2, '🧝'],
  ['Rootbound Giant', 7, 6, 10, 'guard', null, 0, '🪵'],
  ['Ancient Treant', 8, 7, 11, 'thorns', 'summon', 3, '🌲'],
  ['Worldroot Seed', 3, 0, 0, null, 'summon', 4, '🌰'],
  ['Heart of the Grove', 6, 0, 0, null, 'buff', 2, '💚'],
];

const STORMCALLERS_16 = [
  ['Spark Runner', 1, 2, 1, 'swift', null, 0, '🏃'],
  ['Gale Archer', 2, 3, 2, 'swift', null, 0, '🏹'],
  ['Volt Hound', 2, 2, 2, null, 'chain', 2, '🐕'],
  ['Thunder Ram', 3, 3, 4, 'swift', null, 0, '🐏'],
  ['Storm Oracle', 3, 2, 4, null, 'draw', 2, '🔮'],
  ['Sky Pirate', 4, 4, 3, 'swift', null, 0, '🏴‍☠️'],
  ['Rain Dancer', 4, 3, 5, null, 'chain', 2, '🌦️'],
  ['Lightning Djinn', 5, 5, 4, 'swift', 'damage', 2, '🧞‍♂️'],
  ['Static Golem', 5, 4, 6, 'thorns', null, 0, '🤖'],
  ['Zephyr Blade', 5, 6, 3, 'swift', null, 0, '🗡️'],
  ['Cyclone Herald', 6, 5, 6, null, 'chain', 3, '🌪️'],
  ['Maelstrom Witch', 6, 4, 7, null, 'damageAll', 2, '🧙'],
  ['Cloud Serpent', 7, 7, 6, 'swift', null, 0, '🐉'],
  ['Stormforge Smith', 4, 3, 5, null, 'armor', 4, '⚒️'],
  ['Tempest Dragon', 9, 9, 8, 'swift', 'chain', 3, '🐲'],
  ['Heart of the Tempest', 6, 0, 0, null, 'chain', 4, '💜'],
];

const DEEPSTONE_16 = [
  ['Pebble Imp', 1, 1, 3, 'guard', null, 0, '🪨'],
  ['Stone Guard', 2, 2, 4, 'guard', null, 0, '🗿'],
  ['Crystal Archer', 3, 3, 3, 'shield', null, 0, '💎'],
  ['Deep Miner', 2, 2, 3, null, 'draw', 1, '⛏️'],
  ['Rune Smith', 3, 2, 5, null, 'armor', 4, '🔨'],
  ['Earth Elemental', 4, 3, 7, 'guard', null, 0, '🌍'],
  ['Gem Golem', 4, 4, 5, 'shield', null, 0, '💠'],
  ['Obsidian Knight', 5, 4, 7, 'guard', null, 0, '♞'],
  ['Granite Ram', 5, 5, 6, 'thorns', null, 0, '🐏'],
  ['Quake Herald', 6, 5, 6, null, 'damageAll', 2, '📯'],
  ['Iron Sentinel', 6, 4, 9, 'guard', 'armor', 3, '🤖'],
  ['Geode Dragon', 7, 6, 8, 'shield', null, 0, '🐉'],
  ['Avalanche Caller', 7, 6, 7, null, 'freezeAll', 1, '🏔️'],
  ['Bastion Keeper', 8, 5, 12, 'guard', null, 0, '🏰'],
  ['Mountain Giant', 9, 9, 11, 'guard', null, 0, '⛰️'],
  ['Heart of the Mountain', 5, 0, 0, null, 'armor', 9, '🤎'],
];

const NEUTRAL_RELICS_16 = [
  ['Wandering Blade', 2, 3, 2, 'swift', null, 0, '🗡️'],
  ['Clockwork Owl', 2, 1, 3, null, 'draw', 1, '🦉'],
  ['Battle Standard', 3, 0, 0, null, 'buff', 1, '🚩'],
  ['Healing Draught', 2, 0, 0, null, 'heal', 7, '🧪'],
  ['Firebomb', 3, 0, 0, null, 'damage', 4, '💣'],
  ['Frost Shard', 2, 0, 0, null, 'freeze', 2, '🧊'],
  ['Lightning Scroll', 4, 0, 0, null, 'chain', 3, '📜'],
  ['Shield Wall', 3, 0, 0, null, 'armor', 7, '🧱'],
  ['War Horn', 4, 0, 0, null, 'summon', 3, '📯'],
  ['Treasure Map', 3, 0, 0, null, 'draw', 3, '🗺️'],
  ['Mirror Shield', 4, 2, 6, 'shield', null, 0, '🪞'],
  ['Second Wind', 4, 0, 0, null, 'healAll', 4, '🍃'],
  ['Meteor Fragment', 7, 0, 0, null, 'damageAll', 4, '☄️'],
  ['Phoenix Feather', 5, 4, 4, 'swift', 'heal', 5, '🪶'],
  ['Time Sand', 5, 0, 0, null, 'freezeAll', 1, '⏳'],
  ['Codex Page', 6, 0, 0, null, 'draw', 4, '📖'],
];

const RARITY_BY_INDEX = ['common', 'common', 'common', 'common', 'rare', 'rare', 'rare', 'rare',
  'epic', 'epic', 'epic', 'rare', 'epic', 'legendary', 'legendary', 'legendary'];
export const RARITY_GLYPH = { common: '◆', rare: '◆◆', epic: '◆◆◆', legendary: '★' };
export const RARITY_COLOR = { common: '#cbbfa5', rare: '#6fc3ff', epic: '#c792ff', legendary: '#ffd166' };

function buildFactionCards(factionId, rows) {
  return rows.map((row, i) => {
    const [name, cost, attack, health, keyword, effectKind, effectAmount, glyph] = row;
    return {
      id: `${factionId}-${i}`, name, faction: factionId, cost, attack, health, keyword,
      effectKind, effectAmount, glyph, rarity: RARITY_BY_INDEX[i],
      type: attack === 0 && health === 0 ? 'spell' : 'creature',
    };
  });
}

export const CARD_POOL_96 = [
  ...buildFactionCards('ember', EMBER_COURT_16),
  ...buildFactionCards('tide', TIDEBOUND_16),
  ...buildFactionCards('thorn', THORNWILD_16),
  ...buildFactionCards('storm', STORMCALLERS_16),
  ...buildFactionCards('stone', DEEPSTONE_16),
  ...buildFactionCards('neutral', NEUTRAL_RELICS_16),
];

export const CARD_BY_ID = Object.fromEntries(CARD_POOL_96.map((c) => [c.id, c]));

export function factionCards(factionId) {
  return CARD_POOL_96.filter((c) => c.faction === factionId);
}

// A 24-card deck: the faction's full 16 plus 8 neutral relics picked by a seeded shuffle,
// so every rival and every daily seed fields a slightly different list.
export function buildDeck24(factionId, rng) {
  const neutrals = factionCards('neutral').slice();
  for (let i = neutrals.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [neutrals[i], neutrals[j]] = [neutrals[j], neutrals[i]];
  }
  return [...factionCards(factionId), ...neutrals.slice(0, 8)];
}

const EFFECT_TEXT = {
  damage: (n) => `Deal ${n} damage to a target.`,
  damageAll: (n) => `Deal ${n} damage to ALL enemy creatures.`,
  heal: (n) => `Restore ${n} health to your hero.`,
  healAll: (n) => `Restore ${n} health to your hero and creatures.`,
  draw: (n) => `Draw ${n} card${n > 1 ? 's' : ''}.`,
  freeze: (n) => `Freeze a creature and deal ${n} damage to it.`,
  freezeAll: () => 'Freeze ALL enemy creatures for a turn.',
  buff: (n) => `Give your creatures +${n}/+${n}.`,
  summon: (n) => `Summon ${n} 2/2 Codex Wisps.`,
  chain: (n) => `Chain lightning: ${n} damage, jumping to 2 more targets.`,
  armor: (n) => `Gain ${n} armor.`,
};

export function describeCard(card) {
  const parts = [];
  if (card.keyword) parts.push(KEYWORDS[card.keyword].label + '.');
  if (card.effectKind) {
    const text = EFFECT_TEXT[card.effectKind](card.effectAmount);
    parts.push(card.type === 'creature' ? `Battlecry: ${text}` : text);
  }
  if (parts.length === 0) parts.push('A steadfast ally of the Codex.');
  return parts.join(' ');
}

export function cardNeedsTarget(card) {
  return card.effectKind === 'damage' || card.effectKind === 'freeze';
}

// The counter wheel: Ember burns Thorn, Thorn cracks Stone, Stone grounds Storm,
// Storm churns Tide, Tide douses Ember. Advantaged creatures deal +2 damage.
export function factionAdvantage(attackerFaction, defenderFaction) {
  const f = FACTIONS[attackerFaction];
  return Boolean(f && f.beats && f.beats === defenderFaction);
}
