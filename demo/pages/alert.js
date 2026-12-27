import { section, variant } from '../sections.js'

export default [
  section('基础用法', `
  <k-space vertical>
    <k-alert>切换主题后，所有组件将同步更新。</k-alert>
    <k-alert tone="success" closable icon="check">设置已保存。</k-alert>
    <k-alert tone="warning" icon="alert" title="未保存的更改">离开前请先保存。</k-alert>
    <k-alert tone="danger" solid icon="close">网络连接失败。</k-alert>
  </k-space>`),
  variant('实色与浅色提示', `
  <k-space vertical>
    <k-switch v-model="value">实色背景</k-switch>
    <k-alert v-for="tone in toneNames" :key="tone" :tone="tone" :solid="value" icon="alert">{{ tone }}</k-alert>
  </k-space>`, true)
]
