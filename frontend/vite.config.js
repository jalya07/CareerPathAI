import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['logo.png', 'icon-32.png', 'icon-180.png'],
      manifest: {
        name: 'CareerPath AI',
        short_name: 'CareerPath',
        description: 'AI career assistant: CV analysis, learning plan, internships and interview practice',
        lang: 'az',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        theme_color: '#0F0C1A',
        background_color: '#0F0C1A',
        icons: [
          { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
        ]
      },
      workbox: {
        // Кэшируем только файлы сайта; запросы к API всегда идут на сервер
        navigateFallback: '/index.html',
        navigateFallbackDenylist: [/^\/api/]
      }
    })
  ]
});