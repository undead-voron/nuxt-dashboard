<script setup lang="ts">
const props = defineProps<{
  data: { name: string; tasks: number }[]
}>()

const { chartRef, init } = useChart()

onMounted(() => {
  init({
    tooltip: {},
    xAxis: {
      type: 'category',
      data: props.data.map(i => i.name),
    },
    yAxis: { type: 'value' },
    series: [
      {
        type: 'bar',
        data: props.data.map(i => i.tasks),
      },
    ],
  })
})
</script>

<template>
  <div ref="chartRef" class="w-full h-80"></div>
</template>
