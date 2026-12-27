import { computed, h, inject, onBeforeUnmount, provide, ref, toRaw, watch } from 'vue'

const formKey = Symbol('form')

/** 校验字段值，依次应用规则并返回首条错误或空字符串。 */
export async function validateRules(value, rules, model = {}, trigger) {
  for (const rule of [rules].flat().filter(Boolean)) {
    if (trigger && rule.trigger && ![rule.trigger].flat().includes(trigger)) continue
    const empty = value == null || (typeof value === 'string' && !value.trim()) || (Array.isArray(value) && !value.length)
    if (empty && rule.required) return rule.message || '请填写此项'
    if (!empty) {
      const size = typeof value === 'number' ? value : value.length
      if (size < rule.min || size > rule.max) return rule.message || '超出允许范围'
      if (rule.pattern && !new RegExp(rule.pattern).test(value)) return rule.message || '格式不正确'
    }
    if (rule.validator) {
      try {
        const result = await rule.validator(value, model)
        if (result === false || typeof result === 'string') return rule.message || result || '校验未通过'
      } catch (error) {
        return rule.message || error.message || '校验未通过'
      }
    }
  }
  return ''
}

export const KForm = {
  props: { model: { type: Object, required: true }, rules: Object, disabled: Boolean, inline: Boolean, labelWidth: String },
  emits: ['submit', 'invalid'],
  /** 收集表单项，提供批量校验、重置方法并返回原生表单。 */
  setup(props, { slots, emit, expose }) {
    const fields = new Set()
    provide(formKey, { props, fields })
    /** 按字段名或字段名列表选择表单项，未指定时返回所有项。 */
    function targets(names) {
      return [...fields].filter(field => !names || [names].flat().includes(field.name()))
    }
    /** 校验所有或指定字段，返回是否通过。 */
    async function validate(names) {
      return (await Promise.all(targets(names).map(field => field.validate()))).every(Boolean)
    }
    /** 将指定字段重置至初值并清除错误，无返回值。 */
    function resetFields(names) {
      targets(names).forEach(field => field.reset())
    }
    expose({ validate, validateField: validate, resetFields, clearValidate: names => targets(names).forEach(f => f.clear()) })
    return () => h('form', {
      class: 'k-form', novalidate: true,
      onSubmit: async event => {
        event.preventDefault()
        if (!props.disabled) emit(await validate() ? 'submit' : 'invalid', props.model)
      },
      onReset: event => { event.preventDefault(); resetFields() }
    }, h('fieldset', {
      disabled: props.disabled, class: { 'is-inline': props.inline },
      style: { '--label-width': props.labelWidth ? `${props.labelWidth} minmax(0,1fr)` : undefined }
    }, slots.default?.({ validate, resetFields })))
  }
}

export const KFormItem = {
  props: { label: String, prop: String, rules: [Array, Object], required: Boolean, for: String },
  /** 将字段绑定到最近的表单，返回标签、控件与实时校验结果。 */
  setup(props, { slots }) {
    const form = inject(formKey, null)
    const value = computed(() => form?.props.model[props.prop])
    const rules = computed(() => [props.required && { required: true }, props.rules ?? form?.props.rules?.[props.prop]].flat().filter(Boolean))
    const initial = structuredClone(toRaw(value.value))
    const error = ref('')
    let version = 0
    let resetting = false
    /** 按触发来源校验，仅最新一次异步结果可以修改错误信息，返回布尔值。 */
    async function validate(trigger) {
      const current = ++version
      const message = await validateRules(value.value, rules.value, form?.props.model, trigger)
      if (version !== current) return false
      error.value = message
      return !message
    }
    /** 取消未完成校验并清除错误，无参数及返回值。 */
    function clear() {
      version++
      error.value = ''
    }
    const field = {
      name: () => props.prop, validate, clear,
      /** 恢复字段初值，无参数及返回值。 */
      reset() {
        resetting = true
        form.props.model[props.prop] = structuredClone(initial)
        resetting = false
        clear()
      }
    }
    if (props.prop) form?.fields.add(field)
    onBeforeUnmount(() => form?.fields.delete(field))
    watch(value, () => { if (!resetting) validate('change') }, { deep: true, flush: 'sync' })
    return () => h('div', { class: ['k-form-item', { 'has-error': error.value }] }, [
      props.label && h('label', { for: props.for }, [rules.value.some(r => r.required) && h('b', '* '), props.label]),
      h('div', { onFocusout: event => { if (!event.currentTarget.contains(event.relatedTarget)) validate('blur') } }, [
        slots.default?.({ error: error.value }), error.value && h('small', { role: 'alert' }, error.value)
      ])
    ])
  }
}
