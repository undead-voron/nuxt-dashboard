<template>
  <div class="p-6 space-y-6">

    <h1 class="text-2xl font-bold">Dashboard</h1>

    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">

      <div class="bg-white p-4 rounded-xl shadow">
        <h2 class="mb-2 font-semibold">Productivity</h2>
        <LineChart :data="data.tasksOverTime" />
      </div>

      <div class="bg-white p-4 rounded-xl shadow">
        <h2 class="mb-2 font-semibold">Task Status</h2>
        <PieChart :data="data.taskStatus" />
      </div>

      <div class="bg-white p-4 rounded-xl shadow md:col-span-2">
        <h2 class="mb-2 font-semibold">Team Activity</h2>
        <BarChart :data="data.teamActivity" />
      </div>

    </div>
  </div>
</template>
<script setup lang="ts">
import LineChart from '~/components/charts/LineChart.vue'
import PieChart from '~/components/charts/PieChart.vue'
import BarChart from '~/components/charts/BarChart.vue'

definePageMeta({
  layout: 'dashboard',
  middleware: ['auth'],
})
const { data } = await useAsyncData('dashboard', () =>
  $fetch('/api/dashboard/stats')
)
</script>