import { computed, h, onBeforeUnmount, onMounted, ref, useId } from 'vue'
import { normalize } from './model.js'
import { fit } from './layout.js'
import { scene, text } from './scene.js'
import { interaction } from './interaction.js'
import { animateChart } from './animation.js'
import { exporters } from './export.js'

/** 将数字转换为像素，原样返回 CSS 长度。 */
function length(value) { return typeof value === 'number' ? `${value}px` : value }

/** 根据组件名、图形族和默认名称创建 Vue 组件。 */
export function chart(name, kind, fallback) {
  const spark = kind === 'spark', round = ['pie', 'donut'].includes(kind), radar = kind === 'radar'
  const enabled = { type: Boolean, default: true }
  return {
    name,
    emits: ['item-click', 'item-hover', 'legend-change', 'update:hiddenIds'],
    props: {
      tooltip: spark ? Boolean : enabled,
      animation: enabled, duration: { default: 600 }, updateDuration: { default: 300 },
      width: { default: '100%' }, height: { default: spark ? 48 : 320 }, title: String, ariaLabel: String,
      emptyText: { default: '暂无数据' }, palette: Array, tone: String, showLabel: Boolean, valueFormatter: Function,
      ...(!spark && { legend: { type: Boolean, default: undefined }, legendPosition: String, hiddenIds: Array }),
      ...(!spark && !round && { axis: enabled, grid: enabled }),
      ...(!round && !radar && { categories: Array, min: Number, max: Number }),
      ...(round || spark ? { data: Array } : { series: Array }),
      ...(round && { startAngle: Number, padAngle: Number, clockwise: enabled }),
      ...(kind === 'donut' && { innerRadius: Number, centerText: [String, Number] }),
      ...(radar && { indicators: Array, levels: Number }),
      ...(kind === 'bar' && { horizontal: Boolean, radius: { default: 4 }, gradient: enabled }),
      ...(['bar', 'area'].includes(kind) && { stacked: Boolean }),
      ...(!round && kind !== 'bar' && { fillOpacity: { default: .25 }, ...(!spark && { showPoint: enabled }) }),
      ...(['line', 'area', 'spark'].includes(kind) && { smooth: Boolean, connectNulls: Boolean, area: kind === 'area' ? enabled : Boolean, gradient: enabled }),
      ...(spark && { showLast: enabled })
    },
    /** 接收图表参数与插槽，返回响应式 SVG 渲染函数。 */
    setup(p, { slots, emit, expose }) {
      const uid = ref(`chart-${useId()}`)
      const root = ref(null)
      const size = ref({ width: typeof p.width === 'number' ? p.width : 640, height: typeof p.height === 'number' ? p.height : spark ? 48 : 320, font: 12 })
      let observer
      /** 按实际布局更新画布尺寸，无入参和返回值。 */
      function resize() {
        const { clientWidth: width, clientHeight: height } = root.value
        const font = Math.max(10, parseFloat(getComputedStyle(root.value).fontSize) * .85)
        if (width && height && (width !== size.value.width || height !== size.value.height || font !== size.value.font)) size.value = { width, height, font }
      }
      onMounted(() => {
        // 同页多个独立 Vue 应用可能使用相同的默认 idPrefix。
        const base = uid.value
        let suffix = 0
        while (document.getElementById(`${uid.value}-desc`) && !root.value.contains(document.getElementById(`${uid.value}-desc`))) {
          uid.value = `${base}-${++suffix}`
        }
        resize()
        observer = new ResizeObserver(resize)
        observer.observe(root.value)
      })
      onBeforeUnmount(() => observer?.disconnect())
      const model = computed(() => normalize(kind, p))
      const local = ref([])
      const hidden = computed(() => p.hiddenIds ?? local.value)
      const drawing = computed(() => scene(model.value, p, size.value, hidden.value, uid.value))
      const ui = interaction(root, drawing, p, hidden, local, emit, slots)
      animateChart(root, drawing, p)
      expose(exporters(root, drawing))
      const content = computed(() => {
        const s = drawing.value
        const { width, font, cx, cy } = s
        const empty = s.legend.length && s.legend.every(l => hidden.value.includes(l.row.id)) ? '点击图例恢复显示' : p.emptyText
        return h('g', [
            h('desc', { id: `${uid.value}-desc` }, s.empty ? empty : s.points.map(({ item, content }) => `${item.name} ${item.category ?? ''}: ${content}`).join('；')),
            p.title && text(cx, font * 1.1, fit(p.title, width - 8, font * 1.25), { 'font-size': font * 1.25, 'font-weight': 600 }),
            ...s.nodes, h('g', { 'clip-path': s.clip, 'data-marks': '' }, s.marks), ...s.labels,
            s.empty && !slots.empty && text(cx, cy, empty, { fill: 'var(--k-muted)' }),
            ...s.legend.map(({ row, label, x, y, size }) => h('g', { key: row.id, 'data-legend': '', role: 'button', tabindex: 0,
              'aria-label': row.name, 'aria-pressed': String(!hidden.value.includes(row.id)), opacity: hidden.value.includes(row.id) ? .45 : 1,
              onClick: e => { e.stopPropagation(); ui.toggle(row.id) }, onKeydown: e => {
                if (['Enter', ' '].includes(e.key)) { e.preventDefault(); if (!e.repeat) ui.toggle(row.id) }
              } }, [
              h('rect', { x: x - 6, y: y - font, width: size - 2, height: font * 2, fill: 'transparent' }),
              h('rect', { x, y: y - 5, width: 10, height: 10, rx: 2, fill: row.color }),
              text(x + 16, y, label, { 'text-anchor': 'start' })
            ]))
        ])
      })
      return () => {
        const s = drawing.value
        const { width, height, font, cy } = s
        const title = p.ariaLabel || p.title || fallback
        return h('div', { ref: root, class: 'k-chart', style: { width: length(p.width), height: length(p.height) } }, [
          h('svg', { ...ui.events, viewBox: `0 0 ${width} ${height}`, role: 'group', 'aria-label': title, 'aria-describedby': `${uid.value}-desc`, 'font-size': font, fill: 'var(--k-text)' }, [content.value, ui.highlight()]),
          ui.tooltip(),
          s.empty && slots.empty && h('div', { class: 'k-chart-empty', style: { top: `${cy}px` } }, slots.empty())
        ])
      }
    }
  }
}
