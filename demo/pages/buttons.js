import { section, variant } from '../sections.js'

export default [
  section('基础用法', `
  <k-space>
    <k-button-group><k-button>上一页</k-button><k-button tone="primary">下一页</k-button></k-button-group>
    <k-button-group><k-button v-for="icon in ['edit','star','trash']" :key="icon" :icon="icon" :aria-label="icon"/></k-button-group>
  </k-space>`),
  variant('纵向工具栏', `
  <k-space>
    <k-button-group vertical :disabled="value">
      <k-button icon="edit">编辑</k-button><k-button icon="star">收藏</k-button>
    </k-button-group>
    <k-switch v-model="value">禁用整组</k-switch>
  </k-space>`, false)
]
