import { computed, h, ref, watch, onBeforeUnmount, onMounted } from 'vue'
import { KIcon } from './icons.js'
import { reducedMotion } from './motion.js'

/** 根据展示类型生成带图形、说明与操作区的状态组件。 */
function status(empty) {
  return {
    props: { title: String, description: String, icon: String, tone: String },
    /** 根据状态色与内容插槽返回状态区域。 */
    setup(props, { slots }) {
      return () => h('div', { class: ['k-status', `k-${props.tone || (empty ? 'info' : 'success')}`] }, [
        slots.icon?.() ?? h(KIcon, { name: props.icon || (empty ? 'sakura' : 'check'), size: 38, gradient: empty && !props.icon && !props.tone }),
        props.title && h('strong', props.title),
        h('span', props.description ?? (empty ? '暂无数据' : '操作成功')),
        slots.extra?.() ?? slots.default?.()
      ])
    }
  }
}

export const KEmpty = status(true)
export const KResult = status(false)

export const KTimeline = {
  props: { reverse: Boolean },
  /** 将时间节点呈现为有序列表，可反转显示顺序。 */
  setup(props, { slots }) {
    return () => h('ol', { class: ['k-timeline', { 'is-reverse': props.reverse }] }, slots.default?.())
  }
}

export const KTimelineItem = {
  props: { timestamp: String, tone: String, hollow: Boolean },
  /** 将时间、节点色与主体内容组合成时间线条目。 */
  setup(props, { slots }) {
    return () => h('li', { class: [props.tone && `k-${props.tone}`, { 'is-hollow': props.hollow }] }, [
      h('time', props.timestamp), slots.default?.()
    ])
  }
}

export const KDescriptions = {
  props: { title: String, column: { type: Number, default: 3 }, border: Boolean, vertical: Boolean },
  /** 根据列数和方向返回响应式描述列表。 */
  setup(props, { slots }) {
    return () => h('section', [props.title && h('strong', props.title), h('dl', {
      class: ['k-descriptions', { 'is-bordered': props.border, 'is-vertical': props.vertical }], style: { '--cols': props.column }
    }, slots.default?.())])
  }
}

export const KDescriptionsItem = {
  props: { label: String, span: { type: Number, default: 1 } },
  /** 将标签和内容包装为可跨列的描述项。 */
  setup(props, { slots }) {
    return () => h('div', { style: { '--item-span': props.span } }, [h('dt', slots.label?.() ?? props.label), h('dd', slots.default?.())])
  }
}

export const KStatistic = {
  props: {
    title: String, value: { type: Number, default: 0 }, prefix: String, suffix: String,
    precision: Number, animated: Boolean, duration: { type: Number, default: 600 }
  },
  /** 将目标数字格式化，按动画偏好从上次显示值平滑过渡。 */
  setup(props, { slots }) {
    const display = ref(props.value)
    const formatter = computed(() => {
      const digits = Math.min(20, Math.max(0, props.precision || 0))
      return new Intl.NumberFormat('zh-CN', { minimumFractionDigits: digits, maximumFractionDigits: digits })
    })
    /** 仅更新格式化数值，不重复调用前后缀插槽；无参数，返回字符串。 */
    function NumberText() { return formatter.value.format(display.value) }
    let frame
    /** 接收目标值与可选初值并启动插值，无返回值。 */
    function animate(target, from = display.value) {
      cancelAnimationFrame(frame)
      if (!props.animated || reducedMotion() || props.duration <= 0) { display.value = target; return }
      const start = performance.now()
      /** 根据帧时间推进数值或在偏好变更时直接到达终值。 */
      function tick(now) {
        const ratio = reducedMotion() ? 1 : Math.max(0, Math.min(1, (now - start) / props.duration))
        display.value = target + (from - target) * (1 - ratio) ** 3
        if (ratio < 1) frame = requestAnimationFrame(tick)
      }
      frame = requestAnimationFrame(tick)
    }
    onMounted(() => animate(props.value, 0))
    watch(() => props.value, value => animate(value))
    onBeforeUnmount(() => cancelAnimationFrame(frame))
    return () => {
      return h('div', { class: 'k-statistic' }, [slots.title?.() ?? props.title, h('strong', [
        slots.prefix?.() ?? (props.prefix && h('small', { class: 'k-statistic-prefix' }, props.prefix)), h(NumberText),
        slots.suffix?.() ?? (props.suffix && h('small', { class: 'k-statistic-suffix' }, props.suffix))
      ])])
    }
  }
}
