import { section, variant } from '../sections.js'

export default [
  section('基础用法', `
  <k-space>
    <k-link href="/component/button">按钮示例</k-link>
    <k-link href="/component/color" tone="success">主题色彩</k-link>
    <k-link href="/component/layout" tone="warning">栅格布局</k-link>
    <k-link href="/component/dialog" tone="danger">对话框</k-link>
    <k-link icon="link" href="/component/select" underline="always">带图标链接</k-link>
    <k-link disabled href="/component/input">禁用链接</k-link>
  </k-space>`),
  variant('下划线策略', `
  <k-space><k-link v-for="mode in ['always','hover','never']" :key="mode" :underline="mode" href="/component/button">{{ mode }}</k-link></k-space>`)
]
