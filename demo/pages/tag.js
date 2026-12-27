import { ref } from 'vue'
import { toneNames } from '../../src/theme.js'
import { section, variant } from '../sections.js'

export default [
  section('基础用法', `
  <k-space vertical>
    <k-space v-for="effect in ['light','solid','plain']" :key="effect">
      <k-tag v-for="tone in tones" :key="tone" :tone="tone" :effect="effect" :round="effect === 'plain'">{{ tone }}</k-tag>
    </k-space>
    <k-space>
      <transition-group name="k-tag">
        <k-tag v-for="name in tags" :key="name" closable tone="primary" @close="tags = tags.filter(t => t !== name)">{{ name }}</k-tag>
      </transition-group>
      <k-button size="small" @click="tags = ['樱花', '晴空', '星辰']">重置</k-button>
    </k-space>
  </k-space>`, function tagsDemo() {
    const tones = toneNames
    const tags = ref(['樱花', '晴空', '星辰'])
    return { tones, tags }
  }),
  variant('动态增删', `
  <k-space>
    <k-tag v-for="n in value" :key="n" tone="success" closable @close="value.splice(value.indexOf(n),1)">标签 {{ n }}</k-tag>
    <k-button size="small" @click="value.push((value.at(-1) || 0) + 1)">添加标签</k-button>
  </k-space>`, [1, 2])
]
