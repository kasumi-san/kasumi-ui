import { section, variant } from '../sections.js'

export default [
  section('基础用法', `
  <k-space>
    <k-tooltip text="这里是文字提示"><k-button>上方提示</k-button></k-tooltip>
    <k-tooltip text="浅色气泡" light placement="bottom"><k-button>下方提示</k-button></k-tooltip>
    <k-tooltip disabled text="不可用"><k-button disabled>禁用提示</k-button></k-tooltip>
  </k-space>`),
  variant('自定义提示内容', `
  <k-tooltip placement="bottom" light>
    <k-button>查看快捷键</k-button>
    <template #content><strong>搜索组件</strong> · Ctrl + K</template>
  </k-tooltip>`)
]
