import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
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
        globPatterns: ['**/*.{js,css,html,woff2,svg,png}', 'c/index.json', 'a/fx/*.mp3'],
        navigateFallback: '/index.html',
        clientsClaim: true,
        cleanupOutdatedCaches: true,
        runtimeCaching: [
          {
            // a content file never changes: a new one gets a new name
            urlPattern: /\/c\/.+\.json$/,
            handler: 'CacheFirst',
            options: { cacheName: 'course' },
          },
          {
            // a better recording keeps its name, so the saved one is refreshed when online
            urlPattern: /\/a\/.+\.mp3$/,
            handler: 'StaleWhileRevalidate',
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
  build: { target: 'es2022' },
})
