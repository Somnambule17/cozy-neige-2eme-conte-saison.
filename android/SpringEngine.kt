package app.cozy.snow

import android.content.SharedPreferences
import android.graphics.*
import java.util.Calendar
import kotlin.math.*
import kotlin.random.Random

/**
 * Complete, interactive Spring season simulation for Cozy Neige live wallpaper.
 * Mirrors src/engine/SpringEngine.ts with zero per-frame RadialGradient allocations.
 */
class SpringEngine {

    private var w = 0
    private var h = 0
    private var d = 1f
    private var t = 0f

    // Settings
    private var sceneIdx = 0
    private var cycleOn = true
    private var nightOn = false
    private var realtimeOn = false
    private var simHour = 0
    private var sunbeamsOn = true
    private var cloudsOn = true
    private var rainbowOn = true
    private var rainOn = false
    private var rainIntensity = 40f
    private var windSetting = 35f
    private var pollenOn = true

    private var rabbitsOn = true
    private var rabbitCount = 2
    private var rabbitStyle = 0
    private var gardenersOn = true
    private var gardenerMode = 0
    private var gardenerCount = 2
    private var mowerOn = true
    private var mowerSpeed = 38f
    private var grassGrowth = 45f
    private var butterfliesOn = true
    private var butterflyCount = 8
    private var beesOn = true
    private var beeCount = 5
    private var ladybugsOn = true
    private var birdsOn = true
    private var birdFreq = 1
    private var ducksOn = true
    private var frogsOn = true
    private var kitesOn = true

    private var petalsOn = true
    private var petalStyle = 0
    private var petalDensity = 60f
    private var petalSize = 55f
    private var petalAccum = true
    private var dandelionsOn = true
    private var vinesOn = true
    private var vineStyle = 0
    private var dewOn = true
    private var flowersInteractive = true
    private var bubblesOn = true

    private var tiltSnow = true
    private var tiltSens = 60f
    private var simTilt = 0f
    private var dimAlpha = 0f
    private var batterySaver = false
    private var bgBmp: Bitmap? = null

    private var tiltRaw = 0f
    private var tilt = 0f
    private var wind = 14f
    private var windTarget = 14f
    private var windTimer = 3f
    private var gustBoost = 0f

    // Time & sky
    private var hourNow = 12f
    private var timeCheck = 0f
    private var skyTop = Color.rgb(138, 198, 245)
    private var skyBot = Color.rgb(252, 232, 236)
    private var skyTopCached = 0
    private var skyBotCached = 0
    private var skyShader: LinearGradient? = null
    private var grassTopCached = 0
    private var grassBotCached = 0
    private var grassShader: LinearGradient? = null
    private var nightF = 0f
    private var duskF = 0f

    // Triggers
    private var seenGardenersCall = -1L
    private var seenButterfliesCall = -1L
    private var seenBirdsCall = -1L
    private var seenGustCall = -1L
    private var seenMowerCall = -1L

    // Growing grass field (0 = freshly mowed, 1 = tall lush)
    private val grassHeights = FloatArray(84) { i -> 0.42f + ((i * 37) % 100) / 260f }
    private var mowerActive = false
    private var mowerX = -180f
    private var mowerDir = 1f
    private var mowerSpeedCurr = 0f
    private var mowerWheelAng = 0f
    private var mowerCooldown = 1.5f
    private var mowerSmokeTimer = 0f
    private var mowerBodyBmp: Bitmap? = null
    private var mowerWheelRearBmp: Bitmap? = null
    private var mowerWheelFrontBmp: Bitmap? = null
    private var mowerGrassSprayBmp: Bitmap? = null
    private var mowerSmoothSlope = 0f
    private var mowerPrevSlope = 0f
    private var mowerSuspY = 0f
    private var mowerSuspVy = 0f
    private var mowerSeatY = 0f
    private var mowerSeatVy = 0f
    private var mowerSprayAlpha = 0f
    private var mowerSprayPhase = 0f
    private var mowerBasketFill = 0f
    private var mowerClipSpawnAcc = 0f
    private class MowerClip(var p: Float = -1f, var speed: Float = 1.5f, var lane: Float = 0f, var sprite: Int = 0, var scale: Float = 1f, var spin: Float = 0f, var phase: Float = 0f)
    private val mowerClippings = Array(18) { MowerClip() }
    private val mowerClipU0 = floatArrayOf(866f / 966f, 901f / 966f, 429f / 966f, 24f / 966f, 589f / 966f)
    private val mowerClipV0 = floatArrayOf(191f / 790f, 229f / 790f, 584f / 790f, 203f / 790f, 505f / 790f)
    private val mowerClipUW = floatArrayOf(22f / 966f, 29f / 966f, 30f / 966f, 22f / 966f, 27f / 966f)
    private val mowerClipVH = floatArrayOf(44f / 790f, 40f / 790f, 36f / 790f, 66f / 790f, 35f / 790f)
    private class MowerSmoke(var x: Float, var y: Float, var vx: Float, var vy: Float, var r: Float, var life: Float, var maxLife: Float, var kind: Int)
    private val mowerSmoke = ArrayList<MowerSmoke>()

    // Touch
    private var touchActive = false
    private var lastTouchX = 0f
    private var lastTouchY = 0f
    private var draggingRabbit: Rabbit? = null
    private var dragOffsetX = 0f
    private var dragOffsetY = 0f
    private var dragLastX = 0f
    private var dragLastTime = 0L

    // Reusable drawing objects (zero per-frame allocations)
    private val p = Paint(Paint.ANTI_ALIAS_FLAG)
    private val pBg = Paint(Paint.FILTER_BITMAP_FLAG)
    private val path = Path()
    private val rect = RectF()
    private val srcRect = Rect()
    private val dstRect = RectF()

    // Data classes
    private class Star(var x: Float, var y: Float, var r: Float, var phase: Float)
    private class Cloud(var x: Float, var y: Float, var scale: Float, var speed: Float, var alpha: Float)
    private class Flower(
        var x: Float, var groundY: Float, var stemH: Float, var kind: Int,
        var color: Int, var accent: Int, var phase: Float, var growth: Float,
        var swayVel: Float, var swayA: Float, var scale: Float
    )
    private class Tree(var x: Float, var baseY: Float, var scale: Float, var kind: Int, var phase: Float)
    private class Petal(
        var x: Float, var y: Float, var vx: Float, var vy: Float,
        var rot: Float, var spin: Float, var phase: Float, var size: Float,
        var color: Int, var kind: Int, var depth: Float
    )
    private class SettledPetal(var x: Float, var y: Float, var size: Float, var rot: Float, var color: Int, var alpha: Float, var life: Float)
    private class RainDrop(var x: Float, var y: Float, var len: Float, var speed: Float, var alpha: Float)
    private class DewDrop(var x: Float, var y: Float, var r: Float, var vy: Float, var falling: Boolean, var vineIdx: Int, var wait: Float)
    private class Vine(var x: Float, var len: Float, var swayPhase: Float, var nodes: Int, var budsColor: Int)
    private class DandelionSeed(var x: Float, var y: Float, var vx: Float, var vy: Float, var rot: Float, var phase: Float, var scale: Float)
    private class PollenDot(var x: Float, var y: Float, var r: Float, var phase: Float, var speed: Float, var alpha: Float)
    private class Firefly(var x: Float, var y: Float, var vx: Float, var vy: Float, var phase: Float, var r: Float)
    private class SoapBubble(var x: Float, var y: Float, var vx: Float, var vy: Float, var r: Float, var phase: Float, var life: Float, var maxLife: Float)
    private class Butterfly(
        var x: Float, var y: Float, var vx: Float, var vy: Float,
        var wingPhase: Float, var colorA: Int, var colorB: Int, var size: Float,
        var perchTimer: Float, var targetX: Float, var targetY: Float,
        var state: Int, // 0=fly, 1=perch, 2=flee
        var fleeTimer: Float
    )
    private class Bee(var x: Float, var y: Float, var targetX: Float, var targetY: Float, var phase: Float, var hoverTimer: Float, var dir: Float)
    private class Ladybug(var x: Float, var groundY: Float, var dir: Float, var speed: Float, var phase: Float, var flying: Boolean, var flyY: Float, var flyVy: Float, var flyTimer: Float)
    private class Bird(var x: Float, var y: Float, var vx: Float, var vy: Float, var wingPhase: Float, var color: Int, var bellyColor: Int, var size: Float, var chirpTimer: Float, var scattered: Boolean)
    private class Rabbit(
        var x: Float, var groundY: Float, var dir: Float, var coat: Int,
        var hopTimer: Float, var hopY: Float, var hopVy: Float, var vx: Float,
        var phase: Float, var state: Int, // 0=hop, 1=sniff, 2=groom, 3=drag
        var stateTimer: Float, var earWiggle: Float, var size: Float,
        var crouchTimer: Float = 0f, var recoverTimer: Float = 0f
    )
    private class Gardener(
        var x: Float, var groundY: Float, var dir: Float, var outfit: Int,
        var phase: Float, var actionTimer: Float, var mode: Int,
        var targetX: Float, var jumpY: Float, var jumpVy: Float, var happyTimer: Float,
        var size: Float, var state: Int, // 0=walk, 1=act, 2=picnic
        var walkSpeed: Float = 0.78f + Random.nextFloat() * 0.46f,
        var pauseTimer: Float = 0f,
        var lookTilt: Float = 0f
    )
    private class Frog(var x: Float, var y: Float, var homeX: Float, var homeY: Float, var jumpY: Float, var jumpVy: Float, var jumpTimer: Float, var croakTimer: Float, var blinkTimer: Float, var dir: Float, var padIdx: Int)
    private class Duck(
        var x: Float, var y: Float, var dir: Float, var speed: Float, var phase: Float,
        var isMother: Boolean, var wakeTimer: Float,
        var alive: Boolean = true, var vy: Float = 0f, var floorY: Float = 0f,
        var rot: Float = 0f, var rotV: Float = 0f, var landed: Boolean = false, var deadTimer: Float = 0f
    )
    private class Kite(var anchorX: Float, var anchorY: Float, var x: Float, var y: Float, var colorA: Int, var colorB: Int, var size: Float, var phase: Float)
    private class LilyPad(var x: Float, var y: Float, var r: Float, var rot: Float, var hasLotus: Boolean, var phase: Float)
    private class Ripple(var x: Float, var y: Float, var r: Float, var maxR: Float, var alpha: Float, var color: Int)
    private class Spark(var x: Float, var y: Float, var vx: Float, var vy: Float, var size: Float, var color: Int, var life: Float, var maxLife: Float)
    private class NotePop(var x: Float, var y: Float, var vy: Float, var text: String, var color: Int, var life: Float, var maxLife: Float, var size: Float)

    // Collections
    private val stars = ArrayList<Star>()
    private val clouds = ArrayList<Cloud>()
    private val flowers = ArrayList<Flower>()
    private val trees = ArrayList<Tree>()
    private val petals = ArrayList<Petal>()
    private val settledPetals = ArrayList<SettledPetal>()
    private val rainDrops = ArrayList<RainDrop>()
    private val dewDrops = ArrayList<DewDrop>()
    private val vines = ArrayList<Vine>()
    private val dandelions = ArrayList<DandelionSeed>()
    private val pollen = ArrayList<PollenDot>()
    private val fireflies = ArrayList<Firefly>()
    private val bubbles = ArrayList<SoapBubble>()
    private val butterflies = ArrayList<Butterfly>()
    private val bees = ArrayList<Bee>()
    private val ladybugs = ArrayList<Ladybug>()
    private val birds = ArrayList<Bird>()
    private val rabbits = ArrayList<Rabbit>()
    private val gardeners = ArrayList<Gardener>()
    private val frogs = ArrayList<Frog>()
    private val ducks = ArrayList<Duck>()
    private val kites = ArrayList<Kite>()
    private val lilyPads = ArrayList<LilyPad>()
    private val ripples = ArrayList<Ripple>()
    private val sparks = ArrayList<Spark>()
    private val notePops = ArrayList<NotePop>()

    private var birdSpawnTimer = 2.8f
    private var bubbleSpawnTimer = 1.6f
    private var duckRespawnTimer = 0f

    // Palettes
    private val sakuraColors = intArrayOf(
        Color.rgb(255, 200, 221), Color.rgb(255, 175, 204),
        Color.rgb(255, 229, 236), Color.rgb(249, 168, 212)
    )
    private val flowerPalettes = arrayOf(
        intArrayOf(Color.rgb(255, 117, 151), Color.rgb(255, 224, 102)), // pink tulip/daisy
        intArrayOf(Color.rgb(255, 214, 10), Color.rgb(244, 140, 6)),    // daffodil
        intArrayOf(Color.rgb(199, 125, 255), Color.rgb(255, 238, 153)), // lavender
        intArrayOf(Color.rgb(255, 255, 255), Color.rgb(255, 209, 102)), // daisy
        intArrayOf(Color.rgb(255, 92, 138), Color.rgb(255, 240, 243)),  // rose
        intArrayOf(Color.rgb(114, 239, 221), Color.rgb(255, 255, 255))  // forget-me-not
    )
    private val butterflyPalettes = arrayOf(
        intArrayOf(Color.rgb(255, 140, 66), Color.rgb(40, 24, 18)),    // monarch
        intArrayOf(Color.rgb(96, 200, 255), Color.rgb(30, 80, 180)),   // morpho
        intArrayOf(Color.rgb(255, 224, 102), Color.rgb(230, 150, 20)), // citron
        intArrayOf(Color.rgb(244, 114, 182), Color.rgb(131, 24, 67)),  // rose
        intArrayOf(Color.rgb(192, 132, 252), Color.rgb(88, 28, 135))   // violet
    )
    private val birdPalettes = arrayOf(
        intArrayOf(Color.rgb(86, 171, 245), Color.rgb(245, 248, 255)), // bluebird
        intArrayOf(Color.rgb(235, 94, 85), Color.rgb(255, 235, 220)),  // robin
        intArrayOf(Color.rgb(255, 209, 102), Color.rgb(255, 248, 220)),// goldfinch
        intArrayOf(Color.rgb(120, 130, 150), Color.rgb(255, 145, 77)), // swallow
        intArrayOf(Color.rgb(244, 143, 177), Color.rgb(255, 240, 245)) // rose finch
    )
    private val rabbitCoats = arrayOf(
        intArrayOf(Color.rgb(248, 246, 242), Color.rgb(244, 180, 196)), // white
        intArrayOf(Color.rgb(196, 150, 108), Color.rgb(232, 190, 165)), // caramel
        intArrayOf(Color.rgb(168, 174, 182), Color.rgb(220, 180, 190)), // grey
        intArrayOf(Color.rgb(118, 86, 66), Color.rgb(212, 160, 142))    // cocoa
    )
    private val gardenerOutfits = arrayOf(
        intArrayOf(Color.rgb(92, 158, 104), Color.rgb(232, 198, 128)),
        intArrayOf(Color.rgb(92, 132, 196), Color.rgb(240, 178, 130)),
        intArrayOf(Color.rgb(218, 118, 142), Color.rgb(246, 212, 144)),
        intArrayOf(Color.rgb(230, 162, 76), Color.rgb(224, 196, 150))
    )

    fun setBgImage(bmp: Bitmap?) {
        bgBmp = bmp
    }

    private var spRabbitBmp: Bitmap? = null
    private var spFrogBmp: Bitmap? = null
    private var spDuckMomBmp: Bitmap? = null
    private var spDucklingBmp: Bitmap? = null
    private var spGardenerManBmp: Bitmap? = null
    private var spGardenerWomanBmp: Bitmap? = null
    private var spBirdBlueBmp: Bitmap? = null
    private var spBirdRobinBmp: Bitmap? = null

    fun setMowerSprites(body: Bitmap?, wheelRear: Bitmap?, wheelFront: Bitmap?, grassSpray: Bitmap? = null) {
        mowerBodyBmp = body
        mowerWheelRearBmp = wheelRear
        mowerWheelFrontBmp = wheelFront
        mowerGrassSprayBmp = grassSpray
    }

    fun setSpringSprites(
        rabbit: Bitmap?, frog: Bitmap?, duckMom: Bitmap?, duckling: Bitmap?,
        gardenerMan: Bitmap?, gardenerWoman: Bitmap?, birdBlue: Bitmap?, birdRobin: Bitmap?
    ) {
        spRabbitBmp = rabbit
        spFrogBmp = frog
        spDuckMomBmp = duckMom
        spDucklingBmp = duckling
        spGardenerManBmp = gardenerMan
        spGardenerWomanBmp = gardenerWoman
        spBirdBlueBmp = birdBlue
        spBirdRobinBmp = birdRobin
    }

    fun setBatterySaver(active: Boolean) {
        batterySaver = active
    }

    fun setDeviceTilt(raw: Float) {
        tiltRaw = raw.coerceIn(-1f, 1f)
    }

    fun resize(width: Int, height: Int) {
        if (width <= 0 || height <= 0) return
        w = width
        h = height
        d = (min(width, height) / 420f).coerceIn(1f, 2.2f)
        skyTopCached = 0
        grassTopCached = 0
        rebuildScene()
    }

    fun loadSettings(sp: SharedPreferences) {
        val prevScene = sceneIdx
        val prevVines = vinesOn
        val prevVineStyle = vineStyle

        sceneIdx = sp.getInt("spring_scene", 0).coerceIn(0, 5)
        cycleOn = sp.getBoolean("cycle_on", true)
        nightOn = sp.getBoolean("spring_night_on", false)
        realtimeOn = sp.getBoolean("spring_realtime_on", false)
        simHour = sp.getInt("sim_hour", 0).coerceIn(0, 24)
        sunbeamsOn = sp.getBoolean("spring_sunbeams_on", true)
        cloudsOn = sp.getBoolean("spring_clouds_on", true)
        rainbowOn = sp.getBoolean("spring_rainbow_on", true)
        rainOn = sp.getBoolean("spring_rain_on", false)
        rainIntensity = sp.getInt("spring_rain_intensity", 40).coerceIn(0, 100).toFloat()
        windSetting = sp.getInt("spring_wind", 35).coerceIn(0, 100).toFloat()
        pollenOn = sp.getBoolean("spring_pollen_on", true)

        rabbitsOn = sp.getBoolean("spring_rabbits_on", true)
        rabbitCount = sp.getInt("spring_rabbit_count", 1).coerceIn(1, 5)
        rabbitStyle = sp.getInt("spring_rabbit_style", 0).coerceIn(0, 4)
        gardenersOn = sp.getBoolean("spring_gardeners_on", true)
        gardenerMode = sp.getInt("spring_gardener_mode", 4).coerceIn(0, 4)
        gardenerCount = sp.getInt("spring_gardener_count", 1).coerceIn(1, 3)
        mowerOn = sp.getBoolean("spring_mower_on", true)
        mowerSpeed = sp.getInt("spring_mower_speed", 38).coerceIn(0, 100).toFloat()
        grassGrowth = sp.getInt("spring_grass_growth", 45).coerceIn(0, 100).toFloat()
        butterfliesOn = sp.getBoolean("spring_butterflies_on", true)
        butterflyCount = sp.getInt("spring_butterfly_count", 4).coerceIn(2, 16)
        beesOn = sp.getBoolean("spring_bees_on", true)
        beeCount = sp.getInt("spring_bee_count", 2).coerceIn(1, 10)
        ladybugsOn = sp.getBoolean("spring_ladybugs_on", true)
        birdsOn = sp.getBoolean("spring_birds_on", true)
        birdFreq = sp.getInt("spring_bird_freq", 0).coerceIn(0, 2)
        ducksOn = sp.getBoolean("spring_ducks_on", true)
        frogsOn = sp.getBoolean("spring_frogs_on", true)
        kitesOn = sp.getBoolean("spring_kites_on", false)

        petalsOn = sp.getBoolean("spring_petals_on", true)
        petalStyle = sp.getInt("spring_petal_style", 0).coerceIn(0, 4)
        petalDensity = sp.getInt("spring_petal_density", 28).coerceIn(0, 100).toFloat()
        petalSize = sp.getInt("spring_petal_size", 44).coerceIn(0, 100).toFloat()
        petalAccum = sp.getBoolean("spring_petal_accum", true)
        dandelionsOn = sp.getBoolean("spring_dandelions_on", false)
        vinesOn = sp.getBoolean("spring_vines_on", true)
        vineStyle = sp.getInt("spring_vine_style", 0).coerceIn(0, 2)
        dewOn = sp.getBoolean("spring_dew_on", true)
        flowersInteractive = sp.getBoolean("spring_flowers_interactive", true)
        bubblesOn = sp.getBoolean("spring_bubbles_on", false)

        tiltSnow = sp.getBoolean("tilt_snow", true)
        tiltSens = sp.getInt("tilt_sens", 60).coerceIn(0, 100).toFloat()
        simTilt = sp.getInt("sim_tilt", 0).coerceIn(-100, 100).toFloat()
        dimAlpha = sp.getInt("dim", 30).coerceIn(0, 80) / 100f

        // Action triggers
        val cg = sp.getLong("call_spring_gardeners", 0L)
        if (seenGardenersCall == -1L) seenGardenersCall = cg
        else if (cg != seenGardenersCall) {
            seenGardenersCall = cg
            triggerGardeners()
        }
        val cb = sp.getLong("call_spring_butterflies", 0L)
        if (seenButterfliesCall == -1L) seenButterfliesCall = cb
        else if (cb != seenButterfliesCall) {
            seenButterfliesCall = cb
            triggerButterflyBurst()
        }
        val cbd = sp.getLong("call_spring_birds", 0L)
        if (seenBirdsCall == -1L) seenBirdsCall = cbd
        else if (cbd != seenBirdsCall) {
            seenBirdsCall = cbd
            triggerBirdFlock()
        }
        val cgu = sp.getLong("call_spring_gust", 0L)
        if (seenGustCall == -1L) seenGustCall = cgu
        else if (cgu != seenGustCall) {
            seenGustCall = cgu
            triggerPetalGust()
        }
        val cmw = sp.getLong("call_spring_mower", 0L)
        if (seenMowerCall == -1L) seenMowerCall = cmw
        else if (cmw != seenMowerCall) {
            seenMowerCall = cmw
            triggerLawnMower()
        }

        if (w > 0 && h > 0) {
            if (prevScene != sceneIdx || flowers.isEmpty()) {
                rebuildScene()
            } else {
                if (prevVines != vinesOn || prevVineStyle != vineStyle) buildVines()
                syncEntityCounts()
            }
            updateTime()
        }
    }

    fun triggerGardeners() {
        for (g in gardeners) {
            g.jumpVy = -190f * d
            g.happyTimer = 2.4f
            g.state = 1
            g.actionTimer = 0.2f
            notePops.add(NotePop(g.x, g.groundY - 46f * d * g.size, -34f * d, "♥", Color.rgb(255, 117, 151), 0f, 1.3f, 16f * d))
        }
    }

    fun triggerLawnMower() {
        if (w == 0 || mowerActive) return
        mowerDir = if (Random.nextFloat() < 0.5f) 1f else -1f
        mowerX = if (mowerDir > 0f) -125f * d else w + 125f * d
        mowerSpeedCurr = 0f
        mowerActive = true
        mowerCooldown = 18f
        mowerSuspY = 0f
        mowerSuspVy = 0f
        mowerSeatY = 0f
        mowerSeatVy = 0f
        mowerSprayAlpha = 0f
        mowerSprayPhase = 0f
        mowerBasketFill = 0.25f
        mowerClipSpawnAcc = 0f
        for (cl in mowerClippings) cl.p = -1f
        val initSlope = kotlin.math.atan2(
            (groundYAt(mowerX + 28f * d) - groundYAt(mowerX - 28f * d)).toDouble(),
            (56f * d).toDouble()
        ).toFloat()
        mowerSmoothSlope = initSlope
        mowerPrevSlope = initSlope
    }

    fun triggerButterflyBurst() {
        if (w == 0) return
        val cx = w * 0.5f
        val cy = h * 0.55f
        val count = if (batterySaver) 6 else 12
        for (i in 0 until count) {
            val ang = Random.nextFloat() * PI.toFloat() * 2f
            val spd = (75f + Random.nextFloat() * 95f) * d
            val pal = butterflyPalettes[Random.nextInt(butterflyPalettes.size)]
            butterflies.add(
                Butterfly(
                    cx + (Random.nextFloat() - 0.5f) * 60f * d,
                    cy + (Random.nextFloat() - 0.5f) * 40f * d,
                    cos(ang) * spd, sin(ang) * spd - 40f * d,
                    Random.nextFloat() * 10f, pal[0], pal[1],
                    0.85f + Random.nextFloat() * 0.5f,
                    0f, Random.nextFloat() * w, h * (0.25f + Random.nextFloat() * 0.45f),
                    2, 1.6f + Random.nextFloat() * 1.4f
                )
            )
        }
        while (butterflies.size > 26) butterflies.removeAt(0)
    }

    fun triggerBirdFlock() {
        if (w == 0) return
        val fromLeft = Random.nextBoolean()
        val startX = if (fromLeft) -40f * d else w + 40f * d
        val baseY = h * (0.14f + Random.nextFloat() * 0.24f)
        val count = if (batterySaver) 4 else 7
        for (i in 0 until count) {
            val pal = birdPalettes[Random.nextInt(birdPalettes.size)]
            birds.add(
                Bird(
                    startX + (if (fromLeft) -1f else 1f) * i * 32f * d,
                    baseY + (Random.nextFloat() - 0.5f) * 54f * d,
                    (if (fromLeft) 1f else -1f) * (75f + Random.nextFloat() * 35f) * d,
                    (Random.nextFloat() - 0.5f) * 14f * d,
                    Random.nextFloat() * 10f, pal[0], pal[1],
                    0.8f + Random.nextFloat() * 0.4f,
                    0.4f + Random.nextFloat() * 1.2f, false
                )
            )
        }
    }

    fun triggerPetalGust() {
        gustBoost = 1.8f
        if (w == 0) return
        val count = if (batterySaver) 24 else 52
        for (i in 0 until count) {
            spawnPetal(Random.nextFloat() * w, -10f - Random.nextFloat() * h * 0.3f, true)
        }
        for (b in butterflies) {
            if (b.state == 1) {
                b.state = 2
                b.fleeTimer = 1.8f
                b.vy = -65f * d
            }
        }
    }

    private fun groundYAt(x: Float): Float {
        val nx = (x / max(1f, w.toFloat())).coerceIn(0f, 1f)
        val base = h * 0.805f
        return when (sceneIdx) {
            0 -> base + sin(nx * PI.toFloat() * 1.4f + 0.4f) * 18f * d
            1 -> base - sin(nx * PI.toFloat()) * 28f * d + sin(nx * PI.toFloat() * 3f) * 8f * d
            2 -> h * 0.785f + sin(nx * PI.toFloat() * 2f + 0.6f) * 14f * d
            3 -> base + cos(nx * PI.toFloat() * 1.8f) * 16f * d
            4 -> h * 0.77f + sin(nx * PI.toFloat() * 1.2f) * 10f * d
            else -> base - sin(nx * PI.toFloat() * 1.15f) * 34f * d
        }
    }

    private fun waterY(): Float = h * 0.845f

    private fun hasWater(): Boolean = sceneIdx == 2 || sceneIdx == 4

    private fun rebuildScene() {
        if (w == 0 || h == 0) return
        stars.clear()
        for (i in 0 until 38) {
            stars.add(Star(Random.nextFloat() * w, Random.nextFloat() * h * 0.52f, (0.7f + Random.nextFloat() * 1.2f) * d, Random.nextFloat() * 6.28f))
        }
        clouds.clear()
        for (i in 0 until 3) {
            clouds.add(Cloud(Random.nextFloat() * w, h * (0.09f + Random.nextFloat() * 0.2f), 0.72f + Random.nextFloat() * 0.72f, (7f + Random.nextFloat() * 11f) * d, 0.38f + Random.nextFloat() * 0.18f))
        }
        trees.clear()
        val treeCount = when (sceneIdx) {
            0 -> 3; 1 -> 1; 2 -> 2; 3 -> 3; 4 -> 2; else -> 2
        }
        for (i in 0 until treeCount) {
            val tx = w * (0.1f + (i.toFloat() / max(1, treeCount - 1)) * 0.8f) + (Random.nextFloat() - 0.5f) * w * 0.06f
            val ty = groundYAt(tx) + 6f * d
            trees.add(Tree(tx, ty, 0.74f + Random.nextFloat() * 0.34f, sceneIdx, Random.nextFloat() * 6.28f))
        }
        flowers.clear()
        val fCount = if (batterySaver) 10 else 15
        for (i in 0 until fCount) {
            val fx = Random.nextFloat() * w
            val gy = groundYAt(fx) + Random.nextFloat() * (if (hasWater()) 14f else 44f) * d
            spawnFlowerAt(fx, min(h - 10f * d, gy), true)
        }
        lilyPads.clear()
        if (hasWater()) {
            val padCount = if (sceneIdx == 4) 4 else 2
            for (i in 0 until padCount) {
                val px = w * (0.16f + i * (0.68f / max(1, padCount - 1))) + (Random.nextFloat() - 0.5f) * 24f * d
                val py = waterY() + 18f * d + Random.nextFloat() * max(18f * d, h * 0.07f)
                lilyPads.add(LilyPad(px, py, (15f + Random.nextFloat() * 10f) * d, Random.nextFloat() * 6.28f, i % 2 == 0, Random.nextFloat() * 6.28f))
            }
        }
        kites.clear()
        kites.add(Kite(w * 0.24f, groundYAt(w * 0.24f), w * 0.28f, h * 0.24f, Color.rgb(255, 117, 151), Color.rgb(255, 224, 102), 1f, 0f))
        kites.add(Kite(w * 0.76f, groundYAt(w * 0.76f), w * 0.72f, h * 0.30f, Color.rgb(96, 200, 255), Color.rgb(255, 255, 255), 0.84f, 1.8f))

        settledPetals.clear()
        fireflies.clear()
        for (i in 0 until 12) {
            fireflies.add(Firefly(Random.nextFloat() * w, h * (0.45f + Random.nextFloat() * 0.42f), (Random.nextFloat() - 0.5f) * 16f * d, (Random.nextFloat() - 0.5f) * 10f * d, Random.nextFloat() * 6.28f, (1.7f + Random.nextFloat() * 1.4f) * d))
        }
        pollen.clear()
        for (i in 0 until 14) {
            pollen.add(PollenDot(Random.nextFloat() * w, Random.nextFloat() * h, (1.1f + Random.nextFloat() * 1.6f) * d, Random.nextFloat() * 6.28f, (10f + Random.nextFloat() * 15f) * d, 0.22f + Random.nextFloat() * 0.34f))
        }
        dandelions.clear()
        for (i in 0 until 6) {
            dandelions.add(DandelionSeed(Random.nextFloat() * w, Random.nextFloat() * h * 0.78f, (11f + Random.nextFloat() * 16f) * d, (-5f + Random.nextFloat() * 12f) * d, Random.nextFloat() * 6.28f, Random.nextFloat() * 6.28f, 0.85f + Random.nextFloat() * 0.4f))
        }

        buildVines()
        syncEntityCounts()
    }

    private fun buildVines() {
        vines.clear()
        dewDrops.clear()
        if (!vinesOn || w == 0) return
        val count = max(3, (w / (140f * d)).toInt())
        val budColors = when (vineStyle) {
            0 -> intArrayOf(Color.rgb(255, 190, 214), Color.rgb(255, 224, 236))
            1 -> intArrayOf(Color.rgb(192, 132, 252), Color.rgb(221, 180, 255))
            else -> intArrayOf(Color.rgb(112, 196, 118), Color.rgb(156, 222, 146))
        }
        for (i in 0 until count) {
            val vx = (i + 0.35f + Random.nextFloat() * 0.3f) * (w.toFloat() / count)
            val len = (34f + Random.nextFloat() * 58f) * d
            vines.add(Vine(vx, len, Random.nextFloat() * 6.28f, 3 + Random.nextInt(3), budColors[i % budColors.size]))
            if (dewOn && i % 2 == 0) {
                dewDrops.add(DewDrop(vx, len * 0.9f, (2.1f + Random.nextFloat() * 1.2f) * d, 0f, false, i, 1.5f + Random.nextFloat() * 3.5f))
            }
        }
    }

    private fun spawnFlowerAt(x: Float, y: Float, grown: Boolean) {
        val pal = flowerPalettes[Random.nextInt(flowerPalettes.size)]
        flowers.add(
            Flower(
                x, y, (18f + Random.nextFloat() * 24f) * d, Random.nextInt(3),
                pal[0], pal[1], Random.nextFloat() * 6.28f,
                if (grown) 1f else 0.05f, 0f, 0f, 0.78f + Random.nextFloat() * 0.45f
            )
        )
        while (flowers.size > 26) flowers.removeAt(0)
    }

    private fun pickPetalColor(): Int {
        return when (petalStyle) {
            0 -> sakuraColors[Random.nextInt(sakuraColors.size)]
            1 -> Color.rgb(255, 250 - Random.nextInt(25), 240 - Random.nextInt(20))
            2 -> intArrayOf(Color.rgb(255, 117, 151), Color.rgb(255, 214, 10), Color.rgb(199, 125, 255))[Random.nextInt(3)]
            3 -> Color.rgb(168 + Random.nextInt(40), 214 + Random.nextInt(25), 140)
            else -> intArrayOf(Color.rgb(255, 192, 214), Color.rgb(255, 240, 175), Color.rgb(212, 180, 255), Color.rgb(255, 255, 255))[Random.nextInt(4)]
        }
    }

    private fun spawnPetal(x: Float, y: Float, gust: Boolean) {
        val depth = 0.45f + Random.nextFloat() * 0.65f
        val sizeScale = 0.55f + (petalSize / 100f) * 0.9f
        petals.add(
            Petal(
                x, y,
                wind * (0.4f + depth * 0.5f) + (if (gust) 40f * d else 0f),
                (22f + Random.nextFloat() * 32f) * d * depth,
                Random.nextFloat() * 6.28f,
                (Random.nextFloat() - 0.5f) * 3.4f,
                Random.nextFloat() * 6.28f,
                (4.2f + Random.nextFloat() * 3.2f) * d * sizeScale * (0.7f + depth * 0.4f),
                pickPetalColor(),
                if (petalStyle == 4) Random.nextInt(3) else petalStyle,
                depth
            )
        )
    }

    private fun syncEntityCounts() {
        if (w == 0) return
        // Rabbits
        val targetRabbits = if (rabbitsOn) rabbitCount else 0
        while (rabbits.size < targetRabbits) {
            val rx = w * (0.14f + Random.nextFloat() * 0.72f)
            val coat = if (rabbitStyle == 4) Random.nextInt(4) else rabbitStyle.coerceIn(0, 3)
            rabbits.add(Rabbit(rx, groundYAt(rx) + (10f + Random.nextFloat() * 20f) * d, if (Random.nextBoolean()) 1f else -1f, coat, 0.6f + Random.nextFloat() * 1.4f, 0f, 0f, 0f, Random.nextFloat() * 6.28f, 0, 1.5f + Random.nextFloat() * 2f, 0f, 0.88f + Random.nextFloat() * 0.24f))
        }
        while (rabbits.size > targetRabbits) {
            if (draggingRabbit === rabbits.last()) draggingRabbit = null
            rabbits.removeAt(rabbits.lastIndex)
        }
        for (i in rabbits.indices) {
            rabbits[i].coat = if (rabbitStyle == 4) i % 4 else rabbitStyle.coerceIn(0, 3)
        }

        // Gardeners
        val targetGardeners = if (gardenersOn) gardenerCount else 0
        while (gardeners.size < targetGardeners) {
            val gx = w * (0.18f + Random.nextFloat() * 0.64f)
            val m = if (gardenerMode == 4) Random.nextInt(4) else gardenerMode.coerceIn(0, 3)
            gardeners.add(Gardener(gx, groundYAt(gx) + 12f * d, if (Random.nextBoolean()) 1f else -1f, gardeners.size % 4, Random.nextFloat() * 6.28f, 1f + Random.nextFloat() * 1.5f, m, gx + 60f * d, 0f, 0f, 0f, 0.94f + Random.nextFloat() * 0.14f, 0))
        }
        while (gardeners.size > targetGardeners) gardeners.removeAt(gardeners.lastIndex)
        for (i in gardeners.indices) {
            gardeners[i].mode = if (gardenerMode == 4) i % 4 else gardenerMode.coerceIn(0, 3)
        }

        // Butterflies
        val targetB = if (butterfliesOn) (if (batterySaver) max(2, butterflyCount / 2) else butterflyCount) else 0
        while (butterflies.size < targetB) {
            val pal = butterflyPalettes[Random.nextInt(butterflyPalettes.size)]
            butterflies.add(Butterfly(Random.nextFloat() * w, h * (0.28f + Random.nextFloat() * 0.45f), (Random.nextFloat() - 0.5f) * 50f * d, (Random.nextFloat() - 0.5f) * 30f * d, Random.nextFloat() * 10f, pal[0], pal[1], 0.8f + Random.nextFloat() * 0.5f, 0f, Random.nextFloat() * w, h * 0.6f, 0, 0f))
        }
        if (butterflies.size > targetB + 4) butterflies.subList(targetB, butterflies.size).clear()

        // Bees
        val targetBees = if (beesOn) (if (batterySaver) max(1, beeCount / 2) else beeCount) else 0
        while (bees.size < targetBees) {
            bees.add(Bee(Random.nextFloat() * w, h * (0.45f + Random.nextFloat() * 0.35f), Random.nextFloat() * w, h * 0.72f, Random.nextFloat() * 6.28f, 0f, 1f))
        }
        while (bees.size > targetBees) bees.removeAt(bees.lastIndex)

        // Ladybugs
        val targetLadybugs = if (ladybugsOn) 3 else 0
        while (ladybugs.size < targetLadybugs) {
            val lx = w * (0.1f + Random.nextFloat() * 0.8f)
            ladybugs.add(Ladybug(lx, groundYAt(lx) + (18f + Random.nextFloat() * 26f) * d, if (Random.nextBoolean()) 1f else -1f, (12f + Random.nextFloat() * 10f) * d, Random.nextFloat() * 6.28f, false, 0f, 0f, 0f))
        }
        while (ladybugs.size > targetLadybugs) ladybugs.removeAt(ladybugs.lastIndex)

        // Frogs
        val targetFrogs = if (frogsOn && hasWater() && lilyPads.isNotEmpty()) min(3, lilyPads.size) else 0
        while (frogs.size < targetFrogs) {
            val idx = frogs.size % lilyPads.size
            val pad = lilyPads[idx]
            frogs.add(Frog(pad.x, pad.y, pad.x, pad.y, 0f, 0f, 2f + Random.nextFloat() * 3f, 1.5f + Random.nextFloat() * 3f, 1.5f + Random.nextFloat() * 2.5f, if (Random.nextBoolean()) 1f else -1f, idx))
        }
        while (frogs.size > targetFrogs) frogs.removeAt(frogs.lastIndex)

        // Ducks (preserve dying/falling ducks; respawn only when empty & cooldown expired)
        if (!ducksOn || !hasWater()) {
            ducks.clear()
            duckRespawnTimer = 0f
        } else if (ducks.isEmpty() && duckRespawnTimer <= 0f) {
            val baseX = w * 0.25f
            val wy = waterY() + 26f * d
            for (i in 0 until 4) {
                ducks.add(Duck(baseX - i * 20f * d, wy + (if (i == 0) 0f else (Random.nextFloat() - 0.5f) * 6f * d), 1f, 22f * d, i * 1.1f, i == 0, 0.3f * i))
            }
        }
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
            12f
        }

        val hr = hourNow
        // Smooth day/dusk/night interpolation
        when {
            hr < 5f || hr >= 21.5f -> {
                skyTop = Color.rgb(18, 28, 62); skyBot = Color.rgb(52, 60, 108)
                nightF = 1f; duskF = 0f
            }
            hr < 7.5f -> {
                val q = (hr - 5f) / 2.5f
                skyTop = lerpColor(Color.rgb(18, 28, 62), Color.rgb(138, 198, 245), q)
                skyBot = lerpColor(Color.rgb(52, 60, 108), Color.rgb(255, 206, 188), q)
                nightF = 1f - q; duskF = sin(q * PI.toFloat())
            }
            hr < 17f -> {
                skyTop = Color.rgb(112, 186, 245); skyBot = Color.rgb(238, 246, 255)
                nightF = 0f; duskF = 0f
            }
            hr < 19.5f -> {
                val q = (hr - 17f) / 2.5f
                skyTop = lerpColor(Color.rgb(112, 186, 245), Color.rgb(88, 66, 134), q)
                skyBot = lerpColor(Color.rgb(238, 246, 255), Color.rgb(255, 168, 134), q)
                nightF = q * 0.45f; duskF = sin(q * PI.toFloat())
            }
            else -> {
                val q = (hr - 19.5f) / 2f
                skyTop = lerpColor(Color.rgb(88, 66, 134), Color.rgb(18, 28, 62), q)
                skyBot = lerpColor(Color.rgb(255, 168, 134), Color.rgb(52, 60, 108), q)
                nightF = 0.45f + q * 0.55f; duskF = (1f - q) * 0.4f
            }
        }
    }

    private fun lerpColor(a: Int, b: Int, q: Float): Int {
        val k = q.coerceIn(0f, 1f)
        val r = (Color.red(a) + (Color.red(b) - Color.red(a)) * k).toInt()
        val g = (Color.green(a) + (Color.green(b) - Color.green(a)) * k).toInt()
        val bl = (Color.blue(a) + (Color.blue(b) - Color.blue(a)) * k).toInt()
        return Color.rgb(r, g, bl)
    }

    // ==================== TOUCH ====================

    fun pointerDown(x: Float, y: Float) {
        touchActive = true
        lastTouchX = x
        lastTouchY = y

        // 0. Tap duck or duckling -> feather burst, flip upside down, fall to ground, vanish 2s later
        if (ducksOn && hasWater()) {
            for (i in ducks.indices.reversed()) {
                val dk = ducks[i]
                if (!dk.alive) continue
                val ds = if (dk.isMother) d * 0.98f else d * 0.58f
                val bob = sin(dk.phase) * 1.8f * d
                val hitR = (if (dk.isMother) 26f else 19f) * ds
                if (hypot(x - dk.x, y - (dk.y + bob - 8f * ds)) < hitR) {
                    dk.alive = false
                    dk.vy = -95f * d
                    dk.rot = 0f
                    dk.rotV = (if (dk.dir >= 0f) 1f else -1f) * 485f
                    dk.floorY = min(h - 14f * d, max(dk.y + 30f * d, groundYAt(dk.x) - 2f * d))
                    dk.landed = false
                    dk.deadTimer = 0f
                    spawnSparks(dk.x, dk.y + bob - 10f * ds, if (dk.isMother) Color.rgb(245, 245, 244) else Color.rgb(254, 240, 138), if (dk.isMother) 12 else 9)
                    spawnSparks(dk.x, dk.y + bob - 8f * ds, if (dk.isMother) Color.rgb(123, 94, 66) else Color.rgb(250, 204, 21), 7)
                    ripples.add(Ripple(dk.x, dk.y + bob + 2f * ds, 3f * d, 26f * d, 0.72f, Color.rgb(240, 252, 255)))
                    if (ducks.none { it.alive }) {
                        duckRespawnTimer = 5.5f
                    }
                    return
                }
            }
        }

        // 1. Grab rabbit
        if (rabbitsOn) {
            for (i in rabbits.indices.reversed()) {
                val rb = rabbits[i]
                val ry = rb.groundY - rb.hopY
                if (abs(x - rb.x) < 28f * d * rb.size && y <= ry + 14f * d && y >= ry - 48f * d * rb.size) {
                    draggingRabbit = rb
                    rb.state = 3
                    dragOffsetX = rb.x - x
                    dragOffsetY = ry - y
                    dragLastX = x
                    dragLastTime = System.currentTimeMillis()
                    rb.earWiggle = 1f
                    return
                }
            }
        }

        // 2. Pop soap bubble
        for (i in bubbles.indices.reversed()) {
            val b = bubbles[i]
            if (hypot(x - b.x, y - b.y) < b.r + 14f * d) {
                spawnSparks(b.x, b.y, Color.rgb(220, 245, 255), 8)
                bubbles.removeAt(i)
                return
            }
        }

        // 3. Tap butterfly to scatter
        for (b in butterflies) {
            if (hypot(x - b.x, y - b.y) < 28f * d) {
                b.state = 2
                b.fleeTimer = 1.6f
                val ang = atan2(b.y - y, b.x - x)
                b.vx = cos(ang) * 145f * d
                b.vy = sin(ang) * 145f * d - 45f * d
                spawnSparks(b.x, b.y, b.colorA, 5)
                return
            }
        }

        // 4. Tap bird to scatter
        for (bd in birds) {
            if (hypot(x - bd.x, y - bd.y) < 30f * d) {
                bd.scattered = true
                bd.vy = -85f * d
                bd.vx *= 1.6f
                notePops.add(NotePop(bd.x, bd.y - 12f * d, -28f * d, "♪", Color.rgb(255, 240, 175), 0f, 1.1f, 16f * d))
                spawnSparks(bd.x, bd.y, bd.color, 6)
                return
            }
        }

        // 5. Tap gardener to hop + hearts
        for (g in gardeners) {
            if (abs(x - g.x) < 26f * d * g.size && y <= g.groundY + 12f * d && y >= g.groundY - 62f * d * g.size) {
                g.jumpVy = -195f * d
                g.happyTimer = 2.2f
                notePops.add(NotePop(g.x, g.groundY - 52f * d * g.size, -34f * d, "♥", Color.rgb(255, 117, 151), 0f, 1.2f, 16f * d))
                return
            }
        }

        // 6. Tap ladybug to fly
        for (lb in ladybugs) {
            if (!lb.flying && hypot(x - lb.x, y - lb.groundY) < 26f * d) {
                lb.flying = true
                lb.flyY = 0f
                lb.flyVy = -110f * d
                lb.flyTimer = 1.6f
                return
            }
        }

        // 7. Tap frog to jump
        for (fr in frogs) {
            if (hypot(x - fr.x, y - (fr.y - fr.jumpY)) < 26f * d) {
                fr.jumpVy = -170f * d
                ripples.add(Ripple(fr.x, fr.y, 4f * d, 34f * d, 0.7f, Color.rgb(220, 248, 255)))
                notePops.add(NotePop(fr.x, fr.y - 26f * d, -26f * d, "♫", Color.rgb(168, 245, 196), 0f, 1f, 14f * d))
                return
            }
        }

        // 8. Water ripple or plant flower on grass
        if (hasWater() && y >= waterY() - 6f * d) {
            ripples.add(Ripple(x, y, 4f * d, 44f * d, 0.75f, Color.rgb(225, 250, 255)))
            return
        }
        val gy = groundYAt(x)
        if (flowersInteractive && y >= gy - 12f * d) {
            spawnFlowerAt(x, y.coerceIn(gy, h - 10f * d), false)
            spawnSparks(x, y, Color.rgb(255, 224, 130), 6)
            return
        }

        // 9. Sky tap: puff of petals + scatter dandelion seeds
        for (i in 0 until 8) {
            spawnPetal(x + (Random.nextFloat() - 0.5f) * 20f * d, y + (Random.nextFloat() - 0.5f) * 20f * d, true)
        }
        for (ds in dandelions) {
            val dx = ds.x - x
            val dy = ds.y - y
            val dist = hypot(dx, dy)
            if (dist < 140f * d && dist > 1f) {
                ds.vx += (dx / dist) * 95f * d
                ds.vy += (dy / dist) * 65f * d - 20f * d
            }
        }
    }

    fun pointerMove(x: Float, y: Float) {
        if (!touchActive) return
        val dx = x - lastTouchX
        lastTouchX = x
        lastTouchY = y

        val rb = draggingRabbit
        if (rb != null) {
            val now = System.currentTimeMillis()
            val dtMs = max(16L, now - dragLastTime)
            rb.vx = ((x - dragLastX) / (dtMs / 1000f)).coerceIn(-260f * d, 260f * d)
            dragLastX = x
            dragLastTime = now
            rb.x = (x + dragOffsetX).coerceIn(22f * d, w - 22f * d)
            val newY = (y + dragOffsetY).coerceIn(48f * d, rb.groundY)
            rb.hopY = max(0f, rb.groundY - newY)
            rb.dir = if (dx >= 0f) 1f else -1f
            rb.earWiggle = min(1.5f, rb.earWiggle + abs(dx) * 0.02f)
            return
        }

        // Gentle wind push on dandelions and petals while swiping
        for (ds in dandelions) {
            if (hypot(x - ds.x, y - ds.y) < 85f * d) {
                ds.vx += dx * 2.2f
            }
        }
        for (f in flowers) {
            if (abs(x - f.x) < 42f * d && abs(y - (f.groundY - f.stemH * 0.6f)) < 48f * d) {
                f.swayVel += (dx * 0.04f).coerceIn(-4f, 4f)
            }
        }
    }

    fun pointerUp() {
        touchActive = false
        val rb = draggingRabbit
        if (rb != null) {
            draggingRabbit = null
            rb.state = 0
            rb.hopVy = 0f
            rb.hopTimer = 0.8f
        }
    }

    private fun spawnSparks(x: Float, y: Float, color: Int, count: Int) {
        for (i in 0 until count) {
            val ang = Random.nextFloat() * 6.283f
            val spd = (28f + Random.nextFloat() * 68f) * d
            sparks.add(Spark(x, y, cos(ang) * spd, sin(ang) * spd - 16f * d, (2f + Random.nextFloat() * 2.5f) * d, color, 0f, 0.45f + Random.nextFloat() * 0.35f))
        }
        while (sparks.size > 90) sparks.removeAt(0)
    }

    // ==================== UPDATE ====================

    fun step(dt: Float) {
        if (w == 0 || h == 0) return
        t += dt
        timeCheck += dt
        if (timeCheck >= 0.8f) {
            timeCheck = 0f
            updateTime()
        }

        // Smooth tilt & wind
        val rawT = if (tiltSnow) (if (simTilt != 0f) simTilt / 100f else tiltRaw) * (tiltSens / 100f) else 0f
        tilt += (rawT - tilt) * min(1f, dt * 4f)
        windTimer -= dt
        if (windTimer <= 0f) {
            windTimer = 2.5f + Random.nextFloat() * 3.5f
            val amp = 10f + windSetting * 0.55f
            windTarget = ((Random.nextFloat() * 2f - 1f) * amp * 0.6f + amp * 0.35f) * d
        }
        gustBoost = max(0f, gustBoost - dt * 0.7f)
        wind += ((windTarget + tilt * 68f * d + gustBoost * 85f * d) - wind) * min(1f, dt * 2.2f)

        // Clouds
        if (cloudsOn) {
            for (cl in clouds) {
                cl.x += (cl.speed + wind * 0.16f) * dt
                if (cl.x > w + 140f * d * cl.scale) {
                    cl.x = -140f * d * cl.scale
                    cl.y = h * (0.08f + Random.nextFloat() * 0.22f)
                } else if (cl.x < -160f * d * cl.scale) {
                    cl.x = w + 130f * d * cl.scale
                }
            }
        }

        // Rain
        val targetRain = if (rainOn) (15 + (rainIntensity * 0.9f).toInt()).let { if (batterySaver) it / 2 else it } else 0
        while (rainDrops.size < targetRain) {
            rainDrops.add(RainDrop(Random.nextFloat() * w, Random.nextFloat() * h, (12f + Random.nextFloat() * 14f) * d, (340f + Random.nextFloat() * 160f) * d, 0.28f + Random.nextFloat() * 0.3f))
        }
        while (rainDrops.size > targetRain) rainDrops.removeAt(rainDrops.lastIndex)
        for (rd in rainDrops) {
            rd.x += wind * 1.4f * dt
            rd.y += rd.speed * dt
            if (rd.y > h) {
                if (hasWater() && Random.nextFloat() < 0.35f) {
                    ripples.add(Ripple(rd.x, waterY() + 10f * d + Random.nextFloat() * 35f * d, 2f * d, 16f * d, 0.45f, Color.rgb(220, 244, 255)))
                }
                rd.y = -20f * d
                rd.x = Random.nextFloat() * w
            }
            if (rd.x > w + 20f * d) rd.x -= w + 40f * d
            if (rd.x < -20f * d) rd.x += w + 40f * d
        }

        // Petals
        val targetPetals = if (petalsOn) (10 + (petalDensity * 0.52f).toInt()).let { if (batterySaver) max(6, it / 2) else it } else 0
        while (petals.size < targetPetals) {
            spawnPetal(Random.nextFloat() * w, Random.nextFloat() * h, false)
        }
        var pi = petals.size - 1
        while (pi >= 0) {
            val pt = petals[pi]
            pt.phase += dt * (2.2f + pt.depth)
            val flutter = sin(pt.phase) * 24f * d
            pt.vx += ((wind * (0.45f + pt.depth * 0.4f) + flutter) - pt.vx) * min(1f, dt * 2.5f)
            pt.x += pt.vx * dt
            pt.y += pt.vy * dt
            pt.rot += pt.spin * dt
            val gy = groundYAt(pt.x) + 18f * d
            if (pt.y >= gy && !hasWater()) {
                if (petalAccum && settledPetals.size < (if (batterySaver) 22 else 45)) {
                    settledPetals.add(SettledPetal(pt.x, pt.y + (Random.nextFloat() - 0.5f) * 14f * d, pt.size * 0.85f, pt.rot, pt.color, 0.85f, 0f))
                }
                petals.removeAt(pi)
            } else if (pt.y > h + 20f * d) {
                petals.removeAt(pi)
            } else if (pt.x > w + 30f * d) pt.x = -20f * d
            else if (pt.x < -30f * d) pt.x = w + 20f * d
            pi--
        }
        var si = settledPetals.size - 1
        while (si >= 0) {
            val sp = settledPetals[si]
            sp.life += dt
            if (!petalAccum || sp.life > 28f) {
                sp.alpha -= dt * 0.5f
                if (sp.alpha <= 0f) settledPetals.removeAt(si)
            }
            si--
        }

        // Dew drops
        if (vinesOn && dewOn) {
            for (dw in dewDrops) {
                if (!dw.falling) {
                    dw.wait -= dt
                    if (dw.wait <= 0f) {
                        dw.falling = true
                        dw.vy = 18f * d
                    }
                } else {
                    dw.vy += 260f * d * dt
                    dw.y += dw.vy * dt
                    if (dw.y >= groundYAt(dw.x) + 12f * d) {
                        if (hasWater()) ripples.add(Ripple(dw.x, waterY() + 18f * d, 2f * d, 18f * d, 0.55f, Color.rgb(220, 248, 255)))
                        dw.falling = false
                        val vn = if (dw.vineIdx < vines.size) vines[dw.vineIdx] else null
                        dw.x = (vn?.x ?: (w * 0.5f)) + sin(t * 1.4f + (vn?.swayPhase ?: 0f)) * 10f * d
                        dw.y = (vn?.len ?: 60f * d) * 0.92f
                        dw.vy = 0f
                        dw.wait = 2.5f + Random.nextFloat() * 4.5f
                    }
                }
            }
        }

        // Dandelions
        if (dandelionsOn) {
            for (ds in dandelions) {
                ds.phase += dt * 1.8f
                ds.vx += ((wind * 0.42f + sin(ds.phase) * 14f * d) - ds.vx) * min(1f, dt * 1.5f)
                ds.vy += ((sin(ds.phase * 0.7f) * 10f * d + 4f * d) - ds.vy) * min(1f, dt * 1.5f)
                ds.x += ds.vx * dt
                ds.y += ds.vy * dt
                ds.rot = (ds.vx * 0.008f).coerceIn(-0.45f, 0.45f)
                if (ds.x > w + 30f * d) ds.x = -24f * d
                if (ds.x < -30f * d) ds.x = w + 24f * d
                if (ds.y > h * 0.88f) ds.y = h * 0.1f
                if (ds.y < -24f * d) ds.y = h * 0.75f
            }
        }

        // Pollen
        if (pollenOn) {
            for (pd in pollen) {
                pd.phase += dt * 1.6f
                pd.x += (pd.speed + wind * 0.25f) * dt
                pd.y += sin(pd.phase) * 10f * d * dt
                if (pd.x > w + 10f * d) pd.x = -10f * d
                if (pd.x < -10f * d) pd.x = w + 10f * d
            }
        }

        // Fireflies at dusk/night
        if (nightF > 0.2f) {
            for (ff in fireflies) {
                ff.phase += dt * 2.8f
                ff.vx += (Random.nextFloat() - 0.5f) * 30f * d * dt
                ff.vy += (Random.nextFloat() - 0.5f) * 24f * d * dt
                ff.vx = ff.vx.coerceIn(-24f * d, 24f * d)
                ff.vy = ff.vy.coerceIn(-18f * d, 18f * d)
                ff.x += ff.vx * dt
                ff.y += ff.vy * dt
                if (ff.x < 10f * d || ff.x > w - 10f * d) ff.vx *= -1f
                if (ff.y < h * 0.35f || ff.y > h * 0.92f) ff.vy *= -1f
            }
        }

        // Flowers sway & growth
        for (f in flowers) {
            if (f.growth < 1f) f.growth = min(1f, f.growth + dt * 2.2f)
            val targetSway = (sin(t * 1.8f + f.phase) * 0.08f + wind / (140f * d)).coerceIn(-0.42f, 0.42f)
            f.swayVel += (targetSway - f.swayA) * 14f * dt
            f.swayVel *= (1f - min(1f, dt * 3.5f))
            f.swayA += f.swayVel * dt
        }

        // Soap bubbles
        if (bubblesOn) {
            bubbleSpawnTimer -= dt
            val maxB = if (batterySaver) 5 else 10
            if (bubbleSpawnTimer <= 0f && bubbles.size < maxB) {
                bubbleSpawnTimer = 1.4f + Random.nextFloat() * 2.2f
                bubbles.add(SoapBubble(Random.nextFloat() * w, h * 0.86f, (Random.nextFloat() - 0.5f) * 18f * d, -(24f + Random.nextFloat() * 26f) * d, (10f + Random.nextFloat() * 14f) * d, Random.nextFloat() * 6.28f, 0f, 9f + Random.nextFloat() * 5f))
            }
            var bi = bubbles.size - 1
            while (bi >= 0) {
                val b = bubbles[bi]
                b.life += dt
                b.phase += dt * 2.4f
                b.x += (b.vx + wind * 0.25f + sin(b.phase) * 12f * d) * dt
                b.y += b.vy * dt
                if (b.life > b.maxLife || b.y < -40f * d) bubbles.removeAt(bi)
                bi--
            }
        } else if (bubbles.isNotEmpty()) {
            bubbles.clear()
        }

        // Butterflies
        for (b in butterflies) {
            b.wingPhase += dt * (if (b.state == 1) 4f else if (b.state == 2) 22f else 14f)
            if (b.state == 1) {
                b.perchTimer -= dt
                if (b.perchTimer <= 0f) {
                    b.state = 0
                    b.targetX = Random.nextFloat() * w
                    b.targetY = h * (0.25f + Random.nextFloat() * 0.5f)
                }
            } else if (b.state == 2) {
                b.fleeTimer -= dt
                b.x += b.vx * dt
                b.y += b.vy * dt
                b.vy += sin(b.wingPhase * 0.4f) * 28f * d * dt
                if (b.fleeTimer <= 0f) b.state = 0
            } else {
                val dx = b.targetX - b.x
                val dy = b.targetY - b.y
                val dist = hypot(dx, dy)
                if (dist < 22f * d) {
                    if (flowers.isNotEmpty() && Random.nextFloat() < 0.45f) {
                        val fl = flowers[Random.nextInt(flowers.size)]
                        b.targetX = fl.x
                        b.targetY = fl.groundY - fl.stemH * fl.growth - 6f * d
                        if (hypot(b.x - b.targetX, b.y - b.targetY) < 28f * d) {
                            b.state = 1
                            b.perchTimer = 1.6f + Random.nextFloat() * 2.5f
                        }
                    } else {
                        b.targetX = Random.nextFloat() * w
                        b.targetY = h * (0.22f + Random.nextFloat() * 0.54f)
                    }
                } else {
                    b.vx += ((dx / dist) * 62f * d - b.vx) * min(1f, dt * 2.5f)
                    b.vy += ((dy / dist) * 48f * d + sin(t * 4f + b.wingPhase * 0.2f) * 22f * d - b.vy) * min(1f, dt * 2.5f)
                    b.x += b.vx * dt
                    b.y += b.vy * dt
                }
            }
            if (b.x < -30f * d) b.x = w + 20f * d
            if (b.x > w + 30f * d) b.x = -20f * d
            b.y = b.y.coerceIn(28f * d, h * 0.9f)
        }

        // Bees
        for (be in bees) {
            be.phase += dt * 28f
            val dx = be.targetX - be.x
            val dy = be.targetY - be.y
            val dist = hypot(dx, dy)
            if (dist < 16f * d) {
                be.hoverTimer -= dt
                if (be.hoverTimer <= 0f) {
                    be.hoverTimer = 0.8f + Random.nextFloat() * 1.4f
                    if (flowers.isNotEmpty()) {
                        val fl = flowers[Random.nextInt(flowers.size)]
                        be.targetX = fl.x
                        be.targetY = fl.groundY - fl.stemH * fl.growth - 4f * d
                    } else {
                        be.targetX = Random.nextFloat() * w
                        be.targetY = h * 0.72f
                    }
                }
            } else {
                val spd = 72f * d
                be.x += (dx / dist) * spd * dt
                be.y += (dy / dist) * spd * dt + sin(be.phase * 0.25f) * 14f * d * dt
                be.dir = if (dx >= 0f) 1f else -1f
            }
        }

        // Ladybugs
        for (lb in ladybugs) {
            lb.phase += dt * 8f
            if (lb.flying) {
                lb.flyTimer -= dt
                lb.flyVy += 110f * d * dt
                lb.flyY -= lb.flyVy * dt
                lb.x += lb.dir * 52f * d * dt
                if (lb.flyY <= 0f || lb.flyTimer <= 0f) {
                    lb.flying = false
                    lb.flyY = 0f
                }
            } else {
                lb.x += lb.dir * lb.speed * dt
                if (lb.x < 18f * d || lb.x > w - 18f * d) lb.dir *= -1f
            }
            lb.groundY = groundYAt(lb.x) + 22f * d
        }

        // Birds
        if (birdsOn) {
            birdSpawnTimer -= dt
            val baseInterval = when (birdFreq) {
                0 -> 7.5f; 1 -> 4.2f; else -> 2.1f
            }
            if (birdSpawnTimer <= 0f && birds.size < (if (batterySaver) 4 else 8)) {
                birdSpawnTimer = baseInterval + Random.nextFloat() * 2.5f
                val fromLeft = Random.nextBoolean()
                val pal = birdPalettes[Random.nextInt(birdPalettes.size)]
                birds.add(
                    Bird(
                        if (fromLeft) -36f * d else w + 36f * d,
                        h * (0.12f + Random.nextFloat() * 0.28f),
                        (if (fromLeft) 1f else -1f) * (62f + Random.nextFloat() * 34f) * d,
                        (Random.nextFloat() - 0.5f) * 10f * d,
                        Random.nextFloat() * 10f, pal[0], pal[1], 0.85f + Random.nextFloat() * 0.35f,
                        1.2f + Random.nextFloat() * 2f, false
                    )
                )
            }
        }
        var bdi = birds.size - 1
        while (bdi >= 0) {
            val bd = birds[bdi]
            bd.wingPhase += dt * (if (bd.scattered) 18f else 11f)
            bd.x += bd.vx * dt
            bd.y += bd.vy * dt + sin(bd.wingPhase * 0.35f) * 10f * d * dt
            bd.chirpTimer -= dt
            if (bd.chirpTimer <= 0f) {
                bd.chirpTimer = 2.6f + Random.nextFloat() * 2.8f
                notePops.add(NotePop(bd.x, bd.y - 10f * d, -22f * d, "♪", Color.rgb(255, 245, 200), 0f, 1.0f, 13f * d))
            }
            if (bd.x < -80f * d || bd.x > w + 80f * d || bd.y < -60f * d) birds.removeAt(bdi)
            bdi--
        }

        // Rabbits: true crouch -> airborne arc -> planted landing & pause (zero ground sliding!)
        for (rb in rabbits) {
            rb.phase += dt * 4f
            rb.earWiggle = max(0f, rb.earWiggle - dt * 1.4f)
            if (rb.state == 3) {
                rb.crouchTimer = 0f
                rb.recoverTimer = 0f
                rb.vx = 0f
                continue
            }
            if (rb.hopY > 0.2f || rb.hopVy < 0f) {
                rb.hopVy += 640f * d * dt
                rb.hopY -= rb.hopVy * dt
                rb.x += rb.vx * dt
                if (rb.x < 34f * d) { rb.x = 34f * d; rb.vx = abs(rb.vx) * 0.6f; rb.dir = 1f }
                if (rb.x > w - 34f * d) { rb.x = w - 34f * d; rb.vx = -abs(rb.vx) * 0.6f; rb.dir = -1f }
                if (rb.hopY <= 0f) {
                    rb.hopY = 0f
                    rb.hopVy = 0f
                    rb.vx = 0f
                    rb.recoverTimer = 0.26f + Random.nextFloat() * 0.22f
                }
            } else if (rb.recoverTimer > 0f) {
                rb.recoverTimer = max(0f, rb.recoverTimer - dt)
                rb.vx = 0f
            } else if (rb.crouchTimer > 0f) {
                rb.crouchTimer = max(0f, rb.crouchTimer - dt)
                rb.vx = 0f
                if (rb.crouchTimer <= 0f) {
                    if (rb.x < 52f * d) rb.dir = 1f
                    else if (rb.x > w - 52f * d) rb.dir = -1f
                    val power = 0.85f + Random.nextFloat() * 0.35f
                    rb.hopVy = -(158f * power) * d
                    rb.vx = rb.dir * (68f + Random.nextFloat() * 24f) * d
                    rb.state = 0
                }
            } else {
                rb.vx = 0f
                rb.hopTimer -= dt
                if (rb.hopTimer <= 0f) {
                    if (Random.nextFloat() < 0.4f) {
                        rb.state = if (Random.nextBoolean()) 1 else 2
                        rb.hopTimer = 1.6f + Random.nextFloat() * 2.4f
                    } else {
                        if (Random.nextFloat() < 0.28f) rb.dir *= -1f
                        rb.crouchTimer = 0.16f
                        rb.hopTimer = 0.48f + Random.nextFloat() * 0.7f
                    }
                }
            }
            rb.x = rb.x.coerceIn(22f * d, w - 22f * d)
            rb.groundY = groundYAt(rb.x) + 18f * d
        }

        // Gardeners with organic variable pace, pauses & look-around
        for (g in gardeners) {
            val sp = g.walkSpeed
            if (g.happyTimer > 0f) g.happyTimer -= dt
            if (g.jumpY > 0f || g.jumpVy < 0f) {
                g.jumpVy += 520f * d * dt
                g.jumpY -= g.jumpVy * dt
                if (g.jumpY <= 0f) {
                    g.jumpY = 0f
                    g.jumpVy = 0f
                }
            }
            if (g.mode == 3) {
                // Picnic mode
                g.state = 2
                g.phase += dt * 1.6f
                g.lookTilt += (sin(t * 0.8f + g.outfit) * 0.05f - g.lookTilt) * min(1f, dt * 3f)
                g.actionTimer -= dt
                if (g.actionTimer <= 0f) {
                    g.actionTimer = 4.8f + Random.nextFloat() * 3.5f
                    if (Random.nextFloat() < 0.65f) {
                        notePops.add(NotePop(g.x, g.groundY - 42f * d * g.size, -20f * d, "♥", Color.rgb(255, 130, 165), 0f, 1.1f, 12f * d))
                    }
                    if (Random.nextFloat() < 0.25f) g.dir *= -1f
                }
            } else if (g.pauseTimer > 0f) {
                g.pauseTimer -= dt
                g.state = 1
                g.phase += dt * 1.4f
                val targetTilt = sin(t * 1.4f + g.outfit * 2f) * 0.07f
                g.lookTilt += (targetTilt - g.lookTilt) * min(1f, dt * 4f)
                if (g.pauseTimer <= 0f && Random.nextFloat() < 0.35f) {
                    g.dir *= -1f
                    g.targetX = w * (0.1f + Random.nextFloat() * 0.8f)
                }
            } else {
                val dx = g.targetX - g.x
                if (abs(dx) > 10f * d) {
                    g.state = 0
                    g.dir = if (dx > 0f) 1f else -1f
                    val ease = (abs(dx) / (46f * d)).coerceIn(0.45f, 1f)
                    val moveSpd = 16f * d * sp * ease
                    val moveDx = g.dir * moveSpd * dt
                    g.x += moveDx
                    g.phase += abs(moveDx) / max(1f, 5.2f * d * g.size)
                    g.lookTilt += (0f - g.lookTilt) * min(1f, dt * 5f)
                    if (Random.nextFloat() < dt * 0.14f) {
                        g.pauseTimer = 1.0f + Random.nextFloat() * 2.0f
                    }
                } else {
                    g.state = 1
                    g.phase += dt * 1.5f
                    g.lookTilt += (sin(t * 1.2f + g.outfit) * 0.05f - g.lookTilt) * min(1f, dt * 3f)
                    g.actionTimer -= dt
                    if (g.actionTimer <= 0f) {
                        g.actionTimer = 2.0f + Random.nextFloat() * 2.8f
                        when (g.mode) {
                            0 -> { // water flower
                                if (Random.nextFloat() < 0.72f) spawnSparks(g.x + g.dir * 18f * d, g.groundY - 10f * d, Color.rgb(140, 218, 255), 4)
                            }
                            1 -> { // plant flower
                                if (flowersInteractive) spawnFlowerAt(g.x + g.dir * 18f * d, g.groundY + 2f * d, false)
                            }
                            2 -> { // butterfly net swing
                                if (Random.nextFloat() < 0.65f) spawnSparks(g.x + g.dir * 22f * d, g.groundY - 26f * d, Color.rgb(255, 224, 130), 3)
                            }
                        }
                        if (Random.nextFloat() < 0.4f) {
                            g.pauseTimer = 1.0f + Random.nextFloat() * 2.1f
                        }
                        g.walkSpeed = 0.76f + Random.nextFloat() * 0.5f
                        g.targetX = w * (0.1f + Random.nextFloat() * 0.8f)
                    }
                }
            }
            g.x = g.x.coerceIn(22f * d, w - 22f * d)
            g.groundY = groundYAt(g.x) + 14f * d
        }

        // Frogs
        for (fr in frogs) {
            fr.blinkTimer -= dt
            if (fr.blinkTimer < -0.15f) fr.blinkTimer = 2.2f + Random.nextFloat() * 2.5f
            fr.croakTimer -= dt
            if (fr.croakTimer < -0.45f) fr.croakTimer = 2.6f + Random.nextFloat() * 3.2f
            if (fr.jumpY > 0f || fr.jumpVy < 0f) {
                fr.jumpVy += 480f * d * dt
                fr.jumpY -= fr.jumpVy * dt
                if (fr.jumpY <= 0f) {
                    fr.jumpY = 0f
                    fr.jumpVy = 0f
                    ripples.add(Ripple(fr.x, fr.y, 4f * d, 28f * d, 0.65f, Color.rgb(220, 248, 255)))
                }
            } else {
                fr.jumpTimer -= dt
                if (fr.jumpTimer <= 0f) {
                    fr.jumpTimer = 3.2f + Random.nextFloat() * 4f
                    fr.jumpVy = -130f * d
                }
            }
        }

        // Ducks (live swim + dead fall & disappear after 2s)
        if (ducksOn && hasWater() && ducks.isEmpty()) {
            duckRespawnTimer -= dt
            if (duckRespawnTimer <= 0f) {
                val fromLeft = Random.nextBoolean()
                val dir = if (fromLeft) 1f else -1f
                val baseX = if (fromLeft) -40f * d else w + 40f * d
                val wy = waterY() + 26f * d
                for (i in 0 until 4) {
                    ducks.add(Duck(baseX - dir * i * 20f * d, wy + (if (i == 0) 0f else (Random.nextFloat() - 0.5f) * 6f * d), dir, 22f * d, i * 1.1f, i == 0, 0.3f * i))
                }
            }
        }
        for (i in ducks.indices.reversed()) {
            val dk = ducks[i]
            if (dk.alive) {
                dk.phase += dt * 4f
                dk.x += dk.dir * dk.speed * dt
                dk.wakeTimer -= dt
                if (dk.wakeTimer <= 0f) {
                    dk.wakeTimer = 0.55f
                    ripples.add(Ripple(dk.x - dk.dir * 8f * d, dk.y + 4f * d, 2f * d, 18f * d, 0.35f, Color.rgb(230, 248, 255)))
                }
                if (dk.x > w + 36f * d) dk.dir = -1f
                if (dk.x < -36f * d) dk.dir = 1f
            } else {
                if (!dk.landed) {
                    dk.vy += 520f * d * dt
                    dk.y += dk.vy * dt
                    dk.rot += dk.rotV * dt
                    if (dk.y >= dk.floorY) {
                        dk.y = dk.floorY
                        dk.vy = 0f
                        dk.landed = true
                        dk.rot = 180f
                        dk.deadTimer = 0f
                        spawnSparks(dk.x, dk.y - 2f * d, if (dk.isMother) Color.rgb(214, 211, 209) else Color.rgb(253, 224, 71), 5)
                    }
                } else {
                    dk.deadTimer += dt
                    if (dk.deadTimer >= 2.0f) {
                        ducks.removeAt(i)
                    }
                }
            }
        }

        // Kites
        if (kitesOn) {
            for (k in kites) {
                k.phase += dt * 1.8f
                val tx = k.anchorX + wind * 1.1f + sin(k.phase) * 28f * d
                val ty = h * 0.20f + cos(k.phase * 1.3f) * 18f * d
                k.x += (tx - k.x) * min(1f, dt * 1.8f)
                k.y += (ty - k.y) * min(1f, dt * 1.8f)
            }
        }

        // Ripples
        var ri = ripples.size - 1
        while (ri >= 0) {
            val rp = ripples[ri]
            rp.r += 38f * d * dt
            rp.alpha -= dt * 0.85f
            if (rp.alpha <= 0f || rp.r >= rp.maxR) ripples.removeAt(ri)
            ri--
        }

        // Sparks
        var ski = sparks.size - 1
        while (ski >= 0) {
            val sk = sparks[ski]
            sk.life += dt
            sk.x += sk.vx * dt
            sk.y += sk.vy * dt
            sk.vy += 120f * d * dt
            if (sk.life >= sk.maxLife) sparks.removeAt(ski)
            ski--
        }

        // Floating notes & hearts
        var ni = notePops.size - 1
        while (ni >= 0) {
            val np = notePops[ni]
            np.life += dt
            np.y += np.vy * dt
            np.x += sin(np.life * 6f) * 12f * d * dt
            if (np.life >= np.maxLife) notePops.removeAt(ni)
            ni--
        }

        // Growing grass field
        val growthRate = (grassGrowth / 100f) * 0.042f
        var avgGrass = 0f
        for (i in grassHeights.indices) {
            val varMul = 0.78f + ((i * 29) % 100) / 210f
            grassHeights[i] = min(1f, grassHeights[i] + growthRate * varMul * dt)
            avgGrass += grassHeights[i]
        }
        avgGrass /= grassHeights.size

        // Ride-on classic red tractor lawn mower update
        if (mowerOn && !mowerActive) {
            mowerCooldown -= dt
            if (mowerCooldown <= 0f && avgGrass > 0.56f) triggerLawnMower()
        }
        if (mowerActive) {
            val spdNorm = mowerSpeed.coerceIn(0f, 100f) / 100f
            val baseSpeed = (16f + spdNorm * 42f) * d
            val bw = 152f * d
            val bh = bw / 1.2706f
            val s = d * 1.48f
            val rwR = bw * 0.1302f

            // Smoothly filtered terrain slope between axles
            val gy = groundYAt(mowerX)
            val rawSlope = kotlin.math.atan2(
                (groundYAt(mowerX + 26f * s) - groundYAt(mowerX - 26f * s)).toDouble(),
                (52f * s).toDouble()
            ).toFloat()
            val clampedSlope = rawSlope.coerceIn(-0.26f, 0.26f)
            mowerSmoothSlope += (clampedSlope - mowerSmoothSlope) * min(1f, dt * 6.5f)

            // Gentle progressive acceleration & deceleration
            val slopeFactor = 1f + (mowerSmoothSlope * mowerDir * 0.9f).coerceIn(-0.18f, 0.14f)
            val exitDist = if (mowerDir > 0f) w + 135f * d - mowerX else mowerX + 135f * d
            val exitSlow = if (exitDist < 90f * d) max(0.55f, exitDist / (90f * d)) else 1f
            val targetSpeed = baseSpeed * slopeFactor * exitSlow
            val accelRate = if (targetSpeed > mowerSpeedCurr) 1.85f else 2.3f
            mowerSpeedCurr += (targetSpeed - mowerSpeedCurr) * min(1f, dt * accelRate)

            val moveDx = mowerDir * mowerSpeedCurr * dt
            mowerX += moveDx
            // Couple rear wheel rotation strictly to ground distance using exact HD tire radius
            mowerWheelAng += abs(moveDx) / max(1f, rwR)

            // Gentle damped spring suspension reacting to slope changes & subtle turf bumps
            val slopeDelta = clampedSlope - mowerPrevSlope
            mowerPrevSlope = clampedSlope
            val bumpImpulse = (sin(mowerX * 0.042f) * 0.78f + sin(mowerX * 0.105f) * 0.45f) * (0.45f + spdNorm * 0.75f) * s
            mowerSuspVy += (slopeDelta * 300f * s + bumpImpulse * 14f - mowerSuspY * 140f - mowerSuspVy * 12f) * dt
            mowerSuspY = (mowerSuspY + mowerSuspVy * dt).coerceIn(-3.2f * s, 3.2f * s)

            // Secondary delayed body tilt/settle over suspension
            mowerSeatVy += ((mowerSuspY - mowerSeatY) * 85f - mowerSeatVy * 8.2f) * dt
            mowerSeatY = (mowerSeatY + mowerSeatVy * dt).coerceIn(-3.8f * s, 3.8f * s)

            val deckHalf = bw * 0.27f
            var cutAny = false
            for (i in grassHeights.indices) {
                val gx = (i.toFloat() / (grassHeights.size - 1)) * w
                if (abs(gx - mowerX) <= deckHalf && grassHeights[i] > 0.14f) {
                    cutAny = true
                    grassHeights[i] = 0.06f + Random.nextFloat() * 0.05f
                }
            }

            // Smooth painted botanical grass-spray layer fade & organic time-based oscillation
            val speedRatio = min(1f, mowerSpeedCurr / max(1f, 22f * d))
            val targetSpray = if (cutAny) 0.92f * speedRatio else 0f
            val sprayEase = if (cutAny) 7.5f else 3.2f
            mowerSprayAlpha += (targetSpray - mowerSprayAlpha) * min(1f, dt * sprayEase)
            mowerSprayPhase += dt * (4.2f + spdNorm * 4.5f)

            // Accumulate fresh grass fill inside the rear basket while cutting
            val targetFill = if (cutAny) min(1f, mowerBasketFill + dt * 0.28f) else mowerBasketFill
            mowerBasketFill += (targetFill - mowerBasketFill) * min(1f, dt * 3.0f)

            // Spawn pooled hand-drawn grass blades, leaves & clovers arcing over the basket rim
            if (cutAny && speedRatio > 0.12f) {
                mowerClipSpawnAcc += dt * (11.5f + spdNorm * 8.5f)
                while (mowerClipSpawnAcc >= 1f) {
                    mowerClipSpawnAcc -= 1f
                    for (cl in mowerClippings) {
                        if (cl.p < 0f) {
                            cl.p = 0f
                            cl.speed = (1.18f + Random.nextFloat() * 0.62f) * (0.85f + speedRatio * 0.35f)
                            cl.lane = Random.nextFloat() * 2f - 1f
                            cl.sprite = Random.nextInt(5)
                            cl.scale = 0.8f + Random.nextFloat() * 0.45f
                            cl.spin = (Random.nextFloat() * 2f - 1f) * 5.2f
                            cl.phase = Random.nextFloat() * (Math.PI.toFloat() * 2f)
                            break
                        }
                    }
                }
            }

            // Warm exhaust steam puffs straight from curved chrome exhaust exit
            val spriteLeft = -bw * 0.5f
            val spriteTop = -bh * 0.9877f
            val cosS = cos(mowerSmoothSlope)
            val sinS = sin(mowerSmoothSlope)
            mowerSmokeTimer -= dt
            if (mowerSmokeTimer <= 0f && mowerSmoke.size < 22) {
                mowerSmokeTimer = max(0.13f, 0.24f - spdNorm * 0.09f)
                val exLocalX = (spriteLeft + 0.7212f * bw) * mowerDir
                val exLocalY = spriteTop + 0.1685f * bh + mowerSuspY
                val worldExX = mowerX + exLocalX * cosS - exLocalY * sinS
                val worldExY = gy + exLocalX * sinS + exLocalY * cosS
                mowerSmoke.add(
                    MowerSmoke(
                        worldExX, worldExY,
                        (-mowerDir * (9f + Random.nextFloat() * 8f) + wind * 0.28f) * d,
                        -(22f + Random.nextFloat() * 14f) * d,
                        (2.8f + Random.nextFloat() * 1.9f) * d,
                        0f,
                        0.85f + Random.nextFloat() * 0.55f,
                        if (Random.nextFloat() < 0.35f) 1 else 0
                    )
                )
            }
            if ((mowerDir > 0f && mowerX > w + 135f * d) || (mowerDir < 0f && mowerX < -135f * d)) {
                mowerActive = false
                mowerSpeedCurr = 0f
                mowerSprayAlpha = 0f
                mowerClipSpawnAcc = 0f
                for (cl in mowerClippings) cl.p = -1f
                mowerCooldown = 16f + Random.nextFloat() * 12f
            }
        }
        for (cl in mowerClippings) {
            if (cl.p >= 0f) {
                cl.p += dt * cl.speed
                if (cl.p >= 1f) cl.p = -1f
            }
        }
        var smi = mowerSmoke.size - 1
        while (smi >= 0) {
            val sm = mowerSmoke[smi]
            sm.life += dt; sm.x += sm.vx * dt; sm.y += sm.vy * dt
            sm.vx += (wind * 0.22f * d - sm.vx * 0.9f) * dt
            sm.vy -= 4f * d * dt
            sm.r += 4.2f * d * dt
            if (sm.life >= sm.maxLife) mowerSmoke.removeAt(smi)
            smi--
        }
    }

    // ==================== RENDER ====================

    fun render(c: Canvas) {
        if (w == 0 || h == 0) return
        p.shader = null
        p.colorFilter = null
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
                p.color = Color.argb((nightF * 0.62f * 255).toInt().coerceIn(0, 200), 10, 18, 46)
                c.drawRect(0f, 0f, w.toFloat(), h.toFloat(), p)
            }
            if (dimAlpha > 0.01f) {
                p.color = Color.argb((dimAlpha * 255).toInt(), 0, 0, 0)
                c.drawRect(0f, 0f, w.toFloat(), h.toFloat(), p)
            }
        } else {
            drawSky(c)
            drawCelestials(c)
            if (cloudsOn) drawClouds(c)
            if (rainbowOn && nightF < 0.55f) drawRainbow(c)
            if (sunbeamsOn && nightF < 0.5f) drawSunbeams(c)
            drawHillsAndGround(c)
            drawTrees(c)
        }

        if (kitesOn) drawKites(c)
        if (hasWater()) drawWaterEntities(c)
        drawSettledPetals(c)
        drawFlowers(c)
        drawLadybugs(c)
        drawGardeners(c)
        drawLawnMower(c)
        drawRabbits(c)
        drawDeadDucks(c)
        drawBirds(c)
        drawBees(c)
        drawButterflies(c)
        if (dandelionsOn) drawDandelions(c)
        if (pollenOn) drawPollen(c)
        if (nightF > 0.18f) drawFireflies(c)
        if (bubblesOn) drawBubbles(c)
        if (petalsOn) drawPetals(c)
        if (rainOn) drawRain(c)
        if (vinesOn) drawVinesAndDew(c)
        drawRipples(c)
        drawSparks(c)
        drawNotePops(c)
    }

    private fun drawSky(c: Canvas) {
        if (skyShader == null || skyTop != skyTopCached || skyBot != skyBotCached) {
            skyTopCached = skyTop
            skyBotCached = skyBot
            skyShader = LinearGradient(0f, 0f, 0f, h * 0.85f, skyTop, skyBot, Shader.TileMode.CLAMP)
        }
        p.shader = skyShader
        c.drawRect(0f, 0f, w.toFloat(), h.toFloat(), p)
        p.shader = null
    }

    private fun drawCelestials(c: Canvas) {
        // Stars at dusk/night
        if (nightF > 0.08f) {
            for (st in stars) {
                val tw = 0.55f + 0.45f * sin(t * 2.2f + st.phase)
                p.color = Color.argb((nightF * tw * 225).toInt().coerceIn(0, 255), 255, 250, 232)
                c.drawCircle(st.x, st.y, st.r, p)
            }
        }
        // Sun / Moon arc
        val hr = hourNow
        if (hr in 5.5f..19.5f) {
            val q = ((hr - 5.5f) / 14f).coerceIn(0f, 1f)
            val sx = w * (0.12f + q * 0.76f)
            val sy = h * (0.42f - sin(q * PI.toFloat()) * 0.28f)
            val sr = 26f * d
            p.color = Color.argb(42, 255, 240, 175)
            c.drawCircle(sx, sy, sr * 2.6f, p)
            p.color = Color.argb(72, 255, 245, 200)
            c.drawCircle(sx, sy, sr * 1.65f, p)
            p.color = Color.rgb(255, 244, 198)
            c.drawCircle(sx, sy, sr, p)
        } else {
            val mx = w * 0.76f
            val my = h * 0.16f
            val mr = 22f * d
            p.color = Color.argb(45, 215, 232, 255)
            c.drawCircle(mx, my, mr * 2.2f, p)
            p.color = Color.rgb(240, 245, 255)
            c.drawCircle(mx, my, mr, p)
            p.color = skyTop
            c.drawCircle(mx + mr * 0.36f, my - mr * 0.2f, mr * 0.88f, p)
        }
    }

    private fun drawClouds(c: Canvas) {
        val tint = if (nightF > 0.5f) Color.rgb(120, 130, 165) else if (duskF > 0.3f) Color.rgb(255, 218, 206) else Color.WHITE
        for (cl in clouds) {
            val s = 26f * d * cl.scale
            p.color = Color.argb((cl.alpha * 195).toInt(), Color.red(tint), Color.green(tint), Color.blue(tint))
            c.drawCircle(cl.x, cl.y, s, p)
            c.drawCircle(cl.x - s * 0.9f, cl.y + s * 0.22f, s * 0.76f, p)
            c.drawCircle(cl.x + s * 0.92f, cl.y + s * 0.2f, s * 0.78f, p)
            c.drawCircle(cl.x + s * 0.32f, cl.y - s * 0.36f, s * 0.72f, p)
        }
    }

    private fun drawRainbow(c: Canvas) {
        val alpha = ((1f - nightF * 1.6f) * 44).toInt().coerceIn(0, 52)
        if (alpha <= 2) return
        val cx = w * 0.5f
        val cy = h * 0.78f
        val baseR = min(w, h) * 0.62f
        val cols = intArrayOf(
            Color.rgb(255, 110, 130), Color.rgb(255, 175, 95),
            Color.rgb(255, 232, 115), Color.rgb(125, 224, 152),
            Color.rgb(112, 195, 255), Color.rgb(186, 136, 255)
        )
        p.style = Paint.Style.STROKE
        p.strokeWidth = 7f * d
        for (i in cols.indices) {
            val r = baseR - i * 6.5f * d
            rect.set(cx - r, cy - r, cx + r, cy + r)
            p.color = Color.argb(alpha, Color.red(cols[i]), Color.green(cols[i]), Color.blue(cols[i]))
            c.drawArc(rect, 190f, 160f, false, p)
        }
        p.style = Paint.Style.FILL
    }

    private fun drawSunbeams(c: Canvas) {
        val a = ((1f - nightF * 2f) * 20).toInt().coerceIn(0, 26)
        if (a <= 2) return
        p.color = Color.argb(a, 255, 244, 200)
        for (i in 0 until 3) {
            val bx = w * (0.18f + i * 0.24f) + sin(t * 0.3f + i) * 18f * d
            path.reset()
            path.moveTo(bx, 0f)
            path.lineTo(bx + 54f * d, 0f)
            path.lineTo(bx + 185f * d, h * 0.85f)
            path.lineTo(bx + 90f * d, h * 0.85f)
            path.close()
            c.drawPath(path, p)
        }
    }

    private fun drawHillsAndGround(c: Canvas) {
        // Distant hills (softer atmospheric palette)
        val farColor = lerpColor(
            when (sceneIdx) { 0 -> Color.rgb(164, 207, 175); 5 -> Color.rgb(168, 212, 162); else -> Color.rgb(142, 192, 152) },
            Color.rgb(44, 70, 82), nightF * 0.72f
        )
        p.color = farColor
        path.reset()
        path.moveTo(0f, h.toFloat())
        for (i in 0..24) {
            val px = (i / 24f) * w
            val py = h * 0.68f - sin(i * 0.38f + sceneIdx) * 30f * d - cos(i * 0.22f) * 16f * d
            path.lineTo(px, py)
        }
        path.lineTo(w.toFloat(), h.toFloat())
        path.close()
        c.drawPath(path, p)

        // Tulip stripes for Windmill hill scene (muted so foreground pops)
        if (sceneIdx == 5) {
            val stripeCols = intArrayOf(Color.rgb(232, 148, 168), Color.rgb(234, 208, 108), Color.rgb(196, 152, 228))
            for (s in 0 until 3) {
                val baseC = lerpColor(stripeCols[s], Color.rgb(48, 36, 62), nightF * 0.6f)
                p.color = Color.argb(180, Color.red(baseC), Color.green(baseC), Color.blue(baseC))
                val sy = h * (0.725f + s * 0.025f)
                c.drawRect(0f, sy, w.toFloat(), sy + 11f * d, p)
            }
            // Windmill silhouette
            val mx = w * 0.72f
            val my = h * 0.69f
            p.color = lerpColor(Color.rgb(124, 96, 78), Color.rgb(42, 34, 48), nightF * 0.65f)
            path.reset()
            path.moveTo(mx - 18f * d, my + 48f * d)
            path.lineTo(mx - 10f * d, my - 24f * d)
            path.lineTo(mx + 10f * d, my - 24f * d)
            path.lineTo(mx + 18f * d, my + 48f * d)
            path.close()
            c.drawPath(path, p)
            c.save()
            c.translate(mx, my - 20f * d)
            c.rotate(t * 28f)
            p.color = lerpColor(Color.rgb(245, 238, 224), Color.rgb(110, 112, 130), nightF * 0.55f)
            for (b in 0 until 4) {
                c.rotate(90f)
                c.drawRect(-3f * d, -42f * d, 3f * d, 0f, p)
                c.drawRect(3f * d, -40f * d, 11f * d, -12f * d, p)
            }
            c.restore()
        }

        // Foreground meadow
        val gTop = lerpColor(Color.rgb(112, 198, 102), Color.rgb(24, 58, 42), nightF * 0.72f)
        val gBot = lerpColor(Color.rgb(66, 146, 72), Color.rgb(16, 38, 28), nightF * 0.72f)
        if (grassShader == null || gTop != grassTopCached || gBot != grassBotCached) {
            grassTopCached = gTop; grassBotCached = gBot
            grassShader = LinearGradient(0f, h * 0.74f, 0f, h.toFloat(), gTop, gBot, Shader.TileMode.CLAMP)
        }
        p.shader = grassShader
        path.reset()
        path.moveTo(0f, h.toFloat())
        for (i in 0..28) {
            val px = (i / 28f) * w
            path.lineTo(px, groundYAt(px))
        }
        path.lineTo(w.toFloat(), h.toFloat())
        path.close()
        c.drawPath(path, p)
        p.shader = null

        // Dynamic growing grass blades + high-contrast freshly mowed turf strip
        val windAmt = windSetting / 100f + gustBoost * 0.8f
        val baseGrassCol = if (nightF > 0.5f) Color.rgb(47, 111, 73) else Color.rgb(61, 164, 73)
        val tallGrassCol = if (nightF > 0.5f) Color.rgb(60, 138, 90) else Color.rgb(88, 196, 86)
        val mowedDarkCol = if (nightF > 0.5f) Color.rgb(27, 75, 46) else Color.rgb(38, 122, 55)
        val mowedLightCol = if (nightF > 0.5f) Color.rgb(39, 104, 63) else Color.rgb(95, 211, 94)
        val mowedEdgeCol = if (nightF > 0.5f) Color.rgb(67, 143, 92) else Color.rgb(155, 240, 138)
        val gCount = grassHeights.size
        val cellW = w.toFloat() / (gCount - 1)

        // Draw contrasted manicured turf strip along freshly cut cells
        for (i in 0 until gCount - 1) {
            val gh = (grassHeights[i] + grassHeights[i + 1]) * 0.5f
            if (gh < 0.34f) {
                val strength = ((0.34f - gh) / 0.22f).coerceIn(0f, 1f)
                val x0 = i * cellW
                val x1 = x0 + cellW + 1f
                val y0 = groundYAt(x0)
                val y1 = groundYAt(x1)
                val depth = (6.5f + strength * 7.5f) * d
                val stripeEven = ((i / 2) % 2) == 0
                val fillCol = if (stripeEven) mowedDarkCol else mowedLightCol
                val fillAlpha = (strength * (if (nightF > 0.5f) 158f else 199f)).toInt().coerceIn(0, 220)
                p.style = Paint.Style.FILL
                p.color = Color.argb(fillAlpha, Color.red(fillCol), Color.green(fillCol), Color.blue(fillCol))
                path.reset()
                path.moveTo(x0, y0 - 1.2f * d)
                path.lineTo(x1, y1 - 1.2f * d)
                path.lineTo(x1, y1 + depth)
                path.lineTo(x0, y0 + depth)
                path.close()
                c.drawPath(path, p)

                val edgeAlpha = (strength * (if (nightF > 0.5f) 92f else 174f)).toInt().coerceIn(0, 200)
                p.style = Paint.Style.STROKE
                p.strokeWidth = max(1.2f, 2.0f * d)
                p.color = Color.argb(edgeAlpha, Color.red(mowedEdgeCol), Color.green(mowedEdgeCol), Color.blue(mowedEdgeCol))
                c.drawLine(x0, y0 - 0.8f * d, x1, y1 - 0.8f * d, p)
            }
        }

        p.style = Paint.Style.STROKE
        p.strokeCap = Paint.Cap.ROUND
        for (i in 0 until gCount) {
            val gx = i * cellW
            val gy = groundYAt(gx)
            val gh = grassHeights[i]
            val bladeH = (2.8f + gh * 20.5f + (i % 3) * 1.5f * gh) * d
            val sway = sin(t * (2.2f + (i % 5) * 0.14f) + i * 0.65f) * (2.2f + 9f * windAmt) * gh * d
            p.color = if (gh < 0.24f) (if (i % 2 == 0) mowedDarkCol else mowedLightCol) else if (gh > 0.55f) tallGrassCol else baseGrassCol
            p.strokeWidth = max(1.2f, (1.5f + gh * 0.88f) * d)
            path.reset()
            path.moveTo(gx, gy + 2f * d)
            path.quadTo(gx + sway * 0.4f, gy - bladeH * 0.55f, gx + sway, gy - bladeH)
            c.drawPath(path, p)
            if (gh > 0.36f) {
                val s2 = sway * 0.72f + (if (i % 2 == 0) 1f else -1f) * 2.2f * d
                path.reset()
                path.moveTo(gx + 2.2f * d, gy + 2f * d)
                path.quadTo(gx + 2.2f * d + s2 * 0.35f, gy - bladeH * 0.46f, gx + 2.2f * d + s2, gy - bladeH * 0.82f)
                c.drawPath(path, p)
            }
        }
        p.style = Paint.Style.FILL

        // Cottage for Orchard scene
        if (sceneIdx == 3) {
            val cx = w * 0.68f
            val cy = groundYAt(cx)
            p.color = lerpColor(Color.rgb(248, 238, 218), Color.rgb(92, 88, 96), nightF * 0.62f)
            c.drawRect(cx - 28f * d, cy - 32f * d, cx + 28f * d, cy + 8f * d, p)
            p.color = lerpColor(Color.rgb(198, 96, 84), Color.rgb(82, 42, 46), nightF * 0.62f)
            path.reset()
            path.moveTo(cx - 34f * d, cy - 32f * d)
            path.lineTo(cx, cy - 58f * d)
            path.lineTo(cx + 34f * d, cy - 32f * d)
            path.close()
            c.drawPath(path, p)
            p.color = if (nightF > 0.3f) Color.rgb(255, 224, 130) else Color.rgb(142, 200, 238)
            c.drawRect(cx - 18f * d, cy - 18f * d, cx - 6f * d, cy - 6f * d, p)
            p.color = Color.rgb(112, 74, 52)
            c.drawRect(cx + 6f * d, cy - 16f * d, cx + 18f * d, cy + 8f * d, p)
        }
    }

    private fun drawWaterEntities(c: Canvas) {
        val wy = waterY()
        val wTop = lerpColor(Color.rgb(104, 188, 236), Color.rgb(26, 54, 92), nightF * 0.7f)
        val wBot = lerpColor(Color.rgb(58, 134, 198), Color.rgb(16, 36, 68), nightF * 0.7f)
        p.color = wTop
        c.drawRect(0f, wy, w.toFloat(), h.toFloat(), p)
        p.color = wBot
        c.drawRect(0f, wy + (h - wy) * 0.45f, w.toFloat(), h.toFloat(), p)

        // Subtle shimmering water lines
        p.color = Color.argb(48, 255, 255, 255)
        for (i in 0 until 4) {
            val lx = ((i * 140f * d + t * 12f * d) % (w + 60f * d)) - 30f * d
            val ly = wy + 10f * d + (i % 3) * 24f * d
            c.drawRect(lx, ly, lx + 26f * d, ly + 1.8f * d, p)
        }

        // Little wooden footbridge in garden stream scene
        if (sceneIdx == 2) {
            val bx = w * 0.5f
            p.color = lerpColor(Color.rgb(148, 98, 62), Color.rgb(68, 46, 34), nightF * 0.6f)
            rect.set(bx - 52f * d, wy - 16f * d, bx + 52f * d, wy + 22f * d)
            p.style = Paint.Style.STROKE
            p.strokeWidth = 6f * d
            c.drawArc(rect, 190f, 160f, false, p)
            p.style = Paint.Style.FILL
        }

        // Lily pads & lotus flowers
        for (lp in lilyPads) {
            val bob = sin(t * 1.6f + lp.phase) * 2f * d
            p.color = lerpColor(Color.rgb(68, 158, 76), Color.rgb(26, 68, 42), nightF * 0.65f)
            rect.set(lp.x - lp.r, lp.y + bob - lp.r * 0.45f, lp.x + lp.r, lp.y + bob + lp.r * 0.45f)
            c.drawArc(rect, 25f, 315f, true, p)
            if (lp.hasLotus) {
                p.color = Color.rgb(255, 168, 206)
                c.drawCircle(lp.x, lp.y + bob - 3f * d, 5.5f * d, p)
                p.color = Color.rgb(255, 224, 102)
                c.drawCircle(lp.x, lp.y + bob - 3f * d, 2.3f * d, p)
            }
        }

        // Ducks with water wake + hand-drawn PNG sprites (zero geometric fallbacks)
        for (dk in ducks) {
            if (!dk.alive) continue
            val isMom = dk.isMother
            val bmp = if (isMom) spDuckMomBmp else spDucklingBmp
            if (bmp == null || bmp.width <= 0 || bmp.height <= 0) continue
            val bob = sin(dk.phase) * 2.0f * d
            val s = d * 1.05f
            val dw = (if (isMom) 56f else 32f) * s
            val dh = dw * (bmp.height.toFloat() / bmp.width.toFloat())
            val bobSq = 1f + sin(dk.phase * 2f) * 0.025f

            p.style = Paint.Style.STROKE
            p.strokeWidth = 1.2f * s
            p.color = Color.argb(112, 255, 255, 255)
            val wx = dk.x - dk.dir * 5f * s
            val wy2 = dk.y + bob + 1f * s
            rect.set(wx - dw * 0.42f, wy2 - 3.2f * s, wx + dw * 0.42f, wy2 + 3.2f * s)
            c.drawOval(rect, p)
            p.style = Paint.Style.FILL

            c.save()
            c.translate(dk.x, dk.y + bob)
            c.scale(dk.dir, bobSq)
            c.rotate(sin(dk.phase) * 2.0f)
            if (isMom) {
                SpriteRig.drawDuckMom(c, bmp, pBg, srcRect, dstRect, -dw * 0.5f, -dh * 0.88f, dw, dh, dk.phase, 0f, t)
            } else {
                SpriteRig.drawDuckling(c, bmp, pBg, srcRect, dstRect, -dw * 0.5f, -dh * 0.88f, dw, dh, dk.phase, t)
            }
            c.restore()
        }

        // Frogs with hand-drawn PNG sprite (zero geometric fallbacks)
        val fgBmp = spFrogBmp
        if (fgBmp != null && fgBmp.width > 0 && fgBmp.height > 0) {
            for (fr in frogs) {
                val s = d * 1.12f
                val fy = fr.y - fr.jumpY
                val stretch = (fr.jumpY / (38f * s)).coerceIn(0f, 1f)
                val breath = sin(t * 3.1f + fr.padIdx) * 0.03f
                val inAir = fr.jumpY > 1f * d
                val pitch = if (inAir) (-fr.jumpVy / (240f * d)).coerceIn(-0.45f, 0.45f) else -0.04f
                val croakNorm = if (fr.croakTimer < 0f) abs(sin(t * 18f)) else 0f
                val fw = 36f * s
                val fh = fw * (fgBmp.height.toFloat() / fgBmp.width.toFloat())

                val shA = (52f * max(0.35f, 1f - fr.jumpY / (55f * s))).toInt()
                p.style = Paint.Style.FILL
                p.color = Color.argb(shA, 0, 0, 0)
                rect.set(fr.x - fw * 0.34f, fr.y - 1.3f * s, fr.x + fw * 0.34f, fr.y + 4.3f * s)
                c.drawOval(rect, p)

                c.save()
                c.translate(fr.x, fy)
                c.scale(fr.dir * (1f + stretch * 0.08f), 1f - stretch * 0.04f + breath * 0.4f)
                c.rotate(pitch * 0.85f * 57.29578f)
                SpriteRig.drawFrog(c, fgBmp, pBg, srcRect, dstRect, -fw * 0.5f, -fh * 0.90f, fw, fh, inAir, stretch, croakNorm, t, fr.padIdx.toFloat())
                c.restore()
            }
        }
    }

    private fun drawTrees(c: Canvas) {
        for (tr in trees) {
            val sway = sin(t * 1.1f + tr.phase) * 3f * d + wind * 0.08f
            val s = tr.scale * d
            p.color = lerpColor(Color.rgb(104, 72, 54), Color.rgb(42, 30, 28), nightF * 0.65f)
            path.reset()
            path.moveTo(tr.x - 10f * s, tr.baseY)
            path.lineTo(tr.x - 5f * s + sway * 0.5f, tr.baseY - 76f * s)
            path.lineTo(tr.x + 5f * s + sway * 0.5f, tr.baseY - 76f * s)
            path.lineTo(tr.x + 10f * s, tr.baseY)
            path.close()
            c.drawPath(path, p)

            val canopyA = when (sceneIdx) {
                0 -> Color.rgb(255, 192, 214)
                3 -> Color.rgb(255, 232, 240)
                2, 4 -> Color.rgb(112, 188, 108)
                else -> Color.rgb(122, 198, 114)
            }
            val canopyB = when (sceneIdx) {
                0 -> Color.rgb(255, 224, 236)
                3 -> Color.rgb(172, 218, 152)
                else -> Color.rgb(156, 218, 134)
            }
            val aF = ((0.84f - nightF * 0.34f) * 255).toInt().coerceIn(70, 235)
            val cA = lerpColor(canopyA, Color.rgb(54, 48, 68), nightF * 0.62f)
            val cB = lerpColor(canopyB, Color.rgb(72, 64, 92), nightF * 0.62f)
            p.color = Color.argb(aF, Color.red(cA), Color.green(cA), Color.blue(cA))
            c.drawCircle(tr.x + sway, tr.baseY - 86f * s, 34f * s, p)
            c.drawCircle(tr.x - 25f * s + sway, tr.baseY - 72f * s, 24f * s, p)
            c.drawCircle(tr.x + 25f * s + sway, tr.baseY - 74f * s, 23f * s, p)
            p.color = Color.argb(aF, Color.red(cB), Color.green(cB), Color.blue(cB))
            c.drawCircle(tr.x - 7f * s + sway, tr.baseY - 96f * s, 20f * s, p)
            c.drawCircle(tr.x + 14f * s + sway, tr.baseY - 88f * s, 17f * s, p)
        }
    }

    private fun drawKites(c: Canvas) {
        for (k in kites) {
            p.color = Color.argb(120, 255, 255, 255)
            p.style = Paint.Style.STROKE
            p.strokeWidth = 1.2f * d
            path.reset()
            path.moveTo(k.anchorX, k.anchorY)
            path.quadTo((k.anchorX + k.x) * 0.5f, (k.anchorY + k.y) * 0.5f + 22f * d, k.x, k.y)
            c.drawPath(path, p)
            p.style = Paint.Style.FILL

            c.save()
            c.translate(k.x, k.y)
            c.rotate(sin(k.phase) * 14f + wind * 0.3f)
            val s = 18f * d * k.size
            p.color = k.colorA
            path.reset()
            path.moveTo(0f, -s * 1.2f); path.lineTo(s * 0.85f, 0f); path.lineTo(0f, s * 1.3f); path.lineTo(-s * 0.85f, 0f); path.close()
            c.drawPath(path, p)
            p.color = k.colorB
            path.reset()
            path.moveTo(0f, -s * 1.2f); path.lineTo(s * 0.85f, 0f); path.lineTo(0f, 0f); path.close()
            c.drawPath(path, p)
            // Tail bows
            p.strokeWidth = 1.6f * d
            p.style = Paint.Style.STROKE
            p.color = Color.argb(200, 255, 255, 255)
            path.reset()
            path.moveTo(0f, s * 1.3f)
            path.quadTo(sin(t * 6f + k.phase) * 10f * d, s * 2.2f, sin(t * 5f + k.phase) * 18f * d, s * 3.1f)
            c.drawPath(path, p)
            p.style = Paint.Style.FILL
            c.restore()
        }
    }

    private fun drawSettledPetals(c: Canvas) {
        for (sp in settledPetals) {
            c.save()
            c.translate(sp.x, sp.y)
            c.rotate(Math.toDegrees(sp.rot.toDouble()).toFloat())
            p.color = Color.argb((sp.alpha * 225).toInt().coerceIn(0, 255), Color.red(sp.color), Color.green(sp.color), Color.blue(sp.color))
            rect.set(-sp.size, -sp.size * 0.5f, sp.size, sp.size * 0.5f)
            c.drawOval(rect, p)
            c.restore()
        }
    }

    private fun drawFlowers(c: Canvas) {
        for (f in flowers) {
            val s = f.growth * f.scale
            if (s <= 0.05f) continue
            c.save()
            c.translate(f.x, f.groundY)
            c.rotate(Math.toDegrees(f.swayA.toDouble()).toFloat())
            val sh = f.stemH * s
            p.color = lerpColor(Color.rgb(66, 158, 72), Color.rgb(22, 62, 36), nightF * 0.6f)
            p.style = Paint.Style.STROKE
            p.strokeWidth = 2.4f * d * s
            c.drawLine(0f, 0f, 0f, -sh, p)
            p.style = Paint.Style.FILL
            // Leaves
            rect.set(-9f * d * s, -sh * 0.45f, 0f, -sh * 0.25f)
            c.drawOval(rect, p)
            rect.set(0f, -sh * 0.55f, 9f * d * s, -sh * 0.35f)
            c.drawOval(rect, p)
            // Bloom
            p.color = f.color
            val r = 6.2f * d * s
            if (f.kind == 0) {
                for (i in 0 until 5) {
                    val ang = (i * 72f) * PI.toFloat() / 180f
                    c.drawCircle(cos(ang) * r * 0.78f, -sh + sin(ang) * r * 0.78f, r * 0.68f, p)
                }
                p.color = f.accent
                c.drawCircle(0f, -sh, r * 0.45f, p)
            } else if (f.kind == 1) {
                // Tulip
                rect.set(-r, -sh - r * 1.15f, r, -sh + r * 0.7f)
                c.drawOval(rect, p)
                p.color = f.accent
                c.drawCircle(0f, -sh - r * 0.4f, r * 0.35f, p)
            } else {
                // Blossom cluster
                for (i in 0 until 6) {
                    val ang = (i * 60f) * PI.toFloat() / 180f
                    c.drawCircle(cos(ang) * r * 0.85f, -sh + sin(ang) * r * 0.85f, r * 0.52f, p)
                }
                p.color = f.accent
                c.drawCircle(0f, -sh, r * 0.42f, p)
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
            rect.set(fx + pawR * 0.4f - pawR * 1.25f, fy - pawR * 0.72f, fx + pawR * 0.4f + pawR * 1.25f, fy + pawR * 0.72f)
            c.drawOval(rect, p)
        }
    }

    private fun drawLadybugs(c: Canvas) {
        for (lb in ladybugs) {
            val ly = lb.groundY - lb.flyY - 2f * d
            val s = d * 1.06f
            val step = sin(t * 14f + lb.x * 0.2f) * 0.9f * s
            c.save()
            c.translate(lb.x, ly)
            c.scale(lb.dir, 1f)
            if (lb.flying) {
                p.color = Color.argb(145, 255, 255, 255)
                val fl = sin(t * 36f + lb.phase) * 2f * s
                c.drawCircle(-3f * s, -6f * s + fl, 4.8f * s, p)
                c.drawCircle(3f * s, -6f * s - fl, 4.8f * s, p)
            }
            // Tiny articulated moving legs
            p.style = Paint.Style.STROKE; p.color = Color.rgb(17, 24, 39); p.strokeWidth = 0.9f * s
            for (li in -1..1) {
                c.drawLine(li * 2.2f * s, 0f, li * 2.8f * s + (if (li % 2 == 0) step else -step), 2f * s, p)
            }
            p.style = Paint.Style.FILL
            // Glossy red elytra
            p.color = Color.rgb(220, 38, 38)
            rect.set(-4.8f * s, -4.8f * s, 4.8f * s, 4.8f * s)
            c.drawArc(rect, 180f, 180f, true, p)
            p.color = Color.argb(90, 255, 255, 255)
            rect.set(-3.2f * s, -4.1f * s, 0.8f * s, -2.3f * s)
            c.drawOval(rect, p)
            p.color = Color.rgb(17, 24, 39)
            c.drawCircle(3.8f * s, -0.6f * s, 1.9f * s, p)
            c.drawCircle(-1.8f * s, -2.2f * s, 0.9f * s, p)
            c.drawCircle(1.1f * s, -2.7f * s, 0.9f * s, p)
            c.drawCircle(-3.1f * s, -1f * s, 0.65f * s, p)
            p.style = Paint.Style.STROKE; p.strokeWidth = 0.7f * s
            c.drawLine(5.2f * s, -1.6f * s, 7f * s, -3f * s, p)
            p.style = Paint.Style.FILL
            c.restore()
        }
    }

    private fun drawGardeners(c: Canvas) {
        p.style = Paint.Style.FILL
        for (g in gardeners) {
            val isWoman = (g.outfit % 2) == 1
            val bmp = if (isWoman) spGardenerWomanBmp else spGardenerManBmp
            if (bmp == null || bmp.width <= 0 || bmp.height <= 0) continue
            val s = g.size * d * 1.15f
            val gy = g.groundY - g.jumpY
            val walking = g.state == 0 && g.pauseTimer <= 0f
            val ph = g.phase
            val bob = if (walking) abs(sin(ph)) * 3.0f * s else sin(t * 2.0f + g.outfit) * 0.8f * s
            val swayRot = if (walking) sin(ph) * 0.055f else sin(t * 1.6f + g.outfit) * 0.025f
            val gh = (if (isWoman) 74f else 78f) * s
            val gw = gh * (bmp.width.toFloat() / bmp.height.toFloat())

            // Picnic blanket
            if (g.state == 2) {
                p.color = Color.rgb(217, 83, 79)
                c.drawRect(g.x - 24f * s, g.groundY - 3f * s, g.x + 24f * s, g.groundY + 3f * s, p)
                p.color = Color.rgb(250, 248, 245)
                for (bx in -20..16 step 10) {
                    c.drawRect(g.x + bx * s, g.groundY - 3f * s, g.x + (bx + 5) * s, g.groundY + 3f * s, p)
                }
            }
            val shS = (1f - g.jumpY / (160f * d)).coerceIn(0.35f, 1f)
            p.color = Color.argb((56f * shS).toInt(), 0, 0, 0)
            rect.set(g.x - 16f * s * shS, g.groundY + 2f * s - 3.6f * s * shS, g.x + 16f * s * shS, g.groundY + 2f * s + 3.6f * s * shS)
            c.drawOval(rect, p)

            c.save()
            c.translate(g.x, gy - bob)
            c.scale(g.dir, 1f)
            c.rotate((swayRot * 0.45f + (if (g.state == 1 && g.mode == 0) 0.04f else 0f)) * 57.29578f)
            if (isWoman) {
                SpriteRig.drawGardenerWoman(c, bmp, pBg, srcRect, dstRect, -gw * 0.5f, -gh * 0.96f, gw, gh, ph, walking, t)
            } else {
                SpriteRig.drawGardenerMan(c, bmp, pBg, srcRect, dstRect, -gw * 0.5f, -gh * 0.96f, gw, gh, ph, walking, g.state == 1 && g.mode == 0, t)
            }

            // Gentle watering droplets when tending flowers
            if (g.state == 1 && g.mode == 0 && !isWoman) {
                p.color = Color.argb(209, 125, 211, 252)
                for (k in 0..3) {
                    val dtDrop = (t * 2.2f + k * 0.25f) % 1f
                    c.drawCircle(gw * 0.42f + dtDrop * 5f * s, -gh * 0.36f + dtDrop * 20f * s, 1.4f * s, p)
                }
            }
            c.restore()
        }
    }

    private fun drawRabbits(c: Canvas) {
        val bmp = spRabbitBmp ?: return
        if (bmp.width <= 0 || bmp.height <= 0) return
        p.style = Paint.Style.FILL
        for (rb in rabbits) {
            val s = rb.size * d * 1.15f
            val ry = rb.groundY - rb.hopY
            val air = rb.hopY > 1f * d
            val breath = sin(t * 3.2f + rb.coat) * 0.03f
            val rw = 52f * s
            val rh = rw * (bmp.height.toFloat() / bmp.width.toFloat())
            val shScale = (1f - rb.hopY / (120f * d)).coerceIn(0.35f, 1f)

            p.color = Color.argb((56f * shScale).toInt(), 0, 0, 0)
            rect.set(rb.x - rw * 0.34f * shScale, rb.groundY + 1.5f * s - 3.8f * s * shScale, rb.x + rw * 0.34f * shScale, rb.groundY + 1.5f * s + 3.8f * s * shScale)
            c.drawOval(rect, p)

            c.save()
            c.translate(rb.x, ry)
            c.scale(rb.dir, 1f)
            if (rb.state == 3) {
                c.translate(0f, -rh * 0.45f)
                c.rotate(sin(t * 14f) * 8.0f)
                c.translate(0f, rh * 0.45f)
            } else if (air) {
                val pitchDeg = ((rb.hopVy / (520f * d)).coerceIn(-0.32f, 0.28f)) * 57.29578f
                c.rotate(pitchDeg)
                c.scale(1.06f, 0.96f)
            } else if (rb.crouchTimer > 0f) {
                c.scale(1.10f, 0.84f)
            } else if (rb.recoverTimer > 0f) {
                val sq = (rb.recoverTimer / 0.28f).coerceIn(0f, 1f)
                c.scale(1f + sq * 0.09f, 1f - sq * 0.11f)
            } else {
                c.scale(1f + breath * 0.5f, 1f + breath)
            }
            SpriteRig.drawRabbit(c, bmp, pBg, srcRect, dstRect, -rw * 0.5f, -rh * 0.90f, rw, rh, t * 10f + rb.coat, air, t, rb.coat.toFloat())
            c.restore()
        }
    }

    private fun drawDeadDucks(c: Canvas) {
        val s = d * 1.05f
        p.style = Paint.Style.FILL
        for (dk in ducks) {
            if (dk.alive) continue
            val isMom = dk.isMother
            val bmp = if (isMom) spDuckMomBmp else spDucklingBmp
            if (bmp == null || bmp.width <= 0 || bmp.height <= 0) continue
            val fade = if (dk.landed && dk.deadTimer > 1.55f) max(0f, 1f - (dk.deadTimer - 1.55f) / 0.45f) else 1f
            if (fade <= 0.01f) continue
            val dw = (if (isMom) 56f else 32f) * s
            val dh = dw * (bmp.height.toFloat() / bmp.width.toFloat())

            if (dk.landed) {
                p.color = Color.argb((56f * fade).toInt(), 0, 0, 0)
                rect.set(dk.x - dw * 0.36f, dk.floorY + 2f * s - 3.2f * s, dk.x + dw * 0.36f, dk.floorY + 2f * s + 3.2f * s)
                c.drawOval(rect, p)
            }

            c.save()
            c.translate(dk.x, dk.y - (if (dk.landed) dh * 0.35f else 0f))
            c.scale(dk.dir, 1f)
            c.rotate(dk.rot)
            pBg.alpha = (fade * 255f).toInt().coerceIn(0, 255)
            dstRect.set(-dw * 0.5f, -dh * 0.5f, dw * 0.5f, dh * 0.5f)
            c.drawBitmap(bmp, null, dstRect, pBg)
            pBg.alpha = 255
            c.restore()
        }
    }

    private fun drawButterflies(c: Canvas) {
        for (b in butterflies) {
            val s = b.size * d * 1.08f
            val flap1 = abs(cos(b.wingPhase))
            val flap2 = abs(cos(b.wingPhase - 0.35f))
            c.save()
            c.translate(b.x, b.y)
            c.rotate(atan2(b.vy, if (abs(b.vx) > 0.01f) b.vx else 1f) * 12.6f)
            for (side in floatArrayOf(-1f, 1f)) {
                // Forewing
                c.save()
                c.scale(side * (0.22f + flap1 * 0.78f), 1f)
                p.color = b.colorA
                path.reset()
                path.moveTo(0f, -1f * s)
                path.cubicTo(6f * s, -12f * s, 16f * s, -8f * s, 13f * s, -0.5f * s)
                path.cubicTo(9f * s, 1.5f * s, 3f * s, 1f * s, 0f, 0f)
                path.close()
                c.drawPath(path, p)
                p.color = b.colorB
                rect.set(2.9f * s, -6.9f * s, 10.1f * s, -2.1f * s)
                c.drawOval(rect, p)
                c.restore()
                // Hindwing with phase lag
                c.save()
                c.scale(side * (0.25f + flap2 * 0.75f), 1f)
                p.color = b.colorA
                rect.set(-0.7f * s, -0.4f * s, 11.7f * s, 8.8f * s)
                c.drawOval(rect, p)
                p.color = b.colorB
                c.drawCircle(5f * s, 4f * s, 2.1f * s, p)
                c.restore()
            }
            // Segmented body & curled antennae
            p.color = Color.rgb(36, 26, 22)
            rect.set(-1.3f * s, -6.4f * s, 1.3f * s, 6.4f * s)
            c.drawOval(rect, p)
            p.style = Paint.Style.STROKE; p.strokeWidth = 0.8f * s
            path.reset(); path.moveTo(-0.4f * s, -5.8f * s); path.quadTo(-3f * s, -10.5f * s, -4.2f * s, -9.8f * s)
            c.drawPath(path, p)
            path.reset(); path.moveTo(0.4f * s, -5.8f * s); path.quadTo(3f * s, -10.5f * s, 4.2f * s, -9.8f * s)
            c.drawPath(path, p)
            p.style = Paint.Style.FILL
            c.restore()
        }
    }

    private fun drawBees(c: Canvas) {
        for (be in bees) {
            val s = d * 1.05f
            c.save()
            c.translate(be.x, be.y)
            c.scale(be.dir, 1f)
            val wOff = sin(be.phase) * 2.2f * s
            p.color = Color.argb(188, 240, 250, 255)
            rect.set(-5.8f * s, -7.2f * s + wOff, 3.4f * s, -2.4f * s + wOff)
            c.drawOval(rect, p)
            p.color = Color.argb(143, 224, 242, 254)
            rect.set(-2.8f * s, -5.9f * s - wOff * 0.7f, 4.4f * s, -2.1f * s - wOff * 0.7f)
            c.drawOval(rect, p)
            // Dangling legs
            p.style = Paint.Style.STROKE; p.color = Color.rgb(30, 41, 59); p.strokeWidth = 0.9f * s
            c.drawLine(-1f * s, 2.8f * s, -2f * s, 5.2f * s, p)
            c.drawLine(1.5f * s, 2.8f * s, 1.8f * s, 5f * s, p)
            p.style = Paint.Style.FILL
            // Stinger + fuzzy striped abdomen + head & antennae
            p.color = Color.rgb(30, 41, 59)
            path.reset(); path.moveTo(-5f * s, 0f); path.lineTo(-7.2f * s, 0.4f * s); path.lineTo(-5f * s, 1f * s); path.close()
            c.drawPath(path, p)
            p.color = Color.rgb(250, 204, 21)
            rect.set(-5.7f * s, -3.7f * s, 4.9f * s, 3.7f * s)
            c.drawOval(rect, p)
            p.color = Color.rgb(30, 41, 59)
            c.drawRect(-3.2f * s, -3f * s, -1.7f * s, 3f * s, p)
            c.drawRect(-0.2f * s, -3.5f * s, 1.4f * s, 3.5f * s, p)
            c.drawCircle(4.8f * s, -0.4f * s, 2.2f * s, p)
            p.style = Paint.Style.STROKE; p.strokeWidth = 0.7f * s
            c.drawLine(6f * s, -1.8f * s, 8.2f * s, -4f * s, p)
            p.style = Paint.Style.FILL
            c.restore()
        }
    }

    private fun drawBirds(c: Canvas) {
        for (i in birds.indices) {
            val bd = birds[i]
            val useRobin = (i % 2) == 1
            val bmp = if (useRobin) spBirdRobinBmp else spBirdBlueBmp
            if (bmp == null || bmp.width <= 0 || bmp.height <= 0) continue
            val s = bd.size * d * 1.15f
            val flap = sin(bd.wingPhase)
            val bobY = flap * 2.8f * s
            val pitch = flap * 0.08f
            val dir = if (bd.vx >= 0f) 1f else -1f
            val bw = (if (useRobin) 44f else 42f) * s
            val bh = bw * (bmp.height.toFloat() / bmp.width.toFloat())

            c.save()
            c.translate(bd.x, bd.y + bobY)
            c.scale(dir, 1f)
            c.rotate(pitch * 57.29578f)
            if (useRobin) {
                SpriteRig.drawBirdRobin(c, bmp, pBg, srcRect, dstRect, -bw * 0.5f, -bh * 0.5f, bw, bh, bd.wingPhase)
            } else {
                SpriteRig.drawBirdBlue(c, bmp, pBg, srcRect, dstRect, -bw * 0.5f, -bh * 0.5f, bw, bh, bd.wingPhase)
            }
            c.restore()
        }
    }

    private fun drawDandelions(c: Canvas) {
        for (ds in dandelions) {
            c.save()
            c.translate(ds.x, ds.y)
            c.rotate(Math.toDegrees(ds.rot.toDouble()).toFloat())
            val s = ds.scale * d
            p.color = Color.argb(190, 255, 255, 245)
            p.style = Paint.Style.STROKE
            p.strokeWidth = 1f * d
            c.drawLine(0f, 0f, 0f, 10f * s, p)
            for (i in -2..2) {
                c.drawLine(0f, 0f, i * 2.8f * s, -5.5f * s, p)
            }
            p.style = Paint.Style.FILL
            p.color = Color.rgb(168, 134, 92)
            c.drawCircle(0f, 10f * s, 1.3f * s, p)
            c.restore()
        }
    }

    private fun drawPollen(c: Canvas) {
        for (pd in pollen) {
            val twinkle = 0.65f + 0.35f * sin(pd.phase)
            p.color = Color.argb((pd.alpha * twinkle * 210).toInt().coerceIn(0, 255), 255, 242, 168)
            c.drawCircle(pd.x, pd.y, pd.r, p)
        }
    }

    private fun drawFireflies(c: Canvas) {
        for (ff in fireflies) {
            val glow = 0.35f + 0.65f * max(0f, sin(ff.phase))
            val a = (nightF * glow * 235).toInt().coerceIn(0, 255)
            p.color = Color.argb(a / 4, 255, 240, 130)
            c.drawCircle(ff.x, ff.y, ff.r * 3.4f, p)
            p.color = Color.argb(a, 255, 250, 178)
            c.drawCircle(ff.x, ff.y, ff.r, p)
        }
    }

    private fun drawBubbles(c: Canvas) {
        for (b in bubbles) {
            val fade = (1f - (b.life / b.maxLife)).coerceIn(0f, 1f)
            val a = (fade * 145).toInt()
            p.color = Color.argb(a / 3, 210, 242, 255)
            c.drawCircle(b.x, b.y, b.r, p)
            p.style = Paint.Style.STROKE
            p.strokeWidth = 1.4f * d
            p.color = Color.argb(a, 255, 224, 248)
            c.drawCircle(b.x, b.y, b.r, p)
            p.style = Paint.Style.FILL
            p.color = Color.argb((fade * 210).toInt(), 255, 255, 255)
            c.drawCircle(b.x - b.r * 0.34f, b.y - b.r * 0.34f, b.r * 0.22f, p)
        }
    }

    private fun drawPetals(c: Canvas) {
        for (pt in petals) {
            c.save()
            c.translate(pt.x, pt.y)
            c.rotate(Math.toDegrees(pt.rot.toDouble()).toFloat())
            p.color = Color.argb((195 + pt.depth * 55).toInt().coerceIn(0, 255), Color.red(pt.color), Color.green(pt.color), Color.blue(pt.color))
            rect.set(-pt.size, -pt.size * 0.55f, pt.size, pt.size * 0.55f)
            c.drawOval(rect, p)
            c.restore()
        }
    }

    private fun drawRain(c: Canvas) {
        p.style = Paint.Style.STROKE
        p.strokeWidth = 1.3f * d
        val dx = wind * 0.12f
        for (rd in rainDrops) {
            p.color = Color.argb((rd.alpha * 220).toInt(), 210, 234, 255)
            c.drawLine(rd.x, rd.y, rd.x + dx, rd.y + rd.len, p)
        }
        p.style = Paint.Style.FILL
    }

    private fun drawVinesAndDew(c: Canvas) {
        val stemCol = lerpColor(Color.rgb(66, 148, 72), Color.rgb(24, 58, 36), nightF * 0.6f)
        for (vn in vines) {
            val sway = sin(t * 1.4f + vn.swayPhase) * 9f * d + wind * 0.28f
            p.style = Paint.Style.STROKE
            p.strokeWidth = 2.4f * d
            p.color = stemCol
            path.reset()
            path.moveTo(vn.x, 0f)
            path.quadTo(vn.x + sway * 0.4f, vn.len * 0.5f, vn.x + sway, vn.len)
            c.drawPath(path, p)
            p.style = Paint.Style.FILL
            for (i in 1..vn.nodes) {
                val q = i.toFloat() / vn.nodes
                val nx = vn.x + sway * q * q
                val ny = vn.len * q
                p.color = stemCol
                c.drawCircle(nx - 4f * d, ny, 3.6f * d, p)
                c.drawCircle(nx + 4f * d, ny, 3.6f * d, p)
                if (vineStyle != 2 && i % 2 == 0) {
                    p.color = vn.budsColor
                    c.drawCircle(nx, ny + 2f * d, 4.4f * d, p)
                }
            }
        }
        if (dewOn) {
            for (dw in dewDrops) {
                p.color = Color.argb(215, 224, 248, 255)
                c.drawCircle(dw.x, dw.y, dw.r, p)
                p.color = Color.WHITE
                c.drawCircle(dw.x - dw.r * 0.3f, dw.y - dw.r * 0.3f, dw.r * 0.35f, p)
            }
        }
    }

    private fun drawRipples(c: Canvas) {
        p.style = Paint.Style.STROKE
        p.strokeWidth = 1.6f * d
        for (rp in ripples) {
            p.color = Color.argb((rp.alpha * 220).toInt().coerceIn(0, 255), Color.red(rp.color), Color.green(rp.color), Color.blue(rp.color))
            rect.set(rp.x - rp.r, rp.y - rp.r * 0.42f, rp.x + rp.r, rp.y + rp.r * 0.42f)
            c.drawOval(rect, p)
        }
        p.style = Paint.Style.FILL
    }

    private fun drawSparks(c: Canvas) {
        for (sk in sparks) {
            val a = ((1f - sk.life / sk.maxLife) * 240).toInt().coerceIn(0, 255)
            p.color = Color.argb(a, Color.red(sk.color), Color.green(sk.color), Color.blue(sk.color))
            c.drawCircle(sk.x, sk.y, sk.size * (1f - sk.life / sk.maxLife * 0.5f), p)
        }
    }

    private fun drawNotePops(c: Canvas) {
        p.textAlign = Paint.Align.CENTER
        for (np in notePops) {
            val a = ((1f - np.life / np.maxLife) * 255).toInt().coerceIn(0, 255)
            p.textSize = np.size
            p.color = Color.argb(a, Color.red(np.color), Color.green(np.color), Color.blue(np.color))
            c.drawText(np.text, np.x, np.y, p)
        }
    }

    private fun drawLawnMower(c: Canvas) {
        // 1. Warm exhaust steam & subtle smoke puffs
        p.style = Paint.Style.FILL
        for (sm in mowerSmoke) {
            val pLife = sm.life / sm.maxLife
            val fadeIn = min(1f, pLife / 0.14f)
            val fadeOut = max(0f, 1f - pLife)
            val aF = fadeIn * fadeOut * (if (sm.kind == 1) 0.34f else 0.44f)
            val a = (aF * 255f).toInt().coerceIn(0, 140)
            p.color = if (sm.kind == 1) Color.argb(a, 218, 224, 232) else Color.argb(a, 248, 250, 252)
            c.drawCircle(sm.x, sm.y, sm.r, p)
            if (pLife < 0.5f) {
                p.color = Color.argb((a * 0.42f).toInt().coerceIn(0, 90), 255, 255, 255)
                c.drawCircle(sm.x - sm.r * 0.25f, sm.y - sm.r * 0.25f, sm.r * 0.5f, p)
            }
        }

        if (!mowerActive) return

        // Strict rule: never fall back to primitive geometric drawing if PNG assets are not loaded
        val bBmp = mowerBodyBmp
        val rwBmp = mowerWheelRearBmp
        val fwBmp = mowerWheelFrontBmp
        if (bBmp == null || rwBmp == null || fwBmp == null || bBmp.isRecycled || rwBmp.isRecycled || fwBmp.isRecycled) {
            return
        }

        val s = d * 1.48f
        val x = mowerX
        val gy = groundYAt(x)
        val slopeDeg = Math.toDegrees(mowerSmoothSlope.toDouble()).toFloat()
        val vib = sin(t * 42f) * 0.28f * s
        val chY = mowerSuspY + vib

        // Exact verified anchors on mower_body_drawn.png (1033x813, aspect 1.2706)
        val bw = 152f * d
        val bh = bw / 1.2706f
        val left = -bw * 0.5f
        val top = -bh * 0.9877f
        val rwX = left + 0.2735f * bw
        val rwY = top + 0.8223f * bh
        val rwR = 0.1302f * bw
        val rwDrawR = 0.1333f * bw
        val fwX = left + 0.8320f * bw
        val fwY = top + 0.8635f * bh
        val fwR = 0.0987f * bw
        val fwDrawR = 0.1018f * bw
        val hlX = left + 0.9051f * bw
        val hlY = top + 0.5542f * bh + chY
        val tlX = left + 0.1655f * bw
        val tlY = top + 0.6255f * bh + chY
        val suspTiltDeg = Math.toDegrees(((mowerSeatY - mowerSuspY) * 0.007f).coerceIn(-0.036f, 0.036f).toDouble()).toFloat()

        // Soft ground contact shadow anchored directly to meadow contour
        p.color = Color.argb(66, 0, 0, 0)
        rect.set(x - bw * 0.43f, gy + 2.4f * d - 5.2f * d, x + bw * 0.43f, gy + 2.4f * d + 5.2f * d)
        c.drawOval(rect, p)
        p.color = Color.argb(33, 0, 0, 0)
        rect.set(x - bw * 0.49f, gy + 3.2f * d - 7.5f * d, x + bw * 0.49f, gy + 3.2f * d + 7.5f * d)
        c.drawOval(rect, p)

        c.save()
        c.translate(x, gy)
        c.rotate(slopeDeg)
        c.scale(mowerDir, 1f)

        // Dusk/night layered flat headlight beam cone (zero gradient allocations)
        if (nightF > 0.18f || duskF > 0.3f) {
            val gA = min(0.46f, max(nightF * 0.44f, duskF * 0.24f))
            p.color = Color.argb((gA * 97f).toInt().coerceIn(0, 95), 255, 244, 178)
            path.reset()
            path.moveTo(hlX, hlY - 4f * d)
            path.lineTo(hlX + 128f * d, hlY - 26f * d)
            path.lineTo(hlX + 128f * d, 10f * d)
            path.lineTo(hlX, hlY + 4f * d)
            path.close()
            c.drawPath(path, p)
            p.color = Color.argb((gA * 138f).toInt().coerceIn(0, 120), 255, 250, 210)
            path.reset()
            path.moveTo(hlX, hlY - 3f * d)
            path.lineTo(hlX + 80f * d, hlY - 14f * d)
            path.lineTo(hlX + 80f * d, 4f * d)
            path.lineTo(hlX, hlY + 3f * d)
            path.close()
            c.drawPath(path, p)
        }

        // Animated hand-drawn grass & clover swoosh layers behind rear wheel & curling up behind basket
        val gsBmp = mowerGrassSprayBmp?.takeIf { !it.isRecycled }
        var hasFrontClips = false
        for (cl in mowerClippings) {
            if (cl.p >= 0.28f) {
                hasFrontClips = true
                break
            }
        }

        if (gsBmp != null && mowerSprayAlpha > 0.03f) {
            // Low deck discharge swoosh behind rear wheel
            val chX = left + 0.44f * bw
            val chYLocal = top + 0.90f * bh
            val gw = bw * 0.26f
            val gh = gw / 1.2228f
            for (layer in 0..1) {
                val ph = mowerSprayPhase + layer * 2.1f
                val pulse = 0.5f + 0.5f * sin(ph)
                val lAlpha = mowerSprayAlpha * (if (layer == 0) 0.42f + 0.32f * pulse else 0.26f + 0.30f * (1f - pulse))
                val sc = (if (layer == 0) 0.84f else 0.72f) + pulse * 0.14f
                val shiftX = -gw * (0.76f + layer * 0.12f) - pulse * 5f * d
                val shiftY = -gh * 0.72f - pulse * 2.4f * d
                pBg.alpha = (lAlpha * 255f).toInt().coerceIn(0, 255)
                c.save()
                c.translate(chX + shiftX, chYLocal + shiftY)
                c.rotate(Math.toDegrees((-0.14f + sin(ph * 0.8f) * 0.08f).toDouble()).toFloat())
                c.scale(sc, sc)
                rect.set(-gw * 0.25f, -gh * 0.15f, gw * 0.75f, gh * 0.85f)
                c.drawBitmap(gsBmp, null, rect, pBg)
                c.restore()
            }

            // Hero flipped grass wave curling UP behind the olive basket toward the top rim
            val aw = bw * 0.348f
            val ah = aw / 1.2228f
            for (layer in 0..1) {
                val ph = mowerSprayPhase * 1.1f + layer * 2.6f
                val pulse = 0.5f + 0.5f * sin(ph)
                val lAlpha = mowerSprayAlpha * (if (layer == 0) 0.50f + 0.38f * pulse else 0.32f + 0.34f * (1f - pulse))
                val sc = (if (layer == 0) 0.96f else 0.88f) + pulse * 0.10f
                val liftY = -pulse * 3.8f * d
                val swayX = (-0.116f - layer * 0.012f) * bw - pulse * 1.6f * d
                pBg.alpha = (lAlpha * 255f).toInt().coerceIn(0, 255)
                c.save()
                c.translate(left + swayX + aw * 0.5f, top + 0.382f * bh + liftY + ah * 0.5f)
                c.rotate(Math.toDegrees((sin(ph * 0.9f) * 0.055f + 0.04f).toDouble()).toFloat())
                c.scale(-sc, sc)
                rect.set(-aw * 0.5f, -ah * 0.5f, aw * 0.5f, ah * 0.5f)
                c.drawBitmap(gsBmp, null, rect, pBg)
                c.restore()
            }
            pBg.alpha = 255
        }

        // Back-pass flying hand-drawn clippings emerging behind rear wheel / canvas bag
        if (gsBmp != null) {
            val iw = gsBmp.width.toFloat()
            val ih = gsBmp.height.toFloat()
            for (cl in mowerClippings) {
                if (cl.p < 0f || cl.p >= 0.28f) continue
                val tB = cl.p
                val inv = 1f - tB
                val ln = cl.lane
                val p0x = left + (0.045f + ln * 0.032f) * bw
                val p0y = top + (0.80f + ln * 0.030f) * bh
                val p1x = left + (-0.115f + ln * 0.040f) * bw
                val p1y = top + (0.56f - ln * 0.050f) * bh
                val p2x = left + (0.010f + ln * 0.042f) * bw
                val p2y = top + (0.27f + ln * 0.035f) * bh
                val p3x = left + (0.132f + ln * 0.038f) * bw
                val p3y = top + (0.625f + ln * 0.015f) * bh
                val bx = inv * inv * inv * p0x + 3f * inv * inv * tB * p1x + 3f * inv * tB * tB * p2x + tB * tB * tB * p3x
                val by = inv * inv * inv * p0y + 3f * inv * inv * tB * p1y + 3f * inv * tB * tB * p2y + tB * tB * tB * p3y
                val dx = 3f * inv * inv * (p1x - p0x) + 6f * inv * tB * (p2x - p1x) + 3f * tB * tB * (p3x - p2x)
                val dy = 3f * inv * inv * (p1y - p0y) + 6f * inv * tB * (p2y - p1y) + 3f * tB * tB * (p3y - p2y)
                val tang = kotlin.math.atan2(dy.toDouble(), dx.toDouble()).toFloat()
                val si = cl.sprite
                val sx = (mowerClipU0[si] * iw).toInt()
                val sy = (mowerClipV0[si] * ih).toInt()
                val sw = (mowerClipUW[si] * iw).toInt()
                val sh = (mowerClipVH[si] * ih).toInt()
                val maxDim = max(sw, sh).toFloat()
                val ds = (bw * 0.095f * cl.scale * (0.85f + sin(tB * Math.PI.toFloat()) * 0.30f)) / max(1f, maxDim)
                val dw = sw * ds
                val dh = sh * ds
                val fadeIn = min(1f, tB / 0.12f)
                pBg.alpha = (fadeIn * 0.96f * 255f).toInt().coerceIn(0, 255)
                srcRect.set(sx, sy, sx + sw, sy + sh)
                dstRect.set(-dw * 0.5f, -dh * 0.5f, dw * 0.5f, dh * 0.5f)
                c.save()
                c.translate(bx, by)
                c.rotate(Math.toDegrees((tang + cl.phase + tB * cl.spin + sin(tB * 9f + cl.phase) * 0.25f).toDouble()).toFloat())
                c.drawBitmap(gsBmp, srcRect, dstRect, pBg)
                c.restore()
            }
            pBg.alpha = 255
        }

        // 2. Real rotating rear & front HD wheel bitmaps glued strictly to ground plane
        c.save()
        c.translate(rwX, rwY)
        c.rotate(Math.toDegrees(mowerWheelAng.toDouble()).toFloat())
        rect.set(-rwDrawR, -rwDrawR, rwDrawR, rwDrawR)
        c.drawBitmap(rwBmp, null, rect, pBg)
        c.restore()

        c.save()
        c.translate(fwX, fwY)
        c.rotate(Math.toDegrees((mowerWheelAng * (rwR / fwR)).toDouble()).toFloat())
        rect.set(-fwDrawR, -fwDrawR, fwDrawR, fwDrawR)
        c.drawBitmap(fwBmp, null, rect, pBg)
        c.restore()

        // 3. Hand-drawn gardener & classic red tractor body on spring suspension + basket grass entry
        c.save()
        c.translate(0f, chY)
        c.rotate(suspTiltDeg)
        rect.set(left, top, left + bw, top + bh)
        c.drawBitmap(bBmp, null, rect, pBg)

        // 3a. Fresh hand-drawn cut grass mound peeking inside the olive basket cavity
        if (gsBmp != null && mowerBasketFill > 0.05f) {
            c.save()
            path.reset()
            path.moveTo(left + 0.056f * bw, top + 0.563f * bh)
            path.lineTo(left + 0.110f * bw, top + 0.534f * bh)
            path.lineTo(left + 0.145f * bw, top + 0.547f * bh)
            path.lineTo(left + 0.228f * bw, top + 0.585f * bh)
            path.lineTo(left + 0.180f * bw, top + 0.595f * bh)
            path.lineTo(left + 0.157f * bw, top + 0.612f * bh)
            path.lineTo(left + 0.103f * bw, top + 0.590f * bh)
            path.close()
            c.clipPath(path)
            val fillBob = sin(mowerSprayPhase * 1.6f) * mowerSprayAlpha * 1.6f * d
            val fillRise = mowerBasketFill * 0.036f * bh
            val mw = bw * 0.20f
            val mh = mw * (0.29f / 0.46f)
            val sx = (gsBmp.width * 0.34f).toInt()
            val sy = (gsBmp.height * 0.69f).toInt()
            val sw = (gsBmp.width * 0.46f).toInt()
            val sh = (gsBmp.height * 0.29f).toInt()
            srcRect.set(sx, sy, sx + sw, sy + sh)
            dstRect.set(
                left + 0.042f * bw,
                top + 0.555f * bh - fillRise + fillBob,
                left + 0.042f * bw + mw,
                top + 0.555f * bh - fillRise + fillBob + mh
            )
            pBg.alpha = (min(0.95f, 0.45f + mowerBasketFill * 0.5f) * 255f).toInt().coerceIn(0, 255)
            c.drawBitmap(gsBmp, srcRect, dstRect, pBg)
            pBg.alpha = 255
            c.restore()
        }

        // 3b. Over-the-top grass wave crest & flying blades/clovers plunging cleanly BEHIND the front basket lip
        if (gsBmp != null && (mowerSprayAlpha > 0.03f || hasFrontClips)) {
            c.save()
            path.reset()
            path.moveTo(left - 0.42f * bw, top - 0.35f * bh)
            path.lineTo(left + 0.36f * bw, top - 0.35f * bh)
            path.lineTo(left + 0.36f * bw, top + 0.585f * bh)
            path.lineTo(left + 0.228f * bw, top + 0.585f * bh)
            path.lineTo(left + 0.180f * bw, top + 0.595f * bh)
            path.lineTo(left + 0.157f * bw, top + 0.612f * bh)
            path.lineTo(left + 0.103f * bw, top + 0.590f * bh)
            path.lineTo(left + 0.056f * bw, top + 0.563f * bh)
            path.lineTo(left + 0.044f * bw, top + 0.565f * bh)
            path.lineTo(left + 0.031f * bw, top + 0.664f * bh)
            path.lineTo(left + 0.010f * bw, top + 0.850f * bh)
            path.lineTo(left - 0.42f * bw, top + 0.850f * bh)
            path.close()
            c.clipPath(path)

            if (mowerSprayAlpha > 0.03f) {
                val cw = bw * 0.329f
                val ch = cw / 1.2228f
                val ph = mowerSprayPhase * 1.1f
                val pulse = 0.5f + 0.5f * sin(ph)
                val crestAlpha = mowerSprayAlpha * (0.68f + 0.30f * pulse)
                val liftY = -pulse * 3.0f * d
                val sc = 0.96f + pulse * 0.07f
                srcRect.set(0, 0, gsBmp.width, (gsBmp.height * 0.66f).toInt())
                dstRect.set(-cw * 0.5f, -ch * 0.5f, cw * 0.5f, -ch * 0.5f + ch * 0.66f)
                pBg.alpha = (crestAlpha * 255f).toInt().coerceIn(0, 255)
                c.save()
                c.translate(left - 0.097f * bw + cw * 0.5f, top + 0.386f * bh + liftY + ch * 0.5f)
                c.rotate(Math.toDegrees((sin(ph * 0.9f) * 0.05f + 0.05f).toDouble()).toFloat())
                c.scale(-sc, sc)
                c.drawBitmap(gsBmp, srcRect, dstRect, pBg)
                c.restore()
            }

            // Front-pass hand-drawn grass blades, leaves & clovers arching over rim and disappearing inside basket
            val iw = gsBmp.width.toFloat()
            val ih = gsBmp.height.toFloat()
            for (cl in mowerClippings) {
                if (cl.p < 0.28f) continue
                val tB = cl.p
                val inv = 1f - tB
                val ln = cl.lane
                val p0x = left + (0.045f + ln * 0.032f) * bw
                val p0y = top + (0.80f + ln * 0.030f) * bh
                val p1x = left + (-0.115f + ln * 0.040f) * bw
                val p1y = top + (0.56f - ln * 0.050f) * bh
                val p2x = left + (0.010f + ln * 0.042f) * bw
                val p2y = top + (0.27f + ln * 0.035f) * bh
                val p3x = left + (0.132f + ln * 0.038f) * bw
                val p3y = top + (0.625f + ln * 0.015f) * bh
                val bx = inv * inv * inv * p0x + 3f * inv * inv * tB * p1x + 3f * inv * tB * tB * p2x + tB * tB * tB * p3x
                val by = inv * inv * inv * p0y + 3f * inv * inv * tB * p1y + 3f * inv * tB * tB * p2y + tB * tB * tB * p3y
                val dx = 3f * inv * inv * (p1x - p0x) + 6f * inv * tB * (p2x - p1x) + 3f * tB * tB * (p3x - p2x)
                val dy = 3f * inv * inv * (p1y - p0y) + 6f * inv * tB * (p2y - p1y) + 3f * tB * tB * (p3y - p2y)
                val tang = kotlin.math.atan2(dy.toDouble(), dx.toDouble()).toFloat()
                val si = cl.sprite
                val sx = (mowerClipU0[si] * iw).toInt()
                val sy = (mowerClipV0[si] * ih).toInt()
                val sw = (mowerClipUW[si] * iw).toInt()
                val sh = (mowerClipVH[si] * ih).toInt()
                val maxDim = max(sw, sh).toFloat()
                val ds = (bw * 0.095f * cl.scale * (0.85f + sin(tB * Math.PI.toFloat()) * 0.30f)) / max(1f, maxDim)
                val dw = sw * ds
                val dh = sh * ds
                val fadeOut = if (tB > 0.88f) max(0f, (1f - tB) / 0.12f) else 1f
                pBg.alpha = (fadeOut * 0.96f * 255f).toInt().coerceIn(0, 255)
                srcRect.set(sx, sy, sx + sw, sy + sh)
                dstRect.set(-dw * 0.5f, -dh * 0.5f, dw * 0.5f, dh * 0.5f)
                c.save()
                c.translate(bx, by)
                c.rotate(Math.toDegrees((tang + cl.phase + tB * cl.spin + sin(tB * 9f + cl.phase) * 0.25f).toDouble()).toFloat())
                c.drawBitmap(gsBmp, srcRect, dstRect, pBg)
                c.restore()
            }
            pBg.alpha = 255
            c.restore()
        }

        c.restore()

        // Subtle dusk/night headlight lens & ruby rear taillight glow
        if (nightF > 0.16f || duskF > 0.28f) {
            val bulbA = min(0.85f, max(nightF * 0.85f, duskF * 0.45f))
            p.color = Color.argb((bulbA * 255f).toInt().coerceIn(0, 220), 255, 248, 196)
            c.drawCircle(hlX + 1.5f * d, hlY, 3.6f * d, p)
            p.color = Color.argb((bulbA * 184f).toInt().coerceIn(0, 175), 255, 70, 70)
            c.drawCircle(tlX, tlY, 3.8f * d, p)
            p.color = Color.argb((bulbA * 140f).toInt().coerceIn(0, 140), 255, 160, 160)
            c.drawCircle(tlX, tlY, 1.9f * d, p)
        }

        c.restore()
    }
}
