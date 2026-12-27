import { section, variant } from '../sections.js'

export default [
  section('基础用法', `
  <k-space>
    <k-text size="large" tone="dark">标题文本</k-text>
    <k-text>常规文本</k-text>
    <k-text tone="primary">强调文本</k-text>
    <k-text tone="info" size="small">辅助文本</k-text>
    <k-text bold>加粗文本</k-text><k-text italic>斜体文本</k-text>
    <k-text truncate style="width: 110px">超出限定宽度的内容自动截断</k-text>
  </k-space>`),
  variant('单行省略', `
  <k-space vertical>
    <k-switch v-model="value">截断长文本</k-switch>
    <k-text :truncate="value" style="width:min(100%, 210px)">海风穿过车站，吹动了窗台上那张来自十年前的明信片。</k-text>
  </k-space>`, true)
]
