<template>
  <div class="timeline-chart">
    <div class="mb-4 text-center text-gray-600">
      <p class="text-sm">Timeline Chart Component</p>
      <p class="text-xs text-gray-500">
        Showing {{ products.length }} products • Zoom: {{ zoomLevel }}
      </p>
      <p class="text-xs text-gray-400 mt-2">
        This is a placeholder component. A full Gantt chart implementation would go here.
      </p>
    </div>

    <!-- Simple timeline visualization -->
    <div class="space-y-4">
      <div v-for="product in products" :key="product.id" class="border rounded-lg p-4 bg-gray-50">
        <div class="flex items-center justify-between mb-2">
          <h4 class="font-medium text-gray-900">{{ product.name }}</h4>
          <span :class="getProductTierClass(product.tier)" class="text-xs">
            {{ getProductTierLabel(product.tier) }}
          </span>
        </div>
        
        <div class="space-y-2">
          <div v-for="version in product.versions" :key="version" class="flex items-center space-x-2">
            <span class="text-xs font-mono bg-white px-2 py-1 rounded border">
              v{{ version }}
            </span>
            <div class="flex-1 bg-gradient-to-r from-blue-200 to-green-200 h-2 rounded-full"></div>
            <span class="text-xs text-gray-500">2024-2027</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Chart Options -->
    <div class="mt-6 p-4 bg-blue-50 rounded-lg">
      <h4 class="text-sm font-medium text-blue-900 mb-2">Chart Options</h4>
      <div class="grid grid-cols-2 gap-2 text-xs text-blue-800">
        <div>Zoom Level: {{ zoomLevel }}</div>
        <div>Show Hypothetical: {{ showHypothetical ? 'Yes' : 'No' }}</div>
        <div>Show Unsupported: {{ showUnsupported ? 'Yes' : 'No' }}</div>
        <div>Products: {{ products.length }}</div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
interface TimelineChartProps {
  products: Array<{
    id: string
    name: string
    tier: string
    versions: string[]
  }>
  zoomLevel: string
  showHypothetical: boolean
  showUnsupported: boolean
}

defineProps<TimelineChartProps>()

function getProductTierClass(tier: string) {
  const classes = {
    strategic: 'bg-purple-100 text-purple-800',
    tier_1: 'bg-blue-100 text-blue-800',
    tier_2: 'bg-indigo-100 text-indigo-800',
    tier_3: 'bg-slate-100 text-slate-800'
  }
  return classes[tier as keyof typeof classes] || 'bg-gray-100 text-gray-800'
}

function getProductTierLabel(tier: string) {
  const labels = {
    strategic: 'Strategic',
    tier_1: 'Tier 1',
    tier_2: 'Tier 2', 
    tier_3: 'Tier 3'
  }
  return labels[tier as keyof typeof labels] || 'Unknown'
}
</script> 