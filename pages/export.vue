<template>
  <div>
    <!-- Page Header -->
    <div class="mb-8">
      <div class="sm:flex sm:items-center sm:justify-between">
        <div>
          <h1 class="text-3xl font-bold text-gray-900">Export Data</h1>
          <p class="mt-2 text-sm text-gray-600">
            Generate reports and export product lifecycle data
          </p>
        </div>
      </div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
      <!-- Export Options -->
      <UCard>
        <template #header>
          <h3 class="text-lg font-medium text-gray-900">Export Options</h3>
        </template>

        <div class="space-y-6">
          <!-- Export Type -->
          <div>
            <label class="form-label">Export Type</label>
            <URadioGroup 
              v-model="exportConfig.type" 
              :options="exportTypes" 
              class="mt-2"
            />
          </div>

          <!-- Format Selection -->
          <div>
            <label class="form-label">Format</label>
            <USelect 
              v-model="exportConfig.format" 
              :options="formatOptions" 
              class="mt-1"
            />
          </div>

          <!-- Date Range -->
          <div>
            <label class="form-label">Date Range</label>
            <USelect 
              v-model="exportConfig.dateRange" 
              :options="dateRangeOptions" 
              class="mt-1"
            />
          </div>

          <!-- Filters -->
          <div class="space-y-4">
            <h4 class="text-sm font-medium text-gray-900">Filters</h4>
            
            <div>
              <label class="form-label">Product Tier</label>
              <USelectMenu 
                v-model="exportConfig.filters.tiers" 
                :options="tierOptions" 
                multiple
                placeholder="All Tiers"
                class="mt-1"
              />
            </div>

            <div>
              <label class="form-label">Status</label>
              <USelectMenu 
                v-model="exportConfig.filters.statuses" 
                :options="statusOptions" 
                multiple
                placeholder="All Statuses"
                class="mt-1"
              />
            </div>

            <div>
              <label class="form-label">Products</label>
              <USelectMenu 
                v-model="exportConfig.filters.products" 
                :options="productOptions" 
                multiple
                placeholder="All Products"
                class="mt-1"
              />
            </div>
          </div>

          <!-- Additional Options -->
          <div class="space-y-3">
            <h4 class="text-sm font-medium text-gray-900">Additional Options</h4>
            
            <UCheckbox 
              v-model="exportConfig.includeHypothetical" 
              label="Include hypothetical dates"
            />
            <UCheckbox 
              v-model="exportConfig.includeInactive" 
              label="Include inactive products"
            />
            <UCheckbox 
              v-model="exportConfig.includeMetadata" 
              label="Include metadata"
            />
          </div>

          <!-- Generate Button -->
          <div class="pt-4">
            <UButton 
              :loading="exporting" 
              size="lg"
              class="w-full"
              icon="heroicons:arrow-down-tray"
              @click="generateExport"
            >
              Generate Export
            </UButton>
          </div>
        </div>
      </UCard>

      <!-- Export History -->
      <UCard>
        <template #header>
          <h3 class="text-lg font-medium text-gray-900">Recent Exports</h3>
        </template>

        <div class="space-y-4">
          <div 
            v-for="export_ in exportHistory" 
            :key="export_.id"
            class="flex items-center justify-between p-4 border border-gray-200 rounded-lg"
          >
            <div class="flex items-center space-x-3">
              <div class="flex-shrink-0">
                <Icon 
                  :name="getFormatIcon(export_.format)" 
                  class="h-5 w-5 text-gray-400"
                />
              </div>
              <div>
                <p class="text-sm font-medium text-gray-900">
                  {{ export_.type }} Export
                </p>
                <p class="text-xs text-gray-500">
                  {{ formatDate(export_.created_at) }} • {{ export_.format.toUpperCase() }}
                </p>
              </div>
            </div>
            <div class="flex items-center space-x-2">
              <UBadge 
                :color="getStatusColor(export_.status)" 
                variant="subtle"
              >
                {{ export_.status }}
              </UBadge>
              <UButton 
                v-if="export_.status === 'completed'"
                variant="ghost"
                size="sm"
                icon="heroicons:arrow-down-tray"
                @click="downloadExport(export_)"
              />
            </div>
          </div>

          <div v-if="exportHistory.length === 0" class="text-center py-8">
            <Icon name="heroicons:document" class="mx-auto h-12 w-12 text-gray-400" />
            <h3 class="mt-2 text-sm font-semibold text-gray-900">No exports yet</h3>
            <p class="mt-1 text-sm text-gray-500">
              Generate your first export to see it here.
            </p>
          </div>
        </div>
      </UCard>
    </div>

    <!-- Quick Export Cards -->
    <div class="mt-8">
      <h3 class="text-lg font-medium text-gray-900 mb-4">Quick Exports</h3>
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <UCard 
          v-for="quickExport in quickExports" 
          :key="quickExport.id"
          class="cursor-pointer hover:shadow-md transition-shadow"
          @click="runQuickExport(quickExport)"
        >
          <div class="text-center">
            <Icon 
              :name="quickExport.icon" 
              class="mx-auto h-8 w-8 text-blue-500 mb-3"
            />
            <h4 class="text-sm font-medium text-gray-900 mb-1">
              {{ quickExport.title }}
            </h4>
            <p class="text-xs text-gray-500">
              {{ quickExport.description }}
            </p>
          </div>
        </UCard>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
// Meta
useHead({
  title: 'Export - PLM'
})

// State
const exporting = ref(false)
const exportHistory = ref([])

const exportConfig = ref({
  type: 'products',
  format: 'csv',
  dateRange: '1year',
  filters: {
    tiers: [],
    statuses: [],
    products: []
  },
  includeHypothetical: false,
  includeInactive: false,
  includeMetadata: true
})

// Options
const exportTypes = [
  { value: 'products', label: 'Products List' },
  { value: 'roadmap', label: 'Product Roadmap' },
  { value: 'lifecycle', label: 'Lifecycle Timeline' },
  { value: 'reports', label: 'Custom Reports' }
]

const formatOptions = [
  { label: 'CSV', value: 'csv' },
  { label: 'Excel (XLSX)', value: 'xlsx' },
  { label: 'JSON', value: 'json' },
  { label: 'PDF Report', value: 'pdf' }
]

const dateRangeOptions = [
  { label: '6 Months', value: '6months' },
  { label: '1 Year', value: '1year' },
  { label: '2 Years', value: '2years' },
  { label: '5 Years', value: '5years' },
  { label: 'Custom Range', value: 'custom' }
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

const productOptions = ref([])

const quickExports = [
  {
    id: 'active-products',
    title: 'Active Products',
    description: 'Export all currently active products',
    icon: 'heroicons:cube',
    config: {
      type: 'products',
      format: 'csv',
      filters: { statuses: ['active'] }
    }
  },
  {
    id: 'roadmap-report',
    title: 'Roadmap Report',
    description: 'Comprehensive roadmap PDF report',
    icon: 'heroicons:map',
    config: {
      type: 'roadmap',
      format: 'pdf',
      dateRange: '2years'
    }
  },
  {
    id: 'eol-timeline',
    title: 'EOL Timeline',
    description: 'Products approaching end of life',
    icon: 'heroicons:clock',
    config: {
      type: 'lifecycle',
      format: 'xlsx',
      dateRange: '1year'
    }
  }
]

// Methods
function getFormatIcon(format: string) {
  const icons = {
    csv: 'heroicons:table-cells',
    xlsx: 'heroicons:table-cells',
    json: 'heroicons:code-bracket',
    pdf: 'heroicons:document'
  }
  return icons[format as keyof typeof icons] || 'heroicons:document'
}

function getStatusColor(status: string): 'yellow' | 'blue' | 'green' | 'red' | 'gray' {
  const colors = {
    pending: 'yellow' as const,
    processing: 'blue' as const,
    completed: 'green' as const,
    failed: 'red' as const
  }
  return colors[status as keyof typeof colors] || 'gray'
}

function formatDate(dateString: string) {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

async function generateExport() {
  exporting.value = true
  try {
    // Mock export generation - would be replaced with real API call
    await new Promise(resolve => setTimeout(resolve, 2000))
    
    const newExport = {
      id: Date.now().toString(),
      type: exportConfig.value.type,
      format: exportConfig.value.format,
      status: 'completed',
      created_at: new Date().toISOString(),
      downloadUrl: '#'
    }
    
    exportHistory.value.unshift(newExport)
    
    // Trigger download
    downloadExport(newExport)
  } catch (error) {
    console.error('Export failed:', error)
  } finally {
    exporting.value = false
  }
}

interface ExportItem {
  id: string
  type: string
  format: string
  status: string
  created_at: string
  downloadUrl?: string
}

function downloadExport(export_: ExportItem) {
  // Mock download - would trigger actual file download
  console.log('Downloading export:', export_.id)
}

interface QuickExportConfig {
  id: string
  title: string
  description: string
  icon: string
  config: {
    type: string
    format: string
    dateRange?: string
    filters?: {
      statuses?: string[]
    }
  }
}

function runQuickExport(quickExport: QuickExportConfig) {
  Object.assign(exportConfig.value, quickExport.config)
  generateExport()
}

// Load export history on mount
onMounted(() => {
  // Mock data - would be loaded from API
  exportHistory.value = [
    {
      id: '1',
      type: 'Products List',
      format: 'csv',
      status: 'completed',
      created_at: '2024-06-28T10:30:00Z'
    },
    {
      id: '2',
      type: 'Roadmap Report',
      format: 'pdf',
      status: 'processing',
      created_at: '2024-06-28T09:15:00Z'
    }
  ]
})
</script> 