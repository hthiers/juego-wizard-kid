# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Qué es

"Gaspar Poderoso": juego arcade 2D de scroll lateral hecho con Phaser 3 (cargado por CDN desde `index.html`). Un niño con capa y magia en las manos avanza a la derecha por un escenario rocoso derrotando zombis, hasta un jefe final y un portal. El idioma del proyecto (textos del juego, comentarios, conversación con el usuario) es español.

## Ejecutar

No hay build, linter ni tests. Hay que servir la carpeta por HTTP (la portada se carga como imagen externa, así que abrir `index.html` con doble clic no funciona):

```
python3 -m http.server 8000   # luego abrir http://localhost:8000
node --check game.js textures.js audio.js   # única verificación disponible: sintaxis
```

Tras cambios, recargar con Cmd+Shift+R (caché). La instancia del juego está en `window.__game` para depurar desde la consola. El audio solo suena tras el primer clic/tecla del navegador.

## Arquitectura

Scripts clásicos (sin módulos) cargados en este orden en `index.html`: `textures.js` → `audio.js` → `game.js`. Comparten globales: `buildTextures()`, `sfx` y las constantes de `game.js`.

- **Sin assets salvo la portada**: todos los gráficos se dibujan por código en `textures.js` (`buildTextures` genera texturas con `Graphics.generateTexture`; el niño, zombi, zombi rojo y jefe comparten `drawZombie`/paletas, y el jefe/bruto son el mismo sprite escalado). Solo `assets/imagen-portada.jpeg` es un archivo.
- **Audio por código** (`audio.js`): una instancia global `sfx` sobre el `AudioContext` de Phaser; música y efectos son osciladores/ruido de WebAudio. La música es un secuenciador por `setInterval` con dos modos (`'normal'` y `'boss'`, `startMusic(mode)` cambia de pista). Si no hay WebAudio, todos los métodos de `sfx` son no-ops.
- **Escenas** (`game.js`): `BootScene` (carga portada, genera texturas, crea animaciones) → `TitleScene` → `GameScene`. `GameScene.create()` se vuelve a ejecutar en cada reinicio (`scene.restart()`), así que todo el estado se inicializa ahí.
- **Nivel generado al azar en cada partida**: `planLevel()` coloca agujeros y rocas (separación ≥520 px, agujeros ≤130 px, rocas ≤58 px de alto) para que siempre sean saltables con el salto del jugador (~112 px alto, ~200 px largo). El suelo se construye en segmentos (uno por tramo entre agujeros), cada uno con su propia zona estática y su collider. Al cambiar velocidad de salto, gravedad o tamaños, revisar esas cotas.
- **Jefe**: al llegar a `ARENA_L + 300` se bloquean límites del mundo y cámara a la arena (800 px, coincide con el viewport), cambia la música y aparece el jefe con una máquina de estados (`entering` → `fight` con ciclo advance/windup/retreat). El portal de meta empieza oculto y desactivado; solo se habilita al morir el jefe.
- **Misión opcional (mentor + guardián)**: jaula y mentor fijos en `CAGE_X`; `planLevel()` y `spawnList` dejan esa zona libre de agujeros, rocas y zombis normales. El guardián (villano humano, máquina de estados en `updateGuardian`: idle/stalk/windup/charge/recover/return) solo patrulla `CAGE_X ± GUARD_ZONE` y no bloquea el avance. Los pilares de piedra frenan sus embestidas (`guardRam`). Al vencerlo y hablar con el mentor se desbloquea la onda de choque (tecla Q, `castShockwave`). El panel de misiones sale de `this.missions`.
- **Casas**: `houseXs` (4, con posición algo aleatoria) y `freeZones` (zonas sin agujeros/rocas/zombis normales). El interior de cada casa es una sala construida lejos del mapa (`ROOM_BASE + i*ROOM_STEP`, ~x=20000) **dentro de la misma `GameScene`**: se entra/sale con ↑ teletransportando al jugador y cambiando límites del mundo y de la cámara (`setArea`). Así reutiliza combate, HUD y controles. Mientras `this.inHouse` está activo, `update()` NO ejecuta `updateSpawns/updateBoss/updateGuardian/updateMentor` (dependen de `player.x` y se dispararían en x≈20000). Si añades lógica nueva que use `player.x`, protégela igual. Las salas usan `spawnZombie(..., {raw:true})` para no pasar por `safeX` (que recorta a `WORLD_W`).
- **Controles**: ↑ = interactuar (puertas/baúles, `updateInteractions`); saltar = W o Z. Baúles: ≥3 de las 4 casas contienen pergamino (`buildHouses`); 3 pergaminos → `upgradeWeapon()` (disparo poderoso: daño 2, atraviesa zombis con `bolt.pierce`/`hitSet`).
- **Armadura y curación**: `armorHp` son corazones azules que `damagePlayer` descuenta antes que `hp`; al llegar a 0 se pierde (`breakArmor`). El aspecto con armadura son texturas del niño con sufijo `A` (`kidI0A`, `kidCastA`…) y animaciones `kid-walk-a`/`kid-idle-a`: al añadir una pose nueva del niño en `kidPoses` ya se genera sola la versión con armadura. Los baúles garantizan 3 pergaminos y 1 armadura entre las 6 casas. Curación: zombis sueltan corazón (+1) o poción (+2, los rojos); solo se recogen si falta vida y no reparan la armadura.
- Dimensiones jugables: el salto del niño sube ~112 px; cualquier enemigo que deba poder saltarse debe medir bastante menos (el guardián a escala 1.5 mide 96 px).
- Constantes de balance al inicio de `game.js` (`ROCK_HP`, `GEMS_NEEDED`, `BOOST_*`, `BOSS_HP`, `WORLD_W`, `ARENA_*`).

## Trampas conocidas

- **Orden de argumentos en overlaps/colliders de Phaser**: con un sprite suelto y un grupo, Phaser pasa primero el sprite aunque se haya registrado el grupo primero. Ya causó un bug (el jefe se destruía al primer disparo). Usar `overlap(sprite, grupo, ...)` y no asumir el orden cuando se mezclan.
- Las texturas se generan con `Math.random`/`Phaser.Math.Between` (suelo, estrellas), así que cada carga se ve ligeramente distinta; es intencional.
- No hay forma de probar el juego sin un navegador: nada de lo escrito se ha verificado automáticamente más allá de `node --check`.
