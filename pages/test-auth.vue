<template>
  <div class="container mx-auto p-8">
    <h1 class="text-3xl font-bold mb-8">Authentication Test</h1>
    
    <!-- Login Test -->
    <UCard class="mb-6">
      <template #header>
        <h2 class="text-xl font-semibold">Login Test</h2>
      </template>
      
      <div class="space-y-4">
        <div>
          <label class="block text-sm font-medium text-gray-700">Email</label>
          <UInput v-model="loginData.email" type="email" />
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700">Password</label>
          <UInput v-model="loginData.password" type="password" />
        </div>
        <UButton :loading="loginLoading" @click="testLogin">Test Login</UButton>
        
        <div v-if="loginResult" class="mt-4 p-4 bg-gray-50 rounded">
          <pre>{{ JSON.stringify(loginResult, null, 2) }}</pre>
        </div>
      </div>
    </UCard>

    <!-- API Test -->
    <UCard class="mb-6">
      <template #header>
        <h2 class="text-xl font-semibold">Products API Test</h2>
      </template>
      
      <div class="space-y-4">
        <UButton :loading="apiLoading" :disabled="!token" @click="testProductsAPI">
          Test Products API
        </UButton>
        
        <div v-if="apiResult" class="mt-4 p-4 bg-gray-50 rounded">
          <pre>{{ JSON.stringify(apiResult, null, 2) }}</pre>
        </div>
      </div>
    </UCard>

    <!-- Token Info -->
    <UCard v-if="token">
      <template #header>
        <h2 class="text-xl font-semibold">Token Info</h2>
      </template>
      
      <div class="space-y-2">
        <p><strong>Token:</strong> {{ token.substring(0, 50) }}...</p>
        <p><strong>Decoded:</strong></p>
        <pre class="bg-gray-50 p-4 rounded">{{ decodedToken }}</pre>
      </div>
    </UCard>
  </div>
</template>

<script setup lang="ts">
const loginData = ref({
  email: 'admin@redhat.com',
  password: 'admin123'
})

const loginLoading = ref(false)
const apiLoading = ref(false)
const loginResult = ref(null)
const apiResult = ref(null)
const token = ref('')

const decodedToken = computed(() => {
  if (!token.value) return null
  try {
    const payload = token.value.split('.')[1]
    return JSON.parse(atob(payload))
  } catch {
    return 'Invalid token'
  }
})

async function testLogin() {
  loginLoading.value = true
  loginResult.value = null
  
  try {
    const response = await $fetch('/api/auth/login', {
      method: 'POST',
      body: loginData.value
    })
    
    loginResult.value = response
    if (response.success && response.data.token) {
      token.value = response.data.token
    }
  } catch (error) {
    loginResult.value = { error: error.toString() }
  } finally {
    loginLoading.value = false
  }
}

async function testProductsAPI() {
  apiLoading.value = true
  apiResult.value = null
  
  try {
    const response = await $fetch('/api/products', {
      headers: {
        'Authorization': `Bearer ${token.value}`
      }
    })
    
    apiResult.value = response
  } catch (error) {
    apiResult.value = { error: error.toString() }
  } finally {
    apiLoading.value = false
  }
}
</script> 