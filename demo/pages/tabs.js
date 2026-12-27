import { reactive, ref } from 'vue'
import { section, variant } from '../sections.js'

export default [
  section('基础用法', `
  <k-space vertical :gap="26">
    <k-tabs v-model="tab.line" :items="items">{{ items[tab.line].text }}</k-tabs>
    <k-tabs v-model="tab.card" type="card" :items="items">
      <template #label="{ item }"><k-icon :name="item.symbol" :size="16"/>{{ item.label }}</template>
      {{ items[tab.card].text }}
    </k-tabs>
    <k-tabs v-model="tab.segment" type="segment" size="small" stretch :items="items">{{ items[tab.segment].text }}</k-tabs>
    <k-tabs v-model="tab.vertical" vertical :items="items">{{ items[tab.vertical].text }}</k-tabs>
    <k-tabs v-model="active" addable closable @tab-add="active = ++serial; pages.push(active)" @tab-remove="pages = pages.filter(p => p !== $event)">
      <k-tab-pane v-for="p in pages" :key="p" :name="p" :label="'页面 ' + p">第 {{ p }} 页</k-tab-pane>
    </k-tabs>
  </k-space>`, function tabs() {
    const pages = ref([1, 2])
    const active = ref(1)
    const serial = ref(2)
    const tab = reactive({ line: 0, card: 1, segment: 2, vertical: 0 })
    const items = [
      { label: '概览', value: 0, text: '欢迎使用 Kasumi UI', symbol: 'grid' },
      { label: '版本', value: 1, text: 'v1.0.0', symbol: 'tag' },
      { label: '主题', value: 2, text: '晴空蓝、樱花粉、蜜柑橙、薄荷绿', symbol: 'color' },
      { label: '禁用', value: 3, disabled: true, symbol: 'alert' }
    ]
    return { tab, items, pages, active, serial }
  }),
  variant('保留输入草稿', `
  <k-tabs v-model="value" keep-alive>
    <k-tab-pane name="a" label="第一章"><input aria-label="第一章" placeholder="输入草稿再切换标签"/></k-tab-pane>
    <k-tab-pane name="b" label="第二章"><input aria-label="第二章" placeholder="第二章草稿"/></k-tab-pane>
  </k-tabs>`, 'a'),
  variant('禁用标签', `
  <k-tabs v-model="value" type="card" stretch>
    <k-tab-pane name="a" label="正文">第一章</k-tab-pane><k-tab-pane name="b" label="附录" disabled>整理中</k-tab-pane>
    <k-tab-pane name="c" label="评论">暂无评论</k-tab-pane>
  </k-tabs>`, 'a')
]
