import { h, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { reducedMotion } from './motion.js'

export const KNovelDialog = {
  name: 'KNovelDialog',
  props: {
    speaker: String,
    text: { type: String, default: '' },
    interval: { type: Number, default: 45 }
  },
  emits: ['finish', 'next'],
  /** 根据台词属性与事件上下文返回可跳过打字的对话按钮。 */
  setup(props, { emit }) {
    const visible = ref(props.text)
    let timer

    /** 停止当前播放并通知整句已显示，无入参和返回值。 */
    function finish() {
      clearInterval(timer)
      visible.value = props.text
      emit('finish')
    }

    /** 从句首按字素播放，避免拆开组合字符；无入参和返回值。 */
    function play() {
      clearInterval(timer)
      if (!props.text || !(props.interval > 0) || reducedMotion()) return finish()
      const segments = new Intl.Segmenter().segment(props.text)[Symbol.iterator]()
      visible.value = ''
      timer = setInterval(() => {
        visible.value += segments.next().value.segment
        if (visible.value === props.text || reducedMotion()) finish()
      }, props.interval)
    }

    /** 补全台词或请求下一句，无入参和返回值。 */
    function advance() {
      if (visible.value !== props.text) finish()
      else emit('next')
    }

    onMounted(play)
    watch(() => [props.text, props.speaker, props.interval], play)
    onBeforeUnmount(() => clearInterval(timer))
    return () => h('button', {
      type: 'button', class: 'k-novel-dialog', onClick: advance,
      'aria-label': [props.speaker, props.text, visible.value === props.text ? '继续' : '显示全文'].filter(Boolean).join('，')
    }, [
      props.speaker && h('span', { class: 'k-novel-speaker' }, props.speaker),
      h('span', { class: 'k-novel-line' }, visible.value),
      visible.value === props.text && h('span', { class: 'k-novel-flower', 'aria-hidden': true })
    ])
  }
}

export const KNovelChoices = {
  name: 'KNovelChoices',
  props: { options: { type: Array, required: true } },
  emits: ['select'],
  /** 根据分支列表与事件上下文返回一组可键盘操作的选项。 */
  setup(props, { emit }) {
    return () => h('div', { class: 'k-novel-choices', role: 'group', 'aria-label': '剧情选项' },
      props.options.map(option => h('button', {
        type: 'button', class: 'k-novel-option', key: option.value, disabled: option.disabled,
        onClick: () => emit('select', option.value)
      }, option.label)))
  }
}
