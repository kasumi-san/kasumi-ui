import { ref } from 'vue'
import { section, variant } from '../sections.js'

export default [
  section('基础用法', `
  <k-space :gap="28">
    <k-statistic title="访问量" :value="count" animated suffix=" 次"/>
    <k-statistic title="增长率" :value="count / 1000" :precision="2" animated suffix="%"/>
    <k-button @click="count += 125">增加访问</k-button>
  </k-space>`, function statisticDemo() {
    const count = ref(12450)
    return { count }
  }),
  variant('金额精度', `
  <k-space><k-statistic title="预算" prefix="¥ " :precision="value" :value="2390.586"/><k-input-number v-model="value" :min="0" :max="3" aria-label="小数位数"/></k-space>`, 2)
]
