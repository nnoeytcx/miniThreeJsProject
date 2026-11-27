import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'

export const GONDOLA_SPECS = [
    { name: 'Twilight Bay', x: -4.65, z: 1.85, side: -1, accent: '#485463', wood: '#b99c8b' },
    { name: 'Taupe Bay', x: -4.65, z: -1.75, side: -1, accent: '#b99c8b', wood: '#7a828c' },
    { name: 'Pewter Bay', x: 4.65, z: 1.85, side: 1, accent: '#7a828c', wood: '#b99c8b' },
    { name: 'Peach Bay', x: 4.65, z: -1.75, side: 1, accent: '#f2d5b5', wood: '#485463' }
]

// 16 total cassette display slots (4 per wooden bookcase bay: 2 upper + 2 lower)
export const RACK_SLOTS = []
GONDOLA_SPECS.forEach((g, gondolaIndex) => {
    const faceDir = g.side === -1 ? 1 : -1
    const rotY = g.side === -1 ? Math.PI * 0.42 : -Math.PI * 0.42
    RACK_SLOTS.push(
        { gondolaIndex, x: g.x - faceDir * 0.14, y: 1.54, z: g.z - 0.68, rotY, rackX: g.x, rackZ: g.z, tier: 'upper', label: 'Top Left' },
        { gondolaIndex, x: g.x - faceDir * 0.14, y: 1.54, z: g.z + 0.68, rotY, rackX: g.x, rackZ: g.z, tier: 'upper', label: 'Top Right' }
    )
    RACK_SLOTS.push(
        { gondolaIndex, x: g.x + faceDir * 0.34, y: 0.94, z: g.z - 0.68, rotY, rackX: g.x, rackZ: g.z, tier: 'lower', label: 'Bottom Left' },
        { gondolaIndex, x: g.x + faceDir * 0.34, y: 0.94, z: g.z + 0.68, rotY, rackX: g.x, rackZ: g.z, tier: 'lower', label: 'Bottom Right' }
    )
})

const COLLIDERS = [
    { minX: -5.45, maxX: -3.85, minZ: 0.55, maxZ: 3.15 },
    { minX: -5.45, maxX: -3.85, minZ: -3.05, maxZ: -0.45 },
    { minX: 3.85, maxX: 5.45, minZ: 0.55, maxZ: 3.15 },
    { minX: 3.85, maxX: 5.45, minZ: -3.05, maxZ: -0.45 },
    { minX: -2.45, maxX: 2.45, minZ: -4.85, maxZ: -2.65 },
    { minX: -7.55, maxX: -4.35, minZ: 3.75, maxZ: 5.45 },
    { minX: 4.25, maxX: 7.55, minZ: 3.75, maxZ: 5.45 },
    { minX: -7.75, maxX: -6.55, minZ: -5.8, maxZ: -4.55 },
    { minX: 6.55, maxX: 7.75, minZ: -5.8, maxZ: -4.55 },
    // Left wall library bookcase + ladder, right wall console, back-left/right bookshelves, side benches, cat tree, A-frame
    { minX: -8.6, maxX: -7.25, minZ: -1.25, maxZ: 1.35 },
    { minX: 7.45, maxX: 8.6, minZ: -1.25, maxZ: 1.35 },
    { minX: -6.4, maxX: -4.5, minZ: -6.35, maxZ: -5.5 },
    { minX: 4.5, maxX: 6.4, minZ: -6.35, maxZ: -5.5 },
    { minX: -8.6, maxX: -7.5, minZ: -3.15, maxZ: -1.55 },
    { minX: 7.5, maxX: 8.6, minZ: -3.15, maxZ: -1.55 },
    { minX: 2.55, maxX: 3.35, minZ: -4.65, maxZ: -3.75 },
    { minX: -3.15, maxX: -2.25, minZ: 4.85, maxZ: 5.55 }
]

const STORE_BOUNDS = { minX: -7.8, maxX: 7.8, minZ: -5.6, maxZ: 5.55 }

function lerpAngle(current, target, t) {
    let diff = ((target - current + Math.PI) % (Math.PI * 2)) - Math.PI
    if (diff < -Math.PI) diff += Math.PI * 2
    return current + diff * t
}

export class TapeStoreScene {
    constructor(canvas, musicEngine, callbacks = {}) {
        this.canvas = canvas
        this.engine = musicEngine
        this.onNearbyShelfChange = callbacks.onNearbyShelfChange || (() => {})
        this.onShelfSelected = callbacks.onShelfSelected || (() => {})
        this.onTapeSelected = callbacks.onTapeSelected || (() => {})
        this.onNearbyZoneChange = callbacks.onNearbyZoneChange || (() => {})
        this.onZoneAction = callbacks.onZoneAction || (() => {})
        this.onCatPetted = callbacks.onCatPetted || (() => {})

        this.sizes = { width: window.innerWidth, height: window.innerHeight }

        // Warm dusk slate & candlelight shop atmosphere
        this.scene = new THREE.Scene()
        this.scene.background = new THREE.Color('#2b323a')
        this.scene.fog = new THREE.FogExp2('#2b323a', 0.014)

        this.camera = new THREE.PerspectiveCamera(
            52,
            this.sizes.width / this.sizes.height,
            0.1,
            80
        )
        this.camera.position.set(0, 5.1, 8.8)
        this.scene.add(this.camera)

        this.renderer = new THREE.WebGLRenderer({
            canvas: this.canvas,
            antialias: true,
            powerPreference: 'high-performance'
        })
        this.renderer.setSize(this.sizes.width, this.sizes.height)
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
        this.renderer.shadowMap.enabled = true
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping
        this.renderer.toneMappingExposure = 1.02

        this.controls = new OrbitControls(this.camera, this.canvas)
        this.controls.enableDamping = true
        this.controls.dampingFactor = 0.07
        this.controls.maxPolarAngle = Math.PI * 0.465
        this.controls.minDistance = 3.2
        this.controls.maxDistance = 16.5
        this.controls.target.set(0, 1.1, 1.4)

        this.cameraMode = 'follow'
        this.keys = new Set()
        this.walkTarget = null
        this.pendingPickupTapeId = null
        this.pendingShelfIndex = null
        this.pendingZoneAction = null

        this.clock = new THREE.Clock()
        this.raycaster = new THREE.Raycaster()
        this.pointer = new THREE.Vector2(-99, -99)

        this.rackGroups = []
        this.interactiveZoneGroups = []
        this.tapeDisplays = []
        this.emptyPedestals = []
        this.swayingPlants = []
        this.sunShafts = []
        this.floatingHearts = []

        this.nearbyGondolaIndex = null
        this.nearbyZone = null
        this.heldTapeId = null
        this.activeTapeId = null
        this.isSitting = false
        this.turntableSpinBoost = 0
        this.counterBars = []
        this.counterReels = []
        this.boomboxTapeMat = null
        this.merchVinyl = null
        this.vinylLabelMat = null
        this.turntableArm = null
        this.upperBody = null
        this.toteBag = null
        this.charEyeMeshes = []
        this.charBlinkTimer = 2.9

        // Cat animation state
        this.catHitGroup = null
        this.catStretchTimer = 0
        this.catBlinkTimer = 2.4
        this.catIsBlinking = false
        this.catEarTwitch = 0

        this._buildLights()
        this._buildStoreRoom()
        this._buildSculptedRacks()
        this._buildListeningCounter()
        this._buildShopCat()
        this._buildStoreDetails()
        this._buildDustMotes()
        this._buildCharacter()
        this._buildWalkMarker()
        this._bindEvents()
        this._animate()
    }

    _buildLights() {
        const hemi = new THREE.HemisphereLight('#f2d5b5', '#485463', 1.4)
        this.scene.add(hemi)

        // Warm peach-cream sunlight / twilight glow entering through storefront windows
        this.sunLight = new THREE.DirectionalLight('#f2d5b5', 1.55)
        this.sunLight.position.set(5.2, 6.8, 8.8)
        this.sunLight.castShadow = true
        this.sunLight.shadow.mapSize.set(1024, 1024)
        this.sunLight.shadow.camera.near = 1
        this.sunLight.shadow.camera.far = 28
        this.sunLight.shadow.camera.left = -10
        this.sunLight.shadow.camera.right = 10
        this.sunLight.shadow.camera.top = 10
        this.sunLight.shadow.camera.bottom = -10
        this.sunLight.shadow.bias = -0.0005
        this.scene.add(this.sunLight)

        this.warmLeftLight = new THREE.PointLight('#f2d5b5', 8.5, 16, 1.35)
        this.warmLeftLight.position.set(-4.8, 3.6, 0.2)
        this.scene.add(this.warmLeftLight)

        this.warmRightLight = new THREE.PointLight('#f2d5b5', 8.5, 16, 1.35)
        this.warmRightLight.position.set(4.8, 3.6, 0.2)
        this.scene.add(this.warmRightLight)

        this.counterLight = new THREE.PointLight('#f2d5b5', 10.0, 14, 1.35)
        this.counterLight.position.set(0, 3.3, -3.5)
        this.scene.add(this.counterLight)

        this.loungeLampLight = new THREE.PointLight('#f2d5b5', 6.5, 9, 1.5)
        this.loungeLampLight.position.set(-7.1, 2.0, 4.0)
        this.scene.add(this.loungeLampLight)
    }

    _createOakPlankFloorTexture() {
        const size = 512
        const c = document.createElement('canvas')
        c.width = size
        c.height = size
        const ctx = c.getContext('2d')

        ctx.fillStyle = '#3b424b'
        ctx.fillRect(0, 0, size, size)

        const w = 128
        const h = 32
        const shades = ['#485463', '#545d68', '#424c58', '#5e5653']
        for (let y = 0; y < size; y += h) {
            const offset = (y / h) % 2 === 0 ? 0 : w / 2
            for (let x = -w; x < size + w; x += w) {
                const idx = Math.abs((Math.floor(x / w) + y / h * 3) % shades.length)
                ctx.fillStyle = shades[idx]
                ctx.fillRect(x + offset, y, w - 2, h - 2)

                ctx.fillStyle = 'rgba(43, 50, 58, 0.26)'
                ctx.fillRect(x + offset, y + 8, w - 2, 1.2)
                ctx.fillRect(x + offset, y + 20, w - 2, 1.2)
            }
        }

        const tex = new THREE.CanvasTexture(c)
        tex.wrapS = THREE.RepeatWrapping
        tex.wrapT = THREE.RepeatWrapping
        tex.repeat.set(4, 5)
        tex.colorSpace = THREE.SRGBColorSpace
        return tex
    }

    _createVintageShopSignTexture() {
        const c = document.createElement('canvas')
        c.width = 1024
        c.height = 256
        const ctx = c.getContext('2d')

        ctx.fillStyle = '#2b323a'
        ctx.fillRect(0, 0, 1024, 256)

        ctx.strokeStyle = '#b99c8b'
        ctx.lineWidth = 14
        ctx.strokeRect(16, 16, 992, 224)

        ctx.strokeStyle = '#7a828c'
        ctx.lineWidth = 4
        ctx.strokeRect(30, 30, 964, 196)

        // Cute cat ears + head silhouette icon on left of sign
        ctx.fillStyle = '#f2d5b5'
        ctx.beginPath()
        ctx.arc(138, 134, 42, 0, Math.PI * 2)
        ctx.fill()
        ctx.beginPath()
        ctx.moveTo(100, 114); ctx.lineTo(106, 68); ctx.lineTo(132, 98); ctx.closePath(); ctx.fill()
        ctx.beginPath()
        ctx.moveTo(176, 114); ctx.lineTo(170, 68); ctx.lineTo(144, 98); ctx.closePath(); ctx.fill()
        ctx.strokeStyle = '#2b323a'
        ctx.lineWidth = 4
        ctx.beginPath(); ctx.arc(124, 134, 8, 0.2, Math.PI - 0.2); ctx.stroke()
        ctx.beginPath(); ctx.arc(152, 134, 8, 0.2, Math.PI - 0.2); ctx.stroke()

        ctx.fillStyle = '#f2d5b5'
        ctx.font = 'bold 68px Georgia, serif'
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillText("MISO'S TAPES", 548, 106)

        ctx.font = '600 24px monospace'
        ctx.fillStyle = '#b99c8b'
        ctx.fillText('NEIGHBORHOOD CASSETTES  •  EST. 1994  •  SPOTIFY READY', 548, 178)

        const tex = new THREE.CanvasTexture(c)
        tex.colorSpace = THREE.SRGBColorSpace
        return tex
    }

    _createOpenSignTexture() {
        const c = document.createElement('canvas')
        c.width = 256
        c.height = 128
        const ctx = c.getContext('2d')
        ctx.fillStyle = '#485463'
        ctx.fillRect(0, 0, 256, 128)
        ctx.strokeStyle = '#b99c8b'
        ctx.lineWidth = 8
        ctx.strokeRect(10, 10, 236, 108)
        ctx.fillStyle = '#f2d5b5'
        ctx.font = 'bold 46px Georgia, serif'
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillText('OPEN', 128, 66)
        const tex = new THREE.CanvasTexture(c)
        tex.colorSpace = THREE.SRGBColorSpace
        return tex
    }

    _createChalkboardTexture() {
        const c = document.createElement('canvas')
        c.width = 256
        c.height = 360
        const ctx = c.getContext('2d')
        ctx.fillStyle = '#2b323a'
        ctx.fillRect(0, 0, 256, 360)
        ctx.strokeStyle = '#b99c8b'
        ctx.lineWidth = 6
        ctx.strokeRect(14, 14, 228, 332)

        ctx.fillStyle = '#f2d5b5'
        ctx.textAlign = 'center'
        ctx.font = 'bold 26px Georgia, serif'
        ctx.fillText("MISO'S TAPES", 128, 72)

        ctx.fillStyle = '#b99c8b'
        ctx.font = '600 18px monospace'
        ctx.fillText('~ NOW PLAYING ~', 128, 120)

        ctx.fillStyle = '#d3d9e0'
        ctx.font = '18px Georgia, serif'
        ctx.fillText('Analog Cassettes', 128, 178)
        ctx.fillText('Vinyl Crate Corner', 128, 212)
        ctx.fillText('Twilight Lo-Fi', 128, 246)

        ctx.fillStyle = '#f2d5b5'
        ctx.font = 'bold 17px monospace'
        ctx.fillText('PET THE CAT!', 128, 304)

        const tex = new THREE.CanvasTexture(c)
        tex.colorSpace = THREE.SRGBColorSpace
        return tex
    }

    _buildStoreRoom() {
        // Warm weathered oak floor
        const floorGeo = new THREE.PlaneGeometry(18, 14)
        const floorMat = new THREE.MeshStandardMaterial({
            map: this._createOakPlankFloorTexture(),
            roughness: 0.62,
            metalness: 0.04
        })
        this.floorMesh = new THREE.Mesh(floorGeo, floorMat)
        this.floorMesh.rotation.x = -Math.PI / 2
        this.floorMesh.receiveShadow = true
        this.scene.add(this.floorMesh)

        const creamWallMat = new THREE.MeshStandardMaterial({ color: '#485463', roughness: 0.9 })
        const sageWainscotMat = new THREE.MeshStandardMaterial({ color: '#2b323a', roughness: 0.85 })
        const woodMat = new THREE.MeshStandardMaterial({ color: '#8f7567', roughness: 0.62 })

        // Back wall + sage green wainscoting
        const backWall = new THREE.Mesh(new THREE.BoxGeometry(18, 6.2, 0.3), creamWallMat)
        backWall.position.set(0, 3.1, -6.5)
        backWall.receiveShadow = true
        this.scene.add(backWall)

        const backWainscot = new THREE.Mesh(new THREE.BoxGeometry(17.6, 1.35, 0.34), sageWainscotMat)
        backWainscot.position.set(0, 0.675, -6.48)
        backWainscot.receiveShadow = true
        this.scene.add(backWainscot)

        // Side walls + sage wainscoting
        const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.3, 6.2, 14), creamWallMat)
        leftWall.position.set(-8.6, 3.1, 0)
        this.scene.add(leftWall)

        const leftWainscot = new THREE.Mesh(new THREE.BoxGeometry(0.34, 1.35, 13.6), sageWainscotMat)
        leftWainscot.position.set(-8.58, 0.675, 0)
        this.scene.add(leftWainscot)

        const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.3, 6.2, 14), creamWallMat)
        rightWall.position.set(8.6, 3.1, 0)
        this.scene.add(rightWall)

        const rightWainscot = new THREE.Mesh(new THREE.BoxGeometry(0.34, 1.35, 13.6), sageWainscotMat)
        rightWainscot.position.set(8.58, 0.675, 0)
        this.scene.add(rightWainscot)

        // Wooden Front Storefront Windows letting soft afternoon sunlight pour in
        const glassMat = new THREE.MeshPhysicalMaterial({
            color: '#fff6e5',
            transparent: true,
            opacity: 0.16,
            roughness: 0.1
        })

        for (const side of [-1, 1]) {
            const lowerKick = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.85, 0.24), sageWainscotMat)
            lowerKick.position.set(side * 5.6, 0.425, 6.25)
            this.scene.add(lowerKick)

            // Interior wooden window sill
            const sill = new THREE.Mesh(new THREE.BoxGeometry(5.9, 0.08, 0.44), woodMat)
            sill.position.set(side * 5.6, 0.88, 6.18)
            this.scene.add(sill)

            const windowGlass = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 4.2), glassMat)
            windowGlass.position.set(side * 5.6, 3.0, 6.25)
            this.scene.add(windowGlass)

            const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.14, 4.6, 0.22), woodMat)
            mullion.position.set(side * 2.75, 3.0, 6.25)
            this.scene.add(mullion)
        }
        const headerBeam = new THREE.Mesh(new THREE.BoxGeometry(17.4, 1.1, 0.28), woodMat)
        headerBeam.position.set(0, 5.65, 6.25)
        this.scene.add(headerBeam)

        // Soft afternoon sunlight shafts slanting in from the windows
        const shaftMat = new THREE.MeshBasicMaterial({
            color: '#fff0cc',
            transparent: true,
            opacity: 0.09,
            side: THREE.DoubleSide,
            depthWrite: false
        })
        for (const sx of [-5.2, 5.2]) {
            const shaft = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 7.5), shaftMat)
            shaft.position.set(sx * 0.85, 2.2, 3.6)
            shaft.rotation.set(-0.65, sx < 0 ? 0.35 : -0.35, 0)
            this.scene.add(shaft)
            this.sunShafts.push(shaft)
        }

        // Hanging wooden OPEN sign in front window
        const openSign = new THREE.Mesh(
            new THREE.PlaneGeometry(1.1, 0.56),
            new THREE.MeshBasicMaterial({ map: this._createOpenSignTexture(), side: THREE.DoubleSide })
        )
        openSign.position.set(-4.3, 2.7, 6.08)
        this.scene.add(openSign)

        // Vintage Shop Sign on Back Wall in Wooden Frame
        const signFrame = new THREE.Mesh(new THREE.BoxGeometry(6.85, 1.85, 0.1), woodMat)
        signFrame.position.set(0, 4.35, -6.36)
        this.scene.add(signFrame)

        const sign = new THREE.Mesh(
            new THREE.PlaneGeometry(6.6, 1.65),
            new THREE.MeshBasicMaterial({ map: this._createVintageShopSignTexture() })
        )
        sign.position.set(0, 4.35, -6.3)
        this.scene.add(sign)

        // Warm wooden slats flanking the sign
        for (const side of [-1, 1]) {
            for (let i = 0; i < 7; i++) {
                const slat = new THREE.Mesh(new THREE.BoxGeometry(0.12, 4.9, 0.08), woodMat)
                slat.position.set(side * (4.15 + i * 0.45), 2.7, -6.32)
                this.scene.add(slat)
            }
        }

        // Cozy Woven Slate, Taupe & Peach Runner Rug
        const rugBorder = new THREE.Mesh(
            new THREE.PlaneGeometry(3.1, 8.2),
            new THREE.MeshStandardMaterial({ color: '#485463', roughness: 0.95 })
        )
        rugBorder.rotation.x = -Math.PI / 2
        rugBorder.position.set(0, 0.008, 1.2)
        rugBorder.receiveShadow = true
        this.scene.add(rugBorder)

        const rugCream = new THREE.Mesh(
            new THREE.PlaneGeometry(2.65, 7.75),
            new THREE.MeshStandardMaterial({ color: '#b99c8b', roughness: 0.95 })
        )
        rugCream.rotation.x = -Math.PI / 2
        rugCream.position.set(0, 0.01, 1.2)
        rugCream.receiveShadow = true
        this.scene.add(rugCream)

        const rugSage = new THREE.Mesh(
            new THREE.PlaneGeometry(2.2, 7.25),
            new THREE.MeshStandardMaterial({ color: '#f2d5b5', roughness: 0.95 })
        )
        rugSage.rotation.x = -Math.PI / 2
        rugSage.position.set(0, 0.013, 1.2)
        rugSage.receiveShadow = true
        this.scene.add(rugSage)

        // Cozy Woven Welcome Mat inside entrance
        const welcomeMat = new THREE.Mesh(
            new THREE.BoxGeometry(2.15, 0.018, 1.05),
            new THREE.MeshStandardMaterial({ color: '#7a828c', roughness: 0.96 })
        )
        welcomeMat.position.set(0, 0.01, 5.75)
        welcomeMat.receiveShadow = true
        this.scene.add(welcomeMat)

        const welcomeBorder = new THREE.Mesh(
            new THREE.BoxGeometry(1.9, 0.022, 0.8),
            new THREE.MeshStandardMaterial({ color: '#b99c8b', roughness: 0.94 })
        )
        welcomeBorder.position.set(0, 0.012, 5.75)
        welcomeBorder.receiveShadow = true
        this.scene.add(welcomeBorder)

        // Storefront Window Sill Pots, Vintage Books & Warm String Lights
        const sillPotColors = ['#b99c8b', '#485463', '#f2d5b5']
        for (const side of [-1, 1]) {
            for (let p = 0; p < 3; p++) {
                const sillPot = this._createFlowerVase(sillPotColors[(p + (side > 0 ? 1 : 0)) % 3], 0.72)
                sillPot.position.set(side * (4.15 + p * 1.35), 0.92, 6.14)
                this.scene.add(sillPot)
            }
            // Tiny golden peach fairy light bulbs draped across window header
            for (let b = 0; b < 7; b++) {
                const bx = side * (3.1 + b * 0.78)
                const sag = Math.sin((b / 6) * Math.PI) * 0.28
                const fairy = new THREE.Mesh(
                    new THREE.SphereGeometry(0.042, 8, 6),
                    new THREE.MeshBasicMaterial({ color: '#f2d5b5' })
                )
                fairy.position.set(bx, 4.95 - sag, 6.08)
                this.scene.add(fairy)
            }
        }

        // Corner potted indoor trees
        ;[-7.15, 7.15].forEach((px, i) => {
            const plant = this._createCornerTree(i === 0 ? '#b99c8b' : '#485463', i === 0 ? '#f2d5b5' : '#b99c8b')
            plant.position.set(px, 0, -5.2)
            this.scene.add(plant)
        })
    }

    _createCornerTree(potColor = '#c88789', flowerColor = '#f6efe2') {
        const plant = new THREE.Group()
        const pot = new THREE.Mesh(
            new THREE.CylinderGeometry(0.46, 0.34, 0.72, 20),
            new THREE.MeshStandardMaterial({ color: potColor, roughness: 0.6 })
        )
        pot.position.y = 0.36
        pot.castShadow = true
        plant.add(pot)

        const soil = new THREE.Mesh(
            new THREE.CylinderGeometry(0.42, 0.42, 0.04, 16),
            new THREE.MeshStandardMaterial({ color: '#6b4f3b', roughness: 0.9 })
        )
        soil.position.y = 0.71
        plant.add(soil)

        const canopy = new THREE.Group()
        const trunkMat = new THREE.MeshStandardMaterial({ color: '#7c5838', roughness: 0.85 })
        const leafMat = new THREE.MeshStandardMaterial({ color: '#64855f', roughness: 0.72 })
        const leafMat2 = new THREE.MeshStandardMaterial({ color: '#7fa179', roughness: 0.72 })

        for (let t = 0; t < 3; t++) {
            const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.05, 1.1 + t * 0.16, 8), trunkMat)
            const a = (t / 3) * Math.PI * 2
            trunk.position.set(Math.cos(a) * 0.1, 1.15, Math.sin(a) * 0.1)
            trunk.rotation.z = Math.cos(a) * 0.12
            trunk.castShadow = true
            canopy.add(trunk)
        }

        for (let l = 0; l < 10; l++) {
            const ang = (l / 10) * Math.PI * 2
            const r = l < 6 ? 0.34 : 0.18
            const leaf = new THREE.Mesh(
                new THREE.SphereGeometry(0.28, 12, 10),
                l % 2 === 0 ? leafMat : leafMat2
            )
            leaf.scale.set(0.85, 1.45, 0.42)
            leaf.position.set(Math.cos(ang) * r, 1.35 + (l % 3) * 0.24, Math.sin(ang) * r)
            leaf.rotation.z = Math.cos(ang) * 0.5
            leaf.rotation.x = Math.sin(ang) * 0.35
            leaf.castShadow = true
            canopy.add(leaf)

            if (l % 3 === 0) {
                const bloom = new THREE.Mesh(
                    new THREE.SphereGeometry(0.075, 10, 8),
                    new THREE.MeshStandardMaterial({ color: flowerColor, roughness: 0.45 })
                )
                bloom.position.set(Math.cos(ang) * (r + 0.18), 1.55 + (l % 3) * 0.2, Math.sin(ang) * (r + 0.18))
                canopy.add(bloom)
            }
        }
        plant.add(canopy)
        this.swayingPlants.push({ mesh: canopy, phase: Math.random() * 6, amp: 0.025 })
        return plant
    }

    /**
     * Warm vintage wooden cassette bookcases with painted sage/rose/honey/cream panels,
     * stacked books tucked inside, and soft brass trim.
     */
    _buildSculptedRacks() {
        const glassLipMat = new THREE.MeshPhysicalMaterial({
            color: '#fffbf2',
            transparent: true,
            opacity: 0.36,
            roughness: 0.15
        })
        const brassMat = new THREE.MeshStandardMaterial({ color: '#c9a059', metalness: 0.65, roughness: 0.32 })
        const bookColors = ['#cf8f93', '#8ca187', '#d9b98c', '#f3eadb']

        GONDOLA_SPECS.forEach((g, gondolaIndex) => {
            const group = new THREE.Group()
            group.position.set(g.x, 0, g.z)
            group.userData = { gondolaIndex }

            const woodMat = new THREE.MeshStandardMaterial({ color: g.wood, roughness: 0.62 })
            const paintedMat = new THREE.MeshStandardMaterial({ color: g.accent, roughness: 0.7 })
            const faceDir = g.side === -1 ? 1 : -1

            // Wooden base cabinet
            const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.26, 2.5), woodMat)
            plinth.position.y = 0.13
            plinth.castShadow = true
            plinth.receiveShadow = true
            group.add(plinth)

            // Painted vintage arch end caps
            for (const endZ of [-1.22, 1.22]) {
                const pillar = new THREE.Mesh(new THREE.BoxGeometry(1.26, 1.38, 0.1), paintedMat)
                pillar.position.set(0, 0.8, endZ)
                pillar.castShadow = true
                group.add(pillar)

                const archTop = new THREE.Mesh(new THREE.CylinderGeometry(0.63, 0.63, 0.1, 24), paintedMat)
                archTop.rotation.x = Math.PI / 2
                archTop.position.set(0, 1.49, endZ)
                archTop.castShadow = true
                group.add(archTop)
            }

            // Wooden spine board
            const spine = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.48, 2.38), woodMat)
            spine.position.set(-faceDir * 0.46, 0.88, 0)
            spine.castShadow = true
            group.add(spine)

            // Lower & Upper stepped wooden shelves
            const lowerShelf = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.08, 2.36), woodMat)
            lowerShelf.position.set(faceDir * 0.3, 0.66, 0)
            lowerShelf.rotation.z = -faceDir * 0.18
            lowerShelf.castShadow = true
            lowerShelf.receiveShadow = true
            group.add(lowerShelf)

            const lowerLip = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.12, 2.36), glassLipMat)
            lowerLip.position.set(faceDir * 0.59, 0.69, 0)
            group.add(lowerLip)

            const upperShelf = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.08, 2.36), woodMat)
            upperShelf.position.set(-faceDir * 0.16, 1.26, 0)
            upperShelf.rotation.z = -faceDir * 0.18
            upperShelf.castShadow = true
            upperShelf.receiveShadow = true
            group.add(upperShelf)

            const upperLip = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.12, 2.36), glassLipMat)
            upperLip.position.set(faceDir * 0.12, 1.29, 0)
            group.add(upperLip)

            // Brass divider fins
            const dividerLower = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.22, 0.03), brassMat)
            dividerLower.position.set(faceDir * 0.3, 0.79, 0)
            group.add(dividerLower)

            const dividerUpper = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.22, 0.03), brassMat)
            dividerUpper.position.set(-faceDir * 0.16, 1.39, 0)
            group.add(dividerUpper)

            // Small stacked vintage books under the front shelf lip for lived-in charm
            for (let b = 0; b < 3; b++) {
                const book = new THREE.Mesh(
                    new THREE.BoxGeometry(0.32, 0.07, 0.42),
                    new THREE.MeshStandardMaterial({ color: bookColors[(gondolaIndex + b) % bookColors.length], roughness: 0.8 })
                )
                book.position.set(faceDir * 0.22, 0.3 + b * 0.072, (gondolaIndex % 2 === 0 ? -0.7 : 0.7))
                book.rotation.y = b * 0.12
                book.castShadow = true
                group.add(book)
            }

            group.traverse((child) => {
                if (child.isMesh) child.userData.gondolaIndex = gondolaIndex
            })
            this.rackGroups.push(group)
            this.scene.add(group)
        })
    }

    _buildListeningCounter() {
        const counterGroup = new THREE.Group()
        counterGroup.position.set(0, 0, -3.95)

        const sagePanelMat = new THREE.MeshStandardMaterial({ color: '#485463', roughness: 0.78 })
        const oakTopMat = new THREE.MeshStandardMaterial({ color: '#b99c8b', roughness: 0.52 })
        const creamTrimMat = new THREE.MeshStandardMaterial({ color: '#f2d5b5', roughness: 0.65 })

        const base = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.96, 1.4), sagePanelMat)
        base.position.y = 0.48
        base.castShadow = true
        base.receiveShadow = true
        counterGroup.add(base)

        // Warm wooden beadboard paneling ribs on front of counter
        for (let i = -9; i <= 9; i++) {
            const rib = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.84, 0.04), creamTrimMat)
            rib.position.set(i * 0.22, 0.48, 0.71)
            counterGroup.add(rib)
        }

        const top = new THREE.Mesh(new THREE.BoxGeometry(4.88, 0.1, 1.58), oakTopMat)
        top.position.y = 1.0
        top.castShadow = true
        counterGroup.add(top)

        // Vintage Walnut & Cream Cassette Deck on center-left of counter
        const deckX = -0.35
        const deckWoodMat = new THREE.MeshStandardMaterial({ color: '#785233', roughness: 0.5 })
        const deck = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.64, 0.54), deckWoodMat)
        deck.position.set(deckX, 1.36, 0)
        deck.castShadow = true
        counterGroup.add(deck)

        const facePlate = new THREE.Mesh(
            new THREE.PlaneGeometry(1.56, 0.54),
            new THREE.MeshStandardMaterial({ color: '#f4ece0', roughness: 0.45 })
        )
        facePlate.position.set(deckX, 1.36, 0.272)
        counterGroup.add(facePlate)

        const speakerMat = new THREE.MeshStandardMaterial({ color: '#5c4636', roughness: 0.7 })
        const coneRimMat = new THREE.MeshBasicMaterial({ color: '#c9a059' })

        for (const sx of [-0.5, 0.5]) {
            const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.05, 24), speakerMat)
            cone.rotation.x = Math.PI / 2
            cone.position.set(deckX + sx, 1.36, 0.265)
            counterGroup.add(cone)

            const rim = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.016, 12, 32), coneRimMat)
            rim.position.set(deckX + sx, 1.36, 0.285)
            counterGroup.add(rim)
        }

        this.boomboxTapeMat = new THREE.MeshBasicMaterial({ color: '#4a3a2d' })
        const win = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.26), this.boomboxTapeMat)
        win.position.set(deckX, 1.36, 0.278)
        counterGroup.add(win)

        const reelMat = new THREE.MeshBasicMaterial({ color: '#cf8f93' })
        for (const rx of [-0.1, 0.1]) {
            const reel = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.015, 8, 12), reelMat)
            reel.position.set(deckX + rx, 1.36, 0.284)
            counterGroup.add(reel)
            this.counterReels.push(reel)
        }

        // Warm Dusk/Taupe/Peach VU Spectrum Bars behind the deck
        const barColors = ['#b99c8b', '#f2d5b5', '#7a828c', '#d9bfa9', '#485463']
        const barGeo = new THREE.BoxGeometry(0.12, 1, 0.12)
        barGeo.translate(0, 0.5, 0)
        for (let i = 0; i < 16; i++) {
            const col = barColors[i % barColors.length]
            const mat = new THREE.MeshStandardMaterial({
                color: col,
                emissive: col,
                emissiveIntensity: 0.35
            })
            const bar = new THREE.Mesh(barGeo, mat)
            bar.position.set(-1.95 + i * 0.22, 1.05, -0.44)
            bar.scale.y = 0.12
            counterGroup.add(bar)
            this.counterBars.push(bar)
        }

        counterGroup.traverse((c) => {
            if (c.isMesh) c.userData.zone = 'counter'
        })
        this.interactiveZoneGroups.push(counterGroup)
        this.scene.add(counterGroup)

        // Subtle warm waypoint ring in front of the counter when holding a tape
        this.counterBeaconRing = new THREE.Mesh(
            new THREE.RingGeometry(0.48, 0.62, 36),
            new THREE.MeshBasicMaterial({
                color: '#c9888b',
                transparent: true,
                opacity: 0,
                side: THREE.DoubleSide
            })
        )
        this.counterBeaconRing.rotation.x = -Math.PI / 2
        this.counterBeaconRing.position.set(0, 0.024, -2.05)
        this.counterBeaconRing.visible = false
        this.scene.add(this.counterBeaconRing)
    }

    /**
     * Builds Miso, the sleepy ginger-and-cream resident shop cat resting on a knitted cushion on the counter.
     */
    _buildShopCat() {
        this.catRoot = new THREE.Group()
        this.catRoot.position.set(1.48, 1.05, -3.86)
        this.catRoot.rotation.y = -0.35

        // Warm taupe knitted cat cushion
        const cushion = new THREE.Mesh(
            new THREE.CylinderGeometry(0.42, 0.46, 0.1, 24),
            new THREE.MeshStandardMaterial({ color: '#b99c8b', roughness: 0.9 })
        )
        cushion.position.y = 0.05
        cushion.castShadow = true
        cushion.receiveShadow = true
        this.catRoot.add(cushion)

        const gingerMat = new THREE.MeshStandardMaterial({ color: '#e29d5e', roughness: 0.72 })
        const creamMat = new THREE.MeshStandardMaterial({ color: '#fff5e4', roughness: 0.75 })
        const pinkMat = new THREE.MeshStandardMaterial({ color: '#eba2a6', roughness: 0.6 })
        const eyeMat = new THREE.MeshBasicMaterial({ color: '#3b2b20' })
        const collarMat = new THREE.MeshStandardMaterial({ color: '#485463', roughness: 0.6 })
        const bellMat = new THREE.MeshStandardMaterial({ color: '#e2b963', metalness: 0.8, roughness: 0.25 })

        this.catBodyGroup = new THREE.Group()
        this.catBodyGroup.position.y = 0.1

        // Loaf / curled body
        const body = new THREE.Mesh(new THREE.SphereGeometry(0.24, 18, 14), gingerMat)
        body.scale.set(1.05, 0.78, 1.32)
        body.position.set(0, 0.16, 0)
        body.castShadow = true
        this.catBodyGroup.add(body)

        // Cream chest patch
        const chest = new THREE.Mesh(new THREE.SphereGeometry(0.15, 14, 12), creamMat)
        chest.position.set(0, 0.16, 0.21)
        this.catBodyGroup.add(chest)

        // Tucked front paws
        for (const px of [-0.1, 0.1]) {
            const paw = new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 10), creamMat)
            paw.scale.set(1, 0.65, 1.35)
            paw.position.set(px, 0.05, 0.26)
            paw.castShadow = true
            this.catBodyGroup.add(paw)
        }

        // Cute collar + tiny gold bell
        const collar = new THREE.Mesh(new THREE.TorusGeometry(0.155, 0.022, 8, 20), collarMat)
        collar.rotation.x = Math.PI / 2 - 0.25
        collar.position.set(0, 0.27, 0.16)
        this.catBodyGroup.add(collar)

        const bell = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 8), bellMat)
        bell.position.set(0, 0.22, 0.31)
        this.catBodyGroup.add(bell)

        // Head group (rotates gently toward shopper / music)
        this.catHeadGroup = new THREE.Group()
        this.catHeadGroup.position.set(0, 0.37, 0.22)

        const head = new THREE.Mesh(new THREE.SphereGeometry(0.175, 18, 16), gingerMat)
        head.scale.set(1.08, 0.96, 1.0)
        head.castShadow = true
        this.catHeadGroup.add(head)

        // Cream muzzle & pink nose
        const muzzle = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 10), creamMat)
        muzzle.scale.set(1.25, 0.8, 0.85)
        muzzle.position.set(0, -0.04, 0.14)
        this.catHeadGroup.add(muzzle)

        const nose = new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 8), pinkMat)
        nose.scale.set(1.2, 0.85, 0.8)
        nose.position.set(0, -0.015, 0.195)
        this.catHeadGroup.add(nose)

        // Pointed ears + dusty-pink inner ears
        this.catLeftEar = new THREE.Group()
        this.catLeftEar.position.set(-0.11, 0.13, 0.01)
        this.catLeftEar.rotation.z = 0.25

        this.catRightEar = new THREE.Group()
        this.catRightEar.position.set(0.11, 0.13, 0.01)
        this.catRightEar.rotation.z = -0.25

        ;[this.catLeftEar, this.catRightEar].forEach((ear) => {
            const outer = new THREE.Mesh(new THREE.ConeGeometry(0.068, 0.14, 4), gingerMat)
            outer.rotation.y = Math.PI / 4
            outer.castShadow = true
            ear.add(outer)

            const inner = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.095, 4), pinkMat)
            inner.rotation.y = Math.PI / 4
            inner.position.set(0, -0.01, 0.02)
            ear.add(inner)
            this.catHeadGroup.add(ear)
        })

        // Open eyes & sleepy closed eyelids
        this.catOpenEyes = new THREE.Group()
        this.catClosedEyes = new THREE.Group()
        for (const ex of [-0.068, 0.068]) {
            const openEye = new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 8), eyeMat)
            openEye.position.set(ex, 0.025, 0.155)
            this.catOpenEyes.add(openEye)

            const closedLid = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.01, 0.015), eyeMat)
            closedLid.position.set(ex, 0.02, 0.165)
            this.catClosedEyes.add(closedLid)
        }
        this.catHeadGroup.add(this.catOpenEyes)
        this.catHeadGroup.add(this.catClosedEyes)
        this.catOpenEyes.visible = false

        this.catBodyGroup.add(this.catHeadGroup)

        // Articulated curving tail (base + mid + tip)
        this.catTailBase = new THREE.Group()
        this.catTailBase.position.set(0.08, 0.12, -0.25)
        const tailSeg1 = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.042, 0.22, 10), gingerMat)
        tailSeg1.rotation.x = Math.PI / 2.2
        tailSeg1.position.set(0, 0.04, -0.09)
        this.catTailBase.add(tailSeg1)

        this.catTailTip = new THREE.Group()
        this.catTailTip.position.set(0, 0.08, -0.18)
        const tailSeg2 = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.036, 0.2, 10), creamMat)
        tailSeg2.rotation.x = 0.65
        tailSeg2.position.set(0, 0.07, -0.05)
        this.catTailTip.add(tailSeg2)
        this.catTailBase.add(this.catTailTip)

        this.catBodyGroup.add(this.catTailBase)
        this.catRoot.add(this.catBodyGroup)

        this.catRoot.traverse((c) => {
            if (c.isMesh) c.userData.isCat = true
        })
        this.catHitGroup = this.catRoot
        this.scene.add(this.catRoot)
    }

    petCat() {
        this.catStretchTimer = 1.6
        this.catOpenEyes.visible = true
        this.catClosedEyes.visible = false
        this._spawnCatHeart()
        this.onCatPetted()
    }

    _spawnCatHeart() {
        const mat = new THREE.MeshBasicMaterial({
            color: '#e07a84',
            transparent: true,
            opacity: 0.95
        })
        const puff = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), mat)
        puff.position.set(
            this.catRoot.position.x + (Math.random() - 0.5) * 0.25,
            this.catRoot.position.y + 0.62,
            this.catRoot.position.z + 0.15
        )
        this.scene.add(puff)
        this.floatingHearts.push({ mesh: puff, age: 0, maxAge: 1.4 })
    }

    _createFlowerVase(vaseColor = '#d49497', scale = 1) {
        const group = new THREE.Group()
        const vase = new THREE.Mesh(
            new THREE.CylinderGeometry(0.09, 0.13, 0.28, 16),
            new THREE.MeshStandardMaterial({ color: vaseColor, roughness: 0.5 })
        )
        vase.position.y = 0.14
        vase.castShadow = true
        group.add(vase)

        const stemMat = new THREE.MeshStandardMaterial({ color: '#6b8c66', roughness: 0.75 })
        const petalColors = ['#d89195', '#f5ebd9', '#e5ba7d', '#c6d1be', '#e0a99d']

        for (let i = 0; i < 5; i++) {
            const ang = (i / 5) * Math.PI * 2
            const lean = 0.14 + (i % 2) * 0.08
            const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.012, 0.26, 6), stemMat)
            stem.position.set(Math.cos(ang) * 0.04, 0.34, Math.sin(ang) * 0.04)
            stem.rotation.z = -Math.cos(ang) * lean
            stem.rotation.x = Math.sin(ang) * lean
            group.add(stem)

            const bloom = new THREE.Group()
            bloom.position.set(Math.cos(ang) * 0.08, 0.46 + (i % 2) * 0.03, Math.sin(ang) * 0.08)
            const center = new THREE.Mesh(
                new THREE.SphereGeometry(0.035, 10, 8),
                new THREE.MeshStandardMaterial({ color: '#e5b869', roughness: 0.5 })
            )
            bloom.add(center)

            const petalMat = new THREE.MeshStandardMaterial({ color: petalColors[i], roughness: 0.5 })
            for (let p = 0; p < 5; p++) {
                const pang = (p / 5) * Math.PI * 2
                const petal = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 6), petalMat)
                petal.scale.set(1.2, 0.55, 0.85)
                petal.position.set(Math.cos(pang) * 0.045, 0, Math.sin(pang) * 0.045)
                bloom.add(petal)
            }
            group.add(bloom)
        }

        group.scale.setScalar(scale)
        return group
    }

    /**
     * Open-cubby wooden bookcase facing +Z so books, baskets, and decor sit visibly inside shelves.
     */
    _createOpenBookshelf({
        width = 1.9,
        height = 2.34,
        depth = 0.56,
        backColor = '#8ca187',
        woodMat,
        darkWoodMat,
        brassMat,
        palette,
        seedOffset = 0
    }) {
        const shelfGroup = new THREE.Group()

        // Painted/warm backing board
        const back = new THREE.Mesh(
            new THREE.BoxGeometry(width, height, 0.05),
            new THREE.MeshStandardMaterial({ color: backColor, roughness: 0.86 })
        )
        back.position.set(0, height / 2, -depth / 2 + 0.025)
        back.castShadow = true
        back.receiveShadow = true
        shelfGroup.add(back)

        // Left, right & center vertical dividers
        for (const vx of [-width / 2 + 0.035, 0, width / 2 - 0.035]) {
            const sidePanel = new THREE.Mesh(
                new THREE.BoxGeometry(0.07, height, depth),
                woodMat
            )
            sidePanel.position.set(vx, height / 2, 0)
            sidePanel.castShadow = true
            sidePanel.receiveShadow = true
            shelfGroup.add(sidePanel)
        }

        // Top cornice & base plinth
        const cornice = new THREE.Mesh(new THREE.BoxGeometry(width + 0.1, 0.09, depth + 0.08), darkWoodMat)
        cornice.position.set(0, height + 0.045, 0.02)
        cornice.castShadow = true
        shelfGroup.add(cornice)

        const plinth = new THREE.Mesh(new THREE.BoxGeometry(width + 0.04, 0.14, depth + 0.02), darkWoodMat)
        plinth.position.set(0, 0.07, 0)
        shelfGroup.add(plinth)

        // 4 open shelves stocked visibly with books, boxes, and decor
        const shelfYs = [0.16, 0.68, 1.24, 1.8]
        const bayHalf = (width - 0.22) / 4
        shelfYs.forEach((sy, rowIdx) => {
            const plank = new THREE.Mesh(new THREE.BoxGeometry(width - 0.06, 0.045, depth - 0.04), woodMat)
            plank.position.set(0, sy, 0.01)
            plank.castShadow = true
            plank.receiveShadow = true
            shelfGroup.add(plank)

            // Left & right cubbies
            ;[-1, 1].forEach((sideSign, colIdx) => {
                const cx = sideSign * (width / 4)
                if ((rowIdx + colIdx + seedOffset) % 3 === 1) {
                    // Storage basket with brass pull + horizontal stack of books
                    const basket = new THREE.Mesh(
                        new THREE.BoxGeometry(bayHalf * 1.15, 0.24, depth * 0.68),
                        new THREE.MeshStandardMaterial({ color: '#efe4d2', roughness: 0.9 })
                    )
                    basket.position.set(cx - sideSign * 0.12, sy + 0.145, 0.02)
                    shelfGroup.add(basket)
                    const tag = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.04, 0.02), brassMat)
                    tag.position.set(cx - sideSign * 0.12, sy + 0.16, depth * 0.36)
                    shelfGroup.add(tag)
                } else {
                    // Upright row of 5 colorful books cleanly visible in front of the backing
                    const bookCount = 5
                    for (let b = 0; b < bookCount; b++) {
                        const bh = 0.28 + ((b + rowIdx + seedOffset) % 3) * 0.055
                        const bk = new THREE.Mesh(
                            new THREE.BoxGeometry(0.072, bh, depth * 0.62),
                            new THREE.MeshStandardMaterial({
                                color: palette[(b + rowIdx + colIdx + seedOffset) % palette.length],
                                roughness: 0.78
                            })
                        )
                        bk.position.set(cx - 0.2 + b * 0.086, sy + 0.022 + bh / 2, 0.04)
                        bk.castShadow = true
                        shelfGroup.add(bk)
                    }
                    // Slight leaning book on end
                    const lean = new THREE.Mesh(
                        new THREE.BoxGeometry(0.065, 0.32, depth * 0.6),
                        new THREE.MeshStandardMaterial({ color: palette[(rowIdx + seedOffset + 2) % palette.length] })
                    )
                    lean.position.set(cx + 0.26, sy + 0.175, 0.04)
                    lean.rotation.z = 0.24
                    shelfGroup.add(lean)
                }
            })
        })

        // Top decor: woven basket + flower vase
        const topBasket = new THREE.Mesh(
            new THREE.BoxGeometry(0.46, 0.22, 0.36),
            new THREE.MeshStandardMaterial({ color: '#8ca187', roughness: 0.9 })
        )
        topBasket.position.set(-width * 0.26, height + 0.2, 0)
        shelfGroup.add(topBasket)

        const topFlower = this._createFlowerVase('#d49497', 0.85)
        topFlower.position.set(width * 0.26, height + 0.09, 0.02)
        shelfGroup.add(topFlower)

        return shelfGroup
    }

    _createPosterTexture(index) {
        const themes = [
            { bg: '#2b323a', c1: '#b99c8b', c2: '#f2d5b5', title: 'SUNDAY TAPES' },
            { bg: '#485463', c1: '#f2d5b5', c2: '#b99c8b', title: 'SLEEPY CAT FM' },
            { bg: '#f2d5b5', c1: '#485463', c2: '#2b323a', title: 'QUIET TWILIGHT' },
            { bg: '#37414d', c1: '#7a828c', c2: '#f2d5b5', title: 'ANALOG LO-FI' },
            { bg: '#b99c8b', c1: '#2b323a', c2: '#f2d5b5', title: 'CAT & CASSETTE' },
            { bg: '#485463', c1: '#b99c8b', c2: '#f2d5b5', title: 'SIDE-A RECORDS' }
        ]
        const t = themes[index % themes.length]
        const c = document.createElement('canvas')
        c.width = 256
        c.height = 320
        const ctx = c.getContext('2d')

        ctx.fillStyle = t.bg
        ctx.fillRect(0, 0, 256, 320)

        ctx.strokeStyle = t.c2
        ctx.lineWidth = 6
        ctx.strokeRect(14, 14, 228, 292)

        ctx.fillStyle = t.c1
        ctx.beginPath()
        ctx.arc(128, 128, 66, 0, Math.PI * 2)
        ctx.fill()

        ctx.fillStyle = t.bg
        ctx.beginPath()
        ctx.arc(128, 128, 22, 0, Math.PI * 2)
        ctx.fill()

        ctx.fillStyle = '#4e3928'
        ctx.font = 'bold 20px Georgia, serif'
        ctx.textAlign = 'center'
        ctx.fillText(t.title, 128, 256)

        const tex = new THREE.CanvasTexture(c)
        tex.colorSpace = THREE.SRGBColorSpace
        return tex
    }

    _buildStoreDetails() {
        const woodMat = new THREE.MeshStandardMaterial({ color: '#8f7567', roughness: 0.58 })
        const darkWoodMat = new THREE.MeshStandardMaterial({ color: '#2b323a', roughness: 0.65 })
        const brassMat = new THREE.MeshStandardMaterial({ color: '#f2d5b5', metalness: 0.45, roughness: 0.32 })
        const leafMat = new THREE.MeshStandardMaterial({ color: '#7a828c', roughness: 0.72 })

        // 1. Left Front Cozy Listening Corner: Slate Armchair/Loveseat + Wooden Table with Headphones & Walkman
        const lounge = new THREE.Group()
        lounge.position.set(-6.05, 0, 4.55)

        // Round cozy woven area rug under listening corner
        const loungeRug = new THREE.Mesh(
            new THREE.CylinderGeometry(1.75, 1.75, 0.014, 36),
            new THREE.MeshStandardMaterial({ color: '#b99c8b', roughness: 0.96 })
        )
        loungeRug.position.set(0.18, 0.008, -0.1)
        loungeRug.receiveShadow = true
        lounge.add(loungeRug)

        const loungeRugTrim = new THREE.Mesh(
            new THREE.RingGeometry(1.5, 1.7, 36),
            new THREE.MeshStandardMaterial({ color: '#f2d5b5', roughness: 0.95 })
        )
        loungeRugTrim.rotation.x = -Math.PI / 2
        loungeRugTrim.position.set(0.18, 0.017, -0.1)
        lounge.add(loungeRugTrim)

        const sageClothMat = new THREE.MeshStandardMaterial({ color: '#485463', roughness: 0.85 })
        const sofaGroup = new THREE.Group()
        sofaGroup.position.set(-0.55, 0, 0.15)
        sofaGroup.rotation.y = Math.PI * 0.32

        const seat = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.34, 0.82), sageClothMat)
        seat.position.y = 0.36
        seat.castShadow = true
        seat.receiveShadow = true
        sofaGroup.add(seat)

        const backrest = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.56, 0.22), sageClothMat)
        backrest.position.set(0, 0.72, -0.3)
        backrest.castShadow = true
        sofaGroup.add(backrest)

        for (const ax of [-0.78, 0.78]) {
            const arm = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.44, 0.84), sageClothMat)
            arm.position.set(ax, 0.56, 0)
            arm.castShadow = true
            sofaGroup.add(arm)

            for (const az of [-0.3, 0.3]) {
                const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.028, 0.2, 10), darkWoodMat)
                leg.position.set(ax * 0.92, 0.1, az)
                sofaGroup.add(leg)
            }
        }

        // Dusty pink & cream knitted throw pillows
        const pillowCols = ['#d49497', '#f5ebd9']
        ;[-0.48, 0.48].forEach((px, i) => {
            const pillow = new THREE.Mesh(
                new THREE.BoxGeometry(0.32, 0.28, 0.12),
                new THREE.MeshStandardMaterial({ color: pillowCols[i], roughness: 0.88 })
            )
            pillow.position.set(px, 0.64, -0.14)
            pillow.rotation.z = i === 0 ? 0.18 : -0.18
            pillow.rotation.x = -0.2
            sofaGroup.add(pillow)
        })
        // Dusty pink folded throw blanket draped over armchair arm
        const blanket = new THREE.Mesh(
            new THREE.BoxGeometry(0.24, 0.24, 0.56),
            new THREE.MeshStandardMaterial({ color: '#d89a9e', roughness: 0.92 })
        )
        blanket.position.set(0.78, 0.68, 0.05)
        blanket.rotation.z = -0.12
        blanket.castShadow = true
        sofaGroup.add(blanket)

        sofaGroup.traverse((c) => {
            if (c.isMesh) c.userData.zone = 'sofa'
        })
        this.interactiveZoneGroups.push(sofaGroup)
        lounge.add(sofaGroup)

        // Round Wooden Coffee Table with Listening Headphones, Mini Cassette Player, Books & Flowers
        const table = new THREE.Group()
        table.position.set(0.95, 0, 0.1)
        const tableTop = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.06, 28), woodMat)
        tableTop.position.y = 0.46
        tableTop.castShadow = true
        tableTop.receiveShadow = true
        table.add(tableTop)

        const tablePedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.22, 0.44, 16), darkWoodMat)
        tablePedestal.position.y = 0.22
        tablePedestal.castShadow = true
        table.add(tablePedestal)

        // Vintage Headphones resting on a little wooden stand in the listening corner
        const hpStand = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.07, 0.24, 12), darkWoodMat)
        hpStand.position.set(-0.18, 0.61, 0.1)
        table.add(hpStand)

        const hpBand = new THREE.Mesh(
            new THREE.TorusGeometry(0.11, 0.018, 8, 20, Math.PI),
            new THREE.MeshStandardMaterial({ color: '#6b4c35', roughness: 0.5 })
        )
        hpBand.position.set(-0.18, 0.72, 0.1)
        table.add(hpBand)

        for (const hx of [-0.11, 0.11]) {
            const earCup = new THREE.Mesh(
                new THREE.CylinderGeometry(0.048, 0.048, 0.035, 14),
                new THREE.MeshStandardMaterial({ color: '#d49497', roughness: 0.45 })
            )
            earCup.rotation.z = Math.PI / 2
            earCup.position.set(-0.18 + hx, 0.7, 0.1)
            table.add(earCup)
        }

        // Portable cream cassette player on table
        const walkman = new THREE.Mesh(
            new THREE.BoxGeometry(0.18, 0.05, 0.13),
            new THREE.MeshStandardMaterial({ color: '#f3eadb', roughness: 0.4 })
        )
        walkman.position.set(0.16, 0.515, 0.12)
        walkman.rotation.y = 0.35
        table.add(walkman)

        const tableVase = this._createFlowerVase('#d49497', 0.92)
        tableVase.position.set(0.06, 0.49, -0.18)
        table.add(tableVase)

        // Open music magazine & ceramic teacup on the coffee table
        const zine = new THREE.Mesh(
            new THREE.BoxGeometry(0.28, 0.02, 0.22),
            new THREE.MeshStandardMaterial({ color: '#f5ebd9', roughness: 0.85 })
        )
        zine.position.set(-0.22, 0.5, -0.22)
        zine.rotation.y = -0.45
        table.add(zine)

        const cupSaucer = new THREE.Mesh(
            new THREE.CylinderGeometry(0.08, 0.06, 0.015, 14),
            new THREE.MeshStandardMaterial({ color: '#fff7ea', roughness: 0.4 })
        )
        cupSaucer.position.set(0.28, 0.498, -0.08)
        table.add(cupSaucer)
        const teaCup = new THREE.Mesh(
            new THREE.CylinderGeometry(0.048, 0.036, 0.065, 14),
            new THREE.MeshStandardMaterial({ color: '#8ea389', roughness: 0.4 })
        )
        teaCup.position.set(0.28, 0.535, -0.08)
        table.add(teaCup)

        lounge.add(table)

        // Wooden Magazine Basket beside the armchair
        const magBasket = new THREE.Group()
        magBasket.position.set(0.58, 0, 0.82)
        const basketBox = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.3, 0.28), darkWoodMat)
        basketBox.position.y = 0.15
        basketBox.castShadow = true
        magBasket.add(basketBox)
        for (let m = 0; m < 3; m++) {
            const spine = new THREE.Mesh(
                new THREE.BoxGeometry(0.04, 0.34, 0.22),
                new THREE.MeshStandardMaterial({ color: ['#cf8f93', '#8ca187', '#e3c8a4'][m] })
            )
            spine.position.set(-0.1 + m * 0.1, 0.24, 0)
            spine.rotation.z = (m - 1) * 0.12
            magBasket.add(spine)
        }
        lounge.add(magBasket)

        // Warm Fabric-Shaded Floor Lamp
        const lamp = new THREE.Group()
        lamp.position.set(-1.3, 0, -0.55)
        const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.06, 18), darkWoodMat)
        lampBase.position.y = 0.03
        lamp.add(lampBase)
        const lampPole = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 1.85, 12), woodMat)
        lampPole.position.y = 0.95
        lampPole.castShadow = true
        lamp.add(lampPole)
        const lampShade = new THREE.Mesh(
            new THREE.CylinderGeometry(0.22, 0.36, 0.36, 20, 1, true),
            new THREE.MeshStandardMaterial({
                color: '#f5e8d0',
                emissive: '#ffd99e',
                emissiveIntensity: 0.42,
                side: THREE.DoubleSide
            })
        )
        lampShade.position.y = 1.85
        lamp.add(lampShade)
        lounge.add(lamp)

        this.scene.add(lounge)

        // 2. Right Front Vintage Crate & Turntable Corner
        const merch = new THREE.Group()
        merch.position.set(6.05, 0, 4.55)

        // Round woven jute rug beneath crate corner
        const crateRug = new THREE.Mesh(
            new THREE.CylinderGeometry(1.65, 1.65, 0.014, 36),
            new THREE.MeshStandardMaterial({ color: '#7a828c', roughness: 0.96 })
        )
        crateRug.position.set(-0.2, 0.008, -0.05)
        crateRug.receiveShadow = true
        merch.add(crateRug)

        const crateRugInner = new THREE.Mesh(
            new THREE.RingGeometry(1.15, 1.32, 36),
            new THREE.MeshStandardMaterial({ color: '#f2d5b5', roughness: 0.95 })
        )
        crateRugInner.rotation.x = -Math.PI / 2
        crateRugInner.position.set(-0.2, 0.017, -0.05)
        merch.add(crateRugInner)

        const crateBench = new THREE.Group()
        crateBench.position.set(0.2, 0, 0.15)
        crateBench.rotation.y = -Math.PI * 0.28

        const benchBody = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.64, 0.72), woodMat)
        benchBody.position.y = 0.32
        benchBody.castShadow = true
        benchBody.receiveShadow = true
        crateBench.add(benchBody)

        // Wooden crate with vintage vinyl sleeves
        const crate = new THREE.Mesh(
            new THREE.BoxGeometry(0.64, 0.32, 0.52),
            darkWoodMat
        )
        crate.position.set(-0.52, 0.8, 0)
        crate.castShadow = true
        crateBench.add(crate)

        const sleeveColors = ['#f2d5b5', '#b99c8b', '#7a828c', '#485463', '#e0c0a2']
        for (let s = 0; s < 5; s++) {
            const sleeve = new THREE.Mesh(
                new THREE.BoxGeometry(0.54, 0.44, 0.025),
                new THREE.MeshStandardMaterial({ color: sleeveColors[s] })
            )
            sleeve.position.set(-0.52, 0.92, -0.16 + s * 0.08)
            sleeve.rotation.x = -0.15
            crateBench.add(sleeve)
        }

        // Vintage Wooden Turntable
        const ttPlinth = new THREE.Mesh(
            new THREE.BoxGeometry(0.64, 0.08, 0.5),
            new THREE.MeshStandardMaterial({ color: '#754e2e', roughness: 0.45 })
        )
        ttPlinth.position.set(0.42, 0.68, 0)
        crateBench.add(ttPlinth)

        this.merchVinyl = new THREE.Group()
        this.merchVinyl.position.set(0.38, 0.73, 0)

        const vinylDisc = new THREE.Mesh(
            new THREE.CylinderGeometry(0.2, 0.2, 0.015, 28),
            new THREE.MeshStandardMaterial({ color: '#261f1a', roughness: 0.28, metalness: 0.45 })
        )
        this.merchVinyl.add(vinylDisc)

        for (const [innerR, outerR] of [[0.095, 0.102], [0.135, 0.141], [0.172, 0.178]]) {
            const groove = new THREE.Mesh(
                new THREE.RingGeometry(innerR, outerR, 28),
                new THREE.MeshBasicMaterial({ color: '#4c3e34', side: THREE.DoubleSide })
            )
            groove.rotation.x = -Math.PI / 2
            groove.position.y = 0.0085
            this.merchVinyl.add(groove)
        }

        this.vinylLabelMat = new THREE.MeshStandardMaterial({ color: '#cf8f93', roughness: 0.55 })
        const vinylLabel = new THREE.Mesh(
            new THREE.CylinderGeometry(0.068, 0.068, 0.017, 20),
            this.vinylLabelMat
        )
        this.merchVinyl.add(vinylLabel)

        const spinMarker = new THREE.Mesh(
            new THREE.BoxGeometry(0.045, 0.004, 0.014),
            new THREE.MeshBasicMaterial({ color: '#fff4e0' })
        )
        spinMarker.position.set(0.036, 0.0095, 0)
        this.merchVinyl.add(spinMarker)

        const spindle = new THREE.Mesh(
            new THREE.CylinderGeometry(0.008, 0.008, 0.028, 10),
            brassMat
        )
        spindle.position.y = 0.01
        this.merchVinyl.add(spindle)

        crateBench.add(this.merchVinyl)

        this.turntableArm = new THREE.Group()
        this.turntableArm.position.set(0.62, 0.75, -0.14)
        this.turntableArm.rotation.y = -0.16

        const armPost = new THREE.Mesh(
            new THREE.CylinderGeometry(0.022, 0.026, 0.04, 12),
            brassMat
        )
        this.turntableArm.add(armPost)

        const armRod = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.016, 0.25), brassMat)
        armRod.position.set(0, 0.012, 0.115)
        this.turntableArm.add(armRod)

        const cartridge = new THREE.Mesh(
            new THREE.BoxGeometry(0.03, 0.022, 0.045),
            new THREE.MeshStandardMaterial({ color: '#3b2b20', roughness: 0.4 })
        )
        cartridge.position.set(0, 0.008, 0.235)
        this.turntableArm.add(cartridge)

        crateBench.add(this.turntableArm)

        crateBench.traverse((c) => {
            if (c.isMesh) c.userData.zone = 'turntable'
        })
        this.interactiveZoneGroups.push(crateBench)
        merch.add(crateBench)

        // Warm Taupe Knitted Floor Pouf
        const pouf = new THREE.Mesh(
            new THREE.CylinderGeometry(0.38, 0.4, 0.36, 22),
            new THREE.MeshStandardMaterial({ color: '#b99c8b', roughness: 0.88 })
        )
        pouf.position.set(-1.18, 0.18, 0.18)
        pouf.castShadow = true
        merch.add(pouf)

        // Extra floor vinyl crate stacked beside the pouf + vintage box speaker on floor
        const floorCrate = new THREE.Group()
        floorCrate.position.set(-0.62, 0, -0.68)
        floorCrate.rotation.y = 0.25
        const fCrateBox = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.32, 0.46), darkWoodMat)
        fCrateBox.position.y = 0.16
        fCrateBox.castShadow = true
        floorCrate.add(fCrateBox)
        for (let fs = 0; fs < 4; fs++) {
            const rec = new THREE.Mesh(
                new THREE.BoxGeometry(0.46, 0.38, 0.024),
                new THREE.MeshStandardMaterial({ color: ['#f3eadb', '#c9888b', '#8ca187', '#d8b27c'][fs] })
            )
            rec.position.set(0, 0.28, -0.14 + fs * 0.09)
            rec.rotation.x = -0.12
            floorCrate.add(rec)
        }
        merch.add(floorCrate)

        // Vintage wooden box speaker tucked beside the bench
        const floorSpeaker = new THREE.Group()
        floorSpeaker.position.set(1.08, 0, 0.45)
        floorSpeaker.rotation.y = -Math.PI * 0.32
        const spkBox = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.72, 0.38), woodMat)
        spkBox.position.y = 0.36
        spkBox.castShadow = true
        floorSpeaker.add(spkBox)
        const spkCone = new THREE.Mesh(
            new THREE.CylinderGeometry(0.14, 0.14, 0.03, 20),
            new THREE.MeshStandardMaterial({ color: '#3b2e24', roughness: 0.7 })
        )
        spkCone.rotation.x = Math.PI / 2
        spkCone.position.set(0, 0.46, 0.19)
        floorSpeaker.add(spkCone)
        const spkTweeter = new THREE.Mesh(
            new THREE.CylinderGeometry(0.06, 0.06, 0.03, 16),
            brassMat
        )
        spkTweeter.rotation.x = Math.PI / 2
        spkTweeter.position.set(0, 0.22, 0.19)
        floorSpeaker.add(spkTweeter)
        merch.add(floorSpeaker)

        const cornerTree = this._createCornerTree('#f3eadb', '#d49497')
        cornerTree.scale.setScalar(0.82)
        cornerTree.position.set(1.25, 0, -0.65)
        merch.add(cornerTree)

        this.scene.add(merch)

        // 3. Wooden Barstools & Counter Props (Flower Vase, Vintage Books, Coffee Mug)
        for (const sx of [-1.5, 1.5]) {
            const stool = new THREE.Group()
            stool.position.set(sx, 0, -2.95)
            const cushion = new THREE.Mesh(
                new THREE.CylinderGeometry(0.24, 0.24, 0.1, 18),
                new THREE.MeshStandardMaterial({ color: sx < 0 ? '#d49497' : '#8ea389', roughness: 0.78 })
            )
            cushion.position.y = 0.66
            cushion.castShadow = true
            stool.add(cushion)
            const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.62, 10), darkWoodMat)
            stem.position.y = 0.31
            stool.add(stem)
            const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.04, 16), woodMat)
            foot.position.y = 0.02
            stool.add(foot)
            this.scene.add(stool)
        }

        // Stacked books & ceramic mug on left end of counter
        const counterBook1 = new THREE.Mesh(
            new THREE.BoxGeometry(0.38, 0.08, 0.28),
            new THREE.MeshStandardMaterial({ color: '#d49497', roughness: 0.8 })
        )
        counterBook1.position.set(-1.72, 1.09, -3.92)
        counterBook1.rotation.y = 0.15
        counterBook1.castShadow = true
        this.scene.add(counterBook1)

        const counterBook2 = new THREE.Mesh(
            new THREE.BoxGeometry(0.34, 0.07, 0.25),
            new THREE.MeshStandardMaterial({ color: '#f3eadb', roughness: 0.8 })
        )
        counterBook2.position.set(-1.7, 1.16, -3.9)
        counterBook2.rotation.y = -0.18
        counterBook2.castShadow = true
        this.scene.add(counterBook2)

        const counterVase = this._createFlowerVase('#8ea389', 0.96)
        counterVase.position.set(-1.28, 1.05, -4.15)
        this.scene.add(counterVase)

        // Warm brass banker-style desk lamp on left edge of counter + cat ceramic mug + brass service bell
        const counterLamp = new THREE.Group()
        counterLamp.position.set(-2.08, 1.05, -4.2)
        const clBase = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.04, 16), brassMat)
        clBase.position.y = 0.02
        counterLamp.add(clBase)
        const clStem = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.02, 0.42, 10), brassMat)
        clStem.position.y = 0.23
        counterLamp.add(clStem)
        const clShade = new THREE.Mesh(
            new THREE.ConeGeometry(0.18, 0.14, 18, 1, true),
            new THREE.MeshStandardMaterial({
                color: '#8ea389',
                emissive: '#ffe0a8',
                emissiveIntensity: 0.28,
                side: THREE.DoubleSide
            })
        )
        clShade.position.set(0.04, 0.44, 0.04)
        clShade.rotation.x = 0.2
        counterLamp.add(clShade)
        this.scene.add(counterLamp)

        const coaster = new THREE.Mesh(
            new THREE.CylinderGeometry(0.08, 0.08, 0.012, 14),
            woodMat
        )
        coaster.position.set(0.76, 1.056, -3.55)
        this.scene.add(coaster)

        const catMug = new THREE.Mesh(
            new THREE.CylinderGeometry(0.055, 0.05, 0.11, 14),
            new THREE.MeshStandardMaterial({ color: '#f5ebd9', roughness: 0.4 })
        )
        catMug.position.set(0.76, 1.11, -3.55)
        catMug.castShadow = true
        this.scene.add(catMug)

        const serviceBell = new THREE.Mesh(
            new THREE.SphereGeometry(0.055, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2),
            brassMat
        )
        serviceBell.position.set(0.86, 1.05, -4.18)
        this.scene.add(serviceBell)

        // Back-Counter Wooden Apothecary & Archive Tape Credenza (z = -5.82)
        const credenza = new THREE.Group()
        credenza.position.set(0, 0, -5.82)

        const credBody = new THREE.Mesh(new THREE.BoxGeometry(4.5, 1.12, 0.72), darkWoodMat)
        credBody.position.y = 0.56
        credBody.castShadow = true
        credBody.receiveShadow = true
        credenza.add(credBody)

        const credTop = new THREE.Mesh(new THREE.BoxGeometry(4.65, 0.08, 0.78), woodMat)
        credTop.position.y = 1.14
        credenza.add(credTop)

        // Brass drawer handles on back credenza
        for (let dx = -1.65; dx <= 1.65; dx += 1.1) {
            for (const dy of [0.38, 0.8]) {
                const pull = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.025, 0.04), brassMat)
                pull.position.set(dx, dy, 0.37)
                credenza.add(pull)
            }
        }

        // Twin Floating Wooden Shelves on back wall behind counter
        const spinePalette = ['#b99c8b', '#485463', '#f2d5b5', '#7a828c', '#2b323a', '#d9bfa9']
        for (const sy of [1.85, 2.55]) {
            const shelf = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.07, 0.36), woodMat)
            shelf.position.set(0, sy, -0.15)
            shelf.castShadow = true
            credenza.add(shelf)

            // Tiny archive cassette rows on shelf
            for (let t = 0; t < 24; t++) {
                if (t > 9 && t < 14 && sy > 2.2) continue // Leave center gap for vintage clock
                const spine = new THREE.Mesh(
                    new THREE.BoxGeometry(0.095, 0.22 + (t % 3) * 0.03, 0.2),
                    new THREE.MeshStandardMaterial({ color: spinePalette[t % spinePalette.length], roughness: 0.7 })
                )
                spine.position.set(-1.82 + t * 0.16, sy + 0.145, -0.14)
                credenza.add(spine)
            }
        }

        // Vintage round cream desk clock in middle of top back shelf
        const clockFrame = new THREE.Mesh(
            new THREE.CylinderGeometry(0.18, 0.18, 0.08, 20),
            brassMat
        )
        clockFrame.rotation.x = Math.PI / 2
        clockFrame.position.set(0, 2.75, -0.12)
        credenza.add(clockFrame)
        const clockFace = new THREE.Mesh(
            new THREE.CircleGeometry(0.15, 20),
            new THREE.MeshBasicMaterial({ color: '#faf3e6' })
        )
        clockFace.position.set(0, 2.75, -0.078)
        credenza.add(clockFace)

        // Mini potted succulent & radio on credenza countertop
        const miniRadio = new THREE.Mesh(
            new THREE.BoxGeometry(0.55, 0.32, 0.24),
            new THREE.MeshStandardMaterial({ color: '#8ca187', roughness: 0.55 })
        )
        miniRadio.position.set(-1.35, 1.34, 0.04)
        miniRadio.castShadow = true
        credenza.add(miniRadio)

        const credVase = this._createFlowerVase('#d49497', 0.85)
        credVase.position.set(1.45, 1.18, 0.04)
        credenza.add(credVase)

        this.scene.add(credenza)

        // Miso's Cat Scratching Post, Condo & Bowls next to Counter (x = 2.95, z = -4.2)
        const catTree = new THREE.Group()
        catTree.position.set(2.95, 0, -4.2)

        const treeBase = new THREE.Mesh(
            new THREE.CylinderGeometry(0.36, 0.38, 0.06, 20),
            new THREE.MeshStandardMaterial({ color: '#f3eadb', roughness: 0.88 })
        )
        treeBase.position.y = 0.03
        treeBase.castShadow = true
        catTree.add(treeBase)

        const sisalPost = new THREE.Mesh(
            new THREE.CylinderGeometry(0.08, 0.08, 0.78, 14),
            new THREE.MeshStandardMaterial({ color: '#cfa97e', roughness: 0.96 })
        )
        sisalPost.position.y = 0.44
        sisalPost.castShadow = true
        catTree.add(sisalPost)

        const topPerch = new THREE.Mesh(
            new THREE.CylinderGeometry(0.28, 0.28, 0.08, 20),
            new THREE.MeshStandardMaterial({ color: '#d49497', roughness: 0.86 })
        )
        topPerch.position.y = 0.86
        topPerch.castShadow = true
        catTree.add(topPerch)

        // Tiny dangling pom-pom toy under the perch
        const toyString = new THREE.Mesh(
            new THREE.CylinderGeometry(0.006, 0.006, 0.22, 6),
            new THREE.MeshBasicMaterial({ color: '#7d9478' })
        )
        toyString.position.set(0.22, 0.72, 0.08)
        catTree.add(toyString)
        const pomPom = new THREE.Mesh(
            new THREE.SphereGeometry(0.045, 10, 8),
            new THREE.MeshStandardMaterial({ color: '#f5ebd9', roughness: 0.8 })
        )
        pomPom.position.set(0.22, 0.61, 0.08)
        catTree.add(pomPom)

        // Ceramic food & water bowls beside cat tree + pink yarn ball
        const bowlMat = new THREE.MeshStandardMaterial({ color: '#8ea389', roughness: 0.4 })
        for (const bz of [-0.14, 0.14]) {
            const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.09, 0.06, 16), bowlMat)
            bowl.position.set(-0.32, 0.03, bz)
            catTree.add(bowl)
        }
        const yarnBall = new THREE.Mesh(
            new THREE.SphereGeometry(0.075, 12, 10),
            new THREE.MeshStandardMaterial({ color: '#d99397', roughness: 0.85 })
        )
        yarnBall.position.set(-0.22, 0.075, 0.34)
        catTree.add(yarnBall)

        this.scene.add(catTree)

        // Side-Wall Cozy Furniture:
        // Left Wall Open Library Bookshelf & Properly Angled Brass-Rail Ladder (x = -8.08, z = 0.05)
        const leftBookcase = this._createOpenBookshelf({
            width: 2.1,
            height: 2.36,
            depth: 0.62,
            backColor: '#8ca187',
            woodMat,
            darkWoodMat,
            brassMat,
            palette: spinePalette,
            seedOffset: 0
        })
        leftBookcase.position.set(-8.08, 0, 0.05)
        leftBookcase.rotation.y = Math.PI / 2

        // Brass rolling rail mounted along upper front edge (local +Z face -> z = +0.32)
        const railBar = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 2.04, 10), brassMat)
        railBar.rotation.z = Math.PI / 2
        railBar.position.set(0, 2.14, 0.33)
        leftBookcase.add(railBar)

        // Library ladder leaning cleanly BACK against the brass rail (local +Z is in front of shelf)
        // Rotating around local X by -0.20 tilts +Y top toward -Z (back onto the bookcase rail!)
        const ladder = new THREE.Group()
        ladder.position.set(0.45, 0, 0.76)
        ladder.rotation.x = -0.205
        for (const lx of [-0.17, 0.17]) {
            const rail = new THREE.Mesh(new THREE.BoxGeometry(0.045, 2.22, 0.05), darkWoodMat)
            rail.position.set(lx, 1.11, 0)
            rail.castShadow = true
            ladder.add(rail)

            // Brass hook gripping the rolling rail near the top
            const hook = new THREE.Mesh(new THREE.TorusGeometry(0.028, 0.009, 8, 12, Math.PI), brassMat)
            hook.rotation.y = Math.PI / 2
            hook.position.set(lx, 2.19, -0.02)
            ladder.add(hook)
        }
        for (let r = 0; r < 6; r++) {
            const rung = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.025, 0.075), woodMat)
            rung.position.set(0, 0.32 + r * 0.34, 0)
            ladder.add(rung)
        }
        leftBookcase.add(ladder)
        this.scene.add(leftBookcase)

        // Two Additional Tall Open Bookshelves along Left-Back & Right-Back Walls
        ;[
            { x: -5.45, z: -5.92, backColor: '#cf8f93', seedOffset: 2 },
            { x: 5.45, z: -5.92, backColor: '#d9c6aa', seedOffset: 5 }
        ].forEach((cfg) => {
            const bs = this._createOpenBookshelf({
                width: 1.76,
                height: 2.34,
                depth: 0.56,
                backColor: cfg.backColor,
                woodMat,
                darkWoodMat,
                brassMat,
                palette: spinePalette,
                seedOffset: cfg.seedOffset
            })
            bs.position.set(cfg.x, 0, cfg.z)
            this.scene.add(bs)
        })

        // Matching Tufted Wooden Reading Benches against Left & Right Side Walls (z = -2.35)
        for (const side of [-1, 1]) {
            const bench = new THREE.Group()
            bench.position.set(side * 7.95, 0, -2.35)
            bench.rotation.y = side === -1 ? Math.PI / 2 : -Math.PI / 2

            const seatFrame = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.08, 0.52), woodMat)
            seatFrame.position.y = 0.4
            seatFrame.castShadow = true
            bench.add(seatFrame)

            const cushion = new THREE.Mesh(
                new THREE.BoxGeometry(1.24, 0.1, 0.46),
                new THREE.MeshStandardMaterial({
                    color: side === -1 ? '#d49497' : '#8ea389',
                    roughness: 0.88
                })
            )
            cushion.position.y = 0.48
            cushion.castShadow = true
            bench.add(cushion)

            for (const lx of [-0.56, 0.56]) {
                for (const lz of [-0.2, 0.2]) {
                    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.024, 0.38, 10), darkWoodMat)
                    leg.position.set(lx, 0.19, lz)
                    leg.castShadow = true
                    bench.add(leg)
                }
            }
            // Small throw pillow on each bench
            const benchPillow = new THREE.Mesh(
                new THREE.BoxGeometry(0.28, 0.22, 0.12),
                new THREE.MeshStandardMaterial({ color: '#f5ebd9', roughness: 0.9 })
            )
            benchPillow.position.set(-0.42, 0.61, -0.1)
            benchPillow.rotation.z = 0.22
            bench.add(benchPillow)

            this.scene.add(bench)
        }

        // Right Wall Vinyl Display Console Table & Wall Sleeve Pegboard (x = 8.08, z = 0.05)
        const rightConsole = new THREE.Group()
        rightConsole.position.set(8.08, 0, 0.05)

        const rcTop = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.07, 2.15), woodMat)
        rcTop.position.y = 0.86
        rcTop.castShadow = true
        rightConsole.add(rcTop)

        for (const lx of [-0.26, 0.26]) {
            for (const lz of [-0.95, 0.95]) {
                const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.025, 0.84, 10), darkWoodMat)
                leg.position.set(lx, 0.42, lz)
                leg.castShadow = true
                rightConsole.add(leg)
            }
        }
        // Lower shelf with storage crates
        const rcLower = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.04, 1.96), darkWoodMat)
        rcLower.position.y = 0.24
        rightConsole.add(rcLower)
        for (const cz of [-0.55, 0.55]) {
            const crate = new THREE.Mesh(
                new THREE.BoxGeometry(0.42, 0.26, 0.54),
                new THREE.MeshStandardMaterial({ color: cz < 0 ? '#d9b98c' : '#c88789', roughness: 0.85 })
            )
            crate.position.set(0, 0.39, cz)
            rightConsole.add(crate)
        }

        // Little tabletop retro cassette box & succulent on console
        const tapeBox = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 0.44), darkWoodMat)
        tapeBox.position.set(0, 0.97, -0.45)
        rightConsole.add(tapeBox)
        const rcPlant = this._createFlowerVase('#e3c8a4', 0.82)
        rcPlant.position.set(-0.04, 0.9, 0.45)
        rightConsole.add(rcPlant)

        // Pegboard displaying 6 colorful vinyl sleeves above right console
        const pegBoard = new THREE.Mesh(
            new THREE.BoxGeometry(0.06, 1.25, 1.95),
            new THREE.MeshStandardMaterial({ color: '#e3d2b8', roughness: 0.85 })
        )
        pegBoard.position.set(0.34, 1.88, 0)
        rightConsole.add(pegBoard)

        for (let row = 0; row < 2; row++) {
            for (let col = 0; col < 3; col++) {
                const sleeve = new THREE.Mesh(
                    new THREE.BoxGeometry(0.03, 0.42, 0.42),
                    new THREE.MeshStandardMaterial({ color: spinePalette[(row * 3 + col) % spinePalette.length] })
                )
                sleeve.position.set(0.3, 1.56 + row * 0.56, -0.56 + col * 0.56)
                rightConsole.add(sleeve)
            }
        }
        this.scene.add(rightConsole)

        // Wooden Storefront A-Frame Chalkboard near left entrance (-2.7, 0, 5.2)
        const aFrame = new THREE.Group()
        aFrame.position.set(-2.7, 0, 5.2)
        aFrame.rotation.y = 0.42

        const legFront = new THREE.Mesh(new THREE.BoxGeometry(0.76, 1.05, 0.05), woodMat)
        legFront.position.set(0, 0.51, 0.14)
        legFront.rotation.x = -0.18
        legFront.castShadow = true
        aFrame.add(legFront)

        const legBack = new THREE.Mesh(new THREE.BoxGeometry(0.76, 1.05, 0.05), darkWoodMat)
        legBack.position.set(0, 0.51, -0.14)
        legBack.rotation.x = 0.18
        legBack.castShadow = true
        aFrame.add(legBack)

        const chalkFace = new THREE.Mesh(
            new THREE.PlaneGeometry(0.64, 0.86),
            new THREE.MeshBasicMaterial({ map: this._createChalkboardTexture() })
        )
        chalkFace.position.set(0, 0.56, 0.172)
        chalkFace.rotation.x = -0.18
        aFrame.add(chalkFace)

        this.scene.add(aFrame)

        // 4. Back Wall Wooden Flower Planter Boxes
        ;[-3.65, 3.65].forEach((bx, idx) => {
            const planter = new THREE.Group()
            planter.position.set(bx, 0, -5.85)
            const box = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.48, 0.56), woodMat)
            box.position.y = 0.24
            box.castShadow = true
            planter.add(box)

            for (let f = 0; f < 4; f++) {
                const bouquet = this._createFlowerVase(idx === 0 ? '#f3eadb' : '#d49497', 0.88)
                bouquet.position.set(-0.45 + f * 0.3, 0.25, 0)
                planter.add(bouquet)
            }
            this.scene.add(planter)
        })

        // 5. Vintage Framed Posters + Wooden Wall Shelves with Trailing Plants
        let posterIdx = 0
        for (const side of [-1, 1]) {
            for (const pz of [-3.4, 3.6]) {
                const frameGroup = new THREE.Group()
                frameGroup.position.set(side * 8.42, 2.75, pz)
                frameGroup.rotation.y = side === -1 ? Math.PI / 2 : -Math.PI / 2

                const frame = new THREE.Mesh(new THREE.BoxGeometry(1.24, 1.54, 0.06), woodMat)
                frameGroup.add(frame)

                const art = new THREE.Mesh(
                    new THREE.PlaneGeometry(1.1, 1.4),
                    new THREE.MeshBasicMaterial({ map: this._createPosterTexture(posterIdx++) })
                )
                art.position.z = 0.035
                frameGroup.add(art)
                this.scene.add(frameGroup)
            }

            const wallShelf = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.08, 2.0), woodMat)
            wallShelf.position.set(side * 8.22, 1.55, -4.5)
            this.scene.add(wallShelf)

            const shelfFlower = this._createFlowerVase(side === -1 ? '#d49497' : '#8ea389', 0.85)
            shelfFlower.position.set(side * 8.22, 1.59, -4.95)
            this.scene.add(shelfFlower)

            // Stack of books on wall shelf
            for (let sb = 0; sb < 3; sb++) {
                const book = new THREE.Mesh(
                    new THREE.BoxGeometry(0.28, 0.06, 0.36),
                    new THREE.MeshStandardMaterial({ color: sb === 1 ? '#cf8f93' : '#f3eadb' })
                )
                book.position.set(side * 8.22, 1.62 + sb * 0.062, -4.1)
                this.scene.add(book)
            }
        }

        // 6. Wooden Ceiling Beams, Linen-Shaded Pendant Lamps & Swaying Hanging Plants
        for (const bz of [-3.4, 0.2, 3.6]) {
            const beam = new THREE.Mesh(new THREE.BoxGeometry(17.2, 0.24, 0.26), darkWoodMat)
            beam.position.set(0, 5.55, bz)
            this.scene.add(beam)
        }

        ;[-3.4, 0.2, 3.6].forEach((lz) => {
            const pendant = new THREE.Group()
            pendant.position.set(0, 4.42, lz)
            const cord = new THREE.Mesh(
                new THREE.CylinderGeometry(0.015, 0.015, 1.12, 8),
                new THREE.MeshBasicMaterial({ color: '#6b4f3b' })
            )
            cord.position.y = 0.56
            pendant.add(cord)

            const shade = new THREE.Mesh(
                new THREE.ConeGeometry(0.4, 0.28, 24, 1, true),
                new THREE.MeshStandardMaterial({
                    color: '#f5ebd9',
                    emissive: '#ffe4b5',
                    emissiveIntensity: 0.25,
                    side: THREE.DoubleSide
                })
            )
            pendant.add(shade)

            const bulb = new THREE.Mesh(
                new THREE.SphereGeometry(0.095, 12, 10),
                new THREE.MeshBasicMaterial({ color: '#fff3d1' })
            )
            bulb.position.y = -0.06
            pendant.add(bulb)
            this.scene.add(pendant)
        })

        ;[
            { x: -2.4, z: -0.2, color: '#d49497' },
            { x: 2.4, z: -0.2, color: '#8ea389' },
            { x: -2.4, z: 3.1, color: '#e3c8a4' },
            { x: 2.4, z: 3.1, color: '#f3eadb' }
        ].forEach((hp, idx) => {
            const hang = new THREE.Group()
            hang.position.set(hp.x, 4.15, hp.z)

            const cord = new THREE.Mesh(
                new THREE.CylinderGeometry(0.012, 0.012, 1.35, 6),
                new THREE.MeshBasicMaterial({ color: '#b59a78' })
            )
            cord.position.y = 0.68
            hang.add(cord)

            const pot = new THREE.Mesh(
                new THREE.CylinderGeometry(0.22, 0.16, 0.26, 16),
                new THREE.MeshStandardMaterial({ color: hp.color, roughness: 0.55 })
            )
            hang.add(pot)

            for (let v = 0; v < 6; v++) {
                const ang = (v / 6) * Math.PI * 2
                const tuft = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), leafMat)
                tuft.position.set(Math.cos(ang) * 0.16, 0.12, Math.sin(ang) * 0.16)
                hang.add(tuft)

                const vine = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), leafMat)
                vine.scale.set(0.7, 1.9, 0.7)
                vine.position.set(Math.cos(ang) * 0.24, -0.15 - (v % 2) * 0.12, Math.sin(ang) * 0.24)
                hang.add(vine)
            }
            this.scene.add(hang)
            this.swayingPlants.push({ mesh: hang, phase: idx * 1.4, amp: 0.045 })
        })
    }

    _buildDustMotes() {
        const count = 380
        const positions = new Float32Array(count * 3)
        for (let i = 0; i < count; i++) {
            positions[i * 3] = (Math.random() - 0.5) * 15
            positions[i * 3 + 1] = 0.4 + Math.random() * 4.5
            positions[i * 3 + 2] = (Math.random() - 0.5) * 11
        }
        const geo = new THREE.BufferGeometry()
        geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
        const mat = new THREE.PointsMaterial({
            color: '#fff6de',
            size: 0.055,
            transparent: true,
            opacity: 0.55,
            depthWrite: false
        })
        this.dustMotes = new THREE.Points(geo, mat)
        this.scene.add(this.dustMotes)
    }

    _createTapeLabelTexture(tape) {
        const c = document.createElement('canvas')
        c.width = 512
        c.height = 320
        const ctx = c.getContext('2d')

        ctx.fillStyle = '#f6efe2'
        ctx.fillRect(0, 0, 512, 320)

        ctx.fillStyle = tape.labelBg || '#8ca187'
        ctx.fillRect(0, 0, 512, 122)

        ctx.fillStyle = tape.labelAccent || '#ffffff'
        ctx.fillRect(0, 122, 512, 12)

        // Side A pill
        ctx.fillStyle = 'rgba(78, 57, 40, 0.25)'
        ctx.fillRect(20, 18, 92, 34)
        ctx.fillStyle = '#3e2f23'
        ctx.font = 'bold 20px monospace'
        ctx.textAlign = 'left'
        ctx.fillText('SIDE A', 29, 41)

        // Vintage tape length badge
        ctx.fillStyle = '#4e3928'
        ctx.fillRect(382, 18, 110, 36)
        ctx.fillStyle = '#f6efe2'
        ctx.font = 'bold 19px monospace'
        ctx.textAlign = 'center'
        ctx.fillText('C-90', 437, 43)

        // Title & Artist
        ctx.fillStyle = '#3e2f23'
        ctx.textAlign = 'left'
        ctx.font = 'bold 28px "Inter", "Noto Sans Thai", "Apple SD Gothic Neo", sans-serif'
        ctx.fillText((tape.title || 'Untitled').slice(0, 22), 22, 95)

        ctx.fillStyle = '#4e3928'
        ctx.font = 'bold 21px "Inter", "Noto Sans Thai", "Apple SD Gothic Neo", sans-serif'
        ctx.fillText((tape.artist || 'Unknown').slice(0, 22), 22, 174)

        ctx.fillStyle = '#7c6a58'
        ctx.font = '600 17px monospace'
        ctx.fillText(`${(tape.genre || 'ANALOG').slice(0, 18)}`, 22, 206)

        // Window backing
        ctx.fillStyle = '#4a3829'
        ctx.fillRect(108, 228, 296, 66)

        const tex = new THREE.CanvasTexture(c)
        tex.colorSpace = THREE.SRGBColorSpace

        if (tape.coverUrl) {
            const img = new Image()
            img.crossOrigin = 'anonymous'
            img.onload = () => {
                ctx.fillStyle = '#f6efe2'
                ctx.fillRect(392, 128, 100, 100)
                ctx.drawImage(img, 396, 132, 92, 92)
                tex.needsUpdate = true
            }
            img.src = tape.coverUrl
        }

        return tex
    }

    _createCassetteMesh(tape) {
        const group = new THREE.Group()

        const shellMat = new THREE.MeshStandardMaterial({
            color: tape.shellColor || '#5c422c',
            roughness: 0.45,
            metalness: 0.1
        })
        const shell = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.46, 0.11), shellMat)
        shell.castShadow = true
        group.add(shell)

        const bridge = new THREE.Mesh(
            new THREE.BoxGeometry(0.48, 0.075, 0.125),
            new THREE.MeshStandardMaterial({ color: '#4a3829', roughness: 0.5 })
        )
        bridge.position.y = -0.19
        group.add(bridge)

        const labelMat = new THREE.MeshStandardMaterial({
            map: this._createTapeLabelTexture(tape),
            roughness: 0.55
        })
        const label = new THREE.Mesh(new THREE.PlaneGeometry(0.66, 0.39), labelMat)
        label.position.z = 0.057
        group.add(label)

        const backLabel = new THREE.Mesh(new THREE.PlaneGeometry(0.66, 0.39), labelMat)
        backLabel.position.z = -0.057
        backLabel.rotation.y = Math.PI
        group.add(backLabel)

        const spoolMat = new THREE.MeshStandardMaterial({ color: '#f6efe2', roughness: 0.4 })
        const hubMat = new THREE.MeshBasicMaterial({ color: tape.labelBg || '#8ca187' })
        for (const sx of [-0.14, 0.14]) {
            const spool = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.02, 16), spoolMat)
            spool.rotation.x = Math.PI / 2
            spool.position.set(sx, -0.085, 0.055)
            group.add(spool)

            const hub = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.008, 6, 12), hubMat)
            hub.position.set(sx, -0.085, 0.066)
            group.add(hub)
        }

        const screwMat = new THREE.MeshStandardMaterial({ color: '#cfa65c', metalness: 0.7, roughness: 0.3 })
        for (const sx of [-0.33, 0.33]) {
            for (const sy of [-0.19, 0.19]) {
                const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.118, 8), screwMat)
                pin.rotation.x = Math.PI / 2
                pin.position.set(sx, sy, 0)
                group.add(pin)
            }
        }

        return group
    }

    setCatalog(slotsArray) {
        for (const item of this.tapeDisplays) this.scene.remove(item.group)
        for (const ped of this.emptyPedestals) this.scene.remove(ped)
        this.tapeDisplays = []
        this.emptyPedestals = []

        RACK_SLOTS.forEach((slot, idx) => {
            const tape = slotsArray[idx]
            if (!tape) {
                const emptyMarker = new THREE.Mesh(
                    new THREE.RingGeometry(0.22, 0.29, 28),
                    new THREE.MeshBasicMaterial({
                        color: '#9c7149',
                        transparent: true,
                        opacity: 0.45,
                        side: THREE.DoubleSide
                    })
                )
                emptyMarker.rotation.x = -Math.PI / 2
                emptyMarker.position.set(slot.x, slot.y - 0.18, slot.z)
                this.scene.add(emptyMarker)
                this.emptyPedestals.push(emptyMarker)
                return
            }

            const holder = new THREE.Group()
            holder.position.set(slot.x, slot.y, slot.z)
            holder.rotation.y = slot.rotY

            const cassette = this._createCassetteMesh(tape)
            cassette.rotation.x = -0.22
            cassette.userData = { tapeId: tape.id, slotIndex: idx }
            holder.add(cassette)

            const ring = new THREE.Mesh(
                new THREE.RingGeometry(0.3, 0.38, 32),
                new THREE.MeshBasicMaterial({
                    color: tape.labelBg || '#8ca187',
                    transparent: true,
                    opacity: 0.38,
                    side: THREE.DoubleSide
                })
            )
            ring.rotation.x = -Math.PI / 2
            ring.position.y = -0.18
            holder.add(ring)

            this.scene.add(holder)
            this.tapeDisplays.push({
                tape,
                slot,
                slotIndex: idx,
                group: holder,
                cassette,
                ring,
                baseY: slot.y
            })
        })
    }

    setHeldTape(tape) {
        this.heldTapeId = tape ? tape.id : null
        if (this.heldCassette) {
            this.heldCassette.visible = Boolean(tape)
            if (tape) {
                this.heldCassette.material.color.set(tape.labelBg || '#cf8f93')
            }
        }
        if (this.counterBeaconRing) {
            this.counterBeaconRing.visible = Boolean(tape)
        }
    }

    setActiveTape(tape) {
        this.activeTapeId = tape ? tape.id : null
        if (this.boomboxTapeMat) {
            this.boomboxTapeMat.color.set(tape ? tape.labelBg || '#cf8f93' : '#4a3a2d')
        }
        if (this.vinylLabelMat) {
            this.vinylLabelMat.color.set(tape ? tape.labelBg || '#cf8f93' : '#cf8f93')
        }
    }

    walkToCounter() {
        this.standUp()
        this.walkTarget = new THREE.Vector3(0, 0, -2.05)
        this.pendingZoneAction = 'counter'
        this.pendingPickupTapeId = null
        this.pendingShelfIndex = null
        this.walkMarker.position.set(0, 0.02, -2.05)
        this.walkMarker.visible = true
    }

    triggerTurntableSpin() {
        this.turntableSpinBoost = 1.0
    }

    toggleSit() {
        if (this.isSitting) {
            this.standUp()
        } else {
            this.isSitting = true
            this.walkTarget = null
            this.walkMarker.visible = false
            this.character.position.set(-6.12, 0.16, 4.35)
            this.character.rotation.y = Math.PI * 0.32
        }
    }

    standUp() {
        if (!this.isSitting) return
        this.isSitting = false
        this.character.position.set(-4.35, 0, 3.6)
        this._resolveCollisions(this.character.position)
    }

    _buildCharacter() {
        this.character = new THREE.Group()
        this.character.position.set(0, 0, 3.2)

        const cardiganMat = new THREE.MeshStandardMaterial({ color: '#485463', roughness: 0.85 })
        const shirtMat = new THREE.MeshStandardMaterial({ color: '#f2d5b5', roughness: 0.78 })
        const sleeveMat = new THREE.MeshStandardMaterial({ color: '#485463', roughness: 0.84 })
        const cuffMat = new THREE.MeshStandardMaterial({ color: '#2b323a', roughness: 0.86 })
        const pantsMat = new THREE.MeshStandardMaterial({ color: '#7a828c', roughness: 0.82 })
        const sneakerMat = new THREE.MeshStandardMaterial({ color: '#f2d5b5', roughness: 0.65 })
        const sneakerAccentMat = new THREE.MeshStandardMaterial({ color: '#b99c8b', roughness: 0.7 })
        const soleMat = new THREE.MeshStandardMaterial({ color: '#fffaf0', roughness: 0.55 })
        const skinMat = new THREE.MeshStandardMaterial({ color: '#f3c6a5', roughness: 0.62 })
        const hairMat = new THREE.MeshStandardMaterial({ color: '#4d3627', roughness: 0.8 })
        const headphoneMat = new THREE.MeshStandardMaterial({ color: '#754e2e', roughness: 0.45 })
        const woodBtnMat = new THREE.MeshStandardMaterial({ color: '#7c5534', roughness: 0.6 })
        this.headphoneGlowMat = new THREE.MeshBasicMaterial({ color: '#d49497' })

        const shadowDisc = new THREE.Mesh(
            new THREE.CircleGeometry(0.44, 24),
            new THREE.MeshBasicMaterial({ color: '#6b533b', transparent: true, opacity: 0.28 })
        )
        shadowDisc.rotation.x = -Math.PI / 2
        shadowDisc.position.y = 0.015
        this.character.add(shadowDisc)

        // Articulated Legs with Rolled Corduroy Cuffs & Two-Tone Vintage Sneakers
        const makeLeg = (xPos) => {
            const legGroup = new THREE.Group()
            legGroup.position.set(xPos, 0.58, 0)

            const pant = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.42, 0.2), pantsMat)
            pant.position.y = -0.21
            pant.castShadow = true
            legGroup.add(pant)

            const cuff = new THREE.Mesh(new THREE.BoxGeometry(0.195, 0.07, 0.215), pantsMat)
            cuff.position.y = -0.43
            legGroup.add(cuff)

            const ankle = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.08, 10), shirtMat)
            ankle.position.y = -0.48
            legGroup.add(ankle)

            const shoeUpper = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.085, 0.27), sneakerMat)
            shoeUpper.position.set(0, -0.525, 0.035)
            shoeUpper.castShadow = true
            legGroup.add(shoeUpper)

            const toeCap = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.07, 0.1), sneakerAccentMat)
            toeCap.position.set(0, -0.528, 0.13)
            legGroup.add(toeCap)

            const sole = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.032, 0.285), soleMat)
            sole.position.set(0, -0.568, 0.035)
            legGroup.add(sole)

            this.character.add(legGroup)
            return legGroup
        }

        this.leftLeg = makeLeg(-0.13)
        this.rightLeg = makeLeg(0.13)

        // Upper Body Pivot (at hip y = 0.58 so he leans, sways & breathes naturally)
        this.upperBody = new THREE.Group()
        this.upperBody.position.set(0, 0.58, 0)
        this.character.add(this.upperBody)

        this.torso = new THREE.Group()
        this.torso.position.y = 0.34

        const cardiganBody = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.6, 0.29), cardiganMat)
        cardiganBody.castShadow = true
        this.torso.add(cardiganBody)

        // Cream knit inner T-shirt panel + collar visible down the open cardigan front
        const innerShirt = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.59, 0.305), shirtMat)
        this.torso.add(innerShirt)

        // Cozy cardigan collar / trim & wooden buttons
        for (const side of [-1, 1]) {
            const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.12, 0.03), cuffMat)
            pocket.position.set(side * 0.16, -0.15, 0.155)
            this.torso.add(pocket)
        }
        for (let b = 0; b < 3; b++) {
            const btn = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.02, 10), woodBtnMat)
            btn.rotation.x = Math.PI / 2
            btn.position.set(0.12, 0.12 - b * 0.13, 0.152)
            this.torso.add(btn)
        }

        // Cozy Cream & Sage Striped Scarf around neck
        const scarfRing = new THREE.Mesh(
            new THREE.CylinderGeometry(0.17, 0.19, 0.11, 16),
            new THREE.MeshStandardMaterial({ color: '#8ca187', roughness: 0.9 })
        )
        scarfRing.position.y = 0.31
        this.torso.add(scarfRing)

        const scarfTail = new THREE.Mesh(
            new THREE.BoxGeometry(0.1, 0.24, 0.045),
            new THREE.MeshStandardMaterial({ color: '#efe5d4', roughness: 0.9 })
        )
        scarfTail.position.set(-0.08, 0.16, 0.165)
        scarfTail.rotation.z = 0.12
        this.torso.add(scarfTail)

        // Crossbody Canvas Vinyl Tote Bag slung over left hip
        const strap = new THREE.Mesh(
            new THREE.BoxGeometry(0.05, 0.72, 0.32),
            new THREE.MeshStandardMaterial({ color: '#7c5838', roughness: 0.75 })
        )
        strap.rotation.z = -0.62
        strap.position.set(-0.02, 0.04, 0)
        this.torso.add(strap)

        this.toteBag = new THREE.Group()
        this.toteBag.position.set(-0.3, -0.22, -0.02)
        this.toteBag.rotation.z = 0.14
        const bagBody = new THREE.Mesh(
            new THREE.BoxGeometry(0.12, 0.28, 0.28),
            new THREE.MeshStandardMaterial({ color: '#f3eadb', roughness: 0.88 })
        )
        bagBody.castShadow = true
        this.toteBag.add(bagBody)
        const bagPatch = new THREE.Mesh(
            new THREE.BoxGeometry(0.128, 0.09, 0.14),
            new THREE.MeshStandardMaterial({ color: '#8ca187', roughness: 0.85 })
        )
        bagPatch.position.y = 0.03
        this.toteBag.add(bagPatch)
        this.torso.add(this.toteBag)

        this.upperBody.add(this.torso)

        // Articulated Arms with Ribbed Cuffs & Hands
        const makeArm = (side) => {
            const armGroup = new THREE.Group()
            armGroup.position.set(side * 0.33, 0.59, 0)

            const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 10), sleeveMat)
            armGroup.add(shoulder)

            const sleeve = new THREE.Mesh(new THREE.BoxGeometry(0.145, 0.38, 0.155), sleeveMat)
            sleeve.position.y = -0.2
            sleeve.castShadow = true
            armGroup.add(sleeve)

            const armCuff = new THREE.Mesh(new THREE.BoxGeometry(0.155, 0.055, 0.165), cuffMat)
            armCuff.position.y = -0.39
            armGroup.add(armCuff)

            const hand = new THREE.Mesh(new THREE.SphereGeometry(0.068, 12, 10), skinMat)
            hand.scale.set(0.9, 1.1, 0.85)
            hand.position.y = -0.46
            hand.castShadow = true
            armGroup.add(hand)

            this.upperBody.add(armGroup)
            return armGroup
        }

        this.leftArm = makeArm(-1)
        this.rightArm = makeArm(1)

        // Held Cassette resting cleanly in right hand with tiny white label stripe
        this.heldCassette = new THREE.Mesh(
            new THREE.BoxGeometry(0.24, 0.155, 0.05),
            new THREE.MeshStandardMaterial({ color: '#cf8f93', roughness: 0.4 })
        )
        this.heldCassette.position.set(-0.02, -0.48, 0.12)
        this.heldCassette.rotation.x = 0.25
        this.heldCassette.visible = false
        const miniLabel = new THREE.Mesh(
            new THREE.PlaneGeometry(0.18, 0.08),
            new THREE.MeshBasicMaterial({ color: '#fff6e8' })
        )
        miniLabel.position.z = 0.027
        this.heldCassette.add(miniLabel)
        this.rightArm.add(this.heldCassette)

        // Detailed Head: Ears, Hair Tuck, Expressive Blinking Eyes, Cheeks, Ribbed Knit Beanie & Wooden Headphones
        this.headGroup = new THREE.Group()
        this.headGroup.position.y = 0.88

        const head = new THREE.Mesh(new THREE.BoxGeometry(0.37, 0.37, 0.35), skinMat)
        head.castShadow = true
        this.headGroup.add(head)

        // Hair bangs & back hair under beanie
        const bangs = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.08, 0.1), hairMat)
        bangs.position.set(0, 0.09, 0.145)
        this.headGroup.add(bangs)

        const backHair = new THREE.Mesh(new THREE.BoxGeometry(0.39, 0.2, 0.14), hairMat)
        backHair.position.set(0, 0.03, -0.14)
        this.headGroup.add(backHair)

        // Warm Rosy Cheeks, Little Nose & Expressive Blinking Eyes
        const nose = new THREE.Mesh(
            new THREE.SphereGeometry(0.026, 8, 8),
            new THREE.MeshStandardMaterial({ color: '#e5a785', roughness: 0.6 })
        )
        nose.position.set(0, -0.02, 0.182)
        this.headGroup.add(nose)

        const eyeMat = new THREE.MeshBasicMaterial({ color: '#3b2b20' })
        const cheekMat = new THREE.MeshBasicMaterial({ color: '#e89b9d', transparent: true, opacity: 0.65 })
        this.charEyeMeshes = []
        for (const side of [-1, 1]) {
            const eye = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.062, 0.018), eyeMat)
            eye.position.set(side * 0.085, 0.015, 0.175)
            this.headGroup.add(eye)
            this.charEyeMeshes.push(eye)

            const cheek = new THREE.Mesh(new THREE.CircleGeometry(0.034, 12), cheekMat)
            cheek.position.set(side * 0.115, -0.045, 0.177)
            this.headGroup.add(cheek)
        }

        // Ribbed Taupe Knit Beanie (folded cuff brim + rounded dome crown)
        const beanieMat = new THREE.MeshStandardMaterial({ color: '#b99c8b', roughness: 0.9 })
        const beanieBrim = new THREE.Mesh(new THREE.BoxGeometry(0.415, 0.095, 0.395), beanieMat)
        beanieBrim.position.y = 0.145
        this.headGroup.add(beanieBrim)

        const beanieDome = new THREE.Mesh(
            new THREE.SphereGeometry(0.215, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55),
            beanieMat
        )
        beanieDome.scale.set(1.0, 0.95, 0.96)
        beanieDome.position.y = 0.165
        this.headGroup.add(beanieDome)

        // Over-ear Wooden & Brass Headphones
        const band = new THREE.Mesh(new THREE.TorusGeometry(0.225, 0.028, 8, 24, Math.PI), headphoneMat)
        band.position.y = 0.065
        this.headGroup.add(band)

        for (const side of [-1, 1]) {
            const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.06, 16), headphoneMat)
            cup.rotation.z = Math.PI / 2
            cup.position.set(side * 0.21, 0.02, 0)
            this.headGroup.add(cup)

            const glow = new THREE.Mesh(new THREE.RingGeometry(0.045, 0.07, 16), this.headphoneGlowMat)
            glow.rotation.y = side * (Math.PI / 2)
            glow.position.set(side * 0.242, 0.02, 0)
            this.headGroup.add(glow)
        }

        this.upperBody.add(this.headGroup)
        this.character.rotation.y = Math.PI
        this.scene.add(this.character)
    }

    _buildWalkMarker() {
        this.walkMarker = new THREE.Mesh(
            new THREE.RingGeometry(0.22, 0.3, 32),
            new THREE.MeshBasicMaterial({
                color: '#8ca187',
                transparent: true,
                opacity: 0.85,
                side: THREE.DoubleSide
            })
        )
        this.walkMarker.rotation.x = -Math.PI / 2
        this.walkMarker.position.y = 0.02
        this.walkMarker.visible = false
        this.scene.add(this.walkMarker)
    }

    setCameraMode(mode) {
        this.cameraMode = mode
        if (mode === 'overview') {
            this.camera.position.set(0, 10.6, 9.6)
            this.controls.target.set(0, 0.8, -0.6)
        } else if (mode === 'counter') {
            this.camera.position.set(0.35, 2.45, -0.7)
            this.controls.target.set(0.35, 1.35, -3.95)
        }
    }

    _resolveCollisions(pos) {
        pos.x = THREE.MathUtils.clamp(pos.x, STORE_BOUNDS.minX, STORE_BOUNDS.maxX)
        pos.z = THREE.MathUtils.clamp(pos.z, STORE_BOUNDS.minZ, STORE_BOUNDS.maxZ)

        const radius = 0.42
        for (const box of COLLIDERS) {
            const closestX = THREE.MathUtils.clamp(pos.x, box.minX, box.maxX)
            const closestZ = THREE.MathUtils.clamp(pos.z, box.minZ, box.maxZ)
            const dx = pos.x - closestX
            const dz = pos.z - closestZ
            const distSq = dx * dx + dz * dz
            if (distSq < radius * radius) {
                const dist = Math.sqrt(distSq) || 0.0001
                const overlap = radius - dist
                pos.x += (dx / dist) * overlap
                pos.z += (dz / dist) * overlap
            }
        }
    }

    _bindEvents() {
        window.addEventListener('resize', () => {
            this.sizes.width = window.innerWidth
            this.sizes.height = window.innerHeight
            this.camera.aspect = this.sizes.width / this.sizes.height
            this.camera.updateProjectionMatrix()
            this.renderer.setSize(this.sizes.width, this.sizes.height)
            this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
        })

        window.addEventListener('keydown', (e) => {
            if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT') return
            const k = e.key.toLowerCase()
            if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'shift'].includes(k)) {
                if (this.isSitting) this.standUp()
                this.keys.add(k)
                this.walkTarget = null
                this.pendingPickupTapeId = null
                this.pendingShelfIndex = null
                this.pendingZoneAction = null
                this.walkMarker.visible = false
            }
        })

        window.addEventListener('keyup', (e) => {
            this.keys.delete(e.key.toLowerCase())
        })

        window.addEventListener('blur', () => {
            this.keys.clear()
        })

        let downPos = { x: 0, y: 0 }
        this.canvas.addEventListener('pointerdown', (e) => {
            downPos = { x: e.clientX, y: e.clientY }
        })

        this.canvas.addEventListener('pointermove', (e) => {
            this.pointer.x = (e.clientX / window.innerWidth) * 2 - 1
            this.pointer.y = -(e.clientY / window.innerHeight) * 2 + 1
        })

        this.canvas.addEventListener('pointerup', (e) => {
            const dist = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y)
            if (dist > 6) return

            this.raycaster.setFromCamera(this.pointer, this.camera)

            // 1. Click directly on Miso the shop cat -> walk up if far or pet immediately!
            if (this.catHitGroup) {
                const catHits = this.raycaster.intersectObject(this.catHitGroup, true)
                if (catHits.length > 0) {
                    const distToCat = this.character.position.distanceTo(new THREE.Vector3(1.3, 0, -2.05))
                    if (distToCat < 2.2) {
                        this.petCat()
                    } else {
                        this.standUp()
                        this.walkTarget = new THREE.Vector3(1.3, 0, -2.1)
                        this.pendingZoneAction = 'pet-cat'
                        this.pendingPickupTapeId = null
                        this.pendingShelfIndex = null
                        this.walkMarker.position.set(1.3, 0.02, -2.1)
                        this.walkMarker.visible = true
                    }
                    return
                }
            }

            // 2. Click a 3D cassette tape
            const cassetteMeshes = this.tapeDisplays.map((d) => d.cassette)
            const tapeHits = this.raycaster.intersectObjects(cassetteMeshes, true)
            if (tapeHits.length > 0) {
                let obj = tapeHits[0].object
                while (obj && !obj.userData.tapeId) obj = obj.parent
                if (obj?.userData?.tapeId) {
                    const display = this.tapeDisplays.find((d) => d.tape.id === obj.userData.tapeId)
                    if (display) {
                        this.standUp()
                        const offsetX = display.slot.rackX < 0 ? 1.45 : -1.45
                        this.walkTarget = new THREE.Vector3(display.slot.rackX + offsetX, 0, display.slot.z)
                        this.pendingPickupTapeId = display.tape.id
                        this.pendingShelfIndex = null
                        this.pendingZoneAction = null
                        this.walkMarker.position.set(this.walkTarget.x, 0.02, this.walkTarget.z)
                        this.walkMarker.visible = true
                        return
                    }
                }
            }

            // 3. Click a shelf bay
            const rackHits = this.raycaster.intersectObjects(this.rackGroups, true)
            if (rackHits.length > 0) {
                const gIdx = rackHits[0].object.userData.gondolaIndex
                if (typeof gIdx === 'number' && GONDOLA_SPECS[gIdx]) {
                    this.standUp()
                    const g = GONDOLA_SPECS[gIdx]
                    const offsetX = g.side === -1 ? 1.55 : -1.55
                    this.walkTarget = new THREE.Vector3(g.x + offsetX, 0, g.z)
                    this.pendingPickupTapeId = null
                    this.pendingShelfIndex = gIdx
                    this.pendingZoneAction = null
                    this.walkMarker.position.set(this.walkTarget.x, 0.02, this.walkTarget.z)
                    this.walkMarker.visible = true
                    return
                }
            }

            // 4. Click interactive zones (counter, sofa, turntable)
            const zoneHits = this.raycaster.intersectObjects(this.interactiveZoneGroups, true)
            if (zoneHits.length > 0) {
                const zone = zoneHits[0].object.userData.zone
                if (zone === 'counter') {
                    this.walkToCounter()
                    return
                } else if (zone === 'sofa') {
                    this.standUp()
                    this.walkTarget = new THREE.Vector3(-4.2, 0, 3.85)
                    this.pendingZoneAction = 'sofa'
                    this.pendingPickupTapeId = null
                    this.pendingShelfIndex = null
                    this.walkMarker.position.set(-4.2, 0.02, 3.85)
                    this.walkMarker.visible = true
                    return
                } else if (zone === 'turntable') {
                    this.standUp()
                    this.walkTarget = new THREE.Vector3(4.15, 0, 3.85)
                    this.pendingZoneAction = 'turntable'
                    this.pendingPickupTapeId = null
                    this.pendingShelfIndex = null
                    this.walkMarker.position.set(4.15, 0.02, 3.85)
                    this.walkMarker.visible = true
                    return
                }
            }

            // 5. Click floor to walk
            const floorHits = this.raycaster.intersectObject(this.floorMesh, false)
            if (floorHits.length > 0) {
                this.standUp()
                const pt = floorHits[0].point.clone()
                pt.y = 0
                this._resolveCollisions(pt)
                this.walkTarget = pt
                this.pendingPickupTapeId = null
                this.pendingShelfIndex = null
                this.pendingZoneAction = null
                this.walkMarker.position.set(pt.x, 0.02, pt.z)
                this.walkMarker.visible = true
            }
        })
    }

    _updateCharacter(dt, elapsed) {
        // Periodic natural eye blink
        this.charBlinkTimer -= dt
        const isCharBlinking = this.charBlinkTimer <= 0
        if (this.charBlinkTimer <= -0.14) {
            this.charBlinkTimer = 2.4 + Math.random() * 2.8
        }
        const targetEyeScaleY = isCharBlinking ? 0.12 : 1
        for (const eye of this.charEyeMeshes) {
            eye.scale.y = THREE.MathUtils.lerp(eye.scale.y, targetEyeScaleY, dt * 26)
        }

        const speedMult = this.engine.tapeMood === 'slowed' ? 0.8 : this.engine.tapeMood === 'fast' ? 1.25 : 1.0
        const grooveRate = 5.4 * speedMult

        if (this.isSitting) {
            this.leftLeg.rotation.x = THREE.MathUtils.lerp(this.leftLeg.rotation.x, -Math.PI * 0.44, dt * 10)
            this.rightLeg.rotation.x = THREE.MathUtils.lerp(this.rightLeg.rotation.x, -Math.PI * 0.44, dt * 10)
            this.leftArm.rotation.x = THREE.MathUtils.lerp(this.leftArm.rotation.x, -0.35, dt * 10)
            this.leftArm.rotation.z = THREE.MathUtils.lerp(this.leftArm.rotation.z, -0.12, dt * 10)
            const restRightArm = this.heldCassette.visible ? -0.78 : -0.35
            this.rightArm.rotation.x = THREE.MathUtils.lerp(this.rightArm.rotation.x, restRightArm, dt * 10)
            this.rightArm.rotation.z = THREE.MathUtils.lerp(this.rightArm.rotation.z, 0.12, dt * 10)

            this.upperBody.position.y = THREE.MathUtils.lerp(this.upperBody.position.y, 0.56, dt * 8)
            this.upperBody.rotation.x = THREE.MathUtils.lerp(this.upperBody.rotation.x, -0.1, dt * 8)
            this.upperBody.rotation.y = THREE.MathUtils.lerp(
                this.upperBody.rotation.y,
                this.engine.isPlaying ? Math.sin(elapsed * 2.1) * 0.08 : 0,
                dt * 6
            )
            this.upperBody.rotation.z = THREE.MathUtils.lerp(
                this.upperBody.rotation.z,
                this.engine.isPlaying ? Math.sin(elapsed * grooveRate * 0.5) * 0.04 : 0,
                dt * 6
            )
            this.headGroup.rotation.x = THREE.MathUtils.lerp(
                this.headGroup.rotation.x,
                this.engine.isPlaying ? Math.sin(elapsed * grooveRate) * 0.11 : Math.sin(elapsed * 1.4) * 0.03,
                dt * 10
            )
            this.headGroup.rotation.y = THREE.MathUtils.lerp(
                this.headGroup.rotation.y,
                Math.sin(elapsed * 0.75) * 0.15,
                dt * 5
            )
            if (this.toteBag) {
                this.toteBag.rotation.z = THREE.MathUtils.lerp(this.toteBag.rotation.z, 0.18, dt * 8)
            }
            if (this.cameraMode === 'follow') {
                this.controls.target.lerp(
                    new THREE.Vector3(this.character.position.x, 1.15, this.character.position.z),
                    dt * 6
                )
            }
            return
        }

        const moveVec = new THREE.Vector3(0, 0, 0)
        const forward = new THREE.Vector3()
        this.camera.getWorldDirection(forward)
        forward.y = 0
        forward.normalize()

        const right = new THREE.Vector3().crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize()

        if (this.keys.has('w') || this.keys.has('arrowup')) moveVec.add(forward)
        if (this.keys.has('s') || this.keys.has('arrowdown')) moveVec.sub(forward)
        if (this.keys.has('d') || this.keys.has('arrowright')) moveVec.add(right)
        if (this.keys.has('a') || this.keys.has('arrowleft')) moveVec.sub(right)

        let isMoving = false
        const speed = this.keys.has('shift') ? 5.6 : 3.8

        if (moveVec.lengthSq() > 0.001) {
            moveVec.normalize()
            isMoving = true
        } else if (this.walkTarget) {
            const toTarget = new THREE.Vector3().subVectors(this.walkTarget, this.character.position)
            toTarget.y = 0
            if (toTarget.length() > 0.18) {
                moveVec.copy(toTarget.normalize())
                isMoving = true
            } else {
                this.walkTarget = null
                this.walkMarker.visible = false
                if (this.pendingPickupTapeId) {
                    const targetDisplay = this.tapeDisplays.find((d) => d.tape.id === this.pendingPickupTapeId)
                    this.pendingPickupTapeId = null
                    if (targetDisplay) this.onTapeSelected(targetDisplay.tape)
                } else if (this.pendingShelfIndex !== null) {
                    const sIdx = this.pendingShelfIndex
                    this.pendingShelfIndex = null
                    this.onShelfSelected(sIdx)
                } else if (this.pendingZoneAction === 'pet-cat') {
                    this.pendingZoneAction = null
                    this.petCat()
                } else if (this.pendingZoneAction) {
                    const zAct = this.pendingZoneAction
                    this.pendingZoneAction = null
                    this.onZoneAction(zAct)
                }
            }
        }

        if (isMoving) {
            const deltaPos = moveVec.clone().multiplyScalar(speed * dt)
            this.character.position.add(deltaPos)
            this._resolveCollisions(this.character.position)

            const targetYaw = Math.atan2(moveVec.x, moveVec.z)
            this.character.rotation.y = lerpAngle(this.character.rotation.y, targetYaw, dt * 11)

            if (this.cameraMode === 'follow') {
                this.camera.position.add(deltaPos.clone().multiplyScalar(0.85))
            }

            const strideFreq = this.keys.has('shift') ? 13 : 9.5
            const swing = Math.sin(elapsed * strideFreq)
            const stepBounce = Math.abs(swing)

            this.leftLeg.rotation.x = swing * 0.68
            this.rightLeg.rotation.x = -swing * 0.68

            this.leftArm.rotation.x = -swing * 0.52
            this.leftArm.rotation.z = THREE.MathUtils.lerp(this.leftArm.rotation.z, -0.1, dt * 10)
            this.rightArm.rotation.x = this.heldCassette.visible ? -0.78 + swing * 0.08 : swing * 0.52
            this.rightArm.rotation.z = THREE.MathUtils.lerp(
                this.rightArm.rotation.z,
                this.heldCassette.visible ? 0.14 : 0.1,
                dt * 10
            )

            // Dynamic upper-body lean, shoulder twist, hip bounce & swinging tote bag
            this.upperBody.position.y = 0.58 + stepBounce * 0.048
            this.upperBody.rotation.x = THREE.MathUtils.lerp(this.upperBody.rotation.x, 0.085, dt * 10)
            this.upperBody.rotation.y = -swing * 0.11
            this.upperBody.rotation.z = swing * 0.035

            this.headGroup.rotation.x = THREE.MathUtils.lerp(
                this.headGroup.rotation.x,
                (this.engine.isPlaying ? Math.sin(elapsed * grooveRate) * 0.08 : 0) - 0.04,
                dt * 10
            )
            this.headGroup.rotation.y = THREE.MathUtils.lerp(this.headGroup.rotation.y, swing * 0.05, dt * 8)
            this.headGroup.rotation.z = -swing * 0.03

            if (this.toteBag) {
                this.toteBag.rotation.z = 0.14 + Math.abs(swing) * 0.08
                this.toteBag.rotation.x = swing * 0.14
            }
        } else {
            // Natural relaxed standing posture: breathing chest, slight arm angle, curious glances & music groove
            const idleBreathe = Math.sin(elapsed * 2.1)
            const musicGroove = this.engine.isPlaying ? Math.sin(elapsed * grooveRate) : 0
            const musicSway = this.engine.isPlaying ? Math.sin(elapsed * grooveRate * 0.5) : Math.sin(elapsed * 0.9) * 0.25

            this.leftLeg.rotation.x = THREE.MathUtils.lerp(this.leftLeg.rotation.x, 0, dt * 10)
            this.rightLeg.rotation.x = THREE.MathUtils.lerp(this.rightLeg.rotation.x, 0, dt * 10)

            this.leftArm.rotation.x = THREE.MathUtils.lerp(
                this.leftArm.rotation.x,
                -0.05 + idleBreathe * 0.035 + musicGroove * 0.06,
                dt * 8
            )
            this.leftArm.rotation.z = THREE.MathUtils.lerp(this.leftArm.rotation.z, -0.09, dt * 8)

            const restRightArm = this.heldCassette.visible ? -0.78 : -0.05 + idleBreathe * 0.035 - musicGroove * 0.06
            this.rightArm.rotation.x = THREE.MathUtils.lerp(this.rightArm.rotation.x, restRightArm, dt * 8)
            this.rightArm.rotation.z = THREE.MathUtils.lerp(
                this.rightArm.rotation.z,
                this.heldCassette.visible ? 0.14 : 0.09,
                dt * 8
            )

            this.upperBody.position.y = THREE.MathUtils.lerp(
                this.upperBody.position.y,
                0.58 + idleBreathe * 0.016 + Math.abs(musicGroove) * 0.012,
                dt * 8
            )
            this.upperBody.rotation.x = THREE.MathUtils.lerp(
                this.upperBody.rotation.x,
                this.engine.isPlaying ? musicGroove * 0.035 : idleBreathe * 0.015,
                dt * 8
            )
            this.upperBody.rotation.y = THREE.MathUtils.lerp(this.upperBody.rotation.y, musicSway * 0.05, dt * 6)
            this.upperBody.rotation.z = THREE.MathUtils.lerp(this.upperBody.rotation.z, musicSway * 0.035, dt * 6)

            // Look casually around the cozy shop + nod softly when music plays
            this.headGroup.rotation.x = THREE.MathUtils.lerp(
                this.headGroup.rotation.x,
                this.engine.isPlaying ? musicGroove * 0.095 : idleBreathe * 0.03,
                dt * 8
            )
            this.headGroup.rotation.y = THREE.MathUtils.lerp(
                this.headGroup.rotation.y,
                Math.sin(elapsed * 0.65) * 0.18,
                dt * 4
            )
            this.headGroup.rotation.z = THREE.MathUtils.lerp(
                this.headGroup.rotation.z,
                Math.sin(elapsed * 0.45) * 0.045,
                dt * 4
            )

            if (this.toteBag) {
                this.toteBag.rotation.z = THREE.MathUtils.lerp(this.toteBag.rotation.z, 0.14, dt * 6)
                this.toteBag.rotation.x = THREE.MathUtils.lerp(this.toteBag.rotation.x, idleBreathe * 0.03, dt * 6)
            }
        }

        if (this.cameraMode === 'follow') {
            this.controls.target.lerp(
                new THREE.Vector3(this.character.position.x, 1.25, this.character.position.z),
                dt * 6
            )
        }
    }

    _updateCat(dt, elapsed, metrics) {
        if (!this.catBodyGroup) return

        const distToCustomer = Math.hypot(
            this.character.position.x - this.catRoot.position.x,
            this.character.position.z - this.catRoot.position.z
        )
        const isAwake = distToCustomer < 3.4 || this.catStretchTimer > 0 || this.engine.isPlaying

        // Breathing & Stretch reaction
        if (this.catStretchTimer > 0) {
            this.catStretchTimer = Math.max(0, this.catStretchTimer - dt)
            const s = Math.sin(this.catStretchTimer * Math.PI * 2)
            this.catBodyGroup.scale.set(1 - s * 0.06, 1 + Math.abs(s) * 0.16, 1 + s * 0.14)
        } else {
            this.catBodyGroup.scale.set(1, 1 + Math.sin(elapsed * 2.1) * 0.035, 1)
        }

        // Blinking when awake, sleepy closed eyes when napping
        this.catBlinkTimer -= dt
        if (this.catBlinkTimer <= 0) {
            this.catIsBlinking = !this.catIsBlinking
            this.catBlinkTimer = this.catIsBlinking ? 0.18 : 2.2 + Math.random() * 2.6
        }
        const showOpenEyes = isAwake && !this.catIsBlinking && this.catStretchTimer <= 0
        this.catOpenEyes.visible = showOpenEyes
        this.catClosedEyes.visible = !showOpenEyes

        // Look gently toward customer when nearby, or bob softly to music
        let targetHeadYaw = Math.sin(elapsed * 0.45) * 0.12
        if (distToCustomer < 3.6) {
            const dx = this.character.position.x - this.catRoot.position.x
            const dz = this.character.position.z - this.catRoot.position.z
            targetHeadYaw = THREE.MathUtils.clamp(Math.atan2(dx, dz) - this.catRoot.rotation.y, -0.75, 0.75)
        }
        this.catHeadGroup.rotation.y = THREE.MathUtils.lerp(this.catHeadGroup.rotation.y, targetHeadYaw, dt * 4)
        this.catHeadGroup.rotation.z = this.engine.isPlaying ? Math.sin(elapsed * 4.5) * 0.08 : 0

        // Ear twitch
        if (Math.random() < dt * 0.5) this.catEarTwitch = 0.25
        this.catEarTwitch = Math.max(0, this.catEarTwitch - dt * 1.4)
        this.catRightEar.rotation.z = -0.25 - Math.sin(this.catEarTwitch * 18) * 0.16

        // Tail swish (faster when petted or listening to music)
        const tailSpeed = this.catStretchTimer > 0 ? 8.5 : this.engine.isPlaying ? 3.2 : 1.3
        const tailAmp = this.catStretchTimer > 0 ? 0.45 : isAwake ? 0.28 : 0.12
        this.catTailBase.rotation.y = Math.sin(elapsed * tailSpeed) * tailAmp
        this.catTailTip.rotation.y = Math.cos(elapsed * tailSpeed - 0.6) * tailAmp * 1.1

        // Floating hearts when petted
        for (let i = this.floatingHearts.length - 1; i >= 0; i--) {
            const h = this.floatingHearts[i]
            h.age += dt
            const p = h.age / h.maxAge
            if (p >= 1) {
                this.scene.remove(h.mesh)
                h.mesh.geometry.dispose()
                h.mesh.material.dispose()
                this.floatingHearts.splice(i, 1)
            } else {
                h.mesh.position.y += dt * 0.55
                h.mesh.material.opacity = (1 - p) * 0.9
                h.mesh.scale.setScalar(1 + p * 0.45)
            }
        }

        // subtle beat perk
        if (metrics.kickPulse > 0.85) {
            this.catLeftEar.rotation.z = 0.34
        } else {
            this.catLeftEar.rotation.z = THREE.MathUtils.lerp(this.catLeftEar.rotation.z, 0.25, dt * 8)
        }
    }

    _updateProximityAndTapes(elapsed, metrics) {
        let closestShelf = null
        let closestShelfDist = 3.1
        GONDOLA_SPECS.forEach((g, idx) => {
            const dist = Math.hypot(this.character.position.x - g.x, this.character.position.z - g.z)
            if (dist < closestShelfDist) {
                closestShelfDist = dist
                closestShelf = idx
            }
        })

        for (const item of this.tapeDisplays) {
            const isPlayingThis = this.activeTapeId === item.tape.id
            const isHeldThis = this.heldTapeId === item.tape.id
            const isOnNearbyShelf = closestShelf === item.slot.gondolaIndex
            const bob = Math.sin(elapsed * 2.2 + item.slotIndex) * 0.03
            item.cassette.visible = !isHeldThis
            item.group.position.y = item.baseY + bob + (isPlayingThis ? 0.08 : 0)
            item.cassette.rotation.y = Math.sin(elapsed * 1.1 + item.slotIndex) * 0.1

            item.ring.material.opacity = isPlayingThis ? 0.9 : isHeldThis ? 0.12 : isOnNearbyShelf ? 0.72 : 0.28
            item.ring.scale.setScalar(isPlayingThis ? 1.25 + metrics.kickPulse * 0.18 : isOnNearbyShelf ? 1.1 : 1)
        }

        if (closestShelf !== this.nearbyGondolaIndex) {
            this.nearbyGondolaIndex = closestShelf
            this.onNearbyShelfChange(closestShelf)
        }

        const cx = this.character.position.x
        const cz = this.character.position.z
        let zone = null
        if (Math.abs(cx) < 2.6 && cz < -1.35 && cz > -3.4) {
            zone = 'counter'
        } else if (cx < -3.6 && cz > 2.8) {
            zone = 'sofa'
        } else if (cx > 3.6 && cz > 2.8) {
            zone = 'turntable'
        }
        if (zone !== this.nearbyZone) {
            this.nearbyZone = zone
            this.onNearbyZoneChange(zone)
        }

        this.raycaster.setFromCamera(this.pointer, this.camera)
        const catHits = this.catHitGroup ? this.raycaster.intersectObject(this.catHitGroup, true) : []
        const tapeHits = catHits.length ? [] : this.raycaster.intersectObjects(this.tapeDisplays.map((d) => d.cassette), true)
        const rackHits = catHits.length || tapeHits.length ? [] : this.raycaster.intersectObjects(this.rackGroups, true)
        const zoneHits =
            catHits.length || tapeHits.length || rackHits.length
                ? []
                : this.raycaster.intersectObjects(this.interactiveZoneGroups, true)
        this.canvas.style.cursor =
            catHits.length > 0 || tapeHits.length > 0 || rackHits.length > 0 || zoneHits.length > 0
                ? 'pointer'
                : 'default'
    }

    _animate() {
        requestAnimationFrame(() => this._animate())

        const dt = Math.min(this.clock.getDelta(), 0.05)
        const elapsed = this.clock.elapsedTime
        const metrics = this.engine.getAudioMetrics()

        this._updateCharacter(dt, elapsed)
        this._updateCat(dt, elapsed, metrics)
        this._updateProximityAndTapes(elapsed, metrics)

        // Subtle shifting afternoon sunlight & sunbeam glow
        this.sunLight.position.x = 5.2 + Math.sin(elapsed * 0.08) * 1.4
        this.sunLight.intensity = 1.48 + Math.sin(elapsed * 0.15) * 0.12
        for (const shaft of this.sunShafts) {
            shaft.material.opacity = 0.075 + Math.sin(elapsed * 0.25) * 0.02
        }

        // Gentle breeze on houseplants & hanging vines
        for (const p of this.swayingPlants) {
            p.mesh.rotation.z = Math.sin(elapsed * 1.15 + p.phase) * p.amp
            p.mesh.rotation.x = Math.cos(elapsed * 0.9 + p.phase) * (p.amp * 0.65)
        }

        // Drifting afternoon dust motes
        if (this.dustMotes) {
            this.dustMotes.rotation.y += dt * 0.015
            this.dustMotes.position.y = Math.sin(elapsed * 0.35) * 0.12
        }

        const activeColor = this.engine.activeTape?.labelBg || '#ffdfad'
        this.headphoneGlowMat.color.set(activeColor)
        this.counterLight.color.set(activeColor)
        this.counterLight.intensity = 8.5 + metrics.bass * 10

        const speedMult = this.engine.tapeMood === 'slowed' ? 0.65 : this.engine.tapeMood === 'fast' ? 1.65 : 1.0
        if (this.engine.isPlaying) {
            for (const reel of this.counterReels) reel.rotation.z -= dt * 3.5 * speedMult
        }

        this.turntableSpinBoost = Math.max(0, this.turntableSpinBoost - dt * 0.45)
        const isVinylSpinning = Boolean(this.engine.isPlaying || this.turntableSpinBoost > 0.01)
        if (this.merchVinyl && isVinylSpinning) {
            this.merchVinyl.rotation.y -= dt * (1.8 + this.turntableSpinBoost * 10.5)
        }
        if (this.turntableArm) {
            const targetArmYaw = isVinylSpinning ? 0.26 : -0.16
            this.turntableArm.rotation.y = THREE.MathUtils.lerp(this.turntableArm.rotation.y, targetArmYaw, dt * 6)
        }

        if (this.counterBeaconRing && this.counterBeaconRing.visible) {
            const pulse = 1 + Math.sin(elapsed * 5) * 0.14
            this.counterBeaconRing.scale.set(pulse, pulse, 1)
            this.counterBeaconRing.material.opacity = 0.5 + Math.sin(elapsed * 5) * 0.35
        }

        const bins = metrics.bins
        for (let i = 0; i < this.counterBars.length; i++) {
            const bar = this.counterBars[i]
            const raw = bins[i * 3] ? bins[i * 3] / 255 : 0
            const idle = 0.12 + Math.sin(elapsed * 2 + i * 0.4) * 0.04
            bar.scale.y = THREE.MathUtils.lerp(bar.scale.y, Math.max(0.08, idle + raw * 1.45), 0.28)
            bar.material.emissiveIntensity = 0.28 + raw * 0.9
        }

        if (this.walkMarker.visible) {
            const s = 1 + Math.sin(elapsed * 6) * 0.15
            this.walkMarker.scale.set(s, s, 1)
        }

        this.controls.update()
        this.renderer.render(this.scene, this.camera)
    }
}
