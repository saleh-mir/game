// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  nitro: {
    preset: "cloudflare_module",
    cloudflare: {
      deployConfig: true,
      nodeCompat: true
    },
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
    ],
    colorMode: {
      preference: 'system',
      fallback: 'light',
      classSuffix: ''
    }
  })