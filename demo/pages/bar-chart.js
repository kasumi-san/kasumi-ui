import { variant } from '../sections.js'

export default [
  variant('渠道对比', `
  <k-bar-chart :categories="['搜索','推荐','直达']" :series="[{name:'上周',data:[22,35,16]},{name:'本周',data:[38,29,23]}]"/>`),
  variant('正负收支堆叠与横向排行', `
  <k-switch v-model="value">横向</k-switch>
  <k-bar-chart stacked :horizontal="value" :categories="['北区','南区']"
    :series="[{name:'门店',data:[10,-4]},{name:'线上',data:[5,-6]},{name:'其他',data:[-3,8]}]"/>`, true)
]
