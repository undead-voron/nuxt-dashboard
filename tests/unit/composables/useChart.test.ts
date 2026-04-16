import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { defineComponent, nextTick } from 'vue'

vi.mock('echarts', () => ({
  init: vi.fn(() => ({
    setOption: vi.fn(),
    resize: vi.fn(),
    dispose: vi.fn(),
  })),
}))

import * as echarts from 'echarts'
import { useChart } from '../../../app/composables/useChart'

// Mount a minimal component so Vue lifecycle hooks fire correctly
function mountChartComponent() {
  let api: ReturnType<typeof useChart>

  const wrapper = mount(
    defineComponent({
      setup() {
        api = useChart()
        return api
      },
      template: '<div ref="chartRef" style="width:400px;height:300px"></div>',
    }),
  )

  return { wrapper, api: api! }
}

const MOCK_OPTION = { series: [{ type: 'bar', data: [1, 2, 3] }] } as any

describe('useChart', () => {
  beforeEach(() => {
    vi.mocked(echarts.init).mockReturnValue({
      setOption: vi.fn(),
      resize: vi.fn(),
      dispose: vi.fn(),
    } as any)
  })

  it('exposes chartRef, init, and setOption', () => {
    const { api } = mountChartComponent()
    expect(api.chartRef).toBeDefined()
    expect(typeof api.init).toBe('function')
    expect(typeof api.setOption).toBe('function')
  })

  it('calls echarts.init with the bound DOM element', async () => {
    const { api, wrapper } = mountChartComponent()
    await nextTick()

    api.init(MOCK_OPTION)

    expect(echarts.init).toHaveBeenCalledWith(wrapper.element)
  })

  it('calls setOption on the chart instance after init', async () => {
    const mockChart = { setOption: vi.fn(), resize: vi.fn(), dispose: vi.fn() }
    vi.mocked(echarts.init).mockReturnValue(mockChart as any)

    const { api } = mountChartComponent()
    await nextTick()

    api.init(MOCK_OPTION)
    expect(mockChart.setOption).toHaveBeenCalledWith(MOCK_OPTION)
  })

  it('setOption updates an already-initialized chart', async () => {
    const mockChart = { setOption: vi.fn(), resize: vi.fn(), dispose: vi.fn() }
    vi.mocked(echarts.init).mockReturnValue(mockChart as any)

    const { api } = mountChartComponent()
    await nextTick()

    api.init(MOCK_OPTION)
    const updatedOption = { series: [{ type: 'line', data: [4, 5, 6] }] } as any
    api.setOption(updatedOption)

    expect(mockChart.setOption).toHaveBeenCalledTimes(2)
    expect(mockChart.setOption).toHaveBeenLastCalledWith(updatedOption)
  })

  it('does nothing on init when chartRef is not bound', () => {
    // Call init without mounting — chartRef.value will be null
    let api!: ReturnType<typeof useChart>
    mount(defineComponent({
      setup() { api = useChart(); return api },
      template: '<div></div>', // no ref binding
    }))

    api.init(MOCK_OPTION)
    expect(echarts.init).not.toHaveBeenCalled()
  })

  it('disposes the chart instance on unmount', async () => {
    const mockChart = { setOption: vi.fn(), resize: vi.fn(), dispose: vi.fn() }
    vi.mocked(echarts.init).mockReturnValue(mockChart as any)

    const { api, wrapper } = mountChartComponent()
    await nextTick()

    api.init(MOCK_OPTION)
    wrapper.unmount()

    expect(mockChart.dispose).toHaveBeenCalledOnce()
  })

  it('calls chart.resize when the window resize event fires', async () => {
    const mockChart = { setOption: vi.fn(), resize: vi.fn(), dispose: vi.fn() }
    vi.mocked(echarts.init).mockReturnValue(mockChart as any)

    const { api } = mountChartComponent()
    await nextTick()
    api.init(MOCK_OPTION)

    window.dispatchEvent(new Event('resize'))

    expect(mockChart.resize).toHaveBeenCalledOnce()
  })

  it('removes the resize listener on unmount', async () => {
    const mockChart = { setOption: vi.fn(), resize: vi.fn(), dispose: vi.fn() }
    vi.mocked(echarts.init).mockReturnValue(mockChart as any)

    const { api, wrapper } = mountChartComponent()
    await nextTick()
    api.init(MOCK_OPTION)

    wrapper.unmount()
    window.dispatchEvent(new Event('resize'))

    // resize should NOT have been called after unmount
    expect(mockChart.resize).not.toHaveBeenCalled()
  })
})
