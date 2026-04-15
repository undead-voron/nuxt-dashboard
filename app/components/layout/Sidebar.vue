<script setup lang="ts">
import { useRoute } from 'vue-router'

const route = useRoute()

const links = [
  { name: 'Dashboard', to: '/dashboard' },
  { name: 'Tasks', to: '/tasks' },
  { name: 'Analytics', to: '/analytics' },
  { name: 'Bitcoin', to: '/bitcoin' },
  // { name: 'Team', to: '/team' },
  // { name: 'Settings', to: '/settings/profile' },
]

const isActive = (path: string) => route.path.startsWith(path)
</script>

<template>
  <aside class="h-screen w-64 bg-gray-900 text-white flex flex-col">
    <!-- Logo -->
    <div class="p-6 text-xl font-bold border-b border-gray-800">
      SaaS App
    </div>

    <!-- Nav -->
    <nav class="flex-1 p-4 space-y-2">
      <NuxtLink
        v-for="link in links"
        :key="link.to"
        :to="link.to"
        class="flex items-center gap-3 px-4 py-2 rounded-lg transition"
        :class="isActive(link.to)
          ? 'bg-gray-800 text-white'
          : 'text-gray-400 hover:bg-gray-800 hover:text-white'"
      >
        <span>{{ link.name }}</span>
      </NuxtLink>
    </nav>

    <!-- Footer -->
    <div class="p-4 border-t border-gray-800 text-sm text-gray-400">
      © 2026 SaaS
    </div>
  </aside>
</template>