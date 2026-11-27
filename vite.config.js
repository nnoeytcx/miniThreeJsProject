import { normalizePath } from 'vite'

export default {
    root: 'src/', // Sources files (typically where index.html is)
    publicDir: '../static/', // Path from "root" to static assets (files that are served as they are)
    server:
    {
        open: true,
        host: true // Open to local network and display URL
    },
    build:
    {
        outDir: '../dist', // Output in the dist/ folder
        emptyOutDir: true, // Empty the folder first
        sourcemap: true // Add sourcemap
    },
    plugins:
    [
        // Minimalist plugin to reload the page on file change in ./static/
        {
            name: 'reload-on-static-change',
            configureServer(server)
            {
                server.watcher.on('all', (event, file) =>
                {
                    if(normalizePath(file).startsWith(server.config.publicDir))
                        server.ws.send({ type: 'full-reload' })
                })
            }
        },
        {
            name: 'spotify-oembed-proxy',
            configureServer(server)
            {
                server.middlewares.use('/api/spotify-oembed', async (req, res) =>
                {
                    try
                    {
                        const urlObj = new URL(req.url, 'http://localhost')
                        const id = urlObj.searchParams.get('id')
                        if(!id || !/^[a-zA-Z0-9]+$/.test(id))
                        {
                            res.statusCode = 400
                            res.end(JSON.stringify({ error: 'Invalid track id' }))
                            return
                        }
                        const target = `https://open.spotify.com/oembed?url=https://open.spotify.com/track/${id}`
                        const upstream = await fetch(target)
                        const body = await upstream.text()
                        res.statusCode = upstream.status
                        res.setHeader('Content-Type', 'application/json')
                        res.end(body)
                    }
                    catch(err)
                    {
                        res.statusCode = 502
                        res.end(JSON.stringify({ error: err.message }))
                    }
                })

                server.middlewares.use('/api/catalog-search', async (req, res) =>
                {
                    try
                    {
                        const urlObj = new URL(req.url, 'http://localhost')
                        const q = (urlObj.searchParams.get('q') || '').trim()
                        if(!q)
                        {
                            res.statusCode = 400
                            res.end(JSON.stringify({ error: 'Missing query' }))
                            return
                        }
                        const target = `https://itunes.apple.com/search?term=${encodeURIComponent(q)}&media=music&entity=song&limit=12`
                        const upstream = await fetch(target)
                        const body = await upstream.text()
                        res.statusCode = upstream.status
                        res.setHeader('Content-Type', 'application/json')
                        res.end(body)
                    }
                    catch(err)
                    {
                        res.statusCode = 502
                        res.end(JSON.stringify({ error: err.message }))
                    }
                })
            }
        }
    ],
}