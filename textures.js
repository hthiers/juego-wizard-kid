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

    if (pal.horns) {
      g.fillStyle(0xeceff1);
      g.fillTriangle(13, Y(9), 9, Y(0), 17, Y(5));
      g.fillTriangle(29, Y(9), 33, Y(0), 25, Y(5));
    }
  };

  const normalPal = { skin: 0x7cb342, dark: 0x558b2f, shirt: 0x6d4c41, pants: 0x4a4a3a, eye: 0xff1744 };
  const brutePal = { skin: 0xe53935, dark: 0xb71c1c, shirt: 0x263238, pants: 0x212121, eye: 0xffea00 };
  const bossPal = { skin: 0x7b1fa2, dark: 0x4a148c, shirt: 0x212121, pants: 0x311b92, eye: 0x00e5ff, horns: true };
  for (let f = 0; f < 3; f++) {
    gen('zombie' + f, 44, 64, (gg) => drawZombie(gg, f, normalPal));
    gen('brute' + f, 44, 64, (gg) => drawZombie(gg, f, brutePal)); // zombi grande rojo (se escala en el juego)
    gen('boss' + f, 44, 64, (gg) => drawZombie(gg, f, bossPal)); // jefe (se escala x3 en el juego)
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

  g.destroy();
}
