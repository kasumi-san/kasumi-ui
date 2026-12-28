import { section, variant } from '../sections.js'

export default [
  section('标题层级', `
  <k-space vertical :gap="16">
    <k-heading :level="1">一级标题 · H1</k-heading>
    <k-heading :level="2">二级标题 · H2</k-heading>
    <k-heading :level="3">三级标题 · H3</k-heading>
    <k-heading :level="4">四级标题 · H4</k-heading>
    <k-heading :level="5">五级标题 · H5</k-heading>
    <k-heading :level="6">六级标题 · H6</k-heading>
  </k-space>`),
  variant('竖线与语义色', `
  <k-space vertical :gap="18">
    <k-space :gap="24"><k-heading marker="line">用户管理</k-heading><k-heading marker="sparkle">近期动态</k-heading><k-heading marker="sakura">花见日记</k-heading><k-heading marker="diamond">数据概览</k-heading></k-space>
    <k-switch v-model="value">显示竖线</k-switch>
    <k-space :gap="24">
      <k-heading v-for="tone in toneNames" :key="tone" :tone="tone" :marker="value">{{ tone }}</k-heading>
    </k-space>
  </k-space>`, true),
  variant('单行省略', `
  <k-space vertical>
    <k-switch v-model="value">单行省略</k-switch>
    <k-heading :truncate="value" style="max-width: 240px">第七章 · 穿过樱花隧道，去看海边的落日</k-heading>
  </k-space>`, true)
]
