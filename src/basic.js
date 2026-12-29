import { h, mergeProps } from 'vue'
import { KIcon } from './icons.js'
import { closeControl } from './close.js'
import { reducedMotion } from './motion.js'
export { KButtonGroup, KFrame, KSegmented, KBacktop } from './essentials.js'
export { KWatermark } from './watermark.js'

/**
 * 根据按下位置生成一次性水波纹，结束后释放节点。
 * @param {PointerEvent} event 按钮主指针事件。
 * @returns {void}
 */
function ripple(event) {
  if (reducedMotion() || event.button !== 0) return
  const button = event.currentTarget
  const rect = button.getBoundingClientRect()
  const radius = Math.hypot(rect.width, rect.height)
  const wave = document.createElement('i')
  wave.className = 'k-ripple'
  wave.style.cssText = `width:${radius * 2}px;height:${radius * 2}px;left:${event.clientX - rect.left - radius}px;top:${event.clientY - rect.top - radius}px`
  button.append(wave)
  wave.addEventListener('animationend', () => wave.remove(), { once: true })
  wave.addEventListener('animationcancel', () => wave.remove(), { once: true })
}

/** 根据颜色与尺寸属性返回样式类。 */
function variant({ tone, size }) {
  return [tone && `k-${tone}`, size && `k-${size}`]
}

/** 校验按钮外观参数，返回是否为可用的配色名称。 */
function isButtonVariant(value) {
  return value === 'vivid' || value === 'soft'
}

export const KButton = {
  props: {
    tone: String, size: String, variant: { type: String, default: 'vivid', validator: isButtonVariant },
    plain: Boolean, loading: Boolean, disabled: Boolean,
    round: Boolean, circle: Boolean, text: Boolean, block: Boolean, icon: String, sparkle: Boolean
  },
  /** 读取按钮属性与默认插槽，返回原生按钮。 */
  setup(props, { slots }) {
    return () => h('button', {
      class: ['k-button', variant(props),
        !props.text && !props.plain && isButtonVariant(props.variant) && `is-${props.variant}`,
        { 'is-plain': props.plain, 'is-round': props.round, 'is-circle': props.circle,
          'is-text': props.text, 'is-block': props.block, 'has-sparkle': props.sparkle }],
      type: 'button', disabled: props.disabled || props.loading, 'aria-busy': props.loading,
      onPointerdown: props.disabled || props.loading ? undefined : ripple
    }, [props.loading ? h('i', { class: 'k-spinner' }) : props.icon && h(KIcon, { name: props.icon }), slots.default?.()])
  }
}

const appearance = { tone: String, size: String }
export const KHeading = {
  name: 'KHeading',
  props: {
    level: { type: [Number, String], default: 2 },
    tone: { type: String, default: 'primary' },
    marker: { type: [Boolean, String], default: true },
    truncate: Boolean
  },
  /** 根据标题层级、竖线配置和默认插槽，返回原生标题节点的渲染函数。 */
  setup(props, { slots }) {
    return () => {
      const level = /^[1-6]$/.test(String(props.level)) ? props.level : 2
      return h(`h${level}`, {
        class: ['k-heading', `k-${props.tone}`, { 'has-marker': props.marker, 'is-truncated': props.truncate }],
        'data-marker': typeof props.marker === 'string' ? props.marker : undefined
      }, props.marker === 'sakura' ? [h(KIcon, { name: 'sakura', class: 'k-heading-flower', 'aria-hidden': true }), slots.default?.()] : slots.default?.())
    }
  }
}

export const KText = {
  props: { ...appearance, bold: Boolean, truncate: Boolean, italic: Boolean },
  /** 以字形与截断选项返回行内文字。 */
  setup(props, { slots }) {
    return () => h('span', {
      class: ['k-text', variant(props), { 'is-truncated': props.truncate }],
      style: { fontWeight: props.bold ? 600 : undefined, fontStyle: props.italic ? 'italic' : undefined }
    }, slots.default?.())
  }
}

export const KLink = {
  inheritAttrs: false,
  props: { ...appearance, disabled: Boolean, underline: String, icon: String, href: String },
  /** 根据目标和禁用状态返回链接，禁用时阻止导航与点击。 */
  setup(props, { slots, attrs }) {
    return () => h('a', mergeProps({
      class: ['k-link', variant(props), props.underline && `is-${props.underline}`],
      href: props.disabled ? undefined : props.href, 'aria-disabled': props.disabled,
      onClick: event => { if (props.disabled) event.stopImmediatePropagation() }
    }, attrs), [props.icon && h(KIcon, { name: props.icon, size: 16 }), slots.default?.()])
  }
}

export const KTag = {
  props: { ...appearance, round: Boolean, effect: String, closable: Boolean }, emits: ['close'],
  /** 根据外观及关闭事件返回标签，移除由父级决定。 */
  setup(props, { slots, emit }) {
    return () => h('span', { class: ['k-tag', variant(props), props.effect && `is-${props.effect}`, { 'is-round': props.round }] }, [
      slots.default?.(), props.closable && closeControl('关闭标签', () => emit('close'))
    ])
  }
}

export const KDivider = {
  props: { ...appearance, vertical: Boolean, dashed: Boolean, position: String },
  /** 由方向、内容位置和线型返回分隔线。 */
  setup(props, { slots }) {
    return () => h('div', {
      role: 'separator', 'aria-orientation': props.vertical ? 'vertical' : 'horizontal',
      class: ['k-divider', variant(props), props.position && `is-${props.position}`, { 'is-vertical': props.vertical, 'is-dashed': props.dashed }]
    }, slots.default?.())
  }
}

export const KAvatar = {
  props: { ...appearance, square: Boolean, src: String, alt: String },
  /** 从图片地址或自定义插槽构造头像。 */
  setup(props, { slots }) {
    return () => h('span', { class: ['k-avatar', variant(props), { 'is-square': props.square }] },
      props.src ? h('img', { src: props.src, alt: props.alt ?? '' }) : slots.default?.())
  }
}

export const KCard = {
  props: { title: String, shadow: String, padding: Number },
  /** 从标题、页眉和内容插槽返回卡片渲染器。 */
  setup(props, { slots }) {
    return () => h('section', { class: ['k-card', props.shadow && `shadow-${props.shadow}`] }, [
      (slots.header || props.title) && h('header', { class: 'k-card-header' }, slots.header?.() ?? props.title),
      h('div', { class: 'k-card-body', style: { padding: props.padding != null ? `${props.padding}px` : undefined } }, slots.default?.()),
      slots.footer && h('footer', { class: 'k-card-footer' }, slots.footer())
    ])
  }
}
