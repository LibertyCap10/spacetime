import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';
import { SvelteKitPWA } from '@vite-pwa/sveltekit';

export default defineConfig(({ mode }) => {
  const isDev = mode === 'development';

  return {
    plugins: [
      sveltekit(),
      SvelteKitPWA({
        // In dev: don't run generateSW (which triggers those default globs).
        // In prod build: do normal generateSW.
        strategies: isDev ? 'injectManifest' : 'generateSW',

        // Needed for injectManifest strategy:
        srcDir: 'src',
        filename: 'sw.ts',

        registerType: 'autoUpdate',
        includeAssets: ['favicon.png', 'robots.txt'],
        manifest: {
          name: 'SpaceTime (Superhot Clone)',
          short_name: 'SpaceTime',
          description: 'A Superhot-inspired time-moves-when-you-move shooter.',
          theme_color: '#000000',
          background_color: '#000000',
          display: 'standalone',
          orientation: 'landscape',
          start_url: '/',
          icons: [
            { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
            { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' }
          ]
        },

        // Dev SW enabled, but without Workbox globbing noise.
        devOptions: {
          enabled: true,
          type: 'module'
        },

        // Only apply Workbox precache rules in production builds
        ...(isDev
          ? {}
          : {
              workbox: {
                globPatterns: ['**/*.{js,css,html,ico,png,svg,webp,woff2,json,wasm}'],
                navigateFallback: '/'
              }
            })
      })
    ],
    build: { target: 'es2022' }
  };
});
