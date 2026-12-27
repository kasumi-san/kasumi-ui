import { ref } from 'vue'
import { section, variant } from '../sections.js'

export default [
  section('基础用法', `
  <k-space>
    <k-input-number v-model="count" :min="1" :max="10" aria-label="数量"/>
    <k-input-number v-model="price" :step="0.25" :precision="2" :min="0" aria-label="价格"/>
    <k-input-number :model-value="5" size="small" disabled aria-label="禁用"/>
  </k-space>`, function numbers() {
    const count = ref(2)
    const price = ref(1.25)
    return { count, price }
  }),
  variant('负数与步长', `
  <k-space><k-input-number v-model="value" :min="-10" :max="10" :step="0.5" :precision="1" aria-label="温度"/>{{ value }} ℃</k-space>`, -2.5)
]
