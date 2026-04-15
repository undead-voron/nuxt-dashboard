<script setup lang="ts">
const props = defineProps<{
  data: { name: string; value: number }[]
}>()

const { chartRef, init } = useChart()

onMounted(() => {
  init({
    tooltip: {},
    series: [
      {
        type: 'pie',
        radius: '70%',
        data: props.data,
      },
    ],
  })
})
</script>

<template>
  <div ref="chartRef" class="w-full h-80"></div>
</template>
