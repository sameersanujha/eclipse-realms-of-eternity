import {
  TILE, T, TILEDEF, BIOMES, CLASSES, ABILITIES, ENEMY_TYPES, RANKS, RANK_BY_ID,
  BOSSES, RARE_SPAWNS, FACTIONS, WEAPON_BASES, ARMOR_BASES, TRINKET_BASES, POTIONS,
  MATERIALS, RARITIES, RARITY_BY_ID, AFFIXES, QUESTS, WORLD_EVENTS, ELEMENT_COLORS,
  SAVE_KEY, META_KEY, SKILL_NODES,
} from './data.js';
import { World } from './world.js';
import { Player, Enemy, Boss, Projectile, Pickup, Ally } from './entities.js';
import {
  mulberry32, clamp, rand, randInt, chance, pick, dist, angleTo, uid, fmt,
} from './utils.js';

const CLASS_MAP = Object.fromEntries(CLASSES.map((c) => [c.id, c]));
const BOSS_MAP = Object.fromEntries(BOSSES.map((b) => [b.id, b]));
const PROJECTILE_STYLES = {
  arrow: { color: '#d8c890', speed: 520, dmg: 0.9, size: 5 },
  bone_arrow: { color: '#e0dcc0', speed: 500, dmg: 0.9, size: 5 },
  venom: { color: '#9be36a', speed: 430, dmg: 0.8, size: 6, status: 'poison' },
  spirit: { color: '#a8d8ff', speed: 360, dmg: 1.0, size: 8, homing: 0.5 },
  soul_bolt: { color: '#c48bff', speed: 420, dmg: 1.1, size: 8, homing: 0.3 },
  shadow_arrow: { color: '#8a6ad0', speed: 540, dmg: 1.0, size: 5 },
  dark_orb: { color: '#8a4a9a', speed: 380, dmg: 1.15, size: 9 },
  spore: { color: '#9be36a', speed: 340, dmg: 0.8, size: 7, status: 'poison' },
  thorn: { color: '#9be36a', speed: 500, dmg: 1.0, size: 5 },
  flame_arrow: { color: '#ff9a4a', speed: 560, dmg: 1.0, size: 6 },
  fireball: { color: '#ff8a3a', speed: 380, dmg: 1.25, size: 10 },
  shadow_orb: { color: '#b06a9a', speed: 400, dmg: 1.1, size: 8 },
  void_bolt: { color: '#b79bff', speed: 460, dmg: 1.2, size: 8 },
  arrow_player: { color: '#e8e0b0', speed: 900, dmg: 1, size: 5 },
};

export class Game {
  constructor(ui, audio) {
    this.ui = ui;
    this.audio = audio;
    this.rng = mulberry32((Date.now() ^ 0x9e3779b9) >>> 0);
    this.world = null;
    this.player = null;
    this.enemies = [];
    this.projectiles = [];
    this.pickups = [];
    this.particles = [];
    this.floatTexts = [];
    this.telegraphs = [];
    this.beams = [];
    this.zones = [];
    this.timers = [];
    this.afterimages = [];
    this.allies = [];
    this.npcs = [];
    this.camera = { x: 0, y: 0, shake: 0, shakeT: 0, zoom: 2 };
    this.time = 0;
    this.dayLength = 360;
    this.timeOfDay = 0.22;
    this.eventTimer = 70;
    this.activeEvent = null;
    this.eventTime = 0;
    this.rep = {};
    for (const f of FACTIONS) this.rep[f.id] = 0;
    this.villageRep = 0;
    this.questState = {};
    this.bossRecords = {};
    this.saint = 0;
    this.spawnTimer = 0;
    this.autosaveTimer = 0;
    this.paused = false;
    this.nearby = null;
    this.interactTarget = null;
    this.meta = this.loadMeta();
    this.currentBiome = 0;
    this.lastSave = 0;
    this.rareSpawned = 0;
    this.tipsShown = {};
    this.admin = { godMode: false, oneShot: false };
    this.runes = [];
  }

  newGame(classId, seedString) {
    const seed = this.hashSeed(seedString);
    this.rng = mulberry32(seed);
    this.world = new World(seed);
    this.seed = seed;
    this.player = new Player(this, classId);
    this.time = 0;
    this.timeOfDay = 0.22;
    this.enemies = [];
    this.projectiles = [];
    this.pickups = [];
    this.particles = [];
    this.floatTexts = [];
    this.telegraphs = [];
    this.beams = [];
    this.zones = [];
    this.timers = [];
    this.allies = [];
    this.afterimages = [];
    this.admin = { godMode: false, oneShot: false };
    this.runes = [];
    this.questState = {};
    this.bossRecords = {};
    this.eventTimer = 80;
    this.activeEvent = null;
    this.eventTime = 0;
    this.spawnTimer = 0;
    this.autosaveTimer = 0;
    this.rep = {};
    for (const f of FACTIONS) this.rep[f.id] = 0;
    this.villageRep = 0;
    this.currentBiome = 0;
    this.camera.x = this.player.x;
    this.camera.y = this.player.y;

    this.npcs = this.world.npcs.map((n) => ({ ...n }));
    this.respawnGuards();
    this.spawnRunes();

    for (let i = 0; i < 26; i++) this.spawnAmbientEnemy(true);
    for (let i = 0; i < 6; i++) {
      const e = this.spawnEnemyNear(0, this.world.village.cx + 520, this.world.village.cy, 'common');
      e.aggro = false;
    }

    this.startQuest('main1');
    this.startQuest('side_forge');
    this.ui.toast('You wake beneath the eclipse. The realms are waiting.', 'good');
    this.ui.refreshFactions();
    this.ui.refreshQuestTracker();
    this.ui.refreshHUD();
    this.ui.refreshInventory();
    this.save();
  }

  hashSeed(str) {
    if (!str || !String(str).trim()) return (Date.now() ^ 0x5f3759df) >>> 0;
    let h = 2166136261;
    const s = String(str);
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  respawnGuards() {
    this.allies = this.allies.filter((a) => a.kind === 'summon' && !a.dead);
    const v = this.world.village;
    const spots = [
      { x: (v.x + 1.5) * TILE, y: (v.y + 1.5) * TILE },
      { x: (v.x + v.w - 1.5) * TILE, y: (v.y + 1.5) * TILE },
      { x: (v.x + 6.5) * TILE, y: (v.y + v.h - 1.5) * TILE },
      { x: (v.x + 11.5) * TILE, y: (v.y + 6.5) * TILE },
    ];
    for (const s of spots) {
      this.allies.push(new Ally(this, {
        kind: 'guard', name: 'Village Guard', x: s.x, y: s.y, hp: 260,
        atk: 16 + this.player.level * 1.5, color: '#9aa0a8', emoji: '💂',
      }));
    }
  }

  update(dt, input) {
    if (!this.world || !this.player) return;
    if (this.paused) return;
    this.time += dt;
    this.timeOfDay = (this.timeOfDay + dt / this.dayLength) % 1;
    this.updateCamera(dt);
    this.updateRunes(dt);

    for (let i = this.timers.length - 1; i >= 0; i--) {
      const t = this.timers[i];
      t.t -= dt;
      if (t.t <= 0) { t.fn(); this.timers.splice(i, 1); }
    }
    for (let i = this.telegraphs.length - 1; i >= 0; i--) {
      const t = this.telegraphs[i];
      t.t += dt;
      if (t.t >= t.delay) {
        if (t.onTrigger) t.onTrigger();
        this.telegraphs.splice(i, 1);
      }
    }
    for (let i = this.beams.length - 1; i >= 0; i--) {
      this.beams[i].life -= dt;
      if (this.beams[i].life <= 0) this.beams.splice(i, 1);
    }
    for (let i = this.zones.length - 1; i >= 0; i--) {
      const z = this.zones[i];
      z.life -= dt;
      z.tick = (z.tick || 0) + dt;
      if (z.life <= 0) { this.zones.splice(i, 1); continue; }
      if (z.tick >= 0.4) {
        z.tick = 0;
        if (z.heal && dist(this.player.x, this.player.y, z.x, z.y) < z.r) {
          this.player.hp = Math.min(this.player.s.hp, this.player.hp + this.player.s.hp * z.heal * 0.4);
        }
        if (z.dmg) {
          for (const e of this.enemies) {
            if (!e.dead && dist(e.x, e.y, z.x, z.y) < z.r) this.damageEnemy(e, z.dmg, { element: 'holy' });
          }
        }
        if (z.spawn) {
          this.summonMinion(z.spawn, z.x + rand(this.rng, -30, 30), z.y + rand(this.rng, -30, 30), null, 0.6);
        }
      }
    }

    if (this.player.dead) {
      this.updateParticles(dt);
      return;
    }

    this.player.update(dt, input);
    this.currentBiome = this.world.regionAt(this.player.x / TILE, this.player.y / TILE);

    for (const e of this.enemies) e.update(dt);
    for (const a of this.allies) a.update(dt);
    for (const p of this.projectiles) p.update(dt);
    for (const p of this.pickups) p.update(dt);

    this.updateSpawning(dt);
    this.updateBosses(dt);
    this.updateEvents(dt);
    this.updateParticles(dt);
    this.updateInteract();

    this.enemies = this.enemies.filter((e) => !e.dead);
    const px = this.player.x, py = this.player.y;
    this.enemies = this.enemies.filter((e) => e.isBoss || e.eventSpawn || dist(e.x, e.y, px, py) < 1800);
    this.allies = this.allies.filter((a) => !a.dead);
    this.projectiles = this.projectiles.filter((p) => !p.dead);
    this.pickups = this.pickups.filter((p) => !p.dead);

    this.ui.updateHUD();

    this.autosaveTimer += dt;
    if (this.autosaveTimer > 25) { this.autosaveTimer = 0; this.save(); }
  }

  updateCamera(dt) {
    const p = this.player;
    const targetX = p.x;
    const targetY = p.y;
    const k = 1 - Math.pow(0.0001, dt);
    this.camera.x += (targetX - this.camera.x) * k;
    this.camera.y += (targetY - this.camera.y) * k;
    if (this.camera.shakeT > 0) {
      this.camera.shakeT -= dt;
      this.camera.sx = rand(this.rng, -1, 1) * this.camera.shake;
      this.camera.sy = rand(this.rng, -1, 1) * this.camera.shake;
    } else { this.camera.sx = 0; this.camera.sy = 0; }
  }

  updateParticles(dt) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const q = this.particles[i];
      q.life -= dt;
      q.x += q.vx * dt;
      q.y += q.vy * dt;
      q.vy += (q.grav || 0) * dt;
      q.vx *= 0.97;
      if (q.life <= 0) this.particles.splice(i, 1);
    }
    for (let i = this.floatTexts.length - 1; i >= 0; i--) {
      const f = this.floatTexts[i];
      f.life -= dt;
      f.y -= 34 * dt;
      if (f.life <= 0) this.floatTexts.splice(i, 1);
    }
    for (let i = this.afterimages.length - 1; i >= 0; i--) {
      const a = this.afterimages[i];
      a.life -= dt;
      if (a.life <= 0) this.afterimages.splice(i, 1);
    }
  }

  updateSpawning(dt) {
    this.spawnTimer -= dt;
    if (this.spawnTimer > 0) return;
    this.spawnTimer = 0.42;
    const cap = 44 + Math.min(22, Math.floor(this.player.level / 2));
    if (this.enemies.length >= cap) return;
    if (this.world.isVillage(this.player.x, this.player.y)) return;
    this.spawnAmbientEnemy(false);
  }

  spawnAmbientEnemy(initial) {
    const p = this.player;
    const biome = this.currentBiome;
    const b = BIOMES[biome];
    const table = b.enemyTable;
    let total = 0;
    for (const [, w] of table) total += w;
    let roll = this.rng() * total;
    let typeId = table[0][0];
    for (const [id, w] of table) { roll -= w; if (roll <= 0) { typeId = id; break; } }
    const a = rand(this.rng, 0, Math.PI * 2);
    const r = initial ? rand(this.rng, 200, 520) : rand(this.rng, 380, 640);
    let x = p.x + Math.cos(a) * r;
    let y = p.y + Math.sin(a) * r;
    if (this.world.isSolidPx(x, y) || this.world.isVillage(x, y)) {
      const w = this.world.randomWalkableNear(this.rng, x, y, 10);
      x = w.x; y = w.y;
    }
    if (this.world.isVillage(x, y)) return;
    if (this.world.regionAt(x / TILE, y / TILE) !== biome) return;
    const rr = this.rng();
    let rank = 'common';
    if (rr > 0.93) rank = 'elite';
    else if (rr > 0.72) rank = 'advanced';
    const dungeon = this.world.isDungeon(Math.floor(x / TILE), Math.floor(y / TILE));
    if (dungeon && this.rng() < 0.5) rank = this.rng() < 0.25 ? 'elite' : 'advanced';

    const rareChance = 0.004 + this.player.s.luck * 0.00012;
    if (this.rng() < rareChance) {
      this.spawnRare(biome, x, y);
      return;
    }
    const e = new Enemy(this, typeId, x, y, { rank, biome });
    this.enemies.push(e);
    if (this.world.isDungeon(Math.floor(x / TILE), Math.floor(y / TILE))) e.aggro = false;
  }

  spawnRare(biome, x, y) {
    const candidates = RARE_SPAWNS.filter((r) => ENEMY_TYPES.find((t) => t.id === r.enemyId));
    const rare = pick(this.rng, candidates);
    const e = new Enemy(this, rare.enemyId, x, y, {
      rank: rare.rank, biome, rare: true, rareData: rare, name: rare.name,
    });
    e.isRare = true;
    e.rareData = rare;
    e.scaleStats(this.player.level);
    e.hp = e.maxHp;
    e.color = rare.color;
    e.xpValue = Math.round(e.xpValue * 2.2);
    e.goldValue = Math.round(e.goldValue * 2.5);
    this.enemies.push(e);
    this.ui.toast(`A rare horror stirs: ${rare.name}!`, 'bad');
    this.ui.banner(rare.name, 'Rare spawn');
    this.audio.sfx('rare');
    this.rareSpawned++;
  }

  spawnEnemyNear(biome, x, y, rank = 'common', typeId = null) {
    const b = BIOMES[biome];
    let id = typeId;
    if (!id) {
      const table = b.enemyTable;
      let total = 0; for (const [, w] of table) total += w;
      let roll = this.rng() * total;
      for (const [tid, w] of table) { roll -= w; if (roll <= 0) { id = tid; break; } }
    }
    const spot = this.world.randomWalkableNear(this.rng, x, y, 7);
    const e = new Enemy(this, id, spot.x, spot.y, { rank, biome });
    e.aggro = true;
    this.enemies.push(e);
    return e;
  }

  updateBosses(dt) {
    const p = this.player;
    for (const [biomeId, spawn] of this.world.bossSpawns) {
      const rec = this.bossRecords[spawn.bossId] || (this.bossRecords[spawn.bossId] = { defeated: false, respawn: 0, alive: false });
      if (rec.respawn > 0) { rec.respawn -= dt; continue; }
      if (rec.alive) continue;
      if (dist(p.x, p.y, spawn.x, spawn.y) < 460) {
        const boss = new Boss(this, spawn.bossId, spawn.x, spawn.y, biomeId);
        this.enemies.push(boss);
        rec.alive = true;
        rec.entity = boss;
      }
    }
    if (this.world.sanctum && this.world.sanctum.unlocked) {
      const rec = this.bossRecords.eternal_guardian || (this.bossRecords.eternal_guardian = { defeated: false, respawn: 0, alive: false });
      if (!rec.alive && rec.respawn <= 0 && !rec.defeated) {
        if (dist(p.x, p.y, this.world.sanctum.guardian.x, this.world.sanctum.guardian.y) < 500) {
          const boss = new Boss(this, 'eternal_guardian', this.world.sanctum.guardian.x, this.world.sanctum.guardian.y, 7);
          this.enemies.push(boss);
          rec.alive = true;
          rec.entity = boss;
        }
      }
      if (rec.respawn > 0) rec.respawn -= dt;
    }
  }

  playerAttack() {
    const p = this.player;
    const w = p.equipment.weapon;
    const kind = w ? w.weaponKind : 'melee';
    const speed = (w ? w.attackSpeedBase : 2) * (1 + p.s.attackSpeed / 100);
    p.attackCd = 1 / speed;
    p.attackAnim = 1;
    this.audio.sfx('swing');
    const atkMult = 0.9 + (p.classId === 'archer' ? 0.04 : 0);
    const base = p.s.atk * atkMult;
    const element = w && w.element ? w.element : 'none';
    if (kind === 'bow' || kind === 'staff') {
      const a = p.aim;
      const color = kind === 'staff'
        ? (ELEMENT_COLORS[element] || '#c8b0ff')
        : '#e8e0b0';
      this.spawnPlayerProjectile(a, base, element, color, kind === 'staff');
      p.mana = Math.max(0, p.mana - (kind === 'staff' ? 2 : 0));
    } else {
      const reach = (w ? w.rangeBase : 46) * (p.classId === 'spearman' ? 1.35 : 1);
      const arc = kind === 'heavy' ? 0.95 : kind === 'dagger' ? 0.55 : 0.8;
      this.slashEffect(p.x, p.y, p.aim, reach, element);
      let hit = 0;
      for (const e of this.enemies) {
        if (e.dead) continue;
        const d = dist(p.x, p.y, e.x, e.y);
        if (d > reach + e.r) continue;
        const a = angleTo(p.x, p.y, e.x, e.y);
        let diff = Math.abs(((a - p.aim + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
        if (diff > arc) continue;
        this.damageEnemy(e, base, {
          element, crit: true, source: p, weaponKind: kind,
          poison: w && element === 'poison' ? 4 : 0,
          burn: w && element === 'fire' ? 3 : 0,
        });
        hit++;
        if (hit > 8) break;
      }
      if (kind === 'heavy' && hit) this.cameraShake(5, 0.15);
    }
  }

  spawnPlayerProjectile(angle, base, element, color, isStaff) {
    const p = this.player;
    const sp = 900 * (p.classId === 'archer' ? 1.15 : 1);
    this.projectiles.push(new Projectile(this, {
      x: p.x + Math.cos(angle) * 18, y: p.y + Math.sin(angle) * 18,
      vx: Math.cos(angle) * sp, vy: Math.sin(angle) * sp,
      damage: base, element, color, owner: 'player', srcPlayer: true,
      radius: isStaff ? 9 : 5, size: isStaff ? 9 : 5, life: 1.1,
      pierce: element === 'lightning' ? 1 : 0,
    }));
  }

  slashEffect(x, y, angle, reach, element) {
    const color = ELEMENT_COLORS[element] || '#f0ead8';
    this.particles.push({
      x, y, vx: 0, vy: 0, life: 0.16, maxLife: 0.16, color, size: 2,
      arc: { angle, reach }, type: 'slash',
    });
    for (let i = 0; i < 4; i++) {
      const a = angle + rand(this.rng, -0.5, 0.5);
      this.particles.push({
        x: x + Math.cos(a) * reach * 0.6, y: y + Math.sin(a) * reach * 0.6,
        vx: Math.cos(a) * 120, vy: Math.sin(a) * 120,
        life: 0.3, maxLife: 0.3, color, size: 2.5, grav: 0,
      });
    }
  }

  damageEnemy(e, amount, opts = {}) {
    if (e.dead) return 0;
    if (e.invuln > 0) return 0;
    const p = this.player;
    const oneShot = this.isOneShot();
    if (oneShot) amount = (e.maxHp || e.hp || 1) * 4 + 9999;
    let dmg = amount;
    let crit = false;
    const critChance = (opts.crit ? p.s.crit : 0) / 100;
    if (chance(this.rng, critChance)) {
      crit = true;
      dmg *= 1.85;
    }
    const el = opts.element || 'none';
    if (el === 'fire') dmg += p.s.fire;
    else if (el === 'poison') dmg += p.s.poison;
    else if (el === 'ice') dmg += p.s.ice;
    if (p.classId === 'assassin' && !e.hasHitPlayer) dmg *= 1.5;
    if (p.classId === 'skeleton') dmg *= 1.03;
    dmg *= 100 / (100 + e.def);
    dmg = Math.max(1, dmg);
    e.hp -= dmg;
    e.hitFlash = 0.14;
    e.aggro = true;
    e.hasHitPlayer = e.hasHitPlayer || false;
    if (opts.poison) e.poison = { t: 5, dps: p.s.atk * 0.18, tick: 0, src: p };
    if (opts.burn) e.burn = { t: 4, dps: p.s.atk * 0.22, tick: 0, src: p };
    if (opts.freeze) { e.freezeTimer = Math.max(e.freezeTimer, opts.freeze); }
    const ls = p.s.lifesteal + (p.classId === 'demon' ? 6 : 0);
    if (ls > 0) p.hp = Math.min(p.s.hp, p.hp + dmg * (ls / 100));
    this.floatText(oneShot ? '∞' : dmg, e.x, e.y - e.r - 8, crit ? '#ffd76a' : '#ff5a5a', crit);
    if (crit) this.audio.sfx('crit'); else this.audio.sfx('hit');
    this.addParticleExplosion(e.x, e.y, ELEMENT_COLORS[el] || '#e8dcc0', crit ? 8 : 4);
    if (el === 'lightning' && opts.chain !== false) this.chainLightning(e, dmg * 0.55, 3);
    if (e.hp <= 0) this.killEnemy(e);
    return dmg;
  }

  chainLightning(from, dmg, jumps) {
    const p = this.player;
    const hit = new Set([from]);
    let cur = from;
    for (let j = 0; j < jumps; j++) {
      let next = null, best = 175;
      for (const e of this.enemies) {
        if (e.dead || hit.has(e)) continue;
        const d = dist(cur.x, cur.y, e.x, e.y);
        if (d < best) { best = d; next = e; }
      }
      if (!next) break;
      this.beams.push({ x1: cur.x, y1: cur.y, x2: next.x, y2: next.y, life: 0.16, color: '#e8e85a', width: 7, arc: true });
      this.damageEnemy(next, dmg, { element: 'lightning', crit: true, source: p, chain: false });
      hit.add(next);
      cur = next;
    }
  }

  damagePlayer(amount, opts = {}) {
    const p = this.player;
    if (!p || p.dead) return;
    if (this.isGodMode()) {
      p.hp = p.s.hp;
      if (chance(this.rng, 0.25)) this.floatText('ETERNAL', p.x, p.y - 26, '#ffe9a8');
      return;
    }
    if (p.iframe > 0 || p.s.invuln) return;
    let dmg = amount;
    const el = opts.element || 'physical';
    dmg *= 100 / (100 + p.s.def);
    if (p.classId === 'soldier' && p.hp < p.s.hp * 0.5) dmg *= 0.88;
    if (p.classId === 'immortal') dmg *= 0.8;
    if (p.buffs.some((b) => b.name === 'Sanctuary')) dmg *= 0.6;
    dmg = Math.max(1, dmg);
    p.hp -= dmg;
    p.hitFlash = 0.2;
    p.iframe = 0.12;
    if (opts.source && opts.source !== 'hazard') opts.source.hasHitPlayer = true;
    if (opts.source && opts.source.isBoss) p.iframe = 0.2;
    this.floatText(dmg, p.x, p.y - 24, '#ff8a8a', false);
    this.audio.sfx('hurt');
    this.cameraShake(4, 0.12);
    if (p.hp <= 0) this.killPlayer();
  }

  killEnemy(e, silent = false) {
    if (e.dead) return;
    e.dead = true;
    const p = this.player;
    p.kills++;
    this.addParticleExplosion(e.x, e.y, e.color || '#e8dcc0', e.isBoss ? 90 : 18);
    this.audio.sfx(e.isBoss ? 'bossdie' : 'kill');
    if (e.isBoss) p.bossKills++;

    if (e.isBoss) {
      const rec = this.bossRecords[e.bossId] || (this.bossRecords[e.bossId] = {});
      rec.alive = false;
      rec.defeated = true;
      rec.respawn = e.bossId === 'eternal_guardian' ? 0 : 300;
      this.ui.hideBoss();
      this.cameraShake(20, 1);
      this.ui.banner(e.data.name + ' FALLS', e.data.epithet);
      this.onBossKilled(e);
    }

    if (!silent) this.dropLoot(e);

    this.progressKill(e);

    if (!e.isBoss) this.changeRep(e.faction, -1.1, true);
    else this.changeRep(e.faction, -6, false);

    p.addXp(e.xpValue);
    this.ui.refreshHUD();
  }

  dropLoot(e) {
    const p = this.player;
    const luck = 1 + p.s.luck / 140 + (p.classId === 'skeleton' ? 0.3 : 0);
    const gold = Math.max(1, Math.round(e.goldValue * rand(this.rng, 0.8, 1.3)));
    this.pickups.push(new Pickup(this, e.x, e.y, null, gold));
    if (e.isBoss) {
      const data = e.data;
      const items = 3;
      for (let i = 0; i < items; i++) {
        const rarity = this.rollRarity(2 + e.phase, true);
        this.pickups.push(new Pickup(this, e.x + rand(this.rng, -40, 40), e.y + rand(this.rng, -40, 40),
          this.makeItem({ tier: Math.min(5, 2 + Math.floor(this.player.level / 7)), rarity })));
      }
      if (data.id !== 'eternal_guardian') {
        const frag = this.makeItem({ material: 'fragment', count: 1 });
        this.pickups.push(new Pickup(this, e.x + 20, e.y - 10, frag));
      }
      this.pickups.push(new Pickup(this, e.x - 22, e.y + 12, this.makeItem({ potion: 'immortality' })));
      return;
    }
    if (e.isRare) {
      const rarity = this.rollRarity(6, true);
      this.pickups.push(new Pickup(this, e.x + 14, e.y, this.makeItem({ tier: Math.min(5, 2 + Math.floor(p.level / 6)), rarity })));
      this.pickups.push(new Pickup(this, e.x - 14, e.y, this.makeItem({ material: 'essence', count: 2 })));
      return;
    }
    if (chance(this.rng, 0.35 * luck)) {
      this.pickups.push(new Pickup(this, e.x, e.y, this.makeItem({ material: pick(this.rng, ['iron', 'bone', 'shadow', 'essence', 'ember']) })));
    }
    if (chance(this.rng, 0.22 * luck)) {
      this.pickups.push(new Pickup(this, e.x + 8, e.y + 8, this.makeItem({ potion: pick(this.rng, ['health', 'health', 'mana', 'strength', 'defense']) })));
    }
    const gearChance = (0.09 + (e.rank.mult - 1) * 0.03) * luck;
    if (chance(this.rng, gearChance)) {
      const tier = clamp(BIOMES[e.biome].tier <= 2 ? 1 : BIOMES[e.biome].tier <= 4 ? 2 : 3, 1, 4);
      this.pickups.push(new Pickup(this, e.x - 6, e.y + 6,
        this.makeItem({ tier, rarity: this.rollRarity(e.rank.mult, false), level: p.level })));
    }
    if (e.isBoss) this.pickups.push(new Pickup(this, e.x, e.y, this.makeItem({ potion: 'health', count: 3 })));
  }

  onBossKilled(boss) {
    const id = boss.bossId;
    const def = boss.data;
    for (const [qid, st] of Object.entries(this.questState)) {
      if (st.state !== 'active') continue;
      const quest = QUESTS.find((q) => q.id === qid);
      if (!quest) continue;
      quest.objectives.forEach((o, i) => {
        if (o.type === 'boss' && o.bossId === id) st.progress[i] = 1;
      });
      this.checkQuestCompletion(qid);
    }
    if (id === 'eternal_guardian') {
      this.ui.banner('THE THRONE IS OPEN', 'Immortality waits');
    }
    this.changeRep(def.faction, -8, false);
  }

  killPlayer() {
    const p = this.player;
    if (p.dead) return;
    if (p.classId === 'immortal') {
      if (!p.reviveTimer || p.reviveTimer <= 0) {
        p.reviveTimer = 300;
        p.hp = p.s.hp * 0.5;
        p.iframe = 2;
        this.ui.banner('RESURRECTION', 'Eternity is not finished with you');
        this.addParticleExplosion(p.x, p.y, '#ffe9a8', 80);
        this.audio.sfx('levelup');
        return;
      }
    }
    p.dead = true;
    p.hp = 0;
    this.audio.sfx('death');
    this.projectiles = [];
    this.telegraphs = [];
    const lost = Math.floor(p.gold * 0.1);
    p.gold -= lost;
    this.ui.showDeath(lost);
    this.meta.deaths = (this.meta.deaths || 0) + 1;
    this.saveMeta();
  }

  revivePlayer() {
    const p = this.player;
    p.dead = false;
    p.hp = Math.round(p.s.hp * 0.6);
    p.mana = Math.round(p.s.mana * 0.6);
    const s = this.world.playerStart();
    p.x = s.x;
    p.y = s.y;
    p.iframe = 3;
    this.enemies = this.enemies.filter((e) => e.isBoss ? true : dist(e.x, e.y, p.x, p.y) > 900);
    this.ui.closePanels();
    this.ui.refreshHUD();
  }

  useAbility(index) {
    const p = this.player;
    const ab = p.abilities[index];
    if (!ab) return;
    if (p.mana < ab.cost) { this.ui.toast('Not enough mana.', 'bad'); return; }
    if (p.cooldowns[index] > 0) { this.ui.toast('On cooldown.', 'bad'); return; }
    p.mana -= ab.cost;
    p.cooldowns[index] = ab.cd * (p.classId === 'mage' ? 0.85 : 1);
    this.audio.sfx('ability');
    ab.cast(this, p);
    this.ui.refreshHUD();
  }

  usePotion(item) {
    const p = this.player;
    const eff = item.effect;
    if (!eff) return;
    if (eff.heal) p.hp = Math.min(p.s.hp, p.hp + p.s.hp * eff.heal);
    if (eff.mana) p.mana = Math.min(p.s.mana, p.mana + p.s.mana * eff.mana);
    if (eff.buff) {
      p.buffs.push({ name: item.name, t: eff.duration || 15, maxT: eff.duration || 15, mods: eff.buff });
      p.recalc();
    }
    this.audio.sfx('drink');
    this.addParticleExplosion(p.x, p.y, item.color || '#8fe08f', 16);
    p.consumeItem(item.baseId, 1);
    this.ui.refreshHUD();
    this.ui.refreshInventory();
  }

  collectItem(item) {
    if (item.kind === 'material' && item.baseId === 'fragment') {
      this.player.fragments = this.player.countItem('fragment') + (item.count || 1);
    }
    const added = this.player.addItem(item);
    if (!added) return;
    this.audio.sfx('pickup');
    const color = item.color || '#d8b45a';
    this.ui.toast(`${item.icon || '◈'} ${item.name}${item.count > 1 ? ' ×' + item.count : ''}`, item.rarity === 'divine' ? 'good' : 'loot');
    this.floatText(item.name, this.player.x, this.player.y - 30, color);
    if (item.baseId === 'fragment') {
      this.ui.toast(`Fragments of Eternity: ${this.player.countItem('fragment')} / 5`, 'good');
    }
    this.checkCollectQuests(item);
    this.ui.refreshInventory();
  }

  availableQuests() {
    return QUESTS.filter((q) => (q.type === 'side' || q.type === 'faction')
      && !this.questState[q.id]
      && (!q.requireRep || (this.rep[q.faction] || 0) >= q.requireRep)).slice(0, 5);
  }

  startQuest(id) {
    if (this.questState[id]) return;
    const quest = QUESTS.find((q) => q.id === id);
    if (!quest) return;
    this.questState[id] = {
      state: 'active',
      progress: quest.objectives.map((o) => (o.type === 'collect' ? this.player.countItem(o.itemId) : 0)),
    };
    this.ui.toast(`New quest — ${quest.name}`, 'good');
    this.ui.refreshQuestTracker();
  }

  progressKill(enemy) {
    const biome = this.world.regionAt(enemy.x / TILE, enemy.y / TILE);
    for (const [qid, st] of Object.entries(this.questState)) {
      if (st.state !== 'active') continue;
      const quest = QUESTS.find((q) => q.id === qid);
      if (!quest) continue;
      let changed = false;
      quest.objectives.forEach((o, i) => {
        if (o.type !== 'kill') return;
        if (st.progress[i] >= o.count) return;
        if (o.biome !== undefined && biome !== o.biome) return;
        if (o.faction && enemy.faction !== o.faction) return;
        st.progress[i]++;
        changed = true;
      });
      if (changed) this.checkQuestCompletion(qid);
    }
  }

  checkCollectQuests(item) {
    for (const [qid, st] of Object.entries(this.questState)) {
      if (st.state !== 'active') continue;
      const quest = QUESTS.find((q) => q.id === qid);
      if (!quest) continue;
      let changed = false;
      quest.objectives.forEach((o, i) => {
        if (o.type !== 'collect') return;
        const c = Math.min(o.count, this.player.countItem(o.itemId));
        if (c !== st.progress[i]) { st.progress[i] = c; changed = true; }
      });
      if (changed) this.checkQuestCompletion(qid);
    }
  }

  checkQuestCompletion(id) {
    const quest = QUESTS.find((q) => q.id === id);
    const st = this.questState[id];
    if (!quest || !st || st.state !== 'active') return;
    const done = quest.objectives.every((o, i) => st.progress[i] >= (o.count ?? 1));
    if (!done) { this.ui.refreshQuestTracker(); return; }
    st.state = 'done';
    this.grantQuestRewards(quest);
    this.ui.questComplete(quest);
    if (quest.next) {
      this.timers.push({ t: 2.2, fn: () => this.startQuest(quest.next) });
    }
    this.ui.refreshQuestTracker();
  }

  grantQuestRewards(quest) {
    const r = quest.rewards;
    if (r.xp) this.player.addXp(r.xp);
    if (r.gold) { this.player.gold += r.gold; }
    if (r.items) {
      for (const it of r.items) {
        const item = this.makeItem({ tier: it.item.tier, rarity: it.item.rarity, level: this.player.level });
        this.player.addItem(item);
        this.ui.toast(`Reward — ${item.name}`, 'loot');
      }
    }
    if (r.fragment) {
      this.player.addItem(this.makeItem({ material: 'fragment', count: r.fragment }));
      this.ui.toast('Reward — Fragment of Eternity', 'good');
    }
    if (r.rep) {
      for (const [fac, amt] of Object.entries(r.rep)) this.changeRep(fac, amt, false);
    }
    if (r.unlockImmortal) this.unlockImmortal();
    this.audio.sfx('quest');
    this.ui.refreshInventory();
  }

  unlockImmortal() {
    if (this.meta.unlockedImmortal) return;
    this.meta.unlockedImmortal = true;
    this.saveMeta();
    this.ui.banner('THE IMMORTAL AWAKENS', 'A secret class is now available');
    this.ui.toast('Secret class unlocked: THE IMMORTAL. Begin a new game to walk as a god.', 'good');
    this.audio.sfx('levelup');
  }

  changeRep(factionId, amount, aggressive) {
    if (!(factionId in this.rep)) return;
    const before = this.rep[factionId];
    this.rep[factionId] = clamp(before + amount, -100, 100);
    if (aggressive) {
      const fac = FACTIONS.find((f) => f.id === factionId);
      if (fac) for (const r of fac.rivals) this.rep[r] = clamp(this.rep[r] - amount * 0.35, -100, 100);
      this.villageRep = clamp(this.villageRep + 0.4, -100, 100);
      const threshold = Math.floor(before / 20) !== Math.floor(this.rep[factionId] / 20);
      if (threshold) this.ui.refreshFactions();
    } else {
      this.ui.refreshFactions();
    }
  }

  repLabel(v) {
    if (v <= -60) return 'Hated';
    if (v < -10) return 'Hostile';
    if (v < 25) return 'Neutral';
    if (v < 60) return 'Friendly';
    return 'Honored';
  }

  isFactionFriendly(factionId) {
    return (this.rep[factionId] || 0) >= 25;
  }

  factionOfBiome(biomeId) {
    const b = BIOMES[biomeId];
    const first = b.enemyTable[0][0];
    const t = ENEMY_TYPES.find((e) => e.id === first);
    return t ? t.faction : null;
  }

  updateEvents(dt) {
    if (this.activeEvent) {
      this.eventTime -= dt;
      if (this.eventTime <= 0) {
        this.ui.toast(`${this.activeEvent.name} has ended.`, 'good');
        this.ui.worldEvent(null);
        this.activeEvent = null;
        this.enemies = this.enemies.filter((e) => !e.eventSpawn);
        this.respawnGuards();
      }
      return;
    }
    this.eventTimer -= dt;
    if (this.eventTimer > 0) return;
    this.eventTimer = rand(this.rng, 85, 130);
    this.triggerWorldEvent();
  }

  triggerWorldEvent() {
    const night = this.timeOfDay > 0.62 || this.timeOfDay < 0.08;
    const tier = BIOMES[this.currentBiome].tier;
    const pool = WORLD_EVENTS.filter((ev) => ev.minTier <= tier + 1 && (!ev.nightOnly || night));
    if (!pool.length) return;
    let total = pool.reduce((a, e) => a + e.weight, 0);
    let roll = this.rng() * total;
    let ev = pool[0];
    for (const e of pool) { roll -= e.weight; if (roll <= 0) { ev = e; break; } }
    this.activeEvent = ev;
    this.eventTime = ev.duration;
    this.ui.banner(ev.name, ev.desc);
    this.ui.worldEvent(`${ev.name} — ${Math.ceil(this.eventTime)}s`);
    this.audio.sfx('event');
    this.spawnEventForces(ev.id);
  }

  spawnEventForces(id) {
    const v = this.world.village;
    const nearVillage = id === 'demon_invasion' || id === 'skeleton_army' || id === 'dragon_attack';
    const cx = nearVillage ? v.cx : this.player.x;
    const cy = nearVillage ? v.cy : this.player.y;
    const spawn = (type, n, rank, biome) => {
      for (let i = 0; i < n; i++) {
        const a = rand(this.rng, 0, Math.PI * 2);
        const r = nearVillage ? rand(this.rng, 200, 380) : rand(this.rng, 300, 520);
        const e = this.spawnEnemyNear(biome ?? this.currentBiome, cx + Math.cos(a) * r, cy + Math.sin(a) * r, rank, type);
        e.eventSpawn = true;
        e.life = this.eventTime + 4;
      }
    };
    switch (id) {
      case 'demon_invasion': spawn('demon_warrior', 4, 'advanced', 4); spawn('hellhound', 3, 'common', 4); spawn('fire_mage', 2, 'advanced', 4); break;
      case 'skeleton_army': spawn('skeleton', 5, 'common', 5); spawn('skeleton_archer', 3, 'advanced', 5); spawn('death_knight', 1, 'elite', 5); break;
      case 'dragon_attack': spawn('young_dragon', 1, 'elite', 6); spawn('wyvern', 3, 'advanced', 6); break;
      case 'bandit_ambush': spawn('dark_assassin', 3, 'advanced'); spawn('shadow_archer', 3, 'common'); break;
      case 'corrupted_outbreak': spawn('poisonous_plant', 4, 'common', 1); spawn('corrupted_druid', 2, 'advanced', 1); spawn('swamp_monster', 1, 'elite', 1); break;
      case 'void_portal': {
        this.zones.push({ x: this.player.x + 200, y: this.player.y, r: 70, life: this.eventTime, color: '#c48bff', kind: 'portal', spawn: 'void_warrior', tick: 0 });
        spawn('void_warrior', 3, 'advanced', 7);
        spawn('corrupted_mage', 2, 'advanced', 7);
        break;
      }
      case 'patrol': {
        const facs = ['demon_legion', 'undead_army', 'dragon_dominion', 'dark_kingdom'];
        const fac = pick(this.rng, facs);
        const type = fac === 'demon_legion' ? 'demon_knight' : fac === 'undead_army' ? 'death_knight' : fac === 'dragon_dominion' ? 'dragon_knight' : 'cursed_knight';
        spawn(type, 1, 'elite');
        for (let i = 0; i < 4; i++) {
          const t2 = fac === 'demon_legion' ? 'demon_warrior' : fac === 'undead_army' ? 'skeleton' : fac === 'dragon_dominion' ? 'wyvern' : 'evil_soldier';
          spawn(t2, 1, 'advanced');
        }
        break;
      }
      case 'night_invasion': spawn('zombie', 5, 'common'); spawn('ghost', 3, 'advanced'); spawn('vampire', 1, 'elite'); break;
    }
    this.cameraShake(6, 0.4);
  }

  updateInteract() {
    const p = this.player;
    let best = null, bestD = 90;
    for (const npc of this.npcs) {
      const d = dist(p.x, p.y, npc.x, npc.y);
      if (d < bestD) { bestD = d; best = npc; }
    }
    let doorDist = 1e9;
    if (this.world.sanctum) {
      const dx = (this.world.sanctum.door.x + 0.5) * TILE;
      const dy = (this.world.sanctum.door.y + 0.5) * TILE;
      doorDist = dist(p.x, p.y, dx, dy);
      if (doorDist < 110 && doorDist < bestD) {
        best = { id: 'sanctum', name: 'Sealed Sanctum', role: this.world.sanctum.unlocked ? 'Open' : 'Requires 5 Fragments', emoji: '🚪', x: dx, y: dy, dialog: 'sanctum' };
        bestD = doorDist;
      }
    }
    this.interactTarget = best;
    if (best) this.ui.prompt(`Press F — ${best.name}`);
    else this.ui.prompt(null);
  }

  interact() {
    const t = this.interactTarget;
    if (!t) return;
    if (t.id === 'sanctum') {
      if (this.world.sanctum.unlocked) {
        this.ui.toast('The sanctum waits inside.', 'good');
      } else if (this.player.countItem('fragment') >= 5) {
        this.world.openSanctum();
        this.ui.banner('THE SEAL BREAKS', 'Five fragments spent. Eternity answers.');
        this.addParticleExplosion((t.x), (t.y), '#f0d060', 80);
        this.player.consumeItem('fragment', 5);
        this.changeRep('void_cult', -10, false);
        this.audio.sfx('phase');
      } else {
        this.ui.toast(`The seal needs 5 Fragments of Eternity. You have ${this.player.countItem('fragment')}.`, 'bad');
      }
      return;
    }
    if (t.dialog === 'board') this.ui.openDialogue(t);
    else if (t.dialog === 'healer') this.ui.healerDialog(t);
    else if (t.dialog === 'inn') this.ui.innDialog(t);
    else this.ui.openDialogue(t);
  }

  getShopItems(type) {
    const p = this.player;
    const tier = clamp(Math.ceil(p.level / 6), 1, 5);
    const items = [];
    if (type === 'general') {
      for (const pot of POTIONS.filter((x) => x.tier <= Math.min(4, Math.ceil(p.level / 5)))) {
        items.push({ item: this.makeItem({ potion: pot.id }), price: pot.price });
      }
      for (let i = 0; i < 4; i++) {
        const it = this.makeItem({ tier: Math.max(1, tier - 1), rarity: 'uncommon', level: p.level });
        items.push({ item: it, price: Math.round(it.value * 1.4) });
      }
    } else if (type === 'smith') {
      for (let i = 0; i < 3; i++) {
        const it = this.makeItem({ tier, rarity: i === 2 ? 'rare' : 'uncommon', level: p.level });
        items.push({ item: it, price: Math.round(it.value * 1.5) });
      }
      for (let i = 0; i < 2; i++) {
        const it = this.makeItem({ tier, rarity: 'rare', level: p.level });
        if (it.kind === 'weapon') it.kind = 'armor';
        items.push({ item: it, price: Math.round(it.value * 1.6) });
      }
      items.push({ item: this.makeItem({ material: 'iron', count: 3 }), price: 60 });
    } else if (type === 'faction') {
      const friendly = FACTIONS.filter((f) => this.isFactionFriendly(f.id));
      if (!friendly.length) return [];
      for (const f of friendly) {
        const it = this.makeItem({ tier: Math.min(5, tier + 1), rarity: 'epic', level: p.level });
        it.name = `${f.name} ${it.name}`;
        it.faction = f.id;
        items.push({ item: it, price: Math.round(it.value * 1.7) });
        items.push({ item: this.makeItem({ potion: 'immortality' }), price: 380 });
      }
    }
    return items;
  }

  buyItem(shopItem) {
    const p = this.player;
    if (p.gold < shopItem.price) { this.ui.toast('Not enough gold.', 'bad'); return false; }
    p.gold -= shopItem.price;
    p.addItem(shopItem.item);
    this.audio.sfx('coin');
    this.ui.toast(`Bought ${shopItem.item.name}`, 'good');
    this.ui.refreshHUD();
    this.ui.refreshInventory();
    return true;
  }

  sellItem(item) {
    const price = Math.max(1, Math.round((item.value || 20) * 0.4));
    this.player.inventory = this.player.inventory.filter((i) => i !== item);
    this.player.gold += price;
    this.ui.toast(`Sold ${item.name} for ${price}g`, 'good');
    this.audio.sfx('coin');
    this.ui.refreshHUD();
    this.ui.refreshInventory();
  }

  isGodMode() {
    return this.admin.godMode || (this.player && this.player.classId === 'immortal');
  }

  isOneShot() {
    return this.admin.oneShot || (this.player && this.player.classId === 'immortal');
  }

  spawnRunes() {
    this.runes = [];
    const kinds = ['heal', 'mana', 'power', 'haste', 'ward'];
    let i = 0;
    for (let ry = 0; ry < 2; ry++) {
      for (let rx = 0; rx < 4; rx++) {
        const tx = rx * 50 + 25, ty = ry * 60 + 30;
        const spot = this.world.randomWalkableNear(this.rng, (tx + 0.5) * TILE, (ty + 0.5) * TILE, 14);
        this.runes.push({ x: spot.x, y: spot.y, kind: kinds[i % kinds.length], ready: true, cd: 0, t: i });
        i++;
      }
    }
    const v = this.world.village;
    const s = this.world.randomWalkableNear(this.rng, (v.x + 8.5) * TILE, (v.y + 9.5) * TILE, 5);
    this.runes.push({ x: s.x, y: s.y, kind: 'power', ready: true, cd: 0, t: 9 });
  }

  updateRunes(dt) {
    const p = this.player;
    if (!p) return;
    for (const r of this.runes) {
      if (!r.ready) {
        r.cd -= dt;
        if (r.cd <= 0) { r.ready = true; this.addParticleExplosion(r.x, r.y, '#f0d890', 10); }
        continue;
      }
      r.t = (r.t || 0) + dt;
      if (dist(p.x, p.y, r.x, r.y) < 36) this.activateRune(r);
    }
  }

  activateRune(r) {
    const p = this.player;
    const defs = {
      heal: { name: 'Font of Dawn', color: '#8fe08f', mods: {} },
      mana: { name: 'Well of Stars', color: '#8fb8ff', mods: { manaRegen: 4 } },
      power: { name: 'Rune of Fury', color: '#ff9a5a', mods: { atkPct: 0.35 } },
      haste: { name: 'Rune of Wind', color: '#a8e8d8', mods: { speedPct: 0.3, attackSpeed: 25 } },
      ward: { name: 'Rune of Warding', color: '#ffe9a8', mods: { defPct: 0.45 } },
    };
    const d = defs[r.kind] || defs.heal;
    if (r.kind === 'heal') {
      const before = p.hp;
      p.hp = Math.min(p.s.hp, p.hp + p.s.hp * 0.45);
      this.floatText('+' + Math.round(p.hp - before), p.x, p.y - 28, '#8fe08f');
    } else if (r.kind === 'mana') {
      const before = p.mana;
      p.mana = Math.min(p.s.mana, p.mana + p.s.mana * 0.6);
      this.floatText('+' + Math.round(p.mana - before), p.x, p.y - 22, '#8fb8ff');
    } else {
      p.buffs.push({ name: d.name, t: 18, maxT: 18, mods: d.mods });
      p.recalc();
    }
    this.addParticleExplosion(r.x, r.y, d.color, 34);
    this.floatText(d.name, p.x, p.y - 34, d.color);
    this.audio.sfx('pickup');
    this.ui.toast(`${d.name} — ${r.kind === 'heal' ? 'wounds closed' : r.kind === 'mana' ? 'mana restored' : 'boon granted'}`, 'good');
    r.ready = false;
    r.cd = 45;
    this.save();
  }

  adminToggle(key) {
    this.admin[key] = !this.admin[key];
    const on = this.admin[key];
    this.ui.toast(`${key === 'godMode' ? 'God mode' : 'One-shot'} ${on ? 'enabled' : 'disabled'}`, on ? 'good' : 'bad');
    this.ui.refreshHUD();
  }

  adminLevel(n = 5) {
    const p = this.player;
    p.level += n;
    p.skillPoints += n;
    p.statsDirty = true;
    p.recalc();
    p.hp = p.s.hp;
    p.mana = p.s.mana;
    this.ui.toast(`+${n} levels. You are now level ${p.level}.`, 'good');
    this.ui.levelUpDirty();
    this.ui.refreshHUD();
  }

  adminGold(n = 5000) {
    this.player.gold += n;
    this.ui.toast(`+${n} gold.`, 'good');
    this.ui.refreshHUD();
  }

  adminHeal() {
    const p = this.player;
    p.hp = p.s.hp;
    p.mana = p.s.mana;
    p.buffs = p.buffs.filter((b) => !b.negative);
    p.dead = false;
    p.recalc();
    this.ui.toast('Fully restored.', 'good');
    this.ui.refreshHUD();
  }

  adminDivine() {
    const it = this.makeItem({ tier: 5, rarity: 'divine', level: Math.max(1, this.player.level) });
    this.player.addItem(it);
    this.ui.toast(`Granted: ${it.name}`, 'good');
    this.ui.refreshInventory();
  }

  adminUnlock() {
    if (this.meta.unlockedImmortal) { this.ui.toast('The Immortal is already unsealed.', 'bad'); return; }
    this.unlockImmortal();
  }

  adminClear() {
    for (const e of this.enemies) if (!e.isBoss) e.dead = true;
    this.enemies = this.enemies.filter((e) => !e.dead);
    this.projectiles = [];
    this.ui.toast('Hostiles cleared.', 'good');
  }

  adminSpawnBoss() {
    const ids = ['skeleton_king', 'inferno', 'malachar', 'vorthax', 'azrael', 'nexus'];
    this.adminBossIdx = ((this.adminBossIdx || 0) + 1) % ids.length;
    const id = ids[this.adminBossIdx];
    const boss = new Boss(this, id, this.player.x + 150, this.player.y, this.currentBiome);
    this.enemies.push(boss);
    this.ui.toast(`Summoned ${boss.data.name}.`, 'bad');
    this.audio.sfx('boss');
  }

  adminTeleport(biome) {
    const rx = biome % 4, ry = Math.floor(biome / 4);
    const spot = this.world.randomWalkableNear(this.rng, (rx * 50 + 25.5) * TILE, (ry * 60 + 30.5) * TILE, 16);
    this.player.x = spot.x;
    this.player.y = spot.y;
    this.camera.x = spot.x;
    this.camera.y = spot.y;
    this.enemies = this.enemies.filter((e) => e.isBoss);
    this.ui.closePanels();
    const b = this.world.biomeAtPx(spot.x, spot.y);
    this.ui.toast(`Travelled to ${b ? b.name : 'the realms'}.`, 'good');
  }

  addParticleExplosion(x, y, color, n = 12) {
    for (let i = 0; i < n; i++) {
      const a = rand(this.rng, 0, Math.PI * 2);
      const sp = rand(this.rng, 20, 180);
      this.particles.push({
        x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
        life: rand(this.rng, 0.25, 0.7), maxLife: 0.7, color, size: rand(this.rng, 1.6, 3.6),
        grav: 0,
      });
    }
  }

  floatText(value, x, y, color = '#f2e6c8', crit = false) {
    this.floatTexts.push({
      text: typeof value === 'number' ? Math.round(value).toString() : value,
      x: x + rand(this.rng, -6, 6), y, life: 0.85, maxLife: 0.85, color, crit,
    });
  }

  addAfterimage(x, y, color) {
    this.afterimages.push({ x, y, color, life: 0.24, maxLife: 0.24 });
  }

  addTelegraph(cfg) {
    this.telegraphs.push({ t: 0, ...cfg });
  }

  cameraShake(mag, dur) {
    this.camera.shake = Math.max(this.camera.shake, mag);
    this.camera.shakeT = Math.max(this.camera.shakeT, dur);
  }

  playerLevelTier() { return clamp(Math.ceil(this.player.level / 6), 1, 5); }

  save() {
    if (!this.player || !this.world) return;
    try {
      const p = this.player;
      const data = {
        v: 1, seed: this.seed, classId: p.classId,
        player: {
          level: p.level, xp: p.xp, skillPoints: p.skillPoints, learned: p.learned,
          hp: p.hp, mana: p.mana, gold: p.gold, x: p.x, y: p.y,
          inventory: p.inventory, equipment: p.equipment, buffs: [],
          fragments: p.fragments, kills: p.kills, bossKills: p.bossKills, playTime: p.playTime,
          reviveTimer: p.reviveTimer || 0,
        },
        questState: this.questState,
        rep: this.rep, villageRep: this.villageRep,
        bossRecords: Object.fromEntries(Object.entries(this.bossRecords).map(([k, v]) => [k, { defeated: v.defeated, respawn: v.respawn }])),
        time: this.time, timeOfDay: this.timeOfDay,
        sanctum: this.world.sanctum ? this.world.sanctum.unlocked : false,
      };
      localStorage.setItem(SAVE_KEY, JSON.stringify(data));
      this.lastSave = Date.now();
    } catch (err) {
      console.warn('Save failed', err);
    }
  }

  hasSave() {
    try { return !!localStorage.getItem(SAVE_KEY); } catch { return false; }
  }

  load() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return false;
      const d = JSON.parse(raw);
      if (!d || !d.classId) return false;
      this.rng = mulberry32(d.seed);
      this.world = new World(d.seed);
      this.seed = d.seed;
      this.player = new Player(this, d.classId);
      this.enemies = [];
      this.projectiles = [];
      this.pickups = [];
      this.particles = [];
      this.floatTexts = [];
      this.telegraphs = [];
      this.beams = [];
      this.zones = [];
      this.timers = [];
      this.allies = [];
      this.afterimages = [];
      const p = this.player, pd = d.player;
      p.level = pd.level;
      p.xp = pd.xp;
      p.skillPoints = pd.skillPoints || 0;
      p.learned = pd.learned || [];
      p.gold = pd.gold || 0;
      p.x = pd.x; p.y = pd.y;
      p.inventory = pd.inventory || [];
      p.equipment = { weapon: null, armor: null, trinket: null, ...(pd.equipment || {}) };
      p.fragments = pd.fragments || 0;
      p.kills = pd.kills || 0;
      p.bossKills = pd.bossKills || 0;
      p.playTime = pd.playTime || 0;
      p.reviveTimer = pd.reviveTimer || 0;
      p.recalc();
      p.hp = Math.min(pd.hp || p.s.hp, p.s.hp);
      p.mana = Math.min(pd.mana || p.s.mana, p.s.mana);
      this.questState = d.questState || {};
      this.rep = { ...this.rep, ...(d.rep || {}) };
      this.villageRep = d.villageRep || 0;
      this.bossRecords = d.bossRecords || {};
      for (const [k, v] of Object.entries(this.bossRecords)) { v.alive = false; }
      this.time = d.time || 0;
      this.timeOfDay = d.timeOfDay || 0.22;
      this.camera.x = p.x; this.camera.y = p.y;
      if (d.sanctum) this.world.openSanctum();
      this.npcs = this.world.npcs.map((n) => ({ ...n }));
      this.respawnGuards();
      this.currentBiome = this.world.regionAt(p.x / TILE, p.y / TILE);
      this.enemies = [];
      for (let i = 0; i < 20; i++) this.spawnAmbientEnemy(true);
      this.ui.refreshHUD();
      this.ui.refreshInventory();
      this.ui.refreshQuestTracker();
      this.ui.refreshFactions();
      this.ui.toast('The realms remember you.', 'good');
      return true;
    } catch (err) {
      console.warn('Load failed', err);
      return false;
    }
  }

  loadMeta() {
    try {
      const raw = localStorage.getItem(META_KEY);
      return raw ? JSON.parse(raw) : { unlockedImmortal: false, bestLevel: 1, deaths: 0 };
    } catch {
      return { unlockedImmortal: false, bestLevel: 1, deaths: 0 };
    }
  }

  saveMeta() {
    try {
      this.meta.bestLevel = Math.max(this.meta.bestLevel || 1, this.player ? this.player.level : 1);
      localStorage.setItem(META_KEY, JSON.stringify(this.meta));
    } catch { /* ignore */ }
  }

  deleteSave() {
    try { localStorage.removeItem(SAVE_KEY); } catch { /* ignore */ }
  }

  dayLabel() {
    const t = this.timeOfDay;
    if (t < 0.08) return '☾ Deep Night';
    if (t < 0.2) return '☀ Dawn';
    if (t < 0.62) return '☀ Day';
    if (t < 0.72) return '☀ Dusk';
    return '☾ Night';
  }

  isNight() {
    return this.timeOfDay > 0.62 || this.timeOfDay < 0.08;
  }

  targetInfo() {
    const p = this.player;
    let best = null, bestD = 260;
    for (const e of this.enemies) {
      const d = dist(p.x, p.y, e.x, e.y);
      if (d < bestD) { bestD = d; best = e; }
    }
    return best;
  }
}
