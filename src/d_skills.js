// ECLIPSE — Realms of Eternity: content module (split for reliable publishing)
import { CLASSES } from './d_classes.js';

// ---------------- SKILL TREES (4 nodes per class) ----------------
export const SKILL_NODES = {};
for (const c of CLASSES) {
  const names = c.skills;
  SKILL_NODES[c.id] = [
    { name: names[0], desc: '+10% attack damage.', req: 2, bonus: { atkPct: 0.1 } },
    { name: names[1], desc: '+18% max health and +2 armor.', req: 5, bonus: { hpPct: 0.18, def: 2 } },
    { name: names[2], desc: '+6% critical chance and +10% ability power.', req: 8, bonus: { crit: 6, abilityPct: 0.1 } },
    { name: names[3], desc: '+15% all damage and +15% attack speed.', req: 11, bonus: { atkPct: 0.15, attackSpeed: 15 } },
  ];
}

// colors for shapes
export const ELEMENT_COLORS = {
  fire: '#ff8a3a', ice: '#8fd4ff', lightning: '#e8e85a', nature: '#9be36a', dark: '#c48bff',
  holy: '#ffe9a8', blood: '#e05a5a', void: '#b79bff', necrotic: '#b8b48e', poison: '#9be36a', none: '#e8e4d8',
};
