import { computed, h, ref, toRaw } from 'vue'
import { KCheckbox } from './forms.js'
import { children, declaration } from './slots.js'

export const KTableColumn = declaration('KTableColumn')
let collator

export const KTable = {
  props: {
    columns: Array, rows: Array, data: Array, stripe: Boolean, border: Boolean, size: String,
    rowKey: { type: String, default: 'id' }, selection: Array, emptyText: { type: String, default: '暂无数据' }
  },
  emits: ['sort-change', 'update:selection', 'selection-change', 'row-click'],
  /** 根据数组或列声明返回支持排序、受控选择和自定义单元格的表格。 */
  setup(props, { emit, slots }) {
    const local = ref([])
    const sort = ref({ key: null, order: 0 })
    const rows = computed(() => props.rows ?? props.data ?? [])
    const ordered = computed(() => {
      const { key, order } = sort.value
      if (!order) return rows.value
      collator ??= new Intl.Collator('zh', { numeric: true })
      return [...rows.value].sort((a, b) => order * collator.compare(a[key] ?? '', b[key] ?? ''))
    })
    const selected = computed(() => props.selection ?? local.value)
    /** 使用业务主键或行对象返回选择标识。 */
    function identity(row) { return row[props.rowKey] ?? toRaw(row) }
    const keys = computed(() => new Set(selected.value.map(identity)))
    /** 生成单行或当前页选择框，保留其他页的选中记录。 */
    function checkbox(batch, label) {
      let count = 0
      for (const row of batch) if (keys.value.has(identity(row))) count++
      return h(KCheckbox, {
        'aria-label': label, disabled: !batch.length, modelValue: count > 0 && count === batch.length,
        indeterminate: count > 0 && count < batch.length,
        'onUpdate:modelValue': checked => {
          const group = new Set(batch.map(identity))
          const next = selected.value.filter(row => !group.has(identity(row)))
          if (checked) next.push(...batch)
          local.value = next
          emit('update:selection', next)
          emit('selection-change', next)
        }
      })
    }
    /** 根据列定义构造表头，点击依次升序、降序、复原。 */
    function header(col) {
      const key = col.prop ?? col.key
      const order = sort.value.key === key ? sort.value.order : 0
      const label = col.slots?.header?.() ?? col.label
      return h('th', {
        style: { textAlign: col.align, width: typeof col.width === 'number' ? `${col.width}px` : col.width },
        'aria-sort': col.sortable ? order === 1 ? 'ascending' : order ? 'descending' : 'none' : undefined
      }, col.type === 'selection' ? checkbox(ordered.value, '全选') : col.sortable ? h('button', {
        class: 'k-action', type: 'button', onClick: () => {
          sort.value = { key, order: order === 0 ? 1 : order === 1 ? -1 : 0 }
          emit('sort-change', sort.value)
        }
      }, [label, order === 1 ? ' ↑' : order ? ' ↓' : ' ↕']) : label)
    }
    return () => {
      const cols = props.columns ?? children(slots.default?.(), KTableColumn)
      return h('div', {
        class: ['k-table', props.size && `k-${props.size}`, { 'is-striped': props.stripe, 'is-bordered': props.border }]
      }, h('table', [
        h('thead', h('tr', cols.map(header))),
        h('tbody', ordered.value.length ? ordered.value.map((row, index) => h('tr', {
          key: row[props.rowKey] ?? index, onClick: () => emit('row-click', row, index)
        }, cols.map(col => {
          const key = col.prop ?? col.key
          const check = col.type === 'selection'
          const slot = col.slots?.default ?? slots[key]
          return h('td', { class: check ? 'k-table-selection' : undefined, style: { textAlign: col.align }, onClick: check ? e => e.stopPropagation() : undefined },
            check ? checkbox([row], `选择第 ${index + 1} 行`) : slot?.({ row, index }) ?? String(row[key] ?? ''))
        }))) : h('tr', h('td', { colspan: cols.length }, slots.empty?.() ?? props.emptyText)))
      ]))
    }
  }
}
