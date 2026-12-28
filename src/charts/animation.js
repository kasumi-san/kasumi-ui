import { nextTick, onBeforeUnmount, onMounted, watch } from 'vue'
import { reducedMotion } from '../motion.js'
import { sector } from './geometry.js'

/** 将路径转为 CSS 动画值，返回 path() 字符串。 */
function path(d) { return `path("${d}")` }

/** 绑定图表动效；动画仅覆盖呈现层，SVG 属性始终存储最终几何。 */
export function animateChart(root, drawing, p) {
  const running = new Set()
  let preference, observer, mounted = false, revision = 0
  /** 结束当前动画并释放引用，无入参和返回值。 */
  function stop() {
    for (const animation of running) animation.cancel()
    running.clear()
  }
  /** 动效偏好变化时同步至终态，无入参和返回值。 */
  function preferenceChanged() {
    if (reducedMotion()) stop()
  }
  /** 为指定节点播放关键帧，按入场或更新时长执行，无返回值。 */
  function play(el, frames, enter) {
    const ms = enter ? p.duration : p.updateDuration
    const duration = Number.isFinite(ms) ? ms : enter ? 600 : 300
    if (duration <= 0 || !el.animate) return
    const easing = getComputedStyle(root.value).getPropertyValue('--k-ease-out').trim() || 'ease-out'
    const animation = el.animate(frames, { duration, easing })
    running.add(animation)
    animation.onfinish = () => running.delete(animation)
  }
  /** 读取当前画布，按图形族应用入场关键帧，无入参和返回值。 */
  function enter() {
    const s = drawing.value
    if (!mounted || !p.animation || reducedMotion() || s.empty) return
    const group = root.value.querySelector('[data-marks]')
    if (s.kind === 'bar') {
      for (const bar of group.querySelectorAll('path')) {
        const { from } = s.points[bar.dataset.hit]
        const transformOrigin = s.plot.horizontal ? `${from}px 0px` : `0px ${from}px`
        play(bar, [{ transformOrigin, transform: s.plot.horizontal ? 'scaleX(0)' : 'scaleY(0)' }, { transformOrigin, transform: 'scale(1)' }], true)
      }
    } else if (s.kind === 'radar') {
      const transformOrigin = `${s.cx}px ${s.cy}px`
      play(group, [{ transformOrigin, transform: 'scale(0)' }, { transformOrigin, transform: 'scale(1)' }], true)
    } else if (!s.plot) {
      for (const el of group.children) {
        const [x,y,r,inner,start,span] = s.points[el.dataset.hit].args
        play(el, Array.from({ length: 25 }, (_, i) => ({ d: path(sector(x,y,r,inner,start,span * (i || .0001) / 24)) })), true)
      }
    } else {
      for (const row of group.children) play(row, [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)' }], true)
    }
  }
  watch(drawing, async (s, old) => {
    if (!mounted) return
    const version = ++revision
    const compatible = s.width === old.width && s.height === old.height && s.plot?.horizontal === old.plot?.horizontal &&
      s.categories.length === old.categories.length && s.categories.every((c,i) => c === old.categories[i])
    const previous = new Map()
    if (compatible && !s.empty && p.animation && !reducedMotion() && (!Number.isFinite(p.updateDuration) || p.updateDuration > 0)) {
      for (const el of root.value.querySelectorAll('[data-marks] path,[data-marks] circle')) {
        const style = getComputedStyle(el)
        previous.set(el, el.localName === 'path' ? { d: style.d } : { cx: style.cx, cy: style.cy })
      }
    }
    stop()
    if (!previous.size) return
    await nextTick()
    if (!mounted || version !== revision || !p.animation || reducedMotion()) return
    for (const [el, before] of previous) {
      if (!el.isConnected) continue
      const style = getComputedStyle(el)
      const after = el.localName === 'path' ? { d: style.d } : { cx: style.cx, cy: style.cy }
      if (Object.keys(before).some(k => before[k] !== after[k])) play(el, [before, after], false)
    }
  })
  watch(() => [p.animation, p.duration, p.updateDuration], () => stop())
  onMounted(async () => {
    preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    preference.addEventListener('change', preferenceChanged)
    observer = new MutationObserver(preferenceChanged)
    observer.observe(document.documentElement, { attributeFilter: ['data-k-motion', 'class', 'style'] })
    mounted = true
    await nextTick()
    enter()
  })
  onBeforeUnmount(() => {
    mounted = false
    stop()
    preference?.removeEventListener('change', preferenceChanged)
    observer?.disconnect()
  })
}
