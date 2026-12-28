import { nextTick } from 'vue'
import { clamp } from './model.js'

/** 从已挂载节点复制最终属性并固化继承颜色，返回独立 SVG Blob。 */
function snapshot(root, s, background) {
  if (!root?.isConnected) throw new Error('CHART_UNMOUNTED')
  if (!root.clientWidth || !root.clientHeight) throw new Error('CHART_SIZE')
  if (s.empty) throw new Error('CHART_EMPTY')
  if (typeof XMLSerializer === 'undefined') throw new Error('CHART_UNSUPPORTED')
  const svg = root.firstElementChild
  const copy = svg.cloneNode(true)
  const sources = [svg, ...svg.querySelectorAll('*')]
  const targets = [copy, ...copy.querySelectorAll('*')]
  targets.forEach((el, i) => {
    const style = getComputedStyle(sources[i])
    for (const attr of ['fill', 'stroke', 'stop-color']) {
      const value = el.getAttribute(attr)
      if (!value || /^url\(#[\w:-]+\)$/.test(value)) continue
      const resolved = style.getPropertyValue(attr)
      el.setAttribute(attr, resolved.includes('url(') ? 'none' : resolved)
    }
    for (const attr of ['tabindex','role','aria-pressed','data-legend','data-hit','data-marks']) el.removeAttribute(attr)
  })
  copy.querySelector('[data-overlay]')?.remove()
  copy.setAttribute('width', s.width)
  copy.setAttribute('height', s.height)
  copy.setAttribute('font-family', getComputedStyle(svg).fontFamily)
  if (background && background !== 'transparent') {
    const rect = document.createElementNS(svg.namespaceURI, 'rect')
    rect.setAttribute('width', '100%')
    rect.setAttribute('height', '100%')
    const probe = document.createElement('span')
    probe.style.color = background
    if (!probe.style.color) throw new Error('CHART_BACKGROUND')
    probe.hidden = true
    root.append(probe)
    try { rect.setAttribute('fill', getComputedStyle(probe).color) } finally { probe.remove() }
    copy.prepend(rect)
  }
  return new Blob([new XMLSerializer().serializeToString(copy)], { type: 'image/svg+xml' })
}

/** 绑定容器与最终布局，返回 SVG 和 PNG 异步导出方法。 */
export function exporters(root, drawing) {
  /** 接收可选背景色，返回最新渲染后的 SVG 文件。 */
  async function exportSVG({ background } = {}) {
    await nextTick()
    return snapshot(root.value, drawing.value, background)
  }
  /** 按背景色及 1–4 倍像素比栅格化同一快照，返回 PNG 文件。 */
  async function exportPNG(options = {}) {
    const blob = await exportSVG(options)
    if (!URL.createObjectURL || typeof Image === 'undefined') throw new Error('CHART_UNSUPPORTED')
    const url = URL.createObjectURL(blob)
    try {
      const image = new Image()
      image.src = url
      await image.decode()
      const canvas = document.createElement('canvas')
      const ratio = clamp(options.pixelRatio, 1, 4, 2)
      canvas.width = Math.round(image.naturalWidth * ratio)
      canvas.height = Math.round(image.naturalHeight * ratio)
      const context = canvas.getContext('2d')
      if (!context || !canvas.toBlob) throw new Error('CHART_UNSUPPORTED')
      context.scale(ratio, ratio)
      context.drawImage(image, 0, 0)
      const png = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'))
      if (!png) throw new Error('CHART_ENCODING')
      return png
    } catch (error) {
      if (error.message.startsWith('CHART_')) throw error
      throw new Error('CHART_ENCODING', { cause: error })
    } finally { URL.revokeObjectURL(url) }
  }
  return { exportSVG, exportPNG }
}
