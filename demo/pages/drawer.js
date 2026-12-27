import { ref } from 'vue'
import { section, variant } from '../sections.js'

export default [
  section('基础用法', `
  <k-space>
    <k-button v-for="side in ['left','right','top','bottom']" :key="side" @click="direction = side; open = true">{{ side }}</k-button>
    <k-drawer v-model="open" title="偏好设置" :direction="direction" size="320px">
      <k-switch v-model="enabled">开启通知</k-switch>
    </k-drawer>
  </k-space>`, function drawer() {
    const open = ref(false)
    const direction = ref('right')
    const enabled = ref(true)
    return { open, direction, enabled }
  }),
  variant('自适应宽度', `
  <k-button @click="value = true">打开宽抽屉</k-button>
  <k-drawer v-model="value" size="70vw" title="章节目录">
    <k-button @click="value = false">返回阅读</k-button>
  </k-drawer>`, false)
]
