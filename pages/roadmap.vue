<template>
  <div>
    <!-- Page Header -->
    <div class="mb-8">
      <div class="sm:flex sm:items-center sm:justify-between">
        <div>
          <h1 class="text-3xl font-bold text-gray-900">Product Roadmap</h1>
          <p class="mt-2 text-sm text-gray-600">
            View upcoming releases and product lifecycle timeline
          </p>
        </div>
        <div class="mt-4 sm:mt-0 sm:flex sm:space-x-3">
          <UButton icon="heroicons:calendar-days" variant="outline">
            View Calendar
          </UButton>
          <UButton icon="heroicons:arrow-down-tray" variant="outline">
            Export Roadmap
          </UButton>
        </div>
      </div>
    </div>

    <!-- Filters -->
    <UCard class="mb-6">
      <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div>
          <label class="form-label">Time Range</label>
          <USelect 
            v-model="timeRange" 
            :options="timeRangeOptions" 
            class="mt-1"
          />
        </div>
        <div>
          <label class="form-label">Product Tier</label>
          <USelect 
            v-model="filters.tier" 
            :options="tierOptions" 
            placeholder="All Tiers"
            class="mt-1"
          />
        </div>
        <div>
          <label class="form-label">Status</label>
          <USelect 
            v-model="filters.status" 
            :options="statusOptions" 
            placeholder="All Statuses"
            class="mt-1"
          />
        </div>
        <div class="flex items-end">
          <UToggle v-model="showHypothetical" label="Show Hypothetical" />
        </div>
      </div>
    </UCard>

    <!-- Roadmap Timeline -->
    <UCard class="mb-6">
      <template #header>
        <h3 class="text-lg font-medium text-gray-900">Release Timeline</h3>
      </template>
      
      <div v-if="loading" class="space-y-4">
        <div v-for="i in 3" :key="i" class="flex items-center space-x-4">
          <div class="skeleton-avatar"/>
          <div class="flex-1 space-y-2">
            <div class="skeleton-text w-3/4"/>
            <div class="skeleton-text w-1/2"/>
          </div>
        </div>
      </div>

      <div v-else class="space-y-6">
        <div 
          v-for="product in roadmapData" 
          :key="product.id"
          class="border border-gray-200 rounded-lg p-4"
        >
          <div class="flex items-center justify-between mb-4">
            <div class="flex items-center space-x-3">
              <div class="h-10 w-10 rounded-full bg-gray-100 flex items-center justify-center">
                <Icon name="heroicons:cube" class="h-5 w-5 text-gray-600" />
              </div>
              <div>
                <h4 class="text-lg font-medium text-gray-900">{{ product.name }}</h4>
                <p class="text-sm text-gray-500">{{ product.description }}</p>
              </div>
            </div>
            <UBadge 
              :color="getTierColor(product.tier)" 
              variant="subtle"
            >
              {{ getTierLabel(product.tier) }}
            </UBadge>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div 
              v-for="version in product.upcomingVersions" 
              :key="version.id"
              class="bg-gray-50 rounded-lg p-4"
            >
              <div class="flex items-center justify-between mb-2">
                <h5 class="font-medium text-gray-900">{{ version.version }}</h5>
                <UBadge 
                  v-if="version.is_hypothetical" 
                  color="yellow" 
                  variant="subtle" 
                  size="xs"
                >
                  Hypothetical
                </UBadge>
              </div>
              
              <div class="space-y-2 text-sm">
                <div class="flex justify-between">
                  <span class="text-gray-500">Release Date:</span>
                  <span class="text-gray-900">
                    {{ formatDate(version.release_date) }}
                  </span>
                </div>
                <div class="flex justify-between">
                  <span class="text-gray-500">End of Life:</span>
                  <span class="text-gray-900">
                    {{ formatDate(version.end_of_life_date) }}
                  </span>
                </div>
              </div>

              <div class="mt-3">
                <div class="flex justify-between text-xs text-gray-500 mb-1">
                  <span>Lifecycle Progress</span>
                  <span>{{ getLifecycleProgress(version) }}%</span>
                </div>
                <div class="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    class="bg-blue-600 h-2 rounded-full transition-all duration-300"
                    :style="{ width: getLifecycleProgress(version) + '%' }"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </UCard>

    <!-- Upcoming Milestones -->
    <UCard>
      <template #header>
        <h3 class="text-lg font-medium text-gray-900">Upcoming Milestones</h3>
      </template>
      
      <div class="space-y-4">
        <div 
          v-for="milestone in upcomingMilestones" 
          :key="milestone.id"
          class="flex items-center space-x-4 p-4 bg-gray-50 rounded-lg"
        >
          <div class="flex-shrink-0">
            <div 
              class="h-3 w-3 rounded-full"
              :class="getMilestoneColor(milestone.type)"
            />
          </div>
          <div class="flex-1 min-w-0">
            <p class="text-sm font-medium text-gray-900">
              {{ milestone.title }}
            </p>
            <p class="text-sm text-gray-500">
              {{ milestone.product_name }} {{ milestone.version }}
            </p>
          </div>
          <div class="flex-shrink-0">
            <span class="text-sm text-gray-500">
              {{ formatDate(milestone.date) }}
            </span>
          </div>
        </div>
      </div>
    </UCard>
  </div>
</template>

<script setup lang="ts">
import type { ProductTier, ProductStatus } from '~/types'

// Meta
useHead({
  title: 'Roadmap - PLM'
})

// State
const loading = ref(false)
const roadmapData = ref([])
const upcomingMilestones = ref([])
const timeRange = ref('1year')
const showHypothetical = ref(true)

const filters = ref({
  tier: null as ProductTier | null,
  status: null as ProductStatus | null
})

// Options
const timeRangeOptions = [
  { label: '6 Months', value: '6months' },
  { label: '1 Year', value: '1year' },
  { label: '2 Years', value: '2years' },
  { label: '5 Years', value: '5years' }
]

const tierOptions = [
  { label: 'Strategic', value: 'strategic' },
  { label: 'Tier 1', value: 'tier_1' },
  { label: 'Tier 2', value: 'tier_2' },
  { label: 'Tier 3', value: 'tier_3' }
]

const statusOptions = [
  { label: 'Active', value: 'active' },
  { label: 'Deprecated', value: 'deprecated' },
  { label: 'End of Life', value: 'end_of_life' },
  { label: 'Draft', value: 'draft' }
]

// Methods
function getTierColor(tier: string): 'red' | 'orange' | 'yellow' | 'green' | 'gray' {
  const colors = {
    strategic: 'red' as const,
    tier_1: 'orange' as const,
    tier_2: 'yellow' as const,
    tier_3: 'green' as const
  }
  return colors[tier as keyof typeof colors] || 'gray'
}

function getTierLabel(tier: string) {
  const labels = {
    strategic: 'Strategic',
    tier_1: 'Tier 1',
    tier_2: 'Tier 2',
    tier_3: 'Tier 3'
  }
  return labels[tier as keyof typeof labels] || tier
}

function formatDate(dateString: string) {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
}

interface VersionData {
  id: string
  version: string
  release_date: string
  end_of_life_date: string
  is_hypothetical: boolean
}

function getLifecycleProgress(version: VersionData) {
  const now = new Date()
  const release = new Date(version.release_date)
  const endOfLife = new Date(version.end_of_life_date)
  
  if (now < release) return 0
  if (now > endOfLife) return 100
  
  const total = endOfLife.getTime() - release.getTime()
  const elapsed = now.getTime() - release.getTime()
  
  return Math.round((elapsed / total) * 100)
}

function getMilestoneColor(type: string) {
  const colors = {
    release: 'bg-green-500',
    deprecation: 'bg-yellow-500',
    eol: 'bg-red-500',
    maintenance: 'bg-blue-500'
  }
  return colors[type as keyof typeof colors] || 'bg-gray-500'
}

async function loadRoadmapData() {
  loading.value = true
  try {
    // Mock data for now - would be replaced with real API calls
    roadmapData.value = [
      {
        id: '1',
        name: 'Red Hat Enterprise Linux',
        description: 'The world\'s leading enterprise Linux platform',
        tier: 'strategic',
        upcomingVersions: [
          {
            id: 'v1',
            version: '9.3',
            release_date: '2024-12-01',
            end_of_life_date: '2027-12-01',
            is_hypothetical: false
          },
          {
            id: 'v2',
            version: '9.4',
            release_date: '2025-06-01',
            end_of_life_date: '2028-06-01',
            is_hypothetical: true
          }
        ]
      }
    ]
    
    upcomingMilestones.value = [
      {
        id: 'm1',
        title: 'General Availability',
        product_name: 'RHEL',
        version: '9.3',
        date: '2024-12-01',
        type: 'release'
      },
      {
        id: 'm2',
        title: 'Maintenance Support Begins',
        product_name: 'OpenShift',
        version: '4.15',
        date: '2024-11-15',
        type: 'maintenance'
      }
    ]
  } catch (error) {
    console.error('Failed to load roadmap data:', error)
  } finally {
    loading.value = false
  }
}

// Load initial data
onMounted(() => {
  loadRoadmapData()
})
</script> 