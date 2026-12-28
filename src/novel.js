import { h, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { reducedMotion } from './motion.js'
import { closeControl } from './close.js'
import { KIcon } from './icons.js'
import { toneNames } from './theme.js'

export const KNovelStage = {
  name: 'KNovelStage',
  props: { modelValue: Boolean, label: { type: String, default: '视觉小说' } },
  emits: ['update:modelValue', 'open', 'close'],
  /** 根据显示状态与插槽生成全屏舞台，交由原生模态框管理焦点。 */
  setup(props, { slots, emit }) {
    const stage = ref(null)
    /** 同步外部开关并发送实际显隐事件，无参数和返回值。 */
    function sync() {
      if (props.modelValue === stage.value.open) return
      if (props.modelValue) stage.value.showModal()
      else stage.value.close()
      emit(props.modelValue ? 'open' : 'close')
    }

    /** 通过关闭按钮或原生取消事件请求退出，无返回值。 */
    function dismiss(event) {
      event.preventDefault()
      emit('update:modelValue', false)
    }

    onMounted(sync)
    watch(() => props.modelValue, sync, { flush: 'post' })
    onBeforeUnmount(() => stage.value.close())
    return () => h('dialog', {
      ref: stage, class: 'k-novel-stage', 'aria-label': props.label, onCancel: dismiss
    }, props.modelValue ? [
      closeControl('退出全屏', dismiss, { autofocus: true }),
      h('div', { class: 'k-novel-content' }, slots.default?.())
    ] : [])
  }
}

let segmenter
const opacity = { type: Number, default: 0.93 }

/** 将底色及边框的不透明度限制在 0–1，返回面板与选项共享的样式变量。 */
function backgroundStyle(value) {
  return { '--k-novel-opacity': Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : opacity.default }
}

/** 创建独立的底色与边框装饰层，无入参，返回不参与交互的节点。 */
function frame() {
  return h('span', { class: 'k-novel-frame', 'aria-hidden': true })
}

export const KNovelDialog = {
  name: 'KNovelDialog',
  props: {
    opacity,
    speaker: String,
    portrait: String,
    showPortrait: { type: Boolean, default: true },
    flipPortrait: Boolean,
    portraitPosition: { type: String, default: 'left' },
    portraitWidth: [Number, String],
    text: { type: String, default: '' },
    interval: { type: Number, default: 45 },
    waitForChoice: Boolean
  },
  emits: ['finish', 'next'],
  /** 根据台词、附加内容与事件上下文返回可跳过打字的对话框。 */
  setup(props, { emit, slots }) {
    const visible = ref(props.text)
    const complete = ref(true)
    let timer

    /** 仅在文本子树订阅逐字变化，无参数，返回当前可见字符串。 */
    function TypedLine() { return visible.value }

    /** 停止当前播放并通知整句已显示，无入参和返回值。 */
    function finish() {
      if (complete.value) return
      clearInterval(timer)
      visible.value = props.text
      complete.value = true
      emit('finish')
    }

    /** 从句首按字素播放，避免拆开组合字符；无入参和返回值。 */
    function play() {
      clearInterval(timer)
      complete.value = false
      if (!props.text || !(props.interval > 0) || reducedMotion()) return finish()
      segmenter ??= new Intl.Segmenter()
      const segments = segmenter.segment(props.text)[Symbol.iterator]()
      visible.value = ''
      timer = setInterval(() => {
        const next = segments.next()
        if (next.done || reducedMotion()) return finish()
        visible.value += next.value.segment
        if (visible.value === props.text) finish()
      }, props.interval)
    }

    /** 补全台词或请求下一句，无入参和返回值。 */
    function advance() {
      if (visible.value !== props.text) finish()
      else if (!props.waitForChoice) emit('next')
    }

    onMounted(play)
    watch([() => props.text, () => props.speaker, () => props.interval], play)
    onBeforeUnmount(() => clearInterval(timer))
    return () => {
      const done = complete.value
      const waiting = done && props.waitForChoice
      const panel = h('div', { class: 'k-novel-panel', style: backgroundStyle(props.opacity) }, [
        frame(),
        props.speaker && h('span', { class: 'k-novel-speaker' }, props.speaker),
        !waiting && h('button', {
          type: 'button', class: 'k-novel-advance', onClick: advance,
          'aria-label': [props.speaker, props.text, done ? '继续' : '显示全文'].filter(Boolean).join('，')
        }, done ? h(KIcon, { name: 'sakura', gradient: true, size: 24, class: 'k-novel-flower' }) : null),
        h('div', { class: 'k-novel-line' }, [
          props.text && h('span', { class: 'k-novel-text', 'aria-hidden': !waiting }, [h(TypedLine)]),
          slots.default && h('div', { class: 'k-novel-extra' }, slots.default({ done }))
        ])
      ])
      return h('div', { class: 'k-novel-dialog' }, [
        props.portrait && props.showPortrait && h('img', {
          class: ['k-novel-portrait', { 'is-flipped': props.flipPortrait }], src: props.portrait, alt: '', draggable: false,
          'data-position': props.portraitPosition,
          style: { width: typeof props.portraitWidth === 'number' ? `${props.portraitWidth}px` : props.portraitWidth }
        }),
        panel
      ])
    }
  }
}

export const KNovelChoices = {
  name: 'KNovelChoices',
  props: { opacity, options: { type: Array, required: true }, tone: { type: String, default: 'primary' } },
  emits: ['select'],
  /** 根据分支列表与事件上下文返回一组可键盘操作的选项。 */
  setup(props, { emit }) {
    return () => h('div', { class: 'k-novel-choices', style: backgroundStyle(props.opacity), role: 'group', 'aria-label': '剧情选项' },
      props.options.map(option => {
        const tone = option.tone ?? props.tone
        return h('button', {
          type: 'button', class: ['k-novel-option', toneNames.includes(tone) ? `k-${tone}` : 'k-primary'],
          key: option.value, disabled: option.disabled, onClick: () => emit('select', option.value)
        }, [frame(), option.label])
      }))
  }
}
