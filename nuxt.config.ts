// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: "2025-01-16",
  css: ["~/assets/css/main.css"],
  devtools: { enabled: true },
  // The app runs in the browser only: drafts are kept in the browser's storage.
  ssr: false,
  // There is no start page: the app opens on the upload step.
  routeRules: {
    "/": { redirect: "/import" },
  },

  // Each one can be set with the environment variable in brackets.
  runtimeConfig: {
    // Server only: where this app's server finds the DMP Bridge API (NUXT_DMPBRIDGE_API).
    dmpbridgeApi: "http://localhost:8000",
    // Other sites whose pages may send uploads here, comma-separated, e.g. the Vercel site
    // (NUXT_CORS_ORIGINS). Empty: only this site's own pages.
    corsOrigins: "",
    public: {
      // Where the browser sends a PDF: the copy of this app next to the DMP Bridge API, as DMP Chef
      // does with dev.dmpchef.org. NUXT_PUBLIC_EXTRACTION_SITE overrides it; empty means this
      // same site, e.g. for local work against an API on localhost.
      extractionSite: "https://dmpbridge.dmpchef.org",
    },
  },

  modules: ["@nuxt/ui", "@nuxt/eslint"],
  // UI fonts are self-hosted by Nuxt Fonts (bundled with Nuxt UI).
  fonts: {
    families: [
      {
        name: "Instrument Sans",
        provider: "google",
        weights: [400, 500, 600, 700],
      },
      { name: "IBM Plex Mono", provider: "google", weights: [400, 500] },
    ],
  },
  icon: {
    serverBundle: { collections: ["lucide"] },
  },
  eslint: {},
});
