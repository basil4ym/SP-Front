import express from 'express'
import { createServer as createViteServer } from 'vite'
import { fileURLToPath } from 'url'
import path from 'path'
import fs from 'fs'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const PORT = process.env.PORT || 3000
const isProd = process.env.NODE_ENV === 'production'

async function createServer() {
  const app = express()
  app.use(express.json())

  if (isProd) {
    // Serve built static files
    const distPath = path.join(__dirname, 'dist')
    app.use(express.static(distPath))
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'))
    })
  } else {
    // In dev mode, let Vite handle everything via its own server
    // This server is just a placeholder; use `npm run dev` which runs both
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    })
    app.use(vite.middlewares)
  }

  app.listen(PORT, () => {
    console.log(`\n  CHE Air Quality Monitor`)
    console.log(`  Server running on http://localhost:${PORT}`)
    console.log(`  Mode: ${isProd ? 'production' : 'development'}\n`)
  })
}

createServer().catch(console.error)
