<script setup lang="ts">
const { user }= useAuth()
// const user = ref({
//   name: 'Denis',
//   email: 'denis@example.com',
// })

const dropdownOpen = ref(false)

const toggleDropdown = () => {
  dropdownOpen.value = !dropdownOpen.value
}

const logout = async () => {
  await useAuth().logout()
  navigateTo('/login2')
}
</script>

<template>
  <header class="h-16 bg-white border-b flex items-center justify-between px-6">
    <!-- Left -->
    <div class="text-lg font-semibold">
      Dashboard
    </div>

    <!-- Right -->
    <div class="relative">
      <button
        @click="toggleDropdown"
        class="flex items-center gap-3 hover:bg-gray-100 px-3 py-2 rounded-lg"
      >
        <div class="w-8 h-8 bg-gray-300 rounded-full" />
        <span class="hidden md:block">{{ user.name }}</span>
      </button>

      <!-- Dropdown -->
      <div
        v-if="dropdownOpen"
        class="absolute right-0 mt-2 w-48 bg-white border rounded-lg shadow-lg"
      >
        <div class="p-3 border-b">
          <div class="font-medium">{{ user.name }}</div>
          <div class="text-sm text-gray-500">{{ user.email }}</div>
        </div>

        <NuxtLink
          to="/settings/profile"
          class="block px-4 py-2 hover:bg-gray-100"
        >
          Settings
        </NuxtLink>

        <button
          @click="logout"
          class="w-full text-left px-4 py-2 hover:bg-gray-100"
        >
          Logout
        </button>
      </div>
    </div>
  </header>
</template>