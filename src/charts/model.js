const tones = ['primary', 'success', 'warning', 'danger', 'info', 'dark']
export const finite = Number.isFinite
/** 将数值限制到指定区间，非法值返回备用值。 */
export function clamp(value, low, high, fallback = low) {
  return finite(value) ? Math.max(low, Math.min(high, value)) : fallback
}

/** 按原始索引为条目分配主题色，返回可继承的 CSS 颜色。 */
function colorOf(item, index, props) {
  const first = tones.includes(props.tone) ? props.tone : 'primary'
  const colors = [first, ...tones.filter(t => t !== first)]
  const tone = tones.includes(item.tone) ? item.tone : null
  const palette = props.palette || []
  const key = tone || colors[index % colors.length]
  return item.color || (!tone && palette[index % palette.length]) || `var(--k-${key === 'dark' ? 'ink' : key})`
}

/** 根据图形族和输入返回不可变来源的标准行、类别和雷达上限。 */
export function normalize(kind, props) {
  const round = kind === 'pie' || kind === 'donut'
  const radar = kind === 'radar'
  const spark = kind === 'spark'
  const axes = props.indicators || []
  const data = props.data || []
  const categories = radar ? axes.map(a => a?.name) : spark ? Array.from(data, (_, i) => props.categories?.[i] ?? i + 1) : Array.from(props.categories || [])
  const source = spark ? [{ name: props.title || '趋势', data }] : round ? data : props.series || []
  const reserved = new Set(source.map(item => item?.id))
  const used = new Set()
  const rows = []
  const invalidAxes = radar && (axes.length < 3 || axes.some(a => !a || (a.max !== undefined && !(finite(a.max) && a.max > 0))))
  source.forEach((item, index) => {
    if (!item || (round && (!finite(item.value) || item.value < 0))) return
    let id = item.id ?? index
    if (used.has(id) || (item.id == null && reserved.has(id))) {
      console.warn(`图表 ID 冲突：${id}，已为第 ${index + 1} 项生成替代标识`)
      id = `@${index}`
      while (reserved.has(id) || used.has(id)) id += '_'
    }
    used.add(id)
    const values = round ? [item.value] : Array.from(categories, (_, i) => finite(item.data?.[i]) ? item.data[i] : null)
    if (radar && (invalidAxes || values.some(v => v === null || v < 0))) {
      console.warn(`雷达图第 ${index + 1} 组指标、上限或数据无效，已跳过`)
      return
    }
    rows.push({ id, index, name: item.name ?? '', color: colorOf(item, index, props), values })
  })
  const limits = radar && !invalidAxes ? axes.map((a, i) => a.max ?? Math.max(1, ...rows.map(r => r.values[i]))) : []
  return { rows, categories, limits, round, radar, spark, kind }
}

/** 按类别分别累积正负值，返回各层起止值和外边界标记。 */
export function layers(rows, stacked) {
  const ends = [[], []]
  return rows.map(row => row.values.map((value, i) => {
    if (value === null) return null
    const side = ends[Number(value < 0)]
    const previous = stacked && side[i]
    const base = previous?.end ?? 0
    const point = { base, end: base + value, outer: true }
    if (value !== 0) {
      if (previous) previous.outer = false
      side[i] = point
    }
    return point
  }))
}

/** 输入有限数值、是否含零、边界配置与目标间隔数，返回域、刻度和线性映射。 */
export function scale(values, zero, { min, max }, count = 5) {
  let low = Math.min(...values), high = Math.max(...values)
  if (zero) { low = Math.min(0, low); high = Math.max(0, high) }
  if (low === high) {
    const pad = Math.abs(low) * .1 || Math.abs(low) || 1
    low -= pad
    high += pad
    if (min == null && max == null) { min = low; max = high }
  }
  if ((min !== undefined && !finite(min)) || (max !== undefined && !finite(max)) || (min ?? low) >= (max ?? high)) min = max = undefined
  const raw = ((max ?? high) - (min ?? low)) / count
  const unit = 10 ** Math.floor(Math.log10(raw)) || Number.MIN_VALUE
  const step = ([1, 2, 2.5, 5, 10].find(n => n * unit >= raw) || 10) * unit
  const start = min ?? Math.floor(low / step) * step
  const stop = max ?? Math.ceil(high / step) * step
  const ticks = []
  for (let i = 0; i <= count + 2; i++) {
    const v = (Math.ceil(start / step - 1e-10) + i) * step
    if (v > stop + step * 1e-9) break
    const precision = Math.min(16, Math.max(12, Math.ceil(Math.log10(Math.abs(v) / step)) + 2))
    const tick = Number(v.toPrecision(precision))
    if (finite(tick) && tick !== ticks.at(-1)) ticks.push(tick)
  }
  return { start, stop, ticks, ratio: v => clamp((v - start) / (stop - start), -1e5, 1e5) }
}
