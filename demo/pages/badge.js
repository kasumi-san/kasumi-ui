import { section, variant } from '../sections.js'

export default [
  section('基础用法', `
  <k-space style="gap:32px">
    <k-badge :count="3"><k-avatar>霞</k-avatar></k-badge>
    <k-badge :count="100"><k-button>消息</k-button></k-badge>
    <k-badge :count="25" :max="10" tone="primary"><k-button>评论</k-button></k-badge>
    <k-badge dot tone="success"><k-icon name="heart"/></k-badge>
  </k-space>`),
  variant('未读数与上限', `
  <k-space :gap="28">
    <k-badge :count="value" :max="9" tone="danger"><k-button @click="value = 0">全部已读</k-button></k-badge>
    <k-input-number v-model="value" :min="0" aria-label="未读数"/>
  </k-space>`, 12)
]
