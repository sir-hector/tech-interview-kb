import { fileURLToPath } from "node:url";

export default defineNuxtConfig({
  compatibilityDate: "2026-11-01",
  modules: ["@nuxt/ui", "@nuxtjs/mdc", "@vueuse/nuxt"],
  css: ["~/assets/css/main.css"],
  devtools: { enabled: false },
  mdc: {
    highlight: {
      theme: { default: "github-light", dark: "github-dark" },
      langs: ["js", "jsx", "ts", "tsx", "vue", "html", "css", "json", "bash", "sql", "yaml", "python", "http", "md"],
    },
  },
  runtimeConfig: {
    dbPath: fileURLToPath(new URL("./data/interview-prep.db", import.meta.url)),
    contentDir: fileURLToPath(new URL("./content", import.meta.url)),
    migrationsDir: fileURLToPath(new URL("./server/db/migrations", import.meta.url)),
  },
  // Local tool only; never reachable from the network. 3001 is taken by job-radar.
  devServer: { host: "127.0.0.1", port: 3002 },
});
