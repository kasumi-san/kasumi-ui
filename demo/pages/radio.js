import { ref } from 'vue'
import { section, variant } from '../sections.js'

export default [
  section('基础用法', `
  <div class="variants">
    <div><small>基础单选</small><k-radio-group v-model="picked" :options="options"/></div>
    <div><small>带边框</small><k-radio-group v-model="framed" border :options="options"/></div>
    <div><small>按钮样式</small><k-radio-group v-model="mode" button size="small" :options="options"/></div>
    <div><small>插槽选项</small><k-radio-group v-model="mode">
      <k-radio-button v-for="item in options" :key="item.value" :value="item.value" :disabled="item.disabled">{{ item.label }}</k-radio-button>
    </k-radio-group></div>
    <div><small>尺寸对比</small><k-space>
      <k-radio v-for="size in ['small', 'default', 'large']" :key="size" :size="size" name="sizes" v-model="scale" :value="size">{{ size }}</k-radio>
    </k-space></div>
  </div>`, function radio() {
    const options = ['简约', '精致', '复古', '禁用'].map((label, value) => ({ label, value, disabled: value === 3 }))
    const picked = ref(1)
    const framed = ref(0)
    const mode = ref(2)
    const scale = ref('default')
    return { options, picked, framed, mode, scale }
  }),
  variant('单项覆盖组颜色', `
  <k-radio-group v-model="value" button tone="success">
    <k-radio value="save">保存</k-radio><k-radio value="later" tone="warning">稍后</k-radio><k-radio value="discard" tone="danger">放弃</k-radio>
  </k-radio-group>`, 'later')
]
