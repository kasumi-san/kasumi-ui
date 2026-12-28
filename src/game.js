import { h } from 'vue'
import { KButton } from './basic.js'
import { KDecoration } from './scene.js'

/** 将装饰名称与可选标签转换为可嵌套的插槽组件。 */
function wrapper(name, tag = 'span') {
  return {
    /** 以默认插槽作为内容返回对应的装饰容器。 */
    setup(_, { slots }) {
      return () => h(tag, { class: `k-${name}` }, slots.default?.())
    }
  }
}
export const KSticker = wrapper('sticker')
export const KTape = wrapper('tape')
export const KPolaroid = wrapper('polaroid', 'figure')
export const KTicket = wrapper('ticket', 'div')
export const KRibbon = wrapper('ribbon')
export const KStamp = wrapper('stamp')
export const KAvatarFrame = wrapper('avatar-frame')
export const KSpeechBubble = wrapper('speech-bubble', 'div')
export const KInventory = wrapper('inventory', 'div')
export const KLevel = {
  props: { value: Number },
  /** 读取等级数值，返回等级铭牌。 */
  setup(props) { return () => h('b', { class: 'k-level' }, `Lv. ${props.value ?? 1}`) }
}
export const KRarity = {
  props: { value: Number },
  /** 读取星级并限制在零至六之间，返回星级文本。 */
  setup(props) { return () => h('span', { class: 'k-rarity' }, '★'.repeat(Math.min(6, Math.max(0, props.value || 0)))) }
}
export const KCharacter = {
  props: { src: String, name: String, flip: Boolean },
  /** 将图片地址、替代文本和镜像配置转换为立绘。 */
  setup(props) {
    return () => h('img', { class: 'k-character', src: props.src, alt: props.name || '', style: { transform: props.flip ? 'scaleX(-1)' : undefined } })
  }
}
/** 根据表情和角色名绘制主题色双马尾看板娘，返回无外部资源的 SVG。 */
function chibi(expression, name) {
  const happy = ['happy','cheer','proud'].includes(expression)
  const sleepy = ['sleepy','shy'].includes(expression)
  const surprised = ['surprised','confused'].includes(expression)
  const sad = ['cry','angry'].includes(expression)
  const children = [
    h('path', { fill: '#adc5fa', d: 'M46 52Q1 25 11 116L3 132Q52 133 53 75M114 52Q159 25 149 116L157 132Q108 133 107 75' }),
    h('path', { fill: '#f7faff', d: 'M62 106Q40 111 36 148L54 143L50 165Q80 175 110 165L106 143L124 148Q120 111 98 106Z' }),
    h('path', { fill: 'var(--k-primary)', d: 'M52 113L80 135L108 113L100 105H60ZM78 133L63 126V145L80 138L97 145V126Z' }),
    h('ellipse', { cx: 80, cy: 64, rx: 56, ry: 53, fill: '#d8e6ff' }),
    h('ellipse', { cx: 80, cy: 77, rx: 48, ry: 39, fill: '#ffede0' }),
    h('path', { fill: '#d8e6ff', d: 'M29 88Q4 17 72 10Q86 -3 99 7L85 10Q145 16 131 91Q106 70 106 41Q97 63 70 66L78 44Q59 68 38 69Z' }),
    h('path', { stroke: 'white', 'stroke-width': 5, d: 'M44 37L53 30M61 26L66 24' })
  ]
  for (const x of [59,101]) {
    children.push(h('ellipse', { cx: x + (x < 80 ? -9 : 9), cy: 94, rx: 9, ry: 4, fill: expression === 'shy' ? '#ff8ea2' : '#ffc0bb', stroke: 'none' }))
    if (happy || sleepy) children.push(h('path', { d: `M${x-8} 81q8 ${happy ? -15 : 6} 16 0`, fill: 'none', 'stroke-width': 4 }))
    else children.push(h('ellipse', { cx: x, cy: 81, rx: surprised ? 5 : 7, ry: 10, fill: 'var(--k-primary)' }), h('circle', { cx: x-2, cy: 77, r: 3, fill: 'white', stroke: 'none' }))
    if (expression === 'cry') children.push(h('ellipse', { cx: x, cy: 96, rx: 3, ry: 6, fill: '#7edfff', stroke: 'none' }))
  }
  children.push(h('path', { d: surprised ? 'M76 99a4 5 0 1 0 8 0a4 5 0 1 0 -8 0' : sad ? 'M74 103Q80 96 86 103' : 'M74 98Q80 105 86 98', fill: 'none' }),
    h('g', { transform: 'translate(119 39)', fill: '#ffb5ce', stroke: '#fff', 'stroke-width': 1.5 }, [
      ...[0,72,144,216,288].map(angle => h('ellipse', { rx: 6, ry: 10, cy: -8, transform: `rotate(${angle})` })), h('circle', { r: 4, fill: '#ffde70' })]))
  return h('svg', { class: 'k-character', viewBox: '0 0 160 176', role: 'img', 'aria-label': name || '霞', stroke: '#304575', 'stroke-width': 2.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, children)
}
export const KMascot = {
  props: { src: String, name: String, lines: Array, modelValue: Number, expression: String }, emits: ['update:modelValue'],
  /** 根据受控台词下标与立绘生成看板娘，点击请求下一句。 */
  setup(props, { emit }) {
    return () => h('button', { type: 'button', class: 'k-mascot', disabled: !props.lines?.length,
      onClick: () => emit('update:modelValue', ((props.modelValue || 0) + 1) % props.lines.length) }, [
      props.lines?.length ? h('span', { class: 'k-speech-bubble' }, props.lines[props.modelValue || 0]) : null,
      props.src ? h(KCharacter, { src: props.src, name: props.name }) : chibi(props.expression, props.name)])
  }
}

/** 根据状态条类型返回带数值标签的原生进度组件。 */
function meter(affinity) {
  return {
    props: { label: String, value: Number, max: Number },
    /** 将进度、上限与标签转换为可访问的状态条。 */
    setup(props) {
      return () => {
        const max = props.max > 0 ? props.max : 100
        const value = Math.max(0, Math.min(max, props.value || 0))
        const label = props.label || (affinity ? '♥ 好感度' : 'EXP')
        return h('div', { class: ['k-status-bar', { 'is-affinity': affinity }] }, [label,
          h('progress', { class: 'k-progress', value, max, 'aria-label': label }), `${value}/${max}`])
      }
    }
  }
}
export const KAffinity = meter(true)
export const KStatusBar = meter(false)

/** 根据面板类型创建展示或领取组件，返回 Vue 定义。 */
function panel(kind, action) {
  return {
    props: { title: String, src: String, done: Boolean, disabled: Boolean }, emits: ['claim'],
    /** 将标题、可选图片、插槽与受控领取状态组合成面板。 */
    setup(props, { emit, slots }) {
      return () => h('div', { class: ['k-game-panel', `k-${kind}`, { 'is-done': props.done }] }, [
        props.src && h(KCharacter, { src: props.src }),
        h('div', { class: 'k-game-info' }, [h('strong', [h(KDecoration, { type: props.done ? 'sparkle' : 'diamond' }), props.title]), slots.default?.()]),
        action && h(KButton, { size: 'small', tone: 'primary', disabled: props.done || props.disabled, onClick: () => emit('claim') }, () => props.done ? `已${action}` : action)])
    }
  }
}
export const KCharacterCard = panel('character-card')
export const KQuest = panel('quest', '完成')
export const KAchievement = panel('achievement')
export const KReward = panel('reward', '领取')
export const KDailyCheckIn = panel('daily-check-in', '签到')
export const KItemCard = panel('item-card')

/** 从选择器名称生成受控的角色、章节或技能选择组件。 */
function selector(kind) {
  return {
    props: { options: Array, modelValue: [Number,String] }, emits: ['update:modelValue'],
    /** 将选项列表与选中值映射到可键盘操作的按钮组。 */
    setup(props, { emit }) {
      /** 根据当前选项生成按钮，存在子技能时返回嵌套分支。 */
      function node(item) {
        const button = h('button', { type: 'button', key: item.value, 'aria-pressed': item.value === props.modelValue,
          disabled: item.disabled, onClick: () => emit('update:modelValue', item.value) }, [
          item.src && h(KCharacter, { src: item.src }), item.label])
        if (kind !== 'skill-tree' || !item.children?.length) return button
        return h('div', { class: 'k-skill-branch', key: item.value }, [button,
          h('div', { role: 'group', 'aria-label': item.label }, item.children.map(node))])
      }
      return () => h('div', { class: ['k-game-selector', `k-${kind}`], role: 'group' }, (props.options || []).map(node))
    }
  }
}
export const KCharacterSelect = selector('character-select')
export const KChapter = selector('chapter')
export const KSkillTree = selector('skill-tree')
