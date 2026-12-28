import { h, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { reducedMotion } from './motion.js'

/**
 * 计算单个方向的滚动与拖动范围，单位均为像素。
 * @param {number} view 视口长度。
 * @param {number} total 内容总长度。
 * @param {number} track 轨道长度。
 * @param {number} minimum 最小滑块长度。
 * @returns {{range:number,length:number,travel:number}} 滚动范围、滑块长度与行程。
 */
export function scrollMetrics(view, total, track, minimum) {
  const range = Math.max(0, total - view)
  const length = range && view > 0 ? Math.min(track * .9, Math.max(minimum, track * view / total)) : track
  return { range, length, travel: track - length }
}

/** 数字转换为像素，字符串保留 CSS 长度。 */
function length(value) {
  return typeof value === 'number' ? `${value}px` : value
}

export const KScrollbar = {
  props: {
    height: [String, Number], maxHeight: [String, Number], always: Boolean, tone: String, horizontalWheel: Boolean,
    showStar: { type: Boolean, default: true },
    striped: Boolean,
    size: { type: Number, default: 10 }, minSize: { type: Number, default: 28 },
    label: { type: String, default: '滚动区域' }
  },
  emits: ['scroll'],
  /** 为原生滚动视口添加双轴轨道，提供定位方法与滚动位置事件。 */
  setup(props, { slots, emit, expose }) {
    const wrapRef = ref(null)
    const content = ref(null)
    const root = ref(null)
    const axes = [
      { key: 'y', offset: 'scrollTop', view: 'clientHeight', total: 'scrollHeight', point: 'clientY', start: 'top', dimension: 'height' },
      { key: 'x', offset: 'scrollLeft', view: 'clientWidth', total: 'scrollWidth', point: 'clientX', start: 'left', dimension: 'width' }
    ]
    let resize
    let mutation
    let frame
    let scrollFrame
    let hideTimer
    let drag

    /** 从视口实际偏移计算两轴滑块位置，无参数及返回值。 */
    function position() {
      const el = wrapRef.value
      for (const axis of axes) {
        const metrics = axis.metrics
        if (!metrics?.range) continue
        const ratio = Math.min(1, Math.max(0, el[axis.offset] / metrics.range))
        axis.thumb.style.transform = `translate${axis.key.toUpperCase()}(${ratio * metrics.travel}px)`
      }
    }

    /** 重新测量内容和轨道，只有溢出的方向显示滑块。 */
    function update() {
      const el = wrapRef.value
      if (!el) return
      const overflow = axes.map(axis => el[axis.view] > 0 && el[axis.total] > el[axis.view])
      axes.forEach((axis, index) => root.value.toggleAttribute(`data-${axis.key}`, overflow[index]))
      // 轨道显隐会改变另一轴的可用空间，在状态写完后统一读最终尺寸。
      for (const axis of axes) {
        axis.metrics = scrollMetrics(el[axis.view], el[axis.total], axis.track[axis.view], props.minSize)
      }
      position()
      for (const axis of axes) axis.thumb.style[axis.dimension] = `${axis.metrics.length}px`
    }

    /** 将密集的 DOM 变化合并到下一帧测量，无参数及返回值。 */
    function schedule() {
      if (!frame) frame = requestAnimationFrame(() => { frame = null; update() })
    }

    /** 同步原生滚动、短暂展示轨道并发布位置，无参数及返回值。 */
    function scroll() {
      if (!root.value) return
      if (!scrollFrame) scrollFrame = requestAnimationFrame(() => { scrollFrame = 0; position() })
      const { scrollTop, scrollLeft } = wrapRef.value
      if (!root.value.hasAttribute('data-scrolling')) root.value.setAttribute('data-scrolling', '')
      clearTimeout(hideTimer)
      hideTimer = setTimeout(() => root.value?.removeAttribute('data-scrolling'), 850)
      emit('scroll', { scrollTop, scrollLeft })
    }

    /** 按活动指针相对轨道的位置更新原生偏移量，返回空。 */
    function move(event) {
      if (!drag || event.pointerId !== drag.id) return
      const { axis, grab } = drag
      const { travel, range } = axis.metrics
      if (!travel) return
      const start = axis.track.getBoundingClientRect()[axis.start]
      const ratio = (event[axis.point] - start - grab) / travel
      wrapRef.value[axis.offset] = Math.max(0, Math.min(1, ratio)) * range
    }

    /** 捕获指定轨道上的主指针，点轨道以滑块中心定位，拖滑块保留抓取点。 */
    function start(event, axis) {
      if (drag || event.button !== 0 || !event.isPrimary) return
      event.preventDefault()
      update()
      const grab = event.target === axis.thumb
        ? event[axis.point] - axis.thumb.getBoundingClientRect()[axis.start]
        : axis.metrics.length / 2
      axis.track.setPointerCapture(event.pointerId)
      drag = { axis, grab, id: event.pointerId }
      root.value.setAttribute('data-dragging', '')
      wrapRef.value.focus({ preventScroll: true })
      move(event)
    }

    /** 指针释放或取消时清除拖动状态。 */
    function stop(event) {
      if (drag?.id !== event.pointerId) return
      drag = null
      root.value?.removeAttribute('data-dragging')
    }

    /** 支持原生选项或横纵坐标，减少动画时跳过平滑滚动。 */
    function scrollTo(options, top) {
      const target = typeof options === 'number' ? { left: options, top } : { ...options }
      if (reducedMotion()) target.behavior = 'instant'
      wrapRef.value?.scrollTo(target)
    }

    /** 将轨道上的滚轮事件交给所在轴，抵达边界时允许页面继续滚动。 */
    function wheel(event, axis) {
      if (event.ctrlKey) return
      const el = wrapRef.value
      const delta = axis.key === 'x' ? event.deltaX || event.deltaY : event.deltaY
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? el[axis.view] : 1
      const previous = el[axis.offset]
      el[axis.offset] += delta * unit
      if (previous !== el[axis.offset]) event.preventDefault()
    }
    /** 仅对纯横向视口转换纵向滚轮，触控板原生横向滚动不受影响。 */
    function horizontalWheel(event) {
      if (event.deltaX || event.shiftKey || !axes[1].metrics?.range || axes[0].metrics?.range) return
      wheel(event, axes[1])
    }
    expose({ wrapRef, update, scrollTo, setScrollTop: top => scrollTo({ top }), setScrollLeft: left => scrollTo({ left }) })
    onMounted(() => {
      resize = new ResizeObserver(schedule)
      resize.observe(wrapRef.value)
      resize.observe(content.value)
      mutation = new MutationObserver(schedule)
      mutation.observe(content.value, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['class', 'style', 'hidden'] })
      update()
    })
    watch(() => [props.size, props.minSize], schedule, { flush: 'post' })
    onBeforeUnmount(() => {
      resize?.disconnect()
      mutation?.disconnect()
      cancelAnimationFrame(frame)
      cancelAnimationFrame(scrollFrame)
      clearTimeout(hideTimer)
    })
    return () => h('div', {
      ref: root, class: ['k-scrollbar', props.tone && `k-${props.tone}`, { 'is-always': props.always }],
      style: { '--k-scroll-size': `${Math.max(6, props.size)}px` }
    }, [
      h('div', {
        ref: wrapRef, class: 'k-scroll-viewport', tabindex: 0, role: 'region', 'aria-label': props.label,
        style: { height: length(props.height), maxHeight: length(props.maxHeight) }, onScroll: scroll,
        onWheel: props.horizontalWheel ? horizontalWheel : undefined
      }, h('div', { ref: content, class: 'k-scroll-content', onLoadCapture: schedule }, slots.default?.())),
      ...axes.map(axis => h('div', {
        key: axis.key, ref: el => { axis.track = el }, class: `k-track k-track-${axis.key}`, 'aria-hidden': true,
        onPointerdown: event => start(event, axis), onPointermove: move,
        onLostpointercapture: stop, onPointercancel: stop, onWheel: event => wheel(event, axis)
      }, h('div', { ref: el => { axis.thumb = el }, class: ['k-thumb', { 'has-star': props.showStar, 'is-striped': props.striped }] })))
    ])
  }
}
