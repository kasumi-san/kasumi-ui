import { h, onBeforeUnmount, ref, watch } from 'vue'
import { transition } from './motion.js'
import { observeViewport, viewportBounds } from './viewport.js'

/** 接受触发器和弹层插槽，返回带外部点击关闭、键盘退出与边界定位的弹层。 */
export const Floating = {
  props: { disabled: Boolean, placement: String, width: String, trigger: String, modelValue: { type: Boolean, default: undefined } },
  emits: ['update:modelValue', 'show', 'hide'],
  /** 封装焦点、定位和开关生命周期，向插槽提供 close。 */
  setup(props, { slots, emit }) {
    const root = ref(null)
    const panel = ref(null)
    const local = ref(false)
    let timer
    /** 根据目标状态通知调用者或更新内部状态，无返回值。 */
    function show(value) {
      clearTimeout(timer)
      if (props.disabled && value) return
      local.value = value
      emit('update:modelValue', value)
    }
    /** 点击组件外部时关闭面板，无返回值。 */
    function outside(event) {
      if (!root.value?.contains(event.target)) show(false)
    }
    /** 按锚点及视口定位浮层，无参数及返回值。 */
    function position() {
      if (!root.value || !panel.value) return
      const box = root.value.getBoundingClientRect()
      const el = panel.value
      const { left, top, right, bottom, width, height } = viewportBounds()
      el.style.setProperty('--viewport-width', `${width}px`)
      el.style.setProperty('--viewport-height', `${height}px`)
      const upper = box.top - top - 14
      const lower = bottom - box.bottom - 14
      const above = props.placement === 'top' ? upper >= el.offsetHeight || upper > lower : lower < el.offsetHeight && upper > lower
      const target = above ? box.top - el.offsetHeight - 6 : box.bottom + 6
      el.style.left = `${Math.max(left + 8, Math.min(box.left, right - el.offsetWidth - 8))}px`
      el.style.top = `${Math.max(top + 8, Math.min(target, bottom - el.offsetHeight - 8))}px`
    }
    watch(panel, (el, _, cleanup) => {
      if (!el) return
      const stop = observeViewport(position, el, root.value)
      emit('show')
      document.addEventListener('pointerdown', outside, true)
      cleanup(() => {
        stop()
        document.removeEventListener('pointerdown', outside, true)
        emit('hide')
      })
    }, { flush: 'post' })
    onBeforeUnmount(() => clearTimeout(timer))
    return () => {
      const open = !props.disabled && (props.modelValue ?? local.value)
      return h('span', {
        class: 'k-float', ref: root,
        onMouseenter: () => { if (props.trigger === 'hover') show(true) },
        onMouseleave: () => { if (props.trigger === 'hover') timer = setTimeout(() => show(false), 140) },
        onFocusout: event => { if (event.relatedTarget && !root.value.contains(event.relatedTarget)) show(false) },
        onKeydown: event => {
          if (event.key !== 'Escape' || !open) return
          event.preventDefault()
          event.stopPropagation()
          show(false)
          root.value.querySelector('button, a, [tabindex]')?.focus()
        }
      }, [
        h('span', { class: 'k-trigger', 'aria-expanded': open, onClick: () => show(!open) }, slots.reference?.()),
        transition('k-pop', open && h('div', { class: 'k-floating', ref: panel, style: { width: props.width } },
          slots.default?.({ close: () => show(false) })))
      ])
    }
  }
}
