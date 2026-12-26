/**
 * Articulated cut-out limb animation helper for hand-drawn transparent PNG sprites.
 * Slices each original PNG along verified anatomical UV joints with tiny overlap margins
 * so legs stride, arms wave/swing, wings flap, tails wag, claws snap, and dolphins undulate
 * using 100% original hand-drawn artwork pixels (zero geometric fallbacks).
 */

function drawPart(
  c: CanvasRenderingContext2D,
  img: HTMLImageElement,
  ox: number,
  oy: number,
  w: number,
  h: number,
  u0: number,
  v0: number,
  u1: number,
  v1: number,
  px: number,
  py: number,
  rot = 0,
  sx = 1,
  sy = 1,
  dx = 0,
  dy = 0
) {
  const iw = img.naturalWidth;
  const ih = img.naturalHeight;
  if (iw <= 0 || ih <= 0) return;
  const sX = u0 * iw;
  const sY = v0 * ih;
  const sW = (u1 - u0) * iw;
  const sH = (v1 - v0) * ih;
  if (sW <= 0 || sH <= 0) return;

  c.save();
  c.translate(ox + (px + dx) * w, oy + (py + dy) * h);
  if (rot !== 0) c.rotate(rot);
  if (sx !== 1 || sy !== 1) c.scale(sx, sy);
  c.drawImage(
    img,
    sX, sY, sW, sH,
    (u0 - px) * w, (v0 - py) * h, (u1 - u0) * w, (v1 - v0) * h
  );
  c.restore();
}

const isReady = (img: HTMLImageElement | null | undefined): img is HTMLImageElement =>
  !!img && img.complete && img.naturalWidth > 0 && img.naturalHeight > 0;

// ---------------------------------------------------------------------------
// SPRING SPRITES
// ---------------------------------------------------------------------------

export function drawRigGardenerMan(
  c: CanvasRenderingContext2D,
  img: HTMLImageElement | null,
  ox: number, oy: number, w: number, h: number,
  walkPhase: number, walking: boolean, watering: boolean, t: number
) {
  if (!isReady(img)) return;
  const p = walking ? Math.sin(walkPhase) : 0;
  const breath = Math.sin(t * 2.2) * 0.015;
  const canSwing = watering ? 0.22 + Math.sin(t * 4.2) * 0.09 : p * 0.14 + Math.sin(t * 1.9) * 0.03;
  const nod = walking ? Math.sin(walkPhase * 0.5) * 0.045 : Math.sin(t * 1.6) * 0.03;

  // Back leg, front leg
  drawPart(c, img, ox, oy, w, h, 0.0, 0.56, 0.42, 1.0, 0.34, 0.58, p * 0.19, 1, 1, 0, -Math.max(0, p) * 0.015);
  drawPart(c, img, ox, oy, w, h, 0.42, 0.56, 0.85, 1.0, 0.48, 0.58, -p * 0.19, 1, 1, 0, -Math.max(0, -p) * 0.015);
  // Torso (breathing)
  drawPart(c, img, ox, oy, w, h, 0.0, 0.24, 0.65, 0.60, 0.44, 0.54, p * 0.03, 1 + breath * 0.35, 1 - breath * 0.25);
  // Watering can + front hand
  drawPart(c, img, ox, oy, w, h, 0.62, 0.43, 1.0, 0.72, 0.64, 0.48, canSwing);
  // Head + straw hat
  drawPart(c, img, ox, oy, w, h, 0.0, 0.0, 1.0, 0.28, 0.47, 0.26, nod);
}

export function drawRigGardenerWoman(
  c: CanvasRenderingContext2D,
  img: HTMLImageElement | null,
  ox: number, oy: number, w: number, h: number,
  walkPhase: number, walking: boolean, t: number
) {
  if (!isReady(img)) return;
  const p = walking ? Math.sin(walkPhase) : 0;
  const breath = Math.sin(t * 2.1 + 1.1) * 0.015;
  const nod = walking ? Math.sin(walkPhase * 0.5) * 0.045 : Math.sin(t * 1.5 + 0.7) * 0.03;

  drawPart(c, img, ox, oy, w, h, 0.0, 0.60, 0.48, 1.0, 0.40, 0.62, p * 0.19, 1, 1, 0, -Math.max(0, p) * 0.014);
  drawPart(c, img, ox, oy, w, h, 0.48, 0.60, 1.0, 1.0, 0.56, 0.62, -p * 0.19, 1, 1, 0, -Math.max(0, -p) * 0.014);
  drawPart(c, img, ox, oy, w, h, 0.0, 0.27, 1.0, 0.63, 0.50, 0.55, p * 0.03, 1 + breath * 0.35, 1 - breath * 0.25);
  drawPart(c, img, ox, oy, w, h, 0.0, 0.0, 1.0, 0.30, 0.52, 0.28, nod);
}

export function drawRigRabbit(
  c: CanvasRenderingContext2D,
  img: HTMLImageElement | null,
  ox: number, oy: number, w: number, h: number,
  hopPhase: number, inAir: boolean, t: number, seed: number
) {
  if (!isReady(img)) return;
  const p = inAir ? Math.sin(hopPhase) : Math.sin(t * 2.2 + seed) * 0.12;
  const earFlop = inAir ? -0.18 - p * 0.14 : Math.sin(t * 3.1 + seed * 1.7) * 0.09;
  const tailWag = Math.sin(t * 6.5 + seed) * (inAir ? 0.24 : 0.10);
  const hindKick = inAir ? 0.28 : p * 0.12;
  const frontReach = inAir ? -0.24 : -p * 0.10;

  drawPart(c, img, ox, oy, w, h, 0.0, 0.26, 0.21, 0.52, 0.20, 0.42, tailWag);
  drawPart(c, img, ox, oy, w, h, 0.0, 0.52, 0.39, 1.0, 0.34, 0.56, hindKick);
  drawPart(c, img, ox, oy, w, h, 0.60, 0.62, 1.0, 1.0, 0.65, 0.65, frontReach);
  drawPart(c, img, ox, oy, w, h, 0.16, 0.26, 1.0, 0.72, 0.52, 0.55, p * 0.04);
  drawPart(c, img, ox, oy, w, h, 0.50, 0.0, 0.86, 0.36, 0.72, 0.33, earFlop);
}

export function drawRigFrog(
  c: CanvasRenderingContext2D,
  img: HTMLImageElement | null,
  ox: number, oy: number, w: number, h: number,
  inAir: boolean, jumpNorm: number, croak: number, t: number, seed: number
) {
  if (!isReady(img)) return;
  const kick = inAir ? Math.min(1, jumpNorm) * 0.32 : Math.sin(t * 2.0 + seed) * 0.04;
  const front = inAir ? -0.22 * Math.min(1, jumpNorm) : 0;
  const puff = 1 + croak * 0.11 + Math.sin(t * 3.8 + seed) * 0.025;

  drawPart(c, img, ox, oy, w, h, 0.0, 0.40, 0.55, 1.0, 0.42, 0.48, kick);
  drawPart(c, img, ox, oy, w, h, 0.54, 0.50, 1.0, 1.0, 0.58, 0.54, front);
  drawPart(c, img, ox, oy, w, h, 0.28, 0.0, 1.0, 0.58, 0.52, 0.46, -kick * 0.22, puff, puff);
}

export function drawRigDuckMom(
  c: CanvasRenderingContext2D,
  img: HTMLImageElement | null,
  ox: number, oy: number, w: number, h: number,
  phase: number, peck: number, t: number
) {
  if (!isReady(img)) return;
  const tailWag = Math.sin(t * 4.5 + phase) * 0.14;
  const headBob = Math.sin(t * 2.4 + phase) * 0.06 + peck * 0.28;
  // Keep rounded breast/belly fully intact across the bottom half to prevent clipping
  drawPart(c, img, ox, oy, w, h, 0.0, 0.40, 0.24, 0.78, 0.22, 0.60, tailWag);
  drawPart(c, img, ox, oy, w, h, 0.14, 0.38, 1.0, 1.0, 0.50, 0.72, Math.sin(t * 1.9 + phase) * 0.025);
  drawPart(c, img, ox, oy, w, h, 0.60, 0.0, 1.0, 0.54, 0.69, 0.49, headBob);
}

export function drawRigDuckling(
  c: CanvasRenderingContext2D,
  img: HTMLImageElement | null,
  ox: number, oy: number, w: number, h: number,
  phase: number, t: number
) {
  if (!isReady(img)) return;
  const tailWag = Math.sin(t * 6.0 + phase) * 0.18;
  const headBob = Math.sin(t * 3.1 + phase) * 0.075;
  drawPart(c, img, ox, oy, w, h, 0.0, 0.44, 0.26, 0.82, 0.24, 0.64, tailWag);
  drawPart(c, img, ox, oy, w, h, 0.14, 0.40, 1.0, 1.0, 0.50, 0.74, Math.sin(t * 2.6 + phase) * 0.03);
  drawPart(c, img, ox, oy, w, h, 0.46, 0.0, 1.0, 0.54, 0.58, 0.48, headBob);
}

export function drawRigBirdBlue(
  c: CanvasRenderingContext2D,
  img: HTMLImageElement | null,
  ox: number, oy: number, w: number, h: number,
  wingPhase: number
) {
  if (!isReady(img)) return;
  const p = Math.sin(wingPhase);
  const wScaleY = 0.58 + 0.42 * (1 - Math.abs(p) * 0.45);
  drawPart(c, img, ox, oy, w, h, 0.0, 0.68, 0.34, 1.0, 0.32, 0.72, p * 0.20);
  drawPart(c, img, ox, oy, w, h, 0.0, 0.0, 0.50, 0.52, 0.44, 0.50, p * 0.28, 1, wScaleY);
  drawPart(c, img, ox, oy, w, h, 0.28, 0.44, 1.0, 0.96, 0.55, 0.65, p * 0.04);
  drawPart(c, img, ox, oy, w, h, 0.46, 0.0, 0.80, 0.48, 0.55, 0.46, -p * 0.24, 1, wScaleY);
}

export function drawRigBirdRobin(
  c: CanvasRenderingContext2D,
  img: HTMLImageElement | null,
  ox: number, oy: number, w: number, h: number,
  wingPhase: number
) {
  if (!isReady(img)) return;
  const p = Math.sin(wingPhase);
  const wScaleY = 0.72 + 0.28 * (1 - Math.abs(p) * 0.55);
  drawPart(c, img, ox, oy, w, h, 0.0, 0.20, 0.34, 0.48, 0.32, 0.34, p * 0.18);
  drawPart(c, img, ox, oy, w, h, 0.32, 0.0, 1.0, 0.58, 0.62, 0.40, p * 0.04);
  drawPart(c, img, ox, oy, w, h, 0.28, 0.42, 0.84, 1.0, 0.54, 0.44, -p * 0.28, 1, wScaleY);
}

// ---------------------------------------------------------------------------
// SUMMER SPRITES
// ---------------------------------------------------------------------------

export function drawRigSummerMan(
  c: CanvasRenderingContext2D,
  img: HTMLImageElement | null,
  ox: number, oy: number, w: number, h: number,
  walkPhase: number, walking: boolean, t: number, seed: number
) {
  if (!isReady(img)) return;
  const p = walking ? Math.sin(walkPhase) : 0;
  const breath = Math.sin(t * 2.2 + seed) * 0.015;
  const nod = walking ? Math.sin(walkPhase * 0.5) * 0.045 : Math.sin(t * 1.6 + seed) * 0.03;

  drawPart(c, img, ox, oy, w, h, 0.0, 0.56, 0.51, 1.0, 0.43, 0.58, p * 0.20, 1, 1, 0, -Math.max(0, p) * 0.014);
  drawPart(c, img, ox, oy, w, h, 0.51, 0.56, 1.0, 1.0, 0.57, 0.58, -p * 0.20, 1, 1, 0, -Math.max(0, -p) * 0.014);
  drawPart(c, img, ox, oy, w, h, 0.0, 0.22, 1.0, 0.60, 0.50, 0.52, p * 0.035, 1 + breath * 0.35, 1 - breath * 0.25);
  drawPart(c, img, ox, oy, w, h, 0.0, 0.0, 1.0, 0.26, 0.52, 0.24, nod);
}

export function drawRigSummerWoman(
  c: CanvasRenderingContext2D,
  img: HTMLImageElement | null,
  ox: number, oy: number, w: number, h: number,
  walkPhase: number, walking: boolean, wave: boolean, t: number, seed: number
) {
  if (!isReady(img)) return;
  const p = walking ? Math.sin(walkPhase) : 0;
  const breath = Math.sin(t * 2.1 + seed) * 0.014;
  const armWave = wave ? Math.sin(t * 6.0 + seed) * 0.28 : p * 0.14 + Math.sin(t * 2.0 + seed) * 0.06;
  const nod = walking ? Math.sin(walkPhase * 0.5) * 0.04 : Math.sin(t * 1.5 + seed) * 0.03;

  drawPart(c, img, ox, oy, w, h, 0.0, 0.62, 0.53, 1.0, 0.44, 0.64, p * 0.20, 1, 1, 0, -Math.max(0, p) * 0.012);
  drawPart(c, img, ox, oy, w, h, 0.53, 0.62, 1.0, 1.0, 0.56, 0.64, -p * 0.20, 1, 1, 0, -Math.max(0, -p) * 0.012);
  drawPart(c, img, ox, oy, w, h, 0.70, 0.28, 1.0, 0.49, 0.70, 0.43, armWave);
  drawPart(c, img, ox, oy, w, h, 0.0, 0.26, 0.72, 0.66, 0.48, 0.56, p * 0.03, 1 + breath * 0.3, 1 - breath * 0.2);
  drawPart(c, img, ox, oy, w, h, 0.0, 0.0, 1.0, 0.29, 0.50, 0.27, nod);
}

export function drawRigSummerKid(
  c: CanvasRenderingContext2D,
  img: HTMLImageElement | null,
  ox: number, oy: number, w: number, h: number,
  walkPhase: number, walking: boolean, scoop: boolean, t: number, seed: number
) {
  if (!isReady(img)) return;
  const p = walking ? Math.sin(walkPhase) : 0;
  const bucketSwing = scoop ? Math.sin(t * 4.5 + seed) * 0.22 : p * 0.20;
  const frontSwing = scoop ? -Math.sin(t * 4.5 + seed) * 0.16 : -p * 0.26;
  const nod = walking ? Math.sin(walkPhase * 0.5) * 0.055 : Math.sin(t * 1.9 + seed) * 0.035;

  drawPart(c, img, ox, oy, w, h, 0.0, 0.64, 0.54, 1.0, 0.44, 0.66, p * 0.24, 1, 1, 0, -Math.max(0, p) * 0.016);
  drawPart(c, img, ox, oy, w, h, 0.54, 0.64, 1.0, 1.0, 0.58, 0.66, -p * 0.24, 1, 1, 0, -Math.max(0, -p) * 0.016);
  drawPart(c, img, ox, oy, w, h, 0.0, 0.44, 0.36, 0.80, 0.34, 0.48, bucketSwing);
  drawPart(c, img, ox, oy, w, h, 0.68, 0.36, 1.0, 0.64, 0.70, 0.42, frontSwing);
  drawPart(c, img, ox, oy, w, h, 0.28, 0.28, 0.74, 0.67, 0.50, 0.54, p * 0.04);
  drawPart(c, img, ox, oy, w, h, 0.0, 0.0, 1.0, 0.32, 0.50, 0.30, nod);
}

export function drawRigCrab(
  c: CanvasRenderingContext2D,
  img: HTMLImageElement | null,
  ox: number, oy: number, w: number, h: number,
  legPhase: number, walking: boolean, snap: number, t: number, seed: number
) {
  if (!isReady(img)) return;
  const p = walking ? Math.sin(legPhase) : Math.sin(t * 2.5 + seed) * 0.14;
  const claw = (0.14 + snap * 0.22) * Math.sin(t * 10 + seed) + (walking ? p * 0.08 : 0);

  drawPart(c, img, ox, oy, w, h, 0.0, 0.60, 0.44, 1.0, 0.34, 0.62, p * 0.20);
  drawPart(c, img, ox, oy, w, h, 0.56, 0.60, 1.0, 1.0, 0.66, 0.62, -p * 0.20);
  drawPart(c, img, ox, oy, w, h, 0.0, 0.0, 0.31, 0.56, 0.29, 0.46, -claw);
  drawPart(c, img, ox, oy, w, h, 0.69, 0.0, 1.0, 0.56, 0.71, 0.46, claw);
  drawPart(c, img, ox, oy, w, h, 0.26, 0.14, 0.74, 0.80, 0.50, 0.55, p * 0.035);
}

export function drawRigDolphin(
  c: CanvasRenderingContext2D,
  img: HTMLImageElement | null,
  ox: number, oy: number, w: number, h: number,
  swimPhase: number
) {
  if (!isReady(img)) return;
  // 5-slice undulating swimming spine wave from snout to tail fluke
  const s0 = 0.0, s1 = 0.23, s2 = 0.44, s3 = 0.64, s4 = 0.82, s5 = 1.0;
  const w0 = Math.sin(swimPhase);
  const w1 = Math.sin(swimPhase + 0.85);
  const w2 = Math.sin(swimPhase + 1.7);
  const w3 = Math.sin(swimPhase + 2.55);
  const w4 = Math.sin(swimPhase + 3.4);
  drawPart(c, img, ox, oy, w, h, s0, 0, s1, 1, 0.22, 0.5, w0 * 0.10, 1, 1, 0, w0 * 0.048);
  drawPart(c, img, ox, oy, w, h, s1 - 0.02, 0, s2, 1, 0.42, 0.5, w1 * 0.075, 1, 1, 0, w1 * 0.034);
  drawPart(c, img, ox, oy, w, h, s2 - 0.02, 0, s3, 1, 0.62, 0.5, w2 * 0.055, 1, 1, 0, w2 * 0.022);
  drawPart(c, img, ox, oy, w, h, s3 - 0.02, 0, s4, 1, 0.80, 0.5, w3 * 0.04, 1, 1, 0, w3 * 0.015);
  drawPart(c, img, ox, oy, w, h, s4 - 0.02, 0, s5, 1, 0.90, 0.5, w4 * 0.03, 1, 1, 0, w4 * 0.012);
}

export function drawRigSeagull(
  c: CanvasRenderingContext2D,
  img: HTMLImageElement | null,
  ox: number, oy: number, w: number, h: number,
  flapVal: number, isUp: boolean
) {
  if (!isReady(img)) return;
  const wScaleY = 0.80 + 0.20 * (1 - Math.abs(flapVal) * 0.4);
  if (isUp) {
    drawPart(c, img, ox, oy, w, h, 0.0, 0.0, 0.76, 0.56, 0.52, 0.54, flapVal * 0.14, 1, wScaleY);
    drawPart(c, img, ox, oy, w, h, 0.0, 0.48, 1.0, 1.0, 0.52, 0.70, flapVal * 0.04);
  } else {
    drawPart(c, img, ox, oy, w, h, 0.0, 0.0, 0.96, 0.56, 0.48, 0.54, flapVal * 0.16, 1, wScaleY);
    drawPart(c, img, ox, oy, w, h, 0.0, 0.48, 1.0, 1.0, 0.52, 0.70, flapVal * 0.04);
  }
}

// ---------------------------------------------------------------------------
// AUTUMN SPRITES
// ---------------------------------------------------------------------------

export function drawRigWalkerMan(
  c: CanvasRenderingContext2D,
  img: HTMLImageElement | null,
  ox: number, oy: number, w: number, h: number,
  walkPhase: number, walking: boolean, t: number, seed: number
) {
  if (!isReady(img)) return;
  const p = walking ? Math.sin(walkPhase) : 0;
  const breath = Math.sin(t * 2.1 + seed) * 0.015;
  const nod = walking ? Math.sin(walkPhase * 0.5) * 0.045 : Math.sin(t * 1.5 + seed) * 0.03;

  drawPart(c, img, ox, oy, w, h, 0.0, 0.60, 0.48, 1.0, 0.40, 0.62, p * 0.20, 1, 1, 0, -Math.max(0, p) * 0.012);
  drawPart(c, img, ox, oy, w, h, 0.48, 0.60, 1.0, 1.0, 0.56, 0.62, -p * 0.20, 1, 1, 0, -Math.max(0, -p) * 0.012);
  drawPart(c, img, ox, oy, w, h, 0.0, 0.24, 1.0, 0.63, 0.50, 0.52, p * 0.03, 1 + breath * 0.3, 1 - breath * 0.2);
  drawPart(c, img, ox, oy, w, h, 0.0, 0.0, 1.0, 0.27, 0.52, 0.25, nod);
}

export function drawRigWalkerWoman(
  c: CanvasRenderingContext2D,
  img: HTMLImageElement | null,
  ox: number, oy: number, w: number, h: number,
  walkPhase: number, walking: boolean, t: number, seed: number
) {
  if (!isReady(img)) return;
  const p = walking ? Math.sin(walkPhase) : 0;
  const breath = Math.sin(t * 2.1 + seed) * 0.014;
  const nod = walking ? Math.sin(walkPhase * 0.5) * 0.045 : Math.sin(t * 1.6 + seed) * 0.03;

  drawPart(c, img, ox, oy, w, h, 0.0, 0.62, 0.47, 1.0, 0.40, 0.64, p * 0.20, 1, 1, 0, -Math.max(0, p) * 0.012);
  drawPart(c, img, ox, oy, w, h, 0.47, 0.62, 1.0, 1.0, 0.56, 0.64, -p * 0.20, 1, 1, 0, -Math.max(0, -p) * 0.012);
  drawPart(c, img, ox, oy, w, h, 0.0, 0.26, 1.0, 0.65, 0.50, 0.52, p * 0.035, 1 + breath * 0.3, 1 - breath * 0.2);
  drawPart(c, img, ox, oy, w, h, 0.0, 0.0, 1.0, 0.29, 0.50, 0.27, nod);
}

export function drawRigZombie(
  c: CanvasRenderingContext2D,
  img: HTMLImageElement | null,
  ox: number, oy: number, w: number, h: number,
  shamblePhase: number, t: number, seed: number
) {
  if (!isReady(img)) return;
  const p = Math.sin(shamblePhase);
  const armLunge = Math.sin(shamblePhase * 0.9 + 0.8) * 0.22 + Math.sin(t * 2.8 + seed) * 0.06;
  const headLurch = Math.sin(shamblePhase * 0.7) * 0.10 + 0.04;

  drawPart(c, img, ox, oy, w, h, 0.0, 0.70, 0.48, 1.0, 0.38, 0.72, p * 0.19, 1, 1, 0, -Math.max(0, p) * 0.012);
  drawPart(c, img, ox, oy, w, h, 0.48, 0.70, 1.0, 1.0, 0.54, 0.72, -p * 0.19, 1, 1, 0, -Math.max(0, -p) * 0.012);
  drawPart(c, img, ox, oy, w, h, 0.0, 0.26, 0.63, 0.74, 0.46, 0.60, p * 0.05);
  drawPart(c, img, ox, oy, w, h, 0.61, 0.26, 1.0, 0.54, 0.62, 0.36, armLunge);
  drawPart(c, img, ox, oy, w, h, 0.0, 0.0, 1.0, 0.30, 0.48, 0.28, -headLurch);
}

export function drawRigFox(
  c: CanvasRenderingContext2D,
  img: HTMLImageElement | null,
  ox: number, oy: number, w: number, h: number,
  trotPhase: number, moving: boolean, t: number
) {
  if (!isReady(img)) return;
  const p = moving ? Math.sin(trotPhase) : 0;
  const tailSwish = Math.sin(t * (moving ? 5.2 : 2.6)) * (moving ? 0.18 : 0.11);
  const headBob = moving ? -p * 0.06 : Math.sin(t * 1.9) * 0.04;

  drawPart(c, img, ox, oy, w, h, 0.0, 0.34, 0.34, 0.80, 0.32, 0.48, tailSwish);
  drawPart(c, img, ox, oy, w, h, 0.18, 0.58, 0.51, 1.0, 0.36, 0.59, p * 0.19, 1, 1, 0, -Math.max(0, p) * 0.015);
  drawPart(c, img, ox, oy, w, h, 0.51, 0.58, 0.88, 1.0, 0.67, 0.59, -p * 0.19, 1, 1, 0, -Math.max(0, -p) * 0.015);
  drawPart(c, img, ox, oy, w, h, 0.28, 0.28, 0.72, 0.63, 0.50, 0.49, p * 0.025);
  drawPart(c, img, ox, oy, w, h, 0.67, 0.06, 1.0, 0.56, 0.70, 0.40, headBob);
}

export function drawRigSquirrel(
  c: CanvasRenderingContext2D,
  img: HTMLImageElement | null,
  ox: number, oy: number, w: number, h: number,
  phase: number, moving: boolean, t: number
) {
  if (!isReady(img)) return;
  const tailWave = Math.sin(t * (moving ? 8.5 : 4.2) + phase) * (moving ? 0.18 : 0.11);
  const nibble = Math.sin(t * (moving ? 10 : 7.5) + phase) * 0.16;
  const twitch = Math.sin(t * 4.8 + phase) * 0.05;

  drawPart(c, img, ox, oy, w, h, 0.0, 0.0, 0.45, 0.96, 0.43, 0.72, tailWave);
  drawPart(c, img, ox, oy, w, h, 0.76, 0.46, 1.0, 0.78, 0.77, 0.62, nibble);
  drawPart(c, img, ox, oy, w, h, 0.40, 0.40, 0.84, 1.0, 0.62, 0.80, Math.sin(t * 2.5 + phase) * 0.025);
  drawPart(c, img, ox, oy, w, h, 0.48, 0.06, 0.84, 0.45, 0.60, 0.43, -twitch);
}

export function drawRigHedgehog(
  c: CanvasRenderingContext2D,
  img: HTMLImageElement | null,
  ox: number, oy: number, w: number, h: number,
  walkPhase: number, moving: boolean, t: number, seed: number
) {
  if (!isReady(img)) return;
  const p = moving ? Math.sin(walkPhase) : 0;
  const sniff = Math.sin(t * 5.2 + seed) * 0.08;

  drawPart(c, img, ox, oy, w, h, 0.0, 0.76, 0.46, 1.0, 0.32, 0.78, p * 0.26, 1, 1, 0, -Math.max(0, p) * 0.024);
  drawPart(c, img, ox, oy, w, h, 0.46, 0.76, 1.0, 1.0, 0.62, 0.78, -p * 0.26, 1, 1, 0, -Math.max(0, -p) * 0.024);
  drawPart(c, img, ox, oy, w, h, 0.0, 0.0, 0.72, 0.82, 0.40, 0.60, p * 0.035);
  drawPart(c, img, ox, oy, w, h, 0.66, 0.28, 1.0, 0.82, 0.68, 0.58, -sniff);
}

export function drawRigGoose(
  c: CanvasRenderingContext2D,
  img: HTMLImageElement | null,
  ox: number, oy: number, w: number, h: number,
  wingPhase: number
) {
  if (!isReady(img)) return;
  const p = Math.sin(wingPhase);
  const wScaleY = 0.70 + 0.30 * (1 - Math.abs(p) * 0.45);
  drawPart(c, img, ox, oy, w, h, 0.0, 0.0, 0.56, 0.58, 0.42, 0.56, p * 0.30, 1, wScaleY);
  drawPart(c, img, ox, oy, w, h, 0.0, 0.50, 0.64, 0.98, 0.40, 0.72, p * 0.04);
  drawPart(c, img, ox, oy, w, h, 0.59, 0.44, 1.0, 0.82, 0.61, 0.66, -p * 0.09);
}

export function drawRigBat(
  c: CanvasRenderingContext2D,
  img: HTMLImageElement | null,
  ox: number, oy: number, w: number, h: number,
  wingPhase: number
) {
  if (!isReady(img)) return;
  const p = Math.sin(wingPhase);
  const wScaleY = 0.76 + 0.24 * (1 - Math.abs(p) * 0.45);
  drawPart(c, img, ox, oy, w, h, 0.0, 0.14, 0.39, 0.84, 0.38, 0.52, p * 0.34, 1, wScaleY);
  drawPart(c, img, ox, oy, w, h, 0.61, 0.14, 1.0, 0.84, 0.62, 0.52, -p * 0.34, 1, wScaleY);
  drawPart(c, img, ox, oy, w, h, 0.36, 0.08, 0.64, 0.96, 0.50, 0.52, 0, 1, 1, 0, -p * 0.04);
}
