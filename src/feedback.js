import { h, ref, watch, onMounted, onBeforeUnmount, Teleport, useId } from 'vue'
import { mountLayer } from './viewport.js'
import { KButton } from './basic.js'
import { KIcon } from './icons.js'
import { closeControl } from './close.js'
import { transition } from './motion.js'
import { Floating } from './floating.js'

export const KLoading = {
  inheritAttrs: false,
  props: {
    loading: { type: Boolean, default: true }, mode: { type: String, default: 'spinner' },
    size: { type: Number, default: 32 }, text: String, fullscreen: Boolean
  },
  /** 根据加载状态和模式返回居中指示器，有默认插槽时覆盖并保留原内容。 */
  setup(props, { slots, attrs }) {
    return () => h('div', {
      ...Object.fromEntries(Object.entries(attrs).filter(([key]) => /^(aria-|data-|on[A-Z]|id$|role$|title$|tabindex$|hidden$)/.test(key))),
      class: ['k-loading', attrs.class, { 'has-content': !!slots.default }],
      style: [{ '--k-loading-size': `${props.size}px` }, attrs.style]
    }, [
      slots.default && h('div', { inert: props.loading, 'aria-busy': props.loading }, slots.default()),
      h(Teleport, { to: 'body', disabled: !props.fullscreen }, [transition('k-fade', props.loading && h('div', {
        class: ['k-loading-mask', { 'is-fullscreen': props.fullscreen }], role: 'status', 'aria-label': props.text || '加载中',
        style: { '--k-loading-size': `${props.size}px` }
      }, [
        props.mode === 'flower' ? h(KIcon, { name: 'sakura', gradient: true, class: 'k-loading-flower', size: props.size }) :
          h('i', { class: 'k-spinner', 'aria-hidden': true }),
        props.text && h('span', props.text)
      ]))])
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
      props.closable && closeControl('关闭', close)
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
    async function close(action = 'cancel', returnValue) {
      if (pending.value) return
      const token = version
      pending.value = true
      try {
        if (props.beforeClose && await props.beforeClose(action) === false) return
        if (token !== version) return
        if (returnValue !== undefined) dialog.value.returnValue = returnValue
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
    onBeforeUnmount(() => { version++ })
    watch(() => props.fullscreen, enabled => {
      if (!enabled) return
      drag = null
      for (const key of ['top', 'left', 'margin']) dialog.value.style.removeProperty(key)
    })
    watch(() => props.modelValue, sync, { flush: 'post' })
    return () => h('dialog', {
      ref: dialog, class: ['k-dialog', { 'is-fullscreen': props.fullscreen }], 'aria-label': props.title,
      style: props.fullscreen ? {} : { width: props.width },
      onSubmit: event => {
        if (event.defaultPrevented || event.target.closest('dialog') !== dialog.value) return
        const button = event.submitter
        const method = button?.hasAttribute('formmethod') ? button.formMethod : event.target.method
        if (method !== 'dialog') return
        event.preventDefault()
        close('confirm', button?.value ?? '')
      },
      onClose: () => {
        if (!props.modelValue || !dialog.value || dialog.value.open) return
        version++
        pending.value = false
        emit('update:modelValue', false)
        emit('close', 'cancel')
      },
      onClick: event => {
        if (!props.closeOnClickModal || event.target !== event.currentTarget) return
        const rect = event.currentTarget.getBoundingClientRect()
        if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) close()
      },
      onCancel: event => {
        event.preventDefault()
        if (props.closeOnEscape) close()
      }
    }, [
      h('header', {
        class: { 'is-draggable': props.draggable && !props.fullscreen }, onPointerdown: startDrag,
        onPointermove: move, onLostpointercapture: () => { drag = null }
      }, [props.title, props.showClose && closeControl('关闭', () => close())]),
      slots.default?.(),
      h('footer', slots.footer?.({ close: () => close(), confirm: () => close('confirm'), pending: pending.value }) ?? [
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
    const root = ref(null)
    const tip = ref(null)
    const hover = ref(false)
    const focus = ref(false)
    const id = useId()
    /** 清除提示的交互状态，无参数和返回值。 */
    function dismiss() { hover.value = focus.value = false }
    watch(tip, (el, _, cleanup) => {
      if (el) cleanup(mountLayer(root.value, el, { placement: () => props.placement || 'top', center: true, dismiss }))
    }, { flush: 'post' })
    return () => h('span', {
      ref: root, class: 'k-tooltip', tabindex: 0, 'aria-describedby': tip.value ? id : undefined,
      onMouseenter: () => { hover.value = true }, onMouseleave: () => { hover.value = false },
      onFocusin: () => { focus.value = true }, onFocusout: () => { focus.value = false },
      onKeydown: event => {
        if (event.key !== 'Escape' || !tip.value) return
        event.preventDefault()
        event.stopPropagation()
        dismiss()
      }
    }, [
      slots.default?.(), !props.disabled && (hover.value || focus.value) && h('span', {
        ref: tip, id, role: 'tooltip', class: { 'is-light': props.light }
      }, slots.content?.() ?? props.text)
    ])
  }
}

export const KDrawer = {
  inheritAttrs: false,
  props: { direction: { type: String, default: 'right' }, size: { type: String, default: '360px' } },
  /** 将方向、尺寸和弹窗参数映射到原生模态抽屉。 */
  setup(props, { attrs, slots }) {
    return () => h(KDialog, {
      closeOnClickModal: true, ...attrs, class: ['k-drawer', `from-${props.direction}`, attrs.class],
      style: [{ '--drawer-size': props.size }, attrs.style]
    }, { ...slots, footer: slots.footer ?? (() => null) })
  }
}

export const KPopover = {
  inheritAttrs: false, props: { title: String },
  /** 根据标题和 reference 插槽生成可交互气泡。 */
  setup(props, { attrs, slots }) {
    return () => h(Floating, attrs, {
      reference: slots.reference,
      default: scope => [props.title && h('strong', props.title), slots.default?.(scope)]
    })
  }
}

export const KPopconfirm = {
  inheritAttrs: false, props: { title: String, confirmText: String, cancelText: String }, emits: ['confirm', 'cancel'],
  /** 根据确认文本和触发器返回就地确认框。 */
  setup(props, { attrs, slots, emit }) {
    return () => h(Floating, attrs, {
      reference: slots.reference ?? slots.default,
      default: ({ close }) => [props.title || '确定执行此操作？', h('div', { class: 'k-confirm-actions' }, [
        h(KButton, { size: 'small', onClick: () => { close(); emit('cancel') } }, () => props.cancelText || '取消'),
        h(KButton, { size: 'small', tone: 'primary', onClick: () => { close(); emit('confirm') } }, () => props.confirmText || '确定')
      ])]
    })
  }
}
