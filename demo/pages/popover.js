import { ref } from 'vue'
import { section, variant } from '../sections.js'

export default [
  section('基础用法', `
  <k-space>
    <k-popover title="个人设置" width="220px">
      <template #reference><k-button>点击展开</k-button></template>
      <k-switch v-model="enabled">消息提醒</k-switch>
    </k-popover>
    <k-popover placement="top" trigger="hover"><template #reference><k-button>悬停查看</k-button></template>春日樱花</k-popover>
  </k-space>`, function popover() {
    const enabled = ref(true)
    return { enabled }
  }),
  variant('自定义面板内容', `
  <k-popover width="240px" title="今日进度">
    <template #reference><k-button>查看进度</k-button></template>
    <k-progress :value="value" show-text/><k-slider v-model="value" aria-label="阅读进度"/>
  </k-popover>`, 36)
]
