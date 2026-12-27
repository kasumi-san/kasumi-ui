import { h, onBeforeUnmount, ref, watch } from 'vue'
import { transition } from './motion.js'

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
      const above = props.placement === 'top' || (box.bottom + el.offsetHeight + 8 > innerHeight && box.top > el.offsetHeight)
      el.style.left = `${Math.max(8, Math.min(box.left, innerWidth - el.offsetWidth - 8))}px`
      el.style.top = `${Math.max(8, above ? box.top - el.offsetHeight - 6 : box.bottom + 6)}px`
    }
    watch(panel, (el, _, cleanup) => {
      if (!el) return
      position()
      emit('show')
      const observer = new ResizeObserver(position)
      observer.observe(el)
      document.addEventListener('pointerdown', outside, true)
      window.addEventListener('resize', position)
      window.addEventListener('scroll', position, true)
      cleanup(() => {
        observer.disconnect()
        document.removeEventListener('pointerdown', outside, true)
        window.removeEventListener('resize', position)
        window.removeEventListener('scroll', position, true)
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
