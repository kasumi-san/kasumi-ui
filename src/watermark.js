import { h, onBeforeUnmount, onMounted, shallowRef, watch } from 'vue'

/** 根据文本和字体设置测量各行，返回自然尺寸及居中绘制方法。 */
function measureText(ctx, content, font) {
  const lines = Array.isArray(content) ? content : content.split('\n')
  const size = parseFloat(font.fontSize) || 16
  const gap = font.fontGap ?? 3
  const style = `${font.fontStyle ?? 'normal'} ${font.fontWeight ?? 'normal'} ${size}px ${font.fontFamily ?? 'sans-serif'}`
  ctx.font = style
  ctx.textBaseline = font.textBaseline ?? 'hanging'
  const metrics = lines.map(line => ctx.measureText(line))
  const width = Math.ceil(Math.max(1, ...metrics.map(m => m.width)))
  const ascent = Math.max(0, ...metrics.map(m => m.actualBoundingBoxAscent))
  const descent = Math.max(0, ...metrics.map(m => m.actualBoundingBoxDescent))
  const lineHeight = Math.max(size, Math.ceil(ascent + descent))
  const height = lines.length * (lineHeight + gap) - gap
  return {
    width, height,
    /** 在已变换的画布上按给定宽高绘制文字，无返回值。 */
    draw(w, h) {
      ctx.font = style
      ctx.fillStyle = font.color ?? 'rgba(0,0,0,.15)'
      ctx.textAlign = font.textAlign ?? 'center'
      ctx.textBaseline = font.textBaseline ?? 'hanging'
      const x = ({ left: -1, start: -1, right: 1, end: 1 }[ctx.textAlign] ?? 0) * w / 2
      const y = (lineHeight - height + ascent - descent) / 2
      ctx.scale(1, Math.min(1, h / height))
      lines.forEach((line, i) => ctx.fillText(line, x, y + i * (lineHeight + gap), w))
    }
  }
}

/** 根据画布、组件参数和已加载图片生成高分屏平铺背景，返回 CSS 变量。 */
function createTile(canvas, props, image) {
  const ctx = canvas.getContext('2d')
  if (!ctx || (!image && !props.content?.length)) return {}
  const text = image ? null : measureText(ctx, props.content, props.font ?? {})
  const width = props.width || text?.width || 120
  const height = props.height || text?.height || 64
  const angle = props.rotate * Math.PI / 180
  const cos = Math.abs(Math.cos(angle))
  const sin = Math.abs(Math.sin(angle))
  const [gx = 100, gy = 100] = props.gap ?? []
  // 按旋转后的外接矩形留出间距，避免小间距时切断水印。
  const w = Math.ceil(width * cos + height * sin) + gx
  const h = Math.ceil(width * sin + height * cos) + gy
  if (w <= 0 || h <= 0) return {}
  // 长文本或超大间距只降低纹理分辨率，避免分配过大的画布。
  const ratio = Math.min(window.devicePixelRatio || 1, 4096 / w, 4096 / h)
  canvas.width = Math.ceil(w * ratio)
  canvas.height = Math.ceil(h * ratio)
  ctx.scale(canvas.width / w, canvas.height / h)
  ctx.translate(w / 2, h / 2)
  ctx.rotate(angle)
  if (image) ctx.drawImage(image, -width / 2, -height / 2, width, height)
  else text.draw(width, height)
  return {
    '--k-watermark-tile': `url("${canvas.toDataURL()}")`,
    '--k-watermark-size': `${w}px ${h}px`
  }
}

export const KWatermark = {
  name: 'KWatermark',
  props: {
    content: { type: [String, Array], default: 'Kasumi UI' },
    image: String, width: Number, height: Number, font: Object, gap: Array, offset: Array,
    rotate: { type: Number, default: -22 },
    zIndex: { type: Number, default: 9 }
  },
  /** 接收水印配置与插槽，返回保留原内容交互的容器渲染函数。 */
  setup(props, { slots }) {
    const image = shallowRef()
    const tile = shallowRef({})
    let frame
    /** 按地址加载图片，切换地址或卸载时解除旧回调，无返回值。 */
    function load(url, previous, cleanup) {
      image.value = url ? undefined : null
      if (url) tile.value = {}
      if (!url) return
      const next = new Image()
      next.crossOrigin = 'anonymous'
      next.onload = () => { image.value = next }
      next.onerror = () => { image.value = null }
      cleanup(() => { next.onload = next.onerror = null })
      next.src = url
    }
    onMounted(() => {
      const canvas = document.createElement('canvas')
      watch(() => props.image, load, { immediate: true })
      // 位置、层级不改变纹理；相同的内联配置也不需要重复编码。
      watch([image, () => JSON.stringify([props.content, props.width, props.height, props.font, props.gap, props.rotate])], () => {
        cancelAnimationFrame(frame)
        if (image.value === undefined) return
        frame = requestAnimationFrame(() => { tile.value = createTile(canvas, props, image.value) })
      }, { immediate: true })
    })
    onBeforeUnmount(() => cancelAnimationFrame(frame))
    /** 从当前配置生成容器节点，无入参。 */
    return () => {
      const [gx = 100, gy = 100] = props.gap ?? []
      const [x = gx / 2, y = gy / 2] = props.offset ?? []
      return h('div', { class: 'k-watermark', style: {
        ...tile.value, '--k-watermark-index': props.zIndex,
        '--k-watermark-position': `${x - gx / 2}px ${y - gy / 2}px`
      } }, slots.default?.())
    }
  }
}
