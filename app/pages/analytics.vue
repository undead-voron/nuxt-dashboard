<script setup lang="ts">
import { computed } from 'vue'
import { useApi } from '~/composables/useApi'
import LineChart from '~/components/charts/LineChart.vue'
import BarChart from '~/components/charts/BarChart.vue'

definePageMeta({
  layout: 'dashboard',
  middleware: ['auth'],
})

const { request } = useApi()

const { data, pending, error } = await useAsyncData('analytics', () =>
  request('/api/analytics')
)

// fallback
const analytics = computed(() => data.value || {
  total: 0,
  completed: 0,
  completionRate: 0,
  byStatus: { pending: 0, in_progress: 0, done: 0 },
  completedByDate: []
})

const byStatusChartData = computed(() => {
  const s = analytics.value.byStatus
  return [
    { name: 'Pending', tasks: s.pending },
    { name: 'In Progress', tasks: s.in_progress },
    { name: 'Done', tasks: s.done },
  ]
})
</script>

<template>
  <div class="p-6 space-y-6">
    <h1 class="text-2xl font-bold">Analytics</h1>

    <div v-if="pending">Loading...</div>

    <div v-else-if="error" class="text-red-500">
      Failed to load analytics
    </div>

    <div v-else class="space-y-6">

      <div class="grid grid-cols-4 gap-4">
        <div class="p-4 bg-white rounded-xl shadow">
          <div class="text-sm text-gray-500">Total</div>
          <div class="text-xl font-semibold">{{ analytics.total }}</div>
        </div>

        <div class="p-4 bg-white rounded-xl shadow">
          <div class="text-sm text-gray-500">Completed</div>
          <div class="text-xl font-semibold">{{ analytics.completed }}</div>
        </div>

        <div class="p-4 bg-white rounded-xl shadow">
          <div class="text-sm text-gray-500">Completion Rate</div>
          <div class="text-xl font-semibold">
            {{ (analytics.completionRate * 100).toFixed(0) }}%
          </div>
        </div>

        <div class="p-4 bg-white rounded-xl shadow">
          <div class="text-sm text-gray-500">Pending</div>
          <div class="text-xl font-semibold">
            {{ analytics.byStatus.pending }}
          </div>
        </div>
      </div>

      <LineChart :data="analytics.completedByDate" />

      <BarChart :data="byStatusChartData" />

    </div>
  </div>
</template>