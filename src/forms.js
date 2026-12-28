import { h, mergeProps, ref, useId, watch } from 'vue'
import { reducedMotion } from './motion.js'
import { closeControl } from './close.js'
import { children } from './slots.js'
import { KIcon } from './icons.js'
export { KSelect, KOption } from './select.js'
export { KForm, KFormItem, validateRules } from './form.js'
export { KDatePicker, KTimePicker, KColorPicker, KRate } from './pickers.js'
export { KUpload } from './upload.js'
export { KTransfer } from './transfer.js'

const scalar = [String, Number, Boolean]
const model = { modelValue: { type: scalar, default: null }, disabled: Boolean, size: String }
const emits = ['update:modelValue']

/** 根据尺寸和语义色返回控件类名。 */
function styleOf(props) {
  return [props.size && `k-${props.size}`, props.tone && `k-${props.tone}`]
}

/** 按是否多行生成文本输入组件。 */
function field(multiline) {
  return {
    inheritAttrs: false, emits: [...emits, 'clear'],
    props: { ...model, readonly: Boolean, clearable: Boolean, showCount: Boolean, showPassword: Boolean, prefixIcon: String, suffixIcon: String },
    /** 绑定输入值、清空动作和字数显示，返回输入组件。 */
    setup(props, { attrs, emit, slots }) {
      const control = ref(null)
      const visible = ref(false)
      let composing = false
      let committed
      /** 在输入法确认后同步完整文本，过滤浏览器追加的同值 input，无返回值。 */
      function input(event) {
        if (composing || event.isComposing) return
        const text = event.target.value
        if (text !== committed) emit('update:modelValue', text)
        committed = undefined
      }
      /** 结束原生组合输入，提交最终值一次，无返回值。 */
      function end(event) {
        if (!composing) return
        composing = false
        committed = event.target.value
        if (committed !== String(props.modelValue ?? '')) emit('update:modelValue', committed)
      }
      watch(() => props.modelValue, value => {
        if (String(value ?? '') !== committed) committed = undefined
      })
      return () => {
        const { class: classes, style, ...native } = attrs
        const count = String(props.modelValue ?? '').length
        return h('div', { class: ['k-field', classes, styleOf(props)], style }, [
          slots.prefix?.(), props.prefixIcon && h(KIcon, { name: props.prefixIcon }),
          h(multiline ? 'textarea' : 'input', mergeProps(native, {
            ref: control, disabled: props.disabled, readonly: props.readonly,
            value: composing ? control.value.value : props.modelValue,
            type: props.showPassword ? visible.value ? 'text' : 'password' : native.type,
            onCompositionstart: () => { composing = true }, onCompositionend: end, onChange: end, onInput: input
          })),
          props.showCount && h('small', native.maxlength != null ? `${count}/${native.maxlength}` : count),
          props.clearable && count > 0 && !props.disabled && !props.readonly && closeControl('清空输入', () => {
            emit('update:modelValue', '')
            emit('clear')
            control.value.focus()
          }),
          props.showPassword && h('button', {
            type: 'button', class: 'k-action', disabled: props.disabled, 'aria-pressed': visible.value,
            onClick: () => { visible.value = !visible.value }
          }, visible.value ? '隐藏' : '显示'),
          props.suffixIcon && h(KIcon, { name: props.suffixIcon }), slots.suffix?.()
        ])
      }
    }
  }
}

export const KInput = field(false)
export const KTextarea = field(true)
const choiceProps = {
  ...model, modelValue: { type: [...scalar, Array], default: false },
  tone: String, border: Boolean, button: Boolean, min: Number, max: Number
}

/** 为单选、多选或开关创建保留原生焦点和键盘交互的组件。 */
function choice(kind) {
  const radio = kind === 'radio'
  const toggle = kind === 'switch'
  return {
    props: {
      ...choiceProps, value: { type: scalar, default: undefined }, indeterminate: Boolean,
      activeText: String, inactiveText: String, loading: Boolean,
      ...(toggle && { activeIcon: String, inactiveIcon: String })
    },
    emits: [...emits, 'change'], inheritAttrs: false,
    /** 从值、组选项和插槽生成选择控件。 */
    setup(props, { attrs, emit, slots }) {
      return () => {
        const { modelValue, value, min, max } = props
        const array = !radio && !toggle && Array.isArray(modelValue)
        const checked = radio ? modelValue === value : array ? modelValue.includes(value) : Boolean(modelValue)
        const limited = array && (checked ? modelValue.length <= min : modelValue.length >= max)
        const icon = toggle && (checked ? props.activeIcon : props.inactiveIcon)
        return h('label', {
          class: ['k-choice', styleOf(props), { 'is-button': props.button, 'is-bordered': props.border }]
        }, [
          h('input', {
            ...attrs, type: radio ? 'radio' : 'checkbox', role: toggle ? 'switch' : undefined,
            disabled: props.disabled || props.loading || limited, checked, value, indeterminate: props.indeterminate,
            onChange: event => {
              let result = radio ? value : event.target.checked
              if (array) result = checked ? modelValue.filter(v => v !== value) : [...modelValue, value]
              emit('update:modelValue', result)
              emit('change', result)
            }
          }),
          icon && h(KIcon, { name: icon, class: 'k-switch-icon', size: 12, 'aria-hidden': true }),
          props.loading && h('i', { class: 'k-spinner' }),
          slots.default?.() ?? (checked ? props.activeText : props.inactiveText)
        ])
      }
    }
  }
}

export const KRadio = choice('radio')
export const KRadioButton = {
  /** 接受与单选项相同的属性及插槽，返回按钮式单选项。 */
  setup(_, { attrs, slots }) {
    return () => h(KRadio, { ...attrs, button: true }, slots)
  },
  inheritAttrs: false
}
export const KCheckbox = choice('checkbox')
export const KSwitch = choice('switch')

/** 按指定选择控件生成同名选项组。 */
function group(component) {
  return {
    props: {
      ...choiceProps, modelValue: component === KRadio ? model.modelValue : { type: Array, default: () => [] },
      options: Array, name: String, vertical: Boolean
    },
    emits: [...emits, 'change'],
    /** 合并组与单项属性，为整组返回一个双向绑定入口。 */
    setup(props, { emit, slots }) {
      const id = useId()
      return () => {
        const { options, name, vertical, ...shared } = props
        const entries = options ?? children(slots.default?.(), component === KRadio ? [KRadio, KRadioButton] : KCheckbox)
        return h('div', {
          role: component === KRadio ? 'radiogroup' : 'group', class: ['k-choices', { 'is-vertical': vertical }]
        }, entries.map(item => h(component, {
          ...shared, tone: item.tone ?? props.tone, name: name ?? id, key: item.value, value: item.value, disabled: props.disabled || item.disabled,
          button: props.button || item.component === KRadioButton, border: props.border || item.border === '' || Boolean(item.border),
          'onUpdate:modelValue': value => emit('update:modelValue', value), onChange: value => emit('change', value)
        }, () => item.slots?.default?.() ?? item.label)))
      }
    }
  }
}

export const KRadioGroup = group(KRadio)
export const KCheckboxGroup = group(KCheckbox)
export const KSlider = {
  props: { ...model, min: { type: Number, default: 0 }, max: { type: Number, default: 100 }, tone: String }, emits,
  /** 输入数值模型和范围，返回带已选底色的滑块。 */
  setup(props, { emit }) {
    return () => h('input', {
      type: 'range', class: ['k-slider', styleOf(props)], value: props.modelValue, disabled: props.disabled,
      min: props.min, max: props.max,
      style: { '--progress': `${100 * (props.modelValue - props.min) / (props.max - props.min || 1)}%` },
      onInput: event => emit('update:modelValue', event.target.valueAsNumber)
    })
  }
}

export const KInputNumber = {
  props: {
    ...model, min: { type: Number, default: -Infinity }, max: { type: Number, default: Infinity },
    step: { type: Number, default: 1 }, precision: { type: Number, default: 10 }
  },
  emits, inheritAttrs: false,
  /** 依据上下界、精度和步长返回可微调的数字框。 */
  setup(props, { attrs, emit }) {
    const input = ref(null)
    watch(() => props.modelValue, (value, previous) => {
      if (reducedMotion()) return
      input.value?.animate([{ translate: `0 ${value > previous ? 5 : -5}px`, opacity: .5 }, { translate: '0 0', opacity: 1 }], 160)
    })
    /**
     * 限定数值精度和范围，仅在输入有效时通知父组件。
     * @param {number} value 原生数值或步进后的值。
     * @returns {number|string|boolean} 应回写到原生控件的值，非法输入恢复原模型。
     */
    function update(value) {
      if (!Number.isFinite(value)) return props.modelValue ?? ''
      const rounded = Number(value.toFixed(Math.max(0, Math.min(20, props.precision))))
      const result = Math.max(props.min, Math.min(props.max, rounded))
      emit('update:modelValue', result)
      return result
    }
    /** 通过步进方向返回递减或递增按钮。 */
    function step(direction) {
      const blocked = direction > 0 ? props.modelValue >= props.max : props.modelValue <= props.min
      return h('button', {
        type: 'button', disabled: props.disabled || blocked, 'aria-label': direction > 0 ? '增加' : '减少',
        onClick: () => update(Number(props.modelValue) + props.step * direction)
      }, direction > 0 ? '+' : '−')
    }
    return () => h('div', { class: ['k-number', styleOf(props)] }, [
      step(-1), h('input', mergeProps(attrs, {
        ref: input, type: 'number', step: props.step, value: props.modelValue, disabled: props.disabled,
        min: Number.isFinite(props.min) ? props.min : undefined, max: Number.isFinite(props.max) ? props.max : undefined,
        onChange: event => { event.target.value = update(event.target.valueAsNumber) },
        onBlur: event => {
          if (!Number.isFinite(event.target.valueAsNumber)) event.target.value = props.modelValue ?? ''
        }
      })), step(1)
    ])
  }
}
