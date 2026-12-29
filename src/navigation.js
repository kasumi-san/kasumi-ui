import { computed, h, useId, watchEffect } from 'vue'
import { KIcon } from './icons.js'
import { closeControl } from './close.js'
import { useIndicator } from './motion.js'
import { children, declaration } from './slots.js'
export * from './menu.js'

export const KBreadcrumbItem = {
  props: { href: String, to: String },
  /** 根据链接目标返回可导航或静态路径段。 */
  setup(props, { slots }) {
    return () => props.href || props.to ? h('a', { href: props.href || props.to, class: 'k-link' }, slots.default?.()) : h('span', slots.default?.())
  }
}

export const KStep = declaration('KStep')
export const KSteps = {
  props: { active: { type: Number, default: 0 }, vertical: Boolean, items: Array },
  emits: ['change'],
  /** 根据从零开始的当前进度与步骤定义生成步骤导航。 */
  setup(props, { slots, emit }) {
    return () => h('ol', { class: ['k-steps', { 'is-vertical': props.vertical }] },
      (props.items ?? children(slots.default?.(), KStep)).map((item, index) => h('li', {
        class: { 'is-done': index < props.active }, 'aria-current': index === props.active ? 'step' : undefined
      }, [h('button', { type: 'button', disabled: item.disabled, onClick: () => emit('change', index) }, [
        h('b', item.icon || index < props.active ? h(KIcon, { name: item.icon ?? 'check' }) : index + 1),
        h('span', [item.slots?.title?.() ?? item.title, h('small', item.slots?.default?.() ?? item.description)])
      ])])))
  }
}

export const KTabPane = declaration('KTabPane')
export const KTabs = {
  inheritAttrs: false,
  /** 将声明式面板转换为标签描述，保留数组与作用域插槽接口。 */
  setup(_, { attrs, slots }) {
    return () => {
      if (attrs.items) return h(TabList, attrs, slots)
      const items = children(slots.default?.(), KTabPane).map(pane => ({ ...pane, value: pane.name }))
      return h(TabList, { ...attrs, items }, {
        label: ({ item }) => item.slots.label?.() ?? item.label,
        default: ({ value }) => items.find(item => item.value === value)?.slots.default?.()
      })
    }
  }
}

const TabList = {
  props: {
    modelValue: [String, Number], items: { type: Array, required: true },
    type: String, size: String, stretch: Boolean, vertical: Boolean, closable: Boolean, addable: Boolean, keepAlive: Boolean
  },
  emits: ['update:modelValue', 'change', 'tab-remove', 'tab-add'],
  /** 从选项、当前值与内容插槽生成切换导航。 */
  setup(props, { slots, emit }) {
    const id = useId()
    const bar = useIndicator()
    const currentValue = computed(() => props.modelValue ?? props.items.find(item => !item.disabled)?.value)
    const visited = new Set()
    watchEffect(() => {
      if (!props.keepAlive) return visited.clear()
      const keys = new Set(props.items.map(item => item.value))
      for (const value of visited) if (!keys.has(value)) visited.delete(value)
      if (keys.has(currentValue.value)) visited.add(currentValue.value)
    })
    /** 根据标签索引返回当前缓存策略下的面板 ID。 */
    function panelId(index) { return props.keepAlive ? `${id}-panel-${index}` : `${id}-panel` }
    /** 请求父级移除标签，并在关闭当前页时切换到最近可用项。 */
    function remove(index) {
      const item = props.items[index]
      if (item.disabled) return
      emit('tab-remove', item.value)
      if (currentValue.value === item.value) {
        const next = [...props.items.slice(index + 1), ...props.items.slice(0, index).reverse()].find(entry => !entry.disabled)
        select(next ?? { value: '' })
      }
    }
    /** 切换至指定可用项，无返回值。 */
    function select(item) {
      if (item.disabled || item.value === currentValue.value) return
      emit('update:modelValue', item.value)
      emit('change', item.value)
    }
    /** 按标签排列方向处理键盘切换并跳过禁用项。 */
    function navigate(event) {
      const keys = props.vertical ? ['ArrowUp', 'ArrowDown'] : ['ArrowLeft', 'ArrowRight']
      if (![...keys, 'Home', 'End'].includes(event.key)) return
      event.preventDefault()
      const tabs = [...event.currentTarget.querySelectorAll('[role=tab]:enabled')]
      const offset = event.key === keys[0] ? -1 : 1
      const next = (tabs.indexOf(event.target) + offset + tabs.length) % tabs.length
      const target = tabs[event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : next]
      target?.focus()
      target?.click()
    }
    const focusIndex = computed(() => {
      const current = props.items.findIndex(item => !item.disabled && item.value === currentValue.value)
      return current < 0 ? props.items.findIndex(item => !item.disabled) : current
    })
    return () => h('div', { class: ['k-tabset', { 'is-vertical': props.vertical }] }, [
      h('div', {
        ref: bar, role: 'tablist', onKeydown: navigate, 'aria-orientation': props.vertical ? 'vertical' : 'horizontal',
        class: ['k-tabs', props.type && `is-${props.type}`, props.size && `k-${props.size}`, { 'is-stretch': props.stretch }]
      }, [...props.items.map((item, index) => h('button', {
        key: item.value, id: `${id}-${index}`, role: 'tab', 'aria-controls': panelId(index),
        type: 'button', disabled: item.disabled, 'aria-selected': item.value === currentValue.value,
        tabindex: index === focusIndex.value ? 0 : -1, onClick: () => select(item),
        onKeydown: event => { if (event.key === 'Delete' && (item.closable ?? props.closable)) remove(index) }
      }, [slots.label?.({ item }) ?? [item.icon && h(KIcon, { name: item.icon, size: 16 }), item.label],
        (item.closable ?? props.closable) && closeControl('关闭标签 (Delete)', event => {
          event.stopPropagation()
          remove(index)
        }, {}, true)
      ])), props.addable && h('button', { type: 'button', 'aria-label': '新增标签', onClick: () => emit('tab-add') }, '+')]),
      props.keepAlive ? props.items.map((item, index) => h('div', {
        key: item.value, role: 'tabpanel', id: panelId(index), 'aria-labelledby': `${id}-${index}`,
        hidden: item.value !== currentValue.value
      }, visited.has(item.value) ? slots.default?.({ value: item.value }) : null)) : h('div', {
        key: currentValue.value, role: 'tabpanel', id: panelId(focusIndex.value), 'aria-labelledby': `${id}-${focusIndex.value}`
      }, slots.default?.({ value: currentValue.value }))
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
  props: {
    modelValue: { type: Number, default: 1 }, pages: { type: Number, required: true },
    disabled: Boolean, simple: Boolean, size: String, hideOnSinglePage: Boolean
  },
  emits: ['update:modelValue'],
  /** 用总页数及当前页构造页码按钮，返回分页导航。 */
  setup(props, { emit }) {
    const firstCompact = computed(() => Math.max(1, Math.min(props.modelValue - 2, props.pages - 4)))
    /** 根据页码和可选方向文字创建按钮节点。 */
    function button(page, label) {
      return h('button', {
        type: 'button', disabled: props.disabled || page < 1 || page > props.pages,
        class: { 'k-page-extra': !label && (page < firstCompact.value || page >= firstCompact.value + 5) },
        'aria-current': !label && page === props.modelValue ? 'page' : undefined,
        'aria-label': label === '‹' ? '上一页' : label ? '下一页' : undefined,
        onClick: () => emit('update:modelValue', page)
      }, label ? h(KIcon, { name: label === '‹' ? 'chevron-left' : 'chevron-right', size: 16 }) : page)
    }
    return () => props.hideOnSinglePage && props.pages <= 1 ? null : h('nav', {
      class: ['k-pages', props.size && `k-${props.size}`], 'aria-label': '分页'
    }, [
      button(props.modelValue - 1, '‹'),
      props.simple ? `${props.modelValue} / ${props.pages}` : pageRange(props.modelValue, props.pages).map(page =>
        page === '…' ? h('span', { class: 'k-page-extra' }, page) : button(page)),
      button(props.modelValue + 1, '›')
    ])
  }
}

export const KBreadcrumb = {
  props: { separator: { type: String, default: '/' } },
  /** 从默认插槽生成面包屑导航。 */
  setup(props, { slots }) {
    return () => h('nav', {
      class: 'k-crumb', 'aria-label': '面包屑', style: { '--separator': JSON.stringify(props.separator) }
    }, slots.default?.())
  }
}
