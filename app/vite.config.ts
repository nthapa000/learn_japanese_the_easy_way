import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { createHash } from 'node:crypto'
import { readdirSync, readFileSync } from 'node:fs'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// sound keeps its name when a recording is bettered, so the store is named after the recordings
function soundName() {
  const h = createHash('sha256')
  for (const d of ['ja', 'fx', 'hi']) {
    const at = new URL(`../content/audio/${d}/`, import.meta.url)
    for (const f of readdirSync(at).sort()) h.update(`${d}/${f}`).update(readFileSync(new URL(f, at)))
  }
  return `sound-${h.digest('hex').slice(0, 8)}`
}
const SOUND = soundName()

export default defineConfig({
  define: { __SOUND__: JSON.stringify(SOUND) },
  plugins: [
    react(),
    tailwindcss(),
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
        // the app itself and the map of the course, saved at install
        // effects are not listed: only the sound store can answer a request for part of a file
        globPatterns: ['**/*.{js,css,html,woff2,svg,png}', 'c/index.json'],
        navigateFallback: '/index.html',
        clientsClaim: true,
        cleanupOutdatedCaches: true,
        runtimeCaching: [
          {
            // a content file never changes: a new one gets a new name
            urlPattern: /\/c\/.+\.json$/,
            handler: 'CacheFirst',
            options: {
              cacheName: 'course',
              // a missing file answers with the app page, which would be kept for good
              plugins: [
                {
                  cacheWillUpdate: async ({ response }) =>
                    response.ok && response.headers.get('content-type')?.startsWith('application/json')
                      ? response
                      : null,
                },
              ],
            },
          },
          {
            urlPattern: /\/a\/.+\.mp3$/,
            handler: 'CacheFirst',
            options: {
              cacheName: SOUND,
              rangeRequests: true,
              // an unknown name answers with the app page, which must not be saved as sound
              cacheableResponse: { statuses: [200], headers: { 'content-type': 'audio/mpeg' } },
            },
          },
        ],
      },
    }),
  ],
  build: { target: 'es2022' },
})
