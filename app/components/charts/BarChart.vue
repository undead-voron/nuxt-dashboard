<script setup lang="ts">
import * as echarts from 'echarts'

const props = defineProps<{
  data: { name: string; tasks: number }[]
}>()

const chartRef = ref<HTMLElement | null>(null)
let chart: echarts.ECharts

const resizeHandler = () => chart?.resize()

onMounted(() => {
  if (!chartRef.value) return

  chart = echarts.init(chartRef.value)

  chart.setOption({
    tooltip: {},
    xAxis: {
      type: 'category',
      data: props.data.map(i => i.name),
    },
    yAxis: {
      type: 'value',
    },
    series: [
      {
        type: 'bar',
        data: props.data.map(i => i.tasks),
      },
    ],
  })

  window.addEventListener('resize', resizeHandler)
})

onUnmounted(() => {
  window.removeEventListener('resize', resizeHandler)
  chart?.dispose();
})
</script>

<template>
  <div ref="chartRef" class="w-full h-80"></div>
</template>