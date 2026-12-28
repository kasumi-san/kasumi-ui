import { variant } from '../sections.js'

export default [
  variant('来源占比', `
  <k-pie-chart show-label :data="[{name:'搜索',value:50},{name:'推荐',value:30},{name:'直达',value:20}]"/>`),
  variant('单项、零值与小扇区', `
  <k-switch v-model="value">只显示主项</k-switch>
  <k-pie-chart :data="[{name:'主项',value:99},{name:'其他',value:value?0:1},{name:'未分类',value:0}]"/>`, true)
]
