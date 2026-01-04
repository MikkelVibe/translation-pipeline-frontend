// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2024-12-01',
  devtools: { enabled: true },

  modules: [
    '@nuxtjs/tailwindcss',
    '@nuxtjs/google-fonts',
    '@vueuse/nuxt',
  ],

  css: ['~/assets/css/main.css'],

  googleFonts: {
    families: {
      Inter: [300, 400, 500, 600, 700],
    },
    display: 'swap',
    preload: true,
  },

  runtimeConfig: {
    public: {
      apiUrl: process.env.NUXT_PUBLIC_API_URL || 'http://translation-pipeline-backend.test/api',
    },
  },

  app: {
    head: {
      title: 'Translation Pipeline',
      meta: [
        { name: 'description', content: 'Translation pipeline management system' },
      ],
    },
  },

  typescript: {
    strict: true,
  },
})
