// Genera todos los gráficos del juego por código (sin archivos de imagen).
// Cuando tengas arte propio, se puede sustituir cargando imágenes en lugar de llamar a esto.

function buildTextures(scene) {
  const g = scene.make.graphics({ x: 0, y: 0, add: false });
  const gen = (key, w, h, draw) => {
    g.clear();
    draw(g);
    g.generateTexture(key, w, h);
  };
  const TAU = Math.PI * 2;

  // ---------- Niño superhéroe (52x64) ----------
  // Mira a la derecha; la mano mágica queda en (43.5, 31.5+dy). Una textura por pose:
  //   kidI0-3 / kidIB = reposo (respira; IB = parpadeo), kidW0-3 = caminata, kidJump, kidCast = lanzando magia.
  const drawKid = (g, o) => {
    const { dy = 0, cape = 0, lift = 0, l1 = 0, l2 = 0, up1 = 0, up2 = 0, arm = 0, glow = 4, blink = false, cast = false, armor = false } = o;
    const Y = (v) => v + dy; // la parte de arriba sube/baja al respirar; los pies no se mueven

    // --- capa (detrás de todo): ondea con `cape` y se levanta con `lift` ---
    const cp = [
      { x: 19, y: Y(26) }, { x: 28, y: Y(26) },
      { x: 26 + cape * 0.2, y: 54 - lift }, { x: 20 + cape * 0.5, y: 59 - lift },
      { x: 14 + cape * 0.8, y: 55 - lift }, { x: 8 + cape, y: 60 - lift },
      { x: 5 + cape, y: 52 - lift },
    ];
    g.fillStyle(0xd32f2f).fillPoints(cp, true);
    g.fillStyle(0xa31515).fillPoints([{ x: 19, y: Y(26) }, { x: 23, y: Y(26) }, { x: 17 + cape * 0.6, y: 56 - lift }, { x: 11 + cape * 0.8, y: 54 - lift }], true);
    g.lineStyle(1, 0xef5350).strokePoints(cp.slice(2), false);

    // --- brazo de atrás (puño) ---
    g.fillStyle(0x1565c0).fillRect(19 + arm, Y(28), 5, 10);
    g.fillStyle(0xffd600).fillRect(19 + arm, Y(36), 5, 2);
    g.fillStyle(0xffcc99).fillCircle(21.5 + arm, Y(40), 2.6);

    // --- piernas y botas con puño dorado ---
    const leg = (x, up, dark) => {
      g.fillStyle(dark ? 0x0d47a1 : 0x1565c0).fillRect(x, 45, 7, 14 - up);
      g.fillStyle(0x0b3a8a).fillRect(x + 5, 45, 2, 14 - up);
      const by = 57 - up;
      g.fillStyle(0xffd600).fillRect(x - 1, by, 9, 2);
      g.fillStyle(dark ? 0x1565c0 : 0x1e88e5).fillRect(x - 1, by + 2, 11, 5);
      g.fillStyle(0x263238).fillRect(x - 1, by + 6, 11, 1);
      if (armor) {
        g.fillStyle(0x90a4ae).fillRect(x, 49, 7, Math.max(2, 8 - up));
        g.fillStyle(0xffd600).fillRect(x, 49, 7, 1.5);
        g.fillStyle(0xeceff1).fillCircle(x + 3.5, 47, 3);
        g.fillStyle(0x607d8b).fillRect(x - 1, by + 2, 11, 5);
        g.fillStyle(0x263238).fillRect(x - 1, by + 6, 11, 1);
      }
    };
    leg(17 + l1, up1, true);
    leg(27 + l2, up2, false);

    // --- torso, emblema de escudo, cinturón y cuello ---
    g.fillStyle(0x1565c0).fillRoundedRect(16, Y(25), 20, 22, 4);
    g.fillStyle(0x1e88e5).fillRoundedRect(18, Y(25), 15, 21, 4);
    g.fillStyle(0xffd600).fillPoints([{ x: 21, y: Y(28) }, { x: 31, y: Y(28) }, { x: 31, y: Y(35) }, { x: 26, y: Y(40) }, { x: 21, y: Y(35) }], true);
    g.fillStyle(0xd32f2f).fillPoints([{ x: 23, y: Y(30) }, { x: 29, y: Y(30) }, { x: 29, y: Y(34) }, { x: 26, y: Y(37) }, { x: 23, y: Y(34) }], true);
    g.lineStyle(1.5, 0xfff176);
    g.beginPath();
    g.moveTo(28, Y(31)); g.lineTo(24.5, Y(32)); g.lineTo(27.5, Y(34)); g.lineTo(24, Y(35.5));
    g.strokePath();
    g.fillStyle(0xffd600).fillRect(16, Y(42), 20, 4);
    g.fillStyle(0xfff59d).fillRect(24, Y(42), 4, 4);
    g.fillStyle(0xd32f2f).fillRect(20, Y(23), 12, 3);
    g.fillStyle(0xffd600).fillCircle(19, Y(26), 2);
    if (armor) {
      g.fillStyle(0xb0bec5).fillRoundedRect(16, Y(25), 20, 17, 3);
      g.fillStyle(0x90a4ae).fillRect(28, Y(25), 8, 17);
      g.fillStyle(0xeceff1).fillRect(18, Y(26), 3, 13);
      g.lineStyle(1.2, 0xffd600).strokeRoundedRect(16, Y(25), 20, 17, 3);
      g.fillStyle(0xffd600).fillPoints([{ x: 22, y: Y(29) }, { x: 30, y: Y(29) }, { x: 30, y: Y(35) }, { x: 26, y: Y(39) }, { x: 22, y: Y(35) }], true);
      g.fillStyle(0xd32f2f).fillPoints([{ x: 24, y: Y(31) }, { x: 28, y: Y(31) }, { x: 28, y: Y(34) }, { x: 26, y: Y(36.5) }, { x: 24, y: Y(34) }], true);
      g.fillStyle(0x90a4ae).fillRect(16, Y(42), 20, 5);
      g.fillStyle(0xffd600).fillRect(16, Y(42), 20, 1.5);
      g.fillRect(20, Y(44.5), 2, 2).fillRect(30, Y(44.5), 2, 2);
    }

    // --- brazo de adelante extendido con puño dorado y mano mágica ---
    g.fillStyle(0x1e88e5).fillRect(30, Y(28), 6, 6);
    g.fillStyle(0xffd600).fillRect(36, Y(28), 3, 6);
    g.fillStyle(0xffcc99).fillRect(39, Y(29.5), 5, 4);
    if (cast) {
      g.fillStyle(0xffcc99);
      g.fillRect(43, Y(27.5), 3, 1.6);
      g.fillRect(43, Y(34), 3, 1.6);
    }
    const gy = Y(31.5);
    g.fillStyle(0x4dd0e1, 0.3).fillCircle(43.5, gy, glow * 1.7);
    g.fillStyle(0x80deea, 0.6).fillCircle(43.5, gy, glow * 1.25);
    g.fillStyle(0x80deea, 0.95).fillCircle(43.5, gy, glow * 0.85);
    g.fillStyle(0xffffff).fillCircle(43.5, gy, glow * 0.45);
    if (cast) {
      g.fillStyle(0xffffff);
      g.fillRect(48, gy - 7, 1.5, 1.5);
      g.fillRect(49, gy + 5, 1.5, 1.5);
      g.fillRect(36, gy - 9, 1.5, 1.5);
    }

    if (armor) {
      g.fillStyle(0xb0bec5).fillRect(31, Y(28.5), 5, 5);
      g.fillStyle(0xb0bec5).fillCircle(32, Y(28), 5);
      g.lineStyle(1.2, 0xffd600).strokeCircle(32, Y(28), 5);
      g.fillStyle(0xeceff1).fillCircle(30.5, Y(26.5), 1.6);
      g.fillStyle(0x90a4ae).fillCircle(19, Y(28), 4.5);
      g.lineStyle(1, 0xffd600).strokeCircle(19, Y(28), 4.5);
    }

    // --- cabeza: cuello, oreja, pelo con mechones, cejas, ojo, sonrisa ---
    g.fillStyle(0xe0a87c).fillRect(24, Y(21), 5, 4);
    g.fillStyle(0x4e342e).fillCircle(25, Y(11), 9);
    g.fillStyle(0xffcc99).fillCircle(27, Y(16), 8);
    g.fillStyle(0xe8b48a).fillCircle(20.5, Y(16.5), 2);
    g.fillStyle(0x4e342e);
    g.fillTriangle(24, Y(5), 34, Y(7), 30, Y(11));
    g.fillTriangle(20, Y(6), 27, Y(2), 28, Y(8));
    g.fillTriangle(17, Y(10), 22, Y(5), 22, Y(16));
    g.fillStyle(0x6d4c41).fillTriangle(25, Y(4), 31, Y(6), 28, Y(8));
    g.lineStyle(1.5, 0x3e2723).lineBetween(28, Y(12), 33, Y(11.2));
    if (!blink) {
      g.fillStyle(0xffffff).fillEllipse(31, Y(15), 4.5, 5.2);
      g.fillStyle(0x1e88e5).fillCircle(32, Y(15.3), 1.9);
      g.fillStyle(0x000000).fillCircle(32.2, Y(15.3), 1);
      g.fillStyle(0xffffff).fillCircle(32.8, Y(14.5), 0.6);
    } else {
      g.lineStyle(1.3, 0x3e2723).lineBetween(29.5, Y(15.5), 33, Y(15.5));
    }
    g.fillStyle(0xe8a87c).fillCircle(34, Y(17.3), 1);
    g.fillStyle(0xff8a80, 0.35).fillCircle(29.5, Y(18.2), 1.8);
    g.lineStyle(1, 0x8d4a3a);
    g.lineBetween(29, Y(20.3), 31, Y(20.8));
    g.lineBetween(31, Y(20.8), 33.2, Y(19.6));
    if (armor) {
      g.fillStyle(0xd32f2f).fillPoints([{ x: 19, y: Y(4) }, { x: 25, y: Y(2.5) }, { x: 21, y: Y(0.5) }, { x: 13, y: Y(3) }, { x: 14, y: Y(7) }], true);
      const helmet = [{ x: 16, y: Y(14) }, { x: 17, y: Y(8) }, { x: 22, y: Y(3.5) }, { x: 29, y: Y(2.5) }, { x: 35, y: Y(6) }, { x: 36, y: Y(12) }, { x: 33, y: Y(11) }, { x: 24, y: Y(10) }, { x: 18, y: Y(13) }];
      g.fillStyle(0xb0bec5).fillPoints(helmet, true);
      g.fillStyle(0xeceff1).fillPoints([{ x: 20, y: Y(5.5) }, { x: 29, y: Y(3.5) }, { x: 33, y: Y(6.5) }, { x: 24, y: Y(6) }], true);
      g.lineStyle(1.2, 0x546e7a).strokePoints(helmet, true);
      g.fillStyle(0xffd600).fillRect(30, Y(9), 5, 1.6);
    }
  };

  const kidPoses = {
    kidI0: { dy: 0, cape: 0, glow: 3.5 },
    kidI1: { dy: 0, cape: 1, glow: 4 },
    kidI2: { dy: 1, cape: 2, glow: 4.5 },
    kidI3: { dy: 1, cape: 1, glow: 4 },
    kidIB: { dy: 0, cape: 0, glow: 3.5, blink: true },
    kidW0: { dy: 1, l1: -5, l2: 5, arm: 2, cape: -3, lift: 2 },
    kidW1: { dy: 0, l1: -1, l2: 1, up2: 4, arm: 0, cape: -4, lift: 3 },
    kidW2: { dy: 1, l1: 5, l2: -5, arm: -2, cape: -2, lift: 1 },
    kidW3: { dy: 0, l1: 1, l2: -1, up1: 4, arm: 0, cape: -4, lift: 3 },
    kidJump: { l1: -3, l2: 4, up1: 5, up2: 2, arm: -3, cape: -4, lift: 8, glow: 5 },
    kidCast: { l1: -4, l2: 4, arm: -3, cape: -4, lift: 3, glow: 5.2, cast: true },
    kidFall: { l1: -2, l2: 3, up1: 3, up2: 5, arm: -3, cape: -4, lift: 12, glow: 5 }, // cayendo del cielo
  };
  Object.entries(kidPoses).forEach(([key, pose]) => {
    gen(key, 52, 64, (gg) => drawKid(gg, pose));
    gen(key + 'A', 52, 64, (gg) => drawKid(gg, { ...pose, armor: true })); // misma pose con armadura puesta
  });

  // ---------- Zombi (44x64) ----------
  // Mira a la izquierda (hacia donde camina al principio).
  const drawZombie = (g, f, pal) => {
    const dy = [0, 1, 0][f]; // la parte de arriba se balancea al andar
    const l1 = [0, -4, 4][f];
    const l2 = [0, 4, -4][f];
    const arm = [0, -2, 2][f];
    const Y = (v) => v + dy;
    const BLOOD = 0x8e0000;
    const BONE = 0xe8e4d0;
    const INK = 0x1b1b1b;

    // --- brazo de atrás (más oscuro, con garras) ---
    g.fillStyle(pal.dark).fillRect(3, Y(36) - arm, 16, 4);
    g.fillRect(0, Y(35) - arm, 4, 1.6);
    g.fillRect(0, Y(38) - arm, 4, 1.6);

    // --- piernas: pantalón roto, espinilla al aire, un zapato y un pie descalzo con hueso ---
    const leg = (x, shoe) => {
      g.fillStyle(pal.pants).fillRect(x, 44, 7, 10);
      g.fillTriangle(x, 54, x + 3, 54, x + 1.5, 57.5);
      g.fillTriangle(x + 4, 54, x + 7, 54, x + 5.5, 58.5);
      g.fillStyle(pal.skin).fillRect(x, 55, 7, 5);
      g.fillStyle(0x000000, 0.18).fillRect(x + 5, 44, 2, 16);
      if (shoe) {
        g.fillStyle(0x2b2b2b).fillRect(x - 2, 59, 10, 5);
        g.fillStyle(0x4a4a4a).fillRect(x - 2, 59, 10, 1.5);
      } else {
        g.fillStyle(pal.dark).fillRect(x - 2, 60, 9, 4);
        g.fillStyle(BONE).fillRect(x + 2, 55, 2, 4);
        g.fillStyle(INK).fillRect(x - 1, 62, 1, 2).fillRect(x + 2, 62, 1, 2);
      }
    };
    leg(14 + l1, true);
    leg(24 + l2, false);

    // --- torso: camisa rasgada, costillas a la vista, sangre ---
    g.fillStyle(pal.shirt).fillRoundedRect(12, Y(24), 21, 22, 3);
    g.fillStyle(0x000000, 0.2).fillRect(27, Y(24), 6, 22);
    g.fillStyle(pal.shirt);
    g.fillTriangle(12, Y(46), 17, Y(46), 14, Y(52));
    g.fillTriangle(19, Y(46), 24, Y(46), 22, Y(53));
    g.fillTriangle(26, Y(46), 32, Y(46), 29, Y(51));
    g.fillStyle(pal.skin).fillRoundedRect(17, Y(29), 9, 10, 2);
    g.lineStyle(1.2, BONE);
    g.lineBetween(18, Y(31), 25, Y(31));
    g.lineBetween(18, Y(33.5), 25, Y(33.5));
    g.lineBetween(18, Y(36), 25, Y(36));
    g.fillStyle(BLOOD, 0.85).fillCircle(26, Y(35), 2.2);
    g.fillRect(25, Y(35), 1.5, 7);
    g.fillStyle(BLOOD, 0.6).fillCircle(15, Y(40), 2);

    // --- brazo de adelante estirado: manga rota, mordisco, puntadas y garras ---
    g.fillStyle(pal.skin).fillRect(0, Y(28) + arm, 13, 5);
    g.fillStyle(pal.dark).fillRect(0, Y(32) + arm, 13, 1.5);
    g.fillStyle(pal.shirt).fillRect(12, Y(27), 6, 7);
    g.fillTriangle(12, Y(34), 15, Y(34), 12.5, Y(37));
    g.fillStyle(BLOOD).fillCircle(8, Y(30.5) + arm, 2);
    g.lineStyle(1, INK);
    g.lineBetween(3, Y(28) + arm, 3, Y(33) + arm);
    g.lineBetween(5.5, Y(28) + arm, 5.5, Y(33) + arm);
    g.fillStyle(0xdcedc8);
    g.fillRect(0, Y(28) + arm, 3, 1.6);
    g.fillRect(0, Y(30.2) + arm, 4, 1.6);
    g.fillRect(0, Y(32.4) + arm, 3, 1.6);

    // --- cuello y cabeza ---
    g.fillStyle(pal.dark).fillRect(19, Y(22), 6, 3);
    g.fillStyle(pal.skin).fillCircle(21, Y(15), 9.5);
    g.fillStyle(0x000000, 0.12).fillCircle(25, Y(17), 6.5);
    g.fillStyle(pal.dark, 0.6).fillEllipse(15.5, Y(19.5), 4, 3); // mejilla hundida
    // calavera al descubierto + sangre
    g.fillStyle(BONE).fillCircle(25, Y(9), 3.2);
    g.lineStyle(0.8, 0x9e9a85).lineBetween(23.5, Y(8), 26, Y(11));
    g.fillStyle(BLOOD).fillCircle(23, Y(11.5), 1.5);
    // pelo ralo y puntadas en la frente
    g.fillStyle(0x263238);
    g.fillRect(13, Y(5), 4, 3);
    g.fillRect(17.5, Y(4), 3, 3);
    g.fillRect(28, Y(10), 3, 4);
    g.lineStyle(1, INK).lineBetween(14, Y(8.5), 19, Y(9.5));
    g.lineBetween(15.5, Y(7.5), 15.5, Y(10.5));
    g.lineBetween(17.5, Y(8), 17.5, Y(11));
    // ojos desparejados: uno enorme inyectado, otro hundido que brilla
    g.fillStyle(pal.dark, 0.7).fillEllipse(15.5, Y(16.6), 6.4, 2);
    g.fillStyle(0xffffff).fillCircle(15.5, Y(13.8), 3.4);
    g.fillStyle(pal.eye).fillCircle(14.6, Y(13.8), 1.9);
    g.fillStyle(INK).fillCircle(14.3, Y(13.8), 0.8);
    g.lineStyle(0.8, 0xd32f2f);
    g.lineBetween(12.7, Y(11.8), 14.5, Y(13));
    g.lineBetween(18.3, Y(12), 16.8, Y(13.2));
    g.fillStyle(INK).fillCircle(22.5, Y(13.2), 2.6);
    g.fillStyle(pal.eye, 0.9).fillCircle(21.9, Y(13.2), 1);
    g.lineStyle(1.6, INK).lineBetween(11.5, Y(10.5), 18.5, Y(11.8)); // ceja furiosa
    // nariz comida y boca abierta con dientes
    g.fillStyle(INK).fillCircle(11.8, Y(17.2), 0.9);
    g.fillStyle(0x3e2723).fillRect(11, Y(20), 9, 3.8);
    g.fillStyle(BONE);
    g.fillRect(11.5, Y(20), 1.6, 1.6);
    g.fillRect(14, Y(20), 1.6, 2);
    g.fillRect(16.8, Y(20), 1.6, 1.5);
    g.fillRect(12.8, Y(22.2), 1.6, 1.5);
    g.fillRect(15.6, Y(22), 1.6, 1.7);
    g.fillStyle(BLOOD).fillRect(12, Y(23.6), 1.4, 3.4);

    if (pal.plant) {
      const LEAF = 0x43a047;
      const LEAF2 = 0x2e7d32;
      const VINE = 0x33691e;
      // hojas (y una flor) que brotan de la cabeza
      g.fillStyle(LEAF).fillTriangle(13, Y(8), 17, Y(1.5), 21, Y(7));
      g.fillStyle(LEAF2).fillTriangle(19, Y(6.5), 25, Y(0.5), 27, Y(7.5));
      g.fillStyle(LEAF).fillTriangle(25, Y(8), 31, Y(3), 30, Y(10));
      g.fillStyle(0xff7043).fillCircle(22, Y(3.5), 2);
      // enredaderas enrolladas en brazo, torso y piernas, con hojitas y musgo
      g.lineStyle(2, VINE);
      g.beginPath();
      g.moveTo(1, Y(29) + arm); g.lineTo(5, Y(33) + arm); g.lineTo(9, Y(28) + arm); g.lineTo(13, Y(32) + arm);
      g.strokePath();
      g.beginPath();
      g.moveTo(12, Y(26)); g.lineTo(19, Y(33)); g.lineTo(25, Y(40)); g.lineTo(32, Y(46));
      g.strokePath();
      g.beginPath();
      g.moveTo(14, Y(42)); g.lineTo(22, Y(38)); g.lineTo(31, Y(41));
      g.strokePath();
      g.lineBetween(14 + l1, 47, 21 + l1, 52);
      g.lineBetween(24 + l2, 49, 31 + l2, 55);
      g.fillStyle(LEAF);
      g.fillTriangle(5, Y(33) + arm, 8, Y(36) + arm, 3, Y(37) + arm);
      g.fillTriangle(19, Y(33), 23, Y(31), 22, Y(36));
      g.fillTriangle(25, Y(40), 29, Y(38), 28, Y(43));
      g.fillStyle(0x558b2f, 0.8).fillCircle(26, Y(26), 3).fillCircle(15, Y(45), 3);
    }
    if (pal.ice) {
      // cristales de hielo en los hombros
      g.fillStyle(0xb3e5fc);
      g.fillTriangle(9, Y(30), 11, Y(20), 14, Y(29));
      g.fillTriangle(31, Y(28), 34, Y(19), 36, Y(30));
      g.fillStyle(0xe1f5fe).fillTriangle(10, Y(29), 11, Y(23), 12.5, Y(29));
    }
    if (pal.horns) {
      g.fillStyle(0xeceff1);
      g.fillTriangle(13, Y(9), 9, Y(0), 17, Y(5));
      g.fillTriangle(29, Y(9), 33, Y(0), 25, Y(5));
    }
  };

  const normalPal = { skin: 0x7cb342, dark: 0x558b2f, shirt: 0x6d4c41, pants: 0x4a4a3a, eye: 0xff1744 };
  const brutePal = { skin: 0xe53935, dark: 0xb71c1c, shirt: 0x263238, pants: 0x212121, eye: 0xffea00 };
  const plantPal = { skin: 0x7a9a55, dark: 0x4a6a35, shirt: 0x556b2f, pants: 0x3b4a2a, eye: 0xffee58, plant: true };
  const plantBrutePal = { skin: 0xe53935, dark: 0xb71c1c, shirt: 0x2e4a2a, pants: 0x1f2d1f, eye: 0x80d8ff, plant: true, ice: true };
  const bossPal = { skin: 0x7b1fa2, dark: 0x4a148c, shirt: 0x212121, pants: 0x311b92, eye: 0x00e5ff, horns: true };
  for (let f = 0; f < 3; f++) {
    gen('zombie' + f, 44, 64, (gg) => drawZombie(gg, f, normalPal));
    gen('brute' + f, 44, 64, (gg) => drawZombie(gg, f, brutePal)); // zombi grande rojo (se escala en el juego)
    gen('boss' + f, 44, 64, (gg) => drawZombie(gg, f, bossPal)); // jefe (se escala x3 en el juego)
    gen('pzombie' + f, 44, 64, (gg) => drawZombie(gg, f, plantPal)); // etapa 3: zombi con hojas y enredaderas
    gen('pbrute' + f, 44, 64, (gg) => drawZombie(gg, f, plantBrutePal)); // etapa 3: zombi rojo que congela
  }

  // ---------- Proyectil mágico (28x16) ----------
  gen('bolt', 28, 16, (gg) => {
    gg.fillStyle(0x00bcd4, 0.4).fillEllipse(14, 8, 28, 16);
    gg.fillStyle(0x80deea).fillEllipse(14, 8, 18, 10);
    gg.fillStyle(0xffffff).fillEllipse(17, 8, 10, 5);
  });

  // ---------- Portal de meta (80x120) ----------
  gen('portal', 80, 120, (gg) => {
    gg.fillStyle(0x7e57c2, 0.35).fillEllipse(40, 60, 80, 120);
    gg.fillStyle(0xb388ff, 0.6).fillEllipse(40, 60, 60, 100);
    gg.fillStyle(0xe1bee7, 0.9).fillEllipse(40, 60, 36, 76);
    gg.fillStyle(0xffffff, 0.9).fillEllipse(40, 60, 14, 50);
  });

  // ---------- Cielo nocturno (800x600) ----------
  gen('sky', 800, 600, (gg) => {
    gg.fillGradientStyle(0x0b1026, 0x0b1026, 0x6a3f5e, 0x6a3f5e, 1);
    gg.fillRect(0, 0, 800, 600);
    gg.fillStyle(0xffffff, 0.8);
    for (let i = 0; i < 60; i++) {
      gg.fillRect(Phaser.Math.Between(0, 800), Phaser.Math.Between(0, 300), 2, 2);
    }
    gg.fillStyle(0xfff3c4, 0.95).fillCircle(620, 90, 36);
    gg.fillStyle(0x0b1026, 0.12).fillCircle(610, 82, 10).fillCircle(632, 100, 7);
  });

  // ---------- Montañas lejanas y medias (tileables, 1024 de ancho) ----------
  const ridge = (key, h, color, fn) =>
    gen(key, 1024, h, (gg) => {
      gg.fillStyle(color);
      const pts = [{ x: 0, y: h }];
      for (let x = 0; x <= 1024; x += 8) pts.push({ x, y: fn(x) });
      pts.push({ x: 1024, y: h });
      gg.fillPoints(pts, true);
    });
  ridge('mtnFar', 300, 0x2a2740, (x) =>
    150 + 50 * Math.sin((TAU * 2 * x) / 1024) + 30 * Math.sin((TAU * 5 * x) / 1024 + 1) + 12 * Math.sin((TAU * 11 * x) / 1024));
  ridge('mtnMid', 260, 0x3f3552, (x) =>
    130 - 80 * (1 - Math.abs(Math.sin((TAU * 3 * x) / 1024))) + 14 * Math.sin((TAU * 9 * x) / 1024) + 40);

  // ================= Etapa 2: bosque de día =================
  gen('skyDay', 800, 600, (gg) => {
    gg.fillGradientStyle(0x3fa9f5, 0x3fa9f5, 0xe1f5fe, 0xe1f5fe, 1);
    gg.fillRect(0, 0, 800, 600);
    gg.fillStyle(0xfff59d, 0.25).fillCircle(150, 110, 70);
    gg.fillStyle(0xfff59d, 0.45).fillCircle(150, 110, 52);
    gg.fillStyle(0xfffde7).fillCircle(150, 110, 38);
  });
  gen('cloud0', 140, 56, (gg) => {
    gg.fillStyle(0xffffff, 0.95).fillEllipse(70, 36, 130, 32).fillEllipse(45, 26, 60, 34).fillEllipse(88, 22, 70, 38);
    gg.fillStyle(0xe3f2fd, 0.9).fillEllipse(70, 44, 120, 12);
  });
  gen('cloud1', 100, 40, (gg) => {
    gg.fillStyle(0xffffff, 0.95).fillEllipse(50, 26, 92, 22).fillEllipse(34, 18, 44, 24).fillEllipse(62, 15, 46, 26);
    gg.fillStyle(0xe3f2fd, 0.9).fillEllipse(50, 31, 84, 9);
  });
  ridge('hillsFar', 300, 0x8bc5a5, (x) =>
    160 + 40 * Math.sin((TAU * 2 * x) / 1024) + 22 * Math.sin((TAU * 5 * x) / 1024 + 2) + 8 * Math.sin((TAU * 12 * x) / 1024));
  // pinos de fondo; centros a 64 px, ancho <56 px: no se cortan en el borde y el tile es continuo
  gen('treesMid', 1024, 260, (gg) => {
    gg.fillStyle(0x2e7d32).fillRect(0, 228, 1024, 32);
    for (let i = 0; i < 16; i++) {
      const cx = 32 + i * 64;
      const h = 90 + ((i * 37) % 5) * 22;
      const base = 235;
      gg.fillStyle(0x4e342e).fillRect(cx - 3, base - 20, 6, 26);
      for (let k = 0; k < 3; k++) {
        const w = 52 - k * 12;
        const y0 = base - 14 - k * (h / 3.2);
        gg.fillStyle(i % 2 ? 0x1b5e20 : 0x2e7d32).fillTriangle(cx - w / 2, y0, cx + w / 2, y0, cx, y0 - h / 2.2);
      }
    }
  });
  gen('grass', 128, 80, (gg) => {
    gg.fillStyle(0x6d4c2f).fillRect(0, 0, 128, 80);
    gg.fillStyle(0x43a047).fillRect(0, 0, 128, 10);
    gg.fillStyle(0x66bb6a).fillRect(0, 0, 128, 4);
    gg.fillStyle(0x43a047);
    for (let x = 0; x < 128; x += 8) gg.fillTriangle(x, 10, x + 6, 10, x + 3, 16);
    gg.fillStyle(0x5a3e26);
    for (let i = 0; i < 8; i++) gg.fillRoundedRect(8 + ((i * 53) % 100), 20 + ((i * 29) % 48), 14 + (i % 3) * 5, 8, 3);
    gg.fillStyle(0x7a5a3a);
    for (let i = 0; i < 6; i++) gg.fillRect(4 + ((i * 41) % 116), 18 + ((i * 17) % 52), 5, 3);
  });
  gen('tree0', 90, 230, (gg) => {
    gg.fillStyle(0x5d4037).fillRect(38, 100, 16, 130);
    gg.fillStyle(0x4e342e).fillRect(46, 100, 8, 130);
    gg.fillStyle(0x3e2723).fillRect(41, 120, 2, 40).fillRect(48, 150, 2, 36);
    gg.fillStyle(0x2e7d32).fillCircle(45, 72, 44).fillCircle(20, 98, 28).fillCircle(70, 98, 28);
    gg.fillStyle(0x43a047).fillCircle(40, 56, 28).fillCircle(64, 84, 18).fillCircle(24, 90, 15);
    gg.fillStyle(0x66bb6a, 0.8).fillCircle(34, 46, 12).fillCircle(58, 62, 8);
  });
  gen('tree1', 70, 200, (gg) => {
    gg.fillStyle(0x5d4037).fillRect(30, 150, 10, 50);
    for (let k = 0; k < 4; k++) {
      const y0 = 160 - k * 38;
      const w = 66 - k * 12;
      gg.fillStyle(k % 2 ? 0x2e7d32 : 0x1b5e20).fillTriangle(35 - w / 2, y0, 35 + w / 2, y0, 35, y0 - 56);
    }
    gg.fillStyle(0x66bb6a, 0.5).fillTriangle(35, 2, 28, 40, 35, 40);
  });
  gen('bush0', 60, 36, (gg) => {
    gg.fillStyle(0x2e7d32).fillCircle(16, 24, 14).fillCircle(32, 18, 17).fillCircle(46, 24, 13).fillRect(8, 24, 44, 12);
    gg.fillStyle(0x43a047).fillCircle(26, 14, 9).fillCircle(40, 18, 8);
    gg.fillStyle(0xef5350).fillCircle(14, 22, 2).fillCircle(36, 26, 2).fillCircle(48, 20, 2);
  });
  gen('bush1', 44, 28, (gg) => {
    gg.fillStyle(0x388e3c).fillCircle(12, 18, 10).fillCircle(24, 12, 12).fillCircle(34, 18, 9).fillRect(4, 18, 36, 10);
    gg.fillStyle(0xfff176).fillCircle(10, 16, 2).fillCircle(26, 10, 2).fillCircle(35, 17, 2);
  });
  // troncos que se rompen o se saltan (mismas medidas que las rocas)
  [
    { key: 'stump0', w: 58, h: 44 },
    { key: 'stump1', w: 48, h: 58 },
  ].forEach(({ key, w, h }) =>
    gen(key, w, h, (gg) => {
      const top = h > 50 ? 8 : 9;
      gg.fillStyle(0x6d4c41).fillPoints([{ x: 2, y: h }, { x: 8, y: h - 10 }, { x: 8, y: top + 4 }, { x: w - 8, y: top + 4 }, { x: w - 8, y: h - 10 }, { x: w - 2, y: h }], true);
      gg.fillStyle(0x8d6e63).fillRect(10, top + 4, w - 20, h - top - 8);
      gg.fillStyle(0x5d4037).fillRect(14, top + 8, 2, h - top - 16).fillRect(w - 18, top + 6, 2, h - top - 14);
      gg.fillStyle(0xd7b98e).fillEllipse(w / 2, top + 4, w - 12, 14);
      gg.lineStyle(1, 0x9e7b50).strokeEllipse(w / 2, top + 4, w - 22, 9);
      gg.strokeEllipse(w / 2, top + 4, w - 36, 4);
      gg.lineStyle(1.5, 0x3e2723).strokeEllipse(w / 2, top + 4, w - 12, 14);
    })
  );

  // ---------- Lobo mutante (100x64, mira a la izquierda; se escala x2.6) ----------
  const drawWolf = (g, o) => {
    const { f = 1, howl = false } = o;
    const FUR = 0x5d5470;
    const DARK = 0x3e3750;
    const LIGHT = 0x7d7491;
    const BONE = 0xeceff1;
    const GLOW = 0x76ff03;
    const dy = [0, -2, 0][f];
    const front = howl ? 0 : [-8, 0, 8][f];
    const rear = howl ? 0 : [8, 0, -8][f];
    const Y = (v) => v + dy;

    // patas: las lejanas más oscuras, con garras
    const leg = (x, col) => {
      g.fillStyle(col).fillRect(x, Y(44), 8, 16 - dy);
      g.fillStyle(DARK).fillRect(x - 2, 60, 12, 4);
      g.fillStyle(BONE).fillRect(x - 2, 62, 2, 2).fillRect(x + 2, 62, 2, 2).fillRect(x + 6, 62, 2, 2);
    };
    leg(42 + front, DARK);
    leg(80 + rear, DARK);

    // cola con la punta brillante
    g.fillStyle(FUR).fillPoints([{ x: 84, y: Y(30) }, { x: 98, y: Y(19) }, { x: 99.5, y: Y(30) }, { x: 90, y: Y(42) }], true);
    g.fillStyle(GLOW, 0.8).fillCircle(97, Y(21), 2.6);

    // cuerpo
    g.fillStyle(FUR).fillEllipse(58, Y(36), 58, 30);
    g.fillEllipse(76, Y(38), 28, 32);
    g.fillEllipse(40, Y(33), 30, 32);
    g.fillStyle(LIGHT, 0.6).fillEllipse(56, Y(26), 48, 8);
    g.fillStyle(DARK, 0.5).fillEllipse(58, Y(47), 50, 10);
    // costillas al aire
    g.fillStyle(0x2b0a0a, 0.85).fillRect(50, Y(32), 12, 11);
    g.lineStyle(1.3, BONE);
    g.lineBetween(51, Y(34), 61, Y(34));
    g.lineBetween(51, Y(37), 61, Y(37));
    g.lineBetween(51, Y(40), 61, Y(40));
    // venas brillantes
    g.lineStyle(1.5, GLOW, 0.85);
    g.beginPath();
    g.moveTo(44, Y(28)); g.lineTo(50, Y(29)); g.lineTo(54, Y(25)); g.lineTo(62, Y(27)); g.lineTo(68, Y(31));
    g.strokePath();
    g.beginPath();
    g.moveTo(70, Y(44)); g.lineTo(76, Y(40)); g.lineTo(82, Y(42));
    g.strokePath();
    // pinchos de hueso en el lomo y cuernos en los hombros
    g.fillStyle(BONE);
    for (let x = 36; x <= 84; x += 8) g.fillTriangle(x - 3, Y(24), x + 3, Y(24), x + (x < 58 ? -1 : 2), Y(10 + Math.abs(x - 58) * 0.18));
    g.fillTriangle(34, Y(25), 29, Y(11), 41, Y(22));

    // patas cercanas
    leg(34 + front, FUR);
    leg(70 + rear, FUR);

    // cabeza: de lado al correr; alzada y aullando en la pose howl
    const cx = howl ? 24 : 24;
    const cy = howl ? Y(22) : Y(30);
    const tilt = howl ? 0.9 : 0.08;
    const jaw = howl ? 7 : 3;
    const P = (pts) => pts.map(([x, y]) => ({ x: cx + x * Math.cos(tilt) - y * Math.sin(tilt), y: cy + x * Math.sin(tilt) + y * Math.cos(tilt) }));
    const C = (x, y) => P([[x, y]])[0];
    g.fillStyle(FUR).fillEllipse(36, Y(33), 20, 22); // cuello
    g.fillStyle(DARK).fillPoints(P([[-3, -8], [1, -21], [8, -9]]), true);
    g.fillStyle(FUR).fillPoints(P([[-11, -8], [-9, -19], [-3, -8]]), true);
    const c0 = C(0, 0);
    g.fillStyle(FUR).fillCircle(c0.x, c0.y, 11);
    g.fillPoints(P([[-6, -8], [-22, -1], [-22, 4], [-6, 5]]), true);
    g.fillStyle(0x2b0a0a).fillPoints(P([[-6, 5], [-22, 4], [-20, 5 + jaw], [-6, 7 + jaw]]), true);
    g.fillStyle(0x8e0000).fillPoints(P([[-8, 5], [-19, 4.5], [-18, 5 + jaw * 0.8], [-8, 6.5 + jaw]]), true);
    g.fillStyle(FUR).fillPoints(P([[-6, 6 + jaw], [-20, 5 + jaw], [-18, 11 + jaw], [-4, 12 + jaw]]), true);
    g.fillStyle(BONE);
    g.fillPoints(P([[-9, 4], [-6, 4], [-7.5, 10 + jaw * 0.6]]), true);
    g.fillPoints(P([[-17, 3.5], [-14, 3.5], [-15.5, 9 + jaw * 0.6]]), true);
    g.fillPoints(P([[-12, 6 + jaw], [-9, 6 + jaw], [-10.5, jaw * 0.4]]), true);
    const nose = C(-22, 0.5);
    g.fillStyle(0x111111).fillCircle(nose.x, nose.y, 2.5);
    const eye = C(-5, -3);
    g.fillStyle(0xff1744, 0.4).fillCircle(eye.x, eye.y, 5);
    g.fillStyle(0xff1744).fillCircle(eye.x, eye.y, 2.6);
    g.fillStyle(0xffffff).fillCircle(eye.x - 0.6, eye.y - 0.6, 0.9);
    const v1 = C(-2, -7);
    const v2 = C(-12, 0);
    g.lineStyle(1.3, GLOW, 0.85).lineBetween(v1.x, v1.y, v2.x, v2.y);
  };
  [0, 1, 2].forEach((f) => gen('wolf' + f, 100, 64, (gg) => drawWolf(gg, { f })));
  gen('wolfHowl', 100, 64, (gg) => drawWolf(gg, { f: 1, howl: true }));

  // ---------- Pájaro zombi (48x36; mira a la izquierda). f: 0 = alas arriba, 1 = medio, 2 = abajo ----------
  const drawBird = (g, f) => {
    const tip = [2, 17, 33][f];
    const FEATH = 0x6b7a5a;
    const DARK = 0x3f4a33;
    const BONE = 0xeceff1;
    g.fillStyle(DARK).fillPoints([{ x: 20, y: 17 }, { x: 34, y: 17 }, { x: 42, y: tip + (f === 0 ? 4 : f === 2 ? -4 : 0) }], true); // ala lejana
    g.fillStyle(DARK).fillPoints([{ x: 34, y: 17 }, { x: 47, y: 13 }, { x: 47, y: 25 }, { x: 34, y: 23 }], true); // cola
    g.fillStyle(FEATH).fillEllipse(25, 20, 28, 17);
    g.fillStyle(0x8f9e7c).fillEllipse(23, 24, 20, 8);
    g.fillStyle(0x8bc34a, 0.7).fillCircle(30, 18, 3).fillCircle(20, 22, 2.2); // carne podrida
    g.lineStyle(1.2, BONE).lineBetween(21, 21, 29, 21);
    g.lineBetween(21, 23.5, 29, 23.5); // costillas
    g.fillStyle(FEATH).fillPoints([{ x: 18, y: 18 }, { x: 34, y: 18 }, { x: 46, y: tip }, { x: 32, y: tip + (f === 1 ? 5 : 0) }], true); // ala cercana
    g.lineStyle(1.5, BONE).lineBetween(20, 18, 46, tip);
    g.fillStyle(FEATH).fillCircle(12, 16, 7.5);
    g.fillStyle(BONE).fillCircle(14, 12, 3.2); // cráneo al descubierto
    g.fillStyle(0xffb300).fillPoints([{ x: 6, y: 14 }, { x: 0.5, y: 18 }, { x: 6, y: 21 }], true); // pico
    g.lineStyle(1, 0x3e2723).lineBetween(1, 18, 6, 18);
    g.fillStyle(0xff1744, 0.45).fillCircle(9, 14, 4.5);
    g.fillStyle(0xff1744).fillCircle(9, 14, 2.3);
    g.fillStyle(0xffffff).fillCircle(8.4, 13.4, 0.8);
  };
  [0, 1, 2].forEach((f) => gen('zbird' + f, 48, 36, (gg) => drawBird(gg, f)));
  gen('birdShot', 14, 20, (gg) => {
    gg.fillStyle(0x76ff03, 0.35).fillEllipse(7, 10, 14, 20);
    gg.fillStyle(0xaeea00).fillEllipse(7, 11, 9, 15);
    gg.fillStyle(0xffffff, 0.8).fillEllipse(5.5, 8, 2.5, 4);
  });

  // ---------- Tronco (56x62) y plataforma de madera (180x22) para la arena del lobo ----------
  gen('trunk', 56, 62, (gg) => {
    gg.fillStyle(0x4e342e).fillPoints([{ x: 0, y: 62 }, { x: 8, y: 48 }, { x: 48, y: 48 }, { x: 56, y: 62 }], true);
    gg.fillStyle(0x6d4c41).fillRect(6, 8, 44, 54);
    gg.fillStyle(0x5d4037).fillRect(14, 10, 3, 50).fillRect(30, 10, 3, 50).fillRect(42, 12, 2, 48);
    gg.fillStyle(0xd7b98e).fillEllipse(28, 8, 44, 14);
    gg.lineStyle(1, 0x9e7b50).strokeEllipse(28, 8, 32, 8);
    gg.strokeEllipse(28, 8, 16, 4);
    gg.lineStyle(1.5, 0x3e2723).strokeEllipse(28, 8, 44, 14);
    gg.fillStyle(0x558b2f).fillRect(6, 52, 12, 4);
  });
  gen('platform', 180, 22, (gg) => {
    gg.fillStyle(0x6d4c41).fillRect(0, 7, 180, 15);
    gg.lineStyle(1, 0x4e342e);
    for (let x = 30; x < 180; x += 30) gg.lineBetween(x, 7, x, 22);
    gg.fillStyle(0x8d6e63).fillRect(0, 7, 180, 3);
    gg.fillStyle(0x43a047).fillRect(0, 0, 180, 8);
    gg.fillStyle(0x66bb6a).fillRect(0, 0, 180, 3);
    gg.fillStyle(0x43a047);
    for (let x = 0; x < 180; x += 10) gg.fillTriangle(x, 8, x + 6, 8, x + 3, 13);
    gg.fillStyle(0x2e7d32).fillRect(24, 14, 2, 8).fillRect(96, 14, 2, 8).fillRect(150, 14, 2, 8);
  });

  // ================= Etapa 3: la jungla =================
  gen('skyJungle', 800, 600, (gg) => {
    gg.fillGradientStyle(0x264d3b, 0x264d3b, 0x9ccc9c, 0x9ccc9c, 1);
    gg.fillRect(0, 0, 800, 600);
    gg.fillStyle(0xffffff, 0.07);
    gg.fillPoints([{ x: 120, y: 0 }, { x: 200, y: 0 }, { x: 330, y: 420 }, { x: 180, y: 420 }], true);
    gg.fillPoints([{ x: 420, y: 0 }, { x: 480, y: 0 }, { x: 620, y: 420 }, { x: 500, y: 420 }], true);
    gg.fillPoints([{ x: 640, y: 0 }, { x: 690, y: 0 }, { x: 790, y: 420 }, { x: 700, y: 420 }], true);
  });
  ridge('hillsJungle', 300, 0x3f7a58, (x) =>
    165 + 38 * Math.sin((TAU * 2 * x) / 1024 + 1) + 20 * Math.sin((TAU * 6 * x) / 1024) + 8 * Math.sin((TAU * 13 * x) / 1024));
  gen('vinesMid', 1024, 260, (gg) => {
    gg.fillStyle(0x1f4d2b).fillRect(0, 222, 1024, 38);
    for (let i = 0; i < 16; i++) {
      const cx = 32 + i * 64;
      const top = 70 + ((i * 53) % 6) * 22;
      const r = 26 + ((i * 17) % 3) * 3;
      gg.fillStyle(0x4e342e).fillRect(cx - 4, top + 10, 8, 230 - top);
      gg.fillStyle(i % 2 ? 0x1b5e20 : 0x2e7d32);
      gg.fillCircle(cx, top, r).fillCircle(cx - 10, top + 12, r * 0.65).fillCircle(cx + 10, top + 12, r * 0.65);
      gg.lineStyle(1.5, 0x388e3c);
      for (let k = -1; k <= 1; k++) gg.lineBetween(cx + k * 10, top + 14, cx + k * 12, top + 54 + ((i + k + 3) % 3) * 16);
    }
  });
  gen('jungleGround', 128, 80, (gg) => {
    gg.fillStyle(0x3b2c1d).fillRect(0, 0, 128, 80);
    gg.fillStyle(0x2e7d32).fillRect(0, 0, 128, 10);
    gg.fillStyle(0x558b2f).fillRect(0, 0, 128, 4);
    gg.fillStyle(0x2e7d32);
    for (let x = 0; x < 128; x += 8) gg.fillTriangle(x, 10, x + 6, 10, x + 3, 17);
    gg.lineStyle(2, 0x5d4037);
    gg.lineBetween(0, 28, 40, 38);
    gg.lineBetween(40, 38, 70, 34);
    gg.lineBetween(70, 34, 128, 46);
    gg.lineBetween(20, 60, 60, 52);
    gg.lineBetween(60, 52, 128, 66);
    gg.fillStyle(0x4a6a35, 0.8);
    for (let i = 0; i < 7; i++) gg.fillCircle(6 + ((i * 47) % 118), 22 + ((i * 31) % 50), 3);
  });
  gen('tree2', 130, 260, (gg) => {
    gg.fillStyle(0x4e342e).fillPoints([{ x: 46, y: 260 }, { x: 52, y: 90 }, { x: 78, y: 90 }, { x: 86, y: 260 }], true);
    gg.fillStyle(0x3e2723).fillRect(70, 100, 6, 150);
    gg.fillStyle(0x4e342e).fillRect(60, 106, 64, 12); // rama gruesa donde se acomoda un gorila
    gg.fillStyle(0x3e2723).fillRect(60, 114, 64, 4);
    gg.fillStyle(0x1b5e20).fillCircle(65, 60, 50).fillCircle(28, 84, 28).fillCircle(102, 80, 26);
    gg.fillStyle(0x2e7d32).fillCircle(58, 46, 30).fillCircle(90, 62, 20).fillCircle(32, 72, 16);
    gg.fillStyle(0x43a047, 0.8).fillCircle(48, 36, 12).fillCircle(78, 50, 8);
    gg.lineStyle(2, 0x2e7d32);
    gg.lineBetween(30, 100, 28, 150);
    gg.lineBetween(100, 98, 102, 170);
    gg.lineBetween(46, 104, 44, 140);
    gg.lineBetween(120, 118, 118, 156);
  });
  gen('tree3', 90, 230, (gg) => {
    gg.fillStyle(0x6d4c41).fillPoints([{ x: 40, y: 230 }, { x: 46, y: 70 }, { x: 54, y: 70 }, { x: 53, y: 230 }], true);
    gg.fillStyle(0x4e342e).fillRect(48, 80, 3, 140);
    [-3.0, -2.5, -2.0, -1.57, -1.1, -0.6, -0.15, 0.4, 2.7].forEach((a, i) => {
      const tx = 50 + Math.cos(a) * 42;
      const ty = 66 + Math.sin(a) * 28 - 4;
      gg.fillStyle(i % 2 ? 0x2e7d32 : 0x43a047).fillTriangle(50, 66, tx, ty, 50 + Math.cos(a + 0.5) * 20, 66 + Math.sin(a + 0.5) * 14);
    });
    gg.fillStyle(0x8d6e63).fillCircle(46, 72, 3).fillCircle(54, 74, 3);
  });
  gen('fern', 50, 34, (gg) => {
    [-1.2, -0.7, -0.2, 0.3, 0.8, 1.3].forEach((a, i) => {
      gg.fillStyle(i % 2 ? 0x2e7d32 : 0x43a047).fillTriangle(25, 34, 25 + Math.sin(a) * 30, 34 - Math.cos(a) * 30, 25 + Math.sin(a) * 18 + 6, 34 - Math.cos(a) * 18);
    });
  });
  gen('bush2', 56, 40, (gg) => {
    gg.fillStyle(0x2e7d32).fillEllipse(16, 26, 26, 22).fillEllipse(38, 24, 28, 24).fillEllipse(28, 16, 30, 24);
    gg.fillStyle(0x43a047).fillEllipse(22, 14, 16, 12).fillEllipse(38, 18, 14, 10);
    gg.fillStyle(0xf06292).fillCircle(14, 22, 3).fillCircle(32, 12, 3).fillCircle(44, 24, 3);
    gg.fillStyle(0xffeb3b).fillCircle(14, 22, 1).fillCircle(32, 12, 1).fillCircle(44, 24, 1);
  });
  [
    { key: 'root0', w: 58, h: 44 },
    { key: 'root1', w: 48, h: 58 },
  ].forEach(({ key, w, h }) =>
    gen(key, w, h, (gg) => {
      const pts = [{ x: 1, y: h - 1 }, { x: 5, y: h * 0.5 }, { x: w * 0.25, y: 6 }, { x: w * 0.5, y: 2 }, { x: w * 0.75, y: 6 }, { x: w - 5, y: h * 0.5 }, { x: w - 1, y: h - 1 }];
      gg.fillStyle(0x5d4037).fillPoints(pts, true);
      gg.lineStyle(2, 0x3e2723);
      gg.lineBetween(w * 0.25, 8, w * 0.35, h - 2);
      gg.lineBetween(w * 0.55, 4, w * 0.5, h - 2);
      gg.lineBetween(w * 0.8, 10, w * 0.7, h - 2);
      gg.fillStyle(0x558b2f, 0.9).fillCircle(w * 0.3, 10, 5).fillCircle(w * 0.62, 7, 4).fillCircle(w * 0.8, h * 0.4, 4);
      gg.fillStyle(0x43a047).fillTriangle(w * 0.45, 4, w * 0.5, -1, w * 0.55, 6);
      gg.lineStyle(1.5, 0x2b1b17).strokePoints(pts, true);
    })
  );

  // ---------- Gorila mutante (64x64, mira a la izquierda; se escala x1.4). El rey: palette dorada, corona, x3.2 ----------
  const drawGorilla = (g, o) => {
    const { f = 1, king = false, up = false } = o;
    const FUR = king ? 0x6d4c2f : 0x4a3f3a;
    const DARK = king ? 0x4a3320 : 0x2b2523;
    const SKIN = king ? 0xa1887f : 0x8d7a6a;
    const GLOW = king ? 0xffd54f : 0xff6d00;
    const BONE = 0xeceff1;
    const dy = [0, 1, 0][f];
    const sw = up ? 0 : [0, -5, 5][f];
    const Y = (v) => v + dy;
    const arm = (sx, col) => {
      if (up) {
        g.fillStyle(col).fillPoints([{ x: 22, y: Y(24) }, { x: 32, y: Y(26) }, { x: 20, y: 4 }, { x: 10, y: 8 }], true);
        g.fillStyle(DARK).fillCircle(14, 5, 5.5);
      } else {
        g.fillStyle(col).fillPoints([{ x: 22, y: Y(24) }, { x: 34, y: Y(27) }, { x: 26 + sx, y: 57 }, { x: 14 + sx, y: 57 }], true);
        g.fillStyle(DARK).fillCircle(20 + sx, 58, 5.5);
      }
    };
    g.fillStyle(DARK).fillRect(40, 48, 10, 16).fillRect(50, 48, 10, 16);
    g.fillStyle(FUR).fillEllipse(55, Y(40), 20, 22);
    arm(-sw, DARK);
    g.fillStyle(FUR).fillEllipse(38, Y(34), 42, 34);
    g.fillEllipse(32, Y(25), 36, 26);
    g.fillStyle(SKIN).fillEllipse(34, Y(39), 24, 18);
    g.fillStyle(BONE);
    for (let x = 34; x <= 56; x += 7) g.fillTriangle(x - 3, Y(20), x + 3, Y(20), x, Y(11 + (x - 34) * 0.1));
    g.lineStyle(1.5, GLOW, 0.9);
    g.beginPath();
    g.moveTo(30, Y(24)); g.lineTo(36, Y(30)); g.lineTo(34, Y(36)); g.lineTo(40, Y(42));
    g.strokePath();
    g.beginPath();
    g.moveTo(46, Y(26)); g.lineTo(50, Y(33)); g.lineTo(47, Y(40));
    g.strokePath();
    g.fillStyle(DARK).fillCircle(18, Y(24), 9.5);
    g.fillStyle(SKIN).fillEllipse(14, Y(27), 11, 10);
    g.fillStyle(DARK).fillRect(8, Y(19.5), 13, 3.5);
    g.fillStyle(GLOW, 0.45).fillCircle(13, Y(23.5), 4.5);
    g.fillStyle(GLOW).fillCircle(13, Y(23.5), 2.2);
    g.fillStyle(0x111111).fillCircle(9, Y(28), 1).fillCircle(11.5, Y(28.5), 1);
    g.fillStyle(0x3e2723).fillRect(8, Y(30.5), 10, 2.5);
    g.fillStyle(BONE).fillTriangle(8, Y(31), 11, Y(31), 9.5, Y(25)).fillTriangle(15, Y(31), 18, Y(31), 16.5, Y(26));
    if (king) {
      g.fillStyle(0xffd54f).fillTriangle(10, Y(16), 12, Y(7), 15, Y(15)).fillTriangle(15, Y(15), 18, Y(5), 21, Y(15)).fillTriangle(21, Y(15), 24, Y(8), 26, Y(16));
      g.lineStyle(1.2, 0x8e0000).lineBetween(16, Y(19), 20, Y(27));
    }
    g.fillStyle(FUR).fillRect(30, 48, 10, 16);
    g.fillStyle(DARK).fillRect(29, 60, 12, 4);
    arm(sw, FUR);
  };
  [0, 1, 2].forEach((f) => {
    gen('gorilla' + f, 64, 64, (gg) => drawGorilla(gg, { f }));
    gen('kingGorilla' + f, 64, 64, (gg) => drawGorilla(gg, { f, king: true }));
  });
  gen('kingUp', 64, 64, (gg) => drawGorilla(gg, { f: 1, king: true, up: true })); // brazos en alto: va a saltar o lanzar

  // ---------- Hielo, roca y temblor de suelo ----------
  gen('frostShot', 22, 22, (gg) => {
    gg.fillStyle(0x80d8ff, 0.35).fillCircle(11, 11, 11);
    gg.fillStyle(0xe1f5fe).fillPoints([{ x: 11, y: 1 }, { x: 20, y: 11 }, { x: 11, y: 21 }, { x: 2, y: 11 }], true);
    gg.fillStyle(0x4fc3f7).fillPoints([{ x: 11, y: 5 }, { x: 16, y: 11 }, { x: 11, y: 17 }, { x: 6, y: 11 }], true);
    gg.fillStyle(0xffffff).fillCircle(10, 9, 2);
  });
  gen('iceBlock', 56, 76, (gg) => {
    gg.fillStyle(0xb3e5fc, 0.5).fillRoundedRect(2, 2, 52, 72, 8);
    gg.fillStyle(0xe1f5fe, 0.45).fillRoundedRect(6, 6, 14, 64, 4);
    gg.lineStyle(2, 0xffffff, 0.9).strokeRoundedRect(2, 2, 52, 72, 8);
    gg.lineStyle(1.5, 0xffffff, 0.8);
    gg.lineBetween(30, 8, 44, 30);
    gg.lineBetween(14, 50, 28, 68);
    gg.fillStyle(0xe1f5fe).fillTriangle(4, 74, 10, 62, 16, 74).fillTriangle(40, 74, 46, 64, 52, 74);
  });
  gen('boulder', 28, 28, (gg) => {
    gg.fillStyle(0x6d4c41).fillCircle(14, 14, 13);
    gg.fillStyle(0x8d6e63).fillCircle(11, 11, 8);
    gg.lineStyle(1.5, 0x3e2723).strokeCircle(14, 14, 13);
    gg.lineBetween(8, 18, 16, 14);
    gg.lineBetween(16, 14, 20, 20);
  });
  gen('quake', 34, 30, (gg) => {
    gg.fillStyle(0x6d4c41).fillPoints([{ x: 0, y: 30 }, { x: 8, y: 6 }, { x: 16, y: 30 }], true);
    gg.fillPoints([{ x: 12, y: 30 }, { x: 20, y: 0 }, { x: 28, y: 30 }], true);
    gg.fillPoints([{ x: 22, y: 30 }, { x: 30, y: 10 }, { x: 34, y: 30 }], true);
    gg.fillStyle(0xb0875f).fillTriangle(8, 6, 11, 14, 5, 14).fillTriangle(20, 0, 24, 11, 16, 11);
  });

  // ================= Etapa 4: la aldea =================
  gen('skyVillage', 800, 600, (gg) => {
    gg.fillGradientStyle(0x3a2a5e, 0x3a2a5e, 0xff9a62, 0xff9a62, 1);
    gg.fillRect(0, 0, 800, 600);
    gg.fillStyle(0xffe0b2, 0.25).fillCircle(560, 330, 120);
    gg.fillStyle(0xffcc80, 0.5).fillCircle(560, 330, 80);
    gg.fillStyle(0xfff3e0).fillCircle(560, 330, 46);
    gg.fillStyle(0xffffff, 0.7);
    for (let i = 0; i < 24; i++) gg.fillRect(20 + ((i * 97) % 780), 10 + ((i * 53) % 150), 2, 2);
  });
  ridge('hillsVillage', 300, 0x6a4c6b, (x) =>
    170 + 34 * Math.sin((TAU * 2 * x) / 1024 + 0.5) + 18 * Math.sin((TAU * 6 * x) / 1024) + 7 * Math.sin((TAU * 13 * x) / 1024));
  // siluetas de casas, torre y chimeneas (cada casa dentro de su celda de 64 px: el tile es continuo)
  gen('townMid', 1024, 260, (gg) => {
    gg.fillStyle(0x3b2a47).fillRect(0, 226, 1024, 34);
    for (let i = 0; i < 16; i++) {
      const x0 = 4 + i * 64;
      const w = 48 + ((i * 7) % 3) * 4;
      const h = 44 + ((i * 29) % 5) * 12;
      const top = 226 - h;
      gg.fillStyle(i % 2 ? 0x2d2038 : 0x35263f).fillRect(x0, top, w, h);
      gg.fillTriangle(x0 - 3, top, x0 + w + 3, top, x0 + w / 2, top - 26);
      gg.fillStyle(0x2d2038).fillRect(x0 + w - 12, top - 22, 7, 16);
      gg.fillStyle(0xffca28, 0.85);
      gg.fillRect(x0 + 8, top + 12, 8, 10);
      if (w > 50) gg.fillRect(x0 + w - 18, top + 12, 8, 10);
    }
  });
  gen('cobble', 128, 80, (gg) => {
    gg.fillStyle(0x5d5560).fillRect(0, 0, 128, 80);
    gg.fillStyle(0x8a8190).fillRect(0, 0, 128, 7);
    gg.lineStyle(1, 0x3a343f);
    for (let r = 0; r < 4; r++) {
      const y = 10 + r * 18;
      gg.lineBetween(0, y, 128, y);
      for (let x = (r % 2) * 16; x < 128; x += 32) gg.lineBetween(x, y, x, y + 18);
    }
    gg.fillStyle(0x6e6573, 0.8);
    for (let i = 0; i < 9; i++) gg.fillRoundedRect(4 + ((i * 41) % 112), 12 + ((i * 23) % 56), 14, 8, 3);
  });
  gen('cottage0', 150, 120, (gg) => {
    gg.fillStyle(0x8d6e63).fillRect(10, 46, 130, 74);
    gg.lineStyle(1, 0x6d4c41);
    for (let y = 56; y < 120; y += 12) gg.lineBetween(10, y, 140, y);
    gg.fillStyle(0x5d4037).fillPoints([{ x: 0, y: 50 }, { x: 75, y: 4 }, { x: 150, y: 50 }], true);
    gg.fillStyle(0xffca28).fillRect(24, 68, 24, 24).fillRect(102, 68, 24, 24);
    gg.fillStyle(0x3e2723).fillRect(35, 68, 2, 24).fillRect(24, 79, 24, 2).fillRect(113, 68, 2, 24).fillRect(102, 79, 24, 2);
    gg.fillStyle(0x3e2723).fillRect(64, 78, 22, 42);
    gg.fillStyle(0x5d4037).fillRect(66, 80, 18, 40);
  });
  gen('cottage1', 120, 100, (gg) => {
    gg.fillStyle(0xa1887f).fillRect(8, 38, 104, 62);
    gg.fillStyle(0x6d4c41).fillRect(8, 38, 104, 4);
    gg.fillStyle(0x4e342e).fillPoints([{ x: 0, y: 42 }, { x: 60, y: 2 }, { x: 120, y: 42 }], true);
    gg.fillStyle(0x3e2723).fillRect(50, 62, 20, 38);
    gg.fillStyle(0xffca28).fillRect(16, 56, 20, 20).fillRect(84, 56, 20, 20);
    gg.fillStyle(0x3e2723).fillRect(25, 56, 2, 20).fillRect(16, 65, 20, 2).fillRect(93, 56, 2, 20).fillRect(84, 65, 20, 2);
    gg.fillStyle(0x5d4037).fillRect(92, 8, 12, 28);
  });
  gen('fence', 90, 36, (gg) => {
    gg.fillStyle(0x6d4c41).fillRect(0, 12, 90, 5).fillRect(0, 24, 90, 5);
    for (let x = 4; x < 90; x += 18) gg.fillStyle(0x8d6e63).fillRect(x, 4, 8, 32).fillTriangle(x, 4, x + 8, 4, x + 4, 0);
  });
  gen('lamp', 24, 110, (gg) => {
    gg.fillStyle(0xffca28, 0.25).fillCircle(12, 14, 12);
    gg.fillStyle(0x37474f).fillRect(10, 22, 4, 88).fillRect(4, 104, 16, 6);
    gg.fillStyle(0x37474f).fillRect(5, 6, 14, 3).fillRect(5, 20, 14, 3);
    gg.fillStyle(0xffe082).fillRect(7, 9, 10, 11);
  });
  gen('hay', 60, 44, (gg) => {
    gg.fillStyle(0xd4a537).fillEllipse(30, 30, 58, 28).fillEllipse(30, 20, 44, 28);
    gg.lineStyle(1.5, 0xa67c00);
    for (let i = 0; i < 6; i++) gg.lineBetween(12 + i * 7, 12 + (i % 2) * 6, 10 + i * 8, 40);
  });
  // obstáculos: barril y pila de cajas (mismas medidas que las rocas)
  gen('barrel', 58, 44, (gg) => {
    gg.fillStyle(0x8d6e63).fillRoundedRect(4, 2, 50, 40, 12);
    gg.fillStyle(0xa1887f).fillRoundedRect(9, 4, 14, 36, 8);
    gg.fillStyle(0x455a64).fillRect(4, 8, 50, 4).fillRect(4, 31, 50, 4);
    gg.lineStyle(1.5, 0x3e2723).strokeRoundedRect(4, 2, 50, 40, 12);
    gg.lineBetween(29, 12, 29, 31);
  });
  gen('crates', 48, 58, (gg) => {
    gg.fillStyle(0x8d6e63).fillRect(2, 30, 44, 28).fillRect(8, 2, 32, 28);
    gg.lineStyle(2, 0x5d4037);
    gg.strokeRect(2, 30, 44, 28);
    gg.strokeRect(8, 2, 32, 28);
    gg.lineBetween(2, 30, 46, 58);
    gg.lineBetween(46, 30, 2, 58);
    gg.lineBetween(8, 2, 40, 30);
    gg.lineBetween(40, 2, 8, 30);
  });
  // ráfaga de corrupción del titán y marca de espadazo
  gen('corruptWave', 40, 44, (gg) => {
    gg.fillStyle(0x7b1fa2, 0.35).fillEllipse(20, 28, 40, 30);
    gg.fillStyle(0x4a148c).fillPoints([{ x: 0, y: 44 }, { x: 10, y: 8 }, { x: 20, y: 44 }], true);
    gg.fillPoints([{ x: 14, y: 44 }, { x: 24, y: 0 }, { x: 36, y: 44 }], true);
    gg.fillStyle(0xd500f9).fillTriangle(10, 8, 12, 24, 8, 24).fillTriangle(24, 0, 27, 22, 21, 22);
  });
  gen('slash', 46, 40, (gg) => {
    gg.lineStyle(5, 0xffffff, 0.95);
    gg.beginPath();
    gg.arc(8, 20, 28, -1.0, 1.0, false);
    gg.strokePath();
    gg.lineStyle(2, 0xb3e5fc, 0.9);
    gg.beginPath();
    gg.arc(8, 20, 22, -0.8, 0.8, false);
    gg.strokePath();
  });

  // ---------- Personas (aldeanos y aliado). f: 0 reposo, 1-2 pasos; wave = saluda; sword/attack = espada ----------
  const drawPerson = (g, o) => {
    const { f = 0, shirt = 0x8d6e63, pants = 0x5d4037, hair = 0x3e2723, hat = 0, apron = false, band = false, sword = false, attack = false, wave = false, armor = false } = o;
    const l1 = [0, -4, 4][f] || 0;
    const l2 = [0, 4, -4][f] || 0;
    const dy = [0, 1, 0][f] || 0;
    const Y = (v) => v + dy;
    g.fillStyle(pants).fillRect(17 + l1, 44, 7, 15).fillRect(26 + l2, 44, 7, 15);
    g.fillStyle(0x3e2723).fillRect(16 + l1, 58, 9, 6).fillRect(25 + l2, 58, 9, 6);
    g.fillStyle(shirt).fillRect(18, Y(28), 5, 11);
    g.fillStyle(0xf0c8a0).fillCircle(20.5, Y(40), 2.5);
    g.fillStyle(shirt).fillRoundedRect(16, Y(25), 18, 21, 3);
    g.fillStyle(0x000000, 0.12).fillRect(27, Y(25), 7, 21);
    if (apron) g.fillStyle(0xeceff1).fillRect(19, Y(33), 12, 14);
    g.fillStyle(0x3e2723).fillRect(16, Y(42), 18, 3);
    if (sword) g.fillStyle(0x90a4ae).fillRect(16, Y(25), 18, 4).fillCircle(17, Y(26), 4); // hombrera de cuero y acero
    g.fillStyle(0xf0c8a0).fillRect(22, Y(21), 5, 4);
    g.fillCircle(25, Y(15), 8);
    g.fillStyle(hair).fillPoints([{ x: 16, y: Y(14) }, { x: 17, y: Y(8) }, { x: 23, y: Y(4) }, { x: 30, y: Y(6) }, { x: 33, y: Y(12) }, { x: 30, y: Y(10) }, { x: 22, y: Y(9) }, { x: 18, y: Y(13) }], true);
    g.fillStyle(0x000000).fillCircle(29.5, Y(15), 1.4);
    g.lineStyle(1, 0x8d4a3a).lineBetween(28, Y(19.5), 31.5, Y(19));
    if (hat) {
      g.fillStyle(hat).fillEllipse(25, Y(8), 24, 5).fillRect(18, Y(1.5), 14, 7);
      g.fillStyle(0x3e2723).fillRect(18, Y(6), 14, 2);
    }
    if (band) {
      g.fillStyle(0xd32f2f).fillRect(16, Y(10), 18, 3);
      g.fillTriangle(16, Y(11), 9, Y(9), 9, Y(15));
    }
    if (armor) {
      // casco, peto y hombrera de acero
      g.fillStyle(0xb0bec5).fillRoundedRect(16, Y(25), 18, 15, 3);
      g.fillStyle(0x90a4ae).fillRect(27, Y(25), 7, 15);
      g.fillStyle(0xeceff1).fillRect(18, Y(26), 3, 11);
      g.lineStyle(1.2, 0xffd600).strokeRoundedRect(16, Y(25), 18, 15, 3);
      g.fillStyle(0xb0bec5).fillCircle(32, Y(27), 4.5);
      g.lineStyle(1, 0xffd600).strokeCircle(32, Y(27), 4.5);
      const helmet = [{ x: 16, y: Y(14) }, { x: 17, y: Y(8) }, { x: 23, y: Y(3.5) }, { x: 30, y: Y(5) }, { x: 34, y: Y(12) }, { x: 31, y: Y(10.5) }, { x: 23, y: Y(9.5) }, { x: 18, y: Y(13) }];
      g.fillStyle(0xb0bec5).fillPoints(helmet, true);
      g.fillStyle(0xeceff1).fillPoints([{ x: 19, y: Y(6) }, { x: 28, y: Y(4.5) }, { x: 31, y: Y(7.5) }, { x: 22, y: Y(7) }], true);
      g.lineStyle(1.2, 0x546e7a).strokePoints(helmet, true);
    }
    if (wave) {
      g.fillStyle(shirt).fillPoints([{ x: 30, y: Y(27) }, { x: 35, y: Y(27) }, { x: 38, y: Y(10) }, { x: 33, y: Y(9) }], true);
      g.fillStyle(0xf0c8a0).fillCircle(35.5, Y(8), 2.6);
    } else if (sword) {
      g.fillStyle(shirt).fillRect(31, Y(28), 7, 5);
      g.fillStyle(0xf0c8a0).fillCircle(39, Y(30.5), 2.8);
      const ang = attack ? 0.45 : -0.45;
      const len = 24;
      const hx = 39;
      const hy = Y(30.5);
      const ux = Math.cos(ang);
      const uy = Math.sin(ang);
      g.fillStyle(0xcfd8dc).fillPoints([{ x: hx - uy * 2, y: hy + ux * 2 }, { x: hx + ux * len, y: hy + uy * len }, { x: hx + uy * 2, y: hy - ux * 2 }], true);
      g.lineStyle(3, 0x8d6e63).lineBetween(hx - uy * 5, hy + ux * 5, hx + uy * 5, hy - ux * 5);
      g.lineStyle(1, 0xffffff, 0.8).lineBetween(hx, hy, hx + ux * len, hy + uy * len);
    } else {
      g.fillStyle(shirt).fillRect(31, Y(28), 5, 11);
      g.fillStyle(0xf0c8a0).fillCircle(33.5, Y(40), 2.5);
    }
  };
  const villagers = [
    { shirt: 0x8d6e63, pants: 0x5d4037, hair: 0x3e2723, hat: 0xa1887f, apron: true },
    { shirt: 0x5c7a99, pants: 0x37474f, hair: 0x8d6e63, hat: 0 },
    { shirt: 0xa1887f, pants: 0x4e342e, hair: 0x212121, hat: 0x6d4c41, apron: false },
  ];
  villagers.forEach((v, i) => {
    [0, 1, 2].forEach((f) => gen(`vill${i}${f}`, 44, 64, (gg) => drawPerson(gg, { ...v, f })));
    gen(`vill${i}w`, 44, 64, (gg) => drawPerson(gg, { ...v, f: 0, wave: true }));
  });
  const allyLook = { shirt: 0x6d4c41, pants: 0x37474f, hair: 0x4e342e, band: true, sword: true };
  [0, 1, 2].forEach((f) => gen('ally' + f, 62, 64, (gg) => drawPerson(gg, { ...allyLook, f })));
  gen('allyAtk', 62, 64, (gg) => drawPerson(gg, { ...allyLook, f: 0, attack: true }));
  // versión con armadura (texturas allyA0-2 y allyAAtk)
  [0, 1, 2].forEach((f) => gen('allyA' + f, 62, 64, (gg) => drawPerson(gg, { ...allyLook, f, armor: true })));
  gen('allyAAtk', 62, 64, (gg) => drawPerson(gg, { ...allyLook, f: 0, attack: true, armor: true }));

  // ---------- Objetos para el aldeano: ración, escudo y piedra de afilar ----------
  gen('ration', 22, 16, (gg) => {
    gg.fillStyle(0xd7a45b).fillEllipse(11, 9, 22, 14);
    gg.fillStyle(0xe8c07d).fillEllipse(10, 6, 14, 6);
    gg.lineStyle(1.5, 0xa86f32);
    gg.lineBetween(11, 4, 12, 13);
    gg.lineBetween(16, 5, 17, 12);
    gg.lineStyle(1, 0x8d5a2b).strokeEllipse(11, 9, 22, 14);
  });
  gen('shieldItem', 22, 26, (gg) => {
    const sh = [{ x: 1, y: 2 }, { x: 21, y: 2 }, { x: 21, y: 14 }, { x: 11, y: 25 }, { x: 1, y: 14 }];
    gg.fillStyle(0x90a4ae).fillPoints(sh, true);
    gg.fillStyle(0x607d8b).fillPoints([{ x: 4, y: 5 }, { x: 18, y: 5 }, { x: 18, y: 13 }, { x: 11, y: 21 }, { x: 4, y: 13 }], true);
    gg.fillStyle(0xffd600).fillRect(9.5, 6, 3, 13).fillRect(5.5, 10, 11, 3);
    gg.lineStyle(1.5, 0x37474f).strokePoints(sh, true);
  });
  gen('whetItem', 28, 18, (gg) => {
    gg.fillStyle(0x78909c).fillRoundedRect(2, 9, 24, 8, 3);
    gg.fillStyle(0x90a4ae).fillRect(4, 9, 20, 3);
    gg.fillStyle(0xcfd8dc).fillPoints([{ x: 3, y: 7 }, { x: 25, y: 3 }, { x: 25, y: 6 }, { x: 3, y: 9 }], true);
    gg.lineStyle(1.5, 0xffee58);
    gg.lineBetween(14, 2, 14, 0);
    gg.lineBetween(18, 3, 20, 0.5);
    gg.lineBetween(10, 3, 8, 0.5);
  });

  // ---------- Hombre corrompido (44x64; mira a la izquierda): espada en alto, ojos y venas violetas ----------
  const drawCorrupted = (g, o) => {
    const { f = 0, jump = false } = o;
    const dy = jump ? 0 : [0, 1, 0][f];
    const l1 = jump ? -5 : [0, -4, 4][f];
    const l2 = jump ? 5 : [0, 4, -4][f];
    const Y = (v) => v + dy;
    const GLOW = 0xea80fc;
    g.fillStyle(0x7b1fa2, 0.18).fillEllipse(22, 34, 40, 62);
    const leg = (x) => {
      g.fillStyle(0x3b2f2f).fillRect(x, 44, 7, 15);
      g.fillStyle(0x1b1b1b).fillRect(x - 2, 58, 10, 6);
    };
    leg(14 + l1);
    leg(24 + l2);
    g.fillStyle(0x2a1f2d).fillRect(24, Y(30), 8, 4); // brazo de atrás
    g.fillStyle(0x4e342e).fillRoundedRect(12, Y(24), 21, 22, 3);
    g.fillStyle(0x2a1f2d).fillRect(26, Y(24), 7, 22);
    g.fillStyle(0x4e342e);
    g.fillTriangle(12, Y(46), 17, Y(46), 14, Y(52));
    g.fillTriangle(20, Y(46), 26, Y(46), 23, Y(53));
    g.fillTriangle(27, Y(46), 33, Y(46), 30, Y(51));
    g.fillStyle(0x1b1b1b).fillRect(12, Y(41), 21, 3);
    g.lineStyle(1.5, GLOW, 0.9);
    g.beginPath();
    g.moveTo(16, Y(26)); g.lineTo(21, Y(31)); g.lineTo(18, Y(36)); g.lineTo(24, Y(40));
    g.strokePath();
    g.beginPath();
    g.moveTo(28, Y(28)); g.lineTo(26, Y(34)); g.lineTo(30, Y(39));
    g.strokePath();
    // brazo con la espada
    g.fillStyle(0x4e342e).fillRect(6, Y(28), 9, 5);
    g.fillStyle(0xb0a3b8).fillCircle(5, Y(30.5), 2.8);
    const blade = (hx, hy, tx, ty) => {
      const ang = Math.atan2(ty - hy, tx - hx);
      const px = -Math.sin(ang);
      const py = Math.cos(ang);
      g.fillStyle(0x78909c).fillPoints([{ x: hx + px * 2, y: hy + py * 2 }, { x: tx, y: ty }, { x: hx - px * 2, y: hy - py * 2 }], true);
      g.lineStyle(1.5, GLOW, 0.9).lineBetween(hx, hy, tx, ty);
      g.lineStyle(3, 0x8d6e63).lineBetween(hx + px * 4, hy + py * 4, hx - px * 4, hy - py * 4);
    };
    if (jump) blade(5, Y(29), 1.5, Y(5));
    else blade(5, Y(29), 3, Y(8));
    // cabeza
    g.fillStyle(0xb0a3b8).fillRect(19, Y(21), 5, 4);
    g.fillCircle(21, Y(15), 8.5);
    g.fillStyle(0x111111).fillPoints([{ x: 12, y: Y(12) }, { x: 14, y: Y(5) }, { x: 21, y: Y(3) }, { x: 28, y: Y(7) }, { x: 29, y: Y(13) }, { x: 25, y: Y(9) }, { x: 19, y: Y(9) }, { x: 15, y: Y(11) }], true);
    g.fillStyle(GLOW, 0.4).fillCircle(15.5, Y(14), 4.5);
    g.fillStyle(GLOW).fillCircle(15.5, Y(14), 2.2);
    g.fillStyle(0xffffff).fillCircle(15, Y(13.5), 0.8);
    g.lineStyle(1.2, GLOW, 0.9).lineBetween(18, Y(9), 21, Y(18));
    g.lineBetween(24, Y(12), 27, Y(19));
    g.fillStyle(0x1b1b1b).fillRect(13, Y(20), 8, 2.5);
    g.fillStyle(0xeceff1).fillRect(14, Y(20), 1.6, 2).fillRect(17, Y(20), 1.6, 2);
  };
  [0, 1, 2].forEach((f) => gen('corr' + f, 44, 64, (gg) => drawCorrupted(gg, { f })));
  gen('corrJump', 44, 64, (gg) => drawCorrupted(gg, { f: 1, jump: true }));

  // ---------- Titán corrompido (120x122; mira a la izquierda; se escala x2.3) ----------
  // pose: 'walk' (espada baja), 'raise' (espada en alto), 'slam' (espada clavada delante)
  const drawTitan = (g, o) => {
    const { f = 1, pose = 'walk' } = o;
    const OY = 22;
    const walking = pose === 'walk';
    const dy = walking ? [0, 1, 0][f] : 0;
    const l1 = walking ? [0, -6, 6][f] : -3;
    const l2 = walking ? [0, 6, -6][f] : 3;
    const Y = (v) => v + OY + dy;
    const ARM = 0x2a1f3d;
    const PLATE = 0x3a2c52;
    const SKIN = 0x9e8fb0;
    const GLOW = 0xd500f9;
    const BONE = 0xeceff1;
    g.fillStyle(0x6a1b9a, 0.16).fillEllipse(62, Y(40), 100, 110);
    // piernas y botas
    const leg = (x) => {
      g.fillStyle(0x1a1226).fillRect(x, Y(62), 15, 122 - Y(62));
      g.fillStyle(0x0f0a18).fillRect(x - 3, 108, 21, 14);
    };
    leg(48 + l1);
    leg(72 + l2);
    // brazo de atrás
    g.fillStyle(ARM).fillRect(92, Y(28), 10, 28);
    g.fillStyle(0x455a64).fillCircle(98, Y(58), 6);
    // torso con placas, grietas brillantes y calavera
    g.fillStyle(ARM).fillPoints([{ x: 46, y: Y(24) }, { x: 96, y: Y(24) }, { x: 101, y: Y(68) }, { x: 42, y: Y(68) }], true);
    g.fillStyle(PLATE).fillPoints([{ x: 54, y: Y(30) }, { x: 88, y: Y(30) }, { x: 90, y: Y(60) }, { x: 52, y: Y(60) }], true);
    g.lineStyle(2, GLOW, 0.95);
    g.beginPath();
    g.moveTo(62, Y(32)); g.lineTo(68, Y(42)); g.lineTo(62, Y(50)); g.lineTo(72, Y(58));
    g.strokePath();
    g.beginPath();
    g.moveTo(82, Y(34)); g.lineTo(78, Y(44)); g.lineTo(84, Y(52));
    g.strokePath();
    g.fillStyle(BONE).fillCircle(70, Y(45), 5).fillRect(67, Y(48), 6, 4);
    g.fillStyle(0x111111).fillCircle(68, Y(44), 1.4).fillCircle(72, Y(44), 1.4);
    g.fillStyle(0x1a1226).fillRect(44, Y(62), 56, 6);
    // hombreras con pinchos
    g.fillStyle(0x37474f).fillCircle(50, Y(26), 11).fillCircle(92, Y(26), 11);
    g.fillStyle(BONE);
    g.fillTriangle(41, Y(22), 45, Y(8), 52, Y(18));
    g.fillTriangle(54, Y(16), 58, Y(3), 62, Y(15));
    g.fillTriangle(84, Y(16), 88, Y(3), 92, Y(15));
    g.fillTriangle(94, Y(18), 99, Y(8), 102, Y(22));
    // cabeza: cuernos, ojos violetas, colmillos, barba
    g.fillStyle(SKIN).fillCircle(70, Y(12), 11);
    g.fillStyle(BONE);
    g.fillTriangle(60, Y(9), 52, Y(-3), 64, Y(3));
    g.fillTriangle(80, Y(9), 88, Y(-3), 76, Y(3));
    g.fillStyle(0x111111).fillTriangle(60, Y(18), 80, Y(18), 70, Y(30));
    g.fillStyle(GLOW, 0.45).fillCircle(65, Y(11), 5).fillCircle(75, Y(11), 5);
    g.fillStyle(GLOW).fillCircle(65, Y(11), 2.4).fillCircle(75, Y(11), 2.4);
    g.fillStyle(BONE).fillTriangle(64, Y(18), 67, Y(18), 65.5, Y(23)).fillTriangle(73, Y(18), 76, Y(18), 74.5, Y(23));
    g.lineStyle(1.5, GLOW, 0.9).lineBetween(70, Y(2), 70, Y(9));
    // espada gigante y brazo de delante
    const handBy = { walk: [40, 58, 2.2, 40], raise: [44, 18, -2.5, 46], slam: [34, 48, 1.9, 46] }[pose];
    const [hx, hy0, ang, len] = handBy;
    const hy = Y(hy0);
    g.lineStyle(11, ARM).lineBetween(52, Y(32), hx, hy);
    g.fillStyle(0x455a64).fillCircle(hx, hy, 7);
    const ux = Math.cos(ang);
    const uy = Math.sin(ang);
    const tip = { x: hx + ux * len, y: hy + uy * len };
    g.fillStyle(0x90a4ae).fillPoints([{ x: hx - uy * 6, y: hy + ux * 6 }, tip, { x: hx + uy * 6, y: hy - ux * 6 }], true);
    g.lineStyle(2, GLOW, 0.9).lineBetween(hx, hy, tip.x, tip.y);
    g.lineStyle(5, 0xffd54f).lineBetween(hx - uy * 11, hy + ux * 11, hx + uy * 11, hy - ux * 11);
    g.lineStyle(5, 0x3e2723).lineBetween(hx, hy, hx - ux * 12, hy - uy * 12);
  };
  [0, 1, 2].forEach((f) => gen('titan' + f, 120, 122, (gg) => drawTitan(gg, { f })));
  gen('titanRaise', 120, 122, (gg) => drawTitan(gg, { pose: 'raise' }));
  gen('titanSlam', 120, 122, (gg) => drawTitan(gg, { pose: 'slam' }));

  // ---------- Colmillo lanzado por el lobo (30x12; la punta mira a la izquierda) ----------
  gen('fang', 30, 12, (gg) => {
    gg.fillStyle(0xb2ff59, 0.3).fillEllipse(15, 6, 30, 12);
    gg.fillStyle(0xeceff1).fillPoints([{ x: 0, y: 6 }, { x: 22, y: 0.5 }, { x: 30, y: 6 }, { x: 22, y: 11.5 }], true);
    gg.fillStyle(0xcfd8dc).fillPoints([{ x: 0, y: 6 }, { x: 22, y: 6 }, { x: 22, y: 11.5 }], true);
  });

  // ---------- Suelo rocoso (128x80, tileable) ----------
  gen('ground', 128, 80, (gg) => {
    gg.fillStyle(0x4a4452).fillRect(0, 0, 128, 80);
    gg.fillStyle(0x6f687d).fillRect(0, 0, 128, 7);
    gg.fillStyle(0x38333f);
    for (let i = 0; i < 9; i++) {
      gg.fillRoundedRect(Phaser.Math.Between(4, 100), Phaser.Math.Between(14, 66), Phaser.Math.Between(16, 28), Phaser.Math.Between(8, 14), 3);
    }
    gg.fillStyle(0x5a5466);
    for (let i = 0; i < 6; i++) {
      gg.fillRect(Phaser.Math.Between(0, 120), Phaser.Math.Between(12, 70), 6, 3);
    }
  });

  // ---------- Rocas decorativas ----------
  const rocks = [
    [{ x: 0, y: 40 }, { x: 8, y: 14 }, { x: 28, y: 4 }, { x: 52, y: 16 }, { x: 60, y: 40 }],
    [{ x: 0, y: 50 }, { x: 14, y: 20 }, { x: 22, y: 0 }, { x: 36, y: 22 }, { x: 44, y: 50 }],
    [{ x: 0, y: 30 }, { x: 18, y: 10 }, { x: 70, y: 6 }, { x: 90, y: 30 }],
  ];
  rocks.forEach((pts, i) => {
    const w = Math.max(...pts.map((p) => p.x)) + 1;
    const h = Math.max(...pts.map((p) => p.y)) + 1;
    gen('rock' + i, w, h, (gg) => {
      gg.fillStyle(0x5b5468).fillPoints(pts, true);
      gg.fillStyle(0x7d7590).fillPoints([pts[1], pts[2], pts[3], { x: pts[2].x, y: pts[2].y + 8 }], true);
    });
  });

  // ---------- Guardián: villano humano (44x64; mira a la izquierda, se escala x1.5 en el juego) ----------
  // guard0 = quieto, guard1/guard2 = pasos, guardCharge = embistiendo (agachado, zancada larga)
  const drawVillain = (g, o) => {
    const { dy = 0, l1 = 0, l2 = 0, arm = 0, cape = 0, charge = false } = o;
    const Y = (v) => v + dy;
    // capa oscura que ondea detrás (hacia la derecha)
    g.fillStyle(0x7f0000).fillPoints([{ x: 26, y: Y(26) }, { x: 34, y: Y(26) }, { x: 43 + cape * 0.3, y: 60 }, { x: 33 + cape, y: 62 }, { x: 28, y: 56 }], true);
    g.fillStyle(0x4a0000).fillPoints([{ x: 30, y: Y(26) }, { x: 34, y: Y(26) }, { x: 43 + cape * 0.3, y: 60 }, { x: 38, y: 56 }], true);
    // piernas: pantalón negro con ribete morado y botas con pinchos
    const leg = (x) => {
      g.fillStyle(0x212121).fillRect(x, 44, 7, 14);
      g.fillStyle(0x6a1b9a).fillRect(x, 44, 1.5, 14);
      g.fillStyle(0x111111).fillRect(x - 3, 57, 11, 7);
      g.fillStyle(0xb0bec5).fillTriangle(x - 3, 58, x - 3, 63, x - 6, 60.5);
    };
    leg(14 + l1);
    leg(24 + l2);
    // brazo de atrás
    g.fillStyle(0x1a1a24).fillRect(24, Y(30), 9, 4);
    g.fillStyle(0x455a64).fillRect(31, Y(29.5), 4, 5);
    // abrigo largo, abertura morada, cinturón con hebilla de calavera, insignia roja
    g.fillStyle(0x2b2b3a).fillRoundedRect(12, Y(24), 21, 24, 3);
    g.fillStyle(0x1a1a24).fillRect(26, Y(24), 7, 24);
    g.fillStyle(0x2b2b3a);
    g.fillTriangle(12, Y(46), 18, Y(46), 14, Y(53));
    g.fillTriangle(24, Y(46), 31, Y(46), 29, Y(52));
    g.lineStyle(1.5, 0x6a1b9a).lineBetween(21, Y(26), 21, Y(46));
    g.fillStyle(0x6a1b9a).fillRect(12, Y(41), 21, 3);
    g.fillStyle(0xeceff1).fillCircle(21, Y(42.5), 2.2);
    g.fillStyle(0x111111).fillRect(20, Y(42), 1, 1).fillRect(22, Y(42), 1, 1);
    g.fillStyle(0xd50000).fillTriangle(16, Y(30), 22, Y(30), 19, Y(36));
    // cuello alto y cuello
    g.fillStyle(0x6a1b9a).fillPoints([{ x: 15, y: Y(22) }, { x: 27, y: Y(22) }, { x: 29, y: Y(27) }, { x: 13, y: Y(27) }], true);
    g.fillStyle(0xe0b090).fillRect(18, Y(20), 6, 4);
    // brazo de adelante con guantelete rojo y hombrera con pinchos
    g.fillStyle(0x1a1a24).fillRect(5, Y(28) + arm, 10, 5);
    g.fillStyle(0x455a64).fillRect(1, Y(27.5) + arm, 6, 6);
    g.fillStyle(0xff1744, charge ? 0.7 : 0.45).fillCircle(2.5, Y(30.5) + arm, charge ? 5.5 : 4.5);
    g.fillStyle(0xffcdd2).fillCircle(2.5, Y(30.5) + arm, 1.5);
    g.fillStyle(0x37474f).fillCircle(14, Y(26.5), 5.5);
    g.fillStyle(0xb0bec5);
    g.fillTriangle(9.5, Y(24), 12, Y(18.5), 14.5, Y(23));
    g.fillTriangle(15, Y(23), 18, Y(19), 18.5, Y(24.5));
    // cabeza: pelo engominado, ceja furiosa, ojo amarillo, parche con cicatriz, nariz, colmillo y perilla
    g.fillStyle(0xf0c8a8).fillCircle(21, Y(14), 8.5);
    g.fillStyle(0x111111).fillPoints([{ x: 12, y: Y(12) }, { x: 15, y: Y(5) }, { x: 22, y: Y(3.5) }, { x: 29, y: Y(7) }, { x: 30, y: Y(15) }, { x: 26, y: Y(9) }, { x: 20, y: Y(8.5) }, { x: 16, y: Y(10) }], true);
    g.fillStyle(0xffffff).fillEllipse(15.5, Y(13.5), 4.4, 3.4);
    g.fillStyle(0xffd600).fillCircle(14.8, Y(13.5), 1.5);
    g.fillStyle(0x000000).fillCircle(14.6, Y(13.5), 0.8);
    g.lineStyle(1.8, 0x111111).lineBetween(19, Y(10), 11.8, Y(12.2));
    g.fillStyle(0x111111).fillCircle(23, Y(13.5), 2.9);
    g.lineStyle(1, 0x111111).lineBetween(25.5, Y(12.5), 29.5, Y(9.5));
    g.lineStyle(1.2, 0x8d3a3a).lineBetween(21.5, Y(9.5), 24.5, Y(17.5));
    g.fillStyle(0xdba98a).fillTriangle(12.5, Y(15.5), 9, Y(19.5), 13.5, Y(19.5));
    g.lineStyle(1.5, 0x111111).lineBetween(11, Y(20.2), 16, Y(20.8));
    g.lineStyle(1.3, 0x5d2a2a).lineBetween(11.5, Y(21.8), 17, Y(22.2));
    g.fillStyle(0xffffff).fillTriangle(13, Y(22), 14.5, Y(22), 13.7, Y(24));
    g.fillStyle(0x111111).fillTriangle(11.5, Y(23), 17.5, Y(23), 14.5, Y(28));
    if (charge) {
      g.lineStyle(1.5, 0xffffff, 0.5);
      g.lineBetween(36, Y(30), 44, Y(30));
      g.lineBetween(38, Y(36), 44, Y(36));
    }
  };
  const villainPoses = {
    guard0: {},
    guard1: { dy: 1, l1: -4, l2: 4, arm: -2, cape: 2 },
    guard2: { l1: 4, l2: -4, arm: 2, cape: -2 },
    guardCharge: { dy: 3, l1: -7, l2: 7, arm: -3, cape: 5, charge: true },
  };
  Object.entries(villainPoses).forEach(([key, pose]) => gen(key, 44, 64, (gg) => drawVillain(gg, pose)));

  // ---------- Pilar de piedra (40x66): cobertura contra las embestidas ----------
  gen('pillar', 40, 66, (gg) => {
    gg.fillStyle(0x546e7a).fillRect(0, 0, 40, 8).fillRect(0, 58, 40, 8);
    gg.fillStyle(0x78909c).fillRect(5, 8, 30, 50);
    gg.fillStyle(0x90a4ae).fillRect(5, 8, 5, 50);
    gg.fillStyle(0x607d8b).fillRect(29, 8, 6, 50);
    gg.lineStyle(1, 0x455a64);
    gg.lineBetween(5, 21, 35, 21);
    gg.lineBetween(5, 34, 35, 34);
    gg.lineBetween(5, 47, 35, 47);
    gg.lineBetween(18, 21, 18, 34);
    gg.lineBetween(24, 34, 24, 47);
    gg.lineStyle(1, 0x37474f).lineBetween(26, 9, 22, 18);
    gg.fillStyle(0x558b2f, 0.8).fillRect(5, 54, 9, 4);
  });

  // ---------- Casa (exterior, 180x150): la puerta queda centrada en x=90 ----------
  gen('house', 180, 150, (gg) => {
    gg.fillStyle(0x5d4037).fillRect(132, 8, 18, 44);
    gg.fillStyle(0x3e2723).fillRect(130, 6, 22, 5);
    gg.fillStyle(0x6d4c41).fillRect(12, 54, 156, 96);
    gg.lineStyle(1, 0x4e342e);
    for (let y = 62; y < 150; y += 12) gg.lineBetween(12, y, 168, y);
    gg.fillStyle(0x000000, 0.15).fillRect(150, 54, 18, 96);
    gg.fillStyle(0x4e342e).fillPoints([{ x: 0, y: 58 }, { x: 90, y: 2 }, { x: 180, y: 58 }], true);
    gg.lineStyle(1, 0x2b1b17);
    for (let i = 1; i < 5; i++) {
      const k = i / 5;
      gg.lineBetween(90 - 90 * k, 2 + 56 * k, 90 + 90 * k, 2 + 56 * k); // hiladas de tejas, dentro del triángulo del techo
    }
    gg.lineStyle(2, 0x2b1b17).strokePoints([{ x: 0, y: 58 }, { x: 90, y: 2 }, { x: 180, y: 58 }], false);
    const win = (x) => {
      gg.fillStyle(0x3e2723).fillRect(x - 2, 76, 34, 34);
      gg.fillStyle(0xffca28).fillRect(x, 78, 30, 30);
      gg.fillStyle(0xfff59d, 0.6).fillRect(x, 78, 30, 12);
      gg.fillStyle(0x3e2723).fillRect(x + 14, 78, 2, 30).fillRect(x, 92, 30, 2);
    };
    win(24);
    win(126);
    gg.fillStyle(0x3e2723).fillRect(72, 92, 36, 58);
    gg.fillStyle(0x5d4037).fillRect(75, 95, 30, 55);
    gg.fillStyle(0x4e342e).fillRect(89, 95, 2, 55);
    gg.fillStyle(0xffd54f).fillCircle(100, 125, 2.2);
    gg.fillStyle(0x546e7a).fillRect(66, 146, 48, 4);
  });

  // ---------- Interior de la casa ----------
  gen('wall', 64, 64, (gg) => {
    gg.fillStyle(0x3b2a4a).fillRect(0, 0, 64, 64);
    gg.fillStyle(0x46335a);
    for (let x = 0; x < 64; x += 16) gg.fillRect(x, 0, 8, 64);
    gg.fillStyle(0x56406c).fillPoints([{ x: 16, y: 32 }, { x: 24, y: 24 }, { x: 32, y: 32 }, { x: 24, y: 40 }], true);
    gg.fillPoints([{ x: 48, y: 8 }, { x: 56, y: 0 }, { x: 64, y: 8 }, { x: 56, y: 16 }], true);
  });
  gen('plank', 64, 80, (gg) => {
    gg.fillStyle(0x6d4c41).fillRect(0, 0, 64, 80);
    gg.fillStyle(0x8d6e63).fillRect(0, 0, 64, 6);
    gg.lineStyle(1, 0x4e342e);
    gg.lineBetween(0, 20, 64, 20);
    gg.lineBetween(0, 44, 64, 44);
    gg.lineBetween(0, 66, 64, 66);
    gg.lineBetween(32, 6, 32, 20);
    gg.lineBetween(10, 20, 10, 44);
    gg.lineBetween(48, 44, 48, 66);
  });
  gen('window', 64, 84, (gg) => {
    gg.fillStyle(0x4e342e).fillRect(0, 0, 64, 84);
    gg.fillGradientStyle(0x0b1026, 0x0b1026, 0x3949ab, 0x3949ab, 1);
    gg.fillRect(6, 6, 52, 66);
    gg.fillStyle(0xfff3c4).fillCircle(42, 24, 8);
    gg.fillStyle(0xffffff, 0.9).fillRect(14, 16, 2, 2).fillRect(24, 34, 2, 2).fillRect(48, 48, 2, 2);
    gg.fillStyle(0x4e342e).fillRect(30, 6, 4, 66).fillRect(6, 38, 52, 4);
    gg.fillStyle(0x6d4c41).fillRect(0, 74, 64, 10);
  });
  gen('shelf', 72, 110, (gg) => {
    gg.fillStyle(0x5d4037).fillRect(0, 0, 72, 110);
    gg.fillStyle(0x3e2723).fillRect(4, 4, 64, 102);
    const cols = [0xc62828, 0x1565c0, 0x2e7d32, 0xf9a825, 0x6a1b9a, 0x00838f];
    [4, 38, 72].forEach((y, r) => {
      let x = 6;
      for (let i = 0; x < 62; i++) {
        const w = 5 + ((i + r) % 3) * 2;
        const h = 24 + ((i * 3 + r) % 4) * 2;
        gg.fillStyle(cols[(i + r * 2) % cols.length]).fillRect(x, y + 32 - h, w, h);
        x += w + 1;
      }
      gg.fillStyle(0x5d4037).fillRect(4, y + 32, 64, 4);
    });
  });
  gen('rug', 160, 12, (gg) => {
    gg.fillStyle(0x8e0000).fillRect(0, 0, 160, 12);
    gg.fillStyle(0xffd54f).fillRect(0, 0, 160, 2).fillRect(0, 10, 160, 2);
    gg.fillStyle(0xffd54f, 0.7);
    for (let x = 8; x < 160; x += 16) gg.fillRect(x, 5, 6, 2);
  });
  gen('doorIn', 44, 92, (gg) => {
    gg.fillStyle(0x3e2723).fillRect(0, 0, 44, 92);
    gg.fillStyle(0x6d4c41).fillRect(4, 4, 36, 88);
    gg.fillStyle(0x5d4037).fillRect(8, 10, 12, 32).fillRect(24, 10, 12, 32).fillRect(8, 48, 12, 36).fillRect(24, 48, 12, 36);
    gg.fillStyle(0xffd54f).fillCircle(34, 52, 2.4);
  });
  gen('chest', 46, 38, (gg) => {
    gg.fillStyle(0x8d6e63).fillRect(0, 16, 46, 22);
    gg.fillStyle(0x6d4c41).fillRoundedRect(0, 2, 46, 18, 6);
    gg.fillStyle(0xffd54f).fillRect(8, 2, 5, 36).fillRect(33, 2, 5, 36);
    gg.fillStyle(0xffd54f).fillRect(19, 15, 8, 9);
    gg.fillStyle(0x3e2723).fillCircle(23, 19, 1.6);
    gg.lineStyle(1, 0x3e2723).strokeRect(0, 2, 46, 36);
  });
  gen('chestOpen', 46, 38, (gg) => {
    gg.fillStyle(0x6d4c41).fillPoints([{ x: 2, y: 14 }, { x: 44, y: 14 }, { x: 40, y: 1 }, { x: 6, y: 1 }], true);
    gg.fillStyle(0xffee58, 0.65).fillRect(5, 12, 36, 7);
    gg.fillStyle(0x8d6e63).fillRect(0, 18, 46, 20);
    gg.fillStyle(0x3e2723).fillRect(3, 18, 40, 4);
    gg.fillStyle(0xffd54f).fillRect(8, 18, 5, 20).fillRect(33, 18, 5, 20);
    gg.lineStyle(1, 0x3e2723).strokeRect(0, 18, 46, 20);
  });
  gen('scroll', 22, 28, (gg) => {
    gg.fillStyle(0xf5e6b8).fillRect(4, 4, 14, 20);
    gg.fillStyle(0xe0cc92).fillEllipse(11, 4, 18, 6).fillEllipse(11, 24, 18, 6);
    gg.fillStyle(0xd32f2f).fillRect(4, 12, 14, 3);
    gg.fillStyle(0x8d6e63).fillRect(7, 7, 8, 1).fillRect(7, 18, 8, 1).fillRect(7, 21, 6, 1);
  });

  // ---------- Disparo poderoso (40x22) ----------
  gen('boltPower', 40, 22, (gg) => {
    gg.fillStyle(0xff6f00, 0.35).fillEllipse(20, 11, 40, 22);
    gg.fillStyle(0xffa726).fillEllipse(20, 11, 30, 15);
    gg.fillStyle(0xffee58).fillEllipse(23, 11, 20, 9);
    gg.fillStyle(0xffffff).fillEllipse(26, 11, 10, 4);
  });

  // ---------- Mentor (44x64): mago anciano con bastón; mira a la derecha (en el juego se voltea) ----------
  gen('mentor', 44, 64, (gg) => {
    // bastón con orbe
    gg.fillStyle(0x8d6e63).fillRect(37, 9, 3, 53);
    gg.fillStyle(0x80deea, 0.35).fillCircle(38.5, 8, 6);
    gg.fillStyle(0x80deea).fillCircle(38.5, 8, 3.5);
    gg.fillStyle(0xffffff).fillCircle(37.8, 7.3, 1.4);
    // túnica con dobladillo y cinturón dorados
    gg.fillStyle(0x5e35b1).fillPoints([{ x: 15, y: 26 }, { x: 29, y: 26 }, { x: 36, y: 62 }, { x: 8, y: 62 }], true);
    gg.fillStyle(0x4527a0).fillPoints([{ x: 24, y: 26 }, { x: 29, y: 26 }, { x: 36, y: 62 }, { x: 27, y: 62 }], true);
    gg.fillStyle(0xffd54f).fillRect(8, 59, 28, 3);
    gg.fillRect(15, 44, 14, 2);
    // estrella en el pecho
    const star = [];
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? 4.5 : 2;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      star.push({ x: 22 + Math.cos(a) * r, y: 35 + Math.sin(a) * r });
    }
    gg.fillStyle(0xffd54f).fillPoints(star, true);
    // brazo con manga ancha hacia el bastón
    gg.fillStyle(0x5e35b1).fillRect(27, 29, 9, 6);
    gg.fillStyle(0x4527a0).fillRect(27, 33, 9, 2);
    gg.fillStyle(0xf0c8a0).fillRect(35, 30, 4, 4);
    // cabeza, pelo blanco, cejas, gafas
    gg.fillStyle(0xe8b48a).fillRect(19, 22, 6, 4);
    gg.fillStyle(0xf0c8a0).fillCircle(22, 17, 8);
    gg.fillStyle(0xeceff1).fillCircle(14.5, 17, 3.2).fillCircle(29.5, 17, 3.2);
    gg.lineStyle(2, 0xeceff1).lineBetween(16.5, 12.2, 21, 11.6);
    gg.lineBetween(23.5, 11.6, 28, 12.2);
    gg.lineStyle(1, 0xffd54f).strokeCircle(19, 16.2, 3.3);
    gg.strokeCircle(26, 16.2, 3.3);
    gg.lineBetween(22.3, 16.2, 22.7, 16.2);
    gg.fillStyle(0x3e2723).fillCircle(19.6, 16.4, 1).fillCircle(26.6, 16.4, 1);
    gg.fillStyle(0xdba37a).fillCircle(22.5, 19.6, 1.6);
    // sombrero puntiagudo
    gg.fillStyle(0x4527a0).fillEllipse(22, 10, 24, 4.5);
    gg.fillStyle(0x5e35b1).fillPoints([{ x: 14, y: 10 }, { x: 30, y: 10 }, { x: 26, y: 3 }, { x: 23, y: 1 }, { x: 19, y: 3 }], true);
    gg.fillStyle(0xffd54f).fillRect(14.5, 8, 15, 2);
    // barba y bigote
    gg.fillStyle(0xeceff1).fillPoints([{ x: 14, y: 19 }, { x: 30, y: 19 }, { x: 28, y: 29 }, { x: 22, y: 41 }, { x: 16, y: 29 }], true);
    gg.fillStyle(0xcfd8dc).fillPoints([{ x: 22, y: 41 }, { x: 28, y: 29 }, { x: 30, y: 19 }, { x: 25, y: 30 }], true);
    gg.fillStyle(0xffffff).fillEllipse(22, 21, 10, 3.5);
  });

  // ---------- Jaula (84x100) ----------
  gen('cage', 84, 100, (gg) => {
    gg.fillStyle(0x37474f).fillRect(0, 0, 84, 8).fillRect(0, 92, 84, 8);
    gg.fillStyle(0x546e7a).fillRect(0, 0, 84, 3);
    for (let x = 6; x <= 78; x += 12) {
      gg.fillStyle(0x78909c).fillRect(x - 1.5, 8, 3, 84);
      gg.fillStyle(0xb0bec5).fillRect(x - 1.5, 8, 1, 84);
    }
    gg.fillStyle(0x455a64).fillRect(0, 34, 84, 3).fillRect(0, 64, 84, 3);
    gg.lineStyle(2, 0xffd54f).strokeCircle(42, 67, 4);
    gg.fillStyle(0xffd54f).fillRect(36, 68, 12, 11);
    gg.fillStyle(0x3e2723).fillCircle(42, 72.5, 2).fillRect(41, 72.5, 2, 4);
  });

  // ---------- Objetos de curación ----------
  gen('heartItem', 20, 18, (gg) => {
    gg.fillStyle(0xe53935).fillCircle(6, 6, 5.5).fillCircle(14, 6, 5.5).fillTriangle(0.8, 8, 19.2, 8, 10, 17.5);
    gg.fillStyle(0xffcdd2, 0.9).fillCircle(5, 4.5, 1.7);
    gg.lineStyle(1, 0x8e0000).strokeTriangle(0.8, 8, 19.2, 8, 10, 17.5);
  });
  gen('potion', 18, 26, (gg) => {
    gg.fillStyle(0x8d6e63).fillRect(6, 0, 6, 3);
    gg.fillStyle(0xcfd8dc, 0.6).fillRect(7, 3, 4, 6);
    gg.fillStyle(0xcfd8dc, 0.55).fillRoundedRect(1, 8, 16, 17, 6);
    gg.fillStyle(0xe53935).fillRoundedRect(2, 13, 14, 11, 5);
    gg.fillStyle(0xffffff).fillRect(8, 15, 2, 7).fillRect(6, 17.5, 6, 2);
    gg.fillStyle(0xffffff, 0.7).fillRect(3, 10, 2, 5);
  });

  // ---------- Bola de fuego del zombi rojo (20x20) ----------
  gen('bruteShot', 20, 20, (gg) => {
    gg.fillStyle(0xff5722, 0.35).fillCircle(10, 10, 10);
    gg.fillStyle(0xff7043).fillCircle(10, 10, 7);
    gg.fillStyle(0xffca28).fillCircle(10, 10, 4);
    gg.fillStyle(0xffffff).fillCircle(9, 9, 1.8);
  });

  // ---------- Gema de poder (18x24) ----------
  gen('gem', 18, 24, (gg) => {
    const pts = [{ x: 9, y: 1 }, { x: 17, y: 9 }, { x: 9, y: 23 }, { x: 1, y: 9 }];
    gg.fillStyle(0x26c6da).fillPoints(pts, true);
    gg.fillStyle(0xb2ebf2).fillPoints([{ x: 9, y: 1 }, { x: 17, y: 9 }, { x: 9, y: 9 }, { x: 1, y: 9 }], true);
    gg.fillStyle(0x00acc1).fillPoints([{ x: 9, y: 9 }, { x: 17, y: 9 }, { x: 9, y: 23 }], true);
    gg.lineStyle(1, 0x006064).strokePoints(pts, true);
  });

  // ---------- Disparo del jefe (24x24) ----------
  gen('bossShot', 24, 24, (gg) => {
    gg.fillStyle(0x76ff03, 0.35).fillCircle(12, 12, 12);
    gg.fillStyle(0xb2ff59).fillCircle(12, 12, 8);
    gg.fillStyle(0xffffff).fillCircle(11, 11, 3);
  });

  // ---------- Obstáculos que hay que saltar ----------
  const obstacles = [
    { w: 58, h: 44, pts: [{ x: 1, y: 43 }, { x: 4, y: 22 }, { x: 16, y: 6 }, { x: 36, y: 1 }, { x: 52, y: 14 }, { x: 57, y: 43 }] },
    { w: 48, h: 58, pts: [{ x: 1, y: 57 }, { x: 6, y: 30 }, { x: 14, y: 8 }, { x: 30, y: 1 }, { x: 44, y: 24 }, { x: 47, y: 57 }] },
  ];
  obstacles.forEach((o, i) =>
    gen('obs' + i, o.w, o.h, (gg) => {
      gg.fillStyle(0x6a6280).fillPoints(o.pts, true);
      gg.fillStyle(0x8f87a8).fillPoints([o.pts[1], o.pts[2], o.pts[3], { x: o.pts[3].x - 2, y: o.pts[3].y + 14 }, { x: o.pts[1].x + 8, y: o.pts[1].y + 6 }], true);
      gg.lineStyle(2, 0x2b2638).strokePoints(o.pts, true);
      gg.lineStyle(1, 0x2b2638).lineBetween(o.w * 0.45, o.h * 0.35, o.w * 0.55, o.h * 0.75);
    })
  );

  // ================= ETAPA 5: vista de espaldas y titán colosal =================
  // ---------- Niño de espaldas (52x64): capa roja, pelo castaño, botas azules ----------
  // l1/l2 = paso, up1/up2 = pie levantado, cape = vaivén de la capa, cast = brazo derecho arriba con magia
  const drawKidBack = (g, o) => {
    const { dy = 0, l1 = 0, l2 = 0, up1 = 0, up2 = 0, cape = 0, cast = false, armor = false } = o;
    const Y = (v) => v + dy;
    const leg = (x, up) => {
      g.fillStyle(0x1565c0).fillRect(x, 45, 7, 13 - up);
      g.fillStyle(0xffd600).fillRect(x - 1, 56 - up, 9, 2);
      g.fillStyle(0x1e88e5).fillRect(x - 1, 58 - up, 9, 6);
      if (armor) g.fillStyle(0x90a4ae).fillRect(x, 48, 7, 6 - Math.min(up, 4));
    };
    leg(18 + l1, up1);
    leg(27 + l2, up2);
    // torso y cinturón
    g.fillStyle(0x1565c0).fillRoundedRect(16, Y(24), 20, 23, 4);
    g.fillStyle(0xffd600).fillRect(16, Y(42), 20, 4);
    // brazo izquierdo, colgando
    g.fillStyle(0x1565c0).fillRect(11, Y(26), 6, 13);
    g.fillStyle(0xffd600).fillRect(11, Y(37), 6, 2);
    g.fillStyle(0xffcc99).fillCircle(14, Y(41), 2.8);
    // brazo derecho: abajo, o arriba lanzando magia hacia el fondo
    if (cast) {
      g.fillStyle(0x1565c0).fillRect(35, Y(8), 6, 19);
      g.fillStyle(0xffd600).fillRect(35, Y(8), 6, 2);
      g.fillStyle(0xffcc99).fillCircle(38, Y(5), 3);
      g.fillStyle(0x4dd0e1, 0.35).fillCircle(38, Y(3), 8);
      g.fillStyle(0x80deea, 0.8).fillCircle(38, Y(3), 5);
      g.fillStyle(0xffffff).fillCircle(38, Y(3), 2.4);
    } else {
      g.fillStyle(0x1565c0).fillRect(35, Y(26), 6, 13);
      g.fillStyle(0xffd600).fillRect(35, Y(37), 6, 2);
      g.fillStyle(0xffcc99).fillCircle(38, Y(41), 2.8);
      g.fillStyle(0x80deea, 0.7).fillCircle(38, Y(42), 3.5);
    }
    // capa: tapa la espalda y ondea
    const cp = [
      { x: 17, y: Y(23) }, { x: 35, y: Y(23) },
      { x: 39 + cape, y: 55 }, { x: 33 + cape, y: 58 }, { x: 26 + cape, y: 56 }, { x: 19 + cape, y: 58 }, { x: 13 + cape, y: 55 },
    ];
    g.fillStyle(0xd32f2f).fillPoints(cp, true);
    g.fillStyle(0xa31515).fillPoints([{ x: 24, y: Y(26) }, { x: 28, y: Y(26) }, { x: 29 + cape, y: 56 }, { x: 23 + cape, y: 56 }], true);
    g.lineStyle(1, 0xef5350).strokePoints(cp, true);
    g.fillStyle(0xffd600).fillCircle(18, Y(24), 2).fillCircle(34, Y(24), 2); // broches de la capa
    if (armor) {
      g.fillStyle(0xb0bec5).fillCircle(15, Y(26), 5).fillCircle(37, Y(26), 5);
      g.lineStyle(1, 0xffd600).strokeCircle(15, Y(26), 5).strokeCircle(37, Y(26), 5);
    }
    // cabeza de espaldas: orejas, nuca y pelo
    g.fillStyle(0xe0a87c).fillRect(23, Y(19), 6, 5);
    g.fillStyle(0xffcc99).fillCircle(17.5, Y(14), 2.4).fillCircle(34.5, Y(14), 2.4);
    g.fillStyle(0x4e342e).fillCircle(26, Y(12), 9.5);
    g.fillTriangle(17, Y(10), 22, Y(1), 26, Y(6));
    g.fillTriangle(24, Y(4), 30, Y(0), 33, Y(8));
    g.fillTriangle(17, Y(16), 26, Y(20), 35, Y(16));
    g.fillStyle(0x6d4c41).fillTriangle(22, Y(6), 27, Y(3), 26, Y(10));
    if (armor) {
      g.fillStyle(0xb0bec5).fillEllipse(26, Y(9), 21, 14);
      g.fillStyle(0xeceff1).fillEllipse(22, Y(6), 7, 4);
      g.lineStyle(1.2, 0x546e7a).strokeEllipse(26, Y(9), 21, 14);
      g.fillStyle(0xd32f2f).fillRect(25, Y(1), 3, 9); // penacho
    }
  };
  const kidBackPoses = {
    kidB0: {},
    kidB1: { dy: 1, l1: -2, up1: 4, cape: -2 },
    kidB2: { cape: 1 },
    kidB3: { dy: 1, l2: 2, up2: 4, cape: 2 },
    kidBJump: { l1: -2, l2: 2, up1: 5, up2: 5, cape: -3 },
    kidBCast: { cast: true, cape: 1 },
  };
  Object.entries(kidBackPoses).forEach(([key, pose]) => {
    gen(key, 52, 64, (gg) => drawKidBack(gg, pose));
    gen(key + 'A', 52, 64, (gg) => drawKidBack(gg, { ...pose, armor: true }));
  });

  // ---------- Amigo de espaldas (52x64): pañuelo rojo, espada en la derecha ----------
  const drawAllyBack = (g, o) => {
    const { f = 0, attack = false, armor = false } = o;
    const l1 = [0, -3, 3][f];
    const l2 = [0, 3, -3][f];
    const dy = [0, 1, 0][f];
    const Y = (v) => v + dy;
    g.fillStyle(0x37474f).fillRect(18 + l1, 44, 7, 15).fillRect(27 + l2, 44, 7, 15);
    g.fillStyle(0x3e2723).fillRect(17 + l1, 58, 9, 6).fillRect(26 + l2, 58, 9, 6);
    g.fillStyle(0x6d4c41).fillRoundedRect(16, Y(24), 20, 22, 3);
    g.fillStyle(0x5d4037).fillRect(25, Y(25), 2, 20);
    g.fillStyle(0x3e2723).fillRect(16, Y(41), 20, 3);
    g.fillStyle(0x6d4c41).fillRect(11, Y(26), 6, 13);
    g.fillStyle(0xf0c8a0).fillCircle(14, Y(41), 2.6);
    if (armor) {
      g.fillStyle(0xb0bec5).fillRoundedRect(16, Y(24), 20, 15, 3);
      g.lineStyle(1.2, 0xffd600).strokeRoundedRect(16, Y(24), 20, 15, 3);
    }
    // brazo derecho con espada (en reposo apunta arriba; al atacar, alzada sobre la cabeza)
    const hx = 38;
    const hy = attack ? Y(6) : Y(36);
    g.fillStyle(0x6d4c41).fillRect(35, Math.min(hy, Y(26)), 6, Math.abs(Y(26) - hy) + 4);
    g.fillStyle(0xf0c8a0).fillCircle(hx, hy, 2.8);
    const len = attack ? 26 : 22;
    const ang = attack ? -1.25 : -1.15;
    const ux = Math.cos(ang);
    const uy = Math.sin(ang);
    g.fillStyle(0xcfd8dc).fillPoints([{ x: hx - uy * 2, y: hy + ux * 2 }, { x: hx + ux * len, y: hy + uy * len }, { x: hx + uy * 2, y: hy - ux * 2 }], true);
    g.lineStyle(3, 0x8d6e63).lineBetween(hx - 5, hy, hx + 5, hy);
    if (armor) g.fillStyle(0x90a4ae).fillCircle(15, Y(26), 4.5).fillCircle(37, Y(26), 4.5);
    // cabeza de espaldas con pañuelo rojo y sus puntas
    g.fillStyle(0xf0c8a0).fillRect(23, Y(19), 6, 5);
    g.fillStyle(0xf0c8a0).fillCircle(17.5, Y(14), 2.2).fillCircle(34.5, Y(14), 2.2);
    g.fillStyle(0x4e342e).fillCircle(26, Y(13), 9);
    if (armor) {
      g.fillStyle(0xb0bec5).fillEllipse(26, Y(9), 20, 13);
      g.lineStyle(1.2, 0x546e7a).strokeEllipse(26, Y(9), 20, 13);
    }
    g.fillStyle(0xd32f2f).fillRect(17, Y(9), 18, 3);
    g.fillTriangle(24, Y(11), 20, Y(21), 25, Y(19));
    g.fillTriangle(27, Y(11), 30, Y(22), 25, Y(19));
  };
  [0, 1, 2].forEach((f) => {
    gen('allyB' + f, 52, 64, (gg) => drawAllyBack(gg, { f }));
    gen('allyBA' + f, 52, 64, (gg) => drawAllyBack(gg, { f, armor: true }));
  });
  gen('allyBAtk', 52, 64, (gg) => drawAllyBack(gg, { attack: true }));
  gen('allyBAAtk', 52, 64, (gg) => drawAllyBack(gg, { attack: true, armor: true }));

  // ---------- Escenario final: cielo oscuro, ruinas en el horizonte y suelo ----------
  gen('finalSky', 800, 600, (gg) => {
    const bands = [0x05030c, 0x08051a, 0x0d0722, 0x140a2a, 0x1d0c2e, 0x2a0d2c, 0x3a0f26, 0x4a1220];
    bands.forEach((c, i) => gg.fillStyle(c).fillRect(0, i * 60, 800, 61));
    gg.fillStyle(0x4a1220).fillRect(0, 480, 800, 120);
    for (let i = 0; i < 90; i++) {
      gg.fillStyle(0xffffff, Phaser.Math.FloatBetween(0.2, 0.8)).fillCircle(Phaser.Math.Between(0, 800), Phaser.Math.Between(0, 300), Phaser.Math.FloatBetween(0.6, 1.6));
    }
    gg.fillStyle(0xb71c1c, 0.25).fillCircle(660, 110, 70); // luna roja
    gg.fillStyle(0xe53935, 0.8).fillCircle(660, 110, 42);
    gg.fillStyle(0xc62828).fillCircle(648, 100, 9).fillCircle(672, 122, 6);
  });
  gen('finalRuins', 800, 190, (gg) => {
    // brillo rojo del horizonte, detrás de las ruinas
    gg.fillStyle(0xff3d00, 0.12).fillRect(0, 30, 800, 60);
    gg.fillStyle(0x0a0610);
    const top = [];
    for (let x = 0; x <= 800; x += 20) top.push({ x, y: 70 + Phaser.Math.Between(-8, 8) });
    gg.fillPoints([{ x: 0, y: 190 }, ...top, { x: 800, y: 190 }], true);
    // torres rotas
    [[40, 40, 60], [150, 26, 90], [300, 34, 40], [540, 30, 75], [690, 44, 100], [760, 22, 55]].forEach(([x, w, h]) => {
      gg.fillRect(x, 70 - h, w, h + 10);
      gg.fillTriangle(x, 70 - h, x + w * 0.4, 70 - h - 14, x + w * 0.7, 70 - h);
      gg.fillStyle(0xff6e40, 0.6).fillRect(x + w * 0.4, 70 - h * 0.6, 4, 6);
      gg.fillStyle(0x0a0610);
    });
  });
  gen('finalFloor', 800, 120, (gg) => {
    gg.fillStyle(0x1a1420).fillRect(0, 0, 800, 120);
    gg.fillStyle(0x2a2233).fillRect(0, 0, 800, 6);
    gg.lineStyle(1, 0x2f2638);
    for (let i = -10; i <= 10; i++) gg.lineBetween(400 + i * 30, 0, 400 + i * 120, 120); // líneas de fuga hacia el titán
    for (let y = 18; y < 120; y += y * 0.5) gg.lineBetween(0, y, 800, y);
    for (let i = 0; i < 40; i++) gg.fillStyle(0x0e0a12).fillCircle(Phaser.Math.Between(0, 800), Phaser.Math.Between(8, 118), Phaser.Math.FloatBetween(1, 3));
  });

  // ---------- Titán colosal (por piezas para animarlo) ----------
  const STONE = 0x2b2233;
  const STONE_L = 0x3d3147;
  const STONE_D = 0x1a141f;
  const CRACK = 0xd500f9;
  // Torso con hombros y brazos que bajan hacia las manos (560x340; la base queda bajo el horizonte)
  gen('colBody', 560, 340, (gg) => {
    gg.fillStyle(STONE_D).fillEllipse(80, 90, 150, 120).fillEllipse(480, 90, 150, 120); // hombros
    gg.fillStyle(STONE).fillPoints([{ x: 150, y: 40 }, { x: 410, y: 40 }, { x: 450, y: 140 }, { x: 400, y: 340 }, { x: 160, y: 340 }, { x: 110, y: 140 }], true);
    gg.fillStyle(STONE_L).fillPoints([{ x: 170, y: 50 }, { x: 280, y: 46 }, { x: 270, y: 150 }, { x: 150, y: 140 }], true);
    gg.fillStyle(STONE).fillEllipse(80, 80, 130, 100).fillEllipse(480, 80, 130, 100);
    gg.fillStyle(STONE_L).fillEllipse(70, 64, 70, 40).fillEllipse(470, 64, 70, 40);
    // brazos (de los hombros hacia abajo y afuera)
    gg.fillStyle(STONE_D).fillPoints([{ x: 30, y: 100 }, { x: 100, y: 110 }, { x: 70, y: 190 }, { x: 10, y: 180 }], true);
    gg.fillPoints([{ x: 530, y: 100 }, { x: 460, y: 110 }, { x: 490, y: 190 }, { x: 550, y: 180 }], true);
    // pinchos en los hombros
    [[40, 40], [80, 26], [120, 40], [440, 40], [480, 26], [520, 40]].forEach(([x, y]) => gg.fillStyle(STONE_D).fillTriangle(x - 12, y + 20, x, y - 30, x + 12, y + 20));
    // grietas brillantes
    gg.lineStyle(4, CRACK, 0.85);
    [[[200, 80], [230, 130], [215, 180], [240, 240]], [[360, 70], [340, 120], [370, 170]], [[60, 100], [80, 150], [60, 200]], [[500, 110], [480, 160], [500, 210]], [[180, 260], [220, 300], [200, 340]], [[380, 250], [350, 300]]].forEach((pts) => {
      gg.beginPath();
      gg.moveTo(pts[0][0], pts[0][1]);
      pts.slice(1).forEach(([x, y]) => gg.lineTo(x, y));
      gg.strokePath();
    });
    // hueco del núcleo (el núcleo es otra imagen)
    gg.fillStyle(0x0a0610).fillCircle(280, 150, 46);
    gg.lineStyle(5, STONE_D).strokeCircle(280, 150, 48);
  });
  gen('colCore', 90, 90, (gg) => {
    gg.fillStyle(0xd500f9, 0.3).fillCircle(45, 45, 45);
    gg.fillStyle(0xaa00ff).fillCircle(45, 45, 32);
    gg.fillStyle(0xe040fb).fillCircle(45, 45, 22);
    gg.fillStyle(0xffffff, 0.9).fillCircle(40, 40, 8);
  });
  const drawColHead = (gg, open) => {
    // cuernos
    gg.fillStyle(STONE_D).fillPoints([{ x: 40, y: 70 }, { x: 4, y: 4 }, { x: 60, y: 50 }], true);
    gg.fillPoints([{ x: 160, y: 70 }, { x: 196, y: 4 }, { x: 140, y: 50 }], true);
    // cráneo y mandíbula
    gg.fillStyle(STONE).fillRoundedRect(36, 30, 128, 120, 34);
    gg.fillStyle(STONE_L).fillRoundedRect(46, 36, 60, 40, 18);
    gg.fillStyle(STONE_D).fillRect(36, 70, 128, 14); // ceño
    if (open) {
      gg.fillStyle(0x1a0505).fillRoundedRect(62, 112, 76, 56, 14);
      gg.fillStyle(0xff6d00).fillEllipse(100, 145, 56, 34);
      gg.fillStyle(0xffd600).fillEllipse(100, 148, 30, 18);
      gg.fillStyle(STONE).fillRoundedRect(56, 158, 88, 26, 10);
    } else {
      gg.fillStyle(STONE).fillRoundedRect(56, 120, 88, 36, 10);
      gg.lineStyle(3, STONE_D).lineBetween(64, 132, 136, 132);
    }
    gg.fillStyle(0xe8e4d0);
    [70, 88, 106, 124].forEach((x) => gg.fillTriangle(x, open ? 112 : 126, x + 10, open ? 112 : 126, x + 5, open ? 124 : 136));
    gg.fillStyle(0x0a0610).fillEllipse(72, 96, 34, 22).fillEllipse(128, 96, 34, 22); // cuencas (los ojos son otra imagen)
    gg.lineStyle(3, CRACK, 0.8).lineBetween(100, 34, 92, 60).lineBetween(92, 60, 104, 74);
  };
  gen('colHead', 200, 190, (gg) => drawColHead(gg, false));
  gen('colHeadOpen', 200, 190, (gg) => drawColHead(gg, true));
  gen('colEye', 34, 20, (gg) => {
    gg.fillStyle(0xff1744, 0.4).fillEllipse(17, 10, 34, 20);
    gg.fillStyle(0xff5252).fillEllipse(17, 10, 22, 12);
    gg.fillStyle(0xffff8d).fillEllipse(17, 10, 8, 6);
  });
  // Mano gigante (puño con garras), mira hacia la derecha; la otra se voltea
  gen('colHand', 150, 160, (gg) => {
    gg.fillStyle(STONE_D).fillRoundedRect(30, 0, 70, 60, 16); // muñeca
    gg.fillStyle(STONE).fillRoundedRect(10, 40, 130, 90, 30);
    gg.fillStyle(STONE_L).fillRoundedRect(22, 48, 60, 30, 14);
    [20, 50, 80, 110].forEach((x) => {
      gg.fillStyle(STONE).fillRoundedRect(x, 110, 26, 36, 10);
      gg.fillStyle(0xe8e4d0).fillTriangle(x + 4, 142, x + 22, 142, x + 13, 160);
    });
    gg.lineStyle(3, CRACK, 0.8).lineBetween(60, 50, 80, 90).lineBetween(80, 90, 70, 120);
  });
  // Bola de fuego (se agranda al acercarse)
  gen('fireball', 48, 48, (gg) => {
    gg.fillStyle(0xff3d00, 0.35).fillCircle(24, 24, 24);
    gg.fillStyle(0xff6d00).fillCircle(24, 24, 17);
    gg.fillStyle(0xffab00).fillCircle(24, 24, 11);
    gg.fillStyle(0xffff8d).fillCircle(22, 22, 5);
  });
  // Corazón que cae del cielo (curación durante la pelea final)
  gen('skyHeart', 26, 24, (gg) => {
    gg.fillStyle(0xffffff, 0.35).fillCircle(13, 12, 13);
    gg.fillStyle(0xff5252).fillCircle(8, 9, 6).fillCircle(18, 9, 6).fillTriangle(2, 11, 24, 11, 13, 23);
    gg.fillStyle(0xffffff).fillCircle(7, 7, 2);
  });

  g.destroy();
}
