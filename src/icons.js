import { h } from 'vue'

const shapes = {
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

export const iconNames = Object.freeze(Object.keys(shapes))

export const KIcon = {
  props: { name: String, size: { type: Number, default: 18 }, color: String, strokeWidth: { type: Number, default: 1.8 }, animation: String, duration: Number },
  /** 按名称及尺寸返回统一线性图标。 */
  setup(props) {
    return () => h('svg', {
      class: ['k-icon', props.animation && `is-${props.animation}`], width: props.size, height: props.size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor',
      style: { color: props.color, '--k-icon-duration': props.duration && `${props.duration}ms` },
      'stroke-width': props.strokeWidth, 'stroke-linejoin': 'round', 'stroke-linecap': 'round', 'aria-hidden': true
    }, h('path', { d: shapes[props.name] ?? shapes.grid }))
  }
}
