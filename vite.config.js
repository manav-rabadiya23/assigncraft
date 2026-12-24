import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig(({ mode }) => {
  const isProduction = mode === "production";

  return {
    plugins: [
      react(),
      tailwindcss(),
      isProduction &&
        VitePWA({
          registerType: "autoUpdate",
          includeAssets: ["favicon.ico", "assigncraft-logo.webp", "robots.txt"],
          manifest: {
            name: "AssignCraft",
            short_name: "AssignCraft",
            description: "Smart PDF, OCR & Word Assignment Tool",
            theme_color: "#4f46e5",
            background_color: "#ffffff",
            display: "standalone",
            orientation: "portrait-primary",
            scope: "/",
            start_url: "/",
            icons: [
              {
                src: "/icon-192.png",
                sizes: "192x192",
                type: "image/png",
                purpose: "any maskable",
              },
              {
                src: "/icon-512.png",
                sizes: "512x512",
                type: "image/png",
                purpose: "any maskable",
              },
            ],
          },
          workbox: {
            cacheId: "assigncraft-v2",
            globPatterns: ["**/*.{js,css,html,ico,png,svg,webp,woff,woff2}"],
            navigateFallback: "/index.html",
            // jsPDF only loads these for html() / SVG import, which AssignCraft never calls.
            // Leaving them out of the precache saves ~400 KB on a first visit.
            globIgnores: ["**/html2canvas*.js", "**/purify*.js", "**/index.es-*.js"],
            runtimeCaching: [
              {
                urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
                handler: "CacheFirst",
                options: {
                  cacheName: "google-fonts-cache",
                  expiration: {
                    maxEntries: 10,
                    maxAgeSeconds: 60 * 60 * 24 * 365,
                  },
                  cacheableResponse: {
                    statuses: [0, 200],
                  },
                },
              },
              {
                urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
                handler: "CacheFirst",
                options: {
                  cacheName: "google-fonts-webfonts",
                  expiration: {
                    maxEntries: 30,
                    maxAgeSeconds: 60 * 60 * 24 * 365,
                  },
                  cacheableResponse: {
                    statuses: [0, 200],
                  },
                },
              },
            ],
          },
        }),
    ],
  };
});
