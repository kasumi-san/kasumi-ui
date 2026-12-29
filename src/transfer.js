import { h, ref } from 'vue'
import { KButton } from './basic.js'
import { KCheckbox, KInput } from './forms.js'

export const KTransfer = {
  props: {
    data: { type: Array, required: true }, modelValue: { type: Array, default: () => [] },
    titles: { type: Array, default: () => ['可选项目', '已选项目'] }, filterable: Boolean, disabled: Boolean
  },
  emits: ['update:modelValue', 'change'],
  /** 根据选中键划分双栏，支持过滤、批量选择和双向移动。 */
  setup(props, { emit }) {
    const filters = ref(['', ''])
    const picked = ref(new Set())
    /** 切换指定可选项的临时勾选状态，不修改已提交值。 */
    function mark(items, checked) {
      for (const item of items) {
        if (checked) picked.value.add(item.key)
        else picked.value.delete(item.key)
      }
    }
    return () => {
      const keys = new Set(props.modelValue)
      const lists = [0, 1].map(side => props.data.filter(item => Number(keys.has(item.key)) === side &&
        item.label.toLowerCase().includes(filters.value[side].toLowerCase())))
      /** 从指定栏生成过滤和全选面板。 */
      function panel(side) {
        const items = lists[side]
        const allowed = items.filter(item => !item.disabled)
        const total = allowed.filter(item => picked.value.has(item.key)).length
        return h('div', { class: 'k-transfer-panel' }, [
          h(KCheckbox, {
            disabled: props.disabled || !allowed.length, modelValue: total > 0 && total === allowed.length,
            indeterminate: total > 0 && total < allowed.length, 'onUpdate:modelValue': value => mark(allowed, value)
          }, () => [props.titles[side], h('small', `${total}/${items.length}`)]),
          props.filterable && h(KInput, {
            size: 'small', placeholder: '筛选', prefixIcon: 'search', 'aria-label': `筛选${props.titles[side]}`, clearable: true, modelValue: filters.value[side],
            'onUpdate:modelValue': value => { filters.value[side] = value }
          }),
          h('div', { class: 'k-transfer-list' }, items.length ? items.map(item => h(KCheckbox, {
            key: item.key, disabled: props.disabled || item.disabled, modelValue: picked.value.has(item.key),
            'onUpdate:modelValue': value => mark([item], value)
          }, () => item.label)) : '暂无数据')
        ])
      }
      /** 按来源栏返回移动按钮，只移动当前筛选可见且可用的项目。 */
      function move(side) {
        const batch = lists[side].filter(item => picked.value.has(item.key) && !item.disabled)
        return h(KButton, {
          icon: side ? 'arrow-left' : 'arrow', tone: 'primary', size: 'small', disabled: !batch.length || props.disabled, 'aria-label': side ? '移回' : '移入',
          onClick: () => {
            for (const item of batch) {
              if (side) keys.delete(item.key)
              else keys.add(item.key)
            }
            mark(batch, false)
            emit('update:modelValue', [...keys])
            emit('change', [...keys], side ? 'left' : 'right', batch.map(item => item.key))
          }
        })
      }
      return h('div', { class: 'k-transfer' }, [panel(0), h('div', [move(0), move(1)]), panel(1)])
    }
  }
}
