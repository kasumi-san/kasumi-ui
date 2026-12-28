import { variant } from '../sections.js'

export default [
  variant('角色属性', `
  <k-radar-chart title="霞 · 见习魔法师" :indicators="['力量','魔力','速度','防御','幸运'].map(name=>({name,max:100}))"
    :series="[{name:'霞',data:[45,95,78,54,80]}]"/>`),
  variant('角色对比 · 独立量纲', `
  <k-radar-chart :indicators="[{name:'体力',max:100},{name:'敏捷',max:50},{name:'魔力',max:200}]"
    :series="[{name:'霞',data:[50,25,100]},{name:'凛',data:[88,20,150]}]"/>`)
]
