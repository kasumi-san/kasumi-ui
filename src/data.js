import { h, inject, mergeProps, provide, ref, useId } from 'vue'
import { KDecoration } from './scene.js'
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
      if (['petal','diamond','sparkle'].includes(props.type) && !props.indeterminate) {
        const marks = []
        for (let i = 0; i < 10; i++) {
          const fill = Math.min(100, Math.max(0, (value - i * 10) * 10))
          marks.push(h('span', { style: { '--k-fill': `${fill}%` } }, [
            h(KDecoration, { type: props.type }), h(KDecoration, { type: props.type })]))
        }
        return h('div', { class: ['k-mark-progress', tone], role: 'progressbar', 'aria-valuenow': value },
          [h('div', { style: { height: `${props.height || 20}px` } }, marks), props.showText && `${value}%`])
      }
      if (props.type === 'circle') return h('div', {
        class: ['k-circle-progress', tone], role: 'progressbar', 'aria-valuenow': value, style: { width: `${props.width || 90}px` }
      }, [h('svg', { viewBox: '0 0 100 100' }, [
        h('circle', { cx: 50, cy: 50, r: 44 }),
        h('circle', { cx: 50, cy: 50, r: 44, pathLength: 100, 'stroke-dasharray': `${value} 100` })
      ]), props.showText && `${value}%`])
      const bar = props.striped && !props.indeterminate ? h('div', {
        class: ['k-progress', 'is-striped', tone], role: 'progressbar', 'aria-valuenow': value,
        style: { height: `${props.height ?? 12}px` }
      }, h('div', { style: { translate: `${value - 100}% 0` } })) : h('progress', {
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

/** 共用原生开关和独立内容区，避免 details 收起时立即隐藏待过渡内容。 */
function panel(id, props, slots, attrs, group) {
  const { class: classes, style, ...native } = attrs
  const disabled = props.disabled || Boolean(group?.disabled())
  const state = group ? { open: group.expanded(props.name) } : { name: props.name }
  return h('div', { class: ['k-collapse', classes], style }, [
    h('details', { ...native, ...state }, h('summary', {
      'aria-controls': id, 'aria-disabled': disabled, 'aria-expanded': state.open,
      onClick: event => {
        if (disabled || group) event.preventDefault()
        if (!disabled && group) group.toggle(props.name)
      }
    }, slots.title?.() ?? props.title)),
    h('div', { class: 'k-collapse-body', id }, [
      h('div', { class: 'k-collapse-clip' }, h('div', { class: 'k-collapse-content' }, slots.default?.()))
    ])
  ])
}

export const KCollapse = {
  inheritAttrs: false,
  props: {
    title: String, disabled: Boolean, name: String, accordion: Boolean,
    modelValue: { type: [Array, String, Number, Boolean], default: undefined }
  },
  emits: ['update:modelValue', 'update:open', 'change'],
  /** 从标题和插槽返回原生可折叠面板。 */
  setup(props, { slots, emit, attrs }) {
    const id = useId()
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
    provide(collapseKey, { expanded, toggle, disabled: () => props.disabled })
    const single = {
      disabled: () => props.disabled,
      expanded: () => typeof props.modelValue === 'boolean' ? props.modelValue : expanded(props.name),
      /** 将独立面板的状态按传入模型类型回传，无参数和返回值。 */
      toggle() {
        if (Array.isArray(props.modelValue)) return toggle(props.name)
        const next = typeof props.modelValue === 'boolean' ? !props.modelValue : expanded(props.name) ? '' : props.name
        emit('update:modelValue', next)
        emit('change', next)
      }
    }
    return () => {
      if (!props.title && !slots.title) return h('div', { ...attrs, class: ['k-collapses', attrs.class] }, slots.default?.())
      if (props.modelValue !== undefined) return panel(id, props, slots, attrs, single)
      return panel(id, props, slots, mergeProps(attrs, { onToggle: event => emit('update:open', event.target.open) }))
    }
  }
}

export const KCollapseItem = {
  inheritAttrs: false,
  props: { name: [String, Number], title: String, disabled: Boolean },
  /** 根据父折叠组提供的状态渲染受控详情节点。 */
  setup(props, { slots, attrs }) {
    const id = useId()
    const group = inject(collapseKey, null)
    return () => panel(id, props, slots, attrs, group)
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
