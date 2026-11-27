/**
 * Music Catalog & Spotify Web API (PKCE OAuth) service for SIDE-A Hi-Fi Tape Shop.
 */

const STORAGE_KEYS = {
    CLIENT_ID: 'sidea_spotify_client_id',
    TOKEN: 'sidea_spotify_access_token',
    EXPIRES_AT: 'sidea_spotify_expires_at',
    VERIFIER: 'sidea_spotify_code_verifier'
}

export const TAPE_PALETTES = [
    { shell: '#2b323a', bg: '#f2d5b5', accent: '#b99c8b' }, // Dusk Slate & Peach Cream
    { shell: '#485463', bg: '#b99c8b', accent: '#f2d5b5' }, // Twilight Blue & Warm Taupe
    { shell: '#363f4a', bg: '#d9bfa9', accent: '#7a828c' }, // Smoked Slate & Sand
    { shell: '#574a44', bg: '#e5c6a8', accent: '#485463' }, // Warm Taupe & Cream
    { shell: '#2b323a', bg: '#9ba3ad', accent: '#f2d5b5' }, // Charcoal & Misty Pewter
    { shell: '#485463', bg: '#e8ceb2', accent: '#b99c8b' }, // Slate Blue & Peach
    { shell: '#63534b', bg: '#c7aa99', accent: '#f2d5b5' }, // Deep Taupe & Linen
    { shell: '#3b4552', bg: '#f2d5b5', accent: '#7a828c' }  // Evening Slate & Cream
]

export const DEFAULT_TAPES = [
    {
        id: 'spotify-1xq74PUlPNaqfJtHqJ3ckx',
        spotifyId: '1xq74PUlPNaqfJtHqJ3ckx',
        spotifyUrl: 'https://open.spotify.com/track/1xq74PUlPNaqfJtHqJ3ckx',
        synthIndex: 0,
        title: 'KARMA (ท่องไว้ในใจ)',
        artist: 'JEFFY',
        genre: '3:12 · Spotify',
        bpm: 96,
        shellColor: TAPE_PALETTES[0].shell,
        labelBg: TAPE_PALETTES[0].bg,
        labelAccent: TAPE_PALETTES[0].accent,
        source: 'spotify',
        description: 'KARMA (ท่องไว้ในใจ) — JEFFY (3:12)'
    },
    {
        id: 'spotify-1waM1iX8oDT7PnR5Abr5IZ',
        spotifyId: '1waM1iX8oDT7PnR5Abr5IZ',
        spotifyUrl: 'https://open.spotify.com/track/1waM1iX8oDT7PnR5Abr5IZ',
        synthIndex: 1,
        title: 'BABY GIRL',
        artist: 'PROXIE, GALCHANIE',
        genre: '2:36 · Spotify',
        bpm: 112,
        shellColor: TAPE_PALETTES[1].shell,
        labelBg: TAPE_PALETTES[1].bg,
        labelAccent: TAPE_PALETTES[1].accent,
        source: 'spotify',
        description: 'BABY GIRL — PROXIE, GALCHANIE (2:36)'
    },
    {
        id: 'spotify-3zCrc9WkNIDZZYzc5E2qzH',
        spotifyId: '3zCrc9WkNIDZZYzc5E2qzH',
        spotifyUrl: 'https://open.spotify.com/track/3zCrc9WkNIDZZYzc5E2qzH',
        synthIndex: 2,
        title: 'ขออีก',
        artist: 'TIMETHAI, JAOKHUN',
        genre: '3:13 · Spotify',
        bpm: 100,
        shellColor: TAPE_PALETTES[2].shell,
        labelBg: TAPE_PALETTES[2].bg,
        labelAccent: TAPE_PALETTES[2].accent,
        source: 'spotify',
        description: 'ขออีก — TIMETHAI, JAOKHUN (3:13)'
    },
    {
        id: 'spotify-3H1mjWpfQRIvIgP6ogYLkW',
        spotifyId: '3H1mjWpfQRIvIgP6ogYLkW',
        spotifyUrl: 'https://open.spotify.com/track/3H1mjWpfQRIvIgP6ogYLkW',
        synthIndex: 3,
        title: 'แค่เธอแค่เธอ',
        artist: 'YOUNGOHM, KT KRATAE',
        genre: '3:34 · Spotify',
        bpm: 106,
        shellColor: TAPE_PALETTES[3].shell,
        labelBg: TAPE_PALETTES[3].bg,
        labelAccent: TAPE_PALETTES[3].accent,
        source: 'spotify',
        description: 'แค่เธอแค่เธอ — YOUNGOHM, KT KRATAE (3:34)'
    },
    {
        id: 'spotify-5RQdNyuZMWfmZKIBJrpP7Q',
        spotifyId: '5RQdNyuZMWfmZKIBJrpP7Q',
        spotifyUrl: 'https://open.spotify.com/track/5RQdNyuZMWfmZKIBJrpP7Q',
        synthIndex: 4,
        title: 'ชั่ว (SURE)',
        artist: '2ECTASY, JEFFY, KAKAGOESBACKHOME',
        genre: '3:20 · Spotify',
        bpm: 94,
        shellColor: TAPE_PALETTES[4].shell,
        labelBg: TAPE_PALETTES[4].bg,
        labelAccent: TAPE_PALETTES[4].accent,
        source: 'spotify',
        description: 'ชั่ว (SURE) — 2ECTASY, JEFFY, KAKAGOESBACKHOME (3:20)'
    },
    {
        id: 'spotify-30T1Q5lsYzCEKzifUWwFWM',
        spotifyId: '30T1Q5lsYzCEKzifUWwFWM',
        spotifyUrl: 'https://open.spotify.com/track/30T1Q5lsYzCEKzifUWwFWM',
        synthIndex: 5,
        title: '체포하겠어',
        artist: 'ILLIT',
        genre: '3:02 · Spotify',
        bpm: 120,
        shellColor: TAPE_PALETTES[5].shell,
        labelBg: TAPE_PALETTES[5].bg,
        labelAccent: TAPE_PALETTES[5].accent,
        source: 'spotify',
        description: '체포하겠어 — ILLIT (3:02)'
    },
    {
        id: 'spotify-2plKhQZfGhdvzrykBSHyNK',
        spotifyId: '2plKhQZfGhdvzrykBSHyNK',
        spotifyUrl: 'https://open.spotify.com/track/2plKhQZfGhdvzrykBSHyNK',
        synthIndex: 6,
        title: 'ฮ็อบ (HOB)',
        artist: 'PROXIE',
        genre: '3:18 · Spotify',
        bpm: 116,
        shellColor: TAPE_PALETTES[6].shell,
        labelBg: TAPE_PALETTES[6].bg,
        labelAccent: TAPE_PALETTES[6].accent,
        source: 'spotify',
        description: 'ฮ็อบ (HOB) — PROXIE (3:18)'
    },
    {
        id: 'spotify-4YmsnZcxHEGEqHB3K0vdt0',
        spotifyId: '4YmsnZcxHEGEqHB3K0vdt0',
        spotifyUrl: 'https://open.spotify.com/track/4YmsnZcxHEGEqHB3K0vdt0',
        synthIndex: 7,
        title: "DON'T KILL THE PARTY",
        artist: 'TY DOLLA $IGN, QUAVO, JUICY J',
        genre: '2:12 · Spotify',
        bpm: 108,
        shellColor: TAPE_PALETTES[7].shell,
        labelBg: TAPE_PALETTES[7].bg,
        labelAccent: TAPE_PALETTES[7].accent,
        source: 'spotify',
        description: "DON'T KILL THE PARTY (FEAT. QUAVO & JUICY J) — TY DOLLA $IGN (2:12)"
    },
    {
        id: 'spotify-2lMjUocDPV0OP596Hnp8Tj',
        spotifyId: '2lMjUocDPV0OP596Hnp8Tj',
        spotifyUrl: 'https://open.spotify.com/track/2lMjUocDPV0OP596Hnp8Tj',
        synthIndex: 8,
        title: 'รักกันมาตั้งนาน(RGMTN)',
        artist: 'JEFFY',
        genre: '2:39 · Spotify',
        bpm: 98,
        shellColor: TAPE_PALETTES[0].shell,
        labelBg: TAPE_PALETTES[1].bg,
        labelAccent: TAPE_PALETTES[0].accent,
        source: 'spotify',
        description: 'รักกันมาตั้งนาน(RGMTN) — JEFFY (2:39)'
    },
    {
        id: 'spotify-3b8Ft7BzZj4yPnBU4IDhHX',
        spotifyId: '3b8Ft7BzZj4yPnBU4IDhHX',
        spotifyUrl: 'https://open.spotify.com/track/3b8Ft7BzZj4yPnBU4IDhHX',
        synthIndex: 9,
        title: 'AFTERTASTE',
        artist: 'DEAN, ANDERSON .PAAK',
        genre: '3:04 · Spotify',
        bpm: 104,
        shellColor: TAPE_PALETTES[2].shell,
        labelBg: TAPE_PALETTES[0].bg,
        labelAccent: TAPE_PALETTES[2].accent,
        source: 'spotify',
        description: 'AFTERTASTE (K-POPS!) — DEAN, ANDERSON .PAAK (3:04)'
    },
    {
        id: 'spotify-3Qr2inb2zxn8tfc1ewVA9D',
        spotifyId: '3Qr2inb2zxn8tfc1ewVA9D',
        spotifyUrl: 'https://open.spotify.com/track/3Qr2inb2zxn8tfc1ewVA9D',
        synthIndex: 10,
        title: 'งอน (TOUCHY)',
        artist: 'PLUSONE, TANGBADVOICE',
        genre: '3:16 · Spotify',
        bpm: 96,
        shellColor: TAPE_PALETTES[3].shell,
        labelBg: TAPE_PALETTES[3].bg,
        labelAccent: TAPE_PALETTES[0].accent,
        source: 'spotify',
        description: 'งอน (TOUCHY) (FEAT.TANGBADVOICE) — PLUSONE, TANGBADVOICE (3:16)'
    },
    {
        id: 'spotify-3uwKmTVN6om4NaEZQo9sbw',
        spotifyId: '3uwKmTVN6om4NaEZQo9sbw',
        spotifyUrl: 'https://open.spotify.com/track/3uwKmTVN6om4NaEZQo9sbw',
        synthIndex: 11,
        title: '2 PHONES',
        artist: 'JEFFY',
        genre: '3:07 · Spotify',
        bpm: 102,
        shellColor: TAPE_PALETTES[6].shell,
        labelBg: TAPE_PALETTES[6].bg,
        labelAccent: TAPE_PALETTES[0].accent,
        source: 'spotify',
        description: '2 PHONES — JEFFY (3:07)'
    },
    {
        id: 'spotify-2wEpL7xstMJvODe44LxvXe',
        spotifyId: '2wEpL7xstMJvODe44LxvXe',
        spotifyUrl: 'https://open.spotify.com/track/2wEpL7xstMJvODe44LxvXe',
        synthIndex: 1,
        title: 'ห้ามขยับจับนะ (FREEZE)',
        artist: 'PERSES',
        genre: '3:13 · Spotify',
        bpm: 118,
        shellColor: TAPE_PALETTES[5].shell,
        labelBg: TAPE_PALETTES[5].bg,
        labelAccent: TAPE_PALETTES[0].accent,
        source: 'spotify',
        description: 'ห้ามขยับจับนะ (FREEZE) — PERSES (3:13)'
    },
    {
        id: 'spotify-5Wklp0ms1Ta75xuu1LF9MZ',
        spotifyId: '5Wklp0ms1Ta75xuu1LF9MZ',
        spotifyUrl: 'https://open.spotify.com/track/5Wklp0ms1Ta75xuu1LF9MZ',
        synthIndex: 4,
        title: 'ก็พัก (ENOUGH.)',
        artist: 'KAKAGOESBACKHOME',
        genre: '2:40 · Spotify',
        bpm: 90,
        shellColor: TAPE_PALETTES[4].shell,
        labelBg: TAPE_PALETTES[4].bg,
        labelAccent: TAPE_PALETTES[0].accent,
        source: 'spotify',
        description: 'ก็พัก (ENOUGH.) — KAKAGOESBACKHOME (2:40)'
    },
    {
        id: 'spotify-77uAqjyh3R6haTQMvhT1o6',
        spotifyId: '77uAqjyh3R6haTQMvhT1o6',
        spotifyUrl: 'https://open.spotify.com/track/77uAqjyh3R6haTQMvhT1o6',
        synthIndex: 5,
        title: 'WATCH ME',
        artist: 'K/DA, MIMI WEBB, SOPHIE POWERS',
        genre: '3:02 · Spotify',
        bpm: 124,
        shellColor: TAPE_PALETTES[7].shell,
        labelBg: TAPE_PALETTES[7].bg,
        labelAccent: TAPE_PALETTES[2].accent,
        source: 'spotify',
        description: 'WATCH ME — K/DA, LEAGUE OF LEGENDS, MIMI WEBB, SOPHIE POWERS (3:02)'
    },
    {
        id: 'spotify-6vn8nzgxByxZDKLmIKYAkn',
        spotifyId: '6vn8nzgxByxZDKLmIKYAkn',
        spotifyUrl: 'https://open.spotify.com/track/6vn8nzgxByxZDKLmIKYAkn',
        synthIndex: 6,
        title: 'ที่คั่นหนังสือ(SOMETIMES)',
        artist: 'BOWKYLION, NONT TANONT',
        genre: 'Spotify Track',
        bpm: 92,
        shellColor: TAPE_PALETTES[1].shell,
        labelBg: TAPE_PALETTES[2].bg,
        labelAccent: TAPE_PALETTES[1].accent,
        source: 'spotify',
        description: 'ที่คั่นหนังสือ(SOMETIMES) — BOWKYLION, NONT TANONT'
    }
]

function randomString(length = 64) {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
    const values = crypto.getRandomValues(new Uint8Array(length))
    return Array.from(values, (x) => chars[x % chars.length]).join('')
}

async function sha256(plain) {
    const encoder = new TextEncoder()
    const data = encoder.encode(plain)
    return crypto.subtle.digest('SHA-256', data)
}

function base64UrlEncode(buffer) {
    return btoa(String.fromCharCode(...new Uint8Array(buffer)))
        .replace(/=/g, '')
        .replace(/\+/g, '-')
        .replace(/\//g, '_')
}

export class SpotifyCatalogService {
    constructor() {
        this.clientId = localStorage.getItem(STORAGE_KEYS.CLIENT_ID) || ''
        this.accessToken = sessionStorage.getItem(STORAGE_KEYS.TOKEN) || ''
        this.expiresAt = Number(sessionStorage.getItem(STORAGE_KEYS.EXPIRES_AT) || 0)
    }

    getRedirectUri() {
        return `${window.location.origin}${window.location.pathname}`
    }

    isSpotifyConnected() {
        return Boolean(this.accessToken && Date.now() < this.expiresAt - 10_000)
    }

    disconnectSpotify() {
        this.accessToken = ''
        this.expiresAt = 0
        sessionStorage.removeItem(STORAGE_KEYS.TOKEN)
        sessionStorage.removeItem(STORAGE_KEYS.EXPIRES_AT)
        sessionStorage.removeItem(STORAGE_KEYS.VERIFIER)
    }

    async startSpotifyLogin(clientId) {
        const cleanId = clientId.trim()
        if (!cleanId) throw new Error('Please enter a Spotify Client ID.')

        this.clientId = cleanId
        localStorage.setItem(STORAGE_KEYS.CLIENT_ID, cleanId)

        const verifier = randomString(64)
        sessionStorage.setItem(STORAGE_KEYS.VERIFIER, verifier)

        const hashed = await sha256(verifier)
        const challenge = base64UrlEncode(hashed)

        const params = new URLSearchParams({
            response_type: 'code',
            client_id: cleanId,
            scope: 'user-read-private',
            code_challenge_method: 'S256',
            code_challenge: challenge,
            redirect_uri: this.getRedirectUri()
        })

        window.location.href = `https://accounts.spotify.com/authorize?${params.toString()}`
    }

    async handleAuthCallbackIfPresent() {
        const url = new URL(window.location.href)
        const code = url.searchParams.get('code')
        if (!code) return false

        const verifier = sessionStorage.getItem(STORAGE_KEYS.VERIFIER)
        const clientId = localStorage.getItem(STORAGE_KEYS.CLIENT_ID)
        if (!verifier || !clientId) return false

        const body = new URLSearchParams({
            client_id: clientId,
            grant_type: 'authorization_code',
            code,
            redirect_uri: this.getRedirectUri(),
            code_verifier: verifier
        })

        const res = await fetch('https://accounts.spotify.com/api/token', {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body
        })

        if (!res.ok) {
            throw new Error('Spotify token exchange failed. Check your Redirect URI in Spotify Dashboard.')
        }

        const data = await res.json()
        this.accessToken = data.access_token
        this.expiresAt = Date.now() + data.expires_in * 1000
        sessionStorage.setItem(STORAGE_KEYS.TOKEN, this.accessToken)
        sessionStorage.setItem(STORAGE_KEYS.EXPIRES_AT, String(this.expiresAt))

        url.searchParams.delete('code')
        url.searchParams.delete('state')
        window.history.replaceState({}, document.title, url.toString())
        return true
    }

    async searchSpotifyTracks(query = 'synthwave') {
        if (!this.isSpotifyConnected()) {
            throw new Error('Not connected to Spotify.')
        }

        const q = encodeURIComponent(query.trim() || 'synthwave')
        const res = await fetch(`https://api.spotify.com/v1/search?q=${q}&type=track&limit=10`, {
            headers: { Authorization: `Bearer ${this.accessToken}` }
        })

        if (res.status === 401) {
            this.disconnectSpotify()
            throw new Error('Spotify session expired. Please reconnect.')
        }
        if (!res.ok) {
            throw new Error(`Spotify API error (${res.status})`)
        }

        const data = await res.json()
        const tracks = data.tracks?.items || []
        if (!tracks.length) {
            throw new Error('No Spotify tracks found for that search.')
        }

        return tracks.map((track, idx) => {
            const palette = TAPE_PALETTES[idx % TAPE_PALETTES.length]
            const albumImg = track.album?.images?.[1]?.url || track.album?.images?.[0]?.url || ''
            const artists = track.artists?.map((a) => a.name).join(', ') || 'Unknown Artist'
            return {
                id: `spotify-${track.id}`,
                spotifyId: track.id,
                spotifyUrl: track.external_urls?.spotify || `https://open.spotify.com/track/${track.id}`,
                previewUrl: track.preview_url || '',
                coverUrl: albumImg,
                synthIndex: idx % 8,
                title: track.name,
                artist: artists,
                genre: track.album?.name || 'Spotify Release',
                bpm: 110,
                shellColor: palette.shell,
                labelBg: palette.bg,
                labelAccent: palette.accent,
                source: 'spotify',
                description: track.preview_url
                    ? 'Spotify API track with live audio preview & cover art.'
                    : 'Spotify API track — plays via embedded Spotify player.'
            }
        })
    }

    async searchPublicCatalog(query = 'daft punk') {
        const cleanQuery = query.trim() || 'synthwave'
        const q = encodeURIComponent(cleanQuery)
        let data = null

        // 1. Try Vite dev proxy first (avoids browser CORS issues with iTunes Search API)
        try {
            const proxyRes = await fetch(`/api/catalog-search?q=${q}`)
            if (proxyRes.ok) {
                data = await proxyRes.json()
            }
        } catch {
            // Proxy unavailable (e.g. static dist build)
        }

        // 2. Fallback to direct iTunes Search API
        if (!data) {
            try {
                const directRes = await fetch(
                    `https://itunes.apple.com/search?term=${q}&media=music&entity=song&limit=12`
                )
                if (directRes.ok) {
                    data = await directRes.json()
                }
            } catch {
                // Network/CORS blocked
            }
        }

        const items = (data?.results || []).filter((item) => item.previewUrl)
        if (items.length) {
            return items.slice(0, 12).map((item, idx) => {
                const palette = TAPE_PALETTES[idx % TAPE_PALETTES.length]
                const cover = (item.artworkUrl100 || '').replace('100x100', '300x300')
                return {
                    id: `catalog-${item.trackId}`,
                    previewUrl: item.previewUrl,
                    coverUrl: cover,
                    synthIndex: idx % 8,
                    title: item.trackName,
                    artist: item.artistName,
                    genre: item.primaryGenreName || 'Preview Tape',
                    bpm: 108,
                    shellColor: palette.shell,
                    labelBg: palette.bg,
                    labelAccent: palette.accent,
                    source: 'preview',
                    description: `30s real audio preview from ${item.collectionName || 'catalog'}.`
                }
            })
        }

        // 3. Offline / CORS fallback: search stocked default shop tracks by title, artist, or mood
        const needle = cleanQuery.toLowerCase()
        const localMatches = DEFAULT_TAPES.filter(
            (t) =>
                t.title.toLowerCase().includes(needle) ||
                t.artist.toLowerCase().includes(needle) ||
                t.genre.toLowerCase().includes(needle)
        )
        if (localMatches.length) {
            return localMatches
        }

        throw new Error(
            data
                ? `No playable tracks found for "${cleanQuery}".`
                : 'Catalog search could not reach Apple Music / iTunes (offline or blocked).'
        )
    }

    /**
     * Fetches real Spotify album cover art (thumbnail_url) for any tapes with a spotifyId.
     * Uses localStorage cache (24h TTL) + local Vite oEmbed proxy (with direct oEmbed fallback).
     */
    async hydrateSpotifyCovers(tapes, onUpdated) {
        const cacheKey = 'sidea_spotify_cover_cache_v1'
        const COVER_CACHE_TTL_MS = 24 * 60 * 60 * 1000
        const now = Date.now()
        let cache = {}
        let cacheDirty = false

        try {
            cache = JSON.parse(localStorage.getItem(cacheKey) || '{}')
        } catch {
            cache = {}
        }

        // Purge expired or legacy un-timestamped cache entries
        for (const [key, entry] of Object.entries(cache)) {
            const valid =
                entry &&
                typeof entry === 'object' &&
                typeof entry.url === 'string' &&
                typeof entry.ts === 'number' &&
                now - entry.ts < COVER_CACHE_TTL_MS
            if (!valid) {
                delete cache[key]
                cacheDirty = true
            }
        }

        let appliedFromCache = false
        for (const tape of tapes) {
            if (tape && tape.spotifyId && !tape.coverUrl && cache[tape.spotifyId]?.url) {
                tape.coverUrl = cache[tape.spotifyId].url
                appliedFromCache = true
            }
        }
        if (appliedFromCache && onUpdated) onUpdated()

        const pending = tapes.filter((t) => t && t.spotifyId && !t.coverUrl)
        if (!pending.length) {
            if (cacheDirty) {
                try {
                    localStorage.setItem(cacheKey, JSON.stringify(cache))
                } catch {
                    // Ignore storage quota errors
                }
            }
            return
        }

        await Promise.all(
            pending.map(async (tape) => {
                try {
                    let data = null
                    const localRes = await fetch(`/api/spotify-oembed?id=${encodeURIComponent(tape.spotifyId)}`)
                    if (localRes.ok) {
                        data = await localRes.json()
                    } else {
                        const directRes = await fetch(
                            `https://open.spotify.com/oembed?url=${encodeURIComponent(`https://open.spotify.com/track/${tape.spotifyId}`)}`
                        )
                        if (directRes.ok) data = await directRes.json()
                    }

                    if (data?.thumbnail_url) {
                        tape.coverUrl = data.thumbnail_url
                        cache[tape.spotifyId] = { url: data.thumbnail_url, ts: Date.now() }
                        cacheDirty = true
                    }
                } catch {
                    // Network/CORS unavailable — keep stylized cassette label fallback
                }
            })
        )

        if (cacheDirty) {
            try {
                localStorage.setItem(cacheKey, JSON.stringify(cache))
            } catch {
                // Ignore storage quota errors
            }
            if (onUpdated) onUpdated()
        }
    }
}
