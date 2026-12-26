package app.cozy.snow

import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Paint
import android.graphics.Rect
import android.graphics.RectF
import kotlin.math.abs
import kotlin.math.max
import kotlin.math.sin

/**
 * Zero-allocation articulated cut-out limb animation helper for hand-drawn transparent PNG sprites.
 * Slices each original Bitmap along verified anatomical UV joints using caller-owned srcRect/dstRect
 * so legs stride, arms wave/swing, wings flap, tails wag, claws snap, and dolphins undulate
 * using 100% original hand-drawn artwork pixels (zero geometric fallbacks, zero per-frame allocs).
 */
internal object SpriteRig {
    private const val RAD_TO_DEG = 57.29578f

    private fun drawPart(
        c: Canvas,
        bmp: Bitmap,
        paint: Paint,
        srcRect: Rect,
        dstRect: RectF,
        ox: Float,
        oy: Float,
        w: Float,
        h: Float,
        u0: Float,
        v0: Float,
        u1: Float,
        v1: Float,
        px: Float,
        py: Float,
        rotRad: Float = 0f,
        sx: Float = 1f,
        sy: Float = 1f,
        dx: Float = 0f,
        dy: Float = 0f
    ) {
        val iw = bmp.width
        val ih = bmp.height
        val sL = (u0 * iw).toInt().coerceIn(0, iw)
        val sT = (v0 * ih).toInt().coerceIn(0, ih)
        val sR = (u1 * iw).toInt().coerceIn(sL, iw)
        val sB = (v1 * ih).toInt().coerceIn(sT, ih)
        if (sR <= sL || sB <= sT) return

        srcRect.set(sL, sT, sR, sB)
        dstRect.set((u0 - px) * w, (v0 - py) * h, (u1 - px) * w, (v1 - py) * h)

        c.save()
        c.translate(ox + (px + dx) * w, oy + (py + dy) * h)
        if (rotRad != 0f) c.rotate(rotRad * RAD_TO_DEG)
        if (sx != 1f || sy != 1f) c.scale(sx, sy)
        c.drawBitmap(bmp, srcRect, dstRect, paint)
        c.restore()
    }

    private fun ready(bmp: Bitmap?): Boolean =
        bmp != null && !bmp.isRecycled && bmp.width > 0 && bmp.height > 0

    // -----------------------------------------------------------------------
    // SPRING SPRITES
    // -----------------------------------------------------------------------

    fun drawGardenerMan(
        c: Canvas, bmp: Bitmap, paint: Paint, src: Rect, dst: RectF,
        ox: Float, oy: Float, w: Float, h: Float,
        walkPhase: Float, walking: Boolean, watering: Boolean, t: Float
    ) {
        if (!ready(bmp)) return
        val p = if (walking) sin(walkPhase) else 0f
        val breath = sin(t * 2.2f) * 0.015f
        val canSwing = if (watering) 0.22f + sin(t * 4.2f) * 0.09f else p * 0.14f + sin(t * 1.9f) * 0.03f
        val nod = if (walking) sin(walkPhase * 0.5f) * 0.045f else sin(t * 1.6f) * 0.03f

        drawPart(c, bmp, paint, src, dst, ox, oy, w, h, 0f, 0.56f, 0.42f, 1f, 0.34f, 0.58f, p * 0.19f, 1f, 1f, 0f, -max(0f, p) * 0.015f)
        drawPart(c, bmp, paint, src, dst, ox, oy, w, h, 0.42f, 0.56f, 0.85f, 1f, 0.48f, 0.58f, -p * 0.19f, 1f, 1f, 0f, -max(0f, -p) * 0.015f)
        drawPart(c, bmp, paint, src, dst, ox, oy, w, h, 0f, 0.24f, 0.65f, 0.60f, 0.44f, 0.54f, p * 0.03f, 1f + breath * 0.35f, 1f - breath * 0.25f)
        drawPart(c, bmp, paint, src, dst, ox, oy, w, h, 0.62f, 0.43f, 1f, 0.72f, 0.64f, 0.48f, canSwing)
        drawPart(c, bmp, paint, src, dst, ox, oy, w, h, 0f, 0f, 1f, 0.28f, 0.47f, 0.26f, nod)
    }

    fun drawGardenerWoman(
        c: Canvas, bmp: Bitmap, paint: Paint, src: Rect, dst: RectF,
        ox: Float, oy: Float, w: Float, h: Float,
        walkPhase: Float, walking: Boolean, t: Float
    ) {
        if (!ready(bmp)) return
        val p = if (walking) sin(walkPhase) else 0f
        val breath = sin(t * 2.1f + 1.1f) * 0.015f
        val nod = if (walking) sin(walkPhase * 0.5f) * 0.045f else sin(t * 1.5f + 0.7f) * 0.03f

        drawPart(c, bmp, paint, src, dst, ox, oy, w, h, 0f, 0.60f, 0.48f, 1f, 0.40f, 0.62f, p * 0.19f, 1f, 1f, 0f, -max(0f, p) * 0.014f)
        drawPart(c, bmp, paint, src, dst, ox, oy, w, h, 0.48f, 0.60f, 1f, 1f, 0.56f, 0.62f, -p * 0.19f, 1f, 1f, 0f, -max(0f, -p) * 0.014f)
        drawPart(c, bmp, paint, src, dst, ox, oy, w, h, 0f, 0.27f, 1f, 0.63f, 0.50f, 0.55f, p * 0.03f, 1f + breath * 0.35f, 1f - breath * 0.25f)
        drawPart(c, bmp, paint, src, dst, ox, oy, w, h, 0f, 0f, 1f, 0.30f, 0.52f, 0.28f, nod)
    }

    fun drawRabbit(
        c: Canvas, bmp: Bitmap, paint: Paint, src: Rect, dst: RectF,
        ox: Float, oy: Float, w: Float, h: Float,
        hopPhase: Float, inAir: Boolean, t: Float, seed: Float
    ) {
        if (!ready(bmp)) return
        val p = if (inAir) sin(hopPhase) else sin(t * 2.2f + seed) * 0.12f
        val earFlop = if (inAir) -0.18f - p * 0.14f else sin(t * 3.1f + seed * 1.7f) * 0.09f
        val tailWag = sin(t * 6.5f + seed) * (if (inAir) 0.24f else 0.10f)
        val hindKick = if (inAir) 0.28f else p * 0.12f
        val frontReach = if (inAir) -0.24f else -p * 0.10f

        drawPart(c, bmp, paint, src, dst, ox, oy, w, h, 0f, 0.26f, 0.21f, 0.52f, 0.20f, 0.42f, tailWag)
        drawPart(c, bmp, paint, src, dst, ox, oy, w, h, 0f, 0.52f, 0.39f, 1f, 0.34f, 0.56f, hindKick)
        drawPart(c, bmp, paint, src, dst, ox, oy, w, h, 0.60f, 0.62f, 1f, 1f, 0.65f, 0.65f, frontReach)
        drawPart(c, bmp, paint, src, dst, ox, oy, w, h, 0.16f, 0.26f, 1f, 0.72f, 0.52f, 0.55f, p * 0.04f)
        drawPart(c, bmp, paint, src, dst, ox, oy, w, h, 0.50f, 0f, 0.86f, 0.36f, 0.72f, 0.33f, earFlop)
    }

    fun drawFrog(
        c: Canvas, bmp: Bitmap, paint: Paint, src: Rect, dst: RectF,
        ox: Float, oy: Float, w: Float, h: Float,
        inAir: Boolean, jumpNorm: Float, croak: Float, t: Float, seed: Float
    ) {
        if (!ready(bmp)) return
        val kick = if (inAir) jumpNorm.coerceAtMost(1f) * 0.32f else sin(t * 2.0f + seed) * 0.04f
        val front = if (inAir) -0.22f * jumpNorm.coerceAtMost(1f) else 0f
        val puff = 1f + croak * 0.11f + sin(t * 3.8f + seed) * 0.025f

        drawPart(c, bmp, paint, src, dst, ox, oy, w, h, 0f, 0.40f, 0.55f, 1f, 0.42f, 0.48f, kick)
        drawPart(c, bmp, paint, src, dst, ox, oy, w, h, 0.54f, 0.50f, 1f, 1f, 0.58f, 0.54f, front)
        drawPart(c, bmp, paint, src, dst, ox, oy, w, h, 0.28f, 0f, 1f, 0.58f, 0.52f, 0.46f, -kick * 0.22f, puff, puff)
    }

    fun drawDuckMom(
        c: Canvas, bmp: Bitmap, paint: Paint, src: Rect, dst: RectF,
        ox: Float, oy: Float, w: Float, h: Float,
        phase: Float, peck: Float, t: Float
    ) {
        if (!ready(bmp)) return
        val tailWag = sin(t * 4.5f + phase) * 0.14f
        val headBob = sin(t * 2.4f + phase) * 0.06f + peck * 0.28f
        drawPart(c, bmp, paint, src, dst, ox, oy, w, h, 0f, 0.40f, 0.24f, 0.78f, 0.22f, 0.60f, tailWag)
        drawPart(c, bmp, paint, src, dst, ox, oy, w, h, 0.14f, 0.38f, 1f, 1f, 0.50f, 0.72f, sin(t * 1.9f + phase) * 0.025f)
        drawPart(c, bmp, paint, src, dst, ox, oy, w, h, 0.60f, 0f, 1f, 0.54f, 0.69f, 0.49f, headBob)
    }

    fun drawDuckling(
        c: Canvas, bmp: Bitmap, paint: Paint, src: Rect, dst: RectF,
        ox: Float, oy: Float, w: Float, h: Float,
        phase: Float, t: Float
    ) {
        if (!ready(bmp)) return
        val tailWag = sin(t * 6.0f + phase) * 0.18f
        val headBob = sin(t * 3.1f + phase) * 0.075f
        drawPart(c, bmp, paint, src, dst, ox, oy, w, h, 0f, 0.44f, 0.26f, 0.82f, 0.24f, 0.64f, tailWag)
        drawPart(c, bmp, paint, src, dst, ox, oy, w, h, 0.14f, 0.40f, 1f, 1f, 0.50f, 0.74f, sin(t * 2.6f + phase) * 0.03f)
        drawPart(c, bmp, paint, src, dst, ox, oy, w, h, 0.46f, 0f, 1f, 0.54f, 0.58f, 0.48f, headBob)
    }

    fun drawBirdBlue(
        c: Canvas, bmp: Bitmap, paint: Paint, src: Rect, dst: RectF,
        ox: Float, oy: Float, w: Float, h: Float,
        wingPhase: Float
    ) {
        if (!ready(bmp)) return
        val p = sin(wingPhase)
        val wScaleY = 0.58f + 0.42f * (1f - abs(p) * 0.45f)
        drawPart(c, bmp, paint, src, dst, ox, oy, w, h, 0f, 0.68f, 0.34f, 1f, 0.32f, 0.72f, p * 0.20f)
        drawPart(c, bmp, paint, src, dst, ox, oy, w, h, 0f, 0f, 0.50f, 0.52f, 0.44f, 0.50f, p * 0.28f, 1f, wScaleY)
        drawPart(c, bmp, paint, src, dst, ox, oy, w, h, 0.28f, 0.44f, 1f, 0.96f, 0.55f, 0.65f, p * 0.04f)
        drawPart(c, bmp, paint, src, dst, ox, oy, w, h, 0.46f, 0f, 0.80f, 0.48f, 0.55f, 0.46f, -p * 0.24f, 1f, wScaleY)
    }

    fun drawBirdRobin(
        c: Canvas, bmp: Bitmap, paint: Paint, src: Rect, dst: RectF,
        ox: Float, oy: Float, w: Float, h: Float,
        wingPhase: Float
    ) {
        if (!ready(bmp)) return
        val p = sin(wingPhase)
        val wScaleY = 0.72f + 0.28f * (1f - abs(p) * 0.55f)
        drawPart(c, bmp, paint, src, dst, ox, oy, w, h, 0f, 0.20f, 0.34f, 0.48f, 0.32f, 0.34f, p * 0.18f)
        drawPart(c, bmp, paint, src, dst, ox, oy, w, h, 0.32f, 0f, 1f, 0.58f, 0.62f, 0.40f, p * 0.04f)
        drawPart(c, bmp, paint, src, dst, ox, oy, w, h, 0.28f, 0.42f, 0.84f, 1f, 0.54f, 0.44f, -p * 0.28f, 1f, wScaleY)
    }

    // -----------------------------------------------------------------------
    // SUMMER SPRITES
    // -----------------------------------------------------------------------

    fun drawSummerMan(
        c: Canvas, bmp: Bitmap, paint: Paint, src: Rect, dst: RectF,
        ox: Float, oy: Float, w: Float, h: Float,
        walkPhase: Float, walking: Boolean, t: Float, seed: Float
    ) {
        if (!ready(bmp)) return
        val p = if (walking) sin(walkPhase) else 0f
        val breath = sin(t * 2.2f + seed) * 0.015f
        val nod = if (walking) sin(walkPhase * 0.5f) * 0.045f else sin(t * 1.6f + seed) * 0.03f

        drawPart(c, bmp, paint, src, dst, ox, oy, w, h, 0f, 0.56f, 0.51f, 1f, 0.43f, 0.58f, p * 0.20f, 1f, 1f, 0f, -max(0f, p) * 0.014f)
        drawPart(c, bmp, paint, src, dst, ox, oy, w, h, 0.51f, 0.56f, 1f, 1f, 0.57f, 0.58f, -p * 0.20f, 1f, 1f, 0f, -max(0f, -p) * 0.014f)
        drawPart(c, bmp, paint, src, dst, ox, oy, w, h, 0f, 0.22f, 1f, 0.60f, 0.50f, 0.52f, p * 0.035f, 1f + breath * 0.35f, 1f - breath * 0.25f)
        drawPart(c, bmp, paint, src, dst, ox, oy, w, h, 0f, 0f, 1f, 0.26f, 0.52f, 0.24f, nod)
    }

    fun drawSummerWoman(
        c: Canvas, bmp: Bitmap, paint: Paint, src: Rect, dst: RectF,
        ox: Float, oy: Float, w: Float, h: Float,
        walkPhase: Float, walking: Boolean, wave: Boolean, t: Float, seed: Float
    ) {
        if (!ready(bmp)) return
        val p = if (walking) sin(walkPhase) else 0f
        val breath = sin(t * 2.1f + seed) * 0.014f
        val armWave = if (wave) sin(t * 6.0f + seed) * 0.28f else p * 0.14f + sin(t * 2.0f + seed) * 0.06f
        val nod = if (walking) sin(walkPhase * 0.5f) * 0.04f else sin(t * 1.5f + seed) * 0.03f

        drawPart(c, bmp, paint, src, dst, ox, oy, w, h, 0f, 0.62f, 0.53f, 1f, 0.44f, 0.64f, p * 0.20f, 1f, 1f, 0f, -max(0f, p) * 0.012f)
        drawPart(c, bmp, paint, src, dst, ox, oy, w, h, 0.53f, 0.62f, 1f, 1f, 0.56f, 0.64f, -p * 0.20f, 1f, 1f, 0f, -max(0f, -p) * 0.012f)
        drawPart(c, bmp, paint, src, dst, ox, oy, w, h, 0.70f, 0.28f, 1f, 0.49f, 0.70f, 0.43f, armWave)
        drawPart(c, bmp, paint, src, dst, ox, oy, w, h, 0f, 0.26f, 0.72f, 0.66f, 0.48f, 0.56f, p * 0.03f, 1f + breath * 0.3f, 1f - breath * 0.2f)
        drawPart(c, bmp, paint, src, dst, ox, oy, w, h, 0f, 0f, 1f, 0.29f, 0.50f, 0.27f, nod)
    }

    fun drawSummerKid(
        c: Canvas, bmp: Bitmap, paint: Paint, src: Rect, dst: RectF,
        ox: Float, oy: Float, w: Float, h: Float,
        walkPhase: Float, walking: Boolean, scoop: Boolean, t: Float, seed: Float
    ) {
        if (!ready(bmp)) return
        val p = if (walking) sin(walkPhase) else 0f
        val bucketSwing = if (scoop) sin(t * 4.5f + seed) * 0.22f else p * 0.20f
        val frontSwing = if (scoop) -sin(t * 4.5f + seed) * 0.16f else -p * 0.26f
        val nod = if (walking) sin(walkPhase * 0.5f) * 0.055f else sin(t * 1.9f + seed) * 0.035f

        drawPart(c, bmp, paint, src, dst, ox, oy, w, h, 0f, 0.64f, 0.54f, 1f, 0.44f, 0.66f, p * 0.24f, 1f, 1f, 0f, -max(0f, p) * 0.016f)
        drawPart(c, bmp, paint, src, dst, ox, oy, w, h, 0.54f, 0.64f, 1f, 1f, 0.58f, 0.66f, -p * 0.24f, 1f, 1f, 0f, -max(0f, -p) * 0.016f)
        drawPart(c, bmp, paint, src, dst, ox, oy, w, h, 0f, 0.44f, 0.36f, 0.80f, 0.34f, 0.48f, bucketSwing)
        drawPart(c, bmp, paint, src, dst, ox, oy, w, h, 0.68f, 0.36f, 1f, 0.64f, 0.70f, 0.42f, frontSwing)
        drawPart(c, bmp, paint, src, dst, ox, oy, w, h, 0.28f, 0.28f, 0.74f, 0.67f, 0.50f, 0.54f, p * 0.04f)
        drawPart(c, bmp, paint, src, dst, ox, oy, w, h, 0f, 0f, 1f, 0.32f, 0.50f, 0.30f, nod)
    }

    fun drawCrab(
        c: Canvas, bmp: Bitmap, paint: Paint, src: Rect, dst: RectF,
        ox: Float, oy: Float, w: Float, h: Float,
        legPhase: Float, walking: Boolean, snap: Float, t: Float, seed: Float
    ) {
        if (!ready(bmp)) return
        val p = if (walking) sin(legPhase) else sin(t * 2.5f + seed) * 0.14f
        val claw = (0.14f + snap * 0.22f) * sin(t * 10f + seed) + (if (walking) p * 0.08f else 0f)

        drawPart(c, bmp, paint, src, dst, ox, oy, w, h, 0f, 0.60f, 0.44f, 1f, 0.34f, 0.62f, p * 0.20f)
        drawPart(c, bmp, paint, src, dst, ox, oy, w, h, 0.56f, 0.60f, 1f, 1f, 0.66f, 0.62f, -p * 0.20f)
        drawPart(c, bmp, paint, src, dst, ox, oy, w, h, 0f, 0f, 0.31f, 0.56f, 0.29f, 0.46f, -claw)
        drawPart(c, bmp, paint, src, dst, ox, oy, w, h, 0.69f, 0f, 1f, 0.56f, 0.71f, 0.46f, claw)
        drawPart(c, bmp, paint, src, dst, ox, oy, w, h, 0.26f, 0.14f, 0.74f, 0.80f, 0.50f, 0.55f, p * 0.035f)
    }

    fun drawDolphin(
        c: Canvas, bmp: Bitmap, paint: Paint, src: Rect, dst: RectF,
        ox: Float, oy: Float, w: Float, h: Float,
        swimPhase: Float
    ) {
        if (!ready(bmp)) return
        val w0 = sin(swimPhase)
        val w1 = sin(swimPhase + 0.85f)
        val w2 = sin(swimPhase + 1.7f)
        val w3 = sin(swimPhase + 2.55f)
        val w4 = sin(swimPhase + 3.4f)
        drawPart(c, bmp, paint, src, dst, ox, oy, w, h, 0f, 0f, 0.23f, 1f, 0.22f, 0.5f, w0 * 0.10f, 1f, 1f, 0f, w0 * 0.048f)
        drawPart(c, bmp, paint, src, dst, ox, oy, w, h, 0.21f, 0f, 0.44f, 1f, 0.42f, 0.5f, w1 * 0.075f, 1f, 1f, 0f, w1 * 0.034f)
        drawPart(c, bmp, paint, src, dst, ox, oy, w, h, 0.42f, 0f, 0.64f, 1f, 0.62f, 0.5f, w2 * 0.055f, 1f, 1f, 0f, w2 * 0.022f)
        drawPart(c, bmp, paint, src, dst, ox, oy, w, h, 0.62f, 0f, 0.82f, 1f, 0.80f, 0.5f, w3 * 0.04f, 1f, 1f, 0f, w3 * 0.015f)
        drawPart(c, bmp, paint, src, dst, ox, oy, w, h, 0.80f, 0f, 1f, 1f, 0.90f, 0.5f, w4 * 0.03f, 1f, 1f, 0f, w4 * 0.012f)
    }

    fun drawSeagull(
        c: Canvas, bmp: Bitmap, paint: Paint, src: Rect, dst: RectF,
        ox: Float, oy: Float, w: Float, h: Float,
        flapVal: Float, isUp: Boolean
    ) {
        if (!ready(bmp)) return
        val wScaleY = 0.80f + 0.20f * (1f - abs(flapVal) * 0.4f)
        if (isUp) {
            drawPart(c, bmp, paint, src, dst, ox, oy, w, h, 0f, 0f, 0.76f, 0.56f, 0.52f, 0.54f, flapVal * 0.14f, 1f, wScaleY)
            drawPart(c, bmp, paint, src, dst, ox, oy, w, h, 0f, 0.48f, 1f, 1f, 0.52f, 0.70f, flapVal * 0.04f)
        } else {
            drawPart(c, bmp, paint, src, dst, ox, oy, w, h, 0f, 0f, 0.96f, 0.56f, 0.48f, 0.54f, flapVal * 0.16f, 1f, wScaleY)
            drawPart(c, bmp, paint, src, dst, ox, oy, w, h, 0f, 0.48f, 1f, 1f, 0.52f, 0.70f, flapVal * 0.04f)
        }
    }

    // -----------------------------------------------------------------------
    // AUTUMN SPRITES
    // -----------------------------------------------------------------------

    fun drawWalkerMan(
        c: Canvas, bmp: Bitmap, paint: Paint, src: Rect, dst: RectF,
        ox: Float, oy: Float, w: Float, h: Float,
        walkPhase: Float, walking: Boolean, t: Float, seed: Float
    ) {
        if (!ready(bmp)) return
        val p = if (walking) sin(walkPhase) else 0f
        val breath = sin(t * 2.1f + seed) * 0.015f
        val nod = if (walking) sin(walkPhase * 0.5f) * 0.045f else sin(t * 1.5f + seed) * 0.03f

        drawPart(c, bmp, paint, src, dst, ox, oy, w, h, 0f, 0.60f, 0.48f, 1f, 0.40f, 0.62f, p * 0.20f, 1f, 1f, 0f, -max(0f, p) * 0.012f)
        drawPart(c, bmp, paint, src, dst, ox, oy, w, h, 0.48f, 0.60f, 1f, 1f, 0.56f, 0.62f, -p * 0.20f, 1f, 1f, 0f, -max(0f, -p) * 0.012f)
        drawPart(c, bmp, paint, src, dst, ox, oy, w, h, 0f, 0.24f, 1f, 0.63f, 0.50f, 0.52f, p * 0.03f, 1f + breath * 0.3f, 1f - breath * 0.2f)
        drawPart(c, bmp, paint, src, dst, ox, oy, w, h, 0f, 0f, 1f, 0.27f, 0.52f, 0.25f, nod)
    }

    fun drawWalkerWoman(
        c: Canvas, bmp: Bitmap, paint: Paint, src: Rect, dst: RectF,
        ox: Float, oy: Float, w: Float, h: Float,
        walkPhase: Float, walking: Boolean, t: Float, seed: Float
    ) {
        if (!ready(bmp)) return
        val p = if (walking) sin(walkPhase) else 0f
        val breath = sin(t * 2.1f + seed) * 0.014f
        val nod = if (walking) sin(walkPhase * 0.5f) * 0.045f else sin(t * 1.6f + seed) * 0.03f

        drawPart(c, bmp, paint, src, dst, ox, oy, w, h, 0f, 0.62f, 0.47f, 1f, 0.40f, 0.64f, p * 0.20f, 1f, 1f, 0f, -max(0f, p) * 0.012f)
        drawPart(c, bmp, paint, src, dst, ox, oy, w, h, 0.47f, 0.62f, 1f, 1f, 0.56f, 0.64f, -p * 0.20f, 1f, 1f, 0f, -max(0f, -p) * 0.012f)
        drawPart(c, bmp, paint, src, dst, ox, oy, w, h, 0f, 0.26f, 1f, 0.65f, 0.50f, 0.52f, p * 0.035f, 1f + breath * 0.3f, 1f - breath * 0.2f)
        drawPart(c, bmp, paint, src, dst, ox, oy, w, h, 0f, 0f, 1f, 0.29f, 0.50f, 0.27f, nod)
    }

    fun drawZombie(
        c: Canvas, bmp: Bitmap, paint: Paint, src: Rect, dst: RectF,
        ox: Float, oy: Float, w: Float, h: Float,
        shamblePhase: Float, t: Float, seed: Float
    ) {
        if (!ready(bmp)) return
        val p = sin(shamblePhase)
        val armLunge = sin(shamblePhase * 0.9f + 0.8f) * 0.22f + sin(t * 2.8f + seed) * 0.06f
        val headLurch = sin(shamblePhase * 0.7f) * 0.10f + 0.04f

        drawPart(c, bmp, paint, src, dst, ox, oy, w, h, 0f, 0.70f, 0.48f, 1f, 0.38f, 0.72f, p * 0.19f, 1f, 1f, 0f, -max(0f, p) * 0.012f)
        drawPart(c, bmp, paint, src, dst, ox, oy, w, h, 0.48f, 0.70f, 1f, 1f, 0.54f, 0.72f, -p * 0.19f, 1f, 1f, 0f, -max(0f, -p) * 0.012f)
        drawPart(c, bmp, paint, src, dst, ox, oy, w, h, 0f, 0.26f, 0.63f, 0.74f, 0.46f, 0.60f, p * 0.05f)
        drawPart(c, bmp, paint, src, dst, ox, oy, w, h, 0.61f, 0.26f, 1f, 0.54f, 0.62f, 0.36f, armLunge)
        drawPart(c, bmp, paint, src, dst, ox, oy, w, h, 0f, 0f, 1f, 0.30f, 0.48f, 0.28f, -headLurch)
    }

    fun drawFox(
        c: Canvas, bmp: Bitmap, paint: Paint, src: Rect, dst: RectF,
        ox: Float, oy: Float, w: Float, h: Float,
        trotPhase: Float, moving: Boolean, t: Float
    ) {
        if (!ready(bmp)) return
        val p = if (moving) sin(trotPhase) else 0f
        val tailSwish = sin(t * (if (moving) 5.2f else 2.6f)) * (if (moving) 0.18f else 0.11f)
        val headBob = if (moving) -p * 0.06f else sin(t * 1.9f) * 0.04f

        drawPart(c, bmp, paint, src, dst, ox, oy, w, h, 0f, 0.34f, 0.34f, 0.80f, 0.32f, 0.48f, tailSwish)
        drawPart(c, bmp, paint, src, dst, ox, oy, w, h, 0.18f, 0.58f, 0.51f, 1f, 0.36f, 0.59f, p * 0.19f, 1f, 1f, 0f, -max(0f, p) * 0.015f)
        drawPart(c, bmp, paint, src, dst, ox, oy, w, h, 0.51f, 0.58f, 0.88f, 1f, 0.67f, 0.59f, -p * 0.19f, 1f, 1f, 0f, -max(0f, -p) * 0.015f)
        drawPart(c, bmp, paint, src, dst, ox, oy, w, h, 0.28f, 0.28f, 0.72f, 0.63f, 0.50f, 0.49f, p * 0.025f)
        drawPart(c, bmp, paint, src, dst, ox, oy, w, h, 0.67f, 0.06f, 1f, 0.56f, 0.70f, 0.40f, headBob)
    }

    fun drawSquirrel(
        c: Canvas, bmp: Bitmap, paint: Paint, src: Rect, dst: RectF,
        ox: Float, oy: Float, w: Float, h: Float,
        phase: Float, moving: Boolean, t: Float
    ) {
        if (!ready(bmp)) return
        val tailWave = sin(t * (if (moving) 8.5f else 4.2f) + phase) * (if (moving) 0.18f else 0.11f)
        val nibble = sin(t * (if (moving) 10f else 7.5f) + phase) * 0.16f
        val twitch = sin(t * 4.8f + phase) * 0.05f

        drawPart(c, bmp, paint, src, dst, ox, oy, w, h, 0f, 0f, 0.45f, 0.96f, 0.43f, 0.72f, tailWave)
        drawPart(c, bmp, paint, src, dst, ox, oy, w, h, 0.76f, 0.46f, 1f, 0.78f, 0.77f, 0.62f, nibble)
        drawPart(c, bmp, paint, src, dst, ox, oy, w, h, 0.40f, 0.40f, 0.84f, 1f, 0.62f, 0.80f, sin(t * 2.5f + phase) * 0.025f)
        drawPart(c, bmp, paint, src, dst, ox, oy, w, h, 0.48f, 0.06f, 0.84f, 0.45f, 0.60f, 0.43f, -twitch)
    }

    fun drawHedgehog(
        c: Canvas, bmp: Bitmap, paint: Paint, src: Rect, dst: RectF,
        ox: Float, oy: Float, w: Float, h: Float,
        walkPhase: Float, moving: Boolean, t: Float, seed: Float
    ) {
        if (!ready(bmp)) return
        val p = if (moving) sin(walkPhase) else 0f
        val sniff = sin(t * 5.2f + seed) * 0.08f

        drawPart(c, bmp, paint, src, dst, ox, oy, w, h, 0f, 0.76f, 0.46f, 1f, 0.32f, 0.78f, p * 0.26f, 1f, 1f, 0f, -max(0f, p) * 0.024f)
        drawPart(c, bmp, paint, src, dst, ox, oy, w, h, 0.46f, 0.76f, 1f, 1f, 0.62f, 0.78f, -p * 0.26f, 1f, 1f, 0f, -max(0f, -p) * 0.024f)
        drawPart(c, bmp, paint, src, dst, ox, oy, w, h, 0f, 0f, 0.72f, 0.82f, 0.40f, 0.60f, p * 0.035f)
        drawPart(c, bmp, paint, src, dst, ox, oy, w, h, 0.66f, 0.28f, 1f, 0.82f, 0.68f, 0.58f, -sniff)
    }

    fun drawGoose(
        c: Canvas, bmp: Bitmap, paint: Paint, src: Rect, dst: RectF,
        ox: Float, oy: Float, w: Float, h: Float,
        wingPhase: Float
    ) {
        if (!ready(bmp)) return
        val p = sin(wingPhase)
        val wScaleY = 0.70f + 0.30f * (1f - abs(p) * 0.45f)
        drawPart(c, bmp, paint, src, dst, ox, oy, w, h, 0f, 0f, 0.56f, 0.58f, 0.42f, 0.56f, p * 0.30f, 1f, wScaleY)
        drawPart(c, bmp, paint, src, dst, ox, oy, w, h, 0f, 0.50f, 0.64f, 0.98f, 0.40f, 0.72f, p * 0.04f)
        drawPart(c, bmp, paint, src, dst, ox, oy, w, h, 0.59f, 0.44f, 1f, 0.82f, 0.61f, 0.66f, -p * 0.09f)
    }

    fun drawBat(
        c: Canvas, bmp: Bitmap, paint: Paint, src: Rect, dst: RectF,
        ox: Float, oy: Float, w: Float, h: Float,
        wingPhase: Float
    ) {
        if (!ready(bmp)) return
        val p = sin(wingPhase)
        val wScaleY = 0.76f + 0.24f * (1f - abs(p) * 0.45f)
        drawPart(c, bmp, paint, src, dst, ox, oy, w, h, 0f, 0.14f, 0.39f, 0.84f, 0.38f, 0.52f, p * 0.34f, 1f, wScaleY)
        drawPart(c, bmp, paint, src, dst, ox, oy, w, h, 0.61f, 0.14f, 1f, 0.84f, 0.62f, 0.52f, -p * 0.34f, 1f, wScaleY)
        drawPart(c, bmp, paint, src, dst, ox, oy, w, h, 0.36f, 0.08f, 0.64f, 0.96f, 0.50f, 0.52f, 0f, 1f, 1f, 0f, -p * 0.04f)
    }
}
