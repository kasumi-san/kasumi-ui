import { ref } from 'vue'
import { section, variant } from '../sections.js'

export default [
  section('基础用法', `
  <div class="variants">
    <div><small>全选与半选</small><k-space>
      <k-checkbox :model-value="picked.length === 3" :indeterminate="picked.length > 0 && picked.length < 3"
        @update:model-value="picked = $event ? [0, 1, 2] : []">全选</k-checkbox>
      <k-checkbox-group v-model="picked" :options="options"/><k-checkbox disabled>禁用</k-checkbox>
    </k-space></div>
    <div><small>限选 1–2 项</small><k-checkbox-group v-model="limited" border :options="options" :min="1" :max="2"/></div>
    <div><small>按钮样式</small><k-checkbox-group v-model="styles" button tone="success" :options="options"/></div>
  </div>`, function checkbox() {
    const options = ['星星', '云朵', '流星'].map((label, value) => ({ label, value }))
    const picked = ref([0])
    const limited = ref([1, 2])
    const styles = ref([0, 2])
    return { options, picked, limited, styles }
  }),
  variant('至少一项，至多两项', `
  <k-checkbox-group v-model="value" border :min="1" :max="2">
    <k-checkbox v-for="day in ['周一','周三','周五']" :key="day" :value="day">{{ day }}</k-checkbox>
  </k-checkbox-group>`, ['周三'])
]
