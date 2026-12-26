import { h } from 'vue'

const model = { modelValue: [String, Number, Boolean], disabled: Boolean }
const emits = ['update:modelValue']

/** 按是否多行生成文本输入组件。 */
function field(multiline) {
  return {
    props: model, emits,
    /** 绑定输入值与事件，返回原生表单控件。 */
    setup(props, { emit }) {
      return () => h(multiline ? 'textarea' : 'input', {
        class: 'k-field', disabled: props.disabled, value: props.modelValue,
        onInput: event => emit('update:modelValue', event.target.value)
      })
    }
  }
}

export const KInput = field(false)
export const KTextarea = field(true)
export const KSelect = {
  props: { ...model, options: { type: Array, required: true } }, emits,
  /** 将选项数组和当前值映射为下拉框，保留选项原始值类型。 */
  setup(props, { emit }) {
    return () => h('select', {
      class: 'k-field', disabled: props.disabled,
      onChange: event => emit('update:modelValue', props.options[event.target.selectedIndex].value)
    }, props.options.map(item => h('option', {
      selected: item.value === props.modelValue, disabled: item.disabled, value: item.value
    }, item.label)))
  }
}

/** 根据单选、多选或开关类型返回选择组件。 */
function choice(kind) {
  const radio = kind === 'radio'
  const toggle = kind === 'switch'
  return {
    props: { ...model, value: [String, Number, Boolean] }, emits, inheritAttrs: false,
    /** 从模型值与标签插槽生成可键盘操作的控件。 */
    setup(props, { attrs, emit, slots }) {
      return () => h('label', { class: 'k-choice' }, [
        h('input', {
          ...attrs, type: radio ? 'radio' : 'checkbox', role: toggle ? 'switch' : undefined,
          disabled: props.disabled, checked: radio ? props.modelValue === props.value : props.modelValue,
          onChange: event => emit('update:modelValue', radio ? props.value : event.target.checked)
        }), slots.default?.()
      ])
    }
  }
}

export const KRadio = choice('radio')
export const KCheckbox = choice('checkbox')
export const KSwitch = choice('switch')
export const KSlider = {
  props: model, emits,
  /** 从数值模型生成滑块并回传数字。 */
  setup(props, { emit }) {
    return () => h('input', {
      type: 'range', class: 'k-slider', value: props.modelValue, disabled: props.disabled,
      onInput: event => emit('update:modelValue', event.target.valueAsNumber)
    })
  }
}
