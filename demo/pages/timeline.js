import { section, variant } from '../sections.js'

export default [
  section('基础用法', `
  <k-timeline>
    <k-timeline-item timestamp="09:00" tone="success">创建项目</k-timeline-item>
    <k-timeline-item timestamp="10:30">完成设计</k-timeline-item>
    <k-timeline-item timestamp="14:00" hollow>等待发布</k-timeline-item>
  </k-timeline>`),
  variant('切换时间顺序', `
  <k-space vertical>
    <k-switch v-model="value">倒序</k-switch>
    <k-timeline :reverse="value"><k-timeline-item v-for="n in 3" :key="n" :timestamp="n+' 月'">第 {{ n }} 期</k-timeline-item></k-timeline>
  </k-space>`, true)
]
