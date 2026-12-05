// Música y efectos de sonido generados por código con WebAudio (sin archivos de audio).
// Usa el mismo AudioContext que Phaser. Los navegadores solo dejan sonar tras la primera tecla/clic.

const STEP = 0.21; // duración de una corchea en segundos

class GameAudio {
  constructor() {
    this.ctx = null;
    this.timer = null;
    this.muted = false;
    this.step = 0;
    this.nextTime = 0;
    this.mode = 'normal';
    this.stepDur = STEP;
  }

  init(ctx) {
    if (this.ctx || !ctx) return;
    this.ctx = ctx;
    const comp = ctx.createDynamicsCompressor();
    this.master = ctx.createGain();
    this.master.gain.value = 0.8;
    this.music = ctx.createGain();
    this.music.gain.value = 0.0001;
    this.fx = ctx.createGain();
    this.music.connect(this.master);
    this.fx.connect(this.master);
    this.master.connect(comp);
    comp.connect(ctx.destination);

    const buf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    this.noiseBuf = buf;
  }

  resume() {
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
  }

  toggleMute() {
    if (!this.ctx) return;
    this.muted = !this.muted;
    this.master.gain.value = this.muted ? 0 : 0.8;
  }

  // ---------- Bloques básicos ----------
  tone(t, freq, end, dur, type, vol, bus) {
    const c = this.ctx;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (end && end !== freq) o.frequency.exponentialRampToValueAtTime(end, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    g.connect(bus || this.fx);
    o.start(t);
    o.stop(t + dur + 0.02);
  }

  noise(t, dur, vol, filterType, freq, bus) {
    const c = this.ctx;
    const src = c.createBufferSource();
    src.buffer = this.noiseBuf;
    const f = c.createBiquadFilter();
    f.type = filterType;
    f.frequency.value = freq;
    const g = c.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f);
    f.connect(g);
    g.connect(bus || this.fx);
    src.start(t, Math.random() * 0.4);
    src.stop(t + dur + 0.02);
  }

  // ---------- Efectos ----------
  shoot() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.tone(t, 900, 250, 0.14, 'square', 0.09);
    this.tone(t, 1400, 600, 0.1, 'sine', 0.08);
  }

  jump() {
    if (!this.ctx) return;
    this.tone(this.ctx.currentTime, 260, 520, 0.16, 'square', 0.07);
  }

  hit() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.noise(t, 0.08, 0.18, 'bandpass', 1200);
    this.tone(t, 180, 90, 0.1, 'square', 0.1);
  }

  die() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.tone(t, 220, 45, 0.45, 'sawtooth', 0.13);
    this.noise(t, 0.3, 0.12, 'lowpass', 500);
  }

  roar() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.tone(t, 110, 55, 0.6, 'sawtooth', 0.15);
    this.tone(t, 115, 60, 0.6, 'square', 0.07);
  }

  hurt() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.tone(t, 330, 110, 0.28, 'sawtooth', 0.15);
    this.noise(t, 0.15, 0.12, 'lowpass', 900);
  }

  fall() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.tone(t, 700, 60, 0.9, 'sine', 0.2);
    this.noise(t, 0.6, 0.06, 'highpass', 1500);
  }

  win() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => this.tone(t + i * 0.14, f, f, i === 3 ? 0.7 : 0.25, 'square', 0.1));
  }

  lose() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    [392, 349.23, 293.66, 196].forEach((f, i) => this.tone(t + i * 0.22, f, f, i === 3 ? 0.8 : 0.3, 'sawtooth', 0.1));
  }

  // ---------- Música de fondo (bucle de 8 compases en La menor) ----------
  // mode: 'normal' (escenario) o 'boss' (pelea final). Cambiar de modo corta y arranca la otra pista.
  startMusic(mode = 'normal') {
    if (!this.ctx) return;
    if (this.timer) {
      if (this.mode === mode) return;
      clearInterval(this.timer);
      this.timer = null;
    }
    this.mode = mode;
    this.stepDur = mode === 'boss' ? 0.15 : mode === 'forest' ? 0.2 : mode === 'jungle' ? 0.18 : mode === 'village' ? 0.19 : mode === 'final' ? 0.16 : STEP;
    const now = this.ctx.currentTime;
    this.music.gain.cancelScheduledValues(now);
    this.music.gain.setValueAtTime(0.0001, now);
    this.music.gain.linearRampToValueAtTime(0.5, now + 1);
    this.step = 0;
    this.nextTime = now + 0.1;
    this.timer = setInterval(() => this.pump(), 40);
  }

  stopMusic() {
    if (!this.ctx || !this.timer) return;
    clearInterval(this.timer);
    this.timer = null;
    const now = this.ctx.currentTime;
    this.music.gain.cancelScheduledValues(now);
    this.music.gain.setTargetAtTime(0.0001, now, 0.15);
  }

  pump() {
    const c = this.ctx;
    if (this.nextTime < c.currentTime - 0.5) this.nextTime = c.currentTime; // pestaña en segundo plano
    while (this.nextTime < c.currentTime + 0.2) {
      this.playStep(this.step, this.nextTime);
      this.step = (this.step + 1) % 64;
      this.nextTime += this.stepDur;
    }
  }

  playStep(step, t) {
    if (this.mode === 'boss') return this.playBossStep(step, t);
    if (this.mode === 'forest') return this.playForestStep(step, t);
    if (this.mode === 'jungle') return this.playJungleStep(step, t);
    if (this.mode === 'village') return this.playVillageStep(step, t);
    if (this.mode === 'final') return this.playFinalStep(step, t);
    const bar = Math.floor(step / 8) % 4;
    const i = step % 8;
    const loop = Math.floor(step / 32);
    const m = this.music;

    const roots = [110, 87.31, 130.81, 98];
    const chords = [
      [220, 261.63, 329.63],
      [174.61, 220, 261.63],
      [261.63, 329.63, 392],
      [196, 246.94, 293.66],
    ];
    const melody = [
      [440, 0, 523.25, 0, 659.25, 0, 523.25, 440],
      [349.23, 0, 440, 0, 523.25, 0, 440, 349.23],
      [392, 0, 523.25, 0, 659.25, 0, 783.99, 659.25],
      [587.33, 0, 493.88, 0, 392, 0, 493.88, 587.33],
    ];

    // bajo
    if (i % 2 === 0) this.tone(t, i === 4 ? roots[bar] * 2 : roots[bar], 0, STEP * 1.6, 'triangle', 0.3, m);
    // arpegio
    const arp = [0, 1, 2, 1, 0, 1, 2, 1][i];
    this.tone(t, chords[bar][arp], 0, 0.13, 'square', 0.045, m);
    // melodía (solo en la segunda vuelta para variar)
    if (loop === 1 && melody[bar][i]) this.tone(t, melody[bar][i], 0, 0.28, 'triangle', 0.1, m);
    // percusión
    if (i === 0 || i === 4) this.tone(t, 140, 45, 0.15, 'sine', 0.55, m);
    if (i === 2 || i === 6) {
      this.noise(t, 0.12, 0.2, 'bandpass', 1800, m);
      this.tone(t, 200, 120, 0.08, 'triangle', 0.12, m);
    }
    if (i % 2 === 1) this.noise(t, 0.04, 0.1, 'highpass', 7000, m);
  }

  // Pista del jefe: más rápida, en Re menor, con riff de sierra y percusión pesada
  playBossStep(step, t) {
    const bar = Math.floor(step / 8) % 4;
    const i = step % 8;
    const m = this.music;
    const roots = [73.42, 58.27, 65.41, 55];
    const chords = [
      [293.66, 349.23, 440],
      [233.08, 293.66, 349.23],
      [261.63, 329.63, 392],
      [220, 277.18, 329.63],
    ];
    const riff = [
      [587.33, 0, 698.46, 0, 880, 783.99, 698.46, 0],
      [466.16, 0, 587.33, 0, 698.46, 587.33, 466.16, 0],
      [523.25, 0, 659.25, 0, 783.99, 659.25, 523.25, 0],
      [554.37, 0, 659.25, 0, 880, 830.61, 659.25, 554.37],
    ];
    // bajo martilleante (triangular + armónico de sierra para que se oiga en altavoces pequeños)
    const bf = i === 3 || i === 7 ? roots[bar] * 2 : roots[bar];
    this.tone(t, bf, 0, this.stepDur * 1.4, 'triangle', 0.32, m);
    this.tone(t, bf * 2, 0, this.stepDur * 1.2, 'sawtooth', 0.05, m);
    this.tone(t, chords[bar][[0, 2, 1, 2, 0, 2, 1, 2][i]], 0, 0.1, 'sawtooth', 0.04, m);
    if (riff[bar][i]) this.tone(t, riff[bar][i], 0, 0.15, 'square', 0.055, m);
    if (i === 0 || i === 4 || i === 5) this.tone(t, 150, 40, 0.14, 'sine', 0.6, m);
    if (i === 2 || i === 6) {
      this.noise(t, 0.12, 0.25, 'bandpass', 1800, m);
      this.tone(t, 220, 110, 0.08, 'triangle', 0.14, m);
    }
    this.noise(t, 0.03, 0.08, 'highpass', 7500, m);
  }

  // Pista del bosque: luminosa, en Do mayor
  playForestStep(step, t) {
    const bar = Math.floor(step / 8) % 4;
    const i = step % 8;
    const m = this.music;
    const roots = [130.81, 98, 110, 87.31];
    const chords = [
      [261.63, 329.63, 392],
      [196, 246.94, 293.66],
      [220, 261.63, 329.63],
      [174.61, 220, 261.63],
    ];
    const melody = [
      [659.25, 0, 783.99, 0, 880, 783.99, 659.25, 0],
      [587.33, 0, 783.99, 0, 987.77, 783.99, 587.33, 0],
      [659.25, 0, 880, 0, 1046.5, 880, 659.25, 0],
      [698.46, 0, 880, 0, 1046.5, 880, 698.46, 0],
    ];
    if (i % 2 === 0) this.tone(t, i === 4 ? roots[bar] * 2 : roots[bar], 0, this.stepDur * 1.6, 'triangle', 0.28, m);
    this.tone(t, chords[bar][[0, 1, 2, 1, 0, 1, 2, 1][i]], 0, 0.14, 'square', 0.04, m);
    if (melody[bar][i]) this.tone(t, melody[bar][i], 0, 0.3, 'triangle', 0.09, m);
    if (i === 0 || i === 4) this.tone(t, 130, 45, 0.14, 'sine', 0.4, m);
    if (i === 6) this.noise(t, 0.1, 0.12, 'bandpass', 1800, m);
    if (i % 2 === 1) this.noise(t, 0.035, 0.07, 'highpass', 7000, m);
  }

  // Pista de la jungla: tambores tribales y flauta en La menor pentatónica
  playJungleStep(step, t) {
    const bar = Math.floor(step / 8) % 4;
    const i = step % 8;
    const m = this.music;
    const roots = [110, 110, 98, 82.41];
    const melody = [
      [440, 0, 523.25, 0, 587.33, 523.25, 0, 440],
      [659.25, 0, 587.33, 0, 523.25, 0, 440, 0],
      [392, 0, 440, 523.25, 0, 587.33, 0, 523.25],
      [440, 0, 392, 0, 329.63, 0, 392, 440],
    ];
    if (i === 0 || i === 4) this.tone(t, roots[bar], 0, this.stepDur * 3.5, 'triangle', 0.3, m);
    if (i === 6) this.tone(t, roots[bar] * 1.5, 0, this.stepDur * 1.5, 'triangle', 0.18, m);
    if (i === 0 || i === 3 || i === 6) this.tone(t, 110, 55, 0.18, 'sine', 0.55, m); // tom grave
    if (i === 2 || i === 5) this.tone(t, 170, 95, 0.12, 'sine', 0.4, m); // tom medio
    if (melody[bar][i]) this.tone(t, melody[bar][i], 0, 0.3, 'triangle', 0.1, m);
    this.noise(t, 0.03, 0.06, 'highpass', 6500, m);
  }

  // Pista de la aldea: laúd en Re dórico con tambor sordo (tensa, pero con aire de folk)
  playVillageStep(step, t) {
    const bar = Math.floor(step / 8) % 4;
    const i = step % 8;
    const m = this.music;
    const roots = [73.42, 87.31, 65.41, 73.42];
    const chords = [
      [293.66, 349.23, 440],
      [349.23, 440, 523.25],
      [261.63, 329.63, 392],
      [293.66, 369.99, 440],
    ];
    const melody = [
      [587.33, 0, 698.46, 587.33, 0, 523.25, 587.33, 0],
      [698.46, 0, 659.25, 0, 587.33, 523.25, 0, 440],
      [523.25, 0, 587.33, 659.25, 0, 587.33, 0, 523.25],
      [587.33, 0, 440, 0, 493.88, 0, 587.33, 0],
    ];
    if (i === 0 || i === 4) this.tone(t, roots[bar], 0, this.stepDur * 3, 'triangle', 0.3, m);
    this.tone(t, chords[bar][[0, 1, 2, 1, 0, 1, 2, 1][i]], 0, 0.16, 'square', 0.045, m); // arpegio a lo laúd
    if (melody[bar][i]) this.tone(t, melody[bar][i], 0, 0.22, 'triangle', 0.1, m);
    if (i === 0 || i === 3 || i === 6) this.tone(t, 120, 60, 0.16, 'sine', 0.5, m); // tambor sordo
    if (i === 2 || i === 6) this.noise(t, 0.08, 0.1, 'bandpass', 1500, m);
  }

  // Pista del titán colosal: Do menor, órgano oscuro, campanas y tambores de guerra
  playFinalStep(step, t) {
    const bar = Math.floor(step / 8) % 4;
    const i = step % 8;
    const loop = Math.floor(step / 32);
    const m = this.music;
    const roots = [65.41, 51.91, 58.27, 49];
    const chords = [
      [261.63, 311.13, 392],
      [207.65, 261.63, 311.13],
      [233.08, 293.66, 349.23],
      [196, 246.94, 293.66],
    ];
    const melody = [
      [523.25, 0, 0, 622.25, 0, 587.33, 523.25, 0],
      [415.3, 0, 0, 523.25, 0, 466.16, 415.3, 0],
      [466.16, 0, 0, 587.33, 0, 698.46, 622.25, 0],
      [587.33, 0, 493.88, 0, 392, 0, 493.88, 0],
    ];
    if (i === 0) chords[bar].forEach((f) => this.tone(t, f, 0, this.stepDur * 7.5, 'sawtooth', 0.025, m)); // órgano
    const bf = i % 4 === 3 ? roots[bar] * 2 : roots[bar];
    this.tone(t, bf, 0, this.stepDur * 1.3, 'triangle', 0.34, m);
    if (loop === 1 && melody[bar][i]) this.tone(t, melody[bar][i], 0, 0.3, 'square', 0.05, m);
    if (i === 0 && bar % 2 === 0) this.tone(t, 1046.5, 0, 1.2, 'sine', 0.06, m); // campana
    if (i === 0 || i === 3 || i === 4 || i === 6) this.tone(t, 120, 38, 0.2, 'sine', 0.65, m);
    if (i === 4) {
      this.noise(t, 0.15, 0.25, 'bandpass', 1500, m);
      this.tone(t, 200, 100, 0.1, 'triangle', 0.14, m);
    }
    this.noise(t, 0.03, 0.06, 'highpass', 7500, m);
  }

  // ---------- Efectos nuevos ----------
  rockHit() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.noise(t, 0.09, 0.2, 'lowpass', 700);
    this.tone(t, 120, 70, 0.08, 'square', 0.1);
  }

  rockBreak() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.noise(t, 0.35, 0.3, 'lowpass', 1200);
    this.tone(t, 90, 40, 0.3, 'sawtooth', 0.12);
  }

  gem() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.tone(t, 988, 988, 0.08, 'square', 0.08);
    this.tone(t + 0.08, 1319, 1319, 0.18, 'square', 0.08);
  }

  boost() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.tone(t, 300, 1200, 0.4, 'sawtooth', 0.1);
    this.tone(t, 600, 1800, 0.4, 'sine', 0.08);
  }

  bossAlert() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.tone(t, 70, 40, 1.2, 'sawtooth', 0.25);
    this.tone(t, 140, 70, 1.0, 'square', 0.1);
    this.noise(t, 0.8, 0.2, 'lowpass', 300);
  }

  bossShot() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.tone(t, 500, 150, 0.2, 'sawtooth', 0.1);
    this.tone(t, 300, 100, 0.2, 'square', 0.06);
  }

  shockwave() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.tone(t, 200, 40, 0.5, 'sawtooth', 0.2);
    this.tone(t, 800, 200, 0.3, 'sine', 0.1);
    this.noise(t, 0.4, 0.25, 'lowpass', 1500);
  }

  powerUp() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => this.tone(t + i * 0.09, f, f, 0.25, 'square', 0.09));
    this.tone(t, 200, 1200, 0.6, 'sine', 0.08);
  }

  charge() {
    if (!this.ctx) return;
    this.tone(this.ctx.currentTime, 140, 320, 0.3, 'sawtooth', 0.1);
  }

  shootPower() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.tone(t, 600, 120, 0.2, 'sawtooth', 0.12);
    this.tone(t, 1000, 300, 0.15, 'square', 0.07);
    this.noise(t, 0.1, 0.08, 'bandpass', 1500);
  }

  door() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.tone(t, 130, 90, 0.3, 'sawtooth', 0.06);
    this.noise(t, 0.25, 0.1, 'lowpass', 500);
  }

  chest() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.noise(t, 0.12, 0.1, 'bandpass', 900);
    [660, 880, 1100, 1320].forEach((f, i) => this.tone(t + 0.08 + i * 0.07, f, f, 0.2, 'triangle', 0.1));
  }

  heal() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    [784, 1047, 1319].forEach((f, i) => this.tone(t + i * 0.07, f, f, 0.18, 'triangle', 0.1));
  }

  armorOn() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.noise(t, 0.2, 0.15, 'highpass', 3000);
    this.tone(t, 300, 600, 0.3, 'square', 0.08);
    [523.25, 659.25, 783.99].forEach((f, i) => this.tone(t + 0.15 + i * 0.1, f, f, 0.25, 'square', 0.08));
  }

  armorHit() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.noise(t, 0.1, 0.18, 'bandpass', 2500);
    this.tone(t, 900, 600, 0.1, 'triangle', 0.1);
  }

  armorBreak() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.noise(t, 0.4, 0.25, 'highpass', 2000);
    this.tone(t, 400, 80, 0.35, 'sawtooth', 0.12);
  }

  crash() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.noise(t, 0.5, 0.35, 'lowpass', 900);
    this.tone(t, 120, 35, 0.4, 'sine', 0.35);
    this.noise(t + 0.05, 0.25, 0.15, 'bandpass', 2200);
  }

  wind() {
    if (!this.ctx) return;
    this.noise(this.ctx.currentTime, 2.4, 0.1, 'highpass', 1500);
  }

  freezeShot() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.tone(t, 1300, 600, 0.2, 'triangle', 0.09);
    this.noise(t, 0.15, 0.08, 'highpass', 5000);
  }

  freeze() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.noise(t, 0.35, 0.18, 'bandpass', 4200);
    this.tone(t, 1500, 300, 0.4, 'triangle', 0.1);
  }

  thaw() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.noise(t, 0.3, 0.22, 'highpass', 3500);
    this.tone(t, 900, 200, 0.2, 'square', 0.06);
  }

  thud() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.noise(t, 0.3, 0.3, 'lowpass', 500);
    this.tone(t, 90, 35, 0.3, 'sine', 0.4);
  }

  slash() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.noise(t, 0.12, 0.14, 'highpass', 3000);
    this.tone(t, 900, 300, 0.1, 'sawtooth', 0.06);
  }

  spit() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.tone(t, 420, 160, 0.15, 'sawtooth', 0.07);
    this.noise(t, 0.1, 0.08, 'bandpass', 900);
  }

  zap() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.noise(t, 0.35, 0.3, 'highpass', 2500);
    this.tone(t, 1600, 80, 0.3, 'square', 0.1);
    this.tone(t + 0.05, 900, 60, 0.25, 'sawtooth', 0.08);
  }

  bossDie() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.noise(t, 1.2, 0.3, 'lowpass', 800);
    this.tone(t, 200, 30, 1.2, 'sawtooth', 0.2);
    this.tone(t + 0.3, 150, 25, 1, 'square', 0.15);
  }
}

const sfx = new GameAudio();
