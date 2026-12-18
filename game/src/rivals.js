// Emberfall Codex — the 12 campaign rivals, 3 modes and difficulty tiers.
// Rivals climb from a 24-health apprentice to the 44-health Codex Warden herself.

export const RIVALS_12 = [
  { name: 'Pip the Apprentice', faction: 'thorn', face: '🧒', hp: 24, skill: 0.25, title: 'Chapter I · The Moss Gate',
    taunt: 'I read the Codex twice! Well… the pictures.', style: 'Plays small thorn creatures and hopes.' },
  { name: 'Bruna Ashhand', faction: 'ember', face: '👩‍🏭', hp: 26, skill: 0.35, title: 'Chapter II · The Furnace Road',
    taunt: 'Everything burns, darling. You first.', style: 'Burning hits and direct damage.' },
  { name: 'Old Man Tidewatch', faction: 'tide', face: '🧓', hp: 28, skill: 0.4, title: 'Chapter III · The Drowned Steps',
    taunt: 'The sea took my boat. It will take your board too.', style: 'Freeze and heal, wins the long game.' },
  { name: 'Sister Gale', faction: 'storm', face: '🕊️', hp: 28, skill: 0.45, title: 'Chapter IV · The Howling Pass',
    taunt: 'You will hear the thunder after it hits you.', style: 'Swift creatures, chain lightning.' },
  { name: 'Foreman Grukk', faction: 'stone', face: '⛏️', hp: 32, skill: 0.5, title: 'Chapter V · The Deep Quarry',
    taunt: 'Break on my wall, little spark.', style: 'Guards and armor. Bring removal.' },
  { name: 'The Briar Witch', faction: 'thorn', face: '🧙‍♀️', hp: 30, skill: 0.55, title: 'Chapter VI · The Nightshade Wood',
    taunt: 'One scratch is all my garden needs.', style: 'Venom trades up against giants.' },
  { name: 'Captain Sirocco', faction: 'storm', face: '🏴‍☠️', hp: 32, skill: 0.6, title: 'Chapter VII · The Sky Docks',
    taunt: 'I have robbed storms richer than you.', style: 'Tempo: cheap swift cards, face damage.' },
  { name: 'Mother Magma', faction: 'ember', face: '🌋', hp: 34, skill: 0.65, title: 'Chapter VIII · The Caldera Throne',
    taunt: 'Kneel, or be kindling.', style: 'Board wipes, then a phoenix.' },
  { name: 'The Drowned King', faction: 'tide', face: '👑', hp: 36, skill: 0.7, title: 'Chapter IX · The Sunken Court',
    taunt: 'I ruled an ocean. You are a puddle.', style: 'Freezes your best creature, drains you dry.' },
  { name: 'Bastion, the Keeper', faction: 'stone', face: '🏰', hp: 40, skill: 0.75, title: 'Chapter X · The Last Wall',
    taunt: 'I have stood for a thousand years. Stand with me, or fall.', style: '12-health guards and a mountain giant.' },
  { name: 'Vex, Storm Sovereign', faction: 'storm', face: '⚡', hp: 38, skill: 0.85, title: 'Chapter XI · The Tempest Crown',
    taunt: 'Every card you play, I have already countered.', style: 'Near-perfect trades and lethal counting.' },
  { name: 'Seraphelle, Codex Warden', faction: 'ember', face: '🔥', hp: 44, skill: 0.95, title: 'Chapter XII · The Emberfall',
    taunt: 'I wrote the last page of the Codex. It is about you.', style: 'The final exam: wipes, phoenix, perfect play.' },
];

export const MODES_3 = [
  { id: 'campaign', name: '📖 Campaign', blurb: 'Climb 12 chapters, from Pip the Apprentice to Seraphelle, Warden of the Codex. Each rival fields a different faction and a nastier deck.',
    stat: '12 rivals · 24–44 HP · unlock chapters' },
  { id: 'ladder', name: '♾️ Endless Ladder', blurb: 'One rival after another, each stronger than the last. Your health carries over between rungs — how high can the Codex take you?',
    stat: 'Infinite rungs · +2 HP per rung · carry-over health' },
  { id: 'daily', name: '🌅 Daily Seed', blurb: 'One seeded duel a day: same decks, same shuffle, same rival for everyone. Beat it, then beat your own turn count.',
    stat: 'Date-seeded · identical for all players · streaks tracked' },
];

export const DIFFICULTIES = [
  { id: 'story', name: 'Story', rivalHpBonus: -4, skillScale: 0.7 },
  { id: 'duelist', name: 'Duelist', rivalHpBonus: 0, skillScale: 1 },
  { id: 'warden', name: 'Warden', rivalHpBonus: 6, skillScale: 1.25 },
];

// Deterministic RNG (mulberry32) so daily seeds and screenshot staging replay exactly.
export function seededRng(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function dailySeed(date = new Date()) {
  return date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate();
}
