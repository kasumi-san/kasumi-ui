import { computed, h, inject, shallowRef } from 'vue'
import { commonShapes } from './common-icons.js'
import { normalizeIcon, registryKey } from './icon-registry.js'
export { createIconRegistry } from './icon-registry.js'

const shapes = {
  ...commonShapes,
  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  book: 'M12 6C9 4 6 4 2 4v15q6-1 10 1 4-2 10-1V4q-6 0-10 2v14',
  sliders: 'M3 7h4m4 0h10M3 17h10m4 0h4M7 4h4v6H7zM13 14h4v6h-4z',
  search: 'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0zM16 16l5 5',
  moon: 'M21 14A9 9 0 0 1 10 3a9 9 0 1 0 11 11z',
  sun: 'M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0zM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
  down: 'M6 9l6 6 6-6', arrow: 'M4 12h16m-6-6 6 6-6 6',
  button: 'M5 8 3 6m7-1V2M5 13l-3 1M15 6l2-2M8 9l5 13 2-6 6-2z',
  color: 'M12 3a9 9 0 0 0 0 18c4 0-1-5 3-5h2c7 0 5-13-5-13ZM7 12h.5M9 8h.5M14 7h.5M17 10h.5',
  border: 'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5M4 12h.1M20 12h.1M12 4h.1M12 20h.1',
  container: 'M3 4h18v16H3zM3 9h18M9 9v11', layout: 'M3 4h7v16H3zM14 4h7v7h-7zM14 15h7v5h-7z',
  link: 'M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-2 2M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l2-2',
  text: 'M4 8V5h16v3m-8-3v15m-4 0h8', divider: 'M3 12h18M9 4l3 3 3-3M9 20l3-3 3 3',
  space: 'M3 4v16M21 4v16M6 12h12m-9-3-3 3 3 3m6-6 3 3-3 3',
  input: 'M8 6H3v12h5M16 6h5v12h-5M10 3h4m-2 0v18m-2 0h4',
  select: 'M3 5h18v14H3zM13 11l2 2 2-2M6 12h3',
  radio: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0zM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  checkbox: 'M4 4h16v16H4zM8 12l3 3 5-6', switch: 'M8 6h8a6 6 0 0 1 0 12H8A6 6 0 0 1 8 6zM10 12a2 2 0 1 1-4 0 2 2 0 0 1 4 0z',
  slider: 'M2 12h8m8 0h4m-4 0a4 4 0 1 1-8 0 4 4 0 1 1 8 0z',
  table: 'M3 4h18v16H3zM3 9h18M3 15h18M10 9v11',
  tag: 'M3 4h9l10 10-8 8L3 11zM8 8h.5', card: 'M3 4h18v16H3zM3 9h18',
  tabs: 'M3 6h6m3 0h3m3 0h3M3 10h18v10H3z', pagination: 'M7 8l-4 4 4 4M17 8l4 4-4 4M12 9v6',
  alert: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0zM12 11v5m0-9v.5',
  dialog: 'M3 4h18v13H9l-5 4v-4H3zM7 10h10',
  code: 'M7 7l-5 5 5 5m10-10 5 5-5 5M14 4l-4 16', copy: 'M9 9h11v12H9zM5 15H3V3h11v2',
  plus: 'M12 5v14M5 12h14', edit: 'M4 16 16 4l4 4-12 12H4zM13 7l4 4',
  trash: 'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',
  download: 'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5', check: 'M5 12l5 5L20 7',
  star: 'M12 2l3 7 7 .5-5.5 5 2 7-6.5-4-6.5 4 2-7L2 9.5 9 9z',
  heart: 'M12 21 3 12C-2 5 7 0 12 7c5-7 14-2 9 5z', menu: 'M3 6h18M3 12h18M3 18h18',
  up: 'M6 15l6-6 6 6', close: 'M6 6l12 12M6 18 18 6',
  rocket: 'M8 10Q12 3 21 3q0 9-7 13l-6-6zM8 10H3l4-5 5 .5M14 16v5l5-4-.5-5M7 15q-4 1-4 6 5 0 6-4M16 8h.1'
}

// 保留原始樱花的五瓣轮廓和渐变，图片场景与图标共用同一份定义。
const petal = 'M20 18C15 14 11 7 17 2l3 3 3-3c6 5 2 12-3 16Z'
const rotations = [0, 72, 144, 216, 288]
const sakuraSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" width="40" height="40">
  <defs><linearGradient id="g" x2="0.9" y2="1"><stop stop-color="#77cbff"/><stop offset="1" stop-color="#336bff"/></linearGradient></defs>
  <g fill="url(#g)">${rotations.map(angle => `<path transform="rotate(${angle} 20 20)" d="${petal}"/>`).join('')}</g>
</svg>`
export const sakuraUrl = `data:image/svg+xml,${encodeURIComponent(sakuraSvg)}`

/** 根据渐变开关返回原始渐变或继承文字色的樱花节点。 */
function sakuraShape(gradient) {
  if (gradient) return h('image', { href: sakuraUrl, width: 40, height: 40 })
  return h('g', { fill: 'currentColor', stroke: 'none' }, rotations.map(angle => h('path', {
    transform: `rotate(${angle} 20 20)`, d: petal
  })))
}

// 其余特色图标沿用 24 × 24 线性画布。
const kasumiShapes = {
  flower: 'M12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 1 0 0-5ZM8 6.5a4 4 0 0 1 8 0c5-1.4 7.5 5.8 2.2 7.7 3 4.6-3.3 9.1-6.2 4.5-2.9 4.6-9.2.1-6.2-4.5C.5 12.3 3 5.1 8 6.5Z',
  sparkles: 'M10 4Q11 12 18 13Q11 14 10 22Q9 14 2 13Q9 12 10 4ZM18 2v6m-3-3h6M19 17v4m-2-2h4',
  'magic-wand': 'M3 18 14 7l3 3L6 21zM11 10l3 3M6 2v6M3 5h6M19 14v6m-3-3h6M19 5l2-2',
  ribbon: 'M10 9Q2 1 2 9t8 3M14 9q8-8 8 0t-8 3M10 8h4v5h-4zM9 13l-5 6 4-.5L10 21l2-8 2 8 2-2.5 4 .5-5-6',
  crown: 'M4 16 2 6l6 4 4-7 4 7 6-4-2 10zM5 20h14M12 11v1',
  'cat-paw': 'M7 16Q12 7 17 16c3 5-1 6-5 4-4 2-8 1-5-4ZM10.5 5.5a2 2.8 0 1 1-4 0 2 2.8 0 1 1 4 0ZM17.5 5.5a2 2.8 0 1 1-4 0 2 2.8 0 1 1 4 0ZM5.5 11a1.8 2.4 0 1 1-3.6 0 1.8 2.4 0 1 1 3.6 0ZM22.1 11a1.8 2.4 0 1 1-3.6 0 1.8 2.4 0 1 1 3.6 0Z',
  gamepad: 'M7 6h10q3 0 4 5l1 5q.4 5-4 2l-3-3H9l-3 3q-4.4 3-4-2l1-5q1-5 4-5ZM6 11h4M8 9v4M15 12h.1M18 10h.1',
  sword: 'M8 13 17 4l4-1-1 5-9 9M5 11l8 8M9 15l-5 5m-1-1 2 2',
  shield: 'M12 2q4 3 9 3v5q0 7-9 12-9-5-9-12V5q5 0 9-3ZM12 7l3 4-3 4-3-4z',
  potion: 'M8 3h8M9 3v5a7 7 0 1 0 6 0V3M9 6h6M5 14c5-4 9 4 14 0M10 17h.1',
  crystal: 'M12 2 4 8l2 9 6 5 6-5 2-9zM4 8l5 2h6l5-2M9 10l3-8 3 8-3 12z',
  treasure: 'M3 11V9a5 5 0 0 1 5-5h8a5 5 0 0 1 5 5v11H3zM3 11h7m4 0h7M10 10h4v5h-4zM7 5v6m10-6v6M7 15v5m10-5v5',
  'save-game': 'M3 3h14l4 4v14H3zM8 3v6h8V3M13 5v1M8 15h4m-2-2v4M16 15h.1',
  dialogue: 'M6 4h12a4 4 0 0 1 4 4v6a4 4 0 0 1-4 4h-6l-5 3v-3H6a4 4 0 0 1-4-4V8a4 4 0 0 1 4-4ZM7 11h.2m4.7 0h.2m4.7 0h.2',
  'skip-forward': 'M3 6l8 6-8 6zM11 6l8 6-8 6zM21 5v14',
  'auto-play': 'M20 8A9 9 0 0 0 4 7L2 10m0-5v5h5M4 16a9 9 0 0 0 16 1l2-3m0 5v-5h-5M10 8l6 4-6 4z',
  backlog: 'M3 5h12M3 10h6M3 15h3M22 16a6 6 0 1 1-12 0 6 6 0 1 1 12 0ZM16 13v3l2 1',
  affection: 'M21 11q0 1.5-2 3L12 21 4 13C-1 7 6 1 12 8l1-1M18 2v7m-3.5-3.5h7M7 11l2 2',
  achievement: 'M6 3h12v5a6 6 0 0 1-12 0zM6 5H2q0 6 5 6M18 5h4q0 6-5 6M12 14v6m-5 0h10M12 6v4m-2-2h4'
}

export const kasumiIconNames = Object.freeze(['sakura', ...Object.keys(kasumiShapes)])
export const iconNames = Object.freeze([...Object.keys(shapes), ...kasumiIconNames])

/** 将组件来源和图标属性转换为仅含外观参数的子节点。 */
function componentIcon(component, props) {
  const options = component.props ?? {}
  const attrs = { style: { width: '100%', height: '100%' } }
  for (const key of ['size', 'color', 'strokeWidth']) {
    if (props[key] != null && (Array.isArray(options) ? options.includes(key) : Object.hasOwn(options, key))) attrs[key] = props[key]
  }
  return h(component, attrs)
}

export const KIcon = {
  props: { source: null, name: String, size: { type: Number, default: 18 }, color: String, gradient: Boolean, strokeWidth: { type: Number, default: 1.8 }, animation: String, duration: Number },
  /** 根据名称、尺寸与动效配置返回装饰性 SVG 图标。 */
  setup(props) {
    const registry = inject(registryKey, null)
    const source = computed(() => props.source == null ? registry?.get(props.name) : normalizeIcon(props.source))
    const failed = shallowRef(null)
    return () => {
      const icon = source.value
      const name = props.source == null && typeof props.name === 'string' ? props.name : ''
      const sakura = name === 'sakura'
      const gradient = sakura && props.gradient && !props.color
      const attrs = {
        class: ['k-icon', { 'k-icon-sakura': gradient }, props.animation && `is-${props.animation}`],
        style: { color: props.color, '--k-icon-duration': props.duration && `${props.duration}ms` },
        'aria-hidden': true
      }
      if (icon?.component || (icon?.src && failed.value !== icon)) {
        attrs.style.width = attrs.style.height = `${props.size}px`
        const child = icon.component ? componentIcon(icon.component, props) : h('img', {
          key: icon.src, src: icon.src, alt: '', onError: () => { if (source.value === icon) failed.value = icon }
        })
        return h('span', { ...attrs, class: [attrs.class, 'k-icon-external'] }, child)
      }
      const path = Object.hasOwn(shapes, name) ? shapes[name] : Object.hasOwn(kasumiShapes, name) ? kasumiShapes[name] : shapes.grid
      const fill = icon?.mode === 'fill'
      return h('svg', {
        ...attrs, width: props.size, height: props.size, viewBox: sakura ? '0 0 40 40' : icon?.viewBox ?? '0 0 24 24',
        fill: fill ? 'currentColor' : 'none', stroke: fill ? 'none' : 'currentColor',
        'stroke-width': props.strokeWidth, 'stroke-linejoin': 'round', 'stroke-linecap': 'round'
      }, sakura ? sakuraShape(gradient) : (icon?.paths ?? [path]).map(d => h('path', { d })))
    }
  }
}
