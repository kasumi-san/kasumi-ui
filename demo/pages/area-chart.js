import { variant } from '../sections.js'

export default [
  variant('日活渐变', `
  <k-area-chart smooth :fill-opacity="0.55" :categories="['一','二','三','四','五','六','日']" :series="[{name:'日活',data:[18,35,27,42,38,55,60]}]"/>`),
  variant('渠道堆叠', `
  <k-area-chart stacked :gradient="false" :categories="['早','中','晚']" :series="[{name:'应用',data:[2,4,1]},{name:'网页',data:[3,1,6]}]"/>`)
]
