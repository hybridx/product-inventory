<template>
  <div>
    <!-- Page Header -->
    <div class="mb-8">
      <div class="sm:flex sm:items-center sm:justify-between">
        <div>
          <h1 class="text-3xl font-bold text-gray-900">Products</h1>
          <p class="mt-2 text-sm text-gray-600">
            Manage and view all products in your portfolio
          </p>
        </div>
        <div class="mt-4 sm:mt-0 sm:flex sm:space-x-3">
          <UButton icon="heroicons:plus" variant="solid" @click="showCreateModal = true">
            Add Product
          </UButton>
        </div>
      </div>
    </div>

    <!-- Filters -->
    <UCard class="mb-6">
      <div class="grid grid-cols-1 md:grid-cols-5 gap-4">
        <div>
          <label class="form-label">Search</label>
          <UInput 
            v-model="filters.search" 
            placeholder="Search products..." 
            icon="heroicons:magnifying-glass"
            class="mt-1"
          />
        </div>
        <div>
          <label class="form-label">Tier</label>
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
          <label class="form-label">Group</label>
          <USelect 
            v-model="filters.groupId" 
            :options="groupOptions" 
            placeholder="All Groups"
            class="mt-1"
          />
        </div>
        <div class="flex items-end">
          <UButton :loading="loading" class="w-full" @click="loadProducts">
            Apply Filters
          </UButton>
        </div>
      </div>
    </UCard>

    <!-- Products Table -->
    <UCard>
      <template #header>
        <div class="flex justify-between items-center">
          <h3 class="text-lg font-medium text-gray-900">
            Products ({{ pagination.total }})
          </h3>
          <div class="flex items-center space-x-2">
            <USelect 
              v-model="pagination.limit" 
              :options="[{label: '10', value: 10}, {label: '20', value: 20}, {label: '50', value: 50}]" 
              size="sm"
            />
            <span class="text-sm text-gray-500">per page</span>
          </div>
        </div>
      </template>

      <div v-if="loading" class="space-y-4">
        <div v-for="i in 5" :key="i" class="flex items-center space-x-4 p-4">
          <div class="skeleton-avatar"/>
          <div class="flex-1 space-y-2">
            <div class="skeleton-text w-3/4"/>
            <div class="skeleton-text w-1/2"/>
          </div>
        </div>
      </div>

      <div v-else>
        <UTable 
          :rows="products" 
          :columns="columns"
          :loading="loading"
          class="w-full"
        >
          <template #name-data="{ row }">
            <div class="flex items-center space-x-3">
              <div class="flex-shrink-0">
                <div class="h-10 w-10 rounded-full bg-gray-100 flex items-center justify-center">
                  <Icon name="heroicons:cube" class="h-5 w-5 text-gray-600" />
                </div>
              </div>
              <div class="min-w-0 flex-1">
                <div class="text-sm font-medium text-gray-900 truncate">
                  {{ row.name }}
                </div>
                <div class="text-sm text-gray-500 truncate">
                  {{ row.description }}
                </div>
              </div>
            </div>
          </template>

          <template #tier-data="{ row }">
            <UBadge 
              :color="getTierColor(row.tier)" 
              variant="subtle"
            >
              {{ getTierLabel(row.tier) }}
            </UBadge>
          </template>

          <template #status-data="{ row }">
            <UBadge 
              :color="getStatusColor(row.status)" 
              variant="subtle"
            >
              {{ getStatusLabel(row.status) }}
            </UBadge>
          </template>

          <template #group_name-data="{ row }">
            <span class="text-sm text-gray-900">{{ row.group_name || 'No Group' }}</span>
          </template>

          <template #actions-data="{ row }">
            <UDropdown :items="getRowActions(row)">
              <UButton variant="ghost" icon="heroicons:ellipsis-horizontal" />
            </UDropdown>
          </template>
        </UTable>

        <!-- Pagination -->
        <div v-if="pagination.total > pagination.limit" class="flex justify-between items-center mt-6">
          <div class="text-sm text-gray-700">
            Showing {{ ((pagination.page - 1) * pagination.limit) + 1 }} to 
            {{ Math.min(pagination.page * pagination.limit, pagination.total) }} of 
            {{ pagination.total }} results
          </div>
          <div class="flex space-x-2">
            <UButton 
              :disabled="!pagination.hasPrev" 
              variant="outline"
              size="sm"
              @click="changePage(pagination.page - 1)"
            >
              Previous
            </UButton>
            <UButton 
              :disabled="!pagination.hasNext" 
              variant="outline"
              size="sm"
              @click="changePage(pagination.page + 1)"
            >
              Next
            </UButton>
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
  title: 'Products - PLM'
})

// State
const loading = ref(false)
const products = ref([])
const showCreateModal = ref(false)

const filters = ref({
  search: '',
  tier: null as ProductTier | null,
  status: null as ProductStatus | null,
  groupId: null as string | null
})

const pagination = ref({
  page: 1,
  limit: 20,
  total: 0,
  hasNext: false,
  hasPrev: false
})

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

const groupOptions = ref([
  { label: 'All Groups', value: null }
])

// Table columns
const columns = [
  { key: 'name', label: 'Product' },
  { key: 'tier', label: 'Tier' },
  { key: 'status', label: 'Status' },
  { key: 'group_name', label: 'Group' },
  { key: 'actions', label: '' }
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

function getStatusColor(status: string): 'green' | 'yellow' | 'red' | 'gray' {
  const colors = {
    active: 'green' as const,
    deprecated: 'yellow' as const,
    end_of_life: 'red' as const,
    draft: 'gray' as const
  }
  return colors[status as keyof typeof colors] || 'gray'
}

function getStatusLabel(status: string) {
  const labels = {
    active: 'Active',
    deprecated: 'Deprecated',
    end_of_life: 'End of Life',
    draft: 'Draft'
  }
  return labels[status as keyof typeof labels] || status
}

interface ProductRow {
  id: string
  name: string
  description: string
  tier: string
  status: string
  group_name?: string
}

function getRowActions(row: ProductRow) {
  return [
    [{
      label: 'View Details',
      icon: 'heroicons:eye',
      click: () => navigateTo(`/products/${row.id}`)
    }],
    [{
      label: 'Edit',
      icon: 'heroicons:pencil',
      click: () => console.log('Edit', row.id)
    }],
    [{
      label: 'Delete',
      icon: 'heroicons:trash',
      click: () => console.log('Delete', row.id)
    }]
  ]
}

async function loadProducts() {
  loading.value = true
  try {
    const query = new URLSearchParams()
    query.append('page', pagination.value.page.toString())
    query.append('limit', pagination.value.limit.toString())
    
    if (filters.value.search) query.append('search', filters.value.search)
    if (filters.value.tier) query.append('tier', filters.value.tier)
    if (filters.value.status) query.append('status', filters.value.status)
    if (filters.value.groupId) query.append('groupId', filters.value.groupId)

    const data = await $fetch(`/api/products?${query}`)
    
    if (data.success) {
      products.value = data.data.items
      pagination.value = {
        page: data.data.page,
        limit: data.data.limit,
        total: data.data.total,
        hasNext: data.data.hasNext,
        hasPrev: data.data.hasPrev
      }
    }
  } catch (error) {
    console.error('Failed to load products:', error)
  } finally {
    loading.value = false
  }
}

function changePage(page: number) {
  pagination.value.page = page
  loadProducts()
}

// Watch for filter changes
watch(filters, () => {
  pagination.value.page = 1
  loadProducts()
}, { deep: true })

watch(() => pagination.value.limit, () => {
  pagination.value.page = 1
  loadProducts()
})

// Load initial data
onMounted(() => {
  loadProducts()
})
</script> 