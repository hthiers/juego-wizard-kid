// Etapa 1: escenario rocoso. Avanza a la derecha, salta (o rompe) obstáculos y agujeros,
// derrota zombis, vence al jefe y cruza el portal. Duración objetivo: ~1 minuto + jefe.

const W = 800;
const H = 600;
const WORLD_W = 11000;
const GROUND_Y = 520;

// Arena del jefe (la cámara se fija aquí cuando aparece)
const ARENA_L = 9900;
const ARENA_R = 10700;
const GOAL_X = ARENA_R - 90;

const PLAYER_SPEED = 230;
const JUMP_SPEED = 520; // salto: ~112 px de alto y ~200 px de largo
const SHOT_COOLDOWN = 350;
const MAX_HP = 5;

const ROCK_HP = 6; // ataques para romper una roca
const ROCK_TINTS = [0xffffff, 0xe6dff0, 0xcfc6dc, 0xb8aec8, 0xa094b4, 0x8a7ea0];
const GEMS_NEEDED = 5; // gemas para activar el turbo
const BOOST_MS = 5000;
const BOOST_SPEED = 400;

const BOSS_HP = 40;

// Misión opcional: mentor enjaulado + guardián (zona sin agujeros ni rocas alrededor de CAGE_X)
const CAGE_X = 5600;
const GUARD_ZONE = 430; // el guardián solo patrulla CAGE_X ± esto
const GUARD_HP = 22;
const SHOCK_COOLDOWN = 8000;
const SHOCK_RADIUS = 210;

// Casas: se entra con ↑ en la puerta. El interior es una sala aparte, lejos del mapa, dentro de la misma
// escena (mismas físicas, combate y HUD). Mientras estás dentro NO deben correr las lógicas del exterior.
const ROOM_W = 1400;
const ROOM_BASE = 20000;
const ROOM_STEP = 2000;
const SCROLLS_NEEDED = 3;
const POWER_SHOT_COOLDOWN = 300;

// Armadura (corazones azules que absorben el daño antes que la vida) y objetos de curación
const ARMOR_HP = 4;
const HEART_DROP_CHANCE = 0.12; // zombi normal -> corazón (+1). Se duplica si la vida está en 2 o menos
const BRUTE_POTION_CHANCE = 0.5; // zombi rojo -> poción (+2)

class BootScene extends Phaser.Scene {
  constructor() {
    super('boot');
  }

  preload() {
    this.load.image('cover', 'assets/imagen-portada.jpeg');
  }

  create() {
    buildTextures(this);
    sfx.init(this.sound.context); // undefined si el navegador no soporta WebAudio: el juego sigue sin sonido
    const walk = (key, prefix, frameRate) =>
      this.anims.create({ key, frames: [{ key: prefix + '1' }, { key: prefix + '2' }], frameRate, repeat: -1 });
    const seq = (keys) => keys.map((key) => ({ key }));
    this.anims.create({ key: 'kid-walk', frames: seq(['kidW0', 'kidW1', 'kidW2', 'kidW3']), frameRate: 10, repeat: -1 });
    // Reposo: respira y de vez en cuando parpadea (kidIB)
    this.anims.create({
      key: 'kid-idle',
      frames: seq(['kidI0', 'kidI1', 'kidI2', 'kidI3', 'kidI2', 'kidI1', 'kidI0', 'kidI1', 'kidI2', 'kidI3', 'kidI2', 'kidI1', 'kidIB']),
      frameRate: 6,
      repeat: -1,
    });
    walk('zombie-walk', 'zombie', 5);
    walk('brute-walk', 'brute', 4);
    walk('boss-walk', 'boss', 3);
    walk('guard-walk', 'guard', 6);
    // Variantes con armadura (las texturas terminan en "A")
    this.anims.create({ key: 'kid-walk-a', frames: seq(['kidW0A', 'kidW1A', 'kidW2A', 'kidW3A']), frameRate: 10, repeat: -1 });
    this.anims.create({
      key: 'kid-idle-a',
      frames: seq(['kidI0A', 'kidI1A', 'kidI2A', 'kidI3A', 'kidI2A', 'kidI1A', 'kidI0A', 'kidI1A', 'kidI2A', 'kidI3A', 'kidI2A', 'kidI1A', 'kidIBA']),
      frameRate: 6,
      repeat: -1,
    });
    this.scene.start('title');
  }
}

// Portada: imagen + "pulsa para comenzar". El primer clic/tecla también activa el audio del navegador.
class TitleScene extends Phaser.Scene {
  constructor() {
    super('title');
  }

  create() {
    // La imagen es 1200x670: se ajusta al ancho (800x447) y queda centrada arriba, con el texto debajo
    this.add.image(W / 2, 262, 'cover').setDisplaySize(W, Math.round((W * 670) / 1200));

    const prompt = this.add
      .text(W / 2, 520, 'Pulsa ESPACIO o haz clic para comenzar', {
        fontSize: '26px', color: '#ffee58', stroke: '#000000', strokeThickness: 5,
      })
      .setOrigin(0.5);
    this.tweens.add({ targets: prompt, alpha: 0.25, duration: 650, yoyo: true, repeat: -1 });

    this.add
      .text(W / 2, 562, '← → / A D mover    W / Z saltar    ↑ entrar a casas y abrir baúles\nESPACIO / X / J magia    SHIFT turbo    Q onda de choque    M sonido', {
        fontSize: '14px', color: '#b0bec5', align: 'center', lineSpacing: 2,
      })
      .setOrigin(0.5);

    let started = false;
    const start = () => {
      if (started) return;
      started = true;
      sfx.resume();
      this.scene.start('game');
    };
    this.input.keyboard.on('keydown-SPACE', start);
    this.input.keyboard.on('keydown-ENTER', start);
    this.input.once('pointerdown', start);
  }
}

class GameScene extends Phaser.Scene {
  constructor() {
    super('game');
  }

  create() {
    this.state = 'playing'; // playing | falling | won | lost
    this.hp = MAX_HP;
    this.kills = 0;
    this.gemCount = 0;
    this.boostUntil = 0;
    this.nextGhost = 0;
    this.nextSpark = 0;
    this.nextDust = 0;
    this.castUntil = 0;
    this.invulnerable = false;
    this.lastShot = 0;
    this.knockUntil = 0;
    this.boss = null;
    this.bossState = 'idle'; // idle | entering | fight | dead
    this.guard = null;
    this.guardState = 'sleep'; // sleep | alive | dead
    this.guardWarned = false;
    this.mentorFree = false; // la jaula se abrió
    this.mentorDone = false; // ya entregó el poder
    this.hasShockwave = false;
    this.shockReadyAt = 0;
    this.scrolls = 0;
    this.weaponLevel = 0; // 0 = disparo genérico, 1 = disparo poderoso (3 pergaminos)
    this.inHouse = null; // casa en la que estamos (null = en el mapa)
    this.armorHp = 0; // corazones de armadura que quedan (0 = sin armadura)
    this.inTransition = false;
    this.t0 = this.time.now;
    this.nextBehind = this.time.now + 6000;

    this.physics.world.setBounds(0, 0, WORLD_W, H);
    this.physics.world.setBoundsCollision(true, true, true, false); // sin suelo en el borde inferior: se puede caer

    // Casas y zonas que deben quedar libres de agujeros, rocas y zombis normales
    this.houseXs = [1700, 2900, 4300, 6900, 8000, 8900].map((b) => b + Phaser.Math.Between(-120, 120));
    this.freeZones = [[CAGE_X - 520, CAGE_X + 470], ...this.houseXs.map((hx) => [hx - 230, hx + 230])];

    this.planLevel();
    this.buildBackground();
    this.buildGround();
    this.buildHouses();
    this.buildMentor();

    // Jugador
    this.player = this.physics.add.sprite(150, 440, 'kidI0').setDepth(2).setCollideWorldBounds(true);
    this.player.body.setSize(22, 60).setOffset(15, 4);

    // Grupos
    this.bolts = this.physics.add.group({ allowGravity: false });
    this.zombies = this.physics.add.group();
    this.gems = this.physics.add.group();
    this.healItems = this.physics.add.group();
    this.bossShots = this.physics.add.group({ allowGravity: false });
    this.bruteShots = this.physics.add.group({ allowGravity: false });
    this.buildObstacles();

    // Meta: el portal solo aparece cuando el jefe cae
    this.goal = this.physics.add.image(GOAL_X, GROUND_Y - 60, 'portal').setDepth(-3).setVisible(false);
    this.goal.body.setAllowGravity(false).setImmovable(true);
    this.goal.body.enable = false;
    this.tweens.add({ targets: this.goal, scaleX: 1.08, scaleY: 1.04, alpha: 0.85, duration: 700, yoyo: true, repeat: -1 });

    // Colisiones
    this.groundZones.forEach((zone) => {
      this.physics.add.collider(this.player, zone);
      this.physics.add.collider(this.zombies, zone);
      this.physics.add.collider(this.gems, zone);
      this.physics.add.collider(this.healItems, zone);
    });
    this.physics.add.collider(this.player, this.obstacles);
    this.physics.add.collider(this.player, this.pillars);
    this.physics.add.collider(this.zombies, this.pillars);
    this.physics.add.collider(this.bolts, this.pillars, (bolt) => bolt.destroy());
    this.physics.add.collider(this.bruteShots, this.pillars, (shot) => shot.destroy());
    this.physics.add.collider(this.zombies, this.obstacles);
    this.physics.add.collider(this.bolts, this.obstacles, (bolt, rock) => this.hitRock(bolt, rock));
    this.physics.add.overlap(this.bolts, this.zombies, (bolt, z) => this.hitZombie(bolt, z));
    this.physics.add.overlap(this.player, this.zombies, (p, z) => this.hurtPlayer(z));
    this.physics.add.overlap(this.player, this.gems, (p, gem) => this.collectGem(gem));
    this.physics.add.overlap(this.player, this.healItems, (p, item) => this.collectHeal(item));
    this.physics.add.overlap(this.player, this.bossShots, (p, shot) => {
      shot.destroy();
      this.damagePlayer(1, shot.x);
    });
    // Bolas de fuego de los zombis rojos: dañan al jugador, las rocas las frenan y tus disparos las destruyen
    this.physics.add.overlap(this.player, this.bruteShots, (p, shot) => {
      shot.destroy();
      this.damagePlayer(1, shot.x);
    });
    this.physics.add.collider(this.bruteShots, this.obstacles, (shot) => shot.destroy());
    this.physics.add.overlap(this.bolts, this.bruteShots, (bolt, shot) => {
      this.burst(shot.x, shot.y, 0xff7043, 5);
      if (!bolt.pierce) bolt.destroy();
      shot.destroy();
    });
    this.physics.add.overlap(this.player, this.goal, () => this.winStage());

    // Oleadas de zombis por delante (algunos son brutos rojos)
    this.spawnList = [];
    for (let x = 1000; x < ARENA_L - 500; x += Phaser.Math.Between(380, 620)) {
      if (this.freeZones.some(([a, b]) => x > a && x < b)) continue; // zonas del guardián y de las casas: sin zombis normales
      this.spawnList.push({ x, brute: x > 2800 && Math.random() < 0.2 });
      if (Math.random() < 0.3) this.spawnList.push({ x: x + 70, brute: false });
    }
    this.nextSpawn = 0;

    // Cámara: el jugador se ve a la izquierda para mostrar lo que viene
    this.cameras.main.setBounds(0, 0, WORLD_W, H);
    this.cameras.main.startFollow(this.player, true, 0.1, 0.1, -100, 0);

    // Controles
    this.cursors = this.input.keyboard.createCursorKeys();
    this.keys = this.input.keyboard.addKeys('W,A,D,SPACE,X,J,SHIFT,E,Q,Z');
    this.input.keyboard.on('keydown-R', () => {
      if (this.state === 'won' || this.state === 'lost') this.scene.restart();
    });
    this.input.keyboard.on('keydown-M', () => sfx.toggleMute());
    this.input.keyboard.on('keydown', () => sfx.resume());
    this.input.on('pointerdown', () => sfx.resume());

    sfx.startMusic('normal'); // si venía de la pista del jefe, vuelve a la normal
    this.initMissions();
    this.buildHud();
  }

  // ---------- Diseño del nivel ----------
  // Agujeros (≤130 px, se saltan sin problema) y rocas (≤58 px de alto), separados ≥520 px.
  planLevel() {
    this.holes = [];
    this.obstacleXs = [];
    let x = 900;
    while (x < ARENA_L - 400) {
      const zone = this.freeZones.find(([a, b]) => x + 130 > a && x < b);
      if (zone) {
        x = zone[1]; // zona del mentor o de una casa: suelo liso
        continue;
      }
      if (Math.random() < 0.35) {
        const w = Phaser.Math.Between(90, 130);
        this.holes.push({ x, w });
        x += w;
      } else {
        this.obstacleXs.push(x);
      }
      x += Phaser.Math.Between(520, 800);
    }
  }

  inHole(x, margin = 0) {
    return this.holes.some((h) => x > h.x - margin && x < h.x + h.w + margin);
  }

  // Mueve una posición de aparición para que no caiga dentro de un agujero ni de una roca
  safeX(x, dir) {
    for (let n = 0; n < 3; n++) {
      for (const h of this.holes) {
        if (x > h.x - 30 && x < h.x + h.w + 30) x = dir > 0 ? h.x + h.w + 40 : h.x - 40;
      }
      for (const ox of this.obstacleXs) {
        if (Math.abs(x - ox) < 60) x += dir * 90;
      }
    }
    return Phaser.Math.Clamp(x, 40, WORLD_W - 40);
  }

  // ---------- Construcción del escenario ----------
  buildBackground() {
    this.add.image(0, 0, 'sky').setOrigin(0).setScrollFactor(0).setDepth(-30);
    this.far = this.add.tileSprite(0, 220, W, 300, 'mtnFar').setOrigin(0).setScrollFactor(0).setDepth(-20);
    this.mid = this.add.tileSprite(0, 260, W, 260, 'mtnMid').setOrigin(0).setScrollFactor(0).setDepth(-10);
    for (let i = 0; i < 100; i++) {
      const x = Phaser.Math.Between(0, WORLD_W);
      if (this.inHole(x, 40)) continue;
      this.add
        .image(x, GROUND_Y + 4, 'rock' + Phaser.Math.Between(0, 2))
        .setOrigin(0.5, 1)
        .setScale(Phaser.Math.FloatBetween(0.6, 1.5))
        .setDepth(-4);
    }
  }

  buildGround() {
    this.groundZones = [];
    let start = 0;
    this.holes.forEach((h) => {
      this.addGroundSegment(start, h.x);
      this.add.rectangle(h.x, GROUND_Y, h.w, H - GROUND_Y + 10, 0x05060f).setOrigin(0).setDepth(-6);
      start = h.x + h.w;
    });
    this.addGroundSegment(start, WORLD_W);
  }

  addGroundSegment(x0, x1) {
    this.add.tileSprite(x0, GROUND_Y, x1 - x0, 80, 'ground').setOrigin(0).setDepth(-5);
    const zone = this.add.zone((x0 + x1) / 2, GROUND_Y + 40, x1 - x0, 80);
    this.physics.add.existing(zone, true);
    this.groundZones.push(zone);
  }

  buildObstacles() {
    this.obstacles = this.physics.add.staticGroup();
    // Unas ~60% de las rocas esconden una gema (mínimo 5 para que el turbo sea alcanzable)
    const n = this.obstacleXs.length;
    const count = Math.min(n, Math.max(GEMS_NEEDED, Math.round(n * 0.6)));
    const withGem = Phaser.Utils.Array.Shuffle([...Array(n).keys()]).slice(0, count);
    this.obstacleXs.forEach((x, i) => {
      const rock = this.obstacles.create(x, GROUND_Y, 'obs' + Phaser.Math.Between(0, 1));
      rock.setOrigin(0.5, 1).setDepth(0).refreshBody();
      rock.hp = ROCK_HP;
      rock.hasGem = withGem.includes(i);
    });
  }

  buildHud() {
    const style = { fontSize: '22px', color: '#ffffff', stroke: '#000000', strokeThickness: 4 };
    const hud = (obj) => obj.setScrollFactor(0).setDepth(100);
    this.hpText = hud(this.add.text(16, 14, '', { ...style, color: '#ff5252' }));
    this.armorText = hud(this.add.text(16, 14, '', { ...style, color: '#64b5f6' })); // corazones de armadura, a continuación de los rojos
    this.killText = hud(this.add.text(16, 44, '', style));
    this.gemText = hud(this.add.text(16, 74, '', { ...style, color: '#4dd0e1' }));
    this.boostText = hud(this.add.text(W / 2, 74, '', { ...style, fontSize: '24px' })).setOrigin(0.5, 0);

    hud(this.add.rectangle(W / 2 - 150, 16, 300, 8, 0x000000, 0.5).setOrigin(0));
    this.progress = this.add.rectangle(W / 2 - 150, 16, 1, 8, 0xb388ff).setOrigin(0);
    hud(this.progress).setDepth(101);

    // Barra del jefe (oculta hasta que aparece)
    this.bossUi = [
      hud(this.add.rectangle(W / 2 - 200, 52, 400, 14, 0x000000, 0.6).setOrigin(0)),
      hud(this.add.text(W / 2, 30, 'JEFE ZOMBI', { ...style, fontSize: '16px', color: '#ce93d8' }).setOrigin(0.5, 0)),
    ];
    this.bossBar = hud(this.add.rectangle(W / 2 - 200, 52, 400, 14, 0xab47bc).setOrigin(0)).setDepth(101);
    this.bossUi.push(this.bossBar);
    this.bossUi.forEach((o) => o.setVisible(false));

    // Barra del guardián (misma posición; nunca coinciden)
    this.guardUi = [
      hud(this.add.rectangle(W / 2 - 200, 52, 400, 14, 0x000000, 0.6).setOrigin(0)),
      hud(this.add.text(W / 2, 30, 'GUARDIÁN', { ...style, fontSize: '16px', color: '#ffab91' }).setOrigin(0.5, 0)),
    ];
    this.guardBar = hud(this.add.rectangle(W / 2 - 200, 52, 400, 14, 0xff7043).setOrigin(0)).setDepth(101);
    this.guardUi.push(this.guardBar);
    this.guardUi.forEach((o) => o.setVisible(false));

    this.scrollText = hud(this.add.text(16, 134, '', { ...style, fontSize: '18px', color: '#ffd54f' }));
    this.prompt = this.add
      .text(0, 0, '', { fontSize: '16px', color: '#ffffff', stroke: '#000000', strokeThickness: 4 })
      .setOrigin(0.5).setDepth(60).setVisible(false);

    // Poder del mentor (oculto hasta conseguirlo) y panel de misiones
    this.powerText = hud(this.add.text(16, 104, '', { ...style, fontSize: '18px', color: '#80deea' })).setVisible(false);
    hud(this.add.text(W - 12, 84, 'MISIONES', { fontSize: '13px', color: '#ffd54f', stroke: '#000000', strokeThickness: 3 })).setOrigin(1, 0);
    this.missions.forEach((m, i) => {
      m.label = hud(this.add.text(W - 12, 102 + i * 20, '', { fontSize: '14px', color: '#ffffff', stroke: '#000000', strokeThickness: 3 })).setOrigin(1, 0);
    });
    this.refreshMissions();

    this.refreshHud();

    const help = hud(
      this.add
        .text(W / 2, H - 44, '← → / A D mover    W / Z saltar    ↑ entrar a casas y abrir baúles\nESPACIO / X / J magia    SHIFT turbo (5 gemas)    Q onda de choque    M sonido', {
          fontSize: '14px', color: '#ffffff', stroke: '#000000', strokeThickness: 3, align: 'center', lineSpacing: 2,
        })
        .setOrigin(0.5)
    );
    this.tweens.add({ targets: help, alpha: 0, delay: 7000, duration: 800 });
  }

  refreshHud() {
    const hp = Math.max(this.hp, 0);
    this.hpText.setText('♥'.repeat(hp) + '♡'.repeat(MAX_HP - hp));
    this.armorText.setText('♥'.repeat(Math.max(this.armorHp, 0))).setPosition(this.hpText.x + this.hpText.width + 6, this.hpText.y);
    this.killText.setText('Zombis: ' + this.kills);
    this.gemText.setText(`◆ Gemas: ${this.gemCount}/${GEMS_NEEDED}`);
    this.scrollText.setText(this.weaponLevel ? '★ Disparo poderoso' : `❖ Pergaminos: ${this.scrolls}/${SCROLLS_NEEDED}`);
  }

  updateBoostHud(time) {
    if (time < this.boostUntil) {
      this.boostText.setText(`¡TURBO! ${((this.boostUntil - time) / 1000).toFixed(1)}s`).setColor('#80deea').setAlpha(1).setVisible(true);
    } else if (this.gemCount >= GEMS_NEEDED) {
      this.boostText.setText('¡TURBO LISTO! Pulsa SHIFT').setColor('#ffee58').setAlpha(Math.floor(time / 350) % 2 ? 0.55 : 1).setVisible(true);
    } else {
      this.boostText.setVisible(false);
    }
  }

  toast(text, color = '#ffffff', ms = 2500, y = 120) {
    const t = this.add
      .text(W / 2, y, text, { fontSize: '28px', color, stroke: '#000000', strokeThickness: 6, align: 'center' })
      .setOrigin(0.5).setScrollFactor(0).setDepth(150);
    this.tweens.add({ targets: t, alpha: 0, delay: ms, duration: 600, onComplete: () => t.destroy() });
  }

  // Trocitos que salen disparados (roca rota, explosión del jefe)
  burst(x, y, color, n) {
    for (let i = 0; i < n; i++) {
      const size = Phaser.Math.Between(4, 9);
      const piece = this.add.rectangle(x, y, size, size, color).setDepth(10);
      const a = Phaser.Math.FloatBetween(0, Math.PI * 2);
      const d = Phaser.Math.Between(30, 130);
      this.tweens.add({
        targets: piece, x: x + Math.cos(a) * d, y: y + Math.sin(a) * d + 30, alpha: 0,
        duration: Phaser.Math.Between(350, 800), onComplete: () => piece.destroy(),
      });
    }
  }

  // ---------- Bucle principal ----------
  update(time) {
    const cam = this.cameras.main;
    this.far.tilePositionX = cam.scrollX * 0.15;
    this.mid.tilePositionX = cam.scrollX * 0.4;

    if (this.state !== 'playing') return;

    if (this.inTransition) {
      this.player.setVelocityX(0); // fundido de entrada/salida de la casa
      return;
    }
    const mapX = this.inHouse ? this.inHouse.x : this.player.x;
    this.progress.width = Math.max(1, 300 * Phaser.Math.Clamp(mapX / GOAL_X, 0, 1));
    this.updatePlayer(time);
    if (this.state !== 'playing') return; // pudo haber caído
    this.updateInteractions();
    if (!this.inHouse) {
      this.updateSpawns(time);
    } else if (this.guard && this.guard.active) {
      this.guard.setVelocityX(0); // el guardián se queda quieto mientras estamos dentro de una casa
    }
    this.updateZombies(time);
    if (!this.inHouse) {
      this.updateBoss(time);
      this.updateGuardian(time);
      this.updateMentor();
    }
    this.updatePower(time);
    this.updateBoostHud(time);
  }

  updatePlayer(time) {
    const p = this.player;
    if (p.y > H + 40) return this.fallDeath();

    // Turbo: se consumen 5 gemas
    if (time >= this.boostUntil && this.boostUntil) {
      this.boostUntil = 0;
      p.clearTint();
    }
    const wantsBoost = Phaser.Input.Keyboard.JustDown(this.keys.SHIFT) || Phaser.Input.Keyboard.JustDown(this.keys.E);
    if (wantsBoost && !this.boostUntil && this.gemCount >= GEMS_NEEDED) {
      this.gemCount -= GEMS_NEEDED;
      this.boostUntil = time + BOOST_MS;
      p.setTint(0xb2ebf2);
      sfx.boost();
      this.refreshHud();
    }
    const boosting = time < this.boostUntil;
    const speed = boosting ? BOOST_SPEED : PLAYER_SPEED;
    if (boosting && time > this.nextGhost) {
      this.nextGhost = time + 50;
      const ghost = this.add.image(p.x, p.y, p.texture.key).setFlipX(p.flipX).setTint(0x4dd0e1).setAlpha(0.45).setDepth(1.5);
      this.tweens.add({ targets: ghost, alpha: 0, duration: 250, onComplete: () => ghost.destroy() });
    }

    const left = this.cursors.left.isDown || this.keys.A.isDown;
    const right = this.cursors.right.isDown || this.keys.D.isDown;
    const jump = this.keys.W.isDown || this.keys.Z.isDown; // ↑ se usa para entrar/abrir (updateInteractions)
    const onGround = p.body.touching.down || p.body.blocked.down;

    if (time >= this.knockUntil) {
      if (left) { p.setVelocityX(-speed); p.setFlipX(true); }
      else if (right) { p.setVelocityX(speed); p.setFlipX(false); }
      else p.setVelocityX(0);
      if (jump && onGround) {
        p.setVelocityY(-JUMP_SPEED);
        sfx.jump();
      }
    }

    const casting = time < this.castUntil;
    const T = this.armorHp > 0 ? 'A' : ''; // texturas con armadura
    const S = this.armorHp > 0 ? '-a' : ''; // animaciones con armadura
    if (!onGround) {
      p.anims.stop();
      p.setTexture((casting ? 'kidCast' : 'kidJump') + T);
    } else if (casting) {
      p.anims.stop();
      p.setTexture('kidCast' + T);
    } else if (left || right) {
      p.anims.timeScale = boosting ? 1.6 : 1;
      p.anims.play('kid-walk' + S, true);
    } else {
      p.anims.timeScale = 1;
      p.anims.play('kid-idle' + S, true);
    }

    // Detalles de vida: chispas que salen de la mano y polvo al caminar
    const dir = p.flipX ? -1 : 1;
    if (time > this.nextSpark) {
      this.nextSpark = time + 140;
      const sx = p.x + dir * 18 + Phaser.Math.Between(-3, 3);
      const sy = p.y - 1 + Phaser.Math.Between(-3, 3);
      const spark = this.add.circle(sx, sy, Phaser.Math.Between(1, 2), Math.random() < 0.5 ? 0x80deea : 0xffffff).setDepth(2.5);
      this.tweens.add({
        targets: spark, x: sx + Phaser.Math.Between(-6, 6), y: sy - Phaser.Math.Between(14, 24), alpha: 0,
        duration: 500, onComplete: () => spark.destroy(),
      });
    }
    if (onGround && (left || right) && time > this.nextDust) {
      this.nextDust = time + (boosting ? 90 : 170);
      const dust = this.add.circle(p.x - dir * 8, p.y + 30, 3, 0x9e96ae, 0.6).setDepth(1.4);
      this.tweens.add({ targets: dust, scale: 2.2, alpha: 0, y: dust.y - 4, duration: 350, onComplete: () => dust.destroy() });
    }

    const fire = this.keys.SPACE.isDown || this.keys.X.isDown || this.keys.J.isDown;
    if (fire && time > this.lastShot + (this.weaponLevel ? POWER_SHOT_COOLDOWN : SHOT_COOLDOWN)) {
      this.lastShot = time;
      this.shoot();
    }
  }

  shoot() {
    const dir = this.player.flipX ? -1 : 1;
    const power = this.weaponLevel > 0;
    const bolt = this.bolts.create(this.player.x + dir * 24, this.player.y - 1, power ? 'boltPower' : 'bolt');
    bolt.setDepth(3).setFlipX(dir < 0);
    bolt.body.setAllowGravity(false);
    bolt.setVelocityX(dir * (power ? 700 : 620));
    bolt.dmg = power ? 2 : 1;
    bolt.pierce = power; // el disparo poderoso atraviesa zombis (pero no jefes, rocas ni pilares)
    bolt.hitSet = power ? new Set() : null;
    if (power) sfx.shootPower();
    else sfx.shoot();
    this.castUntil = this.time.now + 160; // pose de lanzamiento
    this.time.delayedCall(1100, () => bolt.destroy());
  }

  // ---------- Rocas y gemas ----------
  hitRock(bolt, rock) {
    bolt.destroy();
    this.damageRock(rock, bolt.dmg || 1);
  }

  damageRock(rock, dmg) {
    if (!rock.active) return;
    rock.hp -= dmg;
    if (rock.hp <= 0) return this.breakRock(rock);
    sfx.rockHit();
    rock.setTint(ROCK_TINTS[ROCK_HP - rock.hp]);
    this.burst(rock.x, rock.y - rock.displayHeight / 2, 0x8f87a8, 3);
    this.tweens.add({ targets: rock, scaleX: 1.08, duration: 50, yoyo: true });
  }

  breakRock(rock) {
    const { x, y, hasGem } = rock;
    sfx.rockBreak();
    this.burst(x, y - 22, 0x8f87a8, 12);
    rock.destroy();
    if (hasGem) this.dropGem(x, y - 30);
  }

  dropGem(x, y) {
    const gem = this.gems.create(x, y, 'gem').setDepth(2).setBounce(0.45);
    gem.setVelocity(Phaser.Math.Between(-80, 80), -300);
  }

  collectGem(gem) {
    const { x, y } = gem;
    gem.destroy();
    this.gemCount++;
    this.refreshHud();
    sfx.gem();
    const pop = this.add.text(x, y - 20, '+◆', { fontSize: '20px', color: '#80deea', stroke: '#000000', strokeThickness: 3 }).setDepth(50);
    this.tweens.add({ targets: pop, y: y - 60, alpha: 0, duration: 600, onComplete: () => pop.destroy() });
  }

  // ---------- Zombis ----------
  updateSpawns(time) {
    // Por delante: según avanzas por el nivel
    while (this.nextSpawn < this.spawnList.length && this.player.x >= this.spawnList[this.nextSpawn].x - 700) {
      const s = this.spawnList[this.nextSpawn++];
      this.spawnZombie(s.x, s.brute, 1);
    }
    // Por detrás: de vez en cuando aparece uno justo fuera de pantalla, a tu espalda
    if (time > this.nextBehind) {
      this.nextBehind = time + Phaser.Math.Between(5000, 9000);
      const cam = this.cameras.main;
      const alive = this.zombies.getChildren().filter((z) => !z.dying && z.x < WORLD_W).length;
      const nearCage = this.guardState !== 'dead' && Math.abs(this.player.x - CAGE_X) < 900;
      if (cam.scrollX > 200 && this.player.x < ARENA_L - 400 && alive < 8 && !nearCage) {
        this.spawnZombie(cam.scrollX - 60, Math.random() < 0.12, -1);
      }
    }
  }

  spawnZombie(x, brute, dir, opts = {}) {
    if (!opts.raw) x = this.safeX(x, dir); // raw: posición exacta (salas de las casas, fuera del mapa)
    const z = this.zombies.create(x, GROUND_Y - (brute ? 110 : 70), brute ? 'brute0' : 'zombie0');
    z.setDepth(1);
    if (brute) z.setScale(1.45);
    z.body.setSize(24, 60).setOffset(10, 4);
    z.brute = brute;
    z.hp = brute ? 6 : 2;
    z.damage = brute ? 2 : 1;
    z.speed = brute ? Phaser.Math.Between(40, 60) : Phaser.Math.Between(45, 85);
    z.knockUntil = 0;
    z.dying = false;
    z.windupUntil = 0;
    z.nextShot = this.time.now + Phaser.Math.Between(1500, 2800); // solo los rojos disparan
    if (brute) sfx.roar();
  }

  updateZombies(time) {
    const px = this.player.x;
    [...this.zombies.getChildren()].forEach((z) => {
      if (z.y > H + 120) return z.destroy(); // cayó por un agujero
      if (z.dying || time < z.knockUntil) return;
      const dx = px - z.x;

      // El zombi rojo se detiene, parpadea y lanza una bola de fuego hacia ti
      if (z.brute) {
        if (z.windupUntil) {
          z.setVelocityX(0);
          z.anims.stop();
          z.setTint(Math.floor(time / 90) % 2 ? 0xffcc80 : 0xffffff);
          if (time >= z.windupUntil) {
            z.windupUntil = 0;
            z.clearTint();
            this.bruteFire(z);
          }
          return;
        }
        const dist = Math.abs(dx);
        const grounded = z.body.touching.down || z.body.blocked.down;
        if (time > z.nextShot && dist > 180 && dist < 560 && grounded) {
          z.windupUntil = time + 450;
          z.nextShot = time + Phaser.Math.Between(2500, 3600);
          return;
        }
      }

      if (Math.abs(dx) < 650) {
        z.setVelocityX(Math.sign(dx) * z.speed);
        z.setFlipX(dx > 0); // el sprite original mira a la izquierda
        z.anims.play(z.brute ? 'brute-walk' : 'zombie-walk', true);
        // si choca con una roca, salta
        const blocked = z.body.blocked.left || z.body.blocked.right || z.body.touching.left || z.body.touching.right;
        if (blocked && (z.body.touching.down || z.body.blocked.down)) z.setVelocityY(-430);
      } else {
        z.setVelocityX(0);
      }
    });
  }

  bruteFire(z) {
    const p = this.player;
    const dir = Math.sign(p.x - z.x) || 1;
    const ox = z.x + dir * 40;
    const oy = z.y - 25;
    const angle = Math.atan2(p.y - oy, p.x - ox);
    const shot = this.bruteShots.create(ox, oy, 'bruteShot').setDepth(3);
    shot.body.setAllowGravity(false);
    shot.body.setCircle(7, 3, 3);
    shot.setVelocity(Math.cos(angle) * 260, Math.sin(angle) * 260);
    sfx.spit();
    this.time.delayedCall(3000, () => shot.destroy());
  }

  // ---------- Casas ----------
  buildHouses() {
    // Recompensas de los baúles (una por casa): 3 pergaminos y 1 armadura garantizados; el resto, al azar
    const extras = Array.from({ length: this.houseXs.length - SCROLLS_NEEDED - 1 }, () => Phaser.Utils.Array.GetRandom(['scroll', 'heal', 'heal', 'gems']));
    const rewards = Phaser.Utils.Array.Shuffle(['scroll', 'scroll', 'scroll', 'armor', ...extras]);

    this.houses = this.houseXs.map((x, i) => {
      const L = ROOM_BASE + i * ROOM_STEP;
      const h = { x, roomL: L, doorX: L + 70, chestX: L + ROOM_W - 220, reward: rewards[i], chestOpened: false, spawned: false };

      this.add.image(x, GROUND_Y + 2, 'house').setOrigin(0.5, 1).setDepth(-2);

      // Sala interior (lejos del mapa): papel pintado, suelo de madera, ventanas, estantes, puerta, alfombra y baúl
      this.add.tileSprite(L, 0, ROOM_W, GROUND_Y, 'wall').setOrigin(0).setDepth(-9);
      this.add.rectangle(L, 0, ROOM_W, 22, 0x2e2038).setOrigin(0).setDepth(-8);
      this.add.rectangle(L, GROUND_Y - 12, ROOM_W, 12, 0x2e2038).setOrigin(0).setDepth(-6);
      this.add.tileSprite(L, GROUND_Y, ROOM_W, 80, 'plank').setOrigin(0).setDepth(-5);
      [300, 720, 1100].forEach((dx) => this.add.image(L + dx, 290, 'window').setDepth(-8));
      [480, 920].forEach((dx) => this.add.image(L + dx, GROUND_Y, 'shelf').setOrigin(0.5, 1).setDepth(-7));
      this.add.image(h.doorX, GROUND_Y, 'doorIn').setOrigin(0.5, 1).setDepth(-7);
      this.add.image(h.chestX, GROUND_Y - 1, 'rug').setOrigin(0.5, 1).setDepth(-6);
      h.chest = this.add.image(h.chestX, GROUND_Y, 'chest').setOrigin(0.5, 1).setDepth(0.5);

      const zone = this.add.zone(L + ROOM_W / 2, GROUND_Y + 40, ROOM_W, 80);
      this.physics.add.existing(zone, true);
      this.groundZones.push(zone); // así recibe los mismos colliders que el suelo del mapa
      return h;
    });
  }

  // Cambia el área jugable (mapa o sala): límites del mundo y de la cámara
  setArea(left, width) {
    this.physics.world.setBounds(left, 0, width, H, true, true, true, false);
    this.cameras.main.setBounds(left, 0, width, H);
  }

  // ↑ interactúa: entrar a una casa, salir de ella o abrir el baúl (el salto es W / Z)
  updateInteractions() {
    const up = Phaser.Input.Keyboard.JustDown(this.cursors.up);
    const p = this.player;
    const grounded = p.body.touching.down || p.body.blocked.down;
    let target = null;
    if (!this.inHouse) {
      const h = this.houses.find((hh) => Math.abs(p.x - hh.x) < 45);
      if (h) target = { x: h.x, y: GROUND_Y - 165, label: '↑ Entrar', act: () => this.enterHouse(h) };
    } else {
      const h = this.inHouse;
      if (Math.abs(p.x - h.doorX) < 45) target = { x: h.doorX, y: GROUND_Y - 112, label: '↑ Salir', act: () => this.exitHouse(h) };
      else if (!h.chestOpened && Math.abs(p.x - h.chestX) < 55) target = { x: h.chestX, y: GROUND_Y - 62, label: '↑ Abrir baúl', act: () => this.openChest(h) };
    }
    if (target) this.prompt.setText(target.label).setPosition(target.x, target.y).setVisible(true);
    else this.prompt.setVisible(false);
    if (target && up && grounded) target.act();
  }

  enterHouse(h) {
    this.inTransition = true;
    this.prompt.setVisible(false);
    sfx.door();
    this.cameras.main.fadeOut(220, 0, 0, 0);
    this.time.delayedCall(240, () => {
      if (this.state !== 'playing') return;
      this.inHouse = h;
      this.setArea(h.roomL, ROOM_W);
      this.player.setPosition(h.roomL + 130, GROUND_Y - 40).setVelocity(0, 0);
      this.cameras.main.setScroll(h.roomL, 0);
      if (!h.spawned) this.spawnHouseZombies(h);
      this.cameras.main.fadeIn(220, 0, 0, 0);
      this.inTransition = false;
    });
  }

  exitHouse(h) {
    this.inTransition = true;
    this.prompt.setVisible(false);
    sfx.door();
    this.cameras.main.fadeOut(220, 0, 0, 0);
    this.time.delayedCall(240, () => {
      if (this.state !== 'playing') return;
      this.inHouse = null;
      this.setArea(0, WORLD_W);
      this.player.setPosition(h.x, GROUND_Y - 40).setVelocity(0, 0);
      this.cameras.main.setScroll(Phaser.Math.Clamp(h.x - 300, 0, WORLD_W - W), 0);
      this.cameras.main.fadeIn(220, 0, 0, 0);
      this.inTransition = false;
      this.invulnerable = true; // un respiro al salir, por si hay zombis cerca de la puerta
      this.time.delayedCall(1200, () => (this.invulnerable = false));
    });
  }

  // Pocos zombis al azar; con 60% de probabilidad hay uno o dos rojos
  spawnHouseZombies(h) {
    h.spawned = true;
    const normals = Phaser.Math.Between(2, 4);
    const reds = Math.random() < 0.6 ? Phaser.Math.Between(1, 2) : 0;
    const total = normals + reds;
    for (let i = 0; i < total; i++) {
      const x = h.roomL + 600 + (i * (ROOM_W - 900)) / total + Phaser.Math.Between(-40, 40);
      this.spawnZombie(x, i >= normals, -1, { raw: true });
    }
  }

  openChest(h) {
    h.chestOpened = true;
    h.chest.setTexture('chestOpen');
    sfx.chest();
    this.burst(h.chestX, GROUND_Y - 30, 0xffd54f, 14);

    // Con el disparo poderoso ya conseguido, los pergaminos se convierten en gemas
    const reward = h.reward === 'scroll' && this.weaponLevel > 0 ? 'gems' : h.reward;
    if (reward === 'scroll') {
      this.scrolls++;
      const icon = this.add.image(h.chestX, GROUND_Y - 50, 'scroll').setDepth(20);
      this.tweens.add({ targets: icon, y: icon.y - 60, alpha: 0, duration: 1100, onComplete: () => icon.destroy() });
      this.toast(`¡Pergamino encontrado! (${Math.min(this.scrolls, SCROLLS_NEEDED)}/${SCROLLS_NEEDED})`, '#ffd54f', 2200);
      if (this.scrolls >= SCROLLS_NEEDED) this.upgradeWeapon();
    } else if (reward === 'armor') {
      this.equipArmor();
    } else if (reward === 'heal') {
      this.hp = Math.min(MAX_HP, this.hp + 2);
      this.toast('¡Poción! +2 corazones', '#ff8a80', 2200);
    } else {
      this.gemCount += 3;
      this.toast('¡Gemas! +3', '#80deea', 2200);
    }
    this.refreshHud();
  }

  // ---------- Armadura y curación ----------
  equipArmor() {
    const repair = this.armorHp > 0; // si aún llevas armadura, el baúl la repara
    this.armorHp = ARMOR_HP;
    this.refreshHud();
    sfx.armorOn();
    this.burst(this.player.x, this.player.y, 0xb0bec5, 18);
    this.toast(repair ? '¡Armadura reparada!' : `¡ARMADURA!\n+${ARMOR_HP} corazones azules`, '#90caf9', 3000);
  }

  breakArmor() {
    sfx.armorBreak();
    this.burst(this.player.x, this.player.y, 0xb0bec5, 16);
    this.burst(this.player.x, this.player.y, 0xffd600, 6);
    this.toast('¡Perdiste la armadura!', '#90caf9', 1800);
  }

  // Los zombis pueden soltar un corazón (+1); los rojos, una poción (+2). Con poca vida cae más seguido.
  maybeDropHeal(z) {
    const needy = this.hp <= 2 ? 2 : 1;
    if (z.brute) {
      if (Math.random() < BRUTE_POTION_CHANCE * needy) this.dropHeal('potion', z.x, z.y - 20);
    } else if (Math.random() < HEART_DROP_CHANCE * needy) {
      this.dropHeal('heart', z.x, z.y - 20);
    }
  }

  dropHeal(kind, x, y) {
    const item = this.healItems.create(x, y, kind === 'potion' ? 'potion' : 'heartItem').setDepth(2).setBounce(0.4);
    item.heal = kind === 'potion' ? 2 : 1;
    item.setVelocity(Phaser.Math.Between(-90, 90), -280);
    // desaparece a los ~20 s (parpadea los últimos 4)
    this.time.delayedCall(16000, () => {
      if (item.active) this.tweens.add({ targets: item, alpha: 0.25, yoyo: true, repeat: 7, duration: 250, onComplete: () => item.destroy() });
    });
  }

  // Solo se recoge si te falta vida (si no, se queda esperándote). La armadura no se cura con esto.
  collectHeal(item) {
    if (this.hp >= MAX_HP) return;
    const { x, y } = item;
    this.hp = Math.min(MAX_HP, this.hp + item.heal);
    item.destroy();
    this.refreshHud();
    sfx.heal();
    const pop = this.add.text(x, y - 20, `+${item.heal}♥`, { fontSize: '20px', color: '#ff8a80', stroke: '#000000', strokeThickness: 3 }).setDepth(50);
    this.tweens.add({ targets: pop, y: y - 60, alpha: 0, duration: 700, onComplete: () => pop.destroy() });
  }

  upgradeWeapon() {
    this.weaponLevel = 1;
    this.scrolls = 0;
    this.refreshHud();
    sfx.powerUp();
    this.burst(this.player.x, this.player.y, 0xffa726, 24);
    this.time.delayedCall(2400, () => this.toast('¡DISPARO PODEROSO!\nAtraviesa zombis y pega el doble', '#ffcc80', 3200));
    this.completeMission('scrolls');
  }

  // ---------- Misiones ----------
  initMissions() {
    this.missions = [
      { id: 'rescue', text: 'Libera al mentor (opcional)', done: false },
      { id: 'scrolls', text: 'Reúne 3 pergaminos (opcional)', done: false },
      { id: 'boss', text: 'Vence al jefe final', done: false },
    ];
  }

  refreshMissions() {
    this.missions.forEach((m) => m.label.setText((m.done ? '☑ ' : '☐ ') + m.text).setColor(m.done ? '#b9f6ca' : '#ffffff'));
  }

  completeMission(id) {
    const m = this.missions.find((x) => x.id === id);
    if (!m || m.done) return;
    m.done = true;
    this.refreshMissions();
    this.toast('¡MISIÓN CUMPLIDA!\n' + m.text.replace(' (opcional)', ''), '#ffee58', 2500, 190);
  }

  dialog(speaker, text, ms) {
    const box = this.add.rectangle(W / 2, H - 96, 660, 84, 0x000000, 0.78).setStrokeStyle(2, 0xb388ff).setScrollFactor(0).setDepth(180);
    const name = this.add.text(W / 2 - 318, H - 132, speaker, { fontSize: '15px', color: '#ce93d8' }).setScrollFactor(0).setDepth(181);
    const body = this.add.text(W / 2 - 318, H - 114, text, { fontSize: '18px', color: '#ffffff', lineSpacing: 4 }).setScrollFactor(0).setDepth(181);
    const all = [box, name, body];
    this.tweens.add({ targets: all, alpha: 0, delay: ms, duration: 500, onComplete: () => all.forEach((o) => o.destroy()) });
  }

  // ---------- Mentor enjaulado y su guardián (misión opcional) ----------
  buildMentor() {
    this.mentor = this.add.image(CAGE_X, GROUND_Y, 'mentor').setOrigin(0.5, 1).setScale(1.3).setFlipX(true).setDepth(0.5);
    this.cage = this.add.image(CAGE_X, GROUND_Y, 'cage').setOrigin(0.5, 1).setDepth(0.6);
    // Pilares de piedra: frenan las embestidas del guardián (se estrella y queda aturdido)
    this.pillars = this.physics.add.staticGroup();
    [-330, -150, 120, 380].forEach((dx) => {
      this.pillars.create(CAGE_X + dx, GROUND_Y, 'pillar').setOrigin(0.5, 1).setDepth(0.4).refreshBody();
    });
    this.tweens.add({ targets: this.mentor, scaleY: 1.33, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    this.helpCall = this.add
      .text(CAGE_X, GROUND_Y - 135, '¡Ayúdame!', { fontSize: '16px', color: '#ffffff', stroke: '#000000', strokeThickness: 4 })
      .setOrigin(0.5).setDepth(5);
    this.tweens.add({ targets: this.helpCall, y: GROUND_Y - 145, duration: 500, yoyo: true, repeat: -1 });
  }

  spawnGuardian() {
    const g = this.physics.add.sprite(CAGE_X + 250, GROUND_Y - 100, 'guard0').setScale(1.5).setDepth(1); // 96 px: se puede saltar por encima
    g.body.setSize(24, 60).setOffset(10, 4);
    g.hp = GUARD_HP;
    g.enraged = false;
    g.mode = 'idle'; // idle | stalk | windup | charge | recover | return
    g.modeStart = this.time.now;
    g.chargeDir = 1;
    g.fast = false; // embestida encadenada (más rápida de preparar)
    g.chain = false;
    g.stalkTime = 1000;
    g.dustAt = 0;
    g.stunMs = 0; // aturdimiento largo tras estrellarse contra un pilar
    this.guard = g;
    this.guardState = 'alive';
    this.groundZones.forEach((zone) => this.physics.add.collider(g, zone));
    this.physics.add.collider(g, this.pillars);
    this.physics.add.overlap(g, this.bolts, (x, y) => this.hitGuardian(x === g ? y : x));
    this.physics.add.overlap(this.player, g, () => {
      if (this.guardState === 'alive') this.damagePlayer(g.mode === 'charge' ? 2 : 1, g.x);
    });
  }

  showGuardUi(on) {
    this.guardUi.forEach((o) => o.setVisible(on));
  }

  // Patrulla cerca de la jaula. Si te alejas más de 650 px de ella te deja en paz y vuelve a su puesto.
  updateGuardian(time) {
    const p = this.player;
    if (this.guardState === 'sleep') {
      if (p.x >= CAGE_X - 750) this.spawnGuardian();
      return;
    }
    const g = this.guard;
    if (this.guardState === 'dead' || !g.active) return;

    const near = Math.abs(p.x - CAGE_X) < 650;
    const dx = p.x - g.x;
    const dir = Math.sign(dx) || 1;
    const t = time - g.modeStart;
    const en = g.enraged;
    const setMode = (m) => {
      g.mode = m;
      g.modeStart = time;
    };
    const stalk = () => {
      setMode('stalk');
      g.stalkTime = Phaser.Math.Between(800, 1400) / (en ? 1.3 : 1);
      this.showGuardUi(true);
    };
    const grounded = g.body.touching.down || g.body.blocked.down;
    const sideBlocked = g.body.blocked.left || g.body.blocked.right || g.body.touching.left || g.body.touching.right;
    const hop = () => {
      if (grounded && sideBlocked) g.setVelocityY(-520); // salta los pilares al caminar (al embestir, se estrella)
    };
    if (g.mode !== 'charge' && g.mode !== 'windup') g.setFlipX(dx > 0); // el sprite original mira a la izquierda

    switch (g.mode) {
      case 'idle':
        g.setVelocityX(0);
        g.anims.stop();
        g.setTexture('guard0');
        if (near && Math.abs(dx) < 560) {
          stalk();
          if (!this.guardWarned) {
            this.guardWarned = true;
            this.toast('¡El guardián protege al mentor!', '#ffcc80', 2200);
          }
        }
        break;

      case 'stalk': {
        if (!near) {
          setMode('return');
          this.showGuardUi(false);
          break;
        }
        let v = dir * (en ? 125 : 95);
        if ((g.x < CAGE_X - GUARD_ZONE && v < 0) || (g.x > CAGE_X + GUARD_ZONE && v > 0) || Math.abs(dx) < 90) v = 0;
        g.setVelocityX(v);
        if (v !== 0) hop();
        g.anims.play('guard-walk', true);
        if (t > g.stalkTime && Math.abs(dx) > 100 && Math.abs(dx) < 480) {
          g.chargeDir = dir;
          setMode('windup');
          sfx.charge();
        }
        break;
      }

      case 'windup': // aviso: parpadea antes de embestir
        g.setVelocityX(0);
        g.anims.stop();
        g.setTexture('guard0');
        g.setFlipX(g.chargeDir > 0);
        g.setTint(Math.floor(time / 80) % 2 ? 0xff8a65 : 0xffffff);
        if (t > (g.fast ? 250 : en ? 330 : 500)) {
          g.clearTint();
          g.fast = false;
          setMode('charge');
        }
        break;

      case 'charge': {
        g.anims.stop();
        g.setTexture('guardCharge');
        g.setVelocityX(g.chargeDir * (en ? 620 : 520));
        if (time > g.dustAt) {
          g.dustAt = time + 60;
          const dust = this.add.circle(g.x - g.chargeDir * 30, g.y + 46, 5, 0x9e96ae, 0.6).setDepth(1.4);
          this.tweens.add({ targets: dust, scale: 2.5, alpha: 0, duration: 350, onComplete: () => dust.destroy() });
        }
        if (t > 80 && (g.body.blocked.left || g.body.blocked.right || g.body.touching.left || g.body.touching.right)) {
          this.guardRam(g); // chocó contra un pilar
          break;
        }
        const edge = (g.chargeDir < 0 && g.x < CAGE_X - GUARD_ZONE - 40) || (g.chargeDir > 0 && g.x > CAGE_X + GUARD_ZONE + 40);
        if (t > 700 || edge) {
          g.setVelocityX(0);
          this.cameras.main.shake(120, 0.004);
          g.chain = en && Math.random() < 0.5; // enfurecido: a veces embiste dos veces seguidas
          g.setTint(0x9fa8da); // aturdido: buen momento para atacar
          setMode('recover');
        }
        break;
      }

      case 'recover':
        g.setVelocityX(0);
        g.anims.stop();
        g.setTexture('guard0');
        if (t > (g.stunMs || (g.chain ? 350 : 900))) {
          g.stunMs = 0;
          g.clearTint();
          if (g.chain && near) {
            g.chain = false;
            g.fast = true;
            g.chargeDir = dir;
            setMode('windup');
            sfx.charge();
          } else {
            g.chain = false;
            stalk();
          }
        }
        break;

      case 'return': {
        if (near) {
          stalk();
          break;
        }
        const d = CAGE_X + 250 - g.x;
        if (Math.abs(d) < 20) {
          g.setVelocityX(0);
          setMode('idle');
          break;
        }
        g.setFlipX(d > 0);
        g.setVelocityX(Math.sign(d) * 80);
        hop();
        g.anims.play('guard-walk', true);
        break;
      }
    }
  }

  // Se estrella contra un pilar: recibe daño y queda aturdido el doble de tiempo
  guardRam(g) {
    g.setVelocityX(0);
    sfx.rockBreak();
    this.cameras.main.shake(260, 0.01);
    this.burst(g.x + g.chargeDir * 30, g.y, 0x8f87a8, 14);
    const pop = this.add
      .text(g.x, g.y - 70, '¡Se estrelló!', { fontSize: '20px', color: '#ffee58', stroke: '#000000', strokeThickness: 4 })
      .setOrigin(0.5).setDepth(50);
    this.tweens.add({ targets: pop, y: pop.y - 30, alpha: 0, duration: 900, onComplete: () => pop.destroy() });
    g.chain = false;
    g.stunMs = 1900;
    g.setTint(0x9fa8da);
    g.mode = 'recover';
    g.modeStart = this.time.now;
    this.damageGuardian(3);
  }

  hitGuardian(bolt) {
    bolt.destroy();
    this.damageGuardian(bolt.dmg || 1);
  }

  damageGuardian(n) {
    const g = this.guard;
    if (this.guardState !== 'alive' || !g || !g.active) return;
    g.hp -= n;
    g.setTintFill(0xffffff);
    this.time.delayedCall(60, () => g.active && g.mode !== 'recover' && g.clearTint());
    this.guardBar.width = Math.max(0, 400 * (g.hp / GUARD_HP));
    sfx.hit();
    if (g.mode === 'idle' || g.mode === 'return') {
      g.mode = 'stalk'; // le disparaste desde lejos: se despierta
      g.modeStart = this.time.now;
      g.stalkTime = 600;
      this.showGuardUi(true);
    }
    if (!g.enraged && g.hp <= GUARD_HP / 2) {
      g.enraged = true;
      sfx.roar();
      this.cameras.main.shake(250, 0.007);
      this.toast('¡EL GUARDIÁN SE ENFURECE!', '#ff8a65', 1500);
    }
    if (g.hp <= 0) this.killGuardian();
  }

  killGuardian() {
    const g = this.guard;
    this.guardState = 'dead';
    g.body.enable = false;
    g.anims.stop();
    g.clearTint();
    g.setTexture('guard0');
    this.kills++;
    this.refreshHud();
    this.showGuardUi(false);
    sfx.bossDie();
    this.dropHeal('potion', g.x, g.y - 30); // el guardián siempre suelta una poción
    this.cameras.main.shake(500, 0.012);
    this.burst(g.x, g.y, 0x5c6bc0, 24);
    this.burst(g.x, g.y - 30, 0xff6e40, 14);
    this.tweens.add({ targets: g, alpha: 0, scaleY: 0.9, duration: 900, onComplete: () => g.destroy() });
    this.time.delayedCall(800, () => this.openCage());
  }

  openCage() {
    if (this.state !== 'playing') return;
    sfx.rockBreak();
    this.burst(CAGE_X, GROUND_Y - 50, 0x78909c, 18);
    this.cage.destroy();
    this.helpCall.destroy();
    this.mentorFree = true;
    this.toast('¡El mentor es libre!\nAcércate a hablar con él', '#b9f6ca', 3000);
    this.tweens.add({ targets: this.mentor, y: GROUND_Y - 30, duration: 220, yoyo: true, repeat: 2 });
  }

  updateMentor() {
    if (!this.mentorFree || this.mentorDone) return;
    if (Math.abs(this.player.x - CAGE_X) < 90) this.giveShockwave();
  }

  giveShockwave() {
    this.mentorDone = true;
    this.hasShockwave = true;
    this.shockReadyAt = 0;
    this.powerText.setVisible(true);
    this.completeMission('rescue');
    sfx.powerUp();
    this.burst(this.player.x, this.player.y, 0x80deea, 20);
    this.dialog('Mentor', '¡Gracias, Gaspar! Te entrego mi poder:\nla ONDA DE CHOQUE. Pulsa Q para usarla.', 5500);
    this.tweens.add({
      targets: this.mentor, alpha: 0, delay: 5000, duration: 700,
      onComplete: () => {
        this.burst(this.mentor.x, this.mentor.y - 40, 0xb388ff, 16);
        this.mentor.destroy();
      },
    });
  }

  // ---------- Poder del mentor: onda de choque (tecla Q) ----------
  updatePower(time) {
    const pressed = Phaser.Input.Keyboard.JustDown(this.keys.Q); // se consume siempre para no acumular pulsaciones
    if (!this.hasShockwave) return;
    if (pressed && time >= this.shockReadyAt) this.castShockwave(time);
    const left = this.shockReadyAt - time;
    if (left > 0) this.powerText.setText(`◎ Onda (Q): ${(left / 1000).toFixed(1)}s`).setColor('#90a4ae');
    else this.powerText.setText('◎ Onda (Q): ¡LISTA!').setColor('#80deea');
  }

  // Explosión alrededor del niño: daña y empuja zombis, rompe rocas, destruye proyectiles y golpea a los jefes
  castShockwave(time) {
    this.shockReadyAt = time + SHOCK_COOLDOWN;
    const p = this.player;
    const cx = p.x;
    const cy = p.y;
    const R = SHOCK_RADIUS;
    const dist = (o, extra = 0) => Phaser.Math.Distance.Between(cx, cy, o.x, o.y) < R + extra;

    sfx.shockwave();
    this.cameras.main.shake(250, 0.008);
    const ring = this.add.graphics().setDepth(8);
    this.tweens.addCounter({
      from: 0, to: 1, duration: 380,
      onUpdate: (tw) => {
        const v = tw.getValue();
        ring.clear();
        ring.fillStyle(0x4dd0e1, 0.22 * (1 - v)).fillCircle(cx, cy, R * v);
        ring.lineStyle(10 * (1 - v) + 2, 0x80deea, 1 - v).strokeCircle(cx, cy, R * v);
      },
      onComplete: () => ring.destroy(),
    });

    [...this.zombies.getChildren()].forEach((z) => {
      if (z.dying || !dist(z, z.brute ? 40 : 0)) return;
      this.damageZombie(z, 3, Math.sign(z.x - cx) || 1, 460);
      z.setVelocityY(-220);
    });
    [...this.bossShots.getChildren(), ...this.bruteShots.getChildren()].forEach((s) => {
      if (!dist(s, 20)) return;
      this.burst(s.x, s.y, 0xffffff, 4);
      s.destroy();
    });
    [...this.obstacles.getChildren()].forEach((r) => {
      if (Math.abs(r.x - cx) < R && Math.abs(r.y - r.displayHeight / 2 - cy) < R) this.damageRock(r, 3);
    });
    if (this.boss && this.boss.active && this.bossState !== 'dead' && dist(this.boss, 110)) this.damageBoss(4);
    if (this.guard && this.guard.active && this.guardState === 'alive' && dist(this.guard, 80)) this.damageGuardian(4);
  }

  // ---------- Jefe ----------
  updateBoss(time) {
    if (this.bossState === 'idle') {
      // La cámara ya está en el borde izquierdo de la arena en este punto, así que el bloqueo no da tirón
      if (this.player.x >= ARENA_L + 300) this.startBoss();
      return;
    }
    const b = this.boss;
    if (this.bossState === 'dead' || !b.active) return;

    const dx = this.player.x - b.x;
    const dir = Math.sign(dx) || 1;
    b.setFlipX(dx > 0); // el sprite original mira a la izquierda

    if (this.bossState === 'entering') {
      b.setVelocityX(-110);
      b.anims.play('boss-walk', true);
      if (b.x <= ARENA_R - 170 || time > this.bossEnterUntil) {
        this.bossState = 'fight';
        this.setBossMode('advance', time);
      }
      return;
    }

    // Ciclo: avanza → carga y dispara → retrocede
    const t = time - b.modeStart;
    const en = b.enraged;
    if (b.mode === 'advance') {
      b.setVelocityX(Math.abs(dx) < 130 ? 0 : dir * (en ? 100 : 70));
      b.anims.play('boss-walk', true);
      if (t > (en ? 1500 : 1900) || (Math.abs(dx) < 130 && t > 500)) this.setBossMode('windup', time);
    } else if (b.mode === 'windup') {
      b.setVelocityX(0);
      b.anims.stop();
      b.setTexture('boss0');
      if (Math.floor(time / 90) % 2) b.setTint(0xffcc80);
      else b.clearTint();
      if (t > 500) {
        b.clearTint();
        this.bossFire();
        this.setBossMode('retreat', time);
      }
    } else {
      let v = -dir * (en ? 120 : 90);
      if ((b.x < ARENA_L + 110 && v < 0) || (b.x > ARENA_R - 110 && v > 0)) v = 0; // acorralado contra la pared
      b.setVelocityX(v);
      b.anims.play('boss-walk', true);
      if (t > (en ? 1300 : 1700)) this.setBossMode('advance', time);
    }
  }

  setBossMode(mode, time) {
    this.boss.mode = mode;
    this.boss.modeStart = time;
  }

  startBoss() {
    this.bossState = 'entering';
    this.bossEnterUntil = this.time.now + 3500;

    // Bloquea la arena: cámara y límites del mundo
    this.physics.world.setBounds(ARENA_L, 0, ARENA_R - ARENA_L, H, true, true, true, false);
    this.cameras.main.setBounds(ARENA_L, 0, ARENA_R - ARENA_L, H);
    this.cameras.main.shake(500, 0.01);

    sfx.startMusic('boss');
    sfx.bossAlert();
    this.toast('¡JEFE ZOMBI!', '#ce93d8');

    const b = this.physics.add.sprite(ARENA_R + 120, GROUND_Y - 130, 'boss0').setScale(3).setDepth(1);
    b.body.setSize(24, 60).setOffset(10, 4);
    b.hp = BOSS_HP;
    b.enraged = false;
    b.mode = 'advance';
    b.modeStart = 0;
    this.boss = b;

    this.groundZones.forEach((zone) => this.physics.add.collider(b, zone));
    // Sprite suelto + grupo: Phaser entrega primero el sprite, así que no asumimos el orden
    this.physics.add.overlap(b, this.bolts, (x, y) => this.hitBoss(x === b ? y : x));
    this.physics.add.overlap(this.player, b, () => {
      if (this.bossState !== 'dead') this.damagePlayer(2, b.x);
    });

    this.bossUi.forEach((o) => o.setVisible(true));
    this.bossBar.width = 400;
  }

  hitBoss(bolt) {
    bolt.destroy();
    this.damageBoss(bolt.dmg || 1);
  }

  damageBoss(n) {
    const b = this.boss;
    if (!b || this.bossState === 'dead' || !b.active) return;
    b.hp -= n;
    b.setTintFill(0xffffff);
    this.time.delayedCall(60, () => b.active && b.clearTint());
    this.bossBar.width = Math.max(0, 400 * (b.hp / BOSS_HP));
    sfx.hit();

    if (!b.enraged && b.hp <= BOSS_HP / 2) {
      b.enraged = true;
      sfx.roar();
      this.cameras.main.shake(300, 0.008);
      this.toast('¡EL JEFE SE ENFURECE!', '#ff8a80', 1500);
    }
    if (b.hp <= 0) this.killBoss();
  }

  // Dispara hacia ti en abanico (3 disparos, 5 si está enfurecido) y/o disparos rasantes que hay que saltar
  bossFire() {
    const b = this.boss;
    const p = this.player;
    const en = b.enraged;
    const dir = Math.sign(p.x - b.x) || 1;
    const ox = b.x + dir * 55;
    const oy = b.y - 45;
    sfx.bossShot();

    const fan = en || Math.random() < 0.5;
    const low = en || !fan;
    if (fan) {
      const n = en ? 5 : 3;
      const base = Math.atan2(p.y - oy, p.x - ox);
      for (let k = 0; k < n; k++) this.spawnBossShot(ox, oy, base + (k - (n - 1) / 2) * 0.26, 300);
    }
    if (low) {
      const count = en ? 3 : 2;
      for (let i = 0; i < count; i++) {
        this.time.delayedCall(i * 380, () => {
          if (this.bossState === 'fight' && b.active) this.spawnBossShot(b.x + dir * 55, GROUND_Y - 22, dir > 0 ? 0 : Math.PI, 340);
        });
      }
    }
  }

  spawnBossShot(x, y, angle, speed) {
    const shot = this.bossShots.create(x, y, 'bossShot').setDepth(3);
    shot.body.setAllowGravity(false);
    shot.body.setCircle(8, 4, 4);
    shot.setVelocity(Math.cos(angle) * speed, Math.sin(angle) * speed);
    this.time.delayedCall(3500, () => shot.destroy());
  }

  killBoss() {
    const b = this.boss;
    this.bossState = 'dead';
    b.body.enable = false;
    b.anims.stop();
    b.clearTint();
    b.setTexture('boss0');
    this.bossShots.clear(true, true);
    this.kills++;
    this.refreshHud();
    this.bossUi.forEach((o) => o.setVisible(false));
    this.completeMission('boss');

    sfx.stopMusic();
    sfx.bossDie();
    this.cameras.main.shake(700, 0.015);
    this.burst(b.x, b.y, 0x7b1fa2, 30);
    this.burst(b.x, b.y - 40, 0x76ff03, 20);
    this.tweens.add({ targets: b, alpha: 0, scaleY: 2.4, duration: 1100, onComplete: () => b.destroy() });

    this.time.delayedCall(1300, () => {
      if (this.state !== 'playing') return;
      this.goal.setVisible(true);
      this.goal.body.enable = true;
      this.toast('¡Jefe derrotado!\nEntra al portal →', '#b9f6ca', 3500);
    });
  }

  // ---------- Daño al jugador ----------
  hitZombie(bolt, z) {
    if (z.dying) return;
    const dir = Math.sign(bolt.body.velocity.x) || 1;
    if (bolt.pierce) {
      if (bolt.hitSet.has(z)) return; // ya lo golpeó: no repetir mientras lo atraviesa
      bolt.hitSet.add(z);
    } else {
      bolt.destroy();
    }
    this.damageZombie(z, bolt.dmg || 1, dir, 140);
  }

  damageZombie(z, dmg, dir, power) {
    if (z.dying) return;
    z.hp -= dmg;
    z.windupUntil = 0; // un golpe interrumpe el disparo del zombi rojo
    z.setTintFill(0xffffff);
    this.time.delayedCall(80, () => z.active && z.clearTint());
    z.knockUntil = this.time.now + (power > 200 ? 350 : 180);
    z.setVelocityX(dir * (z.brute ? power * 0.35 : power));
    sfx.hit();

    if (z.hp <= 0) {
      z.dying = true;
      z.body.enable = false;
      z.anims.stop();
      this.kills++;
      this.refreshHud();
      sfx.die();
      this.maybeDropHeal(z);
      this.tweens.add({
        targets: z, alpha: 0, angle: dir * 80, y: z.y + 12, duration: 450,
        onComplete: () => z.destroy(),
      });
    }
  }

  hurtPlayer(z) {
    if (z.dying) return;
    this.damagePlayer(z.damage, z.x);
  }

  damagePlayer(dmg, srcX) {
    if (this.invulnerable || this.state !== 'playing') return;
    const p = this.player;
    // La armadura absorbe el daño antes que la vida; al llegar a 0 se rompe
    let rest = dmg;
    if (this.armorHp > 0) {
      const absorbed = Math.min(this.armorHp, rest);
      this.armorHp -= absorbed;
      rest -= absorbed;
      if (this.armorHp === 0) this.breakArmor();
    }
    this.hp -= rest;
    this.refreshHud();
    if (this.hp <= 0) return this.loseStage();

    if (rest === 0) sfx.armorHit();
    else sfx.hurt();
    this.invulnerable = true;
    const dir = Math.sign(p.x - srcX) || 1;
    p.setVelocity(dir * 320, -260);
    this.knockUntil = this.time.now + 250;
    this.tweens.add({ targets: p, alpha: 0.3, duration: 100, yoyo: true, repeat: 5 });
    this.time.delayedCall(1200, () => {
      this.invulnerable = false;
      p.setAlpha(1);
    });
  }

  // ---------- Caída y fin de etapa ----------
  fallDeath() {
    this.state = 'falling';
    this.player.body.enable = false;
    this.zombies.setVelocityX(0);
    sfx.fall();
    this.banner('¡CAÍSTE!', '#ffcc80', 'Volviendo a empezar...');
    this.time.delayedCall(1300, () => this.scene.restart());
  }

  freeze() {
    this.player.setVelocity(0, 0);
    this.player.anims.stop();
    this.zombies.setVelocityX(0);
    this.zombies.getChildren().forEach((z) => z.anims.stop());
    if (this.boss && this.boss.active) {
      this.boss.setVelocityX(0);
      this.boss.anims.stop();
    }
    if (this.guard && this.guard.active) {
      this.guard.setVelocityX(0);
      this.guard.anims.stop();
    }
    this.bossShots.clear(true, true);
    this.bruteShots.clear(true, true);
  }

  banner(title, color, lines) {
    this.add
      .text(W / 2, H / 2 - 20, title + '\n' + lines, {
        fontSize: '28px', color, align: 'center', stroke: '#000000', strokeThickness: 6, lineSpacing: 10,
      })
      .setOrigin(0.5).setScrollFactor(0).setDepth(200);
  }

  winStage() {
    if (this.state !== 'playing') return;
    this.state = 'won';
    this.freeze();
    this.player.clearTint();
    sfx.stopMusic();
    sfx.win();
    const secs = Math.round((this.time.now - this.t0) / 1000);
    const mm = String(Math.floor(secs / 60)).padStart(2, '0');
    const ss = String(secs % 60).padStart(2, '0');
    this.banner('¡ETAPA COMPLETADA!', '#b9f6ca', `Zombis derrotados: ${this.kills}\nTiempo: ${mm}:${ss}\nMentor rescatado: ${this.mentorDone ? '✓ (Onda de choque)' : '✗'}\n\nPulsa R para repetir`);
  }

  loseStage() {
    if (this.state !== 'playing') return;
    this.state = 'lost';
    this.freeze();
    sfx.stopMusic();
    sfx.lose();
    this.player.setTint(0xff5252).setAlpha(1);
    this.banner('GAME OVER', '#ff8a80', 'Pulsa R para reintentar');
  }
}

window.__game = new Phaser.Game({ // expuesto para poder depurar desde la consola del navegador
  type: Phaser.AUTO,
  width: W,
  height: H,
  backgroundColor: '#0b1026',
  physics: { default: 'arcade', arcade: { gravity: { y: 1200 } } },
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  scene: [BootScene, TitleScene, GameScene],
});
