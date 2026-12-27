import { computed, h, mergeProps, nextTick, ref, useId, watch } from 'vue'
import { KIcon } from './icons.js'
import { closeControl } from './close.js'
import { transition } from './motion.js'
import { observeViewport, viewportBounds } from './viewport.js'
import { children, declaration } from './slots.js'

export const KOption = declaration('KOption')
export const KSelect = {
  inheritAttrs: false,
  /** 将 KOption 声明与 options 数组合并为同一种数据源。 */
  setup(_, { attrs, slots }) {
    return () => h(SelectControl, { ...attrs, options: attrs.options ?? children(slots.default?.(), KOption) }, slots)
  }
}

const SelectControl = {
  inheritAttrs: false,
  props: {
    modelValue: { type: [String, Number, Boolean, Array], default: null },
    options: { type: Array, required: true },
    placeholder: { type: String, default: '请选择' },
    emptyText: { type: String, default: '没有匹配的选项' },
    size: String, disabled: Boolean, clearable: Boolean, filterable: Boolean,
    multiple: Boolean, multipleLimit: Number, loading: Boolean, name: String
  },
  emits: ['update:modelValue', 'change', 'clear', 'visible-change'],
  /** 根据候选项、选择模式和模型值构造可搜索的组合框。 */
  setup(props, { attrs, slots, emit }) {
    const id = `k-list-${useId()}`
    const input = ref(null)
    const list = ref(null)
    const open = ref(false)
    const above = ref(false)
    const query = ref('')
    const active = ref(-1)
    const values = computed(() => {
      if (!props.multiple) return props.modelValue == null ? [] : [props.modelValue]
      return Array.isArray(props.modelValue) ? props.modelValue : []
    })
    const byValue = computed(() => new Map(props.options.map(item => [item.value, item])))
    const selected = computed(() => values.value.map(value => byValue.value.get(value) ?? { value, label: String(value) }))
    const matches = computed(() => props.loading ? [] : props.options.filter(item =>
      String(item.label).toLowerCase().includes(query.value.trim().toLowerCase())
    ))

    /** 根据选项禁用标记和多选上限返回是否禁止操作。 */
    function blocked(item) {
      return item.disabled || (props.multiple && props.multipleLimit > 0 &&
        values.value.length >= props.multipleLimit && !values.value.includes(item.value))
    }

    /** 将索引设为键盘活动项，并在更新后滚入面板可视区。 */
    function highlight(index) {
      active.value = index
      nextTick(() => list.value?.children[index]?.scrollIntoView({ block: 'nearest' }))
    }

    /** 按实际可见区域更新下拉方向和可用高度，兼容软键盘和屏幕旋转。 */
    function position() {
      if (!input.value || !list.value) return
      const rect = input.value.parentElement.getBoundingClientRect()
      const { top, bottom } = viewportBounds()
      const below = bottom - rect.bottom
      const upper = rect.top - top
      above.value = below < 244 && upper > below
      list.value.style.setProperty('--available', `${Math.max(44, (above.value ? upper : below) - 14)}px`)
    }
    watch(list, (el, _, cleanup) => {
      if (el) cleanup(observeViewport(position, input.value.parentElement))
    }, { flush: 'post' })

    /** 根据目标状态开合列表并复位检索，无返回值。 */
    function show(state) {
      if (state === open.value || (state && props.disabled)) return
      open.value = state
      query.value = ''
      if (state) input.value.focus({ preventScroll: true })
      emit('visible-change', state)
    }
    watch(() => props.disabled, disabled => { if (disabled) show(false) })
    watch([matches, open, query], ([items, , term], [previous, wasOpen, oldTerm]) => {
      if (!open.value) return
      const prior = previous[active.value]
      if (wasOpen && term === oldTerm && prior) {
        const retained = items.findIndex(item => item.value === prior.value && !blocked(item))
        if (retained === active.value) return
        if (retained >= 0) return highlight(retained)
      }
      const index = matches.value.findIndex(item => !blocked(item) && values.value.includes(item.value))
      highlight(index < 0 ? matches.value.findIndex(item => !blocked(item)) : index)
    })

    /** 向父级发送新值和变更通知，无返回值。 */
    function update(value) {
      emit('update:modelValue', value)
      emit('change', value)
    }

    /** 切换指定选项，单选时关闭列表，多选时保留输入焦点。 */
    function choose(item) {
      if (!item || props.disabled || blocked(item)) return
      const { value } = item
      if (props.multiple) {
        update(values.value.includes(value) ? values.value.filter(v => v !== value) : [...values.value, value])
        query.value = ''
        input.value.focus()
      } else {
        update(value)
        show(false)
      }
    }

    /** 根据组合框按键事件移动、确认或取消选择，无返回值。 */
    function keydown(event) {
      if (event.isComposing) return
      const key = event.key
      if (key === 'Escape' && open.value) {
        event.stopPropagation()
        event.preventDefault()
        show(false)
      } else if (key === 'Enter' || (key === ' ' && !props.filterable)) {
        event.preventDefault()
        if (open.value) choose(matches.value[active.value])
        else show(true)
      } else if (key === 'ArrowDown' || key === 'ArrowUp') {
        event.preventDefault()
        if (!open.value) return show(true)
        const length = matches.value.length
        const step = key === 'ArrowDown' ? 1 : -1
        for (let i = 1; i <= length; i++) {
          const index = (active.value + step * i + length) % length
          if (!blocked(matches.value[index])) return highlight(index)
        }
      }
    }

    /** 按标签和动作生成不抢占输入焦点的清除按钮。 */
    function removeButton(label, action) {
      return closeControl(label, event => {
        event.stopPropagation()
        action()
      }, { onMousedown: event => event.preventDefault() })
    }

    /** 根据选项及索引渲染列表行，允许替换选项内容。 */
    function option(item, index) {
      const checked = values.value.includes(item.value)
      return h('div', {
        id: `${id}-${index}`, role: 'option', key: item.value,
        'aria-selected': checked, 'aria-disabled': Boolean(blocked(item)),
        class: { 'is-active': index === active.value },
        onMousemove: () => { if (!blocked(item)) active.value = index },
        onClick: () => choose(item)
      }, [item.slots?.default?.() ?? slots.option?.({ item, checked }) ?? item.label, checked && h(KIcon, { name: 'check', size: 16 })])
    }

    return () => {
      const { class: classes, style, ...native } = attrs
      const label = selected.value[0]?.label
      const searching = props.filterable && open.value
      return h('div', {
        class: ['k-select', classes, props.size && `k-${props.size}`, { 'is-open': open.value, 'is-disabled': props.disabled }],
        style, onFocusout: event => { if (!event.currentTarget.contains(event.relatedTarget)) show(false) }
      }, [
        h('div', {
          class: 'k-select-box',
          onClick: event => {
            if (props.filterable && open.value && event.target === input.value) return
            show(!open.value)
          }
        }, [
          props.multiple && selected.value.map(item => h('span', { class: 'k-token', key: item.value }, [
            item.label, !props.disabled && !item.disabled && removeButton(`移除 ${item.label}`, () => choose(item))
          ])),
          h('input', mergeProps({
            ref: input, role: 'combobox', autocomplete: 'off', readonly: !props.filterable, disabled: props.disabled,
            'aria-label': props.placeholder, 'aria-expanded': open.value, 'aria-controls': open.value ? id : undefined,
            'aria-activedescendant': open.value && active.value >= 0 ? `${id}-${active.value}` : undefined,
            placeholder: props.multiple && selected.value.length ? '' : searching ? label ?? props.placeholder : props.placeholder,
            value: searching ? query.value : props.multiple ? '' : label ?? '',
            onInput: event => { show(true); query.value = event.target.value }, onKeydown: keydown
          }, native)),
          props.clearable && !props.disabled && selected.value.length > 0 && removeButton('清空选项', () => {
            update(props.multiple ? [] : null)
            show(false)
            input.value.focus()
            emit('clear')
          }),
          h(KIcon, { name: 'down', size: 16, class: 'k-chevron' })
        ]),
        props.name && selected.value.map(item => h('input', { key: item.value, type: 'hidden', name: props.name, value: item.value, disabled: props.disabled })),
        transition('k-pop', open.value && h('div', {
          ref: list, id, role: 'listbox', 'aria-multiselectable': props.multiple,
          class: ['k-options', { 'is-above': above.value }], onMousedown: event => event.preventDefault()
        }, matches.value.length ? matches.value.map(option) : h('div', { class: 'k-no-options' },
          props.loading ? '加载中…' : slots.empty?.() ?? props.emptyText)))
      ])
    }
  }
}
