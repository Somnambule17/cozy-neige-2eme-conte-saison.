import type { CozySettings } from '../types/cozy';

interface RGB { r: number; g: number; b: number; }
interface Star { x: number; y: number; r: number; phase: number; }
interface Cloud { x: number; y: number; scale: number; speed: number; alpha: number; }
interface Tree { x: number; baseY: number; scale: number; colorA: string; colorB: string; kind: number; phase: number; }
interface MistBand { x: number; y: number; w: number; h: number; speed: number; alpha: number; }
interface Leaf { x: number; y: number; vx: number; vy: number; rot: number; spin: number; phase: number; size: number; color: string; kind: number; depth: number; }
interface SettledLeaf { x: number; y: number; size: number; rot: number; color: string; alpha: number; life: number; }
interface RainDrop { x: number; y: number; len: number; speed: number; alpha: number; }
interface GlassDrop { x: number; y: number; r: number; speed: number; stopTimer: number; }
interface Squirrel { x: number; groundY: number; dir: number; hopTimer: number; hopY: number; hopVy: number; vx: number; phase: number; size: number; }
interface Hedgehog { x: number; groundY: number; dir: number; speed: number; phase: number; state: 'walk' | 'pause' | 'drag'; timer: number; jumpY: number; jumpVy: number; vx: number; size: number; }
interface Walker { x: number; groundY: number; dir: number; coat: string; scarf: string; mode: number; phase: number; targetX: number; jumpY: number; jumpVy: number; actionTimer: number; size: number; scaredTimer?: number; walkSpeed?: number; pauseTimer?: number; lookTilt?: number; }
interface Zombie {
  x: number;
  groundY: number;
  dir: number;
  speed: number;
  phase: number;
  size: number;
  variant: number; // 0=tattered coat, 1=ripped burgundy blazer, 2=faded olive sweater
  groanTimer: number;
  stunTimer: number;
  jumpY: number;
  jumpVy: number;
  chasing: boolean;
  targetX: number;
  hesitateTimer?: number;
}
interface Goose { x: number; y: number; vx: number; vy: number; wingPhase: number; scale: number; scattered: boolean; }
interface Fox { x: number; groundY: number; dir: number; speed: number; phase: number; hopY: number; hopVy: number; pauseTimer: number; }
interface Bat { x: number; y: number; vx: number; vy: number; wingPhase: number; scale: number; }
interface Mushroom { x: number; y: number; kind: number; scale: number; color: string; growth: number; }
interface Ember { x: number; y: number; vx: number; vy: number; phase: number; r: number; }
interface SmokePuff { x: number; y: number; vx: number; vy: number; r: number; alpha: number; life: number; maxLife: number; }
interface Spark { x: number; y: number; vx: number; vy: number; size: number; color: string; life: number; maxLife: number; }
interface NotePop { x: number; y: number; vy: number; text: string; color: string; life: number; maxLife: number; size: number; }
interface Ripple { x: number; y: number; r: number; maxR: number; alpha: number; }

const lerp = (a: number, b: number, q: number) => a + (b - a) * q;
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const lerpRGB = (a: RGB, b: RGB, q: number): RGB => {
  const k = clamp(q, 0, 1);
  return { r: Math.round(lerp(a.r, b.r, k)), g: Math.round(lerp(a.g, b.g, k)), b: Math.round(lerp(a.b, b.b, k)) };
};
const rgbCss = (c: RGB, a = 1) => a >= 0.999 ? `rgb(${c.r},${c.g},${c.b})` : `rgba(${c.r},${c.g},${c.b},${a.toFixed(3)})`;

export class AutumnEngine {
  private w = 0;
  private h = 0;
  private d = 1;
  private t = 0;
  private bgImg: HTMLImageElement | null = null;
  private dimAlpha = 0.3;
  private batterySaver = false;

  // Settings
  private sceneIdx = 0;
  private cycleOn = true;
  private nightOn = false;
  private realtimeOn = false;
  private simHour = 0;
  private sunbeamsOn = true;
  private cloudsOn = true;
  private mistOn = true;
  private rainOn = false;
  private rainIntensity = 40;
  private windSetting = 45;
  private halloweenOn = false;

  private squirrelsOn = true;
  private squirrelCount = 2;
  private hedgehogsOn = true;
  private hedgehogCount = 2;
  private walkersOn = true;
  private walkerCount = 2;
  private walkerMode = 4;
  private birdsOn = true;
  private birdFreq = 1;
  private foxesOn = true;
  private owlsOn = true;
  private batsOn = true;
  private zombiesOn = true;
  private zombieCount = 2;
  private sweeperOn = true;
  private sweeperSpeed = 38;

  private leavesOn = true;
  private leafStyle = 0;
  private leafDensity = 65;
  private leafSize = 55;
  private leafAccum = true;
  private glassDropsOn = false;
  private mushroomsOn = true;
  private embersOn = true;
  private frameOn = true;
  private frameStyle = 0;

  private tiltSnow = true;
  private tiltSens = 60;
  private simTilt = 0;
  private tiltRaw = 0;
  private tilt = 0;

  private wind = 18;
  private windTarget = 18;
  private windTimer = 2.8;
  private gustBoost = 0;

  // Time & sky
  private hourNow = 16;
  private timeCheck = 0;
  private skyTop: RGB = { r: 196, g: 128, b: 84 };
  private skyBot: RGB = { r: 248, g: 204, b: 148 };
  private nightF = 0;
  private duskF = 0.5;
  private halloweenFlash = 0;
  private owlBlinkTimer = 2.4;

  // Touch
  private touchActive = false;
  private lastTouchX = 0;
  private draggingHedgehog: Hedgehog | null = null;
  private dragOffsetX = 0;
  private dragOffsetY = 0;
  private dragLastX = 0;
  private dragLastTime = 0;

  // Timers
  private gooseTimer = 4.2;
  private smokeTimer = 0.35;
  private batSpawnTimer = 3.0;

  // Collections
  private stars: Star[] = [];
  private clouds: Cloud[] = [];
  private trees: Tree[] = [];
  private mists: MistBand[] = [];
  private leaves: Leaf[] = [];
  private settledLeaves: SettledLeaf[] = [];
  private rainDrops: RainDrop[] = [];
  private glassDrops: GlassDrop[] = [];
  private squirrels: Squirrel[] = [];
  private hedgehogs: Hedgehog[] = [];
  private walkers: Walker[] = [];
  private zombies: Zombie[] = [];
  private geese: Goose[] = [];
  private fox: Fox = { x: 0, groundY: 0, dir: 1, speed: 34, phase: 0, hopY: 0, hopVy: 0, pauseTimer: 0 };
  private bats: Bat[] = [];
  private mushrooms: Mushroom[] = [];
  private embers: Ember[] = [];
  private smokePuffs: SmokePuff[] = [];
  private sparks: Spark[] = [];
  private notePops: NotePop[] = [];
  private ripples: Ripple[] = [];

  // Ride-on leaf sweeper / vacuum machine
  private sweeper = {
    active: false,
    x: -120,
    dir: 1,
    wheelAngle: 0,
    brushAngle: 0,
    hopperFill: 0,
    cooldown: 14,
    smokeTimer: 0,
    swirls: [] as { x: number; y: number; vx: number; vy: number; rot: number; size: number; color: string; life: number; maxLife: number }[],
    smoke: [] as { x: number; y: number; vx: number; vy: number; r: number; life: number; maxLife: number }[],
  };

  private readonly mapleColors = ['#E63946', '#F46036', '#F79D1E', '#D64526', '#F9C74F'];
  private readonly goldColors = ['#F9C74F', '#F4A261', '#FFD166', '#E9C46A'];
  private readonly crimsonColors = ['#B5172D', '#D62828', '#9D0208', '#E63946'];
  private readonly walkerCoats = ['#7F4F24', '#6D2E46', '#3B5249', '#B06128'];
  private readonly walkerScarves = ['#F4A261', '#E63946', '#FDE047', '#E07A5F'];

  public resize(width: number, height: number) {
    if (width <= 0 || height <= 0) return;
    if (this.w === width && this.h === height) return;
    this.w = width;
    this.h = height;
    this.d = clamp(Math.min(width, height) / 420, 1.0, 2.1);
    this.rebuildScene();
  }

  public setBgImage(img: HTMLImageElement | null) { this.bgImg = img; }
  public setBatterySaver(active: boolean) { this.batterySaver = active; }
  public setDeviceTilt(raw: number) { this.tiltRaw = clamp(raw, -1, 1); }

  public applySettings(next: CozySettings) {
    const prevScene = this.sceneIdx;
    this.sceneIdx = clamp(Math.floor(next.autumn_scene ?? 0), 0, 5);
    this.cycleOn = Boolean(next.cycle_on);
    this.nightOn = Boolean(next.autumn_night_on ?? false);
    this.realtimeOn = Boolean(next.autumn_realtime_on ?? false);
    this.simHour = clamp(Math.floor(next.sim_hour ?? 0), 0, 24);
    this.sunbeamsOn = Boolean(next.autumn_sunbeams_on ?? true);
    this.cloudsOn = Boolean(next.autumn_clouds_on ?? true);
    this.mistOn = Boolean(next.autumn_mist_on ?? true);
    this.rainOn = Boolean(next.autumn_rain_on ?? false);
    this.rainIntensity = clamp(Number(next.autumn_rain_intensity ?? 40), 0, 100);
    this.windSetting = clamp(Number(next.autumn_wind ?? 45), 0, 100);
    this.halloweenOn = Boolean(next.autumn_halloween_on ?? false);

    this.squirrelsOn = Boolean(next.autumn_squirrels_on ?? true);
    this.squirrelCount = clamp(Math.floor(next.autumn_squirrel_count ?? 2), 1, 4);
    this.hedgehogsOn = Boolean(next.autumn_hedgehogs_on ?? true);
    this.hedgehogCount = clamp(Math.floor(next.autumn_hedgehog_count ?? 2), 1, 3);
    this.walkersOn = Boolean(next.autumn_walkers_on ?? true);
    this.walkerCount = clamp(Math.floor(next.autumn_walker_count ?? 2), 1, 3);
    this.walkerMode = clamp(Math.floor(next.autumn_walker_mode ?? 4), 0, 4);
    this.birdsOn = Boolean(next.autumn_birds_on ?? true);
    this.birdFreq = clamp(Math.floor(next.autumn_bird_freq ?? 1), 0, 2);
    this.foxesOn = Boolean(next.autumn_foxes_on ?? true);
    this.owlsOn = Boolean(next.autumn_owls_on ?? true);
    this.batsOn = Boolean(next.autumn_bats_on ?? true);
    this.zombiesOn = Boolean(next.autumn_zombies_on ?? true);
    this.zombieCount = clamp(Math.floor(next.autumn_zombie_count ?? 2), 1, 4);
    this.sweeperOn = Boolean(next.autumn_sweeper_on ?? true);
    this.sweeperSpeed = clamp(Number(next.autumn_sweeper_speed ?? 38), 0, 100);

    this.leavesOn = Boolean(next.autumn_leaves_on ?? true);
    this.leafStyle = clamp(Math.floor(next.autumn_leaf_style ?? 0), 0, 4);
    this.leafDensity = clamp(Number(next.autumn_leaf_density ?? 65), 0, 100);
    this.leafSize = clamp(Number(next.autumn_leaf_size ?? 55), 0, 100);
    this.leafAccum = Boolean(next.autumn_leaf_accum ?? true);
    this.glassDropsOn = Boolean(next.autumn_glass_drops_on ?? false);
    this.mushroomsOn = Boolean(next.autumn_mushrooms_on ?? true);
    this.embersOn = Boolean(next.autumn_embers_on ?? true);
    this.frameOn = Boolean(next.autumn_frame_on ?? true);
    this.frameStyle = clamp(Math.floor(next.autumn_frame_style ?? 0), 0, 2);

    this.tiltSnow = Boolean(next.tilt_snow);
    this.tiltSens = clamp(Number(next.tilt_sens ?? 60), 0, 100);
    this.simTilt = clamp(Number(next.sim_tilt ?? 0), -100, 100);
    this.dimAlpha = clamp((Number(next.dim ?? 30) || 0) / 100, 0, 0.8);

    if (this.w > 0 && this.h > 0) {
      if (prevScene !== this.sceneIdx || this.trees.length === 0) this.rebuildScene();
      else this.syncEntityCounts();
      this.updateTime();
    }
  }

  public triggerLeafGust() {
    this.gustBoost = 2.2;
    if (this.w === 0) return;
    const count = this.batterySaver ? 26 : 58;
    for (let i = 0; i < count; i++) {
      this.spawnLeaf(Math.random() * this.w, -10 - Math.random() * this.h * 0.25, true);
    }
    // Kick some settled leaves back into the air!
    const kick = Math.min(this.settledLeaves.length, 24);
    for (let i = 0; i < kick; i++) {
      const sl = this.settledLeaves.pop();
      if (sl) {
        this.leaves.push({
          x: sl.x, y: sl.y, vx: (60 + Math.random() * 80) * this.d, vy: -(95 + Math.random() * 85) * this.d,
          rot: sl.rot, spin: (Math.random() - 0.5) * 6, phase: Math.random() * 6.28, size: sl.size,
          color: sl.color, kind: Math.floor(Math.random() * 3), depth: 0.9,
        });
      }
    }
  }

  public triggerGeeseFlock() {
    if (this.w === 0) return;
    const fromLeft = Math.random() < 0.5;
    const leadX = fromLeft ? -30 * this.d : this.w + 30 * this.d;
    const leadY = this.h * (0.14 + Math.random() * 0.18);
    const dir = fromLeft ? 1 : -1;
    for (let i = 0; i < 7; i++) {
      const row = Math.ceil(i / 2);
      const side = i === 0 ? 0 : i % 2 === 1 ? -1 : 1;
      this.geese.push({
        x: leadX - dir * row * 24 * this.d,
        y: leadY + side * row * 12 * this.d,
        vx: dir * (78 + Math.random() * 14) * this.d,
        vy: 0,
        wingPhase: i * 0.6,
        scale: 0.85 + Math.random() * 0.25,
        scattered: false,
      });
    }
  }

  public triggerFoxLeap() {
    if (this.w === 0) return;
    // Fox stays grounded — quick energetic trot forward instead of jumping
    this.fox.hopY = 0;
    this.fox.hopVy = 0;
    this.fox.pauseTimer = 0;
    this.fox.speed = 62 * this.d;
    this.spawnSparks(this.fox.x, this.fox.groundY - 8 * this.d, '#F4A261', 8, 52);
  }

  public triggerLeafSweeper() {
    if (this.w === 0 || this.sweeper.active) return;
    this.sweeper.dir = Math.random() < 0.5 ? 1 : -1;
    this.sweeper.x = this.sweeper.dir > 0 ? -82 * this.d : this.w + 82 * this.d;
    this.sweeper.active = true;
    this.sweeper.hopperFill = 0;
    this.sweeper.cooldown = 18;
  }

  public triggerHalloweenSpook() {
    if (this.w === 0) return;
    this.halloweenFlash = 0.5;
    const count = this.batterySaver ? 6 : 12;
    for (let i = 0; i < count; i++) {
      const fromLeft = Math.random() < 0.5;
      this.bats.push({
        x: fromLeft ? -20 * this.d : this.w + 20 * this.d,
        y: this.h * (0.16 + Math.random() * 0.34),
        vx: (fromLeft ? 1 : -1) * (95 + Math.random() * 55) * this.d,
        vy: (Math.random() - 0.5) * 40 * this.d,
        wingPhase: Math.random() * 6.28,
        scale: 0.8 + Math.random() * 0.5,
      });
    }
    this.spawnSparks(this.w * 0.5, this.h * 0.5, '#FF9F1C', 18, 120);
  }

  private groundYAt(x: number): number {
    const nx = clamp(x / Math.max(1, this.w), 0, 1);
    const base = this.h * 0.80;
    switch (this.sceneIdx) {
      case 0: return base + Math.sin(nx * Math.PI * 1.4 + 0.5) * 16 * this.d;
      case 1: return base + Math.cos(nx * Math.PI * 1.8) * 14 * this.d;
      case 2: return base + Math.sin(nx * Math.PI * 1.2) * 12 * this.d;
      case 3: return this.h * 0.78 + Math.sin(nx * Math.PI * 2) * 10 * this.d;
      case 4: return base - Math.sin(nx * Math.PI) * 26 * this.d;
      default: return this.h * 0.81 + Math.sin(nx * Math.PI * 1.5) * 10 * this.d;
    }
  }

  private pickLeafColor(): string {
    switch (this.leafStyle) {
      case 0: return this.mapleColors[Math.floor(Math.random() * this.mapleColors.length)];
      case 2: return this.goldColors[Math.floor(Math.random() * this.goldColors.length)];
      case 3: return this.crimsonColors[Math.floor(Math.random() * this.crimsonColors.length)];
      case 4: return Math.random() < 0.5 ? '#8D5524' : '#C68642';
      default: return [...this.mapleColors, ...this.goldColors][Math.floor(Math.random() * 9)];
    }
  }

  private spawnLeaf(x: number, y: number, gust = false) {
    const depth = 0.45 + Math.random() * 0.65;
    const sc = 0.55 + (this.leafSize / 100) * 0.9;
    this.leaves.push({
      x, y,
      vx: this.wind * (0.4 + depth * 0.5) + (gust ? 60 * this.d : 0),
      vy: (26 + Math.random() * 34) * this.d * depth,
      rot: Math.random() * 6.28,
      spin: (Math.random() - 0.5) * 3.8,
      phase: Math.random() * 6.28,
      size: (5.2 + Math.random() * 3.8) * this.d * sc * (0.7 + depth * 0.4),
      color: this.pickLeafColor(),
      kind: this.leafStyle === 4 ? 3 : Math.floor(Math.random() * 3),
      depth,
    });
  }

  private rebuildScene() {
    if (this.w === 0 || this.h === 0) return;
    this.stars = [];
    for (let i = 0; i < 38; i++) {
      this.stars.push({ x: Math.random() * this.w, y: Math.random() * this.h * 0.48, r: (0.6 + Math.random() * 1.1) * this.d, phase: Math.random() * 6.28 });
    }
    this.clouds = [];
    for (let i = 0; i < 3; i++) {
      this.clouds.push({ x: Math.random() * this.w, y: this.h * (0.09 + Math.random() * 0.19), scale: 0.72 + Math.random() * 0.65, speed: (5 + Math.random() * 10) * this.d, alpha: 0.38 + Math.random() * 0.18 });
    }
    this.mists = [];
    for (let i = 0; i < 2; i++) {
      this.mists.push({ x: Math.random() * this.w, y: this.h * (0.65 + i * 0.065), w: this.w * (0.55 + Math.random() * 0.3), h: (22 + i * 8) * this.d, speed: (6 + i * 4) * this.d, alpha: 0.08 + i * 0.025 });
    }
    this.trees = [];
    const tCount = this.sceneIdx === 1 ? 4 : this.sceneIdx === 4 ? 2 : 3;
    for (let i = 0; i < tCount; i++) {
      const tx = this.w * (0.1 + (i / Math.max(1, tCount - 1)) * 0.8) + (Math.random() - 0.5) * this.w * 0.06;
      const cA = this.mapleColors[i % this.mapleColors.length];
      const cB = this.goldColors[(i + 1) % this.goldColors.length];
      this.trees.push({ x: tx, baseY: this.groundYAt(tx) + 6 * this.d, scale: 0.76 + Math.random() * 0.36, colorA: cA, colorB: cB, kind: this.sceneIdx === 1 ? i % 2 : 0, phase: Math.random() * 6.28 });
    }
    this.mushrooms = [];
    for (let i = 0; i < 5; i++) {
      const mx = this.w * (0.1 + Math.random() * 0.8);
      this.mushrooms.push({
        x: mx, y: Math.min(this.h - 12 * this.d, this.groundYAt(mx) + (18 + Math.random() * 38) * this.d),
        kind: i % 3 === 0 || this.sceneIdx === 5 ? 2 : i % 2, // 0=red toadstool, 1=acorn, 2=pumpkin
        scale: 0.76 + Math.random() * 0.34,
        color: i % 2 === 0 ? '#C84B31' : '#D97742',
        growth: 1,
      });
    }
    this.settledLeaves = [];
    this.glassDrops = [];
    for (let i = 0; i < 14; i++) {
      this.glassDrops.push({ x: Math.random() * this.w, y: Math.random() * this.h, r: (2.0 + Math.random() * 2.4) * this.d, speed: (16 + Math.random() * 24) * this.d, stopTimer: Math.random() * 2 });
    }
    this.embers = [];
    for (let i = 0; i < 10; i++) {
      this.embers.push({ x: Math.random() * this.w, y: Math.random() * this.h, vx: (Math.random() - 0.5) * 12 * this.d, vy: -(7 + Math.random() * 12) * this.d, phase: Math.random() * 6.28, r: (1.1 + Math.random() * 1.5) * this.d });
    }
    this.fox = { x: this.w * 0.25, groundY: this.groundYAt(this.w * 0.25) + 18 * this.d, dir: 1, speed: 34 * this.d, phase: 0, hopY: 0, hopVy: 0, pauseTimer: 0 };
    this.syncEntityCounts();
  }

  private syncEntityCounts() {
    if (this.w === 0) return;
    const ts = this.squirrelsOn ? this.squirrelCount : 0;
    while (this.squirrels.length < ts) {
      const sx = this.w * (0.12 + Math.random() * 0.76);
      this.squirrels.push({ x: sx, groundY: this.groundYAt(sx) + 20 * this.d, dir: Math.random() < 0.5 ? 1 : -1, hopTimer: 0.6 + Math.random() * 1.5, hopY: 0, hopVy: 0, vx: 0, phase: Math.random() * 6.28, size: 0.9 + Math.random() * 0.22 });
    }
    while (this.squirrels.length > ts) this.squirrels.pop();

    const th = this.hedgehogsOn ? this.hedgehogCount : 0;
    while (this.hedgehogs.length < th) {
      const hx = this.w * (0.14 + Math.random() * 0.72);
      this.hedgehogs.push({ x: hx, groundY: this.groundYAt(hx) + 28 * this.d, dir: Math.random() < 0.5 ? 1 : -1, speed: (14 + Math.random() * 8) * this.d, phase: Math.random() * 6.28, state: 'walk', timer: 2 + Math.random() * 2, jumpY: 0, jumpVy: 0, vx: 0, size: 0.92 + Math.random() * 0.2 });
    }
    while (this.hedgehogs.length > th) {
      if (this.draggingHedgehog === this.hedgehogs[this.hedgehogs.length - 1]) this.draggingHedgehog = null;
      this.hedgehogs.pop();
    }

    const tw = this.walkersOn ? this.walkerCount : 0;
    while (this.walkers.length < tw) {
      const wx = this.w * (0.18 + Math.random() * 0.64);
      const m = this.walkerMode === 4 ? this.walkers.length % 4 : clamp(this.walkerMode, 0, 3);
      this.walkers.push({ x: wx, groundY: this.groundYAt(wx) + 14 * this.d, dir: Math.random() < 0.5 ? 1 : -1, coat: this.walkerCoats[this.walkers.length % 4], scarf: this.walkerScarves[this.walkers.length % 4], mode: m, phase: Math.random() * 6.28, targetX: wx + 70 * this.d, jumpY: 0, jumpVy: 0, actionTimer: 1.5, size: 0.95 + Math.random() * 0.12 });
    }
    while (this.walkers.length > tw) this.walkers.pop();
    for (let i = 0; i < this.walkers.length; i++) {
      this.walkers[i].mode = this.walkerMode === 4 ? i % 4 : clamp(this.walkerMode, 0, 3);
    }

    const tz = this.zombiesOn ? this.zombieCount : 0;
    while (this.zombies.length < tz) {
      const idx = this.zombies.length;
      const zx = this.w * (0.1 + Math.random() * 0.8);
      this.zombies.push({
        x: zx,
        groundY: this.groundYAt(zx) + 17 * this.d,
        dir: Math.random() < 0.5 ? 1 : -1,
        speed: (18 + Math.random() * 8) * this.d,
        phase: Math.random() * 6.28,
        size: 0.96 + Math.random() * 0.14,
        variant: idx % 3,
        groanTimer: 2.5 + Math.random() * 4,
        stunTimer: 0,
        jumpY: 0,
        jumpVy: 0,
        chasing: false,
        targetX: this.w * (0.12 + Math.random() * 0.76),
      });
    }
    while (this.zombies.length > tz) this.zombies.pop();
  }

  private updateTime() {
    if (this.simHour >= 1 && this.simHour <= 24) this.hourNow = this.simHour - 1;
    else if (this.nightOn) this.hourNow = 23.0;
    else if (this.realtimeOn || this.cycleOn) {
      const n = new Date();
      this.hourNow = n.getHours() + n.getMinutes() / 60;
    } else this.hourNow = 16.5;

    const hr = this.hourNow;
    if (hr < 5.5 || hr >= 20.5) {
      this.skyTop = { r: 22, g: 24, b: 56 };
      this.skyBot = { r: 64, g: 46, b: 78 };
      this.nightF = 1;
      this.duskF = 0;
    } else if (hr < 8.0) {
      const q = (hr - 5.5) / 2.5;
      this.skyTop = lerpRGB({ r: 22, g: 24, b: 56 }, { r: 108, g: 146, b: 196 }, q);
      this.skyBot = lerpRGB({ r: 64, g: 46, b: 78 }, { r: 244, g: 192, b: 148 }, q);
      this.nightF = 1 - q;
      this.duskF = Math.sin(q * Math.PI);
    } else if (hr < 16.0) {
      this.skyTop = { r: 108, g: 146, b: 196 };
      this.skyBot = { r: 238, g: 214, b: 184 };
      this.nightF = 0;
      this.duskF = 0;
    } else if (hr < 18.8) {
      const q = (hr - 16.0) / 2.8;
      this.skyTop = lerpRGB({ r: 108, g: 146, b: 196 }, { r: 92, g: 48, b: 78 }, q);
      this.skyBot = lerpRGB({ r: 238, g: 214, b: 184 }, { r: 238, g: 122, b: 64 }, q);
      this.nightF = q * 0.45;
      this.duskF = Math.sin(q * Math.PI);
    } else {
      const q = (hr - 18.8) / 1.7;
      this.skyTop = lerpRGB({ r: 92, g: 48, b: 78 }, { r: 22, g: 24, b: 56 }, q);
      this.skyBot = lerpRGB({ r: 238, g: 122, b: 64 }, { r: 64, g: 46, b: 78 }, q);
      this.nightF = 0.45 + q * 0.55;
      this.duskF = (1 - q) * 0.35;
    }
    if (this.halloweenOn) {
      this.skyTop = lerpRGB(this.skyTop, { r: 44, g: 20, b: 68 }, 0.48);
      this.skyBot = lerpRGB(this.skyBot, { r: 214, g: 92, b: 28 }, 0.32);
    }
  }

  private spawnSparks(x: number, y: number, color: string, count: number, speed = 75) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = (0.35 + Math.random() * 0.8) * speed * this.d;
      this.sparks.push({ x, y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 16 * this.d, size: (2 + Math.random() * 2.4) * this.d, color, life: 0, maxLife: 0.45 + Math.random() * 0.35 });
    }
    while (this.sparks.length > 100) this.sparks.shift();
  }

  // ==================== INPUT ====================

  public pointerDown(x: number, y: number) {
    this.touchActive = true;
    this.lastTouchX = x;

    // 1. Grab hedgehog to lift & drag
    if (this.hedgehogsOn) {
      for (let i = this.hedgehogs.length - 1; i >= 0; i--) {
        const hh = this.hedgehogs[i];
        const hy = hh.groundY - hh.jumpY;
        if (Math.abs(x - hh.x) < 28 * this.d * hh.size && y <= hy + 14 * this.d && y >= hy - 36 * this.d * hh.size) {
          this.draggingHedgehog = hh;
          hh.state = 'drag';
          this.dragOffsetX = hh.x - x;
          this.dragOffsetY = hy - y;
          this.dragLastX = x;
          this.dragLastTime = performance.now();
          return;
        }
      }
    }

    // 2. Tap squirrel to hop with acorn
    for (const sq of this.squirrels) {
      if (Math.abs(x - sq.x) < 26 * this.d * sq.size && y <= sq.groundY + 12 * this.d && y >= sq.groundY - 46 * this.d * sq.size) {
        sq.hopVy = -200 * this.d;
        this.notePops.push({ x: sq.x, y: sq.groundY - 42 * this.d, vy: -30 * this.d, text: '🌰', color: '#F4A261', life: 0, maxLife: 1.0, size: 15 * this.d });
        return;
      }
    }

    // 3. Tap fox to leap
    if (this.foxesOn && Math.abs(x - this.fox.x) < 34 * this.d && y <= this.fox.groundY + 14 * this.d && y >= this.fox.groundY - 48 * this.d) {
      this.triggerFoxLeap();
      return;
    }

    // 4. Tap walker to cheer
    for (const wk of this.walkers) {
      if (Math.abs(x - wk.x) < 26 * this.d * wk.size && y <= wk.groundY + 12 * this.d && y >= wk.groundY - 62 * this.d * wk.size) {
        wk.jumpVy = -190 * this.d;
        this.notePops.push({ x: wk.x, y: wk.groundY - 52 * this.d, vy: -32 * this.d, text: '♥', color: '#F4A261', life: 0, maxLife: 1.1, size: 16 * this.d });
        return;
      }
    }

    // 4b. Tap zombie to knock back / stun
    if (this.zombiesOn) {
      for (const zb of this.zombies) {
        const zy = zb.groundY - zb.jumpY;
        if (Math.abs(x - zb.x) < 28 * this.d * zb.size && y <= zy + 12 * this.d && y >= zy - 68 * this.d * zb.size) {
          zb.stunTimer = 0.8;
          zb.jumpVy = -145 * this.d;
          zb.x = clamp(zb.x + (zb.x >= x ? 1 : -1) * 18 * this.d, 24 * this.d, this.w - 24 * this.d);
          this.spawnSparks(zb.x, zy - 32 * this.d, '#A3E635', 10, 68);
          this.notePops.push({ x: zb.x, y: zy - 58 * this.d, vy: -30 * this.d, text: 'Groar!', color: '#BEF264', life: 0, maxLife: 1.0, size: 13 * this.d });
          return;
        }
      }
    }

    // 5. Tap geese to scatter
    for (const gs of this.geese) {
      if (Math.hypot(x - gs.x, y - gs.y) < 32 * this.d) {
        gs.scattered = true;
        gs.vy = -75 * this.d;
        gs.vx *= 1.4;
        this.notePops.push({ x: gs.x, y: gs.y - 12 * this.d, vy: -24 * this.d, text: '♪', color: '#FFE082', life: 0, maxLife: 1.0, size: 14 * this.d });
        return;
      }
    }

    // 6. Tap ground -> plant mushroom / pumpkin or kick leaves
    const gy = this.groundYAt(x);
    if (this.mushroomsOn && y >= gy - 8 * this.d) {
      this.mushrooms.push({
        x, y: Math.min(this.h - 10 * this.d, y),
        kind: this.halloweenOn || this.sceneIdx === 5 ? 2 : Math.floor(Math.random() * 2),
        scale: 0.8 + Math.random() * 0.4, color: Math.random() < 0.5 ? '#D62828' : '#E76F51', growth: 0.08,
      });
      while (this.mushrooms.length > 26) this.mushrooms.shift();
      this.spawnSparks(x, y, '#F4A261', 6, 48);
      return;
    }

    // 7. Tap sky -> puff of swirling leaves
    for (let i = 0; i < 8; i++) this.spawnLeaf(x + (Math.random() - 0.5) * 24 * this.d, y + (Math.random() - 0.5) * 24 * this.d, true);
  }

  public pointerMove(x: number, y: number) {
    if (!this.touchActive) return;
    const dx = x - this.lastTouchX;
    this.lastTouchX = x;

    const hh = this.draggingHedgehog;
    if (hh) {
      const now = performance.now();
      const dtMs = Math.max(16, now - this.dragLastTime);
      hh.vx = clamp(((x - this.dragLastX) / (dtMs / 1000)), -240 * this.d, 240 * this.d);
      this.dragLastX = x;
      this.dragLastTime = now;
      hh.x = clamp(x + this.dragOffsetX, 24 * this.d, this.w - 24 * this.d);
      hh.jumpY = Math.max(0, hh.groundY - clamp(y + this.dragOffsetY, 52 * this.d, hh.groundY));
      return;
    }

    // Swipe blows leaves sideways
    for (const lf of this.leaves) {
      if (Math.hypot(x - lf.x, y - lf.y) < 90 * this.d) {
        lf.vx += dx * 2.4;
      }
    }
  }

  public pointerUp() {
    this.touchActive = false;
    if (this.draggingHedgehog) {
      this.draggingHedgehog.state = 'walk';
      this.draggingHedgehog.jumpVy = 0;
      this.draggingHedgehog = null;
    }
  }

  // ==================== UPDATE ====================

  public step(dt: number) {
    if (this.w === 0 || this.h === 0) return;
    this.t += dt;
    this.timeCheck += dt;
    if (this.timeCheck >= 0.8) { this.timeCheck = 0; this.updateTime(); }

    const rawT = this.tiltSnow ? ((this.simTilt !== 0 ? this.simTilt / 100 : this.tiltRaw) * (this.tiltSens / 100)) : 0;
    this.tilt += (rawT - this.tilt) * Math.min(1, dt * 4);
    this.windTimer -= dt;
    if (this.windTimer <= 0) {
      this.windTimer = 2.4 + Math.random() * 3.4;
      const amp = 12 + this.windSetting * 0.65;
      this.windTarget = ((Math.random() * 2 - 1) * amp * 0.55 + amp * 0.4) * this.d;
    }
    this.gustBoost = Math.max(0, this.gustBoost - dt * 0.72);
    this.wind += ((this.windTarget + this.tilt * 72 * this.d + this.gustBoost * 98 * this.d) - this.wind) * Math.min(1, dt * 2.2);
    this.halloweenFlash = Math.max(0, this.halloweenFlash - dt * 1.4);
    this.owlBlinkTimer -= dt;
    if (this.owlBlinkTimer < -0.18) this.owlBlinkTimer = 2.6 + Math.random() * 2.8;

    // Clouds & mist
    if (this.cloudsOn) {
      for (const cl of this.clouds) {
        cl.x += (cl.speed + this.wind * 0.2) * dt;
        if (cl.x > this.w + 150 * this.d * cl.scale) cl.x = -140 * this.d * cl.scale;
        else if (cl.x < -160 * this.d * cl.scale) cl.x = this.w + 140 * this.d * cl.scale;
      }
    }
    if (this.mistOn) {
      for (const m of this.mists) {
        m.x += (m.speed + this.wind * 0.14) * dt;
        if (m.x > this.w + m.w * 0.5) m.x = -m.w;
      }
    }

    // Falling leaves
    const targetLeaves = this.leavesOn ? (this.batterySaver ? Math.max(8, Math.floor((12 + this.leafDensity * 0.45) / 2)) : Math.floor(12 + this.leafDensity * 0.48)) : 0;
    while (this.leaves.length < targetLeaves) this.spawnLeaf(Math.random() * this.w, Math.random() * this.h, false);
    for (let i = this.leaves.length - 1; i >= 0; i--) {
      const lf = this.leaves[i];
      lf.phase += dt * (2.4 + lf.depth);
      const flutter = Math.sin(lf.phase) * 28 * this.d;
      lf.vx += ((this.wind * (0.45 + lf.depth * 0.45) + flutter) - lf.vx) * Math.min(1, dt * 2.6);
      lf.x += lf.vx * dt;
      lf.y += lf.vy * dt;
      lf.rot += lf.spin * dt;
      const gy = this.groundYAt(lf.x) + 18 * this.d;
      if (lf.y >= gy) {
        if (this.leafAccum && this.settledLeaves.length < (this.batterySaver ? 55 : 110)) {
          this.settledLeaves.push({ x: lf.x, y: lf.y + (Math.random() - 0.5) * 16 * this.d, size: lf.size * 0.9, rot: lf.rot, color: lf.color, alpha: 0.94, life: 0 });
        }
        this.leaves.splice(i, 1);
      } else if (lf.x > this.w + 35 * this.d) lf.x = -24 * this.d;
      else if (lf.x < -35 * this.d) lf.x = this.w + 24 * this.d;
    }
    // Settled leaves persist on the ground and ONLY disappear when the leaf sweeper collects them (or accumulation is turned off)
    for (let i = this.settledLeaves.length - 1; i >= 0; i--) {
      const sl = this.settledLeaves[i];
      sl.life += dt;
      if (!this.leafAccum) {
        sl.alpha -= dt * 0.6;
        if (sl.alpha <= 0) this.settledLeaves.splice(i, 1);
      }
    }

    // Rain & glass droplets
    const targetRain = this.rainOn ? (this.batterySaver ? Math.floor((15 + this.rainIntensity * 0.8) / 2) : Math.floor(15 + this.rainIntensity * 0.85)) : 0;
    while (this.rainDrops.length < targetRain) this.rainDrops.push({ x: Math.random() * this.w, y: Math.random() * this.h, len: (13 + Math.random() * 14) * this.d, speed: (360 + Math.random() * 160) * this.d, alpha: 0.28 + Math.random() * 0.3 });
    while (this.rainDrops.length > targetRain) this.rainDrops.pop();
    for (const rd of this.rainDrops) {
      rd.x += this.wind * 1.4 * dt;
      rd.y += rd.speed * dt;
      if (rd.y > this.h) {
        if (this.sceneIdx === 3 && Math.random() < 0.3) this.ripples.push({ x: rd.x, y: this.h * 0.86, r: 2 * this.d, maxR: 16 * this.d, alpha: 0.48 });
        rd.y = -20 * this.d; rd.x = Math.random() * this.w;
      }
    }
    if (this.glassDropsOn) {
      for (const gd of this.glassDrops) {
        if (gd.stopTimer > 0) { gd.stopTimer -= dt; continue; }
        gd.y += gd.speed * dt;
        gd.x += Math.sin(this.t * 2 + gd.y * 0.04) * 4 * this.d * dt;
        if (Math.random() < dt * 0.35) gd.stopTimer = 0.4 + Math.random() * 1.2;
        if (gd.y > this.h + 12 * this.d) { gd.y = -12 * this.d; gd.x = Math.random() * this.w; }
      }
    }

    // Mushrooms grow pop
    for (const m of this.mushrooms) {
      if (m.growth < 1) m.growth = Math.min(1, m.growth + dt * 2.5);
    }

    // Squirrels
    for (const sq of this.squirrels) {
      sq.phase += dt * 5;
      if (sq.hopY > 0 || sq.hopVy < 0) {
        sq.hopVy += 480 * this.d * dt; sq.hopY -= sq.hopVy * dt; sq.x += sq.vx * dt;
        if (sq.hopY <= 0) { sq.hopY = 0; sq.hopVy = 0; sq.vx = 0; }
      } else {
        sq.hopTimer -= dt;
        if (sq.hopTimer <= 0) {
          sq.hopTimer = 1.1 + Math.random() * 2.4;
          if (Math.random() < 0.35) sq.dir *= -1;
          if (sq.x < 44 * this.d) sq.dir = 1;
          if (sq.x > this.w - 44 * this.d) sq.dir = -1;
          sq.hopVy = -(145 + Math.random() * 45) * this.d;
          sq.vx = sq.dir * (62 + Math.random() * 26) * this.d;
        }
      }
      sq.x = clamp(sq.x, 22 * this.d, this.w - 22 * this.d);
      sq.groundY = this.groundYAt(sq.x) + 20 * this.d;
    }

    // Hedgehogs — strictly grounded natural walking (never jump!)
    for (const hh of this.hedgehogs) {
      if (hh.state === 'drag') continue;
      if (hh.jumpY > 0) {
        // Gentle gravity settle ONLY if dropped from a user drag
        hh.jumpVy += 460 * this.d * dt; hh.jumpY -= hh.jumpVy * dt; hh.x += hh.vx * dt;
        if (hh.jumpY <= 0) { hh.jumpY = 0; hh.jumpVy = 0; hh.vx = 0; }
      } else {
        hh.jumpVy = 0;
        hh.timer -= dt;
        if (hh.timer <= 0) { hh.timer = 2.2 + Math.random() * 3.2; hh.state = Math.random() < 0.35 ? 'pause' : 'walk'; if (Math.random() < 0.35) hh.dir *= -1; }
        if (hh.state === 'walk') {
          const moveDx = hh.dir * hh.speed * dt;
          hh.x += moveDx;
          hh.phase += Math.abs(moveDx) / Math.max(1, 2.8 * this.d * hh.size);
          if (hh.x < 24 * this.d) hh.dir = 1;
          if (hh.x > this.w - 24 * this.d) hh.dir = -1;
        }
      }
      hh.x = clamp(hh.x, 22 * this.d, this.w - 22 * this.d);
      hh.groundY = this.groundYAt(hh.x) + 28 * this.d;
    }

    // Walkers with organic random pauses, variable strolling speed & look-around
    for (const wk of this.walkers) {
      if (wk.walkSpeed === undefined) wk.walkSpeed = 0.74 + Math.random() * 0.56;
      if (wk.pauseTimer === undefined) wk.pauseTimer = 0;
      const scared = (wk.scaredTimer ?? 0) > 0;
      if (scared) {
        wk.scaredTimer = Math.max(0, (wk.scaredTimer ?? 0) - dt);
        wk.pauseTimer = 0;
      }
      if (wk.jumpY > 0 || wk.jumpVy < 0) {
        wk.jumpVy += 500 * this.d * dt; wk.jumpY -= wk.jumpVy * dt;
        if (wk.jumpY <= 0) { wk.jumpY = 0; wk.jumpVy = 0; }
      }
      if (wk.pauseTimer > 0 && !scared) {
        wk.pauseTimer -= dt;
        wk.lookTilt = Math.sin(this.t * 1.2 + wk.size * 8) * 0.07;
      } else {
        const dx = wk.targetX - wk.x;
        if (Math.abs(dx) > 10 * this.d) {
          const ease = scared ? 1 : clamp(Math.abs(dx) / (46 * this.d), 0.45, 1);
          wk.dir = dx > 0 ? 1 : -1;
          const moveDx = wk.dir * (scared ? 44 : 16 * wk.walkSpeed * ease) * this.d * dt;
          wk.x += moveDx;
          // Couple stride phase strictly to ground displacement so feet plant cleanly
          wk.phase += Math.abs(moveDx) / Math.max(1, 5.4 * this.d * wk.size);
          wk.lookTilt = 0;
          if (!scared && Math.abs(dx) > 55 * this.d && Math.random() < dt * 0.16) {
            wk.pauseTimer = 1.2 + Math.random() * 2.2;
            if (Math.random() < 0.28) wk.dir *= -1;
          }
        } else {
          wk.actionTimer -= dt;
          wk.lookTilt = Math.sin(this.t * 1.1 + wk.size * 6) * 0.06;
          if (wk.actionTimer <= 0) {
            wk.actionTimer = 2.0 + Math.random() * 3.0;
            wk.walkSpeed = 0.76 + Math.random() * 0.42;
            if (wk.mode === 0 && !scared) this.spawnSparks(wk.x + wk.dir * 18 * this.d, wk.groundY, '#F4A261', 3, 38);
            wk.targetX = this.w * (0.1 + Math.random() * 0.8);
          }
        }
      }
      wk.x = clamp(wk.x, 22 * this.d, this.w - 22 * this.d);
      wk.groundY = this.groundYAt(wk.x) + 14 * this.d;
    }

    // Zombies: shamble & actively chase nearby animals or scare walkers
    if (this.zombiesOn) {
      for (const zb of this.zombies) {
        if (zb.jumpY > 0 || zb.jumpVy < 0) {
          zb.jumpVy += 490 * this.d * dt; zb.jumpY -= zb.jumpVy * dt;
          if (zb.jumpY <= 0) { zb.jumpY = 0; zb.jumpVy = 0; }
        }
        if (zb.stunTimer > 0) {
          zb.stunTimer -= dt;
          zb.phase += dt * 1.4;
          continue;
        }
        // Find closest living prey (fox, hedgehogs, squirrels, walkers)
        let bestDist = 290 * this.d;
        let preyX: number | null = null;
        let preyKind: 'fox' | 'sq' | 'hh' | 'wk' | null = null;
        let preyIdx = -1;

        if (this.foxesOn) {
          const fd = Math.abs(this.fox.x - zb.x);
          if (fd < bestDist) { bestDist = fd; preyX = this.fox.x; preyKind = 'fox'; }
        }
        for (let i = 0; i < this.squirrels.length; i++) {
          const sd = Math.abs(this.squirrels[i].x - zb.x);
          if (sd < bestDist) { bestDist = sd; preyX = this.squirrels[i].x; preyKind = 'sq'; preyIdx = i; }
        }
        for (let i = 0; i < this.hedgehogs.length; i++) {
          const hh = this.hedgehogs[i];
          if (hh.state === 'drag') continue;
          const hd = Math.abs(hh.x - zb.x);
          if (hd < bestDist) { bestDist = hd; preyX = hh.x; preyKind = 'hh'; preyIdx = i; }
        }
        for (let i = 0; i < this.walkers.length; i++) {
          const wd = Math.abs(this.walkers[i].x - zb.x);
          if (wd < bestDist) { bestDist = wd; preyX = this.walkers[i].x; preyKind = 'wk'; preyIdx = i; }
        }

        if (preyX !== null && preyKind !== null) {
          zb.chasing = true;
          zb.targetX = preyX;
          const dx = preyX - zb.x;
          if (Math.abs(dx) > 6 * this.d) zb.dir = dx > 0 ? 1 : -1;
          zb.x += zb.dir * zb.speed * 1.48 * dt;
          zb.phase += dt * 4.8;

          // React when close!
          if (bestDist < 118 * this.d && preyKind === 'wk' && preyIdx >= 0) {
            const wk = this.walkers[preyIdx];
            if ((wk.scaredTimer ?? 0) <= 0.4) {
              wk.scaredTimer = 2.6;
              wk.jumpVy = -205 * this.d;
              const fleeDir = wk.x >= zb.x ? 1 : -1;
              wk.dir = fleeDir;
              wk.targetX = clamp(wk.x + fleeDir * 220 * this.d, 26 * this.d, this.w - 26 * this.d);
              this.notePops.push({ x: wk.x, y: wk.groundY - 56 * this.d, vy: -36 * this.d, text: '!', color: '#EF4444', life: 0, maxLife: 1.0, size: 18 * this.d });
              this.spawnSparks(wk.x, wk.groundY - 26 * this.d, '#FEF08A', 5, 45);
            }
          } else if (bestDist < 96 * this.d && preyKind === 'fox') {
            // Fox runs away strictly on the ground (never jumps!)
            this.fox.dir = this.fox.x >= zb.x ? 1 : -1;
            this.fox.pauseTimer = 0;
            this.fox.speed = 68 * this.d;
            this.fox.x = clamp(this.fox.x + this.fox.dir * 20 * this.d, 30 * this.d, this.w - 30 * this.d);
            this.notePops.push({ x: this.fox.x, y: this.fox.groundY - 40 * this.d, vy: -30 * this.d, text: '!', color: '#F97316', life: 0, maxLife: 0.8, size: 15 * this.d });
          } else if (bestDist < 90 * this.d && preyKind === 'sq' && preyIdx >= 0) {
            const sq = this.squirrels[preyIdx];
            if (sq.hopY <= 1 * this.d) {
              sq.dir = sq.x >= zb.x ? 1 : -1;
              sq.hopVy = -210 * this.d;
              sq.vx = sq.dir * 115 * this.d;
            }
          } else if (bestDist < 84 * this.d && preyKind === 'hh' && preyIdx >= 0) {
            // Hedgehog scurries faster along the ground (never jumps!)
            const hh = this.hedgehogs[preyIdx];
            hh.dir = hh.x >= zb.x ? 1 : -1;
            hh.state = 'walk';
            hh.x = clamp(hh.x + hh.dir * 10 * this.d, 22 * this.d, this.w - 22 * this.d);
          }
        } else {
          zb.chasing = false;
          zb.phase += dt * 3.1;
          const dx = zb.targetX - zb.x;
          if (Math.abs(dx) > 12 * this.d) {
            zb.dir = dx > 0 ? 1 : -1;
            zb.x += zb.dir * zb.speed * dt;
          } else {
            zb.targetX = this.w * (0.1 + Math.random() * 0.8);
          }
        }

        zb.groanTimer -= dt;
        if (zb.groanTimer <= 0) {
          zb.groanTimer = 4.5 + Math.random() * 5.0;
          if (zb.chasing) {
            this.notePops.push({ x: zb.x, y: zb.groundY - 56 * this.d * zb.size, vy: -22 * this.d, text: 'Grrr…', color: '#A3E635', life: 0, maxLife: 1.1, size: 12 * this.d });
          }
        }

        zb.x = clamp(zb.x, 22 * this.d, this.w - 22 * this.d);
        zb.groundY = this.groundYAt(zb.x) + 17 * this.d;
      }
    }

    // Fox — strictly grounded smooth walking/trotting (never jumps!)
    if (this.foxesOn) {
      this.fox.hopY = 0;
      this.fox.hopVy = 0;
      // Gently relax trotting burst speed back to calm natural walk
      const baseFoxSpd = 30 * this.d;
      this.fox.speed += (baseFoxSpd - this.fox.speed) * Math.min(1, dt * 1.4);
      if (this.fox.pauseTimer > 0) this.fox.pauseTimer -= dt;
      else {
        const moveDx = this.fox.dir * this.fox.speed * dt;
        this.fox.x += moveDx;
        this.fox.phase += Math.abs(moveDx) / Math.max(1, 5.4 * this.d);
        if (this.fox.x > this.w - 36 * this.d) { this.fox.dir = -1; this.fox.pauseTimer = 1.6; }
        if (this.fox.x < 36 * this.d) { this.fox.dir = 1; this.fox.pauseTimer = 1.6; }
      }
      this.fox.groundY = this.groundYAt(this.fox.x) + 18 * this.d;
    }

    // Migrating geese
    if (this.birdsOn) {
      this.gooseTimer -= dt;
      const bi = this.birdFreq === 0 ? 11 : this.birdFreq === 1 ? 6.5 : 3.2;
      if (this.gooseTimer <= 0 && this.geese.length < 10) {
        this.gooseTimer = bi + Math.random() * 3;
        this.triggerGeeseFlock();
      }
    }
    for (let i = this.geese.length - 1; i >= 0; i--) {
      const g = this.geese[i];
      g.wingPhase += dt * (g.scattered ? 13 : 8);
      g.x += g.vx * dt; g.y += g.vy * dt + Math.sin(g.wingPhase * 0.4) * 6 * this.d * dt;
      if (g.x < -180 * this.d || g.x > this.w + 180 * this.d || g.y < -60 * this.d) this.geese.splice(i, 1);
    }

    // Bats at dusk/night or Halloween
    if (this.batsOn && (this.nightF > 0.25 || this.duskF > 0.35 || this.halloweenOn)) {
      this.batSpawnTimer -= dt;
      if (this.batSpawnTimer <= 0 && this.bats.length < (this.halloweenOn ? 10 : 5)) {
        this.batSpawnTimer = this.halloweenOn ? 1.8 : 4.2;
        const fl = Math.random() < 0.5;
        this.bats.push({ x: fl ? -24 * this.d : this.w + 24 * this.d, y: this.h * (0.14 + Math.random() * 0.32), vx: (fl ? 1 : -1) * (82 + Math.random() * 44) * this.d, vy: (Math.random() - 0.5) * 24 * this.d, wingPhase: Math.random() * 6.28, scale: 0.75 + Math.random() * 0.45 });
      }
    }
    for (let i = this.bats.length - 1; i >= 0; i--) {
      const b = this.bats[i];
      b.wingPhase += dt * 16;
      b.x += b.vx * dt; b.y += b.vy * dt + Math.sin(b.wingPhase * 0.45) * 18 * this.d * dt;
      if (b.x < -60 * this.d || b.x > this.w + 60 * this.d) this.bats.splice(i, 1);
    }

    // Cottage chimney smoke
    if (this.sceneIdx === 2) {
      this.smokeTimer -= dt;
      if (this.smokeTimer <= 0) {
        this.smokeTimer = 0.35;
        const cx = this.w * 0.68 + 16 * this.d;
        const cy = this.groundYAt(cx) - 62 * this.d;
        this.smokePuffs.push({ x: cx, y: cy, vx: this.wind * 0.4, vy: -(22 + Math.random() * 12) * this.d, r: (5 + Math.random() * 4) * this.d, alpha: 0.34, life: 0, maxLife: 3.0 });
      }
    }
    for (let i = this.smokePuffs.length - 1; i >= 0; i--) {
      const sm = this.smokePuffs[i]; sm.life += dt; sm.x += sm.vx * dt; sm.y += sm.vy * dt; sm.r += 7 * this.d * dt;
      if (sm.life >= sm.maxLife) this.smokePuffs.splice(i, 1);
    }

    // Embers / warm autumn spores
    if (this.embersOn) {
      for (const e of this.embers) {
        e.phase += dt * 2.2;
        e.x += (e.vx + this.wind * 0.28 + Math.sin(e.phase) * 10 * this.d) * dt;
        e.y += e.vy * dt;
        if (e.y < -10) { e.y = this.h + 10; e.x = Math.random() * this.w; }
        if (e.x > this.w + 15) e.x = -10;
        if (e.x < -15) e.x = this.w + 10;
      }
    }

    for (let i = this.ripples.length - 1; i >= 0; i--) { const rp = this.ripples[i]; rp.r += 34 * this.d * dt; rp.alpha -= dt * 0.9; if (rp.alpha <= 0) this.ripples.splice(i, 1); }
    for (let i = this.sparks.length - 1; i >= 0; i--) { const sk = this.sparks[i]; sk.life += dt; sk.x += sk.vx * dt; sk.y += sk.vy * dt; sk.vy += 120 * this.d * dt; if (sk.life >= sk.maxLife) this.sparks.splice(i, 1); }
    for (let i = this.notePops.length - 1; i >= 0; i--) { const np = this.notePops[i]; np.life += dt; np.y += np.vy * dt; if (np.life >= np.maxLife) this.notePops.splice(i, 1); }

    // Leaf sweeper / collector machine update
    if (this.sweeperOn && !this.sweeper.active) {
      this.sweeper.cooldown -= dt;
      if (this.sweeper.cooldown <= 0 && this.settledLeaves.length >= 10) {
        this.triggerLeafSweeper();
      }
    }
    if (this.sweeper.active) {
      const speed = (15 + (this.sweeperSpeed / 100) * 39) * this.d;
      const moveDx = this.sweeper.dir * speed * dt;
      this.sweeper.x += moveDx;
      this.sweeper.wheelAngle += Math.abs(moveDx) / Math.max(1, 8.2 * this.d);
      this.sweeper.brushAngle += dt * 11.5;

      // Vacuum up settled leaves underneath / just in front of the nozzle
      const intakeX = this.sweeper.x + this.sweeper.dir * 22 * this.d;
      const gy = this.groundYAt(this.sweeper.x);
      for (let i = this.settledLeaves.length - 1; i >= 0; i--) {
        const sl = this.settledLeaves[i];
        if (Math.abs(sl.x - intakeX) <= 22 * this.d || Math.abs(sl.x - this.sweeper.x) <= 20 * this.d) {
          if (this.sweeper.swirls.length < 36) {
            this.sweeper.swirls.push({
              x: sl.x,
              y: sl.y,
              vx: (-this.sweeper.dir * (38 + Math.random() * 26)) * this.d,
              vy: -(68 + Math.random() * 34) * this.d,
              rot: sl.rot,
              size: sl.size,
              color: sl.color,
              life: 0,
              maxLife: 0.34,
            });
          }
          this.settledLeaves.splice(i, 1);
          this.sweeper.hopperFill = Math.min(1, this.sweeper.hopperFill + 0.032);
        }
      }
      // Exhaust puff
      this.sweeper.smokeTimer -= dt;
      if (this.sweeper.smokeTimer <= 0 && this.sweeper.smoke.length < 16) {
        this.sweeper.smokeTimer = 0.25;
        this.sweeper.smoke.push({
          x: this.sweeper.x - this.sweeper.dir * 8 * this.d,
          y: gy - 32 * this.d,
          vx: (-this.sweeper.dir * 8 + this.wind * 0.2) * this.d,
          vy: -(20 + Math.random() * 10) * this.d,
          r: (2.8 + Math.random() * 1.4) * this.d,
          life: 0,
          maxLife: 0.88 + Math.random() * 0.4,
        });
      }
      if ((this.sweeper.dir > 0 && this.sweeper.x > this.w + 96 * this.d) || (this.sweeper.dir < 0 && this.sweeper.x < -96 * this.d)) {
        this.sweeper.active = false;
        this.sweeper.cooldown = 16 + Math.random() * 12;
      }
    }
    for (let i = this.sweeper.swirls.length - 1; i >= 0; i--) {
      const sw = this.sweeper.swirls[i];
      sw.life += dt;
      sw.x += sw.vx * dt;
      sw.y += sw.vy * dt;
      sw.rot += 10 * dt;
      if (sw.life >= sw.maxLife) this.sweeper.swirls.splice(i, 1);
    }
    for (let i = this.sweeper.smoke.length - 1; i >= 0; i--) {
      const sm = this.sweeper.smoke[i];
      sm.life += dt;
      sm.x += sm.vx * dt;
      sm.y += sm.vy * dt;
      sm.r += 3.4 * this.d * dt;
      if (sm.life >= sm.maxLife) this.sweeper.smoke.splice(i, 1);
    }
  }

  // ==================== RENDER ====================

  public render(c: CanvasRenderingContext2D) {
    if (this.w === 0 || this.h === 0) return;

    if (this.bgImg) {
      const s = Math.max(this.w / this.bgImg.width, this.h / this.bgImg.height);
      const dw = this.bgImg.width * s, dh = this.bgImg.height * s;
      c.drawImage(this.bgImg, (this.w - dw) * 0.5, (this.h - dh) * 0.5, dw, dh);
      if (this.nightF > 0.02) {
        c.fillStyle = `rgba(12,16,42,${(this.nightF * 0.64).toFixed(3)})`;
        c.fillRect(0, 0, this.w, this.h);
      }
      if (this.dimAlpha > 0.01) { c.fillStyle = `rgba(0,0,0,${this.dimAlpha.toFixed(3)})`; c.fillRect(0, 0, this.w, this.h); }
    } else {
      this.drawSky(c);
      this.drawCelestials(c);
      if (this.cloudsOn) this.drawClouds(c);
      if (this.sunbeamsOn && this.nightF < 0.5) this.drawSunbeams(c);
      this.drawHillsAndGround(c);
      this.drawSmoke(c);
      this.drawTrees(c);
      if (this.mistOn) this.drawMist(c);
    }

    this.drawGeese(c);
    this.drawBats(c);
    this.drawSettledLeaves(c);
    if (this.mushroomsOn) this.drawMushrooms(c);
    if (this.foxesOn) this.drawFox(c);
    this.drawWalkers(c);
    this.drawLeafSweeper(c);
    if (this.zombiesOn) this.drawZombies(c);
    this.drawSquirrels(c);
    this.drawHedgehogs(c);
    if (this.embersOn) this.drawEmbers(c);
    if (this.leavesOn) this.drawLeaves(c);
    if (this.rainOn) this.drawRain(c);
    if (this.glassDropsOn) this.drawGlassDrops(c);
    if (this.frameOn) this.drawTopFrame(c);
    this.drawRipples(c);
    this.drawSparks(c);
    this.drawNotePops(c);

    if (this.halloweenFlash > 0.01) {
      c.fillStyle = `rgba(255,158,36,${this.halloweenFlash.toFixed(3)})`;
      c.fillRect(0, 0, this.w, this.h);
    }
  }

  private drawSky(c: CanvasRenderingContext2D) {
    const g = c.createLinearGradient(0, 0, 0, this.h * 0.82);
    g.addColorStop(0, rgbCss(this.skyTop));
    g.addColorStop(1, rgbCss(this.skyBot));
    c.fillStyle = g;
    c.fillRect(0, 0, this.w, this.h);
  }

  private drawCelestials(c: CanvasRenderingContext2D) {
    if (this.nightF > 0.08 || this.halloweenOn) {
      const sv = Math.max(this.nightF, this.halloweenOn ? 0.55 : 0);
      for (const st of this.stars) {
        const tw = 0.55 + 0.45 * Math.sin(this.t * 2.2 + st.phase);
        c.fillStyle = `rgba(255,244,218,${(sv * tw * 0.9).toFixed(3)})`;
        c.beginPath(); c.arc(st.x, st.y, st.r, 0, Math.PI * 2); c.fill();
      }
    }
    if (this.hourNow >= 6 && this.hourNow <= 19 && !this.halloweenOn) {
      const q = clamp((this.hourNow - 6) / 13, 0, 1);
      const sx = this.w * (0.14 + q * 0.72);
      const sy = this.h * (0.45 - Math.sin(q * Math.PI) * 0.28);
      const sr = 26 * this.d;
      c.fillStyle = 'rgba(255,204,128,0.22)'; c.beginPath(); c.arc(sx, sy, sr * 2.5, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#FFE082'; c.beginPath(); c.arc(sx, sy, sr, 0, Math.PI * 2); c.fill();
    } else {
      const mx = this.w * 0.74, my = this.h * 0.16, mr = (this.halloweenOn ? 30 : 23) * this.d;
      c.fillStyle = this.halloweenOn ? 'rgba(255,190,92,0.22)' : 'rgba(235,232,255,0.18)';
      c.beginPath(); c.arc(mx, my, mr * 2.2, 0, Math.PI * 2); c.fill();
      c.fillStyle = this.halloweenOn ? '#FFCF70' : '#F4F1EA';
      c.beginPath(); c.arc(mx, my, mr, 0, Math.PI * 2); c.fill();
    }
  }

  private drawClouds(c: CanvasRenderingContext2D) {
    const col = this.nightF > 0.5 ? 'rgba(92,76,108,' : this.halloweenOn ? 'rgba(130,84,118,' : 'rgba(252,226,198,';
    for (const cl of this.clouds) {
      const s = 26 * this.d * cl.scale;
      c.fillStyle = `${col}${(cl.alpha * 0.78).toFixed(3)})`;
      c.beginPath();
      c.arc(cl.x, cl.y, s, 0, Math.PI * 2);
      c.arc(cl.x - s * 0.9, cl.y + s * 0.2, s * 0.76, 0, Math.PI * 2);
      c.arc(cl.x + s * 0.9, cl.y + s * 0.22, s * 0.76, 0, Math.PI * 2);
      c.fill();
    }
  }

  private drawSunbeams(c: CanvasRenderingContext2D) {
    const a = clamp((1 - this.nightF * 2) * 0.085, 0, 0.12);
    if (a <= 0.008) return;
    c.fillStyle = `rgba(255,212,130,${a.toFixed(3)})`;
    for (let i = 0; i < 3; i++) {
      const bx = this.w * (0.16 + i * 0.26) + Math.sin(this.t * 0.26 + i) * 16 * this.d;
      c.beginPath(); c.moveTo(bx, 0); c.lineTo(bx + 54 * this.d, 0); c.lineTo(bx + 190 * this.d, this.h * 0.85); c.lineTo(bx + 88 * this.d, this.h * 0.85); c.closePath(); c.fill();
    }
  }

  private drawMist(c: CanvasRenderingContext2D) {
    for (const m of this.mists) {
      c.fillStyle = `rgba(244,226,204,${m.alpha.toFixed(3)})`;
      c.beginPath(); c.ellipse(m.x, m.y, m.w * 0.5, m.h * 0.5, 0, 0, Math.PI * 2); c.fill();
    }
  }

  private drawHillsAndGround(c: CanvasRenderingContext2D) {
    // Softened distant hills for clean figure-ground contrast
    c.fillStyle = rgbCss(lerpRGB({ r: 168, g: 118, b: 92 }, { r: 44, g: 32, b: 48 }, this.nightF * 0.72));
    c.beginPath(); c.moveTo(0, this.h);
    for (let i = 0; i <= 24; i++) c.lineTo((i / 24) * this.w, this.h * 0.68 - Math.sin(i * 0.36 + this.sceneIdx) * 26 * this.d);
    c.lineTo(this.w, this.h); c.closePath(); c.fill();

    // Vineyard rows
    if (this.sceneIdx === 4) {
      for (let r = 0; r < 3; r++) {
        c.fillStyle = rgbCss(lerpRGB({ r: 148, g: 64, b: 46 }, { r: 48, g: 26, b: 36 }, this.nightF * 0.65));
        c.fillRect(0, this.h * (0.71 + r * 0.028), this.w, 10 * this.d);
      }
    }

    // River in bridge scene
    if (this.sceneIdx === 3) {
      c.fillStyle = rgbCss(lerpRGB({ r: 88, g: 128, b: 162 }, { r: 22, g: 34, b: 62 }, this.nightF * 0.72));
      c.fillRect(0, this.h * 0.82, this.w, this.h * 0.18);
      c.strokeStyle = rgbCss(lerpRGB({ r: 124, g: 76, b: 46 }, { r: 52, g: 34, b: 28 }, this.nightF * 0.6));
      c.lineWidth = 7 * this.d;
      c.beginPath(); c.arc(this.w * 0.5, this.h * 0.83, 62 * this.d, Math.PI, 0); c.stroke();
    } else {
      const gTop = lerpRGB({ r: 158, g: 102, b: 52 }, { r: 42, g: 28, b: 32 }, this.nightF * 0.7);
      const gBot = lerpRGB({ r: 96, g: 58, b: 32 }, { r: 24, g: 16, b: 22 }, this.nightF * 0.7);
      const gr = c.createLinearGradient(0, this.h * 0.74, 0, this.h);
      gr.addColorStop(0, rgbCss(gTop)); gr.addColorStop(1, rgbCss(gBot));
      c.fillStyle = gr;
      c.beginPath(); c.moveTo(0, this.h);
      for (let i = 0; i <= 26; i++) { const px = (i / 26) * this.w; c.lineTo(px, this.groundYAt(px)); }
      c.lineTo(this.w, this.h); c.closePath(); c.fill();
    }

    // Cottage scene
    if (this.sceneIdx === 2) {
      const cx = this.w * 0.68, cy = this.groundYAt(cx);
      c.fillStyle = rgbCss(lerpRGB({ r: 232, g: 214, b: 186 }, { r: 82, g: 72, b: 78 }, this.nightF * 0.62));
      c.fillRect(cx - 32 * this.d, cy - 36 * this.d, 64 * this.d, 44 * this.d);
      c.fillStyle = '#7C3F2C';
      c.fillRect(cx + 12 * this.d, cy - 62 * this.d, 10 * this.d, 26 * this.d);
      c.beginPath(); c.moveTo(cx - 38 * this.d, cy - 36 * this.d); c.lineTo(cx, cy - 64 * this.d); c.lineTo(cx + 38 * this.d, cy - 36 * this.d); c.closePath(); c.fill();
      c.fillStyle = this.nightF > 0.25 || this.duskF > 0.3 ? '#FFD166' : '#64748B';
      c.fillRect(cx - 20 * this.d, cy - 22 * this.d, 12 * this.d, 12 * this.d);
      c.fillStyle = '#5D4037';
      c.fillRect(cx + 8 * this.d, cy - 18 * this.d, 12 * this.d, 26 * this.d);
    }
  }

  private drawSmoke(c: CanvasRenderingContext2D) {
    for (const sm of this.smokePuffs) {
      c.fillStyle = `rgba(220,210,204,${(sm.alpha * (1 - sm.life / sm.maxLife)).toFixed(3)})`;
      c.beginPath(); c.arc(sm.x, sm.y, sm.r, 0, Math.PI * 2); c.fill();
    }
  }

  private drawTrees(c: CanvasRenderingContext2D) {
    for (let ti = 0; ti < this.trees.length; ti++) {
      const tr = this.trees[ti];
      const sway = Math.sin(this.t * 1.1 + tr.phase) * 3.5 * this.d + this.wind * 0.09;
      const s = tr.scale * this.d;
      c.fillStyle = rgbCss(lerpRGB({ r: 88, g: 56, b: 38 }, { r: 34, g: 22, b: 26 }, this.nightF * 0.65));
      c.beginPath(); c.moveTo(tr.x - 10 * s, tr.baseY); c.lineTo(tr.x - 5 * s + sway * 0.4, tr.baseY - 78 * s); c.lineTo(tr.x + 5 * s + sway * 0.4, tr.baseY - 78 * s); c.lineTo(tr.x + 10 * s, tr.baseY); c.closePath(); c.fill();
      if (tr.kind === 1) {
        c.fillStyle = rgbCss(lerpRGB({ r: 54, g: 92, b: 58 }, { r: 22, g: 38, b: 36 }, this.nightF * 0.65));
        c.beginPath(); c.moveTo(tr.x - 36 * s + sway, tr.baseY - 46 * s); c.lineTo(tr.x + sway, tr.baseY - 122 * s); c.lineTo(tr.x + 36 * s + sway, tr.baseY - 46 * s); c.closePath(); c.fill();
      } else {
        c.fillStyle = tr.colorA;
        c.globalAlpha = 0.82 - this.nightF * 0.4;
        c.beginPath();
        c.arc(tr.x + sway, tr.baseY - 90 * s, 35 * s, 0, Math.PI * 2);
        c.arc(tr.x - 25 * s + sway, tr.baseY - 72 * s, 25 * s, 0, Math.PI * 2);
        c.arc(tr.x + 25 * s + sway, tr.baseY - 74 * s, 24 * s, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = tr.colorB;
        c.beginPath();
        c.arc(tr.x - 7 * s + sway, tr.baseY - 98 * s, 19 * s, 0, Math.PI * 2);
        c.arc(tr.x + 15 * s + sway, tr.baseY - 88 * s, 16 * s, 0, Math.PI * 2);
        c.fill();
        c.globalAlpha = 1;
      }

      // Perched wise owl on a real gnarled branch on the first tree
      if (this.owlsOn && ti === 0) {
        const bx = tr.x + 2 * s + sway * 0.55;
        const by = tr.baseY - 56 * s;
        const ox = tr.x + 19 * s + sway * 0.65;
        const oy = by - 12 * this.d;
        // Gnarled branch
        c.strokeStyle = rgbCss(lerpRGB({ r: 78, g: 48, b: 32 }, { r: 28, g: 18, b: 22 }, this.nightF * 0.65));
        c.lineWidth = 4.6 * this.d;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(bx, by + 3 * this.d);
        c.quadraticCurveTo(bx + 15 * this.d, by - 1 * this.d, ox + 15 * this.d, by + 1 * this.d);
        c.stroke();
        // Tiny twig & leaf
        c.lineWidth = 2 * this.d;
        c.beginPath();
        c.moveTo(ox + 8 * this.d, by);
        c.lineTo(ox + 16 * this.d, by - 6 * this.d);
        c.stroke();
        c.fillStyle = '#D97706';
        c.beginPath();
        c.ellipse(ox + 17 * this.d, by - 7 * this.d, 4 * this.d, 2.2 * this.d, -0.5, 0, Math.PI * 2);
        c.fill();

        const od = this.d * 1.12;
        const breath = Math.sin(this.t * 2.1) * 0.55 * od;
        const headTurn = Math.sin(this.t * 0.65) * 0.14;
        const earLift = Math.max(0, Math.sin(this.t * 1.2)) * 1.4 * od;

        c.save();
        c.translate(ox, oy);
        // Tail feathers behind branch
        c.fillStyle = '#5B3A29';
        c.beginPath();
        c.moveTo(-3 * od, 8 * od);
        c.lineTo(-6 * od, 17 * od);
        c.lineTo(0, 15.5 * od);
        c.lineTo(5 * od, 17 * od);
        c.lineTo(3 * od, 8 * od);
        c.closePath();
        c.fill();
        // Gripping talons
        c.strokeStyle = '#D4A373';
        c.lineWidth = 1.6 * od;
        for (const tx of [-3.5, 3.5]) {
          c.beginPath();
          c.moveTo((tx - 1.5) * od, 11 * od);
          c.lineTo((tx - 2) * od, 13.5 * od);
          c.moveTo(tx * od, 11 * od);
          c.lineTo(tx * od, 14 * od);
          c.moveTo((tx + 1.5) * od, 11 * od);
          c.lineTo((tx + 2) * od, 13.5 * od);
          c.stroke();
        }
        // Torso
        c.fillStyle = '#734B36';
        c.beginPath();
        c.ellipse(0, 1 * od - breath * 0.3, 9.2 * od + breath * 0.4, 11.2 * od, 0, 0, Math.PI * 2);
        c.fill();
        // Folded articulated wings with covert bars
        for (const side of [-1, 1]) {
          c.fillStyle = '#5D3C2B';
          c.beginPath();
          c.ellipse(side * 7.8 * od, 1.5 * od, 3.2 * od, 8.8 * od, side * -0.18, 0, Math.PI * 2);
          c.fill();
          c.strokeStyle = '#A67C52';
          c.lineWidth = 1.1 * od;
          for (let bar = -1; bar <= 1; bar++) {
            c.beginPath();
            c.moveTo(side * 6 * od, (bar * 3.2 + 1.5) * od);
            c.lineTo(side * 9.5 * od, (bar * 3.2 + 2.5) * od);
            c.stroke();
          }
        }
        // Warm cream breast with scalloped feather chevrons
        c.fillStyle = '#E6D5C3';
        c.beginPath();
        c.ellipse(0, 2.5 * od, 5.8 * od + breath * 0.25, 7.6 * od, 0, 0, Math.PI * 2);
        c.fill();
        c.strokeStyle = '#9C7354';
        c.lineWidth = 1 * od;
        for (let row = 0; row < 3; row++) {
          const ry = (-1 + row * 3.4) * od;
          for (const col of [-2.2, 2.2]) {
            c.beginPath();
            c.arc(col * od, ry, 1.6 * od, 0.2, Math.PI - 0.2);
            c.stroke();
          }
        }
        // Articulated rotating head
        c.save();
        c.translate(0, -8.5 * od - breath * 0.4);
        c.rotate(headTurn);
        // Ear tufts
        c.fillStyle = '#5D3C2B';
        for (const side of [-1, 1]) {
          c.beginPath();
          c.moveTo(side * 3.5 * od, -4.5 * od);
          c.lineTo(side * (7.2 * od + earLift * 0.5), -11.5 * od - earLift);
          c.lineTo(side * 6.8 * od, -2 * od);
          c.closePath();
          c.fill();
        }
        // Head dome
        c.fillStyle = '#7C533D';
        c.beginPath();
        c.ellipse(0, -1 * od, 7.8 * od, 6.4 * od, 0, 0, Math.PI * 2);
        c.fill();
        // Facial disc (two pale feathered rings)
        c.fillStyle = '#EFE3D4';
        c.beginPath();
        c.arc(-3.2 * od, -0.5 * od, 3.6 * od, 0, Math.PI * 2);
        c.arc(3.2 * od, -0.5 * od, 3.6 * od, 0, Math.PI * 2);
        c.fill();
        c.strokeStyle = '#6B442E';
        c.lineWidth = 1 * od;
        c.stroke();
        // Eyes (vividly glowing warm amber-gold at night / Halloween!)
        const blink = this.owlBlinkTimer < 0;
        const eyeGlow = Math.max(this.nightF, this.halloweenOn ? 0.85 : 0);
        for (const side of [-1, 1]) {
          const ex = side * 3.2 * od;
          const ey = -0.8 * od;
          if (blink) {
            c.strokeStyle = '#2B1B14';
            c.lineWidth = 1.4 * od;
            c.beginPath();
            c.arc(ex, ey - 0.5 * od, 2 * od, 0.25, Math.PI - 0.25);
            c.stroke();
          } else {
            if (eyeGlow > 0.22) {
              // Soft luminous night halo around each owl eye
              c.fillStyle = `rgba(255, 198, 46, ${(eyeGlow * 0.26).toFixed(3)})`;
              c.beginPath();
              c.arc(ex, ey, 6.2 * od, 0, Math.PI * 2);
              c.fill();
              c.fillStyle = `rgba(255, 224, 96, ${(eyeGlow * 0.44).toFixed(3)})`;
              c.beginPath();
              c.arc(ex, ey, 4.0 * od, 0, Math.PI * 2);
              c.fill();
            }
            c.fillStyle = eyeGlow > 0.25 ? '#FBBF24' : '#F59E0B';
            c.beginPath();
            c.arc(ex, ey, 2.35 * od, 0, Math.PI * 2);
            c.fill();
            c.fillStyle = eyeGlow > 0.25 ? '#FFF59D' : '#FDE047';
            c.beginPath();
            c.arc(ex, ey, 1.8 * od, 0, Math.PI * 2);
            c.fill();
            c.fillStyle = '#18120F';
            c.beginPath();
            c.arc(ex + headTurn * 2 * od, ey, (eyeGlow > 0.25 ? 0.95 : 1.15) * od, 0, Math.PI * 2);
            c.fill();
            c.fillStyle = '#FFFFFF';
            c.beginPath();
            c.arc(ex - 0.5 * od, ey - 0.6 * od, 0.52 * od, 0, Math.PI * 2);
            c.fill();
          }
        }
        // Hooked beak
        c.fillStyle = '#4A3728';
        c.beginPath();
        c.moveTo(-1.3 * od, 0.6 * od);
        c.lineTo(1.3 * od, 0.6 * od);
        c.lineTo(0, 3.6 * od);
        c.closePath();
        c.fill();
        c.restore();
        c.restore();
      }
    }
  }

  private drawLeafShape(c: CanvasRenderingContext2D, sz: number, kind: number) {
    if (kind === 0) {
      // Classic 5-lobed maple leaf
      c.beginPath();
      c.moveTo(0, sz * 0.72);
      c.lineTo(0, sz * 0.3);
      c.lineTo(-sz * 0.55, sz * 0.42);
      c.lineTo(-sz * 0.45, sz * 0.12);
      c.lineTo(-sz * 0.92, -sz * 0.18);
      c.lineTo(-sz * 0.42, -sz * 0.25);
      c.lineTo(-sz * 0.5, -sz * 0.68);
      c.lineTo(-sz * 0.18, -sz * 0.45);
      c.lineTo(0, -sz * 0.95);
      c.lineTo(sz * 0.18, -sz * 0.45);
      c.lineTo(sz * 0.5, -sz * 0.68);
      c.lineTo(sz * 0.42, -sz * 0.25);
      c.lineTo(sz * 0.92, -sz * 0.18);
      c.lineTo(sz * 0.45, sz * 0.12);
      c.lineTo(sz * 0.55, sz * 0.42);
      c.lineTo(0, sz * 0.3);
      c.closePath();
      c.fill();
      c.strokeStyle = 'rgba(0,0,0,0.22)';
      c.lineWidth = Math.max(0.7, sz * 0.08);
      c.beginPath();
      c.moveTo(0, sz * 0.78);
      c.lineTo(0, -sz * 0.62);
      c.stroke();
    } else if (kind === 1) {
      // Pointed birch/elm leaf with midrib
      c.beginPath();
      c.moveTo(-sz, 0);
      c.quadraticCurveTo(-sz * 0.2, -sz * 0.72, sz, 0);
      c.quadraticCurveTo(-sz * 0.2, sz * 0.72, -sz, 0);
      c.closePath();
      c.fill();
      c.strokeStyle = 'rgba(0,0,0,0.2)';
      c.lineWidth = Math.max(0.7, sz * 0.08);
      c.beginPath();
      c.moveTo(-sz * 1.15, 0);
      c.lineTo(sz * 0.8, 0);
      c.stroke();
    } else if (kind === 3) {
      // Acorn shape
      c.fillStyle = '#B07032';
      c.beginPath();
      c.ellipse(0, sz * 0.15, sz * 0.56, sz * 0.68, 0, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#5C3A16';
      c.beginPath();
      c.arc(0, -sz * 0.18, sz * 0.62, Math.PI, 0);
      c.fill();
    } else {
      // Oak wavy leaf
      c.beginPath();
      c.moveTo(-sz, 0);
      c.bezierCurveTo(-sz * 0.6, -sz * 0.75, -sz * 0.1, -sz * 0.4, 0, -sz * 0.68);
      c.bezierCurveTo(sz * 0.25, -sz * 0.82, sz * 0.6, -sz * 0.35, sz, 0);
      c.bezierCurveTo(sz * 0.6, sz * 0.35, sz * 0.25, sz * 0.82, 0, sz * 0.68);
      c.bezierCurveTo(-sz * 0.1, sz * 0.4, -sz * 0.6, sz * 0.75, -sz, 0);
      c.closePath();
      c.fill();
    }
  }

  private drawSettledLeaves(c: CanvasRenderingContext2D) {
    for (let i = 0; i < this.settledLeaves.length; i++) {
      const sl = this.settledLeaves[i];
      c.save();
      c.translate(sl.x, sl.y);
      c.rotate(sl.rot);
      c.globalAlpha = sl.alpha;
      c.fillStyle = sl.color;
      this.drawLeafShape(c, sl.size, i % 3);
      c.restore();
    }
    c.globalAlpha = 1;
  }

  private drawMushrooms(c: CanvasRenderingContext2D) {
    for (const m of this.mushrooms) {
      const s = m.scale * m.growth * this.d;
      c.save(); c.translate(m.x, m.y);
      if (m.kind === 2) {
        // Ribbed pumpkin with stem and optional jack-o'-lantern glow
        c.fillStyle = 'rgba(0,0,0,0.22)';
        c.beginPath(); c.ellipse(0, 1.5 * s, 12 * s, 3.2 * s, 0, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#C2410C';
        c.beginPath(); c.ellipse(-5 * s, -6 * s, 6.5 * s, 7.6 * s, 0, 0, Math.PI * 2); c.ellipse(5 * s, -6 * s, 6.5 * s, 7.6 * s, 0, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#EA580C';
        c.beginPath(); c.ellipse(0, -6.5 * s, 6.2 * s, 8.2 * s, 0, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#FB923C';
        c.beginPath(); c.ellipse(-1.5 * s, -8 * s, 2.2 * s, 4.5 * s, 0, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#3F6212';
        c.beginPath(); c.moveTo(-2 * s, -13 * s); c.quadraticCurveTo(0, -18 * s, 3 * s, -17 * s); c.lineTo(1.5 * s, -12 * s); c.closePath(); c.fill();
        if (this.halloweenOn || this.sceneIdx === 5) {
          c.fillStyle = '#FEF08A';
          c.beginPath(); c.moveTo(-6 * s, -7 * s); c.lineTo(-4 * s, -10.5 * s); c.lineTo(-2 * s, -7 * s); c.closePath(); c.fill();
          c.beginPath(); c.moveTo(2 * s, -7 * s); c.lineTo(4 * s, -10.5 * s); c.lineTo(6 * s, -7 * s); c.closePath(); c.fill();
          c.beginPath(); c.moveTo(-5 * s, -4 * s); c.lineTo(-2 * s, -2 * s); c.lineTo(0, -3.5 * s); c.lineTo(2 * s, -2 * s); c.lineTo(5 * s, -4 * s); c.lineTo(3 * s, -1.5 * s); c.lineTo(-3 * s, -1.5 * s); c.closePath(); c.fill();
        }
      } else if (m.kind === 1) {
        c.fillStyle = '#C68642'; c.beginPath(); c.ellipse(0, -4 * s, 4.8 * s, 5.5 * s, 0, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#6F4518'; c.beginPath(); c.arc(0, -6.5 * s, 5.4 * s, Math.PI, 0); c.fill();
        c.strokeStyle = '#3E2723'; c.lineWidth = 1.4 * s; c.beginPath(); c.moveTo(0, -11 * s); c.lineTo(1 * s, -14 * s); c.stroke();
      } else {
        c.fillStyle = 'rgba(0,0,0,0.18)'; c.beginPath(); c.ellipse(0, 1.5 * s, 7.5 * s, 2.2 * s, 0, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#F5EBE0'; c.beginPath(); c.moveTo(-2.5 * s, 1 * s); c.lineTo(-3.4 * s, -9 * s); c.lineTo(3.4 * s, -9 * s); c.lineTo(2.5 * s, 1 * s); c.closePath(); c.fill();
        c.fillStyle = m.color; c.beginPath(); c.arc(0, -9 * s, 9.2 * s, Math.PI, 0); c.fill();
        c.fillStyle = '#FFFFFF';
        c.beginPath(); c.arc(-4 * s, -12.5 * s, 1.5 * s, 0, Math.PI * 2); c.arc(2.8 * s, -12 * s, 1.3 * s, 0, Math.PI * 2); c.arc(-0.5 * s, -15.5 * s, 1.1 * s, 0, Math.PI * 2); c.fill();
      }
      c.restore();
    }
  }

  private drawLimb2(
    c: CanvasRenderingContext2D,
    hx: number, hy: number,
    a1: number, l1: number,
    a2: number, l2: number,
    w1: number, w2: number,
    col1: string, col2: string,
    pawCol?: string, pawR = 0
  ) {
    const kx = hx + Math.sin(a1) * l1;
    const ky = hy + Math.cos(a1) * l1;
    const fx = kx + Math.sin(a1 + a2) * l2;
    const fy = ky + Math.cos(a1 + a2) * l2;
    c.lineCap = 'round';
    c.strokeStyle = col1;
    c.lineWidth = w1;
    c.beginPath(); c.moveTo(hx, hy); c.lineTo(kx, ky); c.stroke();
    c.strokeStyle = col2;
    c.lineWidth = w2;
    c.beginPath(); c.moveTo(kx, ky); c.lineTo(fx, fy); c.stroke();
    if (pawCol && pawR > 0) {
      c.fillStyle = pawCol;
      c.beginPath(); c.ellipse(fx + pawR * 0.4, fy, pawR * 1.25, pawR * 0.72, 0, 0, Math.PI * 2); c.fill();
    }
  }

  private drawFox(c: CanvasRenderingContext2D) {
    const f = this.fox;
    const s = this.d * 1.18;
    // Fox strictly walks/trots on the ground (never jumps!)
    const fy = f.groundY;
    const air = false;
    const moving = f.pauseTimer <= 0;
    const ph = f.phase * 1.35;
    const shS = 1;

    // Dynamic ground shadow
    c.fillStyle = `rgba(0,0,0,${(0.24 * shS).toFixed(3)})`;
    c.beginPath();
    c.ellipse(f.x, f.groundY + 2 * s, 21 * s * shS, 4.2 * s * shS, 0, 0, Math.PI * 2);
    c.fill();

    const bodyTilt = air ? clamp(f.hopVy / (420 * this.d), -0.45, 0.45) : (moving ? Math.sin(ph) * 0.05 : 0);
    const bob = air ? 0 : (moving ? Math.abs(Math.sin(ph)) * 2.4 * s : Math.sin(this.t * 2.2) * 0.5 * s);
    const spineFlex = air ? -0.15 : (moving ? Math.sin(ph + 0.5) * 0.08 : 0);

    // Quadruped gait angles (front/back pairs diagonal)
    const swing = (pOff: number, isFront: boolean) => {
      if (air) return isFront ? [0.65, -0.55] : [-0.75, 0.45];
      if (!moving) return isFront ? [0.06, -0.08] : [-0.14, 0.2];
      const sp = Math.sin(ph + pOff);
      const lift = Math.max(0, Math.cos(ph + pOff));
      if (isFront) return [sp * 0.52, -0.12 - lift * 0.65];
      return [sp * 0.56 - 0.18, 0.24 + lift * 0.55];
    };

    const [flA1, flA2] = swing(0, true);
    const [brA1, brA2] = swing(0.2, false);
    const [frA1, frA2] = swing(Math.PI, true);
    const [blA1, blA2] = swing(Math.PI + 0.2, false);

    c.save();
    c.translate(f.x, fy - 14.5 * s - bob);
    c.scale(f.dir, 1);
    c.rotate(bodyTilt);

    // 1. Far-side legs (darker shaded)
    this.drawLimb2(c, -10 * s, 1 * s, brA1, 8.2 * s, brA2, 8 * s, 4.4 * s, 2.8 * s, '#9F3C14', '#261714', '#1E1412', 2.2 * s);
    this.drawLimb2(c, 9 * s, 1.5 * s, frA1, 7.6 * s, frA2, 7.6 * s, 3.8 * s, 2.6 * s, '#A84217', '#261714', '#1E1412', 2.1 * s);

    // 2. Multi-segment bushy flowing tail
    const tailBaseAng = -0.35 + (air ? 0.22 : Math.sin(this.t * 3.1 + ph * 0.4) * 0.18);
    c.save();
    c.translate(-13.5 * s, -1.5 * s);
    c.rotate(tailBaseAng);
    c.fillStyle = '#C84E1B';
    c.beginPath(); c.ellipse(-6.5 * s, 0, 8 * s, 4.5 * s, 0, 0, Math.PI * 2); c.fill();
    c.translate(-11 * s, 0);
    c.rotate(Math.sin(this.t * 3.1 + ph * 0.4 - 0.8) * 0.26);
    c.fillStyle = '#DC5F25';
    c.beginPath(); c.ellipse(-5.5 * s, 0, 7.5 * s, 5 * s, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#FFF6EC';
    c.beginPath();
    c.moveTo(-9 * s, -3.8 * s);
    c.quadraticCurveTo(-18 * s, 0, -9 * s, 3.8 * s);
    c.quadraticCurveTo(-6.5 * s, 0, -9 * s, -3.8 * s);
    c.fill();
    c.restore();

    // 3. Curved spine torso + cream chest ruff
    c.fillStyle = '#E06424';
    c.beginPath();
    c.moveTo(-14 * s, -1 * s);
    c.quadraticCurveTo(-2 * s, (-9.2 - spineFlex * 8) * s, 12 * s, -4.5 * s);
    c.quadraticCurveTo(16.5 * s, 0.5 * s, 11 * s, 5.2 * s);
    c.quadraticCurveTo(-2 * s, (4.8 - spineFlex * 5) * s, -13.5 * s, 4 * s);
    c.closePath();
    c.fill();
    // Subtle sunlit dorsal fur highlight
    c.fillStyle = '#F28B3C';
    c.beginPath();
    c.ellipse(0, -4.2 * s, 10 * s, 2.2 * s, -0.05, 0, Math.PI * 2);
    c.fill();
    // Cream underbelly & chest ruff
    c.fillStyle = '#FFF2E2';
    c.beginPath();
    c.ellipse(3.5 * s, 3.6 * s, 9 * s, 2.2 * s, -0.08, 0, Math.PI * 2);
    c.fill();
    c.beginPath();
    c.ellipse(12 * s, 0.5 * s, 4.2 * s, 4.5 * s, 0.35, 0, Math.PI * 2);
    c.fill();

    // 4. Near-side legs (brighter orange thighs + dark stockings)
    this.drawLimb2(c, -9.5 * s, 1.5 * s, blA1, 8.2 * s, blA2, 8 * s, 4.8 * s, 2.9 * s, '#D95D24', '#33201C', '#1A1210', 2.4 * s);
    this.drawLimb2(c, 8.5 * s, 2 * s, flA1, 7.6 * s, flA2, 7.6 * s, 4.1 * s, 2.7 * s, '#E76F2E', '#33201C', '#1A1210', 2.3 * s);

    // 5. Articulated neck + head + ears
    const headPitch = air ? -0.22 : (f.pauseTimer > 0 ? Math.sin(this.t * 1.4) * 0.14 : Math.sin(ph) * 0.06);
    c.save();
    c.translate(11 * s, -3 * s);
    c.rotate(headPitch);
    // Neck
    c.fillStyle = '#E06424';
    c.beginPath();
    c.moveTo(-4 * s, 2 * s);
    c.lineTo(1 * s, -9 * s);
    c.lineTo(6.5 * s, -7 * s);
    c.lineTo(3.5 * s, 4 * s);
    c.closePath();
    c.fill();
    c.translate(4 * s, -9 * s);
    // Far ear
    const earTwitch = Math.sin(this.t * 5.2) > 0.92 ? 0.22 : 0;
    c.save();
    c.translate(-1 * s, -4.5 * s);
    c.rotate(-0.2 + earTwitch * 0.5);
    c.fillStyle = '#B84518';
    c.beginPath(); c.moveTo(-2.8 * s, 1 * s); c.lineTo(0, -8.5 * s); c.lineTo(3.2 * s, 1 * s); c.closePath(); c.fill();
    c.restore();
    // Cranium & cheeks
    c.fillStyle = '#E76F2E';
    c.beginPath(); c.ellipse(0, 0, 7.2 * s, 5.8 * s, 0.08, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#FFF4E6';
    c.beginPath(); c.ellipse(1.5 * s, 2.8 * s, 5.2 * s, 2.8 * s, -0.05, 0, Math.PI * 2); c.fill();
    // Tapered muzzle
    c.fillStyle = '#E76F2E';
    c.beginPath(); c.moveTo(4.5 * s, -2.5 * s); c.lineTo(14.5 * s, 0.5 * s); c.lineTo(5 * s, 2.4 * s); c.closePath(); c.fill();
    c.fillStyle = '#FFF4E6';
    c.beginPath(); c.moveTo(4.5 * s, 0.6 * s); c.lineTo(14 * s, 1.2 * s); c.lineTo(5 * s, 3.6 * s); c.closePath(); c.fill();
    // Nose
    c.fillStyle = '#181412';
    c.beginPath(); c.ellipse(14.2 * s, 0.8 * s, 1.7 * s, 1.3 * s, 0, 0, Math.PI * 2); c.fill();
    // Near ear with cream inner fur & dark tip
    c.save();
    c.translate(-2.2 * s, -4.5 * s);
    c.rotate(-0.14 - earTwitch);
    c.fillStyle = '#E76F2E';
    c.beginPath(); c.moveTo(-3.2 * s, 1.2 * s); c.lineTo(-0.5 * s, -9.8 * s); c.lineTo(3.4 * s, 1.2 * s); c.closePath(); c.fill();
    c.fillStyle = '#FFF1E0';
    c.beginPath(); c.moveTo(-1.4 * s, 0.2 * s); c.lineTo(-0.2 * s, -6.2 * s); c.lineTo(1.6 * s, 0.2 * s); c.closePath(); c.fill();
    c.fillStyle = '#2A1D19';
    c.beginPath(); c.moveTo(-1.3 * s, -6.8 * s); c.lineTo(-0.5 * s, -9.8 * s); c.lineTo(0.8 * s, -6.8 * s); c.closePath(); c.fill();
    c.restore();
    // Expressive amber blinking eye
    const foxBlink = Math.sin(this.t * 0.9 + 1.1) > 0.96;
    if (foxBlink) {
      c.strokeStyle = '#1E1B18'; c.lineWidth = 1.2 * s;
      c.beginPath(); c.moveTo(2.4 * s, -1.6 * s); c.lineTo(5.2 * s, -1.4 * s); c.stroke();
    } else {
      c.fillStyle = '#F59E0B';
      c.beginPath(); c.arc(3.8 * s, -1.5 * s, 1.55 * s, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#11100E';
      c.beginPath(); c.arc(4 * s, -1.5 * s, 0.95 * s, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#FFFFFF';
      c.beginPath(); c.arc(3.5 * s, -2 * s, 0.42 * s, 0, Math.PI * 2); c.fill();
    }
    c.restore();
    c.restore();
  }

  private drawSquirrels(c: CanvasRenderingContext2D) {
    for (const sq of this.squirrels) {
      const s = sq.size * this.d * 1.12;
      const air = sq.hopY > 1 * this.d;
      const shS = clamp(1 - sq.hopY / (140 * this.d), 0.35, 1);
      c.fillStyle = `rgba(0,0,0,${(0.22 * shS).toFixed(3)})`;
      c.beginPath(); c.ellipse(sq.x, sq.groundY + 2 * s, 12 * s * shS, 3.2 * s * shS, 0, 0, Math.PI * 2); c.fill();

      c.save();
      c.translate(sq.x, sq.groundY - sq.hopY);
      c.scale(sq.dir, 1);
      const pitch = air ? clamp(sq.hopVy / (380 * this.d), -0.5, 0.42) : 0;
      c.rotate(pitch);

      // 3-segment S-curved fluffy tail swaying with motion
      const sway1 = Math.sin(sq.phase * 0.9) * 0.14 + (air ? 0.25 : 0);
      c.save();
      c.translate(-5.5 * s, -6 * s);
      c.rotate(-0.45 + sway1);
      c.fillStyle = '#A04A0C';
      c.beginPath(); c.ellipse(-3 * s, -4 * s, 4.6 * s, 6.2 * s, -0.15, 0, Math.PI * 2); c.fill();
      c.translate(-4.5 * s, -8.5 * s);
      c.rotate(0.28 + sway1 * 0.8);
      c.fillStyle = '#B45309';
      c.beginPath(); c.ellipse(-1.5 * s, -5 * s, 5.8 * s, 7.8 * s, 0.2, 0, Math.PI * 2); c.fill();
      c.translate(-1 * s, -9.5 * s);
      c.rotate(0.5 + sway1 * 0.9);
      c.fillStyle = '#C9681A';
      c.beginPath(); c.ellipse(2 * s, -3 * s, 6.2 * s, 5.2 * s, 0.35, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#E0883C';
      c.beginPath(); c.ellipse(3.5 * s, -4 * s, 3.5 * s, 2.4 * s, 0.35, 0, Math.PI * 2); c.fill();
      c.restore();

      // Articulated hind leg (haunch + long foot)
      const kick = air ? 0.55 : 0;
      c.fillStyle = '#A84E12';
      c.beginPath(); c.ellipse(-3.5 * s, -6.2 * s, 5.6 * s, 4.5 * s, -0.3 + kick, 0, Math.PI * 2); c.fill();
      this.drawLimb2(c, -2 * s, -4 * s, 0.6 + kick * 0.8, 3.5 * s, -0.8, 4.2 * s, 2.8 * s, 1.8 * s, '#9A440E', '#7C350A', '#6E2E08', 1.6 * s);

      // Curved torso + cream belly
      c.fillStyle = '#C2611A';
      c.beginPath(); c.ellipse(0.5 * s, -9 * s, 7.8 * s, 5.6 * s, -0.38, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#F5DFC6';
      c.beginPath(); c.ellipse(3.2 * s, -7.8 * s, 4.2 * s, 3.6 * s, -0.35, 0, Math.PI * 2); c.fill();

      // Tiny articulated forepaws (tucked near chest holding acorn or reaching on jump!)
      const pawSwing = air ? 0.9 : Math.sin(sq.phase * 1.6) * 0.14;
      this.drawLimb2(c, 5.2 * s, -10.5 * s, 0.55 - pawSwing * 0.5, 3.8 * s, -0.9, 3.2 * s, 2.1 * s, 1.5 * s, '#B45309', '#8C3F0E', '#6E2E08', 1.2 * s);
      if (!air) {
        // Tiny held acorn
        c.fillStyle = '#B07032'; c.beginPath(); c.arc(8.6 * s, -11.2 * s, 2.1 * s, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#5C3A16'; c.beginPath(); c.arc(8.6 * s, -12.2 * s, 2.3 * s, Math.PI, 0); c.fill();
      }

      // Head with tufted ears, whiskers, blinking eye
      const hBob = air ? -0.15 : Math.sin(sq.phase * 1.2) * 0.08;
      c.save();
      c.translate(5.5 * s, -15.5 * s);
      c.rotate(hBob);
      c.fillStyle = '#C2611A';
      c.beginPath(); c.ellipse(0.8 * s, 0, 5.6 * s, 4.8 * s, -0.05, 0, Math.PI * 2); c.fill();
      // Pointed ears with little tufts
      for (const eo of [-2.4, 0.6]) {
        c.fillStyle = eo < 0 ? '#9A440E' : '#C2611A';
        c.beginPath(); c.moveTo((eo - 1.5) * s, -3.5 * s); c.lineTo(eo * s, -9.2 * s); c.lineTo((eo + 2) * s, -3.2 * s); c.closePath(); c.fill();
        c.fillStyle = '#7C2D12';
        c.beginPath(); c.moveTo((eo - 0.5) * s, -8.8 * s); c.lineTo(eo * s, -11.2 * s); c.lineTo((eo + 0.8) * s, -8.5 * s); c.closePath(); c.fill();
      }
      // Cream muzzle & whiskers
      c.fillStyle = '#F5DFC6';
      c.beginPath(); c.ellipse(4.8 * s, 1 * s, 2.6 * s, 2.1 * s, 0, 0, Math.PI * 2); c.fill();
      c.strokeStyle = 'rgba(255,245,235,0.7)'; c.lineWidth = 0.7 * s;
      c.beginPath(); c.moveTo(5.8 * s, 0.8 * s); c.lineTo(9.5 * s, 0.2 * s); c.moveTo(5.8 * s, 1.4 * s); c.lineTo(9.2 * s, 2.2 * s); c.stroke();
      // Nose
      c.fillStyle = '#2B1B14'; c.beginPath(); c.arc(7.1 * s, 0.4 * s, 1.05 * s, 0, Math.PI * 2); c.fill();
      // Blinking eye
      if (Math.sin(this.t * 1.1 + sq.phase * 0.2) > 0.96) {
        c.strokeStyle = '#1E1B18'; c.lineWidth = 1.1 * s; c.beginPath(); c.moveTo(2 * s, -1.2 * s); c.lineTo(4 * s, -1.2 * s); c.stroke();
      } else {
        c.fillStyle = '#14100E'; c.beginPath(); c.arc(3.1 * s, -1.2 * s, 1.4 * s, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(2.7 * s, -1.7 * s, 0.45 * s, 0, Math.PI * 2); c.fill();
      }
      c.restore();
      c.restore();
    }
  }

  private drawHedgehogs(c: CanvasRenderingContext2D) {
    for (const hh of this.hedgehogs) {
      const s = hh.size * this.d * 1.12;
      const hy = hh.groundY - hh.jumpY;
      const dragged = hh.state === 'drag';
      const walking = hh.state === 'walk' && hh.jumpY <= 1 * this.d;
      const shS = clamp(1 - hh.jumpY / (200 * this.d), 0.35, 1);

      c.fillStyle = `rgba(0,0,0,${(0.24 * shS).toFixed(3)})`;
      c.beginPath(); c.ellipse(hh.x, hh.groundY + 3 * s, 14 * s * shS, 4 * s * shS, 0, 0, Math.PI * 2); c.fill();

      c.save();
      c.translate(hh.x, hy);
      c.scale(hh.dir, 1);
      if (dragged) {
        c.rotate(clamp(hh.vx / (550 * this.d), -0.35, 0.35) + Math.sin(this.t * 14) * 0.05);
      } else if (walking) {
        c.translate(0, -Math.abs(Math.sin(hh.phase * 1.8)) * 0.9 * s);
      }

      // 4 tiny articulated scurrying legs (or wriggling in the air!)
      const legRate = dragged ? this.t * 22 : hh.phase * 2.1;
      for (let li = 0; li < 4; li++) {
        const lx = (-7 + li * 4.5) * s;
        const swing = (walking || dragged) ? Math.sin(legRate + li * Math.PI * 0.5) * (dragged ? 0.55 : 0.4) : 0;
        this.drawLimb2(c, lx, -3.5 * s, swing, 2.6 * s, dragged ? 0.4 : 0.1, 2.2 * s, 2.1 * s, 1.5 * s, '#9A7B68', '#6B4E3D', '#3E2723', 1.2 * s);
      }

      // Layered bristling quills (fan radially, bristle taller when lifted!)
      const bristle = dragged ? 1.22 : 1.0;
      const quillCount = 13;
      for (let i = 0; i < quillCount; i++) {
        const ang = Math.PI + 0.12 + (i / (quillCount - 1)) * (Math.PI - 0.55);
        const bx = -2 * s + Math.cos(ang) * 9.5 * s;
        const by = -6.5 * s + Math.sin(ang) * 7.8 * s;
        const tx = -2 * s + Math.cos(ang) * (15.5 * bristle + (i % 2) * 2.2) * s;
        const ty = -6.5 * s + Math.sin(ang) * (13.8 * bristle + (i % 2) * 2) * s;
        const px = -Math.sin(ang) * 2.1 * s;
        const py = Math.cos(ang) * 2.1 * s;
        c.fillStyle = i % 2 === 0 ? '#3B251E' : '#5A3A2E';
        c.beginPath(); c.moveTo(bx - px, by - py); c.lineTo(tx, ty); c.lineTo(bx + px, by + py); c.closePath(); c.fill();
        // Warm cream-tan quill tips
        c.fillStyle = '#D9C2AD';
        c.beginPath(); c.arc(tx * 0.96 + bx * 0.04, ty * 0.96 + by * 0.04, 0.75 * s, 0, Math.PI * 2); c.fill();
      }

      // Rounded spiky mantle
      c.fillStyle = '#4E342A';
      c.beginPath(); c.ellipse(-2.5 * s, -7.2 * s, 11 * s, 8.2 * s, -0.04, 0, Math.PI * 2); c.fill();

      // Soft warm cream belly & tapering snout
      c.fillStyle = '#E6CBB5';
      c.beginPath(); c.ellipse(4.8 * s, -5.6 * s, 7.6 * s, 4.9 * s, 0.12, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.moveTo(7 * s, -8.5 * s); c.quadraticCurveTo(15 * s, -6.5 * s, 14.5 * s, -4.8 * s); c.quadraticCurveTo(11 * s, -3 * s, 6 * s, -3.5 * s); c.closePath(); c.fill();

      // Small rounded ear
      c.fillStyle = '#C9A287'; c.beginPath(); c.arc(3.5 * s, -10.5 * s, 2.2 * s, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#9E745A'; c.beginPath(); c.arc(3.6 * s, -10.5 * s, 1.1 * s, 0, Math.PI * 2); c.fill();

      // Delicate whiskers
      c.strokeStyle = 'rgba(255,248,240,0.65)'; c.lineWidth = 0.65 * s;
      c.beginPath(); c.moveTo(12 * s, -5.2 * s); c.lineTo(16.2 * s, -6.2 * s); c.moveTo(12 * s, -4.6 * s); c.lineTo(15.8 * s, -3.4 * s); c.stroke();

      // Wet dark twitching nose + blinking eye
      const sniff = Math.sin(this.t * 8 + hh.phase) * 0.3 * s;
      c.fillStyle = '#1C1412'; c.beginPath(); c.arc(14.5 * s, -5.2 * s + sniff, 1.55 * s, 0, Math.PI * 2); c.fill();
      if (Math.sin(this.t * 0.8 + hh.phase * 0.3) > 0.96) {
        c.strokeStyle = '#1C1412'; c.lineWidth = 1.1 * s; c.beginPath(); c.moveTo(7.4 * s, -7.8 * s); c.lineTo(9.8 * s, -7.8 * s); c.stroke();
      } else {
        c.fillStyle = '#14100E'; c.beginPath(); c.arc(8.6 * s, -7.8 * s, 1.35 * s, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(8.2 * s, -8.3 * s, 0.45 * s, 0, Math.PI * 2); c.fill();
      }
      c.restore();
    }
  }

  private drawWalkers(c: CanvasRenderingContext2D) {
    for (const wk of this.walkers) {
      const s = wk.size * this.d * 1.08;
      const wy = wk.groundY - wk.jumpY;
      const paused = (wk.pauseTimer ?? 0) > 0;
      const walking = !paused && Math.abs(wk.targetX - wk.x) > 10 * this.d && wk.jumpY <= 1 * this.d;
      const ph = wk.phase * 1.3;
      const bob = walking ? Math.abs(Math.sin(ph)) * 2.1 * s : Math.sin(this.t * 1.9 + wk.size * 6) * 0.45 * s;
      const lean = walking ? 0.08 : (wk.mode === 0 ? 0.14 : 0.02);
      const lookTilt = wk.lookTilt ?? 0;
      const shS = clamp(1 - wk.jumpY / (160 * this.d), 0.35, 1);

      c.fillStyle = `rgba(0,0,0,${(0.22 * shS).toFixed(3)})`;
      c.beginPath(); c.ellipse(wk.x, wk.groundY + 2 * s, 12.5 * s * shS, 3.4 * s * shS, 0, 0, Math.PI * 2); c.fill();

      c.save();
      c.translate(wk.x, wy);
      c.scale(wk.dir, 1);

      // Leg stride kinematics (thigh + shin + knee bend + boot)
      const legA = walking ? Math.sin(ph) * 0.52 : 0.06;
      const legBend1 = walking ? Math.max(0, -Math.cos(ph)) * 0.58 : 0.08;
      const legBend2 = walking ? Math.max(0, Math.cos(ph)) * 0.58 : 0.08;
      // Back leg
      this.drawLimb2(c, -2 * s, -15 * s - bob, -legA, 8.2 * s, -legBend2, 8 * s, 5.2 * s, 4.2 * s, '#2D201A', '#241914', '#4A2B1D', 3.4 * s);
      // Front leg
      this.drawLimb2(c, 2 * s, -15 * s - bob, legA, 8.2 * s, -legBend1, 8 * s, 5.6 * s, 4.5 * s, '#3F2E26', '#33241D', '#5D3724', 3.6 * s);

      // Torso group with forward lean
      c.save();
      c.translate(0, -15 * s - bob);
      c.rotate(lean);

      // Back arm
      const backArmA = wk.mode === 0 ? 0.5 + Math.sin(this.t * 4 + wk.phase) * 0.25 : (walking ? legA * 0.72 : -0.1);
      this.drawLimb2(c, -2 * s, -13 * s, backArmA, 7.2 * s, 0.45, 6.2 * s, 4.2 * s, 3.6 * s, '#573620', wk.coat, '#6D4C41', 2.4 * s);

      // Soft draped multi-curve knit scarf hanging naturally down the back
      const windNorm = clamp(this.wind / (95 * this.d), -1, 1);
      const breathWave = Math.sin(this.t * 4.4 + wk.phase);
      const strideSway = walking ? Math.sin(ph) * 2.1 * s : 0;
      const tipBillow = (-windNorm * 6.8 * s) + breathWave * 1.9 * s + strideSway - (walking ? 3.2 * s : 0.8 * s);
      const tipLift = Math.min(4.2 * s, Math.abs(windNorm) * 3.8 * s + Math.max(0, breathWave) * 0.9 * s);
      const tipX = clamp(-6.8 * s + tipBillow, -18 * s, -0.5 * s);
      const tipY = -1.2 * s - tipLift;

      // Secondary shorter inner scarf tail
      c.save();
      c.fillStyle = wk.scarf;
      c.globalAlpha = 0.82;
      c.beginPath();
      c.moveTo(-5.8 * s, -14.2 * s);
      c.quadraticCurveTo(-8.2 * s + tipBillow * 0.35, -9.2 * s, tipX * 0.62 - 2.6 * s, tipY - 3.6 * s);
      c.lineTo(tipX * 0.62 + 0.6 * s, tipY - 3.1 * s);
      c.quadraticCurveTo(-4.4 * s + tipBillow * 0.28, -9.4 * s, -2.8 * s, -14.2 * s);
      c.closePath();
      c.fill();
      c.restore();

      // Main draped cloth tail tapering downward smoothly
      c.fillStyle = wk.scarf;
      c.beginPath();
      c.moveTo(-6.2 * s, -14.4 * s);
      c.bezierCurveTo(
        -9.4 * s + tipBillow * 0.32, -10.8 * s,
        tipX - 2.2 * s, -6.0 * s - tipLift * 0.4,
        tipX - 2.1 * s, tipY
      );
      c.lineTo(tipX + 2.6 * s, tipY - 0.8 * s);
      c.bezierCurveTo(
        tipX + 2.2 * s, -6.2 * s - tipLift * 0.4,
        -4.0 * s + tipBillow * 0.22, -10.4 * s,
        -2.2 * s, -14.0 * s
      );
      c.closePath();
      c.fill();

      // Subtle knit fold shadow + stripe accent
      c.strokeStyle = 'rgba(0,0,0,0.22)';
      c.lineWidth = 1.05 * s;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(-4.6 * s, -13.5 * s);
      c.quadraticCurveTo(-6.2 * s + tipBillow * 0.28, -8.8 * s, tipX + 0.2 * s, tipY - 0.5 * s);
      c.stroke();

      // Soft knit fringe tassels dangling downward from tip
      c.strokeStyle = wk.scarf;
      c.lineWidth = 1.15 * s;
      for (let fi = -1; fi <= 1; fi++) {
        const fx = tipX + 0.25 * s + fi * 1.6 * s;
        const fy = tipY - fi * 0.25 * s;
        c.beginPath();
        c.moveTo(fx, fy);
        c.lineTo(fx + tipBillow * 0.08 + fi * 0.2 * s, fy + 2.9 * s);
        c.stroke();
      }

      // Tailored coat with flaring hem, back-panel shading, waist belt & buttons
      c.fillStyle = wk.coat;
      c.beginPath();
      c.moveTo(-7.2 * s, -15 * s);
      c.lineTo(7.2 * s, -15 * s);
      c.lineTo(9.4 * s, 2.5 * s);
      c.quadraticCurveTo(0, 4.6 * s, -9.4 * s, 2.5 * s);
      c.closePath();
      c.fill();
      c.fillStyle = 'rgba(0,0,0,0.14)';
      c.beginPath();
      c.moveTo(-7.2 * s, -15 * s); c.lineTo(-1.4 * s, -15 * s);
      c.lineTo(-1.8 * s, 3.8 * s); c.lineTo(-9.4 * s, 2.5 * s); c.closePath(); c.fill();
      // Waist belt & tiny brass buckle
      c.fillStyle = '#3E2723';
      c.fillRect(-7.7 * s, -5.8 * s, 15.6 * s, 2.1 * s);
      c.fillStyle = '#EAB308';
      c.fillRect(1.8 * s, -6.1 * s, 2.6 * s, 2.6 * s);
      // Subtle coat lapel & brass buttons
      c.strokeStyle = 'rgba(0,0,0,0.22)'; c.lineWidth = 1.15 * s;
      c.beginPath(); c.moveTo(3 * s, -13 * s); c.lineTo(3.5 * s, 2.5 * s); c.stroke();
      c.fillStyle = '#EAB308';
      c.beginPath(); c.arc(4.8 * s, -9.5 * s, 0.9 * s, 0, Math.PI * 2); c.arc(5.1 * s, -2.2 * s, 0.9 * s, 0, Math.PI * 2); c.fill();

      // Cozy knit scarf collar
      c.fillStyle = wk.scarf;
      c.beginPath(); c.roundRect(-7.5 * s, -17.4 * s, 15 * s, 5 * s, 2.5 * s); c.fill();

      // Neck with chin shadow
      c.fillStyle = '#EBC2A0'; c.fillRect(-2.2 * s, -21 * s, 4.4 * s, 4.6 * s);
      c.fillStyle = 'rgba(120,53,15,0.2)'; c.fillRect(-2.2 * s, -21 * s, 4.4 * s, 1.5 * s);

      // Sculpted profile head tilted subtly when looking around
      c.save();
      c.translate(0.4 * s, -25.4 * s);
      c.rotate(lookTilt);

      // Back hair volume peeking behind ear
      c.fillStyle = '#4A2C1D';
      c.beginPath(); c.ellipse(-3.6 * s, 0.5 * s, 4.8 * s, 5.8 * s, 0.14, 0, Math.PI * 2); c.fill();

      // Face contour with sculpted nose tip & jaw
      c.fillStyle = '#F8D5B8';
      c.beginPath();
      c.arc(0, -0.4 * s, 7.2 * s, Math.PI * 0.8, Math.PI * 2.02);
      c.lineTo(7.3 * s, 0.3 * s);
      c.lineTo(8.4 * s, 1.5 * s); // nose tip
      c.lineTo(7.1 * s, 2.2 * s);
      c.quadraticCurveTo(6.4 * s, 5.5 * s, 2.0 * s, 6.4 * s);
      c.quadraticCurveTo(-4.0 * s, 6.2 * s, -6.2 * s, 1.4 * s);
      c.closePath();
      c.fill();

      // Ear + rosy cheek
      c.beginPath(); c.ellipse(-5.5 * s, 0.7 * s, 1.4 * s, 2.0 * s, -0.1, 0, Math.PI * 2); c.fill();
      const wkScared = (wk.scaredTimer ?? 0) > 0;
      c.fillStyle = 'rgba(225,112,85,0.36)'; c.beginPath(); c.ellipse(4.5 * s, 2.1 * s, 1.8 * s, 1.2 * s, 0, 0, Math.PI * 2); c.fill();

      // Expressive eyebrow + eye + mouth
      c.strokeStyle = '#3B2314'; c.lineWidth = 0.9 * s; c.lineCap = 'round';
      if (wkScared) {
        c.beginPath(); c.moveTo(2.0 * s, -4.0 * s); c.lineTo(5.6 * s, -4.8 * s); c.stroke();
        c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(4.2 * s, -0.7 * s, 2.1 * s, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#1E1B18'; c.beginPath(); c.arc(4.6 * s, -0.7 * s, 0.85 * s, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#7F1D1D'; c.beginPath(); c.ellipse(4.8 * s, 3.6 * s, 1.4 * s, 1.8 * s, 0, 0, Math.PI * 2); c.fill();
      } else {
        c.beginPath(); c.moveTo(2.4 * s, -2.8 * s); c.quadraticCurveTo(4.2 * s, -3.4 * s, 5.7 * s, -2.8 * s); c.stroke();
        if (Math.sin(this.t * 0.85 + wk.phase) > 0.96) {
          c.strokeStyle = '#1E1B18'; c.lineWidth = 1.05 * s; c.beginPath(); c.moveTo(2.9 * s, -0.7 * s); c.lineTo(5.4 * s, -0.7 * s); c.stroke();
        } else {
          c.fillStyle = '#1E1B18'; c.beginPath(); c.arc(4.2 * s, -0.7 * s, 1.15 * s, 0, Math.PI * 2); c.fill();
          c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(3.8 * s, -1.1 * s, 0.35 * s, 0, Math.PI * 2); c.fill();
        }
        c.strokeStyle = 'rgba(130, 58, 42, 0.5)'; c.lineWidth = 0.85 * s;
        c.beginPath(); c.moveTo(4.0 * s, 3.9 * s); c.quadraticCurveTo(5.4 * s, 4.4 * s, 6.4 * s, 3.7 * s); c.stroke();
      }
      // Ribbed knit beanie with folded rim & pom-pom
      c.fillStyle = wk.scarf;
      c.beginPath(); c.arc(-0.1 * s, -2.2 * s, 7.8 * s, Math.PI, 0); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.22)';
      c.beginPath(); c.roundRect(-8.0 * s, -3.9 * s, 16.0 * s, 3.0 * s, 1.5 * s); c.fill();
      c.fillStyle = wk.scarf;
      c.beginPath(); c.arc(-0.6 * s, -11.0 * s, 2.5 * s, 0, Math.PI * 2); c.fill();
      c.restore(); // end head

      // Mode-specific articulated front arm + prop (flail in panic if scared!)
      if (wkScared) {
        const flail = Math.sin(this.t * 22 + wk.phase) * 0.35;
        this.drawLimb2(c, 2 * s, -12 * s, 2.35 + flail, 7.2 * s, 0.35, 6.2 * s, 4.3 * s, 3.6 * s, wk.coat, wk.coat, '#F8D5B8', 2.4 * s);
      } else if (wk.mode === 0) {
        // Raking leaves back & forth
        const rakeSw = Math.sin(this.t * 3.8 + wk.phase) * 0.28;
        this.drawLimb2(c, 3 * s, -12 * s, 0.45 + rakeSw, 7 * s, 0.5, 6.5 * s, 4.3 * s, 3.6 * s, wk.coat, wk.coat, '#6D4C41', 2.4 * s);
        c.strokeStyle = '#7C5338'; c.lineWidth = 2.1 * s;
        c.beginPath(); c.moveTo(6 * s, -11 * s); c.lineTo(22 * s + rakeSw * 12 * s, 14 * s); c.stroke();
        c.strokeStyle = '#523421'; c.lineWidth = 1.6 * s;
        const rx = 22 * s + rakeSw * 12 * s;
        for (let ti = -2; ti <= 2; ti++) {
          c.beginPath(); c.moveTo(rx - 2 * s, 12 * s); c.lineTo(rx + ti * 2.1 * s, 16 * s); c.stroke();
        }
      } else if (wk.mode === 1) {
        // Carrying woven basket with mushrooms
        this.drawLimb2(c, 2 * s, -12 * s, 0.35, 6.8 * s, 0.95, 6 * s, 4.3 * s, 3.6 * s, wk.coat, wk.coat, '#F8D5B8', 2.2 * s);
        const bx = 12 * s, by = -1 * s + Math.sin(ph) * 1.4 * s;
        c.strokeStyle = '#7C5338'; c.lineWidth = 1.6 * s;
        c.beginPath(); c.arc(bx, by - 4 * s, 5.5 * s, Math.PI, 0); c.stroke();
        c.fillStyle = '#B07B4A'; c.beginPath(); c.moveTo(bx - 6.5 * s, by - 3 * s); c.lineTo(bx + 6.5 * s, by - 3 * s); c.lineTo(bx + 5 * s, by + 4 * s); c.lineTo(bx - 5 * s, by + 4 * s); c.closePath(); c.fill();
        c.fillStyle = '#D62828'; c.beginPath(); c.arc(bx - 2 * s, by - 4 * s, 2.8 * s, Math.PI, 0); c.fill();
        c.fillStyle = '#F59E0B'; c.beginPath(); c.arc(bx + 2.5 * s, by - 4 * s, 2.4 * s, Math.PI, 0); c.fill();
      } else if (wk.mode === 2) {
        // Holding swinging brass lantern with warm layered glow
        const swingL = Math.sin(this.t * 3 + wk.phase) * 0.22;
        this.drawLimb2(c, 2 * s, -12 * s, 0.72, 7.2 * s, 0.65, 6.5 * s, 4.3 * s, 3.6 * s, wk.coat, wk.coat, '#6D4C41', 2.3 * s);
        c.save();
        c.translate(15 * s, -8.5 * s);
        c.rotate(swingL);
        c.fillStyle = 'rgba(255,209,102,0.16)'; c.beginPath(); c.arc(0, 7 * s, 18 * s, 0, Math.PI * 2); c.fill();
        c.fillStyle = 'rgba(255,214,120,0.34)'; c.beginPath(); c.arc(0, 7 * s, 10 * s, 0, Math.PI * 2); c.fill();
        c.strokeStyle = '#3E2723'; c.lineWidth = 1.4 * s; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 3 * s); c.stroke();
        c.fillStyle = '#3E2723'; c.fillRect(-3.8 * s, 2.5 * s, 7.6 * s, 1.8 * s); c.fillRect(-3.8 * s, 10.5 * s, 7.6 * s, 1.8 * s);
        c.fillStyle = '#FEF08A'; c.fillRect(-2.8 * s, 4 * s, 5.6 * s, 6.8 * s);
        c.restore();
      } else if (wk.mode === 3) {
        // Raised umbrella tilting into wind
        const umbTilt = clamp(this.wind / (160 * this.d), -0.25, 0.25);
        this.drawLimb2(c, 2 * s, -12 * s, 0.6, 7 * s, 1.15, 6.8 * s, 4.3 * s, 3.6 * s, wk.coat, wk.coat, '#6D4C41', 2.2 * s);
        c.save();
        c.translate(11 * s, -14 * s);
        c.rotate(umbTilt);
        c.strokeStyle = '#3E2723'; c.lineWidth = 2 * s;
        c.beginPath(); c.moveTo(0, 5 * s); c.lineTo(0, -28 * s); c.stroke();
        c.fillStyle = '#C62828';
        c.beginPath(); c.arc(0, -18 * s, 21 * s, Math.PI, 0); c.fill();
        c.fillStyle = '#991B1B';
        c.beginPath(); c.ellipse(-10 * s, -18 * s, 6.5 * s, 2 * s, 0, 0, Math.PI * 2); c.ellipse(10 * s, -18 * s, 6.5 * s, 2 * s, 0, 0, Math.PI * 2); c.fill();
        c.strokeStyle = '#3E2723'; c.lineWidth = 1.6 * s; c.beginPath(); c.moveTo(0, -39 * s); c.lineTo(0, -42.5 * s); c.stroke();
        c.restore();
      } else {
        const frontArmA = walking ? -legA * 0.72 : 0.12;
        this.drawLimb2(c, 2 * s, -12 * s, frontArmA, 7.2 * s, 0.38, 6.2 * s, 4.3 * s, 3.6 * s, wk.coat, wk.coat, '#6D4C41', 2.4 * s);
      }

      c.restore();
      c.restore();
    }
  }

  private drawZombies(c: CanvasRenderingContext2D) {
    for (const zb of this.zombies) {
      const s = zb.size * this.d * 1.1;
      const zy = zb.groundY - zb.jumpY;
      const ph = zb.phase * 1.15;
      const limp = Math.sin(ph);
      const bob = Math.abs(Math.sin(ph)) * 2.1 * s + (limp > 0 ? 1.1 * s : 0);
      const hunch = (zb.chasing ? 0.34 : 0.22) + Math.sin(ph * 0.8) * 0.05;
      const shS = clamp(1 - zb.jumpY / (150 * this.d), 0.35, 1);

      const skin = zb.variant === 1 ? '#7B946B' : zb.variant === 2 ? '#6E8566' : '#849B74';
      const skinDark = '#4A5D41';
      const coatCol = zb.variant === 0 ? '#313834' : zb.variant === 1 ? '#4B2832' : '#404837';
      const coatTrim = zb.variant === 0 ? '#1F2421' : zb.variant === 1 ? '#31171F' : '#2B3025';
      const pantCol = zb.variant === 0 ? '#272A30' : zb.variant === 1 ? '#2A2622' : '#30342A';

      // Ground shadow
      c.fillStyle = `rgba(0,0,0,${(0.28 * shS).toFixed(3)})`;
      c.beginPath(); c.ellipse(zb.x, zb.groundY + 2.5 * s, 13.5 * s * shS, 3.8 * s * shS, 0, 0, Math.PI * 2); c.fill();

      // Subtle eerie green miasma wisps (layered circles, zero RadialGradient allocation)
      const wispPhase = this.t * 1.6 + zb.phase;
      c.fillStyle = 'rgba(132, 204, 22, 0.08)';
      c.beginPath(); c.arc(zb.x - zb.dir * 8 * s, zy - 12 * s + Math.sin(wispPhase) * 3 * s, 9 * s, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.arc(zb.x + zb.dir * 6 * s, zy - 26 * s + Math.cos(wispPhase * 1.3) * 3 * s, 8 * s, 0, Math.PI * 2); c.fill();

      c.save();
      c.translate(zb.x, zy);
      c.scale(zb.dir, 1);

      // Asymmetrical shambling 2-segment legs (one limp, one dragging slightly)
      const backLegA = -limp * 0.36 - 0.14;
      const frontLegA = limp * 0.44 + 0.06;
      const backKnee = Math.max(0.12, Math.cos(ph) * 0.48);
      const frontKnee = Math.max(0.08, -Math.cos(ph) * 0.56);

      // Back leg with torn cuff + exposed mossy shin
      this.drawLimb2(c, -2.5 * s, -15 * s - bob, backLegA, 8.2 * s, -backKnee, 8.2 * s, 5.2 * s, 4.1 * s, '#1E2124', pantCol, '#261C18', 3.5 * s);
      // Front leg
      this.drawLimb2(c, 2.5 * s, -15 * s - bob, frontLegA, 8.4 * s, -frontKnee, 8.0 * s, 5.4 * s, 4.3 * s, pantCol, skinDark, '#33251E', 3.6 * s);

      // Exposed pale-green knee/shin patch on front leg
      c.fillStyle = skin;
      c.beginPath(); c.ellipse(2.5 * s + Math.sin(frontLegA) * 8 * s, -7.8 * s - bob, 2.1 * s, 1.4 * s, frontLegA * 0.5, 0, Math.PI * 2); c.fill();

      // Hunched tattered torso group
      c.save();
      c.translate(0, -15 * s - bob);
      c.rotate(hunch);

      // Outstretched crooked BACK arm reaching forward (+X) with clawed fingers
      const reachWave = Math.sin(this.t * 4.2 + zb.phase) * 0.16;
      const backArmA = 1.24 + reachWave;
      this.drawLimb2(c, -2.0 * s, -13 * s, backArmA, 7.6 * s, 0.32, 7.2 * s, 4.1 * s, 3.2 * s, coatTrim, coatTrim, skinDark, 2.3 * s);
      // Back clawed hand fingers
      c.save();
      c.translate(-2.0 * s + Math.sin(backArmA) * 7.6 * s + Math.sin(backArmA + 0.32) * 7.2 * s, -13 * s + Math.cos(backArmA) * 7.6 * s + Math.cos(backArmA + 0.32) * 7.2 * s);
      c.strokeStyle = skinDark; c.lineWidth = 1.0 * s; c.lineCap = 'round';
      for (let fi = -1; fi <= 1; fi++) {
        c.beginPath(); c.moveTo(0, fi * 0.9 * s); c.lineTo(3.4 * s, fi * 1.4 * s + 1.0 * s); c.stroke();
      }
      c.restore();

      // Tattered dangling rag/tie hanging downward naturally
      const ragSway = Math.sin(this.t * 3.8 + zb.phase) * 1.8 * s - clamp(this.wind / (110 * this.d), -0.6, 0.6) * 4.0 * s;
      c.fillStyle = zb.variant === 1 ? '#7F1D1D' : '#57534E';
      c.beginPath();
      c.moveTo(-4.8 * s, -14.4 * s);
      c.quadraticCurveTo(-6.2 * s + ragSway * 0.4, -7.8 * s, -5.2 * s + ragSway, -0.5 * s);
      c.lineTo(-2.6 * s + ragSway, -1.6 * s);
      c.quadraticCurveTo(-3.4 * s + ragSway * 0.3, -8.5 * s, -2.0 * s, -14.4 * s);
      c.closePath();
      c.fill();

      // Shredded tattered coat / jacket body with jagged torn bottom hem
      c.fillStyle = coatCol;
      c.beginPath();
      c.moveTo(-7.8 * s, -15.5 * s);
      c.lineTo(7.4 * s, -15.5 * s);
      c.lineTo(9.4 * s, 2.2 * s);
      c.lineTo(6.2 * s, 4.6 * s);
      c.lineTo(3.6 * s, 1.4 * s);
      c.lineTo(0.8 * s, 5.2 * s);
      c.lineTo(-2.6 * s, 1.8 * s);
      c.lineTo(-5.8 * s, 4.9 * s);
      c.lineTo(-9.2 * s, 2.0 * s);
      c.closePath();
      c.fill();

      // Coat shadow lapel & darker torn chest hollow revealing subtle bone-grey ribs
      c.fillStyle = '#1E1A18';
      c.beginPath(); c.ellipse(2.6 * s, -8.5 * s, 3.6 * s, 5.2 * s, 0.1, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#D6D3C4'; c.lineWidth = 1.05 * s; c.lineCap = 'round';
      for (let ri = 0; ri < 3; ri++) {
        const ry = -10.8 * s + ri * 2.4 * s;
        c.beginPath(); c.moveTo(0.4 * s, ry); c.quadraticCurveTo(2.8 * s, ry + 0.6 * s, 5.0 * s, ry - 0.2 * s); c.stroke();
      }
      // Contrasting stitched fabric patch on shoulder/side
      c.fillStyle = zb.variant === 0 ? '#57534E' : zb.variant === 1 ? '#3F3F46' : '#52525B';
      c.fillRect(-6.8 * s, -6.2 * s, 4.6 * s, 4.2 * s);
      c.strokeStyle = 'rgba(214,211,196,0.55)'; c.lineWidth = 0.7 * s;
      c.beginPath();
      c.moveTo(-7.2 * s, -4.1 * s); c.lineTo(-5.8 * s, -4.1 * s);
      c.moveTo(-2.9 * s, -4.1 * s); c.lineTo(-1.6 * s, -4.1 * s);
      c.stroke();

      // Frayed collar
      c.fillStyle = coatTrim;
      c.beginPath(); c.moveTo(-7.2 * s, -15.5 * s); c.lineTo(-2.5 * s, -12.8 * s); c.lineTo(0.5 * s, -15.2 * s); c.lineTo(5.6 * s, -12.6 * s); c.lineTo(7.4 * s, -15.5 * s); c.closePath(); c.fill();

      // Hunched neck + sinew line
      c.fillStyle = skinDark;
      c.fillRect(-2.6 * s, -21.2 * s, 5.2 * s, 5.8 * s);
      c.strokeStyle = 'rgba(0,0,0,0.28)'; c.lineWidth = 0.9 * s;
      c.beginPath(); c.moveTo(-0.5 * s, -20.5 * s); c.lineTo(0.4 * s, -15.5 * s); c.stroke();

      // Detailed sculpted zombie head tilted slightly forward
      c.save();
      c.translate(0.8 * s, -24.8 * s);
      c.rotate(0.14 + Math.sin(ph * 1.1) * 0.08);

      // Cranium + gaunt sunken jaw contour
      c.fillStyle = skin;
      c.beginPath();
      c.arc(0, -1.2 * s, 8.1 * s, Math.PI * 0.9, Math.PI * 2.1);
      c.lineTo(7.2 * s, 4.4 * s);
      c.quadraticCurveTo(3.2 * s, 7.6 * s, -1.4 * s, 6.2 * s);
      c.quadraticCurveTo(-6.2 * s, 4.8 * s, -7.2 * s, 0.2 * s);
      c.closePath();
      c.fill();

      // Shaded cheekbone hollow & brow ridge
      c.fillStyle = 'rgba(30,40,22,0.38)';
      c.beginPath(); c.ellipse(2.6 * s, 1.4 * s, 3.2 * s, 1.5 * s, -0.18, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.ellipse(-5.6 * s, 0.2 * s, 2.0 * s, 2.8 * s, 0, 0, Math.PI * 2); c.fill();

      // Crooked ear
      c.fillStyle = skinDark;
      c.beginPath(); c.ellipse(-6.8 * s, -0.5 * s, 1.7 * s, 2.5 * s, -0.15, 0, Math.PI * 2); c.fill();

      // Messy dark hair tufts & thinning strands
      c.fillStyle = '#1E1B18';
      c.beginPath();
      c.moveTo(-7.6 * s, -2.5 * s);
      c.quadraticCurveTo(-8.8 * s, -9.8 * s, -1.8 * s, -10.2 * s);
      c.lineTo(-0.4 * s, -7.8 * s);
      c.lineTo(2.4 * s, -10.0 * s);
      c.lineTo(4.0 * s, -7.2 * s);
      c.lineTo(6.6 * s, -8.5 * s);
      c.lineTo(5.6 * s, -5.0 * s);
      c.quadraticCurveTo(-1.0 * s, -6.2 * s, -7.2 * s, -2.5 * s);
      c.closePath();
      c.fill();

      // Stitched forehead scar
      c.strokeStyle = '#3F1D1D'; c.lineWidth = 0.9 * s;
      c.beginPath(); c.moveTo(-1.6 * s, -5.8 * s); c.lineTo(2.4 * s, -4.4 * s); c.stroke();
      c.strokeStyle = '#1E1B18'; c.lineWidth = 0.65 * s;
      for (let si = 0; si < 3; si++) {
        const sx = -0.8 * s + si * 1.2 * s;
        const sy = -5.5 * s + si * 0.42 * s;
        c.beginPath(); c.moveTo(sx - 0.3 * s, sy - 0.9 * s); c.lineTo(sx + 0.3 * s, sy + 0.9 * s); c.stroke();
      }

      // Sunken dark eye socket + eerie glowing pale-lime eye (layered circles, zero RadialGradient)
      c.fillStyle = '#141B12';
      c.beginPath(); c.ellipse(3.8 * s, -1.8 * s, 2.7 * s, 2.2 * s, -0.1, 0, Math.PI * 2); c.fill();
      c.fillStyle = 'rgba(190, 242, 100, 0.34)';
      c.beginPath(); c.arc(4.2 * s, -1.8 * s, 3.0 * s, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#D9F99D';
      c.beginPath(); c.arc(4.3 * s, -1.8 * s, 1.35 * s, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#365314';
      c.beginPath(); c.arc(4.6 * s, -1.8 * s, 0.55 * s, 0, Math.PI * 2); c.fill();

      // Open slack jaw with dark interior & crooked pale teeth
      const jawOpen = 1.8 * s + Math.max(0, Math.sin(this.t * 4.5 + zb.phase)) * 1.2 * s + (zb.chasing ? 1.1 * s : 0);
      c.fillStyle = '#2B1115';
      c.beginPath();
      c.ellipse(3.8 * s, 3.4 * s, 3.6 * s, jawOpen * 0.72, 0.08, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#E7E5D0';
      c.fillRect(1.8 * s, 2.1 * s, 1.1 * s, 1.2 * s);
      c.fillRect(3.6 * s, 2.0 * s, 1.2 * s, 1.4 * s);
      c.fillRect(5.4 * s, 2.3 * s, 0.9 * s, 1.0 * s);
      c.fillRect(2.7 * s, 3.5 * s + jawOpen * 0.25, 1.1 * s, 1.0 * s);
      c.fillRect(4.6 * s, 3.4 * s + jawOpen * 0.25, 1.0 * s, 1.1 * s);

      c.restore(); // end head

      // Outstretched crooked FRONT arm reaching hungrily forward (+X) toward prey
      const frontArmA = 1.42 - reachWave * 0.9 + (zb.chasing ? 0.14 : 0);
      this.drawLimb2(c, 3.0 * s, -12.4 * s, frontArmA, 7.8 * s, 0.22, 7.6 * s, 4.4 * s, 3.5 * s, coatCol, coatCol, skin, 2.5 * s);
      // Front clawed hand reaching forward with 3 bony curved fingers
      c.save();
      c.translate(3.0 * s + Math.sin(frontArmA) * 7.8 * s + Math.sin(frontArmA + 0.22) * 7.6 * s, -12.4 * s + Math.cos(frontArmA) * 7.8 * s + Math.cos(frontArmA + 0.22) * 7.6 * s);
      c.strokeStyle = skin; c.lineWidth = 1.1 * s; c.lineCap = 'round';
      c.beginPath();
      c.moveTo(0, -1.2 * s); c.quadraticCurveTo(2.4 * s, -1.8 * s, 3.8 * s, -0.6 * s);
      c.moveTo(0, 0); c.quadraticCurveTo(2.8 * s, -0.1 * s, 4.2 * s, 1.1 * s);
      c.moveTo(0, 1.2 * s); c.quadraticCurveTo(2.2 * s, 1.5 * s, 3.2 * s, 2.7 * s);
      c.stroke();
      c.restore();

      c.restore(); // end torso
      c.restore(); // end zombie
    }
  }

  private drawGeese(c: CanvasRenderingContext2D) {
    const night = this.nightF > 0.5;
    const bodyCol = night ? '#94A3B8' : '#786250';
    const wingUpper = night ? '#CBD5E1' : '#9B8571';
    const wingTip = night ? '#475569' : '#2C241E';
    for (const g of this.geese) {
      const s = 1.05 * this.d * g.scale;
      const dir = g.vx >= 0 ? 1 : -1;
      const pitch = clamp(g.vy / (240 * this.d), -0.4, 0.4);
      // 2-segment wing articulation: wrist lags behind shoulder!
      const p1 = Math.sin(g.wingPhase);
      const p2 = Math.sin(g.wingPhase - 0.85);
      const elbowY = -p1 * 11 * s;
      const tipY = elbowY - p2 * 11 * s;

      c.save();
      c.translate(g.x, g.y);
      c.scale(dir, 1);
      c.rotate(pitch);

      // Far wing (shaded behind body)
      c.fillStyle = wingTip;
      c.beginPath();
      c.moveTo(1 * s, -1 * s);
      c.lineTo(-3 * s, elbowY * 0.82 - 3 * s);
      c.lineTo(-10 * s, tipY * 0.76 - 2 * s);
      c.lineTo(-7 * s, 0);
      c.closePath();
      c.fill();

      // Trailing dark legs/feet
      c.strokeStyle = '#1E1B18'; c.lineWidth = 1.5 * s;
      c.beginPath(); c.moveTo(-7 * s, 1.5 * s); c.lineTo(-13 * s, 2.2 * s); c.stroke();
      // White rump & tail fan
      c.fillStyle = '#F8FAFC';
      c.beginPath(); c.moveTo(-7 * s, -1.5 * s); c.lineTo(-13.5 * s, -2.8 * s); c.lineTo(-12.5 * s, 2.2 * s); c.lineTo(-7 * s, 2 * s); c.closePath(); c.fill();
      // Plump aerodynamic body
      c.fillStyle = bodyCol;
      c.beginPath(); c.ellipse(-1 * s, 0, 8.2 * s, 3.8 * s, 0, 0, Math.PI * 2); c.fill();
      // Extended Canada-goose neck & black head
      c.strokeStyle = '#24201D'; c.lineWidth = 3 * s; c.lineCap = 'round';
      c.beginPath(); c.moveTo(5.5 * s, -1 * s); c.quadraticCurveTo(11 * s, -1.5 * s, 14.5 * s, -3 * s); c.stroke();
      c.fillStyle = '#1E1B18'; c.beginPath(); c.ellipse(15.5 * s, -3.3 * s, 2.6 * s, 1.9 * s, 0, 0, Math.PI * 2); c.fill();
      // Signature white cheek patch & beak
      c.fillStyle = '#F8FAFC'; c.beginPath(); c.ellipse(15 * s, -2.6 * s, 1.2 * s, 0.9 * s, 0.3, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#11100E'; c.beginPath(); c.moveTo(17.8 * s, -3.8 * s); c.lineTo(21.2 * s, -2.8 * s); c.lineTo(17.6 * s, -2.1 * s); c.closePath(); c.fill();

      // Near articulated 2-segment wing with dark primary feathers
      c.fillStyle = wingUpper;
      c.beginPath();
      c.moveTo(3 * s, -1 * s);
      c.lineTo(-1 * s, elbowY - 2 * s);
      c.lineTo(-8 * s, elbowY * 0.72 + 1.5 * s);
      c.lineTo(-5 * s, 1.5 * s);
      c.closePath();
      c.fill();
      c.fillStyle = wingTip;
      c.beginPath();
      c.moveTo(-1 * s, elbowY - 2 * s);
      c.lineTo(-11 * s, tipY - 1.5 * s);
      c.lineTo(-14.5 * s, tipY + 2 * s);
      c.lineTo(-7.5 * s, elbowY * 0.72 + 1.8 * s);
      c.closePath();
      c.fill();

      c.restore();
    }
  }

  private drawBats(c: CanvasRenderingContext2D) {
    for (const b of this.bats) {
      const s = 1.08 * this.d * b.scale;
      const dir = b.vx >= 0 ? 1 : -1;
      const flap1 = Math.sin(b.wingPhase);
      const flap2 = Math.sin(b.wingPhase - 0.7);
      const wristX = 9.5 * s;
      const wristY = -4.5 * s - flap1 * 8.5 * s;
      const tipX = 20 * s;
      const tipY = -1 * s - flap2 * 11 * s;

      c.save();
      c.translate(b.x, b.y);
      c.scale(dir, 1);
      c.rotate(Math.sin(b.wingPhase) * 0.08);

      // Both articulated webbed wings with radiating finger bones
      for (const side of [-1, 1]) {
        c.save();
        c.scale(side, 1);
        // Translucent scalloped membrane
        c.fillStyle = 'rgba(26,20,38,0.88)';
        c.beginPath();
        c.moveTo(1.5 * s, -1.5 * s);
        c.quadraticCurveTo(wristX * 0.55, wristY - 2 * s, wristX, wristY);
        c.quadraticCurveTo((wristX + tipX) * 0.55, (wristY + tipY) * 0.55 - 1 * s, tipX, tipY);
        c.quadraticCurveTo(tipX * 0.72, tipY * 0.35 + 4 * s, 12.5 * s, 3.8 * s + flap2 * 2 * s);
        c.quadraticCurveTo(9.5 * s, 1.8 * s, 6.2 * s, 4.5 * s + flap1 * 1.5 * s);
        c.quadraticCurveTo(3.5 * s, 2.5 * s, 1.5 * s, 4.2 * s);
        c.closePath();
        c.fill();
        // Leading arm bone + finger ribs
        c.strokeStyle = '#3B2F4A';
        c.lineWidth = 1.2 * s;
        c.beginPath();
        c.moveTo(1.5 * s, -1 * s);
        c.lineTo(wristX, wristY);
        c.lineTo(tipX, tipY);
        c.moveTo(wristX, wristY);
        c.lineTo(12.5 * s, 3.8 * s + flap2 * 2 * s);
        c.moveTo(wristX, wristY);
        c.lineTo(6.2 * s, 4.5 * s + flap1 * 1.5 * s);
        c.stroke();
        c.restore();
      }
      // Furry body, pointed ears & subtle amber eyes
      c.fillStyle = '#181424';
      c.beginPath(); c.ellipse(0, 0.5 * s, 3.6 * s, 5.2 * s, 0, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.arc(0, -4.5 * s, 3.1 * s, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.moveTo(-2.2 * s, -6.2 * s); c.lineTo(-3 * s, -10.5 * s); c.lineTo(-0.4 * s, -6.8 * s); c.fill();
      c.beginPath(); c.moveTo(2.2 * s, -6.2 * s); c.lineTo(3 * s, -10.5 * s); c.lineTo(0.4 * s, -6.8 * s); c.fill();
      if (this.halloweenOn || this.nightF > 0.35) {
        c.fillStyle = '#FDE047';
        c.beginPath(); c.arc(-1.1 * s, -4.8 * s, 0.65 * s, 0, Math.PI * 2); c.arc(1.1 * s, -4.8 * s, 0.65 * s, 0, Math.PI * 2); c.fill();
      }
      c.restore();
    }
  }

  private drawEmbers(c: CanvasRenderingContext2D) {
    for (const e of this.embers) {
      const glow = 0.45 + 0.55 * Math.sin(e.phase);
      c.fillStyle = `rgba(255,196,86,${(glow * 0.78).toFixed(3)})`;
      c.beginPath(); c.arc(e.x, e.y, e.r, 0, Math.PI * 2); c.fill();
    }
  }

  private drawLeaves(c: CanvasRenderingContext2D) {
    for (const lf of this.leaves) {
      c.save();
      c.translate(lf.x, lf.y);
      c.rotate(lf.rot);
      // 3D tumble foreshortening!
      const tiltY = 0.42 + 0.58 * Math.abs(Math.cos(lf.phase * 0.75));
      c.scale(1, tiltY);
      c.fillStyle = lf.color;
      c.globalAlpha = 0.8 + lf.depth * 0.2;
      this.drawLeafShape(c, lf.size, lf.kind);
      c.restore();
    }
    c.globalAlpha = 1;
  }

  private drawRain(c: CanvasRenderingContext2D) {
    c.strokeStyle = 'rgba(205,222,240,0.48)';
    c.lineWidth = 1.3 * this.d;
    const dx = this.wind * 0.14;
    for (const rd of this.rainDrops) {
      c.beginPath(); c.moveTo(rd.x, rd.y); c.lineTo(rd.x + dx, rd.y + rd.len); c.stroke();
    }
  }

  private drawGlassDrops(c: CanvasRenderingContext2D) {
    for (const gd of this.glassDrops) {
      c.fillStyle = 'rgba(220,238,255,0.42)';
      c.beginPath(); c.arc(gd.x, gd.y, gd.r, 0, Math.PI * 2); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.75)';
      c.beginPath(); c.arc(gd.x - gd.r * 0.3, gd.y - gd.r * 0.3, gd.r * 0.32, 0, Math.PI * 2); c.fill();
    }
  }

  private drawTopFrame(c: CanvasRenderingContext2D) {
    const sway = Math.sin(this.t * 1.4) * 6 * this.d + this.wind * 0.2;
    if (this.frameStyle === 2) {
      // Halloween / Autumn pumpkin garland
      c.strokeStyle = '#3E2723'; c.lineWidth = 2.2 * this.d;
      c.beginPath(); c.moveTo(-10, 14 * this.d); c.quadraticCurveTo(this.w * 0.5 + sway * 0.4, 54 * this.d, this.w + 10, 14 * this.d); c.stroke();
      for (let i = 1; i <= 7; i++) {
        const q = i / 8, bx = q * this.w;
        const by = (1 - q) * (1 - q) * 14 * this.d + 2 * (1 - q) * q * 54 * this.d + q * q * 14 * this.d;
        c.fillStyle = i % 2 === 0 ? '#FF7F11' : '#FACC15';
        c.beginPath(); c.arc(bx, by + 6 * this.d, 6.5 * this.d, 0, Math.PI * 2); c.fill();
      }
    } else {
      const cols = this.frameStyle === 1 ? ['#B45309', '#92400E', '#D97706'] : this.mapleColors;
      c.strokeStyle = '#4A2C1D'; c.lineWidth = 4 * this.d;
      for (const side of [-1, 1]) {
        const ox = side < 0 ? 0 : this.w;
        c.beginPath(); c.moveTo(ox, -4); c.quadraticCurveTo(ox - side * 52 * this.d, 38 * this.d, ox - side * 125 * this.d + sway, 24 * this.d); c.stroke();
        for (let i = 0; i < 4; i++) {
          const lx = ox - side * (28 + i * 28) * this.d + sway * (i / 4);
          const ly = (24 + (i % 2) * 12) * this.d;
          c.fillStyle = cols[i % cols.length];
          c.beginPath(); c.arc(lx, ly, 9 * this.d, 0, Math.PI * 2); c.fill();
        }
      }
    }
  }

  private drawRipples(c: CanvasRenderingContext2D) {
    c.lineWidth = 1.5 * this.d;
    for (const rp of this.ripples) { c.strokeStyle = `rgba(220,236,255,${rp.alpha.toFixed(3)})`; c.beginPath(); c.ellipse(rp.x, rp.y, rp.r, rp.r * 0.4, 0, 0, Math.PI * 2); c.stroke(); }
  }

  private drawSparks(c: CanvasRenderingContext2D) {
    for (const sk of this.sparks) { const a = clamp(1 - sk.life / sk.maxLife, 0, 1); c.globalAlpha = a; c.fillStyle = sk.color; c.beginPath(); c.arc(sk.x, sk.y, sk.size, 0, Math.PI * 2); c.fill(); }
    c.globalAlpha = 1;
  }

  private drawNotePops(c: CanvasRenderingContext2D) {
    c.textAlign = 'center';
    for (const np of this.notePops) { const a = clamp(1 - np.life / np.maxLife, 0, 1); c.globalAlpha = a; c.font = `${Math.round(np.size)}px sans-serif`; c.fillStyle = np.color; c.fillText(np.text, np.x, np.y); }
    c.globalAlpha = 1;
  }

  private drawLeafSweeper(c: CanvasRenderingContext2D) {
    // Exhaust puffs
    for (const sm of this.sweeper.smoke) {
      const a = Math.max(0, 1 - sm.life / sm.maxLife) * 0.4;
      c.fillStyle = `rgba(226, 232, 240, ${a.toFixed(3)})`;
      c.beginPath();
      c.arc(sm.x, sm.y, sm.r, 0, Math.PI * 2);
      c.fill();
    }
    // Swirling leaves being vacuumed into the chute
    for (const sw of this.sweeper.swirls) {
      const a = Math.max(0, 1 - sw.life / sw.maxLife);
      c.save();
      c.globalAlpha = a;
      c.translate(sw.x, sw.y);
      c.rotate(sw.rot);
      c.fillStyle = sw.color;
      c.beginPath();
      c.ellipse(0, 0, sw.size * 0.85, sw.size * 0.48, 0, 0, Math.PI * 2);
      c.fill();
      c.restore();
    }
    if (!this.sweeper.active) return;

    const s = this.d * 1.12;
    const x = this.sweeper.x;
    const gy = this.groundYAt(x) + 14 * this.d;
    const slope = Math.atan2(this.groundYAt(x + 12 * this.d) - this.groundYAt(x - 12 * this.d), 24 * this.d);
    const vib = Math.sin(this.t * 34) * 0.42 * s;

    // Contact shadow
    c.fillStyle = 'rgba(0,0,0,0.26)';
    c.beginPath();
    c.ellipse(x, gy + 2.5 * s, 35 * s, 5.2 * s, slope, 0, Math.PI * 2);
    c.fill();

    c.save();
    c.translate(x, gy + vib);
    c.rotate(slope);
    c.scale(this.sweeper.dir, 1);

    // Warm headlight cone at dusk/night or Halloween
    const darkF = Math.max(this.nightF, this.halloweenOn ? 0.72 : 0);
    if (darkF > 0.22 || this.duskF > 0.35) {
      const glowA = Math.min(0.46, Math.max(darkF * 0.42, this.duskF * 0.22));
      const cone = c.createLinearGradient(24 * s, -15 * s, 112 * s, -3 * s);
      cone.addColorStop(0, `rgba(255, 236, 153, ${glowA.toFixed(3)})`);
      cone.addColorStop(1, 'rgba(255, 236, 153, 0)');
      c.fillStyle = cone;
      c.beginPath();
      c.moveTo(24 * s, -16 * s);
      c.lineTo(112 * s, -30 * s);
      c.lineTo(112 * s, 7 * s);
      c.lineTo(24 * s, -10 * s);
      c.closePath();
      c.fill();
    }

    // Rear leaf hopper bag (transparent mesh look showing accumulated colorful leaves!)
    c.fillStyle = '#334155';
    c.beginPath();
    c.roundRect(-34 * s, -28 * s, 21 * s, 20 * s, 4 * s);
    c.fill();
    c.fillStyle = 'rgba(15, 23, 42, 0.55)';
    c.fillRect(-32 * s, -25 * s, 17 * s, 15 * s);
    if (this.sweeper.hopperFill > 0.03) {
      const fh = 14 * s * this.sweeper.hopperFill;
      c.fillStyle = '#D97706';
      c.fillRect(-31.5 * s, -10.5 * s - fh, 16 * s, fh);
      // Leaf specks inside the bag
      const cols = ['#E63946', '#F4A261', '#FDE047', '#C2410C'];
      for (let li = 0; li < Math.floor(this.sweeper.hopperFill * 12); li++) {
        c.fillStyle = cols[li % cols.length];
        c.beginPath();
        c.arc((-29.5 + (li * 5.2) % 13) * s, (-12 - ((li * 3.7) % Math.max(2, fh / s - 1))) * s, 1.8 * s, 0, Math.PI * 2);
        c.fill();
      }
    }
    // Diagonal suction hose from nozzle to hopper
    c.strokeStyle = '#1E293B';
    c.lineWidth = 4.6 * s;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(15 * s, -8 * s);
    c.quadraticCurveTo(2 * s, -15 * s, -13 * s, -18 * s);
    c.stroke();

    // Exhaust stack
    c.fillStyle = '#374151';
    c.fillRect(-9 * s, -32 * s, 2.8 * s, 11 * s);

    // Operator seated in warm jacket & knit beanie
    const bounce = Math.sin(this.t * 10) * 0.65 * s;
    c.save();
    c.translate(-2 * s, -22 * s + bounce);
    c.strokeStyle = '#1F2937';
    c.lineWidth = 5 * s;
    c.beginPath(); c.moveTo(0, 0); c.lineTo(8 * s, 2 * s); c.lineTo(10 * s, 8 * s); c.stroke();
    // High-vis autumn orange/yellow work vest
    c.fillStyle = '#F59E0B';
    c.beginPath(); c.roundRect(-5.8 * s, -14.5 * s, 11.2 * s, 15 * s, 4 * s); c.fill();
    c.fillStyle = '#FEF08A';
    c.fillRect(-5.5 * s, -7 * s, 10.6 * s, 2.2 * s);
    // Scarf fluttering gently
    c.fillStyle = '#DC2626';
    c.beginPath(); c.roundRect(-5.5 * s, -15.5 * s, 10 * s, 3.4 * s, 1.5 * s); c.fill();
    // Arm steering
    c.strokeStyle = '#334155';
    c.lineWidth = 3.8 * s;
    c.beginPath(); c.moveTo(1.5 * s, -10.5 * s); c.lineTo(11.5 * s, -7.2 * s); c.stroke();
    c.fillStyle = '#F3C7A3';
    c.beginPath(); c.arc(12 * s, -7.2 * s, 2.1 * s, 0, Math.PI * 2); c.fill();
    // Head + knit cap
    c.fillStyle = '#F3C7A3';
    c.beginPath(); c.arc(0, -21 * s, 6 * s, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#1F2937';
    c.beginPath(); c.arc(2.6 * s, -21.5 * s, 0.9 * s, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#1E3A8A';
    c.beginPath(); c.arc(0, -22.2 * s, 6.2 * s, Math.PI, 0); c.fill();
    c.fillStyle = '#3B82F6';
    c.fillRect(-6.4 * s, -23.5 * s, 12.8 * s, 2.6 * s);
    c.restore();

    // Flashing amber safety beacon on small roll-bar
    c.strokeStyle = '#1E293B';
    c.lineWidth = 2.2 * s;
    c.beginPath(); c.moveTo(-12 * s, -20 * s); c.lineTo(-12 * s, -48 * s); c.stroke();
    const blinkOn = Math.sin(this.t * 8.5) > 0;
    if (blinkOn) {
      c.fillStyle = 'rgba(251, 191, 36, 0.34)';
      c.beginPath(); c.arc(-12 * s, -50 * s, 7.2 * s, 0, Math.PI * 2); c.fill();
    }
    c.fillStyle = blinkOn ? '#FDE047' : '#D97706';
    c.beginPath(); c.arc(-12 * s, -50 * s, 2.9 * s, 0, Math.PI * 2); c.fill();

    // Sweeper main body (municipal amber-orange)
    c.fillStyle = '#D97706';
    c.beginPath();
    c.moveTo(-16 * s, -15 * s);
    c.lineTo(19 * s, -15 * s);
    c.quadraticCurveTo(25 * s, -14.5 * s, 24.5 * s, -8.5 * s);
    c.lineTo(-16 * s, -8.5 * s);
    c.closePath();
    c.fill();
    c.fillStyle = '#F59E0B';
    c.fillRect(-14 * s, -14 * s, 35 * s, 3.2 * s);
    c.fillStyle = '#FEF3C7';
    c.fillRect(-14 * s, -11.5 * s, 36 * s, 1.5 * s);

    // Steering column & wheel
    c.strokeStyle = '#111827';
    c.lineWidth = 2.3 * s;
    c.beginPath(); c.moveTo(10 * s, -14 * s); c.lineTo(7 * s, -29 * s); c.stroke();
    c.beginPath(); c.moveTo(3.5 * s, -30 * s); c.lineTo(10.2 * s, -27.8 * s); c.stroke();

    // Wide front suction nozzle housing
    c.fillStyle = '#334155';
    c.beginPath();
    c.moveTo(17 * s, -10.5 * s);
    c.lineTo(32 * s, -9.5 * s);
    c.lineTo(34 * s, -1.5 * s);
    c.lineTo(18 * s, -1.5 * s);
    c.closePath();
    c.fill();

    // Front spinning rotary brush drum
    c.save();
    c.translate(29.5 * s, -4.2 * s);
    c.rotate(this.sweeper.brushAngle);
    c.fillStyle = '#475569';
    c.beginPath(); c.arc(0, 0, 5.2 * s, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#FACC15';
    c.lineWidth = 1.6 * s;
    for (let bi = 0; bi < 8; bi++) {
      const ba = (bi / 8) * Math.PI * 2;
      c.beginPath();
      c.moveTo(Math.cos(ba) * 1.8 * s, Math.sin(ba) * 1.8 * s);
      c.lineTo(Math.cos(ba) * 5.8 * s, Math.sin(ba) * 5.8 * s);
      c.stroke();
    }
    c.restore();

    // Headlight bulb
    c.fillStyle = darkF > 0.2 ? '#FEF08A' : '#FFFBEB';
    c.beginPath(); c.arc(24.2 * s, -12.2 * s, 2.2 * s, 0, Math.PI * 2); c.fill();

    // Wheels coupled strictly to ground distance
    const drawWheel = (wx: number, wy: number, wr: number, ang: number) => {
      c.save();
      c.translate(wx, wy);
      c.rotate(ang);
      c.fillStyle = '#18181B';
      c.beginPath(); c.arc(0, 0, wr, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#CBD5E1';
      c.beginPath(); c.arc(0, 0, wr * 0.54, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#334155';
      c.beginPath(); c.arc(0, 0, wr * 0.2, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#64748B';
      c.lineWidth = 1.3 * s;
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        c.beginPath();
        c.moveTo(Math.cos(a) * wr * 0.6, Math.sin(a) * wr * 0.6);
        c.lineTo(Math.cos(a) * wr * 0.94, Math.sin(a) * wr * 0.94);
        c.stroke();
      }
      c.restore();
    };
    drawWheel(-12 * s, -8.2 * s, 8.2 * s, this.sweeper.wheelAngle);
    drawWheel(16 * s, -6.2 * s, 6.2 * s, this.sweeper.wheelAngle * (8.2 / 6.2));

    c.restore();
  }
}
