<template>
  <div class="product-card">
    <div class="flex items-start justify-between">
      <div class="flex-1">
        <h3 class="text-lg font-semibold text-gray-900">{{ product.name }}</h3>
        <p class="text-sm text-gray-600 mt-1">{{ product.description }}</p>
      </div>
      <div class="ml-4 flex-shrink-0">
        <span :class="getTierClass(product.tier)">
          {{ getTierLabel(product.tier) }}
        </span>
      </div>
    </div>

    <div class="mt-4">
      <div class="flex items-center justify-between text-sm">
        <span class="text-gray-500">Status</span>
        <span :class="getStatusClass(product.status)">
          {{ getStatusLabel(product.status) }}
        </span>
      </div>
      
      <div class="flex items-center justify-between text-sm mt-2">
        <span class="text-gray-500">Versions</span>
        <span class="text-gray-900 font-medium">{{ product.versions?.length || 0 }}</span>
      </div>
    </div>

    <div class="mt-4 pt-4 border-t border-gray-200">
      <div class="flex justify-between">
        <UButton variant="ghost" size="sm" @click="viewDetails">
          View Details
        </UButton>
        <UButton variant="outline" size="sm" @click="viewTimeline">
          Timeline
        </UButton>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
interface ProductCardProps {
  product: {
    id: string
    name: string
    description?: string
    tier: string
    status: string
    versions?: string[]
  }
}

const props = defineProps<ProductCardProps>()

function getTierClass(tier: string) {
  const classes = {
    strategic: 'tier-strategic',
    tier_1: 'tier-1',
    tier_2: 'tier-2',
    tier_3: 'tier-3'
  }
  return classes[tier as keyof typeof classes] || 'tier-3'
}

function getTierLabel(tier: string) {
  const labels = {
    strategic: 'Strategic',
    tier_1: 'Tier 1',
    tier_2: 'Tier 2',
    tier_3: 'Tier 3'
  }
  return labels[tier as keyof typeof labels] || 'Unknown'
}

function getStatusClass(status: string) {
  const classes = {
    active: 'status-active',
    deprecated: 'status-deprecated',
    end_of_life: 'status-end-of-life',
    draft: 'status-draft'
  }
  return classes[status as keyof typeof classes] || 'status-draft'
}

function getStatusLabel(status: string) {
  const labels = {
    active: 'Active',
    deprecated: 'Deprecated',
    end_of_life: 'End of Life',
    draft: 'Draft'
  }
  return labels[status as keyof typeof labels] || 'Unknown'
}

function viewDetails() {
  navigateTo(`/products/${props.product.id}`)
}

function viewTimeline() {
  navigateTo(`/?product=${props.product.id}`)
}
</script> 