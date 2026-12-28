import { computed, inject, ref } from 'vue'

export default {
  /** 初始化当前示例，无入参，返回模板使用的状态与操作。 */
  setup() {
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
    return { opacity: ref(93), step, lines, page, open, stamp, portrait, showPortrait, flipPortrait, position, character, positions, characters }
  }
}
