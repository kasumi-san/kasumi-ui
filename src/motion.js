import { h, onBeforeUnmount, onMounted, onUpdated, ref, Transition } from 'vue'

/** 根据当前文档的 CSS 动效开关判断是否需要减少运动；服务端不播放。 */
export function reducedMotion() {
  return typeof document === 'undefined' || getComputedStyle(document.documentElement).getPropertyValue('--k-reduce').trim() === '1'
}

/** 传入过渡名称和条件节点，返回支持离场的 Vue 过渡。 */
export function transition(name, child) {
  return h(Transition, { name, appear: true, css: !reducedMotion() }, () => child || null)
}

/** 跟踪选中项相对容器的位置和尺寸，返回应绑定到导航容器的引用。 */
export function useIndicator() {
  const bar = ref(null)
  let observer
  /** 将当前选项的几何信息写入 CSS 变量，无参数及返回值。 */
  function measure() {
    const root = bar.value
    const item = root?.querySelector('[aria-selected=true], [aria-checked=true]')
    if (!item) return root?.removeAttribute('data-indicator')
    for (const [key, value] of Object.entries({ x: item.offsetLeft, y: item.offsetTop, w: item.offsetWidth, h: item.offsetHeight })) {
      root.style.setProperty(`--indicator-${key}`, `${value}px`)
    }
    root.dataset.indicator = ''
  }
  onMounted(() => {
    observer = new ResizeObserver(measure)
    observer.observe(bar.value)
    measure()
  })
  onUpdated(measure)
  onBeforeUnmount(() => observer?.disconnect())
  return bar
}
