<template>
  <div class="min-h-screen bg-gray-100">
    <div class="flex">
      <!-- Sidebar -->
      <div class="admin-sidebar">
        <div class="flex items-center justify-center h-16 px-4">
          <div class="flex items-center">
            <div class="h-8 w-8 bg-red-600 rounded-lg flex items-center justify-center">
              <span class="text-white font-bold text-sm">PLM</span>
            </div>
            <span class="ml-2 text-lg font-semibold text-white">
              Admin
            </span>
          </div>
        </div>

        <nav class="mt-8">
          <div class="px-4 space-y-2">
            <!-- Dashboard -->
            <NuxtLink to="/admin" class="admin-sidebar-link">
              <Icon name="heroicons:home" class="mr-3 h-5 w-5" />
              Dashboard
            </NuxtLink>

            <!-- Products -->
            <div class="space-y-1">
              <NuxtLink to="/admin/products" class="admin-sidebar-link">
                <Icon name="heroicons:cube" class="mr-3 h-5 w-5" />
                Products
              </NuxtLink>
              <NuxtLink to="/admin/products/create" class="admin-sidebar-link pl-11">
                <Icon name="heroicons:plus" class="mr-3 h-4 w-4" />
                Add Product
              </NuxtLink>
            </div>

            <!-- Versions & Phases -->
            <NuxtLink to="/admin/versions" class="admin-sidebar-link">
              <Icon name="heroicons:tag" class="mr-3 h-5 w-5" />
              Versions & Phases
            </NuxtLink>

            <!-- Groups & Suites -->
            <div class="space-y-1">
              <NuxtLink to="/admin/groups" class="admin-sidebar-link">
                <Icon name="heroicons:folder" class="mr-3 h-5 w-5" />
                Product Groups
              </NuxtLink>
              <NuxtLink to="/admin/suites" class="admin-sidebar-link">
                <Icon name="heroicons:squares-2x2" class="mr-3 h-5 w-5" />
                Product Suites
              </NuxtLink>
            </div>

            <!-- Users -->
            <div class="space-y-1">
              <NuxtLink to="/admin/users" class="admin-sidebar-link">
                <Icon name="heroicons:users" class="mr-3 h-5 w-5" />
                Users
              </NuxtLink>
              <NuxtLink to="/admin/users/create" class="admin-sidebar-link pl-11">
                <Icon name="heroicons:user-plus" class="mr-3 h-4 w-4" />
                Add User
              </NuxtLink>
            </div>

            <!-- Analytics -->
            <NuxtLink to="/admin/analytics" class="admin-sidebar-link">
              <Icon name="heroicons:chart-bar" class="mr-3 h-5 w-5" />
              Analytics
            </NuxtLink>

            <!-- Activity Log -->
            <NuxtLink to="/admin/activity" class="admin-sidebar-link">
              <Icon name="heroicons:clock" class="mr-3 h-5 w-5" />
              Activity Log
            </NuxtLink>

            <!-- Settings -->
            <NuxtLink to="/admin/settings" class="admin-sidebar-link">
              <Icon name="heroicons:cog-6-tooth" class="mr-3 h-5 w-5" />
              Settings
            </NuxtLink>
          </div>
        </nav>

        <!-- User info at bottom -->
        <div class="absolute bottom-0 w-64 p-4">
          <div class="flex items-center">
            <UAvatar size="sm" :alt="user?.name || 'Admin'" class="mr-2" />
            <div class="flex-1 min-w-0">
              <p class="text-sm font-medium text-white truncate">
                {{ user?.name || 'Administrator' }}
              </p>
              <p class="text-xs text-gray-300 truncate">
                {{ user?.role || 'admin' }}
              </p>
            </div>
            <UDropdown :items="adminUserMenuItems">
              <UButton variant="ghost" size="sm" icon="heroicons:ellipsis-vertical" />
            </UDropdown>
          </div>
        </div>
      </div>

      <!-- Main Content Area -->
      <div class="flex-1 flex flex-col overflow-hidden">
        <!-- Top Header -->
        <header class="bg-white shadow-sm border-b border-gray-200">
          <div class="flex items-center justify-between px-6 py-4">
            <div>
              <h1 class="text-2xl font-semibold text-gray-900">
                <slot name="header">Admin Dashboard</slot>
              </h1>
              <p class="text-sm text-gray-600 mt-1">
                <slot name="description">Manage your product lifecycle data</slot>
              </p>
            </div>
            
            <div class="flex items-center space-x-4">
              <!-- Quick Actions -->
              <UDropdown :items="quickActionItems">
                <UButton icon="heroicons:plus" variant="solid">
                  Quick Add
                </UButton>
              </UDropdown>

              <!-- View Main Site -->
              <UButton
                to="/"
                variant="outline"
                icon="heroicons:arrow-top-right-on-square"
              >
                View Site
              </UButton>
            </div>
          </div>
        </header>

        <!-- Page Content -->
        <main class="flex-1 overflow-auto bg-gray-50 p-6">
          <slot />
        </main>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
// Admin user state (will be replaced with proper auth store)
const user = ref({
  name: 'Admin User',
  email: 'admin@redhat.com',
  role: 'admin'
})

// Admin user menu items
const adminUserMenuItems = [
  [{
    label: 'Profile',
    icon: 'heroicons:user',
    click: () => navigateTo('/admin/profile')
  }],
  [{
    label: 'Sign out',
    icon: 'heroicons:arrow-right-on-rectangle',
    click: () => {
      // Handle logout
      console.log('Admin logging out...')
    }
  }]
]

// Quick action items
const quickActionItems = [
  [{
    label: 'Add Product',
    icon: 'heroicons:cube',
    click: () => navigateTo('/admin/products/create')
  }, {
    label: 'Add User',
    icon: 'heroicons:user-plus',
    click: () => navigateTo('/admin/users/create')
  }],
  [{
    label: 'Create Group',
    icon: 'heroicons:folder-plus',
    click: () => navigateTo('/admin/groups/create')
  }, {
    label: 'Create Suite',
    icon: 'heroicons:squares-plus-2x2',
    click: () => navigateTo('/admin/suites/create')
  }]
]
</script> 