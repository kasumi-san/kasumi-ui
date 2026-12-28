import { h } from 'vue'
import { clamp, layers, scale } from './model.js'
import { barPath, curve, polar, sector, segments, slices } from './geometry.js'
import { fit, layout, measure } from './layout.js'

const muted = 'var(--k-muted)', line = 'var(--k-line)'
/** 根据坐标、内容和额外属性生成 SVG 文字节点。 */
export function text(x, y, value, attrs = {}) {
  return h('text', { x, y, 'text-anchor': 'middle', 'dominant-baseline': 'central', ...attrs }, String(value))
}

/** 根据交互上下文与格式化器生成纯文本值。 */
export function format(item, p) {
  return item.value === null ? '—' : String(p.valueFormatter?.(item.value, item) ?? item.value)
}

/** 生成当前可见数据对应的图元、交互热点与等价文本。 */
export function scene(model, p, size, hidden, uid) {
  const { categories, round, radar, kind, spark } = model
  const rows = model.rows.filter(r => !hidden.includes(r.id))
  const box = layout(model, p, size)
  const { width, font, top, bottom, cx, cy } = box
  const nodes = [], marks = [], points = [], labels = [], occupied = []
  const total = round ? rows.reduce((sum, row) => sum + row.values[0], 0) : null
  const empty = round ? !total : !rows.some(r => r.values.some(v => v !== null))
  const result = { ...box, empty, nodes, marks, points, labels, total, categories, kind }
  if (empty) return result
  /** 将行、下标和屏幕坐标映射为可访问的数据项，返回热点编号。 */
  function add(row, i, x, y, extra = {}) {
    const value = row.values[i]
    const item = { id: spark ? null : row.id, name: row.name, seriesIndex: round || spark ? null : row.index,
      dataIndex: round ? row.index : i, category: round ? null : categories[i], value,
      percent: round ? value / total * 100 : null, color: row.color }
    const formatted = format(item, p)
    const content = round ? `${formatted} (${+item.percent.toFixed(1)}%)` : formatted
    return points.push({ item, x, y, content, ...extra }) - 1
  }
  /** 尝试放入不重叠且在绘图区内的数据标签，无返回值。 */
  function label(index, x, y) {
    if (!p.showLabel) return
    const { item, content } = points[index]
    const value = round && !p.valueFormatter ? `${+item.percent.toFixed(1)}%` : content
    const half = measure(value, font) / 2 + 3
    if (x < half || x + half > width || y < top - font / 2 || y > bottom + font / 2) return
    if (occupied.some(b => Math.abs(x - b.x) < half + b.half && Math.abs(y - b.y) < font * 1.3)) return
    occupied.push({ x, y, half })
    labels.push(text(x, y, value, { stroke: 'var(--k-surface)', 'stroke-width': 3, 'paint-order': 'stroke' }))
  }
  const count = categories.length
  if (round || radar) {
    const radius = Math.max(1, Math.min(width / 2 - (radar ? Math.min(width * .21, font * 6) : 4), (bottom - top) / 2 - (radar && p.axis ? font * 1.6 : 0)))
    if (round) {
      const inner = kind === 'pie' ? 0 : radius * clamp(p.innerRadius, 0, .95, .65)
      for (const { row, start, span } of slices(rows, total, p)) {
        const [x, y] = polar(cx, cy, (radius + inner) * .5, start + span / 2)
        const args = [cx, cy, radius, inner, start, span]
        const index = add(row, 0, x, y, { args })
        marks.push(h('path', { key: row.id, d: sector(...args), fill: row.color, 'data-hit': index }))
        label(index, x, y)
      }
      if (inner) {
        const value = p.centerText ?? +total.toPrecision(12)
        labels.push(text(cx, cy, fit(value, inner * 1.8, font * 1.45), { 'font-size': font * 1.45, 'font-weight': 600 }))
      }
    } else {
      const vertex = (i, r) => polar(cx, cy, r, i * 360 / count)
      const levels = Math.round(clamp(p.levels, 1, 20, 5))
      if (p.grid) for (let n = 1; n <= levels; n++) {
        nodes.push(h('polygon', { points: categories.map((_, i) => vertex(i, radius * n / levels)).join(' '), fill: 'none', stroke: line }))
      }
      if (p.axis) categories.forEach((name, i) => {
        const [x, y] = vertex(i, radius + font)
        nodes.push(h('path', { d: `M${cx},${cy}L${vertex(i, radius)}`, stroke: line }),
          text(x, y, fit(name, Math.min(width * .34, 2 * Math.min(x, width - x)), font), { fill: muted }))
      })
      for (const row of rows) {
        const coords = row.values.map((v, i) => vertex(i, radius * Math.min(1, v / model.limits[i])))
        const group = [h('path', { d: curve(coords, false) + 'Z', fill: row.color, 'fill-opacity': clamp(p.fillOpacity, 0, 1), stroke: row.color, 'stroke-width': 2, 'stroke-dasharray': row.index % 2 ? '6 3' : null })]
        coords.forEach(([x, y], i) => {
          const index = add(row, i, x, y)
          if (p.showPoint) group.push(h('circle', { cx: x, cy: y, r: 3, fill: row.color, 'data-hit': index }))
          label(index, x, y - font)
        })
        marks.push(h('g', { key: row.id }, group))
      }
    }
    return result
  }

  const bar = kind === 'bar', horizontal = bar && p.horizontal
  const axis = !spark && p.axis
  const stack = layers(rows, p.stacked)
  const values = stack.flat().filter(Boolean).map(pt => pt.end)
  const domain = scale(values, bar || p.stacked, p, Math.max(2, Math.min(7, Math.floor((horizontal ? width / 75 : (bottom - top) / (font * 3))))))
  const longest = Math.max(...(horizontal ? categories : domain.ticks).map(t => measure(t, font)))
  const left = axis ? Math.min(width * .32, longest + 12) : 4
  const right = Math.max(left + 1, width - (axis && horizontal ? Math.min(width * .15, 36) : 4))
  const floor = Math.max(top + 1, bottom - (axis ? font * 1.6 : 0))
  const slot = (horizontal ? floor - top : right - left) / count
  const padding = bar || count === 1 ? slot / 2 : axis ? Math.min(slot / 2, font * 2) : 0
  const spacing = bar ? slot : (right - left - padding * 2) / Math.max(1, count - 1)
  const category = i => (horizontal ? top : left) + padding + i * spacing
  const valueAt = v => horizontal ? left + domain.ratio(v) * (right - left) : floor - domain.ratio(v) * (floor - top)
  const base = clamp(valueAt(0), horizontal ? left : top, horizontal ? right : floor)
  const xy = (a, v) => horizontal ? [v, a] : [a, v]
  result.plot = { left, right, top, floor, spacing, first: category(0), horizontal }
  if (!spark) {
    for (const tick of domain.ticks) {
      const v = valueAt(tick)
      if (p.grid) nodes.push(h('path', { d: horizontal ? `M${v},${top}V${floor}` : `M${left},${v}H${right}`, stroke: line, 'stroke-dasharray': '4 4' }))
      if (axis) nodes.push(horizontal ? text(v, floor + font * 1.4, fit(tick, (right - left) / domain.ticks.length, font), { fill: muted }) :
        text(left - 7, v, fit(tick, left - 7, font), { fill: muted, 'text-anchor': 'end' }))
    }
    if (axis) {
      nodes.push(h('path', { d: horizontal ? `M${base},${top}V${floor}M${left},${floor}H${right}` : `M${left},${top}V${floor}M${left},${base}H${right}`, stroke: muted, opacity: .65 }))
      const stride = Math.max(1, Math.ceil(font * (horizontal ? 1.6 : 4) / spacing))
      categories.forEach((name, i) => {
        if (i % stride) return
        const at = category(i)
        nodes.push(horizontal ? text(left - 7, at, fit(name, left - 9, font), { 'text-anchor': 'end', fill: muted }) :
          text(at, floor + font * 1.4, fit(name, Math.min(2 * at, 2 * (width - at), spacing * stride - 3), font), { fill: muted }))
      })
    }
  }
  const clip = `${uid}-plot`
  result.clip = `url(#${clip})`
  const before = p.min == null ? 4 : 0, after = p.max == null ? 4 : 0
  const bounds = horizontal ? { x: left - before, y: top, width: right - left + before + after, height: floor - top } :
    { x: left - 4, y: top - after, width: right - left + 8, height: floor - top + before + after }
  nodes.push(h('clipPath', { id: clip }, [h('rect', bounds)]))
  rows.forEach((row, j) => {
    const group = [], color = row.color
    const barId = `${uid}-bar-${row.index}`
    if (bar && p.gradient) nodes.push(h('linearGradient', { id: barId, x1: '0%', y1: '0%', x2: horizontal ? '100%' : '0%', y2: horizontal ? '0%' : '100%' }, [
      h('stop', { offset: 0, 'stop-color': color }), h('stop', { offset: 1, 'stop-color': color, 'stop-opacity': .72 })
    ]))
    const thickness = slot * .76 / (p.stacked ? 1 : rows.length)
    const coords = stack[j].map((pt, i) => {
      const at = category(i) + (bar && !p.stacked ? (j - (rows.length - 1) / 2) * thickness : 0)
      const to = pt ? valueAt(pt.end) : base
      const from = p.stacked && pt ? valueAt(pt.base) : base
      const [x, y] = xy(at, to)
      const index = add(row, i, x, y, { from })
      if (!pt) return null
      if (bar) {
        const d = barPath(at, from, to, thickness * (p.stacked ? 1 : .91), pt.outer ? clamp(p.radius, 0, thickness, 4) : 0, horizontal)
        group.push(h('path', { key: i, d, fill: p.gradient ? `url(#${barId})` : color, 'data-hit': index }))
      }
      if (domain.ratio(pt.end) >= 0 && domain.ratio(pt.end) <= 1) label(index, x + (horizontal ? Math.sign(to - from) * font : 0), y - (horizontal ? 0 : to > from ? -font : font))
      return { x, y, from, index, categoryIndex: i }
    })
    if (!bar) {
      const id = `${uid}-fill-${row.index}`
      if (p.area && p.gradient) nodes.push(h('linearGradient', { id, x1: '0%', x2: '0%', y1: '0%', y2: '100%' },
        [h('stop', { offset: 0, 'stop-color': color }), h('stop', { offset: 1, 'stop-color': color, 'stop-opacity': .1 })]))
      const last = coords.findLast(Boolean)
      for (const part of segments(coords, p.connectNulls)) {
        const range = `${part[0].categoryIndex}-${part.at(-1).categoryIndex}`
        const d = curve(part.map(pt => [pt.x, pt.y]), p.smooth)
        if (p.area) {
          const lower = curve(part.map(pt => [pt.x, pt.from]).reverse(), p.smooth)
          group.push(h('path', { key: `area-${range}`, d: `${d}L${lower.slice(1)}Z`, fill: p.gradient ? `url(#${id})` : color, 'fill-opacity': clamp(p.fillOpacity, 0, 1) }))
        }
        group.push(h('path', { key: `line-${range}`, d, stroke: color, fill: 'none', 'stroke-width': 2, 'stroke-linejoin': 'round', 'stroke-dasharray': row.index % 2 ? '6 3' : null }))
        for (const pt of part) if (part.length === 1 || (p.showPoint && spacing > 8) || (p.showLast && pt === last)) {
          group.push(h('circle', { key: pt.categoryIndex, cx: pt.x, cy: pt.y, r: 3, stroke: color, 'stroke-width': 2, fill: 'var(--k-surface)', 'data-hit': pt.index }))
        }
      }
    }
    marks.push(h('g', { key: row.id }, group))
  })
  return result
}
