import { h, ref, onMounted, onBeforeUnmount } from 'vue'
import { reducedMotion, transition, useIndicator } from './motion.js'
import { KIcon } from './icons.js'

export const KButtonGroup = {
  props: { vertical: Boolean, disabled: Boolean },
  /** 根据方向及禁用状态将默认插槽按钮连接为一组。 */
  setup(props, { slots }) {
    return () => h('fieldset', { class: ['k-button-group', { 'is-vertical': props.vertical }], disabled: props.disabled }, slots.default?.())
  }
}

/** 将数值、尺寸关键词或 CSS 长度转换为合法长度。 */
function length(value, sizes) {
  if (typeof value === 'number') return `${value}px`
  return value === 'none' ? '0' : sizes[value] ?? value
}

export const KFrame = {
  props: {
    variant: { type: String, default: 'solid' }, tone: String, shadow: Boolean,
    padding: [Number, String], radius: [Number, String], background: String
  },
  /** 将边框变体、内边距与背景映射到不影响内部布局的装饰容器。 */
  setup(props, { slots }) {
    return () => h('div', {
      class: ['k-frame', `is-${props.variant}`, props.tone && `k-${props.tone}`, { 'has-shadow': props.shadow }],
      style: {
        padding: length(props.padding, { sm: '12px', md: '18px', lg: '24px' }),
        borderRadius: length(props.radius, { sm: '6px', md: '10px', lg: '14px', xl: '18px' }),
        '--frame-bg': ({ surface: 'var(--k-surface)', muted: 'var(--k-bg)', pale: 'var(--k-soft)',
          transparent: 'transparent', gradient: 'linear-gradient(135deg,var(--k-soft),var(--k-surface))' })[props.background],
        '--frame-line': ({ ink: 'var(--k-ink)', muted: 'var(--k-muted)', default: 'var(--k-line)' })[props.tone]
      }
    }, slots.default?.())
  }
}

export const KSegmented = {
  props: { options: { type: Array, required: true }, modelValue: [String, Number, Boolean], block: Boolean, disabled: Boolean, size: String },
  emits: ['update:modelValue', 'change'],
  /** 从候选项生成支持键盘循环选择的分段控件。 */
  setup(props, { emit, slots }) {
    const bar = useIndicator()
    /** 根据方向键移动到相邻可用选项。 */
    function navigate(event) {
      if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) return
      event.preventDefault()
      const buttons = [...bar.value.querySelectorAll('button:enabled')]
      const step = ['ArrowLeft', 'ArrowUp'].includes(event.key) ? -1 : 1
      const next = buttons[(buttons.indexOf(event.target) + step + buttons.length) % buttons.length]
      next?.focus()
      next?.click()
    }
    return () => {
      const entries = props.options.map(item => typeof item === 'object' ? item : { label: String(item), value: item })
      const current = entries.find(item => item.value === props.modelValue && !item.disabled) ?? entries.find(item => !item.disabled)
      return h('div', {
        ref: bar, role: 'radiogroup', onKeydown: navigate,
        class: ['k-segmented', props.size && `k-${props.size}`, { 'is-block': props.block }]
      }, entries.map(item => h('button', {
        type: 'button', role: 'radio', key: item.value, 'aria-checked': props.modelValue === item.value,
        tabindex: item === current ? 0 : -1, disabled: props.disabled || item.disabled,
        onClick: () => { emit('update:modelValue', item.value); emit('change', item.value) }
      }, slots.default?.({ item }) ?? [item.icon && h(KIcon, { name: item.icon, size: 15 }), item.label])))
    }
  }
}

export const KBacktop = {
  props: {
    target: [String, Object], visibilityHeight: { type: Number, default: 200 },
    right: { type: Number, default: 24 }, bottom: { type: Number, default: 24 }
  },
  /** 监听指定元素或窗口滚动，返回超过阈值后出现的回顶按钮。 */
  setup(props, { slots }) {
    const visible = ref(false)
    let target
    /** 根据目标滚动距离更新可见性，无入参及返回值。 */
    function update() { visible.value = (target.scrollY ?? target.scrollTop) >= props.visibilityHeight }
    onMounted(() => {
      target = (typeof props.target === 'string' ? document.querySelector(props.target) : props.target) ?? window
      target.addEventListener('scroll', update, { passive: true })
      update()
    })
    onBeforeUnmount(() => target?.removeEventListener('scroll', update))
    return () => transition('k-slide', visible.value && h('button', {
      type: 'button', class: 'k-backtop', 'aria-label': '返回顶部', style: { right: `${props.right}px`, bottom: `${props.bottom}px` },
      onClick: () => target.scrollTo({ top: 0, behavior: reducedMotion() ? 'instant' : 'smooth' })
    }, slots.default?.() ?? h(KIcon, { name: 'up' })))
  }
}
