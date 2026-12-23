import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

// base relativa: la app funciona en cualquier subcarpeta (GitHub Pages).
export default defineConfig({
  base: './',
  build: { outDir: 'docs', emptyOutDir: true, target: 'es2022', chunkSizeWarningLimit: 1500 },
  worker: { format: 'es' },
  optimizeDeps: { exclude: ['@sqlite.org/sqlite-wasm'] },
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon-192.png', 'icon-512.png', 'icon-maskable.png', 'apple-touch-icon.png'],
      workbox: {
        globPatterns: ['**/*.{js,css,html,wasm,png,svg,woff2}'],
        maximumFileSizeToCacheInBytes: 8 * 1024 * 1024,
        cleanupOutdatedCaches: true,
        navigateFallback: 'index.html',
      },
      manifest: {
        // sin «id»: «./» se resuelve contra la raíz del dominio (juanitoalagon.github.io/), que comparten todos los juegos.
        // Así cada uno se identifica por su propia dirección (/FutSim/).
        related_applications: [{ platform: 'webapp', url: 'https://juanitoalagon.github.io/FutSim/manifest.webmanifest' }],
        prefer_related_applications: false,
        name: 'FutSim',
        short_name: 'FutSim',
        description: 'Simulador y gestión de fútbol. Todo se guarda en tu dispositivo.',
        lang: 'es',
        start_url: '.',
        scope: '.',
        display: 'standalone',
        orientation: 'any',
        background_color: '#0b1310',
        theme_color: '#0b1310',
        categories: ['games', 'sports'],
        screenshots: [
          { src: 'captura-partido.jpg', sizes: '824x1830', type: 'image/jpeg', form_factor: 'narrow', label: 'Partido en directo' },
          { src: 'captura-pizarra.jpg', sizes: '824x1830', type: 'image/jpeg', form_factor: 'narrow', label: 'La pizarra' },
        ],
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
  test: { environment: 'node', testTimeout: 30_000, include: ['tests/**/*.test.ts'], exclude: ['tests/calib-run.test.ts', 'tests/zz_*.test.ts'] },
});
