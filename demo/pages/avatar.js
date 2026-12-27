import { section, variant } from '../sections.js'

export default [
  section('基础用法', `
  <k-space>
    <k-avatar size="small">霞</k-avatar><k-avatar tone="success">空</k-avatar>
    <k-avatar size="large" square tone="warning"><k-icon name="star"/></k-avatar>
  </k-space>`),
  variant('方形与圆形', `
  <k-space><k-switch v-model="value">方形</k-switch><k-avatar v-for="tone in toneNames" :key="tone" :square="value" :tone="tone">{{ tone[0].toUpperCase() }}</k-avatar></k-space>`, true)
]
