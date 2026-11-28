import adapter from '@sveltejs/adapter-static';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import { withPwa } from '@vite-pwa/sveltekit';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [
    tailwindcss(),
    withPwa(
      {
        adapter: adapter({ pages: 'build', assets: 'build', fallback: '404.html', precompress: true, strict: true }),
        paths: { base: '/icse-compass' },
        prerender: { entries: ['/', '/materials/', '/creators/', '/school-papers/', '/syllabus/', '/chapter-player/', '/privacy/'] },
        preprocess: vitePreprocess()
      },
      {
        registerType: 'prompt',
        includeAssets: ['robots.txt', 'sitemap.xml', 'llms.txt', 'favicon.svg', 'apple-touch-icon.png', 'data/catalogue-meta.json', 'data/chapters.json', 'data/creators.json', 'data/resources.json', 'data/subjects.json'],
        manifest: {
          name: 'ICSE Compass',
          short_name: 'ICSE Compass',
          description: 'An independent academic workspace for ICSE learners.',
          theme_color: '#0B111E',
          background_color: '#0B111E',
          display: 'standalone',
          scope: '/icse-compass/',
          start_url: '/icse-compass/',
          icons: [{ src: '/icse-compass/favicon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' }]
        },
        generateSW: {
          // Precache the complete static catalogue so an online first visit can be followed by offline use.
          globPatterns: ['client/**/*.{js,css,html,svg,png,webmanifest,ico,txt,xml}', 'prerendered/pages/**/*.html'],
          cleanupOutdatedCaches: true,
          runtimeCaching: [{
            urlPattern: new RegExp('^/icse-compass/data/.*[.]json$'),
            handler: 'NetworkFirst',
            options: {
              networkTimeoutSeconds: 3,
              cacheName: 'icse-compass-catalogue-v2',
              cacheableResponse: { statuses: [0, 200] },
              expiration: { maxEntries: 50, maxAgeSeconds: 604800 }
            }
          }]
        }
      }
    )
  ],
  test: { environment: 'node', include: ['src/**/*.test.ts'] }
});