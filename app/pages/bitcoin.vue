<script setup lang="ts">
import * as echarts from 'echarts'

definePageMeta({
  layout: 'dashboard',
  middleware: ['auth'],
})

const chartRef = ref<HTMLElement | null>(null)

let chart: echarts.ECharts | null = null
let ws: WebSocket | null = null

const prices = ref<number[]>([])
const times = ref<string[]>([])

const MAX_POINTS = 50

onMounted(async () => {
  if (!chartRef.value) return

  // fetch initial prices
  const res = await fetch(
    `https://api.binance.com/api/v3/trades?symbol=BTCUSDT&limit=${MAX_POINTS}`
  )

  // map price objects to simple numbers for initial chart
  prices.value = (await res.json()).map(p => parseFloat(p.price))

  // init chart
  chart = echarts.init(chartRef.value)

  chart.setOption({
    title: {
      text: 'BTC/USDT Live Price',
    },
    tooltip: { trigger: 'axis' },
    xAxis: {
      type: 'category',
      data: times.value,
    },
    yAxis: {
      type: 'value',
       scale: true,
    },
    series: [
      {
        type: 'line',
        data: prices.value,
        smooth: true,
        showSymbol: false,
      },
    ],
  })

  // WebSocket connection
  ws = new WebSocket(
    'wss://stream.binance.com:9443/ws/btcusdt@trade'
  )

  let lastUpdate = 0

  ws.onmessage = (event) => {
    const msg = JSON.parse(event.data)
    const price = parseFloat(msg.p)

    const now = Date.now()
    if (now - lastUpdate < 1000) return
    lastUpdate = now

    const time = new Date(msg.T).toLocaleTimeString()

    prices.value.push(price)
    times.value.push(time)

    if (prices.value.length > MAX_POINTS) {
      prices.value.shift()
      times.value.shift()
    }

    chart?.setOption({
      xAxis: { data: times.value },
      series: [{ data: prices.value }],
    })
  }

  const resize = () => chart?.resize()
  window.addEventListener('resize', resize)

  onUnmounted(() => {
    ws?.close()
    window.removeEventListener('resize', resize)
    chart?.dispose()
  })
})
</script>

<template>
  <div class="p-6">
    <h1 class="text-2xl font-bold mb-4">Live Bitcoin Price</h1>

    <div ref="chartRef" class="w-full h-[500px] w-[500px] bg-white rounded-xl shadow" />
  </div>
</template>