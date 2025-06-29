<template>
  <div>
    <!-- Page Header -->
    <div class="mb-8">
      <div class="sm:flex sm:items-center sm:justify-between">
        <div>
          <h1 class="text-3xl font-bold text-gray-900">Product Lifecycle Timeline</h1>
          <p class="mt-2 text-sm text-gray-600">
            Interactive timeline view of Red Hat product lifecycles
          </p>
        </div>
        <div class="mt-4 sm:mt-0 sm:flex sm:space-x-3">
          <UButton icon="heroicons:funnel" variant="outline">
            Filters
          </UButton>
          <UButton icon="heroicons:arrow-down-tray" variant="outline">
            Export
          </UButton>
        </div>
      </div>
    </div>

    <!-- Filters Bar -->
    <UCard class="mb-6">
      <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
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
        <div>
          <label class="form-label">Time Range</label>
          <USelect 
            v-model="timeRange" 
            :options="timeRangeOptions" 
            class="mt-1"
          />
        </div>
        <div class="flex items-end">
          <UButton @click="applyFilters" variant="solid" class="w-full">
            Apply Filters
          </UButton>
        </div>
      </div>
    </UCard>

    <!-- Timeline View Options -->
    <div class="mb-6 flex justify-between items-center">
      <div class="flex space-x-2">
        <UButton 
          v-for="zoom in zoomLevels" 
          :key="zoom.value"
          :variant="currentZoom === zoom.value ? 'solid' : 'outline'"
          size="sm"
          @click="currentZoom = zoom.value"
        >
          {{ zoom.label }}
        </UButton>
      </div>
      
      <div class="flex items-center space-x-4">
        <UToggle v-model="showHypothetical" label="Show Hypothetical Dates" />
        <UToggle v-model="showUnsupported" label="Show Unsupported Versions" />
      </div>
    </div>

    <!-- Timeline Container -->
    <UCard class="timeline-container">
      <template #header>
        <div class="timeline-header">
          <h3 class="text-lg font-medium text-gray-900">Product Lifecycle Timeline</h3>
          <p class="text-sm text-gray-600">
            {{ filteredProducts.length }} products • {{ totalVersions }} versions
          </p>
        </div>
      </template>

      <div class="timeline-content">
        <!-- Loading State -->
        <div v-if="loading" class="space-y-4">
          <div v-for="i in 5" :key="i" class="flex items-center space-x-4">
            <div class="skeleton-avatar"></div>
            <div class="flex-1 space-y-2">
              <div class="skeleton-text w-3/4"></div>
              <div class="skeleton-text w-1/2"></div>
            </div>
          </div>
        </div>

        <!-- Timeline Chart -->
        <div v-else-if="!loading && filteredProducts.length > 0" class="min-h-96">
          <TimelineChart 
            :products="filteredProducts"
            :zoom-level="currentZoom"
            :show-hypothetical="showHypothetical"
            :show-unsupported="showUnsupported"
          />
        </div>

        <!-- Empty State -->
        <div v-else class="text-center py-12">
          <Icon name="heroicons:calendar" class="mx-auto h-12 w-12 text-gray-400" />
          <h3 class="mt-2 text-sm font-semibold text-gray-900">No products found</h3>
          <p class="mt-1 text-sm text-gray-500">
            Try adjusting your filters to see more products.
          </p>
          <div class="mt-6">
            <UButton @click="clearFilters" variant="outline">
              Clear Filters
            </UButton>
          </div>
        </div>
      </div>
    </UCard>

    <!-- Product Cards Grid -->
    <div class="mt-8">
      <h3 class="text-lg font-medium text-gray-900 mb-4">Featured Products</h3>
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <ProductCard 
          v-for="product in featuredProducts" 
          :key="product.id"
          :product="product"  
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
// Meta
useHead({
  title: 'Product Lifecycle Timeline - PLM'
})

// Sample data (will be replaced with API calls)
const loading = ref(false)
const filters = ref({
  tier: null,
  status: null
})
const timeRange = ref('1year')
const currentZoom = ref('quarter')
const showHypothetical = ref(false)
const showUnsupported = ref(false)

// Options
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

const timeRangeOptions = [
  { label: '6 Months', value: '6months' },
  { label: '1 Year', value: '1year' },
  { label: '2 Years', value: '2years' },
  { label: '5 Years', value: '5years' }
]

const zoomLevels = [
  { label: 'Year', value: 'year' },
  { label: 'Quarter', value: 'quarter' },
  { label: 'Month', value: 'month' },
  { label: 'Week', value: 'week' }
]

// Sample data
const sampleProducts = [
  {
    id: '1',
    name: 'Red Hat Enterprise Linux',
    description: 'The world\'s leading enterprise Linux platform',
    tier: 'strategic',
    status: 'active',
    versions: ['8.9', '9.0', '9.1', '9.2']
  },
  {
    id: '2',
    name: 'OpenShift Container Platform',
    description: 'Kubernetes platform for hybrid cloud deployments',
    tier: 'strategic',
    status: 'active',
    versions: ['4.12', '4.13', '4.14', '4.15']
  },
  {
    id: '3',
    name: 'Red Hat JBoss EAP',
    description: 'Java application server for enterprise applications',
    tier: 'tier_1',
    status: 'active',
    versions: ['7.4', '8.0', '8.1']
  }
]

// Computed
const filteredProducts = computed(() => {
  return sampleProducts.filter(product => {
    if (filters.value.tier && product.tier !== filters.value.tier) return false
    if (filters.value.status && product.status !== filters.value.status) return false
    return true
  })
})

const featuredProducts = computed(() => filteredProducts.value.slice(0, 6))
const totalVersions = computed(() => 
  filteredProducts.value.reduce((total, product) => total + product.versions.length, 0)
)

// Methods
function applyFilters() {
  loading.value = true
  // Simulate API call
  setTimeout(() => {
    loading.value = false
  }, 1000)
}

function clearFilters() {
  filters.value = { tier: null, status: null }
  timeRange.value = '1year'
  applyFilters()
}
</script> 