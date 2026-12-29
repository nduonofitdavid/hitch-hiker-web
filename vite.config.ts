import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import {VitePWA} from "vite-plugin-pwa";
import babel from '@rolldown/plugin-babel'
import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  envPrefix: ['VITE_', 'vite_'],
  plugins: [
    react(),
    babel({ presets: [reactCompilerPreset()] }),
    tailwindcss(),
    VitePWA({
      registerType: "prompt", 
      strategies: "generateSW", 
      devOptions: {enabled: true},
      manifest: {
        name: "Hitch Hiker",
        short_name: "Hitch Hiker",
        description: "Hitch Hiker is a platform for navigating nigerian cities using public transportation.",
        start_url: '/dashboard',
        scope: '/',
        display: "standalone",
        theme_color: "#000000",
        background_color: "#000000",
        icons: [
          {src: "brand/pwa-64x64.png", sizes: "64x64", type: "image/png", purpose: "any"},
          {src: "brand/pwa-192x192.png", sizes: "192x192", type: "image/png", purpose: "any"},
          {src: "brand/pwa-512x512.png", sizes: "512x512", type: "image/png", purpose: "any"},
          {src: "brand/maskable_icon_x512.png", sizes: "512x512", type: "image/png", purpose: "maskable"},
        ]
      },
      
      workbox: {
        clientsClaim: true,
        globPatterns: ['**/*.{js,css,html,svg,png,ico,woff2}'],
        navigateFallbackDenylist: [/^\/api\//],
        runtimeCaching: [
          {
            urlPattern: ({ url }) => /^\/api\/v1\/(ye|places)\//.test(url.pathname),
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'lookup-data',
              cacheableResponse: { statuses: [200] },
              expiration: { maxEntries: 60, maxAgeSeconds: 60 * 60 * 24 * 7 },
            },
          },
          {
            urlPattern: ({ url }) => url.pathname.startsWith('/api/v1/user/'),
            handler: 'NetworkFirst',
            options: {
              cacheName: 'user-data',
              networkTimeoutSeconds: 4,
              cacheableResponse: { statuses: [200] },
              expiration: { maxEntries: 50, maxAgeSeconds: 60 * 60 * 24 * 7 },
           }
          }
        ]
      }
    }),
  ],
})
