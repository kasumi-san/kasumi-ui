import { variant } from '../sections.js'

export default [
  variant('存储空间分布', `
  <k-donut-chart title="存储空间（GB）" :data="[{id:0,name:'图片',value:50},{name:'文档',value:30},{name:'音频',value:20},{name:'其他',value:0}]"/>`),
  variant('中心文字与环宽', `
  <k-slider v-model="value" :min="30" :max="90"/>
  <k-donut-chart :inner-radius="value/100" center-text="已用" :data="[{name:'已用',value:76},{name:'剩余',value:24}]"/>`, 65)
]
