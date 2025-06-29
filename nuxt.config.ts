// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  devtools: { enabled: true },
  
  modules: [
    '@nuxt/ui',
    '@pinia/nuxt',
    '@vueuse/nuxt',
    '@nuxt/eslint',
    '@nuxt/scripts'
  ],

  css: ['~/assets/css/main.css'],

  runtimeConfig: {
    // Private keys (only available on server-side)
    jwtSecret: process.env.JWT_SECRET || 'your-secret-key-change-in-production',
    dbPath: process.env.DB_PATH || './database.sqlite',
    
    // Public keys (exposed to client-side)
    public: {
      appName: 'Product Lifecycle Management',
      appVersion: '1.0.0',
      apiBase: '/api'
    }
  },

  // Server-side rendering configuration
  ssr: true,

  // TypeScript configuration
  typescript: {
    strict: true,
    typeCheck: true
  },

  // Nitro server configuration
  nitro: {
    experimental: {
      wasm: true
    }
  },

  // Build configuration
  build: {
    transpile: ['chart.js']
  },

  // Head configuration
  app: {
    head: {
      title: 'Product Lifecycle Management',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'description', content: 'Modern Product Lifecycle Management platform' }
      ],
      link: [
        { rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' }
      ]
    }
  },

  // UI configuration
  ui: {
    global: true,
    icons: ['heroicons']
  },

  // Development configuration
  devServer: {
    port: 3000
  },

  // Route rules for performance optimization
  routeRules: {
    // Admin pages require authentication
    '/admin/**': { prerender: false },
    // API routes
    '/api/**': { prerender: false },
    // Legacy API routes
    '/plccapi/**': { prerender: false },
    // Static pages can be pre-rendered
    '/': { prerender: true },
    '/about': { prerender: true }
  },

  // Experimental features
  experimental: {
    typedPages: true
  }
})