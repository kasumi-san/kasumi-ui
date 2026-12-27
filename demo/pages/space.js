import { section, variant } from '../sections.js'

export default [
  section('基础用法', `
  <k-space>
    <k-button size="small">小型按钮</k-button>
    <k-button tone="primary">默认尺寸</k-button>
    <k-button size="large" tone="primary" plain>大型按钮</k-button>
  </k-space>
  <k-divider/>
  <k-space :gap="24" justify="center"><k-tag>水平</k-tag><k-tag>间隔 24px</k-tag></k-space>`),
  variant('切换排列方向', `
  <k-space vertical>
    <k-switch v-model="value">纵向排列</k-switch>
    <k-space :vertical="value" :gap="16"><k-button v-for="n in 3" :key="n">操作 {{ n }}</k-button></k-space>
  </k-space>`, false)
]
