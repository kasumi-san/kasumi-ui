import { h, inject, provide, ref } from 'vue'
export * from './display.js'
export * from './media.js'

export { KTable, KTableColumn } from './table.js'
export { KTree } from './tree.js'

export const KProgress = {
  props: { value: Number, tone: String, height: Number, indeterminate: Boolean, type: String, showText: Boolean, width: Number, striped: Boolean },
  /** 将百分比约束在 0 至 100，返回进度指示器。 */
  setup(props) {
    return () => {
      const value = Math.min(100, Math.max(0, props.value || 0))
      const tone = props.tone && `k-${props.tone}`
      if (props.type === 'circle') return h('div', {
        class: ['k-circle-progress', tone], role: 'progressbar', 'aria-valuenow': value, style: { width: `${props.width || 90}px` }
      }, [h('svg', { viewBox: '0 0 100 100' }, [
        h('circle', { cx: 50, cy: 50, r: 44 }),
        h('circle', { cx: 50, cy: 50, r: 44, pathLength: 100, 'stroke-dasharray': `${value} 100` })
      ]), props.showText && `${value}%`])
      const bar = props.striped && !props.indeterminate ? h('div', {
        class: ['k-progress', 'is-striped', tone], role: 'progressbar', 'aria-valuenow': value,
        style: { height: `${props.height ?? 12}px` }
      }, h('div', { style: { width: `${value}%` } })) : h('progress', {
        class: ['k-progress', tone], max: 100, value: props.indeterminate ? undefined : value,
        style: { height: props.height ? `${props.height}px` : undefined }
      })
      return props.showText && !props.indeterminate ? h('div', { class: 'k-progress-text' }, [bar, `${value}%`]) : bar
    }
  }
}

export const KBadge = {
  props: { count: Number, max: { type: Number, default: 99 }, dot: Boolean, hidden: Boolean, tone: String },
  /** 根据计数和锚点内容返回数字角标。 */
  setup(props, { slots }) {
    return () => h('span', { class: 'k-badge' }, [
      slots.default?.(), !props.hidden && (props.dot || props.count > 0) && h('sup', {
        key: props.count, class: [props.tone && `k-${props.tone}`, { 'is-dot': props.dot }]
      }, props.dot ? '' : props.count > props.max ? `${props.max}+` : props.count)
    ])
  }
}

const collapseKey = Symbol('collapse')
export const KCollapse = {
  props: { title: String, disabled: Boolean, name: String, modelValue: [Array, String, Number], accordion: Boolean },
  emits: ['update:modelValue', 'change'],
  /** 从标题和插槽返回原生可折叠面板。 */
  setup(props, { slots, emit }) {
    const local = ref([])
    /** 判断指定项是否展开，兼容单值和数组。 */
    function expanded(name) { return [props.modelValue ?? local.value].flat().includes(name) }
    /** 根据单开或多开模式更新面板值。 */
    function toggle(name) {
      const old = [props.modelValue ?? local.value].flat()
      const next = props.accordion ? expanded(name) ? '' : name : expanded(name) ? old.filter(v => v !== name) : [...old, name]
      local.value = next
      emit('update:modelValue', next)
      emit('change', next)
    }
    provide(collapseKey, { expanded, toggle })
    return () => !props.title && !slots.title ? h('div', { class: 'k-collapses' }, slots.default?.()) : h('details', { class: 'k-collapse', name: props.name }, [
      h('summary', {
        'aria-disabled': props.disabled, onClick: event => { if (props.disabled) event.preventDefault() }
      }, slots.title?.() ?? props.title), slots.default?.()
    ])
  }
}

export const KCollapseItem = {
  props: { name: [String, Number], title: String, disabled: Boolean },
  /** 根据父折叠组提供的状态渲染受控详情节点。 */
  setup(props, { slots }) {
    const group = inject(collapseKey)
    return () => h('details', { class: 'k-collapse', open: group.expanded(props.name) }, [
      h('summary', { 'aria-disabled': props.disabled, onClick: event => {
        event.preventDefault()
        if (!props.disabled) group.toggle(props.name)
      } }, slots.title?.() ?? props.title), slots.default?.()
    ])
  }
}

export const KSkeleton = {
  props: { rows: { type: Number, default: 3 }, animated: Boolean, loading: { type: Boolean, default: true } },
  /** 按加载状态返回占位行或实际内容。 */
  setup(props, { slots }) {
    return () => props.loading ? h('div', { class: ['k-skeleton', { 'is-animated': props.animated }], 'aria-busy': true },
      Array.from({ length: props.rows }, () => h('span'))
    ) : slots.default?.()
  }
}
