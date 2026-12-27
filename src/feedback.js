import { h, ref, watch, onMounted } from 'vue'
import { KButton } from './basic.js'
import { KIcon } from './icons.js'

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
    return () => visible.value && h('div', { role: 'status', class: ['k-alert', `k-${props.tone}`, { 'is-solid': props.solid }] }, [
      props.icon && h(KIcon, { name: props.icon }),
      h('div', [props.title && h('strong', props.title), slots.default?.()]),
      props.closable && h('button', { type: 'button', 'aria-label': '关闭', onClick: close }, '×')
    ])
  }
}

export const KDialog = {
  props: {
    modelValue: Boolean, title: String, width: String, confirmText: String, cancelText: String,
    closeOnEscape: { type: Boolean, default: true }, showClose: { type: Boolean, default: true }
  },
  emits: ['update:modelValue', 'confirm'],
  /** 根据开关、标题和内容返回原生模态对话框。 */
  setup(props, { slots, emit }) {
    const dialog = ref(null)
    /** 将当前模型同步到原生弹窗，无参数和返回值。 */
    function sync() {
      if (props.modelValue) dialog.value.showModal()
      else dialog.value.close()
    }
    /** 请求关闭弹窗，无参数和返回值。 */
    function close() {
      emit('update:modelValue', false)
    }
    onMounted(sync)
    watch(() => props.modelValue, sync, { flush: 'post' })
    return () => h('dialog', {
      ref: dialog, class: 'k-dialog', 'aria-label': props.title, style: { width: props.width, maxWidth: '92vw' },
      onCancel: event => {
        event.preventDefault()
        if (props.closeOnEscape) close()
      }
    }, [
      h('header', [props.title, props.showClose && h('button', { type: 'button', 'aria-label': '关闭', onClick: close }, '×')]),
      slots.default?.(),
      h('footer', slots.footer?.({ close }) ?? [
        h(KButton, { onClick: close }, () => props.cancelText ?? '取消'),
        h(KButton, { tone: 'primary', onClick: () => { emit('confirm'); close() } }, () => props.confirmText ?? '确定')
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
