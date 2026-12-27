import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.png'],
      manifest: {
        name: 'Oasis JEE Classes',
        short_name: 'Oasis',
        description: 'Premium Coaching for JEE Main & Advanced',
        theme_color: '#f37021',
        background_color: '#ffffff',
        display: 'standalone',
        orientation: 'portrait',
        scope: '/',
        start_url: '/',
        icons: [
          {
            src: 'pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png'
          },
          {
            src: 'pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png'
          },
          {
            src: 'pwa-maskable-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable'
          }
        ]
      },
      workbox: {
        // Web Push handlers (push + notificationclick) live in public/push-sw.js
        importScripts: ['push-sw.js'],
        // The 3D scene is decoration; fetch it only when it is shown
        globIgnores: ['**/AtomScene-*.js', '**/WaveScene-*.js', '**/ObjectScene-*.js', '**/runScene-*.js'],
        navigateFallbackDenylist: [/^\/(robots\.txt|sitemap\.xml)$/],
        // Dashboards are large; keep them precacheable for offline/PWA use
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024
      },
      devOptions: {
        enabled: true
      }
    })
  ],
})
