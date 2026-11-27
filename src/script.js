import { MusicEngine } from './audioEngine.js'
import { GONDOLA_SPECS, RACK_SLOTS, TapeStoreScene } from './storeScene.js'
import { DEFAULT_TAPES, SpotifyCatalogService } from './spotifyService.js'

const canvas = document.querySelector('canvas.webgl')
const engine = new MusicEngine()
const catalogService = new SpotifyCatalogService()

// 16 shelf slots: start with 12 default analog tapes + 4 open stands
const TOTAL_SLOTS = RACK_SLOTS.length
let shelfSlots = Array.from({ length: TOTAL_SLOTS }, (_, i) => DEFAULT_TAPES[i] || null)
let nextRotateSlot = 0
let lastSearchResults = []
let nearbyGondolaIndex = null
let nearbyZone = null
let isShelfOpen = false
let isCrateOpen = false
let crateTracks = []
let heldTape = null

// DOM Elements
const welcomeToast = document.getElementById('welcome-toast')
const catToast = document.getElementById('cat-toast')
let catToastTimer = null
const CAT_LINES = [
    'Miso stretches lazily on her cushion and purrs softly~',
    'Miso blinks slowly at you. She approves of your music taste.',
    'Miso swishes her tail and nudges your hand!',
    'Miso lets out a tiny sleepy meow~'
]
const heldTapeBanner = document.getElementById('held-tape-banner')
const heldTapeText = document.getElementById('held-tape-text')
const goCounterBtn = document.getElementById('go-counter-btn')
const dropTapeBtn = document.getElementById('drop-tape-btn')

const shelfPromptPill = document.getElementById('shelf-prompt-pill')
const shelfPromptName = document.getElementById('shelf-prompt-name')
const openShelfBtn = document.getElementById('open-shelf-btn')

const zoneActionCard = document.getElementById('zone-action-card')
const zoneEyebrow = document.getElementById('zone-eyebrow')
const zoneTitle = document.getElementById('zone-title')
const zoneDesc = document.getElementById('zone-desc')
const zoneActions = document.getElementById('zone-actions')

const shelfBrowserCard = document.getElementById('shelf-browser-card')
const shelfBrowserTitle = document.getElementById('shelf-browser-title')
const shelfSlotsGrid = document.getElementById('shelf-slots-grid')
const closeShelfBtn = document.getElementById('close-shelf-btn')

const crateBrowserCard = document.getElementById('crate-browser-card')
const crateSlotsGrid = document.getElementById('crate-slots-grid')
const shuffleCrateBtn = document.getElementById('shuffle-crate-btn')
const closeCrateBtn = document.getElementById('close-crate-btn')

const deckTitle = document.getElementById('deck-title')
const deckArtist = document.getElementById('deck-artist')
const deckSource = document.getElementById('deck-source')
const deckSpotifyAttrib = document.getElementById('deck-spotify-attrib')

const SPOTIFY_ICON_SVG =
    '<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 0C5.37 0 0 5.37 0 12s5.37 12 12 12 12-5.37 12-12S18.63 0 12 0zm5.5 17.3c-.22.36-.68.47-1.04.25-2.85-1.74-6.44-2.14-10.67-1.17-.4.09-.81-.16-.9-.56-.09-.4.16-.81.56-.9 4.63-1.06 8.6-.6 11.79 1.34.36.22.48.69.26 1.04zm1.47-3.26c-.27.44-.85.58-1.29.31-3.26-2-8.24-2.58-12.1-1.41-.49.15-1-.13-1.15-.62-.15-.49.13-1 .62-1.15 4.41-1.34 9.9-.69 13.62 1.59.44.27.58.85.3 1.28zm.13-3.4C15.2 8.33 8.75 8.12 5.02 9.25c-.6.18-1.23-.16-1.41-.76-.18-.6.16-1.23.76-1.41 4.28-1.3 11.4-1.05 15.9 1.62.54.32.72 1.02.4 1.56-.32.53-1.02.71-1.57.38z"/></svg>'

function getSpotifyTrackUrl(item) {
    if (!item || item.source !== 'spotify') return ''
    return item.spotifyUrl || (item.spotifyId ? `https://open.spotify.com/track/${item.spotifyId}` : '')
}

function renderSpotifyAttribHtml(item, { compact = false } = {}) {
    const url = getSpotifyTrackUrl(item)
    if (!url) return ''
    return `
        <span class="spotify-attrib${compact ? ' compact' : ''}">
            <span class="spotify-badge" title="Provided by Spotify">${SPOTIFY_ICON_SVG} Spotify</span>
            <a class="spotify-open-link" href="${url}" target="_blank" rel="noopener noreferrer">Open in Spotify ↗</a>
        </span>
    `
}
const deckReelLeft = document.getElementById('deck-reel-left')
const deckReelRight = document.getElementById('deck-reel-right')
const moodControls = document.getElementById('mood-controls')
const playPauseBtn = document.getElementById('play-pause-btn')
const playIcon = document.getElementById('play-icon')
const pauseIcon = document.getElementById('pause-icon')
const ejectBtn = document.getElementById('eject-btn')
const volumeSlider = document.getElementById('volume-slider')

const spotifyEmbedBox = document.getElementById('spotify-embed-box')
const spotifyEmbedMount = document.getElementById('spotify-embed-mount')
const closeEmbedBtn = document.getElementById('close-embed-btn')

let spotifyController = null
let spotifyControllerReady = false
let spotifyControllerCreating = false
let currentEmbedUri = null
let pendingSpotifyUri = null
let pendingSpotifyPlay = false

function focusStoreCanvas() {
    if (catalogModal && !catalogModal.classList.contains('hidden')) return
    const activeTag = document.activeElement?.tagName
    if (activeTag === 'INPUT' || activeTag === 'TEXTAREA' || activeTag === 'SELECT') return
    window.focus()
    canvas.focus({ preventScroll: true })
}

function attachSpotifyControllerListeners(controller) {
    controller.addListener('ready', () => {
        spotifyControllerReady = true
        if (pendingSpotifyPlay) {
            const targetUri = pendingSpotifyUri
            pendingSpotifyPlay = false
            if (targetUri && targetUri !== currentEmbedUri) {
                currentEmbedUri = targetUri
                controller.loadUri(targetUri)
            }
            controller.play()
            setTimeout(focusStoreCanvas, 50)
        }
    })
    controller.addListener('playback_update', (e) => {
        const playing = !e?.data?.isPaused
        engine.setEmbedPlayingState(playing)
        // Return keyboard focus to the 3D store whenever playback state changes inside the widget
        setTimeout(focusStoreCanvas, 40)
    })
}

function prewarmSpotifyController(initialTrackId) {
    const api = window.__spotifyIframeAPI
    if (!api || spotifyController || spotifyControllerCreating || !initialTrackId) return
    spotifyControllerCreating = true
    const uri = `spotify:track:${initialTrackId}`
    currentEmbedUri = uri
    spotifyEmbedMount.innerHTML = ''
    api.createController(
        spotifyEmbedMount,
        { width: 320, height: 152, uri },
        (controller) => {
            spotifyController = controller
            spotifyControllerCreating = false
            attachSpotifyControllerListeners(controller)
        }
    )
}

function initOrLoadSpotifyEmbed(spotifyId, autoPlay = true) {
    const uri = `spotify:track:${spotifyId}`
    spotifyEmbedBox.classList.remove('embed-hidden')
    pendingSpotifyUri = uri
    pendingSpotifyPlay = autoPlay

    if (spotifyController && spotifyControllerReady) {
        if (uri !== currentEmbedUri) {
            currentEmbedUri = uri
            spotifyController.loadUri(uri)
        }
        if (autoPlay) {
            pendingSpotifyPlay = false
            spotifyController.play()
            setTimeout(focusStoreCanvas, 50)
        }
        return
    }

    if (window.__spotifyIframeAPI) {
        prewarmSpotifyController(spotifyId)
        return
    }

    // Fallback iframe while IFrameAPI script finishes loading
    spotifyEmbedMount.innerHTML = `<iframe title="Spotify Track Player" width="320" height="152" frameborder="0" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" src="https://open.spotify.com/embed/track/${spotifyId}?utm_source=generator&theme=0"></iframe>`
}

function stopSpotifyEmbed() {
    pendingSpotifyPlay = false
    pendingSpotifyUri = null
    spotifyEmbedBox.classList.add('embed-hidden')
    if (spotifyController && spotifyControllerReady) {
        if (typeof spotifyController.pause === 'function') {
            spotifyController.pause()
        } else if (engine.isPlaying) {
            spotifyController.togglePlay()
        }
    } else if (!spotifyController) {
        spotifyEmbedMount.innerHTML = ''
    }
}

window.addEventListener('spotify-iframe-api-ready', () => {
    const initialId =
        pendingSpotifyUri?.replace('spotify:track:', '') || DEFAULT_TAPES[0]?.spotifyId
    prewarmSpotifyController(initialId)
})

if (window.__spotifyIframeAPI) {
    prewarmSpotifyController(DEFAULT_TAPES[0]?.spotifyId)
}

// Ensure WASD controls immediately resume when cursor returns to the 3D store or leaves the embed box
spotifyEmbedBox.addEventListener('mouseleave', () => {
    setTimeout(focusStoreCanvas, 30)
})
canvas.addEventListener('pointerdown', focusStoreCanvas)
canvas.addEventListener('pointerenter', focusStoreCanvas)

const cameraControls = document.getElementById('camera-controls')
const audioFileInput = document.getElementById('audio-file-input')

// Spotify / Search Modal
const spotifyModalBtn = document.getElementById('spotify-modal-btn')
const spotifyStatusDot = document.getElementById('spotify-status-dot')
const catalogModal = document.getElementById('catalog-modal')
const catalogCloseBtn = document.getElementById('catalog-close-btn')
const catalogStatus = document.getElementById('catalog-status')
const searchResultsList = document.getElementById('search-results-list')
const slotTargetSelect = document.getElementById('slot-target-select')
const shelfCountLabel = document.getElementById('shelf-count-label')

const tabBtns = document.querySelectorAll('.tab-btn')
const tabQuick = document.getElementById('tab-quick')
const tabSpotify = document.getElementById('tab-spotify')

const quickSearchForm = document.getElementById('quick-search-form')
const quickSearchInput = document.getElementById('quick-search-input')
const spotifyRedirectEl = document.getElementById('spotify-redirect-uri')
const copyRedirectBtn = document.getElementById('copy-redirect-btn')
const spotifyClientInput = document.getElementById('spotify-client-id')
const spotifyConnectBtn = document.getElementById('spotify-connect-btn')
const spotifyAuthArea = document.getElementById('spotify-auth-area')
const spotifyConnectedArea = document.getElementById('spotify-connected-area')
const spotifyDisconnectBtn = document.getElementById('spotify-disconnect-btn')
const spotifySearchForm = document.getElementById('spotify-search-form')
const spotifySearchInput = document.getElementById('spotify-search-input')
const restoreDefaultBtn = document.getElementById('restore-default-btn')

function dismissToast() {
    if (welcomeToast && !welcomeToast.classList.contains('fade-out')) {
        welcomeToast.classList.add('fade-out')
        setTimeout(() => welcomeToast.classList.add('hidden'), 360)
    }
}

function renderHeldTapeBanner() {
    if (!heldTape) {
        heldTapeBanner.classList.add('hidden')
        return
    }
    heldTapeText.textContent = `Carrying: "${heldTape.title}" — Walk to the Listening Counter to play!`
    heldTapeBanner.classList.remove('hidden')
}

/**
 * Step 1 of store loop: Pick up a cassette from a shelf into the character's hand.
 */
function pickUpTapeToHand(tape) {
    if (!tape) return
    dismissToast()
    engine.playTapeClick()
    heldTape = tape
    storeScene.setHeldTape(tape)
    isShelfOpen = false
    renderHeldTapeBanner()
    renderShelfBrowser()
    renderCrateBrowser()
    renderZoneCard()
}

function dropHeldTape() {
    if (!heldTape) return
    engine.playTapeClick()
    heldTape = null
    storeScene.setHeldTape(null)
    renderHeldTapeBanner()
    renderShelfBrowser()
    renderCrateBrowser()
    renderZoneCard()
}

/**
 * Step 2 of store loop: Insert the carried tape at the Listening Counter to play it!
 */
async function playTapeAtCounter(tape) {
    if (!tape) return
    dismissToast()
    if (heldTape && heldTape.id === tape.id) {
        heldTape = null
        storeScene.setHeldTape(null)
        renderHeldTapeBanner()
    }
    await engine.loadAndPlayTape(tape)
    storeScene.setActiveTape(tape)
    renderShelfBrowser()
    renderCrateBrowser()
    renderZoneCard()

    if (engine.mode === 'embed' && tape.spotifyId) {
        initOrLoadSpotifyEmbed(tape.spotifyId, true)
    } else {
        stopSpotifyEmbed()
    }
}

function getSlotsForGondola(gondolaIndex) {
    return RACK_SLOTS
        .map((slot, slotIndex) => ({ slot, slotIndex, tape: shelfSlots[slotIndex] }))
        .filter((entry) => entry.slot.gondolaIndex === gondolaIndex)
}

function openCatalogModalForSlot(slotIndex) {
    syncSpotifyUI()
    catalogStatus.textContent = `Targeting Shelf Slot #${slotIndex + 1} (${RACK_SLOTS[slotIndex].label}). Pick any song below!`
    catalogModal.classList.remove('hidden')
    slotTargetSelect.value = String(slotIndex)
    setTimeout(() => quickSearchInput?.focus(), 20)
}

function renderZoneCard() {
    // Shelf or Vinyl Crate browser takes priority if explicitly opened
    if (isShelfOpen || isCrateOpen || !nearbyZone) {
        zoneActionCard.classList.add('hidden')
        return
    }

    zoneActions.innerHTML = ''

    if (nearbyZone === 'counter') {
        zoneEyebrow.textContent = "COUNTER & MISO'S CUSHION"
        if (heldTape) {
            zoneTitle.textContent = `Ready: "${heldTape.title}"`
            zoneDesc.textContent = 'Insert into the vintage deck to listen while Miso naps.'

            const insertBtn = document.createElement('button')
            insertBtn.className = 'btn btn-primary btn-sm'
            insertBtn.type = 'button'
            insertBtn.innerHTML = '<kbd>E</kbd> Insert &amp; Play'
            insertBtn.addEventListener('click', () => playTapeAtCounter(heldTape))

            const petBtn = document.createElement('button')
            petBtn.className = 'btn btn-ghost btn-sm'
            petBtn.type = 'button'
            petBtn.innerHTML = '<kbd>P</kbd> Pet Miso'
            petBtn.addEventListener('click', () => storeScene.petCat())

            zoneActions.append(insertBtn, petBtn)
        } else if (engine.activeTape) {
            zoneTitle.textContent = `Now Spinning: "${engine.activeTape.title}"`
            zoneDesc.textContent = `${engine.activeTape.artist} · Miso is listening along.`

            const ejectAction = document.createElement('button')
            ejectAction.className = 'btn btn-ghost btn-sm'
            ejectAction.type = 'button'
            ejectAction.innerHTML = '<kbd>E</kbd> Eject to Hand'
            ejectAction.addEventListener('click', () => {
                const ejected = engine.activeTape
                engine.eject()
                storeScene.setActiveTape(null)
                stopSpotifyEmbed()
                if (ejected && ejected.source !== 'local') {
                    pickUpTapeToHand(ejected)
                } else {
                    renderZoneCard()
                }
            })

            const petBtn = document.createElement('button')
            petBtn.className = 'btn btn-primary btn-sm'
            petBtn.type = 'button'
            petBtn.innerHTML = '<kbd>P</kbd> Pet Miso'
            petBtn.addEventListener('click', () => storeScene.petCat())

            zoneActions.append(ejectAction, petBtn)
        } else {
            zoneTitle.textContent = "Miso's Listening Counter"
            zoneDesc.textContent = 'Bring any cassette tape here to listen, or say hello to Miso!'

            const petBtn = document.createElement('button')
            petBtn.className = 'btn btn-primary btn-sm'
            petBtn.type = 'button'
            petBtn.innerHTML = '<kbd>P</kbd> Pet Miso'
            petBtn.addEventListener('click', () => storeScene.petCat())

            zoneActions.append(petBtn)
        }
    } else if (nearbyZone === 'sofa') {
        zoneEyebrow.textContent = 'HEADPHONE LISTENING NOOK'
        zoneTitle.textContent = storeScene.isSitting ? 'Resting in the Listening Nook' : 'Cozy Listening Corner'
        zoneDesc.textContent = storeScene.isSitting
            ? 'Relax in the afternoon sunbeams. Press E or walk to stand up.'
            : 'Take a seat in the sage armchair with headphones and warm sunlight.'

        const sitBtn = document.createElement('button')
        sitBtn.className = 'btn btn-primary btn-sm'
        sitBtn.type = 'button'
        sitBtn.innerHTML = storeScene.isSitting ? '<kbd>E</kbd> Stand Up' : '<kbd>E</kbd> Sit &amp; Chill'
        sitBtn.addEventListener('click', () => {
            storeScene.toggleSit()
            engine.playTapeClick()
            renderZoneCard()
        })
        zoneActions.appendChild(sitBtn)
    } else if (nearbyZone === 'turntable') {
        zoneEyebrow.textContent = 'VINYL & CRATE CORNER'
        zoneTitle.textContent = 'Analog Turntable & Vinyl Crate'
        zoneDesc.textContent =
            'Dig through Miso’s vinyl crate sleeves or give the record platter a spin.'

        const digBtn = document.createElement('button')
        digBtn.className = 'btn btn-primary btn-sm'
        digBtn.type = 'button'
        digBtn.innerHTML = '<kbd>E</kbd> Dig Through Crate'
        digBtn.addEventListener('click', () => {
            dismissToast()
            engine.playTapeClick()
            isCrateOpen = true
            renderCrateBrowser()
            renderZoneCard()
        })

        const spinBtn = document.createElement('button')
        spinBtn.className = 'btn btn-ghost btn-sm'
        spinBtn.type = 'button'
        spinBtn.textContent = 'Spin Vinyl'
        spinBtn.addEventListener('click', () => {
            engine.playVinylScratch()
            storeScene.triggerTurntableSpin()
        })

        zoneActions.append(digBtn, spinBtn)
    }

    zoneActionCard.classList.remove('hidden')
}

function renderShelfBrowser() {
    if (nearbyGondolaIndex === null) {
        shelfPromptPill.classList.add('hidden')
        shelfBrowserCard.classList.add('hidden')
        renderZoneCard()
        return
    }

    const spec = GONDOLA_SPECS[nearbyGondolaIndex]
    const entries = getSlotsForGondola(nearbyGondolaIndex)

    shelfPromptName.textContent = spec.name
    shelfBrowserTitle.textContent = spec.name

    shelfPromptPill.classList.toggle('hidden', isShelfOpen)
    shelfBrowserCard.classList.toggle('hidden', !isShelfOpen)
    renderZoneCard()

    if (!isShelfOpen) return

    shelfSlotsGrid.innerHTML = ''
    entries.forEach(({ slot, slotIndex, tape }, localIdx) => {
        const keyNum = localIdx + 1
        const isUpper = slot.tier === 'upper'
        const isPlaying = Boolean(tape && engine.activeTape?.id === tape.id && engine.isPlaying)
        const isHeld = Boolean(tape && heldTape?.id === tape.id)

        const card = document.createElement('div')
        card.className = `shelf-slot-card${!tape ? ' empty' : ''}${isPlaying ? ' playing' : ''}`

        if (!tape) {
            card.innerHTML = `
                <div class="slot-card-top">
                    <span class="tier-badge ${isUpper ? 'upper' : 'lower'}">${isUpper ? 'TOP SHELF' : 'BOTTOM SHELF'} · ${slot.label}</span>
                    <kbd>${keyNum}</kbd>
                </div>
                <div class="slot-body">
                    <div class="slot-thumb" style="background:#485463;color:#f2d5b5;">OPEN</div>
                    <div class="slot-text">
                        <div class="slot-title">Empty Display Stand</div>
                        <div class="slot-artist">Slot #${slotIndex + 1} ready for a tape</div>
                    </div>
                </div>
                <div class="slot-actions">
                    <button class="btn btn-primary btn-sm stock-slot-btn" type="button">+ Pick Music Here</button>
                    ${heldTape ? '<button class="btn btn-ghost btn-sm place-held-btn" type="button">Place Held Tape</button>' : ''}
                </div>
            `
            card.querySelector('.stock-slot-btn').addEventListener('click', () => {
                openCatalogModalForSlot(slotIndex)
            })
            card.querySelector('.place-held-btn')?.addEventListener('click', () => {
                shelfSlots[slotIndex] = heldTape
                dropHeldTape()
                refreshShelves()
            })
        } else {
            const thumbHtml = tape.coverUrl
                ? `<img class="slot-thumb" src="${tape.coverUrl}" alt="">`
                : `<div class="slot-thumb" style="background:linear-gradient(135deg,${tape.labelBg},${tape.labelAccent})">SIDE A</div>`

            card.innerHTML = `
                <div class="slot-card-top">
                    <span class="tier-badge ${isUpper ? 'upper' : 'lower'}">${isUpper ? 'TOP SHELF' : 'BOTTOM SHELF'}</span>
                    <kbd>${keyNum}</kbd>
                </div>
                <div class="slot-body">
                    ${thumbHtml}
                    <div class="slot-text">
                        <div class="slot-title">${tape.title}</div>
                        <div class="slot-artist">${tape.artist}</div>
                    </div>
                </div>
                <div class="slot-actions">
                    <button class="btn btn-primary btn-sm pickup-slot-btn" type="button" ${isHeld ? 'disabled' : ''}>
                        <kbd>${keyNum}</kbd> ${isHeld ? 'In Hand' : 'Pick Up Tape'}
                    </button>
                    <button class="btn btn-ghost btn-sm swap-slot-btn" type="button">Swap</button>
                    ${renderSpotifyAttribHtml(tape, { compact: true })}
                </div>
            `
            card.querySelector('.pickup-slot-btn').addEventListener('click', () => {
                pickUpTapeToHand(tape)
            })
            card.querySelector('.swap-slot-btn').addEventListener('click', () => {
                openCatalogModalForSlot(slotIndex)
            })
        }

        shelfSlotsGrid.appendChild(card)
    })
}

function pickCrateTracks(forceReshuffle = false) {
    const pool = shelfSlots.filter(Boolean)
    const sourcePool = pool.length ? pool : DEFAULT_TAPES

    if (!forceReshuffle && crateTracks.length === 4) {
        // Refresh metadata/covers from current shelfSlots when available
        crateTracks = crateTracks.map(
            (oldTrack) => sourcePool.find((t) => t.id === oldTrack.id) || oldTrack
        )
        return crateTracks
    }

    const shuffled = [...sourcePool]
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1))
        ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
    }
    crateTracks = shuffled.slice(0, 4)
    return crateTracks
}

async function playCrateTrack(tape) {
    if (!tape) return
    engine.playVinylScratch()
    storeScene.triggerTurntableSpin()
    await playTapeAtCounter(tape)
}

function renderCrateBrowser() {
    if (nearbyZone !== 'turntable') {
        isCrateOpen = false
    }
    crateBrowserCard.classList.toggle('hidden', !isCrateOpen)
    if (!isCrateOpen) return

    const picks = pickCrateTracks(false)
    crateSlotsGrid.innerHTML = ''
    picks.forEach((tape, idx) => {
        const keyNum = idx + 1
        const isPlaying = Boolean(engine.activeTape?.id === tape.id && engine.isPlaying)
        const isHeld = Boolean(heldTape?.id === tape.id)

        const card = document.createElement('div')
        card.className = `shelf-slot-card${isPlaying ? ' playing' : ''}`

        const thumbHtml = tape.coverUrl
            ? `<img class="slot-thumb" src="${tape.coverUrl}" alt="">`
            : `<div class="slot-thumb" style="background:linear-gradient(135deg,${tape.labelBg},${tape.labelAccent})">LP ${keyNum}</div>`

        card.innerHTML = `
            <div class="slot-card-top">
                <span class="tier-badge ${idx % 2 === 0 ? 'upper' : 'lower'}">CRATE SLEEVE · ${tape.genre || 'VINYL'}</span>
                <kbd>${keyNum}</kbd>
            </div>
            <div class="slot-body">
                ${thumbHtml}
                <div class="slot-text">
                    <div class="slot-title">${tape.title}</div>
                    <div class="slot-artist">${tape.artist}</div>
                </div>
            </div>
            <div class="slot-actions">
                <button class="btn btn-primary btn-sm spin-crate-btn" type="button">
                    <kbd>${keyNum}</kbd> ${isPlaying ? 'Spinning Now' : 'Spin on Turntable'}
                </button>
                <button class="btn btn-ghost btn-sm pickup-crate-btn" type="button" ${isHeld ? 'disabled' : ''}>
                    ${isHeld ? 'In Hand' : 'Pick Up'}
                </button>
                ${renderSpotifyAttribHtml(tape, { compact: true })}
            </div>
        `

        card.querySelector('.spin-crate-btn').addEventListener('click', () => {
            playCrateTrack(tape)
        })
        card.querySelector('.pickup-crate-btn').addEventListener('click', () => {
            isCrateOpen = false
            renderCrateBrowser()
            pickUpTapeToHand(tape)
        })

        crateSlotsGrid.appendChild(card)
    })
}

function handleNearbyShelfChange(gondolaIndex) {
    nearbyGondolaIndex = gondolaIndex
    if (gondolaIndex === null) {
        isShelfOpen = false
    }
    renderShelfBrowser()
}

function handleShelfSelected(gondolaIndex) {
    dismissToast()
    nearbyGondolaIndex = gondolaIndex
    isShelfOpen = true
    renderShelfBrowser()
}

function handleNearbyZoneChange(zone) {
    nearbyZone = zone
    if (zone !== 'turntable' && isCrateOpen) {
        isCrateOpen = false
        renderCrateBrowser()
    }
    renderZoneCard()
}

function handleZoneAction(zone) {
    dismissToast()
    if (zone === 'counter') {
        if (heldTape) {
            playTapeAtCounter(heldTape)
        } else {
            renderZoneCard()
        }
    } else if (zone === 'sofa') {
        storeScene.toggleSit()
        engine.playTapeClick()
        renderZoneCard()
    } else if (zone === 'turntable') {
        engine.playVinylScratch()
        storeScene.triggerTurntableSpin()
        isCrateOpen = true
        renderCrateBrowser()
        renderZoneCard()
    }
}

function handleCatPetted() {
    dismissToast()
    engine.playCatMeow()
    if (!catToast) return
    catToast.textContent = CAT_LINES[Math.floor(Math.random() * CAT_LINES.length)]
    catToast.classList.remove('hidden')
    clearTimeout(catToastTimer)
    catToastTimer = setTimeout(() => catToast.classList.add('hidden'), 3200)
}

const storeScene = new TapeStoreScene(canvas, engine, {
    onNearbyShelfChange: handleNearbyShelfChange,
    onShelfSelected: handleShelfSelected,
    onTapeSelected: pickUpTapeToHand,
    onNearbyZoneChange: handleNearbyZoneChange,
    onZoneAction: handleZoneAction,
    onCatPetted: handleCatPetted
})

function refreshShelves() {
    storeScene.setCatalog(shelfSlots)
    if (crateTracks.length) pickCrateTracks(false)
    if (isCrateOpen) renderCrateBrowser()
    const filledCount = shelfSlots.filter(Boolean).length
    shelfCountLabel.textContent = `${filledCount} / ${TOTAL_SLOTS} slots filled`

    const prevValue = slotTargetSelect.value
    slotTargetSelect.innerHTML = '<option value="auto">Auto (Next open slot, or rotate)</option>'
    shelfSlots.forEach((tape, idx) => {
        const s = RACK_SLOTS[idx]
        const bayName = GONDOLA_SPECS[s.gondolaIndex].name.replace(' Bay', '')
        const tierShort = s.tier === 'upper' ? 'Top' : 'Btm'
        const opt = document.createElement('option')
        opt.value = String(idx)
        const shortTitle =
            tape && tape.title.length > 20 ? `${tape.title.slice(0, 19)}…` : tape?.title
        opt.textContent = tape
            ? `#${idx + 1} (${bayName} ${tierShort}): ${shortTitle}`
            : `#${idx + 1} (${bayName} ${tierShort}): Empty`
        slotTargetSelect.appendChild(opt)
    })
    if ([...slotTargetSelect.options].some((o) => o.value === prevValue)) {
        slotTargetSelect.value = prevValue
    }

    renderShelfBrowser()
}

function placeSingleTrackOnShelf(track) {
    const selectedMode = slotTargetSelect.value
    let targetIdx = -1

    if (selectedMode !== 'auto') {
        targetIdx = Number(selectedMode)
    } else {
        targetIdx = shelfSlots.findIndex((t) => t === null)
        if (targetIdx === -1) {
            for (let step = 0; step < TOTAL_SLOTS; step++) {
                const candidate = (nextRotateSlot + step) % TOTAL_SLOTS
                if (shelfSlots[candidate]?.id !== engine.activeTape?.id) {
                    targetIdx = candidate
                    nextRotateSlot = (candidate + 1) % TOTAL_SLOTS
                    break
                }
            }
            if (targetIdx === -1) targetIdx = 0
        }
    }

    const placedTape = {
        ...track,
        id: `${track.id}-slot-${targetIdx}-${Date.now()}`
    }
    shelfSlots[targetIdx] = placedTape
    refreshShelves()
    engine.playTapeClick()

    const s = RACK_SLOTS[targetIdx]
    const bayName = GONDOLA_SPECS[s.gondolaIndex].name
    catalogStatus.textContent = `Placed "${placedTape.title}" on ${bayName} (${s.tier === 'upper' ? 'Top' : 'Bottom'} Shelf, Slot #${targetIdx + 1})!`
    renderSearchResults(lastSearchResults)
}

function renderSearchResults(tracks) {
    lastSearchResults = tracks
    searchResultsList.innerHTML = ''

    if (!tracks.length) {
        searchResultsList.innerHTML =
            '<p class="results-empty">Search above to browse tracks and add individual cassettes to your shelves.</p>'
        return
    }

    tracks.forEach((track) => {
        const row = document.createElement('div')
        row.className = 'result-row'

        const coverHtml = track.coverUrl
            ? `<img class="result-cover" src="${track.coverUrl}" alt="">`
            : `<div class="result-cover" style="background:linear-gradient(135deg,${track.labelBg},${track.labelAccent})"></div>`

        row.innerHTML = `
            ${coverHtml}
            <div class="result-meta">
                <div class="result-title">${track.title}</div>
                <div class="result-sub">${track.artist} · ${track.genre}</div>
                ${renderSpotifyAttribHtml(track, { compact: true })}
            </div>
            <div class="result-actions">
                <button class="btn btn-ghost btn-sm preview-one-btn" type="button">Pick Up</button>
                <button class="btn btn-primary btn-sm add-one-btn" type="button">+ Shelf</button>
            </div>
        `

        row.querySelector('.preview-one-btn').addEventListener('click', () => {
            catalogModal.classList.add('hidden')
            pickUpTapeToHand(track)
        })
        row.querySelector('.add-one-btn').addEventListener('click', () => {
            placeSingleTrackOnShelf(track)
        })

        searchResultsList.appendChild(row)
    })
}

refreshShelves()
catalogService.hydrateSpotifyCovers(shelfSlots, refreshShelves)

function syncDeckUI({ isPlaying, mode, tape, tapeMood }) {
    playIcon.classList.toggle('hidden', isPlaying)
    pauseIcon.classList.toggle('hidden', !isPlaying)
    deckReelLeft.classList.toggle('spinning', isPlaying)
    deckReelRight.classList.toggle('spinning', isPlaying)

    const isSpotifySource = tape?.source === 'spotify'
    moodControls.title = isSpotifySource
        ? 'Playback speed controls are disabled for Spotify tracks'
        : 'Analog tape playback speed'
    moodControls.querySelectorAll('.mood-btn').forEach((b) => {
        const isSpeedMod = b.dataset.mood !== 'normal'
        b.disabled = Boolean(isSpotifySource && isSpeedMod)
        b.classList.toggle('active', b.dataset.mood === (isSpotifySource ? 'normal' : tapeMood))
        b.title = isSpotifySource && isSpeedMod ? 'Disabled for Spotify playback' : ''
    })

    renderShelfBrowser()
    renderCrateBrowser()
    renderZoneCard()

    if (!tape) {
        deckTitle.textContent = 'No Tape Inserted'
        deckArtist.textContent = 'Pick up a tape from a shelf and bring it to the Listening Counter'
        deckSource.classList.add('hidden')
        deckSpotifyAttrib.innerHTML = ''
        deckSpotifyAttrib.classList.add('hidden')
        playPauseBtn.disabled = true
        ejectBtn.disabled = true
        return
    }

    const attribHtml = renderSpotifyAttribHtml(tape, { compact: true })
    if (attribHtml) {
        deckSpotifyAttrib.innerHTML = attribHtml
        deckSpotifyAttrib.classList.remove('hidden')
    } else {
        deckSpotifyAttrib.innerHTML = ''
        deckSpotifyAttrib.classList.add('hidden')
    }

    deckTitle.textContent = tape.title
    deckArtist.textContent = `${tape.artist} · ${tape.genre}`
    deckSource.classList.remove('hidden')
    deckSource.textContent =
        mode === 'embed'
            ? 'SPOTIFY EMBED'
            : tape.source === 'spotify'
              ? 'SPOTIFY PREVIEW'
              : tape.source === 'preview'
                ? 'AUDIO PREVIEW'
                : tape.source === 'local'
                  ? 'LOCAL FILE'
                  : 'SYNTH TAPE'

    playPauseBtn.disabled = false
    ejectBtn.disabled = false
}

engine.onStateChange(syncDeckUI)

// Held Tape Actions
goCounterBtn.addEventListener('click', () => storeScene.walkToCounter())
dropTapeBtn.addEventListener('click', dropHeldTape)

// Shelf Prompt & Browser Controls
openShelfBtn.addEventListener('click', () => {
    if (nearbyGondolaIndex !== null) {
        dismissToast()
        isShelfOpen = true
        renderShelfBrowser()
    }
})
closeShelfBtn.addEventListener('click', () => {
    isShelfOpen = false
    renderShelfBrowser()
})
shuffleCrateBtn.addEventListener('click', () => {
    engine.playVinylScratch()
    storeScene.triggerTurntableSpin()
    pickCrateTracks(true)
    renderCrateBrowser()
})
closeCrateBtn.addEventListener('click', () => {
    isCrateOpen = false
    renderCrateBrowser()
    renderZoneCard()
})

// Deck Actions
function handleTogglePlayPause() {
    if (engine.mode === 'embed' && spotifyController) {
        spotifyController.togglePlay()
        setTimeout(focusStoreCanvas, 50)
        return
    }
    engine.togglePlay()
}

playPauseBtn.addEventListener('click', handleTogglePlayPause)
ejectBtn.addEventListener('click', () => {
    engine.eject()
    storeScene.setActiveTape(null)
    stopSpotifyEmbed()
})
closeEmbedBtn.addEventListener('click', () => spotifyEmbedBox.classList.add('embed-hidden'))

moodControls.addEventListener('click', (e) => {
    const btn = e.target.closest('.mood-btn')
    if (!btn) return
    engine.setTapeMood(btn.dataset.mood)
})

volumeSlider.addEventListener('input', (e) => {
    engine.setVolume(parseFloat(e.target.value))
})

cameraControls.addEventListener('click', (e) => {
    const btn = e.target.closest('.cam-btn')
    if (!btn) return
    cameraControls.querySelectorAll('.cam-btn').forEach((b) => b.classList.remove('active'))
    btn.classList.add('active')
    storeScene.setCameraMode(btn.dataset.cam)
})

audioFileInput.addEventListener('change', async (e) => {
    const file = e.target.files?.[0]
    if (file) {
        dismissToast()
        await engine.loadLocalFile(file)
        storeScene.setActiveTape(engine.activeTape)
    }
    audioFileInput.value = ''
})

// Keyboard shortcuts
window.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT') {
        return
    }
    const key = e.key.toLowerCase()

    if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(key)) {
        dismissToast()
    }

    if (key === 'e') {
        // Priority: open/close shelf if near shelf, otherwise interact with zone (counter/sofa/turntable)
        if (nearbyGondolaIndex !== null) {
            dismissToast()
            isShelfOpen = !isShelfOpen
            renderShelfBrowser()
            return
        }
        if (nearbyZone === 'counter') {
            if (heldTape) {
                playTapeAtCounter(heldTape)
            } else if (engine.activeTape) {
                const ejected = engine.activeTape
                engine.eject()
                storeScene.setActiveTape(null)
                if (ejected.source !== 'local') pickUpTapeToHand(ejected)
            }
            return
        }
        if (nearbyZone === 'sofa') {
            storeScene.toggleSit()
            engine.playTapeClick()
            renderZoneCard()
            return
        }
        if (nearbyZone === 'turntable') {
            dismissToast()
            engine.playTapeClick()
            isCrateOpen = !isCrateOpen
            renderCrateBrowser()
            renderZoneCard()
            return
        }
    }

    if (['1', '2', '3', '4'].includes(key)) {
        if (nearbyGondolaIndex !== null) {
            const entries = getSlotsForGondola(nearbyGondolaIndex)
            const chosen = entries[Number(key) - 1]
            if (chosen) {
                if (chosen.tape) {
                    pickUpTapeToHand(chosen.tape)
                } else {
                    openCatalogModalForSlot(chosen.slotIndex)
                }
            }
            return
        }
        if (isCrateOpen && nearbyZone === 'turntable') {
            const chosen = crateTracks[Number(key) - 1]
            if (chosen) playCrateTrack(chosen)
            return
        }
    }

    if (key === 'r' && isCrateOpen && nearbyZone === 'turntable') {
        engine.playVinylScratch()
        storeScene.triggerTurntableSpin()
        pickCrateTracks(true)
        renderCrateBrowser()
        return
    }

    if (key === 'p') {
        storeScene.petCat()
        return
    }

    if (e.code === 'Space' && engine.activeTape) {
        e.preventDefault()
        handleTogglePlayPause()
    }
})

// Spotify & Catalog Modal Logic
function syncSpotifyUI() {
    const connected = catalogService.isSpotifyConnected()
    spotifyStatusDot.classList.toggle('online', connected)
    spotifyAuthArea.classList.toggle('hidden', connected)
    spotifyConnectedArea.classList.toggle('hidden', !connected)
    spotifyRedirectEl.textContent = catalogService.getRedirectUri()
    if (catalogService.clientId) {
        spotifyClientInput.value = catalogService.clientId
    }
}

spotifyModalBtn.addEventListener('click', () => {
    syncSpotifyUI()
    catalogStatus.textContent = ''
    catalogModal.classList.remove('hidden')
    setTimeout(() => {
        if (!tabQuick.classList.contains('hidden')) {
            quickSearchInput?.focus()
        } else if (!spotifyConnectedArea.classList.contains('hidden')) {
            spotifySearchInput?.focus()
        } else {
            spotifyClientInput?.focus()
        }
    }, 20)
})
catalogCloseBtn.addEventListener('click', () => catalogModal.classList.add('hidden'))
catalogModal.addEventListener('click', (e) => {
    if (e.target === catalogModal) catalogModal.classList.add('hidden')
})

tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
        tabBtns.forEach((b) => b.classList.remove('active'))
        btn.classList.add('active')
        const isQuick = btn.dataset.tab === 'quick'
        tabQuick.classList.toggle('hidden', !isQuick)
        tabSpotify.classList.toggle('hidden', isQuick)
    })
})

async function searchQuickCatalog(query) {
    catalogStatus.textContent = `Searching "${query}"...`
    try {
        const tracks = await catalogService.searchPublicCatalog(query)
        renderSearchResults(tracks)
        catalogStatus.textContent = `Found ${tracks.length} tracks. Click "+ Shelf" to stock or "Pick Up" to carry!`
    } catch (err) {
        catalogStatus.textContent = err.message || 'Search failed.'
    }
}

quickSearchForm.addEventListener('submit', (e) => {
    e.preventDefault()
    searchQuickCatalog(quickSearchInput.value)
})

document.querySelectorAll('.chip-btn').forEach((chip) => {
    chip.addEventListener('click', () => {
        quickSearchInput.value = chip.dataset.query
        searchQuickCatalog(chip.dataset.query)
    })
})

copyRedirectBtn.addEventListener('click', async () => {
    try {
        await navigator.clipboard.writeText(catalogService.getRedirectUri())
        catalogStatus.textContent = 'Copied Redirect URI to clipboard.'
    } catch {
        catalogStatus.textContent = 'Copy the Redirect URI manually above.'
    }
})

spotifyConnectBtn.addEventListener('click', async () => {
    try {
        await catalogService.startSpotifyLogin(spotifyClientInput.value)
    } catch (err) {
        catalogStatus.textContent = err.message
    }
})

spotifyDisconnectBtn.addEventListener('click', () => {
    catalogService.disconnectSpotify()
    syncSpotifyUI()
    catalogStatus.textContent = 'Disconnected from Spotify.'
})

spotifySearchForm.addEventListener('submit', async (e) => {
    e.preventDefault()
    catalogStatus.textContent = 'Searching Spotify Web API...'
    try {
        const tracks = await catalogService.searchSpotifyTracks(spotifySearchInput.value)
        renderSearchResults(tracks)
        catalogStatus.textContent = `Found ${tracks.length} Spotify tracks. Click "+ Shelf" on the song you want!`
    } catch (err) {
        catalogStatus.textContent = err.message
        syncSpotifyUI()
    }
})

restoreDefaultBtn.addEventListener('click', () => {
    shelfSlots = Array.from({ length: TOTAL_SLOTS }, (_, i) => DEFAULT_TAPES[i] || null)
    nextRotateSlot = 0
    refreshShelves()
catalogService.hydrateSpotifyCovers(shelfSlots, refreshShelves)
    catalogStatus.textContent = 'Reset all 16 shelf slots to the default Spotify playlist!'
})

// Handle Spotify OAuth callback
;(async () => {
    try {
        const authed = await catalogService.handleAuthCallbackIfPresent()
        syncSpotifyUI()
        if (authed) {
            const tracks = await catalogService.searchSpotifyTracks('synthwave')
            renderSearchResults(tracks)
            catalogModal.classList.remove('hidden')
            document.querySelector('[data-tab="spotify"]')?.click()
            catalogStatus.textContent = 'Connected to Spotify! Pick any song below to add to your shelves.'
        }
    } catch (err) {
        syncSpotifyUI()
        catalogStatus.textContent = err.message
    }
})()
