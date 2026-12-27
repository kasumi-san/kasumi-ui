import { h, onBeforeUnmount, onMounted, onUpdated, ref, Transition } from 'vue'

/** 根据当前文档的 CSS 动效开关判断是否需要减少运动；服务端不播放。 */
export function reducedMotion() {
  return typeof document === 'undefined' || getComputedStyle(document.documentElement).getPropertyValue('--k-reduce').trim() === '1'
}

/** 传入过渡名称和条件节点，返回支持离场的 Vue 过渡。 */
export function transition(name, child) {
  return h(Transition, { name, appear: true, css: !reducedMotion() }, () => child || null)
}

/** 按选择器跟踪选中项的相对位置和尺寸，返回应绑定到导航容器的引用。 */
export function useIndicator(selector = '[aria-selected=true], [aria-checked=true]') {
  const bar = ref(null)
  let observer
  let mutation
  let selected
  /** 将当前选项的几何信息写入 CSS 变量，无参数及返回值。 */
  function measure() {
    const root = bar.value
    const item = root?.querySelector(selector)
    if (!item?.offsetHeight) return root?.removeAttribute('data-indicator')
    const rect = item.getBoundingClientRect()
    const origin = root.getBoundingClientRect()
    const x = rect.left - origin.left + root.scrollLeft - root.clientLeft
    const y = rect.top - origin.top + root.scrollTop - root.clientTop
    // 只移动导航区域，避免切换标签或横竖屏时把页面一起滚动。
    if (root.scrollWidth > root.clientWidth && root.matches('.k-tabs, .k-segmented')) {
      const left = Math.max(x + rect.width - root.clientWidth, Math.min(x, root.scrollLeft))
      if (Math.abs(left - root.scrollLeft) > 1) {
        root.scrollTo({ left, behavior: selected && selected !== item && !reducedMotion() ? 'smooth' : 'instant' })
      }
    }
    selected = item
    for (const [key, value] of Object.entries({ x, y, w: rect.width, h: rect.height })) {
      root.style.setProperty(`--indicator-${key}`, `${value}px`)
    }
    root.dataset.indicator = ''
  }
  onMounted(() => {
    observer = new ResizeObserver(measure)
    observer.observe(bar.value)
    mutation = new MutationObserver(measure)
    mutation.observe(bar.value, { subtree: true, childList: true, attributes: true, attributeFilter: ['aria-current', 'aria-checked', 'aria-selected', 'hidden'] })
    measure()
  })
  onUpdated(measure)
  onBeforeUnmount(() => { observer?.disconnect(); mutation?.disconnect() })
  return bar
}
