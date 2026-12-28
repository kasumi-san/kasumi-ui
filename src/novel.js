import { h, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { reducedMotion } from './motion.js'
import { closeControl } from './close.js'
import { KIcon } from './icons.js'
import { toneNames } from './theme.js'
import { KButton } from './basic.js'

export const KNovelStory = {
  props: { lines: Array, modelValue: Number, saveKey: String, interval: Number },
  emits: ['update:modelValue', 'end'],
  /** 将线性剧情、进度与可选存档键组合为可回看的故事播放器。 */
  setup(props, { emit }) {
    const history = ref(false)
    const message = ref('')
    const checkpoint = ref(null)
    /** 以当前行号保存或读取同一故事的进度，无返回值。 */
    function transfer(save, index) {
      const key = `kasumi:story:${props.saveKey}`
      try {
        if (save) {
          if (props.saveKey) localStorage.setItem(key, String(index))
          checkpoint.value = index
          message.value = `已存档 · ${index + 1}`
          return
        }
        const raw = props.saveKey ? localStorage.getItem(key) : checkpoint.value
        const saved = Number(raw)
        if (raw == null || !Number.isInteger(saved) || !props.lines?.[saved]) {
          message.value = '没有可用存档'
          return
        }
        emit('update:modelValue', saved)
        message.value = `已读档 · ${saved + 1}`
      } catch {
        message.value = '浏览器存储不可用'
      }
    }
    return () => {
      const index = props.modelValue ?? 0
      const line = props.lines?.[index]
      if (!line) return null
      return h('section', { class: 'k-story' }, [
        h('div', { class: 'k-space' }, [
          h(KButton, { size: 'small', onClick: () => transfer(true, index) }, () => '存档'),
          h(KButton, { size: 'small', onClick: () => transfer(false, index) }, () => '读档'),
          h(KButton, { size: 'small', 'aria-expanded': history.value, onClick: () => { history.value = !history.value } }, () => '历史记录'),
          h('small', { role: 'status' }, message.value)
        ]),
        history.value && h('ol', props.lines.slice(0, index + 1).map((item, i) => h('li', { key: i }, `${item.speaker || '旁白'}：${item.text}`))),
        h('div', { class: 'k-story-scene', 'data-effect': line.effect }, [
          line.background && h('img', { key: line.background, src: line.background, alt: '', class: 'k-story-bg' }),
          line.chapter && h('strong', { class: 'k-ribbon' }, line.chapter),
          h('div', { class: 'k-story-cast' }, line.cast?.map(actor => h('img', {
            src: actor.src, alt: actor.name || '', class: { 'is-speaking': actor.name === line.speaker },
            style: { transform: actor.flip ? 'scaleX(-1)' : undefined }
          }))),
          h(KNovelDialog, { speaker: line.speaker, text: line.text, interval: props.interval,
            onNext: () => index + 1 < props.lines.length ? emit('update:modelValue', index + 1) : emit('end') })
        ])
      ])
    }
  }
}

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
