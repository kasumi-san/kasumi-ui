import { ref } from 'vue'
import { section, variant } from '../sections.js'

export default [
  section('基础用法', `
  <div class="select-grid">
    <div><small>基础单选</small><k-select v-model="value" aria-label="季节" :options="options"/></div>
    <div><small>可搜索 · 可清空</small>
      <k-select v-model="search" filterable clearable placeholder="搜索季节" :options="options">
        <template #option="{ item }"><span><k-icon :name="item.icon"/> {{ item.label }}</span></template>
      </k-select>
    </div>
    <div><small>禁用状态</small><k-select disabled :model-value="2" :options="options"/></div>
    <div><small>多选 · 最多 2 项</small>
      <k-select v-model="many" multiple clearable :multiple-limit="2" :options="options" placeholder="选择喜爱的季节"/>
    </div>
    <div><small>小尺寸</small><k-select v-model="small" size="small" :options="options"/></div>
    <div><small>大尺寸</small><k-select v-model="large" size="large" :options="options"/></div>
  </div>`, function select() {
    const options = [
      { label: '春日樱花', value: 0, icon: 'heart' },
      { label: '盛夏晴空', value: 1, icon: 'sun' },
      { label: '秋日红叶', value: 2, icon: 'star' },
      { label: '冬日初雪', value: 3, icon: 'moon', disabled: true }
    ]
    const value = ref(1)
    const search = ref(null)
    const many = ref([0, 2])
    const small = ref(0)
    const large = ref(null)
    return { value, options, search, many, small, large }
  }),
  variant('异步加载与空状态', `
  <k-space>
    <k-switch v-model="value">加载中</k-switch>
    <k-select :loading="value" :options="[]" empty-text="暂无可选班次" placeholder="选择车次"/>
  </k-space>`, true)
]
