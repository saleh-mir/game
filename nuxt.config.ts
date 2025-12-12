// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  nitro: {
    prerender: {
      autoSubfolderIndex: false
    }
  },
  compatibilityDate: '2025-07-15',
    devtools: { enabled: true },
    css: ['~/assets/css/main.css'],
    modules: [
      '@nuxt/eslint',
      '@nuxt/test-utils',
      '@nuxt/ui',
      '@pinia/nuxt',
      'pinia-plugin-persistedstate/nuxt',
      '@nuxthub/core-nightly'
    ]
  })