import { ref } from 'vue'
import { section, variant } from '../sections.js'

export default [
  section('基础用法', `
  <k-space vertical>
    <k-pagination v-model="page" :pages="20"/>
    <k-pagination v-model="page" :pages="20" size="small" simple/>
    <k-pagination :pages="4" disabled/>
  </k-space>`, function pages() {
    const page = ref(1)
    return { page }
  }),
  variant('单页自动隐藏', `
  <k-space vertical>
    <k-switch v-model="value.single" @change="value.page = 1">仅一页</k-switch>
    <k-pagination v-model="value.page" :pages="value.single ? 1 : 5" hide-on-single-page/>
  </k-space>`, { single: false, page: 1 })
]
