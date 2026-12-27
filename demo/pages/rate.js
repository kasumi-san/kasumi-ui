import { ref } from 'vue'
import { section, variant } from '../sections.js'

export default [
  section('基础用法', `
  <k-space vertical><k-rate v-model="value" clearable show-score/><k-rate :model-value="value" icon="heart" disabled/></k-space>`, function rateDemo() {
    const value = ref(3)
    return { value }
  }),
  variant('自定义评分上限', `
  <k-space><k-rate v-model="value" icon="heart" :max="3" clearable/>{{ ['未评价','一般','喜欢','非常喜欢'][value] }}</k-space>`, 2)
]
