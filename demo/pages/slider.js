import { ref } from 'vue'
import { section, variant } from '../sections.js'

export default [
  section('基础用法', `
  <k-space vertical>
    <k-text>连续滑动 · {{ amount }}%</k-text><k-slider v-model="amount" aria-label="进度"/>
    <k-text>步长 10 · {{ stepped }}</k-text><k-slider v-model="stepped" :step="10" tone="success" aria-label="分段"/>
    <k-slider :model-value="30" disabled aria-label="禁用"/>
  </k-space>`, function slide() {
    const amount = ref(65)
    const stepped = ref(40)
    return { amount, stepped }
  }),
  variant('滑块与数字输入同步', `
  <k-space vertical>
    <k-slider v-model="value" :min="0" :max="100" :step="5" tone="success" aria-label="音量"/>
    <k-input-number v-model="value" :min="0" :max="100" :step="5" aria-label="音量数值"/>
  </k-space>`, 45)
]
