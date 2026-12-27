import { section, variant } from '../sections.js'

export default [
  section('基础用法', `
  <k-empty description="还没有收藏"><k-link href="/component/button">浏览组件</k-link></k-empty>`),
  variant('清空筛选条件', `
  <k-empty v-if="value" icon="search" description="没有匹配结果" tone="warning">
    <k-button @click="value = false">清空筛选</k-button>
  </k-empty>
  <k-button v-else @click="value = true">重新筛选</k-button>`, true)
]
