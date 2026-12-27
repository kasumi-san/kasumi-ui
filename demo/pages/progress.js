import { ref } from 'vue'
import { section, variant } from '../sections.js'

export default [
  section('基础用法', `
  <k-space vertical>
    <k-space><k-progress type="circle" :value="percent" show-text/><k-input-number v-model="percent" :min="0" :max="100" :step="10"/></k-space>
    <k-progress :value="percent" show-text striped/>
    <k-progress v-for="(tone,i) in ['primary','success','warning','danger']" :key="tone"
      :value="90 - i * 15" :height="6 + i * 2" :tone="tone" :aria-label="tone"/>
  </k-space>`, function progress() {
    const percent = ref(60)
    return { percent }
  }),
  variant('进度与状态色', `
  <k-space vertical>
    <k-progress :value="value" :tone="value === 100 ? 'success' : 'warning'" striped show-text :height="16"/>
    <k-slider v-model="value" :step="10" aria-label="任务进度"/>
  </k-space>`, 60)
]
