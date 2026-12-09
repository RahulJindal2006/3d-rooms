import { readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// How many bytes each model file is. The page shows how far a room has loaded from these, because a server that
// sends the files compressed does not say how long they are.
function modelSizes() {
  const id = 'virtual:model-sizes'
  const root = join(import.meta.dirname, 'public', 'models')
  return {
    name: 'model-sizes',
    resolveId: (source) => (source === id ? '\0' + id : null),
    load(source) {
      if (source !== '\0' + id) return null
      const sizes = {}
      for (const room of readdirSync(root)) for (const file of readdirSync(join(root, room))) sizes[`${room}/${file}`] = statSync(join(root, room, file)).size
      return `export default ${JSON.stringify(sizes)}`
    },
  }
}

// A picture for when the page's address is shared has to be given with its whole address. Vercel says at build time
// where the site lives; built anywhere else, the address stays as written (from the site's own root).
function wholeAddress() {
  const host = process.env.VERCEL_PROJECT_PRODUCTION_URL
  return { name: 'whole-address', transformIndexHtml: (html) => html.replaceAll('%SITE%', host ? `https://${host}` : '') }
}

export default defineConfig({
  plugins: [react(), modelSizes(), wholeAddress()],
  // the 3D code (three.js) is one piece of a little under 900 kB, fetched apart from the page itself and after it
  build: { chunkSizeWarningLimit: 950 },
})
