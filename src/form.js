import { computed, h, inject, nextTick, onBeforeUnmount, provide, ref, toRaw, watch } from 'vue'

const formKey = Symbol('form')
const patterns = new WeakMap()

/** 按规则复用正则并复位全局匹配游标，返回输入值是否匹配。 */
function matches(rule, value) {
  let cached = patterns.get(rule)
  if (cached?.pattern !== rule.pattern) {
    cached = { pattern: rule.pattern, regex: new RegExp(rule.pattern) }
    patterns.set(rule, cached)
  }
  cached.regex.lastIndex = 0
  return cached.regex.test(value)
}

/**
 * 按顺序执行内置约束与异步校验器。
 * @param {unknown} value 字段当前值。
 * @param {object|object[]} rules 单条规则或规则数组。
 * @param {object} [model] 跨字段校验所需的模型。
 * @param {'change'|'blur'} [trigger] 留空时校验全部规则。
 * @returns {Promise<string>} 第一条错误信息，通过时为空字符串。
 */
export async function validateRules(value, rules, model = {}, trigger) {
  for (const rule of [rules].flat().filter(Boolean)) {
    if (trigger && rule.trigger && ![rule.trigger].flat().includes(trigger)) continue
    const empty = value == null || (typeof value === 'string' && !value.trim()) || (Array.isArray(value) && !value.length)
    if (empty && rule.required) return rule.message || '请填写此项'
    if (!empty) {
      const size = typeof value === 'number' ? value : value.length
      if (size < rule.min || size > rule.max) return rule.message || '超出允许范围'
      if (rule.pattern && !matches(rule, value)) return rule.message || '格式不正确'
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
  props: {
    model: { type: Object, required: true }, rules: Object, disabled: Boolean, inline: Boolean,
    labelWidth: String, validateDebounce: { type: Number, default: 0 }
  },
  emits: ['submit', 'invalid'],
  /** 收集表单项，提供批量校验、重置方法并返回原生表单。 */
  setup(props, { slots, emit, expose }) {
    const fields = new Set()
    const membership = ref(0)
    const cancellation = ref(0)
    let submission = 0
    provide(formKey, { props, fields, membership })
    onBeforeUnmount(() => { cancellation.value++ })
    /** 按字段名或字段名列表选择表单项，未指定时返回所有项。 */
    function targets(names) {
      return [...fields].filter(field => !names || [names].flat().includes(field.name()))
    }
    /**
     * 在同一模型版本上校验指定字段，仅最新提交发布事件。
     * @param {string|string[]} [names] 字段名，默认全部。
     * @param {number} [ticket] 内部提交序号，普通校验不传。
     * @returns {Promise<boolean>} 完成且全部通过时为真，失败或取消为假。
     */
    async function validate(names, ticket) {
      const epoch = cancellation.value
      // 全量规则可以跨字段读 model，仅在校验期间监测整份模型，变化后丢弃整轮结果。
      while (epoch === cancellation.value && (!ticket || ticket === submission)) {
        await nextTick()
        if (epoch !== cancellation.value || (ticket && ticket !== submission)) return false
        let stale = false
        let retry
        const changed = new Promise(resolve => { retry = resolve })
        const stop = watch([() => props.model, membership, cancellation], () => {
          stale = true
          retry()
        }, { deep: true, flush: 'sync' })
        try {
          const results = await Promise.race([Promise.all(targets(names).map(field => field.validate())), changed])
          if (stale || (ticket && ticket !== submission)) continue
          const valid = results.every(Boolean)
          if (ticket && !props.disabled) emit(valid ? 'submit' : 'invalid', props.model)
          return valid
        } finally {
          stop()
        }
      }
      return false
    }
    /** 将指定字段重置至初值并清除错误，无返回值。 */
    function resetFields(names) {
      cancellation.value++
      targets(names).forEach(field => field.reset())
    }
    /** 清除指定字段错误并使待提交结果失效，无返回值。 */
    function clearValidate(names) {
      cancellation.value++
      targets(names).forEach(field => field.clear())
    }
    /** 执行公开的指定字段校验，返回是否通过的 Promise。 */
    function check(names) { return validate(names) }
    expose({ validate: check, validateField: check, resetFields, clearValidate })
    return () => h('form', {
      class: 'k-form', novalidate: true,
      onSubmit: event => {
        event.preventDefault()
        if (!props.disabled) validate(undefined, ++submission)
      },
      onReset: event => { event.preventDefault(); resetFields() }
    }, h('fieldset', {
      disabled: props.disabled, class: { 'is-inline': props.inline },
      style: { '--form-columns': props.labelWidth ? `${props.labelWidth} minmax(0,1fr)` : undefined }
    }, slots.default?.({ validate: check, resetFields })))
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
    let timer
    let full
    /** 按触发来源校验，仅最新一次异步结果可以修改错误信息，返回布尔值。 */
    function validate(trigger) {
      clearTimeout(timer)
      if (trigger && full) return full
      const current = ++version
      const task = validateRules(value.value, rules.value, form?.props.model, trigger).then(message => {
        if (version === current) error.value = message
        if (full === task) full = null
        return !message
      })
      if (!trigger) full = task
      return task
    }
    /** 取消未完成校验并清除错误，无参数及返回值。 */
    function clear() {
      clearTimeout(timer)
      full = null
      version++
      error.value = ''
    }
    const field = {
      name: () => props.prop, validate, clear,
      /** 恢复字段初值，无参数及返回值。 */
      reset() {
        stop()
        form.props.model[props.prop] = structuredClone(initial)
        stop = observe()
        clear()
      }
    }
    /** 合并同一轮字段修改，返回可在重置与卸载时停止的监听器。 */
    function observe() {
      return watch(value, () => {
        version++
        full = null
        clearTimeout(timer)
        const delay = form?.props.validateDebounce
        if (delay > 0) timer = setTimeout(() => validate('change'), delay)
        else validate('change')
      }, { deep: true })
    }
    let stop = observe()
    if (props.prop && form) {
      form.fields.add(field)
      form.membership.value++
    }
    onBeforeUnmount(() => {
      stop()
      clear()
      if (form?.fields.delete(field)) form.membership.value++
    })
    return () => h('div', { class: ['k-form-item', { 'has-error': error.value }] }, [
      props.label && h('label', { for: props.for }, [rules.value.some(r => r.required) && h('b', '* '), props.label]),
      h('div', { onFocusout: event => { if (!event.currentTarget.contains(event.relatedTarget)) validate('blur') } }, [
        slots.default?.({ error: error.value }), error.value && h('small', { role: 'alert' }, error.value)
      ])
    ])
  }
}
