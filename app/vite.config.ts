import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { createHash } from 'node:crypto'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'
import { firstLoad } from './first.ts'
import { marked, safety } from './headers.ts'
import { publicPages } from './pages.ts'

// sound keeps its name when a recording is bettered, so saved clips are marked with this
function soundVersion() {
  const h = createHash('sha256')
  for (const d of ['ja', 'fx', 'hi']) {
    const at = new URL(`../content/audio/${d}/`, import.meta.url)
    for (const f of readdirSync(at).sort()) h.update(`${d}/${f}`).update(readFileSync(new URL(f, at)))
  }
  return h.digest('hex').slice(0, 8)
}

// shown before the learner asks for all of it
function megabytes(d: string) {
  const at = new URL(`../content/audio/${d}/`, import.meta.url)
  return Math.ceil(readdirSync(at).reduce((n, f) => n + statSync(new URL(f, at)).size, 0) / 1e6)
}

export default defineConfig({
  define: {
    __SOUND__: JSON.stringify(soundVersion()),
    __MB__: JSON.stringify({ ja: megabytes('ja'), hi: megabytes('hi') }),
    // the lines that have a Hindi recording, so no other is asked for
    __HINDI__: JSON.stringify(
      readdirSync(new URL('../content/audio/hi/', import.meta.url)).map((f) => f.replace('.mp3', '')),
    ),
  },
  plugins: [
    react(),
    tailwindcss(),
    firstLoad(),
    publicPages(),
    safety(),
    VitePWA({
      // the learner chooses when to update, never in the middle of a lesson
      registerType: 'prompt',
      injectRegister: false,
      includeManifestIcons: false,
      manifest: {
        name: 'Learn Japanese the easy way',
        short_name: 'Japanese',
        description: 'Short N5 lessons and reviews that work offline.',
        start_url: '/',
        display: 'standalone',
        theme_color: '#ffcf2b',
        background_color: '#fff8e6',
        icons: [
          { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: '/icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // the app and the whole course text, saved at install, so no update can leave a unit missing
        // effects are not listed: only the sound store can answer a request for part of a file
        globPatterns: ['**/*.{js,css,html,woff2,svg,png}', 'c/*.json'],
        navigateFallback: '/index.html',
        // the licence files are plain text, not a screen of the app
        navigateFallbackDenylist: [/^\/fonts\//],
        manifestTransforms: [marked(`${import.meta.dirname}/dist`)],
        clientsClaim: true,
        cleanupOutdatedCaches: true,
        runtimeCaching: [
          {
            urlPattern: /\/a\/.+\.mp3$/,
            handler: 'CacheFirst',
            options: {
              cacheName: 'sound',
              rangeRequests: true,
              // an unknown name answers with the app page, which must not be saved as sound
              cacheableResponse: { statuses: [200], headers: { 'content-type': 'audio/mpeg' } },
            },
          },
        ],
      },
    }),
  ],
  // first.ts holds the real limit, on what is sent. This warning counts the unpacked file
  build: { target: 'es2022', chunkSizeWarningLimit: 600 },
})
