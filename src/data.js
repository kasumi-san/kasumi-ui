import { h } from 'vue'

export const KTable = {
  props: { columns: { type: Array, required: true }, rows: { type: Array, required: true } },
  /** 根据列配置、数据与同名列插槽返回表格。 */
  setup(props, { slots }) {
    return () => h('div', { class: 'k-table' }, h('table', [
      h('thead', h('tr', props.columns.map(col => h('th', col.label)))),
      h('tbody', props.rows.length ? props.rows.map((row, index) =>
        h('tr', { key: row.id ?? index }, props.columns.map(({ key }) =>
          h('td', slots[key]?.({ row, index }) ?? String(row[key] ?? ''))
        ))
      ) : h('tr', h('td', { colspan: props.columns.length }, slots.empty?.() ?? '暂无数据')))
    ]))
  }
}

export const KProgress = {
  props: { value: Number, tone: String },
  /** 将百分比约束在 0 至 100，返回进度指示器。 */
  setup(props) {
    return () => h('progress', {
      class: ['k-progress', props.tone && `k-${props.tone}`], max: 100,
      value: Math.min(100, Math.max(0, props.value || 0))
    })
  }
}

export const KBadge = {
  props: { count: Number },
  /** 根据计数和锚点内容返回数字角标。 */
  setup(props, { slots }) {
    return () => h('span', { class: 'k-badge' }, [
      slots.default?.(), props.count > 0 && h('sup', props.count > 99 ? '99+' : props.count)
    ])
  }
}

export const KCollapse = {
  props: { title: String },
  /** 从标题和插槽返回原生可折叠面板。 */
  setup(props, { slots }) {
    return () => h('details', { class: 'k-collapse' }, [h('summary', props.title), slots.default?.()])
  }
}
