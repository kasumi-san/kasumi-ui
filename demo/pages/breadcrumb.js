import { section, variant } from '../sections.js'

export default [
  section('基础用法', `
  <k-space vertical>
    <k-breadcrumb><k-link href="/component/button">基础组件</k-link><span>导航</span><span>面包屑</span></k-breadcrumb>
    <k-breadcrumb separator="›"><k-breadcrumb-item href="/component/select">表单组件</k-breadcrumb-item><k-breadcrumb-item>选择器</k-breadcrumb-item></k-breadcrumb>
  </k-space>`),
  variant('自定义分隔符', `
  <k-space vertical>
    <k-segmented v-model="value" :options="['→','·','/']"/>
    <k-breadcrumb :separator="value"><k-breadcrumb-item href="/">首页</k-breadcrumb-item><k-breadcrumb-item>导航组件</k-breadcrumb-item><k-breadcrumb-item>当前位置</k-breadcrumb-item></k-breadcrumb>
  </k-space>`, '→')
]
