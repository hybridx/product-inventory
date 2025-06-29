<template>
  <NuxtLayout name="admin">
    <template #header>Admin Dashboard</template>
    <template #description>Overview of your product lifecycle management system</template>

    <!-- Statistics Cards -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      <UCard>
        <div class="flex items-center">
          <div class="flex-shrink-0">
            <div class="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
              <Icon name="heroicons:cube" class="w-5 h-5 text-white" />
            </div>
          </div>
          <div class="ml-4">
            <p class="text-sm font-medium text-gray-600">Total Products</p>
            <p class="text-2xl font-semibold text-gray-900">{{ stats.totalProducts }}</p>
          </div>
        </div>
      </UCard>

      <UCard>
        <div class="flex items-center">
          <div class="flex-shrink-0">
            <div class="w-8 h-8 bg-green-500 rounded-lg flex items-center justify-center">
              <Icon name="heroicons:tag" class="w-5 h-5 text-white" />
            </div>
          </div>
          <div class="ml-4">
            <p class="text-sm font-medium text-gray-600">Active Versions</p>
            <p class="text-2xl font-semibold text-gray-900">{{ stats.activeVersions }}</p>
          </div>
        </div>
      </UCard>

      <UCard>
        <div class="flex items-center">
          <div class="flex-shrink-0">
            <div class="w-8 h-8 bg-purple-500 rounded-lg flex items-center justify-center">
              <Icon name="heroicons:users" class="w-5 h-5 text-white" />
            </div>
          </div>
          <div class="ml-4">
            <p class="text-sm font-medium text-gray-600">Total Users</p>
            <p class="text-2xl font-semibold text-gray-900">{{ stats.totalUsers }}</p>
          </div>
        </div>
      </UCard>

      <UCard>
        <div class="flex items-center">
          <div class="flex-shrink-0">
            <div class="w-8 h-8 bg-yellow-500 rounded-lg flex items-center justify-center">
              <Icon name="heroicons:exclamation-triangle" class="w-5 h-5 text-white" />
            </div>
          </div>
          <div class="ml-4">
            <p class="text-sm font-medium text-gray-600">Expiring Soon</p>
            <p class="text-2xl font-semibold text-gray-900">{{ stats.expiringSoon }}</p>
          </div>
        </div>
      </UCard>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
      <!-- Recent Activity -->
      <UCard>
        <template #header>
          <div class="flex items-center justify-between">
            <h3 class="text-lg font-medium text-gray-900">Recent Activity</h3>
            <UButton to="/admin/activity" variant="ghost" size="sm">
              View All
            </UButton>
          </div>
        </template>

        <div class="space-y-4">
          <div v-for="activity in recentActivities" :key="activity.id" class="flex items-start space-x-3">
            <UAvatar :alt="activity.user" size="sm" />
            <div class="flex-1 min-w-0">
              <p class="text-sm text-gray-900">
                <span class="font-medium">{{ activity.user }}</span>
                {{ activity.action }}
              </p>
              <p class="text-xs text-gray-500">{{ activity.timestamp }}</p>
            </div>
          </div>
        </div>
      </UCard>

      <!-- Product Status Overview -->
      <UCard>
        <template #header>
          <h3 class="text-lg font-medium text-gray-900">Product Status Overview</h3>
        </template>

        <div class="space-y-4">
          <div v-for="status in productStatuses" :key="status.name" class="flex items-center justify-between">
            <div class="flex items-center">
              <div :class="getStatusClass(status.name)" class="w-3 h-3 rounded-full mr-3"></div>
              <span class="text-sm font-medium text-gray-900">{{ status.label }}</span>
            </div>
            <span class="text-sm text-gray-600">{{ status.count }}</span>
          </div>
        </div>
      </UCard>

      <!-- Upcoming Milestones -->
      <UCard>
        <template #header>
          <div class="flex items-center justify-between">
            <h3 class="text-lg font-medium text-gray-900">Upcoming Milestones</h3>
            <UButton to="/admin/versions" variant="ghost" size="sm">
              View All
            </UButton>
          </div>
        </template>

        <div class="space-y-4">
          <div v-for="milestone in upcomingMilestones" :key="milestone.id" class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-gray-900">{{ milestone.product }}</p>
              <p class="text-xs text-gray-500">{{ milestone.version }} - {{ milestone.phase }}</p>
            </div>
            <div class="text-right">
              <p class="text-sm text-gray-900">{{ milestone.date }}</p>
              <p class="text-xs text-gray-500">{{ milestone.daysLeft }} days</p>
            </div>
          </div>
        </div>
      </UCard>

      <!-- Quick Actions -->
      <UCard>
        <template #header>
          <h3 class="text-lg font-medium text-gray-900">Quick Actions</h3>
        </template>

        <div class="grid grid-cols-2 gap-4">
          <UButton to="/admin/products/create" variant="outline" class="justify-center">
            <Icon name="heroicons:plus" class="w-4 h-4 mr-2" />
            Add Product
          </UButton>
          <UButton to="/admin/users/create" variant="outline" class="justify-center">
            <Icon name="heroicons:user-plus" class="w-4 h-4 mr-2" />
            Add User
          </UButton>
          <UButton to="/admin/groups/create" variant="outline" class="justify-center">
            <Icon name="heroicons:folder-plus" class="w-4 h-4 mr-2" />
            Create Group
          </UButton>
          <UButton to="/" variant="outline" class="justify-center">
            <Icon name="heroicons:eye" class="w-4 h-4 mr-2" />
            View Timeline
          </UButton>
        </div>
      </UCard>
    </div>
  </NuxtLayout>
</template>

<script setup lang="ts">
// Meta
useHead({
  title: 'Admin Dashboard - PLM'
})

// Sample data (will be replaced with API calls)
const stats = ref({
  totalProducts: 24,
  activeVersions: 86,
  totalUsers: 12,
  expiringSoon: 5
})

const recentActivities = ref([
  {
    id: 1,
    user: 'John Doe',
    action: 'created product "Red Hat Satellite 7.0"',
    timestamp: '2 minutes ago'
  },
  {
    id: 2,
    user: 'Jane Smith',
    action: 'updated lifecycle phase for RHEL 9.2',
    timestamp: '15 minutes ago'
  },
  {
    id: 3,
    user: 'Admin User',
    action: 'added new user "Mike Johnson"',
    timestamp: '1 hour ago'
  },
  {
    id: 4,
    user: 'Product Manager',
    action: 'exported product data to CSV',
    timestamp: '2 hours ago'
  }
])

const productStatuses = ref([
  { name: 'active', label: 'Active', count: 18 },
  { name: 'deprecated', label: 'Deprecated', count: 4 },
  { name: 'draft', label: 'Draft', count: 2 },
  { name: 'end_of_life', label: 'End of Life', count: 0 }
])

const upcomingMilestones = ref([
  {
    id: 1,
    product: 'Red Hat Enterprise Linux',
    version: '9.3',
    phase: 'General Availability',
    date: 'Nov 15, 2024',
    daysLeft: 22
  },
  {
    id: 2,
    product: 'OpenShift Container Platform',
    version: '4.16',
    phase: 'Beta Release',
    date: 'Dec 1, 2024',
    daysLeft: 38
  },
  {
    id: 3,
    product: 'Red Hat JBoss EAP',
    version: '8.2',
    phase: 'End of Maintenance',
    date: 'Jan 15, 2025',
    daysLeft: 83
  }
])

// Methods
function getStatusClass(status: string) {
  const classes = {
    active: 'bg-green-500',
    deprecated: 'bg-yellow-500',
    draft: 'bg-gray-500',
    end_of_life: 'bg-red-500'
  }
  return classes[status as keyof typeof classes] || 'bg-gray-500'
}
</script> 