<template>
  <div class="min-h-screen bg-gray-50">
    <!-- Navigation -->
    <nav class="bg-white shadow-sm border-b border-gray-200">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex justify-between h-16">
          <div class="flex items-center">
            <!-- Logo -->
            <div class="flex-shrink-0">
              <NuxtLink to="/" class="flex items-center">
                <div class="h-8 w-8 bg-red-600 rounded-lg flex items-center justify-center">
                  <span class="text-white font-bold text-sm">PLM</span>
                </div>
                <span class="ml-2 text-lg font-semibold text-gray-900">
                  Product Lifecycle
                </span>
              </NuxtLink>
            </div>

            <!-- Main Navigation -->
            <div class="hidden md:ml-10 md:flex md:space-x-8">
              <NuxtLink to="/" class="nav-link">
                Timeline
              </NuxtLink>
              <NuxtLink to="/products" class="nav-link">
                Products
              </NuxtLink>
              <NuxtLink to="/roadmap" class="nav-link">
                Roadmap
              </NuxtLink>
              <NuxtLink to="/export" class="nav-link">
                Export
              </NuxtLink>
            </div>
          </div>

          <div class="flex items-center space-x-4">
            <!-- Search -->
            <div class="hidden md:block">
              <div class="relative">
                <input
                  type="text"
                  placeholder="Search products..."
                  class="block w-64 pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-red-500 focus:border-red-500 text-sm"
                />
                <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Icon name="heroicons:magnifying-glass" class="h-5 w-5 text-gray-400" />
                </div>
              </div>
            </div>

            <!-- User Menu -->
            <div class="relative">
              <UDropdown :items="userMenuItems">
                <UButton variant="ghost" class="flex items-center space-x-2">
                  <UAvatar size="sm" :alt="user?.name || 'User'" />
                  <span class="hidden md:block text-sm font-medium text-gray-700">
                    {{ user?.name || 'Guest' }}
                  </span>
                  <Icon name="heroicons:chevron-down" class="h-4 w-4 text-gray-400" />
                </UButton>
              </UDropdown>
            </div>
          </div>
        </div>
      </div>
    </nav>

    <!-- Main Content -->
    <main class="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
      <slot />
    </main>

    <!-- Footer -->
    <footer class="bg-white border-t border-gray-200 mt-auto">
      <div class="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        <div class="flex justify-between items-center">
          <div class="text-sm text-gray-500">
            © {{ new Date().getFullYear() }} Red Hat Product Lifecycle Management
          </div>
          <div class="flex space-x-6">
            <NuxtLink to="/admin" class="text-sm text-gray-500 hover:text-gray-700">
              Admin
            </NuxtLink>
            <a href="#" class="text-sm text-gray-500 hover:text-gray-700">
              Documentation
            </a>
            <a href="#" class="text-sm text-gray-500 hover:text-gray-700">
              Support
            </a>
          </div>
        </div>
      </div>
    </footer>
  </div>
</template>

<script setup lang="ts">
// User state (will be replaced with proper auth store)
const user = ref({
  name: 'John Doe',
  email: 'john.doe@redhat.com',
  role: 'viewer'
})

// User menu items
const userMenuItems = [
  [{
    label: 'Profile',
    icon: 'heroicons:user',
    click: () => navigateTo('/profile')
  }],
  [{
    label: 'Settings',
    icon: 'heroicons:cog-6-tooth',
    click: () => navigateTo('/settings')
  }],
  [{
    label: 'Sign out',
    icon: 'heroicons:arrow-right-on-rectangle',
    click: () => {
      // Handle logout
      console.log('Logging out...')
    }
  }]
]
</script> 