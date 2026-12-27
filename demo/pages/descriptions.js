import { section, variant } from '../sections.js'

export default [
  section('基础用法', `
  <k-descriptions title="项目资料" :column="2" border>
    <k-descriptions-item label="名称">Kasumi UI</k-descriptions-item>
    <k-descriptions-item label="框架">Vue 3</k-descriptions-item>
    <k-descriptions-item label="颜色" :span="2">晴空蓝、樱花粉、蜜柑橙、薄荷绿</k-descriptions-item>
  </k-descriptions>`),
  variant('纵向排列', `
  <k-switch v-model="value">标题在上</k-switch>
  <k-descriptions :vertical="value" border :column="2">
    <k-descriptions-item label="始发站">青山</k-descriptions-item><k-descriptions-item label="终点站">海岸</k-descriptions-item>
  </k-descriptions>`, true)
]
