import { ref } from 'vue'
import { section, variant } from '../sections.js'

export default [
  section('基础用法', `
  <k-collapse name="faq" title="如何切换主题？">
    <k-space vertical :gap="8">
      <k-text>点击顶部色块，或在「主题配置」中选择主题。切换后会自动保存。</k-text>
      <k-space><k-tag v-for="name in ['晴空蓝', '樱花粉', '蜜柑橙', '薄荷绿']" :key="name" tone="primary">{{ name }}</k-tag></k-space>
    </k-space>
  </k-collapse>
  <k-collapse name="faq" title="如何搜索组件？">
    按 Ctrl 或 ⌘ + K 打开搜索。输入中文名称或组件名，按回车定位到对应示例。
  </k-collapse>
  <k-collapse disabled title="禁用状态"/>
  <k-collapse v-model="active" accordion>
    <k-collapse-item name="a" title="受控手风琴 A">点击 B 可切换。</k-collapse-item>
    <k-collapse-item name="b" title="受控手风琴 B">点击 A 可切换。</k-collapse-item>
  </k-collapse>`, function collapseDemo() {
    const active = ref('a')
    return { active }
  }),
  variant('允许同时展开', `
  <k-collapse v-model="value">
    <k-collapse-item name="a" title="第一章">樱花车站</k-collapse-item>
    <k-collapse-item name="b" title="第二章">海边来信</k-collapse-item>
  </k-collapse>`, ['a','b'])
]
