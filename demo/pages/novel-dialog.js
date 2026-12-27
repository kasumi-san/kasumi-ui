import { computed, inject, ref } from 'vue'
import { section, variant } from '../sections.js'

export default [
  section('基础用法', `
  <k-space>
    <k-button tone="primary" @click="page = 0; open = true">全屏体验</k-button>
    <k-switch v-model="showPortrait">显示立绘</k-switch>
    <k-switch v-model="flipPortrait" :disabled="!showPortrait">左右翻转</k-switch>
    <k-select v-model="character" :options="characters" :disabled="!showPortrait" aria-label="选择立绘" style="width:140px"/>
    <k-segmented v-model="position" :options="positions" :disabled="!showPortrait" aria-label="立绘位置"/>
  </k-space>
  <k-novel-stage v-model="open" label="风铃与明信片" @close="stamp = false">
    <k-novel-dialog :speaker="lines[page].speaker" :text="lines[page].text" :interval="65"
      :portrait="portrait" :show-portrait="showPortrait" :portrait-position="position" :flip-portrait="flipPortrait"
      @next="page < lines.length - 1 ? page++ : open = false">
      <template #default="{ done }">
        <k-space v-if="done && page === 2">
          <k-tag>明信片</k-tag>
          <k-button size="small" @click="stamp = !stamp">查看邮戳</k-button>
          <strong v-if="stamp">邮戳上的日期，是十年前的今天。</strong>
        </k-space>
      </template>
    </k-novel-dialog>
  </k-novel-stage>
  <div class="novel-scene portrait-scene">
    <k-novel-dialog :speaker="lines[step].speaker" :text="lines[step].text" :interval="65"
      :portrait="portrait" :show-portrait="showPortrait" :portrait-position="position" :flip-portrait="flipPortrait"
      @next="step = (step + 1) % lines.length" />
  </div>`, function novelDialog() {
    const theme = inject('demoTheme', ref('blue'))
    const showPortrait = ref(true)
    const flipPortrait = ref(false)
    const position = ref('left')
    const character = ref('auto')
    const positions = [{ label: '靠左', value: 'left' }, { label: '居中', value: 'center' }, { label: '靠右', value: 'right' }]
    const characters = [
      { label: '跟随主题', value: 'auto' }, { label: '晴空蓝', value: 'blue' }, { label: '樱花粉', value: 'pink' },
      { label: '蜜柑橙', value: 'orange' }, { label: '薄荷绿', value: 'green' }
    ]
    const portrait = computed(() => '/demo/character-' + (character.value === 'auto' ? theme.value : character.value) + '.webp')
    const step = ref(0)
    const page = ref(0)
    const stamp = ref(false)
    const open = ref(false)
    const lines = [
      { speaker: '小霞', text: '你听，放学的铃声里，好像混进了风铃的声音。' },
      { text: '一阵风吹过，窗台上的明信片翻了个面。背面只有一行字——' },
      { speaker: '小霞', text: '「今天傍晚，老车站见。」\n咦？这不是我小时候的笔迹吗？' }
    ]
    return { step, lines, page, open, stamp, portrait, showPortrait, flipPortrait, position, character, positions, characters }
  }),
  variant('调节打字速度', `
  <k-space vertical>
    <k-text>逐字间隔：{{ value }} ms（0 为立即显示）</k-text>
    <k-slider v-model="value" :max="180" :step="10" aria-label="逐字间隔"/>
    <k-novel-dialog speaker="小霞" :interval="value" text="再慢一点，等太阳沉入海面，我们就出发。" @next="KMessage.info('本句播放完毕')"/>
  </k-space>`, 70)
]
