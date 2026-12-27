import { section, variant } from '../sections.js'

export default [
  section('基础用法', `
  <k-row :gap="8">
    <k-col :span="12" :mobile="24">
      <k-container vertical class="regions">
        <k-header>Header</k-header>
        <k-container><k-aside>Aside</k-aside><k-main>Main</k-main></k-container>
        <k-footer>Footer</k-footer>
      </k-container>
    </k-col>
    <k-col :span="12" :mobile="24">
      <k-container class="regions">
        <k-aside width="32%">Aside</k-aside>
        <k-container vertical><k-header>Header</k-header><k-main>Main</k-main><k-footer>Footer</k-footer></k-container>
      </k-container>
    </k-col>
  </k-row>`),
  variant('调整侧栏宽度', `
  <k-space vertical>
    <k-slider v-model="value" :min="20" :max="60" aria-label="侧栏宽度"/>
    <k-container class="regions" :gap="12">
      <k-aside :width="value + '%'">{{ value }}%</k-aside><k-main>内容区</k-main>
    </k-container>
  </k-space>`, 30)
]
