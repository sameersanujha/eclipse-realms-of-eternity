import {
  CLASSES, ENEMY_TYPES, RANK_BY_ID, BOSSES, BIOMES, ABILITIES, TILE, SKILL_NODES,
} from './data.js';
import { clamp, dist, rand, randInt, chance, angleTo, angDiff, pick } from './utils.js';

const CLASS_MAP = Object.fromEntries(CLASSES.map((c) => [c.id, c]));
const TYPE_MAP = Object.fromEntries(ENEMY_TYPES.map((e) => [e.id, e]));
export const enemyType = (id) => TYPE_MAP[id] || TYPE_MAP.goblin;

// =====================================================================
// PLAYER
// =====================================================================
export class Player {
  constructor(game, classId) {
    this.game = game;
    this.classId = classId;
    this.def = CLASS_MAP[classId] || CLASS_MAP.soldier;
    this.level = 1;
    this.xp = 0;
    this.skillPoints = 0;
    this.learned = [];
    this.base = { ...this.def.stats };
    const start = game.world.playerStart();
    this.x = start.x;
    this.y = start.y;
    this.r = 11;
    this.vx = 0; this.vy = 0;
    this.aim = 0;
    this.facing = 1;
    this.walkPhase = 0;
    this.attackAnim = 0;
    this.hitFlash = 0;
    this.attackCd = 0;
    this.dashCd = 0;
    this.dashTime = 0;
    this.dashDir = { x: 0, y: 0 };
    this.iframe = 0;
    this.gold = 0;
    this.inventory = [];
    this.equipment = { weapon: null, armor: null, trinket: null };
    this.buffs = [];
    this.cooldowns = [0, 0, 0];
    this.hp = 0;
    this.mana = 0;
    this.dead = false;
    this.reviveTimer = 0;
    this.usedRevive = false;
    this.statsDirty = true;
    this.recalc();
    this.hp = this.s.hp;
    this.mana = this.s.mana;
    this.fragments = 0;
    this.kills = 0;
    this.bossKills = 0;
    this.playTime = 0;
    this.abilities = this.def.abilities.map((id) => ABILITIES[id]);
    this.weapon = this.game.makeItem({ baseId: this.def.weapon, tier: 1, rarity: 'common', level: 1, forceBase: true });
    this.equipment.weapon = this.weapon;
    this.addItem(this.game.makeItem({ potion: 'health', count: 3 }));
    this.addItem(this.game.makeItem({ potion: 'mana', count: 2 }));
  }

  get maxXp() { return Math.floor(45 * Math.pow(this.level, 1.42)); }

  computeStats() {
    const lv = this.level - 1;
    const g = this.def.growth;
    const s = {
      hp: this.base.hp + g.hp * lv,
      mana: this.base.mana + g.mana * lv,
      atk: this.base.atk + g.atk * lv,
      def: this.base.def + g.def * lv,
      luck: this.base.luck + g.luck * lv,
      speed: this.base.speed + g.speed * lv,
      crit: 5,
      lifesteal: 0,
      fire: 0, poison: 0, ice: 0,
      attackSpeed: 0,
      manaRegen: 2 + this.base.mana * 0.02,
      abilityPct: 0,
      hpPct: 0, atkPct: 0, defPct: 0, speedPct: 0, luckPct: 0, critBonus: 0,
      invuln: false,
    };
    // skills
    const nodes = SKILL_NODES[this.classId] || [];
    for (const i of this.learned) {
      const b = nodes[i] && nodes[i].bonus;
      if (!b) continue;
      for (const k of Object.keys(b)) s[k] = (s[k] || 0) + b[k];
    }
    // gear
    for (const slot of ['weapon', 'armor', 'trinket']) {
      const it = this.equipment[slot];
      if (!it || !it.stats) continue;
      for (const [k, v] of Object.entries(it.stats)) {
        if (['atk', 'def', 'hp', 'mana', 'crit', 'lifesteal', 'fire', 'poison', 'ice', 'attackSpeed', 'manaRegen', 'luck', 'speed'].includes(k)) {
          if (k === 'hp') s.hp += v;
          else if (k === 'mana') s.mana += v;
          else s[k] = (s[k] || 0) + v;
        }
      }
    }
    // buffs
    for (const b of this.buffs) {
      const m = b.mods || {};
      for (const k of Object.keys(m)) {
        if (['atkPct', 'defPct', 'speedPct', 'critBonus', 'luckPct', 'hpPct'].includes(k)) s[k] += m[k];
        else if (k === 'invuln') s.invuln = true;
        else s[k] = (s[k] || 0) + m[k];
      }
    }
    s.hp = Math.round(s.hp * (1 + (s.hpPct || 0)));
    s.atk = Math.round(s.atk * (1 + (s.atkPct || 0)));
    s.def = Math.round(s.def * (1 + (s.defPct || 0)));
    s.speed *= 1 + (s.speedPct || 0);
    s.luck *= 1 + (s.luckPct || 0);
    s.crit = clamp((s.crit || 0) + s.luck * 0.12 + (s.critBonus || 0) * 100, 0, 85);
    s.mana = Math.round(s.mana);
    s.atk = Math.max(1, s.atk);
    return s;
  }

  recalc() {
    this.s = this.computeStats();
    if (this.hp > this.s.hp) this.hp = this.s.hp;
    if (this.mana > this.s.mana) this.mana = this.s.mana;
  }

  addXp(n) {
    this.xp += n;
    let leveled = 0;
    while (this.xp >= this.maxXp) {
      this.xp -= this.maxXp;
      this.level++;
      this.skillPoints++;
      leveled++;
    }
    if (leveled) {
      this.recalc();
      this.hp = this.s.hp;
      this.game.ui.levelUp(leveled);
      this.game.audio.sfx('levelup');
    }
    this.game.ui.refreshHUD();
  }

  addItem(item) {
    if (!item) return false;
    if (item.stackable) {
      const ex = this.inventory.find((i) => i.kind === item.kind && i.baseId === item.baseId);
      if (ex) {
        ex.count = (ex.count || 1) + (item.count || 1);
        return true;
      }
    }
    if (this.inventory.length >= 48) {
      this.game.ui.toast('Your pack is full.', 'bad');
      return false;
    }
    this.inventory.push(item);
    return true;
  }

  countItem(baseId) {
    return this.inventory.filter((i) => i.baseId === baseId).reduce((a, i) => a + (i.count || 1), 0);
  }

  consumeItem(baseId, count = 1) {
    let need = count;
    for (let i = this.inventory.length - 1; i >= 0 && need > 0; i--) {
      const it = this.inventory[i];
      if (it.baseId !== baseId) continue;
      const have = it.count || 1;
      const take = Math.min(have, need);
      need -= take;
      it.count = have - take;
      if (it.count <= 0) this.inventory.splice(i, 1);
    }
    this.game.ui.refreshInventory();
    return need === 0;
  }

  update(dt, input) {
    const game = this.game;
    this.playTime += dt;
    if (this.dead) return;
    this.attackCd = Math.max(0, this.attackCd - dt);
    this.dashCd = Math.max(0, this.dashCd - dt);
    this.iframe = Math.max(0, this.iframe - dt);
    if (this.reviveTimer > 0) this.reviveTimer -= dt;
    this.hitFlash = Math.max(0, this.hitFlash - dt);
    this.attackAnim = Math.max(0, this.attackAnim - dt * 4);
    for (let i = 0; i < this.cooldowns.length; i++) this.cooldowns[i] = Math.max(0, this.cooldowns[i] - dt);

    // buffs
    let dirty = false;
    for (let i = this.buffs.length - 1; i >= 0; i--) {
      const b = this.buffs[i];
      b.t -= dt;
      if (b.t <= 0) { this.buffs.splice(i, 1); dirty = true; }
    }
    if (dirty) this.recalc();

    // passive regen
    const regenPct = this.classId === 'druid' ? 0.01 : this.classId === 'immortal' ? 0.015 : 0;
    if (regenPct) this.hp = Math.min(this.s.hp, this.hp + this.s.hp * regenPct * dt);
    if (this.classId === 'healer') {
      // hearthlight heals nearby allies, handled by allies themselves
    }
    // mana regen
    const regenMul = this.classId === 'mage' ? 1.4 : 1;
    this.mana = Math.min(this.s.mana, this.mana + this.s.manaRegen * regenMul * dt);

    // movement
    let mx = 0, my = 0;
    const k = input.keys;
    if (k.has('a') || k.has('arrowleft')) mx -= 1;
    if (k.has('d') || k.has('arrowright')) mx += 1;
    if (k.has('w') || k.has('arrowup')) my -= 1;
    if (k.has('s') || k.has('arrowdown')) my += 1;
    if (input.touchMove && input.touchMove.active) {
      mx += input.touchMove.x;
      my += input.touchMove.y;
    }
    if (mx || my) {
      const l = Math.hypot(mx, my);
      mx /= l; my /= l;
    }
    this.aim = Math.atan2(input.mouse.wy - this.y, input.mouse.wx - this.x);
    this.facing = Math.cos(this.aim) >= 0 ? 1 : -1;

    const speedMul = game.world.slowAtPx(this.x, this.y);
    let spd = this.s.speed * speedMul;
    if (this.dashTime > 0) {
      this.dashTime -= dt;
      const dashSpeed = 620;
      game.world.moveCircle(this, this.dashDir.x * dashSpeed * dt, this.dashDir.y * dashSpeed * dt, this.r);
      game.addAfterimage(this.x, this.y, this.def.palette[1]);
      if (mx || my) { this.dashDir.x = mx; this.dashDir.y = my; }
    } else {
      this.vx = mx * spd;
      this.vy = my * spd;
      game.world.moveCircle(this, this.vx * dt, this.vy * dt, this.r);
    }
    if (mx || my) this.walkPhase += dt * (this.dashTime > 0 ? 14 : 8);
    else this.walkPhase += dt * 2;

    // hazards
    const hz = game.world.hazardAtPx(this.x, this.y);
    if (hz) {
      this.hazardTick = (this.hazardTick || 0) + dt;
      if (this.hazardTick >= 0.5) {
        this.hazardTick = 0;
        game.damagePlayer(hz * 0.5, { element: 'fire', source: 'hazard' });
      }
    }

    // dash
    if ((k.has('shift') || input.dashPressed) && this.dashCd <= 0 && this.dashTime <= 0) {
      const dx = mx || (this.facing > 0 ? 1 : -1), dy = my;
      const l = Math.hypot(dx, dy) || 1;
      this.dashDir = { x: dx / l, y: dy / l };
      this.dashTime = 0.16;
      this.dashCd = 1.1;
      this.iframe = Math.max(this.iframe, 0.25);
      game.audio.sfx('dash');
      game.ui.refreshHUD();
    }

    // attack
    if (input.mouse.left && this.attackCd <= 0) game.playerAttack();

    // death check
    if (this.hp <= 0) game.killPlayer();
  }
}

// =====================================================================
// ENEMY
// =====================================================================
export class Enemy {
  constructor(game, typeId, x, y, opts = {}) {
    this.game = game;
    this.type = enemyType(typeId);
    this.typeId = this.type.id;
    this.faction = this.type.faction;
    this.x = x;
    this.y = y;
    this.r = this.type.big ? 18 : this.type.small ? 8 : 12;
    this.home = { x, y };
    this.rank = RANK_BY_ID[opts.rank] || RANK_BY_ID.common;
    this.biome = opts.biome ?? game.world.regionAt(x / TILE, y / TILE);
    this.isBoss = false;
    this.isRare = !!opts.rare;
    this.rareData = opts.rareData || null;
    this.name = opts.name || (this.rank.id !== 'common' ? `${this.rank.name} ${this.type.name}` : this.type.name);
    this.scaleStats(opts.level || 1);
    this.hp = this.maxHp;
    this.state = 'patrol';
    this.aggro = false;
    this.facing = 1;
    this.walkPhase = rand(game.rng, 0, 6);
    this.attackCd = rand(game.rng, 0, 0.8);
    this.abilityCd = rand(game.rng, 1.5, 4);
    this.hitFlash = 0;
    this.stunTimer = 0;
    this.freezeTimer = 0;
    this.slowTimer = 0;
    this.slowMul = 1;
    this.burn = null;
    this.poison = null;
    this.patrolTarget = { x, y };
    this.retreatTimer = 0;
    this.alertCooldown = 0;
    this.dodgeCd = 0;
    this.anim = 0;
    this.dead = false;
    this.looted = false;
    this.spawnTime = 0;
    this.guardPost = !!opts.guard;
    this.neutral = false;
    this.dmgTimer = 0;
    this.summoner = opts.summoner || null;
    this.life = opts.life || 0;
  }

  scaleStats(level) {
    const b = this.type.base;
    const tier = BIOMES[this.biome] ? BIOMES[this.biome].tier : 1;
    const tierMult = 1 + (tier - 1) * 0.34;
    const rm = this.rank.mult;
    const rareMul = this.isRare ? 2.4 : 1;
    this.maxHp = Math.round(b[0] * tierMult * rm * 1.35 * rareMul);
    this.atk = Math.round(b[1] * (1 + (tier - 1) * 0.27) * (0.8 + rm * 0.24) * rareMul);
    this.def = Math.round(b[2] * (1 + (tier - 1) * 0.2) * (0.8 + rm * 0.2) * rareMul);
    this.speed = b[3] * (this.isRare ? 1.15 : 1);
    this.detect = b[4];
    this.attackRange = b[5];
    this.magic = b[6];
    this.crit = b[7] + (this.isRare ? 8 : 0);
    this.luck = b[8];
    this.xpValue = Math.round(this.maxHp * 0.09 + this.atk * 0.5 + 6);
    this.goldValue = Math.round(rand(this.game.rng, 3, 9) * (1 + (tier - 1) * 0.5) * rm);
  }

  get stats() { return this; }

  update(dt) {
    if (this.dead) return;
    this.anim += dt;
    this.attackAnim = Math.max(0, (this.attackAnim || 0) - dt * 2.5);
    this.hitFlash = Math.max(0, this.hitFlash - dt);
    this.attackCd -= dt;
    this.abilityCd -= dt;
    this.alertCooldown -= dt;
    this.dodgeCd -= dt;
    this.stunTimer = Math.max(0, this.stunTimer - dt);
    this.freezeTimer = Math.max(0, this.freezeTimer - dt);
    this.slowTimer = Math.max(0, this.slowTimer - dt);
    if (this.slowTimer <= 0) this.slowMul = 1;
    this.life = this.life > 0 ? this.life - dt : 0;

    // damage over time
    if (this.burn) {
      this.burn.t -= dt;
      this.burn.tick = (this.burn.tick || 0) + dt;
      if (this.burn.tick >= 0.5) {
        this.burn.tick = 0;
        this.game.damageEnemy(this, this.burn.dps * 0.5, { element: 'fire', dot: true, source: this.burn.src });
      }
      if (this.burn.t <= 0) this.burn = null;
    }
    if (this.poison) {
      this.poison.t -= dt;
      this.poison.tick = (this.poison.tick || 0) + dt;
      if (this.poison.tick >= 0.5) {
        this.poison.tick = 0;
        this.game.damageEnemy(this, this.poison.dps * 0.5, { element: 'poison', dot: true, source: this.poison.src });
      }
      if (this.poison.t <= 0) this.poison = null;
    }
    if (this.hp <= 0) { this.game.killEnemy(this); return; }
    if (this.stunTimer > 0 || this.freezeTimer > 0) return;

    // the living do not wander into the village uninvited
    if (!this.eventSpawn && this.game.world.isVillage(this.x, this.y)) {
      this.aggro = false;
      this.state = 'return';
      this.moveToward(this.home.x, this.home.y, dt, this.speed * 0.7);
      return;
    }

    const player = this.game.player;
    if (!player || player.dead) {
      this.state = 'patrol';
      this.aggro = false;
    }
    const d = dist(this.x, this.y, player.x, player.y);
    this.neutral = this.game.isFactionFriendly(this.faction) && !this.aggro;

    // detection
    if (!this.aggro && !this.neutral && !player.dead) {
      const playerSafe = this.game.world.isVillage(player.x, player.y) && !this.eventSpawn;
      if (d < this.detect && !playerSafe && this.game.world.lineOfSight(this.x, this.y, player.x, player.y)) {
        this.aggro = true;
        this.state = 'chase';
        this.callAllies();
      }
    }
    if (this.aggro && d > this.detect * 2.4) {
      this.aggro = false;
      this.state = 'return';
    }

    if (this.neutral) {
      // drift near home, never attack
      this.state = 'patrol';
      this.doPatrol(dt);
      return;
    }

    if (this.state === 'return') {
      const hd = dist(this.x, this.y, this.home.x, this.home.y);
      if (hd < 14) { this.state = 'patrol'; this.hp = Math.min(this.maxHp, this.hp + this.maxHp * 0.1); }
      else this.moveToward(this.home.x, this.home.y, dt, this.speed * 0.8);
      return;
    }

    if (this.aggro && !player.dead) {
      this.facing = player.x >= this.x ? 1 : -1;
      // low health retreat for smarter foes
      if (this.hp < this.maxHp * 0.22 && ['humanoid', 'knight'].includes(this.type.shape) && this.retreatTimer <= 0 && chance(this.game.rng, 0.02)) {
        this.retreatTimer = 2.2;
      }
      if (this.retreatTimer > 0) {
        this.retreatTimer -= dt;
        this.state = 'retreat';
        this.moveToward(this.x * 2 - player.x, this.y * 2 - player.y, dt, this.speed * 0.9);
        if (this.type.attack !== 'melee' && this.attackCd <= 0) this.performAttack(player);
        return;
      }

      const range = this.attackRange;
      if (d > range * 0.9) {
        this.state = 'chase';
        let tx = player.x, ty = player.y;
        if (this.type.attack !== 'melee' && d < range * 0.55) {
          tx = this.x * 2 - player.x;
          ty = this.y * 2 - player.y;
        }
        this.moveToward(tx, ty, dt, this.speed);
      } else {
        this.state = 'attack';
        if (this.type.attack === 'melee') {
          if (this.attackCd <= 0) this.performAttack(player);
        } else if (this.attackCd <= 0) {
          this.performAttack(player);
        }
      }
      // dodge player telegraphs
      if (this.type.dodge && this.dodgeCd <= 0 && player.attackAnim > 0.4 && d < 110) {
        this.dodgeCd = rand(this.game.rng, 1.4, 2.6);
        const ang = angleTo(player.x, player.y, this.x, this.y) + (chance(this.game.rng, 0.5) ? 1.2 : -1.2);
        this.game.world.moveCircle(this, Math.cos(ang) * 42, Math.sin(ang) * 42, this.r);
      }
      // smarties use their special every so often
      if (this.abilityCd <= 0 && this.type.summon) {
        this.abilityCd = rand(this.game.rng, 9, 14);
        this.game.summonMinion(this.type.summon, this.x, this.y, this);
      }
    } else {
      this.doPatrol(dt);
    }
    if (this.type.life > 0 && this.life <= 0) this.game.killEnemy(this, true);
  }

  callAllies() {
    if (this.alertCooldown > 0) return;
    this.alertCooldown = 6;
    for (const e of this.game.enemies) {
      if (e === this || e.dead || e.aggro || e.neutral) continue;
      if (e.faction !== this.faction) continue;
      if (dist(this.x, this.y, e.x, e.y) < 260) e.aggro = true;
    }
  }

  doPatrol(dt) {
    this.state = 'patrol';
    const pd = dist(this.x, this.y, this.patrolTarget.x, this.patrolTarget.y);
    if (pd < 12 || this.patrolStuck > 1.2) {
      const a = rand(this.game.rng, 0, Math.PI * 2);
      const r = rand(this.game.rng, 20, 120);
      this.patrolTarget = { x: this.home.x + Math.cos(a) * r, y: this.home.y + Math.sin(a) * r };
      this.patrolStuck = 0;
    }
    const moved = this.moveToward(this.patrolTarget.x, this.patrolTarget.y, dt, this.speed * 0.35);
    this.patrolStuck = moved ? 0 : (this.patrolStuck || 0) + dt;
  }

  moveToward(tx, ty, dt, speed) {
    const ang = Math.atan2(ty - this.y, tx - this.x);
    const s = speed * this.slowMul;
    let dx = Math.cos(ang) * s * dt;
    let dy = Math.sin(ang) * s * dt;
    // separation
    let sx = 0, sy = 0;
    for (const e of this.game.enemies) {
      if (e === this || e.dead) continue;
      const dd = dist(this.x, this.y, e.x, e.y);
      if (dd > 0.1 && dd < this.r + e.r + 4) {
        sx += (this.x - e.x) / dd * 18 * dt;
        sy += (this.y - e.y) / dd * 18 * dt;
      }
    }
    const bx = this.x, by = this.y;
    this.game.world.moveCircle(this, dx + sx, dy + sy, this.r);
    const moved = dist(bx, by, this.x, this.y) > 0.4;
    if (!moved) {
      // slide along obstacles
      const perp = ang + Math.PI / 2;
      this.game.world.moveCircle(this, Math.cos(perp) * s * dt, Math.sin(perp) * s * dt, this.r);
    }
    this.walkPhase += dt * 7;
    if (Math.abs(dx) > 0.01) this.facing = dx > 0 ? 1 : -1;
    return moved;
  }

  performAttack(player) {
    const t = this.type;
    this.attackAnim = 0.3;
    this.attackCd = t.attack === 'melee' ? rand(this.game.rng, 1.0, 1.7) : rand(this.game.rng, 1.8, 2.8);
    if (t.attack === 'melee') {
      this.game.addTelegraph({
        x: player.x, y: player.y, r: 42, delay: 0.28, color: 'rgba(220,70,60,.35)',
        onTrigger: () => {
          if (dist(this.x, this.y, player.x, player.y) < this.attackRange + 26) {
            this.game.damagePlayer(this.atk, {
              element: t.burn ? 'fire' : 'physical', source: this, critChance: this.crit,
              poison: t.poisonOnHit, burn: t.burn,
            });
            if (t.lifesteal) this.hp = Math.min(this.maxHp, this.hp + this.atk * t.lifesteal);
          }
        },
      });
      this.game.audio.sfx('swing');
      if (t.slam) {
        this.game.addTelegraph({ x: this.x, y: this.y, r: 92, delay: 0.5, color: 'rgba(230,120,40,.3)',
          onTrigger: () => {
            if (dist(this.x, this.y, player.x, player.y) < 92) this.game.damagePlayer(this.atk * 1.4, { source: this, element: 'physical' });
          } });
      }
    } else {
      const proj = t.projectile || 'arrow';
      const n = t.attack === 'magic' && this.rank.mult > 2 ? 3 : 1;
      for (let i = 0; i < n; i++) {
        const spread = (i - (n - 1) / 2) * 0.18;
        this.game.spawnEnemyProjectile(this, proj, spread);
      }
      this.game.audio.sfx('cast');
    }
  }
}

// =====================================================================
// BOSS
// =====================================================================
export class Boss extends Enemy {
  constructor(game, bossId, x, y, biomeOverride) {
    const data = BOSSES.find((b) => b.id === bossId);
    super(game, data.id === 'skeleton_king' ? 'death_knight' : data.id === 'inferno' ? 'demon_general'
      : data.id === 'malachar' ? 'lich' : data.id === 'azrael' ? 'cursed_knight'
        : data.id === 'vorthax' ? 'ancient_dragon' : data.id === 'nexus' ? 'cosmic_horror' : 'void_warrior',
    x, y, { rank: 'legendary', biome: biomeOverride ?? data.biome, name: data.name });
    this.bossId = bossId;
    this.data = data;
    this.isBoss = true;
    this.maxHp = data.hp;
    this.hp = data.hp;
    this.atk = data.atk;
    this.def = data.def;
    this.speed = data.speed;
    this.sizeScale = data.size;
    this.r = 16 * data.size;
    this.phase = 0;
    this.phaseTransition = 0;
    this.aggro = false;
    this.state = 'guard';
    this.abilityTimer = 3;
    this.attackCd = 2;
    this.entranceDone = false;
    this.invuln = 0;
    this.palette = data.palette;
    this.color = data.color;
    this.xpValue = 900 + data.hp * 0.22;
    this.goldValue = 400 + data.hp * 0.3;
    this.facing = -1;
    this.anim = 0;
    this.dead = false;
    this.castFx = 0;
  }

  get phaseData() { return this.data.phases[Math.min(this.phase, this.data.phases.length - 1)]; }

  update(dt) {
    if (this.dead) return;
    this.anim += dt;
    this.attackAnim = Math.max(0, (this.attackAnim || 0) - dt * 2);
    this.hitFlash = Math.max(0, this.hitFlash - dt);
    this.castFx = Math.max(0, this.castFx - dt);
    this.attackCd -= dt;
    this.abilityTimer -= dt;
    this.invuln = Math.max(0, this.invuln - dt);
    this.phaseTransition = Math.max(0, this.phaseTransition - dt);
    this.stunTimer = Math.max(0, this.stunTimer - dt);
    this.freezeTimer = Math.max(0, this.freezeTimer - dt);
    this.slowTimer = Math.max(0, this.slowTimer - dt);
    if (this.slowTimer <= 0) this.slowMul = 1;
    if (this.burn) {
      this.burn.t -= dt;
      this.burn.tick = (this.burn.tick || 0) + dt;
      if (this.burn.tick >= 0.5) {
        this.burn.tick = 0;
        this.game.damageEnemy(this, this.burn.dps * 0.5, { element: 'fire', dot: true, source: this.burn.src });
      }
      if (this.burn.t <= 0) this.burn = null;
    }
    if (this.poison) {
      this.poison.t -= dt;
      this.poison.tick = (this.poison.tick || 0) + dt;
      if (this.poison.tick >= 0.5) {
        this.poison.tick = 0;
        this.game.damageEnemy(this, this.poison.dps * 0.5, { element: 'poison', dot: true, source: this.poison.src });
      }
      if (this.poison.t <= 0) this.poison = null;
    }
    if (this.hp <= 0) { this.game.killEnemy(this); return; }
    if (this.stunTimer > 0 || this.freezeTimer > 0 || this.phaseTransition > 0) return;

    const player = this.game.player;
    const d = dist(this.x, this.y, player.x, player.y);
    if (!this.aggro && d < 460) {
      this.aggro = true;
      this.game.audio.sfx('boss');
      this.game.ui.banner(this.data.name, this.data.epithet);
      this.game.ui.showBoss(this);
      this.game.addParticleExplosion(this.x, this.y, this.color, 40);
    }
    if (!this.aggro) return;

    // phases
    const hpFrac = this.hp / this.maxHp;
    const targetPhase = hpFrac > 0.66 ? 0 : hpFrac > 0.33 ? 1 : 2;
    if (targetPhase > this.phase) {
      this.phase = targetPhase;
      this.phaseTransition = 1.5;
      this.invuln = 1.5;
      this.game.ui.banner(this.phaseData.name, 'The fight changes shape');
      this.game.cameraShake(16, 0.8);
      this.game.audio.sfx('phase');
      this.game.addParticleExplosion(this.x, this.y, this.color, 60);
      this.game.addTelegraph({
        x: this.x, y: this.y, r: 240, delay: 0.9, color: 'rgba(255,120,80,.35)',
        onTrigger: () => {
          if (dist(this.x, this.y, player.x, player.y) < 240) this.game.damagePlayer(this.atk * 0.8, { source: this, element: 'fire' });
        },
      });
      this.game.ui.refreshBoss();
      this.abilityTimer = 1.2;
      return;
    }

    this.facing = player.x >= this.x ? 1 : -1;
    // reposition
    if (d > 120) this.moveToward(player.x, player.y, dt, this.speed);
    else if (d < 70) this.moveToward(this.x * 2 - player.x, this.y * 2 - player.y, dt, this.speed * 0.6);

    // basic melee
    if (d < this.r + 60 && this.attackCd <= 0) {
      this.attackCd = rand(this.game.rng, 1.4, 2.2);
      this.attackAnim = 0.4;
      this.game.addTelegraph({ x: player.x, y: player.y, r: 62, delay: 0.4, color: 'rgba(230,60,60,.4)',
        onTrigger: () => {
          if (dist(this.x, this.y, player.x, player.y) < this.r + 80) this.game.damagePlayer(this.atk * 0.8, { source: this });
        } });
      this.game.audio.sfx('swing');
    }

    if (this.abilityTimer <= 0) {
      const abilities = this.phaseData.abilities;
      const ability = pick(this.game.rng, abilities);
      this.castAbility(ability);
      this.abilityTimer = rand(this.game.rng, 2.4, 4.0) * (1 - this.phase * 0.12);
    }
  }

  castAbility(kind) {
    const g = this.game;
    const p = g.player;
    const dmg = this.atk;
    this.castFx = 0.7;
    switch (kind) {
      case 'slam':
        g.addTelegraph({ x: p.x, y: p.y, r: 130, delay: 0.9, color: 'rgba(230,80,60,.4)', onTrigger: () => {
          if (dist(p.x, p.y, this.x, this.y) < 320 && dist(p.x, p.y, this.x, this.y) >= 0) {
            if (dist(p.x, p.y, this.x, this.y) < 240) g.damagePlayer(dmg * 1.3, { source: this });
          }
        } });
        g.addTelegraph({ x: this.x, y: this.y, r: 200, delay: 0.5, color: 'rgba(255,180,80,.22)', onTrigger: () => {
          if (dist(p.x, p.y, this.x, this.y) < 200) g.damagePlayer(dmg * 1.6, { source: this });
        } });
        g.audio.sfx('slam');
        g.cameraShake(8, 0.3);
        break;
      case 'volley': {
        const n = 5 + this.phase * 2;
        for (let i = 0; i < n; i++) {
          const a = angleTo(this.x, this.y, p.x, p.y) + (i - (n - 1) / 2) * 0.16;
          g.spawnBossProjectile(this, a, this.data.color);
        }
        g.audio.sfx('cast');
        break;
      }
      case 'summon': {
        const minions = { demon_legion: 'hellhound', undead_army: 'skeleton', void_cult: 'shadow_creature', dragon_dominion: 'wyvern', dark_kingdom: 'dark_assassin' };
        const m = minions[this.faction] || 'skeleton';
        for (let i = 0; i < 3 + this.phase; i++) g.summonMinion(m, this.x + rand(g.rng, -70, 70), this.y + rand(g.rng, -70, 70), this);
        g.audio.sfx('summon');
        break;
      }
      case 'rain': {
        const n = 5 + this.phase * 3;
        for (let i = 0; i < n; i++) {
          const x = p.x + rand(g.rng, -230, 230);
          const y = p.y + rand(g.rng, -230, 230);
          g.addTelegraph({ x, y, r: 78, delay: rand(g.rng, 0.7, 1.5), color: 'rgba(255,110,60,.35)', onTrigger: () => {
            if (dist(p.x, p.y, x, y) < 84) g.damagePlayer(dmg * 0.9, { source: this, element: 'fire' });
            g.addParticleExplosion(x, y, this.data.color, 14);
          } });
        }
        g.audio.sfx('cast');
        break;
      }
      case 'charge': {
        const a = angleTo(this.x, this.y, p.x, p.y);
        g.addTelegraph({ x: p.x, y: p.y, r: 100, delay: 0.7, color: 'rgba(230,60,60,.4)', onTrigger: () => {
          if (dist(p.x, p.y, this.x, this.y) < 240) g.damagePlayer(dmg * 1.2, { source: this });
        } });
        this.moveToward(p.x, p.y, 1, 480);
        g.audio.sfx('dash');
        break;
      }
      case 'beam': {
        const a = angleTo(this.x, this.y, p.x, p.y);
        g.bossBeam(this, a, dmg * 1.5);
        g.audio.sfx('beam');
        break;
      }
      case 'freeze': {
        g.addTelegraph({ x: this.x, y: this.y, r: 320, delay: 0.8, color: 'rgba(140,210,255,.25)', onTrigger: () => {
          if (dist(p.x, p.y, this.x, this.y) < 320) {
            g.applyPlayerStatus('slow', 3, 0.45);
            g.damagePlayer(dmg * 0.5, { source: this, element: 'ice' });
          }
          g.addParticleExplosion(this.x, this.y, '#8fd4ff', 40);
        } });
        break;
      }
    }
  }
}

// =====================================================================
// PROJECTILES
// =====================================================================
export class Projectile {
  constructor(game, cfg) {
    Object.assign(this, {
      x: 0, y: 0, vx: 0, vy: 0, speed: 600, radius: 6, damage: 1, element: 'none',
      owner: 'player', life: 1.6, pierce: 0, color: '#e8e4d8', status: null, homing: 0,
      source: null, size: 6, trail: [], dead: false, gravityArc: 0, srcPlayer: false,
    }, cfg);
    this.game = game;
    this.maxLife = this.life;
    this.hitList = [];
  }

  update(dt) {
    if (this.dead) return;
    this.life -= dt;
    if (this.life <= 0) { this.dead = true; return; }
    if (this.homing && this.owner === 'enemy') {
      const p = this.game.player;
      const a = Math.atan2(p.y - this.y, p.x - this.x);
      const cur = Math.atan2(this.vy, this.vx);
      let d = a - cur;
      while (d > Math.PI) d -= Math.PI * 2;
      while (d < -Math.PI) d += Math.PI * 2;
      const na = cur + clamp(d, -1, 1) * this.homing * dt * 6;
      const sp = Math.hypot(this.vx, this.vy);
      this.vx = Math.cos(na) * sp;
      this.vy = Math.sin(na) * sp;
    }
    this.trail.push({ x: this.x, y: this.y });
    if (this.trail.length > 5) this.trail.shift();
    this.x += this.vx * dt;
    this.y += this.vy * dt;

    if (this.game.world.isSolidPx(this.x, this.y)) {
      this.game.addParticleExplosion(this.x, this.y, this.color, 6);
      this.dead = true;
      return;
    }

    if (this.owner === 'player') {
      for (const e of this.game.enemies) {
        if (e.dead || this.hitList.includes(e)) continue;
        if (dist(this.x, this.y, e.x, e.y) < this.radius + e.r) {
          this.game.damageEnemy(e, this.damage, {
            element: this.element, crit: this.srcPlayer, source: this.game.player,
            poison: this.status === 'poison' ? 4 : 0, burn: this.status === 'burn' ? 3 : 0,
            freeze: this.status === 'freeze' ? 1.2 : 0,
          });
          this.hitList.push(e);
          this.game.addParticleExplosion(this.x, this.y, this.color, 5);
          if (this.pierce-- <= 0) { this.dead = true; return; }
        }
      }
    } else {
      const p = this.game.player;
      if (!p.dead && dist(this.x, this.y, p.x, p.y) < this.radius + p.r) {
        this.game.damagePlayer(this.damage, { element: this.element, source: this.source, projectile: true });
        this.game.addParticleExplosion(this.x, this.y, this.color, 5);
        this.dead = true;
        return;
      }
    }
  }
}

// =====================================================================
// PICKUPS
// =====================================================================
export class Pickup {
  constructor(game, x, y, item, gold = 0) {
    this.game = game;
    this.x = x;
    this.y = y;
    this.item = item;
    this.gold = gold;
    this.r = 9;
    this.bob = rand(game.rng, 0, 6.28);
    this.age = 0;
    this.dead = false;
    this.color = item ? (item.color || '#d8b45a') : '#f0c860';
  }
  update(dt) {
    this.age += dt;
    this.bob += dt * 3;
    const p = this.game.player;
    const d = dist(this.x, this.y, p.x, p.y);
    if (d < 110) {
      const a = Math.atan2(p.y - this.y, p.x - this.x);
      const sp = 240 * (1 - d / 130);
      this.x += Math.cos(a) * sp * dt;
      this.y += Math.sin(a) * sp * dt;
    }
    if (d < 18) {
      this.dead = true;
      if (this.gold) {
        p.gold += this.gold;
        this.game.audio.sfx('coin');
        this.game.floatText(this.x, this.y - 10, `+${this.gold}`, '#f0c860');
      }
      if (this.item) this.game.collectItem(this.item);
    }
  }
}

// =====================================================================
// ALLIES (village guards + summons)
// =====================================================================
export class Ally {
  constructor(game, cfg) {
    this.game = game;
    this.kind = cfg.kind || 'guard';
    this.name = cfg.name || 'Guard';
    this.x = cfg.x; this.y = cfg.y;
    this.r = this.kind === 'summon' ? 11 : 10;
    this.maxHp = cfg.hp || (this.kind === 'summon' ? 90 : 220);
    this.hp = this.maxHp;
    this.atk = cfg.atk || 12;
    this.speed = cfg.speed || 92;
    this.color = cfg.color || '#9aa0a8';
    this.dmgMult = cfg.dmgMult || 1;
    this.owner = cfg.owner || null;
    this.life = cfg.life || 0;
    this.emoji = cfg.emoji || null;
    this.dead = false;
    this.attackCd = 0;
    this.walkPhase = 0;
    this.facing = 1;
    this.aggro = false;
    this.attackAnim = 0;
    this.hitFlash = 0;
    this.home = { x: cfg.x, y: cfg.y };
    this.shape = cfg.shape || 'humanoid';
  }

  update(dt) {
    if (this.dead) return;
    this.attackCd -= dt;
    this.hitFlash = Math.max(0, this.hitFlash - dt);
    this.attackAnim = Math.max(0, this.attackAnim - dt * 3);
    if (this.life > 0) {
      this.life -= dt;
      if (this.life <= 0) { this.dead = true; this.game.addParticleExplosion(this.x, this.y, this.color, 14); return; }
    }
    const p = this.game.player;
    let target = null, best = 1e9;
    for (const e of this.game.enemies) {
      if (e.dead) continue;
      if (this.kind === 'guard' && !e.aggro && !e.eventSpawn && this.game.isFactionFriendly(e.faction)) continue;
      const d = dist(this.x, this.y, e.x, e.y);
      if (d < best && d < (this.kind === 'summon' ? 420 : 300)) { best = d; target = e; }
    }
    let anchor = this.kind === 'summon' ? p : this.home;
    if (target) {
      this.facing = target.x >= this.x ? 1 : -1;
      if (best > 34) this.walkTo(target.x, target.y, dt);
      if (best < 48 && this.attackCd <= 0) {
        this.attackCd = 1.2;
        this.attackAnim = 0.4;
        this.game.damageEnemy(target, this.atk * this.dmgMult, { element: 'physical', source: p, ally: true });
        this.game.audio.sfx('hit');
      }
    } else {
      const d = dist(this.x, this.y, anchor.x, anchor.y);
      if (d > (this.kind === 'summon' ? 70 : 40)) this.walkTo(anchor.x, anchor.y, dt);
      else this.attackAnim = Math.max(0, this.attackAnim - dt);
    }
    // healer passive heals allies
    if (p.classId === 'healer' && dist(this.x, this.y, p.x, p.y) < 260) {
      this.hp = Math.min(this.maxHp, this.hp + this.maxHp * 0.02 * dt);
    }
    if (this.hp <= 0) {
      this.dead = true;
      this.game.addParticleExplosion(this.x, this.y, this.color, 16);
      if (this.kind === 'guard') this.game.ui.toast(`${this.name} has fallen defending the village.`, 'bad');
    }
  }

  walkTo(x, y, dt) {
    const a = Math.atan2(y - this.y, x - this.x);
    this.game.world.moveCircle(this, Math.cos(a) * this.speed * dt, Math.sin(a) * this.speed * dt, this.r);
    this.walkPhase += dt * 7;
    this.facing = Math.cos(a) >= 0 ? 1 : -1;
  }

  takeDamage(n) {
    this.hp -= n;
    this.hitFlash = 0.15;
  }
}

export { CLASS_MAP };
