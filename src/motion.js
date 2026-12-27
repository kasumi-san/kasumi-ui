import { h, onBeforeUnmount, onMounted, onUpdated, ref, Transition } from 'vue'

let motion
let preference
let mode

/** 使偏好缓存失效，下次读取时再计算样式，无入参和返回值。 */
function invalidate() { motion = undefined }

/** 根据当前文档的 CSS 动效开关判断是否需要减少运动；服务端不播放。 */
export function reducedMotion() {
  if (typeof document === 'undefined') return true
  const root = document.documentElement
  if (!preference) {
    preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    preference.addEventListener('change', invalidate)
    new MutationObserver(invalidate).observe(root, { attributeFilter: ['class', 'style', 'data-k-motion', 'data-k-theme'] })
  }
  if (motion === undefined || mode !== root.dataset.kMotion) {
    mode = root.dataset.kMotion
    motion = getComputedStyle(root).getPropertyValue('--k-reduce').trim() === '1'
  }
  return motion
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
  let frame
  /** 同帧多次失效只测量一次，无入参和返回值。 */
  function schedule() {
    if (!frame) frame = requestAnimationFrame(() => { frame = 0; measure() })
  }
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
      const name = `--indicator-${key}`
      if (root.style.getPropertyValue(name) !== `${value}px`) root.style.setProperty(name, `${value}px`)
    }
    if (!root.hasAttribute('data-indicator')) root.dataset.indicator = ''
  }
  onMounted(() => {
    observer = new ResizeObserver(schedule)
    observer.observe(bar.value)
    mutation = new MutationObserver(schedule)
    mutation.observe(bar.value, { subtree: true, childList: true, attributes: true, attributeFilter: ['aria-current', 'aria-checked', 'aria-selected', 'hidden'] })
    measure()
  })
  onUpdated(schedule)
  onBeforeUnmount(() => { cancelAnimationFrame(frame); observer?.disconnect(); mutation?.disconnect() })
  return bar
}
