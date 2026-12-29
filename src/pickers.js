import { computed, h, nextTick, ref } from 'vue'
import { Floating } from './floating.js'
import { KButton } from './basic.js'
import { KIcon } from './icons.js'
import { closeControl } from './close.js'

const props = { modelValue: String, disabled: Boolean, clearable: Boolean, placeholder: String, size: String }
const emits = ['update:modelValue', 'change', 'clear']

/**
 * 按本地日期生成日历键，避免 UTC 换日。
 * @param {Date} date 本地日期。
 * @returns {string} YYYY-MM-DD 格式日期。
 */
export function dateKey(date) {
  return [date.getFullYear().toString().padStart(4, '0'), pad(date.getMonth() + 1), pad(date.getDate())].join('-')
}

/** 将数字补齐两位，返回字符串。 */
function pad(number) { return String(number).padStart(2, '0') }

/**
 * 按月生成周一起始的六周日历。
 * @param {Date} date 当月任意日期。
 * @returns {Date[]} 包含前后补齐日期的 42 天。
 */
export function calendarDays(date) {
  const first = new Date(date.getFullYear(), date.getMonth(), 1)
  const offset = (first.getDay() + 6) % 7
  return Array.from({ length: 42 }, (_, i) => new Date(first.getFullYear(), first.getMonth(), i + 1 - offset))
}

/** 根据选择器属性、图标、提示和弹层内容返回触发器及通用选择逻辑。 */
function picker(config, emit, icon, placeholder, content, onShow) {
  const open = ref(false)
  /** 确认新值并关闭面板，无返回值。 */
  function commit(value) {
    emit('update:modelValue', value)
    emit('change', value)
    if (!value) emit('clear')
    open.value = false
  }
  return () => h('span', { class: 'k-picker' }, [
    h(Floating, {
      modelValue: open.value, disabled: config.disabled, onShow,
      'onUpdate:modelValue': value => { open.value = value }
    }, {
      reference: () => h(KButton, { disabled: config.disabled, size: config.size, 'aria-expanded': open.value && !config.disabled }, () => [
        icon === 'color' ? h('i', { class: 'k-swatch', style: { background: config.modelValue } }) : h(KIcon, { name: icon, size: 16 }),
        config.modelValue || config.placeholder || placeholder, h(KIcon, { name: 'down', size: 14, class: 'k-chevron' })
      ]),
      default: () => content(commit)
    }),
    config.clearable && config.modelValue && closeControl('清空', () => commit(''), { disabled: config.disabled })
  ])
}

export const KDatePicker = {
  props: { ...props, min: String, max: String, disabledDate: Function }, emits,
  /** 从日期字符串、范围及禁用函数生成可跨年切换的日历。 */
  setup(config, { emit }) {
    const month = ref(new Date())
    const days = computed(() => calendarDays(month.value))
    /** 根据上下界及回调判断日期是否不可选。 */
    function blocked(date) {
      const key = dateKey(date)
      return key < config.min || key > config.max || config.disabledDate?.(date)
    }
    /** 根据月份增量返回翻页按钮。 */
    function shift(amount, label) {
      const name = amount < 0 ? 'chevron-left' : 'chevron-right'
      return h('button', {
        type: 'button', 'aria-label': label,
        onClick: () => { month.value = new Date(month.value.getFullYear(), month.value.getMonth() + amount, 1) }
      }, Array.from({ length: Math.abs(amount) === 12 ? 2 : 1 }, () => h(KIcon, { name, size: 15 })))
    }
    /** 根据提交回调渲染日历，当前日期与选中日期分别标记。 */
    function calendar(commit) {
      const now = new Date()
      const today = dateKey(now)
      const heading = dateKey(month.value).slice(0, 7)
      return h('div', { class: 'k-calendar' }, [
        h('div', { class: 'k-calendar-head' }, [shift(-12, '上一年'), shift(-1, '上个月'),
          h('b', heading), shift(1, '下个月'), shift(12, '下一年')]),
        h('div', { class: 'k-days', key: heading }, [
          ...Array.from('一二三四五六日', label => h('small', label)),
          ...days.value.map(date => {
            const value = dateKey(date)
            return h('button', {
              type: 'button', title: value, 'aria-label': value, disabled: blocked(date), 'aria-pressed': config.modelValue === value,
              'aria-current': value === today ? 'date' : undefined,
              class: { outside: date.getMonth() !== month.value.getMonth(), today: value === today },
              onClick: () => commit(value)
            }, date.getDate())
          })
        ]),
        h('button', { type: 'button', class: 'k-action', disabled: blocked(now), onClick: () => commit(dateKey(new Date())) }, '今天')
      ])
    }
    return picker(config, emit, 'calendar', '选择日期', calendar, () => {
      const current = new Date(`${config.modelValue}T12:00:00`)
      month.value = Number.isNaN(current.getTime()) ? new Date() : current
    })
  }
}

export const KTimePicker = {
  props: { ...props, seconds: Boolean, step: { type: Number, default: 1 }, min: String, max: String }, emits,
  /** 按时、分和可选秒生成滚动列表，确认后输出时间字符串。 */
  setup(config, { emit }) {
    const parts = ref([0, 0, 0])
    const panel = ref(null)
    const value = computed(() => parts.value.slice(0, config.seconds ? 3 : 2).map(pad).join(':'))
    /** 展开时仅滚动选择器内部各列，使选中时间可见，无参数及返回值。 */
    function centerSelection() {
      for (const item of panel.value?.querySelectorAll('[aria-pressed=true]') ?? []) {
        const list = item.parentElement
        list.scrollTop = item.offsetTop - (list.clientHeight - item.offsetHeight) / 2
      }
    }
    return picker(config, emit, 'clock', '选择时间', commit => [
      h('div', { class: 'k-time', ref: panel }, ['时', '分', '秒'].slice(0, config.seconds ? 3 : 2).map((label, index) =>
        h('div', { role: 'group', 'aria-label': label }, [h('b', label), h('div', Array.from({ length: index ? 60 : 24 }, (_, n) => {
          if (index === 1 && n % Math.max(1, config.step)) return null
          return h('button', {
            type: 'button', 'aria-pressed': parts.value[index] === n,
            onClick: () => { parts.value[index] = n }
          }, pad(n))
        }))])
      )),
      h('div', { class: 'k-confirm-actions' }, [value.value, h(KButton, {
        tone: 'primary', size: 'small', disabled: value.value < config.min || value.value > config.max,
        onClick: () => commit(value.value)
      }, () => '确定')])
    ], () => {
      const values = (config.modelValue || '').split(':').map(Number)
      parts.value = [0, 1, 2].map(i => values[i] || 0)
      parts.value[1] -= parts.value[1] % Math.max(1, config.step)
      nextTick(centerSelection)
    })
  }
}

export const KColorPicker = {
  props: { ...props, colors: { type: Array, default: () => ['#397afa', '#f3619e', '#ef7126', '#139c60', '#8355de', '#20293c'] } }, emits,
  /** 接受预设列表和 HEX 值，返回预设、原生拾色和手工输入组合面板。 */
  setup(config, { emit }) {
    const color = ref('#397afa')
    const valid = computed(() => /^#[0-9a-f]{6}$/i.test(color.value))
    return picker(config, emit, 'color', '选择颜色', commit => [
      h('div', { class: 'k-swatches' }, config.colors.map(value => h('button', {
        type: 'button', title: value, 'aria-label': value, 'aria-pressed': String(value).toLowerCase() === color.value.toLowerCase(),
        style: { background: value }, onClick: () => commit(value)
      }))),
      h('div', { class: 'k-color-edit' }, [
        h('input', { type: 'color', 'aria-label': '自定义颜色', value: valid.value ? color.value : '#000000', onInput: e => { color.value = e.target.value } }),
        h('input', { 'aria-label': 'HEX', maxlength: 7, value: color.value, onInput: e => { color.value = e.target.value } }),
        h(KButton, { disabled: !valid.value, size: 'small', tone: 'primary', onClick: () => commit(color.value) }, () => '确定')
      ])
    ], () => { color.value = config.modelValue || '#397afa' })
  }
}

export const KRate = {
  props: { modelValue: Number, max: { type: Number, default: 5 }, icon: String, disabled: Boolean, clearable: Boolean, showScore: Boolean },
  emits,
  /** 根据评分和悬浮值渲染星级按钮，点击后提交整数分数。 */
  setup(config, { emit }) {
    const hover = ref(0)
    return () => h('div', { class: 'k-rate', onMouseleave: () => { hover.value = 0 } }, [
      ...Array.from({ length: config.max }, (_, i) => h('button', {
        type: 'button', disabled: config.disabled, 'aria-label': `${i + 1} 分`, 'aria-pressed': config.modelValue === i + 1,
        class: { filled: i < (hover.value || config.modelValue) },
        onMouseenter: () => { if (!config.disabled) hover.value = i + 1 },
        onClick: () => {
          const value = config.clearable && config.modelValue === i + 1 ? 0 : i + 1
          emit('update:modelValue', value)
          emit('change', value)
          hover.value = 0
        }
      }, h(KIcon, { name: config.icon || 'star', size: 22 }))),
      config.showScore && h('span', `${hover.value || config.modelValue || 0} 分`)
    ])
  }
}
