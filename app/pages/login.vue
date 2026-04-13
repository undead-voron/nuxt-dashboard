<script setup lang="ts">
import { ref } from 'vue'
import { useAuth } from '~/composables/useAuth'

definePageMeta({
  layout: false,
})

const { login } = useAuth()

const email = ref('')
const password = ref('')
const loading = ref(false)
const error = ref('')

const handleLogin = async () => {
  error.value = ''

  if (!email.value || !password.value) {
    error.value = 'Please fill in all fields'
    return
  }

  try {
    loading.value = true

    await login({
      email: email.value,
      password: password.value,
    })

    await navigateTo('/dashboard')
  } catch (err: any) {
    error.value = err?.data?.message || 'Login failed'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="min-h-screen flex items-center justify-center bg-gray-100">
    <div class="w-full max-w-md bg-white p-8 rounded-2xl shadow-md">
      
      <!-- Title -->
      <h1 class="text-2xl font-bold text-center mb-6">
        Welcome back
      </h1>

      <!-- Error -->
      <div
        v-if="error"
        class="mb-4 p-3 bg-red-100 text-red-600 rounded-lg text-sm"
      >
        {{ error }}
      </div>

      <!-- Form -->
      <form @submit.prevent="handleLogin" class="space-y-4">
        
        <!-- Email -->
        <div>
          <label class="block text-sm mb-1">Email</label>
          <input
            v-model="email"
            type="email"
            placeholder="you@example.com"
            class="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
          />
        </div>

        <!-- Password -->
        <div>
          <label class="block text-sm mb-1">Password</label>
          <input
            v-model="password"
            type="password"
            placeholder="••••••••"
            class="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
          />
        </div>

        <!-- Submit -->
        <button
          type="submit"
          :disabled="!login || !password || loading"
          class="w-full bg-black text-white py-2 rounded-lg hover:opacity-90 transition disabled:opacity-50"
        >
          <span v-if="loading">Signing in...</span>
          <span v-else>Sign in</span>
        </button>
      </form>

      <!-- Footer -->
      <p class="text-sm text-center mt-6 text-gray-500">
        Don’t have an account?
        <NuxtLink to="/register" class="text-black font-medium">
          Sign up
        </NuxtLink>
      </p>
    </div>
  </div>
</template>