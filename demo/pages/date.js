import { ref } from 'vue'
import { section, variant } from '../sections.js'

export default [
  section('基础用法', `
  <k-space>
    <k-date-picker v-model="date" clearable/>
    <k-date-picker v-model="weekday" :disabled-date="d => [0, 6].includes(d.getDay())" placeholder="仅工作日"/>
    <k-date-picker disabled placeholder="不可选"/>
  </k-space>`, function dates() {
    const date = ref('')
    const weekday = ref('')
    return { date, weekday }
  }),
  variant('限制日期范围', `
  <k-space>
    <k-date-picker v-model="value" min="2026-04-01" max="2026-04-15"/>
    <k-text>仅可选择 2026 年 4 月 1 日至 15 日</k-text>
  </k-space>`, '2026-04-08')
]
