import { ref } from 'vue'
import { section, variant } from '../sections.js'

export default [
  section('基础用法', `
  <k-segmented v-model="value" :options="options" block/>
  <k-divider/>当前视图：{{ value }}`, function segmentDemo() {
    const value = ref('周')
    const options = ['日', '周', '月', '年'].map(item => ({ label: item, value: item, disabled: item === '年' }))
    return { value, options }
  }),
  variant('紧凑视图切换', `
  <k-space>
    <k-segmented v-model="value" size="small" :options="[{label:'网格',value:1,icon:'grid'},{label:'列表',value:2,icon:'menu'}]"/>
    <k-icon :name="value === 1 ? 'grid' : 'menu'" :size="30"/>
  </k-space>`, 1)
]
