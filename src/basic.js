import { h } from 'vue'

/** 根据颜色与尺寸属性返回样式类。 */
function variant({ tone, size }) {
  return [tone && `k-${tone}`, size && `k-${size}`]
}

export const KButton = {
  props: { tone: String, size: String, plain: Boolean, loading: Boolean, disabled: Boolean },
  /** 读取按钮属性与默认插槽，返回原生按钮。 */
  setup(props, { slots }) {
    return () => h('button', {
      class: ['k-button', variant(props), { 'is-plain': props.plain }],
      type: 'button', disabled: props.disabled || props.loading, 'aria-busy': props.loading
    }, [props.loading && h('i', { class: 'k-spinner' }), slots.default?.()])
  }
}

/** 由标签及类名生成接受 tone、size 和内容的小组件。 */
function inline(tag, name) {
  return {
    props: { tone: String, size: String },
    /** 从属性和插槽生成行内节点渲染器。 */
    setup(props, { slots }) {
      return () => h(tag, { class: [name, variant(props)] }, slots.default?.())
    }
  }
}

export const KText = inline('span', 'k-text')
export const KLink = inline('a', 'k-link')
export const KTag = inline('span', 'k-tag')
export const KDivider = inline('div', 'k-divider')
export const KAvatar = inline('span', 'k-avatar')

export const KCard = {
  props: { title: String },
  /** 从标题、页眉和内容插槽返回卡片渲染器。 */
  setup(props, { slots }) {
    return () => h('section', { class: 'k-card' }, [
      (slots.header || props.title) && h('header', { class: 'k-card-header' }, slots.header?.() ?? props.title),
      h('div', { class: 'k-card-body' }, slots.default?.())
    ])
  }
}
