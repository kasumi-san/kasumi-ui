import { ref } from 'vue'
import { section, variant } from '../sections.js'

export default [
  section('基础用法', `
  <k-space vertical :gap="20">
    <k-row :gap="8">
      <k-col :span="12"><k-loading text="默认圆环" style="height: 116px"/></k-col>
      <k-col :span="12"><k-loading mode="flower" :size="42" text="旋转花朵" style="height: 116px"/></k-col>
    </k-row>
    <k-space>
    <k-switch v-model="busy">区域加载</k-switch>
      <k-button @click="fullscreen = true; start()">全屏加载 1 秒</k-button>
      <k-loading v-if="fullscreen" fullscreen :mode="mode"/>
      <k-radio-group v-model="mode" button size="small" :options="modes"/>
    </k-space>
    <k-loading :loading="busy" :mode="mode" :size="40" text="正在加载…">
      <k-card title="晴空日记" shadow="never">
        <k-input v-model="note" placeholder="关闭加载后可编辑" aria-label="日记内容"/>
      </k-card>
    </k-loading>
    <div v-loading="busy" style="padding:20px">v-loading 指令示例</div>
  </k-space>`, function loading() {
    const fullscreen = ref(false)
    const start = () => setTimeout(() => { fullscreen.value = false }, 1000)
    const busy = ref(true)
    const mode = ref('flower')
    const note = ref('海风拂过，樱花在蓝天下飘落。')
    const modes = [{ label: '圆环', value: 'spinner' }, { label: '花朵', value: 'flower' }]
    return { busy, mode, note, modes, fullscreen, start }
  }),
  variant('指示器尺寸', `
  <k-slider v-model="value" :min="18" :max="72" aria-label="加载图标大小"/>
  <k-loading mode="flower" :size="value" :text="value+' px'" style="height:140px"/>`, 48)
]
