<script setup lang="ts">
import { ref } from 'vue'
import { useAuth } from '~/composables/useAuth'

const { register } = useAuth()

const name = ref('')
const email = ref('')
const password = ref('')
const confirmPassword = ref('')
const loading = ref(false)
const error = ref('')

const handleRegister = async () => {
  error.value = ''

  if (!name.value || !email.value || !password.value) {
    error.value = 'All fields are required'
    return
  }

  if (password.value !== confirmPassword.value) {
    error.value = 'Passwords do not match'
    return
  }

  try {
    loading.value = true

    await register({
      name: name.value,
      email: email.value,
      password: password.value,
    })

    await navigateTo('/dashboard')
  } catch (err: any) {
    error.value = err?.data?.message || 'Registration failed'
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
        Create account
      </h1>

      <!-- Error -->
      <div
        v-if="error"
        class="mb-4 p-3 bg-red-100 text-red-600 rounded-lg text-sm"
      >
        {{ error }}
      </div>

      <!-- Form -->
      <form @submit.prevent="handleRegister" class="space-y-4">
        
        <!-- Name -->
        <div>
          <label class="block text-sm mb-1">Name</label>
          <input
            v-model="name"
            type="text"
            placeholder="Your name"
            class="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
          />
        </div>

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

        <!-- Confirm Password -->
        <div>
          <label class="block text-sm mb-1">Confirm Password</label>
          <input
            v-model="confirmPassword"
            type="password"
            placeholder="••••••••"
            class="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
          />
        </div>

        <!-- Submit -->
        <button
          type="submit"
          :disabled="loading"
          class="w-full bg-black text-white py-2 rounded-lg hover:opacity-90 transition disabled:opacity-50"
        >
          <span v-if="loading">Creating account...</span>
          <span v-else>Sign up</span>
        </button>
      </form>

      <!-- Footer -->
      <p class="text-sm text-center mt-6 text-gray-500">
        Already have an account?
        <NuxtLink to="/login" class="text-black font-medium">
          Sign in
        </NuxtLink>
      </p>
    </div>
  </div>
</template>