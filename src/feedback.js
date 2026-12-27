import { h, ref, watch, onMounted } from 'vue'
import { KButton } from './basic.js'
import { KIcon } from './icons.js'
import { transition } from './motion.js'

export const KLoading = {
  props: {
    loading: { type: Boolean, default: true }, mode: { type: String, default: 'spinner' },
    size: { type: Number, default: 32 }, text: String
  },
  /** 根据加载状态和模式返回居中指示器，有默认插槽时覆盖并保留原内容。 */
  setup(props, { slots }) {
    return () => h('div', {
      class: ['k-loading', { 'has-content': !!slots.default }],
      style: { '--k-loading-size': `${props.size}px` }
    }, [
      slots.default && h('div', { inert: props.loading, 'aria-busy': props.loading }, slots.default()),
      transition('k-fade', props.loading && h('div', { class: 'k-loading-mask', role: 'status', 'aria-label': props.text || '加载中' }, [
        h('i', { class: props.mode === 'flower' ? 'k-loading-flower' : 'k-spinner', 'aria-hidden': true }),
        props.text && h('span', props.text)
      ]))
    ])
  }
}

export const KAlert = {
  props: { tone: { type: String, default: 'primary' }, closable: Boolean, icon: String, title: String, solid: Boolean },
  emits: ['close'],
  /** 由语义色与消息内容生成可关闭的提示条。 */
  setup(props, { slots, emit }) {
    const visible = ref(true)
    /** 隐藏提示并通知父级，无参数和返回值。 */
    function close() {
      visible.value = false
      emit('close')
    }
    return () => transition('k-slide', visible.value && h('div', { role: 'status', class: ['k-alert', `k-${props.tone}`, { 'is-solid': props.solid }] }, [
      props.icon && h(KIcon, { name: props.icon }),
      h('div', [props.title && h('strong', props.title), slots.default?.()]),
      props.closable && h('button', { type: 'button', 'aria-label': '关闭', onClick: close }, '×')
    ]))
  }
}

export const KDialog = {
  props: {
    modelValue: Boolean, title: String, width: String, confirmText: String, cancelText: String,
    closeOnEscape: { type: Boolean, default: true }, showClose: { type: Boolean, default: true },
    fullscreen: Boolean, draggable: Boolean, beforeClose: Function, closeOnClickModal: Boolean
  },
  emits: ['update:modelValue', 'confirm', 'close', 'error'],
  /** 根据开关、标题和内容返回原生模态对话框。 */
  setup(props, { slots, emit }) {
    const dialog = ref(null)
    const pending = ref(false)
    let drag
    let version = 0
    /** 捕获标题栏指针并记录相对位置，无返回值。 */
    function startDrag(event) {
      if (!props.draggable || props.fullscreen || event.button !== 0 || event.target.closest('button')) return
      const rect = dialog.value.getBoundingClientRect()
      drag = { x: event.clientX - rect.left, y: event.clientY - rect.top }
      event.currentTarget.setPointerCapture(event.pointerId)
    }
    /** 根据拖动指针将弹窗限制在视口内，无返回值。 */
    function move(event) {
      if (!drag) return
      const el = dialog.value
      el.style.margin = '0'
      el.style.left = `${Math.max(0, Math.min(innerWidth - el.offsetWidth, event.clientX - drag.x))}px`
      el.style.top = `${Math.max(0, Math.min(innerHeight - el.offsetHeight, event.clientY - drag.y))}px`
    }
    /** 将当前模型同步到原生弹窗，无参数和返回值。 */
    function sync() {
      version++
      pending.value = false
      if (props.modelValue) {
        for (const key of ['top', 'left', 'margin']) dialog.value.style.removeProperty(key)
        dialog.value.showModal()
      } else dialog.value.close()
    }
    /** 按操作来源执行关闭守卫，只有当前弹窗的允许结果才能关闭。 */
    async function close(action = 'cancel') {
      if (pending.value) return
      const token = version
      pending.value = true
      try {
        if (props.beforeClose && await props.beforeClose(action) === false) return
        if (token !== version) return
        if (action === 'confirm') emit('confirm')
        emit('update:modelValue', false)
        emit('close', action)
      } catch (error) {
        emit('error', error)
      } finally {
        if (token === version) pending.value = false
      }
    }
    onMounted(sync)
    watch(() => props.modelValue, sync, { flush: 'post' })
    return () => h('dialog', {
      ref: dialog, class: ['k-dialog', { 'is-fullscreen': props.fullscreen }], 'aria-label': props.title,
      style: props.fullscreen ? {} : { width: props.width, maxWidth: '92vw' },
      onClick: event => {
        const rect = dialog.value.getBoundingClientRect()
        if (props.closeOnClickModal && event.target === dialog.value &&
          (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom)) close()
      },
      onCancel: event => {
        event.preventDefault()
        if (props.closeOnEscape) close()
      }
    }, [
      h('header', {
        class: { 'is-draggable': props.draggable && !props.fullscreen }, onPointerdown: startDrag,
        onPointermove: move, onLostpointercapture: () => { drag = null }
      }, [props.title, props.showClose && h('button', { type: 'button', 'aria-label': '关闭', onClick: () => close() }, '×')]),
      slots.default?.(),
      h('footer', slots.footer?.({ close: () => close() }) ?? [
        h(KButton, { onClick: () => close() }, () => props.cancelText ?? '取消'),
        h(KButton, { tone: 'primary', loading: pending.value, onClick: () => close('confirm') }, () => props.confirmText ?? '确定')
      ])
    ])
  }
}

export const KTooltip = {
  props: { text: String, placement: String, light: Boolean, disabled: Boolean },
  /** 从提示文本及触发器插槽创建悬停与焦点提示。 */
  setup(props, { slots }) {
    return () => h('span', { class: 'k-tooltip', tabindex: 0, 'aria-label': props.text }, [
      slots.default?.(), !props.disabled && h('span', {
        role: 'tooltip', class: [props.placement && `is-${props.placement}`, { 'is-light': props.light }]
      }, slots.content?.() ?? props.text)
    ])
  }
}
