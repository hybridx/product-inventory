// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-06-30',
  devtools: { enabled: true },
  
  modules: [
    '@nuxt/ui',
    '@pinia/nuxt',
    '@vueuse/nuxt',
    '@nuxt/eslint'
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

  // TypeScript configuration - simplified to avoid conflicts
  typescript: {
    strict: false,
    typeCheck: false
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
  }
})