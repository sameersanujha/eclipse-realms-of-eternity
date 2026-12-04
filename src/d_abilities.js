// ECLIPSE — Realms of Eternity: content module (split for reliable publishing)
// ---------------- ABILITIES ----------------
// effect kinds executed by game.js
export const ABILITIES = {
  // --- Mage
  firebolt: { name: 'Firebolt', key: 'Q', glyph: '🔥', desc: 'Hurl a bolt of fire that burns on impact.', cost: 14, cd: 1.1,
    effect: 'projectile', element: 'fire', dmg: 1.5, speed: 720, size: 9, burn: 3, color: '#ff8a3a' },
  frostnova: { name: 'Frost Nova', key: 'E', glyph: '❄', desc: 'Freeze and slow everything around you.', cost: 26, cd: 7,
    effect: 'nova', element: 'ice', dmg: 1.2, radius: 190, slow: 2.6, color: '#8fd4ff' },
  meteorstorm: { name: 'Meteor Storm', key: 'R', glyph: '☄', desc: 'ULTIMATE — Call burning stars down upon the field.', cost: 90, cd: 28,
    effect: 'meteor', element: 'fire', dmg: 3.4, count: 7, radius: 100, delay: 0.6, color: '#ff9a4a', ult: true },

  // --- Druid
  thornvolley: { name: 'Thorn Volley', key: 'Q', glyph: '🌿', desc: 'Loose a volley of poisoned thorns.', cost: 12, cd: 2.2,
    effect: 'projectile', element: 'nature', dmg: 1.1, speed: 620, size: 8, count: 3, spread: 0.28, poison: 5, color: '#9be36a' },
  rejuvenate: { name: 'Rejuvenate', key: 'E', glyph: '🍃', desc: 'Restore health and purge afflictions.', cost: 34, cd: 11,
    effect: 'heal', amount: 0.28, cleanse: true, color: '#8fe08f' },
  wrathofforest: { name: 'Wrath of the Forest', key: 'R', glyph: '🌳', desc: 'ULTIMATE — Raise treants of the old green to fight for you.', cost: 85, cd: 30,
    effect: 'summon', summon: 'evil_treant', count: 3, duration: 18, dmgMult: 0.7, color: '#6ac45a', ult: true },

  // --- Soldier
  shieldbash: { name: 'Shield Bash', key: 'Q', glyph: '🛡', desc: 'Charge forward, stunning all in your path.', cost: 10, cd: 3.4,
    effect: 'dash', dmg: 1.3, distance: 150, stun: 0.8, color: '#e8d08a' },
  warcry: { name: 'War Cry', key: 'E', glyph: '📯', desc: 'Rally your blood: +30% attack and +20% armor for 8s.', cost: 18, cd: 13,
    effect: 'buff', buffs: { atkPct: 0.3, defPct: 0.2 }, duration: 8, color: '#e8c46a' },
  bladestorm: { name: 'Bladestorm', key: 'R', glyph: '⚔', desc: 'ULTIMATE — Become a wheel of steel and judgment.', cost: 80, cd: 26,
    effect: 'spin', dmg: 1.4, radius: 104, spins: 8, color: '#f0e0a0', ult: true },

  // --- Skeleton
  bonespear: { name: 'Bone Spear', key: 'Q', glyph: '🦴', desc: 'Throw a jagged spear of bone that pierces foes.', cost: 9, cd: 1.5,
    effect: 'projectile', element: 'necrotic', dmg: 1.4, speed: 860, size: 7, pierce: 3, color: '#e0dcc0' },
  bonewall: { name: 'Bone Rattle', key: 'E', glyph: '☠', desc: 'Frighten nearby foes, staggering them.', cost: 20, cd: 9,
    effect: 'nova', element: 'necrotic', dmg: 0.7, radius: 210, stun: 1.2, color: '#cfc9a8' },
  bonestorm: { name: 'Bone Storm', key: 'R', glyph: '💀', desc: 'ULTIMATE — A cyclone of splinters and old grudges.', cost: 75, cd: 25,
    effect: 'spin', dmg: 1.2, radius: 118, spins: 10, color: '#f0ecd8', ult: true },

  // --- Necromancer
  souleDrain: { name: 'Soul Drain', key: 'Q', glyph: '🩸', desc: 'Tether a foe and drain its life into yours.', cost: 22, cd: 5.5,
    effect: 'beam', element: 'dark', dmg: 2.2, length: 280, width: 16, lifesteal: 0.6, color: '#c48bff' },
  raisedead: { name: 'Raise Dead', key: 'E', glyph: '⚰', desc: 'Bind a fallen husk to your will.', cost: 28, cd: 14,
    effect: 'summon', summon: 'skeleton', count: 1, duration: 999, dmgMult: 0.8, color: '#a8c87a' },
  armyofdead: { name: 'Army of the Dead', key: 'R', glyph: '🧿', desc: 'ULTIMATE — The grave opens and answers in numbers.', cost: 95, cd: 34,
    effect: 'summon', summon: 'skeleton', count: 4, duration: 22, dmgMult: 0.9, color: '#8ae0b0', ult: true },

  // --- Demon
  hellfire: { name: 'Hellfire', key: 'Q', glyph: '🔥', desc: 'A gout of cursed flame.', cost: 12, cd: 1.6,
    effect: 'projectile', element: 'fire', dmg: 1.6, speed: 640, size: 12, burn: 5, color: '#ff6a3a' },
  bloodpact: { name: 'Blood Pact', key: 'E', glyph: '🩸', desc: 'Spend 12% health for +50% attack for 10s.', cost: 0, cd: 16,
    effect: 'selfbuff', buffs: { atkPct: 0.5 }, duration: 10, selfDamagePct: 0.12, color: '#e05a5a' },
  infernalform: { name: 'Infernal Form', key: 'R', glyph: '👹', desc: 'ULTIMATE — Wings of fire; unleash a burning nova.', cost: 85, cd: 27,
    effect: 'nova', element: 'fire', dmg: 3.0, radius: 230, burn: 8, color: '#ff8a3a', ult: true },

  // --- Spearman
  longthrust: { name: 'Long Thrust', key: 'Q', glyph: '🗡', desc: 'Skewer everything in a line ahead.', cost: 9, cd: 1.7,
    effect: 'projectile', element: 'none', dmg: 1.3, speed: 980, size: 10, pierce: 6, color: '#d8d4c0', noFalloff: true },
  whirl: { name: 'Whirl', key: 'E', glyph: '🌀', desc: 'Sweep the spear in a wide arc.', cost: 16, cd: 3.2,
    effect: 'nova', element: 'none', dmg: 1.5, radius: 150, knockback: 120, color: '#e8e0c8' },
  dragonpierce: { name: 'Dragon Pierce', key: 'R', glyph: '🐉', desc: 'ULTIMATE — Throw the spear of legend through the sky.', cost: 78, cd: 24,
    effect: 'beam', element: 'none', dmg: 4.2, length: 460, width: 26, color: '#f0d890', ult: true },

  // --- Archer
  multishot: { name: 'Multishot', key: 'Q', glyph: '🏹', desc: 'Five arrows, one breath.', cost: 13, cd: 2.4,
    effect: 'projectile', element: 'none', dmg: 0.75, speed: 940, size: 6, count: 5, spread: 0.42, color: '#d8c890' },
  roll: { name: 'Disengage', key: 'E', glyph: '💨', desc: 'Roll away from danger, grazing the air.', cost: 10, cd: 3,
    effect: 'dash', dmg: 0.2, distance: 170, iframe: 0.45, color: '#c8e0c0', backwards: true },
  rainoarrows: { name: 'Rain of Arrows', key: 'R', glyph: '🌧', desc: 'ULTIMATE — Make the sky a problem.', cost: 76, cd: 26,
    effect: 'meteor', element: 'none', dmg: 1.9, count: 10, radius: 70, delay: 0.5, color: '#e8e0b0', ult: true },

  // --- Healer
  mend: { name: 'Mend', key: 'Q', glyph: '✨', desc: 'Quick healing pulse.', cost: 20, cd: 4.5,
    effect: 'heal', amount: 0.22, cleanse: true, color: '#8fe08f' },
  holylance: { name: 'Holy Lance', key: 'E', glyph: '☀', desc: 'A lance of light that burns the wicked.', cost: 24, cd: 3.5,
    effect: 'projectile', element: 'holy', dmg: 1.8, speed: 780, size: 9, pierce: 2, color: '#ffe9a8' },
  sanctuary: { name: 'Sanctuary', key: 'R', glyph: '🕊', desc: 'ULTIMATE — A consecrated ground heals and shields all.', cost: 90, cd: 30,
    effect: 'sanctuary', heal: 0.5, radius: 260, duration: 10, dmg: 0.6, color: '#fff0c0', ult: true },

  // --- Assassin
  shadowstep: { name: 'Shadowstep', key: 'Q', glyph: '🌑', desc: 'Blink through the target; crits are born behind.', cost: 15, cd: 5,
    effect: 'blink', dmg: 1.6, distance: 240, color: '#b07cff' },
  poisonblade: { name: 'Poison Blade', key: 'E', glyph: '🗡', desc: 'Coat your edge: +40% attack speed, poison for 8s.', cost: 18, cd: 12,
    effect: 'buff', buffs: { speedPct: 0.25, critBonus: 0.12 }, duration: 8, color: '#9be36a' },
  deathmark: { name: 'Death Mark', key: 'R', glyph: '☠', desc: 'ULTIMATE — Mark a soul for the quiet.', cost: 80, cd: 25,
    effect: 'strike', element: 'dark', dmg: 7.5, color: '#e05a8a', ult: true },

  // --- Immortal
  godstrike: { name: 'God Strike', key: 'Q', glyph: '⚡', desc: 'A strike that remembers being a god.', cost: 30, cd: 2.2,
    effect: 'strike', element: 'holy', dmg: 3.4, radius: 130, color: '#ffe9a8' },
  timefreeze: { name: 'Time Freeze', key: 'E', glyph: '⏳', desc: 'Hold every foe in place for 4 seconds.', cost: 60, cd: 16,
    effect: 'freezeAll', duration: 4, color: '#a8d8ff' },
  realitybreak: { name: 'Reality Break', key: 'R', glyph: '🌌', desc: 'ULTIMATE — Break the seams of the world.', cost: 150, cd: 40,
    effect: 'meteor', element: 'void', dmg: 5.5, count: 16, radius: 150, delay: 0.35, color: '#c48bff', ult: true },

  // --- Paladin
  divineaegis: { name: 'Divine Aegis', key: 'Q', glyph: '🛡', desc: 'A dawn-lit ward: +50% armor and +15% attack for 10s.', cost: 24, cd: 14,
    effect: 'buff', buffs: { defPct: 0.5, atkPct: 0.15 }, duration: 10, color: '#ffe9a8' },
  hammerdawn: { name: 'Hammer of Dawn', key: 'E', glyph: '🔨', desc: 'Slam the ground; holy light stuns the wicked.', cost: 22, cd: 5,
    effect: 'nova', element: 'holy', dmg: 1.6, radius: 168, stun: 0.6, color: '#ffe9a8' },
  ascension: { name: 'Ascension', key: 'R', glyph: '😇', desc: 'ULTIMATE — Consecrate the field; allies are healed, enemies burned.', cost: 95, cd: 32,
    effect: 'sanctuary', heal: 0.55, radius: 240, duration: 9, dmg: 1.1, color: '#fff0c0', ult: true },

  // --- Warlock
  voidbolt: { name: 'Void Bolt', key: 'Q', glyph: '🌌', desc: 'A bolt of borrowed nothing. Pierces one target.', cost: 13, cd: 1.2,
    effect: 'projectile', element: 'void', dmg: 1.35, speed: 760, size: 9, pierce: 1, color: '#b79bff' },
  soulsiphon: { name: 'Soul Siphon', key: 'E', glyph: '🩸', desc: 'Tether a soul and drink deep.', cost: 26, cd: 6,
    effect: 'beam', element: 'dark', dmg: 2.0, length: 300, width: 18, lifesteal: 0.9, color: '#c48bff' },
  abyssalrift: { name: 'Abyssal Rift', key: 'R', glyph: '🌑', desc: 'ULTIMATE — Open the gate and let the dark fall through.', cost: 100, cd: 30,
    effect: 'meteor', element: 'void', dmg: 3.2, count: 9, radius: 112, delay: 0.4, color: '#c48bff', ult: true },

  // --- Monk
  flurry: { name: 'Flurry', key: 'Q', glyph: '💨', desc: 'Flow through a foe with a blur of strikes.', cost: 10, cd: 3.2,
    effect: 'dash', element: 'none', dmg: 1.1, distance: 132, iframe: 0.35, color: '#f0d0a0' },
  chiburst: { name: 'Chi Burst', key: 'E', glyph: '☯', desc: 'Release the breath; shove everything away.', cost: 18, cd: 6,
    effect: 'nova', element: 'none', dmg: 1.2, radius: 172, knockback: 170, color: '#e0c8a0' },
  thousandfists: { name: 'Thousand Fists', key: 'R', glyph: '👊', desc: 'ULTIMATE — Become the argument.', cost: 80, cd: 26,
    effect: 'spin', element: 'none', dmg: 1.5, radius: 112, spins: 12, color: '#ffe0b0', ult: true },

  // --- generic classless
  strike: { name: 'Strike', key: 'F', glyph: '✸', desc: 'A plain, honest blow.', cost: 0, cd: 1, effect: 'strike', dmg: 1, color: '#d8d4c0' },
};
