/** 按缺失值拆分坐标数组，返回各连续区段。 */
export function segments(points, connect) {
  const groups = [[]]
  for (const point of points) {
    if (point) groups.at(-1).push(point)
    else if (!connect && groups.at(-1).length) groups.push([])
  }
  return groups.filter(group => group.length)
}

/** 从有序坐标生成折线路径；水平切线的控制点不会产生过冲。 */
export function curve(points, smooth) {
  return points.map(([x, y], i) => {
    if (!i) return `M${x},${y}`
    if (!smooth) return `L${x},${y}`
    const [left, top] = points[i - 1]
    const mid = (left + x) / 2
    return `C${mid},${top} ${mid},${y} ${x},${y}`
  }).join('')
}

/** 输入中心、半径和从顶部起算的角度，返回平面坐标。 */
export function polar(cx, cy, radius, angle) {
  const rad = angle * Math.PI / 180
  return [cx + Math.sin(rad) * radius, cy - Math.cos(rad) * radius]
}

/** 根据可见行、总数与角度选项返回非零扇区的起点与跨度。 */
export function slices(rows, total, { clockwise = true, startAngle = 0, padAngle = 0 }) {
  let angle = Number.isFinite(startAngle) ? startAngle % 360 : 0
  const direction = clockwise ? 1 : -1
  return rows.filter(r => r.values[0] > 0).map(row => {
    const sweep = row.values[0] / total * 360
    const gap = sweep < 360 && Number.isFinite(padAngle) ? Math.min(sweep * .9, Math.max(0, padAngle)) : 0
    const start = angle + direction * gap / 2
    angle += direction * sweep
    return { row, start, span: direction * (sweep - gap) }
  })
}

/** 用两个半弧描述任意跨度（含整圆），返回闭合圆扇或环扇路径。 */
export function sector(cx, cy, outer, inner, start, span) {
  const point = (radius, fraction) => polar(cx, cy, radius, start + span * fraction)
  const arc = (radius, to) => `A${radius},${radius} 0 0 ${Number(span > 0)} ${point(radius, to)}`
  let d = `M${point(outer, 0)}${arc(outer, .5)}${arc(outer, 1)}`
  if (!inner) return `${d}L${cx},${cy}Z`
  const reverse = `A${inner},${inner} 0 0 ${Number(span < 0)} `
  return `${d}L${point(inner, 1)}${reverse}${point(inner, .5)}${reverse}${point(inner, 0)}Z`
}

/** 输入柱中心、起止坐标、厚度、圆角与方向，返回仅末端圆角的路径。 */
export function barPath(center, from, to, width, radius, horizontal) {
  const r = Math.min(width / 2, Math.abs(to - from), Math.max(0, radius))
  const edge = to - Math.sign(to - from) * r
  const a = center - width / 2, b = center + width / 2
  const pair = (x, y) => horizontal ? `${y},${x}` : `${x},${y}`
  return `M${pair(a, from)}L${pair(a, edge)}Q${pair(a, to)} ${pair(a + r, to)}L${pair(b - r, to)}Q${pair(b, to)} ${pair(b, edge)}L${pair(b, from)}Z`
}
