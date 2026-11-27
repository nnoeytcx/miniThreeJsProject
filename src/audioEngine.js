/**
 * Web Audio synthesizer, cassette sound effects, URL preview player,
 * local audio player, and real-time FFT analyzer for SIDE-A Tape Shop.
 */

const SYNTH_RECIPES = [
    {
        // 0: Midnight Velvet (Lo-Fi Synthwave)
        bpm: 92,
        scale: [174.61, 207.65, 233.08, 261.63, 311.13, 349.23, 415.30, 523.25],
        chords: [
            [174.61, 207.65, 261.63, 311.13],
            [138.59, 174.61, 207.65, 261.63],
            [116.54, 138.59, 174.61, 207.65],
            [130.81, 155.56, 196.00, 233.08]
        ],
        bassPattern: [0, -1, 0, -1, -1, 0, 2, -1, 0, -1, 0, -1, 3, -1, 2, -1],
        arpPattern: [0, 2, 4, 5, 4, 2, 7, 5, 1, 3, 4, 6, 5, 4, 2, 0],
        kickSteps: [1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 1, 0, 0, 0, 0],
        snareSteps: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
        hatSteps: [1, 0, 1, 1, 1, 0, 1, 0, 1, 0, 1, 1, 1, 0, 1, 1]
    },
    {
        // 1: Solaris Pulse (Melodic House)
        bpm: 118,
        scale: [146.83, 174.61, 196.00, 220.00, 261.63, 293.66, 349.23, 440.00],
        chords: [
            [146.83, 174.61, 220.00, 261.63],
            [116.54, 146.83, 174.61, 220.00],
            [130.81, 164.81, 196.00, 246.94],
            [110.00, 130.81, 164.81, 196.00]
        ],
        bassPattern: [0, -1, 0, 0, -1, 0, 4, -1, 0, -1, 0, 0, -1, 2, 3, -1],
        arpPattern: [0, 4, 2, 5, 7, 5, 4, 2, 0, 3, 5, 7, 6, 4, 3, 1],
        kickSteps: [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0],
        snareSteps: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1],
        hatSteps: [0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 1, 0]
    },
    {
        // 2: Nebula Drift (Ambient)
        bpm: 74,
        scale: [261.63, 293.66, 329.63, 369.99, 392.00, 440.00, 493.88, 587.33],
        chords: [
            [130.81, 196.00, 246.94, 329.63],
            [146.83, 220.00, 293.66, 369.99],
            [164.81, 246.94, 293.66, 392.00],
            [123.47, 185.00, 246.94, 329.63]
        ],
        bassPattern: [0, -1, -1, -1, -1, -1, 4, -1, 0, -1, -1, -1, 2, -1, -1, -1],
        arpPattern: [0, -1, 4, 2, -1, 6, 7, -1, 3, 4, -1, 5, 7, -1, 4, 2],
        kickSteps: [1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0],
        snareSteps: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
        hatSteps: [0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 1, 0, 1]
    },
    {
        // 3: Tokyo Rain 1989 (City Pop)
        bpm: 106,
        scale: [220.00, 246.94, 277.18, 329.63, 369.99, 440.00, 493.88, 554.37],
        chords: [
            [174.61, 220.00, 261.63, 329.63],
            [196.00, 246.94, 293.66, 349.23],
            [164.81, 196.00, 246.94, 293.66],
            [220.00, 261.63, 329.63, 392.00]
        ],
        bassPattern: [0, -1, 2, -1, 0, 4, -1, 2, 0, -1, 2, -1, 5, -1, 4, 2],
        arpPattern: [0, 3, 5, 7, 5, 3, 4, 2, 1, 4, 6, 7, 5, 4, 2, 0],
        kickSteps: [1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 1, 0],
        snareSteps: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1],
        hatSteps: [1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 1]
    },
    {
        // 4: Espresso Cassette (Jazz Hop)
        bpm: 84,
        scale: [196.00, 220.00, 233.08, 293.66, 329.63, 349.23, 440.00, 523.25],
        chords: [
            [146.83, 174.61, 220.00, 261.63],
            [196.00, 233.08, 293.66, 349.23],
            [130.81, 164.81, 196.00, 246.94],
            [164.81, 196.00, 246.94, 293.66]
        ],
        bassPattern: [0, -1, -1, 2, -1, 0, -1, -1, 0, -1, 3, -1, 2, -1, 1, -1],
        arpPattern: [2, -1, 4, 5, -1, 7, 5, -1, 3, 4, -1, 6, 4, -1, 2, 0],
        kickSteps: [1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0],
        snareSteps: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
        hatSteps: [1, 0, 1, 0, 1, 0, 1, 1, 1, 0, 1, 0, 1, 0, 1, 0]
    },
    {
        // 5: Arcade Ghost (Outrun Electro)
        bpm: 126,
        scale: [164.81, 196.00, 220.00, 246.94, 293.66, 329.63, 392.00, 493.88],
        chords: [
            [164.81, 196.00, 246.94, 329.63],
            [130.81, 164.81, 196.00, 261.63],
            [146.83, 174.61, 220.00, 293.66],
            [123.47, 146.83, 196.00, 246.94]
        ],
        bassPattern: [0, 0, 0, 0, 0, 0, 0, 0, 2, 2, 2, 2, 3, 3, 4, 4],
        arpPattern: [0, 2, 4, 7, 4, 2, 0, 4, 1, 3, 5, 7, 5, 3, 2, 1],
        kickSteps: [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0],
        snareSteps: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1, 0],
        hatSteps: [0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1]
    },
    {
        // 6: Golden Hour Tape (Dream Pop)
        bpm: 96,
        scale: [220.00, 246.94, 277.18, 329.63, 369.99, 440.00, 493.88, 659.25],
        chords: [
            [164.81, 207.65, 246.94, 329.63],
            [138.59, 174.61, 207.65, 277.18],
            [146.83, 185.00, 220.00, 293.66],
            [123.47, 164.81, 196.00, 246.94]
        ],
        bassPattern: [0, -1, 0, -1, 4, -1, 2, -1, 0, -1, 0, -1, 3, -1, 2, -1],
        arpPattern: [0, 2, 4, 6, 7, 6, 4, 2, 1, 3, 5, 7, 5, 4, 3, 1],
        kickSteps: [1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 1, 0, 0],
        snareSteps: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
        hatSteps: [1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1]
    },
    {
        // 7: Subzero Dub (Dub Techno)
        bpm: 114,
        scale: [130.81, 155.56, 174.61, 196.00, 233.08, 261.63, 311.13, 392.00],
        chords: [
            [130.81, 155.56, 196.00, 233.08],
            [130.81, 155.56, 196.00, 233.08],
            [116.54, 138.59, 174.61, 207.65],
            [130.81, 155.56, 196.00, 233.08]
        ],
        bassPattern: [0, -1, -1, 0, -1, -1, 0, -1, 0, -1, -1, 2, -1, -1, 4, -1],
        arpPattern: [0, -1, -1, 4, -1, 2, -1, 7, -1, 3, -1, 5, -1, -1, 4, -1],
        kickSteps: [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0],
        snareSteps: [0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0],
        hatSteps: [0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 1, 0]
    },
    {
        // 8: Crimson Vinyl (Indie Electro, 108 BPM, A Minor)
        bpm: 108,
        scale: [220.00, 261.63, 293.66, 329.63, 392.00, 440.00, 523.25, 659.25],
        chords: [
            [220.00, 261.63, 329.63, 392.00],
            [174.61, 220.00, 261.63, 329.63],
            [196.00, 246.94, 293.66, 392.00],
            [164.81, 196.00, 246.94, 329.63]
        ],
        bassPattern: [0, -1, 0, 2, -1, 0, 4, -1, 0, -1, 3, -1, 2, -1, 1, -1],
        arpPattern: [0, 4, 2, 5, 7, 5, 3, 2, 1, 4, 6, 7, 4, 2, 1, 0],
        kickSteps: [1, 0, 0, 0, 1, 0, 1, 0, 1, 0, 0, 0, 1, 0, 0, 1],
        snareSteps: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
        hatSteps: [1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 1, 0]
    },
    {
        // 9: Emerald Lounge (Nu-Disco, 120 BPM, G Minor)
        bpm: 120,
        scale: [196.00, 233.08, 261.63, 293.66, 349.23, 392.00, 466.16, 587.33],
        chords: [
            [196.00, 233.08, 293.66, 349.23],
            [155.56, 196.00, 233.08, 293.66],
            [174.61, 220.00, 261.63, 349.23],
            [146.83, 174.61, 220.00, 261.63]
        ],
        bassPattern: [0, -1, 4, -1, 0, 2, -1, 4, 0, -1, 4, -1, 3, -1, 2, -1],
        arpPattern: [4, 2, 0, 4, 7, 5, 4, 2, 3, 1, 0, 3, 6, 4, 2, 1],
        kickSteps: [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0],
        snareSteps: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1],
        hatSteps: [0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 0, 1, 1]
    },
    {
        // 10: Chrome Echoes (Chillwave, 98 BPM, E Major)
        bpm: 98,
        scale: [164.81, 185.00, 207.65, 246.94, 277.18, 329.63, 369.99, 493.88],
        chords: [
            [164.81, 207.65, 246.94, 311.13],
            [138.59, 164.81, 207.65, 246.94],
            [110.00, 138.59, 164.81, 207.65],
            [123.47, 155.56, 185.00, 246.94]
        ],
        bassPattern: [0, -1, 0, -1, -1, 2, 4, -1, 0, -1, 0, -1, 3, -1, 2, -1],
        arpPattern: [0, 2, 4, 7, 6, 4, 2, 0, 1, 3, 5, 7, 5, 3, 2, 1],
        kickSteps: [1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 1, 0, 0],
        snareSteps: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
        hatSteps: [1, 0, 1, 0, 1, 0, 1, 1, 1, 0, 1, 0, 1, 0, 1, 1]
    },
    {
        // 11: Copper Sunrise (Lo-Fi Chill, 82 BPM, Bb Major)
        bpm: 82,
        scale: [233.08, 261.63, 293.66, 349.23, 392.00, 466.16, 523.25, 698.46],
        chords: [
            [116.54, 146.83, 174.61, 220.00],
            [196.00, 233.08, 293.66, 349.23],
            [155.56, 196.00, 233.08, 293.66],
            [174.61, 220.00, 261.63, 311.13]
        ],
        bassPattern: [0, -1, -1, 2, -1, 0, -1, -1, 0, -1, 3, -1, 2, -1, -1, -1],
        arpPattern: [0, -1, 2, 4, -1, 6, 5, -1, 1, 3, -1, 5, 4, -1, 2, 0],
        kickSteps: [1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0],
        snareSteps: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
        hatSteps: [1, 0, 1, 1, 1, 0, 1, 0, 1, 0, 1, 1, 1, 0, 1, 0]
    }
]

export class MusicEngine {
    constructor() {
        this.ctx = null
        this.masterGain = null
        this.compressor = null
        this.analyser = null
        this.delayNode = null
        this.delayFeedback = null
        this.noiseBuffer = null

        this.frequencyData = null
        this.isPlaying = false
        this.mode = 'synth' // 'synth' | 'url' | 'embed'
        this.activeTape = null
        this.synthIndex = 0
        this.volume = 0.72

        this.step = 0
        this.nextStepTime = 0
        this.schedulerId = null
        this.lookaheadMs = 25
        this.scheduleAheadSec = 0.12

        this.corsAudioEl = null
        this.plainAudioEl = null
        this.activeAudioEl = null
        this.isPlainUrlMode = false
        this.mediaSource = null
        this.objectUrl = null
        this.loadSeq = 0

        this.tapeMood = 'normal' // 'normal' | 'slowed' | 'fast'
        this.toneFilter = null

        this.kickPulse = 0
        this.stateListeners = new Set()
    }

    initContext() {
        if (this.ctx) return
        const AudioCtx = window.AudioContext || window.webkitAudioContext
        this.ctx = new AudioCtx()

        this.compressor = this.ctx.createDynamicsCompressor()
        this.compressor.threshold.value = -14
        this.compressor.knee.value = 18
        this.compressor.ratio.value = 4

        this.masterGain = this.ctx.createGain()
        this.masterGain.gain.value = this.volume

        this.analyser = this.ctx.createAnalyser()
        this.analyser.fftSize = 256
        this.analyser.smoothingTimeConstant = 0.82
        this.frequencyData = new Uint8Array(this.analyser.frequencyBinCount)

        this.delayNode = this.ctx.createDelay(1.0)
        this.delayNode.delayTime.value = 0.28
        this.delayFeedback = this.ctx.createGain()
        this.delayFeedback.gain.value = 0.34

        const delayFilter = this.ctx.createBiquadFilter()
        delayFilter.type = 'lowpass'
        delayFilter.frequency.value = 2400

        this.delayNode.connect(delayFilter)
        delayFilter.connect(this.delayFeedback)
        this.delayFeedback.connect(this.delayNode)
        delayFilter.connect(this.compressor)

        this.toneFilter = this.ctx.createBiquadFilter()
        this.toneFilter.type = 'lowpass'
        this.toneFilter.frequency.value = 18000

        this.compressor.connect(this.toneFilter)
        this.toneFilter.connect(this.masterGain)
        this.masterGain.connect(this.analyser)
        this.analyser.connect(this.ctx.destination)

        this.noiseBuffer = this._createNoiseBuffer()
    }

    _createNoiseBuffer() {
        const bufferSize = this.ctx.sampleRate
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate)
        const data = buffer.getChannelData(0)
        for (let i = 0; i < bufferSize; i++) {
            data[i] = Math.random() * 2 - 1
        }
        return buffer
    }

    onStateChange(cb) {
        this.stateListeners.add(cb)
        return () => this.stateListeners.delete(cb)
    }

    _emitState() {
        const snapshot = {
            isPlaying: this.isPlaying,
            mode: this.mode,
            tape: this.activeTape,
            tapeMood: this.tapeMood
        }
        for (const cb of this.stateListeners) cb(snapshot)
    }

    setEmbedPlayingState(playing) {
        if (this.mode !== 'embed') return
        if (this.isPlaying !== playing) {
            this.isPlaying = playing
            this._emitState()
        }
    }

    setTapeMood(mood) {
        if (this.activeTape?.source === 'spotify' && mood !== 'normal') {
            mood = 'normal'
        }
        this.tapeMood = mood
        if (this.ctx && this.toneFilter) {
            const freq = mood === 'slowed' ? 2400 : 18000
            this.toneFilter.frequency.setTargetAtTime(freq, this.ctx.currentTime, 0.08)
        }
        if (this.ctx && this.delayFeedback) {
            this.delayFeedback.gain.setTargetAtTime(mood === 'slowed' ? 0.48 : 0.34, this.ctx.currentTime, 0.08)
        }
        if (this.activeAudioEl) {
            this.activeAudioEl.preservesPitch = false
            this.activeAudioEl.playbackRate = mood === 'slowed' ? 0.84 : mood === 'fast' ? 1.18 : 1.0
        }
        this._emitState()
    }

    playVinylScratch() {
        try {
            this.initContext()
            if (this.ctx.state === 'suspended') this.ctx.resume()
            const now = this.ctx.currentTime
            const osc = this.ctx.createOscillator()
            const gain = this.ctx.createGain()
            osc.type = 'sawtooth'
            osc.frequency.setValueAtTime(160, now)
            osc.frequency.exponentialRampToValueAtTime(620, now + 0.08)
            osc.frequency.exponentialRampToValueAtTime(120, now + 0.18)

            gain.gain.setValueAtTime(0.001, now)
            gain.gain.linearRampToValueAtTime(0.14, now + 0.02)
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2)

            osc.connect(gain)
            gain.connect(this.masterGain)
            osc.start(now)
            osc.stop(now + 0.22)
        } catch {
            // Ignore
        }
    }

    /**
     * Gentle cozy cat meow + soft purr synth cue when petting the shop cat.
     */
    playCatMeow() {
        try {
            this.initContext()
            if (this.ctx.state === 'suspended') this.ctx.resume()
            const now = this.ctx.currentTime

            const osc = this.ctx.createOscillator()
            const filter = this.ctx.createBiquadFilter()
            const gain = this.ctx.createGain()

            osc.type = 'triangle'
            osc.frequency.setValueAtTime(520, now)
            osc.frequency.exponentialRampToValueAtTime(790, now + 0.09)
            osc.frequency.exponentialRampToValueAtTime(460, now + 0.28)

            filter.type = 'lowpass'
            filter.frequency.value = 1800

            gain.gain.setValueAtTime(0.001, now)
            gain.gain.linearRampToValueAtTime(0.14, now + 0.04)
            gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.3)

            osc.connect(filter)
            filter.connect(gain)
            gain.connect(this.masterGain)
            osc.start(now)
            osc.stop(now + 0.32)
        } catch {
            // Ignore
        }
    }

    /**
     * Mechanical cassette latch click sound when picking up or inserting a tape.
     */
    playTapeClick() {
        try {
            this.initContext()
            if (this.ctx.state === 'suspended') this.ctx.resume()
            const now = this.ctx.currentTime

            const noise = this.ctx.createBufferSource()
            noise.buffer = this.noiseBuffer
            const filter = this.ctx.createBiquadFilter()
            filter.type = 'bandpass'
            filter.frequency.value = 1800
            filter.Q.value = 2.5

            const gain = this.ctx.createGain()
            gain.gain.setValueAtTime(0.22, now)
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055)

            noise.connect(filter)
            filter.connect(gain)
            gain.connect(this.masterGain)
            noise.start(now)
            noise.stop(now + 0.065)
        } catch {
            // AudioContext may be blocked before user gesture
        }
    }

    /**
     * Retro cash-register / chime (kept minimal for deck cues).
     */

    _ensureCorsAudioElement() {
        if (this.corsAudioEl) return this.corsAudioEl
        this.corsAudioEl = new Audio()
        this.corsAudioEl.crossOrigin = 'anonymous'
        this.corsAudioEl.loop = true
        this.mediaSource = this.ctx.createMediaElementSource(this.corsAudioEl)
        this.mediaSource.connect(this.compressor)
        return this.corsAudioEl
    }

    _ensurePlainAudioElement() {
        if (this.plainAudioEl) return this.plainAudioEl
        this.plainAudioEl = new Audio()
        this.plainAudioEl.loop = true
        return this.plainAudioEl
    }

    _stopAllAudioElements() {
        if (this.corsAudioEl && !this.corsAudioEl.paused) {
            this.corsAudioEl.pause()
        }
        if (this.plainAudioEl && !this.plainAudioEl.paused) {
            this.plainAudioEl.pause()
        }
    }

    async loadAndPlayTape(tape) {
        if (!tape) return
        const mySeq = ++this.loadSeq
        this.initContext()
        if (this.ctx.state === 'suspended') {
            await this.ctx.resume()
        }

        this.playTapeClick()
        this.activeTape = tape
        if (tape.source === 'spotify') {
            this.tapeMood = 'normal'
        }

        if (this.schedulerId) {
            clearInterval(this.schedulerId)
            this.schedulerId = null
        }
        this._stopAllAudioElements()
        this.activeAudioEl = null
        this.isPlainUrlMode = false

        const rate = this.tapeMood === 'slowed' ? 0.84 : this.tapeMood === 'fast' ? 1.18 : 1.0

        // If tape has a direct audio preview URL (local blob, Spotify preview_url, or iTunes preview)
        if (tape.previewUrl) {
            const isLocalBlob = tape.previewUrl.startsWith('blob:')
            if (isLocalBlob) {
                const el = this._ensureCorsAudioElement()
                el.src = tape.previewUrl
                el.preservesPitch = false
                el.playbackRate = rate
                el.volume = 1
                try {
                    await el.play()
                    if (mySeq !== this.loadSeq) return
                    this.activeAudioEl = el
                    this.mode = 'url'
                    this.isPlaying = true
                    this._emitState()
                    return
                } catch {
                    // Fall through
                }
            } else {
                // Try CORS-enabled WebAudio element first for full FFT, then non-CORS plain Audio so remote URLs always play!
                const corsEl = this._ensureCorsAudioElement()
                corsEl.src = tape.previewUrl
                corsEl.preservesPitch = false
                corsEl.playbackRate = rate
                corsEl.volume = 1
                try {
                    await corsEl.play()
                    if (mySeq !== this.loadSeq) return
                    this.activeAudioEl = corsEl
                    this.mode = 'url'
                    this.isPlaying = true
                    this._emitState()
                    return
                } catch {
                    corsEl.pause()
                    corsEl.removeAttribute('src')
                    const plainEl = this._ensurePlainAudioElement()
                    plainEl.src = tape.previewUrl
                    plainEl.preservesPitch = false
                    plainEl.playbackRate = rate
                    plainEl.volume = this.volume
                    try {
                        await plainEl.play()
                        if (mySeq !== this.loadSeq) return
                        this.activeAudioEl = plainEl
                        this.isPlainUrlMode = true
                        this.mode = 'url'
                        this.isPlaying = true
                        this._emitState()
                        return
                    } catch {
                        // Fall through to Spotify embed or synth
                    }
                }
            }
        }

        if (mySeq !== this.loadSeq) return

        // Spotify track without raw preview_url -> use Spotify Embed + ambient visual pulse
        if (tape.source === 'spotify' && tape.spotifyId) {
            this.mode = 'embed'
            this.isPlaying = true
            this._emitState()
            return
        }

        // Built-in Web Audio cassette synth playback (matched to tape.synthIndex)
        this.mode = 'synth'
        this.synthIndex = (tape.synthIndex ?? 0) % SYNTH_RECIPES.length
        this.step = 0
        this.isPlaying = true
        this.nextStepTime = this.ctx.currentTime + 0.06
        this._startScheduler()
        this._emitState()
    }

    async loadLocalFile(file) {
        if (!file) return
        if (this.objectUrl) URL.revokeObjectURL(this.objectUrl)
        this.objectUrl = URL.createObjectURL(file)
        const cleanTitle = file.name.replace(/\.[^/.]+$/, '')
        await this.loadAndPlayTape({
            id: `local-${Date.now()}`,
            title: cleanTitle,
            artist: 'Local Cassette',
            genre: 'Personal Tape',
            bpm: 120,
            previewUrl: this.objectUrl,
            source: 'local',
            shellColor: '#1f2937',
            labelBg: '#00e5ff',
            labelAccent: '#7c5cff',
            description: 'Playing directly from your local audio file.'
        })
    }

    async togglePlay() {
        if (!this.activeTape) return
        this.initContext()
        if (this.ctx.state === 'suspended') await this.ctx.resume()

        if (this.isPlaying) {
            this.pause()
        } else {
            if (this.mode === 'url' && this.activeAudioEl) {
                await this.activeAudioEl.play()
                this.isPlaying = true
            } else if (this.mode === 'synth') {
                this.isPlaying = true
                this.nextStepTime = this.ctx.currentTime + 0.04
                this._startScheduler()
            } else if (this.mode === 'embed') {
                this.isPlaying = true
            }
            this._emitState()
        }
    }

    pause() {
        this.isPlaying = false
        if (this.schedulerId) {
            clearInterval(this.schedulerId)
            this.schedulerId = null
        }
        this._stopAllAudioElements()
        this._emitState()
    }

    eject() {
        this.loadSeq++
        this.pause()
        this.playTapeClick()
        this.activeTape = null
        this.activeAudioEl = null
        this.isPlainUrlMode = false
        this._emitState()
    }

    setVolume(val) {
        this.volume = Math.max(0, Math.min(1, val))
        if (this.masterGain && this.ctx) {
            this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.03)
        }
        if (this.plainAudioEl) {
            this.plainAudioEl.volume = this.volume
        }
    }

    _startScheduler() {
        if (this.schedulerId) clearInterval(this.schedulerId)
        this.schedulerId = setInterval(() => {
            if (!this.isPlaying || this.mode !== 'synth' || !this.ctx) return
            while (this.nextStepTime < this.ctx.currentTime + this.scheduleAheadSec) {
                this._scheduleStep(this.step, this.nextStepTime)
                this._advanceStep()
            }
        }, this.lookaheadMs)
    }

    _advanceStep() {
        const recipe = SYNTH_RECIPES[this.synthIndex]
        const speedMult = this.tapeMood === 'slowed' ? 0.82 : this.tapeMood === 'fast' ? 1.22 : 1.0
        const sixteenthSec = (60.0 / (recipe.bpm * speedMult)) * 0.25
        const swing = this.step % 2 === 1 ? sixteenthSec * 0.08 : -sixteenthSec * 0.04
        this.nextStepTime += sixteenthSec + swing
        this.step = (this.step + 1) % 64
    }

    _scheduleStep(globalStep, time) {
        const recipe = SYNTH_RECIPES[this.synthIndex]
        const speedMult = this.tapeMood === 'slowed' ? 0.82 : this.tapeMood === 'fast' ? 1.22 : 1.0
        const pitchMult = this.tapeMood === 'slowed' ? 0.89 : this.tapeMood === 'fast' ? 1.12 : 1.0
        const stepInBar = globalStep % 16
        const chordIndex = Math.floor(globalStep / 16) % recipe.chords.length
        const chord = recipe.chords[chordIndex].map((f) => f * pitchMult)

        if (stepInBar === 0) {
            const barDuration = (60 / (recipe.bpm * speedMult)) * 4
            this._triggerPadChord(chord, time, barDuration * 0.96)
        }

        const bassOffset = recipe.bassPattern[stepInBar]
        if (bassOffset >= 0) {
            const rootFreq = chord[0] * 0.5
            const ratio = recipe.scale[bassOffset % recipe.scale.length] / recipe.scale[0]
            this._triggerBass(rootFreq * ratio, time, 0.26)
        }

        const arpIdx = recipe.arpPattern[stepInBar]
        if (arpIdx >= 0) {
            const freq = recipe.scale[arpIdx % recipe.scale.length] * pitchMult
            this._triggerPluck(freq, time, 0.34, 0.15)
        }

        if (recipe.kickSteps[stepInBar]) {
            this._triggerKick(time)
            const delayMs = Math.max(0, (time - this.ctx.currentTime) * 1000)
            setTimeout(() => {
                this.kickPulse = 1.0
            }, delayMs)
        }
        if (recipe.snareSteps[stepInBar]) this._triggerSnare(time)
        if (recipe.hatSteps[stepInBar]) this._triggerHat(time, 0.05)
    }

    _triggerPadChord(freqs, time, duration) {
        const filter = this.ctx.createBiquadFilter()
        filter.type = 'lowpass'
        filter.frequency.setValueAtTime(520, time)
        filter.frequency.exponentialRampToValueAtTime(1350, time + duration * 0.45)
        filter.frequency.exponentialRampToValueAtTime(460, time + duration)

        const gain = this.ctx.createGain()
        gain.gain.setValueAtTime(0.0001, time)
        gain.gain.linearRampToValueAtTime(0.11, time + 0.32)
        gain.gain.setValueAtTime(0.095, time + duration - 0.35)
        gain.gain.exponentialRampToValueAtTime(0.0001, time + duration)

        filter.connect(gain)
        gain.connect(this.compressor)
        gain.connect(this.delayNode)

        freqs.forEach((f, idx) => {
            const osc = this.ctx.createOscillator()
            osc.type = idx % 2 === 0 ? 'triangle' : 'sawtooth'
            osc.frequency.setValueAtTime(f, time)
            osc.detune.setValueAtTime((idx - 1.5) * 6, time)
            osc.connect(filter)
            osc.start(time)
            osc.stop(time + duration + 0.05)
        })
    }

    _triggerBass(freq, time, duration) {
        const osc = this.ctx.createOscillator()
        const sub = this.ctx.createOscillator()
        const filter = this.ctx.createBiquadFilter()
        const gain = this.ctx.createGain()

        osc.type = 'sawtooth'
        osc.frequency.setValueAtTime(freq, time)
        sub.type = 'sine'
        sub.frequency.setValueAtTime(freq, time)

        filter.type = 'lowpass'
        filter.frequency.setValueAtTime(440, time)
        filter.frequency.exponentialRampToValueAtTime(130, time + duration)

        gain.gain.setValueAtTime(0.001, time)
        gain.gain.linearRampToValueAtTime(0.26, time + 0.015)
        gain.gain.exponentialRampToValueAtTime(0.001, time + duration)

        osc.connect(filter)
        sub.connect(filter)
        filter.connect(gain)
        gain.connect(this.compressor)

        osc.start(time)
        sub.start(time)
        osc.stop(time + duration + 0.03)
        sub.stop(time + duration + 0.03)
    }

    _triggerPluck(freq, time, duration, peakGain = 0.15) {
        const osc1 = this.ctx.createOscillator()
        const osc2 = this.ctx.createOscillator()
        const filter = this.ctx.createBiquadFilter()
        const gain = this.ctx.createGain()

        osc1.type = 'triangle'
        osc1.frequency.setValueAtTime(freq, time)
        osc2.type = 'sine'
        osc2.frequency.setValueAtTime(freq * 1.004, time)

        filter.type = 'lowpass'
        filter.frequency.setValueAtTime(3200, time)
        filter.frequency.exponentialRampToValueAtTime(580, time + duration)

        gain.gain.setValueAtTime(0.001, time)
        gain.gain.linearRampToValueAtTime(peakGain, time + 0.012)
        gain.gain.exponentialRampToValueAtTime(0.0008, time + duration)

        osc1.connect(filter)
        osc2.connect(filter)
        filter.connect(gain)
        gain.connect(this.compressor)
        gain.connect(this.delayNode)

        osc1.start(time)
        osc2.start(time)
        osc1.stop(time + duration + 0.04)
        osc2.stop(time + duration + 0.04)
    }

    _triggerKick(time) {
        const osc = this.ctx.createOscillator()
        const gain = this.ctx.createGain()
        osc.type = 'sine'
        osc.frequency.setValueAtTime(138, time)
        osc.frequency.exponentialRampToValueAtTime(42, time + 0.11)
        gain.gain.setValueAtTime(0.52, time)
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.27)
        osc.connect(gain)
        gain.connect(this.compressor)
        osc.start(time)
        osc.stop(time + 0.29)
    }

    _triggerSnare(time) {
        const noise = this.ctx.createBufferSource()
        noise.buffer = this.noiseBuffer
        const bandpass = this.ctx.createBiquadFilter()
        bandpass.type = 'bandpass'
        bandpass.frequency.setValueAtTime(1550, time)
        const gain = this.ctx.createGain()
        gain.gain.setValueAtTime(0.16, time)
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.15)
        noise.connect(bandpass)
        bandpass.connect(gain)
        gain.connect(this.compressor)
        gain.connect(this.delayNode)
        noise.start(time)
        noise.stop(time + 0.17)
    }

    _triggerHat(time, volume = 0.05) {
        const noise = this.ctx.createBufferSource()
        noise.buffer = this.noiseBuffer
        const highpass = this.ctx.createBiquadFilter()
        highpass.type = 'highpass'
        highpass.frequency.setValueAtTime(7500, time)
        const gain = this.ctx.createGain()
        gain.gain.setValueAtTime(volume, time)
        gain.gain.exponentialRampToValueAtTime(0.0005, time + 0.05)
        noise.connect(highpass)
        highpass.connect(gain)
        gain.connect(this.compressor)
        noise.start(time)
        noise.stop(time + 0.06)
    }

    getAudioMetrics() {
        this.kickPulse *= 0.88

        // If using Spotify Embed iframe or non-CORS remote preview URL, provide smooth rhythmic visualization
        if ((this.mode === 'embed' || this.isPlainUrlMode) && this.isPlaying) {
            const t = performance.now() * 0.0045
            const bins = new Uint8Array(64)
            for (let i = 0; i < 64; i++) {
                bins[i] = Math.floor(85 + 125 * Math.abs(Math.sin(t + i * 0.28) * Math.cos(t * 0.6 + i * 0.12)))
            }
            return {
                bass: 0.5 + 0.28 * Math.sin(t * 1.6),
                mid: 0.45 + 0.22 * Math.cos(t * 1.2),
                treble: 0.38,
                energy: 0.55,
                kickPulse: this.kickPulse,
                bins
            }
        }

        if (!this.analyser || !this.frequencyData) {
            return {
                bass: 0,
                mid: 0,
                treble: 0,
                energy: 0,
                kickPulse: this.kickPulse,
                bins: new Uint8Array(64)
            }
        }

        this.analyser.getByteFrequencyData(this.frequencyData)
        let bassSum = 0
        let midSum = 0
        let trebleSum = 0
        const len = this.frequencyData.length
        for (let i = 0; i < len; i++) {
            const v = this.frequencyData[i] / 255
            if (i < 10) bassSum += v
            else if (i < 42) midSum += v
            else trebleSum += v
        }
        const bass = bassSum / 10
        const mid = midSum / 32
        const treble = trebleSum / (len - 42)
        const energy = bass * 0.5 + mid * 0.35 + treble * 0.15

        if (this.mode === 'url' && bass > 0.68 && this.kickPulse < 0.4) {
            this.kickPulse = Math.min(1, bass)
        }

        return { bass, mid, treble, energy, kickPulse: this.kickPulse, bins: this.frequencyData }
    }
}
