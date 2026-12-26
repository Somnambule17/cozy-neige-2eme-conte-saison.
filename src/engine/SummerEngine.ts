import type { CozySettings } from '../types/cozy';

interface RGB {
  r: number;
  g: number;
  b: number;
}

interface Star {
  x: number;
  y: number;
  r: number;
  phase: number;
}

interface Cloud {
  x: number;
  y: number;
  scale: number;
  speed: number;
  alpha: number;
}

interface PalmTree {
  x: number;
  baseY: number;
  height: number;
  lean: number;
  fronds: number;
  phase: number;
}

interface Sailboat {
  x: number;
  y: number;
  dir: number;
  speed: number;
  scale: number;
  sailColor: string;
  phase: number;
  wakeTimer: number;
}

interface Dolphin {
  x: number;
  y: number;
  baseY: number;
  vx: number;
  vy: number;
  dir: number;
  active: boolean;
  wait: number;
  rot: number;
  scale: number;
}

interface Crab {
  x: number;
  groundY: number;
  dir: number;
  speed: number;
  color: string;
  accent: string;
  phase: number;
  clawSnap: number;
  state: 'walk' | 'pause' | 'drag';
  timer: number;
  jumpY: number;
  jumpVy: number;
  vx: number;
  size: number;
}

interface BeachChar {
  x: number;
  groundY: number;
  dir: number;
  skin: string;
  outfit: string;
  hatColor: string;
  mode: number; // 0=lounge, 1=ball, 2=castle, 3=campfire
  phase: number;
  jumpY: number;
  jumpVy: number;
  actionTimer: number;
  size: number;
  targetX: number;
  walkSpeed?: number;
  pauseTimer?: number;
  lookTilt?: number;
}

interface BeachBall {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  rot: number;
  active: boolean;
}

interface Seagull {
  x: number;
  y: number;
  vx: number;
  vy: number;
  wingPhase: number;
  scale: number;
  chirpTimer: number;
  scattered: boolean;
}

interface Dragonfly {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetX: number;
  targetY: number;
  color: string;
  wingPhase: number;
  hoverTimer: number;
  dir: number;
}

interface Firefly {
  x: number;
  y: number;
  vx: number;
  vy: number;
  phase: number;
  r: number;
}

interface Meteor {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  len: number;
}

interface FireworkRocket {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
  color: string;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
  gravity: number;
}

interface Lantern {
  x: number;
  y: number;
  vx: number;
  vy: number;
  swayPhase: number;
  scale: number;
  color: string;
  life: number;
  maxLife: number;
}

interface Shell {
  x: number;
  y: number;
  kind: number; // 0=shell, 1=starfish, 2=conch
  color: string;
  scale: number;
  rot: number;
}

interface Ripple {
  x: number;
  y: number;
  r: number;
  maxR: number;
  alpha: number;
}

interface RainDrop {
  x: number;
  y: number;
  len: number;
  speed: number;
  alpha: number;
}

interface WaterGlint {
  x: number;
  y: number;
  phase: number;
  size: number;
}

interface NotePop {
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
  size: number;
}

interface Sunflower {
  x: number;
  y: number;
  stemH: number;
  headR: number;
  phase: number;
  swayVel: number;
  swayA: number;
}

interface SmokePuff {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
  life: number;
  maxLife: number;
}

const lerp = (a: number, b: number, q: number) => a + (b - a) * q;
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const lerpRGB = (a: RGB, b: RGB, q: number): RGB => {
  const k = clamp(q, 0, 1);
  return {
    r: Math.round(lerp(a.r, b.r, k)),
    g: Math.round(lerp(a.g, b.g, k)),
    b: Math.round(lerp(a.b, b.b, k)),
  };
};
const rgbCss = (c: RGB, a = 1) =>
  a >= 0.999 ? `rgb(${c.r},${c.g},${c.b})` : `rgba(${c.r},${c.g},${c.b},${a.toFixed(3)})`;

export class SummerEngine {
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
  private wavesOn = true;
  private heatShimmerOn = true;
  private stormOn = false;
  private windSetting = 35;

  private charsOn = true;
  private charCount = 2;
  private charMode = 4;
  private crabsOn = true;
  private crabCount = 2;
  private crabStyle = 0;
  private birdsOn = true;
  private birdFreq = 1;
  private dolphinsOn = true;
  private boatsOn = true;
  private dragonfliesOn = true;
  private dragonflyCount = 4;
  private cicadasOn = true;

  private firefliesOn = true;
  private fireflyDensity = 60;
  private meteorsOn = true;
  private meteorFreq = 1;
  private fireworksOn = false;
  private sparklesOn = true;
  private lanternsOn = true;
  private shellsOn = true;
  private frameOn = true;
  private frameStyle = 0;

  private tiltSnow = true;
  private tiltSens = 60;
  private simTilt = 0;
  private tiltRaw = 0;
  private tilt = 0;

  private wind = 14;
  private windTarget = 14;
  private windTimer = 3.2;

  // Time & sky state
  private hourNow = 14;
  private timeCheck = 0;
  private skyTop: RGB = { r: 62, g: 162, b: 238 };
  private skyBot: RGB = { r: 196, g: 238, b: 255 };
  private nightF = 0;
  private duskF = 0;
  private flashAlpha = 0;
  private stormFlashTimer = 6.5;

  // Touch
  private touchActive = false;
  private lastTouchX = 0;
  private draggingCrab: Crab | null = null;
  private dragOffsetX = 0;
  private dragOffsetY = 0;
  private dragLastX = 0;
  private dragLastTime = 0;

  // Timers
  private birdSpawnTimer = 2.6;
  private meteorTimer = 4.2;
  private fireworkTimer = 3.8;
  private lanternTimer = 3.0;
  private cicadaTimer = 1.6;
  private smokeTimer = 0.25;

  // Entities
  private stars: Star[] = [];
  private clouds: Cloud[] = [];
  private palms: PalmTree[] = [];
  private boats: Sailboat[] = [];
  private dolphins: Dolphin[] = [];
  private crabs: Crab[] = [];
  private chars: BeachChar[] = [];
  private ball: BeachBall = { x: 0, y: 0, vx: 0, vy: 0, r: 14, rot: 0, active: false };
  private gulls: Seagull[] = [];
  private dragonflies: Dragonfly[] = [];
  private fireflies: Firefly[] = [];
  private meteors: Meteor[] = [];
  private rockets: FireworkRocket[] = [];
  private sparks: Spark[] = [];
  private lanterns: Lantern[] = [];
  private shells: Shell[] = [];
  private ripples: Ripple[] = [];
  private rainDrops: RainDrop[] = [];
  private glints: WaterGlint[] = [];
  private notePops: NotePop[] = [];
  private sunflowers: Sunflower[] = [];
  private smokePuffs: SmokePuff[] = [];

  private readonly crabPalettes: [string, string][] = [
    ['#E0463E', '#FF8A65'], // red
    ['#F07A62', '#FFB8A1'], // coral
    ['#C99A6B', '#F0D2B2'], // sand
  ];
  private readonly charSkins = ['#F8D5B8', '#E9B994', '#C98F6A', '#9A6546'];
  private readonly charOutfits = ['#FF6B6B', '#38BDF8', '#FBBF24', '#34D399', '#A78BFA', '#FB7185'];
  private readonly sailColors = ['#FFF8F0', '#FFE4B5', '#FF8FA3', '#90E0EF', '#FDE047'];
  private readonly meteorColors = ['#FFFFFF', '#FFE082', '#7DD3FC', '#F9A8D4'];
  private readonly fwColors = ['#FF6B8B', '#FFD166', '#4CC9F0', '#A78BFA', '#52FFA8', '#FF9F1C'];

  public resize(width: number, height: number) {
    if (width <= 0 || height <= 0) return;
    if (this.w === width && this.h === height) return;
    this.w = width;
    this.h = height;
    this.d = clamp(Math.min(width, height) / 420, 1.0, 2.1);
    this.rebuildScene();
  }

  public setBgImage(img: HTMLImageElement | null) {
    this.bgImg = img;
  }

  public setBatterySaver(active: boolean) {
    this.batterySaver = active;
  }

  public setDeviceTilt(raw: number) {
    this.tiltRaw = clamp(raw, -1, 1);
  }

  public applySettings(next: CozySettings) {
    const prevScene = this.sceneIdx;
    this.sceneIdx = clamp(Math.floor(next.summer_scene ?? 0), 0, 5);
    this.cycleOn = Boolean(next.cycle_on);
    this.nightOn = Boolean(next.summer_night_on ?? false);
    this.realtimeOn = Boolean(next.summer_realtime_on ?? false);
    this.simHour = clamp(Math.floor(next.sim_hour ?? 0), 0, 24);
    this.sunbeamsOn = Boolean(next.summer_sunbeams_on ?? true);
    this.cloudsOn = Boolean(next.summer_clouds_on ?? true);
    this.wavesOn = Boolean(next.summer_waves_on ?? true);
    this.heatShimmerOn = Boolean(next.summer_heat_shimmer_on ?? true);
    this.stormOn = Boolean(next.summer_storm_on ?? false);
    this.windSetting = clamp(Number(next.summer_wind ?? 35), 0, 100);

    this.charsOn = Boolean(next.summer_characters_on ?? true);
    this.charCount = clamp(Math.floor(next.summer_character_count ?? 2), 1, 4);
    this.charMode = clamp(Math.floor(next.summer_character_mode ?? 4), 0, 4);
    this.crabsOn = Boolean(next.summer_crabs_on ?? true);
    this.crabCount = clamp(Math.floor(next.summer_crab_count ?? 2), 1, 5);
    this.crabStyle = clamp(Math.floor(next.summer_crab_style ?? 0), 0, 3);
    this.birdsOn = Boolean(next.summer_birds_on ?? true);
    this.birdFreq = clamp(Math.floor(next.summer_bird_freq ?? 1), 0, 2);
    this.dolphinsOn = Boolean(next.summer_dolphins_on ?? true);
    this.boatsOn = Boolean(next.summer_boats_on ?? true);
    this.dragonfliesOn = Boolean(next.summer_dragonflies_on ?? true);
    this.dragonflyCount = clamp(Math.floor(next.summer_dragonfly_count ?? 4), 1, 8);
    this.cicadasOn = Boolean(next.summer_cicadas_on ?? true);

    this.firefliesOn = Boolean(next.summer_fireflies_on ?? true);
    this.fireflyDensity = clamp(Number(next.summer_firefly_density ?? 60), 0, 100);
    this.meteorsOn = Boolean(next.summer_meteors_on ?? true);
    this.meteorFreq = clamp(Math.floor(next.summer_meteor_freq ?? 1), 0, 2);
    this.fireworksOn = Boolean(next.summer_fireworks_on ?? false);
    this.sparklesOn = Boolean(next.summer_sparkles_on ?? true);
    this.lanternsOn = Boolean(next.summer_lanterns_on ?? true);
    this.shellsOn = Boolean(next.summer_shells_on ?? true);
    this.frameOn = Boolean(next.summer_frame_on ?? true);
    this.frameStyle = clamp(Math.floor(next.summer_frame_style ?? 0), 0, 2);

    this.tiltSnow = Boolean(next.tilt_snow);
    this.tiltSens = clamp(Number(next.tilt_sens ?? 60), 0, 100);
    this.simTilt = clamp(Number(next.sim_tilt ?? 0), -100, 100);
    this.dimAlpha = clamp((Number(next.dim ?? 30) || 0) / 100, 0, 0.8);

    if (this.w > 0 && this.h > 0) {
      if (prevScene !== this.sceneIdx || this.stars.length === 0) {
        this.rebuildScene();
      } else {
        this.syncEntityCounts();
      }
      this.updateTime();
    }
  }

  public triggerDolphins() {
    if (this.w === 0) return;
    const wy = this.waterY() + 18 * this.d;
    const dir = Math.random() < 0.5 ? 1 : -1;
    for (let i = 0; i < 3; i++) {
      this.dolphins.push({
        x: this.w * (dir > 0 ? 0.18 + i * 0.16 : 0.82 - i * 0.16),
        y: wy + 18 * this.d,
        baseY: wy + 18 * this.d,
        vx: dir * (105 + Math.random() * 25) * this.d,
        vy: -(215 + i * 22) * this.d,
        dir,
        active: true,
        wait: 0,
        rot: 0,
        scale: 0.88 + (i === 1 ? 0.2 : 0),
      });
    }
    while (this.dolphins.length > 6) this.dolphins.shift();
  }

  public triggerFireworks() {
    if (this.w === 0) return;
    const count = this.batterySaver ? 2 : 4;
    for (let i = 0; i < count; i++) {
      this.launchRocket(this.w * (0.2 + Math.random() * 0.6));
    }
  }

  public triggerBeachBall() {
    if (this.w === 0) return;
    this.ball = {
      x: this.w * 0.5,
      y: this.h * 0.34,
      vx: (Math.random() < 0.5 ? -1 : 1) * (120 + Math.random() * 60) * this.d,
      vy: -240 * this.d,
      r: 15 * this.d,
      rot: 0,
      active: true,
    };
    this.spawnSparks(this.ball.x, this.ball.y, '#FFE082', 8, 60);
  }

  public triggerMeteors() {
    if (this.w === 0) return;
    const count = this.batterySaver ? 3 : 7;
    for (let i = 0; i < count; i++) {
      this.spawnMeteor(this.w * (0.15 + Math.random() * 0.85), this.h * (0.04 + Math.random() * 0.22));
    }
  }

  private hasWater(): boolean {
    return this.sceneIdx !== 4; // All scenes except sunflower hills feature ocean/lake water
  }

  private isBeach(): boolean {
    return this.sceneIdx === 0 || this.sceneIdx === 1 || this.sceneIdx === 2;
  }

  private waterY(): number {
    switch (this.sceneIdx) {
      case 0:
      case 1:
        return this.h * 0.61;
      case 2:
        return this.h * 0.58;
      case 3:
        return this.h * 0.67;
      case 5:
        return this.h * 0.62;
      default:
        return this.h * 0.99;
    }
  }

  private shoreYAt(x: number): number {
    const nx = clamp(x / Math.max(1, this.w), 0, 1);
    switch (this.sceneIdx) {
      case 0:
        return this.h * 0.77 + Math.sin(nx * Math.PI * 1.6 + 0.5) * 14 * this.d;
      case 1:
        return this.h * 0.79 + Math.cos(nx * Math.PI * 2.1) * 12 * this.d;
      case 2:
        return this.h * 0.78 + Math.sin(nx * Math.PI * 1.4 + 1.1) * 18 * this.d;
      case 3:
        return this.h * 0.76 + Math.sin(nx * Math.PI * 1.3) * 12 * this.d;
      case 4:
        return this.h * 0.77 - Math.sin(nx * Math.PI) * 26 * this.d;
      default:
        return this.h * 0.80 + Math.sin(nx * Math.PI * 0.8) * 6 * this.d;
    }
  }

  private rebuildScene() {
    if (this.w === 0 || this.h === 0) return;

    this.stars = [];
    for (let i = 0; i < 42; i++) {
      this.stars.push({
        x: Math.random() * this.w,
        y: Math.random() * this.h * 0.48,
        r: (0.6 + Math.random() * 1.1) * this.d,
        phase: Math.random() * Math.PI * 2,
      });
    }

    this.clouds = [];
    for (let i = 0; i < 3; i++) {
      this.clouds.push({
        x: Math.random() * this.w,
        y: this.h * (0.09 + Math.random() * 0.19),
        scale: 0.72 + Math.random() * 0.65,
        speed: (5 + Math.random() * 9) * this.d,
        alpha: 0.42 + Math.random() * 0.22,
      });
    }

    this.palms = [];
    if (this.sceneIdx === 0 || this.sceneIdx === 1) {
      this.palms.push(
        { x: this.w * 0.08, baseY: this.shoreYAt(this.w * 0.08) + 18 * this.d, height: 150 * this.d, lean: 0.24, fronds: 6, phase: 0 },
        { x: this.w * 0.92, baseY: this.shoreYAt(this.w * 0.92) + 16 * this.d, height: 138 * this.d, lean: -0.26, fronds: 6, phase: 1.7 }
      );
    }

    this.glints = [];
    if (this.hasWater()) {
      const wy = this.waterY();
      const bottomY = this.h * 0.80;
      for (let i = 0; i < 14; i++) {
        this.glints.push({
          x: Math.random() * this.w,
          y: wy + 8 * this.d + Math.random() * Math.max(20, bottomY - wy - 10 * this.d),
          phase: Math.random() * Math.PI * 2,
          size: (2 + Math.random() * 2.8) * this.d,
        });
      }
    }

    this.sunflowers = [];
    if (this.sceneIdx === 4) {
      const count = this.batterySaver ? 7 : 9;
      for (let i = 0; i < count; i++) {
        const fx = this.w * (0.08 + (i / Math.max(1, count - 1)) * 0.84) + (Math.random() - 0.5) * 18 * this.d;
        const fy = this.shoreYAt(fx) + 20 * this.d + Math.random() * 40 * this.d;
        this.sunflowers.push({
          x: fx,
          y: Math.min(this.h - 12 * this.d, fy),
          stemH: (32 + Math.random() * 28) * this.d,
          headR: (10 + Math.random() * 5) * this.d,
          phase: Math.random() * Math.PI * 2,
          swayVel: 0,
          swayA: 0,
        });
      }
    }

    this.shells = [];
    if (this.isBeach() || this.sceneIdx === 5) {
      const count = 5;
      const shellCols = ['#FFE5D9', '#FFCAD4', '#FFF3B0', '#F4A261', '#FF857A'];
      for (let i = 0; i < count; i++) {
        const sx = this.w * (0.1 + Math.random() * 0.8);
        const sy = this.shoreYAt(sx) + (20 + Math.random() * 40) * this.d;
        this.shells.push({
          x: sx,
          y: Math.min(this.h - 12 * this.d, sy),
          kind: i % 3,
          color: shellCols[i % shellCols.length],
          scale: 0.72 + Math.random() * 0.36,
          rot: (Math.random() - 0.5) * 0.8,
        });
      }
    }

    this.boats = [];
    if (this.hasWater()) {
      const wy = this.waterY();
      for (let i = 0; i < 2; i++) {
        this.boats.push({
          x: this.w * (0.2 + i * 0.3),
          y: wy + (8 + i * 10) * this.d,
          dir: i % 2 === 0 ? 1 : -1,
          speed: (10 + Math.random() * 8) * this.d,
          scale: 0.62 + i * 0.16,
          sailColor: this.sailColors[i % this.sailColors.length],
          phase: Math.random() * Math.PI * 2,
          wakeTimer: 0.4,
        });
      }
    }

    this.dolphins = [];
    this.fireflies = [];
    this.syncEntityCounts();
  }

  private syncEntityCounts() {
    if (this.w === 0) return;

    // Characters
    const targetChars = this.charsOn ? this.charCount : 0;
    while (this.chars.length < targetChars) {
      const idx = this.chars.length;
      const cx = this.w * (0.2 + (idx / Math.max(1, targetChars)) * 0.6) + (Math.random() - 0.5) * 28 * this.d;
      const m = this.charMode === 4 ? (this.sceneIdx === 3 ? 3 : idx % 3) : clamp(this.charMode, 0, 3);
      this.chars.push({
        x: clamp(cx, 38 * this.d, this.w - 38 * this.d),
        groundY: this.shoreYAt(cx) + 28 * this.d,
        dir: idx % 2 === 0 ? 1 : -1,
        skin: this.charSkins[idx % this.charSkins.length],
        outfit: this.charOutfits[idx % this.charOutfits.length],
        hatColor: idx % 2 === 0 ? '#FFE082' : '#FFFFFF',
        mode: m,
        phase: Math.random() * Math.PI * 2,
        jumpY: 0,
        jumpVy: 0,
        actionTimer: 1.5 + Math.random() * 2,
        size: 0.94 + Math.random() * 0.14,
        targetX: cx,
      });
    }
    while (this.chars.length > targetChars) this.chars.pop();
    for (let i = 0; i < this.chars.length; i++) {
      this.chars[i].mode = this.charMode === 4 ? (this.sceneIdx === 3 ? 3 : i % 3) : clamp(this.charMode, 0, 3);
    }

    // Crabs
    const targetCrabs = this.crabsOn ? this.crabCount : 0;
    while (this.crabs.length < targetCrabs) {
      const cx = this.w * (0.14 + Math.random() * 0.72);
      const pal = this.crabStyle === 0 ? this.crabPalettes[this.crabs.length % 3] : this.crabPalettes[clamp(this.crabStyle - 1, 0, 2)];
      this.crabs.push({
        x: cx,
        groundY: this.shoreYAt(cx) + (28 + Math.random() * 24) * this.d,
        dir: Math.random() < 0.5 ? 1 : -1,
        speed: (22 + Math.random() * 18) * this.d,
        color: pal[0],
        accent: pal[1],
        phase: Math.random() * Math.PI * 2,
        clawSnap: 0,
        state: 'walk',
        timer: 2 + Math.random() * 2.5,
        jumpY: 0,
        jumpVy: 0,
        vx: 0,
        size: 0.88 + Math.random() * 0.28,
      });
    }
    while (this.crabs.length > targetCrabs) {
      if (this.draggingCrab === this.crabs[this.crabs.length - 1]) this.draggingCrab = null;
      this.crabs.pop();
    }
    for (let i = 0; i < this.crabs.length; i++) {
      const pal = this.crabStyle === 0 ? this.crabPalettes[i % 3] : this.crabPalettes[clamp(this.crabStyle - 1, 0, 2)];
      this.crabs[i].color = pal[0];
      this.crabs[i].accent = pal[1];
    }

    // Dragonflies
    const targetDf = this.dragonfliesOn ? (this.batterySaver ? Math.max(1, Math.floor(this.dragonflyCount / 2)) : this.dragonflyCount) : 0;
    const dfCols = ['#2DD4BF', '#38BDF8', '#A3E635', '#FBBF24', '#C084FC'];
    while (this.dragonflies.length < targetDf) {
      this.dragonflies.push({
        x: Math.random() * this.w,
        y: this.h * (0.35 + Math.random() * 0.42),
        vx: 0,
        vy: 0,
        targetX: Math.random() * this.w,
        targetY: this.h * (0.35 + Math.random() * 0.42),
        color: dfCols[this.dragonflies.length % dfCols.length],
        wingPhase: Math.random() * 10,
        hoverTimer: 0.8 + Math.random() * 1.4,
        dir: 1,
      });
    }
    while (this.dragonflies.length > targetDf) this.dragonflies.pop();

    // Fireflies
    const targetFf = this.firefliesOn ? Math.max(6, Math.round((this.fireflyDensity / 100) * (this.batterySaver ? 14 : 30))) : 0;
    while (this.fireflies.length < targetFf) {
      this.fireflies.push({
        x: Math.random() * this.w,
        y: this.h * (0.42 + Math.random() * 0.46),
        vx: (Math.random() - 0.5) * 20 * this.d,
        vy: (Math.random() - 0.5) * 14 * this.d,
        phase: Math.random() * Math.PI * 2,
        r: (1.7 + Math.random() * 1.7) * this.d,
      });
    }
    while (this.fireflies.length > targetFf) this.fireflies.pop();
  }

  private updateTime() {
    if (this.simHour >= 1 && this.simHour <= 24) {
      this.hourNow = this.simHour - 1;
    } else if (this.nightOn) {
      this.hourNow = 23.0;
    } else if (this.realtimeOn || this.cycleOn) {
      const now = new Date();
      this.hourNow = now.getHours() + now.getMinutes() / 60;
    } else {
      this.hourNow = 14.5;
    }

    const hr = this.hourNow;
    if (hr < 5.2 || hr >= 21.5) {
      this.skyTop = { r: 12, g: 22, b: 56 };
      this.skyBot = { r: 34, g: 48, b: 96 };
      this.nightF = 1;
      this.duskF = 0;
    } else if (hr < 7.5) {
      const q = (hr - 5.2) / 2.3;
      this.skyTop = lerpRGB({ r: 12, g: 22, b: 56 }, { r: 44, g: 152, b: 232 }, q);
      this.skyBot = lerpRGB({ r: 34, g: 48, b: 96 }, { r: 255, g: 192, b: 142 }, q);
      this.nightF = 1 - q;
      this.duskF = Math.sin(q * Math.PI);
    } else if (hr < 17.5) {
      this.skyTop = { r: 36, g: 148, b: 235 };
      this.skyBot = { r: 184, g: 234, b: 255 };
      this.nightF = 0;
      this.duskF = 0;
    } else if (hr < 20.0) {
      const q = (hr - 17.5) / 2.5;
      this.skyTop = lerpRGB({ r: 36, g: 148, b: 235 }, { r: 78, g: 42, b: 112 }, q);
      this.skyBot = lerpRGB({ r: 184, g: 234, b: 255 }, { r: 255, g: 132, b: 92 }, q);
      this.nightF = q * 0.48;
      this.duskF = Math.sin(q * Math.PI);
    } else {
      const q = (hr - 20.0) / 1.5;
      this.skyTop = lerpRGB({ r: 78, g: 42, b: 112 }, { r: 12, g: 22, b: 56 }, q);
      this.skyBot = lerpRGB({ r: 255, g: 132, b: 92 }, { r: 34, g: 48, b: 96 }, q);
      this.nightF = 0.48 + q * 0.52;
      this.duskF = (1 - q) * 0.35;
    }

    if (this.stormOn) {
      this.skyTop = lerpRGB(this.skyTop, { r: 38, g: 52, b: 74 }, 0.55);
      this.skyBot = lerpRGB(this.skyBot, { r: 92, g: 108, b: 130 }, 0.45);
    }
  }

  private launchRocket(x: number) {
    this.rockets.push({
      x,
      y: this.hasWater() ? this.waterY() : this.h * 0.78,
      vx: (Math.random() - 0.5) * 40 * this.d,
      vy: -(330 + Math.random() * 90) * this.d,
      targetY: this.h * (0.14 + Math.random() * 0.24),
      color: this.fwColors[Math.floor(Math.random() * this.fwColors.length)],
    });
  }

  private spawnMeteor(x?: number, y?: number) {
    this.meteors.push({
      x: x ?? this.w * (0.25 + Math.random() * 0.75),
      y: y ?? this.h * (0.02 + Math.random() * 0.22),
      vx: -(240 + Math.random() * 140) * this.d,
      vy: (130 + Math.random() * 80) * this.d,
      life: 0,
      maxLife: 0.65 + Math.random() * 0.45,
      color: this.meteorColors[Math.floor(Math.random() * this.meteorColors.length)],
      len: (52 + Math.random() * 44) * this.d,
    });
  }

  private spawnSparks(x: number, y: number, color: string, count: number, speed = 85, gravity = 130) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = (0.35 + Math.random() * 0.9) * speed * this.d;
      this.sparks.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 12 * this.d,
        size: (1.8 + Math.random() * 2.5) * this.d,
        color,
        life: 0,
        maxLife: 0.45 + Math.random() * 0.45,
        gravity: gravity * this.d,
      });
    }
    while (this.sparks.length > 200) this.sparks.shift();
  }

  // ==================== INPUT ====================

  public pointerDown(x: number, y: number) {
    this.touchActive = true;
    this.lastTouchX = x;

    // 1. Grab crab to lift & drag
    if (this.crabsOn) {
      for (let i = this.crabs.length - 1; i >= 0; i--) {
        const cr = this.crabs[i];
        const cy = cr.groundY - cr.jumpY;
        if (Math.abs(x - cr.x) < 28 * this.d * cr.size && y <= cy + 14 * this.d && y >= cy - 36 * this.d * cr.size) {
          this.draggingCrab = cr;
          cr.state = 'drag';
          cr.clawSnap = 1;
          this.dragOffsetX = cr.x - x;
          this.dragOffsetY = cy - y;
          this.dragLastX = x;
          this.dragLastTime = performance.now();
          return;
        }
      }
    }

    // 2. Volley beach ball
    if (this.ball.active && Math.hypot(x - this.ball.x, y - this.ball.y) < this.ball.r + 22 * this.d) {
      this.ball.vy = -(240 + Math.random() * 50) * this.d;
      this.ball.vx = (this.ball.x - x) * 4.5 + (Math.random() - 0.5) * 60 * this.d;
      this.spawnSparks(this.ball.x, this.ball.y, '#FFFFFF', 6, 55, 80);
      return;
    }

    // 3. Tap sky lantern
    for (const ln of this.lanterns) {
      if (Math.hypot(x - ln.x, y - ln.y) < 26 * this.d * ln.scale) {
        ln.vy -= 26 * this.d;
        this.spawnSparks(ln.x, ln.y, '#FFD166', 6, 48, 30);
        return;
      }
    }

    // 4. Tap seagull to scatter
    for (const g of this.gulls) {
      if (Math.hypot(x - g.x, y - g.y) < 30 * this.d) {
        g.scattered = true;
        g.vy = -85 * this.d;
        g.vx *= 1.5;
        this.notePops.push({ x: g.x, y: g.y - 12 * this.d, vy: -26 * this.d, text: '♪', color: '#FFF3B0', life: 0, maxLife: 1.0, size: 15 * this.d });
        return;
      }
    }

    // 5. Tap beach character to jump & cheer
    for (const ch of this.chars) {
      if (Math.abs(x - ch.x) < 28 * this.d * ch.size && y <= ch.groundY + 14 * this.d && y >= ch.groundY - 64 * this.d * ch.size) {
        ch.jumpVy = -195 * this.d;
        this.notePops.push({ x: ch.x, y: ch.groundY - 54 * this.d * ch.size, vy: -32 * this.d, text: '♥', color: '#FF7597', life: 0, maxLife: 1.2, size: 16 * this.d });
        return;
      }
    }

    // 6. Tap water -> ripple + optional dolphin leap!
    const wy = this.waterY();
    const sy = this.shoreYAt(x);
    if (this.hasWater() && y >= wy - 6 * this.d && y <= sy + 10 * this.d) {
      this.ripples.push({ x, y, r: 4 * this.d, maxR: 46 * this.d, alpha: 0.8 });
      if (this.dolphinsOn && Math.random() < 0.65) {
        const dir = x < this.w * 0.5 ? 1 : -1;
        this.dolphins.push({
          x,
          y: Math.max(wy + 16 * this.d, y),
          baseY: Math.max(wy + 16 * this.d, y),
          vx: dir * 98 * this.d,
          vy: -205 * this.d,
          dir,
          active: true,
          wait: 0,
          rot: 0,
          scale: 0.92,
        });
        while (this.dolphins.length > 6) this.dolphins.shift();
      }
      return;
    }

    // 7. Tap sand -> stamp a shell or starfish!
    if (this.shellsOn && this.isBeach() && y >= sy + 6 * this.d) {
      const shellCols = ['#FFE5D9', '#FFCAD4', '#FFF3B0', '#F4A261', '#FF857A'];
      this.shells.push({
        x,
        y: Math.min(this.h - 10 * this.d, y),
        kind: Math.floor(Math.random() * 3),
        color: shellCols[Math.floor(Math.random() * shellCols.length)],
        scale: 0.82 + Math.random() * 0.4,
        rot: (Math.random() - 0.5) * 1.1,
      });
      while (this.shells.length > 26) this.shells.shift();
      this.spawnSparks(x, y, '#FDE68A', 6, 42, 120);
      return;
    }

    // 8. Tap sky -> fireworks at dusk/night or sparkle/meteor burst
    if (y < wy - 12 * this.d) {
      if (this.nightF > 0.25 || this.fireworksOn) {
        this.launchRocket(x);
      } else {
        this.spawnSparks(x, y, '#FFF3B0', 10, 72, 40);
      }
    }
  }

  public pointerMove(x: number, y: number) {
    if (!this.touchActive) return;
    const dx = x - this.lastTouchX;
    this.lastTouchX = x;

    const cr = this.draggingCrab;
    if (cr) {
      const now = performance.now();
      const dtMs = Math.max(16, now - this.dragLastTime);
      cr.vx = clamp(((x - this.dragLastX) / (dtMs / 1000)), -260 * this.d, 260 * this.d);
      this.dragLastX = x;
      this.dragLastTime = now;
      cr.x = clamp(x + this.dragOffsetX, 24 * this.d, this.w - 24 * this.d);
      const ny = clamp(y + this.dragOffsetY, 52 * this.d, cr.groundY);
      cr.jumpY = Math.max(0, cr.groundY - ny);
      cr.clawSnap = 1;
      return;
    }

    // Sway sunflowers on swipe
    for (const sf of this.sunflowers) {
      if (Math.abs(x - sf.x) < 42 * this.d && Math.abs(y - (sf.y - sf.stemH * 0.7)) < 48 * this.d) {
        sf.swayVel += clamp(dx * 0.04, -3.5, 3.5);
      }
    }
  }

  public pointerUp() {
    this.touchActive = false;
    const cr = this.draggingCrab;
    if (cr) {
      this.draggingCrab = null;
      cr.state = 'walk';
      cr.jumpVy = 0;
      cr.timer = 1.6;
    }
  }

  // ==================== UPDATE ====================

  public step(dt: number) {
    if (this.w === 0 || this.h === 0) return;
    this.t += dt;
    this.timeCheck += dt;
    if (this.timeCheck >= 0.8) {
      this.timeCheck = 0;
      this.updateTime();
    }

    // Wind & tilt
    const rawT = this.tiltSnow ? ((this.simTilt !== 0 ? this.simTilt / 100 : this.tiltRaw) * (this.tiltSens / 100)) : 0;
    this.tilt += (rawT - this.tilt) * Math.min(1, dt * 4);
    this.windTimer -= dt;
    if (this.windTimer <= 0) {
      this.windTimer = 2.6 + Math.random() * 3.8;
      const amp = 8 + this.windSetting * 0.55;
      this.windTarget = ((Math.random() * 2 - 1) * amp * 0.5 + amp * 0.35) * this.d;
    }
    this.wind += (this.windTarget + this.tilt * 64 * this.d - this.wind) * Math.min(1, dt * 2.0);

    // Clouds
    if (this.cloudsOn) {
      for (const cl of this.clouds) {
        cl.x += (cl.speed + this.wind * 0.16) * dt;
        if (cl.x > this.w + 150 * this.d * cl.scale) {
          cl.x = -140 * this.d * cl.scale;
          cl.y = this.h * (0.08 + Math.random() * 0.22);
        } else if (cl.x < -160 * this.d * cl.scale) {
          cl.x = this.w + 140 * this.d * cl.scale;
        }
      }
    }

    // Storm rain & occasional distant lightning flash
    const targetRain = this.stormOn ? (this.batterySaver ? 32 : 70) : 0;
    while (this.rainDrops.length < targetRain) {
      this.rainDrops.push({
        x: Math.random() * this.w,
        y: Math.random() * this.h,
        len: (14 + Math.random() * 14) * this.d,
        speed: (390 + Math.random() * 170) * this.d,
        alpha: 0.3 + Math.random() * 0.32,
      });
    }
    while (this.rainDrops.length > targetRain) this.rainDrops.pop();
    if (this.stormOn) {
      this.stormFlashTimer -= dt;
      if (this.stormFlashTimer <= 0) {
        this.stormFlashTimer = 5.5 + Math.random() * 7;
        this.flashAlpha = 0.42;
      }
    }
    this.flashAlpha = Math.max(0, this.flashAlpha - dt * 1.6);
    for (const rd of this.rainDrops) {
      rd.x += this.wind * 1.6 * dt;
      rd.y += rd.speed * dt;
      if (rd.y > this.h) {
        if (this.hasWater() && Math.random() < 0.3) {
          this.ripples.push({ x: rd.x, y: this.waterY() + 12 * this.d + Math.random() * 48 * this.d, r: 2 * this.d, maxR: 16 * this.d, alpha: 0.5 });
        }
        rd.y = -20 * this.d;
        rd.x = Math.random() * this.w;
      }
      if (rd.x > this.w + 20 * this.d) rd.x -= this.w + 40 * this.d;
      if (rd.x < -20 * this.d) rd.x += this.w + 40 * this.d;
    }

    // Boats
    if (this.boatsOn && this.hasWater()) {
      for (const b of this.boats) {
        b.phase += dt * 1.8;
        b.x += (b.speed * b.dir + this.wind * 0.12) * dt;
        b.wakeTimer -= dt;
        if (b.wakeTimer <= 0) {
          b.wakeTimer = 0.65;
          this.ripples.push({ x: b.x - b.dir * 16 * this.d * b.scale, y: b.y + 4 * this.d, r: 2 * this.d, maxR: 14 * this.d, alpha: 0.3 });
        }
        if (b.x > this.w + 60 * this.d) b.x = -50 * this.d;
        if (b.x < -60 * this.d) b.x = this.w + 50 * this.d;
      }
    }

    // Dolphins
    if (this.dolphinsOn && this.hasWater()) {
      if (this.dolphins.length < 1 && Math.random() < dt * 0.22) {
        this.triggerDolphins();
      }
      for (let i = this.dolphins.length - 1; i >= 0; i--) {
        const dl = this.dolphins[i];
        dl.vy += 320 * this.d * dt;
        dl.x += dl.vx * dt;
        dl.y += dl.vy * dt;
        dl.rot = Math.atan2(dl.vy, Math.abs(dl.vx)) * dl.dir;
        if (dl.y > dl.baseY + 26 * this.d && dl.vy > 0) {
          this.ripples.push({ x: dl.x, y: dl.baseY, r: 4 * this.d, maxR: 34 * this.d, alpha: 0.72 });
          this.spawnSparks(dl.x, dl.baseY - 4 * this.d, '#E0F7FA', 6, 60, 180);
          this.dolphins.splice(i, 1);
        }
      }
    } else if (this.dolphins.length > 0) {
      this.dolphins.length = 0;
    }

    // Seagulls
    if (this.birdsOn) {
      this.birdSpawnTimer -= dt;
      const baseInt = this.birdFreq === 0 ? 7.0 : this.birdFreq === 1 ? 3.8 : 2.0;
      if (this.birdSpawnTimer <= 0 && this.gulls.length < (this.batterySaver ? 4 : 8)) {
        this.birdSpawnTimer = baseInt + Math.random() * 2.5;
        const fromLeft = Math.random() < 0.5;
        this.gulls.push({
          x: fromLeft ? -36 * this.d : this.w + 36 * this.d,
          y: this.h * (0.12 + Math.random() * 0.28),
          vx: (fromLeft ? 1 : -1) * (58 + Math.random() * 34) * this.d,
          vy: (Math.random() - 0.5) * 10 * this.d,
          wingPhase: Math.random() * 10,
          scale: 0.8 + Math.random() * 0.45,
          chirpTimer: 1.5 + Math.random() * 2.5,
          scattered: false,
        });
      }
    }
    for (let i = this.gulls.length - 1; i >= 0; i--) {
      const g = this.gulls[i];
      g.wingPhase += dt * (g.scattered ? 14 : 6.5);
      g.x += g.vx * dt;
      g.y += g.vy * dt + Math.sin(g.wingPhase * 0.4) * 8 * this.d * dt;
      if (g.x < -80 * this.d || g.x > this.w + 80 * this.d || g.y < -60 * this.d) {
        this.gulls.splice(i, 1);
      }
    }

    // Dragonflies
    for (const df of this.dragonflies) {
      df.wingPhase += dt * 36;
      const dx = df.targetX - df.x;
      const dy = df.targetY - df.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 16 * this.d) {
        df.hoverTimer -= dt;
        if (df.hoverTimer <= 0) {
          df.hoverTimer = 0.6 + Math.random() * 1.4;
          df.targetX = this.w * (0.08 + Math.random() * 0.84);
          df.targetY = this.h * (0.34 + Math.random() * 0.44);
        }
      } else {
        df.x += (dx / dist) * 135 * this.d * dt;
        df.y += (dy / dist) * 95 * this.d * dt;
        df.dir = dx >= 0 ? 1 : -1;
      }
    }

    // Crabs
    for (const cr of this.crabs) {
      cr.phase += dt * 8;
      cr.clawSnap = Math.max(0, cr.clawSnap - dt * 2.4);
      if (cr.state === 'drag') continue;
      if (cr.jumpY > 0 || cr.jumpVy < 0) {
        cr.jumpVy += 460 * this.d * dt;
        cr.jumpY -= cr.jumpVy * dt;
        cr.x += cr.vx * dt;
        if (cr.jumpY <= 0) {
          cr.jumpY = 0;
          cr.jumpVy = 0;
          cr.vx = 0;
          this.spawnSparks(cr.x, cr.groundY, '#FDE68A', 5, 40, 120);
        }
      } else {
        cr.timer -= dt;
        if (cr.timer <= 0) {
          cr.timer = 1.6 + Math.random() * 2.8;
          cr.state = Math.random() < 0.35 ? 'pause' : 'walk';
          if (Math.random() < 0.45) cr.dir *= -1;
          if (Math.random() < 0.4) cr.clawSnap = 1;
        }
        if (cr.state === 'walk') {
          cr.x += cr.dir * cr.speed * dt;
          if (cr.x < 28 * this.d) cr.dir = 1;
          if (cr.x > this.w - 28 * this.d) cr.dir = -1;
        }
      }
      cr.x = clamp(cr.x, 22 * this.d, this.w - 22 * this.d);
      cr.groundY = this.shoreYAt(cr.x) + 34 * this.d;
    }

    // Beach characters with organic strolling, spontaneous pauses & varied speeds
    for (const ch of this.chars) {
      if (ch.walkSpeed === undefined) ch.walkSpeed = 0.72 + Math.random() * 0.56;
      if (ch.pauseTimer === undefined) ch.pauseTimer = Math.random() * 1.8;
      if (ch.jumpY > 0 || ch.jumpVy < 0) {
        ch.jumpVy += 490 * this.d * dt;
        ch.jumpY -= ch.jumpVy * dt;
        if (ch.jumpY <= 0) {
          ch.jumpY = 0;
          ch.jumpVy = 0;
        }
      }
      if (ch.mode === 0 || ch.mode === 1) {
        if (ch.pauseTimer > 0) {
          ch.pauseTimer -= dt;
          ch.lookTilt = Math.sin(this.t * 1.1 + ch.phase * 0.2) * 0.07;
        } else {
          const dx = ch.targetX - ch.x;
          if (Math.abs(dx) > 10 * this.d) {
            const ease = clamp(Math.abs(dx) / (44 * this.d), 0.45, 1);
            ch.dir = dx > 0 ? 1 : -1;
            const moveDx = ch.dir * 15 * this.d * ch.walkSpeed * ease * dt;
            ch.x += moveDx;
            ch.phase += Math.abs(moveDx) / Math.max(1, 5.2 * this.d * ch.size);
            ch.lookTilt = 0;
            if (Math.abs(dx) > 55 * this.d && Math.random() < dt * 0.18) {
              ch.pauseTimer = 1.4 + Math.random() * 2.6;
              if (Math.random() < 0.3) ch.dir *= -1;
            }
          } else {
            ch.pauseTimer = 2.0 + Math.random() * 3.4;
            ch.walkSpeed = 0.72 + Math.random() * 0.44;
            ch.targetX = this.w * (0.1 + Math.random() * 0.8);
          }
        }
      } else {
        ch.phase += dt * 1.6;
        ch.lookTilt = Math.sin(this.t * 0.9 + ch.size * 8) * 0.06;
      }

      ch.actionTimer -= dt;
      if (ch.mode === 1 && !this.ball.active) {
        this.ball = {
          x: ch.x + ch.dir * 24 * this.d,
          y: ch.groundY - 46 * this.d,
          vx: ch.dir * 95 * this.d,
          vy: -195 * this.d,
          r: 14 * this.d,
          rot: 0,
          active: true,
        };
      }
      if (ch.actionTimer <= 0) {
        ch.actionTimer = 3.2 + Math.random() * 3.2;
        if (ch.mode === 3) {
          this.notePops.push({ x: ch.x, y: ch.groundY - 46 * this.d * ch.size, vy: -20 * this.d, text: '♪', color: '#FFD166', life: 0, maxLife: 1.2, size: 13 * this.d });
        }
      }
      ch.x = clamp(ch.x, 26 * this.d, this.w - 26 * this.d);
      ch.groundY = this.shoreYAt(ch.x) + 28 * this.d;
    }

    // Beach ball physics
    if (this.ball.active) {
      this.ball.vy += 310 * this.d * dt;
      this.ball.x += this.ball.vx * dt;
      this.ball.y += this.ball.vy * dt;
      this.ball.rot += this.ball.vx * 0.015 * dt;
      if (this.ball.x < this.ball.r || this.ball.x > this.w - this.ball.r) {
        this.ball.vx *= -0.82;
        this.ball.x = clamp(this.ball.x, this.ball.r, this.w - this.ball.r);
      }
      const gy = this.shoreYAt(this.ball.x) + 34 * this.d - this.ball.r;
      if (this.ball.y >= gy) {
        this.ball.y = gy;
        this.ball.vy = -Math.abs(this.ball.vy) * 0.72;
        this.ball.vx *= 0.88;
        if (Math.abs(this.ball.vy) < 42 * this.d) this.ball.vy = -150 * this.d;
      }
    }

    // Campfire smoke in camping scene
    if (this.sceneIdx === 3) {
      this.smokeTimer -= dt;
      if (this.smokeTimer <= 0) {
        this.smokeTimer = 0.28;
        const fx = this.w * 0.5;
        const fy = this.shoreYAt(fx) + 20 * this.d;
        this.smokePuffs.push({
          x: fx,
          y: fy - 12 * this.d,
          vx: this.wind * 0.35 + (Math.random() - 0.5) * 10 * this.d,
          vy: -(24 + Math.random() * 14) * this.d,
          r: (5 + Math.random() * 4) * this.d,
          alpha: 0.34,
          life: 0,
          maxLife: 2.6,
        });
      }
    }
    for (let i = this.smokePuffs.length - 1; i >= 0; i--) {
      const sm = this.smokePuffs[i];
      sm.life += dt;
      sm.x += sm.vx * dt;
      sm.y += sm.vy * dt;
      sm.r += 7 * this.d * dt;
      if (sm.life >= sm.maxLife) this.smokePuffs.splice(i, 1);
    }

    // Sunflowers sway
    for (const sf of this.sunflowers) {
      const tgt = clamp(Math.sin(this.t * 1.5 + sf.phase) * 0.08 + this.wind / (160 * this.d), -0.35, 0.35);
      sf.swayVel += (tgt - sf.swayA) * 12 * dt;
      sf.swayVel *= 1 - Math.min(1, dt * 3.5);
      sf.swayA += sf.swayVel * dt;
    }

    // Cicada hum visual pulses
    if (this.cicadasOn && this.nightF < 0.65) {
      this.cicadaTimer -= dt;
      if (this.cicadaTimer <= 0) {
        this.cicadaTimer = 2.6 + Math.random() * 2.2;
        const cx = this.w * (Math.random() < 0.5 ? 0.1 : 0.9);
        const cy = this.shoreYAt(cx) - 48 * this.d;
        this.ripples.push({ x: cx, y: cy, r: 4 * this.d, maxR: 32 * this.d, alpha: 0.35 });
      }
    }

    // Fireflies
    if (this.firefliesOn && (this.nightF > 0.14 || this.duskF > 0.25)) {
      for (const ff of this.fireflies) {
        ff.phase += dt * 3.0;
        ff.vx = clamp(ff.vx + (Math.random() - 0.5) * 32 * this.d * dt, -24 * this.d, 24 * this.d);
        ff.vy = clamp(ff.vy + (Math.random() - 0.5) * 24 * this.d * dt, -18 * this.d, 18 * this.d);
        ff.x += ff.vx * dt;
        ff.y += ff.vy * dt;
        if (ff.x < 10 * this.d || ff.x > this.w - 10 * this.d) ff.vx *= -1;
        if (ff.y < this.h * 0.34 || ff.y > this.h * 0.92) ff.vy *= -1;
      }
    }

    // Shooting stars (Perseids)
    if (this.meteorsOn && this.nightF > 0.2) {
      this.meteorTimer -= dt;
      const baseInt = this.meteorFreq === 0 ? 6.5 : this.meteorFreq === 1 ? 3.2 : 1.1;
      if (this.meteorTimer <= 0) {
        this.meteorTimer = baseInt + Math.random() * 2.2;
        this.spawnMeteor();
      }
    }
    for (let i = this.meteors.length - 1; i >= 0; i--) {
      const m = this.meteors[i];
      m.life += dt;
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      if (m.life >= m.maxLife) this.meteors.splice(i, 1);
    }

    // Fireworks
    if (this.fireworksOn) {
      this.fireworkTimer -= dt;
      if (this.fireworkTimer <= 0) {
        this.fireworkTimer = 2.2 + Math.random() * 2.6;
        this.launchRocket(this.w * (0.16 + Math.random() * 0.68));
      }
    }
    for (let i = this.rockets.length - 1; i >= 0; i--) {
      const rk = this.rockets[i];
      rk.x += rk.vx * dt;
      rk.y += rk.vy * dt;
      rk.vy += 120 * this.d * dt;
      if (rk.y <= rk.targetY || rk.vy >= 0) {
        const sparksCount = this.batterySaver ? 16 : 30;
        this.spawnSparks(rk.x, rk.y, rk.color, sparksCount, 125, 95);
        this.spawnSparks(rk.x, rk.y, '#FFFFFF', 8, 65, 60);
        this.rockets.splice(i, 1);
      }
    }

    // Sky lanterns (dusk/night)
    if (this.lanternsOn && (this.nightF > 0.25 || this.duskF > 0.35)) {
      this.lanternTimer -= dt;
      if (this.lanternTimer <= 0 && this.lanterns.length < (this.batterySaver ? 4 : 8)) {
        this.lanternTimer = 2.8 + Math.random() * 2.5;
        this.lanterns.push({
          x: this.w * (0.1 + Math.random() * 0.8),
          y: this.h * 0.72,
          vx: (Math.random() - 0.5) * 14 * this.d,
          vy: -(22 + Math.random() * 14) * this.d,
          swayPhase: Math.random() * 6.28,
          scale: 0.75 + Math.random() * 0.5,
          color: Math.random() < 0.5 ? '#FFB74D' : '#FFD54F',
          life: 0,
          maxLife: 18 + Math.random() * 8,
        });
      }
    }
    for (let i = this.lanterns.length - 1; i >= 0; i--) {
      const ln = this.lanterns[i];
      ln.life += dt;
      ln.swayPhase += dt * 1.4;
      ln.x += (ln.vx + this.wind * 0.22 + Math.sin(ln.swayPhase) * 10 * this.d) * dt;
      ln.y += ln.vy * dt;
      if (ln.life >= ln.maxLife || ln.y < -40 * this.d) this.lanterns.splice(i, 1);
    }

    // Ripples
    for (let i = this.ripples.length - 1; i >= 0; i--) {
      const rp = this.ripples[i];
      rp.r += 38 * this.d * dt;
      rp.alpha -= dt * 0.85;
      if (rp.alpha <= 0 || rp.r >= rp.maxR) this.ripples.splice(i, 1);
    }

    // Sparks
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const sk = this.sparks[i];
      sk.life += dt;
      sk.x += sk.vx * dt;
      sk.y += sk.vy * dt;
      sk.vy += sk.gravity * dt;
      if (sk.life >= sk.maxLife) this.sparks.splice(i, 1);
    }

    // Floating notes & hearts
    for (let i = this.notePops.length - 1; i >= 0; i--) {
      const np = this.notePops[i];
      np.life += dt;
      np.y += np.vy * dt;
      np.x += Math.sin(np.life * 6) * 12 * this.d * dt;
      if (np.life >= np.maxLife) this.notePops.splice(i, 1);
    }
  }

  // ==================== RENDER ====================

  public render(c: CanvasRenderingContext2D) {
    if (this.w === 0 || this.h === 0) return;

    if (this.bgImg) {
      const s = Math.max(this.w / this.bgImg.width, this.h / this.bgImg.height);
      const dw = this.bgImg.width * s;
      const dh = this.bgImg.height * s;
      c.drawImage(this.bgImg, (this.w - dw) * 0.5, (this.h - dh) * 0.5, dw, dh);
      if (this.nightF > 0.02) {
        c.fillStyle = `rgba(10,18,46,${(this.nightF * 0.62).toFixed(3)})`;
        c.fillRect(0, 0, this.w, this.h);
      }
      if (this.dimAlpha > 0.01) {
        c.fillStyle = `rgba(0,0,0,${this.dimAlpha.toFixed(3)})`;
        c.fillRect(0, 0, this.w, this.h);
      }
    } else {
      this.drawSky(c);
      this.drawCelestials(c);
      if (this.cloudsOn) this.drawClouds(c);
      if (this.sunbeamsOn && this.nightF < 0.5) this.drawSunbeams(c);
      if (this.meteorsOn && this.nightF > 0.16) this.drawMeteors(c);
      this.drawHorizonScenery(c);
      if (this.hasWater()) this.drawWater(c);
      this.drawGround(c);
      this.drawPalmsAndSunflowers(c);
    }

    if (this.lanternsOn) this.drawLanterns(c);
    this.drawRocketsAndSparks(c);
    if (this.dolphinsOn && this.hasWater()) this.drawDolphins(c);
    if (this.shellsOn) this.drawShells(c);
    this.drawSmoke(c);
    if (this.sceneIdx === 3) this.drawCampfire(c);
    this.drawChars(c);
    this.drawBeachBall(c);
    this.drawCrabs(c);
    this.drawDragonflies(c);
    this.drawSeagulls(c);
    if (this.firefliesOn && (this.nightF > 0.14 || this.duskF > 0.25)) this.drawFireflies(c);
    if (this.stormOn) this.drawRain(c);
    if (this.frameOn) this.drawTopFrame(c);
    this.drawRipples(c);
    this.drawNotePops(c);

    if (this.flashAlpha > 0.01) {
      c.fillStyle = `rgba(255,250,235,${this.flashAlpha.toFixed(3)})`;
      c.fillRect(0, 0, this.w, this.h);
    }
  }

  private drawSky(c: CanvasRenderingContext2D) {
    const g = c.createLinearGradient(0, 0, 0, this.waterY() + 10 * this.d);
    g.addColorStop(0, rgbCss(this.skyTop));
    g.addColorStop(1, rgbCss(this.skyBot));
    c.fillStyle = g;
    c.fillRect(0, 0, this.w, this.h);
  }

  private drawCelestials(c: CanvasRenderingContext2D) {
    if (this.nightF > 0.08) {
      for (const st of this.stars) {
        const tw = 0.55 + 0.45 * Math.sin(this.t * 2.4 + st.phase);
        c.fillStyle = `rgba(255,250,232,${(this.nightF * tw * 0.9).toFixed(3)})`;
        c.beginPath();
        c.arc(st.x, st.y, st.r, 0, Math.PI * 2);
        c.fill();
      }
    }
    const hr = this.hourNow;
    if (hr >= 5.4 && hr <= 19.8) {
      const q = clamp((hr - 5.4) / 14.4, 0, 1);
      const sx = this.w * (0.14 + q * 0.72);
      const sy = this.h * (0.48 - Math.sin(q * Math.PI) * 0.34);
      const sr = 28 * this.d;
      c.fillStyle = `rgba(255,238,168,${(0.16 + this.duskF * 0.1).toFixed(3)})`;
      c.beginPath(); c.arc(sx, sy, sr * 2.8, 0, Math.PI * 2); c.fill();
      c.fillStyle = 'rgba(255,244,196,0.34)';
      c.beginPath(); c.arc(sx, sy, sr * 1.75, 0, Math.PI * 2); c.fill();
      c.fillStyle = this.duskF > 0.4 ? '#FFCC80' : '#FFF7C2';
      c.beginPath(); c.arc(sx, sy, sr, 0, Math.PI * 2); c.fill();
    } else {
      const mx = this.w * 0.76;
      const my = this.h * 0.16;
      const mr = 22 * this.d;
      c.fillStyle = 'rgba(220,236,255,0.18)';
      c.beginPath(); c.arc(mx, my, mr * 2.2, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#F2F6FF';
      c.beginPath(); c.arc(mx, my, mr, 0, Math.PI * 2); c.fill();
      c.fillStyle = rgbCss(this.skyTop);
      c.beginPath(); c.arc(mx + mr * 0.38, my - mr * 0.18, mr * 0.88, 0, Math.PI * 2); c.fill();
    }
  }

  private drawClouds(c: CanvasRenderingContext2D) {
    const col = this.nightF > 0.5 ? 'rgba(98,112,152,' : this.duskF > 0.3 ? 'rgba(255,196,172,' : 'rgba(255,255,255,';
    for (const cl of this.clouds) {
      const s = 26 * this.d * cl.scale;
      c.fillStyle = `${col}${(cl.alpha * 0.82).toFixed(3)})`;
      c.beginPath();
      c.arc(cl.x, cl.y, s, 0, Math.PI * 2);
      c.arc(cl.x - s * 0.9, cl.y + s * 0.22, s * 0.76, 0, Math.PI * 2);
      c.arc(cl.x + s * 0.9, cl.y + s * 0.2, s * 0.78, 0, Math.PI * 2);
      c.arc(cl.x + s * 0.28, cl.y - s * 0.36, s * 0.7, 0, Math.PI * 2);
      c.fill();
    }
  }

  private drawSunbeams(c: CanvasRenderingContext2D) {
    const a = clamp((1 - this.nightF * 2) * 0.085, 0, 0.12);
    if (a <= 0.008) return;
    c.fillStyle = `rgba(255,244,192,${a.toFixed(3)})`;
    for (let i = 0; i < 3; i++) {
      const bx = this.w * (0.18 + i * 0.25) + Math.sin(this.t * 0.28 + i) * 16 * this.d;
      c.beginPath();
      c.moveTo(bx, 0);
      c.lineTo(bx + 54 * this.d, 0);
      c.lineTo(bx + 190 * this.d, this.waterY() + 30 * this.d);
      c.lineTo(bx + 90 * this.d, this.waterY() + 30 * this.d);
      c.closePath();
      c.fill();
    }
  }

  private drawMeteors(c: CanvasRenderingContext2D) {
    c.lineWidth = 2.2 * this.d;
    c.lineCap = 'round';
    for (const m of this.meteors) {
      const fade = clamp(1 - m.life / m.maxLife, 0, 1);
      const tx = m.x - (m.vx / Math.hypot(m.vx, m.vy)) * m.len;
      const ty = m.y - (m.vy / Math.hypot(m.vx, m.vy)) * m.len;
      c.globalAlpha = fade;
      c.strokeStyle = m.color;
      c.beginPath();
      c.moveTo(m.x, m.y);
      c.lineTo(tx, ty);
      c.stroke();
      c.fillStyle = '#FFFFFF';
      c.beginPath();
      c.arc(m.x, m.y, 2.2 * this.d, 0, Math.PI * 2);
      c.fill();
    }
    c.globalAlpha = 1;
  }

  private drawHorizonScenery(c: CanvasRenderingContext2D) {
    const wy = this.waterY();
    if (this.sceneIdx === 1) {
      // Volcanic lagoon islets
      c.fillStyle = rgbCss(lerpRGB({ r: 66, g: 138, b: 108 }, { r: 22, g: 46, b: 56 }, this.nightF * 0.72));
      c.beginPath();
      c.moveTo(this.w * 0.14, wy + 2 * this.d);
      c.quadraticCurveTo(this.w * 0.28, wy - 64 * this.d, this.w * 0.44, wy + 2 * this.d);
      c.fill();
      c.beginPath();
      c.moveTo(this.w * 0.62, wy + 2 * this.d);
      c.quadraticCurveTo(this.w * 0.78, wy - 52 * this.d, this.w * 0.92, wy + 2 * this.d);
      c.fill();
    } else if (this.sceneIdx === 2 || this.sceneIdx === 5) {
      // Cliffs / Harbor cape & lighthouse
      const lx = this.sceneIdx === 2 ? this.w * 0.78 : this.w * 0.82;
      c.fillStyle = rgbCss(lerpRGB({ r: 178, g: 122, b: 86 }, { r: 58, g: 44, b: 56 }, this.nightF * 0.68));
      c.beginPath();
      c.moveTo(lx - 80 * this.d, wy + 4 * this.d);
      c.lineTo(lx - 38 * this.d, wy - 44 * this.d);
      c.lineTo(this.w + 10, wy - 38 * this.d);
      c.lineTo(this.w + 10, wy + 4 * this.d);
      c.closePath();
      c.fill();
      // Lighthouse tower
      const lhBase = wy - 42 * this.d;
      c.fillStyle = '#F8FAFC';
      c.fillRect(lx - 8 * this.d, lhBase - 46 * this.d, 16 * this.d, 46 * this.d);
      c.fillStyle = '#EF4444';
      c.fillRect(lx - 7 * this.d, lhBase - 34 * this.d, 14 * this.d, 10 * this.d);
      c.fillRect(lx - 8 * this.d, lhBase - 14 * this.d, 16 * this.d, 10 * this.d);
      c.fillStyle = '#B91C1C';
      c.beginPath();
      c.moveTo(lx - 10 * this.d, lhBase - 46 * this.d);
      c.lineTo(lx, lhBase - 58 * this.d);
      c.lineTo(lx + 10 * this.d, lhBase - 46 * this.d);
      c.closePath();
      c.fill();
      // Rotating beam at dusk/night
      if (this.nightF > 0.2 || this.duskF > 0.3) {
        const beamSweep = Math.sin(this.t * 1.1) * 140 * this.d;
        c.fillStyle = `rgba(255,244,175,${(0.18 + this.nightF * 0.14).toFixed(3)})`;
        c.beginPath();
        c.moveTo(lx, lhBase - 44 * this.d);
        c.lineTo(lx - 180 * this.d + beamSweep, lhBase - 90 * this.d);
        c.lineTo(lx - 180 * this.d + beamSweep, lhBase + 10 * this.d);
        c.closePath();
        c.fill();
      }
      if (this.sceneIdx === 5) {
        // Pastel harbor village cottages
        const houseCols = ['#FFE4C4', '#FBCFE8', '#BAE6FD', '#FDE68A'];
        for (let i = 0; i < 4; i++) {
          const hx = this.w * (0.08 + i * 0.14);
          const hh = (28 + (i % 2) * 12) * this.d;
          c.fillStyle = rgbCss(lerpRGB({ r: 245, g: 220, b: 205 }, { r: 72, g: 64, b: 84 }, this.nightF * 0.6));
          c.fillStyle = this.nightF > 0.5 ? '#47435A' : houseCols[i];
          c.fillRect(hx, wy - hh, 34 * this.d, hh + 2 * this.d);
          c.fillStyle = '#B45348';
          c.beginPath();
          c.moveTo(hx - 3 * this.d, wy - hh);
          c.lineTo(hx + 17 * this.d, wy - hh - 14 * this.d);
          c.lineTo(hx + 37 * this.d, wy - hh);
          c.closePath();
          c.fill();
          c.fillStyle = this.nightF > 0.25 ? '#FDE047' : '#64748B';
          c.fillRect(hx + 7 * this.d, wy - hh + 8 * this.d, 7 * this.d, 8 * this.d);
          c.fillRect(hx + 20 * this.d, wy - hh + 8 * this.d, 7 * this.d, 8 * this.d);
        }
      }
    } else if (this.sceneIdx === 3) {
      // Mountain pine ridge
      c.fillStyle = rgbCss(lerpRGB({ r: 58, g: 112, b: 96 }, { r: 18, g: 36, b: 48 }, this.nightF * 0.72));
      c.beginPath();
      c.moveTo(0, wy + 2 * this.d);
      for (let i = 0; i <= 18; i++) {
        const px = (i / 18) * this.w;
        const py = wy - 38 * this.d - Math.abs(Math.sin(i * 0.7)) * 58 * this.d;
        c.lineTo(px, py);
      }
      c.lineTo(this.w, wy + 2 * this.d);
      c.closePath();
      c.fill();
    } else if (this.sceneIdx === 4) {
      // Golden sunflower distant rolling hills
      c.fillStyle = rgbCss(lerpRGB({ r: 158, g: 204, b: 92 }, { r: 36, g: 58, b: 44 }, this.nightF * 0.72));
      c.beginPath();
      c.moveTo(0, this.h);
      for (let i = 0; i <= 24; i++) {
        const px = (i / 24) * this.w;
        const py = this.h * 0.64 - Math.sin(i * 0.32) * 32 * this.d;
        c.lineTo(px, py);
      }
      c.lineTo(this.w, this.h);
      c.closePath();
      c.fill();
    }

    if (this.heatShimmerOn && this.nightF < 0.25 && this.duskF < 0.25) {
      c.fillStyle = 'rgba(255,244,210,0.08)';
      c.fillRect(0, wy - 12 * this.d, this.w, 16 * this.d);
    }
  }

  private drawWater(c: CanvasRenderingContext2D) {
    const wy = this.waterY();
    const dayTop: RGB = this.sceneIdx === 1 ? { r: 24, g: 186, b: 198 } : { r: 28, g: 142, b: 208 };
    const dayBot: RGB = this.sceneIdx === 1 ? { r: 14, g: 128, b: 152 } : { r: 18, g: 92, b: 162 };
    const topC = lerpRGB(dayTop, { r: 18, g: 40, b: 84 }, this.nightF * 0.76);
    const botC = lerpRGB(dayBot, { r: 10, g: 24, b: 56 }, this.nightF * 0.76);

    const g = c.createLinearGradient(0, wy, 0, this.h * 0.85);
    g.addColorStop(0, rgbCss(topC));
    g.addColorStop(1, rgbCss(botC));
    c.fillStyle = g;
    c.fillRect(0, wy, this.w, this.h - wy);

    // Shimmering sparkles
    if (this.sparklesOn) {
      for (const gl of this.glints) {
        const tw = 0.25 + 0.75 * Math.max(0, Math.sin(this.t * 2.8 + gl.phase));
        c.fillStyle = this.nightF > 0.4 ? `rgba(210,232,255,${(tw * 0.5).toFixed(3)})` : `rgba(255,250,210,${(tw * 0.72).toFixed(3)})`;
        c.fillRect(gl.x, gl.y, gl.size * 2.8, 1.8 * this.d);
      }
    }

    // Sailboats
    if (this.boatsOn) {
      for (const b of this.boats) {
        const bob = Math.sin(b.phase) * 2.4 * this.d;
        const s = b.scale * this.d;
        c.save();
        c.translate(b.x, b.y + bob);
        c.scale(b.dir, 1);
        c.fillStyle = '#5C3A21';
        c.beginPath();
        c.moveTo(-16 * s, 0);
        c.lineTo(18 * s, 0);
        c.lineTo(12 * s, 7 * s);
        c.lineTo(-12 * s, 7 * s);
        c.closePath();
        c.fill();
        c.fillStyle = '#3E2723';
        c.fillRect(-1 * s, -32 * s, 2 * s, 32 * s);
        c.fillStyle = b.sailColor;
        c.beginPath();
        c.moveTo(1 * s, -30 * s);
        c.lineTo(16 * s, -4 * s);
        c.lineTo(1 * s, -4 * s);
        c.closePath();
        c.fill();
        c.beginPath();
        c.moveTo(-2 * s, -26 * s);
        c.lineTo(-12 * s, -5 * s);
        c.lineTo(-2 * s, -5 * s);
        c.closePath();
        c.fill();
        if (this.nightF > 0.3) {
          c.fillStyle = '#FDE047';
          c.beginPath(); c.arc(14 * s, -2 * s, 2.2 * s, 0, Math.PI * 2); c.fill();
        }
        c.restore();
      }
    }

    // Layered animated waves
    if (this.wavesOn) {
      for (let layer = 0; layer < 2; layer++) {
        c.strokeStyle = layer === 0 ? 'rgba(255,255,255,0.45)' : 'rgba(235,252,255,0.72)';
        c.lineWidth = (layer === 0 ? 3 : 4) * this.d;
        c.beginPath();
        const waveBase = this.h * (0.74 + layer * 0.03);
        for (let i = 0; i <= 26; i++) {
          const px = (i / 26) * this.w;
          const py = waveBase + Math.sin(this.t * (1.8 + layer * 0.6) + i * 0.55 + layer) * 5 * this.d;
          if (i === 0) c.moveTo(px, py);
          else c.lineTo(px, py);
        }
        c.stroke();
      }
    }
  }

  private drawGround(c: CanvasRenderingContext2D) {
    const dayTop: RGB = this.isBeach()
      ? { r: 248, g: 222, b: 162 }
      : this.sceneIdx === 3
        ? { r: 78, g: 138, b: 74 }
        : this.sceneIdx === 4
          ? { r: 122, g: 184, b: 82 }
          : { r: 188, g: 174, b: 152 };
    const dayBot: RGB = this.isBeach()
      ? { r: 228, g: 192, b: 124 }
      : this.sceneIdx === 3
        ? { r: 44, g: 88, b: 48 }
        : this.sceneIdx === 4
          ? { r: 78, g: 134, b: 56 }
          : { r: 134, g: 122, b: 108 };

    const gTop = lerpRGB(dayTop, { r: 48, g: 46, b: 56 }, this.nightF * 0.68);
    const gBot = lerpRGB(dayBot, { r: 28, g: 28, b: 36 }, this.nightF * 0.68);
    const gr = c.createLinearGradient(0, this.h * 0.72, 0, this.h);
    gr.addColorStop(0, rgbCss(gTop));
    gr.addColorStop(1, rgbCss(gBot));
    c.fillStyle = gr;
    c.beginPath();
    c.moveTo(0, this.h);
    for (let i = 0; i <= 26; i++) {
      const px = (i / 26) * this.w;
      c.lineTo(px, this.shoreYAt(px));
    }
    c.lineTo(this.w, this.h);
    c.closePath();
    c.fill();

    // Beach umbrella on main beach scene
    if (this.sceneIdx === 0) {
      const ux = this.w * 0.72;
      const uy = this.shoreYAt(ux) + 18 * this.d;
      c.strokeStyle = '#6D4C41';
      c.lineWidth = 3 * this.d;
      c.beginPath(); c.moveTo(ux, uy); c.lineTo(ux + 10 * this.d, uy - 54 * this.d); c.stroke();
      c.save();
      c.translate(ux + 10 * this.d, uy - 52 * this.d);
      c.rotate(0.18 + Math.sin(this.t * 1.4) * 0.03);
      c.fillStyle = '#EF4444';
      c.beginPath(); c.arc(0, 0, 32 * this.d, Math.PI, 0); c.fill();
      c.fillStyle = '#FFF8E1';
      c.beginPath(); c.moveTo(0, -32 * this.d); c.arc(0, 0, 32 * this.d, -Math.PI * 0.66, -Math.PI * 0.34); c.closePath(); c.fill();
      c.restore();
    }

    // Camping tent
    if (this.sceneIdx === 3) {
      const tx = this.w * 0.28;
      const ty = this.shoreYAt(tx) + 22 * this.d;
      c.fillStyle = this.nightF > 0.3 ? '#F59E0B' : '#EA580C';
      c.beginPath();
      c.moveTo(tx - 38 * this.d, ty);
      c.lineTo(tx, ty - 42 * this.d);
      c.lineTo(tx + 38 * this.d, ty);
      c.closePath();
      c.fill();
      c.fillStyle = this.nightF > 0.25 ? '#FEF08A' : '#451A03';
      c.beginPath();
      c.moveTo(tx - 10 * this.d, ty);
      c.lineTo(tx, ty - 28 * this.d);
      c.lineTo(tx + 12 * this.d, ty);
      c.closePath();
      c.fill();
    }
  }

  private drawPalmsAndSunflowers(c: CanvasRenderingContext2D) {
    // Palms
    for (const pm of this.palms) {
      const sway = Math.sin(this.t * 1.3 + pm.phase) * 8 * this.d + this.wind * 0.22;
      const topX = pm.x + pm.lean * pm.height + sway;
      const topY = pm.baseY - pm.height;
      c.strokeStyle = rgbCss(lerpRGB({ r: 122, g: 82, b: 52 }, { r: 44, g: 30, b: 26 }, this.nightF * 0.65));
      c.lineWidth = 10 * this.d;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(pm.x, pm.baseY);
      c.quadraticCurveTo(pm.x + pm.lean * pm.height * 0.45, pm.baseY - pm.height * 0.52, topX, topY);
      c.stroke();

      const leafCol = rgbCss(lerpRGB({ r: 74, g: 138, b: 84 }, { r: 24, g: 52, b: 38 }, this.nightF * 0.68));
      c.strokeStyle = leafCol;
      c.lineWidth = 6.2 * this.d;
      for (let f = 0; f < pm.fronds; f++) {
        const ang = (f / pm.fronds) * Math.PI * 2 + Math.sin(this.t * 1.8 + pm.phase + f) * 0.08;
        const fx = topX + Math.cos(ang) * 52 * this.d;
        const fy = topY + Math.sin(ang) * 26 * this.d + 22 * this.d;
        c.beginPath();
        c.moveTo(topX, topY);
        c.quadraticCurveTo((topX + fx) * 0.5, topY - 18 * this.d, fx, fy);
        c.stroke();
      }
    }

    // Sunflowers
    for (const sf of this.sunflowers) {
      c.save();
      c.translate(sf.x, sf.y);
      c.rotate(sf.swayA);
      c.strokeStyle = '#3F7D3C';
      c.lineWidth = 3.2 * this.d;
      c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -sf.stemH); c.stroke();
      c.fillStyle = '#FACC15';
      for (let p = 0; p < 10; p++) {
        const a = (p / 10) * Math.PI * 2;
        c.beginPath();
        c.ellipse(Math.cos(a) * sf.headR * 0.85, -sf.stemH + Math.sin(a) * sf.headR * 0.85, sf.headR * 0.45, sf.headR * 0.25, a, 0, Math.PI * 2);
        c.fill();
      }
      c.fillStyle = '#5C3A21';
      c.beginPath(); c.arc(0, -sf.stemH, sf.headR * 0.55, 0, Math.PI * 2); c.fill();
      c.restore();
    }
  }

  private drawCampfire(c: CanvasRenderingContext2D) {
    const fx = this.w * 0.5;
    const fy = this.shoreYAt(fx) + 22 * this.d;
    c.fillStyle = '#5D4037';
    c.save(); c.translate(fx, fy); c.rotate(0.28); c.fillRect(-16 * this.d, -3 * this.d, 32 * this.d, 6 * this.d); c.restore();
    c.save(); c.translate(fx, fy); c.rotate(-0.28); c.fillRect(-16 * this.d, -3 * this.d, 32 * this.d, 6 * this.d); c.restore();
    const flick = Math.sin(this.t * 14) * 3 * this.d;
    c.fillStyle = 'rgba(255,152,0,0.22)';
    c.beginPath(); c.arc(fx, fy - 8 * this.d, 38 * this.d + flick, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#FF7043';
    c.beginPath();
    c.moveTo(fx - 10 * this.d, fy);
    c.quadraticCurveTo(fx + flick * 0.5, fy - 28 * this.d, fx + 10 * this.d, fy);
    c.closePath(); c.fill();
    c.fillStyle = '#FFE082';
    c.beginPath();
    c.moveTo(fx - 5 * this.d, fy);
    c.quadraticCurveTo(fx - flick * 0.4, fy - 18 * this.d, fx + 5 * this.d, fy);
    c.closePath(); c.fill();
  }

  private drawSmoke(c: CanvasRenderingContext2D) {
    for (const sm of this.smokePuffs) {
      const a = sm.alpha * (1 - sm.life / sm.maxLife);
      c.fillStyle = `rgba(220,224,230,${a.toFixed(3)})`;
      c.beginPath(); c.arc(sm.x, sm.y, sm.r, 0, Math.PI * 2); c.fill();
    }
  }

  private drawShells(c: CanvasRenderingContext2D) {
    for (const sh of this.shells) {
      c.save();
      c.translate(sh.x, sh.y);
      c.rotate(sh.rot);
      const s = 8 * this.d * sh.scale;
      c.fillStyle = sh.color;
      if (sh.kind === 1) {
        // Starfish
        c.beginPath();
        for (let i = 0; i < 10; i++) {
          const r = i % 2 === 0 ? s : s * 0.42;
          const a = (i * Math.PI) / 5 - Math.PI / 2;
          if (i === 0) c.moveTo(Math.cos(a) * r, Math.sin(a) * r);
          else c.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        }
        c.closePath(); c.fill();
      } else {
        c.beginPath(); c.arc(0, 0, s * 0.85, Math.PI, 0); c.lineTo(0, s * 0.4); c.closePath(); c.fill();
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
    c.strokeStyle = col1; c.lineWidth = w1;
    c.beginPath(); c.moveTo(hx, hy); c.lineTo(kx, ky); c.stroke();
    c.strokeStyle = col2; c.lineWidth = w2;
    c.beginPath(); c.moveTo(kx, ky); c.lineTo(fx, fy); c.stroke();
    if (pawCol && pawR > 0) {
      c.fillStyle = pawCol;
      c.beginPath(); c.ellipse(fx + pawR * 0.35, fy, pawR * 1.2, pawR * 0.72, 0, 0, Math.PI * 2); c.fill();
    }
  }

  private drawDolphins(c: CanvasRenderingContext2D) {
    for (const dl of this.dolphins) {
      const s = this.d * 1.05;
      const tailFlex = Math.sin(this.t * 10 + dl.x * 0.05) * 0.28;
      c.save();
      c.translate(dl.x, dl.y);
      c.scale(dl.dir * dl.scale, dl.scale);
      c.rotate(dl.rot);

      // Articulated tail peduncle & flexing horizontal flukes
      c.save();
      c.translate(-17 * s, 0.5 * s);
      c.rotate(tailFlex);
      c.fillStyle = '#3B5C78';
      c.beginPath();
      c.moveTo(2 * s, -4.5 * s); c.lineTo(-10 * s, -2 * s); c.lineTo(-10 * s, 2 * s); c.lineTo(2 * s, 4.5 * s); c.closePath(); c.fill();
      c.translate(-10 * s, 0);
      c.rotate(tailFlex * 0.8);
      c.fillStyle = '#2B465E';
      c.beginPath();
      c.moveTo(2 * s, 0);
      c.quadraticCurveTo(-8 * s, -10.5 * s, -10 * s, -9 * s);
      c.quadraticCurveTo(-5 * s, -1 * s, -4 * s, 0);
      c.quadraticCurveTo(-5 * s, 1 * s, -10 * s, 9 * s);
      c.quadraticCurveTo(-8 * s, 10.5 * s, 2 * s, 0);
      c.fill();
      c.restore();

      // Hydrodynamic body & bottlenose rostrum
      c.fillStyle = '#476A8A';
      c.beginPath();
      c.moveTo(24 * s, 1.8 * s);
      c.quadraticCurveTo(18 * s, -1.5 * s, 14 * s, -5 * s);
      c.quadraticCurveTo(2 * s, -11.5 * s, -17 * s, -4 * s);
      c.quadraticCurveTo(-17 * s, 4 * s, -6 * s, 6.8 * s);
      c.quadraticCurveTo(10 * s, 8.2 * s, 19 * s, 3.8 * s);
      c.quadraticCurveTo(22.5 * s, 3.5 * s, 24 * s, 1.8 * s);
      c.fill();
      // Cream-silver belly
      c.fillStyle = '#DCE6F0';
      c.beginPath(); c.ellipse(2 * s, 4 * s, 14 * s, 3.2 * s, -0.05, 0, Math.PI * 2); c.fill();
      // Wet dorsal highlight
      c.strokeStyle = 'rgba(255,255,255,0.42)'; c.lineWidth = 1.6 * s;
      c.beginPath(); c.moveTo(-10 * s, -5.5 * s); c.quadraticCurveTo(2 * s, -8.5 * s, 11 * s, -5 * s); c.stroke();
      // Falcate dorsal fin & curved pectoral flipper
      c.fillStyle = '#334E68';
      c.beginPath(); c.moveTo(-5 * s, -7 * s); c.quadraticCurveTo(-8 * s, -17 * s, -12 * s, -15 * s); c.quadraticCurveTo(-7 * s, -10 * s, 3 * s, -7 * s); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(5 * s, 4 * s); c.quadraticCurveTo(-1 * s, 12.5 * s, -5 * s, 11 * s); c.quadraticCurveTo(-1 * s, 6.5 * s, 1 * s, 3 * s); c.closePath(); c.fill();
      // Eye & smile line
      c.fillStyle = '#0F172A'; c.beginPath(); c.arc(14 * s, -0.8 * s, 1.2 * s, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(13.7 * s, -1.2 * s, 0.35 * s, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#1E293B'; c.lineWidth = 0.8 * s; c.beginPath(); c.moveTo(16.5 * s, 2.2 * s); c.quadraticCurveTo(20 * s, 2.6 * s, 23 * s, 1.8 * s); c.stroke();
      c.restore();
    }
  }

  private drawChars(c: CanvasRenderingContext2D) {
    for (const ch of this.chars) {
      const s = ch.size * this.d * 1.08;
      const gy = ch.groundY - ch.jumpY;
      const walking = (ch.mode === 0 || ch.mode === 1) && (ch.pauseTimer ?? 0) <= 0 && Math.abs(ch.targetX - ch.x) > 10 * this.d;
      const ph = ch.phase * 1.15;
      const breath = Math.sin(this.t * 2.2 + ch.size * 6) * 0.45 * s;
      const bob = walking ? Math.abs(Math.sin(ph)) * 1.9 * s : breath * 0.5;
      const air = ch.jumpY > 1 * this.d;
      const lean = walking ? 0.07 : ch.mode === 2 ? 0.14 : 0.02;

      if (ch.mode === 2) {
        c.fillStyle = '#DFBA78';
        c.fillRect(ch.x + ch.dir * 20 * s, ch.groundY - 12 * s, 20 * s, 14 * s);
        c.fillRect(ch.x + ch.dir * 22 * s, ch.groundY - 22 * s, 6 * s, 10 * s);
        c.fillRect(ch.x + ch.dir * 32 * s, ch.groundY - 22 * s, 6 * s, 10 * s);
        c.strokeStyle = '#6D4C41'; c.lineWidth = 1.6 * s;
        c.beginPath(); c.moveTo(ch.x + ch.dir * 30 * s, ch.groundY - 12 * s); c.lineTo(ch.x + ch.dir * 30 * s, ch.groundY - 30 * s); c.stroke();
        c.fillStyle = '#EF4444';
        c.beginPath(); c.moveTo(ch.x + ch.dir * 30 * s, ch.groundY - 30 * s); c.lineTo(ch.x + ch.dir * 39 * s, ch.groundY - 26 * s); c.lineTo(ch.x + ch.dir * 30 * s, ch.groundY - 22 * s); c.fill();
      }
      const shS = clamp(1 - ch.jumpY / (160 * this.d), 0.35, 1);
      c.fillStyle = `rgba(0,0,0,${(0.2 * shS).toFixed(3)})`;
      c.beginPath(); c.ellipse(ch.x, ch.groundY + 3 * s, 11.5 * s * shS, 3.2 * s * shS, 0, 0, Math.PI * 2); c.fill();

      c.save();
      c.translate(ch.x, gy - bob);
      c.scale(ch.dir, 1);

      // Articulated 2-segment legs with walking stride & flip-flop sandals
      const legA = air ? 0.35 : (walking ? Math.sin(ph) * 0.42 : 0.05);
      const bend1 = air ? -0.45 : (walking ? Math.max(0, -Math.cos(ph)) * 0.52 : 0.05);
      const bend2 = air ? -0.45 : (walking ? Math.max(0, Math.cos(ph)) * 0.52 : 0.05);
      this.drawLimb2(c, -2 * s, -16 * s, -legA, 8.6 * s, -bend2, 8.2 * s, 4.3 * s, 3.5 * s, 'rgba(0,0,0,0.16)', ch.skin, '#6B4423', 2.6 * s);
      this.drawLimb2(c, 2 * s, -16 * s, legA, 8.6 * s, -bend1, 8.2 * s, 4.6 * s, 3.7 * s, ch.skin, ch.skin, '#8D5B34', 2.8 * s);

      // Torso group with gentle lean
      c.save();
      c.translate(0, -16 * s);
      c.rotate(lean);

      // Back swinging arm (shaded)
      const backArm = ch.mode === 1 ? -0.5 + Math.sin(this.t * 3.8 + ph * 0.4) * 0.22 : (walking ? legA * 0.65 : -0.14 + Math.sin(this.t * 1.8 + ch.size * 5) * 0.06);
      this.drawLimb2(c, -2.5 * s, -12.5 * s, backArm, 6.8 * s, 0.36, 6.2 * s, 3.4 * s, 2.7 * s, 'rgba(0,0,0,0.18)', ch.skin, ch.skin, 1.8 * s);

      // Contoured summer shirt/swimsuit + beach shorts hem & side shading
      c.fillStyle = ch.outfit;
      c.beginPath();
      c.moveTo(-6.8 * s, -13.5 * s);
      c.quadraticCurveTo(0, -15.2 * s, 6.8 * s, -13.5 * s);
      c.lineTo(6.3 * s, 1.2 * s);
      c.quadraticCurveTo(0, 2.6 * s, -6.3 * s, 1.2 * s);
      c.closePath();
      c.fill();
      c.fillStyle = 'rgba(0,0,0,0.12)';
      c.beginPath();
      c.moveTo(-6.8 * s, -13.5 * s); c.lineTo(-1.2 * s, -14 * s); c.lineTo(-1.2 * s, 1.8 * s); c.lineTo(-6.3 * s, 1.2 * s); c.closePath(); c.fill();
      // Crisp summer stripe & shorts trim
      c.fillStyle = 'rgba(255,255,255,0.28)';
      c.fillRect(-6.4 * s, -5.2 * s, 12.8 * s, 1.9 * s);
      c.fillStyle = '#1E293B';
      c.fillRect(-6.3 * s, -0.5 * s, 12.6 * s, 2.6 * s);

      // Neck with chin shadow
      c.fillStyle = ch.skin; c.fillRect(-2.1 * s, -18.2 * s, 4.2 * s, 4.9 * s);
      c.fillStyle = 'rgba(0,0,0,0.16)'; c.fillRect(-2.1 * s, -18.2 * s, 4.2 * s, 1.4 * s);

      // Sculpted profile head
      c.save();
      c.translate(0.3 * s, -22.8 * s);
      c.rotate(ch.lookTilt ?? 0);

      // Back hair volume
      c.fillStyle = '#3B2314';
      c.beginPath(); c.ellipse(-3.6 * s, 0.8 * s, 4.5 * s, 5.8 * s, 0.12, 0, Math.PI * 2); c.fill();

      // Face contour with sculpted nose tip & chin
      c.fillStyle = ch.skin;
      c.beginPath();
      c.arc(0, -0.5 * s, 7.0 * s, Math.PI * 0.8, Math.PI * 2.02);
      c.lineTo(7.2 * s, 0.3 * s);
      c.lineTo(8.3 * s, 1.4 * s);
      c.lineTo(7.0 * s, 2.1 * s);
      c.quadraticCurveTo(6.3 * s, 5.4 * s, 2.0 * s, 6.2 * s);
      c.quadraticCurveTo(-4.0 * s, 6.0 * s, -6.0 * s, 1.4 * s);
      c.closePath();
      c.fill();

      // Ear + subtle smile
      c.beginPath(); c.ellipse(-5.4 * s, 0.8 * s, 1.4 * s, 2.0 * s, -0.1, 0, Math.PI * 2); c.fill();
      c.strokeStyle = 'rgba(120, 50, 35, 0.48)'; c.lineWidth = 0.85 * s; c.lineCap = 'round';
      c.beginPath(); c.moveTo(4.0 * s, 3.8 * s); c.quadraticCurveTo(5.4 * s, 4.3 * s, 6.4 * s, 3.5 * s); c.stroke();

      // Sleek sunglasses with temple arm & reflection
      c.strokeStyle = '#0F172A'; c.lineWidth = 1.1 * s;
      c.beginPath(); c.moveTo(-4.2 * s, -0.8 * s); c.lineTo(0.8 * s, -0.9 * s); c.stroke();
      c.fillStyle = '#0F172A';
      c.beginPath(); c.roundRect(0.6 * s, -2.5 * s, 6.6 * s, 3.1 * s, 1.2 * s); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.52)';
      c.fillRect(1.6 * s, -1.9 * s, 1.8 * s, 1.1 * s);

      // Soft curved sun hat ribbon hanging naturally downward
      const ribSway = Math.sin(this.t * 4.2 + ch.size * 9) * 2.0 * s - this.wind * 0.04 * s;
      c.strokeStyle = ch.outfit; c.lineWidth = 2.0 * s; c.lineCap = 'round';
      c.beginPath();
      c.moveTo(-6.4 * s, -4.4 * s);
      c.quadraticCurveTo(-9.8 * s + ribSway * 0.4, -1.0 * s, -10.8 * s + ribSway, 4.2 * s);
      c.stroke();

      // Sun hat with shaded underside brim
      c.fillStyle = 'rgba(0,0,0,0.18)';
      c.beginPath(); c.ellipse(0, -3.9 * s, 13.0 * s, 3.0 * s, -0.05, 0, Math.PI * 2); c.fill();
      c.fillStyle = ch.hatColor;
      c.beginPath(); c.ellipse(0, -4.5 * s, 13.2 * s, 3.0 * s, -0.05, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.arc(0, -4.5 * s, 7.2 * s, Math.PI, 0); c.fill();
      c.fillStyle = ch.outfit; c.fillRect(-7.0 * s, -6.2 * s, 14 * s, 1.8 * s);
      c.restore(); // end head

      // Mode-specific articulated front arm
      if (ch.mode === 1) {
        const wave = Math.sin(this.t * 4.4 + ph * 0.4) * 0.3;
        this.drawLimb2(c, 2.4 * s, -12 * s, 0.85 + wave, 6.8 * s, 0.78, 6.2 * s, 3.6 * s, 2.9 * s, ch.skin, ch.skin, ch.skin, 1.9 * s);
      } else if (ch.mode === 2) {
        const scoop = Math.sin(this.t * 3.8 + ph * 0.5) * 0.25;
        this.drawLimb2(c, 2.4 * s, -12 * s, 0.45 + scoop, 6.8 * s, 0.5, 6.2 * s, 3.6 * s, 2.9 * s, ch.skin, ch.skin, ch.skin, 1.9 * s);
        c.fillStyle = '#F59E0B'; c.fillRect(10 * s, -3 * s + scoop * 5 * s, 4 * s, 6 * s);
      } else {
        this.drawLimb2(c, 2.4 * s, -12 * s, walking ? -legA * 0.65 : 0.16 + Math.sin(this.t * 1.6 + ch.size * 6) * 0.06, 6.8 * s, 0.4, 6.2 * s, 3.6 * s, 2.9 * s, ch.skin, ch.skin, ch.skin, 1.9 * s);
      }
      c.restore(); // end torso
      c.restore();
    }
  }

  private drawBeachBall(c: CanvasRenderingContext2D) {
    if (!this.ball.active) return;
    c.save();
    c.translate(this.ball.x, this.ball.y);
    c.rotate(this.ball.rot);
    const cols = ['#EF4444', '#FFFFFF', '#38BDF8', '#FACC15'];
    for (let i = 0; i < 4; i++) {
      c.fillStyle = cols[i];
      c.beginPath();
      c.moveTo(0, 0);
      c.arc(0, 0, this.ball.r, (i * Math.PI) / 2, ((i + 1) * Math.PI) / 2);
      c.closePath();
      c.fill();
    }
    c.fillStyle = '#FFFFFF';
    c.beginPath(); c.arc(0, 0, this.ball.r * 0.25, 0, Math.PI * 2); c.fill();
    c.restore();
  }

  private drawCrabs(c: CanvasRenderingContext2D) {
    for (const cr of this.crabs) {
      const s = cr.size * this.d * 1.08;
      const cy = cr.groundY - cr.jumpY;
      const shS = clamp(1 - cr.jumpY / (200 * this.d), 0.35, 1);
      c.fillStyle = `rgba(0,0,0,${(0.24 * shS).toFixed(3)})`;
      c.beginPath(); c.ellipse(cr.x, cr.groundY + 3 * s, 14.5 * s * shS, 4 * s * shS, 0, 0, Math.PI * 2); c.fill();

      c.save();
      c.translate(cr.x, cy);
      if (cr.state === 'drag') c.rotate(Math.sin(this.t * 16) * 0.14);

      // 6 articulated 2-jointed walking legs with alternating wave gait!
      const walking = cr.state === 'walk' || cr.state === 'drag';
      const rate = cr.state === 'drag' ? this.t * 22 : cr.phase * 1.6;
      for (const side of [-1, 1]) {
        for (let li = 0; li < 3; li++) {
          const swing = walking ? Math.sin(rate + li * 1.4 + (side < 0 ? 0.8 : 0)) * (cr.state === 'drag' ? 0.45 : 0.28) : 0;
          const bx = side * (7.5 - li * 0.8) * s;
          const by = (-5.5 + li * 2) * s;
          const kx = bx + side * (5.5 + li * 0.5) * s;
          const ky = by - (2.8 - li * 0.5) * s + swing * 4 * s;
          const fx = kx + side * 4.2 * s;
          const fy = by + (6.5 + li * 0.8) * s + swing * 5 * s;
          c.strokeStyle = cr.color; c.lineWidth = 2.1 * s; c.lineCap = 'round';
          c.beginPath(); c.moveTo(bx, by); c.lineTo(kx, ky); c.lineTo(fx, fy); c.stroke();
        }
      }

      // Hinged cheliped arms + opening/closing articulated pincers!
      const snapOpen = 0.25 + Math.abs(Math.sin(this.t * 12)) * cr.clawSnap * 0.72;
      for (const side of [-1, 1]) {
        const elbowX = side * 12.5 * s;
        const elbowY = -8.5 * s;
        const wristX = side * 13.5 * s;
        const wristY = -14.5 * s;
        c.strokeStyle = cr.color; c.lineWidth = 3 * s; c.lineCap = 'round';
        c.beginPath(); c.moveTo(side * 7 * s, -7 * s); c.lineTo(elbowX, elbowY); c.lineTo(wristX, wristY); c.stroke();
        c.save();
        c.translate(wristX, wristY);
        c.scale(side, 1);
        c.fillStyle = cr.accent;
        // Lower fixed claw
        c.beginPath(); c.arc(0, 0, 4.4 * s, 0.2, Math.PI + 0.3); c.lineTo(4.5 * s, -0.5 * s); c.closePath(); c.fill();
        // Upper hinged pincer jaw
        c.save();
        c.rotate(-snapOpen);
        c.beginPath(); c.arc(0, 0, 4.4 * s, Math.PI, Math.PI * 2); c.lineTo(-1 * s, -1 * s); c.closePath(); c.fill();
        c.restore();
        c.restore();
      }

      // Carapace with subtle ridges & highlight
      c.fillStyle = cr.color;
      c.beginPath(); c.ellipse(0, -7.2 * s, 11.8 * s, 7.8 * s, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.22)';
      c.beginPath(); c.ellipse(-2 * s, -10.5 * s, 6.2 * s, 2.5 * s, -0.1, 0, Math.PI * 2); c.fill();

      // Independent swaying eyestalks with glossy eyes
      const eyeSway = Math.sin(this.t * 3.5 + cr.phase) * 0.14;
      for (const side of [-1, 1]) {
        c.save();
        c.translate(side * 4 * s, -12 * s);
        c.rotate(side * 0.15 + eyeSway);
        c.strokeStyle = cr.color; c.lineWidth = 2 * s;
        c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -4.8 * s); c.stroke();
        c.fillStyle = '#0F172A'; c.beginPath(); c.arc(0, -5.2 * s, 1.9 * s, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(-0.5 * s, -5.8 * s, 0.55 * s, 0, Math.PI * 2); c.fill();
        c.restore();
      }
      c.restore();
    }
  }

  private drawSeagulls(c: CanvasRenderingContext2D) {
    const mantle = this.nightF > 0.5 ? '#94A3B8' : '#64748B';
    const white = this.nightF > 0.5 ? '#E2E8F0' : '#FFFFFF';
    for (const g of this.gulls) {
      const s = 1.05 * this.d * g.scale;
      const dir = g.vx >= 0 ? 1 : -1;
      const p1 = Math.sin(g.wingPhase);
      const p2 = Math.sin(g.wingPhase - 0.85);
      const wristY = -p1 * 10 * s;
      const tipY = wristY - p2 * 10.5 * s;

      c.save();
      c.translate(g.x, g.y);
      c.scale(dir, 1);

      // Far wing (behind body)
      c.fillStyle = mantle;
      c.beginPath(); c.moveTo(0, -1 * s); c.lineTo(-4 * s, wristY * 0.8 - 2 * s); c.lineTo(-12 * s, tipY * 0.72 - 1 * s); c.lineTo(-7 * s, 0); c.closePath(); c.fill();

      // Fanned white tail
      c.fillStyle = white;
      c.beginPath(); c.moveTo(-6 * s, 0); c.lineTo(-13 * s, -2.5 * s); c.lineTo(-13 * s, 2.5 * s); c.closePath(); c.fill();
      // White gull body & head
      c.beginPath(); c.ellipse(0, 0, 7.8 * s, 3.1 * s, 0, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.arc(7.5 * s, -1.5 * s, 2.6 * s, 0, Math.PI * 2); c.fill();
      // Yellow-orange beak
      c.fillStyle = '#F59E0B';
      c.beginPath(); c.moveTo(9.8 * s, -2.2 * s); c.lineTo(14 * s, -1 * s); c.lineTo(9.8 * s, -0.3 * s); c.closePath(); c.fill();

      // Iconic bent-wrist 2-segment gull wing with black wingtips
      c.fillStyle = mantle;
      c.beginPath(); c.moveTo(2.5 * s, -0.5 * s); c.lineTo(-2 * s, wristY - 2.5 * s); c.lineTo(-7 * s, wristY * 0.65 + 1.5 * s); c.lineTo(-4.5 * s, 1.8 * s); c.closePath(); c.fill();
      c.fillStyle = '#1E293B';
      c.beginPath(); c.moveTo(-2 * s, wristY - 2.5 * s); c.lineTo(-12.5 * s, tipY - 1.5 * s); c.lineTo(-15.5 * s, tipY + 1.8 * s); c.lineTo(-7 * s, wristY * 0.65 + 1.5 * s); c.closePath(); c.fill();
      c.restore();
    }
  }

  private drawDragonflies(c: CanvasRenderingContext2D) {
    for (const df of this.dragonflies) {
      const s = this.d * 1.08;
      const tailWave = Math.sin(this.t * 8 + df.wingPhase * 0.2) * 1.8 * s;
      c.save();
      c.translate(df.x, df.y);
      c.scale(df.dir, 1);

      // 4 independent veined translucent wings (fore/hind out of phase!)
      const w1 = Math.sin(df.wingPhase) * 3.2 * s;
      const w2 = Math.sin(df.wingPhase + 1.6) * 3.2 * s;
      c.fillStyle = 'rgba(235,252,255,0.68)';
      c.strokeStyle = 'rgba(186,230,253,0.72)'; c.lineWidth = 0.7 * s;
      c.beginPath(); c.ellipse(2.5 * s, -4.5 * s + w1, 7.6 * s, 2 * s, -0.22, 0, Math.PI * 2); c.fill(); c.stroke();
      c.beginPath(); c.ellipse(-1.5 * s, -3.8 * s + w2, 6.8 * s, 1.8 * s, 0.22, 0, Math.PI * 2); c.fill(); c.stroke();

      // Segmented iridescent abdomen swaying delicately
      c.strokeStyle = df.color; c.lineWidth = 2.2 * s; c.lineCap = 'round';
      c.beginPath(); c.moveTo(2 * s, 0); c.quadraticCurveTo(-5 * s, tailWave * 0.6, -13 * s, tailWave); c.stroke();
      // Rounded thorax & large compound eyes
      c.fillStyle = df.color; c.beginPath(); c.ellipse(3.8 * s, 0, 3.2 * s, 2.2 * s, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#0F172A'; c.beginPath(); c.arc(7.6 * s, -0.5 * s, 1.6 * s, 0, Math.PI * 2); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.55)'; c.beginPath(); c.arc(7.3 * s, -1 * s, 0.5 * s, 0, Math.PI * 2); c.fill();
      c.restore();
    }
  }

  private drawFireflies(c: CanvasRenderingContext2D) {
    const vis = Math.max(this.nightF, this.duskF * 0.65);
    for (const ff of this.fireflies) {
      const glow = 0.35 + 0.65 * Math.max(0, Math.sin(ff.phase));
      const a = vis * glow;
      c.fillStyle = `rgba(255,244,120,${(a * 0.26).toFixed(3)})`;
      c.beginPath(); c.arc(ff.x, ff.y, ff.r * 3.6, 0, Math.PI * 2); c.fill();
      c.fillStyle = `rgba(255,252,188,${a.toFixed(3)})`;
      c.beginPath(); c.arc(ff.x, ff.y, ff.r, 0, Math.PI * 2); c.fill();
    }
  }

  private drawLanterns(c: CanvasRenderingContext2D) {
    for (const ln of this.lanterns) {
      const fade = clamp(1 - ln.life / ln.maxLife, 0, 1);
      const s = 12 * this.d * ln.scale;
      c.fillStyle = `rgba(255,196,86,${(fade * 0.24).toFixed(3)})`;
      c.beginPath(); c.arc(ln.x, ln.y, s * 2.1, 0, Math.PI * 2); c.fill();
      c.fillStyle = ln.color;
      c.globalAlpha = fade * 0.92;
      c.beginPath(); c.roundRect(ln.x - s * 0.62, ln.y - s * 0.85, s * 1.24, s * 1.5, 4 * this.d); c.fill();
      c.fillStyle = '#FFF9C4';
      c.beginPath(); c.arc(ln.x, ln.y + s * 0.1, s * 0.35, 0, Math.PI * 2); c.fill();
      c.globalAlpha = 1;
    }
  }

  private drawRocketsAndSparks(c: CanvasRenderingContext2D) {
    for (const rk of this.rockets) {
      c.fillStyle = rk.color;
      c.beginPath(); c.arc(rk.x, rk.y, 2.8 * this.d, 0, Math.PI * 2); c.fill();
    }
    for (const sk of this.sparks) {
      const a = clamp(1 - sk.life / sk.maxLife, 0, 1);
      c.globalAlpha = a;
      c.fillStyle = sk.color;
      c.beginPath(); c.arc(sk.x, sk.y, sk.size * (0.5 + a * 0.5), 0, Math.PI * 2); c.fill();
    }
    c.globalAlpha = 1;
  }

  private drawRain(c: CanvasRenderingContext2D) {
    c.strokeStyle = 'rgba(206,232,255,0.52)';
    c.lineWidth = 1.4 * this.d;
    const dx = this.wind * 0.14;
    for (const rd of this.rainDrops) {
      c.beginPath(); c.moveTo(rd.x, rd.y); c.lineTo(rd.x + dx, rd.y + rd.len); c.stroke();
    }
  }

  private drawTopFrame(c: CanvasRenderingContext2D) {
    const sway = Math.sin(this.t * 1.5) * 6 * this.d + this.wind * 0.22;
    if (this.frameStyle === 2) {
      // Festive café string lights
      c.strokeStyle = 'rgba(40,34,30,0.75)';
      c.lineWidth = 2 * this.d;
      c.beginPath();
      c.moveTo(-10, 12 * this.d);
      c.quadraticCurveTo(this.w * 0.5 + sway * 0.4, 58 * this.d, this.w + 10, 12 * this.d);
      c.stroke();
      const bulbCount = 9;
      for (let i = 1; i <= bulbCount; i++) {
        const q = i / (bulbCount + 1);
        const bx = q * this.w;
        const by = (1 - q) * (1 - q) * 12 * this.d + 2 * (1 - q) * q * 58 * this.d + q * q * 12 * this.d;
        const glow = 0.72 + 0.28 * Math.sin(this.t * 2.4 + i);
        c.fillStyle = `rgba(255,224,115,${(glow * 0.34).toFixed(3)})`;
        c.beginPath(); c.arc(bx, by + 6 * this.d, 13 * this.d, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#FFF3B0';
        c.beginPath(); c.arc(bx, by + 6 * this.d, 4.4 * this.d, 0, Math.PI * 2); c.fill();
      }
    } else {
      // Tropical palm fronds / hibiscus corners
      const leafCol = this.nightF > 0.5 ? '#1B4332' : '#2D6A4F';
      c.strokeStyle = leafCol;
      c.lineWidth = 6 * this.d;
      c.lineCap = 'round';
      for (const side of [-1, 1]) {
        const ox = side < 0 ? 0 : this.w;
        for (let f = 0; f < 3; f++) {
          const ex = ox - side * (78 + f * 32) * this.d + sway;
          const ey = (36 + f * 24) * this.d;
          c.beginPath();
          c.moveTo(ox, -6 * this.d);
          c.quadraticCurveTo(ox - side * 42 * this.d, ey * 0.45, ex, ey);
          c.stroke();
          if (this.frameStyle === 1 && f === 1) {
            c.fillStyle = '#FB7185';
            c.beginPath(); c.arc(ox - side * 48 * this.d + sway * 0.5, 28 * this.d, 8 * this.d, 0, Math.PI * 2); c.fill();
            c.fillStyle = '#FDE047';
            c.beginPath(); c.arc(ox - side * 48 * this.d + sway * 0.5, 28 * this.d, 3 * this.d, 0, Math.PI * 2); c.fill();
          }
        }
      }
    }
  }

  private drawRipples(c: CanvasRenderingContext2D) {
    c.lineWidth = 1.6 * this.d;
    for (const rp of this.ripples) {
      c.strokeStyle = `rgba(235,250,255,${rp.alpha.toFixed(3)})`;
      c.beginPath();
      c.ellipse(rp.x, rp.y, rp.r, rp.r * 0.42, 0, 0, Math.PI * 2);
      c.stroke();
    }
  }

  private drawNotePops(c: CanvasRenderingContext2D) {
    c.textAlign = 'center';
    for (const np of this.notePops) {
      const a = clamp(1 - np.life / np.maxLife, 0, 1);
      c.globalAlpha = a;
      c.font = `${Math.round(np.size)}px sans-serif`;
      c.fillStyle = np.color;
      c.fillText(np.text, np.x, np.y);
    }
    c.globalAlpha = 1;
  }
}
