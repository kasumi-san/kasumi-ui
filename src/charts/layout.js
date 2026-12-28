/** 根据文字及字号估算中西文占宽，返回像素值。 */
export function measure(text, font) {
  return Array.from(String(text)).reduce((w, c) => w + (c.charCodeAt(0) < 128 ? .61 : 1) * font, 0)
}

/** 根据可用宽度和字号返回带省略号的单行文字。 */
export function fit(text, width, font) {
  if (measure(text, font) <= width) return String(text)
  let result = ''
  for (const c of String(text)) {
    width -= measure(c, font)
    if (width < font) break
    result += c
  }
  return result + '…'
}

/** 按容器与标题排布居中、换行的图例，返回绘图区边界和条目坐标。 */
export function layout(model, p, { width, height, font }) {
  const { rows, spark, round } = model
  const title = p.title ? font * 2.3 : 0
  const lines = []
  const gap = font * 2
  if (!spark && (p.legend ?? (round || rows.length > 1))) {
    for (const row of rows) {
      const label = fit(row.name, Math.min(width * .6, width - 36), font)
      const size = measure(label, font) + 32
      if (!lines.length || lines.at(-1).size + size > width) lines.push({ items: [], size: 0 })
      const line = lines.at(-1)
      line.items.push({ row, x: line.size + 8, label, size })
      line.size += size
    }
  }
  const legendHeight = lines.length * gap
  const above = p.legendPosition === 'top'
  const legend = lines.flatMap((line, i) => line.items.map(item => ({ ...item,
    x: item.x + (width - line.size) / 2, y: (above ? title : height - legendHeight) + (i + .5) * gap })))
  const top = title + (above ? legendHeight : 0) + (spark ? 4 : font)
  const bottom = Math.max(top + 1, height - (above ? 0 : legendHeight) - (spark ? 4 : font))
  return { width, height, font, legend, top, bottom, cx: width / 2, cy: (top + bottom) / 2 }
}
