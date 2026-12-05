// Etapa 1: escenario rocoso. Avanza a la derecha, salta (o rompe) obstáculos y agujeros,
// derrota zombis, vence al jefe y cruza el portal. Duración objetivo: ~1 minuto + jefe.

const W = 800;
const H = 600;
const WORLD_W = 11000;
const GROUND_Y = 520;

// Arena del jefe (la cámara se fija aquí cuando aparece)
let ARENA_L = 9900; // se reasignan en GameScene.init() según la etapa (cfg.arena)
let ARENA_R = 10700;
let GOAL_X = ARENA_R - 90;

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
const WOLF_HP = 50;
const KING_HP = 60;
const TITAN_HP = 70;
const COLOSSUS_HP = 220; // titán colosal de la etapa 5 (el disparo poderoso quita 2; el núcleo, el doble)
// Fases del titán: pasa a la 2 con 2/3 de vida y a la 3 (furioso) con 1/3. Cada fase suma ataques y va más rápido.
const COLOSSUS_PHASES = [null, { gap: 1400, label: 'FASE 1' }, { gap: 1050, label: 'FASE 2' }, { gap: 750, label: 'FASE 3 · FURIOSO' }];
const ALLY_HP = 8; // vida del aldeano aliado
const ALLY_DMG = 2; // daño base de su espada (+1 por mejora, máx. 2 mejoras)
const ALLY_ARMOR = 4; // corazones de armadura que le da un escudo
const FREEZE_MS = 1500; // cuánto dura congelado el jugador (disparo helado del zombi rojo, etapa 3)

// Etapas. Todas comparten la misma geometría (WORLD_W, arena del jefe, portal); cambia el tema visual,
// la música, el jefe, si hay mentor/guardián y si empieza con la caída del cielo.
const STAGES = {
  1: {
    title: 'ETAPA 1\nLas rocas',
    music: 'normal',
    mentor: true,
    intro: null,
    boss: 'zombie',
    arena: { l: 9900, r: 10700 },
    birds: false,
    event: null,
    hpBonus: 0, // golpes extra que aguantan los enemigos normales (+1 por etapa)
    zombieSkin: '', // prefijo de las texturas de zombi ('p' = con hojas y enredaderas)
    frost: false, // zombis rojos que congelan
    gorillas: false, // gorilas que se lanzan de los árboles
    arenaProps: false, // troncos y plataformas en la arena del jefe
    next: 2,
    theme: {
      sky: 'sky', far: 'mtnFar', mid: 'mtnMid', ground: 'ground', obs: ['obs0', 'obs1'], pit: 0x05060f, clouds: false,
      decor: [{ keys: ['rock0', 'rock1', 'rock2'], count: 100, scale: [0.6, 1.5], depth: -4 }],
    },
  },
  2: {
    title: 'ETAPA 2\nEl bosque',
    music: 'forest',
    mentor: false,
    intro: 'fall',
    boss: 'wolf',
    arena: { l: 9300, r: 10800 }, // arena ancha (1500 px) con troncos y plataformas
    birds: true, // pájaros zombis que disparan hacia abajo
    event: { x: 5600 }, // emboscada: aguanta 3 s hasta que llegue el mentor
    hpBonus: 1,
    zombieSkin: '',
    frost: false,
    gorillas: false,
    arenaProps: true,
    next: 3,
    theme: {
      sky: 'skyDay', far: 'hillsFar', mid: 'treesMid', ground: 'grass', obs: ['stump0', 'stump1'], pit: 0x1b120d, clouds: true,
      decor: [
        { keys: ['tree0', 'tree1'], count: 70, scale: [0.8, 1.35], depth: -4.5 },
        { keys: ['bush0', 'bush1'], count: 80, scale: [0.7, 1.3], depth: -4 },
      ],
    },
  },
  3: {
    title: 'ETAPA 3\nLa jungla',
    music: 'jungle',
    mentor: false,
    intro: null,
    boss: 'gorilla',
    arena: { l: 9300, r: 10800 },
    birds: true,
    event: null,
    hpBonus: 2,
    zombieSkin: 'p',
    frost: true,
    gorillas: true,
    arenaProps: true,
    next: 4,
    theme: {
      sky: 'skyJungle', far: 'hillsJungle', mid: 'vinesMid', ground: 'jungleGround', obs: ['root0', 'root1'], pit: 0x0b1a10, clouds: false,
      decor: [
        { keys: ['tree2', 'tree3'], count: 80, scale: [0.9, 1.4], depth: -4.5 },
        { keys: ['fern', 'bush2'], count: 90, scale: [0.8, 1.4], depth: -4 },
      ],
    },
  },
  4: {
    title: 'ETAPA 4\nLa aldea',
    music: 'village',
    mentor: false,
    intro: null,
    boss: 'titan',
    arena: { l: 9300, r: 10800 },
    birds: false,
    event: null,
    hpBonus: 3,
    zombieSkin: '',
    frost: false,
    gorillas: false,
    arenaProps: true,
    ally: true, // una casa guarda a un aldeano con espada que se une a ti
    corrupted: true, // tercer enemigo: hombres corrompidos que atacan a saltos con espada
    villagers: true, // aldeanos buenos que deambulan (y huyen de los zombis)
    next: 5,
    theme: {
      sky: 'skyVillage', far: 'hillsVillage', mid: 'townMid', ground: 'cobble', obs: ['barrel', 'crates'], pit: 0x120a0a, clouds: false,
      decor: [
        { keys: ['tree0', 'tree1'], count: 20, scale: [0.8, 1.2], depth: -4.8 },
        { keys: ['cottage0', 'cottage1'], count: 30, scale: [0.95, 1.25], depth: -4.6 },
        { keys: ['lamp'], count: 30, scale: [1, 1], depth: -4.3 },
        { keys: ['fence'], count: 50, scale: [0.9, 1.1], depth: -4.2 },
        { keys: ['hay'], count: 30, scale: [0.8, 1.2], depth: -4 },
      ],
    },
  },
  // Etapa final: otra escena (FinalScene). Vista de espaldas, solo la pelea contra el titán colosal.
  5: {
    title: 'ETAPA 5\nEl titán',
    scene: 'final',
    music: 'final',
    next: null,
  },
};
const sceneFor = (stage) => STAGES[stage].scene || 'game'; // escena que juega cada etapa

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
    this.anims.create({ key: 'wolf-run', frames: seq(['wolf0', 'wolf1', 'wolf2', 'wolf1']), frameRate: 9, repeat: -1 });
    walk('pzombie-walk', 'pzombie', 5);
    walk('pbrute-walk', 'pbrute', 4);
    walk('gorilla-walk', 'gorilla', 6);
    walk('king-walk', 'kingGorilla', 4);
    walk('corr-walk', 'corr', 6);
    walk('titan-walk', 'titan', 3);
    walk('ally-walk', 'ally', 8);
    walk('ally-walk-a', 'allyA', 8); // con armadura
    [0, 1, 2].forEach((v) => {
      walk(`vill${v}-walk`, `vill${v}`, 6);
      this.anims.create({ key: `vill${v}-wave`, frames: [{ key: `vill${v}w` }, { key: `vill${v}0` }], frameRate: 3, repeat: -1 });
    });
    // Etapa 5: niño y amigo de espaldas
    this.anims.create({ key: 'kidb-walk', frames: seq(['kidB0', 'kidB1', 'kidB2', 'kidB3']), frameRate: 8, repeat: -1 });
    this.anims.create({ key: 'kidb-walk-a', frames: seq(['kidB0A', 'kidB1A', 'kidB2A', 'kidB3A']), frameRate: 8, repeat: -1 });
    this.anims.create({ key: 'allyb-walk', frames: seq(['allyB0', 'allyB1', 'allyB0', 'allyB2']), frameRate: 8, repeat: -1 });
    this.anims.create({ key: 'allyb-walk-a', frames: seq(['allyBA0', 'allyBA1', 'allyBA0', 'allyBA2']), frameRate: 8, repeat: -1 });
    this.anims.create({ key: 'bird-fly', frames: seq(['zbird0', 'zbird1', 'zbird2', 'zbird1']), frameRate: 8, repeat: -1 });
    this.scene.start('title');
  }
}

// Portada: imagen + "pulsa para comenzar". El primer clic/tecla también activa el audio del navegador.
class TitleScene extends Phaser.Scene {
  constructor() {
    super('title');
  }

  // Menú: MODO COMPLETO (etapas 1 → 5 seguidas, conservando poderes) o ELEGIR ETAPA (una sola, desde cero).
  create() {
    // La imagen es 1200x670: se ajusta al ancho (800x447) y queda centrada arriba, con el menú debajo
    this.add.image(W / 2, 262, 'cover').setDisplaySize(W, Math.round((W * 670) / 1200));

    this.view = 'main'; // main | stages
    this.mainIdx = 0;
    this.stageIdx = 0;
    this.started = false;

    const big = { fontSize: '24px', color: '#b0bec5', stroke: '#000000', strokeThickness: 5 };
    const small = { fontSize: '16px', color: '#b0bec5', stroke: '#000000', strokeThickness: 4 };
    this.mainOpts = ['MODO COMPLETO', 'ELEGIR ETAPA'].map((label, i) => {
      const t = this.add.text(W / 2 + (i ? 170 : -170), 506, label, big).setOrigin(0.5).setInteractive({ useHandCursor: true });
      t.on('pointerover', () => {
        if (this.view === 'main') this.setMain(i);
      });
      t.on('pointerdown', () => {
        this.setMain(i);
        this.confirm();
      });
      return t;
    });
    const nStages = Object.keys(STAGES).length;
    this.stageOpts = Object.keys(STAGES).map((k, i) => {
      const name = STAGES[k].title.split('\n')[1];
      const t = this.add.text(W / 2 + (i - (nStages - 1) / 2) * 152, 540, `${k} · ${name}`, small).setOrigin(0.5).setInteractive({ useHandCursor: true });
      t.on('pointerover', () => {
        this.stageIdx = i;
        this.refresh();
      });
      t.on('pointerdown', () => this.start(i + 1, 'single'));
      return t;
    });
    this.desc = this.add.text(W / 2, 540, 'Las 5 etapas seguidas, conservando tus poderes', small).setOrigin(0.5);
    this.hint = this.add.text(W / 2, 566, '', { fontSize: '13px', color: '#78909c' }).setOrigin(0.5);
    this.add
      .text(W / 2, 588, '← → / A D mover   W / Z saltar   ↑ puertas y baúles   ESPACIO / X / J magia (↑ ↓ apuntan)   SHIFT turbo   Q onda   M sonido', {
        fontSize: '11px', color: '#78909c',
      })
      .setOrigin(0.5);
    this.refresh();

    const kb = this.input.keyboard;
    ['LEFT', 'A'].forEach((k) => kb.on('keydown-' + k, () => this.move(-1)));
    ['RIGHT', 'D'].forEach((k) => kb.on('keydown-' + k, () => this.move(1)));
    ['ENTER', 'SPACE'].forEach((k) => kb.on('keydown-' + k, () => this.confirm()));
    ['UP', 'ESC'].forEach((k) => kb.on('keydown-' + k, () => this.back()));
    ['ONE', 'TWO', 'THREE', 'FOUR', 'FIVE'].forEach((k, i) => kb.on('keydown-' + k, () => this.start(i + 1, 'single'))); // atajo: etapa directa
  }

  setMain(i) {
    this.mainIdx = i;
    this.refresh();
  }

  move(d) {
    if (this.view === 'main') this.mainIdx = Phaser.Math.Clamp(this.mainIdx + d, 0, 1);
    else this.stageIdx = Phaser.Math.Clamp(this.stageIdx + d, 0, Object.keys(STAGES).length - 1);
    this.refresh();
  }

  confirm() {
    sfx.resume();
    if (this.view === 'main') {
      if (this.mainIdx === 0) this.start(1, 'full');
      else {
        this.view = 'stages';
        this.refresh();
      }
    } else {
      this.start(this.stageIdx + 1, 'single');
    }
  }

  back() {
    if (this.view !== 'stages') return;
    this.view = 'main';
    this.refresh();
  }

  refresh() {
    const inStages = this.view === 'stages';
    this.mainOpts.forEach((t, i) => t.setColor(i === this.mainIdx ? '#ffee58' : '#78909c').setScale(i === this.mainIdx && !inStages ? 1.12 : 1));
    const showStages = this.mainIdx === 1; // al seleccionar "elegir etapa" se muestran las etapas
    this.stageOpts.forEach((t, i) => t.setVisible(showStages).setColor(inStages && i === this.stageIdx ? '#ffee58' : showStages && i === this.stageIdx ? '#cfd8dc' : '#78909c').setScale(inStages && i === this.stageIdx ? 1.12 : 1));
    this.desc.setVisible(!showStages);
    this.hint.setText(inStages ? '← →  elegir etapa     ENTER  empezar     ↑ / ESC  volver     (o pulsa 1 a 5)' : '← →  elegir     ENTER / ESPACIO  aceptar     (o haz clic)');
  }

  start(stage, mode) {
    if (this.started) return;
    this.started = true;
    sfx.resume();
    this.scene.start(sceneFor(stage), { stage, carry: null, mode });
  }
}

class GameScene extends Phaser.Scene {
  constructor() {
    super('game');
  }

  // data: { stage, carry }. carry = lo que se conserva al pasar de etapa (armadura, disparo, onda de choque).
  init(data) {
    this.stage = (data && data.stage) || 1;
    this.startCarry = (data && data.carry) || null;
    this.mode = (data && data.mode) || 'full'; // full = etapas seguidas; single = una etapa elegida desde el menú
    this.cfg = STAGES[this.stage];
    this.theme = this.cfg.theme;
    ARENA_L = this.cfg.arena.l;
    ARENA_R = this.cfg.arena.r;
    GOAL_X = ARENA_R - 90;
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
    if (this.startCarry) {
      this.armorHp = this.startCarry.armorHp;
      this.weaponLevel = this.startCarry.weaponLevel;
      this.hasShockwave = this.startCarry.hasShockwave;
    }
    this.inIntro = !!this.cfg.intro; // caída del cielo al empezar la etapa
    this.mentorSaved = !!(this.startCarry && this.startCarry.mentorSaved); // ¿rescataste al mentor en la etapa 1?
    this.event = { state: 'idle', startAt: 0, mentorCame: false }; // emboscada: idle | running | done
    this.nextBird = this.time.now + 9000;
    this.frozenUntil = 0; // congelado hasta (ms)
    this.freezeImmuneUntil = 0; // inmune a congelarse otra vez hasta (ms)
    this.iceBlock = null;
    this.perches = [];
    this.ally = null; // aldeano aliado (etapa 4)
    this.villagers = [];
    this.intro = { phase: 'fall', until: 0 };

    this.physics.world.setBounds(0, 0, WORLD_W, H);
    this.physics.world.setBoundsCollision(true, true, false, false); // sin techo (la etapa 2 empieza cayendo del cielo) ni suelo (se puede caer)

    // Casas y zonas que deben quedar libres de agujeros, rocas y zombis normales
    this.houseXs = [1700, 2900, 4300, 6900, 8000, 8900].map((b) => b + Phaser.Math.Between(-120, 120));
    this.freeZones = [
      ...(this.cfg.mentor ? [[CAGE_X - 520, CAGE_X + 470]] : []),
      ...(this.cfg.event ? [[this.cfg.event.x - 450, this.cfg.event.x + 450]] : []),
      ...this.houseXs.map((hx) => [hx - 230, hx + 230]),
    ];

    this.planLevel();
    this.buildBackground();
    this.buildGround();
    this.buildHouses();
    this.buildMentor();
    this.platforms = this.physics.add.staticGroup(); // plataformas de un solo sentido (se atraviesan desde abajo)
    if (this.cfg.arenaProps) this.buildArenaProps();
    if (this.cfg.gorillas) this.buildPerches();
    if (this.cfg.villagers) this.buildVillagers();

    // Jugador
    this.player = this.physics.add
      .sprite(150, this.inIntro ? -900 : 440, this.inIntro ? 'kidFall' + (this.armorHp > 0 ? 'A' : '') : 'kidI0')
      .setDepth(2)
      .setCollideWorldBounds(true);
    this.player.body.setSize(22, 60).setOffset(15, 4);
    if (this.inIntro) {
      this.player.body.maxVelocity.y = 650; // velocidad máxima de caída
      this.invulnerable = true; // no se puede dañar durante la caída
    }

    // Grupos
    this.bolts = this.physics.add.group({ allowGravity: false });
    this.zombies = this.physics.add.group();
    this.gems = this.physics.add.group();
    this.healItems = this.physics.add.group();
    this.allyItems = this.physics.add.group(); // raciones, escudos y piedras de afilar para el aldeano
    this.bossShots = this.physics.add.group({ allowGravity: false });
    this.bruteShots = this.physics.add.group({ allowGravity: false });
    this.birds = this.physics.add.group({ allowGravity: false });
    this.birdShots = this.physics.add.group({ allowGravity: false });
    this.boulders = this.physics.add.group(); // con gravedad: las rocas del rey gorila caen en arco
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
      this.physics.add.collider(this.allyItems, zone);
      // sprite/grupo: Phaser puede entregarlos en cualquier orden
      this.physics.add.collider(this.boulders, zone, (a, c) => this.boulderLands(this.boulders.contains(a) ? a : c));
    });
    this.physics.add.collider(this.player, this.obstacles);
    this.physics.add.collider(this.player, this.pillars);
    this.physics.add.collider(this.zombies, this.pillars);
    this.physics.add.collider(this.bolts, this.pillars, (bolt) => bolt.destroy());
    this.physics.add.collider(this.bruteShots, this.pillars, (shot) => shot.destroy());
    this.physics.add.collider(this.bossShots, this.pillars, (shot) => shot.destroy());
    this.physics.add.collider(this.player, this.platforms);
    // Pájaros zombis: se derriban con disparos (↑ para apuntar arriba); sus disparos y su contacto dañan
    this.physics.add.overlap(this.bolts, this.birds, (bolt, bird) => this.hitBird(bolt, bird));
    this.physics.add.overlap(this.player, this.birds, (p, bird) => {
      if (!bird.dying) this.damagePlayer(1, bird.x);
    });
    this.physics.add.overlap(this.player, this.birdShots, (p, shot) => {
      shot.destroy();
      this.damagePlayer(1, shot.x);
    });
    this.physics.add.collider(this.zombies, this.obstacles);
    this.physics.add.collider(this.bolts, this.obstacles, (bolt, rock) => this.hitRock(bolt, rock));
    this.physics.add.overlap(this.bolts, this.zombies, (bolt, z) => this.hitZombie(bolt, z));
    this.physics.add.overlap(this.player, this.zombies, (p, z) => this.hurtPlayer(z));
    this.physics.add.overlap(this.player, this.gems, (p, gem) => this.collectGem(gem));
    this.physics.add.overlap(this.player, this.healItems, (p, item) => this.collectHeal(item));
    this.physics.add.overlap(this.player, this.allyItems, (p, item) => this.collectAllyItem(item));
    this.physics.add.overlap(this.player, this.bossShots, (p, shot) => {
      shot.destroy();
      this.damagePlayer(1, shot.x);
    });
    // Bolas de fuego de los zombis rojos: dañan al jugador, las rocas las frenan y tus disparos las destruyen
    this.physics.add.overlap(this.player, this.bruteShots, (p, shot) => {
      const frost = shot.frost;
      shot.destroy();
      if (this.invulnerable) return;
      this.damagePlayer(1, shot.x);
      if (frost) this.freezePlayer(); // etapa 3: el disparo del zombi rojo congela
    });
    this.physics.add.collider(this.boulders, this.pillars, (rock) => rock.destroy());
    this.physics.add.overlap(this.player, this.boulders, (p, rock) => {
      const x = rock.x;
      rock.destroy();
      this.damagePlayer(1, x);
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
      const corrupted = !!this.cfg.corrupted && Math.random() < 0.35; // etapa 4: hombres corrompidos mezclados con los zombis
      this.spawnList.push({ x, brute: !corrupted && x > 2800 && Math.random() < 0.2, corrupted });
      if (Math.random() < 0.3) this.spawnList.push({ x: x + 70, brute: false });
    }
    this.nextSpawn = 0;

    // Cámara: el jugador se ve a la izquierda para mostrar lo que viene
    if (this.inIntro) {
      // durante la caída la cámara puede subir por encima del mapa; se restablece al terminar la intro
      this.cameras.main.setBounds(0, -1000, WORLD_W, H + 1000);
      this.cameras.main.startFollow(this.player, true, 0.1, 0.25, -100, 0);
    } else {
      this.cameras.main.setBounds(0, 0, WORLD_W, H);
      this.cameras.main.startFollow(this.player, true, 0.1, 0.1, -100, 0);
    }

    // Controles
    this.cursors = this.input.keyboard.createCursorKeys();
    this.keys = this.input.keyboard.addKeys('W,A,D,SPACE,X,J,SHIFT,E,Q,Z');
    this.input.keyboard.on('keydown-R', () => {
      if (this.state === 'lost') this.restartStage();
      else if (this.state === 'won') {
        // modo completo y última etapa: vuelve a empezar desde la 1; en el resto repite la misma etapa
        const again = this.mode === 'full' && !this.cfg.next ? 1 : this.stage;
        this.scene.restart({ stage: again, carry: null, mode: this.mode });
      }
    });
    ['T', 'ESC'].forEach((k) =>
      this.input.keyboard.on('keydown-' + k, () => {
        if (this.state === 'won' || this.state === 'lost') {
          sfx.stopMusic();
          this.scene.start('title');
        }
      })
    );
    const goNext = () => {
      if (this.state !== 'won' || !this.cfg.next || this.mode !== 'full') return;
      const data = { stage: this.cfg.next, carry: this.nextCarry, mode: 'full' };
      if (sceneFor(this.cfg.next) === 'game') this.scene.restart(data);
      else this.scene.start(sceneFor(this.cfg.next), data);
    };
    this.input.keyboard.on('keydown-ENTER', goNext);
    this.input.keyboard.on('keydown-SPACE', goNext);
    this.input.keyboard.on('keydown-M', () => sfx.toggleMute());
    this.input.keyboard.on('keydown', () => sfx.resume());
    this.input.on('pointerdown', () => sfx.resume());

    sfx.startMusic(this.cfg.music); // si venía de otra pista (jefe), vuelve a la de la etapa
    this.initMissions();
    this.buildHud();
    if (this.hasShockwave) this.powerText.setVisible(true);
    if (this.inIntro) sfx.wind();
    else this.toast(this.cfg.title, '#ffffff', 2200);
    if (this.cfg.ally) this.time.delayedCall(2600, () => this.toast('Un aldeano con espada te espera\nen la primera casa', '#ffee58', 3000, 175));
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
    const th = this.theme;
    this.add.image(0, 0, th.sky).setOrigin(0).setScrollFactor(0).setDepth(-30);
    if (th.clouds) {
      // nubes con parallax en x e y: durante la caída se ven pasar hacia arriba
      for (let i = 0; i < 40; i++) {
        this.add
          .image(Phaser.Math.Between(-200, 3600), Phaser.Math.Between(-600, 230), 'cloud' + Phaser.Math.Between(0, 1))
          .setScrollFactor(0.25, 0.6)
          .setDepth(-25)
          .setAlpha(0.9);
      }
    }
    this.far = this.add.tileSprite(0, 220, W, 300, th.far).setOrigin(0).setScrollFactor(0).setDepth(-20);
    this.mid = this.add.tileSprite(0, 260, W, 260, th.mid).setOrigin(0).setScrollFactor(0).setDepth(-10);
    if (this.inIntro) {
      this.far.setAlpha(0); // las colinas aparecen al acercarse al suelo
      this.mid.setAlpha(0);
    }
    th.decor.forEach((d) => {
      for (let i = 0; i < d.count; i++) {
        const x = Phaser.Math.Between(0, WORLD_W);
        if (this.inHole(x, 40)) continue;
        this.add
          .image(x, GROUND_Y + 4, Phaser.Utils.Array.GetRandom(d.keys))
          .setOrigin(0.5, 1)
          .setScale(Phaser.Math.FloatBetween(d.scale[0], d.scale[1]))
          .setDepth(d.depth);
      }
    });
  }

  buildGround() {
    this.groundZones = [];
    let start = 0;
    this.holes.forEach((h) => {
      this.addGroundSegment(start, h.x);
      this.add.rectangle(h.x, GROUND_Y, h.w, H - GROUND_Y + 10, this.theme.pit).setOrigin(0).setDepth(-6);
      start = h.x + h.w;
    });
    this.addGroundSegment(start, WORLD_W);
  }

  addGroundSegment(x0, x1) {
    this.add.tileSprite(x0, GROUND_Y, x1 - x0, 80, this.theme.ground).setOrigin(0).setDepth(-5);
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
      const rock = this.obstacles.create(x, GROUND_Y, Phaser.Utils.Array.GetRandom(this.theme.obs));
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
    this.eventText = hud(this.add.text(W / 2, 104, '', { ...style, fontSize: '30px', color: '#ffee58' })).setOrigin(0.5, 0).setVisible(false);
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
        .text(W / 2, H - 44, '← → / A D mover    W / Z saltar    ↑ entrar a casas y abrir baúles\nESPACIO / X / J magia (con ↑ o ↓ apuntas en diagonal)    SHIFT turbo    Q onda    M sonido', {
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

    if (this.inIntro) {
      this.updateIntro(time);
      return;
    }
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
    this.updateAlly(time);
    if (!this.inHouse) {
      this.updateBoss(time);
      this.updateGuardian(time);
      this.updateMentor();
      this.updateBirds(time);
      this.updateEvent(time);
      this.updatePerches();
      this.updateVillagers(time);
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

    // Congelado: no puedes moverte ni saltar, pero sí disparar
    const frozen = time < this.frozenUntil;
    if (this.iceBlock) {
      if (frozen) this.iceBlock.setPosition(p.x, p.y);
      else this.thaw();
    }
    const left = !frozen && (this.cursors.left.isDown || this.keys.A.isDown);
    const right = !frozen && (this.cursors.right.isDown || this.keys.D.isDown);
    const jump = !frozen && (this.keys.W.isDown || this.keys.Z.isDown); // ↑ se usa para entrar/abrir (updateInteractions)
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
    // Apuntado: con ↑ dispara 60° hacia arriba (pájaros) y con ↓ 45° hacia abajo (desde plataformas)
    let angle = dir > 0 ? 0 : Math.PI;
    if (this.cursors.up.isDown) angle = dir > 0 ? -Math.PI / 3 : (-2 * Math.PI) / 3;
    else if (this.cursors.down.isDown) angle = dir > 0 ? Math.PI / 4 : (3 * Math.PI) / 4;
    const speed = power ? 700 : 620;
    const bolt = this.bolts.create(this.player.x + Math.cos(angle) * 24, this.player.y - 1 + Math.sin(angle) * 24, power ? 'boltPower' : 'bolt');
    bolt.setDepth(3).setRotation(angle);
    bolt.body.setAllowGravity(false);
    bolt.setVelocity(Math.cos(angle) * speed, Math.sin(angle) * speed);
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
      if (s.corrupted) this.spawnCorrupted(s.x, 1);
      else this.spawnZombie(s.x, s.brute, 1);
    }
    // Por detrás: de vez en cuando aparece uno justo fuera de pantalla, a tu espalda
    if (time > this.nextBehind) {
      this.nextBehind = time + Phaser.Math.Between(5000, 9000);
      const cam = this.cameras.main;
      const alive = this.zombies.getChildren().filter((z) => !z.dying && z.x < WORLD_W).length;
      const nearCage = this.guardState !== 'dead' && Math.abs(this.player.x - CAGE_X) < 900;
      if (cam.scrollX > 200 && this.player.x < ARENA_L - 400 && alive < 8 && !nearCage && this.event.state !== 'running') {
        this.spawnZombie(cam.scrollX - 60, Math.random() < 0.12, -1);
      }
    }
  }

  spawnZombie(x, brute, dir, opts = {}) {
    if (!opts.raw) x = this.safeX(x, dir); // raw: posición exacta (salas de las casas, fuera del mapa)
    const kind = this.cfg.zombieSkin + (brute ? 'brute' : 'zombie'); // 'zombie', 'brute', 'pzombie', 'pbrute'
    const z = this.zombies.create(x, GROUND_Y - (brute ? 110 : 70), kind + '0');
    z.setDepth(1);
    if (brute) z.setScale(1.45);
    z.body.setSize(24, 60).setOffset(10, 4);
    z.brute = brute;
    z.walkAnim = kind + '-walk';
    z.hp = (brute ? 6 : 2) + this.cfg.hpBonus; // cada etapa los enemigos aguantan un golpe más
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

      // Hombre corrompido: se agacha un instante y salta hacia ti con la espada en alto (más daño en el aire)
      if (z.corrupt) {
        const gC = z.body.touching.down || z.body.blocked.down;
        if (z.airborne && gC && time > z.airUntil) {
          z.airborne = false;
          z.damage = 1;
        }
        if (z.airborne) {
          z.setTexture('corrJump');
          return;
        }
        if (z.windupUntil) {
          z.setVelocityX(0);
          z.anims.stop();
          z.setTexture('corr0');
          z.setTint(Math.floor(time / 70) % 2 ? 0xea80fc : 0xffffff);
          if (time >= z.windupUntil) {
            z.windupUntil = 0;
            z.clearTint();
            z.setFlipX(dx > 0);
            z.setVelocity(Math.sign(dx) * 430, -520);
            z.airborne = true;
            z.airUntil = time + 200;
            z.damage = 2;
            z.nextLeap = time + Phaser.Math.Between(1800, 2800);
          }
          return;
        }
        const dC = Math.abs(dx);
        if (time > z.nextLeap && gC && dC > 130 && dC < 380) {
          z.windupUntil = time + 300;
          return;
        }
      }

      // Gorila: tras caer del árbol te persigue y de vez en cuando da un gran salto hacia ti
      if (z.gorilla) {
        const groundedG = z.body.touching.down || z.body.blocked.down;
        if (z.airborne && groundedG && time > z.airUntil) {
          z.airborne = false;
          this.cameras.main.shake(160, 0.006);
          sfx.thud();
          this.burst(z.x, z.y + 50, 0x8d7a6a, 8);
        }
        if (z.airborne) return;
        if (z.windupUntil) {
          z.setVelocityX(0);
          z.anims.stop();
          z.setTexture('gorilla0');
          z.setTint(Math.floor(time / 80) % 2 ? 0xffcc80 : 0xffffff);
          if (time >= z.windupUntil) {
            z.windupUntil = 0;
            z.clearTint();
            z.setFlipX(dx > 0);
            z.setVelocity(Math.sign(dx) * 340, -640);
            z.airborne = true;
            z.airUntil = time + 250;
            z.nextLeap = time + Phaser.Math.Between(2600, 3800);
          }
          return;
        }
        const distG = Math.abs(dx);
        if (time > z.nextLeap && groundedG && distG > 150 && distG < 430) {
          z.windupUntil = time + 350;
          return;
        }
      }

      // El zombi rojo se detiene, parpadea y lanza una bola de fuego (en la etapa 3, de hielo) hacia ti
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
        z.anims.play(z.walkAnim, true);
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
    const frost = this.cfg.frost; // etapa 3: bola de hielo que congela
    const shot = this.bruteShots.create(ox, oy, frost ? 'frostShot' : 'bruteShot').setDepth(3);
    shot.frost = frost;
    shot.body.setAllowGravity(false);
    shot.body.setCircle(frost ? 8 : 7, 3, 3);
    shot.setVelocity(Math.cos(angle) * 260, Math.sin(angle) * 260);
    if (frost) sfx.freezeShot();
    else sfx.spit();
    this.time.delayedCall(3000, () => shot.destroy());
  }

  // ---------- Casas ----------
  buildHouses() {
    // Recompensas de los baúles (una por casa): 3 pergaminos y 1 armadura garantizados; el resto, al azar
    // (si ya conservas el disparo poderoso de la etapa anterior, no hacen falta pergaminos)
    const base = [...Array(this.weaponLevel > 0 ? 0 : SCROLLS_NEEDED).fill('scroll'), 'armor', ...(this.cfg.ally ? ['allyItem'] : [])];
    const pool = (this.weaponLevel > 0 ? ['heal', 'heal', 'gems', 'gems', 'armor'] : ['scroll', 'heal', 'heal', 'gems']).concat(this.cfg.ally ? ['allyItem'] : []);
    const slots = this.houseXs.length - (this.cfg.ally ? 1 : 0);
    const extras = Array.from({ length: Math.max(0, slots - base.length) }, () => Phaser.Utils.Array.GetRandom(pool));
    const rewards = Phaser.Utils.Array.Shuffle([...base, ...extras]);
    if (this.cfg.ally) rewards.unshift('ally'); // etapa 4: el aldeano está siempre en la primera casa (houseXs va de izquierda a derecha)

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
      if (h.reward === 'ally') {
        // en vez de baúl, hay un aldeano que espera a que le hables
        h.chest = this.add.image(h.chestX, GROUND_Y, 'ally0').setOrigin(0.5, 1).setFlipX(true).setDepth(0.5);
        this.tweens.add({ targets: h.chest, scaleY: 1.03, duration: 800, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
        // señal sobre la puerta de la casa del aldeano
        h.marker = this.add.text(x, GROUND_Y - 205, '!', { fontSize: '34px', color: '#ffee58', stroke: '#000000', strokeThickness: 6 }).setOrigin(0.5).setDepth(5);
        this.tweens.add({ targets: h.marker, y: h.marker.y - 10, duration: 500, yoyo: true, repeat: -1 });
      } else {
        h.chest = this.add.image(h.chestX, GROUND_Y, 'chest').setOrigin(0.5, 1).setDepth(0.5);
      }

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
      else if (!h.chestOpened && Math.abs(p.x - h.chestX) < 55) {
        const ally = h.reward === 'ally';
        target = { x: h.chestX, y: GROUND_Y - (ally ? 80 : 62), label: ally ? '↑ Hablar' : '↑ Abrir baúl', act: () => (ally ? this.recruitAlly(h) : this.openChest(h)) };
      }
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
      if (this.ally) this.ally.setPosition(h.roomL + 90, GROUND_Y - 40).setVelocity(0, 0); // el aliado entra contigo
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
      if (this.ally) this.ally.setPosition(h.x - 40, GROUND_Y - 40).setVelocity(0, 0);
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
      if (this.cfg.corrupted && i < normals && Math.random() < 0.4) this.spawnCorrupted(x, -1, { raw: true });
      else this.spawnZombie(x, i >= normals, -1, { raw: true });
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
    } else if (reward === 'allyItem') {
      // ayuda para el aldeano (si sigue vivo y le sirve algo); si no, se convierte en gemas
      const kind = this.allyItemOptions().length ? Phaser.Utils.Array.GetRandom(this.allyItemOptions()) : null;
      if (kind) {
        this.applyAllyItem(kind);
        this.toast({ ration: '¡Ración para el aldeano!', shield: '¡Escudo para el aldeano!', whet: '¡Piedra de afilar para su espada!' }[kind], '#ffe082', 2400);
      } else {
        this.gemCount += 3;
        this.toast('¡Gemas! +3', '#80deea', 2200);
      }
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
    if (z.noDrop) return; // los matados por el mentor no sueltan nada
    this.maybeDropAllyItem(z);
    const needy = this.hp <= 2 ? 2 : 1;
    if (z.gorilla) {
      if (Math.random() < 0.4 * needy) this.dropHeal('potion', z.x, z.y - 20);
      return;
    }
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
    this.missions = [];
    if (this.cfg.mentor) this.missions.push({ id: 'rescue', text: 'Libera al mentor (opcional)', done: false });
    if (this.cfg.ally) this.missions.push({ id: 'ally', text: 'Encuentra al aldeano (opcional)', done: false });
    if (this.weaponLevel === 0) this.missions.push({ id: 'scrolls', text: 'Reúne 3 pergaminos (opcional)', done: false });
    if (this.cfg.event) this.missions.push({ id: 'ambush', text: this.mentorSaved ? 'Aguanta la emboscada' : 'Sobrevive a la emboscada', done: false });
    this.missions.push({ id: 'boss', text: { wolf: 'Vence al lobo mutante', gorilla: 'Vence al rey gorila', titan: 'Vence al titán corrompido' }[this.cfg.boss] || 'Vence al jefe final', done: false });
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
    if (!this.cfg.mentor) {
      this.pillars = this.physics.add.staticGroup(); // vacío: los colliders del juego lo esperan
      this.guardState = 'dead'; // sin guardián: las lógicas del guardián y del mentor no hacen nada
      return;
    }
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
    [...this.birds.getChildren()].forEach((b) => {
      if (!b.dying && dist(b, 30)) this.damageBird(b, 3);
    });
    [...this.birdShots.getChildren()].forEach((s) => {
      if (dist(s, 20)) s.destroy();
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
    if (this.cfg.boss === 'wolf') return this.updateWolfBoss(b, time);
    if (this.cfg.boss === 'gorilla') return this.updateGorillaBoss(b, time);
    if (this.cfg.boss === 'titan') return this.updateTitanBoss(b, time);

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

  // ---------- Etapa 4: hombres corrompidos ----------
  // Más rápidos que un zombi (vida 3 + bonus, daño 1; 2 mientras saltan con la espada); miden ~58 px: se saltan
  spawnCorrupted(x, dir, opts = {}) {
    if (!opts.raw) x = this.safeX(x, dir);
    const z = this.zombies.create(x, GROUND_Y - 70, 'corr0').setDepth(1);
    z.body.setSize(26, 58).setOffset(9, 6);
    z.corrupt = true;
    z.brute = false;
    z.walkAnim = 'corr-walk';
    z.hp = 3 + this.cfg.hpBonus;
    z.damage = 1;
    z.speed = Phaser.Math.Between(110, 140);
    z.knockUntil = 0;
    z.dying = false;
    z.windupUntil = 0;
    z.nextShot = Infinity;
    z.nextLeap = this.time.now + Phaser.Math.Between(1200, 2400);
    z.airborne = false;
    return z;
  }

  // ---------- Etapa 4: aldeano aliado con espada ----------
  recruitAlly(h) {
    h.chestOpened = true;
    h.chest.destroy();
    if (h.marker) h.marker.destroy();
    sfx.powerUp();
    this.burst(h.chestX, GROUND_Y - 40, 0x80deea, 12);
    this.dialog('Aldeano', '¡Gracias! Solo tengo una espada. Si encuentras raciones,\nescudos o piedras de afilar, tráemelos y mejoraré.', 4800);
    this.completeMission('ally');
    this.spawnAlly(h.chestX - 30, GROUND_Y - 40);
  }

  spawnAlly(x, y) {
    const a = this.physics.add.sprite(x, y, 'ally0').setDepth(1.8);
    a.body.setSize(22, 58).setOffset(14, 6);
    a.hp = ALLY_HP;
    a.armor = 0; // corazones de armadura (escudo)
    a.swordLvl = 0; // mejoras de la espada (piedra de afilar), máx. 2
    a.hurtUntil = 0;
    a.knockUntil = 0;
    a.nextAttack = 0;
    a.atkUntil = 0;
    a.holeJumpUntil = 0;
    a.holeJumpVx = 0;
    this.ally = a;
    this.groundZones.forEach((zone) => this.physics.add.collider(a, zone));
    this.physics.add.collider(a, this.obstacles);
    this.physics.add.collider(a, this.pillars);
    this.physics.add.collider(a, this.platforms);
    // sprite suelto + grupo: Phaser entrega primero el sprite
    this.physics.add.overlap(a, this.zombies, (me, z) => {
      if (!z.dying) this.hurtAlly(z.damage || 1, z.x);
    });
    this.physics.add.overlap(a, this.bossShots, (me, s) => {
      s.destroy();
      this.hurtAlly(1, s.x);
    });
    this.physics.add.overlap(a, this.bruteShots, (me, s) => {
      s.destroy();
      this.hurtAlly(1, s.x);
    });
    this.allyBarBg = this.add.rectangle(x, y - 48, 34, 9, 0x000000, 0.6).setDepth(60);
    this.allyBar = this.add.rectangle(x - 17, y - 50, 34, 4, 0x66bb6a).setOrigin(0, 0.5).setDepth(61); // vida
    this.allyArmorBar = this.add.rectangle(x - 17, y - 46, 34, 3, 0x64b5f6).setOrigin(0, 0.5).setDepth(61); // armadura
    this.allyInfo = this.add.text(x, y - 62, '', { fontSize: '13px', color: '#ffd54f', stroke: '#000000', strokeThickness: 3 }).setOrigin(0.5).setDepth(61);
    this.refreshAllyBars();
  }

  refreshAllyBars() {
    const a = this.ally;
    this.allyBar.width = Math.max(0, 34 * (a.hp / ALLY_HP));
    this.allyArmorBar.width = Math.max(0, 34 * (a.armor / ALLY_ARMOR));
    this.allyInfo.setText('⚔'.repeat(a.swordLvl)); // una espada por cada mejora
  }

  hurtAlly(dmg, srcX) {
    const a = this.ally;
    const now = this.time.now;
    if (!a || !a.active || now < a.hurtUntil) return;
    // la armadura (escudo) absorbe el daño antes que la vida
    let rest = dmg;
    if (a.armor > 0) {
      const absorbed = Math.min(a.armor, rest);
      a.armor -= absorbed;
      rest -= absorbed;
      if (a.armor === 0) {
        sfx.armorBreak();
        this.burst(a.x, a.y, 0xb0bec5, 10);
      }
    }
    a.hp -= rest;
    a.hurtUntil = now + 800;
    a.knockUntil = now + 250;
    a.setVelocity((Math.sign(a.x - srcX) || 1) * 250, -200);
    a.setTintFill(0xffffff);
    this.time.delayedCall(80, () => a.active && a.clearTint());
    if (rest === 0) sfx.armorHit();
    else sfx.hurt();
    this.refreshAllyBars();
    if (a.hp <= 0) this.killAlly();
  }

  killAlly() {
    const a = this.ally;
    this.burst(a.x, a.y, 0xa1887f, 14);
    this.toast('¡El aldeano cayó!', '#ffab91', 2200);
    a.destroy();
    this.allyBarBg.destroy();
    this.allyBar.destroy();
    this.allyArmorBar.destroy();
    this.allyInfo.destroy();
    this.ally = null;
  }

  // ---------- Objetos de ayuda para el aldeano ----------
  // ración: +4 de vida · escudo: 4 corazones de armadura · piedra de afilar: espada +1 de daño y más rápida (máx. 2)
  canUseAllyItem(kind) {
    const a = this.ally;
    if (!a || !a.active) return false;
    return kind === 'ration' ? a.hp < ALLY_HP : kind === 'shield' ? a.armor < ALLY_ARMOR : a.swordLvl < 2;
  }

  allyItemOptions() {
    return ['ration', 'ration', 'shield', 'whet'].filter((k) => this.canUseAllyItem(k)); // solo lo que le sirve ahora
  }

  applyAllyItem(kind) {
    const a = this.ally;
    let msg;
    let color;
    if (kind === 'ration') {
      a.hp = Math.min(ALLY_HP, a.hp + 4);
      sfx.heal();
      msg = '+4♥';
      color = '#ff8a80';
    } else if (kind === 'shield') {
      a.armor = ALLY_ARMOR;
      sfx.armorOn();
      msg = '¡Armadura!';
      color = '#90caf9';
    } else {
      a.swordLvl++;
      sfx.powerUp();
      msg = '¡Espada +1!';
      color = '#ffd54f';
    }
    this.burst(a.x, a.y, Phaser.Display.Color.HexStringToColor(color).color, 10);
    const pop = this.add.text(a.x, a.y - 76, msg, { fontSize: '18px', color, stroke: '#000000', strokeThickness: 4 }).setOrigin(0.5).setDepth(62);
    this.tweens.add({ targets: pop, y: pop.y - 30, alpha: 0, duration: 900, onComplete: () => pop.destroy() });
    this.refreshAllyBars();
  }

  // Los enemigos pueden soltar algo para el aldeano (solo si está vivo y le sirve): corrompidos 20%, rojos 35%, zombis 6%
  maybeDropAllyItem(z) {
    if (!this.cfg.ally || !this.ally || !this.ally.active) return;
    const chance = z.corrupt ? 0.2 : z.brute ? 0.35 : 0.06;
    if (Math.random() >= chance) return;
    const options = this.allyItemOptions();
    if (options.length) this.dropAllyItem(Phaser.Utils.Array.GetRandom(options), z.x, z.y - 20);
  }

  dropAllyItem(kind, x, y) {
    const item = this.allyItems.create(x, y, { ration: 'ration', shield: 'shieldItem', whet: 'whetItem' }[kind]).setDepth(2).setBounce(0.4);
    item.kind = kind;
    item.setVelocity(Phaser.Math.Between(-90, 90), -280);
    // desaparece a los ~20 s (parpadea los últimos 4), como los corazones
    this.time.delayedCall(16000, () => {
      if (item.active) this.tweens.add({ targets: item, alpha: 0.25, yoyo: true, repeat: 7, duration: 250, onComplete: () => item.destroy() });
    });
  }

  // Lo recoges tú, pero se lo das al aldeano: solo se toma si le sirve (si no, queda esperando)
  collectAllyItem(item) {
    if (!this.canUseAllyItem(item.kind)) return;
    this.applyAllyItem(item.kind);
    item.destroy();
  }

  // Te sigue, ataca con la espada al enemigo más cercano (y al jefe si está cerca) y se te une al entrar a una casa
  updateAlly(time) {
    const a = this.ally;
    if (!a || !a.active) return;
    const p = this.player;
    const b = this.boss;
    const grounded = a.body.touching.down || a.body.blocked.down;
    if (Math.abs(a.x - p.x) > 700 || a.y > H + 60) a.setPosition(p.x - 50, p.y).setVelocity(0, 0); // si se queda muy atrás, reaparece contigo

    let target = null;
    let best = 260;
    this.zombies.getChildren().forEach((z) => {
      if (z.dying) return;
      const d = Math.abs(z.x - a.x);
      if (d < best && Math.abs(z.y - a.y) < 130) {
        best = d;
        target = z;
      }
    });
    if (!target && b && b.active && this.bossState === 'fight' && Math.abs(b.x - a.x) < 320) target = b;
    if (target && Math.abs(target.x - p.x) > 420) target = null; // no se aleja demasiado de ti

    let v = 0;
    let facing = a.flipX ? -1 : 1;
    if (time >= a.knockUntil) {
      if (target) {
        const dx = target.x - a.x;
        facing = Math.sign(dx) || 1;
        const reach = (target === b ? 110 : 62) + 8 * a.swordLvl;
        if (Math.abs(dx) > reach) v = facing * 215;
        else if (time > a.nextAttack) this.allyAttack(a, target, facing, time);
      } else {
        const dx = p.x - a.x;
        if (Math.abs(dx) > 120) {
          v = Math.sign(dx) * (Math.abs(dx) > 260 ? 260 : 220);
          facing = Math.sign(dx);
        }
      }
      if (time < a.holeJumpUntil) {
        a.setVelocityX(a.holeJumpVx); // en pleno salto sobre un agujero: mantiene el impulso
      } else {
        a.setVelocityX(v);
        const blocked = a.body.blocked.left || a.body.blocked.right || a.body.touching.left || a.body.touching.right;
        if (v && blocked && grounded) a.setVelocityY(-480);
        // Agujero justo delante: salta con impulso para cruzarlo (miden hasta 130 px; este salto llega a ~260)
        if (v && grounded) {
          const dv = Math.sign(v);
          const hole = this.holes.find((h) => {
            const ahead = dv > 0 ? h.x - a.x : a.x - (h.x + h.w);
            return ahead > -10 && ahead < 55;
          });
          if (hole) {
            a.holeJumpVx = dv * 300;
            a.holeJumpUntil = time + 900;
            a.setVelocity(a.holeJumpVx, -520);
          }
        }
      }
      a.setFlipX(facing < 0);
    }

    const A = a.armor > 0 ? 'A' : ''; // con armadura se ve con casco y peto
    if (time < a.atkUntil) {
      a.anims.stop();
      a.setTexture(`ally${A}Atk`);
    } else if (v) a.anims.play(A ? 'ally-walk-a' : 'ally-walk', true);
    else {
      a.anims.stop();
      a.setTexture(`ally${A}0`);
    }
    this.allyBarBg.setPosition(a.x, a.y - 48);
    this.allyBar.setPosition(a.x - 17, a.y - 50);
    this.allyArmorBar.setPosition(a.x - 17, a.y - 46);
    this.allyInfo.setPosition(a.x, a.y - 62);
    if (b && b.active && this.bossState !== 'dead' && Math.abs(a.x - b.x) < 95 && Math.abs(a.y - b.y) < 140) this.hurtAlly(2, b.x);
  }

  allyAttack(a, target, facing, time) {
    const lvl = a.swordLvl;
    a.nextAttack = time + 650 - 120 * lvl; // cada mejora ataca más rápido
    a.atkUntil = time + 220;
    sfx.slash();
    const fx = this.add.image(a.x + facing * 38, a.y - 4, 'slash').setDepth(9).setFlipX(facing < 0).setAlpha(0.95).setScale(1 + 0.15 * lvl);
    if (lvl) fx.setTint([0xffffff, 0xffd54f, 0xe040fb][lvl]);
    this.tweens.add({ targets: fx, alpha: 0, scale: 1.25 + 0.15 * lvl, duration: 180, onComplete: () => fx.destroy() });
    if (target === this.boss) this.damageBoss(1 + lvl);
    else this.damageZombie(target, ALLY_DMG + lvl, facing, 220);
  }

  // ---------- Etapa 4: aldeanos (buenos): deambulan, saludan y huyen de los zombis; no se pueden dañar ----------
  buildVillagers() {
    this.villagers = [];
    let x = 600;
    while (x < ARENA_L - 400) {
      x += Phaser.Math.Between(650, 1000);
      if (x >= ARENA_L - 400 || this.inHole(x, 320) || this.freeZones.some(([a, b]) => x > a && x < b) || this.obstacleXs.some((ox) => Math.abs(ox - x) < 160)) continue;
      const v = Phaser.Math.Between(0, 2);
      const s = this.add.sprite(x, GROUND_Y + 2, `vill${v}0`).setOrigin(0.5, 1).setDepth(0.6);
      this.villagers.push({ s, v, home: x, dir: 0, nextTurn: 0 });
    }
  }

  updateVillagers(time) {
    const p = this.player;
    const dt = this.game.loop.delta / 1000;
    const zs = this.zombies.getChildren();
    this.villagers.forEach((vl) => {
      const s = vl.s;
      const threat = zs.find((z) => !z.dying && Math.abs(z.x - s.x) < 190);
      let vx = 0;
      if (threat) vx = Math.sign(s.x - threat.x) * 150;
      else if (Math.abs(p.x - s.x) < 260) s.setFlipX(p.x < s.x);
      else {
        if (time > vl.nextTurn) {
          vl.nextTurn = time + Phaser.Math.Between(2000, 4500);
          vl.dir = Phaser.Math.RND.pick([-1, 0, 0, 1]);
        }
        vx = vl.dir * 38;
      }
      s.x = Phaser.Math.Clamp(s.x + vx * dt, vl.home - 260, vl.home + 260);
      if (vx) {
        s.setFlipX(vx < 0);
        s.anims.play(`vill${vl.v}-walk`, true);
      } else if (Math.abs(p.x - s.x) < 260) {
        s.anims.play(`vill${vl.v}-wave`, true);
      } else {
        s.anims.stop();
        s.setTexture(`vill${vl.v}0`);
      }
    });
  }

  // ---------- Jefe de la etapa 4: titán corrompido (espadazo con onda, barrido bajo y llamada de corrompidos) ----------
  updateTitanBoss(b, time) {
    const p = this.player;
    const dx = p.x - b.x;
    const dir = Math.sign(dx) || 1;
    const t = time - b.modeStart;
    const en = b.enraged;
    const setMode = (m) => this.setBossMode(m, time);
    const L = ARENA_L + 170;
    const R = ARENA_R - 170;
    if (b.mode !== 'slam' && b.mode !== 'sweep' && b.mode !== 'summon') b.setFlipX(dx > 0); // el sprite original mira a la izquierda

    if (this.bossState === 'entering') {
      b.setVelocityX(-140);
      b.anims.play('titan-walk', true);
      if (b.x <= ARENA_R - 230 || time > this.bossEnterUntil) {
        this.bossState = 'fight';
        setMode('stalk');
      }
      return;
    }
    // El titán NO choca con los troncos (ver startBoss): es tan grande que pasa por encima. Antes saltaba
    // contra ellos y quedaba atrapado entre troncos y plataformas.
    switch (b.mode) {
      case 'stalk': {
        let v = Math.abs(dx) < 170 ? 0 : dir * (en ? 105 : 78);
        if ((b.x < L && v < 0) || (b.x > R && v > 0)) v = 0;
        b.setVelocityX(v);
        if (v) b.anims.play('titan-walk', true);
        else {
          b.anims.stop();
          b.setTexture('titan0');
        }
        if (t > (en ? 1200 : 1700)) {
          const r = Math.random();
          const corrupted = this.zombies.getChildren().filter((z) => z.corrupt && !z.dying).length;
          b.nextMove = r < 0.4 ? 'slam' : r < 0.75 ? 'sweep' : corrupted < 4 ? 'summon' : 'slam';
          b.dirLock = dir;
          sfx.roar();
          setMode('windup');
        }
        break;
      }

      case 'windup': // aviso: alza la espada parpadeando
        b.setVelocityX(0);
        b.anims.stop();
        b.setTexture('titanRaise');
        b.setFlipX(b.dirLock > 0);
        if (Math.floor(time / 90) % 2) b.setTint(0xe1bee7);
        else b.clearTint();
        if (t > (en ? 600 : 850)) {
          b.clearTint();
          b.acted = false;
          setMode(b.nextMove);
        }
        break;

      case 'slam': // espadazo vertical: lanza una onda de corrupción hacia delante (se salta)
        b.setVelocityX(0);
        b.anims.stop();
        b.setTexture('titanSlam');
        if (!b.acted) {
          b.acted = true;
          this.cameras.main.shake(500, 0.02);
          sfx.thud();
          this.titanWave(b);
          if (en) this.time.delayedCall(550, () => this.bossState === 'fight' && b.active && this.titanWave(b));
        }
        if (t > 800) setMode('recover');
        break;

      case 'sweep': // barrido horizontal a ras de suelo: se salta o se esquiva desde una plataforma
        b.setVelocityX(0);
        b.anims.stop();
        b.setTexture('titanRaise');
        if (!b.acted) {
          b.acted = true;
          this.titanSweep(b);
        }
        if (t > 700) setMode('recover');
        break;

      case 'summon': // llama a dos hombres corrompidos (máximo 4 a la vez)
        b.setVelocityX(0);
        b.anims.stop();
        b.setTexture('titanRaise');
        if (!b.acted) {
          b.acted = true;
          this.titanSummon(b);
        }
        if (t > 800) setMode('recover');
        break;

      case 'recover': // tras atacar queda expuesto
        b.setVelocityX(0);
        b.anims.stop();
        b.setTexture('titan0');
        if (t > (en ? 600 : 1000)) setMode('stalk');
        break;
    }
  }

  titanWave(b) {
    const dir = b.dirLock;
    const w = this.bossShots.create(b.x + dir * 170, GROUND_Y - 22, 'corruptWave').setDepth(3).setFlipX(dir < 0);
    w.body.setAllowGravity(false);
    w.body.setSize(30, 36).setOffset(5, 8);
    w.setVelocityX(dir * (b.enraged ? 480 : 380));
    this.time.delayedCall(3200, () => w.destroy());
  }

  titanSweep(b) {
    const dir = b.dirLock;
    const cy = GROUND_Y - 30;
    const arc = this.add.graphics().setDepth(8);
    arc.lineStyle(16, 0xe1bee7, 0.9);
    arc.beginPath();
    if (dir > 0) arc.arc(b.x, cy, 210, -0.6, 0.15, false);
    else arc.arc(b.x, cy, 210, Math.PI - 0.15, Math.PI + 0.6, false);
    arc.strokePath();
    this.tweens.add({ targets: arc, alpha: 0, duration: 320, onComplete: () => arc.destroy() });
    sfx.slash();
    this.cameras.main.shake(200, 0.008);
    const hit = () => {
      if (this.state !== 'playing' || !b.active) return;
      const p = this.player;
      const ahead = (p.x - b.x) * dir;
      if (ahead > -30 && ahead < 250 && p.body.bottom > GROUND_Y - 60) this.damagePlayer(2, b.x); // si estás en el aire o en una plataforma, no te toca
    };
    hit();
    this.time.delayedCall(140, hit);
  }

  titanSummon(b) {
    sfx.roar();
    this.cameras.main.shake(300, 0.01);
    [-1, 1].forEach((d) => {
      const x = Phaser.Math.Clamp(b.x + d * 260, ARENA_L + 60, ARENA_R - 60);
      this.burst(x, GROUND_Y - 40, 0xd500f9, 12);
      this.spawnCorrupted(x, d, { raw: true });
    });
  }

  // ---------- Congelación (zombi rojo de la etapa 3) ----------
  freezePlayer() {
    const now = this.time.now;
    if (this.state !== 'playing' || now < this.frozenUntil || now < this.freezeImmuneUntil) return;
    this.frozenUntil = now + FREEZE_MS;
    this.freezeImmuneUntil = now + FREEZE_MS + 1700; // no se encadena: tras descongelarte tienes un respiro
    this.player.setTint(0x80d8ff);
    this.iceBlock = this.add.image(this.player.x, this.player.y, 'iceBlock').setDepth(2.5);
    sfx.freeze();
    this.toast('¡CONGELADO!', '#80d8ff', 900, 165);
  }

  thaw() {
    const ice = this.iceBlock;
    this.iceBlock = null;
    this.frozenUntil = 0;
    this.burst(ice.x, ice.y, 0xb3e5fc, 14);
    ice.destroy();
    sfx.thaw();
    this.player.clearTint();
    if (this.boostUntil && this.time.now < this.boostUntil) this.player.setTint(0xb2ebf2);
  }

  // ---------- Gorilas mutantes: acechan en los árboles y se lanzan cuando te acercas ----------
  buildPerches() {
    this.perches = [];
    for (let x = 1500; x < ARENA_L - 600; x += Phaser.Math.Between(850, 1150)) {
      if (this.freeZones.some(([a, b]) => x > a - 120 && x < b + 120) || this.inHole(x, 160) || this.obstacleXs.some((ox) => Math.abs(ox - x) < 160)) continue;
      const tree = this.add.image(x, GROUND_Y + 4, 'tree2').setOrigin(0.5, 1).setDepth(-4.4);
      const perch = this.add.image(x + 30, GROUND_Y - 150, 'gorilla0').setOrigin(0.5, 1).setScale(1.1).setDepth(-4.3);
      this.tweens.add({ targets: perch, scaleY: 1.14, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      this.perches.push({ x, tree, perch, state: 'perched' });
    }
  }

  updatePerches() {
    if (this.bossState !== 'idle') return;
    const p = this.player;
    this.perches.forEach((pc) => {
      if (pc.state !== 'perched' || Math.abs(p.x - pc.x) > 330) return;
      pc.state = 'dropping';
      sfx.roar();
      this.tweens.add({ targets: pc.tree, x: pc.x + 5, duration: 45, yoyo: true, repeat: 6 }); // el árbol tiembla: aviso
      this.burst(pc.x + 30, GROUND_Y - 190, 0x43a047, 10); // lluvia de hojas
      this.time.delayedCall(420, () => this.dropGorilla(pc));
    });
  }

  dropGorilla(pc) {
    if (this.state !== 'playing') return;
    pc.perch.destroy();
    pc.state = 'done';
    const dir = Math.sign(this.player.x - pc.x) || 1;
    this.spawnGorilla(pc.x + 30, GROUND_Y - 215, dir * 230);
  }

  // Más rápido y fuerte que un zombi (vida 6 + bonus de etapa, daño 2); mide ~70 px: se puede saltar
  spawnGorilla(x, y, vx) {
    const z = this.zombies.create(x, y, 'gorilla0').setScale(1.4).setDepth(1);
    z.body.setSize(40, 50).setOffset(12, 14);
    z.gorilla = true;
    z.heavy = true;
    z.brute = false;
    z.walkAnim = 'gorilla-walk';
    z.hp = 6 + this.cfg.hpBonus;
    z.damage = 2;
    z.speed = Phaser.Math.Between(105, 130);
    z.knockUntil = 0;
    z.dying = false;
    z.windupUntil = 0;
    z.nextShot = Infinity;
    z.nextLeap = this.time.now + 1800;
    z.airborne = true; // viene cayendo del árbol: al aterrizar sacude el suelo
    z.airUntil = this.time.now + 400;
    z.setVelocity(vx, -120);
    z.setFlipX(vx > 0);
  }

  // Los jefes son más anchos que los troncos: si aterrizan encima de uno quedan apoyados en él y, con el
  // jugador cerca, solo dan saltitos sin bajar. Si el cuerpo está en el suelo pero por encima de él, se empuja de lado.
  offTrunk(b, dir) {
    const grounded = b.body.touching.down || b.body.blocked.down;
    if (grounded && b.body.bottom < GROUND_Y - 6) {
      b.setVelocityX(dir * 240);
      return true;
    }
    return false;
  }

  // ---------- Jefe de la etapa 3: rey gorila (salta y sacude el suelo con ondas; lanza rocas en arco) ----------
  updateGorillaBoss(b, time) {
    const p = this.player;
    const dx = p.x - b.x;
    const dir = Math.sign(dx) || 1;
    const t = time - b.modeStart;
    const en = b.enraged;
    const setMode = (m) => this.setBossMode(m, time);
    const grounded = b.body.touching.down || b.body.blocked.down;
    const L = ARENA_L + 160;
    const R = ARENA_R - 160;
    if (b.mode !== 'pound') b.setFlipX(dx > 0); // el sprite original mira a la izquierda

    if (this.bossState === 'entering') {
      b.setVelocityX(-150);
      b.anims.play('king-walk', true);
      if (b.x <= ARENA_R - 230 || time > this.bossEnterUntil) {
        this.bossState = 'fight';
        setMode('stalk');
      }
      return;
    }

    if (this.offTrunk(b, dir)) return; // quedó encima de un tronco: primero baja

    switch (b.mode) {
      case 'stalk': {
        let v = Math.abs(dx) < 150 ? 0 : dir * (en ? 125 : 95);
        if ((b.x < L && v < 0) || (b.x > R && v > 0)) v = 0;
        const sideBlocked = b.body.blocked.left || b.body.blocked.right || b.body.touching.left || b.body.touching.right;
        if (v && sideBlocked && grounded) b.setVelocity(dir * 260, -600); // salta el tronco con impulso para no caer encima
        else b.setVelocityX(v);
        if (v) b.anims.play('king-walk', true);
        else {
          b.anims.stop();
          b.setTexture('kingGorilla0');
        }
        if (t > (en ? 1300 : 1700)) {
          b.nextMove = Math.random() < 0.55 ? 'pound' : 'throw';
          sfx.roar();
          setMode('windup');
        }
        break;
      }

      case 'windup': // aviso: alza los brazos parpadeando
        b.setVelocityX(0);
        b.anims.stop();
        b.setTexture('kingUp');
        if (Math.floor(time / 90) % 2) b.setTint(0xffcc80);
        else b.clearTint();
        if (t > (en ? 450 : 650)) {
          b.clearTint();
          if (b.nextMove === 'pound') {
            b.setVelocity(dir * Phaser.Math.Clamp(Math.abs(dx) * 0.9, 220, 380), -950); // gran salto hacia ti (nunca un saltito)
            setMode('pound');
          } else {
            this.gorillaThrow();
            setMode('recover');
          }
        }
        break;

      case 'pound': // en el aire; al caer abre el suelo con dos ondas que hay que saltar
        b.anims.stop();
        b.setTexture('kingUp');
        if ((t > 300 && grounded) || t > 2500) {
          b.setVelocityX(0);
          this.cameras.main.shake(400, 0.018);
          sfx.thud();
          this.burst(b.x, b.y + 100, 0x8d7a6a, 14);
          this.spawnQuakes(b.x);
          if (en) this.time.delayedCall(450, () => this.bossState === 'fight' && b.active && this.spawnQuakes(b.x));
          setMode('recover');
        }
        break;

      case 'recover': // tras el golpe queda desprotegido
        b.setVelocityX(0);
        b.anims.stop();
        b.setTexture('kingGorilla0');
        if (t > (en ? 600 : 1000)) setMode('stalk');
        break;
    }
  }

  spawnQuakes(x) {
    const en = this.boss.enraged;
    [-1, 1].forEach((d) => {
      const q = this.bossShots.create(x + d * 90, GROUND_Y - 15, 'quake').setDepth(3).setFlipX(d < 0);
      q.body.setAllowGravity(false);
      q.body.setSize(28, 26).setOffset(3, 4);
      q.setVelocityX(d * (en ? 430 : 360));
      this.time.delayedCall(3200, () => q.destroy());
    });
  }

  // Rocas lanzadas en arco: unas marcas naranjas en el suelo avisan dónde caerán
  gorillaThrow() {
    const b = this.boss;
    const p = this.player;
    const n = b.enraged ? 4 : 3;
    const dir = Math.sign(p.x - b.x) || 1;
    sfx.bossShot();
    for (let k = 0; k < n; k++) {
      const tx = Phaser.Math.Clamp(p.x + (k - (n - 1) / 2) * 130 + Phaser.Math.Between(-30, 30), ARENA_L + 40, ARENA_R - 40);
      const T = 1.0 + k * 0.1; // tiempo de vuelo (s)
      const marker = this.add.ellipse(tx, GROUND_Y + 2, 70, 12, 0xff6f00, 0.55).setDepth(1);
      this.tweens.add({ targets: marker, alpha: 0.15, duration: 160, yoyo: true, repeat: 3 });
      this.time.delayedCall(k * 180, () => {
        if (this.bossState !== 'fight' || !b.active) {
          marker.destroy();
          return;
        }
        const ox = b.x + dir * 60;
        const oy = b.y - 120;
        const rock = this.boulders.create(ox, oy, 'boulder').setDepth(3);
        rock.body.setCircle(12, 2, 2);
        rock.setVelocity((tx - ox) / T, (GROUND_Y - 20 - oy - 0.5 * 1200 * T * T) / T); // 1200 = gravedad del mundo
        this.time.delayedCall(T * 1000 + 150, () => marker.destroy());
        this.time.delayedCall(4000, () => rock.destroy());
      });
    }
  }

  boulderLands(rock) {
    if (!rock.active) return;
    this.burst(rock.x, rock.y, 0x8d6e63, 6);
    rock.destroy();
  }

  // ---------- Arena del lobo: troncos que lo frenan y plataformas desde donde esquivar y disparar en diagonal ----------
  buildArenaProps() {
    const A = ARENA_L;
    // Plataformas de un solo sentido, a 95 px del suelo: se suben saltando y desde ellas el cuerpo del lobo no te alcanza
    [300, 750, 1200].forEach((dx) => {
      const plat = this.platforms.create(A + dx, GROUND_Y - 95, 'platform').setOrigin(0.5, 0).setDepth(0.3).refreshBody();
      plat.body.checkCollision.down = false;
      plat.body.checkCollision.left = false;
      plat.body.checkCollision.right = false;
    });
    // Troncos (62 px: se saltan). Frenan al lobo en sus embestidas y bloquean disparos
    [520, 980].forEach((dx) => this.pillars.create(A + dx, GROUND_Y, 'trunk').setOrigin(0.5, 1).setDepth(0.4).refreshBody());
  }

  // ---------- Pájaros zombis: cruzan la pantalla y disparan hacia abajo al pasar sobre ti ----------
  updateBirds(time) {
    const cam = this.cameras.main;
    const p = this.player;
    if (this.cfg.birds && time > this.nextBird && this.bossState === 'idle' && this.event.state !== 'running') {
      this.nextBird = time + Phaser.Math.Between(7000, 11000);
      const n = Math.random() < 0.4 ? 2 : 1;
      for (let i = 0; i < n; i++) this.spawnBird(cam.scrollX + W + 60 + i * 130);
    }
    [...this.birds.getChildren()].forEach((b) => {
      if (b.dying) return;
      b.y = b.baseY + Math.sin(time / 380 + b.phase) * 22; // vuelo ondulante
      if (b.x < cam.scrollX - 140) return b.destroy();
      if (time > b.shotCd && Math.abs(b.x - p.x) < 28) {
        b.shotCd = time + 1500;
        const shot = this.birdShots.create(b.x, b.y + 16, 'birdShot').setDepth(3);
        shot.body.setAllowGravity(false);
        shot.setVelocityY(340);
        sfx.spit();
        this.time.delayedCall(3000, () => shot.destroy());
      }
    });
    [...this.birdShots.getChildren()].forEach((s) => {
      if (s.y >= GROUND_Y - 6) {
        this.burst(s.x, GROUND_Y - 4, 0x76ff03, 5);
        s.destroy();
      }
    });
  }

  spawnBird(x) {
    const b = this.birds.create(x, 200, 'zbird0').setDepth(3);
    b.body.setAllowGravity(false);
    b.body.setSize(34, 22).setOffset(6, 10);
    b.baseY = Phaser.Math.Between(150, 250);
    b.y = b.baseY;
    b.phase = Math.random() * Math.PI * 2;
    b.hp = 2 + this.cfg.hpBonus;
    b.dying = false;
    b.shotCd = 0;
    b.setVelocityX(-Phaser.Math.Between(170, 220));
    b.anims.play('bird-fly');
  }

  hitBird(bolt, bird) {
    if (bird.dying) return;
    if (bolt.pierce) {
      if (bolt.hitSet.has(bird)) return;
      bolt.hitSet.add(bird);
    } else {
      bolt.destroy();
    }
    this.damageBird(bird, bolt.dmg || 1);
  }

  damageBird(b, dmg) {
    if (b.dying) return;
    b.hp -= dmg;
    b.setTintFill(0xffffff);
    this.time.delayedCall(70, () => b.active && b.clearTint());
    sfx.hit();
    if (b.hp <= 0) {
      b.dying = true;
      b.body.enable = false;
      b.anims.stop();
      this.kills++;
      this.refreshHud();
      sfx.die();
      this.maybeDropHeal(b);
      this.tweens.add({ targets: b, y: b.y + 220, angle: 200, alpha: 0, duration: 600, onComplete: () => b.destroy() });
    }
  }

  // ---------- Emboscada: aguanta 3 s y el mentor (si lo salvaste) destruye al mob ----------
  updateEvent(time) {
    const cfgE = this.cfg.event;
    const ev = this.event;
    if (!cfgE || ev.state === 'done') return;
    if (ev.state === 'idle') {
      if (this.player.x >= cfgE.x && this.bossState === 'idle') this.startAmbush(time);
      return;
    }
    if (this.mentorSaved) {
      const left = ev.startAt + 3000 - time;
      if (left > 0) this.eventText.setText(`¡AGUANTA!  ${(left / 1000).toFixed(1)}s`).setVisible(true);
      else if (!ev.mentorCame) this.mentorArrives();
    } else {
      const alive = this.zombies.getChildren().filter((z) => z.mob && !z.dying).length;
      this.eventText.setText(`¡Derrota la emboscada!  (${alive})`).setVisible(true);
      if (alive === 0) this.endAmbush('¡Emboscada superada!');
    }
  }

  startAmbush(time) {
    const ev = this.event;
    ev.state = 'running';
    ev.startAt = time;
    sfx.bossAlert();
    this.cameras.main.shake(400, 0.008);
    this.toast('¡EMBOSCADA!', '#ff8a65', 2000);
    // Más grande si el mentor va a ayudar; más pequeña si tendrás que vencerla tú solo
    const normals = this.mentorSaved ? 9 : 6;
    const brutes = this.mentorSaved ? 2 : 1;
    const px = this.player.x;
    for (let i = 0; i < normals + brutes; i++) {
      const side = i % 2 ? 1 : -1;
      const x = px + side * Phaser.Math.Between(280, 460);
      this.spawnZombie(x, i >= normals, -side, { raw: true });
      const z = this.zombies.getChildren()[this.zombies.getChildren().length - 1];
      z.mob = true;
      z.speed *= 1.35; // llegan rápido: en 3 s ya te rodean
    }
  }

  mentorArrives() {
    const ev = this.event;
    ev.mentorCame = true;
    this.eventText.setVisible(false);
    const p = this.player;
    const dir = p.flipX ? -1 : 1;
    const mx = p.x - dir * 90;
    const mentor = this.add.image(mx, GROUND_Y, 'mentor').setOrigin(0.5, 1).setScale(1.3).setFlipX(dir < 0).setDepth(2).setAlpha(0);
    this.tweens.add({ targets: mentor, alpha: 1, duration: 250 });
    this.burst(mx, GROUND_Y - 40, 0xb388ff, 18);
    this.cameras.main.flash(250, 255, 255, 255);
    sfx.powerUp();
    this.dialog('Mentor', '¡Yo me encargo, Gaspar!', 2200);

    this.time.delayedCall(700, () => {
      if (this.state !== 'playing') return;
      sfx.shockwave();
      this.cameras.main.shake(400, 0.014);
      const ring = this.add.graphics().setDepth(8);
      this.tweens.addCounter({
        from: 0, to: 1, duration: 450,
        onUpdate: (tw) => {
          const v = tw.getValue();
          ring.clear();
          ring.fillStyle(0xb388ff, 0.25 * (1 - v)).fillCircle(mx, GROUND_Y - 40, 900 * v);
          ring.lineStyle(14 * (1 - v) + 2, 0xe1bee7, 1 - v).strokeCircle(mx, GROUND_Y - 40, 900 * v);
        },
        onComplete: () => ring.destroy(),
      });
      [...this.zombies.getChildren()].forEach((z) => {
        if (!z.mob || z.dying) return;
        z.noDrop = true;
        this.damageZombie(z, 99, Math.sign(z.x - mx) || 1, 460);
      });
      this.endAmbush('¡El mentor te salvó!');
    });
    this.time.delayedCall(2600, () => {
      this.tweens.add({
        targets: mentor, alpha: 0, duration: 600,
        onComplete: () => {
          this.burst(mentor.x, mentor.y - 40, 0xb388ff, 12);
          mentor.destroy();
        },
      });
    });
  }

  endAmbush(msg) {
    this.event.state = 'done';
    this.eventText.setVisible(false);
    this.toast(msg, '#b9f6ca', 2600);
    this.completeMission('ambush');
  }

  // ---------- Intro de la etapa 2: caída del cielo, golpe y levantarse ----------
  updateIntro(time) {
    const p = this.player;
    const it = this.intro;
    const T = this.armorHp > 0 ? 'A' : '';
    p.setVelocityX(0);

    if (it.phase === 'fall') {
      p.setTexture('kidFall' + T);
      p.setAngle(Math.sin(time / 80) * 8); // se bambolea mientras cae
      const k = Phaser.Math.Clamp((p.y - 100) / 300, 0, 1);
      this.far.setAlpha(k); // las colinas del bosque aparecen al acercarse
      this.mid.setAlpha(k);
      if (p.body.touching.down || p.body.blocked.down) {
        it.phase = 'ground';
        it.until = time + 1200;
        sfx.crash();
        this.cameras.main.shake(450, 0.02);
        this.burst(p.x, p.y + 28, 0x8d6e3f, 18);
        this.burst(p.x, p.y + 20, 0x66bb6a, 10);
        p.setTexture('kidI1' + T);
        this.tweens.add({ targets: p, angle: 82, duration: 140, ease: 'Quad.easeOut' }); // cae mal: queda tendido
        const ouch = this.add
          .text(p.x + 30, p.y - 60, '¡Auch!', { fontSize: '24px', color: '#ffee58', stroke: '#000000', strokeThickness: 5 })
          .setOrigin(0.5).setDepth(50);
        this.tweens.add({ targets: ouch, y: ouch.y - 30, alpha: 0, duration: 1100, onComplete: () => ouch.destroy() });
      }
    } else if (it.phase === 'ground') {
      if (time >= it.until) {
        it.phase = 'getup';
        it.until = time + 700;
        this.tweens.add({ targets: p, angle: 0, duration: 480, ease: 'Back.easeOut' }); // se pone de pie
        p.setVelocityY(-160);
      }
    } else if (it.phase === 'getup' && time >= it.until) {
      p.setAngle(0);
      this.inIntro = false;
      this.far.setAlpha(1);
      this.mid.setAlpha(1);
      this.cameras.main.setBounds(0, 0, WORLD_W, H);
      this.cameras.main.setLerp(0.1, 0.1);
      p.body.maxVelocity.y = 10000;
      this.nextBehind = time + 6000;
      this.nextBird = time + 9000;
      this.time.delayedCall(1000, () => (this.invulnerable = false));
      this.toast(this.cfg.title, '#ffffff', 2200);
    }
  }

  // ---------- Jefe de la etapa 2: lobo mutante que corre y lanza colmillos ----------
  // Ciclo: merodea → (aúlla y embiste corriendo) o (aúlla y lanza colmillos) → recupera el aliento.
  updateWolfBoss(b, time) {
    const p = this.player;
    const dx = p.x - b.x;
    const dir = Math.sign(dx) || 1;
    const t = time - b.modeStart;
    const en = b.enraged;
    const setMode = (m) => this.setBossMode(m, time);
    const L = ARENA_L + 170;
    const R = ARENA_R - 170;
    const walls = (v) => ((b.x < L && v < 0) || (b.x > R && v > 0) ? 0 : v); // no sale de la arena
    const grounded = b.body.touching.down || b.body.blocked.down;
    const sideBlocked = b.body.blocked.left || b.body.blocked.right || b.body.touching.left || b.body.touching.right;
    if (b.mode !== 'dash' && b.mode !== 'pounce') b.setFlipX(dx > 0); // el sprite original mira a la izquierda

    if (this.bossState === 'entering') {
      b.setVelocityX(-280);
      b.anims.play('wolf-run', true);
      if (b.x <= ARENA_R - 230 || time > this.bossEnterUntil) {
        this.bossState = 'fight';
        setMode('prowl');
      }
      return;
    }

    if (this.offTrunk(b, dir)) return; // quedó encima de un tronco: primero baja

    switch (b.mode) {
      case 'prowl': { // trota manteniendo la distancia; salta los troncos que le cierran el paso
        const gap = Math.abs(dx);
        let v = 0;
        if (gap > 430) v = dir * (en ? 200 : 160);
        else if (gap < 300) v = -dir * (en ? 200 : 160);
        v = walls(v);
        b.setVelocityX(v);
        if (v && sideBlocked && grounded) b.setVelocityY(-780);
        if (v) b.anims.play('wolf-run', true);
        else {
          b.anims.stop();
          b.setTexture('wolf1');
        }
        if (t > (en ? 900 : 1300)) {
          const r = Math.random();
          b.nextMove = r < 0.4 ? 'dash' : r < 0.75 ? 'volley' : 'pounce';
          sfx.roar();
          setMode('howl');
        }
        break;
      }

      case 'howl': // aviso: aúlla parpadeando antes de atacar
        b.setVelocityX(0);
        b.anims.stop();
        b.setTexture('wolfHowl');
        if (Math.floor(time / 90) % 2) b.setTint(0xffcc80);
        else b.clearTint();
        if (t > (en ? 450 : 650)) {
          b.clearTint();
          b.setFlipX(dir > 0);
          if (b.nextMove === 'dash') {
            b.dashDir = dir;
            setMode('dash');
          } else if (b.nextMove === 'pounce') {
            b.pounceVx = dir * Phaser.Math.Clamp(Math.abs(dx) * 1.1, 260, 680);
            b.setVelocity(b.pounceVx, -850); // salto en arco hacia donde estás
            setMode('pounce');
          } else {
            this.wolfFire();
            b.chain = false;
            setMode('recover');
          }
        }
        break;

      case 'pounce': // en el aire; al caer sacude el suelo
        b.setVelocityX(walls(b.pounceVx));
        b.anims.stop();
        b.setTexture('wolf2');
        if ((t > 300 && grounded) || t > 2200) {
          b.setVelocityX(0);
          this.cameras.main.shake(260, 0.012);
          sfx.rockBreak();
          this.burst(b.x, b.y + 80, 0x9e8f78, 12);
          b.chain = false;
          setMode('recover');
        }
        break;

      case 'dash': { // embiste de lado a lado: se salta por encima o se esquiva desde una plataforma; contra un tronco se estrella
        b.setVelocityX(b.dashDir * (en ? 780 : 650));
        b.anims.timeScale = 1.6;
        b.anims.play('wolf-run', true);
        if (time > (b.dustAt || 0)) {
          b.dustAt = time + 60;
          const dust = this.add.circle(b.x - b.dashDir * 110, b.y + 80, 8, 0x9e8f78, 0.6).setDepth(1.4);
          this.tweens.add({ targets: dust, scale: 2.5, alpha: 0, duration: 350, onComplete: () => dust.destroy() });
        }
        if (t > 100 && sideBlocked) {
          b.anims.timeScale = 1;
          this.wolfRam(b);
          break;
        }
        const edge = (b.dashDir < 0 && b.x < L) || (b.dashDir > 0 && b.x > R);
        if (t > 1300 || edge) {
          b.anims.timeScale = 1;
          b.setVelocityX(0);
          this.cameras.main.shake(150, 0.005);
          b.chain = en && Math.random() < 0.5; // enfurecido: a veces embiste de nuevo enseguida
          b.setTint(0x9fa8da);
          setMode('recover');
        }
        break;
      }

      case 'recover': // sin aliento (o aturdido tras estrellarse): buen momento para atacarlo
        b.setVelocityX(0);
        b.anims.stop();
        b.setTexture('wolf0');
        if (t > (b.stunMs || (b.chain ? 350 : 800))) {
          b.stunMs = 0;
          b.clearTint();
          if (b.chain) {
            b.chain = false;
            b.nextMove = 'dash';
            sfx.roar();
            setMode('howl');
          } else {
            setMode('prowl');
          }
        }
        break;
    }
  }

  // Se estrella contra un tronco: recibe daño y queda aturdido el doble de tiempo
  wolfRam(b) {
    b.setVelocityX(0);
    sfx.rockBreak();
    this.cameras.main.shake(300, 0.012);
    this.burst(b.x + b.dashDir * 110, b.y + 20, 0x8d6e63, 16);
    const pop = this.add
      .text(b.x, b.y - 110, '¡Se estrelló!', { fontSize: '24px', color: '#ffee58', stroke: '#000000', strokeThickness: 5 })
      .setOrigin(0.5).setDepth(50);
    this.tweens.add({ targets: pop, y: pop.y - 30, alpha: 0, duration: 900, onComplete: () => pop.destroy() });
    b.chain = false;
    b.stunMs = 2000;
    b.setTint(0x9fa8da);
    this.setBossMode('recover', this.time.now);
    this.damageBoss(4);
  }

  // Colmillos: abanico dirigido hacia ti y/o lluvia desde el cielo (marcas rojas en el suelo avisan dónde caen)
  wolfFire() {
    const b = this.boss;
    const p = this.player;
    const en = b.enraged;
    const dir = Math.sign(p.x - b.x) || 1;
    const ox = b.x + dir * 120;
    const oy = b.y - 55;
    sfx.bossShot();

    const fan = en || Math.random() < 0.5;
    const rain = en || !fan;
    if (fan) {
      const n = en ? 5 : 3;
      const base = Math.atan2(p.y - oy, p.x - ox);
      for (let k = 0; k < n; k++) this.spawnFang(ox, oy, base + (k - (n - 1) / 2) * 0.24, 340);
    }
    if (rain) {
      const n = en ? 5 : 3;
      for (let k = 0; k < n; k++) {
        const x = Phaser.Math.Clamp(p.x + (k - (n - 1) / 2) * 120 + Phaser.Math.Between(-25, 25), ARENA_L + 30, ARENA_R - 30);
        const marker = this.add.ellipse(x, GROUND_Y + 2, 64, 12, 0xff1744, 0.55).setDepth(1);
        this.tweens.add({ targets: marker, alpha: 0.15, duration: 160, yoyo: true, repeat: 2 });
        this.time.delayedCall(700, () => {
          marker.destroy();
          if (this.bossState === 'fight' && b.active) this.spawnFang(x, -30, Math.PI / 2, 560);
        });
      }
    }
  }

  spawnFang(x, y, angle, speed) {
    const fang = this.bossShots.create(x, y, 'fang').setDepth(3);
    fang.setRotation(angle + Math.PI); // la punta del dibujo mira a la izquierda
    fang.body.setAllowGravity(false);
    fang.body.setCircle(6, 7, 0);
    fang.setVelocity(Math.cos(angle) * speed, Math.sin(angle) * speed);
    this.time.delayedCall(3500, () => fang.destroy());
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
    const wolf = this.cfg.boss === 'wolf';
    const labels = { zombie: ['JEFE ZOMBI', '#ce93d8', 0xab47bc], wolf: ['LOBO MUTANTE', '#a5d6a7', 0x66bb6a], gorilla: ['REY GORILA', '#ffcc80', 0xff8f00], titan: ['TITÁN CORRUPTO', '#e1bee7', 0x8e24aa] };
    const [label, labelColor, barColor] = labels[this.cfg.boss];
    this.toast(`¡${label}!`, labelColor);

    let b;
    if (this.cfg.boss === 'titan') {
      // Gigante (~220 px de cuerpo): se esquiva, no se salta; sus ondas y su barrido bajo sí se saltan
      b = this.physics.add.sprite(ARENA_R + 100, GROUND_Y - 160, 'titan0').setScale(2.3).setDepth(1);
      b.body.setSize(54, 96).setOffset(42, 26);
      b.hp = TITAN_HP;
      b.maxHp = TITAN_HP;
    } else if (this.cfg.boss === 'gorilla') {
      // Enorme y alto (~165 px): no se salta; sus ondas de suelo sí
      b = this.physics.add.sprite(ARENA_R + 100, GROUND_Y - 110, 'kingGorilla0').setScale(3.2).setDepth(1);
      b.body.setSize(40, 52).setOffset(12, 12);
      b.hp = KING_HP;
      b.maxHp = KING_HP;
    } else if (wolf) {
      // Grande pero bajo: el cuerpo que daña mide ~88 px (se puede saltar); la cabeza y el lomo no hacen daño
      b = this.physics.add.sprite(ARENA_R + 100, GROUND_Y - 150, 'wolf0').setScale(2.6).setDepth(1);
      b.body.setSize(68, 34).setOffset(22, 30);
      b.hp = WOLF_HP;
      b.maxHp = WOLF_HP;
    } else {
      b = this.physics.add.sprite(ARENA_R + 120, GROUND_Y - 130, 'boss0').setScale(3).setDepth(1);
      b.body.setSize(24, 60).setOffset(10, 4);
      b.hp = BOSS_HP;
      b.maxHp = BOSS_HP;
    }
    b.enraged = false;
    b.mode = 'advance';
    b.modeStart = 0;
    this.boss = b;

    this.groundZones.forEach((zone) => this.physics.add.collider(b, zone));
    if (this.cfg.boss !== 'titan') this.physics.add.collider(b, this.pillars); // los troncos frenan al lobo y al rey gorila; el titán pasa por encima
    // Sprite suelto + grupo: Phaser entrega primero el sprite, así que no asumimos el orden
    this.physics.add.overlap(b, this.bolts, (x, y) => this.hitBoss(x === b ? y : x));
    this.physics.add.overlap(this.player, b, () => {
      if (this.bossState !== 'dead') this.damagePlayer(2, b.x);
    });

    this.bossUi.forEach((o) => o.setVisible(true));
    this.bossUi[1].setText(label).setColor(labelColor);
    this.bossBar.setFillStyle(barColor);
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
    this.bossBar.width = Math.max(0, 400 * (b.hp / b.maxHp));
    sfx.hit();

    if (!b.enraged && b.hp <= b.maxHp / 2) {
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
    b.setTexture({ wolf: 'wolf0', gorilla: 'kingGorilla0', titan: 'titan0' }[this.cfg.boss] || 'boss0');
    this.bossShots.clear(true, true);
    this.kills++;
    this.refreshHud();
    this.bossUi.forEach((o) => o.setVisible(false));
    this.completeMission('boss');

    sfx.stopMusic();
    sfx.bossDie();
    this.cameras.main.shake(700, 0.015);
    this.burst(b.x, b.y, { wolf: 0x5d5470, gorilla: 0x6d4c2f, titan: 0x6a1b9a }[this.cfg.boss] || 0x7b1fa2, 30);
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
    z.setVelocityX(dir * (z.brute || z.heavy ? power * 0.35 : power));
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
    this.time.delayedCall(1300, () => this.restartStage());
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
    this.birds.setVelocityX(0);
    if (this.ally && this.ally.active) {
      this.ally.setVelocityX(0);
      this.ally.anims.stop();
    }
    this.birdShots.clear(true, true);
    this.boulders.clear(true, true);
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
    const stats = `Zombis derrotados: ${this.kills}\nTiempo: ${mm}:${ss}`;
    const full = this.mode === 'full';
    const last = !this.cfg.next;
    if (full && !last) this.nextCarry = { armorHp: this.armorHp, weaponLevel: this.weaponLevel, hasShockwave: this.hasShockwave, mentorSaved: this.mentorDone || this.mentorSaved, allyArmor: !!(this.ally && this.ally.active && this.ally.armor > 0) }; // se arrastra aunque la etapa actual no tenga mentor
    const mentorLine = this.cfg.mentor ? `\nMentor rescatado: ${this.mentorDone ? '✓ (Onda de choque)' : '✗'}` : '';
    const footer = full && !last ? 'Pulsa ESPACIO para continuar\n(R repetir la etapa · T menú)' : full ? 'R volver a empezar · T menú' : 'R repetir la etapa · T volver al menú';
    if (full && last) this.banner('¡JUEGO COMPLETADO!', '#ffee58', `${stats}\n\n${footer}`);
    else this.banner(`¡ETAPA ${this.stage} COMPLETADA!`, '#b9f6ca', `${stats}${mentorLine}\n\n${footer}`);
  }

  restartStage() {
    this.scene.restart({ stage: this.stage, carry: this.startCarry, mode: this.mode });
  }

  loseStage() {
    if (this.state !== 'playing') return;
    this.state = 'lost';
    this.freeze();
    sfx.stopMusic();
    sfx.lose();
    this.player.setTint(0xff5252).setAlpha(1);
    this.banner('GAME OVER', '#ff8a80', 'Pulsa R para reintentar\nT para volver al menú');
  }
}

// ---------- Etapa 5: el titán colosal ----------
// Escena propia: el niño y su amigo se ven de espaldas, abajo; el titán está al fondo, enorme, detrás de las ruinas.
// Los disparos van "hacia el fondo" (suben y se achican). El titán ataca con bolas de fuego (marcas en el suelo),
// rayos de los ojos (columnas de aviso) y muros de fuego que avanzan por el suelo (hay que saltarlos).
const FLOOR_Y = 540; // altura de los pies
const COL_Y = 480; // base del titán (queda tapada por las ruinas)
const COL_S = 0.85; // escala del titán
const CORE_Y = COL_Y - 190 * COL_S; // altura del núcleo (punto débil)

class FinalScene extends Phaser.Scene {
  constructor() {
    super('final');
  }

  init(data) {
    this.stage = (data && data.stage) || 5;
    this.mode = (data && data.mode) || 'single';
    this.startCarry = (data && data.carry) || null;
    this.cfg = STAGES[this.stage];
  }

  create() {
    const c = this.startCarry;
    this.state = 'intro'; // intro | fight | ending | won | lost
    this.hp = MAX_HP;
    // Sin carry (ELEGIR ETAPA) aquí no hay casas ni mentor: se empieza con el disparo poderoso y la onda
    this.armorHp = c ? c.armorHp : 0;
    this.weaponLevel = c ? c.weaponLevel : 1;
    this.hasShockwave = c ? c.hasShockwave : true;
    this.allyArmor = !!(c && c.allyArmor);
    this.shockReadyAt = 0;
    this.lastShot = 0;
    this.castUntil = 0;
    this.invulnerable = false;
    this.knockUntil = 0;
    this.shots = [];
    this.hazards = [];
    this.fx = new Set(); // proyectiles/avisos del titán, para limpiarlos al terminar
    this.warnCols = [];
    this.heart = null;
    this.nextHeart = 0;
    this.enraged = false; // fase 3
    this.phase = 1;
    this.guarding = false;
    this.atk = { busy: false, next: 0, last: '' };
    this.colHp = COLOSSUS_HP;
    this.t0 = this.time.now;

    this.physics.world.setBounds(0, 0, W, H);
    this.add.image(0, 0, 'finalSky').setOrigin(0).setDepth(-20);
    this.dawn = this.add.rectangle(0, 0, W, H, 0xffab40, 0).setOrigin(0).setDepth(-19); // amanecer al vencer
    this.buildColossus();
    this.add.image(0, 330, 'finalRuins').setOrigin(0).setDepth(-5);
    this.add.image(0, 480, 'finalFloor').setOrigin(0).setDepth(-4);

    // Suelo
    const floor = this.add.zone(W / 2, FLOOR_Y + 30, W, 60);
    this.physics.add.existing(floor, true);

    // Jugador y amigo, de espaldas
    const A = this.armorHp > 0 ? 'A' : '';
    this.player = this.physics.add.sprite(330, FLOOR_Y - 45, 'kidB0' + A).setScale(1.4).setDepth(5).setCollideWorldBounds(true);
    this.player.body.setSize(22, 60).setOffset(15, 4);
    this.physics.add.collider(this.player, floor);
    this.ally = this.add.sprite(470, FLOOR_Y - 45, this.allyArmor ? 'allyBA0' : 'allyB0').setScale(1.4).setDepth(4);
    this.ally.nextAtk = 0;
    this.ally.jumping = false;

    // Controles
    this.cursors = this.input.keyboard.createCursorKeys();
    this.keys = this.input.keyboard.addKeys('W,A,D,Z,SPACE,X,J,Q');
    const kb = this.input.keyboard;
    ['SPACE', 'ENTER', 'X'].forEach((k) => kb.on('keydown-' + k, () => this.advanceDialog()));
    this.input.on('pointerdown', () => {
      sfx.resume();
      this.advanceDialog();
    });
    kb.on('keydown-R', () => {
      if (this.state === 'lost') this.scene.restart({ stage: this.stage, carry: this.startCarry, mode: this.mode });
      else if (this.state === 'won') {
        if (this.mode === 'full') this.scene.start('game', { stage: 1, carry: null, mode: 'full' });
        else this.scene.restart({ stage: this.stage, carry: null, mode: this.mode });
      }
    });
    ['T', 'ESC'].forEach((k) =>
      kb.on('keydown-' + k, () => {
        if (this.state === 'won' || this.state === 'lost') {
          sfx.stopMusic();
          this.scene.start('title');
        }
      })
    );
    kb.on('keydown-M', () => sfx.toggleMute());
    kb.on('keydown', () => sfx.resume());

    this.buildHud();
    sfx.stopMusic();
    this.startIntro();
  }

  // ---------- Titán colosal: contenedor con torso, núcleo, manos, cabeza y ojos ----------
  buildColossus() {
    const C = this.add.container(400, COL_Y).setScale(COL_S).setDepth(-10);
    this.body5 = this.add.image(0, 0, 'colBody').setOrigin(0.5, 1);
    this.core = this.add.image(0, -190, 'colCore');
    this.handL = this.add.image(-265, -250, 'colHand').setOrigin(0.5, 0.3).setFlipX(true);
    this.handR = this.add.image(265, -250, 'colHand').setOrigin(0.5, 0.3);
    this.head = this.add.image(0, -320, 'colHead').setOrigin(0.5, 1);
    this.eyes = [this.add.image(-28, -414, 'colEye'), this.add.image(28, -414, 'colEye')];
    C.add([this.body5, this.core, this.handL, this.handR, this.head, ...this.eyes]);
    this.colossus = C;
    this.colParts = [this.body5, this.head, this.handL, this.handR];
    this.handOff = { l: 0, r: 0, lx: 0, rx: 0 }; // desplazamiento de las manos (lo animan los ataques)
    this.colTarget = 400;
    this.tweens.add({ targets: this.core, scale: 1.12, duration: 600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }

  mouthPos() {
    return { x: this.colossus.x, y: this.colossus.y - 365 * COL_S };
  }

  eyePos() {
    return { x: this.colossus.x, y: this.colossus.y - 414 * COL_S };
  }

  fighting() {
    return this.state === 'fight';
  }

  track(obj) {
    this.fx.add(obj);
    obj.once('destroy', () => {
      this.fx.delete(obj);
      this.tweens.killTweensOf(obj); // sus tweens infinitos (giro, parpadeo) no deben seguir vivos
    });
    return obj;
  }

  // ---------- HUD ----------
  buildHud() {
    const style = { fontSize: '22px', color: '#ffffff', stroke: '#000000', strokeThickness: 4 };
    const hud = (o) => o.setScrollFactor(0).setDepth(100);
    this.hpText = hud(this.add.text(16, 14, '', { ...style, color: '#ff5252' }));
    this.armorText = hud(this.add.text(16, 14, '', { ...style, color: '#64b5f6' }));
    this.weaponText = hud(this.add.text(16, 44, this.weaponLevel ? '★ Disparo poderoso' : '', { ...style, fontSize: '18px', color: '#ffd54f' }));
    this.powerText = hud(this.add.text(16, 70, '', { ...style, fontSize: '18px', color: '#80deea' })).setVisible(this.hasShockwave);
    this.bossUi = [
      hud(this.add.rectangle(W / 2 - 200, 52, 400, 14, 0x000000, 0.6).setOrigin(0)),
      hud(this.add.text(W / 2, 30, 'TITÁN COLOSAL · FASE 1', { ...style, fontSize: '16px', color: '#ff8a80' }).setOrigin(0.5, 0)),
    ];
    this.bossBar = hud(this.add.rectangle(W / 2 - 200, 52, 400, 14, 0xd50000).setOrigin(0)).setDepth(101);
    this.bossUi.push(this.bossBar);
    this.bossUi.forEach((o) => o.setVisible(false));
    this.refreshHud();
  }

  refreshHud() {
    const hp = Math.max(this.hp, 0);
    this.hpText.setText('♥'.repeat(hp) + '♡'.repeat(MAX_HP - hp));
    this.armorText.setText('♥'.repeat(Math.max(this.armorHp, 0))).setPosition(this.hpText.x + this.hpText.width + 6, 14);
  }

  toast(text, color = '#ffffff', ms = 2000, y = 120) {
    const t = this.add.text(W / 2, y, text, { fontSize: '28px', color, stroke: '#000000', strokeThickness: 6, align: 'center' }).setOrigin(0.5).setDepth(150);
    this.tweens.add({ targets: t, alpha: 0, delay: ms, duration: 500, onComplete: () => t.destroy() });
  }

  burst(x, y, color, n) {
    for (let i = 0; i < n; i++) {
      const size = Phaser.Math.Between(4, 9);
      const piece = this.add.rectangle(x, y, size, size, color).setDepth(10);
      const a = Phaser.Math.FloatBetween(0, Math.PI * 2);
      const d = Phaser.Math.Between(30, 130);
      this.tweens.add({ targets: piece, x: x + Math.cos(a) * d, y: y + Math.sin(a) * d + 30, alpha: 0, duration: Phaser.Math.Between(350, 800), onComplete: () => piece.destroy() });
    }
  }

  banner(title, color, lines) {
    this.add.text(W / 2, H / 2 - 40, title + '\n' + lines, { fontSize: '28px', color, align: 'center', stroke: '#000000', strokeThickness: 6, lineSpacing: 10 }).setOrigin(0.5).setDepth(200);
  }

  // ---------- Conversación ----------
  // lines: [hablante, texto]. Avanza con ESPACIO / ENTER / X / clic o solo, tras unos segundos.
  playDialog(lines, onEnd) {
    this.dlg = { lines, i: -1, onEnd, objs: [], timer: null };
    this.advanceDialog(true);
  }

  advanceDialog(force = false) {
    const d = this.dlg;
    if (!d || (!force && this.time.now < d.readyAt)) return;
    d.objs.forEach((o) => o.destroy());
    if (d.timer) d.timer.remove();
    if (d.talk) d.talk.remove();
    this.head.setTexture('colHead');
    d.i++;
    if (d.i >= d.lines.length) {
      this.dlg = null;
      d.onEnd();
      return;
    }
    const [who, text] = d.lines[d.i];
    const colors = { 'TITÁN': ['#ff8a80', 0xff5252], Gaspar: ['#80deea', 0x4dd0e1], Amigo: ['#ffe082', 0xffca28] };
    const [tc, bc] = colors[who];
    const box = this.add.rectangle(W / 2, H - 38, 700, 64, 0x000000, 0.8).setStrokeStyle(2, bc).setDepth(180);
    const name = this.add.text(W / 2 - 338, H - 66, who, { fontSize: '15px', color: tc }).setDepth(181);
    const body = this.add.text(W / 2 - 338, H - 48, text, { fontSize: '18px', color: '#ffffff' }).setDepth(181);
    const hint = this.add.text(W / 2 + 340, H - 14, 'ESPACIO ▶', { fontSize: '11px', color: '#90a4ae' }).setOrigin(1, 1).setDepth(181);
    d.objs = [box, name, body, hint];
    d.readyAt = this.time.now + 350; // evita saltarse dos líneas de un toque
    d.timer = this.time.delayedCall(3600, () => this.advanceDialog(true));
    // quien habla se mueve un poco (el titán abre y cierra la boca)
    if (who === 'TITÁN') {
      d.talk = this.time.addEvent({ delay: 160, repeat: 14, callback: () => this.head.setTexture(this.head.texture.key === 'colHead' ? 'colHeadOpen' : 'colHead') });
      this.cameras.main.shake(200, 0.004);
    } else {
      d.talk = null;
      if (who === 'Gaspar') this.player.setVelocityY(-200); // saltito (es un cuerpo con física: no se anima con tween)
      else this.tweens.add({ targets: this.ally, y: this.ally.y - 10, duration: 120, yoyo: true, repeat: 1 });
    }
  }

  // ---------- Intro: el titán se alza detrás de las ruinas y habla ----------
  startIntro() {
    this.colossus.y = COL_Y + 420;
    this.eyes.forEach((e) => e.setAlpha(0));
    this.cameras.main.fadeIn(900);
    sfx.wind();
    this.toast(this.cfg.title, '#ffffff', 1800, 200);
    this.time.delayedCall(1200, () => {
      this.cameras.main.shake(2800, 0.006);
      [0, 900, 1800].forEach((ms) => this.time.delayedCall(ms, () => sfx.thud()));
      this.tweens.add({ targets: this.colossus, y: COL_Y, duration: 2800, ease: 'Sine.easeOut' });
    });
    this.time.delayedCall(4200, () => {
      this.tweens.add({ targets: this.eyes, alpha: 1, duration: 400 });
      sfx.roar();
      this.cameras.main.shake(400, 0.01);
    });
    this.time.delayedCall(5000, () =>
      this.playDialog(
        [
          ['TITÁN', 'Así que ustedes son los que vencieron a mis guardianes...'],
          ['TITÁN', 'Yo soy el TITÁN COLOSAL. ¡Este mundo ya es mío!'],
          ['Gaspar', '¡No! Vinimos a salvar el mundo.'],
          ['Amigo', '¡Y no estamos solos: nos tenemos el uno al otro!'],
          ['TITÁN', 'Entonces arderán junto con él. ¡JA, JA, JA!'],
        ],
        () => this.startFight()
      )
    );
  }

  startFight() {
    this.state = 'fight';
    sfx.startMusic('final');
    sfx.bossAlert();
    this.bossUi.forEach((o) => o.setVisible(true));
    this.toast('¡A LUCHAR!', '#ff8a80', 1200);
    this.atk.next = this.time.now + 1800;
    this.nextHeart = this.time.now + 15000;
    const help = this.add
      .text(W / 2, 150, '← → mover   W / Z / ↑ saltar   ESPACIO / X / J magia hacia el titán' + (this.hasShockwave ? '   Q onda' : '') + '\nApunta al núcleo morado: ¡hace el doble de daño!', {
        fontSize: '15px', color: '#ffffff', stroke: '#000000', strokeThickness: 4, align: 'center',
      })
      .setOrigin(0.5).setDepth(100);
    this.tweens.add({ targets: help, alpha: 0, delay: 6000, duration: 800, onComplete: () => help.destroy() });
  }

  // ---------- Bucle principal ----------
  update(time, delta) {
    const dt = delta / 1000;
    this.updateColossusPose(time, dt);
    this.updateShots(dt);
    if (this.state === 'intro') {
      this.player.setVelocityX(0);
      return;
    }
    if (this.state !== 'fight') return;
    this.updatePlayer(time);
    this.updateAlly(time, dt);
    this.updateAttacks(time);
    this.updateHazards(time);
    this.updateHeart(time);
    this.updatePower(time);
  }

  updatePlayer(time) {
    const p = this.player;
    const k = this.keys;
    const cur = this.cursors;
    const JD = Phaser.Input.Keyboard.JustDown;
    const left = cur.left.isDown || k.A.isDown;
    const right = cur.right.isDown || k.D.isDown;
    const onGround = p.body.blocked.down || p.body.touching.down;
    if (time > this.knockUntil) p.setVelocityX(left ? -PLAYER_SPEED : right ? PLAYER_SPEED : 0);
    if ((JD(k.W) || JD(k.Z) || JD(cur.up)) && onGround) {
      p.setVelocityY(-JUMP_SPEED);
      sfx.jump();
    }
    if ((k.SPACE.isDown || k.X.isDown || k.J.isDown) && time - this.lastShot > SHOT_COOLDOWN) {
      this.lastShot = time;
      this.shoot();
    }
    const A = this.armorHp > 0 ? 'A' : '';
    if (time < this.castUntil) {
      p.anims.stop();
      p.setTexture('kidBCast' + A);
    } else if (!onGround) {
      p.anims.stop();
      p.setTexture('kidBJump' + A);
    } else if (left || right) p.anims.play(A ? 'kidb-walk-a' : 'kidb-walk', true);
    else {
      p.anims.stop();
      p.setTexture('kidB0' + A);
    }
  }

  // Disparo hacia el fondo: sube y se achica; al llegar a la altura del núcleo, golpea si está delante del titán
  shoot() {
    const p = this.player;
    const power = this.weaponLevel > 0;
    const img = this.add.image(p.x + 17, p.y - 42, power ? 'boltPower' : 'bolt').setRotation(-Math.PI / 2).setScale(1.3).setDepth(6);
    this.shots.push({ img, y0: img.y, dmg: power ? 2 : 1, crit: true, done: false });
    if (power) sfx.shootPower();
    else sfx.shoot();
    this.castUntil = this.time.now + 180;
  }

  updateShots(dt) {
    this.shots = this.shots.filter((s) => {
      const img = s.img;
      img.y -= 560 * dt;
      const k = Phaser.Math.Clamp((s.y0 - img.y) / (s.y0 - CORE_Y), 0, 1.4);
      img.setScale(Math.max(0.25, 1.3 - 0.8 * k));
      if (!s.done && img.y <= CORE_Y) {
        s.done = true;
        if (this.state === 'fight' && this.resolveShot(s)) {
          img.destroy();
          return false;
        }
      }
      if (img.y < 140) {
        img.destroy();
        return false;
      }
      img.setAlpha(img.y < 230 ? 0.5 : 1);
      return true;
    });
  }

  // true si el disparo chocó (con el titán o con sus manos)
  resolveShot(s) {
    const dx = Math.abs(s.img.x - this.colossus.x);
    if (dx > 150) return false; // pasó de largo
    if (this.guarding) {
      this.burst(s.img.x, s.img.y, 0xb0bec5, 5);
      sfx.armorHit();
      return true;
    }
    const crit = s.crit && dx < 40;
    this.burst(s.img.x, s.img.y, crit ? 0xe040fb : 0xffffff, crit ? 10 : 4);
    this.damageColossus(crit ? s.dmg * 2 : s.dmg);
    return true;
  }

  damageColossus(n) {
    if (this.state !== 'fight') return;
    this.colHp -= n;
    this.colParts.forEach((o) => o.setTintFill(0xffffff));
    this.time.delayedCall(60, () => this.state === 'fight' && this.colParts.forEach((o) => (this.enraged ? o.setTint(0xffb3b3) : o.clearTint())));
    this.bossBar.width = Math.max(0, 400 * (this.colHp / COLOSSUS_HP));
    sfx.hit();
    if (this.colHp <= 0) return this.killColossus();
    const phase = this.colHp <= COLOSSUS_HP / 3 ? 3 : this.colHp <= (COLOSSUS_HP * 2) / 3 ? 2 : 1;
    if (phase > this.phase) this.setPhase(phase);
  }

  // Cambio de fase: ruge, tiembla todo, cambia de aspecto y descansa un momento antes de usar sus ataques nuevos
  setPhase(n) {
    this.phase = n;
    this.enraged = n >= 3;
    this.bossUi[1].setText('TITÁN COLOSAL · ' + COLOSSUS_PHASES[n].label);
    sfx.roar();
    this.time.delayedCall(250, () => sfx.roar());
    this.cameras.main.shake(900, 0.015);
    this.cameras.main.flash(200, 255, 80, 80);
    this.burst(this.colossus.x, CORE_Y, 0xd500f9, 20);
    if (n === 2) {
      this.toast('¡FASE 2!\nEl titán despierta nuevos poderes', '#ffab40', 1800);
      this.eyes.forEach((e) => e.setScale(1.2));
      this.core.setTint(0xff9100);
    } else {
      this.toast('¡FASE 3!\n¡EL TITÁN ESTÁ FURIOSO!', '#ff5252', 1800);
      this.eyes.forEach((e) => e.setScale(1.45));
      this.core.setTint(0xff1744);
      this.colParts.forEach((o) => o.setTint(0xffb3b3));
    }
    if (!this.atk.busy) this.atk.next = Math.max(this.atk.next, this.time.now + 1500);
  }

  // ---------- Pose del titán: se balancea, deriva de lado a lado y mueve las manos ----------
  updateColossusPose(time, dt) {
    const C = this.colossus;
    if (this.state === 'fight') {
      const speed = [0, 42, 58, 75][this.phase];
      if (Math.abs(C.x - this.colTarget) < 4) this.colTarget = Phaser.Math.Between(230, 570);
      C.x += Math.sign(this.colTarget - C.x) * Math.min(speed * dt, Math.abs(this.colTarget - C.x));
    }
    const bob = Math.sin(time / 500) * 6;
    this.head.y = -320 + Math.sin(time / 700) * 4;
    this.eyes.forEach((e) => (e.y = this.head.y - 94));
    this.handL.setPosition(-265 + this.handOff.lx, -250 + this.handOff.l + bob);
    this.handR.setPosition(265 + this.handOff.rx, -250 + this.handOff.r - bob);
  }

  // ---------- Ataques del titán ----------
  updateAttacks(time) {
    if (this.atk.busy || time < this.atk.next) return;
    const pool = {
      1: ['fire', 'lightning', 'firewall', 'fire', 'lightning', 'guard'],
      2: ['fire', 'lightning', 'firewall', 'laser', 'laser', 'meteor', 'meteor', 'guard', 'combo'],
      3: ['fire', 'lightning', 'firewall', 'laser', 'meteor', 'smash', 'smash', 'combo', 'combo', 'guard'],
    }[this.phase];
    let move;
    do move = Phaser.Math.RND.pick(pool);
    while (move === this.atk.last);
    this.atk.last = move;
    this.atk.busy = true;
    const done = () => {
      this.atk.busy = false;
      this.atk.next = this.time.now + COLOSSUS_PHASES[this.phase].gap;
    };
    if (move === 'fire') this.attackFire(done);
    else if (move === 'lightning') this.attackLightning(done);
    else if (move === 'firewall') this.attackFirewall(done);
    else if (move === 'guard') this.attackGuard(done);
    else if (move === 'laser') this.attackLaser(done);
    else if (move === 'meteor') this.attackMeteor(done);
    else if (move === 'smash') this.attackSmash(done);
    else this.attackFire(() => (this.fighting() ? this.attackLightning(done) : done()));
  }

  // Abre la boca y escupe bolas de fuego que caen donde marca el suelo (la primera, donde estás tú)
  attackFire(done) {
    const en = this.enraged;
    const n = [0, 3, 4, 5][this.phase];
    const gap = [0, 320, 270, 220][this.phase];
    this.head.setTexture('colHeadOpen');
    sfx.roar();
    this.cameras.main.shake(250, 0.005);
    this.time.delayedCall(en ? 450 : 650, () => {
      if (!this.fighting()) return done();
      for (let i = 0; i < n; i++) {
        this.time.delayedCall(i * gap, () => {
          if (!this.fighting()) return;
          const tx = i === 0 ? this.player.x : this.player.x + Phaser.Math.Between(-280, 280);
          this.launchFireball(Phaser.Math.Clamp(tx, 40, W - 40));
        });
      }
      this.time.delayedCall(n * gap + 200, () => {
        this.head.setTexture('colHead');
        done();
      });
    });
  }

  launchFireball(tx) {
    const m = this.mouthPos();
    const mark = this.track(this.add.ellipse(tx, FLOOR_Y + 2, 100, 24, 0xff3d00, 0.3).setStrokeStyle(3, 0xff6e40).setDepth(-3).setScale(0.3));
    this.tweens.add({ targets: mark, scale: 1, duration: 1000 });
    const fb = this.track(this.add.image(m.x, m.y, 'fireball').setScale(0.3).setDepth(6));
    this.tweens.add({ targets: fb, angle: 360, duration: 500, repeat: -1 });
    sfx.bossShot();
    this.tweens.add({
      targets: fb, x: tx, y: FLOOR_Y - 20, scale: 1.8, duration: 1050, ease: 'Quad.easeIn',
      onComplete: () => {
        fb.destroy();
        mark.destroy();
        this.fireImpact(tx);
      },
    });
  }

  fireImpact(tx) {
    if (!this.fighting()) return;
    this.burst(tx, FLOOR_Y - 20, 0xff6d00, 14);
    this.burst(tx, FLOOR_Y - 20, 0xffd600, 6);
    this.cameras.main.shake(150, 0.006);
    sfx.thud();
    const p = this.player;
    if (Math.abs(p.x - tx) < 58 && p.body.bottom > FLOOR_Y - 60) this.damagePlayer(1, tx);
    // quedan llamas un momento: no te quedes encima
    const flame = this.track(this.add.image(tx, FLOOR_Y - 10, 'fireball').setScale(1.3, 0.7).setDepth(3));
    this.tweens.add({ targets: flame, scaleY: 0.9, duration: 110, yoyo: true, repeat: -1 });
    this.hazards.push({ x: tx, until: this.time.now + 1000, img: flame });
  }

  updateHazards(time) {
    const p = this.player;
    this.hazards = this.hazards.filter((h) => {
      if (time > h.until) {
        this.tweens.add({ targets: h.img, alpha: 0, duration: 200, onComplete: () => h.img.destroy() });
        return false;
      }
      if (Math.abs(p.x - h.x) < 34 && p.body.bottom > FLOOR_Y - 14) this.damagePlayer(1, h.x);
      return true;
    });
  }

  // Le brillan los ojos y marca columnas en el suelo (una donde estás); luego caen rayos en ellas
  attackLightning(done) {
    const n = [0, 3, 4, 5][this.phase];
    const warn = [0, 1050, 900, 780][this.phase];
    this.eyes.forEach((e) => e.setTint(0xffff00));
    sfx.charge();
    const xs = [Phaser.Math.Clamp(this.player.x, 30, W - 30)];
    for (let tries = 0; xs.length < n && tries < 200; tries++) {
      const x = Phaser.Math.Between(40, W - 40);
      if (xs.every((o) => Math.abs(o - x) > 120)) xs.push(x);
    }
    this.warnCols = xs;
    const e = this.eyePos();
    const warns = xs.map((x) => {
      const g = this.track(this.add.graphics().setDepth(2));
      g.lineStyle(2, 0xffee58, 0.35).lineBetween(e.x, e.y, x, FLOOR_Y);
      g.fillStyle(0xffee58, 0.35).fillEllipse(x, FLOOR_Y + 2, 70, 18);
      this.tweens.add({ targets: g, alpha: 0.3, duration: 120, yoyo: true, repeat: -1 });
      return g;
    });
    this.time.delayedCall(warn, () => {
      warns.forEach((g) => g.destroy());
      this.warnCols = [];
      this.eyes.forEach((ey) => ey.clearTint());
      if (!this.fighting()) return done();
      sfx.zap();
      this.cameras.main.flash(120, 255, 255, 200);
      const from = this.eyePos();
      xs.forEach((x) => this.drawLightning(from, x));
      const p = this.player;
      const hitX = xs.find((x) => Math.abs(p.x - x) < 36);
      if (hitX !== undefined) this.damagePlayer(2, hitX);
      this.time.delayedCall(450, done);
    });
  }

  drawLightning(from, x) {
    const g = this.add.graphics().setDepth(7);
    const pts = [];
    const steps = 9;
    for (let i = 0; i <= steps; i++) {
      const k = i / steps;
      const jitter = i === 0 || i === steps ? 0 : Phaser.Math.Between(-16, 16);
      pts.push({ x: from.x + (x - from.x) * k + jitter, y: from.y + (FLOOR_Y - from.y) * k });
    }
    g.lineStyle(12, 0xfff59d, 0.45).strokePoints(pts);
    g.lineStyle(4, 0xffffff, 1).strokePoints(pts);
    this.burst(x, FLOOR_Y - 10, 0xfff59d, 8);
    this.tweens.add({ targets: g, alpha: 0, duration: 300, onComplete: () => g.destroy() });
  }

  // Alza las manos y golpea el suelo: un muro de fuego avanza hacia ti (sáltalo)
  attackFirewall(done) {
    const en = this.enraged;
    sfx.roar();
    this.tweens.add({
      targets: this.handOff, l: -130, r: -130, duration: en ? 450 : 700, ease: 'Sine.easeOut',
      onComplete: () => {
        if (!this.fighting()) return done();
        this.tweens.add({
          targets: this.handOff, l: 150, r: 150, duration: 160, ease: 'Quad.easeIn',
          onComplete: () => {
            if (!this.fighting()) return done();
            this.cameras.main.shake(400, 0.015);
            sfx.thud();
            sfx.crash();
            this.fireWave();
            if (this.phase >= 2) this.time.delayedCall(this.phase >= 3 ? 650 : 900, () => this.fighting() && this.fireWave());
            this.tweens.add({ targets: this.handOff, l: 0, r: 0, duration: 500, delay: 300 });
            this.time.delayedCall(this.phase >= 2 ? 1900 : 1200, done);
          },
        });
      },
    });
  }

  fireWave() {
    const g = this.track(this.add.graphics().setDepth(3));
    let checked = false;
    this.tweens.addCounter({
      from: 0, to: 1, duration: 1100, ease: 'Quad.easeIn',
      onUpdate: (tw) => {
        if (!g.active) return;
        const v = tw.getValue();
        const y = 405 + v * (FLOOR_Y + 30 - 405);
        const th = 6 + v * 36;
        g.clear();
        g.fillStyle(0xff3d00, 0.55).fillRect(0, y - th, W, th);
        g.fillStyle(0xffab00, 0.85).fillRect(0, y - th * 0.45, W, th * 0.45);
        g.fillStyle(0xff6d00, 0.8);
        for (let x = 0; x < W; x += 40) g.fillTriangle(x, y - th, x + 20, y - th * 1.9, x + 40, y - th);
        if (!checked && y >= FLOOR_Y) {
          checked = true;
          if (this.fighting() && this.player.body.bottom > FLOOR_Y - 26) this.damagePlayer(2, this.player.x + 1);
        }
      },
      onComplete: () => this.tweens.add({ targets: g, alpha: 0, duration: 200, onComplete: () => g.destroy() }),
    });
    this.time.delayedCall(880, () => this.allyJump());
  }

  // Fase 2+: rayo láser de los ojos que barre el suelo de un lado al otro (sáltalo cuando pase por debajo)
  attackLaser(done) {
    const ph = this.phase;
    const fromLeft = Math.random() < 0.5;
    const x0 = fromLeft ? -30 : W + 30;
    const x1 = W - x0;
    this.eyes.forEach((e) => e.setTint(0xff1744));
    sfx.charge();
    const warn = this.track(this.add.ellipse(fromLeft ? 30 : W - 30, FLOOR_Y + 2, 70, 20, 0xff1744, 0.5).setDepth(-3));
    this.tweens.add({ targets: warn, alpha: 0.15, duration: 110, yoyo: true, repeat: -1 });
    const arrow = this.track(this.add.text(fromLeft ? 30 : W - 30, FLOOR_Y - 60, fromLeft ? '→' : '←', { fontSize: '34px', color: '#ff5252', stroke: '#000000', strokeThickness: 5 }).setOrigin(0.5).setDepth(9));
    this.time.delayedCall(800, () => {
      warn.destroy();
      arrow.destroy();
      if (!this.fighting()) return done();
      const g = this.track(this.add.graphics().setDepth(6));
      const sweep = (from, to, onEnd) => {
        sfx.zap();
        this.tweens.addCounter({
          from, to, duration: ph >= 3 ? 1300 : 1700, ease: 'Sine.easeInOut',
          onUpdate: (tw) => {
            if (!g.active) return;
            const x = tw.getValue();
            const e = this.eyePos();
            g.clear();
            g.lineStyle(14, 0xff1744, 0.35).lineBetween(e.x, e.y, x, FLOOR_Y - 4);
            g.lineStyle(4, 0xffcdd2, 1).lineBetween(e.x, e.y, x, FLOOR_Y - 4);
            g.fillStyle(0xff5252, 0.8).fillEllipse(x, FLOOR_Y - 2, 46, 14);
            g.fillStyle(0xffff8d, 1).fillEllipse(x, FLOOR_Y - 4, 18, 8);
            if (Math.random() < 0.3) this.burst(x, FLOOR_Y - 6, 0xff8a65, 1);
            const p = this.player;
            if (this.fighting() && Math.abs(p.x - x) < 26 && p.body.bottom > FLOOR_Y - 30) this.damagePlayer(2, x);
          },
          onComplete: onEnd,
        });
      };
      const finish = () => {
        g.destroy();
        this.eyes.forEach((e) => e.clearTint());
        this.time.delayedCall(300, done);
      };
      // en la fase 3 vuelve de regreso
      sweep(x0, x1, () => (ph >= 3 && this.fighting() ? this.time.delayedCall(250, () => sweep(x1, x0, finish)) : finish()));
    });
  }

  // Fase 2+: alza los brazos y llueven meteoros (sombras en el suelo avisan dónde caen; cada tercero va hacia ti)
  attackMeteor(done) {
    const ph = this.phase;
    const n = ph >= 3 ? 12 : 8;
    const gap = ph >= 3 ? 230 : 300;
    sfx.roar();
    this.tweens.add({ targets: this.handOff, l: -150, r: -150, duration: 500, ease: 'Sine.easeOut' });
    this.tweens.add({ targets: this.dawn, alpha: 0.12, duration: 400, yoyo: true, hold: n * gap }); // el cielo se enrojece
    this.dawn.setFillStyle(0xff1744);
    for (let i = 0; i < n; i++) {
      this.time.delayedCall(500 + i * gap, () => {
        if (!this.fighting()) return;
        const x = i % 3 === 0 ? Phaser.Math.Clamp(this.player.x + Phaser.Math.Between(-30, 30), 30, W - 30) : Phaser.Math.Between(30, W - 30);
        this.dropMeteor(x);
      });
    }
    this.time.delayedCall(500 + n * gap + 900, () => {
      this.tweens.add({ targets: this.handOff, l: 0, r: 0, duration: 400 });
      this.dawn.setFillStyle(0xffab40);
      done();
    });
  }

  dropMeteor(x) {
    const mark = this.track(this.add.ellipse(x, FLOOR_Y + 2, 80, 20, 0x000000, 0.45).setDepth(-3).setScale(0.3));
    this.tweens.add({ targets: mark, scale: 1, duration: 750 });
    const m = this.track(this.add.image(x + Phaser.Math.Between(-60, 60), -40, 'fireball').setTint(0xa1887f).setScale(1.1).setDepth(6));
    this.tweens.add({ targets: m, angle: 360, duration: 400, repeat: -1 });
    this.tweens.add({
      targets: m, x, y: FLOOR_Y - 16, duration: 750, ease: 'Quad.easeIn',
      onComplete: () => {
        m.destroy();
        mark.destroy();
        if (!this.fighting()) return;
        this.burst(x, FLOOR_Y - 14, 0x8d6e63, 10);
        this.burst(x, FLOOR_Y - 14, 0xff6d00, 5);
        this.cameras.main.shake(100, 0.005);
        sfx.rockBreak();
        const p = this.player;
        if (Math.abs(p.x - x) < 42 && p.body.bottom > FLOOR_Y - 50) this.damagePlayer(1, x);
      },
    });
  }

  // Fase 3: una mano gigante (en primer plano) te persigue con su sombra y aplasta; hay que salir corriendo
  attackSmash(done) {
    const shadow = this.track(this.add.ellipse(this.player.x, FLOOR_Y + 2, 170, 34, 0x000000, 0.5).setDepth(-3));
    const hand = this.track(this.add.image(this.player.x, -170, 'colHand').setScale(1.5).setDepth(8).setFlipY(false));
    sfx.roar();
    this.tweens.add({ targets: this.handOff, r: -200, duration: 400 }); // la mano del titán "sale" hacia nosotros
    const follow = this.time.addEvent({
      delay: 16, repeat: 80, // ~1.3 s siguiéndote (un poco más lenta que tú)
      callback: () => {
        if (!shadow.active) return;
        const dx = this.player.x - shadow.x;
        shadow.x += Math.sign(dx) * Math.min(3.2, Math.abs(dx));
        hand.x = shadow.x;
      },
    });
    this.time.delayedCall(1350, () => {
      follow.remove();
      if (!this.fighting()) return done();
      this.tweens.add({ targets: shadow, alpha: 0.8, duration: 90, yoyo: true, repeat: 2 }); // se fija: ¡corre!
      this.time.delayedCall(450, () => {
        if (!this.fighting()) return done();
        this.tweens.add({
          targets: hand, y: FLOOR_Y - 110, duration: 140, ease: 'Quad.easeIn',
          onComplete: () => {
            if (!this.fighting()) return done();
            this.cameras.main.shake(350, 0.02);
            sfx.thud();
            sfx.crash();
            this.burst(hand.x, FLOOR_Y - 10, 0x6d4c41, 16);
            const p = this.player;
            if (Math.abs(p.x - hand.x) < 95) this.damagePlayer(2, hand.x);
            this.tweens.add({
              targets: [hand, shadow], alpha: 0, delay: 450, duration: 300,
              onComplete: () => {
                hand.destroy();
                shadow.destroy();
              },
            });
            this.tweens.add({ targets: this.handOff, r: 0, duration: 400, delay: 400 });
            this.time.delayedCall(900, done);
          },
        });
      });
    });
  }

  // Se cubre el núcleo con las manos: los disparos rebotan (la onda Q sí lo atraviesa)
  attackGuard(done) {
    this.tweens.add({
      targets: this.handOff, lx: 220, rx: -220, l: 30, r: 30, duration: 350, ease: 'Sine.easeOut',
      onComplete: () => {
        this.guarding = true;
        if (this.phase >= 2) [0, 600].forEach((ms) => this.time.delayedCall(ms + 300, () => this.fighting() && this.launchFireball(Phaser.Math.Clamp(this.player.x, 40, W - 40))));
        this.time.delayedCall(1800, () => {
          this.guarding = false;
          this.tweens.add({ targets: this.handOff, lx: 0, rx: 0, l: 0, r: 0, duration: 350, onComplete: done });
        });
      },
    });
  }

  // ---------- Amigo: te sigue, esquiva los rayos, salta los muros de fuego y lanza tajos de espada ----------
  updateAlly(time, dt) {
    const a = this.ally;
    const p = this.player;
    let tx = p.x + (p.x < W / 2 ? 110 : -110);
    const danger = this.warnCols.find((x) => Math.abs(tx - x) < 50);
    if (danger !== undefined) tx = danger + (tx < danger ? -70 : 70);
    tx = Phaser.Math.Clamp(tx, 40, W - 40);
    const dx = tx - a.x;
    const walking = Math.abs(dx) > 6;
    if (walking) a.x += Math.sign(dx) * Math.min(200 * dt, Math.abs(dx));
    const pre = this.allyArmor ? 'allyBA' : 'allyB';
    if (time < a.atkUntil) a.setTexture(this.allyArmor ? 'allyBAAtk' : 'allyBAtk');
    else if (walking && !a.jumping) a.anims.play(this.allyArmor ? 'allyb-walk-a' : 'allyb-walk', true);
    else {
      a.anims.stop();
      a.setTexture(pre + '0');
    }
    if (time > a.nextAtk) {
      a.nextAtk = time + Phaser.Math.Between(2200, 3000);
      a.anims.stop();
      a.atkUntil = time + 300;
      const img = this.add.image(a.x + 10, a.y - 50, 'slash').setRotation(-Math.PI / 2).setTint(0xffe082).setScale(1.2).setDepth(6);
      this.shots.push({ img, y0: img.y, dmg: 1, crit: false, done: false });
      sfx.slash();
    }
  }

  allyJump() {
    const a = this.ally;
    if (a.jumping || this.state !== 'fight') return;
    a.jumping = true;
    a.anims.stop();
    this.tweens.add({ targets: a, y: FLOOR_Y - 45 - 100, duration: 280, yoyo: true, ease: 'Quad.easeOut', onComplete: () => (a.jumping = false) });
  }

  // ---------- Corazones que caen del cielo (si te falta vida) ----------
  updateHeart(time) {
    const p = this.player;
    if (!this.heart && time > this.nextHeart && this.hp < MAX_HP) {
      this.nextHeart = time + 16000;
      const x = Phaser.Math.Between(60, W - 60);
      const h = this.track(this.add.image(x, -20, 'skyHeart').setDepth(5).setScale(1.3));
      this.tweens.add({ targets: h, y: FLOOR_Y - 16, duration: 2600, ease: 'Sine.easeIn' });
      this.tweens.add({ targets: h, alpha: 0.4, duration: 250, yoyo: true, repeat: -1, delay: 9000 });
      this.time.delayedCall(12000, () => {
        if (this.heart === h) {
          h.destroy();
          this.heart = null;
        }
      });
      this.heart = h;
    }
    const h = this.heart;
    if (h && Math.abs(p.x - h.x) < 34 && Math.abs(p.y - h.y) < 60 && this.hp < MAX_HP) {
      this.hp++;
      this.refreshHud();
      sfx.heal();
      this.burst(h.x, h.y, 0xff8a80, 8);
      h.destroy();
      this.heart = null;
    }
  }

  // ---------- Onda de choque (Q): un rayo que atraviesa la guardia del titán ----------
  updatePower(time) {
    const pressed = Phaser.Input.Keyboard.JustDown(this.keys.Q);
    if (!this.hasShockwave) return;
    if (pressed && time >= this.shockReadyAt) this.castShockwave(time);
    const left = this.shockReadyAt - time;
    if (left > 0) this.powerText.setText(`◎ Onda (Q): ${(left / 1000).toFixed(1)}s`).setColor('#90a4ae');
    else this.powerText.setText('◎ Onda (Q): ¡LISTA!').setColor('#80deea');
  }

  castShockwave(time) {
    this.shockReadyAt = time + SHOCK_COOLDOWN;
    const p = this.player;
    sfx.shockwave();
    this.cameras.main.shake(250, 0.008);
    const ring = this.add.graphics().setDepth(8);
    this.tweens.addCounter({
      from: 0, to: 1, duration: 380,
      onUpdate: (tw) => {
        const v = tw.getValue();
        ring.clear();
        ring.fillStyle(0x4dd0e1, 0.22 * (1 - v)).fillCircle(p.x, p.y, SHOCK_RADIUS * v);
        ring.lineStyle(10 * (1 - v) + 2, 0x80deea, 1 - v).strokeCircle(p.x, p.y, SHOCK_RADIUS * v);
      },
      onComplete: () => ring.destroy(),
    });
    // apaga las llamas cercanas
    this.hazards.forEach((h) => {
      if (Math.abs(h.x - p.x) < SHOCK_RADIUS) h.until = 0;
    });
    // rayo hasta el titán
    const beam = this.add.graphics().setDepth(7);
    beam.lineStyle(16, 0x80deea, 0.5).lineBetween(p.x, p.y - 40, this.colossus.x, CORE_Y);
    beam.lineStyle(5, 0xffffff, 1).lineBetween(p.x, p.y - 40, this.colossus.x, CORE_Y);
    this.tweens.add({ targets: beam, alpha: 0, duration: 400, onComplete: () => beam.destroy() });
    this.burst(this.colossus.x, CORE_Y, 0x80deea, 12);
    this.damageColossus(5);
  }

  // ---------- Daño al jugador ----------
  damagePlayer(dmg, srcX) {
    if (this.invulnerable || this.state !== 'fight') return;
    const p = this.player;
    let rest = dmg;
    if (this.armorHp > 0) {
      const absorbed = Math.min(this.armorHp, rest);
      this.armorHp -= absorbed;
      rest -= absorbed;
      if (this.armorHp === 0) {
        sfx.armorBreak();
        this.burst(p.x, p.y - 20, 0xb0bec5, 12);
        this.toast('¡Se rompió la armadura!', '#90caf9', 1200, 200);
      }
    }
    this.hp -= rest;
    this.refreshHud();
    if (this.hp <= 0) return this.loseStage();
    if (rest === 0) sfx.armorHit();
    else sfx.hurt();
    this.invulnerable = true;
    const dir = Math.sign(p.x - srcX) || 1;
    p.setVelocity(dir * 280, -240);
    this.knockUntil = this.time.now + 250;
    this.tweens.add({ targets: p, alpha: 0.3, duration: 100, yoyo: true, repeat: 5 });
    this.time.delayedCall(1200, () => {
      this.invulnerable = false;
      p.setAlpha(1);
    });
  }

  clearAttacks() {
    [...this.fx].forEach((o) => o.destroy());
    this.hazards.forEach((h) => h.img.destroy());
    this.hazards = [];
    this.warnCols = [];
    this.shots.forEach((s) => s.img.destroy());
    this.shots = [];
    if (this.heart) this.heart.destroy();
    this.heart = null;
  }

  stopActors() {
    this.player.setVelocity(0, 0);
    this.player.anims.stop();
    this.ally.anims.stop();
  }

  loseStage() {
    this.state = 'lost';
    this.clearAttacks();
    this.stopActors();
    sfx.stopMusic();
    sfx.lose();
    this.player.setTint(0xff5252).setAlpha(1);
    this.head.setTexture('colHeadOpen');
    this.banner('GAME OVER', '#ff8a80', 'El titán ganó esta vez...\nPulsa R para reintentar\nT para volver al menú');
  }

  // ---------- Victoria: el titán se derrumba, amanece y el mundo está a salvo ----------
  killColossus() {
    this.state = 'ending';
    this.clearAttacks();
    this.stopActors();
    this.player.setTexture('kidB0' + (this.armorHp > 0 ? 'A' : ''));
    this.bossUi.forEach((o) => o.setVisible(false));
    sfx.stopMusic();
    sfx.bossDie();
    this.head.setTexture('colHeadOpen');
    this.colParts.forEach((o) => o.setTint(0xff8a80));
    this.cameras.main.shake(3000, 0.012);
    this.core.destroy();
    for (let i = 0; i < 8; i++) {
      this.time.delayedCall(i * 300, () => {
        this.burst(this.colossus.x + Phaser.Math.Between(-200, 200), Phaser.Math.Between(120, 400), Phaser.Math.RND.pick([0xd500f9, 0x6a1b9a, 0xff6d00]), 16);
        sfx.thud();
      });
    }
    this.tweens.add({ targets: this.eyes, alpha: 0, duration: 1500 });
    this.tweens.add({ targets: this.colossus, y: COL_Y + 520, duration: 3200, delay: 600, ease: 'Sine.easeIn' });
    this.tweens.killTweensOf(this.dawn); // pudo morir durante la lluvia de meteoros (cielo rojo)
    this.dawn.setFillStyle(0xffab40).setAlpha(0);
    this.tweens.add({ targets: this.dawn, alpha: 0.4, duration: 4000, delay: 1500 });
    this.time.delayedCall(4200, () => {
      sfx.win();
      this.playDialog(
        [
          ['Gaspar', '¡Lo logramos! ¡El titán cayó!'],
          ['Amigo', '¡Mira, está amaneciendo! El mundo está a salvo.'],
        ],
        () => this.winStage()
      );
    });
  }

  winStage() {
    this.state = 'won';
    const secs = Math.round((this.time.now - this.t0) / 1000);
    const mm = String(Math.floor(secs / 60)).padStart(2, '0');
    const ss = String(secs % 60).padStart(2, '0');
    const footer = this.mode === 'full' ? 'R volver a empezar · T menú' : 'R repetir la etapa · T volver al menú';
    const title = this.mode === 'full' ? '¡SALVASTE EL MUNDO!\n¡JUEGO COMPLETADO!' : '¡SALVASTE EL MUNDO!';
    this.banner(title, '#ffee58', `Tiempo: ${mm}:${ss}\n\n${footer}`);
  }
}

window.__game = new Phaser.Game({ // expuesto para poder depurar desde la consola del navegador
  type: Phaser.AUTO,
  width: W,
  height: H,
  backgroundColor: '#0b1026',
  physics: { default: 'arcade', arcade: { gravity: { y: 1200 } } },
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  scene: [BootScene, TitleScene, GameScene, FinalScene],
});
