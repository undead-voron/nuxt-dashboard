<script setup lang="ts">
definePageMeta({
  layout: 'dashboard',
  middleware: ['auth'],
})

const prices = ref<number[]>([])
const times = ref<string[]>([])
const MAX_POINTS = 50

const { chartRef, init, setOption } = useChart()

let ws: WebSocket | null = null

onMounted(async () => {
  const res = await fetch(
    `https://api.binance.com/api/v3/aggTrades?symbol=BTCUSDT&endTime=${Date.now()}&startTime=${Date.now() - MAX_POINTS * 1000}`
  )
  const trades = await res.json()
  const filteredTrades = trades.reduce((acc, value) => {
    return acc.find(trade => value.T - trade.T < 1000) ? acc : [...acc, value]
  }, [])
  prices.value = filteredTrades.map((p: any) => parseFloat(p.p))
  times.value = filteredTrades.map((p: any) => new Date(p.T).toLocaleTimeString())

  console.log('time', times.value)
  init({
    title: { text: 'BTC/USDT Live Price' },
    tooltip: { trigger: 'axis' },
    xAxis: {
      type: 'category',
      data: times.value,
    },
    yAxis: { type: 'value', scale: true },
    series: [
      {
        type: 'line',
        data: prices.value,
        smooth: true,
        showSymbol: false,
      },
    ],
  })

  let lastUpdate = 0

  ws = new WebSocket('wss://stream.binance.com:9443/ws/btcusdt@trade')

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

    setOption({
      xAxis: { data: times.value },
      series: [{ data: prices.value }],
    })
  }
})

onUnmounted(() => ws?.close())
</script>

<template>
  <div class="p-6">
    <h1 class="text-2xl font-bold mb-4">Live Bitcoin Price</h1>
    <div ref="chartRef" class="w-full h-[500px] bg-white rounded-xl shadow" />
  </div>
</template>
