import { ref } from 'vue'
import { section, variant } from '../sections.js'

export default [
  section('基础用法', `
  <k-space vertical>
    <k-switch v-model="loading">加载状态</k-switch>
    <k-skeleton :loading="loading" animated :rows="3">内容已加载完成。</k-skeleton>
  </k-space>`, function skeleton() {
    const loading = ref(true)
    return { loading }
  }),
  variant('自定义占位行数', `
  <k-space vertical><k-input-number v-model="value" :min="1" :max="8" aria-label="行数"/><k-skeleton :rows="value"/></k-space>`, 4)
]
