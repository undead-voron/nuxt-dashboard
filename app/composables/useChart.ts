import * as echarts from 'echarts'

export const useChart = () => {
  const chartRef = ref<HTMLElement | null>(null)
  let chart: echarts.ECharts | null = null

  const init = (option: echarts.EChartsOption) => {
    if (!chartRef.value) return
    chart = echarts.init(chartRef.value)
    chart.setOption(option)
  }

  const setOption = (option: echarts.EChartsOption) => {
    chart?.setOption(option)
  }

  const resizeHandler = () => chart?.resize()

  onMounted(() => window.addEventListener('resize', resizeHandler))

  onUnmounted(() => {
    window.removeEventListener('resize', resizeHandler)
    chart?.dispose()
  })

  return { chartRef, init, setOption }
}
