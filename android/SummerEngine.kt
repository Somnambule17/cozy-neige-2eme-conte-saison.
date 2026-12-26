package app.cozy.snow

import android.content.SharedPreferences
import android.graphics.*
import java.util.Calendar
import kotlin.math.*
import kotlin.random.Random

/**
 * Complete, interactive Summer season simulation for Cozy Neige live wallpaper.
 * Mirrors src/engine/SummerEngine.ts with zero per-frame RadialGradient allocations.
 */
class SummerEngine {

    private var w = 0
    private var h = 0
    private var d = 1f
    private var t = 0f
    private var bgBmp: Bitmap? = null
    private var dimAlpha = 0.3f
    private var batterySaver = false

    // Settings
    private var sceneIdx = 0
    private var cycleOn = true
    private var nightOn = false
    private var realtimeOn = false
    private var simHour = 0
    private var sunbeamsOn = true
    private var cloudsOn = true
    private var wavesOn = true
    private var heatShimmerOn = true
    private var stormOn = false
    private var windSetting = 35f

    private var charsOn = true
    private var charCount = 2
    private var charMode = 4
    private var crabsOn = true
    private var crabCount = 2
    private var crabStyle = 0
    private var birdsOn = true
    private var birdFreq = 1
    private var dolphinsOn = true
    private var boatsOn = true
    private var dragonfliesOn = true
    private var dragonflyCount = 4
    private var cicadasOn = true

    private var firefliesOn = true
    private var fireflyDensity = 60f
    private var meteorsOn = true
    private var meteorFreq = 1
    private var fireworksOn = false
    private var sparklesOn = true
    private var lanternsOn = true
    private var shellsOn = true
    private var frameOn = true
    private var frameStyle = 0

    private var tiltSnow = true
    private var tiltSens = 60f
    private var simTilt = 0f
    private var tiltRaw = 0f
    private var tilt = 0f

    private var wind = 14f
    private var windTarget = 14f
    private var windTimer = 3.2f

    // Time & sky
    private var hourNow = 14f
    private var timeCheck = 0f
    private var skyTop = Color.rgb(36, 148, 235)
    private var skyBot = Color.rgb(184, 234, 255)
    private var skyTopCached = 0
    private var skyBotCached = 0
    private var skyShader: LinearGradient? = null
    private var waterTopCached = 0
    private var waterBotCached = 0
    private var waterShader: LinearGradient? = null
    private var groundTopCached = 0
    private var groundBotCached = 0
    private var groundShader: LinearGradient? = null
    private var nightF = 0f
    private var duskF = 0f
    private var flashAlpha = 0f
    private var stormFlashTimer = 6.5f

    // Triggers
    private var seenDolphinsCall = -1L
    private var seenFireworksCall = -1L
    private var seenBallCall = -1L
    private var seenMeteorsCall = -1L

    // Touch
    private var touchActive = false
    private var lastTouchX = 0f
    private var draggingCrab: Crab? = null
    private var dragOffsetX = 0f
    private var dragOffsetY = 0f
    private var dragLastX = 0f
    private var dragLastTime = 0L

    // Timers
    private var birdSpawnTimer = 2.6f
    private var meteorTimer = 4.2f
    private var fireworkTimer = 3.8f
    private var lanternTimer = 3.0f
    private var cicadaTimer = 1.6f
    private var smokeTimer = 0.25f

    // Reusable drawing objects
    private val p = Paint(Paint.ANTI_ALIAS_FLAG)
    private val pBg = Paint(Paint.FILTER_BITMAP_FLAG)
    private val path = Path()
    private val rect = RectF()
    private val srcRect = Rect()
    private val dstRect = RectF()

    // Data classes
    private class Star(var x: Float, var y: Float, var r: Float, var phase: Float)
    private class Cloud(var x: Float, var y: Float, var scale: Float, var speed: Float, var alpha: Float)
    private class PalmTree(var x: Float, var baseY: Float, var height: Float, var lean: Float, var fronds: Int, var phase: Float)
    private class Sailboat(var x: Float, var y: Float, var dir: Float, var speed: Float, var scale: Float, var sailColor: Int, var phase: Float, var wakeTimer: Float)
    private class Dolphin(var x: Float, var y: Float, var baseY: Float, var vx: Float, var vy: Float, var dir: Float, var rot: Float, var scale: Float)
    private class Crab(var x: Float, var groundY: Float, var dir: Float, var speed: Float, var color: Int, var accent: Int, var phase: Float, var clawSnap: Float, var state: Int, var timer: Float, var jumpY: Float, var jumpVy: Float, var vx: Float, var size: Float)
    private class BeachChar(
        var x: Float, var groundY: Float, var dir: Float, var skin: Int, var outfit: Int,
        var hatColor: Int, var mode: Int, var phase: Float, var jumpY: Float, var jumpVy: Float,
        var actionTimer: Float, var size: Float,
        var targetX: Float = x,
        var walkSpeed: Float = 0.72f + Random.nextFloat() * 0.56f,
        var pauseTimer: Float = 0f,
        var lookTilt: Float = 0f
    )
    private class BeachBall(var x: Float = 0f, var y: Float = 0f, var vx: Float = 0f, var vy: Float = 0f, var r: Float = 14f, var rot: Float = 0f, var active: Boolean = false)
    private class Seagull(var x: Float, var y: Float, var vx: Float, var vy: Float, var wingPhase: Float, var scale: Float, var scattered: Boolean)
    private class Dragonfly(var x: Float, var y: Float, var targetX: Float, var targetY: Float, var color: Int, var wingPhase: Float, var hoverTimer: Float, var dir: Float)
    private class Firefly(var x: Float, var y: Float, var vx: Float, var vy: Float, var phase: Float, var r: Float)
    private class Meteor(var x: Float, var y: Float, var vx: Float, var vy: Float, var life: Float, var maxLife: Float, var color: Int, var len: Float)
    private class FireworkRocket(var x: Float, var y: Float, var vx: Float, var vy: Float, var targetY: Float, var color: Int)
    private class Spark(var x: Float, var y: Float, var vx: Float, var vy: Float, var size: Float, var color: Int, var life: Float, var maxLife: Float, var gravity: Float)
    private class Lantern(var x: Float, var y: Float, var vx: Float, var vy: Float, var swayPhase: Float, var scale: Float, var color: Int, var life: Float, var maxLife: Float)
    private class Shell(var x: Float, var y: Float, var kind: Int, var color: Int, var scale: Float, var rot: Float)
    private class Ripple(var x: Float, var y: Float, var r: Float, var maxR: Float, var alpha: Float)
    private class RainDrop(var x: Float, var y: Float, var len: Float, var speed: Float)
    private class WaterGlint(var x: Float, var y: Float, var phase: Float, var size: Float)
    private class NotePop(var x: Float, var y: Float, var vy: Float, var text: String, var color: Int, var life: Float, var maxLife: Float, var size: Float)
    private class Sunflower(var x: Float, var y: Float, var stemH: Float, var headR: Float, var phase: Float, var swayVel: Float, var swayA: Float)
    private class SmokePuff(var x: Float, var y: Float, var vx: Float, var vy: Float, var r: Float, var alpha: Float, var life: Float, var maxLife: Float)

    // Collections
    private val stars = ArrayList<Star>()
    private val clouds = ArrayList<Cloud>()
    private val palms = ArrayList<PalmTree>()
    private val boats = ArrayList<Sailboat>()
    private val dolphins = ArrayList<Dolphin>()
    private val crabs = ArrayList<Crab>()
    private val chars = ArrayList<BeachChar>()
    private val ball = BeachBall()
    private val gulls = ArrayList<Seagull>()
    private val dragonflies = ArrayList<Dragonfly>()
    private val fireflies = ArrayList<Firefly>()
    private val meteors = ArrayList<Meteor>()
    private val rockets = ArrayList<FireworkRocket>()
    private val sparks = ArrayList<Spark>()
    private val lanterns = ArrayList<Lantern>()
    private val shells = ArrayList<Shell>()
    private val ripples = ArrayList<Ripple>()
    private val rainDrops = ArrayList<RainDrop>()
    private val glints = ArrayList<WaterGlint>()
    private val notePops = ArrayList<NotePop>()
    private val sunflowers = ArrayList<Sunflower>()
    private val smokePuffs = ArrayList<SmokePuff>()

    private val crabPalettes = arrayOf(
        intArrayOf(Color.rgb(224, 70, 62), Color.rgb(255, 138, 101)),
        intArrayOf(Color.rgb(240, 122, 98), Color.rgb(255, 184, 161)),
        intArrayOf(Color.rgb(201, 154, 107), Color.rgb(240, 210, 178))
    )
    private val charSkins = intArrayOf(Color.rgb(248, 213, 184), Color.rgb(233, 185, 148), Color.rgb(201, 143, 106), Color.rgb(154, 101, 70))
    private val charOutfits = intArrayOf(Color.rgb(255, 107, 107), Color.rgb(56, 189, 248), Color.rgb(251, 191, 36), Color.rgb(52, 211, 153))
    private val sailColors = intArrayOf(Color.rgb(255, 248, 240), Color.rgb(255, 228, 181), Color.rgb(255, 143, 163), Color.rgb(144, 224, 239))
    private val meteorColors = intArrayOf(Color.WHITE, Color.rgb(255, 224, 130), Color.rgb(125, 211, 252), Color.rgb(249, 168, 212))
    private val fwColors = intArrayOf(Color.rgb(255, 107, 139), Color.rgb(255, 209, 102), Color.rgb(76, 201, 240), Color.rgb(167, 139, 250), Color.rgb(82, 255, 168))
    private val shellCols = intArrayOf(Color.rgb(255, 229, 217), Color.rgb(255, 202, 212), Color.rgb(255, 243, 176), Color.rgb(244, 162, 97), Color.rgb(255, 133, 122))

    fun setBgImage(bmp: Bitmap?) { bgBmp = bmp }
    fun setBatterySaver(active: Boolean) { batterySaver = active }
    fun setDeviceTilt(raw: Float) { tiltRaw = raw.coerceIn(-1f, 1f) }

    fun resize(width: Int, height: Int) {
        if (width <= 0 || height <= 0) return
        w = width
        h = height
        d = (min(width, height) / 420f).coerceIn(1f, 2.2f)
        skyTopCached = 0
        waterTopCached = 0
        groundTopCached = 0
        rebuildScene()
    }

    fun loadSettings(sp: SharedPreferences) {
        val prevScene = sceneIdx
        sceneIdx = sp.getInt("summer_scene", 0).coerceIn(0, 5)
        cycleOn = sp.getBoolean("cycle_on", true)
        nightOn = sp.getBoolean("summer_night_on", false)
        realtimeOn = sp.getBoolean("summer_realtime_on", false)
        simHour = sp.getInt("sim_hour", 0).coerceIn(0, 24)
        sunbeamsOn = sp.getBoolean("summer_sunbeams_on", true)
        cloudsOn = sp.getBoolean("summer_clouds_on", true)
        wavesOn = sp.getBoolean("summer_waves_on", true)
        heatShimmerOn = sp.getBoolean("summer_heat_shimmer_on", false)
        stormOn = sp.getBoolean("summer_storm_on", false)
        windSetting = sp.getInt("summer_wind", 30).coerceIn(0, 100).toFloat()

        charsOn = sp.getBoolean("summer_characters_on", true)
        charCount = sp.getInt("summer_character_count", 1).coerceIn(1, 4)
        charMode = sp.getInt("summer_character_mode", 4).coerceIn(0, 4)
        crabsOn = sp.getBoolean("summer_crabs_on", true)
        crabCount = sp.getInt("summer_crab_count", 1).coerceIn(1, 5)
        crabStyle = sp.getInt("summer_crab_style", 0).coerceIn(0, 3)
        birdsOn = sp.getBoolean("summer_birds_on", true)
        birdFreq = sp.getInt("summer_bird_freq", 0).coerceIn(0, 2)
        dolphinsOn = sp.getBoolean("summer_dolphins_on", true)
        boatsOn = sp.getBoolean("summer_boats_on", true)
        dragonfliesOn = sp.getBoolean("summer_dragonflies_on", true)
        dragonflyCount = sp.getInt("summer_dragonfly_count", 2).coerceIn(1, 8)
        cicadasOn = sp.getBoolean("summer_cicadas_on", false)

        firefliesOn = sp.getBoolean("summer_fireflies_on", true)
        fireflyDensity = sp.getInt("summer_firefly_density", 32).coerceIn(0, 100).toFloat()
        meteorsOn = sp.getBoolean("summer_meteors_on", true)
        meteorFreq = sp.getInt("summer_meteor_freq", 0).coerceIn(0, 2)
        fireworksOn = sp.getBoolean("summer_fireworks_on", false)
        sparklesOn = sp.getBoolean("summer_sparkles_on", true)
        lanternsOn = sp.getBoolean("summer_lanterns_on", true)
        shellsOn = sp.getBoolean("summer_shells_on", true)
        frameOn = sp.getBoolean("summer_frame_on", true)
        frameStyle = sp.getInt("summer_frame_style", 0).coerceIn(0, 2)

        tiltSnow = sp.getBoolean("tilt_snow", true)
        tiltSens = sp.getInt("tilt_sens", 60).coerceIn(0, 100).toFloat()
        simTilt = sp.getInt("sim_tilt", 0).coerceIn(-100, 100).toFloat()
        dimAlpha = sp.getInt("dim", 30).coerceIn(0, 80) / 100f

        val cd = sp.getLong("call_summer_dolphins", 0L)
        if (seenDolphinsCall == -1L) seenDolphinsCall = cd
        else if (cd != seenDolphinsCall) { seenDolphinsCall = cd; triggerDolphins() }
        val cf = sp.getLong("call_summer_fireworks", 0L)
        if (seenFireworksCall == -1L) seenFireworksCall = cf
        else if (cf != seenFireworksCall) { seenFireworksCall = cf; triggerFireworks() }
        val cb = sp.getLong("call_summer_ball", 0L)
        if (seenBallCall == -1L) seenBallCall = cb
        else if (cb != seenBallCall) { seenBallCall = cb; triggerBeachBall() }
        val cm = sp.getLong("call_summer_meteors", 0L)
        if (seenMeteorsCall == -1L) seenMeteorsCall = cm
        else if (cm != seenMeteorsCall) { seenMeteorsCall = cm; triggerMeteors() }

        if (w > 0 && h > 0) {
            if (prevScene != sceneIdx || stars.isEmpty()) rebuildScene()
            else syncEntityCounts()
            updateTime()
        }
    }

    fun triggerDolphins() {
        if (w == 0) return
        val wy = waterY() + 18f * d
        val dir = if (Random.nextBoolean()) 1f else -1f
        for (i in 0 until 3) {
            dolphins.add(Dolphin(w * (if (dir > 0) 0.18f + i * 0.16f else 0.82f - i * 0.16f), wy + 18f * d, wy + 18f * d, dir * (105f + Random.nextFloat() * 25f) * d, -(215f + i * 22f) * d, dir, 0f, 0.88f + (if (i == 1) 0.2f else 0f)))
        }
        while (dolphins.size > 6) dolphins.removeAt(0)
    }

    fun triggerFireworks() {
        if (w == 0) return
        val count = if (batterySaver) 2 else 4
        for (i in 0 until count) launchRocket(w * (0.2f + Random.nextFloat() * 0.6f))
    }

    fun triggerBeachBall() {
        if (w == 0) return
        ball.x = w * 0.5f; ball.y = h * 0.34f
        ball.vx = (if (Random.nextBoolean()) 1f else -1f) * (120f + Random.nextFloat() * 60f) * d
        ball.vy = -240f * d; ball.r = 15f * d; ball.rot = 0f; ball.active = true
        spawnSparks(ball.x, ball.y, Color.rgb(255, 224, 130), 8, 60f, 80f)
    }

    fun triggerMeteors() {
        if (w == 0) return
        val count = if (batterySaver) 3 else 7
        for (i in 0 until count) spawnMeteor(w * (0.15f + Random.nextFloat() * 0.85f), h * (0.04f + Random.nextFloat() * 0.22f))
    }

    private fun hasWater(): Boolean = sceneIdx != 4
    private fun isBeach(): Boolean = sceneIdx == 0 || sceneIdx == 1 || sceneIdx == 2
    private fun waterY(): Float = when (sceneIdx) {
        0, 1 -> h * 0.61f; 2 -> h * 0.58f; 3 -> h * 0.67f; 5 -> h * 0.62f; else -> h * 0.99f
    }
    private fun shoreYAt(x: Float): Float {
        val nx = (x / max(1f, w.toFloat())).coerceIn(0f, 1f)
        return when (sceneIdx) {
            0 -> h * 0.77f + sin(nx * PI.toFloat() * 1.6f + 0.5f) * 14f * d
            1 -> h * 0.79f + cos(nx * PI.toFloat() * 2.1f) * 12f * d
            2 -> h * 0.78f + sin(nx * PI.toFloat() * 1.4f + 1.1f) * 18f * d
            3 -> h * 0.76f + sin(nx * PI.toFloat() * 1.3f) * 12f * d
            4 -> h * 0.77f - sin(nx * PI.toFloat()) * 26f * d
            else -> h * 0.80f + sin(nx * PI.toFloat() * 0.8f) * 6f * d
        }
    }

    private fun lerpColor(a: Int, b: Int, q: Float): Int {
        val k = q.coerceIn(0f, 1f)
        return Color.rgb(
            (Color.red(a) + (Color.red(b) - Color.red(a)) * k).toInt(),
            (Color.green(a) + (Color.green(b) - Color.green(a)) * k).toInt(),
            (Color.blue(a) + (Color.blue(b) - Color.blue(a)) * k).toInt()
        )
    }

    private fun rebuildScene() {
        if (w == 0 || h == 0) return
        stars.clear()
        for (i in 0 until 42) stars.add(Star(Random.nextFloat() * w, Random.nextFloat() * h * 0.52f, (0.65f + Random.nextFloat() * 1.2f) * d, Random.nextFloat() * 6.28f))
        clouds.clear()
        for (i in 0 until 3) clouds.add(Cloud(Random.nextFloat() * w, h * (0.09f + Random.nextFloat() * 0.2f), 0.72f + Random.nextFloat() * 0.72f, (6f + Random.nextFloat() * 10f) * d, 0.42f + Random.nextFloat() * 0.22f))
        palms.clear()
        if (sceneIdx == 0 || sceneIdx == 1) {
            palms.add(PalmTree(w * 0.09f, shoreYAt(w * 0.09f) + 18f * d, 148f * d, 0.26f, 6, 0f))
            palms.add(PalmTree(w * 0.91f, shoreYAt(w * 0.91f) + 16f * d, 136f * d, -0.28f, 6, 1.7f))
        }
        glints.clear()
        if (hasWater()) {
            val wy = waterY()
            val by = h * 0.80f
            for (i in 0 until 14) glints.add(WaterGlint(Random.nextFloat() * w, wy + 8f * d + Random.nextFloat() * max(20f, by - wy - 10f * d), Random.nextFloat() * 6.28f, (1.8f + Random.nextFloat() * 2.6f) * d))
        }
        sunflowers.clear()
        if (sceneIdx == 4) {
            val cnt = if (batterySaver) 7 else 9
            for (i in 0 until cnt) {
                val fx = w * (0.06f + (i.toFloat() / max(1, cnt - 1)) * 0.88f) + (Random.nextFloat() - 0.5f) * 16f * d
                sunflowers.add(Sunflower(fx, min(h - 10f * d, shoreYAt(fx) + 18f * d + Random.nextFloat() * 42f * d), (32f + Random.nextFloat() * 30f) * d, (10f + Random.nextFloat() * 5f) * d, Random.nextFloat() * 6.28f, 0f, 0f))
            }
        }
        shells.clear()
        if (isBeach() || sceneIdx == 5) {
            for (i in 0 until 5) {
                val sx = w * (0.1f + Random.nextFloat() * 0.8f)
                shells.add(Shell(sx, min(h - 12f * d, shoreYAt(sx) + (18f + Random.nextFloat() * 42f) * d), i % 3, shellCols[i % shellCols.size], 0.78f + Random.nextFloat() * 0.4f, (Random.nextFloat() - 0.5f) * 0.8f))
            }
        }
        boats.clear()
        if (hasWater()) {
            val wy = waterY()
            for (i in 0 until 2) {
                boats.add(Sailboat(w * (0.24f + i * 0.46f), wy + (10f + i * 12f) * d, if (i % 2 == 0) 1f else -1f, (9f + Random.nextFloat() * 7f) * d, 0.62f + i * 0.16f, sailColors[i % sailColors.size], Random.nextFloat() * 6.28f, 0.4f))
            }
        }
        dolphins.clear()
        fireflies.clear()
        syncEntityCounts()
    }

    private fun syncEntityCounts() {
        if (w == 0) return
        val tc = if (charsOn) charCount else 0
        while (chars.size < tc) {
            val idx = chars.size
            val cx = (w * (0.2f + (idx.toFloat() / max(1, tc)) * 0.6f) + (Random.nextFloat() - 0.5f) * 28f * d).coerceIn(38f * d, w - 38f * d)
            val m = if (charMode == 4) (if (sceneIdx == 3) 3 else idx % 3) else charMode.coerceIn(0, 3)
            chars.add(BeachChar(cx, shoreYAt(cx) + 28f * d, if (idx % 2 == 0) 1f else -1f, charSkins[idx % charSkins.size], charOutfits[idx % charOutfits.size], if (idx % 2 == 0) Color.rgb(255, 224, 130) else Color.WHITE, m, Random.nextFloat() * 6.28f, 0f, 0f, 1.5f + Random.nextFloat() * 2f, 0.94f + Random.nextFloat() * 0.14f))
        }
        while (chars.size > tc) chars.removeAt(chars.lastIndex)
        for (i in chars.indices) chars[i].mode = if (charMode == 4) (if (sceneIdx == 3) 3 else i % 3) else charMode.coerceIn(0, 3)

        val tCrabs = if (crabsOn) crabCount else 0
        while (crabs.size < tCrabs) {
            val cx = w * (0.14f + Random.nextFloat() * 0.72f)
            val pal = if (crabStyle == 0) crabPalettes[crabs.size % 3] else crabPalettes[(crabStyle - 1).coerceIn(0, 2)]
            crabs.add(Crab(cx, shoreYAt(cx) + (28f + Random.nextFloat() * 24f) * d, if (Random.nextBoolean()) 1f else -1f, (22f + Random.nextFloat() * 18f) * d, pal[0], pal[1], Random.nextFloat() * 6.28f, 0f, 0, 2f + Random.nextFloat() * 2.5f, 0f, 0f, 0f, 0.88f + Random.nextFloat() * 0.28f))
        }
        while (crabs.size > tCrabs) {
            if (draggingCrab === crabs.last()) draggingCrab = null
            crabs.removeAt(crabs.lastIndex)
        }
        for (i in crabs.indices) {
            val pal = if (crabStyle == 0) crabPalettes[i % 3] else crabPalettes[(crabStyle - 1).coerceIn(0, 2)]
            crabs[i].color = pal[0]; crabs[i].accent = pal[1]
        }

        val tDf = if (dragonfliesOn) (if (batterySaver) max(1, dragonflyCount / 2) else dragonflyCount) else 0
        val dfCols = intArrayOf(Color.rgb(45, 212, 191), Color.rgb(56, 189, 248), Color.rgb(163, 230, 53), Color.rgb(251, 191, 36))
        while (dragonflies.size < tDf) {
            dragonflies.add(Dragonfly(Random.nextFloat() * w, h * (0.35f + Random.nextFloat() * 0.42f), Random.nextFloat() * w, h * (0.35f + Random.nextFloat() * 0.42f), dfCols[dragonflies.size % dfCols.size], Random.nextFloat() * 10f, 0.8f + Random.nextFloat() * 1.4f, 1f))
        }
        while (dragonflies.size > tDf) dragonflies.removeAt(dragonflies.lastIndex)

        val tFf = if (firefliesOn) max(6, ((fireflyDensity / 100f) * (if (batterySaver) 14 else 30)).toInt()) else 0
        while (fireflies.size < tFf) {
            fireflies.add(Firefly(Random.nextFloat() * w, h * (0.42f + Random.nextFloat() * 0.46f), (Random.nextFloat() - 0.5f) * 20f * d, (Random.nextFloat() - 0.5f) * 14f * d, Random.nextFloat() * 6.28f, (1.7f + Random.nextFloat() * 1.7f) * d))
        }
        while (fireflies.size > tFf) fireflies.removeAt(fireflies.lastIndex)
    }

    private fun updateTime() {
        hourNow = if (simHour in 1..24) (simHour - 1).toFloat()
        else if (nightOn) 23f
        else if (realtimeOn || cycleOn) Calendar.getInstance().let { it.get(Calendar.HOUR_OF_DAY) + it.get(Calendar.MINUTE) / 60f }
        else 14.5f
        val hr = hourNow
        when {
            hr < 5.2f || hr >= 21.5f -> { skyTop = Color.rgb(12, 22, 56); skyBot = Color.rgb(34, 48, 96); nightF = 1f; duskF = 0f }
            hr < 7.5f -> { val q = (hr - 5.2f) / 2.3f; skyTop = lerpColor(Color.rgb(12, 22, 56), Color.rgb(44, 152, 232), q); skyBot = lerpColor(Color.rgb(34, 48, 96), Color.rgb(255, 192, 142), q); nightF = 1f - q; duskF = sin(q * PI.toFloat()) }
            hr < 17.5f -> { skyTop = Color.rgb(36, 148, 235); skyBot = Color.rgb(184, 234, 255); nightF = 0f; duskF = 0f }
            hr < 20.0f -> { val q = (hr - 17.5f) / 2.5f; skyTop = lerpColor(Color.rgb(36, 148, 235), Color.rgb(78, 42, 112), q); skyBot = lerpColor(Color.rgb(184, 234, 255), Color.rgb(255, 132, 92), q); nightF = q * 0.48f; duskF = sin(q * PI.toFloat()) }
            else -> { val q = (hr - 20f) / 1.5f; skyTop = lerpColor(Color.rgb(78, 42, 112), Color.rgb(12, 22, 56), q); skyBot = lerpColor(Color.rgb(255, 132, 92), Color.rgb(34, 48, 96), q); nightF = 0.48f + q * 0.52f; duskF = (1f - q) * 0.35f }
        }
        if (stormOn) {
            skyTop = lerpColor(skyTop, Color.rgb(38, 52, 74), 0.55f)
            skyBot = lerpColor(skyBot, Color.rgb(92, 108, 130), 0.45f)
        }
    }

    private fun launchRocket(x: Float) {
        rockets.add(FireworkRocket(x, if (hasWater()) waterY() else h * 0.78f, (Random.nextFloat() - 0.5f) * 40f * d, -(330f + Random.nextFloat() * 90f) * d, h * (0.14f + Random.nextFloat() * 0.24f), fwColors[Random.nextInt(fwColors.size)]))
    }

    private fun spawnMeteor(x: Float = w * (0.25f + Random.nextFloat() * 0.75f), y: Float = h * (0.02f + Random.nextFloat() * 0.22f)) {
        meteors.add(Meteor(x, y, -(240f + Random.nextFloat() * 140f) * d, (130f + Random.nextFloat() * 80f) * d, 0f, 0.65f + Random.nextFloat() * 0.45f, meteorColors[Random.nextInt(meteorColors.size)], (52f + Random.nextFloat() * 44f) * d))
    }

    private fun spawnSparks(x: Float, y: Float, color: Int, count: Int, speed: Float = 85f, gravity: Float = 130f) {
        for (i in 0 until count) {
            val ang = Random.nextFloat() * 6.283f
            val spd = (0.35f + Random.nextFloat() * 0.9f) * speed * d
            sparks.add(Spark(x, y, cos(ang) * spd, sin(ang) * spd - 12f * d, (1.8f + Random.nextFloat() * 2.5f) * d, color, 0f, 0.45f + Random.nextFloat() * 0.45f, gravity * d))
        }
        while (sparks.size > 180) sparks.removeAt(0)
    }

    // ==================== INPUT ====================

    fun pointerDown(x: Float, y: Float) {
        touchActive = true
        lastTouchX = x

        if (crabsOn) {
            for (i in crabs.indices.reversed()) {
                val cr = crabs[i]
                val cy = cr.groundY - cr.jumpY
                if (abs(x - cr.x) < 28f * d * cr.size && y <= cy + 14f * d && y >= cy - 36f * d * cr.size) {
                    draggingCrab = cr; cr.state = 2; cr.clawSnap = 1f
                    dragOffsetX = cr.x - x; dragOffsetY = cy - y
                    dragLastX = x; dragLastTime = System.currentTimeMillis()
                    return
                }
            }
        }
        if (ball.active && hypot(x - ball.x, y - ball.y) < ball.r + 22f * d) {
            ball.vy = -(240f + Random.nextFloat() * 50f) * d
            ball.vx = (ball.x - x) * 4.5f + (Random.nextFloat() - 0.5f) * 60f * d
            spawnSparks(ball.x, ball.y, Color.WHITE, 6, 55f, 80f)
            return
        }
        for (ln in lanterns) {
            if (hypot(x - ln.x, y - ln.y) < 26f * d * ln.scale) {
                ln.vy -= 26f * d; spawnSparks(ln.x, ln.y, Color.rgb(255, 209, 102), 6, 48f, 30f); return
            }
        }
        for (g in gulls) {
            if (hypot(x - g.x, y - g.y) < 30f * d) {
                g.scattered = true; g.vy = -85f * d; g.vx *= 1.5f
                notePops.add(NotePop(g.x, g.y - 12f * d, -26f * d, "♪", Color.rgb(255, 243, 176), 0f, 1f, 15f * d))
                return
            }
        }
        for (ch in chars) {
            if (abs(x - ch.x) < 28f * d * ch.size && y <= ch.groundY + 14f * d && y >= ch.groundY - 64f * d * ch.size) {
                ch.jumpVy = -195f * d
                notePops.add(NotePop(ch.x, ch.groundY - 54f * d * ch.size, -32f * d, "♥", Color.rgb(255, 117, 151), 0f, 1.2f, 16f * d))
                return
            }
        }
        val wy = waterY()
        val sy = shoreYAt(x)
        if (hasWater() && y >= wy - 6f * d && y <= sy + 10f * d) {
            ripples.add(Ripple(x, y, 4f * d, 46f * d, 0.8f))
            if (dolphinsOn && Random.nextFloat() < 0.65f) {
                val dir = if (x < w * 0.5f) 1f else -1f
                dolphins.add(Dolphin(x, max(wy + 16f * d, y), max(wy + 16f * d, y), dir * 98f * d, -205f * d, dir, 0f, 0.92f))
                while (dolphins.size > 6) dolphins.removeAt(0)
            }
            return
        }
        if (shellsOn && isBeach() && y >= sy + 6f * d) {
            shells.add(Shell(x, min(h - 10f * d, y), Random.nextInt(3), shellCols[Random.nextInt(shellCols.size)], 0.82f + Random.nextFloat() * 0.4f, (Random.nextFloat() - 0.5f) * 1.1f))
            while (shells.size > 26) shells.removeAt(0)
            spawnSparks(x, y, Color.rgb(253, 230, 138), 6, 42f, 120f)
            return
        }
        if (y < wy - 12f * d) {
            if (nightF > 0.25f || fireworksOn) launchRocket(x)
            else spawnSparks(x, y, Color.rgb(255, 243, 176), 10, 72f, 40f)
        }
    }

    fun pointerMove(x: Float, y: Float) {
        if (!touchActive) return
        val dx = x - lastTouchX
        lastTouchX = x
        val cr = draggingCrab
        if (cr != null) {
            val now = System.currentTimeMillis()
            val dtMs = max(16L, now - dragLastTime)
            cr.vx = ((x - dragLastX) / (dtMs / 1000f)).coerceIn(-260f * d, 260f * d)
            dragLastX = x; dragLastTime = now
            cr.x = (x + dragOffsetX).coerceIn(24f * d, w - 24f * d)
            val ny = (y + dragOffsetY).coerceIn(52f * d, cr.groundY)
            cr.jumpY = max(0f, cr.groundY - ny)
            cr.clawSnap = 1f
            return
        }
        for (sf in sunflowers) {
            if (abs(x - sf.x) < 42f * d && abs(y - (sf.y - sf.stemH * 0.7f)) < 48f * d) {
                sf.swayVel += (dx * 0.04f).coerceIn(-3.5f, 3.5f)
            }
        }
    }

    fun pointerUp() {
        touchActive = false
        val cr = draggingCrab
        if (cr != null) {
            draggingCrab = null; cr.state = 0; cr.jumpVy = 0f; cr.timer = 1.6f
        }
    }

    // ==================== UPDATE ====================

    fun step(dt: Float) {
        if (w == 0 || h == 0) return
        t += dt
        timeCheck += dt
        if (timeCheck >= 0.8f) { timeCheck = 0f; updateTime() }

        val rawT = if (tiltSnow) (if (simTilt != 0f) simTilt / 100f else tiltRaw) * (tiltSens / 100f) else 0f
        tilt += (rawT - tilt) * min(1f, dt * 4f)
        windTimer -= dt
        if (windTimer <= 0f) {
            windTimer = 2.6f + Random.nextFloat() * 3.8f
            val amp = 8f + windSetting * 0.55f
            windTarget = ((Random.nextFloat() * 2f - 1f) * amp * 0.5f + amp * 0.35f) * d
        }
        wind += (windTarget + tilt * 64f * d - wind) * min(1f, dt * 2f)

        if (cloudsOn) {
            for (cl in clouds) {
                cl.x += (cl.speed + wind * 0.16f) * dt
                if (cl.x > w + 150f * d * cl.scale) { cl.x = -140f * d * cl.scale; cl.y = h * (0.08f + Random.nextFloat() * 0.22f) }
                else if (cl.x < -160f * d * cl.scale) cl.x = w + 140f * d * cl.scale
            }
        }

        val tRain = if (stormOn) (if (batterySaver) 32 else 70) else 0
        while (rainDrops.size < tRain) rainDrops.add(RainDrop(Random.nextFloat() * w, Random.nextFloat() * h, (14f + Random.nextFloat() * 14f) * d, (390f + Random.nextFloat() * 170f) * d))
        while (rainDrops.size > tRain) rainDrops.removeAt(rainDrops.lastIndex)
        if (stormOn) {
            stormFlashTimer -= dt
            if (stormFlashTimer <= 0f) { stormFlashTimer = 5.5f + Random.nextFloat() * 7f; flashAlpha = 0.42f }
        }
        flashAlpha = max(0f, flashAlpha - dt * 1.6f)
        for (rd in rainDrops) {
            rd.x += wind * 1.6f * dt; rd.y += rd.speed * dt
            if (rd.y > h) {
                if (hasWater() && Random.nextFloat() < 0.3f) ripples.add(Ripple(rd.x, waterY() + 12f * d + Random.nextFloat() * 48f * d, 2f * d, 16f * d, 0.5f))
                rd.y = -20f * d; rd.x = Random.nextFloat() * w
            }
        }

        if (boatsOn && hasWater()) {
            for (b in boats) {
                b.phase += dt * 1.8f; b.x += (b.speed * b.dir + wind * 0.12f) * dt
                b.wakeTimer -= dt
                if (b.wakeTimer <= 0f) { b.wakeTimer = 0.65f; ripples.add(Ripple(b.x - b.dir * 16f * d * b.scale, b.y + 4f * d, 2f * d, 14f * d, 0.3f)) }
                if (b.x > w + 60f * d) b.x = -50f * d
                if (b.x < -60f * d) b.x = w + 50f * d
            }
        }

        if (dolphinsOn && hasWater()) {
            if (dolphins.isEmpty() && Random.nextFloat() < dt * 0.22f) triggerDolphins()
            var di = dolphins.size - 1
            while (di >= 0) {
                val dl = dolphins[di]
                dl.vy += 320f * d * dt; dl.x += dl.vx * dt; dl.y += dl.vy * dt
                dl.rot = (atan2(dl.vy, abs(dl.vx)) * dl.dir)
                if (dl.y > dl.baseY + 26f * d && dl.vy > 0f) {
                    ripples.add(Ripple(dl.x, dl.baseY, 4f * d, 34f * d, 0.72f))
                    spawnSparks(dl.x, dl.baseY - 4f * d, Color.rgb(224, 247, 250), 6, 60f, 180f)
                    dolphins.removeAt(di)
                }
                di--
            }
        } else if (dolphins.isNotEmpty()) dolphins.clear()

        if (birdsOn) {
            birdSpawnTimer -= dt
            val baseInt = when (birdFreq) { 0 -> 7f; 1 -> 3.8f; else -> 2f }
            if (birdSpawnTimer <= 0f && gulls.size < (if (batterySaver) 4 else 8)) {
                birdSpawnTimer = baseInt + Random.nextFloat() * 2.5f
                val fl = Random.nextBoolean()
                gulls.add(Seagull(if (fl) -36f * d else w + 36f * d, h * (0.12f + Random.nextFloat() * 0.28f), (if (fl) 1f else -1f) * (58f + Random.nextFloat() * 34f) * d, (Random.nextFloat() - 0.5f) * 10f * d, Random.nextFloat() * 10f, 0.8f + Random.nextFloat() * 0.45f, false))
            }
        }
        var gi = gulls.size - 1
        while (gi >= 0) {
            val g = gulls[gi]
            g.wingPhase += dt * (if (g.scattered) 14f else 6.5f)
            g.x += g.vx * dt; g.y += g.vy * dt + sin(g.wingPhase * 0.4f) * 8f * d * dt
            if (g.x < -80f * d || g.x > w + 80f * d || g.y < -60f * d) gulls.removeAt(gi)
            gi--
        }

        for (df in dragonflies) {
            df.wingPhase += dt * 36f
            val dx = df.targetX - df.x; val dy = df.targetY - df.y; val dist = hypot(dx, dy)
            if (dist < 16f * d) {
                df.hoverTimer -= dt
                if (df.hoverTimer <= 0f) {
                    df.hoverTimer = 0.6f + Random.nextFloat() * 1.4f
                    df.targetX = w * (0.08f + Random.nextFloat() * 0.84f); df.targetY = h * (0.34f + Random.nextFloat() * 0.44f)
                }
            } else {
                df.x += (dx / dist) * 135f * d * dt; df.y += (dy / dist) * 95f * d * dt
                df.dir = if (dx >= 0f) 1f else -1f
            }
        }

        for (cr in crabs) {
            cr.phase += dt * 8f; cr.clawSnap = max(0f, cr.clawSnap - dt * 2.4f)
            if (cr.state == 2) continue
            if (cr.jumpY > 0f || cr.jumpVy < 0f) {
                cr.jumpVy += 460f * d * dt; cr.jumpY -= cr.jumpVy * dt; cr.x += cr.vx * dt
                if (cr.jumpY <= 0f) { cr.jumpY = 0f; cr.jumpVy = 0f; cr.vx = 0f; spawnSparks(cr.x, cr.groundY, Color.rgb(253, 230, 138), 5, 40f, 120f) }
            } else {
                cr.timer -= dt
                if (cr.timer <= 0f) {
                    cr.timer = 1.6f + Random.nextFloat() * 2.8f
                    cr.state = if (Random.nextFloat() < 0.35f) 1 else 0
                    if (Random.nextFloat() < 0.45f) cr.dir *= -1f
                    if (Random.nextFloat() < 0.4f) cr.clawSnap = 1f
                }
                if (cr.state == 0) {
                    cr.x += cr.dir * cr.speed * dt
                    if (cr.x < 28f * d) cr.dir = 1f
                    if (cr.x > w - 28f * d) cr.dir = -1f
                }
            }
            cr.x = cr.x.coerceIn(22f * d, w - 22f * d); cr.groundY = shoreYAt(cr.x) + 34f * d
        }

        for (ch in chars) {
            val sp = ch.walkSpeed
            if (ch.jumpY > 0f || ch.jumpVy < 0f) {
                ch.jumpVy += 490f * d * dt; ch.jumpY -= ch.jumpVy * dt
                if (ch.jumpY <= 0f) { ch.jumpY = 0f; ch.jumpVy = 0f }
            }
            if (ch.mode == 1 && !ball.active) {
                ball.x = ch.x + ch.dir * 24f * d; ball.y = ch.groundY - 46f * d
                ball.vx = ch.dir * 95f * d; ball.vy = -195f * d; ball.r = 14f * d; ball.active = true
            }
            val canStroll = ch.mode == 0 || ch.mode == 1
            if (ch.pauseTimer > 0f) {
                ch.pauseTimer -= dt
                ch.phase += dt * 1.3f
                ch.lookTilt += (sin(t * 1.3f + ch.size * 5f) * 0.06f - ch.lookTilt) * min(1f, dt * 4f)
                if (ch.pauseTimer <= 0f && canStroll) {
                    if (Random.nextFloat() < 0.38f) ch.dir *= -1f
                    ch.walkSpeed = 0.68f + Random.nextFloat() * 0.6f
                    ch.targetX = w * (0.12f + Random.nextFloat() * 0.76f)
                }
            } else if (canStroll) {
                val dx = ch.targetX - ch.x
                if (abs(dx) > 10f * d) {
                    ch.dir = if (dx > 0f) 1f else -1f
                    val ease = (abs(dx) / (44f * d)).coerceIn(0.45f, 1f)
                    val moveDx = ch.dir * 15f * d * sp * ease * dt
                    ch.x += moveDx
                    ch.phase += abs(moveDx) / max(1f, 5.2f * d * ch.size)
                    ch.lookTilt += (0f - ch.lookTilt) * min(1f, dt * 5f)
                    if (Random.nextFloat() < dt * 0.14f) ch.pauseTimer = 1.4f + Random.nextFloat() * 2.4f
                } else {
                    ch.pauseTimer = 2.0f + Random.nextFloat() * 3.0f
                }
            } else {
                ch.phase += dt * 2.1f
                ch.lookTilt += (sin(t * 0.9f + ch.size * 4f) * 0.045f - ch.lookTilt) * min(1f, dt * 3f)
            }
            ch.actionTimer -= dt
            if (ch.actionTimer <= 0f) {
                ch.actionTimer = 3.2f + Random.nextFloat() * 3.0f
                if (ch.mode == 3) notePops.add(NotePop(ch.x, ch.groundY - 44f * d * ch.size, -22f * d, "♪", Color.rgb(255, 209, 102), 0f, 1.2f, 13f * d))
                else if (Random.nextFloat() < 0.28f && !canStroll) ch.dir *= -1f
            }
            ch.x = ch.x.coerceIn(24f * d, w - 24f * d)
            ch.groundY = shoreYAt(ch.x) + 28f * d
        }

        if (ball.active) {
            ball.vy += 310f * d * dt; ball.x += ball.vx * dt; ball.y += ball.vy * dt; ball.rot += ball.vx * 0.015f * dt
            if (ball.x < ball.r || ball.x > w - ball.r) { ball.vx *= -0.82f; ball.x = ball.x.coerceIn(ball.r, w - ball.r) }
            val gy = shoreYAt(ball.x) + 34f * d - ball.r
            if (ball.y >= gy) { ball.y = gy; ball.vy = -abs(ball.vy) * 0.72f; ball.vx *= 0.88f; if (abs(ball.vy) < 42f * d) ball.vy = -150f * d }
        }

        if (sceneIdx == 3) {
            smokeTimer -= dt
            if (smokeTimer <= 0f) {
                smokeTimer = 0.28f
                val fx = w * 0.5f; val fy = shoreYAt(fx) + 20f * d
                smokePuffs.add(SmokePuff(fx, fy - 12f * d, wind * 0.35f + (Random.nextFloat() - 0.5f) * 10f * d, -(24f + Random.nextFloat() * 14f) * d, (5f + Random.nextFloat() * 4f) * d, 0.34f, 0f, 2.6f))
            }
        }
        var smi = smokePuffs.size - 1
        while (smi >= 0) {
            val sm = smokePuffs[smi]; sm.life += dt; sm.x += sm.vx * dt; sm.y += sm.vy * dt; sm.r += 7f * d * dt
            if (sm.life >= sm.maxLife) smokePuffs.removeAt(smi)
            smi--
        }

        for (sf in sunflowers) {
            val tgt = (sin(t * 1.5f + sf.phase) * 0.08f + wind / (160f * d)).coerceIn(-0.35f, 0.35f)
            sf.swayVel += (tgt - sf.swayA) * 12f * dt; sf.swayVel *= (1f - min(1f, dt * 3.5f)); sf.swayA += sf.swayVel * dt
        }

        if (cicadasOn && nightF < 0.65f) {
            cicadaTimer -= dt
            if (cicadaTimer <= 0f) {
                cicadaTimer = 2.6f + Random.nextFloat() * 2.2f
                val cx = w * (if (Random.nextBoolean()) 0.1f else 0.9f)
                ripples.add(Ripple(cx, shoreYAt(cx) - 48f * d, 4f * d, 32f * d, 0.35f))
            }
        }

        if (firefliesOn && (nightF > 0.14f || duskF > 0.25f)) {
            for (ff in fireflies) {
                ff.phase += dt * 3f
                ff.vx = (ff.vx + (Random.nextFloat() - 0.5f) * 32f * d * dt).coerceIn(-24f * d, 24f * d)
                ff.vy = (ff.vy + (Random.nextFloat() - 0.5f) * 24f * d * dt).coerceIn(-18f * d, 18f * d)
                ff.x += ff.vx * dt; ff.y += ff.vy * dt
                if (ff.x < 10f * d || ff.x > w - 10f * d) ff.vx *= -1f
                if (ff.y < h * 0.34f || ff.y > h * 0.92f) ff.vy *= -1f
            }
        }

        if (meteorsOn && nightF > 0.2f) {
            meteorTimer -= dt
            val baseInt = when (meteorFreq) { 0 -> 6.5f; 1 -> 3.2f; else -> 1.1f }
            if (meteorTimer <= 0f) { meteorTimer = baseInt + Random.nextFloat() * 2.2f; spawnMeteor() }
        }
        var mi = meteors.size - 1
        while (mi >= 0) {
            val m = meteors[mi]; m.life += dt; m.x += m.vx * dt; m.y += m.vy * dt
            if (m.life >= m.maxLife) meteors.removeAt(mi)
            mi--
        }

        if (fireworksOn) {
            fireworkTimer -= dt
            if (fireworkTimer <= 0f) { fireworkTimer = 2.2f + Random.nextFloat() * 2.6f; launchRocket(w * (0.16f + Random.nextFloat() * 0.68f)) }
        }
        var rki = rockets.size - 1
        while (rki >= 0) {
            val rk = rockets[rki]; rk.x += rk.vx * dt; rk.y += rk.vy * dt; rk.vy += 120f * d * dt
            if (rk.y <= rk.targetY || rk.vy >= 0f) {
                spawnSparks(rk.x, rk.y, rk.color, if (batterySaver) 16 else 28, 125f, 95f)
                spawnSparks(rk.x, rk.y, Color.WHITE, 8, 65f, 60f)
                rockets.removeAt(rki)
            }
            rki--
        }

        if (lanternsOn && (nightF > 0.25f || duskF > 0.35f)) {
            lanternTimer -= dt
            if (lanternTimer <= 0f && lanterns.size < (if (batterySaver) 4 else 8)) {
                lanternTimer = 2.8f + Random.nextFloat() * 2.5f
                lanterns.add(Lantern(w * (0.1f + Random.nextFloat() * 0.8f), h * 0.72f, (Random.nextFloat() - 0.5f) * 14f * d, -(22f + Random.nextFloat() * 14f) * d, Random.nextFloat() * 6.28f, 0.75f + Random.nextFloat() * 0.5f, if (Random.nextBoolean()) Color.rgb(255, 183, 77) else Color.rgb(255, 213, 79), 0f, 18f + Random.nextFloat() * 8f))
            }
        }
        var lni = lanterns.size - 1
        while (lni >= 0) {
            val ln = lanterns[lni]; ln.life += dt; ln.swayPhase += dt * 1.4f
            ln.x += (ln.vx + wind * 0.22f + sin(ln.swayPhase) * 10f * d) * dt; ln.y += ln.vy * dt
            if (ln.life >= ln.maxLife || ln.y < -40f * d) lanterns.removeAt(lni)
            lni--
        }

        var ri = ripples.size - 1
        while (ri >= 0) {
            val rp = ripples[ri]; rp.r += 38f * d * dt; rp.alpha -= dt * 0.85f
            if (rp.alpha <= 0f || rp.r >= rp.maxR) ripples.removeAt(ri)
            ri--
        }
        var ski = sparks.size - 1
        while (ski >= 0) {
            val sk = sparks[ski]; sk.life += dt; sk.x += sk.vx * dt; sk.y += sk.vy * dt; sk.vy += sk.gravity * dt
            if (sk.life >= sk.maxLife) sparks.removeAt(ski)
            ski--
        }
        var ni = notePops.size - 1
        while (ni >= 0) {
            val np = notePops[ni]; np.life += dt; np.y += np.vy * dt; np.x += sin(np.life * 6f) * 12f * d * dt
            if (np.life >= np.maxLife) notePops.removeAt(ni)
            ni--
        }
    }

    // ==================== RENDER ====================

    fun render(c: Canvas) {
        if (w == 0 || h == 0) return
        p.shader = null; p.colorFilter = null; p.alpha = 255; p.style = Paint.Style.FILL

        val bmp = bgBmp
        if (bmp != null && !bmp.isRecycled) {
            val s = max(w.toFloat() / bmp.width, h.toFloat() / bmp.height)
            val dw = bmp.width * s; val dh = bmp.height * s
            srcRect.set(0, 0, bmp.width, bmp.height)
            dstRect.set((w - dw) * 0.5f, (h - dh) * 0.5f, (w + dw) * 0.5f, (h + dh) * 0.5f)
            c.drawBitmap(bmp, srcRect, dstRect, pBg)
            if (nightF > 0.02f) { p.color = Color.argb((nightF * 0.62f * 255).toInt().coerceIn(0, 200), 10, 18, 46); c.drawRect(0f, 0f, w.toFloat(), h.toFloat(), p) }
            if (dimAlpha > 0.01f) { p.color = Color.argb((dimAlpha * 255).toInt(), 0, 0, 0); c.drawRect(0f, 0f, w.toFloat(), h.toFloat(), p) }
        } else {
            drawSky(c)
            drawCelestials(c)
            if (cloudsOn) drawClouds(c)
            if (sunbeamsOn && nightF < 0.5f) drawSunbeams(c)
            if (meteorsOn && nightF > 0.16f) drawMeteors(c)
            drawHorizonScenery(c)
            if (hasWater()) drawWater(c)
            drawGround(c)
            drawPalmsAndSunflowers(c)
        }

        if (lanternsOn) drawLanterns(c)
        drawRocketsAndSparks(c)
        if (dolphinsOn && hasWater()) drawDolphins(c)
        if (shellsOn) drawShells(c)
        drawSmoke(c)
        if (sceneIdx == 3) drawCampfire(c)
        drawChars(c)
        drawBeachBall(c)
        drawCrabs(c)
        drawDragonflies(c)
        drawSeagulls(c)
        if (firefliesOn && (nightF > 0.14f || duskF > 0.25f)) drawFireflies(c)
        if (stormOn) drawRain(c)
        if (frameOn) drawTopFrame(c)
        drawRipples(c)
        drawNotePops(c)

        if (flashAlpha > 0.01f) {
            p.color = Color.argb((flashAlpha * 255).toInt().coerceIn(0, 255), 255, 250, 235)
            c.drawRect(0f, 0f, w.toFloat(), h.toFloat(), p)
        }
    }

    private fun drawSky(c: Canvas) {
        if (skyShader == null || skyTop != skyTopCached || skyBot != skyBotCached) {
            skyTopCached = skyTop; skyBotCached = skyBot
            skyShader = LinearGradient(0f, 0f, 0f, waterY() + 10f * d, skyTop, skyBot, Shader.TileMode.CLAMP)
        }
        p.shader = skyShader; c.drawRect(0f, 0f, w.toFloat(), h.toFloat(), p); p.shader = null
    }

    private fun drawCelestials(c: Canvas) {
        if (nightF > 0.08f) {
            for (st in stars) {
                val tw = 0.55f + 0.45f * sin(t * 2.4f + st.phase)
                p.color = Color.argb((nightF * tw * 230).toInt().coerceIn(0, 255), 255, 250, 232)
                c.drawCircle(st.x, st.y, st.r, p)
            }
        }
        val hr = hourNow
        if (hr in 5.4f..19.8f) {
            val q = ((hr - 5.4f) / 14.4f).coerceIn(0f, 1f)
            val sx = w * (0.14f + q * 0.72f); val sy = h * (0.48f - sin(q * PI.toFloat()) * 0.34f); val sr = 28f * d
            p.color = Color.argb(((0.16f + duskF * 0.1f) * 255).toInt(), 255, 238, 168); c.drawCircle(sx, sy, sr * 2.8f, p)
            p.color = Color.argb(86, 255, 244, 196); c.drawCircle(sx, sy, sr * 1.75f, p)
            p.color = if (duskF > 0.4f) Color.rgb(255, 204, 128) else Color.rgb(255, 247, 194); c.drawCircle(sx, sy, sr, p)
        } else {
            val mx = w * 0.76f; val my = h * 0.16f; val mr = 22f * d
            p.color = Color.argb(46, 220, 236, 255); c.drawCircle(mx, my, mr * 2.2f, p)
            p.color = Color.rgb(242, 246, 255); c.drawCircle(mx, my, mr, p)
            p.color = skyTop; c.drawCircle(mx + mr * 0.38f, my - mr * 0.18f, mr * 0.88f, p)
        }
    }

    private fun drawClouds(c: Canvas) {
        val tint = if (nightF > 0.5f) Color.rgb(98, 112, 152) else if (duskF > 0.3f) Color.rgb(255, 196, 172) else Color.WHITE
        for (cl in clouds) {
            val s = 26f * d * cl.scale
            p.color = Color.argb((cl.alpha * 208).toInt(), Color.red(tint), Color.green(tint), Color.blue(tint))
            c.drawCircle(cl.x, cl.y, s, p); c.drawCircle(cl.x - s * 0.9f, cl.y + s * 0.22f, s * 0.76f, p)
            c.drawCircle(cl.x + s * 0.9f, cl.y + s * 0.2f, s * 0.78f, p); c.drawCircle(cl.x + s * 0.28f, cl.y - s * 0.36f, s * 0.7f, p)
        }
    }

    private fun drawSunbeams(c: Canvas) {
        val a = ((1f - nightF * 2f) * 22).toInt().coerceIn(0, 28)
        if (a <= 2) return
        p.color = Color.argb(a, 255, 244, 192)
        for (i in 0 until 3) {
            val bx = w * (0.18f + i * 0.25f) + sin(t * 0.28f + i) * 16f * d
            path.reset(); path.moveTo(bx, 0f); path.lineTo(bx + 54f * d, 0f)
            path.lineTo(bx + 190f * d, waterY() + 30f * d); path.lineTo(bx + 90f * d, waterY() + 30f * d); path.close()
            c.drawPath(path, p)
        }
    }

    private fun drawMeteors(c: Canvas) {
        p.style = Paint.Style.STROKE; p.strokeWidth = 2.2f * d; p.strokeCap = Paint.Cap.ROUND
        for (m in meteors) {
            val fade = (1f - m.life / m.maxLife).coerceIn(0f, 1f)
            val spd = max(1f, hypot(m.vx, m.vy))
            val tx = m.x - (m.vx / spd) * m.len; val ty = m.y - (m.vy / spd) * m.len
            p.color = Color.argb((fade * 255).toInt(), Color.red(m.color), Color.green(m.color), Color.blue(m.color))
            c.drawLine(m.x, m.y, tx, ty, p)
            p.style = Paint.Style.FILL; p.color = Color.argb((fade * 255).toInt(), 255, 255, 255)
            c.drawCircle(m.x, m.y, 2.2f * d, p); p.style = Paint.Style.STROKE
        }
        p.style = Paint.Style.FILL
    }

    private fun drawHorizonScenery(c: Canvas) {
        val wy = waterY()
        if (sceneIdx == 1) {
            p.color = lerpColor(Color.rgb(66, 138, 108), Color.rgb(22, 46, 56), nightF * 0.72f)
            path.reset(); path.moveTo(w * 0.14f, wy + 2f * d); path.quadTo(w * 0.28f, wy - 64f * d, w * 0.44f, wy + 2f * d); path.close(); c.drawPath(path, p)
            path.reset(); path.moveTo(w * 0.62f, wy + 2f * d); path.quadTo(w * 0.78f, wy - 52f * d, w * 0.92f, wy + 2f * d); path.close(); c.drawPath(path, p)
        } else if (sceneIdx == 2 || sceneIdx == 5) {
            val lx = if (sceneIdx == 2) w * 0.78f else w * 0.82f
            p.color = lerpColor(Color.rgb(178, 122, 86), Color.rgb(58, 44, 56), nightF * 0.68f)
            path.reset(); path.moveTo(lx - 80f * d, wy + 4f * d); path.lineTo(lx - 38f * d, wy - 44f * d); path.lineTo(w + 10f, wy - 38f * d); path.lineTo(w + 10f, wy + 4f * d); path.close(); c.drawPath(path, p)
            val lhBase = wy - 42f * d
            p.color = Color.rgb(248, 250, 252); c.drawRect(lx - 8f * d, lhBase - 46f * d, lx + 8f * d, lhBase, p)
            p.color = Color.rgb(239, 68, 68)
            c.drawRect(lx - 7f * d, lhBase - 34f * d, lx + 7f * d, lhBase - 24f * d, p)
            c.drawRect(lx - 8f * d, lhBase - 14f * d, lx + 8f * d, lhBase - 4f * d, p)
            p.color = Color.rgb(185, 28, 28)
            path.reset(); path.moveTo(lx - 10f * d, lhBase - 46f * d); path.lineTo(lx, lhBase - 58f * d); path.lineTo(lx + 10f * d, lhBase - 46f * d); path.close(); c.drawPath(path, p)
            if (nightF > 0.2f || duskF > 0.3f) {
                val sweep = sin(t * 1.1f) * 140f * d
                p.color = Color.argb(((0.18f + nightF * 0.14f) * 255).toInt(), 255, 244, 175)
                path.reset(); path.moveTo(lx, lhBase - 44f * d); path.lineTo(lx - 180f * d + sweep, lhBase - 90f * d); path.lineTo(lx - 180f * d + sweep, lhBase + 10f * d); path.close(); c.drawPath(path, p)
            }
            if (sceneIdx == 5) {
                val hc = intArrayOf(Color.rgb(255, 228, 196), Color.rgb(251, 207, 232), Color.rgb(186, 230, 253), Color.rgb(253, 230, 138))
                for (i in 0 until 4) {
                    val hx = w * (0.08f + i * 0.14f); val hh = (28f + (i % 2) * 12f) * d
                    p.color = if (nightF > 0.5f) Color.rgb(71, 67, 90) else hc[i]
                    c.drawRect(hx, wy - hh, hx + 34f * d, wy + 2f * d, p)
                    p.color = Color.rgb(180, 83, 72)
                    path.reset(); path.moveTo(hx - 3f * d, wy - hh); path.lineTo(hx + 17f * d, wy - hh - 14f * d); path.lineTo(hx + 37f * d, wy - hh); path.close(); c.drawPath(path, p)
                    p.color = if (nightF > 0.25f) Color.rgb(253, 224, 71) else Color.rgb(100, 116, 139)
                    c.drawRect(hx + 7f * d, wy - hh + 8f * d, hx + 14f * d, wy - hh + 16f * d, p)
                    c.drawRect(hx + 20f * d, wy - hh + 8f * d, hx + 27f * d, wy - hh + 16f * d, p)
                }
            }
        } else if (sceneIdx == 3) {
            p.color = lerpColor(Color.rgb(58, 112, 96), Color.rgb(18, 36, 48), nightF * 0.72f)
            path.reset(); path.moveTo(0f, wy + 2f * d)
            for (i in 0..18) path.lineTo((i / 18f) * w, wy - 38f * d - abs(sin(i * 0.7f)) * 58f * d)
            path.lineTo(w.toFloat(), wy + 2f * d); path.close(); c.drawPath(path, p)
        } else if (sceneIdx == 4) {
            p.color = lerpColor(Color.rgb(158, 204, 92), Color.rgb(36, 58, 44), nightF * 0.72f)
            path.reset(); path.moveTo(0f, h.toFloat())
            for (i in 0..24) path.lineTo((i / 24f) * w, h * 0.64f - sin(i * 0.32f) * 32f * d)
            path.lineTo(w.toFloat(), h.toFloat()); path.close(); c.drawPath(path, p)
        }
        if (heatShimmerOn && nightF < 0.25f && duskF < 0.25f) {
            p.color = Color.argb(20, 255, 244, 210); c.drawRect(0f, wy - 12f * d, w.toFloat(), wy + 4f * d, p)
        }
    }

    private fun drawWater(c: Canvas) {
        val wy = waterY()
        val wTop = lerpColor(if (sceneIdx == 1) Color.rgb(24, 186, 198) else Color.rgb(28, 142, 208), Color.rgb(18, 40, 84), nightF * 0.76f)
        val wBot = lerpColor(if (sceneIdx == 1) Color.rgb(14, 128, 152) else Color.rgb(18, 92, 162), Color.rgb(10, 24, 56), nightF * 0.76f)
        if (waterShader == null || wTop != waterTopCached || wBot != waterBotCached) {
            waterTopCached = wTop; waterBotCached = wBot
            waterShader = LinearGradient(0f, wy, 0f, h * 0.85f, wTop, wBot, Shader.TileMode.CLAMP)
        }
        p.shader = waterShader; c.drawRect(0f, wy, w.toFloat(), h.toFloat(), p); p.shader = null

        if (sparklesOn) {
            for (gl in glints) {
                val tw = 0.25f + 0.75f * max(0f, sin(t * 2.8f + gl.phase))
                p.color = if (nightF > 0.4f) Color.argb((tw * 128).toInt(), 210, 232, 255) else Color.argb((tw * 184).toInt(), 255, 250, 210)
                c.drawRect(gl.x, gl.y, gl.x + gl.size * 2.8f, gl.y + 1.8f * d, p)
            }
        }
        if (boatsOn) {
            for (b in boats) {
                val bob = sin(b.phase) * 2.4f * d; val s = b.scale * d
                c.save(); c.translate(b.x, b.y + bob); c.scale(b.dir, 1f)
                p.color = Color.rgb(92, 58, 33)
                path.reset(); path.moveTo(-16f * s, 0f); path.lineTo(18f * s, 0f); path.lineTo(12f * s, 7f * s); path.lineTo(-12f * s, 7f * s); path.close(); c.drawPath(path, p)
                p.color = Color.rgb(62, 39, 35); c.drawRect(-1f * s, -32f * s, 1f * s, 0f, p)
                p.color = b.sailColor
                path.reset(); path.moveTo(1f * s, -30f * s); path.lineTo(16f * s, -4f * s); path.lineTo(1f * s, -4f * s); path.close(); c.drawPath(path, p)
                path.reset(); path.moveTo(-2f * s, -26f * s); path.lineTo(-12f * s, -5f * s); path.lineTo(-2f * s, -5f * s); path.close(); c.drawPath(path, p)
                if (nightF > 0.3f) { p.color = Color.rgb(253, 224, 71); c.drawCircle(14f * s, -2f * s, 2.2f * s, p) }
                c.restore()
            }
        }
        if (wavesOn) {
            p.style = Paint.Style.STROKE
            for (layer in 0..1) {
                p.color = if (layer == 0) Color.argb(115, 255, 255, 255) else Color.argb(184, 235, 252, 255)
                p.strokeWidth = (if (layer == 0) 3f else 4f) * d
                path.reset()
                val wb = h * (0.74f + layer * 0.03f)
                for (i in 0..26) {
                    val px = (i / 26f) * w; val py = wb + sin(t * (1.8f + layer * 0.6f) + i * 0.55f + layer) * 5f * d
                    if (i == 0) path.moveTo(px, py) else path.lineTo(px, py)
                }
                c.drawPath(path, p)
            }
            p.style = Paint.Style.FILL
        }
    }

    private fun drawGround(c: Canvas) {
        val gTop = lerpColor(when { isBeach() -> Color.rgb(248, 222, 162); sceneIdx == 3 -> Color.rgb(78, 138, 74); sceneIdx == 4 -> Color.rgb(122, 184, 82); else -> Color.rgb(188, 174, 152) }, Color.rgb(48, 46, 56), nightF * 0.68f)
        val gBot = lerpColor(when { isBeach() -> Color.rgb(228, 192, 124); sceneIdx == 3 -> Color.rgb(44, 88, 48); sceneIdx == 4 -> Color.rgb(78, 134, 56); else -> Color.rgb(134, 122, 108) }, Color.rgb(28, 28, 36), nightF * 0.68f)
        if (groundShader == null || gTop != groundTopCached || gBot != groundBotCached) {
            groundTopCached = gTop; groundBotCached = gBot
            groundShader = LinearGradient(0f, h * 0.72f, 0f, h.toFloat(), gTop, gBot, Shader.TileMode.CLAMP)
        }
        p.shader = groundShader
        path.reset(); path.moveTo(0f, h.toFloat())
        for (i in 0..26) { val px = (i / 26f) * w; path.lineTo(px, shoreYAt(px)) }
        path.lineTo(w.toFloat(), h.toFloat()); path.close(); c.drawPath(path, p); p.shader = null

        if (sceneIdx == 0) {
            val ux = w * 0.72f; val uy = shoreYAt(ux) + 18f * d
            p.color = Color.rgb(109, 76, 65); p.strokeWidth = 3f * d; p.style = Paint.Style.STROKE
            c.drawLine(ux, uy, ux + 10f * d, uy - 54f * d, p); p.style = Paint.Style.FILL
            c.save(); c.translate(ux + 10f * d, uy - 52f * d); c.rotate(10f + sin(t * 1.4f) * 2f)
            p.color = Color.rgb(239, 68, 68); rect.set(-32f * d, -32f * d, 32f * d, 32f * d); c.drawArc(rect, 180f, 180f, true, p)
            p.color = Color.rgb(255, 248, 225); c.drawArc(rect, 240f, 60f, true, p); c.restore()
        }
        if (sceneIdx == 3) {
            val tx = w * 0.28f; val ty = shoreYAt(tx) + 22f * d
            p.color = if (nightF > 0.3f) Color.rgb(245, 158, 11) else Color.rgb(234, 88, 12)
            path.reset(); path.moveTo(tx - 38f * d, ty); path.lineTo(tx, ty - 42f * d); path.lineTo(tx + 38f * d, ty); path.close(); c.drawPath(path, p)
            p.color = if (nightF > 0.25f) Color.rgb(254, 240, 138) else Color.rgb(69, 26, 3)
            path.reset(); path.moveTo(tx - 10f * d, ty); path.lineTo(tx, ty - 28f * d); path.lineTo(tx + 12f * d, ty); path.close(); c.drawPath(path, p)
        }
    }

    private fun drawPalmsAndSunflowers(c: Canvas) {
        p.style = Paint.Style.STROKE; p.strokeCap = Paint.Cap.ROUND
        for (pm in palms) {
            val sway = sin(t * 1.3f + pm.phase) * 8f * d + wind * 0.22f
            val tx = pm.x + pm.lean * pm.height + sway; val ty = pm.baseY - pm.height
            p.color = lerpColor(Color.rgb(122, 82, 52), Color.rgb(44, 30, 26), nightF * 0.65f); p.strokeWidth = 10f * d
            path.reset(); path.moveTo(pm.x, pm.baseY); path.quadTo(pm.x + pm.lean * pm.height * 0.45f, pm.baseY - pm.height * 0.52f, tx, ty); c.drawPath(path, p)
            p.color = lerpColor(Color.rgb(68, 148, 86), Color.rgb(22, 58, 42), nightF * 0.68f); p.strokeWidth = 6.5f * d
            for (f in 0 until pm.fronds) {
                val ang = (f.toFloat() / pm.fronds) * 6.283f + sin(t * 1.8f + pm.phase + f) * 0.08f
                val fx = tx + cos(ang) * 52f * d; val fy = ty + sin(ang) * 26f * d + 22f * d
                path.reset(); path.moveTo(tx, ty); path.quadTo((tx + fx) * 0.5f, ty - 18f * d, fx, fy); c.drawPath(path, p)
            }
        }
        p.style = Paint.Style.FILL
        for (sf in sunflowers) {
            c.save(); c.translate(sf.x, sf.y); c.rotate(Math.toDegrees(sf.swayA.toDouble()).toFloat())
            p.color = Color.rgb(63, 125, 60); p.strokeWidth = 3.2f * d; p.style = Paint.Style.STROKE
            c.drawLine(0f, 0f, 0f, -sf.stemH, p); p.style = Paint.Style.FILL
            p.color = Color.rgb(250, 204, 21)
            for (i in 0 until 10) {
                val a = (i / 10f) * 6.283f
                c.drawCircle(cos(a) * sf.headR * 0.85f, -sf.stemH + sin(a) * sf.headR * 0.85f, sf.headR * 0.34f, p)
            }
            p.color = Color.rgb(92, 58, 33); c.drawCircle(0f, -sf.stemH, sf.headR * 0.55f, p)
            c.restore()
        }
    }

    private fun drawCampfire(c: Canvas) {
        val fx = w * 0.5f; val fy = shoreYAt(fx) + 22f * d; val flick = sin(t * 14f) * 3f * d
        p.color = Color.rgb(93, 64, 55)
        c.save(); c.translate(fx, fy); c.rotate(16f); c.drawRect(-16f * d, -3f * d, 16f * d, 3f * d, p); c.restore()
        c.save(); c.translate(fx, fy); c.rotate(-16f); c.drawRect(-16f * d, -3f * d, 16f * d, 3f * d, p); c.restore()
        p.color = Color.argb(56, 255, 152, 0); c.drawCircle(fx, fy - 8f * d, 38f * d + flick, p)
        p.color = Color.rgb(255, 112, 67)
        path.reset(); path.moveTo(fx - 10f * d, fy); path.quadTo(fx + flick * 0.5f, fy - 28f * d, fx + 10f * d, fy); path.close(); c.drawPath(path, p)
        p.color = Color.rgb(255, 224, 130)
        path.reset(); path.moveTo(fx - 5f * d, fy); path.quadTo(fx - flick * 0.4f, fy - 18f * d, fx + 5f * d, fy); path.close(); c.drawPath(path, p)
    }

    private fun drawSmoke(c: Canvas) {
        for (sm in smokePuffs) {
            val a = ((sm.alpha * (1f - sm.life / sm.maxLife)) * 255).toInt().coerceIn(0, 255)
            p.color = Color.argb(a, 220, 224, 230); c.drawCircle(sm.x, sm.y, sm.r, p)
        }
    }

    private fun drawShells(c: Canvas) {
        for (sh in shells) {
            c.save(); c.translate(sh.x, sh.y); c.rotate(Math.toDegrees(sh.rot.toDouble()).toFloat())
            val s = 8f * d * sh.scale; p.color = sh.color
            if (sh.kind == 1) {
                path.reset()
                for (i in 0 until 10) {
                    val r = if (i % 2 == 0) s else s * 0.42f; val a = (i * PI.toFloat()) / 5f - PI.toFloat() / 2f
                    if (i == 0) path.moveTo(cos(a) * r, sin(a) * r) else path.lineTo(cos(a) * r, sin(a) * r)
                }
                path.close(); c.drawPath(path, p)
            } else {
                rect.set(-s * 0.85f, -s * 0.85f, s * 0.85f, s * 0.85f); c.drawArc(rect, 180f, 180f, true, p)
            }
            c.restore()
        }
    }

    private fun drawLimb2(
        c: Canvas,
        hx: Float, hy: Float,
        a1: Float, l1: Float,
        a2: Float, l2: Float,
        w1: Float, w2: Float,
        col1: Int, col2: Int,
        pawCol: Int = 0, pawR: Float = 0f
    ) {
        val kx = hx + sin(a1) * l1
        val ky = hy + cos(a1) * l1
        val fx = kx + sin(a1 + a2) * l2
        val fy = ky + cos(a1 + a2) * l2
        p.style = Paint.Style.STROKE
        p.strokeCap = Paint.Cap.ROUND
        p.color = col1
        p.strokeWidth = w1
        c.drawLine(hx, hy, kx, ky, p)
        p.color = col2
        p.strokeWidth = w2
        c.drawLine(kx, ky, fx, fy, p)
        p.style = Paint.Style.FILL
        if (pawR > 0f && pawCol != 0) {
            p.color = pawCol
            rect.set(fx + pawR * 0.35f - pawR * 1.2f, fy - pawR * 0.72f, fx + pawR * 0.35f + pawR * 1.2f, fy + pawR * 0.72f)
            c.drawOval(rect, p)
        }
    }

    private fun drawDolphins(c: Canvas) {
        p.style = Paint.Style.FILL
        for (dl in dolphins) {
            val s = d * 1.05f
            val tailFlex = sin(t * 10f + dl.x * 0.05f) * 0.28f
            c.save()
            c.translate(dl.x, dl.y)
            c.scale(dl.dir * dl.scale, dl.scale)
            c.rotate(Math.toDegrees(dl.rot.toDouble()).toFloat())
            // Articulated tail peduncle & flexing horizontal flukes
            c.save()
            c.translate(-17f * s, 0.5f * s)
            c.rotate(tailFlex * 57.29578f)
            p.color = Color.rgb(59, 92, 120)
            path.reset(); path.moveTo(2f * s, -4.5f * s); path.lineTo(-10f * s, -2f * s); path.lineTo(-10f * s, 2f * s); path.lineTo(2f * s, 4.5f * s); path.close()
            c.drawPath(path, p)
            c.translate(-10f * s, 0f)
            c.rotate(tailFlex * 0.8f * 57.29578f)
            p.color = Color.rgb(43, 70, 94)
            path.reset()
            path.moveTo(2f * s, 0f)
            path.quadTo(-8f * s, -10.5f * s, -10f * s, -9f * s)
            path.quadTo(-5f * s, -1f * s, -4f * s, 0f)
            path.quadTo(-5f * s, 1f * s, -10f * s, 9f * s)
            path.quadTo(-8f * s, 10.5f * s, 2f * s, 0f)
            c.drawPath(path, p)
            c.restore()
            // Hydrodynamic body & bottlenose rostrum
            p.color = Color.rgb(71, 106, 138)
            path.reset()
            path.moveTo(24f * s, 1.8f * s)
            path.quadTo(18f * s, -1.5f * s, 14f * s, -5f * s)
            path.quadTo(2f * s, -11.5f * s, -17f * s, -4f * s)
            path.quadTo(-17f * s, 4f * s, -6f * s, 6.8f * s)
            path.quadTo(10f * s, 8.2f * s, 19f * s, 3.8f * s)
            path.quadTo(22.5f * s, 3.5f * s, 24f * s, 1.8f * s)
            c.drawPath(path, p)
            // Cream-silver belly
            p.color = Color.rgb(220, 230, 240)
            rect.set(-12f * s, 0.8f * s, 16f * s, 7.2f * s)
            c.drawOval(rect, p)
            // Wet dorsal highlight
            p.style = Paint.Style.STROKE; p.color = Color.argb(107, 255, 255, 255); p.strokeWidth = 1.6f * s
            path.reset(); path.moveTo(-10f * s, -5.5f * s); path.quadTo(2f * s, -8.5f * s, 11f * s, -5f * s)
            c.drawPath(path, p)
            p.style = Paint.Style.FILL
            // Falcate dorsal fin & curved pectoral flipper
            p.color = Color.rgb(51, 78, 104)
            path.reset(); path.moveTo(-5f * s, -7f * s); path.quadTo(-8f * s, -17f * s, -12f * s, -15f * s); path.quadTo(-7f * s, -10f * s, 3f * s, -7f * s); path.close()
            c.drawPath(path, p)
            path.reset(); path.moveTo(5f * s, 4f * s); path.quadTo(-1f * s, 12.5f * s, -5f * s, 11f * s); path.quadTo(-1f * s, 6.5f * s, 1f * s, 3f * s); path.close()
            c.drawPath(path, p)
            // Eye & smile line
            p.color = Color.rgb(15, 23, 42); c.drawCircle(14f * s, -0.8f * s, 1.2f * s, p)
            p.color = Color.WHITE; c.drawCircle(13.7f * s, -1.2f * s, 0.35f * s, p)
            p.style = Paint.Style.STROKE; p.color = Color.rgb(30, 41, 59); p.strokeWidth = 0.8f * s
            path.reset(); path.moveTo(16.5f * s, 2.2f * s); path.quadTo(20f * s, 2.6f * s, 23f * s, 1.8f * s)
            c.drawPath(path, p)
            p.style = Paint.Style.FILL
            c.restore()
        }
    }

    private fun drawChars(c: Canvas) {
        val sandalCol = Color.rgb(124, 83, 56)
        val sandalShade = Color.rgb(88, 56, 36)
        val hairCol = Color.rgb(88, 56, 38)
        for (ch in chars) {
            val s = ch.size * d * 1.06f
            val gy = ch.groundY - ch.jumpY
            val breath = sin(t * 2.2f + ch.phase) * 0.42f * s
            val air = ch.jumpY > 1f * d
            val walking = (ch.mode == 0 || ch.mode == 1) && ch.pauseTimer <= 0f && abs(ch.targetX - ch.x) > 10f * d && !air
            val ph = ch.phase
            val bob = if (walking) abs(sin(ph)) * 2.2f * s else 0f
            val skinShade = lerpColor(ch.skin, Color.rgb(72, 42, 34), 0.2f)
            val outfitShade = lerpColor(ch.outfit, Color.rgb(24, 28, 42), 0.24f)
            val shortsCol = Color.rgb(241, 245, 249)
            val shortsShade = Color.rgb(198, 210, 224)
            if (ch.mode == 2) {
                p.color = Color.rgb(223, 186, 120)
                c.drawRect(ch.x + ch.dir * 20f * s, ch.groundY - 12f * s, ch.x + ch.dir * 40f * s, ch.groundY + 2f * s, p)
                c.drawRect(ch.x + ch.dir * 22f * s, ch.groundY - 22f * s, ch.x + ch.dir * 28f * s, ch.groundY - 12f * s, p)
                c.drawRect(ch.x + ch.dir * 32f * s, ch.groundY - 22f * s, ch.x + ch.dir * 38f * s, ch.groundY - 12f * s, p)
                p.style = Paint.Style.STROKE; p.color = Color.rgb(109, 76, 65); p.strokeWidth = 1.6f * s
                c.drawLine(ch.x + ch.dir * 30f * s, ch.groundY - 12f * s, ch.x + ch.dir * 30f * s, ch.groundY - 30f * s, p)
                p.style = Paint.Style.FILL
                p.color = Color.rgb(239, 68, 68)
                path.reset(); path.moveTo(ch.x + ch.dir * 30f * s, ch.groundY - 30f * s); path.lineTo(ch.x + ch.dir * 39f * s, ch.groundY - 26f * s); path.lineTo(ch.x + ch.dir * 30f * s, ch.groundY - 22f * s); path.close()
                c.drawPath(path, p)
            }
            val shS = (1f - ch.jumpY / (160f * d)).coerceIn(0.35f, 1f)
            p.color = Color.argb((52f * shS).toInt(), 0, 0, 0)
            rect.set(ch.x - 13f * s * shS, ch.groundY + 3f * s - 3.6f * s * shS, ch.x + 13f * s * shS, ch.groundY + 3f * s + 3.6f * s * shS)
            c.drawOval(rect, p)

            c.save()
            c.translate(ch.x, gy - bob)
            c.scale(ch.dir, 1f)
            // Articulated 2-segment legs & sandals with stride
            val legA = if (air) 0.35f else if (walking) sin(ph) * 0.44f else 0.04f
            val bend1 = if (air) -0.45f else if (walking) -max(0f, -cos(ph)) * 0.52f else -0.04f
            val bend2 = if (air) -0.45f else if (walking) -max(0f, cos(ph)) * 0.52f else -0.04f
            drawLimb2(c, -2.3f * s, -14f * s, -legA, 7.8f * s, bend2, 7.2f * s, 4.4f * s, 3.6f * s, skinShade, skinShade, sandalShade, 2.5f * s)
            drawLimb2(c, 2.3f * s, -14f * s, legA, 7.8f * s, bend1, 7.2f * s, 4.6f * s, 3.8f * s, ch.skin, ch.skin, sandalCol, 2.7f * s)

            // Back swinging arm (depth shaded)
            val backArm = if (ch.mode == 1 && !walking) -0.6f + sin(t * 4f + ch.phase) * 0.25f else if (walking) legA * 0.68f else -0.16f + sin(t * 1.8f + ch.phase) * 0.08f
            drawLimb2(c, -2.8f * s, -26.2f * s - breath * 0.4f, backArm, 6.8f * s, 0.44f, 5.8f * s, 3.5f * s, 2.9f * s, skinShade, skinShade, skinShade, 1.85f * s)

            // Contoured summer shirt with side shading & stripe + shorts trim
            val tyOff = -breath * 0.4f
            p.color = ch.outfit
            path.reset()
            path.moveTo(-6.8f * s, -28.6f * s + tyOff); path.lineTo(6.8f * s, -28.6f * s + tyOff)
            path.quadTo(8.4f * s, -21f * s + tyOff, 7.6f * s, -15.2f * s + tyOff)
            path.lineTo(-7.6f * s, -15.2f * s + tyOff)
            path.quadTo(-8.4f * s, -21f * s + tyOff, -6.8f * s, -28.6f * s + tyOff)
            path.close()
            c.drawPath(path, p)
            p.color = outfitShade
            path.reset()
            path.moveTo(-6.8f * s, -28.6f * s + tyOff); path.lineTo(-1.8f * s, -28.6f * s + tyOff)
            path.lineTo(-2.4f * s, -15.2f * s + tyOff); path.lineTo(-7.6f * s, -15.2f * s + tyOff)
            path.quadTo(-8.4f * s, -21f * s + tyOff, -6.8f * s, -28.6f * s + tyOff); path.close()
            c.drawPath(path, p)
            p.color = Color.argb(95, 255, 255, 255)
            c.drawRect(-7.2f * s, -21.2f * s + tyOff, 7.2f * s, -19.1f * s + tyOff, p)
            // Shorts with subtle shadow
            p.color = shortsCol
            rect.set(-7.6f * s, -15.6f * s + tyOff, 7.6f * s, -11.2f * s + tyOff)
            c.drawRoundRect(rect, 2.2f * s, 2.2f * s, p)
            p.color = shortsShade
            c.drawRect(-7.6f * s, -15.6f * s + tyOff, -1.6f * s, -11.2f * s + tyOff, p)

            // Neck with chin shadow
            p.color = ch.skin
            c.drawRect(-2.2f * s, -32.2f * s + tyOff, 2.2f * s, -27.8f * s + tyOff, p)
            p.color = skinShade
            rect.set(-2.2f * s, -32.2f * s + tyOff, 2.2f * s, -30.0f * s + tyOff)
            c.drawOval(rect, p)

            // Sculpted profile head group with subtle lookTilt
            c.save()
            c.translate(0.3f * s, -35.8f * s + tyOff)
            c.rotate(ch.lookTilt * 57.29578f)
            // Back hair
            p.color = hairCol
            rect.set(-9.0f * s, -5.8f * s, 2.0f * s, 6.2f * s)
            c.drawOval(rect, p)
            // Face + nose tip
            p.color = ch.skin
            rect.set(-7.4f * s, -7.6f * s, 8.0f * s, 7.4f * s)
            c.drawOval(rect, p)
            path.reset()
            path.moveTo(6.5f * s, -1.8f * s); path.lineTo(9.1f * s, 0.3f * s); path.lineTo(6.9f * s, 2.0f * s); path.close()
            c.drawPath(path, p)
            // Ear with inner shade
            c.drawCircle(-1.6f * s, 0.4f * s, 2.0f * s, p)
            p.color = skinShade
            c.drawCircle(-1.6f * s, 0.4f * s, 0.9f * s, p)
            // Rosy cheek & warm smile
            p.color = Color.argb(72, 244, 114, 182)
            rect.set(2.8f * s, 1.4f * s, 6.6f * s, 4.0f * s)
            c.drawOval(rect, p)
            p.style = Paint.Style.STROKE; p.color = Color.rgb(138, 72, 58); p.strokeWidth = 1.0f * s; p.strokeCap = Paint.Cap.ROUND
            path.reset(); path.moveTo(4.2f * s, 3.6f * s); path.quadTo(5.6f * s, 4.5f * s, 6.9f * s, 3.3f * s); c.drawPath(path, p)
            // Sleek sunglasses with temple arm & crisp reflection
            p.color = Color.rgb(15, 23, 42); p.strokeWidth = 1.25f * s
            c.drawLine(-2.4f * s, -1.6f * s, 0.2f * s, -1.6f * s, p)
            p.style = Paint.Style.FILL
            rect.set(-0.2f * s, -3.2f * s, 7.5f * s, 0.3f * s)
            c.drawRoundRect(rect, 1.3f * s, 1.3f * s, p)
            p.style = Paint.Style.STROKE; p.color = Color.argb(175, 255, 255, 255); p.strokeWidth = 1.1f * s
            c.drawLine(1.0f * s, -2.5f * s, 2.8f * s, -0.5f * s, p)
            p.style = Paint.Style.FILL

            // Soft curved draped hat ribbon
            val ribWave = sin(t * 4.2f + ch.phase) * 2.0f * s
            p.color = ch.outfit
            path.reset()
            path.moveTo(-6.8f * s, -5.8f * s)
            path.cubicTo(-10.8f * s + ribWave * 0.4f, -3.0f * s, -12.0f * s + ribWave, 2.0f * s, -9.8f * s + ribWave * 1.1f, 5.2f * s)
            path.lineTo(-7.8f * s + ribWave, 4.6f * s)
            path.cubicTo(-9.6f * s + ribWave * 0.7f, 1.6f * s, -8.6f * s + ribWave * 0.3f, -2.2f * s, -5.4f * s, -5.2f * s)
            path.close()
            c.drawPath(path, p)
            // Sun hat + shaded brim underside + band
            p.color = lerpColor(ch.hatColor, Color.rgb(122, 102, 74), 0.22f)
            rect.set(-13.8f * s, -7.8f * s, 14.0f * s, -2.0f * s)
            c.drawOval(rect, p)
            p.color = ch.hatColor
            rect.set(-13.4f * s, -9.0f * s, 13.6f * s, -3.2f * s)
            c.drawOval(rect, p)
            rect.set(-7.6f * s, -13.6f * s, 7.6f * s, 1.6f * s)
            c.drawArc(rect, 180f, 180f, true, p)
            p.color = ch.outfit
            c.drawRect(-7.4f * s, -7.8f * s, 7.4f * s, -5.8f * s, p)
            c.restore()

            // Mode-specific front arm
            when (ch.mode) {
                1 -> {
                    val wave = sin(t * 5f + ch.phase) * 0.32f
                    drawLimb2(c, 2.8f * s, -26.2f * s + tyOff, 0.85f + wave, 6.8f * s, 0.9f, 6f * s, 3.6f * s, 3f * s, ch.skin, ch.skin, ch.skin, 1.9f * s)
                }
                2 -> {
                    val scoop = sin(t * 4.2f + ch.phase) * 0.25f
                    drawLimb2(c, 2.8f * s, -26.2f * s + tyOff, 0.4f + scoop, 6.8f * s, 0.5f, 6f * s, 3.6f * s, 3f * s, ch.skin, ch.skin, ch.skin, 1.9f * s)
                    p.color = Color.rgb(245, 158, 11)
                    c.drawRect(10f * s, -18f * s + scoop * 6f * s, 14f * s, -12f * s + scoop * 6f * s, p)
                }
                else -> {
                    val frontArm = if (walking) -legA * 0.68f else 0.2f + sin(t * 1.9f + ch.phase) * 0.06f
                    drawLimb2(c, 2.8f * s, -26.2f * s + tyOff, frontArm, 6.8f * s, 0.45f, 5.8f * s, 3.6f * s, 3f * s, ch.skin, ch.skin, ch.skin, 1.9f * s)
                }
            }
            c.restore()
        }
    }

    private fun drawBeachBall(c: Canvas) {
        if (!ball.active) return
        c.save(); c.translate(ball.x, ball.y); c.rotate(Math.toDegrees(ball.rot.toDouble()).toFloat())
        val cols = intArrayOf(Color.rgb(239, 68, 68), Color.WHITE, Color.rgb(56, 189, 248), Color.rgb(250, 204, 21))
        rect.set(-ball.r, -ball.r, ball.r, ball.r)
        for (i in 0..3) { p.color = cols[i]; c.drawArc(rect, i * 90f, 90f, true, p) }
        p.color = Color.WHITE; c.drawCircle(0f, 0f, ball.r * 0.25f, p); c.restore()
    }

    private fun drawCrabs(c: Canvas) {
        for (cr in crabs) {
            val s = cr.size * d * 1.08f
            val cy = cr.groundY - cr.jumpY
            val shS = (1f - cr.jumpY / (200f * d)).coerceIn(0.35f, 1f)
            p.color = Color.argb((62f * shS).toInt(), 0, 0, 0)
            rect.set(cr.x - 14.5f * s * shS, cr.groundY + 3f * s - 4f * s * shS, cr.x + 14.5f * s * shS, cr.groundY + 3f * s + 4f * s * shS)
            c.drawOval(rect, p)

            c.save()
            c.translate(cr.x, cy)
            if (cr.state == 2) c.rotate(sin(t * 16f) * 8f)
            // 6 articulated 2-jointed walking legs with alternating wave gait
            val walking = cr.state == 0 || cr.state == 2
            val rate = if (cr.state == 2) t * 22f else cr.phase * 1.6f
            p.style = Paint.Style.STROKE; p.color = cr.color; p.strokeWidth = 2.1f * s; p.strokeCap = Paint.Cap.ROUND
            for (side in floatArrayOf(-1f, 1f)) {
                for (li in 0..2) {
                    val sw = if (walking) sin(rate + li * 1.4f + (if (side < 0f) 0.8f else 0f)) * (if (cr.state == 2) 0.45f else 0.28f) else 0f
                    val bx = side * (7.5f - li * 0.8f) * s
                    val by = (-5.5f + li * 2f) * s
                    val kx = bx + side * (5.5f + li * 0.5f) * s
                    val ky = by - (2.8f - li * 0.5f) * s + sw * 4f * s
                    val fx = kx + side * 4.2f * s
                    val fy = by + (6.5f + li * 0.8f) * s + sw * 5f * s
                    c.drawLine(bx, by, kx, ky, p)
                    c.drawLine(kx, ky, fx, fy, p)
                }
            }
            // Hinged cheliped arms + opening/closing articulated pincers
            val snapOpen = 0.25f + abs(sin(t * 12f)) * cr.clawSnap * 0.72f
            for (side in floatArrayOf(-1f, 1f)) {
                val elbowX = side * 12.5f * s; val elbowY = -8.5f * s
                val wristX = side * 13.5f * s; val wristY = -14.5f * s
                p.style = Paint.Style.STROKE; p.color = cr.color; p.strokeWidth = 3f * s
                c.drawLine(side * 7f * s, -7f * s, elbowX, elbowY, p)
                c.drawLine(elbowX, elbowY, wristX, wristY, p)
                p.style = Paint.Style.FILL
                c.save()
                c.translate(wristX, wristY)
                c.scale(side, 1f)
                p.color = cr.accent
                rect.set(-4.4f * s, -4.4f * s, 4.4f * s, 4.4f * s)
                c.drawArc(rect, 12f, 185f, true, p)
                c.save()
                c.rotate(-snapOpen * 57.29578f)
                c.drawArc(rect, 180f, 180f, true, p)
                c.restore()
                c.restore()
            }
            // Carapace with highlight
            p.color = cr.color
            rect.set(-11.8f * s, -15f * s, 11.8f * s, 0.6f * s)
            c.drawOval(rect, p)
            p.color = Color.argb(56, 255, 255, 255)
            rect.set(-8.2f * s, -13f * s, 4.2f * s, -8f * s)
            c.drawOval(rect, p)
            // Independent swaying eyestalks with glossy eyes
            val eyeSway = sin(t * 3.5f + cr.phase) * 0.14f
            for (side in floatArrayOf(-1f, 1f)) {
                c.save()
                c.translate(side * 4f * s, -12f * s)
                c.rotate((side * 0.15f + eyeSway) * 57.29578f)
                p.style = Paint.Style.STROKE; p.color = cr.color; p.strokeWidth = 2f * s
                c.drawLine(0f, 0f, 0f, -4.8f * s, p)
                p.style = Paint.Style.FILL
                p.color = Color.rgb(15, 23, 42); c.drawCircle(0f, -5.2f * s, 1.9f * s, p)
                p.color = Color.WHITE; c.drawCircle(-0.5f * s, -5.8f * s, 0.55f * s, p)
                c.restore()
            }
            c.restore()
        }
    }

    private fun drawSeagulls(c: Canvas) {
        val mantle = if (nightF > 0.5f) Color.rgb(148, 163, 184) else Color.rgb(100, 116, 139)
        val white = if (nightF > 0.5f) Color.rgb(226, 232, 240) else Color.WHITE
        p.style = Paint.Style.FILL
        for (g in gulls) {
            val s = 1.05f * d * g.scale
            val dir = if (g.vx >= 0f) 1f else -1f
            val p1 = sin(g.wingPhase)
            val p2 = sin(g.wingPhase - 0.85f)
            val wristY = -p1 * 10f * s
            val tipY = wristY - p2 * 10.5f * s

            c.save()
            c.translate(g.x, g.y)
            c.scale(dir, 1f)
            // Far wing
            p.color = mantle
            path.reset(); path.moveTo(0f, -1f * s); path.lineTo(-4f * s, wristY * 0.8f - 2f * s); path.lineTo(-12f * s, tipY * 0.72f - 1f * s); path.lineTo(-7f * s, 0f); path.close()
            c.drawPath(path, p)
            // Fanned white tail, body & head
            p.color = white
            path.reset(); path.moveTo(-6f * s, 0f); path.lineTo(-13f * s, -2.5f * s); path.lineTo(-13f * s, 2.5f * s); path.close()
            c.drawPath(path, p)
            rect.set(-7.8f * s, -3.1f * s, 7.8f * s, 3.1f * s)
            c.drawOval(rect, p)
            c.drawCircle(7.5f * s, -1.5f * s, 2.6f * s, p)
            // Yellow-orange beak
            p.color = Color.rgb(245, 158, 11)
            path.reset(); path.moveTo(9.8f * s, -2.2f * s); path.lineTo(14f * s, -1f * s); path.lineTo(9.8f * s, -0.3f * s); path.close()
            c.drawPath(path, p)
            // Iconic bent-wrist 2-segment gull wing with black wingtips
            p.color = mantle
            path.reset(); path.moveTo(2.5f * s, -0.5f * s); path.lineTo(-2f * s, wristY - 2.5f * s); path.lineTo(-7f * s, wristY * 0.65f + 1.5f * s); path.lineTo(-4.5f * s, 1.8f * s); path.close()
            c.drawPath(path, p)
            p.color = Color.rgb(30, 41, 59)
            path.reset(); path.moveTo(-2f * s, wristY - 2.5f * s); path.lineTo(-12.5f * s, tipY - 1.5f * s); path.lineTo(-15.5f * s, tipY + 1.8f * s); path.lineTo(-7f * s, wristY * 0.65f + 1.5f * s); path.close()
            c.drawPath(path, p)
            c.restore()
        }
    }

    private fun drawDragonflies(c: Canvas) {
        for (df in dragonflies) {
            val s = d * 1.08f
            val tailWave = sin(t * 8f + df.wingPhase * 0.2f) * 1.8f * s
            c.save()
            c.translate(df.x, df.y)
            c.scale(df.dir, 1f)
            // Out-of-phase veined translucent wings
            val w1 = sin(df.wingPhase) * 3.2f * s
            val w2 = sin(df.wingPhase + 1.6f) * 3.2f * s
            c.save(); c.translate(2.5f * s, -4.5f * s + w1); c.rotate(-12.6f)
            p.style = Paint.Style.FILL; p.color = Color.argb(174, 235, 252, 255)
            rect.set(-7.6f * s, -2f * s, 7.6f * s, 2f * s); c.drawOval(rect, p)
            p.style = Paint.Style.STROKE; p.color = Color.argb(184, 186, 230, 253); p.strokeWidth = 0.7f * s; c.drawOval(rect, p)
            c.restore()
            c.save(); c.translate(-1.5f * s, -3.8f * s + w2); c.rotate(12.6f)
            p.style = Paint.Style.FILL; p.color = Color.argb(174, 235, 252, 255)
            rect.set(-6.8f * s, -1.8f * s, 6.8f * s, 1.8f * s); c.drawOval(rect, p)
            p.style = Paint.Style.STROKE; p.color = Color.argb(184, 186, 230, 253); p.strokeWidth = 0.7f * s; c.drawOval(rect, p)
            c.restore()
            // Swaying iridescent segmented abdomen
            p.style = Paint.Style.STROKE; p.color = df.color; p.strokeWidth = 2.2f * s; p.strokeCap = Paint.Cap.ROUND
            path.reset(); path.moveTo(2f * s, 0f); path.quadTo(-5f * s, tailWave * 0.6f, -13f * s, tailWave)
            c.drawPath(path, p)
            p.style = Paint.Style.FILL
            // Rounded thorax & compound eyes
            p.color = df.color; rect.set(0.6f * s, -2.2f * s, 7f * s, 2.2f * s); c.drawOval(rect, p)
            p.color = Color.rgb(15, 23, 42); c.drawCircle(7.6f * s, -0.5f * s, 1.6f * s, p)
            p.color = Color.argb(140, 255, 255, 255); c.drawCircle(7.3f * s, -1f * s, 0.5f * s, p)
            c.restore()
        }
    }

    private fun drawFireflies(c: Canvas) {
        val vis = max(nightF, duskF * 0.65f)
        for (ff in fireflies) {
            val glow = 0.35f + 0.65f * max(0f, sin(ff.phase))
            val a = (vis * glow * 255).toInt().coerceIn(0, 255)
            p.color = Color.argb(a / 4, 255, 244, 120); c.drawCircle(ff.x, ff.y, ff.r * 3.6f, p)
            p.color = Color.argb(a, 255, 252, 188); c.drawCircle(ff.x, ff.y, ff.r, p)
        }
    }

    private fun drawLanterns(c: Canvas) {
        for (ln in lanterns) {
            val fade = (1f - ln.life / ln.maxLife).coerceIn(0f, 1f); val s = 12f * d * ln.scale
            p.color = Color.argb((fade * 62).toInt(), 255, 196, 86); c.drawCircle(ln.x, ln.y, s * 2.1f, p)
            p.color = Color.argb((fade * 235).toInt(), Color.red(ln.color), Color.green(ln.color), Color.blue(ln.color))
            rect.set(ln.x - s * 0.62f, ln.y - s * 0.85f, ln.x + s * 0.62f, ln.y + s * 0.65f); c.drawRoundRect(rect, 4f * d, 4f * d, p)
            p.color = Color.argb((fade * 240).toInt(), 255, 249, 196); c.drawCircle(ln.x, ln.y + s * 0.1f, s * 0.35f, p)
        }
    }

    private fun drawRocketsAndSparks(c: Canvas) {
        for (rk in rockets) { p.color = rk.color; c.drawCircle(rk.x, rk.y, 2.8f * d, p) }
        for (sk in sparks) {
            val a = (1f - sk.life / sk.maxLife).coerceIn(0f, 1f)
            p.color = Color.argb((a * 255).toInt(), Color.red(sk.color), Color.green(sk.color), Color.blue(sk.color))
            c.drawCircle(sk.x, sk.y, sk.size * (0.5f + a * 0.5f), p)
        }
    }

    private fun drawRain(c: Canvas) {
        p.style = Paint.Style.STROKE; p.strokeWidth = 1.4f * d; p.color = Color.argb(132, 206, 232, 255)
        val dx = wind * 0.14f
        for (rd in rainDrops) c.drawLine(rd.x, rd.y, rd.x + dx, rd.y + rd.len, p)
        p.style = Paint.Style.FILL
    }

    private fun drawTopFrame(c: Canvas) {
        val sway = sin(t * 1.5f) * 6f * d + wind * 0.22f
        if (frameStyle == 2) {
            p.style = Paint.Style.STROKE; p.strokeWidth = 2f * d; p.color = Color.argb(190, 40, 34, 30)
            path.reset(); path.moveTo(-10f, 12f * d); path.quadTo(w * 0.5f + sway * 0.4f, 58f * d, w + 10f, 12f * d); c.drawPath(path, p)
            p.style = Paint.Style.FILL
            for (i in 1..9) {
                val q = i / 10f; val bx = q * w; val by = (1 - q) * (1 - q) * 12f * d + 2 * (1 - q) * q * 58f * d + q * q * 12f * d
                val glow = 0.72f + 0.28f * sin(t * 2.4f + i)
                p.color = Color.argb((glow * 86).toInt(), 255, 224, 115); c.drawCircle(bx, by + 6f * d, 13f * d, p)
                p.color = Color.rgb(255, 243, 176); c.drawCircle(bx, by + 6f * d, 4.4f * d, p)
            }
        } else {
            p.style = Paint.Style.STROKE; p.strokeWidth = 6f * d; p.strokeCap = Paint.Cap.ROUND
            p.color = if (nightF > 0.5f) Color.rgb(27, 67, 50) else Color.rgb(45, 106, 79)
            for (side in intArrayOf(-1, 1)) {
                val ox = if (side < 0) 0f else w.toFloat()
                for (f in 0..2) {
                    val ex = ox - side * (78f + f * 32f) * d + sway; val ey = (36f + f * 24f) * d
                    path.reset(); path.moveTo(ox, -6f * d); path.quadTo(ox - side * 42f * d, ey * 0.45f, ex, ey); c.drawPath(path, p)
                    if (frameStyle == 1 && f == 1) {
                        p.style = Paint.Style.FILL
                        p.color = Color.rgb(251, 113, 133); c.drawCircle(ox - side * 48f * d + sway * 0.5f, 28f * d, 8f * d, p)
                        p.color = Color.rgb(253, 224, 71); c.drawCircle(ox - side * 48f * d + sway * 0.5f, 28f * d, 3f * d, p)
                        p.style = Paint.Style.STROKE; p.color = if (nightF > 0.5f) Color.rgb(27, 67, 50) else Color.rgb(45, 106, 79)
                    }
                }
            }
            p.style = Paint.Style.FILL
        }
    }

    private fun drawRipples(c: Canvas) {
        p.style = Paint.Style.STROKE; p.strokeWidth = 1.6f * d
        for (rp in ripples) {
            p.color = Color.argb((rp.alpha * 220).toInt().coerceIn(0, 255), 235, 250, 255)
            rect.set(rp.x - rp.r, rp.y - rp.r * 0.42f, rp.x + rp.r, rp.y + rp.r * 0.42f); c.drawOval(rect, p)
        }
        p.style = Paint.Style.FILL
    }

    private fun drawNotePops(c: Canvas) {
        p.textAlign = Paint.Align.CENTER
        for (np in notePops) {
            val a = ((1f - np.life / np.maxLife) * 255).toInt().coerceIn(0, 255)
            p.textSize = np.size; p.color = Color.argb(a, Color.red(np.color), Color.green(np.color), Color.blue(np.color))
            c.drawText(np.text, np.x, np.y, p)
        }
    }
}
