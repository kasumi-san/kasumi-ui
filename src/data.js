import { h } from 'vue'

export const KTable = {
  props: {
    columns: { type: Array, required: true }, rows: { type: Array, required: true },
    stripe: Boolean, border: Boolean, size: String, emptyText: { type: String, default: '暂无数据' }
  },
  /** 根据列配置、数据与同名列插槽返回表格。 */
  setup(props, { slots }) {
    return () => h('div', {
      class: ['k-table', props.size && `k-${props.size}`, { 'is-striped': props.stripe, 'is-bordered': props.border }]
    }, h('table', [
      h('thead', h('tr', props.columns.map(col => h('th', { style: { textAlign: col.align, width: col.width } }, col.label)))),
      h('tbody', props.rows.length ? props.rows.map((row, index) =>
        h('tr', { key: row.id ?? index }, props.columns.map(({ key, align }) =>
          h('td', { style: { textAlign: align } }, slots[key]?.({ row, index }) ?? String(row[key] ?? ''))
        ))
      ) : h('tr', h('td', { colspan: props.columns.length }, slots.empty?.() ?? props.emptyText)))
    ]))
  }
}

export const KProgress = {
  props: { value: Number, tone: String, height: Number, indeterminate: Boolean },
  /** 将百分比约束在 0 至 100，返回进度指示器。 */
  setup(props) {
    return () => h('progress', {
      class: ['k-progress', props.tone && `k-${props.tone}`], max: 100,
      style: { height: props.height ? `${props.height}px` : undefined },
      value: props.indeterminate ? undefined : Math.min(100, Math.max(0, props.value || 0))
    })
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
