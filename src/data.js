import { h } from 'vue'

export { KTable, KTableColumn } from './table.js'
export { KTree } from './tree.js'

export const KProgress = {
  props: { value: Number, tone: String, height: Number, indeterminate: Boolean, type: String, showText: Boolean, width: Number },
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
      const bar = h('progress', {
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

export const KCollapse = {
  props: { title: String, disabled: Boolean, name: String },
  /** 从标题和插槽返回原生可折叠面板。 */
  setup(props, { slots }) {
    return () => h('details', { class: 'k-collapse', name: props.name }, [
      h('summary', {
        'aria-disabled': props.disabled, onClick: event => { if (props.disabled) event.preventDefault() }
      }, slots.title?.() ?? props.title), slots.default?.()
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
