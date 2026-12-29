import { h, ref, watch, computed, onMounted, onBeforeUnmount } from 'vue'
import { KDialog } from './feedback.js'
import { KIcon } from './icons.js'
import { children, declaration } from './slots.js'
import { reducedMotion } from './motion.js'

export const KCarouselItem = declaration('KCarouselItem')
export const KCarousel = {
  props: {
    modelValue: Number, height: { type: String, default: '220px' }, autoplay: Boolean, loop: { type: Boolean, default: true },
    interval: { type: Number, default: 4000 }, duration: Number, effect: String, indicators: { type: Boolean, default: true }
  },
  emits: ['update:modelValue', 'change'],
  /** 根据幻灯片声明生成可暂停、受控或本地管理的轮播。 */
  setup(props, { slots, emit, expose }) {
    const local = ref(0)
    const hover = ref(false)
    const focus = ref(false)
    let count = 0
    let timer
    let startX
    /** 返回当前有效索引，无入参。 */
    function active() { return Math.max(0, Math.min(count - 1, props.modelValue ?? local.value)) }
    /** 切换到指定页，循环时允许负索引。 */
    function setActiveItem(index, automatic = false) {
      if (!count) return
      const next = props.loop ? ((index % count) + count) % count : Math.max(0, Math.min(count - 1, index))
      if (next === active()) return
      const previous = active()
      local.value = next
      if (!automatic && props.autoplay) start()
      emit('update:modelValue', next)
      emit('change', next, previous)
    }
    /** 根据播放配置重建计时器，无参数及返回值。 */
    function start() {
      clearInterval(timer)
      if (!props.autoplay) return
      timer = setInterval(() => {
        if (!hover.value && !focus.value && !document.hidden && !reducedMotion()) setActiveItem(active() + 1, true)
      }, Number.isFinite(props.interval) ? Math.max(500, props.interval) : 4000)
    }
    onMounted(start)
    watch([() => props.interval, () => props.autoplay], start)
    onBeforeUnmount(() => clearInterval(timer))
    expose({ setActiveItem, prev: () => setActiveItem(active() - 1), next: () => setActiveItem(active() + 1) })
    return () => {
      const slides = children(slots.default?.(), KCarouselItem)
      count = slides.length
      const index = active()
      const fade = props.effect === 'fade'
      const transitionDuration = Number.isFinite(props.duration)
        ? `calc(${Math.max(0, props.duration)}ms * var(--k-motion-scale, 1))` : undefined
      return h('section', {
        class: ['k-carousel', { 'is-fade': fade }], 'aria-label': '轮播', style: { height: props.height },
        onMouseenter: () => { hover.value = true }, onMouseleave: () => { hover.value = false },
        onFocusin: () => { focus.value = true }, onFocusout: () => { focus.value = false },
        onTouchstart: event => { startX = event.touches[0].clientX },
        onTouchend: event => {
          const delta = event.changedTouches[0].clientX - startX
          if (Math.abs(delta) > 45) setActiveItem(index - Math.sign(delta))
        }
      }, [
        ...slides.map((item, i) => h('div', {
          key: item.key ?? i, class: 'k-slide', inert: i !== index, 'aria-hidden': i !== index,
          style: { transitionDuration, opacity: fade ? Number(i === index) : undefined, translate: fade ? undefined : `${(i - index) * 100}%` }
        }, item.slots.default?.())),
        count > 1 && [-1, 1].map(step => h('button', {
          type: 'button', class: step === -1 ? 'prev' : 'next', 'aria-label': step === -1 ? '上一张' : '下一张',
          disabled: !props.loop && (index + step < 0 || index + step >= count), onClick: () => setActiveItem(index + step)
        }, h(KIcon, { name: step === -1 ? 'chevron-left' : 'chevron-right', size: 20 }))),
        props.indicators && count > 1 && h('div', { class: 'k-dots' }, slides.map((_, i) => h('button', {
          type: 'button', 'aria-label': `第 ${i + 1} 张`, 'aria-pressed': index === i, onClick: () => setActiveItem(i)
        })))
      ])
    }
  }
}

export const KImage = {
  props: {
    src: String, srcset: String, sizes: String, alt: String, fit: { type: String, default: 'cover' },
    lazy: Boolean, preview: Boolean, previewSrcList: Array
  },
  emits: ['load', 'error'],
  /** 从图片地址、裁切方式及预览列表返回带失败回退和模态查看器的图片。 */
  setup(props, { emit, slots }) {
    const open = ref(false)
    const visited = ref(false)
    const failed = ref(false)
    const index = ref(0)
    const scale = ref(1)
    const sources = computed(() => props.previewSrcList?.length ? props.previewSrcList : [props.src])
    watch(() => [props.src, props.srcset, props.sizes], () => { failed.value = false; open.value = false })
    /** 按偏移切换预览图片，重置缩放。 */
    function move(step) {
      index.value = (index.value + step + sources.value.length) % sources.value.length
      scale.value = 1
    }
    /** 打开预览并定位到当前图片，无入参及返回值。 */
    function show() {
      index.value = Math.max(0, sources.value.indexOf(props.src))
      scale.value = 1
      visited.value = true
      open.value = true
    }
    return () => {
      const preview = props.preview || props.previewSrcList?.length
      return h('span', { class: 'k-image' }, [
        failed.value || !props.src ? slots.error?.() ?? '图片加载失败' : h('img', {
          key: props.src, srcset: props.srcset, sizes: props.sizes, src: props.src, decoding: 'async',
          alt: props.alt || '', loading: props.lazy ? 'lazy' : 'eager', style: { objectFit: props.fit },
          role: preview ? 'button' : undefined, tabindex: preview ? 0 : undefined, onClick: preview ? show : undefined,
          onKeydown: event => { if (preview && event.key === 'Enter') show() },
          onLoad: event => emit('load', event), onError: event => { failed.value = true; emit('error', event) }
        }),
        preview && visited.value && h(KDialog, {
          modelValue: open.value, 'onUpdate:modelValue': value => { open.value = value }, title: props.alt || '图片预览', width: '90vw',
          closeOnClickModal: true, onKeydown: event => {
            if (event.key === 'ArrowLeft') move(-1)
            if (event.key === 'ArrowRight') move(1)
          }
        }, {
          default: () => open.value && h('div', { class: 'k-image-view' }, h('img', {
            src: sources.value[index.value], alt: props.alt, style: { scale: scale.value }
          })),
          footer: () => [
            sources.value.length > 1 && h('button', { type: 'button', class: 'k-action', onClick: () => move(-1) }, '上一张'),
            h('button', { type: 'button', class: 'k-action', onClick: () => { scale.value = scale.value === 1 ? 2 : 1 } }, scale.value === 1 ? '放大' : '还原'),
            sources.value.length > 1 && h('button', { type: 'button', class: 'k-action', onClick: () => move(1) }, '下一张')
          ]
        })
      ])
    }
  }
}
