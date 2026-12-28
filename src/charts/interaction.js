import { computed, h, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { clamp } from './model.js'

/** 按图形族和指针坐标查找热点，返回编号或 -1。 */
function hit(s, event, svg) {
  if (!s.points.length || event.target.closest('[data-legend]')) return -1
  const direct = event.target.getAttribute('data-hit')
  if (direct !== null) return Number(direct)
  if ((!s.plot && s.kind !== 'radar') || s.kind === 'bar') return -1
  const rect = svg.getBoundingClientRect()
  const x = (event.clientX - rect.left) * s.width / rect.width
  const y = (event.clientY - rect.top) * s.height / rect.height
  const { plot, categories, points } = s
  if (y < s.top - 4 || y > s.bottom + 4 || (plot && (x < plot.left - 4 || x > plot.right + 4))) return -1
  const n = categories.length
  const i = plot ? clamp(Math.round((x - plot.first) / plot.spacing), 0, n - 1) :
    (Math.round(Math.atan2(x - s.cx, s.cy - y) * n / (Math.PI * 2)) + n) % n
  let best = i, distance = Infinity
  for (let j = i; j < points.length; j += n) {
    const pt = points[j]
    const d = Math.hypot(x - pt.x, y - pt.y)
    if (pt.item.value !== null && d < distance) { best = j; distance = d }
  }
  return best
}

/** 绑定单图交互状态，返回 SVG 事件、图例切换方法与提示层渲染器。 */
export function interaction(root, drawing, p, hidden, local, emit, slots) {
  const active = ref(-1), tip = ref(null)
  const current = computed(() => drawing.value.points[active.value])
  let frame, pending
  /** 更新热点并同步悬停事件，输入热点编号，无返回值。 */
  function select(index) {
    if (active.value === index) return
    active.value = index
    emit('item-hover', current.value?.item ?? null)
  }
  /** 清除未处理指针和高亮，无入参及返回值。 */
  function clear() {
    if (frame) cancelAnimationFrame(frame)
    frame = pending = null
    select(-1)
  }
  /** 切换指定系列或扇区的显隐并派发状态，无返回值。 */
  function toggle(id) {
    clear()
    const visible = hidden.value.includes(id)
    const hiddenIds = visible ? hidden.value.filter(k => k !== id) : [...hidden.value, id]
    if (p.hiddenIds === undefined) local.value = hiddenIds
    emit('update:hiddenIds', hiddenIds)
    emit('legend-change', { id, visible, hiddenIds })
  }
  /** 接收键盘事件，按类别或序列移动并激活当前项，无返回值。 */
  function key(event) {
    if (event.target !== event.currentTarget) return
    const { categories, points } = drawing.value
    if (!points.length) return
    const step = categories.length || 1
    const delta = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -step, ArrowDown: step }[event.key]
    if (!delta && event.key !== 'Enter') return
    event.preventDefault()
    if (!current.value) select(0)
    else if (delta) select((active.value + delta + points.length) % points.length)
    if (!delta) emit('item-click', current.value.item)
  }
  /** 接收指针移动，仅在下一帧解析最新坐标，无返回值。 */
  function move(event) {
    if (event.pointerType === 'touch') return
    pending = event
    if (!frame) frame = requestAnimationFrame(() => {
      frame = null
      select(hit(drawing.value, pending, root.value.firstElementChild))
    })
  }
  /** 接收鼠标或触摸合成的单击，命中后触发一次事件，无返回值。 */
  function click(event) {
    if (frame) cancelAnimationFrame(frame)
    frame = null
    select(hit(drawing.value, event, event.currentTarget))
    if (current.value) emit('item-click', current.value.item)
  }
  /** 依照当前热点定位浏览器顶层提示，返回布局完成任务。 */
  async function position() {
    await nextTick()
    const el = tip.value, pt = current.value
    if (!el || !pt || !el.isConnected) return
    if (el.showPopover && !el.matches(':popover-open')) el.showPopover()
    const rect = root.value.getBoundingClientRect()
    const x = rect.left + clamp(pt.x, 0, rect.width)
    const y = rect.top + clamp(pt.y, 0, rect.height)
    const left = x + el.offsetWidth + 18 > innerWidth ? x - el.offsetWidth - 12 : x + 12
    el.style.left = `${Math.max(4, Math.min(left, innerWidth - el.offsetWidth - 4))}px`
    el.style.top = `${Math.max(4, Math.min(y - el.offsetHeight / 2, innerHeight - el.offsetHeight - 4))}px`
  }
  watch(drawing, clear)
  watch([current, () => p.tooltip], position)
  watch(current, (pt, _, cleanup) => {
    if (!pt) return
    const outside = event => { if (!root.value?.contains(event.target)) clear() }
    const escape = event => { if (event.key === 'Escape') clear() }
    document.addEventListener('pointerdown', outside, true)
    document.addEventListener('keydown', escape, true)
    document.addEventListener('scroll', clear, true)
    cleanup(() => {
      document.removeEventListener('pointerdown', outside, true)
      document.removeEventListener('keydown', escape, true)
      document.removeEventListener('scroll', clear, true)
    })
  })
  onBeforeUnmount(() => { if (frame) cancelAnimationFrame(frame) })
  /** 按热点生成临时参考线与高亮，返回可排除的 SVG 覆盖层。 */
  function highlight() {
    const pt = current.value, s = drawing.value
    if (!pt) return null
    return h('g', { 'data-overlay': '', 'pointer-events': 'none' }, [
      s.plot && s.kind !== 'bar' && h('path', { d: `M${pt.x},${s.top}V${s.plot.floor}`, stroke: 'var(--k-muted)', 'stroke-dasharray': '3 3' }),
      pt.item.value !== null && h('circle', { cx: pt.x, cy: pt.y, r: 5, fill: pt.item.color, stroke: 'var(--k-surface)', 'stroke-width': 2 })
    ])
  }
  /** 按类别汇总可见系列，返回文本或自定义插槽提示。 */
  function tooltip() {
    const pt = current.value, s = drawing.value
    if (!pt || !p.tooltip) return null
    const group = []
    if (['line','area','radar'].includes(s.kind)) {
      for (let i = pt.item.dataIndex; i < s.points.length; i += s.categories.length) group.push(s.points[i])
    } else group.push(pt)
    return h('div', { ref: tip, role: 'tooltip', class: 'k-chart-tip', popover: 'manual', 'aria-live': 'polite' },
      slots.tooltip?.({ ...pt.item, items: group.map(t => t.item) }) ?? [
        pt.item.category != null && h('strong', String(pt.item.category)),
        ...group.map(t => h('div', [h('i', { style: { backgroundColor: t.item.color } }), `${t.item.name}：${t.content}`]))
      ])
  }
  return { toggle, highlight, tooltip, events: { tabindex: 0, onKeydown: key, onPointermove: move, onClick: click,
    onPointerleave: event => { if (event.pointerType !== 'touch') clear() }, onBlur: clear } }
}
