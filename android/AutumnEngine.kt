package app.cozy.snow

import android.content.SharedPreferences
import android.graphics.*
import java.util.Calendar
import kotlin.math.*
import kotlin.random.Random

/**
 * Complete, interactive Autumn season simulation for Cozy Neige live wallpaper.
 * Mirrors src/engine/AutumnEngine.ts with zero per-frame RadialGradient allocations.
 */
class AutumnEngine {

    private var w = 0
    private var h = 0
    private var d = 1f
    private var t = 0f
    private var bgBmp: Bitmap? = null
    private var auFoxBmp: Bitmap? = null
    private var auSquirrelBmp: Bitmap? = null
    private var auHedgehogBmp: Bitmap? = null
    private var auGooseBmp: Bitmap? = null
    private var auWalkerWomanBmp: Bitmap? = null
    private var auWalkerManBmp: Bitmap? = null
    private var auZombieBmp: Bitmap? = null
    private var auBatBmp: Bitmap? = null

    fun setAutumnSprites(
        foxBmp: Bitmap?, squirrel: Bitmap?, hedgehog: Bitmap?, goose: Bitmap?,
        walkerWoman: Bitmap?, walkerMan: Bitmap?, zombie: Bitmap?, bat: Bitmap?
    ) {
        auFoxBmp = foxBmp
        auSquirrelBmp = squirrel
        auHedgehogBmp = hedgehog
        auGooseBmp = goose
        auWalkerWomanBmp = walkerWoman
        auWalkerManBmp = walkerMan
        auZombieBmp = zombie
        auBatBmp = bat
    }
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
    private var mistOn = true
    private var rainOn = false
    private var rainIntensity = 40f
    private var windSetting = 45f
    private var halloweenOn = false

    private var squirrelsOn = true
    private var squirrelCount = 2
    private var hedgehogsOn = true
    private var hedgehogCount = 2
    private var walkersOn = true
    private var walkerCount = 2
    private var walkerMode = 4
    private var birdsOn = true
    private var birdFreq = 1
    private var foxesOn = true
    private var owlsOn = true
    private var batsOn = true
    private var zombiesOn = true
    private var zombieCount = 2
    private var sweeperOn = true
    private var sweeperSpeed = 38f

    private var leavesOn = true
    private var leafStyle = 0
    private var leafDensity = 65f
    private var leafSize = 55f
    private var leafAccum = true
    private var glassDropsOn = false
    private var mushroomsOn = true
    private var embersOn = true
    private var frameOn = true
    private var frameStyle = 0

    private var tiltSnow = true
    private var tiltSens = 60f
    private var simTilt = 0f
    private var tiltRaw = 0f
    private var tilt = 0f

    private var wind = 18f
    private var windTarget = 18f
    private var windTimer = 2.8f
    private var gustBoost = 0f

    // Time & sky
    private var hourNow = 16f
    private var timeCheck = 0f
    private var skyTop = Color.rgb(196, 128, 84)
    private var skyBot = Color.rgb(248, 204, 148)
    private var skyTopCached = 0
    private var skyBotCached = 0
    private var skyShader: LinearGradient? = null
    private var groundTopCached = 0
    private var groundBotCached = 0
    private var groundShader: LinearGradient? = null
    private var nightF = 0f
    private var duskF = 0.5f
    private var halloweenFlash = 0f
    private var owlBlinkTimer = 2.4f

    // Triggers
    private var seenGustCall = -1L
    private var seenGeeseCall = -1L
    private var seenFoxCall = -1L
    private var seenHalloweenCall = -1L
    private var seenSweeperCall = -1L

    // Ride-on leaf sweeper machine
    private var sweeperActive = false
    private var sweeperX = -120f
    private var sweeperDir = 1f
    private var sweeperWheelAng = 0f
    private var sweeperBrushAng = 0f
    private var sweeperHopperFill = 0f
    private var sweeperCooldown = 14f
    private var sweeperSmokeTimer = 0f
    private class SwirlLeaf(var x: Float, var y: Float, var vx: Float, var vy: Float, var rot: Float, var size: Float, var color: Int, var life: Float, var maxLife: Float)
    private class SweeperSmoke(var x: Float, var y: Float, var vx: Float, var vy: Float, var r: Float, var life: Float, var maxLife: Float)
    private val sweeperSwirls = ArrayList<SwirlLeaf>()
    private val sweeperSmoke = ArrayList<SweeperSmoke>()

    // Touch
    private var touchActive = false
    private var lastTouchX = 0f
    private var draggingHedgehog: Hedgehog? = null
    private var dragOffsetX = 0f
    private var dragOffsetY = 0f
    private var dragLastX = 0f
    private var dragLastTime = 0L

    // Timers
    private var gooseTimer = 4.2f
    private var smokeTimer = 0.35f
    private var batSpawnTimer = 3.0f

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
    private class Tree(var x: Float, var baseY: Float, var scale: Float, var colorA: Int, var colorB: Int, var kind: Int, var phase: Float)
    private class MistBand(var x: Float, var y: Float, var w: Float, var h: Float, var speed: Float, var alpha: Float)
    private class Leaf(var x: Float, var y: Float, var vx: Float, var vy: Float, var rot: Float, var spin: Float, var phase: Float, var size: Float, var color: Int, var kind: Int, var depth: Float)
    private class SettledLeaf(var x: Float, var y: Float, var size: Float, var rot: Float, var color: Int, var alpha: Float, var life: Float)
    private class RainDrop(var x: Float, var y: Float, var len: Float, var speed: Float, var alpha: Float)
    private class GlassDrop(var x: Float, var y: Float, var r: Float, var speed: Float, var stopTimer: Float)
    private class Squirrel(var x: Float, var groundY: Float, var dir: Float, var hopTimer: Float, var hopY: Float, var hopVy: Float, var vx: Float, var phase: Float, var size: Float)
    private class Hedgehog(var x: Float, var groundY: Float, var dir: Float, var speed: Float, var phase: Float, var state: Int, var timer: Float, var jumpY: Float, var jumpVy: Float, var vx: Float, var size: Float)
    private class Walker(
        var x: Float, var groundY: Float, var dir: Float, var coat: Int, var scarf: Int,
        var mode: Int, var phase: Float, var targetX: Float, var jumpY: Float, var jumpVy: Float,
        var actionTimer: Float, var size: Float, var scaredTimer: Float = 0f,
        var walkSpeed: Float = 0.74f + Random.nextFloat() * 0.54f,
        var pauseTimer: Float = 0f,
        var lookTilt: Float = 0f
    )
    private class Zombie(
        var x: Float, var groundY: Float, var dir: Float, var speed: Float, var phase: Float,
        var size: Float, var variant: Int, var groanTimer: Float, var stunTimer: Float,
        var jumpY: Float, var jumpVy: Float, var chasing: Boolean, var targetX: Float
    )
    private class Goose(var x: Float, var y: Float, var vx: Float, var vy: Float, var wingPhase: Float, var scale: Float, var scattered: Boolean)
    private class Fox(var x: Float = 0f, var groundY: Float = 0f, var dir: Float = 1f, var speed: Float = 34f, var phase: Float = 0f, var hopY: Float = 0f, var hopVy: Float = 0f, var pauseTimer: Float = 0f)
    private class Bat(var x: Float, var y: Float, var vx: Float, var vy: Float, var wingPhase: Float, var scale: Float)
    private class Mushroom(var x: Float, var y: Float, var kind: Int, var scale: Float, var color: Int, var growth: Float)
    private class Ember(var x: Float, var y: Float, var vx: Float, var vy: Float, var phase: Float, var r: Float)
    private class SmokePuff(var x: Float, var y: Float, var vx: Float, var vy: Float, var r: Float, var alpha: Float, var life: Float, var maxLife: Float)
    private class Spark(var x: Float, var y: Float, var vx: Float, var vy: Float, var size: Float, var color: Int, var life: Float, var maxLife: Float)
    private class NotePop(var x: Float, var y: Float, var vy: Float, var text: String, var color: Int, var life: Float, var maxLife: Float, var size: Float)
    private class Ripple(var x: Float, var y: Float, var r: Float, var maxR: Float, var alpha: Float)

    // Collections
    private val stars = ArrayList<Star>()
    private val clouds = ArrayList<Cloud>()
    private val trees = ArrayList<Tree>()
    private val mists = ArrayList<MistBand>()
    private val leaves = ArrayList<Leaf>()
    private val settledLeaves = ArrayList<SettledLeaf>()
    private val rainDrops = ArrayList<RainDrop>()
    private val glassDrops = ArrayList<GlassDrop>()
    private val squirrels = ArrayList<Squirrel>()
    private val hedgehogs = ArrayList<Hedgehog>()
    private val walkers = ArrayList<Walker>()
    private val zombies = ArrayList<Zombie>()
    private val geese = ArrayList<Goose>()
    private val fox = Fox()
    private val bats = ArrayList<Bat>()
    private val mushrooms = ArrayList<Mushroom>()
    private val embers = ArrayList<Ember>()
    private val smokePuffs = ArrayList<SmokePuff>()
    private val sparks = ArrayList<Spark>()
    private val notePops = ArrayList<NotePop>()
    private val ripples = ArrayList<Ripple>()

    private val mapleColors = intArrayOf(
        Color.parseColor("#E63946"),
        Color.parseColor("#F46036"),
        Color.parseColor("#F79D1E"),
        Color.parseColor("#D64526"),
        Color.parseColor("#F9C74F")
    )
    private val goldColors = intArrayOf(
        Color.parseColor("#F9C74F"),
        Color.parseColor("#F4A261"),
        Color.parseColor("#FFD166"),
        Color.parseColor("#E9C46A")
    )
    private val crimsonColors = intArrayOf(
        Color.parseColor("#B5172D"),
        Color.parseColor("#D62828"),
        Color.parseColor("#9D0208"),
        Color.parseColor("#E63946")
    )
    private val walkerCoats = intArrayOf(
        Color.parseColor("#7F4F24"),
        Color.parseColor("#6D2E46"),
        Color.parseColor("#3B5249"),
        Color.parseColor("#B06128")
    )
    private val walkerScarves = intArrayOf(
        Color.parseColor("#F4A261"),
        Color.parseColor("#E63946"),
        Color.parseColor("#FDE047"),
        Color.parseColor("#E07A5F")
    )
    private val oakFrameColors = intArrayOf(
        Color.parseColor("#B45309"),
        Color.parseColor("#92400E"),
        Color.parseColor("#D97706")
    )

    private fun rf() = Random.nextFloat()
    private fun lerp(a: Float, b: Float, q: Float) = a + (b - a) * q
    private fun lerpColor(a: Int, b: Int, q: Float): Int {
        val k = q.coerceIn(0f, 1f)
        return Color.rgb(
            (Color.red(a) + (Color.red(b) - Color.red(a)) * k).roundToInt(),
            (Color.green(a) + (Color.green(b) - Color.green(a)) * k).roundToInt(),
            (Color.blue(a) + (Color.blue(b) - Color.blue(a)) * k).roundToInt()
        )
    }
    private fun withAlpha(color: Int, a: Float): Int {
        val ai = (a.coerceIn(0f, 1f) * 255f).roundToInt()
        return Color.argb(ai, Color.red(color), Color.green(color), Color.blue(color))
    }

    fun resize(width: Int, height: Int) {
        if (width <= 0 || height <= 0) return
        if (w == width && h == height) return
        w = width
        h = height
        d = (min(width, height) / 420f).coerceIn(1f, 2.1f)
        skyShader = null
        groundShader = null
        rebuildScene()
    }

    fun setBgImage(bmp: Bitmap?) { bgBmp = bmp }
    fun setBatterySaver(active: Boolean) { batterySaver = active }
    fun setDeviceTilt(raw: Float) { tiltRaw = raw.coerceIn(-1f, 1f) }

    fun loadSettings(sp: SharedPreferences) {
        val prevScene = sceneIdx
        sceneIdx = sp.getInt("autumn_scene", 0).coerceIn(0, 5)
        cycleOn = sp.getBoolean("cycle_on", true)
        nightOn = sp.getBoolean("autumn_night_on", false)
        realtimeOn = sp.getBoolean("autumn_realtime_on", false)
        simHour = sp.getInt("sim_hour", 0).coerceIn(0, 24)
        sunbeamsOn = sp.getBoolean("autumn_sunbeams_on", true)
        cloudsOn = sp.getBoolean("autumn_clouds_on", true)
        mistOn = sp.getBoolean("autumn_mist_on", true)
        rainOn = sp.getBoolean("autumn_rain_on", false)
        rainIntensity = sp.getInt("autumn_rain_intensity", 40).coerceIn(0, 100).toFloat()
        windSetting = sp.getInt("autumn_wind", 45).coerceIn(0, 100).toFloat()
        halloweenOn = sp.getBoolean("autumn_halloween_on", false)

        squirrelsOn = sp.getBoolean("autumn_squirrels_on", true)
        squirrelCount = sp.getInt("autumn_squirrel_count", 1).coerceIn(1, 4)
        hedgehogsOn = sp.getBoolean("autumn_hedgehogs_on", true)
        hedgehogCount = sp.getInt("autumn_hedgehog_count", 1).coerceIn(1, 3)
        walkersOn = sp.getBoolean("autumn_walkers_on", true)
        walkerCount = sp.getInt("autumn_walker_count", 1).coerceIn(1, 3)
        walkerMode = sp.getInt("autumn_walker_mode", 4).coerceIn(0, 4)
        birdsOn = sp.getBoolean("autumn_birds_on", true)
        birdFreq = sp.getInt("autumn_bird_freq", 0).coerceIn(0, 2)
        foxesOn = sp.getBoolean("autumn_foxes_on", true)
        owlsOn = sp.getBoolean("autumn_owls_on", true)
        batsOn = sp.getBoolean("autumn_bats_on", true)
        zombiesOn = sp.getBoolean("autumn_zombies_on", true)
        zombieCount = sp.getInt("autumn_zombie_count", 1).coerceIn(1, 4)
        sweeperOn = sp.getBoolean("autumn_sweeper_on", true)
        sweeperSpeed = sp.getInt("autumn_sweeper_speed", 38).coerceIn(0, 100).toFloat()

        leavesOn = sp.getBoolean("autumn_leaves_on", true)
        leafStyle = sp.getInt("autumn_leaf_style", 0).coerceIn(0, 4)
        leafDensity = sp.getInt("autumn_leaf_density", 30).coerceIn(0, 100).toFloat()
        leafSize = sp.getInt("autumn_leaf_size", 48).coerceIn(0, 100).toFloat()
        leafAccum = sp.getBoolean("autumn_leaf_accum", true)
        glassDropsOn = sp.getBoolean("autumn_glass_drops_on", false)
        mushroomsOn = sp.getBoolean("autumn_mushrooms_on", true)
        embersOn = sp.getBoolean("autumn_embers_on", false)
        frameOn = sp.getBoolean("autumn_frame_on", true)
        frameStyle = sp.getInt("autumn_frame_style", 0).coerceIn(0, 2)

        tiltSnow = sp.getBoolean("tilt_snow", false)
        tiltSens = sp.getInt("tilt_sens", 60).coerceIn(0, 100).toFloat()
        simTilt = sp.getInt("sim_tilt", 0).coerceIn(-100, 100).toFloat()
        dimAlpha = sp.getInt("dim", 30).coerceIn(0, 80) / 100f

        val gCall = sp.getLong("call_autumn_gust", 0L)
        if (seenGustCall == -1L) seenGustCall = gCall
        else if (gCall != seenGustCall) { seenGustCall = gCall; triggerLeafGust() }

        val bCall = sp.getLong("call_autumn_geese", 0L)
        if (seenGeeseCall == -1L) seenGeeseCall = bCall
        else if (bCall != seenGeeseCall) { seenGeeseCall = bCall; triggerGeeseFlock() }

        val fCall = sp.getLong("call_autumn_fox", 0L)
        if (seenFoxCall == -1L) seenFoxCall = fCall
        else if (fCall != seenFoxCall) { seenFoxCall = fCall; triggerFoxLeap() }

        val hCall = sp.getLong("call_autumn_halloween", 0L)
        if (seenHalloweenCall == -1L) seenHalloweenCall = hCall
        else if (hCall != seenHalloweenCall) { seenHalloweenCall = hCall; triggerHalloweenSpook() }

        val swCall = sp.getLong("call_autumn_sweeper", 0L)
        if (seenSweeperCall == -1L) seenSweeperCall = swCall
        else if (swCall != seenSweeperCall) { seenSweeperCall = swCall; triggerLeafSweeper() }

        if (w > 0 && h > 0) {
            if (prevScene != sceneIdx || trees.isEmpty()) rebuildScene()
            else syncEntityCounts()
            updateTime()
        }
    }

    fun triggerLeafGust() {
        gustBoost = 2.2f
        if (w == 0) return
        val count = if (batterySaver) 26 else 58
        repeat(count) {
            spawnLeaf(rf() * w, -10f - rf() * h * 0.25f, true)
        }
        val kick = min(settledLeaves.size, 24)
        repeat(kick) {
            if (settledLeaves.isNotEmpty()) {
                val sl = settledLeaves.removeAt(settledLeaves.size - 1)
                leaves.add(
                    Leaf(
                        sl.x, sl.y,
                        (60f + rf() * 80f) * d,
                        -(95f + rf() * 85f) * d,
                        sl.rot, (rf() - 0.5f) * 6f, rf() * 6.28f,
                        sl.size, sl.color, Random.nextInt(3), 0.9f
                    )
                )
            }
        }
    }

    fun triggerGeeseFlock() {
        if (w == 0) return
        val fromLeft = rf() < 0.5f
        val leadX = if (fromLeft) -30f * d else w + 30f * d
        val leadY = h * (0.14f + rf() * 0.18f)
        val dir = if (fromLeft) 1f else -1f
        for (i in 0 until 7) {
            val row = (i + 1) / 2
            val side = if (i == 0) 0f else if (i % 2 == 1) -1f else 1f
            geese.add(
                Goose(
                    leadX - dir * row * 24f * d,
                    leadY + side * row * 12f * d,
                    dir * (78f + rf() * 14f) * d,
                    0f, i * 0.6f, 0.85f + rf() * 0.25f, false
                )
            )
        }
    }

    fun triggerFoxLeap() {
        if (w == 0) return
        // Fox stays grounded — energetic trot burst instead of jumping
        fox.hopY = 0f
        fox.hopVy = 0f
        fox.pauseTimer = 0f
        fox.speed = 62f * d
        spawnSparks(fox.x, fox.groundY - 8f * d, Color.parseColor("#F4A261"), 8, 52f)
    }

    fun triggerLeafSweeper() {
        if (w == 0 || sweeperActive) return
        sweeperDir = if (rf() < 0.5f) 1f else -1f
        sweeperX = if (sweeperDir > 0f) -82f * d else w + 82f * d
        sweeperActive = true
        sweeperHopperFill = 0f
        sweeperCooldown = 18f
    }

    fun triggerHalloweenSpook() {
        if (w == 0) return
        halloweenFlash = 0.5f
        val count = if (batterySaver) 6 else 12
        repeat(count) {
            val fromLeft = rf() < 0.5f
            bats.add(
                Bat(
                    if (fromLeft) -20f * d else w + 20f * d,
                    h * (0.16f + rf() * 0.34f),
                    (if (fromLeft) 1f else -1f) * (95f + rf() * 55f) * d,
                    (rf() - 0.5f) * 40f * d,
                    rf() * 6.28f,
                    0.8f + rf() * 0.5f
                )
            )
        }
        spawnSparks(w * 0.5f, h * 0.5f, Color.parseColor("#FF9F1C"), 18, 120f)
    }

    private fun groundYAt(x: Float): Float {
        val nx = (x / max(1, w)).coerceIn(0f, 1f)
        val base = h * 0.80f
        return when (sceneIdx) {
            0 -> base + sin(nx * PI.toFloat() * 1.4f + 0.5f) * 16f * d
            1 -> base + cos(nx * PI.toFloat() * 1.8f) * 14f * d
            2 -> base + sin(nx * PI.toFloat() * 1.2f) * 12f * d
            3 -> h * 0.78f + sin(nx * PI.toFloat() * 2f) * 10f * d
            4 -> base - sin(nx * PI.toFloat()) * 26f * d
            else -> h * 0.81f + sin(nx * PI.toFloat() * 1.5f) * 10f * d
        }
    }

    private fun pickLeafColor(): Int {
        return when (leafStyle) {
            0 -> mapleColors[Random.nextInt(mapleColors.size)]
            2 -> goldColors[Random.nextInt(goldColors.size)]
            3 -> crimsonColors[Random.nextInt(crimsonColors.size)]
            4 -> if (rf() < 0.5f) Color.parseColor("#8D5524") else Color.parseColor("#C68642")
            else -> if (rf() < 0.55f) mapleColors[Random.nextInt(mapleColors.size)] else goldColors[Random.nextInt(goldColors.size)]
        }
    }

    private fun spawnLeaf(x: Float, y: Float, gust: Boolean) {
        val depth = 0.45f + rf() * 0.65f
        val sc = 0.55f + (leafSize / 100f) * 0.9f
        leaves.add(
            Leaf(
                x, y,
                wind * (0.4f + depth * 0.5f) + if (gust) 60f * d else 0f,
                (26f + rf() * 34f) * d * depth,
                rf() * 6.28f,
                (rf() - 0.5f) * 3.8f,
                rf() * 6.28f,
                (5.2f + rf() * 3.8f) * d * sc * (0.7f + depth * 0.4f),
                pickLeafColor(),
                if (leafStyle == 4) 3 else Random.nextInt(3),
                depth
            )
        )
    }

    private fun rebuildScene() {
        if (w == 0 || h == 0) return
        stars.clear()
        repeat(38) {
            stars.add(Star(rf() * w, rf() * h * 0.52f, (0.65f + rf() * 1.2f) * d, rf() * 6.28f))
        }
        clouds.clear()
        repeat(3) {
            clouds.add(Cloud(rf() * w, h * (0.09f + rf() * 0.2f), 0.74f + rf() * 0.72f, (7f + rf() * 11f) * d, 0.38f + rf() * 0.18f))
        }
        mists.clear()
        for (i in 0 until 2) {
            mists.add(MistBand(rf() * w, h * (0.65f + i * 0.068f), w * (0.55f + rf() * 0.3f), (24f + i * 10f) * d, (7f + i * 4f) * d, 0.08f + i * 0.025f))
        }
        trees.clear()
        val tCount = when (sceneIdx) {
            1 -> 4
            4 -> 2
            else -> 3
        }
        for (i in 0 until tCount) {
            val tx = w * (0.09f + (i / max(1, tCount - 1).toFloat()) * 0.82f) + (rf() - 0.5f) * w * 0.06f
            trees.add(
                Tree(
                    tx, groundYAt(tx) + 6f * d, 0.76f + rf() * 0.36f,
                    mapleColors[i % mapleColors.size],
                    goldColors[(i + 1) % goldColors.size],
                    if (sceneIdx == 1) i % 2 else 0,
                    rf() * 6.28f
                )
            )
        }
        mushrooms.clear()
        for (i in 0 until 5) {
            val mx = w * (0.1f + rf() * 0.8f)
            mushrooms.add(
                Mushroom(
                    mx, min(h - 10f * d, groundYAt(mx) + (16f + rf() * 42f) * d),
                    if (i % 3 == 0 || sceneIdx == 5) 2 else i % 2,
                    0.8f + rf() * 0.38f,
                    if (i % 2 == 0) Color.parseColor("#D62828") else Color.parseColor("#E76F51"),
                    1f
                )
            )
        }
        settledLeaves.clear()
        glassDrops.clear()
        repeat(14) {
            glassDrops.add(GlassDrop(rf() * w, rf() * h, (2.2f + rf() * 2.5f) * d, (18f + rf() * 26f) * d, rf() * 2f))
        }
        embers.clear()
        repeat(10) {
            embers.add(Ember(rf() * w, rf() * h, (rf() - 0.5f) * 12f * d, -(7f + rf() * 12f) * d, rf() * 6.28f, (1.1f + rf() * 1.5f) * d))
        }
        fox.x = w * 0.25f
        fox.groundY = groundYAt(fox.x) + 18f * d
        fox.dir = 1f
        fox.speed = 34f * d
        fox.phase = 0f
        fox.hopY = 0f
        fox.hopVy = 0f
        fox.pauseTimer = 0f
        syncEntityCounts()
    }

    private fun syncEntityCounts() {
        if (w == 0) return
        val ts = if (squirrelsOn) squirrelCount else 0
        while (squirrels.size < ts) {
            val sx = w * (0.12f + rf() * 0.76f)
            squirrels.add(Squirrel(sx, groundYAt(sx) + 20f * d, if (rf() < 0.5f) 1f else -1f, 0.6f + rf() * 1.5f, 0f, 0f, 0f, rf() * 6.28f, 0.9f + rf() * 0.22f))
        }
        while (squirrels.size > ts) squirrels.removeAt(squirrels.size - 1)

        val th = if (hedgehogsOn) hedgehogCount else 0
        while (hedgehogs.size < th) {
            val hx = w * (0.14f + rf() * 0.72f)
            hedgehogs.add(Hedgehog(hx, groundYAt(hx) + 28f * d, if (rf() < 0.5f) 1f else -1f, (14f + rf() * 8f) * d, rf() * 6.28f, 0, 2f + rf() * 2f, 0f, 0f, 0f, 0.92f + rf() * 0.2f))
        }
        while (hedgehogs.size > th) {
            if (draggingHedgehog === hedgehogs.last()) draggingHedgehog = null
            hedgehogs.removeAt(hedgehogs.size - 1)
        }

        val tw = if (walkersOn) walkerCount else 0
        while (walkers.size < tw) {
            val wx = w * (0.18f + rf() * 0.64f)
            val idx = walkers.size
            val m = if (walkerMode == 4) idx % 4 else walkerMode.coerceIn(0, 3)
            walkers.add(Walker(wx, groundYAt(wx) + 14f * d, if (rf() < 0.5f) 1f else -1f, walkerCoats[idx % 4], walkerScarves[idx % 4], m, rf() * 6.28f, wx + 70f * d, 0f, 0f, 1.5f, 0.95f + rf() * 0.12f))
        }
        while (walkers.size > tw) walkers.removeAt(walkers.size - 1)
        for (i in walkers.indices) {
            walkers[i].mode = if (walkerMode == 4) i % 4 else walkerMode.coerceIn(0, 3)
        }

        val tz = if (zombiesOn) zombieCount else 0
        while (zombies.size < tz) {
            val idx = zombies.size
            val zx = w * (0.1f + rf() * 0.8f)
            zombies.add(
                Zombie(
                    zx, groundYAt(zx) + 17f * d, if (rf() < 0.5f) 1f else -1f,
                    (18f + rf() * 8f) * d, rf() * 6.28f, 0.96f + rf() * 0.14f, idx % 3,
                    2.5f + rf() * 4f, 0f, 0f, 0f, false, w * (0.12f + rf() * 0.76f)
                )
            )
        }
        while (zombies.size > tz) zombies.removeAt(zombies.size - 1)
    }

    private fun updateTime() {
        hourNow = if (simHour in 1..24) {
            (simHour - 1).toFloat()
        } else if (nightOn) {
            23f
        } else if (realtimeOn || cycleOn) {
            val cal = Calendar.getInstance()
            cal.get(Calendar.HOUR_OF_DAY) + cal.get(Calendar.MINUTE) / 60f
        } else {
            16.5f
        }

        val hr = hourNow
        when {
            hr < 5.5f || hr >= 20.5f -> {
                skyTop = Color.rgb(22, 24, 56)
                skyBot = Color.rgb(64, 46, 78)
                nightF = 1f; duskF = 0f
            }
            hr < 8.0f -> {
                val q = (hr - 5.5f) / 2.5f
                skyTop = lerpColor(Color.rgb(22, 24, 56), Color.rgb(108, 146, 196), q)
                skyBot = lerpColor(Color.rgb(64, 46, 78), Color.rgb(244, 192, 148), q)
                nightF = 1f - q; duskF = sin(q * PI.toFloat())
            }
            hr < 16.0f -> {
                skyTop = Color.rgb(108, 146, 196)
                skyBot = Color.rgb(238, 214, 184)
                nightF = 0f; duskF = 0f
            }
            hr < 18.8f -> {
                val q = (hr - 16.0f) / 2.8f
                skyTop = lerpColor(Color.rgb(108, 146, 196), Color.rgb(92, 48, 78), q)
                skyBot = lerpColor(Color.rgb(238, 214, 184), Color.rgb(238, 122, 64), q)
                nightF = q * 0.45f; duskF = sin(q * PI.toFloat())
            }
            else -> {
                val q = (hr - 18.8f) / 1.7f
                skyTop = lerpColor(Color.rgb(92, 48, 78), Color.rgb(22, 24, 56), q)
                skyBot = lerpColor(Color.rgb(238, 122, 64), Color.rgb(64, 46, 78), q)
                nightF = 0.45f + q * 0.55f; duskF = (1f - q) * 0.35f
            }
        }
        if (halloweenOn) {
            skyTop = lerpColor(skyTop, Color.rgb(44, 20, 68), 0.48f)
            skyBot = lerpColor(skyBot, Color.rgb(214, 92, 28), 0.32f)
        }
    }

    private fun spawnSparks(x: Float, y: Float, color: Int, count: Int, speed: Float = 75f) {
        repeat(count) {
            val ang = rf() * (PI * 2).toFloat()
            val spd = (0.35f + rf() * 0.8f) * speed * d
            sparks.add(Spark(x, y, cos(ang) * spd, sin(ang) * spd - 16f * d, (2f + rf() * 2.4f) * d, color, 0f, 0.45f + rf() * 0.35f))
        }
        while (sparks.size > 100) sparks.removeAt(0)
    }

    // ==================== INPUT ====================

    fun pointerDown(x: Float, y: Float) {
        touchActive = true
        lastTouchX = x

        // 1. Grab hedgehog to lift & drag
        if (hedgehogsOn) {
            for (i in hedgehogs.indices.reversed()) {
                val hh = hedgehogs[i]
                val hy = hh.groundY - hh.jumpY
                if (abs(x - hh.x) < 28f * d * hh.size && y <= hy + 14f * d && y >= hy - 36f * d * hh.size) {
                    draggingHedgehog = hh
                    hh.state = 2
                    dragOffsetX = hh.x - x
                    dragOffsetY = hy - y
                    dragLastX = x
                    dragLastTime = System.currentTimeMillis()
                    return
                }
            }
        }

        // 2. Tap squirrel to hop with acorn
        for (sq in squirrels) {
            if (abs(x - sq.x) < 26f * d * sq.size && y <= sq.groundY + 12f * d && y >= sq.groundY - 46f * d * sq.size) {
                sq.hopVy = -200f * d
                notePops.add(NotePop(sq.x, sq.groundY - 42f * d, -30f * d, "🌰", Color.parseColor("#F4A261"), 0f, 1.0f, 15f * d))
                return
            }
        }

        // 3. Tap fox to leap
        if (foxesOn && abs(x - fox.x) < 34f * d && y <= fox.groundY + 14f * d && y >= fox.groundY - 48f * d) {
            triggerFoxLeap()
            return
        }

        // 4. Tap walker to cheer
        for (wk in walkers) {
            if (abs(x - wk.x) < 26f * d * wk.size && y <= wk.groundY + 12f * d && y >= wk.groundY - 62f * d * wk.size) {
                wk.jumpVy = -190f * d
                notePops.add(NotePop(wk.x, wk.groundY - 52f * d, -32f * d, "♥", Color.parseColor("#F4A261"), 0f, 1.1f, 16f * d))
                return
            }
        }

        // 4b. Tap zombie to stun / knock back
        if (zombiesOn) {
            for (zb in zombies) {
                val zy = zb.groundY - zb.jumpY
                if (abs(x - zb.x) < 28f * d * zb.size && y <= zy + 12f * d && y >= zy - 68f * d * zb.size) {
                    zb.stunTimer = 0.8f
                    zb.jumpVy = -145f * d
                    zb.x = (zb.x + (if (zb.x >= x) 1f else -1f) * 18f * d).coerceIn(24f * d, w - 24f * d)
                    spawnSparks(zb.x, zy - 32f * d, Color.rgb(163, 230, 53), 10, 68f)
                    notePops.add(NotePop(zb.x, zy - 58f * d, -30f * d, "Groar!", Color.rgb(190, 242, 100), 0f, 1.0f, 13f * d))
                    return
                }
            }
        }

        // 5. Tap geese to scatter
        for (gs in geese) {
            if (hypot(x - gs.x, y - gs.y) < 32f * d) {
                gs.scattered = true
                gs.vy = -75f * d
                gs.vx *= 1.4f
                notePops.add(NotePop(gs.x, gs.y - 12f * d, -24f * d, "♪", Color.parseColor("#FFE082"), 0f, 1.0f, 14f * d))
                return
            }
        }

        // 6. Tap ground -> plant mushroom / pumpkin
        val gy = groundYAt(x)
        if (mushroomsOn && y >= gy - 8f * d) {
            mushrooms.add(
                Mushroom(
                    x, min(h - 10f * d, y),
                    if (halloweenOn || sceneIdx == 5) 2 else Random.nextInt(2),
                    0.8f + rf() * 0.4f,
                    if (rf() < 0.5f) Color.parseColor("#D62828") else Color.parseColor("#E76F51"),
                    0.08f
                )
            )
            while (mushrooms.size > 26) mushrooms.removeAt(0)
            spawnSparks(x, y, Color.parseColor("#F4A261"), 6, 48f)
            return
        }

        // 7. Tap sky -> puff of swirling leaves
        repeat(8) {
            spawnLeaf(x + (rf() - 0.5f) * 24f * d, y + (rf() - 0.5f) * 24f * d, true)
        }
    }

    fun pointerMove(x: Float, y: Float) {
        if (!touchActive) return
        val dx = x - lastTouchX
        lastTouchX = x

        val hh = draggingHedgehog
        if (hh != null) {
            val now = System.currentTimeMillis()
            val dtMs = max(16L, now - dragLastTime)
            hh.vx = ((x - dragLastX) / (dtMs / 1000f)).coerceIn(-240f * d, 240f * d)
            dragLastX = x
            dragLastTime = now
            hh.x = (x + dragOffsetX).coerceIn(24f * d, w - 24f * d)
            hh.jumpY = max(0f, hh.groundY - (y + dragOffsetY).coerceIn(52f * d, hh.groundY))
            return
        }

        for (lf in leaves) {
            if (hypot(x - lf.x, y - lf.y) < 90f * d) {
                lf.vx += dx * 2.4f
            }
        }
    }

    fun pointerUp() {
        touchActive = false
        val hh = draggingHedgehog
        if (hh != null) {
            hh.state = 0
            hh.jumpVy = 0f
            draggingHedgehog = null
        }
    }

    // ==================== UPDATE ====================

    fun step(dt: Float) {
        if (w == 0 || h == 0) return
        t += dt
        timeCheck += dt
        if (timeCheck >= 0.8f) { timeCheck = 0f; updateTime() }

        val rawT = if (tiltSnow) ((if (simTilt != 0f) simTilt / 100f else tiltRaw) * (tiltSens / 100f)) else 0f
        tilt += (rawT - tilt) * min(1f, dt * 4f)
        windTimer -= dt
        if (windTimer <= 0f) {
            windTimer = 2.4f + rf() * 3.4f
            val amp = 12f + windSetting * 0.65f
            windTarget = ((rf() * 2f - 1f) * amp * 0.55f + amp * 0.4f) * d
        }
        gustBoost = max(0f, gustBoost - dt * 0.72f)
        wind += ((windTarget + tilt * 72f * d + gustBoost * 98f * d) - wind) * min(1f, dt * 2.2f)
        halloweenFlash = max(0f, halloweenFlash - dt * 1.4f)
        owlBlinkTimer -= dt
        if (owlBlinkTimer < -0.18f) owlBlinkTimer = 2.6f + rf() * 2.8f

        if (cloudsOn) {
            for (cl in clouds) {
                cl.x += (cl.speed + wind * 0.2f) * dt
                if (cl.x > w + 150f * d * cl.scale) cl.x = -140f * d * cl.scale
                else if (cl.x < -160f * d * cl.scale) cl.x = w + 140f * d * cl.scale
            }
        }
        if (mistOn) {
            for (m in mists) {
                m.x += (m.speed + wind * 0.14f) * dt
                if (m.x > w + m.w * 0.5f) m.x = -m.w
            }
        }

        // Falling leaves
        val targetLeaves = if (leavesOn) {
            if (batterySaver) max(8, ((12f + leafDensity * 0.45f) / 2f).toInt())
            else (12f + leafDensity * 0.48f).toInt()
        } else 0
        while (leaves.size < targetLeaves) spawnLeaf(rf() * w, rf() * h, false)
        for (i in leaves.indices.reversed()) {
            val lf = leaves[i]
            lf.phase += dt * (2.4f + lf.depth)
            val flutter = sin(lf.phase) * 28f * d
            lf.vx += ((wind * (0.45f + lf.depth * 0.45f) + flutter) - lf.vx) * min(1f, dt * 2.6f)
            lf.x += lf.vx * dt
            lf.y += lf.vy * dt
            lf.rot += lf.spin * dt
            val gy = groundYAt(lf.x) + 18f * d
            if (lf.y >= gy) {
                if (leafAccum && settledLeaves.size < (if (batterySaver) 55 else 110)) {
                    settledLeaves.add(SettledLeaf(lf.x, lf.y + (rf() - 0.5f) * 16f * d, lf.size * 0.9f, lf.rot, lf.color, 0.94f, 0f))
                }
                leaves.removeAt(i)
            } else if (lf.x > w + 35f * d) lf.x = -24f * d
            else if (lf.x < -35f * d) lf.x = w + 24f * d
        }
        // Settled leaves persist until the leaf sweeper removes them (or accumulation is disabled)
        for (i in settledLeaves.indices.reversed()) {
            val sl = settledLeaves[i]
            sl.life += dt
            if (!leafAccum) {
                sl.alpha -= dt * 0.6f
                if (sl.alpha <= 0f) settledLeaves.removeAt(i)
            }
        }

        // Rain & glass drops
        val targetRain = if (rainOn) {
            if (batterySaver) ((15f + rainIntensity * 0.8f) / 2f).toInt()
            else (15f + rainIntensity * 0.85f).toInt()
        } else 0
        while (rainDrops.size < targetRain) rainDrops.add(RainDrop(rf() * w, rf() * h, (13f + rf() * 14f) * d, (360f + rf() * 160f) * d, 0.28f + rf() * 0.3f))
        while (rainDrops.size > targetRain) rainDrops.removeAt(rainDrops.size - 1)
        for (rd in rainDrops) {
            rd.x += wind * 1.4f * dt
            rd.y += rd.speed * dt
            if (rd.y > h) {
                if (sceneIdx == 3 && rf() < 0.3f) ripples.add(Ripple(rd.x, h * 0.86f, 2f * d, 16f * d, 0.48f))
                rd.y = -20f * d; rd.x = rf() * w
            }
        }
        if (glassDropsOn) {
            for (gd in glassDrops) {
                if (gd.stopTimer > 0f) { gd.stopTimer -= dt; continue }
                gd.y += gd.speed * dt
                gd.x += sin(t * 2f + gd.y * 0.04f) * 4f * d * dt
                if (rf() < dt * 0.35f) gd.stopTimer = 0.4f + rf() * 1.2f
                if (gd.y > h + 12f * d) { gd.y = -12f * d; gd.x = rf() * w }
            }
        }

        for (m in mushrooms) {
            if (m.growth < 1f) m.growth = min(1f, m.growth + dt * 2.5f)
        }

        // Squirrels
        for (sq in squirrels) {
            sq.phase += dt * 5f
            if (sq.hopY > 0f || sq.hopVy < 0f) {
                sq.hopVy += 480f * d * dt; sq.hopY -= sq.hopVy * dt; sq.x += sq.vx * dt
                if (sq.hopY <= 0f) { sq.hopY = 0f; sq.hopVy = 0f; sq.vx = 0f }
            } else {
                sq.hopTimer -= dt
                if (sq.hopTimer <= 0f) {
                    sq.hopTimer = 1.1f + rf() * 2.4f
                    if (rf() < 0.35f) sq.dir *= -1f
                    if (sq.x < 44f * d) sq.dir = 1f
                    if (sq.x > w - 44f * d) sq.dir = -1f
                    sq.hopVy = -(145f + rf() * 45f) * d
                    sq.vx = sq.dir * (62f + rf() * 26f) * d
                }
            }
            sq.x = sq.x.coerceIn(22f * d, w - 22f * d)
            sq.groundY = groundYAt(sq.x) + 20f * d
        }

        // Hedgehogs — strictly grounded natural walking (never jump!)
        for (hh in hedgehogs) {
            if (hh.state == 2) continue
            if (hh.jumpY > 0f) {
                // Gentle settle ONLY if dropped from a user drag
                hh.jumpVy += 460f * d * dt; hh.jumpY -= hh.jumpVy * dt; hh.x += hh.vx * dt
                if (hh.jumpY <= 0f) { hh.jumpY = 0f; hh.jumpVy = 0f; hh.vx = 0f }
            } else {
                hh.jumpVy = 0f
                hh.timer -= dt
                if (hh.timer <= 0f) {
                    hh.timer = 2.2f + rf() * 3.2f
                    hh.state = if (rf() < 0.35f) 1 else 0
                    if (rf() < 0.35f) hh.dir *= -1f
                }
                if (hh.state == 0) {
                    val moveDx = hh.dir * hh.speed * dt
                    hh.x += moveDx
                    hh.phase += abs(moveDx) / max(1f, 2.8f * d * hh.size)
                    if (hh.x < 24f * d) hh.dir = 1f
                    if (hh.x > w - 24f * d) hh.dir = -1f
                }
            }
            hh.x = hh.x.coerceIn(22f * d, w - 22f * d)
            hh.groundY = groundYAt(hh.x) + 28f * d
        }

        // Walkers with organic random pace, pauses & look-around
        for (wk in walkers) {
            val scared = wk.scaredTimer > 0f
            if (scared) {
                wk.scaredTimer = max(0f, wk.scaredTimer - dt)
                wk.pauseTimer = 0f
            }
            if (wk.jumpY > 0f || wk.jumpVy < 0f) {
                wk.jumpVy += 500f * d * dt; wk.jumpY -= wk.jumpVy * dt
                if (wk.jumpY <= 0f) { wk.jumpY = 0f; wk.jumpVy = 0f }
            }
            val sp = wk.walkSpeed
            if (!scared && wk.pauseTimer > 0f) {
                wk.pauseTimer -= dt
                wk.phase += dt * 1.3f
                wk.lookTilt += (sin(t * 1.35f + wk.size * 5f) * 0.06f - wk.lookTilt) * min(1f, dt * 4f)
                if (wk.pauseTimer <= 0f && rf() < 0.36f) {
                    wk.dir *= -1f
                    wk.targetX = w * (0.1f + rf() * 0.8f)
                }
            } else {
                val dx = wk.targetX - wk.x
                if (abs(dx) > 10f * d) {
                    wk.dir = if (dx > 0f) 1f else -1f
                    val ease = if (scared) 1f else (abs(dx) / (46f * d)).coerceIn(0.45f, 1f)
                    val moveSpd = (if (scared) 44f else 16f * sp * ease) * d
                    val moveDx = wk.dir * moveSpd * dt
                    wk.x += moveDx
                    wk.phase += abs(moveDx) / max(1f, 5.4f * d * wk.size)
                    wk.lookTilt += (0f - wk.lookTilt) * min(1f, dt * 5f)
                    if (!scared && rf() < dt * 0.14f) wk.pauseTimer = 1.2f + rf() * 2.2f
                } else {
                    wk.phase += dt * 1.4f
                    wk.lookTilt += (sin(t * 1.2f + wk.size * 4f) * 0.05f - wk.lookTilt) * min(1f, dt * 3f)
                    wk.actionTimer -= dt
                    if (wk.actionTimer <= 0f) {
                        wk.actionTimer = 2.0f + rf() * 2.8f
                        if (wk.mode == 0 && !scared) spawnSparks(wk.x + wk.dir * 18f * d, wk.groundY, Color.parseColor("#F4A261"), 4, 42f)
                        if (!scared && rf() < 0.38f) wk.pauseTimer = 1.0f + rf() * 2.0f
                        wk.walkSpeed = 0.72f + rf() * 0.56f
                        wk.targetX = w * (0.1f + rf() * 0.8f)
                    }
                }
            }
            wk.x = wk.x.coerceIn(22f * d, w - 22f * d)
            wk.groundY = groundYAt(wk.x) + 14f * d
        }

        // Zombies: shamble & actively chase nearby animals or scare walkers
        if (zombiesOn) {
            for (zb in zombies) {
                if (zb.jumpY > 0f || zb.jumpVy < 0f) {
                    zb.jumpVy += 490f * d * dt; zb.jumpY -= zb.jumpVy * dt
                    if (zb.jumpY <= 0f) { zb.jumpY = 0f; zb.jumpVy = 0f }
                }
                if (zb.stunTimer > 0f) {
                    zb.stunTimer -= dt
                    zb.phase += dt * 1.4f
                    continue
                }
                var bestDist = 290f * d
                var preyX: Float? = null
                var preyKind = -1 // 0=fox, 1=sq, 2=hh, 3=wk
                var preyIdx = -1

                if (foxesOn) {
                    val fd = abs(fox.x - zb.x)
                    if (fd < bestDist) { bestDist = fd; preyX = fox.x; preyKind = 0 }
                }
                for (i in squirrels.indices) {
                    val sd = abs(squirrels[i].x - zb.x)
                    if (sd < bestDist) { bestDist = sd; preyX = squirrels[i].x; preyKind = 1; preyIdx = i }
                }
                for (i in hedgehogs.indices) {
                    val hh = hedgehogs[i]
                    if (hh.state == 2) continue
                    val hd = abs(hh.x - zb.x)
                    if (hd < bestDist) { bestDist = hd; preyX = hh.x; preyKind = 2; preyIdx = i }
                }
                for (i in walkers.indices) {
                    val wd = abs(walkers[i].x - zb.x)
                    if (wd < bestDist) { bestDist = wd; preyX = walkers[i].x; preyKind = 3; preyIdx = i }
                }

                if (preyX != null && preyKind >= 0) {
                    zb.chasing = true
                    zb.targetX = preyX
                    val dx = preyX - zb.x
                    if (abs(dx) > 6f * d) zb.dir = if (dx > 0f) 1f else -1f
                    zb.x += zb.dir * zb.speed * 1.48f * dt
                    zb.phase += dt * 4.8f

                    if (bestDist < 118f * d && preyKind == 3 && preyIdx >= 0) {
                        val wk = walkers[preyIdx]
                        if (wk.scaredTimer <= 0.4f) {
                            wk.scaredTimer = 2.6f
                            wk.jumpVy = -205f * d
                            val fleeDir = if (wk.x >= zb.x) 1f else -1f
                            wk.dir = fleeDir
                            wk.targetX = (wk.x + fleeDir * 220f * d).coerceIn(26f * d, w - 26f * d)
                            notePops.add(NotePop(wk.x, wk.groundY - 56f * d, -36f * d, "!", Color.rgb(239, 68, 68), 0f, 1.0f, 18f * d))
                            spawnSparks(wk.x, wk.groundY - 26f * d, Color.rgb(254, 240, 138), 5, 45f)
                        }
                    } else if (bestDist < 96f * d && preyKind == 0) {
                        // Fox runs away strictly on the ground (never jumps!)
                        fox.dir = if (fox.x >= zb.x) 1f else -1f
                        fox.pauseTimer = 0f
                        fox.speed = 68f * d
                        fox.x = (fox.x + fox.dir * 20f * d).coerceIn(30f * d, w - 30f * d)
                        notePops.add(NotePop(fox.x, fox.groundY - 40f * d, -30f * d, "!", Color.rgb(249, 115, 22), 0f, 0.8f, 15f * d))
                    } else if (bestDist < 90f * d && preyKind == 1 && preyIdx >= 0) {
                        val sq = squirrels[preyIdx]
                        if (sq.hopY <= 1f * d) {
                            sq.dir = if (sq.x >= zb.x) 1f else -1f
                            sq.hopVy = -210f * d
                            sq.vx = sq.dir * 115f * d
                        }
                    } else if (bestDist < 84f * d && preyKind == 2 && preyIdx >= 0) {
                        // Hedgehog scurries faster along the ground (never jumps!)
                        val hh = hedgehogs[preyIdx]
                        hh.dir = if (hh.x >= zb.x) 1f else -1f
                        hh.state = 0
                        hh.x = (hh.x + hh.dir * 10f * d).coerceIn(22f * d, w - 22f * d)
                    }
                } else {
                    zb.chasing = false
                    zb.phase += dt * 3.1f
                    val dx = zb.targetX - zb.x
                    if (abs(dx) > 12f * d) {
                        zb.dir = if (dx > 0f) 1f else -1f
                        zb.x += zb.dir * zb.speed * dt
                    } else {
                        zb.targetX = w * (0.1f + rf() * 0.8f)
                    }
                }

                zb.groanTimer -= dt
                if (zb.groanTimer <= 0f) {
                    zb.groanTimer = 4.5f + rf() * 5.0f
                    if (zb.chasing) {
                        notePops.add(NotePop(zb.x, zb.groundY - 56f * d * zb.size, -22f * d, "Grrr…", Color.rgb(163, 230, 53), 0f, 1.1f, 12f * d))
                    }
                }

                zb.x = zb.x.coerceIn(22f * d, w - 22f * d)
                zb.groundY = groundYAt(zb.x) + 17f * d
            }
        }

        // Fox — strictly grounded smooth walking/trotting (never jumps!)
        if (foxesOn) {
            fox.hopY = 0f
            fox.hopVy = 0f
            val baseFoxSpd = 30f * d
            fox.speed += (baseFoxSpd - fox.speed) * min(1f, dt * 1.4f)
            if (fox.pauseTimer > 0f) fox.pauseTimer -= dt
            else {
                val moveDx = fox.dir * fox.speed * dt
                fox.x += moveDx
                fox.phase += abs(moveDx) / max(1f, 5.4f * d)
                if (fox.x > w - 36f * d) { fox.dir = -1f; fox.pauseTimer = 1.6f }
                if (fox.x < 36f * d) { fox.dir = 1f; fox.pauseTimer = 1.6f }
            }
            fox.groundY = groundYAt(fox.x) + 18f * d
        }

        // Leaf sweeper / collector machine update
        if (sweeperOn && !sweeperActive) {
            sweeperCooldown -= dt
            if (sweeperCooldown <= 0f && settledLeaves.size >= 10) triggerLeafSweeper()
        }
        if (sweeperActive) {
            val speed = (15f + (sweeperSpeed / 100f) * 39f) * d
            val moveDx = sweeperDir * speed * dt
            sweeperX += moveDx
            sweeperWheelAng += abs(moveDx) / max(1f, 8.2f * d)
            sweeperBrushAng += dt * 650f
            val intakeX = sweeperX + sweeperDir * 22f * d
            val gy = groundYAt(sweeperX)
            for (i in settledLeaves.indices.reversed()) {
                val sl = settledLeaves[i]
                if (abs(sl.x - intakeX) <= 22f * d || abs(sl.x - sweeperX) <= 20f * d) {
                    if (sweeperSwirls.size < 34) {
                        sweeperSwirls.add(SwirlLeaf(sl.x, sl.y, (-sweeperDir * (38f + rf() * 26f)) * d, -(68f + rf() * 34f) * d, sl.rot, sl.size, sl.color, 0f, 0.34f))
                    }
                    settledLeaves.removeAt(i)
                    sweeperHopperFill = min(1f, sweeperHopperFill + 0.032f)
                }
            }
            sweeperSmokeTimer -= dt
            if (sweeperSmokeTimer <= 0f && sweeperSmoke.size < 16) {
                sweeperSmokeTimer = 0.25f
                sweeperSmoke.add(SweeperSmoke(sweeperX - sweeperDir * 8f * d, gy - 32f * d, (-sweeperDir * 8f + wind * 0.2f) * d, -(20f + rf() * 10f) * d, (2.8f + rf() * 1.4f) * d, 0f, 0.88f + rf() * 0.4f))
            }
            if ((sweeperDir > 0f && sweeperX > w + 96f * d) || (sweeperDir < 0f && sweeperX < -96f * d)) {
                sweeperActive = false
                sweeperCooldown = 16f + rf() * 12f
            }
        }
        var swi = sweeperSwirls.size - 1
        while (swi >= 0) {
            val sw = sweeperSwirls[swi]
            sw.life += dt; sw.x += sw.vx * dt; sw.y += sw.vy * dt; sw.rot += 550f * dt
            if (sw.life >= sw.maxLife) sweeperSwirls.removeAt(swi)
            swi--
        }
        var smi = sweeperSmoke.size - 1
        while (smi >= 0) {
            val sm = sweeperSmoke[smi]
            sm.life += dt; sm.x += sm.vx * dt; sm.y += sm.vy * dt; sm.r += 3.4f * d * dt
            if (sm.life >= sm.maxLife) sweeperSmoke.removeAt(smi)
            smi--
        }

        // Migrating geese
        if (birdsOn) {
            gooseTimer -= dt
            val bi = when (birdFreq) { 0 -> 11f; 1 -> 6.5f; else -> 3.2f }
            if (gooseTimer <= 0f && geese.size < 10) {
                gooseTimer = bi + rf() * 3f
                triggerGeeseFlock()
            }
        }
        for (i in geese.indices.reversed()) {
            val g = geese[i]
            g.wingPhase += dt * (if (g.scattered) 13f else 8f)
            g.x += g.vx * dt
            g.y += g.vy * dt + sin(g.wingPhase * 0.4f) * 6f * d * dt
            if (g.x < -180f * d || g.x > w + 180f * d || g.y < -60f * d) geese.removeAt(i)
        }

        // Bats
        if (batsOn && (nightF > 0.25f || duskF > 0.35f || halloweenOn)) {
            batSpawnTimer -= dt
            if (batSpawnTimer <= 0f && bats.size < (if (halloweenOn) 10 else 5)) {
                batSpawnTimer = if (halloweenOn) 1.8f else 4.2f
                val fl = rf() < 0.5f
                bats.add(Bat(if (fl) -24f * d else w + 24f * d, h * (0.14f + rf() * 0.32f), (if (fl) 1f else -1f) * (82f + rf() * 44f) * d, (rf() - 0.5f) * 24f * d, rf() * 6.28f, 0.75f + rf() * 0.45f))
            }
        }
        for (i in bats.indices.reversed()) {
            val b = bats[i]
            b.wingPhase += dt * 16f
            b.x += b.vx * dt
            b.y += b.vy * dt + sin(b.wingPhase * 0.45f) * 18f * d * dt
            if (b.x < -60f * d || b.x > w + 60f * d) bats.removeAt(i)
        }

        // Cottage chimney smoke
        if (sceneIdx == 2) {
            smokeTimer -= dt
            if (smokeTimer <= 0f) {
                smokeTimer = 0.35f
                val cx = w * 0.68f + 16f * d
                val cy = groundYAt(cx) - 62f * d
                smokePuffs.add(SmokePuff(cx, cy, wind * 0.4f, -(22f + rf() * 12f) * d, (5f + rf() * 4f) * d, 0.34f, 0f, 3.0f))
            }
        }
        for (i in smokePuffs.indices.reversed()) {
            val sm = smokePuffs[i]
            sm.life += dt; sm.x += sm.vx * dt; sm.y += sm.vy * dt; sm.r += 7f * d * dt
            if (sm.life >= sm.maxLife) smokePuffs.removeAt(i)
        }

        // Embers
        if (embersOn) {
            for (e in embers) {
                e.phase += dt * 2.2f
                e.x += (e.vx + wind * 0.28f + sin(e.phase) * 10f * d) * dt
                e.y += e.vy * dt
                if (e.y < -10f) { e.y = h + 10f; e.x = rf() * w }
                if (e.x > w + 15f) e.x = -10f
                if (e.x < -15f) e.x = w + 10f
            }
        }

        for (i in ripples.indices.reversed()) {
            val rp = ripples[i]; rp.r += 34f * d * dt; rp.alpha -= dt * 0.9f
            if (rp.alpha <= 0f) ripples.removeAt(i)
        }
        for (i in sparks.indices.reversed()) {
            val sk = sparks[i]; sk.life += dt; sk.x += sk.vx * dt; sk.y += sk.vy * dt; sk.vy += 120f * d * dt
            if (sk.life >= sk.maxLife) sparks.removeAt(i)
        }
        for (i in notePops.indices.reversed()) {
            val np = notePops[i]; np.life += dt; np.y += np.vy * dt
            if (np.life >= np.maxLife) notePops.removeAt(i)
        }
    }

    // ==================== RENDER ====================

    fun render(c: Canvas) {
        if (w == 0 || h == 0) return
        p.shader = null
        p.colorFilter = null
        p.xfermode = null
        p.alpha = 255
        p.style = Paint.Style.FILL

        val bmp = bgBmp
        if (bmp != null && !bmp.isRecycled) {
            val s = max(w.toFloat() / bmp.width, h.toFloat() / bmp.height)
            val dw = bmp.width * s
            val dh = bmp.height * s
            srcRect.set(0, 0, bmp.width, bmp.height)
            dstRect.set((w - dw) * 0.5f, (h - dh) * 0.5f, (w + dw) * 0.5f, (h + dh) * 0.5f)
            c.drawBitmap(bmp, srcRect, dstRect, pBg)
            if (nightF > 0.02f) {
                p.color = Color.argb((nightF * 0.64f * 255).toInt().coerceIn(0, 205), 12, 16, 42)
                c.drawRect(0f, 0f, w.toFloat(), h.toFloat(), p)
            }
            if (dimAlpha > 0.01f) {
                p.color = withAlpha(Color.BLACK, dimAlpha)
                c.drawRect(0f, 0f, w.toFloat(), h.toFloat(), p)
            }
        } else {
            drawSky(c)
            drawCelestials(c)
            if (cloudsOn) drawClouds(c)
            if (sunbeamsOn && nightF < 0.5f) drawSunbeams(c)
            drawHillsAndGround(c)
            drawSmoke(c)
            drawTrees(c)
            if (mistOn) drawMist(c)
        }

        drawGeese(c)
        drawBats(c)
        drawSettledLeaves(c)
        if (mushroomsOn) drawMushrooms(c)
        if (foxesOn) drawFox(c)
        drawWalkers(c)
        drawLeafSweeper(c)
        if (zombiesOn) drawZombies(c)
        drawSquirrels(c)
        drawHedgehogs(c)
        if (embersOn) drawEmbers(c)
        if (leavesOn) drawLeaves(c)
        if (rainOn) drawRain(c)
        if (glassDropsOn) drawGlassDrops(c)
        if (frameOn) drawTopFrame(c)
        drawRipples(c)
        drawSparks(c)
        drawNotePops(c)

        if (halloweenFlash > 0.01f) {
            p.style = Paint.Style.FILL
            p.color = withAlpha(Color.rgb(255, 158, 36), halloweenFlash)
            c.drawRect(0f, 0f, w.toFloat(), h.toFloat(), p)
        }
    }

    private fun drawSky(c: Canvas) {
        if (skyShader == null || skyTopCached != skyTop || skyBotCached != skyBot) {
            skyTopCached = skyTop
            skyBotCached = skyBot
            skyShader = LinearGradient(0f, 0f, 0f, h * 0.82f, skyTop, skyBot, Shader.TileMode.CLAMP)
        }
        p.style = Paint.Style.FILL
        p.shader = skyShader
        c.drawRect(0f, 0f, w.toFloat(), h.toFloat(), p)
        p.shader = null
    }

    private fun drawCelestials(c: Canvas) {
        p.style = Paint.Style.FILL
        if (nightF > 0.08f || halloweenOn) {
            val sv = max(nightF, if (halloweenOn) 0.55f else 0f)
            for (st in stars) {
                val tw = 0.55f + 0.45f * sin(t * 2.2f + st.phase)
                p.color = withAlpha(Color.rgb(255, 244, 218), sv * tw * 0.9f)
                c.drawCircle(st.x, st.y, st.r, p)
            }
        }
        if (hourNow in 6f..19f && !halloweenOn) {
            val q = ((hourNow - 6f) / 13f).coerceIn(0f, 1f)
            val sx = w * (0.14f + q * 0.72f)
            val sy = h * (0.45f - sin(q * PI.toFloat()) * 0.28f)
            val sr = 26f * d
            p.color = withAlpha(Color.rgb(255, 204, 128), 0.22f)
            c.drawCircle(sx, sy, sr * 2.5f, p)
            p.color = Color.parseColor("#FFE082")
            c.drawCircle(sx, sy, sr, p)
        } else {
            val mx = w * 0.74f
            val my = h * 0.16f
            val mr = (if (halloweenOn) 30f else 23f) * d
            p.color = if (halloweenOn) withAlpha(Color.rgb(255, 190, 92), 0.22f) else withAlpha(Color.rgb(235, 232, 255), 0.18f)
            c.drawCircle(mx, my, mr * 2.2f, p)
            p.color = if (halloweenOn) Color.parseColor("#FFCF70") else Color.parseColor("#F4F1EA")
            c.drawCircle(mx, my, mr, p)
        }
    }

    private fun drawClouds(c: Canvas) {
        val baseCol = when {
            nightF > 0.5f -> Color.rgb(92, 76, 108)
            halloweenOn -> Color.rgb(130, 84, 118)
            else -> Color.rgb(252, 226, 198)
        }
        p.style = Paint.Style.FILL
        for (cl in clouds) {
            val s = 26f * d * cl.scale
            p.color = withAlpha(baseCol, cl.alpha * 0.78f)
            c.drawCircle(cl.x, cl.y, s, p)
            c.drawCircle(cl.x - s * 0.9f, cl.y + s * 0.2f, s * 0.76f, p)
            c.drawCircle(cl.x + s * 0.9f, cl.y + s * 0.22f, s * 0.76f, p)
        }
    }

    private fun drawSunbeams(c: Canvas) {
        val a = ((1f - nightF * 2f) * 0.085f).coerceIn(0f, 0.12f)
        if (a <= 0.008f) return
        p.style = Paint.Style.FILL
        p.color = withAlpha(Color.rgb(255, 212, 130), a)
        for (i in 0 until 3) {
            val bx = w * (0.16f + i * 0.26f) + sin(t * 0.26f + i) * 16f * d
            path.reset()
            path.moveTo(bx, 0f)
            path.lineTo(bx + 54f * d, 0f)
            path.lineTo(bx + 190f * d, h * 0.85f)
            path.lineTo(bx + 88f * d, h * 0.85f)
            path.close()
            c.drawPath(path, p)
        }
    }

    private fun drawMist(c: Canvas) {
        p.style = Paint.Style.FILL
        for (m in mists) {
            p.color = withAlpha(Color.rgb(244, 226, 204), m.alpha)
            rect.set(m.x - m.w * 0.5f, m.y - m.h * 0.5f, m.x + m.w * 0.5f, m.y + m.h * 0.5f)
            c.drawOval(rect, p)
        }
    }

    private fun drawHillsAndGround(c: Canvas) {
        p.style = Paint.Style.FILL
        p.color = lerpColor(Color.rgb(168, 118, 92), Color.rgb(44, 32, 48), nightF * 0.72f)
        path.reset()
        path.moveTo(0f, h.toFloat())
        for (i in 0..24) {
            path.lineTo((i / 24f) * w, h * 0.67f - sin(i * 0.36f + sceneIdx) * 32f * d)
        }
        path.lineTo(w.toFloat(), h.toFloat())
        path.close()
        c.drawPath(path, p)

        if (sceneIdx == 4) {
            p.color = lerpColor(Color.rgb(148, 64, 46), Color.rgb(48, 26, 36), nightF * 0.65f)
            for (r in 0 until 3) {
                c.drawRect(0f, h * (0.71f + r * 0.028f), w.toFloat(), h * (0.71f + r * 0.028f) + 10f * d, p)
            }
        }

        if (sceneIdx == 3) {
            p.style = Paint.Style.FILL
            p.color = lerpColor(Color.rgb(88, 128, 162), Color.rgb(22, 34, 62), nightF * 0.72f)
            c.drawRect(0f, h * 0.82f, w.toFloat(), h.toFloat(), p)
            p.style = Paint.Style.STROKE
            p.strokeWidth = 7f * d
            p.color = lerpColor(Color.rgb(124, 76, 46), Color.rgb(52, 34, 28), nightF * 0.6f)
            val br = 62f * d
            rect.set(w * 0.5f - br, h * 0.83f - br, w * 0.5f + br, h * 0.83f + br)
            c.drawArc(rect, 180f, 180f, false, p)
            p.style = Paint.Style.FILL
        } else {
            val gTop = lerpColor(Color.rgb(158, 102, 52), Color.rgb(42, 28, 32), nightF * 0.7f)
            val gBot = lerpColor(Color.rgb(96, 58, 32), Color.rgb(24, 16, 22), nightF * 0.7f)
            if (groundShader == null || groundTopCached != gTop || groundBotCached != gBot) {
                groundTopCached = gTop
                groundBotCached = gBot
                groundShader = LinearGradient(0f, h * 0.74f, 0f, h.toFloat(), gTop, gBot, Shader.TileMode.CLAMP)
            }
            p.shader = groundShader
            path.reset()
            path.moveTo(0f, h.toFloat())
            for (i in 0..26) {
                val px = (i / 26f) * w
                path.lineTo(px, groundYAt(px))
            }
            path.lineTo(w.toFloat(), h.toFloat())
            path.close()
            c.drawPath(path, p)
            p.shader = null
        }

        if (sceneIdx == 2) {
            val cx = w * 0.68f
            val cy = groundYAt(cx)
            p.style = Paint.Style.FILL
            p.color = lerpColor(Color.rgb(232, 214, 186), Color.rgb(82, 72, 78), nightF * 0.62f)
            c.drawRect(cx - 32f * d, cy - 36f * d, cx + 32f * d, cy + 8f * d, p)
            p.color = Color.parseColor("#7C3F2C")
            c.drawRect(cx + 12f * d, cy - 62f * d, cx + 22f * d, cy - 36f * d, p)
            path.reset()
            path.moveTo(cx - 38f * d, cy - 36f * d)
            path.lineTo(cx, cy - 64f * d)
            path.lineTo(cx + 38f * d, cy - 36f * d)
            path.close()
            c.drawPath(path, p)
            p.color = if (nightF > 0.25f || duskF > 0.3f) Color.parseColor("#FFD166") else Color.parseColor("#64748B")
            c.drawRect(cx - 20f * d, cy - 22f * d, cx - 8f * d, cy - 10f * d, p)
            p.color = Color.parseColor("#5D4037")
            c.drawRect(cx + 8f * d, cy - 18f * d, cx + 20f * d, cy + 8f * d, p)
        }
    }

    private fun drawSmoke(c: Canvas) {
        p.style = Paint.Style.FILL
        for (sm in smokePuffs) {
            p.color = withAlpha(Color.rgb(220, 210, 204), sm.alpha * (1f - sm.life / sm.maxLife))
            c.drawCircle(sm.x, sm.y, sm.r, p)
        }
    }

    private fun drawTrees(c: Canvas) {
        p.style = Paint.Style.FILL
        for (ti in trees.indices) {
            val tr = trees[ti]
            val sway = sin(t * 1.1f + tr.phase) * 3.5f * d + wind * 0.09f
            val s = tr.scale * d
            p.color = lerpColor(Color.rgb(88, 56, 38), Color.rgb(34, 22, 26), nightF * 0.65f)
            path.reset()
            path.moveTo(tr.x - 10f * s, tr.baseY)
            path.lineTo(tr.x - 5f * s + sway * 0.4f, tr.baseY - 78f * s)
            path.lineTo(tr.x + 5f * s + sway * 0.4f, tr.baseY - 78f * s)
            path.lineTo(tr.x + 10f * s, tr.baseY)
            path.close()
            c.drawPath(path, p)

            if (tr.kind == 1) {
                p.color = lerpColor(Color.rgb(54, 92, 58), Color.rgb(22, 38, 36), nightF * 0.65f)
                path.reset()
                path.moveTo(tr.x - 36f * s + sway, tr.baseY - 46f * s)
                path.lineTo(tr.x + sway, tr.baseY - 122f * s)
                path.lineTo(tr.x + 36f * s + sway, tr.baseY - 46f * s)
                path.close()
                c.drawPath(path, p)
            } else {
                val fa = 0.82f - nightF * 0.4f
                p.color = withAlpha(tr.colorA, fa)
                c.drawCircle(tr.x + sway, tr.baseY - 88f * s, 34f * s, p)
                c.drawCircle(tr.x - 25f * s + sway, tr.baseY - 72f * s, 25f * s, p)
                c.drawCircle(tr.x + 25f * s + sway, tr.baseY - 74f * s, 23f * s, p)
                p.color = withAlpha(tr.colorB, fa)
                c.drawCircle(tr.x - 7f * s + sway, tr.baseY - 96f * s, 19f * s, p)
                c.drawCircle(tr.x + 14f * s + sway, tr.baseY - 88f * s, 16f * s, p)
            }

            if (owlsOn && ti == 0) {
                val bx = tr.x + 2f * s + sway * 0.55f
                val by = tr.baseY - 56f * s
                val ox = tr.x + 19f * s + sway * 0.65f
                val oy = by - 12f * d
                // Gnarled branch
                p.style = Paint.Style.STROKE
                p.strokeCap = Paint.Cap.ROUND
                p.color = lerpColor(Color.rgb(78, 48, 32), Color.rgb(28, 18, 22), nightF * 0.65f)
                p.strokeWidth = 4.6f * d
                path.reset()
                path.moveTo(bx, by + 3f * d)
                path.quadTo(bx + 15f * d, by - 1f * d, ox + 15f * d, by + 1f * d)
                c.drawPath(path, p)
                // Tiny twig & leaf
                p.strokeWidth = 2f * d
                c.drawLine(ox + 8f * d, by, ox + 16f * d, by - 6f * d, p)
                p.style = Paint.Style.FILL
                p.color = Color.rgb(217, 119, 6)
                c.save()
                c.translate(ox + 17f * d, by - 7f * d)
                c.rotate(-28.6f)
                rect.set(-4f * d, -2.2f * d, 4f * d, 2.2f * d)
                c.drawOval(rect, p)
                c.restore()

                val od = d * 1.12f
                val breath = sin(t * 2.1f) * 0.55f * od
                val headTurnRad = sin(t * 0.65f) * 0.14f
                val earLift = max(0f, sin(t * 1.2f)) * 1.4f * od

                c.save()
                c.translate(ox, oy)
                // Tail feathers behind branch
                p.color = Color.rgb(91, 58, 41)
                path.reset()
                path.moveTo(-3f * od, 8f * od)
                path.lineTo(-6f * od, 17f * od)
                path.lineTo(0f, 15.5f * od)
                path.lineTo(5f * od, 17f * od)
                path.lineTo(3f * od, 8f * od)
                path.close()
                c.drawPath(path, p)
                // Gripping talons
                p.style = Paint.Style.STROKE
                p.strokeWidth = 1.6f * od
                p.color = Color.rgb(212, 163, 115)
                for (tx in floatArrayOf(-3.5f, 3.5f)) {
                    c.drawLine((tx - 1.5f) * od, 11f * od, (tx - 2f) * od, 13.5f * od, p)
                    c.drawLine(tx * od, 11f * od, tx * od, 14f * od, p)
                    c.drawLine((tx + 1.5f) * od, 11f * od, (tx + 2f) * od, 13.5f * od, p)
                }
                p.style = Paint.Style.FILL
                // Torso
                p.color = Color.rgb(115, 75, 54)
                rect.set(-9.2f * od - breath * 0.4f, -10.2f * od - breath * 0.3f, 9.2f * od + breath * 0.4f, 12.2f * od - breath * 0.3f)
                c.drawOval(rect, p)
                // Folded articulated wings with covert bars
                for (side in floatArrayOf(-1f, 1f)) {
                    c.save()
                    c.translate(side * 7.8f * od, 1.5f * od)
                    c.rotate(side * -10.3f)
                    p.color = Color.rgb(93, 60, 43)
                    rect.set(-3.2f * od, -8.8f * od, 3.2f * od, 8.8f * od)
                    c.drawOval(rect, p)
                    c.restore()
                    p.style = Paint.Style.STROKE
                    p.color = Color.rgb(166, 124, 82)
                    p.strokeWidth = 1.1f * od
                    for (bar in -1..1) {
                        c.drawLine(side * 6f * od, (bar * 3.2f + 1.5f) * od, side * 9.5f * od, (bar * 3.2f + 2.5f) * od, p)
                    }
                    p.style = Paint.Style.FILL
                }
                // Warm cream breast with scalloped chevrons
                p.color = Color.rgb(230, 213, 195)
                rect.set(-5.8f * od - breath * 0.25f, -5.1f * od, 5.8f * od + breath * 0.25f, 10.1f * od)
                c.drawOval(rect, p)
                p.style = Paint.Style.STROKE
                p.color = Color.rgb(156, 115, 84)
                p.strokeWidth = 1f * od
                for (row in 0..2) {
                    val ry = (-1f + row * 3.4f) * od
                    for (col in floatArrayOf(-2.2f, 2.2f)) {
                        rect.set(col * od - 1.6f * od, ry - 1.6f * od, col * od + 1.6f * od, ry + 1.6f * od)
                        c.drawArc(rect, 12f, 156f, false, p)
                    }
                }
                p.style = Paint.Style.FILL
                // Articulated rotating head
                c.save()
                c.translate(0f, -8.5f * od - breath * 0.4f)
                c.rotate(headTurnRad * 57.29578f)
                // Ear tufts
                p.color = Color.rgb(93, 60, 43)
                for (side in floatArrayOf(-1f, 1f)) {
                    path.reset()
                    path.moveTo(side * 3.5f * od, -4.5f * od)
                    path.lineTo(side * (7.2f * od + earLift * 0.5f), -11.5f * od - earLift)
                    path.lineTo(side * 6.8f * od, -2f * od)
                    path.close()
                    c.drawPath(path, p)
                }
                // Head dome
                p.color = Color.rgb(124, 83, 61)
                rect.set(-7.8f * od, -7.4f * od, 7.8f * od, 5.4f * od)
                c.drawOval(rect, p)
                // Facial discs
                p.color = Color.rgb(239, 227, 212)
                c.drawCircle(-3.2f * od, -0.5f * od, 3.6f * od, p)
                c.drawCircle(3.2f * od, -0.5f * od, 3.6f * od, p)
                p.style = Paint.Style.STROKE
                p.color = Color.rgb(107, 68, 46)
                p.strokeWidth = 1f * od
                c.drawCircle(-3.2f * od, -0.5f * od, 3.6f * od, p)
                c.drawCircle(3.2f * od, -0.5f * od, 3.6f * od, p)
                p.style = Paint.Style.FILL
                // Blinking golden eyes — vividly glowing warm amber-gold at night / Halloween!
                val blink = owlBlinkTimer < 0f
                val eyeGlow = max(nightF, if (halloweenOn) 0.85f else 0f)
                for (side in floatArrayOf(-1f, 1f)) {
                    val ex = side * 3.2f * od
                    val ey = -0.8f * od
                    if (blink) {
                        p.style = Paint.Style.STROKE
                        p.color = Color.rgb(43, 27, 20)
                        p.strokeWidth = 1.4f * od
                        rect.set(ex - 2f * od, ey - 2.5f * od, ex + 2f * od, ey + 1.5f * od)
                        c.drawArc(rect, 15f, 150f, false, p)
                        p.style = Paint.Style.FILL
                    } else {
                        if (eyeGlow > 0.22f) {
                            // Soft layered night halo around each owl eye (zero RadialGradient!)
                            p.color = Color.argb((eyeGlow * 0.26f * 255).toInt().coerceIn(0, 120), 255, 198, 46)
                            c.drawCircle(ex, ey, 6.2f * od, p)
                            p.color = Color.argb((eyeGlow * 0.44f * 255).toInt().coerceIn(0, 150), 255, 224, 96)
                            c.drawCircle(ex, ey, 4.0f * od, p)
                        }
                        p.color = if (eyeGlow > 0.25f) Color.rgb(251, 191, 36) else Color.rgb(245, 158, 11)
                        c.drawCircle(ex, ey, 2.35f * od, p)
                        p.color = if (eyeGlow > 0.25f) Color.rgb(255, 245, 157) else Color.rgb(253, 224, 71)
                        c.drawCircle(ex, ey, 1.8f * od, p)
                        p.color = Color.rgb(24, 18, 15)
                        c.drawCircle(ex + headTurnRad * 2f * od, ey, (if (eyeGlow > 0.25f) 0.95f else 1.15f) * od, p)
                        p.color = Color.WHITE
                        c.drawCircle(ex - 0.5f * od, ey - 0.6f * od, 0.52f * od, p)
                    }
                }
                // Hooked beak
                p.color = Color.rgb(74, 55, 40)
                path.reset()
                path.moveTo(-1.3f * od, 0.6f * od)
                path.lineTo(1.3f * od, 0.6f * od)
                path.lineTo(0f, 3.6f * od)
                path.close()
                c.drawPath(path, p)
                c.restore()
                c.restore()
            }
        }
    }

    private fun drawLeafShape(c: Canvas, sz: Float, kind: Int, col: Int, alpha: Float) {
        p.style = Paint.Style.FILL
        p.color = withAlpha(col, alpha)
        when (kind) {
            0 -> {
                // Classic 5-lobed maple leaf
                path.reset()
                path.moveTo(0f, sz * 0.72f)
                path.lineTo(0f, sz * 0.3f)
                path.lineTo(-sz * 0.55f, sz * 0.42f)
                path.lineTo(-sz * 0.45f, sz * 0.12f)
                path.lineTo(-sz * 0.92f, -sz * 0.18f)
                path.lineTo(-sz * 0.42f, -sz * 0.25f)
                path.lineTo(-sz * 0.5f, -sz * 0.68f)
                path.lineTo(-sz * 0.18f, -sz * 0.45f)
                path.lineTo(0f, -sz * 0.95f)
                path.lineTo(sz * 0.18f, -sz * 0.45f)
                path.lineTo(sz * 0.5f, -sz * 0.68f)
                path.lineTo(sz * 0.42f, -sz * 0.25f)
                path.lineTo(sz * 0.92f, -sz * 0.18f)
                path.lineTo(sz * 0.45f, sz * 0.12f)
                path.lineTo(sz * 0.55f, sz * 0.42f)
                path.lineTo(0f, sz * 0.3f)
                path.close()
                c.drawPath(path, p)
                p.style = Paint.Style.STROKE
                p.color = Color.argb((alpha * 56).toInt(), 0, 0, 0)
                p.strokeWidth = max(0.7f, sz * 0.08f)
                c.drawLine(0f, sz * 0.78f, 0f, -sz * 0.62f, p)
                p.style = Paint.Style.FILL
            }
            1 -> {
                // Pointed birch/elm leaf with midrib
                path.reset()
                path.moveTo(-sz, 0f)
                path.quadTo(-sz * 0.2f, -sz * 0.72f, sz, 0f)
                path.quadTo(-sz * 0.2f, sz * 0.72f, -sz, 0f)
                path.close()
                c.drawPath(path, p)
                p.style = Paint.Style.STROKE
                p.color = Color.argb((alpha * 52).toInt(), 0, 0, 0)
                p.strokeWidth = max(0.7f, sz * 0.08f)
                c.drawLine(-sz * 1.15f, 0f, sz * 0.8f, 0f, p)
                p.style = Paint.Style.FILL
            }
            3 -> {
                // Acorn
                p.color = withAlpha(Color.rgb(176, 112, 50), alpha)
                rect.set(-sz * 0.56f, -sz * 0.53f, sz * 0.56f, sz * 0.83f)
                c.drawOval(rect, p)
                p.color = withAlpha(Color.rgb(92, 58, 22), alpha)
                rect.set(-sz * 0.62f, -sz * 0.80f, sz * 0.62f, sz * 0.44f)
                c.drawArc(rect, 180f, 180f, true, p)
            }
            else -> {
                // Wavy oak leaf
                path.reset()
                path.moveTo(-sz, 0f)
                path.cubicTo(-sz * 0.6f, -sz * 0.75f, -sz * 0.1f, -sz * 0.4f, 0f, -sz * 0.68f)
                path.cubicTo(sz * 0.25f, -sz * 0.82f, sz * 0.6f, -sz * 0.35f, sz, 0f)
                path.cubicTo(sz * 0.6f, sz * 0.35f, sz * 0.25f, sz * 0.82f, 0f, sz * 0.68f)
                path.cubicTo(-sz * 0.1f, sz * 0.4f, -sz * 0.6f, sz * 0.75f, -sz, 0f)
                path.close()
                c.drawPath(path, p)
            }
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
            rect.set(fx + pawR * 0.4f - pawR * 1.25f, fy - pawR * 0.72f, fx + pawR * 0.4f + pawR * 1.25f, fy + pawR * 0.72f)
            c.drawOval(rect, p)
        }
    }

    private fun drawSettledLeaves(c: Canvas) {
        for (i in settledLeaves.indices) {
            val sl = settledLeaves[i]
            c.save()
            c.translate(sl.x, sl.y)
            c.rotate(sl.rot * 57.29578f)
            drawLeafShape(c, sl.size, i % 3, sl.color, sl.alpha)
            c.restore()
        }
    }

    private fun drawMushrooms(c: Canvas) {
        p.style = Paint.Style.FILL
        for (m in mushrooms) {
            val s = m.scale * m.growth * d
            c.save()
            c.translate(m.x, m.y)
            when (m.kind) {
                2 -> {
                    p.color = Color.argb(56, 0, 0, 0)
                    rect.set(-12f * s, -1.7f * s, 12f * s, 4.7f * s)
                    c.drawOval(rect, p)
                    p.color = Color.rgb(194, 65, 12)
                    rect.set(-11.5f * s, -13.6f * s, 1.5f * s, 1.6f * s)
                    c.drawOval(rect, p)
                    rect.set(-1.5f * s, -13.6f * s, 11.5f * s, 1.6f * s)
                    c.drawOval(rect, p)
                    p.color = Color.rgb(234, 88, 12)
                    rect.set(-6.2f * s, -14.7f * s, 6.2f * s, 1.7f * s)
                    c.drawOval(rect, p)
                    p.color = Color.rgb(251, 146, 60)
                    rect.set(-3.7f * s, -12.5f * s, 0.7f * s, -3.5f * s)
                    c.drawOval(rect, p)
                    p.color = Color.rgb(63, 98, 18)
                    path.reset()
                    path.moveTo(-2f * s, -13f * s)
                    path.quadTo(0f, -18f * s, 3f * s, -17f * s)
                    path.lineTo(1.5f * s, -12f * s)
                    path.close()
                    c.drawPath(path, p)
                    if (halloweenOn || sceneIdx == 5) {
                        p.color = Color.rgb(254, 240, 138)
                        path.reset()
                        path.moveTo(-6f * s, -7f * s); path.lineTo(-4f * s, -10.5f * s); path.lineTo(-2f * s, -7f * s); path.close()
                        c.drawPath(path, p)
                        path.reset()
                        path.moveTo(2f * s, -7f * s); path.lineTo(4f * s, -10.5f * s); path.lineTo(6f * s, -7f * s); path.close()
                        c.drawPath(path, p)
                        path.reset()
                        path.moveTo(-5f * s, -4f * s); path.lineTo(-2f * s, -2f * s); path.lineTo(0f, -3.5f * s)
                        path.lineTo(2f * s, -2f * s); path.lineTo(5f * s, -4f * s); path.lineTo(3f * s, -1.5f * s); path.lineTo(-3f * s, -1.5f * s); path.close()
                        c.drawPath(path, p)
                    }
                }
                1 -> {
                    p.color = Color.rgb(198, 134, 66)
                    rect.set(-4.8f * s, -9.5f * s, 4.8f * s, 1.5f * s)
                    c.drawOval(rect, p)
                    p.color = Color.rgb(111, 69, 24)
                    rect.set(-5.4f * s, -11.9f * s, 5.4f * s, -1.1f * s)
                    c.drawArc(rect, 180f, 180f, true, p)
                    p.style = Paint.Style.STROKE
                    p.color = Color.rgb(62, 39, 35)
                    p.strokeWidth = 1.4f * s
                    c.drawLine(0f, -11f * s, 1f * s, -14f * s, p)
                    p.style = Paint.Style.FILL
                }
                else -> {
                    p.color = Color.argb(46, 0, 0, 0)
                    rect.set(-7.5f * s, -0.7f * s, 7.5f * s, 3.7f * s)
                    c.drawOval(rect, p)
                    p.color = Color.rgb(245, 235, 224)
                    path.reset()
                    path.moveTo(-2.5f * s, 1f * s); path.lineTo(-3.4f * s, -9f * s); path.lineTo(3.4f * s, -9f * s); path.lineTo(2.5f * s, 1f * s); path.close()
                    c.drawPath(path, p)
                    p.color = m.color
                    rect.set(-9.2f * s, -18.2f * s, 9.2f * s, 0.2f * s)
                    c.drawArc(rect, 180f, 180f, true, p)
                    p.color = Color.WHITE
                    c.drawCircle(-4f * s, -12.5f * s, 1.5f * s, p)
                    c.drawCircle(2.8f * s, -12f * s, 1.3f * s, p)
                    c.drawCircle(-0.5f * s, -15.5f * s, 1.1f * s, p)
                }
            }
            c.restore()
        }
    }

    private fun drawFox(c: Canvas) {
        val bmp = auFoxBmp ?: return
        if (bmp.width <= 0 || bmp.height <= 0) return
        val f = fox
        val s = d * 1.15f
        val moving = f.pauseTimer <= 0f
        val ph = f.phase * 1.35f
        val fw = 78f * s
        val fh = fw * (bmp.height.toFloat() / bmp.width.toFloat())
        val bob = if (moving) abs(sin(ph)) * 2.8f * s else sin(t * 2.1f) * 0.6f * s
        val tilt = if (moving) sin(ph) * 0.048f else 0f
        val sqY = if (moving) 1f + sin(ph * 2f) * 0.025f else 1f + sin(t * 2.1f) * 0.015f

        p.style = Paint.Style.FILL
        p.color = Color.argb(56, 0, 0, 0)
        rect.set(f.x - fw * 0.34f, f.groundY + 2f * s - 4.0f * s, f.x + fw * 0.34f, f.groundY + 2f * s + 4.0f * s)
        c.drawOval(rect, p)

        c.save()
        c.translate(f.x, f.groundY - bob)
        c.scale(f.dir, sqY)
        c.rotate(tilt * 0.45f * 57.29578f)
        SpriteRig.drawFox(c, bmp, pBg, srcRect, dstRect, -fw * 0.5f, -fh * 0.94f, fw, fh, ph, moving, t)
        c.restore()
    }

    private fun drawSquirrels(c: Canvas) {
        val bmp = auSquirrelBmp ?: return
        if (bmp.width <= 0 || bmp.height <= 0) return
        p.style = Paint.Style.FILL
        for (sq in squirrels) {
            val s = sq.size * d * 1.15f
            val air = sq.hopY > 1f * d
            val sw = 40f * s
            val sh = sw * (bmp.height.toFloat() / bmp.width.toFloat())
            val shS = (1f - sq.hopY / (140f * d)).coerceIn(0.35f, 1f)
            val pitch = if (air) (sq.hopVy / (380f * d)).coerceIn(-0.35f, 0.32f) else sin(sq.phase * 1.1f) * 0.03f
            val breath = if (air) 0f else sin(t * 3.1f + sq.phase) * 0.028f

            p.color = Color.argb((56f * shS).toInt(), 0, 0, 0)
            rect.set(sq.x - sw * 0.32f * shS, sq.groundY + 2f * s - 3.2f * s * shS, sq.x + sw * 0.32f * shS, sq.groundY + 2f * s + 3.2f * s * shS)
            c.drawOval(rect, p)

            c.save()
            c.translate(sq.x, sq.groundY - sq.hopY)
            c.scale(sq.dir * (if (air) 1.04f else 1f), if (air) 0.96f else 1f)
            c.rotate(pitch * 0.7f * 57.29578f)
            SpriteRig.drawSquirrel(c, bmp, pBg, srcRect, dstRect, -sw * 0.5f, -sh * 0.94f, sw, sh, sq.phase, air || abs(sq.vx) > 2f * d, t)
            c.restore()
        }
    }

    private fun drawHedgehogs(c: Canvas) {
        val bmp = auHedgehogBmp ?: return
        if (bmp.width <= 0 || bmp.height <= 0) return
        p.style = Paint.Style.FILL
        for (hh in hedgehogs) {
            val s = hh.size * d * 1.15f
            val hy = hh.groundY - hh.jumpY
            val dragged = hh.state == 2
            val walking = hh.state == 0 && hh.jumpY <= 1f * d
            val hw = 42f * s
            val hhH = hw * (bmp.height.toFloat() / bmp.width.toFloat())
            val shS = (1f - hh.jumpY / (200f * d)).coerceIn(0.35f, 1f)
            val bob = if (walking) abs(sin(hh.phase * 1.9f)) * 1.6f * s else 0f
            val tilt = if (dragged) (hh.vx / (550f * d)).coerceIn(-0.32f, 0.32f) + sin(t * 14f) * 0.08f
                       else if (walking) sin(hh.phase * 1.9f) * 0.04f else 0f

            p.color = Color.argb((59f * shS).toInt(), 0, 0, 0)
            rect.set(hh.x - hw * 0.36f * shS, hh.groundY + 2.5f * s - 3.6f * s * shS, hh.x + hw * 0.36f * shS, hh.groundY + 2.5f * s + 3.6f * s * shS)
            c.drawOval(rect, p)

            c.save()
            c.translate(hh.x, hy - bob)
            c.scale(hh.dir, 1f)
            c.rotate((if (dragged) tilt else tilt * 0.45f) * 57.29578f)
            SpriteRig.drawHedgehog(c, bmp, pBg, srcRect, dstRect, -hw * 0.5f, -hhH * 0.93f, hw, hhH, hh.phase * 2.2f, walking, t, hh.phase)
            c.restore()
        }
    }

    private fun drawWalkers(c: Canvas) {
        p.style = Paint.Style.FILL
        for (idx in walkers.indices) {
            val wk = walkers[idx]
            val useMan = (idx % 2) == 1
            val bmp = if (useMan) auWalkerManBmp else auWalkerWomanBmp
            if (bmp == null || bmp.width <= 0 || bmp.height <= 0) continue
            val s = wk.size * d * 1.12f
            val wy = wk.groundY - wk.jumpY
            val walking = wk.pauseTimer <= 0f && abs(wk.targetX - wk.x) > 10f * d && wk.jumpY <= 1f * d
            val ph = wk.phase * 1.3f
            val wkScared = wk.scaredTimer > 0f
            val bob = if (walking) abs(sin(ph)) * 3.0f * s else sin(t * 1.9f + idx) * 0.8f * s
            val swayRot = if (wkScared) sin(t * 18f + wk.phase) * 0.08f
                          else if (walking) sin(ph) * 0.055f else sin(t * 1.6f + idx) * 0.02f
            val wh = (if (useMan) 78f else 75f) * s
            val ww = wh * (bmp.width.toFloat() / bmp.height.toFloat())
            val shS = (1f - wk.jumpY / (160f * d)).coerceIn(0.35f, 1f)

            p.color = Color.argb((56f * shS).toInt(), 0, 0, 0)
            rect.set(wk.x - 15f * s * shS, wk.groundY + 2f * s - 3.6f * s * shS, wk.x + 15f * s * shS, wk.groundY + 2f * s + 3.6f * s * shS)
            c.drawOval(rect, p)

            c.save()
            c.translate(wk.x, wy - bob)
            c.scale(wk.dir, 1f)
            c.rotate((swayRot * 0.45f + wk.lookTilt * 0.18f) * 57.29578f)
            if (useMan) {
                SpriteRig.drawWalkerMan(c, bmp, pBg, srcRect, dstRect, -ww * 0.5f, -wh * 0.96f, ww, wh, ph, walking, t, idx.toFloat())
            } else {
                SpriteRig.drawWalkerWoman(c, bmp, pBg, srcRect, dstRect, -ww * 0.5f, -wh * 0.96f, ww, wh, ph, walking, t, idx.toFloat())
            }
            c.restore()
        }
    }

    private fun drawZombies(c: Canvas) {
        val bmp = auZombieBmp ?: return
        if (bmp.width <= 0 || bmp.height <= 0) return
        p.style = Paint.Style.FILL
        for (zb in zombies) {
            val s = zb.size * d * 1.12f
            val zy = zb.groundY - zb.jumpY
            val ph = zb.phase * 1.15f
            val limp = sin(ph)
            val bob = abs(sin(ph)) * 2.8f * s + (if (limp > 0f) 1.2f * s else 0f)
            val hunch = (if (zb.chasing) 0.14f else 0.07f) + sin(ph * 0.85f) * 0.055f
            val zh = 76f * s
            val zw = zh * (bmp.width.toFloat() / bmp.height.toFloat())
            val shS = (1f - zb.jumpY / (150f * d)).coerceIn(0.35f, 1f)

            p.color = Color.argb((66f * shS).toInt(), 0, 0, 0)
            rect.set(zb.x - 15f * s * shS, zb.groundY + 2.5f * s - 3.8f * s * shS, zb.x + 15f * s * shS, zb.groundY + 2.5f * s + 3.8f * s * shS)
            c.drawOval(rect, p)

            val wispPhase = t * 1.6f + zb.phase
            p.color = Color.argb(21, 132, 204, 22)
            c.drawCircle(zb.x - zb.dir * 8f * s, zy - 14f * s + sin(wispPhase) * 3f * s, 10f * s, p)
            c.drawCircle(zb.x + zb.dir * 6f * s, zy - 36f * s + cos(wispPhase * 1.3f) * 3f * s, 9f * s, p)

            c.save()
            c.translate(zb.x, zy - bob)
            c.scale(zb.dir, 1f)
            c.rotate(hunch * 0.55f * 57.29578f)
            SpriteRig.drawZombie(c, bmp, pBg, srcRect, dstRect, -zw * 0.5f, -zh * 0.96f, zw, zh, ph, t, zb.phase)
            c.restore()
        }
    }

    private fun drawGeese(c: Canvas) {
        val bmp = auGooseBmp ?: return
        if (bmp.width <= 0 || bmp.height <= 0) return
        for (g in geese) {
            val s = 1.12f * d * g.scale
            val dir = if (g.vx >= 0f) 1f else -1f
            val pitch = (g.vy / (240f * d)).coerceIn(-0.35f, 0.35f)
            val flap = sin(g.wingPhase)
            val bobY = flap * 3.0f * s
            val sqY = 1f - abs(flap) * 0.14f
            val sqX = 1f + abs(flap) * 0.06f
            val gw = 56f * s
            val gh = gw * (bmp.height.toFloat() / bmp.width.toFloat())

            c.save()
            c.translate(g.x, g.y + bobY)
            c.scale(dir, 1f)
            c.rotate((pitch + flap * 0.04f) * 57.29578f)
            SpriteRig.drawGoose(c, bmp, pBg, srcRect, dstRect, -gw * 0.5f, -gh * 0.5f, gw, gh, g.wingPhase)
            c.restore()
        }
    }

    private fun drawBats(c: Canvas) {
        val bmp = auBatBmp ?: return
        if (bmp.width <= 0 || bmp.height <= 0) return
        for (b in bats) {
            val s = 1.12f * d * b.scale
            val dir = if (b.vx >= 0f) 1f else -1f
            val flap = sin(b.wingPhase)
            val bobY = flap * 3.2f * s
            val sqY = 1f - abs(flap) * 0.24f
            val sqX = 1f + abs(flap) * 0.08f
            val bw = 54f * s
            val bh = bw * (bmp.height.toFloat() / bmp.width.toFloat())

            c.save()
            c.translate(b.x, b.y + bobY)
            c.scale(dir, 1f)
            c.rotate(flap * 0.07f * 57.29578f)
            SpriteRig.drawBat(c, bmp, pBg, srcRect, dstRect, -bw * 0.5f, -bh * 0.5f, bw, bh, b.wingPhase)
            c.restore()
        }
    }

    private fun drawEmbers(c: Canvas) {
        p.style = Paint.Style.FILL
        for (e in embers) {
            val glow = 0.45f + 0.55f * sin(e.phase)
            p.color = withAlpha(Color.rgb(255, 196, 86), glow * 0.78f)
            c.drawCircle(e.x, e.y, e.r, p)
        }
    }

    private fun drawLeaves(c: Canvas) {
        for (lf in leaves) {
            val tiltY = 0.35f + 0.65f * abs(cos(lf.phase * 1.4f))
            c.save()
            c.translate(lf.x, lf.y)
            c.rotate(lf.rot * 57.29578f)
            c.scale(1f, tiltY)
            drawLeafShape(c, lf.size, lf.kind, lf.color, 0.78f + lf.depth * 0.22f)
            c.restore()
        }
    }

    private fun drawRain(c: Canvas) {
        p.style = Paint.Style.STROKE
        p.strokeWidth = 1.3f * d
        p.color = withAlpha(Color.rgb(205, 222, 240), 0.48f)
        val dx = wind * 0.14f
        for (rd in rainDrops) {
            c.drawLine(rd.x, rd.y, rd.x + dx, rd.y + rd.len, p)
        }
        p.style = Paint.Style.FILL
    }

    private fun drawGlassDrops(c: Canvas) {
        p.style = Paint.Style.FILL
        for (gd in glassDrops) {
            p.color = withAlpha(Color.rgb(220, 238, 255), 0.42f)
            c.drawCircle(gd.x, gd.y, gd.r, p)
            p.color = withAlpha(Color.WHITE, 0.75f)
            c.drawCircle(gd.x - gd.r * 0.3f, gd.y - gd.r * 0.3f, gd.r * 0.32f, p)
        }
    }

    private fun drawTopFrame(c: Canvas) {
        val sway = sin(t * 1.4f) * 6f * d + wind * 0.2f
        if (frameStyle == 2) {
            p.style = Paint.Style.STROKE
            p.strokeWidth = 2.2f * d
            p.color = Color.parseColor("#3E2723")
            path.reset()
            path.moveTo(-10f, 14f * d)
            path.quadTo(w * 0.5f + sway * 0.4f, 54f * d, w + 10f, 14f * d)
            c.drawPath(path, p)
            p.style = Paint.Style.FILL
            for (i in 1..7) {
                val q = i / 8f
                val bx = q * w
                val by = (1f - q) * (1f - q) * 14f * d + 2f * (1f - q) * q * 54f * d + q * q * 14f * d
                p.color = if (i % 2 == 0) Color.parseColor("#FF7F11") else Color.parseColor("#FACC15")
                c.drawCircle(bx, by + 6f * d, 6.5f * d, p)
            }
        } else {
            val cols = if (frameStyle == 1) oakFrameColors else mapleColors
            for (side in intArrayOf(-1, 1)) {
                val ox = if (side < 0) 0f else w.toFloat()
                p.style = Paint.Style.STROKE
                p.strokeWidth = 4f * d
                p.color = Color.parseColor("#4A2C1D")
                path.reset()
                path.moveTo(ox, -4f)
                path.quadTo(ox - side * 52f * d, 38f * d, ox - side * 125f * d + sway, 24f * d)
                c.drawPath(path, p)
                p.style = Paint.Style.FILL
                for (i in 0 until 4) {
                    val lx = ox - side * (28f + i * 28f) * d + sway * (i / 4f)
                    val ly = (24f + (i % 2) * 12f) * d
                    p.color = cols[i % cols.size]
                    c.drawCircle(lx, ly, 9f * d, p)
                }
            }
        }
    }

    private fun drawRipples(c: Canvas) {
        p.style = Paint.Style.STROKE
        p.strokeWidth = 1.5f * d
        for (rp in ripples) {
            p.color = withAlpha(Color.rgb(220, 236, 255), rp.alpha)
            rect.set(rp.x - rp.r, rp.y - rp.r * 0.4f, rp.x + rp.r, rp.y + rp.r * 0.4f)
            c.drawOval(rect, p)
        }
        p.style = Paint.Style.FILL
    }

    private fun drawSparks(c: Canvas) {
        p.style = Paint.Style.FILL
        for (sk in sparks) {
            val a = (1f - sk.life / sk.maxLife).coerceIn(0f, 1f)
            p.color = withAlpha(sk.color, a)
            c.drawCircle(sk.x, sk.y, sk.size, p)
        }
    }

    private fun drawNotePops(c: Canvas) {
        p.style = Paint.Style.FILL
        p.textAlign = Paint.Align.CENTER
        for (np in notePops) {
            val a = (1f - np.life / np.maxLife).coerceIn(0f, 1f)
            p.textSize = np.size
            p.color = withAlpha(np.color, a)
            c.drawText(np.text, np.x, np.y, p)
        }
    }

    private fun drawLeafSweeper(c: Canvas) {
        p.style = Paint.Style.FILL
        for (sm in sweeperSmoke) {
            val a = ((1f - sm.life / sm.maxLife) * 102f).toInt().coerceIn(0, 120)
            p.color = Color.argb(a, 226, 232, 240)
            c.drawCircle(sm.x, sm.y, sm.r, p)
        }
        for (sw in sweeperSwirls) {
            val a = ((1f - sw.life / sw.maxLife) * 240f).toInt().coerceIn(0, 240)
            p.color = Color.argb(a, Color.red(sw.color), Color.green(sw.color), Color.blue(sw.color))
            c.save()
            c.translate(sw.x, sw.y)
            c.rotate(sw.rot)
            rect.set(-sw.size * 0.85f, -sw.size * 0.48f, sw.size * 0.85f, sw.size * 0.48f)
            c.drawOval(rect, p)
            c.restore()
        }
        if (!sweeperActive) return

        val s = d * 1.12f
        val x = sweeperX
        val gy = groundYAt(x) + 14f * d
        val slopeDeg = Math.toDegrees(kotlin.math.atan2((groundYAt(x + 12f * d) - groundYAt(x - 12f * d)).toDouble(), (24f * d).toDouble())).toFloat()
        val vib = sin(t * 34f) * 0.42f * s

        p.color = Color.argb(66, 0, 0, 0)
        rect.set(x - 35f * s, gy + 2.5f * s - 5.2f * s, x + 35f * s, gy + 2.5f * s + 5.2f * s)
        c.drawOval(rect, p)

        c.save()
        c.translate(x, gy + vib)
        c.rotate(slopeDeg)
        c.scale(sweeperDir, 1f)

        val darkF = max(nightF, if (halloweenOn) 0.72f else 0f)
        if (darkF > 0.22f || duskF > 0.35f) {
            val gA = min(0.46f, max(darkF * 0.42f, duskF * 0.22f))
            p.color = Color.argb((gA * 180).toInt().coerceIn(0, 120), 255, 236, 153)
            path.reset()
            path.moveTo(24f * s, -16f * s); path.lineTo(110f * s, -29f * s); path.lineTo(110f * s, 6f * s); path.lineTo(24f * s, -10f * s)
            path.close()
            c.drawPath(path, p)
        }

        // Rear hopper bag filling with autumn leaves
        p.color = Color.rgb(51, 65, 85)
        rect.set(-34f * s, -28f * s, -13f * s, -8f * s)
        c.drawRoundRect(rect, 4f * s, 4f * s, p)
        p.color = Color.argb(140, 15, 23, 42)
        c.drawRect(-32f * s, -25f * s, -15f * s, -10f * s, p)
        if (sweeperHopperFill > 0.03f) {
            val fh = 14f * s * sweeperHopperFill
            p.color = Color.rgb(217, 119, 6)
            c.drawRect(-31.5f * s, -10.5f * s - fh, -15.5f * s, -10.5f * s, p)
        }

        // Suction hose
        p.style = Paint.Style.STROKE
        p.color = Color.rgb(30, 41, 59)
        p.strokeWidth = 4.6f * s
        p.strokeCap = Paint.Cap.ROUND
        path.reset(); path.moveTo(15f * s, -8f * s); path.quadTo(2f * s, -15f * s, -13f * s, -18f * s)
        c.drawPath(path, p)
        p.style = Paint.Style.FILL

        // Exhaust stack
        p.color = Color.rgb(55, 65, 81)
        c.drawRect(-9f * s, -32f * s, -6.2f * s, -21f * s, p)

        // Operator seated in warm jacket
        val bounce = sin(t * 10f) * 0.65f * s
        c.save()
        c.translate(-2f * s, -22f * s + bounce)
        p.style = Paint.Style.STROKE
        p.strokeWidth = 5f * s
        p.color = Color.rgb(31, 41, 55)
        path.reset(); path.moveTo(0f, 0f); path.lineTo(8f * s, 2f * s); path.lineTo(10f * s, 8f * s)
        c.drawPath(path, p)
        p.style = Paint.Style.FILL
        p.color = Color.rgb(245, 158, 11)
        rect.set(-5.8f * s, -14.5f * s, 5.4f * s, 0.5f * s)
        c.drawRoundRect(rect, 4f * s, 4f * s, p)
        p.color = Color.rgb(254, 240, 138)
        c.drawRect(-5.5f * s, -7f * s, 5.1f * s, -4.8f * s, p)
        p.color = Color.rgb(220, 38, 38)
        rect.set(-5.5f * s, -15.5f * s, 4.5f * s, -12.1f * s)
        c.drawRoundRect(rect, 1.5f * s, 1.5f * s, p)
        p.style = Paint.Style.STROKE
        p.strokeWidth = 3.8f * s
        p.color = Color.rgb(51, 65, 85)
        c.drawLine(1.5f * s, -10.5f * s, 11.5f * s, -7.2f * s, p)
        p.style = Paint.Style.FILL
        p.color = Color.rgb(243, 199, 163)
        c.drawCircle(12f * s, -7.2f * s, 2.1f * s, p)
        c.drawCircle(0f, -21f * s, 6f * s, p)
        p.color = Color.rgb(31, 41, 55)
        c.drawCircle(2.6f * s, -21.5f * s, 0.9f * s, p)
        p.color = Color.rgb(30, 58, 138)
        rect.set(-6.2f * s, -28.4f * s, 6.2f * s, -16f * s)
        c.drawArc(rect, 180f, 180f, true, p)
        p.color = Color.rgb(59, 130, 246)
        c.drawRect(-6.4f * s, -23.5f * s, 6.4f * s, -20.9f * s, p)
        c.restore()

        // Amber flashing safety beacon
        p.style = Paint.Style.STROKE
        p.color = Color.rgb(30, 41, 59)
        p.strokeWidth = 2.2f * s
        c.drawLine(-12f * s, -20f * s, -12f * s, -48f * s, p)
        p.style = Paint.Style.FILL
        val blinkOn = sin(t * 8.5f) > 0f
        if (blinkOn) {
            p.color = Color.argb(88, 251, 191, 36)
            c.drawCircle(-12f * s, -50f * s, 7.2f * s, p)
        }
        p.color = if (blinkOn) Color.rgb(253, 224, 71) else Color.rgb(217, 119, 6)
        c.drawCircle(-12f * s, -50f * s, 2.9f * s, p)

        // Sweeper chassis
        p.color = Color.rgb(217, 119, 6)
        path.reset()
        path.moveTo(-16f * s, -15f * s); path.lineTo(19f * s, -15f * s)
        path.quadTo(25f * s, -14.5f * s, 24.5f * s, -8.5f * s); path.lineTo(-16f * s, -8.5f * s)
        path.close()
        c.drawPath(path, p)
        p.color = Color.rgb(245, 158, 11)
        c.drawRect(-14f * s, -14f * s, 21f * s, -10.8f * s, p)
        p.color = Color.rgb(254, 243, 199)
        c.drawRect(-14f * s, -11.5f * s, 22f * s, -10f * s, p)

        // Steering column
        p.style = Paint.Style.STROKE
        p.color = Color.rgb(17, 24, 39)
        p.strokeWidth = 2.3f * s
        c.drawLine(10f * s, -14f * s, 7f * s, -29f * s, p)
        c.drawLine(3.5f * s, -30f * s, 10.2f * s, -27.8f * s, p)
        p.style = Paint.Style.FILL

        // Front suction nozzle housing
        p.color = Color.rgb(51, 65, 85)
        path.reset()
        path.moveTo(17f * s, -10.5f * s); path.lineTo(32f * s, -9.5f * s); path.lineTo(34f * s, -1.5f * s); path.lineTo(18f * s, -1.5f * s)
        path.close()
        c.drawPath(path, p)

        // Spinning rotary brush drum
        c.save()
        c.translate(29.5f * s, -4.2f * s)
        c.rotate(sweeperBrushAng)
        p.color = Color.rgb(71, 85, 105)
        c.drawCircle(0f, 0f, 5.2f * s, p)
        p.style = Paint.Style.STROKE
        p.color = Color.rgb(250, 204, 21)
        p.strokeWidth = 1.6f * s
        for (bi in 0 until 8) {
            val ba = (bi.toFloat() / 8f) * (PI.toFloat() * 2f)
            c.drawLine(cos(ba) * 1.8f * s, sin(ba) * 1.8f * s, cos(ba) * 5.8f * s, sin(ba) * 5.8f * s, p)
        }
        p.style = Paint.Style.FILL
        c.restore()

        p.color = if (darkF > 0.2f) Color.rgb(254, 240, 138) else Color.rgb(255, 251, 235)
        c.drawCircle(24.2f * s, -12.2f * s, 2.2f * s, p)

        fun drawWheel(wx: Float, wy: Float, wr: Float, angRad: Float) {
            c.save()
            c.translate(wx, wy)
            c.rotate(Math.toDegrees(angRad.toDouble()).toFloat())
            p.color = Color.rgb(24, 24, 27)
            c.drawCircle(0f, 0f, wr, p)
            p.color = Color.rgb(203, 213, 225)
            c.drawCircle(0f, 0f, wr * 0.54f, p)
            p.color = Color.rgb(51, 65, 85)
            c.drawCircle(0f, 0f, wr * 0.2f, p)
            p.style = Paint.Style.STROKE
            p.strokeWidth = 1.3f * s
            p.color = Color.rgb(100, 116, 139)
            for (i in 0 until 6) {
                val a = (i.toFloat() / 6f) * (PI.toFloat() * 2f)
                c.drawLine(cos(a) * wr * 0.6f, sin(a) * wr * 0.6f, cos(a) * wr * 0.94f, sin(a) * wr * 0.94f, p)
            }
            p.style = Paint.Style.FILL
            c.restore()
        }
        drawWheel(-12f * s, -8.2f * s, 8.2f * s, sweeperWheelAng)
        drawWheel(16f * s, -6.2f * s, 6.2f * s, sweeperWheelAng * (8.2f / 6.2f))

        c.restore()
    }
}
