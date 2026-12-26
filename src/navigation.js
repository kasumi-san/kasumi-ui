import { h } from 'vue'

export const KTabs = {
  props: { modelValue: [String, Number], items: { type: Array, required: true } },
  emits: ['update:modelValue'],
  /** 从选项、当前值与内容插槽生成切换导航。 */
  setup(props, { slots, emit }) {
    return () => h('div', [
      h('div', { class: 'k-tabs' }, props.items.map(item => h('button', {
        type: 'button', disabled: item.disabled, 'aria-pressed': item.value === props.modelValue,
        onClick: () => emit('update:modelValue', item.value)
      }, item.label))), slots.default?.({ value: props.modelValue })
    ])
  }
}

/** 输入当前页和总页数，返回带省略标记的有限页码列表。 */
export function pageRange(current, total) {
  const pages = []
  const start = Math.max(2, Math.min(current - 2, total - 5))
  if (total > 0) pages.push(1)
  if (start > 2) pages.push('…')
  for (let i = start; i <= Math.min(total - 1, start + 4); i++) pages.push(i)
  if (start + 5 < total) pages.push('…')
  if (total > 1) pages.push(total)
  return pages
}

export const KPagination = {
  props: { modelValue: { type: Number, default: 1 }, pages: { type: Number, required: true } },
  emits: ['update:modelValue'],
  /** 用总页数及当前页构造页码按钮，返回分页导航。 */
  setup(props, { emit }) {
    /** 根据页码和可选方向文字创建按钮节点。 */
    function button(page, label) {
      return h('button', {
        type: 'button', disabled: page < 1 || page > props.pages,
        'aria-current': !label && page === props.modelValue ? 'page' : undefined,
        'aria-label': label === '‹' ? '上一页' : label ? '下一页' : undefined,
        onClick: () => emit('update:modelValue', page)
      }, label ?? page)
    }
    return () => h('nav', { class: 'k-pages', 'aria-label': '分页' }, [
      button(props.modelValue - 1, '‹'),
      ...pageRange(props.modelValue, props.pages).map(page => page === '…' ? page : button(page)),
      button(props.modelValue + 1, '›')
    ])
  }
}

export const KBreadcrumb = {
  /** 从默认插槽生成面包屑导航。 */
  setup(_, { slots }) {
    return () => h('nav', { class: 'k-crumb', 'aria-label': '面包屑' }, slots.default?.())
  }
}
