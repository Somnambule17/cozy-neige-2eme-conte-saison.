import { CozySettings } from '../types/cozy';
import {
  drawRigBirdBlue,
  drawRigBirdRobin,
  drawRigDuckling,
  drawRigDuckMom,
  drawRigFrog,
  drawRigGardenerMan,
  drawRigGardenerWoman,
  drawRigRabbit,
} from './SpriteRig';

interface SpringPetal {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rot: number;
  vrot: number;
  flip: number;
  vflip: number;
  swayPhase: number;
  swayFreq: number;
  color: string;
  kind: number; // 0=sakura, 1=round, 2=leaf, 3=tulip
  depth: number;
}

interface SpringGroundPetal {
  x: number;
  yOff: number;
  size: number;
  rot: number;
  color: string;
  life: number;
  maxLife: number;
}

interface SpringFlower {
  x: number;
  scale: number;
  targetScale: number;
  height: number;
  kind: number; // 0=tulip, 1=daisy, 2=poppy, 3=bluebell, 4=sakura cluster
  color: string;
  centerColor: string;
  swayPhase: number;
  growPop: number;
}

interface SpringCloud {
  x: number;
  y: number;
  scale: number;
  speed: number;
  seed: number;
}

interface SpringButterfly {
  x: number;
  y: number;
  vx: number;
  vy: number;
  wingPhase: number;
  wingSpeed: number;
  species: number; // 0=monarch, 1=azure, 2=sakura, 3=lemon, 4=swallowtail
  scale: number;
  perchTimer: number;
  targetX: number;
  targetY: number;
  changeTimer: number;
  fleeTimer: number;
}

interface SpringBee {
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  wingPhase: number;
  hoverTimer: number;
  dir: number;
  pollenAcc: number;
}

interface SpringLadybug {
  x: number;
  dir: number;
  speed: number;
  walkPhase: number;
  flyY: number;
  flyVy: number;
  flyTimer: number;
  size: number;
}

interface SpringBird {
  x: number;
  y: number;
  vx: number;
  vy: number;
  dir: number;
  species: number; // 0=merle, 1=robin, 2=blue tit, 3=swallow, 4=finch
  wingPhase: number;
  glideTimer: number;
  perchTimer: number;
  noteTimer: number;
  size: number;
  fleeBoost: number;
}

interface SpringRabbit {
  x: number;
  y: number;
  vx: number;
  vy: number;
  dir: number;
  coat: number; // 0=white, 1=ginger, 2=grey, 3=spotted
  state: 'idle' | 'hop' | 'sniff' | 'groom' | 'scurry';
  stateTimer: number;
  hopPhase: number;
  earTilt: number;
  jumpY: number;
  jumpVy: number;
  blinkTimer: number;
  dragging: boolean;
  dragOffX: number;
  dragOffY: number;
  size: number;
  crouchTimer?: number;
  recoverTimer?: number;
}

interface SpringGardener {
  x: number;
  targetX: number;
  dir: number;
  style: number; // 0=classic, 1=florist, 2=beekeeper, 3=walker
  mode: number; // 0=water, 1=plant, 2=net butterfly, 3=picnic
  phase: 0 | 1 | 2; // 0=enter, 1=work, 2=exit
  timer: number;
  workDur: number;
  stridePhase: number;
  actionProg: number;
  jumpY: number;
  jumpVy: number;
  spawnedItem: boolean;
  blinkTimer: number;
  size: number;
  walkSpeed?: number;
  pauseTimer?: number;
  lookTilt?: number;
}

interface SpringFrog {
  x: number;
  padIndex: number;
  targetPad: number;
  jumpProg: number;
  jumping: boolean;
  startX: number;
  waitTimer: number;
  croakTimer: number;
  blinkTimer: number;
  dir: number;
  size: number;
}

interface SpringDuckFamily {
  x: number;
  dir: number;
  speed: number;
  bobPhase: number;
  ducklings: number;
  wakeTimer: number;
  active: boolean;
  cooldown: number;
}

interface SpringDeadDuck {
  x: number;
  y: number;
  vy: number;
  dir: number;
  isMom: boolean;
  rot: number;
  rotV: number;
  floorY: number;
  landed: boolean;
  deadTimer: number;
}

interface SpringKite {
  anchorX: number;
  x: number;
  y: number;
  phase: number;
  colorA: string;
  colorB: string;
  tailColor: string;
  size: number;
}

interface SpringDandelion {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  swayPhase: number;
  size: number;
}

interface SpringRainDrop {
  x: number;
  y: number;
  len: number;
  speed: number;
  alpha: number;
}

interface SpringDewDrop {
  vineIdx: number;
  x: number;
  y: number;
  vy: number;
  r: number;
  state: 'grow' | 'fall';
  grow: number;
}

interface SpringRipple {
  x: number;
  y: number;
  r: number;
  maxR: number;
  life: number;
  maxLife: number;
  color: string;
}

interface SpringBubble {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  phase: number;
  hue: number;
}

interface SpringPopup {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  kind: 'sparkle' | 'heart' | 'note' | 'petal' | 'feather' | 'drop';
  color: string;
  size: number;
  rot: number;
}

interface SpringVine {
  xRatio: number;
  lenRatio: number;
  swayPhase: number;
  bloomCount: number;
  branchSeed: number;
}

interface LilyPad {
  xRatio: number;
  yOff: number;
  r: number;
  hasLotus: boolean;
  rot: number;
}

interface SpringFirefly {
  x: number;
  y: number;
  phase: number;
  speed: number;
  vx: number;
  vy: number;
}

const RABBIT_COATS = [
  { body: '#F9F6F0', shade: '#DED6C9', earInner: '#F4B6C2', nose: '#E88B9C', eye: '#3B2F2F' },
  { body: '#D98A4E', shade: '#B56731', earInner: '#F2B8A2', nose: '#5C3028', eye: '#2A1B14' },
  { body: '#A8AEB8', shade: '#7E8694', earInner: '#E5B4C2', nose: '#6E4C54', eye: '#23262E' },
  { body: '#F5EFE6', shade: '#C9B8A3', earInner: '#F4B6C2', nose: '#D97B8D', eye: '#2E231E' },
];

const BUTTERFLY_SPECIES = [
  { outer: '#F97316', inner: '#FDBA74', rim: '#1F2937', spot: '#FFFFFF' }, // Monarch
  { outer: '#38BDF8', inner: '#BAE6FD', rim: '#1E3A8A', spot: '#F0F9FF' }, // Azure
  { outer: '#F472B6', inner: '#FBCFE8', rim: '#9D174D', spot: '#FFF1F2' }, // Sakura
  { outer: '#FACC15', inner: '#FEF08A', rim: '#854D0E', spot: '#FEFCE8' }, // Lemon
  { outer: '#FBBF24', inner: '#FEF3C7', rim: '#1E293B', spot: '#38BDF8' }, // Swallowtail
];

const BIRD_SPECIES = [
  { body: '#27272A', wing: '#18181B', belly: '#3F3F46', beak: '#F59E0B' }, // Merle
  { body: '#57534E', wing: '#44403C', belly: '#EA580C', beak: '#292524' }, // Robin
  { body: '#2563EB', wing: '#1D4ED8', belly: '#FACC15', beak: '#1E293B' }, // Blue tit
  { body: '#1E3A8A', wing: '#172554', belly: '#F8FAFC', beak: '#334155' }, // Swallow
  { body: '#EC4899', wing: '#BE185D', belly: '#FCE7F3', beak: '#D97706' }, // Finch
];

const GARDENER_STYLES = [
  { hat: '#E8C589', band: '#2F855A', tunic: '#68D391', overalls: '#3B6EA5', skin: '#FAD7B8', boot: '#6B4226', hair: '#7C4D2B' },
  { hat: '#F6E05E', band: '#ED64A6', tunic: '#FBB6CE', overalls: '#D53F8C', skin: '#FDE2CC', boot: '#744210', hair: '#975A16' },
  { hat: '#F7FAFC', band: '#D69E2E', tunic: '#FEFCBF', overalls: '#B7791F', skin: '#F2C9A0', boot: '#4A3728', hair: '#4A2C2A' },
  { hat: '#D6BCFA', band: '#4FD1C5', tunic: '#B2F5EA', overalls: '#2C7A7B', skin: '#FBE0C8', boot: '#5A3E2B', hair: '#2D3748' },
];

const PETAL_PALETTES = [
  ['#FFD6E7', '#FFB7D5', '#FF94C2', '#FFF0F6'], // Sakura
  ['#FFB7D5', '#FEF08A', '#FDBA74', '#C4B5FD', '#FFFFFF'], // Mixed
  ['#FFFFFF', '#F8FAFC', '#FDE7F3', '#E2F5E9'], // White blossoms
  ['#86EFAC', '#A7F3D0', '#4ADE80', '#D9F99D'], // Linden leaves
  ['#FB7185', '#FBBF24', '#F472B6', '#C084FC'], // Tulips
];

export class SpringEngine {
  private w = 0;
  private h = 0;
  private d = 1;
  private t = 0;
  private settings: CozySettings | null = null;
  private batterySaver = false;
  private tiltRaw = 0;
  private tiltSmooth = 0;
  private gustBoost = 0;
  private gustTimer = 0;
  private hour = 11.5;
  private nightF = 0;
  private sunF = 1;
  private duskF = 0;

  private skyGrad: CanvasGradient | null = null;
  private skyGradKey = '';

  private bgImg: HTMLImageElement | null = null;
  private mowerBodyImg: HTMLImageElement | null = null;
  private mowerWheelRearImg: HTMLImageElement | null = null;
  private mowerWheelFrontImg: HTMLImageElement | null = null;
  private mowerGrassSprayImg: HTMLImageElement | null = null;
  private mowerSpritesStarted = false;

  // Hand-drawn Spring animal & character sprites
  private spRabbitImg: HTMLImageElement | null = null;
  private spFrogImg: HTMLImageElement | null = null;
  private spDuckMomImg: HTMLImageElement | null = null;
  private spDucklingImg: HTMLImageElement | null = null;
  private spGardenerManImg: HTMLImageElement | null = null;
  private spGardenerWomanImg: HTMLImageElement | null = null;
  private spBirdBlueImg: HTMLImageElement | null = null;
  private spBirdRobinImg: HTMLImageElement | null = null;

  private ensureMowerSprites() {
    if (this.mowerSpritesStarted || typeof Image === 'undefined') return;
    this.mowerSpritesStarted = true;
    const loadImg = (src: string, cb: (img: HTMLImageElement) => void) => {
      const img = new Image();
      img.onload = () => cb(img);
      img.src = src;
    };
    loadImg('/assets/mower_drawn/mower_body_drawn.png', (img) => (this.mowerBodyImg = img));
    loadImg('/assets/mower_drawn/mower_wheel_rear_drawn.png', (img) => (this.mowerWheelRearImg = img));
    loadImg('/assets/mower_drawn/mower_wheel_front_drawn.png', (img) => (this.mowerWheelFrontImg = img));
    loadImg('/assets/mower_drawn/mower_grass_spray_drawn.png', (img) => (this.mowerGrassSprayImg = img));
    loadImg('/assets/spring_drawn/rabbit.png', (img) => (this.spRabbitImg = img));
    loadImg('/assets/spring_drawn/frog.png', (img) => (this.spFrogImg = img));
    loadImg('/assets/spring_drawn/duck_mom.png', (img) => (this.spDuckMomImg = img));
    loadImg('/assets/spring_drawn/duckling.png', (img) => (this.spDucklingImg = img));
    loadImg('/assets/spring_drawn/gardener_man.png', (img) => (this.spGardenerManImg = img));
    loadImg('/assets/spring_drawn/gardener_woman.png', (img) => (this.spGardenerWomanImg = img));
    loadImg('/assets/spring_drawn/bird_blue.png', (img) => (this.spBirdBlueImg = img));
    loadImg('/assets/spring_drawn/bird_robin.png', (img) => (this.spBirdRobinImg = img));
  }

  private petals: SpringPetal[] = [];
  private groundPetals: SpringGroundPetal[] = [];
  private flowers: SpringFlower[] = [];
  private clouds: SpringCloud[] = [];
  private butterflies: SpringButterfly[] = [];
  private bees: SpringBee[] = [];
  private ladybugs: SpringLadybug[] = [];
  private birds: SpringBird[] = [];
  private rabbits: SpringRabbit[] = [];
  private gardeners: SpringGardener[] = [];
  private frogs: SpringFrog[] = [];
  private lilyPads: LilyPad[] = [];
  private duckFamily: SpringDuckFamily = {
    x: -80,
    dir: 1,
    speed: 36,
    bobPhase: 0,
    ducklings: 3,
    wakeTimer: 0,
    active: false,
    cooldown: 5,
  };
  private momDuckAlive = true;
  private ducklingAlive: boolean[] = [true, true, true];
  private deadDucks: SpringDeadDuck[] = [];
  private kites: SpringKite[] = [];
  private dandelions: SpringDandelion[] = [];
  private rainDrops: SpringRainDrop[] = [];
  private dewDrops: SpringDewDrop[] = [];
  private ripples: SpringRipple[] = [];
  private bubbles: SpringBubble[] = [];

  // Growing grass field (0 = freshly mowed, 1 = tall lush meadow)
  private grassHeights: number[] = Array.from({ length: 84 }, (_, i) => 0.42 + ((i * 37) % 100) / 260);
  // Ride-on classic red tractor lawn mower driven by a detailed gardener
  private mower = {
    active: false,
    x: -180,
    dir: 1,
    speedCurr: 0,
    wheelAngle: 0,
    cooldown: 1.5,
    smokeTimer: 0,
    smoothSlope: 0,
    prevSlope: 0,
    suspY: 0,
    suspVy: 0,
    seatBounceY: 0,
    seatBounceVy: 0,
    sprayAlpha: 0,
    sprayPhase: 0,
    basketFill: 0,
    clipSpawnAcc: 0,
    clippings: Array.from({ length: 18 }, () => ({
      p: -1,
      speed: 1.5,
      lane: 0,
      sprite: 0,
      scale: 1,
      spin: 0,
      phase: 0,
    })),
    smoke: [] as { x: number; y: number; vx: number; vy: number; r: number; life: number; maxLife: number; kind: number }[],
  };
  private popups: SpringPopup[] = [];
  private vines: SpringVine[] = [];
  private fireflies: SpringFirefly[] = [];
  private pollen: Array<{ x: number; y: number; r: number; speed: number; phase: number }> = [];

  private birdCooldown = 3.5;
  private gardenerCooldown = 8;
  private bubbleSpawnAcc = 0;
  private draggingRabbit: SpringRabbit | null = null;
  private dragStartX = 0;
  private dragStartY = 0;
  private dragMoved = false;

  public resize(width: number, height: number) {
    if (width <= 0 || height <= 0) return;
    const first = this.w === 0 || this.h === 0;
    this.w = width;
    this.h = height;
    this.d = Math.max(1.0, Math.min(2.1, Math.min(width, height) / 420));
    this.skyGrad = null;
    if (first || this.flowers.length === 0) {
      this.initWorld();
    } else {
      this.repositionWorld();
    }
  }

  public setBgImage(img: HTMLImageElement | null) {
    this.bgImg = img;
  }

  public setBatterySaver(active: boolean) {
    this.batterySaver = active;
  }

  public setDeviceTilt(raw: number) {
    this.tiltRaw = Math.max(-1, Math.min(1, raw));
  }

  public applySettings(next: CozySettings) {
    this.settings = next;
    if (this.w === 0 || this.h === 0) return;
    this.syncEntityCounts();
    this.updateTime();
  }

  public triggerGardeners() {
    if (!this.settings || !this.settings.spring_gardeners_on || this.w === 0) return;
    this.spawnGardenerVisit();
  }

  public triggerLawnMower() {
    if (this.w === 0) return;
    if (this.mower.active) return;
    this.mower.dir = Math.random() < 0.5 ? 1 : -1;
    this.mower.x = this.mower.dir > 0 ? -125 * this.d : this.w + 125 * this.d;
    this.mower.speedCurr = 0;
    this.mower.active = true;
    this.mower.cooldown = 18;
    this.mower.suspY = 0;
    this.mower.suspVy = 0;
    this.mower.seatBounceY = 0;
    this.mower.seatBounceVy = 0;
    this.mower.sprayAlpha = 0;
    this.mower.sprayPhase = 0;
    this.mower.basketFill = 0.25;
    this.mower.clipSpawnAcc = 0;
    for (const cl of this.mower.clippings) cl.p = -1;
    const initSlope = Math.atan2(
      this.groundYAt(this.mower.x + 28 * this.d) - this.groundYAt(this.mower.x - 28 * this.d),
      56 * this.d
    );
    this.mower.smoothSlope = initSlope;
    this.mower.prevSlope = initSlope;
  }

  public triggerButterflyBurst() {
    if (this.w === 0) return;
    const cx = this.w * 0.5;
    const cy = this.h * 0.45;
    for (let i = 0; i < 8; i++) {
      if (this.butterflies.length >= 26) break;
      const ang = (i / 8) * Math.PI * 2;
      this.butterflies.push({
        x: cx,
        y: cy,
        vx: Math.cos(ang) * 90 * this.d,
        vy: Math.sin(ang) * 65 * this.d - 20 * this.d,
        wingPhase: Math.random() * 6.28,
        wingSpeed: 12 + Math.random() * 6,
        species: Math.floor(Math.random() * BUTTERFLY_SPECIES.length),
        scale: (0.8 + Math.random() * 0.45) * this.d,
        perchTimer: 0,
        targetX: Math.random() * this.w,
        targetY: this.h * (0.2 + Math.random() * 0.55),
        changeTimer: 1.5 + Math.random() * 2,
        fleeTimer: 0.9,
      });
    }
    this.emitSparkles(cx, cy, 14, '#FBCFE8');
  }

  public triggerBirdFlock() {
    if (this.w === 0) return;
    const dir = Math.random() < 0.5 ? 1 : -1;
    const count = 4 + Math.floor(Math.random() * 3);
    for (let i = 0; i < count; i++) {
      this.spawnBird(dir, i * 28 * this.d);
    }
  }

  public triggerPetalGust() {
    this.gustBoost = 1;
    this.gustTimer = 3.2;
    const palette = PETAL_PALETTES[this.settings?.spring_petal_style ?? 0] ?? PETAL_PALETTES[0];
    for (let i = 0; i < 28; i++) {
      if (this.petals.length >= 190) break;
      this.petals.push(this.makePetal(palette, -20 * this.d + Math.random() * this.w * 0.4, Math.random() * this.h * 0.7));
    }
    this.emitSparkles(this.w * 0.5, this.h * 0.35, 16, '#FFD6E7');
  }

  private groundYAt(x: number): number {
    const base = this.h * 0.875;
    const wave =
      Math.sin((x / Math.max(1, this.w)) * Math.PI * 2 + 0.4) * 10 * this.d +
      Math.sin((x / Math.max(1, this.w)) * Math.PI * 4.2 + 1.8) * 4 * this.d;
    return base + wave;
  }

  private isWaterScene(): boolean {
    const sc = this.settings?.spring_scene ?? 0;
    return sc === 2 || sc === 4;
  }

  private waterTopY(): number {
    const sc = this.settings?.spring_scene ?? 0;
    return sc === 4 ? this.h * 0.72 : this.h * 0.80;
  }

  private initWorld() {
    this.flowers = [];
    const flowerCount = 14;
    for (let i = 0; i < flowerCount; i++) {
      const fx = this.w * (0.06 + (i / Math.max(1, flowerCount - 1)) * 0.88 + (Math.random() - 0.5) * 0.04);
      this.flowers.push(this.makeFlower(Math.max(16 * this.d, Math.min(this.w - 16 * this.d, fx)), 0.72 + Math.random() * 0.45));
    }

    this.clouds = [];
    for (let i = 0; i < 3; i++) {
      this.clouds.push({
        x: Math.random() * this.w,
        y: this.h * (0.08 + Math.random() * 0.20),
        scale: (0.72 + Math.random() * 0.65) * this.d,
        speed: (6 + Math.random() * 10) * this.d,
        seed: Math.random() * 10,
      });
    }

    this.vines = [];
    const vineCount = 5;
    for (let i = 0; i < vineCount; i++) {
      this.vines.push({
        xRatio: (i + 0.5) / vineCount + (Math.random() - 0.5) * 0.05,
        lenRatio: 0.09 + Math.random() * 0.09,
        swayPhase: Math.random() * 6.28,
        bloomCount: 2 + Math.floor(Math.random() * 3),
        branchSeed: Math.random() * 100,
      });
    }

    this.lilyPads = [
      { xRatio: 0.18, yOff: 0.08, r: 22, hasLotus: true, rot: 0.4 },
      { xRatio: 0.36, yOff: 0.14, r: 26, hasLotus: false, rot: 2.1 },
      { xRatio: 0.56, yOff: 0.09, r: 24, hasLotus: true, rot: 4.0 },
      { xRatio: 0.75, yOff: 0.15, r: 25, hasLotus: true, rot: 1.2 },
      { xRatio: 0.88, yOff: 0.11, r: 20, hasLotus: false, rot: 3.1 },
    ];

    this.frogs = [];
    for (let i = 0; i < 2; i++) {
      const pi = i === 0 ? 1 : 3;
      this.frogs.push({
        x: this.w * this.lilyPads[pi].xRatio,
        padIndex: pi,
        targetPad: pi,
        jumpProg: 0,
        jumping: false,
        startX: this.w * this.lilyPads[pi].xRatio,
        waitTimer: 1.5 + Math.random() * 3.5,
        croakTimer: 0,
        blinkTimer: Math.random() * 3.5,
        dir: i === 0 ? 1 : -1,
        size: (0.85 + Math.random() * 0.25) * this.d,
      });
    }

    this.kites = [
      {
        anchorX: this.w * 0.24,
        x: this.w * 0.32,
        y: this.h * 0.28,
        phase: 0.4,
        colorA: '#F43F5E',
        colorB: '#FDE047',
        tailColor: '#38BDF8',
        size: 1 * this.d,
      },
      {
        anchorX: this.w * 0.74,
        x: this.w * 0.66,
        y: this.h * 0.22,
        phase: 2.8,
        colorA: '#3B82F6',
        colorB: '#F9A8D4',
        tailColor: '#FDE047',
        size: 0.85 * this.d,
      },
    ];

    this.pollen = [];
    for (let i = 0; i < 36; i++) {
      this.pollen.push({
        x: Math.random() * this.w,
        y: Math.random() * this.h,
        r: (1.0 + Math.random() * 1.8) * this.d,
        speed: (8 + Math.random() * 14) * this.d,
        phase: Math.random() * 6.28,
      });
    }

    this.fireflies = [];
    for (let i = 0; i < 10; i++) {
      this.fireflies.push({
        x: Math.random() * this.w,
        y: this.h * (0.48 + Math.random() * 0.42),
        phase: Math.random() * 6.28,
        speed: 0.8 + Math.random() * 1.1,
        vx: (Math.random() - 0.5) * 16 * this.d,
        vy: (Math.random() - 0.5) * 12 * this.d,
      });
    }

    this.dandelions = [];
    for (let i = 0; i < 5; i++) {
      this.dandelions.push({
        x: Math.random() * this.w,
        y: Math.random() * this.h * 0.82,
        vx: (10 + Math.random() * 14) * this.d,
        vy: (-3 + Math.random() * 8) * this.d,
        rot: (Math.random() - 0.5) * 0.5,
        swayPhase: Math.random() * 6.28,
        size: (0.85 + Math.random() * 0.35) * this.d,
      });
    }

    this.ladybugs = [];
    for (let i = 0; i < 3; i++) {
      this.ladybugs.push({
        x: this.w * (0.15 + Math.random() * 0.7),
        dir: Math.random() < 0.5 ? 1 : -1,
        speed: (14 + Math.random() * 12) * this.d,
        walkPhase: Math.random() * 6.28,
        flyY: 0,
        flyVy: 0,
        flyTimer: 0,
        size: (0.85 + Math.random() * 0.3) * this.d,
      });
    }

    this.syncEntityCounts();
    this.spawnGardenerVisit();
  }

  private repositionWorld() {
    for (const f of this.flowers) {
      f.x = Math.max(12 * this.d, Math.min(this.w - 12 * this.d, f.x));
    }
    if (this.kites.length >= 2) {
      this.kites[0].anchorX = this.w * 0.24;
      this.kites[1].anchorX = this.w * 0.74;
    }
  }

  private makeFlower(x: number, targetScale: number): SpringFlower {
    const kind = Math.floor(Math.random() * 5);
    const palettes = [
      { c: '#F43F5E', m: '#FDE047' },
      { c: '#FFFFFF', m: '#FACC15' },
      { c: '#FB7185', m: '#3F2D21' },
      { c: '#60A5FA', m: '#DBEAFE' },
      { c: '#F9A8D4', m: '#FFF1F2' },
      { c: '#FBBF24', m: '#B45309' },
      { c: '#C084FC', m: '#FEF08A' },
    ];
    const p = palettes[Math.floor(Math.random() * palettes.length)];
    return {
      x,
      scale: targetScale,
      targetScale,
      height: (16 + Math.random() * 18) * this.d,
      kind,
      color: p.c,
      centerColor: p.m,
      swayPhase: Math.random() * 6.28,
      growPop: 0,
    };
  }

  private makePetal(palette: string[], x?: number, y?: number): SpringPetal {
    const style = this.settings?.spring_petal_style ?? 0;
    const sizePct = 0.5 + (this.settings?.spring_petal_size ?? 50) / 100;
    const depth = 0.55 + Math.random() * 0.7;
    return {
      x: x ?? Math.random() * this.w,
      y: y ?? -18 * this.d - Math.random() * this.h * 0.25,
      vx: (12 + Math.random() * 28) * this.d * depth,
      vy: (22 + Math.random() * 34) * this.d * depth,
      size: (4.2 + Math.random() * 3.8) * this.d * sizePct * depth,
      rot: Math.random() * 6.28,
      vrot: (Math.random() - 0.5) * 3.8,
      flip: Math.random() * 6.28,
      vflip: 1.8 + Math.random() * 2.6,
      swayPhase: Math.random() * 6.28,
      swayFreq: 1.2 + Math.random() * 1.4,
      color: palette[Math.floor(Math.random() * palette.length)],
      kind: style === 3 ? 2 : style === 4 ? 3 : style === 1 ? Math.floor(Math.random() * 3) : 0,
      depth,
    };
  }

  private syncEntityCounts() {
    const sp = this.settings;
    if (!sp || this.w === 0) return;

    // Rabbits
    const rTarget = sp.spring_rabbits_on ? sp.spring_rabbit_count : 0;
    while (this.rabbits.length < rTarget) {
      const coat = sp.spring_rabbit_style === 0 ? Math.floor(Math.random() * 4) : sp.spring_rabbit_style - 1;
      const rx = this.w * (0.18 + Math.random() * 0.64);
      this.rabbits.push({
        x: rx,
        y: this.groundYAt(rx),
        vx: 0,
        vy: 0,
        dir: Math.random() < 0.5 ? 1 : -1,
        coat,
        state: 'idle',
        stateTimer: 1 + Math.random() * 2.5,
        hopPhase: 0,
        earTilt: 0,
        jumpY: 0,
        jumpVy: 0,
        blinkTimer: Math.random() * 3.5,
        dragging: false,
        dragOffX: 0,
        dragOffY: 0,
        size: (0.85 + Math.random() * 0.25) * this.d,
      });
    }
    if (this.rabbits.length > rTarget) this.rabbits.length = rTarget;
    if (sp.spring_rabbit_style > 0) {
      for (const r of this.rabbits) r.coat = sp.spring_rabbit_style - 1;
    }

    // Butterflies
    const bTarget = sp.spring_butterflies_on
      ? this.batterySaver
        ? Math.max(2, Math.round(sp.spring_butterfly_count * 0.5))
        : sp.spring_butterfly_count
      : 0;
    while (this.butterflies.length < bTarget) {
      this.butterflies.push({
        x: Math.random() * this.w,
        y: this.h * (0.22 + Math.random() * 0.55),
        vx: 0,
        vy: 0,
        wingPhase: Math.random() * 6.28,
        wingSpeed: 10 + Math.random() * 6,
        species: Math.floor(Math.random() * BUTTERFLY_SPECIES.length),
        scale: (0.78 + Math.random() * 0.45) * this.d,
        perchTimer: 0,
        targetX: Math.random() * this.w,
        targetY: this.h * (0.22 + Math.random() * 0.55),
        changeTimer: 1 + Math.random() * 2.5,
        fleeTimer: 0,
      });
    }
    if (this.butterflies.length > bTarget) this.butterflies.length = bTarget;

    // Bees
    const beeTarget = sp.spring_bees_on ? sp.spring_bee_count : 0;
    while (this.bees.length < beeTarget) {
      this.bees.push({
        x: Math.random() * this.w,
        y: this.h * (0.55 + Math.random() * 0.3),
        targetX: Math.random() * this.w,
        targetY: this.h * 0.78,
        wingPhase: Math.random() * 6.28,
        hoverTimer: 0,
        dir: 1,
        pollenAcc: 0,
      });
    }
    if (this.bees.length > beeTarget) this.bees.length = beeTarget;

    // Petals
    const palette = PETAL_PALETTES[sp.spring_petal_style] ?? PETAL_PALETTES[0];
    const basePetals = Math.round(((sp.spring_petal_density ?? 28) / 100) * 62);
    const petalTarget = sp.spring_petals_on ? (this.batterySaver ? Math.round(basePetals * 0.45) : basePetals) : 0;
    while (this.petals.length < petalTarget) {
      this.petals.push(this.makePetal(palette, Math.random() * this.w, Math.random() * this.h));
    }
    if (this.petals.length > petalTarget) this.petals.length = petalTarget;
  }

  private spawnGardenerVisit() {
    if (!this.settings || this.gardeners.length > 0 || this.w === 0) return;
    const count = Math.max(1, Math.min(3, this.settings.spring_gardener_count));
    const prefMode = this.settings.spring_gardener_mode;
    const chosenMode = prefMode === 4 ? Math.floor(Math.random() * 4) : prefMode;
    for (let k = 0; k < count; k++) {
      const enterDir = k % 2 === 0 ? 1 : -1;
      const targetX =
        chosenMode === 3
          ? this.w * (0.44 + k * 0.08)
          : this.w * (0.22 + (k / Math.max(1, count)) * 0.56 + Math.random() * 0.12);
      this.gardeners.push({
        x: enterDir > 0 ? -42 * this.d - k * 48 * this.d : this.w + 42 * this.d + k * 48 * this.d,
        targetX: Math.max(36 * this.d, Math.min(this.w - 36 * this.d, targetX)),
        dir: enterDir,
        style: Math.floor(Math.random() * GARDENER_STYLES.length),
        mode: chosenMode,
        phase: 0,
        timer: 0,
        workDur: chosenMode === 3 ? 11 + Math.random() * 4 : 8.5 + Math.random() * 4,
        stridePhase: Math.random() * 6.28,
        actionProg: 0,
        jumpY: 0,
        jumpVy: 0,
        spawnedItem: false,
        blinkTimer: Math.random() * 3.5,
        size: (0.9 + Math.random() * 0.16) * this.d,
      });
    }
  }

  private spawnBird(forceDir?: number, xOffset = 0) {
    const dir = forceDir ?? (Math.random() < 0.5 ? 1 : -1);
    const startX = dir > 0 ? -40 * this.d - xOffset : this.w + 40 * this.d + xOffset;
    this.birds.push({
      x: startX,
      y: this.h * (0.14 + Math.random() * 0.34),
      vx: dir * (78 + Math.random() * 46) * this.d,
      vy: (Math.random() - 0.5) * 18 * this.d,
      dir,
      species: Math.floor(Math.random() * BIRD_SPECIES.length),
      wingPhase: Math.random() * 6.28,
      glideTimer: 1.5 + Math.random() * 2.5,
      perchTimer: 0,
      noteTimer: 0.8 + Math.random() * 2,
      size: (0.85 + Math.random() * 0.35) * this.d,
      fleeBoost: 0,
    });
  }

  private updateTime() {
    const sp = this.settings;
    if (!sp) return;
    if (sp.sim_hour > 0) {
      this.hour = sp.sim_hour - 1;
    } else if (sp.spring_night_on) {
      this.hour = 23.0;
    } else if (sp.spring_realtime_on || sp.cycle_on) {
      const now = new Date();
      this.hour = now.getHours() + now.getMinutes() / 60;
    } else {
      this.hour = 11.5;
    }
    // Smooth day/dusk/night curves
    const h = this.hour;
    if (h >= 7.5 && h <= 17.5) {
      this.nightF = 0;
      this.duskF = 0;
      this.sunF = 1;
    } else if (h > 17.5 && h < 20.5) {
      const p = (h - 17.5) / 3;
      this.duskF = Math.sin(p * Math.PI);
      this.nightF = p * p;
      this.sunF = 1 - p;
    } else if (h > 5 && h < 7.5) {
      const p = (h - 5) / 2.5;
      this.duskF = Math.sin(p * Math.PI) * 0.9;
      this.nightF = (1 - p) * (1 - p);
      this.sunF = p;
    } else {
      this.nightF = 1;
      this.duskF = 0;
      this.sunF = 0;
    }
  }

  private emitSparkles(x: number, y: number, count: number, color: string) {
    for (let i = 0; i < count; i++) {
      if (this.popups.length >= 90) this.popups.shift();
      const ang = Math.random() * Math.PI * 2;
      const spd = (24 + Math.random() * 58) * this.d;
      this.popups.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 22 * this.d,
        life: 0,
        maxLife: 0.65 + Math.random() * 0.45,
        kind: 'sparkle',
        color,
        size: (2.5 + Math.random() * 2.8) * this.d,
        rot: Math.random() * 6.28,
      });
    }
  }

  private emitPopup(x: number, y: number, kind: SpringPopup['kind'], color: string) {
    if (this.popups.length >= 90) this.popups.shift();
    this.popups.push({
      x,
      y,
      vx: (Math.random() - 0.5) * 26 * this.d,
      vy: -(34 + Math.random() * 24) * this.d,
      life: 0,
      maxLife: 1.15 + Math.random() * 0.45,
      kind,
      color,
      size: (kind === 'note' ? 11 : 7) * this.d,
      rot: (Math.random() - 0.5) * 0.4,
    });
  }

  private emitRipple(x: number, y: number, maxR = 26, color = 'rgba(255, 255, 255, 0.72)') {
    if (this.ripples.length >= 36) this.ripples.shift();
    this.ripples.push({
      x,
      y,
      r: 3 * this.d,
      maxR: maxR * this.d,
      life: 0,
      maxLife: 0.95,
      color,
    });
  }

  public pointerDown(x: number, y: number) {
    if (this.w === 0) return;
    this.dragStartX = x;
    this.dragStartY = y;
    this.dragMoved = false;

    // 0. Tap duck or duckling -> feather burst, flip upside down, drop to ground, vanish 2s later
    if (this.settings?.spring_ducks_on && this.duckFamily.active) {
      const df = this.duckFamily;
      const baseY = this.isWaterScene() ? this.waterTopY() + 24 * this.d : this.groundYAt(df.x) - 2 * this.d;
      const s = this.d * 0.98;
      const checkHit = (idx: number, isMom: boolean) => {
        const dx = isMom ? df.x : df.x - df.dir * (22 + idx * 14.5) * s;
        const dy = baseY + Math.sin(df.bobPhase - idx * 1.1) * (isMom ? 1.8 : 1.6) * s;
        const ds = isMom ? s : s * 0.58;
        const hitR = (isMom ? 26 : 19) * ds;
        if (Math.hypot(x - dx, y - (dy - 8 * ds)) < hitR) {
          if (isMom) this.momDuckAlive = false;
          else this.ducklingAlive[idx - 1] = false;

          const floorY = Math.min(this.h - 14 * this.d, Math.max(dy + 30 * this.d, this.groundYAt(dx) - 2 * this.d));
          this.deadDucks.push({
            x: dx,
            y: dy,
            vy: -95 * this.d,
            dir: df.dir,
            isMom,
            rot: 0,
            rotV: (df.dir >= 0 ? 1 : -1) * 8.5,
            floorY,
            landed: false,
            deadTimer: 0,
          });
          this.emitSparkles(dx, dy - 10 * ds, isMom ? 12 : 9, isMom ? '#F5F5F4' : '#FEF08A');
          this.emitSparkles(dx, dy - 8 * ds, 7, isMom ? '#7B5E42' : '#FACC15');
          if (this.isWaterScene()) {
            this.emitRipple(dx, dy + 2 * ds, 26, 'rgba(240, 252, 255, 0.72)');
          }
          // Check if entire family is gone -> respawn soon
          let anyAlive = this.momDuckAlive;
          for (let k = 1; k <= df.ducklings; k++) {
            if (this.ducklingAlive[k - 1]) anyAlive = true;
          }
          if (!anyAlive) {
            df.active = false;
            df.cooldown = 5.5;
          }
          return true;
        }
        return false;
      };
      if (this.momDuckAlive && checkHit(0, true)) return;
      for (let k = 1; k <= df.ducklings; k++) {
        if (this.ducklingAlive[k - 1] && checkHit(k, false)) return;
      }
    }

    // 1. Grab rabbit for interactive lift & drag
    for (const r of this.rabbits) {
      const ry = this.groundYAt(r.x) - r.jumpY - 14 * r.size;
      if (Math.hypot(x - r.x, y - ry) < 28 * r.size) {
        r.dragging = true;
        r.dragOffX = r.x - x;
        r.dragOffY = ry - y;
        r.jumpVy = 0;
        this.draggingRabbit = r;
        this.emitPopup(r.x, ry - 20 * r.size, 'heart', '#F472B6');
        return;
      }
    }

    // 2. Pop soap bubbles
    for (let i = this.bubbles.length - 1; i >= 0; i--) {
      const b = this.bubbles[i];
      if (Math.hypot(x - b.x, y - b.y) < b.r + 12 * this.d) {
        this.emitRipple(b.x, b.y, b.r * 1.9 / this.d, 'rgba(255, 255, 255, 0.85)');
        this.emitSparkles(b.x, b.y, 7, '#E0F2FE');
        this.bubbles.splice(i, 1);
        return;
      }
    }

    // 3. Tap gardener -> joyful hop + hearts
    for (const g of this.gardeners) {
      const gy = this.groundYAt(g.x) - g.jumpY - 22 * g.size;
      if (Math.hypot(x - g.x, y - gy) < 26 * g.size) {
        g.jumpVy = 190 * this.d;
        this.emitSparkles(g.x, gy - 12 * g.size, 8, '#FDE047');
        this.emitPopup(g.x, gy - 26 * g.size, 'heart', '#FB7185');
        return;
      }
    }

    // 4. Tap flying bird -> startled wingburst + feathers + notes
    for (const b of this.birds) {
      if (Math.hypot(x - b.x, y - b.y) < 26 * b.size) {
        b.fleeBoost = 1.6;
        b.perchTimer = 0;
        b.vy = -55 * this.d;
        this.emitPopup(b.x, b.y - 10 * this.d, 'note', '#FEF08A');
        for (let k = 0; k < 4; k++) {
          this.emitPopup(b.x, b.y, 'feather', '#FFFFFF');
        }
        return;
      }
    }

    // 5. Tap ladybug -> briefly flies up
    for (const l of this.ladybugs) {
      const ly = this.groundYAt(l.x) - l.flyY;
      if (Math.hypot(x - l.x, y - ly) < 20 * this.d) {
        l.flyTimer = 1.6;
        l.flyVy = 115 * this.d;
        this.emitSparkles(l.x, ly, 4, '#FCA5A5');
        return;
      }
    }

    // 6. Scatter dandelions & butterflies gently around touch
    for (const d of this.dandelions) {
      const dist = Math.hypot(x - d.x, y - d.y);
      if (dist < 95 * this.d) {
        const ang = Math.atan2(d.y - y, d.x - x);
        d.vx += Math.cos(ang) * 75 * this.d;
        d.vy += Math.sin(ang) * 55 * this.d - 22 * this.d;
      }
    }
    for (const bf of this.butterflies) {
      const dist = Math.hypot(x - bf.x, y - bf.y);
      if (dist < 85 * this.d) {
        bf.perchTimer = 0;
        bf.fleeTimer = 0.8;
        bf.targetX = bf.x + (bf.x >= x ? 1 : -1) * (80 + Math.random() * 80) * this.d;
        bf.targetY = Math.max(this.h * 0.14, bf.y - 40 * this.d);
      }
    }

    // 7. Interactive meadow: tap on grass to bloom a new flower!
    if (this.settings?.spring_flowers_interactive && y >= this.groundYAt(x) - 38 * this.d) {
      const nf = this.makeFlower(x, 0.88 + Math.random() * 0.45);
      nf.scale = 0.08;
      nf.growPop = 1;
      if (this.flowers.length >= 56) this.flowers.shift();
      this.flowers.push(nf);
      this.emitSparkles(x, this.groundYAt(x) - 8 * this.d, 8, nf.color);
      return;
    }

    // 8. Water ripple if tapping pond/stream, otherwise soft petal sparkle
    if (this.isWaterScene() && y >= this.waterTopY()) {
      this.emitRipple(x, y, 36, 'rgba(235, 250, 255, 0.82)');
    } else {
      this.emitSparkles(x, y, 6, '#FFD6E7');
    }
  }

  public pointerMove(x: number, y: number) {
    if (Math.hypot(x - this.dragStartX, y - this.dragStartY) > 6 * this.d) {
      this.dragMoved = true;
    }
    if (this.draggingRabbit) {
      const r = this.draggingRabbit;
      const nx = Math.max(20 * this.d, Math.min(this.w - 20 * this.d, x + r.dragOffX));
      const gy = this.groundYAt(nx);
      const lift = Math.max(0, gy - (y + r.dragOffY) - 14 * r.size);
      r.dir = nx > r.x + 0.5 ? 1 : nx < r.x - 0.5 ? -1 : r.dir;
      r.x = nx;
      r.jumpY = lift;
      r.earTilt = Math.sin(this.t * 18) * 0.35;
      return;
    }
    // Gentle breeze swirl on drag for petals & dandelion seeds
    if (this.dragMoved) {
      for (const p of this.petals) {
        const dx = p.x - x;
        const dy = p.y - y;
        if (dx * dx + dy * dy < 65 * 65 * this.d * this.d) {
          p.vx += Math.sign(dx || 1) * 14 * this.d;
          p.vy -= 8 * this.d;
        }
      }
    }
  }

  public pointerUp() {
    if (this.draggingRabbit) {
      this.draggingRabbit.dragging = false;
      this.draggingRabbit.jumpVy = 0;
      this.draggingRabbit = null;
    }
  }

  public step(dt: number) {
    const sp = this.settings;
    if (!sp || this.w === 0 || this.h === 0) return;
    this.t += dt;
    this.updateTime();

    // Smooth wind + tilt + gust
    this.tiltSmooth += (this.tiltRaw - this.tiltSmooth) * Math.min(1, dt * 4);
    if (this.gustTimer > 0) {
      this.gustTimer -= dt;
      this.gustBoost = Math.max(0, Math.min(1, this.gustTimer / 1.2));
    } else {
      this.gustBoost = 0;
    }
    const baseWind = (sp.spring_wind ?? 35) / 100;
    const windVel = (baseWind * 65 + this.gustBoost * 110 + this.tiltSmooth * 75) * this.d;
    const windWave = 0.72 + 0.28 * Math.sin(this.t * 1.15);
    const activeWind = windVel * windWave;

    // Clouds
    if (sp.spring_clouds_on) {
      for (const cl of this.clouds) {
        cl.x += (cl.speed + activeWind * 0.16) * dt;
        if (cl.x > this.w + 140 * cl.scale) {
          cl.x = -140 * cl.scale;
          cl.y = this.h * (0.07 + Math.random() * 0.25);
        }
      }
    }

    // Flowers growth pop
    for (const f of this.flowers) {
      if (f.scale < f.targetScale) {
        f.scale = Math.min(f.targetScale, f.scale + dt * 1.65);
      }
      if (f.growPop > 0) f.growPop = Math.max(0, f.growPop - dt * 2.2);
    }

    // Rain
    if (sp.spring_rain_on) {
      const targetDrops = Math.round(((sp.spring_rain_intensity ?? 35) / 100) * 110);
      while (this.rainDrops.length < targetDrops) {
        this.rainDrops.push({
          x: Math.random() * (this.w + 100 * this.d) - 50 * this.d,
          y: Math.random() * this.h,
          len: (14 + Math.random() * 14) * this.d,
          speed: (460 + Math.random() * 220) * this.d,
          alpha: 0.25 + Math.random() * 0.35,
        });
      }
      if (this.rainDrops.length > targetDrops) this.rainDrops.length = targetDrops;
      for (const rd of this.rainDrops) {
        rd.x += (activeWind * 0.45 + 32 * this.d) * dt;
        rd.y += rd.speed * dt;
        const gy = this.isWaterScene() ? this.waterTopY() + Math.random() * (this.h - this.waterTopY()) * 0.4 : this.groundYAt(rd.x);
        if (rd.y >= gy) {
          if (Math.random() < 0.22) {
            this.emitRipple(rd.x, gy, 10 + Math.random() * 8, 'rgba(220, 245, 255, 0.55)');
          }
          rd.x = Math.random() * (this.w + 120 * this.d) - 60 * this.d;
          rd.y = -25 * this.d;
        }
      }
    } else if (this.rainDrops.length > 0) {
      this.rainDrops.length = 0;
    }

    // Hanging dew drops
    if (sp.spring_vines_on && sp.spring_dew_on) {
      if (this.dewDrops.length < 7 && Math.random() < dt * 1.4) {
        const vi = Math.floor(Math.random() * this.vines.length);
        const v = this.vines[vi];
        const vx = v.xRatio * this.w;
        const vy = v.lenRatio * this.h * (0.45 + Math.random() * 0.45);
        this.dewDrops.push({ vineIdx: vi, x: vx, y: vy, vy: 0, r: 1.5 * this.d, state: 'grow', grow: 0 });
      }
      for (let i = this.dewDrops.length - 1; i >= 0; i--) {
        const dw = this.dewDrops[i];
        if (dw.state === 'grow') {
          dw.grow += dt * 0.45;
          dw.r = (1.5 + dw.grow * 2.2) * this.d;
          if (dw.grow >= 1) dw.state = 'fall';
        } else {
          dw.vy += 680 * this.d * dt;
          dw.y += dw.vy * dt;
          dw.x += activeWind * 0.12 * dt;
          const gy = this.isWaterScene() ? Math.min(this.groundYAt(dw.x), this.waterTopY() + 18 * this.d) : this.groundYAt(dw.x);
          if (dw.y >= gy) {
            this.emitRipple(dw.x, gy, 16, 'rgba(220, 248, 255, 0.72)');
            this.dewDrops.splice(i, 1);
          }
        }
      }
    } else {
      this.dewDrops.length = 0;
    }

    // Petals
    const palette = PETAL_PALETTES[sp.spring_petal_style] ?? PETAL_PALETTES[0];
    if (sp.spring_petals_on) {
      for (const p of this.petals) {
        p.swayPhase += dt * p.swayFreq;
        p.rot += p.vrot * dt;
        p.flip += p.vflip * dt;
        const sway = Math.sin(p.swayPhase) * 28 * this.d * p.depth;
        p.x += (p.vx * 0.4 + activeWind * 0.68 * p.depth + sway) * dt;
        p.y += (p.vy * (0.85 + 0.25 * Math.cos(p.swayPhase))) * dt;
        if (p.vx > 32 * this.d) p.vx *= Math.exp(-2 * dt);

        const gy = this.groundYAt(p.x);
        if (p.y >= gy + 2 * this.d) {
          if (sp.spring_petal_accum && !this.isWaterScene() && this.groundPetals.length < 45) {
            this.groundPetals.push({
              x: p.x,
              yOff: (Math.random() - 0.3) * 14 * this.d,
              size: p.size * 0.85,
              rot: p.rot,
              color: p.color,
              life: 0,
              maxLife: 12 + Math.random() * 14,
            });
          } else if (this.isWaterScene()) {
            this.emitRipple(p.x, Math.min(gy, this.waterTopY() + 14 * this.d), 10, 'rgba(255, 224, 238, 0.48)');
          }
          const np = this.makePetal(palette, Math.random() * this.w, -16 * this.d);
          Object.assign(p, np);
        }
        if (p.x > this.w + 30 * this.d) p.x = -20 * this.d;
        else if (p.x < -30 * this.d) p.x = this.w + 20 * this.d;
      }
    }
    for (let i = this.groundPetals.length - 1; i >= 0; i--) {
      const gp = this.groundPetals[i];
      gp.life += dt;
      if (gp.life >= gp.maxLife || !sp.spring_petal_accum) this.groundPetals.splice(i, 1);
    }

    // Pollen
    if (sp.spring_pollen_on) {
      for (const po of this.pollen) {
        po.phase += dt * 1.4;
        po.x += (activeWind * 0.35 + Math.sin(po.phase) * 12 * this.d) * dt;
        po.y += (Math.cos(po.phase * 0.8) * 10 * this.d - 4 * this.d) * dt;
        if (po.x > this.w + 10) po.x = -10;
        if (po.x < -10) po.x = this.w + 10;
        if (po.y < -10) po.y = this.h + 10;
        if (po.y > this.h + 10) po.y = -10;
      }
    }

    // Dandelion parachute seeds
    if (sp.spring_dandelions_on) {
      for (const dn of this.dandelions) {
        dn.swayPhase += dt * 1.6;
        dn.vx += ((activeWind * 0.55 + 14 * this.d) - dn.vx) * Math.min(1, dt * 1.2);
        dn.vy += (Math.sin(dn.swayPhase) * 18 * this.d - dn.vy) * Math.min(1, dt * 1.5);
        dn.x += dn.vx * dt;
        dn.y += dn.vy * dt;
        dn.rot = Math.sin(dn.swayPhase * 0.8) * 0.35 + Math.max(-0.5, Math.min(0.5, dn.vx / (140 * this.d)));
        if (dn.x > this.w + 30 * this.d) {
          dn.x = -20 * this.d;
          dn.y = this.h * (0.2 + Math.random() * 0.65);
        }
        if (dn.y < -25 * this.d) dn.y = this.h * 0.78;
      }
    }

    // Soap bubbles
    if (sp.spring_bubbles_on && !this.batterySaver) {
      this.bubbleSpawnAcc += dt * 0.55;
      while (this.bubbleSpawnAcc >= 1) {
        this.bubbleSpawnAcc -= 1;
        if (this.bubbles.length < 10) {
          this.bubbles.push({
            x: Math.random() * this.w,
            y: this.h + 18 * this.d,
            vx: (Math.random() - 0.5) * 20 * this.d,
            vy: -(28 + Math.random() * 24) * this.d,
            r: (10 + Math.random() * 11) * this.d,
            phase: Math.random() * 6.28,
            hue: Math.random() * 360,
          });
        }
      }
      for (let i = this.bubbles.length - 1; i >= 0; i--) {
        const b = this.bubbles[i];
        b.phase += dt * 1.8;
        b.x += (b.vx + activeWind * 0.25 + Math.sin(b.phase) * 16 * this.d) * dt;
        b.y += b.vy * dt;
        if (b.y < -40 * this.d) this.bubbles.splice(i, 1);
      }
    } else if (this.bubbles.length > 0) {
      this.bubbles.length = 0;
    }

    // Fireflies at night
    if (this.nightF > 0.25) {
      for (const ff of this.fireflies) {
        ff.phase += dt * ff.speed * 2.2;
        ff.x += (ff.vx + Math.sin(ff.phase) * 14 * this.d) * dt;
        ff.y += (ff.vy + Math.cos(ff.phase * 0.8) * 10 * this.d) * dt;
        if (ff.x < 10) ff.vx = Math.abs(ff.vx);
        if (ff.x > this.w - 10) ff.vx = -Math.abs(ff.vx);
        if (ff.y < this.h * 0.38) ff.vy = Math.abs(ff.vy);
        if (ff.y > this.h * 0.92) ff.vy = -Math.abs(ff.vy);
      }
    }

    // Butterflies (flutter & perch on flowers!)
    if (sp.spring_butterflies_on) {
      for (const bf of this.butterflies) {
        bf.wingPhase += dt * (bf.perchTimer > 0 ? 2.8 : bf.fleeTimer > 0 ? bf.wingSpeed * 1.5 : bf.wingSpeed);
        bf.fleeTimer = Math.max(0, bf.fleeTimer - dt);
        if (bf.perchTimer > 0) {
          bf.perchTimer -= dt;
          continue;
        }
        bf.changeTimer -= dt;
        if (bf.changeTimer <= 0 || Math.hypot(bf.targetX - bf.x, bf.targetY - bf.y) < 16 * this.d) {
          if (this.flowers.length > 0 && Math.random() < 0.42) {
            const fl = this.flowers[Math.floor(Math.random() * this.flowers.length)];
            bf.targetX = fl.x;
            bf.targetY = this.groundYAt(fl.x) - fl.height * fl.scale;
            bf.changeTimer = 3.2;
          } else {
            bf.targetX = this.w * (0.08 + Math.random() * 0.84);
            bf.targetY = this.h * (0.16 + Math.random() * 0.58);
            bf.changeTimer = 2.0 + Math.random() * 2.5;
          }
        }
        const dx = bf.targetX - bf.x;
        const dy = bf.targetY - bf.y;
        const dist = Math.max(1, Math.hypot(dx, dy));
        const spd = (bf.fleeTimer > 0 ? 115 : 54) * this.d;
        bf.vx += ((dx / dist) * spd - bf.vx) * Math.min(1, dt * 3.2);
        bf.vy += ((dy / dist) * spd + Math.sin(this.t * 4.5 + bf.wingPhase) * 26 * this.d - bf.vy) * Math.min(1, dt * 3.2);
        bf.x += bf.vx * dt;
        bf.y += bf.vy * dt;
        if (dist < 14 * this.d && bf.targetY > this.h * 0.72) {
          bf.perchTimer = 1.6 + Math.random() * 2.4;
        }
      }
    }

    // Bees foraging flowers
    if (sp.spring_bees_on) {
      for (const bee of this.bees) {
        bee.wingPhase += dt * 44;
        if (bee.hoverTimer > 0) {
          bee.hoverTimer -= dt;
          bee.pollenAcc += dt;
          if (bee.pollenAcc > 0.45) {
            bee.pollenAcc = 0;
            this.emitSparkles(bee.x, bee.y, 2, '#FDE047');
          }
          bee.y += Math.sin(this.t * 14) * 8 * this.d * dt;
          continue;
        }
        const dx = bee.targetX - bee.x;
        const dy = bee.targetY - bee.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 12 * this.d) {
          bee.hoverTimer = 1.2 + Math.random() * 1.4;
          if (this.flowers.length > 0) {
            const fl = this.flowers[Math.floor(Math.random() * this.flowers.length)];
            bee.targetX = fl.x;
            bee.targetY = this.groundYAt(fl.x) - fl.height * fl.scale - 3 * this.d;
          }
        } else {
          const spd = 72 * this.d;
          bee.x += (dx / dist) * spd * dt;
          bee.y += (dy / dist) * spd * dt + Math.sin(this.t * 12 + bee.wingPhase * 0.1) * 18 * this.d * dt;
          bee.dir = dx >= 0 ? 1 : -1;
        }
      }
    }

    // Ladybugs
    if (sp.spring_ladybugs_on) {
      for (const lb of this.ladybugs) {
        if (lb.flyTimer > 0) {
          lb.flyTimer -= dt;
          lb.flyVy -= 155 * this.d * dt;
          lb.flyY = Math.max(0, lb.flyY + lb.flyVy * dt);
          lb.x += lb.dir * 38 * this.d * dt;
          if (lb.flyY === 0 && lb.flyTimer < 1.2) lb.flyTimer = 0;
        } else {
          lb.walkPhase += dt * 10;
          lb.x += lb.dir * lb.speed * dt;
          if (lb.x < 18 * this.d) lb.dir = 1;
          if (lb.x > this.w - 18 * this.d) lb.dir = -1;
        }
      }
    }

    // Songbirds
    if (sp.spring_birds_on) {
      const freqWait = sp.spring_bird_freq === 0 ? 11 : sp.spring_bird_freq === 2 ? 3.2 : 6;
      this.birdCooldown -= dt;
      if (this.birdCooldown <= 0 && this.birds.length < 7) {
        this.spawnBird();
        this.birdCooldown = freqWait + Math.random() * 4;
      }
      for (let i = this.birds.length - 1; i >= 0; i--) {
        const b = this.birds[i];
        b.fleeBoost = Math.max(0, b.fleeBoost - dt);
        b.noteTimer -= dt;
        if (b.noteTimer <= 0 && Math.random() < 0.7) {
          this.emitPopup(b.x + b.dir * 6 * b.size, b.y - 8 * b.size, 'note', '#FEF08A');
          b.noteTimer = 2.6 + Math.random() * 3.5;
        }
        b.glideTimer -= dt;
        const isGliding = b.glideTimer > 0 && b.fleeBoost <= 0 && Math.sin(this.t * 1.4 + i) > 0.35;
        b.wingPhase += dt * (isGliding ? 1.5 : 13 + b.fleeBoost * 10);
        b.x += b.vx * (1 + b.fleeBoost * 0.85) * dt;
        b.y += (b.vy + Math.sin(this.t * 2.2 + i) * 14 * this.d) * dt;
        if (b.y < this.h * 0.08) b.vy = Math.abs(b.vy);
        if (b.y > this.h * 0.56) b.vy = -Math.abs(b.vy);
        if (b.x < -70 * this.d || b.x > this.w + 70 * this.d) {
          this.birds.splice(i, 1);
        }
      }
    } else if (this.birds.length > 0) {
      this.birds.length = 0;
    }

    // Rabbits: true crouch -> airborne parabolic arc -> planted landing & pause (zero ground sliding!)
    if (sp.spring_rabbits_on) {
      for (const r of this.rabbits) {
        r.blinkTimer = (r.blinkTimer + dt) % 4.0;
        if (r.dragging) {
          r.vx = 0;
          r.crouchTimer = 0;
          r.recoverTimer = 0;
          continue;
        }
        const air = r.jumpY > 0.2 || r.jumpVy !== 0;
        if (air) {
          // Move horizontally ONLY while genuinely airborne
          r.jumpVy -= 640 * this.d * dt;
          r.jumpY += r.jumpVy * dt;
          r.x += r.vx * dt;
          if (r.x < 34 * this.d) { r.x = 34 * this.d; r.vx = Math.abs(r.vx) * 0.6; r.dir = 1; }
          if (r.x > this.w - 34 * this.d) { r.x = this.w - 34 * this.d; r.vx = -Math.abs(r.vx) * 0.6; r.dir = -1; }
          if (r.jumpY <= 0) {
            r.jumpY = 0;
            r.jumpVy = 0;
            r.vx = 0;
            r.recoverTimer = 0.26 + Math.random() * 0.22;
            r.hopPhase = 0;
          }
        } else if ((r.recoverTimer ?? 0) > 0) {
          // Brief grounded landing cushion
          r.recoverTimer = Math.max(0, (r.recoverTimer ?? 0) - dt);
          r.vx = 0;
          r.earTilt *= Math.exp(-6 * dt);
        } else if ((r.crouchTimer ?? 0) > 0) {
          // Coiling crouch anticipation right before jumping
          r.crouchTimer = Math.max(0, (r.crouchTimer ?? 0) - dt);
          r.vx = 0;
          if ((r.crouchTimer ?? 0) <= 0) {
            if (r.x < 52 * this.d) r.dir = 1;
            else if (r.x > this.w - 52 * this.d) r.dir = -1;
            const power = 0.85 + Math.random() * 0.35;
            r.jumpVy = 158 * power * this.d;
            // Air time ≈ 2 * jumpVy / 640 ≈ 0.49s -> natural hop distance ~34..46px
            r.vx = r.dir * (68 + Math.random() * 24) * this.d;
            r.hopPhase = 1;
          }
        } else {
          r.vx = 0;
          r.stateTimer -= dt;
          if (r.state === 'hop') {
            // Queue the next distinct hop after a calm planted pause
            if (r.stateTimer <= 0) {
              if (Math.random() < 0.38) {
                r.state = Math.random() < 0.55 ? 'sniff' : 'groom';
                r.stateTimer = 1.6 + Math.random() * 2.4;
              } else {
                if (Math.random() < 0.28) r.dir *= -1;
                r.crouchTimer = 0.16;
                r.stateTimer = 0.42 + Math.random() * 0.62;
              }
            } else {
              r.earTilt = Math.sin(this.t * 3.0 + r.coat) * 0.06;
            }
          } else if (r.state === 'sniff') {
            r.earTilt = Math.sin(this.t * 8.5) * 0.12;
            if (r.stateTimer <= 0) {
              r.state = Math.random() < 0.65 ? 'hop' : 'groom';
              if (r.state === 'hop') {
                r.dir = r.x < this.w * 0.2 ? 1 : r.x > this.w * 0.8 ? -1 : Math.random() < 0.5 ? 1 : -1;
                r.crouchTimer = 0.16;
                r.stateTimer = 0.5 + Math.random() * 0.65;
              } else {
                r.stateTimer = 1.5 + Math.random() * 1.8;
              }
            }
          } else if (r.state === 'groom') {
            r.earTilt = Math.sin(this.t * 11.5) * 0.18;
            if (r.stateTimer <= 0) {
              r.state = 'hop';
              r.dir = r.x < this.w * 0.2 ? 1 : r.x > this.w * 0.8 ? -1 : Math.random() < 0.5 ? 1 : -1;
              r.crouchTimer = 0.16;
              r.stateTimer = 0.5 + Math.random() * 0.65;
            }
          } else {
            r.earTilt = Math.sin(this.t * 2.2) * 0.05;
            if (r.stateTimer <= 0) {
              r.state = 'hop';
              r.crouchTimer = 0.16;
              r.stateTimer = 0.5 + Math.random() * 0.65;
            }
          }
        }
        r.y = this.groundYAt(r.x);
      }
    }

    // Gardeners (calm realistic walking speed with foot-synced stride phase)
    if (sp.spring_gardeners_on) {
      if (this.gardeners.length === 0) {
        this.gardenerCooldown -= dt;
        if (this.gardenerCooldown <= 0) {
          this.spawnGardenerVisit();
          this.gardenerCooldown = 16 + Math.random() * 10;
        }
      }
      for (let i = this.gardeners.length - 1; i >= 0; i--) {
        const g = this.gardeners[i];
        g.blinkTimer = (g.blinkTimer + dt) % 3.8;
        if (g.jumpY > 0 || g.jumpVy !== 0) {
          g.jumpVy -= 680 * this.d * dt;
          g.jumpY += g.jumpVy * dt;
          if (g.jumpY <= 0) {
            g.jumpY = 0;
            g.jumpVy = 0;
          }
        }
        if (g.walkSpeed === undefined) g.walkSpeed = 0.76 + Math.random() * 0.44;
        if (g.pauseTimer === undefined) g.pauseTimer = 0;
        const walkSpd = 22 * this.d * g.size * g.walkSpeed;
        if (g.pauseTimer > 0 && g.phase !== 1) {
          g.pauseTimer -= dt;
          g.lookTilt = Math.sin(this.t * 1.5 + g.style) * 0.07;
        } else if (g.phase === 0) {
          g.lookTilt = 0;
          const dist = Math.abs(g.targetX - g.x);
          const ease = Math.min(1, Math.max(0.45, dist / (46 * this.d)));
          const moveDx = g.dir * walkSpd * ease * dt;
          g.x += moveDx;
          // Couple leg cycle directly to ground distance so feet never slide
          g.stridePhase += Math.abs(moveDx) / Math.max(1, 5.4 * this.d * g.size);
          if (dist > 60 * this.d && Math.random() < dt * 0.16) {
            g.pauseTimer = 1.1 + Math.random() * 1.8;
          }
          if ((g.dir > 0 && g.x >= g.targetX) || (g.dir < 0 && g.x <= g.targetX)) {
            g.x = g.targetX;
            g.phase = 1;
            g.timer = 0;
            g.actionProg = 0;
          }
        } else if (g.phase === 1) {
          g.timer += dt;
          g.actionProg = (g.timer % 2.6) / 2.6;
          g.lookTilt = Math.sin(this.t * 1.2 + g.style) * 0.06;
          const gy = this.groundYAt(g.x);
          if (g.mode === 0) {
            if (Math.random() < dt * 4.2) {
              this.emitPopup(g.x + g.dir * 20 * g.size, gy - 8 * g.size, 'drop', '#93C5FD');
            }
            if (!g.spawnedItem && g.timer > 2.4) {
              g.spawnedItem = true;
              const nf = this.makeFlower(g.x + g.dir * 24 * g.size, 1.12);
              nf.scale = 0.25;
              nf.growPop = 1;
              if (this.flowers.length >= 22) this.flowers.shift();
              this.flowers.push(nf);
              this.emitSparkles(nf.x, gy - 14 * this.d, 6, '#FDE047');
            }
          } else if (g.mode === 1) {
            if (!g.spawnedItem && g.timer > 2.8) {
              g.spawnedItem = true;
              const nf = this.makeFlower(g.x + g.dir * 20 * g.size, 1.02);
              nf.scale = 0.1;
              nf.growPop = 1;
              if (this.flowers.length >= 22) this.flowers.shift();
              this.flowers.push(nf);
              this.emitSparkles(nf.x, gy - 8 * this.d, 6, '#86EFAC');
            }
          } else if (g.mode === 2) {
            if (this.butterflies.length > 0) {
              const target = this.butterflies[0];
              const ddx = target.x - g.x;
              if (Math.abs(ddx) > 16 * this.d) {
                g.dir = ddx >= 0 ? 1 : -1;
                const moveDx = g.dir * walkSpd * 0.95 * dt;
                g.x = Math.max(30 * this.d, Math.min(this.w - 30 * this.d, g.x + moveDx));
                g.stridePhase += Math.abs(moveDx) / Math.max(1, 5.4 * this.d * g.size);
              }
              if (g.jumpY <= 0.5 && Math.random() < dt * 0.8) {
                g.jumpVy = 140 * this.d;
                this.emitSparkles(g.x + g.dir * 16 * g.size, gy - 30 * g.size, 3, '#FBCFE8');
              }
            }
          } else if (g.mode === 3) {
            if (Math.random() < dt * 0.4) {
              this.emitPopup(g.x, gy - 44 * g.size, 'heart', '#F472B6');
            }
          }
          if (g.timer >= g.workDur) {
            g.phase = 2;
            g.walkSpeed = 0.78 + Math.random() * 0.36;
            g.dir = Math.random() < 0.25 ? (g.x < this.w * 0.5 ? 1 : -1) : (g.x < this.w * 0.5 ? -1 : 1);
          }
        } else {
          if (Math.random() < dt * 0.14) g.pauseTimer = 0.8 + Math.random() * 1.4;
          const moveDx = g.dir * walkSpd * dt;
          g.x += moveDx;
          g.stridePhase += Math.abs(moveDx) / Math.max(1, 5.4 * this.d * g.size);
          if (g.x < -60 * this.d || g.x > this.w + 60 * this.d) {
            this.gardeners.splice(i, 1);
          }
        }
      }
    } else if (this.gardeners.length > 0) {
      this.gardeners.length = 0;
    }

    // Frogs hopping between lily pads
    if (sp.spring_frogs_on) {
      for (const fr of this.frogs) {
        fr.blinkTimer = (fr.blinkTimer + dt) % 4.5;
        if (fr.jumping) {
          fr.jumpProg += dt * 1.9;
          const endX = this.w * this.lilyPads[fr.targetPad].xRatio;
          fr.x = fr.startX + (endX - fr.startX) * Math.min(1, fr.jumpProg);
          if (fr.jumpProg >= 1) {
            fr.jumping = false;
            fr.padIndex = fr.targetPad;
            fr.waitTimer = 2.4 + Math.random() * 4.0;
            const fy = this.isWaterScene()
              ? this.waterTopY() + this.lilyPads[fr.padIndex].yOff * this.h
              : this.groundYAt(fr.x);
            this.emitRipple(fr.x, fy, 24, 'rgba(230, 252, 255, 0.78)');
          }
        } else {
          fr.waitTimer -= dt;
          if (fr.croakTimer > 0) fr.croakTimer -= dt;
          else if (Math.random() < dt * 0.35) fr.croakTimer = 0.7;
          if (fr.waitTimer <= 0) {
            const nextPad = (fr.padIndex + 1 + Math.floor(Math.random() * (this.lilyPads.length - 1))) % this.lilyPads.length;
            fr.startX = this.w * this.lilyPads[fr.padIndex].xRatio;
            fr.targetPad = nextPad;
            fr.dir = this.lilyPads[nextPad].xRatio >= this.lilyPads[fr.padIndex].xRatio ? 1 : -1;
            fr.jumpProg = 0;
            fr.jumping = true;
            const fy = this.isWaterScene()
              ? this.waterTopY() + this.lilyPads[fr.padIndex].yOff * this.h
              : this.groundYAt(fr.startX);
            this.emitRipple(fr.startX, fy, 18, 'rgba(220, 248, 255, 0.65)');
          }
        }
      }
    }

    // Duck & ducklings
    if (sp.spring_ducks_on) {
      const df = this.duckFamily;
      if (!df.active) {
        df.cooldown -= dt;
        if (df.cooldown <= 0) {
          df.active = true;
          df.dir = Math.random() < 0.5 ? 1 : -1;
          df.x = df.dir > 0 ? -90 * this.d : this.w + 90 * this.d;
          df.speed = (28 + Math.random() * 14) * this.d;
          df.ducklings = 2 + Math.floor(Math.random() * 2);
          this.momDuckAlive = true;
          this.ducklingAlive = [true, true, true];
        }
      } else {
        df.bobPhase += dt * 4.2;
        df.x += df.dir * df.speed * dt;
        df.wakeTimer += dt;
        if (this.isWaterScene() && this.momDuckAlive && df.wakeTimer > 0.35) {
          df.wakeTimer = 0;
          this.emitRipple(df.x - df.dir * 8 * this.d, this.waterTopY() + 26 * this.d, 20, 'rgba(240, 252, 255, 0.55)');
        }
        if ((df.dir > 0 && df.x > this.w + 130 * this.d) || (df.dir < 0 && df.x < -130 * this.d)) {
          df.active = false;
          df.cooldown = 8 + Math.random() * 10;
        }
      }
    }

    // Fallen dead ducks: drop with gravity to floor, rest 2s, fade out & vanish
    for (let i = this.deadDucks.length - 1; i >= 0; i--) {
      const dd = this.deadDucks[i];
      if (!dd.landed) {
        dd.vy += 520 * this.d * dt;
        dd.y += dd.vy * dt;
        dd.rot += dd.rotV * dt;
        if (dd.y >= dd.floorY) {
          dd.y = dd.floorY;
          dd.vy = 0;
          dd.landed = true;
          dd.rot = Math.PI;
          dd.deadTimer = 0;
          this.emitSparkles(dd.x, dd.y - 2 * this.d, 5, dd.isMom ? '#D6D3D1' : '#FDE047');
        }
      } else {
        dd.deadTimer += dt;
        if (dd.deadTimer >= 2.0) {
          this.deadDucks.splice(i, 1);
        }
      }
    }

    // Kites soaring with breeze
    if (sp.spring_kites_on) {
      for (const kt of this.kites) {
        kt.phase += dt * (1.2 + baseWind * 1.4);
        const pull = 36 * this.d + activeWind * 0.65;
        kt.x = kt.anchorX + pull + Math.sin(kt.phase) * 28 * this.d;
        kt.y = this.h * 0.24 + Math.cos(kt.phase * 1.3) * 22 * this.d - baseWind * 24 * this.d;
      }
    }

    // Ripples
    for (let i = this.ripples.length - 1; i >= 0; i--) {
      const rp = this.ripples[i];
      rp.life += dt;
      rp.r = 3 * this.d + (rp.life / rp.maxLife) * rp.maxR;
      if (rp.life >= rp.maxLife) this.ripples.splice(i, 1);
    }

    // Popups
    for (let i = this.popups.length - 1; i >= 0; i--) {
      const pp = this.popups[i];
      pp.life += dt;
      pp.x += pp.vx * dt;
      pp.y += pp.vy * dt;
      if (pp.kind === 'drop') pp.vy += 260 * this.d * dt;
      else if (pp.kind === 'feather') {
        pp.vx += Math.sin(this.t * 6 + i) * 35 * this.d * dt;
        pp.vy += 32 * this.d * dt;
      }
      if (pp.life >= pp.maxLife) this.popups.splice(i, 1);
    }

    // Growing grass field
    const growthPct = Math.max(0, Math.min(100, sp.spring_grass_growth ?? 45));
    const growthRate = (growthPct / 100) * 0.042;
    let avgGrass = 0;
    for (let i = 0; i < this.grassHeights.length; i++) {
      // Slight natural variation per tuft
      const varMul = 0.78 + ((i * 29) % 100) / 210;
      this.grassHeights[i] = Math.min(1, this.grassHeights[i] + growthRate * varMul * dt);
      avgGrass += this.grassHeights[i];
    }
    avgGrass /= this.grassHeights.length;

    // Ride-on classic red tractor lawn mower update
    const mowerEnabled = Boolean(sp.spring_mower_on ?? true);
    if (mowerEnabled && !this.mower.active) {
      this.mower.cooldown -= dt;
      if (this.mower.cooldown <= 0 && avgGrass > 0.56) {
        this.triggerLawnMower();
      }
    }
    if (this.mower.active) {
      this.ensureMowerSprites();
      const spdPct = Math.max(0, Math.min(100, sp.spring_mower_speed ?? 38));
      const spdNorm = spdPct / 100;
      const baseSpeed = (16 + spdNorm * 42) * this.d;
      const bw = 152 * this.d;
      const bh = bw / 1.2706;
      const s = this.d * 1.48;
      const rwR = bw * 0.1302;

      // Smoothly filtered terrain slope between axles
      const gy = this.groundYAt(this.mower.x);
      const rawSlope = Math.atan2(
        this.groundYAt(this.mower.x + 26 * s) - this.groundYAt(this.mower.x - 26 * s),
        52 * s
      );
      const clampedSlope = Math.max(-0.26, Math.min(0.26, rawSlope));
      this.mower.smoothSlope += (clampedSlope - this.mower.smoothSlope) * Math.min(1, dt * 6.5);

      // Gentle progressive acceleration & deceleration (subtle uphill drag, smooth coasting near edges)
      const slopeFactor = 1 + Math.max(-0.18, Math.min(0.14, this.mower.smoothSlope * this.mower.dir * 0.9));
      const exitDist = this.mower.dir > 0 ? this.w + 135 * this.d - this.mower.x : this.mower.x + 135 * this.d;
      const exitSlow = exitDist < 90 * this.d ? Math.max(0.55, exitDist / (90 * this.d)) : 1;
      const targetSpeed = baseSpeed * slopeFactor * exitSlow;
      const accelRate = targetSpeed > this.mower.speedCurr ? 1.85 : 2.3;
      this.mower.speedCurr += (targetSpeed - this.mower.speedCurr) * Math.min(1, dt * accelRate);

      const moveDx = this.mower.dir * this.mower.speedCurr * dt;
      this.mower.x += moveDx;
      // Couple rear wheel rotation strictly to ground distance using exact HD tire radius
      this.mower.wheelAngle += Math.abs(moveDx) / Math.max(1, rwR);

      // Gentle damped spring suspension reacting to slope changes & subtle turf bumps
      const slopeDelta = clampedSlope - this.mower.prevSlope;
      this.mower.prevSlope = clampedSlope;
      const bumpImpulse =
        (Math.sin(this.mower.x * 0.042) * 0.78 + Math.sin(this.mower.x * 0.105) * 0.45) *
        (0.45 + spdNorm * 0.75) * s;
      this.mower.suspVy += (slopeDelta * 300 * s + bumpImpulse * 14 - this.mower.suspY * 140 - this.mower.suspVy * 12) * dt;
      this.mower.suspY += this.mower.suspVy * dt;
      this.mower.suspY = Math.max(-3.2 * s, Math.min(3.2 * s, this.mower.suspY));

      // Secondary delayed body tilt/settle over suspension
      this.mower.seatBounceVy += ((this.mower.suspY - this.mower.seatBounceY) * 85 - this.mower.seatBounceVy * 8.2) * dt;
      this.mower.seatBounceY += this.mower.seatBounceVy * dt;
      this.mower.seatBounceY = Math.max(-3.8 * s, Math.min(3.8 * s, this.mower.seatBounceY));

      // Cut every grass cell under the wide HD mowing deck
      const deckHalf = bw * 0.27;
      let cutAny = false;
      for (let i = 0; i < this.grassHeights.length; i++) {
        const gx = (i / (this.grassHeights.length - 1)) * this.w;
        if (Math.abs(gx - this.mower.x) <= deckHalf) {
          if (this.grassHeights[i] > 0.14) {
            cutAny = true;
            this.grassHeights[i] = 0.06 + Math.random() * 0.05;
          }
        }
      }

      // Smooth painted botanical grass-spray layer fade & organic time-based oscillation
      const speedRatio = Math.min(1, this.mower.speedCurr / Math.max(1, 22 * this.d));
      const targetSpray = cutAny ? 0.92 * speedRatio : 0;
      const sprayEase = cutAny ? 7.5 : 3.2;
      this.mower.sprayAlpha += (targetSpray - this.mower.sprayAlpha) * Math.min(1, dt * sprayEase);
      this.mower.sprayPhase += dt * (4.2 + spdNorm * 4.5);

      // Accumulate fresh grass fill inside the rear basket while cutting
      const targetFill = cutAny ? Math.min(1, this.mower.basketFill + dt * 0.28) : this.mower.basketFill;
      this.mower.basketFill += (targetFill - this.mower.basketFill) * Math.min(1, dt * 3.0);

      // Spawn pooled hand-drawn grass blades, leaves & clovers arcing over the basket rim
      if (cutAny && speedRatio > 0.12) {
        this.mower.clipSpawnAcc += dt * (11.5 + spdNorm * 8.5);
        while (this.mower.clipSpawnAcc >= 1) {
          this.mower.clipSpawnAcc -= 1;
          for (const cl of this.mower.clippings) {
            if (cl.p < 0) {
              cl.p = 0;
              cl.speed = (1.18 + Math.random() * 0.62) * (0.85 + speedRatio * 0.35);
              cl.lane = Math.random() * 2 - 1;
              cl.sprite = Math.floor(Math.random() * 5);
              cl.scale = 0.8 + Math.random() * 0.45;
              cl.spin = (Math.random() * 2 - 1) * 5.2;
              cl.phase = Math.random() * Math.PI * 2;
              break;
            }
          }
        }
      }

      // Warm exhaust steam puffs straight from the curved chrome exhaust pipe exit
      const spriteLeft = -bw * 0.5;
      const spriteTop = -bh * 0.9877;
      const cosS = Math.cos(this.mower.smoothSlope);
      const sinS = Math.sin(this.mower.smoothSlope);
      this.mower.smokeTimer -= dt;
      if (this.mower.smokeTimer <= 0 && this.mower.smoke.length < 22) {
        this.mower.smokeTimer = Math.max(0.13, 0.24 - spdNorm * 0.09);
        const exLocalX = (spriteLeft + 0.7212 * bw) * this.mower.dir;
        const exLocalY = spriteTop + 0.1685 * bh + this.mower.suspY;
        const worldExX = this.mower.x + exLocalX * cosS - exLocalY * sinS;
        const worldExY = gy + exLocalX * sinS + exLocalY * cosS;
        this.mower.smoke.push({
          x: worldExX,
          y: worldExY,
          vx: (-this.mower.dir * (9 + Math.random() * 8) + activeWind * 0.28) * this.d,
          vy: -(22 + Math.random() * 14) * this.d,
          r: (2.8 + Math.random() * 1.9) * this.d,
          life: 0,
          maxLife: 0.85 + Math.random() * 0.55,
          kind: Math.random() < 0.35 ? 1 : 0,
        });
      }

      if ((this.mower.dir > 0 && this.mower.x > this.w + 135 * this.d) || (this.mower.dir < 0 && this.mower.x < -135 * this.d)) {
        this.mower.active = false;
        this.mower.speedCurr = 0;
        this.mower.sprayAlpha = 0;
        this.mower.clipSpawnAcc = 0;
        for (const cl of this.mower.clippings) cl.p = -1;
        this.mower.cooldown = 16 + Math.random() * 12;
      }
    }
    for (const cl of this.mower.clippings) {
      if (cl.p >= 0) {
        cl.p += dt * cl.speed;
        if (cl.p >= 1) {
          cl.p = -1;
        }
      }
    }
    for (let i = this.mower.smoke.length - 1; i >= 0; i--) {
      const sm = this.mower.smoke[i];
      sm.life += dt;
      sm.x += sm.vx * dt;
      sm.y += sm.vy * dt;
      sm.vx += (activeWind * 0.22 * this.d - sm.vx * 0.9) * dt;
      sm.vy -= 4 * this.d * dt;
      sm.r += 4.2 * this.d * dt;
      if (sm.life >= sm.maxLife) this.mower.smoke.splice(i, 1);
    }
  }

  public render(c: CanvasRenderingContext2D) {
    if (this.w === 0 || this.h === 0 || !this.settings) return;
    const sp = this.settings;

    // 1. Sky / Custom background photo
    this.drawSkyAndBackground(c);

    // 2. Clouds & Rainbow & Sunbeams
    if (sp.spring_clouds_on && !this.bgImg) this.drawClouds(c);
    if (sp.spring_rainbow_on && !this.bgImg && this.nightF < 0.6) this.drawRainbow(c);
    if (sp.spring_sunbeams_on && !this.bgImg && this.sunF > 0.2) this.drawSunbeams(c);

    // 3. Kites
    if (sp.spring_kites_on) this.drawKites(c);

    // 4. Flying songbirds
    if (sp.spring_birds_on) this.drawBirds(c);

    // 5. Layered Spring scenery (hills, trees, water, bridge, cottage, windmill)
    this.drawSpringScenery(c, sp.spring_scene);

    // 6. Duck family (on water scenes behind foreground, or meadow)
    if (sp.spring_ducks_on && this.duckFamily.active) this.drawDuckFamily(c);

    // 7. Frogs & lily pads
    if (sp.spring_frogs_on) this.drawFrogs(c);

    // 8. Water / ground ripples
    this.drawRipples(c);

    // 9. Meadow grass carpet + flowers + accumulated petals
    this.drawMeadowAndFlowers(c);

    // 10. Ladybugs
    if (sp.spring_ladybugs_on) this.drawLadybugs(c);

    // 11. Characters (Gardeners, Ride-on Mower & Rabbits)
    if (sp.spring_gardeners_on) this.drawGardeners(c);
    this.drawLawnMower(c);
    if (sp.spring_rabbits_on) this.drawRabbits(c);
    if (this.deadDucks.length > 0) this.drawDeadDucks(c);

    // 12. Bees & Butterflies
    if (sp.spring_bees_on) this.drawBees(c);
    if (sp.spring_butterflies_on) this.drawButterflies(c);

    // 13. Fireflies at dusk/night
    if (this.nightF > 0.25) this.drawFireflies(c);

    // 14. Top hanging flowering vines & morning dew drops
    if (sp.spring_vines_on) this.drawVinesAndDew(c, sp.spring_vine_style);

    // 15. Atmospheric particles: pollen, dandelions, rain, petals, soap bubbles
    if (sp.spring_pollen_on) this.drawPollen(c);
    if (sp.spring_dandelions_on) this.drawDandelions(c);
    if (sp.spring_rain_on) this.drawRain(c);
    if (sp.spring_petals_on) this.drawPetals(c);
    if (sp.spring_bubbles_on) this.drawBubbles(c);

    // 16. Interactive popups (notes, hearts, sparkles, feathers, water drops)
    this.drawPopups(c);

    // Dim overlay if configured
    if (sp.dim > 0) {
      c.fillStyle = `rgba(0, 0, 0, ${Math.min(0.65, sp.dim / 100)})`;
      c.fillRect(0, 0, this.w, this.h);
    }
  }

  private drawSkyAndBackground(c: CanvasRenderingContext2D) {
    if (this.bgImg && this.bgImg.complete && this.bgImg.naturalWidth > 0) {
      const ir = this.bgImg.naturalWidth / this.bgImg.naturalHeight;
      const cr = this.w / this.h;
      let dw = this.w;
      let dh = this.h;
      let dx = 0;
      let dy = 0;
      if (ir > cr) {
        dw = this.h * ir;
        dx = (this.w - dw) * 0.5;
      } else {
        dh = this.w / ir;
        dy = (this.h - dh) * 0.5;
      }
      c.drawImage(this.bgImg, dx, dy, dw, dh);
      if (this.nightF > 0.02) {
        c.fillStyle = `rgba(10, 18, 46, ${(this.nightF * 0.62).toFixed(3)})`;
        c.fillRect(0, 0, this.w, this.h);
      }
      return;
    }

    const hBucket = Math.round(this.hour * 4);
    const key = `${this.w},${this.h},${hBucket}`;
    if (!this.skyGrad || this.skyGradKey !== key) {
      const g = c.createLinearGradient(0, 0, 0, this.h * 0.92);
      if (this.nightF > 0.65) {
        g.addColorStop(0, '#0D1B3E');
        g.addColorStop(0.55, '#1D3354');
        g.addColorStop(1, '#3D5A80');
      } else if (this.duskF > 0.35) {
        g.addColorStop(0, '#4C3B6E');
        g.addColorStop(0.45, '#E07A9B');
        g.addColorStop(0.82, '#FBD38D');
        g.addColorStop(1, '#FEF3C7');
      } else {
        g.addColorStop(0, '#5BB6F0');
        g.addColorStop(0.45, '#9BD8F7');
        g.addColorStop(0.78, '#DEF3FA');
        g.addColorStop(1, '#FDE7F3');
      }
      this.skyGrad = g;
      this.skyGradKey = key;
    }
    c.fillStyle = this.skyGrad;
    c.fillRect(0, 0, this.w, this.h);

    // Stars at night
    if (this.nightF > 0.25) {
      c.fillStyle = `rgba(255, 248, 220, ${this.nightF * 0.85})`;
      for (let i = 0; i < 42; i++) {
        const sx = ((i * 0.6180339 + 0.1) % 1) * this.w;
        const sy = ((i * 0.371 + 0.05) % 0.52) * this.h;
        const tw = 0.6 + 0.4 * Math.sin(this.t * 2.5 + i);
        c.beginPath();
        c.arc(sx, sy, (0.8 + (i % 3) * 0.45) * this.d * tw, 0, Math.PI * 2);
        c.fill();
      }
    }

    // Sun or Moon
    const orbX = this.w * (this.nightF > 0.5 ? 0.78 : 0.74);
    const orbY = this.h * 0.19;
    if (this.nightF > 0.5) {
      c.fillStyle = 'rgba(255, 244, 214, 0.14)';
      c.beginPath();
      c.arc(orbX, orbY, 44 * this.d, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#FFF6D8';
      c.beginPath();
      c.arc(orbX, orbY, 22 * this.d, 0, Math.PI * 2);
      c.fill();
    } else {
      c.fillStyle = 'rgba(255, 236, 153, 0.18)';
      c.beginPath();
      c.arc(orbX, orbY, 54 * this.d, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = 'rgba(255, 244, 196, 0.34)';
      c.beginPath();
      c.arc(orbX, orbY, 35 * this.d, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#FFF9DB';
      c.beginPath();
      c.arc(orbX, orbY, 23 * this.d, 0, Math.PI * 2);
      c.fill();
    }
  }

  private drawClouds(c: CanvasRenderingContext2D) {
    const col = this.nightF > 0.55 ? 'rgba(130, 155, 195, 0.32)' : this.duskF > 0.35 ? 'rgba(255, 220, 210, 0.72)' : 'rgba(255, 255, 255, 0.85)';
    c.fillStyle = col;
    for (const cl of this.clouds) {
      const s = cl.scale;
      c.beginPath();
      c.ellipse(cl.x, cl.y, 44 * s, 18 * s, 0, 0, Math.PI * 2);
      c.ellipse(cl.x - 24 * s, cl.y + 4 * s, 26 * s, 14 * s, 0, 0, Math.PI * 2);
      c.ellipse(cl.x + 26 * s, cl.y + 5 * s, 28 * s, 14 * s, 0, 0, Math.PI * 2);
      c.ellipse(cl.x - 6 * s, cl.y - 10 * s, 24 * s, 16 * s, 0, 0, Math.PI * 2);
      c.fill();
    }
  }

  private drawRainbow(c: CanvasRenderingContext2D) {
    const cx = this.w * 0.5;
    const cy = this.h * 0.76;
    const baseR = Math.min(this.w * 0.62, this.h * 0.66);
    const colors = [
      'rgba(248, 113, 113, 0.16)',
      'rgba(251, 146, 60, 0.15)',
      'rgba(250, 204, 21, 0.14)',
      'rgba(74, 222, 128, 0.14)',
      'rgba(96, 165, 250, 0.15)',
      'rgba(192, 132, 252, 0.14)',
    ];
    const pulse = 0.75 + 0.25 * Math.sin(this.t * 0.45);
    c.save();
    c.globalAlpha = pulse * (1 - this.nightF * 0.9);
    for (let i = 0; i < colors.length; i++) {
      c.strokeStyle = colors[i];
      c.lineWidth = 8.5 * this.d;
      c.beginPath();
      c.arc(cx, cy, baseR - i * 8 * this.d, Math.PI * 1.05, Math.PI * 1.95);
      c.stroke();
    }
    c.restore();
  }

  private drawSunbeams(c: CanvasRenderingContext2D) {
    const sx = this.w * 0.74;
    const sy = this.h * 0.19;
    c.save();
    c.globalAlpha = 0.085 * this.sunF;
    c.fillStyle = '#FFF7D1';
    for (let i = 0; i < 4; i++) {
      const ang = 0.45 + i * 0.24 + Math.sin(this.t * 0.35 + i) * 0.05;
      const spread = 0.09;
      const len = this.h * 1.15;
      c.beginPath();
      c.moveTo(sx, sy);
      c.lineTo(sx - Math.cos(ang - spread) * len, sy + Math.sin(ang - spread) * len);
      c.lineTo(sx - Math.cos(ang + spread) * len, sy + Math.sin(ang + spread) * len);
      c.closePath();
      c.fill();
    }
    c.restore();
  }

  private drawSpringScenery(c: CanvasRenderingContext2D, scene: number) {
    const hillFar = this.nightF > 0.5 ? '#2C4652' : '#A4CFAF';
    const hillMid = this.nightF > 0.5 ? '#223B43' : '#7EB58C';
    const sway = Math.sin(this.t * 1.4) * ((this.settings?.spring_wind ?? 35) / 100) * 5 * this.d;

    // Distant rolling hills (soft atmospheric contrast so foreground pops)
    c.fillStyle = hillFar;
    c.beginPath();
    c.moveTo(0, this.h);
    c.lineTo(0, this.h * 0.69);
    c.quadraticCurveTo(this.w * 0.28, this.h * 0.61, this.w * 0.56, this.h * 0.68);
    c.quadraticCurveTo(this.w * 0.82, this.h * 0.60, this.w, this.h * 0.67);
    c.lineTo(this.w, this.h);
    c.closePath();
    c.fill();

    // Softened tulip color bands for scene 5 (Moulin)
    if (scene === 5) {
      const stripeCols = ['#E57373', '#F3D266', '#E58BB4', '#BA8EDB', '#F0A46A'];
      for (let i = 0; i < stripeCols.length; i++) {
        c.fillStyle = stripeCols[i];
        c.globalAlpha = 0.72;
        c.beginPath();
        const sy = this.h * (0.69 + i * 0.024);
        c.moveTo(0, sy + 12 * this.d);
        c.quadraticCurveTo(this.w * 0.5, sy - 6 * this.d, this.w, sy + 10 * this.d);
        c.lineTo(this.w, sy + 22 * this.d);
        c.quadraticCurveTo(this.w * 0.5, sy + 6 * this.d, 0, sy + 22 * this.d);
        c.closePath();
        c.fill();
      }
      c.globalAlpha = 1;
    }

    // Mid hill
    c.fillStyle = hillMid;
    c.beginPath();
    c.moveTo(0, this.h);
    c.lineTo(0, this.h * 0.75);
    c.quadraticCurveTo(this.w * 0.36, this.h * 0.68, this.w * 0.68, this.h * 0.76);
    c.quadraticCurveTo(this.w * 0.86, this.h * 0.71, this.w, this.h * 0.75);
    c.lineTo(this.w, this.h);
    c.closePath();
    c.fill();

    // Windmill on Prairie (1) or Moulin (5)
    if (scene === 1 || scene === 5) {
      this.drawWindmill(c, this.w * (scene === 5 ? 0.62 : 0.76), this.h * 0.71);
    }

    // Rustic cottage on Verger (3)
    if (scene === 3) {
      this.drawSpringCottage(c, this.w * 0.72, this.h * 0.73);
    }

    // Well-spaced, calmer blossom trees framing the horizon
    if (scene === 0) {
      this.drawBlossomTree(c, this.w * 0.14, this.h * 0.75, 1.0 * this.d, '#F8C4DA', '#EE9FC3', sway);
      this.drawBlossomTree(c, this.w * 0.86, this.h * 0.75, 1.08 * this.d, '#FCDCE9', '#F0B6D0', sway);
    } else if (scene === 3) {
      this.drawBlossomTree(c, this.w * 0.16, this.h * 0.75, 0.92 * this.d, '#F8ECF2', '#ECCEDB', sway);
    } else if (scene === 2) {
      this.drawBlossomTree(c, this.w * 0.13, this.h * 0.76, 0.96 * this.d, '#A9E4C9', '#7CCFA9', sway);
      this.drawBlossomTree(c, this.w * 0.87, this.h * 0.76, 0.9 * this.d, '#A9E4C9', '#7CCFA9', sway);
    }

    // Pond or Stream shimmer (cleaner, fewer glints)
    if (this.isWaterScene()) {
      const wy = this.waterTopY();
      c.fillStyle = this.nightF > 0.5 ? '#204A63' : '#6CB6DA';
      c.fillRect(0, wy, this.w, this.h - wy);
      c.fillStyle = this.nightF > 0.5 ? 'rgba(165, 215, 245, 0.14)' : 'rgba(255, 255, 255, 0.20)';
      for (let i = 0; i < 6; i++) {
        const rx = ((i * 0.28 + this.t * 0.022) % 1.1 - 0.05) * this.w;
        const ry = wy + (12 + (i % 3) * 20) * this.d;
        c.fillRect(rx, ry, (26 + (i % 3) * 14) * this.d, 2 * this.d);
      }
      // Draw wooden footbridge for stream scene
      if (scene === 2) {
        c.strokeStyle = '#7C4A21';
        c.lineWidth = 6 * this.d;
        c.beginPath();
        c.moveTo(this.w * 0.22, wy + 18 * this.d);
        c.quadraticCurveTo(this.w * 0.5, wy - 20 * this.d, this.w * 0.78, wy + 18 * this.d);
        c.stroke();
        c.strokeStyle = '#A46835';
        c.lineWidth = 2.5 * this.d;
        c.beginPath();
        c.moveTo(this.w * 0.24, wy + 4 * this.d);
        c.quadraticCurveTo(this.w * 0.5, wy - 34 * this.d, this.w * 0.76, wy + 4 * this.d);
        c.stroke();
      }
    }
  }

  private drawBlossomTree(
    c: CanvasRenderingContext2D,
    x: number,
    gy: number,
    s: number,
    colLight: string,
    colDeep: string,
    sway: number
  ) {
    c.save();
    // Trunk
    c.fillStyle = '#5D4037';
    c.beginPath();
    c.moveTo(x - 10 * s, gy + 12 * s);
    c.quadraticCurveTo(x - 5 * s, gy - 32 * s, x - 4 * s + sway * 0.35, gy - 66 * s);
    c.lineTo(x + 5 * s + sway * 0.35, gy - 66 * s);
    c.quadraticCurveTo(x + 6 * s, gy - 30 * s, x + 11 * s, gy + 12 * s);
    c.closePath();
    c.fill();
    // Canopy puffs
    const cx = x + sway;
    const cy = gy - 76 * s;
    c.fillStyle = colDeep;
    c.beginPath();
    c.arc(cx - 26 * s, cy + 8 * s, 26 * s, 0, Math.PI * 2);
    c.arc(cx + 26 * s, cy + 10 * s, 25 * s, 0, Math.PI * 2);
    c.arc(cx, cy + 2 * s, 32 * s, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = colLight;
    c.beginPath();
    c.arc(cx - 18 * s, cy - 8 * s, 22 * s, 0, Math.PI * 2);
    c.arc(cx + 18 * s, cy - 6 * s, 20 * s, 0, Math.PI * 2);
    c.arc(cx, cy - 16 * s, 25 * s, 0, Math.PI * 2);
    c.fill();
    c.restore();
  }

  private drawWindmill(c: CanvasRenderingContext2D, x: number, gy: number) {
    const s = this.d * 0.9;
    c.save();
    // Tower
    c.fillStyle = '#F5EFE6';
    c.beginPath();
    c.moveTo(x - 22 * s, gy + 8 * s);
    c.lineTo(x - 12 * s, gy - 66 * s);
    c.lineTo(x + 12 * s, gy - 66 * s);
    c.lineTo(x + 22 * s, gy + 8 * s);
    c.closePath();
    c.fill();
    // Red roof cap
    c.fillStyle = '#C53030';
    c.beginPath();
    c.moveTo(x - 15 * s, gy - 64 * s);
    c.lineTo(x, gy - 84 * s);
    c.lineTo(x + 15 * s, gy - 64 * s);
    c.closePath();
    c.fill();
    // Spinning sails
    c.translate(x, gy - 58 * s);
    c.rotate(this.t * (0.45 + ((this.settings?.spring_wind ?? 35) / 100) * 1.15));
    for (let i = 0; i < 4; i++) {
      c.rotate(Math.PI * 0.5);
      c.strokeStyle = '#6B4226';
      c.lineWidth = 2.6 * s;
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(0, -48 * s);
      c.stroke();
      c.fillStyle = '#FFF9EE';
      c.fillRect(2 * s, -46 * s, 11 * s, 32 * s);
    }
    c.fillStyle = '#5D4037';
    c.beginPath();
    c.arc(0, 0, 4.2 * s, 0, Math.PI * 2);
    c.fill();
    c.restore();
  }

  private drawSpringCottage(c: CanvasRenderingContext2D, x: number, gy: number) {
    const s = this.d * 0.9;
    c.save();
    c.fillStyle = '#FAF3E8';
    c.fillRect(x - 36 * s, gy - 36 * s, 72 * s, 42 * s);
    // Warm roof
    c.fillStyle = '#B85A3A';
    c.beginPath();
    c.moveTo(x - 42 * s, gy - 34 * s);
    c.lineTo(x, gy - 66 * s);
    c.lineTo(x + 42 * s, gy - 34 * s);
    c.closePath();
    c.fill();
    // Door
    c.fillStyle = '#6B4226';
    c.fillRect(x - 8 * s, gy - 16 * s, 16 * s, 22 * s);
    // Glowing sunlit windows
    c.fillStyle = this.nightF > 0.4 ? '#FFD166' : '#8ECAE6';
    c.fillRect(x - 28 * s, gy - 24 * s, 12 * s, 12 * s);
    c.fillRect(x + 16 * s, gy - 24 * s, 12 * s, 12 * s);
    c.restore();
  }

  private drawMeadowAndFlowers(c: CanvasRenderingContext2D) {
    const grassTop = this.nightF > 0.5 ? '#26533B' : '#56B856';
    const grassDeep = this.nightF > 0.5 ? '#153425' : '#2E8540';
    const g = c.createLinearGradient(0, this.h * 0.84, 0, this.h);
    g.addColorStop(0, grassTop);
    g.addColorStop(1, grassDeep);
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(0, this.h);
    for (let x = 0; x <= this.w + 24; x += 24) {
      c.lineTo(x, this.groundYAt(x));
    }
    c.lineTo(this.w, this.h);
    c.closePath();
    c.fill();

    // Settled petals on grass
    for (const gp of this.groundPetals) {
      const fade = gp.life > gp.maxLife * 0.75 ? Math.max(0, 1 - (gp.life - gp.maxLife * 0.75) / (gp.maxLife * 0.25)) : 1;
      c.save();
      c.globalAlpha = fade * 0.85;
      c.translate(gp.x, this.groundYAt(gp.x) + gp.yOff);
      c.rotate(gp.rot);
      c.fillStyle = gp.color;
      c.beginPath();
      c.ellipse(0, 0, gp.size * 0.8, gp.size * 0.45, 0, 0, Math.PI * 2);
      c.fill();
      c.restore();
    }

    // Dynamic growing grass blades + high-contrast freshly mowed turf strip
    const windAmt = (this.settings?.spring_wind ?? 35) / 100 + this.gustBoost * 0.8;
    const baseGrassCol = this.nightF > 0.5 ? '#2F6F49' : '#3DA449';
    const tallGrassCol = this.nightF > 0.5 ? '#3C8A5A' : '#58C456';
    const mowedDarkCol = this.nightF > 0.5 ? '#1B4B2E' : '#267A37';
    const mowedLightCol = this.nightF > 0.5 ? '#27683F' : '#5FD35E';
    const mowedEdgeCol = this.nightF > 0.5 ? '#438F5C' : '#9BF08A';
    const count = this.grassHeights.length;
    const cellW = this.w / (count - 1);

    // Draw contrasted manicured turf strip along freshly cut cells
    for (let i = 0; i < count - 1; i++) {
      const gh = (this.grassHeights[i] + this.grassHeights[i + 1]) * 0.5;
      if (gh < 0.34) {
        const strength = Math.max(0, Math.min(1, (0.34 - gh) / 0.22));
        const x0 = i * cellW;
        const x1 = x0 + cellW + 1;
        const y0 = this.groundYAt(x0);
        const y1 = this.groundYAt(x1);
        const depth = (6.5 + strength * 7.5) * this.d;
        const stripeEven = (Math.floor(i / 2) % 2) === 0;
        c.save();
        c.globalAlpha = strength * (this.nightF > 0.5 ? 0.62 : 0.78);
        c.fillStyle = stripeEven ? mowedDarkCol : mowedLightCol;
        c.beginPath();
        c.moveTo(x0, y0 - 1.2 * this.d);
        c.lineTo(x1, y1 - 1.2 * this.d);
        c.lineTo(x1, y1 + depth);
        c.lineTo(x0, y0 + depth);
        c.closePath();
        c.fill();
        // Crisp freshly-cut crown highlight right on the mowed edge
        c.globalAlpha = strength * (this.nightF > 0.5 ? 0.36 : 0.68);
        c.strokeStyle = mowedEdgeCol;
        c.lineWidth = Math.max(1.2, 2.0 * this.d);
        c.beginPath();
        c.moveTo(x0, y0 - 0.8 * this.d);
        c.lineTo(x1, y1 - 0.8 * this.d);
        c.stroke();
        c.restore();
      }
    }

    c.lineCap = 'round';
    for (let i = 0; i < count; i++) {
      const gx = i * cellW;
      const gy = this.groundYAt(gx);
      const gh = this.grassHeights[i]; // 0.06 (freshly mowed) .. 1.0 (tall lush)
      const bladeH = (2.8 + gh * 20.5 + (i % 3) * 1.5 * gh) * this.d;
      const sway = Math.sin(this.t * (2.2 + (i % 5) * 0.14) + i * 0.65) * (2.2 + 9 * windAmt) * gh * this.d;
      c.strokeStyle = gh < 0.24 ? (i % 2 === 0 ? mowedDarkCol : mowedLightCol) : gh > 0.55 ? tallGrassCol : baseGrassCol;
      c.lineWidth = Math.max(1.2, (1.5 + gh * 0.88) * this.d);
      c.beginPath();
      c.moveTo(gx, gy + 2 * this.d);
      c.quadraticCurveTo(gx + sway * 0.4, gy - bladeH * 0.55, gx + sway, gy - bladeH);
      c.stroke();
      // Second fine companion blade for lushness when tall
      if (gh > 0.36) {
        const s2 = sway * 0.72 + ((i % 2 === 0 ? 1 : -1) * 2.2 * this.d);
        c.beginPath();
        c.moveTo(gx + 2.2 * this.d, gy + 2 * this.d);
        c.quadraticCurveTo(gx + 2.2 * this.d + s2 * 0.35, gy - bladeH * 0.46, gx + 2.2 * this.d + s2, gy - bladeH * 0.82);
        c.stroke();
      }
    }

    // Blooming interactive flowers
    for (const f of this.flowers) {
      const fy = this.groundYAt(f.x);
      const sway = Math.sin(this.t * 2.1 + f.swayPhase) * (3 + 7 * windAmt) * this.d;
      const h = f.height * f.scale;
      const hx = f.x + sway;
      const hy = fy - h;
      const r = (5.5 + (f.kind === 1 ? 1.5 : 0)) * this.d * f.scale * (1 + f.growPop * 0.25);

      c.strokeStyle = '#2F855A';
      c.lineWidth = Math.max(1.5, 2.2 * this.d * f.scale);
      c.beginPath();
      c.moveTo(f.x, fy + 2 * this.d);
      c.quadraticCurveTo(f.x + sway * 0.3, fy - h * 0.5, hx, hy);
      c.stroke();

      c.save();
      c.translate(hx, hy);
      if (f.kind === 0) {
        // Tulip cup
        c.fillStyle = f.color;
        c.beginPath();
        c.arc(0, 0, r, 0, Math.PI);
        c.lineTo(-r, -r * 0.9);
        c.lineTo(-r * 0.35, -r * 0.4);
        c.lineTo(0, -r * 1.05);
        c.lineTo(r * 0.35, -r * 0.4);
        c.lineTo(r, -r * 0.9);
        c.closePath();
        c.fill();
      } else {
        // Daisy / poppy / sakura petals
        c.fillStyle = f.color;
        const n = f.kind === 1 ? 7 : 5;
        for (let k = 0; k < n; k++) {
          const ang = (k / n) * Math.PI * 2 + f.swayPhase;
          c.beginPath();
          c.ellipse(Math.cos(ang) * r * 0.65, Math.sin(ang) * r * 0.65, r * 0.52, r * 0.34, ang, 0, Math.PI * 2);
          c.fill();
        }
        c.fillStyle = f.centerColor;
        c.beginPath();
        c.arc(0, 0, r * 0.4, 0, Math.PI * 2);
        c.fill();
      }
      c.restore();
    }
  }

  private drawKites(c: CanvasRenderingContext2D) {
    for (const kt of this.kites) {
      const s = kt.size;
      // Curved string down to meadow
      c.strokeStyle = 'rgba(255, 255, 255, 0.55)';
      c.lineWidth = Math.max(0.8, 1.1 * this.d);
      c.beginPath();
      c.moveTo(kt.anchorX, this.groundYAt(kt.anchorX));
      c.quadraticCurveTo((kt.anchorX + kt.x) * 0.5 - 18 * s, (this.h * 0.8 + kt.y) * 0.5, kt.x, kt.y);
      c.stroke();

      // Fluttering tail with ribbons
      c.strokeStyle = kt.tailColor;
      c.lineWidth = 2.0 * s;
      c.beginPath();
      c.moveTo(kt.x, kt.y + 18 * s);
      const tx = kt.x - 16 * s;
      c.quadraticCurveTo(tx + Math.sin(this.t * 6 + kt.phase) * 14 * s, kt.y + 42 * s, tx - 14 * s, kt.y + 68 * s + Math.cos(this.t * 5) * 8 * s);
      c.stroke();

      // Diamond kite body
      c.save();
      c.translate(kt.x, kt.y);
      c.rotate(Math.sin(this.t * 2 + kt.phase) * 0.16 + 0.18);
      c.fillStyle = kt.colorA;
      c.beginPath();
      c.moveTo(0, -18 * s);
      c.lineTo(14 * s, 0);
      c.lineTo(0, 20 * s);
      c.closePath();
      c.fill();
      c.fillStyle = kt.colorB;
      c.beginPath();
      c.moveTo(0, -18 * s);
      c.lineTo(-14 * s, 0);
      c.lineTo(0, 20 * s);
      c.closePath();
      c.fill();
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
      c.beginPath(); c.ellipse(fx + pawR * 0.4, fy, pawR * 1.25, pawR * 0.72, 0, 0, Math.PI * 2); c.fill();
    }
  }

  private drawBirds(c: CanvasRenderingContext2D) {
    this.ensureMowerSprites();
    const ready = (img: HTMLImageElement | null) => img && img.complete && img.naturalWidth > 0;
    for (const b of this.birds) {
      const useRobin = (b.species % 2) === 1;
      const img = useRobin ? this.spBirdRobinImg : this.spBirdBlueImg;
      if (!ready(img)) continue;
      const s = b.size * 1.15;
      const flap = Math.sin(b.wingPhase);
      const bobY = flap * 2.8 * s;
      const pitch = flap * 0.08;
      const w = (useRobin ? 44 : 42) * s;
      const h = w * (img!.naturalHeight / img!.naturalWidth);

      c.save();
      c.translate(b.x, b.y + bobY);
      c.scale(b.dir, 1);
      c.rotate(pitch);
      if (useRobin) {
        drawRigBirdRobin(c, img, -w * 0.5, -h * 0.5, w, h, b.wingPhase);
      } else {
        drawRigBirdBlue(c, img, -w * 0.5, -h * 0.5, w, h, b.wingPhase);
      }
      c.restore();
    }
  }

  private drawDuckFamily(c: CanvasRenderingContext2D) {
    this.ensureMowerSprites();
    const ready = (img: HTMLImageElement | null) => img && img.complete && img.naturalWidth > 0;
    const df = this.duckFamily;
    const baseY = this.isWaterScene() ? this.waterTopY() + 26 * this.d : this.groundYAt(df.x) - 1 * this.d;
    const s = this.d * 1.05;
    const onWater = this.isWaterScene();

    const drawOneDuck = (x: number, y: number, isMom: boolean, idx: number) => {
      const img = isMom ? this.spDuckMomImg : this.spDucklingImg;
      if (!ready(img)) return;
      const bobRot = Math.sin(df.bobPhase - idx * 0.9) * 0.065;
      const bobSq = 1 + Math.sin(df.bobPhase * 2 - idx) * 0.025;
      const w = (isMom ? 56 : 32) * s;
      const h = w * (img!.naturalHeight / img!.naturalWidth);

      if (onWater) {
        c.strokeStyle = 'rgba(255,255,255,0.44)';
        c.lineWidth = 1.2 * s;
        c.beginPath();
        c.ellipse(x - df.dir * 5 * s, y + 1 * s, w * 0.42, 3.2 * s, 0, 0, Math.PI * 2);
        c.stroke();
      } else {
        c.fillStyle = 'rgba(0,0,0,0.20)';
        c.beginPath();
        c.ellipse(x, y + 1.5 * s, w * 0.36, 3.2 * s, 0, 0, Math.PI * 2);
        c.fill();
      }

      c.save();
      c.translate(x, y);
      c.scale(df.dir, bobSq);
      c.rotate(bobRot * 0.55);
      if (isMom) {
        drawRigDuckMom(c, img, -w * 0.5, -h * 0.88, w, h, df.bobPhase, 0, this.t);
      } else {
        drawRigDuckling(c, img, -w * 0.5, -h * 0.88, w, h, df.bobPhase - idx * 0.9, this.t);
      }
      c.restore();
    };

    if (this.momDuckAlive) {
      drawOneDuck(df.x, baseY + Math.sin(df.bobPhase) * 2.0 * s, true, 0);
    }
    for (let k = 1; k <= df.ducklings; k++) {
      if (!this.ducklingAlive[k - 1]) continue;
      const dx = df.x - df.dir * (30 + k * 21) * s;
      drawOneDuck(dx, baseY + Math.sin(df.bobPhase - k * 1.1) * 1.8 * s, false, k);
    }
  }

  private drawDeadDucks(c: CanvasRenderingContext2D) {
    this.ensureMowerSprites();
    const ready = (img: HTMLImageElement | null) => img && img.complete && img.naturalWidth > 0;
    const s = this.d * 1.05;
    for (const dd of this.deadDucks) {
      const img = dd.isMom ? this.spDuckMomImg : this.spDucklingImg;
      if (!ready(img)) continue;
      const fade = dd.landed && dd.deadTimer > 1.55
        ? Math.max(0, 1 - (dd.deadTimer - 1.55) / 0.45)
        : 1;
      if (fade <= 0.01) continue;
      const w = (dd.isMom ? 56 : 32) * s;
      const h = w * (img!.naturalHeight / img!.naturalWidth);

      c.save();
      c.globalAlpha = fade;
      if (dd.landed) {
        c.fillStyle = 'rgba(0,0,0,0.22)';
        c.beginPath();
        c.ellipse(dd.x, dd.floorY + 2 * s, w * 0.36, 3.2 * s, 0, 0, Math.PI * 2);
        c.fill();
      }
      c.translate(dd.x, dd.y - (dd.landed ? h * 0.35 : 0));
      c.scale(dd.dir, 1);
      c.rotate(dd.rot);
      c.drawImage(img!, -w * 0.5, -h * 0.5, w, h);
      c.restore();
    }
  }

  private drawFrogs(c: CanvasRenderingContext2D) {
    this.ensureMowerSprites();
    const ready = this.spFrogImg && this.spFrogImg.complete && this.spFrogImg.naturalWidth > 0;
    if (this.isWaterScene()) {
      for (const lp of this.lilyPads) {
        const px = this.w * lp.xRatio;
        const py = this.waterTopY() + lp.yOff * this.h;
        c.save();
        c.translate(px, py);
        c.fillStyle = '#2F855A';
        c.beginPath();
        c.ellipse(0, 0, lp.r * this.d, lp.r * 0.36 * this.d, 0, lp.rot, lp.rot + Math.PI * 1.82);
        c.lineTo(0, 0);
        c.closePath();
        c.fill();
        if (lp.hasLotus) {
          c.fillStyle = '#F9A8D4';
          for (let k = 0; k < 5; k++) {
            const ang = (k / 5) * Math.PI * 2;
            c.beginPath();
            c.ellipse(Math.cos(ang) * 5 * this.d, -3 * this.d + Math.sin(ang) * 2.5 * this.d, 5.5 * this.d, 3 * this.d, ang * 0.3, 0, Math.PI * 2);
            c.fill();
          }
          c.fillStyle = '#FDE047';
          c.beginPath(); c.arc(0, -3 * this.d, 2.5 * this.d, 0, Math.PI * 2); c.fill();
        }
        c.restore();
      }
    }
    if (!ready) return;

    for (const fr of this.frogs) {
      const s = fr.size * 1.12;
      const basePy = this.isWaterScene()
        ? this.waterTopY() + this.lilyPads[fr.padIndex].yOff * this.h
        : this.groundYAt(fr.x);
      const hopArc = fr.jumping ? Math.sin(fr.jumpProg * Math.PI) * 38 * s : 0;
      const stretch = fr.jumping ? Math.sin(fr.jumpProg * Math.PI) : 0;
      const croakPulse = fr.croakTimer > 0 ? Math.sin(this.t * 20) * 0.08 : 0;
      const breath = Math.sin(this.t * 3.1 + fr.padIndex) * 0.03;
      const pitch = fr.jumping ? (fr.jumpProg - 0.5) * 0.78 : -0.04;
      const w = 36 * s;
      const h = w * (this.spFrogImg!.naturalHeight / this.spFrogImg!.naturalWidth);

      c.fillStyle = `rgba(0,0,0,${(0.20 * Math.max(0.35, 1 - hopArc / (55 * s))).toFixed(3)})`;
      c.beginPath();
      c.ellipse(fr.x, basePy + 1.5 * s, w * 0.34, 2.8 * s, 0, 0, Math.PI * 2);
      c.fill();

      const jumpNorm = fr.jumping ? Math.sin(fr.jumpProg * Math.PI) : 0;
      const croakNorm = fr.croakTimer > 0 ? Math.abs(Math.sin(this.t * 18)) : 0;
      c.save();
      c.translate(fr.x, basePy - hopArc);
      c.scale(fr.dir * (1 + stretch * 0.08), 1 - stretch * 0.04 + breath * 0.4);
      c.rotate(pitch * 0.85);
      drawRigFrog(c, this.spFrogImg, -w * 0.5, -h * 0.90, w, h, fr.jumping, jumpNorm, croakNorm, this.t, fr.padIndex);
      c.restore();
    }
  }

  private drawRabbits(c: CanvasRenderingContext2D) {
    this.ensureMowerSprites();
    if (!this.spRabbitImg || !this.spRabbitImg.complete || this.spRabbitImg.naturalWidth === 0) return;
    for (const r of this.rabbits) {
      const gy = this.groundYAt(r.x);
      const y = gy - r.jumpY;
      const s = r.size * 1.15;
      const air = r.jumpY > 1 * this.d;
      const breath = Math.sin(this.t * 3.2 + r.coat) * 0.03;
      const w = 52 * s;
      const h = w * (this.spRabbitImg.naturalHeight / this.spRabbitImg.naturalWidth);

      const shScale = Math.max(0.35, 1 - r.jumpY / (120 * this.d));
      c.fillStyle = `rgba(0, 0, 0, ${(0.22 * shScale).toFixed(3)})`;
      c.beginPath();
      c.ellipse(r.x, gy + 1.5 * s, w * 0.34 * shScale, 3.8 * s * shScale, 0, 0, Math.PI * 2);
      c.fill();

      c.save();
      c.translate(r.x, y);
      c.scale(r.dir, 1);
      if (r.dragging) {
        c.translate(0, -h * 0.45);
        c.rotate(Math.sin(this.t * 14) * 0.14);
        c.translate(0, h * 0.45);
      } else if (air) {
        const pitch = Math.max(-0.32, Math.min(0.28, -r.jumpVy / (520 * this.d)));
        c.rotate(pitch);
        c.scale(1.06, 0.96);
      } else if ((r.crouchTimer ?? 0) > 0) {
        c.scale(1.10, 0.84);
      } else if ((r.recoverTimer ?? 0) > 0) {
        const sq = Math.max(0, Math.min(1, (r.recoverTimer ?? 0) / 0.28));
        c.scale(1 + sq * 0.09, 1 - sq * 0.11);
      } else {
        c.scale(1 + breath * 0.5, 1 + breath);
      }
      drawRigRabbit(c, this.spRabbitImg, -w * 0.5, -h * 0.90, w, h, this.t * 10 + r.coat, air, this.t, r.coat);
      c.restore();
    }
  }

  private drawGardeners(c: CanvasRenderingContext2D) {
    this.ensureMowerSprites();
    const ready = (img: HTMLImageElement | null) => img && img.complete && img.naturalWidth > 0;
    for (const g of this.gardeners) {
      const isWoman = (g.style % 2) === 1;
      const img = isWoman ? this.spGardenerWomanImg : this.spGardenerManImg;
      if (!ready(img)) continue;
      const gy = this.groundYAt(g.x);
      const y = gy - g.jumpY;
      const s = g.size * 1.15;
      const paused = (g.pauseTimer ?? 0) > 0;
      const walking = !paused && (g.phase !== 1 || g.mode === 2);
      const ph = g.stridePhase;
      const bob = walking ? Math.abs(Math.sin(ph)) * 3.0 * s : Math.sin(this.t * 2.0 + g.style) * 0.8 * s;
      const swayRot = walking ? Math.sin(ph) * 0.055 : Math.sin(this.t * 1.6 + g.style) * 0.025;
      const h = (isWoman ? 74 : 78) * s;
      const w = h * (img!.naturalWidth / img!.naturalHeight);

      if (g.mode === 3 && g.phase === 1) {
        c.fillStyle = '#D9534F'; c.fillRect(g.x - 24 * s, gy - 3 * s, 48 * s, 6 * s);
        c.fillStyle = '#FAF8F5';
        for (let bx = -20; bx <= 16; bx += 10) c.fillRect(g.x + bx * s, gy - 3 * s, 5 * s, 6 * s);
      }

      const shS = Math.max(0.35, Math.min(1, 1 - g.jumpY / (160 * this.d)));
      c.fillStyle = `rgba(0, 0, 0, ${(0.22 * shS).toFixed(3)})`;
      c.beginPath();
      c.ellipse(g.x, gy + 2 * s, 16 * s * shS, 3.6 * s * shS, 0, 0, Math.PI * 2);
      c.fill();

      c.save();
      c.translate(g.x, y - bob);
      c.scale(g.dir, 1);
      c.rotate(swayRot * 0.45 + (g.phase === 1 && g.mode === 0 ? 0.04 : 0));
      if (isWoman) {
        drawRigGardenerWoman(c, img, -w * 0.5, -h * 0.96, w, h, ph, walking, this.t);
      } else {
        drawRigGardenerMan(c, img, -w * 0.5, -h * 0.96, w, h, ph, walking, g.phase === 1 && g.mode === 0, this.t);
      }
      // Gentle watering droplets when tending flowers
      if (g.phase === 1 && g.mode === 0 && !isWoman) {
        c.fillStyle = 'rgba(125,211,252,0.82)';
        for (let k = 0; k < 4; k++) {
          const dtDrop = (this.t * 2.2 + k * 0.25) % 1;
          c.beginPath();
          c.arc(w * 0.42 + dtDrop * 5 * s, -h * 0.36 + dtDrop * 20 * s, 1.4 * s, 0, Math.PI * 2);
          c.fill();
        }
      }
      c.restore();
    }
  }

  private drawButterflies(c: CanvasRenderingContext2D) {
    for (const bf of this.butterflies) {
      const sp = BUTTERFLY_SPECIES[bf.species];
      const s = bf.scale * 1.08;
      const flap1 = Math.abs(Math.cos(bf.wingPhase));
      const flap2 = Math.abs(Math.cos(bf.wingPhase - 0.35));
      c.save();
      c.translate(bf.x, bf.y);
      c.rotate(Math.atan2(bf.vy, bf.vx || 1) * 0.22);
      for (const side of [-1, 1]) {
        // Forewing
        c.save();
        c.scale(side * (0.22 + flap1 * 0.78), 1);
        c.fillStyle = sp.outer;
        c.beginPath();
        c.moveTo(0, -1 * s);
        c.bezierCurveTo(6 * s, -12 * s, 16 * s, -8 * s, 13 * s, -0.5 * s);
        c.bezierCurveTo(9 * s, 1.5 * s, 3 * s, 1 * s, 0, 0);
        c.closePath();
        c.fill();
        c.fillStyle = sp.inner;
        c.beginPath(); c.ellipse(6.5 * s, -4.5 * s, 3.6 * s, 2.4 * s, -0.35, 0, Math.PI * 2); c.fill();
        c.restore();
        // Hindwing with slight phase lag
        c.save();
        c.scale(side * (0.25 + flap2 * 0.75), 1);
        c.fillStyle = sp.outer;
        c.beginPath(); c.ellipse(5.5 * s, 4.2 * s, 6.2 * s, 4.6 * s, 0.35, 0, Math.PI * 2); c.fill();
        c.fillStyle = sp.inner;
        c.beginPath(); c.arc(5 * s, 4 * s, 2.1 * s, 0, Math.PI * 2); c.fill();
        c.restore();
      }
      // Segmented body & curled antennae
      c.fillStyle = sp.rim;
      c.beginPath(); c.ellipse(0, 0, 1.3 * s, 6.4 * s, 0, 0, Math.PI * 2); c.fill();
      c.strokeStyle = sp.rim; c.lineWidth = 0.8 * s;
      c.beginPath(); c.moveTo(-0.4 * s, -5.8 * s); c.quadraticCurveTo(-3 * s, -10.5 * s, -4.2 * s, -9.8 * s); c.moveTo(0.4 * s, -5.8 * s); c.quadraticCurveTo(3 * s, -10.5 * s, 4.2 * s, -9.8 * s); c.stroke();
      c.restore();
    }
  }

  private drawBees(c: CanvasRenderingContext2D) {
    for (const bee of this.bees) {
      const s = this.d * 1.05;
      c.save();
      c.translate(bee.x, bee.y);
      c.scale(bee.dir, 1);
      // Translucent double figure-8 fluttering wings
      const wOff = Math.sin(bee.wingPhase) * 2.2 * s;
      c.fillStyle = 'rgba(240, 250, 255, 0.74)';
      c.beginPath(); c.ellipse(-1.2 * s, -4.8 * s + wOff, 4.6 * s, 2.4 * s, -0.4, 0, Math.PI * 2); c.fill();
      c.fillStyle = 'rgba(224, 242, 254, 0.56)';
      c.beginPath(); c.ellipse(0.8 * s, -4 * s - wOff * 0.7, 3.6 * s, 1.9 * s, 0.25, 0, Math.PI * 2); c.fill();
      // Dangling pollen legs
      c.strokeStyle = '#1E293B'; c.lineWidth = 0.9 * s;
      c.beginPath(); c.moveTo(-1 * s, 2.8 * s); c.lineTo(-2 * s, 5.2 * s); c.moveTo(1.5 * s, 2.8 * s); c.lineTo(1.8 * s, 5 * s); c.stroke();
      // Stinger + fuzzy striped abdomen + head & antennae
      c.fillStyle = '#1E293B';
      c.beginPath(); c.moveTo(-5 * s, 0); c.lineTo(-7.2 * s, 0.4 * s); c.lineTo(-5 * s, 1 * s); c.fill();
      c.fillStyle = '#FACC15'; c.beginPath(); c.ellipse(-0.4 * s, 0, 5.3 * s, 3.7 * s, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#1E293B'; c.fillRect(-3.2 * s, -3 * s, 1.5 * s, 6 * s); c.fillRect(-0.2 * s, -3.5 * s, 1.6 * s, 7 * s);
      c.beginPath(); c.arc(4.8 * s, -0.4 * s, 2.2 * s, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#1E293B'; c.lineWidth = 0.7 * s;
      c.beginPath(); c.moveTo(6 * s, -1.8 * s); c.lineTo(8.2 * s, -4 * s); c.stroke();
      c.restore();
    }
  }

  private drawLadybugs(c: CanvasRenderingContext2D) {
    for (const lb of this.ladybugs) {
      const y = this.groundYAt(lb.x) - lb.flyY - 2 * this.d;
      const s = lb.size * 1.06;
      const step = Math.sin(this.t * 14 + lb.x * 0.2) * 0.9 * s;
      c.save();
      c.translate(lb.x, y);
      c.scale(lb.dir, 1);
      // Tiny articulated moving legs
      c.strokeStyle = '#111827'; c.lineWidth = 0.9 * s;
      for (let li = -1; li <= 1; li++) {
        c.beginPath(); c.moveTo(li * 2.2 * s, 0); c.lineTo(li * 2.8 * s + (li % 2 === 0 ? step : -step), 2 * s); c.stroke();
      }
      // Glossy red wing-cover (elytra)
      c.fillStyle = '#DC2626'; c.beginPath(); c.arc(0, 0, 4.8 * s, Math.PI, Math.PI * 2); c.closePath(); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.35)'; c.beginPath(); c.ellipse(-1.2 * s, -3.2 * s, 2 * s, 0.9 * s, -0.25, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#111827';
      c.beginPath(); c.arc(3.8 * s, -0.6 * s, 1.9 * s, 0, Math.PI * 2); c.arc(-1.8 * s, -2.2 * s, 0.9 * s, 0, Math.PI * 2); c.arc(1.1 * s, -2.7 * s, 0.9 * s, 0, Math.PI * 2); c.arc(-3.1 * s, -1 * s, 0.65 * s, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#111827'; c.lineWidth = 0.7 * s;
      c.beginPath(); c.moveTo(5.2 * s, -1.6 * s); c.lineTo(7 * s, -3 * s); c.stroke();
      c.restore();
    }
  }

  private drawVinesAndDew(c: CanvasRenderingContext2D, style: number) {
    const windAmt = (this.settings?.spring_wind ?? 35) / 100 + this.gustBoost * 0.9;
    const bloomCol = style === 1 ? '#C084FC' : style === 2 ? '#86EFAC' : '#FFB7D5';
    const bloomAlt = style === 1 ? '#E9D5FF' : style === 2 ? '#FEF08A' : '#FFD6E7';

    for (let i = 0; i < this.vines.length; i++) {
      const v = this.vines[i];
      const sx = v.xRatio * this.w;
      const len = v.lenRatio * this.h;
      const sway = Math.sin(this.t * 1.45 + v.swayPhase) * (10 + 22 * windAmt) * this.d + this.tiltSmooth * 34 * this.d;

      c.strokeStyle = style === 2 ? '#2F855A' : '#5D4037';
      c.lineWidth = Math.max(1.6, 2.4 * this.d);
      c.beginPath();
      c.moveTo(sx, 0);
      c.quadraticCurveTo(sx + sway * 0.45, len * 0.5, sx + sway, len);
      c.stroke();

      for (let b = 0; b < v.bloomCount; b++) {
        const u = (b + 1) / (v.bloomCount + 0.5);
        const bx = sx + sway * u * u;
        const by = len * u;
        c.fillStyle = b % 2 === 0 ? bloomCol : bloomAlt;
        c.beginPath();
        c.arc(bx - 3 * this.d, by, 4.2 * this.d, 0, Math.PI * 2);
        c.arc(bx + 3.5 * this.d, by + 2 * this.d, 3.8 * this.d, 0, Math.PI * 2);
        c.fill();
      }
    }

    // Sparkling morning dew drops
    for (const dw of this.dewDrops) {
      c.fillStyle = 'rgba(200, 240, 255, 0.85)';
      c.beginPath();
      c.ellipse(dw.x, dw.y, dw.r * 0.8, dw.r * 1.25, 0, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#FFFFFF';
      c.beginPath();
      c.arc(dw.x - dw.r * 0.25, dw.y - dw.r * 0.35, dw.r * 0.32, 0, Math.PI * 2);
      c.fill();
    }
  }

  private drawPetals(c: CanvasRenderingContext2D) {
    for (const p of this.petals) {
      c.save();
      c.translate(p.x, p.y);
      c.rotate(p.rot);
      c.scale(1, Math.max(0.25, Math.abs(Math.cos(p.flip))));
      c.fillStyle = p.color;
      c.beginPath();
      if (p.kind === 2) {
        c.moveTo(-p.size, 0);
        c.quadraticCurveTo(0, -p.size * 0.7, p.size, 0);
        c.quadraticCurveTo(0, p.size * 0.7, -p.size, 0);
      } else {
        c.ellipse(0, 0, p.size * 0.85, p.size * 0.52, 0, 0, Math.PI * 2);
      }
      c.fill();
      c.restore();
    }
  }

  private drawDandelions(c: CanvasRenderingContext2D) {
    for (const dn of this.dandelions) {
      const s = dn.size;
      c.save();
      c.translate(dn.x, dn.y);
      c.rotate(dn.rot);
      c.strokeStyle = 'rgba(255, 255, 255, 0.82)';
      c.lineWidth = Math.max(0.7, 0.9 * s);
      c.beginPath();
      c.moveTo(0, 4 * s);
      c.lineTo(0, -4 * s);
      for (let k = -2; k <= 2; k++) {
        c.moveTo(0, -4 * s);
        c.lineTo(k * 2.6 * s, -8.5 * s);
      }
      c.stroke();
      c.fillStyle = '#FFFFFF';
      c.beginPath();
      c.arc(0, 4.5 * s, 1.3 * s, 0, Math.PI * 2);
      c.fill();
      c.restore();
    }
  }

  private drawPollen(c: CanvasRenderingContext2D) {
    c.fillStyle = this.nightF > 0.5 ? 'rgba(254, 240, 138, 0.28)' : 'rgba(255, 245, 175, 0.58)';
    for (const po of this.pollen) {
      c.beginPath();
      c.arc(po.x, po.y, po.r, 0, Math.PI * 2);
      c.fill();
    }
  }

  private drawRain(c: CanvasRenderingContext2D) {
    c.strokeStyle = 'rgba(220, 242, 255, 0.45)';
    c.lineWidth = Math.max(1.0, 1.25 * this.d);
    c.beginPath();
    for (const rd of this.rainDrops) {
      c.moveTo(rd.x, rd.y);
      c.lineTo(rd.x + 2.5 * this.d, rd.y + rd.len);
    }
    c.stroke();
  }

  private drawBubbles(c: CanvasRenderingContext2D) {
    for (const b of this.bubbles) {
      c.save();
      c.fillStyle = `hsla(${(b.hue + this.t * 40) % 360}, 90%, 82%, 0.18)`;
      c.strokeStyle = `hsla(${(b.hue + this.t * 50) % 360}, 95%, 90%, 0.62)`;
      c.lineWidth = Math.max(1.0, 1.4 * this.d);
      c.beginPath();
      c.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      c.fill();
      c.stroke();
      c.fillStyle = 'rgba(255, 255, 255, 0.72)';
      c.beginPath();
      c.ellipse(b.x - b.r * 0.34, b.y - b.r * 0.34, b.r * 0.24, b.r * 0.14, -0.7, 0, Math.PI * 2);
      c.fill();
      c.restore();
    }
  }

  private drawFireflies(c: CanvasRenderingContext2D) {
    for (const ff of this.fireflies) {
      const glow = Math.max(0, Math.sin(ff.phase));
      if (glow < 0.08) continue;
      c.fillStyle = `rgba(253, 224, 71, ${glow * 0.24 * this.nightF})`;
      c.beginPath();
      c.arc(ff.x, ff.y, 10 * this.d, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = `rgba(254, 249, 195, ${glow * 0.9 * this.nightF})`;
      c.beginPath();
      c.arc(ff.x, ff.y, 2.2 * this.d, 0, Math.PI * 2);
      c.fill();
    }
  }

  private drawRipples(c: CanvasRenderingContext2D) {
    for (const rp of this.ripples) {
      const a = 1 - rp.life / rp.maxLife;
      c.save();
      c.globalAlpha = Math.max(0, a);
      c.strokeStyle = rp.color;
      c.lineWidth = Math.max(0.9, 1.3 * this.d);
      c.beginPath();
      c.ellipse(rp.x, rp.y, rp.r, rp.r * 0.38, 0, 0, Math.PI * 2);
      c.stroke();
      c.restore();
    }
  }

  private drawPopups(c: CanvasRenderingContext2D) {
    for (const pp of this.popups) {
      const a = Math.max(0, 1 - pp.life / pp.maxLife);
      c.save();
      c.globalAlpha = a;
      c.translate(pp.x, pp.y);
      c.fillStyle = pp.color;
      if (pp.kind === 'note') {
        c.font = `bold ${Math.round(pp.size)}px sans-serif`;
        c.fillText('♪', 0, 0);
      } else if (pp.kind === 'heart') {
        const s = pp.size * 0.6;
        c.beginPath();
        c.moveTo(0, s * 0.8);
        c.bezierCurveTo(-s * 1.4, -s * 0.2, -s * 0.7, -s * 1.4, 0, -s * 0.4);
        c.bezierCurveTo(s * 0.7, -s * 1.4, s * 1.4, -s * 0.2, 0, s * 0.8);
        c.fill();
      } else if (pp.kind === 'feather') {
        c.rotate(pp.rot + pp.life * 2);
        c.beginPath();
        c.ellipse(0, 0, pp.size * 0.8, pp.size * 0.28, 0, 0, Math.PI * 2);
        c.fill();
      } else if (pp.kind === 'drop') {
        c.beginPath();
        c.ellipse(0, 0, pp.size * 0.22, pp.size * 0.42, 0, 0, Math.PI * 2);
        c.fill();
      } else {
        c.beginPath();
        c.arc(0, 0, pp.size * 0.55, 0, Math.PI * 2);
        c.fill();
      }
      c.restore();
    }
  }

  private drawLawnMower(c: CanvasRenderingContext2D) {
    // 1. Warm exhaust steam & subtle smoke puffs (trailing behind & above stack)
    for (const sm of this.mower.smoke) {
      const pLife = sm.life / sm.maxLife;
      const fadeIn = Math.min(1, pLife / 0.14);
      const fadeOut = Math.max(0, 1 - pLife);
      const a = fadeIn * fadeOut * (sm.kind === 1 ? 0.34 : 0.44);
      c.fillStyle = sm.kind === 1
        ? `rgba(218, 224, 232, ${a.toFixed(3)})`
        : `rgba(248, 250, 252, ${a.toFixed(3)})`;
      c.beginPath();
      c.arc(sm.x, sm.y, sm.r, 0, Math.PI * 2);
      c.fill();
      if (pLife < 0.5) {
        c.fillStyle = `rgba(255, 255, 255, ${(a * 0.42).toFixed(3)})`;
        c.beginPath();
        c.arc(sm.x - sm.r * 0.25, sm.y - sm.r * 0.25, sm.r * 0.5, 0, Math.PI * 2);
        c.fill();
      }
    }

    if (!this.mower.active) return;

    this.ensureMowerSprites();
    // Strict rule: never fall back to primitive geometric drawing if PNG assets are not ready
    if (
      !this.mowerBodyImg || !this.mowerBodyImg.complete || this.mowerBodyImg.naturalWidth === 0 ||
      !this.mowerWheelRearImg || !this.mowerWheelRearImg.complete || this.mowerWheelRearImg.naturalWidth === 0 ||
      !this.mowerWheelFrontImg || !this.mowerWheelFrontImg.complete || this.mowerWheelFrontImg.naturalWidth === 0
    ) {
      return;
    }

    const s = this.d * 1.48;
    const x = this.mower.x;
    const gy = this.groundYAt(x);
    const slope = this.mower.smoothSlope;
    const susp = this.mower.suspY;
    const vib = Math.sin(this.t * 42) * 0.28 * s;
    const chY = susp + vib;

    // Exact verified anchors on mower_body_drawn.png (1033x813, aspect 1.2706)
    const bw = 152 * this.d;
    const bh = bw / 1.2706;
    const left = -bw * 0.5;
    const top = -bh * 0.9877;
    const rwX = left + 0.2735 * bw;
    const rwY = top + 0.8223 * bh;
    const rwR = 0.1302 * bw;
    const rwDrawR = 0.1333 * bw; // slight tuck under crimson fender arch for zero seam
    const fwX = left + 0.8320 * bw;
    const fwY = top + 0.8635 * bh;
    const fwR = 0.0987 * bw;
    const fwDrawR = 0.1018 * bw; // slight tuck under front frame for zero seam
    const hlX = left + 0.9051 * bw;
    const hlY = top + 0.5542 * bh + chY;
    const tlX = left + 0.1655 * bw;
    const tlY = top + 0.6255 * bh + chY;
    const suspTilt = Math.max(-0.036, Math.min(0.036, (this.mower.seatBounceY - susp) * 0.007));

    // Soft ground contact shadow anchored directly to meadow contour
    c.fillStyle = 'rgba(0, 0, 0, 0.26)';
    c.beginPath();
    c.ellipse(x, gy + 2.4 * this.d, bw * 0.43, 5.2 * this.d, slope, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = 'rgba(0, 0, 0, 0.13)';
    c.beginPath();
    c.ellipse(x, gy + 3.2 * this.d, bw * 0.49, 7.5 * this.d, slope, 0, Math.PI * 2);
    c.fill();

    c.save();
    c.translate(x, gy);
    c.rotate(slope);
    c.scale(this.mower.dir, 1);

    // Dusk/night headlight light beam cone
    if (this.nightF > 0.18 || this.duskF > 0.3) {
      const glowA = Math.min(0.46, Math.max(this.nightF * 0.44, this.duskF * 0.24));
      c.fillStyle = `rgba(255, 244, 178, ${(glowA * 0.38).toFixed(3)})`;
      c.beginPath();
      c.moveTo(hlX, hlY - 4 * this.d);
      c.lineTo(hlX + 128 * this.d, hlY - 26 * this.d);
      c.lineTo(hlX + 128 * this.d, 10 * this.d);
      c.lineTo(hlX, hlY + 4 * this.d);
      c.closePath();
      c.fill();
      c.fillStyle = `rgba(255, 250, 210, ${(glowA * 0.54).toFixed(3)})`;
      c.beginPath();
      c.moveTo(hlX, hlY - 3 * this.d);
      c.lineTo(hlX + 80 * this.d, hlY - 14 * this.d);
      c.lineTo(hlX + 80 * this.d, 4 * this.d);
      c.lineTo(hlX, hlY + 3 * this.d);
      c.closePath();
      c.fill();
    }

    // Animated hand-drawn grass & clover swoosh layers behind rear wheel & curling up behind basket
    const sprayReady = this.mowerGrassSprayImg && this.mowerGrassSprayImg.complete && this.mowerGrassSprayImg.naturalWidth > 0;
    const gsImg = sprayReady ? this.mowerGrassSprayImg! : null;
    // 5 spotless hand-inked sprites inside mower_grass_spray_drawn.png (966x790) [u0, v0, uw, vh]
    const clipSprites: readonly [number, number, number, number][] = [
      [866 / 966, 191 / 790, 22 / 966, 44 / 790], // sprout blade
      [901 / 966, 229 / 790, 29 / 966, 40 / 790], // meadow leaf
      [429 / 966, 584 / 790, 30 / 966, 36 / 790], // 3-leaf clover
      [24 / 966, 203 / 790, 22 / 966, 66 / 790],  // tall grass blade
      [589 / 966, 505 / 790, 27 / 966, 35 / 790], // 4-leaf clover
    ];

    const drawBasketClipBatch = (frontPass: boolean) => {
      if (!gsImg) return;
      const iw = gsImg.naturalWidth;
      const ih = gsImg.naturalHeight;
      for (const cl of this.mower.clippings) {
        if (cl.p < 0) continue;
        const isFront = cl.p >= 0.28;
        if (isFront !== frontPass) continue;
        const tB = cl.p;
        const inv = 1 - tB;
        const ln = cl.lane;
        const p0x = left + (0.045 + ln * 0.032) * bw;
        const p0y = top + (0.80 + ln * 0.030) * bh;
        const p1x = left + (-0.115 + ln * 0.040) * bw;
        const p1y = top + (0.56 - ln * 0.050) * bh;
        const p2x = left + (0.010 + ln * 0.042) * bw;
        const p2y = top + (0.27 + ln * 0.035) * bh;
        const p3x = left + (0.132 + ln * 0.038) * bw;
        const p3y = top + (0.625 + ln * 0.015) * bh;

        const bx = inv * inv * inv * p0x + 3 * inv * inv * tB * p1x + 3 * inv * tB * tB * p2x + tB * tB * tB * p3x;
        const by = inv * inv * inv * p0y + 3 * inv * inv * tB * p1y + 3 * inv * tB * tB * p2y + tB * tB * tB * p3y;
        const dx = 3 * inv * inv * (p1x - p0x) + 6 * inv * tB * (p2x - p1x) + 3 * tB * tB * (p3x - p2x);
        const dy = 3 * inv * inv * (p1y - p0y) + 6 * inv * tB * (p2y - p1y) + 3 * tB * tB * (p3y - p2y);
        const tang = Math.atan2(dy, dx);

        const sp = clipSprites[cl.sprite];
        const sx = sp[0] * iw;
        const sy = sp[1] * ih;
        const sw = sp[2] * iw;
        const sh = sp[3] * ih;
        const maxDim = Math.max(sw, sh);
        const drawScale = (bw * 0.095 * cl.scale * (0.85 + Math.sin(tB * Math.PI) * 0.30)) / maxDim;
        const dw = sw * drawScale;
        const dh = sh * drawScale;
        const fadeIn = Math.min(1, tB / 0.12);
        const fadeOut = tB > 0.88 ? Math.max(0, (1 - tB) / 0.12) : 1;

        c.save();
        c.globalAlpha = Math.max(0, Math.min(1, fadeIn * fadeOut * 0.96));
        c.translate(bx, by);
        c.rotate(tang + cl.phase + tB * cl.spin + Math.sin(tB * 9 + cl.phase) * 0.25);
        c.drawImage(gsImg, sx, sy, sw, sh, -dw * 0.5, -dh * 0.5, dw, dh);
        c.restore();
      }
    };

    if (gsImg && this.mower.sprayAlpha > 0.03) {
      // Low deck discharge swoosh behind rear wheel
      const chX = left + 0.44 * bw;
      const chYLocal = top + 0.90 * bh;
      const gw = bw * 0.26;
      const gh = gw / 1.2228;
      for (let layer = 0; layer < 2; layer++) {
        const ph = this.mower.sprayPhase + layer * 2.1;
        const pulse = 0.5 + 0.5 * Math.sin(ph);
        const layerAlpha = this.mower.sprayAlpha * (layer === 0 ? 0.42 + 0.32 * pulse : 0.26 + 0.30 * (1 - pulse));
        const sc = (layer === 0 ? 0.84 : 0.72) + pulse * 0.14;
        const shiftX = -gw * (0.76 + layer * 0.12) - pulse * 5 * this.d;
        const shiftY = -gh * 0.72 - pulse * 2.4 * this.d;
        c.save();
        c.globalAlpha = Math.max(0, Math.min(1, layerAlpha));
        c.translate(chX + shiftX, chYLocal + shiftY);
        c.rotate(-0.14 + Math.sin(ph * 0.8) * 0.08);
        c.scale(sc, sc);
        c.drawImage(gsImg, -gw * 0.25, -gh * 0.15, gw, gh);
        c.restore();
      }

      // Hero flipped grass wave curling UP behind the olive basket toward the top rim
      const aw = bw * 0.348;
      const ah = aw / 1.2228;
      for (let layer = 0; layer < 2; layer++) {
        const ph = this.mower.sprayPhase * 1.1 + layer * 2.6;
        const pulse = 0.5 + 0.5 * Math.sin(ph);
        const layerAlpha = this.mower.sprayAlpha * (layer === 0 ? 0.50 + 0.38 * pulse : 0.32 + 0.34 * (1 - pulse));
        const sc = (layer === 0 ? 0.96 : 0.88) + pulse * 0.10;
        const liftY = -pulse * 3.8 * this.d;
        const swayX = (-0.116 - layer * 0.012) * bw - pulse * 1.6 * this.d;
        c.save();
        c.globalAlpha = Math.max(0, Math.min(1, layerAlpha));
        c.translate(left + swayX + aw * 0.5, top + 0.382 * bh + liftY + ah * 0.5);
        c.rotate(Math.sin(ph * 0.9) * 0.055 + 0.04);
        c.scale(-sc, sc);
        c.drawImage(gsImg, -aw * 0.5, -ah * 0.5, aw, ah);
        c.restore();
      }
    }

    // Back-pass flying hand-drawn clippings emerging behind rear wheel / canvas bag
    drawBasketClipBatch(false);

    // 2. Rotating high-detail rear & front wheels strictly synced to ground travel
    c.save();
    c.translate(rwX, rwY);
    c.rotate(this.mower.wheelAngle);
    c.drawImage(this.mowerWheelRearImg, -rwDrawR, -rwDrawR, rwDrawR * 2, rwDrawR * 2);
    c.restore();

    c.save();
    c.translate(fwX, fwY);
    c.rotate(this.mower.wheelAngle * (rwR / fwR));
    c.drawImage(this.mowerWheelFrontImg, -fwDrawR, -fwDrawR, fwDrawR * 2, fwDrawR * 2);
    c.restore();

    // 3. Hand-drawn gardener & classic red tractor body on spring suspension + basket grass entry
    c.save();
    c.translate(0, chY);
    c.rotate(suspTilt);
    c.drawImage(this.mowerBodyImg, left, top, bw, bh);

    // 3a. Fresh hand-drawn cut grass mound peeking inside the olive basket cavity
    if (gsImg && this.mower.basketFill > 0.05) {
      c.save();
      c.beginPath();
      c.moveTo(left + 0.056 * bw, top + 0.563 * bh);
      c.lineTo(left + 0.110 * bw, top + 0.534 * bh);
      c.lineTo(left + 0.145 * bw, top + 0.547 * bh);
      c.lineTo(left + 0.228 * bw, top + 0.585 * bh);
      c.lineTo(left + 0.180 * bw, top + 0.595 * bh);
      c.lineTo(left + 0.157 * bw, top + 0.612 * bh);
      c.lineTo(left + 0.103 * bw, top + 0.590 * bh);
      c.closePath();
      c.clip();
      const fillBob = Math.sin(this.mower.sprayPhase * 1.6) * this.mower.sprayAlpha * 1.6 * this.d;
      const fillRise = this.mower.basketFill * 0.036 * bh;
      const mw = bw * 0.20;
      const mh = mw * (0.29 / 0.46);
      c.globalAlpha = Math.min(0.95, 0.45 + this.mower.basketFill * 0.5);
      c.drawImage(
        gsImg,
        gsImg.naturalWidth * 0.34,
        gsImg.naturalHeight * 0.69,
        gsImg.naturalWidth * 0.46,
        gsImg.naturalHeight * 0.29,
        left + 0.042 * bw,
        top + 0.555 * bh - fillRise + fillBob,
        mw,
        mh
      );
      c.restore();
    }

    // 3b. Over-the-top grass wave crest & flying blades/clovers plunging cleanly BEHIND the front basket lip
    if (gsImg && (this.mower.sprayAlpha > 0.03 || this.mower.clippings.some((cl) => cl.p >= 0.28))) {
      c.save();
      c.beginPath();
      c.moveTo(left - 0.42 * bw, top - 0.35 * bh);
      c.lineTo(left + 0.36 * bw, top - 0.35 * bh);
      c.lineTo(left + 0.36 * bw, top + 0.585 * bh);
      c.lineTo(left + 0.228 * bw, top + 0.585 * bh);
      c.lineTo(left + 0.180 * bw, top + 0.595 * bh);
      c.lineTo(left + 0.157 * bw, top + 0.612 * bh);
      c.lineTo(left + 0.103 * bw, top + 0.590 * bh);
      c.lineTo(left + 0.056 * bw, top + 0.563 * bh);
      c.lineTo(left + 0.044 * bw, top + 0.565 * bh);
      c.lineTo(left + 0.031 * bw, top + 0.664 * bh);
      c.lineTo(left + 0.010 * bw, top + 0.850 * bh);
      c.lineTo(left - 0.42 * bw, top + 0.850 * bh);
      c.closePath();
      c.clip();

      if (this.mower.sprayAlpha > 0.03) {
        const cw = bw * 0.329;
        const ch = cw / 1.2228;
        const ph = this.mower.sprayPhase * 1.1;
        const pulse = 0.5 + 0.5 * Math.sin(ph);
        const crestAlpha = this.mower.sprayAlpha * (0.68 + 0.30 * pulse);
        const liftY = -pulse * 3.0 * this.d;
        c.save();
        c.globalAlpha = Math.max(0, Math.min(1, crestAlpha));
        c.translate(left - 0.097 * bw + cw * 0.5, top + 0.386 * bh + liftY + ch * 0.5);
        c.rotate(Math.sin(ph * 0.9) * 0.05 + 0.05);
        c.scale(-0.96 - pulse * 0.07, 0.96 + pulse * 0.07);
        // Only draw upper arching crest portion (top 66% of image) so it arcs over & drops into the opening
        c.drawImage(
          gsImg,
          0,
          0,
          gsImg.naturalWidth,
          gsImg.naturalHeight * 0.66,
          -cw * 0.5,
          -ch * 0.5,
          cw,
          ch * 0.66
        );
        c.restore();
      }

      // Front-pass hand-drawn grass blades, leaves & clovers arching over rim and disappearing inside basket
      drawBasketClipBatch(true);
      c.restore();
    }

    c.restore();

    // Subtle dusk/night headlight lens & ruby rear taillight glow
    if (this.nightF > 0.16 || this.duskF > 0.28) {
      const bulbA = Math.min(0.85, Math.max(this.nightF * 0.85, this.duskF * 0.45));
      c.fillStyle = `rgba(255, 248, 196, ${bulbA.toFixed(3)})`;
      c.beginPath();
      c.arc(hlX + 1.5 * this.d, hlY, 3.6 * this.d, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = `rgba(255, 70, 70, ${(bulbA * 0.72).toFixed(3)})`;
      c.beginPath();
      c.arc(tlX, tlY, 3.8 * this.d, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = `rgba(255, 160, 160, ${(bulbA * 0.55).toFixed(3)})`;
      c.beginPath();
      c.arc(tlX, tlY, 1.9 * this.d, 0, Math.PI * 2);
      c.fill();
    }

    c.restore();
  }
}
