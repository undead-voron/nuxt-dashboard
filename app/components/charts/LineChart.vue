<script setup lang="ts">
const props = defineProps<{
  data: { date: string; value: number }[]
}>()

const { chartRef, init } = useChart()

onMounted(() => {
  init({
    tooltip: { trigger: 'axis' },
    xAxis: {
      type: 'category',
      data: props.data.map(i => i.date),
    },
    yAxis: { type: 'value' },
    series: [
      {
        type: 'line',
        data: props.data.map(i => i.value),
        smooth: true,
        showSymbol: false,
      },
    ],
  })
})
</script>

<template>
  <div ref="chartRef" class="w-full h-80"></div>
</template>
