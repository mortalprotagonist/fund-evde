import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      // The app updates silently in the background; users get the new version on next launch.
      registerType: "autoUpdate",
      includeAssets: [
        "favicon.svg",
        "favicon-32x32.png",
        "apple-touch-icon.png",
        "logo.svg",
      ],
      manifest: {
        id: "/",
        name: "Fund Evde",
        short_name: "Fund Evde",
        description:
          "Personal finance tracker: expenses, income, budgets and who owes whom.",
        start_url: "/",
        scope: "/",
        display: "standalone",
        orientation: "portrait",
        theme_color: "#4f46e5",
        background_color: "#09090b",
        categories: ["finance", "productivity"],
        icons: [
          { src: "pwa-192x192.png", sizes: "192x192", type: "image/png", purpose: "any" },
          { src: "pwa-512x512.png", sizes: "512x512", type: "image/png", purpose: "any" },
          // Maskable icons must be separate files from "any" icons (a combined
          // "any maskable" purpose is discouraged and renders badly on Android).
          { src: "pwa-maskable-512x512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
        ],
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,ico,png,svg,woff2}"],
        cleanupOutdatedCaches: true,
        skipWaiting: true,
        clientsClaim: true,
        // SPA: serve the app shell for any navigation (deep links, offline launch).
        navigateFallback: "/index.html",
        navigateFallbackDenylist: [/^\/OneSignal/, /^\/api\//],
        // One service worker only: OneSignal push is loaded INTO this worker
        // (see serviceWorkerPath in src/lib/oneSignal.js) instead of registering
        // a second worker on the same scope, which used to make them fight.
        importScripts: ["https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.sw.js"],
        runtimeCaching: [
          {
            // Inter font CSS + files so the UI looks right offline.
            urlPattern: /^https:\/\/fonts\.(googleapis|gstatic)\.com\/.*/i,
            handler: "StaleWhileRevalidate",
            options: {
              cacheName: "google-fonts",
              expiration: { maxEntries: 20, maxAgeSeconds: 60 * 60 * 24 * 365 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
        // NOTE: Firestore data is NOT cached here. Firestore talks over
        // WebChannel streams, which a service worker can't cache. Offline data
        // comes from Firestore's own persistent cache (src/firebase/config.js).
      },
    }),
  ],
});
